// ¿Por qué en Chile tiembla tanto? La placa de Nazca se mete bajo la Sudamericana (~7 cm al año), se traba, el borde de
// Chile se dobla como una regla y se suelta (27F 2010: Concepción se corrió ~3 m). Ese mismo choque levantó los Andes.
// 14 planos con la voz de Rodrigo (words.json, 27,8 s). Look suave, cartas "rick", Don Pancho al inicio y al final (bucle).
// Dos mundos: la maqueta cortada de Chile (placas, manto, volcán, pueblo, Andes) en x = 6000 y la calle de Concepción en el origen.
import * as E from "/motor/web/engine.js";
import * as K from "/motor/web/kit3d.js";
import * as S from "/motor/web/suelos.js";
import { fxPuff, fxBurst, fxCreak, fxRing } from "/motor/web/toonbase.js";
const { THREE } = E;

export const LOOK = "suave";
export const EXPO = 1.3;
export const TOTAL = 835; // 27,82 s de voz
const s = (f) => +(f / 30).toFixed(3);
export const CUES = [
  { t: 0.0, k: "rumble", d: 1.0, g: 0.45 }, { t: s(20), k: "whoosh" }, { t: s(84), k: "thunk", g: 0.6 }, { t: s(100), k: "whoosh" },
  { t: s(120), k: "pop" }, { t: s(146), k: "scrape", g: 0.45 }, { t: s(152), k: "scrape", g: 0.4 }, { t: s(159), k: "pop" },
  { t: s(200), k: "whoosh" }, { t: s(219), k: "pop", g: 0.7 }, { t: s(252), k: "ting" },
  { t: s(268), k: "whoosh" }, { t: s(284), k: "rumble", d: 0.5, g: 0.4 }, { t: s(299), k: "rumble", d: 0.5, g: 0.45 }, { t: s(316), k: "thunk" },
  { t: s(316), k: "rumble", d: 0.7, g: 0.5 }, { t: s(331), k: "rumble", d: 0.5, g: 0.4 }, { t: s(344), k: "rumble", d: 0.5, g: 0.4 },
  { t: s(352), k: "rumble", d: 1.5, g: 0.5 }, { t: s(358), k: "creak", g: 0.5 }, { t: s(381), k: "pop", g: 0.6 },
  { t: s(400), k: "whoosh" }, { t: s(420), k: "scrape", g: 0.45 }, { t: s(430), k: "scrape", g: 0.45 }, { t: s(441), k: "thunk" }, { t: s(441), k: "creak" },
  { t: s(457), k: "whoosh" }, { t: s(469), k: "creak", d: 1.4, g: 0.6 }, { t: s(486), k: "pop" }, { t: s(507), k: "creak", d: 1.2, g: 0.5 },
  { t: s(553), k: "crash" }, { t: s(553), k: "rumble", d: 2.4, g: 0.6 }, { t: s(555), k: "thunk" },
  { t: s(568), k: "whoosh" }, { t: s(574), k: "ting", g: 0.6 }, { t: s(596), k: "whoosh" }, { t: s(612), k: "rumble", d: 2.0, g: 0.6 },
  { t: s(615), k: "crash", g: 0.7 }, { t: s(628), k: "pop" }, { t: s(668), k: "whoosh" }, { t: s(686), k: "rumble", d: 1.6, g: 0.55 },
  { t: s(720), k: "thunk" }, { t: s(737), k: "sting" }, { t: s(775), k: "whoosh" }, { t: s(779), k: "ting" }, { t: s(800), k: "whoosh" },
  { t: s(819), k: "rumble", d: 0.55, g: 0.35 },
];
export const MUSIC = { bpm: 104, stop: s(737), drone: true };

// ---------------------------------------------------------------- planos
const SH = [
  { id: 1, a: 0, b: 100 }, { id: 2, a: 100, b: 200 }, { id: 3, a: 200, b: 268 }, { id: 4, a: 268, b: 352 },
  { id: 5, a: 352, b: 400 }, { id: 6, a: 400, b: 457 }, { id: 7, a: 457, b: 540 }, { id: 8, a: 540, b: 568 },
  { id: 9, a: 568, b: 596 }, { id: 10, a: 596, b: 668 }, { id: 11, a: 668, b: 735 }, { id: 12, a: 735, b: 775 },
  { id: 13, a: 775, b: 800 }, { id: 14, a: 800, b: 835 },
];
// plano según el cuadro entero: las submuestras del desenfoque de movimiento (f ± 0.5) nunca mezclan dos planos
const shotAt = (f) => { const fi = Math.max(0, Math.round(f)); return SH.find((q) => fi >= q.a && fi < q.b) || SH[SH.length - 1]; };

// ---------------------------------------------------------------- utilidades
const vn = (x, z) => { const xi = Math.floor(x), zi = Math.floor(z), fx = x - xi, fz = z - zi, sx = fx * fx * (3 - 2 * fx), sz = fz * fz * (3 - 2 * fz);
  const h = (a, b) => E.hash(a * 57 + b * 131, 17); return E.lerp(E.lerp(h(xi, zi), h(xi + 1, zi), sx), E.lerp(h(xi, zi + 1), h(xi + 1, zi + 1), sx), sz); };
const fbm = (x, z) => { let a = 0, k = 1, w = 0.5; for (let i = 0; i < 5; i++) { a += w * vn(x * k, z * k); w *= 0.5; k *= 2.03; } return a; };
const M = (c, map, o) => K.mate(c, map, o);
const W = {};
/** temblor de cámara: sacude posición, mirada y giro (amp en metros) */
const shake = (cam, amp, f, sd = 0) => {
  if (amp <= 0) return cam;
  const dx = amp * E.noise1(f * 0.9, 11 + sd), dy = amp * 0.6 * E.noise1(f * 1.13, 12 + sd), dz = amp * 0.4 * E.noise1(f * 0.97, 13 + sd);
  return { ...cam, pos: [cam.pos[0] + dx, cam.pos[1] + dy, cam.pos[2] + dz], look: [cam.look[0] + dx * 0.6, cam.look[1] + dy * 0.6, cam.look[2]], roll: (cam.roll ?? 0) + amp * 0.025 * E.noise1(f * 0.8, 14 + sd) };
};
/** cartel plano con texto (lee desde +z), sin tinta */
function cartel(key, w, h, draw, cw = 1024) {
  const ch = Math.round(cw * h / w), tex = E.ctex("cartel" + key, cw, ch, draw, false);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  m.userData.nd = "hide"; m.castShadow = false; m.receiveShadow = false; E.root.add(m); return m;
}
const fitText = (g, t, px, maxW, font = "DejaVu Sans") => { let fs = px; g.font = `bold ${fs}px ${font}, sans-serif`; while (g.measureText(t).width > maxW && fs > 8) { fs -= 2; g.font = `bold ${fs}px ${font}, sans-serif`; } return fs; };

// ================================================================= MAQUETA (corte de Chile)
const XD = 6000, XT = -50, TH = 18, VX = 160, VZ = -7, LAND = 1.5;
/** techo de la placa de Nazca: fondo marino que baja a la fosa y luego se hunde bajo el continente */
const yO = (x) => x <= XT ? -30 + 1.0 * Math.sin(x / 23) + 0.6 * Math.sin(x / 7.3) - 12 * E.smooth((x - (XT - 70)) / 70)
  : -30 + 1.0 * Math.sin(XT / 23) + 0.6 * Math.sin(XT / 7.3) - 12 - 0.5 * (x - XT) - 0.0012 * (x - XT) ** 2;
const botC = (x) => Math.max(yO(x), -110); // base del continente
/** altura del continente sin montañas: plataforma submarina, playa y llano del pueblo */
const low = (x) => { if (x < 0) { const u = E.clamp01((x - XT) / -XT); return -40 + 40 * Math.pow(u, 1.25); } return LAND * E.smooth(x / 5); };
/** montañas: precordillera, Andes con cumbres y un volcán junto al corte */
function mount(x, z) {
  if (x < 62) return 0;
  const t = E.smooth((x - 62) / 50), fall = 1 - E.smooth((x - 260) / 100);
  const ridge = Math.pow(fbm(x / 38 + 3, z / 38), 1.3) * 1.6, peaks = 1 - Math.abs(2 * vn(x / 21 + 3, z / 21) - 1);
  let m = t * fall * (6 + 62 * E.smooth((x - 92) / 55) * (0.35 + 0.7 * ridge + 0.35 * peaks));
  const d = Math.hypot(x - VX, z - VZ);
  if (d < 46) { let v = 92 * Math.pow(1 - d / 46, 1.15); if (d < 5) v -= (5 - d) * 1.6; m = Math.max(m, v); }
  return m;
}
/** forma del doblez: el borde se hunde y atrás se abomba (como una regla apretada) */
const bendG = (x) => x < XT ? 0 : -(1 - E.smooth((x - XT) / (48 - XT))) + 0.22 * Math.exp(-(((x - 72) / 22) ** 2));
const ST = { amt: 0, kA: 1, dirty: true };
const disp = (x) => ST.amt * 11 * bendG(x);
const yTop = (x, z) => low(x) + ST.kA * mount(x, z) + disp(x);

