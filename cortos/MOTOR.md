# Motor de cortos animados (`cortos/motor`)

three.js r160 en Chromium (WebGL por CPU). Todo es función pura del cuadro `f` (30 fps), 1080×1920.
Pases: color MSAA → normales+profundidad → tinta (bordes de silueta y pliegues) + grado de color → desenfoque de lente → pantalla.

## Archivos
- `web/engine.js` — motor (importar como `import * as E from "/motor/web/engine.js"`).
- `web/toonbase.js` — personajes 2D (Pen, `bodyFront`, `bodySide`, efectos `fxPuff`, `fxBurst`, `fxCreak`, `fxRing`, `fxSplash`, `fxStars`).
  Basado en toon.ts de mromidev/claude-animated-shorts (MIT). Añadidos: sombreros `helmet` (casco, color en `cap`) y `chupalla`,
  `poncho` (+ `ponchoStripe`) y la herramienta `prop: ["shovel", k, conTierra]` (k 0 arriba .. 1 clavada).
- `web/objetos.js` — unos 50 objetos muy realistas (mesa, taza, copa, micrófono, auto, micro...), también en la mano de los personajes (ver "Objetos realistas").
- `web/materiales.js` — materiales con relieve y brillo real (madera, metal, vidrio, cuero, loza...) y herramientas para armar objetos nuevos.
- `web/particulas.js` — sistema de partículas: chispas, humo, polvo, lluvia, nieve, hojas, papelitos... (ver "Técnicas de imagen").
- `web/reflejos/*.exr` — fotos de 360° (CC0, Poly Haven) que se reflejan en los objetos (`LICENCIA.md` al lado).
- `web/actualidad.js` — estadio, concierto, set de TV, pelota, copa, celular, disco de oro, confeti y público (ver "Actualidad").
- `render.mjs <slug> <salida> <"0-99" | "5,40" | chunkI/N | pasoN> [--scale 0.5] [--procs 3]` — escribe `fNNNN.jpg`, `cues.json` y
  `caras_*.json` (dónde están las caras). `--procs 3` usa los 4 núcleos: casi 3 veces más rápido con cuadros idénticos. `paso6` = borrador.
- `tools/subs.py palabras guion salida.ass [cuadros]` — subtítulos, siempre a la misma altura (73 %) y solo se corren si taparían una cara. Compón cada plano con la franja del 70 al 77 % libre de caras y objetos clave.
- `tools/espectador.py cuadros palabras guion` — **prueba del espectador**: nota 0–100 y lista de problemas con su segundo.
- `audio.py cues.json carpeta` — música y efectos propios (`sonidos.py`, ver "Sonido"). `mix.py` — la voz manda: música -26 dB y efectos -20 dB mientras se habla; imprime la claridad (mediana sobre 20 dB, menos de 10 % de tramos bajo 10 dB). Para cambiar solo el sonido de un corto ya hecho: `cortos/remezcla.txt` ("carpeta id_de_ejecución"). `finish.sh` — video final + QA.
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
  Modos: stand stroll march sit fall. Usa `E.vivo(f, seed)` (o el viejo `E.idle`) y `E.blinkAt(f, seed)` para que nunca se congelen.
  Carta: además `sq` (estirar + / aplastar −, volumen constante), `roll` (gira sobre los pies) y `sx` (giro 1 → −1); en opts `nod` (asentir 0..1).
  Ver "Movimiento de personajes" más abajo.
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

## Suelos y objetos con detalle (`web/suelos.js`, pedido de martin 2026-12-09, referencia RicksClips)
`import * as S from "/motor/web/suelos.js"` (solo look suave). Todo con texturas procedurales con relieve y miles de
instancias; el pasto y las hojas se mecen solos con el viento (no hay que animar nada). Prueba con los 6 escenarios:
`cortos/_pruebas/suelos/story.js`. Parches: `x, z` = centro, `w` a lo largo de x, `d` a lo largo de z.
- **Suelos:** `S.pasto(x, z, w, d, {alto 0.32 | 0.12 césped, densidad 22, foco: [x, z, r], flores, piedras, color})`
  (usa `foco` en parches grandes: tupido solo cerca de la acción), `S.tierra(..., {color, huellas, matas})`,
  `S.adoquines(...)`, `S.arena(..., {orilla: "+z" | "-z", dunas})`, `S.vereda(..., {y: 0.16, baldosa})` (solera hacia +z),
  `S.asfalto(..., {linea, alcantarilla})`, `S.tablas(..., {y, pilotes})` (muelle/terraza), `S.pedregal(...)`.
- **Caminos:** `S.camino(x, z, largo, ancho 7, {centro: "doble" | false})` carretera a lo largo de x con bermas de grava,
  líneas blancas y pasto en el borde. `S.via(x, z, largo, {y, trocha 1.676})` vía de tren con balasto, durmientes y rieles.
- **Paredes:** `S.paredRoca(x, z, w, h, {color, estratos: [colores], yaw, prof})` mina, quebrada o cañón (con `estratos`
  = franjas como los cerros del norte); mira a +z, `yaw: Math.PI` para la pared del frente.
- **Objetos:** `S.arbol(x, z, escala, seed, {alto, copa, hojas, color})` (tronco con raíces y corteza, ramas y cientos de
  hojas), `S.arbusto`, `S.rocas([[x, z, r], ...], seed, musgo, color)`, `S.roca`, `S.cerco(x0, z0, x1, z1, {tipo: "alambre"})`
  (alambre de púas de campo) o de tablas, `S.barril(x, z, s, yaw, y)`, `S.caja(x, z, s, yaw, y, color, "DINAMITA")` (letras
  estampadas), `S.tronco`, `S.charco`, `S.linterna(x, y, z, {s, siempre})` (farol a parafina que brilla y alumbra).
