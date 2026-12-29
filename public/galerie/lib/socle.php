<?php
declare(strict_types=1);

const SITE_URL = 'https://photo-chihab.ashrafchihab.com';
const STUDIO_WHATSAPP = '212661668831';
const ADMIN_IDLE = 2 * 3600;
const WINDOW = 15 * 60;
// Wrong passwords allowed per window: one visitor, one gallery, the owner's page.
const LIMITS = ['ip' => 20, 'galerie' => 40, 'admin' => 150];

/** Private folder, beside the website and never inside it, so a deployment cannot reach it. */
function private_dir(): string
{
    static $dir;
    if ($dir) {
        return $dir;
    }
    $web = realpath(dirname(__DIR__, 2));
    $wanted = getenv('PHOTO_CHIHAB_PRIVE') ?: dirname($web) . '/photo-chihab-private';
    $parent = realpath(dirname($wanted));
    $path = "$parent/" . basename($wanted);
    // Checked before and after creation: the folder itself can be a link.
    foreach ([false, true] as $create) {
        if ($create && !is_dir($path)) {
            @mkdir($path, 0700);
        }
        $real = $create ? realpath($path) : $path;
        if (!$parent || !$real || str_starts_with("$real/", "$web/")) {
            throw new RuntimeException('The private folder is missing or inside the website.');
        }
    }
    foreach (['sessions', 'photos'] as $sub) {
        is_dir("$real/$sub") || @mkdir("$real/$sub", 0700);
    }
    return $dir = $real;
}

