/** sessionStorage flag: the loading screen has played in this visit. Also read by the head script in v3/index.html. */
export const BOOT_KEY = "jjt-boot";
/** The tile shows for at least this long, so it reads as an intro and not a flicker. */
export const BOOT_MIN_MS = 1200;
/** And never longer than this, however slow the page. */
export const BOOT_MAX_MS = 1600;
/** Time for the tile to fly into the nav logo while the screen fades. */
const LEAVE_MS = 700;

interface Store {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/** Play only on the first page view of a visit, and never where storage is unavailable. */
export function shouldBoot(store: Store | null): boolean {
  return store ? store.getItem(BOOT_KEY) === null : false;
}

/** How much longer to wait once the page has loaded, `elapsed` ms after navigation began. */
export function bootDelay(elapsed: number): number {
  return Math.max(0, BOOT_MIN_MS - elapsed);
}

/** Fly the tile onto the nav logo, fade the screen, then hand the page over. Any key or tap skips ahead. */
export function initBoot(): void {
  const html = document.documentElement;
  const boot = document.querySelector<HTMLElement>("#boot");
  const tile = boot?.querySelector<HTMLElement>(".boot-tile");
  if (!boot || !tile || !html.classList.contains("booting")) return;
  try {
    sessionStorage.setItem(BOOT_KEY, "1");
  } catch {
    /* storage blocked: it simply plays again next time */
  }
  let done = false;
  const finish = (): void => {
    if (done) return;
    done = true;
    const to = document.querySelector<HTMLElement>("nav .mark svg")?.getBoundingClientRect();
    const from = tile.getBoundingClientRect();
    if (to && from.width) {
      const dx = to.left + to.width / 2 - (from.left + from.width / 2);
      const dy = to.top + to.height / 2 - (from.top + from.height / 2);
      tile.style.setProperty("--fly", `translate(${dx}px, ${dy}px) scale(${to.width / from.width})`);
    }
    html.classList.add("boot-out");
    window.setTimeout(() => html.classList.remove("booting", "boot-out"), LEAVE_MS);
  };
  const ready = (): void => void window.setTimeout(finish, bootDelay(performance.now()));
  if (document.readyState === "complete") ready();
  else window.addEventListener("load", ready, { once: true });
  window.setTimeout(finish, Math.max(0, BOOT_MAX_MS - performance.now()));
  for (const type of ["keydown", "pointerdown", "wheel", "touchstart"])
    window.addEventListener(type, finish, { once: true, passive: true });
}
