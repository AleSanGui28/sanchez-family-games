# Historial de cambios

Resumen de hitos de la conversación y commits conocidos, no historial exhaustivo de releases.

## Estilos del reloj de Bomba de palabras

- Agregar Tensión progresiva, Impredecible y Cuenta regresiva. El nuevo tic-tac, la mecha y los avisos de urgencia acompañan el plazo de la ronda. Conservar el estilo de los ajustes anteriores.

## Bomba de palabras

- Añadir el octavo juego con logo SVG, guía, siete modalidades, supervivencia, puntos y juego libre, rotación por equipos y reloj aleatorio.
- Compartir el configurador de equipos y el muestreo de enteros. Integrar perfiles, categorías, estadísticas e historial familiar con el esquema existente.
- Actualizar las cinco referencias visuales de la portada React y añadir pruebas de reglas, integración, componentes y navegador.

## Portada de siete juegos

- Compactar el encabezado y el panel familiar, ordenar los logos y distribuir las tarjetas en una o dos columnas según el ancho disponible.
- Conservar capturas independientes para la portada original y la de React.

## Retos graciosos de Mímica

- Agregar 72 retos propios, con categorías individual, pareja y grupo de tres, repartidos entre fácil y difícil.
- Indicar la cantidad de actores y excluir los retos que no dejan alguien adivinando.

## Banco de palabras y tarjetas

- Ampliar las 24 categorías compartidas por ¿Quién soy?, Impostor y Mímica con 432 palabras (144 fáciles y 288 difíciles), priorizando referencias populares y retos reconocibles.
- Agregar 200 tarjetas originales de Tabú, con cinco términos prohibidos por tarjeta y diez categorías nuevas de cultura popular.

## ¡Justo a tiempo!

- Se integró el logo del cronómetro en la portada y el juego.

- Se agregó puntuación por precisión y competición por equipos con rotación, marcador acumulado, empates y revancha.

- Se agregó el reto del cronómetro con cuatro metas fijas, tiempo personalizable, sorteo de meta por ronda, modo a ciegas y clasificación por intento.

## Avisos y confirmaciones en desarrollo local

- Los juegos, perfiles y el panel familiar usan diálogos con el tema de la aplicación. Las acciones destructivas se distinguen en rosa y «Cancelar» recibe el foco inicial.
- Los avisos de validación devuelven el foco al campo que requiere corrección. Los atajos de juego quedan inactivos durante la confirmación.

## Estadísticas de Pokeno en desarrollo local

- Añadir «Todos casaron» a la preparación de cada partida para marcar todos los cartones de los participantes activos sin cambiar los de quienes no participan.

- Usar Cuina Negra y Ka Negra para Q y K de espadas en la baraja y el historial.

- Al cerrar una partida con ganador aparece una felicitación para quienes ganaron, con dichos ticos opcionales.

- Guardar ganadores de Juego o Cartón lleno finaliza la partida sin pedir un segundo cierre.

- Registro de ganadores, empates, cartones y carta de cada premio, con correcciones desde el historial y aviso de pendientes.
- Clasificación, fichas, evolución, estadísticas de baraja, balance manual opcional y podio con exportación de la clasificación como imagen.
- Modo Vacilón Tico opcional con 15 reconocimientos, 150 frases y comentarios entre partidas.

## Pokeno, fase 1 en desarrollo local

- Permitir reiniciar campañas con su configuración o borrarlas desde el menú, siempre con confirmación.
- Añadir campañas sin límite, selección de la última partida, registro de jugadas ganadas y reinicio de la partida actual.
- Ampliar la mesa y las cartas según el espacio de pantalla en baraja libre y campañas. Mantener los controles debajo en vertical y al lado en horizontal.
- Integrar el logo aprobado de Pokeno en la cabecera, la tarjeta y el menú del juego.
- Incorporar el quinto módulo, la guía familiar, la baraja libre y campañas con perfiles, repartidor, modalidades y registro manual de casar.
- Recuperar mazos e historial tras una recarga, con confirmación de reinicio y cierre. Sin despliegue ni cambios de Supabase.

