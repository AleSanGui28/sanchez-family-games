import { useCallback, useEffect, useRef, useState } from "react";
import {
  familyService,
  getBombSettings,
  saveBombSettings,
} from "../../legacy/app.js";
import { confirmAction } from "../../shared/dialogs";
import { gameLogos } from "../../shared/game-logos";
import { repository } from "./repository";
import { effects } from "./effects";
import { ProgressiveBomb } from "./ProgressiveBomb";
import { readSettings, labels } from "./config";
import { timeLeft } from "./timer";
import {
  transition,
  player,
  nextIndex,
  newGame,
  prepare,
  chainError,
  chainLetter,
  type Action,
  type Game,
} from "./game";
import { Setup } from "./Setup";
import styles from "./WordBomb.module.css";

function Clock({ game }: { game: Game }) {
  const [now, setNow] = useState(() => performance.now());
  useEffect(() => {
    const id = setInterval(() => setNow(performance.now()), 100);
    return () => clearInterval(id);
  }, []);
  return (
    <span role="timer">{Math.ceil(timeLeft(game.timer, now) / 1000)} s</span>
  );
}
function Board({ game: g }: { game: Game }) {
  if (g.rules.victory === "free") return null;
  return (
    <section aria-label="Marcador" className="score-list">
      {g.entries.map((e, i) => (
        <div
          key={e.name}
          className={
            "score-row " + (g.winners.includes(e.name) ? "winner" : "")
          }
        >
          <span>
            {e.name}
            {g.finalists.length > 0 && !g.finalists.includes(i)
              ? " · Fuera del desempate"
              : ""}
          </span>
          <strong>
            {g.rules.victory === "points"
              ? e.score + " pts"
              : e.score
                ? e.score + " ♥"
                : "Eliminado"}
          </strong>
        </div>
      ))}
    </section>
  );
}
export function WordBomb({
  scope,
  onHome,
}: {
  scope: string;
  onHome: () => void;
}) {
  const [store] = useState(() => repository(scope, familyService));
  const [fx] = useState(effects);
  const [game, setGame] = useState<Game>();
  const current = useRef<Game | undefined>(undefined);
  const [answer, setAnswer] = useState("");
  const [warning, setWarning] = useState(false);
  const commit = useCallback(
    (next: Game) => {
      const previous = current.current;
      current.current = next;
      setGame(next);
      if (next.phase !== "paused" && previous?.phase !== "paused")
        setAnswer("");
      if (
        next.phase === "ready" ||
        next.phase === "finished" ||
        next.phase === "result"
      )
        window.scrollTo(0, 0);
      if (
        next.phase === "finished" ||
        !previous ||
        previous.phase === "finished"
      )
        setWarning(!store.save(next));
      if (next.loss === "blast" && previous?.phase === "playing")
        fx.blast(next.rules);
    },
    [store, fx],
  );
  const send = useCallback(
    (action: Action, word = "") => {
      const g = current.current;
      if (!g) return;
      if ((action === "start" || action === "resume") && g.rules.sound)
        fx.unlock();
      const next = transition(g, action, performance.now(), word);
      if (g !== next) commit(next);
    },
    [commit, fx],
  );
  useEffect(() => () => fx.dispose(), [fx]);
  const deadline = game?.phase === "playing" ? game.timer.deadline : undefined;
  useEffect(() => {
    if (deadline === undefined) return;
    let id: number;
    function check() {
      if (document.hidden) {
        send("pause");
        return;
      }
      const ms = deadline! - performance.now();
      if (ms <= 0) send("tick");
      else id = window.setTimeout(check, Math.ceil(ms));
    }
    const hide = () => {
      if (document.hidden) send("pause");
    };
    document.addEventListener("visibilitychange", hide);
    check();
    return () => {
      clearTimeout(id);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [deadline, send]);
  async function nextRound(g: Game) {
    if (
      g.rules.victory === "survival" &&
      !g.rules.autoSkip &&
      g.entries[g.index].score === 0
    ) {
      const ok = await confirmAction(
        "Confirmar eliminación",
        g.entries[g.index].name +
          " se quedó sin vidas y saldrá de la rotación.",
        "Saltar y continuar",
      );
      if (!ok || current.current !== g) return;
    }
    send("next");
  }
  async function finish() {
    const paused = current.current;
    if (!paused || paused.phase === "finished" || paused.phase === "playing")
      return;
    const confirmed = await confirmAction(
      "¿Finalizar partida?",
      "Se guardará el resultado parcial sin declarar ganador.",
      "Finalizar",
      true,
    );
    if (current.current !== paused) return;
    if (confirmed) send("finish");
  }
  const g = game;
  if (!g) {
    const local = store.read();
    const cloud = familyService.getSnapshot().family && getBombSettings();
    return (
      <main className={styles.root}>
        <Setup
          initial={readSettings(cloud) ?? local.rules}
          history={local.history}
          onHome={onHome}
          onStart={(next) => {
            saveBombSettings(next.rules);
            commit(next);
          }}
        />
      </main>
    );
  }
  const playing = g.phase === "playing",
    paused = g.phase === "paused",
    finished = g.phase === "finished";
  const side = g.entries[g.index];
  const chain = g.card.mode === "chain";
  const invalid = chainError(g, answer);
  return (
    <main className={styles.root}>
      <header className={styles.bar}>
        <strong>
          Ronda {g.round}
          {g.finalists.length > 0 ? " · Desempate" : ""}
        </strong>
        {playing && g.rules.timerStyle === "countdown" && <Clock game={g} />}
        {playing ? (
          <button className="secondary" onClick={() => send("pause")}>
            Pausar
          </button>
        ) : finished ? (
          <button className="home-link" onClick={onHome}>
            ‹ Menú de juegos
          </button>
        ) : (
          <button className="home-link" onClick={finish}>
            Finalizar partida
          </button>
        )}
      </header>
      {warning && (
        <p role="alert">No se pudo guardar la partida en este navegador.</p>
      )}
      <section className={styles.stage}>
        <div className={styles.art}>
          {g.loss === "blast" ? (
            <div role="img" aria-label="Explosión" className={styles.blast}>
              ¡PUM!
            </div>
          ) : deadline !== undefined && g.rules.timerStyle === "progressive" ? (
            <ProgressiveBomb
              deadline={deadline}
              tick={g.rules.sound ? fx.tick : undefined}
            />
          ) : (
            <img
              src={gameLogos.bomb}
              alt="Bomba de palabras"
              className={playing ? styles.live : undefined}
            />
          )}
        </div>
        <div className={styles.turn}>
          {paused ? (
            <>
              <h1>En pausa</h1>
              <button className={styles.primary} onClick={() => send("resume")}>
                Reanudar
              </button>
              <button
                className="secondary"
                onClick={async () => {
                  if (
                    await confirmAction(
                      "¿Reiniciar ronda?",
                      "Se desharán los pases y penalizaciones de esta ronda.",
                      "Reiniciar",
                    )
                  ) {
                    setAnswer("");
                    send("restart");
                  }
                }}
              >
                Reiniciar ronda
              </button>
            </>
          ) : finished || g.phase === "result" ? (
            <>
              {g.loss && (
                <h2 role="status">
                  {g.loss === "blast" ? "¡Le explotó a " : "¡Quedó fuera "}
                  {player(g)}
                  {g.rules.teams ? " · " + side.name : ""}!
                </h2>
              )}
              {finished ? (
                <>
                  <h1>
                    {g.winners.length === 1
                      ? "¡Ganó " + g.winners[0] + "!"
                      : g.winners.length
                        ? "Empate entre " + g.winners.join(" y ")
                        : "Partida finalizada"}
                  </h1>
                  <button
                    className={styles.primary}
                    onClick={() =>
                      commit(
                        prepare(
                          newGame(
                            g.rules,
                            g.entries.map(({ name, members }) => ({
                              name,
                              members,
                            })),
                            g.shared,
                          ),
                        ),
                      )
                    }
                  >
                    Revancha
                  </button>
                  <button
                    className="secondary"
                    onClick={() => {
                      current.current = undefined;
                      setGame(undefined);
                    }}
                  >
                    Configurar otra partida
                  </button>
                </>
              ) : (
                <button className={styles.primary} onClick={() => nextRound(g)}>
                  {g.finalists.length ? "Desempate" : "Siguiente ronda"}
                </button>
              )}
            </>
          ) : (
            <>
              <span className={styles.label}>{labels[g.card.mode]}</span>
              <h1>{chain ? "Empieza con " + chainLetter(g) : g.card.text}</h1>
              <div aria-live="polite">
                <h2>
                  {player(g)}
                  {g.rules.teams ? " · " + side.name : ""}
                </h2>
                <span>Sigue {player(g, nextIndex(g))}</span>
              </div>
              {playing ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    send("pass", answer);
                  }}
                >
                  {chain && (
                    <>
                      <input
                        aria-label="Respuesta"
                        placeholder="Escribe tu palabra"
                        autoComplete="off"
                        maxLength={60}
                        value={answer}
                        onChange={(e) => setAnswer(e.target.value)}
                      />
                      {answer && invalid && (
                        <small role="alert">{invalid}</small>
                      )}
                    </>
                  )}
                  <button className={styles.primary} disabled={!!invalid}>
                    Pasar bomba
                  </button>
                  {g.rules.errors && g.rules.victory !== "free" && (
                    <button
                      type="button"
                      className="secondary"
                      onClick={() => send("error")}
                    >
                      Incorrecta (−1)
                    </button>
                  )}
                </form>
              ) : (
                <>
                  <p className="small">
                    Sin repetir. Pasen la bomba solo cuando la mesa acepte la
                    respuesta.
                  </p>
                  <button
                    className={styles.primary}
                    onClick={() => send("start")}
                  >
                    Iniciar bomba
                  </button>
                </>
              )}
            </>
          )}
        </div>
      </section>
      <Board game={g} />
    </main>
  );
}
