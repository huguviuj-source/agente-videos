// ¿Por qué la "once" se llama once? En Chile la tomamos a las siete. Cuentan que en la Colonia los caballeros escondían el
// aguardiente (once letras) y decían en clave "vamos a tomar las once". Pero los historiadores dicen que no hay ni un papel
// que lo pruebe: lo más probable es que el bocado de media mañana se comía a las once y, con los años, se corrió a la tarde.
// 15 planos sincronizados con la voz de Rodrigo (words.json, 30,8 s). Look suave, cartas "rick", Don Pancho abre y cierra (bucle).
// Cuatro sets: comedor de Don Pancho al atardecer (x = 0), salón colonial de tarde (x = 40), archivo de noche (x = 80)
// y patio colonial con la torre del reloj, de la mañana al atardecer (x = 120).
import * as E from "/motor/web/engine.js";
import * as K from "/motor/web/kit3d.js";
import * as S from "/motor/web/suelos.js";
import { fxPuff, fxBurst } from "/motor/web/toonbase.js";
const { THREE } = E;

export const LOOK = "suave";
export const EXPO = 1.3;
export const TOTAL = 924; // 30,79 s de voz
const s = (f) => +(f / 30).toFixed(3);
export const CUES = [
  { t: 0.05, k: "pop", g: 0.5 }, { t: s(22), k: "ting", g: 0.7 }, { t: s(36), k: "pop" }, { t: s(70), k: "whoosh", g: 0.5 },
  { t: s(92), k: "bubble", g: 0.6 }, { t: s(116), k: "whoosh" }, { t: s(145), k: "ting", g: 0.5 }, { t: s(179), k: "pop" },
  { t: s(212), k: "whoosh" }, { t: s(220), k: "creak", g: 0.6 }, { t: s(225), k: "ting" }, { t: s(260), k: "whoosh" },
  { t: s(273), k: "pop" }, { t: s(288), k: "thunk", g: 0.6 }, { t: s(340), k: "whoosh", g: 0.5 }, { t: s(365), k: "bubble", g: 0.6 },
  { t: s(387), k: "whoosh" }, { t: s(401), k: "pop" }, { t: s(432), k: "whoosh" },
  ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => ({ t: s(446 + i * 3.5), k: "pop", g: 0.45 })),
  { t: s(492), k: "ting" }, { t: s(514), k: "whoosh" }, { t: s(524), k: "thunk", g: 0.7 }, { t: s(547), k: "whoosh" },
  { t: s(586), k: "creak", g: 0.5 }, { t: s(599), k: "pop", g: 0.6 }, { t: s(615), k: "thunk" }, { t: s(637), k: "ting", g: 0.6 },
  { t: s(664), k: "whoosh" }, { t: s(693), k: "pop" }, { t: s(734), k: "ting" }, { t: s(752), k: "whoosh", g: 0.6 },
  { t: s(784), k: "scrape", g: 0.5 }, { t: s(818), k: "whoosh" }, { t: s(839), k: "squelch", g: 0.6 }, { t: s(848), k: "whoosh" },
  { t: s(880), k: "pop" }, { t: s(906), k: "sting" }, { t: s(907), k: "ting", g: 0.6 },
];
export const MUSIC = { bpm: 108, stop: s(880), drone: true };

// ---------------------------------------------------------------- planos
const SH = [
  { id: 1, a: 0, b: 70 }, { id: 2, a: 70, b: 118 }, { id: 3, a: 118, b: 218 }, { id: 4, a: 218, b: 262 },
  { id: 5, a: 262, b: 342 }, { id: 6, a: 342, b: 389 }, { id: 7, a: 389, b: 434 }, { id: 8, a: 434, b: 516 },
  { id: 9, a: 516, b: 549 }, { id: 10, a: 549, b: 665 }, { id: 11, a: 665, b: 750 }, { id: 12, a: 750, b: 820 },
  { id: 13, a: 820, b: 850 }, { id: 14, a: 850, b: 924 },
];
const shotAt = (f) => { const fi = Math.max(0, Math.round(f)); return SH.find((q) => fi >= q.a && fi < q.b) || SH[SH.length - 1]; };

// ---------------------------------------------------------------- vestuario
// caballeros de la Colonia (1700s): tricornio, casaca larga con botones dorados, chaleco
const CAB_A = { jacket: "#2f4a6a", sleeves: true, hat: "tricornio", cap: "#1f1c24", trim: "#e3b64a", moustache: "#3a2a1e", buttons: "#e3b64a", shoes: "#1a1416", build: "stout" };
const CAB_B = { jacket: "#7a2a2e", pattern: "rayas", patCol: "#6a2226", sleeves: true, hat: "tricornio", cap: "#2a1d16", trim: "#f2ece0", moustache: "#5a3a22", beard: "#5a3a22", buttons: "#e3b64a", shoes: "#1a1416" };
// señoras de la Colonia: vestido largo y pelo tomado
const SRA_A = { jacket: "#3f2a4a", dress: "#3f2a4a", pattern: "puntos", patCol: "#a890b8", hat: "hair", hair: "#2a1d16", hairStyle: "lado", shoes: "#1a1416" };
const SRA_B = { jacket: "#2f5a4a", dress: "#2f5a4a", pattern: "cuadros", patCol: "#24483a", hat: "hair", hair: "#5a3a22", hairStyle: "chasquilla", shoes: "#1a1416" };
// historiador (su oficio: anteojos, humita, chaqueta de tweed a cuadros, lupa) y una archivera
const HIST = { jacket: "#7a6a4e", pattern: "cuadros", patCol: "#5e5038", bowtie: "#8a2432", glasses: "#1a1416", hat: "hair", hair: "#c9c2b6", hairStyle: "lado", moustache: "#d8d2c8", sleeves: true, buttons: "#3a2a1e", shoes: "#2a1d16" };
const ARCH = { jacket: "#6a3a3a", dress: "#6a3a3a", pattern: "cuadros", patCol: "#552c2c", glasses: "#1a1416", hat: "hair", hair: "#8a8278", hairStyle: "lado", shoes: "#1a1416" };
// cocinera colonial (delantal manchado) y un vecino que come
const COC = { jacket: "#e8dcc4", dress: "#8a5a3a", apron: "#f4efe2", apronStain: "#c9a87a", hat: "hair", hair: "#1a1410", hairStyle: "lado", sleeves: true, shoes: "#3a2a1e" };
const VEC = { jacket: "#5a6a3a", poncho: "#8a5a2a", ponchoStripe: "#e8dcc4", hat: "chupalla", cap: "#5a4030", moustache: "#2a1d16", sleeves: true, shoes: "#3a2a1e" };

// ---------------------------------------------------------------- luces de interior
const COM = { ...E.LIGHTS.atardecer, sun: "#ffb47a", sunI: 1.6, sunAz: 250, sunEl: 25, hemiSky: "#ffd2b0", hemiGround: "#5a3a26", hemiI: 1.0,
  card: "#ffe6cc", sat: 1.12, lift: [0.02, 0.01, 0.0], gain: [1.05, 0.98, 0.93], glow: 0.9, bloom: 0.55, bloomThr: 0.9, fog: [200, 2500] };
const COL = { ...E.LIGHTS.tarde, sun: "#ffd2a0", sunI: 2.2, sunAz: 120, sunEl: 35, hemiSky: "#ffe6c8", hemiGround: "#6a4a30", hemiI: 1.05,
  card: "#fff0dc", sat: 1.1, glow: 0.4, bloom: 0.45, bloomThr: 1.2, fog: [200, 2500] };
const BIB = { ...E.LIGHTS.noche, sun: "#ffd7a6", sunI: 1.1, sunAz: 150, sunEl: 60, hemiSky: "#ffdcb4", hemiGround: "#5a3a26", hemiI: 0.95,
  card: "#ffe9d2", sat: 1.1, lift: [0.02, 0.01, 0.0], gain: [1.05, 0.98, 0.92], glow: 1, bloom: 0.6, bloomThr: 0.8, fog: [200, 2500] };

const W = {};
const M = (c, map, o) => K.mate(c, map, o);
const fitText = (g, t, px, maxW, font = "DejaVu Serif") => { let fs = px; g.font = `bold ${fs}px ${font}, serif`; while (g.measureText(t).width > maxW && fs > 8) { fs -= 2; g.font = `bold ${fs}px ${font}, serif`; } return fs; };
const placa = (tex, w, h, basic = false) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic ? new THREE.MeshBasicMaterial({ map: tex }) : M("#ffffff", tex)); m.userData.nd = "hide"; return m; };
const caja = (w, h, d, mat, x, y, z, parent) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); (parent || E.root).add(m); m.castShadow = m.receiveShadow = true; return m; };
const cil = (rt, rb, h, mat, x, y, z, parent, seg = 16) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.position.set(x, y, z); (parent || E.root).add(m); m.castShadow = m.receiveShadow = true; return m; };

// ---------------------------------------------------------------- texturas
const papelTapiz = (key, base, dib) => E.ctex(key, 256, 256, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h); g.fillStyle = dib;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const cx = 32 + i * 64, cy = 32 + j * 64 + (i % 2) * 32; g.beginPath(); g.moveTo(cx, cy - 16); g.lineTo(cx + 10, cy); g.lineTo(cx, cy + 16); g.lineTo(cx - 10, cy); g.fill(); }
  g.fillStyle = "rgba(0,0,0,0.05)"; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 2, h);
});
const baldosas = E.ctex("baldosaCol", 256, 256, (g, w, h) => {
  g.fillStyle = "#6a3a22"; g.fillRect(0, 0, w, h); const r = E.rng(5);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const c = ["#b45c3a", "#a8522f", "#bf6a44", "#9e4c2c"][Math.floor(r() * 4)]; g.fillStyle = c; g.fillRect(i * 64 + 3, j * 64 + 3, 58, 58);
    g.fillStyle = "rgba(255,255,255,0.06)"; g.fillRect(i * 64 + 6, j * 64 + 6, 30, 6); g.fillStyle = "rgba(0,0,0,0.08)"; for (let k = 0; k < 6; k++) g.fillRect(i * 64 + 6 + r() * 50, j * 64 + 6 + r() * 50, 4, 4); }
});
/** vista por la ventana: cielo, cerros y cordillera (atardecer o tarde) */
const vistaTex = (key, top, hor, sol) => E.ctex(key, 256, 384, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(0.75, hor); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (sol) { g.fillStyle = sol; g.beginPath(); g.arc(w * 0.7, h * 0.58, 26, 0, 7); g.fill(); }
  g.fillStyle = "#6a5a8a"; g.beginPath(); g.moveTo(0, h * 0.7); for (let x = 0; x <= w; x += 16) g.lineTo(x, h * (0.56 + 0.08 * Math.abs(Math.sin(x / 37)))); g.lineTo(w, h); g.lineTo(0, h); g.fill();
  g.fillStyle = "#f4f0f4"; for (let x = 10; x < w; x += 48) { g.beginPath(); g.moveTo(x, h * 0.6); g.lineTo(x + 12, h * 0.565); g.lineTo(x + 24, h * 0.6); g.fill(); }
  g.fillStyle = "#3a4a3a"; g.beginPath(); g.moveTo(0, h * 0.82); for (let x = 0; x <= w; x += 12) g.lineTo(x, h * (0.76 + 0.03 * Math.sin(x / 15))); g.lineTo(w, h); g.lineTo(0, h); g.fill();
  const r = E.rng(key.length); g.fillStyle = "#2a2a3a"; for (let i = 0; i < 9; i++) { const bw = 18 + r() * 20, bh = 20 + r() * 50, bx = i * 30; g.fillRect(bx, h - bh, bw, bh); g.fillStyle = "#ffd07a"; if (r() > 0.4) g.fillRect(bx + 5, h - bh + 8, 5, 6); g.fillStyle = "#2a2a3a"; }
});

