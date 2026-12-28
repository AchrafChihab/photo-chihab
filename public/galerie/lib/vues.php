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
<?php if ($role === 'admin') { ?><form method="post" action="/galerie/admin/quitter"><?= csrf() ?><button class="lien">Se déconnecter</button></form><?php } ?>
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

function view_home(bool $wrong): string
{
    return '<div class="etroit"><h1>Galeries <em>privées</em></h1><p>Collez le lien reçu du studio, ou écrivez le nom qui se trouve à la fin.</p>'
        . '<form action="/galerie">' . alert($wrong ? 'Cette adresse n’est pas complète. Copiez-la depuis le message du studio.' : '')
        . field('Lien ou nom de votre galerie', 'nom', 'required autocomplete="off" autocapitalize="none" spellcheck="false"')
        . '<button class="btn">Ouvrir ma galerie</button></form></div>';
}

function view_password(string $title, string $intro, string $action, string $error = ''): string
{
    return '<div class="etroit"><h1>' . e($title) . '</h1><p>' . e($intro) . '</p><form method="post" action="' . e($action) . '">' . csrf() . alert($error)
        . field('Mot de passe', 'mot_de_passe', 'type="password" required autocomplete="current-password" data-oeil' . ($error ? ' aria-invalid="true" autofocus' : ''))
        . '<button class="btn">Entrer</button></form></div>';
}

function view_install(string $token, string $error): string
{
    return '<div class="etroit"><h1>Choisissez votre <em>mot de passe</em></h1><p>Il ouvre l’espace studio, où vous créez les galeries de vos clients. Gardez-le pour vous.</p>'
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
        $html .= "<li class=\"r$ratio\" id=\"p{$p['id']}\"><a href=\"$url/grande\"><img src=\"$url/petite\" width=\"{$p['width']}\" height=\"{$p['height']}\" alt=\"Photo " . e($p['name']) . '"'
            . ($i < 8 ? '' : ' loading="lazy"') . ' decoding="async"></a>' . $under($p) . '</li>';
    }
    return "<style nonce=\"{$GLOBALS['nonce']}\">" . implode('', $rules) . "</style><ul class=\"photos\">$html</ul>";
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
        return $title . '<p>Vos photos arrivent bientôt. Revenez sur cette page dans quelque temps.</p></div>';
    }
    $chosen = count(array_filter(array_column($photos, 'favourite')));
    $done = $g['finished'] ? '<div id="envoye" class="message" role="status"><p><strong>Votre sélection est enregistrée.</strong> ' . count_of($chosen, 'photo choisie', 'photos choisies')
        . '. Il ne reste qu’à prévenir le studio.</p><a class="btn" target="_blank" rel="noopener noreferrer" href="https://wa.me/' . STUDIO_WHATSAPP . '?text='
        . rawurlencode("Bonjour, j’ai terminé ma sélection pour la galerie « {$g['title']} » : " . count_of($chosen, 'photo', 'photos') . '.') . '">Prévenir sur WhatsApp</a></div>' : '';
    return $title . '<p>Touchez le cœur des photos que vous aimez. Votre choix s’enregistre tout seul, vous pouvez revenir quand vous voulez.</p></div>'
        . "<form method=\"post\" action=\"/galerie/{$g['slug']}/favori\" id=\"favoris\">" . csrf()
        . grid($photos, $g['slug'], fn ($p) => heart((bool) $p['favourite'], "name=\"photo\" value=\"{$p['id']}:" . ($p['favourite'] ? 0 : 1) . '" aria-label="Favori : ' . e($p['name']) . '"'))
        . '</form>'
        . "<div class=\"barre\"><p id=\"compte\" aria-live=\"polite\">" . count_of($chosen, 'favori', 'favoris') . '</p><a class="btn" href="#fin">Terminer</a></div>'
        . '<section id="fin" class="etroit"><h2>Votre choix est fait ?</h2>' . $done
        . "<form method=\"post\" action=\"/galerie/{$g['slug']}/terminer\">" . csrf()
        . '<div class="champ"><label for="note">Un mot pour le studio (facultatif)</label><textarea id="note" name="note" rows="4" maxlength="2000">' . e($g['note']) . '</textarea></div>'
        . '<button class="btn">J’ai terminé ma sélection</button></form></section>'
        . '<dialog id="vue" aria-label="Photo agrandie"><figure><img alt=""><figcaption></figcaption></figure>'
        . '<button class="fermer" aria-label="Fermer">' . icon('M18 6 6 18M6 6l12 12') . '</button>'
        . '<div class="fleches"><button class="avant" aria-label="Photo précédente">' . icon('m15 18-6-6 6-6') . '</button>' . heart(false, 'aria-label="Favori"')
        . '<button class="apres" aria-label="Photo suivante">' . icon('m9 18 6-6-6-6') . '</button></div></dialog>';
}

