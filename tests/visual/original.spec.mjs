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
    const candidate = process.env.PLAYWRIGHT_CANDIDATE === "1" || !!process.env.PLAYWRIGHT_TARGET_URL;
    await page.goto("./");
    await expect(page.getByRole("heading", { name: /Que empiece/u })).toBeVisible();
    await expect(page.locator(".game-menu-card")).toHaveCount(candidate ? 8 : 4);
    await page.locator("main img").evaluateAll((images) =>
      Promise.all(images.map((image) => image.decode())),
    );
    if (candidate) {
      const cards = await page.locator(".game-menu-card").evaluateAll((items) =>
        items.map((item) => item.getBoundingClientRect().toJSON()),
      );
      expect(cards.every((card) => card.left >= 0 && card.right <= width)).toBe(true);
      expect(cards[0].top < height).toBe(true);
      expect(cards[0].top === cards[1].top).toBe(width >= 760);
      expect(cards[4].width).toBeCloseTo(cards[0].width, 0);
      expect(cards[4].top === cards[5].top).toBe(width >= 760);
      // The redesigned home has its own Windows snapshots. Linux CI generates
      // only the four-game original, so check the responsive layout there.
      if (process.platform !== "win32") return;
    }
    const prefix = candidate ? "home-react" : "home";
    await expect(page).toHaveScreenshot(`${prefix}-${name}.png`, {
      fullPage: true,
      timeout: 15000,
    });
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
