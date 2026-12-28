import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { CustomWordScreen, type CustomWordView } from "./CustomWordScreen";

type Team = { name: string; color: string };
type Card = { word: string; category: string; icon: string };
type Score = {
  index: number;
  name: string;
  score: number;
  color?: string;
  members?: string[];
  tieScore: number;
  leader: boolean;
  showTie: boolean;
};
type Result = {
  word: string;
  correct: boolean;
  timeout?: boolean;
  reason?: string;
};
type Header = {
  player: string;
  round: string;
  team: Team | null;
  score: number;
  time: number | "∞";
  progress: number | null;
};
type Mode = "classic" | "forehead";

export type TurnView =
  | {
      phase: "ready";
      mode: Mode;
      custom: boolean;
      player: string;
      round: string;
      team: Team | null;
      seconds: number | null;
      onStart: () => void;
      onExit: () => void;
    }
  | CustomWordView
  | {
      phase: "reveal";
      player: string;
      card: Card;
      onStart: () => void;
      onExit: () => void;
    }
  | {
      phase: "play";
      header: Header;
      mode: Mode;
      card: Card;
      cardVersion: number;
      attempts: number | null;
      penalty: number;
      recoveryCount: number;
      motionStatus: string;
      feedback: "correct" | "pass" | null;
      onPause: () => void;
      onAnswer: (correct: boolean) => void;
      onSwipe: (correct: boolean) => void;
      onWrong: () => void;
      onRecover: () => void;
      onFinish: () => void;
      onExit: () => void;
    }
  | {
      phase: "pause";
      header: Header;
      mode: Mode;
      onResume: () => void;
      onExit: () => void;
    }
  | {
      phase: "recovery";
      time: number | "∞";
      penalty: number;
      onRecover: () => void;
      onFinish: () => void;
      onExit: () => void;
    }
  | {
      phase: "summary";
      player: string;
      team: Team | null;
      delta: number;
      target: number | null;
      results: Result[];
      penalty: number;
      scores: Score[];
      final: boolean;
      onNext: () => void;
      onExit: () => void;
    }
  | {
      phase: "finished";
      winners: Score[];
      scores: Score[];
      teams: boolean;
      tie: boolean;
      onAgain: () => void;
      onSettings: () => void;
      onHome: () => void;
    };

function TeamLabel({ team }: { team: Team | null }) {
  if (!team) return null;
  return (
    <div
      className="active-team"
      style={{ "--team-color": team.color } as CSSProperties}
    >
      <span className="team-dot" />
      {team.name}
    </div>
  );
}

function Exit({
  onExit,
  early = false,
}: {
  onExit: () => void;
  early?: boolean;
}) {
  return (
    <button id="quit" className="exit" type="button" onClick={onExit}>
      {early ? "Salir de la partida" : "Terminar partida"}
    </button>
  );
}

function ReadyScreen({
  view,
}: {
  view: Extract<TurnView, { phase: "ready" }>;
}) {
  const [starting, setStarting] = useState(false);
  const forehead = view.mode === "forehead";
  const instructions = view.custom
    ? "Entrega el celular a otra persona para que escriba la palabra que debes adivinar. No mires la pantalla."
    : "Entrega el celular a alguien para que vea la palabra en secreto. Luego haz preguntas que se respondan con sí o no.";

  return (
    <section className={forehead ? "stage forehead-ready" : "stage"}>
      <div className="tag">{view.round}</div>
      <TeamLabel team={view.team} />
      <div className="bigemoji">{forehead ? "📱" : "🤔"}</div>
      <h1>
        ¡Tu turno, <br />
        {view.player}!
      </h1>
      <p>
        {forehead ? (
          <>
            <span className="phone-instruction">
              Gira el celular a horizontal y colócalo en tu frente, con la
              pantalla mirando a los demás. Inclina la pantalla hacia el techo
              para acertar o hacia el suelo para pasar. Entre movimientos,
              vuelve a mantener la pantalla perpendicular al suelo.
            </span>
            <span className="desktop-instruction">
              La persona que adivina debe mirar hacia otro lado. Los demás ven
              la palabra en la pantalla y dan pistas. Marquen aciertos con ↑ o
              pases con ↓.
            </span>
          </>
        ) : (
          instructions
        )}
      </p>
      <p>
        {view.seconds === null
          ? "Sin límite de tiempo"
          : `Tiempo: ${view.seconds} segundos`}
      </p>
      {forehead && (
        <div className="rotate-hint">
          📱 ↻ Gira el celular a horizontal. Activa la rotación automática si
          hace falta.
        </div>
      )}
      <button
        className="primary"
        id="ready"
        disabled={starting}
        onClick={() => {
          if (forehead) setStarting(true);
          view.onStart();
        }}
      >
        {forehead
          ? "Estoy listo"
          : view.custom
            ? "Escribir palabra secreta"
            : "Mostrar palabra a los demás"}
      </button>
      <Exit onExit={view.onExit} early />
    </section>
  );
}

