// ¿Por qué en Año Nuevo salimos con una maleta vacía? Las lentejas vienen de Roma (una bolsa de cuero llena de lentejas
// que se regalaba deseando que se convirtieran en monedas); las doce uvas, según una historia, de los productores de
// Alicante que en 1909 tenían uvas de sobra; y la maleta... nadie sabe de dónde salió.
// 13 planos sincronizados con la voz de Rodrigo (words.json, 30 s). Look suave, cartas "rick", Don Pancho abre y cierra (bucle).
// Sets: calle de barrio chileno de noche con fuegos artificiales (x = 0), patio romano de tarde (x = 200),
// viñedo y mercado de Alicante a mediodía (x = 400) y biblioteca de historiadores de noche (x = 600).
import * as E from "/motor/web/engine.js";
import * as K from "/motor/web/kit3d.js";
import * as S from "/motor/web/suelos.js";
import { fxPuff, fxBurst } from "/motor/web/toonbase.js";
const { THREE } = E;

export const LOOK = "suave";
export const EXPO = 1.3;
export const TOTAL = 900; // 30 s de voz
const s = (f) => +(f / 30).toFixed(3);
export const CUES = [
  { t: 0.05, k: "whoosh", g: 0.6 }, { t: s(20), k: "pop", g: 0.5 }, { t: s(58), k: "whoosh" }, { t: s(88), k: "thunk", g: 0.6 },
  { t: s(114), k: "pop" }, { t: s(121), k: "ting", g: 0.6 }, { t: s(140), k: "ting", g: 0.6 }, { t: s(154), k: "whoosh" },
  { t: s(162), k: "pop" }, { t: s(190), k: "ting" }, { t: s(220), k: "whoosh" }, { t: s(253), k: "whoosh", g: 0.5 },
  { t: s(269), k: "pop" }, { t: s(297), k: "thunk", g: 0.6 }, { t: s(318), k: "whoosh" }, { t: s(325), k: "bubble", g: 0.5 },
  { t: s(357), k: "ting" }, { t: s(358), k: "pop" }, { t: s(383), k: "whoosh" }, { t: s(396), k: "pop", g: 0.6 },
  { t: s(422), k: "thunk", g: 0.6 }, { t: s(437), k: "whoosh" }, { t: s(467), k: "pop" }, { t: s(505), k: "pop", g: 0.4 },
  { t: s(520), k: "pop", g: 0.4 }, { t: s(535), k: "pop", g: 0.4 }, { t: s(548), k: "thunk" }, { t: s(565), k: "whoosh" },
  { t: s(603), k: "thunk" }, { t: s(605), k: "ting" }, { t: s(620), k: "whoosh" }, { t: s(629), k: "pop" },
  { t: s(668), k: "pop", g: 0.6 }, { t: s(688), k: "whoosh" }, { t: s(717), k: "thunk" }, { t: s(744), k: "pop" },
  { t: s(765), k: "whoosh" }, { t: s(812), k: "sting" }, { t: s(835), k: "whoosh" }, { t: s(882), k: "pop" },
];
export const MUSIC = { bpm: 112, stop: s(878), drone: true };

// ---------------------------------------------------------------- planos
const SH = [
  { id: 1, a: 0, b: 58 }, { id: 2, a: 58, b: 114 }, { id: 3, a: 114, b: 154 }, { id: 4, a: 154, b: 220 },
  { id: 5, a: 220, b: 318 }, { id: 6, a: 318, b: 383 }, { id: 7, a: 383, b: 437 }, { id: 8, a: 437, b: 565 },
  { id: 9, a: 565, b: 620 }, { id: 10, a: 620, b: 688 }, { id: 11, a: 688, b: 765 }, { id: 12, a: 765, b: 835 },
  { id: 13, a: 835, b: 900 },
];
const shotAt = (f) => { const fi = Math.max(0, Math.round(f)); return SH.find((q) => fi >= q.a && fi < q.b) || SH[SH.length - 1]; };

// ---------------------------------------------------------------- vestuario
const PANCHO = { ...E.DON_PANCHO, maleta: "#2e6fb0" };
const VECINOS = [
  { jacket: "#c0392b", pattern: "rayas", patCol: "#e8b0a8", hat: "hair", hair: "#2a1d16", hairStyle: "chasquilla", maleta: "#e0a030", shoes: "#1a1416" },
  { jacket: "#2f6a9a", dress: "#2f6a9a", pattern: "puntos", patCol: "#bcd8ef", hat: "hair", hair: "#5a3a22", hairStyle: "lado", maleta: "#c0392b", shoes: "#2a1d16" },
  { jacket: "#f4d03f", hat: "cap", cap: "#27ae60", maleta: "#6b4424", shoes: "#1a1416" },
  { jacket: "#8e44ad", dress: "#8e44ad", pattern: "cuadros", patCol: "#c9a0dc", hat: "hair", hair: "#d8b060", hairStyle: "lado", maleta: "#2e8b57", shoes: "#2a1d16" },
  { jacket: "#27ae60", pattern: "rayasH", patCol: "#a8e0b8", hat: "hair", hair: "#141012", hairStyle: "chasquilla", maleta: "#b0342c", build: "kid", shoes: "#1a1416" },
  { jacket: "#e67e22", hat: "hair", hair: "#c9c2b6", hairStyle: "lado", moustache: "#d8d2c8", maleta: "#1f2a44", build: "stout", shoes: "#1a1416" },
  { jacket: "#16a085", dress: "#16a085", hat: "hair", hair: "#7a3a1a", hairStyle: "chasquilla", maleta: "#f4d03f", shoes: "#2a1d16" },
];
// romanos: toga de lana con ribete, túnica, corona de laurel y sandalias
const ROMANO_A = { jacket: "#e8dcc4", toga: "#f6f0e2", togaTrim: "#8a2432", laurel: "#5f8a3c", hat: "hair", hair: "#2a1d16", hairStyle: "lado", shoes: "#8a5a34", sleeves: true };
const ROMANO_B = { jacket: "#c9a86a", toga: "#f2ead8", togaTrim: "#3a5a8a", laurel: "#6f9a44", hat: "hair", hair: "#7a7068", hairStyle: "chasquilla", beard: "#7a7068", shoes: "#8a5a34", sleeves: true, build: "stout" };
// productores de uva de 1909: camisa blanca, faja roja, delantal de lona manchado de uva, sombrero de paja
const PRODUCTOR = { jacket: "#f2ece0", sash: "#b0342c", apron: "#b9a27a", apronStain: "#5a2a5a", hat: "chupalla", cap: "#4a3424", moustache: "#2a1d16", shoes: "#3a2a1e", sleeves: true };
const PRODUCTOR2 = { jacket: "#e8e4d8", pattern: "rayas", patCol: "#c8c0b0", sash: "#2f4a7a", apron: "#a8946c", apronStain: "#4a2050", hat: "chupalla", cap: "#3a2a1e", shoes: "#3a2a1e", sleeves: true, build: "stout" };
const COMPRADORA = { jacket: "#3f2a4a", dress: "#3f2a4a", pattern: "puntos", patCol: "#a890b8", hat: "bonnet", cap: "#f0e2c8", shoes: "#1a1416" };
// historiadores: chaqueta de tweed, corbata de humita, anteojos redondos
const HIST_A = { jacket: "#7a6a4e", pattern: "cuadros", patCol: "#5e5038", bowtie: "#8a2432", glasses: "#1a1416", hat: "hair", hair: "#c9c2b6", hairStyle: "lado", moustache: "#d8d2c8", sleeves: true, buttons: "#3a2a1e", shoes: "#2a1d16" };
const HIST_B = { jacket: "#4a5a6a", pattern: "cuadros", patCol: "#3a4856", bowtie: "#d8b45a", glasses: "#3a2a1e", hat: "hair", hair: "#2a1d16", hairStyle: "chasquilla", beard: "#2a1d16", sleeves: true, shoes: "#1a1416", build: "stout" };
const HIST_C = { jacket: "#6a3a3a", dress: "#6a3a3a", pattern: "cuadros", patCol: "#552c2c", glasses: "#1a1416", hat: "hair", hair: "#8a8278", hairStyle: "lado", shoes: "#1a1416" };

// luz de la biblioteca: lámparas cálidas, noche afuera
const BIB = { ...E.LIGHTS.noche, sun: "#ffd7a6", sunI: 1.1, sunAz: 150, sunEl: 60, hemiSky: "#ffdcb4", hemiGround: "#5a3a26", hemiI: 0.95,
  card: "#ffe9d2", sat: 1.1, lift: [0.02, 0.01, 0.0], gain: [1.05, 0.98, 0.92], glow: 1, bloom: 0.6, bloomThr: 0.8, fog: [200, 2500] };

const W = {};
const M = (c, map, o) => K.mate(c, map, o);
const fitText = (g, t, px, maxW, font = "DejaVu Serif") => { let fs = px; g.font = `bold ${fs}px ${font}, serif`; while (g.measureText(t).width > maxW && fs > 8) { fs -= 2; g.font = `bold ${fs}px ${font}, serif`; } return fs; };
const placa = (tex, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), M("#ffffff", tex)); m.userData.nd = "hide"; return m; };
const caja = (w, h, d, mat, x, y, z, parent) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); (parent || E.root).add(m); m.castShadow = m.receiveShadow = true; return m; };
/** letrero pintado (texto en una o dos líneas) */
const letreroTex = (key, lineas, fondo, tinta, borde) => E.ctex(key, 1024, 512, (g, w, h) => {
  g.fillStyle = fondo; g.fillRect(0, 0, w, h); if (borde) { g.strokeStyle = borde; g.lineWidth = 26; g.strokeRect(24, 24, w - 48, h - 48); }
  g.fillStyle = tinta; g.textAlign = "center"; g.textBaseline = "middle";
  lineas.forEach((l, k) => { fitText(g, l, 220, w - 140, "DejaVu Sans"); g.fillText(l, w / 2, h * (lineas.length === 1 ? 0.52 : 0.31 + 0.4 * k)); });
  const r = E.rng(key.length * 5); g.fillStyle = "rgba(0,0,0,0.06)"; for (let i = 0; i < 400; i++) g.fillRect(r() * w, r() * h, 3, 3);
}, false);

