import { expect, openGame, test } from "../fixtures/browser.mjs";

for (const [name, width, height] of [
  ["mobile", 390, 844],
  ["landscape", 844, 390],
  ["tablet", 768, 1024],
  ["laptop", 1366, 768],
  ["desktop", 1920, 1080],
]) {
  test(`home at ${width}×${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("./");
    await expect(page.getByRole("heading", { name: /Que empiece/u })).toBeVisible();
    // Compare the original four tiles and header without the newer games.
    await page.addStyleTag({content:'img[src*="dice-logo"], #open-dice, img[src*="stopwatch-logo"], #open-stopwatch, #pokeno-card, img[src*="pokeno-logo"] {display:none}'});
    await expect(page).toHaveScreenshot(`home-${name}.png`, { fullPage: true });
  });
}

for (const [name, id] of [
  [/^¿Quién soy\?/u, "who-am-i"],
  [/^Impostor/u, "impostor"],
  [/^Mímica/u, "charades"],
  [/^Tabú/u, "taboo"],
]) {
  test(`${id} setup at laptop size`, async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    await openGame(page, name);
    await expect(page.getByRole("button", { name: /Cómo jugar/u })).toBeVisible();
    await expect(page).toHaveScreenshot(`${id}-setup-laptop.png`, { fullPage: true });
  });
}
