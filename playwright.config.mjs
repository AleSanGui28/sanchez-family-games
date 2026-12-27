import { defineConfig, devices } from "@playwright/test";

const target = process.env.PLAYWRIGHT_TARGET_URL;
const baseURL = target ? `${target.replace(/\/+$/u, "")}/` : "http://127.0.0.1:4179/";

export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.mjs",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: [["list"], ["html", { open: "never" }]],
  use: { baseURL, trace: "retain-on-failure", screenshot: "only-on-failure" },
  expect: {
    toHaveScreenshot: { animations: "disabled", scale: "css" },
  },
  snapshotPathTemplate: "{testDir}/visual/baselines/{platform}/{projectName}/{arg}{ext}",
  projects: [
    { name: "chromium", use: devices["Desktop Chrome"] },
    { name: "firefox", testIgnore: "**/visual/**", use: devices["Desktop Firefox"] },
    { name: "webkit", testIgnore: "**/visual/**", use: devices["Desktop Safari"] },
  ],
  webServer: target
    ? undefined
    : { command: "node scripts/serve-original.mjs", url: baseURL, reuseExistingServer: false },
});
