# Requisitos funcionales

Los siguientes requisitos recogen las decisiones del usuario y se han contrastado con las funciones y guías del código. No constituyen resultados de pruebas de aceptación.

## Comunes a los juegos

- Menú principal con los ocho juegos, descripción e identidad visual de cada uno. Usar las identidades aprobadas en la portada y dentro de los módulos.
- Interfaz en español, responsive para teléfono y laptop, con modo de pantalla completa cuando el navegador lo soporte.
- Botón «Cómo jugar» en cada módulo, con explicación detallada y pasos cuando corresponda.
- Perfiles guardados reutilizables; añadir y quitar jugadores de la lista de la partida sin borrar perfiles guardados. Validar participantes y nombres según el juego.
- Juego local disponible y datos persistentes compartidos si se conecta una familia con Supabase. No mostrar palabras secretas o roles a quien no corresponde.
- Preservar pausa y reanudación, resultados por turno y marcador cuando apliquen.

## ¿Quién soy? (2–12 jugadores)

**Clásico:** una persona adivina una palabra mediante preguntas de sí/no. Alguien más prepara la palabra. Opción aleatoria por categorías y dificultad o personalizada. La respuesta se oculta para la persona que adivina.

**Personalizadas:** escribir palabra o frase, seleccionar categoría, crear categoría nueva con nombre/icono, seleccionar dificultad si se guarda y guardar para futuras partidas. Detectar duplicados en el banco antes de guardar (la palabra puede jugarse sin volver a guardarla). Mantener normalización y validación de nombres; no duplicar bancos.

**En la frente:** la persona sostiene el teléfono horizontal con la pantalla hacia los demás, escucha pistas y adivina varias palabras por turno. Inclinar hacia techo = acierto; hacia suelo = pasar; volver a posición perpendicular para rearmar el gesto. Controles alternativos: botones, swipe arriba/abajo y teclas de flecha en laptop. P permite pausa/reanudación según la guía. No activar gestos fuera de la fase de juego.

**Competición:** individual o equipos (2 a 4 equipos); asignar jugadores, rotar la persona que adivina y acumular puntos por equipo. Por defecto un acierto vale +1.

**Reglas opcionales:**
- Tiempo limitado: temporizador o sin límite.
- Pausar tiempo: ocultar palabra y conservar tiempo restante.
- Intentos limitados: las respuestas incorrectas consumen intentos por palabra.
- Tiempo adicional: cada acierto puede sumar segundos al turno en En la frente; en Clásico al siguiente turno del jugador/equipo.
- Penalización: descontar puntos al pasar; marcador puede ser negativo.
- Recuperar palabra: volver a intentar una palabra pasada una vez; en Clásico usa el tiempo restante sin devolver penalización.
- Desempate automático: rondas adicionales solo entre quienes empaten en primer lugar hasta decidir ganador.
- Victoria por puntos: alternativa a las rondas fijas; gana quien alcance la meta primero.

## Impostor (3–12 jugadores)

- Elegir cantidad de impostores (hasta 3 según cantidad de jugadores, siempre minoría inicial), categoría, tiempo de discusión o sin límite y pista de categoría opcional.
- Repartir roles secretos pasando el dispositivo: civiles conocen la palabra; impostores no la conocen (pueden ver categoría si se habilitó).
- Cada jugador da una pista; debate y votación privada entre jugadores activos, sin autovoto.
- Expulsar a quien tenga más votos y revelar su rol. Si hay empate, nadie es expulsado; repetir votación entre empatados o volver a discutir.
- Civiles ganan al expulsar todos los impostores. Impostores ganan si son tantos como civiles o más. Mostrar resultado final con palabra y roles. Permitir pausa de discusión.

## Mímica (2–12 jugadores; equipos requieren al menos 4)

