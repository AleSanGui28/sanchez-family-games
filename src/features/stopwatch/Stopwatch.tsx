import { useEffect, useState } from "react";
import { GameGuide, type Guide } from "../../shared/components/GameGuide";
import { TeamSetup, Standings, type Match } from "./Teams";
import { gameLogos } from "../../shared/game-logos";
import styles from "./Stopwatch.module.css";

const guide: Guide = {
  title: "Cómo jugar ¡Justo a tiempo!",
  intro: "Elige una meta y trata de detener el cronómetro justo a tiempo.",
  sections: [
    {
      title: "Elige el tiempo",
      text: "Pulsa Al azar para sortear entre 5 y 30 segundos o escribe otra meta en segundos, por ejemplo 7,25. En modo aleatorio, Volver a intentar conserva la meta y Nueva ronda sortea otra.",
    },
    {
      title: "El reto",
      text: "Pulsa Iniciar y luego Detener. En una laptop también puedes usar la barra espaciadora con el botón seleccionado. A ciegas, el reloj se oculta hasta que lo detengas.",
    },
    {
      title: "Puntos",
      text: "Una marca exacta vale 100 puntos. Cada centésima de diferencia resta un punto, hasta un mínimo de cero. Por ejemplo, detenerse en 9,93 s con meta de 10,00 s da 93 puntos.",
    },
    {
      title: "Por equipos",
      text: "Elijan de 2 a 4 equipos y el número de rondas. Cada equipo tiene un intento por ronda con la misma meta. Si usan Al azar, se sortea otra al pasar de ronda. Gana el mayor total de puntos y puede haber empate.",
    },
    {
      title: "Juego libre",
      text: "Pásense el dispositivo. Gana quien quede más cerca de la meta, por arriba o por abajo. Si la diferencia es igual, hay empate. Las marcas se cuentan en centésimas y se borran al cambiar el reto o salir.",
    },
  ],
};

function points(time: number, target: number) {
  return Math.max(0, 100 - Math.abs(time - target));
}

function format(ticks: number) {
  return (ticks / 100).toFixed(2).replace(".", ",");
}
function parseSeconds(value: string) {
  if (!/^\d{1,3}([.,]\d{1,2})?$/.test(value)) return 0;
  return Math.round(Number(value.replace(",", ".")) * 100);
}

function elapsed(start: number) {
  return Math.floor((performance.now() - start) / 10);
}

function LiveClock({ start }: { start: number }) {
  const [ticks, setTicks] = useState(0);
  useEffect(() => {
    let frame: number;
    function update() {
      setTicks(elapsed(start));
      frame = requestAnimationFrame(update);
    }
    update();
    return () => cancelAnimationFrame(frame);
  }, [start]);
  return <>{format(ticks)}</>;
}

