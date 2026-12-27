<?php
declare(strict_types=1);

/**
 * هامش — Hamesh Tool Security & Bot-Protection Layer
 *
 * Defenses included:
 *   - Security & anti-indexing HTTP headers (X-Robots-Tag, CSP-safe headers, Referrer-Policy)
 *   - Known crawler / AI-scraper / vulnerability-scanner User-Agent blocking
 *   - Timing-safe private access code & admin code verification (plain, password_hash, sha256)
 *   - IP-based rate limiting with automatic lockout on brute-force attempts
 *   - Honeypot field + minimum form-fill timing check on login
 *   - Per-session CSRF token validation
 *   - Hardened PHP session cookies (HttpOnly, SameSite=Lax, Secure on HTTPS)
 */

if (!defined('HAMESH_BOOT')) {
    http_response_code(403);
    exit('Forbidden');
}

final class HameshSecurity
{
    private const BAD_BOT_PATTERNS = [
        'googlebot', 'bingbot', 'slurp', 'duckduckbot', 'baiduspider', 'yandexbot',
        'sogou', 'exabot', 'facebot', 'facebookexternalhit', 'ia_archiver',
        'gptbot', 'chatgpt-user', 'oai-searchbot', 'claudebot', 'claude-web',
        'anthropic-ai', 'perplexitybot', 'ccbot', 'bytespider', 'amazonbot',
        'applebot', 'meta-externalagent', 'cohere-ai', 'diffbot', 'omgili',
        'ahrefsbot', 'semrushbot', 'mj12bot', 'dotbot', 'blexbot', 'petalbot',
        'dataforseobot', 'seznambot', 'screaming frog', 'rogerbot', 'megaindex',
        'scrapy', 'python-requests', 'python-urllib', 'aiohttp', 'httpx',
        'go-http-client', 'java/', 'libwww-perl', 'lwp-trivial', 'mechanize',
        'headlesschrome', 'phantomjs', 'selenium', 'puppeteer', 'playwright',
        'nikto', 'sqlmap', 'wpscan', 'nmap', 'masscan', 'zgrab', 'nuclei',
        'dirbuster', 'gobuster', 'ffuf', 'acunetix', 'nessus', 'openvas',
        'wget/', 'curl/', 'httpie', 'postmanruntime',
    ];

    private array $config;
    private string $rateDir;

    public function __construct(array $config)
    {
        $this->config = $config;
        $this->rateDir = rtrim($config['storage_dir'], '/\\') . '/ratelimit';
    }

    public function sendSecurityHeaders(bool $noStore = true): void
    {
        header('X-Robots-Tag: noindex, nofollow, noarchive, nosnippet, noimageindex');
        header('X-Content-Type-Options: nosniff');
        header('X-Frame-Options: SAMEORIGIN');
        header('Referrer-Policy: no-referrer');
        header('Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()');
        header('X-Permitted-Cross-Domain-Policies: none');
        if ($noStore) {
            header('Cache-Control: no-store, no-cache, must-revalidate, private');
            header('Pragma: no-cache');
        }
    }

