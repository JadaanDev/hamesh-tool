<?php
declare(strict_types=1);

/**
 * هامش — Hamesh Tool Bilingual (Arabic RTL / English LTR) UI Views
 */

if (!defined('HAMESH_BOOT')) {
    http_response_code(403);
    exit('Forbidden');
}

final class HameshViews
{
    private static function e(string $s): string
    {
        return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    }

    private static function baseCss(): string
    {
        return <<<'CSS'
:root {
  --bg: #070b14;
  --panel: #0f172a;
  --panel-2: #111c33;
  --border: rgba(148, 163, 184, 0.18);
  --text: #e2e8f0;
  --muted: #94a3b8;
  --accent: #38bdf8;
  --accent-2: #0ea5e9;
  --ok: #34d399;
  --warn: #fbbf24;
  --danger: #f87171;
}
* { box-sizing: border-box; }
body {
  margin: 0;
  min-height: 100vh;
  background: radial-gradient(circle at top right, rgba(56, 189, 248, 0.12), transparent 45%), var(--bg);
  color: var(--text);
  font-family: system-ui, -apple-system, "Segoe UI", "Cairo", sans-serif;
  line-height: 1.65;
}
a { color: var(--accent); text-decoration: none; }
a:hover { text-decoration: underline; }
.wrap { max-width: 980px; margin: 0 auto; padding: 32px 20px 80px; }
.topbar {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
  gap: 12px; margin-bottom: 24px; padding-bottom: 16px; border-bottom: 1px solid var(--border);
}
.brand { display: flex; align-items: center; gap: 10px; font-weight: 800; font-size: 1.25rem; color: #fff; }
.badge {
  display: inline-flex; align-items: center; gap: 6px; padding: 3px 10px; border-radius: 999px;
  font-size: 0.78rem; font-weight: 600; background: rgba(56, 189, 248, 0.14); color: #7dd3fc;
  border: 1px solid rgba(56, 189, 248, 0.25);
}
.badge.ok { background: rgba(52, 211, 153, 0.14); color: #6ee7b7; border-color: rgba(52, 211, 153, 0.28); }
.badge.warn { background: rgba(251, 191, 36, 0.14); color: #fcd34d; border-color: rgba(251, 191, 36, 0.28); }
.badge.danger { background: rgba(248, 113, 113, 0.14); color: #fca5a5; border-color: rgba(248, 113, 113, 0.28); }
.card {
  background: rgba(15, 23, 42, 0.84); border: 1px solid var(--border);
  border-radius: 16px; padding: 22px 24px; margin-bottom: 18px;
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.28);
}
.btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  padding: 9px 15px; border-radius: 10px; border: 1px solid var(--border);
  background: var(--panel-2); color: var(--text); font-weight: 600; font-size: 0.9rem;
  cursor: pointer; text-decoration: none; transition: 0.15s ease;
}
.btn:hover { border-color: var(--accent); color: #fff; text-decoration: none; }
.btn.primary { background: linear-gradient(135deg, var(--accent), var(--accent-2)); color: #041322; border: none; }
.btn.primary:hover { filter: brightness(1.08); }
.btn.danger { background: rgba(248, 113, 113, 0.14); color: #fca5a5; border-color: rgba(248, 113, 113, 0.35); }
.btn.sm { padding: 6px 11px; font-size: 0.82rem; border-radius: 8px; }
.actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.input {
  width: 100%; padding: 12px 14px; border-radius: 10px; border: 1px solid var(--border);
  background: #060b16; color: #fff; font-size: 1rem; outline: none;
}
.input:focus { border-color: var(--accent); box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.18); }
.alert {
  padding: 12px 14px; border-radius: 10px; margin-bottom: 16px; font-size: 0.92rem;
  border: 1px solid rgba(248, 113, 113, 0.35); background: rgba(248, 113, 113, 0.12); color: #fecaca;
}
.alert.ok { border-color: rgba(52, 211, 153, 0.35); background: rgba(52, 211, 153, 0.12); color: #a7f3d0; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 14px; }
.doc-card {
  display: flex; flex-direction: column; justify-content: space-between; gap: 12px;
  padding: 18px; border-radius: 14px; background: rgba(17, 28, 51, 0.72); border: 1px solid var(--border);
}
.doc-card:hover { border-color: rgba(56, 189, 248, 0.45); }
.doc-title { font-weight: 700; color: #fff; font-size: 1.02rem; margin: 0 0 4px; word-break: break-word; }
.meta { color: var(--muted); font-size: 0.82rem; }
.hp-field { position: absolute; left: -9999px; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
.center-box { max-width: 440px; margin: 9vh auto 0; }
.stat-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 12px; margin-bottom: 18px; }
.stat { background: rgba(17, 28, 51, 0.72); border: 1px solid var(--border); border-radius: 12px; padding: 14px 16px; }
.stat .num { font-size: 1.5rem; font-weight: 800; color: #fff; }
.stat .lbl { font-size: 0.82rem; color: var(--muted); }
pre.md-preview {
  background: #020617; border: 1px solid var(--border); border-radius: 10px;
  padding: 14px; overflow-x: auto; max-height: 360px; font-size: 0.85rem; color: #cbd5e1;
}
table { width: 100%; border-collapse: collapse; }
th, td { text-align: start; padding: 10px 8px; border-bottom: 1px solid var(--border); font-size: 0.9rem; }
th { color: var(--muted); font-weight: 600; }
.table-wrap { width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch; }
@media (max-width: 640px) {
  .wrap { padding: 18px 14px calc(72px + env(safe-area-inset-bottom, 0px)); }
  .card { padding: 16px; border-radius: 14px; }
  .btn { min-height: 42px; touch-action: manipulation; }
  .input { font-size: 16px; }
  .center-box { margin-top: 4vh; }
}
CSS;
    }

    public static function renderSetupRequired(string $lang): string
    {
        $isAr = $lang === 'ar';
        $dir = $isAr ? 'rtl' : 'ltr';
        $css = self::baseCss();
        $title = $isAr ? 'هامش — يلزم إعداد رمز الدخول الخاص' : 'Hamesh — Private Access Code Required';
        $heading = $isAr ? 'البوابة مغلقة للأمان' : 'Portal Locked for Security';
        $msg = $isAr
            ? 'لم يتم ضبط رمز الدخول الخاص بعد. لن تفتح هذه البوابة للعامة حتى تقوم بتعيين <code>HAMESH_ACCESS_CODE</code> في ملف <code>.env</code> أو إنشاء <code>php/config.local.php</code>.'
            : 'No private access code is configured yet. This portal fails closed until you set <code>HAMESH_ACCESS_CODE</code> in <code>.env</code> or create <code>php/config.local.php</code>.';

        return <<<HTML
<!DOCTYPE html>
<html lang="{$lang}" dir="{$dir}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="robots" content="noindex, nofollow, noarchive" />
  <title>{$title}</title>
  <style>{$css}</style>
</head>
<body>
  <div class="wrap">
    <div class="center-box card">
      <div class="brand" style="margin-bottom:12px;">هامش • Hamesh <span class="badge danger">LOCKED</span></div>
      <h2 style="margin:0 0 10px;">{$heading}</h2>
      <p style="color:var(--muted);">{$msg}</p>
      <pre class="md-preview" dir="ltr">cp .env.example .env
# Set HAMESH_ACCESS_CODE=your-secret-code
# Optional: HAMESH_ADMIN_CODE=your-admin-code</pre>
    </div>
  </div>
</body>
</html>
HTML;
    }

    public static function renderLogin(array $params): string
    {
        $lang = $params['lang'] === 'en' ? 'en' : 'ar';
        $isAr = $lang === 'ar';
        $dir = $isAr ? 'rtl' : 'ltr';
        $css = self::baseCss();
        $siteTitle = self::e($params['site_title']);
        $base = self::e($params['base_path']);
        $csrf = self::e($params['csrf']);
        $ts = (int) $params['timestamp'];
        $error = (string) ($params['error'] ?? '');
        $next = self::e((string) ($params['next'] ?? ''));

        $t = $isAr ? [
            'sub'       => 'بوابة المراجعة الخاصة • محمية ضد البوتات',
            'label'     => 'رمز الدخول الخاص (أو رمز المدير)',
            'ph'        => 'أدخل الرمز السري...',
            'submit'    => 'دخول آمن',
            'switch'    => 'English',
            'switchTo'  => 'en',
            'shield'    => 'محمي بـ No-Index + Rate Limit + CSRF',
        ] : [
            'sub'       => 'Private Review Portal • Bot-Protected',
            'label'     => 'Private Access Code (or Admin Code)',
            'ph'        => 'Enter your secret code...',
            'submit'    => 'Unlock Portal',
            'switch'    => 'العربية',
            'switchTo'  => 'ar',
            'shield'    => 'Protected by No-Index + Rate Limit + CSRF',
        ];

        $errHtml = $error !== '' ? '<div class="alert">' . self::e($error) . '</div>' : '';

        return <<<HTML
<!DOCTYPE html>
<html lang="{$lang}" dir="{$dir}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="robots" content="noindex, nofollow, noarchive, nosnippet" />
  <title>{$siteTitle}</title>
  <style>{$css}</style>
</head>
<body>
  <div class="wrap">
    <div class="center-box card">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
        <div class="brand">هامش <span class="badge">Hamesh</span></div>
        <a class="btn sm" href="{$base}/login?lang={$t['switchTo']}">{$t['switch']}</a>
      </div>
      <p class="meta" style="margin:0 0 18px;">{$t['sub']}</p>
      {$errHtml}
      <form method="POST" action="{$base}/login" autocomplete="off">
        <input type="hidden" name="csrf" value="{$csrf}" />
        <input type="hidden" name="_ts" value="{$ts}" />
        <input type="hidden" name="next" value="{$next}" />
        <div class="hp-field" aria-hidden="true">
          <label>Website <input type="text" name="website" tabindex="-1" autocomplete="off" /></label>
        </div>
        <label style="display:block; margin-bottom:8px; font-weight:600; font-size:0.92rem;">{$t['label']}</label>
        <input class="input" type="password" name="code" placeholder="{$t['ph']}" required autofocus />
        <button class="btn primary" type="submit" style="width:100%; margin-top:14px;">{$t['submit']}</button>
      </form>
      <div class="meta" style="margin-top:16px; text-align:center;">{$t['shield']}</div>
    </div>
  </div>
</body>
</html>
HTML;
    }

    public static function renderHub(array $params): string
    {
        $lang = $params['lang'] === 'en' ? 'en' : 'ar';
        $isAr = $lang === 'ar';
        $dir = $isAr ? 'rtl' : 'ltr';
        $css = self::baseCss();
        $siteTitle = self::e($params['site_title']);
        $base = self::e($params['base_path']);
        $csrf = self::e($params['csrf']);
        $docs = $params['docs'];
        $reviews = $params['reviews'];
        $isAdmin = (bool) $params['is_admin'];
        $readonly = (bool) $params['readonly'];

        $openCount = 0;
        $resolvedCount = 0;
        foreach ($reviews as $r) {
            if (($r['status'] ?? 'open') === 'resolved') {
                $resolvedCount++;
            } else {
                $openCount++;
            }
        }

        $t = $isAr ? [
            'docs'      => 'المستندات المتاحة للمراجعة',
            'open'      => 'فتح للمراجعة',
            'empty'     => 'لا توجد مستندات في مجلد docs/ بعد. أضف ملفات HTML أو Markdown.',
            'admin'     => 'لوحة التحكم',
            'dlMd'      => 'تحميل hamesh-reviews.md',
            'logout'    => 'تسجيل الخروج',
            'roleAdmin' => 'مدير',
            'roleRev'   => 'مراجع',
            'roBadge'   => 'وضع القراءة فقط',
            'statDocs'  => 'المستندات',
            'statOpen'  => 'ملاحظات مفتوحة',
            'statRes'   => 'ملاحظات مكتملة',
            'switch'    => 'English',
            'switchTo'  => 'en',
        ] : [
            'docs'      => 'Documents Available for Review',
            'open'      => 'Open & Review',
            'empty'     => 'No documents in docs/ yet. Upload or place .html / .md files there.',
            'admin'     => 'Admin Panel',
            'dlMd'      => 'Download hamesh-reviews.md',
            'logout'    => 'Logout',
            'roleAdmin' => 'Admin',
            'roleRev'   => 'Reviewer',
            'roBadge'   => 'Read-Only Mode',
            'statDocs'  => 'Documents',
            'statOpen'  => 'Open Reviews',
            'statRes'   => 'Resolved',
            'switch'    => 'العربية',
            'switchTo'  => 'ar',
        ];

        $roleBadge = $isAdmin
            ? '<span class="badge ok">' . $t['roleAdmin'] . '</span>'
            : '<span class="badge">' . $t['roleRev'] . '</span>';
        $roHtml = $readonly ? '<span class="badge warn">' . $t['roBadge'] . '</span>' : '';
        $adminBtn = $isAdmin ? '<a class="btn primary sm" href="' . $base . '/admin">' . $t['admin'] . '</a>' : '';

        $cardsHtml = '';
        if (count($docs) === 0) {
            $cardsHtml = '<div class="card meta">' . $t['empty'] . '</div>';
        } else {
            $cardsHtml = '<div class="grid">';
            foreach ($docs as $d) {
                $name = self::e($d['name']);
                $urlName = rawurlencode($d['name']);
                $dTitle = self::e($d['title']);
                $ext = strtoupper(self::e($d['ext']));
                $kb = number_format(max(1, (int) round($d['size'] / 1024)));
                $date = date('Y-m-d H:i', $d['modified']);
                $cardsHtml .= <<<CARD
<div class="doc-card">
  <div>
    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
      <span class="badge">{$ext}</span>
      <span class="meta">{$kb} KB</span>
    </div>
    <h3 class="doc-title">{$dTitle}</h3>
    <div class="meta">{$name} • {$date}</div>
  </div>
  <a class="btn primary sm" href="{$base}/doc/{$urlName}">{$t['open']}</a>
</div>
CARD;
            }
            $cardsHtml .= '</div>';
        }

        $docCount = count($docs);

        return <<<HTML
<!DOCTYPE html>
<html lang="{$lang}" dir="{$dir}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="robots" content="noindex, nofollow, noarchive" />
  <title>{$siteTitle}</title>
  <style>{$css}</style>
</head>
<body>
  <div class="wrap">
    <header class="topbar">
      <div class="brand">{$siteTitle} {$roleBadge} {$roHtml}</div>
      <div class="actions">
        {$adminBtn}
        <a class="btn sm" href="{$base}/download/reviews.md">{$t['dlMd']}</a>
        <a class="btn sm" href="{$base}/?lang={$t['switchTo']}">{$t['switch']}</a>
        <form method="POST" action="{$base}/logout" style="margin:0;">
          <input type="hidden" name="csrf" value="{$csrf}" />
          <button class="btn danger sm" type="submit">{$t['logout']}</button>
        </form>
      </div>
    </header>

    <section class="stat-row">
      <div class="stat"><div class="num">{$docCount}</div><div class="lbl">{$t['statDocs']}</div></div>
      <div class="stat"><div class="num">{$openCount}</div><div class="lbl">{$t['statOpen']}</div></div>
      <div class="stat"><div class="num">{$resolvedCount}</div><div class="lbl">{$t['statRes']}</div></div>
    </section>

    <h2 style="margin:0 0 14px; font-size:1.15rem;">{$t['docs']}</h2>
    {$cardsHtml}
  </div>
</body>
</html>
HTML;
    }

    public static function renderAdmin(array $params): string
    {
        $lang = $params['lang'] === 'en' ? 'en' : 'ar';
        $isAr = $lang === 'ar';
        $dir = $isAr ? 'rtl' : 'ltr';
        $css = self::baseCss();
        $siteTitle = self::e($params['site_title']);
        $base = self::e($params['base_path']);
        $csrf = self::e($params['csrf']);
        $docs = $params['docs'];
        $reviews = $params['reviews'];
        $markdown = (string) $params['markdown'];
        $readonly = (bool) $params['readonly'];
        $stats = $params['stats'];
        $flash = (string) ($params['flash'] ?? '');
        $flashOk = (bool) ($params['flash_ok'] ?? true);

        $flashHtml = '';
        if ($flash !== '') {
            $cls = $flashOk ? 'alert ok' : 'alert';
            $flashHtml = '<div class="' . $cls . '">' . self::e($flash) . '</div>';
        }

        $rows = '';
        foreach ($docs as $d) {
            $name = self::e($d['name']);
            $urlName = rawurlencode($d['name']);
            $kb = number_format(max(1, (int) round($d['size'] / 1024)));
            $rows .= <<<ROW
<tr>
  <td><a href="{$base}/doc/{$urlName}">{$name}</a></td>
  <td>{$kb} KB</td>
  <td>
    <form method="POST" action="{$base}/admin/action" style="margin:0; display:inline;" onsubmit="return confirm('Delete {$name}?');">
      <input type="hidden" name="csrf" value="{$csrf}" />
      <input type="hidden" name="action" value="delete_doc" />
      <input type="hidden" name="name" value="{$name}" />
      <button class="btn danger sm" type="submit">Delete</button>
    </form>
  </td>
</tr>
ROW;
        }
        if ($rows === '') {
            $rows = '<tr><td colspan="3" class="meta">No documents yet.</td></tr>';
        }

        $roLabel = $readonly
            ? ($isAr ? 'إلغاء وضع القراءة فقط (السماح بالحفظ)' : 'Disable Read-Only (Allow Writes)')
            : ($isAr ? 'تفعيل وضع القراءة فقط (تجميد الملاحظات)' : 'Enable Read-Only Lockdown');
        $botStatus = $stats['block_bots'] ? 'ON' : 'OFF';
        $failCount = (int) $stats['recent_failures'];
        $revCount = count($reviews);
        $mdPreview = self::e($markdown !== '' ? $markdown : '(No synced reviews yet)');

        return <<<HTML
<!DOCTYPE html>
<html lang="{$lang}" dir="{$dir}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="robots" content="noindex, nofollow, noarchive" />
  <title>Admin • {$siteTitle}</title>
  <style>{$css}</style>
</head>
<body>
  <div class="wrap">
    <header class="topbar">
      <div class="brand">Admin Control Panel <span class="badge ok">هامش</span></div>
      <div class="actions">
        <a class="btn sm" href="{$base}/">← Portal Hub</a>
        <a class="btn sm" href="{$base}/download/reviews.md">Download .md</a>
        <a class="btn sm" href="{$base}/download/reviews.json">Download .json</a>
        <form method="POST" action="{$base}/logout" style="margin:0;">
          <input type="hidden" name="csrf" value="{$csrf}" />
          <button class="btn danger sm" type="submit">Logout</button>
        </form>
      </div>
    </header>

    {$flashHtml}

    <section class="stat-row">
      <div class="stat"><div class="num">{$revCount}</div><div class="lbl">Synced Reviews</div></div>
      <div class="stat"><div class="num">{$botStatus}</div><div class="lbl">Bot Shield</div></div>
      <div class="stat"><div class="num">{$failCount}</div><div class="lbl">Blocked / Failed Attempts</div></div>
    </section>

    <div class="card">
      <h3 style="margin-top:0;">Upload Document (.html, .htm, .md)</h3>
      <form method="POST" action="{$base}/admin/action" enctype="multipart/form-data" class="actions">
        <input type="hidden" name="csrf" value="{$csrf}" />
        <input type="hidden" name="action" value="upload_doc" />
        <input class="input" type="file" name="document" accept=".html,.htm,.md" required style="max-width:420px;" />
        <button class="btn primary" type="submit">Upload</button>
      </form>
    </div>

    <div class="card">
      <h3 style="margin-top:0;">Hosted Documents</h3>
      <div class="table-wrap">
        <table>
          <thead><tr><th>File</th><th>Size</th><th>Action</th></tr></thead>
          <tbody>{$rows}</tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <h3 style="margin-top:0;">Portal &amp; Reviews Control</h3>
      <div class="actions" style="margin-bottom:14px;">
        <form method="POST" action="{$base}/admin/action" style="margin:0;">
          <input type="hidden" name="csrf" value="{$csrf}" />
          <input type="hidden" name="action" value="toggle_readonly" />
          <button class="btn" type="submit">{$roLabel}</button>
        </form>
        <form method="POST" action="{$base}/admin/action" style="margin:0;" onsubmit="return confirm('Clear all resolved reviews?');">
          <input type="hidden" name="csrf" value="{$csrf}" />
          <input type="hidden" name="action" value="clear_resolved" />
          <button class="btn" type="submit">Clear Resolved</button>
        </form>
        <form method="POST" action="{$base}/admin/action" style="margin:0;" onsubmit="return confirm('Clear ALL reviews? This cannot be undone.');">
          <input type="hidden" name="csrf" value="{$csrf}" />
          <input type="hidden" name="action" value="clear_all" />
          <button class="btn danger" type="submit">Reset All Reviews</button>
        </form>
      </div>
      <pre class="md-preview" dir="ltr">{$mdPreview}</pre>
    </div>
  </div>
</body>
</html>
HTML;
    }

    public static function renderFloatingBar(string $basePath, string $csrf, bool $isAdmin, bool $readonly): string
    {
        $base = self::e($basePath);
        $csrfEsc = self::e($csrf);
        $adminLink = $isAdmin ? '<a href="' . $base . '/admin" style="color:#7dd3fc;text-decoration:none;font-weight:600;">Admin</a>' : '';
        $roTag = $readonly ? '<span style="color:#fcd34d;font-weight:600;">Read-Only</span>' : '';

        return <<<HTML
<div class="hm-root" data-hamesh-ignore="true" style="position:fixed;top:max(10px,env(safe-area-inset-top));left:10px;z-index:2147483000;display:flex;align-items:center;gap:8px;padding:6px 11px;border-radius:999px;background:rgba(15,23,42,0.92);border:1px solid rgba(148,163,184,0.25);backdrop-filter:blur(8px);font-family:system-ui,sans-serif;font-size:12px;color:#e2e8f0;box-shadow:0 8px 24px rgba(0,0,0,0.35);max-width:calc(100vw - 20px);">
  <a href="{$base}/" style="color:#fff;text-decoration:none;font-weight:700;">← هامش Portal</a>
  {$adminLink}
  {$roTag}
  <form method="POST" action="{$base}/logout" style="margin:0;display:inline;">
    <input type="hidden" name="csrf" value="{$csrfEsc}" />
    <button type="submit" style="background:none;border:none;color:#fca5a5;cursor:pointer;font-size:12px;font-weight:600;padding:0;">Logout</button>
  </form>
</div>
HTML;
    }
}
