import { expect, it } from "vitest";
import { createLegacyRuntime } from "../fixtures/legacy-runtime.mjs";

const profilesKey = "quien-soy-player-profiles-v1";
const categoriesKey = "quien-soy-custom-categories-v1";
const wordsKey = "quien-soy-custom-words-v1";

it("reads existing local data and filters malformed and duplicate records", () => {
  const { api } = createLegacyRuntime({
    [profilesKey]: JSON.stringify([
      { id: "alpha", name: "Persona Alfa" },
      { id: "duplicate", name: "persona alfa" },
      { id: "invalid" },
    ]),
    [categoriesKey]: JSON.stringify([{ name: "  Pruebas ", icon: "invalid" }]),
    [wordsKey]: JSON.stringify([
      { word: "Ejemplo único", category: "Pruebas", level: "easy" },
      { word: "ejemplo unico", category: "Pruebas", level: "hard" },
      { word: "Descartar", category: "Ausente", level: "easy" },
    ]),
  });
  expect(api.profiles()).toEqual([{ id: "alpha", name: "Persona Alfa" }]);
  expect(api.categories()).toEqual([{ name: "Pruebas", icon: "🧩" }]);
  expect(api.words()).toEqual([{ word: "Ejemplo único", category: "Pruebas", level: "easy" }]);
});

it("persists exact legacy payloads that another app session can read", () => {
  const { api, storage } = createLegacyRuntime({ [wordsKey]: "malformed JSON" });
  expect(api.words()).toEqual([]);
  expect(api.createCustomCategory("  Taller ficticio ", "📚").ok).toBe(true);
  expect(api.addWordToCategory("  Nube    de ensayo  ", "Taller ficticio", "hard").ok).toBe(true);
  expect(api.addWordToCategory("NÚBE DE ENSAYO", "Taller ficticio", "easy")).toMatchObject({
    ok: false,
    duplicate: true,
  });
  const restored = createLegacyRuntime(Object.fromEntries(storage));
  expect(restored.api.words()).toEqual([
    { word: "Nube de ensayo", category: "Taller ficticio", level: "hard" },
  ]);
});
