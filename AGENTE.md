# Instrucciones del agente diario (cortos animados de Chile)

Este archivo lo sigue Claude cada día (tarea programada). Todo en español.

## Canal
- Marca Metricool: `8450782` (sketchyhistory12), zona horaria `America/Santiago`.
- Redes: TikTok + YouTube Shorts.
- Formato: **corto animado** con la skill `cartoon-audio-short` (personajes 2D cartoon en un mundo 3D toon,
  cámaras que se deslizan, música y efectos muy por debajo de la voz: ver `mix.py`, pedido de martin 2026-12-30). El kit de esa skill NO viene en su carpeta:
  el motor está en `cortos/motor/` (ver `cortos/MOTOR.md`). Usa la skill como guía de guion y planos.
- Tema: **siempre de Chile y de hoy** (regla de martin 2026-12-22): famosos, cantantes, artistas, deporte, noticias y virales que la gente
  está comentando. No solo historia: máximo 2 de cada 7 cortos son históricos o leyendas. Lista y reglas en `cortos/TEMAS.md`.
- Voz: **ElevenLabs, "Rodrigo - Spanish Entertainment Host"** (`Ol36Ik3IUXEnXKMyM7Sr`), Multilingual v2, velocidad 1.2,
  estabilidad 0.45, similitud 0.75, estilo 0, speaker boost. La genera GitHub Actions con el secreto `ELEVENLABS_API_KEY`
  (`cortos/motor/voz.py`, devuelve tiempos por palabra). Si `words.json` no dice `"motor": "elevenlabs"`, la voz está
  pendiente: NO renderices ni publiques ese corto y avisa en el resumen (falta la clave o créditos).
- Voz subida a mano por martin (mp3 de ElevenLabs con esa misma voz): cópiala a `cortos/<slug>/voice.mp3` y corre
  `python3 cortos/motor/tools/align.py cortos/<slug>/voice.mp3 cortos/<slug>/guion.txt cortos/<slug>/words.json`
  (tiempos por frase con silencios + guion; marca `"fuente": "manual"` y "Voz de cortos" no la pisa). Revisa la tabla que imprime.

## Calendario de la semana (desde el 2026-12-30)
martin dejó el canal a cargo del equipo, con la meta de monetizar sin bajar la calidad. **Tres cortos por semana, mejor hechos, en vez de uno diario.** Esto manda sobre
"cada día" en el resto de este archivo y en la tarea programada.

| Día | Qué se hace | Qué se publica (18:00) |
|---|---|---|
| Lunes | tablero para martin y corto del martes | |
| Martes | Temas: noticias del momento para el corto del jueves | **Esto lo viviste:** algo que casi todo chileno reconoce de su casa, colegio, barrio o trabajo |
| Miércoles | corto del jueves | |
| Jueves | Comunidad: lee los comentarios de la semana | **El tema de la semana:** famoso, artista o noticia de la que todos hablan |
| Viernes | corto del sábado | |
| Sábado | solo comprobar que se publicó | **Chile en la cancha:** fútbol o deporte con un ángulo chileno, con dibujos propios |
| Domingo | Estadísticas y Temas: qué funcionó, una mejora para probar y tres candidatos por corto | |

- Si aparece una noticia muy grande, se hace ese día y se corre el corto que tocaba: el orden cambia, la cantidad no.
- El corto se programa en Metricool apenas pasa la evaluación final, para el día siguiente a las 18:00.
- Los días sin corto, **no hagas un corto**: haz la tarea del día con un solo agente. Si no hay nada que martin deba saber, no le escribas.
- Si un tema de costumbres coincide con una fecha (Fiestas Patrias, Navidad), se publica el mismo día de la fecha.
- Voz: revisa los créditos antes de cada corto. Cada uno gasta unos 540; reparte los que queden hasta la fecha en que se renuevan.

## El equipo (pedido de martin 2026-12-23, obligatorio)
Cada corto lo hace un equipo: tú eres el **director**, tres **animadores** trabajan a la vez en planos distintos y un **evaluador** nuevo, que no sabe cómo se hizo, revisa el guion,
el borrador y el video final. martin pidió varios agentes de forma permanente, así que lanza los agentes sin preguntar. Pasos, reglas y encargos: `cortos/EQUIPO.md`, que también dice quién controla cada parte del canal. La calidad no baja: si no
alcanza el tiempo, se atrasa la publicación.

