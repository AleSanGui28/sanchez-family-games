import { gameLogos, type GameId } from "../../shared/game-logos";
import { GameGuide } from "../../shared/components/GameGuide";
import { guide } from "../pokeno/guide";
import { FullscreenButton } from "./FullscreenButton";
import { games, type GameCardInfo } from "./games";
import styles from "./HomePage.module.css";

const bomb: GameCardInfo = {
  id: "bomb",
  title: "Bomba de palabras",
  path: "/bomba-de-palabras",
  description: "Di una respuesta y pasa la bomba antes de que explote.",
  players: "2–12 jugadores · Individual o equipos",
  cardClass: styles.bomb,
};
interface HomePageProps {
  familyStatus: string;
  onOpenFamily: () => void;
  onOpenDice: () => void;
  onOpenStopwatch: () => void;
  onOpenPokeno: () => void;
  onOpenGame: (game: GameCardInfo) => void;
}

function GameLogo({ id }: { id: GameId }) {
  return <img src={gameLogos[id]} alt="" width={1254} height={1254} />;
}

function GameCard({
  game,
  onOpen,
}: {
  game: GameCardInfo;
  onOpen: () => void;
}) {
  const artClass = ["menu-art", game.artClass, "logo-art"]
    .filter(Boolean)
    .join(" ");
  return (
    <button
      type="button"
      className={`game-menu-card ${game.cardClass}`}
      id={`open-${game.id}`}
      onClick={onOpen}
    >
      <div className={artClass} aria-hidden="true">
        <GameLogo id={game.id} />
      </div>
      <div className="menu-info">
        <h3>{game.title}</h3>
        <p>{game.description}</p>
        <span className="menu-meta">{game.players}</span>
      </div>
      <span className="menu-play">Jugar</span>
    </button>
  );
}

export function HomePage({
  familyStatus,
  onOpenFamily,
  onOpenGame,
  onOpenDice,
  onOpenStopwatch,
  onOpenPokeno,
}: HomePageProps) {
  return (
    <main className={styles.homeLayout}>
      <div className="top home-top">
        <div className="brand app-brand">
          Sánchez <span>Family Games</span>
        </div>
        <div className="home-actions">
          <span className="tag">Juegos en grupo</span>
          <FullscreenButton />
        </div>
      </div>
      <section className={styles.hero}>
        <div className={styles.orbit} aria-hidden="true">
          ✦
        </div>
        <div className={styles.kicker}>JUEGUEN JUNTOS</div>
        <h1>
          Que empiece <span>la fiesta.</span>
        </h1>
        <p>Una pantalla. Muchas risas.</p>
        <div className={styles.decor} aria-hidden="true">
          {games.map(({ id }) => (
            <GameLogo key={id} id={id} />
          ))}
          <GameLogo id="pokeno" />
          <GameLogo id="stopwatch" />
          <GameLogo id="dice" />
          <GameLogo id="bomb" />
        </div>
      </section>
      <section className="cloud-card">
        <div>
          <strong>Familia y datos</strong>
          <p id="cloud-status" role="status">
            {familyStatus}
          </p>
        </div>
        <button
          type="button"
          id="open-cloud"
          className="secondary"
          onClick={onOpenFamily}
        >
          Administrar
        </button>
      </section>
      <h2>Elige un juego</h2>
      <div className="game-menu">
        {games.map((game) => (
          <GameCard key={game.id} game={game} onOpen={() => onOpenGame(game)} />
        ))}
        <section className={"game-menu-card " + styles.pokeno} id="pokeno-card">
          <div
            className={"menu-art logo-art " + styles.cards}
            aria-hidden="true"
          >
            <GameLogo id="pokeno" />
          </div>
          <div className="menu-info">
            <h3>Pokeno</h3>
            <p>
              Organiza tus campañas, prepara los cartones y canta las cartas en
              familia.
            </p>
          </div>
          <div className={styles.actions}>
            <button
              id="open-pokeno"
              aria-label="Pokeno · Jugar"
              onClick={onOpenPokeno}
            >
              Jugar
            </button>
            <GameGuide guide={guide} />
          </div>
        </section>
        <GameCard game={bomb} onOpen={() => onOpenGame(bomb)} />
        <button
          id="open-stopwatch"
          className={"game-menu-card " + styles.stopwatch}
          onClick={onOpenStopwatch}
        >
          <div className="menu-art logo-art" aria-hidden="true">
            <GameLogo id="stopwatch" />
          </div>
          <div className="menu-info">
            <h3>¡Justo a tiempo!</h3>
            <p>
              Detén el cronómetro en el segundo exacto. ¿Te atreves a hacerlo a
              ciegas?
            </p>
            <span className="menu-meta">1 o más jugadores</span>
          </div>
          <span className="menu-play">Jugar</span>
        </button>
        <button
          id="open-dice"
          className={"game-menu-card " + styles.dice}
          onClick={onOpenDice}
        >
          <div className="menu-art logo-art" aria-hidden="true">
            <GameLogo id="dice" />
          </div>
          <div className="menu-info">
            <h3>Dado Mágico</h3>
            <p>
              Tira uno o dos dados. Para sumar puntos, adivina el número o si
              será par o impar.
            </p>
            <span className="menu-meta">1 o más jugadores</span>
          </div>
          <span className="menu-play">Jugar</span>
        </button>
      </div>
    </main>
  );
}
