// v3 entry. The page markup is already in the HTML (baked by the prefillV3
// Vite plugin); this module only loads fonts and styles and adds behaviour.
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/hero.css";
import "./styles/sections.css";
import content from "../content";
import { createMotion } from "./motion";
import { createPanel } from "./panel";
import { initEffects, initCardLight } from "./effects";
import { initConsole } from "./console";
import { initChart } from "./chart";
import { initSkills } from "./skills";
import { safeInit } from "./safe";

// The page is complete as baked HTML; each enhancement below runs on its own, so one failing never stops the rest.
const motion = createMotion(window);
const hero = document.querySelector<HTMLElement>(".hero");
const work = document.querySelector<HTMLElement>("#work");
const reportAsync = (name: string) => (err: unknown) => console.error(`[v3] ${name} failed`, err);

safeInit("effects", () => initEffects(motion));
safeInit("card light", initCardLight);
if (hero) {
  safeInit("console", () => {
    const panel = createPanel(hero, content.queryPanel, { motion });
    panel.start().catch(reportAsync("panel"));
    initConsole(hero, content, panel, { motion });
    // The OS setting turning motion back on resumes the cycle; start() ignores a call while one runs or after a stop.
    motion.onChange((reduced) => {
      if (!reduced) panel.start().catch(reportAsync("panel"));
    });
  });
}
if (work) safeInit("chart", () => initChart(work, motion));
safeInit("skills", () => initSkills(motion));
