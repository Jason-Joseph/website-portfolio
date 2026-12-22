import content from "../../src/content";
import { renderFlight } from "../../src/v3/render/signal";
import { renderWork, pickWork, cardView } from "../../src/v3/render/work";
import { renderPage } from "../../src/v3/render/page";

test("bars are labelled buttons on a zero baseline", () => {
  const h = renderFlight(content);
  expect(h.match(/<button type="button" class="bar-col/g)).toHaveLength(7);
  expect(h).toContain('aria-label="Friday, 44.9 minutes average delay"');
  expect(h).toContain(`--h:${(44.9 / 50) * 100}%`);
  expect(h).toContain('<p class="readout" id="readout" aria-live="polite">Fri · 44.9 min average delay</p>');
  expect(h).toContain('id="flights" data-to="11759899">11,759,899</span>');
  expect(h).not.toMatch(/tower|city/i);
  expect(h).not.toContain("aria-hidden=\"true\"><div class=\"axis\"");
  expect(h).not.toContain("<table");
});

test("work lists five cards in content order, none hidden", () =>
  expect(pickWork(content.projects).map((p) => p.title)).toEqual([
    "Superstore Sales & Profit Analysis",
    "Customer Retention Analytics",
    "This Portfolio Site",
    "Unfold — A Conversation Card Game",
    "Kaching — Telegram Budget Tracker",
  ]));

test("work opens on the flight block, then the cards", () => {
  const h = renderWork(content);
  expect(h.indexOf('id="signal"')).toBeLessThan(h.indexOf('class="card '));
  expect(h.match(/class="card /g)).toHaveLength(5);
  expect(h.match(/span-2/g)).toHaveLength(3);
  expect(h.match(/span-3/g)).toHaveLength(2);
  expect(h).not.toMatch(/Agentic OS|Vehicle Price|Churn Clustering/);
  expect(h).not.toContain('class="more"');
});

test("card images are lazy, async and sized", () =>
  expect(renderWork(content)).toContain('width="384" height="240" loading="lazy" decoding="async"'));

test("the page has one #signal, inside #work", () => {
  const h = renderPage(content);
  expect(h.match(/id="signal"/g)).toHaveLength(1);
  expect(h.indexOf('id="work"')).toBeLessThan(h.indexOf('id="signal"'));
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

test("card images offer the full-size image for wide cards and sharp screens", () => {
  const h = renderWork(content);
  expect(h).toContain('srcset="/thumbs/kaching-cover.webp 384w, /projects/kaching-cover.jpg 960w"');
  expect(h).toContain('sizes="(max-width: 900px) 100vw, 540px"');
  expect(h).toContain('sizes="(max-width: 900px) 100vw, 360px"');
});
