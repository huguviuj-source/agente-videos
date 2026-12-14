// ¿Por qué en Chile Santa Claus se llama Viejito Pascuero? Cuentan que en la Navidad de 1905 el Bazar Alemán de los hermanos
// Krauss, en la Plaza de Armas de Santiago, puso en su vitrina un viejo de barba blanca y traje rojo; como en Chile a la Navidad
// le decían Pascua, la gente lo bautizó "Viejito Pascuero". Después pusieron a un actor y las otras jugueterías copiaron.
// Antes, los regalos los traían los Reyes Magos. 13 planos sincronizados con la voz de Rodrigo (words.json, 28,65 s).
// Look suave, cartas "rick", Don Pancho abre y cierra (bucle) en la Plaza de Armas de hoy, a pleno sol de diciembre.
// Sets: plaza de hoy al mediodía (x = 0), calle de 1905 con el bazar y dos jugueterías vecinas de tarde (x = 60),
// desierto de noche con los Reyes Magos y la estrella (x = 130).
import * as E from "/motor/web/engine.js";
import * as K from "/motor/web/kit3d.js";
import * as S from "/motor/web/suelos.js";
import * as AN from "/motor/web/animales.js";
import { fxBurst } from "/motor/web/toonbase.js";
const { THREE } = E;

export const LOOK = "suave";
export const EXPO = 1.3;
export const TOTAL = 860; // 28,65 s de voz
const s = (f) => +(f / 30).toFixed(3);
export const CUES = [
  { t: 0.05, k: "whoosh", g: 0.5 }, { t: s(20), k: "bubble", g: 0.5 }, { t: s(60), k: "whoosh", g: 0.6 }, { t: s(70), k: "squelch", g: 0.4 },
  { t: s(100), k: "pop" }, { t: s(114), k: "scrape", g: 0.6 }, { t: s(129), k: "whoosh" }, { t: s(148), k: "ting" },
  { t: s(196), k: "whoosh" }, { t: s(198), k: "ting", g: 0.6 }, { t: s(252), k: "pop" }, { t: s(288), k: "whoosh", g: 0.6 },
  { t: s(312), k: "pop", g: 0.6 }, { t: s(381), k: "whoosh" }, { t: s(418), k: "ting" }, { t: s(438), k: "ting", g: 0.6 },
  { t: s(465), k: "whoosh" }, { t: s(512), k: "pop" }, { t: s(531), k: "whoosh" }, { t: s(586), k: "ting" }, { t: s(590), k: "pop", g: 0.6 },
  { t: s(626), k: "creak", g: 0.6 }, { t: s(650), k: "pop" }, { t: s(668), k: "whoosh" }, { t: s(684), k: "pop" }, { t: s(697), k: "pop" },
  { t: s(715), k: "whoosh" }, { t: s(722), k: "ting", g: 0.5 }, { t: s(754), k: "pop" }, { t: s(778), k: "whoosh" }, { t: s(806), k: "squelch", g: 0.5 },
  { t: s(828), k: "whoosh" }, { t: s(842), k: "sting" }, { t: s(843), k: "thunk", g: 0.6 },
];
export const MUSIC = { bpm: 112, stop: s(828), drone: true };

// ---------------------------------------------------------------- planos
const SH = [
  { id: 1, a: 0, b: 60 }, { id: 2, a: 60, b: 129 }, { id: 3, a: 129, b: 196 }, { id: 4, a: 196, b: 288 },
  { id: 5, a: 288, b: 381 }, { id: 6, a: 381, b: 465 }, { id: 7, a: 465, b: 531 }, { id: 8, a: 531, b: 626 },
  { id: 9, a: 626, b: 668 }, { id: 10, a: 668, b: 715 }, { id: 11, a: 715, b: 778 }, { id: 12, a: 778, b: 828 },
  { id: 13, a: 828, b: 860 },
];
const shotAt = (f) => { const fi = Math.max(0, Math.round(f)); return SH.find((q) => fi >= q.a && fi < q.b) || SH[SH.length - 1]; };

// ---------------------------------------------------------------- vestuario
// Viejito Pascuero: traje rojo de lana con botones, cinturón negro, barba y bigote blancos, gorro con piel y pompón
const PASCUERO = { jacket: "#c8262c", sleeves: true, tejido: "punto", hat: "pascuero", cap: "#c8262c", beard: "#f8f6f0", beardStyle: "nube", moustache: "#f8f6f0", buttons: "#f2ece0", cinturon: "#1a1416", build: "stout", shoes: "#1a1416" };
const PASC_B = { ...PASCUERO, cap: "#b01e2a", jacket: "#b01e2a", hatSide: -1 };
// hermanos comerciantes de 1905: camisa con cuello, chaleco, delantal de vendedor, bigote
const HNO_A = { jacket: "#f1ede2", sleeves: true, chaleco: "#3a2a22", apron: "#efe8d6", cuello: "camisa", cuelloCol: "#f8f6f0", moustache: "#5a3a22", hat: "hair", hair: "#5a3a22", hairStyle: "lado", build: "stout", shoes: "#1a1416" };
const HNO_B = { jacket: "#e8e2d2", sleeves: true, chaleco: "#2f3a2a", apron: "#efe8d6", cuello: "camisa", cuelloCol: "#f8f6f0", moustache: "#7a5a3a", glasses: "#1a1416", bowtie: "#8a2432", hat: "hair", hair: "#7a5a3a", hairStyle: "chasquilla", shoes: "#1a1416" };
// gente de 1905: señoras con vestido largo y sombrero, niños con traje de marinero, caballero con sombrero
const SRA_A = { jacket: "#3f2a4a", dress: "#3f2a4a", pattern: "puntos", patCol: "#a890b8", hat: "bonnet", cap: "#e8dcc4", shoes: "#1a1416" };
const SRA_B = { jacket: "#2f5a4a", dress: "#2f5a4a", pattern: "cuadros", patCol: "#24483a", hat: "hair", hair: "#5a3a22", hairStyle: "lado", shoes: "#1a1416" };
const NINO_A = { jacket: "#2f4a6a", sleeves: true, cuello: "marinero", hat: "marinero", build: "kid", shoes: "#1a1416" };
const NINO_B = { jacket: "#f4f2ec", sleeves: true, cuello: "marinero", hat: "hair", hair: "#3a2a1e", hairStyle: "chasquilla", build: "kid", shoes: "#3a2a1e" };
const NINA_A = { jacket: "#b0344a", dress: "#b0344a", pattern: "puntos", patCol: "#f4d6dc", hat: "hair", hair: "#2a1d16", hairStyle: "lado", build: "kid", shoes: "#1a1416" };
const NINA_B = { jacket: "#e3b64a", dress: "#e3b64a", pattern: "cuadros", patCol: "#c99a3a", hat: "bonnet", cap: "#f4f2ec", build: "kid", shoes: "#3a2a1e" };
const CAB = { jacket: "#2a2a34", sleeves: true, cuello: "solapa", camisa: "#f4f1ea", corbata: "#8a2432", hat: "tophat", moustache: "#3a2a1e", shoes: "#1a1416" };
// Reyes Magos: corona, capa (poncho) con ribete dorado
const REY_A = { jacket: "#6a2a8a", sleeves: true, poncho: "#4a1d6a", ponchoStripe: "#e3b64a", ponchoTrim: "#e3b64a", hat: "corona", beard: "#e8e4dc", moustache: "#e8e4dc", shoes: "#3a2a1e" };
const REY_B = { jacket: "#2a6a4a", sleeves: true, poncho: "#1d4a34", ponchoStripe: "#e3b64a", ponchoTrim: "#e3b64a", hat: "corona", gema: "#2a8a5a", beard: "#3a2a1e", moustache: "#3a2a1e", skin: "#c99067", shoes: "#3a2a1e" };
const REY_C = { jacket: "#b8742a", sleeves: true, poncho: "#8a4a1a", ponchoStripe: "#f2ece0", ponchoTrim: "#e3b64a", hat: "corona", gema: "#2a6ab8", moustache: "#2a1d16", skin: "#ecd0b6", shoes: "#3a2a1e" };

// ---------------------------------------------------------------- luces
const SOL = { ...E.LIGHTS.mediodia, sunI: 3.0, sun: "#fff1d0", sat: 1.15, gain: [1.06, 1.0, 0.94], bloom: 0.5, bloomThr: 1.1 };
const T05 = { ...E.LIGHTS.tarde, sun: "#ffd2a0", sunI: 2.4, sunAz: 235, sunEl: 32, sat: 1.05, lift: [0.03, 0.02, 0.0], gain: [1.06, 0.99, 0.9], glow: 0.6, bloom: 0.5, bloomThr: 1.0 };
const NOC = { ...E.LIGHTS.noche, glow: 1, bloom: 0.8, bloomThr: 0.7 };

