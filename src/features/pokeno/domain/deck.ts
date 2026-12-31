const ranks = [
  "A",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "J",
  "Q",
  "K",
];
const suits = ["♥", "♦", "♣", "♠"];
const names: Record<string, string> = {
  A: "As",
  J: "Jota",
  Q: "Cuina",
  K: "Ka",
  10: "Diez",
};
export const cards = suits.flatMap((suit, index) =>
  ranks.map((rank) => {
    const suitName = [
      ["J", "Q", "K"].includes(rank) ? "Roja" : "Rojo",
      "Oros",
      "Flor",
      rank === "Q" || rank === "K" ? "Negra" : "Negro",
    ][index];
    return {
      rank,
      suit,
      red: index < 2,
      name: (names[rank] ?? rank) + " " + suitName,
    };
  }),
);

export type Deck = { order: number[]; drawn: number };
const randomWord = () => crypto.getRandomValues(new Uint32Array(1))[0];

export function newDeck(random = randomWord): Deck {
  const order = cards.map((_, i) => i);
  for (let size = order.length; size > 1; size--) {
    const range = 2 ** 32;
    const limit = range - (range % size);
    let value = random();
    while (value >= limit) value = random();
    const j = value % size;
    [order[size - 1], order[j]] = [order[j], order[size - 1]];
  }
  return { order, drawn: 0 };
}

export function draw(deck: Deck): Deck {
  return deck.drawn >= deck.order.length
    ? deck
    : { ...deck, drawn: deck.drawn + 1 };
}
export function called(deck: Deck) {
  return deck.order.slice(0, deck.drawn).map((id) => cards[id]);
}
export function validDeck(deck: Deck) {
  return (
    Array.isArray(deck.order) &&
    deck.order.length === 52 &&
    new Set(deck.order).size === 52 &&
    deck.order.every((id) => Number.isInteger(id) && !!cards[id]) &&
    Number.isInteger(deck.drawn) &&
    deck.drawn >= 0 &&
    deck.drawn <= 52
  );
}