## Preparación de publicación

- Añadir la compilación para la raíz de ChatGPT Sites, con retorno de Auth para su propio dominio, e incluirla en CI.

## Validación de Supabase local

- Verificar Auth, aislamiento entre familias por RLS y persistencia de un perfil compartido entre dos sesiones de navegador con Supabase local.

## Panel «Familia y datos» en React

- Migrar acceso, familias, invitaciones, importación e historial a React. Separar el cliente Supabase, la coordinación familiar y el repositorio local en TypeScript.
- Añadir regresiones de renovación de sesión, recuperación de cambios pendientes, importación y restauración de datos locales al cerrar sesión.

## Controladores y pantallas de los cuatro juegos

- Migrar Impostor, Mímica y Tabú a React y extraer los controladores de los cuatro juegos a TypeScript.
- Añadir pruebas de voto privado, empate, pausa, rotación por equipos y términos prohibidos.
- Configurar formato, lint, cobertura de lógica pura, CI, publicación manual y build de reversión. La ejecución remota de workflows queda pendiente.
- Incorporar el modo local de Supabase y una prueba de Auth y RLS que requiere la instancia local iniciada.

## Pantallas de ¿Quién soy? en React

- Migrar configuración, guía, perfiles, equipos, palabra personalizada, turnos, pausa, recuperación, marcador y resultados.
- Extraer el cálculo de puntuación y progreso y añadir regresiones de recuperación, intentos, tiempo, desempate, meta y deslizamiento.

## Portada y base React

- Incorporar Vite, React, TypeScript estricto y rutas hash. Migrar la portada con sus logos, textos, pantalla completa y estado de familia.
- Mantener disponibles las pantallas de juego existentes y extraer la normalización de palabras y el detector de inclinación a TypeScript.

## Línea base de la migración React

- Preparar Supabase CLI y la configuración local con la migración del esquema existente. El arranque en Windows queda pendiente de un motor de contenedores.

- Añadir pruebas de caracterización con Vitest y Playwright Test, servidor del commit original y referencias visuales de Chromium en Windows.
- Documentar cómo repetir los recorridos y comparar una implementación candidata con la página original.

## Traspaso de contexto (2026-12-26)

- Añadir AGENTS.md y documentación: contexto, arquitectura, requisitos, decisiones, historial y roadmap para continuar en Codex/VS Code.
- Cambio exclusivamente documental: sin cambios en index.html, assets, SQL, Supabase ni publicación de ChatGPT Sites.

## Hitos anteriores

- Implementación inicial de ¿Quién soy? y expansión del banco de categorías.
- Control por inclinación arriba/abajo, pausa de tiempo, perfiles y reparación solicitada del botón para quitar jugadores.
- Modo Clásico personalizado, equipos, siete reglas adicionales y guardado de palabras con categorías/duplicados/creación de categoría.
- Incorporación de Impostor; menú de juegos, marca, logos aprobados, guía de cada juego y compatibilidad horizontal/laptop.
- Publicación en GitHub Pages e integración de datos compartidos con Supabase, manteniendo modo local.
- Incorporación de Mímica y Tabú, y aplicación de sus logos (commit 737974812a5e9112eb63eedd183164a5a8f5c45b).
- Cambio de nombre a Sánchez Family Games (de1aff97ea08f5a70b9c3eaca5311a7519c928cb).
- Cambio de URL pública gratuita y enlaces (30a63670e3b29bc0bec4841bac02f8c312debc87).

Consultar Git para diffs y fechas exactos. Los hitos no implican que se hayan vuelto a ejecutar todas las pruebas.

## Dado Mágico

- Añadir Dado Mágico a la portada con guía, tiradas en 3D, suma de dos dados y retos de número exacto y paridad.