- Actuar una palabra sin hablar mientras otros adivinan; modalidad individual o equipos con rotación.
- Seleccionar categoría/dificultad, rondas, duración o sin límite y reglas de penalización/tiempo adicional disponibles.
- Marcar acierto o pasar, pausar y continuar, presentar marcador y resultado.
- Reutiliza el banco de palabras por categorías; cuenta con logo propio y guía de juego.
- Mímica incluye 72 acciones graciosas propias (24 individuales, 24 de pareja y 24 de grupo de tres), incluidas en Acciones y Todas las categorías, y seleccionables por tipo. Cada tarjeta indica los actores necesarios. Solo entran retos que dejen al menos un jugador adivinando; en equipos los actores son del mismo equipo, y se usa el tamaño del equipo menor para garantizar igualdad. Los ayudantes no ganan puntos individuales; el acierto conserva la puntuación del turno.

## Tabú (2–12 jugadores; equipos requieren al menos 4)

- Dar pistas para adivinar una palabra sin mencionar términos prohibidos de la tarjeta.
- Tarjetas propias por categoría; dificultad fácil: 3 términos prohibidos, difícil: 5, mixta combina ambas.
- Modalidad individual o equipos, rondas, duración o sin límite, acierto, pasar e infracción con penalización configurable; pausa y tiempo adicional donde corresponda.
- Mantener términos prohibidos visibles solo para quienes deben supervisar la pista; incluir marcador y resultado final.
- Logo propio y guía de juego.

## Pokeno

- Cantar Q y K como Cuina Roja y Ka Roja en corazones y Cuina Negra y Ka Negra en espadas.

- Felicitar a todos los ganadores al cerrar por victoria, con una frase tica si el Modo Vacilón Tico está activo. No repetir el aviso al recargar ni al editar el historial.

- Cerrar la partida al guardar ganadores de la jugada de cierre. Conservar la finalización manual y permitir corregir el historial sin avanzar de partida.

- Registrar uno o varios ganadores por jugada y sus cartones ganadores. Permitir corregir el historial y marcar premios sin reclamar. Distinguir las marcas antiguas sin ganador conocido.
- Mostrar clasificación por campaña, premios por jugada, fichas, rachas, reconocimientos y resumen final. Permitir desactivar los dichos ticos, registrar montos opcionales y compartir la clasificación como imagen.

- [Reglas familiares y alcance de la fase 1](games/POKENO.md). Asistente para cartones físicos con baraja libre sin registro y campañas locales de varias partidas.
- Configurar participantes, repartidor, cartones y modalidades. Registrar manualmente cada cartón casado o marcar todos los cartones de participantes activos con «Todos casaron», confirmar pendientes, pausar y recuperar campañas, cerrar partidas y revisar el historial.
- Permitir campañas sin límite, marcar la última partida antes de iniciarla y registrar manualmente las jugadas ganadas. Confirmar el reinicio de la partida actual y restablecer cartas, jugadas y estados de casar sin alterar las anteriores.
- Permitir reiniciar campañas iniciadas con su configuración y eliminar cualquier campaña, previa confirmación. Preservar las otras campañas, los perfiles guardados y la baraja libre.
- Guardar el orden y el avance después de cada extracción. Confirmar el reinicio de la baraja libre.

## Pruebas mínimas al cambiar funciones

Confirmar inicio, finalización, navegación, pausa/resume, cambios de participante/equipo y puntuación; según el módulo, verificar recuperación y desempates, roles/votos o infracciones. En ¿Quién soy? probar palabra nueva, duplicada y creación de categoría; en En la frente probar horizontal real, movimientos de arriba/abajo y alternativas sin sensor. Probar datos locales y, si hay entorno autorizado, acceso de dos cuentas a una familia y aislamiento de familias distintas.

## ¡Justo a tiempo!

