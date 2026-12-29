import { test, expect } from "@playwright/test";

// Automated browsers skip the loading screen (navigator.webdriver); the one test about it plays as a person would.
test("the loading screen shows the JJT tile on every load, then lifts within 2 s", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "webdriver", { get: () => false }));
  for (const path of ["/v3/", "/v3/"]) {
    await page.goto(path);
    await expect(page.locator("#boot")).toBeVisible();
    await expect(page.locator("#boot .boot-tile svg")).toBeVisible();
    await expect(page.locator("#boot")).toBeHidden({ timeout: 2500 });
  }
});

test("the Kaching film waits for a click, and a chapter jumps to its part", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/v3/");
  const film = page.locator("#feature-film");
  expect(await film.evaluate((v: HTMLVideoElement) => v.readyState)).toBe(0);
  await page.locator('#feature .chapter[data-t="24"]').click();
  await expect.poll(() => film.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThanOrEqual(24);
  await expect(page.locator('#feature .chapter[data-t="24"]')).toHaveClass(/on/);
});

test("v3 renders fully without JavaScript", async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await page.goto("/v3/");
  for (const id of ["profile", "experience", "signal", "work", "skills", "education", "contact"])
    await expect(page.locator(`#${id}`)).toBeAttached();
  await expect(page.locator("#q")).toHaveValue("SELECT impact FROM kpay;");
});

test("no horizontal overflow at 390px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/v3/");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("the JJT icons resolve and are linked from /v3/", async ({ page, request }) => {
  for (const path of ["/jjt-icon.svg", "/jjt-touch-icon.png"]) expect((await request.get(path)).status()).toBe(200);
  await page.goto("/v3/");
  await expect(page.locator('link[rel="icon"][href="/jjt-icon.svg"]')).toHaveCount(1);
  await expect(page.locator('link[rel="apple-touch-icon"][href="/jjt-touch-icon.png"]')).toHaveCount(1);
  await expect(page.locator("#motion")).toHaveCount(0);
});

test("the live page may be indexed, and preloads its headline font", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
  const href = await page.locator('link[rel="preload"][as="font"]').getAttribute("href");
  expect(href).toMatch(/schibsted-grotesk-latin-wght-normal.*\.woff2$/);
  expect((await request.get(href!)).status()).toBe(200);
});

test("v3 is the site at /, and still answers at /v3/", async ({ page }) => {
  for (const path of ["/", "/v3/"]) {
    await page.goto(path);
    await expect(page).toHaveTitle("Jason Joseph Tjiadi — Data Analyst");
    const html = await page.content();
    expect(html).toContain("career.sql");
    expect(html).not.toContain("Brick City");
  }
});

test("v2 stays reachable at /v2/", async ({ page }) => {
  await page.goto("/v2/");
  expect(await page.content()).toContain("Brick City");
});

test("no page errors and no Google Fonts on /v3/", async ({ page }) => {
  const errors: string[] = [];
  const hosts: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("request", (r) => hosts.push(new URL(r.url()).host));
  await page.goto("/v3/");
  await page.waitForLoadState("networkidle");
  expect(errors).toEqual([]);
  expect(hosts.some((h) => h.includes("fonts.googleapis.com") || h.includes("fonts.gstatic.com"))).toBe(false);
});

test("console edits live", async ({ page }) => {
  await page.goto("/v3/");
  await page.fill("#q", "SELECT tools FROM bca");
  await expect(page.locator("#rows")).toContainText("Power BI");
  await expect(page.locator("#tabs .on")).toHaveText("bca");
});

test("console typo shows a hint", async ({ page }) => {
  await page.goto("/v3/");
  await page.fill("#q", "SELECT x FROM kpay");
  await expect(page.locator("#rows .miss")).toBeVisible();
  await expect(page.locator("#rows .miss")).toHaveText('no column "x" in kpay · try impact, role, dates, tools');
});