const W = {};
const M = (c, map, o) => K.mate(c, map, o);
const fitText = (g, t, px, maxW, font = "DejaVu Serif") => { let fs = px; g.font = `bold ${fs}px ${font}, serif`; while (g.measureText(t).width > maxW && fs > 8) { fs -= 2; g.font = `bold ${fs}px ${font}, serif`; } return fs; };
const placa = (tex, w, h, basic = false) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic ? new THREE.MeshBasicMaterial({ map: tex }) : M("#ffffff", tex)); m.userData.nd = "hide"; return m; };
const caja = (w, h, d, mat, x, y, z, parent) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); (parent || E.root).add(m); m.castShadow = m.receiveShadow = true; return m; };
const cil = (rt, rb, h, mat, x, y, z, parent, seg = 16) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.position.set(x, y, z); (parent || E.root).add(m); m.castShadow = m.receiveShadow = true; return m; };
const bola = (r, mat, x, y, z, parent) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat); m.position.set(x, y, z); (parent || E.root).add(m); m.castShadow = true; return m; };

// ---------------------------------------------------------------- texturas
const papel = (key, base, dib) => E.ctex(key, 256, 256, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h); g.fillStyle = dib;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const cx = 32 + i * 64, cy = 32 + j * 64 + (i % 2) * 32; g.beginPath(); for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * 2.513; g.lineTo(cx + Math.cos(a) * 12, cy + Math.sin(a) * 12); const b = a + 1.256; g.lineTo(cx + Math.cos(b) * 5, cy + Math.sin(b) * 5); } g.fill(); }
});
const letrero = (key, txt, fondo, letra, sub) => E.ctex(key, 1024, 160, (g, w, h) => {
  g.fillStyle = fondo; g.fillRect(0, 0, w, h); g.strokeStyle = letra; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28);
  g.fillStyle = letra; g.textAlign = "center"; g.textBaseline = "middle"; fitText(g, txt, 96, w - 120); g.fillText(txt, w / 2, sub ? h * 0.42 : h / 2 + 4);
  if (sub) { g.font = "bold 30px DejaVu Serif, serif"; g.fillText(sub, w / 2, h * 0.8); }
  for (const x of [40, w - 40]) { g.beginPath(); g.arc(x, h / 2, 12, 0, 7); g.fill(); }
}, false);
const tamborTex = E.ctex("tambor", 128, 64, (g, w, h) => { g.fillStyle = "#c0262a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#f2d27a"; g.lineWidth = 4; g.beginPath(); for (let x = 0; x <= w; x += 16) g.lineTo(x, (x / 16) % 2 ? 8 : h - 8); g.stroke(); g.fillStyle = "#f4f2ec"; g.fillRect(0, 0, w, 6); g.fillRect(0, h - 6, w, 6); });
const regaloTex = (key, c1, c2) => E.ctex(key, 128, 128, (g, w, h) => { g.fillStyle = c1; g.fillRect(0, 0, w, h); g.fillStyle = c2; g.fillRect(w / 2 - 10, 0, 20, h); g.fillRect(0, h / 2 - 10, w, 20); g.fillStyle = "rgba(255,255,255,0.18)"; for (let i = 0; i < 6; i++) g.fillRect(8 + i * 20, 10 + (i % 2) * 40, 6, 6); });

// ---------------------------------------------------------------- objetos
function regalo(x, y, z, s, c1, c2, parent, yaw = 0) {
  const gr = new THREE.Group(); gr.position.set(x, y, z); gr.rotation.y = yaw;
  caja(s, s * 0.8, s, M("#ffffff", regaloTex("reg" + c1 + c2, c1, c2)), 0, s * 0.4, 0, gr);
  for (const sx of [-1, 1]) { const l = new THREE.Mesh(new THREE.TorusGeometry(s * 0.16, s * 0.05, 6, 12), M(c2)); l.position.set(sx * s * 0.14, s * 0.86, 0); l.rotation.set(0, 0, sx * 0.6); gr.add(l); }
  (parent || E.root).add(gr); return gr;
}
/** arbolito de pascua: conos de pino con bolitas que brillan y estrella en la punta */
function arbolito(x, y, z, h, parent) {
  const gr = new THREE.Group(); gr.position.set(x, y, z); const pino = M("#ffffff", E.PAINT.leaves ? E.PAINT.leaves("#2f6a3a") : null);
  cil(h * 0.05, h * 0.06, h * 0.2, M("#5a3420"), 0, h * 0.1, 0, gr, 8);
  for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(h * (0.34 - i * 0.07), h * 0.34, 14), pino); c.position.y = h * (0.3 + i * 0.17); c.castShadow = true; gr.add(c); }
  const cols = ["#ff4a4a", "#ffd04a", "#6ab8ff", "#ff9adf", "#f4f2ec"];
  for (let i = 0; i < 16; i++) { const t = i / 16, yy = h * (0.25 + 0.65 * t), r = h * (0.3 - 0.27 * t) + 0.01, a = i * 2.4;
    const b = new THREE.Mesh(new THREE.SphereGeometry(h * 0.025, 8, 6), E.brillo(cols[i % 5], 3, true)); b.position.set(Math.cos(a) * r, yy, Math.sin(a) * r); b.castShadow = false; gr.add(b); }
  const est = new THREE.Mesh(new THREE.OctahedronGeometry(h * 0.06), E.brillo("#ffd04a", 6, true)); est.position.y = h * 0.98; gr.add(est);
  (parent || E.root).add(gr); return gr;
}
/** trencito de lata: locomotora con chimenea y dos carros */
function tren(x, y, z, parent, yaw = 0) {
  const gr = new THREE.Group(); gr.position.set(x, y, z); gr.rotation.y = yaw; const neg = M("#1b1d21", null, { metalness: 0.4, roughness: 0.4 }), rojo = M("#c0262a", null, { metalness: 0.3, roughness: 0.4 }), oro = M("#e3b64a", null, { metalness: 0.6 });
  const loc = cil(0.06, 0.06, 0.2, rojo, 0, 0.09, 0, gr); loc.rotation.z = Math.PI / 2; caja(0.1, 0.12, 0.1, neg, -0.12, 0.12, 0, gr); cil(0.02, 0.03, 0.08, neg, 0.06, 0.18, 0, gr, 8);
  caja(0.32, 0.015, 0.1, oro, -0.02, 0.03, 0, gr);
  for (const [cx, c] of [[-0.32, "#2f6ab8"], [-0.55, "#3f8a5a"]]) { caja(0.18, 0.1, 0.1, M(c), cx, 0.09, 0, gr); caja(0.19, 0.015, 0.11, oro, cx, 0.145, 0, gr); }
  for (const wx of [0.06, -0.06, -0.14, -0.26, -0.38, -0.49, -0.61]) for (const wz of [-0.055, 0.055]) { const w = cil(0.032, 0.032, 0.012, neg, wx, 0.032, wz, gr, 12); w.rotation.x = Math.PI / 2; }
  (parent || E.root).add(gr); return gr;
}
/** caballito de madera con balancín */
function caballito(x, y, z, parent, yaw = 0) {
  const gr = new THREE.Group(); gr.position.set(x, y, z); gr.rotation.y = yaw; const mad = M("#f4ead2"), man = M("#c0262a"), cr = M("#3a2a1e");
  caja(0.28, 0.1, 0.09, mad, 0, 0.24, 0, gr); const cu = caja(0.07, 0.16, 0.07, mad, 0.13, 0.33, 0, gr); cu.rotation.z = -0.4; caja(0.13, 0.06, 0.07, mad, 0.2, 0.4, 0, gr);
  caja(0.04, 0.12, 0.1, cr, 0.11, 0.38, 0, gr); caja(0.12, 0.02, 0.1, man, 0, 0.3, 0, gr);
  for (const [lx, lz] of [[-0.1, -0.03], [0.1, -0.03], [-0.1, 0.03], [0.1, 0.03]]) caja(0.025, 0.16, 0.025, mad, lx, 0.13, lz, gr);
  for (const lz of [-0.04, 0.04]) { const b = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.012, 6, 20, 1.2), man); b.rotation.z = Math.PI * 1.5 - 0.6; b.position.set(0, 0.32, lz); gr.add(b); }
  (parent || E.root).add(gr); return gr;
}
/** muñeca de trapo: vestido, cabeza y trenzas */
function muneca(x, y, z, col, parent) {
  const gr = new THREE.Group(); gr.position.set(x, y, z);
  cil(0.02, 0.07, 0.16, M(col), 0, 0.08, 0, gr, 12); bola(0.045, M("#f6dcc0"), 0, 0.2, 0, gr);
  const pelo = M("#5a3420"); bola(0.048, pelo, 0, 0.215, -0.012, gr); for (const sx of [-1, 1]) caja(0.015, 0.08, 0.015, pelo, sx * 0.045, 0.16, 0, gr);
  (parent || E.root).add(gr); return gr;
}
function tambor(x, y, z, parent) { const gr = new THREE.Group(); gr.position.set(x, y, z); cil(0.1, 0.1, 0.12, M("#ffffff", tamborTex), 0, 0.06, 0, gr, 20); for (const sx of [-1, 1]) { const p = cil(0.006, 0.006, 0.2, M("#e8d6b0"), sx * 0.05, 0.16, 0, gr, 6); p.rotation.z = sx * 0.5; } (parent || E.root).add(gr); return gr; }
function pelota(x, y, z, parent) { const tx = E.ctex("pelota", 64, 32, (g, w, h) => { const c = ["#c0262a", "#f4f2ec", "#2f6ab8", "#f4f2ec"]; for (let i = 0; i < 8; i++) { g.fillStyle = c[i % 4]; g.fillRect(i * 8, 0, 8, h); } }); return bola(0.07, M("#ffffff", tx), x, y + 0.07, z, parent); }
/** guirnalda de pino con bolitas a lo ancho de una vitrina */
function guirnalda(x0, x1, y, z, parent) {
  const gr = new THREE.Group(); const pino = M("#2f6a3a"), n = 14;
  for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, yy = y - 0.18 * Math.sin(Math.PI * ((t * 2) % 1)); const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.06, 0), pino); b.position.set(x, yy, z); b.rotation.set(i, i * 2, 0); gr.add(b);
    if (i % 2) { const q = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), E.brillo(i % 4 === 1 ? "#ff4a4a" : "#ffd04a", 3, true)); q.position.set(x, yy - 0.05, z + 0.03); gr.add(q); } }
  (parent || E.root).add(gr); return gr;
}

