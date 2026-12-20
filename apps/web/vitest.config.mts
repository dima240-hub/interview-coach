import { fileURLToPath } from "node:url";
import { configDefaults, defineConfig } from "vitest/config";

// Sonar runs from the repo root, so lcov paths must be relative to it (apps/web/src/...).
const repoRoot = fileURLToPath(new URL("../..", import.meta.url));

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    exclude: [...configDefaults.exclude, "e2e/**"],
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      reporter: ["text-summary", ["lcov", { projectRoot: repoRoot }]],
    },
  },
});
