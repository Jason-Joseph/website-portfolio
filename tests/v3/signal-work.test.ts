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

test("work lists four cards in content order; Kaching has its own feature block", () =>
  expect(pickWork(content.projects).map((p) => p.title)).toEqual([
    "Superstore Sales & Profit Analysis",
    "Customer Retention Analytics",
    "This Portfolio Site",
    "Unfold — A Conversation Card Game",
  ]));

test("work opens on the Kaching film, then the flight block, then the cards two by two", () => {
  const h = renderWork(content);
  expect(h.indexOf('id="feature"')).toBeLessThan(h.indexOf('id="signal"'));
  expect(h.indexOf('id="signal"')).toBeLessThan(h.indexOf('class="card '));
  expect(h.match(/class="card /g)).toHaveLength(4);
  expect(h).not.toMatch(/span-2/);
  expect(h.match(/span-3/g)).toHaveLength(4);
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

test("card images offer the full-size image for sharp screens", () => {
  const h = renderWork(content);
  expect(h).toContain('srcset="/thumbs/superstore_correlation.webp 384w, /projects/superstore_correlation.png 960w"');
  expect(h).toContain('sizes="(max-width: 900px) 100vw, 540px"');
});

test("the Kaching feature plays its film only on request, with chapters to jump to", () => {
  const h = renderWork(content);
  const kaching = content.projects.find((p) => p.featureV3)!;
  expect(h).toContain('<video id="feature-film" controls playsinline preload="none" poster="/media/kaching-poster.webp"');
  expect(h).toContain('<source src="/media/kaching-demo.mp4" type="video/mp4">');
  expect(h.match(/<button type="button" class="chapter[^"]*" data-t="/g)).toHaveLength(4);
  for (const t of [3, 13, 24, 34]) expect(h).toContain(`data-t="${t}"`);
  expect(h).toContain("<h3>Kaching</h3>");
  expect(h).toContain(kaching.descriptionV3);
  expect(h).toContain(`href="${kaching.link}"`);
  expect(h).toContain("Ask me for a demo");
  expect(h).not.toContain("Telegram Budget Tracker");
  // the call to action sits with the story, beside a play button; the stack is not shown
  expect(h).toMatch(/<p class="lede">[^<]*<\/p>\s*<div class="feature-ctas"><a class="btn btn-solid magnetic" href="[^"]+">Ask me for a demo<\/a><button type="button" class="btn btn-ghost" id="feature-play">/);
  expect(h).toContain("Watch the film · 0:59");
  expect(h).not.toMatch(/Supabase|class="stack"/);
});
