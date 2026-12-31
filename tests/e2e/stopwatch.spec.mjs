import { expect, test, openGame } from "../fixtures/browser.mjs";

test.skip(
  !process.env.PLAYWRIGHT_TARGET_URL &&
    process.env.PLAYWRIGHT_CANDIDATE !== "1",
  "The stopwatch is available in the React build.",
);

test("scores equal misses and an exact hit, then resets on a new challenge", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  await page.clock.pauseAt(new Date("2026-01-01T00:00:01Z"));
  await openGame(page, /Justo a tiempo/u);
  const play = page.getByRole("button", {
    name: /^(Iniciar|Volver a intentar|Detener)$/u,
  });
  const timer = page.getByRole("timer");
  const status = page.getByRole("status");
  for (const [duration, message] of [
    [9980, "Te faltaron 0,02 s"],
    [10020, "Te pasaste por 0,02 s"],
    [10000, "¡Tiempo perfecto!"],
  ]) {
    await play.click();
    await page.clock.fastForward(duration);
    await play.click();
    await expect(status).toHaveText(message);
    await expect(page.locator(".winner")).toHaveCount(
      duration === 10020 ? 2 : 1,
    );
  }
  await expect(page.locator(".winner")).toContainText("Intento 3");
  await page.getByText("5 s", { exact: true }).click();
  await expect(page.locator(".score-row")).toHaveCount(0);
  await page.getByLabel("A ciegas").check();
  await play.click();
  await page.clock.fastForward(5000);
  await expect(timer).toHaveText("—,—");
  await expect(page.getByLabel("A ciegas")).toBeDisabled();
  await play.click();
  await expect(timer).toHaveText("5,00");
  await expect(status).toHaveText("¡Tiempo perfecto!");
  await page.getByRole("button", { name: "Nueva ronda", exact: true }).click();
  await expect(timer).toHaveText("0,00");
});

test.describe("landscape", () => {
  test.use({ hasTouch: true, viewport: { width: 667, height: 375 } });
  test("touch controls fit and leaving cancels a running turn", async ({
    page,
  }) => {
    await page.goto("./#/cronometro");
    await page.getByText("Iniciar", { exact: true }).tap();
    const stop = page.getByText("Detener", { exact: true });
    await expect(stop).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("timer")).not.toHaveText("0,00");
    await stop.tap();
    await page
      .getByRole("button", { name: "Volver a intentar", exact: true })
      .tap();
    await expect(stop).toBeVisible();
    await expect(page.getByRole("timer")).toHaveText(/^[1-9]/u);
    await page.getByText("‹ Menú de juegos").tap();
    await page.locator("#open-stopwatch").tap();
    await expect(page.getByRole("timer")).toHaveText("0,00");
  });
});

test("custom and random targets support blind attempts and fair retries", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  await page.clock.pauseAt(new Date("2026-01-01T00:00:01Z"));
  await page.goto("./#/cronometro");
  const input = page.getByLabel("Otra meta en segundos");
  const start = page.getByRole("button", { name: "Iniciar", exact: true });
  const stop = page.getByRole("button", { name: "Detener", exact: true });
  const random = page.getByText("Al azar", { exact: true });
  await page.getByLabel("A ciegas").check();
  for (const invalid of ["0", "-1", "1,234", "1000", "abc", ""]) {
    await input.fill(invalid);
    await expect(start).toBeDisabled();
  }
  for (const valid of ["7.25", "7,25"]) {
    await input.fill(valid);
    await expect(page.getByText("Meta · 7,25 s")).toBeVisible();
  }
  await start.click();
  await expect(random).toBeDisabled();
  await expect(input).toBeDisabled();
  await page.clock.fastForward(7250);
  await stop.click();
  await expect(page.getByRole("status")).toHaveText("¡Tiempo perfecto!");
  await random.click();
  await expect(page.locator(".score-row")).toHaveCount(0);
  const goal = page.getByText(/^Meta · /u);
  const first = await goal.innerText();
  const seconds = Number(first.split(" ")[2].replace(",", "."));
  expect(seconds).toBeGreaterThanOrEqual(5);
  expect(seconds).toBeLessThanOrEqual(30);
  await start.click();
  await page.clock.fastForward(Math.round(seconds * 1000));
  await expect(page.getByRole("timer")).toHaveText("—,—");
  await stop.click();
  await expect(page.getByRole("status")).toHaveText("¡Tiempo perfecto!");
  await page
    .getByRole("button", { name: "Volver a intentar", exact: true })
    .click();
  await expect(goal).toHaveText(first);
  await stop.click();
  await page.getByRole("button", { name: "Nueva ronda", exact: true }).click();
  await expect(goal).not.toHaveText(first);
  await expect(input).toHaveValue("");
});