- `E.tree(..., "redondo" | "arbusto")` y `E.house(...)` en el look suave ya usan las versiones con detalle (lo registra kit3d):
  `S.casa(x, z, w, d, h, muro, techo, yaw, y, seed, {tipo: "tablas" | "estuco", chimenea})` = casa de pueblo con tablas
  traslapadas o estuco, zócalo, esquineros, ventanas con marco y postigos, jardineras, puerta con peldaño y farolito, alero,
  cumbrera, canaleta y chimenea; de noche se encienden ventanas.
- `S.girado(x, z, yaw, () => { ...S.* en coordenadas locales... }, y)` arma suelos en un grupo girado (p. ej. una calle a lo
  largo de z con `yaw = Math.PI / 2`); devuelve el grupo para moverlo o esconderlo.
- **Terreno con relieve:** `S.sobre(hG, () => { ... })` = todo lo S.* de adentro se apoya en el `E.terrain` (hG = la misma
  función de alto); funciona también con `S.girado` adentro. Para pasto sobre el terreno usa `S.pasto(..., {base: false,
  evitar: [[x, z, r]]})` y pinta el terreno con la misma textura: `S.util.T.pastoD(color)` (ver `cortos/moai/story.js`).
- **Fuego:** `S.fogata(x, z, s, {y, humo})` = anillo de piedras, troncos en tipi carbonizados, brasas que laten, llamas
  aditivas que cambian de forma, lenguas, chispas, humo, resplandor en el suelo y luz que parpadea. Misma API que `K.fuego`
  (`userData.anim(f)` en cada cuadro, `userData.luz.userData.dim`). Úsala en vez de K.fuego para fogatas de campamento.
- **Palmera:** `S.palmera(x, z, altoTronco, seed, {y, inclina, pencas})` cocotera con tronco anillado curvo y pencas con
  folíolos (se mece sola).
- **Efectos 2D suaves** (cartas `{fx: (p, g) => ..., soft: true}`): `S.fxPolvo(p, g, t, seed)` (lienzo 400×300, base abajo al
  centro: polvo de pasos y golpes), `S.fxDestello(p, g, t, [r, g, b])` (500×500, `center: true, lit: false`: brillo con rayos,
  anillo y estrellitas), `S.fxMana(p, g, k)` (200×200, brillo mágico que gira), `S.fxAura(p, g, a)` (300×300, aura suave).
- `S.util` expone las piezas internas (texPar, fbmT, cajaRed, rocaGeo, inst, mat, std, T...) para esculturas propias con el
  mismo estilo (ej.: los moai tallados con toba porosa y líquenes de `cortos/moai/story.js`).
- Costo: un parche de pasto de 40×14 m con `foco` + un árbol grande renderiza a ~3 s/cuadro a escala 0.75. La isla del moai
  (5 parches, 30 palmeras, 40 moai) ~6 s/cuadro a escala 1.

## Paisaje, animales y ropa con más detalle (pedido de martin 2026-12-13, comparado con RicksClips)
Antes/después: `cortos/_pruebas/antesdespues/story.js`. Pruebas: `_pruebas/detalle` (montañas), `_pruebas/animales`, `_pruebas/oficios`.
- **Montañas:** en el look suave `E.mountain(...)` ya sale con relieve (lo registra suelos.js), pero para escenas nuevas usa
  `S.montana(x, z, r, h, tipo, {seed, nieve, arboles, det, crestas, terrazas, bandas})` con tipo `"andes"` (roca con aristas,
  quebradas y nieve que baja por las canaletas), `"verde"` (sur, bosque mixto), `"cerro"` (Chile central con espinos),
  `"desierto"` (norte: roca rojiza con estratos y escalones), `"volcan"` (cono con cráter, nieve y lava vieja en las quebradas).
  `S.cordillera(x0, z0, x1, z1, {picos, alto, ancho, tipo, seed, nieve})` arma una cadena de fondo. Las montañas usan menos
  niebla que el resto para no verse lavadas.
- **Nubes:** `E.cloud(...)` en el look suave ya es un cúmulo 3D (`S.nube(x, y, z, ancho, seed)`), iluminado por el sol.
- **Agua:** `E.water(...)` en el look suave ya refleja el cielo (más reflejo mientras más rasante se mira), con ondas que se
  mueven (`userData.flow(f, vx, vz)` igual que antes) y brillo del sol: `S.agua(w, d, x, y, z, color, {olas, tile})`.
- **Llanos grandes de fondo:** `S.llano(x, z, w, d, {tipo: "pasto" | "seco" | "tierra" | "arena" | "nieve", color, seed, ondas,
  foco: [x, z, r]})` en vez de un plano liso: cambia de color por manchas grandes (pasto verde, seco, oscuro) y su textura no
  forma franjas a lo lejos. `ondas` = lomaje en metros, plano dentro de `foco`. Cerca de la acción sigue `S.pasto`, `S.tierra`...
