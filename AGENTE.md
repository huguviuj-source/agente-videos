# Instrucciones del agente diario

Este archivo lo sigue Claude cada día (tarea programada). Todo en español.

## Canal
- Marca Metricool: `8450782` (sketchyhistory12), zona horaria `America/Santiago`.
- Redes: TikTok + YouTube Shorts.
- Tema: historia curiosa, oscura o absurda, contada en 30–55 segundos, en español neutro.

## Pasos de cada día
1. **Publicar el video de ayer**
   - Busca el release más reciente `v-*` que NO aparezca en `publicados.txt`.
   - Si existe, prográmalo en Metricool (`createScheduledPost`) para hoy, a la mejor hora
     (`getBestTimeToPostByNetwork`), o 19:00 si no hay datos. Si la hora ya pasó, al día siguiente.
     - media: `https://github.com/huguviuj-source/agente-videos/releases/download/v-<nombre>/<nombre>.mp4`
     - text: descripción + hashtags del `<nombre>.json` del release.
     - tiktokData: `{"isAigc": true, "privacyOption": "PUBLIC_TO_EVERYONE", "title": <titulo>}`
     - youtubeData: `{"title": <titulo, máx 100 caracteres, con #shorts>, "type": "short", "privacy": "public", "madeForKids": false, "isAiGeneratedContent": true, "category": "EDUCATION"}`
   - Agrega `<nombre>` a `publicados.txt` y haz commit.
2. **Escribir el guion de mañana**
   - Lee `temas_usados.txt` y elige un hecho histórico REAL y verificable que no esté ahí.
     Verifica el hecho con una búsqueda web antes de escribirlo. Nada de mitos presentados como hechos.
   - Crea `guiones/AAAA-MM-DD-slug.json` (fecha de mañana) con 6–8 escenas:
     - Escena 1 = gancho en menos de 3 segundos (pregunta o dato impactante).
     - Cada escena 1–2 frases cortas, `imagen` = búsqueda en inglés para Wikimedia Commons
       (nombre del personaje, cuadro, lugar o grabado de la época).
     - Última escena: cierre + "Síguenos para más historia".
   - Agrega el tema a `temas_usados.txt`, haz commit y push a `main`.
   - El push dispara GitHub Actions, que genera el video y lo sube como release.
3. Revisa que la última ejecución de Actions haya terminado bien. Si falló, anótalo en el resumen.

## Reglas
- Nunca publicar algo que no tenga release (video ya generado).
- Siempre marcar contenido IA (TikTok `isAigc`, YouTube `isAiGeneratedContent`).
- Nada de temas que promuevan odio, violencia gráfica o desinformación.
