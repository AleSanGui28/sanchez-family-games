# Roadmap y pendientes

## Confirmados / pendientes de revisión

- [ ] Verificar la configuración de Site URL y redirect allowlist de Supabase Auth después del cambio a https://alesangui28.github.io/sanchez-family-games/. La redirección del frontend de GitHub ya fue actualizada; la configuración del backend quedó pendiente de verificar/ajustar. Requiere autorización para realizar cambios.
- [ ] Si hace falta, actualizar/publicar ChatGPT Sites por separado para que mantenga paridad con el repo y el enlace de autenticación. No hacerlo como efecto secundario de una edición documental.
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

## Propuestas, no aprobadas para implementar
- Considerar otros juegos familiares solo si el usuario los solicita.

## Flujo de trabajo compartido

Comenzar cada tarea leyendo AGENTS.md y la documentación relevante; inspeccionar el código actual. Actualizar la documentación con las decisiones nuevas antes del commit; hacer pull de GitHub antes de iniciar trabajo local. No registrar datos privados. Un cambio de documentación no debe cambiar las reglas de juego ni la configuración de Supabase.
