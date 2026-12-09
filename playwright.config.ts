import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests", testMatch: "**/*.spec.ts",
  timeout: 90_000,
  use: { baseURL: "http://localhost:3100", channel: "chrome", headless: true },
  webServer: { command: "npx next start -p 3100", url: "http://localhost:3100", reuseExistingServer: true, timeout: 120_000 },
});
