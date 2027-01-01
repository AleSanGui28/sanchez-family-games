import { expect, openGame, test } from "../fixtures/browser.mjs";

for (const [id, game] of [["mime", /^Mímica/u], ["taboo", /^Tabú/u]]) {
  test(`${id} rotates team actors and hides clues during pause`, async ({ page }) => {
    await openGame(page, game);
    await page.locator(`[data-${id}-style="teams"]`).click();
    await page.locator("#add").click();
    await page.locator("#add").click();
    await page.locator(`#${id}-seconds`).selectOption("0");
    await expect(page.locator(`#${id}-bonus`)).toBeDisabled();
    await page.locator(`#${id}-rounds`).selectOption("2");
    if (id === "taboo") await page.locator("#taboo-difficulty").selectOption("hard");
    await page.locator(`#${id}-start`).click();
    for (const actor of [1, 2, 3, 4]) {
      await expect(page.getByRole("heading", { name: `Turno de Jugador ${actor}` })).toBeVisible();
      await page.locator(`#${id}-go`).click();
      if (actor === 1) {
        const word = await page.locator(".game-card .word").innerText();
        if (id === "taboo") await expect(page.locator(".taboo-terms span")).toHaveCount(5);
        await page.keyboard.press("p");
        await expect(page.getByText(word, { exact: true })).toHaveCount(0);
        await expect(page.locator(".taboo-terms")).toHaveCount(0);
        await page.keyboard.press("p");
        await expect(page.locator(".game-card .word")).toHaveText(word);
        await page.keyboard.press(id === "taboo" ? "x" : "ArrowUp");
      }
      await page.locator(`#${id}-end-turn`).click();
      await page.locator(`#${id}-next`).click();
    }
    await expect(page.locator(`#${id}-again`)).toBeVisible();
    await expect(page.getByText(id === "taboo" ? "Equipo 2 · 0 pts" : "Equipo 1 · 1 pts", { exact: true })).toBeVisible();
    await page.locator(`#${id}-again`).click();
    await expect(page.getByRole("heading", { name: "Turno de Jugador 1" })).toBeVisible();
  });
}

test("mime pair and group challenges require enough players and reveal the actor count privately", async ({ page }) => {
  await openGame(page, /^Mímica/u);
  await page.locator("#mime-category").selectOption("mime:pair");
  await page.locator("#mime-start").click();
  await expect(page.locator("#mime-error")).toContainText("3 jugadores");
  await page.locator("#add").click();
  await page.locator("#mime-start").click();
  await page.locator("#mime-go").click();
  await expect(page.getByTestId("mime-actor-count")).toContainText("2 personas");
  await expect(page.getByText(/Invita a 1 persona más/u)).toBeVisible();
  await page.locator("#mime-pause").click();
  await expect(page.getByTestId("mime-actor-count")).toHaveCount(0);
  await page.locator("#mime-pause").click();
  await expect(page.getByTestId("mime-actor-count")).toContainText("2 personas");
  await page.locator("#mime-correct").click();
  await expect(page.locator(".game-head .tag")).toContainText("1 pts");

});

test("mime group challenges keep a guesser in both teams", async ({ page }) => {
  await openGame(page, /^Mímica/u);
  await page.locator('[data-mime-style="teams"]').click();
  await page.locator("#mime-category").selectOption("mime:group");
  while (await page.locator("input[data-name]").count() < 7) {
    await page.locator("#add").click();
  }
  await page.locator("#mime-start").click();
  await expect(page.locator("#mime-error")).toContainText("8 jugadores");
  await page.locator("#add").click();
  await page.locator("#mime-start").click();
  await page.locator("#mime-go").click();
  await expect(page.getByTestId("mime-actor-count")).toContainText("3 personas");
  await expect(page.getByText(/Invita a 2 personas más de tu equipo/u)).toBeVisible();
});
