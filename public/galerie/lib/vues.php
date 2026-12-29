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
    // The lens: whole on a login page, only its opening after a try or once inside.
    $lens = !empty($_SESSION['ouvre']) || ($_SERVER['REQUEST_METHOD'] === 'POST') ? 'opening' : 'intro';
    $lens = !empty($_SESSION['ouvre']) || str_starts_with($body, '<div class="entree">') ? " data-phase=\"$lens\"" : '';
    unset($_SESSION['ouvre']);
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
<body<?= $role === 'admin' ? ' class="bureau"' : '' ?>>
<a class="skip" href="#contenu">Aller au contenu</a>
<header class="top">
<a class="logo" href="<?= $home ?>"><span>Photo</span> <img src="<?= asset('appareil.svg') ?>" width="60" height="48" alt=""> <em>Chihab</em></a>
<?php if ($role === 'admin') { ?><nav aria-label="Studio"><a href="/galerie/admin">Clients</a><a href="/" target="_blank" rel="noopener">Voir le site</a></nav><?php } ?>
<?php if ($role) { ?><form method="post" action="<?= $role === 'admin' ? '/galerie/admin/quitter' : '/galerie/quitter' ?>"><?= csrf() ?><button class="lien">Se déconnecter</button></form><?php } ?>
</header>
<main id="contenu"><?= $message, $body ?></main>
<footer><p>Photo Chihab, photographe à Casablanca</p><?php if ($role === 'client') { ?><a class="lien" target="_blank" rel="noopener noreferrer" href="https://wa.me/<?= STUDIO_WHATSAPP ?>">Écrire au studio</a><?php } ?>
<a class="credit" href="https://ashrafchihab.com" target="_blank" rel="noopener">Site créé par <svg viewBox="76 110 238 152" role="img" aria-label="Ashraf Chihab"><linearGradient id="ac" x1="84" y1="186" x2="306" y2="186" gradientUnits="userSpaceOnUse"><stop stop-color="#2563eb"/><stop offset=".5" stop-color="#3b82f6"/><stop offset="1" stop-color="#22d3ee"/></linearGradient><path pathLength="1" d="M 99 252 C 91 255 84 248 84 239 C 84 236 85 233 87 230 L 143 125 C 147 117 157 116 162 125 L 177 154 C 183 165 176 177 165 185 L 151 160 L 127 210 L 169 192 C 181 184 185 173 190 160 C 202 133 222 119 247 119 C 269 118 289 127 303 143 C 308 149 306 158 300 162 C 295 166 289 164 284 159 C 273 149 262 144 250 145 C 231 145 217 157 208 179 C 200 200 187 214 168 223 Z"/><path pathLength="1" d="M 194 216 L 210 197 C 219 215 232 225 249 225 C 265 225 277 216 289 207 C 295 202 303 207 305 214 C 308 222 301 229 295 235 C 283 246 269 253 253 253 C 230 253 211 244 199 229 C 196 225 194 220 194 216 Z"/></svg></a></footer>
<div class="obturateur"<?= $lens ?> aria-hidden="true"><?php readfile(__DIR__ . '/objectif.html') ?></div>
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

/** A photo of the studio on one side, the form on the other. */
function entrance(string $photo, string $title, string $intro, string $form, string $foot = ''): string
{
    return "<div class=\"entree\"><img src=\"/images/$photo.jpg\" alt=\"\"><div><h1>$title</h1><p>$intro</p>$form$foot</div></div>";
}

function view_login(string $login = '', string $error = ''): string
{
    $wrong = $error ? ' aria-invalid="true"' : '';
    return entrance('hero/hero-main', 'Espace <em>client</em>', 'Retrouvez vos photos et vos vidéos. L’identifiant et le mot de passe sont dans le message du studio.',
        '<form method="post" action="/galerie">' . csrf() . alert($error)
        . field('Identifiant', 'identifiant', 'required autocomplete="username" autocapitalize="none" spellcheck="false" value="' . e($login) . '"' . $wrong)
        . field('Mot de passe', 'mot_de_passe', 'type="password" required autocomplete="current-password" data-oeil' . $wrong)
        . '<button class="btn">Voir mes photos</button></form>',
        '<p class="aide">Un problème pour entrer ? <a target="_blank" rel="noopener noreferrer" href="https://wa.me/' . STUDIO_WHATSAPP . '">Écrivez au studio sur WhatsApp</a>.</p>');
}

