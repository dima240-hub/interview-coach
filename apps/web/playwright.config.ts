import { defineConfig, devices } from "@playwright/test";

const PORT = 3102;
const baseURL = `http://localhost:${PORT}`;
const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  reporter: isCI
    ? [["github"], ["html", { open: "never" }]]
    : [["list"], ["html", { open: "never" }]],
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `pnpm build && NODE_OPTIONS="--import ./e2e/support/mock-gateway.mts" pnpm start --port ${PORT}`,
    env: { AI_GATEWAY_API_KEY: "e2e", AI_MODEL: "e2e/mock" },
    url: baseURL,
    // A server already running on this port may not have the mock, so it could call the real AI.
    reuseExistingServer: false,
    timeout: 180_000,
  },
});
