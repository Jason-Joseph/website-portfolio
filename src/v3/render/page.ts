import type { Content } from "./esc";
import { renderBoot, renderNav, renderFooter } from "./chrome";
import { renderHero } from "./hero";
import { renderProfile, renderExperience, renderSkills, renderEducation, renderContact } from "./sections";
import { renderWork } from "./work";

/** The full v3 page body, baked into v3/index.html at build time. */
export function renderPage(c: Content): string {
  const sections: string[] = [
    renderHero(c),
    renderProfile(c),
    renderExperience(c),
    renderWork(c),
    renderSkills(c),
    renderEducation(c),
    renderContact(c),
  ];
  return [
    renderBoot(),
    `<div class="drift" aria-hidden="true"><i></i><i></i><i></i></div><div class="grid" aria-hidden="true"></div><div class="grid-lit" aria-hidden="true"><i></i></div><div class="spot" aria-hidden="true"></div><div class="grain" aria-hidden="true"></div>`,
    renderNav(c),
    `<main id="top">${sections.join("\n")}</main>`,
    renderFooter(c),
  ].join("\n");
}