- **Animales 3D** (`import * as AN from "/motor/web/animales.js"`): `AN.animal(tipo, x, z, {yaw, y, s, seed, color, adornos})`
  con tipo `llama` (`adornos: true` = pompones de lana en las orejas), `alpaca`, `guanaco`, `huemul` (macho con astas),
  `caballo` (crin y cola de pelos; color 0 mulato, 1 alazán, 2 blanco, 3 negro, 4 bayo), `vaca` (0 overa negra, 1 overa colorada,
  2 café), `oveja`, `perro` (quiltro: 0 café, 1 negro, 2 rubio, 3 café oscuro). Miran hacia +x (yaw gira). En `frame(f)`
  llama `a.userData.anim(f, {modo})` con modo `"quieto"` (respira, mueve orejas y cola, parpadea), `"camina"`, `"trota"`,
  `"galopa"`, `"come"` (cuello abajo) o `"mira"` (`giro` en radianes); también `baja` 0..1 y `vel`. Mueve el grupo tú
  (`a.position.x = x0 + a.userData.vel(modo) * f`: metros por cuadro que calzan con las pisadas, así las patas no patinan).
  v2 (2026-12-14): anatomía real (cruz, pecho, ijar, bultos de hombro y muslo; patas con rodilla, corvejón, menudillo,
  cuartilla y casco en pendiente / pezuña partida con espolones / pie de camélido / pata de perro; cuello curvo con crin en
  mechones; cabeza con carrillos, hocico, línea de boca, ollares, ojos con párpado y pestañas; oveja como nube de lana).
  Pisadas de referencia: paso lateral (TI → DI → TD → DD, 66 % de apoyo), trote en diagonales, galope transverso; el
  cuerpo baja en el doble apoyo, el caballo cabecea, la cola llega tarde. Prueba: `_pruebas/retratos`. `AN.condor(x, y, z, {yaw, s})` con `anim(f, {modo: "planea" | "aletea", inclina})`
  (~3 m de punta a punta; se luce visto desde atrás o desde abajo). Nunca más llamas de esferas y cilindros.
  v3 (2026-12-14, martin: "que se vean rellenos, de una sola forma, no armados con figuras distintas"): tronco, cuello,
  cabeza, patas, cola y lana se definen como tubos/elipsoides en huesos, se funden en UN campo de distancia con mínimo suave
  (uniones redondeadas), se convierten en malla con *surface nets* (suavizada con Taubin) y se les pone piel con huesos
  (`THREE.SkinnedMesh`): la misma malla se dobla en hombros, rodillas, corvejones, cuello y cola. Color por vértice (manchas,
  panza, cara) × pelaje proyectado desde tres lados sobre la pose de reposo, y sombra horneada en pliegues. Aparte siguen solo
  ojos, orejas, cuernos/astas, cascos, crin y pompones. El pase de tinta (`ndVert`) ya soporta piel con huesos. Armar los 8
  animales toma ~45 s al cargar la historia. Comparado con modelos libres de otros creadores (Quaternius, zorro de Khronos):
  `/mnt/project-files/agente-videos/animales_comparacion_creadores.jpg`; de ahí salieron cuerpos más delgados y patas más largas.
- **Ropa de las cartas (estilo rick):** todas las prendas tienen ahora tela con tejido, pliegues, costuras, ruedo con pespunte,
  luz de borde y sombra; las mangas (`sleeves: true`) tienen brillo, arruga y puño. Claves nuevas del outfit: `tejido`
  (`"sarga"` por defecto, `"punto"`, `"mezclilla"`, `"liso"`), `cuello` (`"camisa"`, `"solapa"` + `camisa` + `corbata`,
  `"redondo"`, `"polo"`, `"marinero"`, `"clerical"`), `chaleco` (color: chaleco con bolsillos), `reflectivo` (color de las
  cintas, también en mangas), `cierre`, `mancha` (tierra/hollín), `insignia`, `nombre` (piocha), `lapices`, `estetoscopio`,
  `tela: false` (sin detalle). Gorros nuevos (`hat`): `"explorador"` (salacot), `"minero"` (casco con lámpara encendida),
  `"gorra"` (de plato con visera; `cap`, `banda`, `escudo`), `"kepi"` (carabinero), `"marinero"`, `"bombero"` (casco chileno
  con escudo; `cap` = color de la compañía), `"toque"` (cocinero), `"gorro"` (de lana), `"boina"`, `"sombrero"` (fieltro).
- **Navidad y reyes** (2026-12-14, `cortos/pascuero`): `hat: "pascuero"` (gorro rojo que cae hacia `hatSide` ±1, borde de piel `trim` y pompón), `beardStyle: "nube"` (barba de rizos redondos, con `beard` color), `hat: "corona"` (corona de oro con gemas: `cap` oro, `gema`, `gema2`, `terciopelo`). Viejito Pascuero listo en `cortos/pascuero/story.js` (`PASCUERO`).
- **Papa y panaderos** (2026-12-15, `cortos/pandepascua`): `hat: "mitra"` (mitra blanca con galón de oro y cruz; `cap`, `trim`), props `"pan"` (pan de pascua en un plato, a la altura del pecho) y `"panduro"` (stollen duro y agrietado). La historia trae objetos 3D reutilizables: `panDePascua`, `stollen`, `mantequilla`, `nabo`, `cantaro`, `saco`, `cuenco`, `frasco` y un velero de inmigrantes.
- **Trajes por oficio listos:** `E.OFICIOS.<oficio>` = arqueologo, explorador, minero (moderno), minero1900, soldado,
  marinero, capitan, medico, enfermera, cientifico, bombero, carabinero, cura, pescador, ballenero, cocinero, obrero,
  profesor, campesino, periodista, aviador. Úsalos así: `outfit: { ...E.OFICIOS.minero, skin: ..., moustache: ... }` y agrega
  el objeto en la mano por `opts.prop` (linterna, lupa, pluma, maleta...). Si el oficio no está, arma uno con las claves de arriba.

## Luz, caras, voz y cámara (pedido de martin 2026-12-22: "mejora la luz, las expresiones, el movimiento de la cámara")
Prueba: `cortos/_pruebas/caras/story.js` (hoja de caras, bocas, ropa y carrera) y `cortos/_pruebas/actualidad/story.js` (todo junto).
- **Luz** (automática): el cielo ilumina y se refleja en todos los objetos; los personajes tienen borde iluminado del lado del sol o del
  foco más cercano y sombra suave del otro; rayos de sol y aire luminoso a contraluz; color de cine (sombras frías, luces cálidas).
  `rim: 0..2` en la carta cambia el borde. `rayos: 0..1` en el cuadro fuerza los rayos. Luces nuevas: `"estadio"` y `"concierto"`. `"noche"` es más clara
  y lleva luz de relleno desde la cámara (campo `relleno`, 0..2, en cualquier luz) para que lo cercano no quede negro.