/** fachada de tienda de 1905 que mira a +z (frente en z = zf): dos pisos, vitrina con juguetes, puerta con vidrios y letrero */
function tienda(X, zf, nombre, sub, wall, seed, o = {}) {
  const w = 7, h = 7.4, d = 7, gr = new THREE.Group(); gr.position.set(X, 0, 0);
  const cal = M("#ffffff", E.PAINT.plaster(wall)), verde = M(o.marco || "#1f4a3a", null, { roughness: 0.45 }), oro = M("#d9a84a", null, { metalness: 0.5, roughness: 0.35 });
  const mad = M("#ffffff", E.PAINT.planks("#7a4a2a"));
  // cuerpo: piso alto completo y piso bajo retirado 1,2 m (vitrina y puerta quedan en un nicho)
  caja(w, h - 2.9, d, cal, 0, 2.9 + (h - 2.9) / 2, zf - d / 2, gr);
  caja(w, 2.9, d - 1.2, cal, 0, 1.45, zf - 1.2 - (d - 1.2) / 2, gr);
  // pilastras con zócalo y capitel
  for (const [a, b] of [[-3.5, -2.6], [-0.1, 0.35], [1.65, 2.0], [3.2, 3.5]]) { const cw = b - a, cx = (a + b) / 2;
    caja(cw, 2.9, 1.25, cal, cx, 1.45, zf - 0.6, gr); caja(cw + 0.08, 0.5, 1.3, M("#ffffff", E.PAINT.stone ? E.PAINT.stone("#8a7a6a") : null), cx, 0.25, zf - 0.6, gr); caja(cw + 0.12, 0.14, 1.32, M("#efe6d2"), cx, 2.82, zf - 0.6, gr); }
  // dintel y letrero dorado
  caja(w, 0.35, 1.25, cal, 0, 2.72, zf - 0.6, gr);
  const lt = placa(letrero("let" + nombre, nombre, o.fondoLetrero || "#1f4a3a", "#f2c85a", sub), 6.2, 0.62); lt.position.set(0, 3.25, zf + 0.09); gr.add(lt);
  caja(6.4, 0.78, 0.08, oro, 0, 3.25, zf + 0.03, gr);
  // cornisas
  caja(w + 0.3, 0.18, 0.3, M("#efe6d2"), 0, 2.95, zf + 0.05, gr); caja(w + 0.5, 0.35, 0.5, M("#efe6d2"), 0, h - 0.1, zf + 0.1, gr); caja(w + 0.3, 0.15, 0.3, M("#efe6d2"), 0, h - 0.45, zf + 0.05, gr);
  // ventanas del piso alto con postigos y balcón de fierro al medio
  const vid = M("#2a3a4a", null, { roughness: 0.15, metalness: 0.2 });
  for (const vx of [-2.2, 0, 2.2]) { caja(1.0, 1.7, 0.08, vid, vx, 4.9, zf + 0.02, gr);
    for (const [ww, hh, px, py] of [[1.24, 0.14, 0, 5.8], [1.3, 0.16, 0, 4.0], [0.12, 1.8, -0.56, 4.9], [0.12, 1.8, 0.56, 4.9], [0.06, 1.7, 0, 4.9]]) caja(ww, hh, 0.12, M("#f4efe2"), vx + px, py, zf + 0.06, gr);
    for (const sx of [-1, 1]) { const po = caja(0.5, 1.75, 0.06, verde, vx + sx * 0.84, 4.9, zf + 0.08, gr); for (let k = 0; k < 7; k++) caja(0.46, 0.03, 0.03, M("#163a2c"), vx + sx * 0.84, 4.15 + k * 0.24, zf + 0.12, gr); }
    caja(1.5, 0.16, 0.18, M("#efe6d2"), vx, 6.0, zf + 0.06, gr); }
  const fe = M("#1b1d21", null, { metalness: 0.4 }); caja(1.6, 0.08, 0.7, M("#efe6d2"), 0, 4.0, zf + 0.35, gr);
  caja(1.6, 0.05, 0.05, fe, 0, 4.85, zf + 0.68, gr); for (let k = 0; k < 9; k++) cil(0.015, 0.015, 0.8, fe, -0.75 + k * 0.19, 4.45, zf + 0.68, gr, 6);
  // vitrina grande (izquierda): marco verde, vidrio, papel mural rojo, tarima de tablas, juguetes y arbolito
  const vx0 = -2.6, vx1 = -0.1, vcx = (vx0 + vx1) / 2, vw = vx1 - vx0;
  caja(vw, 0.55, 1.2, mad, vcx, 0.275, zf - 0.6, gr);
  const fondo = placa(papel("papel" + seed, o.papel || "#8a1f2a", "#a8303a"), vw, 2.2); fondo.position.set(vcx, 1.65, zf - 1.18); gr.add(fondo);
  for (const sx of [vx0, vx1]) caja(0.04, 2.2, 1.2, M("#ffffff", E.PAINT.planks("#6a3f26")), sx, 1.65, zf - 0.6, gr);
  for (const [ww, hh, px, py] of [[vw, 0.1, vcx, 2.56], [vw, 0.1, vcx, 0.6], [0.08, 2.0, vcx - vw / 2 + 0.04, 1.58], [0.08, 2.0, vcx + vw / 2 - 0.04, 1.58], [0.05, 2.0, vcx, 1.58], [vw, 0.05, vcx, 2.15]]) caja(ww, hh, 0.08, verde, px, py, zf - 0.02, gr);
  const vidrio = new THREE.Mesh(new THREE.PlaneGeometry(vw, 2.0), new THREE.MeshStandardMaterial({ color: "#dff2ff", roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.12, depthWrite: false }));
  vidrio.position.set(vcx, 1.58, zf - 0.03); vidrio.userData.nd = "hide"; vidrio.renderOrder = 5; gr.add(vidrio);
  guirnalda(vx0 + 0.1, vx1 - 0.1, 2.42, zf - 0.12, gr);
  const T = 0.55, Z = zf - 0.6;
  if (o.arbolito !== false) arbolito(vcx + 0.75, T, Z - 0.35, 1.3, gr);
  tren(vcx - 0.1, T, Z + 0.35, gr, 0.15); caballito(vcx - 0.85, T, Z + 0.1, gr, 0.5); tambor(vcx + 0.45, T, Z + 0.4, gr); pelota(vcx + 0.9, T, Z + 0.35, gr);
  muneca(vcx - 0.5, T, Z + 0.35, "#5a8fc2", gr); muneca(vcx + 0.15, T, Z - 0.05, "#d9a441", gr);
  regalo(vcx - 1.0, T, Z - 0.35, 0.22, "#2f6ab8", "#f2c85a", gr, 0.3); regalo(vcx + 1.0, T, Z - 0.1, 0.18, "#c0262a", "#f4f2ec", gr, -0.2); regalo(vcx - 0.3, T, Z + 0.45, 0.14, "#3f8a5a", "#c0262a", gr);
  // puerta con vidrios y peldaño (la hoja abre hacia adentro: pivote a la izquierda)
  const dx0 = 0.35, dx1 = 1.65, dcx = (dx0 + dx1) / 2;
  caja(dx1 - dx0, 0.16, 1.2, M("#ffffff", E.PAINT.stone ? E.PAINT.stone("#9a8a78") : null), dcx, 0.08, zf - 0.6, gr);
  const interior = placa(papel("int" + seed, "#4a2a1e", "#5a3424"), dx1 - dx0, 2.5); interior.position.set(dcx, 1.4, zf - 1.3); gr.add(interior);
  const hoja = new THREE.Group(); hoja.position.set(dx0 + 0.02, 0.16, zf - 1.12); gr.add(hoja);
  caja(1.24, 2.4, 0.07, verde, 0.62, 1.2, 0, hoja); caja(0.9, 1.2, 0.02, M("#ffe2a0", null, { roughness: 0.2 }), 0.62, 1.55, 0.04, hoja); caja(0.04, 0.04, 0.08, oro, 1.1, 1.1, 0.06, hoja);
  for (const sx of [-1, 1]) caja(0.04, 1.2, 0.04, verde, 0.62 + sx * 0.15, 1.55, 0.05, hoja);
  gr.userData.puerta = hoja;
  // ventanita derecha con regalos
  const wx = (2.0 + 3.2) / 2; caja(1.2, 0.8, 1.2, mad, wx, 0.4, zf - 0.6, gr); const fondo2 = placa(papel("papelB" + seed, o.papel || "#8a1f2a", "#a8303a"), 1.2, 1.8); fondo2.position.set(wx, 1.7, zf - 1.18); gr.add(fondo2);
  for (const [ww, hh, px, py] of [[1.2, 0.1, wx, 2.56], [1.2, 0.1, wx, 0.82], [0.08, 1.8, wx - 0.56, 1.7], [0.08, 1.8, wx + 0.56, 1.7]]) caja(ww, hh, 0.08, verde, px, py, zf - 0.02, gr);
  regalo(wx - 0.25, 0.8, zf - 0.6, 0.3, "#c0262a", "#f2c85a", gr, 0.2); regalo(wx + 0.25, 0.8, zf - 0.5, 0.24, "#f4f2ec", "#2f6ab8", gr, -0.3); regalo(wx, 1.04, zf - 0.6, 0.16, "#3f8a5a", "#f4f2ec", gr);
  E.add(gr);
  // luz cálida dentro de la vitrina y en la puerta
  E.luz(X + vcx, 2.3, zf - 0.4, "#ffd9a0", 9, 4, { siempre: true });
  return gr;
}

