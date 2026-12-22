import content from "../../src/content";
import { renderHero } from "../../src/v3/render/hero";
import { initConsole } from "../../src/v3/console";
import type { Panel } from "../../src/v3/panel";

const q = (s: string) => document.querySelector(s);

function mountHero(): HTMLElement {
  document.body.innerHTML = renderHero(content);
  return document.querySelector(".hero") as HTMLElement;
}

function fakePanel(): Panel & { stop: ReturnType<typeof vi.fn> } {
  return { start: async () => {}, stop: vi.fn() };
}

const type = (v: string) => {
  const i = q("#q") as HTMLInputElement;
  i.value = v;
  i.dispatchEvent(new Event("input"));
};

test("editing shows that table's rows and stops the auto-play", () => {
  const panel = fakePanel();
  initConsole(mountHero(), content, panel);
  type("SELECT tools FROM bca");
  expect(q("#rows")!.textContent).toContain("Power BI");
  expect(q("#rows")!.textContent).toContain("OutSystems");
  expect(q("#tabs .on")!.textContent).toBe("bca");
  expect(q("#meta")!.textContent).toBe(`3 rows · ${content.queryPanel[1].meta}`);
  expect(panel.stop).toHaveBeenCalled();
});

test("focusing the query stops the auto-play", () => {
  const panel = fakePanel();
  initConsole(mountHero(), content, panel);
  q("#q")!.dispatchEvent(new Event("focus"));
  expect(panel.stop).toHaveBeenCalled();
});

test("a typo shows a hint row, not an error", () => {
  initConsole(mountHero(), content, fakePanel());
  type("SELECT impact FROM kpya");
  expect(q("#rows .miss")!.textContent).toBe('no table "kpya" · try kpay, bca, education');
  expect(q("#meta")!.textContent).toBe("—");
  expect(q("#tabs .on")).toBeNull();
});

test("markup in the query is shown as text", () => {
  initConsole(mountHero(), content, fakePanel());
  type("SELECT <img src=x onerror=alert(1)> FROM kpay");
  expect(q("#rows img")).toBeNull();
  expect(q("#rows .miss")).not.toBeNull();
});

test("empty input shows the parse hint", () => {
  initConsole(mountHero(), content, fakePanel());
  type("");
  expect(q("#rows .miss")!.textContent).toBe("try SELECT impact FROM kpay;");
});

test("a tab click fills the query and shows its rows", () => {
  const panel = fakePanel();
  initConsole(mountHero(), content, panel);
  (q('#tabs [data-tab="education"]') as HTMLButtonElement).click();
  expect((q("#q") as HTMLInputElement).value).toBe("SELECT impact FROM education;");
  expect(q("#rows")!.textContent).toContain("4.6 / 5.0");
  expect(q("#tabs .on")!.textContent).toBe("education");
  expect(panel.stop).toHaveBeenCalled();
});

test("word answers get the smaller text style, figures do not", () => {
  initConsole(mountHero(), content, fakePanel());
  type("SELECT role FROM kpay");
  expect(q("#rows")!.classList.contains("text")).toBe(true);
  type("SELECT impact FROM kpay");
  expect(q("#rows")!.classList.contains("text")).toBe(false);
});

const moving = { isReduced: () => false, onChange: () => {} };

test("with motion, a tab click types its query out before the rows appear", async () => {
  const seen: string[] = [];
  const sleep = async () => {
    seen.push((q("#q") as HTMLInputElement).value);
  };
  const done = initConsole(mountHero(), content, fakePanel(), { motion: moving, sleep });
  (q('#tabs [data-tab="bca"]') as HTMLButtonElement).click();
  await done.idle();
  expect(seen.slice(0, 3)).toEqual(["", "S", "SE"]);
  expect((q("#q") as HTMLInputElement).value).toBe("SELECT impact FROM bca;");
  expect(q("#rows")!.textContent).toContain("200,000");
});

test("typing into the query cancels a tab's typewriter", async () => {
  let n = 0;
  const sleep = async () => {
    if (++n === 4) type("SELECT tools FROM kpay");
  };
  const done = initConsole(mountHero(), content, fakePanel(), { motion: moving, sleep });
  (q('#tabs [data-tab="education"]') as HTMLButtonElement).click();
  await done.idle();
  expect((q("#q") as HTMLInputElement).value).toBe("SELECT tools FROM kpay");
  expect(q("#rows")!.textContent).toContain("Zapier");
});
