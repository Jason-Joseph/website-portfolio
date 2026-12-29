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

/** Who Jason is, straight after the hero. The photo lives here because the hero stays type-only. */
export function renderProfile(c: Content): string {
  const { about, profile, contact } = c;
  const facts: ReadonlyArray<[string, string]> = [
    ["based in", contact.location],
    ["works in", profile.domain],
    ["day to day", about.toolsV3],
    ["speaks", about.languagesV3],
  ];
  return `<section class="sec" id="profile">${sectionLabel("profile")}<h2>Profile</h2><div class="profile">
    <div class="portrait"><img src="${esc(profile.photoPath)}" alt="${esc(`Portrait of ${profile.name}`)}" width="480" height="480" loading="lazy" decoding="async" /></div>
    <div>
      <p class="profile-lead">${esc(about.lead)}</p>
      ${about.paragraphsV3.map((p) => `<p class="profile-body">${esc(p)}</p>`).join("")}
      <dl class="facts">${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
    </div>
  </div></section>`;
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

/** Line icons (24px grid, drawn in currentColor) for each skill category; unknown categories fall back to a dot grid. */
const SKILL_ICONS: Record<string, string> = {
  "Querying & Programming": '<path d="M4 17l6-5-6-5"/><path d="M12 19h8"/>',
  "BI & Visualisation": '<path d="M3 3v18h18"/><path d="M8 17v-6"/><path d="M13 17V7"/><path d="M18 17v-4"/>',
  "Excel & Office": '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18"/><path d="M9 4v16"/>',
  Analytics: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  Languages: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18"/>',
};
const FALLBACK_ICON = '<circle cx="7" cy="7" r="1.5"/><circle cx="17" cy="7" r="1.5"/><circle cx="7" cy="17" r="1.5"/><circle cx="17" cy="17" r="1.5"/>';
const svg = (paths: string, cls = ""): string =>
  `<svg${cls ? ` class="${cls}"` : ""} aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;

/** What a card's items are called in its count pill. */
const SKILL_UNITS: Record<string, string> = { Analytics: "skills", Languages: "languages" };
const pad2 = (n: number): string => String(n).padStart(2, "0");

/**
 * Glass cards after the Course Design Cards reference: number and menu dots, title, list, a bar,
 * then a footer with one category icon and a count. The bar is the card's true share of every
 * skill listed, so no proficiency score is invented. `.skill-depth` moves against the card (skills.ts).
 */
export function renderSkills(c: Content): string {
  const total = c.skills.reduce((n, s) => n + s.items.length, 0);
  const cards = c.skills
    .map((s, i) => {
      const n = s.items.length;
      const unit = n === 1 ? (SKILL_UNITS[s.category] ?? "tools").replace(/s$/, "") : (SKILL_UNITS[s.category] ?? "tools");
      return `<article class="skill-card glass"><div class="skill-depth"><div class="skill-head"><span class="n">${pad2(i + 1)} / ${pad2(c.skills.length)}</span><span class="dots" aria-hidden="true">⋮</span></div><h3>${esc(s.category)}</h3><ul class="skill-list">${s.items.map((t) => `<li>${esc(t)}</li>`).join("")}</ul><div class="share" style="--share:${(n / total) * 100}%"><span>Toolkit</span><i aria-hidden="true"></i><span class="share-n">${n} / ${total}</span></div></div><footer class="skill-foot"><span class="ico" aria-hidden="true">${svg(SKILL_ICONS[s.category] ?? FALLBACK_ICON)}</span><span class="pill">${n} ${unit}</span></footer></article>`;
    })
    .join("");
  return `<section class="sec" id="skills"><div id="skill-stage"><div class="skill-light" aria-hidden="true"></div><div class="skill-pin">${sectionLabel("skills")}<h2>Skills</h2><div class="skill-track"><div class="skill-row" id="skill-row">${cards}</div></div></div></div></section>`;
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

/** The page's closing screen: a plain invitation above a lit horizon, with the links on the planet below it. */
export function renderContact(c: Content): string {
  const { email, linkedin, github } = c.contact;
  return `<section class="contact" id="contact">
  <div class="halo" aria-hidden="true"></div><div class="horizon" aria-hidden="true"></div>
  ${sectionLabel("contact")}
  <h2>Get in touch.</h2>
  <div class="mail"><a href="mailto:${esc(email)}">${esc(email)}</a><button class="btn btn-solid" id="copy-email" type="button" aria-live="polite" hidden>Copy</button></div>
  <p class="ends"><a href="${esc(linkedin)}">LinkedIn ↗</a><a href="${esc(github)}">GitHub ↗</a><a href="${CV_PATH}" download>Download CV ↓</a></p>
</section>`;
}
