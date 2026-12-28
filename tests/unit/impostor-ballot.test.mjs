import { expect, it } from "vitest";
import { availableCandidates, countSides, decideWinner, maxImpostors, tallyVotes } from "../../src/features/impostor/domain/ballot.ts";

it.each([[3, 1], [5, 2], [7, 3], [12, 3]])("caps a roster of %s at %s impostors", (size, count) => {
  expect(maxImpostors(size)).toBe(count);
});

it("excludes the voter and eliminated candidates", () => {
  const players = [{ alive: true }, { alive: false }, { alive: true }];
  expect(availableCandidates(players, [0, 1, 2], 0)).toEqual([2]);
});

it("keeps vote counts and candidate order for a tie", () => {
  expect(tallyVotes([2, 1, 0], [{ voter: 0, candidate: 1 }, { voter: 1, candidate: 2 }]))
    .toEqual([{ index: 2, count: 1 }, { index: 1, count: 1 }, { index: 0, count: 0 }]);
});

it("ends when the group expels every impostor or loses its majority", () => {
  const players = [{ alive: true, impostor: true }, { alive: true, impostor: false }, { alive: true, impostor: false }];
  expect(decideWinner(countSides(players))).toBeNull();
  expect(decideWinner(countSides(players.slice(0, 2)))).toBe("impostor");
  expect(decideWinner(countSides(players.slice(1)))).toBe("civil");
});
