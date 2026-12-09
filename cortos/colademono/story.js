// ¿Por qué el trago de Navidad se llama "cola de mono"? La historia más famosa: Pedro Montt ("el Mono Montt") quiso irse
// de una fiesta, sus amigos le escondieron el revólver Colt, se acabó el vino y mezclaron aguardiente, café, leche y azúcar:
// el "Colt de Montt" -> "colemono" -> "cola de mono". Ojo: un diccionario chileno de la época dice que es por su color café.
// 15 planos sincronizados con la voz de Rodrigo (words.json, 33,25 s). Look suave, cartas "rick", Don Pancho abre y cierra (bucle).
// Dos sets: el living de Don Pancho en Navidad (x = 0) y el salón de 1900 de noche, con lámpara de velas y chimenea (x = 40).
import * as E from "/motor/web/engine.js";
import * as K from "/motor/web/kit3d.js";
import * as S from "/motor/web/suelos.js";
import { fxPuff, fxBurst, fxSplash } from "/motor/web/toonbase.js";
const { THREE } = E;

export const LOOK = "suave";
export const EXPO = 1.3;
export const TOTAL = 998; // 33,25 s de voz
const s = (f) => +(f / 30).toFixed(3);
export const CUES = [
  { t: 0.05, k: "pop", g: 0.5 }, { t: s(64), k: "ting" }, { t: s(105), k: "pop" }, { t: s(124), k: "whoosh" },
  { t: s(150), k: "whoosh", g: 0.5 }, { t: s(176), k: "pop", g: 0.6 }, { t: s(214), k: "whoosh" }, { t: s(240), k: "pop" },
  { t: s(260), k: "whoosh" }, { t: s(293), k: "creak", g: 0.5 }, { t: s(312), k: "whoosh" }, { t: s(338), k: "ting" },
  { t: s(352), k: "whoosh" }, { t: s(376), k: "thunk" }, { t: s(392), k: "pop", g: 0.6 }, { t: s(417), k: "whoosh" },
  { t: s(429), k: "thunk" }, { t: s(462), k: "pop" }, { t: s(470), k: "bubble", g: 0.6 }, { t: s(487), k: "whoosh" },
  { t: s(521), k: "splash", g: 0.5 }, { t: s(543), k: "splash", g: 0.5 }, { t: s(560), k: "splash", g: 0.5 }, { t: s(577), k: "pop" },
  { t: s(598), k: "whoosh" }, { t: s(627), k: "thunk" }, { t: s(640), k: "ting", g: 0.6 }, { t: s(654), k: "whoosh" },
  { t: s(679), k: "pop" }, { t: s(704), k: "whoosh" }, { t: s(730), k: "ting" }, { t: s(757), k: "whoosh" },
  { t: s(781), k: "pop" }, { t: s(805), k: "whoosh", g: 0.5 }, { t: s(847), k: "pop" }, { t: s(869), k: "whoosh" },
  { t: s(890), k: "thunk" }, { t: s(916), k: "whoosh" }, { t: s(979), k: "sting" }, { t: s(980), k: "pop" },
];
export const MUSIC = { bpm: 104, stop: s(962), drone: true };

// ---------------------------------------------------------------- planos
const SH = [
  { id: 1, a: 0, b: 90 }, { id: 2, a: 90, b: 130 }, { id: 3, a: 130, b: 216 }, { id: 4, a: 216, b: 262 },
  { id: 5, a: 262, b: 314 }, { id: 6, a: 314, b: 354 }, { id: 7, a: 354, b: 419 }, { id: 8, a: 419, b: 489 },
  { id: 9, a: 489, b: 600 }, { id: 10, a: 600, b: 656 }, { id: 11, a: 656, b: 706 }, { id: 12, a: 706, b: 759 },
  { id: 13, a: 759, b: 871 }, { id: 14, a: 871, b: 918 }, { id: 15, a: 918, b: 998 },
];
const shotAt = (f) => { const fi = Math.max(0, Math.round(f)); return SH.find((q) => fi >= q.a && fi < q.b) || SH[SH.length - 1]; };

// ---------------------------------------------------------------- vestuario
const MONTT = { jacket: "#22252e", sleeves: true, hat: "hair", hair: "#3a332e", hairStyle: "lado", moustache: "#4a4038", beard: "#4a4038", buttons: "#d6b45a", shoes: "#141214", build: "stout" };
const MONTT_H = { ...MONTT, hat: "tophat", cap: "#16161c" };
const AMI1 = { jacket: "#6a6f7a", pattern: "rayas", patCol: "#4c505a", hat: "tophat", cap: "#1f1d22", moustache: "#2a201a", sleeves: true, shoes: "#1a1416" };
const AMI2 = { jacket: "#7a4a2e", hat: "hair", hair: "#2a1d16", hairStyle: "chasquilla", moustache: "#2a1d16", sleeves: true, shoes: "#2a1d16" };
const DAMA1 = { jacket: "#b0344a", dress: "#b0344a", pattern: "puntos", patCol: "#e8c0c8", hat: "bonnet", cap: "#f0e2c8", shoes: "#2a1d16" };
const DAMA2 = { jacket: "#3f6a9a", dress: "#3f6a9a", hat: "hair", hair: "#5a3a22", hairStyle: "lado", shoes: "#2a1d16" };
const PIAN = { jacket: "#2d3a2e", hat: "hair", hair: "#c9c2b6", hairStyle: "lado", moustache: "#d8d2c8", sleeves: true, build: "stout" };

// ---------------------------------------------------------------- luz de interior (velas y ampolletas, noche afuera)
const INT = { ...E.LIGHTS.noche, sun: "#ffd7a6", sunI: 1.15, sunAz: 160, sunEl: 62, hemiSky: "#ffdcb4", hemiGround: "#5a3a26", hemiI: 0.95,
  card: "#ffe9d2", sat: 1.12, lift: [0.02, 0.01, 0.0], gain: [1.05, 0.98, 0.92], glow: 1, bloom: 0.6, bloomThr: 0.8, fog: [200, 2500] };
const INT_B = { ...INT, sun: "#ffc890", hemiSky: "#ffcf9a", card: "#ffe0bf", gain: [1.07, 0.97, 0.88] }; // 1900: más velas, más cálido

const W = {};
const M = (c, map, o) => K.mate(c, map, o);
const fitText = (g, t, px, maxW, font = "DejaVu Serif") => { let fs = px; g.font = `bold ${fs}px ${font}, serif`; while (g.measureText(t).width > maxW && fs > 8) { fs -= 2; g.font = `bold ${fs}px ${font}, serif`; } return fs; };
/** plano con textura que se lee desde +z (sin tinta) */
const placa = (tex, w, h, basic = false) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic ? new THREE.MeshBasicMaterial({ map: tex }) : M("#ffffff", tex)); m.userData.nd = "hide"; return m; };
const caja = (w, h, d, mat, x, y, z, parent) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); (parent || E.root).add(m); m.castShadow = m.receiveShadow = true; return m; };

// ---------------------------------------------------------------- texturas
const papelTapiz = (key, base, dib) => E.ctex(key, 256, 256, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  g.fillStyle = dib; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const cx = 64 + i * 128, cy = 64 + j * 128 + (i % 2) * 64;
    g.beginPath(); g.ellipse(cx, cy, 20, 34, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(cx - 26, cy + 10, 14, 8, -0.6, 0, 7); g.fill(); g.beginPath(); g.ellipse(cx + 26, cy + 10, 14, 8, 0.6, 0, 7); g.fill(); }
  g.fillStyle = "rgba(0,0,0,0.06)"; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 2, h);
});
const nocheVentana = (key, lluvia) => E.ctex(key, 256, 384, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#0b1430"); gr.addColorStop(1, "#243a6a"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const r = E.rng(key.length * 7); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.6})`; g.fillRect(r() * w, r() * h * 0.5, 2, 2); }
  g.fillStyle = "#142040"; for (let i = 0; i < 7; i++) { const bw = 30 + r() * 30, bh = 60 + r() * 140, bx = i * 38 - 10; g.fillRect(bx, h - bh, bw, bh);
    for (let k = 0; k < 8; k++) if (r() > 0.45) { g.fillStyle = "#ffcf7a"; g.fillRect(bx + 4 + r() * (bw - 12), h - bh + 8 + r() * (bh - 20), 6, 8); g.fillStyle = "#142040"; } }
  if (lluvia) { g.strokeStyle = "rgba(200,220,255,0.35)"; g.lineWidth = 2; for (let i = 0; i < 90; i++) { const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 4, y + 22); g.stroke(); } }
});

