<?php
declare(strict_types=1);

function find_gallery(string $slug): ?array
{
    return run('SELECT * FROM galleries WHERE slug = ?', [$slug])->fetch() ?: null;
}

/** The version goes up with each new password, which closes the sessions opened with the old one. */
function is_client(array $gallery): bool
{
    return ($_SESSION['galleries'][$gallery['id']] ?? null) === $gallery['version'];
}

/** The client's login is the end of the gallery's address: one name to remember. */
function home(bool $post): never
{
    if (!$post) {
        foreach (array_keys($_SESSION['galleries'] ?? []) as $id) {
            $gallery = run('SELECT * FROM galleries WHERE id = ?', [$id])->fetch();
            $gallery && is_client($gallery) && redirect("/galerie/{$gallery['slug']}");
        }
        page('Espace client', view_login());
    }
    // People paste the whole link as well as the login.
    $slug = basename(rtrim(strtok(strtolower(posted('identifiant')), '?#') ?: '', '/'));
    $slug = is_slug($slug) ? $slug : '';
    $gallery = find_gallery($slug);
    $right = try_password('galerie', $slug, posted('mot_de_passe'), $gallery['password'] ?? null);
    if ($right === true) {
        session_regenerate_id(true);
        $_SESSION['galleries'][$gallery['id']] = $gallery['version'];
        $_SESSION['ouvre'] = true;
        redirect("/galerie/$slug");
    }
    // The same words whether the login exists or not.
    $error = is_int($right) ? wait_message($right) : 'L’identifiant ou le mot de passe n’est pas le bon. Vérifiez les deux dans le message du studio.';
    is_int($right) || http_response_code(401);
    page('Espace client', view_login($slug, $error));
}

function leave(): never
{
    unset($_SESSION['galleries']);
    session_regenerate_id(true);
    redirect('/galerie', 'Vous êtes déconnecté.');
}

function gallery(string $slug): never
{
    $gallery = find_gallery($slug);
    if ($gallery && is_client($gallery)) {
        page($gallery['title'], view_gallery($gallery, photos_of($gallery)), 'client');
    }
    if ($gallery && is_admin()) {
        page($gallery['title'], view_gallery($gallery, photos_of($gallery), true));
    }
    page('Espace client', view_login($slug));
}

function photos_of(array $gallery): array
{
    $photos = run('SELECT * FROM photos WHERE gallery = ?', [$gallery['id']])->fetchAll();
    // IMG_2 comes before IMG_10.
    usort($photos, fn ($a, $b) => strnatcasecmp($a['name'], $b['name']));
    return $photos;
}

/** The owner's choice, otherwise the first wide photo, which fills the top of the page best. */
function cover_of(array $gallery, array $photos): ?array
{
    $wide = null;
    foreach ($photos as $p) {
        if ($p['id'] === $gallery['cover']) {
            return $p;
        }
        $wide ??= $p['type'] === '' && $p['width'] > $p['height'] ? $p : null;
    }
    return $wide ?? $photos[0] ?? null;
}

function client_gallery(string $slug): array
{
    $gallery = find_gallery($slug);
    if (!$gallery || !is_client($gallery)) {
        wants_json() ? stop(401, 'Votre accès a expiré. Rechargez la page.') : redirect("/galerie/$slug");
    }
    return $gallery;
}

function favourite(string $slug): never
{
    $gallery = client_gallery($slug);
    // "12:1" is photo 12, chosen. The wanted state is sent, so a repeated request changes nothing.
    if (!preg_match('/^(\d{1,18}):([01])$/D', posted('photo'), $m)) {
        stop(400, 'Ce fichier n’existe pas.');
    }
    $found = run('UPDATE photos SET favourite = ? WHERE id = ? AND gallery = ?', [(int) $m[2], (int) $m[1], $gallery['id']])->rowCount();
    if (!$found) {
        stop(404, 'Ce fichier n’est plus dans la galerie.');
    }
    // A selection changed after it was sent has to be sent again.
    run('UPDATE galleries SET finished = NULL WHERE id = ?', [$gallery['id']]);
    $count = run('SELECT COUNT(*) FROM photos WHERE gallery = ? AND favourite = 1', [$gallery['id']])->fetchColumn();
    wants_json() ? send_json(200, ['count' => $count]) : redirect("/galerie/$slug#p{$m[1]}");
}

function finish(string $slug): never
{
    $gallery = client_gallery($slug);
    run('UPDATE galleries SET note = ?, finished = ? WHERE id = ?', [mb_substr(posted('note'), 0, 2000), time(), $gallery['id']]);
    redirect("/galerie/$slug#fin");
}
