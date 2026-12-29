/** Extra travel past the last card, so it settles clear of the track's edge. */
const END_PAD_PX = 48;
/** Width of the track's right-edge fade (must match the mask in sections.css). */
const FADE_PX = 56;
/** The held section keeps clear of the fixed nav, and of the bottom edge on short screens. */
const NAV_CLEAR_PX = 96;
const BOTTOM_CLEAR_PX = 16;
/** A short rest on the last card before the page lets go. */
const HOLD_PX = 200;
/** Share of the remaining distance covered per frame, so stepped mouse wheels still glide. */
const GLIDE = 0.2;
const SNAP_PX = 0.3;
const MOBILE = "(max-width: 720px)";
/** How far each card's content slides against the card over the whole run, for depth. */
export const DEPTH_PX = 24;
/** The backdrop light moves at this share of the cards' speed. */
export const LIGHT_RATE = 0.4;

/** The section fades over this share of the screen height once the page lets go. */
const EXIT_SHARE = 0.25;

/** 0 while held; rises to 1 as the released section travels `past` px up the screen. */
export function exitFade(past: number, viewH: number): number {
  return past <= 0 ? 0 : Math.min(1, past / (viewH * EXIT_SHARE));
}

/** The inner layer's lag behind its card: 0 at the start, DEPTH_PX once the row has travelled all the way. */
export function depthShift(offset: number, travel: number): number {
  return travel && offset ? Math.round((-offset / travel) * DEPTH_PX * 100) / 100 : 0;
}

/** How far the row must slide to show its last card; 0 when every card already fits. */
export function slideTravel(rowW: number, visibleW: number): number {
  return rowW > visibleW ? rowW - visibleW + END_PAD_PX : 0;
}

/** Row offset while held: one pixel sideways per pixel scrolled since the section locked in place. */
export function slideOffset(stageTop: number, top: number, travel: number): number {
  return -Math.min(travel, Math.max(0, top - stageTop));
}

/** Where the held section rests: centred, clear of the nav, with the cards always fully on screen. */
export function pinTop(pinH: number, viewH: number): number {
  return Math.min(Math.max((viewH - pinH) / 2, NAV_CLEAR_PX), viewH - pinH - BOTTOM_CLEAR_PX);
}

/**
 * Skill cards take over the scroll: the section holds still (position: sticky inside a taller stage)
 * while scrolling slides the cards sideways, and the page only moves on once the last card has shown.
 * It is ordinary page scrolling throughout, so wheel, touch, keyboard and scrollbar all work.
 * Phones get a native swipe instead.
 */
export function initSkills(): void {
  const stage = document.querySelector<HTMLElement>("#skill-stage");
  const pin = stage?.querySelector<HTMLElement>(".skill-pin");
  const track = stage?.querySelector<HTMLElement>(".skill-track");
  const row = stage?.querySelector<HTMLElement>("#skill-row");
  if (!stage || !pin || !track || !row) return;
  const light = stage.querySelector<HTMLElement>(".skill-light");

  const mobile = typeof window.matchMedia === "function" ? window.matchMedia(MOBILE) : null;
  let travel = 0;
  let top = 0;
  let x = 0;
  let queued = false;

  const frame = (): void => {
    queued = false;
    const box = stage.getBoundingClientRect();
    const target = slideOffset(box.top, top, travel);
    // Once released, the section dims and sinks back a touch, so Education arrives into calm space.
    const fade = travel ? exitFade(top + pin.offsetHeight - box.bottom, window.innerHeight) : 0;
    pin.style.opacity = fade ? (1 - 0.75 * fade).toFixed(3) : "";
    pin.style.transform = fade ? `scale(${(1 - 0.03 * fade).toFixed(4)})` : "";
    x = Math.abs(target - x) < SNAP_PX ? target : x + (target - x) * GLIDE;
    row.style.transform = travel ? `translate3d(${x.toFixed(1)}px,0,0)` : "";
    // Parallax: content lags its glass, and the light behind drifts slower than the cards.
    row.style.setProperty("--depth", `${depthShift(x, travel)}px`);
    if (light) light.style.transform = travel ? `translate3d(${(x * LIGHT_RATE).toFixed(1)}px,0,0)` : "";
    if (x !== target) request();
  };
  const request = (): void => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(frame);
  };
  const measure = (): void => {
    const padLeft = parseFloat(getComputedStyle(track).paddingLeft) || 0;
    travel = mobile?.matches ? 0 : slideTravel(row.scrollWidth, track.clientWidth - padLeft - FADE_PX);
    top = pinTop(pin.offsetHeight, window.innerHeight);
    pin.style.top = `${top}px`;
    stage.style.height = travel ? `${pin.offsetHeight + travel + HOLD_PX}px` : "";
    request();
  };

  // Phones swipe natively: the same inner shift follows the swipe.
  track.addEventListener(
    "scroll",
    () => {
      if (!mobile?.matches) return;
      const max = track.scrollWidth - track.clientWidth;
      row.style.setProperty("--depth", `${depthShift(-track.scrollLeft, max)}px`);
    },
    { passive: true },
  );
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", measure);
  // Fonts arriving late change the section's height.
  if (typeof ResizeObserver === "function") new ResizeObserver(measure).observe(pin);
  measure();
}
