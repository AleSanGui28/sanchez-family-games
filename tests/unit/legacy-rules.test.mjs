import { describe, expect, it, vi } from "vitest";
import { createLegacyRuntime } from "../fixtures/legacy-runtime.mjs";
import * as words from "../../src/shared/words/normalization.ts";
import { createTiltDetector } from "../../src/features/who-am-i/domain/tilt-detector.ts";

const { api: original } = createLegacyRuntime();
const versions = [
  { name: "legacy", api: original },
  { name: "TypeScript", api: { ...words, createTiltDetector } },
];

describe.each(versions)("$name word and category rules", ({ api }) => {
  it("normalizes accents and whitespace while preserving the Spanish ñ", () => {
    expect(api.cleanWord("   Piña   colada ")).toBe("Piña colada");
    expect(api.normalizeWord("  PIÑA   COLÁDA ")).toBe("piña colada");
    expect(api.normalizeWord("Pina colada")).not.toBe(api.normalizeWord("Piña colada"));
  });

  it.each(["A", "x".repeat(37), "constructor", "Prototype", "__proto__"])(
    "rejects invalid category name %s",
    (name) => expect(api.validCategoryName(name)).toBe(false),
  );

});

it("keeps the original item key format for family records", () => {
  expect(original.cloudItemKey("profiles", { name: "  Álfa " })).toBe("álfa");
  expect(original.cloudItemKey("words", { word: "  ÁLFA " })).toBe("alfa");
  expect(original.cloudItemKey("history", { id: "fixture-match" })).toBe("fixture-match");
});

describe.each(versions)("$name motion detection", ({ api }) => {
  it("requires a neutral hold and a sustained tilt before emitting a gesture", () => {
    const gesture = vi.fn();
    const detector = api.createTiltDetector(gesture);
    expect(detector.sample(90, 0, 0)).toBe(false);
    expect(detector.sample(90, 0, 199)).toBe(false);
    expect(detector.sample(90, 0, 200)).toBe(true);
    detector.sample(0, 0, 220);
    detector.sample(0, 0, 369);
    expect(gesture).not.toHaveBeenCalled();
    expect(detector.sample(0, 0, 370)).toBe(false);
    detector.sample(0, 0, 600);
    expect(gesture.mock.calls).toEqual([["up"]]);
  });

  it("re-arms in landscape and discards calibration on reset", () => {
    const gesture = vi.fn();
    const detector = api.createTiltDetector(gesture);
    detector.sample(0, 90, 0);
    expect(detector.sample(0, 90, 200)).toBe(true);
    detector.reset();
    expect(detector.sample(180, 0, 400)).toBe(false);
    detector.sample(0, 90, 500);
    detector.sample(0, 90, 700);
    detector.sample(180, 0, 720);
    detector.sample(180, 0, 870);
    expect(gesture.mock.calls).toEqual([["down"]]);
  });
});