test("a keyboard user can pick a day on the flight chart", async ({ page }) => {
  await page.goto("/v3/");
  await page.locator('.bar-col[data-i="5"]').focus();
  await expect(page.locator("#readout")).toHaveText("Sat · 39.0 min average delay");
});

test("no JS: bars at full height and skill cards readable", async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await page.goto("/v3/");
  const fri = page.locator('.bar-col[data-i="4"] i');
  expect(await fri.evaluate((el) => el.getBoundingClientRect().height)).toBeGreaterThan(200);
  await expect(page.locator(".skill-card")).toHaveCount(5);
  await expect(page.locator("#flights")).toHaveText("11,759,899");
});

test("experience figures are body size", async ({ page }) => {
  await page.goto("/v3/");
  const [fig, li] = await page.evaluate(() =>
    [".job .fig", ".job li"].map((s) => getComputedStyle(document.querySelector(s)!).fontSize),
  );
  expect(fig).toBe(li);
  // emphasis is a soft tint behind the figure, not a hairline under it
  const bg = await page.locator(".job .fig").first().evaluate((el) => getComputedStyle(el).backgroundImage);
  expect(bg).toBe("none");
});

test("phones swipe the skill cards natively, with no drift", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/v3/");
  await page.evaluate(() => window.scrollTo(0, document.querySelector<HTMLElement>("#skills")!.offsetTop - 300));
  await page.waitForTimeout(300);
  const track = page.locator(".skill-track");
  expect(await track.evaluate((el) => getComputedStyle(el).overflowX)).toBe("auto");
  expect(await page.locator("#skill-row").evaluate((el) => getComputedStyle(el).transform)).toBe("none");
});

test("focusing the console mid-animation never leaves it blank", async ({ page }) => {
  await page.goto("/v3/");
  await page.waitForTimeout(2000); // the auto-play is now typing the first query
  await page.focus("#q");
  await expect(page.locator("#rows .row")).toHaveCount(3);
  await expect(page.locator("#q")).toHaveValue(/;$/);
});

test("moving the cursor lights the background where it is", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/v3/");
  await page.mouse.move(300, 420);
  // the light is a fixed-size layer slid under the cursor (no full-screen repaint), centred on it
  const centre = (sel: string) => page.locator(sel).evaluate((el) => { const r = el.getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]; });
  await expect.poll(() => centre(".spot")).toEqual([300, 420]);
  await expect.poll(() => centre(".grid-lit")).toEqual([300, 420]);
  // the lit grid lines up with the page grid wherever the light is
  const lines = await page.evaluate(() => { const r = document.querySelector(".grid-lit i")!.getBoundingClientRect(); return [r.left % 64, r.top % 64]; });
  expect(lines.map((v) => Math.abs(Math.round(v)) % 64)).toEqual([0, 0]);
  expect(await page.evaluate(() => document.documentElement.style.getPropertyValue("--mx"))).toBe("");
  const spot = await page.locator(".spot").evaluate((el) => {
    const cs = getComputedStyle(el);
    return { pos: cs.position, bg: cs.backgroundImage, pe: cs.pointerEvents };
  });
  expect(spot.pos).toBe("fixed");
  expect(spot.pe).toBe("none");
  expect(spot.bg).toContain("radial-gradient");
});

