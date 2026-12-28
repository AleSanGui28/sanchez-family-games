import { expect, test } from "../fixtures/browser.mjs";

test.skip(!process.env.PLAYWRIGHT_TARGET_URL && process.env.PLAYWRIGHT_CANDIDATE !== "1",
  "Hash routes are available in the React candidate.");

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

test("leaving and reopening a React game cleans up its view and active turn", async ({ page }) => {
  const errors = [];
  page.on("console", (message) => {
    if (message.type() === "error" && !message.text().startsWith("Failed to load resource")) {
      errors.push(message.text());
    }
  });
  await page.goto("./");
  await page.locator("#open-who").click();
  await page.locator('[data-mode="forehead"]').click();
  await page.locator("#start").click();
  await page.locator("#ready").click();
  await expect(page.locator("#pause")).toBeVisible();
  await page.goBack();
  await expect(page.getByRole("heading", { name: "Elige un juego" })).toBeVisible();
  await page.locator("#open-mime").click();
  await expect(page.getByRole("heading", { name: "Mímica", level: 1 })).toBeVisible();
  await page.locator("#home-menu").click();
  await page.locator("#open-who").click();
  await expect(page.getByRole("button", { name: "Empezar partida" })).toBeVisible();
  await expect(page.locator("#pause")).toHaveCount(0);
  expect(errors).toEqual([]);
});
