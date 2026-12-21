import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    globals: true,
    include: ["tests/v3/**/*.test.ts"],
    exclude: ["tests/e2e/**", "node_modules/**"],
  },
});
