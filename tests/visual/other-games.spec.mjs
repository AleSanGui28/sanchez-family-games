import { expect, openGame, test } from "../fixtures/browser.mjs";

test("Impostor keeps the role handoff and private ballot appearance", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openGame(page, /^Impostor/u);
  await page.locator("#imp-seconds").selectOption("0");
  await page.locator("#start-imp").click();
  await expect(page.locator("#reveal-role")).toBeVisible();
  await expect(page).toHaveScreenshot("impostor-handoff-mobile.png", { fullPage: true });
  for (let index = 0; index < 3; index++) {
    await page.locator("#reveal-role").click();
    await page.locator("#hide-role").click();
  }
  await page.locator("#start-vote").click();
  await page.locator("#open-ballot").click();
  await expect(page.locator("#confirm-vote")).toBeVisible();
  await expect(page).toHaveScreenshot("impostor-ballot-mobile.png", { fullPage: true });
});

for (const [id, game] of [["mime", /^Mímica/u], ["taboo", /^Tabú/u]]) {
  test(`${id} turn and paused view match the original on a laptop`, async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.clock.setFixedTime(new Date("2026-12-26T12:00:00Z"));
    await openGame(page, game);
    // Keep the same existing sample card after deck expansion.
    await page.evaluate(() => { Math.random = () => 0; });
    await page.locator(`#${id}-start`).click();
    await page.locator(`#${id}-go`).click();
    await expect(page.locator(`#${id}-correct`)).toBeVisible();
    await expect(page).toHaveScreenshot(`${id}-turn-laptop.png`, { fullPage: true });
    await page.locator(`#${id}-pause`).click();
    await expect(page.locator(`#${id}-pause`)).toHaveText("Reanudar");
    await expect(page).toHaveScreenshot(`${id}-pause-laptop.png`, { fullPage: true });
  });
}
