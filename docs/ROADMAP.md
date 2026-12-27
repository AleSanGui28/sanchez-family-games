# Roadmap y pendientes

## Confirmados / pendientes de revisión

- [ ] Verificar la configuración de Site URL y redirect allowlist de Supabase Auth después del cambio a https://alesangui28.github.io/sanchez-family-games/. La redirección del frontend de GitHub ya fue actualizada; la configuración del backend quedó pendiente de verificar/ajustar. Requiere autorización para realizar cambios.
- [ ] Si hace falta, actualizar/publicar ChatGPT Sites por separado para que mantenga paridad con el repo y el enlace de autenticación. No hacerlo como efecto secundario de una edición documental.
- [ ] Hacer pruebas de regresión de los cuatro módulos, especialmente sensores reales en horizontal, pausa, equipos, duplicados, perfiles y datos compartidos. No asumir cobertura de pruebas automatizadas.

## Propuestas, no aprobadas para implementar

- Modularizar index.html: separar CSS, JavaScript de juegos, funciones comunes, bancos de palabras y servicio de Supabase. Mantener las mismas funcionalidades, diseño, rutas de publicación y datos.
- Añadir pruebas automatizadas para reglas, temporizadores y normalización de palabras; definir una estrategia de pruebas de navegador antes de incorporar dependencias.
- Considerar otros juegos familiares solo si el usuario los solicita.

## Flujo de trabajo compartido

Comenzar cada tarea leyendo AGENTS.md y la documentación relevante; inspeccionar el código actual. Actualizar la documentación con las decisiones nuevas antes del commit; hacer pull de GitHub antes de iniciar trabajo local. No registrar datos privados. Un cambio de documentación no debe cambiar las reglas de juego ni la configuración de Supabase.
