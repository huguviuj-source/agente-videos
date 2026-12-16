// Año Nuevo en el Mar: en septiembre de 1952 un doctor de Valparaíso (Ernesto Dighero, no se nombra) le propuso a la Liga
// Marítima lanzar fuegos artificiales desde la costa; el primer show, en diciembre de 1952, duró cuatro minutos. Los cerros
// del puerto son un anfiteatro natural y el mar el escenario. En 2009: unos 25 km de costa, unas 29.000 detonaciones y 11 de
// los 17 puntos de lanzamiento en balsas (La Tercera, 29-12-2009). Viña aprobó en 2025 un show de bajo ruido, amigable con
// las mascotas. Se espera cerca de un millón de visitantes en la región.
// 12 planos sincronizados con la voz de Rodrigo (words.json, 31,25 s). Look suave, cartas "rick", Don Pancho abre y cierra (bucle).
// Sets: bahía de Valparaíso de noche con mirador en el cerro (x = 0), oficina de la Liga Marítima en 1952 (x = 2000),
// orilla de 1952 de noche con el primer cohete (x = 3000).
import * as E from "/motor/web/engine.js";
import * as K from "/motor/web/kit3d.js";
import * as S from "/motor/web/suelos.js";
import * as AN from "/motor/web/animales.js";
import { fxBurst } from "/motor/web/toonbase.js";
const { THREE } = E;

export const LOOK = "suave";
export const EXPO = 1.3;
export const TOTAL = 938; // 31,25 s de voz
const s = (f) => +(f / 30).toFixed(3);
export const CUES = [
  { t: 0.05, k: "whoosh", g: 0.5 }, { t: s(12), k: "pop", g: 0.5 }, { t: s(19), k: "ting", g: 0.5 }, { t: s(40), k: "pop", g: 0.5 }, { t: s(52), k: "whoosh" }, { t: s(75), k: "pop", g: 0.5 },
  { t: s(106), k: "whoosh" }, { t: s(126), k: "ting" }, { t: s(174), k: "whoosh", g: 0.6 }, { t: s(186), k: "pop" }, { t: s(229), k: "ting", g: 0.5 }, { t: s(248), k: "pop" },
  { t: s(276), k: "whoosh" }, { t: s(286), k: "scrape", g: 0.4 }, { t: s(298), k: "whoosh", g: 0.6 }, { t: s(322), k: "pop" }, { t: s(350), k: "whoosh", g: 0.6 },
  { t: s(392), k: "thunk" }, { t: s(418), k: "whoosh" }, { t: s(432), k: "pop" }, { t: s(462), k: "whoosh" }, { t: s(488), k: "ting" }, { t: s(547), k: "ting" },
  { t: s(568), k: "whoosh" }, { t: s(595), k: "thunk", g: 0.6 }, { t: s(618), k: "pop" }, { t: s(640), k: "pop", g: 0.5 }, { t: s(658), k: "whoosh" }, { t: s(661), k: "thunk" },
  { t: s(668), k: "pop" }, { t: s(676), k: "pop" }, { t: s(684), k: "pop" }, { t: s(697), k: "whoosh", g: 0.6 }, { t: s(703), k: "ting" }, { t: s(738), k: "whoosh" },
  { t: s(744), k: "pop", g: 0.5 }, { t: s(766), k: "ting", g: 0.6 }, { t: s(797), k: "pop", g: 0.6 }, { t: s(817), k: "whoosh" }, { t: s(832), k: "thunk", g: 0.6 },
  { t: s(863), k: "whoosh" }, { t: s(880), k: "pop" }, { t: s(900), k: "pop" }, { t: s(924), k: "sting" }, { t: s(925), k: "thunk", g: 0.6 },
];
export const MUSIC = { bpm: 112, stop: s(817), drone: true };

// ---------------------------------------------------------------- planos
const SH = [
  { id: 1, a: 0, b: 106 }, { id: 2, a: 106, b: 174 }, { id: 3, a: 174, b: 276 }, { id: 4, a: 276, b: 350 }, { id: 5, a: 350, b: 418 },
  { id: 6, a: 418, b: 462 }, { id: 7, a: 462, b: 568 }, { id: 8, a: 568, b: 658 }, { id: 9, a: 658, b: 697 }, { id: 10, a: 697, b: 738 },
  { id: 11, a: 738, b: 817 }, { id: 12, a: 817, b: 938 },
];
const shotAt = (f) => { const fi = Math.max(0, Math.round(f)); return SH.find((q) => fi >= q.a && fi < q.b) || SH[SH.length - 1]; };

// ---------------------------------------------------------------- vestuario
// doctor de 1952: bata blanca, estetoscopio, bigote y pelo engominado
const DOC = { ...E.OFICIOS.medico, hat: "hair", hair: "#2a1d16", hairStyle: "lado", moustache: "#2a1d16", shoes: "#1a1416" };
// oficial de la Liga Marítima: uniforme naval azul con botones dorados y gorra de plato
const NAV = { ...E.OFICIOS.capitan, moustache: "#8a8a8a", build: "stout", shoes: "#141820" };
// público de 1952: terno y sombrero, vestido con abrigo
const P52A = { jacket: "#4a4a52", sleeves: true, cuello: "solapa", camisa: "#f4f1ea", corbata: "#7a2a2a", hat: "sombrero", cap: "#3a2e26", shoes: "#1a1416" };
const P52B = { jacket: "#7a3a4a", dress: "#7a3a4a", sleeves: true, pattern: "puntos", patCol: "#5a2a36", hat: "bonnet", cap: "#e8dcc8", shoes: "#1a1416" };
const P52C = { jacket: "#5a4a3a", sleeves: true, hat: "boina", cap: "#2a2a34", build: "kid", shoes: "#3a2a1e" };
// público de hoy en el mirador
const HOY_A = { jacket: "#2f7a9a", sleeves: true, pattern: "rayas", patCol: "#24607a", hat: "hair", hair: "#3a2a1e", hairStyle: "chasquilla", shoes: "#f4f2ec" };
const HOY_B = { jacket: "#d0485a", dress: "#d0485a", sleeves: true, hat: "hair", hair: "#5a3a22", hairStyle: "lado", hairSide: -1, shoes: "#2a2a34" };
const HOY_C = { jacket: "#f2c84b", sleeves: true, pattern: "puntos", patCol: "#e0a830", hat: "gorro", cap: "#3d8fd6", build: "kid", shoes: "#c0262a" };
const HOY_D = { jacket: "#3a5a3a", sleeves: true, chaleco: "#6a4a2e", hat: "cap", cap: "#1f2a48", moustache: "#2a1d16", shoes: "#1a1416" };

// ---------------------------------------------------------------- luces
const NOCHE = { ...E.LIGHTS.noche, sunI: 0.5, hemiI: 0.6, sat: 1.15, bloom: 1.0, bloomThr: 0.5, fog: [300, 3000] };
const OFI = { ...E.LIGHTS.manana, sun: "#ffe6c0", sunI: 2.0, sunAz: 140, sunEl: 35, hemiSky: "#f0dcc0", hemiGround: "#6a5a42", hemiI: 1.0,
  card: "#fff0dc", sat: 0.82, lift: [0.03, 0.02, 0.0], gain: [1.06, 1.0, 0.88], glow: 0.4, bloom: 0.45, bloomThr: 1.1, fog: [300, 3000] };
const N52 = { ...E.LIGHTS.noche, sunI: 0.45, hemiI: 0.55, sat: 0.7, lift: [0.03, 0.02, 0.0], gain: [1.02, 0.96, 0.86], bloom: 0.9, bloomThr: 0.55, fog: [200, 2500] };

const W = {};
const M = (c, map, o) => K.mate(c, map, o);
const fitText = (g, t, px, maxW, font = "DejaVu Serif") => { let fs = px; g.font = `bold ${fs}px ${font}, serif`; while (g.measureText(t).width > maxW && fs > 8) { fs -= 2; g.font = `bold ${fs}px ${font}, serif`; } return fs; };
const placa = (tex, w, h, basic = false) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic ? new THREE.MeshBasicMaterial({ map: tex }) : M("#ffffff", tex)); m.userData.nd = "hide"; return m; };
const caja = (w, h, d, mat, x, y, z, parent) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); (parent || E.root).add(m); m.castShadow = m.receiveShadow = true; return m; };
const cil = (rt, rb, h, mat, x, y, z, parent, seg = 16) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.position.set(x, y, z); (parent || E.root).add(m); m.castShadow = m.receiveShadow = true; return m; };
const bola = (r, mat, x, y, z, parent, seg = 14) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)), mat); m.position.set(x, y, z); (parent || E.root).add(m); m.castShadow = true; return m; };

