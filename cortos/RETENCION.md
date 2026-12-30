# Retención: que nadie salte el video (pedido de martin, 2026-12-08)

La meta es que la gente vea el corto completo y lo repita. Esta guía junta lo que dice la investigación sobre por qué alguien
se queda o desliza, y cómo aplicarlo en cada corto. **Es obligatoria en cada corto nuevo**, junto con las reglas de la skill
`cartoon-audio-short` (gancho con una paradoja dicha como hecho, escalada, giro y remate irónico al final).

## Lo que sabemos
- **Se decide en 1–3 segundos.** En un estudio con datos donados de usuarios de TikTok, el 24 % de las vistas se salta antes
  del primer 20 % del video y el 40 % antes de la mitad. Solo el 45 % llega al final ([arXiv 2301.04945](https://arxiv.org/abs/2301.04945)).
  YouTube muestra el corto a un grupo chico y lo empuja solo si pocos lo deslizan ("Viewed vs swiped away") y lo ven hasta el final.
- **Lo que hace deslizar:** partir con una introducción ("Hoy les cuento…", una fecha, un saludo), un primer cuadro quieto
  o confuso, más de ~4 s sin que nada cambie, frases de relleno, que el gancho prometa algo que el video no entrega, y un
  final que se alarga después del remate.
- **Lo que retiene:** una brecha de curiosidad abierta en la primera frase que solo se cierra al final, un primer cuadro con
  algo raro y en movimiento, cambios visuales cada 2–4 s, nuevos "ganchos" a mitad del video, subtítulos (muchos ven sin
  sonido), y un final que empalma con el inicio para que el video se repita solo (cada repetición cuenta como vista).
- **Duración:** los cortos de ~20–35 s tienen las tasas de video completo más altas. Mantener el guion en 85–110 palabras.

## El primer segundo y medio (medido con nuestros cortos, 2026-12-30)
Comparando 18 cortos ya publicados, lo que más separó a los que retienen gente en YouTube de los que no fue **cuándo la imagen entera ya es otra**.
La meta de cada corto: que se queden 8 de cada 10 personas.
1. **Otra imagen antes de 1,0 s, nunca después de 1,3 s:** corte, zoom fuerte o vuelo de cámara.
2. **Movimiento de 11 o más** entre 0 y 1,5 s.
3. **Que se mueva lo grande** (la cámara o el protagonista), no muchos objetos chicos.
4. **Nadie posando:** el primer cuadro se describe con un verbo de acción (corre, vuela, cae). Si abre Don Pancho, la cámara lo deja antes de 0,8 s.
5. **La frase parte por lo raro**, no por el lugar ni la fecha, y lo raro se dice antes de 1,5 s (es la regla con menos respaldo).

Las reglas 1 y 2 se miden con `tools/comienzo.py` antes del borrador completo, y el corto no sigue si fallan:
`node render.mjs <slug> /tmp/ini 0-60 --scale 0.25 --procs 3 && python3 tools/comienzo.py /tmp/ini ../<slug>/words.json`
- **Lo que no alcanza por sí solo:** cara grande, cara de susto, pregunta literal o un famoso. Todos tienen ejemplos en contra.
- **En TikTok** el comienzo no explicó las vistas: los dos éxitos fueron los que la gente miró por más segundos. Ahí mandan el tema y que la historia no afloje.
- Son pocos videos y salió de mirarlos a ellos mismos: se revisa con cada corto nuevo (ver "Una mejora por semana" en `EQUIPO.md`).

## Lo que hacen los canales con nuestro mismo formato (estudio del 2026-12-30)
Se miraron 9 cortos de 5 canales que ponen personajes dibujados en un mundo 3D (6 éxitos y 3 fracasos). La animación sola no explica las vistas: con la misma técnica un canal
tiene videos de 38 millones y de 187 mil. Los fracasos se quedan en un solo color y casi siempre en un solo lugar. Se toma la técnica, nunca guiones, personajes ni escenas.
1. **Mapa de lugares y luz antes de animar:** máximo 8 s en el mismo lugar y color. Si el tema pide un solo lugar, 12 encuadres distintos o más.
2. **Una mano o un objeto de cerca cada 5 a 6 s**, justo en lo que explica la historia (el guante en la atajada, el billete en el zapato).
3. **Una o dos reacciones enormes por corto**, que se entiendan de lejos y sin sonido: la cabeza cambia de color, sale humo, tiembla, transpira.
4. **Cada palabra importante hace aparecer algo** (un cartel que cae, un número, un objeto del tamaño de la cabeza).
5. **Lo más espectacular en los últimos 3 s**, y el video termina 0,3 s después de la última palabra (reemplaza el "se sostiene ~1 s" de antes).
6. **Subtítulo siempre a la misma altura** (73 %): lo hace `tools/subs.py`; si avisa más de 5 cambios, se corrige el encuadre.
- **En prueba, todavía no es regla:** viajar con la cámara en vez de cortar dentro de un mismo lugar (10 a 14 cortes por corto). Se prueba en un corto y se compara; nuestros dos mejores cortan rápido.
- **En lo que ya vamos adelante y no hay que perder:** Don Pancho habla y actúa, es el mismo en todos los cortos, y los objetos tienen buena textura.

## 1. Elegir la historia (puntaje, mínimo 22 de 30)
Antes de escribir, puntúa el tema de 1 a 5 en cada punto y anótalo en `cortos/TEMAS.md`:
1. **"¿Qué?"**: se puede decir en una frase que suena imposible o absurda ("Un niño de 7 años encontró un dinosaurio que no debería existir").
2. **Peligro o conflicto**: alguien arriesga la vida, el honor o todo; hay un rival, un monstruo, el mar, el tiempo.
3. **Espectáculo visual**: persecuciones, rescates, tormentas, animales, fuego, cosas gigantes. Cosas que el motor anima bien.
4. **Emoción**: humor, injusticia, valentía, miedo, ternura (perros, gatos, niños).
5. **Giro final**: el remate da vuelta el gancho y deja ganas de comentarlo o compartirlo.
6. **Orgullo o identidad chilena**: "esto pasó en Chile y casi nadie lo sabe".
Evita los temas "de libro" sin personaje (fechas, instituciones, explicar cómo funciona algo sin nadie en peligro).
Prefiere: sobrevivientes, rescates, animales legendarios, inventos locos, desastres con héroes, récords, misterios
y leyendas de miedo (diciendo "cuenta la leyenda").

## 2. Guion (85–110 palabras, 25–35 s)
- **Primera frase = gancho** (máx. ~2 s, sin introducción, sin fecha al principio): la paradoja o el dato imposible.
  Debe abrir una pregunta que solo se responde en la última frase.
- **Cada 6–8 s un re-gancho**: "Pero…", "Y ahí empeoró", un número sorprendente, un giro. Cada paso sube lo que está en juego.
- Detalles concretos (números, objetos, nombres de lugares), nada genérico. Frases de 8–15 palabras, chilenas y habladas.
- **Última frase = remate** que cierra la pregunta del gancho **y empalma con la primera frase** para que la repetición
  se sienta natural (ej.: termina en "…donde nunca estuvo." y el video vuelve a "En Chile hay una isla…").
- Nada después del remate: sin "síguenos", sin despedida.

## 3. Imagen y ritmo (`story.js`)
- **Cuadro 0**: el momento más raro o espectacular, con un personaje expresivo y la cámara ya moviéndose. Nunca un plano vacío.
- **Algo cambia cada 2–4 s** (plano nuevo, movimiento de cámara, acción, efecto). Nunca más de ~4 s quieto.
  Un corto de 30 s lleva **10–14 planos o golpes visuales**.
- **Cada palabra clave tiene su reacción** 0–3 cuadros antes (ya es regla), y cada re-gancho lleva un "golpe":
  latigazo de cámara, flash, zoom, sacudida o un efecto de sonido.
- **Caras y subtítulos**: el texto ya se corre solo para no tapar caras (`tools/subs.py`). Ayúdalo: deja la cara en la mitad de arriba.
- **Cerca y con gente**: en ningún momento más de 4 s sin una cara que se lea (5,5 % del alto o más). Los planos generales entran con dron y
  terminan cerca. Nada de cielo, mar o suelo vacío llenando el cuadro. De noche, siempre algo que ilumine.
- **Gente con vida**: cara nueva en cada frase (`E.cara`), Don Pancho mueve la boca cuando cuenta (`E.hablar`).
- **Estructuras y objetos con detalle en TODOS los videos** (regla de martin): nada de cajas lisas. Ventanas, marcos,
  molduras, tablas, techos con tejas, letreros legibles, plantas, rocas, gente o animales al fondo, humo, agua que se
  mueve, luces encendidas según la hora. Usa `K.edificio`, `K.farol`, `K.fuego`, palmas, helechos y texturas pintadas.
- **Final**: el remate cae en la última palabra con el golpe visual, termina 0,3 s después y el último plano se parece al
  primero (mismo lugar o personaje, normalmente Don Pancho) para que el bucle se note poco.
- Sonido: efecto propio (`sonidos.py`) en cada re-gancho y en cada acción que se ve, nunca el mismo barrido en todos los cortes; la música se corta en el remate (ya es regla).

## 4. Prueba del espectador (obligatoria, pedido de martin 2026-12-22)
Antes de subir `story.js`:
1. `node render.mjs <slug> /tmp/borrador paso6 --scale 0.25 --procs 3` (1 a 2 minutos) y
   `python3 tools/espectador.py /tmp/borrador ../<slug>/words.json ../<slug>/guion.txt`.
2. Mira la hoja del borrador de corrido, como alguien que va pasando videos, y contesta con honestidad: ¿qué pregunta abre en los primeros 2 s?,
   ¿en qué segundo lo pasaría?, ¿se lo mandaría a un amigo?, ¿el final sorprende?
3. Con menos de 80 puntos, un problema GRAVE o una respuesta mala: arregla la historia y repite. No se publica "porque ya está hecho".
4. La nota queda en la descripción del release y va en el resumen del día.
Calibrado con cortos ya publicados: Viejito Pascuero 90 (pasa), Mocha Dick 60 (cuadros vacíos y gente chica), Año Nuevo en el Mar 54 (oscuro y vacío).

## 5. Medir (todos los días, 2 minutos)
- La tabla está en `/mnt/project-files/agente-videos/evaluaciones.csv` (privada). Cada corto tiene la nota del evaluador y sus resultados reales de TikTok a los 3 y a los 7 días:
  vistas, me gusta y compartidos (Metricool `getAnalyticsDataByMetrics`, marca `8450782`: `TKPO02` fecha, `TKPO05` texto, `TKPO07` vistas, `TKPO08` me gusta,
  `TKPO09` comentarios, `TKPO10` compartidos; piden desde y hasta con hora, ej. `2026-12-08T00:00:00-03:00`). Metricool no entrega la retención de TikTok ni los videos de YouTube uno por uno:
  si el Chrome de martin está conectado, se leen (solo leer) en YouTube Studio ("Se quedaron para mirar") y TikTok Studio (tiempo promedio visto).
- Mira **compartidos por cada 1.000 vistas**: depende menos de la suerte que las vistas.
- Cada 10 cortos nuevos, compara el orden del evaluador con el orden real. Si no se parecen, ajusta las notas de `EVALUADOR.md` y dilo en el resumen.
- Las vistas del canal nunca se le muestran al evaluador.

Fuentes: [estudio de TikTok con datos donados](https://arxiv.org/abs/2301.04945), [vidIQ: algoritmo de Shorts 2026](https://vidiq.com/blog/post/youtube-shorts-algorithm/),
[vidIQ: cortos en bucle](https://vidiq.com/blog/post/double-youtube-watch-time-looping-shorts/),
[OpusClip: duración y formato para retención](https://www.opus.pro/blog/tiktok-length-format-retention-data),
[Hook engineering, primeros 3 s](https://dev.to/bulkdl/hook-engineering-the-science-of-the-first-3-seconds-in-short-form-video-2026-2jp9).
Las cifras de blogs de creadores son orientativas; el estudio de arXiv es el dato más sólido.
