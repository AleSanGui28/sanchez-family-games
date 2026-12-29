# Publicación y reversión

La rama de migración genera el candidato en `dist/` con `npm run build`. Para probarlo localmente usa `npm run preview` en la ruta `/sanchez-family-games/`. Las rutas hash mantienen los enlaces directos en Pages.

El workflow de publicación se ejecuta manualmente desde `main`. Antes de usarlo, revisa el CI y solicita aprobación para integrar y publicar la versión candidata. Los cambios de fuente de publicación en GitHub Pages requieren autorización. La publicación de ChatGPT Sites se maneja por separado. [Guía de Vite para GitHub Pages](https://vite.dev/guide/static-deploy.html#github-pages)

Para preparar la reversión, `npm run build:original` reconstruye la portada original y sus cuatro logos desde el commit fijado en Git. Si se autoriza una reversión después de publicar el candidato, selecciona `original` en el workflow manual para servir ese artefacto en la misma URL. Los formatos existentes de almacenamiento y el esquema de familia se mantienen.
