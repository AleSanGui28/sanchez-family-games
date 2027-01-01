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
