import { expect, test } from "../fixtures/browser.mjs";

test.skip(!process.env.PLAYWRIGHT_TARGET_URL, "Hash routes are available in the React candidate.");

test("a direct game route reloads and returns to the home screen", async ({ page }) => {
  await page.goto("./#/mimica");
  await expect(page.getByRole("heading", { name: "Mímica", level: 1 })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Empezar Mímica" })).toBeVisible();
  await page.getByRole("button", { name: "Menú de juegos" }).click();
  await expect(page.getByRole("heading", { name: "Elige un juego" })).toBeVisible();
  await expect(page.getByRole("main")).toHaveCount(1);

  await page.getByRole("button", { name: /^Tabú/u }).click();
  await expect(page).toHaveURL(/#\/tabu$/u);
  await page.goBack();
  await expect(page.getByRole("heading", { name: "Elige un juego" })).toBeVisible();
});