- **Expresiones nuevas**: `feliz asombro triste llanto furia concentrado picaro guino grito miedo orgullo canta atento duda` (más las de antes).
  `opts.ceja: [izq, der]` mueve las cejas (negativo = suben), `opts.rubor`, `opts.fase` (lágrimas).
- `E.cara(f, [[cuadro, "neutral"], [cuadro, "asombro"], ...])` → `{expr, blink, ceja, sq}`: cambia de cara con parpadeo y rebote de cejas.
  Úsalo siempre en vez de cambiar `expr` de golpe. `blink: c.blink ?? E.blinkAt(f, seed)`.
- **Boca que habla**: `E.hablar(f, WORDS, seed, {desde, hasta})` → `{boca, ceja, nod, headTilt, sq}` desde las palabras de `words.json`
  (`const { words: WORDS } = await (await fetch("/<slug>/words.json")).json();` al principio de `story.js`). Pon `boca: h.boca` en `opts` y suma lo
  demás. Va SOLO en el que cuenta la historia en pantalla (Don Pancho); en una persona real nunca: no le inventamos palabras.
- **Cámaras listas** `E.toma(tipo, f, f0, f1, {at, dist, alto, az, fov, mano, ...})`: `empuje` (primer plano que se acerca), `aleja`, `orbita` (`giro`),
  `dron` (`desde: {dist, alto, az}`: del plano general al medio sin cortar), `grua` (`sube`), `lateral` (`recorre`), `vertigo`, `sigue` (`at` función: persigue
  a alguien que corre), `barrido` (latigazo). Traen vaivén de mano (`mano` 0..2). `E.golpeCam(cam, f, [[cuadro, fuerza]])` para goles y caídas
  (0.4 a 0.8 basta), `E.foco(f, f0, f1, a, b)` pasa el foco de uno a otro.
- **Gestos nuevos** en `E.gesto`: `baila` (`per` = cuadros por pulso: 1800 / bpm), `tiembla`, `festejo`, `patea`, `vuela` (atajada: suma `dx` a la `x`).
- **Carrera**: `side: true` + `mode: "corre"` (`phase` = cuadros / 17). Poses de brazos nuevas: `puno abrazo corazon aplaude oreja vuela`.
- El dibujo del personaje es uno por cuadro: el desenfoque de movimiento ya no mezcla dos caras. Si un gesto propio salta de golpe entre dos
  cuadros se verá doble: une los tramos con `E.lerp`.

## Sonido propio (pedido de martin 2026-12-22: "que los efectos no sean tan genéricos, como utilizados por todos")
Todo se fabrica en `sonidos.py`; nada sale de bancos de sonidos. Cada golpe cambia con la semilla del video, así ningún corto suena igual a otro.
En `CUES`: `{t, k, d?, g?, p?, r?}`. `p` = izquierda −1 a derecha 1. `r` = eco del lugar: `campo calle sala estadio concierto seco` (general: `MUSIC.sala`).
- **Marcas del canal**: `pancho` (espuelas y tres notas de charango: cada vez que Don Pancho entra), `remate` (cierre de cueca: última palabra), `tension`.
- **Chile**: `charango guitarron bombo zampona palma tormento espuela poncho lazo soplido corcho vaso carreta arrastre temblor derrumbe burbujas chapuzon`.
- **Actualidad**: `patada guante palo red pito hinchada gol uuh` (deporte), `bajon publico acople` (concierto), `clic prensa vibra` (noticias y celular).
- `hinchada` y `publico` van de fondo con `d` = largo del plano y `g` 0.3 a 0.4. Lo demás dura menos de 2 s.
- Los nombres viejos (`whoosh pop ting thunk sting...`) siguen sirviendo: se turnan entre sonidos propios. En historias nuevas usa el nombre exacto de lo
  que se ve (si patean, `patada`; si brindan, `vaso`). Un sonido se justifica por algo en pantalla; si no pasa nada, silencio.
- **Música**: `MUSIC = {estilo, bpm, stop, drone, sala, semilla}` con `estilo`: `cueca` (90 a 100), `andino` (100 a 110), `cumbia` (94 a 102), `urbano` (90 a 98),
  `barra` (estadio, 116 a 122), `suspenso` (84 a 92) o por partes `[[0, "barra", 118], [10.6, "urbano", 96]]`. La melodía se inventa para cada video.
  No repitas el estilo del corto anterior.

## Actualidad: estadio, concierto y TV (`web/actualidad.js`, `import * as A`)
- `A.estadio({colores, led: ["¡VAMOS!", ...], gente, filas})`: cancha reglamentaria con césped, arcos con red, unas 17.000 personas dibujadas, letreros LED,
  techo y torres. Arco en `(0, 0, -52.5)` mirando a +z. Cada cuadro: `est.anim(f, {festejo: 0..1, ola: 0..1})`; `est.arco.golpe(f, f0, x, y)` infla la red.
- `A.escenario({colores, texto, publico})`: tarima (`con.alto`), pantallas, haces de luz, parlantes y público de espaldas con celulares.
  `con.anim(f, {energia, bpm, desdeTarima})` (`desdeTarima: true` si la cámara mira al público desde el artista).
