// @vitest-environment jsdom
import { render, screen, cleanup, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, it, expect, vi } from "vitest";
import { Pokeno } from "../../src/features/pokeno/Pokeno";
import { DeckTable } from "../../src/features/pokeno/DeckTable";
import { newDeck, draw } from "../../src/features/pokeno/domain/deck";

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
});
function renderGame() {
  // jsdom does not implement modal dialogs.
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  render(
    <MemoryRouter initialEntries={["/pokeno"]}>
      <Pokeno scope="local" profiles={[{ name: "Test", id: "1" }]} />
    </MemoryRouter>,
  );
}
it("shows the called card with counts and history", () => {
  render(
    <DeckTable deck={draw(newDeck(() => 0))} title="Test" onChange={vi.fn()} />,
  );
  expect(screen.getByRole("heading").textContent).toBe("2 Rojo");
  expect(screen.getByText("51")).toBeTruthy();
  expect(screen.getByText("Historial de cartas (1)")).toBeTruthy();
});
it("requires confirmation before resetting free play", async () => {
  const user = userEvent.setup();
  renderGame();
  for (const name of ["Baraja libre", "Siguiente carta", "Reiniciar baraja"])
    await user.click(screen.getByRole("button", { name }));
  await user.click(screen.getByText("Cancelar"));
  expect(screen.getByText("51")).toBeTruthy();
  await user.click(screen.getByText("Reiniciar baraja"));
  await user.click(screen.getByText("Reiniciar"));
  expect(screen.getByText("52")).toBeTruthy();
});
it("prepares a saved profile and confirms pending boards and manual closure", async () => {
  const user = userEvent.setup();
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  renderGame();
  await user.click(screen.getByText("Nueva campaña"));
  await user.type(screen.getByLabelText("Nombre de la campaña"), "Test");
  await user.selectOptions(screen.getByLabelText("Perfiles guardados"), "1");
  expect(screen.getByLabelText<HTMLInputElement>("Jugador 1").value).toBe(
    "Test",
  );
  await user.click(screen.getByText("Preparar partida"));
  expect(screen.getByText(/0\/1 · Pendiente/)).toBeTruthy();
  await user.click(screen.getByText("Iniciar partida"));
  await user.click(
    within(screen.getByRole("alertdialog")).getByText("Iniciar"),
  );
  await user.click(screen.getByText("Finalizar partida"));
  await user.click(screen.getByText("Finalizar"));
  expect(screen.getByText(/Partida 2 de 3/)).toBeTruthy();
});
