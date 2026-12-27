import { expect, openGame, test } from "../fixtures/browser.mjs";

test("classic hides the custom word, persists it, and completes a match", async ({ page }) => {
  await openGame(page, /^¿Quién soy\?/u);
  await page.getByRole("button", { name: /Personalizadas/u }).click();
  await page.locator("#rounds").selectOption("1");
  await page.getByRole("button", { name: "Empezar partida" }).click();
  await page.locator("#ready").click();
  await page.locator("#show-create-category").click();
  await page.locator("#new-category-name").fill("Categoría de prueba");
  await page.locator("#create-category").click();
  await page.locator("#custom-word").fill("Nube de ensayo");
  await page.locator("#save-custom-word").click();
  await expect(page.locator("#save-custom-word")).toBeDisabled();
  await expect(page.locator("#custom-save-status")).toContainText("Palabra guardada");
  await page.locator("#custom-word-form button[type=submit]").click();
  await expect(page.getByText("Nube de ensayo", { exact: true })).toHaveCount(0);
  await page.locator("#correct").click();
  await page.locator("#next").click();
  await page.locator("#ready").click();
  await page.locator("#custom-word").fill("Otro ejemplo ficticio");
  await page.locator("#custom-word-form button[type=submit]").click();
  await page.locator("#pass").click();
  await page.locator("#next").click();
  await expect(page.locator("#again")).toBeVisible();
  await page.reload();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("quien-soy-custom-words-v1")));
  expect(saved).toContainEqual({ word: "Nube de ensayo", category: "Categoría de prueba", level: "easy" });
});

test.describe("forehead landscape", () => {
  test.use({ viewport: { width: 844, height: 390 }, hasTouch: true });

  test("uses keyboard controls and preserves time and secrecy while paused", async ({ page }) => {
    await page.clock.install();
    await openGame(page, /^¿Quién soy\?/u);
    await page.getByRole("button", { name: /En la frente/u }).click();
    await page.locator("#start").click();
    await page.locator("#ready").click();
    const word = await page.locator(".gesture-card .word").innerText();
    await page.keyboard.press("p");
    await expect(page.locator("#resume")).toBeVisible();
    await expect(page.getByText(word, { exact: true })).toHaveCount(0);
    await page.clock.runFor(65_000);
    await expect(page.locator("#resume")).toBeVisible();
    await page.locator("#resume").click();
    await expect(page.getByText(word, { exact: true })).toBeVisible();
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("ArrowDown");
    await page.locator("#end-turn").click();
    await expect(page.locator("#next")).toBeVisible();
    await expect(page.getByText("Jugador 1: +1 punto(s).", { exact: true })).toBeVisible();
  });
});

test("impostor hides roles between players and excludes self from ballots", async ({ page }) => {
  await openGame(page, /^Impostor/u);
  await page.getByRole("button", { name: "Empezar Impostor" }).click();
  for (let player = 0; player < 3; player++) {
    await expect(page.locator("#hide-role")).toHaveCount(0);
    await page.locator("#reveal-role").click();
    await expect(page.locator("#reveal-role")).toHaveCount(0);
    await page.locator("#hide-role").click();
  }
  await page.locator("#pause-discussion").click();
  await expect(page.getByText("En pausa", { exact: true })).toBeVisible();
  await page.locator("#pause-discussion").click();
  await page.locator("#start-vote").click();
  for (let player = 0; player < 3; player++) {
    const voter = await page.getByRole("heading", { level: 1 }).innerText();
    await page.locator("#open-ballot").click();
    const candidates = page.locator("[data-vote]");
    await expect(candidates).toHaveCount(2);
    await expect(candidates.filter({ hasText: voter })).toHaveCount(0);
    await expect(page.locator("#confirm-vote")).toBeDisabled();
    await candidates.first().click();
    await page.locator("#confirm-vote").click();
  }
  if (await page.locator("#continue-imp").isVisible()) {
    await page.locator("#continue-imp").click();
  }
  await expect(page.locator("#again-imp")).toBeVisible();
});

for (const [name, id, result] of [
  [/^Mímica/u, "mime", "¡Tenemos ganador!"],
  [/^Tabú/u, "taboo", "¡Empate!"],
]) {
  test(`${id} pauses, scores, and completes a two-player match`, async ({ page }) => {
    await openGame(page, name);
    await page.locator(`#${id}-rounds`).selectOption("1");
    if (id === "taboo") await page.locator("#taboo-violationPenalty").selectOption("1");
    await page.locator(`#${id}-start`).click();
    for (let player = 0; player < 2; player++) {
      await page.locator(`#${id}-go`).click();
      if (player === 0) {
        await page.locator(`#${id}-pause`).click();
        await expect(page.locator(`#${id}-correct`)).toBeHidden();
        await page.locator(`#${id}-pause`).click();
        await page.locator(`#${id}-correct`).click();
        if (id === "taboo") await page.locator("#taboo-violation").click();
      }
      await page.locator(`#${id}-end-turn`).click();
      await page.locator(`#${id}-next`).click();
    }
    await expect(page.getByRole("heading", { name: result })).toBeVisible();
    await expect(page.locator(`#${id}-again`)).toBeVisible();
  });
}

test("removing a roster entry preserves its profile and the guide restores focus", async ({ page }) => {
  await openGame(page, /^¿Quién soy\?/u);
  const guide = page.getByRole("button", { name: /Cómo jugar/u });
  await guide.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(guide).toBeFocused();
  await page.locator('[data-name="0"]').fill("Persona Alfa");
  await page.locator('[data-save-player="0"]').click();
  await page.locator("#add").click();
  await page.locator('[data-remove="0"]').click();
  await expect(page.locator('[data-name="0"]')).not.toHaveValue("Persona Alfa");
  await page.reload();
  await page.getByRole("button", { name: /^¿Quién soy\?/u }).first().click();
  await expect(page.getByText("Persona Alfa", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Usar", exact: true }).click();
  await expect(page.locator('[data-name="0"]')).toHaveValue("Persona Alfa");
});
