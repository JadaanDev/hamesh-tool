<?php
declare(strict_types=1);

/**
 * هامش — Hamesh Tool Safe Document & Review Storage
 *
 * Handles:
 *   - Path-traversal-safe listing, reading, uploading, and deleting of HTML/Markdown documents
 *   - Atomic persistence of hamesh-reviews.md and hamesh-reviews.json
 *   - Portal runtime state (e.g., read-only lockdown mode)
 *   - Lightweight Markdown-to-HTML rendering for .md documents
 */

if (!defined('HAMESH_BOOT')) {
    http_response_code(403);
    exit('Forbidden');
}

final class HameshStorage
{
    private const ALLOWED_DOC_EXTS = ['html', 'htm', 'md'];

    private array $config;
    private string $docsDir;
    private string $storageDir;
    private string $reviewMdPath;
    private string $reviewJsonPath;
    private string $portalStatePath;

    public function __construct(array $config)
    {
        $this->config = $config;
        $this->docsDir = rtrim($config['docs_dir'], '/\\');
        $this->storageDir = rtrim($config['storage_dir'], '/\\');

        $reviewName = basename((string) ($config['review_filename'] ?? 'hamesh-reviews.md'));
        if (!str_ends_with(strtolower($reviewName), '.md')) {
            $reviewName .= '.md';
        }
        $this->reviewMdPath = $this->storageDir . '/' . $reviewName;
        $this->reviewJsonPath = preg_replace('/\.md$/i', '', $this->reviewMdPath) . '.json';
        $this->portalStatePath = $this->storageDir . '/portal-state.json';

        if (!is_dir($this->docsDir)) {
            @mkdir($this->docsDir, 0750, true);
        }
        if (!is_dir($this->storageDir)) {
            @mkdir($this->storageDir, 0750, true);
        }
    }

    public function getReviewFilename(): string
    {
        return basename($this->reviewMdPath);
    }

    public function getPortalState(): array
    {
        if (!is_file($this->portalStatePath)) {
            return ['readonly' => false, 'updatedAt' => null];
        }
        $data = json_decode((string) @file_get_contents($this->portalStatePath), true);
        if (!is_array($data)) {
            return ['readonly' => false, 'updatedAt' => null];
        }
        return [
            'readonly'  => !empty($data['readonly']),
            'updatedAt' => $data['updatedAt'] ?? null,
        ];
    }

    public function setReadOnly(bool $readonly): void
    {
        $this->atomicWrite($this->portalStatePath, json_encode([
            'readonly'  => $readonly,
            'updatedAt' => gmdate('c'),
        ], JSON_PRETTY_PRINT));
    }

    public function listDocuments(): array
    {
        if (!is_dir($this->docsDir)) {
            return [];
        }
        $docs = [];
        $entries = scandir($this->docsDir);
        if (!is_array($entries)) {
            return [];
        }
        foreach ($entries as $name) {
            if ($name === '.' || $name === '..' || str_starts_with($name, '.')) {
                continue;
            }
            $full = $this->docsDir . '/' . $name;
            if (!is_file($full)) {
                continue;
            }
            $ext = strtolower(pathinfo($name, PATHINFO_EXTENSION));
            if (!in_array($ext, self::ALLOWED_DOC_EXTS, true)) {
                continue;
            }
            $docs[] = [
                'name'     => $name,
                'title'    => $this->extractTitle($full, $ext, $name),
                'ext'      => $ext,
                'size'     => (int) filesize($full),
                'modified' => (int) filemtime($full),
            ];
        }
        usort($docs, static fn (array $a, array $b): int => $b['modified'] <=> $a['modified']);
        return $docs;
    }

    public function resolveDocumentPath(string $name): ?string
    {
        $clean = basename($name);
        if ($clean === '' || $clean !== $name || str_starts_with($clean, '.')) {
            return null;
        }
        $ext = strtolower(pathinfo($clean, PATHINFO_EXTENSION));
        if (!in_array($ext, self::ALLOWED_DOC_EXTS, true)) {
            return null;
        }
        $realBase = realpath($this->docsDir);
        $realFile = realpath($this->docsDir . '/' . $clean);
        if ($realBase === false || $realFile === false) {
            return null;
        }
        if (!str_starts_with($realFile, $realBase . DIRECTORY_SEPARATOR)) {
            return null;
        }
        return $realFile;
    }