function icon(string $path): string
{
    return "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"$path\"/></svg>";
}

function view_admin(array $galleries): string
{
    $html = '<div class="haut"><h1>Vos <em>galeries</em></h1></div><div class="studio"><section class="creer" aria-labelledby="h-creer"><h2 id="h-creer">Nouvelle galerie</h2><form method="post" action="/galerie/admin/creer">' . csrf()
        . field('Nom de la galerie', 'titre', 'required maxlength="80" autocomplete="off"', 'Vos clients le voient. Par exemple : Mariage de Salma et Yassine.')
        . field('Mot de passe du client (facultatif)', 'mot_de_passe', 'maxlength="72" autocomplete="off" autocapitalize="none" spellcheck="false"', 'Laissez vide pour en créer un.')
        . '<button class="btn">Créer la galerie</button></form></section><section aria-label="Galeries existantes">';
    if (!$galleries) {
        return $html . '<p class="vide">Aucune galerie pour l’instant. Créez la première, puis ajoutez les photos.</p></section></div>';
    }
    $html .= '<ul class="liste">';
    foreach ($galleries as $g) {
        $state = $g['finished'] ? '<strong>Sélection terminée le ' . date('d/m/Y', $g['finished']) . '</strong>' : ($g['favourites'] ? 'Choix en cours' : 'Pas encore de choix');
        $html .= "<li><a href=\"/galerie/admin/{$g['id']}\">"
            . ($g['cover'] ? "<img src=\"/galerie/{$g['slug']}/photo/{$g['cover']}/petite\" width=\"96\" height=\"96\" alt=\"\" loading=\"lazy\">" : '<span class="sans"></span>')
            . '<span><b>' . e($g['title']) . '</b><span>' . count_of($g['photos'], 'photo', 'photos') . ', ' . count_of($g['favourites'], 'favori', 'favoris') . "</span><span>$state</span></span></a></li>";
    }
    return $html . '</ul></section></div>';
}

