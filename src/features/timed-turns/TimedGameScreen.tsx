import { useState } from "react";
import "../mime/actions.css";
import { GameGuide, type Guide } from "../../shared/components/GameGuide";
import {
  PlayerRoster,
  type RosterView,
} from "../../shared/components/PlayerRoster";
import { gameLogos } from "../../shared/game-logos";

export type TimedGameId = "mime" | "taboo";
export type TimedSettings = {
  style: "individual" | "teams";
  seconds: number;
  rounds: number;
  category: string;
  difficulty: "mixed" | "easy" | "hard";
  penalty: number;
  bonus: number;
  violationPenalty?: number;
};
export type TimedCard = {
  word: string;
  category: string;
  icon: string;
  forbidden?: string[];
  actors?: 1 | 2 | 3;
};
export type Answer = "correct" | "pass" | "violation";
type Score = { name: string; score: number };
type TurnResult = { word: string; result: Answer; points: number };

const copy = {
  mime: {
    name: "Mímica",
    intro: "¡Sin palabras! Actúa, adivina y gana puntos.",
    emoji: "🎭",
    instructions:
      "Solo el actor puede mirar la pantalla. ¡Los demás, prepárense para adivinar!",
    actor: "Actor",
    paused: "La palabra está oculta.",
  },
  taboo: {
    name: "Tabú",
    intro: "Describe la palabra sin mencionar los términos prohibidos.",
    emoji: "🤫",
    instructions:
      "Solo quien da pistas y quien supervisa pueden mirar la pantalla. ¡Los demás, prepárense para adivinar!",
    actor: "Da pistas",
    paused: "La tarjeta está oculta.",
  },
} as const;

export type TimedSetup = {
  roster: RosterView;
  settings: TimedSettings;
  guide: Guide;
  categories: { name: string; label: string }[];
  onSettings: (patch: Partial<TimedSettings>) => void;
  onStart: () => { field: "players" | "deck"; message: string } | null;
  onHome: () => void;
};

function NumberField({
  id,
  value,
  options,
  label,
  disabled,
  onChange,
}: {
  id: string;
  value: number;
  options: number[];
  label: (value: number) => string;
  disabled?: boolean;
  onChange: (value: number) => void;
}) {
  return (
    <select
      id={id}
      value={value}
      disabled={disabled}
      onChange={(event) => onChange(Number(event.target.value))}
    >
      {options.map((option) => (
        <option key={option} value={option}>
          {label(option)}
        </option>
      ))}
    </select>
  );
}

