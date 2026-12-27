<?php
declare(strict_types=1);

/**
 * هامش — Hamesh Tool PHP Web Host (Front Controller)
 *
 * Hosts private HTML/Markdown review documents with:
 *   - Private access code + optional admin code
 *   - Multi-layer bot protection (robots.txt, X-Robots-Tag, UA filter, honeypot, rate limiting, CSRF)
 *   - Automatic Hamesh SDK injection + live sync to storage/hamesh-reviews.md
 */

define('HAMESH_BOOT', true);

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/lib/Security.php';
require_once __DIR__ . '/lib/Storage.php';
require_once __DIR__ . '/lib/Views.php';

$config   = hamesh_load_config();
$security = new HameshSecurity($config);
$storage  = new HameshStorage($config);

// Compute base path (supports hosting at root "/" or a subdirectory "/reviews")
$scriptName = str_replace('\\', '/', (string) ($_SERVER['SCRIPT_NAME'] ?? '/index.php'));
$basePath = rtrim(dirname($scriptName), '/');
if ($basePath === '.' || $basePath === '\\') {
    $basePath = '';
}

$rawUri = (string) ($_SERVER['REQUEST_URI'] ?? '/');
$parsedPath = (string) (parse_url($rawUri, PHP_URL_PATH) ?? '/');
$route = $parsedPath;
if ($basePath !== '' && str_starts_with($route, $basePath)) {
    $route = substr($route, strlen($basePath));
}
if ($route === '' || $route === '/index.php') {
    $route = '/';
}

$method = strtoupper((string) ($_SERVER['REQUEST_METHOD'] ?? 'GET'));

// Always send anti-indexing & security headers
$security->sendSecurityHeaders(true);

// 1. robots.txt — always disallow all crawlers
if ($route === '/robots.txt') {
    header('Content-Type: text/plain; charset=utf-8');
    echo "User-agent: *\nDisallow: /\n\nUser-agent: GPTBot\nDisallow: /\n\nUser-agent: CCBot\nDisallow: /\n\nUser-agent: ClaudeBot\nDisallow: /\n";
    exit;
}

// 2. Bot Shield (User-Agent filter)
$botReason = $security->detectBotReason();
if ($botReason !== null) {
    http_response_code(403);
    header('Content-Type: text/plain; charset=utf-8');
    exit('Access denied.');
}

// 3. Fail-closed if no private access code is configured
$security->startSession();
if (isset($_GET['lang']) && in_array($_GET['lang'], ['ar', 'en'], true)) {
    $_SESSION['hamesh_lang'] = $_GET['lang'];
}
$lang = (string) ($_SESSION['hamesh_lang'] ?? $config['default_lang']);

if (!$security->isConfigured()) {
    http_response_code(503);
    header('Content-Type: text/html; charset=utf-8');
    echo HameshViews::renderSetupRequired($lang);
    exit;
}

function hamesh_json(int $status, array $payload): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function hamesh_redirect(string $url): never
{
    header('Location: ' . $url, true, 302);
    exit;
}

// 4. Auth Routes: /login and /logout
if ($route === '/login') {
    if ($security->isAuthenticated()) {
        hamesh_redirect($basePath . '/');
    }

    $error = '';
    $next = (string) ($_GET['next'] ?? $_POST['next'] ?? '');
    // Prevent open redirect: only allow relative internal paths
    if ($next !== '' && (!str_starts_with($next, '/') || str_starts_with($next, '//'))) {
        $next = '';
    }

    if ($method === 'POST') {
        $csrf = (string) ($_POST['csrf'] ?? '');
        if (!$security->verifyCsrf($csrf)) {
            $error = $lang === 'ar' ? 'انتهت صلاحية الجلسة، يرجى إعادة المحاولة.' : 'Session expired. Please try again.';
        } else {
            $code = (string) ($_POST['code'] ?? '');
            $honeypot = (string) ($_POST['website'] ?? '');
            $ts = (int) ($_POST['_ts'] ?? 0);
            $res = $security->attemptLogin($code, $honeypot, $ts);
            if ($res['ok']) {
                $target = $next !== '' ? ($basePath . $next) : ($basePath . '/');
                hamesh_redirect($target);
            }
            if (($res['error'] ?? '') === 'rate_limited') {
                $mins = max(1, (int) ceil(($res['retry_after'] ?? 60) / 60));
                header('Retry-After: ' . (int) ($res['retry_after'] ?? 60));
                http_response_code(429);
                $error = $lang === 'ar'
                    ? "تم تجاوز عدد المحاولات المسموح. يرجى المحاولة بعد {$mins} دقيقة."
                    : "Too many failed attempts. Please try again in {$mins} minute(s).";
            } elseif (($res['error'] ?? '') === 'bot_detected') {
                http_response_code(403);
                $error = $lang === 'ar' ? 'تم رفض الطلب بواسطة نظام الحماية.' : 'Request rejected by bot protection.';
            } else {
                http_response_code(401);
                $error = $lang === 'ar' ? 'رمز الدخول غير صحيح.' : 'Invalid access code.';
            }
        }
    }

    header('Content-Type: text/html; charset=utf-8');
    echo HameshViews::renderLogin([
        'lang'       => $lang,
        'site_title' => $config['site_title'],
        'base_path'  => $basePath,
        'csrf'       => $security->csrfToken(),
        'timestamp'  => time(),
        'error'      => $error,
        'next'       => $next,
    ]);
    exit;
}