// ---------------------------------------------------------------- objetos
/** reloj redondo con números romanos; manillas 3D. userData.set(horas) (11.5 = 11:30) */
function reloj(x, y, z, r, parent, { yaw = 0, marco = "#3a1d14", fondo = "#f4ead2" } = {}) {
  const gr = new THREE.Group(); gr.position.set(x, y, z); gr.rotation.y = yaw;
  const cara = E.ctex("reloj" + marco + fondo, 512, 512, (g, w, h) => {
    g.fillStyle = fondo; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); g.strokeStyle = "#1b1d21"; g.lineWidth = 6; g.beginPath(); g.arc(256, 256, 236, 0, 7); g.stroke();
    g.fillStyle = "#1b1d21"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 58px DejaVu Serif, serif";
    const R = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
    for (let i = 0; i < 12; i++) { const an = i / 12 * Math.PI * 2; g.save(); g.translate(256 + Math.sin(an) * 186, 256 - Math.cos(an) * 186); g.fillText(R[i], 0, 0); g.restore(); }
    for (let i = 0; i < 60; i++) { const an = i / 60 * Math.PI * 2; g.fillRect(256 + Math.sin(an) * 226 - 2, 256 - Math.cos(an) * 226 - 2, i % 5 ? 4 : 8, i % 5 ? 4 : 8); }
  }, false);
  const disco = new THREE.Mesh(new THREE.CircleGeometry(r, 48), M("#ffffff", cara)); disco.userData.nd = "hide"; gr.add(disco);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(r * 1.02, r * 0.07, 10, 48), M(marco, null, { roughness: 0.4, metalness: 0.3 })); aro.position.z = 0.01; gr.add(aro);
  const negro = M("#1b1d21");
  const hh = new THREE.Group(), mm = new THREE.Group(); hh.position.z = 0.025; mm.position.z = 0.04; gr.add(hh); gr.add(mm);
  const bh = new THREE.Mesh(new THREE.BoxGeometry(r * 0.09, r * 0.55, 0.012), negro); bh.position.y = r * 0.24; hh.add(bh);
  const bm = new THREE.Mesh(new THREE.BoxGeometry(r * 0.06, r * 0.82, 0.012), negro); bm.position.y = r * 0.36; mm.add(bm);
  const eje = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.06, r * 0.06, 0.03, 12), M("#c99a3a")); eje.rotation.x = Math.PI / 2; eje.position.z = 0.05; gr.add(eje);
  gr.userData.set = (hrs) => { hh.rotation.z = -((hrs % 12) / 12) * Math.PI * 2; mm.rotation.z = -(hrs % 1) * Math.PI * 2; };
  (parent || E.root).add(gr); return gr;
}
/** ventana con marco y vista (lee desde +z) */
function ventana(x, y, z, w, h, tex, parent, reja = false) {
  const gr = new THREE.Group(); gr.position.set(x, y, z);
  gr.add(placa(tex, w, h, true));
  const mad = M("#ffffff", E.PAINT.planks(reja ? "#5a3420" : "#e9e0cc"));
  for (const [ww, hh, px, py] of [[w + 0.24, 0.14, 0, h / 2], [w + 0.34, 0.16, 0, -h / 2 - 0.02], [0.14, h, -w / 2, 0], [0.14, h, w / 2, 0]]) caja(ww, hh, 0.14, mad, px, py, 0.04, gr);
  if (reja) { const fe = M("#2a2624"); for (let i = 1; i < 6; i++) cil(0.018, 0.018, h, fe, -w / 2 + (i * w) / 6, 0, 0.12, gr, 6); caja(w, 0.03, 0.03, fe, 0, h * 0.2, 0.12, gr); caja(w, 0.03, 0.03, fe, 0, -h * 0.25, 0.12, gr); }
  else { caja(0.06, h, 0.1, mad, 0, 0, 0.04, gr); caja(w, 0.06, 0.1, mad, 0, h * 0.12, 0.04, gr); }
  caja(w + 0.5, 0.06, 0.3, mad, 0, -h / 2 - 0.08, 0.14, gr);
  (parent || E.root).add(gr); return gr;
}
/** taza con platillo */
function taza(x, y, z, parent, col = "#3f6fb5") {
  const gr = new THREE.Group(); gr.position.set(x, y, z); const loza = M("#f6f2ea", null, { roughness: 0.3 });
  cil(0.08, 0.06, 0.012, loza, 0, 0.006, 0, gr, 20);
  const c = cil(0.045, 0.034, 0.07, loza, 0, 0.047, 0, gr, 18); const banda = cil(0.0462, 0.0442, 0.014, M(col), 0, 0.06, 0, gr, 18);
  cil(0.04, 0.04, 0.004, M("#8a4a1a"), 0, 0.075, 0, gr, 16);
  const asa = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.006, 6, 12), loza); asa.position.set(0.05, 0.05, 0); gr.add(asa);
  (parent || E.root).add(gr); return gr;
}
/** marraqueta (dos pares de "mejillas" doradas) */
function marraqueta(x, y, z, parent, yaw = 0) {
  const gr = new THREE.Group(); gr.position.set(x, y, z); gr.rotation.y = yaw; const masa = M("#d99a4e", null, { roughness: 0.8 }), clara = M("#e8c088");
  for (const [dx, dz] of [[-0.045, -0.035], [0.045, -0.035], [-0.045, 0.035], [0.045, 0.035]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 9), masa); b.scale.set(1, 0.62, 0.9); b.position.set(dx, 0.028, dz); gr.add(b); }
  const surco = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.012, 0.012), clara); surco.position.y = 0.055; gr.add(surco);
  gr.traverse((o) => { o.castShadow = true; }); (parent || E.root).add(gr); return gr;
}
/** tetera de loza con flores */
function tetera(x, y, z, parent) {
  const gr = new THREE.Group(); gr.position.set(x, y, z);
  const tex = E.ctex("teteraT", 128, 64, (g, w, h) => { g.fillStyle = "#f6f2ea"; g.fillRect(0, 0, w, h); for (let i = 0; i < 5; i++) { g.fillStyle = "#c0392b"; g.beginPath(); g.arc(12 + i * 26, 32, 7, 0, 7); g.fill(); g.fillStyle = "#4a8a3a"; g.fillRect(16 + i * 26, 36, 8, 3); } });
  const loza = M("#ffffff", tex, { roughness: 0.3 });
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 14), loza); b.scale.y = 0.85; b.position.y = 0.1; gr.add(b);
  const tapa = cil(0.05, 0.06, 0.03, M("#f6f2ea"), 0, 0.19, 0, gr); const per = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), M("#c0392b")); per.position.y = 0.215; gr.add(per);
  const pico = cil(0.012, 0.025, 0.12, M("#f6f2ea"), 0.12, 0.13, 0, gr, 8); pico.rotation.z = -0.9;
  const asa = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 14, Math.PI * 1.2), M("#f6f2ea")); asa.position.set(-0.11, 0.11, 0); asa.rotation.z = Math.PI / 2; gr.add(asa);
  gr.traverse((o) => { o.castShadow = true; }); (parent || E.root).add(gr); return gr;
}
/** vela con llama que brilla */
function vela(x, y, z, parent, h = 0.22) {
  const gr = new THREE.Group(); gr.position.set(x, y, z);
  cil(0.025, 0.028, h, M("#f4efe2"), 0, h / 2, 0, gr, 10);
  const fl = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), E.brillo("#ffcf6a", 7, true)); fl.scale.y = 1.8; fl.position.y = h + 0.035; fl.castShadow = false; gr.add(fl);
  (parent || E.root).add(gr); return gr;
}
/** botella de aguardiente de vidrio con etiqueta legible en +z */
function botellaAguardiente(parent) {
  const gr = new THREE.Group();
  const vid = new THREE.MeshStandardMaterial({ color: "#dcecee", roughness: 0.1, metalness: 0.05, transparent: true, opacity: 0.8 });
  const liq = cil(0.07, 0.075, 0.24, M("#f2ead0"), 0, 0.13, 0, gr, 18);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.085, 0.3, 20), vid); b.position.y = 0.15; gr.add(b);
  const cue = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.075, 0.14, 16), vid); cue.position.y = 0.37; gr.add(cue);
  cil(0.026, 0.026, 0.06, M("#9a6a3e"), 0, 0.46, 0, gr, 10);
  const etq = E.ctex("etqAguard", 512, 320, (g, w, h) => { g.fillStyle = "#f1e2b8"; g.fillRect(0, 0, w, h); g.strokeStyle = "#8a2a22"; g.lineWidth = 14; g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = "#3a1d14"; g.textAlign = "center"; g.textBaseline = "middle"; fitText(g, "AGUARDIENTE", 90, w - 60); g.fillText("AGUARDIENTE", w / 2, h * 0.45);
    g.font = "bold 40px DejaVu Serif, serif"; g.fillText("★  1750  ★", w / 2, h * 0.78); }, false);
  const e = placa(etq, 0.15, 0.094); e.position.set(0, 0.16, 0.087); gr.add(e);
  (parent || E.root).add(gr); return gr;
}
/** baúl colonial con tapa que se abre (pivote atrás) */
function baul(x, z, yaw = 0) {
  const gr = new THREE.Group(); gr.position.set(x, 0, z); gr.rotation.y = yaw;
  const mad = M("#ffffff", E.PAINT.planks("#6a3f26")), fe = M("#3a3430", null, { metalness: 0.5, roughness: 0.5 });
  caja(0.9, 0.45, 0.5, mad, 0, 0.225, 0, gr); for (const dx of [-0.3, 0.3]) caja(0.05, 0.46, 0.52, fe, dx, 0.23, 0, gr);
  caja(0.12, 0.12, 0.02, M("#c99a3a", null, { metalness: 0.6 }), 0, 0.38, 0.26, gr);
  const tapa = new THREE.Group(); tapa.position.set(0, 0.45, -0.25); gr.add(tapa);
  const tp = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.9, 16, 1, false, 0, Math.PI), mad); tp.rotation.z = Math.PI / 2; tp.rotation.y = 0; tp.scale.set(1, 1, 0.5); tp.position.set(0, 0, 0.25); tapa.add(tp); tp.castShadow = true;
  for (const dx of [-0.3, 0.3]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.255, 0.05, 16, 1, false, 0, Math.PI), fe); b.rotation.z = Math.PI / 2; b.scale.set(1, 1, 0.5); b.position.set(dx, 0, 0.25); tapa.add(b); }
  gr.userData.tapa = tapa; return E.add(gr);
}
/** bloque de madera con una letra pintada en +z */
function bloqueLetra(L, i) {
  const tex = E.ctex("letra" + i + L, 256, 256, (g, w, h) => { g.fillStyle = ["#f4d03f", "#e8734a", "#5aa0d8", "#6ac06a"][i % 4]; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#3a1d14"; g.lineWidth = 14; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = "#2a1610"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 190px DejaVu Sans, sans-serif"; g.fillText(L, w / 2, h / 2 + 12); }, false);
  const lado = M("#ffffff", E.PAINT.planks("#c99a5a"));
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 0.15), [lado, lado, lado, lado, M("#ffffff", tex), lado]); m.castShadow = true; return E.add(m);
}
/** carpeta de archivo con tapa que se abre (vacía) */
function carpeta() {
  const gr = new THREE.Group(); const carton = M("#c9a86a"), hoja = M("#f4ead2");
  caja(0.5, 0.02, 0.36, carton, 0, 0.01, 0, gr);
  const tapa = new THREE.Group(); tapa.position.set(-0.25, 0.025, 0); gr.add(tapa);
  const etq = E.ctex("etqCarpeta", 512, 360, (g, w, h) => { g.fillStyle = "#c9a86a"; g.fillRect(0, 0, w, h); g.fillStyle = "#f4ead2"; g.fillRect(90, 90, w - 180, h - 180); g.strokeStyle = "#3a1d14"; g.lineWidth = 6; g.strokeRect(90, 90, w - 180, h - 180);
    g.fillStyle = "#3a1d14"; g.textAlign = "center"; g.textBaseline = "middle"; fitText(g, "LA ONCE", 80, w - 220); g.fillText("LA ONCE", w / 2, h / 2 - 22); fitText(g, "PRUEBAS", 46, w - 220); g.fillText("PRUEBAS", w / 2, h / 2 + 40); }, false);
  const tp = caja(0.5, 0.012, 0.36, M("#ffffff", etq), 0.25, 0, 0, tapa);
  tp.material = [carton, carton, M("#ffffff", etq), carton, carton, carton];
  gr.userData.tapa = tapa; return E.add(gr);
}
/** campanario colonial de adobe blanco con reloj en la cara +z */
function torre(x, z) {
  const gr = new THREE.Group(); gr.position.set(x, 0, z);
  const cal = M("#ffffff", E.PAINT.plaster("#f2ece0")), teja = M("#ffffff", E.PAINT.roof("#b4533a")), pie = M("#ffffff", E.PAINT.stone ? E.PAINT.stone("#9a8a78") : null);
  caja(3.6, 1.0, 3.6, pie, 0, 0.5, 0, gr); caja(3.2, 9, 3.2, cal, 0, 5.5, 0, gr);
  for (const y of [3.4, 7.0]) caja(3.4, 0.18, 3.4, M("#d8ccb4"), 0, y, 0, gr);
  // campanario con arcos y campana
  const cam = new THREE.Group(); cam.position.y = 10; gr.add(cam);
  for (const [dx, dz] of [[-1.35, -1.35], [1.35, -1.35], [-1.35, 1.35], [1.35, 1.35]]) caja(0.5, 2.2, 0.5, cal, dx, 1.1, dz, cam);
  caja(3.4, 0.4, 3.4, cal, 0, 2.4, 0, cam); caja(3.2, 0.2, 3.2, M("#d8ccb4"), 0, 0.05, 0, cam);
  const camp = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.6, 0.9, 18, 1, true), M("#b08a3a", null, { metalness: 0.6, roughness: 0.35, side: THREE.DoubleSide })); camp.position.y = 1.4; cam.add(camp);
  const techo = new THREE.Mesh(new THREE.ConeGeometry(2.5, 2.0, 4), teja); techo.position.y = 3.6; techo.rotation.y = Math.PI / 4; cam.add(techo); techo.castShadow = true;
  const cruz = new THREE.Group(); cruz.position.y = 5.0; caja(0.08, 0.7, 0.08, M("#2a2624"), 0, 0, 0, cruz); caja(0.4, 0.08, 0.08, M("#2a2624"), 0, 0.12, 0, cruz); cam.add(cruz);
  // puerta y ventanita
  caja(1.3, 2.4, 0.1, M("#ffffff", E.PAINT.planks("#5a3420")), 0, 1.2 + 1.0 - 1.0, 1.62, gr);
  caja(0.5, 0.8, 0.1, M("#2a1d16"), 0, 5.2, 1.61, gr);
  W.reloj = reloj(0, 8.0, 1.62, 1.05, gr, { marco: "#c99a3a", fondo: "#f4ead2" });
  return E.add(gr);
}

