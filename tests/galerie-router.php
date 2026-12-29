<?php
// Stands in for the gallery rules of public/.htaccess when PHP's own server runs the tests.
if (preg_match('#^/(galerie/ressources/[a-z-]+\.(css|js|svg|woff2)|images/[a-z/-]+\.jpg)$#', strtok($_SERVER['REQUEST_URI'], '?'))) {
    return false;
}
// Browsers ask for /favicon.ico by themselves. Outside /galerie the session cookie is not sent, so answering here would replace it.
if (!preg_match('#^/galerie(/|$)#', strtok($_SERVER['REQUEST_URI'], '?'))) {
    http_response_code(404);
    exit;
}
require __DIR__ . '/../public/galerie/index.php';
