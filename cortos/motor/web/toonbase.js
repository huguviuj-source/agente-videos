// Derived from mromidev/claude-animated-shorts templates/bridge/toon.ts (MIT). Types stripped.
// Our own flat 2D cartoon cast (riflemen, officer, townsfolk, kid, parent) + 2D effects, drawn on a canvas.
// Construction v2 (characters.md, our own cast): superellipse heads (pointed crown 1.75 / full jaw 2.3, chin taper,
// seeded side bulge + tilt), bean torsos, single-stroke limbs with ink-dot hands, a thick-thin plum outline weighted
// away from the light, soft painted crescents, deadpan lidded eyes, no blush, no catchlights.
// Design space 600 x 1000 units (soles at y = 975); the canvas transform scales it.
export let INK = "#241726";
export let SKIN = "#ffe2c2";
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
                                   
let SH_SKIN     = [0.96, 0.86, 0.84]; // measured shadow/lit ratio on skin heads
const SH_CLOTH     = [0.64, 0.66, 0.74]; // torsos: lit side -> far side ~0.65
const SH_FELT     = [0.62, 0.62, 0.7];
/** estilo de dibujo activo. "rick": cabeza blanca redonda, contorno negro parejo, piernas y brazos de palo negros,
 *  ropa con dibujos (o.pattern "rayas" | "puntos" | "cuadros", o.patCol), pelo dibujado (o.hairStyle "lado" | "chasquilla"). */
export const STYLE = { name: "clasico", rick: false };
export const setStyle = (name) => {
  STYLE.name = name; STYLE.rick = name === "rick";
  if (STYLE.rick) {
    INK = "#141214"; SKIN = "#fbfaf6"; SH_SKIN = [0.84, 0.86, 0.9];
    Object.assign(BUILD.adult, { torso: 1.2, legs: 1.45, tw: 0.8 });
    Object.assign(BUILD.stout, { torso: 1.25, legs: 1.35, tw: 0.94 });
    Object.assign(BUILD.kid, { torso: 0.92, legs: 1.05, tw: 0.74 });
  } else {
    INK = "#241726"; SKIN = "#ffe2c2"; SH_SKIN = [0.96, 0.86, 0.84];
    Object.assign(BUILD.adult, { torso: 1.1, legs: 1.4, tw: 0.8 });
    Object.assign(BUILD.stout, { torso: 1.15, legs: 1.32, tw: 0.92 });
    Object.assign(BUILD.kid, { torso: 0.85, legs: 1.0, tw: 0.72 });
  }
};

                                              
                      
                                                                                                                             
                                                                                                                                
                
  
                           

