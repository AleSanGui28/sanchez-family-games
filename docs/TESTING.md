# Pruebas de la migración

## Referencia original

El servidor lee el HTML y los logos del commit `d5c4e099ed20687c38206c24571ea706da2313af` directamente de Git. Asegúrate de que el commit esté disponible si usas un clon superficial. Para inspeccionarlo en Playwright MCP, ejecuta `node scripts/serve-original.mjs` y abre `http://127.0.0.1:4179/`. Cierra este servidor antes de ejecutar Playwright Test, que administra su propio proceso.

| Comando | Alcance |
| --- | --- |
| `npm run test:unit` | Normalización, validación, claves de familia y calibración de inclinación. |
| `npm run test:integration` | Lectura y escritura de formatos existentes con el código original y almacenamiento en memoria. |
| `npm run test:components` | Portada React con React Testing Library y jsdom. |
| `npm run test:e2e` | Partidas, controles, perfiles, guía y retorno de Auth simulado en Chromium, Firefox y WebKit. |
| `npm run test:visual` | Portada en cinco resoluciones y configuración de los cuatro juegos en laptop. Referencias de Chromium en Windows. |

El lockfile fija Vitest 5.1.2 y Playwright Test 1.66.1. La referencia inicial se ejecuta con Node 22.13.0. La cobertura de los módulos TypeScript se medirá cuando esos módulos existan. Los reportes y artefactos de fallos se generan en rutas ignoradas por Git.

La ejecución inicial pasó 9 pruebas unitarias, 2 de integración con almacenamiento simulado, 7 escenarios E2E en cada uno de los tres navegadores y 9 comparaciones visuales en Chromium para Windows. Los recorridos E2E y visuales se probaron contra el commit original fijado.

El primer build React pasó 21 pruebas de Vitest, 8 escenarios E2E en cada navegador y las 9 referencias visuales originales. Playwright MCP comparó la portada original y la candidata en móvil, horizontal y laptop. Las dimensiones coincidieron y hubo como máximo cinco píxeles con diferencias menores por captura. El recorrido también abrió cada juego y volvió a la portada.

La fase de ¿Quién soy? añadió recorridos de equipos y recuperación, agotamiento de intentos, vencimiento del reloj, tiempo adicional y desempate, victoria por meta y deslizamiento en horizontal. Los cinco escenarios se ejecutaron también contra el original en Chromium. El candidato pasó 26 pruebas de Vitest, 42 E2E y 12 casos visuales. Estos últimos incluyen seis nuevas capturas para la guía, la palabra personalizada y los turnos en Clásico y En la frente. La guía se captura dentro del viewport para preservar la posición del diálogo modal. Playwright MCP comprobó también que salir de un turno activo y volver desde otro juego restaura la configuración sin errores.

## Comparación visual

Inspecciona original y candidato con Playwright MCP, usando la misma resolución y estado. Para probar el build del candidato, ejecuta `npm run build` y `npm run preview`. Luego establece `PLAYWRIGHT_TARGET_URL` a `http://127.0.0.1:4173/sanchez-family-games/` y ejecuta las suites E2E y visual. El escenario de navegación hash solo se ejecuta contra el candidato. Compara capturas en el mismo sistema operativo, con la misma versión de Chromium y las mismas fuentes.

La prueba regular requiere referencias existentes. Para generar referencias en otra plataforma, ejecuta `npx playwright test tests/visual --project=chromium --update-snapshots` contra el original y revisa las imágenes antes de incorporarlas. Las animaciones se desactivan durante las capturas. La referencia Linux se preparará en el entorno de CI.

## Límites

Las pruebas de navegador bloquean las solicitudes externas. El retorno de Supabase usa tokens ficticios y respuestas interceptadas. Para validar RLS y sincronización reales, arranca [Supabase local](../supabase/README.md), conecta el frontend de desarrollo y usa cuentas ficticias en dos familias para verificar permisos cruzados y recuperación de la cola. Usa teléfonos físicos con HTTPS para comprobar permisos, calibración y gestos de En la frente. Faltan escenarios de reglas avanzadas y equipos.
