import { useEffect, useState } from "react";
import { gameLogos } from "../../shared/game-logos";
import { tension } from "./timer";
import styles from "./WordBomb.module.css";

export function ProgressiveBomb({
  deadline,
  tick,
}: {
  deadline: number;
  tick?: (high: boolean) => void;
}) {
  const [stage, setStage] = useState(() =>
    tension(deadline - performance.now()),
  );
  useEffect(() => {
    let high = true;
    let id: number;
    function beat() {
      const left = deadline - performance.now();
      if (left <= 0 || document.hidden) return;
      const current = tension(left);
      setStage(current);
      tick?.(high);
      high = !high;
      // Wake up at the next threshold even when it falls between beats.
      const untilChange = left - current.threshold;
      const delay =
        tick && untilChange > current.interval + 90
          ? current.interval
          : untilChange;
      if (delay < left) id = window.setTimeout(beat, Math.ceil(delay));
    }
    id = window.setTimeout(beat, 0);
    return () => clearTimeout(id);
  }, [deadline, tick]);
  return (
    <div className={styles.signal} data-stage={stage.name}>
      <img
        className={styles.live}
        src={gameLogos.bomb}
        alt="Bomba de palabras"
      />
      <span role="status" className={styles.cue}>
        {stage.label}
      </span>
    </div>
  );
}