    public function saveUploadedDocument(string $originalName, string $content): array
    {
        $maxBytes = (int) ($this->config['max_upload_bytes'] ?? (5 * 1024 * 1024));
        if (strlen($content) > $maxBytes) {
            return ['ok' => false, 'error' => 'File exceeds maximum allowed size'];
        }
        $base = basename($originalName);
        $ext = strtolower(pathinfo($base, PATHINFO_EXTENSION));
        if (!in_array($ext, self::ALLOWED_DOC_EXTS, true)) {
            return ['ok' => false, 'error' => 'Only .html, .htm, and .md files are allowed'];
        }
        $stem = pathinfo($base, PATHINFO_FILENAME);
        $safeStem = preg_replace('/[^a-zA-Z0-9_\-\x{0600}-\x{06FF}]+/u', '-', $stem) ?? 'document';
        $safeStem = trim($safeStem, '-_.');
        if ($safeStem === '') {
            $safeStem = 'doc-' . date('Ymd-His');
        }
        $safeName = $safeStem . '.' . $ext;
        $target = $this->docsDir . '/' . $safeName;
        if (!$this->atomicWrite($target, $content)) {
            return ['ok' => false, 'error' => 'Failed to write document'];
        }
        return ['ok' => true, 'name' => $safeName];
    }

    public function deleteDocument(string $name): bool
    {
        $path = $this->resolveDocumentPath($name);
        if ($path === null) {
            return false;
        }
        return @unlink($path);
    }

    public function readReviews(): array
    {
        if (!is_file($this->reviewJsonPath)) {
            return [];
        }
        $data = json_decode((string) @file_get_contents($this->reviewJsonPath), true);
        if (!is_array($data) || !isset($data['reviews']) || !is_array($data['reviews'])) {
            return [];
        }
        return $data['reviews'];
    }

    public function readReviewsMarkdown(): string
    {
        if (!is_file($this->reviewMdPath)) {
            return '';
        }
        return (string) @file_get_contents($this->reviewMdPath);
    }

