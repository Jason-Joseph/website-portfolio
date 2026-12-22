import { esc, type Content } from "./esc";

const CV_PATH = "/Jason-Joseph-Tjiadi-CV.pdf";
const FIGURE = /~?\d[\d,]*\+?%?/;

/** Mono section label, e.g. `// experience`. */
export function sectionLabel(text: string): string {
  return `<p class="label">// ${esc(text)}</p>`;
}

/** Set a highlight's first figure large. Matches the raw text, then escapes each part,
 *  so the regex can never land inside an entity such as &#39;. */
function withFigure(text: string): string {
  const m = FIGURE.exec(text);
  if (!m) return esc(text);
  const end = m.index + m[0].length;
  return `${esc(text.slice(0, m.index))}<b class="fig">${esc(m[0])}</b>${esc(text.slice(end))}`;
}

export function renderExperience(c: Content): string {
  const cards = c.experience
    .map(
      (e) => `<article class="job">
    <header>
      <img src="${esc(e.logo)}" alt="" width="36" height="36" loading="lazy" decoding="async" />
      <div><h3>${esc(e.role)}</h3><p class="org">${esc(e.shortName)} · ${esc(e.company)}</p></div>
      <p class="when">${esc(e.dates)}<br />${esc(e.location)}</p>
    </header>
    <ul>${e.highlights.map((h) => `<li>${withFigure(h)}</li>`).join("")}</ul>
  </article>`,
    )
    .join("\n");
  return `<section class="sec" id="experience">${sectionLabel("experience")}<h2>Experience</h2><div class="jobs">${cards}</div></section>`;
}

export function renderSkills(c: Content): string {
  const cards = c.skills
    .map(
      (s, i) =>
        `<article class="skill-card"><span class="n">${String(i + 1).padStart(2, "0")}</span><h3>${esc(s.category)}</h3><ul class="tags">${s.items.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></article>`,
    )
    .join("");
  return `<section class="sec" id="skills">${sectionLabel("skills")}<h2>Skills</h2><div class="skill-track"><div class="skill-row" id="skill-row">${cards}</div></div></section>`;
}

export function renderEducation(c: Content): string {
  const rows = c.education
    .map(
      (e) => `<div class="edu">
    <img src="${esc(e.logo)}" alt="" width="40" height="40" loading="lazy" decoding="async" />
    <div><h3>${esc(e.institution)}</h3><p>${esc(e.degree)}</p><p class="detail">${esc(e.details)}</p></div>
    <p class="when">${esc(e.dates)}</p>
  </div>`,
    )
    .join("");
  return `<section class="sec" id="education">${sectionLabel("education")}<h2>Education</h2>${rows}</section>`;
}

export function renderContact(c: Content): string {
  const { email, linkedin, github } = c.contact;
  const links: ReadonlyArray<[string, string, string]> = [
    ["Email", `mailto:${email}`, email],
    ["LinkedIn", linkedin, linkedin.replace(/^https?:\/\//, "")],
    ["GitHub", github, github.replace(/^https?:\/\//, "")],
    ["CV", CV_PATH, "Download PDF"],
  ];
  const items = links
    .map(([k, href, text]) => `<li><span>${k}</span><a href="${esc(href)}"${k === "CV" ? " download" : ""}>${esc(text)}</a></li>`)
    .join("");
  return `<section class="sec contact" id="contact">${sectionLabel("contact")}<h2>${esc("Let's talk.")}</h2><ul class="links-list">${items}</ul></section>`;
}
