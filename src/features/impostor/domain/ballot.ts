export type Voter = { alive: boolean; impostor: boolean };
export type Vote = { voter: number; candidate: number };
export type Winner = "civil" | "impostor";

export function maxImpostors(playerCount: number): number {
  return Math.max(1, Math.min(3, Math.floor((playerCount - 1) / 2)));
}

export function availableCandidates(
  players: readonly Voter[],
  candidates: readonly number[],
  voter: number,
) {
  return candidates.filter((id) => id !== voter && players[id]?.alive);
}

export function tallyVotes(
  candidates: readonly number[],
  votes: readonly Vote[],
) {
  return candidates
    .map((index) => ({
      index,
      count: votes.filter((vote) => vote.candidate === index).length,
    }))
    .sort((a, b) => b.count - a.count);
}

export function countSides(players: readonly Voter[]) {
  const active = players.filter((player) => player.alive);
  const impostors = active.filter((player) => player.impostor).length;
  return { impostors, civilians: active.length - impostors };
}

export function decideWinner({
  impostors,
  civilians,
}: ReturnType<typeof countSides>): Winner | null {
  if (impostors === 0) return "civil";
  return impostors >= civilians ? "impostor" : null;
}
