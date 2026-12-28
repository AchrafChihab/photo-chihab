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

function home(): never
{
    // People paste the whole link as well as the name.
    $asked = is_string($_GET['nom'] ?? null) ? strtolower(trim($_GET['nom'])) : '';
    $slug = basename(rtrim(strtok($asked, '?#') ?: '', '/'));
    if (is_slug($slug)) {
        redirect("/galerie/$slug");
    }
    page('Galeries privées', view_home($asked !== ''));
}

function gallery(string $slug, bool $post): never
{
    $gallery = find_gallery($slug);
    if ($gallery && is_client($gallery)) {
        $post && redirect("/galerie/$slug");
        page($gallery['title'], view_gallery($gallery, photos_of($gallery)), 'client');
    }
    $error = '';
    if ($post) {
        $right = try_password('galerie', $slug, posted('mot_de_passe'), $gallery['password'] ?? null);
        if ($right === true) {
            session_regenerate_id(true);
            $_SESSION['galleries'][$gallery['id']] = $gallery['version'];
            redirect("/galerie/$slug");
        }
        // The same words whether the gallery exists or not.
        $error = is_int($right) ? wait_message($right) : 'Ce mot de passe ne correspond pas à cette adresse. Vérifiez les deux dans le message du studio.';
        is_int($right) || http_response_code(401);
    }
    page('Galerie privée', view_password('Votre galerie privée', 'Le mot de passe est dans le message envoyé par le studio.', "/galerie/$slug", $error));
}

function photos_of(array $gallery): array
{
    $photos = run('SELECT * FROM photos WHERE gallery = ?', [$gallery['id']])->fetchAll();
    // IMG_2 comes before IMG_10.
    usort($photos, fn ($a, $b) => strnatcasecmp($a['name'], $b['name']));
    return $photos;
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
        stop(400, 'Cette photo n’existe pas.');
    }
    $found = run('UPDATE photos SET favourite = ? WHERE id = ? AND gallery = ?', [(int) $m[2], (int) $m[1], $gallery['id']])->rowCount();
    if (!$found) {
        stop(404, 'Cette photo n’est plus dans la galerie.');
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