function view_password(string $title, string $intro, string $action, string $error = ''): string
{
    return entrance('team/studio-behind-scenes', e($title), e($intro), '<form method="post" action="' . e($action) . '">' . csrf() . alert($error)
        . field('Mot de passe', 'mot_de_passe', 'type="password" required autocomplete="current-password" data-oeil' . ($error ? ' aria-invalid="true" autofocus' : ''))
        . '<button class="btn">Entrer</button></form>');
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
        $html .= "<li class=\"r$ratio\" data-type=\"" . ($video ? 'video' : 'photo') . "\" id=\"p{$p['id']}\"><a class=\"voir\" href=\"$url/" . ($video ? 'video" data-video' : 'grande"') . "><img src=\"$url/petite\" width=\"{$p['width']}\" height=\"{$p['height']}\" alt=\"" . ($video ? 'Vidéo ' : 'Photo ') . e($p['name']) . '"'
            . ($i < 8 ? '' : ' loading="lazy"') . ' decoding="async">' . ($video ? '<span class="lecture">' . icon('M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z') . '</span>' : '') . '</a>' . $under($p) . '</li>';
    }
    return "<style nonce=\"{$GLOBALS['nonce']}\">" . implode('', $rules) . "</style><ul class=\"photos\">$html</ul>";
}

