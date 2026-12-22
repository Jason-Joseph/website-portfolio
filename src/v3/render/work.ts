import { FEATURED_PROJECTS, type ProjectItem } from "../../content";
import { esc, type Content } from "./esc";
import { sectionLabel } from "./sections";

export interface CardView {
  description: string;
  tags: string[];
  image?: string;
}

/** Story projects are told in The Signal; the rest split into featured and more. */
export function pickWork(projects: ProjectItem[]): { featured: ProjectItem[]; more: ProjectItem[] } {
  const rows = projects.filter((p) => !p.story);
  return { featured: rows.slice(0, FEATURED_PROJECTS), more: rows.slice(FEATURED_PROJECTS) };
}

/** v3 fields win. A v3 rewrite without its own image shows no image, never the v2 cover. */
export function cardView(p: ProjectItem): CardView {
  const image = p.imageV3 ?? (p.descriptionV3 ? undefined : p.image);
  return { description: p.descriptionV3 ?? p.description, tags: p.tagsV3 ?? p.tags, image };
}

/** Same mapping as v2: /projects/x.png → /thumbs/x.webp. */
export function thumbOf(src: string): string {
  return src.replace("/projects/", "/thumbs/").replace(/\.\w+$/, ".webp");
}

function linkAttrs(href: string): string {
  return /^https?:/.test(href) ? ` href="${esc(href)}" target="_blank" rel="noopener"` : ` href="${esc(href)}"`;
}

function tagList(tags: string[]): string {
  return `<ul class="tags">${tags.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`;
}

function card(p: ProjectItem): string {
  const v = cardView(p);
  const media = v.image
    ? `<img src="${thumbOf(v.image)}" alt="${esc(p.imageAlt ?? "")}" loading="lazy" />`
    : `<div class="ph" aria-hidden="true"><span>${esc(p.index)}</span></div>`;
  const badge = p.badge ? `<span class="badge">${esc(p.badge)}</span>` : "";
  return `<a class="card"${linkAttrs(p.link)}>
    <div class="media">${media}${badge}</div>
    <div class="body"><h3>${esc(p.title)}</h3><p>${esc(v.description)}</p>${tagList(v.tags)}</div>
  </a>`;
}

function listRow(p: ProjectItem): string {
  const v = cardView(p);
  return `<li><a${linkAttrs(p.link)}><span class="idx">${esc(p.index)}</span><div><h3>${esc(p.title)}</h3><p>${esc(v.description)}</p>${tagList(v.tags)}</div><span class="go" aria-hidden="true">↗</span></a></li>`;
}

export function renderWork(c: Content): string {
  const { featured, more } = pickWork(c.projects);
  return `<section class="sec" id="work">${sectionLabel("selected work")}<h2>Selected work</h2>
  <div class="cards">${featured.map(card).join("")}</div>
  <ul class="more">${more.map(listRow).join("")}</ul>
</section>`;
}