// ---------------------------------------------------------------- objetos
/** ventana con marco de madera, cruz y vista nocturna (lee desde +z) */
function ventana(x, y, z, w, h, key, lluvia, parent) {
  const gr = new THREE.Group(); gr.position.set(x, y, z);
  const tex = nocheVentana(key, lluvia); const v = placa(tex, w, h, true); v.material.color.set("#b9c6ee"); gr.add(v); W["vid" + key] = tex;
  const mad = M("#ffffff", E.PAINT.planks("#e9e0cc"));
  for (const [ww, hh, px, py] of [[w + 0.24, 0.14, 0, h / 2], [w + 0.34, 0.16, 0, -h / 2 - 0.02], [0.14, h, -w / 2, 0], [0.14, h, w / 2, 0], [0.07, h, 0, 0], [w, 0.07, 0, h * 0.12]]) caja(ww, hh, 0.12, mad, px, py, 0.04, gr);
  const rep = caja(w + 0.5, 0.06, 0.28, mad, 0, -h / 2 - 0.08, 0.12, gr);
  (parent || E.root).add(gr); return gr;
}
/** cuadro colgado con marco dorado y un paisaje pintado */
function cuadro(x, y, z, w, h, seed, yaw = 0) {
  const gr = new THREE.Group(); gr.position.set(x, y, z); gr.rotation.y = yaw;
  const tex = E.ctex("cuadro" + seed, 256, 200, (g, cw, ch) => { const r = E.rng(seed * 13);
    const gr2 = g.createLinearGradient(0, 0, 0, ch); gr2.addColorStop(0, ["#9cc4e4", "#f0b27a", "#c9d8e8"][seed % 3]); gr2.addColorStop(1, "#f4e6c8"); g.fillStyle = gr2; g.fillRect(0, 0, cw, ch);
    g.fillStyle = "#6f8a5a"; g.beginPath(); g.moveTo(0, ch * 0.7); for (let x = 0; x <= cw; x += 16) g.lineTo(x, ch * (0.55 + 0.15 * Math.sin(x / 40 + seed) + 0.05 * r())); g.lineTo(cw, ch); g.lineTo(0, ch); g.fill();
    g.fillStyle = "#e9eef2"; g.beginPath(); g.moveTo(cw * 0.2, ch * 0.6); g.lineTo(cw * 0.45, ch * 0.2); g.lineTo(cw * 0.7, ch * 0.6); g.fill();
    g.fillStyle = "#8a9aa8"; g.beginPath(); g.moveTo(cw * 0.36, ch * 0.36); g.lineTo(cw * 0.45, ch * 0.2); g.lineTo(cw * 0.54, ch * 0.36); g.fill(); }, false);
  gr.add(placa(tex, w, h)); const oro = M("#c99a3a", null, { roughness: 0.4, metalness: 0.5 });
  for (const [ww, hh, px, py] of [[w + 0.16, 0.08, 0, h / 2], [w + 0.16, 0.08, 0, -h / 2], [0.08, h, -w / 2 - 0.04, 0], [0.08, h, w / 2 + 0.04, 0]]) caja(ww, hh, 0.06, oro, px, py, 0.02, gr);
  E.add(gr); return gr;
}
/** vela con llama que brilla */
function vela(x, y, z, parent, h = 0.22) {
  const gr = new THREE.Group(); gr.position.set(x, y, z);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, h, 10), M("#f4efe2")); c.position.y = h / 2; gr.add(c);
  const fl = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), E.brillo("#ffcf6a", 7, true)); fl.scale.y = 1.8; fl.position.y = h + 0.035; fl.castShadow = false; gr.add(fl);
  (parent || E.root).add(gr); return gr;
}
/** jarra de vidrio con cola de mono (líquido café con leche) y etiqueta */
function jarra(x, y, z, etiqueta, parent) {
  const gr = new THREE.Group(); gr.position.set(x, y, z);
  const vid = new THREE.MeshStandardMaterial({ color: "#dfeef2", transparent: true, opacity: 0.35, roughness: 0.1 });
  const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.3, 20), M("#b98a5c")); liq.position.y = 0.16; gr.add(liq);
  const cuerpo = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.145, 0.4, 20, 1, true), vid); cuerpo.position.y = 0.2; gr.add(cuerpo);
  const asa = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.018, 8, 16, Math.PI), vid); asa.rotation.z = -Math.PI / 2; asa.position.set(0.17, 0.22, 0); gr.add(asa);
  if (etiqueta) { const e = placa(etiqueta, 0.24, 0.17); e.position.set(0, 0.17, 0.16); gr.add(e); }
  const canela = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 6), M("#8a4a22")); canela.position.set(0.05, 0.36, 0); canela.rotation.z = 0.3; gr.add(canela);
  (parent || E.root).add(gr); return gr;
}
const vaso = (x, y, z, parent) => { const gr = new THREE.Group(); gr.position.set(x, y, z);
  const l = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.034, 0.08, 14), M("#b98a5c")); l.position.y = 0.045; gr.add(l);
  const v = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.038, 0.12, 14, 1, true), new THREE.MeshStandardMaterial({ color: "#e6f2f6", transparent: true, opacity: 0.35 })); v.position.y = 0.06; gr.add(v);
  (parent || E.root).add(gr); return gr; };
/** botella (vino o aguardiente); pivote en la base */
const botella = (col, etq, parent) => { const gr = new THREE.Group();
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.24, 14), new THREE.MeshStandardMaterial({ color: col, roughness: 0.15, metalness: 0.1 })); b.position.y = 0.12; gr.add(b);
  const n = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.05, 0.12, 12), b.material); n.position.y = 0.3; gr.add(n);
  const t = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.03, 8), M("#8a5a34")); t.position.y = 0.37; gr.add(t);
  const e = new THREE.Mesh(new THREE.CylinderGeometry(0.0605, 0.0605, 0.09, 14, 1, true), M(etq)); e.position.y = 0.12; gr.add(e);
  (parent || E.root).add(gr); return gr; };
/** revólver Colt de 1900 (cañón hacia +x), pivote al centro */
function colt() {
  const gr = new THREE.Group(), ac = new THREE.MeshStandardMaterial({ color: "#5c636c", metalness: 0.8, roughness: 0.32 }), cach = M("#ffffff", E.PAINT.planks("#7a4a2a"));
  const can = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.19, 10), ac); can.rotation.z = Math.PI / 2; can.position.set(0.11, 0.035, 0); gr.add(can);
  const tam = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.055, 6), ac); tam.rotation.z = Math.PI / 2; tam.position.set(0, 0.03, 0); gr.add(tam);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.045, 0.028), ac); arm.position.set(-0.015, 0.035, 0); gr.add(arm);
  const cul = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.11, 0.032), cach); cul.position.set(-0.06, -0.035, 0); cul.rotation.z = 0.35; gr.add(cul);
  const gat = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.005, 6, 12, Math.PI), ac); gat.rotation.z = Math.PI; gat.position.set(0.0, 0.0, 0); gr.add(gat);
  const mir = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.012, 0.006), ac); mir.position.set(0.2, 0.054, 0); gr.add(mir);
  gr.traverse((o) => { o.castShadow = true; }); return E.add(gr);
}
/** letrero de tela colgado (lienzo pintado); tres textos que se cambian */
function letreroTela(x, y, z, textos) {
  const gr = new THREE.Group(); gr.position.set(x, y, z); W.telas = [];
  textos.forEach((t, i) => {
    const tex = E.ctex("tela" + i, 800, 560, (g, w, h) => {
      g.fillStyle = "#f1e6cc"; g.fillRect(0, 0, w, h); g.strokeStyle = "#b0344a"; g.lineWidth = 18; g.strokeRect(20, 20, w - 40, h - 40);
      g.fillStyle = "#3a1d14"; g.textAlign = "center"; g.textBaseline = "middle";
      t.forEach((l, k) => { fitText(g, l, 230, w - 110); g.fillText(l, w / 2, h * (0.31 + 0.4 * k) + 6); });
      g.fillStyle = "#c9a23a"; for (const sx of [60, w - 60]) for (const sy of [60, h - 60]) { g.beginPath(); g.arc(sx, sy, 18, 0, 7); g.fill(); }
    }, false);
    const p = placa(tex, 1.7, 1.2); p.position.z = 0.02 + i * 0.001; gr.add(p); W.telas.push(p);
  });
  const palo = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.95, 8), M("#6b4a2a")); palo.rotation.z = Math.PI / 2; palo.position.y = 0.63; gr.add(palo);
  return E.add(gr);
}
/** libro: diccionario (cerrado: tapa; abierto: dos páginas con la entrada "cola de mono") */
function diccionario() {
  const gr = new THREE.Group();
  const tapa = E.ctex("tapaDicc", 512, 700, (g, w, h) => {
    g.fillStyle = "#2f4a3a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#d8b45a"; g.lineWidth = 10; g.strokeRect(24, 24, w - 48, h - 48); g.lineWidth = 3; g.strokeRect(42, 42, w - 84, h - 84);
    g.fillStyle = "#e8c86a"; g.textAlign = "center"; g.textBaseline = "middle";
    fitText(g, "DICCIONARIO", 66, w - 110); g.fillText("DICCIONARIO", w / 2, 200); fitText(g, "DE", 44, w); g.fillText("DE", w / 2, 270);
    fitText(g, "CHILENISMOS", 66, w - 110); g.fillText("CHILENISMOS", w / 2, 340);
    g.beginPath(); g.arc(w / 2, 500, 60, 0, 7); g.lineWidth = 6; g.strokeStyle = "#e8c86a"; g.stroke(); fitText(g, "★", 70, w); g.fillText("★", w / 2, 504);
  }, false);
  const pagina = (key, entrada) => E.ctex(key, 512, 700, (g, w, h) => {
    g.fillStyle = "#f4ead2"; g.fillRect(0, 0, w, h); const r = E.rng(key.length * 3);
    g.fillStyle = "rgba(120,90,50,0.10)"; g.fillRect(entrada ? 0 : w - 30, 0, 30, h);
    const linea = (y, x0, x1) => { g.fillStyle = "rgba(60,40,25,0.55)"; let x = x0; while (x < x1) { const lw = 18 + r() * 50; g.fillRect(x, y, Math.min(lw, x1 - x), 7); x += lw + 9; } };
    if (!entrada) { for (let y = 70; y < h - 60; y += 26) linea(y, 50, w - 60); return; }
    for (let y = 60; y < 200; y += 26) linea(y, 50, w - 50);
    g.fillStyle = "#3a1d14"; g.textAlign = "left"; g.textBaseline = "middle"; fitText(g, "COLA DE MONO.", 50, w - 100); g.fillText("COLA DE MONO.", 50, 250);
    for (let y = 300; y < 420; y += 26) linea(y, 50, w - 50);
    // la palabra "color" subrayada y la muestra de color café
    g.fillStyle = "#3a1d14"; fitText(g, "… por su color.", 40, w - 100); g.fillText("… por su color.", 50, 455);
    g.strokeStyle = "#b0344a"; g.lineWidth = 5; g.beginPath(); g.moveTo(205, 480); g.lineTo(370, 480); g.stroke();
    g.fillStyle = "#9a6a3e"; g.fillRect(140, 520, 230, 110); g.strokeStyle = "#3a1d14"; g.lineWidth = 6; g.strokeRect(140, 520, 230, 110);
    for (let y = 660; y < h - 20; y += 26) linea(y, 50, w - 50);
  }, false);
  const pag = M("#f3ead6"), lomo = M("#24382c");
  // cerrado
  const cer = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.82, 0.14), [pag, lomo, pag, pag, M("#ffffff", tapa), lomo]); b.position.y = 0.41; cer.add(b); gr.add(cer);
  // abierto (de pie, como en un atril): dos páginas
  const ab = new THREE.Group();
  const izq = placa(pagina("pagIzq", false), 0.58, 0.8); izq.position.set(-0.3, 0.42, 0.04); izq.rotation.y = 0.12; ab.add(izq);
  const der = placa(pagina("pagDer", true), 0.58, 0.8); der.position.set(0.3, 0.42, 0.04); der.rotation.y = -0.12; ab.add(der);
  const tap = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.86, 0.03), lomo); tap.position.set(0, 0.42, -0.01); ab.add(tap);
  gr.add(ab); W.dCer = cer; W.dAb = ab;
  return E.add(gr);
}