    public function saveReviews(string $project, array $reviews, string $markdown): bool
    {
        $state = [
            'project'   => $project !== '' ? $project : (string) $this->config['project'],
            'updatedAt' => gmdate('c'),
            'reviews'   => $reviews,
        ];
        $ok1 = $this->atomicWrite($this->reviewMdPath, $markdown);
        $ok2 = $this->atomicWrite($this->reviewJsonPath, json_encode($state, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
        return $ok1 && $ok2;
    }

    public function clearReviews(bool $resolvedOnly = false): int
    {
        $reviews = $this->readReviews();
        if (!$resolvedOnly) {
            $count = count($reviews);
            $this->saveReviews((string) $this->config['project'], [], '');
            return $count;
        }
        $kept = array_values(array_filter(
            $reviews,
            static fn ($r): bool => is_array($r) && (($r['status'] ?? 'open') !== 'resolved')
        ));
        $removed = count($reviews) - count($kept);
        // Keep markdown in sync if all cleared
        $md = count($kept) === 0 ? '' : $this->readReviewsMarkdown();
        $this->saveReviews((string) $this->config['project'], $kept, $md);
        return $removed;
    }

    public function renderMarkdownToHtml(string $markdown, string $title): string
    {
        $lines = preg_split("/\r\n|\n|\r/", $markdown) ?: [];
        $out = [];
        $inCode = false;
        $inUl = false;

        $closeUl = static function () use (&$inUl, &$out): void {
            if ($inUl) {
                $out[] = '</ul>';
                $inUl = false;
            }
        };

        $inline = static function (string $text): string {
            $e = htmlspecialchars($text, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
            $e = preg_replace('/`([^`]+)`/', '<code>$1</code>', $e) ?? $e;
            $e = preg_replace('/\*\*([^*]+)\*\*/', '<strong>$1</strong>', $e) ?? $e;
            $e = preg_replace('/\*([^*]+)\*/', '<em>$1</em>', $e) ?? $e;
            $e = preg_replace('/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/', '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>', $e) ?? $e;
            return $e;
        };

        foreach ($lines as $line) {
            if (preg_match('/^```/', $line)) {
                $closeUl();
                if (!$inCode) {
                    $out[] = '<pre><code>';
                    $inCode = true;
                } else {
                    $out[] = '</code></pre>';
                    $inCode = false;
                }
                continue;
            }
            if ($inCode) {
                $out[] = htmlspecialchars($line, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
                continue;
            }
            $trim = trim($line);
            if ($trim === '') {
                $closeUl();
                continue;
            }
            if (preg_match('/^(#{1,4})\s+(.+)$/', $trim, $m)) {
                $closeUl();
                $lvl = strlen($m[1]);
                $out[] = "<h{$lvl}>" . $inline($m[2]) . "</h{$lvl}>";
                continue;
            }
            if (preg_match('/^[-*+]\s+(.+)$/', $trim, $m)) {
                if (!$inUl) {
                    $out[] = '<ul>';
                    $inUl = true;
                }
                $out[] = '<li>' . $inline($m[1]) . '</li>';
                continue;
            }
            if (preg_match('/^>\s?(.*)$/', $trim, $m)) {
                $closeUl();
                $out[] = '<blockquote>' . $inline($m[1]) . '</blockquote>';
                continue;
            }
            if (preg_match('/^(-{3,}|\*{3,})$/', $trim)) {
                $closeUl();
                $out[] = '<hr />';
                continue;
            }
            $closeUl();
            $out[] = '<p>' . $inline($trim) . '</p>';
        }
        $closeUl();
        if ($inCode) {
            $out[] = '</code></pre>';
        }

        $isArabic = preg_match('/\p{Arabic}/u', $markdown) === 1;
        $dir = $isArabic ? 'rtl' : 'ltr';
        $lang = $isArabic ? 'ar' : 'en';
        $safeTitle = htmlspecialchars($title, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
        $body = implode("\n", $out);

        return <<<HTML
<!DOCTYPE html>
<html lang="{$lang}" dir="{$dir}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow, noarchive" />
  <title>{$safeTitle}</title>
  <style>
    body { margin: 0; padding: 64px 24px 120px; background: #070b14; color: #e2e8f0; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; line-height: 1.8; }
    main { max-width: 820px; margin: 0 auto; background: rgba(15, 23, 42, 0.72); border: 1px solid rgba(148, 163, 184, 0.16); border-radius: 16px; padding: 32px 36px; }
    h1, h2, h3, h4 { color: #f8fafc; margin-top: 1.6em; }
    h1 { margin-top: 0; font-size: 1.9rem; border-bottom: 1px solid rgba(148,163,184,0.18); padding-bottom: 0.5rem; }
    h2 { color: #38bdf8; font-size: 1.35rem; }
    code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; background: rgba(56, 189, 248, 0.14); color: #7dd3fc; padding: 2px 6px; border-radius: 5px; font-size: 0.9em; }
    pre { background: #020617; border: 1px solid rgba(148,163,184,0.18); border-radius: 10px; padding: 14px 16px; overflow-x: auto; }
    pre code { background: none; padding: 0; color: #e2e8f0; }
    blockquote { margin: 16px 0; padding: 10px 16px; border-inline-start: 3px solid #38bdf8; background: rgba(56,189,248,0.08); border-radius: 6px; }
    hr { border: none; border-top: 1px solid rgba(148,163,184,0.18); margin: 24px 0; }
    a { color: #38bdf8; }
    ul { padding-inline-start: 24px; }
  </style>
</head>
<body>
  <main>
    {$body}
  </main>
</body>
</html>
HTML;
    }

    private function extractTitle(string $filePath, string $ext, string $fallback): string
    {
        $chunk = (string) @file_get_contents($filePath, false, null, 0, 4096);
        if ($ext === 'md') {
            if (preg_match('/^#\s+(.+)$/m', $chunk, $m)) {
                return trim($m[1]);
            }
        } else {
            if (preg_match('/<title[^>]*>(.*?)<\/title>/is', $chunk, $m)) {
                $t = trim(html_entity_decode(strip_tags($m[1]), ENT_QUOTES | ENT_HTML5, 'UTF-8'));
                if ($t !== '') {
                    return $t;
                }
            }
        }
        return $fallback;
    }

    private function atomicWrite(string $path, string $content): bool
    {
        $dir = dirname($path);
        if (!is_dir($dir)) {
            @mkdir($dir, 0750, true);
        }
        $tmp = $path . '.tmp.' . bin2hex(random_bytes(4));
        if (@file_put_contents($tmp, $content, LOCK_EX) === false) {
            return false;
        }
        return @rename($tmp, $path);
    }
}
