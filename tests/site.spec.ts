import { expect, test as base, type Page } from "@playwright/test";

const SITE = "https://photo-chihab.ashrafchihab.com";
const FRENCH = ["/", "/services", "/portfolio", "/pricing", "/about", "/blog", "/contact"];
const CITY = "/photographe-mariage-marrakech";
const inLang = (lang: string, path: string) => (lang === "fr" ? path : `/${lang}${path === "/" ? "" : path}`);
// Opened in a browser: every French and Arabic page (Arabic reads right to left), a sample in English, one city page each.
const PAGES = [...FRENCH, CITY, ...[...FRENCH, CITY].map((p) => inLang("ar", p)), "/en", "/en/contact", `/en${CITY}`];

// Every test fails on a console error, a script error or a missing file, and never reaches WhatsApp.
const test = base.extend<{ page: Page }>({
  page: async ({ page, baseURL }, run) => {
    const problems: string[] = [];
    page.on("console", (m) => m.type() === "error" && problems.push(`console: ${m.text()}`));
    page.on("pageerror", (e) => problems.push(`script: ${e.message}`));
    page.on("response", (r) => r.status() >= 400 && r.url().startsWith(baseURL!) && problems.push(`${r.status()} ${r.url()}`));
    await page.route(/wa\.me|whatsapp\.com/, (route) => route.abort());
    await run(page);
    expect(problems).toEqual([]);
  },
});

const lens = (page: Page) => page.locator(".obturateur");
const lensGone = (page: Page) => expect(lens(page)).toHaveCount(0, { timeout: 8000 });

for (const path of PAGES) {
  test(`page ${path}`, async ({ page }) => {
    expect((await page.goto(path))!.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", SITE + (path === "/" ? "" : path));

    // Scroll to the bottom so that lazy photos load.
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += innerHeight / 2) {
        scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 60));
      }
    });
    const broken = () =>
      page.locator("main img").evaluateAll((imgs) =>
        (imgs as HTMLImageElement[]).filter((i) => i.checkVisibility() && !(i.complete && i.naturalWidth)).map((i) => i.currentSrc || i.src),
      );
    await expect.poll(broken).toEqual([]);

    // Whatever the scroll animations hid comes back once on screen (a slow machine can scroll past an element between two frames).
    await expect
      .poll(() =>
        page.evaluate(() => {
          const hidden = document.querySelectorAll(".attend");
          hidden[0]?.scrollIntoView({ block: "center" });
          return hidden.length;
        }),
      )
      .toBe(0);
    const fonts = await page.evaluate(async () => {
      await document.fonts.ready;
      return [...document.fonts].filter((f) => f.status === "loaded").length;
    });
    expect(fonts).toBeGreaterThan(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
}

