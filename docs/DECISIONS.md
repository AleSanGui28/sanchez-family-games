# Decisiones de producto y tecnología

| Decisión | Motivo / alcance |
| --- | --- |
| Acciones colaborativas de Mímica | Los ayudantes comparten la actuación, no la puntuación individual; en equipos participan solo los compañeros del actor y el tamaño del equipo menor limita los retos para todos. |
| Nombre final Sánchez Family Games | Sustituye SanGui Family Games; mantener en títulos e interfaz. |
| Una app con ocho juegos | ¿Quién soy?, Impostor, Mímica, Tabú, Pokeno, ¡Justo a tiempo!, Dado Mágico y Bomba de palabras comparten la portada. |
| Bomba de palabras | El plazo vence antes que cualquier acción simultánea. Ocultar la pestaña pausa la ronda. Impredecible mantiene la cadencia fija y solo suena al explotar. Las nuevas configuraciones usan Tensión progresiva. Los ajustes guardados conservan la elección anterior de reloj oculto o visible para evitar revelar pistas sin consentimiento. Se reutiliza el muestreo de Pokeno con rechazo para evitar sesgo. |
| Retos compartidos | La mesa acepta las respuestas. Se usan nombres de categorías familiares y pares de letra y categoría seleccionados para dejar suficientes respuestas. La escritura solo es necesaria en encadenadas. |
| Dado Mágico | Cada reto lleva un marcador compartido para pasar el dispositivo sin registrar jugadores. Los retos tienen distintas probabilidades de acierto y se puntúan por separado. |
| ¡Justo a tiempo! | En juego libre los intentos se identifican por número para pasar el dispositivo sin registrar perfiles. En equipos se acumulan hasta 100 puntos por intento y se rota por la lista opcional de integrantes. La meta aleatoria se comparte durante la ronda para que todos afronten el mismo reto. Se comparan las centésimas completas que muestra el reloj. |
| Estadísticas de Pokeno | Juego o Cartón lleno determina la victoria. Cada ganador recibe un punto por jugada compartida, independientemente de cuántos cartones ganaron. Los cartones se cuentan por separado en la efectividad. La mesa resuelve los desempates. |
| Pokeno presencial | Cartones físicos, cierre al guardar el ganador o por decisión manual y control de casar por cartón. El historial se conserva en el navegador. Se reutilizan perfiles sin alterar la biblioteca familiar. |
| Campañas sin límite | Se agrega una partida por vez. La última se elige en preparación. Registrar jugadas es reversible y el cierre sigue siendo manual. |
| Identidad aprobada de Pokeno | Ka Roja con As Rojo sobre fondo transparente. El logo aparece en «Que empiece la fiesta», la tarjeta esmeralda y el menú de Pokeno. |
| Reuniones con pantalla compartida | Diseñar para jugar presencialmente; laptop compatible, teléfono horizontal prioritario para En la frente. |
| Identidad visual existente | Logos aprobados con estructura coherente; Impostor con tono rosa más rojizo; usar logos en «Que empiece la fiesta» y en los módulos. |
| Reglas adicionales configurables | No forzar penalización, intentos, cronómetro ni otras variantes; permitir ajustar la partida. |
| Palabras personalizadas reutilizables | Guardado explícito, categoría seleccionada o nueva y validación de duplicados. |
| Perfiles reutilizables | Distinguir eliminar a un jugador de la partida de borrar su perfil guardado. |
| GitHub público y Pages gratuito | URL https://alesangui28.github.io/sanchez-family-games/; no hay dominio comprado. |
| Compilaciones por destino | GitHub Pages sirve bajo `/sanchez-family-games/` y ChatGPT Sites sirve desde la raíz. Ambos usan el backend compartido y cada destino solicita su propia URL de retorno de Auth. |
| Supabase como backend compartido | Una fuente de datos de familia para las publicaciones, con Auth/RLS y modo local. |
| Migración React y TypeScript aprobada | Caracterizar el comportamiento y el diseño del original antes de incorporar React y Vite. |
| Referencia fijada a Git | Servir el commit `d5c4e099ed20687c38206c24571ea706da2313af` en pruebas para reproducir el original después de actualizar GitHub Pages. |
| Portada React y juegos en transición | Usar raíces DOM separadas para migrar por funcionalidad y mantener el mismo estado de sesión y partidas dentro de la aplicación. |
| Navegación con fragmentos | Permitir enlaces directos en GitHub Pages. Consumir primero el fragmento heredado de Supabase Auth. |
| Controladores de juego tipados | Separar flujo y datos visibles. Compartir turnos y reloj entre Mímica y Tabú, con cartas y penalizaciones específicas. |
| CI visual contra el original | Renderizar el commit fijado y el candidato en el mismo runner Linux. Las capturas reproducibles de Windows permanecen versionadas. |
| Supabase de desarrollo en origen separado | Usar una URL fija de loopback y una clave publicable local, aislando el almacenamiento del navegador y el retorno de Auth. |
| Separar interfaz, cliente y cola familiar | React consume una vista del servicio. La renovación de Auth y la cola por usuario y familia se prueban por separado y conservan las claves y formatos anteriores. |
| ChatGPT + VS Code | Ambos editan el repo con Git; documentación pública segura actúa como contexto compartido. |

Al decidir cambios futuros, registrar el motivo y distinguir decisiones aprobadas de propuestas. Evitar incluir datos privados.
