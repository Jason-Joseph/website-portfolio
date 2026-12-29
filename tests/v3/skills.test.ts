import content from "../../src/content";
import { renderSkills } from "../../src/v3/render/sections";
import { pinTop, slideOffset, slideTravel, depthShift, exitFade } from "../../src/v3/skills";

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
  expect(h.match(/class="skill-card glass"/g)).toHaveLength(5);
  expect(h).toContain('<span class="n">01 / 05</span>');
  expect(h).toContain('<span class="n">05 / 05</span>');
  expect(h).toContain('<div class="skill-track"><div class="skill-row" id="skill-row">');
  expect(h.match(/<h3/g)).toHaveLength(5);
});

test("every skill card has one category icon in its footer, decorative only", () => {
  const h = renderSkills(content);
  expect(h.match(/<footer class="skill-foot"><span class="ico" aria-hidden="true"><svg/g)).toHaveLength(5);
  expect(h).not.toContain("mark-bg");
});

test("each card's bar shows its true share of the 21 listed skills, with an item count", () => {
  const total = content.skills.reduce((n, s) => n + s.items.length, 0);
  expect(total).toBe(21);
  const h = renderSkills(content);
  expect(h).toContain(`--share:${(5 / 21) * 100}%`);
  expect(h).toContain('<span class="share-n">5 / 21</span>');
  expect(h).toContain('<span class="pill">5 tools</span>');
  expect(h).toContain('<span class="pill">6 skills</span>');
  expect(h).toContain('<span class="pill">2 languages</span>');
});

test("card content sits on its own layer so it can move against the card", () =>
  expect(renderSkills(content).match(/<div class="skill-depth">/g)).toHaveLength(5));

test("inner layers lag the cards by up to 24px, and the backdrop light drifts at 0.4x", () => {
  expect(depthShift(0, 648)).toBe(0);
  expect(depthShift(-648, 648)).toBe(24);
  expect(depthShift(-324, 648)).toBe(12);
  expect(depthShift(-100, 0)).toBe(0);
});

test("the held section fades as it leaves, instead of cutting away", () => {
  expect(exitFade(0, 900)).toBe(0); // still held
  expect(exitFade(-50, 900)).toBe(0);
  expect(exitFade(112.5, 900)).toBeCloseTo(0.5);
  expect(exitFade(2000, 900)).toBe(1);
});
