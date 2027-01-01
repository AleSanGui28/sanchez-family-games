import { useState, useEffect } from "react";
import { GameGuide, type Guide } from "../../shared/components/GameGuide";
import { gameLogos } from "../../shared/game-logos";
import styles from "./MagicDice.module.css";

const guide: Guide = {
  title: "Cómo jugar a Dado Mágico",
  intro: "Juega a solas o pasa el dispositivo después de cada tirada.",
  sections: [
    {
      title: "Solo dado",
      text: "Elige uno o dos dados y pulsa Tirar. Con dos dados verás también la suma. Este modo no da puntos.",
    },
    {
      title: "Número exacto",
      text: "Di en voz alta qué número saldrá, márcalo del 1 al 6 y tira el dado. Cuenta la cara que queda de frente.",
    },
    {
      title: "Par o impar",
      text: "Antes de tirar, elige Par (2, 4 o 6) o Impar (1, 3 o 5).",
    },
    {
      title: "Puntos",
      text: "Cada acierto suma un punto y los fallos no restan. Cada reto tiene su propio marcador compartido. Puedes reiniciarlo o salir del juego para borrar ambos.",
    },
  ],
};
const modes = ["Solo dado", "Número exacto", "Par o impar"] as const;
type Mode = (typeof modes)[number];
type Prediction = number | "Par" | "Impar";
const faces = [
  { x: 0, y: 0, dots: [5] },
  { x: 0, y: 90, dots: [1, 9] },
  { x: 90, y: 0, dots: [1, 5, 9] },
  { x: -90, y: 0, dots: [1, 3, 7, 9] },
  { x: 0, y: -90, dots: [1, 3, 5, 7, 9] },
  { x: 0, y: 180, dots: [1, 3, 4, 6, 7, 9] },
];

function Die({ value, turn }: { value: number; turn: number }) {
  const { x, y } = faces[value - 1];
  return (
    <div className={styles.scene} aria-hidden="true">
      <div
        className={styles.cube}
        style={{
          transform: `rotateX(-16deg) rotateY(-20deg) rotateX(${turn * 360 - x}deg) rotateY(${turn * 720 - y}deg)`,
        }}
      >
        {faces.map(({ x, y, dots }, i) => (
          <div
            key={i}
            className={styles.face}
            style={{
              transform: `rotateY(${y}deg) rotateX(${x}deg) translateZ(calc(var(--size) / 2))`,
            }}
          >
            {dots.map((dot) => (
              <i
                key={dot}
                style={{
                  gridColumn: ((dot - 1) % 3) + 1,
                  gridRow: Math.ceil(dot / 3),
                }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

const empty = { points: 0, attempts: 0 };
const duration = 950;
function rollDie() {
  return 1 + Math.floor(Math.random() * 6);
}

export function MagicDice({ onHome }: { onHome: () => void }) {
  const [mode, setMode] = useState<Mode>("Solo dado");
  const [count, setCount] = useState(1);
  const [guess, setGuess] = useState<Prediction | null>(null);
  const [scores, setScores] = useState({
    "Número exacto": empty,
    "Par o impar": empty,
  });
  const [turn, setTurn] = useState(0);
  const [values, setValues] = useState([5, 3]);
  const [rolling, setRolling] = useState(false);
  const [message, setMessage] = useState("");
  const free = mode === "Solo dado";
  const double = free && count === 2;
  const options: Prediction[] = free
    ? [1, 2]
    : mode === "Número exacto"
      ? [1, 2, 3, 4, 5, 6]
      : ["Par", "Impar"];

  function clearSelection() {
    setGuess(null);
    setMessage("");
  }

  function roll() {
    if (rolling || (!free && guess === null)) return;
    setValues(double ? [rollDie(), rollDie()] : [rollDie(), 3]);
    setTurn((t) => t + 1);
    setRolling(true);
  }

  useEffect(() => {
    if (!rolling) return;
    const timer = window.setTimeout(
      () => {
        const [first, second] = values;
        if (mode === "Solo dado") {
          setMessage(
            double
              ? `${first} + ${second} = ${first + second}`
              : `Salió el ${first}`,
          );
        } else {
          const result =
            mode === "Número exacto"
              ? first
              : first % 2 === 0
                ? "Par"
                : "Impar";
          const hit = guess === result;
          setScores((prev) => ({
            ...prev,
            [mode]: {
              points: prev[mode].points + Number(hit),
              attempts: prev[mode].attempts + 1,
            },
          }));
          setMessage(
            `Salió el ${first} · ${hit ? "¡Acertaste! +1 punto" : "Elegiste " + guess}`,
          );
          setGuess(null);
        }
        setRolling(false);
      },
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 0
        : duration,
    );
    return () => window.clearTimeout(timer);
  }, [rolling, values, mode, guess, double]);

  return (
    <main className={styles.game}>
      <header className="game-head">
        <button className="home-link" onClick={onHome}>
          ‹ Menú de juegos
        </button>
        <h1>
          <img src={gameLogos.dice} alt="" />
          Dado Mágico
        </h1>
      </header>
      <div className={styles.buttons} role="group" aria-label="Modo">
        {modes.map((item) => (
          <button
            key={item}
            disabled={rolling}
            aria-pressed={mode === item}
            onClick={() => {
              if (mode !== item) {
                setMode(item);
                clearSelection();
              }
            }}
          >
            {item}
          </button>
        ))}
      </div>
      <section className={styles.board} aria-label="Tirada">
        <div
          className={styles.tray}
          data-rolling={rolling}
          style={{ transitionDuration: duration + "ms" }}
        >
          <Die value={values[0]} turn={turn} />
          {double && <Die value={values[1]} turn={turn} />}
        </div>
        <div role="status">
          {rolling
            ? "Lanzando…"
            : message || (free ? "¡Prueba tu suerte!" : "¿Qué va a salir?")}
        </div>
      </section>
      <div className={styles.controls}>
        <div
          className={styles.buttons}
          role="group"
          aria-label={free ? "Cantidad de dados" : "Predicción"}
        >
          {options.map((item) => (
            <button
              key={item}
              disabled={rolling}
              aria-pressed={item === (free ? count : guess)}
              onClick={() => {
                setMessage("");
                if (free) setCount(Number(item));
                else setGuess(item);
              }}
            >
              {free ? (item === 1 ? "1 dado" : "2 dados") : item}
            </button>
          ))}
        </div>
        <button
          className={styles.roll}
          disabled={rolling || (!free && guess === null)}
          onClick={roll}
        >
          {double ? "Tirar los dados" : "Tirar el dado"}
        </button>
        {mode !== "Solo dado" && (
          <div className={styles.score}>
            <strong>
              {scores[mode].points}{" "}
              {scores[mode].points === 1 ? "punto" : "puntos"} ·{" "}
              {scores[mode].attempts}{" "}
              {scores[mode].attempts === 1 ? "tiro" : "tiros"}
            </strong>
            <button
              disabled={rolling || !scores[mode].attempts}
              onClick={() => {
                setScores({ ...scores, [mode]: empty });
                clearSelection();
              }}
            >
              Reiniciar
            </button>
          </div>
        )}
      </div>
      <GameGuide guide={guide} />
    </main>
  );
}
