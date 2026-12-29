// Checks the private galleries (public/galerie) end to end with PHP's own server and a throwaway private folder.
//   node tests/galerie.check.mjs           needs PHP 8.2+ with gd, exif and pdo_sqlite
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const temp = mkdtempSync(join(tmpdir(), "galerie-"));
const priv = join(temp, "prive");
const PORT = process.env.GALERIE_PORT ?? 3127;
const base = `http://127.0.0.1:${PORT}`;
// Several workers, so that requests sent together really run together.
const env = { ...process.env, PHOTO_CHIHAB_PRIVE: priv, PHP_CLI_SERVER_WORKERS: "6" };
const php = (code, ...args) => execFileSync("php", ["-r", code, "--", ...args], { env });
const server = spawn("php", ["-d", "upload_max_filesize=128M", "-d", "post_max_size=128M", "-S", `127.0.0.1:${PORT}`, "-t", join(root, "public"), join(root, "tests/galerie-router.php")], { env, stdio: "ignore", detached: true });

/** A visitor with their own cookies. */
function visitor() {
  let cookie = "";
  const go = async (path, body, headers = {}) => {
    const r = await fetch(base + path, { method: body ? "POST" : "GET", body, redirect: "manual", headers: { cookie, ...headers } });
    for (const c of r.headers.getSetCookie()) cookie = c.split(";")[0];
    const buffer = Buffer.from(await r.arrayBuffer());
    return { status: r.status, headers: r.headers, buffer, text: buffer.toString(), to: r.headers.get("location") };
  };
  let csrf = "";
  const open = async (path) => {
    const r = await go(path);
    csrf = r.text.match(/name="csrf" value="(\w+)"/)?.[1] ?? csrf;
    return r;
  };
  const post = (path, data = {}, headers = {}) => {
    const form = new FormData();
    for (const [k, v] of Object.entries({ csrf, ...data })) form.set(k, v);
    return go(path, form, headers);
  };
  return { open, post, cookie: () => cookie, setCookie: (c) => (cookie = c) };
}
const json = { accept: "application/json" };
/** What the login page sends. */
const enter = (v, path, mot_de_passe) => v.post("/galerie", { identifiant: path.split("/").pop(), mot_de_passe });

const steps = [];
const step = (name, run) => steps.push([name, run]);
const token = () => execFileSync("php", [join(root, "public/galerie/lib/jeton.php")], { env }).toString().trim().split("jeton=")[1];
const resetAttempts = () => php(`(new PDO('sqlite:' . $argv[1] . '/galeries.sqlite'))->exec('DELETE FROM attempts');`, priv);

const jpeg = php(`$i = imagecreatetruecolor(1800, 1200); imagefill($i, 0, 0, 0x97574E); imagefilledrectangle($i, 0, 0, 899, 1199, 0xF1DFD8); imagejpeg($i);`);
// The same photo as a phone writes it: turned by EXIF orientation 6, with a trace in its metadata.
const exif = Buffer.concat([
  Buffer.from("Exif\0\0MM\0*\0\0\0\x08\0\x02", "latin1"),
  Buffer.from([0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, 6, 0, 0, 0x01, 0x0f, 0, 2, 0, 0, 0, 11, 0, 0, 0, 38, 0, 0, 0, 0]),
  Buffer.from("SECRET-GPS\0", "latin1"),
]);
const turned = Buffer.concat([jpeg.subarray(0, 2), Buffer.from([0xff, 0xe1, 0, exif.length + 2]), exif, jpeg.subarray(2)]);
const file = (data, name = "IMG_1.jpg", type = "image/jpeg") => new File([data], name, { type });

const owner = visitor();
const client = visitor();
const other = visitor();
const PASS = "trois mots tranquilles";
const a = {};
const b = {};

