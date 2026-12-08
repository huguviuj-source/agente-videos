# Motor de cortos animados (`cortos/motor`)

three.js r160 en Chromium (WebGL por CPU). Todo es función pura del cuadro `f` (30 fps), 1080×1920.
Pases: color MSAA → normales+profundidad → tinta (bordes de silueta y pliegues) + grado de color → desenfoque de lente → pantalla.

## Archivos
- `web/engine.js` — motor (importar como `import * as E from "/motor/web/engine.js"`).
- `web/toonbase.js` — personajes 2D (Pen, `bodyFront`, `bodySide`, efectos `fxPuff`, `fxBurst`, `fxCreak`, `fxRing`, `fxSplash`, `fxStars`).
  Basado en toon.ts de mromidev/claude-animated-shorts (MIT). Añadidos: sombreros `helmet` (casco, color en `cap`) y `chupalla`,
  `poncho` (+ `ponchoStripe`) y la herramienta `prop: ["shovel", k, conTierra]` (k 0 arriba .. 1 clavada).
- `render.mjs <slug> <salida> <"0-99" | "5,40" | chunkI/N> [--scale 0.5]` — escribe `fNNNN.jpg` y `cues.json`.
- `audio.py cues.json carpeta` — música (marcha) + efectos sintetizados. `mix.py` — niveles fijos. `finish.sh` — video final + QA.
- `tools/sheet.py carpeta hoja.jpg` — hoja de contacto.

## Historia (`cortos/<slug>/story.js`)
Exporta `TOTAL` (cuadros), `CUES` (`[{t: s, k: tipo, d?, g?}]`), `MUSIC` (`{bpm, stop: s, drone}`), `build()` y `frame(f)`.
`frame` devuelve `{cam, light, actors, fx, dof, flash, shadow}`:
- `cam`: `E.camFromKeys([{f, pos, look, fov, roll, ease: "glide"|"out"|"in"|"lin", via}], f, {kicks: [{f, amp}]})`.
- `light`: momento del día `"manana" | "mediodia" | "tarde" | "atardecer" | "noche"` (también `"day" "golden" "storm" "night"`)
  o mezcla `["tarde", "atardecer", t]` para que la luz avance dentro del video. Cada uno trae cielo (sol, luna, estrellas),
  color del sol y de las sombras, y cuánto se encienden las luces (`glow`). `bloom: n` en el cuadro fuerza el brillo.
- `actors`: `{x, y, z, outfit, seed, s, side, mirror, bob, opts: {expr, mode, prop, wave, tilt, headTilt, blink, look, facing}}`.
  `y` = altura del suelo donde pisa (vereda de `K.calle`: 0.18). `side: true` = vista lateral (caminar de lado; `mirror` si va
  hacia la izquierda de la pantalla, modo "march" con `stride` ~0.6). De frente: `facing` -1..1 (gira la cara), `look` mueve los ojos.
  Expresiones: neutral stern grin laugh whistle nervous shock relief dazed pained smile smile_closed.
  Modos: stand stroll march sit fall. Usa `E.idle(f, seed)` y `E.blinkAt(f, seed)` para que nunca se congelen.
- `fx`: cartas 2D `{key, cw, ch, fx: (pen) => ..., x, y, z, w, h, soft, center, flat}`.
- `dof`: `{at: [x,y,z], cInf: px}` (8–14 en primeros planos, 0–3 en generales). `shadow`: `[x, y, z, radio]`.

Mundo con `E.terrain`, `E.water`, `E.house`, `E.tree` (pino/redondo/alerce/arbusto), `E.mountain`, `E.hill`, `E.cloud`,
`E.tbox`, `E.gable`, `E.toon(color, E.PAINT.xxx())` (grass dirt mud stone planks plaster roof shingles water bark leaves snow rock).

Trampas del cuadro vertical: a 4 m con fov 40 solo caben ±0,8 m de ancho; escalona personajes en profundidad.
No metas la cámara dentro de cerros, casas o árboles. Texto diegético en la cara +z de una caja (se lee bien desde +z).

