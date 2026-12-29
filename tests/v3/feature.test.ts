import { activeChapter, chapterProgress } from "../../src/v3/feature";

const starts = [3, 13, 24, 34];

test("the chapter that is playing is the last one whose start has passed", () => {
  expect(activeChapter(0, starts)).toBe(0);
  expect(activeChapter(12.9, starts)).toBe(0);
  expect(activeChapter(13, starts)).toBe(1);
  expect(activeChapter(50, starts)).toBe(3);
});

test("progress runs 0 to 1 across a chapter, and the last one runs to the film's end", () => {
  expect(chapterProgress(8, starts, 59)).toBeCloseTo(0.5);
  expect(chapterProgress(1, starts, 59)).toBe(0);
  expect(chapterProgress(46.5, starts, 59)).toBeCloseTo(0.5);
});
