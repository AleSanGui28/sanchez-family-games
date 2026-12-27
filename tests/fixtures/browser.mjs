import { expect, test as base } from "@playwright/test";

export const test = base.extend({
  page: async ({ page, baseURL }, use) => {
    const origin = new URL(baseURL).origin;
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.route("**/*", (route) =>
      new URL(route.request().url()).origin === origin ? route.continue() : route.abort(),
    );
    await page.addInitScript(() => {
      Math.random = () => 0.31;
    });
    await use(page);
    expect(errors, "unhandled browser errors").toEqual([]);
  },
});

export async function openGame(page, name) {
  // Relative URL preserves the repository subdirectory on preview builds.
  await page.goto("./");
  await page.getByRole("button", { name }).first().click();
}

export { expect };
