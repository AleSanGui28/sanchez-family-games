import { describe, expect, it } from "vitest";
import {
  expandedWords,
  expandedTabooCards,
} from "../../src/shared/words/expanded-catalog.ts";
import { normalizeWord } from "../../src/shared/words/normalization.ts";

describe("expanded family game catalogs", () => {
  it("adds six easy and twelve challenging words to each existing category", () => {
    expect(Object.keys(expandedWords)).toHaveLength(24);
    for (const [category, { easy, hard }] of Object.entries(expandedWords)) {
      expect(easy, category).toHaveLength(6);
      expect(hard, category).toHaveLength(12);
      const normalized = [...easy, ...hard].map(normalizeWord);
      expect(normalized.every(Boolean), category).toBe(true);
      expect(new Set(normalized).size, category).toBe(normalized.length);
    }
  });

  it("contains 200 original cards with five distinct forbidden clues each", () => {
    expect(Object.keys(expandedTabooCards)).toHaveLength(20);
    expect(Object.values(expandedTabooCards).flat()).toHaveLength(200);
    for (const [category, rows] of Object.entries(expandedTabooCards)) {
      const targets = rows.map(([word]) => normalizeWord(word));
      expect(new Set(targets).size, category).toBe(rows.length);
      for (const [word, ...clues] of rows) {
        const normalized = clues.map(normalizeWord);
        expect(normalized.every(Boolean), word).toBe(true);
        expect(normalized, word).toHaveLength(5);
        expect(new Set(normalized).size, word).toBe(5);
        expect(normalized, word).not.toContain(normalizeWord(word));
      }
    }
  });
});