// ---------------------------------------------------------------- sets
function setComedor() {
  // comedor de Don Pancho, hoy, a las siete de la tarde: once servida, ventana al atardecer con cordillera, reloj en la pared
  S.tablas(0, 0, 9, 7, { y: 0.0, pilotes: false, seed: 3 });
  const pt = papelTapiz("papelCom", "#e9d9b4", "#d8c49a"); pt.repeat.set(8, 4);
  const pared = M("#ffffff", pt), zoc = M("#ffffff", E.PAINT.planks("#7a4a2a"));
  caja(9, 4.2, 0.2, pared, 0, 2.1, -2.7); caja(0.2, 4.2, 7, pared, -4.5, 2.1, 0); caja(0.2, 4.2, 7, pared, 4.5, 2.1, 0);
  caja(9, 0.22, 0.06, zoc, 0, 0.11, -2.58); caja(9, 0.07, 0.05, zoc, 0, 1.0, -2.58);
  ventana(-1.35, 1.85, -2.59, 1.3, 1.6, vistaTex("vistaCom", "#3a4a8a", "#ff9a5a", "#ffd07a"));
  // cortinas
  const cort = M("#ffffff", E.ctex("cortCom", 64, 128, (g, w, h) => { g.fillStyle = "#b0344a"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(0,0,0,0.16)"; for (let x = 0; x < w; x += 12) g.fillRect(x, 0, 5, h); }));
  for (const sx of [-1, 1]) caja(0.38, 2.3, 0.1, cort, -1.35 + sx * 0.92, 1.95, -2.5);
  W.relojA = reloj(0.75, 2.35, -2.57, 0.34, null, { marco: "#3a1d14" }); W.relojA.userData.set(19);
  // aparador con platos y una foto
  const ap = new THREE.Group(); ap.position.set(2.6, 0, -2.3); const cao = M("#ffffff", E.PAINT.planks("#5a3420"));
  caja(1.6, 0.9, 0.5, cao, 0, 0.45, 0, ap); caja(1.6, 1.0, 0.3, cao, 0, 1.45, -0.1, ap); caja(1.64, 0.05, 0.54, cao, 0, 0.92, 0, ap);
  for (let i = 0; i < 5; i++) { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.015, 20), M(i % 2 ? "#f6f2ea" : "#3f6fb5")); pl.rotation.x = Math.PI / 2 - 0.2; pl.position.set(-0.6 + i * 0.3, 1.4, 0.07); ap.add(pl); }
  caja(1.5, 0.04, 0.24, cao, 0, 1.25, 0.0, ap);
  E.add(ap);
  // cuadros
  for (const [x, y, w, h, c] of [[-3.2, 2.2, 0.9, 0.7, "#6f8a5a"], [1.7, 2.6, 0.5, 0.4, "#9cc4e4"]]) { const t = E.ctex("cuadroC" + x, 128, 100, (g, cw, ch) => { g.fillStyle = c; g.fillRect(0, 0, cw, ch); g.fillStyle = "#f4ead2"; g.beginPath(); g.moveTo(20, ch); g.lineTo(64, 30); g.lineTo(108, ch); g.fill(); }, false);
    const p = placa(t, w, h); p.position.set(x, y, -2.58); E.root.add(p); caja(w + 0.1, h + 0.1, 0.03, M("#c99a3a"), x, y, -2.6); }
  // mesa de la once con mantel a cuadros
  const mesa = new THREE.Group(); W.mesaA = mesa;
  const mt = E.ctex("mantelCom", 128, 128, (g, w, h) => { g.fillStyle = "#f4efe2"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(63,111,181,0.55)"; for (let i = 0; i < 8; i += 2) { g.fillRect(i * 16, 0, 16, h); g.fillRect(0, i * 16, w, 16); } });
  const mm = M("#ffffff", mt); caja(1.8, 0.05, 1.0, mm, 0, 0.78, 0, mesa); caja(1.82, 0.26, 1.02, mm, 0, 0.65, 0, mesa);
  for (const [px, pz] of [[-0.8, -0.42], [0.8, -0.42], [-0.8, 0.42], [0.8, 0.42]]) caja(0.06, 0.52, 0.06, M("#5a3a22"), px, 0.26, pz, mesa);
  const Y = 0.805;
  W.teteraA = tetera(-0.45, Y, -0.15, mesa);
  for (const [px, pz, c] of [[0.25, 0.25, "#3f6fb5"], [-0.15, 0.3, "#c0392b"], [0.65, 0.05, "#3f8a5a"]]) taza(px, Y, pz, mesa, c);
  // panera con marraquetas
  const pan = new THREE.Group(); pan.position.set(0.15, Y, -0.2); mesa.add(pan);
  const cesta = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.08, 20, 1, true), M("#ffffff", E.PAINT.planks("#b08040"), { side: THREE.DoubleSide })); cesta.position.y = 0.04; pan.add(cesta);
  cil(0.17, 0.17, 0.01, M("#b08040"), 0, 0.005, 0, pan);
  marraqueta(-0.07, 0.03, 0.02, pan, 0.3); marraqueta(0.08, 0.05, -0.04, pan, -0.5); marraqueta(0.02, 0.09, 0.05, pan, 1.2);
  // palta, queso, jamón, mermelada, mantequilla
  const pp = new THREE.Group(); pp.position.set(-0.6, Y, 0.25); mesa.add(pp);
  cil(0.09, 0.07, 0.05, M("#f6f2ea"), 0, 0.025, 0, pp, 18); const pa = cil(0.075, 0.075, 0.03, M("#7ab04a"), 0, 0.055, 0, pp, 18);
  const qs = new THREE.Group(); qs.position.set(0.55, Y, -0.25); mesa.add(qs); cil(0.13, 0.13, 0.012, M("#ffffff", E.PAINT.planks("#c99a5a")), 0, 0.006, 0, qs, 20);
  for (let i = 0; i < 4; i++) caja(0.09, 0.012, 0.07, M(i % 2 ? "#f4d06a" : "#e8a0a0"), -0.04 + (i % 2) * 0.08, 0.018 + i * 0.012, -0.02 + (i > 1 ? 0.05 : 0), qs);
  const fr = new THREE.Group(); fr.position.set(-0.15, Y, -0.32); mesa.add(fr);
  const vf = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 16), new THREE.MeshStandardMaterial({ color: "#e8f0f2", transparent: true, opacity: 0.5 })); vf.position.y = 0.05; fr.add(vf);
  cil(0.045, 0.045, 0.07, M("#8a1a2a"), 0, 0.035, 0, fr); cil(0.055, 0.055, 0.02, M("#d8c49a"), 0, 0.11, 0, fr);
  caja(0.12, 0.04, 0.07, M("#f4e27a"), 0.75, Y + 0.02, 0.3, mesa);
  E.add(mesa);
  // sillas
  for (const [cx, cz, yaw] of [[-1.1, 0.2, Math.PI / 2], [1.1, 0.25, -Math.PI / 2]]) { const sl = new THREE.Group(); sl.position.set(cx, 0, cz); sl.rotation.y = yaw; const md = M("#ffffff", E.PAINT.planks("#6a3f26"));
    caja(0.46, 0.05, 0.46, md, 0, 0.47, 0, sl); caja(0.46, 0.55, 0.05, md, 0, 0.78, -0.21, sl); for (const [px, pz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) caja(0.04, 0.46, 0.04, md, px, 0.23, pz, sl); E.add(sl); }
  // lámpara colgante encendida y planta
  const lam = new THREE.Group(); lam.position.set(0, 3.3, 0); cil(0.01, 0.01, 0.9, M("#2a2624"), 0, 0.45, 0, lam, 6);
  const pan2 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.3, 0.22, 20, 1, true), M("#e9c46a", null, { side: THREE.DoubleSide })); lam.add(pan2);
  const amp = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), E.brillo("#ffe2a0", 6, true)); amp.position.y = -0.06; lam.add(amp); E.add(lam);
  const mac = cil(0.22, 0.16, 0.4, M("#b0603a"), -3.6, 0.2, -2.0); S.arbusto(-3.6, -2.0, 0.6, 7, { y: 0.35, flores: false });
  E.luz(0, 2.9, 0, "#ffd08a", 14, 7, { siempre: true });
  E.luz(-1.35, 1.9, -1.8, "#ff9a5a", 8, 5, { siempre: true });
  E.luz(0, 2.4, 2.6, "#ffd9a8", 10, 8, { siempre: true });
}