const pinta = {
  estratos: () => E.ctex("estratos", 64, 1024, (g, w, h) => {
    const R = E.rng(7), pal = ["#c2915c", "#a8744a", "#d4a872", "#8f5f3e", "#b98a5a", "#9c6a48", "#c9a06c", "#7e5238", "#b07d52"];
    g.fillStyle = "#5b3d26"; g.fillRect(0, 0, w, h);
    let y = 16; let i = 0;
    while (y < h) { const bh = 36 + R() * 70; g.fillStyle = pal[i++ % pal.length]; g.fillRect(0, y, w, bh + 2); y += bh; }
    g.fillStyle = "#4a3020"; g.fillRect(0, 0, w, 16);
    for (let k = 0; k < 260; k++) { g.fillStyle = ["rgba(60,35,20,0.35)", "rgba(240,220,180,0.35)", "rgba(90,70,60,0.4)"][k % 3]; const r = 1 + R() * 3; g.beginPath(); g.ellipse(R() * w, 16 + R() * (h - 16), r, r * 0.6, 0, 0, Math.PI * 2); g.fill(); }
  }),
  basalto: () => E.ctex("basalto", 256, 128, (g, w, h) => {
    const R = E.rng(9);
    for (let x = 0; x < w; x += 32) { g.fillStyle = (x / 32) % 2 ? "#3f4656" : "#59637a"; g.fillRect(x, 0, 32, h); }
    g.fillStyle = "#c8b48a"; g.fillRect(0, 0, w, 12); g.fillStyle = "#2c303c"; g.fillRect(0, 12, w, 5);
    for (let k = 0; k < 160; k++) { g.fillStyle = R() < 0.5 ? "rgba(20,24,34,0.35)" : "rgba(200,210,230,0.18)"; g.fillRect(R() * w, 17 + R() * (h - 17), 2 + R() * 3, 2); }
  }),
  fondo: () => E.ctex("fondoMar", 256, 256, (g, w, h) => {
    const R = E.rng(4);
    for (let x = 0; x < w; x += 32) { g.fillStyle = (x / 32) % 2 ? "#8c8774" : "#a29c84"; g.fillRect(x, 0, 32, h); }
    for (let k = 0; k < 200; k++) { g.fillStyle = R() < 0.5 ? "rgba(60,60,50,0.3)" : "rgba(230,220,190,0.3)"; g.beginPath(); g.ellipse(R() * w, R() * h, 2 + R() * 4, 1.5 + R() * 2, 0, 0, Math.PI * 2); g.fill(); }
  }),
  lava: () => E.ctex("lava", 256, 256, (g, w, h) => {
    const R = E.rng(21); g.fillStyle = "#a8281a"; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 70; k++) { const x = R() * w, y = R() * h, r = 10 + R() * 34; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, R() < 0.5 ? "#ffd35a" : "#ff8a2a"); gr.addColorStop(1, "rgba(200,50,20,0)"); g.fillStyle = gr;
      for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { g.beginPath(); g.arc(x + ox, y + oy, r, 0, Math.PI * 2); g.fill(); } }
    g.strokeStyle = "rgba(90,20,10,0.5)"; g.lineWidth = 3; for (let k = 0; k < 14; k++) { g.beginPath(); let x = R() * w, y = R() * h; g.moveTo(x, y); for (let j = 0; j < 6; j++) { x += (R() - 0.5) * 60; y += (R() - 0.5) * 60; g.lineTo(x, y); } g.stroke(); }
  }),
};

