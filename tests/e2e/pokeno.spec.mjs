import { expect, test, openGame } from "../fixtures/browser.mjs";
test.skip(
  !process.env.PLAYWRIGHT_TARGET_URL &&
    process.env.PLAYWRIGHT_CANDIDATE !== "1",
  "Pokeno is available in the React build.",
);
const button = (page, name) => page.getByRole("button", { name, exact: true });
const click = (page, name) => button(page, name).click();
async function award(page, name) {
  await click(page, name);
  await page.getByRole("dialog").getByLabel("Demo").check();
  await click(
    page,
    name === "Centro" ? "Guardar ganadores" : "Guardar y finalizar partida",
  );
  const popup = page.getByRole("alertdialog");
  if (name === "Centro") await expect(popup).toHaveCount(0);
  else {
    await expect(popup).toHaveAccessibleName("🏆 ¡Felicidades, Demo!");
    await expect(popup).toContainText("con " + name);
    await click(popup, "Entendido");
  }
}
const read = (page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem("pokeno-v1:local")));
test("a shared closing win celebrates everyone once and respects the humor setting", async ({
  page,
}) => {
  await openGame(page, /Pokeno/u);
  await click(page, "Nueva campaña");
  await page.getByLabel("Nombre de la campaña").fill("Mesa");
  await page.getByLabel(/Modo Vacilón/).uncheck();
  for (const [i, name] of ["Sol", "Mar"].entries()) {
    await click(page, "Agregar jugador");
    await page.getByRole("textbox", { name: "Jugador " + (i + 1) }).fill(name);
  }
  await click(page, "Preparar partida");
  await click(page, "Iniciar partida");
  await click(page, "Iniciar");
  await click(page, "Juego");
  for (const name of ["Sol", "Mar"])
    await page.getByRole("dialog").getByLabel(name, { exact: true }).check();
  await click(page, "Guardar y finalizar partida");
  const popup = page.getByRole("alertdialog");
  await expect(popup).toHaveAccessibleName("🏆 ¡Felicidades, Sol y Mar!");
  await expect(popup).toHaveAccessibleDescription(
    "Ganaron la partida 1 con Juego.",
  );
  await click(popup, "Entendido");
  await page.reload();
  await expect(page.getByText("Partida 2 de 3 · Preparación")).toBeVisible();
  await expect(popup).toHaveCount(0);
});
test("ties, history corrections, ledger, image and humor survive a finished campaign", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await openGame(page, /Pokeno/u);
  await click(page, "Nueva campaña");
  await page.getByLabel("Nombre de la campaña").fill("Demo");
  await page.getByLabel("Cantidad de partidas").fill("1");
  for (const [i, name] of ["Sol", "Mar", "Luna"].entries()) {
    await click(page, "Agregar jugador");
    await page.getByRole("textbox", { name: "Jugador " + (i + 1) }).fill(name);
  }
  await page.getByLabel("Cartones", { exact: true }).first().fill("2");
  await click(page, "Preparar partida");
  await click(page, "Iniciar partida");
  await click(page, "Iniciar");
  await click(page, "Siguiente carta");
  const modal = page.getByRole("dialog");
  await click(page, "Centro");
  await modal.getByLabel("Sol", { exact: true }).check();
  await modal.getByLabel("Cartones de Sol").fill("2");
  await modal.getByLabel("Mar", { exact: true }).check();
  await click(page, "Guardar ganadores");
  await click(page, "Siguiente carta");
  await click(page, "Cartón lleno");
  await modal.getByLabel("Sol", { exact: true }).check();
  await expect(modal).toContainText("4 cartas");
  await click(page, "Guardar y finalizar partida");
  const popup = page.getByRole("alertdialog");
  await expect(popup).toHaveAccessibleName("🏆 ¡Felicidades, Sol!");
  await expect(popup).toContainText("¡Qué nivel, mae!");
  await page.keyboard.press("Escape");
  await expect(page.getByText("🏆 Podio final")).toBeVisible();
  const salt = page.getByRole("article").filter({ hasText: "El más salado" });
  await expect(salt).toContainText("Luna");
  await expect(salt.locator("em")).toBeVisible();
  await page.getByLabel(/Modo Vacilón/).uncheck();
  await page.reload();
  await expect(salt.locator("em")).toHaveCount(0);
  await page.getByText("Partida 1 · Finalizada").click();
  await click(page, "Cartón lleno");
  await click(page, "Guardar ganadores");
  await expect(popup).toHaveCount(0);
  await click(page, "Centro");
  await modal.getByLabel("Mar", { exact: true }).uncheck();
  await click(page, "Guardar ganadores");
  await expect(salt).toContainText("Mar, Luna");
  await page.getByText(/Balance en colones/).click();
  await page.getByLabel(/Cuota por cartón/).fill("100");
  await page.getByLabel(/Recibido por Sol/).fill("400");
  await click(page, "Guardar balance");
  await page.getByText("Balance de campaña").click();
  await expect(page.getByText("₡200", { exact: true }).last()).toBeVisible();
  const saved = (await read(page)).campaigns[0].rounds[0];
  expect(saved.results.center).toMatchObject({
    drawn: 1,
    winners: [{ count: 2 }],
  });
  await fits(page);
  await page.evaluate(() =>
    Object.defineProperty(navigator, "canShare", { value: () => false }),
  );
  const download = page.waitForEvent("download");
  await click(page, "Compartir o descargar imagen");
  expect((await download).suggestedFilename()).toBe("pokeno.png");
});
const fits = async (page) =>
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);