const XC = 40;
function setColonial() {
  // salón colonial (1700s) de tarde: muros de adobe encalados, vigas, piso de baldosas de arcilla, ventana con reja
  const X = XC;
  const bt = baldosas; bt.repeat.set(6, 4);
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(12, 8).rotateX(-Math.PI / 2), M("#ffffff", bt)); piso.position.set(X, 0.001, -0.5); piso.receiveShadow = true; E.root.add(piso);
  const cal = M("#ffffff", E.PAINT.plaster("#f2ece0")), viga = M("#ffffff", E.PAINT.planks("#4a2a1a"));
  caja(12, 4.6, 0.5, cal, X, 2.3, -4.0); caja(0.5, 4.6, 9, cal, X - 6, 2.3, -0.5); caja(0.5, 4.6, 9, cal, X + 6, 2.3, -0.5);
  caja(12, 0.35, 0.06, M("#8a5a3a"), X, 0.17, -3.74);
  for (let i = 0; i < 7; i++) caja(0.22, 0.24, 9, viga, X - 5.4 + i * 1.8, 4.3, -0.5);
  caja(12, 0.12, 9, M("#ffffff", E.PAINT.planks("#6a4028")), X, 4.48, -0.5);
  ventana(X + 1.9, 2.0, -3.74, 1.2, 1.7, vistaTex("vistaCol", "#6a9ad8", "#f6d6a8", null), null, true);
  // puerta de madera tallada (por donde se asoman las señoras)
  const pu = new THREE.Group(); pu.position.set(X - 1.6, 0, -3.74);
  caja(1.3, 2.6, 0.08, M("#1a1410"), 0, 1.3, 0, pu); for (const [w, h, px, py] of [[1.6, 0.2, 0, 2.7], [0.18, 2.7, -0.74, 1.35], [0.18, 2.7, 0.74, 1.35]]) caja(w, h, 0.2, viga, px, py, 0.06, pu);
  const hoja = new THREE.Group(); hoja.position.set(-0.62, 0, 0.05); pu.add(hoja); const ht = M("#ffffff", E.PAINT.planks("#6a3f26"));
  caja(0.62, 2.5, 0.08, ht, 0.31, 1.25, 0, hoja); for (const py of [0.6, 1.4, 2.1]) caja(0.5, 0.42, 0.03, viga, 0.31, py, 0.05, hoja);
  hoja.rotation.y = -1.2; E.add(pu); W.puerta = hoja;
  // mesa colonial maciza, sillas de cuero, candelabro, cuadro y baúl
  const mesa = new THREE.Group(); mesa.position.set(X, 0, -0.55); const cao = M("#ffffff", E.PAINT.planks("#5a3420"));
  caja(2.4, 0.1, 1.0, cao, 0, 0.78, 0, mesa); for (const [px, pz] of [[-1.05, -0.4], [1.05, -0.4], [-1.05, 0.4], [1.05, 0.4]]) caja(0.12, 0.74, 0.12, cao, px, 0.37, pz, mesa);
  caja(2.1, 0.08, 0.06, cao, 0, 0.18, 0.4, mesa); caja(2.1, 0.08, 0.06, cao, 0, 0.18, -0.4, mesa);
  const cand = new THREE.Group(); cand.position.set(-0.85, 0.83, -0.25); cil(0.03, 0.08, 0.28, M("#c9a23a", null, { metalness: 0.6, roughness: 0.3 }), 0, 0.14, 0, cand); vela(0, 0.28, 0, cand, 0.2); mesa.add(cand);
  const jarro = cil(0.07, 0.09, 0.2, M("#b0603a"), 0.9, 0.93, -0.3, mesa, 14);
  const plato = cil(0.15, 0.13, 0.02, M("#f2ece0"), 0.6, 0.84, -0.15, mesa, 20);
  E.add(mesa); W.mesaC = mesa;
  for (const [cx, cz, yaw] of [[X - 1.6, -0.5, Math.PI / 2], [X + 1.6, -0.5, -Math.PI / 2]]) { const sl = new THREE.Group(); sl.position.set(cx, 0, cz); sl.rotation.y = yaw; const cu = M("#7a3a22");
    caja(0.5, 0.06, 0.5, cu, 0, 0.48, 0, sl); caja(0.5, 0.75, 0.06, cu, 0, 0.9, -0.23, sl); for (const [px, pz] of [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]]) caja(0.05, 0.48, 0.05, viga, px, 0.24, pz, sl); E.add(sl); }
  const cq = E.ctex("cuadroCol", 200, 256, (g, w, h) => { g.fillStyle = "#3a2a1e"; g.fillRect(0, 0, w, h); g.fillStyle = "#e8c8a0"; g.beginPath(); g.ellipse(100, 100, 40, 50, 0, 0, 7); g.fill(); g.fillStyle = "#2a3a5a"; g.fillRect(40, 150, 120, 106); g.fillStyle = "#f4f0e6"; g.fillRect(85, 150, 30, 30); }, false);
  const pc = placa(cq, 0.8, 1.0); pc.position.set(X + 4.0, 2.3, -3.74); E.root.add(pc); caja(0.95, 1.15, 0.04, M("#c99a3a", null, { metalness: 0.5 }), X + 4.0, 2.3, -3.77);
  W.baul = baul(X + 0.9, -2.4, 0.1);
  // brasero de cobre y tinaja
  const br = new THREE.Group(); br.position.set(X - 3.6, 0, -2.6); cil(0.4, 0.3, 0.25, M("#b8743a", null, { metalness: 0.6, roughness: 0.35 }), 0, 0.55, 0, br, 20); for (let i = 0; i < 3; i++) { const pa = cil(0.03, 0.03, 0.45, M("#3a2a1e"), Math.cos(i * 2.1) * 0.28, 0.22, Math.sin(i * 2.1) * 0.28, br, 6); }
  for (let i = 0; i < 8; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 5), E.brillo("#ff6a2a", 2.5, true)); b.position.set(Math.cos(i) * 0.2, 0.68, Math.sin(i) * 0.2); br.add(b); } E.add(br);
  const tin = new THREE.Mesh(new THREE.LatheGeometry([[0.1, 0], [0.32, 0.25], [0.35, 0.55], [0.2, 0.9], [0.16, 1.0]].map(([r, y]) => new THREE.Vector2(r, y)), 20), M("#b0603a")); tin.position.set(X + 4.8, 0, -3.2); tin.castShadow = true; E.root.add(tin);
  // botellas: la que llevan los caballeros (escondida en el baúl) y los bloques de letras
  W.botella = botellaAguardiente(); W.botella.scale.setScalar(1.3);
  W.letras = "AGUARDIENTE".split("").map((L, i) => bloqueLetra(L, i));
  E.luz(X + 1.9, 2.2, -2.6, "#ffe0b0", 14, 8, { siempre: true });
  E.luz(X - 0.85, 1.4, -0.8, "#ffb35a", 5, 4, { siempre: true, flicker: true });
  E.luz(X - 3.6, 1.0, -2.2, "#ff7a3a", 5, 4, { siempre: true, flicker: true });
  E.luz(X, 3.0, 2.5, "#ffe8c8", 12, 10, { siempre: true });
}