- `A.estudio({titulo, bajada})`: set de noticias con mesa y pantalla. `A.gente(puntos, o)`: público en cualquier lugar (marcha, plaza, playa).
- Objetos: `A.pelota(r)`, `A.copa(s)`, `A.disco(s)`, `A.telefono({alto})` con `.pantalla(clave, dibujo)` y `A.pantallaViral`, `A.confeti(n, zona, colores, f0)`.
- Ropa (`E.OFICIOS`): futbolista, arquero, arbitro, entrenador, hincha, urbano, cantante, rockero, animador, reportera, nadador, tirador, canoista. Claves:
  `short medias guantes numero franja gafas vincha cadena medalla pelo: "largo" hairStyle: "rulos"`; `prop: "microfono" | "celular" | "trofeo"`.
  Más claves (corto `navidadtio`): `hairStyle: "puntas"` (mechones cortos parados) y `"atras"` (hacia atrás, con `canas: true` en las sienes),
  `beard: true` + `beardStyle: "candado"` (perilla corta), `panuelo: color` (pañuelo suelto al cuello), `cinta: color` (moño de regalo pegado en la manga);
  poses de brazos `"guata"` (mano en la barriga) y `"manubrio"` (de frente, en bicicleta). Los vestidos llevan el `pattern` también de frente.
- Personas reales: se reconocen por pelo, ropa, colores y lo que hacen, sin burlarse de su cuerpo. Camisetas lisas, sin escudos ni marcas.
- Si una historia usa dos escenarios, mételos en grupos y muestra uno por plano (ver `_pruebas/actualidad`).

## Objetos realistas (`web/objetos.js`, `import * as O`; pedido de martin 2026-12-22: "que los objetos sean muy realistas, su detalle muy detallado")
**Regla:** todo objeto que se vea en un plano medio o cercano sale de `objetos.js` o se arma con `materiales.js`. Nada de cajas o cilindros de color
liso (`E.box`, `E.cyl`, `E.toon("#color")`) a menos de 8 m de la cámara. Los **personajes siguen dibujados planos**: el contraste es el estilo del canal.

Todos aceptan `{ x, y, z, yaw, s, padre }` (metros reales, origen en la base, frente hacia +z) y devuelven un grupo. Solo look suave.
- **Casa y mesa:** `O.mesa({w,d,h,patas:"torneada|recta|cruz",barniz})` (`.alto`), `silla`, `mantel({w,d,cuadros,caida})`, `sillon({plazas,material})`, `estante`, `lampara`,
  `reloj` (`G.hora(h,m,s)`), `cuadro({dibujo})`, `planta`, `televisor({tipo:"plano|antiguo"})` y `notebook` (`G.pantalla(clave, (g,w,h)=>...)`), `radio`, `libro({titulo,abierto})`, `diario({titular,bajada})`.
- **Comida:** `taza({con:"te|cafe|leche"})`, `cubierto`, `tetera("loza|enlozada|metal")`, `plato`, `pan("marraqueta|hallulla|amasado")`, `panera`, `palta("mitad|entera")`,
  `botella({tipo:"vino|licor|bebida|agua",etiqueta})`, `vaso({tipo:"vaso|copa|jarra",con,lleno,hielo})`, `vela`, `panPascua({duro})`.
- **Deporte y música:** `pelota(r)`, `copa(s,{texto})`, `medalla`, `microfono({pie})`, `guitarra`, `parlante`, `discoOro(s,color,{texto})`.
- **Calle y noticias:** `auto({tipo:"auto|taxi",color,luces})`, `micro({luces})` (frente hacia +x), `semaforo({estado})`, `letrero({texto})`, `banca`, `basurero`, `grifo`, `camaraTV({canal})`, `celular({alto})` (`G.pantalla`).
- **Campo, historia y ciencia:** `barril`, `cajon({texto,abierto,fruta})`, `herramienta("pala|picota|martillo|hacha")`, `ruedaCarreta`, `farolParafina`, `maleta({tipo:"cuero|rigida"})`, `arpon`, `pluma`,
  `laboratorio("matraz|vaso|tubos")`, `microscopio`, `lupa`, `linternaMano`.

**En la mano:** los `prop` de siempre (`taza, copa, botella, maleta, lupa, linterna, celular, trofeo, microfono, pan, panduro, arpon, pluma, ["shovel",k,tierra], ["hammer",k]`)
salen solos como objeto real en 3D. Se cambian con `opts.objeto = { con: "cafe", color: "#b8322c", etiqueta: "..." }`; `opts.p3 = false` vuelve al dibujo.
Las funciones de antes (`S.barril`, `S.caja`, `S.linterna`, `S.tablas`, `A.pelota`, `A.copa`, `A.telefono`, `A.disco`) y las texturas `E.PAINT.planks/plaster` ya usan las versiones nuevas.

**Reflejos:** metal, vidrio y loza reflejan una foto real del lugar, elegida por la luz. Se fija con `export const REFLEJO = "casa|dia|atardecer|luces|estudio|ciudad"` o por cuadro con `st.reflejo`
(interiores: `casa`; escenario o estadio: `luces`; set de TV: `estudio`; calle: `ciudad`).

**Objeto nuevo** (primero revisa la lista): junta 2 o 3 fotos de referencia, mide en metros y ármalo por piezas; lo que da realismo son los cantos redondeados, tornillos, costuras, etiquetas y desgaste.
`const a = new M.Arma(); a.p(M.lat(M.curva([[r,y],...]), 48), M.metal(M.LATON), M.mtx(x,y,z)); a.p(M.tabla(w,h,d), M.madera("#9a6236")); return a.fin(o);`
Piezas: `rc` (caja redondeada), `tabla` (madera con veta a lo largo), `lat` (torno; de abajo hacia arriba por fuera), `tubo` (por una curva), `plancha` (silueta con espesor), `lienzo` + `texto` + `impreso` (etiquetas).
Materiales: `madera metal oxido pintura loza plastico goma cuero tela mimbre costra greda hormigon papel corcho rejilla vidrio liquido luz`. Sin marcas ni escudos reales.
Ver cada objeto: `node render.mjs _pruebas/objetos /tmp/x 5,15,...` (una vitrina cada 10 cuadros); en la mano: `_pruebas/manos`; en movimiento: `_pruebas/muestra_objetos`.
Si un objeto está pegado a una luz (`E.luz` a menos de 20 cm) y queda blanco, baja la intensidad de la luz o usa el truco `tope` de `farolParafina`.