test("reset and delete require confirmation and leave other campaigns and the free deck intact", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await openGame(page, /Pokeno/u);
  await click(page, "Baraja libre");
  await click(page, "Siguiente carta");
  const back = () => click(page, "‹ Pokeno");
  await back();
  await click(page, "Nueva campaña");
  await page.getByLabel("Nombre de la campaña").fill("Otra");
  await back();
  const other = await read(page);
  await click(page, "Nueva campaña");
  await page.getByLabel("Nombre de la campaña").fill("Mesa");
  await page.getByLabel("Cantidad de partidas").fill("1");
  await click(page, "Agregar jugador");
  await page.getByRole("textbox", { name: "Jugador 1" }).fill("Demo");
  await click(page, "Preparar partida");
  await page.getByLabel("Demo · Casar cartón 1").check();
  await click(page, "Iniciar partida");
  await click(page, "Siguiente carta");
  await award(page, "Centro");
  await click(page, "Finalizar partida");
  await page.getByRole("alertdialog").getByRole("button").last().click();
  await back();
  await page.getByText("Campañas finalizadas").click();
  await fits(page);
  const saved = await read(page);
  const group = page.getByRole("group", { name: "Mesa", exact: true });
  await click(group, "Reiniciar campaña");
  await page.getByRole("alertdialog").getByRole("button").first().click();
  expect(await read(page)).toEqual(saved);
  await click(group, "Reiniciar campaña");
  await page.getByRole("alertdialog").getByRole("button").last().click();
  await expect(page.getByLabel("Nombre de la campaña")).toHaveValue("Mesa");
  await page.reload();
  await expect(page.getByRole("textbox", { name: "Jugador 1" })).toHaveValue(
    "Demo",
  );
  const reset = await read(page);
  expect(reset.campaigns[0]).toMatchObject({
    id: saved.campaigns[0].id,
    status: "setup",
    index: 0,
    players: [{ boards: [false] }],
  });
  expect(reset.campaigns[0].rounds).toEqual([
    {
      status: "pending",
      rules: saved.campaigns[0].rounds[0].rules,
      players: [],
      dealer: "",
    },
  ]);
  await back();
  await click(group, "Borrar campaña");
  await page.getByRole("alertdialog").getByRole("button").first().click();
  expect(await read(page)).toEqual(reset);
  await click(group, "Borrar campaña");
  await page.getByRole("alertdialog").getByRole("button").last().click();
  await page.reload();
  await expect(group).toHaveCount(0);
  expect(await read(page)).toEqual(other);
});

