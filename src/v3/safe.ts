/**
 * Run one page enhancement in isolation. The page is already complete as baked HTML,
 * so a failure here costs only that enhancement: it is reported, and the next one still runs.
 */
export function safeInit(name: string, fn: () => void): void {
  try {
    fn();
  } catch (err) {
    console.error(`[v3] ${name} failed`, err);
  }
}