function TurnHeader({
  view,
  playing = false,
}: {
  view: Header;
  playing?: boolean;
}) {
  return (
    <>
      <div className="game-head">
        <div>
          <div className="small">{view.round}</div>
          <h3>{view.player}</h3>
          <TeamLabel team={view.team} />
        </div>
        <div
          id={playing ? "timer" : undefined}
          className="timer"
          style={
            playing && typeof view.time === "number" && view.time <= 10
              ? { color: "#fc8db5" }
              : undefined
          }
        >
          {view.time}
        </div>
        <div className="tag">★ {view.score} pts</div>
      </div>
      {view.progress !== null && (
        <div className="progress">
          <div
            id={playing ? "bar" : undefined}
            style={{ width: `${view.progress}%` }}
          />
        </div>
      )}
    </>
  );
}

function WordCard({ view }: { view: Extract<TurnView, { phase: "play" }> }) {
  const start = useRef<{ x: number; y: number; pointer: number } | null>(null);
  const forehead = view.mode === "forehead";
  const wordLength = view.card.word.length;
  const flash = view.feedback ? ` flash-${view.feedback}` : "";

  return (
    <div
      className={forehead ? `game-card gesture-card${flash}` : "game-card "}
      onPointerDown={
        forehead
          ? (event) => {
              start.current = {
                x: event.clientX,
                y: event.clientY,
                pointer: event.pointerId,
              };
              event.currentTarget.setPointerCapture(event.pointerId);
            }
          : undefined
      }
      onPointerCancel={() => {
        start.current = null;
      }}
      onPointerUp={
        forehead
          ? (event) => {
              const origin = start.current;
              if (!origin || origin.pointer !== event.pointerId) return;
              start.current = null;
              const distanceX = event.clientX - origin.x;
              const distanceY = event.clientY - origin.y;
              if (
                Math.abs(distanceY) > 55 &&
                Math.abs(distanceY) > Math.abs(distanceX) * 1.2
              )
                view.onSwipe(distanceY < 0);
            }
          : undefined
      }
    >
      <div className="category">
        {view.card.icon} {view.card.category}
      </div>
      {forehead ? (
        <div
          className={`word ${wordLength > 40 ? "very-long-word" : wordLength > 22 ? "long-word" : ""}`}
        >
          {view.card.word}
        </div>
      ) : (
        <>
          <div className="hidden-word">?</div>
          <div className="category">Haz preguntas de sí o no</div>
        </>
      )}
      {view.attempts !== null && (
        <div className="attempt-tag">Intentos restantes: {view.attempts}</div>
      )}
    </div>
  );
}

function PlayScreen({ view }: { view: Extract<TurnView, { phase: "play" }> }) {
  const forehead = view.mode === "forehead";
  const controls = (
    <>
      <div className="actions">
        <button
          className="danger"
          id="pass"
          onClick={() => view.onAnswer(false)}
        >
          Pasar{view.penalty ? ` (−${view.penalty})` : ""}
        </button>
        <button
          className="primary"
          id="correct"
          onClick={() => view.onAnswer(true)}
        >
          ¡Adivinó!
        </button>
      </div>
      {view.attempts !== null && (
        <button className="secondary compact" id="wrong" onClick={view.onWrong}>
          Respuesta incorrecta · {view.attempts} intento(s)
        </button>
      )}
      {forehead && view.recoveryCount > 0 && (
        <button
          className="secondary compact"
          id="recover"
          onClick={view.onRecover}
        >
          Recuperar palabra ({view.recoveryCount})
        </button>
      )}
      {forehead ? (
        <>
          <div className="tilt-guide">
            <span>
              <b>↑ Acierto</b>
            </span>
            <span>
              <b className="skip">↓ Pasar</b>
            </span>
          </div>
          <div className="motion-status" id="motion-status" role="status">
            {view.motionStatus}
          </div>
        </>
      ) : (
        <div className="small" style={{ textAlign: "center" }}>
          Quien conozca la respuesta debe marcar el resultado.
        </div>
      )}
      <div className="keyboard-guide">
        <kbd>↑</kbd> Acierto <kbd>↓</kbd> Pasar <kbd>P</kbd> Pausar
      </div>
      <Exit onExit={view.onExit} />
    </>
  );

  return (
    <section className={forehead ? "game-area forehead-play" : "game-area"}>
      <TurnHeader view={view.header} playing />
      <div className="turn-controls">
        <button
          className="pause-button"
          id="pause"
          aria-label="Pausar turno"
          onClick={view.onPause}
        >
          <span aria-hidden="true">Ⅱ</span> Pausar
        </button>
        {forehead && (
          <button
            className="pause-button"
            id="end-turn"
            onClick={view.onFinish}
          >
            Finalizar turno
          </button>
        )}
      </div>
      <WordCard key={`${view.cardVersion}:${view.card.word}`} view={view} />
      {forehead ? (
        <div className="forehead-controls">{controls}</div>
      ) : (
        controls
      )}
    </section>
  );
}

