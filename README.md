<div dir="rtl">

# هامش — Hamesh Tool (Web PHP + Local Private Review Host)

> **أداة مراجعة هامشية خاصة وقابلة للاستضافة على الويب (PHP) أو التشغيل المحلي (Node.js / HTML+JS+CSS) — محمية برمز دخول خاص + لوحة تحكم اختيارية للمدير + حماية متعددة الطبقات ضد البوتات ومحركات البحث.**

[English Documentation ↓](#english-documentation)

---

## المميزات الرئيسية

- **حزمة مستقلة خفيفة (Zero-Dependency JS/HTML/CSS):** تستخدم `sdk/hamesh.js` و `sdk/hamesh.css` بدون أي مكتبات خارجية أو خطوات بناء (`npm build`).
- **استضافة ويب جاهزة عبر PHP 8.0+ (`php/`):** تعمل مباشرة على أي استضافة مشتركة (cPanel / Apache / Nginx / VPS) بدون Composer.
- **حماية برمز دخول خاص + رمز مدير اختياري:**
  - **رمز الدخول (`HAMESH_ACCESS_CODE`):** يغلق البوابة بالكامل (المستندات + ملفات SDK + واجهة API). تدعم الرمز النصي أو المشفّر (`password_hash` أو `sha256:`).
  - **رمز المدير (`HAMESH_ADMIN_CODE` — اختياري):** يفتح لوحة التحكم `/admin` لرفع/حذف مستندات `.html` و `.md`، تحميل `hamesh-reviews.md`، تفعيل وضع القراءة فقط، ومسح الملاحظات.
  - **إغلاق تلقائي آمن (Fail-Closed):** لن تُفتح البوابة للعامة ما لم يتم ضبط `HAMESH_ACCESS_CODE`.
- **حماية شاملة ضد البوتات ومحركات البحث:**
  - ملف `robots.txt` يمنع جميع العناكب ومحركات البحث وبوتات الذكاء الاصطناعي (`GPTBot`, `CCBot`, `ClaudeBot`, ...).
  - ترويسات `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet` و `<meta name="robots">` في كل صفحة.
  - حظر User-Agents للبوتات والسكربتات وأدوات الفحص، وحقل Honeypot خفي، وفحص زمن الإرسال، وحظر مؤقت (Rate Limit) بعد المحاولات الفاشلة، وحماية CSRF كاملة.
  - منع الوصول المباشر لمجلدات `php/docs/` و `php/storage/` و `.env` عبر `.htaccess` و `nginx.conf.example`.
- **حقن تلقائي للـ SDK ودعم ملفات Markdown:** ضع أي ملف `.html` أو `.md` داخل `php/docs/` (أو ارفعه من `/admin`) وسيتم عرضه وحقن أداة هامش فيه تلقائياً.
- **دعم كامل للجوال (iOS Safari و Android Chrome):** تحديد النص باللمس (`selectionchange`/`touchend`) مع شريط إضافة ملاحظة مثبت أسفل الشاشة لتفادي تعارضه مع قائمة النسخ، ودعم `100dvh` و `safe-area-inset` ومنع التكبير التلقائي لحقول الإدخال على iOS.
- **جاهز لوكلاء الذكاء الاصطناعي (LLM-Ready):** يتضمن `llms.txt` و `AGENTS.md` لفهم المشروع وتشغيله وتطبيق ملف `hamesh-reviews.md` دفعة واحدة وبأقل استهلاك للـ Tokens.
- **دعم أصلي لـ React و TypeScript (بدون خطوات بناء):** يتضمن `hamesh-tool/react` (`<HameshReview />`، `<HameshProvider />`، و `useHamesh()`) مع توجيه `'use client'` للعمل المباشر مع Next.js App Router و Vite و Remix و Astro، وتعريفات TypeScript كاملة (`sdk/hamesh.d.ts` و `react/index.d.ts`) مع دعم كامل لتبديل الصفحات في تطبيقات SPA.
- **خادم محلي عبر Node.js (`server/hamesh-server.mjs`):** للتشغيل السريع على جهازك مع دعم اختياري للرمز الخاص وحظر البوتات.

---

## التشغيل السريع (PHP Web Hosting)

1. انسخ ملف الإعدادات واضبط الرمز الخاص:
```bash
cp .env.example .env
# أو للاستضافة المشتركة بدون .env:
cp php/config.local.php.example php/config.local.php
```
2. أنشئ رمزاً قوياً (أو Hash مشفّر):
```bash
node scripts/hash-code.mjs
```
3. وجّه مجلد الموقع (Document Root) إلى مجلد `php/` (على Apache/cPanel أو Nginx باستخدام `php/nginx.conf.example`).
   - للتجربة المحلية الفورية عبر PHP:
```bash
php -S 127.0.0.1:8080 -t php php/router.php
# افتح http://127.0.0.1:8080
```
4. ضع ملفات `.html` أو `.md` في `php/docs/` أو ارفعها من `/admin` بعد الدخول برمز المدير.

---

## التشغيل المحلي (Node.js)

```bash
# تجربة سريعة مفتوحة محلياً
npm run demo

# أو مع رمز دخول خاص + حماية ضد البوتات + حقن تلقائي للـ SDK
node server/hamesh-server.mjs \
  --dir ./demo \
  --reviews ./demo/hamesh-reviews.md \
  --port 4321 \
  --code "your-private-code" \
  --block-bots \
  --auto-inject
```

</div>

---

<a id="english-documentation"></a>

# هامش — Hamesh Tool (English Documentation)

Self-hosted, zero-dependency private margin-review tool built on **Hamesh (MarginMD)**.
Host and control private HTML/Markdown review documents on **any PHP web server** or run **locally with Node.js / static HTML+JS+CSS**, protected by a private access code, optional admin control panel, and multi-layer bot protection.

## Repository Structure

```text
hamesh-tool/
├── sdk/                       # Standalone zero-dependency hamesh.js + hamesh.mjs (ESM) + hamesh.d.ts (TS) + hamesh.css
├── react/                     # Zero-dependency React/Next.js bindings (<HameshReview />, <HameshProvider />, useHamesh) + TS types
├── php/                       # Ready-to-deploy PHP 8.0+ Web Host (Apache / cPanel / Nginx)
│   ├── index.php              # Front controller: bot shield -> auth gate -> doc viewer / API / admin
│   ├── router.php             # Router for PHP built-in dev server (`php -S`)
│   ├── config.php             # Loads .env or php/config.local.php (fail-closed if unconfigured)
│   ├── config.local.php.example
│   ├── .htaccess              # Apache rewrite + bot blocking + denies direct access to private files
│   ├── nginx.conf.example     # Reference Nginx server block
│   ├── robots.txt             # Disallow: / (blocks search engines & AI scrapers)
│   ├── lib/
│   │   ├── Security.php       # Bot UA filter, rate limiter, honeypot, CSRF, timing-safe auth
│   │   ├── Storage.php        # Path-safe doc & review storage + Markdown renderer
│   │   └── Views.php          # Bilingual (Arabic RTL / English LTR) Login, Hub, and Admin UI
│   ├── docs/                  # Hosted .html / .md documents (direct HTTP access denied)
│   └── storage/               # Protected hamesh-reviews.md, .json & rate-limit state (denied)
├── server/
│   └── hamesh-server.mjs      # Zero-dependency Node.js local server (with optional --code & --block-bots)
├── demo/
│   └── index.html             # Standalone local demo page
└── scripts/
    └── hash-code.mjs          # CLI helper to generate random private codes & sha256 hashes
```

## 1. Hosting on a PHP Web Server (Shared Hosting / cPanel / VPS)

1. Upload the repository (or upload `php/` + `sdk/`).
2. Point your domain or subdomain **Document Root** to `php/` (or host inside a subdirectory — base path is auto-detected).
3. Configure your private access code using **either**:
   - `.env` (copy `.env.example` → `.env`), **or**
   - `php/config.local.php` (copy `php/config.local.php.example` → `php/config.local.php`).
4. Set `HAMESH_ACCESS_CODE` (plain text, `password_hash()`, or `sha256:<hex>` from `node scripts/hash-code.mjs`).
5. Optionally set `HAMESH_ADMIN_CODE` to enable `/admin` for uploading/deleting `.html` & `.md` documents, downloading `hamesh-reviews.md`, toggling read-only lockdown, and clearing reviews.
6. Test locally with PHP's built-in server:
   ```bash
   npm run serve:php
   # Open http://127.0.0.1:8080
   ```

> **Note:** For shared hosting where `sdk/` cannot live outside the web root, copy the `sdk/` folder into `php/sdk/` — `php/config.php` detects it automatically.

## 2. Running Locally (Node.js)

```bash
# Quick local demo
npm run demo

# Protected local/LAN/tunnel mode
node server/hamesh-server.mjs \
  --dir ./path/to/html \
  --reviews ./hamesh-reviews.md \
  --port 4321 \
  --code "your-private-code" \
  --block-bots \
  --auto-inject
```

## 3. Using with React, Next.js & TypeScript

Install directly from GitHub (or local path):

```bash
npm install github:JadaanDev/hamesh-tool
```

### React / Vite / Next.js (App Router & Pages Router)

`hamesh-tool/react` includes `'use client'`, is 100% SSR-safe & React StrictMode-safe, and updates highlights automatically on route changes:

```tsx
import 'hamesh-tool/styles.css';
import { HameshReview } from 'hamesh-tool/react';

export function AppLayout({ children, pathname }: { children: React.ReactNode; pathname: string }) {
  return (
    <>
      {children}
      <HameshReview
        enabled={process.env.NODE_ENV === 'development'}
        project="my-website"
        pageId={pathname}
        sourceFile={`src/app${pathname}/page.tsx`}
        lang="ar"
      />
    </>
  );
}
```

### Using the `useHamesh()` Hook & Provider

Wrap your app with `<HameshProvider>` to read reactive review state (`reviews`, `openCount`, `isOpen`) or control Hamesh programmatically from any component:

```tsx
import 'hamesh-tool/styles.css';
import { HameshProvider, useHamesh } from 'hamesh-tool/react';

function ReviewToolbar() {
  const { openCount, toggle, refreshHighlights, copyMarkdown } = useHamesh();
  return (
    <div>
      <button onClick={toggle}>Reviews ({openCount})</button>
      <button onClick={refreshHighlights}>Refresh Highlights</button>
      <button onClick={() => copyMarkdown(true)}>Copy AI Prompt</button>
    </div>
  );
}

export default function App() {
  return (
    <HameshProvider project="my-website" lang="en">
      <ReviewToolbar />
      <main>Select any text to add a margin review.</main>
    </HameshProvider>
  );
}
```

### Plain TypeScript / ESM (Astro, Svelte, Vue, Vanilla TS)

```ts
import 'hamesh-tool/styles.css';
import Hamesh, { type HameshInitOptions } from 'hamesh-tool';

const options: HameshInitOptions = {
  project: 'my-ts-site',
  pageId: window.location.pathname,
  sourceFile: 'src/pages/index.astro',
  lang: 'en',
};

const instance = Hamesh.init(options);
// On SPA route change:
instance?.setPage({ pageId: '/about', pageTitle: 'About', sourceFile: 'src/pages/about.astro' });
// On cleanup:
instance?.destroy();
```

## 4. Security & Bot Protection Built In

| Layer | Protection |
| :--- | :--- |
| **Access Control** | Fail-closed private access code (`HAMESH_ACCESS_CODE`), optional separate `HAMESH_ADMIN_CODE`, timing-safe verification (`hash_equals` / `password_verify` / `timingSafeEqual`), `HttpOnly` + `SameSite=Lax` sessions with idle TTL. |
| **Anti-Indexing** | `robots.txt` (`Disallow: /`), `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet, noimageindex`, and `<meta name="robots">` on all pages. |
| **Bot & Scraper Shield** | Blocks known search crawlers, AI scrapers, headless browsers, and vulnerability scanners (`403 Forbidden`), plus login honeypot field and minimum form-submit timing check. |
| **Brute-Force Defense** | Per-IP rate limiting with automatic lockout (`429 Too Many Requests` + `Retry-After`) and randomized verification delay. |
| **CSRF & Direct-Access Lock** | Per-session CSRF tokens (`X-Hamesh-CSRF`), `.htaccess` + Nginx rules blocking direct HTTP access to `docs/`, `storage/`, `lib/`, `config*.php`, and `.env`. |

## License

MIT © Mohammed Jadaan ([JadaanDev](https://github.com/JadaanDev/hamesh-tool))