    public function isHttps(): bool
    {
        if (!empty($_SERVER['HTTPS']) && strtolower((string) $_SERVER['HTTPS']) !== 'off') {
            return true;
        }
        if ((int) ($_SERVER['SERVER_PORT'] ?? 0) === 443) {
            return true;
        }
        if ($this->config['trust_proxy_headers']) {
            $proto = strtolower((string) ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? ''));
            if ($proto === 'https') {
                return true;
            }
        }
        return false;
    }

    public function clientIp(): string
    {
        if ($this->config['trust_proxy_headers']) {
            $cf = trim((string) ($_SERVER['HTTP_CF_CONNECTING_IP'] ?? ''));
            if ($cf !== '' && filter_var($cf, FILTER_VALIDATE_IP)) {
                return $cf;
            }
            $xff = (string) ($_SERVER['HTTP_X_FORWARDED_FOR'] ?? '');
            if ($xff !== '') {
                $first = trim(explode(',', $xff)[0]);
                if (filter_var($first, FILTER_VALIDATE_IP)) {
                    return $first;
                }
            }
        }
        $remote = (string) ($_SERVER['REMOTE_ADDR'] ?? '127.0.0.1');
        return filter_var($remote, FILTER_VALIDATE_IP) ? $remote : '0.0.0.0';
    }

    public function startSession(): void
    {
        if (session_status() === PHP_SESSION_ACTIVE) {
            return;
        }
        $secure = $this->isHttps();
        session_name('HAMESH_SID');
        session_set_cookie_params([
            'lifetime' => 0,
            'path'     => '/',
            'domain'   => '',
            'secure'   => $secure,
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
        ini_set('session.use_strict_mode', '1');
        ini_set('session.use_only_cookies', '1');
        session_start();

        // Enforce idle TTL
        $ttl = (int) $this->config['session_ttl_seconds'];
        $last = (int) ($_SESSION['hamesh_last_seen'] ?? 0);
        if ($last > 0 && (time() - $last) > $ttl) {
            $this->logout();
            session_start();
        }
        $_SESSION['hamesh_last_seen'] = time();

        if (empty($_SESSION['hamesh_csrf'])) {
            $_SESSION['hamesh_csrf'] = bin2hex(random_bytes(32));
        }
    }

    public function csrfToken(): string
    {
        return (string) ($_SESSION['hamesh_csrf'] ?? '');
    }

    public function verifyCsrf(?string $token): bool
    {
        $expected = $this->csrfToken();
        if ($expected === '' || $token === null || $token === '') {
            return false;
        }
        return hash_equals($expected, $token);
    }

    public function detectBotReason(): ?string
    {
        if (empty($this->config['block_bots'])) {
            return null;
        }

        // Allow authorized API bearer calls if explicitly enabled
        if (!empty($this->config['allow_bearer_api']) && $this->hasValidBearerCode()) {
            return null;
        }

        $ua = trim((string) ($_SERVER['HTTP_USER_AGENT'] ?? ''));
        if ($ua === '' || strlen($ua) < 8) {
            return 'empty_or_short_ua';
        }

        $lower = strtolower($ua);
        $patterns = array_merge(self::BAD_BOT_PATTERNS, array_map('strtolower', $this->config['extra_blocked_uas'] ?? []));
        foreach ($patterns as $pat) {
            if ($pat !== '' && str_contains($lower, $pat)) {
                return 'matched_bot_ua:' . $pat;
            }
        }

        return null;
    }

    public function verifySecret(string $input, string $configured): bool
    {
        if ($configured === '' || $input === '') {
            return false;
        }
        // Bcrypt / Argon2 hash from password_hash()
        if (str_starts_with($configured, '$2y$') || str_starts_with($configured, '$2a$') || str_starts_with($configured, '$argon2')) {
            return password_verify($input, $configured);
        }
        // SHA-256 hex format: sha256:<64-hex>
        if (str_starts_with($configured, 'sha256:')) {
            $expected = strtolower(substr($configured, 7));
            $actual = hash('sha256', $input);
            return hash_equals($expected, $actual);
        }
        // Plaintext secret (timing-safe comparison)
        return hash_equals($configured, $input);
    }

    public function isConfigured(): bool
    {
        return trim((string) ($this->config['access_code'] ?? '')) !== '';
    }

    public function hasAdminCode(): bool
    {
        return trim((string) ($this->config['admin_code'] ?? '')) !== '';
    }

    public function isAuthenticated(): bool
    {
        if (!empty($_SESSION['hamesh_auth']) && $_SESSION['hamesh_auth'] === true) {
            return true;
        }
        if (!empty($this->config['allow_bearer_api']) && $this->hasValidBearerCode()) {
            return true;
        }
        return false;
    }

    public function isAdmin(): bool
    {
        return !empty($_SESSION['hamesh_role']) && $_SESSION['hamesh_role'] === 'admin';
    }

    public function hasValidBearerCode(): bool
    {
        $header = (string) ($_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['HTTP_X_HAMESH_CODE'] ?? '');
        if (stripos($header, 'Bearer ') === 0) {
            $header = trim(substr($header, 7));
        }
        if ($header === '') {
            return false;
        }
        if ($this->verifySecret($header, (string) $this->config['access_code'])) {
            return true;
        }
        if ($this->hasAdminCode() && $this->verifySecret($header, (string) $this->config['admin_code'])) {
            return true;
        }
        return false;
    }

    public function attemptLogin(string $code, string $honeypot, int $formTimestamp): array
    {
        $ip = $this->clientIp();
        $rl = $this->checkRateLimit($ip);
        if (!$rl['allowed']) {
            return [
                'ok'          => false,
                'status'      => 429,
                'error'       => 'rate_limited',
                'retry_after' => $rl['retry_after'],
            ];
        }

        // Bot traps: honeypot must stay empty, and form must not be submitted instantaneously
        if ($honeypot !== '') {
            $this->recordFailure($ip, 'honeypot');
            return ['ok' => false, 'status' => 403, 'error' => 'bot_detected'];
        }

        $minSec = (int) ($this->config['min_form_seconds'] ?? 1);
        if ($minSec > 0 && $formTimestamp > 0) {
            $elapsed = time() - $formTimestamp;
            if ($elapsed < $minSec || $elapsed > 86400) {
                $this->recordFailure($ip, 'timing');
                return ['ok' => false, 'status' => 403, 'error' => 'bot_detected'];
            }
        }

        $role = null;
        if ($this->hasAdminCode() && $this->verifySecret($code, (string) $this->config['admin_code'])) {
            $role = 'admin';
        } elseif ($this->verifySecret($code, (string) $this->config['access_code'])) {
            $role = 'reviewer';
        }

        if ($role === null) {
            $this->recordFailure($ip, 'bad_code');
            usleep(random_int(150000, 350000)); // Slow down brute force
            return ['ok' => false, 'status' => 401, 'error' => 'invalid_code'];
        }

        $this->clearRateLimit($ip);
        session_regenerate_id(true);
        $_SESSION['hamesh_auth'] = true;
        $_SESSION['hamesh_role'] = $role;
        $_SESSION['hamesh_login_at'] = time();
        $_SESSION['hamesh_last_seen'] = time();
        $_SESSION['hamesh_csrf'] = bin2hex(random_bytes(32));

        return ['ok' => true, 'role' => $role];
    }

    public function logout(): void
    {
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $params = session_get_cookie_params();
            setcookie(
                session_name(),
                '',
                [
                    'expires'  => time() - 42000,
                    'path'     => $params['path'] ?: '/',
                    'domain'   => $params['domain'] ?: '',
                    'secure'   => (bool) $params['secure'],
                    'httponly' => (bool) $params['httponly'],
                    'samesite' => $params['samesite'] ?: 'Lax',
                ]
            );
        }
        if (session_status() === PHP_SESSION_ACTIVE) {
            session_destroy();
        }
    }

    public function checkRateLimit(string $ip): array
    {
        $file = $this->rateFile($ip);
        if (!is_file($file)) {
            return ['allowed' => true, 'attempts' => 0, 'retry_after' => 0];
        }
        $data = json_decode((string) @file_get_contents($file), true);
        if (!is_array($data)) {
            return ['allowed' => true, 'attempts' => 0, 'retry_after' => 0];
        }
        $now = time();
        $window = (int) $this->config['lockout_seconds'];
        $attempts = array_values(array_filter(
            (array) ($data['attempts'] ?? []),
            static fn ($ts): bool => is_int($ts) && ($now - $ts) < $window
        ));
        $max = (int) $this->config['max_login_attempts'];
        if (count($attempts) >= $max) {
            $oldest = (int) min($attempts);
            $retryAfter = max(1, $window - ($now - $oldest));
            return ['allowed' => false, 'attempts' => count($attempts), 'retry_after' => $retryAfter];
        }
        return ['allowed' => true, 'attempts' => count($attempts), 'retry_after' => 0];
    }

    public function recordFailure(string $ip, string $reason): void
    {
        if (!is_dir($this->rateDir)) {
            @mkdir($this->rateDir, 0750, true);
        }
        $file = $this->rateFile($ip);
        $now = time();
        $window = (int) $this->config['lockout_seconds'];
        $data = is_file($file) ? json_decode((string) @file_get_contents($file), true) : [];
        if (!is_array($data)) {
            $data = [];
        }
        $attempts = array_values(array_filter(
            (array) ($data['attempts'] ?? []),
            static fn ($ts): bool => is_int($ts) && ($now - $ts) < $window
        ));
        $attempts[] = $now;
        $data['attempts'] = $attempts;
        $data['last_reason'] = $reason;
        $data['updated_at'] = $now;
        @file_put_contents($file, json_encode($data, JSON_PRETTY_PRINT), LOCK_EX);
    }

    public function clearRateLimit(string $ip): void
    {
        $file = $this->rateFile($ip);
        if (is_file($file)) {
            @unlink($file);
        }
    }

    public function getSecurityStats(): array
    {
        $blockedCount = 0;
        if (is_dir($this->rateDir)) {
            $files = glob($this->rateDir . '/*.json') ?: [];
            $now = time();
            $window = (int) $this->config['lockout_seconds'];
            foreach ($files as $f) {
                $d = json_decode((string) @file_get_contents($f), true);
                if (is_array($d) && !empty($d['attempts'])) {
                    foreach ($d['attempts'] as $ts) {
                        if (is_int($ts) && ($now - $ts) < $window) {
                            $blockedCount++;
                        }
                    }
                }
            }
        }
        return [
            'block_bots'       => (bool) $this->config['block_bots'],
            'admin_configured' => $this->hasAdminCode(),
            'recent_failures'  => $blockedCount,
            'lockout_seconds'  => (int) $this->config['lockout_seconds'],
            'max_attempts'     => (int) $this->config['max_login_attempts'],
        ];
    }

    private function rateFile(string $ip): string
    {
        return $this->rateDir . '/' . hash('sha256', $ip) . '.json';
    }
}
