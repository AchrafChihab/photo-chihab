import { expect, test as base, type Page } from "@playwright/test";

const SITE = "https://photo-chihab.ashrafchihab.com";
const PAGES = ["/", "/services", "/portfolio", "/pricing", "/about", "/blog", "/contact"];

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
  expect((await get("/sitemap.xml")).text).toContain(`${SITE}/contact`);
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

for (const path of PAGES.slice(1)) {
  test(`${path} still moves once the lens has opened`, async ({ page }) => {
    await page.goto(path);
    await lensGone(page);
    expect(await page.locator("main").evaluate((m) => m.getAnimations({ subtree: true }).filter((a) => a.playState === "running" && a.timeline === document.timeline).length)).toBeGreaterThan(0);
  });
}

test("credit links to the author's site", async ({ page }) => {
  await page.goto("/blog");
  const credit = page.getByRole("link", { name: "Site créé par Ashraf Chihab" });
  await expect(credit).toHaveAttribute("href", "https://ashrafchihab.com");
  await credit.scrollIntoViewIfNeeded();
  await expect(credit.locator("svg")).toBeVisible();
});

test("hero photos change by themselves", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".hero .vue").nth(1)).toHaveClass(/vient|la/, { timeout: 12000 });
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
