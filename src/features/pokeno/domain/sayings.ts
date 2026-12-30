import type { Standing } from "./statistics";

const congratulations = [
  "¡Qué nivel, mae! ¡Esa jugada estuvo a cachete!",
  "¡Diay, qué manera de jugar! ¡Un aplauso de toda la mesa!",
  "¡Eso es ponerle bonito! ¡Pura vida!",
  "¡Qué jugadón, compa! ¡Hasta el café sabe más rico!",
  "¡A cachete, mae! ¡Hoy sí salió la jugada!",
  "¡Qué bárbaro, hasta la baraja se puso de pie!",
  "¡Así se hace, compa! ¡Qué toque más tuanis!",
  "¡Juepucha, qué cierre! ¡Eso sí es jugar con clase!",
  "¡Qué buena esa, mae! ¡Se lució la estrella de la mesa!",
  "¡Qué manera de pulsearla! ¡Ahora sí, a celebrar con un gallito!",
];
const sharedCongratulations = [
  "¡Diay, qué paridad! ¡Un aplauso para toda esa barra!",
  "¡Qué nivel, gente! ¡Así da gusto compartir la victoria!",
  "¡Qué cierre más tuanis! ¡A celebrar en pelota!",
  "¡Pura vida, gente! ¡Hoy la suerte alcanzó para repartir!",
];
export function victoryMessage(
  names: string[],
  round: number,
  play: string,
  jokes: boolean,
) {
  const winners = new Intl.ListFormat("es-CR").format(names);
  const tied = names.length > 1;
  const lines = tied ? sharedCongratulations : congratulations;
  const result =
    (tied ? "Ganaron" : "Ganó") + " la partida " + round + " con " + play + ".";
  return {
    title: "🏆 ¡Felicidades, " + winners + "!",
    message: jokes ? result + " " + lines[(round - 1) % lines.length] : result,
  };
}

