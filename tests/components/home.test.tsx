// @vitest-environment jsdom

import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { HomePage } from "../../src/features/home/HomePage";

afterEach(cleanup);

it("offers all eight games with the original names and opens the selected game", async () => {
  const onOpenGame = vi.fn();
  render(
    <HomePage
      familyStatus="Datos locales"
      onOpenGame={onOpenGame}
      onOpenDice={vi.fn()}
      onOpenStopwatch={vi.fn()}
      onOpenPokeno={vi.fn()}
      onOpenFamily={vi.fn()}
    />,
  );

  const content = within(screen.getByRole("main"));
  expect(
    content
      .getAllByRole("heading", { level: 3 })
      .map((heading) => heading.textContent),
  ).toEqual([
    "¿Quién soy?",
    "Impostor",
    "Mímica",
    "Tabú",
    "Pokeno",
    "Bomba de palabras",
    "¡Justo a tiempo!",
    "Dado Mágico",
  ]);
  await userEvent.click(content.getByRole("button", { name: /^Tabú/u }));
  expect(onOpenGame).toHaveBeenCalledWith(
    expect.objectContaining({ id: "taboo", path: "/tabu" }),
  );
});

it("updates the family status and opens its management screen", async () => {
  const onOpenFamily = vi.fn();
  const props = {
    onOpenDice: vi.fn(),
    onOpenStopwatch: vi.fn(),
    onOpenPokeno: vi.fn(),
    onOpenFamily,
    onOpenGame: vi.fn(),
  };
  const { rerender } = render(
    <HomePage {...props} familyStatus="Datos locales" />,
  );
  expect(screen.getByRole("status").textContent).toBe("Datos locales");

  rerender(
    <HomePage {...props} familyStatus="Familia: Prueba · Datos compartidos" />,
  );
  expect(screen.getByRole("status").textContent).toBe(
    "Familia: Prueba · Datos compartidos",
  );
  await userEvent.click(screen.getByRole("button", { name: "Administrar" }));
  expect(onOpenFamily).toHaveBeenCalledOnce();
});
