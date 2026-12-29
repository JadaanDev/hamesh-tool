# AGENTS.md — هامش (Hamesh Tool)

Read [llms.txt](./llms.txt) first for the complete architecture map, environment variables, API contract, and CLI commands.

## Core Operating Rules

1. **Zero-Dependency Standard:** Keep `sdk/`, `react/`, `php/`, and `server/` 100% dependency-free (vanilla JS/CSS, optional `react` peer dependency only, plain PHP 8.0+, Node.js built-ins only). Do not introduce Composer, npm runtime dependencies, or build steps unless explicitly requested.
2. **Security Invariants (Never Weaken):**
   - PHP portal MUST remain **fail-closed** when `HAMESH_ACCESS_CODE` is empty.
   - Never expose `php/docs/`, `php/storage/`, `php/lib/`, `.env`, or `php/config.local.php` to direct HTTP access.
   - All state-changing POST routes (`/login`, `/logout`, `/api/hamesh/reviews`, `/admin/action`) MUST verify CSRF tokens.
   - Always preserve `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet`, `robots.txt` (`Disallow: /`), rate limiting, honeypot checks, and timing-safe secret verification (`hash_equals` / `password_verify` / `crypto.timingSafeEqual`).
   - Never commit `.env`, `php/config.local.php`, or private review files.
3. **Mobile-First Compatibility (iOS Safari & Android Chrome):**
   - Preserve `selectionchange` / `touchend` selection handling and bottom-docked `.hm-pill-mobile` positioning so mobile browsers never collide with native Copy/Share callouts.
   - Keep `font-size: 16px` on mobile inputs/textareas (prevents iOS auto-zoom), `100dvh` on full-height drawers, and `env(safe-area-inset-bottom)` padding.

## Applying `hamesh-reviews.md` in One Low-Token Pass

When asked to apply Hamesh margin reviews:
1. Read `hamesh-reviews.md` once (e.g. `php/storage/hamesh-reviews.md` or `./hamesh-reviews.md`).
2. Filter to open items (`### [ ] HM-...` with `Status: open`).
3. Group all open reviews by `## Target: \`<path>\`` and edit each target file in a single batch using `Selected Text`, `Context Anchor`, `Review Note`, and `Suggested Replacement`.
4. Mark applied items as `[x]` and `Status: resolved` in `hamesh-reviews.md`, and summarize changes concisely.

## Verification Checklist After Changes

- PHP syntax: `for f in php/*.php php/lib/*.php; do php -l "$f"; done`
- JS syntax: `node --check sdk/hamesh.js && node --check sdk/hamesh.mjs && node --check react/index.mjs && node --check server/hamesh-server.mjs && node --check scripts/hash-code.mjs`
- Verify unauthenticated requests redirect/401, bot UAs return 403, valid CSRF POST persists `hamesh-reviews.md`, and admin routes enforce `HAMESH_ADMIN_CODE`.
