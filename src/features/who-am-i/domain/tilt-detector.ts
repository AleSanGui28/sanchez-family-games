export type TiltDirection = "up" | "down";

export function createTiltDetector(
  onGesture: (direction: TiltDirection) => void,
) {
  let neutralSince: number | null = null;
  let candidateSince = 0;
  let candidate: TiltDirection | null = null;
  let armed = false;

  return {
    reset() {
      neutralSince = null;
      candidateSince = 0;
      candidate = null;
      armed = false;
    },
    sample(beta: number | null, gamma: number | null, now: number): boolean {
      if (
        beta === null ||
        gamma === null ||
        !Number.isFinite(beta) ||
        !Number.isFinite(gamma)
      ) {
        return false;
      }
      // The vertical component of the screen normal works in either orientation.
      const vertical =
        Math.cos((beta * Math.PI) / 180) * Math.cos((gamma * Math.PI) / 180);
      if (Math.abs(vertical) <= 0.23) {
        candidate = null;
        neutralSince ??= now;
        if (now - neutralSince >= 200) armed = true;
        return armed;
      }

      neutralSince = null;
      const direction =
        vertical >= 0.48 ? "up" : vertical <= -0.48 ? "down" : null;
      if (!direction || !armed) {
        candidate = null;
      } else if (candidate !== direction) {
        candidate = direction;
        candidateSince = now;
      } else if (now - candidateSince >= 150) {
        armed = false;
        candidate = null;
        onGesture(direction);
      }
      return armed;
    },
  };
}
