import { expect, openGame, test } from "../fixtures/browser.mjs";

test("impostor shows the optional category without the word and expires after a pause", async ({ page }) => {
  await page.clock.install();
  await openGame(page, /^Impostor/u);
  await page.locator("#imp-hint").check();
  await page.locator("#imp-seconds").selectOption("30");
  await page.locator("#start-imp").click();
  let impostors = 0;
  for (let index = 0; index < 3; index++) {
    await expect(page.locator(".secret-word")).toHaveCount(0);
    await page.locator("#reveal-role").click();
    if (await page.getByRole("heading", { name: "¡Eres impostor!" }).isVisible()) {
      await expect(page.locator(".role-clue")).toContainText("Categoría:");
      await expect(page.locator(".secret-word")).toHaveCount(0);
      impostors++;
    } else {
      await expect(page.locator(".secret-word")).toBeVisible();
    }
    await page.locator("#hide-role").click();
  }
  expect(impostors).toBe(1);
  await page.locator("#pause-discussion").click();
  const clock = page.locator("#discussion-clock");
  const frozen = await clock.innerText();
  await page.clock.runFor(31_000);
  await expect(clock).toHaveText(frozen);
  await page.locator("#pause-discussion").click();
  await page.clock.runFor(31_000);
  await expect(clock).toHaveText("0");
  await expect(page.locator("#pause-discussion")).toBeHidden();
  await expect(page.locator("#start-vote")).toBeVisible();
});

test("a tied vote expels nobody and a new ballot hides the old selection", async ({ page }) => {
  await openGame(page, /^Impostor/u);
  await page.locator("#start-imp").click();
  for (let index = 0; index < 3; index++) {
    await page.locator("#reveal-role").click();
    await page.locator("#hide-role").click();
  }
  await page.locator("#start-vote").click();
  for (let index = 0; index < 3; index++) {
    const voter = Number((await page.locator("h1").innerText()).split(" ").at(-1)) - 1;
    await page.locator("#open-ballot").click();
    await expect(page.locator("#confirm-vote")).toBeDisabled();
    await page.locator(`[data-vote="${(voter + 1) % 3}"]`).click();
    await page.locator("#confirm-vote").click();
    await expect(page.locator('[data-vote][aria-pressed="true"]')).toHaveCount(0);
  }
  await expect(page.getByRole("heading", { name: "¡Empate!" })).toBeVisible();
  await expect(page.locator(".alive-row strong").filter({ hasText: "1 voto" })).toHaveCount(3);
  await page.locator("#vote-again").click();
  await page.locator("#open-ballot").click();
  await expect(page.locator("#confirm-vote")).toBeDisabled();
});