test("animations run even when the OS asks for reduced motion (Windows animation effects off)", async ({ browser }) => {
  const page = await (await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } })).newPage();
  await page.goto("/v3/");
  // the console types on its own, letter by letter
  await expect.poll(() => page.locator("#q").inputValue(), { timeout: 8000, intervals: [30] }).toMatch(/^SEL?E?C?$/);
  // a tab click types its query too
  await page.locator('#tabs [data-tab="bca"]').click();
  await expect.poll(() => page.locator("#q").inputValue(), { intervals: [20] }).toMatch(/^SELECT i?m?p?$/);
  await expect(page.locator("#q")).toHaveValue("SELECT impact FROM bca;");
  // the light follows the cursor
  await page.mouse.move(400, 300);
  await expect(page.locator(".spot")).toBeVisible();
  await expect(page.locator(".grid-lit")).toBeVisible();
  await expect.poll(() => page.locator(".spot").evaluate((el) => { const r = el.getBoundingClientRect(); return Math.round(r.left + r.width / 2); })).toBe(400);
  // hovers ease instead of snapping
  expect(await page.locator(".card").first().evaluate((el) => getComputedStyle(el).transitionDuration)).toContain("0.25s");
  // the skill cards drift
  await page.evaluate(() => window.scrollBy({ top: document.querySelector("#skill-stage")!.getBoundingClientRect().top + 200, behavior: "instant" }));
  await expect.poll(() => page.locator("#skill-row").evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41)).toBeLessThan(-20);
});

test("the nav's Profile link brings the photo and intro into view", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/v3/");
  await page.locator('.links a[href="#profile"]').click();
  await expect(page.locator(".profile-lead")).toBeInViewport();
  const img = page.locator("#profile img");
  await expect(img).toBeInViewport();
  await expect.poll(() => img.evaluate((el) => (el as HTMLImageElement).naturalWidth)).toBe(480);
});

