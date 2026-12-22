import content from "../../src/content";
import { renderFlight } from "../../src/v3/render/signal";
import { initChart, countFrame } from "../../src/v3/chart";
import type { Motion } from "../../src/v3/motion";

const motion = (reduced: boolean): Motion => ({ isReduced: () => reduced, onChange: () => {} });
const q = (s: string) => document.querySelector(s);

function mount(reduced = false): void {
  document.body.innerHTML = renderFlight(content);
  initChart(document.body, motion(reduced));
}

test("focusing a bar updates the readout and marks it on", () => {
  mount();
  (q('[data-i="5"]') as HTMLElement).dispatchEvent(new Event("focus"));
  expect(q("#readout")!.textContent).toBe("Sat · 39.0 min average delay");
  expect(q('[data-i="5"]')!.classList.contains("on")).toBe(true);
  expect(document.querySelectorAll(".bar-col.on")).toHaveLength(1);
});

test("hover and click pick a bar too", () => {
  mount();
  (q('[data-i="0"]') as HTMLElement).dispatchEvent(new Event("pointerenter"));
  expect(q("#readout")!.textContent).toBe("Mon · 44.4 min average delay");
  (q('[data-i="2"]') as HTMLButtonElement).click();
  expect(q("#readout")!.textContent).toBe("Wed · 41.1 min average delay");
});

test("without IntersectionObserver the chart grows at once and shows the exact total", () => {
  mount();
  expect(q(".chart")!.classList.contains("grown")).toBe(true);
  expect(q("#flights")!.textContent).toBe("11,759,899");
});

test("count eases to the exact total", () => {
  expect(countFrame(0, 100)).toBe(0);
  expect(countFrame(0.5, 100)).toBe(88);
  expect(countFrame(1, 11759899)).toBe(11759899);
  expect(countFrame(2, 100)).toBe(100);
  expect(countFrame(-1, 100)).toBe(0);
});

test("before the chart scrolls in, the flight count already reads the exact total", () => {
  const original = globalThis.IntersectionObserver;
  globalThis.IntersectionObserver = class {
    observe() {}
    disconnect() {}
  } as unknown as typeof IntersectionObserver;
  try {
    mount();
    expect(q("#flights")!.textContent).toBe("11,759,899");
    expect(q(".chart")!.classList.contains("grown")).toBe(false);
  } finally {
    globalThis.IntersectionObserver = original;
  }
});

const mouse = (type: string): Event => {
  const e = new Event(type, { bubbles: false });
  Object.defineProperty(e, "pointerType", { value: "mouse" });
  return e;
};

test("hovering marks the chart as picking; leaving it goes back to the result highlight", () => {
  mount();
  const bars = q(".bars") as HTMLElement;
  (q('[data-i="2"]') as HTMLElement).dispatchEvent(mouse("pointerenter"));
  expect(bars.classList.contains("picking")).toBe(true);
  expect(q('[data-i="2"]')!.classList.contains("on")).toBe(true);
  bars.dispatchEvent(mouse("pointerleave"));
  expect(bars.classList.contains("picking")).toBe(false);
  expect(q("#readout")!.textContent).toBe("Fri · 44.9 min average delay");
  expect(q(".bar-col.on")!.getAttribute("data-i")).toBe("4");
});

test("keyboard focus leaving the chart also goes back to the result", () => {
  mount();
  (q('[data-i="0"]') as HTMLElement).dispatchEvent(new Event("focus"));
  (q(".bars") as HTMLElement).dispatchEvent(new FocusEvent("focusout", { relatedTarget: document.body }));
  expect(q("#readout")!.textContent).toBe("Fri · 44.9 min average delay");
});

test("a tap keeps its pick (touch pointers do not reset on leave)", () => {
  mount();
  (q('[data-i="6"]') as HTMLButtonElement).click();
  const e = new Event("pointerleave");
  Object.defineProperty(e, "pointerType", { value: "touch" });
  (q(".bars") as HTMLElement).dispatchEvent(e);
  expect(q("#readout")!.textContent).toBe("Sun · 43.7 min average delay");
});
