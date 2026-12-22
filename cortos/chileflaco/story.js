// ¿Por qué Chile es tan largo y flaco? 4.270 km de largo (Memoria Chilena) y ~90 km de ancho cerca de Illapel (31°37'S).
// La placa de Nazca se mete bajo la Sudamericana y levanta los Andes; al independizarse Chile controlaba más o menos el tercio
// del medio; después sumó el desierto del norte y avanzó al sur del Biobío; el tratado de 1881 fijó la frontera en las altas
// cumbres que dividen las aguas. 14 planos con la voz de Rodrigo (words.json, 31,39 s). Look suave, cartas "rick".
// Mundos: mapa 3D de Sudamérica austral con contorno real (mapa.js, Natural Earth) en x = 0, maqueta de placas (la de
// cortos/temblores) en x = 6000, desierto en x = -6000, cumbre del tratado en x = 12000 y playa en x = -12000.
import * as E from "/motor/web/engine.js";
import * as K from "/motor/web/kit3d.js";
import * as S from "/motor/web/suelos.js";
import * as AN from "/motor/web/animales.js";
import { fxPuff, fxBurst } from "/motor/web/toonbase.js";
import { G, TIERRA, CHILE } from "./mapa.js";
const { THREE } = E;

export const LOOK = "suave";
export const EXPO = 1.3;
export const BLUR = false; // el desenfoque se pide a mano en los latigazos (RAPIDO), así las cartas no salen dobles
export const TOTAL = 942; // 31,39 s de voz
const s = (f) => +(f / 30).toFixed(3);
export const CUES = [
  { t: 0.02, k: "whoosh", g: 0.5 }, { t: s(16), k: "scrape", g: 0.4 }, { t: s(40), k: "pop" }, { t: s(66), k: "ting" },
  { t: s(86), k: "whoosh" }, { t: s(93), k: "thunk", g: 0.6 }, { t: s(121), k: "pop" }, { t: s(149), k: "whoosh", g: 0.6 }, { t: s(156), k: "pop", g: 0.6 }, { t: s(172), k: "pop" },
  { t: s(197), k: "whoosh" }, { t: s(224), k: "ting", g: 0.6 }, { t: s(250), k: "scrape", g: 0.45 }, { t: s(273), k: "thunk", g: 0.7 }, { t: s(276), k: "rumble", d: 1.0, g: 0.45 },
  { t: s(306), k: "rumble", d: 1.3, g: 0.6 }, { t: s(322), k: "crash", g: 0.6 }, { t: s(341), k: "whoosh" }, { t: s(374), k: "pop", g: 0.6 },
  { t: s(395), k: "whoosh" }, { t: s(422), k: "thunk", g: 0.6 }, { t: s(445), k: "whoosh", g: 0.6 }, { t: s(464), k: "whoosh", g: 0.5 }, { t: s(473), k: "thunk", g: 0.7 }, { t: s(490), k: "whoosh", g: 0.6 }, { t: s(518), k: "ting" }, { t: s(531), k: "thunk" },
  { t: s(549), k: "whoosh" }, { t: s(590), k: "ting" }, { t: s(601), k: "whoosh", g: 0.7 }, { t: s(634), k: "whoosh" }, { t: s(649), k: "ting" }, { t: s(679), k: "splash", g: 0.5 },
  { t: s(700), k: "whoosh" }, { t: s(716), k: "pop" }, { t: s(748), k: "scrape", g: 0.4 }, { t: s(759), k: "thunk" }, { t: s(784), k: "whoosh" }, { t: s(798), k: "splash", g: 0.5 }, { t: s(812), k: "ting", g: 0.6 },
  { t: s(826), k: "sting" }, { t: s(827), k: "pop" }, { t: s(868), k: "squelch", g: 0.6 }, { t: s(893), k: "whoosh" }, { t: s(903), k: "splash", g: 0.4 }, { t: s(928), k: "ting" },
];
export const MUSIC = { bpm: 108, stop: s(826), drone: true };

// ---------------------------------------------------------------- planos
const CORTES = [0, 87, 150, 197, 250, 305, 341, 396, 445, 549, 601, 634, 700, 784, 826, 893, 942];
const shotAt = (f) => { const fi = Math.max(0, Math.round(f)); let i = 0; while (i < CORTES.length - 2 && fi >= CORTES[i + 1]) i++; return i + 1; };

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
  W.rNazca.position.set(XD - 108, yO(-108) - TH / 2 - 0.3, 0.3);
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