// ---------------------------------------------------------------- bahía (anfiteatro de cerros)
const BC = -60; // centro de la bahía en z
const radio = (x, z) => (z > BC ? Math.hypot(0.9 * x, z - BC) : 0.9 * Math.abs(x) - (BC - z) * 0.8);
const MX = 0, MZ = 42; // mirador
const H0 = (x, z) => { const rr = radio(x, z); if (rr < 60) return -4; if (rr < 64) return -4 + (rr - 60) * 1.25; if (rr < 74) return 1; return Math.min(80, 1 + (rr - 74) * 0.5); };
const HM = H0(MX, MZ);
const H = (x, z) => {
  if (Math.abs(x - MX) < 9 && Math.abs(z - MZ) < 7) return HM;
  const b = H0(x, z), rr = radio(x, z), k = E.clamp01((rr - 78) / 20);
  const m = E.clamp01(Math.max(Math.abs(x - MX) - 9, Math.abs(z - MZ) - 7) / 8); // suaviza el borde del mirador
  const h = b + k * (4 * E.noise1(x / 37 + z / 53, 3) + 2.5 * E.noise1(x / 13 - z / 19, 7));
  return HM + (h - HM) * (Math.abs(x - MX) < 17 && Math.abs(z - MZ) < 15 ? m : 1);
};
/** punto de la costa (u 0..1): el arco de la bahía y la costa que sigue a ambos lados */
const costa = (u) => { const a = (u - 0.5) * 2; if (Math.abs(a) < 0.62) { const th = a * 1.75; return [Math.sin(th) * 66 / 0.9, BC + Math.cos(th) * 66 - 6]; } const sg = Math.sign(a), e = (Math.abs(a) - 0.62) / 0.38; return [sg * (75 + e * 520), BC + 18 - e * 240]; };

function setBahia() {
  W.mar = E.water(2400, 2400, 0, 0, -700, "#173a5a");
  const tierra = E.toon("#ffffff", E.PAINT.grass("#4a5a34"));
  E.terrain(620, 180, H, tierra, 14, 0, 60);
  // cerros lejanos a los lados, cuando la costa sigue
  S.montana(-480, -120, 160, 70, "cerro", { seed: 3 }); S.montana(500, -160, 170, 75, "cerro", { seed: 4 });
  S.cordillera(-900, 500, 900, 560, { picos: 7, alto: 140, ancho: 260, tipo: "cerro", seed: 6, nieve: 0 });
  // casas de colores colgando de los cerros, con ventanas encendidas
  const N = 900, casas = (W.casas = K.casasValpo(N));
  const vent = new K.Flota([[new THREE.BoxGeometry(1, 1, 1), E.brillo("#ffd27a", 2.6, true), false]], N * 2);
  const vent2 = new K.Flota([[new THREE.BoxGeometry(1, 1, 1), E.brillo("#fff0c0", 3.2, true), false]], N);
  let n = 0, nv = 0, nv2 = 0;
  for (let gx = 0; gx < 70 && n < N; gx++) for (let gz = 0; gz < 50 && n < N; gz++) {
    const x = -290 + gx * 8.4 + E.hash(gx * 97 + gz, 1) * 4, z = -110 + gz * 7.6 + E.hash(gx * 97 + gz, 2) * 3, rr = radio(x, z), hh = H(x, z);
    if (rr < 77 || hh > 76 || E.hash(gx * 97 + gz, 5) < 0.18) continue;
    if (Math.abs(x - MX) < 15 && Math.abs(z - MZ) < 13) continue;
    if (Math.abs(x - MX) < 7 && z > MZ && z < MZ + 40) continue; // pasaje detrás del mirador
    const w = 4 + E.hash(n, 3) * 2.5, h = 3.5 + Math.floor(E.hash(n, 4) * 3) * 2.2, y = hh - 2, yaw = Math.atan2(-x, BC - z) + (E.hash(n, 6) - 0.5) * 0.3;
    casas.set(n, x, y, z, yaw, K.PALETA_VALPO[Math.floor(E.hash(n, 7) * K.PALETA_VALPO.length)], w, h + 2, w * 0.9);
    if (E.hash(n, 8) < 0.75) { const c = Math.cos(yaw), sn = Math.sin(yaw);
      for (const dx of [-0.25, 0.25]) if (nv < N * 2 && E.hash(n + dx * 4, 9) < 0.8) vent.set(nv++, x + c * dx * w, y + 2 + h * 0.55, z - sn * dx * w, yaw, null, w * 0.18, 0.7, w * 0.92); }
    else if (nv2 < N) vent2.set(nv2++, x, y + 2 + h * 0.6, z, yaw, null, w * 0.5, 0.6, w * 0.93);
    n++;
  }
  for (; n < N; n++) casas.hide(n);
  for (; nv < N * 2; nv++) vent.set(nv, 0, -500, 0, 0, null, 0.01, 0.01, 0.01);
  for (; nv2 < N; nv2++) vent2.set(nv2, 0, -500, 0, 0, null, 0.01, 0.01, 0.01);
  // costanera: luces en fila y gente mirando el mar
  const luces = new K.Flota([[new THREE.SphereGeometry(0.35, 8, 6), E.brillo("#ffcf7a", 4, true), false], [new THREE.CylinderGeometry(0.08, 0.1, 4, 6).translate(0, -2, 0), M("#2a2a30"), false]], 120);
  for (let i = 0; i < 120; i++) { const [x, z] = costa(0.05 + 0.9 * i / 119), y = H(x, z); luces.set(i, x, Math.max(1, y) + 4.2, z, 0); }
  const gente = new K.Flota([[new THREE.CapsuleGeometry(0.24, 0.85, 3, 6).translate(0, 0.66, 0), M("#ffffff"), true], [new THREE.SphereGeometry(0.2, 8, 6).translate(0, 1.5, 0), M("#e8c8a8"), false]], 1400);
  const GC = ["#c0392b", "#2e86de", "#f39c12", "#27ae60", "#8e44ad", "#f2efe6", "#2c2c30", "#d35400", "#16a085", "#ef6f8f"];
  for (let i = 0; i < 1400; i++) { const u = 0.08 + 0.84 * E.hash(i, 21), [x0, z0] = costa(u), off = 1 + E.hash(i, 22) * 7, dx = x0, dz = z0;
    const L = Math.hypot(dx, dz - BC) || 1, x = x0 + (dx / L) * off, z = z0 + ((dz - BC) / L) * off; gente.set(i, x, Math.max(1, H(x, z)), z, 0, GC[i % GC.length]); }
  // barcos de la Armada y cruceros fondeados para mirar el show, con ventanas encendidas
  W.barcos = [];
  for (const [x, z, L, yaw] of [[-55, -125, 40, 0.3], [60, -150, 55, -0.2], [-130, -210, 70, 0.5]]) {
    const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = yaw;
    const casco = new THREE.Shape(), Wd = L * 0.08; casco.moveTo(-Wd, -L / 2); casco.lineTo(Wd, -L / 2); casco.lineTo(Wd, L * 0.3); casco.quadraticCurveTo(Wd, L * 0.45, 0, L / 2); casco.quadraticCurveTo(-Wd, L * 0.45, -Wd, L * 0.3); casco.closePath();
    const eg = (sh, d, y, mat) => { const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); const m = new THREE.Mesh(g, mat); m.castShadow = true; b.add(m); return m; };
    eg(casco, 4.5, -1.5, [M("#5a4a3a"), M("#1f2a48")]); eg(casco, 0.6, 2.4, [M("#f2f0ea"), M("#f2f0ea")]);
    caja(L * 0.13, 3, L * 0.5, M("#f6f4ee"), 0, 4.5, -L * 0.08, b); caja(L * 0.11, 2.6, L * 0.34, M("#eceae2"), 0, 7.3, -L * 0.1, b); caja(L * 0.09, 2, L * 0.14, M("#e2e0d8"), 0, 9.6, -L * 0.05, b);
    for (let k = 0; k < 6; k++) caja(L * 0.135, 0.12, L * 0.5, M("#3a4a6a"), 0, 3.4 + k * 0.01, -L * 0.08, b);
    cil(0.15, 0.15, 10, M("#d8d6ce"), 0, 14, L * 0.05, b, 6);
    cil(L * 0.03, L * 0.035, 4, M("#c0392b"), 0, 12, -L * 0.2, b, 12); cil(L * 0.031, L * 0.031, 0.8, M("#1b1d21"), 0, 14.2, -L * 0.2, b, 12);
    for (const sx of [-1, 1]) for (const [yy, ww, zz] of [[1.2, L * 0.8, 0], [4.5, L * 0.48, -L * 0.08], [7.3, L * 0.32, -L * 0.1]]) { const v = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.45, ww), E.brillo("#ffe0a0", 3, true)); v.position.set(sx * (yy < 2 ? L * 0.081 : yy < 6 ? L * 0.066 : L * 0.056), yy, zz); b.add(v); }
    E.add(b); W.barcos.push(b);
  }
  // 11 balsas de lanzamiento en la bahía
  W.BALSAS = [];
  const balsa = new K.Flota([[new THREE.BoxGeometry(7, 1.0, 7), M("#3a3a40"), false], [new THREE.BoxGeometry(5.5, 0.6, 5.5).translate(0, 0.8, 0), M("#6a5a4a"), false]], 11);
  const tubos = new K.Flota([[new THREE.CylinderGeometry(0.18, 0.18, 1.2, 8).translate(0, 1.6, 0), M("#1b1d21"), false]], 11 * 9);
  const roja = new K.Flota([[new THREE.SphereGeometry(0.3, 8, 6).translate(0, 2.6, 0), E.brillo("#ff3a2a", 5, true), false]], 11);
  for (let i = 0; i < 11; i++) { const th = (i / 10 - 0.5) * 2.4, x = Math.sin(th) * 44 / 0.9, z = BC + Math.cos(th) * 44 - 6; W.BALSAS.push([x, z]);
    balsa.set(i, x, 0.1, z, th); roja.set(i, x + 3, 0, z + 3, 0);
    for (let k = 0; k < 9; k++) tubos.set(i * 9 + k, x - 1.6 + (k % 3) * 1.6, 0, z - 1.6 + Math.floor(k / 3) * 1.6, 0); }
  // mirador del cerro: adoquines, baranda de fierro, faroles, bancas, jardineras y una bandera
  S.girado(MX, MZ, 0, () => {
    S.adoquines(0, 0, 16, 12, { seed: 7 });
    for (const [x, z, sd] of [[-7, 4, 1], [6.8, 4.5, 2], [-7.3, -1, 3], [7.2, -0.5, 4]]) S.arbusto(x, z, 0.9, sd);
    S.pasto(0, 9, 18, 6, { alto: 0.22, flores: true, seed: 5 });
  }, HM);
  const fierro = M("#1d1f24", null, { roughness: 0.5, metalness: 0.3 }), Zb = MZ - 5.6;
  caja(16, 0.07, 0.07, fierro, MX, HM + 1.05, Zb); caja(16, 0.05, 0.05, fierro, MX, HM + 0.55, Zb); caja(16, 0.05, 0.05, fierro, MX, HM + 0.12, Zb);
  for (let x = -8; x <= 8; x += 0.5) caja(0.03, 1.0, 0.03, fierro, MX + x, HM + 0.55, Zb);
  for (let x = -8; x <= 8; x += 2) { caja(0.07, 1.1, 0.07, fierro, MX + x, HM + 0.55, Zb); bola(0.06, fierro, MX + x, HM + 1.14, Zb, null, 8); }
  caja(16.4, 0.25, 0.5, M("#ffffff", E.PAINT.stone("#9a948a")), MX, HM - 0.1, Zb + 0.05);
  for (const sx of [-1, 1]) { // farol de fierro con globo que brilla
    const x = MX + sx * 5.5, z = MZ - 4.6; cil(0.06, 0.09, 3.6, fierro, x, HM + 1.8, z, null, 8); cil(0.18, 0.22, 0.4, fierro, x, HM + 0.2, z, null, 10);
    const gb = bola(0.22, E.brillo("#ffd08a", 6, true), x, HM + 3.85, z, null, 14); gb.castShadow = false; cil(0.02, 0.15, 0.15, fierro, x, HM + 4.13, z, null, 8);
    E.luz(x, HM + 3.6, z + 0.4, "#ffc87a", 7, 9, { siempre: true });
  }
  for (const [x, z, yaw] of [[-3.5, MZ + 2.5, 0], [3.5, MZ + 2.6, 0]]) { const b = K.mobiliario(x, z, yaw, 41); if (b) b.position.y = HM; }
  W.bandera = K.bandera(MX + 7.6, HM, MZ - 3.5, 5, 1.5);
  // pasaje con escalera que sube por detrás
  for (let i = 0; i < 12; i++) caja(4, 0.25, 0.9, M("#ffffff", E.PAINT.stone("#a59f93")), MX, HM + 0.12 + i * 0.4, MZ + 7 + i * 0.85);
  // luz de los fuegos (cambia de color y de fuerza cada cuadro)
  W.luzFw = E.luz(0, 45, -55, "#ffffff", 0, 260, { siempre: true });
  W.luzFw2 = E.luz(MX, HM + 14, MZ - 20, "#ffffff", 0, 45, { siempre: true });
}

