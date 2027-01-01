import { describe, expect, it } from "vitest";
import {
  eligibleMimeCards,
  isMimeActionCategory,
  maxMimeActors,
  mimeActionCards,
  mimeActionCategories,
  mimeActionPlayerError,
} from "../../src/features/mime/actions.ts";
import { normalizeWord } from "../../src/shared/words/normalization.ts";

describe("mime action catalog", () => {
  it("contains 72 unique challenges and evenly distributes difficulty", () => {
    const cards = mimeActionCards("Acciones", "mixed");
    expect(cards).toHaveLength(72);
    expect(new Set(cards.map((card) => normalizeWord(card.word))).size).toBe(72);
    expect(mimeActionCards("", "mixed")).toEqual(cards);
    expect(mimeActionCards("Animales", "mixed")).toEqual([]);
    for (const { name, actors } of mimeActionCategories) {
      expect(isMimeActionCategory(name)).toBe(true);
      for (const difficulty of ["easy", "hard"]) {
        const group = mimeActionCards(name, difficulty);
        expect(group).toHaveLength(12);
        expect(group.every((card) => card.actors === actors)).toBe(true);
      }
    }
  });

  it.each([
    [2, "individual", 1, 24],
    [3, "individual", 2, 48],
    [4, "individual", 3, 72],
    [4, "teams", 1, 24],
    [5, "teams", 1, 24],
    [6, "teams", 2, 48],
    [7, "teams", 2, 48],
    [8, "teams", 3, 72],
  ])("leaves a guesser with %s players in %s", (players, style, actors, size) => {
    expect(maxMimeActors(players, style)).toBe(actors);
    const cards = eligibleMimeCards(mimeActionCards("", "mixed"), players, style);
    expect(cards).toHaveLength(size);
    expect(cards.every((card) => card.actors <= actors)).toBe(true);
  });

  it("preserves ordinary cards and reports the needed roster size", () => {
    const existing = { word: "Perro", category: "Animales", icon: "🐶" };
    expect(eligibleMimeCards([existing], 2, "individual")).toEqual([existing]);
    expect(mimeActionPlayerError("mime:pair", "individual")).toContain("3 jugadores");
    expect(mimeActionPlayerError("mime:group", "teams")).toContain("8 jugadores");
    expect(mimeActionPlayerError("Acciones", "teams")).toBeNull();
  });
});
