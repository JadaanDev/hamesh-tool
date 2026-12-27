<?php
declare(strict_types=1);

/**
 * Router script for PHP's built-in development server:
 *   php -S 127.0.0.1:8080 -t php php/router.php
 *
 * Ensures EVERY request (including /docs/*, /storage/*, /api/*, /sdk/*)
 * passes through php/index.php so auth and bot protection can never be bypassed.
 */

$_SERVER['SCRIPT_NAME'] = '/index.php';
require __DIR__ . '/index.php';
