// El pan de pascua necesitó permiso del Papa: su abuelo es el stollen de Sajonia; en Adviento se ayunaba y no se podía
// usar mantequilla, así que los panaderos usaban aceite de nabo y el pan salía duro. Los duques de Sajonia pidieron permiso
// a Roma, les dijeron que no, y recién en 1490 llegó la "carta de la mantequilla" (Butterbrief, Inocencio VIII). Los
// inmigrantes alemanes lo trajeron a Chile, aquí le echamos miel, jengibre y frutas confitadas, y hoy casi siempre es un queque.
// 15 planos sincronizados con la voz de Rodrigo (words.json, 33,02 s). Look suave, cartas "rick", Don Pancho abre y cierra (bucle).
// Sets: comedor de Nochebuena de Don Pancho (x = 0), salón del Papa en Roma (x = 60), panadería de Sajonia (x = 120),
// salón del castillo de los duques (x = 170), muelle del sur de Chile con el velero de los inmigrantes (x = 240).
import * as E from "/motor/web/engine.js";
import * as K from "/motor/web/kit3d.js";
import * as S from "/motor/web/suelos.js";
import { fxBurst } from "/motor/web/toonbase.js";
const { THREE } = E;

export const LOOK = "suave";
export const EXPO = 1.3;
export const TOTAL = 991; // 33,02 s de voz
const s = (f) => +(f / 30).toFixed(3);
export const CUES = [
  { t: 0.05, k: "whoosh", g: 0.5 }, { t: s(24), k: "ting", g: 0.5 }, { t: s(48), k: "whoosh" }, { t: s(78), k: "thunk", g: 0.6 }, { t: s(110), k: "ting" },
  { t: s(136), k: "whoosh" }, { t: s(140), k: "pop" }, { t: s(184), k: "whoosh", g: 0.6 }, { t: s(219), k: "pop" }, { t: s(242), k: "scrape", g: 0.6 },
  { t: s(272), k: "whoosh", g: 0.6 }, { t: s(318), k: "pop" }, { t: s(335), k: "whoosh", g: 0.6 }, { t: s(357), k: "thunk" }, { t: s(372), k: "squelch", g: 0.4 },
  { t: s(388), k: "whoosh" }, { t: s(420), k: "scrape", g: 0.4 }, { t: s(436), k: "whoosh", g: 0.6 }, { t: s(452), k: "whoosh" }, { t: s(475), k: "thunk" },
  { t: s(495), k: "whoosh", g: 0.6 }, { t: s(497), k: "pop" }, { t: s(540), k: "whoosh" }, { t: s(553), k: "pop" }, { t: s(590), k: "whoosh" },
  { t: s(608), k: "ting" }, { t: s(612), k: "pop", g: 0.6 }, { t: s(636), k: "whoosh" }, { t: s(682), k: "ting", g: 0.6 }, { t: s(690), k: "whoosh" },
  { t: s(714), k: "pop" }, { t: s(729), k: "pop" }, { t: s(746), k: "pop" }, { t: s(777), k: "whoosh" }, { t: s(833), k: "pop" }, { t: s(843), k: "scrape", g: 0.6 },
  { t: s(855), k: "ting" }, { t: s(870), k: "whoosh" }, { t: s(898), k: "thunk", g: 0.6 }, { t: s(930), k: "whoosh" }, { t: s(970), k: "sting" }, { t: s(971), k: "thunk", g: 0.6 },
];
export const MUSIC = { bpm: 108, stop: s(930), drone: true };

// ---------------------------------------------------------------- planos
const SH = [
  { id: 1, a: 0, b: 48 }, { id: 2, a: 48, b: 136 }, { id: 3, a: 136, b: 184 }, { id: 4, a: 184, b: 272 }, { id: 5, a: 272, b: 335 },
  { id: 6, a: 335, b: 388 }, { id: 7, a: 388, b: 452 }, { id: 8, a: 452, b: 495 }, { id: 9, a: 495, b: 540 }, { id: 10, a: 540, b: 590 },
  { id: 11, a: 590, b: 636 }, { id: 12, a: 636, b: 690 }, { id: 13, a: 690, b: 777 }, { id: 14, a: 777, b: 870 }, { id: 15, a: 870, b: 930 },
  { id: 16, a: 930, b: 991 },
];
const shotAt = (f) => { const fi = Math.max(0, Math.round(f)); return SH.find((q) => fi >= q.a && fi < q.b) || SH[SH.length - 1]; };

// ---------------------------------------------------------------- vestuario
// el Papa de 1490: sotana blanca, esclavina roja con ribete de oro, mitra
const PAPA = { jacket: "#f6f2e8", sleeves: true, tejido: "liso", poncho: "#b0262a", ponchoStripe: "#e3b64a", ponchoTrim: "#e3b64a", hat: "mitra", cap: "#f8f6ee", trim: "#d9a84a", beard: "#e8e4dc", build: "stout", shoes: "#b0262a" };
// cardenal: rojo entero con gorro rojo
const CARD = { jacket: "#b0262a", sleeves: true, cuello: "clerical", buttons: "#7a1a1e", hat: "bonnet", cap: "#b0262a", tejido: "liso", shoes: "#1a1416" };
// panaderos de Sajonia: camisa de lino, chaleco de cuero, delantal enharinado, gorro de tela
const PANA = { jacket: "#efe6d2", sleeves: true, chaleco: "#6a4a2e", apron: "#f4efe2", apronStain: "#d8cdb8", hat: "toque", cap: "#fbfaf6", moustache: "#8a5a32", build: "stout", mancha: "#e8e2d4", shoes: "#3a2a1e" };
const PANB = { jacket: "#d8c8a8", sleeves: true, apron: "#f4efe2", apronStain: "#d8cdb8", hat: "toque", cap: "#f4f0e6", hair: "#3a2a1e", shoes: "#3a2a1e" };
const PANA_VIEJO = { ...PANA, moustache: "#e8e4dc", beard: "#e8e4dc", jacket: "#e2d8c2" };
// monje: hábito café con cordón
const MONJE = { jacket: "#5a3e2a", sleeves: true, cuello: "redondo", cinturon: "#e8dcc0", hat: "hair", hair: "#3a2a1e", hairStyle: "corto", tejido: "sarga", shoes: "#3a2a1e" };
// duques de Sajonia: corona baja, capa de terciopelo con ribete
const DUQ_A = { jacket: "#2f3a6a", sleeves: true, poncho: "#1f2a4a", ponchoStripe: "#e3b64a", ponchoTrim: "#f4f0e6", hat: "corona", cap: "#e3b64a", terciopelo: "#2a2a5a", moustache: "#5a3a22", beard: "#5a3a22", shoes: "#1a1416" };
const DUQ_B = { jacket: "#6a2a2a", sleeves: true, poncho: "#4a1d1d", ponchoStripe: "#e3b64a", ponchoTrim: "#f4f0e6", hat: "corona", cap: "#e3b64a", gema: "#2a8a5a", terciopelo: "#5a1a2a", moustache: "#a87a4a", shoes: "#1a1416" };
// inmigrantes alemanes de 1850: chaqueta, sombrero, vestido largo y gorrito
const INM_A = { jacket: "#3a3a44", sleeves: true, cuello: "solapa", camisa: "#f4f1ea", corbata: "#2a2a34", hat: "sombrero", cap: "#3a2e26", moustache: "#a87a4a", beard: "#a87a4a", shoes: "#1a1416" };
const INM_B = { jacket: "#2f4a3a", dress: "#2f4a3a", pattern: "cuadros", patCol: "#24382c", apron: "#f4efe2", hat: "bonnet", cap: "#f4f0e6", shoes: "#1a1416" };
const INM_C = { jacket: "#8a5a3a", sleeves: true, hat: "boina", cap: "#2a2a34", build: "kid", shoes: "#3a2a1e" };
// cocinera de Don Pancho en Nochebuena
const COCI = { ...E.OFICIOS.cocinero, hat: "hair", hair: "#2a1d16", hairStyle: "lado", dress: "#b0344a", jacket: "#f8f6f0" };

// ---------------------------------------------------------------- luces
const NAV = { ...E.LIGHTS.noche, sun: "#ffd7a6", sunI: 1.0, sunAz: 150, sunEl: 60, hemiSky: "#ffdcb4", hemiGround: "#5a3a26", hemiI: 1.0,
  card: "#ffe9d2", sat: 1.12, lift: [0.02, 0.01, 0.0], gain: [1.06, 0.99, 0.92], glow: 1, bloom: 0.65, bloomThr: 0.8, fog: [200, 2500] };
const ROMA = { ...E.LIGHTS.tarde, sun: "#ffe0b0", sunI: 2.4, sunAz: 120, sunEl: 40, hemiSky: "#ffe6c8", hemiGround: "#7a5a3a", hemiI: 1.1,
  card: "#fff0dc", sat: 1.12, glow: 0.5, bloom: 0.5, bloomThr: 1.1, fog: [200, 2500] };
const SAJ = { ...E.LIGHTS.manana, sun: "#cfdcff", sunI: 1.6, sunAz: 200, sunEl: 30, hemiSky: "#c8d4ee", hemiGround: "#5a4632", hemiI: 0.95,
  card: "#f4ece0", sat: 1.05, lift: [0.01, 0.01, 0.03], gain: [1.0, 0.98, 0.98], glow: 0.7, bloom: 0.55, bloomThr: 1.0, fog: [200, 2500] };
const SAJ_FIESTA = { ...SAJ, sun: "#ffe6b0", sunI: 2.4, hemiSky: "#ffe2b8", gain: [1.06, 1.0, 0.92], sat: 1.15 };
const CAST = { ...E.LIGHTS.noche, sun: "#ffd7a6", sunI: 0.9, sunAz: 150, sunEl: 60, hemiSky: "#ffcf9a", hemiGround: "#3a2a1e", hemiI: 0.85,
  card: "#ffe2c2", sat: 1.1, lift: [0.02, 0.01, 0.0], gain: [1.05, 0.97, 0.9], glow: 1, bloom: 0.7, bloomThr: 0.7, fog: [200, 2500] };
const SUR = { ...E.LIGHTS.tarde, sunAz: 250, sunEl: 22, sunI: 2.8, sat: 1.15, glow: 0.2 };

const W = {};
const M = (c, map, o) => K.mate(c, map, o);
const fitText = (g, t, px, maxW, font = "DejaVu Serif") => { let fs = px; g.font = `bold ${fs}px ${font}, serif`; while (g.measureText(t).width > maxW && fs > 8) { fs -= 2; g.font = `bold ${fs}px ${font}, serif`; } return fs; };
const placa = (tex, w, h, basic = false) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic ? new THREE.MeshBasicMaterial({ map: tex }) : M("#ffffff", tex)); m.userData.nd = "hide"; return m; };
const caja = (w, h, d, mat, x, y, z, parent) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); (parent || E.root).add(m); m.castShadow = m.receiveShadow = true; return m; };
const cil = (rt, rb, h, mat, x, y, z, parent, seg = 16) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.position.set(x, y, z); (parent || E.root).add(m); m.castShadow = m.receiveShadow = true; return m; };
const bola = (r, mat, x, y, z, parent, seg = 14) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)), mat); m.position.set(x, y, z); (parent || E.root).add(m); m.castShadow = true; return m; };

