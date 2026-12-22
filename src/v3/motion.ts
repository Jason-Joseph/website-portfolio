export interface Motion {
  isReduced(): boolean;
  onChange(fn: (reduced: boolean) => void): void;
}

const QUERY = "(prefers-reduced-motion: reduce)";

/** One reduced-motion switch: starts from the OS setting, the footer button flips it. Not persisted. */
export function createMotion(win: Window, button: HTMLButtonElement | null): Motion {
  let reduced = typeof win.matchMedia === "function" ? win.matchMedia(QUERY).matches : false;
  let listeners: ReadonlyArray<(r: boolean) => void> = [];

  const apply = (): void => {
    win.document.documentElement.classList.toggle("reduced", reduced);
    button?.setAttribute("aria-pressed", String(reduced));
  };
  apply();

  button?.addEventListener("click", () => {
    reduced = !reduced;
    apply();
    listeners.forEach((fn) => fn(reduced));
  });

  return {
    isReduced: () => reduced,
    onChange: (fn) => {
      listeners = [...listeners, fn];
    },
  };
}
