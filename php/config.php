<?php
declare(strict_types=1);

/**
 * هامش — Hamesh Tool (PHP Web Host) Configuration Loader
 *
 * Priority order (highest to lowest):
 *   1. php/config.local.php (if present — great for shared hosting / cPanel)
 *   2. Environment variables / .env file in repo root or php/ directory
 *   3. Safe defaults (fail-closed if no access code is configured)
 */

if (!defined('HAMESH_BOOT')) {
    http_response_code(403);
    exit('Forbidden');
}

function hamesh_parse_env_file(string $path): array
{
    if (!is_file($path) || !is_readable($path)) {
        return [];
    }
    $vars = [];
    $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    if (!is_array($lines)) {
        return [];
    }
    foreach ($lines as $line) {
        $trimmed = trim($line);
        if ($trimmed === '' || str_starts_with($trimmed, '#')) {
            continue;
        }
        $pos = strpos($trimmed, '=');
        if ($pos === false) {
            continue;
        }
        $key = trim(substr($trimmed, 0, $pos));
        $val = trim(substr($trimmed, $pos + 1));
        if ($key === '') {
            continue;
        }
        if (
            (str_starts_with($val, '"') && str_ends_with($val, '"')) ||
            (str_starts_with($val, "'") && str_ends_with($val, "'"))
        ) {
            $val = substr($val, 1, -1);
        }
        $vars[$key] = $val;
    }
    return $vars;
}

function hamesh_bool(mixed $value, bool $default = false): bool
{
    if (is_bool($value)) {
        return $value;
    }
    if ($value === null || $value === '') {
        return $default;
    }
    $s = strtolower(trim((string) $value));
    if (in_array($s, ['1', 'true', 'yes', 'on'], true)) {
        return true;
    }
    if (in_array($s, ['0', 'false', 'no', 'off'], true)) {
        return false;
    }
    return $default;
}

function hamesh_load_config(): array
{
    $phpDir = __DIR__;
    $rootDir = dirname($phpDir);

    $env = array_merge(
        hamesh_parse_env_file($rootDir . '/.env'),
        hamesh_parse_env_file($phpDir . '/.env')
    );

    $get = static function (string $key, mixed $default = '') use ($env): mixed {
        $sys = getenv($key);
        if ($sys !== false && $sys !== '') {
            return $sys;
        }
        if (array_key_exists($key, $_ENV) && $_ENV[$key] !== '') {
            return $_ENV[$key];
        }
        if (array_key_exists($key, $env) && $env[$key] !== '') {
            return $env[$key];
        }
        return $default;
    };

    $sdkDir = is_dir($rootDir . '/sdk') ? $rootDir . '/sdk' : $phpDir . '/sdk';

    $config = [
        'site_title'           => (string) $get('HAMESH_SITE_TITLE', 'هامش — Hamesh Review Portal'),
        'project'              => (string) $get('HAMESH_PROJECT', 'hamesh-web'),
        'default_lang'         => in_array((string) $get('HAMESH_LANG', 'ar'), ['ar', 'en'], true) ? (string) $get('HAMESH_LANG', 'ar') : 'ar',

        // Authentication: supports plain code, bcrypt ($2y$...), argon2 ($argon2...), or sha256:<hex>
        'access_code'          => (string) $get('HAMESH_ACCESS_CODE', ''),
        'admin_code'           => (string) $get('HAMESH_ADMIN_CODE', ''),
        'allow_bearer_api'     => hamesh_bool($get('HAMESH_ALLOW_BEARER_API', 'false'), false),

        // Session & Rate Limiting
        'session_ttl_seconds'  => max(300, (int) $get('HAMESH_SESSION_TTL', '28800')), // 8 hours
        'max_login_attempts'   => max(3, (int) $get('HAMESH_MAX_ATTEMPTS', '5')),
        'lockout_seconds'      => max(60, (int) $get('HAMESH_LOCKOUT_SECONDS', '900')), // 15 min
        'trust_proxy_headers'  => hamesh_bool($get('HAMESH_TRUST_PROXY', 'false'), false),

        // Bot Protection
        'block_bots'           => hamesh_bool($get('HAMESH_BLOCK_BOTS', 'true'), true),
        'min_form_seconds'     => max(0, (int) $get('HAMESH_MIN_FORM_SECONDS', '1')),
        'extra_blocked_uas'    => array_filter(array_map('trim', explode(',', (string) $get('HAMESH_EXTRA_BLOCKED_UAS', '')))),

        // Storage & Documents
        'docs_dir'             => (string) $get('HAMESH_DOCS_DIR', $phpDir . '/docs'),
        'storage_dir'          => (string) $get('HAMESH_STORAGE_DIR', $phpDir . '/storage'),
        'sdk_dir'              => $sdkDir,
        'review_filename'      => (string) $get('HAMESH_REVIEW_FILE', 'hamesh-reviews.md'),
        'max_upload_bytes'     => max(65536, (int) $get('HAMESH_MAX_UPLOAD_BYTES', (string) (5 * 1024 * 1024))), // 5 MB
        'max_payload_bytes'    => max(65536, (int) $get('HAMESH_MAX_PAYLOAD_BYTES', (string) (2 * 1024 * 1024))), // 2 MB
        'auto_inject_sdk'      => hamesh_bool($get('HAMESH_AUTO_INJECT_SDK', 'true'), true),
    ];

    $localFile = $phpDir . '/config.local.php';
    if (is_file($localFile) && is_readable($localFile)) {
        $overrides = require $localFile;
        if (is_array($overrides)) {
            $config = array_merge($config, $overrides);
        }
    }

    return $config;
}
