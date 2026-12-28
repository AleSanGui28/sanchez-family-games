# Arquitectura

## Frontend actual

- En la rama de migración, `src/main.tsx` arranca React. La portada vive en `src/features/home/`, con estilos modulares para el bloque principal y estilos compatibles en `src/app/styles/legacy.css`.
- Vite resuelve los logos originales de `assets/` desde `src/shared/game-logos.ts` usando la base `/sanchez-family-games/`.
- `src/features/who-am-i/` renderiza en React la configuración, la guía y todas las pantallas de turno de ¿Quién soy?. Un adaptador entrega modelos de vista y acciones al módulo. Al salir, el router desmonta la raíz y detiene los efectos de la partida.
- Los cuatro juegos usan controladores TypeScript. ¿Quién soy? y el flujo de roles/votos de Impostor tienen controladores propios. Mímica y Tabú comparten el ciclo de reloj, pausa, turno y marcador, con diferencias explícitas para sus mazos y penalizaciones.
- `src/legacy/app.js` mantiene el banco, perfiles, ajustes, candidatos de mazo y servicios y panel de familia. Entrega configuraciones a cada controlador y conserva las claves de almacenamiento y formatos de historial. React y el panel heredado se montan de forma excluyente en el contenedor de juego.
- Los cuatro juegos se abren mediante rutas hash. Abrir directamente o recargar una ruta de juego muestra su configuración. El inicio lee el fragmento de Auth antes de montar el router.
- El detector de inclinación y la normalización de palabras ya son funciones TypeScript utilizadas por los juegos originales.
- ¿Quién soy? mantiene rotación, desempates, recuperación y reloj en su controlador TypeScript. Sus listeners de orientación se retiran al abandonar la partida.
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
npm ci
npm run dev
```

En la rama de migración, abrir http://127.0.0.1:5173/sanchez-family-games/. El original fijado se sirve con `node scripts/serve-original.mjs`. Probar movimiento en un teléfono real con HTTPS y los permisos necesarios.

## Migración aprobada

La rama de migración añade un servidor de pruebas que lee el HTML y los logos del commit original desde Git. Vitest carga el JavaScript original en un entorno aislado con almacenamiento en memoria. Playwright Test prueba la página con solicitudes externas bloqueadas.

Queda migrar el panel familiar y separar los servicios y repositorios de datos restantes. El modo Vite `local-supabase` apunta a Auth y REST en loopback desde un origen separado.
