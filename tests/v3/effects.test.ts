import { panelTransform } from "../../src/v3/effects";

test("panel starts tilted back 24deg at 92% scale", () =>
  expect(panelTransform(0, 900, { x: 0, y: 0 })).toEqual({ rx: 24, ry: 0, sc: 0.92 }));

test("panel is flat and full size after 60% of a screen", () =>
  expect(panelTransform(540, 900, { x: 0, y: 0 })).toEqual({ rx: 0, ry: 0, sc: 1 }));

test("cursor tilt adds on top of the scroll tilt", () =>
  expect(panelTransform(540, 900, { x: 2, y: -1 })).toEqual({ rx: 2, ry: -1, sc: 1 }));

test("the light goes out over content and comes back over the background", async () => {
  const { initLightGate } = await import("../../src/v3/effects");
  document.body.innerHTML = '<main><article class="job"><p>text</p></article></main>';
  initLightGate();
  const over = (sel: string) => document.querySelector(sel)!.dispatchEvent(new Event("pointerover", { bubbles: true }));
  over(".job p");
  expect(document.documentElement.classList.contains("over-content")).toBe(true);
  over("main");
  expect(document.documentElement.classList.contains("over-content")).toBe(false);
});

test("sections reveal at once where there is no IntersectionObserver", async () => {
  const { initReveal } = await import("../../src/v3/effects");
  document.body.innerHTML = '<section id="education"></section>';
  const saved = globalThis.IntersectionObserver;
  // @ts-expect-error simulate an old browser
  delete globalThis.IntersectionObserver;
  initReveal();
  expect(document.getElementById("education")!.classList.contains("in")).toBe(true);
  globalThis.IntersectionObserver = saved;
});