// ================================================================= MAPA 3D (1 unidad = 50 km; norte = -z)
const smp = (A, x, z) => { // distancia con signo (bilineal)
  const u = E.clamp((x - G.X0) / G.ST, 0, G.NX - 1.001), v = E.clamp((z - G.Z0) / G.ST, 0, G.NZ - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * G.NX + i;
  return ((A[k] * (1 - a) + A[k + 1] * a) * (1 - b) + (A[k + G.NX] * (1 - a) + A[k + G.NX + 1] * a) * b - 128) / 127 * 4;
};
const rid = (x, z) => { let a = 0, w = 0.55, k = 1; for (let i = 0; i < 4; i++) { a += w * (1 - Math.abs(2 * vn(x * k + 31, z * k + 7) - 1)); w *= 0.5; k *= 2.1; } return a; };
/** cuánto miden los Andes según la latitud (exagerados unas 12 veces) */
const TR = [[-60, 0.95], [-42, 1.0], [-30, 1.2], [-20, 1.45], [-9, 1.6], [0, 1.35], [8, 0.95], [18, 0.8], [27, 1.0], [35, 0.85], [44, 0.5]];
const ampZ = (z) => { let i = 0; while (i < TR.length - 2 && z > TR[i + 1][0]) i++; return E.lerp(TR[i][1], TR[i + 1][1], E.smooth((z - TR[i][0]) / (TR[i + 1][0] - TR[i][0]))); };
function hM(x, z) {
  const L = smp(TIERRA, x, z); if (L <= 0) return Math.max(-0.8, -0.03 + L * 0.9);
  const C = smp(CHILE, x, z), d = Math.abs(C), n = rid(x * 0.95, z * 0.95), n2 = fbm(x * 1.4 + 9, z * 1.4);
  let h = 0.05 * E.smooth(L / 0.12) + 0.10 * n2 * E.smooth(L / 0.5);
  const lejos = (z > 31 && x > -3.4 ? 0.12 : 1); // la estepa de Magallanes es plana
  const w = E.smooth((L - d * (C > 0 ? 1 : 0.4) + 0.05) / 0.55), sg = C > 0 ? 0.62 : z < -20 ? E.lerp(1.0, 2.6, E.smooth((-20 - z) / 14)) : 0.95;
  h += ampZ(z) * w * lejos * Math.exp(-((d / sg) ** 2)) * (0.25 + 1.05 * n * n);
  if (C > 0 && z > -24 && z < 8) h += 0.2 * Math.exp(-(((L - 0.42) / 0.22) ** 2)) * n; // cordillera de la Costa
  if (C > 0 && z > 12) h += 0.42 * E.smooth(L / 0.35) * n * E.smooth((z - 12) / 8) * lejos; // islas y canales del sur
  return h;
}
/** franja de Chile en la fila z: [costa oeste, borde este, centro] */
const filaCL = (z) => { let a = null, b = null; for (let x = -13; x < 5; x += 0.05) if (smp(CHILE, x, z) > 0) { a ??= x; b = x; } return [a ?? 0, b ?? 0, ((a ?? 0) + (b ?? 0)) / 2]; };
const U = { sdf: { value: null }, uLo: { value: -99 }, uHi: { value: 99 }, uViejo: { value: 0 }, uBorde: { value: 0 }, uLinea: { value: -99 }, uAgua: { value: 0 }, uT: { value: 0 } };

function buildMapa() {
  const N = G.NX * G.NZ, d = new Uint8Array(N * 4); for (let i = 0; i < N; i++) { d[i * 4] = TIERRA[i]; d[i * 4 + 1] = CHILE[i]; d[i * 4 + 3] = 255; }
  const t = new THREE.DataTexture(d, G.NX, G.NZ, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; U.sdf.value = t;
  const g = new THREE.PlaneGeometry((G.NX - 1) * G.ST, (G.NZ - 1) * G.ST, G.NX - 1, G.NZ - 1); g.rotateX(-Math.PI / 2); g.translate(G.X0 + (G.NX - 1) * G.ST / 2, 0, G.Z0 + (G.NZ - 1) * G.ST / 2);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, hM(p.getX(i), p.getZ(i))); g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.95 });
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U);
    sh.vertexShader = "varying vec3 vMP; varying vec3 vMN;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vMP = position; vMN = normal;");
    sh.fragmentShader = `varying vec3 vMP; varying vec3 vMN; uniform sampler2D sdf; uniform float uLo, uHi, uViejo, uBorde, uLinea, uAgua, uT;
      float hh(vec2 p){ p = fract(p * vec2(0.1031, 0.1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.31); }
      float nn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hh(i), hh(i + vec2(1,0)), f.x), mix(hh(i + vec2(0,1)), hh(i + vec2(1,1)), f.x), f.y); }
      vec3 sr(float r, float g, float b){ return pow(vec3(r, g, b) / 255.0, vec3(2.2)); }
      vec3 gGlow;\n` + sh.fragmentShader
      .replace("#include <color_fragment>", `#include <color_fragment>
      { vec2 q = vMP.xz; vec2 uvm = ((q - vec2(${G.X0.toFixed(1)}, ${G.Z0.toFixed(1)})) / ${G.ST.toFixed(3)} + 0.5) / vec2(${G.NX.toFixed(1)}, ${G.NZ.toFixed(1)});
        vec2 sd = (texture2D(sdf, uvm).rg * 255.0 - 128.0) / 127.0 * 4.0; float L = sd.r, C = sd.g, z = q.y;
        float n1 = nn(q * 1.7), n2 = nn(q * 7.0), n3 = nn(q * 26.0), n4 = nn(q * 90.0), nz = 0.4 * n1 + 0.3 * n2 + 0.2 * n3 + 0.1 * n4;
        vec3 des = mix(sr(196., 128., 78.), sr(226., 176., 122.), n2), cen = mix(sr(150., 160., 74.), sr(108., 142., 62.), n2), sur = mix(sr(52., 108., 50.), sr(84., 138., 62.), n2), aus = mix(sr(70., 104., 74.), sr(116., 128., 90.), n2);
        float zz = z + (n1 - 0.5) * 5.0;
        vec3 c = mix(des, cen, smoothstep(-22.0, -10.0, zz)); c = mix(c, sur, smoothstep(-3.0, 5.0, zz)); c = mix(c, aus, smoothstep(24.0, 33.0, zz));
        vec3 e = mix(sr(190., 152., 104.), sr(152., 168., 84.), smoothstep(-26.0, -10.0, zz)); e = mix(e, sr(188., 164., 112.), smoothstep(4.0, 14.0, zz)); e *= 0.88 + 0.24 * n2;
        e = mix(e, sr(78., 128., 58.), smoothstep(7.0, 13.0, q.x) * (1.0 - smoothstep(-24.0, -12.0, zz)));
        c = mix(e, c, smoothstep(-0.06, 0.06, C));
        float pend = 1.0 - normalize(vMN).y;
        vec3 roca = mix(sr(122., 98., 84.), sr(168., 140., 118.), n3); if (z < -18.0) roca = mix(roca, sr(178., 104., 72.), 0.55);
        c = mix(c, roca, smoothstep(0.12, 0.42, pend + 0.25 * smoothstep(0.35, 0.9, vMP.y) + (nz - 0.5) * 0.25));
        float cota = mix(1.12, 0.42, smoothstep(-26.0, 26.0, z)) + (nz - 0.5) * 0.35;
        c = mix(c, sr(244., 247., 253.), smoothstep(cota, cota + 0.10, vMP.y));
        c = mix(sr(236., 214., 160.), c, smoothstep(0.03, 0.12, L + (n3 - 0.5) * 0.05));
        c *= 0.86 + 0.28 * nz;
        // historia: lo que todavía no es de Chile queda como papel antiguo
        float act = step(0.0, C) * smoothstep(uLo - 0.25, uLo + 0.25, z) * (1.0 - smoothstep(uHi - 0.25, uHi + 0.25, z));
        float lum = dot(c, vec3(0.3, 0.5, 0.2)); vec3 pap = mix(sr(140., 108., 70.), sr(238., 214., 166.), clamp(lum * 1.9 + 0.12, 0.0, 1.0)) * (0.92 + 0.12 * n4);
        c = mix(c, mix(pap, mix(c, sr(214., 52., 44.), 0.30) * 1.12, act), uViejo);
        gGlow = vec3(0.0);
        float bz = max(1.0 - smoothstep(0.05, 0.12, abs(z - uLo)), 1.0 - smoothstep(0.05, 0.12, abs(z - uHi))) * step(0.0, C) * step(0.0, L);
        float bd = (1.0 - smoothstep(0.05, 0.10, abs(C - 0.05))) * act; gGlow += vec3(1.0, 0.86, 0.55) * max(bd, bz * uViejo) * uBorde * 1.5;
        float ln = (1.0 - smoothstep(0.06, 0.09, abs(C))) * smoothstep(0.12, 0.2, L) * step(z, uLinea) * step(-42.0, z);
        float raya = smoothstep(0.35, 0.45, abs(fract(z * 1.1) - 0.5) * 2.0); gGlow += vec3(0.75, 0.0, 0.0) * ln * raya; c = mix(c, vec3(0.55, 0.0, 0.0), ln * raya);
        // aguas que bajan hacia cada lado de la cumbre
        float rio = 1.0 - smoothstep(0.035, 0.075, abs(fract(z * 0.62 + 0.10 * sin(C * 5.0 + floor(z * 0.62) * 2.4)) - 0.5));
        float av = uAgua * 2.6; float dC = abs(C); float corre = step(0.10, dC) * step(dC, av) * step(0.0, L);
        float pul = 0.65 + 0.35 * sin(dC * 22.0 - uT * 0.55); c = mix(c, sr(60., 170., 240.), rio * corre * 0.95); gGlow += vec3(0.10, 0.45, 0.95) * rio * corre * pul * 0.7;
        diffuseColor.rgb = c; }`)
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance += gGlow;"); };
  m.customProgramCacheKey = () => "mapaChile";
  const me = new THREE.Mesh(g, m); me.castShadow = me.receiveShadow = true; me.frustumCulled = false; E.root.add(me);
  W.mar0 = E.water(900, 900, 0, 0, 0, "#2583b0");
  // bosques en miniatura del sur, espinos del centro y ciudades de juguete
  const cono = new THREE.ConeGeometry(0.05, 0.17, 6).translate(0, 0.1, 0), copa = S.util.rocaGeo ? new THREE.IcosahedronGeometry(0.036, 1).scale(1, 0.8, 1).translate(0, 0.045, 0) : null;
  const pinos = new K.Flota([[cono, M("#ffffff"), true]], 5200), esp = new K.Flota([[copa, M("#ffffff"), true]], 2600);
  const VP = ["#2f6a3a", "#3b7a40", "#28583a", "#4b8a48"], VE = ["#6f8a3a", "#7f9448", "#5f7a36"];
  const siembra = (fl, n, z0, z1, cols, hmax, sd) => { let i = 0; for (let k = 0; k < n * 14 && i < n; k++) { const x = -13 + E.hash(k, sd) * 17, z = z0 + E.hash(k, sd + 1) * (z1 - z0); if (smp(CHILE, x, z) < 0.08 || smp(TIERRA, x, z) < 0.14 || E.hash(Math.floor(x * 1.3) + 50, Math.floor(z * 1.3)) < 0.28) continue;
    const h = hM(x, z); if (h > hmax || (E.hash(k, 7) > 0.35 && vn(x * 1.8, z * 1.8) < 0.42)) continue; const q = 0.45 + 0.85 * E.hash(k, sd + 3); fl.set(i++, x, h - 0.01, z, k, cols[k % cols.length], q, q, q); } for (; i < n; i++) fl.hide(i); };
  siembra(pinos, 5200, -1, 36, VP, 0.62, 21); siembra(esp, 2600, -16, 2, VE, 0.6, 41);
  const casas = new K.Flota([[new THREE.BoxGeometry(0.075, 0.07, 0.075).translate(0, 0.035, 0), M("#ffffff"), true], [new THREE.ConeGeometry(0.058, 0.035, 4).rotateY(Math.PI / 4).translate(0, 0.092, 0), M("#ffffff"), true]], 420);
  const CIU = [[-33.45, -70.65, 110, 0.42], [-33.03, -71.5, 45, 0.25], [-36.82, -72.95, 50, 0.28], [-29.9, -71.2, 26, 0.2], [-23.6, -70.33, 30, 0.2], [-20.2, -70.05, 22, 0.16], [-18.5, -70.2, 18, 0.16], [-38.74, -72.6, 24, 0.2], [-39.8, -73.15, 20, 0.18], [-41.45, -72.9, 22, 0.18], [-45.57, -72.1, 12, 0.14], [-53.1, -71.0, 18, 0.16], [-31.63, -71.17, 12, 0.12]];
  let ic = 0; for (const [la, lo, n, r] of CIU) { const cx = (lo + 70.5) * Math.cos(la * Math.PI / 180) * 2.2238, cz = -(la + 37) * 2.2238; for (let k = 0; k < n; k++) { const a = k * 2.4, q = r * Math.sqrt((k + 0.5) / n), x = cx + Math.cos(a) * q, z = cz + Math.sin(a) * q; if (smp(TIERRA, x, z) < 0.06) { casas.hide(ic++); continue; } casas.set(ic++, x, hM(x, z) - 0.01, z, k * 0.3, K.PALETA_VALPO[k % 10], 0.8, 0.8 + 1.6 * E.hash(k, 3) * (1 - q / r * 0.7), 0.8); } }
  for (; ic < 420; ic++) casas.hide(ic);
  // huincha de medir: corre por el mar a lo largo de toda la costa
  { const pts = []; for (let z = -42; z <= 41; z += 1) { let w = 0; for (let k = -4; k <= 4; k++) w += filaCL(E.clamp(z + k, -41, 40))[0]; pts.push([w / 9 - 2.4, z]); }
    W.hPts = pts; const n = pts.length, pos = [], uv = [], idx = []; pts.forEach(([x, z], i) => { pos.push(x - 0.75, 0.22, z, x + 0.75, 0.22, z); uv.push(0, i / 4, 1, i / 4); if (i < n - 1) { const a = i * 2; idx.unshift(a, a + 2, a + 1, a + 1, a + 2, a + 3); } });
    const g2 = new THREE.BufferGeometry(); g2.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g2.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g2.setIndex(idx); g2.computeVertexNormals();
    const tx = E.ctex("huincha", 128, 512, (q, w, h) => { q.fillStyle = "#ffd22e"; q.fillRect(0, 0, w, h); q.fillStyle = "#1b1d21"; for (let i = 0; i < 16; i++) q.fillRect(0, i * h / 16, i % 4 ? 38 : 74, i % 4 ? 7 : 12); q.fillStyle = "#c8281e"; q.fillRect(w - 10, 0, 10, h); });
    W.hu = new THREE.Mesh(g2, M("#ffffff", tx, { side: THREE.DoubleSide, roughness: 0.5 })); W.hu.castShadow = W.hu.receiveShadow = true; W.hu.frustumCulled = false; E.root.add(W.hu);
    W.rollo = new THREE.Group(); const r1 = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 1.9, 28).rotateZ(Math.PI / 2), M("#d8322a", null, { roughness: 0.45 })); const r2 = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 2.0, 24).rotateZ(Math.PI / 2), M("#26282e", null, { roughness: 0.4 })); W.rollo.add(r1, r2); E.add(W.rollo); }
  // huincha corta de Illapel y su cartelito
  W.IL = [-12.0, ...filaCL(-12.0)];
  { const [z, a, b] = W.IL, L = b - a; W.hc = new THREE.Group(); const tx = E.ctex("huincha2", 512, 64, (q, w, h) => { q.fillStyle = "#ffd22e"; q.fillRect(0, 0, w, h); q.fillStyle = "#1b1d21"; for (let i = 0; i < 37; i++) q.fillRect(i * 14, 0, 4, i % 4 ? 20 : 38); }, false);
    const m2 = new THREE.Mesh(new THREE.BoxGeometry(L, 0.16, 0.02), M("#ffffff", tx)); W.hc.add(m2); for (const q of [-1, 1]) { const e2 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.28, 0.06), M("#c8281e")); e2.position.x = q * L / 2; W.hc.add(e2); } E.add(W.hc); }
  // banderas y objetos sobre el mapa
  W.b1 = K.bandera(0, 0, 0, 2.6, 1.15); 
  W.vaca = AN.animal("vaca", 0, 0, { s: 0.6, seed: 3, color: 1 }); W.vaca2 = AN.animal("vaca", 0, 0, { s: 0.55, seed: 5, color: 0 });
  for (const [i, x, z] of [[1, -34, -50], [2, 46, -62], [3, -40, 30]]) E.cloud(x, 24, z, 20, i);
  W.nub = []; for (let i = 0; i < 5; i++) W.nub.push(E.cloud(0, 5.5, 0, 5 + i, 10 + i));
  const barco = () => { const q = new THREE.Group(), sh2 = new THREE.Shape(); sh2.moveTo(-0.16, -0.5); sh2.lineTo(0.16, -0.5); sh2.quadraticCurveTo(0.2, 0.2, 0, 0.6); sh2.quadraticCurveTo(-0.2, 0.2, -0.16, -0.5); const c0 = new THREE.Mesh(new THREE.ExtrudeGeometry(sh2, { depth: 0.2, bevelEnabled: false }).rotateX(-Math.PI / 2), M("#6b4226")); q.add(c0);
    for (const [z, h] of [[-0.2, 0.8], [0.2, 0.95]]) { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, h, 6), M("#3a2614")); pl.position.set(0, 0.2 + h / 2, z); q.add(pl); for (let k = 0; k < 2; k++) { const v = new THREE.Mesh(new THREE.BoxGeometry(0.46 - k * 0.1, 0.3, 0.02), M("#f6eeda")); v.position.set(0, 0.42 + k * 0.34, z + 0.03); q.add(v); } } E.add(q); return q; };
  W.barcos = [barco(), barco(), barco()];
}