// ---------------------------------------------------------------- texturas
const papelTapiz = (key, base, dib) => E.ctex(key, 256, 256, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h); g.fillStyle = dib;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const cx = 32 + i * 64, cy = 32 + j * 64 + (i % 2) * 32; g.beginPath(); g.moveTo(cx, cy - 16); g.lineTo(cx + 10, cy); g.lineTo(cx, cy + 16); g.lineTo(cx - 10, cy); g.fill(); }
  g.fillStyle = "rgba(0,0,0,0.05)"; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 2, h);
});
const marmol = E.ctex("marmolPapa", 256, 256, (g, w, h) => {
  const r = E.rng(7);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { g.fillStyle = (i + j) % 2 ? "#e9e1d0" : "#8a3a32"; g.fillRect(i * 64, j * 64, 64, 64);
    g.strokeStyle = (i + j) % 2 ? "rgba(120,110,100,0.35)" : "rgba(255,220,200,0.25)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(i * 64 + r() * 64, j * 64); g.bezierCurveTo(i * 64 + r() * 64, j * 64 + 20, i * 64 + r() * 64, j * 64 + 44, i * 64 + r() * 64, j * 64 + 64); g.stroke(); }
  g.strokeStyle = "#c9a23a"; g.lineWidth = 2; for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * 64, 0); g.lineTo(k * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, k * 64); g.lineTo(w, k * 64); g.stroke(); }
});
const terciopelo = (key, c) => E.ctex(key, 64, 128, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(0,0,0,0.2)"; for (let x = 0; x < w; x += 12) g.fillRect(x, 0, 5, h); g.fillStyle = "rgba(255,255,255,0.08)"; for (let x = 7; x < w; x += 12) g.fillRect(x, 0, 2, h); });
const ladrillo = E.ctex("ladrilloHorno", 256, 256, (g, w, h) => { const r = E.rng(3); g.fillStyle = "#5a3424"; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 24) for (let x = (y / 24) % 2 ? -26 : 0; x < w; x += 52) { g.fillStyle = ["#a8523a", "#9a4a32", "#b45c40", "#8e4430"][Math.floor(r() * 4)]; g.fillRect(x + 2, y + 2, 48, 20); g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(x + 2, y + 18, 48, 4); } });
const pergaminoTex = (key, lineas, sello = false) => E.ctex(key, 512, 640, (g, w, h) => {
  g.fillStyle = "#f2e6c4"; g.fillRect(0, 0, w, h); const r = E.rng(key.length); g.fillStyle = "rgba(150,110,60,0.12)"; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(r() * w, r() * h, 10 + r() * 30, 0, 7); g.fill(); }
  g.fillStyle = "#3a2414"; g.textAlign = "center"; lineas.forEach((l, i) => { fitText(g, l, i ? 44 : 64, w - 80); g.fillText(l, w / 2, 110 + i * 70); });
  g.strokeStyle = "rgba(58,36,20,0.55)"; g.lineWidth = 3; for (let y = 110 + lineas.length * 70; y < h - 150; y += 30) { g.beginPath(); g.moveTo(60, y); for (let x = 60; x < w - 60; x += 18) g.lineTo(x, y + (r() - 0.5) * 3); g.stroke(); }
  if (sello) { g.fillStyle = "#b0262a"; g.beginPath(); g.arc(w / 2, h - 90, 54, 0, 7); g.fill(); g.fillStyle = "#7a1a1e"; g.beginPath(); g.arc(w / 2, h - 90, 36, 0, 7); g.fill(); g.strokeStyle = "#f2d27a"; g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2 - 20, h - 90); g.lineTo(w / 2 + 20, h - 90); g.moveTo(w / 2, h - 110); g.lineTo(w / 2, h - 70); g.stroke(); }
}, false);
/** vista nocturna por la ventana (Nochebuena): cerros con luces y fuegos artificiales lejanos */
const vistaNoche = E.ctex("vistaNav", 256, 384, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#0a1230"); gr.addColorStop(0.8, "#2a3a6a"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const r = E.rng(4); g.fillStyle = "#fff6d0"; for (let i = 0; i < 40; i++) g.fillRect(r() * w, r() * h * 0.6, 2, 2);
  g.fillStyle = "#f4f0d8"; g.beginPath(); g.arc(w * 0.72, h * 0.2, 18, 0, 7); g.fill();
  g.fillStyle = "#1a2040"; g.beginPath(); g.moveTo(0, h * 0.72); for (let x = 0; x <= w; x += 16) g.lineTo(x, h * (0.6 + 0.07 * Math.abs(Math.sin(x / 41)))); g.lineTo(w, h); g.lineTo(0, h); g.fill();
  for (let i = 0; i < 70; i++) { g.fillStyle = ["#ffd07a", "#ffe9b0", "#ff9a7a"][i % 3]; g.fillRect(r() * w, h * (0.66 + r() * 0.3), 3, 3); }
});

// ---------------------------------------------------------------- objetos
/** pan de pascua: domo oscuro con frutas confitadas, nueces y una tajada cortada. r = radio */
function panDePascua(x, y, z, r, parent, tajada = true) {
  const gr = new THREE.Group(); gr.position.set(x, y, z);
  const corteza = E.ctex("cortezaPP", 256, 128, (g, w, h) => { const q = E.rng(11); g.fillStyle = "#6a3618"; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.fillStyle = ["#7e4420", "#5a2c12", "#8a5028"][i % 3]; g.fillRect(q() * w, q() * h, 3 + q() * 5, 2 + q() * 3); }
    for (let i = 0; i < 70; i++) { g.fillStyle = ["#d0302a", "#3f9a4a", "#f0b02a", "#e8d2a0", "#c04a8a"][i % 5]; g.beginPath(); g.ellipse(q() * w, h * (0.15 + q() * 0.85), 3 + q() * 3, 2 + q() * 2, q() * 3, 0, 7); g.fill(); } });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), M("#ffffff", corteza, { roughness: 0.7 })); dome.scale.y = 0.72; dome.castShadow = true; gr.add(dome);
  cil(r * 1.0, r * 1.0, r * 0.12, M("#ffffff", corteza), 0, -r * 0.05, 0, gr, 28);
  // nueces y almendras encima
  for (let i = 0; i < 7; i++) { const a = i * 0.9, rr = r * (0.25 + 0.5 * ((i * 37) % 10) / 10), yy = Math.sqrt(Math.max(0, r * r - rr * rr)) * 0.72; const n = bola(r * 0.09, M(i % 2 ? "#a8743a" : "#d8b07a"), Math.cos(a) * rr, yy, Math.sin(a) * rr, gr, 8); n.scale.set(1.3, 0.6, 1); }
  // plato
  cil(r * 1.35, r * 1.2, r * 0.06, M("#f6f2ea", null, { roughness: 0.3 }), 0, -r * 0.12, 0, gr, 32);
  if (tajada) { // tajada cortada al lado: miga clara con frutas de colores
    const miga = E.ctex("migaPP", 128, 128, (g, w, h) => { const q = E.rng(5); g.fillStyle = "#c8945a"; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.fillStyle = ["#d0302a", "#3f9a4a", "#f0b02a", "#5a3418", "#e8d2a0"][i % 5]; g.fillRect(q() * w, q() * h, 4 + q() * 5, 4 + q() * 4); } });
    const t = caja(r * 0.5, r * 0.55, r * 0.14, [M("#6a3618"), M("#6a3618"), M("#6a3618"), M("#6a3618"), M("#ffffff", miga), M("#ffffff", miga)], r * 0.95, r * 0.18, r * 0.9, gr); t.rotation.set(-0.15, 0.6, 0.0);
  }
  (parent || E.root).add(gr); return gr;
}
/** stollen de Sajonia (pan alargado, duro, agrietado) */
function stollen(x, y, z, L, parent, yaw = 0, duro = true) {
  const gr = new THREE.Group(); gr.position.set(x, y, z); gr.rotation.y = yaw;
  const tex = E.ctex("stollen" + duro, 128, 64, (g, w, h) => { const q = E.rng(duro ? 2 : 3); g.fillStyle = duro ? "#b8996e" : "#d8b07a"; g.fillRect(0, 0, w, h); g.strokeStyle = duro ? "#6a5232" : "#a87a42"; g.lineWidth = 2;
    for (let i = 0; i < 14; i++) { g.beginPath(); let px = q() * w, py = q() * h; g.moveTo(px, py); for (let k = 0; k < 3; k++) { px += (q() - 0.5) * 20; py += (q() - 0.5) * 14; g.lineTo(px, py); } g.stroke(); }
    if (!duro) { g.fillStyle = "#fbfaf4"; for (let i = 0; i < 200; i++) g.fillRect(q() * w, q() * h * 0.6, 2, 2); } });
  const b = new THREE.Mesh(new THREE.CapsuleGeometry(L * 0.22, L * 0.6, 6, 14), M("#ffffff", tex, { roughness: 0.9 })); b.rotation.z = Math.PI / 2; b.scale.set(0.6, 1, 0.85); b.position.y = L * 0.13; b.castShadow = true; gr.add(b);
  const lomo = new THREE.Mesh(new THREE.CapsuleGeometry(L * 0.1, L * 0.55, 4, 10), M("#ffffff", tex)); lomo.rotation.z = Math.PI / 2; lomo.position.set(0, L * 0.25, -L * 0.04); lomo.scale.set(0.6, 1, 0.8); gr.add(lomo);
  (parent || E.root).add(gr); return gr;
}
/** bloque de mantequilla en plato de oro */
function mantequilla(x, y, z, s, parent, oro = true) {
  const gr = new THREE.Group(); gr.position.set(x, y, z);
  if (oro) cil(s * 0.85, s * 0.75, s * 0.06, M("#e3b64a", null, { metalness: 0.6, roughness: 0.3 }), 0, s * 0.03, 0, gr, 28);
  const b = caja(s * 0.9, s * 0.5, s * 0.55, M("#f6dc6a", null, { roughness: 0.45 }), 0, s * 0.31, 0, gr);
  const cor = caja(s * 0.22, s * 0.36, s * 0.04, M("#f9e88a"), s * 0.15, s * 0.6, 0.0, gr); cor.rotation.z = 0.5;
  (parent || E.root).add(gr); return gr;
}
/** nabo: bulbo blanco con hombros morados y hojas */
function nabo(x, y, z, s, parent, yaw = 0) {
  const gr = new THREE.Group(); gr.position.set(x, y, z); gr.rotation.set(0.3, yaw, 1.2);
  const bl = bola(s, M("#f4f0ea"), 0, 0, 0, gr, 14); bl.scale.y = 0.9;
  const mo = new THREE.Mesh(new THREE.SphereGeometry(s * 1.01, 14, 6, 0, Math.PI * 2, 0, 1.0), M("#8a3a8a")); gr.add(mo);
  const raiz = new THREE.Mesh(new THREE.ConeGeometry(s * 0.2, s * 1.2, 6), M("#e8e0d4")); raiz.position.y = -s * 1.3; raiz.rotation.x = Math.PI; gr.add(raiz);
  for (let i = 0; i < 4; i++) { const h = new THREE.Mesh(new THREE.ConeGeometry(s * 0.25, s * 2.2, 5), M("#4a8a3a")); h.position.set(Math.cos(i * 1.6) * s * 0.3, s * 1.6, Math.sin(i * 1.6) * s * 0.3); h.rotation.set(Math.sin(i * 1.6) * 0.4, 0, -Math.cos(i * 1.6) * 0.4); h.scale.z = 0.3; gr.add(h); }
  (parent || E.root).add(gr); return gr;
}
/** cántaro de greda para el aceite */
function cantaro(x, y, z, s, parent) {
  const pts = [[0.0, 0], [0.16, 0], [0.24, 0.12], [0.26, 0.3], [0.2, 0.46], [0.09, 0.56], [0.08, 0.66], [0.11, 0.7]].map(([a, b]) => new THREE.Vector2(a * s, b * s));
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 20), M("#ffffff", E.ctex("greda", 64, 64, (g, w, h) => { g.fillStyle = "#a8603a"; g.fillRect(0, 0, w, h); g.fillStyle = "#e8d2a0"; g.fillRect(0, 22, w, 4); g.fillRect(0, 34, w, 2); }), { side: THREE.DoubleSide }));
  m.position.set(x, y, z); m.castShadow = true; (parent || E.root).add(m);
  const asa = new THREE.Mesh(new THREE.TorusGeometry(0.1 * s, 0.02 * s, 6, 12, Math.PI), M("#a8603a")); asa.position.set(x + 0.2 * s, y + 0.45 * s, z); asa.rotation.z = -Math.PI / 2; (parent || E.root).add(asa);
  return m;
}
/** saco de harina con letras */
function saco(x, z, s, txt, yaw = 0, y = 0) {
  const tx = E.ctex("saco" + txt, 128, 128, (g, w, h) => { g.fillStyle = "#e2d4b0"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(90,70,40,0.25)"; for (let i = 0; i < w; i += 6) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); } g.fillStyle = "#6a3a22"; g.textAlign = "center"; g.textBaseline = "middle"; fitText(g, txt, 34, 110, "DejaVu Sans"); g.fillText(txt, w / 2, h / 2); }, false);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.28 * s, 0.34 * s, 0.75 * s, 14), M("#ffffff", tx)); m.position.set(x, y + 0.375 * s, z); m.rotation.y = yaw; m.castShadow = true; E.root.add(m);
  const top = bola(0.28 * s, M("#e2d4b0"), x, y + 0.75 * s, z); top.scale.y = 0.5; return m;
}
/** vela con llama que brilla */
function vela(x, y, z, parent, h = 0.22) {
  const gr = new THREE.Group(); gr.position.set(x, y, z);
  cil(0.025, 0.028, h, M("#f4efe2"), 0, h / 2, 0, gr, 10);
  const fl = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), E.brillo("#ffcf6a", 7, true)); fl.scale.y = 1.8; fl.position.y = h + 0.035; fl.castShadow = false; gr.add(fl);
  (parent || E.root).add(gr); return gr;
}
/** arbolito de pascua con bolitas que brillan */
function arbolito(x, y, z, h) {
  const gr = new THREE.Group(); gr.position.set(x, y, z); const pino = M("#ffffff", E.PAINT.leaves("#2f6a3a"));
  cil(h * 0.05, h * 0.06, h * 0.2, M("#5a3420"), 0, h * 0.1, 0, gr, 8);
  for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(h * (0.34 - i * 0.07), h * 0.34, 14), pino); c.position.y = h * (0.3 + i * 0.17); c.castShadow = true; gr.add(c); }
  const cols = ["#ff4a4a", "#ffd04a", "#6ab8ff", "#ff9adf", "#f4f2ec"];
  for (let i = 0; i < 16; i++) { const t = i / 16, yy = h * (0.25 + 0.65 * t), r = h * (0.3 - 0.27 * t) + 0.01, a = i * 2.4;
    const b = new THREE.Mesh(new THREE.SphereGeometry(h * 0.025, 8, 6), E.brillo(cols[i % 5], 3, true)); b.position.set(Math.cos(a) * r, yy, Math.sin(a) * r); gr.add(b); }
  const est = new THREE.Mesh(new THREE.OctahedronGeometry(h * 0.06), E.brillo("#ffd04a", 6, true)); est.position.y = h * 0.98; gr.add(est);
  E.add(gr); return gr;
}
/** ventana con marco y vista (lee desde +z) */
function ventana(x, y, z, w, h, tex, parent) {
  const gr = new THREE.Group(); gr.position.set(x, y, z); gr.add(placa(tex, w, h, true));
  const mad = M("#ffffff", E.PAINT.planks("#e9e0cc"));
  for (const [ww, hh, px, py] of [[w + 0.24, 0.14, 0, h / 2], [w + 0.34, 0.16, 0, -h / 2 - 0.02], [0.14, h, -w / 2, 0], [0.14, h, w / 2, 0], [0.06, h, 0, 0], [w, 0.06, 0, h * 0.12]]) caja(ww, hh, 0.14, mad, px, py, 0.04, gr);
  (parent || E.root).add(gr); return gr;
}
/** cuenco grande de greda */
function cuenco(x, y, z, r, parent) {
  const pts = [[0, 0], [r * 0.55, 0], [r * 0.85, r * 0.2], [r, r * 0.55], [r * 1.02, r * 0.6], [r * 0.96, r * 0.6], [r * 0.8, r * 0.25], [0, r * 0.08]].map(([a, b]) => new THREE.Vector2(a, b));
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), M("#c87a4a", null, { side: THREE.DoubleSide })); m.position.set(x, y, z); m.castShadow = true; (parent || E.root).add(m);
  const masa = new THREE.Mesh(new THREE.CircleGeometry(r * 0.86, 24).rotateX(-Math.PI / 2), M("#d8a86a")); masa.position.set(x, y + r * 0.42, z); (parent || E.root).add(masa);
  return m;
}
/** frasco con contenido de color y tapa de género */
function frasco(x, y, z, s, col, parent, tapa = "#c0262a") {
  const v = new THREE.Mesh(new THREE.CylinderGeometry(0.07 * s, 0.07 * s, 0.16 * s, 16), new THREE.MeshStandardMaterial({ color: "#e8f2f4", transparent: true, opacity: 0.45, roughness: 0.1 })); v.position.set(x, y + 0.08 * s, z); (parent || E.root).add(v);
  cil(0.064 * s, 0.064 * s, 0.13 * s, M(col), x, y + 0.068 * s, z, parent, 14);
  const t = cil(0.085 * s, 0.075 * s, 0.03 * s, M(tapa), x, y + 0.17 * s, z, parent, 14); return t;
}