## Técnicas de imagen (pedido de martin 2026-12-23: "bevel, subdivision, procedural modeling, PBR, glass transmission, emissive lighting, soft shadows, particle system, depth of field, bloom y color grading")
Muestra de todas juntas: `cortos/_pruebas/tecnicas/story.js` (también `_pruebas/vidrio` y `_pruebas/particulas`). Solo look suave.
- **Vidrio real** (transmission, `materiales.js`): deforma lo que hay detrás. `O.vaso`, `botella`, `laboratorio`, `lupa` y `farolParafina` lo usan solos cuando se ven grandes (más del 6 %
  del alto del cuadro). Si la cámara se acerca dentro del mismo plano, pasa `{ real: true }` para que no se note el cambio. Para objetos nuevos: `M.vidrioReal(color, {grosor, fondo})`
  (`fondo > 0` = pieza maciza, invierte la imagen), `M.esmerilado()`, `M.vidrioColor()`, `M.liquidoReal("agua|jugo|vino|te")`. Un vidrio detrás de otro vidrio no se ve. Cuesta 1.2 veces el tiempo del cuadro.
- **Bisel y subdivisión**: `M.suaviza(geometria, { bisel: 0.02, niveles: 2, clave })` redondea los cantos de cualquier forma cerrada (caja, cilindro, extrusión). Para cajas simples basta `M.rc`.
  Ningún objeto cercano queda con aristas de cuchillo: el canto redondo es el que toma el brillo.
- **Sombras suaves** (engine, automáticas con el sol): nítidas donde el objeto toca el suelo y difusas al alejarse. En lo que devuelve `frame()`: `sombra: 2` = nublado, `0.3` = sol duro.
- **Partículas**: `PT.particulas(tipo, { en: [x, y, z], zona, n, f0, dur, dir, fuerza, viento, color, tam, semilla, bucle, suelo })` en `build()` y `.anim(f)` en cada cuadro. Tipos: `chispas`, `brasas`,
  `humo`, `polvo`, `lluvia`, `nieve`, `petalos`, `hojas`, `gotas`, `destellos`, `pasto` (pelotazo o pisada), `papelitos`. Cada golpe, frenada, fuego, lluvia o festejo lleva las suyas. Sobre
  `S.adoquines` usa `suelo: 0.07`. Cada sistema agrega unos 0.04 s por cuadro a media escala; esconde (`visible = false`) los que no están en el plano.
- **Color de cine**: `color` en lo que devuelve `frame()`, o `export const COLOR` para todo el corto: `"cine"`, `"vivo"` (deporte, fiesta), `"calido"` (hogar, abrazo), `"frio"` (soledad, sur), `"recuerdo"`
  (foto antigua), `"drama"` (tensión). `["cine", 0.6]` usa una parte. El color cuenta la historia: cambia cuando cambia la emoción, no en cada corte.
- **Ya estaban**: modelado por fórmula (`suelos.js`, `objetos.js`), materiales PBR con reflejos de fotos reales, luces que brillan (`E.brillo`, `E.emisivo`, `E.luz`), desenfoque (`dof: { at, cInf }`) y resplandor (`bloom`).

## Movimiento de personajes (pedido de martin 2026-12-14, con referencias de animación)
Referencias: los 12 principios de animación (anticipación, estirar y aplastar, acción complementaria, entradas y salidas
lentas, arcos) y el ciclo de caminata (contacto → bajada → paso → subida). Prueba: `cortos/_pruebas/movimiento/story.js`.
- **Caminata de frente** (`mode: "stroll" | "march"`): el cuerpo baja justo después de cada pisada, los brazos van ~2 cuadros
  detrás de las piernas y la mano hace un arco (sube más al ir adelante), la cabeza contrarresta el vaivén y su rebote llega tarde.
- `E.paso(f, f0, f1, speed, cadence)` → `{dist, phase, anda, roll, sq}`: camina de f0 a f1 arrancando y frenando suave (sin
  patinar). Cuando `anda` es falso pasa a `mode: "stand"`. Pon `roll`/`sq` en la carta (traspaso de peso y aplaste al pisar).
- `E.vivo(f, seed, k)` → `{bob, sq, roll, tilt, headTilt, look, blink}`: reposo con respiración, peso que cambia de pie,
  cabeceos, miradas rápidas con pausa y parpadeos. Úsalo en todos los que no hablan ni caminan (k 0.3 mientras caminan).
- `E.gesto(f, f0, tipo, o)` → `{bob, sq, roll, sx, tilt, headTilt, look, nod}`, con anticipación → acción → sobrepaso →
  asentarse: `"salto"` (`alto` m), `"aterriza"`, `"sorpresa"` (con expr "shock"), `"asiente"`, `"niega"`, `"risa"` (`dur`,
  con expr "laugh"), `"golpe"` (`dir` ±1), `"enojo"`, `"giro"` (darse vuelta en 6 cuadros; después deja `sx` en −1 o usa `mirror`).
  Pon el gesto 0–3 cuadros antes de la palabra que lo motiva.
- **Pose a pose (como Ricks):** `E.vivo` ya no es ruido continuo: la cabeza se inclina hasta ±8° y el peso cambia, y cada
  pose se SOSTIENE 1,3–3 s con un cambio rápido con sobrepaso (`E.sostenido(f, seed, valores)` para usarlo en otras cosas).
