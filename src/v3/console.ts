import type { Content } from "./render/esc";
import type { Motion } from "./motion";
import type { Panel } from "./panel";
import { runQuery } from "./query";
import { renderHint, renderRows } from "./render/hero";

const NO_META = "—";
const TYPE_MS = 32;

interface ConsoleOptions {
  /** Without motion (or when it is reduced), a tab fills its query at once. */
  motion?: Motion;
  sleep?: (ms: number) => Promise<void>;
}

export interface ConsoleHandle {
  /** Resolves once any typewriter run in progress has finished or been cancelled. */
  idle(): Promise<void>;
}

const realSleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Makes the career.sql query line editable. The first focus, keystroke or tab click
 * stops the auto-play for good; from then on the rows answer whatever the visitor types.
 * A tab click types its query out like a typewriter, then answers it.
 */
export function initConsole(root: HTMLElement, c: Content, panel: Panel, opts: ConsoleOptions = {}): ConsoleHandle {
  const input = root.querySelector<HTMLInputElement>("#q");
  const meta = root.querySelector<HTMLElement>("#meta");
  const rows = root.querySelector<HTMLElement>("#rows");
  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>("#tabs [data-tab]"));
  const sleep = opts.sleep ?? realSleep;
  let run = 0; // bumps on every keystroke or click, so a stale typewriter stops itself
  let pending: Promise<void> = Promise.resolve();
  if (!input || !meta || !rows) return { idle: () => pending };

  const show = (sql: string): void => {
    const result = runQuery(c, sql);
    if (!result.ok) {
      rows.innerHTML = renderHint(result.hint);
      rows.classList.remove("text");
      meta.textContent = NO_META;
      tabs.forEach((t) => t.classList.remove("on"));
      return;
    }
    const entry = c.queryPanel.find((q) => q.tab === result.table);
    const panelMeta = entry?.meta ?? "";
    rows.innerHTML = renderRows({ tab: result.table, sql, meta: panelMeta, rows: result.rows });
    // impact returns the panel's own rows (figures); every other column answers in words.
    rows.classList.toggle("text", result.rows !== entry?.rows);
    meta.textContent = `${result.rows.length} rows · ${panelMeta}`;
    tabs.forEach((t) => t.classList.toggle("on", t.dataset.tab === result.table));
  };

  const typeOut = async (sql: string, id: number): Promise<void> => {
    input.value = "";
    rows.innerHTML = "";
    meta.textContent = "";
    for (let k = 1; k <= sql.length; k++) {
      await sleep(TYPE_MS);
      if (id !== run) return;
      input.value = sql.slice(0, k);
    }
    show(sql);
  };

  input.addEventListener("focus", () => panel.stop());
  input.addEventListener("input", () => {
    run += 1;
    panel.stop();
    show(input.value);
  });
  tabs.forEach((tab) =>
    tab.addEventListener("click", () => {
      run += 1;
      panel.stop();
      const sql = `SELECT impact FROM ${tab.dataset.tab ?? ""};`;
      tabs.forEach((t) => t.classList.toggle("on", t === tab));
      if (!opts.motion || opts.motion.isReduced()) {
        input.value = sql;
        show(sql);
        return;
      }
      pending = typeOut(sql, run);
    }),
  );
  return { idle: () => pending };
}
