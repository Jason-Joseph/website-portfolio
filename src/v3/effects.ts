import type { Motion } from "./motion";

export interface Tilt {
  x: number;
  y: number;
}

export interface PanelPose {
  rx: number;
  ry: number;
  sc: number;
}

const START_TILT_DEG = 24;
const START_SCALE = 0.92;
const FLATTEN_AT_VIEWPORTS = 0.6;
const TILT_Y_RANGE = 6;
const TILT_X_RANGE = -4;
const LERP = 0.08;
const MAGNET_X = 0.25;
const MAGNET_Y = 0.35;
const NAV_SCROLLED_PX = 24;

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

/** The panel's pose: tilted back at the top, flat after 60% of a screen, plus the cursor tilt. */
export function panelTransform(scrollY: number, viewportH: number, tilt: Tilt, reduced: boolean): PanelPose {
  if (reduced) return { rx: 0, ry: 0, sc: 1 };
  const p = clamp(scrollY / (FLATTEN_AT_VIEWPORTS * viewportH), 0, 1);
  const ease = 1 - (1 - p) ** 3;
  return {
    rx: START_TILT_DEG * (1 - ease) + tilt.x,
    ry: tilt.y,
    sc: START_SCALE + (1 - START_SCALE) * ease,
  };
}

function initMagnetic(motion: Motion): void {
  document.querySelectorAll<HTMLElement>(".magnetic").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      if (motion.isReduced()) return;
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * MAGNET_X;
      const dy = (e.clientY - (r.top + r.height / 2)) * MAGNET_Y;
      el.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    el.addEventListener("pointerleave", () => {
      el.style.transform = "";
    });
  });
}

/** Cards keep the cursor position in --cx/--cy, for the soft light their hover draws there. */
export function initCardLight(): void {
  document.querySelectorAll<HTMLElement>(".card, .skill-card").forEach((el) => {
    el.addEventListener(
      "pointermove",
      (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--cx", `${e.clientX - r.left}px`);
        el.style.setProperty("--cy", `${e.clientY - r.top}px`);
      },
      { passive: true },
    );
  });
}

function initNav(): void {
  const nav = document.querySelector("nav");
  if (!nav) return;
  const update = (): void => {
    nav.classList.toggle("scrolled", window.scrollY > NAV_SCROLLED_PX);
  };
  window.addEventListener("scroll", update, { passive: true });
  update();
}

/** Cursor-lit grid, panel tilt and sheen, magnetic buttons, frosted nav. */
export function initEffects(motion: Motion): void {
  const root = document.documentElement;
  const panel = document.querySelector<HTMLElement>("#panel");
  const target: Tilt = { x: 0, y: 0 };
  let tilt: Tilt = { x: 0, y: 0 };

  window.addEventListener(
    "pointermove",
    (e) => {
      if (motion.isReduced()) return;
      root.style.setProperty("--mx", `${e.clientX}px`);
      root.style.setProperty("--my", `${e.clientY}px`);
      target.y = (e.clientX / window.innerWidth - 0.5) * TILT_Y_RANGE;
      target.x = (e.clientY / window.innerHeight - 0.5) * TILT_X_RANGE;
      if (panel) {
        const r = panel.getBoundingClientRect();
        panel.style.setProperty("--px", `${e.clientX - r.left}px`);
        panel.style.setProperty("--py", `${e.clientY - r.top}px`);
      }
    },
    { passive: true },
  );

  initMagnetic(motion);
  initNav();
  if (!panel) return;

  // The pose loop runs only while the panel is on screen, so the page idles once you scroll past it.
  let visible = typeof IntersectionObserver !== "function";
  let looping = false;
  const frame = (): void => {
    if (!visible) {
      looping = false;
      return;
    }
    const reduced = motion.isReduced();
    tilt = reduced
      ? { x: 0, y: 0 }
      : { x: tilt.x + (target.x - tilt.x) * LERP, y: tilt.y + (target.y - tilt.y) * LERP };
    const pose = panelTransform(window.scrollY, window.innerHeight, tilt, reduced);
    panel.style.setProperty("--rx", `${pose.rx}deg`);
    panel.style.setProperty("--ry", `${pose.ry}deg`);
    panel.style.setProperty("--sc", `${pose.sc}`);
    requestAnimationFrame(frame);
  };
  const run = (): void => {
    if (looping) return;
    looping = true;
    requestAnimationFrame(frame);
  };
  if (!visible) {
    new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      if (visible) run();
    }).observe(panel);
  }
  run();
}
