import { expect, openGame, test } from "../fixtures/browser.mjs";

async function enterClassicTurn(page) {
  await page.locator("#ready").click();
  await page.locator("#hide").click();
}

test("teams keep a pass penalty after recovery and exhaust incorrect attempts", async ({ page }) => {
  await openGame(page, /^¿Quién soy\?/u);
  await page.getByRole("button", { name: /Por equipos/u }).click();
  await page.getByRole("textbox", { name: "Nombre del equipo 1" }).fill("Equipo Alfa");
  await page.getByRole("textbox", { name: "Nombre del equipo 2" }).fill("Equipo Beta");
  await page.locator("#rounds").selectOption("1");
  await page.locator("#pass-penalty").selectOption("2");
  await page.locator("#attempt-limit").selectOption("1");
  await page.locator("#recover-words").check();
  await page.locator("#time-limited").uncheck();
  await page.locator("#start").click();
  await enterClassicTurn(page);
  await page.locator("#pass").click();
  await expect(page.getByRole("heading", { name: "¿Otra oportunidad?" })).toBeVisible();
  await page.locator("#recover").click();
  await page.locator("#correct").click();
  await expect(page.getByText("Jugador 1: -1 punto(s) para Equipo Alfa.", { exact: true })).toBeVisible();
  await page.locator("#next").click();
  await enterClassicTurn(page);
  await page.locator("#wrong").click();
  await expect(page.getByText("Jugador 2: +0 punto(s) para Equipo Beta.", { exact: true })).toBeVisible();
  await page.locator("#next").click();
  await expect(page.getByRole("heading", { name: "¡Equipo ganador!" })).toBeVisible();
  await expect(page.getByText("Equipo Beta · 0 punto(s)", { exact: true })).toBeVisible();
  await page.locator("#menu").click();
  await expect(page.getByRole("textbox", { name: "Nombre del equipo 1" })).toHaveValue("Equipo Alfa");
});

test("classic timeout scores zero and reveals the answer only in the summary", async ({ page }) => {
  await page.clock.install();
  await openGame(page, /^¿Quién soy\?/u);
  await page.locator("#duration").selectOption("30");
  await page.locator("#start").click();
  await page.locator("#ready").click();
  const word = await page.locator(".reveal-card .word").innerText();
  await page.locator("#hide").click();
  await expect(page.getByText(word, { exact: true })).toHaveCount(0);
  await page.clock.runFor(31_000);
  await expect(page.getByRole("heading", { name: "¡Turno terminado!" })).toBeVisible();
  await expect(page.getByText("Jugador 1: +0 punto(s).", { exact: true })).toBeVisible();
  await expect(page.getByText(word, { exact: true })).toBeVisible();
});

test("classic carries bonus time into a tiebreaker and keeps base points", async ({ page }) => {
  await openGame(page, /^¿Quién soy\?/u);
  await page.locator("#rounds").selectOption("1");
  await page.locator("#time-bonus").selectOption("5");
  await page.locator("#auto-tie").check();
  await page.locator("#start").click();

  for (let player = 0; player < 2; player++) {
    await enterClassicTurn(page);
    await page.locator("#correct").click();
    await page.locator("#next").click();
  }
  for (let player = 0; player < 2; player++) {
    await expect(page.getByText("Desempate · ronda 1", { exact: true })).toBeVisible();
    await expect(page.getByText("Tiempo: 65 segundos", { exact: true })).toBeVisible();
    await enterClassicTurn(page);
    await page.locator(player === 0 ? "#correct" : "#pass").click();
    await page.locator("#next").click();
  }
  await expect(page.getByRole("heading", { name: "¡Tenemos ganador!" })).toBeVisible();
  await expect(page.getByText("Jugador 1 · 1 punto(s) · desempate: 1 pts", { exact: true })).toBeVisible();
});

test("forehead ends immediately when the player reaches the target score", async ({ page }) => {
  await openGame(page, /^¿Quién soy\?/u);
  await page.locator('[data-mode="forehead"]').click();
  await page.locator("#win-target").selectOption("3");
  await page.locator("#time-limited").uncheck();
  await page.locator("#start").click();
  await page.locator("#ready").click();
  for (let point = 0; point < 3; point++) await page.locator("#correct").click();
  await expect(page.getByText("¡Meta de 3 puntos alcanzada!", { exact: true })).toBeVisible();
  await page.locator("#next").click();
  await expect(page.getByText("Jugador 1 · 3 punto(s)", { exact: true })).toBeVisible();
});

test("forehead recognizes up and down pointer swipes in landscape", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await openGame(page, /^¿Quién soy\?/u);
  await page.locator('[data-mode="forehead"]').click();
  await page.locator("#time-limited").uncheck();
  await page.locator("#start").click();
  await page.locator("#ready").click();
  const card = page.locator(".gesture-card");
  await expect(card).toBeVisible();
  const box = await card.boundingBox();
  if (!box) throw new Error("The forehead word card is not visible.");
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;

  for (const distance of [-80, 80]) {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y + distance, { steps: 5 });
    await page.mouse.up();
  }
  await page.locator("#end-turn").click();
  await expect(page.getByText("Jugador 1: +1 punto(s).", { exact: true })).toBeVisible();
  await expect(page.locator(".result")).toHaveCount(2);
});
