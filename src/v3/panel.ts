import type { PanelQuery } from "../content";
import type { Motion } from "./motion";
import { renderRows } from "./render/hero";

const START_DELAY_MS = 1700;
const TYPE_MS = 38;
const ROW_STAGGER_MS = 140;
const HOLD_MS = 4200;

interface PanelOptions {
  motion: Motion;
  sleep?: (ms: number) => Promise<void>;
}

export interface Panel {
  start(): Promise<void>;
}

const realSleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * The career.sql console: types each query, then lists its rows, forever.
 * The moment motion is reduced it shows the current query complete and stops.
 */
export function createPanel(root: HTMLElement, queries: PanelQuery[], opts: PanelOptions): Panel {
  const typed = root.querySelector<HTMLElement>("#typed");
  const meta = root.querySelector<HTMLElement>("#meta");
  const rows = root.querySelector<HTMLElement>("#rows");
  const tabs = Array.from(root.querySelectorAll<HTMLElement>("#tabs span"));
  const sleep = opts.sleep ?? realSleep;
  let running = false;

  if (!typed || !meta || !rows || queries.length === 0) return { start: async () => {} };

  const metaText = (q: PanelQuery): string => `${q.rows.length} rows · ${q.meta}`;
  const setTab = (i: number): void => tabs.forEach((t, k) => t.classList.toggle("on", k === i));
  const fill = (q: PanelQuery): void => {
    typed.textContent = q.sql;
    meta.textContent = metaText(q);
    rows.innerHTML = renderRows(q);
  };
  /** Sleep, then report whether motion was reduced meanwhile. */
  const interrupted = async (ms: number): Promise<boolean> => {
    await sleep(ms);
    return opts.motion.isReduced();
  };
  const appendRow = (q: PanelQuery, r: number): void => {
    rows.insertAdjacentHTML("beforeend", renderRows({ ...q, rows: [q.rows[r]] }).replace('class="row on"', 'class="row"'));
    const el = rows.lastElementChild as HTMLElement;
    void el.offsetWidth; // commit the hidden state so the rise transition runs
    el.classList.add("on");
  };

  /** Type and list one query; false once motion is reduced (the query is then shown complete). */
  const play = async (q: PanelQuery): Promise<boolean> => {
    typed.textContent = "";
    meta.textContent = "";
    rows.innerHTML = "";
    for (let k = 1; k <= q.sql.length; k++) {
      if (await interrupted(TYPE_MS)) return false;
      typed.textContent = q.sql.slice(0, k);
    }
    meta.textContent = metaText(q);
    for (let r = 0; r < q.rows.length; r++) {
      if (await interrupted(ROW_STAGGER_MS)) return false;
      appendRow(q, r);
    }
    return !(await interrupted(HOLD_MS));
  };

  async function loop(): Promise<void> {
    if (opts.motion.isReduced() || (await interrupted(START_DELAY_MS))) {
      setTab(0);
      fill(queries[0]);
      return;
    }
    for (let i = 0; ; i = (i + 1) % queries.length) {
      setTab(i);
      if (!(await play(queries[i]))) {
        fill(queries[i]);
        return;
      }
    }
  }

  return {
    async start() {
      if (running) return;
      running = true;
      try {
        await loop();
      } finally {
        running = false;
      }
    },
  };
}