function ScoreList({ scores }: { scores: Score[] }) {
  return (
    <div className="score-list">
      {scores.map((entry) => (
        <div
          className={`score-row ${entry.leader ? "winner" : ""}`}
          key={entry.index}
        >
          <div className="score-name">
            <span>
              {entry.color && (
                <i className="team-dot" style={{ background: entry.color }} />
              )}
              {entry.name}
            </span>
            {entry.members && (
              <div className="small">{entry.members.join(" · ")}</div>
            )}
            {entry.showTie && (
              <div className="small">Desempate: {entry.tieScore} pts</div>
            )}
          </div>
          <strong>{entry.score}</strong>
        </div>
      ))}
    </div>
  );
}

function Stage({ children }: { children: ReactNode }) {
  return <section className="stage">{children}</section>;
}

export function TurnScreen({ view }: { view: TurnView }) {
  switch (view.phase) {
    case "ready":
      return <ReadyScreen view={view} />;
    case "custom-entry":
      return <CustomWordScreen view={view} />;
    case "reveal":
      return (
        <Stage>
          <div className="tag">Solo para los demás jugadores</div>
          <p>No le enseñen la pantalla a {view.player}.</p>
          <div className="game-card reveal-card">
            <div className="category">
              {view.card.icon} {view.card.category}
            </div>
            <div className="word">{view.card.word}</div>
          </div>
          <button className="primary" id="hide" onClick={view.onStart}>
            Ocultar e iniciar turno
          </button>
          <Exit onExit={view.onExit} early />
        </Stage>
      );
    case "play":
      return <PlayScreen view={view} />;
    case "pause":
      return (
        <section
          className={
            view.mode === "forehead" ? "game-area forehead-pause" : "game-area"
          }
        >
          <TurnHeader view={view.header} />
          <div className="game-card paused-card">
            <div className="pause-symbol" aria-hidden="true">
              Ⅱ
            </div>
            <div className="word">En pausa</div>
            <div className="category">
              {view.header.progress !== null
                ? "El tiempo está detenido"
                : "Turno detenido"}
            </div>
          </div>
          <button className="primary" id="resume" onClick={view.onResume}>
            ▶ Reanudar turno
          </button>
          <div className="keyboard-guide">
            <kbd>P</kbd> Reanudar
          </div>
          <Exit onExit={view.onExit} />
        </section>
      );
    case "recovery":
      return (
        <Stage>
          <div className="bigemoji">🔄</div>
          <h1>¿Otra oportunidad?</h1>
          <p>
            La palabra sigue oculta. Puedes recuperarla una vez y usar el tiempo
            restante{view.penalty ? ". La penalización se mantiene." : "."}
          </p>
          <div className="tag">
            {view.time === "∞"
              ? "Sin límite de tiempo"
              : `${view.time} segundos restantes`}
          </div>
          <button className="primary" id="recover" onClick={view.onRecover}>
            Recuperar palabra
          </button>
          <button
            className="secondary"
            id="skip-recovery"
            onClick={view.onFinish}
          >
            No, terminar turno
          </button>
          <Exit onExit={view.onExit} />
        </Stage>
      );
    case "summary":
      return (
        <Stage>
          <div className="bigemoji">🎉</div>
          <h1>¡Turno terminado!</h1>
          <p>
            {view.player}: {view.delta >= 0 ? "+" : ""}
            {view.delta} punto(s){view.team ? ` para ${view.team.name}` : ""}.
          </p>
          {view.target !== null && (
            <div className="tag">¡Meta de {view.target} puntos alcanzada!</div>
          )}
          {view.results.length > 0 && (
            <div className="panel results">
              {view.results.map((result, index) => (
                <div className="result" key={index}>
                  <span>{result.word}</span>
                  <span>
                    {result.correct
                      ? "✅ +1"
                      : result.timeout
                        ? "⌛"
                        : result.reason === "attempts"
                          ? "❌"
                          : view.penalty
                            ? `⏭️ −${view.penalty}`
                            : "⏭️"}
                  </span>
                </div>
              ))}
            </div>
          )}
          <h2>Marcador</h2>
          <ScoreList scores={view.scores} />
          <button className="primary" id="next" onClick={view.onNext}>
            {view.final ? "Ver resultados" : "Siguiente turno"}
          </button>
          <Exit onExit={view.onExit} />
        </Stage>
      );
    case "finished":
      return (
        <Stage>
          <div className="bigemoji">🏆</div>
          <h1>
            {view.winners.length > 1
              ? "¡Empate!"
              : view.teams
                ? "¡Equipo ganador!"
                : "¡Tenemos ganador!"}
          </h1>
          <p>
            {view.winners.map((entry) => entry.name).join(" y ")} ·{" "}
            {view.winners[0].score} punto(s)
            {view.tie ? ` · desempate: ${view.winners[0].tieScore} pts` : ""}
          </p>
          <ScoreList scores={view.scores} />
          <div className="button-stack">
            <button className="primary" id="again" onClick={view.onAgain}>
              Jugar otra vez
            </button>
            <button className="secondary" id="menu" onClick={view.onSettings}>
              Cambiar configuración
            </button>
            <button className="exit" id="home-menu" onClick={view.onHome}>
              Menú de juegos
            </button>
          </div>
        </Stage>
      );
  }
}
