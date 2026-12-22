import type { Motion } from "./motion";

const COUNT_MS = 1200;
const IN_VIEW = 0.35;
/** Entrance length: the last bar's 360ms stagger plus its 700ms grow, rounded up. */
const SETTLE_MS = 1200;

const clamp01 = (t: number): number => Math.min(1, Math.max(0, t));

/** Ease-out cubic count from 0 to `to`, landing exactly on it. */
export function countFrame(t: number, to: number): number {
  return Math.round(to * (1 - (1 - clamp01(t)) ** 3));
}

function countUp(el: HTMLElement, to: number): void {
  const start = performance.now();
  const step = (now: number): void => {
    const t = (now - start) / COUNT_MS;
    el.textContent = countFrame(t, to).toLocaleString("en-US");
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/**
 * The flight chart: bars grow and the flight count runs up the first time it scrolls into view,
 * and hovering, focusing or tapping a bar reads that day out. Reduced motion skips straight to the end.
 * Each bar carries its own readout line (data-readout), baked at build time from content.
 */
export function initChart(root: HTMLElement, motion: Motion): void {
  const chart = root.querySelector<HTMLElement>(".chart");
  const readout = root.querySelector<HTMLElement>("#readout");
  const flights = root.querySelector<HTMLElement>("#flights");
  const group = root.querySelector<HTMLElement>(".bars");
  const bars = Array.from(root.querySelectorAll<HTMLButtonElement>(".bar-col[data-readout]"));
  if (!chart || !readout) return;
  // The result highlight the chart rests on: the worst day, as baked into the HTML.
  const resting = bars.find((b) => b.classList.contains("worst")) ?? bars[0];

  const pick = (bar: HTMLButtonElement): void => {
    readout.textContent = bar.dataset.readout ?? "";
    bars.forEach((b) => b.classList.toggle("on", b === bar));
    group?.classList.add("picking");
  };
  const rest = (): void => {
    group?.classList.remove("picking");
    if (resting) pick(resting);
    group?.classList.remove("picking");
  };
  bars.forEach((bar) => {
    for (const type of ["pointerenter", "focus", "click"]) bar.addEventListener(type, () => pick(bar));
  });
  // A mouse leaving, or focus leaving the chart, returns it to the result. A tap keeps its pick.
  group?.addEventListener("pointerleave", (e) => {
    if ((e as PointerEvent).pointerType === "mouse") rest();
  });
  group?.addEventListener("focusout", (e) => {
    const next = (e as FocusEvent).relatedTarget;
    if (!(next instanceof Node) || !group.contains(next)) rest();
  });

  const to = Number(flights?.dataset.to);
  const settle = (): void => {
    window.setTimeout(() => chart.classList.add("settled"), SETTLE_MS);
  };
  const finish = (): void => {
    chart.classList.add("grown");
    chart.classList.add("settled");
    if (flights && to) flights.textContent = to.toLocaleString("en-US");
  };
  if (motion.isReduced() || typeof IntersectionObserver !== "function") {
    finish();
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      if (motion.isReduced() || !flights || !to) finish();
      else {
        chart.classList.add("grown");
        settle();
        countUp(flights, to);
      }
    },
    { threshold: IN_VIEW },
  );
  io.observe(chart);
}