const rad = (d        ) => (d * Math.PI) / 180;
const clamp = (x        , a        , b        ) => Math.max(a, Math.min(b, x));
export const mul = (c        , m    ) => {
  const n = parseInt(c.slice(1), 16);
  const ch = (v        , k        ) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255, m[0])}${ch((n >> 8) & 255, m[1])}${ch(n & 255, m[2])}`;
};
export const shade = (c        , k        ) => mul(c, [k, k, k]);
export const mix = (a        , b        , t        ) => {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const ch = (s        ) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};
/** deterministic per-character random in [0, 1) */
const rnd = (seed        , k        ) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const rotPts = (pts      , a        , cx        , cy        )       =>
  pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
const rotAbout = (q    , a        , c    )     => rotPts([q], a, c[0], c[1])[0];
const lerp2 = (a    , b    , t        )     => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** smooth curve from a through (near) k to b, as a polyline */
const curve = (a    , k    , b    , n = 10)       => {
  const c     = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], out       = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return out;
};

export const RIFLEMAN         = { jacket: "#357650", pants: "#3d4440", boots: INK, hat: "shako", belt: "#f1efe6", buttons: "#d9dde0", rifle: true };
export const OFFICER         = { ...RIFLEMAN, hat: "shako_tall", buttons: "#e8c45a", sash: "#c0353a", sword: true, moustache: "#4a3020", rifle: false, belt: null, build: "stout" };
export const KID         = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", build: "kid" };
export const PARENT         = { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#5a3b2a" };
/** personaje fijo del canal (elegido por martin): huaso con chupalla, chamanto rojo con banda azul y bigote. Usar seed 4. */
export const DON_PANCHO = { jacket: "#f2ece0", hat: "chupalla", cap: "#3a2a22", poncho: "#b8322e", ponchoStripe: "#f2ece0", ponchoTrim: "#23305e", moustache: "#3a2a1e", build: "stout" };
/** trajes por oficio (regla de martin 2026-12-09: quien tiene un oficio se viste como tal, con detalle). Mezclar con lo que se quiera:
 *  { ...OFICIOS.minero, skin: SKINS[2] }. Los props (linterna, lupa, pluma...) van en opts del cuadro. */
export const OFICIOS = {
  arqueologo: { jacket: "#e9dfc6", sleeves: true, chaleco: "#9a8460", hat: "explorador", cap: "#d8c38e", cuello: "camisa", cuelloCol: "#efe6d0", cinturon: "#6b4a2a", tejido: "sarga" },
  explorador: { jacket: "#c9b48a", sleeves: true, bolsillos: true, hat: "explorador", cap: "#d8c38e", cuello: "camisa", cuelloCol: "#d9c9a0", cinturon: "#5a3e22" },
  minero: { jacket: "#e0782c", sleeves: true, reflectivo: "#d9e04a", hat: "minero", cap: "#f2efe6", cuello: "redondo", cierre: true, mancha: true, tejido: "mezclilla" },
  minero1900: { jacket: "#5a4a3a", sleeves: true, hat: "gorro", cap: "#c98a2a", cuello: "redondo", mancha: true, tejido: "punto", cinturon: "#3a2a1e" },
  soldado: { jacket: "#4f5a34", sleeves: true, pattern: "camo", hat: "casco", cap: "#4f5a34", bolsillos: true, cinturon: "#3a3a28", cuello: "camisa", cuelloCol: "#4a5430" },
  marinero: { jacket: "#f4f2ec", sleeves: true, cuello: "marinero", hat: "marinero", tejido: "sarga" },
  capitan: { jacket: "#1f2a48", sleeves: true, buttons: "#e3b64a", cuello: "solapa", camisa: "#f4f1ea", corbata: "#141820", hat: "gorra", cap: "#f4f2ec", banda: "#141820", galon: 0 },
  medico: { jacket: "#f6f6f2", sleeves: true, cuello: "solapa", camisa: "#a9c9e8", corbata: "#2f4a7a", estetoscopio: true, nombre: true, lapices: true, tejido: "sarga" },
  enfermera: { jacket: "#e6f0f4", sleeves: true, cuello: "polo", estetoscopio: true, nombre: true, nombreCol: "#c0353a", hat: "hair", hair: "#3a2a20" },
  cientifico: { jacket: "#f6f6f2", sleeves: true, cuello: "solapa", camisa: "#cfd8e0", corbata: "#3a5a3a", glasses: "#2a2420", nombre: true, lapices: true },
  bombero: { jacket: "#262a36", sleeves: true, reflectivo: "#e6e04a", hat: "bombero", cap: "#b8322e", cierre: true, cuello: "redondo", tejido: "mezclilla" },
  carabinero: { jacket: "#3f5a3a", sleeves: true, hat: "kepi", buttons: "#e3b64a", insignia: "#e3b64a", cinturon: "#2a2620", cuello: "solapa", camisa: "#e8e4d4", corbata: "#22301f" },
  cura: { jacket: "#1e1c22", sleeves: true, cuello: "clerical", buttons: "#141218", tejido: "liso" },
  pescador: { jacket: "#e3b32e", sleeves: true, hat: "sueste", cap: "#e3b32e", cuello: "redondo", cierre: true, tejido: "liso" },
  ballenero: { jacket: "#2f3a4a", sleeves: true, hat: "gorro", cap: "#7a2a2a", tejido: "punto", cuello: "redondo" },
  cocinero: { jacket: "#f8f6f0", sleeves: true, hat: "toque", buttons: "#d9d4c8", cuello: "redondo", apron: "#f0ece2" },
  obrero: { jacket: "#3a5a8a", sleeves: true, chaleco: "#f08a2c", reflectivo: "#e6e8e0", hat: "helmet", cap: "#f2c230", tejido: "mezclilla" },
  profesor: { jacket: "#6a5a48", sleeves: true, cuello: "solapa", camisa: "#f1ede2", corbata: "#7a2a2a", glasses: "#2a2420" },
  campesino: { jacket: "#c9b48a", sleeves: true, hat: "sombrero", cap: "#7a5a3a", cuello: "camisa", tejido: "mezclilla" },
  periodista: { jacket: "#5a6a7a", sleeves: true, cuello: "solapa", camisa: "#f1ede2", corbata: "#3a2a4a", hat: "sombrero", cap: "#3a3a40", nombre: true },
  futbolista: { jacket: "#f4f2ec", sleeves: true, cuello: "redondo", numero: 10, numeroCol: "#141820", short: "#141820", shortCol: "#f4f2ec", medias: "#f4f2ec", shoes: "#e8503a", tejido: "punto", hat: "hair", hair: "#2a201a" },
  arquero: { jacket: "#3fae5a", sleeves: true, cuello: "redondo", numero: 1, numeroCol: "#f6f4ec", short: "#1f5a30", shortCol: "#8fe0a0", medias: "#3fae5a", shoes: "#f0b02a", guantes: "#f0c23a", tejido: "punto", hat: "hair", hair: "#1c1614" },
  arbitro: { jacket: "#f0e04a", sleeves: true, cuello: "polo", short: "#141820", shortCol: "#141820", medias: "#141820", shoes: "#141820", hat: "hair", hair: "#3a2a20" },
  entrenador: { jacket: "#23305e", sleeves: true, cierre: true, cuello: "redondo", nombre: true, hat: "cap", cap: "#23305e", tejido: "liso" },
  hincha: { jacket: "#c8322e", sleeves: true, cuello: "redondo", franja: "#f4f2ec", hat: "gorro", cap: "#c8322e", tejido: "punto" },
  urbano: { jacket: "#1c1e26", sleeves: true, cierre: true, cuello: "redondo", cadena: "#f0c23a", gafas: "#141820", hat: "hair", hair: "#2a1c16", hairStyle: "rulos", shoes: "#f4f2ec", tejido: "liso" },
  cantante: { jacket: "#b0243a", sleeves: true, cuello: "solapa", camisa: "#1c1a22", hat: "hair", hair: "#3a1e16", pelo: "largo", tejido: "liso", buttons: "#f0c23a" },
  rockero: { jacket: "#24222a", sleeves: true, cuello: "solapa", camisa: "#e8e4da", hat: "hair", hair: "#241a16", hairStyle: "chasquilla", tejido: "liso", insignia: "#c9ccd2" },
  animador: { jacket: "#1f3a7a", sleeves: true, cuello: "solapa", camisa: "#f4f1ea", bowtie: "#141820", hat: "hair", hair: "#3a2a20", hairStyle: "lado", tejido: "liso" },
  reportera: { jacket: "#d9465a", sleeves: true, cuello: "solapa", camisa: "#f4f1ea", hat: "hair", hair: "#4a2c1c", pelo: "largo", hairStyle: "lado", nombre: true },
  nadador: { jacket: "#2f6fc0", franja: "#f4f2ec", cuello: "redondo", hat: "cap", cap: "#c8322e", glasses: "#1c2a44", tejido: "liso" },
  tirador: { jacket: "#b8322e", sleeves: true, chaleco: "#23305e", cuello: "polo", hat: "cap", cap: "#23305e", gafas: "#d9822a", tejido: "sarga" },
  canoista: { jacket: "#c8322e", franja: "#f4f2ec", cuello: "redondo", vincha: "#f4f2ec", hat: "hair", hair: "#3a2418", pelo: "largo", tejido: "liso" },
  aviador: { jacket: "#6a4a2e", sleeves: true, cuello: "redondo", cuelloCol: "#efe6d6", cierre: true, hat: "gorro", cap: "#5a3e26", glasses: "#3a3a3a" },
};
export const SKINS = [SKIN, "#f5c9a0", "#ecd0b6", "#c99067"];

export const soldier = (v = 0, extra                  = {})         => {
  const o         = { ...RIFLEMAN, skin: SKINS[v % 4] };
  if (v % 4 === 1) o.moustache = "#4a3426";
  if (v % 4 === 3) o.moustache = "#2a201a";
  return { ...o, ...extra };
};

export const townsfolk = (v = 0)         => {
  const coats = ["#3f6fb5", "#8c3b4a", "#5d7a3a", "#b5653f", "#2f5f6a", "#7b5ac9"];
  const o         = { jacket: coats[v % 6], pants: "#3b3f52", boots: "#4a3426", skin: SKINS[v % 4] };
  return v % 2 ? { ...o, hat: "bonnet", dress: ["#d9a441", "#c25a7a", "#5a8fc2"][v % 3] } : { ...o, hat: "tophat" };
};

export class Pen {
  g                          ;
  ol = 12;
  /** [angle, cx, cy] rotation about (cx, cy), optional post-translation [.., dx, dy] */
  rot                  = null;
  constructor(g                          ) { this.g = g; }
  P(x        , y        )     {
    if (!this.rot) return [x, y];
    const r = this.rot, a = r[0], cx = r[1], cy = r[2], dx = r.length > 3 ? r[3] : 0, dy = r.length > 4 ? r[4] : 0, c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s + dx, cy + (x - cx) * s + (y - cy) * c + dy];
  }
  path(pts      , close         ) {
    const g = this.g;
    g.beginPath();
    pts.forEach((p, i) => { const [x, y] = this.P(p[0], p[1]); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    if (close) g.closePath();
  }
  /** filled shape with an ink outline; fill=null draws the outline only */
  poly(pts      , fill               , ol         ) {
    const g = this.g, w = ol ?? this.ol;
    this.path(pts, true);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (w) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); }
  }
  ell(cx        , cy        , rx        , ry        , fill               , ol         , a0 = 0, a1 = 360, rot = 0) {
    this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
  }
  /** thick round-capped limb with an ink rim (effects, rope) */
  line(pts      , fill        , w        , ink = true) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    if (ink) { this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * this.ol * 0.9; g.stroke(); }
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  stroke(pts      , w        , fill = INK) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  arc(cx        , cy        , rx        , ry        , a0        , a1        , w        , fill = INK) {
    const pts       = [];
    for (let i = 0; i <= 24; i++) pts.push([cx + rx * Math.cos(rad(a0 + ((a1 - a0) * i) / 24)), cy + ry * Math.sin(rad(a0 + ((a1 - a0) * i) / 24))]);
    this.stroke(pts, w, fill);
  }
  dot(cx        , cy        , r        , fill = INK) {
    const [x, y] = this.P(cx, cy);
    this.g.beginPath(); this.g.arc(x, y, r, 0, Math.PI * 2); this.g.fillStyle = fill; this.g.fill();
  }
  /** draw with a closed shape as clip */
  clip(pts      , fn            ) { const g = this.g; g.save(); this.path(pts, true); g.clip(); fn(); g.restore(); }
  /** flat fill + soft crescent on the side away from the light (light = canvas angle the light comes FROM).
   *  Radial ramp centred `shift` R toward the light: flat out to ~0.6 R on the far side, full shadow by ~0.8 R. */
  shadedFill(pts      , base        , shadow        , light        , R        , shift = 0.45, r0 = 1.05, r1 = 1.25) {
    const g = this.g, n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const [gx, gy] = this.P(cx + Math.cos(light) * shift * R, cy + Math.sin(light) * shift * R);
    const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
    gr.addColorStop(0, base); gr.addColorStop(r0 / r1, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** broad gradient across a shape along the light: lit edge = base, far edge = shadow (torsos, coats) */
  gradFill(pts      , base        , shadow        , light        , flat = 0.22) {
    const g = this.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
    let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; const d = x * dx + y * dy; lo = Math.min(lo, d); hi = Math.max(hi, d); }
    const dc = cx * dx + cy * dy;
    const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc)), [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
    const gr = g.createLinearGradient(ax, ay, bx, by);
    gr.addColorStop(0, base); gr.addColorStop(flat, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** thick-thin ink ring: w(θ) = w0 (1 + k cos(θ − thick)), θ from the contour centroid (canvas angles) */
  inkRing(pts      , w0        , thick        , k = STYLE.rick ? 0.12 : 0.45, col = INK) {
    const n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const out       = [], inn       = [];
    pts.forEach((q, i) => {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      let nx = b[1] - a[1], ny = a[0] - b[0]; // outward normal for clockwise-on-screen contours
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
      out.push([q[0] + nx * h, q[1] + ny * h]); inn.push([q[0] - nx * h, q[1] - ny * h]);
    });
    const g = this.g;
    const trace = (r      ) => { r.forEach(([x0, y0], i) => { const [x, y] = this.P(x0, y0); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); };
    g.beginPath(); trace(out); trace(inn.reverse());
    g.fillStyle = col; g.fill("evenodd");
  }
  /** flat strap with a thin ink rim (cross belts, sash, rifle, handles) */
  band(pts      , fill        , w        , rim        , cap                = "butt") {
    const g = this.g; g.lineCap = cap; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * rim; g.stroke();
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
    g.lineCap = "round";
  }
}

const ellPtsX = (cx, cy, rx, ry, a0, a1) => ellPts(cx, cy, rx, ry, a0, a1);
const ellPts = (cx        , cy        , rx        , ry        , a0 = 0, a1 = 360, rot = 0, n = 48)       => {
  const r = rad(rot), pts       = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return pts;
};

const rrect = (x0        , y0        , x1        , y1        , r        , n = 8)       => {
  const pts       = [];
  for (const [cx, cy, a] of [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]])
    for (let i = 0; i <= n; i++) pts.push([cx + r * Math.cos(rad(a + (90 * i) / n)), cy + r * Math.sin(rad(a + (90 * i) / n))]);
  return pts;
};

/** tapered stroke, thick end at a: brows, moustache halves */
const taper = (p     , a    , b    , wa        , wb        , col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly([[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2],
    [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2]], col, 0);
  p.dot(a[0], a[1], wa / 2, col); p.dot(b[0], b[1], wb / 2, col);
};

// ---------------- contours ----------------
                                                                                                                                             

/** superellipse "bean": separate crown / jaw exponents, egg taper (neg = narrower chin), one-side bulge, soft noise.
 *  Points run right -> down -> left -> up (clockwise on screen). */
export const blobPts = (cx        , cy        , B      , n = 72)       => {
  const ph = [rnd(B.seed, 11), rnd(B.seed, 12), rnd(B.seed, 13)].map((v) => v * Math.PI * 2);
  const pts       = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
    let X = Math.sign(c) * Math.abs(c) ** e;
    const Y = Math.sign(s) * Math.abs(s) ** e;
    X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
    const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
    const x = B.a * X * r, y = B.b * Y * r;
    pts.push([cx + x * Math.cos(B.rot) - y * Math.sin(B.rot), cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)]);
  }
  return pts;
};

/** measured head: H/W 0.94, slightly pointed crown (1.75), fuller jaw (2.3), chin taper -0.12, 8 % bulge to the facing side */
export const headBlob = (seed        , a = 118, facing = 0)       => STYLE.rick ? ({
  a, b: a * (0.96 + 0.04 * (rnd(seed, 1) - 0.5)),
  nTop: 2.05 + 0.1 * (rnd(seed, 2) - 0.5), nBot: 2.15 + 0.1 * (rnd(seed, 3) - 0.5),
  egg: -0.03, asym: 0.025 * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)), rot: rad(4 * (rnd(seed, 7) - 0.5)), noise: 0.004, seed,
}) : ({
  a, b: a * (0.94 + 0.08 * (rnd(seed, 1) - 0.5)),
  nTop: 1.75 + 0.3 * (rnd(seed, 2) - 0.5), nBot: 2.3 + 0.3 * (rnd(seed, 3) - 0.5),
  egg: -0.12 + 0.06 * (rnd(seed, 4) - 0.5),
  asym: (0.06 + 0.04 * rnd(seed, 5)) * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
  rot: rad(8 * (rnd(seed, 7) - 0.5)), noise: 0.008, seed,
});

/** thickest outline direction: away from the light, pulled toward the ground (64 deg measured for upper-left light) */
export const thickAngle = (light        ) => Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
const DEF_LIGHT = rad(-120);

// ---------------- faces ----------------
                                                                                                                                
                                                 
                                                                                                               
                                                                                                                            
/** eyes [back, front], brows [inner, outer] offsets in u (+ = down), mouth kind */
const FACE                                                                             = {
  neutral: { eye: ["lid", "lid"], brow: [0, -1], mouth: "dash" },
  stern: { eye: ["lid", "lid"], brow: [3, -2], mouth: "frown" },
  grin: { eye: ["happy", "happy"], brow: [-3, -3], mouth: "grin" },
  laugh: { eye: ["squeeze", "squeeze"], brow: [-4, -4], mouth: "laugh" },
  whistle: { eye: ["dash", "dash"], brow: [-2, -4], mouth: "o" },
  nervous: { eye: ["small", "small"], brow: [-3, 2], mouth: "wave" },
  shock: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "O" },
  relief: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "smileWide" },
  relief_open: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "grin" },
  dazed: { eye: ["spiral", "spiral"], brow: [-3, 2], mouth: "wave" },
  pained: { eye: ["squeeze", "lid"], brow: [-3, 2], mouth: "teeth" },
  smile: { eye: ["dot", "dot"], brow: [0, -1], mouth: "smirk" },
  smile_closed: { eye: ["happy", "happy"], brow: [0, -1], mouth: "smile" },
  lick: { eye: ["dot", "dot"], brow: [0, -1], mouth: "lick" },
  // expresiones 2026-12-22 (martin: "mejora las expresiones"): ojos grandes con brillo, cejas que actúan, bocas abiertas
  feliz: { eye: ["grande", "grande"], brow: [-4, -3], mouth: "grin", rubor: true },
  asombro: { eye: ["brillo", "brillo"], brow: [-8, -7], mouth: "grin", rubor: true },
  triste: { eye: ["pena", "pena"], brow: [-6, 3], mouth: "frown" },
  llanto: { eye: ["squeeze", "squeeze"], brow: [-6, 3], mouth: "tristeAbierta", lagrimas: true },
  furia: { eye: ["furia", "furia"], brow: [6, -5], mouth: "teeth" },
  concentrado: { eye: ["furia", "furia"], brow: [4, -2], mouth: "dash" },
  picaro: { eye: ["lid", "grande"], brow: [2, -6], mouth: "medio", ceja1: true },
  guino: { eye: ["happy", "grande"], brow: [-1, -4], mouth: "medio", rubor: true },
  grito: { eye: ["squeeze", "squeeze"], brow: [4, -4], mouth: "grito" },
  miedo: { eye: ["shock", "shock"], brow: [-8, 1], mouth: "teeth", sudor: true },
  orgullo: { eye: ["happy", "happy"], brow: [-4, -3], mouth: "smileWide", rubor: true },
  canta: { eye: ["happy", "happy"], brow: [-6, -1], mouth: "cantar" },
  atento: { eye: ["grande", "grande"], brow: [-2, -2], mouth: "smile" },
  duda: { eye: ["grande", "lid"], brow: [-6, -5], mouth: "wave", ceja1: true },
};
/** bocas para hablar (visemas): las usa opts.boca = ["A" | "E" | "I" | "O" | "U" | "M" | "F" | "L", apertura 0..1.2] (ver E.habla en engine.js) */
const visema = (p, v, a, mx, my, u, k, alegre) => {
  const D = (rx, ry, lengua) => { // boca abierta: media luna si está contento, óvalo si no; dientes arriba y lengua abajo
    ry = Math.max(1.6 * u, ry * a); rx *= k;
    const pts = alegre ? [...ellPtsX(mx, my - 0.25 * ry, rx, ry * 1.15, 0, 180)] : ellPtsX(mx, my, rx, ry, 0, 360);
    p.poly(pts, MOUTH, 0);
    p.clip(pts, () => { const top = alegre ? my - 0.25 * ry : my - ry; p.poly([[mx - rx, top - 2 * u], [mx + rx, top - 2 * u], [mx + rx, top + Math.min(3.4 * u, ry * 0.5)], [mx - rx, top + Math.min(3.4 * u, ry * 0.5)]], WHITE, 0);
      if (lengua && ry > 4 * u) p.ell(mx + 1.5 * u, my + ry * 0.8, rx * 0.62, ry * 0.5, TONGUE, 0); });
    p.poly(pts, null, 2.9 * u); };
  switch (v) {
    case "A": D(10.5 * u, 10 * u, true); break;
    case "E": D(12 * u, 6.2 * u, true); break;
    case "I": D(12.5 * u, 4 * u, false); break;
    case "L": D(9 * u, 5.4 * u, true); break;
    case "O": p.ell(mx, my + 0.5 * u, 7 * u * k, Math.max(3 * u, 8.4 * u * a), MOUTH, 3 * u); break;
    case "U": p.ell(mx + u, my, 4.6 * u * k, Math.max(2.6 * u, 5 * u * a), MOUTH, 3 * u); break;
    case "F": p.arc(mx, my - 2 * u, 8 * u * k, 4 * u, 15, 165, 3.6 * u); p.poly([[mx - 5 * u * k, my - 1 * u], [mx + 5 * u * k, my - 1 * u], [mx + 4.5 * u * k, my + 2 * u], [mx - 4.5 * u * k, my + 2 * u]], WHITE, 1.4 * u); break;
    default: if (alegre) p.arc(mx, my - 4 * u, 8 * u * k, 4.4 * u, 20, 160, 4 * u); else p.stroke([[mx - 6.5 * u * k, my], [mx + 6.5 * u * k, my - 0.6 * u]], 4 * u); // M, P, B: labios juntos
  }
};
const ALEGRES = new Set(["grin", "laugh", "smile", "smile_closed", "relief", "relief_open", "feliz", "asombro", "guino", "orgullo", "atento", "picaro", "lick", "canta"]);
const halfLid = (k      )       => (k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" ? "shockHalf" : k);
const eyeKind = (k      , lid        )       =>
  lid >= 1 && k !== "happy" && k !== "squeeze" && k !== "spiral" ? "dash" : lid > 0 ? (k === "grande" || k === "brillo" || k === "pena" || k === "furia" ? "lid" : halfLid(k)) : k;
const lidOf = (b                              ) => (b === true ? 1 : Number(b) || 0);

const eye = (p     , kind      , x        , ey        , u        , side        , look        , skin        ) => {
  const lx = x + look * 3 * u, lw = 3.8 * u;
  switch (kind) {
    case "dot": p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0); break;
    case "small": p.ell(lx, ey, 3 * u, 4.4 * u, INK, 0); break;
    case "lid": p.ell(lx, ey - u, 7 * u, 6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey - u], [x + 9 * u, ey - u]], lw); break;
    case "grande": p.ell(lx, ey, 6.2 * u, 8.2 * u, INK, 0); p.ell(lx - 1.8 * u, ey - 3.2 * u, 2.1 * u, 2.6 * u, WHITE, 0); p.dot(lx + 1.8 * u, ey + 3 * u, 1 * u, WHITE); break;
    case "brillo": p.ell(lx, ey, 8 * u, 10 * u, INK, 0); p.ell(lx - 2.3 * u, ey - 3.8 * u, 3 * u, 3.7 * u, WHITE, 0); p.dot(lx + 2.6 * u, ey + 3.6 * u, 1.7 * u, WHITE); p.dot(lx - 1.6 * u, ey + 4.6 * u, 0.9 * u, WHITE); break;
    case "pena": p.ell(lx, ey + u, 5.6 * u, 7 * u, INK, 0); p.ell(lx - 1.6 * u, ey - 1.4 * u, 1.9 * u, 2.3 * u, WHITE, 0);
      p.poly([[x - 10 * u, ey - 11 * u], [x + 10 * u, ey - 11 * u], [x + 10 * u, ey - (side < 0 ? 7.5 : 1.5) * u], [x - 10 * u, ey - (side < 0 ? 1.5 : 7.5) * u]], skin, 0); p.stroke([[x - 9 * u, ey - (side < 0 ? 1.8 : 7) * u], [x + 9 * u, ey - (side < 0 ? 7 : 1.8) * u]], 2.6 * u); break;
    case "furia": p.ell(lx, ey, 6 * u, 7 * u, INK, 0); p.ell(lx - 1.4 * u, ey + 0.6 * u, 1.6 * u, 1.9 * u, WHITE, 0);
      p.poly([[x - 11 * u, ey - 10 * u], [x + 11 * u, ey - 10 * u], [x + 11 * u, ey - (side < 0 ? 0.5 : 6) * u], [x - 11 * u, ey - (side < 0 ? 6 : 0.5) * u]], skin, 0); p.stroke([[x - 9.5 * u, ey - (side < 0 ? 6 : 0.8) * u], [x + 9.5 * u, ey - (side < 0 ? 0.8 : 6) * u]], 3 * u); break;
    case "slit": p.ell(lx, ey, 7 * u, 2.6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey], [x + 9 * u, ey]], lw); break;
    case "happy": p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw); break;
    case "dash": p.stroke([[x - 8.5 * u, ey], [x + 8.5 * u, ey]], lw); break;
    case "squeeze": p.stroke([[x + 6 * u * side, ey - 5 * u], [x - 6 * u * side, ey], [x + 6 * u * side, ey + 5 * u]], lw); break;
    case "shock": case "shockHalf":
      p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u); p.dot(lx - side * 1.5 * u, ey + 1.5 * u, 3 * u);
      if (kind === "shockHalf") { p.ell(x, ey, 11 * u, 11 * u, skin, 0, 180, 360); p.stroke([[x - 11 * u, ey], [x + 11 * u, ey]], 2.6 * u); }
      break;
    default: {
      const s       = [];
      for (let t = 1; t < 15; t++) s.push([x + Math.cos(t * 0.9) * t * 0.55 * u, ey + Math.sin(t * 0.9) * t * 0.55 * u]);
      p.stroke(s, 2.4 * u);
    }
  }
};

/** open "D" mouth with a white teeth band (+ tongue) */
const dmouth = (p     , mx        , y        , rx        , ry        , u        , tongue = false) => {
  p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
  p.clip([[mx - rx, y], [mx + rx, y], [mx + rx, y + 3 * u], [mx - rx, y + 3 * u]], () => p.ell(mx, y, rx, ry, WHITE, 0, 0, 180));
  if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, TONGUE, 0);
  p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
};

const mouth = (p     , kind        , mx        , my        , u        , k = 1) => {
  const mw = 4 * u;
  switch (kind) {
    case "dash": p.stroke([[mx - 5.5 * u * k, my], [mx + 5.5 * u * k, my - 0.8 * u]], mw); break;
    case "frown": p.arc(mx, my + 3 * u, 6.5 * u * k, 3.5 * u, 200, 340, mw); break;
    case "smirk": p.arc(mx + u, my - 3 * u, 7 * u * k, 4 * u, 10, 150, mw); break;
    case "smile": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); break;
    case "smileWide": p.arc(mx, my - 4 * u, 11 * u * k, 6 * u, 15, 165, mw); break;
    case "grin": dmouth(p, mx, my - u, 12 * u * k, 8 * u, u); break;
    case "laugh": dmouth(p, mx, my, 16 * u * k, 11 * u, u, true); break;
    case "o": p.ell(mx + 4 * u, my, 3.5 * u, 4 * u, MOUTH, 2.8 * u); break;
    case "O": p.ell(mx, my + 2 * u, 9 * u * k, 11 * u, MOUTH, 3.2 * u); break;
    case "wave": { const s       = []; for (let i = 0; i <= 12; i++) s.push([mx - 9 * u * k + i * 1.5 * u * k, my + 1.5 * u * Math.sin(i * 1.3)]); p.stroke(s, 3 * u); break; }
    case "teeth":
      p.poly([[mx - 12 * u * k, my - 4 * u], [mx + 12 * u * k, my - 4 * u], [mx + 11 * u * k, my + 4 * u], [mx - 11 * u * k, my + 4 * u]], WHITE, 3 * u);
      for (const j of [-1, 0, 1]) p.stroke([[mx + j * 6 * u * k, my - 4 * u], [mx + j * 6 * u * k, my + 4 * u]], 1.5 * u);
      break;
    case "medio": p.stroke(curve([mx - 8 * u * k, my + u], [mx + 2 * u * k, my + 4.5 * u], [mx + 11 * u * k, my - 5 * u], 12), mw); p.stroke(curve([mx + 9 * u * k, my - 7 * u], [mx + 12 * u * k, my - 6 * u], [mx + 13 * u * k, my - 3.5 * u], 5), 2.4 * u); break;
    case "tristeAbierta": { const b = ellPtsX(mx, my + 5 * u, 11 * u * k, 9 * u, 180, 360); p.poly(b, MOUTH, 3 * u); p.clip(b, () => p.ell(mx, my + 5 * u, 6.5 * u * k, 3.6 * u, TONGUE, 0)); break; }
    case "grito": { const b = ellPtsX(mx, my + 3 * u, 14 * u * k, 13.5 * u, 0, 360); p.poly(b, MOUTH, 0); p.clip(b, () => { p.poly([[mx - 14 * u, my - 12 * u], [mx + 14 * u, my - 12 * u], [mx + 14 * u, my - 6 * u], [mx - 14 * u, my - 6 * u]], WHITE, 0); p.ell(mx, my + 14 * u, 9 * u * k, 7 * u, TONGUE, 0); }); p.poly(b, null, 3.2 * u); break; }
    case "cantar": p.ell(mx, my + 2 * u, 8.5 * u * k, 10 * u, MOUTH, 3.2 * u); p.clip(ellPtsX(mx, my + 2 * u, 8 * u * k, 9.5 * u, 0, 360), () => p.ell(mx, my + 10 * u, 6 * u * k, 5 * u, TONGUE, 0)); break;
    case "lick": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); p.ell(mx + 6 * u * k, my + 3 * u, 3.6 * u, 4.6 * u, TONGUE, 2.4 * u); break;
  }
};

/** mejillas infladas (hámster): bultos que salen del contorno de la cabeza, con brillo y rubor. lado 1 = de perfil */
const cachetes = (p, cx, cy, u, k, skin, lado) => {
  const [a, b] = Array.isArray(k) ? k : [k, k]; if (a <= 0.02 && b <= 0.02) return;
  for (const [s, q] of lado ? [[1, b]] : [[-1, a], [1, b]]) { if (q <= 0.02) continue; const rx = (13 + (lado ? 17 : 15) * q) * u, ry = (12 + (lado ? 16 : 13) * q) * u, x = cx + s * (lado ? 27 + 17 * q : 27 + 13 * q) * u, y = cy + (lado ? 21 : 19) * u;
    p.ell(x, y, rx, ry, skin, 4.2 * u); p.ell(x - s * 11 * u, y - 2 * u, rx * 0.86, ry * 0.93, skin, 0); // tapa el contorno hacia adentro de la cara
    p.ell(x + s * 2 * u, y + 2 * u, rx * 0.5, ry * 0.42, "rgba(236,104,96,0.30)", 0); p.ell(x + s * 0.3 * rx, y - 0.46 * ry, rx * 0.2, ry * 0.1, "rgba(255,255,255,0.65)", 0); }
};
/** calzón a la vista encima del pantalón (o.calzon = color; o.calzonAt = 0..1 lo sube desde las rodillas; o.etiqueta: true = al revés, con la etiqueta afuera) */
const calzonFrente = (p, o, torsoBot, HH, u) => { const d = (1 - (o.calzonAt ?? 1)) * 0.75 * HH, y0 = torsoBot - 0.2 * HH + d, c = o.calzon, q = [[300 - 34 * u, y0], [300 + 34 * u, y0], [300 + 36 * u, y0 + 15 * u], [300 + 22 * u, y0 + 20 * u], [300 + 9 * u, y0 + 31 * u], [300 - 9 * u, y0 + 31 * u], [300 - 22 * u, y0 + 20 * u], [300 - 36 * u, y0 + 15 * u]];
  p.poly(q, c, 3 * u); p.band([[300 - 34.5 * u, y0 + 2.5 * u], [300 + 34.5 * u, y0 + 2.5 * u]], shade(c, 0.82), 5 * u, 1.4 * u);
  for (const s of [-1, 1]) { p.stroke([[300 + s * 21 * u, y0 + 17 * u], [300 + s * 9 * u, y0 + 27.5 * u]], 1.3 * u, shade(c, 0.7)); p.stroke([[300 + s * 28 * u, y0 + 8 * u], [300 + s * 18 * u, y0 + 11 * u]], 1.2 * u, "rgba(120,80,0,0.25)"); p.stroke([[300 + s * 5 * u, y0 + 6 * u], [300 + s * 4 * u, y0 + 27 * u]], 1.2 * u, "rgba(120,80,0,0.28)"); }
  if (o.etiqueta) { p.poly([[300 - 5.5 * u, y0 + 3 * u], [300 + 5.5 * u, y0 + 3 * u], [300 + 6 * u, y0 + 14 * u], [300 - 5 * u, y0 + 14 * u]], "#ffffff", 1.5 * u); for (const k of [6, 9, 11.5]) p.stroke([[300 - 3 * u, y0 + k * u], [300 + 3.2 * u, y0 + k * u]], 1 * u, "#8a8f9a"); } };

/** face v2 (front / 3-4). u = 1 % of the head path width W. Eyes 26u apart on the centre line, brows 20u up, mouth 20u
 *  down, everything slid toward the facing side. No blush, no catchlights. */
export const faceFront = (p     , cx        , cy        , W        , expr      , facing        , look        , lid        , brim         ,
  skin        , moustache         , stout = false, X = {}) => {
  const u = W / 100, F = FACE[expr], fx = cx + 7 * u * facing, cj = X.ceja ?? [0, 0];
  cachetes(p, cx, cy, u, X.cachetes ?? 0, skin ?? SKIN, 0); // opts.cachetes 0..1: mejillas llenas de comida (o [izq, der])
  if (F.rubor || X.rubor) for (const sd of [-1, 1]) { const [gx, gy] = p.P(fx + sd * 25 * u, cy + 12 * u), gr = p.g.createRadialGradient(gx, gy, 0, gx, gy, 9 * u); gr.addColorStop(0, "rgba(240,110,100,0.42)"); gr.addColorStop(1, "rgba(240,110,100,0)"); p.g.fillStyle = gr; p.g.beginPath(); p.g.arc(gx, gy, 9 * u, 0, 7); p.g.fill(); }
  const ex = (F.eye[0] === "shock" ? 12 : 13) * u, ey = cy;
  for (const side of [-1, 1]) {
    const x = fx + side * ex;
    const kind = eyeKind(F.eye[(facing ? side === facing : side > 0) ? 1 : 0], lid);
    if (X.ojeras) p.ell(x + side * 1.5 * u, ey + 8 * u, 12 * u, 9.5 * u, `rgba(96,58,120,${0.5 * X.ojeras})`, 0); // opts.ojeras 0..1: noches sin dormir
    eye(p, kind, x, ey, u, side, look, skin);
    if (X.ojeras) for (const [q, l] of [[13.5, 9], [17, 7]]) p.stroke([[x - l * u, ey + (q - 2.5) * u], [x, ey + (q + 0.8) * u], [x + l * u, ey + (q - 2.5) * u]], 1.5 * u, `rgba(74,40,92,${0.75 * X.ojeras})`);
    const una = F.ceja1 && side < 0 ? 0.15 : 1, [dI, dO] = [F.brow[0] * una + cj[0], F.brow[1] * una + cj[1]], by = ey - (brim ? 17 : 20) * u;
    if ((kind === "shock" || kind === "shockHalf") && expr !== "miedo") p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
    else taper(p, [x - side * 8.5 * u, by + dI * u], [x + side * 8.5 * u, by + dO * u], 5 * u, 2.5 * u);
  }
  const mx = cx + 8 * u * facing, my = cy + 20 * u;
  if (X.boca) visema(p, X.boca[0], X.boca[1] ?? 1, mx, my, u, 1, ALEGRES.has(expr)); else mouth(p, F.mouth, mx, my, u);
  if (F.lagrimas) for (const sd of [-1, 1]) { const tx = fx + sd * 15 * u, t = X.fase ?? 0; p.stroke(curve([tx, ey + 5 * u], [tx + sd * 6 * u, ey + 14 * u], [tx + sd * 5 * u, ey + 30 * u], 8), 5 * u, "#8fd0ff"); p.stroke(curve([tx, ey + 5 * u], [tx + sd * 6 * u, ey + 14 * u], [tx + sd * 5 * u, ey + 30 * u], 8), 1.8 * u, "#e6f6ff"); p.ell(tx + sd * (5 + 3 * t) * u, ey + (32 + 12 * t) * u, 3.4 * u, 4.6 * u, "#8fd0ff", 1.4 * u); }
  if (F.sudor) p.ell(cx + 40 * u * (facing || 1), cy - 20 * u, 3.6 * u, 6 * u, "#9fd4ff", 2 * u);
  if (moustache) for (const s of [-1, 1])
    taper(p, [mx + s * 1.5 * u, cy + 12.5 * u], [mx + s * (stout ? 19 : 15) * u, cy + (stout ? 10.5 : 15) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (expr === "nervous") p.ell(cx + 40 * u * (facing || 1), cy - 22 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};

/** profile face (facing screen-right): one eye, brow, nose tick, mouth near the front edge; no skin bump nose, no ear */
const faceSide = (p     , hx        , hy        , W        , expr      , lid        , brim         , skin        , moustache         , stout = false, X = {}) => {
  const u = W / 100, F = FACE[expr], ex = hx + 27 * u, ey = hy;
  cachetes(p, hx, hy, u, X.cachetes ?? 0, skin ?? SKIN, 1);
  const kind = eyeKind(F.eye[1], lid);
  eye(p, kind, ex, ey, u, 1, 0.6, skin);
  const by = ey - (brim ? 17 : 20) * u, [dI, dO] = F.brow;
  if (kind === "shock" || kind === "shockHalf") p.arc(ex, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
  else taper(p, [ex + 8 * u, by + dI * u], [ex - 7 * u, by - u + dO * u], 5 * u, 2.5 * u);
  p.stroke([[hx + 44 * u, hy + 4 * u], [hx + 47.5 * u, hy + 9 * u], [hx + 43 * u, hy + 10 * u]], 3 * u);
  if (X.boca) visema(p, X.boca[0], X.boca[1] ?? 1, hx + 33 * u, hy + 21 * u, u, 0.62, ALEGRES.has(expr)); else mouth(p, F.mouth, hx + 33 * u, hy + 21 * u, u, 0.62);
  if (moustache) taper(p, [hx + 41 * u, hy + 13.5 * u], [hx + 25 * u, hy + (stout ? 11.5 : 16) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (expr === "nervous") p.ell(hx - 30 * u, hy - 24 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};

// ---------------- hats ----------------
const BONNET = "#e9cf8f", BONNET_BRIM = "#d6b46a";
/** parts of a hat that sit behind the head (bonnet) */
const hatBehind = (p     , o        , H      , cx        , hc        , light        , thick        , ow        , side         ) => {
  if (o.pelo === "largo") { // pelo largo que cae detrás de la cabeza hasta los hombros
    const c = o.hair || "#4a3426", u = H.a / 50, L = 2.05 * H.b, q = [];
    for (let i = 0; i <= 18; i++) { const th = Math.PI * (1 + i / 18); q.push([cx + Math.cos(th) * H.a * 1.1, hc + Math.sin(th) * H.b * 1.08]); }
    q.push([cx + H.a * 1.2, hc + 0.55 * L]); for (let i = 0; i <= 10; i++) q.push([cx + H.a * (1.16 - 0.232 * i), hc + (i % 2 ? 0.62 : 0.7) * L]); q.push([cx - H.a * 1.2, hc + 0.55 * L]);
    p.shadedFill(q, c, mul(c, SH_FELT), light, H.a * 1.4); p.clip(q, () => { for (const k of [-0.95, -0.8, 0.8, 0.95]) p.stroke(curve([cx + k * H.a, hc - 0.2 * H.b], [cx + k * 1.12 * H.a, hc + 0.6 * H.b], [cx + k * 1.04 * H.a, hc + 0.66 * L], 8), 1.8 * u, shade(c, 0.62)); }); p.poly(q, null, ow * 0.85); }
  if (o.hat !== "bonnet") return;
  const bb = blobPts(cx - (side ? 12 : 0) * (H.a / 50), hc - 0.07 * 2 * H.b, { ...H, a: H.a * 1.17, b: H.b * 1.13, asym: 0, egg: 0.04, seed: H.seed + 3 });
  p.shadedFill(bb, BONNET, mul(BONNET, SH_CLOTH), light, H.a * 1.17);
  p.inkRing(bb, ow * 0.85, thick);
};

/** dibujos de ropa recortados al torso: rayas, rayasH, puntos, cuadros */
const drawPattern = (p, kind, col, cx, cy, a, b, u, seed) => {
  const x0 = cx - 1.3 * a, x1 = cx + 1.3 * a, y0 = cy - 1.25 * b, y1 = cy + 1.25 * b;
  const V = () => { for (let x = x0 + 4 * u; x < x1; x += 13 * u) p.stroke([[x, y0], [x, y1]], 4.6 * u, col); };
  const Hz = () => { for (let y = y0 + 4 * u; y < y1; y += 13 * u) p.stroke([[x0, y], [x1, y]], 4.6 * u, col); };
  if (kind === "rayas") V();
  else if (kind === "rayasH") Hz();
  else if (kind === "puntos") { let r = 0; for (let y = y0; y < y1; y += 10 * u, r++) for (let x = x0 + (r % 2) * 5 * u; x < x1; x += 10 * u) p.dot(x, y, 2.3 * u, col); }
  else if (kind === "cuadros") { p.g.globalAlpha = 0.55; V(); Hz(); p.g.globalAlpha = 1; }
  else if (kind === "camo") { // camuflaje militar: manchas orgánicas de dos tonos (col y un tono más oscuro)
    const dark = shade(col, 0.62), r = (i) => rnd(seed + 31, i);
    for (let i = 0; i < 26; i++) { const x = x0 + r(i) * (x1 - x0), y = y0 + r(i + 50) * (y1 - y0), rx = (7 + 9 * r(i + 99)) * u, ry = (4 + 6 * r(i + 140)) * u;
      p.ell(x, y, rx, ry, i % 3 ? col : dark, 0, 0, 360, r(i + 7) * 180); }
  }
};

/** pelo dibujado (estilo rick): masa con borde dentado, un poco más grande que el cráneo, mechones marcados */
const rickHair = (p, o, hp, H, cx, hc, light, seed, facing, side) => {
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 4.4 * u;
  const st = o.hairStyle || "corto", s = side ? -1 : o.hairSide ?? (facing ? -Math.sign(facing) : rnd(seed, 22) < 0.5 ? -1 : 1);
  const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const cut = (x) => {
    const xn = (x - cx) / H.a;
    if (st === "lado") return crown + HH * (0.22 + 0.36 * ss(-0.1, 0.95, s * xn));
    if (st === "chasquilla") return crown + HH * 0.35;
    if (side) return crown + HH * (0.27 + 0.3 * ss(0.1, 0.9, -xn));
    return crown + HH * (0.25 + 0.06 * ss(0.3, 1, Math.abs(xn)));
  };
  const keep = (q) => q[1] < cut(q[0]);
  const n = hp.length, i0 = Math.max(0, hp.findIndex((q, i) => keep(q) && !keep(hp[(i + n - 1) % n])));
  const arc = [...hp.slice(i0), ...hp.slice(0, i0)].filter(keep).map(([x, y]) => [cx + (x - cx) * 1.045, hc + (y - hc) * 1.045]);
  if (arc.length < 3) return;
  const [x0] = arc[arc.length - 1], [x1] = arc[0], N = 14;
  for (let i = 1; i < N; i++) {
    const x = x0 + ((x1 - x0) * i) / N, tip = st === "chasquilla" ? (i % 2 ? 7 : -2) : i % 2 ? 3.5 : 0;
    arc.push([x, cut(x) + tip * u + (rnd(seed, 30 + i) - 0.5) * 2 * u]);
  }
  const col = o.hair || "#4a3426";
  if (st === "rizos") { // rizos cortos y apretados con volumen arriba y costados rebajados (pelo afro corto)
    const fx = cx + 5 * u * (side ? 0 : facing), ri = []; // [x, y, radio]: tres hileras que forman un copete redondo, más alto al centro
    for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) ri.push([cx + sd * H.a * (1.0 - 0.03 * i), hc - (0.12 + 0.15 * i) * H.b, (0.05 + 0.03 * i) * H.a, 1]);
    [[11, 0.95, -0.8, 1.7, 0.13], [10, 0.92, -0.98, 0.62, 0.17], [8, 0.66, -1.22, 0.42, 0.18]].forEach(([m, rx, y0, cae, q], h) => { for (let i = 0; i < m; i++) { const t = (2 * i) / (m - 1) - 1;
      ri.push([(h ? fx : cx) + t * rx * H.a + (rnd(seed, 70 + h * 20 + i) - 0.5) * 5 * u, hc + (y0 + cae * t * t * (h ? 0.55 : 0.12) + 0.07 * (rnd(seed, 130 + h * 20 + i) - 0.5)) * H.b, (q + 0.035 * rnd(seed, 190 + h * 20 + i)) * H.a, 0]); } });
    for (const [x, y, q] of ri) p.ell(x, y, q + 2.2 * u, q + 2.2 * u, INK, 0);
    p.ell(fx, hc - 0.97 * H.b, 0.8 * H.a, 0.24 * H.b, col, 0); for (const [x, y, q] of ri) p.ell(x, y, q - 1.2 * u, q - 1.2 * u, col, 0);
    ri.forEach(([x, y, q, lado], i) => { if (lado) return; const g0 = 360 * rnd(seed, 250 + i); // cada rizo es un tirabuzón con su brillo
      p.arc(x, y, q * 0.62, q * 0.56, g0, g0 + 230, 1.7 * u, shade(col, 0.55)); p.arc(x + 0.5 * u, y - q * 0.12, q * 0.5, q * 0.44, 200, 320, 1.6 * u, shade(col, 1.9)); p.arc(x, y, q * 0.24, q * 0.22, g0 + 90, g0 + 300, 1.3 * u, shade(col, 1.5)); }); return; }
  if (st === "rulos") { // rulos: racimos redondos alrededor del cráneo
    const N2 = 11, ri = []; for (let i = 0; i <= N2; i++) { const th = Math.PI * (1.02 + 0.96 * (i / N2)); ri.push([cx + Math.cos(th) * H.a * 0.98, hc - 0.12 * H.b + Math.sin(th) * H.b * 0.96, (0.24 + 0.05 * rnd(seed, 60 + i)) * H.a]); }
    for (let i = 0; i < 7; i++) ri.push([cx + (i - 3) * 0.25 * H.a, crown + (0.2 + 0.05 * (i % 2)) * HH, 0.2 * H.a]);
    p.ell(cx, crown + 0.17 * HH, 0.8 * H.a, 0.19 * HH, col, 0);
    for (const [x, y, q] of ri) p.ell(x, y, q, q, INK, 0); p.ell(cx, crown + 0.17 * HH, 0.76 * H.a, 0.16 * HH, col, 0); for (const [x, y, q] of ri) p.ell(x, y, q - 3.4 * u, q - 3.4 * u, col, 0);
    for (const [x, y, q] of ri) { p.arc(x, y, q * 0.55, q * 0.5, 190, 330, 1.8 * u, shade(col, 1.45)); p.arc(x, y, q * 0.62, q * 0.6, 20, 130, 1.6 * u, shade(col, 0.6)); } return; }
  if (st === "puntas" || st === "atras") { // "puntas": mechones cortos parados hacia arriba; "atras": peinado hacia atrás con volumen y canas (o.canas) en las sienes
    const fx = cx + 5 * u * (side ? 0 : facing), pu = st === "puntas", N3 = pu ? 9 : 7, top = [[fx - 0.99 * H.a, hc - 0.16 * H.b], [fx - 1.03 * H.a, hc - 0.5 * H.b]];
    for (let i = 0; i <= N3; i++) { const t = (2 * i) / N3 - 1, x = fx + t * 0.93 * H.a, base = hc - (1.0 - 0.36 * t * t) * H.b, alto = pu ? (0.3 + 0.12 * rnd(seed, 80 + i)) * (1 - 0.45 * t * t) : 0.17 * (1 - 0.5 * t * t) + 0.03 * (i % 2), lad = pu ? s * 0.07 + t * 0.08 : s * 0.1;
      if (pu) { top.push([x - 0.09 * H.a, base - 0.05 * H.b], [x + lad * H.a, base - alto * H.b], [x + 0.08 * H.a, base - 0.1 * H.b]); } else top.push([x, base - alto * H.b]); }
    top.push([fx + 1.03 * H.a, hc - 0.5 * H.b], [fx + 0.99 * H.a, hc - 0.16 * H.b], [fx + 0.86 * H.a, hc - 0.4 * H.b]);
    const fr = pu ? 0.5 : 0.62; for (let i = 0; i <= 8; i++) { const t = 1 - (2 * i) / 8; top.push([fx + t * 0.76 * H.a, hc - (fr + 0.1 * (1 - t * t) + (i % 2 ? 0.045 : 0)) * H.b]); }
    top.push([fx - 0.86 * H.a, hc - 0.4 * H.b]);
    p.shadedFill(top, col, mul(col, SH_FELT), light, H.a, 0.3);
    p.clip(top, () => {
      if (o.canas) for (const sd of [-1, 1]) for (let i = 0; i < 9; i++) { const y = hc - (0.18 + 0.07 * i) * H.b, x = fx + sd * (0.98 - 0.012 * i) * H.a; p.stroke([[x, y], [x - sd * (0.2 - 0.012 * i) * H.a, y - 0.12 * H.b]], 2.6 * u, i % 3 ? o.canas : shade(o.canas, 0.8)); }
      for (let i = 0; i < 13; i++) { const t = (2 * i) / 12 - 1, x = fx + t * 0.8 * H.a, y = hc - (0.68 + 0.08 * rnd(seed, 90 + i)) * H.b, c = shade(col, i % 2 ? 0.62 : 1.5);
        p.stroke(curve([x, y], [x + (pu ? 0.02 : 0.05) * s * H.a, y - 0.2 * H.b], [x + (pu ? 0.05 : 0.16) * s * H.a, y - (pu ? 0.42 : 0.36) * H.b], 6), 1.5 * u, c); } });
    p.poly(top, null, ow); return; }
  p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
  p.clip(arc, () => {
    for (let i = 0; i < 8; i++) {
      const x = cx + (rnd(seed, 40 + i) - 0.5) * 1.5 * H.a, y = crown + (0.05 + 0.2 * rnd(seed, 50 + i)) * HH;
      p.arc(x, y, 9 * u, 5 * u, 200, 320, 1.7 * u, shade(col, 0.6));
    }
  });
  p.poly(arc, null, ow);
};

const hatOn = (p     , o        , hp      , H      , cx        , hc        , light        , seed        , facing        , side         ) => {
  if (STYLE.rick && o.hat === "hair") return rickHair(p, o, hp, H, cx, hc, light, seed, facing, side);
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 5 * u;
  const a = H.rot + rad(4 * (rnd(seed, 20) - 0.5)); // tilt with the head, +-2 deg extra
  const R = (pts      ) => rotPts(pts, a, cx, hc);
  const sag = (yb        , wb        )       => {
    const base       = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; base.push([cx + wb * (2 * t - 1), yb + 3 * u * (1 - (2 * t - 1) ** 2)]); }
    return base;
  };
  if (o.hat === "shako" || o.hat === "shako_tall") {
    const tall = o.hat === "shako_tall", yb = crown + 0.25 * HH, ht = (tall ? 0.66 : 0.56) * HH, wb = 46 * u, wt = 52 * u;
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, "#3a3d47", "#24262d", light, wt, 0.4);
    if (tall) p.clip(body, () => p.band(R([[cx - wt - 5 * u, yb - ht + 0.07 * HH], [cx + wt + 5 * u, yb - ht + 0.07 * HH]]), "#e8c45a", 0.06 * HH, 1.5 * u));
    p.poly(body, null, ow);
    const deg = (a * 180) / Math.PI;
    if (side) {
      p.poly(R([[cx + 36 * u, yb - 1 * u], [cx + 60 * u, yb + 8 * u], [cx + 34 * u, yb + 6 * u]]), "#16171b", 2.5 * u);
      const [tx, ty] = R([[cx + 24 * u, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);
    } else {
      const [px, py] = R([[cx + 3 * u * facing, yb + 3 * u]])[0];
      p.ell(px, py, 34 * u, 0.045 * HH, "#16171b", 2.5 * u, 0, 180, deg); // peak
      const [bx, by] = R([[cx, yb - 0.45 * ht]])[0];
      p.ell(bx, by, 7 * u, 6 * u, tall ? "#e8c45a" : "#c9ccd2", 2 * u, 0, 360, deg); // badge plate
      p.arc(bx, by, 3.5 * u, 2.8 * u, 200, 500, 1.6 * u);
      const [tx, ty] = R([[cx, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u); // green tuft
    }
  } else if (o.hat === "cap" || o.hat === "hair") {
    const cut = crown + (o.hat === "cap" ? 0.3 : 0.42) * HH;
    const keep = (x        , y        ) => y < cut || (side && o.hat === "hair" && x < cx - 6 * u && y < hc + 0.42 * H.b);
    // start the arc at the first kept point after a dropped one, so the kept run is contiguous and the cut closes it
    const n = hp.length, startIdx = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
    const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([x, y]) => keep(x, y))
      .map(([x, y]) => [cx + (x - cx) * 1.03, hc + (y - hc) * 1.03]      );
    if (arc.length < 3) return;
    if (o.hat === "hair") { // scalloped lower edge
      const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
      for (let i = 1; i < 6; i++) arc.push([x0 + ((x1 - x0) * i) / 6, y0 + ((y1 - y0) * i) / 6 + (i % 2 ? 4 * u : 0)]);
    }
    const col = o.hat === "cap" ? o.cap  : o.hair ;
    p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
    if (o.hat === "cap" && o.capPattern) p.clip(arc, () => drawPattern(p, o.capPattern, o.capPatCol ?? "#f4f1ea", cx, crown + 0.15 * HH, H.a, 0.2 * HH, u, seed));
    p.poly(arc, null, ow);
    if (o.hat === "hair") {
      const s = side ? -1 : facing || 1;
      p.stroke([[cx + s * 10 * u, cut - 30 * u], [cx + s * 2 * u, cut - 12 * u]], 1.2 * u);
    }
    if (o.hat === "cap") {
      const deg = (a * 180) / Math.PI;
      if (side) p.poly(R([[cx + 40 * u, cut - 2 * u], [cx + 74 * u, cut + 4 * u], [cx + 40 * u, cut + 6 * u]]), shade(col, 0.8), ow);
      else {
        const s = facing || (rnd(seed, 21) < 0.5 ? -1 : 1), [px, py] = R([[cx + s * 4 * u, cut + 1.5 * u]])[0];
        p.ell(px, py, STYLE.rick ? 36 * u : 32 * u, (STYLE.rick ? 0.1 : 0.06) * HH, shade(col, 0.8), ow, 0, 180, deg);
      }
    }
  } else if (o.hat === "helmet") { // casco de obrero
    const col = o.cap || "#f2c230", yb = crown + 0.3 * HH, deg = (a * 180) / Math.PI;
    const [dx, dy] = R([[cx, yb]])[0];
    const dome = R(ellPtsX(cx, yb, 0.5 * W, 0.4 * HH, 180, 360));
    p.shadedFill(dome, col, mul(col, SH_FELT), light, 0.5 * W, 0.4);
    p.poly(dome, null, ow);
    p.stroke(R([[cx, yb - 0.38 * HH], [cx, yb - 0.04 * HH]]), 3 * u, shade(col, 0.8));
    p.ell(dx, dy, 0.6 * W, 0.05 * HH, shade(col, 0.85), ow, 0, 360, deg);
  } else if (o.hat === "casco") { // casco militar de acero (verde oliva) con red de camuflaje, ribete y barboquejo
    const col = o.cap || "#4f5a34", yb = crown + 0.34 * HH, deg = (a * 180) / Math.PI;
    const [dx, dy] = R([[cx, yb]])[0];
    const dome = R(ellPtsX(cx, yb, 0.56 * W, 0.47 * HH, 180, 360));
    p.shadedFill(dome, col, mul(col, SH_FELT), light, 0.56 * W, 0.4);
    p.clip(dome, () => { // red: rombos finos + hojitas de camuflaje
      for (let k = -6; k <= 6; k++) { p.stroke(R([[cx + k * 9 * u, yb], [cx + k * 9 * u + 40 * u, yb - 0.5 * HH]]), 1.1 * u, "rgba(30,34,18,0.55)");
        p.stroke(R([[cx + k * 9 * u, yb], [cx + k * 9 * u - 40 * u, yb - 0.5 * HH]]), 1.1 * u, "rgba(30,34,18,0.55)"); }
      for (let i = 0; i < 7; i++) { const [lx, ly] = R([[cx + (rnd(seed, i + 60) - 0.5) * 0.9 * W, yb - (0.08 + 0.3 * rnd(seed, i + 70)) * HH]])[0]; p.ell(lx, ly, 6 * u, 3 * u, i % 2 ? "#6b7a3c" : "#3a4426", 0, 0, 360, rnd(seed, i) * 180); }
    });
    p.poly(dome, null, ow);
    p.ell(dx, dy, 0.64 * W, 0.06 * HH, shade(col, 0.78), ow, 0, 360, deg);
    if (!side) for (const sx of [-1, 1]) p.stroke(R([[cx + sx * 0.5 * W, yb + 0.02 * HH], [cx + sx * 0.42 * W, hc + 0.55 * H.b], [cx, hc + 1.02 * H.b]]), 1.8 * u, "#2e2a1e");
    else p.stroke(R([[cx - 0.1 * W, yb + 0.02 * HH], [cx + 0.05 * W, hc + 0.9 * H.b]]), 1.8 * u, "#2e2a1e");
  } else if (o.hat === "sueste") { // sombrero de hule de marinero (sueste): copa baja y ala ancha caída atrás
    const col = o.cap || "#e3b32e", yb = crown + 0.26 * HH, ht = 0.24 * HH, wb = 0.29 * W, wt = 0.22 * W, deg = (a * 180) / Math.PI;
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx - wt * 0.6, yb - ht * 1.12], [cx + wt * 0.6, yb - ht * 1.12], [cx + wt, yb - ht]]);
    const [bx, by] = R([[cx, yb + 2 * u]])[0];
    p.ell(bx, by + 0.02 * HH, 0.6 * W, 0.1 * HH, shade(col, 0.82), ow, 0, 360, deg);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.poly(body, null, ow);
    for (const k of [-0.5, 0, 0.5]) p.stroke(R([[cx + k * wt, yb - ht * 1.05], [cx + k * wt * 1.15, yb - 2 * u]]), 1.6 * u, shade(col, 0.7));
    p.stroke(R([[cx - wt, yb - 0.05 * HH], [cx + wt, yb - 0.05 * HH]]), 2 * u, shade(col, 0.65));
    if (!side) for (const sx of [-1, 1]) p.stroke(R([[cx + sx * 0.5 * W, yb + 0.03 * HH], [cx + sx * 0.4 * W, hc + 0.6 * H.b], [cx, hc + 1.02 * H.b]]), 1.8 * u, shade(col, 0.55));
  } else if (o.hat === "chupalla") { // sombrero de paja chileno
    const col = "#e6c67e", yb = crown + 0.24 * HH, ht = 0.3 * HH, wb = 0.3 * W, wt = 0.27 * W, deg = (a * 180) / Math.PI;
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => p.band(R([[cx - wt - 4 * u, yb - 0.07 * HH], [cx + wt + 4 * u, yb - 0.07 * HH]]), o.cap || "#3a2a22", 0.09 * HH, 0.8 * u));
    p.poly(body, null, ow);
    const [bx, by] = R([[cx, yb + 1 * u]])[0];
    p.ell(bx, by, 0.66 * W, 0.075 * HH, shade(col, 0.92), ow, 0, 360, deg);
  } else if (o.hat === "tophat") {
    const yb = crown + 0.22 * HH, ht = 0.8 * HH, wb = 0.31 * W, wt = 0.33 * W, col = "#2e2a36";
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => p.band(R([[cx - wt - 4 * u, yb - 0.13 * HH], [cx + wt + 4 * u, yb - 0.13 * HH]]), shade(o.jacket, 0.9), 0.14 * HH, 0.8 * u));
    p.poly(body, null, ow);
    const [bx, by] = R([[cx, yb + 1 * u]])[0];
    p.ell(bx, by, 0.45 * W, 0.05 * HH, "#1d1b22", ow, 0, 360, (a * 180) / Math.PI);
  } else if (o.hat === "tricornio") { // sombrero de tres picos (capitán, 1700s), ribete dorado
    const col = o.cap || "#1f1c24", gold = o.trim || "#e3b64a", yb = crown + 0.27 * HH;
    const bot = [], top = [];
    for (let i = 0; i <= 16; i++) { const t = i / 16, x = 2 * t - 1; bot.push([cx + 0.7 * W * x, yb - 0.24 * HH * x * x + 0.05 * HH * (1 - x * x)]); }
    for (let i = 0; i <= 16; i++) { const t = i / 16, x = 1 - 2 * t; top.push([cx + 0.62 * W * x, yb - 0.24 * HH * x * x - 0.06 * HH - 0.4 * HH * Math.max(0, 1 - Math.abs(x) / 0.55) ** 0.6]); }
    const body = R([...bot, ...top]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, 0.6 * W, 0.4);
    p.stroke(R(bot), 3.2 * u, gold);
    p.poly(body, null, ow);
  } else if (o.hat === "bonnet") {
    const [bx, by] = R([[cx + (side ? 6 * u : 0), crown + 0.16 * HH]])[0];
    p.arc(bx, by, 0.5 * W, 0.2 * HH, 200, 340, 7 * u, BONNET_BRIM);
    p.arc(bx, by, 0.5 * W + 3.5 * u, 0.2 * HH + 3.5 * u, 200, 340, 1.2 * u);
    const cy = hc + H.b * 0.98;
    p.stroke([[cx - 14 * u, cy - 4 * u], [cx, cy + 2 * u], [cx + 14 * u, cy - 4 * u]], 2 * u, BONNET_BRIM);
  } else if (o.hat === "explorador") { // casco de explorador (salacot): copa alta redonda con cinta, ala corta todo alrededor y botón
    const col = o.cap || "#d8c38e", yb = crown + 0.3 * HH, deg = (a * 180) / Math.PI, [dx, dy] = R([[cx, yb]])[0];
    p.ell(dx, dy + 0.02 * HH, 0.7 * W, 0.09 * HH, shade(col, 0.8), ow, 0, 360, deg);
    const dome = R(ellPtsX(cx, yb, 0.53 * W, 0.56 * HH, 180, 360));
    p.shadedFill(dome, col, mul(col, SH_FELT), light, 0.53 * W, 0.4);
    p.clip(dome, () => { p.band(R([[cx - 0.6 * W, yb - 0.08 * HH], [cx + 0.6 * W, yb - 0.08 * HH]]), o.banda ?? "#6b5a3a", 0.08 * HH, 0.8 * u);
      for (let k = -3; k <= 3; k++) p.stroke(R([[cx + k * 0.13 * W, yb - 0.13 * HH], [cx + k * 0.05 * W, yb - 0.55 * HH]]), 1.2 * u, "rgba(0,0,0,0.13)"); });
    p.poly(dome, null, ow);
    const [tx, ty] = R([[cx, yb - 0.56 * HH]])[0]; p.ell(tx, ty, 6 * u, 3.5 * u, shade(col, 0.8), 1.6 * u, 0, 360, deg);
    p.ell(dx, dy + 0.02 * HH, 0.7 * W, 0.09 * HH, shade(col, 0.9), ow, 0, 180, deg);
  } else if (o.hat === "minero") { // casco minero: copa con nervio, cinta reflectante y lámpara frontal encendida
    const col = o.cap || "#f2efe6", yb = crown + 0.3 * HH, deg = (a * 180) / Math.PI, [dx, dy] = R([[cx, yb]])[0];
    const dome = R(ellPtsX(cx, yb, 0.53 * W, 0.45 * HH, 180, 360));
    p.shadedFill(dome, col, mul(col, SH_FELT), light, 0.53 * W, 0.4);
    p.clip(dome, () => { p.band(R([[cx - 0.6 * W, yb - 0.09 * HH], [cx + 0.6 * W, yb - 0.09 * HH]]), o.reflectivo ?? "#d9e04a", 0.06 * HH, 0.6 * u); p.stroke(R([[cx - 0.6 * W, yb - 0.09 * HH], [cx + 0.6 * W, yb - 0.09 * HH]]), 1.6 * u, "#e9eef2"); });
    p.poly(dome, null, ow); p.stroke(R([[cx, yb - 0.44 * HH], [cx, yb - 0.22 * HH]]), 3 * u, shade(col, 0.8));
    p.ell(dx, dy, 0.62 * W, 0.055 * HH, shade(col, 0.85), ow, 0, 360, deg);
    const [lx, ly] = R([[cx, yb - 0.21 * HH]])[0];
    p.ell(lx, ly, 18 * u, 14 * u, "rgba(255,236,160,0.22)", 0); p.ell(lx, ly, 9.5 * u, 7.5 * u, "#3a3a3e", 1.6 * u, 0, 360, deg); p.ell(lx, ly, 6.5 * u, 5 * u, "#fff4b8", 0, 0, 360, deg); p.dot(lx - 2 * u, ly - 1.5 * u, 1.6 * u, "#ffffff");
  } else if (o.hat === "gorra" || o.hat === "kepi") { // gorra de plato con visera (marino, carabinero = "kepi" verde con escudo dorado)
    const kp = o.hat === "kepi", col = o.cap || (kp ? "#3f5a3a" : "#f4f2ec"), yb = crown + 0.26 * HH, ht = 0.3 * HH, wb = 0.5 * W, wt = 0.6 * W, deg = (a * 180) / Math.PI;
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx - wt * 0.82, yb - ht * 1.14], [cx + wt * 0.82, yb - ht * 1.14], [cx + wt, yb - ht]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => { p.band(R([[cx - wt - 4 * u, yb - 0.07 * HH], [cx + wt + 4 * u, yb - 0.07 * HH]]), o.banda ?? (kp ? "#22301f" : "#1a1e2a"), 0.12 * HH, 0.8 * u); p.stroke(R([[cx - wt, yb - ht * 0.98], [cx + wt, yb - ht * 0.98]]), 1.4 * u, "rgba(0,0,0,0.2)"); });
    p.poly(body, null, ow);
    p.stroke(R([[cx - 0.42 * W, yb - 0.005 * HH], [cx + 0.42 * W, yb - 0.005 * HH]]), 1.8 * u, o.escudo ?? "#e3b64a");
    if (side) p.poly(R([[cx + 36 * u, yb - 1 * u], [cx + 64 * u, yb + 8 * u], [cx + 34 * u, yb + 6 * u]]), "#141418", 2.5 * u);
    else { const [px, py] = R([[cx + 2 * u * facing, yb + 1.5 * u]])[0]; p.ell(px, py, 0.5 * W, 0.1 * HH, "#141418", ow, 0, 180, deg); p.arc(px - 0.12 * W, py + 0.03 * HH, 0.22 * W, 0.04 * HH, 20, 160, 1.6 * u, "rgba(255,255,255,0.35)"); }
    const [bx, by] = R([[cx, yb - 0.18 * HH]])[0]; p.ell(bx, by, 7.5 * u, 8.5 * u, o.escudo ?? "#e3b64a", 1.4 * u, 0, 360, deg); p.dot(bx, by, 2.6 * u, shade(o.escudo ?? "#e3b64a", 0.65)); p.dot(bx - 2 * u, by - 3 * u, 1.2 * u, "rgba(255,255,255,0.75)");
  } else if (o.hat === "marinero") { // gorro blanco de marinero con ala vuelta hacia arriba
    const col = o.cap || "#f8f8f4", yb = crown + 0.22 * HH;
    const dome = R(ellPtsX(cx, yb, 0.44 * W, 0.27 * HH, 180, 360));
    p.shadedFill(dome, col, mul(col, SH_FELT), light, 0.44 * W, 0.4); p.poly(dome, null, ow);
    const br = R(curve([cx - 0.52 * W, yb - 0.05 * HH], [cx, yb + 0.07 * HH], [cx + 0.52 * W, yb - 0.05 * HH], 14)); p.band(br, shade(col, 0.95), 0.1 * HH, 1.4 * u); costura(p, br, u, "rgba(0,0,0,0.22)");
  } else if (o.hat === "bombero") { // casco de bombero chileno: ala larga atrás, cresta al medio y escudo de bronce al frente
    const col = o.cap || "#b8322e", yb = crown + 0.3 * HH, deg = (a * 180) / Math.PI, [dx, dy] = R([[cx, yb]])[0];
    p.ell(dx, dy + 0.025 * HH, 0.72 * W, 0.1 * HH, shade(col, 0.7), ow, 0, 360, deg);
    const dome = R(ellPtsX(cx, yb, 0.55 * W, 0.5 * HH, 180, 360));
    p.shadedFill(dome, col, mul(col, SH_FELT), light, 0.55 * W, 0.4);
    p.clip(dome, () => { for (const k of [-0.32, 0.32]) p.stroke(R([[cx + k * W, yb], [cx + k * 0.4 * W, yb - 0.48 * HH]]), 2.2 * u, "rgba(0,0,0,0.2)"); });
    p.poly(dome, null, ow); p.band(R([[cx, yb - 0.5 * HH], [cx, yb - 0.3 * HH]]), shade(col, 0.82), 6 * u, 1.2 * u);
    const sh = R([[cx - 0.17 * W, yb - 0.04 * HH], [cx + 0.17 * W, yb - 0.04 * HH], [cx + 0.2 * W, yb - 0.3 * HH], [cx, yb - 0.42 * HH], [cx - 0.2 * W, yb - 0.3 * HH]]);
    p.poly(sh, o.escudo ?? "#d9a84a", 1.6 * u); const [ex, ey] = R([[cx, yb - 0.22 * HH]])[0]; p.dot(ex, ey, 4 * u, shade(o.escudo ?? "#d9a84a", 0.65)); p.dot(ex - 2 * u, ey - 6 * u, 1.4 * u, "rgba(255,255,255,0.7)");
  } else if (o.hat === "toque") { // gorro de cocinero
    const col = o.cap || "#fbfaf6", yb = crown + 0.26 * HH, deg = (a * 180) / Math.PI;
    for (const [px, py, r] of [[-0.32, -0.5, 0.26], [0.32, -0.5, 0.26], [0, -0.62, 0.3], [-0.12, -0.42, 0.25], [0.14, -0.42, 0.25]]) { const [qx, qy] = R([[cx + px * W, yb + py * HH]])[0]; p.ell(qx, qy, r * W, r * 0.85 * HH, col, ow, 0, 360, deg); }
    const band = R([[cx - 0.47 * W, yb + 0.02 * HH], [cx + 0.47 * W, yb + 0.02 * HH], [cx + 0.45 * W, yb - 0.26 * HH], [cx - 0.45 * W, yb - 0.26 * HH]]);
    p.shadedFill(band, col, mul(col, SH_FELT), light, 0.47 * W, 0.4); p.clip(band, () => { for (let k = -4; k <= 4; k++) p.stroke(R([[cx + k * 0.1 * W, yb], [cx + k * 0.1 * W, yb - 0.26 * HH]]), 1 * u, "rgba(0,0,0,0.12)"); }); p.poly(band, null, ow);
  } else if (o.hat === "gorro") { // gorro de lana (minero, pescador, ballenero): copa tejida y doblez con elástico
    const col = o.cap || "#d99a2a", yb = crown + 0.36 * HH;
    const dome = R(ellPtsX(cx, yb, 0.55 * W, 0.52 * HH, 180, 360));
    p.shadedFill(dome, col, mul(col, SH_FELT), light, 0.55 * W, 0.4);
    p.clip(dome, () => { for (let k = -8; k <= 8; k++) p.stroke(R(curve([cx + k * 0.07 * W, yb], [cx + k * 0.06 * W, yb - 0.3 * HH], [cx + k * 0.02 * W, yb - 0.52 * HH], 8)), 1.1 * u, "rgba(0,0,0,0.16)"); });
    p.poly(dome, null, ow);
    const cuff = R([...sag(yb + 0.04 * HH, 0.57 * W).reverse(), [cx - 0.57 * W, yb - 0.11 * HH], [cx + 0.57 * W, yb - 0.11 * HH]]);
    p.shadedFill(cuff, shade(col, 0.96), mul(col, SH_FELT), light, 0.57 * W, 0.4);
    p.clip(cuff, () => { for (let x = cx - 0.6 * W; x < cx + 0.6 * W; x += 4 * u) p.stroke(R([[x, yb - 0.12 * HH], [x, yb + 0.06 * HH]]), 1.6 * u, "rgba(0,0,0,0.17)"); });
    p.poly(cuff, null, ow);
  } else if (o.hat === "boina") { // boina ladeada
    const col = o.cap || "#2a2a34", yb = crown + 0.16 * HH, deg = (a * 180) / Math.PI + 8, [bx, by] = R([[cx + 6 * u, yb]])[0];
    p.ell(bx, by, 0.6 * W, 0.17 * HH, col, ow, 0, 360, deg); p.ell(bx + 3 * u, by - 2 * u, 0.45 * W, 0.09 * HH, shade(col, 1.25), 0, 180, 360, deg);
    const [nx, ny] = R([[cx + 8 * u, yb - 0.17 * HH]])[0]; p.stroke([[nx, ny + 4 * u], [nx + 2 * u, ny - 3 * u]], 2.4 * u, col);
  } else if (o.hat === "sombrero") { // sombrero de fieltro con hendidura y cinta
    const col = o.cap || "#6a4a32", yb = crown + 0.24 * HH, ht = 0.34 * HH, wb = 0.3 * W, wt = 0.27 * W, deg = (a * 180) / Math.PI;
    const [bx, by] = R([[cx, yb + 1 * u]])[0]; p.ell(bx, by, 0.68 * W, 0.08 * HH, shade(col, 0.88), ow, 0, 360, deg);
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht * 0.9], [cx - wt * 0.4, yb - ht], [cx, yb - ht * 0.86], [cx + wt * 0.4, yb - ht], [cx + wt, yb - ht * 0.9]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => { p.band(R([[cx - wt - 4 * u, yb - 0.08 * HH], [cx + wt + 4 * u, yb - 0.08 * HH]]), o.banda ?? "#2a1e16", 0.08 * HH, 0.8 * u); p.stroke(R([[cx, yb - ht * 0.86], [cx, yb - ht * 0.45]]), 1.6 * u, "rgba(0,0,0,0.22)"); });
    p.poly(body, null, ow);
    p.ell(bx, by, 0.68 * W, 0.08 * HH, shade(col, 0.95), ow, 0, 180, deg);
  } else if (o.hat === "pascuero") { // gorro del Viejito Pascuero: cono de felpa roja que cae hacia un lado, borde de piel blanca y pompón
    const col = o.cap || "#c8262c", piel = o.trim || "#f8f6f0", yb = crown + 0.3 * HH, sd = o.hatSide ?? 1, deg = (a * 180) / Math.PI;
    const tip = [cx + sd * 0.62 * W, yb - 0.12 * HH];
    const cone = R([...sag(yb, 0.52 * W).reverse(), ...curve([cx - sd * 0.46 * W, yb - 0.05 * HH], [cx - sd * 0.05 * W, yb - 0.72 * HH], [cx + sd * 0.5 * W, yb - 0.44 * HH], 10),
      tip, ...curve([cx + sd * 0.5 * W, yb - 0.28 * HH], [cx + sd * 0.3 * W, yb - 0.42 * HH], [cx + sd * 0.5 * W, yb - 0.05 * HH], 6)]);
    p.shadedFill(cone, col, mul(col, SH_FELT), light, 0.55 * W, 0.45);
    p.clip(cone, () => { for (let k = 0; k < 5; k++) p.stroke(R(curve([cx - sd * (0.3 - k * 0.12) * W, yb - 0.02 * HH], [cx - sd * (0.1 - k * 0.1) * W, yb - (0.45 + k * 0.03) * HH], [cx + sd * (0.2 + k * 0.06) * W, yb - (0.5 - k * 0.02) * HH], 8)), 1.4 * u, "rgba(0,0,0,0.14)");
      p.stroke(R(curve([cx - sd * 0.3 * W, yb - 0.1 * HH], [cx - sd * 0.08 * W, yb - 0.55 * HH], [cx + sd * 0.3 * W, yb - 0.55 * HH], 8)), 4 * u, "rgba(255,255,255,0.16)"); });
    p.poly(cone, null, ow);
    // borde de piel: banda gruesa con borde ondulado de mechones
    const fur = [], n = 16;
    for (let i = 0; i <= n; i++) { const t = i / n, x = cx + 0.6 * W * (2 * t - 1); fur.push([x, yb + 0.1 * HH + 3 * u * (1 - (2 * t - 1) ** 2) + (i % 2 ? 2.5 * u : 0)]); }
    for (let i = n; i >= 0; i--) { const t = i / n, x = cx + 0.58 * W * (2 * t - 1); fur.push([x, yb - 0.12 * HH + (i % 2 ? -2.5 * u : 0)]); }
    const furR = R(fur); p.shadedFill(furR, piel, mul(piel, SH_FELT), light, 0.6 * W, 0.35);
    p.clip(furR, () => { for (let i = 0; i < 26; i++) { const x = cx + (rnd(seed, 300 + i) - 0.5) * 1.15 * W, y = yb + (rnd(seed, 330 + i) - 0.5) * 0.18 * HH; p.arc(...R([[x, y]])[0], 4 * u, 3 * u, 200, 340, 1.2 * u, "rgba(120,110,100,0.35)"); } });
    p.poly(furR, null, ow);
    // pompón que cuelga de la punta
    const [px, py] = R([[tip[0], tip[1] + 0.1 * HH]])[0];
    p.ell(px, py, 0.17 * W, 0.17 * W, piel, ow, 0, 360, deg);
    p.ell(px - 3 * u, py - 4 * u, 0.08 * W, 0.06 * W, "rgba(255,255,255,0.8)", 0, 0, 360, deg);
    for (let i = 0; i < 7; i++) { const an = (i / 7) * Math.PI * 2; p.arc(px + Math.cos(an) * 0.1 * W, py + Math.sin(an) * 0.1 * W, 3 * u, 2 * u, 0, 180, 1 * u, "rgba(120,110,100,0.4)"); }
  } else if (o.hat === "mitra") { // mitra de obispo o papa: dos puntas altas de tela blanca con galón de oro al medio y abajo, y cruz bordada
    const col = o.cap || "#f8f6ee", oro = o.trim || "#d9a84a", yb = crown + 0.26 * HH, ht = 1.05 * HH, w0 = 0.44 * W;
    const body = R([[cx - w0, yb + 0.02 * HH], ...curve([cx - w0, yb - 0.1 * HH], [cx - 0.5 * W, yb - 0.6 * ht], [cx, yb - ht], 10), ...curve([cx, yb - ht], [cx + 0.5 * W, yb - 0.6 * ht], [cx + w0, yb - 0.1 * HH], 10), [cx + w0, yb + 0.02 * HH]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, w0, 0.45);
    p.clip(body, () => {
      p.band(R([[cx, yb + 0.02 * HH], [cx, yb - ht]]), oro, 0.16 * W, 1.2 * u);
      p.band(R([[cx - w0 - 4 * u, yb - 0.06 * HH], [cx + w0 + 4 * u, yb - 0.06 * HH]]), oro, 0.12 * HH, 1.2 * u);
      for (let k = 0; k < 9; k++) { const [dx, dy] = R([[cx, yb - 0.2 * HH - k * 0.09 * ht]])[0]; p.dot(dx, dy, 2 * u, shade(oro, 0.7)); }
      const [qx, qy] = R([[cx, yb - 0.55 * ht]])[0]; p.stroke([[qx - 9 * u, qy], [qx + 9 * u, qy]], 4.5 * u, "#b0262a"); p.stroke([[qx, qy - 11 * u], [qx, qy + 11 * u]], 4.5 * u, "#b0262a");
      p.stroke(R(curve([cx - 0.3 * W, yb - 0.1 * HH], [cx - 0.32 * W, yb - 0.5 * ht], [cx - 0.08 * W, yb - 0.9 * ht], 8)), 3 * u, "rgba(255,255,255,0.35)");
    });
    p.poly(body, null, ow);
  } else if (o.hat === "corona") { // corona de rey mago: aro de oro con puntas, gemas y borde de terciopelo
    const col = o.cap || "#e3b64a", gem = o.gema || "#c0262a", yb = crown + 0.24 * HH, ht = 0.34 * HH, w0 = 0.48 * W;
    const vel = R(ellPtsX(cx, yb - 0.02 * HH, 0.42 * W, 0.36 * HH, 180, 360)); p.shadedFill(vel, o.terciopelo || "#7a1f3a", mul(o.terciopelo || "#7a1f3a", SH_FELT), light, 0.42 * W, 0.4); p.poly(vel, null, ow);
    const pts = [[cx - w0, yb + 0.04 * HH]];
    for (let i = 0; i <= 8; i++) { const x = cx - w0 + (i / 8) * 2 * w0; pts.push([x, yb - (i % 2 ? 0.55 : 1) * ht]); if (i < 8) pts.push([x + w0 / 8, yb - 0.5 * ht]); }
    pts.push([cx + w0, yb + 0.04 * HH]);
    const cr = R(pts); p.shadedFill(cr, col, mul(col, SH_FELT), light, w0, 0.6); p.poly(cr, null, ow);
    p.band(R([[cx - w0, yb - 0.05 * HH], [cx + w0, yb - 0.05 * HH]]), shade(col, 0.85), 0.07 * HH, 1 * u);
    for (let i = 0; i <= 8; i += 2) { const [gx, gy] = R([[cx - w0 + (i / 8) * 2 * w0, yb - ht]])[0]; p.ell(gx, gy, 3.5 * u, 3.5 * u, "#f8f0d0", 1.2 * u); }
    for (const dx of [-0.6, 0, 0.6]) { const [gx, gy] = R([[cx + dx * w0, yb - 0.05 * HH]])[0]; p.ell(gx, gy, 4.5 * u, 5.5 * u, dx ? (o.gema2 || "#2a6ab8") : gem, 1.4 * u); p.dot(gx - 1.5 * u, gy - 2 * u, 1.3 * u, "rgba(255,255,255,0.8)"); }
  }
};

// ---------------- bodies ----------------
                                
/** held prop; for the hammer the number is the strike 0 (raised) .. 1 (struck) */
                                                                    

const BUILD                                                                        = {
  adult: { a: 118, torso: 1.1, legs: 1.4, tw: 0.8 },
  stout: { a: 118, torso: 1.15, legs: 1.32, tw: 0.92 },
  kid: { a: 112, torso: 0.85, legs: 1.0, tw: 0.72 },
};

                         
                                                                                                                                            
                                                               
                                                                                      
                                                     
  

const footStroke = (p     , a    , b    , w        , col        ) => {
  if (col !== INK) p.stroke([a, b], w + 3, INK);
  p.stroke([a, b], w, col);
};

/** media de deportista: de la mitad de la pierna al tobillo, con dos franjas arriba */
const media = (p, pc, col, u) => { const q = pc.slice(Math.floor(pc.length * 0.52)); p.stroke(q, 9.4 * u, INK); p.stroke(q, 6.4 * u, col); p.stroke(q.slice(0, 2), 6.4 * u, shade(col, 0.6)); };
/** pantalón corto de deportista visto de frente: dos perneras con costura lateral y pliegue */
const shortFrente = (p, o, hipY, torsoBot, HH, u) => {
  const y0 = torsoBot - 0.1 * HH, y1 = hipY + 0.44 * HH;
  for (const s of [-1, 1]) { const q = [[300 - s * 1.5 * u, y0], [300 + s * 28 * u, y0], [300 + s * 34 * u, y1], [300 + s * 4 * u, y1 + 2 * u]]; p.poly(q, o.short, 3 * u);
    p.clip(q, () => { p.stroke([[300 + s * 27 * u, y0], [300 + s * 31 * u, y1]], 3.4 * u, o.shortCol ?? "#ffffff"); p.stroke([[300 + s * 12 * u, y0 + 0.16 * HH], [300 + s * 15 * u, y1 - 3 * u]], 1.8 * u, "rgba(0,0,0,0.2)"); p.stroke([[300 + s * 4 * u, y1 - 3 * u], [300 + s * 34 * u, y1 - 5 * u]], 1.2 * u, "rgba(255,255,255,0.4)"); }); }
};
/** guante de arquero (mano grande con dedos, palma clara y puño) en la mano (hx, hy), apuntando en la dirección (ux, uy) */
const guante = (p, hx, hy, ux, uy, u, col) => {
  const ang = Math.atan2(uy, ux) + Math.PI / 2, R = (pts) => rotPts(pts, ang, hx, hy);
  for (const [dx, l] of [[-7.5, 12], [-2.6, 15.5], [2.6, 15], [7.4, 12]]) p.band(R([[hx + dx * u, hy - 5 * u], [hx + dx * 1.18 * u, hy - (l + 4) * u]]), col, 4.6 * u, 1.5 * u, "round");
  p.band(R([[hx + 8 * u, hy + 3 * u], [hx + 15 * u, hy - 4 * u]]), col, 5 * u, 1.5 * u, "round");
  p.poly(R(rrect(hx - 10.5 * u, hy - 9 * u, hx + 10.5 * u, hy + 9 * u, 5 * u)), col, 2 * u);
  p.poly(R(rrect(hx - 7 * u, hy - 5.5 * u, hx + 7 * u, hy + 4 * u, 3 * u)), mix(col, "#ffffff", 0.55), 0);
  p.poly(R(rrect(hx - 8.5 * u, hy + 7 * u, hx + 8.5 * u, hy + 14 * u, 2 * u)), shade(col, 0.6), 1.8 * u);
};
/** maleta de viaje colgando de la mano (hx, hy): asa arriba, cuerpo con correas, esquineros y etiquetas */
const drawMaleta = (p, hx, hy, u, col = "#b0342c", sw = 0) => {
  const w = 30 * u, h = 22 * u, top = hy + 7 * u, cx = hx + sw * 4 * u;
  p.arc(hx, hy + 6 * u, 6 * u, 6 * u, 180, 360, 2.6 * u, INK);
  const body = rrect(cx - w, top, cx + w, top + 2 * h, 5 * u);
  p.poly(body, col, 2.4 * u);
  p.clip(body, () => {
    p.poly([[cx - w, top + 2 * h - 7 * u], [cx + w, top + 2 * h - 7 * u], [cx + w, top + 2 * h], [cx - w, top + 2 * h]], "rgba(0,0,0,0.18)", 0);
    for (const dx of [-0.55, 0.55]) p.poly([[cx + dx * w - 3 * u, top], [cx + dx * w + 3 * u, top], [cx + dx * w + 3 * u, top + 2 * h], [cx + dx * w - 3 * u, top + 2 * h]], "#6b4424", 1.2 * u);
    p.poly([[cx - 12 * u, top + 9 * u], [cx + 2 * u, top + 9 * u], [cx + 2 * u, top + 21 * u], [cx - 12 * u, top + 21 * u]], "#f2e6c8", 1.2 * u);
    p.ell(cx + 12 * u, top + 28 * u, 6 * u, 6 * u, "#f4d03f", 1.2 * u);
    p.stroke([[cx - 10 * u, top + 13 * u], [cx, top + 13 * u]], 1.2 * u); p.stroke([[cx - 10 * u, top + 17 * u], [cx - 3 * u, top + 17 * u]], 1.2 * u);
  });
  for (const [ex, ey] of [[cx - w, top], [cx + w, top], [cx - w, top + 2 * h], [cx + w, top + 2 * h]]) p.ell(ex - Math.sign(ex - cx) * 3 * u, ey - Math.sign(ey - top - h) * 3 * u, 3.2 * u, 3.2 * u, "#d8b45a", 1 * u);
  p.dot(hx, hy, 5 * u);
};

// ---------------- detalle de ropa (pedido de martin 2026-12-13: vestimenta con más detalle, como RicksClips) ----------------
/** puntadas: rayitas cortas a lo largo de una línea */
const costura = (p, pts, u, col = "rgba(255,255,255,0.32)", d = 2.2) => {
  for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], L = Math.hypot(x1 - x0, y1 - y0), n = Math.floor(L / (d * 2 * u));
    for (let k = 0; k < n; k++) { const t0 = (k * 2 * d * u) / L, t1 = ((k * 2 + 1) * d * u) / L; p.stroke([[x0 + (x1 - x0) * t0, y0 + (y1 - y0) * t0], [x0 + (x1 - x0) * t1, y0 + (y1 - y0) * t1]], 0.9 * u, col); } }
};
const mover = (pts, dx, dy) => pts.map(([x, y]) => [x + dx, y + dy]);
/** tela con volumen (dentro del clip del torso): tejido, pliegues, costuras, ruedo, luz de borde y sombra; y lo que va pegado a la tela
 *  (chaleco con bolsillos, cintas reflectantes, cierre, manchas) */
const telaDetalle = (p, o, tp, tcx, T, chin, torsoBot, HH, u, seed, light) => {
  const lx = Math.cos(light), ly = Math.sin(light), x0 = tcx - 1.4 * T.a, x1 = tcx + 1.4 * T.a, y0 = chin - 0.25 * HH, y1 = torsoBot + 0.25 * HH, tej = o.tejido ?? "sarga";
  if (tej === "sarga") for (let x = x0 - (y1 - y0); x < x1; x += 2.6 * u) p.stroke([[x, y1], [x + (y1 - y0), y0]], 0.7 * u, "rgba(0,0,0,0.07)");
  else if (tej === "punto") for (let y = y0, r = 0; y < y1; y += 4.6 * u, r++) for (let x = x0 + (r % 2) * 2.2 * u; x < x1; x += 4.4 * u) { p.stroke([[x - 1.6 * u, y - 1.6 * u], [x, y + 1.4 * u], [x + 1.6 * u, y - 1.6 * u]], 0.8 * u, "rgba(0,0,0,0.13)"); }
  else if (tej === "mezclilla") for (let x = x0 - (y1 - y0); x < x1; x += 1.8 * u) p.stroke([[x, y1], [x + (y1 - y0) * 0.55, y0]], 0.7 * u, "rgba(255,255,255,0.09)");
  if (o.chaleco) { // chaleco de trabajo (arqueólogo, fotógrafo, obrero): dos paneles con bolsillos de tapa y botón, ribete y pespunte
    for (const s of [-1, 1]) { const pan = [[tcx + s * 0.16 * T.a, chin - 0.05 * HH], [tcx + s * 1.5 * T.a, chin - 0.05 * HH], [tcx + s * 1.5 * T.a, torsoBot + 0.1 * HH], [tcx + s * 0.13 * T.a, torsoBot + 0.1 * HH]];
      p.poly(pan, o.chaleco, 1.6 * u); costura(p, [[tcx + s * 0.2 * T.a, chin], [tcx + s * 0.17 * T.a, torsoBot]], u);
      for (const [py, ph] of [[chin + 0.24 * HH, 0.16], [torsoBot - 0.3 * HH, 0.2]]) { const bx = tcx + s * 0.55 * T.a, w = 0.26 * T.a, h = ph * HH;
        p.poly([[bx - w, py], [bx + w, py], [bx + w, py + h], [bx - w, py + h]], shade(o.chaleco, 0.92), 1.3 * u); costura(p, [[bx - w + 2 * u, py + h - 2 * u], [bx + w - 2 * u, py + h - 2 * u]], u, "rgba(0,0,0,0.25)");
        p.poly([[bx - w - u, py - 2 * u], [bx + w + u, py - 2 * u], [bx + w + u, py + 0.06 * HH], [bx - w - u, py + 0.06 * HH]], shade(o.chaleco, 0.8), 1.3 * u); p.dot(bx, py + 0.035 * HH, 1.8 * u, "#2a2420"); } } }
  if (o.reflectivo) for (const yy of [chin + 0.42 * HH, torsoBot - 0.18 * HH]) { p.band([[x0, yy], [x1, yy]], o.reflectivo, 0.075 * HH, 1 * u); p.band([[x0, yy], [x1, yy]], "#e9eef2", 0.025 * HH, 0); }
  if (o.cierre) { p.stroke([[tcx, chin], [tcx, torsoBot + 0.05 * HH]], 2.6 * u, shade(o.jacket, 0.6)); for (let y = chin + 3 * u; y < torsoBot; y += 3 * u) p.stroke([[tcx - 1.6 * u, y], [tcx + 1.6 * u, y]], 0.9 * u, "#c9ccd2"); p.poly([[tcx - 2.5 * u, chin + 0.1 * HH], [tcx + 2.5 * u, chin + 0.1 * HH], [tcx + 2 * u, chin + 0.17 * HH], [tcx - 2 * u, chin + 0.17 * HH]], "#c9ccd2", 1 * u); }
  if (o.mancha) for (let i = 0; i < 9; i++) p.ell(tcx + (rnd(seed, 90 + i) - 0.5) * 2.2 * T.a, chin + rnd(seed, 100 + i) * (torsoBot - chin), (3 + 5 * rnd(seed, 110 + i)) * u, (2 + 3 * rnd(seed, 120 + i)) * u, "rgba(40,30,20,0.22)", 0, 0, 360, rnd(seed, i) * 180);
  // pliegues en las axilas y la cintura (línea oscura con un brillo al lado)
  for (const s of [-1, 1]) for (let k = 0; k < 2; k++) {
    const a = [tcx + s * (0.8 - 0.1 * k) * T.a, chin + (0.14 + 0.08 * k) * HH], b = [tcx + s * (0.42 - 0.08 * k) * T.a, chin + (0.34 + 0.1 * k) * HH], c = curve(a, [(a[0] + b[0]) / 2 + s * 3 * u, (a[1] + b[1]) / 2 - 4 * u], b, 6);
    p.stroke(c, 1.7 * u, "rgba(0,0,0,0.16)"); p.stroke(mover(c, -s * 1.8 * u, -1.2 * u), 1.2 * u, "rgba(255,255,255,0.14)"); }
  for (let k = 0; k < 3; k++) { const yy = torsoBot - (0.14 + 0.05 * k) * HH, xx = tcx + (rnd(seed, 80 + k) - 0.5) * T.a; p.stroke(curve([xx - 12 * u, yy], [xx, yy + 3 * u], [xx + 12 * u, yy - 1 * u], 6), 1.4 * u, "rgba(0,0,0,0.13)"); }
  for (const s of [-1, 1]) p.stroke(curve([tcx + s * 0.32 * T.a, chin - 0.02 * HH], [tcx + s * 0.6 * T.a, chin + 0.02 * HH], [tcx + s * 0.92 * T.a, chin + 0.1 * HH], 6), 1.1 * u, "rgba(0,0,0,0.2)");
  const yh = torsoBot - 0.05 * HH; p.band([[x0, yh + 0.03 * HH], [x1, yh + 0.03 * HH]], "rgba(0,0,0,0.12)", 0.07 * HH, 0); costura(p, [[x0, yh], [x1, yh]], u);
  // volumen: sombra del lado contrario al sol, luz de borde del lado del sol, sombra bajo el mentón
  p.stroke(mover(tp, lx * 7 * u, ly * 7 * u), 10 * u, "rgba(0,0,0,0.12)");
  p.stroke(mover(tp, -lx * 6 * u, -ly * 6 * u), 7 * u, "rgba(255,255,255,0.17)");
  p.ell(tcx, chin + 0.02 * HH, 0.42 * T.a, 0.07 * HH, "rgba(0,0,0,0.18)", 0);
};
/** cuello de la prenda y lo que va encima del pecho (fuera del clip, sobre el borde): cuello de camisa, solapas con corbata,
 *  cuello de marinero, alzacuello, insignia, piocha con nombre, lápices y estetoscopio */
const pechoDetalle = (p, o, tcx, T, chin, torsoBot, HH, u, seed) => {
  const y = chin - 0.03 * HH, k = o.cuello;
  if (k === "solapa") {
    const v = [[tcx - 0.34 * T.a, y], [tcx + 0.34 * T.a, y], [tcx, chin + 0.46 * HH]]; p.poly(v, o.camisa ?? "#f4f1ea", 1.4 * u);
    if (o.corbata) { p.poly([[tcx - 3.5 * u, y + 0.04 * HH], [tcx + 3.5 * u, y + 0.04 * HH], [tcx + 5 * u, chin + 0.34 * HH], [tcx, chin + 0.42 * HH], [tcx - 5 * u, chin + 0.34 * HH]], o.corbata, 1.2 * u); p.poly([[tcx - 4.5 * u, y], [tcx + 4.5 * u, y], [tcx + 3 * u, y + 0.05 * HH], [tcx - 3 * u, y + 0.05 * HH]], shade(o.corbata, 0.85), 1.2 * u); }
    for (const s of [-1, 1]) { p.poly([[tcx + s * 0.07 * T.a, y + 0.01 * HH], [tcx + s * 0.3 * T.a, y - 0.02 * HH], [tcx + s * 0.28 * T.a, y + 0.1 * HH]], o.camisa ?? "#f4f1ea", 1.2 * u);
      const lap = [[tcx + s * 0.36 * T.a, y - 0.02 * HH], [tcx + s * 0.6 * T.a, y + 0.13 * HH], [tcx + s * 0.48 * T.a, y + 0.2 * HH], [tcx + s * 0.04 * T.a, chin + 0.5 * HH], [tcx + s * 0.26 * T.a, y + 0.1 * HH]];
      p.poly(lap, mix(o.jacket, "#ffffff", 0.06), 1.5 * u); costura(p, [[tcx + s * 0.52 * T.a, y + 0.16 * HH], [tcx + s * 0.1 * T.a, chin + 0.44 * HH]], u, "rgba(0,0,0,0.18)"); }
  } else if (k === "camisa") for (const s of [-1, 1]) p.poly([[tcx + s * 0.03 * T.a, y + 0.01 * HH], [tcx + s * 0.34 * T.a, y - 0.03 * HH], [tcx + s * 0.4 * T.a, y + 0.12 * HH], [tcx + s * 0.05 * T.a, y + 0.14 * HH]], o.cuelloCol ?? "#f4f1ea", 1.5 * u);
  else if (k === "redondo") { const c = curve([tcx - 0.38 * T.a, y - 0.01 * HH], [tcx, y + 0.09 * HH], [tcx + 0.38 * T.a, y - 0.01 * HH], 12); p.band(c, o.cuelloCol ?? shade(o.jacket, 0.82), 0.05 * HH, 1.1 * u); for (let i = 1; i < 12; i++) p.stroke([c[i], [c[i][0], c[i][1] + 0.035 * HH]], 0.7 * u, "rgba(0,0,0,0.25)"); }
  else if (k === "marinero") { const az = o.cuelloCol ?? "#23305e"; p.poly([[tcx - 0.95 * T.a, y + 0.02 * HH], [tcx + 0.95 * T.a, y + 0.02 * HH], [tcx + 0.85 * T.a, y + 0.2 * HH], [tcx, chin + 0.42 * HH], [tcx - 0.85 * T.a, y + 0.2 * HH]], az, 1.5 * u);
    for (const s of [-1, 1]) p.stroke([[tcx + s * 0.82 * T.a, y + 0.06 * HH], [tcx + s * 0.75 * T.a, y + 0.17 * HH], [tcx + s * 0.07 * T.a, chin + 0.34 * HH]], 1.6 * u, "#f4f1ea");
    p.poly([[tcx - 7 * u, chin + 0.34 * HH], [tcx + 7 * u, chin + 0.34 * HH], [tcx + 3 * u, chin + 0.56 * HH], [tcx - 3 * u, chin + 0.56 * HH]], o.panuelo ?? "#1c1c22", 1.2 * u); p.dot(tcx, chin + 0.36 * HH, 5 * u, o.panuelo ?? "#1c1c22"); }
  else if (k === "clerical") { p.band(curve([tcx - 0.38 * T.a, y], [tcx, y + 0.09 * HH], [tcx + 0.38 * T.a, y], 10), "#141218", 0.07 * HH, 1.2 * u); p.poly([[tcx - 7 * u, y + 0.03 * HH], [tcx + 7 * u, y + 0.03 * HH], [tcx + 7 * u, y + 0.11 * HH], [tcx - 7 * u, y + 0.11 * HH]], "#fbfaf6", 1.2 * u); }
  else if (k === "polo") { for (const s of [-1, 1]) p.poly([[tcx + s * 0.02 * T.a, y + 0.02 * HH], [tcx + s * 0.32 * T.a, y - 0.02 * HH], [tcx + s * 0.3 * T.a, y + 0.08 * HH], [tcx + s * 0.06 * T.a, y + 0.1 * HH]], o.cuelloCol ?? shade(o.jacket, 0.9), 1.4 * u); p.dot(tcx, y + 0.14 * HH, 1.8 * u, "#f4f1ea"); p.dot(tcx, y + 0.21 * HH, 1.8 * u, "#f4f1ea"); }
  const pk = tcx - 0.5 * T.a, py = chin + 0.26 * HH; // bolsillo del corazón (lado izquierdo del personaje = derecha del dibujo es + ; usamos -)
  if (o.lapices) { ["#2f5aa8", "#c0353a", "#2a2a2a"].forEach((c, i) => { const x = pk - 6 * u + i * 6 * u; p.poly([[x - 1.6 * u, py - 9 * u], [x + 1.6 * u, py - 9 * u], [x + 1.6 * u, py + 4 * u], [x - 1.6 * u, py + 4 * u]], c, 0.9 * u); p.dot(x, py - 9 * u, 1.6 * u, "#d9dde0"); });
    p.poly([[pk - 11 * u, py], [pk + 11 * u, py], [pk + 11 * u, py + 18 * u], [pk - 11 * u, py + 18 * u]], shade(o.jacket, 0.93), 1.3 * u); }
  if (o.nombre) { const nx = tcx + 0.5 * T.a, ny = chin + 0.25 * HH; p.poly([[nx - 12 * u, ny], [nx + 12 * u, ny], [nx + 12 * u, ny + 9 * u], [nx - 12 * u, ny + 9 * u]], "#fbfaf6", 1.2 * u); p.stroke([[nx - 9 * u, ny + 3.5 * u], [nx + 7 * u, ny + 3.5 * u]], 1.3 * u, "#5a6470"); p.stroke([[nx - 9 * u, ny + 6.5 * u], [nx + 3 * u, ny + 6.5 * u]], 1 * u, "#8a949e"); p.ell(nx - 9 * u, ny + 1.5 * u, 2 * u, 1.2 * u, o.nombreCol ?? "#2f6fb5", 0); }
  if (o.insignia) { const ix = tcx - 0.5 * T.a, iy = chin + 0.22 * HH; p.poly([[ix - 7 * u, iy], [ix + 7 * u, iy], [ix + 7 * u, iy + 8 * u], [ix, iy + 14 * u], [ix - 7 * u, iy + 8 * u]], o.insignia, 1.3 * u); p.dot(ix, iy + 6 * u, 2.4 * u, shade(o.insignia, 0.7)); p.dot(ix - 2 * u, iy + 4 * u, 1 * u, "rgba(255,255,255,0.7)"); }
  if (o.mayo) { const k = Math.min(1, o.mayo), mx = tcx + 0.1 * T.a, my = chin + 0.42 * HH, cr = "#fff3c4", bo = 1.6 * u; // plasta de papa mayo en el pecho que chorrea (0..1)
    for (const [dx, l, r] of [[-11, 26, 4.2], [2, 40, 5], [13, 20, 3.8]]) p.band([[mx + dx * u, my], [mx + dx * u, my + l * k * u]], cr, 2 * r * u, bo, "round");
    p.poly(Array.from({ length: 44 }, (_, i) => { const t = (i / 44) * 6.283, r = (20 + 3.2 * Math.sin(t * 5 + 1) + 1.8 * Math.sin(t * 3)) * u * (0.35 + 0.65 * k); return [mx + r * 1.15 * Math.cos(t), my + r * 0.85 * Math.sin(t)]; }), cr, bo);
    for (const [dx, dy, a, c] of [[-8, -4, 20, "#f0cf5a"], [7, 3, -15, "#f3d768"], [0, 9, 40, "#ecc84e"]]) { const q = 6 * u * k, A = (a * Math.PI) / 180, R = ([x, y]) => [mx + dx * u + x * Math.cos(A) - y * Math.sin(A), my + dy * u + x * Math.sin(A) + y * Math.cos(A)]; p.poly([[-q, -q], [q, -q], [q, q], [-q, q]].map(R), c, 1.2 * u); }
    for (let i = 0; i < 7; i++) p.dot(mx + (rnd(seed, 200 + i) - 0.5) * 34 * u, my + (rnd(seed, 210 + i) - 0.5) * 22 * u, 1.5 * u, "#4f9a3e"); }
  if (o.franja) p.band([[tcx - 1.0 * T.a, chin + 0.36 * HH], [tcx + 1.0 * T.a, chin + 0.36 * HH]], o.franja, 0.13 * HH, 1.2 * u);
  if (o.numero != null) { const g = p.g, [nx, ny] = p.P(tcx, chin + 0.58 * HH); g.save(); g.translate(nx, ny); if (p.rot) g.rotate(p.rot[0]); g.font = `900 ${0.46 * HH}px "Archivo Black", "DejaVu Sans", sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = 5 * u; g.strokeStyle = INK; g.strokeText(o.numero, 0, 0); g.fillStyle = o.numeroCol ?? "#ffffff"; g.fillText(o.numero, 0, 0); g.restore(); }
  if (o.cadena) { const c = curve([tcx - 0.42 * T.a, y], [tcx, chin + 0.62 * HH], [tcx + 0.42 * T.a, y], 22); p.stroke(c, 3.6 * u, INK); for (const q of c) p.dot(q[0], q[1], 1.9 * u, o.cadena); const [mx, my] = c[11]; p.ell(mx, my + 5 * u, 5 * u, 5 * u, o.cadena, 1.6 * u); p.dot(mx - 1.4 * u, my + 3.6 * u, 1.2 * u, "#fff6cc"); }
  if (o.medalla) { p.stroke([[tcx - 0.36 * T.a, y], [tcx, chin + 0.5 * HH], [tcx + 0.36 * T.a, y]], 6 * u, INK); p.stroke([[tcx - 0.36 * T.a, y], [tcx, chin + 0.5 * HH], [tcx + 0.36 * T.a, y]], 3.8 * u, o.medallaCinta ?? "#2f5aa8"); p.ell(tcx, chin + 0.62 * HH, 10 * u, 10 * u, o.medalla, 2.2 * u); p.arc(tcx, chin + 0.62 * HH, 6.5 * u, 6.5 * u, 0, 360, 1.4 * u, "rgba(90,50,0,0.5)"); p.dot(tcx - 3 * u, chin + 0.58 * HH, 2 * u, "#fff6cc"); }
  if (o.estetoscopio) { const c = "#2a2a30"; for (const s of [-1, 1]) p.stroke(curve([tcx + s * 0.3 * T.a, chin - 0.01 * HH], [tcx + s * 0.45 * T.a, chin + 0.2 * HH], [tcx + s * 0.18 * T.a, chin + 0.42 * HH], 10), 2.4 * u, c);
    p.stroke(curve([tcx + 0.18 * T.a, chin + 0.42 * HH], [tcx + 0.1 * T.a, chin + 0.55 * HH], [tcx + 0.22 * T.a, chin + 0.66 * HH], 8), 2.4 * u, c); p.stroke([[tcx - 0.18 * T.a, chin + 0.42 * HH], [tcx + 0.17 * T.a, chin + 0.43 * HH]], 2.2 * u, c);
    p.ell(tcx + 0.24 * T.a, chin + 0.69 * HH, 6 * u, 6 * u, "#c9ccd2", 1.4 * u); p.ell(tcx + 0.24 * T.a, chin + 0.69 * HH, 3 * u, 3 * u, "#8a9098", 0); }
};