export function Stopwatch({ onHome }: { onHome: () => void }) {
  const [target, setTarget] = useState(1000);
  const [mode, setMode] = useState<"preset" | "random" | "custom">("preset");
  const [custom, setCustom] = useState("");
  function drawTarget() {
    // Skip the previous target so a new draw always changes the challenge.
    const skip = target >= 500 && target <= 3000;
    const draw = 500 + Math.floor(Math.random() * (skip ? 2500 : 2501));
    setTarget(skip && draw >= target ? draw + 1 : draw);
    setMode("random");
    setMarks([]);
  }
  const [blind, setBlind] = useState(false);
  const [start, setStart] = useState<number | null>(null);
  const [marks, setMarks] = useState<number[]>([]);
  const [setup, setSetup] = useState(false);
  const [match, setMatch] = useState<Match | null>(null);
  const totals =
    match?.totals.map(
      (total, i) => total + (i < marks.length ? points(marks[i], target) : 0),
    ) ?? [];
  const current = match?.teams[marks.length];
  const player =
    match && current?.members.length
      ? current.members[(match.round - 1) % current.members.length]
      : null;
  const roundOver = !!match && marks.length === match.teams.length;
  const finished = roundOver && match.round === match.rounds;
  function nextRound() {
    if (match) {
      setMatch({ ...match, round: match.round + 1, totals });
      window.scrollTo(0, 0);
    }
    if (mode === "random") drawTarget();
    else setMarks([]);
  }
  const running = start !== null;
  const last = marks.at(-1);
  const difference = (last ?? target) - target;
  const ranking = marks
    .map((time, index) => ({
      time,
      attempt: index + 1,
      error: Math.abs(time - target),
    }))
    .sort((a, b) => a.error - b.error);

  function toggle() {
    if (start === null) {
      setStart(performance.now());
      return;
    }
    const time = elapsed(start);
    setStart(null);
    setMarks([...marks, time]);
  }

  return (
    <main className={styles.game}>
      <header className="game-head">
        <button
          className="home-link"
          onClick={() => {
            setStart(null);
            onHome();
          }}
        >
          ‹ Menú de juegos
        </button>
        <h1>
          <img src={gameLogos.stopwatch} alt="" />
          ¡Justo a tiempo!
        </h1>
      </header>
      {!match && (
        <fieldset disabled={running} className={styles.options}>
          <legend>Meta</legend>
          {[500, 1000, 1500, 3000].map((value) => (
            <button
              key={value}
              aria-pressed={mode === "preset" && target === value}
              onClick={() => {
                if (mode !== "preset" || value !== target) {
                  setMode("preset");
                  setTarget(value);
                  setMarks([]);
                }
              }}
            >
              {value / 100} s
            </button>
          ))}
          <button aria-pressed={mode === "random"} onClick={drawTarget}>
            Al azar
          </button>
          <input
            className={styles.custom}
            inputMode="decimal"
            aria-label="Otra meta en segundos"
            placeholder="Otra meta (s)"
            value={mode === "custom" ? custom : ""}
            aria-invalid={!target}
            onChange={(event) => {
              const value = event.target.value;
              const next = parseSeconds(value);
              setMode("custom");
              setCustom(value);
              setTarget(next);
              if (next !== target) setMarks([]);
            }}
          />
          <label>
            <input
              type="checkbox"
              checked={blind}
              onChange={() => {
                setBlind(!blind);
                setMarks([]);
              }}
            />{" "}
            A ciegas
          </label>
        </fieldset>
      )}
      {setup ? (
        <TeamSetup
          validTarget={!!target}
          onCancel={() => setSetup(false)}
          onStart={(value) => {
            setMatch(value);
            setMarks([]);
            setSetup(false);
            window.scrollTo(0, 0);
          }}
        />
      ) : (
        <>
          {match && (
            <div className={styles.turn}>
              <span>
                Ronda {match.round} de {match.rounds}
                {blind ? " · A ciegas" : ""}
              </span>
              <strong>
                {current
                  ? "Turno de " + current.name + (player ? " · " + player : "")
                  : finished
                    ? "Partida terminada"
                    : "Ronda terminada"}
              </strong>
            </div>
          )}
          <section className={styles.face}>
            <strong>
              {target ? "Meta · " + format(target) + " s" : "Meta en segundos"}
            </strong>
            <div className={styles.digits} role="timer">
              {start === null ? (
                format(last ?? 0)
              ) : blind ? (
                "—,—"
              ) : (
                <LiveClock start={start} />
              )}
            </div>
            <strong role="status">
              {!target
                ? "Escribe de 0,01 a 999,99 s"
                : running
                  ? blind
                    ? "¡Cuenta mentalmente!"
                    : "¡Atención a la meta!"
                  : last === undefined
                    ? "Detén el reloj justo en la meta"
                    : difference === 0
                      ? "¡Tiempo perfecto!"
                      : difference < 0
                        ? "Te faltaron " + format(-difference) + " s"
                        : "Te pasaste por " + format(difference) + " s"}
            </strong>
            {!running && last !== undefined && (
              <div className={styles.earned}>
                {match ? match.teams[marks.length - 1].name + " · " : ""}+
                {points(last, target)} pts
              </div>
            )}
          </section>
          {match && roundOver && (
            <Standings match={match} totals={totals} finished={finished} />
          )}
          {roundOver ? (
            finished ? (
              <button
                className="primary"
                onClick={() => {
                  window.scrollTo(0, 0);
                  setMatch({
                    ...match,
                    round: 1,
                    totals: match.teams.map(() => 0),
                  });
                  if (mode === "random") drawTarget();
                  else setMarks([]);
                }}
              >
                Revancha
              </button>
            ) : (
              <button className="primary" onClick={nextRound}>
                Siguiente ronda
              </button>
            )
          ) : (
            <button
              className={(running ? "danger" : "primary") + " " + styles.play}
              disabled={!target}
              onClick={toggle}
            >
              {running
                ? "Detener"
                : match || last === undefined
                  ? "Iniciar"
                  : "Volver a intentar"}
            </button>
          )}
          {match
            ? !roundOver && (
                <Standings match={match} totals={totals} finished={false} />
              )
            : !running && (
                <button
                  className="secondary"
                  onClick={() => {
                    setSetup(true);
                    window.scrollTo(0, 0);
                  }}
                >
                  Jugar en equipos
                </button>
              )}
          {marks.length > 0 && (
            <section>
              <div className="game-head">
                <h2>{match ? "Resultados de la ronda" : "Clasificación"}</h2>
                {!match && (
                  <button
                    className="exit"
                    disabled={running}
                    onClick={nextRound}
                  >
                    Nueva ronda
                  </button>
                )}
              </div>
              <div className="score-list">
                {ranking.map(({ attempt, time, error }) => (
                  <div
                    key={attempt}
                    className={
                      "score-row " +
                      (error === ranking[0].error ? "winner" : "")
                    }
                  >
                    <span>
                      {match
                        ? match.teams[attempt - 1].name
                        : "Intento " + attempt}
                      {error === ranking[0].error ? " ★" : ""}
                    </span>
                    <strong>
                      {format(time)} s · {points(time, target)} pts
                    </strong>
                    <span>
                      {error ? format(error) + " s de diferencia" : "¡Exacto!"}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}
          {match && !running && (
            <button
              className="secondary"
              onClick={() => {
                setMarks([]);
                setMatch(null);
                window.scrollTo(0, 0);
              }}
            >
              Volver a juego libre
            </button>
          )}
        </>
      )}
      {!running && <GameGuide guide={guide} />}
    </main>
  );
}
