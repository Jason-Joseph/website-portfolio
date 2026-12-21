import content, { FEATURED_PROJECTS } from "../../src/content";

const sources = [
  ...content.experience.flatMap((e) => e.highlights),
  ...content.education.flatMap((e) => [e.degree, e.details, e.institution]),
].join("\n");

test("every query panel value appears verbatim in the CV entries", () => {
  for (const q of content.queryPanel) for (const r of q.rows) expect(sources).toContain(r.value);
});

test("query panel has the three approved queries in order", () => {
  expect(content.queryPanel.map((q) => q.tab)).toEqual(["kpay", "bca", "education"]);
  expect(content.queryPanel[0].sql).toBe("SELECT impact FROM kpay;");
});

test("signal worst/best lines name the days the data marks", () => {
  expect(content.signal.days[content.signal.worstIndex].day).toBe("Fri");
  expect(content.signal.days[content.signal.bestIndex].day).toBe("Sat");
  expect(content.signal.lines.worst).toMatch(/^Friday/);
  expect(content.signal.lines.best).toMatch(/^Saturday/);
});

test("v3 portfolio entry no longer mentions the city", () => {
  const p = content.projects.find((x) => x.title === "This Portfolio Site")!;
  expect(p.descriptionV3).toMatch(/^The site you're on: a dark, type-led page/);
  expect(p.descriptionV3).not.toMatch(/city|three\.js/i);
});

test("featured count unchanged", () => expect(FEATURED_PROJECTS).toBe(3));
