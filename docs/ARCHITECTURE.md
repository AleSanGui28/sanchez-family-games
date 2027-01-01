# Arquitectura

## Frontend actual

- En la rama de migración, `src/main.tsx` arranca React. La portada vive en `src/features/home/`, con estilos modulares para el encabezado y el menú de ocho juegos. Desde 760 px el menú usa dos columnas con Pokeno y Bomba de palabras en la misma fila. Los estilos compartidos se mantienen en `src/app/styles/legacy.css`.
- Vite resuelve los logos originales de `assets/` desde `src/shared/game-logos.ts` usando la base de cada compilación.
- `src/features/who-am-i/` renderiza en React la configuración, la guía y todas las pantallas de turno de ¿Quién soy?. Un adaptador entrega modelos de vista y acciones al módulo. Al salir, el router desmonta la raíz y detiene los efectos de la partida.
- Los cuatro juegos usan controladores TypeScript. ¿Quién soy? y el flujo de roles/votos de Impostor tienen controladores propios. Mímica y Tabú comparten el ciclo de reloj, pausa, turno y marcador, con diferencias explícitas para sus mazos y penalizaciones.
- `src/legacy/app.js` mantiene el banco, perfiles, ajustes y candidatos de mazo. Adapta esos datos a los controladores de juego y al servicio familiar. La ruta `#/familia` monta el panel React en la raíz de navegación.
- Los cuatro juegos se abren mediante rutas hash. Abrir directamente o recargar una ruta de juego muestra su configuración. El inicio lee el fragmento de Auth antes de montar el router.
- El detector de inclinación y la normalización de palabras son funciones TypeScript utilizadas por los juegos migrados.
- ¿Quién soy? mantiene rotación, desempates, recuperación y reloj en su controlador TypeScript. Sus listeners de orientación se retiran al abandonar la partida.
- bank contiene categorías y palabras (fácil/difícil) reutilizadas por ¿Quién soy?, Impostor y Mímica. Tabú define tarjetas propias con términos prohibidos. Las ampliaciones de ambos catálogos se mantienen en `src/shared/words/expanded-catalog.ts` y se incorporan sin reemplazar las entradas existentes. Los retos exclusivos de Mímica residen en `src/features/mime/actions.ts`, con dificultad y cantidad de actores explícitas. El controlador filtra el mazo al iniciar y al reponerlo según el tamaño de la partida y modalidad.
- El detector de inclinación usa eventos deviceorientation y calibración; hay controles alternativos. Los temporizadores usan plazos de tiempo y se detienen/reanudan sin perder el tiempo restante.
- LocalStorage mantiene perfiles, categorías/palabras personalizadas y datos de sesión/sincronización. No renombrar claves existentes sin un plan de migración. No almacenar secretos nuevos en el cliente.

## Diálogos compartidos

`src/shared/dialogs.ts` usa `dialog.showModal()` para las pantallas React y el módulo heredado. `confirmAction` devuelve la decisión y `showNotice` presenta un aviso. Los textos se insertan con `textContent`. Escape y la navegación del historial cancelan la acción. `src/main.tsx` captura los eventos `invalid` para mostrar el primer campo con errores. Los controladores pausan los turnos activos durante la confirmación de salida y conservan las pausas previas.

## Pokeno

`Results` llama a `showNotice` solo después de guardar la transición de partida en curso a finalizada con ganadores. `victoryMessage` selecciona la felicitación según el número de partida, los ganadores y la preferencia de humor.

`recordResult` aplica `finish` al registrar ganadores de la jugada de cierre en la partida actual en curso. El resultado y el avance de la campaña se guardan juntos.

`Round.results` guarda cada jugada por clave, con identificador y cantidad de cartones de cada ganador. `drawn` identifica la carta en el orden inmutable de la baraja. Una lista vacía indica premio no reclamado. `won` mantiene las marcas antiguas. `balance` y `Campaign.jokes` son opcionales. El repositorio comprueba la elegibilidad de cada ganador y los límites de cartones y cartas. `domain/statistics.ts` calcula la clasificación desde las participaciones guardadas. `domain/sayings.ts` selecciona frases por campaña, reconocimiento y partida para conservar la misma frase al recargar.

Los campos opcionales `openEnded`, `last` y `won` permiten recuperar campañas anteriores como campañas de duración fija. Los registros sin `won` se muestran como «Sin registro». El reinicio reutiliza la preparación y genera una baraja al volver a iniciar.

`restartCampaign` conserva el identificador y la lista actual de jugadores y reconstruye las partidas pendientes solo con sus reglas. En campañas sin límite conserva la primera modalidad. El borrado filtra por identificador en la biblioteca activa. Ambos cambios se guardan antes de actualizar la vista.

`DeckTable` comparte la presentación entre campaña y baraja libre. La mesa usa la altura dinámica de la ventana y dimensiona la carta según su contenedor, conservando la proporción 5:7. El ancho de los formularios y el menú se mantiene independiente.

La raíz del router monta `src/features/pokeno/` en `#/pokeno`, `#/pokeno/baraja` y `#/pokeno/campana/<id>`. Los cuatro módulos anteriores siguen pasando por el adaptador. Pokeno lee identificadores y nombres mediante `getPokenoProfiles` tras inicializar Auth. Un cambio de cuenta o familia vuelve a montar el módulo.

`domain/deck.ts` define el catálogo estable, Fisher-Yates con rechazo de enteros fuera del múltiplo uniforme y una fuente de enteros de 32 bits inyectable. La permutación y el número de extracciones determinan la carta visible, el historial y las restantes. Mantener el orden del catálogo o migrar los índices guardados.