export function TimedSetupScreen({
  id,
  view,
}: {
  id: TimedGameId;
  view: TimedSetup;
}) {
  const [error, setError] = useState<ReturnType<TimedSetup["onStart"]>>(null);
  const { settings: s, onSettings: update } = view;
  const teams = s.style === "teams",
    taboo = id === "taboo";
  const text = copy[id];
  const penaltyLabel = (n: number) => (n ? `−${n} puntos` : "Sin penalización");
  const modeAttribute = `data-${id}-style`;
  return (
    <>
      <div className="top">
        <div className="brand app-brand">
          Sánchez <span>Family Games</span>
        </div>
        <button className="home-link" id="home-menu" onClick={view.onHome}>
          Menú de juegos
        </button>
      </div>
      <section className={`hero ${id}-hero who-hero`}>
        <h1 className="visually-hidden">{text.name}</h1>
        <img
          className="who-hero-logo"
          src={gameLogos[id]}
          alt=""
          width={1254}
          height={1254}
        />
        <p>{text.intro}</p>
      </section>
      <GameGuide guide={view.guide} />
      <h2>Forma de jugar</h2>
      <div className="mode-grid">
        <button
          className="choice"
          {...{ [modeAttribute]: "individual" }}
          aria-pressed={!teams}
          onClick={() => {
            setError(null);
            update({ style: "individual" });
          }}
        >
          <span className="emoji">👤</span>
          <strong>Individual</strong>
          <span className="small">
            {taboo
              ? "Cada persona suma sus puntos."
              : "Cada actor suma sus puntos."}
          </span>
        </button>
        <button
          className="choice"
          {...{ [modeAttribute]: "teams" }}
          aria-pressed={teams}
          onClick={() => {
            setError(null);
            update({ style: "teams" });
          }}
        >
          <span className="emoji">👥</span>
          <strong>Dos equipos</strong>
          <span className="small">Los compañeros adivinan.</span>
        </button>
      </div>
      <PlayerRoster
        view={view.roster}
        error={error?.field === "players" ? error.message : ""}
        teamLabel={(index) =>
          teams ? (
            <span className={`${id}-team-tag`}>Equipo {(index % 2) + 1}</span>
          ) : null
        }
        teamInstructions={
          teams
            ? "Se reparten alternadamente entre Equipo 1 y Equipo 2. Agrega al menos 4 jugadores, dos por equipo."
            : undefined
        }
      />
      <h2>Configuración</h2>
      <div className="panel imp-settings">
        <label>
          Categoría
          <select
            id={`${id}-category`}
            value={s.category}
            onChange={(event) => update({ category: event.target.value })}
          >
            <option value="">Todas las categorías</option>
            {view.categories.map(({ name, label }) => (
              <option key={name} value={name}>
                {label}
              </option>
            ))}
          </select>
        </label>
        {taboo && (
          <p className="small">
            120 tarjetas originales · 10 categorías. Las palabras personalizadas
            de otros juegos no tienen términos prohibidos asignados.
          </p>
        )}
        <label>
          Dificultad
          <select
            id={`${id}-difficulty`}
            value={s.difficulty}
            onChange={(event) =>
              update({
                difficulty: event.target.value as TimedSettings["difficulty"],
              })
            }
          >
            <option value="mixed">
              {taboo ? "Mixta (3 o 5 prohibidas)" : "Mixta"}
            </option>
            <option value="easy">
              {taboo ? "Fácil (3 prohibidas)" : "Fácil"}
            </option>
            <option value="hard">
              {taboo ? "Difícil (5 prohibidas)" : "Difícil"}
            </option>
          </select>
        </label>
        <label>
          Tiempo por turno
          <NumberField
            id={`${id}-seconds`}
            value={s.seconds}
            options={[0, 30, 45, 60, 90, 120]}
            label={(n) => (n ? `${n} segundos` : "Sin límite")}
            onChange={(seconds) => update({ seconds })}
          />
        </label>
        <label>
          Rondas por {teams ? "equipo" : "jugador"}
          <NumberField
            id={`${id}-rounds`}
            value={s.rounds}
            options={[1, 2, 3, 5, 10]}
            label={String}
            onChange={(rounds) => update({ rounds })}
          />
        </label>
        <label>
          Penalización al pasar
          <NumberField
            id={`${id}-penalty`}
            value={s.penalty}
            options={[0, 1, 2, 3]}
            label={penaltyLabel}
            onChange={(penalty) => update({ penalty })}
          />
        </label>
        {taboo && (
          <label>
            Penalización por infracción
            <NumberField
              id="taboo-violationPenalty"
              value={s.violationPenalty ?? 1}
              options={[0, 1, 2, 3]}
              label={penaltyLabel}
              onChange={(violationPenalty) => update({ violationPenalty })}
            />
          </label>
        )}
        <label>
          Tiempo extra por acierto
          <NumberField
            id={`${id}-bonus`}
            value={s.bonus}
            options={[0, 5, 10, 15]}
            disabled={s.seconds === 0}
            label={(n) => (n ? `+${n} segundos` : "Sin tiempo extra")}
            onChange={(bonus) => update({ bonus })}
          />
        </label>
      </div>
      <div className="notice" id={`${id}-error`} role="alert">
        {error?.field === "deck" ? error.message : ""}
      </div>
      <div className="sticky">
        <button
          className={`primary ${id}-primary`}
          id={`${id}-start`}
          onClick={() => setError(view.onStart())}
        >
          Empezar {text.name}
        </button>
      </div>
    </>
  );
}

export type TimedView =
  | {
      phase: "ready";
      round: number;
      rounds: number;
      actor: string;
      team: string | null;
      scores: Score[];
      begin: () => void;
    }
  | {
      phase: "playing" | "paused";
      round: number;
      rounds: number;
      actor: string;
      team: string | null;
      score: number;
      seconds: number | null;
      card: TimedCard | null;
      pause: () => void;
      answer: (result: Answer) => void;
      finish: () => void;
    }
  | {
      phase: "summary";
      actor: string;
      results: TurnResult[];
      scores: Score[];
      lastTurn: boolean;
      next: () => void;
    }
  | {
      phase: "finished";
      winners: Score[];
      scores: Score[];
      again: () => void;
      setup: () => void;
      home: () => void;
    };

function Scores({ scores }: { scores: Score[] }) {
  return (
    <div className="panel alive-list">
      {scores.map(({ name, score }) => (
        <div key={name} className="alive-row">
          <span>{name}</span>
          <strong>{score} pts</strong>
        </div>
      ))}
    </div>
  );
}

const resultLabels = {
  correct: "Acierto",
  pass: "Pasada",
  violation: "Infracción",
} as const;

