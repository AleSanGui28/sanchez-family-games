export type WordResult = "correct" | "pass" | "attempts";

export function getWordScore(result: WordResult, passPenalty: number): number {
  if (result === "correct") return 1;
  return result === "pass" && passPenalty > 0 ? -passPenalty : 0;
}

export function getTurnProgress(remaining: number, budget: number): number {
  return Math.min(100, (remaining / Math.max(1, budget)) * 100);
}
