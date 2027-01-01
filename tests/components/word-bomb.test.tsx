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

it("accelerates alternating ticks, keeps cadence across passes and cancels them on pause and exit", () => {
  vi.useFakeTimers();
  vi.stubGlobal("scrollTo", vi.fn());
  const notes: number[] = [];
  class FakeAudio {
    state = "running";
    currentTime = 0;
    resume = async () => {};
    close = async () => {};
    createOscillator = () => ({
      frequency: {
        setValueAtTime: (n: number) => notes.push(n),
        exponentialRampToValueAtTime: vi.fn(),
      },
      connect: (node: unknown) => node,
      start: vi.fn(),
      stop: vi.fn(),
    });
    createGain = () => ({
      gain: {
        setValueAtTime: vi.fn(),
        linearRampToValueAtTime: vi.fn(),
        exponentialRampToValueAtTime: vi.fn(),
      },
      connect: vi.fn(),
    });
  }
  vi.stubGlobal("AudioContext", FakeAudio);
  localStorage.setItem(
    "word-bomb-v1:local",
    JSON.stringify({ rules: { ...defaults, mode: "category" } }),
  );
  vi.spyOn(crypto, "getRandomValues").mockReturnValue(new Uint32Array([0]));
  const view = render(<WordBomb scope="local" onHome={() => {}} />);
  const click = (text: string) => fireEvent.click(screen.getByText(text));
  const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));
  click("Empezar partida");
  click("Iniciar bomba");
  advance(500);
  click("Pasar bomba");
  advance(500);
  expect(notes).toEqual([1450, 960]);
  advance(14000);
  const count = notes.length;
  advance(1000);
  expect(notes.length - count).toBe(5);
  click("Pausar");
  const paused = notes.length;
  advance(10000);
  expect(notes).toHaveLength(paused);
  click("Reanudar");
  advance(200);
  expect(notes).toHaveLength(paused + 2);
  view.unmount();
  advance(5000);
  expect(notes).toHaveLength(paused + 2);
  vi.restoreAllMocks();
});
