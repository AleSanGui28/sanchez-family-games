import { randomIndex } from "../../shared/random";
import type { Mode, Settings } from "./config";

export type Challenge = { mode: Mode; text: string; letter?: string };
const topics = [
  ["Personajes de Disney", "Villanos de películas y series"],
  ["Equipos de fútbol", "Futbolistas de selecciones nacionales"],
  ["Deportes", "Deportes que se practican sin pelota"],
  ["Películas y series", "Películas que tienen secuelas"],
  ["Videojuegos", "Personajes de videojuegos"],
  ["Cantantes o grupos musicales", "Canciones con nombres de personas"],
  ["Celebridades", "Actores y actrices de comedia"],
  ["Personajes ficticios", "Superhéroes sin capa"],
  ["Marcas", "Marcas de ropa deportiva"],
  ["Comidas y bebidas", "Platos que se comen con cuchara"],
  ["Animales", "Animales que ponen huevos"],
  ["Países del mundo", "Capitales del mundo"],
  ["Lugares de Costa Rica", "Cantones de Costa Rica"],
  ["Profesiones", "Profesiones que usan uniforme"],
  ["Objetos cotidianos", "Objetos que funcionan con pilas"],
  ["Inventos de uso diario", "Personajes históricos"],
  ["Instrumentos musicales", "Instrumentos de cuerda"],
  ["Medios de transporte", "Medios de transporte sin motor"],
  ["Frutas y verduras", "Ingredientes de la cocina tica"],
  [
    "Cosas que encontrarías en una cocina",
    "Objetos de cocina que no son utensilios",
  ],
];
const questions = [
  [
    "¿Qué llevarías a una isla desierta?",
    "¿Cómo pedirías ayuda sin hablar ni escribir?",
  ],
  ["¿Qué guardarías en una mochila?", "¿Qué esconderías de un dragón curioso?"],
  [
    "¿Qué harías si pudieras volar?",
    "¿Qué excusa daría un fantasma por llegar tarde?",
  ],
  ["¿Qué te hace reír?", "¿Qué diría tu mascota si pudiera hablar?"],
  [
    "¿Qué regalarías en un cumpleaños?",
    "¿Qué venderías en una tienda para extraterrestres?",
  ],
  ["¿Qué llevarías a la playa?", "¿Para qué más serviría una sombrilla?"],
  [
    "¿Qué se te puede perder en casa?",
    "¿Qué nombre le pondrías a una banda de abuelos?",
  ],
  ["¿Qué harías en vacaciones?", "¿Qué ley inventarías para un país de niños?"],
  [
    "¿Qué pedirías en un restaurante?",
    "¿Qué sabor de helado sería un desastre?",
  ],
  ["¿Qué ves en un parque?", "¿Qué no debería pasar en una boda?"],
];
const combinations = [
  ["Animales con M", "Países con C"],
  ["Nombres con A", "Ciudades con M"],
  ["Comidas con P", "Profesiones con C"],
  ["Objetos con C", "Animales con C"],
  ["Apellidos con R", "Marcas con S"],
  ["Nombres con L", "Países con A"],
  ["Objetos con M", "Comidas con A"],
  ["Nombres con S", "Ciudades con S"],
];
export function catalog(s: Settings, shared: string[]) {
  const levels =
    s.difficulty === "mixed" ? [0, 1] : [s.difficulty === "easy" ? 0 : 1];
  const cards: Challenge[] = [];
  for (const level of levels) {
    for (const pair of topics)
      cards.push({ mode: "category", text: pair[level] });
    for (const pair of questions)
      cards.push({ mode: "question", text: pair[level] });
    for (const pair of combinations)
      cards.push({ mode: "combined", text: pair[level] });
    for (const letter of level ? "BDFGHJNRV" : "ACELMPOST") {
      cards.push({
        mode: "initial",
        text: "Palabras que empiecen con " + letter,
      });
      cards.push({ mode: "chain", text: "Encadena desde " + letter, letter });
    }
    for (const syllable of (level
      ? "BRA TRA PRE PLA CRI TOR MAR CON DES"
      : "CA MA PA LA TO SA CO TA PE MI RA"
    ).split(" "))
      cards.push({
        mode: "syllable",
        text: "Palabras con la sílaba " + syllable,
      });
  }
  for (const text of shared)
    if (!cards.some((c) => c.text === text))
      cards.push({ mode: "category", text });
  return cards;
}
export function draw(
  s: Settings,
  shared: string[],
  used: string[],
  random?: () => number,
) {
  const allowed = s.mode === "mixed" ? s.enabled : [s.mode];
  const pool = catalog(s, shared).filter(
    (c) =>
      allowed.includes(c.mode) &&
      (!s.category || c.mode !== "category" || s.category === c.text),
  );
  const remaining = pool.filter((c) => !used.includes(c.text));
  const choices = remaining.length
    ? remaining
    : pool.length > 1
      ? pool.filter((c) => c.text !== used.at(-1))
      : pool;
  const modes = [...new Set(choices.map((c) => c.mode))];
  const mode = modes[randomIndex(modes.length, random)];
  const group = choices.filter((c) => c.mode === mode);
  const card = group[randomIndex(group.length, random)];
  return { card, used: [...(remaining.length ? used : []), card.text] };
}
