import { defineConfig } from "vitest/config";

/** Smoke tests against a running back end (npm run test:smoke). Uses the real services. */
export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.smoke.ts"],
    setupFiles: ["src/test/setup.ts"],
    testTimeout: 20000,
    fileParallelism: false,
  },
});
