import content from "../../src/content";
import { renderPage } from "../../src/v3/render/page";
import { renderBoot } from "../../src/v3/render/chrome";
import { BOOT_MAX_MS, BOOT_MIN_MS, BOOT_KEY, shouldBoot, bootDelay } from "../../src/v3/boot";

test("the loading screen holds the JJT mark inside the morphing tile, hidden from screen readers", () => {
  const h = renderBoot();
  expect(h).toContain('<div class="boot" id="boot" aria-hidden="true">');
  expect(h).toContain('<div class="boot-tile">');
  expect(h).toContain('d="M59 30V110C59 132 45 142 31 138"');
});

test("the loading screen comes first on the page", () =>
  expect(renderPage(content).indexOf('id="boot"')).toBeLessThan(renderPage(content).indexOf("<nav")));

test("it plays once per visit", () => {
  const store = new Map<string, string>();
  const s = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) };
  expect(shouldBoot(s)).toBe(true);
  s.setItem(BOOT_KEY, "1");
  expect(shouldBoot(s)).toBe(false);
  expect(shouldBoot(null)).toBe(false);
});

test("it waits for the page but never more than 1.6 s", () => {
  expect(BOOT_MAX_MS).toBeLessThanOrEqual(1600);
  expect(bootDelay(200)).toBe(BOOT_MIN_MS - 200);
  expect(bootDelay(5000)).toBe(0);
});