test("addresses, errors and cache", async ({ request }) => {
  const get = async (path: string) => {
    const r = await request.get(path, { maxRedirects: 0 });
    return { status: r.status(), to: r.headers().location?.replace(/^https?:\/\/[^/]+/, ""), cache: r.headers()["cache-control"], text: await r.text() };
  };
  expect(await get("/services/")).toMatchObject({ status: 301, to: "/services" });
  expect(await get("/services.html")).toMatchObject({ status: 301, to: "/services" });
  expect((await get("/services")).cache).toBe("no-cache");
  expect((await get("/images/")).status).toBeGreaterThanOrEqual(403);
  expect((await get("/.htaccess")).status).toBeGreaterThanOrEqual(403);

  const missing = await get("/cette-page-n-existe-pas");
  expect(missing.status).toBe(404);
  expect(missing.text).toContain("Revenir à l’accueil");

  const script = (await get("/")).text.match(/\/_next\/static\/[^"]+\.js/)![0];
  expect((await get(script)).cache).toContain("immutable");
});

test("every page exists in every language and names its translations", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  expect(urls).toHaveLength((17 + 4) * 3);
  const titles = new Set<string>();
  for (const url of urls) {
    const r = await request.get(url.replace(SITE, "") || "/");
    expect(r.status(), url).toBe(200);
    const html = await r.text();
    const lang = url.match(/\/(ar|en)(\/|$)/)?.[1] ?? "fr";
    expect(html, url).toMatch(new RegExp(`<html lang="${lang === "fr" ? "fr-MA" : lang}" dir="${lang === "ar" ? "rtl" : "ltr"}"`));
    expect(html, url).toContain(`rel="canonical" href="${url}"`);
    const path = url.replace(SITE, "").replace(/^\/(ar|en)(?=\/|$)/, "") || "/";
    for (const other of ["fr", "ar", "en"])
      expect(html, url).toContain(`hrefLang="${other}" href="${SITE}${inLang(other, path).replace(/^\/$/, "")}"`);
    expect(html.match(/<h1/g), url).toHaveLength(1);
    titles.add(html.match(/<title>([^<]+)/)![1]);
  }
  expect(titles.size).toBe(urls.length);
});

// The local Apache has no PHP (tests/galerie.check.mjs covers the program): this checks the hosting.
test("private galleries answer, and hide their files", async ({ request }) => {
  test.skip(!process.env.BASE_URL, "needs the hosting's PHP");
  const door = await request.get("/galerie");
  expect(door.status()).toBe(200);
  expect(door.headers()["x-robots-tag"]).toContain("noindex");
  expect(await door.text()).toContain("Espace <em>client</em>");
  expect((await request.get("/galerie/admin")).status()).toBe(200);
  for (const file of ["lib/socle.php", "lib/jeton.php"]) expect((await request.get(`/galerie/${file}`)).status()).toBe(404);
});

test("language switch keeps the page", async ({ page, isMobile }) => {
  await page.goto("/services");
  await lensGone(page);
  for (const [name, path] of [["العربية", "/ar/services"], ["English", "/en/services"], ["Français", "/services"]]) {
    if (isMobile) await page.locator(".menu").click();
    await page.locator("#nav").getByRole("link", { name }).click();
    await page.waitForURL((url) => url.pathname === path);
    await lensGone(page);
  }
});

test("WhatsApp button: always visible, with a message for the page", async ({ page }) => {
  await page.goto("/");
  await lensGone(page);
  const button = page.locator(".wa");
  await expect(button).toBeInViewport({ ratio: 1 });
  // It leaves the hero buttons free.
  const box = (await button.boundingBox())!;
  for (const other of await page.locator(".hero .btn, .commandes button").all()) {
    const b = (await other.boundingBox())!;
    expect(b.y + b.height <= box.y || b.y >= box.y + box.height || b.x + b.width <= box.x || b.x >= box.x + box.width).toBe(true);
  }
  const message = async () => decodeURIComponent((await button.getAttribute("href"))!);
  expect(await message()).toContain("https://wa.me/212661668831?text=Bonjour");
  await page.goto(CITY);
  expect(await message()).toContain("mariage à Marrakech");
  await page.goto(`/ar${CITY}`);
  expect(await message()).toContain("مراكش");
  await page.goto("/contact");
  await lensGone(page);
  await page.locator("#name").focus();
  await expect(button).toBeHidden();
});

test("intro opens, then the lens carries the visitor to the next page", async ({ page, isMobile }) => {
  await page.goto("/");
  await lensGone(page);
  if (isMobile) await page.getByRole("button", { name: "Menu" }).click();
  await page.locator("#nav").getByRole("link", { name: "Portfolio" }).click();
  await expect(lens(page)).toHaveCount(1);
  await expect(page).toHaveURL(/\/portfolio$/);
  await lensGone(page);
  await expect(page.locator("h1")).toBeInViewport();
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
});

for (const path of [...FRENCH.slice(1), CITY, "/ar/services", "/en/about"]) {
  test(`${path} still moves once the lens has opened`, async ({ page }) => {
    // The page notes it itself: the lens is out of the way once "rouvrir" ends or it is removed. Looking from outside can come after the motion on a busy machine.
    await page.addInitScript(() => {
      let open = false;
      document.addEventListener("animationend", (e) => {
        if (e.animationName === "rouvrir") open = true;
        else if ((open || !document.querySelector(".obturateur")) && (e.target as Element).closest("main")) document.documentElement.dataset.moved = e.animationName;
      });
    });
    await page.goto(path);
    await expect(page.locator("html")).toHaveAttribute("data-moved", /./, { timeout: 12000 });
  });
}

test("mobile menu: a short panel, closed by touching the page", async ({ page, isMobile }) => {
  test.skip(!isMobile, "phones and tablets");
  await page.goto("/services");
  await lensGone(page);
  const nav = page.locator("#nav");
  await page.locator(".menu").click();
  await expect(nav.getByRole("link", { name: "Portfolio" })).toBeInViewport({ ratio: 1 });
  for (const button of await nav.locator(".btn").all()) await expect(button).toBeInViewport({ ratio: 1 });
  // Clicks for real: fails if the dimmed layer covers the menu.
  await nav.getByRole("link", { name: "Services" }).click({ trial: true });
  const height = page.viewportSize()!.height;
  expect((await nav.boundingBox())!.height).toBeLessThan(height / 2);
  // In the end nothing stays blurred or hidden, and the lens of the logo is wide open.
  await expect.poll(() => nav.locator("ul > li").evaluateAll((all) => all.every((li) => getComputedStyle(li).filter === "none" && getComputedStyle(li).opacity === "1"))).toBe(true);
  await expect(page.locator(".top .logo .verre")).toHaveCSS("transform", "none");
  await page.mouse.click(100, height - 60);
  await expect(nav).toBeHidden();
  await expect(page).toHaveURL(/\/services$/);
});

test("menu: client area and admin area, one click away, on every width", async ({ page, isMobile }) => {
  for (const [path, width] of [["/", 1024], ["/en", 1024], ["/ar", 1024], ["/", 1440], ["/ar", 1440]] as const) {
    if (!isMobile) await page.setViewportSize({ width, height: 800 });
    await page.goto(path);
    await lensGone(page);
    if (isMobile) await page.locator(".menu").click();
    const nav = page.locator("#nav");
    for (const url of ["/galerie", "/galerie/admin"]) await expect(nav.locator(`a[href="${url}"]`)).toBeInViewport({ ratio: 1 });
    if (isMobile) continue;
    // Nothing touches the logo, which stands in the middle.
    const hits = await page.evaluate(() => {
      const logo = document.querySelector(".top .logo")!.getBoundingClientRect();
      return [...document.querySelectorAll("#nav a")].map((a) => a.getBoundingClientRect()).filter((a) => a.width && a.left < logo.right + 8 && a.right > logo.left - 8).length;
    });
    expect(hits, `${path} ${width}`).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
});

test("the lens also closes on the way to the client area, and is open again on the way back", async ({ page, isMobile }) => {
  // The local Apache has no PHP: any page will do.
  await page.route("**/galerie", (route) => route.fulfill({ contentType: "text/html", body: "<h1>Espace client</h1>" }));
  await page.goto("/services");
  await lensGone(page);
  if (isMobile) await page.locator(".menu").click();
  await page.locator('#nav a[href="/galerie"]').click();
  await expect(lens(page)).toHaveAttribute("data-phase", "closing");
  await expect(page.locator("h1")).toHaveText("Espace client");
  await page.goBack();
  await lensGone(page);
  await expect(page.locator("h1")).toBeInViewport();
});

test("credit links to the author's site", async ({ page }) => {
  await page.goto("/blog");
  const credit = page.getByRole("link", { name: "Site créé par Ashraf Chihab" });
  await expect(credit).toHaveAttribute("href", "https://ashrafchihab.com");
  await credit.scrollIntoViewIfNeeded();
  await expect(credit.locator("svg")).toBeVisible();
  await expect(page.locator("footer")).not.toHaveClass(/attend|pose/, { timeout: 8000 });
  await credit.hover();
  // The logo stays filled while the line goes round it.
  expect(await credit.locator("path").first().evaluate((p) => [getComputedStyle(p).fillOpacity, p.getAnimations().length])).toEqual(["1", 2]);
});

test("hero photos change by themselves", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".tirage").nth(1)).toHaveAttribute("data-place", "0", { timeout: 12000 });
});

