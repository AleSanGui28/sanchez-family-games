import type { TimedCard, TimedSettings } from "../timed-turns/TimedGameScreen";

type ActorCount = 1 | 2 | 3;
type ActionCategory = {
  name: string;
  label: string;
  actors: ActorCount;
  easy: string[];
  hard: string[];
};

export const mimeActionCategories: ActionCategory[] = [
  {
    name: "mime:solo",
    label: "Acciones graciosas",
    actors: 1,
    easy: [
      "Bailar como un robot sin batería",
      "Espantar una mosca que no te deja en paz",
      "Caminar con zapatos dos tallas más grandes",
      "Comer un chile demasiado picante",
      "Intentar abrir un frasco muy apretado",
      "Posar para una selfie que sale mal",
      "Asustarse con su propio reflejo",
      "Ponerse un pantalón demasiado ajustado",
      "Pisar un charco con medias",
      "Perseguir un sombrero que se lleva el viento",
      "Despertarse con cinco alarmas",
      "Sacar una palomita atrapada entre los dientes",
    ],
    hard: [
      "Hacer una videollamada con el internet congelado",
      "Intentar matar un mosquito en plena oscuridad",
      "Disimular que no sabes bailar en una fiesta",
      "Hacer ejercicio siguiendo un video que va demasiado rápido",
      "Salir de casa y recordar que olvidaste las llaves",
      "Intentar llevar todas las bolsas del supermercado de una vez",
      "Dar un discurso mientras te da hipo",
      "Caminar como modelo con un tacón roto",
      "Buscar el celular mientras lo tienes en la mano",
      "Pedir comida en un país cuyo idioma no entiendes",
      "Hacer un tutorial de maquillaje con un espejo empañado",
      "Intentar sacar una foto perfecta mientras hace mucho viento",
    ],
  },
  {
    name: "mime:pair",
    label: "Acciones en pareja",
    actors: 2,
    easy: [
      "Dos personas peleando por el control remoto",
      "Un peluquero arruinándole el peinado a un cliente",
      "Una pareja aprendiendo a bailar salsa",
      "Un fotógrafo y una modelo que no sabe posar",
      "Un mesero sirviendo a un cliente indeciso",
      "Un médico y un paciente con miedo a las agujas",
      "Un perro que no quiere salir a pasear y su dueño",
      "Dos amigos tratando de armar una tienda de campaña",
      "Una persona enseñándole a otra a patinar",
      "Un guardia deteniendo a un ladrón torpe",
      "Dos personas intentando llevar un sofá por una puerta",
      "Un mago y su asistente cuando falla el truco",
    ],
    hard: [
      "Dos amigos intentando tomarse una selfie con un mono imaginario",
      "Una cita a ciegas que sale muy incómoda",
      "Un entrenador y un deportista que hace todo al revés",
      "Un dentista intentando atender a un paciente que no se queda quieto",
      "Un guía turístico y un turista que no entiende nada",
      "Dos personas armando un mueble sin instrucciones",
      "Un vendedor tratando de convencer a un cliente de comprar algo absurdo",
      "Un director de cine y un actor que exagera todas las escenas",
      "Dos personas jugando ping pong con raquetas imaginarias",
      "Un árbitro y un futbolista reclamando una falta imaginaria",
      "Un camarero y un cliente intentando matar una cucaracha imaginaria",
      "Un influencer grabando a un amigo que odia las cámaras",
    ],
  },
  {
    name: "mime:group",
    label: "Acciones en grupo",
    actors: 3,
    easy: [
      "Una banda de rock que no sabe tocar sus instrumentos",
      "Tres personas intentando empujar un carro imaginario",
      "Una familia posando para una foto imposible",
      "Tres cocineros preparando una pizza gigante",
      "Tres pasajeros en un ascensor averiado",
      "Un equipo de fútbol ensayando una celebración de gol",
      "Tres amigos haciendo una coreografía descoordinada",
      "Un grupo de turistas perdido buscando un monumento",
      "Tres personas remando en una canoa imaginaria",
      "Tres robots bailando sin coordinación",
      "Un grupo de paparazzi persiguiendo a una estrella",
      "Tres personas jugando a las sillas musicales sin sillas",
    ],
    hard: [
      "Un noticiero con reportero, camarógrafo y entrevistado muy nervioso",
      "Un aeropuerto con pasajero perdido, policía y personal de la aerolínea",
      "Un restaurante donde el chef, el mesero y el cliente se confunden",
      "Un concurso de cocina con dos cocineros y un juez exagerado",
      "Una orquesta con director y dos músicos que siguen ritmos diferentes",
      "Tres astronautas intentando caminar en la Luna",
      "Un partido de tenis con dos jugadores y un árbitro distraído",
      "Una telenovela con dos personajes dramáticos y un testigo sorprendido",
      "Una película de terror con fantasma, víctima y héroe asustadizo",
      "Tres amigos grabando un TikTok que sale mal",
      "Una sesión de yoga con instructor y dos principiantes torpes",
      "Una premiación con presentador, ganador sorprendido y fan emocionado",
    ],
  },
];

export function isMimeActionCategory(category: string) {
  return mimeActionCategories.some((group) => group.name === category);
}

export function mimeActionCards(
  category: string,
  difficulty: TimedSettings["difficulty"],
): TimedCard[] {
  return mimeActionCategories
    .filter(
      (group) =>
        !category || category === "Acciones" || category === group.name,
    )
    .flatMap((group) => {
      const words =
        difficulty === "mixed"
          ? [...group.easy, ...group.hard]
          : group[difficulty];
      return words.map((word) => ({
        word,
        category: group.label,
        icon: "🎭",
        actors: group.actors,
      }));
    });
}

/** Keep at least one eligible guesser, including in the smaller team. */
export function maxMimeActors(
  playerCount: number,
  style: TimedSettings["style"],
) {
  return Math.max(
    0,
    (style === "teams" ? Math.floor(playerCount / 2) : playerCount) - 1,
  );
}

export function eligibleMimeCards(
  cards: TimedCard[],
  playerCount: number,
  style: TimedSettings["style"],
) {
  return cards.filter(
    (card) => (card.actors ?? 1) <= maxMimeActors(playerCount, style),
  );
}

export function mimeActionPlayerError(
  category: string,
  style: TimedSettings["style"],
) {
  const group = mimeActionCategories.find((item) => item.name === category);
  if (!group) return null;
  const minimum = (group.actors + 1) * (style === "teams" ? 2 : 1);
  return `Se necesitan al menos ${minimum} jugadores para esta categoría y modalidad, para que siempre haya alguien adivinando.`;
}
