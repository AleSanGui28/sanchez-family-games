import { called, draw, type Deck } from "./domain/deck";
import styles from "./Pokeno.module.css";

export function DeckHistory({ deck }: { deck: Deck }) {
  return (
    <details className={styles.history}>
      <summary>Historial de cartas ({deck.drawn})</summary>
      <ol>
        {called(deck).map((card) => (
          <li
            key={card.name}
            title={card.name}
            aria-label={card.name}
            className={card.red ? styles.red : undefined}
          >
            {card.rank}
            {card.suit}
          </li>
        ))}
      </ol>
    </details>
  );
}

export function DeckTable({
  deck,
  onChange,
  title,
  children,
}: {
  children?: React.ReactNode;
  deck: Deck;
  onChange: (deck: Deck) => void;
  title: string;
}) {
  const card = called(deck).at(-1);
  return (
    <>
      <section className={styles.table}>
        <div className={styles.slot} aria-hidden="true">
          {card ? (
            <div
              className={styles.card + " " + (card.red ? styles.red : "")}
              aria-hidden="true"
            >
              <b>
                {card.rank}
                {card.suit}
              </b>
              <span>{card.suit}</span>
              <b>
                {card.rank}
                {card.suit}
              </b>
            </div>
          ) : (
            <div className={styles.back} aria-hidden="true">
              ♠
            </div>
          )}
        </div>
        <div className={styles.stack}>
          <strong>{title}</strong>
          <h2 aria-live="polite">{card?.name ?? "Baraja lista"}</h2>
          <div className={styles.counts}>
            <span>
              Cantadas <b>{deck.drawn}</b>
            </span>
            <span>
              Restantes <b>{52 - deck.drawn}</b>
            </span>
          </div>
          <button
            className={styles.primary}
            disabled={deck.drawn === 52}
            onClick={() => onChange(draw(deck))}
          >
            {deck.drawn === 52 ? "Baraja agotada" : "Siguiente carta"}
          </button>
        </div>
      </section>
      {children}
      <DeckHistory deck={deck} />
    </>
  );
}
