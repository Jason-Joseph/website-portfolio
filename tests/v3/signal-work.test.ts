import content from "../../src/content";
import { renderSignal } from "../../src/v3/render/signal";
import { renderWork, pickWork, cardView } from "../../src/v3/render/work";

test("bars start from zero: height is minutes over axisMax", () => {
  const h = renderSignal(content);
  expect(h).toContain(`--h:${(44.9 / 50) * 100}%`);
  expect(h).toContain("11,759,899");
  expect(h).not.toMatch(/tower|city/i);
});

test("work features three non-story projects and lists five more", () => {
  const { featured, more } = pickWork(content.projects);
  expect(featured.map((p) => p.title)).toEqual([
    "Superstore Sales & Profit Analysis",
    "Customer Retention Analytics",
    "This Portfolio Site",
  ]);
  expect(more).toHaveLength(5);
  expect([...featured, ...more].some((p) => p.story)).toBe(false);
});

test("portfolio card uses v3 copy and never the v2 cover", () => {
  const p = content.projects.find((x) => x.title === "This Portfolio Site")!;
  const v = cardView(p);
  expect(v.description).toBe(p.descriptionV3);
  expect(v.tags).toEqual(["Claude Code", "TypeScript", "Vite"]);
  expect(v.image).toBe("/projects/portfolio-v3-cover.jpg");
  const html = renderWork(content);
  expect(html).toContain("/thumbs/portfolio-v3-cover.webp");
  expect(html).not.toContain("portfolio-cover.webp");
});
