import { test, expect } from "@playwright/test";

test("v3 renders fully without JavaScript", async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await page.goto("/v3/");
  for (const id of ["experience", "signal", "work", "skills", "education", "contact"])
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

test("v2 is untouched at /", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Jason Joseph Tjiadi — Data Analyst");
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

test("OS reduced motion without JavaScript shows the hero still and visible", async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto("/v3/");
  const opacity = await page.evaluate(() =>
    [".hero .w", ".sub", ".ctas", ".stage"].map((s) => getComputedStyle(document.querySelector(s)!).opacity),
  );
  expect(opacity).toEqual(["1", "1", "1", "1"]);
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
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

test("reduced motion with JS: chart grown and count exact without scrolling to it", async ({ browser }) => {
  const page = await (await browser.newContext({ reducedMotion: "reduce" })).newPage();
  await page.goto("/v3/");
  await expect(page.locator(".chart")).toHaveClass(/grown/);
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

test("skills drift on scroll at desktop width", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/v3/");
  await page.evaluate(() => window.scrollTo(0, document.querySelector<HTMLElement>("#skills")!.offsetTop - 300));
  await expect.poll(() => page.locator("#skill-row").evaluate((el) => getComputedStyle(el).transform)).not.toBe("none");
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

for (const [w, h] of [[1024, 768], [1440, 900], [1920, 1080]]) {
  test(`every skill card comes fully into view while the row is on screen at ${w}px`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/v3/");
    // scroll so the row's top sits just under the nav: the row is fully on screen
    await page.evaluate(() => {
      const row = document.querySelector<HTMLElement>("#skill-row")!;
      window.scrollBy(0, row.getBoundingClientRect().top - 100);
    });
    await expect
      .poll(() =>
        page.evaluate(() => {
          const track = document.querySelector<HTMLElement>(".skill-track")!.getBoundingClientRect();
          const last = document.querySelector<HTMLElement>(".skill-card:last-child")!.getBoundingClientRect();
          return track.right - last.right; // room left before the track's right edge
        }),
      )
      .toBeGreaterThanOrEqual(56); // clear of the 56px edge fade
  });
}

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
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--mx"))).toBe("300px");
  const spot = await page.locator(".spot").evaluate((el) => {
    const cs = getComputedStyle(el);
    return { pos: cs.position, bg: cs.backgroundImage, pe: cs.pointerEvents };
  });
  expect(spot.pos).toBe("fixed");
  expect(spot.pe).toBe("none");
  expect(spot.bg).toContain("radial-gradient");
});
