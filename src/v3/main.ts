// v3 entry. The page markup is already in the HTML (baked by the prefillV3
// Vite plugin); this module only loads fonts and styles and adds behaviour.
import "@fontsource-variable/schibsted-grotesk/wght.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/hero.css";
import "./styles/sections.css";
import content from "../content";
import { createPanel } from "./panel";
import { initEffects, initLightGate, initReveal } from "./effects";
import { initConsole } from "./console";
import { initChart } from "./chart";
import { initSkills } from "./skills";
import { initContact } from "./contact";
import { initFeature } from "./feature";
import { initBoot } from "./boot";
import { safeInit } from "./safe";

// The page is complete as baked HTML; each enhancement below runs on its own, so one failing never stops the rest.
// Animations always run; the OS reduced-motion setting is deliberately not consulted (Jason's call, 2026-12-22).
// The class tells CSS that JS is here, so the flight bars may wait at zero for their entrance.
document.documentElement.classList.add("js-motion");
const hero = document.querySelector<HTMLElement>(".hero");
const work = document.querySelector<HTMLElement>("#work");
const reportAsync = (name: string) => (err: unknown) => console.error(`[v3] ${name} failed`, err);

safeInit("boot", initBoot);
safeInit("effects", () => initEffects());
safeInit("light gate", initLightGate);
if (hero) {
  safeInit("console", () => {
    const panel = createPanel(hero, content.queryPanel);
    panel.start().catch(reportAsync("panel"));
    initConsole(hero, content, panel);
  });
}
if (work) safeInit("chart", () => initChart(work));
safeInit("feature", initFeature);
safeInit("skills", initSkills);
safeInit("reveal", () => initReveal());
safeInit("contact", initContact);