step("pages are private: no cache, no index, strict policy", async () => {
  const r = await owner.open("/galerie");
  assert.equal(r.status, 200);
  assert.equal(r.headers.get("cache-control"), "no-store");
  assert.match(r.headers.get("x-robots-tag"), /noindex/);
  assert.match(r.headers.get("content-security-policy"), /default-src 'none'.*frame-ancestors 'none'/);
  assert.doesNotMatch(r.headers.get("content-security-policy"), /unsafe/);
  const cookie = r.headers.getSetCookie()[0];
  assert.match(cookie, /path=\/galerie/i);
  assert.match(cookie, /HttpOnly/i);
  assert.match(cookie, /SameSite=Lax/i);
  assert.equal(statSync(priv).mode & 0o777, 0o700);
});

step("nobody enters the studio before it is set up", async () => {
  await owner.open("/galerie/admin");
  assert.equal((await owner.post("/galerie/admin", { mot_de_passe: "" })).status, 401);
  assert.equal(statSync(join(priv, "galeries.sqlite")).mode & 0o777, 0o600);
  assert.equal((await owner.open("/galerie/admin/installer?jeton=faux")).status, 403);
  assert.equal((await owner.open("/galerie/admin/installer")).status, 403);
});

step("the set-up link works once", async () => {
  const jeton = token();
  assert.ok(!readFileSync(join(priv, "jeton.json"), "utf8").includes(jeton), "stored hashed");
  assert.equal((await owner.open(`/galerie/admin/installer?jeton=${jeton}`)).status, 200);
  assert.equal((await owner.post("/galerie/admin/installer", { jeton, mot_de_passe: "court", confirmation: "court" })).status, 422);
  assert.equal((await owner.post("/galerie/admin/installer", { jeton, mot_de_passe: PASS, confirmation: "autre" })).status, 422);
  assert.equal((await owner.post("/galerie/admin/installer", { jeton, mot_de_passe: PASS, confirmation: PASS })).to, "/galerie/admin");
  assert.ok(!existsSync(join(priv, "jeton.json")));
  assert.equal((await owner.open(`/galerie/admin/installer?jeton=${jeton}`)).status, 403);
  await owner.open("/galerie/admin");
  assert.equal((await owner.post("/galerie/admin/installer", { jeton, mot_de_passe: PASS, confirmation: PASS })).status, 403);
  const old = token();
  writeFileSync(join(priv, "jeton.json"), readFileSync(join(priv, "jeton.json"), "utf8").replace(/"until":\d+/, '"until":1'));
  assert.equal((await owner.open(`/galerie/admin/installer?jeton=${old}`)).status, 403, "expired");
});

step("the owner logs in, the session number changes", async () => {
  const v = visitor();
  await v.open("/galerie/admin");
  const before = v.cookie();
  assert.equal((await v.post("/galerie/admin", { mot_de_passe: "mauvais mot de passe" })).status, 401);
  assert.equal((await v.post("/galerie/admin", { mot_de_passe: PASS })).to, "/galerie/admin");
  assert.notEqual(v.cookie(), before);
  await v.open("/galerie/admin");
  const inside = v.cookie();
  await v.post("/galerie/admin/quitter");
  v.setCookie(inside);
  assert.match((await v.open("/galerie/admin")).text, /Réservé au photographe/, "old cookie dead after logging out");
});

step("forms without the right token are refused", async () => {
  await owner.open("/galerie/admin");
  assert.equal((await owner.post("/galerie/admin/creer", { csrf: "", titre: "Non" })).status, 403);
  assert.equal((await owner.post("/galerie/admin/creer", { csrf: "0".repeat(64), titre: "Non" })).status, 403);
  assert.doesNotMatch((await owner.open("/galerie/admin")).text, /Non<\/b>/);
});