// ---------------------------------------------------------------- sets
function setLiving() {
  // living de Don Pancho (presente): piso de tablas, alfombra, papel mural verde, ventana a la ciudad, árbol de Navidad con luces
  S.tablas(0, 0, 9, 7, { y: 0.0, pilotes: false, seed: 3 });
  const alf = E.ctex("alfA", 256, 256, (g, w, h) => { g.fillStyle = "#9a2a2a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#e8c86a"; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28);
    g.fillStyle = "#2f4a6a"; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.save(); g.translate(48 + i * 54, 48 + j * 54); g.rotate(Math.PI / 4); g.fillRect(-12, -12, 24, 24); g.restore(); } }, false);
  const a = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.4).rotateX(-Math.PI / 2), M("#ffffff", alf)); a.position.set(0, 0.012, 0.4); a.receiveShadow = true; E.root.add(a);
  const pt = papelTapiz("papelA", "#3f6a50", "#4c7a5c"); pt.repeat.set(9, 4);
  const pared = M("#ffffff", pt), zocalo = M("#ffffff", E.PAINT.planks("#7a4a2a"));
  caja(9, 4.2, 0.2, pared, 0, 2.1, -3.1); caja(0.2, 4.2, 7, pared, -4.5, 2.1, 0); caja(0.2, 4.2, 7, pared, 4.5, 2.1, 0);
  caja(9, 0.22, 0.06, zocalo, 0, 0.11, -2.98); caja(9, 0.08, 0.06, zocalo, 0, 2.6, -2.98);
  ventana(-2.3, 1.75, -2.99, 1.3, 1.6, "vA", false);
  cuadro(1.0, 2.0, -2.98, 0.8, 0.6, 1); cuadro(-0.4, 2.15, -2.98, 0.5, 0.4, 2);
  // guirnalda con luces sobre la ventana
  W.lucesA = [];
  for (let i = 0; i < 16; i++) { const t = i / 15, x = -3.4 + t * 6.8, y = 3.1 - 0.25 * Math.sin(t * Math.PI * 3) ** 2;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), E.brillo(["#ff4a4a", "#ffd04a", "#4ad06a", "#4a9aff"][i % 4], 5, true)); b.position.set(x, y, -2.92); b.castShadow = false; E.root.add(b); }
  // árbol de Navidad (pino de tres conos) con esferas, luces y estrella
  const arbol = new THREE.Group(); arbol.position.set(2.5, 0, -1.9); const hoja = M("#ffffff", E.PAINT.leaves("#2f6a3a"));
  const mac = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.35, 12), M("#b0344a")); mac.position.y = 0.17; arbol.add(mac);
  for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.95 - i * 0.2, 0.9, 12), hoja); c.position.y = 0.75 + i * 0.5; arbol.add(c); }
  const cols = ["#ff4a4a", "#ffd04a", "#4ad06a", "#4a9aff", "#ff8ad0"];
  for (let i = 0; i < 34; i++) { const hh = 0.5 + (i / 34) * 1.9, r = (0.95 - (hh - 0.5) * 0.36) * 0.95, an = i * 2.4;
    const b = new THREE.Mesh(new THREE.SphereGeometry(i % 3 ? 0.03 : 0.06, 8, 6), i % 3 ? E.brillo(cols[i % 5], 5, true) : M(cols[i % 5], null, { roughness: 0.25, metalness: 0.4 }));
    b.position.set(Math.cos(an) * r, hh, Math.sin(an) * r); arbol.add(b); }
  const est = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), E.brillo("#ffe27a", 6, true)); est.position.y = 2.6; est.scale.z = 0.4; arbol.add(est);
  E.add(arbol); W.arbolA = arbol;
  E.luz(2.5, 1.6, -1.2, "#ffb07a", 10, 5, { siempre: true });
  // regalos
  for (const [x, z, sz, c, l] of [[2.0, -1.2, 0.34, "#c0392b", "#f4d03f"], [2.95, -1.25, 0.42, "#2e86c1", "#f4f4f4"], [2.5, -0.95, 0.26, "#27ae60", "#c0392b"], [3.2, -1.7, 0.3, "#f4d03f", "#8e44ad"]]) {
    const g = new THREE.Group(); g.position.set(x, sz / 2, z); g.rotation.y = x * 2;
    caja(sz, sz, sz, M(c), 0, 0, 0, g); caja(sz + 0.01, sz + 0.01, 0.05, M(l), 0, 0, 0, g); caja(0.05, sz + 0.01, sz + 0.01, M(l), 0, 0, 0, g); E.add(g); }
  // sillón
  const tap = M("#ffffff", E.ctex("tapiz", 128, 128, (g, w, h) => { g.fillStyle = "#c98a3a"; g.fillRect(0, 0, w, h); g.fillStyle = "#b5772c"; for (let i = 0; i < 8; i++) g.fillRect(i * 16, 0, 6, h); }));
  caja(1.9, 0.45, 0.8, tap, -3.0, 0.32, -2.4); caja(1.9, 0.75, 0.22, tap, -3.0, 0.75, -2.78); caja(0.22, 0.6, 0.8, tap, -3.95, 0.5, -2.4); caja(0.22, 0.6, 0.8, tap, -2.05, 0.5, -2.4);
  // mesa navideña con mantel: pan de pascua, jarra de cola de mono, vasos, velas y diccionario
  const mesa = new THREE.Group(); mesa.position.set(-1.05, 0, 0.35); W.mesaA = mesa;
  const mt = E.ctex("mantelA", 128, 128, (g, w, h) => { g.fillStyle = "#f4efe2"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(176,52,74,0.75)"; for (let i = 0; i < 8; i += 2) { g.fillRect(i * 16, 0, 16, h); g.fillRect(0, i * 16, w, 16); } });
  const mm = M("#ffffff", mt); caja(1.3, 0.05, 0.9, mm, 0, 0.78, 0, mesa); caja(1.32, 0.28, 0.92, mm, 0, 0.64, 0, mesa);
  for (const [px, pz] of [[-0.55, -0.38], [0.55, -0.38], [-0.55, 0.38], [0.55, 0.38]]) caja(0.06, 0.52, 0.06, M("#5a3a22"), px, 0.26, pz, mesa);
  const pan = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), M("#8a4a22")); pan.scale.y = 0.75; pan.position.set(0.02, 0.805, -0.18); mesa.add(pan);
  for (let i = 0; i < 14; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 5), M(["#c0392b", "#f4d03f", "#27ae60", "#e8e0d0"][i % 4])); const an = i * 2.1, rr = 0.05 + (i % 3) * 0.035; d.position.set(0.02 + Math.cos(an) * rr, 0.805 + 0.11 * Math.sqrt(1 - (rr / 0.16) ** 2), -0.18 + Math.sin(an) * rr); mesa.add(d); }
  const etqA = E.ctex("etqA", 512, 360, (g, w, h) => { g.fillStyle = "#f4ead2"; g.fillRect(0, 0, w, h); g.strokeStyle = "#b0344a"; g.lineWidth = 16; g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = "#3a1d14"; g.textAlign = "center"; g.textBaseline = "middle"; fitText(g, "COLA DE MONO", 70, w - 70); g.fillText("COLA DE MONO", w / 2, 82);
    // monito con cola larga
    g.fillStyle = "#7a4a2a"; g.strokeStyle = "#2a1610"; g.lineWidth = 6;
    g.beginPath(); g.moveTo(300, 260); g.bezierCurveTo(390, 260, 420, 170, 360, 150); g.bezierCurveTo(330, 140, 330, 190, 360, 185); g.lineWidth = 10; g.stroke(); g.lineWidth = 6;
    g.beginPath(); g.ellipse(256, 250, 52, 58, 0, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.arc(256, 175, 44, 0, 7); g.fill(); g.stroke();
    for (const sx of [-1, 1]) { g.beginPath(); g.arc(256 + sx * 46, 170, 16, 0, 7); g.fill(); g.stroke(); }
    g.fillStyle = "#e8c8a0"; g.beginPath(); g.ellipse(256, 188, 28, 20, 0, 0, 7); g.fill();
    g.fillStyle = "#2a1610"; g.beginPath(); g.arc(242, 166, 6, 0, 7); g.arc(270, 166, 6, 0, 7); g.fill(); g.beginPath(); g.arc(256, 192, 11, 0.2, Math.PI - 0.2); g.stroke(); }, false);
  W.jarraA = jarra(0.36, 0.805, 0.08, etqA, mesa);
  for (const [px, pz] of [[0.58, 0.3], [0.56, -0.15], [0.12, 0.3]]) vaso(px, 0.805, pz, mesa);
  for (const px of [-0.5, 0.48]) vela(px, 0.805, -0.3, mesa, 0.26);
  E.luz(-1.05, 1.3, 0.1, "#ffb35a", 9, 5, { siempre: true, flicker: true });
  E.add(mesa);
  W.libro = diccionario(); W.libro.position.set(-1.62, 0.805, 0.3); W.libro.scale.setScalar(0.75); mesa.attach(W.libro);
  // lámpara de pie
  const lp = new THREE.Group(); lp.position.set(-3.7, 0, -0.6);
  caja(0.3, 0.04, 0.3, M("#2a2624"), 0, 0.02, 0, lp); const pie = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.6), M("#2a2624")); pie.position.y = 0.8; lp.add(pie);
  const pan2 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 0.32, 16, 1, true), E.brillo("#ffe2b0", 2.2, true)); pan2.position.y = 1.7; lp.add(pan2); E.add(lp);
  E.luz(-3.7, 1.7, -0.6, "#ffcf90", 14, 7, { siempre: true });
  E.luz(0, 2.8, 1.5, "#ffd9a8", 12, 9, { siempre: true });
}