/** malla en franja entre dos perfiles: columnas xs, filas 0..R (de abajo hacia arriba), en z fijo */
function franja(xs, R, z, mat) {
  const n = xs.length, pos = new Float32Array(n * (R + 1) * 3), uv = new Float32Array(n * (R + 1) * 2), idx = [];
  for (let i = 0; i < n - 1; i++) for (let r = 0; r < R; r++) { const a = i * (R + 1) + r, b = (i + 1) * (R + 1) + r; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
  for (let i = 0; i < n; i++) for (let r = 0; r <= R; r++) pos[(i * (R + 1) + r) * 3 + 2] = z;
  const m = new THREE.Mesh(g, mat); m.position.x = XD; m.castShadow = false; m.receiveShadow = true; E.root.add(m); return m;
}

function buildMaqueta() {
  // --- manto: lava que brilla bajo y entre las placas
  const lava = pinta.lava(); lava.repeat.set(1 / 70, 1 / 70);
  W.lava = lava;
  const mTop = [], MX = []; for (let x = -480; x <= 480; x += 5) MX.push(x);
  const mantoTop = (x) => (x < XT ? yO(x) - TH + 1.5 : botC(x) + 1.5);
  const sh = new THREE.Shape(); sh.moveTo(-480, -420); for (const x of MX) sh.lineTo(x, mantoTop(x)); sh.lineTo(480, -420); sh.lineTo(-480, -420);
  const manto = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ map: lava, color: new THREE.Color(1.35, 1.35, 1.35) }));
  manto.position.set(XD, 0, -0.6); manto.castShadow = false; E.root.add(manto);
  const fondoManto = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshBasicMaterial({ map: lava, color: new THREE.Color(1.1, 1.1, 1.1) }));
  fondoManto.rotation.x = -Math.PI / 2; fondoManto.position.set(XD, -150, -1500); E.root.add(fondoManto);
  // --- placa de Nazca: cara del corte (franjas magnéticas que se mueven) y techo hacia atrás (fondo marino)
  const bas = pinta.basalto(); bas.repeat.set(1 / 16, 1); W.bas = bas;
  const OX = []; for (let x = -480; x <= 240; x += 2.5) OX.push(x);
  W.nazca = franja(OX, 1, -0.3, M("#ffffff", bas));
  { const p = W.nazca.geometry.attributes.position.array, uv = W.nazca.geometry.attributes.uv.array;
    OX.forEach((x, i) => { const t = yO(x); p[(i * 2) * 3] = x; p[(i * 2) * 3 + 1] = t - TH; p[(i * 2 + 1) * 3] = x; p[(i * 2 + 1) * 3 + 1] = t;
      uv[(i * 2) * 2] = x; uv[(i * 2) * 2 + 1] = 0; uv[(i * 2 + 1) * 2] = x; uv[(i * 2 + 1) * 2 + 1] = 1; });
    W.nazca.geometry.computeVertexNormals(); }
  const fondo = pinta.fondo(); fondo.repeat.set(1 / 16, 1 / 16); W.fondo = fondo;
  { const xs = OX.filter((x) => x <= XT + 4), g = new THREE.BufferGeometry(), pos = [], uv = [], idx = [];
    xs.forEach((x, i) => { for (const z of [-1400, -0.3]) { pos.push(x, yO(x), z); uv.push(x, z); } if (i < xs.length - 1) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, M("#ffffff", fondo)); m.position.x = XD; E.root.add(m); }
  // --- continente (placa Sudamericana): cara del corte con estratos
  const est = pinta.estratos(); est.repeat.set(1, 1);
  W.CX = []; for (let x = XT; x <= 480; x += 2.5) W.CX.push(x);
  W.CR = 10;
  W.cont = franja(W.CX, W.CR, 0, M("#ffffff", est));
  { const uv = W.cont.geometry.attributes.uv.array, R = W.CR;
    ST.kA = 1; ST.amt = 0;
    W.CX.forEach((x, i) => { const top = yTop(x, 0), b = botC(x); for (let r = 0; r <= R; r++) { const k = (i * (R + 1) + r) * 2; uv[k] = x / 160; uv[k + 1] = 1 - ((top - b) * (1 - r / R)) / 160; } }); }
  // --- superficie: llano, pueblo, precordillera, Andes y volcán (vértices que se recalculan con el doblez y el alzamiento)
  const X0 = XT, X1 = 480, NX = Math.round((X1 - X0) / 2.5), NZ = 210;
  const g = new THREE.PlaneGeometry(X1 - X0, 1400, NX, NZ); g.rotateX(-Math.PI / 2); g.translate((X0 + X1) / 2, 0, -700);
  const p = g.attributes.position, n = p.count;
  W.hLow = new Float32Array(n); W.hMount = new Float32Array(n); W.hBend = new Float32Array(n); W.hX = new Float32Array(n); W.hZ = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = p.getX(i), z = p.getZ(i); W.hX[i] = x; W.hZ[i] = z; W.hLow[i] = low(x); W.hMount[i] = mount(x, z); W.hBend[i] = bendG(x); }
  g.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
  W.suelo = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true }));
  W.suelo.position.x = XD; W.suelo.castShadow = false; W.suelo.receiveShadow = true; E.root.add(W.suelo);
  // --- mar: superficie y cara del corte (agua translúcida)
  W.mar = E.water(480, 1400, XD - 240, 0, -700, "#2a86b4");
  { const sh2 = new THREE.Shape(); sh2.moveTo(-480, 0); sh2.lineTo(0, 0);
    for (let x = 0; x >= XT; x -= 2.5) sh2.lineTo(x, low(x) + 0.3);
    for (let x = XT; x >= -480; x -= 2.5) sh2.lineTo(x, yO(x) + 0.3);
    const agua = new THREE.Mesh(new THREE.ShapeGeometry(sh2), new THREE.MeshStandardMaterial({ color: "#2f8fc8", transparent: true, opacity: 0.72, roughness: 0.3, depthWrite: false }));
    agua.position.set(XD, 0, 0.06); agua.userData.nd = "hide"; agua.castShadow = false; E.root.add(agua);
    const ola = new THREE.Mesh(new THREE.BoxGeometry(480, 0.5, 0.4), new THREE.MeshBasicMaterial({ color: "#e8f6ff" })); ola.position.set(XD - 240, -0.1, 0.25); E.root.add(ola); }
  // --- chimenea de magma y cámara bajo el volcán (en la cara del corte)
  const lavaB = E.brillo("#e8481a", 1.5, true);
  { const sh3 = new THREE.Shape(), yT = low(VX) + mount(VX, 0) - 2; W.chimTop = yT;
    const L = [], Rr = []; for (let y = -112; y <= yT; y += 4) { const w = 2.6 + 0.9 * Math.sin(y / 9), cx = VX - 3 + 5 * Math.sin(y / 17); L.push([cx - w, y]); Rr.push([cx + w, y]); }
    sh3.moveTo(...L[0]); for (const q of L) sh3.lineTo(...q); for (const q of Rr.reverse()) sh3.lineTo(...q);
    W.chim = new THREE.Mesh(new THREE.ShapeGeometry(sh3), lavaB); W.chim.position.set(XD, 0, 0.12); W.chim.castShadow = false; E.root.add(W.chim);
    const cam_ = new THREE.Mesh(new THREE.CircleGeometry(1, 28), lavaB); cam_.scale.set(15, 8, 1); cam_.position.set(XD + VX - 4, -82, 0.13); E.root.add(cam_); W.camMag = cam_;
    const crat = new THREE.Mesh(new THREE.CircleGeometry(4.2, 20), E.brillo("#ffb040", 3, true)); crat.rotation.x = -Math.PI / 2; E.root.add(crat); W.crater = crat;
    W.luzVolcan = E.luz(XD + VX, 90, VZ, "#ff8a3a", 60, 60, { flicker: true, siempre: true }); }
  // --- la cicatriz: línea del contacto entre las placas (brilla roja) y sus puntos de sutura
  { const pts = []; for (let x = XT; x <= 62; x += 2) pts.push(new THREE.Vector3(XD + x, yO(x), 0.3));
    const curve = new THREE.CatmullRomCurve3(pts);
    W.cicMat = new THREE.MeshBasicMaterial({ color: "#ff3a2a" });
    W.cic = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.9, 8, false), W.cicMat); W.cic.userData.nd = "hide"; W.cic.castShadow = false; E.root.add(W.cic);
    W.puntos = []; const blanco = new THREE.MeshBasicMaterial({ color: "#fff4e6" });
    for (let i = 0; i < 12; i++) { const u = (i + 0.5) / 12, q = curve.getPointAt(u), tg = curve.getTangentAt(u);
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.9, 7, 0.6), blanco); b.position.copy(q); b.position.z = 0.6; b.rotation.z = Math.atan2(tg.y, tg.x) + 0.25; b.userData.nd = "hide"; E.root.add(b); W.puntos.push(b); } }
  // --- rótulos en el corte
  const rot = (key, lines, w, h, fg, bg) => cartel(key, w, h, (g2, cw, ch) => {
    if (bg) { g2.fillStyle = bg; g2.beginPath(); g2.roundRect(8, 8, cw - 16, ch - 16, ch * 0.18); g2.fill(); }
    g2.textAlign = "center"; g2.textBaseline = "middle"; g2.fillStyle = fg; g2.strokeStyle = "rgba(0,0,0,0.55)"; g2.lineJoin = "round";
    lines.forEach(([t, k], i) => { const fs = fitText(g2, t, ch * k, cw - 60); g2.lineWidth = fs * 0.12; const y = ch * (lines.length === 1 ? 0.5 : (i + 0.5) / lines.length); g2.strokeText(t, cw / 2, y); g2.fillText(t, cw / 2, y); });
  });
  W.rNazca = rot("nazca", [["PLACA DE", 0.4], ["NAZCA", 0.52]], 34, 15, "#ffffff");
  W.rNazca.position.set(XD - 150, yO(-150) - TH / 2 - 0.3, 0.3);
  W.rSud = rot("sud", [["PLACA", 0.42], ["SUDAMERICANA", 0.42]], 46, 17, "#fff6e4");
  W.rSud.position.set(XD + 105, -52, 0.3);
  W.r7 = rot("7cm", [["7 cm AL AÑO  →", 0.62]], 40, 9, "#ffffff", "rgba(40,20,60,0.78)");
  W.r7.position.set(XD - 112, yO(-112) - TH - 8, 0.4);
  W.rFosa = rot("fosa", [["FOSA", 0.7]], 14, 5, "#e8f6ff");
  W.rFosa.position.set(XD + XT - 14, -26, 0.4);

  // --- pueblo costero sobre la maqueta (sigue el doblez)
  W.mov = []; // objetos que siguen la superficie: [obj, x, z, dy]
  const casa = (x, z, w, d, h, wall, roof, yaw, seed) => { const o = E.house(XD + x, z, w, d, h, wall, roof, yaw, 0, seed); W.mov.push([o, x, z, 0]); return o; };
  const PAL = ["#f2c84b", "#e2574c", "#3d8fd6", "#55b67a", "#f08a3c", "#c76bc0", "#4fc1c9", "#f2efe6", "#ef6f8f", "#e9dcc0"];
  let k = 0;
  for (const x of [9, 17, 31, 39, 50]) for (let z = -9; z > -95; z -= 8.5) {
    if (x < 20 && z > -14) continue;
    const sd = Math.round(x * 3 + z); if (E.hash(sd, 4) < 0.18) continue;
    casa(x + (E.hash(sd, 1) - 0.5) * 1.5, z, 5.5, 4.6, 3 + E.hash(sd, 2) * 1.8, PAL[k++ % PAL.length], ["#b4533a", "#7a4a3a", "#5a6a7a", "#a8442e"][k % 4], (x > 25 ? Math.PI / 2 : -Math.PI / 2), sd);
  }
  // iglesia con torre
  { const gx = 24, gz = -24, gr = new THREE.Group(); gr.position.set(XD + gx, 0, gz);
    const muro = M("#ffffff", E.PAINT.plaster("#f4ecdc"));
    const nave = new THREE.Mesh(E.tboxGeo(6, 5, 11, 2), muro); nave.position.y = 2.5; gr.add(nave);
    const techo = E.gable(6.6, 2.2, 11.6, M("#ffffff", E.PAINT.roof("#9a3a2a"))); techo.position.y = 5; gr.add(techo);
    const torre = new THREE.Mesh(E.tboxGeo(3, 10, 3, 2), muro); torre.position.set(0, 5, 6.2); gr.add(torre);
    const punta = new THREE.Mesh(new THREE.ConeGeometry(2.3, 4, 4), M("#5a6a7a")); punta.position.set(0, 12, 6.2); punta.rotation.y = Math.PI / 4; gr.add(punta);
    const cruz = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.4, 0.2), M("#2a2a2e")); cruz.position.set(0, 14.6, 6.2); gr.add(cruz);
    const vent = E.brillo("#ffcf86", 3, false, "#3a4456"); const v = new THREE.Mesh(new THREE.CircleGeometry(0.7, 16), vent); v.position.set(0, 7.6, 7.72); gr.add(v);
    E.add(gr); W.mov.push([gr, gx, gz, 0]); }
  // calle principal y costanera
  { const asf = M("#5a5a60"); for (const [x, w] of [[24, 4.5], [4, 3]]) { const r = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, 110), asf); r.position.set(XD + x, 0, -55); E.root.add(r); r.receiveShadow = true; W.mov.push([r, x, -55, 0.05]); } }
  // faro rojo y blanco en la punta
  { const fx = 3.2, fz = -16, gr = new THREE.Group(); gr.position.set(XD + fx, 0, fz);
    const fr = E.ctex("faro", 64, 256, (g2, w, h) => { for (let i = 0; i < 6; i++) { g2.fillStyle = i % 2 ? "#d23a2e" : "#f6f2ea"; g2.fillRect(0, i * h / 6, w, h / 6); } }, false);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.3, 8, 14), M("#ffffff", fr)); t.position.y = 4; gr.add(t);
    const bal = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.25, 14), M("#2a2a2e")); bal.position.y = 8.1; gr.add(bal);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.75, 14, 10), E.brillo("#fff0b0", 7, false, "#dfe8ee")); lamp.position.y = 8.9; gr.add(lamp);
    const cup = new THREE.Mesh(new THREE.ConeGeometry(1.1, 1.2, 14), M("#d23a2e")); cup.position.y = 10.1; gr.add(cup);
    E.add(gr); W.mov.push([gr, fx, fz, 0]); W.luzFaro = E.luz(XD + fx, 9, fz + 1, "#fff0b0", 40, 30); }
  // bandera chilena junto a Don Pancho
  W.flag = K.bandera(XD + 19.5, 0, -6.5, 7, 2.2); W.flagY0 = W.flag.position.y; W.astaY0 = W.flag.userData.asta.position.y;
  // suelo con detalle alrededor de Don Pancho (suelos.js): pasto tupido que se mece, rocas con musgo, arbustos y cerco de
  // alambre. Sigue la altura de la maqueta y se esconde mientras se dobla (solo se ve de cerca en los planos 1, 3 y 14).
  W.pastoG = S.girado(XD, 0, 0, () => {
    S.pasto(13.4, -7.1, 15.6, 13.6, { foco: [14, -3, 8], color: "#6a9e44", seed: 3, alto: 0.12, densidad: 30 });
    S.pasto(33.4, -7.1, 13.6, 13.6, { foco: [30, -3, 6], color: "#6a9e44", seed: 4, densidad: 16, alto: 0.12 });
    S.rocas([[10.4, -1.5, 0.3], [11.0, -1.1, 0.18], [18.4, -3.6, 0.35]], 6, true);
    S.arbusto(7.6, -5.5, 0.8, 3); S.arbusto(20.2, -10.5, 0.7, 5, { flores: false });
    S.cerco(5.8, -13.4, 21, -13.4, { tipo: "alambre" });
  }, LAND + 0.02);
  // árboles del pueblo y bosque de la precordillera
  W.arb = [];
  for (let i = 0; i < 26; i++) { const x = 6 + E.hash(i, 3) * 52, z = -12 - E.hash(i, 4) * 90; if (Math.abs(x - 24) < 3.5 || Math.abs(x - 4) < 2.5) continue; W.arb.push([E.tree(XD + x, z, 0.8 + E.hash(i, 5) * 0.4, "redondo", i, 0), x, z]); }
  for (let i = 0; i < 90; i++) { const x = 60 + E.hash(i, 13) * 60, z = -6 - E.hash(i, 14) * 260; W.arb.push([E.tree(XD + x, z, 1.6 + E.hash(i, 15) * 1.2, i % 3 ? "pino" : "redondo", 100 + i, 0), x, z]); }
  // bote de pescadores
  { const gr = new THREE.Group(); const casco = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.0, 6), M("#ffffff", E.PAINT.planks("#2f6fb0"))); casco.position.y = 0.3; gr.add(casco);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.3, 1.8), M("#f2efe6")); cab.position.set(0, 1.4, 0.8); gr.add(cab);
    const palo = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 4), M("#5a3a22")); palo.position.set(0, 2.6, -1.2); gr.add(palo);
    E.add(gr); W.bote = gr; }
  for (let i = 0; i < 6; i++) E.cloud(XD - 300 + i * 150, 160 + E.hash(i, 2) * 60, -700 - E.hash(i, 3) * 300, 90, i).traverse((o) => { o.castShadow = false; });
}

