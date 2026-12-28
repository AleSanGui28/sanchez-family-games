import { expect, openGame, test } from "../fixtures/browser.mjs";

test("who-am-i guide matches the original in the viewport", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await openGame(page, /^¿Quién soy\?/u);
  await page.locator("#open-game-help").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page).toHaveScreenshot("who-guide-laptop.png");
});

test("classic custom entry, hidden answer and paused turn match the original", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.clock.setFixedTime(new Date("2026-12-26T12:00:00Z"));
  await openGame(page, /^¿Quién soy\?/u);
  await page.locator('[data-word-source="custom"]').click();
  await page.locator("#start").click();
  await page.locator("#ready").click();
  await expect(page.locator("#custom-word")).toBeVisible();
  await expect(page).toHaveScreenshot("who-classic-custom-entry.png", { fullPage: true });
  await page.locator("#custom-word").fill("Palabra de prueba");
  await page.locator("#custom-word-form button[type=submit]").click();
  await expect(page.locator(".hidden-word")).toBeVisible();
  // Chromium on Linux can rasterize one pixel on the edge of the timer glyph differently.
  await expect(page).toHaveScreenshot("who-classic-hidden-answer.png", {
    fullPage: true,
    maxDiffPixels: 1,
  });
  await page.locator("#pause").click();
  await expect(page.locator("#resume")).toBeVisible();
  await expect(page).toHaveScreenshot("who-classic-pause.png", { fullPage: true });
});

test("forehead play and pause match the original in landscape", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.clock.setFixedTime(new Date("2026-12-26T12:00:00Z"));
  await page.addInitScript(() => {
    Object.defineProperty(window, "DeviceOrientationEvent", { value: undefined, configurable: true });
  });
  await openGame(page, /^¿Quién soy\?/u);
  await page.locator('[data-mode="forehead"]').click();
  await page.locator("#start").click();
  await page.locator("#ready").click();
  await expect(page.locator("#end-turn")).toBeVisible();
  await expect(page).toHaveScreenshot("who-forehead-landscape.png", { fullPage: true });
  await page.locator("#pause").click();
  await expect(page.locator("#resume")).toBeVisible();
  await expect(page).toHaveScreenshot("who-forehead-landscape-pause.png", { fullPage: true });
});
