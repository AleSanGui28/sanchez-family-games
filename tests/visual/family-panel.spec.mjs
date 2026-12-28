import { expect, test } from "../fixtures/browser.mjs";

test("family sign-in matches the original on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./");
  await page.getByRole("button", { name: "Administrar" }).click();
  await expect(page.getByRole("heading", { name: "Iniciar sesión" })).toBeVisible();
  await expect(page).toHaveScreenshot("family-sign-in-mobile.png", { fullPage: true });
});

test("selected family and match history match the original", async ({ page }) => {
  const family = { id: "fixture-family", name: "Familia de prueba", owner_id: "fixture-user" };
  const routes = {
    "/auth/v1/user": { id: "fixture-user", email: "persona@example.test" },
    "/rest/v1/families": [family],
    "/rest/v1/family_items": [
      { kind: "history", item_key: "fixture-match", payload: { game: "who", date: "2026-12-26T12:00:00Z", winners: ["Persona Alfa"], players: [{ name: "Persona Alfa", score: 1 }] } },
    ],
  };
  await page.route(/\/(?:auth|rest)\/v1\//u, async route => {
    const path = new URL(route.request().url()).pathname;
    if (!Object.hasOwn(routes, path)) return route.abort();
    return route.fulfill({ json: routes[path], headers: { "access-control-allow-origin": "*" } });
  });
  await page.goto("./#access_token=fixture-access&refresh_token=fixture-refresh&expires_in=3600");
  await expect(page.getByRole("status")).toContainText("Cuenta conectada");
  await page.getByRole("button", { name: "Administrar" }).click();
  await page.getByRole("button", { name: family.name }).click();
  await expect(page.getByRole("status")).toContainText(family.name);
  await expect(page).toHaveScreenshot("family-selected-laptop.png", { fullPage: true });
  await page.getByRole("button", { name: "Historial y estadísticas" }).click();
  await expect(page.getByText("Ganadores: Persona Alfa")).toBeVisible();
  await expect(page).toHaveScreenshot("family-history-laptop.png", { fullPage: true });
});