## Look "suave" (más 3D) y kit 3D (`web/kit3d.js`)
En la historia: `export const LOOK = "suave"` (y opcional `EXPO`, exposición, ~1.35). Cambia el mundo a materiales mate con
luz suave, oclusión ambiental y tono fílmico; la tinta queda solo en los contornos de los personajes 3D. Los movimientos
rápidos de cámara llevan desenfoque de movimiento automático (`frame` puede forzar `blur: n` submuestras).
`import * as K from "/motor/web/kit3d.js"`:
- **Personajes: cartas dibujadas, estilo "rick"** (por defecto en el look suave; `export const DIBUJO = "clasico"` vuelve al
  dibujo antiguo de piel color durazno y contorno ciruela). Vestuario: `jacket`, `pattern` ("rayas" "rayasH" "puntos" "cuadros")
  + `patCol`, `sleeves: true` (mangas del color de la ropa en vez de brazos de palo), `hat` ("hair" con `hairStyle` "lado" |
  "chasquilla" | corto, `hair` color, `hairSide` ±1; "cap" con `cap` y `capPattern`; "chupalla"; "helmet"; "tophat"; "bonnet"),
  `moustache`, `build` ("adult" "stout" "kid"), `shoes`. Escala `s` ~0.85 (1,6 m). Cada carta da sombra de su silueta completa.
- `new K.Monito(vestuario, seed, escala)` → (en desuso: martin prefiere el dibujo plano) personaje con cuerpo 3D y cara dibujada (mismas expresiones de toonbase).
  Cada cuadro: `m.pose(f, {x, z, y, yaw | face: [x, z], lean, twist, head: {yaw, pitch, roll}, expr, look, blink,
  armL/armR: "hang" "hip" "wave" "up" "point" "hold" "cross" "wheel" "shrug" "fist" | [x, y, z], walk: {phase, stride}, sit: altura})`.
  Sombreros: helmet cap chupalla kepi hair beanie. `vest`, `poncho` (+`ponchoStripe`), `moustache`. `m.hold("pala" | "bandera")`.
- Relleno barato con instancias: `K.autos(n, "auto" | "colectivo" | "micro" | "camioneta")`, `K.casasValpo(n)` (cerros de colores),
  `new K.Flota([[geo, mat, teñible]], n)`; cada cuadro `.set(i, x, y, z, yaw, color, sx, sy, sz)` para moverlos.
- Ciudad chilena: `K.calle`, `K.edificio`, `K.postes` (con cables), `K.bandera` (flamea con `.userData.flap(f)`), `K.kiosco`,
  `K.pare`, `K.mobiliario` (banca, basurero, árbol). Ejemplo completo con cartas estilo "rick": `cortos/_pruebas/look/story.js` (Valparaíso).
- **Luces y cosas que brillan** (solo look suave): `E.luz(x, y, z, color, I, alcance, {flicker, siempre})` = luz puntual
  (máx. ~10 por escena, cada una cuesta), `E.brillo(color, k, siempre, colorDia)` = material luminoso con halo (ampolletas,
  vitrales, pantallas), `E.emisivo(mat, k)` para MeshStandardMaterial con `emissive`. Se encienden solas al atardecer y de noche;
  los personajes cerca de una luz toman su color. `K.farol(x, z, alto, globos)`, `K.fuego(x, z, escala, brasero)`
  (llamar `fuego.userData.anim(f)` cada cuadro). Si la historia pasa de noche, pon faroles, ventanas y algún fuego.
- `K.edificio(x, z, w, d, h, color, {frente: "+x"|"-x"|"+z"|"-z", tiendas, balcones, seed})`: fachada con cortinas y
  persianas variadas, cornisas; en la cara `frente`, locales con letrero (ALMACÉN, FARMACIA…), toldos a rayas y balcones.
  De noche se encienden ventanas y vitrinas al azar. Ejemplo día→noche: `cortos/_pruebas/santiago/story.js`.
- Cámara tipo dron: un `camFromKeys` largo que baja del plano general a la calle sin cortar, y termina en plano medio con DOF.
- **Cortes de plano:** elige el plano con el cuadro redondeado (`Math.round(f)`), porque el desenfoque de movimiento pide
  `frame(f ± 0.5)` y, si no, en cada corte mezcla los dos planos (y en el cuadro 0 mezcla el último plano). Ver `cortos/selkirk/story.js`.
- Más vestuario: `hat: "tricornio"` (capitán de 1700, `cap` color, `trim` ribete) y `beard: color` (barba de náufrago, de frente y de perfil).
- `K.fuego(...).userData.luz.userData.dim = 0..1` apaga/enciende la luz del fuego (para que prenda en una palabra);
  `K.bandera(...).userData.asta` es el asta (para esconder la bandera en escenas de otra época).
