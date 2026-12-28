<?php
// Stands in for the gallery rules of public/.htaccess when PHP's own server runs the tests.
if (preg_match('#^/galerie/ressources/[a-z-]+\.(css|js|svg|woff2)$#', strtok($_SERVER['REQUEST_URI'], '?'))) {
    return false;
}
require __DIR__ . '/../public/galerie/index.php';
