// Checks the private galleries (public/galerie) end to end with PHP's own server and a throwaway private folder.
//   node tests/galerie.check.mjs           needs PHP 8.2+ with gd, exif and pdo_sqlite
import assert from "node:assert/strict";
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

step("the owner creates galleries", async () => {
  for (const [g, titre, mot_de_passe] of [[a, "Été à Fès <b>& Salma</b>", ""], [b, "Baptême", "autre-passe"]]) {
    await owner.open("/galerie/admin");
    g.admin = (await owner.post("/galerie/admin/creer", { titre, mot_de_passe })).to;
    const page = (await owner.open(g.admin)).text;
    g.path = page.match(/\/galerie\/([a-z0-9-]+)<\/dd>/)[0].replace("</dd>", "");
    g.pass = page.match(/id="passe">([^<]+)/)[1];
    assert.ok(!page.includes("<b>&"), "title escaped");
  }
  assert.match(a.path, /^\/galerie\/ete-a-fes-b-salma-b-[0-9a-f]{5}$/);
  assert.match(a.pass, /^[a-z2-9]{4}-[a-z2-9]{4}$/);
  assert.equal(b.pass, "autre-passe");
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
  const strip = (r) => r.text.replaceAll(a.path, "X").replaceAll("/galerie/inconnue", "X").replace(/value="\w{64}"/g, "").replace(/nonce="[^"]+"/g, "");
  const wrong = await client.post(a.path, { mot_de_passe: "faux" });
  const unknown = await client.post("/galerie/inconnue", { mot_de_passe: "faux" });
  assert.equal(wrong.status, 401);
  assert.equal(unknown.status, 401);
  assert.equal(strip(wrong), strip(unknown));
  assert.equal((await client.post(a.path, { mot_de_passe: a.pass })).to, a.path);
  assert.match((await client.open(a.path)).text, /Salma/);
  assert.equal((await client.open(`${a.path}/photo/${a.photos[0]}/petite`)).status, 200);
});

step("a client stays in their own gallery", async () => {
  for (const path of [
    `${b.path}/photo/${b.photos[0]}/grande`,
    `${a.path}/photo/${b.photos[0]}/grande`,
    `${a.path}/photo/${a.photos[0]}/original`,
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
  for (const path of ["/creer", "/1/photo", "/1/supprimer", "/1/mot-de-passe"]) assert.equal((await client.post(`/galerie/admin${path}`, { titre: "x" }, json)).status, 401, path);
  assert.match((await client.open(b.path)).text, /Mot de passe/);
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

step("a new password closes the open sessions", async () => {
  await owner.open(a.admin);
  await owner.post(`${a.admin}/mot-de-passe`, { mot_de_passe: "nouveau-passe" });
  assert.match((await client.open(a.path)).text, /Mot de passe/);
  assert.equal((await client.open(`${a.path}/photo/${a.photos[0]}/petite`)).status, 404);
  assert.equal((await client.post(a.path, { mot_de_passe: a.pass })).status, 401);
  assert.equal((await client.post(a.path, { mot_de_passe: "nouveau-passe" })).status, 303);
  await client.open(a.path);

  const thief = visitor();
  thief.setCookie(owner.cookie());
  assert.match((await thief.open("/galerie/admin")).text, /Nouvelle galerie/);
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
  assert.equal(readdirSync(join(priv, "photos", id)).length, 6);
  await owner.post(`${a.admin}/supprimer-photo`, { photo: b.photos[0] });
  assert.equal((await owner.open(`${b.path}/photo/${b.photos[0]}/petite`)).status, 200, "other gallery untouched");
  await owner.post(`${a.admin}/supprimer-photo`, { photo: a.photos[0] });
  assert.equal(readdirSync(join(priv, "photos", id)).length, 3);
  assert.equal((await client.open(`${a.path}/photo/${a.photos[0]}/petite`)).status, 404);
  assert.equal((await owner.post(`${a.admin}/supprimer`)).to, "/galerie/admin");
  assert.ok(!existsSync(join(priv, "photos", id)));
  assert.match((await client.open(a.path)).text, /Mot de passe/);
  assert.equal((await client.open(`${a.path}/photo/${a.photos[1]}/petite`)).status, 404);
  assert.match((await owner.open("/galerie/admin")).text, /Baptême/);
});

step("too many wrong passwords: even the right one waits", async () => {
  resetAttempts();
  await other.open(b.path);
  const answers = await Promise.all(Array.from({ length: 30 }, (_, i) => other.post(b.path, { mot_de_passe: `essai${i}` })));
  const count = (status) => answers.filter((r) => r.status === status).length;
  assert.equal(count(401), 20);
  assert.equal(count(429), 10);
  const late = await other.post(b.path, { mot_de_passe: b.pass });
  assert.equal(late.status, 429);
  assert.ok(Number(late.headers.get("retry-after")) > 0);
  assert.equal((await visitor().open("/galerie/admin")).status, 200);
  // Forty from many addresses close one gallery for a while, and a gallery that does not exist just the same.
  resetAttempts();
  php(`$d = new PDO('sqlite:' . $argv[1] . '/galeries.sqlite'); foreach ([$argv[2], 'inconnue'] as $s) $d->prepare("INSERT INTO attempts VALUES (?, 40, ?)")->execute(["galerie:$s", time() + 900]);`, priv, b.path.split("/").pop());
  assert.equal((await other.post(b.path, { mot_de_passe: b.pass })).status, 429);
  assert.equal((await other.post("/galerie/inconnue", { mot_de_passe: "x" })).status, 429);
  resetAttempts();
  assert.equal((await other.post(b.path, { mot_de_passe: b.pass })).status, 303);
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
