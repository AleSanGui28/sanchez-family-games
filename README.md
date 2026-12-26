# Sánchez Family Games

Juegos familiares para una pantalla: ¿Quién soy?, Impostor, Mímica y Tabú.

## Desarrollo local

```bash
git clone https://github.com/AleSanGui28/sanchez-family-games.git
cd sanchez-family-games
python -m http.server 8000
```

Abre http://localhost:8000. Para editar en VS Code: `code .`.

## Datos compartidos

- El frontend estático utiliza Supabase Auth y PostgreSQL.
- Inicia sesión, crea una familia o únete con un código de invitación.
- Los perfiles, categorías, palabras, reglas e historial se comparten dentro de la familia.
- El modo local sigue disponible. Importa datos del navegador desde Familia y datos.
- Las políticas RLS limitan el acceso a miembros; nunca coloques claves privadas en el frontend.
- `family_data_access.sql` contiene la migración del esquema.
- El registro por correo depende de la configuración de correo de Supabase.

## Publicación

- GitHub Pages: https://alesangui28.github.io/sanchez-family-games/
- ChatGPT Sites: https://quien-soy-ale.justcarrot128.chatgpt.site

Ambos frontends apuntan a la misma base de datos. GitHub Pages se despliega desde main; ChatGPT Sites requiere publicación separada. Los sensores de inclinación requieren HTTPS y permisos del navegador.