// ---------------------------------------------------------------- oficina de la Liga Marítima (1952)
const XO = 2000;
function setOficina() {
  S.tablas(XO, 0, 8, 6, { y: 0.0, pilotes: false, seed: 12, cols: ["#7a5232", "#6e4a2c", "#86593a"] });
  const muro = M("#ffffff", E.PAINT.plaster("#e6dcc4")), zoc = M("#ffffff", E.PAINT.planks("#5a3a22"));
  caja(8, 4.2, 0.2, muro, XO, 2.1, -2.7); caja(0.2, 4.2, 6, muro, XO - 4, 2.1, 0); caja(0.2, 4.2, 6, muro, XO + 4, 2.1, 0);
  caja(8, 1.1, 0.06, zoc, XO, 0.55, -2.58);
  // ventana al puerto de día
  const vista = E.ctex("vistaPuerto52", 256, 320, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#8ec0e8"); gr.addColorStop(0.55, "#d8ecf6"); gr.addColorStop(0.56, "#3f7fae"); gr.addColorStop(1, "#2a5a86"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = "#6a8a5a"; g.beginPath(); g.moveTo(0, h * 0.5); for (let x = 0; x <= w; x += 16) g.lineTo(x, h * (0.36 + 0.06 * Math.sin(x / 30))); g.lineTo(w, h * 0.56); g.lineTo(0, h * 0.56); g.fill();
    const r = E.rng(9); for (let i = 0; i < 60; i++) { g.fillStyle = ["#f2c84b", "#e2574c", "#3d8fd6", "#f2efe6", "#55b67a"][i % 5]; g.fillRect(r() * w, h * (0.38 + r() * 0.16), 6, 5); }
    g.fillStyle = "#3a3a40"; g.fillRect(w * 0.55, h * 0.62, 70, 10); g.fillRect(w * 0.62, h * 0.57, 26, 8); g.fillStyle = "#f2f0ea"; g.fillRect(w * 0.15, h * 0.68, 40, 6);
  });
  const vw = placa(vista, 1.5, 1.9, true); vw.position.set(XO - 1.6, 2.1, -2.59); E.root.add(vw);
  const mad = M("#ffffff", E.PAINT.planks("#efe8d6"));
  for (const [ww, hh, px, py] of [[1.74, 0.12, 0, 1.0], [1.84, 0.14, 0, -1.0], [0.12, 2.0, -0.81, 0], [0.12, 2.0, 0.81, 0], [0.05, 1.9, 0, 0], [1.5, 0.05, 0, 0.3]]) caja(ww, hh, 0.12, mad, XO - 1.6 + px, 2.1 + py, -2.53);
  // letrero de la institución (inventado como placa de bronce sobre madera)
  const let1 = E.ctex("ligaMar", 512, 160, (g, w, h) => { g.fillStyle = "#4a2e1c"; g.fillRect(0, 0, w, h); g.strokeStyle = "#c9a23a"; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = "#e8c860"; g.textAlign = "center"; g.textBaseline = "middle"; fitText(g, "LIGA MARÍTIMA", 70, 460); g.fillText("LIGA MARÍTIMA", w / 2, 62); fitText(g, "VALPARAÍSO", 40, 300); g.fillText("VALPARAÍSO", w / 2, 118); }, false);
  const pl = placa(let1, 1.9, 0.6); pl.position.set(XO + 1.3, 3.35, -2.58); E.root.add(pl);
  // ancla pintada y cuadro de un velero
  const cu = placa(E.ctex("cuadroVelero", 160, 128, (g, w, h) => { g.fillStyle = "#8ab0c8"; g.fillRect(0, 0, w, h); g.fillStyle = "#2f5a7a"; g.fillRect(0, h * 0.7, w, h * 0.3); g.fillStyle = "#5a3a22"; g.fillRect(40, h * 0.62, 80, 12); g.fillStyle = "#f4ead2"; g.beginPath(); g.moveTo(80, 18); g.lineTo(80, h * 0.6); g.lineTo(120, h * 0.6); g.fill(); g.beginPath(); g.moveTo(76, 26); g.lineTo(76, h * 0.6); g.lineTo(44, h * 0.6); g.fill(); }, false), 0.9, 0.72);
  cu.position.set(XO + 3.0, 2.1, -2.58); E.root.add(cu); caja(1.0, 0.82, 0.03, M("#c99a3a"), XO + 3.0, 2.1, -2.6);
  // calendario de 1952
  W.cal = placa(E.ctex("cal52", 256, 320, (g, w, h) => { g.fillStyle = "#f6f2e6"; g.fillRect(0, 0, w, h); g.fillStyle = "#b0262a"; g.fillRect(0, 0, w, 90); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; fitText(g, "SEPTIEMBRE", 40, 230, "DejaVu Sans"); g.fillText("SEPTIEMBRE", w / 2, 46);
    g.fillStyle = "#1b1d21"; fitText(g, "1952", 92, 230, "DejaVu Sans"); g.fillText("1952", w / 2, 150);
    g.font = "20px DejaVu Sans, sans-serif"; for (let i = 0; i < 30; i++) g.fillText(String(i + 1), 26 + (i % 7) * 34, 210 + Math.floor(i / 7) * 24); }, false), 0.62, 0.78);
  W.cal.position.set(XO + 0.0, 2.25, -2.58); E.root.add(W.cal);
  // escritorio con papeles, teléfono negro, lámpara y maqueta de barco
  const es = new THREE.Group(); es.position.set(XO + 0.6, 0, -1.2); const md = M("#ffffff", E.PAINT.planks("#5a3420"));
  caja(2.0, 0.08, 0.9, md, 0, 0.82, 0, es); caja(0.5, 0.78, 0.84, md, -0.72, 0.39, 0, es); caja(0.5, 0.78, 0.84, md, 0.72, 0.39, 0, es);
  for (let i = 0; i < 3; i++) caja(0.44, 0.02, 0.02, M("#c9a23a"), -0.72, 0.2 + i * 0.25, 0.43, es);
  caja(0.5, 0.02, 0.36, M("#f4f0e6"), -0.2, 0.87, 0.1, es); caja(0.46, 0.02, 0.32, M("#efe6cc"), -0.15, 0.89, 0.05, es);
  const tel = new THREE.Group(); tel.position.set(-0.45, 0.86, -0.25); caja(0.22, 0.1, 0.18, M("#1b1d21", null, { roughness: 0.3 }), 0, 0.05, 0, tel); const aur = caja(0.26, 0.05, 0.06, M("#1b1d21", null, { roughness: 0.3 }), 0, 0.14, 0, tel); es.add(tel);
  cil(0.08, 0.1, 0.03, M("#2a6a3a"), -0.8, 0.875, -0.2, es, 12); cil(0.01, 0.01, 0.4, M("#c9a23a"), -0.8, 1.08, -0.2, es, 6);
  const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.16, 0.14, 16, 1, true), M("#2a6a3a", null, { side: THREE.DoubleSide })); pan.position.set(-0.8, 1.26, -0.2); es.add(pan);
  const amp = bola(0.04, E.brillo("#fff0c0", 4, true), -0.8, 1.22, -0.2, es, 8); amp.castShadow = false;
  // maqueta de barco
  const mq = new THREE.Group(); mq.position.set(0.78, 0.86, 0.2); caja(0.5, 0.08, 0.1, M("#6a4a32"), 0, 0.06, 0, mq); cil(0.008, 0.008, 0.35, M("#3a2a1e"), 0, 0.27, 0, mq, 6); const vl = caja(0.2, 0.22, 0.005, M("#f1e8d2"), 0.02, 0.3, 0.01, mq); es.add(mq);
  E.add(es);
  // archivador, globo terráqueo y perchero con abrigo
  caja(0.9, 1.6, 0.5, M("#ffffff", E.PAINT.planks("#6a4a2e")), XO - 3.2, 0.8, -2.2); for (let i = 0; i < 4; i++) caja(0.7, 0.03, 0.02, M("#c9a23a"), XO - 3.2, 0.3 + i * 0.38, -1.94);
  const gl = bola(0.22, M("#ffffff", E.ctex("globoT", 128, 64, (g, w, h) => { g.fillStyle = "#6aa0c8"; g.fillRect(0, 0, w, h); g.fillStyle = "#c8b07a"; for (const [x, y, r] of [[30, 20, 14], [70, 34, 18], [100, 18, 10], [40, 46, 8]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } })), XO - 3.2, 1.85, -2.2); gl.rotation.z = 0.4;
  cil(0.04, 0.12, 0.1, M("#c9a23a"), XO - 3.2, 1.65, -2.2, null, 10);
  cil(0.03, 0.03, 1.9, M("#3a2a1e"), XO + 3.4, 0.95, -1.8, null, 8); const ab = caja(0.4, 0.8, 0.15, M("#3a3a44"), XO + 3.4, 1.4, -1.72); ab.rotation.z = 0.05;
  E.luz(XO - 1.6, 2.2, -1.2, "#fff2d8", 6, 6, { siempre: true });
  E.luz(XO + 0.5, 3.0, 2.2, "#ffe2b8", 9, 8, { siempre: true });
}

