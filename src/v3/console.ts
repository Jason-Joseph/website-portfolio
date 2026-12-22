import type { Content } from "./render/esc";
import type { Panel } from "./panel";
import { runQuery } from "./query";
import { renderHint, renderRows } from "./render/hero";

const NO_META = "—";

/**
 * Makes the career.sql query line editable. The first focus, keystroke or tab click
 * stops the auto-play for good; from then on the rows answer whatever the visitor types.
 */
export function initConsole(root: HTMLElement, c: Content, panel: Panel): void {
  const input = root.querySelector<HTMLInputElement>("#q");
  const meta = root.querySelector<HTMLElement>("#meta");
  const rows = root.querySelector<HTMLElement>("#rows");
  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>("#tabs [data-tab]"));
  if (!input || !meta || !rows) return;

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

  input.addEventListener("focus", () => panel.stop());
  input.addEventListener("input", () => {
    panel.stop();
    show(input.value);
  });
  tabs.forEach((tab) =>
    tab.addEventListener("click", () => {
      panel.stop();
      input.value = `SELECT impact FROM ${tab.dataset.tab ?? ""};`;
      show(input.value);
    }),
  );
}
