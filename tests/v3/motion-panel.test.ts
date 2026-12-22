import content from "../../src/content";
import { renderHero } from "../../src/v3/render/hero";
import { createMotion, type Motion } from "../../src/v3/motion";
import { createPanel, type Panel } from "../../src/v3/panel";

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
  expect((q("#q") as HTMLInputElement).value).toBe("SELECT impact FROM kpay;");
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
  expect((q("#q") as HTMLInputElement).value).toBe(content.queryPanel[0].sql);
  expect(qa("#rows .row")).toHaveLength(3);
});

test("the cycle advances to the bca query", async () => {
  const motion = fakeMotion(false);
  const sleep = async () => {
    if (q("#tabs .on")!.textContent === "bca") motion.set(true);
  };
  await createPanel(mountHero(), content.queryPanel, { motion, sleep }).start();
  expect((q("#q") as HTMLInputElement).value).toBe("SELECT impact FROM bca;");
  expect(q("#rows")!.textContent).toContain("200,000");
});

test("motion follows the OS setting as it changes", () => {
  let fire: (e: { matches: boolean }) => void = () => {};
  const mql = { matches: true, addEventListener: (_: string, fn: typeof fire) => (fire = fn) };
  const win = { matchMedia: () => mql, document } as unknown as Window;
  const m = createMotion(win);
  const seen: boolean[] = [];
  m.onChange((r) => seen.push(r));
  expect(m.isReduced()).toBe(true);
  expect(document.documentElement.classList.contains("reduced")).toBe(true);
  expect(document.documentElement.classList.contains("js-motion")).toBe(true);
  fire({ matches: false });
  expect(m.isReduced()).toBe(false);
  expect(document.documentElement.classList.contains("reduced")).toBe(false);
  expect(seen).toEqual([false]);
});

test("stop() mid-typing shows the current query complete at once, never a blank panel", async () => {
  const motion = fakeMotion(false);
  let n = 0;
  let p: Panel | undefined;
  let atStop: { value: string; rows: number } | undefined;
  const sleep = async () => {
    if (++n === 3) {
      p?.stop();
      atStop = { value: (q("#q") as HTMLInputElement).value, rows: qa("#rows .row").length };
    }
  };
  p = createPanel(mountHero(), content.queryPanel, { motion, sleep });
  await p.start();
  expect(atStop).toEqual({ value: "SELECT impact FROM kpay;", rows: 3 });
});

test("after stop(), the paused cycle never overwrites what the visitor typed", async () => {
  const motion = fakeMotion(false);
  let n = 0;
  let p: Panel | undefined;
  const sleep = async () => {
    if (++n === 3) {
      p?.stop();
      (q("#q") as HTMLInputElement).value = "SELECT tools FROM bca";
    }
  };
  p = createPanel(mountHero(), content.queryPanel, { motion, sleep });
  await p.start();
  expect((q("#q") as HTMLInputElement).value).toBe("SELECT tools FROM bca");
});

test("after stop(), a later start() does nothing", async () => {
  const sleep = vi.fn(async () => {});
  const p = createPanel(mountHero(), content.queryPanel, { motion: fakeMotion(false), sleep });
  p.stop();
  (q("#q") as HTMLInputElement).value = "SELECT tools FROM bca";
  await p.start();
  expect((q("#q") as HTMLInputElement).value).toBe("SELECT tools FROM bca");
  expect(sleep).not.toHaveBeenCalled();
});
