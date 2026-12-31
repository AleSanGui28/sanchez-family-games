# Pruebas de la migración

## Referencia original

El servidor lee el HTML y los logos del commit `d5c4e099ed20687c38206c24571ea706da2313af` directamente de Git. Asegúrate de que el commit esté disponible si usas un clon superficial. Para inspeccionarlo en Playwright MCP, ejecuta `node scripts/serve-original.mjs` y abre `http://127.0.0.1:4179/`. Cierra este servidor antes de ejecutar Playwright Test, que administra su propio proceso.

| Comando | Alcance |
| --- | --- |
| `npm run test:unit` | Normalización, validación, claves de familia y calibración de inclinación. |
| `npm run test:integration` | Formatos anteriores, renovación de Auth y reintento de la cola con almacenamiento en memoria. |
| `npm run test:components` | Portada React con React Testing Library y jsdom. |
| `npm run test:coverage` | Cobertura Vitest de reglas puras y normalización con umbrales iniciales 80/75. |
| `npm run test:supabase` | Auth y RLS reales contra la instancia Supabase local. Puede crear datos ficticios. |
| `npm run test:e2e` | Partidas, controles, perfiles, guía y retorno de Auth simulado en Chromium, Firefox y WebKit. |
| `npm run test:visual` | Portada, pantallas de juego, acceso familiar e historial. Referencias de Chromium en Windows. |

El lockfile fija Vitest 5.1.2 y Playwright Test 1.66.1. La versión de Node para los comandos actuales está en `.node-version`. La cobertura actual se limita a reglas puras y normalización. Los reportes y artefactos de fallos se generan en rutas ignoradas por Git.

La ejecución inicial pasó 9 pruebas unitarias, 2 de integración con almacenamiento simulado, 7 escenarios E2E en cada uno de los tres navegadores y 9 comparaciones visuales en Chromium para Windows. Los recorridos E2E y visuales se probaron contra el commit original fijado.

El primer build React pasó 21 pruebas de Vitest, 8 escenarios E2E en cada navegador y las 9 referencias visuales originales. Playwright MCP comparó la portada original y la candidata en móvil, horizontal y laptop. Las dimensiones coincidieron y hubo como máximo cinco píxeles con diferencias menores por captura. El recorrido también abrió cada juego y volvió a la portada.

La fase de ¿Quién soy? añadió recorridos de equipos y recuperación, agotamiento de intentos, vencimiento del reloj, tiempo adicional y desempate, victoria por meta y deslizamiento en horizontal. Los cinco escenarios se ejecutaron también contra el original en Chromium. El candidato pasó 26 pruebas de Vitest, 42 E2E y 12 casos visuales. Estos últimos incluyen seis nuevas capturas para la guía, la palabra personalizada y los turnos en Clásico y En la frente. La guía se captura dentro del viewport para preservar la posición del diálogo modal. Playwright MCP comprobó también que salir de un turno activo y volver desde otro juego restaura la configuración sin errores.

La siguiente fase añadió casos de separación de roles, privacidad y desempate de votos, pausa con vencimiento, rotación de actores y términos prohibidos ocultos durante la pausa. Pasaron 39 pruebas de Vitest, 54 E2E y 15 casos visuales. La cobertura de reglas puras y normalización fue 95,16% en sentencias, 91,48% en ramas, 96% en funciones y 96,22% en líneas. Playwright MCP comparó los estados de entrega y voto de Impostor y partida y pausa de Mímica y Tabú. Las nuevas capturas se generaron desde el original.

La migración del panel familiar pasó 41 pruebas de Vitest, 57 E2E y 17 casos visuales. Con Playwright MCP se compararon el formulario móvil y el historial de la versión original y del candidato con cuentas ficticias. Las nuevas pruebas cubren renovación concurrente de sesión, reintento de la cola, invitación, importación y retorno al perfil local.