Elige 5, 10, 15 o 30 segundos (10 por defecto), escribe de 0,01 a 999,99 segundos con punto o coma, o pulsa Al azar para sortear entre 5 y 30 segundos con centésimas. El sorteo se mantiene al reintentar y cambia al pulsar Nueva ronda o Al azar. Pulsa Iniciar y Detener con el reloj visible o a ciegas. La meta y el modo quedan bloqueados durante el intento. Gana la menor diferencia absoluta en centésimas. Las mejores marcas empatadas comparten la estrella. En juego libre, Nueva ronda, cambiar de meta o de modo y salir borran los intentos.

Cada intento suma 100 puntos menos la diferencia absoluta en centésimas, con mínimo cero. En juego libre la clasificación sigue ordenada por precisión. En competición se eligen de 2 a 4 equipos con nombres distintos y 1, 3, 5 o 10 rondas. Los integrantes son opcionales y rotan en orden por ronda. Cada equipo juega una vez por ronda con la misma meta. Solo se vuelve a sortear al avanzar de ronda o pedir revancha. Gana el mayor total y se admiten empates. Revancha conserva la configuración y reinicia los turnos y puntos. Volver a juego libre o salir descarta la partida.

## Dado Mágico

- En Solo dado se lanzan uno o dos dados de seis caras sin puntuar. Con dos se muestran ambos resultados y la suma.
- En Número exacto y Par o impar se anuncia y selecciona una predicción antes de lanzar un solo dado. Cada acierto suma un punto y los fallos no restan.
- Cada reto conserva sus puntos y tiradas al cambiar de modo. Reiniciar borra el marcador del reto actual. Salir o recargar borra ambos.

## Bomba de palabras

- De 2 a 12 jugadores en una pantalla. En equipos (2–4), cada integrante se asigna a un equipo y todos los equipos deben tener participantes. Cada pase cambia de equipo y rota a la persona que acaba de jugar. Se pueden sortear el inicio y el sentido de cada ronda.
- La mesa valida en voz alta y evita repeticiones por ronda. En palabras encadenadas se escribe la respuesta, se comprueban la inicial y las repeticiones sin distinguir tildes y se toma la última letra. Se distingue ñ de n.
- Categorías (incluidas las personalizadas), letra inicial, letra y categoría, sílabas, palabras encadenadas, preguntas rápidas y mezcla de modos habilitados. Dificultad fácil, difícil o mixta. El sorteo agota el conjunto disponible antes de repetir. Se puede fijar una categoría o conservar el reto entre rondas.
- Se presenta el reto antes de activar el reloj aleatorio. Rápido de 10 a 30 s, normal de 20 a 60 s, largo de 40 a 90 s o intervalo personalizado de segundos enteros entre 1 y 600, con mínimo inferior al máximo. Tensión progresiva es el estilo inicial. A los 15, 10 y 5 segundos restantes se acelera el tic-tac, brilla la mecha, tiembla la bomba y finalmente aparece un resplandor rojo. Los avisos escritos siguen disponibles con sonido apagado o movimiento reducido. Impredecible oculta el tiempo sin dar pistas. Cuenta regresiva muestra los segundos. Pausa manual o al ocultar la pestaña, reanudación explícita. El reinicio recupera el estado anterior al primer pase y sortea otra duración.
- En supervivencia se pierde una vida por explosión (1–10 iniciales). Al llegar a cero se deja de participar, con salto automático o confirmación de la eliminación. Gana el último participante con vidas. Por puntos, cada pase suma uno y la explosión resta de 0 a 10. Se admiten negativos. Tras 1–99 rondas gana el máximo. Si se activa el desempate solo continúan los líderes, hasta que uno gane. En libre no hay vidas, puntos ni límite.
- Una respuesta incorrecta se puede reintentar. Con penalización habilitada, marcarla resta una vida o un punto y pasa el turno. Si elimina al participante, cierra la ronda. La explosión muestra al afectado y el marcador. Sonido y vibración opcionales. Respetar movimiento reducido.
- Finalizar anticipadamente registra un resultado sin ganador. Revancha conserva jugadores, equipos y reglas. La partida activa se pierde al recargar o salir de la ruta. Los perfiles guardados se gestionan aparte.
