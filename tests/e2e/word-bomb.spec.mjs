import { test, expect, openGame } from "../fixtures/browser.mjs";
test.skip(
  !process.env.PLAYWRIGHT_TARGET_URL &&
    process.env.PLAYWRIGHT_CANDIDATE !== "1",
  "React only",
);
const button = (page, name) => page.getByRole("button", { name, exact: true });
const click = (page, name) => button(page, name).click();
const setup = async (page) => {
  await page.clock.install({ time: new Date("2026-12-26T12:00:00Z") });
  await page.clock.pauseAt(new Date("2026-12-26T12:01:00Z"));
  await openGame(page, /^Bomba de palabras/u);
  await page
    .getByLabel("Modalidad", { exact: false })
    .first()
    .selectOption("category");
  await page.getByLabel("Duración").selectOption("fast");
  await page.evaluate(() => {
    crypto.getRandomValues = (a) => a.fill(0);
  });
};
const start = async (page) => {
  await click(page, "Empezar partida");
  await click(page, "Iniciar bomba");
};
test("individual elimination, deadline across passes and pause, rematch and other games", async ({
  page,
}) => {
  await setup(page);
  await page.getByLabel("Vidas").fill("1");
  await click(page, "+ Añadir jugador");
  await page.getByLabel("Estilo del reloj").selectOption("countdown");
  await start(page);
  await page.clock.fastForward(6000);
  await click(page, "Pasar bomba");
  await expect(page.getByRole("timer")).toHaveText("4 s");
  await click(page, "Pausar");
  await page.clock.fastForward(60000);
  await click(page, "Reanudar");
  await page.clock.fastForward(3999);
  await expect(button(page, "Pasar bomba")).toBeVisible();
  await page.clock.fastForward(1);
  await expect(page.getByText("¡Le explotó a Jugador 2!")).toBeVisible();
  await expect(page.getByText("Eliminado")).toHaveCount(1);
  await click(page, "Siguiente ronda");
  await expect(page.getByText("Sigue Jugador 1")).toBeVisible();
  await click(page, "Iniciar bomba");
  await page.clock.fastForward(10000);
  await expect(page.getByText("¡Ganó Jugador 1!")).toBeVisible();
  await click(page, "Revancha");
  await expect(page.getByText("1 ♥")).toHaveCount(3);
  await click(page, "Finalizar partida");
  await click(page, "Finalizar");
  await click(page, "‹ Menú de juegos");
  await page.locator("#open-mime").click();
  await expect(page.locator("#mime-start")).toBeVisible();
});
test("team profiles rotate and scores persist", async ({ page }) => {
  await setup(page);
  await page.getByLabel("Forma de juego").selectOption("teams");
  await page.getByLabel("Victoria").selectOption("points");
  await page.getByRole("spinbutton", { name: /Rondas/ }).fill("1");
  await page.getByLabel("Nombre del equipo 1").fill("Sol");
  await page.getByLabel("Nombre del equipo 2").fill("Luna");
  await page.getByLabel("Nombre del jugador 1", { exact: true }).fill("Ana");
  await click(page, "Guardar perfil del jugador 1");
  await click(page, "+ Añadir jugador");
  await click(page, "+ Añadir jugador");
  await page.getByLabel("Nombre del jugador 3", { exact: true }).fill("Eva");
  await page.getByLabel("Nombre del jugador 4", { exact: true }).fill("Luis");
  await page.getByLabel("Equipo del jugador 3").selectOption("1");
  await page.getByLabel("Equipo del jugador 4").selectOption("0");
  await start(page);
  await expect(page.getByText("Ana · Sol")).toBeVisible();
  await click(page, "Pasar bomba");
  await expect(page.getByText("Jugador 2 · Luna")).toBeVisible();
  await click(page, "Pasar bomba");
  await expect(page.getByText("Luis · Sol")).toBeVisible();
  await page.clock.fastForward(10000);
  await expect(page.getByText("¡Ganó Luna!")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Victoria")).toHaveValue("points");
  await expect(page.getByText("Ana", { exact: true })).toBeVisible();
  await page.locator("summary").filter({ hasText: "Historial" }).click();
  await expect(page.getByText("Victoria de Luna")).toBeVisible();
});
test("free play, hidden clock, background pause, restart and responsive controls", async ({
  page,
}) => {
  await setup(page);
  await page.getByLabel("Victoria").selectOption("free");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await start(page);
  await expect(page.getByRole("timer")).toHaveCount(0);
  await expect(page.getByLabel("Marcador")).toHaveCount(0);
  await expect(page.getByAltText("Bomba de palabras")).toHaveCSS(
    "animation-name",
    "none",
  );
  for (const [width, height] of [
    [320, 640],
    [667, 375],
    [844, 390],
    [768, 1024],
    [1366, 768],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(button(page, "Pasar bomba")).toBeInViewport({ ratio: 1 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
  await click(page, "Pasar bomba");
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      value: true,
      configurable: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
    delete document.hidden;
  });
  await expect(page.getByText("En pausa")).toBeVisible();
  await click(page, "Reiniciar ronda");
  await click(page, "Reiniciar");
  await expect(page.getByText("Sigue Jugador 2")).toBeVisible();
  await click(page, "Iniciar bomba");
  await page.clock.fastForward(10000);
  await click(page, "Siguiente ronda");
  await click(page, "Finalizar partida");
  await click(page, "Finalizar");
  await expect(page.getByText("Partida finalizada")).toBeVisible();
});

test("custom interval, chained words and duplicate prevention", async ({
  page,
}) => {
  await setup(page);
  await page.getByLabel("Modalidad").first().selectOption("chain");
  await page.getByLabel("Duración").selectOption("custom");
  await page.getByLabel("Mínimo (s)").fill("5");
  await page.getByLabel("Máximo (s)").fill("4");
  await expect(button(page, "Empezar partida")).toBeDisabled();
  await page.getByLabel("Máximo (s)").fill("8");
  await start(page);
  const field = page.getByRole("textbox", { name: "Respuesta" });
  for (const word of ["Árbol", "luna"]) {
    await field.fill(word);
    await click(page, "Pasar bomba");
  }
  await field.fill("arbol");
  await expect(button(page, "Pasar bomba")).toBeDisabled();
  await expect(page.getByRole("alert")).toContainText("Ya se usó");
  await page.clock.fastForward(5000);
  await expect(page.getByText("¡Le explotó a Jugador 1!")).toBeVisible();
});

test("progressive cues follow the original deadline and pause without revealing seconds", async ({
  page,
}) => {
  await setup(page);
  await expect(page.getByLabel("Estilo del reloj")).toHaveValue("progressive");
  await page.getByLabel("Duración").selectOption("normal");
  await start(page);
  await expect(page.getByRole("timer")).toHaveCount(0);
  await expect(page.getByRole("status")).toHaveText("Tic… tac…");
  await page.clock.fastForward(5000);
  await expect(page.getByRole("status")).toHaveText("Se acelera");
  await click(page, "Pasar bomba");
  await page.clock.fastForward(5000);
  await expect(page.getByRole("status")).toHaveText("¡Rápido!");
  await click(page, "Pausar");
  await page.clock.fastForward(25000);
  await click(page, "Reanudar");
  await page.clock.fastForward(5000);
  await expect(page.getByRole("status")).toHaveText("¡A punto de explotar!");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.getByAltText("Bomba de palabras")).toHaveCSS(
    "animation-name",
    "none",
  );
  await page.clock.fastForward(5000);
  await expect(page.getByText("¡Le explotó a Jugador 2!")).toBeVisible();
});
test("unpredictable mode gives no warnings, even in the final second", async ({
  page,
}) => {
  await setup(page);
  await page.getByLabel("Estilo del reloj").selectOption("hidden");
  await start(page);
  await page.clock.fastForward(9500);
  await expect(page.getByRole("status")).toHaveCount(0);
  await expect(page.getByRole("timer")).toHaveCount(0);
  await expect(page.locator("[data-stage]")).toHaveCount(0);
  await page.clock.fastForward(500);
  await expect(page.getByRole("img", { name: "Explosión" })).toBeVisible();
});
