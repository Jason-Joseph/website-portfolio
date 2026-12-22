import type { PanelQuery } from "../../content";
import { esc, type Content } from "./esc";
import { MAX_QUERY_LEN } from "../query";

const WORD_DELAY_START_S = 0.1;
const WORD_DELAY_STEP_S = 0.08;
const CV_PATH = "/Jason-Joseph-Tjiadi-CV.pdf";

/** Wrap each word in a span so it can rise in on its own beat. */
function words(line: string, startIndex: number): string {
  return line
    .split(" ")
    .map((w, i) => {
      const delay = (WORD_DELAY_START_S + WORD_DELAY_STEP_S * (startIndex + i)).toFixed(2);
      return `<span class="w" style="animation-delay:${delay}s">${esc(w)}</span>`;
    })
    .join(" ");
}

/** First clause of the tagline, before its em-dash, as a sentence. */
function intro(tagline: string): string {
  return `${tagline.split(" — ")[0]}.`;
}

/** Result rows for one query, already visible (`on`). */
export function renderRows(q: PanelQuery): string {
  return q.rows
    .map(
      (r) =>
        `<div class="row on"><span class="num">${esc(r.value)}</span><span class="lbl">${esc(r.label)}</span><span class="src">${esc(r.source)}</span></div>`,
    )
    .join("");
}

/** One muted line in place of rows: what the console says when a query can't run. */
export function renderHint(hint: string): string {
  return `<div class="row on miss"><span class="lbl">${esc(hint)}</span></div>`;
}

export function renderHero(c: Content): string {
  const { profile, contact, queryPanel } = c;
  const first = queryPanel[0];
  const line1Words = profile.headline.line1.split(" ").length;
  const tabs = queryPanel.map((q, i) => `<button type="button"${i === 0 ? ' class="on"' : ""} data-tab="${esc(q.tab)}">${esc(q.tab)}</button>`).join("");
  return `<section class="hero">
  <div class="beam" aria-hidden="true"></div>
  <span class="eyebrow"><b aria-hidden="true"></b>${esc(`${profile.title} · ${profile.domain} · ${contact.location}`)}</span>
  <h1>${words(profile.headline.line1, 0)} <em>${words(profile.headline.line2, line1Words)}</em></h1>
  <p class="sub"><strong>${esc(profile.name)}.</strong> ${esc(intro(profile.tagline))}</p>
  <div class="ctas">
    <a class="btn btn-solid magnetic" href="mailto:${esc(contact.email)}">Email me</a>
    <a class="btn btn-ghost magnetic" href="${CV_PATH}" download>Download CV ↓</a>
  </div>
  <div class="stage">
    <div class="panel" id="panel">
      <div class="sheen" aria-hidden="true"></div>
      <div class="bar" aria-hidden="true"><i></i><i></i><i></i><span>career.sql</span></div>
      <p class="hint" id="hint">editable · try SELECT tools FROM bca</p>
      <div class="query"><span class="prompt" aria-hidden="true">›</span><input id="q" class="q" type="text" value="${esc(first.sql)}" maxlength="${MAX_QUERY_LEN}" spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="Edit the query"><span class="caret" aria-hidden="true"></span><span class="meta" id="meta">${esc(`${first.rows.length} rows · ${first.meta}`)}</span></div>
      <div class="rows" id="rows">${renderRows(first)}</div>
      <div class="tabs" id="tabs">${tabs}</div>
    </div>
  </div>
</section>`;
}