test("teams rotate players, add points across rounds and reset on rematch", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  await page.clock.pauseAt(new Date("2026-01-01T00:00:01Z"));
  await page.goto("./#/cronometro");
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  await page.getByLabel("Otra meta en segundos").fill("2,50");
  await page.getByLabel("A ciegas").check();
  await click("Jugar en equipos");
  await page.getByLabel("Nombre del equipo 1").fill("Sol");
  await page.getByLabel("Nombre del equipo 2").fill("sol");
  await expect(
    page.getByRole("button", { name: "Empezar partida" }),
  ).toBeDisabled();
  await page.getByLabel("Nombre del equipo 2").fill("Luna");
  await page.getByLabel("Integrantes del equipo 1").fill("A, B");
  await click("Empezar partida");
  const turn = async (ms) => {
    await click("Iniciar");
    await page.clock.fastForward(ms);
    await expect(page.getByRole("timer")).toHaveText("—,—");
    await click("Detener");
  };
  for (const [i, member] of ["A", "B", "A"].entries()) {
    if (i) await click("Siguiente ronda");
    await expect(page.getByText("Turno de Sol · " + member)).toBeVisible();
    await turn(2500);
    await expect(page.getByText("Turno de Luna")).toBeVisible();
    await turn(i === 2 ? 4000 : 2430);
  }
  await expect(page.getByText("¡Ganó Sol!")).toBeVisible();
  await expect(page.getByText("300 pts", { exact: true })).toBeVisible();
  await expect(page.getByText("186 pts", { exact: true })).toBeVisible();
  await click("Revancha");
  await expect(page.getByText("0 pts", { exact: true })).toHaveCount(2);
  await expect(page.getByText("Turno de Sol · A")).toBeVisible();
  await click("Volver a juego libre");
  await expect(page.getByRole("timer")).toHaveText("0,00");
  await turn(2570);
  await expect(page.getByText("+93 pts", { exact: true })).toBeVisible();
});

test("four teams share a random goal and can tie", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  await page.clock.pauseAt(new Date("2026-01-01T00:00:01Z"));
  await page.goto("./#/cronometro");
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("Al azar");
  await click("Jugar en equipos");
  await page.getByRole("combobox", { name: "Equipos" }).selectOption("4");
  await page.getByRole("combobox", { name: "Rondas" }).selectOption("1");
  await click("Empezar partida");
  const goal = page.getByText(/^Meta · /u);
  const first = await goal.innerText();
  for (let i = 1; i <= 4; i++) {
    await expect(page.getByText("Turno de Equipo " + i)).toBeVisible();
    await expect(goal).toHaveText(first);
    await click("Iniciar");
    await page.clock.fastForward(1000);
    await click("Detener");
  }
  await expect(
    page.getByRole("heading", {
      name: /Empate entre Equipo 1 · Equipo 2 · Equipo 3 · Equipo 4/u,
    }),
  ).toBeVisible();
  await click("Revancha");
  await expect(goal).not.toHaveText(first);
});

test("stopwatch artwork loads in the header, card and game", async ({
  page,
}) => {
  await page.goto("./");
  const logo = page.locator('img[src*="stopwatch-logo"]');
  await expect(logo).toHaveCount(2);
  for (const image of await logo.all()) {
    await expect(image).toBeVisible();
    await expect
      .poll(() => image.evaluate((node) => node.naturalWidth))
      .toBeGreaterThan(0);
  }
  await page.locator("#open-stopwatch").click();
  await expect(logo).toHaveCount(1);
  await expect(logo).toBeVisible();
  await expect
    .poll(() => logo.evaluate((node) => node.naturalWidth))
    .toBeGreaterThan(0);
});
