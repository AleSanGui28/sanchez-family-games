import { normalizeWord } from "../../shared/words/normalization";
import { randomIndex } from "../../shared/random";
import { draw, type Challenge } from "./challenges";
import { duration, type Settings } from "./config";
import { pause, resume, timeLeft, type Timer } from "./timer";

export type Side = { name: string; members: string[] };
type Entry = Side & {
  score: number;
  cursor: number;
  correct: number;
  mistakes: number;
  blasts: number;
};
type Turn = { entries: Entry[]; index: number };
export type Game = Turn & {
  rules: Settings;
  shared: string[];
  round: number;
  direction: number;
  start: Turn;
  card: Challenge;
  used: string[];
  words: string[];
  phase: "ready" | "playing" | "paused" | "result" | "finished";
  timer: Timer;
  finalists: number[];
  winners: string[];
  loss?: "blast" | "error";
  early?: boolean;
};
export function player(g: Turn, index = g.index) {
  const side = g.entries[index];
  return side.members[side.cursor];
}
function active(g: Game, index: number) {
  return g.finalists.length
    ? g.finalists.includes(index)
    : g.rules.victory !== "survival" || g.entries[index].score > 0;
}
export function nextIndex(g: Game) {
  const n = g.entries.length;
  for (let i = 1; i <= n; i++) {
    const index = (g.index + g.direction * i + n) % n;
    if (active(g, index)) return index;
  }
  throw new Error("No eligible player");
}
function rotate(g: Game): Turn {
  return {
    entries: g.entries.map((e, i) =>
      i === g.index ? { ...e, cursor: (e.cursor + 1) % e.members.length } : e,
    ),
    index: nextIndex(g),
  };
}
export function newGame(
  rules: Settings,
  sides: Side[],
  shared: string[],
  random?: () => number,
): Game {
  const entries = sides.map((side) => ({
    ...side,
    score: rules.victory === "survival" ? rules.lives : 0,
    cursor: 0,
    correct: 0,
    mistakes: 0,
    blasts: 0,
  }));
  const start = { entries, index: 0 };
  return {
    ...start,
    start,
    rules,
    shared,
    round: 1,
    direction: 1,
    ...draw(rules, shared, [], random),
    words: [],
    phase: "ready",
    timer: { remaining: 0 },
    finalists: [],
    winners: [],
  };
}
export function prepare(g: Game, random?: () => number): Game {
  const direction = g.rules.reverse && randomIndex(2, random) ? -1 : 1;
  const start =
    g.phase === "ready"
      ? { entries: g.entries, index: g.index }
      : rotate({ ...g, direction });
  if (g.rules.randomStart) {
    const eligible = start.entries.flatMap((e, i) => (active(g, i) ? [i] : []));
    start.index = eligible[randomIndex(eligible.length, random)];
    if (g.phase === "ready") {
      const side = start.entries[start.index];
      start.entries = start.entries.map((e, i) =>
        i === start.index
          ? { ...e, cursor: randomIndex(side.members.length, random) }
          : e,
      );
    }
  }
  const challenge =
    g.phase === "ready" || g.rules.hold
      ? {}
      : draw(g.rules, g.shared, g.used, random);
  return {
    ...g,
    ...start,
    start,
    direction,
    ...challenge,
    words: [],
    loss: undefined,
    round: g.phase === "ready" ? 1 : g.round + 1,
    phase: "ready",
    timer: { remaining: 0 },
  };
}
export function chainLetter(g: Game) {
  return g.words.at(-1)?.slice(-1).toLocaleUpperCase("es") ?? g.card.letter;
}
export function chainError(g: Game, answer: string) {
  if (g.card.mode !== "chain") return "";
  const word = normalizeWord(answer);
  if (
    !/^[a-zñ]+$/u.test(word) ||
    !word.startsWith(normalizeWord(chainLetter(g)))
  )
    return "Escribe una palabra con " + chainLetter(g) + ".";
  return g.words.includes(word) ? "Ya se usó esa palabra." : "";
}
function closeRound(g: Game, loss: "blast" | "error"): Game {
  const result: Game = { ...g, loss, phase: "result", timer: { remaining: 0 } };
  if (
    g.rules.victory === "free" ||
    (g.rules.victory === "points" && g.round < g.rules.rounds)
  )
    return result;
  const eligible = g.entries.map((_, i) => i).filter((i) => active(g, i));
  if (g.rules.victory === "survival" && eligible.length > 1) return result;
  const best = Math.max(...eligible.map((i) => g.entries[i].score));
  const leaders = eligible.filter((i) => g.entries[i].score === best);
  if (leaders.length > 1 && g.rules.tiebreak)
    return { ...result, finalists: leaders };
  return {
    ...result,
    phase: "finished",
    winners: leaders.map((i) => g.entries[i].name),
  };
}
function score(g: Game, action: "pass" | "error" | "blast"): Game {
  const entries = g.entries.map((e, i) => {
    if (i !== g.index) return e;
    const entry = { ...e };
    if (action === "pass") entry.correct++;
    if (action === "error") entry.mistakes++;
    if (action === "blast") entry.blasts++;
    if (g.rules.victory === "points")
      entry.score +=
        action === "pass" ? 1 : action === "error" ? -1 : -g.rules.penalty;
    if (g.rules.victory === "survival" && action !== "pass") entry.score--;
    return entry;
  });
  const updated = { ...g, entries };
  if (
    action === "blast" ||
    (action === "error" &&
      g.rules.victory === "survival" &&
      !entries[g.index].score)
  )
    return closeRound(updated, action);
  return { ...updated, ...rotate(updated) };
}
export type Action =
  | "start"
  | "pause"
  | "resume"
  | "restart"
  | "tick"
  | "pass"
  | "error"
  | "next"
  | "finish";
export function transition(
  g: Game,
  action: Action,
  now: number,
  answer = "",
  random?: () => number,
): Game {
  if (g.phase === "finished") return g;
  if (g.phase === "playing" && !timeLeft(g.timer, now))
    return score(g, "blast");
  if (action === "finish")
    return { ...g, phase: "finished", early: true, loss: undefined };
  if (action === "next" && g.phase === "result") return prepare(g, random);
  if (action === "start" && g.phase === "ready")
    return {
      ...g,
      phase: "playing",
      timer: { deadline: now + duration(g.rules, random) },
    };
  if (g.phase === "paused") {
    if (action === "resume")
      return { ...g, phase: "playing", timer: resume(g.timer, now) };
    if (action === "restart")
      return {
        ...g,
        ...g.start,
        phase: "ready",
        words: [],
        timer: { remaining: 0 },
      };
  }
  if (g.phase !== "playing") return g;
  if (action === "pause")
    return { ...g, phase: "paused", timer: pause(g.timer, now) };
  if (action === "error" && g.rules.errors && g.rules.victory !== "free")
    return score(g, "error");
  if (action !== "pass" || chainError(g, answer)) return g;
  return score(
    g.card.mode === "chain"
      ? { ...g, words: [...g.words, normalizeWord(answer)] }
      : g,
    "pass",
  );
}