// ---------------------------------------------------------------- sets
function setComedor() {
  // comedor de Don Pancho en Nochebuena: mesa con el pan de pascua, cola de mono, arbolito, ventana de noche y mesón de cocina
  S.tablas(0, 0, 10, 7, { y: 0.0, pilotes: false, seed: 3 });
  const pt = papelTapiz("papelNav", "#e9d9b4", "#d8c49a"); pt.repeat.set(8, 4);
  const pared = M("#ffffff", pt), zoc = M("#ffffff", E.PAINT.planks("#7a4a2a"));
  caja(10, 4.2, 0.2, pared, 0, 2.1, -2.7); caja(0.2, 4.2, 7, pared, -5, 2.1, 0); caja(0.2, 4.2, 7, pared, 5, 2.1, 0);
  caja(10, 0.22, 0.06, zoc, 0, 0.11, -2.58); caja(10, 0.07, 0.05, zoc, 0, 1.0, -2.58);
  ventana(-1.5, 1.9, -2.59, 1.3, 1.6, vistaNoche);
  const cort = M("#ffffff", terciopelo("cortNav", "#2f6a3a"));
  for (const sx of [-1, 1]) caja(0.38, 2.3, 0.1, cort, -1.5 + sx * 0.92, 1.95, -2.5);
  // guirnalda con luces sobre la ventana
  for (let i = 0; i <= 12; i++) { const t = i / 12, x = -2.5 + 2 * t, y = 2.95 - 0.2 * Math.sin(Math.PI * ((t * 2) % 1)); const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.06, 0), M("#2f6a3a")); b.position.set(x, y, -2.45); E.root.add(b);
    if (i % 2) { const q = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), E.brillo(["#ff4a4a", "#ffd04a", "#6ab8ff"][i % 3], 3, true)); q.position.set(x, y - 0.06, -2.4); E.root.add(q); } }
  W.arbol = arbolito(-3.6, 0, -1.6, 2.4);
  // regalos bajo el arbolito
  for (const [x, z, s2, c] of [[-3.1, -1.0, 0.35, "#c0262a"], [-4.0, -0.9, 0.28, "#2f6ab8"], [-3.5, -0.6, 0.22, "#f2c85a"]]) { caja(s2, s2 * 0.8, s2, M(c), x, s2 * 0.4, z); caja(s2 * 0.18, s2 * 0.82, s2 * 1.02, M("#f4f2ec"), x, s2 * 0.4, z); }
  // cuadro y reloj
  const t = E.ctex("cuadroNav", 128, 100, (g, cw, ch) => { g.fillStyle = "#6f8a5a"; g.fillRect(0, 0, cw, ch); g.fillStyle = "#f4ead2"; g.beginPath(); g.moveTo(20, ch); g.lineTo(64, 30); g.lineTo(108, ch); g.fill(); }, false);
  const cu = placa(t, 0.9, 0.7); cu.position.set(0.9, 2.4, -2.58); E.root.add(cu); caja(1.0, 0.8, 0.03, M("#c99a3a"), 0.9, 2.4, -2.6);
  // mesa con mantel rojo navideño
  const mesa = new THREE.Group(); W.mesa = mesa;
  const mt = E.ctex("mantelNav", 128, 128, (g, w, h) => { g.fillStyle = "#b0262a"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(255,255,255,0.18)"; for (let i = 0; i < 8; i += 2) { g.fillRect(i * 16, 0, 6, h); g.fillRect(0, i * 16, w, 6); } });
  const mm = M("#ffffff", mt); caja(1.9, 0.05, 1.05, mm, 0, 0.78, 0, mesa); caja(1.92, 0.26, 1.07, mm, 0, 0.65, 0, mesa);
  for (const [px, pz] of [[-0.85, -0.45], [0.85, -0.45], [-0.85, 0.45], [0.85, 0.45]]) caja(0.06, 0.52, 0.06, M("#5a3a22"), px, 0.26, pz, mesa);
  const Y = 0.805;
  W.pan = panDePascua(0.05, Y + 0.02, 0.05, 0.2, mesa);
  // botella de cola de mono, vasos, velas, platos
  const bot = cil(0.05, 0.05, 0.26, M("#5a3418", null, { roughness: 0.2 }), -0.55, Y + 0.13, -0.15, mesa, 14); cil(0.018, 0.03, 0.08, M("#5a3418"), -0.55, Y + 0.3, -0.15, mesa, 10);
  const et = placa(E.ctex("etqCM", 128, 128, (g, w, h) => { g.fillStyle = "#f2e6c4"; g.fillRect(0, 0, w, h); g.fillStyle = "#7a1a1e"; g.textAlign = "center"; g.font = "bold 30px DejaVu Serif, serif"; g.fillText("COLA", w / 2, 50); g.fillText("DE MONO", w / 2, 88); }, false), 0.09, 0.09); et.position.set(-0.55, Y + 0.13, -0.098); mesa.add(et);
  for (const [px, pz] of [[-0.3, 0.3], [0.45, 0.28], [0.6, -0.2]]) { const v = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.1, 12), new THREE.MeshStandardMaterial({ color: "#e8d2a8", transparent: true, opacity: 0.6, roughness: 0.1 })); v.position.set(px, Y + 0.05, pz); mesa.add(v); cil(0.03, 0.027, 0.06, M("#c8a070"), px, Y + 0.03, pz, mesa, 12); }
  for (const [px, pz] of [[-0.6, 0.3], [0.7, 0.3]]) cil(0.14, 0.12, 0.015, M("#f6f2ea", null, { roughness: 0.3 }), px, Y + 0.008, pz, mesa, 24);
  vela(0.6, Y, -0.32, mesa, 0.2); vela(-0.25, Y, -0.35, mesa, 0.26);
  E.add(mesa);
  // sillas
  for (const [cx, cz, yaw] of [[-1.15, 0.2, Math.PI / 2], [1.15, 0.25, -Math.PI / 2]]) { const sl = new THREE.Group(); sl.position.set(cx, 0, cz); sl.rotation.y = yaw; const md = M("#ffffff", E.PAINT.planks("#6a3f26"));
    caja(0.46, 0.05, 0.46, md, 0, 0.47, 0, sl); caja(0.46, 0.55, 0.05, md, 0, 0.78, -0.21, sl); for (const [px, pz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) caja(0.04, 0.46, 0.04, md, px, 0.23, pz, sl); E.add(sl); }
  // mesón de cocina a la derecha: cuenco, miel, jengibre, frutas confitadas, harina
  const KX = 3.3, KZ = -1.9; W.KX = KX;
  const mes = M("#ffffff", E.PAINT.planks("#c99a5a")), az = M("#ffffff", E.ctex("azulejo", 128, 128, (g, w, h) => { g.fillStyle = "#f4f2ec"; g.fillRect(0, 0, w, h); g.strokeStyle = "#3f6fb5"; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.strokeRect(i * 32, 0, 32, h); g.strokeRect(0, i * 32, w, 32); } g.fillStyle = "#3f6fb5"; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(16 + i * 32, 16 + j * 32, 5, 0, 7); g.fill(); } }));
  caja(2.6, 0.9, 0.7, M("#ffffff", E.PAINT.planks("#7a4a2a")), KX, 0.45, KZ); caja(2.7, 0.06, 0.78, mes, KX, 0.93, KZ);
  const azul = caja(2.6, 1.0, 0.04, az, KX, 1.46, -2.58); azul.material.map.repeat?.set?.(4, 2);
  const Yk = 0.96;
  cuenco(KX, Yk, KZ + 0.05, 0.26);
  W.miel = frasco(KX - 0.75, Yk, KZ - 0.1, 1.4, "#e8a020", null, "#c0262a");
  W.fruta = frasco(KX + 0.7, Yk, KZ - 0.12, 1.4, "#3f9a4a", null, "#2f6ab8"); frasco(KX + 0.95, Yk, KZ + 0.05, 1.1, "#d0302a", null, "#f2c85a");
  // jengibre: raíz nudosa
  const jg = new THREE.Group(); jg.position.set(KX - 0.35, Yk + 0.03, KZ + 0.2); for (let i = 0; i < 5; i++) { const b = bola(0.035, M("#d8b07a"), i * 0.04 - 0.08, 0, (i % 2) * 0.03, jg, 8); b.scale.set(1.4, 0.8, 1); } E.root.add(jg); W.jengibre = jg;
  saco(KX + 1.6, KZ + 0.1, 0.9, "HARINA", 0.3);
  // lámpara colgante y luces
  const lam = new THREE.Group(); lam.position.set(0, 3.3, 0); cil(0.01, 0.01, 0.9, M("#2a2624"), 0, 0.45, 0, lam, 6);
  const pan2 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.3, 0.22, 20, 1, true), M("#e9c46a", null, { side: THREE.DoubleSide })); lam.add(pan2);
  const amp = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), E.brillo("#ffe2a0", 6, true)); amp.position.y = -0.06; lam.add(amp); E.add(lam);
  E.luz(0, 2.9, 0, "#ffd08a", 14, 7, { siempre: true });
  E.luz(-3.4, 1.4, -1.2, "#ff9a7a", 5, 4, { siempre: true });
  E.luz(KX, 2.2, -1.0, "#ffd9a8", 8, 5, { siempre: true });
  E.luz(0, 2.4, 2.8, "#ffd9a8", 10, 8, { siempre: true });
}

