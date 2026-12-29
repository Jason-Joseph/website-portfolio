import type { ProjectItem } from "../../content";
import { esc, type Content } from "./esc";
import { sectionLabel } from "./sections";
import { renderFlight } from "./signal";
import { renderFeature } from "./feature";

/** Cards sit two to a row. */
const CARD_SIZES = "(max-width: 900px) 100vw, 540px";

export interface CardView {
  description: string;
  tags: string[];
  image?: string;
}

/** The cards: every project except the flight story and the film feature (both shown above them) and those hidden from v3. */
export function pickWork(projects: ProjectItem[]): ProjectItem[] {
  return projects.filter((p) => !p.story && !p.hideV3 && !p.featureV3);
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
    ? `<img src="${esc(thumbOf(v.image))}" srcset="${esc(`${thumbOf(v.image)} 384w, ${v.image} 960w`)}" sizes="${CARD_SIZES}" alt="${esc(p.imageAlt ?? "")}" width="384" height="240" loading="lazy" decoding="async" />`
    : `<div class="ph" aria-hidden="true"><span>${esc(p.index)}</span></div>`;
  const badge = p.badge ? `<span class="badge">${esc(p.badge)}</span>` : "";
  return `<a class="card span-3"${linkAttrs(p.link)}>
    <div class="media">${media}${badge}</div>
    <div class="body"><h3>${esc(p.title)}</h3><p>${esc(v.description)}</p>${tagList(v.tags)}</div>
  </a>`;
}

export function renderWork(c: Content): string {
  return `<section class="sec" id="work">${sectionLabel("selected work")}<h2>Selected work</h2>
  ${renderFlight(c)}
  ${renderFeature(c)}
  <div class="cards">${pickWork(c.projects).map((p) => card(p)).join("")}</div>
</section>`;
}