function view_admin_gallery(array $g, array $photos, ?string $password): string
{
    $url = SITE_URL . "/galerie/{$g['slug']}";
    $post = fn (string $action, string $attributes = '') => "<form method=\"post\" action=\"/galerie/admin/{$g['id']}/$action\" $attributes>" . csrf();
    $message = "Bonjour, vos photos « {$g['title']} » sont prêtes.\n\nVotre galerie privée : $url\n" . ($password ? "Mot de passe : $password\n" : '') . "\nTouchez le cœur des photos que vous aimez, puis « J’ai terminé ma sélection ».";
    $chosen = array_column(array_filter($photos, fn ($p) => $p['favourite']), 'name');

    $title = '<div class="haut"><a class="lien" href="/galerie/admin">Toutes les galeries</a><h1>' . e($g['title']) . '</h1></div>';
    $share = '<div class="studio">'
        . '<section aria-labelledby="h-envoi"><h2 id="h-envoi">Envoyer au client</h2>'
        . '<dl><dt>Lien</dt><dd id="lien">' . e($url) . '</dd><dt>Mot de passe</dt><dd' . ($password ? ' id="passe">' . e($password) : '>Déjà donné au client. Il n’est pas affiché : changez-le s’il est perdu.') . '</dd></dl>'
        . '<div class="champ"><label for="message">Message prêt à envoyer</label><textarea id="message" rows="8" readonly>' . e($message) . '</textarea>'
        . ($password ? '<p class="aide">Le mot de passe reste visible jusqu’à votre déconnexion. Envoyez ce message maintenant.</p>' : '') . '</div>'
        . '<div class="actions"><a class="btn" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=' . rawurlencode($message) . '">Ouvrir WhatsApp</a><button type="button" class="btn line" data-copie="message">Copier le message</button><button type="button" class="btn line" data-copie="lien">Copier le lien seul</button></div>'
        . '<details><summary>Changer le mot de passe</summary>' . $post('mot-de-passe')
        . field('Nouveau mot de passe', 'mot_de_passe', 'maxlength="72" autocomplete="off" autocapitalize="none" spellcheck="false"', 'Laissez vide pour en créer un. L’ancien cesse de marcher, même pour les personnes déjà entrées.')
        . '<button class="btn">Changer</button></form></details></section>'
        . '<section aria-labelledby="h-choix"><h2 id="h-choix">Choix du client</h2><p>' . ($g['finished'] ? '<strong>Terminé le ' . date('d/m/Y', $g['finished']) . '.</strong> ' : 'Pas encore terminé. ')
        . count_of(count($chosen), 'photo choisie', 'photos choisies') . ' sur ' . count($photos) . '.</p>'
        . ($g['note'] !== '' ? '<p>Son mot :</p><blockquote>' . nl2br(e($g['note'])) . '</blockquote>' : '')
        . ($chosen ? '<div class="champ"><label for="choix">Fichiers à retoucher</label><textarea id="choix" rows="' . min(12, max(3, count($chosen))) . '" readonly>' . e(implode("\n", $chosen)) . '</textarea></div><div class="actions"><button type="button" class="btn line" data-copie="choix">Copier la liste</button></div>' : '')
        . '</section></div>';
    $list = '<section id="photos" aria-labelledby="h-photos"><h2 id="h-photos">' . ($photos ? count_of(count($photos), 'photo', 'photos') : 'Photos') . '</h2>'
        . $post('photo', 'enctype="multipart/form-data" id="envoi" data-max="' . MAX_BYTES . '"')
        . '<div class="champ"><label for="photo">Ajouter des photos</label><input type="file" id="photo" name="photo" multiple required accept="image/jpeg,image/png,image/webp" aria-describedby="photo-aide"><p class="aide" id="photo-aide">JPEG, PNG ou WebP, 60 Mo au maximum chacune. Gardez la page ouverte pendant l’envoi.</p></div>'
        . '<button class="btn">Envoyer les photos</button><div id="avance" hidden><progress value="0" aria-label="Envoi des photos"></progress><p role="status"></p><ul></ul><a class="btn" href="" hidden>Voir la galerie</a></div></form>';
    if ($photos) {
        $list .= grid($photos, $g['slug'], fn ($p) => '<div class="sous"><span>' . ($p['favourite'] ? '<strong>Choisie</strong> ' : '') . e($p['name']) . '</span><details><summary aria-label="Supprimer ' . e($p['name']) . '">Supprimer</summary>'
            . $post('supprimer-photo') . "<input type=\"hidden\" name=\"photo\" value=\"{$p['id']}\"><button class=\"danger\">Oui, supprimer</button></form></details></div>");
    }
    $list .= '</section>';
    // An empty gallery starts with its photos: there is nothing to send yet.
    return $title . ($photos ? $share . $list : $list . $share) . '<section class="fin"><details><summary>Supprimer cette galerie</summary><p>Les ' . count_of(count($photos), 'photo', 'photos') . ' et le choix du client seront effacés. On ne peut pas revenir en arrière.</p>'
        . $post('supprimer') . '<button class="danger">Oui, supprimer la galerie</button></form></details></section>';
}
