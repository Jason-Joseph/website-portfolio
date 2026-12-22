const RESET_MS = 2000;

const clamp01 = (t: number): number => Math.min(1, Math.max(0, t));

/** How far the closing section has risen into view: 0 as its top enters, 1 once it is all on screen or fills it. */
export function riseProgress(top: number, height: number, viewH: number): number {
  return clamp01((viewH - top) / Math.min(height, viewH));
}

function initCopy(section: HTMLElement): void {
  const button = section.querySelector<HTMLButtonElement>("#copy-email");
  const address = section.querySelector<HTMLElement>(".mail a");
  if (!button || !address) return;
  const label = button.textContent;
  let timer = 0;
  const say = (text: string): void => {
    button.textContent = text;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => (button.textContent = label), RESET_MS);
  };
  button.hidden = false;
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(address.textContent ?? "");
      say("Copied");
    } catch {
      // Copying is blocked or unavailable: select the address so it can be copied by hand.
      getSelection()?.selectAllChildren(address);
      say("Selected");
    }
  });
}

/** The closing section: a copy button for the email, and a horizon that rises and brightens as it scrolls in. */
export function initContact(): void {
  const section = document.querySelector<HTMLElement>("#contact");
  if (!section) return;
  initCopy(section);

  let queued = false;
  const frame = (): void => {
    queued = false;
    const r = section.getBoundingClientRect();
    section.style.setProperty("--rise", riseProgress(r.top, r.height, window.innerHeight).toFixed(3).replace(/\.?0+$/, ""));
  };
  const request = (): void => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(frame);
  };
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  request();
}
