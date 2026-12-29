<?php
declare(strict_types=1);

function is_admin(): bool
{
    return isset($_SESSION['admin']) && $_SESSION['admin'] === setting('admin_version') && time() - $_SESSION['seen'] < ADMIN_IDLE;
}

function log_in_admin(): void
{
    session_regenerate_id(true);
    $_SESSION['admin'] = setting('admin_version');
    $_SESSION['seen'] = time();
    $_SESSION['ouvre'] = true;
}

function admin(array $path, bool $post): never
{
    if ($path === ['installer']) {
        install($post);
    }
    if (!is_admin()) {
        unset($_SESSION['admin'], $_SESSION['passwords']);
        if ($path === [] && $post) {
            admin_login();
        }
        wants_json() ? stop(401, 'Votre session a expiré. Rechargez la page.') : ($path === [] || redirect('/galerie/admin'));
        page('Espace studio', view_password('Espace studio', 'Réservé au photographe.', '/galerie/admin'));
    }
    $_SESSION['seen'] = time();

    $gallery = isset($path[0]) && ctype_digit($path[0]) ? run('SELECT * FROM galleries WHERE id = ?', [$path[0]])->fetch() : null;
    $back = '/galerie/admin' . ($gallery ? "/{$gallery['id']}" : '');
    $action = $gallery ? array_slice($path, 1) : $path;
    match (true) {
        !$post && $path === [] => page('Espace studio', view_admin(gallery_list()), 'admin'),
        !$post && $path === ['nouveau'] => page('Nouveau client', view_new_client(), 'admin'),
        !$post && $gallery && $action === [] => page($gallery['title'], view_admin_gallery($gallery, photos_of($gallery), $_SESSION['passwords'][$gallery['id']] ?? null), 'admin'),
        $post && $path === ['creer'] => create_gallery(),
        $post && $path === ['quitter'] => log_out(),
        $post && $gallery && $action === ['photo'] => upload($gallery, $back),
        $post && $gallery && $action === ['video'] => upload_video($gallery),
        $post && $gallery && $action === ['mot-de-passe'] => change_password($gallery, $back),
        $post && $gallery && $action === ['renommer'] => rename_gallery($gallery, $back),
        $post && $gallery && $action === ['couverture'] => set_cover($gallery, $back),
        $post && $gallery && $action === ['supprimer-photo'] => delete_photo($gallery, $back),
        $post && $gallery && $action === ['supprimer'] => delete_gallery($gallery),
        default => stop(404, 'Cette page n’existe pas.'),
    };
}

function admin_login(): never
{
    $right = try_password('admin', '', posted('mot_de_passe'), setting('admin_password'));
    if ($right === true) {
        log_in_admin();
        redirect('/galerie/admin');
    }
    $error = is_int($right) ? wait_message($right) : 'Ce mot de passe n’est pas le bon.';
    is_int($right) || http_response_code(401);
    page('Espace studio', view_password('Espace studio', 'Réservé au photographe.', '/galerie/admin', $error));
}

function log_out(): never
{
    $_SESSION = [];
    session_regenerate_id(true);
    redirect('/galerie/admin');
}

/** First password, or a forgotten one: opened by the one-time link that lib/jeton.php prints on the hosting. */
function install(bool $post): never
{
    $file = private_dir() . '/jeton.json';
    $token = $post ? posted('jeton') : (is_string($_GET['jeton'] ?? null) ? $_GET['jeton'] : '');
    $saved = json_decode((string) @file_get_contents($file), true);
    if (!$saved || $saved['until'] < time() || !hash_equals($saved['hash'], hash('sha256', $token))) {
        stop(403, 'Ce lien n’est plus valable. Demandez-en un nouveau.');
    }
    $error = '';
    if ($post) {
        $password = posted('mot_de_passe');
        $error = password_error($password, 12) ?? ($password === posted('confirmation') ? '' : 'Les deux mots de passe sont différents.');
        // Of two requests at the same moment, only one can remove the file.
        if (!$error && @unlink($file)) {
            set_setting('admin_password', password_hash($password, PASSWORD_DEFAULT));
            set_setting('admin_version', bin2hex(random_bytes(8)));
            log_in_admin();
            redirect('/galerie/admin', 'Votre mot de passe est enregistré.');
        }
        http_response_code(422);
    }
    page('Espace studio', view_install($token, $error));
}

function password_error(string $password, int $min): ?string
{
    return match (true) {
        mb_strlen($password) < $min => "Choisissez un mot de passe d’au moins $min caractères.",
        // bcrypt ignores what comes after.
        strlen($password) > 72 => 'Ce mot de passe est trop long.',
        default => null,
    };
}

/** The password typed by the owner, or a new one that is easy to read and to dictate. */
function client_password(string $back): string
{
    $password = posted('mot_de_passe');
    if ($password === '') {
        $letters = 'abcdefghjkmnpqrstuvwxyz23456789';
        for ($i = 0; $i < 9; $i++) {
            $password .= $i === 4 ? '-' : $letters[random_int(0, strlen($letters) - 1)];
        }
    }
    if ($error = password_error($password, 8)) {
        redirect($back, $error, true);
    }
    return $password;
}