Supabase arrancó con Docker Desktop y WSL 2 en Windows. `npm run test:supabase` pasó con cuentas ficticias y PostgreSQL confirmó RLS en las cuatro tablas de datos familiares. Con Playwright MCP se crearon dos cuentas en sesiones aisladas, se guardó un perfil de ¿Quién soy? y se comprobó que la cuenta invitada podía verlo tras unirse a la familia y recargar el juego.

La vista previa de `npm run build:sites` cargó los logos desde la raíz y abrió ¿Quién soy? tras recargar su enlace directo. En Playwright MCP se interceptó el registro para comprobar la URL de retorno enviada a Supabase sin crear cuentas alojadas.

## Pokeno

`tests/unit/pokeno-statistics.test.mjs` verifica empates, rachas, participación, marcas antiguas y rotación de frases. `tests/e2e/pokeno.spec.mjs` cubre el registro de varios ganadores, la edición histórica, la preferencia de humor, el balance y la descarga de PNG en vista móvil simulada.

Ejecutar Vitest y, con el build de Pages generado y `PLAYWRIGHT_CANDIDATE=1`, ejecutar `npx playwright test tests/e2e/pokeno.spec.mjs`. Los escenarios cubren acceso, guía, recuperación, pausa, perfiles, campañas fijas y sin límite, selección de la última partida, jugadas ganadas, reinicio de partidas y campañas, borrado aislado, estados de casar, confirmaciones y las 52 extracciones. La comparación histórica de portada oculta la tarjeta y el logo de Pokeno para cotejar el contenido común. El recorrido de Pokeno comprueba por separado la carga y visibilidad del logo en la cabecera, la tarjeta y el menú del juego.

En la validación local pasaron 50 pruebas Vitest, 66 casos E2E en Chromium, Firefox y WebKit y 17 comparaciones visuales en Chromium. Playwright MCP comprobó una extracción sin conexión con la aplicación cargada y la recuperación al recargar tras reconectar. Las pruebas usan perfiles ficticios y vistas móviles simuladas.

## Comparación visual

Inspecciona original y candidato con Playwright MCP, usando la misma resolución y estado. Para probar el build del candidato, ejecuta `npm run build` y `npm run preview`. Luego establece `PLAYWRIGHT_TARGET_URL` a `http://127.0.0.1:4173/sanchez-family-games/` y ejecuta las suites E2E y visual. El escenario de navegación hash solo se ejecuta contra el candidato. Compara capturas en el mismo sistema operativo, con la misma versión de Chromium y las mismas fuentes.

También puedes usar `PLAYWRIGHT_CANDIDATE=1` con el build ya generado para que Playwright arranque y cierre su propia vista previa. En CI se renderiza primero el original en un directorio temporal del runner. El candidato compara contra esas capturas, con reportes separados para E2E y regresión visual.

La prueba regular requiere referencias existentes. Para generar referencias en otra plataforma, ejecuta `npx playwright test tests/visual --project=chromium --update-snapshots` contra el original y revisa las imágenes antes de incorporarlas. Las animaciones se desactivan durante las capturas. La referencia Linux se preparará en el entorno de CI.

## Límites

Las pruebas automatizadas de navegador bloquean solicitudes externas y simulan el retorno de Supabase. Para validar Auth y RLS reales, arranca [Supabase local](../supabase/README.md) y ejecuta `npm run test:supabase`. Falta comprobar la recuperación de la cola en un navegador conectado a esa base. Usa teléfonos físicos con HTTPS para comprobar permisos, calibración y gestos de En la frente.

## ¡Justo a tiempo!

`tests/e2e/stopwatch.spec.mjs` comprueba la puntuación con un reloj simulado, empates, acierto exacto, cambio de reto, validación de metas escritas, sorteo por ronda y modo a ciegas. Cubre puntuación, rotación, empate de cuatro equipos y revancha. También prueba los controles táctiles en horizontal y la salida durante un intento.

## Dado Mágico

`tests/e2e/dice.spec.mjs` cubre la guía, las tiradas de uno y dos dados, el bloqueo de controles, las predicciones, el marcador por reto y su reinicio en vistas móviles simuladas.
