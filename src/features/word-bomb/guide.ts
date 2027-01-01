import type { Guide } from "../../shared/components/GameGuide";
export const guide: Guide = {
  title: "Cómo jugar Bomba de palabras",
  intro:
    "Responde en voz alta y pasa el dispositivo antes de que explote la bomba.",
  sections: [
    {
      title: "Preparen la mesa",
      steps: [
        [
          "Jugadores",
          "Elijan de 2 a 12 personas. Pueden usar perfiles o escribir nombres. En equipos, asignen al menos una persona a cada uno. Se alternan los equipos y rotan sus integrantes.",
        ],
        [
          "Reloj",
          "Configuren un intervalo. Cada ronda dura un tiempo al azar. En Tensión progresiva el tic-tac y la animación se aceleran al quedar 15, 10 y 5 segundos. El brillo rojo señala los últimos 5 segundos. Impredecible no da pistas y Cuenta regresiva muestra los segundos. Al cambiar de aplicación se pausa.",
        ],
      ],
    },
    {
      title: "Desafíos",
      items: [
        [
          "Categorías",
          "Por ejemplo, para animales digan «perro», «gato» o «delfín».",
        ],
        ["Letra inicial", "Con M vale «mesa»."],
        ["Letra y categoría", "Países con C admite «Chile» y «Canadá»."],
        ["Sílabas", "Con CA vale «casa»."],
        [
          "Palabras encadenadas",
          "Escribe cada palabra para fijar la siguiente letra. Por ejemplo, «sol», «luna», «árbol».",
        ],
        [
          "Preguntas rápidas",
          "¿Qué llevarías a una isla desierta? Una linterna, una hamaca…",
        ],
        ["Mixto", "Se sortea un desafío de las modalidades marcadas."],
      ],
    },
    {
      title: "Una ronda",
      steps: [
        [
          "Enciendan la bomba",
          "Lean el reto. La primera persona pulsa «Iniciar bomba» y responde.",
        ],
        [
          "Pasen la bomba",
          "La mesa valida cada respuesta. No repitan respuestas en la ronda. Al recibir el visto bueno, pulsa «Pasar bomba» y entrega la pantalla a quien sigue. El reloj continúa.",
        ],
        [
          "Errores",
          "Vuelvan a intentar o, si activaron la penalización, pulsen «Incorrecta» para perder una vida o un punto y pasar. Si pierdes tu última vida se cierra la ronda.",
        ],
        [
          "Explosión",
          "Pierde la ronda quien tiene la bomba. Revisen el marcador. Desde la pausa pueden reiniciar la ronda y deshacer sus cambios.",
        ],
      ],
    },
    {
      title: "Cómo ganar",
      items: [
        [
          "Supervivencia",
          "Cada explosión cuesta una vida. Quien llega a cero queda fuera. Si desactivan el salto automático, confirmen la eliminación antes de continuar. Gana la última persona o equipo con vidas.",
        ],
        [
          "Por puntos",
          "Cada pase suma un punto. La explosión resta lo configurado. Gana el mayor total al terminar las rondas. El desempate añade rondas solo entre líderes hasta que haya un ganador.",
        ],
        [
          "Libre",
          "Sin marcador ni límite de rondas. Pulsen «Finalizar partida» cuando quieran terminar.",
        ],
      ],
    },
  ],
};
