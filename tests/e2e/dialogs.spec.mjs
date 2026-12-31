import { expect, test } from "../fixtures/browser.mjs";

test.skip(
  !process.env.PLAYWRIGHT_TARGET_URL &&
    process.env.PLAYWRIGHT_CANDIDATE !== "1",
  "Themed dialogs are available in the React candidate.",
);

test("validation identifies the first incomplete field and returns focus", async ({
  page,
}) => {
  await page.goto("./#/familia");
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  const dialog = page.getByRole("alertdialog");
  await expect(dialog).toHaveAccessibleName("Correo electrónico");
  await dialog.getByText("Entendido").click();
  await expect(page.locator("#cloud-email")).toBeFocused();
});

test("exit confirmation suspends the turn, hides the clue and blocks shortcuts", async ({
  page,
}) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.clock.install();
  await page.goto("./#/mimica");
  await page.locator("#mime-start").click();
  await page.locator("#mime-go").click();
  const word = page.locator(".game-card .word");
  const clue = await word.innerText();
  const quit = page.locator("#mime-quit");
  await quit.click();
  const dialog = page.getByRole("alertdialog");
  await expect(dialog.getByText("Cancelar")).toBeFocused();
  await page.keyboard.press("p");
  await expect(word).toHaveText("En pausa");
  await page.clock.fastForward(180000);
  await page.keyboard.press("Escape");
  await expect(word).toHaveText(clue);
  await page.locator("#mime-pause").click();
  await quit.click();
  await dialog.getByText("Cancelar").click();
  await expect(word).toHaveText("En pausa");
  await quit.click();
  await dialog.getByText("Terminar", { exact: true }).click();
  await expect(page.locator("#mime-again")).toBeVisible();
});