- **Brazos que hacen cosas:** `opts.brazos` = `"pose"` (los dos) o `[izq, der]`; cada uno es `"pose"` o `[poseA, poseB, t]`
  (mezcla en arco alrededor del hombro). Poses: `cae`, `jarra` (mano en la cintura), `explica` (palma abierta), `senala`
  (con dedo), `arriba`, `celebra`, `encoge` (no sé), `cruzados`, `menton` (pensando), `boca` (¡oh!), `cabeza` (desesperado).
  `menton`, `boca` y `cabeza` se dibujan encima de la cara. Si hay `prop`, el brazo derecho lo sostiene igual.
- `E.poses(f, claves, tr = 6)` → `{opts, sq, bob}`: claves `[[cuadro, {brazos, expr, tilt, headTilt, look...}], ...]`; llega a
  cada pose en `tr` cuadros con sobrepaso y la sostiene; `sq`/`bob` son el acento al llegar. Ejemplo (conversación):
  `const P = E.poses(f, [[0, {brazos: ["cae", "menton"], expr: "neutral", headTilt: -8}], [40, {brazos: "encoge", expr: "nervous", headTilt: 9}]]);
   const g = E.mezclaGestos(E.vivo(f, 4, 0.35), {sq: P.sq, bob: P.bob, headTilt: P.opts.headTilt, tilt: P.opts.tilt});
   ... opts: {mode: "stand", brazos: P.opts.brazos, expr: P.opts.expr, headTilt: g.headTilt, tilt: g.tilt, look: 0.6}`
  Pon a los que conversan mirándose (`look` ±0.6, `facing` ±0.5) y cambia de pose en cada frase del guion.
- `E.mezclaGestos(a, b, ...)` suma varios (bob, sq, roll, tilt, headTilt, look, nod; `sx` se multiplica). Ejemplo:
  `const g = E.mezclaGestos(E.vivo(f, 4), E.gesto(f, 86, "sorpresa"));
   actors.push({ x, y: 0, z, outfit: E.DON_PANCHO, seed: 4, s: 0.85, bob: g.bob, sq: g.sq, roll: g.roll, sx: g.sx,
     opts: { mode: "stand", expr: "shock", blink: g.blink, tilt: g.tilt, headTilt: g.headTilt, look: g.look, nod: g.nod } });`

## Piezas nuevas del corto `abuelaaura` (2026-12-24)
- Personajes: `opts.gafasY` mueve los lentes en la cara (para ponérselos o sacárselos); ropa `mayo: 0..1` hace crecer una mancha en la polera.
- Perro (`animales.js`): `orejas: "caidas"`, `collar: "#d8262e"`, `lengua: true`. Sin orejas caídas ni collar, de cerca parece venado.
- `cortos/abuelaaura/base.js` se puede importar desde otro corto: patio con parrón y mesa, `marcador` (pizarra de puntaje de Don Pancho),
  `numero` (número dorado que flota), `papasMayo` y `ensalada`. Los postes del parrón van en x -2,85 y 1,95 para no tapar la puerta.
- Lección: un número en pantalla tiene que verse desde la palabra que lo dice y quedarse al menos medio segundo.
- `cortos/<slug>/zonas.json` (opcional): cajas que el subtítulo no puede tapar, además de las caras. Úsalo siempre que haya un número o un letrero
  a la altura normal del subtítulo (73 % del alto). Formato en `tools/subs.py`. Si el video ya se renderizó, basta con subir `terminar.txt`.

## Piezas nuevas del corto `cabalas` (2026-12-27)
- Cara: `opts.cachetes` 0..1 (o `[izq, der]`, hasta ~1.6) infla las mejillas, de frente y de perfil. Vestuario: `calzon: "#ffd21f"` lo dibuja encima del pantalón
  (`etiqueta: true` = al revés, `calzonAt` 0..1 lo sube); no se dibuja en modo "sit". Brazo `"apunta"`: estirado hacia el lado, acusando.
- `cabalas/base.js`: `calle()` (cuadra de noche con manzana completa, puerta que se abre y ventana con pieza adentro), `corre`/`correVecino`, `fuegos`, `calzon`, `billete`
  (de fantasía), `lluviaBilletes`, `uva`, `copaUvas`, `lentejas`, `llaves`, `maletaVacia` (`G.abre(k)`). Banco de prueba: `_pruebas/cachetes`.
- Trampa: mira qué queda entre las piernas del personaje. Una pata de mesa o una grieta justo detrás se lee como parte del cuerpo (lo encontró el evaluador).
- Trampa: para `Shape.absarc` usa `Math.PI * 2`, no 6.2832: si se pasa de la vuelta completa no dibuja nada.

## Piezas nuevas del corto `puntajepaes` (2026-12-28)
- Cara: `opts.ojeras` 0..1 dibuja bolsas moradas bajo los ojos. En `puntajepaes/parte1.js`, `ojosRojos` (ojos enormes con venas y párpado que tirita) y `mechones` (pelo parado) se pegan
  encima de cualquier carta de frente.
- `puntajepaes/base.js`: `pieza()` (dormitorio; `acostado()` acuesta a un personaje), `living()` de día (sofá, notebook con `pantalla`, puerta, perro), `sentado()`, `pasaje()` de día con
  lienzo que se despliega y se cae. `parte2.js`: `altar()` con cientos de velas, bomberos con casco y manguera, quiltro con las mejillas infladas. `parte3.js`: calendario de taco, chat inventado, máscaras de teatro.
- El remate necesita su imagen ANTES del corte: el evaluador no entendía "teatro" hasta que Nico mostró las máscaras.
- Trampa: brazos sueltos en primer plano (manos que teclean) tienen que salir por el borde de abajo; si se cortan encima de la mesa parecen tubos.
- Trampa: un barrido de más de 1,5 m en un segundo deja a todos borrosos. Para mostrar gente aplaudiendo, recorre poco y termina quieto en el protagonista.

