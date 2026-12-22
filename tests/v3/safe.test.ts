import { safeInit } from "../../src/v3/safe";

test("a failing enhancement is reported and the next one still runs", () => {
  const err = vi.spyOn(console, "error").mockImplementation(() => {});
  let ran = false;
  safeInit("broken", () => {
    throw new Error("boom");
  });
  safeInit("next", () => {
    ran = true;
  });
  expect(ran).toBe(true);
  expect(err).toHaveBeenCalledWith("[v3] broken failed", expect.any(Error));
  err.mockRestore();
});
