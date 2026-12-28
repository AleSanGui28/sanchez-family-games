import { useState, type ReactNode } from "react";
import { GameGuide, type Guide } from "../../../shared/components/GameGuide";
import {
  PlayerRoster,
  type RosterView,
} from "../../../shared/components/PlayerRoster";
import { gameLogos } from "../../../shared/game-logos";
import { maxImpostors, type Winner } from "../domain/ballot";

export type ImpostorSettings = {
  count: number;
  category: string;
  seconds: number;
  hint: boolean;
};
export type ImpostorSetup = {
  settings: ImpostorSettings;
  guide: Guide;
  roster: RosterView;
  categories: { name: string; icon: string }[];
  onSettings: (patch: Partial<ImpostorSettings>) => void;
  onStart: () => string;
  onHome: () => void;
};

export function ImpostorSetupScreen({ view }: { view: ImpostorSetup }) {
  const [error, setError] = useState("");
  const { settings, onSettings } = view;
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
      <section className="hero imp-hero who-hero">
        <h1 className="visually-hidden">Impostor</h1>
        <img
          className="who-hero-logo"
          src={gameLogos.impostor}
          alt=""
          width={1254}
          height={1254}
        />
        <p>Da pistas sin revelar la palabra. Descubre quién finge conocerla.</p>
      </section>
      <GameGuide guide={view.guide} variant="impostor" />
      <PlayerRoster
        view={view.roster}
        error={
          view.roster.names.length < 3
            ? "Se necesitan al menos 3 jugadores."
            : error
        }
      />
      <h2>Configuración</h2>
      <div className="imp-settings panel">
        <label>
          Número de impostores
          <select
            id="imp-count"
            value={settings.count}
            onChange={(event) =>
              onSettings({ count: Number(event.target.value) })
            }
          >
            {Array.from(
              { length: maxImpostors(view.roster.names.length) },
              (_, index) => index + 1,
            ).map((count) => (
              <option key={count} value={count}>
                {count} impostor{count > 1 ? "es" : ""}
              </option>
            ))}
          </select>
        </label>
        <label>
          Categoría de la palabra
          <select
            id="imp-category"
            value={settings.category}
            onChange={(event) => onSettings({ category: event.target.value })}
          >
            <option value="">Todas las categorías</option>
            {view.categories.map(({ name, icon }) => (
              <option key={name} value={name}>
                {icon} {name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Tiempo de discusión
          <select
            id="imp-seconds"
            value={settings.seconds}
            onChange={(event) =>
              onSettings({ seconds: Number(event.target.value) })
            }
          >
            {[0, 30, 60, 90, 120, 180].map((seconds) => (
              <option key={seconds} value={seconds}>
                {seconds ? `${seconds} segundos` : "Sin límite"}
              </option>
            ))}
          </select>
        </label>
        <label className="rule-switch imp-hint">
          <span>
            Mostrar categoría al impostor
            <small>Sirve como pista, pero no revela la palabra.</small>
          </span>
          <input
            id="imp-hint"
            type="checkbox"
            checked={settings.hint}
            onChange={(event) => onSettings({ hint: event.target.checked })}
          />
        </label>
      </div>
      <div className="sticky">
        <button
          className="primary imp-primary"
          id="start-imp"
          onClick={() => {
            const message = view.onStart();
            setError(message);
            if (message)
              document
                .getElementById("players-heading")
                ?.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
        >
          Empezar Impostor
        </button>
      </div>
    </>
  );
}

type Card = { word: string; icon: string; category: string };
type Tally = { index: number; name: string; count: number }[];
type VisiblePlayer = { name: string; index: number; alive: boolean };

export type ImpostorView =
  | { phase: "role-pass"; name: string; progress: string; reveal: () => void }
  | { phase: "role-reveal"; role: "impostor"; hint?: string; next: () => void }
  | { phase: "role-reveal"; role: "civil"; card: Card; next: () => void }
  | {
      phase: "discussion";
      round: number;
      speaker: VisiblePlayer;
      players: VisiblePlayer[];
      seconds: number | null;
      paused: boolean;
      vote: () => void;
      pause: () => void;
    }
  | { phase: "vote-pass"; name: string; progress: string; open: () => void }
  | {
      phase: "ballot";
      name: string;
      options: { id: number; name: string; initials: string }[];
      selected: number | null;
      select: (id: number) => void;
      confirm: () => void;
    }
  | { phase: "tie"; tally: Tally; vote: () => void; discuss: () => void }
  | {
      phase: "elimination";
      tally: Tally;
      name: string;
      impostor: boolean;
      impostors: number;
      civilians: number;
      winner: Winner | null;
      next: () => void;
    }
  | {
      phase: "finished";
      winner: Winner;
      card: Card;
      roles: { name: string; impostor: boolean }[];
      again: () => void;
      setup: () => void;
      home: () => void;
    };

function Stage({
  title,
  quit,
  children,
}: {
  title?: string;
  quit: () => void;
  children: ReactNode;
}) {
  return (
    <section className="stage imp-stage">
      {title && (
        <div className="imp-stage-header">
          <span className="tag imp-tag">{`Impostor · ${title}`}</span>
          <button className="exit" id="imp-quit" onClick={quit}>
            Salir
          </button>
        </div>
      )}
      {children}
    </section>
  );
}

function TallyList({ tally }: { tally: Tally }) {
  return (
    <div className="panel alive-list">
      {tally.map(({ index, name, count }) => (
        <div className="alive-row" key={index}>
          <span>{name}</span>
          <strong>
            {count} voto{count === 1 ? "" : "s"}
          </strong>
        </div>
      ))}
    </div>
  );
}

export function ImpostorScreen({
  view,
  quit,
}: {
  view: ImpostorView;
  quit: () => void;
}) {
  switch (view.phase) {
    case "role-pass":
      return (
        <Stage title="Reparto de roles" quit={quit}>
          <div className="role-progress">{view.progress}</div>
          <div className="bigemoji">🔒</div>
          <h1>{view.name}</h1>
          <p>
            Entrega el celular a esta persona. Los demás deben mirar hacia otro
            lado.
          </p>
          <button
            className="primary imp-primary"
            id="reveal-role"
            onClick={view.reveal}
          >
            Ver mi rol
          </button>
        </Stage>
      );
    case "role-reveal":
      return (
        <Stage title="Solo tú puedes mirar" quit={quit}>
          <div className={`role-card role-${view.role}`}>
            {view.role === "impostor" ? (
              <>
                <div className="bigemoji">🕵️</div>
                <h1>¡Eres impostor!</h1>
                <p>
                  Finge conocer la palabra. Escucha las pistas y evita que te
                  descubran.
                </p>
                {view.hint && (
                  <div className="role-clue">Categoría: {view.hint}</div>
                )}
              </>
            ) : (
              <>
                <div className="bigemoji">🤫</div>
                <h1>Tu palabra es…</h1>
                <div className="secret-word">{view.card.word}</div>
                <div className="role-clue">
                  {view.card.icon} {view.card.category}
                </div>
                <p>Da una pista sin decir la palabra ni revelar tu rol.</p>
              </>
            )}
          </div>
          <button
            className="primary imp-primary"
            id="hide-role"
            onClick={view.next}
          >
            Ocultar y pasar celular
          </button>
        </Stage>
      );
    case "discussion":
      return (
        <Stage title={`Discusión · ronda ${view.round}`} quit={quit}>
          <div className="bigemoji">💬</div>
          <h1>¡Den sus pistas!</h1>
          <p>
            Empieza {view.speaker.name}. Cada persona da una pista. No digan la
            palabra secreta.
          </p>
          <div className="discussion-clock" id="discussion-clock">
            {view.seconds ?? "∞"}
          </div>
          <div className="small" id="discussion-status">
            {view.paused
              ? "En pausa"
              : view.seconds === null
                ? "Sin límite de tiempo"
                : view.seconds === 0
                  ? "¡Tiempo! Es momento de votar."
                  : "Segundos de discusión"}
          </div>
          <div className="panel alive-list">
            {view.players.map((player) => (
              <div
                key={player.index}
                className={`alive-row ${player.alive ? "" : "eliminated"}`}
              >
                <span>{player.name}</span>
                <span className="small">
                  {player.alive
                    ? player.index === view.speaker.index
                      ? "Empieza"
                      : "En juego"
                    : "Expulsado"}
                </span>
              </div>
            ))}
          </div>
          <button
            className="primary imp-primary"
            id="start-vote"
            onClick={view.vote}
          >
            Comenzar votación
          </button>
          {view.seconds !== null && (
            <button
              className="secondary"
              id="pause-discussion"
              hidden={view.seconds === 0}
              onClick={view.pause}
            >
              {view.paused ? "Reanudar" : "Pausar tiempo"}
            </button>
          )}
        </Stage>
      );
    case "vote-pass":
      return (
        <Stage title="Voto secreto" quit={quit}>
          <div className="role-progress">Voto {view.progress}</div>
          <div className="bigemoji">🗳️</div>
          <h1>{view.name}</h1>
          <p>
            Solo tú puedes mirar la pantalla. Elige a quien creas que es
            impostor.
          </p>
          <button
            className="primary imp-primary"
            id="open-ballot"
            onClick={view.open}
          >
            Votar
          </button>
        </Stage>
      );
    case "ballot":
      return (
        <Stage title={`Voto de ${view.name}`} quit={quit}>
          <h1>
            ¿Quién es
            <br />
            el impostor?
          </h1>
          <p>Tu voto es privado.</p>
          <div className="ballot-list">
            {view.options.map(({ id, name, initials }) => (
              <button
                type="button"
                className="choice ballot-choice"
                key={id}
                data-vote={id}
                aria-pressed={view.selected === id}
                onClick={() => view.select(id)}
              >
                <span className="profile-avatar">{initials}</span>
                <strong>{name}</strong>
              </button>
            ))}
          </div>
          <button
            className="primary imp-primary"
            id="confirm-vote"
            disabled={view.selected === null}
            onClick={view.confirm}
          >
            Confirmar voto
          </button>
        </Stage>
      );
    case "tie":
      return (
        <Stage title="Resultado de la votación" quit={quit}>
          <div className="bigemoji">⚖️</div>
          <h1>¡Empate!</h1>
          <p>
            No se expulsa a nadie. Vuelvan a votar entre las personas empatadas.
          </p>
          <TallyList tally={view.tally} />
          <button
            className="primary imp-primary"
            id="vote-again"
            onClick={view.vote}
          >
            Desempatar votación
          </button>
          <button
            className="secondary"
            id="discuss-again"
            onClick={view.discuss}
          >
            Volver a discutir
          </button>
        </Stage>
      );
    case "elimination":
      return (
        <Stage title="Resultado de la votación" quit={quit}>
          <div className="bigemoji">{view.impostor ? "🕵️" : "😬"}</div>
          <h1>{view.name}</h1>
          <div
            className={`verdict ${view.impostor ? "correct-verdict" : "wrong-verdict"}`}
          >
            {view.impostor ? "¡Era impostor!" : "No era el impostor."}
          </div>
          <TallyList tally={view.tally} />
          <p>
            Quedan {view.impostors} impostor{view.impostors === 1 ? "" : "es"} y{" "}
            {view.civilians} jugadores.
          </p>
          <button
            className="primary imp-primary"
            id="continue-imp"
            onClick={view.next}
          >
            {view.winner ? "Ver resultado final" : "Siguiente ronda"}
          </button>
        </Stage>
      );
    case "finished":
      return (
        <Stage quit={quit}>
          <div className="bigemoji">🏆</div>
          <h1>
            {view.winner === "civil"
              ? "¡Gana el grupo!"
              : "¡Ganan los impostores!"}
          </h1>
          <p>La palabra secreta era</p>
          <div className="final-word">{view.card.word}</div>
          <div className="small">
            {view.card.icon} {view.card.category}
          </div>
          <div className="panel alive-list">
            {view.roles.map((player) => (
              <div className="alive-row" key={player.name}>
                <span>{player.name}</span>
                <strong
                  className={player.impostor ? "impostor-label" : "civil-label"}
                >
                  {player.impostor ? "Impostor" : "Grupo"}
                </strong>
              </div>
            ))}
          </div>
          <button
            className="primary imp-primary"
            id="again-imp"
            onClick={view.again}
          >
            Jugar otra vez
          </button>
          <button className="secondary" id="setup-imp" onClick={view.setup}>
            Cambiar configuración
          </button>
          <button className="exit" id="home-menu" onClick={view.home}>
            Menú de juegos
          </button>
        </Stage>
      );
  }
}