const XA = 80;
function estante(x, z, w, h, yaw = 0, seed = 1) {
  const gr = new THREE.Group(); gr.position.set(x, 0, z); gr.rotation.y = yaw;
  const mad = M("#ffffff", E.PAINT.planks("#4a2a1a"));
  const lomos = E.ctex("lomos" + seed, 512, 256, (g, cw, ch) => { const r = E.rng(seed * 9); let x0 = 0; g.fillStyle = "#2a1610"; g.fillRect(0, 0, cw, ch);
    while (x0 < cw) { const bw = 14 + r() * 20, bh = ch * (0.7 + r() * 0.28); g.fillStyle = ["#8a2432", "#2f4a6a", "#3a5a3a", "#6a4a2a", "#7a6a3a", "#4a2a4a", "#a8742a", "#c9b890"][Math.floor(r() * 8)];
      g.fillRect(x0, ch - bh, bw - 2, bh); g.fillStyle = "#d8b45a"; g.fillRect(x0 + 2, ch - bh + 14, bw - 6, 3); g.fillRect(x0 + 2, ch - 22, bw - 6, 3); x0 += bw; } }, true);
  lomos.repeat.set(w / 1.6, 1);
  caja(w, h, 0.42, mad, 0, h / 2, -0.21, gr);
  const filas = Math.floor(h / 0.5);
  for (let i = 0; i < filas; i++) { const p = placa(lomos, w - 0.12, 0.42); p.position.set(0, 0.28 + i * 0.5, 0.005); gr.add(p); caja(w, 0.04, 0.44, mad, 0, 0.06 + i * 0.5, -0.2, gr); }
  for (const sx of [-1, 1]) caja(0.06, h, 0.46, mad, sx * w / 2, h / 2, -0.19, gr);
  return E.add(gr);
}
function setArchivo() {
  const X = XA;
  S.tablas(X, -1, 12, 9, { y: 0, pilotes: false, seed: 4, cols: ["#6a3f26", "#5e3822", "#744628", "#5a3420"] });
  const pared = M("#ffffff", E.PAINT.plaster("#5a4a3a"));
  caja(12, 5, 0.2, pared, X, 2.5, -5.6); caja(0.2, 5, 9, pared, X - 6, 2.5, -1); caja(0.2, 5, 9, pared, X + 6, 2.5, -1);
  for (let i = 0; i < 4; i++) estante(X - 4.5 + i * 3, -5.25, 2.8, 4.2, 0, 3 + i);
  estante(X - 5.65, -2.2, 3.0, 4.0, Math.PI / 2, 9); estante(X + 5.65, -2.2, 3.0, 4.0, -Math.PI / 2, 11);
  // archivador de cajones metálicos con etiquetas
  const ar = new THREE.Group(); ar.position.set(X + 1.9, 0, -2.6); const met = M("#6a7a6a", null, { metalness: 0.4, roughness: 0.5 });
  caja(0.9, 1.5, 0.6, met, 0, 0.75, 0, ar); for (let i = 0; i < 4; i++) { caja(0.8, 0.32, 0.03, M("#7a8a7a", null, { metalness: 0.4 }), 0, 0.22 + i * 0.36, 0.31, ar); caja(0.16, 0.05, 0.03, M("#f4ead2"), 0, 0.3 + i * 0.36, 0.33, ar); caja(0.2, 0.03, 0.04, M("#c9a23a", null, { metalness: 0.6 }), 0, 0.17 + i * 0.36, 0.34, ar); }
  E.add(ar);
  // escritorio con lámpara verde, rumas de papeles amarillos y la carpeta
  const es = new THREE.Group(); es.position.set(X, 0, -1.2); const cao = M("#ffffff", E.PAINT.planks("#3a1d14"));
  caja(2.2, 0.08, 1.0, cao, 0, 0.8, 0, es); caja(2.2, 0.72, 0.06, cao, 0, 0.42, -0.46, es); for (const sx of [-1, 1]) caja(0.5, 0.76, 0.96, cao, sx * 0.83, 0.38, 0, es);
  const lam = new THREE.Group(); lam.position.set(-0.75, 0.84, -0.25);
  const pie = cil(0.015, 0.015, 0.4, M("#d8b45a", null, { metalness: 0.6 }), 0, 0.2, 0, lam, 8);
  const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.16, 0.12, 18, 1, true), M("#2f6a3a", null, { side: THREE.DoubleSide })); pan.position.y = 0.42; lam.add(pan);
  const amp = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), E.brillo("#ffe2a0", 6, true)); amp.position.y = 0.38; lam.add(amp); es.add(lam);
  for (const [px, n] of [[0.7, 9], [0.45, 6]]) for (let i = 0; i < n; i++) { const pp = caja(0.24, 0.018, 0.32, M(["#f0e2b8", "#e8d6a8", "#f4ead2"][i % 3]), px + (E.hash(i, px * 10) - 0.5) * 0.04, 0.85 + i * 0.019, -0.15, es); pp.rotation.y = (E.hash(i, 3) - 0.5) * 0.3; }
  W.carpeta = carpeta(); W.carpeta.position.set(X - 0.1, 0.845, -1.05); W.carpeta.rotation.y = 0.05;
  E.add(es);
  // ventana de noche y alfombra
  const vn = E.ctex("vArch", 256, 384, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#0b1430"); gr.addColorStop(1, "#243a6a"); g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = E.rng(3); for (let i = 0; i < 40; i++) { g.fillStyle = "#fff"; g.fillRect(r() * w, r() * h * 0.6, 2, 2); } });
  const v = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.0), new THREE.MeshBasicMaterial({ map: vn })); v.position.set(X - 5.88, 2.6, 1.6); v.rotation.y = Math.PI / 2; v.userData.nd = "hide"; E.root.add(v);
  const alf = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 3).rotateX(-Math.PI / 2), M("#ffffff", E.ctex("alfArch", 256, 192, (g, w, h) => { g.fillStyle = "#2f4a3a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#d8b45a"; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20); }, false)));
  alf.position.set(X, 0.012, 0.3); alf.receiveShadow = true; E.root.add(alf);
  E.luz(X - 0.75, 1.4, -1.2, "#ffd08a", 14, 6, { siempre: true });
  E.luz(X, 3.6, 1.5, "#ffd9a8", 16, 10, { siempre: true });
}

const XP = 120;
function setPatio() {
  // patio colonial: casas de adobe encaladas con tejas, empedrado, árboles, pozo, mesa al aire libre y la torre con reloj
  const X = XP;
  E.tbox(300, 0.2, 200, M("#ffffff", E.PAINT.dirt("#a8946c")), X, -0.12, -40, 0, 30);
  S.adoquines(X, -1, 16, 10);
  S.tierra(X, -12, 40, 14, { matas: true });
  S.pasto(X - 6, -4, 5, 4, { alto: 0.25, flores: true });
  S.casa(X - 8, -6.5, 7, 5, 3.2, "#f2ece0", "#b4533a", 0, 0, 31, { tipo: "estuco", chimenea: true });
  S.casa(X + 8.5, -6.5, 7, 5, 3.0, "#f4e6c8", "#a8482f", 0, 0, 32, { tipo: "estuco" });
  S.casa(X - 12, 1, 6, 5, 3.0, "#efe4cc", "#b4533a", Math.PI / 2, 0, 33, { tipo: "estuco" });
  S.casa(X + 12.5, 1, 6, 5, 3.0, "#f2ece0", "#9a4a32", -Math.PI / 2, 0, 34, { tipo: "estuco" });
  torre(X + 0.8, -16);
  S.arbol(X - 5.5, -3.2, 1.1, 5, {}); S.arbol(X + 5.8, -3.5, 1.0, 6, {}); S.arbusto(X + 3.6, -4.2, 0.7, 8, {});
  for (let i = 0; i < 4; i++) S.arbol(X - 18 + i * 12, -24, 1.3, 20 + i, {});
  E.mountain(X - 30, -160, 60, 40, M("#7a8ab0", E.PAINT.rock ? E.PAINT.rock("#7a8ab0") : null));
  E.mountain(X + 40, -170, 70, 46, M("#6a7aa8", E.PAINT.rock ? E.PAINT.rock("#6a7aa8") : null));
  // pozo de piedra con techito
  const pz = new THREE.Group(); pz.position.set(X - 4.2, 0, -1.6); cil(0.6, 0.65, 0.8, M("#ffffff", E.PAINT.stone ? E.PAINT.stone("#9a8a78") : null), 0, 0.4, 0, pz, 20);
  for (const sx of [-1, 1]) caja(0.1, 1.6, 0.1, M("#5a3420"), sx * 0.55, 1.2, 0, pz); const tt = new THREE.Mesh(new THREE.ConeGeometry(0.9, 0.5, 4), M("#ffffff", E.PAINT.roof("#b4533a"))); tt.position.y = 2.2; tt.rotation.y = Math.PI / 4; pz.add(tt); E.add(pz);
  // mesa al aire libre con mantel de lino: pan, queso, jarra de leche y mate
  const mesa = new THREE.Group(); mesa.position.set(X, 0, -0.4); const cao = M("#ffffff", E.PAINT.planks("#6a3f26"));
  caja(1.8, 0.08, 0.9, cao, 0, 0.78, 0, mesa); caja(1.82, 0.14, 0.92, M("#efe6d2"), 0, 0.74, 0, mesa);
  for (const [px, pz2] of [[-0.8, -0.38], [0.8, -0.38], [-0.8, 0.38], [0.8, 0.38]]) caja(0.09, 0.74, 0.09, cao, px, 0.37, pz2, mesa);
  // la tabla del pan: se desliza en el plano 12
  W.tabla = new THREE.Group(); W.tabla.position.set(-0.35, 0.825, 0.0); mesa.add(W.tabla);
  cil(0.24, 0.24, 0.03, M("#ffffff", E.PAINT.planks("#b08040")), 0, 0.015, 0, W.tabla, 24);
  for (const [dx, dz, r] of [[-0.08, 0.03, 0.4], [0.09, -0.04, -0.7]]) { const pan = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), M("#c98a42", null, { roughness: 0.85 })); pan.scale.set(1.3, 0.55, 0.9); pan.position.set(dx, 0.07, dz); pan.rotation.y = r; W.tabla.add(pan); }
  const qs = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.09, 24, 1, false, 0.5, Math.PI * 1.6), M("#f2d27a")); qs.position.set(0.08, 0.075, 0.12); W.tabla.add(qs);
  const jar = cil(0.06, 0.08, 0.2, M("#f4f0e6"), 0.45, 0.92, -0.1, mesa, 16); const mate = cil(0.05, 0.04, 0.09, M("#8a6a3a"), 0.7, 0.87, 0.15, mesa, 12); cil(0.006, 0.006, 0.16, M("#c9c2b0", null, { metalness: 0.7 }), 0.72, 0.95, 0.15, mesa, 6);
  E.add(mesa); W.mesaP = mesa;
  for (const [cx, cz] of [[X - 1.3, -0.4], [X + 1.3, -0.4]]) { const b = caja(0.4, 0.45, 1.2, cao, cx, 0.225, cz); }
  // macetas con geranios y gallinas de madera (vida)
  for (const [px, pz2] of [[X - 2.6, -4.0], [X + 2.4, -4.1], [X - 3.0, 1.6]]) { cil(0.2, 0.15, 0.35, M("#b0603a"), px, 0.175, pz2, null, 14); S.arbusto(px, pz2, 0.5, px | 0, { y: 0.3, flores: true }); }
}