const XR = 60;
function setRoma() {
  // salón del Papa en 1490: piso de mármol ajedrezado, columnas, cortinas rojas, trono dorado, escritorio con pergamino y mantequilla
  const mt = marmol; mt.repeat?.set?.(6, 6);
  E.tbox(14, 0.2, 10, M("#ffffff", marmol), XR, -0.1, -1, 0, 2.5);
  const muro = M("#ffffff", E.PAINT.plaster("#e8d8b8")), oro = M("#e3b64a", null, { metalness: 0.6, roughness: 0.3 }), roj = M("#ffffff", terciopelo("cortRoma", "#9a1e26"));
  caja(14, 7, 0.3, muro, XR, 3.5, -5); caja(0.3, 7, 10, muro, XR - 7, 3.5, -1); caja(0.3, 7, 10, muro, XR + 7, 3.5, -1);
  // frisos y pinturas en la pared
  caja(14, 0.3, 0.4, M("#d6c6a4"), XR, 6.2, -4.8); caja(14, 0.25, 0.35, M("#d6c6a4"), XR, 0.12, -4.8);
  for (const [x, c] of [[-4.6, "#5a7aa8"], [4.6, "#7a5aa8"]]) { const tx = E.ctex("fresco" + x, 160, 200, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c); gr.addColorStop(1, "#e8d2a0"); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = "#f2d27a"; g.beginPath(); g.arc(w / 2, h * 0.35, 28, 0, 7); g.fill(); g.fillStyle = "#e8e4dc"; g.beginPath(); g.ellipse(w * 0.3, h * 0.75, 30, 16, 0, 0, 7); g.ellipse(w * 0.7, h * 0.7, 36, 18, 0, 0, 7); g.fill(); }, false);
    const p = placa(tx, 1.6, 2.0); p.position.set(XR + x, 3.6, -4.83); E.root.add(p); caja(1.8, 2.2, 0.05, oro, XR + x, 3.6, -4.86); }
  // columnas
  const marmolCol = M("#efe8da", null, { roughness: 0.35 });
  for (const x of [-5.5, -2.6, 2.6, 5.5]) { cil(0.32, 0.36, 5.6, marmolCol, XR + x, 2.8, -3.9, null, 20); caja(0.9, 0.3, 0.9, M("#d6c6a4"), XR + x, 0.15, -3.9); caja(0.9, 0.35, 0.9, oro, XR + x, 5.7, -3.9);
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; caja(0.03, 5.4, 0.03, M("#d8d0c0"), XR + x + Math.cos(a) * 0.34, 2.8, -3.9 + Math.sin(a) * 0.34); } }
  // cortinas detrás del trono
  for (const sx of [-1, 1]) caja(1.1, 5.6, 0.15, roj, XR + sx * 1.3, 3.1, -4.7);
  caja(3.8, 0.6, 0.2, roj, XR, 5.9, -4.65);
  // trono dorado
  const tr = new THREE.Group(); tr.position.set(XR, 0, -3.6);
  caja(1.4, 0.3, 1.0, oro, 0, 0.15, 0, tr); caja(1.1, 0.5, 0.8, roj, 0, 0.55, 0, tr); caja(1.2, 2.4, 0.2, oro, 0, 1.6, -0.4, tr); caja(0.9, 1.9, 0.08, roj, 0, 1.55, -0.28, tr);
  for (const sx of [-1, 1]) { caja(0.14, 0.5, 0.8, oro, sx * 0.62, 0.95, 0, tr); bola(0.1, oro, sx * 0.62, 2.85, -0.4, tr); }
  const cr = caja(0.08, 0.5, 0.08, oro, 0, 3.05, -0.4, tr); caja(0.3, 0.08, 0.08, oro, 0, 3.1, -0.4, tr);
  E.add(tr);
  // escritorio con pergamino, tintero, sello y la mantequilla
  const es = new THREE.Group(); es.position.set(XR + 1.35, 0, -0.9); const mad = M("#ffffff", E.PAINT.planks("#5a3420"));
  caja(1.5, 0.08, 0.8, mad, 0, 0.92, 0, es); caja(1.4, 0.8, 0.7, mad, 0, 0.48, 0, es); caja(1.42, 0.1, 0.72, oro, 0, 0.1, 0, es);
  W.perg = placa(pergaminoTex("pergPapa", ["CARTA DE LA", "MANTEQUILLA", "1490"], true), 0.42, 0.52); W.perg.rotation.x = -Math.PI / 2 + 0.25; W.perg.position.set(-0.25, 0.97, 0.05); es.add(W.perg);
  cil(0.05, 0.06, 0.08, M("#1b1d21"), 0.45, 1.0, -0.2, es, 12); const pl = caja(0.015, 0.3, 0.05, M("#f4f0e6"), 0.47, 1.16, -0.2, es); pl.rotation.z = -0.4;
  W.mantR = mantequilla(0.35, 0.96, 0.15, 0.32, es);
  vela(-0.6, 0.96, -0.25, es, 0.3);
  E.add(es);
  // candelabros
  for (const sx of [-1, 1]) { const c = new THREE.Group(); c.position.set(XR + sx * 3.8, 0, -2.6); cil(0.06, 0.2, 1.8, oro, 0, 0.9, 0, c, 12); cil(0.25, 0.25, 0.04, oro, 0, 1.8, 0, c, 16);
    for (const dx of [-0.18, 0, 0.18]) vela(dx, 1.82, 0, c, 0.2); E.add(c); E.luz(XR + sx * 3.8, 2.3, -2.4, "#ffc87a", 6, 5, { siempre: true }); }
  E.luz(XR, 3.5, 2, "#fff0d0", 12, 10, { siempre: true });
}

