// @vitest-environment jsdom
import {
  render,
  screen,
  fireEvent,
  cleanup,
  act,
} from "@testing-library/react";
import { it, afterEach, expect, vi } from "vitest";
import { WordBomb } from "../../src/features/word-bomb/WordBomb";
import { defaults } from "../../src/features/word-bomb/config";
vi.mock("../../src/legacy/app.js", () => ({
  familyService: {
    getSnapshot: () => ({ family: null }),
    recordHistory: vi.fn(),
  },
  getCategories: () => ["Prueba"],
  saveBombSettings: vi.fn(),
  watchRoster: () => () => {},
  getRoster: () => ({
    names: ["Ana", "Leo"],
    profiles: [{ id: "1", name: "Luz", initials: "L" }],
    teams: [],
    assignments: [],
  }),
}));
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  localStorage.clear();
});
it("presents setup, animated bomb, pause, blast, score and winner", () => {
  vi.useFakeTimers();
  vi.stubGlobal("scrollTo", vi.fn());
  localStorage.setItem(
    "word-bomb-v1:local",
    JSON.stringify({
      rules: { ...defaults, lives: 1, sound: false, mode: "category" },
    }),
  );
  render(<WordBomb scope="local" onHome={() => {}} />);
  expect(screen.getByText("Luz")).toBeTruthy();
  const click = (text: string) => fireEvent.click(screen.getByText(text));
  click("Empezar partida");
  click("Iniciar bomba");
  expect(screen.getByAltText("Bomba de palabras").className).toContain("live");
  expect(screen.queryByRole("timer")).toBeNull();
  click("Pasar bomba");
  expect(screen.getByRole("heading", { name: "Leo" })).toBeTruthy();
  click("Pausar");
  act(() => vi.advanceTimersByTime(61000));
  expect(screen.getByText("En pausa")).toBeTruthy();
  click("Reanudar");
  act(() => vi.advanceTimersByTime(61000));
  expect(screen.getByRole("img", { name: "Explosión" })).toBeTruthy();
  expect(screen.getByText("Eliminado")).toBeTruthy();
  expect(screen.getByText("¡Ganó Ana!")).toBeTruthy();
});
