import content from "../../src/content";
import { renderExperience, renderSkills, renderEducation, renderContact } from "../../src/v3/render/sections";
import { renderPage } from "../../src/v3/render/page";

test("experience shows both roles in order with every highlight", () => {
  const h = renderExperience(content);
  expect(h.indexOf("KPay")).toBeLessThan(h.indexOf("BCA"));
  expect(h.match(/<li/g)!.length).toBe(content.experience.reduce((n, e) => n + e.highlights.length, 0));
  expect(h).toContain('<b class="fig">~21%</b>');
  expect(h).toContain('<b class="fig">10,000+</b>');
});

test("education escapes and keeps details", () => {
  const h = renderEducation(content);
  expect(h).toContain("GPA 4.6 / 5.0");
  expect(h).toContain("Achiever&#39;s Award");
});

test("contact: plain heading, email first, then LinkedIn, GitHub and CV, no phone", () => {
  const h = renderContact(content);
  expect(h).toContain("<h2>Get in touch.</h2>");
  const hrefs = [...h.matchAll(/<a [^>]*href="([^"]+)"/g)].map((m) => m[1]);
  expect(hrefs).toEqual([`mailto:${content.contact.email}`, content.contact.linkedin, content.contact.github, "/Jason-Joseph-Tjiadi-CV.pdf"]);
  expect(h).toMatch(/<button[^>]*id="copy-email"[^>]* hidden/); // copying needs JS, so JS reveals it
  expect(h).not.toContain(content.contact.phone);
  expect(h).not.toContain(content.contact.availability);
});

test("skills renders all five categories", () => expect(renderSkills(content).match(/<h3/g)!.length).toBe(5));

test("an apostrophe before the first figure stays a single escaped entity", () => {
  const job = { ...content.experience[0], highlights: ["Led KPay's review of 10,000+ merchants."] };
  const h = renderExperience({ ...content, experience: [job] });
  expect(h).toContain('Led KPay&#39;s review of <b class="fig">10,000+</b> merchants.');
  expect(h).not.toContain("&#<b");
});

test("education shows each school's logo, sized and lazy", () => {
  const h = renderEducation(content);
  expect(h).toContain('<img src="/logos/nus.png" alt="" width="40" height="40" loading="lazy" decoding="async"');
  expect(h).toContain('src="/logos/lse.svg"');
});

test("every v3 image is sized, lazy and decoded off the main thread", () => {
  const imgs = renderPage(content).match(/<img [^>]*>/g) ?? [];
  expect(imgs.length).toBeGreaterThan(0);
  for (const tag of imgs) {
    expect(tag).toMatch(/width="\d+" height="\d+"/);
    expect(tag).toContain('loading="lazy"');
    expect(tag).toContain('decoding="async"');
  }
});