test("open campaign saves wins and resets only its last round", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openGame(page, /Pokeno/u);
  await click(page, "Nueva campaña");
  await page.getByLabel("Nombre de la campaña").fill("Mesa");
  await page.getByLabel("Partidas sin límite").check();
  await expect(page.getByLabel("Cantidad de partidas")).toHaveCount(0);
  await click(page, "Agregar jugador");
  await page.getByRole("textbox", { name: "Jugador 1" }).fill("Demo");
  await click(page, "Preparar partida");
  const board = page.getByLabel("Demo · Casar cartón 1");
  await board.check();
  await click(page, "Iniciar partida");
  await click(page, "Siguiente carta");
  const wins = page.getByRole("group", { name: "Jugadas ganadas" });
  await award(page, "Centro");
  await page.reload();
  await expect(button(wins, "Centro")).toHaveAttribute("aria-pressed", "true");
  await click(wins, "Centro");
  await click(page, "Volver a pendiente");
  await award(page, "Juego");
  await expect(page.getByText("Partida 2 · Preparación")).toBeVisible();
  await page.reload();
  const last = page.getByLabel("Última partida", { exact: true });
  await last.check();
  await board.check();
  await click(page, "Iniciar partida");
  await expect(last).toHaveCount(0);
  await click(page, "Siguiente carta");
  await award(page, "Centro");
  await fits(page);
  const saved = await read(page);
  await click(page, "Reiniciar partida");
  await page.getByRole("alertdialog").getByRole("button").first().click();
  expect(await read(page)).toEqual(saved);
  await click(page, "Reiniciar partida");
  await page.getByRole("alertdialog").getByRole("button").last().click();
  await page.reload();
  await expect(last).toBeChecked();
  await expect(board).not.toBeChecked();
  await board.check();
  await click(page, "Iniciar partida");
  await expect(button(wins, "Cartón lleno")).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  const [first, second] = (await read(page)).campaigns[0].rounds;
  expect(first).toEqual(saved.campaigns[0].rounds[0]);
  expect(first.won).toEqual(["line"]);
  expect(second.deck.drawn).toBe(0);
  expect(second.won).toEqual([]);
  await award(page, "Cartón lleno");
  await expect(page.getByText("Campaña finalizada")).toBeVisible();
});

test("the deck fills the viewport and keeps the draw button in reach", async ({
  page,
}) => {
  await openGame(page, /Pokeno/u);
  await click(page, "Baraja libre");
  const table = page.locator("main > section");
  const card = table.locator('[aria-hidden="true"]').first().locator("div");
  for (const [width, height] of [
    [2042, 1020],
    [1024, 768],
    [390, 844],
    [568, 320],
    [320, 568],
  ]) {
    await page.setViewportSize({ width, height });
    await fits(page);
    const bounds = await table.boundingBox();
    expect(bounds.width).toBeGreaterThan(width * 0.92);
    expect(bounds.height).toBeGreaterThan(height * 0.6);
    await expect(card).toBeInViewport({ ratio: 0.99 });
    await expect(button(page, "Siguiente carta")).toBeInViewport({ ratio: 1 });
    if (width === 2042)
      expect((await card.boundingBox()).height).toBeGreaterThan(780);
    await click(page, "Siguiente carta");
    await expect(table.getByRole("heading")).toBeInViewport({ ratio: 1 });
  }
});

