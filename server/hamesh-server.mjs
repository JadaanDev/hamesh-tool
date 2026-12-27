#!/usr/bin/env node
/**
 * هامش — Hamesh Tool Local & Private Review Sync Server (Zero-Dependency Node.js)
 *
 * Serves any static HTML directory AND automatically persists margin reviews to
 * hamesh-reviews.md + hamesh-reviews.json, with optional private access code,
 * CSRF protection, rate limiting, and bot shield.
 *
 * Usage:
 *   node server/hamesh-server.mjs --dir ./demo --reviews ./demo/hamesh-reviews.md --port 4321
 *   node server/hamesh-server.mjs --dir ./demo --code "my-secret" --block-bots --auto-inject
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');

function loadDotEnv(filePath) {
  const vars = {};
  if (!fs.existsSync(filePath)) return vars;
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const idx = t.indexOf('=');
    if (idx <= 0) continue;
    const k = t.slice(0, idx).trim();
    let v = t.slice(idx + 1).trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1);
    }
    vars[k] = v;
  }
  return vars;
}

const dotEnv = loadDotEnv(path.join(ROOT_DIR, '.env'));
const envGet = (k, fallback = '') => process.env[k] ?? dotEnv[k] ?? fallback;

function parseArgs(argv) {
  const args = {
    dir: path.resolve(envGet('HAMESH_LOCAL_DIR', path.join(ROOT_DIR, 'demo'))),
    reviews: path.resolve(envGet('HAMESH_LOCAL_REVIEWS', path.join(ROOT_DIR, 'demo', 'hamesh-reviews.md'))),
    port: Number(envGet('HAMESH_PORT', '4321')) || 4321,
    host: envGet('HAMESH_HOST', '127.0.0.1'),
    code: envGet('HAMESH_ACCESS_CODE', ''),
    blockBots: envGet('HAMESH_BLOCK_BOTS', 'false').toLowerCase() === 'true',
    autoInject: envGet('HAMESH_AUTO_INJECT_SDK', 'false').toLowerCase() === 'true',
    project: envGet('HAMESH_PROJECT', 'hamesh-local'),
    lang: envGet('HAMESH_LANG', 'ar'),
    maxPayloadBytes: 2 * 1024 * 1024,
  };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    const v = argv[i + 1];
    if (k === '--dir' && v) { args.dir = path.resolve(v); i++; }
    else if (k === '--reviews' && v) { args.reviews = path.resolve(v); i++; }
    else if (k === '--port' && v) { args.port = Number(v) || 4321; i++; }
    else if (k === '--host' && v) { args.host = v; i++; }
    else if (k === '--code' && v) { args.code = v; i++; }
    else if (k === '--project' && v) { args.project = v; i++; }
    else if (k === '--lang' && v) { args.lang = v; i++; }
    else if (k === '--block-bots') { args.blockBots = true; }
    else if (k === '--no-block-bots') { args.blockBots = false; }
    else if (k === '--auto-inject') { args.autoInject = true; }
  }
  return args;
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
};

const BAD_BOT_PATTERNS = [
  'googlebot', 'bingbot', 'duckduckbot', 'baiduspider', 'yandexbot',
  'gptbot', 'chatgpt-user', 'claudebot', 'anthropic-ai', 'ccbot', 'bytespider',
  'ahrefsbot', 'semrushbot', 'mj12bot', 'dotbot', 'scrapy', 'python-requests',
  'go-http-client', 'nikto', 'sqlmap', 'wpscan', 'headlesschrome', 'selenium',
];

const opts = parseArgs(process.argv);
const statePath = opts.reviews.replace(/\.md$/i, '') + '.json';
const authEnabled = opts.code.trim() !== '';

// In-memory sessions & rate limiting (for local/LAN/tunnel usage)
const sessions = new Map(); // sid -> { csrf, createdAt, lastSeen }
const rateLimits = new Map(); // ip -> number[] timestamps
const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000;
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

function timingSafeVerify(input, configured) {
  if (!input || !configured) return false;
  let expectedBuf;
  let actualBuf;
  if (configured.startsWith('sha256:')) {
    const hex = configured.slice(7).toLowerCase();
    const digest = crypto.createHash('sha256').update(input, 'utf8').digest('hex');
    expectedBuf = Buffer.from(hex, 'utf8');
    actualBuf = Buffer.from(digest, 'utf8');
  } else {
    expectedBuf = Buffer.from(configured, 'utf8');
    actualBuf = Buffer.from(input, 'utf8');
  }
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

function parseCookies(req) {
  const out = {};
  const raw = req.headers.cookie || '';
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
  }
  return out;
}

function getSession(req) {
  const sid = parseCookies(req).HAMESH_LOCAL_SID;
  if (!sid || !sessions.has(sid)) return null;
  const sess = sessions.get(sid);
  if (Date.now() - sess.lastSeen > SESSION_TTL_MS) {
    sessions.delete(sid);
    return null;
  }
  sess.lastSeen = Date.now();
  return { sid, ...sess };
}

function createSession() {
  const sid = crypto.randomBytes(24).toString('hex');
  const csrf = crypto.randomBytes(24).toString('hex');
  sessions.set(sid, { csrf, createdAt: Date.now(), lastSeen: Date.now() });
  return { sid, csrf };
}

function isBotRequest(req) {
  if (!opts.blockBots) return false;
  const ua = String(req.headers['user-agent'] || '').trim();
  if (!ua || ua.length < 8) return true;
  const lower = ua.toLowerCase();
  return BAD_BOT_PATTERNS.some((p) => lower.includes(p));
}

function checkRateLimit(ip) {
  const now = Date.now();
  const list = (rateLimits.get(ip) || []).filter((ts) => now - ts < LOCKOUT_MS);
  rateLimits.set(ip, list);
  if (list.length >= MAX_ATTEMPTS) {
    const retryAfter = Math.ceil((LOCKOUT_MS - (now - list[0])) / 1000);
    return { allowed: false, retryAfter: Math.max(1, retryAfter) };
  }
  return { allowed: true, retryAfter: 0 };
}

function recordFailure(ip) {
  const now = Date.now();
  const list = (rateLimits.get(ip) || []).filter((ts) => now - ts < LOCKOUT_MS);
  list.push(now);
  rateLimits.set(ip, list);
}

function setBaseHeaders(res) {
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive, nosnippet');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'no-referrer');
}

function sendJson(res, status, data) {
  setBaseHeaders(res);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(data));
}

function ensureDirFor(filePath) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
}

function readStoredReviews() {
  try {
    if (!fs.existsSync(statePath)) return [];
    const data = JSON.parse(fs.readFileSync(statePath, 'utf8'));
    return Array.isArray(data.reviews) ? data.reviews : [];
  } catch {
    return [];
  }
}

function readBody(req, maxBytes = opts.maxPayloadBytes) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (c) => {
      total += c.length;
      if (total > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function renderLoginHtml(error = '') {
  const errHtml = error ? `<div class="err">${error.replace(/</g, '&lt;')}</div>` : '';
  return `<!DOCTYPE html>
<html lang="${opts.lang}" dir="${opts.lang === 'ar' ? 'rtl' : 'ltr'}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow, noarchive" />
  <title>هامش — Private Access</title>
  <style>
    body{margin:0;min-height:100vh;display:grid;place-items:center;background:#070b14;color:#e2e8f0;font-family:system-ui,sans-serif;}
    .box{width:min(400px,92vw);background:#0f172a;border:1px solid rgba(148,163,184,.2);border-radius:16px;padding:24px;}
    h1{margin:0 0 8px;font-size:1.3rem;}
    p{margin:0 0 16px;color:#94a3b8;font-size:.9rem;}
    input{width:100%;box-sizing:border-box;padding:12px;border-radius:10px;border:1px solid rgba(148,163,184,.25);background:#060b16;color:#fff;font-size:1rem;}
    button{width:100%;margin-top:12px;padding:11px;border:none;border-radius:10px;background:#38bdf8;color:#041322;font-weight:700;font-size:.95rem;cursor:pointer;}
    .err{padding:10px 12px;border-radius:8px;background:rgba(248,113,113,.14);border:1px solid rgba(248,113,113,.35);color:#fecaca;margin-bottom:12px;font-size:.88rem;}
    .hp{position:absolute;left:-9999px;opacity:0;}
  </style>
</head>
<body>
  <div class="box">
    <h1>هامش — Hamesh</h1>
    <p>Enter the private access code to continue.</p>
    ${errHtml}
    <form method="POST" action="/login" autocomplete="off">
      <div class="hp"><input type="text" name="website" tabindex="-1" /></div>
      <input type="password" name="code" placeholder="Private access code..." required autofocus />
      <button type="submit">Unlock</button>
    </form>
  </div>
</body>
</html>`;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${opts.host}:${opts.port}`);
  const ip = req.socket.remoteAddress || '127.0.0.1';
  setBaseHeaders(res);

  // robots.txt
  if (req.method === 'GET' && url.pathname === '/robots.txt') {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('User-agent: *\nDisallow: /\n');
  }

  // Bot shield
  if (isBotRequest(req)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Access denied.');
  }

  // Login route when auth is enabled
  if (authEnabled && url.pathname === '/login') {
    if (req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      return res.end(renderLoginHtml());
    }
    if (req.method === 'POST') {
      const rl = checkRateLimit(ip);
      if (!rl.allowed) {
        res.writeHead(429, { 'Content-Type': 'text/html; charset=utf-8', 'Retry-After': String(rl.retryAfter) });
        return res.end(renderLoginHtml(`Too many attempts. Try again in ${rl.retryAfter}s.`));
      }
      try {
        const raw = await readBody(req, 8192);
        const params = new URLSearchParams(raw);
        if ((params.get('website') || '') !== '') {
          recordFailure(ip);
          res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
          return res.end('Forbidden');
        }
        const code = params.get('code') || '';
        if (!timingSafeVerify(code, opts.code)) {
          recordFailure(ip);
          res.writeHead(401, { 'Content-Type': 'text/html; charset=utf-8' });
          return res.end(renderLoginHtml('Invalid access code.'));
        }
        rateLimits.delete(ip);
        const { sid } = createSession();
        res.writeHead(302, {
          'Set-Cookie': `HAMESH_LOCAL_SID=${sid}; HttpOnly; SameSite=Lax; Path=/`,
          Location: '/',
        });
        return res.end();
      } catch {
        res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end('Bad request');
      }
    }
  }

  if (authEnabled && req.method === 'POST' && url.pathname === '/logout') {
    const sess = getSession(req);
    if (sess) sessions.delete(sess.sid);
    res.writeHead(302, {
      'Set-Cookie': 'HAMESH_LOCAL_SID=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0',
      Location: '/login',
    });
    return res.end();
  }

  // Enforce private code if configured
  let session = null;
  if (authEnabled) {
    session = getSession(req);
    const hdrCode = String(req.headers['x-hamesh-code'] || '');
    const authedByHeader = hdrCode !== '' && timingSafeVerify(hdrCode, opts.code);
    if (!session && !authedByHeader) {
      if (url.pathname.startsWith('/api/')) {
        return sendJson(res, 401, { ok: false, error: 'Unauthorized' });
      }
      res.writeHead(302, { Location: '/login' });
      return res.end();
    }
  }

  // Health endpoint
  if (req.method === 'GET' && url.pathname === '/api/hamesh/health') {
    return sendJson(res, 200, {
      ok: true,
      tool: 'hamesh-tool-node',
      reviewFile: path.basename(opts.reviews),
      serveDir: opts.dir,
      authEnabled,
      csrfToken: session ? session.csrf : '',
    });
  }

  // Get stored reviews
  if (req.method === 'GET' && url.pathname === '/api/hamesh/reviews') {
    return sendJson(res, 200, {
      ok: true,
      reviewFile: path.basename(opts.reviews),
      reviews: readStoredReviews(),
    });
  }

  // Save reviews + compiled markdown directly to disk
  if (req.method === 'POST' && url.pathname === '/api/hamesh/reviews') {
    if (authEnabled && session) {
      const csrf = String(req.headers['x-hamesh-csrf'] || '');
      if (!csrf || csrf !== session.csrf) {
        return sendJson(res, 403, { ok: false, error: 'Invalid CSRF token' });
      }
    }
    try {
      const raw = await readBody(req);
      const body = JSON.parse(raw || '{}');
      const reviews = Array.isArray(body.reviews) ? body.reviews : [];
      const markdown = typeof body.markdown === 'string' ? body.markdown : '';

      ensureDirFor(opts.reviews);
      fs.writeFileSync(opts.reviews, markdown, 'utf8');
      fs.writeFileSync(
        statePath,
        JSON.stringify({ project: body.project || opts.project, updatedAt: new Date().toISOString(), reviews }, null, 2),
        'utf8'
      );

      console.log(`[هامش Hamesh] Synced ${reviews.length} review(s) -> ${opts.reviews}`);
      return sendJson(res, 200, { ok: true, count: reviews.length, reviewFile: path.basename(opts.reviews) });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: String(err.message || err) });
    }
  }

  // Serve built-in SDK files via /hamesh-sdk/* or /sdk/*
  if (req.method === 'GET' && (url.pathname.startsWith('/hamesh-sdk/') || url.pathname.startsWith('/sdk/'))) {
    const rel = url.pathname.replace(/^\/(hamesh-)?sdk\//, '');
    const sdkRoot = path.resolve(ROOT_DIR, 'sdk');
    const sdkFile = path.resolve(sdkRoot, rel);
    if (sdkFile.startsWith(sdkRoot + path.sep) && fs.existsSync(sdkFile)) {
      const ext = path.extname(sdkFile).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      return fs.createReadStream(sdkFile).pipe(res);
    }
  }

  // Static file serving for HTML directory
  let reqPath;
  try {
    reqPath = decodeURIComponent(url.pathname);
  } catch {
    res.writeHead(400);
    return res.end('Bad Request');
  }
  if (reqPath === '/') reqPath = '/index.html';
  const target = path.resolve(opts.dir, '.' + reqPath);

  if (target !== opts.dir && !target.startsWith(opts.dir + path.sep)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  let filePath = target;
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, 'index.html');
  }

  if (!fs.existsSync(filePath)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Not found');
  }

  const ext = path.extname(filePath).toLowerCase();
  if ((ext === '.html' || ext === '.htm') && (opts.autoInject || session)) {
    let html = fs.readFileSync(filePath, 'utf8');
    const csrfMeta = session ? `<meta name="hamesh-csrf" content="${session.csrf}" />\n` : '';
    const noindex = '<meta name="robots" content="noindex, nofollow, noarchive" />\n';
    let headAdd = noindex + csrfMeta;
    let bodyAdd = '';
    if (opts.autoInject) {
      if (!/hamesh\.css/i.test(html)) {
        headAdd += '<link rel="stylesheet" href="/sdk/hamesh.css" />\n';
      }
      if (!/hamesh\.js/i.test(html)) {
        const pageId = path.basename(filePath, ext);
        bodyAdd += `<script src="/sdk/hamesh.js" data-hamesh-auto data-lang="${opts.lang}" data-project="${opts.project}" data-page-id="${pageId}" data-review-file="${path.basename(opts.reviews)}"></script>\n`;
      }
    }
    html = /<\/head>/i.test(html) ? html.replace(/<\/head>/i, headAdd + '</head>') : headAdd + html;
    if (bodyAdd) {
      html = /<\/body>/i.test(html) ? html.replace(/<\/body>/i, bodyAdd + '</body>') : html + bodyAdd;
    }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    return res.end(html);
  }

  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(opts.port, opts.host, () => {
  console.log('');
  console.log('  هامش — Hamesh Tool Local Review Server');
  console.log(`  Site URL     : http://${opts.host}:${opts.port}/`);
  console.log(`  Serving Dir  : ${opts.dir}`);
  console.log(`  Reviews File : ${opts.reviews}`);
  console.log(`  Private Code : ${authEnabled ? 'ENABLED' : 'OFF (local open mode)'}`);
  console.log(`  Bot Shield   : ${opts.blockBots ? 'ENABLED' : 'OFF'}`);
  console.log(`  Auto-Inject  : ${opts.autoInject ? 'ON' : 'OFF'}`);
  console.log('  Press Ctrl+C to stop.');
  console.log('');
});
