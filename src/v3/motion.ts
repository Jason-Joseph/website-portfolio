export interface Motion {
  isReduced(): boolean;
  onChange(fn: (reduced: boolean) => void): void;
}

const QUERY = "(prefers-reduced-motion: reduce)";

/** Follows the OS reduced-motion setting, including changes mid-visit. There is no on-page toggle. */
export function createMotion(win: Window): Motion {
  const mql = typeof win.matchMedia === "function" ? win.matchMedia(QUERY) : null;
  let reduced = mql?.matches ?? false;
  let listeners: ReadonlyArray<(r: boolean) => void> = [];
  const root = win.document.documentElement;

  // JS now owns the setting: the CSS-only OS fallback in base.css stands down.
  root.classList.add("js-motion");
  root.classList.toggle("reduced", reduced);

  mql?.addEventListener?.("change", (e: { matches: boolean }) => {
    reduced = e.matches;
    root.classList.toggle("reduced", reduced);
    listeners.forEach((fn) => fn(reduced));
  });

  return {
    isReduced: () => reduced,
    onChange: (fn) => {
      listeners = [...listeners, fn];
    },
  };
}