test("free deck survives reload, deals every card once and confirms reset", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openGame(page, /Pokeno/u);
  await click(page, "Baraja libre");
  await click(page, "Siguiente carta");
  const before = await read(page);
  await page.reload();
  await expect(page.getByText("Historial de cartas (1)")).toBeVisible();
  expect(await read(page)).toEqual(before);
  await fits(page);
  await page.setViewportSize({ width: 844, height: 390 });
  await expect(button(page, "Siguiente carta")).toBeInViewport();
  await fits(page);
  for (let i = 1; i < 52; i++) await click(page, "Siguiente carta");
  await expect(button(page, "Baraja agotada")).toBeDisabled();
  await page.locator("summary").click();
  expect(new Set(await page.locator("ol li").allTextContents()).size).toBe(52);
  await click(page, "Reiniciar baraja");
  await page.getByRole("alertdialog").getByRole("button").first().click();
  await expect(button(page, "Baraja agotada")).toBeDisabled();
  await click(page, "Reiniciar baraja");
  await page.getByRole("alertdialog").getByRole("button").last().click();
  await expect(page.getByText("Historial de cartas (0)")).toBeVisible();
  expect((await read(page)).free.drawn).toBe(0);
});
test("mark all participating boards as paid for the current round only", async ({
  page,
}) => {
  await openGame(page, /Pokeno/u);
  await click(page, "Nueva campaña");
  await page.getByLabel("Nombre de la campaña").fill("Mesa");
  await page.getByLabel("Cantidad de partidas").fill("2");
  for (const [i, name] of ["Sol", "Mar", "Luna"].entries()) {
    await click(page, "Agregar jugador");
    await page.getByRole("textbox", { name: "Jugador " + (i + 1) }).fill(name);
  }
  await page.getByLabel("Cartones", { exact: true }).first().fill("2");
  await page.getByLabel("Participa", { exact: true }).nth(2).uncheck();
  await page.getByLabel("Repartidor").selectOption({
    label: "Luna (solo reparte)",
  });
  await expect(button(page, "Todos casaron")).toHaveCount(0);
  await click(page, "Preparar partida");
  await page.getByLabel("Sol · Casar cartón 1").check();
  await click(page, "Todos casaron");
  await expect(button(page, "Todos casaron")).toBeDisabled();
  await expect(page.getByText("Sol · 2/2 · Completo")).toBeVisible();
  await expect(page.getByText("Mar · 1/1 · Completo")).toBeVisible();
  await expect(page.getByText("Pendientes de casar (0)")).toBeVisible();
  expect((await read(page)).campaigns[0].players.map((p) => p.boards)).toEqual([
    [true, true],
    [true],
    [false],
  ]);
  await page.reload();
  await expect(button(page, "Todos casaron")).toBeDisabled();
  await page.getByLabel("Sol · Casar cartón 2").uncheck();
  await expect(button(page, "Todos casaron")).toBeEnabled();
  await click(page, "Todos casaron");
  await click(page, "Iniciar partida");
  await expect(page.getByRole("alertdialog")).toHaveCount(0);
  await click(page, "Finalizar partida");
  await click(page.getByRole("alertdialog"), "Finalizar");
  await expect(page.getByText("Sol · 0/2 · Pendiente")).toBeVisible();
  await expect(button(page, "Todos casaron")).toBeEnabled();
  const [first] = (await read(page)).campaigns[0].rounds;
  expect(first.players.map((p) => p.boards)).toEqual([
    [true, true],
    [true],
    [false],
  ]);
});
test("two rounds keep independent boards, profiles and decks", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "quien-soy-player-profiles-v1",
      JSON.stringify([{ id: "p1", name: "Prueba" }]),
    ),
  );
  await openGame(page, /Pokeno/u);
  await click(page, "Nueva campaña");
  await page.getByLabel("Nombre de la campaña").fill("Domingo");
  await page.getByLabel("Cantidad de partidas").fill("2");
  await page.getByLabel("Perfiles guardados").selectOption("p1");
  await page.getByLabel("Cartones", { exact: true }).fill("2");
  await click(page, "Agregar jugador");
  await page.getByRole("textbox", { name: "Jugador 2" }).fill("Otra");
  await page.getByLabel("Repartidor").selectOption({ label: "Otra" });
  await page.getByRole("combobox", { name: "Partida 2" }).selectOption("only");
  await click(page, "Preparar partida");
  await page.getByLabel("Prueba · Casar cartón 1").check();
  await page.getByLabel("Otra · Casar cartón 1").check();
  await expect(page.getByText("Prueba · 1/2 · Parcial")).toBeVisible();
  await expect(page.getByText("Otra · 1/1 · Completo")).toBeVisible();
  await click(page, "Iniciar partida");
  await page.getByRole("alertdialog").getByRole("button").first().click();
  await expect(button(page, "Iniciar partida")).toBeVisible();
  await click(page, "Iniciar partida");
  await page.getByRole("alertdialog").getByRole("button").last().click();
  await click(page, "Siguiente carta");
  const saved = await read(page);
  await page.reload();
  await expect(page.getByText("Historial de cartas (1)")).toBeVisible();
  expect(await read(page)).toEqual(saved);
  await click(page, "Pausar campaña");
  await page.reload();
  await click(page, "Reanudar campaña");
  await click(page, "Siguiente carta");
  await click(page, "Finalizar partida");
  await page.getByRole("alertdialog").getByRole("button").last().click();
  await expect(page.getByText("Prueba · 0/2 · Pendiente")).toBeVisible();
  await expect(page.getByRole("combobox", { name: "Partida 2" })).toHaveValue(
    "only",
  );
  await page.getByLabel("Cartones", { exact: true }).first().fill("3");
  await click(page, "Iniciar partida");
  await page.getByRole("alertdialog").getByRole("button").last().click();
  await expect(page.getByText("Historial de cartas (0)").first()).toBeVisible();
  await click(page, "Finalizar partida");
  await page.getByRole("alertdialog").getByRole("button").last().click();
  await expect(page.getByText("Campaña finalizada")).toBeVisible();
  const [first, second] = (await read(page)).campaigns[0].rounds;
  expect(first.players[0]).toMatchObject({
    boards: [true, false],
    profileId: "p1",
  });
  expect(first.deck.drawn).toBe(2);
  expect(second.players[0].boards).toEqual([false, false, false]);
  expect(second.dealer).toBe(second.players[1].id);
});
test("the fifth tile opens instructions without starting a game", async ({
  page,
}) => {
  await page.goto("./");
  const logo = page.locator('img[src*="pokeno-logo"]');
  await expect(logo).toHaveCount(2);
  await expect(logo.first()).toHaveJSProperty("naturalWidth", 1254);
  for (const [width, height] of [
    [320, 690],
    [390, 844],
    [844, 390],
    [900, 650],
    [1366, 768],
  ]) {
    await page.setViewportSize({ width, height });
    await logo.first().scrollIntoViewIfNeeded();
    await expect(logo.first()).toBeInViewport({ ratio: 1 });
    const card = page.locator("#pokeno-card");
    await card.scrollIntoViewIfNeeded();
    await expect(card.locator("#open-pokeno")).toBeInViewport({ ratio: 1 });
    await expect(card.locator("#open-game-help")).toBeInViewport({ ratio: 1 });
    await expect(logo.last()).toBeInViewport({ ratio: 1 });
    await fits(page);
  }
  await page.locator("#pokeno-card #open-game-help").click();
  await expect(page.getByRole("dialog")).toHaveAccessibleName(
    "Cómo jugar Pokeno",
  );
  await click(page, "¡Entendido!");
  await page.locator("#open-pokeno").click();
  await expect(logo).toHaveCount(1);
  await expect(logo).toBeInViewport({ ratio: 1 });
  await click(page, "‹ Menú principal");
  await expect(page.locator("#open-pokeno")).toBeVisible();
});
