import { esc, type Content } from "./esc";

const NAV_LINKS: ReadonlyArray<[label: string, href: string]> = [
  ["Experience", "#experience"],
  ["Work", "#work"],
  ["The Signal", "#signal"],
  ["Skills", "#skills"],
];

export function renderNav(c: Content): string {
  const links = NAV_LINKS.map(([label, href]) => `<a href="${href}">${esc(label)}</a>`).join("");
  return `<nav>
  <a class="mark" href="#top"><i aria-hidden="true"></i>${esc(c.profile.name)}</a>
  <div class="links">${links}</div>
  <a class="btn btn-solid btn-sm magnetic" href="mailto:${esc(c.contact.email)}">Email me</a>
</nav>`;
}

export function renderFooter(c: Content): string {
  return `<footer class="foot">
  <span>© ${esc(c.profile.name)}</span>
  <button type="button" id="motion" aria-pressed="false">Reduce motion</button>
</footer>`;
}