// ================================================================= DESIERTO DEL NORTE (salitrera, guanacos)
const XN = -6000;
function buildDesierto() {
  S.llano(XN, -300, 1600, 900, { tipo: "tierra", color: "#c08a5a", seed: 5, ondas: 5, foco: [XN, 0, 40] });
  S.tierra(XN, -4, 40, 28, { color: "#c98f5c", seed: 4 });
  S.via(XN, -8.5, 60, { y: 0.02 });
  S.rocas([[XN - 5, -2.5, 0.6], [XN - 6, -1.6, 0.35], [XN + 5.6, -4, 0.8], [XN + 4.9, -3.2, 0.35], [XN - 3.2, 1.0, 0.25]], 8, false, "#a87450");
  for (const [x, z, r, h, sd] of [[-120, -260, 120, 70, 1], [40, -330, 170, 105, 2], [190, -280, 130, 80, 3], [-260, -360, 170, 100, 4], [310, -380, 180, 110, 5]]) S.montana(XN + x, z, r, h, "desierto", { seed: sd });
  S.cordillera(XN - 700, -760, XN + 700, -800, { picos: 6, alto: 230, ancho: 320, tipo: "volcan", seed: 7 });
  // carros de salitre
  for (let i = 0; i < 3; i++) { const g = new THREE.Group(); g.position.set(XN + 1.5 + i * 3.6, 0.5, -8.5); g.add(new THREE.Mesh(E.tboxGeo(3.0, 1.1, 1.7, 1.5), M("#ffffff", E.PAINT.planks("#7a4a2c")))); g.children[0].position.y = 0.75;
    const sal = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 8, 0, 6.3, 0, 1.5), M("#f4efe4")); sal.scale.set(1.35, 0.6, 0.75); sal.position.y = 1.25; g.add(sal); for (const a of [-0.9, 0.9]) for (const b of [-0.8, 0.8]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.14, 18).rotateX(Math.PI / 2), M("#2a2a2e")); w.position.set(a, 0.1, b); g.add(w); } E.add(g); }
  S.caja(XN - 3.6, -3.8, 0.9, 0.3, 0, "#b88a5a", "SALITRE"); S.caja(XN - 4.4, -4.3, 0.9, -0.2, 0, "#a87a4a", "SALITRE"); S.caja(XN - 3.9, -4.0, 0.8, 0.1, 0.9, "#b88a5a", "SALITRE");
  // cactus candelabro
  const vc = M("#5f7a48", null, { roughness: 0.9 }); for (const [x, z, k] of [[6.5, -6, 1.2], [-8, -5.5, 1.0], [9, -14, 1.5]]) { const g = new THREE.Group(); g.position.set(XN + x, 0, z); g.scale.setScalar(k); const tr = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 1.6, 6, 14), vc); tr.position.y = 1; g.add(tr); for (let i = 0; i < 6; i++) { const a = i * 1.05, br = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.8, 5, 12), vc); br.position.set(Math.cos(a) * 0.48, 1.9 + 0.2 * (i % 2), Math.sin(a) * 0.48); br.rotation.set(-Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25); g.add(br); } E.add(g); }
  W.gua = AN.animal("guanaco", XN, -4.8, { s: 0.95, seed: 2 }); W.gua2 = AN.animal("guanaco", XN, -6.0, { s: 0.85, seed: 6 });
  for (let i = 0; i < 3; i++) E.cloud(XN - 300 + i * 320, 210, -900, 150, i + 5);
}

// ================================================================= CUMBRE DEL TRATADO (1881)
const XC = 12000;
function buildCumbre() {
  S.llano(XC, -40, 260, 160, { tipo: "nieve", seed: 3, ondas: 6, foco: [XC, 0, 16], y: -0.1 });
  S.pedregal(XC, -1, 26, 16, { seed: 5 });
  S.rocas([[XC - 5.2, -2, 0.9], [XC - 6.4, -0.6, 0.6], [XC + 5.4, -2.6, 1.0], [XC + 4.4, 0.8, 0.3], [XC - 3.8, 1.4, 0.28], [XC + 6.6, -1.2, 0.5]], 9, false, "#8a8480");
  for (const [x, z, r, h, sd] of [[-70, -120, 80, 85, 1], [62, -140, 90, 105, 2], [-5, -210, 110, 125, 3], [-190, -230, 130, 130, 4], [190, -240, 130, 120, 5], [-60, -330, 140, 150, 6], [90, -350, 150, 150, 7]]) S.montana(XC + x, z, r, h, "andes", { seed: sd, nieve: 0.45 });
  S.cordillera(XC - 700, -600, XC + 700, -640, { picos: 7, alto: 210, ancho: 260, tipo: "andes", seed: 9, nieve: 0.4 });
  // mesa de campaña con mantel, mapa, tintero y timbre
  const mad = M("#ffffff", E.PAINT.planks("#7a4e2e")), me = new THREE.Group(); me.position.set(XC, 0, 0.1);
  const tb = new THREE.Mesh(E.tboxGeo(1.7, 0.07, 0.85, 1), mad); tb.position.y = 0.82; me.add(tb); for (const a of [-1, 1]) for (const b of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.82, 0.08), mad); p.position.set(a * 0.74, 0.41, b * 0.34); me.add(p); }
  const pap = E.ctex("tratado", 512, 256, (g, w, h) => { g.fillStyle = "#f2e3bd"; g.fillRect(0, 0, w, h); g.strokeStyle = "#a9854a"; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = "#4a3320"; g.font = "bold 40px DejaVu Serif, serif"; g.textAlign = "center"; g.fillText("TRATADO", w / 2, 62); for (let i = 0; i < 6; i++) g.fillRect(60, 92 + i * 20, i === 5 ? 200 : 392, 5); g.fillStyle = "#b02a22"; g.beginPath(); g.arc(420, 214, 22, 0, 7); g.fill(); }, false);
  const pp = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.5).rotateX(-Math.PI / 2), M("#ffffff", pap)); pp.position.y = 0.862; me.add(pp);
  const ti = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.065, 0.1, 14), M("#1c2434", null, { roughness: 0.3 })); ti.position.set(0.62, 0.9, 0.1); me.add(ti); E.add(me);
  // cartel del frente (se lee desde +z)
  const fr = E.ctex("a1881", 512, 200, (g, w, h) => { g.fillStyle = "#7a2418"; g.fillRect(0, 0, w, h); g.strokeStyle = "#e8c35a"; g.lineWidth = 10; g.strokeRect(12, 12, w - 24, h - 24); g.fillStyle = "#f7e7b8"; g.font = "bold 140px DejaVu Serif, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("1881", w / 2, h / 2 + 8); }, false);
  const pa = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.586), M("#ffffff", fr, { side: THREE.DoubleSide })); pa.position.set(XC, 0.5, 0.57); pa.castShadow = true; E.root.add(pa);
  // hito fronterizo: pirámide de fierro sobre base de piedra
  const h = new THREE.Group(); h.position.set(XC - 0.2, 0, -8.5); const ba = new THREE.Mesh(E.tboxGeo(1.5, 0.5, 1.5, 1), M("#ffffff", E.PAINT.stone("#9a948a"))); ba.position.y = 0.25; h.add(ba);
  const pi = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.5, 2.6, 4), M("#c9452f", null, { roughness: 0.55, metalness: 0.2, flatShading: true })); pi.position.y = 1.8; h.add(pi); E.add(h); h.scale.setScalar(1.35); W.hito = h;
  W.bc = K.bandera(XC - 1.7, 0, -1.7, 3.6, 1.3);
  const ar = E.ctex("banderaAR", 300, 200, (g, w, h2) => { g.fillStyle = "#74acdf"; g.fillRect(0, 0, w, h2); g.fillStyle = "#ffffff"; g.fillRect(0, h2 / 3, w, h2 / 3); g.fillStyle = "#f0b323"; g.beginPath(); g.arc(w / 2, h2 / 2, 20, 0, 7); g.fill(); g.strokeStyle = "#f0b323"; g.lineWidth = 4; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; g.beginPath(); g.moveTo(w / 2 + 22 * Math.cos(a), h2 / 2 + 22 * Math.sin(a)); g.lineTo(w / 2 + 31 * Math.cos(a), h2 / 2 + 31 * Math.sin(a)); g.stroke(); } }, false);
  W.ba = K.bandera(XC + 0.45, 0, -1.9, 3.6, 1.3); W.ba.material = new THREE.MeshStandardMaterial({ map: ar, side: THREE.DoubleSide, roughness: 0.85 });
  for (let i = 0; i < 4; i++) E.cloud(XC - 260 + i * 170, 70 + 30 * (i % 2), -260 - 60 * i, 90, i + 21);
}

