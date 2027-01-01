import { it, expect } from "vitest";
import {
  defaults,
  duration,
  validSettings,
} from "../../src/features/word-bomb/config";
import { catalog, draw } from "../../src/features/word-bomb/challenges";
import {
  chainError,
  chainLetter,
  newGame,
  player,
  prepare,
  transition,
} from "../../src/features/word-bomb/game";
const zero = () => 0;
const sides = ["A", "B", "C"].map((name) => ({
  name,
  members: [name + "1", name + "2"],
}));
const start = (rules = {}) =>
  transition(
    prepare(
      newGame({ ...defaults, mode: "category", ...rules }, sides, [], zero),
      zero,
    ),
    "start",
    0,
    "",
    zero,
  );
it.each([
  ["fast", 10, 30],
  ["normal", 20, 60],
  ["long", 40, 90],
  ["custom", 1, 600],
])("samples %s including both boundaries", (preset, min, max) => {
  const s = { ...defaults, preset, min, max };
  expect(duration(s, zero)).toBe(min * 1000);
  expect(duration(s, () => 1000 * (max - min))).toBe(max * 1000);
  expect(validSettings({ ...s, min: max })).toBe(false);
  let i = 0;
  expect(duration(s, () => (i++ ? 1 : 4294967295))).toBe(min * 1000 + 1);
});
it("cycles teams and their members, skips a knockout and counts expiry only once", () => {
  let g = start({ teams: true, lives: 1 });
  for (const name of ["B1", "C1", "A2"]) {
    g = transition(g, "pass", 3);
    expect(player(g)).toBe(name);
  }
  g = transition(g, "pass", 20000);
  expect(g.entries[0]).toMatchObject({ score: 0, blasts: 1, correct: 1 });
  expect(transition(g, "tick", 21000)).toBe(g);
  g = transition(g, "next", 22000, "", zero);
  expect(player(g)).toBe("B2");
  g = transition(g, "start", 23000, "", zero);
  g = transition(transition(g, "pass", 24000), "pass", 25000);
  expect(player(g)).toBe("B1");
  expect(transition(g, "tick", 43000).winners).toEqual(["C"]);
});
it("rotates in reverse and preserves a held challenge", () => {
  const g = transition(start({ hold: true, reverse: true }), "tick", 20000);
  const next = transition(g, "next", 20001, "", () => 1);
  expect(next.card).toEqual(g.card);
  expect(player(next)).toBe("C1");
});
it("scores mistakes and passes then resolves a tie only among leaders", () => {
  let g = start({ victory: "points", rounds: 1, errors: true });
  g = transition(transition(g, "pass", 100), "pass", 200);
  g = transition(g, "tick", 20000);
  expect(g.entries.map((e) => e.score)).toEqual([1, 1, -1]);
  expect(g.finalists).toEqual([0, 1]);
  g = transition(
    transition(g, "next", 22000, "", zero),
    "start",
    23000,
    "",
    zero,
  );
  g = transition(g, "error", 24000);
  g = transition(g, "pass", 25000);
  expect(g.entries.map((e) => e.score)).toEqual([0, 2, -1]);
  expect(transition(g, "tick", 43000).winners).toEqual(["B"]);
  expect(
    transition(
      start({ victory: "points", rounds: 1, tiebreak: false }),
      "tick",
      20000,
    ).winners,
  ).toEqual(["B", "C"]);
});
it("closes an eliminated player's round even on an incorrect answer", () => {
  const g = transition(start({ lives: 1, errors: true }), "error", 2);
  expect(g.loss).toBe("error");
  expect(g.entries[0].blasts).toBe(0);
});
it("checks Spanish chains and repeated answers", () => {
  let g = start({ mode: "chain", difficulty: "easy" });
  expect(chainLetter(g)).toBe("A");
  expect(transition(g, "pass", 1, "luna")).toBe(g);
  g = transition(g, "pass", 2, "Árbol");
  expect(chainLetter(g)).toBe("L");
  g = transition(g, "pass", 3, "luna");
  expect(chainError(g, "arbol")).toMatch(/Ya se/);
});
it("exhausts enabled modes without duplicates and honors custom categories", () => {
  const s = {
    ...defaults,
    enabled: ["initial", "question"],
    difficulty: "easy",
  };
  const count = catalog(s, []).filter((c) => s.enabled.includes(c.mode)).length;
  let used = [];
  for (let i = 0; i < count; i++) {
    const result = draw(s, [], used, zero);
    expect(s.enabled).toContain(result.card.mode);
    used = result.used;
  }
  expect(new Set(used).size).toBe(count);
  expect(draw(s, [], used, zero).used).toHaveLength(1);
  expect(
    draw(
      { ...defaults, mode: "category", category: "Prueba" },
      ["Prueba"],
      [],
      zero,
    ).card.text,
  ).toBe("Prueba");
});

it("randomizes the opening player without skipping teammates in later rounds", () => {
  const g = start({ teams: true, randomStart: true });
  const result = transition(g, "tick", 20000);
  const next = transition(result, "next", 20001, "", zero);
  expect(player(next)).toBe("A2");
  const initial = prepare(
    newGame({ ...defaults, randomStart: true }, sides, [], zero),
    () => 1,
  );
  expect(player(initial)).toBe("B2");
});
it("plays freely without a score and records an early finish without a winner", () => {
  let g = start({ victory: "free", errors: true });
  expect(transition(g, "error", 123)).toBe(g);
  g = transition(g, "pass", 1000);
  g = transition(g, "tick", 20000);
  expect(g.phase).toBe("result");
  expect(g.entries.map((e) => e.score)).toEqual([0, 0, 0]);
  expect(transition(g, "finish", 30000)).toMatchObject({
    winners: [],
    early: true,
    phase: "finished",
  });
});
it("never awards another blast after game over", () => {
  const g = transition(
    start({ victory: "points", rounds: 1, tiebreak: false }),
    "tick",
    20000,
  );
  expect(transition(g, "tick", 30000)).toBe(g);
});