// ---------------------------------------------------------------- objetos
/** maleta 3D de pie (frente a +z): cuerpo, correas, esquineros, asa, etiqueta; se abre con la tapa (abre 0..1) */
function maleta3D(col) {
  const gr = new THREE.Group();
  const cuero = M(col, null, { roughness: 0.6 }), corr = M("#6b4424"), oro = M("#d8b45a", null, { metalness: 0.6, roughness: 0.3 });
  const base = new THREE.Group(); gr.add(base);
  caja(0.62, 0.42, 0.11, cuero, 0, 0.21, -0.055, base);
  const tapa = new THREE.Group(); tapa.position.set(0, 0.0, 0); gr.add(tapa);
  caja(0.62, 0.42, 0.1, cuero, 0, 0.21, 0.05, tapa);
  for (const dx of [-0.17, 0.17]) caja(0.06, 0.43, 0.215, corr, dx, 0.21, 0, gr);
  for (const [px, py] of [[-0.3, 0.02], [0.3, 0.02], [-0.3, 0.4], [0.3, 0.4]]) caja(0.05, 0.05, 0.225, oro, px, py, 0, gr);
  const asa = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.016, 8, 16, Math.PI), corr); asa.position.set(0, 0.42, 0); gr.add(asa);
  const etq = E.ctex("etqMaleta", 256, 160, (g, w, h) => { g.fillStyle = "#f2e6c8"; g.fillRect(0, 0, w, h); g.strokeStyle = "#b0342c"; g.lineWidth = 10; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = "#1f2a44"; g.textAlign = "center"; g.textBaseline = "middle"; fitText(g, "2027", 90, w - 40, "DejaVu Sans"); g.fillText("2027", w / 2, h / 2 + 4); }, false);
  const e = placa(etq, 0.18, 0.11); e.position.set(0.05, 0.25, 0.102); tapa.add(e);
  const sello = new THREE.Mesh(new THREE.CircleGeometry(0.05, 18), M("#f4d03f")); sello.position.set(-0.08, 0.13, 0.102); sello.userData.nd = "hide"; tapa.add(sello);
  gr.userData.tapa = tapa; return E.add(gr);
}
/** plato hondo con lentejas (instancias) y cuchara */
function platoLentejas(parent, n = 140, seed = 3) {
  const gr = new THREE.Group();
  const prof = [[0.0, 0], [0.12, 0.0], [0.17, 0.05], [0.2, 0.09], [0.205, 0.095]].map(([r, y]) => new THREE.Vector2(r, y));
  const loza = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), M("#f4f0e6", null, { side: THREE.DoubleSide, roughness: 0.35 })); gr.add(loza);
  const borde = new THREE.Mesh(new THREE.TorusGeometry(0.203, 0.008, 6, 32), M("#2f5aa0")); borde.rotation.x = Math.PI / 2; borde.position.y = 0.095; gr.add(borde);
  const caldo = new THREE.Mesh(new THREE.CircleGeometry(0.175, 28).rotateX(-Math.PI / 2), M("#8a5a2e")); caldo.position.y = 0.07; gr.add(caldo);
  const geo = new THREE.SphereGeometry(0.012, 8, 5); geo.scale(1, 0.45, 1);
  const im = new THREE.InstancedMesh(geo, M("#a8743a", null, { roughness: 0.55 }), n), r = E.rng(seed), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
  for (let i = 0; i < n; i++) { const a = r() * 6.28, rr = Math.sqrt(r()) * 0.16; q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.8, r() * 6, (r() - 0.5) * 0.8));
    m4.compose(new THREE.Vector3(Math.cos(a) * rr, 0.075 + r() * 0.01, Math.sin(a) * rr), q, new THREE.Vector3(1, 1, 1)); im.setMatrixAt(i, m4); im.setColorAt(i, c.set(["#a8743a", "#9a6a34", "#b88246", "#8a5a2e"][i % 4])); }
  gr.add(im);
  for (let i = 0; i < 10; i++) { const z = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.012, 0.025), M(i % 2 ? "#e07a2a" : "#6a9a40")); z.position.set((r() - 0.5) * 0.24, 0.08, (r() - 0.5) * 0.24); gr.add(z); }
  const cu = new THREE.Group(); const mango = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.008, 0.025), M("#c0c4c8", null, { metalness: 0.8, roughness: 0.25 })); mango.position.x = 0.12; cu.add(mango);
  const pala = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), mango.material); pala.scale.set(1.2, 0.3, 0.9); cu.add(pala); cu.position.set(0.12, 0.11, 0.05); cu.rotation.z = -0.35; gr.add(cu);
  (parent || E.root).add(gr); return gr;
}
/** bolsa de cuero romana (escarcela) con cordón */
function bolsaCuero() {
  const gr = new THREE.Group(), cu = M("#ffffff", E.ctex("cuero", 128, 128, (g, w, h) => { g.fillStyle = "#6a4428"; g.fillRect(0, 0, w, h); const r = E.rng(4); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "30,18,10" : "140,100,60"},0.25)`; g.fillRect(r() * w, r() * h, 3, 2); } g.strokeStyle = "rgba(240,220,180,0.6)"; g.setLineDash([6, 6]); g.lineWidth = 2; g.beginPath(); g.moveTo(0, h * 0.55); g.lineTo(w, h * 0.55); g.stroke(); }), { roughness: 0.85 });
  const cuerpo = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 14), cu); cuerpo.scale.set(1, 0.85, 1); cuerpo.position.y = 0.13; gr.add(cuerpo);
  const cuello = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.1, 14), cu); cuello.position.y = 0.28; gr.add(cuello);
  const boca = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.05, 0.06, 14, 1, true), M("#7a4a2a", null, { side: THREE.DoubleSide })); boca.position.y = 0.35; gr.add(boca);
  const cord = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 6, 18), M("#d8b45a")); cord.rotation.x = Math.PI / 2; cord.position.y = 0.3; gr.add(cord);
  for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.12), cord.material); p.position.set(sx * 0.05, 0.24, 0.05); p.rotation.z = sx * 0.3; gr.add(p); }
  for (let i = 0; i < 6; i++) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.01, 0.06), M("#5a3a22")); const a = i * 1.05; st.position.set(Math.cos(a) * 0.16, 0.13, Math.sin(a) * 0.16); st.rotation.y = -a; gr.add(st); }
  return E.add(gr);
}
/** lentejas que caen de la bolsa y monedas de oro que las reemplazan (instancias que se mueven por cuadro) */
function granos(n, geo, mat) { const im = new THREE.InstancedMesh(geo, mat, n); im.castShadow = true; im.frustumCulled = false; E.root.add(im); return im; }
/** columna romana con estrías, basa y capitel */
function columna(x, z, h = 4.2, parent) {
  const est = E.ctex("estrias", 256, 64, (g, w, hh) => { g.fillStyle = "#efe6d4"; g.fillRect(0, 0, w, hh); for (let i = 0; i < 16; i++) { g.fillStyle = "#d4c8b0"; g.fillRect(i * 16, 0, 5, hh); } }, true);
  const gr = new THREE.Group(); gr.position.set(x, 0, z);
  const fuste = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, h, 20), M("#ffffff", est)); fuste.position.y = h / 2 + 0.2; gr.add(fuste);
  caja(0.75, 0.2, 0.75, M("#e6dcc6"), 0, 0.1, 0, gr); caja(0.8, 0.18, 0.8, M("#e6dcc6"), 0, h + 0.29, 0, gr);
  const vol = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.26, 0.18, 20), M("#efe6d4")); vol.position.y = h + 0.12; gr.add(vol);
  (parent || E.root).add(gr); return gr;
}
/** ánfora de greda */
function anfora(x, z, s = 1, yaw = 0) {
  const pts = [[0.0, 0], [0.04, 0.02], [0.14, 0.2], [0.2, 0.45], [0.16, 0.7], [0.07, 0.82], [0.06, 0.95], [0.08, 0.98]].map(([r, y]) => new THREE.Vector2(r, y));
  const t = E.ctex("greda", 128, 128, (g, w, h) => { g.fillStyle = "#c46a3a"; g.fillRect(0, 0, w, h); g.fillStyle = "#2a1610"; g.fillRect(0, 40, w, 6); g.fillRect(0, 70, w, 3); for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(i * 16 + 8, 58, 4, 0, 7); g.fill(); } }, true);
  const gr = new THREE.Group(); gr.position.set(x, 0, z); gr.rotation.y = yaw; gr.scale.setScalar(s);
  gr.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 20), M("#ffffff", t)));
  for (const sx of [-1, 1]) { const a = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.015, 6, 12, Math.PI), M("#b45e32")); a.position.set(sx * 0.09, 0.86, 0); a.rotation.z = sx * -Math.PI / 2; gr.add(a); }
  return E.add(gr);
}
/** ciprés (cono oscuro de follaje) */
function cipres(x, z, h = 6, seed = 1) {
  const gr = new THREE.Group(); gr.position.set(x, 0, z);
  const hoja = M("#ffffff", E.PAINT.leaves("#2f5a32"));
  for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.7 - i * 0.12, h * 0.45, 10), hoja); c.position.y = h * (0.3 + i * 0.18); c.rotation.y = seed + i; gr.add(c); }
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.8), M("#5a3a22")); tr.position.y = 0.4; gr.add(tr);
  return E.add(gr);
}
/** hilera de parras: postes, alambres, follaje y racimos morados */
function parras(x0, z, largo, seed) {
  const r = E.rng(seed), mad = M("#ffffff", E.PAINT.bark("#7a5a3a")), alam = M("#8a8a8a", null, { metalness: 0.5, roughness: 0.4 });
  for (let x = x0; x <= x0 + largo; x += 3) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.7, 6), mad); p.position.set(x, 0.85, z); p.rotation.z = (r() - 0.5) * 0.06; E.add(p); }
  for (const y of [0.8, 1.35]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, largo, 4), alam); w.rotation.z = Math.PI / 2; w.position.set(x0 + largo / 2, y, z); E.root.add(w); }
  for (let x = x0 + 0.6; x < x0 + largo; x += 1.5) S.arbusto(x, z, 0.55 + r() * 0.15, seed * 31 + Math.round(x * 3), { y: 0.75, flores: false });
  // racimos (instancias de uvas)
  const uva = new THREE.SphereGeometry(0.028, 8, 6), n = Math.floor(largo / 0.75) * 22, im = new THREE.InstancedMesh(uva, M("#5a2a6a", null, { roughness: 0.3 }), n);
  const m4 = new THREE.Matrix4(), c = new THREE.Color(); let k = 0;
  for (let x = x0 + 0.4; x < x0 + largo && k < n; x += 0.75) { const sz = r() < 0.5 ? 0.42 : -0.42, cx = x + (r() - 0.5) * 0.3, cy = 0.95 + r() * 0.2;
    for (let j = 0; j < 22 && k < n; j++) { const lay = Math.floor(j / 6); m4.makeTranslation(cx + (r() - 0.5) * 0.11 * (1 - lay * 0.2), cy - lay * 0.045, z + sz + (r() - 0.5) * 0.08); im.setMatrixAt(k, m4); im.setColorAt(k, c.set(["#5a2a6a", "#4a2058", "#6a3a7a", "#3e1a4a"][k % 4])); k++; } }
  im.count = k; E.root.add(im);
}
/** racimo grande (primer plano) */
function racimo(x, y, z, s = 1, col = "#5a2a6a") {
  const gr = new THREE.Group(); gr.position.set(x, y, z); gr.scale.setScalar(s); const r = E.rng(7);
  for (let j = 0; j < 40; j++) { const lay = Math.floor(j / 7), u = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), M(["#5a2a6a", "#4a2058", "#6a3a7a"][j % 3], null, { roughness: 0.25 }));
    const a = r() * 6.28, rr = 0.09 * (1 - lay * 0.14) * Math.sqrt(r()); u.position.set(Math.cos(a) * rr, -lay * 0.07, Math.sin(a) * rr); gr.add(u); }
  const tallo = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.015, 0.16), M("#6a5a2a")); tallo.position.y = 0.08; gr.add(tallo);
  const hoja = new THREE.Mesh(new THREE.CircleGeometry(0.14, 5), M("#4f8a35", null, { side: THREE.DoubleSide })); hoja.position.set(0.1, 0.12, 0); hoja.rotation.set(-0.6, 0.4, 0.3); gr.add(hoja);
  return E.add(gr);
}
/** estante de libros: lomos de colores con letras doradas */
function estante(x, z, w, h, yaw = 0, seed = 1) {
  const gr = new THREE.Group(); gr.position.set(x, 0, z); gr.rotation.y = yaw;
  const mad = M("#ffffff", E.PAINT.planks("#4a2a1a"));
  const lomos = E.ctex("lomos" + seed, 512, 256, (g, cw, ch) => { const r = E.rng(seed * 9); let x0 = 0; g.fillStyle = "#2a1610"; g.fillRect(0, 0, cw, ch);
    while (x0 < cw) { const bw = 14 + r() * 20, bh = ch * (0.7 + r() * 0.28); g.fillStyle = ["#8a2432", "#2f4a6a", "#3a5a3a", "#6a4a2a", "#7a6a3a", "#4a2a4a", "#a8742a"][Math.floor(r() * 7)];
      g.fillRect(x0, ch - bh, bw - 2, bh); g.fillStyle = "#d8b45a"; g.fillRect(x0 + 2, ch - bh + 14, bw - 6, 3); g.fillRect(x0 + 2, ch - 22, bw - 6, 3); x0 += bw; } }, true);
  lomos.repeat.set(w / 1.6, 1);
  caja(w, h, 0.42, mad, 0, h / 2, -0.21, gr);
  const filas = Math.floor(h / 0.5);
  for (let i = 0; i < filas; i++) { const p = placa(lomos, w - 0.12, 0.42); p.position.set(0, 0.28 + i * 0.5, 0.005); gr.add(p); caja(w, 0.04, 0.44, mad, 0, 0.06 + i * 0.5, -0.2, gr); }
  for (const sx of [-1, 1]) caja(0.06, h, 0.46, mad, sx * w / 2, h / 2, -0.19, gr);
  return E.add(gr);
}

// ---------------------------------------------------------------- sets
const XR = 200, XA = 400, XB = 600;
function setCalle() {
  // barrio chileno de noche: calle de asfalto, veredas, casas de un piso con ventanas encendidas, faroles y árboles
  E.tbox(500, 0.2, 200, M("#ffffff", E.PAINT.dirt("#6a665e")), 0, -0.12, -40, 0, 30);
  S.asfalto(0, 0, 90, 8, { linea: true });
  S.vereda(0, -5.2, 90, 2.4, { y: 0.16 });
  S.vereda(0, 5.2, 90, 2.4, { y: 0.16, pasto: false });
  const muros = ["#f1e4c8", "#e9c46a", "#a8d0c8", "#f4a6a0", "#c9d8a8", "#e8d0b0", "#b8c8e8", "#f2d0a0", "#d8b8d8", "#f1e4c8", "#e9c46a", "#a8d0c8"];
  for (let i = 0; i < 11; i++) S.casa(-40 + i * 8, -10.2, 7, 5, 3.0 + (i % 3) * 0.2, muros[i], ["#b4533a", "#8a3a2a", "#6a4a3a"][i % 3], 0, 0.16, 10 + i, { tipo: i % 2 ? "tablas" : "estuco", chimenea: i % 3 === 0 });
  // antejardines con reja
  for (let i = 0; i < 11; i++) { const x = -40 + i * 8; S.pasto(x, -7.2, 6.4, 1.6, { alto: 0.12, densidad: 14, color: "#4f7a3a" }); }
  for (const x of [-30, -14, 2, 18, 34]) S.arbol(x, -6.6, 0.8, Math.abs(x) + 3, {});
  W.faroles = [-12, 4, 20].map((x) => K.farol(x, -4.4, 4.4, 1));
  // casas del frente (se ven en los contraplanos)
  for (let i = 0; i < 9; i++) S.casa(-32 + i * 8, 13.0, 7, 5, 3.0, muros[(i + 4) % 12], "#7a3a2a", Math.PI, 0.16, 40 + i, { tipo: "estuco" });
  // mesa del patio de Don Pancho con mantel, plato de lentejas, uvas y copas
  const mesa = new THREE.Group(); mesa.position.set(8, 0.16, -5.4); W.mesa = mesa;
  const mt = E.ctex("mantelN", 128, 128, (g, w, h) => { g.fillStyle = "#f4efe2"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(240,190,40,0.7)"; for (let i = 0; i < 8; i += 2) { g.fillRect(i * 16, 0, 16, h); g.fillRect(0, i * 16, w, 16); } });
  const mm = M("#ffffff", mt); caja(1.3, 0.05, 0.8, mm, 0, 0.78, 0, mesa); caja(1.32, 0.22, 0.82, mm, 0, 0.67, 0, mesa);
  for (const [px, pz] of [[-0.55, -0.33], [0.55, -0.33], [-0.55, 0.33], [0.55, 0.33]]) caja(0.06, 0.56, 0.06, M("#5a3a22"), px, 0.28, pz, mesa);
  W.plato = platoLentejas(mesa); W.plato.position.set(-0.1, 0.805, 0.1);
  W.uvasMesa = racimo(0.0, 0, 0, 0.7); mesa.attach(W.uvasMesa); W.uvasMesa.position.set(0.38, 0.93, -0.12);
  for (const px of [-0.45, 0.25]) { const cp = new THREE.Group(); const v = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.005, 0.12, 12, 1, true), new THREE.MeshStandardMaterial({ color: "#e6f2f6", transparent: true, opacity: 0.4, side: THREE.DoubleSide }));
    v.position.y = 0.17; cp.add(v); const li = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.01, 0.08, 12), M("#f2d070")); li.position.y = 0.16; cp.add(li);
    const pie = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.1), v.material); pie.position.y = 0.06; cp.add(pie); cp.position.set(px, 0.805, -0.18); mesa.add(cp); }
  E.add(mesa);
  E.luz(8, 2.2, -4.0, "#ffcf90", 10, 7, { siempre: true });
  E.luz(3.0, 1.4, -3.6, "#ffcf90", 6, 4, { siempre: true });
  // guirnalda de ampolletas sobre el antejardín
  for (let i = 0; i < 18; i++) { const t = i / 17, x = 4 + t * 8, y = 2.6 - 0.35 * Math.sin(t * Math.PI);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), E.brillo(["#ff4a4a", "#ffd04a", "#4ad06a", "#4a9aff"][i % 4], 5, true)); b.position.set(x, y, -6.2); b.castShadow = false; E.root.add(b); }
  // maleta sola en la vereda (plano 10)
  W.maletaSola = maleta3D("#b0342c"); W.maletaSola.position.set(3.0, 0.16, -4.9);
  // letrero de la botillería de la esquina
  const bot = letreroTex("botil", ["FELIZ", "AÑO 2027"], "#1f2a44", "#f4d03f", "#f4d03f");
  const lb = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), E.brillo("#ffffff", 1.6, true)); lb.material.map = bot; lb.position.set(-6.0, 3.0, -7.65); lb.userData.nd = "hide"; E.root.add(lb);
}
function setRoma() {
  const X = XR;
  S.adoquines(X, -2, 34, 22, {});
  // pórtico del templo con columnas, entablamento y frontón
  for (let i = 0; i < 6; i++) columna(X - 6.25 + i * 2.5, -8);
  caja(15.5, 0.8, 1.4, M("#efe6d4"), X, 4.9, -8);
  const frt = new THREE.Shape([new THREE.Vector2(-8, 0), new THREE.Vector2(8, 0), new THREE.Vector2(0, 2.4)]);
  const fr = new THREE.Mesh(new THREE.ExtrudeGeometry(frt, { depth: 1.2, bevelEnabled: false }), M("#e6dcc6")); fr.position.set(X, 5.3, -8.6); E.add(fr);
  const ins = letreroTex("spqr", ["S·P·Q·R"], "#e6dcc6", "#6a4a2a", null);
  const pi = placa(ins, 4, 0.7); pi.position.set(X, 4.9, -7.29); E.root.add(pi);
  caja(16, 6, 6, M("#ffffff", E.PAINT.plaster("#e8d8b8")), X, 3, -12.5);
  const teja = M("#ffffff", E.PAINT.roof("#b4533a"));
  const tech = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-8.4, 0), new THREE.Vector2(8.4, 0), new THREE.Vector2(0, 2.6)]), { depth: 7.4, bevelEnabled: false }), teja); tech.position.set(X, 6, -16); E.add(tech);
  caja(16.4, 0.4, 3.6, M("#e6dcc6"), X, 0.2, -7.6); caja(16.8, 0.2, 4.2, M("#ddd2ba"), X, 0.05, -7.2);
  // casas romanas a los lados con techos de tejas y muros de estuco
  for (const [x, z, w, c] of [[X - 13, -4, 6, "#e9c49a"], [X + 13, -4, 6, "#d8b08a"], [X - 14, 4, 5, "#f0d8b0"], [X + 14, 4, 5, "#e0c090"]]) {
    caja(w, 3.2, 5, M("#ffffff", E.PAINT.plaster(c)), x, 1.6, z);
    const t = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-w / 2 - 0.3, 0), new THREE.Vector2(w / 2 + 0.3, 0), new THREE.Vector2(0, 1.2)]), { depth: 5.6, bevelEnabled: false }), teja); t.position.set(x, 3.2, z - 2.8); E.add(t);
    for (const dz of [-1.2, 1.2]) caja(0.06, 0.9, 0.7, M("#3a2a20"), x + (x < X ? w / 2 : -w / 2) + (x < X ? 0.02 : -0.02), 2.0, z + dz);
  }
  // fuente al centro y mesa de mármol con la bolsa
  const fu = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.7, 0.6, 28), M("#e6dcc6")); fu.position.set(X - 4.5, 0.3, -3.5); E.add(fu);
  W.aguaR = E.water(2.8, 2.8, X - 4.5, 0.58, -3.5, "#5aa7c9");
  const pf = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 1.6, 14), M("#efe6d4")); pf.position.set(X - 4.5, 0.8, -3.5); E.add(pf);
  const mesa = new THREE.Group(); mesa.position.set(X, 0, 0.2);
  const mar = M("#ffffff", E.ctex("marmol", 256, 256, (g, w, h) => { g.fillStyle = "#f2eee6"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(120,110,100,0.35)"; g.lineWidth = 2; const r = E.rng(5); for (let i = 0; i < 10; i++) { g.beginPath(); let x = r() * w, y = 0; g.moveTo(x, y); while (y < h) { x += (r() - 0.5) * 30; y += 20; g.lineTo(x, y); } g.stroke(); } }));
  caja(1.4, 0.08, 0.8, mar, 0, 0.82, 0, mesa); const pata = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 0.78, 14), mar); pata.position.y = 0.39; mesa.add(pata);
  caja(0.6, 0.06, 0.5, mar, 0, 0.03, 0, mesa);
  E.add(mesa); W.mesaR = [X, 0.86, 0.2];
  W.bolsa = bolsaCuero();
  // fuente de uvas e higos, ánforas, cipreses y arbustos
  for (const [x, z, s2, y] of [[X + 3.6, -5.6, 1.1, 0.3], [X + 4.2, -5.0, 0.9, 0.5], [X - 3.2, -6.2, 1.0, 0.0], [X + 6.5, 1.5, 1.2, 1.0], [X - 7.0, 2.0, 1.0, 2.0]]) anfora(x, z, s2, y);
  for (const [x, z] of [[X - 9.5, -9], [X + 9.5, -9], [X - 9, 6], [X + 9, 6]]) cipres(x, z, 6.5, x);
  for (const [x, z] of [[X - 6, -6.2], [X + 6, -6.2], [X - 2.5, -6.4], [X + 2.5, -6.4]]) S.arbusto(x, z, 0.8, Math.round(x * 2 + z), { flores: true });
  // monedas y lentejas (instancias) para el plano 6
  const lg = new THREE.SphereGeometry(0.022, 8, 5); lg.scale(1, 0.45, 1);
  W.lent = granos(90, lg, M("#a8743a", null, { roughness: 0.55 }));
  W.mon = granos(30, new THREE.CylinderGeometry(0.045, 0.045, 0.01, 18), M("#e8c050", null, { metalness: 0.85, roughness: 0.25 }));
}
function setAlicante() {
  const X = XA;
  S.tierra(X, -6, 60, 30, { color: "#b8946a", huellas: true, matas: true });
  for (let i = 0; i < 6; i++) parras(X - 24, -4 - i * 2.6, 30, 70 + i);
  // granero de piedra con letrero ALICANTE 1909
  const piedra = M("#ffffff", E.PAINT.stone("#d8c8a8"));
  caja(9, 4, 5, piedra, X + 14, 2, -10);
  const tg = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-4.8, 0), new THREE.Vector2(4.8, 0), new THREE.Vector2(0, 1.8)]), { depth: 5.6, bevelEnabled: false }), M("#ffffff", E.PAINT.roof("#b4533a"))); tg.position.set(X + 14, 4, -12.8); E.add(tg);
  caja(1.8, 2.6, 0.1, M("#ffffff", E.PAINT.planks("#6a4a2a")), X + 14, 1.3, -7.48);
  W.signo = new THREE.Group(); const st = letreroTex("alic", ["ALICANTE", "1909"], "#f2e6c8", "#6a2a3a", "#6a2a3a");
  const ps = placa(st, 3.0, 1.5); W.signo.add(ps); W.signo.position.set(X + 14, 3.3, -7.4); E.add(W.signo);
  // pila de cajas de uva (aparecen una a una: "uvas de sobra")
  W.cajas = [];
  const pos = [[X + 10.2, -6.6, 0], [X + 11.0, -6.6, 0], [X + 11.8, -6.6, 0], [X + 10.6, -6.6, 1], [X + 11.4, -6.6, 1], [X + 11.0, -6.6, 2], [X + 10.2, -5.8, 0], [X + 11.0, -5.8, 0], [X + 11.8, -5.8, 0], [X + 12.6, -6.6, 0], [X + 12.2, -6.6, 1], [X + 12.6, -5.8, 0]];
  for (const [x, z, n] of pos) { const c = S.caja(x, z, 1.0, (x * 7) % 0.3 - 0.15, n * 0.72, "#c8a070", n === 0 ? "UVAS" : null);
    const top = new THREE.Group(); for (let j = 0; j < 20; j++) { const u = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), M(["#5a2a6a", "#4a2058", "#6a3a7a"][j % 3])); u.position.set(((j % 5) - 2) * 0.12, 0.68 + Math.floor(j / 5) * 0.02, (Math.floor(j / 5) - 1.5) * 0.12); top.add(u); }
    c.add(top); W.cajas.push(c); }
  for (const [x, z] of [[X + 8.6, -7.0], [X + 8.9, -6.2]]) S.barril(x, z, 1.0, x, 0);
  S.cerco(X - 26, 2.5, X + 20, 2.5, { tipo: "tablas" });
  for (const [x, z] of [[X + 20, -14], [X + 5, -16], [X - 10, -17], [X + 24, -4]]) S.arbol(x, z, 1.0, Math.round(x + z), {});
  // puesto del mercado con toldo a rayas, cajas de uva y el letrero UVAS DE LA SUERTE
  const PX = X + 30, PZ = -2;
  const lona = M("#ffffff", E.ctex("toldo", 128, 128, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#f4efe2" : "#b0342c"; g.fillRect(i * 16, 0, 16, h); } }));
  caja(4, 0.08, 2.2, lona, PX, 2.6, PZ, null).rotation.x = 0.18;
  for (const [dx, dz] of [[-1.9, -1], [1.9, -1], [-1.9, 1], [1.9, 1]]) caja(0.08, 2.6, 0.08, M("#6a4a2a"), PX + dx, 1.3, PZ + dz);
  caja(3.8, 0.9, 1.0, M("#ffffff", E.PAINT.planks("#8a5a34")), PX, 0.45, PZ + 0.6);
  for (let i = 0; i < 4; i++) { W["rac" + i] = racimo(PX - 1.3 + i * 0.85, 1.05, PZ + 0.6, 1.2); }
  for (const [dx, dz] of [[-2.5, 0.5], [2.6, 0.4], [2.6, -0.5]]) S.caja(PX + dx, PZ + dz, 0.9, dx, 0, "#c8a070", "UVAS");
  W.banner = new THREE.Group(); const bt = letreroTex("suerte", ["UVAS DE", "LA SUERTE"], "#f4d03f", "#6a1a2a", "#6a1a2a");
  W.banner.add(placa(bt, 3.4, 1.7)); W.banner.position.set(PX, 3.6, PZ + 1.12); E.add(W.banner);
  const doce = letreroTex("doce", ["12 x 1"], "#f2e6c8", "#2a1610", "#2a1610");
  const pd = placa(doce, 0.8, 0.4); pd.position.set(PX + 1.2, 1.25, PZ + 1.12); E.root.add(pd);
  W.PX = PX; W.PZ = PZ;
}
function setBiblio() {
  const X = XB;
  S.tablas(X, -1, 12, 9, { y: 0, pilotes: false, seed: 4, cols: ["#6a3f26", "#5e3822", "#744628", "#5a3420"] });
  const pared = M("#ffffff", E.PAINT.plaster("#5a4a3a"));
  caja(12, 5, 0.2, pared, X, 2.5, -5.6); caja(0.2, 5, 9, pared, X - 6, 2.5, -1); caja(0.2, 5, 9, pared, X + 6, 2.5, -1);
  for (let i = 0; i < 4; i++) estante(X - 4.5 + i * 3, -5.25, 2.8, 4.2, 0, 3 + i);
  estante(X - 5.65, -2.2, 3.0, 4.0, Math.PI / 2, 9); estante(X + 5.65, -2.2, 3.0, 4.0, -Math.PI / 2, 11);
  // escritorio con lámpara verde, libros apilados, globo terráqueo y papeles
  const es = new THREE.Group(); es.position.set(X, 0, -1.4); const cao = M("#ffffff", E.PAINT.planks("#3a1d14"));
  caja(2.2, 0.08, 1.0, cao, 0, 0.8, 0, es); caja(2.2, 0.72, 0.06, cao, 0, 0.42, -0.46, es); for (const sx of [-1, 1]) caja(0.5, 0.76, 0.96, cao, sx * 0.83, 0.38, 0, es);
  const lam = new THREE.Group(); lam.position.set(-0.7, 0.84, -0.2);
  const pie = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.4), M("#d8b45a", null, { metalness: 0.6 })); pie.position.y = 0.2; lam.add(pie);
  const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.16, 0.12, 18, 1, true), M("#2f6a3a", null, { side: THREE.DoubleSide })); pan.position.y = 0.42; lam.add(pan);
  const amp = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), E.brillo("#ffe2a0", 6, true)); amp.position.y = 0.38; lam.add(amp); es.add(lam);
  for (let i = 0; i < 5; i++) caja(0.34, 0.06, 0.25, M(["#8a2432", "#2f4a6a", "#3a5a3a", "#6a4a2a", "#7a6a3a"][i]), 0.75, 0.87 + i * 0.065, -0.15 + (i % 2) * 0.02, es);
  const gl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), M("#ffffff", E.ctex("globo", 256, 128, (g, w, h) => { g.fillStyle = "#4a8ab8"; g.fillRect(0, 0, w, h); g.fillStyle = "#c9b878"; const r = E.rng(2); for (let i = 0; i < 14; i++) { g.beginPath(); g.ellipse(r() * w, 20 + r() * (h - 40), 10 + r() * 24, 8 + r() * 18, r(), 0, 7); g.fill(); } }))); gl.position.set(0.3, 1.08, -0.25); es.add(gl);
  const ag = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.008, 6, 24, Math.PI), M("#d8b45a")); ag.position.set(0.3, 1.08, -0.25); ag.rotation.z = Math.PI / 2; es.add(ag);
  for (let i = 0; i < 4; i++) { const pp = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.29).rotateX(-Math.PI / 2), M("#f4ead2")); pp.position.set(-0.2 + i * 0.08, 0.845 + i * 0.002, 0.15); pp.rotation.y = i * 0.3; es.add(pp); }
  E.add(es); W.escritorio = es;
  // libros que vuelan (plano 11) y el libro grande que se cierra de golpe
  W.libros = []; for (let i = 0; i < 6; i++) { const b = caja(0.3, 0.05, 0.22, M(["#8a2432", "#2f4a6a", "#3a5a3a", "#7a6a3a", "#4a2a4a", "#a8742a"][i]), 0, 0, 0); W.libros.push(b); }
  const libro = new THREE.Group(); const tap = M("#5a1a22"), hoja = M("#f4ead2");
  W.lTapaI = caja(0.32, 0.02, 0.44, tap, -0.16, 0, 0, libro); W.lTapaD = new THREE.Group(); libro.add(W.lTapaD); caja(0.32, 0.02, 0.44, tap, 0.16, 0, 0, W.lTapaD);
  caja(0.3, 0.03, 0.42, hoja, -0.15, 0.02, 0, libro); const hd = caja(0.3, 0.03, 0.42, hoja, 0.15, 0.02, 0, W.lTapaD);
  libro.position.set(X + 0.05, 0.86, -1.2); E.add(libro); W.libro = libro;
  // ventana con noche y fuegos lejanos, alfombra
  const vn = E.ctex("vBib", 256, 384, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#0b1430"); gr.addColorStop(1, "#243a6a"); g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = E.rng(3); for (let i = 0; i < 40; i++) { g.fillStyle = "#fff"; g.fillRect(r() * w, r() * h * 0.6, 2, 2); } });
  const v = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.0), new THREE.MeshBasicMaterial({ map: vn })); v.position.set(X - 5.88, 2.6, 1.6); v.rotation.y = Math.PI / 2; v.userData.nd = "hide"; E.root.add(v);
  const alf = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 3).rotateX(-Math.PI / 2), M("#ffffff", E.ctex("alfBib", 256, 192, (g, w, h) => { g.fillStyle = "#6a1e22"; g.fillRect(0, 0, w, h); g.strokeStyle = "#d8b45a"; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20); g.strokeStyle = "#2f4a6a"; g.lineWidth = 5; g.strokeRect(28, 28, w - 56, h - 56); }, false)));
  alf.position.set(X, 0.012, 0.3); alf.receiveShadow = true; E.root.add(alf);
  E.luz(X - 0.7, 1.4, -1.4, "#ffd08a", 14, 6, { siempre: true });
  E.luz(X, 3.6, 1.5, "#ffd9a8", 16, 10, { siempre: true });
}

export function build() {
  setCalle();
  setRoma();
  setAlicante();
  setBiblio();
}

// ---------------------------------------------------------------- efectos 2D
const puff = (x, y, z, t, w = 1.0) => ({ key: "puff" + Math.round(t * 20), cw: 300, ch: 260, fx: (p) => fxPuff(p, t), x, y, z, w, h: w * 0.87, soft: true, center: true });
const burst = (x, y, z, t, w = 1.6, col = "#fff3b0") => ({ key: "burst" + col + Math.round(t * 24), cw: 500, ch: 500, fx: (p) => fxBurst(p, t, col), x, y, z, w, h: w, center: true, lit: false });
const destello = (x, y, z, t, w = 1.2, col = [255, 236, 170]) => ({ key: "dest" + col.join("") + Math.round(t * 20), cw: 500, ch: 500, fx: (p, g) => S.fxDestello(p, g, t, col), x, y, z, w, h: w, soft: true, center: true, lit: false });
/** fuego artificial: anillo de chispas con estela que se abre y cae */
const COLS = [["#ff5a5a", "#ffd0d0"], ["#ffd04a", "#fff2b0"], ["#4ad0ff", "#d0f4ff"], ["#6aff8a", "#d8ffe0"], ["#ff7ae0", "#ffd8f4"]];
const artificio = (x, y, z, t, w, ci, seed) => ({ key: "art" + ci + "_" + seed + "_" + Math.round(t * 30), cw: 400, ch: 400, x, y, z, w, h: w, center: true, soft: true, lit: false,
  fx: (p, g) => { const [c1, c2] = COLS[ci % COLS.length], n = 22, r = 30 + 160 * (1 - (1 - t) ** 3), fall = 40 * t * t, a = t < 0.75 ? 1 : 1 - (t - 0.75) / 0.25;
    g.globalAlpha = Math.max(0, a); g.lineCap = "round";
    for (let i = 0; i < n; i++) { const an = (i / n) * Math.PI * 2 + seed, x1 = 200 + Math.cos(an) * r, y1 = 200 + Math.sin(an) * r + fall, x0 = 200 + Math.cos(an) * r * 0.55, y0 = 200 + Math.sin(an) * r * 0.55 + fall * 0.6;
      g.strokeStyle = c1; g.lineWidth = 6; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.fillStyle = c2; g.beginPath(); g.arc(x1, y1, 6, 0, 7); g.fill(); }
    if (t < 0.25) { g.fillStyle = "rgba(255,255,240,0.9)"; g.beginPath(); g.arc(200, 200, 40 * (1 - t * 4), 0, 7); g.fill(); }
    g.globalAlpha = 1; } });
/** cohetes que estallan cada tanto sobre el barrio */
function fuegos(f, fx, X0, intens = 1) {
  const per = Math.max(6, Math.round(14 / intens));
  for (let k = Math.floor((f - 40) / per); k <= Math.floor(f / per); k++) { if (k < 0) continue;
    const f0 = k * per, t = (f - f0) / 40; if (t < 0 || t > 1) continue;
    const h = E.hash(k, 3), h2 = E.hash(k, 9);
    fx.push(artificio(X0 - 16 + h * 32, 9 + h2 * 7, -22 - E.hash(k, 5) * 8, t, 7 + 6 * E.hash(k, 7), k, k * 0.7)); }
}
/** signo de pregunta */
const pregunta = (x, y, z, k) => ({ key: "preg" + Math.round(k * 10), cw: 200, ch: 260, x, y, z, w: 0.32 * Math.max(0.01, k), h: 0.42 * Math.max(0.01, k), center: true,
  fx: (p) => { p.stroke([[60, 80], [80, 30], [130, 26], [150, 70], [110, 120], [100, 170]], 26); p.stroke([[60, 80], [80, 30], [130, 26], [150, 70], [110, 120], [100, 170]], 14, "#ffd04a"); p.ell(100, 225, 18, 18, "#ffd04a", 7); } });
/** polilla que sale de la maleta vacía */
const polilla = (x, y, z, k, f) => ({ key: "pol" + (f % 4 < 2 ? 0 : 1), cw: 200, ch: 160, x, y, z, w: 0.22, h: 0.18, center: true,
  fx: (p) => { const up = f % 4 < 2; for (const sx of [-1, 1]) p.ell(100 + sx * 42, up ? 60 : 90, 40, up ? 30 : 18, "#c8b89a", 6, 0, 360, sx * (up ? -30 : 10)); p.ell(100, 85, 14, 30, "#8a7a62", 6); p.dot(94, 66, 4); p.dot(106, 66, 4); } });

// ---------------------------------------------------------------- utilidades de actores
const A = (f, P, outfit, seed, opts = {}, extra = {}) => {
  const id = E.idle(f, seed);
  return { x: P[0], y: P[1], z: P[2], outfit, seed, s: 0.85, bob: id.bob, ...extra,
    opts: { mode: "stand", expr: "neutral", blink: E.blinkAt(f, seed), tilt: id.tilt, headTilt: id.head, ...opts } };
};
const laughTilt = (f, k = 5) => k * Math.sin(f / 2.2);
const pop = (f, a, d = 10, sh = 2.2) => (f < a ? 0 : E.back(E.prog(f, a, a + d), sh));
/** corredor de perfil con maleta (va hacia +x); x0 = posición en f0 */
const corredor = (f, f0, x0, z, outfit, seed, v = 3.0, expr = "grin", y = 0, s2 = 0.85) => {
  const t = (f - f0) / 30, ph = (t * 2.6 + E.hash(seed, 2)) % 1;
  return { x: x0 + v * t, y, z, outfit, seed, s: outfit.build === "kid" ? 0.7 : s2, side: true, mirror: false, bob: 0,
    opts: { mode: "march", stride: 0.85, stomp: 1.3, phase: ph, expr, blink: E.blinkAt(f, seed), prop: "maleta" } };
};
/** vecinos corriendo por la calle (fondo y primer plano) */
function multitud(f, actors, xc, f0 = 0, skip = -1) {
  const filas = [[-2.6, 0], [-1.5, 1], [-0.4, 2], [0.8, 3], [1.9, 4], [2.6, 5], [-3.4, 6]];
  filas.forEach(([z, i]) => { if (i === skip) return; const off = (E.hash(i, 4) - 0.5) * 4.5;
    actors.push(corredor(f, f0, xc + off - 1.2 - E.hash(i, 1) * 1.2, z, VECINOS[i], 30 + i, 2.6 + E.hash(i, 6) * 0.8, ["grin", "laugh", "smile", "laugh", "grin", "smile_closed", "laugh"][i])); });
}

// ---------------------------------------------------------------- cuadro
export function frame(f) {
  const sh = shotAt(f), id = sh.id;
  const actors = [], fx = [];
  let cam, light = "noche", dof = { cInf: 0 }, flash = 0, shadow = [0, 0, 0, 10], bloom;
  // animación permanente
  for (const fa of W.faroles || []) if (fa.userData.anim) fa.userData.anim(f);
  // maleta sola: la tapa se abre en "vacía" del remate no; en el plano 10 se abre un poco con "maleta"
  const tapa = W.maletaSola.userData.tapa; tapa.rotation.x = 0;
  // bolsa romana: sobre la mesa; se desliza con "regalaba" (253) y salta con "bolsa" (269)
  const [mx, my, mz] = W.mesaR;
  const sl = E.smooth(E.prog(f, 250, 266)), bk = f >= 268 && f < 284 ? 0.25 * Math.sin(Math.PI * E.prog(f, 268, 284)) : 0, bb = f >= 296 && f < 308 ? 0.12 * Math.sin(Math.PI * E.prog(f, 296, 308)) : 0;
  W.bolsa.position.set(mx - 0.4 + 0.55 * sl, my + bk + bb, mz - 0.05); W.bolsa.scale.setScalar(1 + (f >= 268 && f < 282 ? 0.25 * Math.sin(Math.PI * E.prog(f, 268, 282)) : 0));
  W.bolsa.rotation.set(0, 0, f >= 318 ? -0.9 * E.smooth(E.prog(f, 318, 330)) : 0);
  // lentejas que salen de la bolsa (318-357) y se vuelven monedas (357+)
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1);
  const bx = W.bolsa.position.x + 0.2, by = W.bolsa.position.y + 0.12;
  const showL = id === 6 && f < 357, showM = id === 6 && f >= 355;
  W.lent.visible = showL; W.mon.visible = showM;
  if (showL) for (let i = 0; i < 90; i++) { const t0 = 322 + (i % 30) * 0.9, u = Math.max(0, (f - t0) / 30), a = E.hash(i, 1) * 6.28, rr = 0.05 + E.hash(i, 2) * 0.32;
    const ux = Math.min(u, 0.5) / 0.5, x = bx + Math.cos(a) * rr * ux + 0.12 * ux, y = Math.max(my + 0.01, by + 0.25 * Math.sin(Math.PI * Math.min(1, ux)) * (1 - ux) - 0.3 * u * u * 4), z = mz + Math.sin(a) * rr * ux * 0.6;
    q.setFromEuler(new THREE.Euler(i, i * 2, 0)); m4.compose(new THREE.Vector3(x, u > 0 ? y : -50, z), q, one); W.lent.setMatrixAt(i, m4); }
  W.lent.instanceMatrix.needsUpdate = true;
  if (showM) for (let i = 0; i < 30; i++) { const a = E.hash(i, 1) * 6.28, rr = 0.06 + E.hash(i, 2) * 0.3, jump = Math.max(0, Math.sin(Math.PI * E.prog(f, 357 + (i % 6), 371 + (i % 6))));
    q.setFromEuler(new THREE.Euler((E.hash(i, 3) - 0.5) * 0.4 + jump * i, f * 0.1 * jump, 0)); m4.compose(new THREE.Vector3(bx + 0.12 + Math.cos(a) * rr, my + 0.01 + 0.35 * jump * (0.6 + E.hash(i, 4)), mz + Math.sin(a) * rr * 0.6), q, new THREE.Vector3(1, 1, 1).multiplyScalar(f < 357 ? 0.01 : 1)); W.mon.setMatrixAt(i, m4); }
  W.mon.instanceMatrix.needsUpdate = true;
  // cajas de uva que aparecen ("uvas de sobra")
  W.cajas.forEach((c, i) => { const a = i < 4 ? 0 : 498 + (i - 4) * 6; const k = f < 437 ? 1 : i < 4 ? 1 : pop(f, a, 9); c.visible = k > 0.001; c.scale.setScalar(Math.max(0.001, k)); });
  // letrero ALICANTE 1909 (salta con "mil", 467)
  W.signo.scale.setScalar(id === 8 ? Math.max(0.001, f < 465 ? 0.001 : pop(f, 465, 10)) : 1);
  // letrero UVAS DE LA SUERTE: cae con "suerte" (603)
  W.banner.position.y = 3.6 + (f < 594 ? 3 : E.lerp(3, 0, E.easeIn(E.prog(f, 594, 603)))) + (f >= 603 ? 0.08 * Math.exp(-(f - 603) / 5) * Math.sin((f - 603) * 1.7) : 0);
  // libros que vuelan y libro grande que se cierra de golpe (717)
  W.lTapaD.rotation.z = f < 712 ? 0 : -Math.PI * E.easeIn(E.prog(f, 712, 717));
  W.lTapaD.position.x = 0; W.lTapaD.position.y = 0;
  W.libros.forEach((b, i) => { const t0 = 690 + i * 4, u = E.prog(f, t0, t0 + 16), on = id === 11 && f >= t0 && f < t0 + 16;
    b.visible = on; if (!on) return; const a = i * 1.1; b.position.set(XB + 0.6 * Math.cos(a) * (0.3 + u), 0.95 + 1.2 * Math.sin(Math.PI * u), -1.2 + 0.5 * Math.sin(a) * u); b.rotation.set(u * 6 + i, u * 4, u * 3); });

  if (id === 1 || id === 2 || id === 13) {
    // A medianoche, miles de chilenos salen corriendo con una maleta vacía (y el bucle del final)
    const isEnd = id === 13;
    const fl = isEnd ? f - 835 : f, xc = fl * 0.1 - 2;
    fuegos(f, fx, xc, isEnd ? 1.6 : 1.2);
    const pancho = corredor(f, isEnd ? 835 : 0, isEnd ? -1.2 : -2.0, isEnd ? 1.2 : 0.6, PANCHO, 4, 3.0, isEnd && f >= 878 ? "laugh" : "grin");
    actors.push(pancho);
    multitud(f, actors, isEnd ? -1.2 : -2.0, isEnd ? 835 : 0, isEnd ? 5 : -1);
    const px = pancho.x;
    if (id === 1) {
      cam = E.camFromKeys([
        { f: 0, pos: [px - 3.5, 5.2, 9.5], look: [px + 0.5, 1.4, -1], fov: 46 },
        { f: 58, pos: [px - 1.2, 2.0, 6.4], look: [px + 0.6, 1.2, 0], fov: 44, ease: "out" },
      ], f, { kicks: [{ f: 20, amp: 0.5 }] });
      dof = { at: [px, 1, 0.6], cInf: 3 };
    } else if (id === 2) {
      cam = E.camFromKeys([
        { f: 58, pos: [px - 0.4, 1.35, 3.7], look: [px + 0.15, 1.05, 0.6], fov: 42 },
        { f: 114, pos: [px + 0.2, 1.3, 3.2], look: [px + 0.1, 1.0, 0.6], fov: 42, ease: "lin" },
      ], f, { kicks: [{ f: 88, amp: 0.8 }] });
      dof = { at: [px, 1, 0.6], cInf: 10 };
    } else {
      cam = E.camFromKeys([
        { f: 835, pos: [px - 0.6, 1.4, 4.2], look: [px + 0.1, 1.1, 1.2], fov: 42 },
        { f: 880, pos: [px - 2.5, 3.2, 8.0], look: [px + 0.5, 1.4, -0.5], fov: 44, ease: "glide" },
        { f: 900, pos: [px - 3.5, 5.0, 9.5], look: [px + 0.5, 1.4, -1], fov: 46, ease: "lin" },
      ], f, { kicks: [{ f: 882, amp: 1.0 }] });
      dof = { at: [px, 1, 1.2], cInf: 6 };
      if (f >= 880 && f < 898) { fx.push(puff(px + 0.3, 0.55, 1.35, (f - 880) / 18, 0.7)); fx.push(polilla(px + 0.4 + (f - 880) * 0.02, 0.7 + (f - 880) * 0.03, 1.4, 1, f)); }
    }
    shadow = [px, 0, 0.5, 10];
  } else if (id === 3) {
    // Y nadie sabe por qué: Don Pancho se para y se encoge de hombros
    const P = [4.2, 0, 1.0];
    const expr = f < 121 ? "nervous" : f < 140 ? "dazed" : "shock";
    actors.push(A(f, P, PANCHO, 4, { expr, prop: "maleta", facing: 0.15, look: f < 121 ? -0.4 : 0.2, headTilt: f >= 121 ? 8 * Math.sin((f - 121) / 6) * Math.exp(-(f - 121) / 30) : 0 }));
    // vecinos pasan corriendo por detrás
    for (let i = 0; i < 4; i++) actors.push(corredor(f, 114, -2 - i * 1.6, -2.2 - (i % 2) * 0.9, VECINOS[i + 1], 31 + i, 3.2, "laugh", 0));
    if (f >= 121) fx.push(pregunta(P[0] - 0.4, 2.0 + 0.03 * Math.sin(f / 4), P[2], pop(f, 121, 8)));
    if (f >= 140) fx.push(pregunta(P[0] + 0.45, 2.15 + 0.03 * Math.sin(f / 4 + 1), P[2], pop(f, 140, 8)));
    fuegos(f, fx, 4, 1);
    cam = E.camFromKeys([
      { f: 114, pos: [P[0] + 0.6, 1.4, P[2] + 3.6], look: [P[0], 1.25, P[2]], fov: 42 },
      { f: 154, pos: [P[0] + 0.2, 1.5, P[2] + 2.8], look: [P[0], 1.3, P[2]], fov: 42, ease: "glide" },
    ], f, { kicks: [{ f: 121, amp: 0.6 }, { f: 140, amp: 0.6 }] });
    dof = { at: [P[0], 1.3, P[2]], cInf: 10 }; shadow = [P[0], 0, P[2], 6];
  } else if (id === 4) {
    // Las lentejas sí tienen explicación: la mesa del antejardín con el plato de lentejas
    const pw = new THREE.Vector3(); W.plato.getWorldPosition(pw);
    const P = [8.3, 0.16, -6.25];
    actors.push(A(f, P, PANCHO, 4, { expr: f < 190 ? "smile" : "grin", facing: -0.2, look: f < 190 ? -0.7 : 0.2, ...(f >= 190 ? { wave: 0.8 + 0.15 * Math.sin(f / 3) } : {}) }));
    const k = f >= 160 && f < 174 ? 1 + 0.15 * Math.sin(Math.PI * E.prog(f, 160, 174)) : 1; W.plato.scale.setScalar(k);
    if (f >= 160 && f < 176) fx.push(destello(pw.x, pw.y + 0.15, pw.z + 0.05, (f - 160) / 16, 0.7));
    if (f >= 190 && f < 206) fx.push(burst(pw.x + 0.4, pw.y + 0.6, pw.z, (f - 190) / 16, 0.8, "#ffe27a"));
    fuegos(f, fx, 8, 0.8);
    cam = E.camFromKeys([
      { f: 154, pos: [pw.x + 1.4, 1.9, pw.z + 3.2], look: [pw.x + 0.1, 1.2, pw.z - 0.5], fov: 44 },
      { f: 185, pos: [pw.x + 0.25, 1.35, pw.z + 1.05], look: [pw.x, 0.95, pw.z - 0.1], fov: 40, ease: "glide" },
      { f: 220, pos: [pw.x - 0.2, 1.4, pw.z + 1.25], look: [pw.x + 0.05, 1.05, pw.z - 0.2], fov: 40, ease: "glide" },
    ], f, { kicks: [{ f: 162, amp: 0.5 }, { f: 190, amp: 0.5 }] });
    dof = { at: [pw.x, pw.y + 0.1, pw.z], cInf: 12 }; shadow = [pw.x, 0, pw.z, 4];
  } else if (id === 5) {
    // en la antigua Roma se regalaba una bolsa de cuero llena de lentejas
    light = "tarde";
    const PA = [XR - 0.62, 0, -0.35], PB = [XR + 0.62, 0, -0.45];
    actors.push(A(f, PA, ROMANO_A, 51, { expr: f < 250 ? "smile" : f < 268 ? "grin" : "smile_closed", facing: 0.5, look: 0.6, ...(f >= 248 && f < 268 ? { wave: 0.3 } : {}) }));
    actors.push(A(f, PB, ROMANO_B, 52, { expr: f < 268 ? "neutral" : f < 296 ? "shock" : "grin", facing: -0.5, look: -0.6, headTilt: f >= 268 && f < 290 ? 6 * Math.sin((f - 268) / 3) * Math.exp(-(f - 268) / 12) : 0 }));
    const bw = W.bolsa.position;
    if (f >= 268 && f < 282) fx.push(burst(bw.x, bw.y + 0.25, bw.z + 0.1, (f - 268) / 14, 0.7));
    if (f >= 296 && f < 310) fx.push(puff(bw.x, bw.y + 0.05, bw.z + 0.15, (f - 296) / 14, 0.5));
    cam = E.camFromKeys([
      { f: 220, pos: [XR - 3, 7.5, 12], look: [XR, 3, -6], fov: 46 },
      { f: 252, pos: [XR - 0.8, 2.2, 5.0], look: [XR, 1.2, -0.3], fov: 44, ease: "glide" },
      { f: 318, pos: [XR + 0.1, 1.6, 3.9], look: [XR, 1.15, -0.2], fov: 42, ease: "glide" },
    ], f, { kicks: [{ f: 269, amp: 0.6 }] });
    dof = { at: [XR, 1.0, -0.2], cInf: f < 245 ? 2 : 8 }; shadow = [XR, 0, -1, 9];
  } else if (id === 6) {
    // deseando que se convirtieran en monedas
    light = "tarde";
    const PB = [XR + 0.55, 0, -0.7];
    actors.push(A(f, PB, ROMANO_B, 52, { expr: f < 355 ? "dazed" : "laugh", facing: -0.6, look: -0.8, headTilt: f >= 357 ? laughTilt(f, 4) : 0 }));
    actors.push(A(f, [XR - 0.45, 0, -0.75], ROMANO_A, 51, { expr: f < 357 ? "smile_closed" : "grin", facing: 0.6, look: 0.8 }));
    if (f >= 355 && f < 372) { fx.push(destello(mx + 0.2, my + 0.25, mz + 0.1, (f - 355) / 17, 1.1)); }
    if (f >= 357 && f < 361) flash = 0.5 * (1 - (f - 357) / 4);
    cam = E.camFromKeys([
      { f: 318, pos: [mx + 0.3, my + 0.9, mz + 2.0], look: [mx + 0.2, my + 0.35, mz], fov: 42 },
      { f: 383, pos: [mx + 0.2, my + 0.8, mz + 1.6], look: [mx + 0.2, my + 0.35, mz], fov: 42, ease: "glide" },
    ], f, { kicks: [{ f: 357, amp: 0.7 }] });
    dof = { at: [mx + 0.15, my + 0.1, mz], cInf: 12 }; shadow = [mx, 0, mz, 3];
  } else if (id === 7) {
    // Pero las doce uvas son más raras: dron sobre el viñedo de Alicante
    light = "mediodia";
    if (!W.racGrande) { W.racGrande = racimo(XA - 2.0, 1.25, 0.2, 2.2); }
    W.racGrande.visible = true; W.racGrande.rotation.y = f * 0.02;
    cam = E.camFromKeys([
      { f: 383, pos: [XA - 14, 6.5, 8], look: [XA - 4, 0.8, -6], fov: 46 },
      { f: 420, pos: [XA - 3.2, 1.6, 2.6], look: [XA - 2.0, 1.2, 0.2], fov: 42, ease: "glide" },
      { f: 437, pos: [XA - 2.6, 1.45, 1.7], look: [XA - 2.0, 1.15, 0.2], fov: 40, ease: "out" },
    ], f, { kicks: [{ f: 396, amp: 0.5 }, { f: 422, amp: 0.8 }] });
    if (f >= 420 && f < 434) fx.push(burst(XA - 2.0, 1.25, 0.4, (f - 420) / 14, 1.0, "#e8c8ff"));
    dof = { at: [XA - 2.0, 1.2, 0.2], cInf: f < 410 ? 2 : 10 }; shadow = [XA - 4, 0, -4, 12];
  } else if (id === 8) {
    // en 1909 los productores de Alicante tenían uvas de sobra
    light = "mediodia";
    if (W.racGrande) W.racGrande.visible = false;
    const P1 = [XA + 10.1, 0, -4.4], P2 = [XA + 12.3, 0, -4.3];
    const sobra = f >= 548;
    actors.push(A(f, P1, PRODUCTOR, 61, { expr: f < 496 ? "smile" : sobra ? "shock" : "nervous", facing: 0.4, look: f < 496 ? 0 : 0.8, ...(f >= 467 && f < 496 ? { wave: 0.9 + 0.15 * Math.sin(f / 3) } : {}) }));
    actors.push(A(f, P2, PRODUCTOR2, 62, { expr: sobra ? "dazed" : f < 496 ? "smile_closed" : "nervous", facing: -0.4, look: -0.8, headTilt: sobra ? 6 * Math.sin((f - 548) / 5) * Math.exp(-(f - 548) / 20) : 0 }));
    if (f >= 548 && f < 562) fx.push(puff(XA + 11.2, 1.2, -5.6, (f - 548) / 14, 1.6));
    for (let i = 4; i < W.cajas.length; i++) { const a = 498 + (i - 4) * 6; if (f >= a && f < a + 10) { const c = W.cajas[i].position; fx.push(puff(c.x, c.y + 0.4, c.z + 0.4, (f - a) / 10, 0.6)); } }
    cam = E.camFromKeys([
      { f: 437, pos: [XA + 6, 3.0, 4.5], look: [XA + 12, 2.2, -7], fov: 44 },
      { f: 480, pos: [XA + 9.5, 2.1, 1.6], look: [XA + 12.5, 2.2, -7], fov: 44, ease: "glide" },
      { f: 530, pos: [XA + 10.9, 1.8, 0.9], look: [XA + 11.2, 1.3, -5.0], fov: 46, ease: "glide" },
      { f: 565, pos: [XA + 11.2, 1.9, 1.6], look: [XA + 11.2, 1.3, -5.0], fov: 48, ease: "glide" },
    ], f, { kicks: [{ f: 467, amp: 0.5 }, { f: 548, amp: 1.0 }] });
    dof = { at: [XA + 11.2, 1.2, -5.2], cInf: 6 }; shadow = [XA + 11, 0, -5.5, 8];
  } else if (id === 9) {
    // y las vendieron como uvas de la suerte: el puesto del mercado
    light = "mediodia";
    const PX = W.PX, PZ = W.PZ;
    actors.push(A(f, [PX - 0.45, 0, PZ - 0.2], PRODUCTOR, 61, { expr: f < 603 ? "grin" : "laugh", facing: 0.3, look: 0.6, headTilt: f >= 603 ? laughTilt(f, 4) : 0, wave: 0.9 + 0.15 * Math.sin(f / 3) }));
    actors.push(A(f, [PX + 1.0, 0, PZ + 1.4], COMPRADORA, 63, { expr: f < 603 ? "neutral" : "shock", facing: -0.6, look: -0.6 }));
    if (f >= 603 && f < 620) { fx.push(destello(PX, 3.8, PZ + 1.3, (f - 603) / 17, 2.2)); }
    cam = E.camFromKeys([
      { f: 565, pos: [PX + 2.2, 1.9, PZ + 7.4], look: [PX + 0.2, 1.8, PZ], fov: 44 },
      { f: 620, pos: [PX + 0.6, 2.2, PZ + 7.4], look: [PX + 0.1, 2.2, PZ], fov: 48, ease: "glide" },
    ], f, { kicks: [{ f: 603, amp: 1.0 }] });
    dof = { at: [PX, 2.0, PZ + 1], cInf: 4 }; shadow = [PX, 0, PZ, 7];
  } else if (id === 10) {
    // ¿Y la maleta? Ahí viene lo mejor
    const m = W.maletaSola.position;
    tapa.rotation.x = f >= 629 && f < 645 ? 0.15 * Math.sin(Math.PI * E.prog(f, 629, 645)) : 0;
    if (f >= 629) fx.push(pregunta(m.x, m.y + 0.85 + 0.02 * Math.sin(f / 4), m.z + 0.1, pop(f, 629, 8)));
    if (f >= 660) actors.push(A(f, [m.x + 0.7, 0.16, m.z - 0.35], PANCHO, 4, { expr: f < 668 ? "smile" : "grin", facing: -0.3, look: -0.6, headTilt: -5 }, { x: m.x + 0.7 + 0.6 * (1 - E.easeOut(E.prog(f, 660, 670))) }));
    if (f >= 668 && f < 682) fx.push(burst(m.x + 0.35, 1.6, m.z, (f - 668) / 14, 0.9, "#ffe27a"));
    fuegos(f, fx, -2, 0.8);
    cam = E.camFromKeys([
      { f: 620, pos: [m.x - 0.5, 0.8, m.z + 2.5], look: [m.x, 0.5, m.z], fov: 40 },
      { f: 650, pos: [m.x - 0.2, 0.75, m.z + 1.6], look: [m.x, 0.5, m.z], fov: 40, ease: "glide" },
      { f: 688, pos: [m.x + 0.2, 1.35, m.z + 3.3], look: [m.x + 0.35, 1.15, m.z], fov: 42, ease: "out" },
    ], f, { kicks: [{ f: 629, amp: 0.6 }, { f: 668, amp: 0.7 }] });
    dof = { at: [m.x, 0.5, m.z], cInf: 10 }; shadow = [m.x, 0, m.z, 4];
  } else if (id === 11) {
    // nadie sabe de dónde salió. Ni un solo historiador.
    light = BIB;
    const reveal = f >= 732;
    const PA = [XB + 0.05, 0, -0.45];
    actors.push(A(f, PA, HIST_A, 71, { expr: f < 712 ? "stern" : f < 732 ? "shock" : "dazed", facing: 0, look: f < 712 ? -0.8 : 0.2, headTilt: f >= 717 && f < 735 ? -6 : f >= 744 ? 6 * Math.sin((f - 744) / 6) : 0 }));
    if (reveal) {
      actors.push(A(f, [XB - 0.64, 0, 0.55], HIST_B, 72, { expr: "dazed", facing: 0.4, look: 0.5, headTilt: -6 * Math.sin((f - 744) / 6) }, { x: XB - 0.64 - 0.8 * (1 - E.easeOut(E.prog(f, 732, 744))) }));
      actors.push(A(f, [XB + 0.64, 0, 0.6], HIST_C, 73, { expr: "nervous", facing: -0.4, look: -0.5 }, { x: XB + 0.64 + 0.8 * (1 - E.easeOut(E.prog(f, 734, 746))) }));
    }
    const lb = W.libro.position;
    if (f >= 717 && f < 731) fx.push(puff(lb.x, lb.y + 0.15, lb.z + 0.2, (f - 717) / 14, 0.9));
    if (f >= 744) for (const [dx, dl, dz] of [[-0.64, 0, 0.55], [0.05, 3, -0.45], [0.64, 6, 0.6]]) fx.push(pregunta(XB + dx, 2.05 + 0.03 * Math.sin(f / 4 + dx), dz, pop(f, 744 + dl, 8)));
    cam = E.camFromKeys([
      { f: 688, pos: [XB + 0.3, 1.75, 1.6], look: [XB, 1.15, -1.0], fov: 42 },
      { f: 716, pos: [XB + 0.1, 1.6, 1.05], look: [XB, 1.1, -1.0], fov: 40, ease: "glide" },
      { f: 731, pos: [XB, 1.6, 1.2], look: [XB, 1.1, -1.0], fov: 40, ease: "out" },
      { f: 748, pos: [XB, 1.85, 4.5], look: [XB, 1.3, -0.3], fov: 44, ease: "out" },
      { f: 765, pos: [XB, 1.9, 5.0], look: [XB, 1.3, -0.3], fov: 44, ease: "glide" },
    ], f, { kicks: [{ f: 717, amp: 1.0 }, { f: 744, amp: 0.5 }] });
    dof = { at: [XB, 1.2, -0.4], cInf: reveal ? 4 : 9 }; shadow = [XB, 0, -0.5, 6];
  } else if (id === 12) {
    // Y aun así, este treinta y uno, a medianoche: el cielo se llena de fuegos
    const P = [-1.0, 0, 1.0];
    actors.push(A(f, P, PANCHO, 4, { expr: f < 812 ? "smile" : "laugh", prop: "maleta", facing: 0.2, look: f < 790 ? 0.3 : -0.2, headTilt: f >= 812 ? laughTilt(f, 4) : 0 }));
    multitud(f, actors, -7, 765);
    fuegos(f, fx, -1, f < 812 ? 0.8 : 2.4);
    if (f >= 812) { for (let i = 0; i < 4; i++) fx.push(artificio(-14 + i * 9, 16 + (i % 2) * 5, -28, E.clamp01((f - 812 - i * 2) / 40), 12, i + 1, i)); }
    if (f >= 812 && f < 817) flash = 0.45 * (1 - (f - 812) / 5);
    cam = E.camFromKeys([
      { f: 765, pos: [P[0] + 0.4, 1.3, P[2] + 3.0], look: [P[0], 1.25, P[2]], fov: 42 },
      { f: 805, pos: [P[0] + 0.2, 1.1, P[2] + 3.6], look: [P[0] - 0.5, 3.5, P[2] - 6], fov: 46, ease: "glide" },
      { f: 835, pos: [P[0] - 0.4, 1.0, P[2] + 4.4], look: [P[0] - 1.0, 9.0, P[2] - 22], fov: 54, ease: "glide" },
    ], f, { kicks: [{ f: 812, amp: 1.2 }] });
    dof = { at: [P[0], 1.2, P[2]], cInf: 2 }; shadow = [P[0], 0, P[2], 8]; bloom = f >= 812 ? 0.9 : undefined;
  }
  return { cam, light, actors, fx, dof, flash, shadow, ...(bloom !== undefined ? { bloom } : {}) };
}
