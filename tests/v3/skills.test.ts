import content from "../../src/content";
import { renderSkills } from "../../src/v3/render/sections";
import { pinTop, slideOffset, slideTravel } from "../../src/v3/skills";

test("travel is the overflow plus padding, and nothing when the row already fits", () => {
  expect(slideTravel(1680, 1080)).toBe(648);
  expect(slideTravel(1000, 1080)).toBe(0);
});

test("cards slide one pixel per pixel scrolled, only while the section is held", () => {
  expect(slideOffset(300, 100, 648)).toBeCloseTo(0); // not there yet
  expect(slideOffset(100, 100, 648)).toBeCloseTo(0);
  expect(slideOffset(-200, 100, 648)).toBe(-300);
  expect(slideOffset(-2000, 100, 648)).toBe(-648); // finished
});

test("the held section is centred, clear of the nav, and never cuts the cards off on a short screen", () => {
  expect(pinTop(400, 900)).toBe(250);
  expect(pinTop(700, 800)).toBe(84);
  expect(pinTop(420, 390)).toBe(-46);
});

test("skills render as five numbered cards in one row", () => {
  const h = renderSkills(content);
  expect(h.match(/class="skill-card"/g)).toHaveLength(5);
  expect(h).toContain('<span class="n">01</span>');
  expect(h).toContain('<span class="n">05</span>');
  expect(h).toContain('<div class="skill-track"><div class="skill-row" id="skill-row">');
  expect(h.match(/<h3/g)).toHaveLength(5);
});

test("every skill card carries its category icon, decorative only", () => {
  const h = renderSkills(content);
  expect(h.match(/<span class="ico" aria-hidden="true"><svg/g)).toHaveLength(5);
  expect(h.match(/<svg class="mark-bg" aria-hidden="true"/g)).toHaveLength(5);
});