`domain/campaign.ts` separa la lista editable de los participantes registrados al iniciar cada partida. `repository.ts` guarda las campañas y la baraja libre en LocalStorage bajo `pokeno-v1:local` o una clave por cuenta y familia. Cada cambio se escribe antes de mostrarlo. Se rechazan escrituras si el valor leído cambió en otra pestaña. Los datos de partida no pasan a la cola de Supabase.

## Datos compartidos

Supabase Auth + PostgreSQL. La migración original está en `supabase/migrations/`. El cliente `src/features/family/supabase-client.ts` conserva los contratos de Auth, REST y RPC y centraliza la renovación de sesión. `service.ts` coordina la familia activa, los datos y los reintentos. `repository.ts` conserva las claves locales, calcula los cambios y aplica las operaciones pendientes al leer. [Supabase local](../supabase/README.md)

- public.families: familias.
- public.family_members: pertenencia de usuarios autenticados.
- public.family_items: datos de cada familia, identificados por familia, tipo e identificador del elemento.
- game_private.family_invites: invitaciones privadas.
- RLS restringe las lecturas y escrituras a los miembros correspondientes. Las operaciones de familia/invitación usan funciones del backend.
- «Familia y datos» permite iniciar sesión, crear y unirse a familias, gestionar invitaciones y consultar el historial. La cola local se guarda por usuario y familia. El cambio de familia espera a que se envíen los cambios de la anterior, y las escrituras pendientes vuelven a intentarse al actualizar.
- Se comparten perfiles, categorías personalizadas, palabras, configuración de reglas e historial. El juego local sin iniciar sesión sigue disponible.
- Compartir datos persistentes no equivale a partidas multijugador en vivo. No prometer sincronización instantánea ni merge perfecto sin verificar el código y probarlo.
- El navegador solo debe contener una clave pública/publishable. No incluir claves service-role ni credenciales de usuarios. No deshabilitar RLS ni ampliar permisos como solución rápida.

## Publicación y desarrollo local

GitHub Pages publica main, sin dominio comprado. ChatGPT Sites tiene un despliegue separado, aunque puede apuntar al mismo backend. Un commit en GitHub no actualiza por sí solo ChatGPT Sites.

- `npm run build` genera `dist/` para GitHub Pages bajo `/sanchez-family-games/`. El workflow manual admite la compilación candidata y la reversión al original. Antes de fusionar la migración, cambiar la fuente de Pages a GitHub Actions.
- `npm run build:sites` genera `dist/` para la raíz del sitio existente de ChatGPT Sites. Cada compilación solicita su propia URL pública de retorno para Supabase Auth. Ambas URLs deben estar autorizadas en Supabase antes de publicar.

```bash
git clone https://github.com/AleSanGui28/sanchez-family-games.git
cd sanchez-family-games
npm ci
npm run dev
```

En la rama de migración, abrir http://127.0.0.1:5173/sanchez-family-games/. El original fijado se sirve con `node scripts/serve-original.mjs`. Probar movimiento en un teléfono real con HTTPS y los permisos necesarios.

## Migración aprobada

La rama de migración añade un servidor de pruebas que lee el HTML y los logos del commit original desde Git. Vitest carga el JavaScript original en un entorno aislado con almacenamiento en memoria. Playwright Test prueba la página con solicitudes externas bloqueadas.

El modo Vite `local-supabase` apunta a Auth y REST en loopback desde un origen separado. La prueba con Supabase real requiere una instancia local activa.

## ¡Justo a tiempo!

La ruta React `#/cronometro` monta `src/features/stopwatch/Stopwatch.tsx`. El reloj mide con `performance.now()` al iniciar y detener. Solo la vista del reloj visible usa `requestAnimationFrame`. Las metas fijas, escritas y aleatorias se expresan en centésimas enteras. `Teams.tsx` gestiona la configuración y presenta el marcador. El total combina puntos de rondas cerradas con las marcas de la ronda en curso. Los equipos y los intentos viven en memoria sin escribir en el almacenamiento familiar.

## Dado Mágico

La ruta React `#/dado-magico` monta `src/features/dice/MagicDice.tsx`. Cada dado usa una muestra independiente de `Math.random()` y seis caras en CSS 3D. La tirada bloquea los controles hasta mostrar el resultado y respeta la preferencia de movimiento reducido. Los dos marcadores viven en memoria.

## Bomba de palabras

La ruta React `#/bomba-de-palabras` monta `src/features/word-bomb/` tras inicializar Auth. `Setup` consume el adaptador de perfiles y equipos de `legacy/app.js`, los componentes compartidos PlayerRoster, TeamSetup y GameGuide y los nombres del banco. `config.ts` valida reglas. `challenges.ts` genera el conjunto elegible y mantiene los retos usados. Pokeno y la bomba comparten el muestreo uniforme de `shared/random.ts`.

`game.ts` procesa acciones y conserva una instantánea al inicio de ronda. `timer.ts` usa un plazo monotónico o una duración restante. `WordBomb.tsx` serializa las acciones contra el último estado, cancela el aviso al pausar o desmontar y limita el repintado del contador a la cuenta regresiva. `ProgressiveBomb.tsx` deriva cada fase del mismo plazo y cancela los avisos al pausar o salir. El tic-tac alterna dos tonos sin reiniciarse en cada pase. `readSettings` migra la opción anterior `visible` a `timerStyle` tanto en el navegador como en los ajustes familiares. `effects.ts` sintetiza el sonido con Web Audio y solicita vibración cuando existe.

`repository.ts` guarda reglas y los últimos 100 resultados en `word-bomb-v1:<ámbito>` por navegador, cuenta y familia o local. Con familia activa, el servicio existente guarda las reglas en settings y los resultados en history con identificador bomb. Incluyen integrantes, aciertos, errores y explosiones. Las palabras introducidas y el plazo del reloj solo existen en memoria.
