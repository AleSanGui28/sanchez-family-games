# SanGui Family Games

Juegos familiares para compartir una pantalla: ¿Quién soy? (clásico y en la frente) e Impostor.

## Desarrollo local

Aplicación estática con HTML, CSS y JavaScript, sin dependencias ni servidor de backend.

```bash
git clone https://github.com/AleSanGui28/sangui-family-games.git
cd sangui-family-games
python -m http.server 8000
```

Abre http://localhost:8000 en el navegador. Para editar, abre la carpeta en VS Code (`code .`).

## Archivos

- `index.html`: interfaz, reglas, categorías y lógica de juego.
- `assets/`: logos originales.
- `.nojekyll`: publicación estática mediante GitHub Pages.

## Publicación

GitHub Pages: https://alesangui28.github.io/sangui-family-games/

ChatGPT Sites: https://quien-soy-ale.justcarrot128.chatgpt.site

Los perfiles y palabras personalizadas se guardan en el almacenamiento local del navegador; no se transfieren entre dispositivos ni entre dominios. Los sensores de inclinación requieren HTTPS en móviles y permiso del navegador.

Los cambios en la rama de publicación de GitHub Pages se despliegan automáticamente allí. ChatGPT Sites es una publicación separada; los cambios deben sincronizarse y publicarse también en esa plataforma.