// Ten lines per award. The campaign selects a starting point and a coprime
// step so that every line appears before the cycle starts over.
export const sayings = {
  leader: [
    "¡Diay, dejá algo para los demás!",
    "¡La vara tiene dueño!",
    "¡Qué nivel, mae!",
    "¡Va de primero hasta en la fila del gallo pinto!",
    "¡Ese sí sabe dónde amarrar la yegua!",
    "¡Al que sabe, sabe, y al que no, le toca repartir!",
    "¡Se montó en la carreta y agarró la punta!",
    "¡Está solo, como la una!",
    "¡Ni en la General Cañas lo alcanzan!",
    "¡Con ese toque hasta la Sele lo llama!",
  ],
  salt: [
    "¡Más salado que el mar de Puntarenas!",
    "¡A este mae le cae un confite y le quiebra un diente!",
    "¡Diay, ¿viniste a jugar o a hacer barra?!",
    "¡Ni con agua bendita, compa!",
    "¡Salí y volvé a entrar, a ver si cambia la suerte!",
    "¡Urge una limpia con ruda, mae!",
    "¡Qué madre, hasta la sal le sobra!",
    "¡La suerte se fue de paseo al Puerto!",
    "¡Mandá huevo, qué salero!",
    "¡Pasá por la Basílica de vuelta a la choza!",
  ],
  center: [
    "¡En el puro centro, a cachete!",
    "¡Ni el bus a Chepe llega tan directo al centro!",
    "¡Ese ojo sí que está tuanis!",
    "¡Justo en la pura tusa!",
    "¡Ahí mismitico, mae!",
    "¡Al centro como quien va al Mercado Central!",
    "¡Qué puntería, compa!",
    "¡Más centrado que el quiosco del parque!",
    "¡En el mero corazón del pinto!",
    "¡Le dio donde era, sin dar tanta vuelta por Chepe!",
  ],
  corners: [
    "¡En cada esquina tiene un negocito!",
    "¡De esquina a esquina sin pagar pasaje!",
    "¡Ahí dobla el bus, mae!",
    "¡Ni el pulpero conoce tan bien la esquina!",
    "¡De la esquina del higuerón, cien al sur!",
    "¡Cuatro esquinas y ni una presa!",
    "¡Ese sí conoce todos los atajos del barrio!",
    "¡Qué manera de agarrar curvas, compa!",
    "¡En las cuatro hay campo para un chinamo!",
    "¡Se adueñó de la cuadra, diay!",
  ],
  magnet: [
    "¡Vino a hacer el agosto!",
    "¡A guardar campo en la alforja, mae!",
    "¡Le llueven premios como aguacero en Limón!",
    "¡Dejá alguito para el café!",
    "¡Qué montón de tiliches se lleva!",
    "¡Va jalando con la carreta llena!",
    "¡Parece feria del agricultor con tanta cosa!",
    "¡A este paso ocupa un pickup, compa!",
    "¡Hay que ponerle un tope a la vara!",
    "¡A dos manos como en el turno del pueblo!",
  ],
  hot: [
    "¡No lo para ni el Tránsito!",
    "¡Va soplado por la 27!",
    "¡Qué rajado, otra vez!",
    "¡Agarró impulso en la cuesta de Cambronero!",
    "¡Está volando, mae!",
    "¡Dele que dele, como molino de café!",
    "¡Anda con toda la leche!",
    "¡Ni los reductores de velocidad le hacen cosquillas!",
    "¡Esa mecha sí prendió, compa!",
    "¡Juepucha, qué seguidilla!",
  ],
  cold: [
    "¡Más frío que el Irazú de madrugada!",
    "¡Se le congeló hasta el gallo pinto!",
    "¡Que le arrimen un cafecito chorreado!",
    "¡Ni con cobija de lana, mae!",
    "¡Se vino el frente frío de Cartago!",
    "¡Esa racha está para aguadulce caliente!",
    "¡Qué madre, otra vuelta en blanco!",
    "¡Se quedó esperando el bus bajo el aguacero!",
    "¡Hasta en Zarcero hace menos frío!",
    "¡Un caldito de olla de carne y seguimos!",
  ],
  lucky: [
    "¡Qué lechero, mae!",
    "¡Con poquitico hace un fiestón!",
    "¡A comprar chances de una vez!",
    "¡Le salió la jugada a cachete!",
    "¡Más suerte que encontrarse un rojo en la acera!",
    "¡Páseme el santo, compa!",
    "¡Cada cartón le rinde como olla de frijoles!",
    "¡Pura vida con esa puntería!",
    "¡Ese cartoncito vale por un montón!",
    "¡Le sacó el jugo hasta a la cáscara, diay!",
  ],
  late: [
    "¡Más vale tarde que nunca, diay!",
    "¡Hasta que pasó el bus, mae!",
    "¡Por fin se le hizo el milagrito!",
    "¡Venía en presa por la Uruca!",
    "¡Llegó en hora tica!",
    "¡Al fin se apuntó al turno!",
    "¡Se hizo de rogar como el sol en octubre!",
    "¡Ya era hora, carajo!",
    "¡Apenas para el cafecito de las tres!",
    "¡Llegó de último pero llegó, compa!",
  ],
  sweep: [
    "¡Barrió hasta el corredor de la vecina!",
    "¡No dejó ni la pega del arroz!",
    "¡Qué escobón, mae!",
    "¡Aquí pasó la carreta y se llevó todo!",
    "¡Hasta el último gallito se empacó!",
    "¡Ni una migaja de pan casero quedó!",
    "¡Le dio vuelta a la pulpe!",
    "¡Se llevó hasta el vuelto del bus!",
    "¡De un solo viaje, a cachete!",
    "¡Esa escoba es de las buenas, compa!",
  ],
  all: [
    "¡Le entra a todo como chancho a la yuca!",
    "¡Un casado con todos los acompañamientos!",
    "¡Más completo que desayuno de soda!",
    "¡Hace de todo como navaja de boyero!",
    "¡Aquí hay de todo como en la botica, mae!",
    "¡No le faltó ni la Salsa Lizano!",
    "¡Cartón, centro y hasta el fresco de cas!",
    "¡Se apuntó a toda la mejenga!",
    "¡Qué manera de pulsearla por todo lado!",
    "¡De Guanacaste a Limón, se recorrió todo!",
  ],
  rise: [
    "¡De atrás para adelante como la Sele!",
    "¡El que ríe de último ríe mejor, mae!",
    "¡Se coló en la fila de la soda!",
    "¡Subió como espuma de café!",
    "¡Metió la chancleta en la cuesta!",
    "¡Vea quién apareció en la punta del pelotón!",
    "¡A pura pulseada se va arriba!",
    "¡Agarró un atajo por los cafetales!",
    "¡Le puso bonito a la remontada!",
    "¡Jaló para arriba como papalote en diciembre!",
  ],
  missing: [
    "¡Ni fu ni fa, ni chicha ni limonada!",
    "¡Se fue por pan a la pulpe!",
    "¡Diay, ¿anda en otra mejenga?!",
    "¡Lo andan buscando hasta en el tope!",
    "¡Se perdió como el bus de las seis!",
    "¡Volvé, que ya está el café!",
    "¡Se quedó pegado en la presa!",
    "¡Más perdido que un pulpo en un garaje, mae!",
    "¡Está de paseo por la playa!",
    "¡Que alguien le avise que ya empezó la vara!",
  ],
  shared: [
    "¡Donde come uno, comen dos!",
    "¡Jale, mitad y mitad!",
    "¡Partamos el tamal, compa!",
    "¡A compartir como en la mejenga del barrio!",
    "¡Hay gallitos para todos!",
    "¡Así da gusto hacer pelota, mae!",
    "¡Uno para vos y otro para mí, pura vida!",
    "¡En esa banca cabe otro, diay!",
    "¡A repartir como en el turno!",
    "¡Eso es ser buena nota!",
  ],
  sponsor: [
    "¡Gracias por ponerle sabor al turno!",
    "¡Se puso la camiseta de la fiesta!",
    "¡La casa invita, diay!",
    "¡Qué buena nota con la barra!",
    "¡Hoy le tocó poner el fresco!",
    "¡Esa billetera pide un recreíto, mae!",
    "¡Puso hasta para las tortillas!",
    "¡A este paso le dedican la mejenga!",
    "¡Le deben por lo menos un cafecito!",
    "¡El próximo gallo va por cuenta de la mesa!",
  ],
};
export type Award = keyof typeof sayings;
export function highlights(rows: Standing[], number: number, drawn: number) {
  const messages: string[] = [];
  for (const a of rows) {
    const last = a.history.at(-1);
    if (!last || last.number !== number) continue;
    const before = a.history.at(-2);
    let line = "";
    if (last.won && a.streak >= 5)
      line = "¡Revisen esos cartones, por aquello!";
    else if (last.won && a.streak >= 3) line = "¡Qué nivel de mae!";
    else if (last.won && a.streak === 2) line = "¡Diay, agarró volados!";
    else if (last.won && a.wins === 1)
      line = "¡Por fin se le hizo el milagrito!";
    else if (
      last.prizes &&
      a.history.length > 5 &&
      a.history.slice(-6, -1).every((h) => !h.prizes)
    )
      line = "¡No hay mal que dure cien años!";
    else if (last.prizes >= 3) line = "¡Dejá alguito para el café!";
    else if (before && before.rank > 1 && a.rank === 1)
      line = "¡El que ríe de último ríe mejor!";
    else if (before?.rank === 1 && a.rank > 1)
      line = "¡Camarón que se duerme se lo lleva la corriente!";
    else if (a.dry >= 5) line = "¡Que alguien le pase el salero!";
    if (line) messages.push(a.name + " · " + line);
  }
  if (drawn >= 48) messages.push("¡Ya casi hay que hacer café otra vez!");
  if (drawn > 0 && drawn <= 10)
    messages.push("¡Más rápido que un chisme de pueblo!");
  return messages;
}
export function phrase(id: string, key: Award, number: number) {
  let seed = 0;
  for (const ch of id + key) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const lines = sayings[key];
  return lines[(seed + number * [1, 3, 7, 9][seed % 4]) % lines.length];
}
export function awards(rows: Standing[], types: number) {
  const list: {
    key: Award;
    title: string;
    names: string;
    value: number;
    unit: string;
  }[] = [];
  function best(
    key: Award,
    title: string,
    unit: string,
    score: (a: Standing) => number,
    min = 1,
  ) {
    const value = Math.max(...rows.map(score));
    if (value < min) return;
    list.push({
      key,
      title,
      unit,
      value: Math.abs(value),
      names: rows
        .filter((a) => score(a) === value)
        .map((a) => a.name)
        .join(", "),
    });
  }
  rows = rows.filter((a) => a.opportunities > 0);
  if (!rows.length) return list;
  best("leader", "👑 El mandamás", "victorias", (a) => a.wins);
  if (rows.length > 1)
    best("salt", "🧂 El más salado", "premios", (a) => -a.prizes, -Infinity);
  best("center", "🎯 Dueño del centro", "centros", (a) => a.byPlay.center);
  best("corners", "📐 El esquinero", "esquinas", (a) => a.byPlay.corners);
  best("magnet", "🧲 El acaparador", "premios", (a) => a.prizes);
  best("hot", "🔥 El enchufado", "victorias seguidas", (a) => a.best, 2);
  best(
    "cold",
    "🥶 El congelado",
    "seguidas sin premio",
    (a) => a.longestDry,
    2,
  );
  best(
    "lucky",
    "🍀 El suertudo",
    "% de efectividad",
    (a) => a.rate,
    Number.MIN_VALUE,
  );
  if (rows.every((a) => a.first))
    best(
      "late",
      "🐢 El rezagado",
      "primera victoria en partida",
      (a) => a.first,
      2,
    );
  best("sweep", "🧹 El escobón", "premios en una partida", (a) => a.sweep, 2);
  if (types > 1)
    best(
      "all",
      "🌈 El todoterreno",
      "tipos de jugada",
      (a) => Object.values(a.byPlay).filter(Boolean).length,
      types,
    );
  best("rise", "🚀 La remontada", "puestos recuperados", (a) => a.rise);
  best("missing", "👻 El desaparecido", "partidas sin premio", (a) => a.blank);
  best("shared", "🤝 El compartido", "premios compartidos", (a) => a.shared);
  best(
    "sponsor",
    "💸 El patrocinador",
    "colones de pérdida registrada",
    (a) => a.invested - a.received,
  );
  return list;
}