// ---------------------------------------------------------------- orilla de 1952, de noche
const XC = 3000;
function setOrilla() {
  W.mar52 = E.water(900, 900, XC, 0, -420, "#1a3450");
  S.arena(XC, 4, 26, 10, { orilla: "-z", seed: 31 });
  S.rocas([[XC - 6, 0.5, 1.1], [XC - 7.4, 1.6, 0.8], [XC + 6.5, 0.2, 1.3], [XC + 8, 1.8, 0.9], [XC - 9, 3.5, 1.4]], 5, true, "#5a5650");
  // muelle viejo de tablas a la izquierda
  S.tablas(XC - 4.5, -4, 2.4, 10, { y: 0.8, pilotes: true, seed: 33 });
  // rampa de lanzamiento: caballete de madera con el cohete
  const r = new THREE.Group(); r.position.set(XC + 1.0, 0, 1.2); const md = M("#ffffff", E.PAINT.planks("#7a5a3a"));
  for (const sx of [-1, 1]) { const p = caja(0.08, 1.4, 0.08, md, sx * 0.3, 0.6, 0, r); p.rotation.z = sx * 0.2; }
  const riel = caja(0.08, 1.6, 0.08, md, 0, 1.0, -0.15, r); riel.rotation.x = -0.25; W.rampa = r; E.add(r);
  W.cohete = new THREE.Group(); caja(0.06, 0.4, 0.06, M("#c0262a"), 0, 0.2, 0, W.cohete); const pt = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 8), M("#f2c84b")); pt.position.y = 0.46; W.cohete.add(pt); caja(0.015, 0.9, 0.015, M("#c8a070"), 0, -0.3, 0, W.cohete);
  W.cohete.position.set(XC + 1.0, 1.35, 1.05); W.cohete.rotation.x = -0.25; E.add(W.cohete);
  // farol de la costanera de 1952 y cerros oscuros con pocas luces
  const fie = M("#1d1f24"); cil(0.06, 0.09, 3.4, fie, XC - 2.5, 1.7, 5.2, null, 8); const gb = bola(0.2, E.brillo("#ffd08a", 6, true), XC - 2.5, 3.6, 5.2, null, 12); gb.castShadow = false;
  E.luz(XC - 2.5, 3.4, 5.6, "#ffc87a", 7, 10, { siempre: true });
  for (const [x, z, r2, h] of [[-160, -260, 120, 60], [120, -300, 140, 70]]) S.montana(XC + x, z, r2, h, "cerro", { seed: Math.abs(x) % 9 });
  const lucesC = new K.Flota([[new THREE.SphereGeometry(0.6, 6, 4), E.brillo("#ffcf7a", 3, true), false]], 40);
  for (let i = 0; i < 40; i++) lucesC.set(i, XC - 200 + E.hash(i, 3) * 400, 2 + E.hash(i, 4) * 6, -150 - E.hash(i, 5) * 30, 0);
  W.luz52 = E.luz(XC, 30, -40, "#ffffff", 0, 120, { siempre: true });
  for (let i = 0; i < 3; i++) E.cloud(XC - 200 + i * 200, 120, -500, 120, i + 31);
}

export function build() {
  setBahia();
  setOficina();
  setOrilla();
  // el perro de Don Pancho (quiltro rubio) en el mirador, mirando a la cámara
  W.perro = AN.animal("perro", MX + 0.75, MZ - 4.0, { yaw: 0.35, y: HM, s: 0.75, seed: 5, color: 2 });
}

