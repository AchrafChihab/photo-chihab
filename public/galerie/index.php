<?php
declare(strict_types=1);

// The only entry point of the private galleries: .htaccess sends every /galerie address here.
require __DIR__ . '/lib/socle.php';
require __DIR__ . '/lib/vues.php';
require __DIR__ . '/lib/photos.php';
require __DIR__ . '/lib/telechargement.php';
require __DIR__ . '/lib/video.php';
require __DIR__ . '/lib/client.php';
require __DIR__ . '/lib/admin.php';

start();
$path = explode('/', trim(rawurldecode(strtok($_SERVER['REQUEST_URI'], '?') ?: ''), '/'));
array_shift($path);
$post = $_SERVER['REQUEST_METHOD'] === 'POST';
if (!$post && !in_array($_SERVER['REQUEST_METHOD'], ['GET', 'HEAD'], true)) {
    header('Allow: GET, HEAD, POST');
    stop(405, 'Cette action n’existe pas.');
}

if (count($path) === 4 && $path[1] === 'photo' && !$post) {
    send_photo($path[0], $path[2], $path[3]);
}
if (count($path) === 2 && $path[1] === 'tout.zip' && !$post) {
    send_zip($path[0]);
}
open_session();
if ($post) {
    check_csrf($path);
}
match (true) {
    $path === [] => home($post),
    $path === ['quitter'] && $post => leave(),
    $path[0] === 'admin' => admin(array_slice($path, 1), $post),
    is_slug($path[0]) && count($path) === 1 && !$post => gallery($path[0]),
    is_slug($path[0]) && $post && count($path) === 2 && $path[1] === 'favori' => favourite($path[0]),
    is_slug($path[0]) && $post && count($path) === 2 && $path[1] === 'terminer' => finish($path[0]),
    default => stop(404, 'Cette page n’existe pas.'),
};
