import { randomIndex } from "../../shared/random";
export const labels = {
  category: "Categorías",
  initial: "Letra inicial",
  combined: "Letra y categoría",
  syllable: "Sílabas",
  chain: "Palabras encadenadas",
  question: "Preguntas rápidas",
};
export type Mode = keyof typeof labels;
export const modes = Object.keys(labels) as Mode[];
export const presets = { fast: [10, 30], normal: [20, 60], long: [40, 90] };
export const timerStyles = {
  progressive: "Tensión progresiva",
  hidden: "Impredecible",
  countdown: "Cuenta regresiva",
};
export type Settings = {
  teams: boolean;
  victory: "survival" | "points" | "free";
  lives: number;
  rounds: number;
  penalty: number;
  mode: Mode | "mixed";
  enabled: Mode[];
  difficulty: "easy" | "hard" | "mixed";
  category: string;
  preset: keyof typeof presets | "custom";
  min: number;
  max: number;
  timerStyle: keyof typeof timerStyles;
  sound: boolean;
  vibration: boolean;
  autoSkip: boolean;
  hold: boolean;
  reverse: boolean;
  randomStart: boolean;
  errors: boolean;
  tiebreak: boolean;
};
export const defaults: Settings = {
  teams: false,
  victory: "survival",
  lives: 3,
  rounds: 5,
  penalty: 1,
  mode: "mixed",
  enabled: modes,
  difficulty: "mixed",
  category: "",
  preset: "normal",
  min: 20,
  max: 60,
  timerStyle: "progressive",
  sound: true,
  vibration: true,
  autoSkip: true,
  hold: false,
  reverse: false,
  randomStart: false,
  errors: false,
  tiebreak: true,
};
export function validSettings(value: unknown): value is Settings {
  if (!value || typeof value !== "object") return false;
  const s = value as Settings;
  const between = (n: number, min: number, max: number) =>
    Number.isInteger(n) && n >= min && n <= max;
  return (
    Object.entries(defaults).every(
      ([key, v]) => typeof s[key as keyof Settings] === typeof v,
    ) &&
    Object.hasOwn(timerStyles, s.timerStyle) &&
    ["survival", "points", "free"].includes(s.victory) &&
    between(s.lives, 1, 10) &&
    between(s.rounds, 1, 99) &&
    between(s.penalty, 0, 10) &&
    (s.mode === "mixed" || modes.includes(s.mode)) &&
    Array.isArray(s.enabled) &&
    s.enabled.length > 0 &&
    s.enabled.every((m) => modes.includes(m)) &&
    ["mixed", "easy", "hard"].includes(s.difficulty) &&
    s.category.length <= 80 &&
    (s.preset === "custom" || Object.hasOwn(presets, s.preset)) &&
    between(s.min, 1, 599) &&
    between(s.max, s.min + 1, 600)
  );
}
export function duration(s: Settings, random?: () => number) {
  const [min, max] = s.preset === "custom" ? [s.min, s.max] : presets[s.preset];
  return min * 1000 + randomIndex((max - min) * 1000 + 1, random);
}

export function readSettings(value: unknown): Settings | undefined {
  if (validSettings(value)) return value;
  if (
    value &&
    typeof value === "object" &&
    !("timerStyle" in value) &&
    "visible" in value &&
    typeof value.visible === "boolean"
  ) {
    const { visible, ...rest } = value;
    const migrated = { ...rest, timerStyle: visible ? "countdown" : "hidden" };
    if (validSettings(migrated)) return migrated;
  }
}
