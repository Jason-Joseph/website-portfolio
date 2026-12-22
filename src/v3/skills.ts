import type { Motion } from "./motion";

/** Extra travel past the last card, so it settles clear of the track's faded edge. */
const END_PAD_PX = 48;
/** A row that already fits still drifts this far, so the motion reads as intentional. */
const GENTLE_PX = 80;
const MOBILE = "(max-width: 720px)";

const clamp01 = (t: number): number => Math.min(1, Math.max(0, t));

/** Sideways offset for scroll progress 0..1 through the section: the whole overflow, plus a little. */
export function driftOffset(progress: number, rowW: number, trackW: number): number {
  const travel = rowW > trackW ? rowW - trackW + END_PAD_PX : GENTLE_PX;
  return -travel * clamp01(progress);
}

/**
 * Skill cards drift sideways as the section scrolls past (no pinning).
 * Only while the section is on screen; never under reduced motion; phones get a native swipe instead.
 */
export function initSkills(motion: Motion): void {
  const section = document.querySelector<HTMLElement>("#skills");
  const track = section?.querySelector<HTMLElement>(".skill-track");
  const row = document.querySelector<HTMLElement>("#skill-row");
  if (!section || !track || !row || motion.isReduced()) return;

  const mobile = typeof window.matchMedia === "function" ? window.matchMedia(MOBILE) : null;
  let visible = typeof IntersectionObserver !== "function";
  let queued = false;

  const frame = (): void => {
    queued = false;
    if (motion.isReduced() || mobile?.matches) {
      row.style.transform = "";
      return;
    }
    const rect = section.getBoundingClientRect();
    const progress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
    const x = driftOffset(progress, row.scrollWidth, track.clientWidth);
    row.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
  };
  const request = (): void => {
    if (!visible || queued) return;
    queued = true;
    requestAnimationFrame(frame);
  };

  if (!visible) {
    new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      request();
    }).observe(section);
  }
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  motion.onChange(request);
  request();
}