step("a login page left open too long asks again instead of blocking", async () => {
  for (const [path, right] of [["/galerie", "x"], ["/galerie/admin", PASS]]) {
    const late = visitor();
    const refused = await late.post(path, { csrf: "0".repeat(64), identifiant: 'salma"><b>', mot_de_passe: right });
    assert.equal(refused.status, 403);
    assert.match(refused.text, /La page avait expiré.*autorisez les cookies/s);
    assert.ok(!refused.text.includes('"><b>') && !refused.text.includes("Se déconnecter"), "nobody is let in");
    const csrf = refused.text.match(/name="csrf" value="(\w+)"/)[1];
    assert.equal((await late.post(path, { csrf, identifiant: "inconnue", mot_de_passe: right })).status, path === "/galerie" ? 401 : 303, "the page shown works");
  }
  resetAttempts();
});

step("the owner creates galleries", async () => {
  for (const [g, titre, mot_de_passe] of [[a, "Été à Fès <b>& Salma</b>", ""], [b, "Baptême", "autre-passe"]]) {
    await owner.open("/galerie/admin");
    g.admin = (await owner.post("/galerie/admin/creer", { titre, mot_de_passe })).to;
    const page = (await owner.open(g.admin)).text;
    g.path = `/galerie/${page.match(/id="login">([^<]+)/)[1]}`;
    g.pass = page.match(/id="passe">([^<]+)/)[1];
    assert.ok(!page.includes("<b>&"), "title escaped");
  }
  assert.equal(a.path, "/galerie/ete-a-fes-b-salma-b");
  assert.match(a.pass, /^[a-z2-9]{4}-[a-z2-9]{4}$/);
  assert.equal(b.pass, "autre-passe");
});

step("logins: chosen or made from the name, never twice, never a reserved word", async () => {
  const create = async (data) => {
    await owner.open("/galerie/admin");
    const { to } = await owner.post("/galerie/admin/creer", { mot_de_passe: "", ...data });
    if (to === "/galerie/admin/nouveau") return null;
    const login = (await owner.open(to)).text.match(/id="login">([^<]+)/)[1];
    await owner.post(`${to}/supprimer`);
    return login;
  };
  assert.equal(await create({ titre: "Baptême" }), "bapteme-2");
  assert.equal(await create({ titre: "X", identifiant: "Salma & Yassine" }), "salma-yassine");
  assert.equal(await create({ titre: "X", identifiant: "bapteme" }), null, "taken");
  assert.equal(await create({ titre: "X", identifiant: "admin" }), null, "reserved");
  assert.equal(await create({ titre: "Admin" }), "admin-2");
  assert.equal(await create({ titre: "سلمى" }), "client");
  assert.equal(await create({ titre: "X", mot_de_passe: "court" }), null, "password too short");
});

step("photos: real images only, turned, without metadata", async () => {
  const send = (g, f) => owner.post(`${g.admin}/photo`, { photo: f }, json);
  assert.equal((await send(a, file(turned, "IMG_10.jpg"))).status, 200);
  assert.equal((await send(a, file(jpeg, "IMG_2.jpg"))).status, 200);
  assert.equal((await send(b, file(jpeg, "autre.jpg"))).status, 200);
  assert.equal((await send(a, file(jpeg, "IMG_2.jpg"))).status, 422, "same name twice");
  assert.equal((await send(a, file("<?php echo 1;", "x.jpg"))).status, 422);
  assert.equal((await send(a, file("GIF89a<?php echo 1;", "x.php.jpg"))).status, 422);
  assert.equal((await send(a, file("<svg onload=alert(1)>", "x.svg", "image/svg+xml"))).status, 422);
  assert.equal((await send(a, file(jpeg.subarray(0, 200), "coupee.jpg"))).status, 422);
  // A PNG header that announces 50000 x 50000 pixels.
  const bomb = Buffer.from("89504e470d0a1a0a0000000d494844520000c3500000c3500802000000", "hex");
  assert.match((await send(a, file(bomb, "bombe.png", "image/png"))).text, /Trop grande/);
  assert.equal((await owner.post(`${a.admin}/photo`, {}, json)).status, 422, "no file");

  const page = (await owner.open(a.admin)).text;
  a.photos = [...page.matchAll(/id="p(\d+)"/g)].map((m) => m[1]);
  assert.equal(a.photos.length, 2);
  assert.ok(page.indexOf("IMG_2.jpg") < page.indexOf("IMG_10.jpg"), "natural order");
  b.photos = [...(await owner.open(b.admin)).text.matchAll(/id="p(\d+)"/g)].map((m) => m[1]);
  const big = await owner.open(`${a.path}/photo/${a.photos[1]}/grande`);
  assert.equal(big.headers.get("content-type"), "image/jpeg");
  assert.match(big.headers.get("cache-control"), /^private/);
  assert.ok(!big.buffer.includes("SECRET"), "no metadata");
  writeFileSync(join(temp, "big.jpg"), big.buffer);
  // Orientation 6 turns the photo clockwise: its light left half ends on top.
  const seen = php(`[$w, $h] = getimagesize($argv[1]); $i = imagecreatefromjpeg($argv[1]); echo "$w $h ", (imagecolorat($i, 500, 100) >> 8 & 255) > 180 ? 'top' : 'bottom';`, join(temp, "big.jpg")).toString();
  assert.equal(seen, "1067 1600 top");
});