/** coche de caballos de 1905: caja con techo, ruedas con rayos; el caballo tira hacia +x */
function coche() {
  const gr = new THREE.Group(); const neg = M("#1f1a1c", null, { roughness: 0.4 }), roj = M("#7a1f2a"), mad = M("#5a3420");
  caja(1.6, 0.9, 1.2, neg, 0, 1.15, 0, gr); caja(1.7, 0.08, 1.3, neg, 0, 2.15, 0, gr); for (const sx of [-0.8, 0.8]) for (const sz of [-0.58, 0.58]) caja(0.05, 0.55, 0.05, neg, sx, 1.85, sz, gr);
  caja(1.5, 0.08, 1.15, roj, 0, 1.55, 0, gr); caja(0.5, 0.05, 1.0, neg, 1.05, 1.4, 0, gr);
  W.ruedas = [];
  for (const [wx, r] of [[-0.55, 0.55], [0.6, 0.42]]) for (const wz of [-0.66, 0.66]) { const rg = new THREE.Group(); rg.position.set(wx, r, wz); gr.add(rg);
    const ar = new THREE.Mesh(new THREE.TorusGeometry(r, 0.035, 6, 24), neg); rg.add(ar); for (let k = 0; k < 6; k++) { const ry = caja(0.025, r * 2, 0.025, mad, 0, 0, 0, rg); ry.rotation.z = k * Math.PI / 6; } W.ruedas.push([rg, r]); }
  for (const sz of [-0.35, 0.35]) caja(1.6, 0.04, 0.04, mad, 1.7, 0.95, sz, gr);
  return E.add(gr);
}

// ---------------------------------------------------------------- sets
function setPlaza() {
  // Plaza de Armas de hoy, diciembre a mediodía: adoquines, palmas, catedral, edificios con locales, bancas y un arbolito gigante
  E.tbox(400, 0.2, 300, M("#ffffff", E.PAINT.dirt("#9a8a6c")), 0, -0.12, -60, 0, 30);
  S.adoquines(0, -2, 26, 18, { seed: 3 });
  S.pasto(-6.5, -5.5, 5, 4, { alto: 0.12, flores: true }); S.pasto(7, -6, 5, 4, { alto: 0.12, flores: true });
  for (const [x, z, h, sd] of [[-4.2, -4.8, 7.5, 1], [4.6, -6.2, 8.5, 2], [-7.5, -1.5, 7, 3], [7.8, -1.2, 7.8, 4], [1.6, -10, 9, 5], [-2.8, -11, 8, 6]]) S.palmera(x, z, h, sd, { inclina: 0.08 });
  // catedral: nave con dos torres y frontón
  const cat = new THREE.Group(); cat.position.set(-1, 0, -48); cat.scale.setScalar(1.3); const pie = M("#ffffff", E.PAINT.plaster("#e9dcc0")), cor = M("#d6c6a4");
  caja(16, 14, 10, pie, 0, 7, 0, cat); for (const sx of [-1, 1]) { caja(4.4, 24, 4.4, pie, sx * 7, 12, 2, cat); const cup = new THREE.Mesh(new THREE.ConeGeometry(2.6, 4, 8), M("#6a7a8a")); cup.position.set(sx * 7, 26, 2); cat.add(cup);
    for (const y of [8, 14, 20]) caja(4.6, 0.4, 4.6, cor, sx * 7, y, 2, cat); caja(1.4, 3, 0.2, M("#3a3030"), sx * 7, 17, 4.25, cat); }
  caja(3, 5, 0.3, M("#4a2a1e"), 0, 2.5, 5.1, cat); for (const sx of [-2.5, 2.5]) caja(0.9, 9, 0.9, cor, sx, 4.5, 5.2, cat);
  const fr = new THREE.Mesh(new THREE.ConeGeometry(6.5, 3, 3), pie); fr.rotation.y = Math.PI / 2; fr.scale.z = 0.15; fr.position.set(0, 15.2, 5); cat.add(fr); E.add(cat);
  K.edificio(-17, -14, 10, 10, 15, "#d8c4a4", { frente: "+z", seed: 7 }); K.edificio(16, -14, 12, 10, 12, "#c9b79c", { frente: "+z", seed: 9 });
  K.edificio(-19, 3, 10, 12, 10, "#e6d2b0", { frente: "+x", seed: 11 }); K.edificio(19, 3, 10, 12, 13, "#cdb89a", { frente: "-x", seed: 13 });
  K.mobiliario(-3.6, 0.8, 0, 21); K.mobiliario(3.9, 0.6, 0, 22);
  K.farol(-2.3, -1.6, 4.2, 2); K.farol(2.6, -2.6, 4.2, 2);
  // pileta
  const pil = new THREE.Group(); pil.position.set(5.6, 0, -3.2); const pz = M("#ffffff", E.PAINT.stone ? E.PAINT.stone("#c9c0b0") : null);
  cil(1.6, 1.7, 0.5, pz, 0, 0.25, 0, pil, 28); cil(0.2, 0.3, 1.2, pz, 0, 0.9, 0, pil, 12); cil(0.7, 0.4, 0.2, pz, 0, 1.5, 0, pil, 20);
  const ag = new THREE.Mesh(new THREE.CircleGeometry(1.45, 28).rotateX(-Math.PI / 2), M("#5ab0d8", null, { roughness: 0.1 })); ag.position.y = 0.46; pil.add(ag); E.add(pil);
  W.arbolPlaza = arbolito(-1.9, 0, -3.6, 4.2);
  regalo(-1.3, 0, -2.6, 0.5, "#c0262a", "#f2c85a"); regalo(-2.4, 0, -2.4, 0.4, "#2f6ab8", "#f4f2ec", null, 0.5);
}

