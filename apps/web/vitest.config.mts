import { fileURLToPath } from "node:url";
import { configDefaults, defineConfig } from "vitest/config";

// Sonar runs from the repo root, so lcov paths must be relative to it (apps/web/src/...).
const repoRoot = fileURLToPath(new URL("../..", import.meta.url));

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    // Playwright runs e2e/ (the test:e2e script); Vitest only runs unit tests.
    exclude: [...configDefaults.exclude, "e2e/**"],
    // Used only with --coverage (the test:coverage script).
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      reporter: ["text-summary", ["lcov", { projectRoot: repoRoot }]],
    },
  },
});