step("a client needs the right password, and learns nothing from the refusal", async () => {
  assert.equal((await client.open(`${a.path}/photo/${a.photos[0]}/grande`)).status, 404);
  const asked = (await client.open(a.path)).text;
  assert.ok(!asked.includes("Salma"), "title not shown");
  const strip = (r) => r.text.replaceAll(a.path.split("/").pop(), "X").replaceAll("inconnue", "X").replace(/value="\w{64}"/g, "").replace(/nonce="[^"]+"/g, "");
  const wrong = await enter(client, a.path, "faux");
  const unknown = await enter(client, "/galerie/inconnue", "faux");
  assert.equal(wrong.status, 401);
  assert.equal(unknown.status, 401);
  assert.equal(strip(wrong), strip(unknown));
  assert.equal((await enter(client, a.path, a.pass)).to, a.path);
  assert.match((await client.open(a.path)).text, /Salma/);
  assert.equal((await client.open(`${a.path}/photo/${a.photos[0]}/petite`)).status, 200);
});

step("the lens: whole on a login page, opening once inside, then out of the way", async () => {
  const phase = (r) => r.text.match(/class="obturateur"(?: data-phase="(\w+)")?/)[1];
  const guest = visitor();
  assert.equal(phase(await guest.open("/galerie")), "intro");
  assert.equal(phase(await enter(guest, b.path, "faux")), "opening", "the error is not kept waiting");
  assert.equal((await enter(guest, b.path, b.pass)).to, b.path);
  assert.equal(phase(await guest.open(b.path)), "opening");
  assert.equal(phase(await guest.open(b.path)), undefined);
  assert.match((await guest.open(b.path)).text, /Site créé par <svg[^>]+aria-label="Ashraf Chihab"/);
});

step("a client stays in their own gallery", async () => {
  for (const path of [
    `${b.path}/photo/${b.photos[0]}/grande`,
    `${a.path}/photo/${b.photos[0]}/grande`,
    `${b.path}/photo/${b.photos[0]}/original`,
    `${a.path}/photo/${b.photos[0]}/original`,
    `${a.path}/photo/${a.photos[0]}/video`,
    `${a.path}/photo/${a.photos[0]}/partiel`,
    `${a.path}/photo/..%2f..%2fgaleries.sqlite/grande`,
    `${a.path}/photo/${a.photos[0]}/..%2f..%2f..%2fjeton.json`,
    `/galerie/..%2f..%2fphoto-chihab-private`,
    "/galerie/lib/socle.php",
    "/galerie/index.php",
    "/galerie/ressources/..%2flib%2fsocle.php",
  ]) {
    const r = await client.open(path);
    assert.equal(r.status, 404, path);
    assert.ok(!r.text.includes("<?php"), path);
  }
  assert.doesNotMatch((await client.open("/galerie/ressources/")).text, /OFL|Index of/);
  assert.equal((await client.post(`${b.path}/favori`, { photo: `${b.photos[0]}:1` }, json)).status, 401);
  assert.equal((await client.post(`${a.path}/favori`, { photo: `${b.photos[0]}:1` }, json)).status, 404);
  for (const path of ["/creer", "/1/photo", "/1/video", "/1/supprimer", "/1/mot-de-passe", "/1/renommer", "/1/couverture"]) assert.equal((await client.post(`/galerie/admin${path}`, { titre: "x" }, json)).status, 401, path);
  assert.match((await client.open(b.path)).text, /Mot de passe/);
});