/** Buttons that show part of a list: value is a CSS selector, tried on each item by galerie.js, which also shows the buttons. */
function filters(string $list, string $label, array $choices): string
{
    $html = "<div class=\"filtres\" role=\"group\" aria-label=\"$label\" data-liste=\"$list\" hidden>";
    foreach ($choices as $text => $selector) {
        $html .= '<button type="button" aria-pressed="' . ($selector === '*' ? 'true' : 'false') . '" value="' . e($selector) . '">' . e($text) . '</button>';
    }
    return $html . '</div>';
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

function view_gallery(array $g, array $photos, bool $preview = false): string
{
    $title = ($preview ? "<p class=\"message\">Aperçu : voici ce que voit votre client. <a href=\"/galerie/admin/{$g['id']}\">Revenir à la gestion</a></p>" : '');
    if (!$photos) {
        return $title . '<div class="haut"><h1>' . e($g['title']) . '</h1><p>Vos photos et vos vidéos arrivent bientôt. Revenez sur cette page dans quelque temps.</p></div>';
    }
    $films = count(array_filter(array_column($photos, 'type')));
    $stills = count($photos) - $films;
    $cover = cover_of($g, $photos);
    $title .= "<div class=\"couverture\"><img src=\"/galerie/{$g['slug']}/photo/{$cover['id']}/grande\" width=\"{$cover['width']}\" height=\"{$cover['height']}\" alt=\"\" fetchpriority=\"high\"><div><h1>" . e($g['title']) . '</h1><p class="total">'
        . implode(' et ', array_filter([$stills ? count_of($stills, 'photo', 'photos') : '', $films ? count_of($films, 'vidéo', 'vidéos') : ''])) . '</p>';
    $chosen = count(array_filter(array_column($photos, 'favourite')));
    $done = $g['finished'] ? '<div id="envoye" class="message" role="status"><p><strong>Votre sélection est enregistrée.</strong> ' . count_of($chosen, 'favori', 'favoris')
        . '. Il ne reste qu’à prévenir le studio.</p><a class="btn" target="_blank" rel="noopener noreferrer" href="https://wa.me/' . STUDIO_WHATSAPP . '?text='
        . rawurlencode("Bonjour, j’ai terminé ma sélection pour « {$g['title']} » : " . count_of($chosen, 'favori', 'favoris') . '.') . '">Prévenir sur WhatsApp</a></div>' : '';
    return $title . '<p>Téléchargez tout d’un coup, ou un fichier à la fois avec la flèche. Touchez le cœur de vos préférées : votre choix s’enregistre tout seul.</p>'
        . "<div class=\"actions\"><a class=\"btn\" href=\"/galerie/{$g['slug']}/tout.zip\" download>Tout télécharger (ZIP, " . size_of(array_sum(array_column($photos, 'bytes'))) . ')</a><a class="btn line" href="#favoris">Voir et choisir</a></div></div></div>'
        . "<form method=\"post\" action=\"/galerie/{$g['slug']}/favori\" id=\"favoris\">" . csrf()
        . filters('#favoris .photos > li', 'Afficher', ['Tout' => '*'] + ($stills && $films ? ['Photos' => '[data-type=photo]', 'Vidéos' => '[data-type=video]'] : []) + ['Mes favoris' => ':has(.coeur[aria-pressed=true])'])
        . grid($photos, $g['slug'], fn ($p) => download("/galerie/{$g['slug']}/photo/{$p['id']}/original", "Télécharger {$p['name']}, " . size_of($p['bytes'])) . heart((bool) $p['favourite'], "name=\"photo\" value=\"{$p['id']}:" . ($p['favourite'] ? 0 : 1) . '" aria-label="Favori : ' . e($p['name']) . '"' . ($preview ? ' disabled' : '')))
        . '<p class="rien" role="status" data-rien="#favoris .photos > li" hidden>Pas encore de favori. Touchez le cœur d’une photo pour la garder ici.</p></form>'
        . "<div class=\"barre\"><p id=\"compte\" aria-live=\"polite\">" . count_of($chosen, 'favori', 'favoris') . '</p><a class="btn" href="#fin">Envoyer ma sélection</a></div>'
        . '<section id="fin"><div><h2>Votre choix est fait ?</h2><p>Envoyez-le au studio pour lancer les retouches. Vous pourrez encore le changer ensuite.</p>' . $done . '</div>'
        . "<form method=\"post\" action=\"/galerie/{$g['slug']}/terminer\">" . csrf()
        . '<div class="champ"><label for="note">Un mot pour le studio (facultatif)</label><textarea id="note" name="note" rows="4" maxlength="2000">' . e($g['note']) . '</textarea></div>'
        . '<button class="btn"' . ($preview ? ' disabled' : '') . '>J’ai terminé ma sélection</button></form></section>'
        . '<dialog id="vue" aria-label="Vue agrandie"><figure><img alt=""><video controls playsinline hidden></video><figcaption></figcaption></figure>'
        . '<button class="fermer" aria-label="Fermer">' . icon('M18 6 6 18M6 6l12 12') . '</button>'
        . '<div class="fleches"><button class="avant" aria-label="Précédente">' . icon('m15 18-6-6 6-6') . '</button>' . download('', 'Télécharger') . heart(false, 'aria-label="Favori"' . ($preview ? ' disabled' : ''))
        . '<button class="apres" autofocus aria-label="Suivante">' . icon('m9 18 6-6-6-6') . '</button></div></dialog>';
}

function icon(string $path): string
{
    return "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"$path\"/></svg>";
}

/** Where a client stands: [word used by the styles and the filters, text]. */
function state_of(array $g, int $files, int $favourites): array
{
    return match (true) {
        !$files => ['vide', 'Sans fichier'],
        (bool) $g['finished'] => ['termine', 'Sélection terminée'],
        $favourites > 0 => ['encours', 'Choix en cours'],
        default => ['attente', 'En attente du choix'],
    };
}

function view_admin(array $galleries): string
{
    $new = '<a class="btn" href="/galerie/admin/nouveau">Nouveau client</a>';
    if (!$galleries) {
        return '<div class="tete"><h1>Clients</h1></div><div class="vide"><h2>Votre premier client</h2><p>Créez son espace, ajoutez ses photos et ses vidéos, puis envoyez-lui le lien sur WhatsApp.</p>' . $new . '</div>';
    }
    $rows = '';
    $done = 0;
    foreach ($galleries as $g) {
        [$state, $text] = state_of($g, $g['photos'], $g['favourites']);
        $done += $state === 'termine';
        $rows .= "<tr data-etat=\"$state\"><td>" . ($g['picture'] ? "<img src=\"/galerie/{$g['slug']}/photo/{$g['picture']}/petite\" width=\"64\" height=\"64\" alt=\"\" loading=\"lazy\">" : '<span class="sans"></span>')
            . "</td><th scope=\"row\"><a href=\"/galerie/admin/{$g['id']}\">" . e($g['title']) . '</a><span>' . e($g['slug']) . "</span></th><td><span class=\"etat $state\">$text</span></td>"
            . "<td>{$g['photos']}</td><td>{$g['favourites']}</td><td>" . ($g['photos'] ? size_of($g['bytes']) : '0') . '</td><td>' . date('d/m/Y', $g['created']) . '</td></tr>';
    }
    return '<div class="tete"><div><h1>Clients</h1><p>' . count_of(count($galleries), 'client', 'clients') . ', ' . count_of(array_sum(array_column($galleries, 'photos')), 'fichier', 'fichiers') . ', ' . size_of(array_sum(array_column($galleries, 'bytes'))) . ' utilisés.'
        . ($done ? ' <strong>' . count_of($done, 'sélection terminée', 'sélections terminées') . '.</strong>' : '') . "</p></div>$new</div>"
        . '<div class="outils"><input type="search" id="recherche" aria-label="Chercher un client" placeholder="Chercher un client" data-liste=".clients tbody tr" hidden>'
        . filters('.clients tbody tr', 'Afficher les clients', ['Tous' => '*', 'Sélection terminée' => '[data-etat=termine]', 'En cours' => '[data-etat=encours],[data-etat=attente]', 'Sans fichier' => '[data-etat=vide]']) . '</div>'
        . '<table class="clients"><thead><tr><td></td><th scope="col">Client</th><th scope="col">État</th><th scope="col">Fichiers</th><th scope="col">Favoris</th><th scope="col">Taille</th><th scope="col">Créé le</th></tr></thead><tbody>' . $rows . '</tbody></table>'
        . '<p class="rien" role="status" data-rien=".clients tbody tr" hidden>Aucun client ne correspond.</p>';
}

function trail(string $here): string
{
    return '<nav class="fil" aria-label="Fil d’Ariane"><a href="/galerie/admin">Clients</a><span aria-current="page">' . e($here) . '</span></nav>';
}

function view_new_client(): string
{
    return trail('Nouveau client') . '<div class="tete"><div><h1>Nouveau client</h1><p>Seul le nom est obligatoire. Vous ajouterez les photos à l’étape suivante.</p></div></div><form class="fiche" method="post" action="/galerie/admin/creer">' . csrf()
        . field('Nom du client ou de l’événement', 'titre', 'required autofocus maxlength="80" autocomplete="off"', 'Le client le voit. Par exemple : Mariage de Salma et Yassine.')
        . field('Identifiant (facultatif)', 'identifiant', 'maxlength="40" autocomplete="off" autocapitalize="none" spellcheck="false"', 'Laissez vide pour le créer à partir du nom.')
        . field('Mot de passe (facultatif)', 'mot_de_passe', 'minlength="8" maxlength="72" autocomplete="off" autocapitalize="none" spellcheck="false"', 'Au moins 8 caractères. Laissez vide pour en créer un.')
        . '<div class="actions"><button class="btn">Créer l’espace client</button><a class="btn line" href="/galerie/admin">Annuler</a></div></form>';
}

function view_admin_gallery(array $g, array $photos, ?string $password): string
{
    $url = SITE_URL . "/galerie/{$g['slug']}";
    $post = fn (string $action, string $attributes = '') => "<form method=\"post\" action=\"/galerie/admin/{$g['id']}/$action\" $attributes>" . csrf();
    $message = "Bonjour, vos photos et vidéos « {$g['title']} » sont prêtes.\n\nVotre espace client : $url\nIdentifiant : {$g['slug']}\n" . ($password ? "Mot de passe : $password\n" : '') . "\nVous pouvez les regarder, les télécharger une par une ou toutes ensemble, et choisir vos préférées.";
    $chosen = array_column(array_filter($photos, fn ($p) => $p['favourite']), 'name');
    $cover = cover_of($g, $photos)['id'] ?? 0;
    [$state, $text] = state_of($g, count($photos), count($chosen));
    $copy = fn (string $id, string $what) => "<button type=\"button\" class=\"copier\" data-copie=\"$id\" aria-label=\"Copier $what\">Copier</button>";

    $title = trail($g['title']) . '<div class="tete"><div><h1>' . e($g['title']) . "</h1><p><span class=\"etat $state\">$text</span> "
        . ($photos ? count_of(count($photos), 'fichier', 'fichiers') . ', ' . size_of(array_sum(array_column($photos, 'bytes'))) . '. ' : '') . 'Créé le ' . date('d/m/Y', $g['created']) . '.</p></div>'
        . "<div class=\"actions\"><a class=\"btn line\" href=\"/galerie/{$g['slug']}\">Voir comme le client</a><a class=\"btn line aux-fichiers\" href=\"#photos\">Aller aux fichiers</a></div></div>";
    $side = '<div class="cote"><section aria-labelledby="h-envoi"><h2 id="h-envoi">Accès du client</h2>'
        . '<dl><dt>Lien</dt><dd><span id="lien">' . str_replace('/', '/<wbr>', e($url)) . '</span>' . $copy('lien', 'le lien') . '</dd><dt>Identifiant</dt><dd><span id="login">' . e($g['slug']) . '</span>' . $copy('login', 'l’identifiant') . '</dd><dt>Mot de passe</dt><dd>'
        . ($password ? '<span id="passe">' . e($password) . '</span>' . $copy('passe', 'le mot de passe') : 'Déjà donné au client. Il n’est pas affiché : changez-le s’il est perdu.') . '</dd></dl>'
        . ($password ? '<p class="aide">Le mot de passe reste visible jusqu’à votre déconnexion. Envoyez-le maintenant.</p>' : '')
        . '<div class="actions"><a class="btn" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=' . rawurlencode($message) . '">Envoyer par WhatsApp</a><button type="button" class="btn line" data-copie="message">Copier le message</button></div>'
        . '<details><summary>Lire le message</summary><div class="champ"><label for="message">Message prêt à envoyer</label><textarea id="message" rows="10" readonly>' . e($message) . '</textarea></div></details>'
        . '<details><summary>Changer le mot de passe</summary>' . $post('mot-de-passe')
        . field('Nouveau mot de passe', 'mot_de_passe', 'minlength="8" maxlength="72" autocomplete="off" autocapitalize="none" spellcheck="false"', 'Laissez vide pour en créer un. L’ancien cesse de marcher, même pour les personnes déjà entrées.')
        . '<button class="btn">Changer</button></form></details></section>'
        . '<section aria-labelledby="h-choix"><h2 id="h-choix">Choix du client</h2><p>' . ($g['finished'] ? '<strong>Terminé le ' . date('d/m/Y', $g['finished']) . '.</strong> ' : 'Pas encore terminé. ')
        . count_of(count($chosen), 'favori', 'favoris') . ' sur ' . count($photos) . '.</p>'
        . ($g['note'] !== '' ? '<p>Son mot :</p><blockquote>' . nl2br(e($g['note'])) . '</blockquote>' : '')
        . ($chosen ? '<div class="champ"><label for="choix">Fichiers à retoucher</label><textarea id="choix" rows="' . min(8, max(3, count($chosen))) . '" readonly>' . e(implode("\n", $chosen)) . '</textarea></div><button type="button" class="btn line" data-copie="choix">Copier la liste</button>' : '')
        . '</section>'
        . '<section aria-labelledby="h-reglages"><h2 id="h-reglages">Réglages</h2>' . $post('renommer') . field('Nom affiché', 'titre', 'required maxlength="80" autocomplete="off" value="' . e($g['title']) . '"') . '<button class="btn line">Enregistrer le nom</button></form>'
        . '<details><summary>Supprimer ce client</summary><p>Son accès, ' . count_of(count($photos), 'fichier', 'fichiers') . ' et son choix seront effacés. On ne peut pas revenir en arrière.</p>'
        . $post('supprimer') . '<button class="danger">Oui, supprimer ce client</button></form></details></section></div>';
    $list = '<section id="photos" aria-labelledby="h-photos"><h2 id="h-photos">Photos et vidéos</h2>'
        . $post('photo', 'enctype="multipart/form-data" id="envoi" data-max="' . MAX_BYTES . '" data-max-video="' . MAX_VIDEO . '"')
        . '<div class="depot">' . icon('M12 3v12m5-7-5-5-5 5m14 7v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4') . '<label for="photo">Ajouter des photos et des vidéos</label><input type="file" id="photo" name="photo" multiple required accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm,.mov,.m4v" aria-describedby="photo-aide"><p class="aide" id="photo-aide">Glissez-les ici ou choisissez-les. Photos JPEG, PNG ou WebP jusqu’à 60 Mo, vidéos MP4, MOV ou WebM jusqu’à 4 Go. Gardez la page ouverte pendant l’envoi.</p>'
        . '<button class="btn">Envoyer</button></div><div id="avance" hidden><progress value="0" aria-label="Envoi des fichiers"></progress><p role="status"></p><ul></ul><a class="btn" href="" hidden>Voir les fichiers envoyés</a></div></form>';
    if ($photos) {
        $list .= filters('#photos .photos > li', 'Afficher les fichiers', ['Tous' => '*', 'Favoris du client' => ':has(.favori)'])
            . grid($photos, $g['slug'], fn ($p) => '<div class="sous"><span>' . ($p['favourite'] ? '<strong class="favori">Favori</strong>, ' : '') . ($p['id'] === $cover ? '<strong>Couverture</strong>, ' : '') . e($p['name']) . '</span><details><summary aria-label="Modifier ' . e($p['name']) . '">Modifier</summary>'
            . ($p['id'] === $cover ? '' : $post('couverture') . "<input type=\"hidden\" name=\"photo\" value=\"{$p['id']}\"><button class=\"lien\">Mettre en couverture</button></form>")
            . $post('supprimer-photo') . "<input type=\"hidden\" name=\"photo\" value=\"{$p['id']}\"><button class=\"lien rouge\">Supprimer ce fichier</button></form></details></div>")
            . '<p class="rien" role="status" data-rien="#photos .photos > li" hidden>Le client n’a pas encore choisi de favori.</p>';
    }
    $list .= '</section>';
    // An empty gallery starts with its photos: there is nothing to send yet.
    return $title . '<div class="gestion">' . ($photos ? $side . $list : $list . $side) . '</div>';
}