const XP = 120;
function setPanaderia() {
  // panadería de Sajonia (1400s): muros de piedra, vigas, horno de ladrillo con fuego, mesón con stollen, sacos de harina, nabos y aceite
  S.tablas(XP, 0, 10, 7, { y: 0.0, pilotes: false, seed: 9, cols: ["#7a5232", "#6e4a2c", "#86593a", "#704c2e"] });
  const piedra = M("#ffffff", E.PAINT.stone("#8a8274"));
  caja(10, 4.4, 0.3, piedra, XP, 2.2, -3.2); caja(0.3, 4.4, 7, piedra, XP - 5, 2.2, 0); caja(0.3, 4.4, 7, piedra, XP + 5, 2.2, 0);
  const viga = M("#ffffff", E.PAINT.bark("#4a3020"));
  for (const x of [-3.6, -1.2, 1.2, 3.6]) { caja(0.25, 0.25, 7, viga, XP + x, 4.0, 0); caja(0.2, 4.0, 0.2, viga, XP + x, 2.0, -3.0); }
  caja(10, 0.25, 0.25, viga, XP, 3.0, -3.0);
  // horno de ladrillo abovedado con boca y fuego
  const hx = XP - 2.6, hz = -2.2; const hor = new THREE.Group(); hor.position.set(hx, 0, hz);
  caja(2.4, 1.0, 1.6, M("#ffffff", ladrillo), 0, 0.5, 0, hor);
  const dom = new THREE.Mesh(new THREE.SphereGeometry(1.15, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), M("#ffffff", ladrillo)); dom.scale.set(1, 0.85, 0.7); dom.position.y = 1.0; dom.castShadow = true; hor.add(dom);
  const boca = new THREE.Mesh(new THREE.CircleGeometry(0.42, 20, 0, Math.PI), new THREE.MeshBasicMaterial({ color: "#1a0a04" })); boca.position.set(0, 1.0, 0.82); hor.add(boca);
  caja(1.0, 0.12, 0.3, M("#6a3424"), 0, 0.95, 0.85, hor);
  cil(0.18, 0.22, 2.4, M("#ffffff", ladrillo), 0.5, 2.6, -0.3, hor, 10);
  E.add(hor);
  W.fuego = K.fuego(hx, hz + 0.55, 0.45, false); W.fuego.position.y = 1.0;
  E.luz(hx, 1.3, hz + 1.3, "#ff8a3a", 10, 5, { flicker: true, siempre: true });
  // pala de horno y leña
  const pa = caja(0.06, 0.06, 2.2, M("#a07444"), hx + 1.4, 1.2, hz + 0.6); pa.rotation.set(0.9, 0.2, 0);
  for (let i = 0; i < 6; i++) { const l = cil(0.08, 0.08, 0.7, M("#ffffff", E.PAINT.bark("#6a4a30")), hx - 0.9 + (i % 3) * 0.17, 0.09 + Math.floor(i / 3) * 0.15, hz + 1.1, null, 8); l.rotation.x = Math.PI / 2; }
  // mesón de trabajo con stollen duros y nabos
  const mz = -0.9; W.MZ = mz;
  const tab = M("#ffffff", E.PAINT.planks("#9a7048"));
  caja(2.8, 0.1, 1.0, tab, XP + 0.6, 0.9, mz); for (const [px, pz] of [[-1.3, -0.42], [1.3, -0.42], [-1.3, 0.42], [1.3, 0.42]]) caja(0.1, 0.86, 0.1, tab, XP + 0.6 + px, 0.43, mz + pz);
  const Y = 0.95; W.Y = Y;
  W.stollen = [stollen(XP - 0.3, Y, mz - 0.15, 0.5, null, 0.1), stollen(XP + 0.35, Y, mz - 0.25, 0.5, null, -0.15), stollen(XP + 1.0, Y, mz - 0.1, 0.48, null, 0.2)];
  W.nabos = new THREE.Group(); E.root.add(W.nabos);
  for (const [dx, dz, s2] of [[1.55, 0.1, 0.07], [1.7, -0.15, 0.06], [1.4, -0.25, 0.065]]) nabo(XP + dx, Y + s2, mz + dz, s2, W.nabos, dx * 3);
  W.cantaro = cantaro(XP + 1.85, Y, mz + 0.25, 0.55);
  const et = placa(E.ctex("etqNabo", 256, 96, (g, w, h) => { g.fillStyle = "#f2e6c4"; g.fillRect(0, 0, w, h); g.strokeStyle = "#3a2414"; g.lineWidth = 6; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = "#3a2414"; g.textAlign = "center"; g.textBaseline = "middle"; fitText(g, "ACEITE DE NABO", 40, 230); g.fillText("ACEITE DE NABO", w / 2, h / 2); }, false), 0.36, 0.13);
  et.position.set(XP + 1.85, Y + 0.17, mz + 0.25 + 0.27); E.root.add(et);
  // estantes con panes y sacos
  const est = M("#ffffff", E.PAINT.planks("#6a4a2e"));
  for (const y of [1.4, 2.1]) { caja(2.6, 0.06, 0.45, est, XP + 2.9, y, -2.8); for (let i = 0; i < 5; i++) stollen(XP + 1.9 + i * 0.5, y + 0.03, -2.8, 0.34, null, 0.1 * (i % 2)); }
  saco(XP + 4.2, -1.6, 1.0, "HARINA", 0.4); saco(XP + 4.1, -0.7, 0.9, "HARINA", -0.3); saco(XP - 4.1, -0.8, 0.95, "CENTENO", 0.2);
  // ventana pequeña con postigos y luz fría de invierno
  const vnt = placa(E.ctex("vSajonia", 64, 96, (g, w, h) => { g.fillStyle = "#c8d8f0"; g.fillRect(0, 0, w, h); g.fillStyle = "#f4f6fb"; g.fillRect(0, h * 0.7, w, h * 0.3); g.fillStyle = "#6a7a8a"; g.beginPath(); g.moveTo(0, h * 0.7); g.lineTo(w * 0.4, h * 0.45); g.lineTo(w, h * 0.7); g.fill(); }), 0.8, 1.1, true); vnt.position.set(XP + 1.0, 2.5, -3.04); E.root.add(vnt);
  for (const [ww, hh, px, py] of [[1.0, 0.1, 0, 0.6], [1.0, 0.1, 0, -0.6], [0.1, 1.2, -0.45, 0], [0.1, 1.2, 0.45, 0], [0.05, 1.1, 0, 0]]) caja(ww, hh, 0.1, viga, XP + 1.0 + px, 2.5 + py, -3.0);
  E.luz(XP + 1.0, 2.5, -2.2, "#cfe0ff", 6, 5, { siempre: true });
  E.luz(XP + 0.6, 3.2, 1.8, "#ffe2b8", 9, 8, { siempre: true });
  W.mantP = mantequilla(XP + 0.6, Y, mz + 0.15, 0.3, null, true);
}

const XD = 170;
function setCastillo() {
  // salón de los duques de Sajonia, de noche: muro de piedra, estandarte de Sajonia, chimenea con fuego, mesa con pergamino y velas
  S.tablas(XD, 0, 8, 6, { y: 0.0, pilotes: false, seed: 13, cols: ["#5a3a22", "#4e3220", "#62402a"] });
  const piedra = M("#ffffff", E.PAINT.stone("#7a7468"));
  caja(8, 5, 0.3, piedra, XD, 2.5, -2.8); caja(0.3, 5, 6, piedra, XD - 4, 2.5, 0); caja(0.3, 5, 6, piedra, XD + 4, 2.5, 0);
  // estandarte de Sajonia: franjas negras y amarillas con la banda verde de ruda
  const ban = E.ctex("banSajonia", 256, 384, (g, w, h) => { for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? "#1b1d21" : "#e8b830"; g.fillRect(0, (i * h) / 10, w, h / 10 + 1); }
    g.save(); g.translate(w / 2, h / 2); g.rotate(-0.6); g.fillStyle = "#2f7a3a"; g.fillRect(-w, -18, 2 * w, 36); g.fillStyle = "#4a9a4a"; for (let x = -w; x < w; x += 24) { g.beginPath(); g.arc(x, -18, 10, Math.PI, 0); g.fill(); } g.restore(); }, false);
  for (const x of [-2.4, 2.4]) { const p = placa(ban, 1.2, 1.9); p.position.set(XD + x, 3.0, -2.62); E.root.add(p); caja(1.4, 0.06, 0.06, M("#c9a23a"), XD + x, 3.98, -2.6); }
  // chimenea con fuego
  const ch = new THREE.Group(); ch.position.set(XD, 0, -2.5);
  caja(2.0, 0.25, 0.6, piedra, 0, 1.6, 0, ch); for (const sx of [-1, 1]) caja(0.3, 1.6, 0.6, piedra, sx * 0.85, 0.8, 0, ch); caja(1.4, 1.4, 0.1, new THREE.MeshBasicMaterial({ color: "#1a0d06" }), 0, 0.7, -0.25, ch);
  E.add(ch); W.fuegoC = K.fuego(XD, -2.35, 0.5, false); E.luz(XD, 1.0, -1.6, "#ff9a4a", 10, 6, { flicker: true, siempre: true });
  // mesa con mantel azul, pergamino, tintero y velas
  const mesa = new THREE.Group(); mesa.position.set(XD, 0, -0.6); const mad = M("#ffffff", E.PAINT.planks("#4a2e1c"));
  caja(2.2, 0.08, 0.9, mad, 0, 0.88, 0, mesa); for (const [px, pz] of [[-1, -0.38], [1, -0.38], [-1, 0.38], [1, 0.38]]) caja(0.1, 0.84, 0.1, mad, px, 0.42, pz, mesa);
  caja(2.24, 0.02, 0.5, M("#ffffff", terciopelo("mantelDuq", "#2a3a7a")), 0, 0.93, 0, mesa);
  W.pergD = placa(pergaminoTex("pergDuq", ["A SU SANTIDAD", "EN ROMA"], false), 0.4, 0.5); W.pergD.rotation.x = -Math.PI / 2 + 0.2; W.pergD.position.set(0.1, 0.95, 0.05); mesa.add(W.pergD);
  cil(0.05, 0.06, 0.08, M("#1b1d21"), 0.55, 0.98, -0.15, mesa, 12);
  for (const dx of [-0.8, 0.85]) vela(dx, 0.93, -0.2, mesa, 0.3);
  E.add(mesa);
  E.luz(XD, 2.2, 1.6, "#ffcf9a", 8, 6, { siempre: true });
}

const XM = 240, MAR_Y = 0;
function barco() {
  // velero de inmigrantes (1850): casco de madera, tres palos con velas recogidas a medias, bandera
  const gr = new THREE.Group(); const DECK = 2.45;
  const tx = (c, rep, rot = 0) => { const t = E.PAINT.planks(c).clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.rotation = rot; return t; };
  const casco = M("#ffffff", tx("#6a4a32", 0.45, Math.PI / 2)), cub = M("#ffffff", tx("#8e6640", 0.55)), osc = M("#1f1814"), blanco = M("#efe8da");
  const sh0 = new THREE.Shape(); sh0.moveTo(-2.3, -10); sh0.lineTo(2.3, -10); sh0.quadraticCurveTo(3.0, -4, 2.9, 1); sh0.quadraticCurveTo(2.7, 8, 0, 11.5); sh0.quadraticCurveTo(-2.7, 8, -2.9, 1); sh0.quadraticCurveTo(-3.0, -4, -2.3, -10);
  const pts = sh0.getPoints(14), scaled = (kx, ky = kx) => new THREE.Shape(pts.map((v) => new THREE.Vector2(v.x * kx, v.y * ky)));
  const ext = (shape, depth, y, mat) => { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 12 }); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); const m = new THREE.Mesh(g, mat); gr.add(m); return m; };
  ext(sh0, DECK + 1.2, -1.2, [cub, casco]);
  ext(scaled(1.025, 1.01), 0.35, 1.3, [blanco, blanco]);
  const ring = scaled(1, 1); ring.holes.push(new THREE.Path(pts.map((v) => new THREE.Vector2(v.x * 0.9, v.y * 0.95)))); ext(ring, 0.75, DECK, [casco, casco]);
  for (const sx of [-1, 1]) for (let z = -6; z <= 5; z += 1.6) { const v = new THREE.Mesh(new THREE.CircleGeometry(0.16, 12), osc); v.position.set(sx * 2.98, 1.9, z); v.rotation.y = sx * Math.PI / 2; gr.add(v); }
  const vela = M("#f1e8d2", null, { side: THREE.DoubleSide }), palo = M("#ffffff", E.PAINT.bark("#7a5232"));
  for (const [z, hgt] of [[-6, 15], [-0.5, 18], [6, 13]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.24, hgt, 10), palo); m.position.set(0, DECK + hgt / 2, z); gr.add(m);
    for (const [y, w] of [[DECK + hgt * 0.45, hgt * 0.42], [DECK + hgt * 0.75, hgt * 0.32]]) { const yard = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, w, 6), palo); yard.rotation.z = Math.PI / 2; yard.position.set(0, y, z + 0.2); gr.add(yard);
      const v = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, w * 0.95, 10), vela); v.rotation.z = Math.PI / 2; v.position.set(0, y - 0.35, z + 0.3); gr.add(v); } }
  const L = [], seg = (a, b) => L.push(...a, ...b);
  for (const [z, ht] of [[-6, DECK + 13], [-0.5, DECK + 15.5], [6, DECK + 11]]) for (const sx of [-1, 1]) for (const dz of [-1, 0, 1]) seg([0, ht, z], [sx * 2.95, DECK + 0.75, z + 1.2 + dz * 0.8]);
  const gl = new THREE.BufferGeometry(); gl.setAttribute("position", new THREE.Float32BufferAttribute(L, 3)); gr.add(new THREE.LineSegments(gl, new THREE.LineBasicMaterial({ color: "#2a1d14" })));
  return E.add(gr);
}
function setMuelle() {
  // puerto del sur de Chile hacia 1850: mar, muelle de tablas con barriles y cajas, casas de madera, volcán con nieve, velero anclado
  W.mar = E.water(3000, 3000, XM, MAR_Y, -400, "#2a6a8a");
  S.tablas(XM, 3.5, 3.2, 14, { y: 0.9, pilotes: true, seed: 21 });
  S.arena(XM, 14, 40, 8, { orilla: "-z" });
  S.pasto(XM, 22, 50, 12, { alto: 0.25, flores: true, foco: [XM, 18, 12] });
  for (const [x, z, w, d, h, wall, roof, sd] of [[-9, 22, 6, 5, 3.4, "#d8c4a4", "#7a4a3a", 1], [-2.5, 24, 5, 5, 3.2, "#c8d8c4", "#5a4a4a", 2], [7, 22.5, 6, 5, 3.6, "#e8d2b0", "#8a3a2a", 3], [13, 23.5, 5, 4, 3.0, "#d0c0d8", "#4a4a5a", 4]])
    S.casa(XM + x, z, w, d, h, wall, roof, Math.PI, 0, sd, { tipo: "tablas", chimenea: true });
  for (const [x, z] of [[-1.0, 9.5], [1.2, 10.2], [-0.9, 11.2]]) S.barril(XM + x, z, 0.9, x, 0.9);
  S.caja(XM + 1.0, 8.4, 0.9, 0.3, 0.9, "#8a6a42", "HAMBURGO");
  S.montana(XM + 60, -260, 120, 140, "volcan", { seed: 8, nieve: 0.5 });
  S.cordillera(XM - 300, -380, XM + 300, -420, { picos: 6, alto: 120, ancho: 200, tipo: "verde", seed: 5, nieve: 0.3 });
  for (const [x, z, sd] of [[-14, 18, 61], [16, 18.5, 62], [-18, 26, 63]]) S.arbol(XM + x, z, 1.2, sd, {});
  W.barco = barco(); W.barco.position.set(XM - 16, -0.3, -26); W.barco.rotation.y = 1.25;
  W.bandera = K.bandera(XM + 1.9, 0.9, 1.0, 4.5, 1.4);
  for (let i = 0; i < 3; i++) E.cloud(XM - 120 + i * 120, 90, -300, 60, i + 11);
}

