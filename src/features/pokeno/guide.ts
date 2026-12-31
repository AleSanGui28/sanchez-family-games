import type { Guide } from "../../shared/components/GameGuide";

export const guide: Guide = {
  title: "Cómo jugar Pokeno",
  intro:
    "Usen sus cartones físicos de 5 × 5, sin casilla libre. Una persona reparte y canta las cartas. También puede jugar.",
  sections: [
    {
      title: "Antes de cantar",
      steps: [
        [
          "Elijan cómo jugar",
          "Baraja libre solo requiere el mazo. En campaña, elijan una cantidad fija o Partidas sin límite. En ese caso, marquen Última partida durante la preparación para cerrar la campaña al terminarla.",
        ],
        [
          "Casen los cartones",
          "Casar es cubrir la cuota de un cartón. Marquen cada uno manualmente. La aplicación no gestiona dinero.",
        ],
        [
          "Canten y marquen",
          "Pulsen Siguiente carta y marquen la carta en todos sus cartones. Hay 52 cartas sin comodines. Una carta puede completar varias jugadas y una persona puede ganar varias veces.",
        ],
        [
          "Cierren la partida",
          "Toquen la jugada, elijan los ganadores, sus cartones ganadores y la carta. Guardar los ganadores de Juego o Cartón lleno cierra la partida. Si nadie reclamó el premio, elijan Premio no reclamado. También pueden finalizar manualmente. Los acumulados se resuelven en la mesa.",
        ],
        [
          "Consulten las estadísticas",
          "Juego o Cartón lleno determina la victoria. Cada ganador suma un premio por jugada. En el historial pueden corregir los ganadores y registrar montos opcionales. En Estadísticas de campaña pueden desactivar el Modo Vacilón Tico.",
        ],
        [
          "Reinicien si hace falta",
          "Reiniciar partida devuelve la partida actual a preparación. Borra las cartas cantadas y las jugadas ganadas y deja todos los cartones pendientes de casar. Las partidas anteriores se conservan.",
        ],
        [
          "Administren las campañas",
          "Desde el menú de Pokeno, Reiniciar campaña conserva la configuración y los jugadores actuales y borra todo el progreso. Borrar campaña elimina también su configuración. Ambas acciones requieren confirmación.",
        ],
      ],
    },
    {
      title: "Jugadas",
      items: [
        ["Centro", "Marcar la casilla central."],
        [
          "4 cartas",
          "Marcar en la fila superior o inferior cuatro cartas del mismo valor, una de cada palo.",
        ],
        ["4 esquinas", "Marcar las cuatro esquinas."],
        [
          "Juego",
          "Completar una línea horizontal, vertical o diagonal de cinco cartas.",
        ],
        ["Cartón lleno", "Marcar las 25 cartas."],
      ],
    },
    {
      title: "Modalidades",
      text: "Clásica termina con Juego. Final completa termina con Cartón lleno. Ambas permiten activar o desactivar Centro, 4 cartas y 4 esquinas, que nunca cierran la partida. Solo cartón lleno desactiva las tres.",
    },
    {
      title: "Cómo cantar",
      text: "♥ Rojo o Roja, ♦ Oro u Oros, ♣ Flor y ♠ Negro o Negra. A es As, J es Jota, Q es Cuina y K es Ka. En corazones se dice Cuina Roja y Ka Roja. En espadas, Cuina Negra y Ka Negra.",
    },
    {
      title: "Empates en la mesa",
      text: "En Centro y Juego se divide el premio. En las demás jugadas se usa Carta Más Alta. Cada persona empatada saca una carta del mismo mazo. El As es mayor y el 2 menor, sin prioridad de palos. Solo repiten quienes empaten arriba. Esas cartas no se cantan ni se marcan y solo se devuelven si faltan cartas para todos. Resuelvan el desempate manualmente, fuera del control de cartas cantadas.",
    },
    {
      title: "Reclamo tardío",
      text: "Canten tres cartas más. Si otra persona completa esa misma jugada durante ese plazo, gana en lugar de quien reclamó. En caso contrario gana quien reclamó. Las otras jugadas siguen vigentes y los empates se resuelven como siempre. Un reclamo incorrecto no tiene penalización.",
    },
  ],
};
