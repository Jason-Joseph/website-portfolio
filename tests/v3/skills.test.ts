import content from "../../src/content";
import { renderSkills } from "../../src/v3/render/sections";
import { driftOffset, initSkills } from "../../src/v3/skills";
import type { Motion } from "../../src/v3/motion";

test("drift spans the overflow plus padding", () => {
  expect(driftOffset(0, 1680, 1080)).toBeCloseTo(0);
  expect(driftOffset(0.5, 1680, 1080)).toBeCloseTo(-324);
  expect(driftOffset(1, 1680, 1080)).toBeCloseTo(-648);
  expect(driftOffset(2, 1680, 1080)).toBeCloseTo(-648);
  expect(driftOffset(-1, 1680, 1080)).toBeCloseTo(0);
});

test("a row that already fits drifts a gentle 80px", () => expect(driftOffset(1, 1000, 1080)).toBeCloseTo(-80));

test("skills render as five numbered cards in one row", () => {
  const h = renderSkills(content);
  expect(h.match(/class="skill-card"/g)).toHaveLength(5);
  expect(h).toContain('<span class="n">01</span>');
  expect(h).toContain('<span class="n">05</span>');
  expect(h).toContain('<div class="skill-track"><div class="skill-row" id="skill-row">');
  expect(h.match(/<h3/g)).toHaveLength(5);
});

test("reduced motion leaves the row untouched", () => {
  document.body.innerHTML = renderSkills(content);
  const motion: Motion = { isReduced: () => true, onChange: () => {} };
  initSkills(motion);
  expect((document.querySelector("#skill-row") as HTMLElement).style.transform).toBe("");
});
