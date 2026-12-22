import content from "../../src/content";
import { esc } from "../../src/v3/render/esc";
import { renderNav } from "../../src/v3/render/chrome";
import { renderPage } from "../../src/v3/render/page";

test("esc escapes once", () =>
  expect(esc(`a & <b> "c" 'd'`)).toBe("a &amp; &lt;b&gt; &quot;c&quot; &#39;d&#39;"));

test("nav links point at section ids", () => {
  const h = renderNav(content);
  for (const id of ["#experience", "#work", "#skills", "#education"]) expect(h).toContain(`href="${id}"`);
  expect(h).toContain(`href="mailto:${content.contact.email}"`);
  expect(h).toContain('d="M59 30V110C59 132 45 142 31 138"');
  expect(h).not.toContain('href="#signal"');
});

test("page has no motion toggle and no phone or availability", () => {
  const h = renderPage(content);
  expect(h).not.toContain('id="motion"');
  expect(h).not.toContain(content.contact.phone);
  expect(h).not.toContain(content.contact.availability);
});

test("the page carries a cursor glow layer behind the content", () =>
  expect(renderPage(content)).toContain('<div class="spot" aria-hidden="true"></div>'));
