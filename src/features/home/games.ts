import type { GameId } from "../../shared/game-logos";

export interface GameCardInfo {
  id: GameId;
  path: string;
  title: string;
  description: string;
  players: string;
  cardClass: string;
  artClass?: string;
}

export const games: readonly GameCardInfo[] = [
  {
    id: "who",
    path: "/quien-soy",
    title: "¿Quién soy?",
    description:
      "Clásico o en la frente. Adivina palabras y compite por puntos.",
    players: "2–12 jugadores",
    cardClass: "guess-menu",
  },
  {
    id: "impostor",
    path: "/impostor",
    title: "Impostor",
    description:
      "Todos conocen la palabra secreta, excepto alguien. ¿Puedes descubrirlo?",
    players: "3–12 jugadores",
    cardClass: "impostor-menu",
    artClass: "spy-art",
  },
  {
    id: "mime",
    path: "/mimica",
    title: "Mímica",
    description:
      "Actúa sin hablar y consigue que los demás adivinen la palabra.",
    players: "2–12 jugadores · Individual o equipos",
    cardClass: "mime-menu",
    artClass: "mime-art",
  },
  {
    id: "taboo",
    path: "/tabu",
    title: "Tabú",
    description:
      "Da pistas sin mencionar las palabras prohibidas de cada tarjeta.",
    players: "2–12 jugadores · Individual o equipos",
    cardClass: "taboo-menu",
    artClass: "taboo-art",
  },
];
