import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Sonar runs from the repo root, so lcov paths must be relative to it (apps/web/src/...).
const repoRoot = fileURLToPath(new URL("../..", import.meta.url));

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    // Used only with --coverage (the test:coverage script).
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      reporter: ["text-summary", ["lcov", { projectRoot: repoRoot }]],
    },
  },
});