step("the owner previews a gallery, renames it and chooses its cover", async () => {
  const preview = await owner.open(b.path);
  assert.match(preview.text, /Aperçu/);
  assert.doesNotMatch(preview.text, /Mot de passe/);
  assert.equal((await owner.post(`${b.path}/favori`, { photo: `${b.photos[0]}:1` }, json)).status, 401, "looking is not choosing");

  await owner.open(a.admin);
  await owner.post(`${a.admin}/renommer`, { titre: "Salma <i>& Yassine</i>" });
  const page = (await owner.open(a.admin)).text;
  assert.ok(page.includes("Salma &lt;i&gt;&amp; Yassine&lt;/i&gt;") && !page.includes("<i>&"));
  assert.ok(page.includes(`id="login">${a.path.split("/").pop()}<`), "same login");
  await owner.post(`${a.admin}/renommer`, { titre: "  " });
  assert.ok((await owner.open(a.admin)).text.includes("Salma &lt;i&gt;"), "an empty name changes nothing");

  const cover = () => php(`echo json_encode((new PDO('sqlite:' . $argv[1] . '/galeries.sqlite'))->query("SELECT cover FROM galleries WHERE slug = '" . $argv[2] . "'")->fetchColumn());`, priv, a.path.split("/").pop()).toString();
  await owner.post(`${a.admin}/couverture`, { photo: a.photos[0] });
  assert.equal(cover(), String(a.photos[0]));
  assert.equal((await client.open(a.path)).status, 200);
  await owner.post(`${a.admin}/couverture`, { photo: b.photos[0] });
  assert.equal(cover(), "null", "never a photo of another gallery");
  await owner.post(`${a.admin}/couverture`, { photo: a.photos[0] });
});

step("favourites, note and selection reach the owner", async () => {
  await client.open(a.path);
  const choose = (value) => client.post(`${a.path}/favori`, { photo: value }, json);
  assert.deepEqual(JSON.parse((await choose(`${a.photos[1]}:1`)).text), { count: 1 });
  assert.deepEqual(JSON.parse((await choose(`${a.photos[1]}:1`)).text), { count: 1 });
  assert.equal((await choose("1 OR 1=1:1")).status, 400);
  assert.equal((await client.post(`${a.path}/favori`, { csrf: "x", photo: `${a.photos[0]}:1` }, json)).status, 403);
  assert.match((await client.open(a.path)).text, new RegExp(`value="${a.photos[1]}:0"`), "still there after reloading");
  assert.equal((await client.post(`${a.path}/terminer`, { note: "Merci <script>alert(1)</script>" })).status, 303);
  assert.match((await client.open(a.path)).text, /sélection est enregistrée/);
  const page = (await owner.open(a.admin)).text;
  assert.match(page, /<textarea id="choix"[^>]*>IMG_10\.jpg<\/textarea>/);
  assert.match(page, /Merci &lt;script&gt;/);
  assert.match(page, /Terminé le/);
  await choose(`${a.photos[0]}:1`);
  assert.match((await owner.open(a.admin)).text, /Pas encore terminé/, "changed after sending");
});

const film = Buffer.concat([Buffer.from("0000001866747970" + "69736f6d00000200" + "69736f6d6d703431", "hex"), randomBytes(300_000)]);
const piece = (at, end, more = {}) =>
  owner.post(`${a.admin}/video`, { envoi: "ab".repeat(16), nom: "film: été?.mp4", position: at, total: film.length, morceau: file(film.subarray(at, end), "morceau"), ...more }, json).then((r) => ({ status: r.status, ...JSON.parse(r.text) }));