// ---------------------------------------------------------------- fuegos artificiales (cartas 2D brillantes)
const FWC = [[255, 80, 80], [255, 210, 80], [110, 200, 255], [150, 255, 140], [255, 140, 230], [255, 255, 240], [255, 150, 60]];
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
/** estallido: rayos que se abren, caen por gravedad y titilan (lienzo 400 × 400, centro). t 0..1 */
const dibujoFw = (g, t, col, tipo) => {
  const c = 200, e = 1 - (1 - t) ** 2.4, a = (1 - t) ** 1.1, R = 185 * e, rr = E.rng(7 + tipo);
  const nR = tipo === 2 ? 22 : 40;
  if (t < 0.25) { const gg = g.createRadialGradient(c, c, 0, c, c, 120); gg.addColorStop(0, rgba([255, 255, 255], 0.9 * (1 - t * 4))); gg.addColorStop(1, rgba(col, 0)); g.fillStyle = gg; g.fillRect(0, 0, 400, 400); }
  g.lineCap = "round";
  for (let i = 0; i < nR; i++) {
    const an = (i / nR) * Math.PI * 2 + rr() * 0.15, v = 0.75 + rr() * 0.25, d = R * v, cx = c + Math.cos(an) * d, cy = c + Math.sin(an) * d + 70 * t * t;
    const d0 = d * (tipo === 1 ? 0.15 : 0.6), x0 = c + Math.cos(an) * d0, y0 = c + Math.sin(an) * d0 + 40 * t * t;
    const gr = g.createLinearGradient(x0, y0, cx, cy); gr.addColorStop(0, rgba(col, 0)); gr.addColorStop(1, rgba(col, a)); g.strokeStyle = gr; g.lineWidth = 2 + 5 * (1 - t); g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + cx) / 2, (y0 + cy) / 2 - 8 * t, cx, cy); g.stroke();
    if (rr() < 0.85) { g.fillStyle = rgba([255, 255, 255], a); g.beginPath(); g.arc(cx, cy, 2 + 3 * (1 - t), 0, 7); g.fill(); }
    if (tipo === 2 && t > 0.45) for (let k = 0; k < 3; k++) { if (rr() < 0.5) { g.fillStyle = rgba([255, 250, 220], a * 1.3); g.fillRect(cx + (rr() - 0.5) * 30, cy + (rr() - 0.5) * 30, 3, 3); } }
  }
  if (tipo === 0 && t > 0.2) { const R2 = R * 0.45; for (let i = 0; i < 16; i++) { const an = (i / 16) * 6.283; g.fillStyle = rgba([255, 255, 255], a); g.beginPath(); g.arc(c + Math.cos(an) * R2, c + Math.sin(an) * R2 + 40 * t * t, 3, 0, 7); g.fill(); } }
};
const fwCard = (x, y, z, t, ci, tipo, w, rot) => ({ key: `fw${ci}_${tipo}_${Math.round(t * 30)}`, cw: 400, ch: 400, fx: (p, g) => dibujoFw(g, Math.round(t * 30) / 30, FWC[ci], tipo), x, y, z, w, h: w, soft: true, center: true, lit: false, rot });
/** estela del cohete que sube */
const estela = (x, y, z, h, ci) => ({ key: "est" + ci, cw: 40, ch: 300, fx: (p, g) => { const gr = g.createLinearGradient(0, 0, 0, 300); gr.addColorStop(0, "rgba(255,255,240,1)"); gr.addColorStop(0.15, rgba(FWC[ci], 0.8)); gr.addColorStop(1, rgba(FWC[ci], 0)); g.fillStyle = gr; g.beginPath(); g.moveTo(14, 0); g.lineTo(26, 0); g.lineTo(22, 300); g.lineTo(18, 300); g.fill(); }, x, y, z, w: h * 0.13, h, soft: true, center: false, lit: false });
/**
 * Programa de fuegos: devuelve las cartas de los estallidos activos y la luz que dan.
 * fuente(i) → [x, y, z] del estallido, base(i) → [x, y, z] desde donde sube; cada = cuadros entre lanzamientos.
 */
function fuegos(f, f0, cada, fuente, base, ancho, sube = 14, vida = 42, mult = 1) {
  const out = [], luz = [0, 0, 0];
  const i1 = Math.floor((f - f0) / cada);
  for (let i = Math.max(0, i1 - Math.ceil((vida + sube) / cada) - 1); i <= i1; i++) {
    for (let m = 0; m < mult; m++) {
      const id = i * 7 + m, tL = f0 + i * cada + E.hash(id, 11) * cada * 0.8, dt = f - tL; if (dt < 0) continue;
      const P = fuente(id), B = base(id), ci = Math.floor(E.hash(id, 12) * FWC.length), tipo = Math.floor(E.hash(id, 13) * 3), w = ancho * (0.7 + 0.6 * E.hash(id, 14));
      if (dt < sube) { const k = E.easeOut ? E.easeOut(dt / sube) : dt / sube, y = B[1] + (P[1] - B[1]) * k, x = B[0] + (P[0] - B[0]) * k, z = B[2] + (P[2] - B[2]) * k; out.push(estela(x, y - Math.min(8, (y - B[1]) * 0.5) * 0, z, Math.max(0.5, Math.min(ancho * 0.25, (y - B[1]) * 0.6)), ci)); continue; }
      const t = (dt - sube) / vida; if (t >= 1) continue;
      out.push(fwCard(P[0], P[1], P[2], t, ci, tipo, w, E.hash(id, 15) * 6.28));
      const k = (1 - t) ** 2; luz[0] += FWC[ci][0] / 255 * k; luz[1] += FWC[ci][1] / 255 * k; luz[2] += FWC[ci][2] / 255 * k;
    }
  }
  return { out, luz };
}
const ponLuz = (l, luz, I) => { const m = Math.max(0.001, luz[0], luz[1], luz[2]); l.color.setRGB(luz[0] / m, luz[1] / m, luz[2] / m); l.intensity = I * Math.min(1.6, m); l.userData.dim = 1; };
/** posiciones sobre la bahía */
const sobreBahia = (id) => [(E.hash(id, 1) - 0.5) * 120, 28 + E.hash(id, 2) * 40, BC - 20 - E.hash(id, 3) * 60];
const desdeBalsa = (id) => { const b = W.BALSAS[Math.floor(E.hash(id, 4) * 11)]; return [b[0], 1, b[1]]; };
const sobreBalsa = (id) => { const b = W.BALSAS[Math.floor(E.hash(id, 4) * 11)]; return [b[0] + (E.hash(id, 1) - 0.5) * 16, 30 + E.hash(id, 2) * 38, b[1] - 10 + (E.hash(id, 3) - 0.5) * 16]; };
const sobreCosta = (id) => { const [x, z] = costa(E.hash(id, 5)); return [x, 40 + E.hash(id, 2) * 40, z - 8]; };
const bajoCosta = (id) => { const [x, z] = costa(E.hash(id, 5)); return [x, 1, z - 8]; };

// ---------------------------------------------------------------- efectos 2D
const burst = (x, y, z, t, w = 1.6, col = "#fff3b0") => ({ key: "burst" + col + Math.round(t * 24), cw: 500, ch: 500, fx: (p) => fxBurst(p, t, col), x, y, z, w, h: w, center: true, lit: false });
const destello = (x, y, z, t, w = 1.2, col = [255, 236, 170]) => ({ key: "dest" + col.join("") + Math.round(t * 20), cw: 500, ch: 500, fx: (p, g) => S.fxDestello(p, g, t, col), x, y, z, w, h: w, soft: true, center: true, lit: false });
/** texto grande delante de la cámara: a `d` metros sobre la línea de mirada, `dy` más arriba; ocupa `fr` del ancho del cuadro */
const texto = (cam, d, dy, k, txt, col, fr = 0.8) => { const [px, py, pz] = cam.pos, [lx, ly, lz] = cam.look, L = Math.hypot(lx - px, ly - py, lz - pz) || 1;
  const fov = (cam.fov ?? 40) * Math.PI / 180, wv = 2 * d * Math.tan(fov / 2) * 0.5625;
  return numero(px + (lx - px) / L * d, py + (ly - py) / L * d + dy, pz + (lz - pz) / L * d, k, txt, col, wv * fr); };
