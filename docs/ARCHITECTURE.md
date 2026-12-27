# Arquitectura

## Frontend actual

- index.html contiene HTML, CSS, JavaScript nativo, bancos de palabras, navegación y toda la lógica de juego. No hay un framework ni un proceso de build necesario para ejecutar este archivo.
- assets/ contiene los logos utilizados por los juegos. Mantener rutas relativas para compatibilidad con GitHub Pages.
- La aplicación renderiza vistas en el DOM mediante funciones JavaScript; cada juego conserva su propio estado de partida, temporizador y funciones de renderizado. La portada usa renderHome y la configuración usa renderSetup, renderImpostorSetup, renderMimeSetup y renderTabooSetup.
- ¿Quién soy? usa state, clock, startGame, resolveWord, advanceTurn y funciones de pausa/reanudación.
- Mímica usa mimeGame, mimeSettings, mimeClock y su propio flujo. Tabú usa tabooGame, tabooSettings, tabooClock y tabooCards. Impostor usa impostorGame, impostorSettings y su reloj de discusión.
- bank contiene categorías y palabras (fácil/difícil) reutilizadas por ¿Quién soy?, Impostor y Mímica. Tabú define tarjetas propias con términos prohibidos.
- El detector de inclinación usa eventos deviceorientation y calibración; hay controles alternativos. Los temporizadores usan plazos de tiempo y se detienen/reanudan sin perder el tiempo restante.
- LocalStorage mantiene perfiles, categorías/palabras personalizadas y datos de sesión/sincronización. No renombrar claves existentes sin un plan de migración. No almacenar secretos nuevos en el cliente.

## Datos compartidos

Supabase Auth + PostgreSQL. La migración original está en `supabase/migrations/`. El frontend usa peticiones REST y RPC mediante funciones cloud* y la configuración CLOUD_CONFIG. La configuración de [Supabase local](../supabase/README.md) permite crear una base independiente para desarrollo y aplicar ese esquema. No copiar valores de credenciales a documentación.

- public.families: familias.
- public.family_members: pertenencia de usuarios autenticados.
- public.family_items: datos de cada familia, identificados por familia, tipo e identificador del elemento.
- game_private.family_invites: invitaciones privadas.
- RLS restringe las lecturas y escrituras a los miembros correspondientes. Las operaciones de familia/invitación usan funciones del backend.
- La sección «Familia y datos» permite iniciar sesión, crear/unirse a una familia, seleccionar familia y gestionar la sincronización/importación de datos locales. Hay cola local de cambios para enviar al backend.
- Se comparten perfiles, categorías personalizadas, palabras, configuración de reglas e historial. El juego local sin iniciar sesión sigue disponible.
- Compartir datos persistentes no equivale a partidas multijugador en vivo. No prometer sincronización instantánea ni merge perfecto sin verificar el código y probarlo.
- El navegador solo debe contener una clave pública/publishable. No incluir claves service-role ni credenciales de usuarios. No deshabilitar RLS ni ampliar permisos como solución rápida.

## Publicación y desarrollo local

GitHub Pages publica main, sin dominio comprado. ChatGPT Sites tiene un despliegue separado, aunque puede apuntar al mismo backend. Un commit en GitHub no actualiza por sí solo ChatGPT Sites.

```bash
git clone https://github.com/AleSanGui28/sanchez-family-games.git
cd sanchez-family-games
python -m http.server 8000
```

Abrir http://localhost:8000 y editar con VS Code. Puede utilizarse Live Server como alternativa. Probar movimiento en un teléfono real con HTTPS y los permisos necesarios.

## Migración aprobada

La rama de migración añade un servidor de pruebas que lee el HTML y los logos del commit original desde Git. Vitest carga el JavaScript original en un entorno aislado con almacenamiento en memoria. Playwright Test prueba la página con solicitudes externas bloqueadas.

La aplicación sigue en `index.html` durante esta fase. El plan contempla React, TypeScript estricto, Vite y módulos por funcionalidad, con estado de partida local y adaptadores compatibles para los datos existentes.
