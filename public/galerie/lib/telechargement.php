<?php
declare(strict_types=1);

/**
 * Sends files and pieces of text as one download that can be resumed, or sought in for a video.
 * Each part is [length, path] or [length, null, text].
 * shortcut: each download keeps one PHP process busy, hand the files to the web server if many clients download at once.
 */
function send_parts(array $parts, string $type, ?string $name, string $version): never
{
    $total = array_sum(array_column($parts, 0));
    [$from, $to] = [0, $total - 1];
    $etag = '"' . md5($version) . '"';
    header("ETag: $etag");
    header('Accept-Ranges: bytes');
    header("Content-Type: $type");
    header('X-Content-Type-Options: nosniff');
    header('Content-Disposition: ' . ($name === null ? 'inline' : "attachment; filename*=UTF-8''" . rawurlencode($name)));
    if (($_SERVER['HTTP_IF_RANGE'] ?? $etag) === $etag && preg_match('/^bytes=(\d{0,18})-(\d{0,18})$/D', $_SERVER['HTTP_RANGE'] ?? '', $m) && $m[1] . $m[2] !== '') {
        if ($m[1] === '') {
            $from = max(0, $total - (int) $m[2]);
        } else {
            $from = (int) $m[1];
            $to = $m[2] === '' ? $to : min($to, (int) $m[2]);
        }
        if ($from > $to) {
            http_response_code(416);
            header("Content-Range: bytes */$total");
            exit;
        }
        http_response_code(206);
        header("Content-Range: bytes $from-$to/$total");
    }
    header('Content-Length: ' . ($to - $from + 1));
    if ($_SERVER['REQUEST_METHOD'] === 'HEAD') {
        exit;
    }
    while (ob_get_level()) {
        ob_end_clean();
    }
    set_time_limit(0);
    $at = 0;
    foreach ($parts as $part) {
        $skip = max($from - $at, 0);
        $left = min($to + 1 - $at, $part[0]) - $skip;
        $at += $part[0];
        if ($left <= 0) {
            continue;
        }
        if ($part[1] === null) {
            echo substr($part[2], $skip, $left);
            continue;
        }
        $file = fopen($part[1], 'rb');
        fseek($file, $skip);
        while ($left > 0) {
            $piece = fread($file, min($left, 1 << 20));
            if ($piece === false || $piece === '') {
                // Stopping short makes the browser report a failed download instead of keeping a broken file.
                exit;
            }
            echo $piece;
            flush();
            $left -= strlen($piece);
        }
        fclose($file);
    }
    exit;
}

/** Every original of a gallery in one ZIP, written while it is sent: nothing is prepared on the disk. */
function send_zip(string $slug): never
{
    open_session(read_only: true);
    $gallery = is_slug($slug) ? find_gallery($slug) : null;
    if (!$gallery || !(is_admin() || is_client($gallery))) {
        header('Location: /galerie' . (is_slug($slug) ? "/$slug" : ''), true, 303);
        exit;
    }
    $photos = photos_of($gallery);
    if (!$photos) {
        stop(404, 'Cette galerie est encore vide.');
    }
    $parts = zip_parts($photos, $gallery['created'], fn ($p) => photo_path($gallery['id'], $p['file'], 'original'));
    send_parts($parts, 'application/zip', "{$gallery['slug']}.zip", 'zip-' . end($parts)[2]);
}

/** Photos and videos are already compressed, so they are stored as they are and the size is known from the start. */
function zip_parts(array $photos, int $date, callable $path): array
{
    $d = getdate($date);
    $stamp = pack('vv', $d['hours'] << 11 | $d['minutes'] << 5 | $d['seconds'] >> 1, $d['year'] - 1980 << 9 | $d['mon'] << 5 | $d['mday']);
    $max = 0xFFFFFFFF;
    $parts = [];
    $list = '';
    $at = 0;
    foreach ($photos as $p) {
        // 0x0800: the names are in UTF-8.
        $about = $stamp . pack('VVVv', $p['crc'], $p['bytes'], $p['bytes'], strlen($p['name']));
        $head = pack('Vvvv', 0x04034B50, 20, 0x0800, 0) . $about . pack('v', 0) . $p['name'];
        array_push($parts, [strlen($head), null, $head], [$p['bytes'], $path($p)]);
        // Beyond 4 GB a position goes in an extra field.
        $extra = $at >= $max ? pack('vvP', 1, 8, $at) : '';
        $list .= pack('Vvvvv', 0x02014B50, 0x0300 | 45, $extra ? 45 : 20, 0x0800, 0) . $about . pack('vvvvVV', strlen($extra), 0, 0, 0, 0100600 << 16, min($at, $max)) . $p['name'] . $extra;
        $at += strlen($head) + $p['bytes'];
    }
    [$n, $size] = [count($photos), strlen($list)];
    $end = '';
    if ($at >= $max || $n >= 0xFFFF) {
        $end = pack('VPvvVVPPPP', 0x06064B50, 44, 45, 45, 0, 0, $n, $n, $size, $at) . pack('VVPV', 0x07064B50, 0, $at + $size, 1);
    }
    $list .= $end . pack('VvvvvVVv', 0x06054B50, 0, 0, min($n, 0xFFFF), min($n, 0xFFFF), $size, min($at, $max), 0);
    $parts[] = [strlen($list), null, $list];
    return $parts;
}