## Pasos de un día con corto
1. **Publicar el último corto terminado**
   - **Un solo video por día:** antes de publicar, mira en Metricool (`getScheduledPosts` de hoy) si ya hay un post
     programado o publicado para hoy. Si lo hay, hoy NO publiques otro (deja el release para mañana) y sigue con el paso 2.
   - Busca el release más reciente cuyo tag empiece con `v-corto-` y que NO esté en `publicados.txt` (ignora tags con `prueba`;
     un renglón con `*` como `v-corto-selkirk-*` cubre todos los tags de ese slug).
   - Comprueba que la URL del `.mp4` responde con `curl -s -o /dev/null -r 0-100 -L -w "%{http_code}"` → 200 o 206 (no uses HEAD: da 401 en el redireccionamiento).
   - **Evaluación final:** si ese release no tiene su nota final en `/mnt/project-files/agente-videos/evaluaciones.csv`, bájalo y dáselo a un evaluador nuevo (`cortos/EVALUADOR.md`, momento 3).
     Con `publicar`, sigue. Con un problema grave, no se publica hoy: se arregla en el paso 2 y se avisa a martin en una línea.
   - Prográmalo en Metricool (`createScheduledPost`) para hoy a la mejor hora (`getBestTimeToPostByNetwork`),
     o 19:00 si no hay datos; si ya pasó, mañana.
     - media: `https://github.com/huguviuj-source/agente-videos/releases/download/<tag>/<slug>.mp4`
     - text: `descripcion` de `cortos/<slug>/meta.json` en `main` (si no existe, la del `<slug>.json` del release).
     - tiktokData: `{"isAigc": true, "privacyOption": "PUBLIC_TO_EVERYONE", "title": <titulo>}`
     - youtubeData: `{"title": <titulo, máx 100 caracteres>, "type": "short", "privacy": "public", "madeForKids": false, "isAiGeneratedContent": true, "category": "EDUCATION"}`
   - Agrega el tag a `publicados.txt`, commit y push.
   - **Mide** (sección 5 de `cortos/RETENCION.md`): agrega a la tabla los resultados reales de los cortos que cumplieron 3 o 7 días.
