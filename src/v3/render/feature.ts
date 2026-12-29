import type { FeatureChapter, ProjectItem } from "../../content";
import { esc, type Content } from "./esc";

const clock = (t: number): string => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;

function chapter(ch: FeatureChapter, i: number): string {
  const note = ch.note ? `<small>${esc(ch.note)}</small>` : "";
  return `<li><button type="button" class="chapter${i === 0 ? " on" : ""}" data-t="${ch.t}"><span class="at">${clock(ch.t)}</span><span class="what"><b>${esc(ch.title)}</b>${note}</span><i class="prog" aria-hidden="true"></i></button></li>`;
}

/**
 * The featured build: a phone-shaped film beside its story, with chapters that jump the film.
 * preload="none" keeps the film off the network until someone presses play or picks a chapter.
 */
export function renderFeature(c: Content): string {
  const p: ProjectItem | undefined = c.projects.find((x) => x.featureV3);
  if (!p?.featureV3) return "";
  const f = p.featureV3;
  return `<article class="feature" id="feature">
  <div class="film"><video id="feature-film" controls playsinline preload="none" poster="${esc(f.poster)}" width="720" height="1280" aria-label="${esc(`${f.title} demo film`)}"><source src="${esc(f.film)}" type="video/mp4"></video></div>
  <div class="feature-copy">
    <p class="kicker"><span>${esc(p.index)}</span><i aria-hidden="true"></i>Featured build</p>
    <h3>${esc(f.title)}</h3>
    <p class="lede">${esc(p.descriptionV3 ?? p.description)}</p>
    <div class="feature-ctas"><a class="btn btn-solid magnetic" href="${esc(p.link)}">Ask me for a demo</a><button type="button" class="btn btn-ghost" id="feature-play"><span class="play" aria-hidden="true"></span>Watch the film · ${clock(f.length)}</button></div>
    <ol class="chapters" aria-label="Jump to a part of the film">${f.chapters.map(chapter).join("")}</ol>
  </div>
</article>`;
}
