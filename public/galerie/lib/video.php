<?php
declare(strict_types=1);

// Below 4 GB, the most one file of a plain ZIP can hold.
const MAX_VIDEO = 4_000_000_000;
// iPhones and cameras write .mov files: browsers play them when they are announced as MP4.
const VIDEO_TYPES = ['video/mp4' => 'video/mp4', 'video/x-m4v' => 'video/mp4', 'video/quicktime' => 'video/mp4', 'video/webm' => 'video/webm'];

/**
 * Receives a video piece by piece. Answers with the number of bytes held, so the page always knows what to send next,
 * also after a lost answer or a dropped connection.
 */
function add_video_piece(int $gallery, array $piece): array
{
    [$file, $name, $at, $total] = [posted('envoi'), clean_name(posted('nom')), (int) posted('position'), (int) posted('total')];
    if (!preg_match('/^[0-9a-f]{32}$/D', $file) || $at < 0 || $total < 1) {
        return ['message' => 'L’envoi a été interrompu. Recommencez.'];
    }
    if ($total > MAX_VIDEO) {
        return ['message' => 'Trop lourde : 4 Go au maximum par vidéo.'];
    }
    if (run('SELECT 1 FROM photos WHERE file = ? AND gallery = ?', [$file, $gallery])->fetch()) {
        return ['recu' => $total];
    }
    if (name_taken($gallery, $name)) {
        return ['message' => NAME_TAKEN];
    }
    if (($piece['error'] ?? null) !== UPLOAD_ERR_OK || !is_uploaded_file($piece['tmp_name'])) {
        return ['message' => 'L’envoi a été interrompu. Recommencez.'];
    }
    set_time_limit(0);
    $path = photo_path($gallery, $file, 'partiel');
    is_dir(dirname($path)) || @mkdir(dirname($path), 0700);
    if ($at === 0) {
        foreach (glob(dirname($path) . '/*-partiel') ?: [] as $old) {
            filemtime($old) < time() - 86400 && @unlink($old);
        }
        if (!video_type($piece['tmp_name'])) {
            return ['message' => 'Ce fichier n’est pas une vidéo MP4, MOV ou WebM.'];
        }
    }
    $out = fopen($path, 'cb');
    flock($out, LOCK_EX);
    $held = fstat($out)['size'];
    if ($held !== $at) {
        return ['recu' => $held];
    }
    fseek($out, $held);
    $in = fopen($piece['tmp_name'], 'rb');
    if ($held + $piece['size'] > $total || stream_copy_to_stream($in, $out) !== $piece['size'] || !fflush($out)) {
        ftruncate($out, $held);
        throw new RuntimeException('Video piece not written, is the disk full?');
    }
    $held += $piece['size'];
    if ($held < $total) {
        return ['recu' => $held];
    }
    // The lock is still held: a repeated last piece waits, then finds the video finished.
    try {
        $type = video_type($path);
        [$width, $height] = save_sizes(video_picture($_FILES['apercu'] ?? []), 1, $gallery, $file);
        // Recorded first: its checksum takes seconds, and a repeated piece must keep finding the file meanwhile.
        record_file($gallery, $file, $name, $width, $height, (string) $type, $path);
        rename($path, photo_path($gallery, $file, 'original')) || throw new RuntimeException('Video not moved.');
    } catch (Throwable $e) {
        @unlink($path);
        run('DELETE FROM photos WHERE file = ?', [$file]);
        remove_files($gallery, $file);
        throw $e;
    }
    return ['recu' => $total];
}

/** The content decides, never the name. */
function video_type(string $path): ?string
{
    return VIDEO_TYPES[(new finfo(FILEINFO_MIME_TYPE))->file($path)] ?? null;
}

/** The still made by the owner's browser, because the hosting cannot open videos. Without one, a plain ground. */
function video_picture(array $upload): GdImage
{
    $source = ($upload['error'] ?? null) === UPLOAD_ERR_OK && is_uploaded_file($upload['tmp_name']) ? $upload['tmp_name'] : null;
    $info = $source ? @getimagesize($source) : false;
    $image = $info && $info[2] === IMAGETYPE_JPEG && $info[0] * $info[1] <= MAX_PIXELS ? @imagecreatefromjpeg($source) : false;
    if (!$image) {
        $image = imagecreatetruecolor(1280, 720);
        imagefill($image, 0, 0, 0x47352F);
    }
    return $image;
}