// ================================================================= PLAYA CON LA NIEVE AL FONDO
const XP = -12000;
function buildPlaya() {
  S.arena(XP, 0, 44, 13, { orilla: "+z", seed: 3 });
  W.marP = E.water(700, 300, XP, 0.02, 156.2, "#2a93b8");
  W.esp = []; for (let i = 0; i < 3; i++) { const t = E.ctex("espuma" + i, 1024, 128, (g, w, h) => { const R = E.rng(31 + i); for (let k = 0; k < 900; k++) { const x = R() * w, y = h * (0.5 + 0.32 * Math.sin(x / 60 + i * 2) * 0.6 + (R() - 0.5) * 0.45), r = 2 + R() * 7; g.fillStyle = `rgba(255,255,255,${0.35 + R() * 0.6})`; for (const o of [-w, 0, w]) { g.beginPath(); g.arc(x + o, y, r, 0, 7); g.fill(); } } });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(44, 1.5).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 0.8 })); m.userData.nd = "hide"; m.position.set(XP, 0.07 + i * 0.01, 6); E.root.add(m); W.esp.push(m); }
  S.vereda(XP, -8.2, 60, 3, { y: 0.16, seed: 4 });
  S.llano(XP, -260, 1400, 500, { tipo: "pasto", seed: 8, ondas: 3, foco: [XP, 0, 40], y: 0 });
  const C = ["#f2c84b", "#e2574c", "#3d8fd6", "#f2efe6", "#55b67a", "#ef8a5f"]; for (let i = 0; i < 6; i++) S.casa(XP - 17.5 + i * 7, -14, 5.6, 5, 3.4, C[i], ["#9a3f2e", "#5a6a7a"][i % 2], 0, 0, i + 2, { tipo: i % 2 ? "tablas" : "estuco" });
  for (const [x, z, h, sd] of [[-4.6, -5.6, 6.2, 1], [4.4, -6, 7, 2], [-9.5, -6.2, 6.6, 3], [9.4, -5.8, 6.2, 4]]) S.palmera(XP + x, z, h, sd);
  K.kiosco(XP + 3.6, -6.4, -0.25, "#e2574c", "HELADOS");
  // quitasol, toalla, balde y pelota
  const qs = new THREE.Group(); qs.position.set(XP - 1.75, 0, -1.0); const pal = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.5, 8), M("#f2efe6")); pal.position.y = 1.25; qs.add(pal);
  for (let i = 0; i < 12; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(1.35, 0.55, 3, 1, true, i * Math.PI / 6, Math.PI / 6), M(i % 2 ? "#ffffff" : "#e23b32", null, { side: THREE.DoubleSide })); c.position.y = 2.5; qs.add(c); } qs.rotation.z = 0.12; E.add(qs);
  const to = E.ctex("toalla", 128, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#f6f2e6" : "#2e86c8"; g.fillRect(0, i * h / 8, w, h / 8); } }, false); const tl = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.03, 1.8), M("#ffffff", to)); tl.position.set(XP - 1.7, 0.06, 0.1); tl.rotation.y = 0.2; E.add(tl);
  const pt = E.ctex("pelota", 192, 96, (g, w, h) => { ["#e23b32", "#ffffff", "#2e86c8", "#ffffff", "#f2c84b", "#ffffff"].forEach((c, i) => { g.fillStyle = c; g.fillRect(i * w / 6, 0, w / 6 + 1, h); }); }, false); W.pel = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 16), M("#ffffff", pt, { roughness: 0.5 })); E.add(W.pel);
  W.perro = AN.animal("perro", XP + 1.25, 0.3, { yaw: 3.4, s: 0.75, seed: 5, color: 2 });
  for (const [x, z, r, h, sd] of [[-120, -330, 130, 38, 1], [110, -340, 140, 42, 2], [10, -380, 140, 34, 3], [-300, -360, 150, 46, 4], [300, -360, 150, 44, 5]]) S.montana(XP + x, z, r, h, "cerro", { seed: sd });
  S.cordillera(XP - 640, -560, XP + 640, -580, { picos: 9, alto: 235, ancho: 270, tipo: "andes", seed: 4, nieve: 0.28 });
}

export function build() {
  const set = (k, fn) => { const n = E.root.children.length; fn(); const g = new THREE.Group(); g.userData.set = k; for (const o of E.root.children.slice(n)) g.add(o); E.root.add(g); (W.sets ??= {})[k] = g; };
  set("maqueta", buildMaqueta); set("mapa", buildMapa); set("desierto", buildDesierto); set("cumbre", buildCumbre); set("playa", buildPlaya);
}

