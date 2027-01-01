import { test, expect } from "../fixtures/browser.mjs";
test.skip(
  !process.env.PLAYWRIGHT_TARGET_URL &&
    process.env.PLAYWRIGHT_CANDIDATE !== "1",
  "React only",
);
test("family categories, settings and match history use the active family", async ({
  page,
}) => {
  const family = {
    id: "fixture-group",
    name: "Familia de prueba",
    owner_id: "fixture-user",
  };
  const written = [];
  await page.route(/\/(?:auth|rest)\/v1\//u, async (route) => {
    const request = route.request(),
      path = new URL(request.url()).pathname;
    const headers = { "access-control-allow-origin": "*" };
    if (path === "/auth/v1/user")
      return route.fulfill({
        json: { id: family.owner_id, email: "fixture@example.test" },
        headers,
      });
    if (path === "/rest/v1/families")
      return route.fulfill({ json: [family], headers });
    if (path !== "/rest/v1/family_items") return route.abort();
    if (request.method() === "POST") {
      written.push(request.postDataJSON());
      return route.fulfill({ status: 204, headers });
    }
    return route.fulfill({
      json: [
        {
          kind: "categories",
          item_key: "prueba",
          payload: { name: "Reto de prueba" },
        },
        ...written,
      ],
      headers,
    });
  });
  await page.goto(
    "./#access_token=fixture-access&refresh_token=fixture-refresh&expires_in=3600",
  );
  await expect(page.getByRole("status")).toContainText("Cuenta conectada");
  await page.locator("#open-cloud").click();
  await page.getByRole("button", { name: family.name }).click();
  await expect(page.getByRole("status")).toContainText(family.name);
  await page.locator("#cloud-back").click();
  await page.locator("#open-bomb").click();
  await page.getByLabel("Modalidad").first().selectOption("category");
  await page
    .getByRole("combobox", { name: "Categoría", exact: true })
    .selectOption("Reto de prueba");
  await page.getByLabel("Vidas").fill("1");
  await page.getByText("Vibración y otras reglas").click();
  await page.getByLabel("Penalizar respuestas incorrectas").check();
  await page.getByText("Empezar partida").click();
  await expect(
    page.getByRole("heading", { name: "Reto de prueba" }),
  ).toBeVisible();
  await page.getByText("Iniciar bomba").click();
  await page.getByRole("button", { name: /Incorrecta/ }).click();
  await expect(page.getByText("¡Ganó Jugador 2!")).toBeVisible();
  await expect.poll(() => written.length).toBe(2);
  expect(written).toMatchObject([
    {
      family_id: family.id,
      kind: "settings",
      item_key: "bomb",
      payload: { category: "Reto de prueba" },
    },
    {
      family_id: family.id,
      kind: "history",
      payload: { game: "bomb", winners: ["Jugador 2"] },
    },
  ]);
  await page.getByText("‹ Menú de juegos").click();
  await page.locator("#open-cloud").click();
  await page.getByRole("button", { name: "Historial y estadísticas" }).click();
  await expect(page.getByText("Ganadores: Jugador 2")).toBeVisible();
});