step("a video arrives in pieces, also when the connection drops", async () => {
  await owner.open(a.admin);
  assert.equal((await piece(0, 9, { morceau: file("<?php echo 1;", "x.mp4") })).status, 422, "not a video");
  assert.equal((await piece(0, 9, { envoi: "../../x" })).status, 422);
  assert.equal((await piece(0, 9, { total: 5e9 })).status, 422);
  assert.equal((await piece(0, 100_000)).recu, 100_000);
  assert.equal((await piece(0, 100_000)).recu, 100_000, "sent twice, kept once");
  assert.equal((await piece(200_000, 300_000)).recu, 100_000, "a gap is refused");
  assert.equal((await piece(100_000, 200_000)).recu, 200_000);
  const last = await Promise.all([piece(200_000, film.length), piece(200_000, film.length)]);
  assert.deepEqual(last.map((r) => r.recu), [film.length, film.length], "last piece twice at once");
  assert.match((await piece(0, 100_000, { envoi: "cd".repeat(16) })).message, /déjà/);
  const page = (await owner.open(a.admin)).text;
  assert.equal(page.split("film été.mp4</span>").length, 2, "one video, safe name");
  a.film = page.match(/photo\/(\d+)\/video/)[1];
});

step("downloads: one file, a part of it, or everything in a ZIP", async () => {
  const get = (path, headers = {}, v = client) => fetch(base + path, { redirect: "manual", headers: { cookie: v.cookie(), ...headers } });
  const bytes = async (r) => Buffer.from(await r.arrayBuffer());
  const one = await get(`${a.path}/photo/${a.photos[0]}/original`);
  assert.equal(one.headers.get("content-disposition"), "attachment; filename*=UTF-8''IMG_2.jpg");
  assert.ok((await bytes(one)).equals(jpeg), "the untouched original");
  const video = `${a.path}/photo/${a.film}/video`;
  const part = await get(video, { range: "bytes=100-199" });
  assert.equal(part.status, 206);
  assert.equal(part.headers.get("content-type"), "video/mp4");
  assert.equal(part.headers.get("content-range"), `bytes 100-199/${film.length}`);
  assert.ok((await bytes(part)).equals(film.subarray(100, 200)));
  assert.ok((await bytes(await get(video, { range: "bytes=-50" }))).equals(film.subarray(-50)));
  assert.equal((await get(video, { range: `bytes=${film.length}-` })).status, 416);

  const zip = `${a.path}/tout.zip`;
  assert.equal((await get(zip, {}, visitor())).status, 303, "strangers are sent to the login");
  assert.equal((await get(`${b.path}/tout.zip`)).status, 303);
  const whole = await get(zip);
  const all = await bytes(whole);
  assert.equal(Number(whole.headers.get("content-length")), all.length);
  const rest = await get(zip, { range: "bytes=150000-", "if-range": whole.headers.get("etag") });
  assert.ok((await bytes(rest)).equals(all.subarray(150_000)), "resumed across files");
  assert.equal((await get(zip, { range: "bytes=5-", "if-range": '"old"' })).status, 200, "changed since: starts again");
  writeFileSync(join(temp, "tout.zip"), all);
  execFileSync("unzip", ["-tq", join(temp, "tout.zip")]);
  const inside = php(`$z = new ZipArchive; $z->open($argv[1], ZipArchive::CHECKCONS) === true || exit(1); for ($i = 0; $i < $z->numFiles; $i++) echo $z->getNameIndex($i), ':', md5($z->getFromIndex($i)), "\n";`, join(temp, "tout.zip")).toString();
  const md5 = (path) => php("echo md5_file($argv[1]);", path).toString();
  writeFileSync(join(temp, "film"), film);
  assert.ok(inside.includes(`film été.mp4:${md5(join(temp, "film"))}`));
  assert.equal(inside.trim().split("\n").length, 3);
});