// ================================================================= efectos 2D
const INK = "#1a1418";
const puff = (x, y, z, t, w = 1.4) => ({ key: "puff" + Math.round(t * 20), cw: 300, ch: 260, fx: (p) => fxPuff(p, Math.min(0.99, t)), x, y, z, w, h: w * 0.87, soft: true });
const burst = (x, y, z, t, w = 2.6, col = "#fff3b0") => ({ key: "burst" + col + Math.round(t * 24), cw: 500, ch: 500, fx: (p) => fxBurst(p, Math.min(0.99, t), col), x, y, z, w, h: w, center: true, lit: false, soft: true });
const polvo = (x, y, z, t, w = 1.6, col) => ({ key: "pv" + (col ?? "") + Math.round(t * 20), cw: 400, ch: 300, fx: (p, g) => S.fxPolvo(p, g, Math.min(0.99, t), 3, col), x, y, z, w, h: w * 0.75, soft: true });
/** rótulo con contorno grueso; plano sobre el mar si flat */
const rotulo = (txt, x, y, z, w, t, o = {}) => { const k = Math.max(0.02, E.back(E.clamp01(t), 2)); return { key: "rot" + txt + (o.col ?? ""), cw: 900, ch: 260, fx: (p, g) => { g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; fitText(g, txt, 210, 820); g.lineWidth = 46; g.strokeStyle = INK; g.strokeText(txt, 450, 136); g.fillStyle = o.col ?? "#ffd83a"; g.fillText(txt, 450, 136); }, x, y, z, w: w * k, h: w * k * 260 / 900, center: !o.flat, lit: false, flat: o.flat, soft: true }; };
const duda = (x, y, z, w, t) => ({ key: "duda", cw: 200, ch: 260, fx: (p, g) => { g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 230px DejaVu Sans, sans-serif"; g.lineJoin = "round"; g.lineWidth = 34; g.strokeStyle = INK; g.strokeText("?", 100, 134); g.fillStyle = "#ffd83a"; g.fillText("?", 100, 134); }, x, y, z, w: w * Math.max(0.02, E.back(E.clamp01(t), 2.4)), h: 1.3 * w * Math.max(0.02, E.back(E.clamp01(t), 2.4)), center: true, lit: false, rot: 0.15 * Math.sin(t * 5) });

// "El Flaco": Chile en persona. Silueta real (Natural Earth 1:110m) con el ancho exagerado para que le quepa la cara
const SIL = [[-69.59,-17.58],[-69.1,-18.26],[-68.97,-18.98],[-68.44,-19.4],[-68.76,-20.37],[-68.22,-21.49],[-67.83,-22.87],[-67.11,-22.74],[-66.98,-22.99],[-67.33,-24.03],[-68.42,-24.52],[-68.38,-26.18],[-68.59,-26.51],[-68.29,-26.9],[-69,-27.52],[-69.66,-28.46],[-70.02,-29.37],[-69.92,-30.34],[-70.53,-31.36],[-70.07,-33.09],[-69.81,-33.27],[-69.82,-34.19],[-70.39,-35.17],[-70.36,-36.01],[-71.12,-36.66],[-71.12,-37.58],[-70.81,-38.55],[-71.41,-38.92],[-71.68,-39.81],[-71.92,-40.83],[-71.75,-42.05],[-72.15,-42.25],[-71.92,-43.41],[-71.46,-43.79],[-71.79,-44.21],[-71.33,-44.41],[-71.22,-44.78],[-71.66,-44.97],[-71.55,-45.56],[-71.92,-46.88],[-72.45,-47.74],[-72.33,-48.24],[-72.65,-48.88],[-73.41,-49.32],[-73.33,-50.38],[-72.97,-50.74],[-72.31,-50.68],[-72.33,-51.43],[-71.92,-52.01],[-69.5,-52.14],[-68.57,-52.3],[-69.46,-52.29],[-69.94,-52.54],[-70.84,-52.9],[-71.01,-53.83],[-71.43,-53.86],[-72.56,-53.53],[-73.7,-52.83],[-74.95,-52.26],[-75.26,-51.63],[-74.98,-51.04],[-75.48,-50.38],[-75.61,-48.67],[-75.18,-47.71],[-74.13,-46.94],[-75.65,-46.65],[-74.69,-45.76],[-74.35,-44.1],[-73.24,-44.45],[-72.72,-42.38],[-73.39,-42.12],[-73.7,-43.37],[-74.33,-43.23],[-74.02,-41.8],[-73.68,-39.94],[-73.22,-39.26],[-73.51,-38.28],[-73.59,-37.16],[-73.17,-37.12],[-72.55,-35.51],[-71.86,-33.91],[-71.44,-32.42],[-71.67,-30.92],[-71.37,-30.1],[-71.49,-28.86],[-70.9,-27.64],[-70.72,-25.71],[-70.4,-23.63],[-70.09,-21.39],[-70.16,-19.76],[-70.37,-18.35],[-69.86,-18.09],[-69.59,-17.58]];
function dibFlaco(g, o) {
  // lienzo 700 x 1500, pies en y = 1480; o: {expr, br, ap (apretado 0..1), look, bl}
  const kx = 3.0 * (1 - 0.42 * (o.ap ?? 0)), Y = (la) => 60 + (-17.5 - la) * 33.5, X = (lo, la) => 350 + ((lo + 70.9) * Math.cos(la * Math.PI / 180) + (la < -36 ? (-36 - la) * 0.085 : 0)) * 24 * kx;
  g.lineJoin = g.lineCap = "round";
  const linea = (pts, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(...pts[0]); if (pts.length === 3) g.quadraticCurveTo(...pts[1], ...pts[2]); else for (const q of pts.slice(1)) g.lineTo(...q); g.stroke(); };
  // piernas y zapatos
  for (const d of [-1, 1]) { linea([[352 + d * 34, 1190], [352 + d * 46, 1450]], 15, INK); g.fillStyle = "#c8281e"; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.ellipse(352 + d * 62, 1455, 42, 21, 0, 0, 7); g.fill(); g.stroke(); }
  const path = () => { g.beginPath(); SIL.forEach(([lo, la], i) => { const q = [X(lo, la), Y(la)]; i ? g.lineTo(...q) : g.moveTo(...q); }); g.closePath(); };
  path(); g.strokeStyle = INK; g.lineWidth = 26; g.stroke();
  const gr = g.createLinearGradient(0, 60, 0, 1230); for (const [a, c] of [[0, "#dd9d62"], [0.33, "#e6b878"], [0.46, "#b9c26a"], [0.6, "#5fa052"], [0.8, "#4f8f62"], [0.92, "#dfeaf4"], [1, "#ffffff"]]) gr.addColorStop(a, c); g.fillStyle = gr; g.fill();
  g.save(); path(); g.clip(); g.fillStyle = "rgba(255,255,255,0.92)"; for (let i = 0; i < 30; i++) { const la = -19 - i * 1.1, x = X(-70.9 + (la > -27 ? 3.1 : la > -36 ? 1.0 : -0.1), la), y = Y(la); g.beginPath(); g.moveTo(x - 30, y + 20); g.lineTo(x - 4, y - 22); g.lineTo(x + 24, y + 20); g.fill(); }
  g.fillStyle = "rgba(20,10,30,0.13)"; for (let i = 0; i < 46; i++) { const la = -18 - i * 0.78; g.fillRect(X(-71.6, la) - 60 + 90 * E.hash(i, 3), Y(la), 20 + 24 * E.hash(i, 4), 5); } g.restore();
  // brazos
  const by = Y(-29.5), L = X(-71.2, -29.5), R = X(-70.0, -29.5), B = o.br ?? "cae";
  const br = (x, d) => { const P = { cae: [[x, by], [x + d * 70, by + 120], [x + d * 58, by + 250]], jarra: [[x, by], [x + d * 150, by + 90], [x + d * 30, by + 190]], arriba: [[x, by], [x + d * 130, by - 20], [x + d * 150, by - 190]], encoge: [[x, by], [x + d * 90, by + 130], [x + d * 190, by + 10]] }[B]; linea(P, 15, INK); g.fillStyle = "#ffffff"; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.arc(...P[2], 20, 0, 7); g.fill(); g.stroke(); };
  br(L, -1); br(R, 1);
  // cara (en el Norte Grande, lo más ancho)
  const cx = X(-69.05, -22), cy = Y(-21.8), k = 1 - 0.18 * (o.ap ?? 0), ex = o.expr ?? "smile";
  for (const d of [-1, 1]) { const x = cx + d * 36 * k; g.fillStyle = "#ffffff"; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.ellipse(x, cy, 30 * k, o.bl ? 4 : ex === "shock" ? 41 : 34, 0, 0, 7); g.fill(); g.stroke(); if (!o.bl) { g.fillStyle = INK; g.beginPath(); g.arc(x + 12 * (o.look ?? 0) * k, cy + 3, ex === "shock" ? 9 : 13, 0, 7); g.fill(); } linea([[x - d * -26 * k, cy - (ex === "sad" ? 44 : 58)], [x - d * 22 * k, cy - (ex === "sad" ? 62 : 52)]], 10, INK); }
  g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); const my = cy + 72; if (ex === "smile") { g.moveTo(cx - 38 * k, my - 6); g.quadraticCurveTo(cx, my + 34, cx + 38 * k, my - 6); g.stroke(); } else if (ex === "grin") { g.moveTo(cx - 40 * k, my - 8); g.lineTo(cx + 40 * k, my - 8); g.quadraticCurveTo(cx, my + 56, cx - 40 * k, my - 8); g.fillStyle = "#7a1f24"; g.fill(); g.stroke(); } else if (ex === "shock") { g.ellipse(cx, my + 12, 17, 26, 0, 0, 7); g.fillStyle = "#7a1f24"; g.fill(); g.stroke(); } else { g.moveTo(cx - 32 * k, my + 16); g.quadraticCurveTo(cx, my - 16, cx + 32 * k, my + 16); g.stroke(); }
}
const flaco = (f, x, y, z, h, o = {}, ex = {}) => { const v = E.vivo(f, 9, 0.8), q = { expr: "smile", ...o, look: Math.round((o.look ?? 0) * 5) / 5, ap: Math.round((o.ap ?? 0) * 12) / 12, bl: v.blink > 0.5 }; const sq = (ex.sq ?? 0) + v.sq;
  return { key: "flaco" + JSON.stringify(q), cw: 700, ch: 1500, fx: (p, g) => dibFlaco(g, q), x, y: y - 0.013 * h + (ex.bob ?? 0) + v.bob, z, w: h * 700 / 1500 * (1 - 0.5 * sq), h: h * (1 + sq), rot: (ex.roll ?? 0) + v.roll * 1.6, shadow: true }; };

// ---------------------------------------------------------------- personajes
/** persona pose a pose: keys de E.poses + gestos [[cuadro, tipo, opciones]] */
const A = (f, P, outfit, seed, keys, gs = [], extra = {}) => {
  const q = E.poses(f, keys), g = E.mezclaGestos(E.vivo(f, seed, 0.4), { sq: q.sq, bob: q.bob, headTilt: q.opts.headTilt ?? 0, tilt: q.opts.tilt ?? 0, look: q.opts.look ?? 0 }, ...gs.map(([a, t, o]) => E.gesto(f, a, t, o)));
  const { opts: eo, ...ex } = extra;
  return { x: P[0], y: P[1], z: P[2], outfit, seed, s: 0.85, sq: g.sq, roll: g.roll, sx: g.sx, ...ex, bob: g.bob + (ex.bob ?? 0), opts: { mode: "stand", ...q.opts, blink: g.blink, tilt: g.tilt, headTilt: g.headTilt, look: E.clamp(g.look, -1, 1), nod: g.nod, ...eo } };
};
const PATRIOTA = { jacket: "#24407a", sleeves: true, cuello: "solapa", camisa: "#f4f1ea", cuelloCol: "#b8281f", buttons: "#e8c45a", hat: "shako", belt: "#f1efe6", cinturon: "#f1efe6", shoes: "#1a1416" };
const DIP_A = { jacket: "#2a2a34", sleeves: true, cuello: "solapa", camisa: "#f4f1ea", corbata: "#8a1f24", hat: "tophat", cap: "#1f1f26", moustache: "#5a3a22", shoes: "#141418" };
const DIP_B = { jacket: "#4a3a2e", sleeves: true, cuello: "solapa", camisa: "#f4f1ea", corbata: "#2f5a8a", hat: "tophat", cap: "#33281f", beard: "#6a6a70", build: "stout", shoes: "#141418" };
const SALITRE = { ...E.OFICIOS.minero1900, moustache: "#2a1d16" };
const MAPA = { ...E.LIGHTS.tarde, sunAz: 292, sunEl: 27, sun: "#ffd09a", sunI: 3.0, hemiI: 1.0, top: "#4a86cc", hor: "#f2d3a8", fog: [160, 900], bloom: 0.35 };
const ANTIGUO = { ...E.LIGHTS.tarde, sunAz: 292, sunEl: 32, sun: "#ffdca8", sunI: 2.9, hemiI: 1.0, hemiSky: "#e8d8b8", top: "#7a94a8", hor: "#f0d8a8", sat: 0.95, gain: [1.06, 1.0, 0.88], fog: [160, 900], bloom: 0.45 };
const CUMBRE = { ...E.LIGHTS.manana, sunAz: 38, sunEl: 32, sunI: 3.1, hemiI: 1.8, fog: [300, 3500] };
const PLAYA = { ...E.LIGHTS.tarde, sunAz: 318, sunEl: 26, sun: "#ffd7a0", sunI: 3.1, hemiI: 1.05, top: "#3f86d6", hor: "#f6d6ae", fog: [350, 4200] };
const P_ = (x, y, z) => [XD + x, y, z];
const RAPIDO = [[16, 66], [87, 101], [348, 378], [398, 438], [490, 531], [650, 694]];
const corte = (f, a, k = 0.45) => (f >= a && f < a + 4 ? k * (1 - (f - a) / 4) : 0);

// ================================================================= cuadro
export function frame(f) {
  const id = shotAt(f), actors = [], fx = [];
  let cam, light = MAPA, dof = { cInf: 0 }, flash = 0, shadow, bloom;
  const mapa = [1, 2, 3, 7, 8, 9, 10, 12, 14, 15].includes(id), setK = id === 4 || id === 5 || id === 6 ? "maqueta" : id === 11 ? "desierto" : id === 13 ? "cumbre" : id === 16 ? "playa" : "mapa";
  for (const k in W.sets) W.sets[k].visible = k === setK;
  void mapa;
  U.uLo.value = -99; U.uHi.value = 99; U.uViejo.value = 0; U.uBorde.value = 0; U.uLinea.value = -99; U.uAgua.value = 0; U.uT.value = f;
  if (setK === "mapa") {
    W.mar0.userData.flow(f, 0.0006, 0.0014); W.b1.userData.flap(f);
    W.hu.visible = W.rollo.visible = false; W.hc.visible = false; W.b1.visible = W.b1.userData.asta.visible = false; W.vaca.visible = W.vaca2.visible = false; W.barcos.forEach((b) => (b.visible = false)); W.nub.forEach((n, i) => { n.visible = id === 1 && f < 40 || id === 2 || id === 3 || id === 9 && f < 520 || id === 15; const zc = id === 1 ? 2 : id === 2 ? -12 : -7; n.position.set(-26 + i * 11 + f * 0.012, 7.5 + 2.6 * (i % 2) + i * 0.5, zc - 34 - (i % 3) * 7); });
  }
  const DPz = 2, DPx = -4.6; // Don Pancho sobre La Araucanía
  const piso = (x, z) => Math.max(0.05, hM(x, z));
  const bandera = (x, z, k) => { const y = piso(x, z); W.b1.visible = W.b1.userData.asta.visible = true; const q = Math.max(0.02, k); W.b1.scale.setScalar(q); W.b1.userData.asta.scale.setScalar(q); W.b1.userData.asta.position.set(x, y + 1.3 * q, z); W.b1.position.set(x + 0.575 * q, y + (2.6 - 0.383) * q, z); };

  if (id === 1) {
    const y = piso(DPx, DPz), P = [DPx, y, DPz];
    actors.push(A(f, P, E.DON_PANCHO, 4, [[0, { brazos: "celebra", expr: "grin", headTilt: -5 }], [13, { brazos: ["jarra", "senala"], expr: "smile", look: 0.6, headTilt: 7 }]], [[0, "aterriza"]]));
    if (f < 14) { fx.push(polvo(P[0] - 0.5, y, P[2] + 0.2, f / 14, 1.3)); fx.push(polvo(P[0] + 0.5, y, P[2] + 0.2, f / 14, 1.3)); }
    const k = E.smooth(E.prog(f, 14, 72)), n = W.hPts.length, m = Math.floor((1 - k) * (n - 1)); W.hu.visible = W.rollo.visible = true; W.hu.geometry.setDrawRange(0, (n - 1 - m) * 6);
    { const [x, z] = W.hPts[m]; W.rollo.position.set(x, 1.1, z); W.rollo.rotation.x = -k * 60; }
    if (f >= 38) fx.push(rotulo("4.270 km", -17, 0.6, -13, 21, (f - 38) / 9, { flat: true }));
    W.barcos.forEach((b, i) => { b.visible = true; b.scale.setScalar(2.2); b.position.set(-16 - i * 4, 0.05 * Math.sin(f / 9 + i), 14 - i * 11 - f * 0.03); b.rotation.set(0, Math.PI + 0.3, 0.05 * Math.sin(f / 11 + i)); });
    cam = E.camFromKeys([{ f: 0, pos: [P[0] - 0.7, y + 1.25, P[2] + 3.7], look: [P[0] + 0.1, y + 0.72, P[2]], fov: 44 }, { f: 13, pos: [P[0] - 0.8, y + 1.35, P[2] + 4.0], look: [P[0] + 0.05, y + 0.8, P[2]], fov: 44, ease: "lin" },
      { f: 68, pos: [-9, 104, 42], look: [-7, 0, 1], fov: 46, ease: "glide", via: [[P[0] - 2.5, y + 9, P[2] + 14], [-9, 46, 34]] }, { f: 87, pos: [-8.6, 107, 40], look: [-6.8, 0, 0.5], fov: 46, ease: "lin" }], f, { kicks: [{ f: 66, amp: 0.6 }] });
    dof = { at: [P[0], y + 1.2, P[2]], cInf: f < 22 ? 8 : 0 }; shadow = f < 26 ? [P[0], y, P[2], 12] : [-4, 0, 0, 62];
  } else if (id === 2) {
    const [z, a, b, c] = W.IL, y = piso(c, z), L = b - a;
    actors.push(A(f, [c, y, z], E.DON_PANCHO, 4, [[87, { brazos: "arriba", expr: "neutral" }], [94, { brazos: "encoge", expr: "nervous", look: -0.6, headTilt: -8 }], [118, { brazos: "encoge", expr: "shock", look: 0, headTilt: 6 }], [136, { brazos: "encoge", expr: "laugh", headTilt: -6 }]], [[86, "aterriza"], [119, "sorpresa"]], { bob: 2.2 * (1 - E.easeOut(E.prog(f, 86, 93))) }));
    if (f >= 92 && f < 108) for (const d of [-0.5, 0.5]) fx.push(polvo(c + d, y, z + 0.25, (f - 92) / 16, 1.1));
    W.hc.visible = f >= 99; W.hc.position.set((a + b) / 2, y + 0.42, z + 0.42); W.hc.scale.set(Math.max(0.02, E.back(E.prog(f, 99, 110), 1.4)), 1, 1);
    if (f >= 120) fx.push(rotulo("90 km", c, y + 2.2, z, 1.5, (f - 120) / 8));
    cam = E.camFromKeys([{ f: 87, pos: [c - 5.0, y + 3.4, z + 6.4], look: [c, y + 0.9, z], fov: 42 }, { f: 104, pos: [c - 1.6, y + 1.5, z + 4.5], look: [c, y + 0.95, z], fov: 42, ease: "out" }, { f: 150, pos: [c - 0.7, y + 1.45, z + 4.0], look: [c, y + 1.0, z], fov: 42, ease: "lin" }], f, { kicks: [{ f: 93, amp: 0.7 }, { f: 121, amp: 0.6 }] });
    dof = { at: [c, y + 1, z], cInf: 8 }; shadow = [c, y, z, 9]; flash = corte(f, 87); void L;
  } else if (id === 3) {
    // Don Pancho mira de arriba abajo al Flaco (Chile en persona)
    const z = -7, a = filaCL(z), x = a[0] + 0.55, y = piso(x, z), x2 = x + 1.15, y2 = piso(x2, z - 0.2);
    actors.push(A(f, [x, y, z + 0.3], E.DON_PANCHO, 4, [[150, { brazos: ["jarra", "menton"], expr: "neutral", look: 0.8, headTilt: 8, facing: 0.4 }], [170, { brazos: ["cabeza", "senala"], expr: "shock", look: 0.9, facing: 0.5, headTilt: -6 }], [185, { brazos: "encoge", expr: "nervous", look: 0, facing: 0.1, headTilt: 7 }]], [[170, "sorpresa"]]));
    const ent = E.back(E.prog(f, 153, 164), 1.6);
    fx.push(flaco(f, x2, y2 - 3.4 * (1 - ent), z - 0.2, 3.1, { expr: f < 171 ? "smile" : f < 184 ? "shock" : "sad", br: f < 171 ? "jarra" : "encoge", look: f < 184 ? -0.8 : 0 }, E.gesto(f, 172, "sorpresa")));
    if (f >= 174) fx.push(duda(x + 0.1, y + 2.35, z + 0.2, 0.5, (f - 174) / 9));
    cam = E.camFromKeys([{ f: 150, pos: [x + 0.2, y + 0.75, z + 5.2], look: [x + 0.62, y + 1.35, z], fov: 44 }, { f: 197, pos: [x + 0.8, y + 0.95, z + 4.7], look: [x + 0.62, y + 1.42, z], fov: 44, ease: "glide" }], f, { kicks: [{ f: 172, amp: 0.6 }] });
    dof = { at: [x + 0.5, y + 1.2, z], cInf: 9 }; shadow = [x, y, z, 8]; flash = corte(f, 150);
  } else if (id <= 6) {
    const kA = id < 6 ? 0.1 + 0.05 * E.prog(f, 285, 305) : 0.15 + 0.85 * E.back(E.prog(f, 307, 332), 1.1);
    setMaqueta(0, kA); W.mar.userData.flow(f, 0.0012, 0.003); W.flag.userData.flap(f);
    const sft = (f - 197) * 0.2; W.bas.offset.x = -sft / 16; W.fondo.offset.x = -sft / 16; W.lava.offset.set(f * 0.0006, f * 0.0004); W.r7.visible = false; W.rFosa.visible = false; W.rSud.visible = id === 4;
    W.bote.position.set(XD - 26, 0.15 + 0.12 * Math.sin(f / 13), -22); W.bote.rotation.set(0.04 * Math.sin(f / 17), 0.4, 0.05 * Math.sin(f / 11)); W.puntos.forEach((b) => (b.visible = false)); const gl = 0.6 + 0.8 * E.prog(f, 268, 280) + 0.3 * Math.sin(f / 3); W.cicMat.color.setRGB(gl, 0.24 * gl, 0.14 * gl);
    light = "tarde"; shadow = [XD - 20, -30, 0, 200];
    if (id === 4) { cam = E.camFromKeys([{ f: 197, pos: P_(60, 90, 230), look: P_(20, -10, -30), fov: 46 }, { f: 250, pos: P_(-40, 6, 190), look: P_(-28, -34, 0), fov: 46, ease: "glide" }], f); flash = corte(f, 197); }
    else if (id === 5) { cam = E.camFromKeys([{ f: 250, pos: P_(-150, 0, 150), look: P_(-120, -34, 0), fov: 46 }, { f: 305, pos: P_(-52, -8, 132), look: P_(-34, -44, 0), fov: 46, ease: "glide" }], f, { kicks: [{ f: 273, amp: 1.2 }] }); cam = shake(cam, 0.16 * E.prog(f, 273, 280), f, 3); }
    else { cam = E.camFromKeys([{ f: 305, pos: P_(70, 26, 190), look: P_(118, 8, -20), fov: 46 }, { f: 341, pos: P_(110, 40, 215), look: P_(140, 38, -20), fov: 48, ease: "out" }], f, { kicks: [{ f: 322, amp: 2.0 }] }); cam = shake(cam, 1.1 * (1 - E.prog(f, 318, 338)), f, 5); flash = corte(f, 305, 0.3);
      for (const [x, d] of [[80, 0], [104, 3], [140, 1], [196, 4], [230, 2]]) { const t = (f - 309 - d) / 22; if (t > 0 && t < 1) fx.push(polvo(XD + x, yTop(x, -3) - 6, 3, t, 46, [190, 170, 150])); } }
  } else if (id === 7) {
    // del mar a la pampa por encima de la muralla
    const z = -8, [a, b] = filaCL(z), yP = piso(b + 3.4, z), yV = yP;
    W.barcos.forEach((q, i) => { q.visible = i < 2; q.scale.setScalar(1); q.position.set(a - 0.7 - i * 0.5, 0.03 * Math.sin(f / 8 + i), z + 2.2 - i * 2.8); q.rotation.set(0, 0.5, 0.07 * Math.sin(f / 9 + i)); });
    W.vaca.visible = W.vaca2.visible = true; W.vaca.position.set(b + 1.35, piso(b + 1.35, z + 2.6), z + 2.6); W.vaca.rotation.y = 2.7; W.vaca.userData.anim(f, { modo: f < 374 ? "come" : "mira" }); W.vaca2.position.set(b + 1.9, piso(b + 1.9, z + 0.4), z + 0.4); W.vaca2.rotation.y = 0.5; W.vaca2.userData.anim(f + 20, { modo: "come" });
    W.nub.forEach((n, i) => { n.visible = true; n.position.set(b - 9 + i * 5 + f * 0.01, 6.2 + 1.2 * (i % 2), z - 26 - i * 5); });
    cam = E.camFromKeys([{ f: 341, pos: [a - 2.6, 1.7, z + 9.4], look: [b - 0.6, 0.55, z - 3], fov: 46 }, { f: 380, pos: [b - 0.1, 5.2, z + 8.8], look: [b + 0.15, 0.1, z - 1.0], fov: 46, ease: "glide" }, { f: 396, pos: [b + 0.2, 5.1, z + 8.0], look: [b + 0.3, 0.1, z - 1.0], fov: 46, ease: "lin" }], f);
    shadow = [b, 0.5, z, 13]; flash = corte(f, 341); dof = { at: [b + 3.3, yV + 0.4, z], cInf: 0 };
  } else if (id === 8 || id === 9) {
    // el mapa envejece y se enciende el tercio del medio
    U.uViejo.value = E.smooth(E.prog(f, 402, 432)); U.uBorde.value = f < 515 ? 0 : 1; const on = E.back(E.prog(f, 516, 533), 1.2), zA = -23.4, zB = 0.2, zm = (zA + zB) / 2;
    U.uLo.value = f < 515 ? 98 : zm + (zA - zm) * on; U.uHi.value = f < 515 ? 99 : zm + (zB - zm) * on;
    light = ["MAPA", "ANTIGUO", 0]; light = f < 417 ? MAPA : ANTIGUO;
    const zP = -7.2, xP = filaCL(zP)[2] - 0.3, y = piso(xP, zP);
    if (id === 8) { cam = E.camFromKeys([{ f: 396, pos: [2, 9, 6], look: [-1.6, 0, -8], fov: 46 }, { f: 445, pos: [-7, 98, 42], look: [-5.5, 0, 1], fov: 46, ease: "glide" }], f, { kicks: [{ f: 422, amp: 0.7 }] }); shadow = [-4, 0, 0, 62]; flash = corte(f, 396) + corte(f, 417, 0.6);
      W.barcos.forEach((b, i) => { b.visible = true; b.scale.setScalar(2.6); b.position.set(-17 - i * 3, 0, 10 - i * 12 - (f - 396) * 0.04); b.rotation.set(0, Math.PI + 0.2, 0.05 * Math.sin(f / 9 + i)); });
      if (f >= 422) fx.push(rotulo("1818", -19, 0.6, -14, 17, (f - 422) / 9, { flat: true, col: "#fff2cf" }));
    } else {
      actors.push(A(f, [xP, y, zP], PATRIOTA, 12, [[445, { brazos: "celebra", expr: "grin" }], [464, { brazos: ["jarra", "arriba"], expr: "laugh", look: 0.7, headTilt: 7 }], [480, { brazos: ["senala", "jarra"], expr: "smile", look: -0.7, headTilt: -5 }], [493, { brazos: "encoge", expr: "nervous", look: -0.4, headTilt: -8 }], [517, { brazos: ["jarra", "arriba"], expr: "grin", headTilt: 4 }]], [[445, "aterriza"], [464, "golpe"]]));
      actors.push(A(f, [xP - 1.05, piso(xP - 1.05, zP + 0.25), zP + 0.25], E.DON_PANCHO, 4, [[445, { brazos: ["cae", "menton"], expr: "neutral", look: 0.7, facing: 0.4 }], [468, { brazos: "boca", expr: "shock", look: 0.8, facing: 0.4, headTilt: -6 }], [484, { brazos: ["jarra", "explica"], expr: "smile", look: 0.8, facing: 0.4, headTilt: 7 }], [519, { brazos: "celebra", expr: "laugh", headTilt: -5 }]], [[520, "sorpresa"]], { y: Math.max(0.02, piso(xP - 1.05, zP + 0.25)) }));
      bandera(xP - 0.5, zP - 0.35, 0.82 * E.back(E.prog(f, 464, 476), 1.6)); if (f >= 473 && f < 489) fx.push(polvo(xP - 0.5, y, zP - 0.2, (f - 473) / 16, 1.2));
      cam = E.camFromKeys([{ f: 445, pos: [xP - 1.4, y + 1.3, zP + 5.8], look: [xP - 0.45, y + 0.85, zP], fov: 44 }, { f: 486, pos: [xP + 0.7, y + 1.6, zP + 4.6], look: [xP - 0.4, y + 0.9, zP], fov: 44, ease: "glide" }, { f: 532, pos: [xP - 5, 47, zP + 29], look: [xP - 1.5, 0, zP - 3], fov: 46, ease: "glide", via: [[xP - 0.5, 14, zP + 13]] }, { f: 549, pos: [xP - 4.6, 50, zP + 27], look: [xP - 1.5, 0, zP - 3], fov: 46, ease: "lin" }], f, { kicks: [{ f: 531, amp: 0.7 }] });
      dof = { at: [xP - 0.3, y + 1.1, zP], cInf: f < 488 ? 8 : 0 }; shadow = f < 498 ? [xP, y, zP, 11] : [-2, 0, -10, 34]; flash = corte(f, 445);
    }
  } else if (id === 10) {
    // vuelo rasante hacia el norte: el desierto se enciende
    const lo = E.lerp(-23.4, -43, E.smooth(E.prog(f, 566, 598))); U.uViejo.value = 1; U.uBorde.value = 1; U.uLo.value = lo; U.uHi.value = 0.2; light = ANTIGUO;
    cam = E.camFromKeys([{ f: 549, pos: [-6.5, 7.5, -9], look: [-0.5, 0, -21], fov: 48 }, { f: 601, pos: [-4.6, 9.5, -24], look: [1.6, 0, -34], fov: 48, ease: "glide" }], f, { kicks: [{ f: 591, amp: 0.6 }] });
    W.barcos.forEach((b, i) => { b.visible = true; b.scale.setScalar(0.9); b.position.set(-3.6 - i * 1.7, 0, -22 - i * 4 - (f - 549) * 0.09); b.rotation.set(0, Math.PI, 0.06 * Math.sin(f / 8 + i)); });
    shadow = [0, 0, -28, 30]; flash = corte(f, 549, 0.35);
  } else if (id === 11) {
    const v = W.gua.userData.vel("trota"), mk = "trota"; W.gua.position.x = XN - 5.4 + v * (f - 601); W.gua2.position.x = XN - 7.6 + v * (f - 601); W.gua.userData.anim(f, { modo: mk }); W.gua2.userData.anim(f + 9, { modo: mk });
    actors.push(A(f, [XN - 0.75, 0, 0.2], E.DON_PANCHO, 4, [[601, { brazos: ["jarra", "senala"], expr: "grin", look: -0.7, headTilt: 5 }], [615, { brazos: ["cabeza", "explica"], expr: "dazed", look: 0, headTilt: -7 }]], [[616, "sorpresa"]]));
    actors.push(A(f, [XN + 0.75, 0, -0.4], SALITRE, 15, [[601, { brazos: ["cae", "arriba"], expr: "smile", look: -0.4 }], [617, { brazos: ["jarra", "cae"], expr: "laugh", headTilt: 6 }]], [[617, "risa"]], { opts: { prop: ["shovel", 0.4, false] } }));
    for (let i = 0; i < 3; i++) { const t = ((f - 601 + i * 7) % 20) / 20; fx.push(polvo(W.gua.position.x - 0.8 - i * 0.7, 0, -4.7, t, 1.3)); }
    cam = E.camFromKeys([{ f: 601, pos: [XN - 1.9, 0.85, 6.0], look: [XN + 0.1, 1.35, -1], fov: 46 }, { f: 634, pos: [XN + 0.5, 1.15, 5.3], look: [XN, 1.35, -1], fov: 46, ease: "lin" }], f); light = "mediodia"; dof = { at: [XN, 1.2, 0], cInf: 6 }; shadow = [XN, 0, -3, 14]; flash = corte(f, 601);
  } else if (id === 12) {
    const hi = E.lerp(0.2, 45, E.smooth(E.prog(f, 647, 690))); U.uViejo.value = 1; U.uBorde.value = 1; U.uLo.value = -43; U.uHi.value = hi; light = ANTIGUO;
    W.barcos.forEach((b, i) => { b.visible = true; b.scale.setScalar(1.1); b.position.set(-9.5 - i * 1.6, 0, 4 + i * 6 + (f - 634) * 0.1); b.rotation.set(0, 0.2, 0.06 * Math.sin(f / 8 + i)); });
    const zd = 0.6, xd = filaCL(zd)[2] - 0.6, yd = piso(xd, zd);
    actors.push(A(f, [xd, yd, zd], E.DON_PANCHO, 4, [[634, { brazos: ["jarra", "arriba"], expr: "grin", look: -0.4, headTilt: 5 }], [646, { brazos: ["senala", "jarra"], expr: "laugh", look: -0.8, headTilt: -8 }]], [[646, "sorpresa"]]));
    cam = E.camFromKeys([{ f: 634, pos: [xd - 2.6, yd + 1.9, zd - 4.0], look: [xd + 0.1, yd + 0.85, zd], fov: 46 }, { f: 648, pos: [xd - 2.7, yd + 2.2, zd - 3.9], look: [xd + 0.05, yd + 0.85, zd + 0.2], fov: 46, ease: "lin" }, { f: 700, pos: [-14.5, 15, 13], look: [-6.4, 0, 30], fov: 48, ease: "glide", via: [[xd - 5, yd + 6, zd - 1]] }], f); shadow = f < 656 ? [xd, yd, zd, 12] : [-6, 0, 16, 34]; flash = corte(f, 634, 0.35);
  } else if (id === 13) {
    W.bc.userData.flap(f); W.ba.userData.flap(f + 9); const x = XC;
    actors.push(A(f, [x - 1.0, 0, -0.35], DIP_A, 31, [[700, { brazos: ["jarra", "cae"], expr: "neutral", look: 0.8, facing: 0.5 }], [722, { brazos: ["cae", "explica"], expr: "stern", look: 0.8, facing: 0.5, headTilt: 6 }], [747, { brazos: ["cae", "senala"], expr: "smile", look: 0.5, facing: 0.5, headTilt: 9 }], [766, { brazos: "celebra", expr: "grin", look: 0.2, facing: 0.2 }]], [[748, "asiente"], [766, "risa"]]));
    actors.push(A(f, [x + 1.0, 0, -0.35], DIP_B, 32, [[700, { brazos: "cruzados", expr: "stern", look: -0.8, facing: -0.5 }], [728, { brazos: ["menton", "jarra"], expr: "neutral", look: -0.8, facing: -0.5, headTilt: -7 }], [750, { brazos: ["senala", "cae"], expr: "smile", look: -0.5, facing: -0.5, headTilt: -9 }], [768, { brazos: "celebra", expr: "laugh", look: -0.2, facing: -0.2 }]], [[752, "asiente"], [769, "risa"]]));
    actors.push(A(f, [x, 0, -0.75], E.DON_PANCHO, 4, [[700, { brazos: "cae", expr: "smile", look: -0.7 }], [735, { brazos: ["jarra", "menton"], expr: "neutral", look: 0.7, headTilt: 7 }], [759, { brazos: "arriba", expr: "grin", headTilt: -5 }]], [[759, "sorpresa"]]));
    if (f >= 758 && f < 772) fx.push({ key: "sel" + Math.round(f), cw: 500, ch: 500, fx: (p, g) => S.fxDestello(p, g, Math.min(0.99, (f - 758) / 14), [255, 236, 150]), x, y: 1.05, z: 0.65, w: 1.8, h: 1.8, center: true, lit: false, soft: true });
    cam = E.camFromKeys([{ f: 700, pos: [x + 2.2, 2.7, 8.2], look: [x, 1.05, -0.6], fov: 44 }, { f: 748, pos: [x - 0.5, 1.75, 6.2], look: [x, 1.0, -0.4], fov: 44, ease: "glide" }, { f: 784, pos: [x + 0.4, 1.6, 5.7], look: [x, 1.0, -0.4], fov: 44, ease: "lin" }], f, { kicks: [{ f: 759, amp: 0.7 }] });
    light = CUMBRE; dof = { at: [x, 1.2, -0.4], cInf: 6 }; shadow = [x, 0, -1, 10]; flash = corte(f, 700);
  } else if (id === 14) {
    // la frontera salta de cumbre en cumbre y el agua corre a cada lado
    U.uLinea.value = E.lerp(-26, 20, E.smooth(E.prog(f, 772, 806))); U.uAgua.value = E.smooth(E.prog(f, 797, 822));
    const z = -8, b = filaCL(z)[1]; cam = E.camFromKeys([{ f: 784, pos: [b - 3.4, 6.6, z + 8.5], look: [b - 0.2, 0.6, z - 2.5], fov: 46 }, { f: 826, pos: [b + 0.6, 8.6, z + 6.8], look: [b + 0.1, 0.4, z - 2.2], fov: 46, ease: "glide" }], f); shadow = [b, 0, z - 3, 17]; flash = corte(f, 784, 0.35); bloom = 0.55;
  } else if (id === 15) {
    const z = -7, a = filaCL(z), x = a[0] + 0.45, y = piso(x, z), x2 = x + 1.25, ap = E.back(E.prog(f, 868, 876), 1.8);
    U.uBorde.value = 1; U.uViejo.value = 0;
    actors.push(A(f, [x, y, z + 0.35], E.DON_PANCHO, 4, [[826, { brazos: ["jarra", "arriba"], expr: "grin", look: 0.8, facing: 0.4 }], [847, { brazos: ["cae", "explica"], expr: "smile", look: 0.9, facing: 0.5, headTilt: 7 }], [868, { brazos: "encoge", expr: "laugh", look: 0.4, facing: 0.3, headTilt: -7 }]], [[826, "sorpresa"], [870, "risa"]]));
    fx.push(flaco(f, x2, piso(x2, z - 0.1), z - 0.1, 3.3 * (1 + 0.14 * ap), { expr: f < 847 ? "grin" : f < 868 ? "smile" : "shock", br: f < 847 ? "arriba" : f < 868 ? "jarra" : "encoge", look: f < 868 ? -0.6 : 0, ap }, E.mezclaGestos(E.gesto(f, 822, "aterriza"), E.gesto(f, 868, "sorpresa"))));
    if (f < 844) { const td = (f - 826) / 18; fx.push({ key: "dst" + Math.round(td * 18), cw: 500, ch: 500, fx: (p, g) => S.fxDestello(p, g, Math.min(0.99, td), [255, 236, 150]), x: x2, y: y + 1.9, z: z - 0.6, w: 5, h: 5, center: true, lit: false, soft: true }); }
    cam = E.camFromKeys([{ f: 826, pos: [x - 0.9, y + 0.6, z + 6.6], look: [x + 0.7, y + 1.65, z], fov: 44 }, { f: 860, pos: [x + 0.5, y + 0.95, z + 5.5], look: [x + 0.66, y + 1.6, z], fov: 44, ease: "out" }, { f: 893, pos: [x + 1.0, y + 1.1, z + 5.0], look: [x + 0.7, y + 1.65, z], fov: 44, ease: "lin" }], f, { kicks: [{ f: 827, amp: 0.8 }, { f: 869, amp: 0.6 }] });
    dof = { at: [x + 0.6, y + 1.2, z], cInf: 7 }; shadow = [x, y, z, 8]; flash = corte(f, 826, 0.7);
  } else {
    W.marP.userData.flow(f, 0.0008, -0.003); W.esp.forEach((m, i) => { const u = ((f / 80 + i / 3) % 1); m.position.z = 8.4 - 3.0 * E.smooth(Math.min(1, u * 1.5)) + 1.0 * E.smooth((u - 0.7) / 0.3); m.position.x = XP + 0.4 * Math.sin(f / 30 + i); m.material.opacity = Math.min(1, u * 5) * (1 - E.smooth((u - 0.65) / 0.35)); });
    W.pel.position.set(XP + 1.0, 0.24, 2.3); W.perro.userData.anim(f, { modo: "mira", giro: 0.3 });
    actors.push(A(f, [XP + 0.35, 0.02, 0.9], E.DON_PANCHO, 4, [[893, { brazos: "jarra", expr: "smile", look: 0.3 }], [911, { brazos: ["jarra", "arriba"], expr: "grin", look: -0.5, headTilt: -8 }], [927, { brazos: "celebra", expr: "shock", headTilt: 5 }], [934, { brazos: "celebra", expr: "grin", headTilt: -5 }]], [[927, "salto", { alto: 0.3 }]]));
    fx.push(flaco(f, XP - 1.15, 0.02, 0.15, 2.9, { expr: f < 925 ? "smile" : "grin", br: f < 925 ? "jarra" : "arriba", look: 0.6 }, E.gesto(f, 926, "sorpresa")));
    cam = E.camFromKeys([{ f: 893, pos: [XP - 1.8, 0.7, 11.0], look: [XP - 0.2, 1.5, 0], fov: 42 }, { f: 922, pos: [XP - 0.4, 1.35, 9.2], look: [XP - 0.35, 1.5, 0], fov: 41, ease: "glide" }, { f: 942, pos: [XP - 0.1, 1.4, 8.6], look: [XP - 0.35, 1.52, 0], fov: 41, ease: "lin" }], f, { kicks: [{ f: 929, amp: 0.5 }] });
    light = PLAYA; shadow = [XP, 0, -2, 16]; dof = { at: [XP, 1.2, 0.8], cInf: 2 }; flash = corte(f, 893);
  }
  const fr = Math.round(f), blur = RAPIDO.some(([a, b]) => fr >= a && fr <= b) ? 4 : undefined;
  return { cam, light, actors, fx, dof, flash, shadow, bloom, blur };
}
