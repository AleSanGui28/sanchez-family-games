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
    // Hide later games before the first layout so the browser decodes the
    // original logos at the same display size on both mobile home screens.
    await page.addInitScript(() => {
      const observer = new MutationObserver(() => {
        if (!document.head) return;
        observer.disconnect();
        const style = document.createElement("style");
        style.textContent = 'img[src*="dice-logo"], #open-dice, img[src*="stopwatch-logo"], #open-stopwatch, #pokeno-card, img[src*="pokeno-logo"] {display:none!important}';
        document.head.append(style);
      });
      observer.observe(document, { childList: true, subtree: true });
    });
    await page.goto("./");
    await expect(page.getByRole("heading", { name: /Que empiece/u })).toBeVisible();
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
    // Counts change as content is added; compare the layout, not the catalog size.
    if (id === "who-am-i") {
      await page.locator(".category-name .small").evaluateAll((counts) =>
        counts.forEach((count) => (count.textContent = "00 palabras")),
      );
    }
    await expect(page).toHaveScreenshot(`${id}-setup-laptop.png`, { fullPage: true });
  });
}