export function build() {
  setComedor();
  setRoma();
  setPanaderia();
  setCastillo();
  setMuelle();
}

// ---------------------------------------------------------------- efectos 2D
const burst = (x, y, z, t, w = 1.6, col = "#fff3b0") => ({ key: "burst" + col + Math.round(t * 24), cw: 500, ch: 500, fx: (p) => fxBurst(p, t, col), x, y, z, w, h: w, center: true, lit: false });
const destello = (x, y, z, t, w = 1.2, col = [255, 236, 170]) => ({ key: "dest" + col.join("") + Math.round(t * 20), cw: 500, ch: 500, fx: (p, g) => S.fxDestello(p, g, t, col), x, y, z, w, h: w, soft: true, center: true, lit: false });
/** palabra grande con contorno negro */
const numero = (x, y, z, k, txt, col = "#ffd04a", w = 0.9) => ({ key: "num" + txt + col + Math.round(k * 10), cw: 640, ch: 300, x, y, z, w: w * Math.max(0.01, k), h: w * 0.47 * Math.max(0.01, k), center: true, lit: false,
  fx: (p, g) => { fitText(g, txt, 210, 600, "DejaVu Sans"); g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = 30; g.strokeStyle = "#1b1d21"; g.strokeText(txt, 320, 160); g.fillStyle = col; g.fillText(txt, 320, 160); } });
/** etiqueta con texto que se tacha con una X roja (k = aparición, xk = tachado 0..1) */
const tachado = (x, y, z, k, xk, txt, w = 0.85) => ({ key: "tach" + txt + Math.round(k * 10) + Math.round(xk * 10), cw: 640, ch: 300, x, y, z, w: w * Math.max(0.01, k), h: w * 0.47 * Math.max(0.01, k), center: true, lit: false,
  fx: (p, g) => { g.save(); g.translate(320, 150); g.rotate(-0.06); g.fillStyle = "#fff8e0"; g.strokeStyle = "#1b1d21"; g.lineWidth = 14; g.beginPath(); g.roundRect(-290, -100, 580, 200, 30); g.fill(); g.stroke();
    g.fillStyle = "#1b1d21"; g.textAlign = "center"; g.textBaseline = "middle"; fitText(g, txt, 130, 500, "DejaVu Sans"); g.fillText(txt, 0, 8);
    if (xk > 0) { g.strokeStyle = "#d0202a"; g.lineCap = "round"; g.lineWidth = 34; const a = Math.min(1, xk * 2), b = Math.max(0, xk * 2 - 1);
      g.beginPath(); g.moveTo(-250, -110); g.lineTo(-250 + 500 * a, -110 + 220 * a); g.stroke(); if (b > 0) { g.beginPath(); g.moveTo(250, -110); g.lineTo(250 - 500 * b, -110 + 220 * b); g.stroke(); } }
    g.restore(); } });
/** timbre de goma (APROBADO / NO) que cae girado */
const timbre = (x, y, z, k, txt, col = "#2a8a3a", w = 1.1) => ({ key: "timb" + txt + Math.round(k * 10), cw: 640, ch: 300, x, y, z, w: w * Math.max(0.01, k), h: w * 0.47 * Math.max(0.01, k), center: true, lit: false,
  fx: (p, g) => { g.save(); g.translate(320, 150); g.rotate(-0.14); g.strokeStyle = col; g.lineWidth = 18; g.beginPath(); g.roundRect(-280, -105, 560, 210, 24); g.stroke(); g.lineWidth = 6; g.beginPath(); g.roundRect(-258, -84, 516, 168, 16); g.stroke();
    g.fillStyle = col; g.textAlign = "center"; g.textBaseline = "middle"; fitText(g, txt, 150, 470, "DejaVu Sans"); g.fillText(txt, 0, 8); g.restore(); } });
/** globo de diálogo */
const globo = (x, y, z, k, lineas, w = 1.0, col = "#2a1610") => ({ key: "glb" + lineas.join("") + Math.round(k * 10), cw: 640, ch: 420, x, y, z, w: w * Math.max(0.01, k), h: w * 0.66 * Math.max(0.01, k), center: true, lit: false,
  fx: (p, g) => { p.ell(320, 180, 290, 160, "#ffffff", 12); p.poly([[170, 290], [120, 400], [250, 320]], "#ffffff", 0); p.stroke([[170, 300], [120, 400], [255, 325]], 12);
    g.fillStyle = col; g.textAlign = "center"; g.textBaseline = "middle"; lineas.forEach((l, i) => { fitText(g, l, 110, 480, "DejaVu Sans"); g.fillText(l, 320, 180 + (i - (lineas.length - 1) / 2) * 108); }); } });
/** carta sellada que vuela (sobre con sello rojo) */
const sobre = (x, y, z, f, w = 0.5) => ({ key: "sobre" + (f % 8 < 4 ? 0 : 1), cw: 400, ch: 300, x, y, z, w, h: w * 0.75, center: true, lit: false,
  fx: (p, g) => { g.save(); g.translate(200, 150); g.rotate(f % 8 < 4 ? -0.12 : 0.1); g.fillStyle = "#f2e6c4"; g.strokeStyle = "#1b1d21"; g.lineWidth = 10; g.beginPath(); g.roundRect(-160, -100, 320, 200, 10); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-160, -100); g.lineTo(0, 20); g.lineTo(160, -100); g.stroke(); g.fillStyle = "#b0262a"; g.beginPath(); g.arc(0, 20, 30, 0, 7); g.fill(); g.restore();
    g.strokeStyle = "rgba(255,255,255,0.8)"; g.lineWidth = 8; g.lineCap = "round"; for (const yy of [110, 150, 190]) { g.beginPath(); g.moveTo(10, yy); g.lineTo(40, yy); g.stroke(); } } });
/** estrellitas de dolor (diente contra pan duro) */
const estrellas = (x, y, z, f, w = 0.7) => ({ key: "estr" + (f % 12), cw: 300, ch: 200, x, y, z, w, h: w * 0.66, center: true, lit: false,
  fx: (p, g) => { for (let i = 0; i < 4; i++) { const a = f / 4 + i * 1.57, cx = 150 + Math.cos(a) * 100, cy = 100 + Math.sin(a) * 40; g.fillStyle = "#ffd04a"; g.strokeStyle = "#1b1d21"; g.lineWidth = 5; g.beginPath();
    for (let k = 0; k < 10; k++) { const r = k % 2 ? 9 : 22, b = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(cx + Math.cos(b) * r, cy + Math.sin(b) * r); } g.closePath(); g.fill(); g.stroke(); } } });

// ---------------------------------------------------------------- actores
const carta = (x, y, z, outfit, seed, g, opts = {}, extra = {}) => ({ x, y, z, outfit, seed, s: 0.85, bob: g.bob ?? 0, sq: g.sq ?? 0, roll: g.roll ?? 0, sx: g.sx ?? 1, ...extra,
  opts: { mode: "stand", expr: "neutral", blink: g.blink ?? E.blinkAt(0, seed), tilt: g.tilt ?? 0, headTilt: g.headTilt ?? 0, look: g.look ?? 0, nod: g.nod ?? 0, ...opts } });
const pop = (f, a, d = 10, sh = 2.2) => (f < a ? 0 : E.back(E.prog(f, a, a + d), sh));
const posado = (f, P, outfit, seed, claves, extraG = [], opts = {}, extra = {}) => {
  const A = E.poses(f, claves), g = E.mezclaGestos(E.vivo(f, seed, 0.4), { sq: A.sq, bob: A.bob, tilt: A.opts.tilt, headTilt: A.opts.headTilt }, ...extraG);
  return carta(P[0], P[1], P[2], outfit, seed, g, { brazos: A.opts.brazos, expr: A.opts.expr, look: A.opts.look ?? g.look, ...opts }, extra);
};

// posiciones
const DP = [-0.15, 0, -0.85];                 // Don Pancho detrás de la mesa de Nochebuena
const DK = [2.8, 0, -1.25], CK = [4.0, 0, -1.3]; // Don Pancho y la cocinera en el mesón
const PP = [XR - 0.1, 0, -2.3];               // el Papa delante del trono
const PE = [XR + 0.8, 0, -1.55];              // el Papa en el escritorio
const CA1 = [XR - 1.6, 0, -2.6], CA2 = [XR + 1.7, 0, -2.8]; // cardenales
const BA = [XP + 0.3, 0, -1.65], BB = [XP + 1.3, 0, -1.75]; // panaderos detrás del mesón
const MO = [XP - 0.55, 0, 0.15];               // monje
const DA = [XD - 0.45, 0, -1.25], DB = [XD + 0.55, 0, -1.35]; // duques

