# Roadmap y pendientes

## Confirmados / pendientes de revisión

- [ ] Confirmar que Supabase Auth permite las URLs de retorno `https://alesangui28.github.io/sanchez-family-games/` y `https://quien-soy-ale.justcarrot128.chatgpt.site/`. Verificar un enlace real de confirmación en cada sitio al publicar.
- [ ] Cambiar la fuente de GitHub Pages a GitHub Actions antes del merge y ejecutar el workflow manual de publicación desde `main`.
- [ ] Publicar la compilación raíz en el proyecto existente de ChatGPT Sites a partir del mismo commit de lanzamiento.
- [x] Confirmar en Supabase alojado las tablas de familia, RLS activo y las firmas RPC que usa el frontend. La migración local crea un esquema desde cero y el backend alojado ya tiene esas tablas.
- [ ] Hacer pruebas de regresión de los cuatro módulos, especialmente sensores reales en horizontal, pausa, equipos, duplicados, perfiles y datos compartidos. No asumir cobertura de pruebas automatizadas.

## Migración React aprobada

- [x] Fijar el original y preparar pruebas iniciales de caracterización y regresión visual en Windows.
- [x] Incorporar React, TypeScript estricto y Vite. Migrar la portada y validar su paridad.
- [x] Migrar configuración, guía y pantallas de partida de ¿Quién soy? a React y comparar con el original.
- [x] Migrar Impostor, Mímica y Tabú y extraer los cuatro controladores a TypeScript.
- [x] Preparar calidad, cobertura inicial, CI y publicación manual con reversión.
- [x] Migrar el panel familiar y separar el cliente y repositorio de datos.
- [x] Validar Auth, RLS y sincronización de perfiles entre dos sesiones con Supabase local.
- [ ] Validar en el navegador la recuperación de cambios pendientes tras perder y recuperar la conexión a Supabase local.
- [ ] Probar sensores físicos y ampliar cobertura del flujo completo. Ejecutar CI en GitHub y solicitar autorización de publicación.

## Pokeno

- [x] Aprobar e integrar el logo de Pokeno.
- [ ] Validar en una mesa real con cartones físicos.
- [ ] Evaluar la digitalización cuando estén disponibles los cartones del juego. La automatización de jugadas y desempates queda para una decisión futura.

## Propuestas, no aprobadas para implementar
- Considerar otros juegos familiares solo si el usuario los solicita.

## Flujo de trabajo compartido

Comenzar cada tarea leyendo AGENTS.md y la documentación relevante; inspeccionar el código actual. Actualizar la documentación con las decisiones nuevas antes del commit; hacer pull de GitHub antes de iniciar trabajo local. No registrar datos privados. Un cambio de documentación no debe cambiar las reglas de juego ni la configuración de Supabase.

## ¡Justo a tiempo!

- [ ] Probar el control táctil en teléfonos físicos.
- [x] Integrar el logo de ¡Justo a tiempo! en la cabecera, la tarjeta y el cronómetro.

## Dado Mágico

- [ ] Comprobar la fluidez del giro en 3D en teléfonos físicos.

## Bomba de palabras

- [ ] Probar la claridad del tic-tac en ambientes ruidosos, vibración, teclado de encadenadas y cambios de aplicación en teléfonos físicos iOS y Android.
- [ ] Contrastar los tiempos y la dificultad de los desafíos en partidas familiares.
