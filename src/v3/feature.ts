/** Index of the chapter playing at time `t`: the last one whose start has passed. */
export function activeChapter(t: number, starts: number[]): number {
  let i = 0;
  starts.forEach((s, k) => {
    if (t >= s) i = k;
  });
  return i;
}

/** How far through its chapter the film is (0 to 1); the last chapter runs to the end of the film. */
export function chapterProgress(t: number, starts: number[], duration: number): number {
  const i = activeChapter(t, starts);
  const from = starts[i];
  const to = starts[i + 1] ?? duration;
  return to > from ? Math.min(1, Math.max(0, (t - from) / (to - from))) : 0;
}

/** Chapters jump the film and follow it as it plays. The film is only fetched once someone asks for it. */
export function initFeature(): void {
  const film = document.querySelector<HTMLVideoElement>("#feature-film");
  const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>("#feature .chapter"));
  if (!film || !buttons.length) return;
  const starts = buttons.map((b) => Number(b.dataset.t) || 0);

  const paint = (): void => {
    const t = film.currentTime;
    const on = activeChapter(t, starts);
    const p = chapterProgress(t, starts, film.duration || starts[starts.length - 1] + 1);
    buttons.forEach((b, i) => {
      b.classList.toggle("on", i === on);
      b.style.setProperty("--p", i === on ? p.toFixed(3) : "0");
    });
  };
  buttons.forEach((b, i) =>
    b.addEventListener("click", () => {
      const jump = (): void => {
        film.currentTime = starts[i];
        film.play().catch((err: unknown) => console.error("[v3] film failed to play", err));
      };
      if (film.readyState >= 1) jump();
      else {
        film.addEventListener("loadedmetadata", jump, { once: true });
        film.load();
      }
    }),
  );
  document.querySelector<HTMLButtonElement>("#feature-play")?.addEventListener("click", () => {
    film.play().catch((err: unknown) => console.error("[v3] film failed to play", err));
  });
  film.addEventListener("timeupdate", paint);
  film.addEventListener("seeked", paint);
}
