import { panelTransform } from "../../src/v3/effects";

test("panel starts tilted back 24deg at 92% scale", () =>
  expect(panelTransform(0, 900, { x: 0, y: 0 }, false)).toEqual({ rx: 24, ry: 0, sc: 0.92 }));

test("panel is flat and full size after 60% of a screen", () =>
  expect(panelTransform(540, 900, { x: 0, y: 0 }, false)).toEqual({ rx: 0, ry: 0, sc: 1 }));

test("cursor tilt adds on top of the scroll tilt", () =>
  expect(panelTransform(540, 900, { x: 2, y: -1 }, false)).toEqual({ rx: 2, ry: -1, sc: 1 }));

test("reduced is always still and flat", () =>
  expect(panelTransform(0, 900, { x: 3, y: 2 }, true)).toEqual({ rx: 0, ry: 0, sc: 1 }));

test("cards track the cursor for their hover light", async () => {
  const { initCardLight } = await import("../../src/v3/effects");
  document.body.innerHTML = '<a class="card"></a><article class="skill-card"></article>';
  initCardLight();
  const card = document.querySelector(".card") as HTMLElement;
  card.dispatchEvent(new MouseEvent("pointermove", { clientX: 40, clientY: 12 }));
  expect(card.style.getPropertyValue("--cx")).toBe("40px");
  expect(card.style.getPropertyValue("--cy")).toBe("12px");
});
