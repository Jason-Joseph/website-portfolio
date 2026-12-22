import content from "../../src/content";
import { renderHero } from "../../src/v3/render/hero";
import { createPanel, type Panel } from "../../src/v3/panel";

const q = (s: string) => document.querySelector(s);
const qa = (s: string) => document.querySelectorAll(s);

function mountHero(): HTMLElement {
  document.body.innerHTML = renderHero(content);
  return document.querySelector(".hero") as HTMLElement;
}

test("the cycle advances to the bca query", async () => {
  let p: Panel | undefined;
  const sleep = async () => {
    if (q("#tabs .on")!.textContent === "bca") p?.stop();
  };
  p = createPanel(mountHero(), content.queryPanel, { sleep });
  await p.start();
  expect((q("#q") as HTMLInputElement).value).toBe("SELECT impact FROM bca;");
  expect(q("#rows")!.textContent).toContain("200,000");
});

test("stop() mid-typing shows the current query complete at once, never a blank panel", async () => {
  let n = 0;
  let p: Panel | undefined;
  let atStop: { value: string; rows: number } | undefined;
  const sleep = async () => {
    if (++n === 3) {
      p?.stop();
      atStop = { value: (q("#q") as HTMLInputElement).value, rows: qa("#rows .row").length };
    }
  };
  p = createPanel(mountHero(), content.queryPanel, { sleep });
  await p.start();
  expect(atStop).toEqual({ value: "SELECT impact FROM kpay;", rows: 3 });
});

test("after stop(), the paused cycle never overwrites what the visitor typed", async () => {
  let n = 0;
  let p: Panel | undefined;
  const sleep = async () => {
    if (++n === 3) {
      p?.stop();
      (q("#q") as HTMLInputElement).value = "SELECT tools FROM bca";
    }
  };
  p = createPanel(mountHero(), content.queryPanel, { sleep });
  await p.start();
  expect((q("#q") as HTMLInputElement).value).toBe("SELECT tools FROM bca");
});

test("after stop(), a later start() does nothing", async () => {
  const sleep = vi.fn(async () => {});
  const p = createPanel(mountHero(), content.queryPanel, { sleep });
  p.stop();
  (q("#q") as HTMLInputElement).value = "SELECT tools FROM bca";
  await p.start();
  expect((q("#q") as HTMLInputElement).value).toBe("SELECT tools FROM bca");
  expect(sleep).not.toHaveBeenCalled();
});
