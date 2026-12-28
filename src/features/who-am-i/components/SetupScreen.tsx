import { useRef, useState } from "react";
import { GameGuide, type Guide } from "../../../shared/components/GameGuide";
import { SavedProfiles } from "../../../shared/components/SavedProfiles";
import { gameLogos } from "../../../shared/game-logos";

type Mode = "classic" | "forehead";
type WordSource = "random" | "custom";
type Competition = "individual" | "teams";
type Difficulty = "mixed" | "easy" | "hard";

export type SetupSettings = {
  mode: Mode;
  wordSource: WordSource;
  competition: Competition;
  difficulty: Difficulty;
  duration: number;
  rounds: number;
  timeLimited: boolean;
  attemptLimit: number;
  bonusSeconds: number;
  passPenalty: number;
  recoverEnabled: boolean;
  tieEnabled: boolean;
  winTarget: number;
};

type SetupError = { section: "players" | "categories"; message: string };

export type SetupView = {
  settings: SetupSettings;
  guide: Guide;
  categories: {
    name: string;
    icon: string;
    count: number;
    selected: boolean;
  }[];
  names: string[];
  teams: { name: string; displayName: string; color: string }[];
  assignments: number[];
  profiles: { id: string; name: string; initials: string }[];
  profileNotice: string;
  editingProfileId: string | null;
  sharedProfiles: boolean;
  onSettings: (patch: Partial<SetupSettings>) => void;
  onCategory: (name: string) => void;
  onCategories: (selected: boolean) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
  onName: (index: number, name: string) => void;
  onTeamCount: (count: number) => void;
  onTeamName: (index: number, name: string) => void;
  onAssign: (index: number, team: number) => void;
  onBalance: () => void;
  onSaveProfile: (index: number) => void;
  onUseProfile: (id: string) => void;
  onEditProfile: (id: string | null) => void;
  onRenameProfile: (id: string, name: string) => void;
  onRemoveProfile: (id: string) => void;
  onStart: () => SetupError | null;
  onHome: () => void;
};

function Choice({
  icon,
  title,
  subtitle,
  selected,
  onClick,
  ...data
}: {
  icon: string;
  title: string;
  subtitle: string;
  selected: boolean;
  onClick: () => void;
  "data-mode"?: Mode;
  "data-word-source"?: WordSource;
  "data-competition"?: Competition;
}) {
  return (
    <button
      type="button"
      className="choice"
      aria-pressed={selected}
      onClick={onClick}
      {...data}
    >
      <span className="emoji">{icon}</span>
      <strong>{title}</strong>
      <span className="small">{subtitle}</span>
    </button>
  );
}