const XB = 60, ZF = -2.5;
function setCalle1905() {
  // Plaza de Armas de Santiago en 1905: el Bazar Alemán y dos jugueterías vecinas, vereda, calle adoquinada y la plaza enfrente
  E.tbox(400, 0.2, 300, M("#ffffff", E.PAINT.dirt("#a8946c")), XB, -0.12, -60, 0, 30);
  S.vereda(XB, ZF + 0.9, 34, 1.8, { y: 0.16 });
  S.adoquines(XB, ZF + 5.6, 34, 7.6, { seed: 9 });
  S.tierra(XB, 14, 34, 8, { matas: true });
  S.pasto(XB - 8, 13, 8, 5, { alto: 0.2, flores: true }); S.pasto(XB + 8, 13, 8, 5, { alto: 0.2, flores: true });
  W.bazar = tienda(XB, ZF, "BAZAR ALEMÁN", "JUGUETES  ·  NOVEDADES  ·  1905", "#e9d6b4", 1);
  W.tiendaI = tienda(XB - 8, ZF, "JUGUETERÍA", "JUGUETES FINOS", "#d6c0a0", 2, { papel: "#2f4a6a", fondoLetrero: "#5a1f2a" });
  W.tiendaD = tienda(XB + 8, ZF, "TIENDA DE JUGUETES", "PASCUA 1905", "#cfd2c0", 3, { papel: "#3f6a3a", fondoLetrero: "#2a2a4a" });
  K.edificio(XB - 16.5, ZF - 3.5, 10, 7, 9, "#c9b79c", { frente: "+z", seed: 21, tiendas: false }); K.edificio(XB + 16.5, ZF - 3.5, 10, 7, 8, "#d8c4a4", { frente: "+z", seed: 23, tiendas: false });
  for (const x of [-11.5, -4, 4, 11.5]) K.farol(XB + x, ZF + 1.55, 4.2, 1);
  for (const [x, z, h, sd] of [[-7, 11, 7, 11], [9, 12, 8, 12], [-14, 13, 7.5, 13], [15, 11.5, 7, 14]]) S.palmera(XB + x, z, h, sd, { inclina: 0.08 });
  for (const [x, z, sd] of [[-1.5, 15, 31], [9.5, 16, 32], [-10, 17, 33]]) S.arbol(XB + x, z, 1.1, sd, {});
  // coche de caballos que pasa por la calle
  W.coche = coche(); W.caballo = AN.animal("caballo", 0, 0, { seed: 5, color: 3 });
}

const XR = 130;
function setReyes() {
  // desierto de noche: dunas, palmeras, la estrella grande y los regalos de los Reyes
  E.tbox(300, 0.2, 300, M("#ffffff", E.PAINT.dirt("#c9a874")), XR, -0.12, -60, 0, 30);
  S.arena(XR, -2, 30, 16, { dunas: true });
  S.llano(XR, -60, 300, 100, { tipo: "arena", seed: 4, ondas: 3 });
  for (const [x, z, h, sd] of [[-4, -5, 6, 41], [4.5, -7, 7, 42], [-8, -12, 7, 43], [9, -14, 8, 44]]) S.palmera(XR + x, z, h, sd, {});
  W.estrella = new THREE.Mesh(new THREE.OctahedronGeometry(1.4), E.brillo("#fff2b0", 9, true)); W.estrella.position.set(XR + 4, 16, -40); W.estrella.castShadow = false; E.root.add(W.estrella);
  regalo(XR - 0.75, 0, 0.55, 0.34, "#e3b64a", "#c0262a", null, 0.3); regalo(XR + 0.1, 0, 0.7, 0.28, "#6a2a8a", "#e3b64a", null, -0.2); regalo(XR + 0.85, 0, 0.5, 0.3, "#f4f2ec", "#2a6a4a", null, 0.6);
  E.luz(XR, 2.5, 2.5, "#ffe6b0", 12, 9, { siempre: true });
}

export function build() {
  S.cordillera(-300, -520, 400, -560, { picos: 7, alto: 360, ancho: 420, tipo: "andes", seed: 6, nieve: 0.45 });
  for (let i = 0; i < 6; i++) E.cloud(-250 + i * 140, 260, -480, 120, i + 3);
  setPlaza();
  setCalle1905();
  setReyes();
}

// ---------------------------------------------------------------- efectos 2D
const burst = (x, y, z, t, w = 1.6, col = "#fff3b0") => ({ key: "burst" + col + Math.round(t * 24), cw: 500, ch: 500, fx: (p) => fxBurst(p, t, col), x, y, z, w, h: w, center: true, lit: false });
const destello = (x, y, z, t, w = 1.2, col = [255, 236, 170]) => ({ key: "dest" + col.join("") + Math.round(t * 20), cw: 500, ch: 500, fx: (p, g) => S.fxDestello(p, g, t, col), x, y, z, w, h: w, soft: true, center: true, lit: false });
/** gotas de sudor que saltan de la cabeza (t 0..1 en un ciclo) */
const sudor = (x, y, z, f, w = 0.7, seed = 1) => ({ key: "sud" + seed + (f % 18), cw: 300, ch: 300, x, y, z, w, h: w, center: true, lit: false,
  fx: (p) => { for (let i = 0; i < 4; i++) { const t = ((f + i * 5 + seed * 3) % 18) / 18, sx = i % 2 ? 1 : -1, cx = 150 + sx * (60 + 70 * t), cy = 110 - 60 * Math.sin(Math.PI * t) + 120 * t * t;
    p.poly([[cx, cy - 22], [cx + 11, cy + 2], [cx, cy + 14], [cx - 11, cy + 2]], "#8fd4ff", 5); p.dot(cx - 3, cy, 3, "rgba(255,255,255,0.9)"); } } });
/** ondas de calor sobre la cabeza */
const calor = (x, y, z, f, w = 0.9) => ({ key: "cal" + (f % 12), cw: 300, ch: 200, x, y, z, w, h: w * 0.66, center: true, lit: false, soft: true,
  fx: (p) => { for (let i = 0; i < 3; i++) { const pts = []; for (let k = 0; k <= 10; k++) pts.push([60 + i * 90 + 10 * Math.sin(k * 0.9 + f / 2 + i), 180 - k * 15]); p.stroke(pts, 7, "rgba(255,170,80,0.55)"); } } });
/** etiqueta "SANTA" que se tacha con una X roja (k = aparición, x = tachado 0..1) */
const nombreTachado = (x, y, z, k, xk) => ({ key: "tach" + Math.round(k * 10) + Math.round(xk * 10), cw: 640, ch: 300, x, y, z, w: 0.85 * Math.max(0.01, k), h: 0.4 * Math.max(0.01, k), center: true, lit: false,
  fx: (p, g) => { g.save(); g.translate(320, 150); g.rotate(-0.06); g.fillStyle = "#fff8e0"; g.strokeStyle = "#1b1d21"; g.lineWidth = 14; g.beginPath(); g.roundRect(-270, -100, 540, 200, 30); g.fill(); g.stroke();
    g.fillStyle = "#1b1d21"; g.textAlign = "center"; g.textBaseline = "middle"; fitText(g, "SANTA", 150, 440, "DejaVu Sans"); g.fillText("SANTA", 0, 8);
    if (xk > 0) { g.strokeStyle = "#d0202a"; g.lineCap = "round"; g.lineWidth = 34; const a = Math.min(1, xk * 2), b = Math.max(0, xk * 2 - 1);
      g.beginPath(); g.moveTo(-230, -110); g.lineTo(-230 + 460 * a, -110 + 220 * a); g.stroke(); if (b > 0) { g.beginPath(); g.moveTo(230, -110); g.lineTo(230 - 460 * b, -110 + 220 * b); g.stroke(); } }
    g.restore(); } });
/** globo de diálogo con texto (cola hacia abajo a la izquierda) */
const globo = (x, y, z, k, lineas, w = 1.0, col = "#2a1610") => ({ key: "glb" + lineas.join("") + Math.round(k * 10), cw: 640, ch: 420, x, y, z, w: w * Math.max(0.01, k), h: w * 0.66 * Math.max(0.01, k), center: true, lit: false,
  fx: (p, g) => { p.ell(320, 180, 290, 160, "#ffffff", 12); p.poly([[170, 290], [120, 400], [250, 320]], "#ffffff", 0); p.stroke([[170, 300], [120, 400], [255, 325]], 12);
    g.fillStyle = col; g.textAlign = "center"; g.textBaseline = "middle"; lineas.forEach((l, i) => { fitText(g, l, 110, 480, "DejaVu Sans"); g.fillText(l, 320, 180 + (i - (lineas.length - 1) / 2) * 108); }); } });