test("hero: next photo on request, and pause", async ({ page }) => {
  await page.goto("/");
  await lensGone(page);
  await page.getByRole("button", { name: "Mettre le défilement en pause" }).click();
  const photos = page.locator(".tirage");
  const front = () => photos.evaluateAll((all) => all.findIndex((p) => p.getAttribute("data-place") === "0"));
  const start = await front();
  const count = await photos.count();
  // All the way round, back to the first one.
  for (let i = 1; i <= count; i++) {
    await page.getByRole("button", { name: "Photo suivante" }).click();
    expect(await front()).toBe((start + i) % count);
  }
  // Paused: the ring stands still.
  const ring = () => page.locator(".suivante circle").evaluate((c) => getComputedStyle(c).strokeDashoffset);
  const before = await ring();
  await page.waitForTimeout(600);
  expect(await ring()).toBe(before);
});

test("reduced motion: no intro", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(lens(page)).toBeHidden({ timeout: 1500 });
  await expect(page.locator("h1")).toBeVisible();
});

test("portfolio: filter, enlarge, next, close", async ({ page }) => {
  await page.goto("/portfolio");
  await lensGone(page);
  await page.getByRole("button", { name: "Portrait", exact: true }).click();
  const shown = page.locator('[aria-label="Galerie"] figure:not([hidden]) button');
  await expect(shown).toHaveCount(2);
  await shown.first().click();
  const caption = page.locator("dialog figcaption");
  const first = await caption.textContent();
  await expect.poll(() => page.locator("dialog img").evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Photo suivante" }).click();
  await expect(caption).not.toHaveText(first!);
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog")).toBeHidden();
  await expect(shown.first()).toBeFocused();
});

test("Arabic portfolio: the next photo is on the left", async ({ page }) => {
  await page.goto("/ar/portfolio");
  await lensGone(page);
  await page.locator("main figure button").first().click();
  const caption = page.locator("dialog figcaption");
  await expect(caption).toHaveText("إطلاق البالونات، قرب المسبح.");
  await page.keyboard.press("ArrowLeft");
  await expect(caption).toHaveText("خطوات معا، تحت النخلة.");
});

test("contact form prepares the WhatsApp message", async ({ page }) => {
  const opened: string[] = [];
  await page.exposeFunction("recordOpen", (url: string) => void opened.push(url));
  await page.addInitScript(() => {
    window.open = (url) => {
      (window as unknown as { recordOpen(u: string): void }).recordOpen(String(url));
      return null;
    };
  });
  await page.goto("/contact");
  await lensGone(page);
  const send = page.getByRole("button", { name: "Envoyer sur WhatsApp" });
  await send.click();
  await expect(page.locator("#name")).toHaveAttribute("aria-invalid", "true");
  await page.fill("#name", "Test & Essai");
  await page.fill("#email", "test@example.com");
  await page.fill("#message", "Bonjour #1 ?");
  await send.click();
  await expect.poll(() => opened.length).toBe(1);
  expect(opened[0]).toContain("https://wa.me/212661668831?text=");
  expect(decodeURIComponent(opened[0])).toContain("Nom : Test & Essai");
});

test("pricing quote builder updates the WhatsApp link", async ({ page }) => {
  await page.goto("/pricing");
  await lensGone(page);
  await page.getByRole("button", { name: "Séminaire / Corporate" }).click();
  await page.getByRole("button", { name: "Livraison express 48 h" }).click();
  await page.locator("#builder-city").selectOption("Marrakech");
  const href = await page.getByRole("link", { name: "Envoyer ma demande sur WhatsApp" }).getAttribute("href");
  const decoded = decodeURIComponent(href!);
  expect(decoded).toContain("https://wa.me/212661668831?text=");
  expect(decoded).toContain("Séminaire / Corporate");
  expect(decoded).toContain("Marrakech");
  expect(decoded).toContain("Livraison express 48 h");
});

test("portfolio story opens a multi-photo sequence", async ({ page }) => {
  await page.goto("/portfolio");
  await lensGone(page);
  const storyButton = page.getByRole("button", { name: /Un mariage au riad/ });
  await storyButton.click();
  const dialog = page.locator("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("1 / 4");
  await page.getByRole("button", { name: "Photo suivante" }).click();
  await expect(dialog).toContainText("2 / 4");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(storyButton).toBeFocused();
});

test("blog article links work and FAQPage schema renders", async ({ page }) => {
  await page.goto("/");
  await lensGone(page);
  const schema = await page.locator('script[type="application/ld+json"]').last().textContent();
  expect(schema).toContain('"FAQPage"');

  await page.goto("/blog");
  await lensGone(page);
  await page.getByRole("link", { name: "Lire l’article" }).first().click();
  await expect(page).toHaveURL(/\/blog\/choisir-photographe-mariage-maroc$/);
  await expect(page.locator("h1")).toContainText("photographe de mariage");
});