export function TimedGameScreen({
  id,
  view,
  quit,
}: {
  id: TimedGameId;
  view: TimedView;
  quit: () => void;
}) {
  const taboo = id === "taboo",
    text = copy[id];
  const primary = `primary ${id}-primary`,
    stage = `stage ${id}-stage`;
  const exit = (
    <button className="exit" id={`${id}-quit`} onClick={quit}>
      Terminar partida
    </button>
  );
  if (view.phase === "ready")
    return (
      <section className={stage}>
        <div className="tag">
          Ronda {view.round} de {view.rounds}
        </div>
        <div className="bigemoji">{text.emoji}</div>
        <h1>Turno de {view.actor}</h1>
        <p>
          {view.team && `${view.team} · `}
          {text.instructions}
        </p>
        <Scores scores={view.scores} />
        <button className={primary} id={`${id}-go`} onClick={view.begin}>
          Iniciar turno
        </button>
        {exit}
      </section>
    );
  if (view.phase === "playing" || view.phase === "paused") {
    const card = view.card;
    return (
      <section className={`game-area ${id}-play`}>
        <div className="game-head">
          <div>
            <div className="small">
              Ronda {view.round} de {view.rounds}
            </div>
            <h3>{view.actor}</h3>
            <div className="small">{view.team ?? text.actor}</div>
          </div>
          <div className="timer" id={`${id}-timer`}>
            {view.seconds === null ? "∞" : `${view.seconds} s`}
          </div>
          <div className="tag">★ {view.score} pts</div>
        </div>
        <div
          className={`game-card ${id}-word-card${card?.actors ? " mime-action-card" : ""}`}
        >
          <div className="category">
            {card ? `${card.icon} ${card.category}` : "Temporizador detenido"}
          </div>
          <div className="word">{card?.word ?? "En pausa"}</div>
          {!card ? (
            <div className="small">{text.paused}</div>
          ) : taboo ? (
            <div className="taboo-forbidden">
              <strong>NO PUEDES DECIR</strong>
              <div className="taboo-terms">
                {card.forbidden?.map((term) => (
                  <span key={term}>{term}</span>
                ))}
              </div>
            </div>
          ) : card.actors ? (
            <div className="mime-actors">
              <strong className="tag" data-testid="mime-actor-count">
                {card.actors === 1
                  ? "👤 1 persona"
                  : `👥 ${card.actors} personas`}
              </strong>
              <div className="small">
                {card.actors === 1
                  ? "Actúa tú solo · ¡sin hablar!"
                  : `Invita a ${card.actors - 1} ${card.actors === 2 ? "persona más" : "personas más"}${view.team ? " de tu equipo" : ""}. Solo los actores pueden ver la acción. ¡Sin hablar!`}
              </div>
            </div>
          ) : (
            <div className="small">Solo para el actor · ¡sin hablar!</div>
          )}
        </div>
        {view.phase === "paused" ? (
          <button className={primary} id={`${id}-pause`} onClick={view.pause}>
            Reanudar
          </button>
        ) : (
          <>
            <div className="actions">
              <button
                className="secondary"
                id={`${id}-pass`}
                onClick={() => view.answer("pass")}
              >
                Pasar ↓
              </button>
              <button
                className={primary}
                id={`${id}-correct`}
                onClick={() => view.answer("correct")}
              >
                ¡Acierto! ↑
              </button>
            </div>
            {taboo && (
              <button
                className="taboo-violation"
                id="taboo-violation"
                onClick={() => view.answer("violation")}
              >
                Infracción · palabra prohibida (X)
              </button>
            )}
            <button
              className="secondary"
              id={`${id}-pause`}
              onClick={view.pause}
            >
              Pausar
            </button>
          </>
        )}
        <button
          className="secondary"
          id={`${id}-end-turn`}
          onClick={view.finish}
        >
          Finalizar turno
        </button>
        {exit}
      </section>
    );
  }
  if (view.phase === "summary") {
    const count = (result: Answer) =>
      view.results.filter((item) => item.result === result).length;
    return (
      <section className={stage}>
        <div className="bigemoji">🎉</div>
        <h1>¡Turno terminado!</h1>
        <p>
          {view.actor} · {count("correct")} aciertos · {count("pass")} pasadas
          {taboo && ` · ${count("violation")} infracciones`}
        </p>
        <div className="panel alive-list">
          {view.results.length ? (
            view.results.map((item, index) => (
              <div key={index} className="alive-row">
                <span>
                  {item.word}
                  {taboo && (
                    <>
                      {" "}
                      <small>· {resultLabels[item.result]}</small>
                    </>
                  )}
                </span>
                <strong>
                  {item.result === "correct" ? "+1" : item.points} pts
                </strong>
              </div>
            ))
          ) : (
            <p>No se marcaron palabras en este turno.</p>
          )}
        </div>
        <Scores scores={view.scores} />
        <button className={primary} id={`${id}-next`} onClick={view.next}>
          {view.lastTurn ? "Ver resultado final" : "Siguiente turno"}
        </button>
        {exit}
      </section>
    );
  }
  if (view.phase !== "finished") return null;
  return (
    <section className={stage}>
      <div className="bigemoji">🏆</div>
      <h1>{view.winners.length > 1 ? "¡Empate!" : "¡Tenemos ganador!"}</h1>
      <p>
        {view.winners.map((winner) => winner.name).join(" y ")} ·{" "}
        {view.scores[0].score} pts
      </p>
      <Scores scores={view.scores} />
      <button className={primary} id={`${id}-again`} onClick={view.again}>
        Jugar otra vez
      </button>
      <button className="secondary" id={`${id}-setup`} onClick={view.setup}>
        Cambiar configuración
      </button>
      <button className="exit" id="home-menu" onClick={view.home}>
        Menú de juegos
      </button>
    </section>
  );
}
