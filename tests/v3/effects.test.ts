import { panelTransform } from "../../src/v3/effects";

test("panel starts tilted back 24deg at 92% scale", () =>
  expect(panelTransform(0, 900, { x: 0, y: 0 }, false)).toEqual({ rx: 24, ry: 0, sc: 0.92 }));

test("panel is flat and full size after 60% of a screen", () =>
  expect(panelTransform(540, 900, { x: 0, y: 0 }, false)).toEqual({ rx: 0, ry: 0, sc: 1 }));

test("cursor tilt adds on top of the scroll tilt", () =>
  expect(panelTransform(540, 900, { x: 2, y: -1 }, false)).toEqual({ rx: 2, ry: -1, sc: 1 }));

test("reduced is always still and flat", () =>
  expect(panelTransform(0, 900, { x: 3, y: 2 }, true)).toEqual({ rx: 0, ry: 0, sc: 1 }));
