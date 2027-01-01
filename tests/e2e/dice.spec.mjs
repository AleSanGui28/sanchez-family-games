import { expect, test, openGame } from "../fixtures/browser.mjs";

test.skip(
  !process.env.PLAYWRIGHT_TARGET_URL &&
    process.env.PLAYWRIGHT_CANDIDATE !== "1",
  "React only",
);

test("rolls two independent dice and blocks extra clicks during animation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openGame(page, /^Dado Mágico/u);
  await expect(page).toHaveURL(/#\/dado-magico$/);
  await page.getByRole("button", { name: /Cómo jugar/ }).click();
  await page.locator("#help-done").click();
  await page.getByText("2 dados", { exact: true }).click();
  await page.evaluate(() => {
    let next = 0;
    Math.random = () => (next++ === 0 ? 0 : 0.999);
  });
  const roll = page.getByRole("button", { name: "Tirar los dados" });
  await roll.click();
  await expect(roll).toBeDisabled();
  await expect(
    page.getByRole("button", { name: "Número exacto" }),
  ).toBeDisabled();
  await expect(page.getByRole("status")).toHaveText("1 + 6 = 7");
  await page.getByText("1 dado", { exact: true }).click();
  await page.getByText("Tirar el dado", { exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("Salió el 6");
});

test("requires a new prediction and tracks each challenge independently", async ({
  page,
}) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./#/dado-magico");
  const button = (name) => page.getByRole("button", { name, exact: true });
  const roll = button("Tirar el dado");
  await button("Número exacto").click();
  await expect(roll).toBeDisabled();
  for (const choice of ["2", "3"]) {
    await button(choice).click();
    await roll.click();
    await expect(roll).toBeDisabled();
  }
  await expect(page.getByText("1 punto · 2 tiros")).toBeVisible();
  await button("Par o impar").click();
  await button("Impar").click();
  await roll.click();
  await expect(page.getByText("0 puntos · 1 tiro")).toBeVisible();
  await button("Par").click();
  await roll.click();
  await expect(page.getByRole("status")).toContainText("¡Acertaste!");
  await expect(page.getByText("1 punto · 2 tiros")).toBeVisible();
  await button("Reiniciar").click();
  await expect(page.getByText("0 puntos · 0 tiros")).toBeVisible();
  await button("Número exacto").click();
  await expect(page.getByText("1 punto · 2 tiros")).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(667);
  await page.locator(".home-link").click();
  await expect(page.locator("#open-dice")).toBeVisible();
});