for (const width of [721, 768, 1024])
  test(`the nav fits on one line at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/v3/");
    const over = await page.evaluate(() => {
      const [mark, links, btn] = [".mark", ".links", "nav .btn"].map((s) => document.querySelector(s)!.getBoundingClientRect());
      return { overlap: mark.right > links.left || links.right > btn.left, wide: btn.right > innerWidth, tall: mark.height > 40 || links.height > 50 };
    });
    expect(over).toEqual({ overlap: false, wide: false, tall: false });
  });

for (const [w, h] of [[844, 390], [1024, 768], [1440, 900], [1920, 1080]])
  test(`the page holds still while the skill cards slide, then moves on (${w}x${h})`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/v3/");
    await page.evaluate(() => document.fonts.ready);
    const read = () =>
      page.evaluate(() => ({
        y: Math.round(document.querySelector(".skill-pin")!.getBoundingClientRect().top),
        x: new DOMMatrix(getComputedStyle(document.querySelector("#skill-row")!).transform).m41,
        room: document.querySelector(".skill-track")!.getBoundingClientRect().right - document.querySelector(".skill-card:last-child")!.getBoundingClientRect().right,
        cardBottom: document.querySelector(".skill-card")!.getBoundingClientRect().bottom,
      }));
    const scrollBy = async (top: number) => {
      await page.evaluate((t) => window.scrollBy({ top: t, behavior: "instant" }), top);
      await page.waitForTimeout(700);
    };
    // arrive: the section has just locked in place, first card showing
    await scrollBy(await page.evaluate(() => {
      const pin = document.querySelector(".skill-pin")!;
      return document.querySelector("#skill-stage")!.getBoundingClientRect().top - parseFloat(getComputedStyle(pin).top);
    }));
    const start = await read();
    expect(Math.abs(start.x)).toBeLessThan(2);
    expect(start.cardBottom).toBeLessThanOrEqual(h);
    await scrollBy(300);
    // the cards glide to their place; under load that takes longer than one fixed wait
    await expect.poll(async () => (await read()).x, { timeout: 4000 }).toBeLessThan(-250);
    const mid = await read();
    expect(mid.y).toBe(start.y);
    // to the end: still locked, last card fully clear of the 56px edge fade
    const rest = await page.evaluate(() => document.querySelector("#skill-stage")!.getBoundingClientRect().bottom - document.querySelector(".skill-pin")!.getBoundingClientRect().bottom);
    await scrollBy(Math.floor(rest) - 2);
    await expect.poll(async () => (await read()).room, { timeout: 4000 }).toBeGreaterThanOrEqual(56);
    expect((await read()).y).toBe(start.y);
    // only now does the page move on, and scrolling back brings the cards back
    await scrollBy(200);
    expect((await read()).y).toBeLessThan(start.y - 150);
    await scrollBy(-200 - Math.floor(rest) - 298);
    await expect.poll(async () => Math.abs((await read()).x), { timeout: 4000 }).toBeLessThan(5);
  });

test("a link straight to Education lands on it, past the held Skills section", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/v3/#education");
  await expect.poll(() => page.locator("#education").evaluate((el) => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(5);
});

test("the cursor light never shows through a card or behind content", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/v3/");
  const lit = () => page.locator(".grid-lit").evaluate((el) => Number(getComputedStyle(el).opacity));
  // The ambient drift is a separate, always-moving layer: hold it still so only the cursor light is compared.
  await page.addStyleTag({ content: ".drift { display: none }" });
  for (const sel of [".profile-body", ".job", ".flight", ".card", ".skill-card", ".edu"]) {
    const el = page.locator(sel).first();
    await el.evaluate((n) => n.scrollIntoView({ block: "center", behavior: "instant" }));
    // centring a skill card would already slide it sideways; go back to where the section locks in
    if (sel === ".skill-card")
      await page.evaluate(() => {
        const top = parseFloat(getComputedStyle(document.querySelector(".skill-pin")!).top);
        window.scrollBy({ top: document.querySelector("#skill-stage")!.getBoundingClientRect().top - top, behavior: "instant" });
      });
    // in the empty margin the light is on, but the content beside it must look exactly as with no light at all
    await page.mouse.move(100, 450);
    await expect.poll(lit, { message: `margin beside ${sel}` }).toBe(1);
    await page.waitForTimeout(900);
    // inside the edge only: the rounded corners show background, which may be lit
    const b = (await el.boundingBox())!;
    const clip = { x: b.x + 8, y: Math.max(100, b.y + 8), width: b.width - 16, height: Math.min(880, b.y + b.height - 8) - Math.max(100, b.y + 8) };
    const beside = await page.screenshot({ clip });
    await page.addStyleTag({ content: ".grid-lit, .spot { visibility: hidden }" }).then((h) => h.evaluate((n) => ((n as Element).id = "off")));
    const dark = await page.screenshot({ clip });
    await page.evaluate(() => document.querySelector("#off")!.remove());
    expect(beside.equals(dark), `${sel} with the light beside it`).toBe(true);
    // over the content the light goes out
    await el.hover();
    await expect.poll(lit, { message: `over ${sel}` }).toBe(0);
  }
  expect(await page.locator(".card").first().evaluate((n) => getComputedStyle(n, "::after").content)).toBe("none");
});

for (const width of [390, 768, 1440])
  test(`the page ends on "Get in touch." with a lit horizon at ${width}px`, async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/v3/");
    await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
    const h2 = page.locator("#contact h2");
    await expect(h2).toHaveText("Get in touch.");
    // one line, inside the screen
    const box = await h2.evaluate((el) => {
      const r = document.createRange();
      r.selectNodeContents(el);
      const b = r.getBoundingClientRect();
      return { lines: r.getClientRects().length, left: b.left, right: b.right };
    });
    expect(box.lines).toBe(1);
    expect(box.left).toBeGreaterThanOrEqual(16);
    expect(box.right).toBeLessThanOrEqual(width - 16);
    await expect.poll(() => page.locator("#contact").evaluate((el) => Number(el.style.getPropertyValue("--rise")))).toBe(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    // the links sit on the planet, below its edge, and nothing covers them
    const edge = await page.locator(".horizon").evaluate((el) => el.getBoundingClientRect().top);
    for (const link of await page.locator(".ends a").all()) expect((await link.boundingBox())!.y).toBeGreaterThan(edge);
    await page.locator(".ends a").first().click({ trial: true });
    await page.locator("#copy-email").click();
    await expect(page.locator("#copy-email")).toHaveText("Copied");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("jjtjiadi02@gmail.com");
  });
