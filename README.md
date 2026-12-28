# Sánchez Family Games

Juegos familiares para una pantalla: ¿Quién soy?, Impostor, Mímica y Tabú.

## Desarrollo local

```bash
git clone https://github.com/AleSanGui28/sanchez-family-games.git
cd sanchez-family-games
npm ci
npm run dev
```

En la rama de migración, abre http://127.0.0.1:5173/sanchez-family-games/. Usa `npm run build` y `npm run preview` para probar el build estático bajo el mismo subdirectorio que GitHub Pages.

## Pruebas de caracterización

Con la versión de Node.js indicada en `.node-version`:

```bash
npm ci
npx playwright install chromium firefox webkit
npm test
npm run lint
npm run format:check
npm run test:coverage
npm run test:e2e
npm run test:visual
```

Consulta [la guía de pruebas](docs/TESTING.md) para reproducir el original y comparar capturas.

## Datos compartidos

- El frontend estático utiliza Supabase Auth y PostgreSQL.
- Inicia sesión, crea una familia o únete con un código de invitación.
- Los perfiles, categorías, palabras, reglas e historial se comparten dentro de la familia.
- El modo local sigue disponible. Importa datos del navegador desde Familia y datos.
- Las políticas RLS limitan el acceso a miembros; nunca coloques claves privadas en el frontend.
- El esquema está en [supabase/migrations](supabase/migrations). Consulta [Supabase local](supabase/README.md) para configurar un backend aislado de desarrollo.
- El registro por correo depende de la configuración de correo de Supabase.

## Publicación

- GitHub Pages: https://alesangui28.github.io/sanchez-family-games/
- ChatGPT Sites: https://quien-soy-ale.justcarrot128.chatgpt.site

Ambos frontends apuntan a la misma base de datos. GitHub Pages se despliega desde main; ChatGPT Sites requiere publicación separada. Los sensores de inclinación requieren HTTPS y permisos del navegador.

Consulta [publicación y reversión](docs/DEPLOYMENT.md) para la rama de migración.