if ($route === '/logout' && $method === 'POST') {
    $csrf = (string) ($_POST['csrf'] ?? '');
    if ($security->verifyCsrf($csrf)) {
        $security->logout();
    }
    hamesh_redirect($basePath . '/login');
}

// 5. Gate everything else behind private access code!
if (!$security->isAuthenticated()) {
    if (str_starts_with($route, '/api/')) {
        hamesh_json(401, ['ok' => false, 'error' => 'Unauthorized']);
    }
    $nextParam = $route !== '/' ? ('?next=' . rawurlencode($route)) : '';
    hamesh_redirect($basePath . '/login' . $nextParam);
}

// 6. Protected SDK Assets (/sdk/hamesh.js & /sdk/hamesh.css)
if ($route === '/sdk/hamesh.js' || $route === '/sdk/hamesh.css') {
    $file = basename($route);
    $full = rtrim($config['sdk_dir'], '/\\') . '/' . $file;
    if (!is_file($full)) {
        http_response_code(404);
        exit('SDK asset not found');
    }
    $mime = str_ends_with($file, '.css') ? 'text/css; charset=utf-8' : 'application/javascript; charset=utf-8';
    header('Content-Type: ' . $mime);
    header('Cache-Control: private, max-age=300');
    readfile($full);
    exit;
}

// 7. API Endpoints (/api/hamesh/health & /api/hamesh/reviews)
if ($route === '/api/hamesh/health' && $method === 'GET') {
    $state = $storage->getPortalState();
    hamesh_json(200, [
        'ok'         => true,
        'tool'       => 'hamesh-tool-php',
        'project'    => $config['project'],
        'reviewFile' => $storage->getReviewFilename(),
        'readonly'   => $state['readonly'],
        'role'       => $security->isAdmin() ? 'admin' : 'reviewer',
        'csrfToken'  => $security->csrfToken(),
    ]);
}

if ($route === '/api/hamesh/reviews' && $method === 'GET') {
    hamesh_json(200, [
        'ok'         => true,
        'reviewFile' => $storage->getReviewFilename(),
        'reviews'    => $storage->readReviews(),
    ]);
}

if ($route === '/api/hamesh/reviews' && $method === 'POST') {
    // CSRF required for browser sessions (skipped only when authenticated via Bearer API header)
    $viaBearer = !empty($config['allow_bearer_api']) && $security->hasValidBearerCode();
    if (!$viaBearer) {
        $hdrCsrf = (string) ($_SERVER['HTTP_X_HAMESH_CSRF'] ?? '');
        if (!$security->verifyCsrf($hdrCsrf)) {
            hamesh_json(403, ['ok' => false, 'error' => 'Invalid CSRF token']);
        }
    }

    $state = $storage->getPortalState();
    if ($state['readonly'] && !$security->isAdmin()) {
        hamesh_json(423, ['ok' => false, 'error' => 'Portal is currently in read-only mode']);
    }

    $maxBytes = (int) ($config['max_payload_bytes'] ?? (2 * 1024 * 1024));
    $raw = file_get_contents('php://input', false, null, 0, $maxBytes + 1);
    if ($raw === false || strlen($raw) > $maxBytes) {
        hamesh_json(413, ['ok' => false, 'error' => 'Payload too large']);
    }

    $body = json_decode($raw, true);
    if (!is_array($body)) {
        hamesh_json(400, ['ok' => false, 'error' => 'Invalid JSON payload']);
    }

    $reviews = isset($body['reviews']) && is_array($body['reviews']) ? $body['reviews'] : [];
    $markdown = isset($body['markdown']) && is_string($body['markdown']) ? $body['markdown'] : '';
    $project = isset($body['project']) && is_string($body['project']) ? $body['project'] : (string) $config['project'];

    if (!$storage->saveReviews($project, $reviews, $markdown)) {
        hamesh_json(500, ['ok' => false, 'error' => 'Failed to save reviews on server']);
    }

    hamesh_json(200, [
        'ok'         => true,
        'count'      => count($reviews),
        'reviewFile' => $storage->getReviewFilename(),
    ]);
}

