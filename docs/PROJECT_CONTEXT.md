# Contexto del proyecto y traspaso a Codex

Este documento resume las decisiones relevantes de la conversación donde se creó Sánchez Family Games. No es una transcripción de los chats privados. Se contrastó el estado del proyecto con index.html, README.md y family_data_access.sql en el repositorio (base: 30a63670e3b29bc0bec4841bac02f8c312debc87).

## Objetivo

Crear una aplicación web de juegos familiares para reuniones presenciales, usando una pantalla compartida (celular o laptop). El proyecto empezó como ¿Quién soy? y evolucionó a una colección de juegos. El nombre actual es **Sánchez Family Games**; antes se llamaba SanGui Family Games. Los cuatro juegos existentes son ¿Quién soy?, Impostor, Mímica y Tabú.

El usuario quiere poder abrir la aplicación desde ChatGPT o un enlace público gratuito, mantener su código en GitHub y continuar el desarrollo en VS Code con GitHub Desktop/Codex. La intención es que las distintas publicaciones compartan los datos de una misma familia, en vez de mantener bases independientes. Esto no implica que una partida en curso se sincronice en tiempo real entre dispositivos.

## Referencias

- Repo público: https://github.com/AleSanGui28/sanchez-family-games
- GitHub Pages: https://alesangui28.github.io/sanchez-family-games/
- ChatGPT Sites: https://quien-soy-ale.justcarrot128.chatgpt.site
- Rama de publicación de GitHub Pages: main.
- Backend compartido: Supabase (Auth y PostgreSQL).

## Cómo surgieron los requisitos

1. ¿Quién soy? funcional, con modalidad Clásico y En la frente. En teléfono, inclinar hacia arriba suma un punto; hacia abajo pasa la palabra. Ampliar categorías y palabras.
2. Añadir pausa del reloj, perfiles reutilizables y corregir el botón para quitar jugadores de la partida (no borrar el perfil).
3. En Clásico permitir escribir la palabra secreta; añadir modalidad por equipos y reglas opcionales: intentos limitados, tiempo limitado, tiempo adicional, penalización, recuperar palabra, desempate automático y victoria por puntos.
4. En la pantalla de palabra personalizada, seleccionar categoría, crear una nueva categoría y guardar la palabra si no existe.
5. Incorporar Impostor como segundo juego, cambiar la portada y el nombre de la aplicación; luego incorporar Mímica y Tabú.
6. Diseñar logos originales y coherentes. Se pidió mostrar los logos nuevos antes de aplicarlos. Para Impostor se aprobó un tono rosa más rojizo. Usar esos logos también en la sección «Que empiece la fiesta» de la portada.
7. Añadir un botón «Cómo jugar» con guía detallada y pasos de cada juego. Hacer que En la frente funcione especialmente bien con el teléfono en horizontal, sin perder compatibilidad con laptop.
8. Publicar el código en GitHub y usar una URL gratuita; compartir los datos mediante Supabase. Renombrar posteriormente el proyecto a Sánchez Family Games y ajustar el enlace público.
9. Mantener intacta la app mientras se prepara documentación para compartir el contexto con Codex de VS Code. Después se aprobó la migración a React y TypeScript. La rama de migración fija el original, añade pruebas de caracterización e incorpora una portada React que conecta con los cuatro juegos originales mediante rutas hash.

## Preferencias de colaboración

- Código en inglés; interfaz de la app en español.
- Cuando se pidan solo ideas o una vista previa, no modificar la aplicación.
- Conservar los logos, diseño y funcionalidades aprobados salvo petición expresa.
- Mantener el alojamiento gratuito; no comprar un dominio.
- Actualizar los documentos relevantes al hacer cambios en cualquiera de las interfaces de desarrollo. Después, usar commit/push y pull para compartir tanto el código como el contexto.
- El repo es público: no añadir datos personales, credenciales ni la conversación privada completa.

## Estado actual y límites

La app pública cargó correctamente con los cuatro juegos tras su renombrado. Los archivos de código contienen las reglas y controles descritos en [REQUIREMENTS.md](REQUIREMENTS.md). La implementación está concentrada en index.html, con imágenes externas dentro de assets y migración SQL independiente. La redirección de autenticación de Supabase tras el cambio de URL se dejó pendiente de verificar y ajustar si hace falta; ChatGPT Sites puede requerir otra publicación. No se han realizado pruebas de todos los flujos en este traspaso documental.

Consulta [ROADMAP.md](ROADMAP.md) antes de empezar mejoras.
