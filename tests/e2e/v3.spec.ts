import { test, expect } from "@playwright/test";

test("v3 renders fully without JavaScript", async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await page.goto("/v3/");
  for (const id of ["experience", "signal", "work", "skills", "education", "contact"])
    await expect(page.locator(`#${id}`)).toBeAttached();
  await expect(page.locator("#typed")).toHaveText("SELECT impact FROM kpay;");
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
