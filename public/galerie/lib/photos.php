<?php
declare(strict_types=1);

const MAX_BYTES = 60 * 1024 * 1024;
const MAX_PIXELS = 60_000_000;
const SIZES = ['grande' => 1600, 'petite' => 480];

function photo_path(int $gallery, string $file, string $size): string
{
    return private_dir() . "/photos/$gallery/$file-$size";
}

/** Keeps the original and makes the sizes shown to the client. Returns an error for the owner, or null. */
function add_photo(int $gallery, array $upload): ?string
{
    if (!is_int($upload['error'] ?? null)) {
        return 'Envoyez une photo à la fois.';
    }
    if (in_array($upload['error'], [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true) || $upload['size'] > MAX_BYTES) {
        return 'Trop lourde : 60 Mo au maximum.';
    }
    if ($upload['error'] === UPLOAD_ERR_NO_FILE) {
        return 'Choisissez au moins une photo.';
    }
    if ($upload['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($upload['tmp_name'])) {
        return 'L’envoi a été interrompu. Recommencez.';
    }
    $source = $upload['tmp_name'];
    // The content decides, never the name or the type announced by the browser.
    $info = @getimagesize($source);
    $read = [IMAGETYPE_JPEG => 'imagecreatefromjpeg', IMAGETYPE_PNG => 'imagecreatefrompng', IMAGETYPE_WEBP => 'imagecreatefromwebp'][$info[2] ?? 0] ?? null;
    if (!$read || $info[0] < 1 || $info[1] < 1) {
        return 'Ce fichier n’est pas une photo JPEG, PNG ou WebP.';
    }
    if ($info[0] * $info[1] > MAX_PIXELS) {
        return 'Trop grande : 60 millions de pixels au maximum.';
    }
    $name = clean_name($upload['name']);
    if (name_taken($gallery, $name)) {
        return NAME_TAKEN;
    }

    ini_set('memory_limit', '512M');
    set_time_limit(120);
    $image = @$read($source);
    if (!$image) {
        return 'Cette photo est abîmée, elle ne s’ouvre pas.';
    }
    $orientation = $info[2] === IMAGETYPE_JPEG && function_exists('exif_read_data') ? (@exif_read_data($source)['Orientation'] ?? 1) : 1;

    $file = bin2hex(random_bytes(16));
    is_dir(dirname(photo_path($gallery, $file, ''))) || @mkdir(dirname(photo_path($gallery, $file, '')), 0700);
    try {
        [$width, $height] = save_sizes($image, $orientation, $gallery, $file);
        if (!move_uploaded_file($source, photo_path($gallery, $file, 'original'))) {
            throw new RuntimeException('Photo not written, is the disk full?');
        }
        record_file($gallery, $file, $name, $width, $height);
    } catch (Throwable $e) {
        remove_files($gallery, $file);
        error_log((string) $e);
        return 'La photo n’a pas pu être enregistrée. Recommencez.';
    }
    return null;
}

const NAME_TAKEN = 'Un fichier de ce nom est déjà dans la galerie.';

/** A name that is safe on the client's own computer, whatever its system. */
function clean_name(string $name): string
{
    return mb_substr(ltrim(preg_replace('/[\p{C}\/\\\\:*?"<>|]/u', '', mb_scrub($name)), '. '), 0, 150) ?: 'fichier';
}

function name_taken(int $gallery, string $name): bool
{
    return (bool) run('SELECT 1 FROM photos WHERE gallery = ? AND name = ?', [$gallery, $name])->fetch();
}

/** Makes the sizes shown on the page. Returns the width and height of the picture, once turned. */
function save_sizes(GdImage $image, mixed $orientation, int $gallery, string $file): array
{
    foreach (SIZES as $size => $side) {
        $image = shrink($image, $side);
        if ($size === 'grande') {
            $image = turn($image, $orientation);
            $shape = [imagesx($image), imagesy($image)];
        }
        imageinterlace($image, true);
        if (!imagejpeg($image, photo_path($gallery, $file, $size), 82)) {
            throw new RuntimeException('Picture not written, is the disk full?');
        }
    }
    return $shape;
}

function record_file(int $gallery, string $file, string $name, int $width, int $height, string $type = '', ?string $original = null): void
{
    $original ??= photo_path($gallery, $file, 'original');
    run('INSERT INTO photos (gallery, file, name, width, height, type, bytes, crc) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [$gallery, $file, $name, $width, $height, $type, filesize($original), hexdec(hash_file('crc32b', $original))]);
}

/** New image on a white ground, at most $side wide and high. */
function shrink(GdImage $image, int $side): GdImage
{
    [$w, $h] = [imagesx($image), imagesy($image)];
    $scale = min(1, $side / max($w, $h));
    [$nw, $nh] = [max(1, (int) round($w * $scale)), max(1, (int) round($h * $scale))];
    $new = imagecreatetruecolor($nw, $nh);
    imagefill($new, 0, 0, 0xFFFFFF);
    imagecopyresampled($new, $image, 0, 0, 0, 0, $nw, $nh, $w, $h);
    return $new;
}

/** Applies the EXIF orientation, because the sizes we make carry no metadata. */
function turn(GdImage $image, mixed $orientation): GdImage
{
    $angle = [3 => 180, 4 => 180, 5 => 270, 6 => 270, 7 => 90, 8 => 90][(int) $orientation] ?? 0;
    $image = $angle ? imagerotate($image, $angle, 0) : $image;
    if (in_array((int) $orientation, [2, 4, 5, 7], true)) {
        imageflip($image, IMG_FLIP_HORIZONTAL);
    }
    return $image;
}

function remove_files(int $gallery, string $file): void
{
    foreach ([...array_keys(SIZES), 'original'] as $size) {
        @unlink(photo_path($gallery, $file, $size));
    }
}

/** Sends a file to the owner or to a client of that very gallery. Anything else gets the same 404. */
function send_photo(string $slug, string $id, string $size): never
{
    open_session(read_only: true);
    $gallery = is_slug($slug) ? find_gallery($slug) : null;
    $photo = $gallery && ctype_digit($id) && (is_admin() || is_client($gallery))
        ? run('SELECT * FROM photos WHERE id = ? AND gallery = ?', [$id, $gallery['id']])->fetch()
        : false;
    $known = $photo && (isset(SIZES[$size]) || $size === 'original' || ($size === 'video' && $photo['type'] !== ''));
    $path = $known ? photo_path($gallery['id'], $photo['file'], $size === 'video' ? 'original' : $size) : '';
    if (!$known || !is_file($path)) {
        stop(404, 'Cette page n’existe pas.');
    }
    // A file never changes under its number, so the client's own browser may keep it.
    header('Cache-Control: private, max-age=604800, immutable');
    [$type, $name] = match ($size) {
        'original' => ['application/octet-stream', $photo['name']],
        'video' => [$photo['type'], null],
        default => ['image/jpeg', null],
    };
    send_parts([[filesize($path), $path]], $type, $name, "$size-{$photo['file']}");
}
