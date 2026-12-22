import type { PanelQuery } from "../content";
import { renderRows } from "./render/hero";

const START_DELAY_MS = 1700;
const TYPE_MS = 38;
const ROW_STAGGER_MS = 140;
const HOLD_MS = 4200;

interface PanelOptions {
  sleep?: (ms: number) => Promise<void>;
}

export interface Panel {
  start(): Promise<void>;
  /** Stop for good. A query cut off part-way is shown complete at once; the visitor owns the panel from now on. */
  stop(): void;
}

const realSleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * The career.sql console's auto-play: types each query into the input, then lists its rows, forever.
 * stop() ends it for good, leaving the current query complete.
 */
export function createPanel(root: HTMLElement, queries: PanelQuery[], opts: PanelOptions = {}): Panel {
  const input = root.querySelector<HTMLInputElement>("#q");
  const meta = root.querySelector<HTMLElement>("#meta");
  const rows = root.querySelector<HTMLElement>("#rows");
  const tabs = Array.from(root.querySelectorAll<HTMLElement>("#tabs [data-tab]"));
  const sleep = opts.sleep ?? realSleep;
  let running = false;
  let stopped = false;
  /** The query being played, so a stop can show it complete instead of half-typed. */
  let current: number | null = null;

  if (!input || !meta || !rows || queries.length === 0) return { start: async () => {}, stop: () => {} };

  const metaText = (q: PanelQuery): string => `${q.rows.length} rows · ${q.meta}`;
  const setTab = (i: number): void => tabs.forEach((t, k) => t.classList.toggle("on", k === i));
  const fill = (q: PanelQuery): void => {
    input.value = q.sql;
    meta.textContent = metaText(q);
    rows.innerHTML = renderRows(q);
  };
  /** Waits, then says whether the visitor stopped the cycle meanwhile. */
  const pause = async (ms: number): Promise<boolean> => {
    await sleep(ms);
    return stopped;
  };
  const appendRow = (q: PanelQuery, r: number): void => {
    rows.insertAdjacentHTML("beforeend", renderRows({ ...q, rows: [q.rows[r]] }).replace('class="row on"', 'class="row"'));
    const el = rows.lastElementChild as HTMLElement;
    void el.offsetWidth; // commit the hidden state so the rise transition runs
    el.classList.add("on");
  };

  /** Type and list one query; true when a stop cut it short. */
  const play = async (q: PanelQuery): Promise<boolean> => {
    input.value = "";
    meta.textContent = "";
    rows.innerHTML = "";
    for (let k = 1; k <= q.sql.length; k++) {
      if (await pause(TYPE_MS)) return true;
      input.value = q.sql.slice(0, k);
    }
    meta.textContent = metaText(q);
    for (let r = 0; r < q.rows.length; r++) {
      if (await pause(ROW_STAGGER_MS)) return true;
      appendRow(q, r);
    }
    return pause(HOLD_MS);
  };

  async function loop(): Promise<void> {
    if (await pause(START_DELAY_MS)) return;
    for (let i = 0; ; i = (i + 1) % queries.length) {
      current = i;
      setTab(i);
      if (await play(queries[i])) return;
    }
  }

  return {
    async start() {
      if (running || stopped) return;
      running = true;
      try {
        await loop();
      } finally {
        running = false;
      }
    },
    stop() {
      if (stopped) return;
      stopped = true;
      // Synchronous, so a keystroke right after the stop is never overwritten by the paused cycle.
      if (running && current !== null) fill(queries[current]);
    },
  };
}
