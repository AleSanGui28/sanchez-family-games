import { defineConfig, devices } from "@playwright/test";

const target = process.env.PLAYWRIGHT_TARGET_URL;
const preview = process.env.PLAYWRIGHT_CANDIDATE === "1";
const baseURL = target
  ? `${target.replace(/\/+$/u, "")}/`
  : preview
    ? "http://127.0.0.1:4173/sanchez-family-games/"
    : "http://127.0.0.1:4179/";
const baselineDir =
  process.env.PLAYWRIGHT_BASELINES_DIR || "{testDir}/visual/baselines";
const label = process.env.PLAYWRIGHT_RUN_LABEL;

export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.mjs",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: [
    ["list"],
    [
      "html",
      {
        open: "never",
        outputFolder: label
          ? `playwright-report/${label}`
          : "playwright-report",
      },
    ],
  ],
  outputDir: label ? `test-results/${label}` : "test-results",
  use: { baseURL, trace: "retain-on-failure", screenshot: "only-on-failure" },
  expect: {
    toHaveScreenshot: { animations: "disabled", scale: "css" },
  },
  snapshotPathTemplate: `${baselineDir}/{platform}/{projectName}/{arg}{ext}`,
  projects: [
    { name: "chromium", use: devices["Desktop Chrome"] },
    {
      name: "firefox",
      testIgnore: "**/visual/**",
      use: devices["Desktop Firefox"],
    },
    {
      name: "webkit",
      testIgnore: "**/visual/**",
      use: devices["Desktop Safari"],
    },
  ],
  webServer: target
    ? undefined
    : {
        command: preview
          ? "npm run preview -- --port 4173 --strictPort"
          : "node scripts/serve-original.mjs",
        url: baseURL,
        reuseExistingServer: false,
      },
});
