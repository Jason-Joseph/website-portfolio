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
import { initEffects } from "./effects";
import { initConsole } from "./console";
import { initChart } from "./chart";
import { initSkills } from "./skills";

const motion = createMotion(window);
initEffects(motion);
const hero = document.querySelector<HTMLElement>(".hero");
if (hero) {
  const panel = createPanel(hero, content.queryPanel, { motion });
  void panel.start();
  initConsole(hero, content, panel);
  // The OS setting turning motion back on resumes the cycle; start() ignores a call while one is running.
  motion.onChange((reduced) => {
    if (!reduced) void panel.start();
  });
}
const work = document.querySelector<HTMLElement>("#work");
if (work) initChart(work, motion);
initSkills(motion);