export function build() {
  setComedor();
  setColonial();
  setArchivo();
  setPatio();
  // letrero "ONCE" que se pega en el reloj de la torre (plano 13)
  const ot = E.ctex("etqOnce", 512, 256, (g, w, h) => { g.fillStyle = "#fff6d8"; g.fillRect(0, 0, w, h); g.strokeStyle = "#b0344a"; g.lineWidth = 18; g.strokeRect(14, 14, w - 28, h - 28);
    g.fillStyle = "#b0344a"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 170px DejaVu Sans, sans-serif"; g.fillText("ONCE", w / 2, h / 2 + 10);
    g.fillStyle = "rgba(200,190,160,0.55)"; g.fillRect(w / 2 - 60, 0, 120, 30); }, false);
  W.once = placa(ot, 1.3, 0.65); W.once.position.set(XP + 0.8, 8.0 - 0.55, -16 + 1.75); E.root.add(W.once);
}

// ---------------------------------------------------------------- efectos 2D
const puff = (x, y, z, t, w = 1.0) => ({ key: "puff" + Math.round(t * 20), cw: 300, ch: 260, fx: (p) => fxPuff(p, t), x, y, z, w, h: w * 0.87, soft: true, center: true });
const burst = (x, y, z, t, w = 1.6, col = "#fff3b0") => ({ key: "burst" + col + Math.round(t * 24), cw: 500, ch: 500, fx: (p) => fxBurst(p, t, col), x, y, z, w, h: w, center: true, lit: false });
const destello = (x, y, z, t, w = 1.2, col = [255, 236, 170]) => ({ key: "dest" + col.join("") + Math.round(t * 20), cw: 500, ch: 500, fx: (p, g) => S.fxDestello(p, g, t, col), x, y, z, w, h: w, soft: true, center: true, lit: false });
const pregunta = (x, y, z, k) => ({ key: "preg" + Math.round(k * 10), cw: 200, ch: 260, x, y, z, w: 0.32 * Math.max(0.01, k), h: 0.42 * Math.max(0.01, k), center: true,
  fx: (p) => { p.stroke([[60, 80], [80, 30], [130, 26], [150, 70], [110, 120], [100, 170]], 26); p.stroke([[60, 80], [80, 30], [130, 26], [150, 70], [110, 120], [100, 170]], 14, "#ffd04a"); p.ell(100, 225, 18, 18, "#ffd04a", 7); } });
/** globo de diálogo con texto (cola hacia abajo a la izquierda) */
const globo = (x, y, z, k, lineas, w = 1.0) => ({ key: "glb" + lineas.join("") + Math.round(k * 10), cw: 600, ch: 420, x, y, z, w: w * Math.max(0.01, k), h: w * 0.7 * Math.max(0.01, k), center: true, lit: false,
  fx: (p, g) => { p.ell(300, 180, 270, 160, "#ffffff", 12); p.poly([[150, 290], [110, 400], [230, 320]], "#ffffff", 0); p.stroke([[150, 300], [110, 400], [235, 325]], 12);
    g.fillStyle = "#2a1610"; g.textAlign = "center"; g.textBaseline = "middle"; lineas.forEach((l, i) => { fitText(g, l, 120, 440, "DejaVu Sans"); g.fillText(l, 300, 180 + (i - (lineas.length - 1) / 2) * 118); }); } });