function NumberSelect({
  id,
  value,
  options,
  label,
  onChange,
}: {
  id?: string;
  value: number;
  options: readonly number[];
  label: (n: number) => string;
  onChange: (n: number) => void;
}) {
  return (
    <select
      id={id}
      value={value}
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

function TeamSetup({ view }: { view: SetupView }) {
  return (
    <section className="team-config">
      <div className="team-config-header">
        <h3>Equipos</h3>
        <button
          className="profile-link"
          type="button"
          id="balance-teams"
          onClick={view.onBalance}
        >
          Repartir automáticamente
        </button>
      </div>
      <label className="team-count-label">
        Cantidad de equipos
        <NumberSelect
          id="team-count"
          value={view.teams.length}
          options={[2, 3, 4]}
          label={(n) => `${n} equipos`}
          onChange={view.onTeamCount}
        />
      </label>
      <div className="team-name-grid">
        {view.teams.map((team, index) => (
          <label className="team-name-field" key={index}>
            <span className="team-dot" style={{ background: team.color }} />
            <input
              type="text"
              aria-label={`Nombre del equipo ${index + 1}`}
              maxLength={24}
              value={team.name}
              data-team-name={index}
              onChange={(event) => view.onTeamName(index, event.target.value)}
            />
          </label>
        ))}
      </div>
      <p className="small">
        Cada equipo tiene un turno por ronda. La persona que adivina va rotando
        entre sus integrantes.
      </p>
    </section>
  );
}

function RuleSettings({ view, custom }: { view: SetupView; custom: boolean }) {
  const { settings: s, onSettings: update } = view;
  return (
    <>
      <h2>Reglas</h2>
      <div className="panel settings">
        <label id="duration-label" hidden={!s.timeLimited}>
          Tiempo por turno
          <NumberSelect
            id="duration"
            value={s.duration}
            options={[30, 45, 60, 90, 120]}
            label={(n) => `${n} segundos`}
            onChange={(duration) => update({ duration })}
          />
        </label>
        <label id="rounds-label" hidden={s.winTarget > 0}>
          Rondas por {s.competition === "teams" ? "equipo" : "jugador"}
          <NumberSelect
            id="rounds"
            value={s.rounds}
            options={[1, 2, 3, 5, 10]}
            label={String}
            onChange={(rounds) => update({ rounds })}
          />
        </label>
        <label id="difficulty-label" hidden={custom}>
          Dificultad
          <select
            id="difficulty"
            value={s.difficulty}
            onChange={(event) =>
              update({ difficulty: event.target.value as Difficulty })
            }
          >
            <option value="mixed">Mixta</option>
            <option value="easy">Fácil</option>
            <option value="hard">Difícil</option>
          </select>
        </label>
      </div>
      <h2>Reglas adicionales</h2>
      <div className="advanced-rules">
        <div className="rule-card">
          <label className="rule-switch">
            <span>
              Tiempo limitado <small>Desactívalo para jugar sin reloj.</small>
            </span>
            <input
              id="time-limited"
              type="checkbox"
              checked={s.timeLimited}
              onChange={(event) =>
                update({ timeLimited: event.target.checked })
              }
            />
          </label>
        </div>
        <div className="rule-card">
          <label>
            Intentos por palabra
            <NumberSelect
              id="attempt-limit"
              value={s.attemptLimit}
              options={[0, 1, 2, 3, 5]}
              label={(n) => (n === 0 ? "Sin límite" : `${n} intento(s)`)}
              onChange={(attemptLimit) => update({ attemptLimit })}
            />
          </label>
          <span className="small">
            Marca las respuestas incorrectas durante el turno.
          </span>
        </div>
        <div className="rule-card" id="bonus-rule" hidden={!s.timeLimited}>
          <label>
            Tiempo adicional por acierto
            <NumberSelect
              id="time-bonus"
              value={s.bonusSeconds}
              options={[0, 5, 10, 15, 20]}
              label={(n) => (n === 0 ? "Desactivado" : `+${n} segundos`)}
              onChange={(bonusSeconds) => update({ bonusSeconds })}
            />
          </label>
          <span className="small">
            En clásico se guarda para el siguiente turno del jugador o equipo.
          </span>
        </div>
        <div className="rule-card">
          <label>
            Penalización al pasar
            <NumberSelect
              id="pass-penalty"
              value={s.passPenalty}
              options={[0, 1, 2, 3]}
              label={(n) => (n === 0 ? "Sin penalización" : `−${n} punto(s)`)}
              onChange={(passPenalty) => update({ passPenalty })}
            />
          </label>
          <span className="small">El marcador puede quedar negativo.</span>
        </div>
        <div className="rule-card">
          <label className="rule-switch">
            <span>
              Recuperar palabra{" "}
              <small>Una segunda oportunidad por palabra pasada.</small>
            </span>
            <input
              id="recover-words"
              type="checkbox"
              checked={s.recoverEnabled}
              onChange={(event) =>
                update({ recoverEnabled: event.target.checked })
              }
            />
          </label>
        </div>
        <div className="rule-card">
          <label className="rule-switch">
            <span>
              Desempate automático{" "}
              <small>
                Rondas extra solo para quienes empaten en primer lugar.
              </small>
            </span>
            <input
              id="auto-tie"
              type="checkbox"
              checked={s.tieEnabled}
              onChange={(event) => update({ tieEnabled: event.target.checked })}
            />
          </label>
        </div>
        <div className="rule-card">
          <label>
            Victoria por puntos
            <NumberSelect
              id="win-target"
              value={s.winTarget}
              options={[0, 3, 5, 10, 15, 20, 30, 50]}
              label={(n) =>
                n === 0 ? "Por rondas" : `Primero en llegar a ${n}`
              }
              onChange={(winTarget) => update({ winTarget })}
            />
          </label>
          <span className="small">
            Con una meta de puntos, las rondas continúan hasta alcanzar la meta.
          </span>
        </div>
      </div>
    </>
  );
}

export function SetupScreen({ view }: { view: SetupView }) {
  const { settings, onSettings: update } = view;
  const custom =
    settings.mode === "classic" && settings.wordSource === "custom";
  const teams = settings.competition === "teams";
  const [error, setError] = useState<SetupError | null>(null);
  const playersHeading = useRef<HTMLHeadingElement>(null);
  const categoryGrid = useRef<HTMLDivElement>(null);

  return (
    <>
      <div className="top">
        <div className="brand app-brand">
          Sánchez <span>Family Games</span>
        </div>
        <button id="home-menu" className="home-link" onClick={view.onHome}>
          Menú de juegos
        </button>
      </div>
      <section className="hero who-hero">
        <h1 className="visually-hidden">¿Quién soy?</h1>
        <img
          className="who-hero-logo"
          src={gameLogos.who}
          alt=""
          width={1254}
          height={1254}
        />
        <p>Adivina, da pistas y reta a tus amigos.</p>
      </section>
      <GameGuide guide={view.guide} />
      <h2>Modalidad</h2>
      <div className="mode-grid">
        <Choice
          data-mode="classic"
          icon="🤔"
          title="Clásico"
          subtitle="Preguntas de sí o no."
          selected={settings.mode === "classic"}
          onClick={() => update({ mode: "classic" })}
        />
        <Choice
          data-mode="forehead"
          icon="📱"
          title="En la frente"
          subtitle="Pistas contrarreloj."
          selected={settings.mode === "forehead"}
          onClick={() => update({ mode: "forehead" })}
        />
      </div>
      <section id="word-source-section" hidden={settings.mode !== "classic"}>
        <h2>Palabras del clásico</h2>
        <div className="mode-grid">
          <Choice
            data-word-source="random"
            icon="🎲"
            title="Aleatorias"
            subtitle="El juego elige la palabra."
            selected={settings.wordSource === "random"}
            onClick={() => update({ wordSource: "random" })}
          />
          <Choice
            data-word-source="custom"
            icon="✍️"
            title="Personalizadas"
            subtitle="Los demás escriben la palabra secreta."
            selected={settings.wordSource === "custom"}
            onClick={() => update({ wordSource: "custom" })}
          />
        </div>
      </section>
      <section id="category-section" hidden={custom}>
        <h2>
          Categorías{" "}
          <span className="small" id="category-count">
            · {view.categories.filter((entry) => entry.selected).length} de{" "}
            {view.categories.length}
          </span>
        </h2>
        <div className="category-tools">
          <button
            id="select-all"
            type="button"
            onClick={() => view.onCategories(true)}
          >
            Seleccionar todas
          </button>
          <button
            id="clear-all"
            type="button"
            onClick={() => view.onCategories(false)}
          >
            Limpiar
          </button>
        </div>
        <div className="notice" id="category-error" role="alert">
          {error?.section === "categories" ? error.message : ""}
        </div>
        <div className="category-grid" ref={categoryGrid}>
          {view.categories.map((entry) => (
            <button
              className="choice"
              data-category={entry.name}
              key={entry.name}
              aria-pressed={entry.selected}
              disabled={entry.count === 0}
              onClick={() => view.onCategory(entry.name)}
            >
              <span className="emoji">{entry.icon}</span>
              <span className="category-name">
                <strong>{entry.name}</strong>
                <span className="small">{entry.count} palabras</span>
              </span>
            </button>
          ))}
        </div>
      </section>
      <h2>Forma de jugar</h2>
      <div className="mode-grid">
        <Choice
          data-competition="individual"
          icon="👤"
          title="Individual"
          subtitle="Cada persona suma sus puntos."
          selected={!teams}
          onClick={() => {
            setError(null);
            update({ competition: "individual" });
          }}
        />
        <Choice
          data-competition="teams"
          icon="👥"
          title="Por equipos"
          subtitle="Los puntos se comparten con el equipo."
          selected={teams}
          onClick={() => {
            setError(null);
            update({ competition: "teams" });
          }}
        />
      </div>
      <h2 id="players-heading" ref={playersHeading}>
        Jugadores <span className="small">· {view.names.length} de 12</span>
      </h2>
      <div className="panel">
        {teams && <TeamSetup view={view} />}
        {view.names.map((name, index) => (
          <div className="player-block" key={index}>
            <div className="player-row">
              <input
                maxLength={24}
                aria-label={`Nombre del jugador ${index + 1}`}
                value={name}
                data-name={index}
                onChange={(event) => view.onName(index, event.target.value)}
              />
              <button
                className="profile-save"
                data-save-player={index}
                aria-label={`Guardar perfil del jugador ${index + 1}`}
                onClick={() => view.onSaveProfile(index)}
              >
                Guardar
              </button>
              <button
                className="remove"
                data-remove={index}
                aria-label={`Quitar de la partida: ${name || `Jugador ${index + 1}`}`}
                title="Quitar jugador de la partida"
                onClick={() => {
                  setError(null);
                  view.onRemove(index);
                }}
              >
                ✕
              </button>
            </div>
            {teams && (
              <label className="player-team-label">
                Equipo
                <select
                  data-team-assignment={index}
                  aria-label={`Equipo del jugador ${index + 1}`}
                  value={view.assignments[index]}
                  onChange={(event) =>
                    view.onAssign(index, Number(event.target.value))
                  }
                >
                  {view.teams.map((team, teamIndex) => (
                    <option key={teamIndex} value={teamIndex}>
                      {team.displayName}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
        ))}
        <button
          className="add"
          id="add"
          disabled={view.names.length >= 12}
          onClick={() => {
            setError(null);
            view.onAdd();
          }}
        >
          + Añadir jugador
        </button>
        <div className="notice" id="player-error" role="alert">
          {error?.section === "players"
            ? error.message
            : view.names.length < 2
              ? "Necesitas al menos 2 jugadores para empezar."
              : ""}
        </div>
        <SavedProfiles view={view} />
      </div>
      <RuleSettings view={view} custom={custom} />
      <div className="sticky">
        <button
          className="primary"
          id="start"
          onClick={() => {
            const failure = view.onStart();
            setError(failure);
            if (failure) {
              const target =
                failure.section === "players"
                  ? playersHeading.current
                  : categoryGrid.current;
              target?.scrollIntoView({ behavior: "smooth", block: "start" });
            }
          }}
        >
          Empezar partida
        </button>
      </div>
      <div className="notice" id="error" role="alert" />
    </>
  );
}