// ---------------------------------------------------------------- cuadro
export function frame(f) {
  const sh = shotAt(f), id = sh.id;
  const actors = [], fx = [];
  let cam, light = NAV, dof = { cInf: 0 }, flash = 0, shadow = [0, 0, 0, 6];

  W.fuego.userData.anim(f); W.fuegoC.userData.anim(f);
  W.mar.userData.flow(f, 0.0006, 0.002); W.bandera.userData.flap(f);
  W.barco.rotation.z = 0.02 * Math.sin(f / 24); W.barco.position.y = -0.4 + 0.08 * Math.sin(f / 17);
  // cada corte con destello blanco de 4 cuadros cuando cambia de época o lugar
  if ([48, 136, 388, 452, 540, 636, 690, 870, 930].includes(sh.a) && f - sh.a < 4) flash = 1 - (f - sh.a) / 4;

  // ---------- comedor de Nochebuena (planos 1, 13, 14, 16)
  if (id === 1 || id === 14 || id === 16) {
    light = NAV; shadow = [0, 0, 0, 5];
    let kd, gd = [], prop;
    if (id === 1) { kd = [[0, { brazos: ["cae", "senala"], expr: "grin", headTilt: -6 }], [24, { brazos: ["boca", "senala"], expr: "shock", headTilt: 6 }]]; gd = [E.gesto(f, 22, "sorpresa")]; }
    if (id === 14) { kd = [[777, { brazos: "cae", expr: "neutral", headTilt: -4 }], [800, { brazos: ["cae", "menton"], expr: "nervous", headTilt: 6 }], [852, { brazos: ["boca", "cae"], expr: "shock", headTilt: -6 }]]; gd = [E.gesto(f, 852, "sorpresa")]; prop = f < 800 ? "lupa" : f < 850 ? "lupa" : undefined; }
    if (id === 16) { kd = [[930, { brazos: ["cae", "senala"], expr: "grin", headTilt: -5 }], [955, { brazos: "encoge", expr: "nervous", headTilt: 7 }], [968, { brazos: "encoge", expr: "laugh", headTilt: -7 }]]; gd = [E.gesto(f, 968, "risa", { dur: 22 })]; }
    actors.push(posado(f, DP, E.DON_PANCHO, 4, kd, gd, { facing: 0.15, look: -0.3, ...(prop ? { prop, brazos: undefined } : {}) }));
    if (id === 1) {
      cam = E.camFromKeys([{ f: 0, pos: [0.9, 1.75, 2.2], look: [0.0, 1.05, -0.2], fov: 40 }, { f: 48, pos: [0.35, 1.5, 1.45], look: [0.0, 1.1, -0.4], fov: 40 }], f, {});
      if (f >= 20 && f < 44) fx.push(destello(0.05, 1.15, 0.1, (f - 20) / 24, 0.8));
      dof = { at: [0, 1.1, -0.3], cInf: 8 };
    } else if (id === 14) {
      cam = E.camFromKeys([{ f: 777, pos: [-0.6, 1.5, 1.9], look: [-0.05, 1.2, -0.4], fov: 40 }, { f: 870, pos: [0.15, 1.45, 1.75], look: [0.05, 1.2, -0.3], fov: 40 }], f, { kicks: [{ f: 856, amp: 1 }] });
      if (f < 855) fx.push(tachado(0.0, 1.2, 0.3, pop(f, 833, 9), f < 843 ? 0 : E.prog(f, 843, 852), "PAN", 0.45));
      if (f >= 855) { fx.push(numero(0.0, 1.2, 0.35, pop(f, 855, 9), "QUEQUE", "#ffd04a", 0.6)); if (f < 875) fx.push(burst(0, 1.45, 0.1, (f - 855) / 20, 1.0)); }
      dof = { at: [0, 1.2, -0.3], cInf: 8 };
    } else {
      cam = E.camFromKeys([{ f: 930, pos: [0.0, 1.6, 2.4], look: [0.0, 1.1, -0.3], fov: 40 }, { f: 971, pos: [0.6, 1.7, 2.1], look: [0.0, 1.1, -0.3], fov: 40, roll: -0.05, ease: "out" }, { f: 991, pos: [0.85, 1.75, 2.15], look: [0.0, 1.05, -0.25], fov: 40, roll: -0.03 }], f, { kicks: [{ f: 971, amp: 1.2 }] });
      fx.push(tachado(0.0, 1.22, 0.3, pop(f, 958, 8), f < 966 ? 0 : E.prog(f, 966, 975), "PAN", 0.4));
      dof = { at: [0, 1.1, -0.3], cInf: 7 };
    }
  }

  // ---------- cocina (plano 13): miel, jengibre y frutas confitadas al cuenco
  if (id === 13) {
    light = NAV; shadow = [3.3, 0, -1.6, 4];
    const kd = [[690, { brazos: ["cae", "explica"], expr: "grin", headTilt: -5 }], [714, { brazos: ["cae", "arriba"], expr: "laugh", headTilt: 6 }], [730, { brazos: ["explica", "cae"], expr: "grin", headTilt: -6 }], [746, { brazos: "celebra", expr: "laugh", headTilt: 5 }]];
    actors.push(posado(f, DK, E.DON_PANCHO, 4, kd, [E.gesto(f, 746, "salto", { alto: 0.12 })], { facing: 0.35, look: 0.5 }));
    actors.push(posado(f, CK, COCI, 23, [[690, { brazos: "jarra", expr: "smile", headTilt: 5 }], [730, { brazos: ["cae", "senala"], expr: "grin", headTilt: -5 }], [750, { brazos: "celebra", expr: "laugh" }]], [E.gesto(f, 731, "asiente")], { facing: -0.35, look: -0.5 }));
    cam = E.camFromKeys([{ f: 690, pos: [2.9, 1.8, 2.3], look: [3.4, 1.3, -1.5], fov: 40 }, { f: 777, pos: [3.6, 1.65, 1.6], look: [3.45, 1.3, -1.5], fov: 40 }], f, {});
    const KZ = -1.9, Yk = 0.96;
    // ingredientes que saltan al cuenco: cada uno con su letrero
    for (const [f0, txt, col, x0] of [[713, "MIEL", "#ffb02a", 2.55], [728, "JENGIBRE", "#f4d6a0", 2.95], [745, "FRUTAS CONFITADAS", "#7ad06a", 4.0]]) {
      const fin = f0 === 713 ? 728 : f0 === 728 ? 745 : 999, k = f < fin ? pop(f, f0, 9) : 0; if (k > 0) fx.push(numero(3.4, 2.0, -1.0, k, txt, col, txt.length > 8 ? 0.95 : 0.6));
      if (f >= f0 && f < f0 + 14) fx.push(destello(3.3, Yk + 0.2, KZ + 0.15, (f - f0) / 14, 0.5));
    }
    W.miel.rotation.z = f >= 708 && f < 724 ? -0.9 * Math.sin(Math.PI * E.prog(f, 708, 724)) : 0;
    dof = { at: [3.3, 1.2, -1.6], cInf: 6 };
  }

  // ---------- Roma (planos 2, 8, 10, 15)
  if (id === 2 || id === 8 || id === 10 || id === 15) {
    light = ROMA; shadow = [XR, 0, -2, 6];
    actors.push(posado(f, CA1, CARD, 31, [[sh.a, { brazos: ["cae", "cruzados"], expr: "neutral", headTilt: 4 }], [sh.a + 30, { brazos: "cruzados", expr: id === 8 ? "stern" : "smile", headTilt: -4 }]], [], { facing: 0.4, look: 0.5 }));
    actors.push(posado(f, CA2, CARD, 32, [[sh.a, { brazos: "cae", expr: "neutral", headTilt: -3 }], [sh.a + 26, { brazos: ["menton", "cae"], expr: id === 8 ? "stern" : "smile", headTilt: 5 }]], [], { facing: -0.4, look: -0.5 }));
    if (id === 2) {
      const kp = [[48, { brazos: ["cae", "explica"], expr: "neutral", headTilt: -4 }], [76, { brazos: ["cae", "arriba"], expr: "grin", headTilt: 6 }], [108, { brazos: ["boca", "cae"], expr: "shock", headTilt: -6 }]];
      actors.push(posado(f, PP, PAPA, 41, kp, [E.gesto(f, 76, "golpe", { dir: 1 }), E.gesto(f, 108, "sorpresa")], { facing: 0.1, look: 0.3 }));
      cam = E.camFromKeys([{ f: 48, pos: [XR + 0.3, 3.2, 6.5], look: [XR, 1.8, -2.5], fov: 42 }, { f: 100, pos: [XR + 0.6, 1.8, 2.6], look: [XR + 0.4, 1.4, -2.0], fov: 40 }, { f: 136, pos: [XR + 1.2, 1.55, 1.0], look: [XR + 1.4, 1.1, -0.8], fov: 40 }], f, { kicks: [{ f: 78, amp: 0.8 }] });
      fx.push(timbre(XR - 0.1, 2.75, -2.0, pop(f, 77, 8), "PERMISO", "#2a8a3a", 1.0));
      if (f >= 108) { fx.push(destello(XR + 1.7, 1.25, -0.75, ((f - 108) % 24) / 24, 0.8)); fx.push(numero(XR + 1.65, 1.62, -0.6, pop(f, 110, 9), "MANTEQUILLA", "#ffe066", 0.9)); }
      dof = { at: f < 105 ? [PP[0], 1.5, PP[2]] : [XR + 1.7, 1.1, -0.8], cInf: f < 70 ? 2 : 7 };
    }
    if (id === 8) {
      const kp = [[452, { brazos: ["cae", "menton"], expr: "nervous", headTilt: 5 }], [472, { brazos: ["jarra", "cae"], expr: "stern", headTilt: -6 }]];
      actors.push(posado(f, PP, PAPA, 41, kp, [E.gesto(f, 471, "niega")], { facing: 0.0, look: 0 }));
      cam = E.camFromKeys([{ f: 452, pos: [XR - 0.2, 1.7, 1.2], look: [XR - 0.1, 1.6, -2.3], fov: 40 }, { f: 495, pos: [XR - 0.1, 1.65, 0.6], look: [XR - 0.1, 1.62, -2.3], fov: 40, roll: 0.03 }], f, { kicks: [{ f: 476, amp: 1.2 }] });
      fx.push(timbre(XR - 0.1, 2.0, -1.6, pop(f, 475, 7), "NO", "#c0262a", 0.9));
      dof = { at: [PP[0], 1.6, PP[2]], cInf: 9 };
    }
    if (id === 10) {
      const kp = [[540, { brazos: ["cae", "explica"], expr: "smile", headTilt: 5 }], [560, { brazos: ["cae", "arriba"], expr: "grin", headTilt: -6 }]];
      actors.push(posado(f, PE, PAPA, 43, kp, [E.gesto(f, 560, "asiente")], { facing: 0.4, look: 0.5, prop: "pluma", brazos: undefined }));
      cam = E.camFromKeys([{ f: 540, pos: [XR + 1.9, 1.8, 1.6], look: [XR + 1.2, 1.2, -0.9], fov: 40 }, { f: 590, pos: [XR + 1.5, 1.55, 0.6], look: [XR + 1.1, 1.05, -0.9], fov: 40 }], f, {});
      fx.push(numero(XR + 1.1, 1.95, -0.6, pop(f, 553, 9), "1490", "#ffd04a", 0.8));
      if (f >= 572) fx.push(destello(XR + 1.1, 1.1, -0.85, ((f - 572) % 20) / 20, 0.6, [255, 200, 120]));
      dof = { at: [XR + 1.1, 1.1, -0.9], cInf: 7 };
    }
    if (id === 15) {
      const kp = [[870, { brazos: ["cae", "explica"], expr: "grin", headTilt: -5 }], [896, { brazos: ["cae", "arriba"], expr: "laugh", headTilt: 6 }]];
      actors.push(posado(f, PP, PAPA, 41, kp, [E.gesto(f, 896, "golpe", { dir: 1 })], { facing: 0.1, look: 0.3 }));
      cam = E.camFromKeys([{ f: 870, pos: [XR + 0.5, 1.7, 2.6], look: [XR, 1.6, -2.3], fov: 40 }, { f: 930, pos: [XR + 0.2, 1.65, 1.6], look: [XR - 0.05, 1.62, -2.3], fov: 40, roll: -0.03 }], f, { kicks: [{ f: 898, amp: 1 }] });
      fx.push(timbre(XR - 0.1, 2.75, -2.0, pop(f, 897, 8), "PERMISO", "#2a8a3a", 1.0));
      dof = { at: [PP[0], 1.6, PP[2]], cInf: 8 };
    }
  }

  // ---------- panadería de Sajonia (planos 3, 4, 5, 6, 9, 11)
  if ([3, 4, 5, 6, 9, 11].includes(id)) {
    light = id === 11 ? SAJ_FIESTA : SAJ; shadow = [XP, 0, -1, 5];
    const Y = W.Y, mz = W.MZ;
    W.mantP.visible = id === 11;
    if (id === 3) {
      actors.push(posado(f, BA, PANA, 51, [[136, { brazos: ["cae", "senala"], expr: "grin", headTilt: -5 }], [160, { brazos: "jarra", expr: "smile_closed", headTilt: 6 }]], [E.gesto(f, 140, "asiente")], { facing: 0.3, look: 0.4 }));
      cam = E.camFromKeys([{ f: 136, pos: [XP - 0.9, 1.5, 1.5], look: [XP + 0.1, 1.2, mz - 0.3], fov: 40 }, { f: 184, pos: [XP + 0.9, 1.55, 1.3], look: [XP + 0.45, 1.25, mz - 0.3], fov: 40 }], f, {});
      fx.push(numero(XP + 0.3, 1.2, mz + 0.35, pop(f, 152, 9), "STOLLEN", "#f4e4c0", 0.55));
      dof = { at: [XP + 0.3, 1.2, mz - 0.4], cInf: 4 };
    }
    if (id === 4) {
      // llega el monje y prohíbe la mantequilla
      const p = E.paso(f, 184, 212, 0.9, 2.0), g = E.mezclaGestos(E.vivo(f, 61, p.anda ? 0.3 : 1), p.anda ? { roll: p.roll, sq: p.sq } : {}, E.gesto(f, 240, "niega"));
      const A = E.poses(f, [[184, { brazos: "cae", expr: "stern" }], [214, { brazos: ["cae", "senala"], expr: "stern" }], [238, { brazos: ["jarra", "senala"], expr: "stern" }]]);
      actors.push(carta(MO[0] - 0.6 + Math.min(0.6, p.dist), 0, MO[2], MONJE, 61, g, { mode: p.anda ? "stroll" : "stand", phase: p.phase, brazos: p.anda ? undefined : A.opts.brazos, expr: "stern", facing: 0.5 }));
      actors.push(posado(f, BA, PANA, 51, [[184, { brazos: "jarra", expr: "smile" }], [218, { brazos: ["boca", "cae"], expr: "shock", headTilt: -6 }], [244, { brazos: "cabeza", expr: "pained", headTilt: 7 }]], [E.gesto(f, 217, "sorpresa")], { facing: -0.4, look: -0.6 }));
      actors.push(posado(f, BB, PANB, 52, [[184, { brazos: "cae", expr: "smile" }], [222, { brazos: ["cae", "boca"], expr: "shock", headTilt: 5 }]], [E.gesto(f, 221, "sorpresa")], { facing: -0.4, look: -0.6 }));
      cam = E.camFromKeys([{ f: 184, pos: [XP + 0.6, 1.9, 4.6], look: [XP + 0.0, 1.35, -0.7], fov: 42 }, { f: 272, pos: [XP + 0.2, 1.75, 3.7], look: [XP - 0.05, 1.4, -0.7], fov: 40 }], f, { kicks: [{ f: 244, amp: 0.6 }] });
      fx.push(numero(XP - 0.05, 2.15, MO[2], pop(f, 219, 9), "ADVIENTO: AYUNO", "#f4e4c0", 0.95));
      fx.push(tachado(XP + 0.3, 1.15, mz + 0.55, pop(f, 238, 8), f < 244 ? 0 : E.prog(f, 244, 254), "MANTEQUILLA", 0.75));
      dof = { at: [XP - 0.1, 1.4, -0.7], cInf: 3 };
    }
    if (id === 5) {
      // inserto: aceite de nabo
      actors.push(posado(f, BB, PANB, 52, [[272, { brazos: ["cae", "senala"], expr: "nervous", headTilt: -5 }], [318, { brazos: "encoge", expr: "nervous", headTilt: 6 }]], [], { facing: -0.3, look: -0.5, prop: "botella", brazos: undefined }));
      cam = E.camFromKeys([{ f: 272, pos: [XP + 2.6, 1.3, 0.6], look: [XP + 1.7, 1.05, mz + 0.1], fov: 40 }, { f: 335, pos: [XP + 2.2, 1.2, 0.15], look: [XP + 1.65, 1.05, mz + 0.05], fov: 40 }], f, {});
      fx.push(numero(XP + 1.6, 1.55, mz + 0.35, pop(f, 318, 9), "NABO", "#e8a0e8", 0.45));
      dof = { at: [XP + 1.75, 1.05, mz + 0.2], cInf: 9 };
    }
    if (id === 6) {
      // el panadero muerde el pan duro: ¡TOC!
      actors.push(posado(f, BA, PANA, 51, [[335, { brazos: "cae", expr: "grin", headTilt: -4 }], [357, { brazos: ["boca", "cae"], expr: "pained", headTilt: 8 }], [372, { brazos: "cabeza", expr: "dazed", headTilt: -7 }]], [E.gesto(f, 357, "golpe", { dir: -1 })], { facing: 0.1, look: 0, prop: f < 357 ? "panduro" : undefined, ...(f < 357 ? { brazos: undefined } : {}) }));
      cam = E.camFromKeys([{ f: 335, pos: [XP + 0.55, 1.7, 1.2], look: [XP + 0.35, 1.55, -1.65], fov: 40 }, { f: 388, pos: [XP + 0.42, 1.68, 0.75], look: [XP + 0.32, 1.57, -1.65], fov: 40 }], f, { kicks: [{ f: 358, amp: 1.3 }] });
      if (f >= 357) { fx.push(numero(XP + 0.55, 1.95, -1.2, pop(f, 357, 6), "¡TOC!", "#f4e4c0", 0.45)); fx.push(estrellas(BA[0], 1.95, BA[2] + 0.1, f, 0.5)); }
      dof = { at: [BA[0], 1.6, BA[2]], cInf: 10 };
    }
    if (id === 9) {
      // cuarenta años de pan duro: el panadero ya viejo golpea el pan contra el mesón
      actors.push(posado(f, BA, PANA_VIEJO, 53, [[495, { brazos: "cabeza", expr: "dazed", headTilt: 6 }], [518, { brazos: ["jarra", "cae"], expr: "pained", headTilt: -6 }]], [], { facing: 0.1, prop: "panduro", brazos: undefined }));
      cam = E.camFromKeys([{ f: 495, pos: [XP + 0.4, 1.6, 1.6], look: [XP + 0.3, 1.45, -1.6], fov: 40 }, { f: 540, pos: [XP + 0.35, 1.55, 0.9], look: [XP + 0.3, 1.5, -1.6], fov: 40 }], f, { kicks: [{ f: 510, amp: 0.5 }, { f: 525, amp: 0.5 }] });
      fx.push(numero(XP + 0.3, 2.1, -1.3, pop(f, 497, 9), "40 AÑOS", "#ffd04a", 0.6));
      for (const f0 of [508, 523]) if (f >= f0 && f < f0 + 8) fx.push(numero(XP + 0.9, 1.25, mz + 0.4, 1, "¡TOC!", "#f4e4c0", 0.4));
      dof = { at: [BA[0], 1.5, BA[2]], cInf: 7 };
    }
    if (id === 11) {
      // llega la carta y la mantequilla: fiesta en la panadería
      actors.push(posado(f, BA, PANA, 51, [[590, { brazos: ["boca", "cae"], expr: "shock", headTilt: -5 }], [608, { brazos: "celebra", expr: "laugh", headTilt: 6 }]], [E.gesto(f, 608, "salto", { alto: 0.25 })], { facing: 0.3, look: 0.4 }));
      actors.push(posado(f, BB, PANB, 52, [[590, { brazos: ["cae", "boca"], expr: "shock" }], [611, { brazos: "arriba", expr: "laugh", headTilt: -6 }]], [E.gesto(f, 611, "salto", { alto: 0.3 })], { facing: -0.3, look: -0.4 }));
      cam = E.camFromKeys([{ f: 590, pos: [XP + 0.6, 2.0, 2.4], look: [XP + 0.7, 1.3, -1.2], fov: 42 }, { f: 636, pos: [XP + 0.7, 1.6, 1.4], look: [XP + 0.7, 1.25, -1.1], fov: 40 }], f, {});
      const kS = E.prog(f, 590, 606); if (f < 610) fx.push(sobre(XP - 2.5 + 3.3 * E.smooth(kS), 2.6 - 0.9 * kS, mz + 0.3, f, 0.45));
      fx.push(numero(XP + 0.65, 2.1, mz - 0.1, pop(f, 600, 9), "CARTA DE LA MANTEQUILLA", "#ffe066", 0.9));
      if (f >= 606) fx.push(destello(XP + 0.6, Y + 0.25, mz + 0.2, ((f - 606) % 22) / 22, 0.9));
      dof = { at: [XP + 0.7, 1.3, -1.2], cInf: 4 };
    }
  } else W.mantP.visible = false;

  // ---------- castillo de los duques (plano 7)
  if (id === 7) {
    light = CAST; shadow = [XD, 0, -1, 4];
    actors.push(posado(f, DA, DUQ_A, 71, [[388, { brazos: ["cae", "explica"], expr: "stern", headTilt: -5 }], [415, { brazos: ["jarra", "senala"], expr: "grin", headTilt: 6 }]], [E.gesto(f, 414, "asiente")], { facing: 0.4, look: 0.5 }));
    actors.push(posado(f, DB, DUQ_B, 72, [[388, { brazos: "cae", expr: "neutral" }]], [], { facing: -0.2, look: -0.3, prop: "pluma", brazos: undefined }));
    cam = E.camFromKeys([{ f: 388, pos: [XD + 1.0, 1.8, 2.4], look: [XD + 0.05, 1.3, -1.0], fov: 40 }, { f: 452, pos: [XD + 0.25, 1.6, 1.7], look: [XD + 0.05, 1.35, -1.0], fov: 40 }], f, {});
    if (f >= 432) { const k = E.prog(f, 432, 452); fx.push(sobre(XD + 0.1 + 3.5 * E.smooth(k), 1.2 + 1.8 * k, -0.6 + 0.8 * k, f, 0.4)); }
    fx.push(numero(XD, 2.55, -1.0, pop(f, 436, 9), "ROMA", "#f4e4c0", 0.6));
    dof = { at: [XD, 1.3, -1.0], cInf: 6 };
  }

  // ---------- muelle del sur de Chile (plano 12)
  if (id === 12) {
    light = SUR; shadow = [XM, 0.9, 3, 7];
    const pas = (P, outfit, seed, f0, prop) => { const p = E.paso(f, f0, 690, 0.8, 1.9), g = E.mezclaGestos(E.vivo(f, seed, 0.3), { roll: p.roll, sq: p.sq });
      actors.push(carta(P[0], 0.9, P[2] + Math.min(3, p.dist), outfit, seed, g, { mode: p.anda ? "stroll" : "stand", phase: p.phase, expr: f > 676 ? "laugh" : "smile", facing: 0, prop })); };
    pas([XM - 0.5, 0, -1.6], INM_A, 81, 636, "maleta");
    pas([XM + 0.5, 0, -2.0], INM_B, 82, 640);
    pas([XM + 0.05, 0, -2.8], INM_C, 83, 642);
    cam = E.camFromKeys([{ f: 636, pos: [XM + 3.5, 3.0, 9.5], look: [XM - 1, 2.0, -6], fov: 44 }, { f: 690, pos: [XM + 1.3, 1.9, 4.4], look: [XM, 1.6, -0.5], fov: 40 }], f, {});
    fx.push(numero(XM + 0.2, 2.9, -0.6, pop(f, 680, 9), "CHILE", "#ffffff", 0.9));
    dof = { cInf: 0 };
  }

  if (!cam) cam = { pos: [0, 2, 6], look: [0, 1.5, 0], fov: 40, roll: 0 };
  return { cam, light, actors, fx, dof, flash, shadow };
}
