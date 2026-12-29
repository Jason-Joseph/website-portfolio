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
/** Below this gap (degrees) the panel counts as at rest and its loop sleeps. */
const SETTLE_DEG = 0.01;
const LERP = 0.08;
const MAGNET_X = 0.25;
const MAGNET_Y = 0.35;
const NAV_SCROLLED_PX = 24;

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

/** The panel's pose: tilted back at the top, flat after 60% of a screen, plus the cursor tilt. */
export function panelTransform(scrollY: number, viewportH: number, tilt: Tilt): PanelPose {
  const p = clamp(scrollY / (FLATTEN_AT_VIEWPORTS * viewportH), 0, 1);
  const ease = 1 - (1 - p) ** 3;
  return {
    rx: START_TILT_DEG * (1 - ease) + tilt.x,
    ry: tilt.y,
    sc: START_SCALE + (1 - START_SCALE) * ease,
  };
}

function initMagnetic(): void {
  document.querySelectorAll<HTMLElement>(".magnetic").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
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

/** Everything a visitor reads or clicks below the hero, plus the console: the cursor light goes out over these. */
const CONTENT = "nav, .panel, .label, .sec h2, .profile, .job, .flight, .card, .skill-card, .edu, .mail, .ends, .foot";

/** The cursor light belongs to the empty background only. */
export function initLightGate(): void {
  document.addEventListener(
    "pointerover",
    (e) => {
      const over = e.target instanceof Element && e.target.closest(CONTENT) !== null;
      document.documentElement.classList.toggle("over-content", over);
    },
    { passive: true },
  );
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

/** Cursor-lit grid, panel tilt, magnetic buttons, frosted nav. */
export function initEffects(): void {
  const panel = document.querySelector<HTMLElement>("#panel");
  const target: Tilt = { x: 0, y: 0 };
  let tilt: Tilt = { x: 0, y: 0 };

  const spot = document.querySelector<HTMLElement>(".spot");
  const lit = document.querySelector<HTMLElement>(".grid-lit");
  const litGrid = lit?.querySelector<HTMLElement>("i");
  let px = 0;
  let py = 0;
  let lightQueued = false;
  // Move the light as layers (transform only) once per frame, however fast the pointer events come.
  const placeLight = (): void => {
    lightQueued = false;
    if (spot) spot.style.transform = `translate3d(${px - spot.offsetWidth / 2}px,${py - spot.offsetHeight / 2}px,0)`;
    if (lit && litGrid) {
      const x = px - lit.offsetWidth / 2;
      const y = py - lit.offsetHeight / 2;
      lit.style.transform = `translate3d(${x}px,${y}px,0)`;
      litGrid.style.transform = `translate3d(${-x}px,${-y}px,0)`;
    }
  };
  window.addEventListener(
    "pointermove",
    (e) => {
      px = e.clientX;
      py = e.clientY;
      if (!lightQueued) {
        lightQueued = true;
        requestAnimationFrame(placeLight);
      }
      target.y = (e.clientX / window.innerWidth - 0.5) * TILT_Y_RANGE;
      target.x = (e.clientY / window.innerHeight - 0.5) * TILT_X_RANGE;
    },
    { passive: true },
  );

  initMagnetic();
  initNav();
  if (!panel) return;

  // The pose loop runs only while the panel is on screen, so the page idles once you scroll past it.
  let visible = typeof IntersectionObserver !== "function";
  let looping = false;
  let lastY = -1;
  const frame = (): void => {
    const settled = Math.abs(target.x - tilt.x) < SETTLE_DEG && Math.abs(target.y - tilt.y) < SETTLE_DEG && window.scrollY === lastY;
    // Sleep when off screen or at rest; pointer moves and scrolling wake it.
    if (!visible || settled) {
      looping = false;
      return;
    }
    lastY = window.scrollY;
    tilt = { x: tilt.x + (target.x - tilt.x) * LERP, y: tilt.y + (target.y - tilt.y) * LERP };
    const pose = panelTransform(window.scrollY, window.innerHeight, tilt);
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
  window.addEventListener("pointermove", run, { passive: true });
  window.addEventListener("scroll", run, { passive: true });
  if (!visible) {
    new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      if (visible) run();
    }).observe(panel);
  }
  run();
}

/** Sections marked for an entrance get `.in` once a fifth of them is on screen (at once where the observer is missing). */
export function initReveal(ids: string[] = ["education"]): void {
  const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => el !== null);
  if (typeof IntersectionObserver !== "function") {
    els.forEach((el) => el.classList.add("in"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        io.unobserve(e.target);
      }),
    { threshold: 0.2 },
  );
  els.forEach((el) => io.observe(el));
}
