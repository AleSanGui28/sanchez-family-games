export type Timer =
  | { deadline: number; remaining?: never }
  | { remaining: number; deadline?: never };
export function timeLeft(timer: Timer, now: number) {
  return timer.remaining ?? Math.max(0, timer.deadline - now);
}
export function resume(timer: Timer, now: number): Timer {
  return timer.remaining === undefined
    ? timer
    : { deadline: now + timer.remaining };
}
export function pause(timer: Timer, now: number): Timer {
  return { remaining: timeLeft(timer, now) };
}

const stages = [
  {
    name: "critical",
    threshold: 0,
    interval: 180,
    label: "¡A punto de explotar!",
  },
  { name: "fast", threshold: 5000, interval: 350, label: "¡Rápido!" },
  { name: "warm", threshold: 10000, interval: 600, label: "Se acelera" },
  { name: "slow", threshold: 15000, interval: 1000, label: "Tic… tac…" },
] as const;
export function tension(remaining: number) {
  for (let index = stages.length - 1; index > 0; index--) {
    if (remaining > stages[index].threshold) return stages[index];
  }
  return stages[0];
}
