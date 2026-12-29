import { esc, type Content } from "./esc";

const NAV_LINKS: ReadonlyArray<[label: string, href: string]> = [
  ["Profile", "#profile"],
  ["Experience", "#experience"],
  ["Work", "#work"],
  ["Skills", "#skills"],
  ["Education", "#education"],
];

/** The JJT mark: a crossbar over three stems, two of them hooked back to back. */
const MARK = `<svg viewBox="0 0 160 160" fill="none" stroke="currentColor" stroke-linecap="butt" aria-hidden="true" focusable="false">
<path d="M18 30H142" stroke-width="5"/><path d="M80 30V134" stroke-width="13"/>
<path d="M59 30V110C59 132 45 142 31 138" stroke-width="13"/><path d="M101 30V110C101 132 115 142 129 138" stroke-width="13"/>
</svg>`;

/**
 * The loading screen: the JJT mark inside a tile that morphs between rounded square and circle
 * (after animbits' Morphing Loader). Hidden unless the head script adds html.booting, so a page
 * without JS never sees it; boot.ts lifts it.
 */
export function renderBoot(): string {
  return `<div class="boot" id="boot" aria-hidden="true"><div class="boot-tile"><span class="boot-mark">${MARK}</span></div></div>`;
}

export function renderNav(c: Content): string {
  const links = NAV_LINKS.map(([label, href]) => `<a href="${href}">${esc(label)}</a>`).join("");
  return `<nav>
  <a class="mark" href="#top">${MARK}${esc(c.profile.name)}</a>
  <div class="links">${links}</div>
  <a class="btn btn-solid btn-sm magnetic" href="mailto:${esc(c.contact.email)}">Email me</a>
</nav>`;
}

export function renderFooter(c: Content): string {
  return `<footer class="foot">
  <span>© ${esc(c.profile.name)}</span>
</footer>`;
}
