import content from "../../src/content";
import { renderHero } from "../../src/v3/render/hero";
import { renderFooter } from "../../src/v3/render/chrome";
import { createMotion, type Motion } from "../../src/v3/motion";
import { createPanel } from "../../src/v3/panel";

const q = (s: string) => document.querySelector(s);
const qa = (s: string) => document.querySelectorAll(s);

function mountHero(): HTMLElement {
  document.body.innerHTML = renderHero(content);
  return document.querySelector(".hero") as HTMLElement;
}

function fakeMotion(initial: boolean): Motion & { set(v: boolean): void } {
  let v = initial;
  return { isReduced: () => v, onChange: () => {}, set: (n) => (v = n) };
}

beforeAll(() => {
  window.matchMedia = ((query: string) => ({ matches: false, media: query })) as unknown as typeof window.matchMedia;
});

test("starting reduced shows the first query complete and never sleeps", async () => {
  const motion = fakeMotion(true);
  const sleep = vi.fn(async () => {});
  await createPanel(mountHero(), content.queryPanel, { motion, sleep }).start();
  expect(q("#typed")!.textContent).toBe("SELECT impact FROM kpay;");
  expect(qa("#rows .row")).toHaveLength(3);
  expect(sleep).not.toHaveBeenCalled();
});

test("switching to reduced mid-typing completes the current query and stops", async () => {
  const motion = fakeMotion(false);
  let n = 0;
  const sleep = async () => {
    if (++n === 5) motion.set(true);
  };
  await createPanel(mountHero(), content.queryPanel, { motion, sleep }).start();
  expect(q("#typed")!.textContent).toBe(content.queryPanel[0].sql);
  expect(qa("#rows .row")).toHaveLength(3);
});

test("the cycle advances to the bca query", async () => {
  const motion = fakeMotion(false);
  const sleep = async () => {
    if (q("#tabs span.on")!.textContent === "bca") motion.set(true);
  };
  await createPanel(mountHero(), content.queryPanel, { motion, sleep }).start();
  expect(q("#typed")!.textContent).toBe("SELECT impact FROM bca;");
  expect(q("#rows")!.textContent).toContain("200,000");
});

test("the toggle flips aria-pressed and html.reduced", () => {
  document.body.innerHTML = renderFooter(content);
  const btn = q("#motion") as HTMLButtonElement;
  const m = createMotion(window, btn);
  btn.click();
  expect(m.isReduced()).toBe(true);
  expect(btn.getAttribute("aria-pressed")).toBe("true");
  expect(document.documentElement.classList.contains("reduced")).toBe(true);
  expect(document.documentElement.classList.contains("js-motion")).toBe(true);
});