step("a ZIP beyond 4 GB still gives the right positions", async () => {
  const out = php(`
    require $argv[1] . '/public/galerie/lib/telechargement.php';
    $f = fopen($argv[2] . '/gros', 'w'); ftruncate($f, 2200000000); fclose($f); file_put_contents($argv[2] . '/petit', 'fin');
    $crc = hexdec(hash_file('crc32b', $argv[2] . '/gros'));
    $photos = [['name' => 'a', 'file' => 'gros', 'bytes' => 2200000000, 'crc' => $crc], ['name' => 'b', 'file' => 'gros', 'bytes' => 2200000000, 'crc' => $crc], ['name' => 'c', 'file' => 'petit', 'bytes' => 3, 'crc' => crc32('fin')]];
    $z = fopen($argv[2] . '/gros.zip', 'w');
    foreach (zip_parts($photos, time(), fn ($p) => $argv[2] . '/' . $p['file']) as $p) {
      if ($p[1] === null) fwrite($z, $p[2]);
      elseif ($p[0] > 9) fseek($z, $p[0], SEEK_CUR);
      else fwrite($z, file_get_contents($p[1]));
    }
    fclose($z);
    $r = new ZipArchive; echo $r->open($argv[2] . '/gros.zip', ZipArchive::CHECKCONS), $r->numFiles, $r->getFromName('c');`, root, temp).toString();
  assert.equal(out, "13fin");
});

step("a new password closes the open sessions", async () => {
  await owner.open(a.admin);
  await owner.post(`${a.admin}/mot-de-passe`, { mot_de_passe: "nouveau-passe" });
  assert.match((await client.open(a.path)).text, /Mot de passe/);
  assert.equal((await client.open(`${a.path}/photo/${a.photos[0]}/petite`)).status, 404);
  assert.equal((await enter(client, a.path, a.pass)).status, 401);
  assert.equal((await enter(client, a.path, "nouveau-passe")).status, 303);
  await client.open(a.path);

  const thief = visitor();
  thief.setCookie(owner.cookie());
  assert.match((await thief.open("/galerie/admin")).text, /Nouveau client/);
  const jeton = token();
  const again = visitor();
  await again.open(`/galerie/admin/installer?jeton=${jeton}`);
  assert.equal((await again.post("/galerie/admin/installer", { jeton, mot_de_passe: `${PASS} 2`, confirmation: `${PASS} 2` })).status, 303);
  assert.match((await thief.open("/galerie/admin")).text, /Réservé au photographe/, "owner's old sessions closed");
  await owner.open("/galerie/admin");
  assert.equal((await owner.post("/galerie/admin", { mot_de_passe: PASS })).status, 401);
  assert.equal((await owner.post("/galerie/admin", { mot_de_passe: `${PASS} 2` })).status, 303);
});

step("deleting removes the photo, the files and the access", async () => {
  const id = a.admin.split("/").pop();
  await owner.open(a.admin);
  assert.equal(readdirSync(join(priv, "photos", id)).length, 9);
  await owner.post(`${a.admin}/supprimer-photo`, { photo: b.photos[0] });
  assert.equal((await owner.open(`${b.path}/photo/${b.photos[0]}/petite`)).status, 200, "other gallery untouched");
  await owner.post(`${a.admin}/supprimer-photo`, { photo: a.photos[0] });
  assert.equal(readdirSync(join(priv, "photos", id)).length, 6);
  assert.equal((await client.open(`${a.path}/photo/${a.photos[0]}/petite`)).status, 404);
  assert.equal((await client.open(a.path)).status, 200, "the cover is gone, the gallery still opens");
  assert.equal((await owner.open("/galerie/admin")).status, 200);
  assert.equal((await owner.post(`${a.admin}/supprimer`)).to, "/galerie/admin");
  assert.ok(!existsSync(join(priv, "photos", id)));
  assert.match((await client.open(a.path)).text, /Mot de passe/);
  assert.equal((await client.open(`${a.path}/photo/${a.photos[1]}/petite`)).status, 404);
  assert.match((await owner.open("/galerie/admin")).text, /Baptême/);
});