/** cartel con número o palabra grande (contorno negro) */
const numero = (x, y, z, k, txt, col = "#ffd04a", w = 0.9) => ({ key: "num" + txt + col + Math.round(k * 10), cw: 640, ch: 300, x, y, z, w: w * Math.max(0.01, k), h: w * 0.47 * Math.max(0.01, k), center: true, lit: false,
  fx: (p, g) => { fitText(g, txt, 210, 600, "DejaVu Sans"); g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = 30; g.strokeStyle = "#1b1d21"; g.strokeText(txt, 320, 160); g.fillStyle = col; g.fillText(txt, 320, 160); } });
/** cartel de dos líneas con letras grandes (VIEJITO / PASCUERO) */
const cartel = (x, y, z, k, l1, l2, w = 1.4) => ({ key: "cart" + l1 + Math.round(k * 10), cw: 700, ch: 400, x, y, z, w: w * Math.max(0.01, k), h: w * 0.57 * Math.max(0.01, k), center: true, lit: false,
  fx: (p, g) => { g.save(); g.translate(350, 200); g.rotate(-0.05); g.fillStyle = "#c8262c"; g.strokeStyle = "#1b1d21"; g.lineWidth = 14; g.beginPath(); g.roundRect(-320, -170, 640, 340, 40); g.fill(); g.stroke();
    g.strokeStyle = "#f8f6f0"; g.lineWidth = 10; g.setLineDash([22, 14]); g.beginPath(); g.roundRect(-295, -145, 590, 290, 30); g.stroke(); g.setLineDash([]);
    g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#f8f6f0"; fitText(g, l1, 120, 540, "DejaVu Sans"); g.fillText(l1, 0, -62); fitText(g, l2, 130, 560, "DejaVu Sans"); g.fillText(l2, 0, 70); g.restore(); } });

// ---------------------------------------------------------------- actores
const carta = (x, y, z, outfit, seed, g, opts = {}, extra = {}) => ({ x, y, z, outfit, seed, s: 0.85, bob: g.bob ?? 0, sq: g.sq ?? 0, roll: g.roll ?? 0, sx: g.sx ?? 1, ...extra,
  opts: { mode: "stand", expr: "neutral", blink: g.blink ?? E.blinkAt(0, seed), tilt: g.tilt ?? 0, headTilt: g.headTilt ?? 0, look: g.look ?? 0, nod: g.nod ?? 0, ...opts } });
const pop = (f, a, d = 10, sh = 2.2) => (f < a ? 0 : E.back(E.prog(f, a, a + d), sh));
/** persona que cambia de pose según claves y mantiene vida */
const posado = (f, P, outfit, seed, claves, extraG = [], opts = {}, extra = {}) => {
  const A = E.poses(f, claves), g = E.mezclaGestos(E.vivo(f, seed, 0.4), { sq: A.sq, bob: A.bob, tilt: A.opts.tilt, headTilt: A.opts.headTilt }, ...extraG);
  return carta(P[0], P[1], P[2], outfit, seed, g, { brazos: A.opts.brazos, expr: A.opts.expr, look: A.opts.look ?? g.look, ...opts }, extra);
};

// posiciones
const PA = [0.42, 0, 0.0], DP = [-0.42, 0, 0.25];                 // plaza: Pascuero y Don Pancho
const VB = [XB - 1.35, 0.55, ZF - 0.62];                            // maniquí en la vitrina del bazar
const H1 = [XB + 0.55, 0.16, ZF + 0.55], H2 = [XB + 1.45, 0.16, ZF + 0.35]; // hermanos en la puerta
const S1 = [XB + 2.75, 0.16, ZF + 0.95], S2 = [XB + 3.5, 0.16, ZF + 0.8];   // señoras en la vereda

// ---------------------------------------------------------------- cuadro
export function frame(f) {
  const sh = shotAt(f), id = sh.id;
  const actors = [], fx = [];
  let cam, light = SOL, dof = { cInf: 0 }, flash = 0, shadow = [0, 0, 0, 7], kicks = [];

  // ---------- mundo: coche de caballos y puertas
  const tc = f - 196, xc = XB - 7 + 0.045 * tc;
  W.caballo.position.set(xc + 2.6, 0, ZF + 4.2); W.caballo.userData.anim(f, { modo: "camina" });
  W.coche.position.set(xc, 0, ZF + 4.2); for (const [rg, r] of W.ruedas) rg.rotation.z = -(0.045 * tc) / r;
  const visCalle = id >= 4 && id <= 10; W.caballo.visible = W.coche.visible = visCalle && id === 4;
  W.bazar.userData.puerta.rotation.y = f < 622 ? 0 : -1.4 * E.smooth(E.prog(f, 622, 636));
  W.tiendaI.userData.puerta.rotation.y = f < 676 ? 0 : -1.4 * E.smooth(E.prog(f, 676, 686));
  W.tiendaD.userData.puerta.rotation.y = f < 689 ? 0 : -1.4 * E.smooth(E.prog(f, 689, 699));
  W.estrella.rotation.y = f / 30; W.estrella.scale.setScalar(1 + 0.08 * Math.sin(f / 5));

  // ---------- plaza de hoy (planos 1, 2, 3, 12, 13)
  if (id <= 3 || id >= 12) {
    light = SOL; shadow = [0, 0, 0, 6];
    let kp, kd, gp = [], gd = [];
    if (id === 1) { kp = [[0, { brazos: ["cae", "cabeza"], expr: "pained", headTilt: 6 }], [30, { brazos: ["jarra", "cabeza"], expr: "nervous", headTilt: -5 }]];
      kd = [[0, { brazos: "cae", expr: "smile", headTilt: -4 }], [34, { brazos: "cae", expr: "grin", headTilt: 6 }]]; }
    if (id === 2) { kp = [[60, { brazos: ["cae", "cabeza"], expr: "pained", headTilt: 7 }], [96, { brazos: "encoge", expr: "nervous", headTilt: -6 }], [112, { brazos: ["boca", "cae"], expr: "shock", headTilt: 4 }]]; gp = [E.gesto(f, 110, "sorpresa")]; kd = [[60, { brazos: "cae", expr: "smile" }]]; }
    if (id === 3) { kp = [[129, { brazos: ["boca", "cae"], expr: "shock", headTilt: 4 }], [150, { brazos: "celebra", expr: "laugh", headTilt: -6 }], [180, { brazos: ["jarra", "explica"], expr: "grin", headTilt: 5 }]];
      kd = [[129, { brazos: ["cae", "senala"], expr: "grin", headTilt: -6 }], [150, { brazos: ["jarra", "senala"], expr: "laugh", headTilt: 6 }], [176, { brazos: ["cae", "explica"], expr: "smile", headTilt: -3 }]]; gp = [E.gesto(f, 147, "asiente")]; gd = [E.gesto(f, 150, "risa", { dur: 26 })]; }
    if (id === 12) { kp = [[778, { brazos: ["cabeza", "cae"], expr: "pained", headTilt: -7 }], [800, { brazos: "cabeza", expr: "dazed", headTilt: 7 }]]; kd = [[778, { brazos: "cae", expr: "smile_closed", headTilt: 5 }], [806, { brazos: ["cae", "senala"], expr: "grin", headTilt: -5 }]]; }
    if (id === 13) { kp = [[828, { brazos: ["jarra", "cae"], expr: "stern", headTilt: -6 }], [840, { brazos: ["jarra", "senala"], expr: "stern", headTilt: 6 }]]; gp = [E.gesto(f, 840, "enojo")];
      kd = [[828, { brazos: "cae", expr: "grin" }], [842, { brazos: "celebra", expr: "laugh", headTilt: 6 }]]; gd = [E.gesto(f, 842, "risa", { dur: 20 })]; }
    actors.push(posado(f, PA, PASCUERO, 12, kp, gp, { facing: id === 13 ? 0.6 : -0.2, look: id === 13 ? 0.8 : -0.3 }));
    actors.push(posado(f, DP, E.DON_PANCHO, 4, kd, gd, { facing: 0.3, look: 0.5, ...(id === 1 || id === 12 ? { prop: "icecream", brazos: undefined } : {}) }));
    const sweat = id <= 2 || id === 12;
    if (sweat) { fx.push(sudor(PA[0], 2.0, PA[2] + 0.1, f, 0.8, 1)); fx.push(calor(PA[0], 2.5, PA[2], f, 1.0)); }
    if (id === 1) {
      cam = E.camFromKeys([{ f: 0, pos: [1.6, 2.6, 6.8], look: [0.1, 1.5, 0], fov: 40 }, { f: 60, pos: [0.4, 1.7, 3.9], look: [0.1, 1.35, 0], fov: 40 }], f, {});
      if (f < 26) fx.push(burst(-2.4, 6.2, -6, (f + 6) / 32, 3.2, "#fff0a0"));
    } else if (id === 2) {
      cam = E.camFromKeys([{ f: 60, pos: [0.55, 1.6, 2.7], look: [0.42, 1.48, 0], fov: 40, roll: -0.035 }, { f: 129, pos: [0.46, 1.56, 2.25], look: [0.42, 1.48, 0], fov: 40, roll: 0.02 }], f, { kicks: [{ f: 114, amp: 1 }] });
      dof = { at: [PA[0], 1.5, PA[2]], cInf: 11 };
      fx.push(nombreTachado(PA[0], 2.1, PA[2] + 0.15, pop(f, 98, 10), f < 112 ? 0 : E.prog(f, 112, 122)));
    } else if (id === 3) {
      cam = E.camFromKeys([{ f: 129, pos: [-0.2, 1.6, 3.9], look: [0, 1.55, 0], fov: 40 }, { f: 196, pos: [0.1, 1.62, 3.5], look: [0, 1.58, 0], fov: 40 }], f, {});
      fx.push(cartel(0, 2.25, 0.3, pop(f, 146, 10), "VIEJITO", "PASCUERO", 1.25));
      if (f >= 146 && f < 166) fx.push(burst(0, 2.25, 0.2, (f - 146) / 20, 2.0));
      dof = { at: [0, 1.45, 0], cInf: 6 };
    } else if (id === 12) {
      cam = E.camFromKeys([{ f: 778, pos: [-0.6, 1.9, 4.6], look: [0, 1.4, 0], fov: 40 }, { f: 828, pos: [0.2, 1.65, 3.6], look: [0.1, 1.4, 0], fov: 40 }], f, {});
      if (f >= 804 && f < 826) fx.push(burst(-2.4, 5.6, -6, (f - 804) / 22, 3.0, "#fff0a0"));
      flash = f >= 778 && f < 784 ? 1 - (f - 778) / 6 : 0;
    } else {
      cam = E.camFromKeys([{ f: 828, pos: [0.3, 1.6, 3.2], look: [0.2, 1.45, 0], fov: 40 }, { f: 843, pos: [0.4, 1.56, 2.5], look: [0.36, 1.47, 0], fov: 40, roll: 0.06, ease: "out" }, { f: 860, pos: [0.4, 1.56, 2.42], look: [0.36, 1.47, 0], fov: 40, roll: 0.05 }], f, { kicks: [{ f: 843, amp: 1.3 }] });
      dof = { at: [PA[0], 1.5, PA[2]], cInf: 10 };
      if (f >= 840) fx.push(sudor(PA[0], 2.0, PA[2] + 0.1, f, 0.8, 2));
    }
  }

  // ---------- calle de 1905 (planos 4 a 10)
  if (id >= 4 && id <= 10) {
    light = T05; shadow = [XB, 0, ZF + 1, 9];
    // gente de fondo en la calle (vida)
    const gente = (z0) => { const p = E.paso(f, 196, Infinity, 1.0, 1.9), g = E.mezclaGestos(E.vivo(f, 51, 0.3), { roll: p.roll, sq: p.sq });
      actors.push(carta(XB - 6 + p.dist * 0.9, 0.16, ZF + 1.3, CAB, 51, g, { mode: "stroll", phase: p.phase, facing: 0.7, side: false }));
      const p2 = E.paso(f, 196, Infinity, 0.9, 1.9), g2 = E.mezclaGestos(E.vivo(f, 52, 0.3), { roll: p2.roll, sq: p2.sq });
      actors.push(carta(XB + 7 - p2.dist * 0.8, 0.16, ZF + 1.0, SRA_B, 52, g2, { mode: "stroll", phase: p2.phase, facing: -0.7 })); };
    if (id === 4) {
      cam = E.camFromKeys([{ f: 196, pos: [XB + 2.5, 10, 20], look: [XB, 2.6, ZF], fov: 42 }, { f: 288, pos: [XB + 1.0, 2.4, 7.2], look: [XB, 2.9, ZF], fov: 40 }], f, {});
      flash = f < 204 ? 1 - (f - 196) / 8 : 0;
      gente();
      fx.push(numero(XB - 0.3, 4.4, ZF + 2.5, pop(f, 250, 10), "1905", "#ffd04a", 2.2));
      actors.push(posado(f, H1, HNO_A, 31, [[196, { brazos: "jarra", expr: "smile" }]])); actors.push(posado(f, H2, HNO_B, 32, [[196, { brazos: "cruzados", expr: "smile_closed" }]]));
    }
    if (id === 5) {
      cam = E.camFromKeys([{ f: 288, pos: [XB + 1.0, 1.8, 4.6], look: [XB + 0.8, 2.35, ZF], fov: 40 }, { f: 345, pos: [XB + 0.4, 1.85, 4.2], look: [XB + 0.4, 2.4, ZF], fov: 40 }, { f: 381, pos: [XB - 0.5, 2.3, 5.6], look: [XB - 0.4, 2.4, ZF], fov: 40 }], f, {});
      actors.push(posado(f, H1, HNO_A, 31, [[288, { brazos: ["cae", "explica"], expr: "grin", headTilt: -5 }], [314, { brazos: ["jarra", "senala"], expr: "smile", headTilt: 6 }], [348, { brazos: "explica", expr: "grin", headTilt: -4 }]], [E.gesto(f, 312, "asiente")], { facing: 0.4, look: 0.5 }));
      actors.push(posado(f, H2, HNO_B, 32, [[288, { brazos: "cruzados", expr: "smile_closed", headTilt: 5 }], [316, { brazos: ["jarra", "cae"], expr: "grin", headTilt: -6 }], [350, { brazos: ["cae", "senala"], expr: "smile", headTilt: 4 }]], [E.gesto(f, 314, "asiente")], { facing: -0.4, look: -0.5 }));
      if (f >= 296 && f < 316) fx.push(destello(XB + 2.4, 3.4, ZF + 0.3, (f - 296) / 20, 0.9));
      dof = { at: [XB + 1, 1.6, ZF + 0.5], cInf: 4 };
    }
    if (id === 6) {
      cam = E.camFromKeys([{ f: 381, pos: [VB[0] + 0.3, 1.5, 2.2], look: [VB[0], 1.4, VB[2]], fov: 40 }, { f: 465, pos: [VB[0] + 0.05, 1.38, 0.7], look: [VB[0], 1.42, VB[2]], fov: 40 }], f, {});
      dof = { at: [VB[0], 1.4, VB[2]], cInf: 8 };
    }
    if (id === 7) {
      cam = E.camFromKeys([{ f: 465, pos: [XB + 3.0, 1.55, 3.8], look: [XB + 3.1, 1.5, ZF + 0.8], fov: 40 }, { f: 531, pos: [XB + 3.2, 1.5, 3.2], look: [XB + 3.15, 1.5, ZF + 0.8], fov: 40 }], f, {});
      actors.push(posado(f, S1, SRA_A, 41, [[465, { brazos: "cae", expr: "smile", headTilt: 5 }], [490, { brazos: ["cae", "explica"], expr: "grin", headTilt: -6 }], [512, { brazos: "celebra", expr: "laugh", headTilt: 6 }]], [E.gesto(f, 512, "salto", { alto: 0.12 })], { facing: 0.4, look: 0.6 }));
      actors.push(posado(f, S2, NINA_A, 42, [[465, { brazos: "cae", expr: "smile" }], [512, { brazos: "arriba", expr: "laugh", headTilt: -6 }]], [E.gesto(f, 514, "salto", { alto: 0.2 })], { facing: -0.4, look: -0.6 }));
      fx.push(globo(S1[0] + 0.15, 2.55, S1[2] + 0.1, pop(f, 509, 9), ["¡FELIZ", "PASCUA!"], 1.15));
      dof = { at: [XB + 3.1, 1.4, ZF + 0.9], cInf: 7 };
    }
    if (id === 8) {
      // desde adentro de la vitrina: los juguetes delante y la gente pegada al vidrio
      cam = E.camFromKeys([{ f: 531, pos: [XB - 0.8, 0.82, ZF - 1.05], look: [XB - 1.2, 1.3, 1.6], fov: 58 }, { f: 626, pos: [XB - 0.9, 0.86, ZF - 1.0], look: [XB - 1.05, 1.35, 1.6], fov: 54 }], f, { kicks: [{ f: 588, amp: 0.7 }] });
      const cl = [[531, { brazos: ["cae", "senala"], expr: "smile" }], [560, { brazos: ["boca", "senala"], expr: "shock" }], [588, { brazos: "celebra", expr: "laugh" }]];
      actors.push(posado(f, [XB - 1.95, 0.16, ZF + 0.95], NINO_A, 61, cl, [E.gesto(f, 588, "salto", { alto: 0.25 })], { facing: 0.2 }));
      actors.push(posado(f, [XB - 1.15, 0.16, ZF + 0.75], NINA_B, 62, [[531, { brazos: ["boca", "cae"], expr: "shock" }], [586, { brazos: "arriba", expr: "laugh" }]], [E.gesto(f, 590, "salto", { alto: 0.2 })], { facing: 0 }));
      actors.push(posado(f, [XB - 0.5, 0.16, ZF + 1.3], NINO_B, 63, [[531, { brazos: "cae", expr: "smile" }], [570, { brazos: ["cae", "senala"], expr: "grin" }], [588, { brazos: "celebra", expr: "laugh" }]], [E.gesto(f, 589, "risa", { dur: 24 })], { facing: -0.2 }));
      actors.push(posado(f, [XB - 1.6, 0.16, ZF + 2.0], SRA_A, 64, [[531, { brazos: ["cae", "menton"], expr: "neutral" }], [584, { brazos: ["cae", "senala"], expr: "grin" }]], [E.gesto(f, 584, "asiente")], { facing: 0.1 }));
      fx.push(globo(XB - 1.2, 2.0, ZF + 1.2, pop(f, 584, 9), ["¡EL VIEJITO", "PASCUERO!"], 1.1));
      dof = { at: [XB - 1.2, 1.0, ZF + 1.1], cInf: 6 };
    }
    if (id === 9) {
      cam = E.camFromKeys([{ f: 626, pos: [XB + 0.3, 1.5, 3.4], look: [XB + 0.9, 1.35, ZF - 0.5], fov: 40 }, { f: 668, pos: [XB + 0.6, 1.45, 2.7], look: [XB + 1.0, 1.35, ZF], fov: 40 }], f, {});
      const p = E.paso(f, 630, 660, 1.0, 2.0), g = E.mezclaGestos(E.vivo(f, 71, p.anda ? 0.3 : 1), p.anda ? { roll: p.roll, sq: p.sq } : {}, E.gesto(f, 660, "salto", { alto: 0.15 }));
      actors.push(carta(XB + 1.0, 0.16, ZF - 1.0 + Math.min(1.5, p.dist), PASCUERO, 71, g, { mode: p.anda ? "stroll" : "stand", phase: p.phase, expr: "laugh", wave: 0.6 + 0.4 * Math.sin(f / 3), facing: 0 }));
      actors.push(posado(f, [XB - 0.3, 0.16, ZF + 1.2], NINO_A, 61, [[626, { brazos: ["boca", "cae"], expr: "shock" }], [650, { brazos: "celebra", expr: "laugh" }]], [E.gesto(f, 650, "salto", { alto: 0.3 })], { facing: 0.5 }));
      actors.push(posado(f, [XB + 2.2, 0.16, ZF + 1.1], NINA_A, 42, [[626, { brazos: "cae", expr: "smile" }], [652, { brazos: "arriba", expr: "laugh" }]], [E.gesto(f, 652, "salto", { alto: 0.25 })], { facing: -0.5 }));
      dof = { at: [XB + 1.0, 1.4, ZF], cInf: 5 };
    }
    if (id === 10) {
      // paneo rápido por las jugueterías: cada una saca su propio Viejito Pascuero
      cam = E.camFromKeys([{ f: 668, pos: [XB - 7.4, 1.8, 4.4], look: [XB - 7.0, 1.6, ZF], fov: 42 }, { f: 692, pos: [XB - 6.6, 1.8, 4.4], look: [XB - 6.8, 1.6, ZF], fov: 42 },
        { f: 702, pos: [XB + 8.6, 1.8, 4.4], look: [XB + 8.8, 1.6, ZF], fov: 42, ease: "out" }, { f: 715, pos: [XB + 8.9, 1.8, 4.1], look: [XB + 9.0, 1.6, ZF], fov: 42 }], f, {});
      for (const [x0, f0, sd, outf] of [[XB - 7.0, 680, 81, PASC_B], [XB + 9.0, 695, 82, PASCUERO]]) { const k = pop(f, f0, 9); if (k > 0) {
        const g = E.mezclaGestos(E.vivo(f, sd), E.gesto(f, f0, "salto", { alto: 0.3 }));
        actors.push(carta(x0, 0.16, ZF + 0.5, outf, sd, g, { expr: "laugh", wave: 0.6 + 0.4 * Math.sin(f / 3), facing: 0 }, { s: 0.85 * Math.max(0.05, k) })); } }
      actors.push(posado(f, [XB + 1.0, 0.16, ZF + 0.6], PASCUERO, 71, [[668, { brazos: ["jarra", "explica"], expr: "grin" }]], [], { wave: 0.5 + 0.4 * Math.sin(f / 3) }));
      for (const [x, z, sd, o] of [[XB - 6.2, ZF + 1.4, 91, NINO_B], [XB + 8.2, ZF + 1.5, 92, NINA_B]]) actors.push(posado(f, [x, 0.16, z], o, sd, [[668, { brazos: "celebra", expr: "laugh" }]], [E.gesto(f, 684 + (sd - 91) * 14, "salto", { alto: 0.2 })]));
      if (f >= 680 && f < 698) fx.push(burst(XB - 7.0, 1.4, ZF + 0.15, (f - 680) / 18, 1.6));
      if (f >= 695 && f < 713) fx.push(burst(XB + 9.0, 1.4, ZF + 0.15, (f - 695) / 18, 1.6));
    }
  }
  // maniquí del Viejito en la vitrina (rígido, sobre una tarima giratoria): visible en la calle salvo cuando sale el actor
  if (id >= 4 && id <= 8) {
    const sw = Math.sin(f / 22) * 0.35;
    actors.push(carta(VB[0], VB[1], VB[2], PASCUERO, 12, { bob: 0, sq: 0, roll: 0.02 * Math.sin(f / 18), tilt: 0, headTilt: 0, blink: 0 },
      { expr: "smile_closed", facing: sw, wave: id === 6 && f > 430 ? 0.55 + 0.35 * Math.sin(f / 4) : 0 }, { s: 0.6 }));
    if (id === 6) {
      if (f >= 416 && f < 436) fx.push(destello(VB[0] + 0.12, VB[1] + 0.95, VB[2] + 0.25, (f - 416) / 20, 0.55));
      if (f >= 436 && f < 458) fx.push(destello(VB[0] + 0.1, VB[1] + 0.55, VB[2] + 0.25, (f - 436) / 22, 0.6, [255, 140, 140]));
    }
  }

  // ---------- Reyes Magos (plano 11)
  if (id === 11) {
    light = NOC; shadow = [XR, 0, 0, 6];
    cam = E.camFromKeys([{ f: 715, pos: [XR + 0.2, 1.4, 4.6], look: [XR + 0.4, 1.9, -1], fov: 42 }, { f: 778, pos: [XR, 1.5, 3.7], look: [XR + 0.2, 1.75, -1], fov: 40 }], f, { kicks: [{ f: 754, amp: 0.6 }] });
    flash = f < 721 ? 1 - (f - 715) / 6 : 0;
    actors.push(posado(f, [XR - 0.75, 0, 0.1], REY_A, 101, [[715, { brazos: ["cae", "explica"], expr: "smile", headTilt: -5 }], [752, { brazos: "encoge", expr: "nervous", headTilt: 7 }]], [E.gesto(f, 752, "sorpresa")], { facing: 0.3 }));
    actors.push(posado(f, [XR, 0, -0.25], REY_B, 102, [[715, { brazos: "explica", expr: "grin", headTilt: 5 }], [756, { brazos: ["cae", "menton"], expr: "neutral", headTilt: -6 }]], [E.gesto(f, 756, "niega")], { facing: 0 }));
    actors.push(posado(f, [XR + 0.75, 0, 0.05], REY_C, 103, [[715, { brazos: ["explica", "cae"], expr: "smile", headTilt: 4 }], [754, { brazos: ["jarra", "cae"], expr: "stern", headTilt: -5 }]], [E.gesto(f, 754, "enojo")], { facing: -0.3 }));
    fx.push(destello(XR + 4, 16, -39, 0.35 + 0.1 * Math.sin(f / 4), 9, [255, 240, 190]));
    fx.push(numero(XR, 2.75, -0.2, pop(f, 752, 9), "REYES MAGOS", "#ffd04a", 1.25));
    dof = { at: [XR, 1.5, 0], cInf: 5 };
  }

  if (!cam) cam = { pos: [0, 2, 6], look: [0, 1.5, 0], fov: 40, roll: 0 };
  return { cam, light, actors, fx, dof, flash, shadow };
}
