import type { PanelRow } from "../content";
import type { Content } from "./render/esc";

/** What the career.sql console shows for one query: rows, or one hint line. */
export type QueryResult = { ok: true; table: string; rows: PanelRow[] } | { ok: false; hint: string };

export const MAX_QUERY_LEN = 80;

const GRAMMAR = /^\s*select\s+(\*|\w+)\s+from\s+(\w+)\s*;?\s*$/i;
const PARSE_HINT = "try SELECT impact FROM kpay;";
const JOB_COLUMNS = ["impact", "role", "dates", "tools"] as const;
const EDU_COLUMNS = ["impact", "degree", "dates", "details"] as const;

interface Table {
  name: string;
  columns: readonly string[];
  /** Rows for a column this table has (never called with an unknown one). */
  select(column: string): PanelRow[];
}

/** Every table is derived from content: nothing here is retyped copy. */
function tables(c: Content): Table[] {
  const impact = (name: string): PanelRow[] => c.queryPanel.find((q) => q.tab === name)?.rows ?? [];

  const jobs: Table[] = c.experience.map((e) => {
    const name = e.shortName.toLowerCase();
    return {
      name,
      columns: JOB_COLUMNS,
      select: (col) => {
        if (col === "role") return [{ value: e.role, label: e.company, source: e.location }];
        if (col === "dates") return [{ value: e.dates, label: e.role, source: e.location }];
        if (col === "tools") return (e.toolsV3 ?? []).map((t) => ({ value: t, label: "", source: e.shortName }));
        return impact(name);
      },
    };
  });

  const education: Table = {
    name: "education",
    columns: EDU_COLUMNS,
    select: (col) => {
      if (col === "impact") return impact("education");
      return c.education.map((ed) => {
        const value = col === "degree" ? ed.degree : col === "dates" ? ed.dates : ed.details;
        return { value, label: ed.institution.split(",")[0], source: ed.dates };
      });
    },
  };

  return [...jobs, education];
}

/** Run one `SELECT <column> FROM <table>` against the career. Never throws. */
export function runQuery(c: Content, sql: string): QueryResult {
  if (sql.length > MAX_QUERY_LEN) return { ok: false, hint: PARSE_HINT };
  const m = GRAMMAR.exec(sql);
  if (!m) return { ok: false, hint: PARSE_HINT };

  const column = m[1] === "*" ? "impact" : m[1].toLowerCase();
  const tableName = m[2].toLowerCase();
  const all = tables(c);
  const table = all.find((t) => t.name === tableName);
  if (!table) return { ok: false, hint: `no table "${m[2]}" · try ${all.map((t) => t.name).join(", ")}` };
  if (!table.columns.includes(column)) {
    return { ok: false, hint: `no column "${m[1]}" in ${table.name} · try ${table.columns.join(", ")}` };
  }
  return { ok: true, table: table.name, rows: table.select(column) };
}