## Piezas nuevas del corto `perronuevo` (2026-12-29)
- Perro y gato que actúan (`animales.js`): `AN.animal("perro" | "gato", x, z, { expresivo: true, ojos: 1.45, iris, orejas, collar })`. En cada cuadro
  `animal.userData.anim(f, act)`; act: `ladra`, `orejas`, `cola`, `ojos`, `mirada`, `ceja`, `cierra`, `sube`, `ladea`, `giro`, `sentado`, `echado`, `pata`, `pataY`, `tiembla`
  (la lista con rangos está en `perronuevo/base.js`). Con `cierra` sobre 0.7 aparece un párpado redondo con su línea curva. Banco de prueba: `_pruebas/quiltro`.
- `E.CABEZAS`: registro de cabezas 3D que cuentan como caras para los subtítulos y para `espectador.py`. Los animales expresivos se registran solos.
- Sonidos nuevos: `ladrido`, `ladridos`, `ladrocielo` (los fuegos ladran), `gemido`, `jadeo`, `maullido`, `petardo`, `silbido`.
- `perronuevo/parte1.js`: cara de perro hecha de fuegos artificiales. `parte2.js`: `brazo()` (brazo suelto que abraza), gorritos, escudo de panales. `parte3.js`: pieza con cama vista desde
  afuera y desde abajo, tratado de paz, cohetes con cara, hueso de estrellas.
- Trampa: las cartas de efecto con `rot` giran sobre su borde de abajo, no sobre su centro; usa `gira()` de `perronuevo/parte3.js`.
- Trampa: un collar pegado a la cabeza se entierra en el pecho cuando el perro se sienta. Va más grande y compensa el giro y la inclinación de la cabeza.
- Trampa: un plano que parte debajo de un mueble no se entiende. Muestra primero el mueble desde afuera, medio segundo basta.
- `zonas.json` acepta `{"de", "a", "fija": y}`: pone a esa altura (en píxeles, hasta 1540) el subtítulo que parte entre esos cuadros. Sirve cuando un personaje entra desde abajo y el cálculo
  automático termina tapándole la cara.

## Cortos planos en 2D (`web/plano.js`, pedido de martin 2026-12-31: "el mismo formato de los videos que te mandé")
Para preguntas de prueba y explicaciones: dibujo plano, fondo oscuro, un solo color de acento, la tarjeta de la pregunta fija arriba y una animación por cada alternativa. Ejemplo completo: `cortos/paesrebaja/story.js`.
- La historia exporta `PLANO = true`, `TOTAL`, `CUES`, `MUSIC` y `dibuja(g, f)`: `g` es un lienzo 2D de 1080 x 1920. Todo lo demás (render.mjs, subtítulos, sonido, release) funciona igual. Un cuadro tarda 0,06 s: el corto entero se
  renderiza en el computador del agente en medio minuto (`node render.mjs <slug> /tmp/F "" --procs 3`), así que se prueba completo cada vez.
- Personajes del canal: `P.persona(g, {vestuario, seed, x, y, k, mirror, rot, sq}, f, opts)` (mismas caras y poses; borde claro para recortarse en lo oscuro). `P.brazo(personaje, x, y)` lleva la mano a un punto exacto. Don Pancho va en colores, el resto en grises.
- Reparto del alto: tarjeta 110 a 700, escena 705 a 1290 (piso), subtítulo 1410. Nada importante más allá de x = 1010 con el acercamiento de la cámara.
- Un solo modelo visual (una torre, una fila) que sirve para todas las alternativas: cada una le saca un pedazo distinto. La llave marca solo la parte de la que se habla.
- Letra: CMU Serif (`web/fuentes`, licencia OFL) y Archivo Black para subtítulos.

## Piezas nuevas del corto `estacionamiento` (2026-12-30): formato "pregunta con alternativas"
- **Letrero plano encima de todo**: `frame()` puede devolver `hud: (g) => ...` y se dibuja en un lienzo de 1080 x 1920, nítido, sin desenfoque, tinta ni color de cine. Sirve para tarjetas con texto que hay
  que leer. No cuenta como cara: deja libre la zona del subtítulo o fíjalo con `zonas.json`.
- `estacionamiento/tablero.js`: `tablero(f)` (tarjeta con la pregunta que crece con cada dato, alternativas que se encienden, se tachan o se ponen verdes, cuenta regresiva 3-2-1), `nota(f)` (la cuenta de cada
  alternativa, escrita bajo la escena) y `escrito(f)` (las dos). Los tiempos salen de las palabras: para otra pregunta basta cambiar `T`, `OPS` y `NOTAS`.
- `estacionamiento/mesa.js`: estudio oscuro con mesa y maqueta (`mesa().anim(f, { fichas, luz, numeros, auto, barrera })`), `ficha`, `baston`, `parquimetro`, cámara `CAM_MESA()`.
- `estacionamiento/lugar.js`: estacionamiento real con `barrera`, `relojPoste` y `cartel`. `parte1.js`: baliza giratoria, letras 3D ("44 %"), autos que cambian de color, foco de teatro.
- Palabra escrita en el vestido: `outfit.pecho: "PSU"` (`pechoCol`, `pechoBorde`), solo de frente y sin `mirror`.
- En `story.js`, `agacha(q)`: en un acercamiento, el personaje cuyo sombrero asomaría por encima de la tarjeta baja lo justo para quedar tapado.
- Trampa: `planoDe(f)` tiene que redondear `f`. El desenfoque de movimiento pide `f ± 0,25` y sin redondear mezcla dos planos en el corte.