step("too many wrong passwords: even the right one waits", async () => {
  resetAttempts();
  await other.open(b.path);
  const answers = await Promise.all(Array.from({ length: 30 }, (_, i) => enter(other, b.path, `essai${i}`)));
  const count = (status) => answers.filter((r) => r.status === status).length;
  assert.equal(count(401), 20);
  assert.equal(count(429), 10);
  const late = await enter(other, b.path, b.pass);
  assert.equal(late.status, 429);
  assert.ok(Number(late.headers.get("retry-after")) > 0);
  assert.equal((await visitor().open("/galerie/admin")).status, 200);
  // Forty from many addresses close one gallery for a while, and a gallery that does not exist just the same.
  resetAttempts();
  php(`$d = new PDO('sqlite:' . $argv[1] . '/galeries.sqlite'); foreach ([$argv[2], 'inconnue'] as $s) $d->prepare("INSERT INTO attempts VALUES (?, 40, ?)")->execute(["galerie:$s", time() + 900]);`, priv, b.path.split("/").pop());
  assert.equal((await enter(other, b.path, b.pass)).status, 429);
  assert.equal((await enter(other, "/galerie/inconnue", "x")).status, 429);
  resetAttempts();
  assert.equal((await enter(other, b.path, b.pass)).status, 303);
});

step("a database from before covers is upgraded with everything in it, by many visitors at once", async () => {
  const read = () => php(`$d = new PDO('sqlite:' . $argv[1] . '/galeries.sqlite'); echo json_encode([$d->query('SELECT id, slug, title, password, version, note FROM galleries')->fetchAll(PDO::FETCH_NUM), $d->query('SELECT id, name, favourite, bytes, crc FROM photos')->fetchAll(PDO::FETCH_NUM)]);`, priv).toString();
  const before = read();
  php(`(new PDO('sqlite:' . $argv[1] . '/galeries.sqlite'))->exec('ALTER TABLE galleries DROP COLUMN cover; PRAGMA user_version = 2');`, priv);
  const answers = await Promise.all(Array.from({ length: 12 }, () => owner.open("/galerie/admin")));
  assert.ok(answers.every((r) => r.status === 200 && r.text.includes("Baptême")));
  assert.equal(read(), before);
  assert.equal(php(`echo (new PDO('sqlite:' . $argv[1] . '/galeries.sqlite'))->query('PRAGMA user_version')->fetchColumn();`, priv).toString(), "3");
});

step("a private folder inside the website is refused", async () => {
  assert.throws(() => execFileSync("php", [join(root, "public/galerie/lib/jeton.php")], { env: { ...env, PHOTO_CHIHAB_PRIVE: join(root, "public/prive") }, stdio: "pipe" }));
  assert.ok(!existsSync(join(root, "public/prive")));
});

step("no error was logged", async () => {
  const log = join(priv, "erreurs.log");
  assert.equal(existsSync(log) ? readFileSync(log, "utf8") : "", "");
});

let failed = false;
try {
  for (let i = 0; ; i++) {
    if (await fetch(`${base}/galerie/ressources/galerie.css`).then((r) => r.ok, () => false)) break;
    assert.ok(i < 50 && server.exitCode === null, "PHP did not start");
    await new Promise((r) => setTimeout(r, 100));
  }
  for (const [name, run] of steps) {
    await run();
    console.log(`ok  ${name}`);
  }
  console.log(`galerie: all ${steps.length} checks passed`);
} catch (error) {
  failed = true;
  console.error("FAILED", error);
  if (existsSync(join(priv, "erreurs.log"))) console.error(readFileSync(join(priv, "erreurs.log"), "utf8").slice(-3000));
} finally {
  // The whole group: PHP's workers outlive their parent.
  process.kill(-server.pid);
  rmSync(temp, { recursive: true, force: true });
}
process.exit(failed ? 1 : 0);