let lastST = "";
/** aplica el estado de la maqueta (doblez amt, alzamiento de los Andes kA) a todas las mallas que dependen de él */
function setMaqueta(amt, kA) {
  const key = amt.toFixed(4) + "|" + kA.toFixed(4); if (key === lastST) return; lastST = key;
  ST.amt = amt; ST.kA = kA;
  const g = W.suelo.geometry, p = g.attributes.position.array, c = g.attributes.color.array, col = new THREE.Color();
  for (let i = 0; i < W.hX.length; i++) {
    const x = W.hX[i], z = W.hZ[i], m = W.hMount[i] * kA, y = W.hLow[i] + m + amt * 11 * W.hBend[i];
    p[i * 3 + 1] = y;
    const nz = vn(x / 7 + 3, z / 7);
    if (x < 0) col.set(x > -4 ? "#e0cf98" : "#c9b27e");
    else if (x < 5) col.set("#e3d29c");
    else if (m < 1.2) col.set(nz < 0.5 ? "#7aa552" : "#6f9a4a");
    else { const d = Math.hypot(x - VX, z - VZ), hh = m / Math.max(0.05, kA);
      if (d < 9) col.set("#3a2e2c"); else if (hh > 62 + 8 * nz) col.set("#f4f6fa"); else if (hh > 54) col.set("#c9cbd6");
      else if (hh > 24) col.set(nz < 0.5 ? "#857a84" : "#776c78"); else col.set(nz < 0.5 ? "#8c8a52" : "#7a8a48"); }
    c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b;
  }
  g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true;
  // cara del corte del continente
  const cp = W.cont.geometry.attributes.position.array, R = W.CR;
  W.CX.forEach((x, i) => { const top = yTop(x, 0), b = botC(x) + disp(x); for (let r = 0; r <= R; r++) { const k = (i * (R + 1) + r) * 3; cp[k] = x; cp[k + 1] = b + (top - b) * (r / R); } });
  W.cont.geometry.attributes.position.needsUpdate = true; W.cont.geometry.computeVertexNormals();
  // objetos sobre la superficie
  for (const [o, x, z, dy] of W.mov) o.position.y = yTop(x, z) + dy;
  for (const [o, x, z] of W.arb) o.position.y = yTop(x, z) - 0.2;
  W.pastoG.position.y = yTop(14, -3) + 0.02; W.pastoG.visible = amt < 0.02;
  const dF = disp(19.5); W.flag.position.y = W.flagY0 + dF; W.flag.userData.asta.position.y = W.astaY0 + dF;
  // volcán y su chimenea crecen con los Andes
  const vt = low(VX) + kA * mount(VX, VZ); W.crater.position.set(XD + VX, vt - 6.5 * kA + 0.3, VZ); W.crater.scale.setScalar(Math.max(0.05, kA));
  W.luzVolcan.position.set(XD + VX, vt + 4, VZ + 4);
  const ct = low(VX) + kA * mount(VX, 0) - 2, sc = (ct + 112) / (W.chimTop + 112); W.chim.scale.y = sc; W.chim.position.y = -112 * (1 - sc);
}

// ================================================================= CIUDAD (Concepción, de noche en 2010)
function buildCiudad() {
  E.tbox(3000, 0.2, 3000, M("#ffffff", E.PAINT.dirt("#8f8a7e")), 0, -0.16, -600, 0, 40);
  K.calle(0, -60, 420, 10, 3.2);
  // tramo cercano con más detalle (suelos.js): asfalto con grietas, parches, alcantarilla y charcos; veredas de baldosas con solera
  S.girado(0, -10, Math.PI / 2, () => { S.asfalto(0, 0, 100, 10, { seed: 6 }); S.charco(-12, 2.6, 1.0, 2); S.charco(16, -2.4, 0.8, 5); S.charco(-30, -1.6, 0.9, 7); }, 0.014);
  S.girado(-6.6, -10, Math.PI / 2, () => S.vereda(0, 0, 100, 3.2, { y: 0.19, seed: 7 }));
  S.girado(6.6, -10, -Math.PI / 2, () => S.vereda(0, 0, 100, 3.2, { y: 0.19, seed: 8 }));
  const EC = ["#d8cbb0", "#b9b2a7", "#c9b79c", "#e3d6bd", "#a8b3bd", "#cdb89a", "#f0e4cc", "#c7a98a", "#9fb0a2"];
  for (let i = 0; i < 22; i++) {
    const z = 36 - i * 11;
    K.edificio(-14.2, z, 12, 10.5, 9 + Math.floor(E.hash(i, 3) * 5) * 3, EC[i % 9], { frente: "+x", seed: i });
    K.edificio(14.2, z, 12, 10.5, 9 + Math.floor(E.hash(i, 7) * 6) * 3, EC[(i + 4) % 9], { frente: "-x", seed: 30 + i });
  }
  for (let gx = -5; gx <= 5; gx++) for (let gz = 0; gz < 5; gz++) { if (Math.abs(gx) < 2) continue; K.edificio(gx * 22, -60 - gz * 34 + E.hash(gx, gz) * 10, 16, 16, 15 + Math.floor(E.hash(gx + 9, gz) * 7) * 5, EC[(gx + gz + 20) % 9]); }
  // cerros verdes al fondo
  for (const [x, z, r, h] of [[-120, -520, 170, 80], [90, -600, 210, 110], [260, -480, 160, 70], [-300, -640, 220, 120]]) {
    E.hill(x, z, r, h, M("#ffffff", E.PAINT.grass("#5f8a3c")));
    for (let i = 0; i < 18; i++) { const a = E.hash(i, x) * 6.28, rr = E.hash(i, z) * r * 0.7; E.tree(x + Math.cos(a) * rr, z + Math.sin(a) * rr * 0.6, 3.2, i % 2 ? "pino" : "redondo", i + x, h * Math.sqrt(Math.max(0, 1 - (rr / r) ** 2)) - 2); }
  }
  K.postes(7.4, -200, 60, 14, 8);
  for (const z of [18, -10, -38]) K.farol(-7.4, z, 4.4, 2);
  for (let i = 0; i < 7; i++) { const z = 30 - i * 9 + 4.5; if (Math.abs(z - 8) < 6) continue; E.tree(-7.6, z, 0.9, "redondo", 300 + i, 0.18); }
  for (let i = 0; i < 3; i++) K.mobiliario(-7.2, 25 - i * 22, Math.PI / 2, 60 + i);
  K.pare(6.4, 26, -Math.PI / 2);
  W.kiosco = K.kiosco(7.0, 40, -Math.PI / 2, "#2f7f5f", "DIARIOS");
  // pórtico con el letrero verde "CONCEPCIÓN"
  { const gris = M("#8a9096"), gr = new THREE.Group(); gr.position.set(0, 0, -30);
    for (const sx of [-6.4, 6.4]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 7.6, 10), gris); p.position.set(sx, 3.8, 0); gr.add(p); }
    const vig = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.35, 0.35), gris); vig.position.y = 7.4; gr.add(vig);
    const tex = E.ctex("letreroConce", 1024, 256, (g, w, h) => { g.fillStyle = "#1f7a4a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#f4f4ee"; g.lineWidth = 12; g.strokeRect(14, 14, w - 28, h - 28);
      g.fillStyle = "#f4f4ee"; g.textAlign = "center"; g.textBaseline = "middle"; fitText(g, "CONCEPCIÓN", 128, w - 120); g.fillText("CONCEPCIÓN", w / 2, h * 0.43);
      g.font = "bold 46px DejaVu Sans, sans-serif"; g.fillText("REGIÓN DEL BIOBÍO", w / 2, h * 0.8); }, false);
    const b = new THREE.Mesh(new THREE.BoxGeometry(9, 2.25, 0.2), [gris, gris, gris, gris, M("#ffffff", tex), gris]); b.position.y = 8.6; gr.add(b);
    E.add(gr); }
  // reloj de calle (marca las 3:34) con su letrero de fecha
  { const gr = new THREE.Group(); gr.position.set(-6.0, 0.18, -8); const neg = M("#1b1d21", null, { roughness: 0.5, metalness: 0.3 });
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 4.0, 10), neg); p.position.y = 2.0; gr.add(p);
    const caja = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.3, 28), neg); caja.rotation.x = Math.PI / 2; caja.position.y = 4.55; gr.add(caja);
    const cara = E.ctex("reloj", 256, 256, (g, w, h) => { g.fillStyle = "#fbf6e8"; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.fillStyle = "#1b1d21"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 30px DejaVu Serif, serif";
      for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; g.fillText(String(i), 128 + Math.sin(a) * 98, 128 - Math.cos(a) * 98); } }, false);
    W.relojMat = new THREE.MeshBasicMaterial({ map: cara, color: new THREE.Color(1.05, 1.02, 0.92) });
    const cf = new THREE.Mesh(new THREE.CircleGeometry(0.64, 28), W.relojMat); cf.position.set(0, 4.55, 0.16); cf.userData.nd = "hide"; gr.add(cf);
    const aguja = (len, w, a) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, len, 0.03), M("#1b1d21")); m.geometry.translate(0, len / 2, 0); m.position.set(0, 4.55, 0.19); m.rotation.z = -a; gr.add(m); return m; };
    aguja(0.36, 0.07, (3 + 34 / 60) / 12 * Math.PI * 2); aguja(0.54, 0.05, 34 / 60 * Math.PI * 2); W.segundero = aguja(0.56, 0.02, 0);
    const ft = E.ctex("fecha27f", 512, 160, (g, w, h) => { g.fillStyle = "#c0392b"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; fitText(g, "27 FEB 2010", 92, w - 40); g.fillText("27 FEB 2010", w / 2, h / 2 + 4); }, false);
    const fe = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.47, 0.06), [neg, neg, neg, neg, new THREE.MeshBasicMaterial({ map: ft }), neg]); fe.position.set(0, 3.5, 0.15); fe.children; gr.add(fe);
    E.add(gr); W.reloj = gr; }
  // pantalla gigante con el contador de sismos (se redibuja cada cuadro en el plano 4)
  { const cv = document.createElement("canvas"); cv.width = 768; cv.height = 432; W.pcv = cv; W.ptex = new THREE.CanvasTexture(cv); W.ptex.colorSpace = THREE.SRGBColorSpace;
    const gr = new THREE.Group(); gr.position.set(0, 0, -96);
    const neg = M("#26282c");
    const marco = new THREE.Mesh(new THREE.BoxGeometry(17.2, 10, 0.6), neg); marco.position.y = 17.5; gr.add(marco);
    W.pMat = new THREE.MeshBasicMaterial({ map: W.ptex, color: new THREE.Color(1.25, 1.25, 1.25) });
    const pan = new THREE.Mesh(new THREE.PlaneGeometry(16.2, 9.1), W.pMat); pan.position.set(0, 17.5, 0.32); pan.userData.nd = "hide"; gr.add(pan);
    for (const sx of [-5, 5]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.6, 12.5, 0.6), neg); p.position.set(sx, 6.25, -0.5); gr.add(p); }
    E.add(gr); }
  // la once en la vereda: mesa con mantel, tazas, tetera, marraquetas y palta, ampolleta colgando
  { const gr = new THREE.Group(); gr.position.set(-6.2, 0.18, 8); W.mesa = gr;
    const mantel = E.ctex("mantel", 128, 128, (g, w, h) => { g.fillStyle = "#f6f2ea"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(200,40,40,0.75)"; for (let i = 0; i < 8; i += 2) { g.fillRect(i * 16, 0, 16, h); g.fillRect(0, i * 16, w, 16); } }, true);
    const mm = M("#ffffff", mantel); const top = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.06, 2.7), mm); top.position.y = 0.76; gr.add(top);
    const fald = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.3, 2.72), mm); fald.position.y = 0.6; gr.add(fald);
    for (const [sx, sz] of [[-0.45, -1.2], [0.45, -1.2], [-0.45, 1.2], [0.45, 1.2]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5), M("#5a3a22")); l.position.set(sx, 0.25, sz); gr.add(l); }
    const loza = M("#fbfbf6"); W.tazas = [];
    for (const z of [-0.95, 0.05, 1.05]) { const t = new THREE.Group(); const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.015, 18), loza); t.add(pl);
      const ta = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.09, 16), loza); ta.position.y = 0.05; t.add(ta);
      const te = new THREE.Mesh(new THREE.CircleGeometry(0.052, 16), M("#9a5a24")); te.rotation.x = -Math.PI / 2; te.position.y = 0.092; t.add(te);
      t.position.set(0.32, 0.8, z); gr.add(t); W.tazas.push([t, 0.32, z]); }
    const tet = new THREE.Group(); const cu = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), M("#e7e0cf")); cu.scale.y = 0.85; cu.position.y = 0.12; tet.add(cu);
    const pic = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.03, 0.16), M("#e7e0cf")); pic.rotation.z = 1.0; pic.position.set(0.15, 0.15, 0); tet.add(pic);
    const tap = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), M("#c0392b")); tap.position.y = 0.24; tet.add(tap); tet.position.set(-0.05, 0.79, -0.45); gr.add(tet); W.tetera = tet;
    const pan = new THREE.Group(); const can = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.08, 16), M("#ffffff", E.PAINT.planks("#b98a4a"))); can.position.y = 0.04; pan.add(can);
    for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), M("#d9a25a")); b.scale.set(1.4, 0.8, 1); b.position.set(-0.07 + (i % 2) * 0.12, 0.1, -0.05 + Math.floor(i / 2) * 0.09); pan.add(b); }
    pan.position.set(-0.05, 0.79, 0.55); gr.add(pan); W.pan = pan;
    const pal = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), M("#7aa83a")); pal.scale.y = 0.5; pal.position.set(0.1, 0.81, -0.05); gr.add(pal);
    for (const z of [-1.1, 0, 1.1]) { const sil = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.5), M("#ffffff", E.PAINT.planks("#8a5a32"))); sil.position.set(-0.8, 0.48, z); gr.add(sil);
      const res = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.6, 0.5), M("#ffffff", E.PAINT.planks("#8a5a32"))); res.position.set(-1.05, 0.8, z); gr.add(res); }
    // ampolleta colgando de un cable
    const amp = new THREE.Group(); const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.0), M("#1b1d21")); cable.position.y = -0.5; amp.add(cable);
    const bulbo = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), E.brillo("#ffd08a", 3.2, true)); bulbo.position.y = -1.05; amp.add(bulbo);
    const pant = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.14, 16, 1, true), M("#2f6f5a", null, { side: THREE.DoubleSide })); pant.position.y = -0.97; amp.add(pant);
    amp.position.set(0, 2.6, 0); gr.add(amp); W.amp = amp;
    E.add(gr); W.luzMesa = E.luz(-6.2, 1.6, 8, "#ffc27a", 14, 6, { siempre: true }); }
  W.autos = K.autos(6, "auto"); W.coles = K.autos(3, "colectivo"); W.micros = K.autos(2, "micro");
}

