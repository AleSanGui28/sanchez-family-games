import { expect, test } from "../fixtures/browser.mjs";

test("consumes an Auth callback before opening the selected fixture family", async ({ page }) => {
  const calls = [];
  const user = { id: "fixture-user", email: "jugador@example.test" };
  const family = { id: "fixture-family", name: "Familia de prueba", owner_id: user.id };
  const responses = {
    "/auth/v1/user": user,
    "/rest/v1/families": [family],
    "/rest/v1/family_items": [],
  };
  await page.route(/\/(?:auth|rest)\/v1\//u, async (route) => {
    const url = new URL(route.request().url());
    calls.push([route.request().method(), url.pathname, url.searchParams.get("family_id")]);
    if (!Object.hasOwn(responses, url.pathname)) {
      await route.abort();
      return;
    }
    await route.fulfill({
      json: responses[url.pathname],
      headers: { "access-control-allow-origin": "*" },
    });
  });

  await page.goto("./#access_token=fixture-access&refresh_token=fixture-refresh&expires_in=3600");
  await expect(page.getByRole("status")).toContainText("Cuenta conectada");
  expect(new URL(page.url()).hash).toBe("");
  await page.getByRole("button", { name: "Administrar" }).click();
  await page.getByRole("button", { name: family.name }).click();
  await expect(page.getByRole("status")).toContainText(family.name);
  await page.getByRole("button", { name: "Historial y estadísticas" }).click();
  await expect(page.getByRole("heading", { name: "Partidas recientes" })).toBeVisible();
  expect(calls).toEqual([
    ["GET", "/auth/v1/user", null],
    ["GET", "/rest/v1/families", null],
    ["GET", "/rest/v1/family_items", "eq.fixture-family"],
  ]);
});
