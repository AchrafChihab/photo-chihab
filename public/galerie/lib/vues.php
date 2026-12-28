<?php
declare(strict_types=1);

function e(string|int $text): string
{
    return htmlspecialchars((string) $text, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function count_of(int $n, string $one, string $many): string
{
    return $n . ' ' . ($n > 1 ? $many : $one);
}

/** Static files are cached for a year: the address changes with the content. */
function asset(string $name): string
{
    return "/galerie/ressources/$name?" . substr((string) @md5_file(dirname(__DIR__) . "/ressources/$name"), 0, 8);
}

function csrf(): string
{
    return '<input type="hidden" name="csrf" value="' . e($_SESSION['csrf'] ?? '') . '">';
}

function page(string $title, string $body, string $role = ''): never
{
    [$text, $error] = $_SESSION['message'] ?? ['', false];
    unset($_SESSION['message']);
    $message = $text ? '<p class="message' . ($error ? ' faute' : '') . '" role="' . ($error ? 'alert' : 'status') . '">' . e($text) . '</p>' : '';
    $home = $role === 'admin' ? '/galerie/admin' : '/';
    ?>
<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#FBF7F2">
<title><?= e($title) ?> | Photo Chihab</title>
<link rel="icon" href="/favicon.ico">
<link rel="preload" href="/galerie/ressources/newsreader.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="<?= asset('galerie.css') ?>">
<script src="<?= asset('galerie.js') ?>" defer></script>
</head>
<body>
<a class="skip" href="#contenu">Aller au contenu</a>
<header class="top">
<a class="logo" href="<?= $home ?>"><span>Photo</span> <img src="<?= asset('appareil.svg') ?>" width="60" height="48" alt=""> <em>Chihab</em></a>
<?php if ($role) { ?><form method="post" action="<?= $role === 'admin' ? '/galerie/admin/quitter' : '/galerie/quitter' ?>"><?= csrf() ?><button class="lien">Se déconnecter</button></form><?php } ?>
</header>
<main id="contenu"><?= $message, $body ?></main>
</body>
</html>
<?php
    exit;
}

function field(string $label, string $name, string $attributes = '', string $help = ''): string
{
    $described = $help ? " aria-describedby=\"$name-aide\"" : '';
    return "<div class=\"champ\"><label for=\"$name\">$label</label><input id=\"$name\" name=\"$name\" $attributes$described>"
        . ($help ? "<p class=\"aide\" id=\"$name-aide\">$help</p>" : '') . '</div>';
}

function alert(string $error): string
{
    return $error ? '<p class="faute" role="alert" id="erreur">' . e($error) . '</p>' : '';
}

function size_of(int $bytes): string
{
    return match (true) {
        $bytes >= 1e9 => str_replace('.', ',', (string) round($bytes / 1e9, 1)) . ' Go',
        $bytes >= 1e6 => round($bytes / 1e6) . ' Mo',
        default => max(1, round($bytes / 1e3)) . ' ko',
    };
}

function view_login(string $login = '', string $error = ''): string
{
    $wrong = $error ? ' aria-invalid="true"' : '';
    return '<div class="etroit"><h1>Espace <em>client</em></h1><p>Retrouvez vos photos et vos vidéos. L’identifiant et le mot de passe sont dans le message du studio.</p>'
        . '<form method="post" action="/galerie">' . csrf() . alert($error)
        . field('Identifiant', 'identifiant', 'required autocomplete="username" autocapitalize="none" spellcheck="false" value="' . e($login) . '"' . $wrong)
        . field('Mot de passe', 'mot_de_passe', 'type="password" required autocomplete="current-password" data-oeil' . $wrong)
        . '<button class="btn">Entrer</button></form></div>';
}

function view_password(string $title, string $intro, string $action, string $error = ''): string
{
    return '<div class="etroit"><h1>' . e($title) . '</h1><p>' . e($intro) . '</p><form method="post" action="' . e($action) . '">' . csrf() . alert($error)
        . field('Mot de passe', 'mot_de_passe', 'type="password" required autocomplete="current-password" data-oeil' . ($error ? ' aria-invalid="true" autofocus' : ''))
        . '<button class="btn">Entrer</button></form></div>';
}

function view_install(string $token, string $error): string
{
    return '<div class="etroit"><h1>Choisissez votre <em>mot de passe</em></h1><p>Il ouvre l’espace studio, où vous créez les accès de vos clients. Gardez-le pour vous.</p>'
        . '<form method="post" action="/galerie/admin/installer">' . csrf() . '<input type="hidden" name="jeton" value="' . e($token) . '">' . alert($error)
        . field('Nouveau mot de passe', 'mot_de_passe', 'type="password" required minlength="12" maxlength="72" autocomplete="new-password" data-oeil', 'Au moins 12 caractères. Trois ou quatre mots font un bon mot de passe.')
        . field('Encore une fois', 'confirmation', 'type="password" required maxlength="72" autocomplete="new-password"')
        . '<button class="btn">Enregistrer</button></form></div>';
}

/** Rows of photos in their own proportions, without cropping. One style rule per proportion. */
function grid(array $photos, string $slug, callable $under): string
{
    $rules = [];
    $html = '';
    foreach ($photos as $i => $p) {
        $ratio = (int) round(100 * max(.4, min(3, $p['width'] / $p['height'])));
        $rules[$ratio] = ".r$ratio{--r:" . $ratio / 100 . '}';
        $url = "/galerie/$slug/photo/{$p['id']}";
        $video = $p['type'] !== '';
        $html .= "<li class=\"r$ratio\" id=\"p{$p['id']}\"><a class=\"voir\" href=\"$url/" . ($video ? 'video" data-video' : 'grande"') . "><img src=\"$url/petite\" width=\"{$p['width']}\" height=\"{$p['height']}\" alt=\"" . ($video ? 'Vidéo ' : 'Photo ') . e($p['name']) . '"'
            . ($i < 8 ? '' : ' loading="lazy"') . ' decoding="async">' . ($video ? '<span class="lecture">' . icon('M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z') . '</span>' : '') . '</a>' . $under($p) . '</li>';
    }
    return "<style nonce=\"{$GLOBALS['nonce']}\">" . implode('', $rules) . "</style><ul class=\"photos\">$html</ul>";
}

function download(string $url, string $label): string
{
    return "<a class=\"charger\" href=\"$url\" download aria-label=\"" . e($label) . '">' . icon('M12 15V3M7 10l5 5 5-5M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4') . '</a>';
}

function heart(bool $on, string $attributes): string
{
    return '<button class="coeur" aria-pressed="' . ($on ? 'true' : 'false') . "\" $attributes>"
        // Heart from Lucide, the icon set of the website.
        . '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"/></svg></button>';
}

function view_gallery(array $g, array $photos): string
{
    $title = '<div class="haut"><h1>' . e($g['title']) . '</h1>';
    if (!$photos) {
        return $title . '<p>Vos photos et vos vidéos arrivent bientôt. Revenez sur cette page dans quelque temps.</p></div>';
    }
    $chosen = count(array_filter(array_column($photos, 'favourite')));
    $done = $g['finished'] ? '<div id="envoye" class="message" role="status"><p><strong>Votre sélection est enregistrée.</strong> ' . count_of($chosen, 'favori', 'favoris')
        . '. Il ne reste qu’à prévenir le studio.</p><a class="btn" target="_blank" rel="noopener noreferrer" href="https://wa.me/' . STUDIO_WHATSAPP . '?text='
        . rawurlencode("Bonjour, j’ai terminé ma sélection pour « {$g['title']} » : " . count_of($chosen, 'favori', 'favoris') . '.') . '">Prévenir sur WhatsApp</a></div>' : '';
    return $title . '<p>Téléchargez tout d’un coup, ou un fichier à la fois avec la flèche. Touchez le cœur de vos préférées : votre choix s’enregistre tout seul.</p>'
        . "<a class=\"btn tout\" href=\"/galerie/{$g['slug']}/tout.zip\" download>Tout télécharger (ZIP, " . size_of(array_sum(array_column($photos, 'bytes'))) . ')</a></div>'
        . "<form method=\"post\" action=\"/galerie/{$g['slug']}/favori\" id=\"favoris\">" . csrf()
        . grid($photos, $g['slug'], fn ($p) => download("/galerie/{$g['slug']}/photo/{$p['id']}/original", "Télécharger {$p['name']}, " . size_of($p['bytes'])) . heart((bool) $p['favourite'], "name=\"photo\" value=\"{$p['id']}:" . ($p['favourite'] ? 0 : 1) . '" aria-label="Favori : ' . e($p['name']) . '"'))
        . '</form>'
        . "<div class=\"barre\"><p id=\"compte\" aria-live=\"polite\">" . count_of($chosen, 'favori', 'favoris') . '</p><a class="btn" href="#fin">Terminer</a></div>'
        . '<section id="fin" class="etroit"><h2>Votre choix est fait ?</h2>' . $done
        . "<form method=\"post\" action=\"/galerie/{$g['slug']}/terminer\">" . csrf()
        . '<div class="champ"><label for="note">Un mot pour le studio (facultatif)</label><textarea id="note" name="note" rows="4" maxlength="2000">' . e($g['note']) . '</textarea></div>'
        . '<button class="btn">J’ai terminé ma sélection</button></form></section>'
        . '<dialog id="vue" aria-label="Vue agrandie"><figure><img alt=""><video controls playsinline hidden></video><figcaption></figcaption></figure>'
        . '<button class="fermer" aria-label="Fermer">' . icon('M18 6 6 18M6 6l12 12') . '</button>'
        . '<div class="fleches"><button class="avant" aria-label="Précédente">' . icon('m15 18-6-6 6-6') . '</button>' . download('', 'Télécharger') . heart(false, 'aria-label="Favori"')
        . '<button class="apres" aria-label="Suivante">' . icon('m9 18 6-6-6-6') . '</button></div></dialog>';
}

function icon(string $path): string
{
    return "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"$path\"/></svg>";
}

function view_admin(array $galleries): string
{
    $html = '<div class="haut"><h1>Vos <em>clients</em></h1></div><div class="studio"><section class="creer" aria-labelledby="h-creer"><h2 id="h-creer">Nouveau client</h2><form method="post" action="/galerie/admin/creer">' . csrf()
        . field('Nom du client ou de l’événement', 'titre', 'required maxlength="80" autocomplete="off"', 'Le client le voit. Par exemple : Mariage de Salma et Yassine.')
        . field('Identifiant (facultatif)', 'identifiant', 'maxlength="40" autocomplete="off" autocapitalize="none" spellcheck="false"', 'Laissez vide pour le créer à partir du nom.')
        . field('Mot de passe (facultatif)', 'mot_de_passe', 'minlength="8" maxlength="72" autocomplete="off" autocapitalize="none" spellcheck="false"', 'Au moins 8 caractères. Laissez vide pour en créer un.')
        . '<button class="btn">Créer l’espace client</button></form></section><section aria-label="Clients existants">';
    if (!$galleries) {
        return $html . '<p class="vide">Aucun client pour l’instant. Créez le premier, puis ajoutez ses photos et ses vidéos.</p></section></div>';
    }
    $html .= '<ul class="liste">';
    foreach ($galleries as $g) {
        $state = $g['finished'] ? '<strong>Sélection terminée le ' . date('d/m/Y', $g['finished']) . '</strong>' : ($g['favourites'] ? 'Choix en cours' : 'Pas encore de choix');
        $html .= "<li><a href=\"/galerie/admin/{$g['id']}\">"
            . ($g['cover'] ? "<img src=\"/galerie/{$g['slug']}/photo/{$g['cover']}/petite\" width=\"96\" height=\"96\" alt=\"\" loading=\"lazy\">" : '<span class="sans"></span>')
            . '<span><b>' . e($g['title']) . '</b><span>' . count_of($g['photos'], 'fichier', 'fichiers') . ', ' . count_of($g['favourites'], 'favori', 'favoris') . "</span><span>$state</span></span></a></li>";
    }
    return $html . '</ul></section></div>';
}

function view_admin_gallery(array $g, array $photos, ?string $password): string
{
    $url = SITE_URL . "/galerie/{$g['slug']}";
    $post = fn (string $action, string $attributes = '') => "<form method=\"post\" action=\"/galerie/admin/{$g['id']}/$action\" $attributes>" . csrf();
    $message = "Bonjour, vos photos et vidéos « {$g['title']} » sont prêtes.\n\nVotre espace client : $url\nIdentifiant : {$g['slug']}\n" . ($password ? "Mot de passe : $password\n" : '') . "\nVous pouvez les regarder, les télécharger une par une ou toutes ensemble, et choisir vos préférées.";
    $chosen = array_column(array_filter($photos, fn ($p) => $p['favourite']), 'name');

    $title = '<div class="haut"><a class="lien" href="/galerie/admin">Tous les clients</a><h1>' . e($g['title']) . '</h1></div>';
    $share = '<div class="studio">'
        . '<section aria-labelledby="h-envoi"><h2 id="h-envoi">Envoyer au client</h2>'
        . '<dl><dt>Lien</dt><dd id="lien">' . e($url) . '</dd><dt>Identifiant</dt><dd id="login">' . e($g['slug']) . '</dd><dt>Mot de passe</dt><dd' . ($password ? ' id="passe">' . e($password) : '>Déjà donné au client. Il n’est pas affiché : changez-le s’il est perdu.') . '</dd></dl>'
        . '<div class="champ"><label for="message">Message prêt à envoyer</label><textarea id="message" rows="8" readonly>' . e($message) . '</textarea>'
        . ($password ? '<p class="aide">Le mot de passe reste visible jusqu’à votre déconnexion. Envoyez ce message maintenant.</p>' : '') . '</div>'
        . '<div class="actions"><a class="btn" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=' . rawurlencode($message) . '">Ouvrir WhatsApp</a><button type="button" class="btn line" data-copie="message">Copier le message</button><button type="button" class="btn line" data-copie="lien">Copier le lien seul</button></div>'
        . '<details><summary>Changer le mot de passe</summary>' . $post('mot-de-passe')
        . field('Nouveau mot de passe', 'mot_de_passe', 'minlength="8" maxlength="72" autocomplete="off" autocapitalize="none" spellcheck="false"', 'Laissez vide pour en créer un. L’ancien cesse de marcher, même pour les personnes déjà entrées.')
        . '<button class="btn">Changer</button></form></details></section>'
        . '<section aria-labelledby="h-choix"><h2 id="h-choix">Choix du client</h2><p>' . ($g['finished'] ? '<strong>Terminé le ' . date('d/m/Y', $g['finished']) . '.</strong> ' : 'Pas encore terminé. ')
        . count_of(count($chosen), 'favori', 'favoris') . ' sur ' . count($photos) . '.</p>'
        . ($g['note'] !== '' ? '<p>Son mot :</p><blockquote>' . nl2br(e($g['note'])) . '</blockquote>' : '')
        . ($chosen ? '<div class="champ"><label for="choix">Fichiers à retoucher</label><textarea id="choix" rows="' . min(12, max(3, count($chosen))) . '" readonly>' . e(implode("\n", $chosen)) . '</textarea></div><div class="actions"><button type="button" class="btn line" data-copie="choix">Copier la liste</button></div>' : '')
        . '</section></div>';
    $list = '<section id="photos" aria-labelledby="h-photos"><h2 id="h-photos">' . ($photos ? count_of(count($photos), 'fichier', 'fichiers') . ', ' . size_of(array_sum(array_column($photos, 'bytes'))) : 'Photos et vidéos') . '</h2>'
        . $post('photo', 'enctype="multipart/form-data" id="envoi" data-max="' . MAX_BYTES . '" data-max-video="' . MAX_VIDEO . '"')
        . '<div class="champ"><label for="photo">Ajouter des photos et des vidéos</label><input type="file" id="photo" name="photo" multiple required accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm,.mov,.m4v" aria-describedby="photo-aide"><p class="aide" id="photo-aide">Photos JPEG, PNG ou WebP jusqu’à 60 Mo, vidéos MP4, MOV ou WebM jusqu’à 4 Go. Gardez la page ouverte pendant l’envoi.</p></div>'
        . '<button class="btn">Envoyer</button><div id="avance" hidden><progress value="0" aria-label="Envoi des fichiers"></progress><p role="status"></p><ul></ul><a class="btn" href="" hidden>Voir l’espace</a></div></form>';
    if ($photos) {
        $list .= grid($photos, $g['slug'], fn ($p) => '<div class="sous"><span>' . ($p['favourite'] ? '<strong>Favori</strong> ' : '') . e($p['name']) . '</span><details><summary aria-label="Supprimer ' . e($p['name']) . '">Supprimer</summary>'
            . $post('supprimer-photo') . "<input type=\"hidden\" name=\"photo\" value=\"{$p['id']}\"><button class=\"danger\">Oui, supprimer</button></form></details></div>");
    }
    $list .= '</section>';
    // An empty gallery starts with its photos: there is nothing to send yet.
    return $title . ($photos ? $share . $list : $list . $share) . '<section class="fin"><details><summary>Supprimer ce client</summary><p>Son accès, ' . count_of(count($photos), 'fichier', 'fichiers') . ' et le choix du client seront effacés. On ne peut pas revenir en arrière.</p>'
        . $post('supprimer') . '<button class="danger">Oui, supprimer ce client</button></form></details></section>';
}
