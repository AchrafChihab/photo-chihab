<?php
declare(strict_types=1);

// Run on the hosting to choose the owner's password, the first time or when it is forgotten:
//   php ~/photo-chihab/galerie/lib/jeton.php
// Prints a link that works once, for 24 hours.
PHP_SAPI === 'cli' || exit;
require __DIR__ . '/socle.php';
umask(0077);
$token = bin2hex(random_bytes(32));
file_put_contents(private_dir() . '/jeton.json', json_encode(['hash' => hash('sha256', $token), 'until' => time() + 86400])) || exit(1);
echo SITE_URL, "/galerie/admin/installer?jeton=$token\n";
