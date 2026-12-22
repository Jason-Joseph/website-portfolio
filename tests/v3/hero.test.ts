import content from "../../src/content";
import { renderHero, renderHint } from "../../src/v3/render/hero";

const h = renderHero(content);

test("headline splits into six words with the second line italic", () => {
  expect(h.match(/class="w"/g)!.length).toBe(6);
  expect(h).toMatch(/<em>.*Decisions.*easier\..*<\/em>/s);
});

test("eyebrow escapes the ampersand", () =>
  expect(h).toContain("Data Analyst · Fintech &amp; Banking · Singapore"));

test("intro is the first clause of the tagline", () =>
  expect(h).toContain("Two years of fintech and banking analytics across Singapore and Indonesia."));

test("first query is already in the HTML", () => {
  expect(h).toContain("SELECT impact FROM kpay;");
  expect(h).toContain("3 rows · Singapore · 2025–26");
  expect(h).toContain("10,000+");
  expect(h).toContain("pricing &amp; routing");
});

test("no portrait", () => expect(h).not.toMatch(/<img/));

test("the cycling rows are not a live region, so screen readers are not interrupted", () => {
  expect(renderHero(content)).not.toContain("aria-live");
});

test("the query is an editable input that already holds the first query", () => {
  expect(h).toContain('<input id="q" class="q" type="text" value="SELECT impact FROM kpay;" maxlength="80"');
  expect(h).toContain('aria-label="Edit the query"');
  expect(h).toContain("editable · try SELECT tools FROM bca");
});

test("tabs are buttons, the first one on", () => {
  expect(h).toContain('<button type="button" class="on" data-tab="kpay">kpay</button>');
  expect(h.match(/<button type="button"[^>]*data-tab=/g)).toHaveLength(3);
});

test("a hint row escapes what the visitor typed", () =>
  expect(renderHint('no table "<b>"')).toBe('<div class="row on miss"><span class="lbl">no table &quot;&lt;b&gt;&quot;</span></div>'));
