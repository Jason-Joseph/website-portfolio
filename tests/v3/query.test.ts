import content from "../../src/content";
import { runQuery } from "../../src/v3/query";

const parseHint = "try SELECT impact FROM kpay;";

test("impact matches the panel rows", () =>
  expect(runQuery(content, "SELECT impact FROM kpay;")).toEqual({ ok: true, table: "kpay", rows: content.queryPanel[0].rows }));

test("case, star and missing semicolon are fine", () =>
  expect(runQuery(content, "select * from BCA")).toEqual({ ok: true, table: "bca", rows: content.queryPanel[1].rows }));

test("tools for bca, whitespace tolerated", () => {
  const r = runQuery(content, "  SELECT   tools   FROM bca ; ");
  expect(r.ok && r.rows.map((x) => x.value)).toEqual(["Power BI", "Excel", "OutSystems"]);
  expect(r.ok && r.rows[0].source).toBe("BCA");
});

test("role for kpay", () =>
  expect(runQuery(content, "SELECT role FROM kpay")).toEqual({
    ok: true,
    table: "kpay",
    rows: [{ value: "Data Analyst Intern", label: "KPay Merchant Service (Singapore) Pte. Ltd.", source: "Singapore" }],
  }));

test("degree for education, one row per school", () => {
  const r = runQuery(content, "SELECT degree FROM education");
  expect(r.ok && r.rows[0]).toEqual({
    value: "Master of Communication, Data and Communication Specialisation",
    label: "National University of Singapore",
    source: "Aug 2025 — Jun 2026",
  });
  expect(r.ok && r.rows[1].label).toBe("University of London");
});

test("unknown table", () =>
  expect(runQuery(content, "SELECT impact FROM kpya")).toEqual({ ok: false, hint: 'no table "kpya" · try kpay, bca, education' }));

test("unknown column", () =>
  expect(runQuery(content, "SELECT salary FROM bca")).toEqual({ ok: false, hint: 'no column "salary" in bca · try impact, role, dates, tools' }));

test("column from another table", () =>
  expect(runQuery(content, "SELECT role FROM education")).toEqual({
    ok: false,
    hint: 'no column "role" in education · try impact, degree, dates, details',
  }));

test("non-select, empty and overlong input", () => {
  for (const s of ["DROP TABLE kpay", "", "x".repeat(81)]) expect(runQuery(content, s)).toEqual({ ok: false, hint: parseHint });
});

test("every v3 tool appears verbatim in that job's highlights", () => {
  for (const e of content.experience) for (const t of e.toolsV3 ?? []) expect(e.highlights.join(" ")).toContain(t);
  expect(content.experience.every((e) => (e.toolsV3 ?? []).length > 0)).toBe(true);
});