function db(): PDO
{
    static $db;
    if ($db) {
        return $db;
    }
    $db = new PDO('sqlite:' . private_dir() . '/galeries.sqlite', options: [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_TIMEOUT => 10,
    ]);
    $db->exec('PRAGMA foreign_keys = ON; PRAGMA secure_delete = ON');
    if (!$db->query('PRAGMA user_version')->fetchColumn()) {
        $db->exec(<<<'SQL'
            CREATE TABLE IF NOT EXISTS settings (name TEXT PRIMARY KEY, value TEXT NOT NULL);
            CREATE TABLE IF NOT EXISTS galleries (
                id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL UNIQUE, title TEXT NOT NULL,
                password TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1, created INTEGER NOT NULL,
                note TEXT NOT NULL DEFAULT '', finished INTEGER);
            CREATE TABLE IF NOT EXISTS photos (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                gallery INTEGER NOT NULL REFERENCES galleries(id) ON DELETE CASCADE,
                file TEXT NOT NULL UNIQUE, name TEXT NOT NULL, width INTEGER NOT NULL, height INTEGER NOT NULL,
                favourite INTEGER NOT NULL DEFAULT 0, UNIQUE (gallery, name));
            CREATE TABLE IF NOT EXISTS attempts (name TEXT PRIMARY KEY, count INTEGER NOT NULL, until INTEGER NOT NULL);
            PRAGMA user_version = 1;
            SQL);
    }
    if ($db->query('PRAGMA user_version')->fetchColumn() < 2) {
        $db->exec('BEGIN IMMEDIATE');
        // Asked again now that nobody else can write.
        if ($db->query('PRAGMA user_version')->fetchColumn() < 2) {
            // type is empty for a photo; bytes and crc describe the original, for the ZIP.
            $db->exec("ALTER TABLE photos ADD COLUMN type TEXT NOT NULL DEFAULT '';
                ALTER TABLE photos ADD COLUMN bytes INTEGER NOT NULL DEFAULT 0;
                ALTER TABLE photos ADD COLUMN crc INTEGER NOT NULL DEFAULT 0;
                PRAGMA user_version = 2");
        }
        $db->exec('COMMIT');
    }
    if ($db->query('PRAGMA user_version')->fetchColumn() < 3) {
        $db->exec('BEGIN IMMEDIATE');
        if ($db->query('PRAGMA user_version')->fetchColumn() < 3) {
            // The photo chosen by the owner to open the gallery. It may have been deleted since.
            $db->exec('ALTER TABLE galleries ADD COLUMN cover INTEGER; PRAGMA user_version = 3');
        }
        $db->exec('COMMIT');
    }
    return $db;
}

function run(string $sql, array $values = []): PDOStatement
{
    $query = db()->prepare($sql);
    $query->execute($values);
    return $query;
}

function setting(string $name): ?string
{
    $value = run('SELECT value FROM settings WHERE name = ?', [$name])->fetchColumn();
    return $value === false ? null : $value;
}

function set_setting(string $name, string $value): void
{
    run('INSERT INTO settings VALUES (?, ?) ON CONFLICT (name) DO UPDATE SET value = excluded.value', [$name, $value]);
}

/** Errors go to a private file, never to the visitor. Pages are private: no cache, no search engine. */
function start(): void
{
    umask(0077);
    ini_set('display_errors', '0');
    ini_set('zend.exception_ignore_args', '1');
    set_exception_handler(function (Throwable $e): void {
        error_log((string) $e);
        stop(500, 'Un problème est survenu de notre côté. Réessayez dans un instant.');
    });
    $GLOBALS['nonce'] = base64_encode(random_bytes(16));
    header_remove('X-Powered-By');
    header('Content-Type: text/html; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Robots-Tag: noindex, nofollow, noarchive');
    header("Content-Security-Policy: default-src 'none'; img-src 'self' blob:; media-src 'self' blob:; style-src 'self' 'nonce-{$GLOBALS['nonce']}'; script-src 'self'; font-src 'self'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");
    ini_set('log_errors', '1');
    ini_set('error_log', private_dir() . '/erreurs.log');
}

function open_session(bool $read_only = false): void
{
    ini_set('session.save_handler', 'files');
    session_start([
        'save_path' => private_dir() . '/sessions',
        'name' => 'galerie',
        'use_strict_mode' => 1,
        'use_only_cookies' => 1,
        'cache_limiter' => '',
        'gc_maxlifetime' => 7 * 86400,
        'gc_probability' => 1,
        'gc_divisor' => 100,
        'cookie_path' => '/galerie',
        'cookie_httponly' => true,
        // Only PHP's own test server is allowed to work without HTTPS.
        'cookie_secure' => PHP_SAPI !== 'cli-server',
        'cookie_samesite' => 'Lax',
        'read_and_close' => $read_only,
    ]);
    if (!$read_only) {
        $_SESSION['csrf'] ??= bin2hex(random_bytes(32));
    }
}

function check_csrf(array $path): void
{
    if (!$_POST && !$_FILES && (int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 0) {
        stop(413, 'Ce fichier est trop lourd.');
    }
    if (!hash_equals($_SESSION['csrf'], posted('csrf'))) {
        // On a login page, the same page again with a new token: nobody is let in, and nobody is stuck.
        $again = 'La page avait expiré. Entrez à nouveau votre mot de passe.' . (isset($_COOKIE['galerie']) ? '' : ' Si ce message revient, autorisez les cookies dans votre navigateur.');
        http_response_code(403);
        $path === [] && page('Espace client', view_login(posted('identifiant'), $again));
        $path === ['admin'] && !is_admin() && page('Espace studio', view_password('Espace studio', 'Réservé au photographe.', '/galerie/admin', $again));
        stop(403, 'Cette page est restée ouverte trop longtemps. Rechargez-la, puis recommencez.');
    }
}

/** Text sent by a form: always a valid string, without control characters. */
function posted(string $name): string
{
    $value = $_POST[$name] ?? '';
    return is_string($value) && mb_check_encoding($value, 'UTF-8')
        ? trim(preg_replace('/[^\P{C}\n\x{200C}\x{200D}\x{200E}\x{200F}]/u', '', $value))
        : '';
}

function is_slug(string $text): bool
{
    return strlen($text) <= 80 && preg_match('/^[a-z0-9]+(-[a-z0-9]+)*$/D', $text) === 1;
}

/**
 * Checks a password. Every try is counted before it is checked, so parallel tries cannot slip through.
 * Returns the seconds to wait when there were too many, otherwise whether the password is right.
 */
function try_password(string $kind, string $target, string $password, ?string $hash): bool|int
{
    // One household or attacker usually holds a whole /64 of IPv6 addresses.
    $ip = inet_pton($_SERVER['REMOTE_ADDR']) ?: '';
    $counters = ['ip:' . bin2hex(strlen($ip) === 16 ? substr($ip, 0, 8) : $ip) => LIMITS['ip'], "$kind:$target" => LIMITS[$kind]];
    $now = time();
    db()->exec('BEGIN IMMEDIATE');
    run('DELETE FROM attempts WHERE until <= ?', [$now]);
    foreach ($counters as $name => $limit) {
        $seen = run('SELECT count, until FROM attempts WHERE name = ?', [$name])->fetch();
        if ($seen && $seen['count'] >= $limit) {
            db()->exec('COMMIT');
            return $seen['until'] - $now;
        }
    }
    foreach ($counters as $name => $limit) {
        run('INSERT INTO attempts VALUES (?, 1, ?) ON CONFLICT (name) DO UPDATE SET count = count + 1', [$name, $now + WINDOW]);
    }
    db()->exec('COMMIT');
    // Hashing takes as long as checking, so the time does not tell whether the gallery exists.
    $right = $hash === null ? password_hash($password, PASSWORD_DEFAULT) === '' : password_verify($password, $hash);
    if ($right) {
        foreach ($counters as $name => $limit) {
            run('UPDATE attempts SET count = count - 1 WHERE name = ?', [$name]);
        }
    }
    return $right;
}

function wait_message(int $seconds): string
{
    http_response_code(429);
    header("Retry-After: $seconds");
    $minutes = (int) ceil($seconds / 60);
    return 'Trop d’essais. Attendez ' . $minutes . ($minutes > 1 ? ' minutes' : ' minute') . ', puis recommencez.';
}

function wants_json(): bool
{
    return ($_SERVER['HTTP_ACCEPT'] ?? '') === 'application/json';
}

function send_json(int $status, array $data): never
{
    http_response_code($status);
    header('Content-Type: application/json');
    echo json_encode($data, JSON_THROW_ON_ERROR);
    exit;
}

function redirect(string $path, string $message = '', bool $error = false): never
{
    if ($message) {
        $_SESSION['message'] = [$message, $error];
    }
    header("Location: $path", true, 303);
    exit;
}

function stop(int $status, string $message): never
{
    if (wants_json()) {
        send_json($status, ['message' => $message]);
    }
    http_response_code($status);
    page('Espace client', '<div class="etroit"><h1>' . e($message) . '</h1><p><a class="lien" href="/galerie">Espace client</a></p></div>');
}
