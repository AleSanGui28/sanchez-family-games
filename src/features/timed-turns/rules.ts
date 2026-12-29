import type { Answer, TimedSettings } from "./TimedGameScreen";

export function makeScoreEntries(
  names: string[],
  style: TimedSettings["style"],
) {
  if (style === "individual")
    return names.map((name) => ({ name, members: [name], score: 0 }));
  return [0, 1].map((team) => ({
    name: `Equipo ${team + 1}`,
    members: names.filter((_, index) => index % 2 === team),
    score: 0,
  }));
}

export function scoreAnswer(
  result: Answer,
  penalty: number,
  violationPenalty: number,
): number {
  if (result === "correct") return 1;
  return result === "violation" ? -violationPenalty : -penalty;
}

export function advanceTurn(index: number, round: number, entryCount: number) {
  return index + 1 < entryCount
    ? { index: index + 1, round }
    : { index: 0, round: round + 1 };
}