/** cartel con número (contador de letras) */
const numero = (x, y, z, k, txt, col = "#ffd04a", w = 0.5) => ({ key: "num" + txt + col + Math.round(k * 10), cw: 400, ch: 300, x, y, z, w: w * Math.max(0.01, k), h: w * 0.75 * Math.max(0.01, k), center: true, lit: false,
  fx: (p, g) => { g.font = "bold 230px DejaVu Sans, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = 34; g.strokeStyle = "#1b1d21"; g.strokeText(txt, 200, 160); g.fillStyle = col; g.fillText(txt, 200, 160); } });
/** timbre rojo "SIN PRUEBAS" */
const timbre = (x, y, z, k) => ({ key: "timbre" + Math.round(k * 10), cw: 640, ch: 300, x, y, z, w: 1.1 * Math.max(0.01, k), h: 0.52 * Math.max(0.01, k), center: true, lit: false,
  fx: (p, g) => { g.save(); g.translate(320, 150); g.rotate(-0.12); g.strokeStyle = "#c0262a"; g.lineWidth = 22; g.strokeRect(-280, -110, 560, 220); g.lineWidth = 8; g.strokeRect(-250, -82, 500, 164);
    g.fillStyle = "#c0262a"; g.textAlign = "center"; g.textBaseline = "middle"; fitText(g, "SIN PRUEBAS", 110, 460, "DejaVu Sans"); g.fillText("SIN PRUEBAS", 0, 6); g.restore(); } });
const polilla = (x, y, z, f) => ({ key: "pol" + (f % 4 < 2 ? 0 : 1), cw: 200, ch: 160, x, y, z, w: 0.2, h: 0.16, center: true,
  fx: (p) => { const up = f % 4 < 2; for (const sx of [-1, 1]) p.ell(100 + sx * 42, up ? 60 : 90, 40, up ? 30 : 18, "#c8b89a", 6, 0, 360, sx * (up ? -30 : 10)); p.ell(100, 85, 14, 30, "#8a7a62", 6); p.dot(94, 66, 4); p.dot(106, 66, 4); } });

// ---------------------------------------------------------------- utilidades de actores
const A = (f, P, outfit, seed, opts = {}, extra = {}) => {
  const id = E.idle(f, seed);
  return { x: P[0], y: P[1], z: P[2], outfit, seed, s: 0.85, bob: id.bob, ...extra,
    opts: { mode: "stand", expr: "neutral", blink: E.blinkAt(f, seed), tilt: id.tilt, headTilt: id.head, ...opts } };
};
const laughTilt = (f, k = 5) => k * Math.sin(f / 2.2);
const pop = (f, a, d = 10, sh = 2.2) => (f < a ? 0 : E.back(E.prog(f, a, a + d), sh));

const DP = [0.05, 0, -0.75];                                   // Don Pancho detrás de la mesa de la once
const CA = [XC - 0.45, 0, -1.35], CB = [XC + 0.5, 0, -1.45];  // caballeros detrás de la mesa colonial
const SA = [XC - 1.75, 0, -3.3], SB = [XC - 1.25, 0, -3.55];   // señoras en la puerta
const HP = [XA - 0.35, 0, -1.95], AP = [XA + 1.2, 0, -2.25];  // historiador y archivera
const CO = [XP - 0.55, 0, -1.25], VE = [XP + 0.6, 0, -1.3];   // cocinera y vecino en el patio

/** Don Pancho en la once: taza en la mano */
function pancho(f, actors, o = {}) {
  actors.push(A(f, DP, E.DON_PANCHO, 4, { prop: "taza", look: 0.2, facing: 0.15, ...o }, { bob: E.idle(f, 4).bob + (o.expr === "laugh" ? 0.012 * Math.abs(Math.sin(f / 2.2)) : 0) }));
}

// ---------------------------------------------------------------- cuadro
export function frame(f) {
  const sh = shotAt(f), id = sh.id;
  const actors = [], fx = [];
  let cam, light = COM, dof = { cInf: 0 }, flash = 0, shadow = [0, 0, 0, 7], bloom;

  // ---------- estado del mundo
  // baúl: se abre con "aguardiente" (220) y la botella sube
  const ab = E.back(E.prog(f, 216, 230), 1.4);
  W.baul.userData.tapa.rotation.x = f < 216 ? 0 : -1.5 * ab;
  const bp = new THREE.Vector3(XC + 0.9, 0.12 + 0.55 * E.easeOut(E.prog(f, 218, 236)), -2.38);
  W.botella.position.copy(bp); W.botella.rotation.y = 0.25 + 0.4 * Math.sin(f / 20); W.botella.visible = id === 4 || id === 5 || id === 6;
  if (id >= 5) { W.botella.position.set(XC + 0.25, 0.83, -0.75); W.botella.rotation.y = 0.2; }
  // la puerta se abre cuando se asoman las señoras
  W.puerta.rotation.y = -1.2 * E.smooth(E.prog(f, 262, 276)) - (f < 262 ? 0 : 0) + (f < 262 ? 0 : 0) - (f < 262 ? 0 : 0);
  if (f < 262) W.puerta.rotation.y = 0;
  // bloques de letras: caen uno a uno sobre la mesa (446..481)
  W.letras.forEach((b, i) => { const a = 446 + i * 3.5, k = id === 8 ? pop(f, a, 8, 1.8) : (id > 8 && id < 10 ? 1 : 0);
    const xx = XC - 0.85 + i * 0.17, drop = f < a ? 1 : 1 - E.easeIn(E.prog(f, a, a + 5)); b.visible = k > 0.001 || (id === 8 && f >= a);
    b.position.set(xx, 0.905 + 0.5 * drop * (id === 8 ? 1 : 0), -0.3); b.rotation.set(0, (E.hash(i, 2) - 0.5) * 0.25, (E.hash(i, 5) - 0.5) * 0.08);
    const sq = f >= a + 5 && f < a + 11 ? 1 - 0.25 * Math.sin(Math.PI * E.prog(f, a + 5, a + 11)) : 1;
    const hop = f >= 492 && f < 506 ? 0.12 * Math.abs(Math.sin(Math.PI * E.prog(f, 492 + i * 0.6, 506))) : 0;
    b.position.y += hop; b.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); });
  // carpeta: se abre en "papel" (589) y está vacía
  W.carpeta.userData.tapa.rotation.z = f < 586 ? 0 : 2.9 * E.back(E.prog(f, 586, 598), 1.2);
  // reloj de la torre: 11 en punto en la mañana -> gira hasta las 7 (19) -> "ONCE" pegado
  const hT = f < 756 ? 10.9 + 0.1 * E.smooth(E.prog(f, 700, 736)) : 11 + 8 * E.smooth(E.prog(f, 756, 812));
  W.reloj.userData.set(hT);
  const ok = pop(f, 838, 9, 2.6); W.once.visible = f >= 836; W.once.scale.setScalar(Math.max(0.001, f < 836 ? 0 : f < 838 ? 1.6 : 1 + 0.6 * (1 - ok) * 0 + (1 - Math.min(1, (f - 836) / 3)) * 0.5));
  W.once.rotation.z = -0.1;
  // la tabla del pan se corre por la mesa con la tarde
  W.tabla.position.x = -0.35 + 0.7 * E.smooth(E.prog(f, 778, 800));
  // reloj del comedor: siempre las siete
  W.relojA.scale.setScalar(1 + (f >= 36 && f < 48 ? 0.25 * Math.sin(Math.PI * E.prog(f, 36, 48)) : 0) + (f >= 906 && f < 918 ? 0.3 * Math.sin(Math.PI * E.prog(f, 906, 918)) : 0));

  if (id === 1 || id === 2 || id === 7 || id === 9 || id === 14) {
    light = COM; shadow = [0, 0, -0.5, 6];
    let expr = "smile", headTilt = E.idle(f, 4).head, look = 0.2, prop = "taza", facing = 0.15;
    if (id === 1) { expr = f < 23 ? "smile" : f < 37 ? "grin" : "smile_closed"; look = f >= 37 ? 0.6 : 0.2; }
    if (id === 2) { expr = f < 80 ? "smile_closed" : "nervous"; headTilt = f >= 80 ? -6 + 3 * Math.sin(f / 5) : 0; look = f >= 80 ? -0.4 : 0.2; }
    if (id === 7) { expr = f < 400 ? "neutral" : "shock"; prop = null; look = 0; facing = 0; headTilt = f >= 400 ? 5 * Math.sin((f - 400) / 3) * Math.exp(-(f - 400) / 14) : 0; }
    if (id === 9) { expr = f < 524 ? "stern" : "smile_closed"; prop = null; look = 0.5; facing = 0.3; headTilt = -5; }
    if (id === 14) { expr = f < 880 ? "smile" : f < 906 ? "grin" : "laugh"; if (f >= 906) headTilt = laughTilt(f, 4); look = f >= 900 && f < 906 ? 0.7 : 0.2; }
    pancho(f, actors, { expr, headTilt, look, prop, facing, ...(id === 9 ? { wave: 0.6 + 0.3 * Math.sin(f / 4) } : {}) });
    const tz = [DP[0] + 0.36, 1.22, DP[2] + 0.1];
    if (id === 1 && f >= 22 && f < 38) fx.push(destello(tz[0], tz[1] + 0.15, tz[2] + 0.1, (f - 22) / 16, 0.7));
    if (id === 1 && f >= 36 && f < 52) fx.push(burst(0.75, 2.35, -2.45, (f - 36) / 16, 0.9));
    if (id === 2 && f >= 92) for (const [dx, dl] of [[-0.35, 0], [0.4, 4]]) fx.push(pregunta(DP[0] + dx, 2.0 + 0.03 * Math.sin(f / 4 + dx), DP[2], pop(f, 92 + dl, 8)));
    if (id === 7) { fx.push(pregunta(DP[0] + 0.42, 1.95 + 0.04 * Math.sin(f / 5), DP[2] + 0.1, pop(f, 400, 9))); fx.push(numero(DP[0] - 0.22, 1.98, DP[2] + 0.25, pop(f, 402, 9), "11", "#ffd04a", 0.42)); }
    if (id === 9 && f >= 524 && f < 540) fx.push(burst(DP[0] + 0.5, 1.95, DP[2] + 0.2, (f - 524) / 16, 0.8, "#ffe27a"));
    if (id === 14 && f >= 906 && f < 922) fx.push(burst(0.75, 2.35, -2.45, (f - 906) / 16, 1.0));
    if (id === 14 && f >= 880 && f < 896) fx.push(destello(tz[0], tz[1] + 0.15, tz[2] + 0.1, (f - 880) / 16, 0.7));
    if (id === 1) cam = E.camFromKeys([
      { f: 0, pos: [0.55, 1.35, 3.4], look: [0.25, 1.1, -0.9], fov: 44 },
      { f: 40, pos: [0.4, 1.38, 2.5], look: [0.3, 1.2, -0.9], fov: 42, ease: "glide" },
      { f: 70, pos: [0.35, 1.36, 2.3], look: [0.3, 1.2, -0.9], fov: 42, ease: "lin" },
    ], f, { kicks: [{ f: 37, amp: 0.6 }] });
    else if (id === 2) cam = E.camFromKeys([
      { f: 70, pos: [0.35, 1.36, 2.3], look: [0.3, 1.2, -0.9], fov: 42 },
      { f: 104, pos: [-0.1, 1.45, 2.1], look: [0.05, 1.27, -0.9], fov: 40, roll: -0.04, ease: "glide" },
      { f: 118, pos: [-0.6, 1.8, 2.3], look: [-2.5, 1.6, -1.5], fov: 46, ease: "in" },
    ], f, { kicks: [{ f: 93, amp: 0.5 }] });
    else if (id === 7) cam = E.camFromKeys([
      { f: 389, pos: [0.9, 1.5, 2.8], look: [0.05, 1.25, -0.9], fov: 42 },
      { f: 402, pos: [0.15, 1.42, 1.85], look: [0.05, 1.27, -0.9], fov: 40, ease: "out" },
      { f: 434, pos: [0.1, 1.42, 1.7], look: [0.05, 1.27, -0.9], fov: 40, roll: 0.03, ease: "lin" },
    ], f, { kicks: [{ f: 402, amp: 1.0 }] });
    else if (id === 9) cam = E.camFromKeys([
      { f: 516, pos: [-0.5, 1.55, 1.8], look: [0.05, 1.3, -0.9], fov: 40 },
      { f: 526, pos: [0.0, 1.5, 1.45], look: [0.05, 1.32, -0.9], fov: 38, ease: "out" },
      { f: 549, pos: [0.05, 1.5, 1.35], look: [0.05, 1.32, -0.9], fov: 38, ease: "lin" },
    ], f, { kicks: [{ f: 525, amp: 1.2 }] });
    else cam = E.camFromKeys([
      { f: 850, pos: [1.6, 1.9, 3.6], look: [0.3, 1.25, -1.2], fov: 46 },
      { f: 900, pos: [0.4, 1.38, 2.45], look: [0.3, 1.2, -0.9], fov: 42, ease: "glide" },
      { f: 924, pos: [0.5, 1.36, 3.0], look: [0.25, 1.12, -0.9], fov: 44, ease: "lin" },
    ], f, { kicks: [{ f: 907, amp: 1.0 }] });
    dof = { at: [DP[0], 1.45, DP[2]], cInf: id === 14 && f < 880 ? 3 : 8 };
    if (id === 14) bloom = f >= 906 ? 0.8 : undefined;
  } else if (id >= 3 && id <= 8 && id !== 7) {
    light = COL; shadow = [XC, 0, -1.2, 7];
    // caballeros
    let ea = "grin", eb = "smile", pa = "botella", pb = null, la = 0.3, lb = -0.3, ta = 0, tb = 0;
    if (id === 3) { pa = f < 180 ? "botella" : null; ea = f < 146 ? "smile" : f < 180 ? "grin" : "smile_closed"; eb = f < 180 ? "laugh" : "nervous"; tb = f < 180 ? laughTilt(f, 3) : 0; lb = f >= 180 ? -0.7 : 0.4; la = f >= 180 ? -0.6 : 0.4; }
    if (id === 4) { pa = null; ea = "grin"; eb = "smile"; }
    if (id === 5) { pa = null; ea = f < 288 ? "nervous" : "shock"; eb = f < 288 ? "nervous" : "dazed"; la = -0.8; lb = -0.8; }
    if (id === 6) { pa = null; ea = f < 366 ? "smile_closed" : "grin"; eb = f < 366 ? "nervous" : "laugh"; la = 0.5; lb = -0.5; ta = 6; tb = f >= 366 ? laughTilt(f, 3) : 0; }
    if (id === 8) { pa = null; ea = f < 492 ? "nervous" : "laugh"; eb = f < 492 ? "smile_closed" : "laugh"; la = 0; lb = 0; ta = f >= 492 ? laughTilt(f, 4) : 0; tb = f >= 492 ? laughTilt(f + 3, 4) : 0; }
    actors.push(A(f, CA, CAB_A, 11, { expr: ea, prop: pa, look: la, facing: 0.3, headTilt: ta || E.idle(f, 11).head }));
    actors.push(A(f, CB, CAB_B, 12, { expr: eb, prop: pb, look: lb, facing: -0.3, headTilt: tb || E.idle(f, 12).head }));
    // señoras en la puerta (desde el plano 5)
    if (id === 5 || id === 6) {
      const ent = E.easeOut(E.prog(f, 266, 284));
      actors.push(A(f, [SA[0] - 0.4 * (1 - ent), 0, SA[2]], SRA_A, 13, { expr: f < 289 ? "neutral" : id === 6 && f >= 370 ? "smile" : "stern", look: 0.7, facing: 0.4 }));
      actors.push(A(f, [SB[0] - 0.5 * (1 - ent), 0, SB[2]], SRA_B, 14, { expr: f < 289 ? "neutral" : id === 6 && f >= 370 ? "smile_closed" : "stern", look: 0.8, facing: 0.5, headTilt: f >= 289 && f < 330 ? -6 : 0 }));
    }
    const hb = [CA[0] + 0.36, 1.95, CA[2] + 0.1];
    if (id === 3 && f >= 146 && f < 162) fx.push(destello(hb[0], hb[1], hb[2], (f - 146) / 16, 0.8));
    if (id === 3 && f >= 178 && f < 194) fx.push(puff(hb[0], hb[1] - 0.2, hb[2] + 0.1, (f - 178) / 16, 0.7));
    if (id === 4 && f >= 224 && f < 244) fx.push(destello(XC + 1.05, 1.05, -2.2, (f - 224) / 20, 0.5));
    if (id === 5 && f >= 289) for (const [P, dl] of [[SA, 0], [SB, 3]]) fx.push(numero(P[0] + 0.05, 2.0 + 0.02 * Math.sin(f / 4), P[2] + 0.1, pop(f, 289 + dl, 8), "!", "#ff5a4a", 0.32));
    if (id === 6 && f >= 364) fx.push(globo(CB[0] - 0.05, 2.05, CB[2] + 0.35, pop(f, 364, 9), ["¿VAMOS A", "LAS ONCE?"], 0.7));
    if (id === 8) {
      const n = Math.max(0, Math.min(11, Math.floor((f - 446) / 3.5) + 1));
      if (f >= 446 && f < 492) fx.push(numero(XC - 0.85 + (n - 1) * 0.17, 1.12, -0.3, pop(f, 446 + (n - 1) * 3.5, 4), String(n), "#ffd04a", 0.16));
      if (f >= 492) { fx.push(numero(XC, 2.35, -0.6, pop(f, 492, 9), "¡11!", "#ff7a4a", 0.8)); if (f < 508) fx.push(burst(XC, 2.35, -0.75, (f - 492) / 16, 1.0)); }
    }
    if (id === 3) { cam = E.camFromKeys([
      { f: 118, pos: [XC + 2.2, 3.6, 4.6], look: [XC, 1.2, -1.2], fov: 50 },
      { f: 165, pos: [XC + 0.6, 1.9, 2.4], look: [XC, 1.35, -1.3], fov: 44, ease: "glide" },
      { f: 218, pos: [XC + 0.2, 1.65, 1.8], look: [XC - 0.2, 1.4, -1.3], fov: 42, ease: "glide" },
    ], f, { kicks: [{ f: 180, amp: 0.7 }] }); if (f < 124) flash = 0.6 * (1 - (f - 118) / 6); }
    else if (id === 4) cam = E.camFromKeys([
      { f: 218, pos: [XC + 1.3, 1.35, -0.2], look: [XC + 0.9, 0.55, -2.4], fov: 40 },
      { f: 240, pos: [XC + 1.0, 1.1, -0.75], look: [XC + 0.9, 0.7, -2.4], fov: 36, ease: "out" },
      { f: 262, pos: [XC + 0.95, 1.12, -0.85], look: [XC + 0.9, 0.75, -2.4], fov: 36, ease: "lin" },
    ], f, { kicks: [{ f: 225, amp: 0.8 }] });
    else if (id === 5) cam = E.camFromKeys([
      { f: 262, pos: [XC + 0.8, 1.8, 1.8], look: [XC - 0.6, 1.35, -2.2], fov: 46 },
      { f: 300, pos: [XC - 1.5, 1.75, 0.9], look: [XC - 1.5, 1.35, -3.3], fov: 42, ease: "glide" },
      { f: 342, pos: [XC - 1.0, 1.75, 1.3], look: [XC - 0.8, 1.3, -2.4], fov: 46, ease: "glide" },
    ], f, { kicks: [{ f: 289, amp: 0.8 }] });
    else if (id === 6) cam = E.camFromKeys([
      { f: 342, pos: [XC + 1.2, 1.7, 1.6], look: [XC + 0.2, 1.4, -1.4], fov: 44 },
      { f: 389, pos: [XC + 0.6, 1.65, 1.2], look: [XC + 0.15, 1.5, -1.4], fov: 44, ease: "glide" },
    ], f, { kicks: [{ f: 366, amp: 0.7 }] });
    else cam = E.camFromKeys([
      { f: 434, pos: [XC - 0.9, 1.75, 1.3], look: [XC - 0.75, 1.05, -0.4], fov: 40 },
      { f: 446, pos: [XC - 0.7, 1.75, 1.3], look: [XC - 0.6, 1.05, -0.4], fov: 40, ease: "glide" },
      { f: 484, pos: [XC + 0.65, 1.75, 1.3], look: [XC + 0.6, 1.05, -0.4], fov: 40, ease: "lin" },
      { f: 500, pos: [XC, 1.75, 3.6], look: [XC, 1.25, -0.6], fov: 48, ease: "out" },
      { f: 516, pos: [XC, 1.8, 3.8], look: [XC, 1.3, -0.6], fov: 48, ease: "lin" },
    ], f, { kicks: [{ f: 493, amp: 1.0 }] });
    dof = id === 4 ? { at: [XC + 0.9, 0.8, -2.4], cInf: 10 } : id === 8 ? { at: [XC, 0.95, -0.3], cInf: f < 492 ? 5 : 2 } : { at: [XC, 1.45, -1.4], cInf: 6 };
    if (id === 5) dof = { at: [XC - 1.4, 1.45, -3.3], cInf: 6 };
  } else if (id === 10) {
    light = BIB; shadow = [XA, 0, -1.6, 6];
    const hExpr = f < 586 ? "neutral" : f < 616 ? "shock" : f < 640 ? "stern" : "smile";
    actors.push(A(f, HP, HIST, 21, { expr: hExpr, prop: f < 586 ? "lupa" : null, look: f < 586 ? 0.4 : 0, facing: 0.2, headTilt: f >= 616 && f < 640 ? -7 * Math.sin((f - 616) / 2.4) * Math.exp(-(f - 616) / 10) : E.idle(f, 21).head }));
    actors.push(A(f, AP, ARCH, 22, { expr: f < 600 ? "neutral" : "stern", look: -0.6, facing: -0.4, headTilt: f >= 600 ? 6 * Math.sin(f / 3) : 0 }));
    const cp = W.carpeta.position;
    if (f >= 598 && f < 616) fx.push(puff(cp.x, cp.y + 0.15, cp.z + 0.1, (f - 598) / 18, 0.7));
    if (f >= 600 && f < 640) for (let i = 0; i < 2; i++) { const u = (f - 600) / 40; fx.push(polilla(cp.x - 0.1 + i * 0.25 + 0.2 * Math.sin(f / 5 + i), cp.y + 0.2 + u * 1.2, cp.z + 0.1, f + i * 2)); }
    if (f >= 616) fx.push(timbre(XA - 0.05, 1.95, -0.9, pop(f, 616, 7, 3)));
    if (f >= 637 && f < 655) fx.push(destello(HP[0] + 0.1, 2.05, HP[2] + 0.2, (f - 637) / 18, 0.8));
    cam = E.camFromKeys([
      { f: 549, pos: [XA + 1.8, 2.6, 2.8], look: [XA, 1.2, -1.6], fov: 48 },
      { f: 588, pos: [XA + 0.3, 1.75, 0.9], look: [XA - 0.15, 1.05, -1.2], fov: 42, ease: "glide" },
      { f: 616, pos: [XA + 0.1, 1.8, 1.2], look: [XA - 0.1, 1.25, -1.2], fov: 44, ease: "out" },
      { f: 665, pos: [XA - 0.1, 1.85, 1.6], look: [XA - 0.1, 1.35, -1.4], fov: 44, ease: "glide" },
    ], f, { kicks: [{ f: 600, amp: 0.6 }, { f: 616, amp: 1.0 }] });
    dof = { at: [XA - 0.1, 1.1, -1.3], cInf: 7 };
    if (f >= 660) cam = E.camFromKeys([{ f: 660, pos: [XA - 0.1, 1.85, 1.6], look: [XA - 0.1, 1.35, -1.4], fov: 44 }, { f: 665, pos: [XA - 1.2, 1.9, 1.6], look: [XA - 4, 1.6, -1], fov: 50, ease: "in" }], f);
  } else {
    // patio colonial: 11 de la mañana -> tarde (planos 11, 12 y 13)
    const t = f < 756 ? 0 : E.smooth(E.prog(f, 756, 812));
    light = t <= 0 ? "manana" : t >= 1 ? "atardecer" : ["manana", "atardecer", t];
    shadow = [XP, 0, -1, 9];
    const cExpr = f < 694 ? "smile" : f < 735 ? "grin" : "smile_closed";
    actors.push(A(f, CO, COC, 31, { expr: id === 12 ? "shock" : cExpr, look: 0.5, facing: 0.3 }));
    actors.push(A(f, VE, VEC, 32, { expr: id === 12 ? "dazed" : f < 694 ? "smile" : "laugh", look: -0.5, facing: -0.3, headTilt: f >= 694 && id === 11 ? laughTilt(f, 3) : 0 }));
    const tb = new THREE.Vector3(); W.tabla.getWorldPosition(tb);
    if (id === 11 && f >= 692 && f < 708) fx.push(destello(tb.x, tb.y + 0.2, tb.z + 0.1, (f - 692) / 16, 0.7));
    if (id === 12 && f >= 782 && f < 800) fx.push(puff(tb.x - 0.2, tb.y + 0.08, tb.z + 0.1, (f - 782) / 18, 0.5));
    const rc = [XP + 0.8, 8.0, -14.3];
    if (id === 11 && f >= 734 && f < 752) fx.push(burst(rc[0], rc[1], rc[2] + 0.1, (f - 734) / 18, 3.0));
    if (id === 13 && f >= 838 && f < 852) fx.push(puff(rc[0] - 0.6, rc[1] - 0.9, rc[2] + 0.3, (f - 838) / 14, 0.9));
    if (id === 11) cam = E.camFromKeys([
      { f: 665, pos: [XP - 3.5, 2.2, 3.6], look: [XP, 1.2, -0.8], fov: 46 },
      { f: 700, pos: [XP + 0.2, 1.55, 2.1], look: [XP, 1.2, -0.9], fov: 42, ease: "glide" },
      { f: 718, pos: [XP + 0.3, 1.6, 2.4], look: [XP, 1.4, -0.9], fov: 42, ease: "glide" },
      { f: 736, pos: [XP + 0.6, 2.2, 4.0], look: [rc[0], rc[1], rc[2]], fov: 30, ease: "out" },
      { f: 750, pos: [XP + 0.6, 2.2, 3.8], look: [rc[0], rc[1], rc[2]], fov: 28, ease: "lin" },
    ], f, { kicks: [{ f: 735, amp: 0.8 }] });
    else if (id === 12) cam = E.camFromKeys([
      { f: 750, pos: [XP + 3.2, 1.6, 6.5], look: [XP + 0.5, 3.8, -8], fov: 52 },
      { f: 820, pos: [XP + 1.8, 1.5, 5.4], look: [XP + 0.5, 4.2, -8], fov: 52, ease: "lin" },
    ], f, { kicks: [{ f: 785, amp: 0.4 }] });
    else cam = E.camFromKeys([
      { f: 820, pos: [XP + 0.6, 6.0, -3.5], look: [rc[0], rc[1] - 0.6, rc[2]], fov: 36 },
      { f: 840, pos: [XP + 0.75, 7.2, -8.2], look: [rc[0], rc[1] - 0.6, rc[2]], fov: 36, ease: "out" },
      { f: 850, pos: [XP + 0.75, 7.25, -8.4], look: [rc[0], rc[1] - 0.6, rc[2]], fov: 36, roll: 0.03, ease: "lin" },
    ], f, { kicks: [{ f: 839, amp: 1.2 }] });
    dof = id === 11 && f < 728 ? { at: [XP, 1.2, -1.0], cInf: 6 } : { cInf: 0 };
    if (id === 13) shadow = [XP + 0.8, 8, -15, 6];
  }
  return { cam, light, actors, fx, dof, flash, shadow, ...(bloom !== undefined ? { bloom } : {}) };
}