/** palabra grande con contorno negro */
const numero = (x, y, z, k, txt, col = "#ffd04a", w = 0.9) => ({ key: "num" + txt + col + Math.round(k * 10), cw: 640, ch: 300, x, y, z, w: w * Math.max(0.01, k), h: w * 0.47 * Math.max(0.01, k), center: true, lit: false,
  fx: (p, g) => { fitText(g, txt, 210, 600, "DejaVu Sans"); g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = 30; g.strokeStyle = "#1b1d21"; g.strokeText(txt, 320, 160); g.fillStyle = col; g.fillText(txt, 320, 160); } });
/** cronómetro de bolsillo con aguja que corre y texto abajo */
const reloj = (x, y, z, k, a, txt, w = 0.8) => ({ key: "rel" + Math.round(k * 10) + Math.round(a * 24), cw: 400, ch: 500, x, y, z, w: w * Math.max(0.01, k), h: w * 1.25 * Math.max(0.01, k), center: true, lit: false,
  fx: (p, g) => { const c = 200, cy = 220; g.lineJoin = "round"; g.fillStyle = "#e3b64a"; g.strokeStyle = "#1b1d21"; g.lineWidth = 12; g.beginPath(); g.arc(c, 50, 26, 0, 7); g.fill(); g.stroke(); g.fillRect(c - 22, 62, 44, 30); g.strokeRect(c - 22, 62, 44, 30);
    g.beginPath(); g.arc(c, cy, 165, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#fbf8ee"; g.beginPath(); g.arc(c, cy, 140, 0, 7); g.fill();
    g.fillStyle = "rgba(255,90,70,0.45)"; g.beginPath(); g.moveTo(c, cy); g.arc(c, cy, 140, -Math.PI / 2, -Math.PI / 2 + a * Math.PI * 2 * (4 / 60) * 15); g.fill();
    g.strokeStyle = "#1b1d21"; g.lineWidth = 6; for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6; g.beginPath(); g.moveTo(c + Math.cos(an) * 118, cy + Math.sin(an) * 118); g.lineTo(c + Math.cos(an) * 135, cy + Math.sin(an) * 135); g.stroke(); }
    const an = -Math.PI / 2 + a * Math.PI * 2; g.lineWidth = 10; g.lineCap = "round"; g.beginPath(); g.moveTo(c, cy); g.lineTo(c + Math.cos(an) * 110, cy + Math.sin(an) * 110); g.stroke(); g.fillStyle = "#1b1d21"; g.beginPath(); g.arc(c, cy, 12, 0, 7); g.fill();
    fitText(g, txt, 110, 380, "DejaVu Sans"); g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 22; g.strokeStyle = "#1b1d21"; g.strokeText(txt, c, 440); g.fillStyle = "#ffd04a"; g.fillText(txt, c, 440); } });
/** globo de diálogo con un dibujo de cohete */
const globoCohete = (x, y, z, k, w = 0.9) => ({ key: "glbCoh" + Math.round(k * 10), cw: 640, ch: 420, x, y, z, w: w * Math.max(0.01, k), h: w * 0.66 * Math.max(0.01, k), center: true, lit: false,
  fx: (p, g) => { p.ell(320, 180, 290, 160, "#ffffff", 12); p.poly([[170, 290], [120, 400], [250, 320]], "#ffffff", 0); p.stroke([[170, 300], [120, 400], [255, 325]], 12);
    g.save(); g.translate(250, 250); g.rotate(-0.6); g.fillStyle = "#c0262a"; g.strokeStyle = "#1b1d21"; g.lineWidth = 8; g.fillRect(-18, -110, 36, 110); g.strokeRect(-18, -110, 36, 110); g.fillStyle = "#f2c84b"; g.beginPath(); g.moveTo(-22, -110); g.lineTo(0, -150); g.lineTo(22, -110); g.closePath(); g.fill(); g.stroke(); g.restore();
    for (let i = 0; i < 14; i++) { const an = i * 0.45; g.strokeStyle = ["#ff5050", "#ffd04a", "#6ab8ff", "#7ad06a"][i % 4]; g.lineWidth = 10; g.lineCap = "round"; g.beginPath(); g.moveTo(400 + Math.cos(an) * 30, 130 + Math.sin(an) * 30); g.lineTo(400 + Math.cos(an) * 95, 130 + Math.sin(an) * 95); g.stroke(); } } });
/** corazones sobre el perro */
const corazon = (x, y, z, t, w = 0.35) => ({ key: "cor" + Math.round(t * 12), cw: 200, ch: 200, x, y: y + t * 0.4, z, w, h: w, center: true, lit: false,
  fx: (p, g) => { const a = 1 - Math.max(0, t - 0.6) * 2.5; g.globalAlpha = Math.max(0, a); g.fillStyle = "#ff5a7a"; g.strokeStyle = "#1b1d21"; g.lineWidth = 10; g.beginPath(); g.moveTo(100, 170); g.bezierCurveTo(10, 110, 20, 30, 100, 70); g.bezierCurveTo(180, 30, 190, 110, 100, 170); g.fill(); g.stroke(); } });

// ---------------------------------------------------------------- actores
const carta = (x, y, z, outfit, seed, g, opts = {}, extra = {}) => ({ x, y, z, outfit, seed, s: 0.85, bob: g.bob ?? 0, sq: g.sq ?? 0, roll: g.roll ?? 0, sx: g.sx ?? 1, ...extra,
  opts: { mode: "stand", expr: "neutral", blink: g.blink ?? E.blinkAt(0, seed), tilt: g.tilt ?? 0, headTilt: g.headTilt ?? 0, look: g.look ?? 0, nod: g.nod ?? 0, ...opts } });
const pop = (f, a, d = 10, sh = 2.2) => (f < a ? 0 : E.back(E.prog(f, a, a + d), sh));
const posado = (f, P, outfit, seed, claves, extraG = [], opts = {}, extra = {}) => {
  const A = E.poses(f, claves), g = E.mezclaGestos(E.vivo(f, seed, 0.4), { sq: A.sq, bob: A.bob, tilt: A.opts.tilt, headTilt: A.opts.headTilt }, ...extraG);
  return carta(P[0], P[1], P[2], outfit, seed, g, { brazos: A.opts.brazos, expr: A.opts.expr, look: A.opts.look ?? g.look, ...opts }, extra);
};

// posiciones en el mirador (la bahía queda hacia -z, detrás de ellos)
const DP = [MX + 0.1, HM, MZ - 4.2];
const MA = [MX - 1.5, HM, MZ - 4.6], MB = [MX - 2.3, HM, MZ - 3.9], MC = [MX + 1.6, HM, MZ - 4.8], MD = [MX + 2.5, HM, MZ - 4.0];
const PERRO = [MX + 0.75, HM, MZ - 4.0];
// oficina
const OD = [XO + 0.05, 0, -0.3], ON = [XO + 1.0, 0, -1.95];
// orilla 1952
const CD = [XC + 0.3, 0, 1.6], C1 = [XC - 0.9, 0, 3.4], C2 = [XC - 0.35, 0, 4.0], C3 = [XC + 0.95, 0, 3.6];

function gentio(f, actors, gritan = false) {
  actors.push(posado(f, MA, HOY_A, 61, [[0, { brazos: gritan ? "celebra" : ["cae", "senala"], expr: gritan ? "laugh" : "smile", headTilt: -6 }]], [], { facing: 0.2, look: 0.6 }));
  actors.push(posado(f, MB, HOY_B, 62, [[0, { brazos: gritan ? ["boca", "arriba"] : ["boca", "cae"], expr: "shock", headTilt: 6 }]], [], { facing: 0.3, look: 0.5 }));
  actors.push(posado(f, MC, HOY_C, 63, [[0, { brazos: gritan ? "celebra" : "arriba", expr: "laugh", headTilt: -5 }]], [E.gesto(f, 40, "salto", { alto: 0.2 })], { facing: -0.2, look: -0.5 }));
  actors.push(posado(f, MD, HOY_D, 64, [[0, { brazos: ["jarra", "senala"], expr: "grin", headTilt: 4 }]], [], { facing: -0.3, look: -0.6 }));
}