// 8. Download Reviews (.md / .json)
if ($route === '/download/reviews.md' && $method === 'GET') {
    header('Content-Type: text/markdown; charset=utf-8');
    header('Content-Disposition: attachment; filename="' . $storage->getReviewFilename() . '"');
    echo $storage->readReviewsMarkdown();
    exit;
}

if ($route === '/download/reviews.json' && $method === 'GET') {
    header('Content-Type: application/json; charset=utf-8');
    header('Content-Disposition: attachment; filename="hamesh-reviews.json"');
    echo json_encode([
        'project' => $config['project'],
        'reviews' => $storage->readReviews(),
    ], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
    exit;
}

// 9. Serve Protected Document (/doc/{filename}) with Auto-SDK Injection
if (str_starts_with($route, '/doc/') && $method === 'GET') {
    $docName = rawurldecode(substr($route, 5));
    $docPath = $storage->resolveDocumentPath($docName);
    if ($docPath === null) {
        http_response_code(404);
        header('Content-Type: text/plain; charset=utf-8');
        exit('Document not found.');
    }

    $ext = strtolower(pathinfo($docPath, PATHINFO_EXTENSION));
    $rawContent = (string) file_get_contents($docPath);
    $html = $ext === 'md'
        ? $storage->renderMarkdownToHtml($rawContent, $docName)
        : $rawContent;

    $state = $storage->getPortalState();
    $csrfEsc = htmlspecialchars($security->csrfToken(), ENT_QUOTES, 'UTF-8');
    $baseEsc = htmlspecialchars($basePath, ENT_QUOTES, 'UTF-8');
    $projEsc = htmlspecialchars((string) $config['project'], ENT_QUOTES, 'UTF-8');
    $pageIdEsc = htmlspecialchars(pathinfo($docName, PATHINFO_FILENAME), ENT_QUOTES, 'UTF-8');
    $srcEsc = htmlspecialchars('docs/' . $docName, ENT_QUOTES, 'UTF-8');
    $revFileEsc = htmlspecialchars($storage->getReviewFilename(), ENT_QUOTES, 'UTF-8');
    $langEsc = htmlspecialchars($lang, ENT_QUOTES, 'UTF-8');

    $headInject = "<meta name=\"robots\" content=\"noindex, nofollow, noarchive\" />\n"
        . "<meta name=\"hamesh-csrf\" content=\"{$csrfEsc}\" />\n";

    $hasHameshCss = stripos($html, 'hamesh.css') !== false;
    $hasHameshJs  = stripos($html, 'hamesh.js') !== false;

    if (!empty($config['auto_inject_sdk']) && !$hasHameshCss) {
        $headInject .= "<link rel=\"stylesheet\" href=\"{$baseEsc}/sdk/hamesh.css\" />\n";
    }

    $bodyInject = HameshViews::renderFloatingBar($basePath, $security->csrfToken(), $security->isAdmin(), $state['readonly']) . "\n";
    if (!empty($config['auto_inject_sdk']) && !$hasHameshJs) {
        $bodyInject .= "<script src=\"{$baseEsc}/sdk/hamesh.js\""
            . " data-hamesh-auto"
            . " data-lang=\"{$langEsc}\""
            . " data-project=\"{$projEsc}\""
            . " data-page-id=\"{$pageIdEsc}\""
            . " data-source-file=\"{$srcEsc}\""
            . " data-review-file=\"{$revFileEsc}\""
            . " data-sync-endpoint=\"{$baseEsc}/api/hamesh/reviews\""
            . " data-health-endpoint=\"{$baseEsc}/api/hamesh/health\""
            . "></script>\n";
    }

    if (stripos($html, '</head>') !== false) {
        $html = preg_replace('/<\/head>/i', $headInject . '</head>', $html, 1) ?? $html;
    } else {
        $html = $headInject . $html;
    }

    if (stripos($html, '</body>') !== false) {
        $html = preg_replace('/<\/body>/i', $bodyInject . '</body>', $html, 1) ?? $html;
    } else {
        $html .= $bodyInject;
    }

    header('Content-Type: text/html; charset=utf-8');
    echo $html;
    exit;
}

// 10. Admin Control Panel (/admin & /admin/action)
if ($route === '/admin' || $route === '/admin/action') {
    if (!$security->isAdmin()) {
        http_response_code(403);
        header('Content-Type: text/plain; charset=utf-8');
        exit('Admin access required.');
    }

    if ($route === '/admin/action' && $method === 'POST') {
        $csrf = (string) ($_POST['csrf'] ?? '');
        if (!$security->verifyCsrf($csrf)) {
            $_SESSION['hamesh_flash'] = ['msg' => 'Invalid CSRF token.', 'ok' => false];
            hamesh_redirect($basePath . '/admin');
        }

        $action = (string) ($_POST['action'] ?? '');
        if ($action === 'upload_doc' && isset($_FILES['document']) && is_array($_FILES['document'])) {
            $f = $_FILES['document'];
            if (($f['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_OK && is_uploaded_file((string) $f['tmp_name'])) {
                $content = (string) file_get_contents((string) $f['tmp_name']);
                $res = $storage->saveUploadedDocument((string) ($f['name'] ?? 'doc.html'), $content);
                $_SESSION['hamesh_flash'] = $res['ok']
                    ? ['msg' => 'Uploaded: ' . $res['name'], 'ok' => true]
                    : ['msg' => (string) $res['error'], 'ok' => false];
            } else {
                $_SESSION['hamesh_flash'] = ['msg' => 'Upload failed.', 'ok' => false];
            }
        } elseif ($action === 'delete_doc') {
            $name = (string) ($_POST['name'] ?? '');
            $ok = $storage->deleteDocument($name);
            $_SESSION['hamesh_flash'] = $ok
                ? ['msg' => 'Deleted: ' . basename($name), 'ok' => true]
                : ['msg' => 'Could not delete document.', 'ok' => false];
        } elseif ($action === 'toggle_readonly') {
            $st = $storage->getPortalState();
            $nextRo = !$st['readonly'];
            $storage->setReadOnly($nextRo);
            $_SESSION['hamesh_flash'] = ['msg' => $nextRo ? 'Read-only lockdown enabled.' : 'Read-only lockdown disabled.', 'ok' => true];
        } elseif ($action === 'clear_resolved') {
            $n = $storage->clearReviews(true);
            $_SESSION['hamesh_flash'] = ['msg' => "Cleared {$n} resolved review(s).", 'ok' => true];
        } elseif ($action === 'clear_all') {
            $n = $storage->clearReviews(false);
            $_SESSION['hamesh_flash'] = ['msg' => "Reset {$n} review(s).", 'ok' => true];
        }
        hamesh_redirect($basePath . '/admin');
    }

    $flash = $_SESSION['hamesh_flash'] ?? null;
    unset($_SESSION['hamesh_flash']);

    $state = $storage->getPortalState();
    header('Content-Type: text/html; charset=utf-8');
    echo HameshViews::renderAdmin([
        'lang'       => $lang,
        'site_title' => $config['site_title'],
        'base_path'  => $basePath,
        'csrf'       => $security->csrfToken(),
        'docs'       => $storage->listDocuments(),
        'reviews'    => $storage->readReviews(),
        'markdown'   => $storage->readReviewsMarkdown(),
        'readonly'   => $state['readonly'],
        'stats'      => $security->getSecurityStats(),
        'flash'      => is_array($flash) ? ($flash['msg'] ?? '') : '',
        'flash_ok'   => is_array($flash) ? (bool) ($flash['ok'] ?? true) : true,
    ]);
    exit;
}

// 11. Default Hub (/)
if ($route === '/' && $method === 'GET') {
    $state = $storage->getPortalState();
    header('Content-Type: text/html; charset=utf-8');
    echo HameshViews::renderHub([
        'lang'       => $lang,
        'site_title' => $config['site_title'],
        'base_path'  => $basePath,
        'csrf'       => $security->csrfToken(),
        'docs'       => $storage->listDocuments(),
        'reviews'    => $storage->readReviews(),
        'is_admin'   => $security->isAdmin(),
        'readonly'   => $state['readonly'],
    ]);
    exit;
}

http_response_code(404);
header('Content-Type: text/plain; charset=utf-8');
echo 'Not found.';
