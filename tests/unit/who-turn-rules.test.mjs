import { expect, it } from "vitest";
import { getTurnProgress, getWordScore } from "../../src/features/who-am-i/domain/turn-rules.ts";

it.each([
  ["correct", 3, 1],
  ["pass", 2, -2],
  ["pass", 0, 0],
  ["attempts", 3, 0],
])("scores %s with pass penalty %s", (result, penalty, expected) => {
  expect(getWordScore(result, penalty)).toBe(expected);
});

it("measures progress against the current budget, including added time", () => {
  expect(getTurnProgress(30_000, 60_000)).toBe(50);
  expect(getTurnProgress(40_000, 70_000)).toBeCloseTo(57.142857);
  expect(getTurnProgress(70_001, 70_000)).toBe(100);
  expect(getTurnProgress(0, 0)).toBe(0);
});