function setSalon() {
  // salón santiaguino de 1900, de noche: papel mural granate, zócalo de madera, ventanales con lluvia, chimenea, piano, lámpara de velas
  const X = 40;
  S.tablas(X, -0.5, 13, 9, { y: 0.0, pilotes: false, seed: 9, cols: ["#7a4a2e", "#6a3f26", "#83532f", "#5e3822", "#744628"] });
  const alf = E.ctex("alfB", 256, 192, (g, w, h) => { g.fillStyle = "#6a1e22"; g.fillRect(0, 0, w, h); g.strokeStyle = "#d8b45a"; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20);
    g.strokeStyle = "#2f4a6a"; g.lineWidth = 6; g.strokeRect(28, 28, w - 56, h - 56); g.fillStyle = "#d8b45a"; g.beginPath(); g.ellipse(w / 2, h / 2, 50, 34, 0, 0, 7); g.fill();
    g.fillStyle = "#6a1e22"; g.beginPath(); g.ellipse(w / 2, h / 2, 34, 20, 0, 0, 7); g.fill(); }, false);
  const a = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.8).rotateX(-Math.PI / 2), M("#ffffff", alf)); a.position.set(X + 0.5, 0.012, -0.8); a.receiveShadow = true; E.root.add(a);
  const pt = papelTapiz("papelB", "#7a2430", "#8c3240"); pt.repeat.set(13, 5);
  const pared = M("#ffffff", pt), ws = M("#ffffff", E.PAINT.planks("#5a3420")), mold = M("#d8c49a");
  caja(13, 5, 0.2, pared, X, 2.5, -5.1); caja(0.2, 5, 9, pared, X - 6.5, 2.5, -0.5); caja(0.2, 5, 9, pared, X + 6.5, 2.5, -0.5);
  caja(13, 1.1, 0.06, ws, X, 0.55, -4.98); caja(13, 0.08, 0.1, mold, X, 1.12, -4.96); caja(13, 0.14, 0.12, mold, X, 4.0, -4.95);
  caja(0.06, 1.1, 9, ws, X + 6.38, 0.55, -0.5); caja(0.06, 1.1, 9, ws, X - 6.38, 0.55, -0.5);
  W.vB1 = ventana(X - 2.4, 2.4, -4.99, 1.3, 2.3, "vB1", true); W.vB2 = ventana(X + 1.6, 2.4, -4.99, 1.3, 2.3, "vB2", true);
  // cortinas
  const cort = M("#ffffff", E.ctex("cortina", 64, 128, (g, w, h) => { g.fillStyle = "#3a5a3a"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(0,0,0,0.18)"; for (let x = 0; x < w; x += 12) g.fillRect(x, 0, 5, h); }));
  for (const vx of [X - 2.4, X + 1.6]) for (const sx of [-1, 1]) caja(0.42, 2.9, 0.12, cort, vx + sx * 0.95, 2.35, -4.9);
  cuadro(X - 0.4, 2.6, -4.98, 1.1, 0.85, 3); cuadro(X + 4.4, 2.5, -4.98, 0.9, 0.7, 4); cuadro(X - 6.38, 2.5, -2.4, 1.0, 0.8, 5, Math.PI / 2);
  // chimenea con fuego en la pared izquierda
  const lad = M("#ffffff", E.ctex("ladrillo", 128, 128, (g, w, h) => { g.fillStyle = "#e8dcc4"; g.fillRect(0, 0, w, h); for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { g.fillStyle = ["#a6503a", "#b45c42", "#984632"][(i + j) % 3]; g.fillRect(i * 32 + (j % 2) * 16 + 2, j * 16 + 2, 28, 12); } }));
  const ch = new THREE.Group(); ch.position.set(X - 6.25, 0, 0.6); ch.rotation.y = Math.PI / 2;
  caja(1.9, 1.3, 0.5, lad, 0, 0.65, 0, ch); caja(2.2, 0.12, 0.62, mold, 0, 1.36, 0.02, ch); caja(0.9, 0.75, 0.52, M("#1a1412"), 0, 0.38, 0.01, ch);
  E.add(ch); W.fuegoB = K.fuego(X - 6.0, 0.6, 0.55, false, 0.02);
  for (const dz of [-0.6, 0.6]) vela(X - 6.2, 1.42, 0.6 + dz);
  // piano vertical con candelabro
  const pn = new THREE.Group(); pn.position.set(X + 4.6, 0, -4.4); const caoba = M("#ffffff", E.PAINT.planks("#3a1d14"));
  caja(1.6, 1.3, 0.6, caoba, 0, 0.65, 0, pn); caja(1.5, 0.05, 0.3, M("#f4f0e6"), 0, 0.78, 0.4, pn); caja(1.5, 0.05, 0.06, M("#141212"), 0, 0.81, 0.32, pn);
  caja(1.6, 0.06, 0.32, caoba, 0, 0.74, 0.42, pn); for (const sx of [-0.7, 0.7]) caja(0.08, 0.72, 0.08, caoba, sx, 0.36, 0.52, pn);
  caja(0.55, 0.45, 0.4, caoba, 0, 0.22, 1.1, pn); // piso del pianista
  for (const sx of [-0.55, 0.55]) vela(sx, 1.3, 0.05, pn, 0.24);
  E.add(pn);
  // reloj de pie
  const rl = new THREE.Group(); rl.position.set(X + 6.05, 0, -3.6); rl.rotation.y = -Math.PI / 2;
  caja(0.6, 2.3, 0.4, caoba, 0, 1.15, 0, rl);
  const cara = E.ctex("relojB", 256, 256, (g, w, h) => { g.fillStyle = "#f4ead2"; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.fillStyle = "#1b1d21"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 30px DejaVu Serif, serif";
    for (let i = 1; i <= 12; i++) { const an = i / 12 * Math.PI * 2; g.fillText(["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"][i - 1], 128 + Math.sin(an) * 96, 128 - Math.cos(an) * 96); }
    g.strokeStyle = "#1b1d21"; g.lineCap = "round"; g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 44, 128 - 30); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 - 4, 128 - 90); g.stroke(); }, false);
  const cf = placa(cara, 0.46, 0.46); cf.position.set(0, 1.9, 0.205); rl.add(cf);
  W.pendulo = new THREE.Group(); W.pendulo.position.set(0, 1.55, 0.21); const pl = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.6, 0.01), M("#c99a3a")); pl.position.y = -0.3; W.pendulo.add(pl);
  const disco = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.02, 16), M("#d8b45a", null, { metalness: 0.6, roughness: 0.3 })); disco.rotation.x = Math.PI / 2; disco.position.y = -0.62; W.pendulo.add(disco); rl.add(W.pendulo);
  E.add(rl);
  // puerta y perchero junto a la puerta (pared derecha)
  const pu = new THREE.Group(); pu.position.set(X + 6.38, 0, -0.6); pu.rotation.y = -Math.PI / 2;
  caja(1.2, 2.5, 0.08, M("#ffffff", E.PAINT.planks("#6a3f26")), 0, 1.25, 0, pu); for (const [w, h, px, py] of [[1.42, 0.14, 0, 2.55], [0.12, 2.6, -0.66, 1.3], [0.12, 2.6, 0.66, 1.3]]) caja(w, h, 0.14, mold, px, py, 0.02, pu);
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), M("#d8b45a", null, { metalness: 0.7, roughness: 0.3 })); pom.position.set(0.42, 1.1, 0.08); pu.add(pom); E.add(pu);
  const pc = new THREE.Group(); pc.position.set(X + 5.8, 0, 0.6);
  const ppa = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.85), caoba); ppa.position.y = 0.93; pc.add(ppa);
  for (let i = 0; i < 3; i++) { const an = i * 2.1, g = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.3), caoba); g.position.set(Math.cos(an) * 0.1, 1.75, Math.sin(an) * 0.1); g.rotation.set(Math.sin(an) * 0.8, 0, -Math.cos(an) * 0.8); pc.add(g); }
  const capa = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.3, 1.05, 12, 1, true), M("#1f2230", null, { side: THREE.DoubleSide })); capa.position.y = 1.2; pc.add(capa);
  const sombrero = new THREE.Group(); const ala = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.015, 18), M("#16161c")); sombrero.add(ala);
  const cop = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.105, 0.2, 18), M("#16161c")); cop.position.y = 0.1; sombrero.add(cop); sombrero.position.y = 1.9; pc.add(sombrero); W.sombrero = sombrero;
  E.add(pc);
  // mesita junto al perchero (el revólver Colt) y jarrón para esconderlo
  const mt = new THREE.Group(); mt.position.set(X + 5.0, 0, 1.4);
  const tope = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.04, 24), M("#ffffff", E.PAINT.planks("#5a3420"))); tope.position.y = 0.76; mt.add(tope);
  const pata = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.07, 0.74, 10), caoba); pata.position.y = 0.37; mt.add(pata);
  const pañ = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.006, 20), M("#b8a88a")); pañ.position.y = 0.783; mt.add(pañ);
  E.add(mt); W.mesita = [X + 5.0, 0.786, 1.4];
  const jar = new THREE.Group(); jar.position.set(X + 3.4, 0, 2.0);
  const jt = E.ctex("jarron", 128, 128, (g, w, h) => { g.fillStyle = "#f2f0ea"; g.fillRect(0, 0, w, h); g.strokeStyle = "#2f5aa0"; g.lineWidth = 5; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(32 + (i % 2) * 64, 32 + Math.floor(i / 2) * 64, 20, 0, 7); g.stroke(); } g.fillStyle = "#2f5aa0"; g.fillRect(0, 0, w, 10); g.fillRect(0, h - 10, w, 10); });
  const prof = [[0.12, 0], [0.22, 0.12], [0.25, 0.4], [0.18, 0.7], [0.12, 0.82], [0.16, 0.95]].map(([r, y]) => new THREE.Vector2(r, y));
  const jm = new THREE.Mesh(new THREE.LatheGeometry(prof, 20), M("#ffffff", jt, { side: THREE.DoubleSide })); jar.add(jm); jm.castShadow = true;
  const plan = S.arbusto ? null : null; E.add(jar); W.jarron = [X + 3.4, 0.95, 2.0];
  // mesa larga del bufé: mantel, botellas de vino, ponchera, tazas, cafetera, lechera y azucarero
  const mb = new THREE.Group(); mb.position.set(X - 1.6, 0, -2.6); W.bufe = mb;
  const mantel = E.ctex("mantelB", 128, 128, (g, w, h) => { g.fillStyle = "#d9cdb4"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(160,130,90,0.6)"; g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(32 + (i % 2) * 64, 32 + Math.floor(i / 2) * 64, 18, 0, 7); g.stroke(); } });
  const mmb = M("#e6dcc8", mantel); caja(2.8, 0.05, 1.0, mmb, 0, 0.8, 0, mb); caja(2.82, 0.36, 1.02, mmb, 0, 0.62, 0, mb);
  for (const [px, pz] of [[-1.3, -0.42], [1.3, -0.42], [-1.3, 0.42], [1.3, 0.42]]) caja(0.07, 0.6, 0.07, caoba, px, 0.3, pz, mb);
  W.vinos = []; for (let i = 0; i < 4; i++) { const b = botella(["#3a1020", "#2a3a1a", "#3a1020", "#24301a"][i], "#efe2c0", mb); b.position.set(-1.15 + i * 0.22, 0.825, -0.25 + (i % 2) * 0.12); W.vinos.push(b); }
  W.vinoV = botella("#3a1020", "#efe2c0", mb); W.vinoV.position.set(-0.3, 0.825, 0.18);
  // ponchera (fuente de cristal) donde se mezcla el trago
  const pon = new THREE.Group(); pon.position.set(0.35, 0.825, 0.05);
  const vid = new THREE.MeshStandardMaterial({ color: "#e6f2f6", transparent: true, opacity: 0.38, roughness: 0.08 });
  const pie2 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 0.1, 18), vid); pie2.position.y = 0.05; pon.add(pie2);
  const taz = new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), vid); taz.position.y = 0.38; pon.add(taz);
  W.liq = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.2, 0.12, 24), new THREE.MeshStandardMaterial({ color: "#eef0e8", roughness: 0.3 })); W.liq.position.y = 0.2; pon.add(W.liq);
  mb.add(pon); W.ponchera = pon;
  for (let i = 0; i < 5; i++) { const t = vaso(0.95 + (i % 2) * 0.14, 0.825, -0.3 + i * 0.13, mb); t.scale.setScalar(1.1); }
  for (const px of [-1.0, 1.2]) { const cd = new THREE.Group(); cd.position.set(px, 0.825, -0.35); const bs = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.07, 0.3, 10), M("#d8b45a", null, { metalness: 0.6, roughness: 0.3 })); bs.position.y = 0.15; cd.add(bs);
    for (const dx of [-0.12, 0, 0.12]) vela(dx, 0.3, 0, cd, 0.18); mb.add(cd); }
  E.add(mb);
  // los ingredientes que caen en la ponchera (se mueven en el plano 9)
  W.aguard = botella("#d8e8ea", "#f4f0e0", E.root); W.aguard.scale.setScalar(1.15);
  W.cafetera = (() => { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.24, 16), M("#c0c4c8", null, { metalness: 0.7, roughness: 0.25 })); c.position.y = 0.12; g.add(c);
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.025, 0.16, 8), c.material); p.rotation.z = -0.9; p.position.set(0.12, 0.17, 0); g.add(p);
    const t = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), M("#2a1610")); t.position.y = 0.25; g.add(t); return E.add(g); })();
  W.lechera = (() => { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.22, 16), M("#f4f2ec")); c.position.y = 0.11; g.add(c);
    const p = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.06, 8), c.material); p.rotation.z = -1.4; p.position.set(0.09, 0.21, 0); g.add(p);
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.0905, 0.0905, 0.04, 16, 1, true), M("#2f5aa0")); b.position.y = 0.06; g.add(b); return E.add(g); })();
  W.azucar = (() => { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 10), M("#f4f2ec")); c.scale.y = 0.8; c.position.y = 0.07; g.add(c);
    const t = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), M("#ffffff")); t.position.y = 0.14; t.scale.y = 0.5; g.add(t);
    const cu = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 0.035), M("#ffffff")); cu.position.set(0.0, 0.18, 0); g.add(cu); W.cubo = cu; return E.add(g); })();
  // lámpara colgante de velas y luces
  const lam = new THREE.Group(); lam.position.set(X + 0.5, 3.6, -1.0);
  const oro = M("#d8b45a", null, { metalness: 0.6, roughness: 0.3 });
  const cad = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.4), oro); cad.position.y = 0.7; lam.add(cad);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.03, 8, 32), oro); aro.rotation.x = Math.PI / 2; lam.add(aro);
  const cen = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), oro); lam.add(cen);
  for (let i = 0; i < 8; i++) { const an = i / 8 * Math.PI * 2; vela(Math.cos(an) * 0.55, 0.03, Math.sin(an) * 0.55, lam, 0.16);
    const cr = new THREE.Mesh(new THREE.OctahedronGeometry(0.03, 0), E.brillo("#fff4d0", 2.2, true)); cr.position.set(Math.cos(an + 0.4) * 0.45, -0.15, Math.sin(an + 0.4) * 0.45); lam.add(cr); }
  E.add(lam); W.lampara = lam;
  E.luz(X + 0.5, 3.4, -1.0, "#ffc98a", 26, 12, { siempre: true, flicker: true });
  E.luz(X - 1.6, 1.6, -2.0, "#ffb35a", 4, 4, { siempre: true, flicker: true });
  E.luz(X + 4.6, 1.6, -3.9, "#ffb35a", 8, 5, { siempre: true, flicker: true });
  E.luz(X + 3.0, 2.6, 2.2, "#ffd0a0", 12, 9, { siempre: true });
  // sofá de terciopelo y sillas
  const terc = M("#ffffff", E.ctex("terciopelo", 64, 64, (g, w, h) => { g.fillStyle = "#2f4a3a"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(255,255,255,0.06)"; for (let i = 0; i < 64; i += 8) g.fillRect(0, i, w, 3); }));
  caja(2.0, 0.42, 0.75, terc, X - 4.4, 0.3, -3.9); caja(2.0, 0.8, 0.2, terc, X - 4.4, 0.75, -4.28); caja(0.2, 0.62, 0.75, terc, X - 5.4, 0.45, -3.9); caja(0.2, 0.62, 0.75, terc, X - 3.4, 0.45, -3.9);
  for (const [cx, cz, yaw] of [[X - 3.2, -1.4, 0.4], [X + 2.6, -2.4, -0.3]]) { const sl = new THREE.Group(); sl.position.set(cx, 0, cz); sl.rotation.y = yaw;
    caja(0.48, 0.06, 0.48, terc, 0, 0.47, 0, sl); caja(0.48, 0.6, 0.06, caoba, 0, 0.8, -0.22, sl); for (const [px, pz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) caja(0.04, 0.46, 0.04, caoba, px, 0.23, pz, sl); E.add(sl); }
  // plantas en macetero
  for (const [px, pz] of [[X - 5.7, -4.5], [X + 3.0, -4.6]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.4, 14), M("#b0603a")); m.position.set(px, 0.2, pz); E.add(m); S.arbusto(px, pz, 0.55, px | 0, { y: 0.35, flores: false }); }
  // el letrero de tela del trago (cae en el plano 10)
  W.tela = letreroTela(X - 0.4, 2.75, -4.72, [["COLT DE", "MONTT"], ["COLE", "MONO"]]);
  W.coltB = colt();
}

export function build() {
  setLiving();
  setSalon();
}

// ---------------------------------------------------------------- efectos 2D
const puff = (x, y, z, t, w = 1.0) => ({ key: "puff" + Math.round(t * 20), cw: 300, ch: 260, fx: (p) => fxPuff(p, t), x, y, z, w, h: w * 0.87, soft: true, center: true });
const burst = (x, y, z, t, w = 1.6, col = "#fff3b0") => ({ key: "burst" + col + Math.round(t * 24), cw: 500, ch: 500, fx: (p) => fxBurst(p, t, col), x, y, z, w, h: w, center: true, lit: false });
const splash = (x, y, z, t, w = 0.5) => ({ key: "spl" + Math.round(t * 16), cw: 400, ch: 300, fx: (p) => fxSplash(p, t), x, y, z, w, h: w * 0.75, center: true });
/** gota que cae de la botella vacía */
const gota = (x, y, z) => ({ key: "gota", cw: 80, ch: 120, x, y, z, w: 0.05, h: 0.075, center: true, fx: (p) => { p.poly([[40, 8], [66, 70], [40, 112], [14, 70]], "#6a1020", 5); p.ell(32, 70, 6, 12, "rgba(255,255,255,0.6)", 0); } });
/** cara de monito (aparece sobre los amigos con "Mono") */
const monito = (x, y, z, k) => ({ key: "monito" + Math.round(k * 10), cw: 300, ch: 300, x, y, z, w: 0.6 * Math.max(0.01, k), h: 0.6 * Math.max(0.01, k), center: true,
  fx: (p) => { p.ell(150, 160, 95, 90, "#8a5a34", 7); for (const sx of [-1, 1]) { p.ell(150 + sx * 100, 140, 34, 34, "#8a5a34", 7); p.ell(150 + sx * 100, 140, 18, 18, "#e8c8a0", 0); }
    p.ell(150, 190, 66, 50, "#e8c8a0", 0); for (const sx of [-1, 1]) { p.ell(150 + sx * 30, 135, 15, 19, "#ffffff", 4); p.dot(150 + sx * 30, 139, 8); }
    p.arc(150, 200, 30, 18, 20, 160, 7); p.dot(140, 175, 4); p.dot(160, 175, 4); } });
/** signo de pregunta (Montt busca su revólver) */
const pregunta = (x, y, z, k) => ({ key: "preg" + Math.round(k * 10), cw: 200, ch: 260, x, y, z, w: 0.32 * Math.max(0.01, k), h: 0.42 * Math.max(0.01, k), center: true,
  fx: (p) => { p.stroke([[60, 80], [80, 30], [130, 26], [150, 70], [110, 120], [100, 170]], 26); p.stroke([[60, 80], [80, 30], [130, 26], [150, 70], [110, 120], [100, 170]], 14, "#ffd04a"); p.ell(100, 225, 18, 18, "#ffd04a", 7); } });

// ---------------------------------------------------------------- utilidades de actores
const A = (f, P, outfit, seed, opts = {}, extra = {}) => {
  const id = E.idle(f, seed);
  return { x: P[0], y: P[1], z: P[2], outfit, seed, s: 0.85, bob: id.bob, ...extra,
    opts: { mode: "stand", expr: "neutral", blink: E.blinkAt(f, seed), tilt: id.tilt, headTilt: id.head, ...opts } };
};
const laughTilt = (f, k = 5) => k * Math.sin(f / 2.2);
const pop = (f, a, d = 10, sh = 2.2) => (f < a ? 0 : E.back(E.prog(f, a, a + d), sh));

// posiciones fijas
const DP = [0.15, 0, 0.55];                    // Don Pancho en el living
const X = 40;
const PM = [X + 1.0, 0, -0.6];                 // Montt en el salón
const P1 = [X + 1.85, 0, -1.2], P2 = [X + 0.1, 0, -1.3], D1 = [X - 0.9, 0, -0.4], D2 = [X + 2.7, 0, -0.2], PI = [X + 4.6, 0.45, -3.3];

/** invitados de fondo en el salón (bailan, ríen, el pianista toca) */
function invitados(f, actors, skip = {}) {
  if (!skip.d1) actors.push(A(f, D1, DAMA1, 21, { expr: "smile", facing: 0.4, look: 0.5, headTilt: 4 * Math.sin(f / 9) }, { bob: 0.02 * Math.abs(Math.sin(f / 6)) }));
  if (!skip.d2) actors.push(A(f, D2, DAMA2, 22, { expr: "laugh", facing: -0.3, headTilt: laughTilt(f, 3) }));
  actors.push(A(f, PI, PIAN, 23, { mode: "sit", expr: "smile_closed", facing: -0.6, headTilt: 5 * Math.sin(f / 5), tilt: 3 * Math.sin(f / 5) }));
}

// ---------------------------------------------------------------- cuadro
export function frame(f) {
  const sh = shotAt(f), id = sh.id;
  const actors = [], fx = [];
  let cam, light = INT, dof = { cInf: 0 }, flash = 0, shadow = [0, 0, 0, 8], bloom;
  // animación permanente
  W.fuegoB.userData.anim(f);
  W.pendulo.rotation.z = 0.22 * Math.sin(f / 9);
  for (const k of ["vidvB1", "vidvB2"]) if (W[k]) W[k].offset.y = (f * 0.03) % 1;
  W.lampara.rotation.y = 0.03 * Math.sin(f / 30);
  // libro: cerrado hasta que se abre (plano 13), se cierra de golpe con "nadie" (892)
  const abierto = f >= 800 && f < 891;
  W.dAb.visible = abierto; W.dCer.visible = !abierto;
  const lk = f < 781 ? 0 : pop(f, 781, 10); W.libro.visible = f >= 781 && f < 918;
  W.libro.scale.setScalar(0.75 * Math.max(0.001, lk));
  W.libro.rotation.y = abierto ? 0 : 0.25;
  // revólver: en la mesita, luego vuela al jarrón (378)
  const [mx, my, mz] = W.mesita;
  if (f < 372) { W.coltB.position.set(mx, my + 0.03, mz); W.coltB.rotation.set(0, 0.5, 0); W.coltB.visible = true; }
  else if (f < 384) { const u = E.prog(f, 372, 384), [jx, jy, jz] = W.jarron; W.coltB.position.set(E.lerp(mx, jx, u), E.lerp(my, jy, u) + 0.9 * Math.sin(Math.PI * u), E.lerp(mz, jz, u)); W.coltB.rotation.set(u * 9, 0.5, u * 4); W.coltB.visible = true; }
  else W.coltB.visible = false;
  // vino: la botella se da vuelta (456-468) y se queda vacía
  const vu = E.smooth(E.prog(f, 446, 462));
  const vk = f < 600 ? vu : 0; W.vinoV.rotation.z = Math.PI * vk; W.vinoV.position.set(E.lerp(-0.3, -0.2, vk), 0.825 + 0.75 * vk, E.lerp(0.18, -0.55, vk));
  // ingredientes que caen (plano 9)
  const pon = W.ponchera, pw = new THREE.Vector3(); pon.getWorldPosition(pw);
  const pour = (obj, a, dx) => { const u = E.prog(f, a - 18, a), v = E.prog(f, a + 8, a + 20), on = f >= a - 18 && f < a + 20;
    obj.visible = on; if (!on) return; const up = 0.25 + 0.25 * (1 - E.back(u)) + 0.6 * E.easeIn(v);
    obj.position.set(pw.x + dx, pw.y + 0.45 + up, pw.z + 0.02); obj.rotation.set(0, 0, -E.lerp(0, 2.0, E.smooth(E.prog(f, a - 10, a))) * (1 - v)); };
  pour(W.aguard, 523, -0.15); pour(W.cafetera, 545, -0.2); pour(W.lechera, 562, -0.18);
  { const a = 579, on = f >= a - 18 && f < a + 20; W.azucar.visible = on; if (on) { const v = E.prog(f, a + 8, a + 20); W.azucar.position.set(pw.x - 0.42, pw.y + 0.05 + 0.6 * E.easeIn(v), pw.z + 0.1); }
    W.cubo.position.set(f < a - 6 ? 0 : E.lerp(0, 0.42, E.prog(f, a - 6, a)), f < a - 6 ? 0.18 : 0.18 + 0.25 * Math.sin(Math.PI * E.prog(f, a - 6, a)) - 0.2 * E.prog(f, a - 3, a), 0); W.cubo.visible = f < a; }
  // color del líquido: transparente -> aguardiente -> café -> café con leche
  const cLiq = new THREE.Color("#eef0e8");
  if (f >= 523) cLiq.lerp(new THREE.Color("#f2ead0"), E.prog(f, 523, 530));
  if (f >= 545) cLiq.lerp(new THREE.Color("#5a3218"), E.prog(f, 545, 553));
  if (f >= 562) cLiq.lerp(new THREE.Color("#9c7650"), E.prog(f, 562, 572));
  W.liq.material.color.copy(cLiq); W.liq.position.y = 0.2 + (f >= 523 ? 0.04 : 0) + (f >= 545 ? 0.04 : 0) + (f >= 562 ? 0.04 : 0); W.liq.visible = f >= 489;
  // letrero de tela: cae con "Colt" (629) y cambia a COLEMONO (681)
  const td = f < 620 ? 3 : E.lerp(3, 0, E.easeIn(E.prog(f, 619, 629))) + (f >= 629 ? 0.06 * Math.exp(-(f - 629) / 5) * Math.sin((f - 629) * 1.7) : 0);
  W.tela.position.y = 2.75 + td; W.tela.visible = f >= 619 && f < 706;
  const sq = f >= 679 && f < 692 ? 1 - 0.35 * Math.sin(Math.PI * E.prog(f, 679, 692)) : 1;
  W.tela.scale.set(1 / Math.sqrt(sq), sq, 1);
  W.telas[0].visible = f < 681; W.telas[1].visible = f >= 681;
  // sombrero de Montt en el perchero hasta que se lo pone (283)
  W.sombrero.visible = f < 283 || f >= 418;
  // jarra del living: pequeño rebote al aparecer la etiqueta (732)
  const jk = id === 12 ? 1 + 0.12 * Math.sin(Math.PI * E.prog(f, 730, 742)) : 1; W.jarraA.scale.setScalar(jk);

  if (id === 1 || id === 2 || id === 15) {
    // Don Pancho brinda... con un revólver
    const isEnd = id === 15;
    let prop = "colt", expr = "grin", headTilt = E.idle(f, 4).head, look = 0.3, facing = 0.25;
    if (id === 1) { expr = f < 44 ? "smile" : f < 64 ? "grin" : "laugh"; if (f >= 64) headTilt = laughTilt(f, 4); }
    if (id === 2) { prop = f < 106 ? "colt" : "copa"; expr = f < 106 ? "nervous" : "smile_closed"; headTilt = f >= 106 ? 6 * Math.sin((f - 106) / 3) * Math.exp(-(f - 106) / 14) : -4; look = f < 106 ? -0.6 : 0.2; }
    if (isEnd) { prop = f < 980 ? "copa" : "colt"; expr = f < 958 ? "smile" : f < 980 ? "grin" : "laugh"; if (f >= 980) headTilt = laughTilt(f, 4); look = 0.3; }
    actors.push(A(f, DP, E.DON_PANCHO, 4, { expr, prop, look, facing, headTilt }, { bob: E.idle(f, 4).bob + (expr === "laugh" ? 0.012 * Math.abs(Math.sin(f / 2.2)) : 0) }));
    const hand = [DP[0] + 0.38, 1.62, DP[2] + 0.08];
    if (id === 1 && f >= 63 && f < 78) fx.push(burst(hand[0], hand[1], hand[2] + 0.05, (f - 63) / 15, 0.9));
    if (id === 2 && f >= 104 && f < 118) fx.push(puff(hand[0], hand[1], hand[2] + 0.1, (f - 104) / 14, 0.6));
    if (isEnd && f >= 978 && f < 994) { fx.push(puff(hand[0], hand[1], hand[2] + 0.1, (f - 978) / 14, 0.6)); fx.push(burst(hand[0], hand[1], hand[2], (f - 978) / 16, 1.0)); }
    if (id === 1) cam = E.camFromKeys([
      { f: 0, pos: [0.55, 1.3, 3.6], look: [0.2, 1.05, 0], fov: 42 },
      { f: 62, pos: [0.4, 1.32, 2.85], look: [0.2, 1.1, 0], fov: 42, ease: "lin" },
      { f: 90, pos: [0.36, 1.3, 2.7], look: [0.2, 1.1, 0], fov: 42, roll: 0.03, ease: "out" },
    ], f, { kicks: [{ f: 65, amp: 0.9 }] });
    else if (id === 2) cam = E.camFromKeys([
      { f: 90, pos: [0.36, 1.3, 2.7], look: [0.2, 1.1, 0], fov: 42, roll: 0.03 },
      { f: 118, pos: [0.25, 1.28, 2.55], look: [0.15, 1.1, 0], fov: 42, ease: "glide" },
      { f: 130, pos: [-1.2, 1.6, 2.2], look: [-6, 1.4, -1], fov: 46, ease: "in" },
    ], f, { kicks: [{ f: 107, amp: 0.6 }] });
    else cam = E.camFromKeys([
      { f: 918, pos: [-1.0, 1.9, 4.6], look: [-0.2, 1.0, 0], fov: 44 },
      { f: 975, pos: [0.42, 1.32, 2.95], look: [0.2, 1.08, 0], fov: 42, ease: "glide" },
      { f: 998, pos: [0.55, 1.3, 3.5], look: [0.2, 1.05, 0], fov: 42, ease: "lin" },
    ], f, { kicks: [{ f: 980, amp: 1.0 }] });
    if (id === 2) flash = f >= 126 ? (f - 126) / 4 : 0;
    if (isEnd) flash = f < 922 ? 1 - (f - 918) / 4 : 0;
    dof = { at: [DP[0], 1.4, DP[2]], cInf: 8 }; shadow = [0, 0, 0, 5];
  } else if (id === 3) {
    // 1900: el salón de noche, la lámpara de velas, el presidente entre invitados
    flash = f < 136 ? 1 - (f - 130) / 6 : 0;
    actors.push(A(f, PM, MONTT, 7, { expr: f < 176 ? "smile" : "grin", facing: 0.1, look: 0.2, ...(f >= 176 && f < 206 ? { wave: 0.6 + 0.4 * Math.sin(f / 4) } : {}) }));
    actors.push(A(f, P1, AMI1, 8, { expr: "smile", facing: -0.5, look: -0.7, prop: "copa" }));
    actors.push(A(f, P2, AMI2, 9, { expr: "smile", facing: 0.5, look: 0.7 }));
    invitados(f, actors);
    if (f >= 176 && f < 190) fx.push(burst(PM[0], 2.3, PM[2] + 0.1, (f - 176) / 14, 1.2));
    cam = E.camFromKeys([
      { f: 130, pos: [X - 1.5, 3.4, 4.2], look: [X + 0.5, 2.9, -1.0], fov: 50 },
      { f: 170, pos: [X - 0.4, 2.4, 3.6], look: [X + 0.8, 1.3, -1.0], fov: 48, ease: "glide" },
      { f: 216, pos: [X + 0.9, 1.45, 2.3], look: [X + 1.0, 1.15, -0.6], fov: 44, ease: "glide" },
    ], f);
    dof = { at: [PM[0], 1.4, PM[2]], cInf: E.lerp(0, 7, E.prog(f, 170, 210)) }; light = INT_B; shadow = [X, 0, -1, 7];
  } else if (id === 4) {
    // "el Mono Montt": los amigos se ríen, aparece un monito
    const mono = f >= 240;
    actors.push(A(f, PM, MONTT, 7, { expr: f < 240 ? "smile" : f < 252 ? "stern" : "grin", facing: 0.1, look: f < 240 ? 0.2 : 0.8 }));
    actors.push(A(f, P1, AMI1, 8, { expr: mono ? "laugh" : "smile", facing: -0.5, look: -0.7, prop: "copa", headTilt: mono ? laughTilt(f) : 0 }));
    actors.push(A(f, P2, AMI2, 9, { expr: mono ? "laugh" : "grin", facing: 0.5, look: 0.7, headTilt: mono ? -laughTilt(f) : 0 }));
    if (mono) fx.push(monito(PM[0] + 0.45, 2.35, PM[2] - 0.1, pop(f, 240, 8)));
    if (f >= 240 && f < 252) fx.push(puff(PM[0] + 0.45, 2.3, PM[2] - 0.05, (f - 240) / 12, 0.7));
    cam = E.camFromKeys([
      { f: 216, pos: [X + 0.9, 1.45, 2.3], look: [X + 1.0, 1.15, -0.6], fov: 44 },
      { f: 238, pos: [X + 0.95, 1.5, 2.05], look: [X + 1.0, 1.25, -0.6], fov: 44, ease: "lin" },
      { f: 262, pos: [X + 1.0, 1.45, 1.75], look: [X + 1.05, 1.35, -0.6], fov: 42, ease: "glide" },
    ], f, { kicks: [{ f: 241, amp: 0.8 }] });
    dof = { at: [PM[0], 1.4, PM[2]], cInf: 9 }; light = INT_B; shadow = [X + 1, 0, -1, 5];
  } else if (id === 5) {
    // quiso irse temprano: se pone el sombrero junto a la puerta y mira el reloj
    const t = f - 262, PX = [X + 5.0, 0, 0.1];
    const walkIn = E.smooth(E.prog(f, 262, 282)), px = E.lerp(X + 3.4, PX[0], walkIn);
    const hat = f >= 283;
    actors.push(A(f, [px, 0, PX[2]], hat ? MONTT_H : MONTT, 7, { expr: f < 283 ? "neutral" : f < 293 ? "smile_closed" : "nervous", facing: 0.6, look: f < 293 ? 0.6 : 0.9 }));
    if (f >= 281 && f < 293) fx.push(puff(PX[0] + 0.05, 1.95, PX[2] + 0.1, (f - 281) / 12, 0.55));
    // invitados al fondo bailando
    actors.push(A(f, [X + 2.2, 0, -2.4], DAMA1, 21, { expr: "laugh", headTilt: laughTilt(f, 3), facing: -0.3 }, { bob: 0.03 * Math.abs(Math.sin(f / 5)) }));
    actors.push(A(f, [X + 2.9, 0, -2.7], AMI2, 9, { expr: "laugh", headTilt: -laughTilt(f, 3), facing: 0.3, prop: "copa" }, { bob: 0.03 * Math.abs(Math.sin(f / 5 + 1)) }));
    cam = E.camFromKeys([
      { f: 262, pos: [X + 2.6, 1.55, 3.4], look: [X + 4.6, 1.3, -0.4], fov: 46 },
      { f: 314, pos: [X + 3.4, 1.5, 2.9], look: [X + 5.2, 1.35, -0.6], fov: 46, ease: "glide" },
    ], f, { kicks: [{ f: 294, amp: 0.5 }] });
    dof = { at: [PX[0], 1.4, PX[2]], cInf: 7 }; light = INT_B; shadow = [X + 5, 0, 0, 5];
  } else if (id === 6) {
    // primer plano del revólver Colt en la mesita
    const [cx, cy, cz] = W.mesita;
    actors.push(A(f, [X + 5.3, 0, 0.5], MONTT_H, 7, { expr: "neutral", facing: -0.6, look: -0.8, ...(f >= 326 ? { wave: 0.2 } : {}) }));
    if (f >= 338 && f < 354) fx.push(burst(cx + 0.05, cy + 0.08, cz - 0.15, (f - 338) / 16, 0.3));
    cam = E.camFromKeys([
      { f: 314, pos: [cx - 0.5, cy + 0.45, cz + 1.0], look: [cx, cy + 0.05, cz], fov: 40 },
      { f: 338, pos: [cx - 0.22, cy + 0.25, cz + 0.55], look: [cx, cy + 0.04, cz], fov: 38, ease: "glide" },
      { f: 354, pos: [cx - 0.2, cy + 0.24, cz + 0.5], look: [cx, cy + 0.04, cz], fov: 37, ease: "lin" },
    ], f, { kicks: [{ f: 339, amp: 0.6 }] });
    dof = { at: [cx, cy + 0.05, cz], cInf: 12 }; light = INT_B; shadow = [cx, cy, cz, 3];
  } else if (id === 7) {
    // los amigos se lo esconden en el jarrón; Montt lo busca
    const [jx, jy, jz] = W.jarron;
    const PA = [X + 4.1, 0, 1.9], PMn = [X + 5.3, 0, 0.6];
    actors.push(A(f, PA, AMI1, 8, { expr: f < 378 ? "grin" : "whistle", facing: 0.3, look: f < 378 ? 0.8 : -0.8, ...(f >= 360 && f < 378 ? { wave: 0.5 } : {}) }));
    actors.push(A(f, PMn, MONTT_H, 7, { expr: f < 384 ? "neutral" : "shock", facing: -0.5, look: f < 392 ? -0.6 : 0.6, headTilt: f >= 384 ? 5 * Math.sin(f / 3) : 0 }));
    if (f >= 380 && f < 394) fx.push(puff(jx, jy + 0.05, jz + 0.05, (f - 380) / 14, 0.6));
    if (f >= 390) fx.push(pregunta(PMn[0], 2.25, PMn[2], pop(f, 390, 8)));
    cam = E.camFromKeys([
      { f: 354, pos: [X + 4.3, 1.45, 4.6], look: [X + 4.5, 1.1, 1.1], fov: 46 },
      { f: 419, pos: [X + 4.5, 1.4, 4.1], look: [X + 4.6, 1.15, 1.0], fov: 46, ease: "lin" },
    ], f, { kicks: [{ f: 378, amp: 0.7 }] });
    dof = { at: [X + 4.6, 1.2, 1.2], cInf: 5 }; light = INT_B; shadow = [X + 4.6, 0, 1.2, 5];
  } else if (id === 8) {
    // "pero ahí empeoró: se acabó el vino"
    const B = [X - 1.6, 0, -2.6];
    actors.push(A(f, [B[0] - 0.5, 0, B[2] - 0.8], AMI2, 9, { expr: f < 430 ? "smile" : f < 462 ? "nervous" : "shock", facing: 0.4, look: 0.6, headTilt: f >= 464 ? 4 * Math.sin(f / 2.5) : 0 }));
    actors.push(A(f, [B[0] + 0.85, 0, B[2] - 0.85], DAMA1, 21, { expr: f < 462 ? "smile" : "shock", facing: -0.4, look: -0.6 }));
    const vw = new THREE.Vector3(); W.vinoV.getWorldPosition(vw);
    if (f >= 466) for (let k = 0; k < 2; k++) { const t2 = ((f - 466 + k * 9) % 18) / 18; fx.push({ ...gota(vw.x, vw.y - 0.42 - 0.5 * t2 * t2, vw.z + 0.02), key: "gota" + k }); }
    cam = E.camFromKeys([
      { f: 419, pos: [X + 3.0, 1.9, 1.4], look: [X - 0.2, 1.1, -2.4], fov: 46 },
      { f: 432, pos: [X - 0.7, 1.5, 0.4], look: [X - 1.6, 1.25, -2.6], fov: 44, ease: "out" },
      { f: 489, pos: [X - 1.3, 1.45, -0.2], look: [X - 1.7, 1.25, -2.6], fov: 42, ease: "glide" },
    ], f, { kicks: [{ f: 430, amp: 1.0 }, { f: 464, amp: 0.6 }] });
    dof = { at: [B[0] - 0.3, 1.1, B[2] + 0.2], cInf: 7 }; light = INT_B; shadow = [B[0], 0, B[2], 5];
  } else if (id === 9) {
    // "desesperados, mezclaron aguardiente, café, leche y azúcar"
    const B = [X - 1.6, 0, -2.6];
    const desp = f < 512;
    actors.push(A(f, [B[0] - 0.35, 0, B[2] - 0.75], AMI1, 8, { expr: desp ? "nervous" : "grin", facing: 0.2, look: 0.3, headTilt: desp ? 4 * Math.sin(f / 2) : 0 }));
    actors.push(A(f, [B[0] + 1.0, 0, B[2] - 0.8], AMI2, 9, { expr: desp ? "shock" : "smile", facing: -0.3, look: -0.4 }));
    actors.push(A(f, [B[0] + 0.35, 0, B[2] - 1.15], MONTT_H, 7, { expr: f < 562 ? "neutral" : "smile", facing: 0, look: 0, ...(f >= 579 ? { wave: 0.4 + 0.3 * Math.sin(f / 4) } : {}) }, { s: 0.83 }));
    for (const a of [523, 545, 562]) if (f >= a && f < a + 14) fx.push(splash(pw.x, pw.y + 0.42, pw.z + 0.1, (f - a) / 14, 0.45));
    if (f >= 579 && f < 591) fx.push(burst(pw.x, pw.y + 0.45, pw.z + 0.1, (f - 579) / 12, 0.6, "#ffffff"));
    const ang = E.lerp(-0.35, 0.35, E.smooth(E.prog(f, 489, 600)));
    cam = { pos: [pw.x + Math.sin(ang) * 1.35, pw.y + 0.95, pw.z + Math.cos(ang) * 1.35], look: [pw.x, pw.y + 0.42, pw.z - 0.2], fov: 44, roll: 0 };
    if (f < 500) { const u = E.easeOut(E.prog(f, 489, 500)); cam.pos[2] += (1 - u) * 1.2; cam.pos[1] += (1 - u) * 0.4; }
    dof = { at: [pw.x, pw.y + 0.4, pw.z], cInf: 10 }; light = INT_B; shadow = [pw.x, pw.y, pw.z, 3];
  } else if (id === 10) {
    // "al trago lo bautizaron el Colt de Montt": brindis bajo el letrero
    const B = [X - 1.6, 0, -2.6];
    const PMt = [B[0] + 0.45, 0, B[2] + 1.0];
    actors.push(A(f, PMt, MONTT_H, 7, { expr: f < 629 ? "grin" : "laugh", prop: "copa", facing: 0.1, headTilt: f >= 629 ? laughTilt(f) : 0 }));
    actors.push(A(f, [B[0] - 0.75, 0, B[2] + 1.3], AMI1, 8, { expr: "laugh", prop: "copa", facing: 0.4, headTilt: laughTilt(f + 7, 4) }));
    actors.push(A(f, [B[0] + 1.75, 0, B[2] + 1.2], DAMA2, 22, { expr: "laugh", facing: -0.4, headTilt: -laughTilt(f, 4) }));
    if (f >= 629 && f < 643) fx.push(puff(X - 0.4, 2.25, -4.5, (f - 629) / 14, 1.6));
    cam = E.camFromKeys([
      { f: 600, pos: [B[0] + 0.7, 1.35, B[2] + 4.6], look: [B[0] + 0.6, 1.3, B[2]], fov: 46 },
      { f: 656, pos: [B[0] + 0.9, 1.75, B[2] + 4.0], look: [B[0] + 1.0, 2.15, B[2] - 1.0], fov: 48, ease: "glide" },
    ], f, { kicks: [{ f: 630, amp: 0.9 }] });
    dof = { at: [PMt[0], 1.4, PMt[2]], cInf: 4 }; light = INT_B; shadow = [B[0], 0, B[2] + 1, 6];
  } else if (id === 11) {
    // primer plano del letrero: COLT DE MONTT -> COLEMONO
    const T = [X - 0.4, 2.75, -4.72];
    if (f >= 679 && f < 693) fx.push(burst(T[0], T[1] + 0.1, T[2] - 0.05, (f - 679) / 14, 2.6, "#ffe6a0"));
    cam = E.camFromKeys([
      { f: 656, pos: [T[0] + 0.5, T[1] - 0.7, T[2] + 4.6], look: [T[0], T[1] - 0.1, T[2]], fov: 44 },
      { f: 706, pos: [T[0] + 0.15, T[1] - 0.5, T[2] + 3.9], look: [T[0], T[1] - 0.05, T[2]], fov: 44, ease: "glide" },
    ], f, { kicks: [{ f: 681, amp: 0.8 }] });
    dof = { at: T, cInf: 6 }; light = INT_B; shadow = [T[0], 0, T[2] + 1, 4];
  } else if (id === 12) {
    // "y con los años, cola de mono": la jarra de hoy en la mesa de Navidad
    const jw = new THREE.Vector3(); W.jarraA.getWorldPosition(jw);
    flash = f < 712 ? 1 - (f - 706) / 6 : 0;
    if (f >= 731 && f < 746) fx.push(burst(jw.x, jw.y + 0.2, jw.z - 0.25, (f - 731) / 15, 0.7));
    cam = E.camFromKeys([
      { f: 706, pos: [jw.x + 0.9, jw.y + 0.55, jw.z + 1.5], look: [jw.x, jw.y + 0.2, jw.z], fov: 42 },
      { f: 759, pos: [jw.x + 0.12, jw.y + 0.28, jw.z + 0.78], look: [jw.x, jw.y + 0.18, jw.z], fov: 40, ease: "glide" },
    ], f, { kicks: [{ f: 732, amp: 0.5 }] });
    dof = { at: [jw.x, jw.y + 0.18, jw.z + 0.15], cInf: 12 }; shadow = [jw.x, jw.y, jw.z, 3];
  } else if (id === 13 || id === 14) {
    // "Ojo": Don Pancho y el diccionario chileno de esa época
    const bw = new THREE.Vector3(); W.libro.getWorldPosition(bw);
    const shut = f >= 891;
    actors.push(A(f, DP, E.DON_PANCHO, 4, {
      expr: f < 781 ? "stern" : f < 849 ? "neutral" : f < 891 ? "shock" : f < 900 ? "grin" : "whistle",
      look: f >= 781 && f < 891 ? -0.8 : 0.3, facing: f >= 781 && f < 891 ? -0.4 : 0.2,
      ...(f < 781 ? { wave: 0.8 + 0.15 * Math.sin(f / 3) } : f >= 900 ? { prop: "copa" } : {}), headTilt: shut && f < 905 ? -6 : E.idle(f, 4).head }));
    if (f >= 781 && f < 795) fx.push(puff(bw.x, bw.y + 0.35, bw.z + 0.1, (f - 781) / 14, 0.8));
    if (f >= 847 && f < 862) fx.push(burst(bw.x + 0.24, bw.y + 0.3, bw.z - 0.05, (f - 847) / 15, 0.45, "#ffd9a0"));
    if (f >= 890 && f < 904) fx.push(puff(bw.x, bw.y + 0.35, bw.z + 0.1, (f - 890) / 14, 1.0));
    if (id === 13) cam = E.camFromKeys([
      { f: 759, pos: [0.3, 1.4, 2.8], look: [0.1, 1.15, 0], fov: 44 },
      { f: 790, pos: [-0.5, 1.4, 2.8], look: [-0.7, 1.12, 0.3], fov: 44, ease: "glide" },
      { f: 826, pos: [bw.x + 0.25, bw.y + 0.5, bw.z + 1.25], look: [bw.x + 0.1, bw.y + 0.38, bw.z], fov: 42, ease: "glide" },
      { f: 871, pos: [bw.x + 0.3, bw.y + 0.42, bw.z + 0.95], look: [bw.x + 0.24, bw.y + 0.3, bw.z], fov: 40, ease: "glide" },
    ], f, { kicks: [{ f: 760, amp: 0.7 }, { f: 849, amp: 0.4 }] });
    else cam = E.camFromKeys([
      { f: 871, pos: [bw.x + 0.3, bw.y + 0.42, bw.z + 0.95], look: [bw.x + 0.24, bw.y + 0.3, bw.z], fov: 40 },
      { f: 895, pos: [-0.5, 1.4, 2.6], look: [-0.45, 1.15, 0.3], fov: 44, ease: "out" },
      { f: 918, pos: [-0.65, 1.5, 3.1], look: [-0.4, 1.15, 0.3], fov: 44, ease: "glide" },
    ], f, { kicks: [{ f: 891, amp: 1.0 }] });
    dof = { at: id === 13 && f > 800 ? [bw.x + 0.2, bw.y + 0.3, bw.z] : [DP[0] - 0.4, 1.3, DP[2]], cInf: 9 }; shadow = [-0.5, 0, 0.4, 4];
  }
  return { cam, light, actors, fx, dof, flash, shadow, ...(bloom !== undefined ? { bloom } : {}) };
}
