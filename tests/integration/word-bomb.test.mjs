// @vitest-environment jsdom
import { expect, it, vi } from "vitest";
import { defaults } from "../../src/features/word-bomb/config";
import { newGame, transition } from "../../src/features/word-bomb/game";
import { repository } from "../../src/features/word-bomb/repository";
const rules = {
  ...defaults,
  teams: true,
  mode: "question",
  victory: "points",
  rounds: 1,
};
const sides = [
  { name: "A", members: ["Ana", "Isa"] },
  { name: "B", members: ["Leo"] },
];
const start = () =>
  transition(newGame(rules, sides, []), "start", 20, "", () => 0);
it("keeps the exact deadline through passes, pause and restart", () => {
  let g = transition(start(), "pass", 1020);
  expect(g.timer.deadline).toBe(20020);
  g = transition(g, "pause", 1234.25);
  expect(g.timer.remaining).toBe(18785.75);
  expect(transition(g, "tick", 42000)).toBe(g);
  const reset = transition(g, "restart", 42000);
  expect(reset.entries[0]).toMatchObject({ cursor: 0, score: 0, correct: 0 });
  g = transition(g, "resume", 45000);
  expect(transition(g, "tick", 63785.74)).toBe(g);
  expect(transition(g, "pause", 63785.75).winners).toEqual(["A"]);
});
it("persists team details, settings and family history only within scope", () => {
  const service = { recordHistory: vi.fn() };
  const store = repository("fixture", service);
  const g = start();
  store.save(g);
  expect(service.recordHistory).not.toHaveBeenCalled();
  expect(store.read().rules).toEqual(rules);
  store.save(transition(g, "tick", 20020));
  expect(store.read().history[0].players[0].members).toEqual(["Ana", "Isa"]);
  expect(service.recordHistory).toHaveBeenCalledWith(
    "bomb",
    ["B"],
    expect.any(Array),
    expect.objectContaining({ teams: true }),
  );
  expect(repository("local", service).read().history).toEqual([]);
});

it.each([
  [true, "countdown"],
  [false, "hidden"],
])(
  "migrates visible=%s without dropping other preferences",
  (visible, timerStyle) => {
    const old = { ...rules, visible, sound: false };
    delete old.timerStyle;
    localStorage.setItem(
      "word-bomb-v1:migration",
      JSON.stringify({ rules: old }),
    );
    expect(repository("migration", {}).read().rules).toEqual({
      ...rules,
      timerStyle,
      sound: false,
    });
  },
);