2. **Hacer el corto siguiente**
   - **Lee y aplica `cortos/RETENCION.md`** (pedido de martin: historias que atrapen y retención hasta el final).
   - **Primero busca lo que se comenta hoy en Chile** (los 5 frentes de `cortos/TEMAS.md`: música y artistas, deporte, famosos y TV,
     noticias, virales), agrega los 2 o 3 mejores temas con puntaje y enlaces, y toma el pendiente con **más puntaje total**
     (entretención + interés + actualidad). Los de fecha 📅 solo en las 3 semanas antes de su fecha.
   - Vuelve a verificar los hechos el mismo día en 2 fuentes o más y sigue las reglas de **personas reales** de `cortos/TEMAS.md`.
     Si es leyenda, dilo ("cuenta la leyenda").
   - Crea `cortos/<slug>/guion.txt` (25–35 s ≈ 85–110 palabras; gancho sin introducción en la primera frase, un re-gancho
     cada 6–8 s, remate irónico al final que empalme con la primera frase para el bucle; números escritos con letras) y `cortos/<slug>/meta.json` (`titulo`, `descripcion`, `"motor": "elevenlabs"`).
     - `titulo`: corto y con gancho, máx ~60 caracteres, termina en `#shorts`.
     - `descripcion` (regla de martin): SIEMPRE una sola frase corta (máx ~90 caracteres, con un emoji) seguida de
       6–8 hashtags: `#chile` (y `#historiadechile` solo si es histórico) + 3–4 del tema (nombre del artista, deporte o noticia) + `#curiosidades #shorts #parati` (o `#leyendas` si es leyenda). **Siempre `#parati`** (pedido de martin 2026-12-09).
   - **El primer segundo y medio** (obligatorio desde 2026-12-30): las cinco reglas de `cortos/RETENCION.md`, medidas con `tools/comienzo.py` antes del borrador completo.
   - **Evaluador, momento 1 (antes de gastar créditos de voz):** pásale los tres temas con más puntaje; ver `cortos/EQUIPO.md`, paso 1.
   - **Voz (con el conector de ElevenLabs, el camino normal):**
     1. `creative_generate_speech` con el texto de `guion.txt`, `model_id: eleven_multilingual_v2`,
        `voice_id: Ol36Ik3IUXEnXKMyM7Sr`, `generations_count: 1`. Antes revisa créditos con `account_get_usage`
        (si no alcanzan, NO generes: avisa en el resumen).
        Mejor: crea el nodo, pon `creative_update_node` con `model_parameters: {"voice_id": "Ol36Ik3IUXEnXKMyM7Sr",
        "language_code": "es", "voice_settings": {"speed": 1.2, "stability": 0.45, "similarity_boost": 0.75, "style": 0, "use_speaker_boost": true}}`
        y luego `creative_run_flow_nodes` (generations_count 1). Nunca repitas una generación para reintentar.
     2. Espera con `creative_get_flow_run_status` hasta `all_completed`. Toma de `media[0]` el `url` y los `words`.
     3. Escribe `cortos/<slug>/voz_eleven.json` = `{"url": <url>, "words": <words tal cual>, "voice_id": ..., "model_id": ..., "duracion": <duration_secs>}`
        y haz push. La nube del agente no puede bajar el mp3: GitHub Actions ("Voz de cortos") lo baja y escribe
        `voice.mp3` + `words.json` en ~1 min (la url firmada vence en ~2 h). Haz `git pull` hasta que estén.
     Cada corto de ~40 s gasta ~650 créditos de ElevenLabs; mantén el guion en 85–110 palabras.
   - **Look (pedido de martin, referencia RicksClips):** usa `export const LOOK = "suave"` con personajes **dibujados planos**
     (cartas 2D en `actors`, estilo de dibujo "rick": cabeza blanca redonda, contorno negro, piernas y brazos de palo,
     ropa con `pattern` rayas/puntos/cuadros, pelo dibujado `hairStyle` lado/chasquilla; es el estilo por defecto del look suave).
     No uses `K.Monito` (personajes 3D): martin quiere mantener el dibujo plano.
   - **Cada oficio con su ropa** (regla de martin, 2026-12-09): si el guion menciona a alguien por su oficio (arqueólogo, minero, soldado, marinero, médico, pescador, huaso, carabinero, cura...), su carta lleva la vestimenta reconocible de ese oficio (sombrero, casco, uniforme, delantal, bata, herramientas en la mano). La ropa va con detalle (costuras, bolsillos, insignias, cinturón, botas, texturas y accesorios del oficio), no una polera lisa de otro color. Si toonbase no tiene la prenda, se dibuja con ese nivel de detalle.
   - **Personaje fijo del canal: Don Pancho** (elegido por martin). Aparece en TODOS los cortos como narrador/presentador
     (por ejemplo abre el video con el gancho y vuelve en el remate): `{ outfit: E.DON_PANCHO, seed: 4, s: 0.85 }`.
     No le cambies la ropa ni los colores; sí sus expresiones y gestos.
   - **Ritmo y detalle** (pedido de martin, ver `cortos/RETENCION.md`): cuadro 0 con lo más raro y la cámara ya en movimiento,
     algo cambia cada 2–4 s (10–14 planos o golpes en 30 s), caras fuera de la franja central de los subtítulos, y
     **estructuras y objetos con detalle en todos los videos** (nada de cajas lisas: ventanas, molduras, tablas, tejas,
     letreros, plantas, vida al fondo).
   - **Suelos y objetos con calidad tipo RicksClips** (pedido de martin 2026-12-09): todo suelo que la cámara vea de cerca
     se hace con `cortos/motor/web/suelos.js` (`S.pasto` tupido que se mece, `S.camino`, `S.via`, `S.tierra`, `S.arena`,
     `S.adoquines`, `S.vereda`, `S.tablas`, `S.pedregal`) y los objetos con `S.arbol` (cientos de hojas), `S.rocas`,
     `S.cerco` (alambre o tablas), `S.paredRoca` (minas, quebradas, cañones con estratos), `S.caja` con letras, `S.barril`,
     `S.linterna`. Nunca un plano liso de color bajo los personajes. Ver MOTOR.md y el ejemplo `cortos/_pruebas/suelos/story.js`.
   - **Más detalle en todo** (pedido de martin 2026-12-13, comparando con RicksClips): montañas con `S.montana` /
     `S.cordillera` según la zona (andes, verde, cerro, desierto con estratos, volcan), nubes 3D (`E.cloud`), agua que refleja
     el cielo (`E.water`), llanos de fondo con `S.llano` (nunca un plano de un color hasta el horizonte), animales con
     `animales.js` (`AN.animal("llama" | "guanaco" | "caballo" | "vaca" | ...)` y `AN.condor`, animados en cada cuadro) y
     personas con oficio vestidas con `E.OFICIOS.<oficio>` (o con las claves de ropa nuevas: cuello, chaleco, reflectivo,
     insignia, estetoscopio, gorros explorador/minero/kepi/bombero...). Ver MOTOR.md, sección "Paisaje, animales y ropa".
     Antes de renderizar, mira las fotos de prueba y compáralas con las capturas de Ricks: si algo se ve más pobre (cerros
     lisos, animales de esferas, ropa lisa), mejóralo antes de seguir.
   - **Animales y movimiento** (pedido de martin 2026-12-14): usa los animales de `animales.js` (v2 con anatomía) y muévelos
     con `a.userData.vel(modo)` para que las patas no patinen. Ningún personaje se queda tieso: `E.vivo` en reposo, `E.paso`
     para caminar (arranca y frena suave) y `E.gesto` en cada reacción del guion (sorpresa, risa, asiente, niega, salto, golpe,
     giro), 0–3 cuadros antes de la palabra. Detalle en `cortos/MOTOR.md` → "Movimiento de personajes".
   - **Animales de una sola pieza y personas pose a pose** (pedido de martin 2026-12-14: "que se vean rellenos, de una sola
     forma" y "compara con otros creadores"): `AN.animal` ya arma cada animal como UN cuerpo liso con huesos (no lo cambies por
     esferas o tubos sueltos). Las personas que hablan cambian de pose cada 1–3 s y la sostienen, con manos que hacen cosas:
     `E.poses(f, claves)` + `opts.brazos` (jarra, explica, senala, cruzados, menton, boca, cabeza, encoge, arriba, celebra).
     Elige la pose según lo que dice el guion (duda → menton, sorpresa → boca, exagerar → encoge, mostrar algo → senala).
   - **Luz según la hora de la historia** (pedido de martin): elige `light` según cuándo pasa cada escena (mañana, mediodía,
     tarde, atardecer, noche) y, si hay faroles, velas, fuego o ventanas, que se vean encendidos (`K.farol`, `K.fuego`,
     `E.luz`, `E.brillo`; ver MOTOR.md). Edificios con `frente` hacia la calle para que tengan locales y balcones. Escenarios llenos de cosas (instancias: autos, casas, contenedores, gente caminando) y cámaras tipo dron que bajan
     sin cortar del plano general al plano medio. Ejemplo del look: `cortos/_pruebas/look/story.js`. Guía: `cortos/MOTOR.md`.
     Las escenas de prueba van en `cortos/_pruebas/` (nunca en `cortos/<slug>/`, porque eso se renderiza y se publica).
   - **Personas reales parecidas** (pedido de martin 2026-12-23): antes de dibujar a alguien, mira fotos de prensa suyas y copia pelo, barba, tono de piel, ropa, número y colores de ese día.
     Pelo afro corto `hairStyle: "rizos"`, barba `beard` + `beardStyle: "corta"`, `medalla`, bandera en los hombros `capa`. Si falta un rasgo, se agrega a `toonbase.js`. Ejemplo: `cortos/_pruebas/parecido`.
   - Escribe el corto en partes, con los tres animadores a la vez (`cortos/EQUIPO.md`; plantilla `cortos/_pruebas/equipo/`: `base.js`, `story.js` y un `parteN.js` por animador):
     un plano por frase, cada reacción 0–3 cuadros antes de su palabra (tiempos en `words.json`, cuadro = t × 30;
     no copies el bloque `WARP` del Riñihuazo, que solo existe porque ese corto se re-sincronizó a una voz nueva),
     `TOTAL` = duración de la voz × 30 redondeado, `CUES` de efectos y `MUSIC.stop` en la frase del remate.
   - Revisa el look: `cd cortos/motor && npm install && node render.mjs <slug> /tmp/st "<cuadros>" --scale 0.5`
     y `python3 tools/sheet.py /tmp/st /tmp/hoja.jpg`. Mira la hoja y corrige encuadres (cámara dentro de cerros o casas,
     personajes fuera del cuadro vertical, texto espejado).
   - **Prueba del espectador (obligatoria, pedido de martin 2026-12-22):** ANTES de subir `story.js`, sigue la sección 4 de `cortos/RETENCION.md`
     (`tools/espectador.py`). Con menos de 80 o un problema GRAVE no se sube: se arregla y se prueba de nuevo. Es solo la revisión técnica (a Vozinha le dio 100 con la copa pegada al pelo):
     después va siempre el **evaluador, momento 2**. Con `arreglar`, corrige lo grave; máximo dos vueltas.
   - **Objetos muy realistas y detallados** (pedido de martin 2026-12-22, obligatorio): todo objeto de un plano medio o cercano sale de `cortos/motor/web/objetos.js`
     (unos 50: mesa puesta, copa, pelota, micrófono, guitarra, auto, micro, cámara de TV, maleta...) o se arma con `materiales.js`; nada de cajas o cilindros lisos cerca de la cámara.
     En cada escena, al menos un plano cercano que luzca el objeto protagonista. Los personajes siguen dibujados planos. Guía: `cortos/MOTOR.md`, "Objetos realistas".
   - **Técnicas de imagen** (pedido de martin 2026-12-23): en cada corto usa partículas en los golpes y ambientes, vidrio real en los planos cercanos de vasos y botellas, cantos redondeados, sombras suaves
     y un `color` elegido por emoción. Guía: `cortos/MOTOR.md`, "Técnicas de imagen".
   - **Actualidad y vida** (pedido de martin 2026-12-22): estadios, conciertos, TV y público con `cortos/motor/web/actualidad.js`; caras con `E.cara`,
     Don Pancho hablando con `E.hablar`, cámaras con `E.toma`. Ver MOTOR.md, "Luz, caras, voz y cámara" y "Actualidad".
   - **Sonido propio** (pedido de martin 2026-12-22): efectos de `cortos/motor/sonidos.py` elegidos por lo que se ve, firma `pancho` cuando entra Don Pancho,
     `remate` en la última palabra, y un `estilo` de música distinto al del corto anterior. Ver MOTOR.md, "Sonido propio". Nada de efectos de bancos.
   - Subtítulos palabra por palabra (regla de martin): los pone solo "Render corto animado" con `tools/subs.py`
     (desde `words.json` + `guion.txt`). No escribas texto de subtítulos en `story.js`.
   - Push de `story.js`: GitHub Actions ("Render corto animado") renderiza en paralelo y publica el release `v-corto-<slug>-<fecha>` (16 máquinas con 3 navegadores cada una).
   - Marca el tema como hecho en `cortos/TEMAS.md`.
3. Revisa que la última ejecución de "Render corto animado" haya terminado bien; si falló, revisa el log y corrige.
   Si fallaron solo el sonido o el video final (job "terminar") y los cuadros salieron bien, no renderices de nuevo: corrige y sube
   `cortos/<slug>/terminar.txt` con el id de esa ejecución; "Terminar corto (reusar cuadros)" arma el video y el release (los cuadros duran 3 días).

## Reglas
- Nunca publicar algo que no tenga release.
- Siempre marcar contenido IA (TikTok `isAigc`, YouTube `isAiGeneratedContent`).
- Historias originales; personas reales solo según las reglas de `cortos/TEMAS.md` (figuras públicas, hechos en 2 fuentes, sin frases
  inventadas ni vida privada). Nada de logos de marcas, violencia gráfica ni política partidista.
- Usa solo la API REST de GitHub (`gh api`). Para bajar assets: `repos/{owner}/{repo}/releases/assets/{id}` con `Accept: application/octet-stream`.