export const bodyFront = (p     , o        , opts           ) => {
  const { phase = 0, expr = "neutral", mode = "march", look = 0, blink = false, lift = 60, prop = null, tilt = 0, headTilt = 0, wave,
    light = DEF_LIGHT, facing = 0, seed = 1, nod = 0, brazos = null } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H = headBlob(seed, Bd.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;
  // body bob 5 % (march) / 3 % (stroll) of the height: lowest just after contact ("down", phase 0.04 / 0.54), highest at "passing/up".
  // (referencias de ciclo de caminata: contacto → bajada → paso → subida; la cabeza y los brazos llegan unos cuadros tarde)
  const bobAt = (ph        ) => mode === "march" ? 0.025 * tall * Math.cos(2 * two * (ph - 0.04)) : mode === "stroll" ? 0.015 * tall * Math.cos(2 * two * (ph - 0.04)) : 0;
  const bob = bobAt(phase), headLag = (mode === "march" || mode === "stroll") ? 0.7 * (bobAt(phase - 0.07) - bob) : 0;
  const bici = mode === "sit" && brazos === "manubrio"; // en bicicleta: manos al manubrio y piernas que pedalean con phase (0..1)
  const torsoBot = bici ? sole - 0.62 * HH : mode === "sit" ? sole - 0.2 * HH : sole - Bd.legs * HH + bob;
  const chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hipY = torsoBot - 0.12 * HH;
  const RK = STYLE.rick, thick = thickAngle(light), ow = (RK ? 4.4 : 5) * u;
  const legCol = RK ? INK : mix(o.pants, INK, 0.55), armCol = RK ? (o.sleeves ? o.jacket : INK) : mix(o.jacket, INK, 0.5);
  const footCol = RK ? (o.shoes ?? INK) : o.boots;
  const legW = (RK ? 3.4 : 5.8) * u, footW = (RK ? 6.2 : 7.5) * u, toe = RK ? 10 : 13;
  // ---- legs + feet (not rotated) ----
  p.rot = null;
  if (mode === "sit") {
    if (bici) for (const side of [-1, 1]) {
      const up = 0.5 + 0.5 * side * Math.sin(two * phase), y = sole - 8 * u - 0.24 * HH * up;
      p.stroke(curve([300 + side * 15 * u, hipY], [300 + side * (30 + 12 * up) * u, (hipY + y) / 2 - 0.1 * HH * up], [300 + side * 17 * u, y], 10), legW, legCol); footStroke(p, [300 + side * 15 * u, y], [300 + side * 26 * u, y - 3 * u], footW, footCol);
    } else for (const side of [-1, 1]) {
      const h     = [300 + side * 15 * u, hipY], k     = [300 + side * 36 * u, hipY + 0.2 * HH], f     = [300 + side * 44 * u, sole - 8 * u];
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, [f[0] - side * 2 * u, f[1]], [f[0] + side * 12 * u, f[1] - 5 * u], footW, footCol);
    }
  } else if (mode === "fall") {
    const legs                 = [
      [[300 - 15 * u, hipY], [300 - 46 * u, hipY + 0.5 * HH], [300 - 70 * u, hipY + 0.72 * HH]],
      [[300 + 15 * u, hipY], [300 + 50 * u, hipY + 0.45 * HH], [300 + 76 * u, hipY + 0.22 * HH]],
    ];
    legs.forEach(([h, k, f], i) => {
      const pc = curve(h, k, f); p.stroke(pc, legW, legCol); if (o.medias) media(p, pc, o.medias, u);
      footStroke(p, f, [f[0] + (i ? 14 : -14) * u, f[1] + (i ? -6 : 4) * u], footW, footCol);
    });
  } else if (o.dress) {
    for (const side of [-1, 1]) {
      const fx = 300 + side * 12 * u, fy = sole - 4 * u;
      p.stroke([[fx, sole - 0.4 * HH], [fx + side * u, fy]], legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 12 * u, fy + u], footW, footCol);
    }
  } else {
    const L = mode === "march" ? lift * 1.25 : mode === "stroll" ? lift * 0.55 : 0;
    for (const [side, ph] of [[-1, 0], [1, 0.5]]         ) {
      const up = Math.max(0, Math.sin(two * (phase + ph))) * L;
      const hx = 300 + side * 15 * u, fx = 300 + side * 22 * u, fy = sole - 4 * u - up;
      const k     = [(hx + fx) / 2 + side * (1.5 * u + up * 0.16), (hipY + fy) / 2 - up * 0.08];
      const pc = curve([hx, hipY], k, [fx, fy]); p.stroke(pc, legW, legCol);
      if (o.medias) media(p, pc, o.medias, u);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * toe * u, fy + 0.5 * u], footW, footCol);
    }
  }
  if (o.short && mode !== "sit" && !o.dress) shortFrente(p, o, hipY, torsoBot, HH, u);
  // ---- upper body: rotates about the hips (tilt + a small weight-shift sway on every step) ----
  const sway = mode === "march" ? 1.6 * Math.sin(two * phase) : mode === "stroll" ? 1.0 * Math.sin(two * phase) : 0;
  const A = tilt + sway;
  p.rot = A ? [rad(A), 300, hipY] : null;
  const dress = !!o.dress && mode !== "sit" && mode !== "fall";
  const T       = { a: ((Bd.tw / 2) * W) / 1.06, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: o.build === "stout" ? 0.17 : 0.12,
    asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const sh = (side        )     => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const hang = (side        , fwd        )               => {
    const S = sh(side), ex = tcx + side * (1.12 * T.a + 4 * u);
    const hx = ex + side * 3 * u - side * 6 * u * Math.max(0, fwd) + side * 4 * u * Math.max(0, -fwd);
    // la mano describe un arco: sube más al ir adelante (el codo se dobla) que al ir atrás
    return [S, [ex, S[1] + 0.48 * HH - Math.max(0, fwd) * 3 * u], [hx, chin + 1.04 * HH - Math.max(0, fwd) * 13 * u - Math.max(0, -fwd) * 5 * u]];
  };
  const sw = mode === "march" || mode === "stroll" ? Math.sin(two * (phase - 0.07)) : 0; // los brazos se arrastran ~2 cuadros detrás de las piernas
  // rifle at the order: butt by the right hip, held by the hanging right hand, muzzle past the crown
  const R0     = [300 + 47 * u, torsoBot + 0.12 * HH], R1     = [300 + 64 * u, crown - 0.32 * HH];
  const rifle = !!o.rifle && (mode === "march" || mode === "stand" || mode === "stroll");
                                                   
  const arms        = [];
  if (mode === "sit") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.1 * T.a + 6 * u), sh(side)[1] + 0.4 * HH], [tcx + side * (1.2 * T.a + 10 * u), torsoBot + 0.04 * HH]], front: false });
  else if (mode === "fall") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.15 * T.a + 12 * u), sh(side)[1] - 0.25 * HH], [tcx + side * (1.3 * T.a + 24 * u), sh(side)[1] - 0.68 * HH]], front: false });
  else {
    arms.push({ pts: prop === "shako" ? hang(-1, 0) : hang(-1, -sw), front: false });
    if (rifle) {
      const G = lerp2(R0, R1, 0.1);
      arms.push({ pts: [sh(1), [tcx + 1.12 * T.a + 5 * u, sh(1)[1] + 0.45 * HH], G], front: false });
    } else if (wave !== undefined) {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.1 * T.a + 10 * u + 3 * u * wave, S[1] - 0.22 * HH], [tcx + 1.18 * T.a + 16 * u + 12 * u * wave, S[1] - 0.6 * HH]], front: false });
    } else if (prop === "copa" || prop === "colt" || prop === "arpon" || prop === "botella") { // brazo en alto para brindar (o arpón listo para lanzar)
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.2 * T.a + 12 * u, S[1] + 0.1 * HH], [tcx + 1.1 * T.a + 14 * u, S[1] - 0.32 * HH]], front: true });
    } else if (prop === "pluma") { // brazo adelante y abajo, escribiendo con pluma
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.1 * T.a + 6 * u, S[1] + 0.42 * HH], [tcx + 0.7 * T.a, S[1] + 0.5 * HH]], front: true });
    } else if (prop === "linterna" || prop === "lupa") { // brazo adelante con linterna, apuntando al costado
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.15 * T.a + 10 * u, S[1] + 0.32 * HH], [tcx + 1.25 * T.a + 26 * u, S[1] + 0.3 * HH]], front: true });
    } else if (prop === "microfono") { // canta o entrevista: micrófono cerca de la boca
      const S = sh(1); arms.push({ pts: [S, [tcx + 1.2 * T.a + 6 * u, S[1] + 0.3 * HH], [tcx + 0.62 * T.a, S[1] - 0.02 * HH]], front: true, over: true });
    } else if (prop === "celular") { const S = sh(1); arms.push({ pts: [S, [tcx + 1.2 * T.a + 6 * u, S[1] + 0.36 * HH], [tcx + 0.95 * T.a, S[1] + 0.06 * HH]], front: true });
    } else if (prop === "trofeo") { const S = sh(1); arms.push({ pts: [S, [tcx + 1.2 * T.a + 8 * u, S[1] - 0.24 * HH], [tcx + 0.95 * T.a, S[1] - 0.78 * HH]], front: true });
    } else if (prop === "maleta") {
      arms.push({ pts: hang(1, 0.25 * sw), front: true });
    } else if (prop === "icecream" || prop === "taza" || prop === "pan" || prop === "panduro") {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.05 * T.a + 4 * u, S[1] + 0.45 * HH], [tcx + 0.5 * T.a, S[1] + 0.4 * HH]], front: true });
    } else if (Array.isArray(prop)) {
      const S = sh(1), k = clamp(prop[1], 0, 1);
      const E = lerp2([tcx + 1.1 * T.a + 10 * u, S[1] - 0.15 * HH], [tcx + 1.2 * T.a + 10 * u, S[1] + 0.3 * HH], k);
      const Hd = lerp2([tcx + 1.15 * T.a + 14 * u, S[1] - 0.55 * HH], [tcx + 1.45 * T.a + 22 * u, S[1] + 0.35 * HH], k);
      arms.push({ pts: [S, E, Hd], front: true });
    } else arms.push({ pts: hang(1, sw), front: false });
  }
  // ---- poses de brazos (referencia: animación pose a pose; Ricks usa manos que hacen cosas: mentón, boca, cintura, señalar).
  // brazos: "pose" (los dos) o [izq, der]; cada uno "pose" o [poseA, poseB, t] (mezcla en arco alrededor del hombro).
  // poses: cae, jarra (mano en la cintura), senala, arriba, explica, encoge, cruzados, menton, cabeza, boca, celebra
  // también acepta {E: [x, y], H: [x, y], front, over, palma, puno, dedo}: codo y mano en puntos exactos del lienzo (600 x 1000), para tomar un objeto
  const POSE = (q, s) => { if (q && q.H) return q; const S = sh(s), S1 = S[1], X = (k, du) => tcx + s * (k * T.a + du * u);
    switch (q) {
      case "jarra": return { E: [X(1.5, 12), S1 + 0.3 * HH], H: [X(0.98, 0), torsoBot - 0.2 * HH], front: true };
      case "senala": return { E: [X(1.3, 16), S1 - 0.02 * HH], H: [X(1.45, 40), S1 - 0.16 * HH], dedo: true };
      case "apunta": return { E: [X(1.35, 26), S1 + 0.02 * HH], H: [X(1.75, 74), S1 - 0.06 * HH], dedo: true }; // brazo estirado hacia el lado, acusando
      case "arriba": return { E: [X(1.15, 8), S1 - 0.32 * HH], H: [X(1.2, 12), S1 - 0.75 * HH], dedo: true };
      case "celebra": return { E: [X(1.35, 16), S1 - 0.25 * HH], H: [X(1.55, 26), S1 - 0.68 * HH] };
      case "explica": return { E: [X(1.12, 6), S1 + 0.44 * HH], H: [X(1.25, 24), S1 + 0.26 * HH], palma: true };
      case "encoge": return { E: [X(1.1, 4), S1 + 0.38 * HH], H: [X(1.45, 28), S1 + 0.2 * HH], palma: true };
      case "cruzados": return { E: [X(1.12, 5), S1 + 0.42 * HH], H: [tcx - s * 0.5 * T.a, S1 + 0.34 * HH], front: true };
      case "menton": return { E: [X(0.95, 4), S1 + 0.46 * HH], H: [300 + s * 0.28 * H.a, chin - 0.04 * HH], over: true };
      case "manubrio": return { E: [X(1.3, 12), S1 + 0.42 * HH], H: [X(1.42, 16), S1 + 0.2 * HH], front: true, puno: true }; // de frente, tomando el manubrio
      case "guata": return { E: [X(1.42, 12), S1 + 0.4 * HH], H: [tcx + s * 0.26 * T.a, torsoBot - 0.3 * HH], front: true }; // manos en la guata (dolor de estómago, o satisfecho)
      case "boca": return { E: [X(0.9, 2), S1 + 0.42 * HH], H: [300 + s * 0.1 * H.a, hc + 0.48 * H.b], over: true };
      case "vuela": return { E: [X(0.85, 2), S1 - 0.5 * HH], H: [X(0.42, 0), S1 - 1.28 * HH] }; // arquero estirado: los dos brazos juntos arriba (con la carta inclinada)
      case "copa": return { E: [X(1.5, 20), S1 - 0.5 * HH], H: [X(0.5, 0), S1 - 1.32 * HH] }; // levanta una copa: codos abiertos por fuera del pelo y manos juntas arriba
      case "puno": return { E: [X(1.35, 14), S1 + 0.12 * HH], H: [X(1.18, 14), S1 - 0.36 * HH], puno: true }; // puño en alto (¡vamos!)
      case "corazon": return { E: [X(1.15, 8), S1 + 0.4 * HH], H: [tcx - 0.36 * T.a - s * 2 * u, S1 + 0.26 * HH], front: true }; // mano al corazón
      case "aplaude": return { E: [X(1.2, 8), S1 + 0.34 * HH], H: [tcx + s * 3 * u, S1 + 0.12 * HH], front: true };
      case "oreja": return { E: [X(1.35, 16), S1 - 0.05 * HH], H: [300 + s * 1.05 * H.a, hc + 0.05 * H.b], over: true, palma: true }; // "¡no los escucho!"
      case "abrazo": return { E: [X(1.5, 16), S1 + 0.14 * HH], H: [X(1.75, 34), S1 - 0.12 * HH], palma: true }; // brazos abiertos
      case "cabeza": return { E: [X(1.45, 18), S1 - 0.28 * HH], H: [300 + s * 0.94 * H.a, hc - 0.22 * H.b], over: true };
      default: { const h = hang(s, 0); return { E: h[1], H: h[2] }; } } };
  const polar = (S, P) => [Math.atan2(P[1] - S[1], P[0] - S[0]), Math.hypot(P[0] - S[0], P[1] - S[1])];
  const brazoPose = (q, s) => { const S = sh(s);
    if (!Array.isArray(q)) { const r = POSE(q, s); return { pts: [S, r.E, r.H], front: !!r.front, over: !!r.over, dedo: r.dedo, palma: r.palma, puno: r.puno, pose: true }; }
    const [qa, qb, t0] = q, t = clamp(t0, -0.1, 1.15), a = POSE(qa, s), b = POSE(qb, s), mezcla = (A, B) => { const [aa, ra] = polar(S, A), [ab, rb] = polar(S, B); let d = ab - aa; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
      const ang = aa + d * t, r = ra + (rb - ra) * t; return [S[0] + Math.cos(ang) * r, S[1] + Math.sin(ang) * r]; };
    const k = t < 0.5 ? a : b; return { pts: [S, mezcla(a.E, b.E), mezcla(a.H, b.H)], front: !!k.front, over: !!k.over, dedo: k.dedo, palma: k.palma, puno: k.puno, pose: true }; };
  if (brazos && (mode !== "sit" || bici) && mode !== "fall") { const lst = typeof brazos === "string" ? [brazos, brazos] : brazos;
    for (const [k, s] of [[0, -1], [1, 1]]) { const q = lst[k]; if (!q || (k === 1 && (prop || rifle || wave !== undefined))) continue; arms[k] = brazoPose(q, s); } }
  const drawArm = (a     ) => {
    const c = curve(a.pts[0], a.pts[1], a.pts[2]);
    if (RK && o.sleeves) { p.stroke(c, 7.5 * u + 2 * 2.6 * u, INK); p.stroke(c, 7.5 * u, armCol);
      p.stroke(c.slice(1, 5), 2.2 * u, "rgba(255,255,255,0.18)"); p.stroke(c.slice(4, 8), 1.2 * u, "rgba(0,0,0,0.18)"); // brillo y arruga de la manga
      if (o.reflectivo) { p.stroke(c.slice(5, 7), 7.5 * u, o.reflectivo); p.stroke(c.slice(5, 7), 2.4 * u, "#e9eef2"); }
      p.stroke(c.slice(8), 7.5 * u, shade(armCol, 0.72)); { const dx = c[9][0] - c[7][0], dy = c[9][1] - c[7][1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * 3.8 * u, ny = dx / l * 3.8 * u; p.stroke([[c[8][0] - nx, c[8][1] - ny], [c[8][0] + nx, c[8][1] + ny]], 1.2 * u, INK); } // puño
      p.dot(a.pts[2][0], a.pts[2][1], 4.6 * u); }
    else if (RK) { p.stroke(c, 3.2 * u, INK); p.dot(a.pts[2][0], a.pts[2][1], 4.2 * u); }
    else { p.stroke(c, 5.2 * u, armCol); p.dot(a.pts[2][0], a.pts[2][1], 5.5 * u); }
    if (o.cinta && a === arms[1]) { const [x, y] = c[5], q = o.cinta, v = 1.55 * u; // cinta de regalo pegada en la manga
      for (const [dx, dy] of [[-7, 15], [6, 17]]) p.band(curve([x, y], [x + dx * 0.9 * v, y + dy * 0.45 * v], [x + dx * v, y + dy * v], 6), q, 3.4 * v, 1.3 * v);
      for (const sd of [-1, 1]) p.poly([[x, y], [x + sd * 11 * v, y - 7.5 * v], [x + sd * 13 * v, y + 1 * v], [x + sd * 9 * v, y + 5 * v]], q, 1.5 * v);
      p.ell(x, y, 3.6 * v, 3.6 * v, shade(q, 1.25), 1.3 * v); }
    if (o.guantes) { const [hx, hy] = a.pts[2], dx = hx - a.pts[1][0], dy = hy - a.pts[1][1], l = Math.hypot(dx, dy) || 1; guante(p, hx, hy, dx / l, dy / l, u, o.guantes); return; }
    if (a.puno) p.dot(a.pts[2][0], a.pts[2][1], 6.4 * u);
    if (a.dedo || a.palma) { const [hx, hy] = a.pts[2], dx = hx - a.pts[1][0], dy = hy - a.pts[1][1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
      if (a.dedo) p.stroke([[hx, hy], [hx + ux * 9 * u, hy + uy * 9 * u]], 2.6 * u, INK); // dedo índice
      else { p.stroke([[hx, hy], [hx + ux * 6 * u - uy * 3 * u, hy + uy * 6 * u + ux * 3 * u]], 2.2 * u, INK); p.stroke([[hx, hy], [hx + ux * 6 * u + uy * 3 * u, hy + uy * 6 * u - ux * 3 * u]], 2.2 * u, INK); } } // palma abierta
  };
  // behind the body: rifle, sword, arms
  if (rifle) {
    p.band([R0, R1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(R0, R1, 0.6), R1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  if (o.sword && mode !== "sit") {
    const s0     = [tcx - 0.75 * T.a, torsoBot - 0.2 * HH];
    p.band([s0, [s0[0] - Math.sin(rad(25)) * 0.8 * HH, s0[1] + Math.cos(rad(25)) * 0.8 * HH]], "#c9ccd2", 3 * u, 1.2 * u, "round");
  }
  // capa: bandera o manto sobre los hombros. {base, franjas: [[color, desde, hasta], ...] (0 arriba, 1 abajo), estrellas: [color, cuántas, x, y, radio]}
  const manto = o.capa && ((pts, x0, x1, y0, y1) => { const M = o.capa, al = (t) => y0 + (y1 - y0) * t;
    p.gradFill(pts, M.base, mul(M.base, SH_CLOTH), light);
    p.clip(pts, () => {
      for (const [c, d, h] of M.franjas ?? []) p.poly([[x0, al(d)], [(x0 + x1) / 2, al(d) + 5 * u], [x1, al(d)], [x1, al(h)], [(x0 + x1) / 2, al(h) + 5 * u], [x0, al(h)]], c, 0);
      if (M.estrellas) { const [c, m, ex, ey, er] = M.estrellas; for (let i = 0; i < m; i++) { const t = (2 * Math.PI * i) / m - Math.PI / 2, cx = x0 + (x1 - x0) * ex + er * (y1 - y0) * Math.cos(t), cy = al(ey) + er * (y1 - y0) * Math.sin(t);
        p.poly(Array.from({ length: 10 }, (_, k) => { const q = (Math.PI * k) / 5 - Math.PI / 2, r = (k % 2 ? 2.1 : 5.2) * u; return [cx + r * Math.cos(q), cy + r * Math.sin(q)]; }), c, 0); } }
      for (let i = 1; i < 7; i++) { const x = x0 + ((x1 - x0) * i) / 7; p.stroke(curve([x + (tcx - x) * 0.45, y0], [x, (y0 + y1) / 2], [x + 3 * u, y1], 10), 2.6 * u, i % 2 ? "rgba(10,10,40,0.2)" : "rgba(255,255,255,0.13)"); } });
    p.inkRing(pts, ow * 0.85, thick); });
  if (manto) { const hy = torsoBot + 0.34 * HH, X0 = tcx - 1.95 * T.a, X1 = tcx + 1.95 * T.a, y0 = chin - 0.02 * HH, hem = []; for (let i = 0; i <= 16; i++) { const t = i / 16; hem.push([X0 + (X1 - X0) * t, hy + 5 * u * Math.sin(5 * Math.PI * t) + 0.12 * HH * (Math.abs(2 * t - 1) - 0.5)]); }
    manto([...curve([tcx, y0], [tcx - 1.25 * T.a, y0 + 0.02 * HH], [X0, hy], 12), ...hem, ...curve([X1, hy], [tcx + 1.25 * T.a, y0 + 0.02 * HH], [tcx, y0], 12)], X0, X1, y0, hy); }
  for (const a of arms) if (!a.front && !a.over) drawArm(a);
  // torso / dress: shaded fill -> clothing clipped to it -> thick-thin ink ring
  if (dress) {
    const D       = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0.03 * facing, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(300, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, o.dress , mul(o.dress , SH_CLOTH), light);
    if (RK && o.pattern) p.clip(dp, () => drawPattern(p, o.pattern, o.patCol ?? shade(o.dress, 0.72), 300, sole - 0.35 * HH - D.b, D.a, D.b, u, seed)); // el mismo dibujo que de perfil o sentada
    p.inkRing(dp, ow, thick);
    const Sw       = { a: 0.37 * W, b: 0.3 * HH, nTop: 2.2, nBot: 2.4, egg: 0.1, asym: 0, rot: 0, noise: 0.006, seed: seed + 8 };
    const sp = blobPts(300, chin + 0.12 * HH, Sw);
    p.gradFill(sp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    if (RK && o.pattern) p.clip(sp, () => drawPattern(p, o.pattern, o.patCol ?? shade(o.jacket, 0.72), 300, chin + 0.12 * HH, Sw.a, Sw.b, u, seed));
    p.inkRing(sp, ow * 0.9, thick);
    if (o.pecho) { const g = p.g, px = Math.min(0.42 * HH, 1.55 * D.a / Math.max(1.6, String(o.pecho).length * 0.72)); g.save(); g.font = `900 ${px}px "Archivo Black", "DejaVu Sans", sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = px * 0.2; g.strokeStyle = o.pechoBorde ?? "#1d1a24"; g.strokeText(o.pecho, 300, chin + 0.62 * HH); g.fillStyle = o.pechoCol ?? "#ffd23a"; g.fillText(o.pecho, 300, chin + 0.62 * HH); g.restore(); } // palabra en el vestido, de frente (con mirror sale al revés)
  } else {
    p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.clip(tp, () => {
      if (o.pattern) drawPattern(p, o.pattern, o.patCol ?? shade(o.jacket, 0.72), tcx, tcy, T.a, T.b, u, seed);
      if (RK && o.tela !== false) telaDetalle(p, o, tp, tcx, T, chin, torsoBot, HH, u, seed, light);
      if (o.belt) {
        for (const s of [-1, 1]) p.band([[tcx - s * 0.75 * T.a, chin - 0.05 * HH], [tcx + s * 0.8 * T.a, torsoBot - 0.1 * HH]], o.belt , 5.5 * u, 1.8 * u);
        const xc = tcx + 0.025 * T.a, yc = chin - 0.05 * HH + (torsoBot - 0.1 * HH - (chin - 0.05 * HH)) * (0.75 / 1.55);
        p.poly([[xc - 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc + 3.5 * u], [xc - 3.5 * u, yc + 3.5 * u]], "#d9dde0", 1.5 * u);
      }
      if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
      if (o.bolsillos) for (const sx of [-1, 1]) { // bolsillos de pecho con tapa y botón (uniforme de campaña)
        const bx = tcx + sx * 0.45 * T.a, by = chin + 0.3 * HH;
        p.poly([[bx - 9 * u, by], [bx + 9 * u, by], [bx + 9 * u, by + 20 * u], [bx - 9 * u, by + 20 * u]], shade(o.jacket, 0.9), 1.4 * u);
        p.poly([[bx - 10 * u, by - 2 * u], [bx + 10 * u, by - 2 * u], [bx + 10 * u, by + 5 * u], [bx, by + 8 * u], [bx - 10 * u, by + 5 * u]], shade(o.jacket, 0.8), 1.4 * u);
        p.dot(bx, by + 5 * u, 1.8 * u, "#2a2a20"); }
      if (o.cinturon) { // cinturón de lona con hebilla y cartucheras
        const yb = torsoBot - 0.12 * HH; p.band([[tcx - 1.3 * T.a, yb], [tcx + 1.3 * T.a, yb]], o.cinturon, 0.09 * HH, 1.4 * u);
        p.poly([[tcx - 6 * u, yb - 5 * u], [tcx + 6 * u, yb - 5 * u], [tcx + 6 * u, yb + 5 * u], [tcx - 6 * u, yb + 5 * u]], "#b8b49a", 1.4 * u);
        for (const sx of [-1, 1]) p.poly([[tcx + sx * 0.55 * T.a - 7 * u, yb - 6 * u], [tcx + sx * 0.55 * T.a + 7 * u, yb - 6 * u], [tcx + sx * 0.55 * T.a + 7 * u, yb + 9 * u], [tcx + sx * 0.55 * T.a - 7 * u, yb + 9 * u]], shade(o.cinturon, 0.85), 1.3 * u); }
      if (o.galon) { // galones de cabo: dos "V" amarillas en el pecho
        const gx = tcx - 0.5 * T.a, gy = chin + 0.14 * HH;
        for (let k = 0; k < (o.galon | 0); k++) p.band([[gx - 9 * u, gy + k * 6 * u], [gx, gy + 7 * u + k * 6 * u], [gx + 9 * u, gy + k * 6 * u]], "#e8c84a", 2.6 * u, 1 * u); }
      if (!RK || o.buttons) for (let i = 0; i < 4; i++) {
        const y = chin + 0.12 * HH + i * 0.2 * HH;
        if (o.sash && Math.abs(y - (torsoBot - 0.32 * HH)) < 0.08 * HH) continue;
        p.dot(tcx + 2 * u * facing, y, 2.2 * u + 0.8 * u, INK); p.dot(tcx + 2 * u * facing, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
      }
    });
    if (o.sash) { const s = facing || 1; p.poly([[tcx + s * 0.55 * T.a, torsoBot - 0.3 * HH], [tcx + s * 0.75 * T.a, torsoBot + 0.05 * HH], [tcx + s * 0.45 * T.a, torsoBot + 0.02 * HH]], o.sash, 1.6 * u); }
    p.inkRing(tp, ow, thick);
    if (o.calzon && mode !== "sit") calzonFrente(p, o, torsoBot, HH, u);
    if (RK) pechoDetalle(p, o, tcx, T, chin, torsoBot, HH, u, seed);
    if (RK && o.panuelo) for (const s of [-1, 1]) { const y0 = chin - 0.02 * HH, c = curve([tcx + s * 0.16 * T.a, y0], [tcx + s * 0.24 * T.a, y0 + 0.4 * HH], [tcx + s * 0.13 * T.a, torsoBot - (s > 0 ? 0.02 : 0.1) * HH], 10); // pañuelo largo suelto sobre las solapas
      p.band(c, o.panuelo, 9 * u, 1.4 * u); p.stroke(c.map(([x, y]) => [x + 1.6 * u, y]), 1.3 * u, shade(o.panuelo, 0.7)); }
    if (manto) for (const sd of [-1, 1]) { const y0 = chin - 0.04 * HH, y1 = chin + 0.62 * HH; // las dos puntas que caen por delante de los hombros
      manto([[tcx + sd * 0.1 * T.a, y0], ...curve([tcx + sd * 0.42 * T.a, y0 + 0.05 * HH], [tcx + sd * 0.5 * T.a, y0 + 0.3 * HH], [tcx + sd * 0.66 * T.a, y1], 8), ...curve([tcx + sd * 1.12 * T.a, y1 - 0.04 * HH], [tcx + sd * 1.12 * T.a, y0 + 0.22 * HH], [tcx + sd * 0.7 * T.a, y0 - 0.02 * HH], 8)], tcx - 1.95 * T.a, tcx + 1.95 * T.a, y0, torsoBot + 0.34 * HH); }
    if (o.toga) { // toga romana: paño que cruza del hombro izquierdo a la cadera derecha, con pliegues y ribete
      const tg = [[tcx - 1.02 * T.a, chin - 0.02 * HH], [tcx - 0.45 * T.a, chin - 0.06 * HH], [tcx + 1.05 * T.a, torsoBot - 0.28 * HH], [tcx + 1.0 * T.a, torsoBot + 0.08 * HH],
        [tcx + 0.55 * T.a, torsoBot + 0.12 * HH], [tcx - 1.05 * T.a, chin + 0.42 * HH]];
      p.gradFill(tg, o.toga, mul(o.toga, SH_CLOTH), light);
      p.clip(tg, () => { for (let i = 1; i < 5; i++) { const k = i / 5; p.stroke([[tcx - 1.0 * T.a, chin + 0.42 * HH * (1 - k)], [tcx + 0.95 * T.a, torsoBot - 0.28 * HH + 0.4 * HH * k]], 1.6 * u, "rgba(90,70,50,0.35)"); }
        if (o.togaTrim) p.band([[tcx - 0.5 * T.a, chin - 0.07 * HH], [tcx + 1.1 * T.a, torsoBot - 0.3 * HH]], o.togaTrim, 4 * u, 0); });
      p.inkRing(tg, ow * 0.8, thick);
    }
    if (o.apron) { // delantal de trabajo con bolsillo, costuras y tiras
      const ay = chin + 0.3 * HH, ap = rrect(tcx - 0.72 * T.a, ay, tcx + 0.72 * T.a, torsoBot + 0.35 * HH, 4 * u);
      p.stroke([[tcx - 0.5 * T.a, ay], [tcx - 0.2 * T.a, chin - 0.02 * HH]], 2.4 * u); p.stroke([[tcx + 0.5 * T.a, ay], [tcx + 0.2 * T.a, chin - 0.02 * HH]], 2.4 * u);
      p.gradFill(ap, o.apron, mul(o.apron, SH_CLOTH), light);
      p.clip(ap, () => {
        const pk = rrect(tcx - 0.36 * T.a, ay + 0.28 * HH, tcx + 0.36 * T.a, ay + 0.48 * HH, 3 * u); p.poly(pk, shade(o.apron, 0.86), 1.4 * u);
        for (const pts of [[[tcx - 0.66 * T.a, ay + 4 * u], [tcx + 0.66 * T.a, ay + 4 * u]]]) p.stroke(pts, 1 * u, "rgba(60,40,20,0.5)");
        for (let x = tcx - 0.62 * T.a; x < tcx + 0.62 * T.a; x += 6 * u) p.stroke([[x, ay + 5 * u], [x + 3 * u, ay + 5 * u]], 0.8 * u, "rgba(60,40,20,0.45)");
        if (o.apronStain) for (let i = 0; i < 4; i++) p.ell(tcx + (rnd(seed, i) - 0.5) * T.a, ay + 0.15 * HH + rnd(seed, i + 9) * 0.5 * HH, 3.5 * u, 2.8 * u, o.apronStain, 0);
      });
      p.inkRing(ap, ow * 0.8, thick);
    }
    if (o.bowtie) { const by = chin + 0.02 * HH;
      p.poly([[tcx, by], [tcx - 10 * u, by - 6 * u], [tcx - 10 * u, by + 6 * u]], o.bowtie, 1.6 * u); p.poly([[tcx, by], [tcx + 10 * u, by - 6 * u], [tcx + 10 * u, by + 6 * u]], o.bowtie, 1.6 * u); p.dot(tcx, by, 3 * u, o.bowtie); }
    if (o.poncho && RK) { // chamanto: trapecio que se abre desde los hombros, bandas tejidas con rombos y flecos
      const hemY = torsoBot + 0.2 * HH, nY = chin - 0.03 * HH, nx = 0.42 * T.a, hx = 1.62 * T.a, sy = chin + 0.16 * HH;
      const side = (sg) => curve([tcx + sg * nx, nY], [tcx + sg * 1.08 * T.a, sy], [tcx + sg * hx, hemY], 12);
      const L = side(-1), R = side(1), hem = [];
      for (let i = 0; i <= 12; i++) { const t = i / 12; hem.push([tcx + hx * (2 * t - 1), hemY + 5 * u * Math.sin(Math.PI * t)]); }
      const pp = [...L, ...hem, ...R.reverse()];
      const trim = o.ponchoTrim ?? "#2c2a6e", str = o.ponchoStripe ?? "#f2ece0";
      p.stroke(hem.map(([x, y]) => [x, y + 7 * u]), 0, INK);
      for (let i = 0; i <= 26; i++) { const x = tcx - hx * 0.97 + (2 * hx * 0.97 * i) / 26, y = hemY + 5 * u * Math.sin(Math.PI * (i / 26)); p.stroke([[x, y], [x + 0.6 * u, y + 9 * u]], 2.2 * u, INK); }
      p.gradFill(pp, o.poncho, mul(o.poncho, SH_CLOTH), light);
      p.clip(pp, () => {
        const yb = hemY - 0.2 * HH;
        p.band([[tcx - 2 * hx, yb - 0.075 * HH], [tcx + 2 * hx, yb - 0.075 * HH]], str, 0.03 * HH, 0);
        p.band([[tcx - 2 * hx, yb], [tcx + 2 * hx, yb]], trim, 0.1 * HH, 0);
        for (let x = tcx - 2 * hx; x < tcx + 2 * hx; x += 10 * u) p.poly([[x, yb], [x + 5 * u, yb - 3.6 * u], [x + 10 * u, yb], [x + 5 * u, yb + 3.6 * u]], str, 0);
        p.band([[tcx - 2 * hx, yb + 0.075 * HH], [tcx + 2 * hx, yb + 0.075 * HH]], str, 0.03 * HH, 0);
        for (const sg of [-1, 1]) for (const k of [0.62, 0.74]) p.stroke(curve([tcx + sg * nx * 1.1, nY], [tcx + sg * k * 1.05 * T.a, sy], [tcx + sg * k * hx, hemY], 10), 2.2 * u, str);
      });
      p.inkRing(pp, ow, thick);
      p.poly([[tcx - 0.32 * T.a, nY + 2 * u], [tcx + 0.32 * T.a, nY + 2 * u], [tcx, nY + 0.15 * HH]], o.jacket, 0.7 * ow);
    } else if (o.poncho) {
      const P = { a: T.a * 1.42, b: 0.5 * ((torsoBot + 0.18 * HH) - (chin - 0.08 * HH)), nTop: 1.7, nBot: 3.2, egg: -0.22, asym: 0.03 * facing, rot: 0, noise: 0.006, seed: seed + 11 };
      const pp = blobPts(tcx, chin - 0.08 * HH + P.b, P);
      p.gradFill(pp, o.poncho, mul(o.poncho, SH_CLOTH), light);
      if (o.ponchoStripe) p.clip(pp, () => { for (const dy of [0.55, 0.7]) p.band([[tcx - 2 * P.a, chin + dy * HH], [tcx + 2 * P.a, chin + dy * HH]], o.ponchoStripe, 0.05 * HH, 0); });
      p.inkRing(pp, ow, thick);
    }
  }
  // in front of the body: hands holding props
  for (const a of arms) if (a.front && !a.over) {
    drawArm(a); if (a.pose) continue;
    const [hx, hy] = a.pts[2];
    if (opts.p3) { p.mano = [...p.P(hx, hy), A ? rad(A) : 0, u, o.guantes || null]; continue; } // el objeto real en 3D lo pone el motor en la mano
    if (prop === "celular") { // teléfono con pantalla encendida
      const q = rotPts(rrect(hx - 11 * u, hy - 24 * u, hx + 11 * u, hy + 16 * u, 4 * u), rad(-10), hx, hy); p.poly(q, "#1c1e26", 2.2 * u);
      p.poly(rotPts(rrect(hx - 8.6 * u, hy - 20 * u, hx + 8.6 * u, hy + 12 * u, 2 * u), rad(-10), hx, hy), "#bfe6ff", 0); p.dot(hx - 3 * u, hy - 8 * u, 4 * u, "#ff5a6e"); p.stroke([[hx - 6 * u, hy + 4 * u], [hx + 5 * u, hy + 2 * u]], 2 * u, "#5a8fc2"); p.dot(hx + 6 * u, hy + 10 * u, 5 * u);
    } else if (prop === "trofeo") { // copa dorada en alto
      const c = "#f0c23a", d = "#b9851e", y = hy - 6 * u;
      p.poly([[hx - 9 * u, y], [hx + 9 * u, y], [hx + 11 * u, y + 7 * u], [hx - 11 * u, y + 7 * u]], "#4a2e1c", 2 * u); p.poly([[hx - 3 * u, y - 14 * u], [hx + 3 * u, y - 14 * u], [hx + 5 * u, y], [hx - 5 * u, y]], d, 1.8 * u);
      for (const s of [-1, 1]) p.arc(hx + s * 17 * u, y - 32 * u, 8 * u, 9 * u, s > 0 ? -110 : 70, s > 0 ? 110 : 290, 3.6 * u, d);
      const bowl = [[hx - 18 * u, y - 46 * u], [hx + 18 * u, y - 46 * u], [hx + 14 * u, y - 24 * u], [hx + 5 * u, y - 13 * u], [hx - 5 * u, y - 13 * u], [hx - 14 * u, y - 24 * u]]; p.poly(bowl, c, 2.4 * u);
      p.clip(bowl, () => { p.stroke([[hx - 10 * u, y - 44 * u], [hx - 7 * u, y - 22 * u]], 4 * u, "#fff0b0"); p.stroke([[hx + 12 * u, y - 44 * u], [hx + 8 * u, y - 20 * u]], 5 * u, "rgba(120,70,10,0.35)"); }); p.ell(hx, y - 46 * u, 18 * u, 4 * u, "#ffe08a", 1.8 * u); p.dot(hx, hy, 5.5 * u);
    } else if (prop === "maleta") {
      drawMaleta(p, hx, hy, u, o.maleta);
    } else if (prop === "icecream") {
      p.poly([[hx - 8 * u, hy - 12 * u], [hx + 8 * u, hy - 12 * u], [hx, hy + 7 * u]], "#e0a35a", 1.8 * u);
      p.ell(hx, hy - 19 * u, 11 * u, 10 * u, "#f7c6d9", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    } else if (Array.isArray(prop) && prop[0] === "shovel") {
      const k = clamp(prop[1], 0, 1), ang = rad(-28 - 22 * (1 - k));
      const Rh = (pts) => rotPts(pts, ang, hx, hy);
      p.band(Rh([[hx, hy - 16 * u], [hx, hy + 92 * u]]), "#9a6a3e", 4.6 * u, 1.5 * u, "round");
      p.band(Rh([[hx - 7 * u, hy - 16 * u], [hx + 7 * u, hy - 16 * u]]), "#9a6a3e", 4 * u, 1.4 * u, "round");
      p.poly(Rh([[hx - 13 * u, hy + 88 * u], [hx + 13 * u, hy + 88 * u], [hx + 12 * u, hy + 112 * u], [hx, hy + 124 * u], [hx - 12 * u, hy + 112 * u]]), "#8b939b", 2.2 * u);
      if (prop[2]) p.ell(...Rh([[hx, hy + 96 * u]])[0], 16 * u, 9 * u, "#6b4a2e", 2 * u);
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "copa") { // vaso de cola de mono (café con leche), en alto para brindar
      p.poly([[hx - 13 * u, hy - 46 * u], [hx + 13 * u, hy - 46 * u], [hx + 10 * u, hy + 4 * u], [hx - 10 * u, hy + 4 * u]], "#eef4f6", 2.2 * u);
      p.poly([[hx - 12 * u, hy - 34 * u], [hx + 12 * u, hy - 34 * u], [hx + 10 * u, hy + 2 * u], [hx - 10 * u, hy + 2 * u]], "#b98a5c", 0);
      p.ell(hx, hy - 34 * u, 12 * u, 3.2 * u, "#d8b48a", 1.2 * u);
      p.stroke([[hx - 6 * u, hy - 40 * u], [hx - 5 * u, hy - 4 * u]], 2.2 * u, "rgba(255,255,255,0.8)");
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "taza") { // taza de té con platillo (la once), a la altura del pecho
      p.ell(hx + 2 * u, hy - 3 * u, 20 * u, 4.5 * u, "#f4f0e6", 1.8 * u);
      p.poly([[hx - 12 * u, hy - 26 * u], [hx + 14 * u, hy - 26 * u], [hx + 10 * u, hy - 6 * u], [hx - 8 * u, hy - 6 * u]], "#f4f0e6", 2 * u);
      p.stroke([[hx - 11 * u, hy - 19 * u], [hx + 13 * u, hy - 19 * u]], 2.4 * u, "#3f6fb5");
      p.ell(hx + 1 * u, hy - 26 * u, 13 * u, 3 * u, "#9a5a2a", 1.2 * u);
      p.arc(hx + 16 * u, hy - 17 * u, 6 * u, 6 * u, -90, 90, 2 * u);
      for (const k of [0, 1]) p.stroke([[hx - 4 * u + k * 8 * u, hy - 32 * u], [hx - 7 * u + k * 8 * u, hy - 42 * u], [hx - 3 * u + k * 8 * u, hy - 52 * u]], 1.6 * u, "rgba(255,255,255,0.75)");
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "pan" || prop === "panduro") { // pan de pascua (domo con frutas confitadas y nueces) o stollen duro (pan alargado, gris y agrietado)
      if (prop === "pan") {
        p.ell(hx + 2 * u, hy - 4 * u, 30 * u, 6 * u, "#f4f0e6", 1.8 * u);
        const dome = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * (i / 16); dome.push([hx + 2 * u - Math.cos(a) * 26 * u, hy - 6 * u - Math.sin(a) * 26 * u]); }
        p.poly(dome, "#7a4320", 2.2 * u); p.arc(hx - 6 * u, hy - 22 * u, 10 * u, 8 * u, 200, 300, 2.4 * u, "rgba(255,220,170,0.45)");
        for (const [dx, dy, c] of [[-14, -12, "#d0302a"], [-2, -22, "#3f9a4a"], [10, -12, "#f0b02a"], [16, -20, "#d0302a"], [-8, -26, "#f4e4c0"], [4, -10, "#5a3418"], [-18, -18, "#3f9a4a"]]) p.ell(hx + dx * u, hy + dy * u, 3.2 * u, 2.6 * u, c, 1 * u);
      } else {
        p.poly([[hx - 30 * u, hy - 6 * u], [hx - 26 * u, hy - 22 * u], [hx + 22 * u, hy - 24 * u], [hx + 32 * u, hy - 8 * u], [hx + 26 * u, hy + 2 * u], [hx - 24 * u, hy + 2 * u]], "#b49a74", 2.2 * u);
        for (const [x0, y0, x1, y1] of [[-16, -20, -10, -10], [0, -22, 4, -12], [14, -21, 18, -11], [-4, -12, 8, -6]]) p.stroke([[hx + x0 * u, hy + y0 * u], [hx + (x0 + x1) / 2 * u + 3 * u, hy + (y0 + y1) / 2 * u], [hx + x1 * u, hy + y1 * u]], 1.8 * u, "#5a4630");
      }
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "botella") { // botella de aguardiente (vidrio claro, etiqueta y corcho), en alto
      p.poly([[hx - 11 * u, hy - 50 * u], [hx + 11 * u, hy - 50 * u], [hx + 11 * u, hy + 6 * u], [hx - 11 * u, hy + 6 * u]], "#dfeef0", 2 * u);
      p.poly([[hx - 4 * u, hy - 74 * u], [hx + 4 * u, hy - 74 * u], [hx + 5 * u, hy - 50 * u], [hx - 5 * u, hy - 50 * u]], "#dfeef0", 1.8 * u);
      p.poly([[hx - 4 * u, hy - 82 * u], [hx + 4 * u, hy - 82 * u], [hx + 4 * u, hy - 73 * u], [hx - 4 * u, hy - 73 * u]], "#9a6a3e", 1.4 * u);
      p.poly([[hx - 11 * u, hy - 36 * u], [hx + 11 * u, hy - 36 * u], [hx + 11 * u, hy - 14 * u], [hx - 11 * u, hy - 14 * u]], "#f1e2b8", 1.2 * u);
      p.stroke([[hx - 6 * u, hy - 25 * u], [hx + 6 * u, hy - 25 * u]], 2 * u, "#8a2a22");
      p.stroke([[hx - 6 * u, hy - 46 * u], [hx - 6 * u, hy - 38 * u]], 2 * u, "rgba(255,255,255,0.9)");
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "lupa") { // lupa de historiador: mango de madera y lente con brillo
      p.band([[hx - 2 * u, hy + 2 * u], [hx + 18 * u, hy - 12 * u]], "#7a4a2a", 5 * u, 1.5 * u, "round");
      p.ell(hx + 34 * u, hy - 24 * u, 19 * u, 19 * u, "rgba(220,240,255,0.55)", 3.4 * u);
      p.arc(hx + 34 * u, hy - 24 * u, 19 * u, 19 * u, 0, 360, 2.2 * u, "#c9a23a");
      p.arc(hx + 30 * u, hy - 28 * u, 10 * u, 10 * u, 200, 260, 2.4 * u, "rgba(255,255,255,0.95)");
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "linterna") { // linterna metálica con foco encendido
      p.poly([[hx - 4 * u, hy - 7 * u], [hx + 26 * u, hy - 7 * u], [hx + 26 * u, hy + 7 * u], [hx - 4 * u, hy + 7 * u]], "#3a3e44", 1.8 * u);
      p.poly([[hx + 24 * u, hy - 11 * u], [hx + 34 * u, hy - 11 * u], [hx + 34 * u, hy + 11 * u], [hx + 24 * u, hy + 11 * u]], "#6a7078", 1.8 * u);
      p.ell(hx + 35 * u, hy, 3 * u, 9 * u, "#fff6c8", 1.2 * u);
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "arpon") { // arpón ballenero: asta de madera larga, punta de hierro con lengüeta y cabo enrollado
      p.band([[hx - 4 * u, hy + 70 * u], [hx + 10 * u, hy - 150 * u]], "#a07444", 6 * u, 1.6 * u, "round");
      for (const k of [0.35, 0.62]) { const yy = hy + 70 * u - k * 220 * u, xx = hx - 4 * u + k * 14 * u; p.stroke([[xx - 5 * u, yy], [xx + 5 * u, yy]], 1.6 * u); }
      p.band([[hx + 10 * u, hy - 150 * u], [hx + 12 * u, hy - 182 * u]], "#6f7780", 3.6 * u, 1.4 * u, "round");
      p.poly([[hx + 12 * u, hy - 212 * u], [hx + 22 * u, hy - 180 * u], [hx + 13 * u, hy - 186 * u], [hx + 4 * u, hy - 176 * u]], "#9aa2aa", 1.8 * u);
      p.stroke([[hx - 4 * u, hy + 70 * u], [hx - 22 * u, hy + 96 * u], [hx - 40 * u, hy + 90 * u]], 2.2 * u, "#d8c69a");
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "pluma") { // pluma de ave para escribir
      p.poly([[hx - 2 * u, hy + 4 * u], [hx + 16 * u, hy - 48 * u], [hx + 30 * u, hy - 70 * u], [hx + 22 * u, hy - 40 * u], [hx + 4 * u, hy + 6 * u]], "#f6f2e6", 1.6 * u);
      p.stroke([[hx + 1 * u, hy + 5 * u], [hx + 26 * u, hy - 64 * u]], 1.2 * u, "#b8ae98");
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "colt") { // revólver Colt en alto, cañón hacia arriba
      p.band([[hx + 2 * u, hy - 30 * u], [hx + 2 * u, hy - 74 * u]], "#6f7780", 6 * u, 1.6 * u, "round");
      p.poly([[hx - 9 * u, hy - 38 * u], [hx + 13 * u, hy - 38 * u], [hx + 13 * u, hy - 14 * u], [hx - 9 * u, hy - 14 * u]], "#8a929a", 2 * u);
      p.stroke([[hx - 9 * u, hy - 30 * u], [hx + 13 * u, hy - 30 * u]], 1.4 * u); p.stroke([[hx - 9 * u, hy - 22 * u], [hx + 13 * u, hy - 22 * u]], 1.4 * u);
      p.poly([[hx - 9 * u, hy - 14 * u], [hx + 6 * u, hy - 14 * u], [hx + 10 * u, hy + 16 * u], [hx - 4 * u, hy + 18 * u]], "#8a5a34", 2 * u);
      p.ell(hx + 16 * u, hy - 8 * u, 6 * u, 7 * u, "#6f7780", 1.6 * u, 90, 270);
      p.dot(hx, hy, 5.5 * u);
    } else if (Array.isArray(prop)) {
      const ang = rad(-70 + 105 * clamp(prop[1], 0, 1));
      const Rh = (pts      ) => rotPts(pts, ang, hx, hy);
      p.band(Rh([[hx, hy + 12 * u], [hx, hy - 44 * u]]), "#8a5a34", 5 * u, 1.5 * u, "round");
      p.poly(Rh([[hx - 12 * u, hy - 58 * u], [hx + 20 * u, hy - 58 * u], [hx + 20 * u, hy - 42 * u], [hx - 12 * u, hy - 42 * u]]), "#7d848c", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    }
  }
  if (prop === "shako") { // carried by the left hand
    const [hx, hy] = arms[0].pts[2];
    p.poly([[hx - 14 * u, hy + 3 * u], [hx + 14 * u, hy + 3 * u], [hx + 16 * u, hy + 30 * u], [hx - 16 * u, hy + 30 * u]], "#3a3d47", 2.2 * u);
    p.ell(hx, hy + 31 * u, 3.5 * u, 3.5 * u, "#2b7a4b", 1.5 * u);
    p.dot(hx, hy, 5.5 * u);
  }
  // ---- head: rotates with the body, plus its own tilt about the chin ----
  // la cabeza contrarresta el vaivén del torso (se mantiene más nivelada) y su rebote llega un poco tarde
  const Ah = A - 0.55 * sway + headTilt, [cpx, cpy] = rotAbout([300, chin], rad(A), [300, hipY]);
  const hDy = headLag + nod * 0.07 * HH; // nod: asentir (la cabeza baja y sube sobre el cuello)
  p.rot = Ah || hDy ? [rad(Ah), 300, chin, cpx - 300, cpy - chin + hDy] : null;
  hatBehind(p, o, H, 300, hc, light, thick, ow, false);
  const hp = blobPts(300, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  if (o.beard && o.beardStyle === "nube") { // barba de nube (Viejito Pascuero): rizos redondos de oreja a oreja que caen bajo el mentón
    const fx0 = 300 + 5 * u * facing, rizos = [];
    for (let i = 0; i <= 12; i++) { const th = Math.PI * (0.02 + 0.96 * i / 12); rizos.push([fx0 - H.a * 0.92 * Math.cos(th), hc + 0.05 * H.b + H.b * 1.05 * Math.sin(th) ** 1.2, (0.2 + 0.08 * Math.sin(th)) * H.a]); }
    for (let i = 0; i < 5; i++) rizos.push([fx0 + (i - 2) * 0.28 * H.a, hc + 1.15 * H.b + (i % 2) * 0.1 * H.b, 0.22 * H.a]);
    const base = []; for (let i = 0; i <= 20; i++) { const th = Math.PI * i / 20; base.push([fx0 - H.a * 0.92 * Math.cos(th), hc + 0.1 * H.b + H.b * 1.1 * Math.sin(th)]); }
    p.poly(base, o.beard, 0);
    for (const [x, y, r] of rizos) p.ell(x, y, r, r * 0.9, o.beard, 2.4 * u);
    p.poly(base, o.beard, 0);
    for (const [x, y, r] of rizos) p.arc(x, y - r * 0.1, r * 0.55, r * 0.45, 200, 330, 1.4 * u, "rgba(120,110,100,0.45)");
  } else if (o.beard && o.beardStyle === "corta") { // barba corta y tupida, unida al bigote: sigue la mandíbula y deja libre la boca
    const fx0 = 300 + 7 * u * facing, mx = 300 + 8 * u * facing, bp = [];
    for (let i = 0; i <= 26; i++) { const th = Math.PI * (i / 26), r = 1.035 + 0.02 * (i % 2); bp.push([300 + 1.5 * u * facing - H.a * 1.0 * r * Math.cos(th), hc + 0.02 * H.b + H.b * 1.03 * r * Math.sin(th) ** 0.92]); }
    for (const [x, y] of [[0.95, -0.02], [0.87, 0.24], [0.74, 0.46], [0.56, 0.54], [0.42, 0.5], [0.31, 0.34], [0.14, 0.235], [0, 0.265], [-0.14, 0.235], [-0.31, 0.34], [-0.42, 0.5], [-0.56, 0.54], [-0.74, 0.46], [-0.87, 0.24], [-0.95, -0.02]]) bp.push([(Math.abs(x) > 0.7 ? 300 : fx0) + x * H.a, hc + y * H.b]);
    p.poly(bp, o.beard, 2.4 * u);
    p.clip(bp, () => { for (let i = 0; i < 46; i++) { const x = 300 + (2 * rnd(seed, 300 + i) - 1) * H.a, y = hc + (0.22 + 0.85 * rnd(seed, 360 + i)) * H.b, g0 = 360 * rnd(seed, 420 + i); p.arc(x, y, 3.4 * u, 3 * u, g0, g0 + 190, 1.2 * u, shade(o.beard, i % 3 ? 0.6 : 1.7)); } });
    p.ell(mx, hc + 20.5 * u, 14.5 * u, 6.6 * u, skin, 0); // labios y piel alrededor de la boca
  } else if (o.beard && o.beardStyle === "candado") { // perilla corta bajo el labio y sombra de barba en la mandíbula (el bigote va aparte)
    const mx = 300 + 8 * u * facing; for (let i = 0; i < 40; i++) { const th = Math.PI * (0.16 + 0.68 * rnd(seed, 500 + i)), q = 0.84 + 0.12 * rnd(seed, 560 + i), x = 300 + 3 * u * facing + H.a * q * Math.cos(th), y = hc + H.b * q * Math.sin(th); p.stroke([[x, y], [x, y + 2.4 * u]], 0.9 * u, mix(skin, o.beard, 0.5)); }
    p.poly([[mx - 8 * u, hc + 0.72 * H.b], [mx - 3 * u, hc + 0.66 * H.b], [mx + 3 * u, hc + 0.66 * H.b], [mx + 8 * u, hc + 0.72 * H.b], [mx + 7 * u, hc + 0.9 * H.b], [mx, hc + 0.96 * H.b], [mx - 7 * u, hc + 0.9 * H.b]], o.beard, 1.3 * u);
    for (let i = 0; i < 6; i++) p.stroke([[mx + (i - 2.5) * 2.2 * u, hc + 0.74 * H.b], [mx + (i - 2.5) * 1.8 * u, hc + 0.88 * H.b]], 0.9 * u, shade(o.beard, i % 2 ? 0.6 : 1.6));
  } else if (o.beard) { // barba desordenada (náufrago): cubre mejillas y mentón, con mechones bajo la barbilla
    const bpts = [], fx0 = 300 + 5 * u * facing;
    for (let i = 0; i <= 22; i++) { const th = Math.PI * (i / 22), r = i % 2 ? 1.13 : 1.0;
      bpts.push([fx0 - H.a * 0.99 * Math.cos(th) * (i % 2 ? 1.04 : 1), hc - 0.12 * H.b + (H.b * 1.12 * r) * Math.sin(th) ** 0.9]); }
    for (let i = 0; i <= 10; i++) { const x = 1 - 2 * i / 10; bpts.push([fx0 + H.a * 0.97 * x, hc + 0.3 * H.b - 0.42 * H.b * x * x + (i % 2 ? 3 * u : 0)]); }
    p.poly(bpts, o.beard, 2.4 * u);
  }
  hatOn(p, o, hp, H, 300, hc, light, seed, facing, false);
  const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap" && o.hat !== "casco";
  faceFront(p, 300, hc, W, expr, facing, look, lid, brim, skin, o.moustache, o.build === "stout", opts);
  if (o.gafas) { const fx = 300 + 7 * u * facing, hc0 = hc; { const hc = hc0 + (opts.gafasY ?? 0) * u; // opts.gafasY: baja (+) o sube (-) los lentes; 16 = se le caen a la nariz. lentes de sol (cantantes): cristal oscuro con reflejo
    for (const sd of [-1, 1]) { p.poly(rrect(fx + sd * 13 * u - 10.5 * u, hc - 7 * u, fx + sd * 13 * u + 10.5 * u, hc + 7.5 * u, 5 * u), o.gafas, 2.2 * u); p.stroke([[fx + sd * 13 * u - 5 * u, hc + 3 * u], [fx + sd * 13 * u, hc - 4 * u]], 2 * u, "rgba(255,255,255,0.55)"); }
    p.stroke([[fx - 3 * u, hc - 3 * u], [fx + 3 * u, hc - 3 * u]], 3 * u); for (const sd of [-1, 1]) p.stroke([[fx + sd * 23 * u, hc - 3 * u], [300 + sd * H.a * 0.98, hc0 - 5 * u]], 2.6 * u); } }
  if (o.vincha) p.band(curve([300 - H.a * 0.97, hc - 0.36 * H.b], [300, hc - 0.6 * H.b], [300 + H.a * 0.97, hc - 0.36 * H.b], 14), o.vincha, 0.1 * HH, 1.6 * u); // vincha de deportista
  if (o.glasses) { const fx = 300 + 7 * u * facing; // anteojos redondos de marco fino
    for (const sd of [-1, 1]) p.arc(fx + sd * 13 * u, hc, 10 * u, 10 * u, 0, 360, 2.2 * u, o.glasses);
    p.arc(fx, hc + 1 * u, 3.5 * u, 3 * u, 200, 340, 2 * u, o.glasses); }
  if (o.laurel) { // corona de laurel: hojas a lo largo del contorno de la cabeza, de las sienes a la coronilla
    for (const sd of [-1, 1]) for (let i = 0; i < 7; i++) { const ph = rad(8 + 11 * i), x = 300 + sd * H.a * 0.96 * Math.cos(ph), y = hc - H.b * 0.96 * Math.sin(ph);
      p.ell(x, y, 7 * u, 3.2 * u, o.laurel, 1.3 * u, 0, 360, sd * (90 - (8 + 11 * i)) - sd * 30); } }
  // manos sobre la cara o la cabeza (mentón, boca, cabeza): van encima de la cabeza
  if (arms.some((a) => a.over)) { p.rot = A ? [rad(A), 300, hipY] : null; for (const a of arms) if (a.over) { drawArm(a);
    if (prop === "microfono" && !a.pose && opts.p3) p.mano = [...p.P(...a.pts[2]), A ? rad(A) : 0, u, o.guantes || null];
    else if (prop === "microfono" && !a.pose) { const [hx, hy] = a.pts[2], ang = rad(-32), M = (pts) => rotPts(pts, ang, hx, hy); // micrófono de mano: mango negro, aro y rejilla plateada
      p.band(M([[hx, hy + 13 * u], [hx, hy - 13 * u]]), o.micCol ?? "#2a2c34", 6 * u, 1.6 * u, "round"); p.band(M([[hx - 5 * u, hy - 15 * u], [hx + 5 * u, hy - 15 * u]]), "#c9a23a", 3 * u, 1.2 * u);
      const [bx, by] = M([[hx, hy - 22 * u]])[0]; p.ell(bx, by, 8 * u, 8.6 * u, "#c3c8d0", 2.2 * u); for (const k of [-3, 0, 3]) { p.stroke([[bx - 6 * u, by + k * u], [bx + 6 * u, by + k * u]], 0.9 * u, "#7a808a"); p.stroke([[bx + k * u, by - 6 * u], [bx + k * u, by + 6 * u]], 0.9 * u, "#7a808a"); } p.dot(bx - 2.6 * u, by - 3 * u, 1.8 * u, "#ffffff"); p.dot(hx, hy, 5.5 * u); } } }
  p.rot = null;
};

                        
                                                                                                                                    
                                                                                                                         
                                                 
                                                                                                     
                          
  

/** two-bone leg, knee bending forward (+x) */
const ik = (hip    , ank    , l1        , l2        )     => {
  const dx = ank[0] - hip[0], dy = ank[1] - hip[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.01);
  const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = Math.atan2(dy, dx) - A;
  return [hip[0] + l1 * Math.cos(k), hip[1] + l1 * Math.sin(k)];
};

/** hip height of the seated kid in `swing` mode (design units); swingKid seats the torso bottom on the plank */
const SWING_HIP = 733;

/** side view facing screen-right; march footfalls land at phase 0 (near foot) and 0.5 (far foot), like the front view.
 *  The stance foot is planted: it slides back at exactly the walking speed while the hip rises and falls over it. */
export const bodySide = (p     , o        , opts          ) => {
  const { phase = 0, expr = "neutral", mode = "march", blink = false, stomp = 1, pose = 0, stride = 1, light = DEF_LIGHT, seed = 1, prop = null } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const RK = STYLE.rick, H       = { ...headBlob(seed, Bd.a, 1), asym: RK ? 0.05 : 0.12, rot: rad(3 + 3 * (rnd(seed, 7) - 0.5)) };
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975, ankY = sole - 4 * u;
  const thick = thickAngle(light), ow = (RK ? 4.4 : 5) * u;
  const legLen = (Bd.legs + 0.12) * HH - 4 * u, l1 = legLen / 2, l2 = legLen / 2;
  const nearCol = RK ? INK : mix(o.pants, INK, 0.55), farCol = RK ? INK : mix(o.pants, INK, 0.75), footCol = RK ? (o.shoes ?? INK) : o.boots;
  const legW = (RK ? 3.4 : 5.8) * u, footW = (RK ? 6.2 : 7.5) * u, toe = RK ? 10 : 13;
                                                        
  const legs         = [];
  let hipY = ankY - legLen * 0.995, lean = 0, nearFwd = 0;
  if (mode === "corre") { // carrera: apoyo corto, vuelo, rodilla alta adelante y talón atrás; el cuerpo va inclinado y sube en el vuelo
    const S = 330 * stride, D = 0.36;
    const st = (ph) => { const c = (((phase + ph) % 1) + 1) % 1; if (c < D) { const s = c / D; return { x: S * (0.45 - s), h: 0, stance: true, s }; }
      const s = (c - D) / (1 - D), e = s * s * (3 - 2 * s); return { x: S * (-0.55 + e), h: 150 * Math.sin(Math.PI * Math.min(1, s * 1.05)) ** 0.8 * (1 - 0.35 * s), stance: false, s }; };
    const nL = st(0), fL = st(0.5); hipY = ankY - legLen * (0.9 + 0.05 * Math.cos(2 * two * (phase - 0.4)));
    for (const [L, near] of [[fL, false], [nL, true]]) legs.push({ ank: [300 + L.x, ankY - L.h], pitch: L.stance ? 0 : rad(62 * (1 - L.s) - 14 * L.s), near });
    lean = 15 + 2 * Math.cos(2 * two * phase); nearFwd = 1.7 * (nL.x / (S / 2));
  } else if (mode === "march") {
    const S = 370 * stride, liftH = Math.max(22, 40 + 70 * (stomp - 1));
    const st = (ph        ) => {
      const c = (((phase + ph) % 1) + 1) % 1;
      if (c < 0.5) { const s = c / 0.5; return { x: S / 2 - S * s, h: 0, stance: true, s }; }
      const s = (c - 0.5) / 0.5; // swing: cycloid in world space, so the foot leaves and lands at zero ground speed
      return { x: -S / 2 + S * s - (S / Math.PI) * Math.sin(2 * Math.PI * s), h: liftH * Math.sin(Math.PI * s), stance: false, s };
    };
    const nL = st(0), fL = st(0.5), stance = nL.stance ? nL : fL;
    const Leff = legLen * (1 - 0.035 * Math.sin(Math.PI * stance.s));
    hipY = ankY - Math.sqrt(Math.max(1, Leff * Leff - stance.x * stance.x));
    for (const [L, near] of [[fL, false], [nL, true]]         )
      legs.push({ ank: [300 + L.x, ankY - L.h], pitch: L.stance ? 0 : rad(35 * Math.sin(Math.PI * L.s) * (1 - 1.6 * L.s)), near });
    lean = 4 + 3 * Math.cos(2 * two * phase); // 7 deg at contact, 1 deg at passing
    nearFwd = nL.x / (S / 2);
  } else if (mode === "push") {
    hipY = ankY - 0.87 * legLen;
    legs.push({ ank: [300 - 0.5 * legLen, ankY], pitch: rad(-8), near: false }, { ank: [300 + 0.32 * legLen, ankY], pitch: 0, near: true });
    lean = 14 * pose;
  } else if (mode === "swing") {
    hipY = SWING_HIP;
    const a = rad(60 * pose);
    for (const [dx, near] of [[-6, false], [0, true]]         ) {
      const knee     = [300 + l1 * 0.98 + dx * u, hipY + 6 * u];
      legs.push({ ank: [knee[0] + l2 * Math.sin(a), knee[1] + l2 * Math.cos(a)], pitch: -a * 0.5, near });
    }
  } else {
    legs.push({ ank: [300 - 4 * u, ankY], pitch: 0, near: false }, { ank: [300 + 4 * u, ankY], pitch: 0, near: true });
  }
  const torsoBot = hipY + 0.12 * HH, chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hip     = [300, hipY];
  p.rot = null;
  for (const L of legs) {
    const knee = mode === "swing" ? ([300 + l1 * 0.98 + (L.near ? 0 : -6 * u), hipY + 6 * u]      ) : ik(hip, L.ank, l1, l2);
    const hp0     = [300 + (L.near ? 0 : -5 * u), hipY];
    p.stroke(RK ? curve(hp0, knee, L.ank) : [hp0, knee, L.ank], legW, L.near ? nearCol : farCol);
    if (o.medias) media(p, curve(hp0, knee, L.ank), L.near ? o.medias : shade(o.medias, 0.82), u);
    if (o.short) { const m = [hp0[0] + (knee[0] - hp0[0]) * 0.62, hp0[1] + (knee[1] - hp0[1]) * 0.62]; p.band([[hp0[0], hp0[1] - 6 * u], hp0, m], L.near ? o.short : shade(o.short, 0.78), 21 * u, 3 * u); }
    const c = Math.cos(L.pitch), s = Math.sin(L.pitch);
    footStroke(p, [L.ank[0] - 3 * u * c, L.ank[1] - 3 * u * s], [L.ank[0] + toe * u * c, L.ank[1] + toe * u * s + 0.5 * u],
      footW, L.near ? footCol : footCol === INK ? INK : shade(footCol, 0.82));
  }
  // ---- upper body leans about the hip ----
  p.rot = lean ? [rad(lean), 300, hipY] : null;
  const T       = { a: (o.build === "stout" ? 0.36 : 0.31) * W, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.5, egg: 0.1, asym: 0.06,
    rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 2 * u, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const armCol = RK ? (o.sleeves ? o.jacket : INK) : mix(o.jacket, INK, 0.5), farArm = RK ? (o.sleeves ? shade(o.jacket, 0.8) : INK) : mix(o.jacket, INK, 0.68);
  const arm = (a, col) => {
    const c = curve(a[0], a[1], a[2]);
    if (RK && o.sleeves) { p.stroke(c, 7.5 * u + 5.2 * u, INK); p.stroke(c, 7.5 * u, col); p.dot(a[2][0], a[2][1], 4.6 * u); }
    else if (RK) { p.stroke(c, 3.2 * u, INK); p.dot(a[2][0], a[2][1], 4.2 * u); }
    else { p.stroke(c, 5.2 * u, col); p.dot(a[2][0], a[2][1], 5.5 * u); }
    if (o.guantes) { const dx = a[2][0] - a[1][0], dy = a[2][1] - a[1][1], l = Math.hypot(dx, dy) || 1; guante(p, a[2][0], a[2][1], dx / l, dy / l, u * 0.85, o.guantes); }
  };
  const S     = [tcx + 0.05 * T.a, chin + 0.14 * HH], aLen = 0.95 * HH;
  const swingArm = (ang        )               => {
    if (mode === "corre") { const g = ang * 0.8, e2 = [S[0] + Math.sin(g) * aLen * 0.42, S[1] + Math.cos(g) * aLen * 0.42], b = g + rad(82 + 18 * Math.sin(g)); return [S, e2, [e2[0] + Math.sin(b) * aLen * 0.44, e2[1] + Math.cos(b) * aLen * 0.44]]; } // codo doblado
    const e     = [S[0] + Math.sin(ang) * aLen * 0.5, S[1] + Math.cos(ang) * aLen * 0.5], a2 = ang + rad(16) * Math.sign(ang || 1);
    return [S, e, [e[0] + Math.sin(a2) * aLen * 0.5, e[1] + Math.cos(a2) * aLen * 0.5]];
  };
  const rifle = !!o.rifle && (mode === "march" || mode === "stand");
  const B0     = [tcx + 0.72 * T.a, chin + 0.58 * HH], B1     = [tcx - 0.95 * T.a - 22 * u, crown - 0.4 * HH];
  let near              , far                     ;
  if (mode === "swing") { near = [S, [S[0] + 12 * u, S[1] - 0.16 * HH], [300 + 6 * u, chin - 0.3 * HH]]; far = [S, [S[0] + 8 * u, S[1] - 0.18 * HH], [300 + 2 * u, chin - 0.36 * HH]]; }
  else if (mode === "push") {
    const reach = 0.55 * HH + 0.45 * HH * pose;
    let hN     = [S[0] + reach, S[1] + 0.06 * HH];
    if (opts.hand) {
      // target is in final canvas units; the arm is drawn inside the lean rotation, so undo it
      const th = -rad(lean), dx = opts.hand[0] - 300, dy = opts.hand[1] - hipY;
      const tg     = [300 + dx * Math.cos(th) - dy * Math.sin(th), hipY + dx * Math.sin(th) + dy * Math.cos(th)];
      hN = [hN[0] + (tg[0] - hN[0]) * pose, hN[1] + (tg[1] - hN[1]) * pose];
    }
    near = [S, [(S[0] + hN[0]) / 2, (S[1] + hN[1]) / 2 + 0.06 * HH], hN];
    far = [S, [(S[0] + hN[0]) / 2 - 4 * u, (S[1] + hN[1]) / 2 - 0.02 * HH], [hN[0] - 6 * u, hN[1] - 0.08 * HH]];
  } else if (rifle) { near = [S, [S[0] - 4 * u, S[1] + 0.42 * HH], B0]; far = mode === "march" || mode === "corre" ? swingArm(rad(30) * nearFwd) : swingArm(0); }
  else { near = swingArm(rad(-30) * nearFwd); far = mode === "march" || mode === "corre" ? swingArm(rad(30) * nearFwd) : null; }
  if (far) arm(far, farArm);
  p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
  p.clip(tp, () => {
    if (o.pattern) drawPattern(p, o.pattern, o.patCol ?? shade(o.jacket, 0.72), tcx, tcy, T.a, T.b, u, seed);
    if (o.belt) p.band([[tcx - 0.65 * T.a, chin - 0.05 * HH], [tcx + 0.75 * T.a, torsoBot - 0.1 * HH]], o.belt , 5.5 * u, 1.8 * u);
    if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
    if (o.franja) p.band([[tcx - 1.2 * T.a, chin + 0.36 * HH], [tcx + 1.2 * T.a, chin + 0.36 * HH]], o.franja, 0.13 * HH, 1.2 * u);
    if (RK && (o.tejido === "punto" || o.short)) { p.stroke([[tcx - 0.2 * T.a, chin + 0.3 * HH], [tcx - 0.45 * T.a, torsoBot - 0.05 * HH]], 1.6 * u, "rgba(0,0,0,0.16)"); p.stroke([[tcx + 0.4 * T.a, chin + 0.7 * HH], [tcx - 0.1 * T.a, torsoBot - 0.1 * HH]], 1.6 * u, "rgba(0,0,0,0.13)"); }
    if (!o.dress && (!RK || o.buttons)) for (let i = 0; i < 3; i++) { const y = chin + 0.16 * HH + i * 0.24 * HH; p.dot(tcx + 0.8 * T.a, y, 3 * u, INK); p.dot(tcx + 0.8 * T.a, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7)); }
  });
  p.inkRing(tp, ow, thick);
  if (o.calzon) { const y0 = torsoBot - 0.2 * HH, c = o.calzon; p.poly([[300 - 27 * u, y0], [300 + 28 * u, y0], [300 + 27 * u, y0 + 14 * u], [300 + 8 * u, y0 + 29 * u], [300 - 12 * u, y0 + 27 * u], [300 - 28 * u, y0 + 13 * u]], c, 3 * u); p.band([[300 - 27 * u, y0 + 2.5 * u], [300 + 28 * u, y0 + 2.5 * u]], shade(c, 0.82), 5 * u, 1.4 * u); }
  if (rifle) {
    p.band([B0, B1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(B0, B1, 0.6), B1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  if (prop === "maleta") near = swingArm(rad(-14) * nearFwd);
  arm(near, armCol);
  if (prop === "maleta" && opts.p3) p.mano = [...p.P(near[2][0], near[2][1]), -0.12 * nearFwd, u, o.guantes || null];
  else if (prop === "maleta") drawMaleta(p, near[2][0], near[2][1], u, o.maleta, -nearFwd);
  // ---- head ----
  const hx = 300 + 4 * u;
  hatBehind(p, o, H, hx, hc, light, thick, ow, true);
  const hp = blobPts(hx, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  if (o.beard) { // barba de perfil: mandíbula y mentón hacia el frente
    const bp = [];
    for (let i = 0; i <= 16; i++) { const th = -0.12 + (Math.PI * 0.8) * (i / 16), r = i % 2 ? 1.12 : 1.0; bp.push([hx + H.a * Math.cos(th) * r, hc + H.b * Math.sin(th) * r]); }
    bp.push([hx - 0.3 * H.a, hc + 0.42 * H.b], [hx + 0.25 * H.a, hc + 0.3 * H.b], [hx + 0.9 * H.a, hc + 0.02 * H.b]);
    p.poly(bp, o.beard, 2.4 * u);
  }
  hatOn(p, o, hp, H, hx, hc, light, seed, 1, true);
  const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap" && o.hat !== "casco";
  faceSide(p, hx, hc, W, expr, lid, brim, skin, o.moustache, o.build === "stout", opts);
  p.rot = null;
};

/** rope + seat + seated kid on a 700 x 2300 canvas; the pivot is design (350, 20); kid drawn at 0.92 scale */
export const swingKid = (p     , o        , kick        , expr      , light = DEF_LIGHT, blink         = 0) => {
  const rope = 1830, k = 1.1, HH = 2 * headBlob(5, BUILD[o.build ?? "adult"].a, 1).b;
  // two ropes from the pivot to the ends of a wide plank, the kid framed between them: a single rope behind the kid
  // ended at the cap and read as a hanging. Far rope behind the kid, near rope drawn over (clear of the face).
  const seat = rope + 18, x0 = 150, x1 = 550;
  p.line([[350, 20], [x0 + 16, seat + 4]], "#a07a4c", 10);
  p.poly(rrect(x0, seat, x1, seat + 36, 10), "#b5653f", 9);
  const g = p.g;
  g.save();
  g.translate(350 - 300 * k, rope + 18 - (SWING_HIP + 0.12 * HH) * k);
  g.scale(k, k);
  bodySide(new Pen(g), o, { expr, mode: "swing", pose: kick, light, seed: 5, blink });
  g.restore();
  p.line([[350, 20], [x1 - 16, seat + 4]], "#a07a4c", 10);
};

// ---------------- effects ----------------
export const fxNote = (p     , kind        , col = "#1f2a44") => {
  p.ell(70, 200, 46, 34, col, 8, 0, 360, -20);
  p.stroke([[110, 190], [110, 40]], 14);
  if (kind === 0) p.poly([[110, 40], [170, 70], [170, 110], [110, 82]], col, 8);
  else {
    p.ell(150, 170, 40, 30, col, 8, 0, 360, -20);
    p.stroke([[186, 160], [186, 20]], 14);
    p.poly([[110, 40], [186, 20], [186, 50], [110, 70]], col, 8);
  }
};

/** spark / impact star on a 500 x 500 canvas; t in 0..1 */
export const fxBurst = (p     , t        , col = "#fff3b0", rays = 10, r0 = 40, r1 = 230) => {
  const c = 250, e = 1 - (1 - t) ** 3;
  for (let i = 0; i < rays; i++) {
    const a = rad((i * 360) / rays + 7 * (i % 2)), ra = r0 + (r1 - r0) * e * (0.75 + 0.25 * (i % 2));
    p.poly([[c + r0 * 0.5 * Math.cos(a + 0.18), c + r0 * 0.5 * Math.sin(a + 0.18)], [c + ra * Math.cos(a), c + ra * Math.sin(a)],
      [c + r0 * 0.5 * Math.cos(a - 0.18), c + r0 * 0.5 * Math.sin(a - 0.18)]], col, Math.max(3, 8 * (1 - t)));
  }
  if (t < 0.5) p.ell(c, c, r0 * (1.4 - t), r0 * (1.4 - t), WHITE, 8);
};

/** water splash crown on an 800 x 800 canvas; t in 0..1 */
export const fxSplash = (p     , t        ) => {
  const c = 400, size = 800, rise = Math.sin(Math.min(1, t * 1.3) * Math.PI);
  const blue = "#bfe8ff", deep = "#6cc0f0";
  if (rise > 0.02) {
    const pts       = [];
    for (let i = 0; i < 19; i++) {
      const h = (i % 2 ? 260 : 130) * rise * (0.7 + 0.3 * Math.sin(i * 1.7));
      pts.push([c - 330 + (660 * i) / 18, size - 120 - h]);
    }
    p.poly([...pts, [c + 330, size - 90], [c - 330, size - 90]], blue, 10);
    p.ell(c, size - 100, 360, 46, deep, 10);
  }
  for (let i = 0; i < 8; i++) {
    const a = rad(200 + i * 18), d = 120 + 380 * t, y = size - 160 + d * Math.sin(a) + 520 * t * t, r = 26 * (1 - t) + 6;
    if (t > 0.08 && y < size - 40) p.ell(c + d * Math.cos(a), y, r, r * 1.25, blue, 7);
  }
};

/** dust puff on a 300 x 300 canvas; t in 0..1 */
export const fxPuff = (p     , t        ) => {
  for (let i = 0; i < 5; i++) {
    const a = rad(160 + i * 55), d = 40 + 70 * t, r = (34 + 20 * (i % 2)) * (1 - 0.6 * t);
    p.ell(150 + d * Math.cos(a), 180 + d * 0.45 * Math.sin(a), r, r * 0.8, `rgba(238,225,205,${(1 - t).toFixed(3)})`, 0);
  }
};

/** circling stars on a 420 x 210 canvas */
export const fxStars = (p     , t        ) => {
  for (let i = 0; i < 4; i++) {
    const a = t * Math.PI * 2 + (i * Math.PI) / 2, x = 210 + 150 * Math.cos(a), y = 110 + 40 * Math.sin(a), pts       = [];
    for (let k = 0; k < 10; k++) { const r = k % 2 ? 14 : 34, b = rad(k * 36 - 90); pts.push([x + r * Math.cos(b), y + r * Math.sin(b)]); }
    p.poly(pts, "#ffd84a", 6);
  }
};

/** three jittering strain ticks on a 300 x 300 canvas */
export const fxCreak = (p     , t        ) => {
  const j = 6 * Math.sin(t * 40);
  for (const a of [-30, 0, 30]) {
    const b = rad(a - 90);
    p.stroke([[150 + 70 * Math.cos(b) + j, 230 + 70 * Math.sin(b)], [150 + 100 * Math.cos(b) + 10 + j, 230 + 100 * Math.sin(b)],
      [150 + 130 * Math.cos(b) + j, 230 + 130 * Math.sin(b)]], 10);
  }
};

/** flat water ring (drawn top-down) on a 600 x 600 canvas; t in 0..1 */
export const fxRing = (p     , t        ) => {
  // thin light water rings (white crest, pale blue trailing rings), thinning as they spread
  const g = p.g;
  for (let k = 0; k < 3; k++) {
    const u = t - k * 0.22;
    if (u <= 0 || u >= 1) continue;
    g.beginPath(); g.ellipse(300, 300, 60 + 230 * u, 60 + 230 * u, 0, 0, Math.PI * 2);
    g.strokeStyle = k === 0 ? "#f6fcff" : "#cfe8fa"; g.lineWidth = 9 * (1 - u) + 3; g.stroke();
  }
};

/** text-free sign on a 700 x 520 canvas: "no marching in step on the bridge". A bridge (deck + arch + piers), four
 *  identical pairs of marching legs in the same stride (in step), a bold red X over all of it. */
export const fxSign = (p     ) => {
  const g = p.g, RED = "#d42f2f";
  p.poly(rrect(14, 14, 686, 506, 40), "#f6ecd2", 0);
  p.poly(rrect(14, 14, 686, 506, 40), null, 14);
  // bridge: deck, stone arch underneath, two piers
  p.poly(rrect(70, 352, 630, 384, 8), "#8a5a3a", 9);
  g.beginPath(); g.moveTo(112, 470); g.quadraticCurveTo(350, 300, 588, 470);
  g.strokeStyle = INK; g.lineWidth = 16; g.lineCap = "round"; g.stroke();
  for (const x of [88, 612]) p.poly(rrect(x - 16, 384, x + 16, 470, 4), "#8a5a3a", 9);
  // four identical soldiers' legs mid-stride: same leg forward on every one = in step
  for (const x of [150, 278, 406, 534]) {
    p.poly(rrect(x - 30, 150, x + 30, 214, 14), "#357650", 9);                  // coat hem
    p.stroke([[x - 8, 210], [x + 34, 262], [x + 46, 338]], 15, INK);           // front leg
    p.stroke([[x + 6, 210], [x - 12, 274], [x - 36, 336]], 15, INK);           // back leg
    p.poly(rrect(x + 30, 330, x + 74, 350, 9), INK, 0);                          // boots point forward
    p.poly(rrect(x - 52, 328, x - 8, 348, 9), INK, 0);
  }
  // big red X
  for (const [a, b] of [[[96, 70], [604, 452]], [[604, 70], [96, 452]]]                                          ) {
    p.stroke([a, b], 58, "#ffffff");
    p.stroke([a, b], 42, RED);
  }
};

/** soft cartoon cloud on a 600 x 300 canvas */
export const fxCloud = (p     , seed        ) => {
  const blobs                             = [[150, 190, 80], [250, 150, 105], [360, 160, 95], [450, 195, 70], [300, 210, 90]];
  for (const [x, y, r] of blobs) p.ell(x + ((seed * 37) % 20) - 10, y, r, r * 0.8, "#ffffff", 0);
  p.ell(300, 235, 230, 40, "#ffffff", 0);
};

/** cast shadow on a 128 x 256 canvas: dark soft contact pool at the feet (y 205) and a softer tail that runs up the
 *  canvas = away from the sun, fading with distance; multiply colour (sRGB-encoded linear ratio), white = no change */
export const fxShadow = (p     , col        ) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 256);
  g.save(); g.filter = "blur(9px)";
  const lg = g.createLinearGradient(0, 205, 0, 22);
  lg.addColorStop(0, mix(col, WHITE, 0.08)); lg.addColorStop(0.55, mix(col, WHITE, 0.3)); lg.addColorStop(1, mix(col, WHITE, 0.85));
  g.fillStyle = lg;
  g.beginPath(); g.moveTo(40, 205); g.bezierCurveTo(36, 120, 46, 50, 64, 30); g.bezierCurveTo(82, 50, 92, 120, 88, 205); g.closePath(); g.fill();
  g.fillStyle = col; g.beginPath(); g.ellipse(64, 205, 30, 17, 0, 0, Math.PI * 2); g.fill();
  g.restore();
};

/** tight contact shadow right under the feet on a 128 x 128 canvas: dark core, short fall-off (multiply colour) */
export const fxContact = (p     , col        ) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.32, 0.02], [0.5, 0.22], [0.66, 0.58], [0.82, 0.88], [1, 1]]         ) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};

/** floating wooden plank, side-on, on a 320 x 110 canvas */
export const fxPlank = (p     ) => {
  p.poly(rrect(14, 30, 306, 78, 10), "#a8744a", 9);
  p.line([[40, 46], [150, 44], [270, 50]], "#7d5234", 4);
  p.line([[60, 62], [200, 64], [284, 60]], "#7d5234", 4);
  p.dot(36, 54, 5, INK); p.dot(284, 54, 5, INK);
};

/** floating marching drum (no text) on a 260 x 240 canvas: white shell, red hoops, ink zig-zag cord */
export const fxDrum = (p     ) => {
  p.poly(rrect(40, 70, 220, 190, 16), "#f1ece0", 9);
  p.poly(rrect(32, 58, 228, 86, 12), "#c9373a", 8);
  p.poly(rrect(32, 176, 228, 204, 12), "#c9373a", 8);
  p.line([[52, 88], [82, 172], [112, 88], [142, 172], [172, 88], [202, 172]], INK, 6);
  p.ell(130, 58, 98, 18, "#f7f3ea", 8);
};

/** soft ground contact blob on a 128 x 128 canvas, multiply colour (sRGB-encoded linear ratio) in the centre */
export const fxBlob = (p     , col        ) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  // soft contact shadow: flat core, then a long smooth (roughly gaussian) fall-off to white = no change
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.5, 0.04], [0.64, 0.18], [0.76, 0.42], [0.87, 0.72], [0.95, 0.92], [1, 1]]         ) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};
