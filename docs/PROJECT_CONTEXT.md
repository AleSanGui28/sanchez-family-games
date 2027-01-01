# Contexto del proyecto y traspaso a Codex

Este documento resume las decisiones relevantes de la conversación donde se creó Sánchez Family Games. No es una transcripción de los chats privados. Se contrastó el estado del proyecto con index.html, README.md y family_data_access.sql en el repositorio (base: 30a63670e3b29bc0bec4841bac02f8c312debc87).

## Objetivo

Crear una aplicación web de juegos familiares para reuniones presenciales, usando una pantalla compartida (celular o laptop). El proyecto empezó como ¿Quién soy? y evolucionó a una colección de juegos. El nombre actual es **Sánchez Family Games**; antes se llamaba SanGui Family Games. La colección incluye ¿Quién soy?, Impostor, Mímica, Tabú y, en la rama de desarrollo, [Pokeno](games/POKENO.md) para cartones físicos y ¡Justo a tiempo! para jugar con el cronómetro en modo libre o por equipos. Dado Mágico permite lanzar uno o dos dados o jugar a predecir un resultado.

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
9. Tras el traspaso documental se aprobó la migración a React y TypeScript. La rama fija el original y contiene la portada, los cuatro juegos y el panel familiar en React. El cliente Supabase y la persistencia local están separados en TypeScript, con un adaptador para el banco y ajustes existentes.

## Preferencias de colaboración

- Código en inglés; interfaz de la app en español.
- Cuando se pidan solo ideas o una vista previa, no modificar la aplicación.
- Conservar los logos, diseño y funcionalidades aprobados salvo petición expresa.
- Mantener el alojamiento gratuito; no comprar un dominio.
- Actualizar los documentos relevantes al hacer cambios en cualquiera de las interfaces de desarrollo. Después, usar commit/push y pull para compartir tanto el código como el contexto.
- El repo es público: no añadir datos personales, credenciales ni la conversación privada completa.

## Bomba de palabras

El reloj ofrece Tensión progresiva, Impredecible y Cuenta regresiva. El octavo juego usa una única pantalla y validación oral de la mesa, salvo el registro de palabras encadenadas. Usa el selector común de jugadores, equipos, categorías familiares y el servicio de historial. Las rondas se juegan en memoria. La incorporación en la rama de desarrollo no implica publicación ni cambios de esquema.

## Estado actual y límites

En desarrollo local, Pokeno permite registrar ganadores por jugada y consultar estadísticas acumuladas. Las campañas anteriores admiten completar ganadores desde el historial. El modo Vacilón Tico se configura por campaña.

La fase 1 de Pokeno se desarrolla en React y TypeScript en una rama independiente. Usa almacenamiento local por navegador y contexto familiar. Su incorporación no implica publicar cambios ni modificar el esquema de Supabase. Consulta [REQUIREMENTS.md](REQUIREMENTS.md) para los flujos de juego.

Consulta [ROADMAP.md](ROADMAP.md) antes de empezar mejoras.
