import { useEffect, useReducer, useState } from "react";
import { getCategories, getRoster, watchRoster } from "../../legacy/app.js";
import { PlayerRoster } from "../../shared/components/PlayerRoster";
import { TeamSetup } from "../../shared/components/TeamSetup";
import { GameGuide } from "../../shared/components/GameGuide";
import { gameLogos } from "../../shared/game-logos";
import { normalizeWord } from "../../shared/words/normalization";
import { guide } from "./guide";
import { catalog } from "./challenges";
import {
  timerStyles,
  labels,
  modes,
  validSettings,
  type Settings,
} from "./config";
import { newGame, prepare, type Game } from "./game";
import type { Result } from "./repository";
import styles from "./WordBomb.module.css";

function History({ items }: { items: Result[] }) {
  return (
    <details className="panel">
      <summary>
        Historial y estadísticas en este dispositivo ({items.length})
      </summary>
      {items.length === 0 && <p>Aún no hay partidas guardadas.</p>}
      {items.map((item, i) => (
        <section key={i}>
          <h3>
            {new Date(item.date).toLocaleString("es-CR")} · Ronda {item.round}
          </h3>
          <strong>
            {item.winners.length
              ? "Victoria de " + item.winners.join(" y ")
              : item.early
                ? "Final anticipado"
                : "Partida libre"}
          </strong>
          {item.players.map((p) => (
            <p key={p.name}>
              {p.name} {item.teams && "(" + p.members.join(", ") + ")"}{" "}
              {p.score !== undefined &&
                "· " +
                  p.score +
                  (item.victory === "points" ? " pts" : " vidas")}{" "}
              · Aciertos {p.correct} · Errores {p.mistakes} · Explosiones{" "}
              {p.blasts}
            </p>
          ))}
        </section>
      ))}
    </details>
  );
}
export function Setup({
  initial,
  history,
  onStart,
  onHome,
}: {
  initial: Settings;
  history: Result[];
  onStart: (g: Game) => void;
  onHome: () => void;
}) {
  const [, update] = useReducer((n) => n + 1, 0);
  useEffect(() => watchRoster(update), []);
  const view = getRoster();
  const shared = getCategories();
  const [s, set] = useState(initial);
  const patch = (v: Partial<Settings>) => set({ ...s, ...v });
  const names = view.names.map((n) => n.trim());
  const sides = s.teams
    ? view.teams.map((t, i) => ({
        name: t.displayName,
        members: names.filter((_, j) => view.assignments[j] === i),
      }))
    : names.map((name) => ({ name, members: [name] }));
  const valid = (list: string[]) =>
    list.length >= 2 &&
    list.every(Boolean) &&
    new Set(list.map(normalizeWord)).size === list.length;
  const error = !valid(names)
    ? "Se necesitan al menos dos jugadores con nombres diferentes."
    : !valid(sides.map((t) => t.name)) || sides.some((t) => !t.members.length)
      ? "Usa nombres de equipo diferentes y asigna al menos un jugador a cada equipo."
      : "";
  const categories = catalog(s, shared)
    .filter((c) => c.mode === "category")
    .map((c) => c.text);
  const rules = {
    ...s,
    category: categories.includes(s.category) ? s.category : "",
    ...(s.mode !== "mixed" && !s.enabled.length ? { enabled: modes } : {}),
    ...(s.preset !== "custom" ? { min: 20, max: 60 } : {}),
    ...(s.victory !== "survival" ? { lives: 3 } : {}),
    ...(s.victory !== "points" ? { rounds: 5, penalty: 1 } : {}),
  };
  function choice(
    key:
      "timerStyle" | "mode" | "victory" | "preset" | "difficulty" | "category",
    title: string,
    options: Record<string, string>,
  ) {
    return (
      <label>
        {title}
        <select
          value={rules[key]}
          onChange={(e) =>
            patch({
              [key]: e.target.value,
              ...(key === "difficulty" ? { category: "" } : {}),
            })
          }
        >
          {Object.entries(options).map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </label>
    );
  }
  function number(
    key: "min" | "max" | "lives" | "rounds" | "penalty",
    title: string,
    max: number,
  ) {
    return (
      <label>
        {title}
        <input
          type="number"
          min={key === "penalty" ? 0 : 1}
          max={max}
          value={Number.isNaN(s[key]) ? "" : s[key]}
          onChange={(e) => patch({ [key]: e.target.valueAsNumber })}
        />
      </label>
    );
  }
  function toggle(
    key:
      | "sound"
      | "vibration"
      | "autoSkip"
      | "hold"
      | "reverse"
      | "randomStart"
      | "errors"
      | "tiebreak",
    title: string,
  ) {
    return (
      <label className={styles.check}>
        <input
          type="checkbox"
          checked={s[key]}
          onChange={() => patch({ [key]: !s[key] })}
        />
        {title}
      </label>
    );
  }
  return (
    <>
      <button className="home-link" onClick={onHome}>
        ‹ Menú de juegos
      </button>
      <header className={styles.title}>
        <img src={gameLogos.bomb} alt="" />
        <h1>Bomba de palabras</h1>
      </header>
      <GameGuide guide={guide} />
      <div className={styles.setup}>
        <div>
          <h2>Participación</h2>
          <div className="panel">
            <label>
              Forma de juego
              <select
                value={s.teams ? "teams" : "individual"}
                onChange={(e) => patch({ teams: e.target.value === "teams" })}
              >
                <option value="individual">Individual</option>
                <option value="teams">Equipos</option>
              </select>
            </label>
            {s.teams && (
              <TeamSetup
                view={view}
                instructions="Alternen equipos en cada pase. Los integrantes rotan y comparten el marcador."
              />
            )}
          </div>
          <PlayerRoster
            view={view}
            error={error}
            teamLabel={
              s.teams
                ? (i) => (
                    <label className="player-team-label">
                      Equipo
                      <select
                        aria-label={"Equipo del jugador " + (i + 1)}
                        value={view.assignments[i]}
                        onChange={(e) =>
                          view.onAssign(i, Number(e.target.value))
                        }
                      >
                        {view.teams.map((t, j) => (
                          <option key={j} value={j}>
                            {t.displayName}
                          </option>
                        ))}
                      </select>
                    </label>
                  )
                : undefined
            }
          />
        </div>
        <div>
          <h2>Reglas de la partida</h2>
          <div className={"panel " + styles.fields}>
            {choice("victory", "Victoria", {
              survival: "Supervivencia",
              points: "Por puntos",
              free: "Modo libre",
            })}
            {s.victory === "survival" && number("lives", "Vidas (1–10)", 10)}
            {s.victory === "points" && (
              <>
                {number("rounds", "Rondas (1–99)", 99)}
                {number("penalty", "Restar por explosión (0–10)", 10)}
                {toggle("tiebreak", "Desempate automático")}
              </>
            )}
            {choice("mode", "Modalidad", { ...labels, mixed: "Mixto" })}
            {s.mode === "mixed" && (
              <details>
                <summary>Modalidades habilitadas ({s.enabled.length})</summary>
                {modes.map((m) => (
                  <label className={styles.check} key={m}>
                    <input
                      type="checkbox"
                      checked={s.enabled.includes(m)}
                      onChange={(e) =>
                        patch({
                          enabled: e.target.checked
                            ? [...s.enabled, m]
                            : s.enabled.filter((x) => x !== m),
                        })
                      }
                    />
                    {labels[m]}
                  </label>
                ))}
              </details>
            )}
            {choice("difficulty", "Dificultad", {
              easy: "Fácil",
              hard: "Difícil",
              mixed: "Mixta",
            })}
            {(s.mode === "category" ||
              (s.mode === "mixed" && s.enabled.includes("category"))) &&
              choice("category", "Categoría", {
                "": "Al azar",
                ...Object.fromEntries(categories.map((c) => [c, c])),
              })}
            {choice("preset", "Duración", {
              fast: "Rápido · 10–30 s",
              normal: "Normal · 20–60 s",
              long: "Largo · 40–90 s",
              custom: "Personalizado",
            })}
            {s.preset === "custom" && (
              <div className={styles.pair}>
                {number("min", "Mínimo (s)", 599)}
                {number("max", "Máximo (s)", 600)}
              </div>
            )}
            {choice("timerStyle", "Estilo del reloj", timerStyles)}
            <span className="small">
              {
                {
                  progressive:
                    "El tic-tac se acelera y la mecha brilla. Cuando la bomba se pone roja, ¡pásala ya!",
                  hidden:
                    "Sin pistas de tiempo. Solo se oye la explosión si activas el sonido.",
                  countdown: "Muestra los segundos restantes.",
                }[s.timerStyle]
              }
            </span>
            {toggle("sound", "Sonido")}
            <details>
              <summary>Vibración y otras reglas</summary>
              {toggle("vibration", "Vibración")}
              {s.victory === "survival" &&
                toggle("autoSkip", "Saltar automáticamente a los eliminados")}
              {toggle("hold", "Conservar el desafío entre rondas")}
              {toggle("reverse", "Sortear el sentido de los turnos")}
              {toggle("randomStart", "Sortear quién empieza")}
              {s.victory !== "free" &&
                toggle("errors", "Penalizar respuestas incorrectas")}
            </details>
          </div>
        </div>
      </div>
      {(!validSettings(rules) || error) && (
        <p role="alert">
          {error ||
            "Habilita algún modo y revisa los valores enteros. El tiempo mínimo debe ser menor al máximo (1–600 s)."}
        </p>
      )}
      <button
        className={styles.primary}
        disabled={!!error || !validSettings(rules)}
        onClick={() => onStart(prepare(newGame(rules, sides, shared)))}
      >
        Empezar partida
      </button>
      <History items={history} />
    </>
  );
}
