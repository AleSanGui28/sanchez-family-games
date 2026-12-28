import { expect, it } from "vitest";
import { advanceTurn, makeScoreEntries, scoreAnswer } from "../../src/features/timed-turns/rules.ts";

it("assigns alternating teammates and keeps member order", () => {
  const entries = makeScoreEntries(["A", "B", "C", "D", "E"], "teams");
  expect(entries.map((item) => item.members)).toEqual([["A", "C", "E"], ["B", "D"]]);
  expect(entries.map((item) => item.score)).toEqual([0, 0]);
});

it("advances to the next entry or wraps to the next round", () => {
  expect(advanceTurn(0, 1, 2)).toEqual({ index: 1, round: 1 });
  expect(advanceTurn(1, 1, 2)).toEqual({ index: 0, round: 2 });
});

it("uses separate pass and violation penalties", () => {
  expect(scoreAnswer("correct", 2, 3)).toBe(1);
  expect(scoreAnswer("pass", 2, 3)).toBe(-2);
  expect(scoreAnswer("violation", 2, 3)).toBe(-3);
});