function gallery_list(): array
{
    return run('SELECT g.*, COUNT(p.id) AS photos, COALESCE(SUM(p.favourite), 0) AS favourites, COALESCE(SUM(p.bytes), 0) AS bytes,
        COALESCE(MAX(CASE WHEN p.id = g.cover THEN p.id END), MIN(p.id)) AS picture
        FROM galleries g LEFT JOIN photos p ON p.gallery = g.id GROUP BY g.id ORDER BY g.id DESC')->fetchAll();
}

function posted_title(string $back): string
{
    $title = mb_substr(str_replace("\n", ' ', posted('titre')), 0, 80);
    return $title !== '' ? $title : redirect($back, 'Écrivez le nom du client.', true);
}

/** The address and the login stay the same: the client already has them. */
function rename_gallery(array $gallery, string $back): never
{
    run('UPDATE galleries SET title = ? WHERE id = ?', [posted_title($back), $gallery['id']]);
    redirect($back, 'Le nom est changé.');
}

function set_cover(array $gallery, string $back): never
{
    run('UPDATE galleries SET cover = (SELECT id FROM photos WHERE id = ? AND gallery = ?) WHERE id = ?', [(int) posted('photo'), $gallery['id'], $gallery['id']]);
    redirect($back, 'La photo de couverture est changée.');
}

function create_gallery(): never
{
    $form = '/galerie/admin/nouveau';
    $title = posted_title($form);
    $wanted = plain_name(posted('identifiant'));
    $password = client_password($form);
    $slug = $base = $wanted ?: (plain_name($title) ?: 'client');
    // These words already mean something in the addresses.
    $free = fn (string $name) => !in_array($name, ['admin', 'quitter', 'lib', 'ressources', 'index'], true) && !find_gallery($name);
    if ($wanted && !$free($wanted)) {
        redirect($form, "L’identifiant « $wanted » est déjà pris. Choisissez-en un autre.", true);
    }
    for ($i = 2; !$free($slug); $i++) {
        $slug = "$base-$i";
    }
    run('INSERT INTO galleries (slug, title, password, created) VALUES (?, ?, ?, ?)', [$slug, $title, password_hash($password, PASSWORD_DEFAULT), time()]);
    $id = (int) db()->lastInsertId();
    $_SESSION['passwords'][$id] = $password;
    redirect("/galerie/admin/$id");
}

/** « Été à Fès » becomes ete-a-fes. */
function plain_name(string $text): string
{
    $plain = preg_replace('/&([a-z]{1,2})(?:acute|grave|circ|uml|cedil|tilde|ring|lig|slash);/i', '$1', htmlentities($text, ENT_NOQUOTES, 'UTF-8'));
    $plain = trim(preg_replace('/[^a-z0-9]+/', '-', strtolower(html_entity_decode($plain))), '-');
    return trim(substr($plain, 0, 40), '-');
}

function upload_video(array $gallery): never
{
    // Lets the owner open other pages during a long upload.
    session_write_close();
    $answer = add_video_piece($gallery['id'], $_FILES['morceau'] ?? []);
    send_json(isset($answer['message']) ? 422 : 200, $answer);
}

function upload(array $gallery, string $back): never
{
    // Lets the owner open other pages while a photo is being prepared.
    $_SESSION['seen'] = time();
    session_write_close();
    $error = add_photo($gallery['id'], $_FILES['photo'] ?? ['error' => UPLOAD_ERR_NO_FILE, 'size' => 0]);
    if (wants_json()) {
        send_json($error ? 422 : 200, ['message' => $error ?? '']);
    }
    open_session();
    redirect($back, $error ?? 'La photo est ajoutée.', $error !== null);
}

function change_password(array $gallery, string $back): never
{
    $password = client_password($back);
    run('UPDATE galleries SET password = ?, version = version + 1 WHERE id = ?', [password_hash($password, PASSWORD_DEFAULT), $gallery['id']]);
    $_SESSION['passwords'][$gallery['id']] = $password;
    redirect($back, 'Le mot de passe est changé. L’ancien ne marche plus.');
}

function delete_photo(array $gallery, string $back): never
{
    $photo = run('SELECT * FROM photos WHERE id = ? AND gallery = ?', [(int) posted('photo'), $gallery['id']])->fetch();
    if ($photo) {
        run('DELETE FROM photos WHERE id = ?', [$photo['id']]);
        remove_files($gallery['id'], $photo['file']);
    }
    redirect("$back#photos", 'Le fichier est supprimé.');
}

function delete_gallery(array $gallery): never
{
    run('DELETE FROM galleries WHERE id = ?', [$gallery['id']]);
    $dir = private_dir() . "/photos/{$gallery['id']}";
    array_map('unlink', glob("$dir/*") ?: []);
    @rmdir($dir);
    unset($_SESSION['passwords'][$gallery['id']]);
    redirect('/galerie/admin', "L’espace « {$gallery['title']} » est supprimé.");
}