// ---------------------------------------------------------------- cuadro
export function frame(f) {
  const sh = shotAt(f), id = sh.id;
  const actors = [], fx = [];
  let cam, light = NOCHE, dof = { cInf: 0 }, flash = 0, shadow = [MX, HM, MZ - 4, 6];

  W.mar.userData.flow(f, 0.0004, 0.0015); W.mar52.userData.flow(f, 0.0004, 0.0015); W.bandera.userData.flap(f);
  W.barcos.forEach((b, i) => { b.position.y = 0.15 * Math.sin(f / 30 + i); b.rotation.z = 0.01 * Math.sin(f / 26 + i); });
  W.luzFw.intensity = 0; W.luzFw2.intensity = 0; W.luz52.intensity = 0;
  if (W.perro) { W.perro.visible = id === 11 || id === 12; }
  // destello blanco en cada salto de época o lugar
  if ([106, 276, 418, 568].includes(sh.a) && f - sh.a < 5) flash = 1 - (f - sh.a) / 5;

  // ---------- mirador de hoy (planos 1, 6, 11, 12)
  if (id === 1 || id === 6 || id === 11 || id === 12) {
    light = NOCHE; shadow = [MX, HM, MZ - 4, 6];
    const show = id === 6 ? null : fuegos(f, -60, id === 12 && f > 860 ? 4 : 7, sobreBahia, (i) => desdeBalsa(i), 34, 16, 44, id === 12 && f > 860 ? 2 : 1);
    if (show) { fx.push(...show.out); ponLuz(W.luzFw, show.luz, 9); ponLuz(W.luzFw2, show.luz, 3.5); }
    let kd, gd = [], extra = {};
    if (id === 1) { kd = [[0, { brazos: ["cae", "senala"], expr: "grin", headTilt: -6 }], [19, { brazos: ["boca", "arriba"], expr: "shock", headTilt: 6 }], [62, { brazos: ["senala", "cae"], expr: "laugh", headTilt: -5 }]]; gd = [E.gesto(f, 17, "sorpresa")]; }
    if (id === 6) { kd = [[418, { brazos: ["cae", "arriba"], expr: "grin", headTilt: -6 }], [440, { brazos: ["cae", "senala"], expr: "smile", headTilt: 7 }]]; gd = [E.gesto(f, 438, "asiente")]; }
    if (id === 11) { kd = [[738, { brazos: ["cae", "explica"], expr: "smile", headTilt: -5 }], [764, { brazos: ["boca", "cae"], expr: "whistle", headTilt: 6 }], [795, { brazos: ["cae", "senala"], expr: "smile_closed", headTilt: -7 }]]; gd = [E.gesto(f, 795, "asiente")]; }
    if (id === 12) { kd = [[817, { brazos: ["cae", "explica"], expr: "grin", headTilt: -5 }], [832, { brazos: ["cae", "arriba"], expr: "nervous", headTilt: 7 }], [863, { brazos: "encoge", expr: "laugh", headTilt: -6 }], [905, { brazos: "celebra", expr: "laugh", headTilt: 5 }]]; gd = [E.gesto(f, 863, "risa", { dur: 24 }), E.gesto(f, 920, "salto", { alto: 0.2 })]; }
    actors.push(posado(f, DP, E.DON_PANCHO, 4, kd, gd, { facing: 0.05, look: 0.1 }));
    if (id !== 6) gentio(f, actors, id === 12);
    if (id === 1) {
      cam = E.camFromKeys([{ f: 0, pos: [MX + 0.5, HM + 1.7, MZ - 0.9], look: [MX + 0.05, HM + 2.3, MZ - 8], fov: 40 }, { f: 44, pos: [MX + 0.3, HM + 1.75, MZ - 0.4], look: [MX, HM + 2.4, MZ - 8], fov: 40 },
        { f: 106, pos: [MX - 1.2, HM + 2.8, MZ + 3.6], look: [MX - 2, HM + 9, MZ - 40], fov: 44, ease: "out" }], f, {});
      fx.push(numero(MX + 0.1, HM + 2.75, MZ - 4.6, f < 48 ? pop(f, 19, 9) : Math.max(0, 1 - (f - 48) / 6), "1.000.000", "#ffd04a", 1.15));
      dof = f < 50 ? { at: [DP[0], HM + 1.3, DP[2]], cInf: 6 } : { cInf: 0 };
    } else if (id === 6) {
      cam = E.camFromKeys([{ f: 418, pos: [MX + 0.9, HM + 1.6, MZ - 0.6], look: [MX + 0.1, HM + 1.6, MZ - 4.2], fov: 40 }, { f: 462, pos: [MX + 0.3, HM + 1.6, MZ - 1.3], look: [MX + 0.05, HM + 1.55, MZ - 4.2], fov: 40 }], f, {});
      fx.push(numero(MX + 0.05, HM + 2.25, MZ - 4.5, pop(f, 446, 9), "¡TRUCO!", "#7ad0ff", 0.7));
      dof = { at: [DP[0], HM + 1.3, DP[2]], cInf: 9 };
    } else if (id === 11) {
      W.perro.userData.anim(f, { modo: "quieto" }); W.perro.position.set(PERRO[0], HM, PERRO[2]);
      cam = E.camFromKeys([{ f: 738, pos: [MX + 1.4, HM + 1.15, MZ - 0.6], look: [MX + 0.5, HM + 0.85, MZ - 4.4], fov: 40 }, { f: 817, pos: [MX + 0.9, HM + 1.05, MZ - 1.2], look: [MX + 0.5, HM + 0.8, MZ - 4.4], fov: 40 }], f, {});
      fx.push(numero(MX + 0.4, HM + 2.1, MZ - 4.9, f < 766 ? pop(f, 742, 9) : 0, "VIÑA DEL MAR", "#ffffff", 1.0));
      fx.push(numero(MX + 0.4, HM + 2.1, MZ - 4.9, pop(f, 766, 9), "BAJO RUIDO", "#7ad06a", 0.9));
      if (f >= 797) fx.push(corazon(PERRO[0] + 0.1, HM + 0.9, PERRO[2] + 0.1, ((f - 797) % 20) / 20));
      dof = { at: [MX + 0.5, HM + 0.9, MZ - 4], cInf: 8 };
    } else {
      W.perro.userData.anim(f, { modo: "quieto" }); W.perro.position.set(PERRO[0], HM, PERRO[2]);
      cam = E.camFromKeys([{ f: 817, pos: [MX + 0.2, HM + 1.65, MZ - 1.0], look: [MX + 0.05, HM + 1.7, MZ - 6], fov: 40 }, { f: 860, pos: [MX + 0.1, HM + 1.7, MZ - 0.7], look: [MX, HM + 2.0, MZ - 8], fov: 40 },
        { f: 920, pos: [MX - 0.6, HM + 2.4, MZ + 2.6], look: [MX - 1, HM + 8, MZ - 40], fov: 44 }, { f: 938, pos: [MX - 0.7, HM + 2.5, MZ + 2.9], look: [MX - 1, HM + 8.5, MZ - 40], fov: 44, roll: -0.03 }], f, { kicks: [{ f: 925, amp: 1.2 }] });
      if (f < 863) fx.push(reloj(MX + 0.05, HM + 2.55, MZ - 4.6, pop(f, 830, 9), E.prog(f, 832, 860), "4 MIN", 0.6));
      if (f >= 922) fx.push(fwCard(MX - 2, HM + 30, MZ - 75, (f - 922) / 16, 1, 0, 70, 0.3));
      dof = f < 862 ? { at: [DP[0], HM + 1.3, DP[2]], cInf: 6 } : { cInf: 0 };
    }
  }

  // ---------- oficina de 1952 (planos 2 y 3)
  if (id === 2 || id === 3) {
    light = OFI; shadow = [XO, 0, -1, 4];
    if (id === 2) {
      actors.push(posado(f, ON, NAV, 72, [[106, { brazos: ["cae", "jarra"], expr: "stern", headTilt: 4 }]], [], { facing: 0.2, look: 0.3 }));
      cam = E.camFromKeys([{ f: 106, pos: [XO - 0.4, 1.9, 1.6], look: [XO + 0.2, 1.9, -2.5], fov: 42 }, { f: 174, pos: [XO - 0.05, 2.1, -0.6], look: [XO + 0.0, 2.2, -2.6], fov: 40 }], f, {});
      fx.push(numero(XO + 0.0, 2.8, -2.3, pop(f, 125, 9), "1952", "#ffd04a", 0.6));
      if (f >= 125 && f < 145) fx.push(destello(XO, 2.25, -2.4, (f - 125) / 20, 1.0));
      dof = { at: [XO, 2.2, -2.5], cInf: 5 };
    } else {
      const kd = [[174, { brazos: ["cae", "explica"], expr: "smile", headTilt: -5 }], [205, { brazos: ["senala", "cae"], expr: "grin", headTilt: 6 }], [246, { brazos: "arriba", expr: "laugh", headTilt: -6 }]];
      actors.push(posado(f, OD, DOC, 71, kd, [E.gesto(f, 245, "salto", { alto: 0.18 })], { facing: 0.45, look: 0.6 }));
      actors.push(posado(f, ON, NAV, 72, [[174, { brazos: ["cae", "menton"], expr: "neutral", headTilt: 4 }], [248, { brazos: ["boca", "cae"], expr: "shock", headTilt: -6 }]], [E.gesto(f, 247, "sorpresa")], { facing: -0.45, look: -0.6 }));
      cam = E.camFromKeys([{ f: 174, pos: [XO - 0.3, 1.7, 3.0], look: [XO + 0.5, 1.45, -1.0], fov: 40 }, { f: 276, pos: [XO + 0.6, 1.65, 2.4], look: [XO + 0.55, 1.45, -1.1], fov: 40 }], f, {});
      fx.push(numero(XO + 0.5, 2.45, -1.4, f < 240 ? pop(f, 186, 9) : 0, "UN DOCTOR", "#ffffff", 0.8));
      if (f >= 240) fx.push(globoCohete(XO + 0.4, 2.1, -0.2, pop(f, 248, 10), 0.75));
      if (f >= 229 && f < 249) fx.push(destello(XO + 1.3, 3.35, -2.45, (f - 229) / 20, 1.4));
      dof = { at: [XO + 0.4, 1.35, -1.1], cInf: 5 };
    }
  }

  // ---------- orilla de 1952 (planos 4 y 5)
  if (id === 4 || id === 5) {
    light = N52; shadow = [XC, 0, 2, 5];
    const tC = f - 298; // el cohete despega en "fuegos"
    if (id === 4) {
      W.cohete.visible = tC < 0;
      const kd = [[276, { brazos: ["cae", "explica"], expr: "grin", headTilt: -5 }], [298, { brazos: ["boca", "cae"], expr: "shock", headTilt: 6 }], [322, { brazos: "celebra", expr: "laugh", headTilt: -6 }]];
      actors.push(posado(f, CD, DOC, 71, kd, [E.gesto(f, 296, "sorpresa"), E.gesto(f, 320, "salto", { alto: 0.2 })], { facing: 0.2, look: 0.4 }));
      cam = E.camFromKeys([{ f: 276, pos: [XC + 2.6, 1.3, 5.6], look: [XC + 0.6, 1.4, 0.8], fov: 40 }, { f: 310, pos: [XC + 2.2, 1.0, 6.2], look: [XC + 0.4, 3.0, 0], fov: 44 }, { f: 350, pos: [XC + 2.0, 0.9, 6.8], look: [XC - 1, 9, -30], fov: 46, ease: "out" }], f, {});
      if (tC >= 0 && tC < 24) { const k = tC / 24, y = 1.4 + 18 * k * k; fx.push(estela(XC + 1.0 - 2 * k, y, 1.05 - 30 * k, Math.max(0.6, Math.min(5, y * 0.4)), 1)); if (tC < 8) fx.push(destello(XC + 1.0, 1.4, 1.1, tC / 8, 1.2, [255, 200, 120])); }
      if (tC >= 24) { const t = (tC - 24) / 40; if (t < 1) { fx.push(fwCard(XC - 1, 19, -29, t, 1, 0, 26, 0.4)); W.luz52.color.set("#ffd27a"); W.luz52.intensity = 7 * (1 - t) ** 2; W.luz52.userData.dim = 1; } }
      fx.push(numero(XC - 0.6, 7.5, -12, pop(f, 330, 9), "DESDE LA COSTA", "#ffffff", 4.5));
      dof = f < 300 ? { at: [CD[0], 1.3, CD[2]], cInf: 6 } : { cInf: 0 };
    } else {
      W.cohete.visible = false;
      const sh5 = fuegos(f, 330, 13, (i) => [XC - 18 + E.hash(i, 1) * 36, 22 + E.hash(i, 2) * 14, -30 - E.hash(i, 3) * 12], (i) => [XC + 1, 1, 1], 22, 16, 40);
      fx.push(...sh5.out); ponLuz(W.luz52, sh5.luz, 6);
      for (const [P, o, sd, kk] of [[C1, P52A, 81, "boca"], [C2, P52B, 82, "arriba"], [C3, P52C, 83, "celebra"]])
        actors.push(posado(f, P, o, sd, [[350, { brazos: kk === "boca" ? ["boca", "cae"] : kk, expr: "laugh", headTilt: sd % 2 ? -6 : 6 }]], [E.gesto(f, 360 + sd % 5 * 4, "salto", { alto: 0.12 })], { facing: 0, look: 0 }));
      actors.push(posado(f, [CD[0] + 0.25, 0, CD[2] + 1.3], DOC, 71, [[350, { brazos: ["cae", "senala"], expr: "grin", headTilt: -6 }], [392, { brazos: ["menton", "cae"], expr: "nervous", headTilt: 6 }]], [E.gesto(f, 390, "sorpresa")], { facing: -0.2, look: -0.3 }));
      cam = E.camFromKeys([{ f: 350, pos: [XC - 0.2, 1.5, 8.6], look: [XC + 0.0, 3.2, 0], fov: 44 }, { f: 418, pos: [XC + 0.2, 1.45, 7.4], look: [XC + 0.2, 2.6, 0], fov: 42 }], f, { kicks: [{ f: 392, amp: 0.6 }] });
      fx.push(reloj(XC + 0.3, 3.6, 2.3, pop(f, 390, 9), E.prog(f, 392, 418), "4 MIN", 0.95));
      dof = { cInf: 0 };
    }
  } else W.cohete.visible = true;

  // ---------- la bahía desde el aire (planos 7, 8, 9, 10)
  if (id >= 7 && id <= 10) {
    light = NOCHE; shadow = [0, 0, BC, 60];
    let show;
    if (id === 7) {
      show = fuegos(f, 440, 9, sobreBahia, desdeBalsa, 30, 16, 44);
      cam = E.camFromKeys([{ f: 462, pos: [0, 70, -200], look: [0, 30, 60], fov: 46 }, { f: 520, pos: [-30, 58, -150], look: [0, 22, 70], fov: 46 },
        { f: 568, pos: [0, 42, 10], look: [0, 26, -120], fov: 48, via: [[-50, 55, -60]] }], f, {});
      fx.push(numero(0, 95, 140, f < 540 ? pop(f, 486, 10) : Math.max(0, 1 - (f - 540) / 6), "ANFITEATRO", "#ffd04a", 70));
      fx.push(texto(cam, 60, 8, pop(f, 545, 10), "ESCENARIO", "#7ad0ff"));
    } else if (id === 8) {
      show = fuegos(f, 540, 3, sobreCosta, bajoCosta, 60, 14, 44);
      cam = E.camFromKeys([{ f: 568, pos: [-60, 160, -460], look: [60, 0, 40], fov: 46 }, { f: 658, pos: [40, 130, -420], look: [100, 10, -20], fov: 46 }], f, {});
      fx.push(texto(cam, 120, 30, f < 616 ? pop(f, 594, 9) : 0, "2009", "#ffffff", 0.3));
      fx.push(texto(cam, 120, 30, pop(f, 617, 9), "25 KM DE COSTA", "#ffd04a"));
    } else if (id === 9) {
      show = fuegos(f, 600, 2, sobreBalsa, desdeBalsa, 36, 12, 40, 2);
      cam = E.camFromKeys([{ f: 658, pos: [10, 40, 0], look: [0, 50, -70], fov: 50 }, { f: 697, pos: [5, 44, -18], look: [0, 50, -80], fov: 52, roll: 0.06 }], f, { kicks: [{ f: 661, amp: 1.2 }, { f: 676, amp: 0.8 }] });
      fx.push(numero(0, 50, -40, pop(f, 659, 8), "29.000", "#ffd04a", 26));
      fx.push(numero(0, 44, -40, pop(f, 664, 8), "EXPLOSIONES", "#ffffff", 22));
    } else {
      show = fuegos(f, 640, 4, sobreBalsa, desdeBalsa, 34, 14, 44);
      cam = E.camFromKeys([{ f: 697, pos: [-70, 9, -40], look: [0, 4, -50], fov: 44 }, { f: 738, pos: [-55, 7, -20], look: [10, 6, -60], fov: 44 }], f, {});
      fx.push(texto(cam, 25, 4, pop(f, 701, 9), "11 BALSAS", "#ffd04a"));
      const fb = Math.max(0, f - 697), t = (fb % 12) / 12; for (let i = 0; i < 11; i += 2) { const b = W.BALSAS[(i + Math.floor(fb / 12)) % 11]; fx.push(destello(b[0], 3, b[1], t, 6, [255, 210, 140])); }
    }
    fx.push(...show.out); ponLuz(W.luzFw, show.luz, 12); ponLuz(W.luzFw2, show.luz, 2);
    dof = { cInf: 0 };
  }

  if (!cam) cam = { pos: [0, 2, 6], look: [0, 1.5, 0], fov: 40, roll: 0 };
  return { cam, light, actors, fx, dof, flash, shadow };
}