export function build() {
  buildMaqueta();
  buildCiudad();
  W.regla = regla();
  setMaqueta(0, 1);
}

// ================================================================= efectos 2D
const puff = (x, y, z, t, w = 1.4) => ({ key: "puff" + Math.round(t * 20), cw: 300, ch: 260, fx: (p) => fxPuff(p, t), x, y, z, w, h: w * 0.87, soft: true, center: true });
const burst = (x, y, z, t, w = 2.6, col = "#fff3b0") => ({ key: "burst" + col + Math.round(t * 24), cw: 500, ch: 500, fx: (p) => fxBurst(p, t, col), x, y, z, w, h: w, center: true, lit: false });
const creak = (x, y, z, t, w = 1.2) => ({ key: "creak" + Math.round(t * 20), cw: 300, ch: 300, fx: (p) => fxCreak(p, t), x, y, z, w, h: w, center: true });
const ring = (x, y, z, t, w) => ({ key: "ring" + Math.round(t * 30), cw: 600, ch: 600, fx: (p) => fxRing(p, t), x, y, z, w, h: w, center: true, lit: false });
/** mano con uñas que crecen y comparación de barras: uñas (~4 cm/año) contra Nazca (7 cm/año) */
const manoUnas = (x, y, z, w, kU, kB) => ({
  key: "mano" + Math.round(kU * 10) + "_" + Math.round(kB * 16), cw: 600, ch: 760, x, y, z, w, h: w * 760 / 600, center: true,
  fx: (p) => {
    const g = p.g;
    p.poly([[18, 18], [582, 18], [582, 742], [18, 742]].map(([a, b]) => [a, b]), "#fffaf0", 8);
    // mano abierta
    const piel = "#f6d2b0";
    p.ell(300, 330, 120, 112, piel, 8);
    const ded = [[200, 250, -18], [262, 218, -6], [330, 214, 6], [392, 240, 16]];
    for (const [dx, dy, a] of ded) { const r = (a * Math.PI) / 180, L = 120;
      const tip = [dx + Math.sin(r) * L, dy - Math.cos(r) * L];
      p.stroke([[dx, dy + 40], tip], 58, "#241726"); p.stroke([[dx, dy + 40], tip], 44, piel);
      const nl = 18 + 26 * kU; p.ell(tip[0] + Math.sin(r) * (nl * 0.35), tip[1] - Math.cos(r) * (nl * 0.35), 17, nl * 0.62, "#ffe9ec", 5, 0, 360, a); }
    p.stroke([[190, 360], [120, 300]], 58, "#241726"); p.stroke([[190, 360], [120, 300]], 44, piel);
    p.ell(300, 452, 92, 40, piel, 0);
    // barras
    g.textAlign = "left"; g.textBaseline = "middle"; g.fillStyle = "#241726";
    g.font = "bold 40px DejaVu Sans, sans-serif"; g.fillText("UÑAS", 40, 560); g.fillText("NAZCA", 40, 660);
    p.poly([[200, 532], [200 + 190 * Math.min(1, kB * 2), 532], [200 + 190 * Math.min(1, kB * 2), 588], [200, 588]], "#f08a9a", 6);
    p.poly([[200, 632], [200 + 340 * kB, 632], [200 + 340 * kB, 688], [200, 688]], "#3d6fd6", 6);
    g.fillStyle = "#241726"; g.font = "bold 32px DejaVu Sans, sans-serif"; g.textAlign = "right";
    if (kB > 0.5) g.fillText("~4 cm", 568, 560);
    if (kB > 0.95) g.fillText("7 cm", 568, 718);
  },
});
/** hoja de calendario con el año que avanza */
const anio = (x, y, z, w, yr) => ({
  key: "anio" + yr, cw: 420, ch: 460, x, y, z, w, h: w * 460 / 420, center: true, lit: false,
  fx: (p) => { const g = p.g; p.poly([[20, 60], [400, 60], [400, 440], [20, 440]], "#fbf6e8", 8); p.poly([[20, 60], [400, 60], [400, 150], [20, 150]], "#c0392b", 8);
    for (const xx of [110, 310]) { p.ell(xx, 60, 16, 30, "#8a8f96", 6); }
    g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 50px DejaVu Sans, sans-serif"; g.fillText("AÑO", 210, 108);
    g.fillStyle = "#241726"; fitText(g, String(yr), 150, 340); g.fillText(String(yr), 210, 300); },
});
/** flecha de desplazamiento: "3 METROS" hacia la izquierda */
const flecha = (x, y, z, w, k) => ({
  key: "flecha" + Math.round(k * 12), cw: 700, ch: 300, x, y, z, w, h: w * 300 / 700, center: true, lit: false,
  fx: (p) => { const g = p.g, L = 60 + 560 * k;
    p.poly([[640, 120], [640 - L + 90, 120], [640 - L + 90, 70], [640 - L, 160], [640 - L + 90, 250], [640 - L + 90, 200], [640, 200]], "#ffd23a", 10);
    if (k > 0.8) { g.fillStyle = "#ffffff"; g.strokeStyle = "#241726"; g.lineWidth = 14; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 92px DejaVu Sans, sans-serif"; g.strokeText("3 METROS", 360, 62); g.fillText("3 METROS", 360, 62); } },
});
/** "x20" que salta */
const veinte = (x, y, z, w, t) => ({
  key: "x20" + Math.round(t * 10), cw: 400, ch: 300, x, y, z, w, h: w * 0.75, center: true, lit: false,
  fx: (p) => { const g = p.g; fxBurst(p, Math.min(0.99, t * 0.8), "#ffd23a", 12, 60, 190); g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 150px DejaVu Sans, sans-serif"; g.lineWidth = 20; g.strokeStyle = "#241726"; g.strokeText("x20", 200, 160); g.fillStyle = "#ffffff"; g.fillText("x20", 200, 160); },
});
/** regla de madera que se dobla con la costa (cartas no se doblan: es una malla) */
function regla() {
  const tex = E.ctex("regla", 1024, 96, (g, w, h) => { g.fillStyle = "#e8c47a"; g.fillRect(0, 0, w, h); g.fillStyle = "#3a2614"; g.textAlign = "center"; g.font = "bold 22px DejaVu Sans, sans-serif";
    for (let i = 0; i <= 100; i++) { const x = 12 + i * (w - 24) / 100, L = i % 10 ? (i % 5 ? 16 : 26) : 38; g.fillRect(x - 1.5, 0, 3, L); if (i % 10 === 0) g.fillText(String(i / 10 * 3), x, 62); }
    g.strokeStyle = "#8a6230"; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); }, false);
  const geo = new THREE.BoxGeometry(56, 4.2, 0.8, 40, 1, 1); const base = geo.attributes.position.array.slice();
  const m = new THREE.Mesh(geo, [M("#c9a05a"), M("#c9a05a"), M("#c9a05a"), M("#c9a05a"), M("#ffffff", tex), M("#c9a05a")]);
  m.position.set(XD - 4, 0, 14); E.add(m); m.visible = false; m.userData.base = base; return m;
}

// ---------------------------------------------------------------- personajes
const A = (f, P, outfit, seed, opts = {}, extra = {}) => {
  const id = E.idle(f, seed);
  return { x: P[0], y: P[1], z: P[2], outfit, seed, s: 0.85, bob: id.bob, ...extra,
    opts: { mode: "stand", expr: "neutral", blink: E.blinkAt(f, seed), tilt: id.tilt, headTilt: id.head, ...opts } };
};
const laughTilt = (f) => 5 * Math.sin(f / 2.2);
const TURISTA = { jacket: "#f2c84b", pattern: "puntos", patCol: "#e2574c", hat: "cap", cap: "#3d8fd6", shoes: "#2a2a2e" };
const SENORA = { jacket: "#8c3b4a", pattern: "cuadros", patCol: "#6e2b38", hat: "hair", hair: "#9a9aa2", hairStyle: "lado", shoes: "#3a2a1e" };
const VECINO = { jacket: "#3f6fb5", pattern: "rayasH", patCol: "#2e4f86", hat: "hair", hair: "#2a1d16", hairStyle: "chasquilla" };
const CYC = ["manana", "mediodia", "tarde", "atardecer", "noche", "manana", "mediodia", "tarde", "atardecer", "noche"];
const DP = [14, 0, -2.5]; // Don Pancho en la maqueta (x local)
const dpPos = () => [XD + DP[0], yTop(DP[0], DP[2]), DP[2]];
const P_ = (x, y, z) => [XD + x, y, z];

/** desplazamiento de las franjas de la placa (m): avanza, se traba en "traba" (441) y salta de golpe en "suelta" (553) */
const shiftAt = (f) => f < 441 ? f * 0.12 : f < 553 ? 441 * 0.12 + 0.6 * E.smooth(E.prog(f, 441, 448)) : 441 * 0.12 + 0.6 + 9 * E.easeOut(E.prog(f, 553, 561)) + Math.max(0, f - 561) * 0.12;

// ================================================================= cuadro
export function frame(f) {
  const sh = shotAt(f), id = sh.id;
  const actors = [], fx = [];
  let cam, light = "tarde", dof = { cInf: 0 }, flash = 0, shadow = [0, 0, 0, 20], bloom;
  // estado de la maqueta
  let amt = 0, kA = 1;
  if (id === 6) amt = 0.15 * E.smooth(E.prog(f, 441, 457));
  else if (id === 7) amt = 0.15 + 0.85 * E.smooth(E.prog(f, 462, 535));
  else if (id === 8) amt = f < 553 ? 1 + 0.015 * Math.sin(f * 1.7) : 1 - E.spring((f - 553) / 22, 3);
  if (id === 11) kA = 0.06 + 0.94 * E.back(E.prog(f, 688, 724), 1.1);
  setMaqueta(amt, kA);
  // vida permanente
  W.mar.userData.flow(f, 0.0012, 0.003); W.flag.userData.flap(f);
  const sft = shiftAt(f); W.bas.offset.x = -sft / 16; W.fondo.offset.x = -sft / 16; W.lava.offset.set(f * 0.0006, f * 0.0004);
  W.bote.position.set(XD - 26, 0.15 + 0.12 * Math.sin(f / 13), -22); W.bote.rotation.set(0.04 * Math.sin(f / 17), 0.4, 0.05 * Math.sin(f / 11));
  W.segundero.rotation.z = -Math.floor(f / 30) * Math.PI / 30;
  W.regla.visible = false; W.puntos.forEach((b) => (b.visible = false));
  W.r7.visible = id === 2 ? f >= 157 : id === 6 || id === 7 || id === 8;
  W.rSud.visible = id !== 11 && id !== 12;
  // brillo de la cicatriz: tenue, roja en la traba, intensa en "cicatriz"
  const glowC = id === 13 ? 2.4 + 0.6 * Math.sin(f / 3) : id === 6 && f >= 441 ? 1.6 + 0.8 * Math.sin(f / 2) : id === 7 || id === 8 ? 1.4 + 0.5 * Math.sin(f / 2.5) : 0.55;
  W.cicMat.color.setRGB(1.0 * glowC, 0.22 * glowC, 0.14 * glowC);
  // ciudad: autos (time-lapse rápido en el plano 4; detenidos de noche en 2010)
  const lane = (off, dir, v) => (dir > 0 ? -220 + ((off + f * v) % 300) : 80 - ((off + f * v) % 300));
  const vel = id === 4 ? 1.6 : 0, PC = ["#c9c9cf", "#1f3f6f", "#8a1c22", "#f2f2f0", "#2c2c30", "#5a6b3c"];
  const jig = id === 10 && f >= 612 && f < 650 ? 1 : 0;
  for (let i = 0; i < 6; i++) { const park = id !== 4; const x = park ? (i % 2 ? 3.6 : -3.6) : (i % 2 ? 2.5 : -2.5), z = park ? 30 - i * 17 : lane(i * 50, i % 2 ? 1 : -1, vel);
    W.autos.set(i, x, 0.02 + jig * 0.08 * Math.abs(E.noise1(f * 1.3, i)), z, (i % 2 ? 0 : Math.PI), PC[i]); }
  for (let i = 0; i < 3; i++) W.coles.set(i, i % 2 ? 2.5 : -2.5, 0, id === 4 ? lane(25 + i * 90, i % 2 ? 1 : -1, vel * 1.1) : -300, i % 2 ? 0 : Math.PI, "#16161a");
  for (let i = 0; i < 2; i++) W.micros.set(i, i % 2 ? 2.5 : -2.5, 0, id === 4 ? lane(70 + i * 140, i % 2 ? 1 : -1, vel * 0.9) : -300, i % 2 ? 0 : Math.PI, i % 2 ? "#d8303a" : "#f2f2f0");

  if (id === 1 || id === 14) {
    // Don Pancho sobre la maqueta: "Debajo de tus pies..." / remate y bucle
    const P = dpPos(), [px, py, pz] = P;
    if (id === 1) {
      const tremor = f < 16 ? 1 - f / 16 : 0;
      actors.push(A(f, P, E.DON_PANCHO, 4, {
        expr: f < 14 ? "shock" : f < 50 ? "grin" : "smile", look: f < 40 ? 0 : -0.5, facing: f < 40 ? 0 : -0.35,
        ...(f >= 6 && f < 34 ? { wave: 0.55 + 0.4 * Math.sin(f / 3) } : {}), headTilt: E.idle(f, 4).head + 3 * tremor * Math.sin(f * 1.7) }, { bob: E.idle(f, 4).bob + 0.02 * tremor * Math.abs(Math.sin(f * 1.9)) }));
      if (f < 16) fx.push(puff(px + 0.2, py + 0.1, pz + 0.4, f / 16, 1.0));
      cam = E.camFromKeys([
        { f: 0, pos: [px + 0.35, py + 1.32, pz + 5.2], look: [px + 0.3, py + 0.72, pz], fov: 42 },
        { f: 18, pos: [px + 0.4, py + 1.15, pz + 5.0], look: [px + 0.3, py + 0.6, pz], fov: 42, ease: "lin" },
        { f: 46, pos: [px - 6, py - 26, pz + 150], look: [px - 40, py - 50, pz - 4], fov: 46, ease: "glide", via: [[px + 0.8, py + 0.2, pz + 14], [px - 2, py - 12, pz + 70]] },
        { f: 100, pos: [XD + 30, -36, 360], look: [XD - 18, -70, -10], fov: 46, ease: "glide" },
      ], f, { kicks: [{ f: 84, amp: 0.8 }] });
      cam = shake(cam, f < 16 ? 0.05 * (1 - f / 16) : 0, f);
      dof = { at: [px, py + 1.2, pz], cInf: f < 20 ? 6 : 0 };
      light = "tarde"; shadow = f < 30 ? [px, py, pz, 14] : [XD, -40, -20, 260];
    } else {
      const tremor = f >= 818 ? E.prog(f, 818, 828) : 0;
      actors.push(A(f, P, E.DON_PANCHO, 4, {
        expr: f < 812 ? "smile" : f < 820 ? "grin" : "shock", look: f < 816 ? 0.4 : 0, facing: f < 816 ? 0.3 : 0,
        headTilt: E.idle(f, 4).head + 3 * tremor * Math.sin(f * 1.7) }, { bob: E.idle(f, 4).bob + 0.02 * tremor * Math.abs(Math.sin(f * 1.9)) }));
      if (f >= 820) fx.push(puff(px + 0.2, py + 0.1, pz + 0.4, Math.min(0.99, (f - 820) / 16), 1.0));
      cam = E.camFromKeys([
        { f: 800, pos: [px + 5, py + 6, pz + 16], look: [px + 0.5, py + 1.0, pz], fov: 44 },
        { f: 822, pos: [px + 0.35, py + 1.36, pz + 5.4], look: [px + 0.3, py + 0.74, pz], fov: 42, ease: "out" },
        { f: 835, pos: [px + 0.35, py + 1.32, pz + 5.2], look: [px + 0.3, py + 0.72, pz], fov: 42, ease: "lin" },
      ], f);
      cam = shake(cam, 0.05 * tremor, f);
      flash = f < 804 ? 0.5 * (1 - (f - 800) / 4) : 0;
      dof = { at: [px, py + 1.2, pz], cInf: E.lerp(2, 6, E.prog(f, 805, 825)) };
      light = "tarde"; shadow = [px, py, pz, 14];
    }
  } else if (id === 2) {
    // la placa de Nazca avanza hacia el continente
    W.r7.scale.setScalar(Math.max(0.01, E.back(E.prog(f, 157, 168), 2.2)) * 0.8);
    cam = E.camFromKeys([
      { f: 100, pos: P_(-196, -8, 100), look: P_(-168, -40, 0), fov: 44 },
      { f: 140, pos: P_(-156, -14, 96), look: P_(-146, -42, 0), fov: 44, ease: "glide" },
      { f: 200, pos: P_(-100, -14, 100), look: P_(-88, -44, 0), fov: 44, ease: "glide" },
    ], f, { kicks: [{ f: 121, amp: 0.7 }, { f: 159, amp: 0.8 }] });
    W.r7.position.x = cam.look[0] - 2;
    flash = f < 104 ? 0.5 * (1 - (f - 100) / 4) : 0;
    if (f >= 118 && f < 134) fx.push(burst(XD - 150, yO(-150) - 9, 4, (f - 118) / 16, 30, "#ffffff"));
    light = "tarde"; shadow = [XD - 120, -40, 0, 120];
  } else if (id === 3) {
    // comparación con las uñas
    const P = dpPos(), [px, py, pz] = P;
    actors.push(A(f, P, E.DON_PANCHO, 4, { expr: f < 236 ? "smile" : f < 252 ? "nervous" : "shock", look: 0.8, facing: 0.5, ...(f < 236 ? { wave: 0.4 + 0.2 * Math.sin(f / 6) } : {}) }));
    const kU = E.smooth(E.prog(f, 232, 256)), kB = E.smooth(E.prog(f, 214, 250));
    const pop = E.back(E.prog(f, 200, 210), 2);
    fx.push(manoUnas(px + 1.55, py + 1.75, pz + 0.6, 1.25 * Math.max(0.02, pop), kU, kB));
    if (f >= 252 && f < 266) fx.push(burst(px + 1.55, py + 2.2, pz + 0.7, (f - 252) / 14, 1.6, "#ffffff"));
    cam = E.camFromKeys([
      { f: 200, pos: [px + 1.1, py + 1.45, pz + 6.8], look: [px + 0.8, py + 1.1, pz], fov: 42 },
      { f: 268, pos: [px + 1.0, py + 1.42, pz + 6.1], look: [px + 0.78, py + 1.1, pz], fov: 42, ease: "lin" },
    ], f, { kicks: [{ f: 252, amp: 0.9 }] });
    flash = f < 204 ? 0.5 * (1 - (f - 200) / 4) : 0;
    dof = { at: [px + 0.8, py + 1.4, pz + 0.3], cInf: 7 }; light = "tarde"; shadow = [px, py, pz, 12];
  } else if (id === 4) {
    // Concepción en time-lapse: un día entero, temblor tras temblor, el contador llega a 20
    const u = E.prog(f, 268, 350) * 4, k = Math.min(3, Math.floor(u)); light = [CYC[k], CYC[k + 1], E.smooth(u - k)];
    const SAC = [284, 299, 316, 331, 344], amp = SAC.reduce((a, s0) => a + (f >= s0 && f < s0 + 9 ? (s0 === 316 ? 0.5 : 0.28) * (1 - (f - s0) / 9) : 0), 0);
    const n = f < 316 ? Math.max(1, Math.min(19, Math.floor(1 + 18 * E.prog(f, 272, 314)))) : 20;
    // pantalla: contador y sismograma
    const g = W.pcv.getContext("2d"), w = W.pcv.width, h = W.pcv.height;
    g.fillStyle = "#0c1622"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(90,140,180,0.25)"; g.lineWidth = 2; for (let x = 0; x < w; x += 48) { g.beginPath(); g.moveTo(x, 150); g.lineTo(x, h); g.stroke(); }
    g.fillStyle = "#ffffff"; g.font = "bold 58px DejaVu Sans, sans-serif"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText("SISMOS HOY", 30, 72);
    g.fillStyle = n >= 20 ? "#ffd23a" : "#ff5a4a"; g.font = "bold 120px DejaVu Sans, sans-serif"; g.textAlign = "right"; g.fillText(String(n), w - 30, 78);
    g.strokeStyle = "#5af07a"; g.lineWidth = 5; g.beginPath();
    for (let x = 0; x <= w; x += 4) { const ff = f - (w - x) / 8, a = SAC.reduce((s1, s0) => s1 + (ff >= s0 && ff < s0 + 12 ? (1 - (ff - s0) / 12) : 0), 0) + 0.12, y = 300 + 110 * a * Math.sin(x * 0.9 + ff); x ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke(); W.ptex.needsUpdate = true;
    cam = E.camFromKeys([
      { f: 268, pos: [1.5, 34, 78], look: [0, 10, -60], fov: 46 },
      { f: 352, pos: [1.0, 13, 22], look: [0, 15.5, -96], fov: 44, ease: "glide" },
    ], f);
    cam = shake(cam, amp, f, 3);
    if (f >= 316 && f < 340) fx.push(veinte(4.2, 23.2, -94, 6 * Math.max(0.02, E.back(E.prog(f, 316, 324), 2.2)), (f - 316) / 24));
    flash = f < 272 ? 0.5 * (1 - (f - 268) / 4) : 0;
    shadow = [0, 0, -30, 60];
  } else if (id === 5) {
    // la once: tiembla, se mece la ampolleta... y nadie se para de la mesa
    const T = [-6.9, 0.42, 8], tr = E.prog(f, 352, 358) * (1 - E.prog(f, 386, 398));
    W.amp.rotation.set(0.18 * tr * Math.sin(f / 4.2), 0, 0.28 * tr * Math.sin(f / 5));
    W.luzMesa.position.set(-6.2 + 1.0 * Math.sin(0.28 * tr * Math.sin(f / 5)) * -1, 1.6, 8 + 1.0 * Math.sin(0.18 * tr * Math.sin(f / 4.2)));
    W.tazas.forEach(([t, x, z], i) => { t.position.set(x + 0.012 * tr * E.noise1(f * 1.4, i), 0.8 + 0.01 * tr * Math.abs(E.noise1(f * 1.9, i + 5)), z + 0.012 * tr * E.noise1(f * 1.2, i + 9)); });
    W.tetera.rotation.z = 0.05 * tr * Math.sin(f * 1.3); W.pan.position.y = 0.79 + 0.012 * tr * Math.abs(Math.sin(f * 1.7));
    actors.push(A(f, [T[0], T[1], 7.0], SENORA, 21, { mode: "sit", expr: "smile_closed", facing: 0.3, look: 0.3 }, { s: 0.82 }));
    actors.push(A(f, [T[0], T[1], 8.05], E.DON_PANCHO, 4, { mode: "sit", expr: f < 378 ? "smile" : "grin", facing: f < 378 ? 0.2 : 0.5, look: f < 378 ? 0 : 0.8, headTilt: f >= 381 ? 4 * Math.sin((f - 381) / 3) * Math.exp(-(f - 381) / 14) : E.idle(f, 4).head }));
    const panic = f < 392;
    actors.push(A(f, [T[0] + 0.2, panic ? 0.18 : T[1], 9.15], TURISTA, 22, { mode: panic ? "stand" : "sit", expr: panic ? "shock" : "nervous", facing: -0.4, look: -0.6,
      ...(panic ? { wave: 0.6 + 0.4 * Math.sin(f / 1.6) } : {}), headTilt: panic ? 6 * Math.sin(f / 1.8) : 0 }, { s: 0.8, bob: panic ? 0.03 * Math.abs(Math.sin(f / 1.6)) : 0 }));
    if (f >= 381 && f < 395) fx.push(puff(-6.0, 1.0, 9.2, (f - 381) / 14, 0.6));
    cam = E.camFromKeys([
      { f: 352, pos: [-1.0, 1.6, 11.0], look: [-6.9, 1.12, 7.9], fov: 50 },
      { f: 400, pos: [-1.5, 1.58, 10.7], look: [-6.9, 1.12, 7.9], fov: 49, ease: "lin" },
    ], f, { kicks: [{ f: 381, amp: 0.6 }] });
    cam = shake(cam, 0.035 * tr, f, 5);
    flash = f < 356 ? 0.5 * (1 - (f - 352) / 4) : 0;
    dof = { at: [-6.9, 1.2, 8.05], cInf: 9 }; light = "atardecer"; shadow = [-6.5, 0, 8, 6];
  } else if (id === 6) {
    // la traba: el contacto se detiene, cruje y empieza a apretar
    const stuck = f >= 441;
    if (f >= 441 && f < 457) fx.push(creak(XD + XT + 14, yO(XT + 14) + 2, 2, (f - 441) / 16, 9));
    if (f >= 441 && f < 453) fx.push(burst(XD + XT + 8, yO(XT + 8), 2, (f - 441) / 12, 14, "#ffcf6a"));
    cam = E.camFromKeys([
      { f: 400, pos: P_(-96, -22, 82), look: P_(-58, -44, 0), fov: 44 },
      { f: 441, pos: P_(-76, -30, 66), look: P_(-50, -46, 0), fov: 44, ease: "glide" },
      { f: 457, pos: P_(-74, -31, 63), look: P_(-49, -46, 0), fov: 43, ease: "lin" },
    ], f, { kicks: [{ f: 441, amp: 1.4 }] });
    cam = shake(cam, stuck ? 0.25 * (1 - E.prog(f, 441, 452)) : 0, f, 7);
    flash = f < 404 ? 0.5 * (1 - (f - 400) / 4) : 0;
    light = "tarde"; shadow = [XD - 40, -40, 0, 80];
  } else if (id === 7 || id === 8) {
    // Chile se dobla como una regla, guarda fuerza por décadas... y se suelta
    const rg = W.regla, bp = rg.geometry.attributes.position.array, base = rg.userData.base;
    const kR = E.back(E.prog(f, 484, 496), 1.8), snap = id === 8 && f >= 553;
    rg.visible = f >= 484; rg.scale.setScalar(Math.max(0.01, kR));
    for (let i = 0; i < bp.length; i += 3) { const lx = base[i] - 4; bp[i + 1] = base[i + 1] + disp(lx) * 1.15 + (snap ? 0 : 0); }
    rg.geometry.attributes.position.needsUpdate = true; rg.geometry.computeVertexNormals();
    rg.position.y = 16 + (snap ? 0.8 * Math.sin((f - 553) * 1.6) * Math.exp(-(f - 553) / 8) : 0);
    if (id === 7) {
      const DEC = ["tarde", "noche", "mediodia", "noche", "mediodia", "tarde"], u = E.prog(f, 497, 538) * 5, k = Math.min(4, Math.floor(u));
      light = f < 497 ? "tarde" : [DEC[k], DEC[k + 1], E.smooth(u - k)];
      const yr = Math.round(E.lerp(1835, 2010, E.smooth(E.prog(f, 504, 538))));
      if (f >= 500) fx.push(anio(XD - 4, 27, 12, 13 * Math.max(0.02, E.back(E.prog(f, 500, 510), 2)), yr));
    } else {
      light = "tarde";
      if (f < 553) fx.push(anio(XD - 4, 27, 12, 13, 2010));
      bloom = snap ? 1.4 * (1 - E.prog(f, 553, 566)) + 0.9 : undefined;
    }
    const hx = 2, hy = yO(2) + 2;
    if (snap) {
      for (let r = 0; r < 3; r++) { const t = (f - 553 - r * 4) / 14; if (t > 0 && t < 1) fx.push(ring(XD + hx, hy, 3, t, 40 + 50 * t)); }
      if (f < 566) fx.push(burst(XD + hx, hy, 3, (f - 553) / 13, 46, "#fff0b0"));
      for (const x of [-30, -12, 6, 22]) if (f < 566) fx.push(puff(XD + x, yTop(x, -3) + 1, -1, (f - 553) / 13, 12));
    }
    cam = E.camFromKeys([
      { f: 457, pos: P_(-30, -6, 170), look: P_(-6, -22, 0), fov: 46 },
      { f: 540, pos: P_(-18, -4, 150), look: P_(-4, -24, 0), fov: 46, ease: "glide" },
      { f: 553, pos: P_(-16, -4, 146), look: P_(-4, -24, 0), fov: 46, ease: "lin" },
      { f: 568, pos: P_(-10, -8, 160), look: P_(-2, -28, 0), fov: 48, ease: "out" },
    ], f, { kicks: [{ f: 469, amp: 0.8 }, { f: 553, amp: 2.0 }] });
    cam = shake(cam, snap ? 2.4 * (1 - E.prog(f, 553, 568)) : id === 8 ? 0.12 : 0, f, 9);
    flash = (id === 7 && f < 461 ? 0.5 * (1 - (f - 457) / 4) : 0) + (snap && f < 560 ? 1 - (f - 553) / 7 : 0);
    shadow = [XD, -20, 0, 120];
  } else if (id === 9) {
    // 27 de febrero de 2010, 3:34 de la madrugada
    W.relojMat.color.setRGB(1.25, 1.2, 1.05);
    cam = E.camFromKeys([
      { f: 568, pos: [-4.0, 3.9, -3.2], look: [-6.0, 4.2, -8], fov: 40 },
      { f: 596, pos: [-4.6, 3.95, -4.4], look: [-6.0, 4.15, -8], fov: 40, ease: "lin" },
    ], f, { kicks: [{ f: 575, amp: 0.6 }] });
    cam = shake(cam, f > 586 ? 0.02 * E.prog(f, 586, 596) : 0, f, 2);
    flash = f < 574 ? 1 - (f - 568) / 6 : 0;
    dof = { at: [-6.0, 4.3, -7.9], cInf: 9 }; light = "noche"; shadow = [-6, 0, -8, 8];
  } else if (id === 10) {
    // Concepción se corre tres metros (la cámara se mueve: la ciudad se desplaza en pantalla)
    { const g = W.pcv.getContext("2d"), w = W.pcv.width, h = W.pcv.height, on = Math.floor(f / 6) % 2;
      g.fillStyle = on ? "#7a0f12" : "#2a0608"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffffff"; g.textAlign = "center"; g.textBaseline = "middle";
      fitText(g, "ALERTA DE SISMO", 96, w - 60); g.fillText("ALERTA DE SISMO", w / 2, h / 2); W.ptex.needsUpdate = true; }
    const mv = 3 * E.smooth(E.prog(f, 613, 640)), amp = f >= 610 && f < 652 ? 0.55 * Math.sin(Math.PI * E.prog(f, 610, 652)) : 0;
    const dx = 0.6, P = [0.8 + dx, 0, 14];
    actors.push(A(f, P, E.DON_PANCHO, 4, { expr: f < 612 ? "nervous" : f < 650 ? "shock" : "dazed", facing: -0.2, look: -0.4,
      headTilt: amp > 0 ? 7 * Math.sin(f / 1.7) : E.idle(f, 4).head, ...(f >= 612 && f < 650 ? { wave: 0.6 + 0.4 * Math.sin(f / 1.5) } : {}) }, { bob: E.idle(f, 4).bob + 0.03 * (amp > 0 ? Math.abs(Math.sin(f / 1.6)) : 0) }));
    actors.push(A(f, [-4.6, 0.18, 4], VECINO, 31, { expr: f < 612 ? "neutral" : "shock", facing: 0.5, look: 0.5, ...(f >= 614 && f < 648 ? { wave: 0.5 + 0.5 * Math.sin(f / 1.4) } : {}) }, { s: 0.83 }));
    actors.push(A(f, [4.8, 0.18, 2], SENORA, 21, { expr: f < 612 ? "neutral" : "shock", facing: -0.5, look: -0.5 }, { s: 0.82 }));
    if (f >= 616 && f < 640) for (const [x, z] of [[-8, -6], [8, -14], [-8, -30], [8, 6]]) fx.push(puff(x, 1.5, z, (f - 616) / 24, 4));
    if (f >= 626) fx.push(flecha(1.0, 7.6, 2, 8.5, E.smooth(E.prog(f, 626, 640))));
    cam = E.camFromKeys([
      { f: 596, pos: [2.2, 4.4, 30], look: [-1.0, 4.6, -30], fov: 46 },
      { f: 668, pos: [2.6, 6.2, 34], look: [-1.0, 5.0, -30], fov: 47, ease: "glide" },
    ], f);
    cam.pos[0] += mv; cam.look[0] += mv;
    cam = shake(cam, amp, f, 4);
    flash = f < 600 ? 0.6 * (1 - (f - 596) / 4) : 0;
    dof = { at: [P[0], 1.2, P[2]], cInf: 3 }; light = "noche"; shadow = [0, 0, 8, 25];
  } else if (id === 11) {
    // el mismo empujón levantó los Andes (millones de años en segundos)
    if (f >= 690 && f < 724) for (let i = 0; i < 5; i++) { const x = 100 + i * 28, z = -20 - i * 6; fx.push(puff(XD + x, yTop(x, z) + 6, z, E.prog(f, 690 + i * 2, 718 + i * 2) * 0.99, 26)); }
    cam = E.camFromKeys([
      { f: 668, pos: P_(10, 12, 170), look: P_(140, 30, -50), fov: 46 },
      { f: 735, pos: P_(30, 40, 200), look: P_(150, 46, -60), fov: 46, ease: "glide" },
    ], f, { kicks: [{ f: 690, amp: 1.0 }, { f: 720, amp: 0.8 }] });
    cam = shake(cam, f >= 688 && f < 724 ? 0.9 * Math.sin(Math.PI * E.prog(f, 688, 724)) : 0, f, 6);
    flash = f < 674 ? 1 - (f - 668) / 6 : 0;
    light = "manana"; shadow = [XD + 140, 20, -40, 220];
  } else if (id === 12) {
    // la montaña más linda de Chile (silencio)
    cam = E.camFromKeys([
      { f: 735, pos: P_(30, 22, -40), look: P_(170, 62, -90), fov: 46 },
      { f: 775, pos: P_(52, 30, -70), look: P_(175, 66, -110), fov: 44, ease: "glide" },
    ], f);
    light = "mediodia"; shadow = [XD + 160, 50, -60, 200];
  } else if (id === 13) {
    // es la cicatriz de un choque: la línea del contacto brilla y aparecen los puntos
    const nP = Math.floor(12 * E.prog(f, 777, 792));
    W.puntos.forEach((b, i) => { b.visible = i < nP; });
    if (f >= 777 && f < 793) fx.push(burst(XD - 2, yO(-2), 3, (f - 777) / 16, 30, "#ffd0c0"));
    cam = E.camFromKeys([
      { f: 775, pos: P_(-40, -20, 120), look: P_(0, -60, 0), fov: 46 },
      { f: 800, pos: P_(-22, -34, 96), look: P_(8, -64, 0), fov: 44, ease: "glide" },
    ], f, { kicks: [{ f: 779, amp: 0.8 }] });
    flash = f < 779 ? 0.6 * (1 - (f - 775) / 4) : 0;
    light = "tarde"; shadow = [XD, -40, 0, 100];
  }
  // la cicatriz y sus puntos solo existen en la maqueta; el reloj brilla solo de noche (lo maneja la luz)
  if (id !== 9) W.relojMat.color.setRGB(1.05, 1.02, 0.92);
  return { cam, light, actors, fx, dof, flash, shadow, ...(bloom !== undefined ? { bloom } : {}) };
}
