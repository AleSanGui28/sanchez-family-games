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

test("shows an owner's invitation, imports local profiles and restores local play on sign-out", async ({ page }) => {
  const shared = [{ kind: "profiles", item_key: "persona remota", payload: { id: "remote-profile", name: "Persona remota" } }];
  const written = [];
  await page.addInitScript(() => {
    localStorage.setItem("quien-soy-player-profiles-v1", JSON.stringify([{ id: "local-profile", name: "Persona local" }]));
  });
  await page.route(/\/(?:auth|rest)\/v1\//u, async route => {
    const request = route.request(), path = new URL(request.url()).pathname;
    if (path === "/auth/v1/logout") return route.fulfill({ status: 204, headers: { "access-control-allow-origin": "*" } });
    let payload;
    if (path === "/auth/v1/user") payload = { id: "fixture-owner", email: "persona@example.test" };
    else if (path === "/rest/v1/families") payload = [{ id: "fixture-group", name: "Familia de prueba", owner_id: "fixture-owner" }];
    else if (path === "/rest/v1/rpc/get_family_invite") payload = "fixture-invite";
    else if (path === "/rest/v1/family_items") {
      if (request.method() === "POST") {
        written.push(request.postDataJSON());
        return route.fulfill({ status: 204, headers: { "access-control-allow-origin": "*" } });
      }
      payload = shared;
    }
    else return route.abort();
    return route.fulfill({ json: payload, headers: { "access-control-allow-origin": "*" } });
  });
  await page.goto("./#access_token=fixture-access&refresh_token=fixture-refresh&expires_in=3600");
  await expect(page.getByRole("status")).toContainText("Cuenta conectada");
  await page.getByRole("button", { name: "Administrar" }).click();
  await page.getByRole("button", { name: "Familia de prueba" }).click();
  await page.locator("#cloud-invite").click();
  await expect(page.locator("#cloud-invite-result")).toHaveText("fixture-invite");
  const candidate = process.env.PLAYWRIGHT_TARGET_URL || process.env.PLAYWRIGHT_CANDIDATE === "1";
  if (!candidate) page.once("dialog", dialog => dialog.accept());
  await page.locator("#cloud-import").click();
  if (candidate) await page.getByRole("alertdialog").getByText("Importar", {exact:true}).click();
  await expect.poll(() => written.length).toBe(1);
  expect(written[0]).toMatchObject({ family_id: "fixture-group", kind: "profiles", item_key: "persona local", payload: { id: "local-profile", name: "Persona local" } });
  await page.locator("#cloud-logout").click();
  await expect(page.getByRole("heading", { name: "Iniciar sesión" })).toBeVisible();
  await page.locator("#cloud-back").click();
  await page.locator("#open-who").click();
  await expect(page.getByText("Persona local", { exact: true })).toBeVisible();
  await expect(page.getByText("Persona remota", { exact: true })).toHaveCount(0);
});
