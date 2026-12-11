// v2: re-render (los tramos 0 y 2 pasaron los 60 min del job; ahora el límite es 120)
// El cabo de Putre (25 de abril de 1977, Pampa Lluscuma, altiplano de Arica): según contaron los siete conscriptos de su
// patrulla, una luz violeta bajó del cerro, el cabo caminó hacia ella y desapareció; volvió quince minutos después con barba
// de varios días y su reloj marcaba cinco días más. Años después dijo que fue una broma, y después volvió a decir que no.
// (No se nombra al cabo: relato "según contaron".)
// 14 planos sincronizados con la voz de Rodrigo (words.json, 36,18 s). Look suave, cartas "rick", Don Pancho abre y cierra
// (bucle: al final Don Pancho también desaparece en la luz violeta, como el cabo del primer cuadro).
// Sets: campamento en la pampa del altiplano de noche (x = 0), pueblo de Putre al anochecer (x = 300),
// reloj en primer plano (x = -200) y sala de entrevista años después, de día (x = 600).
import * as E from "/motor/web/engine.js";
import * as K from "/motor/web/kit3d.js";
import * as S from "/motor/web/suelos.js";
import { fxPuff, fxBurst } from "/motor/web/toonbase.js";
const { THREE } = E;

export const LOOK = "suave";
export const EXPO = 1.4;
export const TOTAL = 1085; // 36,18 s de voz
const s = (f) => +(f / 30).toFixed(3);
export const CUES = [
  { t: 0.0, k: "rumble", d: 2.4, g: 0.35 }, { t: s(26), k: "whoosh" }, { t: s(40), k: "ting", g: 0.6 }, { t: s(76), k: "pop" },
  { t: s(94), k: "pop" }, { t: s(104), k: "thunk", g: 0.6 }, { t: s(130), k: "whoosh" }, { t: s(153), k: "thunk", g: 0.5 },
  { t: s(209), k: "whoosh", g: 0.5 }, { t: s(258), k: "whoosh" }, { t: s(269), k: "pop" }, { t: s(280), k: "pop", g: 0.5 },
  { t: s(285), k: "pop", g: 0.5 }, { t: s(290), k: "pop", g: 0.5 }, { t: s(313), k: "thunk", g: 0.5 }, { t: s(345), k: "whoosh" },
  { t: s(388), k: "rumble", d: 2.2, g: 0.45 }, { t: s(402), k: "ting" }, { t: s(425), k: "whoosh" }, { t: s(437), k: "scrape", g: 0.35 },
  { t: s(452), k: "scrape", g: 0.35 }, { t: s(472), k: "sting", g: 0.7 }, { t: s(490), k: "whoosh" }, { t: s(521), k: "creak", g: 0.4 },
  { t: s(556), k: "whoosh" }, { t: s(566), k: "ting", g: 0.5 }, { t: s(590), k: "thunk" }, { t: s(592), k: "whoosh" },
  { t: s(604), k: "scrape", g: 0.35 }, { t: s(643), k: "pop" }, { t: s(672), k: "whoosh" }, { t: s(695), k: "ting", g: 0.6 },
  { t: s(706), k: "ting", g: 0.6 }, { t: s(713), k: "thunk", g: 0.6 }, { t: s(737), k: "whoosh" }, { t: s(771), k: "rumble", d: 2.6, g: 0.45 },
  { t: s(835), k: "crash", g: 0.5 }, { t: s(866), k: "whoosh" }, { t: s(916), k: "pop" }, { t: s(940), k: "whoosh" },
  { t: s(958), k: "thunk", g: 0.6 }, { t: s(972), k: "whoosh" }, { t: s(1000), k: "sting" }, { t: s(1064), k: "whoosh" }, { t: s(1066), k: "ting" },
];
export const MUSIC = { bpm: 92, stop: s(1000), drone: true };

// ---------------------------------------------------------------- planos
const SH = [
  { id: 1, a: 0, b: 76 }, { id: 2, a: 76, b: 130 }, { id: 3, a: 130, b: 258 }, { id: 4, a: 258, b: 345 },
  { id: 5, a: 345, b: 425 }, { id: 6, a: 425, b: 490 }, { id: 7, a: 490, b: 556 }, { id: 8, a: 556, b: 592 },
  { id: 9, a: 592, b: 672 }, { id: 10, a: 672, b: 737 }, { id: 11, a: 737, b: 866 }, { id: 12, a: 866, b: 940 },
  { id: 13, a: 940, b: 972 }, { id: 14, a: 972, b: 1085 },
];
const shotAt = (f) => { const fi = Math.max(0, Math.round(f)); return SH.find((q) => fi >= q.a && fi < q.b) || SH[SH.length - 1]; };

// ---------------------------------------------------------------- vestuario
const PANCHO = E.DON_PANCHO;
// soldados del Ejército en 1977: casco de acero con red, uniforme de campaña de camuflaje, bolsillos de pecho, cinturón de lona
// con cartucheras, botas negras y fusil. El cabo lleva dos galones amarillos.
const SOLD = { jacket: "#6f7a48", pattern: "camo", patCol: "#5a6638", sleeves: true, hat: "casco", cap: "#4f5a34", bolsillos: true, cinturon: "#8a8462", shoes: "#141210", buttons: "#3a3a2a" };
const CABO = { ...SOLD, galon: 2, moustache: "#2a1d16" };
const CABO_B = { ...CABO, beard: "#2a1d16" }; // volvió con barba de cinco días
const CONSC = [0, 1, 2, 3, 4, 5, 6].map((i) => ({ ...SOLD, rifle: i % 2 === 0, cap: ["#4f5a34", "#56603a", "#4a5430"][i % 3] }));
// años después: civil, pelo cano, chaleco de lana con rombos
const VIEJO = { jacket: "#8a5a3a", pattern: "cuadros", patCol: "#6a4228", sleeves: true, hat: "hair", hair: "#d8d2c8", hairStyle: "lado", moustache: "#d8d2c8", shoes: "#2a1d16", build: "stout" };

const W = {};
const M = (c, map, o) => K.mate(c, map, o);
const caja = (w, h, d, mat, x, y, z, parent) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); (parent || E.root).add(m); m.castShadow = m.receiveShadow = true; return m; };
const fitText = (g, t, px, maxW, font = "DejaVu Sans") => { let fs = px; g.font = `bold ${fs}px ${font}, sans-serif`; while (g.measureText(t).width > maxW && fs > 8) { fs -= 2; g.font = `bold ${fs}px ${font}, sans-serif`; } return fs; };
const aditivo = (col, op = 0.5) => { const m = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }); return m; };

// ---------------------------------------------------------------- terreno del altiplano (campamento en x = 0)
const hCamp = (x, z) => {
  const base = 0.35 * S.util.vn(x / 14, z / 14, 3) - 0.18;
  const llano = E.smooth((Math.hypot(x, z - 2) - 16) / 10); // plano alrededor del campamento
  const cerro = 16 * Math.exp(-(((x + 4) / 50) ** 2) - (((z + 115) / 30) ** 2)); // el cerro de donde bajó la luz
  const lomas = 9 * E.smooth((-z - 40) / 60) * (0.5 + 0.5 * Math.sin(x / 23 + 1.3));
  return llano * (base + cerro + lomas + 1.2 * S.util.vn(x / 7, z / 7, 5)) + (1 - llano) * base * 0.3;
};
const hPutre = (x, z) => { const dx = x - 300; return 0.4 * S.util.vn(dx / 10, z / 10, 9) + 14 * E.smooth((-z - 30) / 50) + 6 * E.smooth((z - 40) / 60) * (0.5 + 0.5 * Math.sin(dx / 17)); };

/** carpa militar de dos aguas (lona verde con costuras, vientos y estacas) */
function carpa(x, z, yaw, seed) {
  const gr = new THREE.Group(); gr.position.set(x, hCamp(x, z), z); gr.rotation.y = yaw;
  const t = E.ctex("lona", 256, 256, (g, w, h) => { g.fillStyle = "#5d6640"; g.fillRect(0, 0, w, h); const r = E.rng(5);
    for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "30,34,18" : "120,130,90"},0.18)`; g.fillRect(r() * w, r() * h, 4, 2); }
    g.strokeStyle = "rgba(30,30,20,0.55)"; g.lineWidth = 3; for (let y = 32; y < h; y += 64) { g.setLineDash([8, 6]); g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } });
  const lona = M("#ffffff", t, { side: THREE.DoubleSide });
  const L = 3.2, Hh = 1.5, Wd = 2.4;
  for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(L, Math.hypot(Wd / 2, Hh)), lona); p.position.set(0, Hh / 2, sx * Wd / 4); p.rotation.x = sx * (Math.PI / 2 - Math.atan2(Hh, Wd / 2)); p.rotation.order = "YXZ"; gr.add(p); }
  const tri = new THREE.Shape(); tri.moveTo(-Wd / 2, 0); tri.lineTo(Wd / 2, 0); tri.lineTo(0, Hh); tri.lineTo(-Wd / 2, 0);
  for (const sx of [-1, 1]) { const m = new THREE.Mesh(new THREE.ShapeGeometry(tri), sx > 0 ? lona : M("#2a2c1e", null, { side: THREE.DoubleSide })); m.rotation.y = Math.PI / 2; m.position.x = sx * L / 2; gr.add(m); }
  const palo = M("#5a4a32"); for (const sx of [-1, 1]) caja(0.05, Hh + 0.2, 0.05, palo, sx * (L / 2 + 0.02), (Hh + 0.2) / 2, 0, gr);
  const cuerda = []; for (const sx of [-1, 1]) for (const sz of [-1, 1]) cuerda.push(sx * L / 2, Hh * 0.6, sz * 0.4, sx * (L / 2 + 0.9), 0.02, sz * 1.5);
  const gl = new THREE.BufferGeometry(); gl.setAttribute("position", new THREE.Float32BufferAttribute(cuerda, 3)); gr.add(new THREE.LineSegments(gl, new THREE.LineBasicMaterial({ color: "#d8d0b0" })));
  return E.add(gr);
}
/** fusiles en pabellón (tres apoyados en punta) */
function pabellon(x, z) {
  const gr = new THREE.Group(); gr.position.set(x, hCamp(x, z), z);
  const mad = M("#6a4426"), met = M("#3a3e44", null, { metalness: 0.5, roughness: 0.4 });
  for (let i = 0; i < 3; i++) { const a = i * 2.09, f = new THREE.Group(); f.rotation.set(0, a, 0.32);
    const cu = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.6, 0.12), mad); cu.position.y = 0.3; f.add(cu);
    const ca = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.75, 6), met); ca.position.y = 0.95; f.add(ca);
    const pu = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 0.07), met); pu.position.set(0, 0.62, 0.05); f.add(pu);
    f.position.set(Math.sin(a) * 0.38, 0, Math.cos(a) * 0.38); gr.add(f); }
  return E.add(gr);
}
/** camión militar de los 70 (cabina, capó, carrocería con toldo, ruedas) */
function camion(x, z, yaw) {
  const gr = new THREE.Group(); gr.position.set(x, hCamp(x, z), z); gr.rotation.y = yaw;
  const ver = M("#56603a", null, { roughness: 0.8 }), neg = M("#1a1a18"), lonaM = M("#6a7048");
  caja(1.9, 1.1, 1.6, ver, 2.1, 1.35, 0, gr); caja(1.2, 0.8, 1.5, ver, 3.4, 1.15, 0, gr); caja(4.0, 0.25, 2.1, ver, -0.6, 0.95, 0, gr);
  const toldo = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 3.9, 16, 1, false, 0, Math.PI), lonaM); toldo.rotation.set(0, 0, Math.PI / 2); toldo.rotation.order = "ZYX"; toldo.rotation.y = Math.PI / 2; toldo.position.set(-0.6, 1.5, 0); gr.add(toldo);
  caja(3.9, 0.55, 2.1, lonaM, -0.6, 1.35, 0, gr);
  const vid = M("#22303a", null, { roughness: 0.2, metalness: 0.3 }); caja(0.05, 0.45, 1.3, vid, 3.06, 1.6, 0, gr);
  for (const [px, pz] of [[2.6, 1.05], [2.6, -1.05], [-1.2, 1.05], [-1.2, -1.05], [0.2, 1.05], [0.2, -1.05]]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.35, 16), neg); r.rotation.x = Math.PI / 2; r.position.set(px, 0.48, pz); gr.add(r);
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.37, 10), M("#4a5032")); l.rotation.x = Math.PI / 2; l.position.set(px, 0.48, pz); gr.add(l); }
  const faro = E.brillo("#ffe8b0", 2, false, "#c8c0a0"); for (const pz of [-0.5, 0.5]) { const fa = new THREE.Mesh(new THREE.CircleGeometry(0.12, 12), faro); fa.rotation.y = Math.PI / 2; fa.position.set(4.01, 1.1, pz); gr.add(fa); }
  const estrella = new THREE.Mesh(new THREE.CircleGeometry(0.18, 5), M("#f2efe6")); estrella.position.set(2.1, 1.4, 0.81); estrella.userData.nd = "hide"; gr.add(estrella);
  return E.add(gr);
}
/** la luz violeta: cuerpo ovalado luminoso con dos puntos rojos en los extremos, halo y luz que tiñe el suelo */
function ovni() {
  const gr = new THREE.Group();
  const core = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 16), E.brillo("#d9a8ff", 7, true)); core.scale.set(1.5, 0.5, 1.5); gr.add(core);
  const halo1 = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14), aditivo("#9a4dff", 0.32)); halo1.scale.set(2.1, 1.0, 2.1); halo1.userData.nd = "hide"; gr.add(halo1);
  const halo2 = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14), aditivo("#7a2aff", 0.14)); halo2.scale.set(3.2, 1.8, 3.2); halo2.userData.nd = "hide"; gr.add(halo2);
  for (const sx of [-1, 1]) { const r = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), E.brillo("#ff2a3a", 8, true)); r.position.set(sx * 1.45, 0, 0); gr.add(r); }
  for (const c of gr.children) { c.castShadow = false; c.receiveShadow = false; }
  E.root.add(gr);
  gr.userData.luz = E.luz(0, 0, 0, "#b070ff", 90, 40, { siempre: true });
  gr.userData.halo = [halo1, halo2];
  return gr;
}
/** cono de luz (haz del ovni o de una linterna): punta en el origen, se abre hacia -y */
function haz(col, len, r, op) { const g = new THREE.ConeGeometry(r, len, 24, 1, true); g.translate(0, -len / 2, 0); const m = new THREE.Mesh(g, aditivo(col, op)); m.userData.nd = "hide"; m.castShadow = false; m.frustumCulled = false; E.root.add(m); return m; }
/** llama de altiplano (lana, cuello largo, orejas en punta, pompones de colores) */
function llama(x, z, yaw, seed, y) {
  const gr = new THREE.Group(); gr.position.set(x, y, z); gr.rotation.y = yaw;
  const lana = M(["#efe6d6", "#8a5a3a", "#d8c8a8", "#4a3424"][seed % 4], E.PAINT.leaves ? null : null, { roughness: 1 });
  const cu = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 10), lana); cu.scale.set(1.5, 0.9, 0.9); cu.position.y = 1.0; gr.add(cu);
  const cue = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, 0.9, 10), lana); cue.position.set(0.55, 1.55, 0); cue.rotation.z = -0.2; gr.add(cue);
  const ca = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), lana); ca.scale.set(1.5, 1, 1); ca.position.set(0.72, 2.0, 0); gr.add(ca);
  for (const sz of [-1, 1]) { const o = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.22, 6), lana); o.position.set(0.66, 2.2, sz * 0.08); gr.add(o);
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), M(["#e2453c", "#f4d03f", "#3d8fd6"][(seed + sz + 2) % 3])); pom.position.set(0.66, 2.33, sz * 0.08); gr.add(pom); }
  for (const [px, pz] of [[0.45, 0.2], [0.45, -0.2], [-0.45, 0.2], [-0.45, -0.2]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.75, 6), lana); p.position.set(px, 0.38, pz); gr.add(p); }
  return E.add(gr);
}
/** letrero de madera (texto en la cara +z) */
function letrero(x, y, z, lines, yaw = 0, w = 2.2, h = 1.4, key = "l") {
  const gr = new THREE.Group(); gr.position.set(x, y, z); gr.rotation.y = yaw;
  const tex = E.ctex("letr" + key, 768, 490, (g, cw, ch) => {
    g.fillStyle = "#c99a5e"; g.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? "#c29256" : "#cfa266"; g.fillRect(0, i * ch / 4, cw, ch / 4 - 4); g.fillStyle = "#8a5f32"; g.fillRect(0, (i + 1) * ch / 4 - 4, cw, 4); }
    g.strokeStyle = "#5a3a1e"; g.lineWidth = 22; g.strokeRect(11, 11, cw - 22, ch - 22);
    g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#2f1d10";
    const tot = lines.reduce((a, l) => a + l[1] * 1.08, 0); let yy = ch / 2 - tot / 2;
    for (const [t, px] of lines) { fitText(g, t, px, cw - 90); g.fillText(t, cw / 2, yy + px * 0.54); yy += px * 1.08; }
  }, false);
  const mad = M("#ffffff", E.PAINT.planks("#9a6a3a"));
  for (const px of [-w / 2 + 0.2, w / 2 - 0.2]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, h + 1.2, 7), M("#6b4a2a")); p.position.set(px, (h + 1.2) / 2, -0.12); gr.add(p); }
  const board = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.1), [mad, mad, mad, mad, M("#ffffff", tex), mad]); board.position.y = 1.2 + h / 2 - 0.2; gr.add(board);
  return E.add(gr);
}
/** pantalla del reloj digital (texto que cambia): devuelve la textura para una lectura dada */
const LCD = (hora, fecha, k = 0) => E.ctex("lcd" + hora + fecha + k, 512, 300, (g, w, h) => {
  g.fillStyle = "#a9b89a"; g.fillRect(0, 0, w, h);
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, "rgba(255,255,255,0.25)"); gr.addColorStop(1, "rgba(0,0,0,0.12)"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = "rgba(30,40,30,0.12)"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 150px DejaVu Sans Mono, monospace"; g.fillText("88:88", w / 2, h * 0.42);
  g.fillStyle = "#1c241c"; g.fillText(hora, w / 2, h * 0.42);
  g.font = "bold 70px DejaVu Sans Mono, monospace"; g.fillStyle = k ? "#8a1a1a" : "#1c241c"; g.fillText(fecha, w / 2, h * 0.82);
}, false);

// ---------------------------------------------------------------- sets
const XP = 300, XR = -200, XE = 600;
function setCamp() {
  // terreno: tierra del altiplano con manchas de ichu (paja brava), pintado por vértice
  const tp = S.util.T.pastoD("#b49a5e");
  const ter = E.terrain(520, 260, hCamp, S.util.std({ map: tp.map, bumpMap: tp.bump, bumpScale: 0.6, vertexColors: true }), 2.2, 0, -60);
  { const p = ter.geometry.attributes.position, c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = S.util.vn(x / 18, z / 18, 4), m = S.util.vn(x / 6, z / 6, 6);
      let col = [0.92 + 0.2 * n, 0.8 + 0.16 * n, 0.6 + 0.1 * m]; if (m < 0.35) col = col.map((q) => q * 0.8); if (y > 12) col = col.map((q, j) => E.lerp(q, [0.62, 0.52, 0.46][j], E.smooth((y - 12) / 12)));
      c.set(col, i * 3); }
    ter.geometry.setAttribute("color", new THREE.BufferAttribute(c, 3)); }
  S.sobre(hCamp, () => {
    S.pasto(0, 2, 34, 26, { color: "#b49a5e", cols: ["#c8ac62", "#b89a52", "#d4bc78", "#a88c4a"], alto: 0.42, densidad: 16, foco: [0, 0, 9], base: false, flores: 0, piedras: 0.4, seed: 7, evitar: [[2.6, 3.2, 1.4], [-5.5, -2.5, 2.4], [5.5, -3, 2.4], [0, -10, 3]] });
    S.pasto(-6, -22, 40, 22, { color: "#b49a5e", cols: ["#c8ac62", "#b89a52", "#d4bc78"], alto: 0.42, densidad: 6, base: false, flores: 0, piedras: 0.2, seed: 8 });
    const rr = S.util.R(21), pts = [];
    for (let i = 0; i < 60; i++) { const a = rr() * 6.28, d = 8 + rr() * 30; pts.push([Math.cos(a) * d, 2 + Math.sin(a) * d * 0.8, 0.2 + rr() * 0.9]); }
    S.rocas(pts, 21, false, "#7a6a5e");
    S.rocas([[-9, -8, 1.6], [-11, -6.5, 1.0], [9.5, -9, 1.9], [11, -11, 1.2], [-3, -15, 1.3]], 22, true, "#6e625a");
    W.fogata = S.fogata(2.6, 3.2, 0.8, {});
    S.caja(1.7, 3.6, 0.8, 0.4, 0, "#5a6040", "MUNICIÓN"); S.caja(1.9, 4.2, 0.6, -0.3, 0.42, "#5a6040", null);
    S.linterna(1.8, 0.92, 4.2, { s: 1 });
    S.barril(-2.2, 4.4, 0.8, 0, 0);
  });
  W.carpas = [carpa(-5.5, -2.5, 0.3, 1), carpa(5.5, -3, -0.35, 2), carpa(-9.5, 3, 1.2, 3)];
  pabellon(-2.6, 0.2); pabellon(2.8, 0.8);
  camion(11, 4, -2.4);
  // volcanes nevados del altiplano (como el Taapacá y los Payachatas) y lomas
  const roca = M("#ffffff", E.PAINT.rock("#7a5e52"));
  E.mountain(-180, -520, 150, 210, roca, 0.3, 3); E.mountain(-20, -620, 170, 260, roca, 0.34, 5); E.mountain(170, -560, 140, 190, roca, 0.28, 7);
  E.mountain(330, -480, 120, 150, roca, 0.25, 9); E.mountain(-360, -420, 110, 140, roca, 0.22, 11);
  // la luz violeta y su haz
  W.ovni = ovni(); W.haz = haz("#c48bff", 14, 3.2, 0.22); W.hazIn = haz("#f0dcff", 14, 1.2, 0.3);
  // haces de linterna de los soldados (plano 7)
  W.linternas = [0, 1, 2, 3].map(() => { const h = haz("#fff2c0", 5, 0.8, 0.07); h.visible = false; return h; });
  // estrella de mar... no: estrellas del cielo las pone la luz "noche"
}
function setPutre() {
  const X = XP;
  const tp = S.util.T.pastoD("#a88c58");
  const ter = E.terrain(400, 160, hPutre, S.util.std({ map: tp.map, bumpMap: tp.bump, bumpScale: 0.5, vertexColors: true }), 2.2, X, 0);
  { const p = ter.geometry.attributes.position, c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), n = S.util.vn(x / 16, z / 16, 2);
      // terrazas verdes de cultivo y bofedal alrededor del pueblo
      const ter2 = Math.abs(Math.sin((z + 0.3 * (x - X)) / 3.2)) < 0.45 && z < -8 && z > -40 ? 1 : 0;
      let col = [0.95 + 0.15 * n, 0.82 + 0.12 * n, 0.6]; if (ter2) col = [0.55, 0.78, 0.4];
      c.set(col, i * 3); }
    ter.geometry.setAttribute("color", new THREE.BufferAttribute(c, 3)); }
  const muros = ["#f2ece0", "#e8d8b8", "#f4efe4", "#d8c4a0", "#efe2c8"];
  S.sobre(hPutre, () => {
    // casas de adobe encaladas con techos de calamina y paja
    let k = 0;
    for (let i = -3; i <= 3; i++) for (let j = 0; j < 3; j++) { if (i === 0 && j === 1) continue; const x = X + i * 9 + (j % 2) * 3, z = -4 - j * 9;
      S.casa(x, z, 6, 4.5, 2.8, muros[k % 5], ["#8a6a4a", "#9a8a7a", "#7a5a3a"][k % 3], 0, 0, 60 + k, { tipo: "estuco", chimenea: k % 3 === 0 }); k++; }
    S.tierra(X, 2, 70, 6, { color: "#b8a07a", huellas: true, matas: true, seed: 33 });
    S.pasto(X, 8, 60, 10, { color: "#a88c58", cols: ["#c8ac62", "#b89a52", "#d4bc78"], alto: 0.35, densidad: 8, base: false, flores: 0, seed: 34 });
    S.cerco(X - 30, 6, X + 30, 6, { tipo: "alambre" });
  });
  // iglesia de adobe blanca con campanario de piedra (centro del pueblo)
  const ig = new THREE.Group(); ig.position.set(X, hPutre(X, -13), -13);
  const cal = M("#ffffff", E.PAINT.plaster ? E.PAINT.plaster("#f4efe4") : null), piedra = M("#ffffff", E.PAINT.stone("#a8a090"));
  caja(5, 4, 10, cal, 0, 2, 0, ig); const te = new THREE.Mesh(new THREE.ConeGeometry(3.7, 2, 4, 1), M("#ffffff", E.PAINT.roof("#7a5a3a"))); te.rotation.y = Math.PI / 4; te.scale.set(1, 1, 2.1); te.position.set(0, 5, 0); ig.add(te);
  caja(2.6, 7.5, 2.6, piedra, 0, 3.75, 5.6, ig); caja(3.0, 0.3, 3.0, piedra, 0, 7.6, 5.6, ig);
  const cup = new THREE.Mesh(new THREE.ConeGeometry(1.4, 1.8, 4), cal); cup.rotation.y = Math.PI / 4; cup.position.set(0, 8.7, 5.6); ig.add(cup);
  const cruz = M("#2a2420"); caja(0.08, 0.8, 0.08, cruz, 0, 10.0, 5.6, ig); caja(0.45, 0.08, 0.08, cruz, 0, 10.1, 5.6, ig);
  const arco = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.4), M("#1a1410")); arco.position.set(0, 6.2, 6.92); ig.add(arco);
  const puerta = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.2), M("#6a4426")); puerta.position.set(0, 1.1, 6.92); ig.add(puerta);
  const ven = E.brillo("#ffcf80", 3, false, "#3a3028"); for (const sz of [-3, 0, 3]) { const v = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.9), ven); v.position.set(2.51, 2.6, sz); v.rotation.y = Math.PI / 2; ig.add(v); }
  E.add(ig);
  E.luz(X, 3, -4, "#ffcf80", 20, 12); E.luz(X - 12, 2.5, 0, "#ffcf80", 16, 10); E.luz(X + 14, 2.5, -2, "#ffcf80", 16, 10);
  E.luz(X - 4.2, 3.2, 8.5, "#ffd9a0", 18, 8, { siempre: true });
  W.letreroPutre = letrero(X - 4.5, hPutre(X - 4.5, 6), 6, [["PUTRE", 150], ["1977", 120]], 0.2, 2.4, 1.6, "P");
  [[X + 10, 10, 0.4], [X + 13, 12, 2.6], [X + 8, 13, -1.1], [X - 14, 11, 1.8]].forEach(([x, z, a], i) => llama(x, z, a, i, hPutre(x, z)));
  // volcán nevado detrás del pueblo
  const roca = M("#ffffff", E.PAINT.rock("#7a5e52"));
  E.mountain(X - 20, -260, 130, 180, roca, 0.32, 13); E.mountain(X + 120, -320, 120, 160, roca, 0.3, 15); E.mountain(X - 160, -300, 100, 120, roca, 0.25, 17);
}
function setReloj() {
  // primer plano del reloj digital en la muñeca (manga de camuflaje) sobre la paja del suelo
  const X = XR;
  E.tbox(30, 0.2, 30, M("#ffffff", E.PAINT.dirt("#6a5a46")), X, -0.1, 0, 0, 4);
  S.pasto(X, 0, 6, 4, { color: "#8a7444", cols: ["#c8ac62", "#b89a52", "#a88c4a"], alto: 0.35, densidad: 30, flores: 0, seed: 41 });
  const manga = new THREE.Group(); manga.position.set(X, 0.35, 0); manga.rotation.set(0, 0, -0.08);
  const camoT = E.ctex("camoManga", 256, 256, (g, w, h) => { g.fillStyle = "#6f7a48"; g.fillRect(0, 0, w, h); const r = E.rng(9);
    for (let i = 0; i < 40; i++) { g.fillStyle = ["#5a6638", "#4a5430", "#8a8a5a"][i % 3]; g.beginPath(); g.ellipse(r() * w, r() * h, 10 + r() * 22, 6 + r() * 14, r() * 3, 0, 7); g.fill(); } });
  const tela = M("#ffffff", camoT, { roughness: 0.95 });
  const brazo = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 2.2, 24), tela); brazo.rotation.z = Math.PI / 2; brazo.position.x = -0.6; manga.add(brazo);
  const puno = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.235, 0.12, 24), M("#5a6638")); puno.rotation.z = Math.PI / 2; puno.position.x = 0.48; manga.add(puno);
  const mun = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.7, 20), M("#f2ede4")); mun.rotation.z = Math.PI / 2; mun.position.x = 0.85; manga.add(mun);
  const correa = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.16, 24), M("#1e1e1e", null, { roughness: 0.6 })); correa.rotation.z = Math.PI / 2; correa.position.x = 0.75; manga.add(correa);
  const caja0 = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.09, 0.28), M("#b8bcc2", null, { metalness: 0.8, roughness: 0.25 })); caja0.position.set(0.75, 0.2, 0); manga.add(caja0);
  W.lcd = new THREE.Mesh(new THREE.PlaneGeometry(0.27, 0.16), new THREE.MeshBasicMaterial({ map: LCD("04:15", "25 ABR") })); W.lcd.rotation.x = -Math.PI / 2; W.lcd.position.set(0.75, 0.247, 0); W.lcd.userData.nd = "hide"; manga.add(W.lcd);
  for (const sx of [-1, 1]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.04, 8), caja0.material); b.rotation.x = Math.PI / 2; b.position.set(0.75 + sx * 0.1, 0.2, 0.15); manga.add(b); }
  E.add(manga);
  W.lcdHalo = E.luz(X + 0.6, 1.4, -0.8, "#b070ff", 10, 4, { siempre: true });
  E.luz(X + 1.4, 1.2, 0.8, "#ffe8c0", 8, 4, { siempre: true });
}
function setEntrevista() {
  // sala de una casa, años después: muro con papel mural, ventana con cortinas, lámpara, sillón, cámara de TV y micrófono
  const X = XE;
  S.tablas(X, 0, 10, 8, { y: 0 });
  const papel = E.ctex("papelMural", 256, 256, (g, w, h) => { g.fillStyle = "#e8d6a8"; g.fillRect(0, 0, w, h); g.fillStyle = "#cfb27a"; for (let y = 0; y < h; y += 32) for (let x = (y / 32) % 2 * 16; x < w; x += 32) { g.beginPath(); g.ellipse(x + 8, y + 8, 5, 9, 0, 0, 7); g.fill(); } });
  caja(10, 4, 0.2, M("#ffffff", papel), X, 2, -2.2); caja(10, 0.3, 0.25, M("#7a4a2a"), X, 0.15, -2.08);
  caja(0.2, 4, 8, M("#ffffff", papel), X - 4.2, 2, 1.8);
  // ventana con luz de día
  const vent = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.4), E.brillo("#dff0ff", 1.6, true)); vent.position.set(X + 2.4, 2.0, -2.08); vent.userData.nd = "hide"; E.root.add(vent);
  const marco = M("#f4efe4"); for (const [w, h, x, y] of [[1.8, 0.1, 0, 0.75], [1.8, 0.1, 0, -0.75], [0.1, 1.5, -0.85, 0], [0.1, 1.5, 0.85, 0], [0.06, 1.4, 0, 0]]) caja(w, h, 0.08, marco, X + 2.4 + x, 2.0 + y, -2.05);
  for (const sx of [-1, 1]) caja(0.45, 1.9, 0.05, M("#b0342c"), X + 2.4 + sx * 1.1, 2.0, -2.0);
  // cuadro y diploma en la pared, repisa con radio
  caja(0.8, 0.6, 0.05, M("#6a4426"), X - 1.6, 2.4, -2.07);
  const foto = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.46), M("#ffffff", E.ctex("fotoVolcan", 256, 180, (g, w, h) => { g.fillStyle = "#7aa6d8"; g.fillRect(0, 0, w, h); g.fillStyle = "#6a5040"; g.beginPath(); g.moveTo(20, h); g.lineTo(130, 40); g.lineTo(240, h); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(105, 64); g.lineTo(130, 40); g.lineTo(155, 64); g.fill(); }, false)));
  foto.position.set(X - 1.6, 2.4, -2.04); foto.userData.nd = "hide"; E.root.add(foto);
  // sillón
  const tap = M("#5a7a5a"); caja(1.1, 0.45, 0.9, tap, X - 0.3, 0.45, -0.9); caja(1.1, 0.9, 0.2, tap, X - 0.3, 0.9, -1.3); for (const sx of [-1, 1]) caja(0.18, 0.65, 0.9, tap, X - 0.3 + sx * 0.55, 0.55, -0.9);
  // lámpara de pie encendida
  const lp = new THREE.Group(); lp.position.set(X - 1.6, 0, -1.4); caja(0.04, 1.6, 0.04, M("#2a2420"), 0, 0.8, 0, lp);
  const pant = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 0.35, 16, 1, true), E.brillo("#ffe0a8", 1.8, true)); pant.position.y = 1.7; lp.add(pant); E.add(lp);
  E.luz(X - 1.6, 1.7, -1.2, "#ffd9a0", 20, 6, { siempre: true });
  // cámara de TV sobre trípode con luz roja + micrófono de caña
  const cam = new THREE.Group(); cam.position.set(X + 1.6, 0, 1.6); cam.rotation.y = -0.6;
  for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.4), M("#2a2a2a")); const a = i * 2.09; p.position.set(Math.sin(a) * 0.25, 0.65, Math.cos(a) * 0.25); p.rotation.set(Math.cos(a) * 0.35, 0, -Math.sin(a) * 0.35); cam.add(p); }
  caja(0.35, 0.35, 0.7, M("#3a3e44", null, { metalness: 0.4 }), 0, 1.45, 0, cam); const ob = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.3, 16), M("#1a1a1a")); ob.rotation.x = Math.PI / 2; ob.position.set(0, 1.45, -0.48); cam.add(ob);
  const rojo = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), E.brillo("#ff2020", 6, true)); rojo.position.set(0.12, 1.66, -0.3); cam.add(rojo); E.add(cam);
  const mic = new THREE.Group(); mic.position.set(X + 0.6, 2.4, -0.4); const cana = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 2.2), M("#2a2a2a")); cana.rotation.z = Math.PI / 2 - 0.25; cana.position.x = 1.0; mic.add(cana);
  const peluche = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.22, 6, 10), M("#6a6a6a", null, { roughness: 1 })); peluche.rotation.z = Math.PI / 2; peluche.position.set(-0.05, -0.25, 0); mic.add(peluche); E.add(mic);
  // planta y mesita
  caja(0.5, 0.5, 0.5, M("#7a4a2a"), X + 1.2, 0.25, -1.4); S.arbusto(X + 3.6, -1.5, 0.5, 4, {});
}
export function build() {
  setCamp();
  setPutre();
  setReloj();
  setEntrevista();
}

// ---------------------------------------------------------------- efectos 2D
const puff = (x, y, z, t, w = 1.0) => ({ key: "puff" + Math.round(t * 20), cw: 300, ch: 260, fx: (p) => fxPuff(p, t), x, y, z, w, h: w * 0.87, soft: true, center: true });
const destello = (x, y, z, t, w = 1.2, col = [215, 160, 255]) => ({ key: "dest" + col.join("") + Math.round(t * 20), cw: 500, ch: 500, fx: (p, g) => S.fxDestello(p, g, t, col), x, y, z, w, h: w, soft: true, center: true, lit: false });
const aura = (x, y, z, a, w = 2, col = [190, 120, 255]) => ({ key: "aura" + Math.round(a * 10) + col.join(""), cw: 300, ch: 300, fx: (p, g) => S.fxAura(p, g, a, col), x, y, z, w, h: w, soft: true, center: true, lit: false });
const mana = (x, y, z, k, w = 1.4) => ({ key: "mana" + (Math.round(k * 12) % 12), cw: 200, ch: 200, fx: (p, g) => S.fxMana(p, g, k, [200, 140, 255]), x, y, z, w, h: w, soft: true, center: true, lit: false });
/** cartel de texto que salta ("+5 DÍAS", "15 MIN") */
const cartel = (t, x, y, z, k, w = 1.2, col = "#ffd04a") => ({ key: "cart" + t + Math.round(k * 10), cw: 520, ch: 220, x, y, z, w: w * Math.max(0.01, k), h: w * 0.42 * Math.max(0.01, k), center: true, lit: false,
  fx: (p, g) => { g.textAlign = "center"; g.textBaseline = "middle"; fitText(g, t, 170, 480); g.lineJoin = "round"; g.lineWidth = 26; g.strokeStyle = "#141012"; g.strokeText(t, 260, 116); g.fillStyle = col; g.fillText(t, 260, 116); } });
const pregunta = (x, y, z, k) => ({ key: "preg" + Math.round(k * 10), cw: 200, ch: 260, x, y, z, w: 0.32 * Math.max(0.01, k), h: 0.42 * Math.max(0.01, k), center: true,
  fx: (p) => { p.stroke([[60, 80], [80, 30], [130, 26], [150, 70], [110, 120], [100, 170]], 26); p.stroke([[60, 80], [80, 30], [130, 26], [150, 70], [110, 120], [100, 170]], 14, "#ffd04a"); p.ell(100, 225, 18, 18, "#ffd04a", 7); } });
/** remolino de mareo sobre la cabeza */
const mareo = (x, y, z, f) => ({ key: "mareo" + (Math.floor(f / 2) % 8), cw: 240, ch: 120, x, y, z, w: 0.5, h: 0.25, center: true, lit: false,
  fx: (p, g) => { g.translate(120, 60); g.rotate((Math.floor(f / 2) % 8) * 0.785); g.strokeStyle = "#c890ff"; g.lineWidth = 10; g.beginPath(); for (let a = 0; a < 12; a += 0.2) { const r = 6 + a * 4; g.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.5); } g.stroke();
    g.fillStyle = "#ffe36a"; for (let i = 0; i < 3; i++) { const a = i * 2.1; g.beginPath(); g.arc(Math.cos(a) * 80, Math.sin(a) * 30, 9, 0, 7); g.fill(); } } });

// ---------------------------------------------------------------- utilidades de actores
const gy = (x, z) => hCamp(x, z);
const A = (f, P, outfit, seed, opts = {}, extra = {}) => {
  const id = E.idle(f, seed);
  return { x: P[0], y: P[1] ?? gy(P[0], P[2]), z: P[2], outfit, seed, s: 0.85, bob: id.bob, ...extra,
    opts: { mode: "stand", expr: "neutral", blink: E.blinkAt(f, seed), tilt: id.tilt, headTilt: id.head, ...opts } };
};
const pop = (f, a, d = 10, sh = 2.2) => (f < a ? 0 : E.back(E.prog(f, a, a + d), sh));
const P = (x, z) => [x, gy(x, z), z];
// posiciones del campamento: fogata en (0, 2); la luz baja hasta (0, 3.2, -12)
const FILA = [[-3.4, 2.0], [-2.4, 2.6], [-1.4, 3.0], [-0.4, 3.2], [0.6, 3.2], [1.6, 3.0], [2.6, 2.6]];
const LUZ0 = [-4, 22, -110], LUZ1 = [0, 3.4, -11];
const luzEn = (f) => {
  // baja del cerro (388-425), queda flotando (425-835), sube de golpe con "volveremos" (835-866); en el plano 1 y 14 está flotando
  if (f < 345) return [LUZ1[0] + 0.25 * Math.sin(f / 13), LUZ1[1] + 0.2 * Math.sin(f / 9), LUZ1[2]];
  if (f < 380) return LUZ0;
  if (f < 425) { const t = E.glide(E.prog(f, 388, 425)); return [E.lerp(LUZ0[0], LUZ1[0], t), E.lerp(LUZ0[1], LUZ1[1], t) + 6 * Math.sin(Math.PI * t) * 0.3, E.lerp(LUZ0[2], LUZ1[2], t)]; }
  return [LUZ1[0] + 0.25 * Math.sin(f / 13), LUZ1[1] + 0.2 * Math.sin(f / 9), LUZ1[2]];
};
function ponLuz(f, pos, k = 1, rayo = 0) {
  const o = W.ovni; o.visible = k > 0.01; o.position.set(...pos); o.rotation.y = f * 0.05; o.scale.setScalar(Math.max(0.01, k));
  o.userData.halo.forEach((h, i) => { h.material.opacity = (i ? 0.14 : 0.32) * (0.85 + 0.15 * Math.sin(f / 3 + i)); });
  o.userData.luz.position.set(pos[0], pos[1] - 0.6, pos[2]); o.userData.luz.userData.dim = k * (0.9 + 0.1 * Math.sin(f / 2.5));
  for (const h of [W.haz, W.hazIn]) { h.visible = rayo > 0.01; h.position.set(pos[0], pos[1] - 0.3, pos[2]); h.scale.set(1, Math.max(0.01, rayo), 1); }
  W.haz.material.opacity = 0.2 * Math.min(1, rayo); W.hazIn.material.opacity = 0.28 * Math.min(1, rayo);
}

// ---------------------------------------------------------------- cuadro
export function frame(f) {
  const sh = shotAt(f), id = sh.id;
  const actors = [], fx = [];
  let cam, light = "noche", dof = { cInf: 0 }, flash = 0, shadow = [0, 0, 0, 12], bloom;
  W.fogata.userData.anim(f);
  for (const h of W.linternas) h.visible = false;
  ponLuz(f, luzEn(f), id >= 5 && id <= 11 || id <= 2 || id === 14 ? 1 : 0, 0);

  if (id === 1 || id === 14) {
    // 1: el cabo dentro del haz violeta se esfuma; Don Pancho, junto a la fogata, mira asustado.
    // 14: Don Pancho cuenta que nadie sabe... y al final él también desaparece (bucle con el cuadro 0)
    const end = id === 14, f0 = end ? 972 : 0;
    ponLuz(f, luzEn(f), 1, 1);
    const cP = [0, gy(0, -10.2), -10.2];
    if (!end) {
      const k = f < 26 ? 1 : 1 - E.easeIn(E.prog(f, 26, 44));
      if (k > 0.02) actors.push(A(f, cP, CABO, 11, { expr: "dazed", look: 0.6, headTilt: -10 }, { s: 0.85 * k, y: cP[1] + 1.4 * (1 - k) + 0.25 * E.smooth(E.prog(f, 0, 26)) }));
      if (f >= 30 && f < 60) fx.push(destello(cP[0], cP[1] + 1.2, cP[2] + 0.3, (f - 30) / 30, 3.2));
      if (f < 44) fx.push(mana(cP[0], cP[1] + 1.0, cP[2] + 0.4, f / 20, 1.8));
      if (f >= 26 && f < 32) flash = 0.35 * (1 - (f - 26) / 6);
    }
    const pP = [0.95, gy(0.95, 2.0), 2.0];
    const desap = end ? E.easeIn(E.prog(f, 1050, 1066)) : 0;
    if (desap < 0.98) {
      const expr = end ? (f < 990 ? "nervous" : f < 1037 ? "shock" : "dazed") : f < 26 ? "nervous" : "shock";
      actors.push(A(f, pP, PANCHO, 4, { expr, facing: end ? 0.3 : -0.3, look: end ? (f < 1000 ? 0.5 : -0.4) : -0.6, headTilt: end && f >= 990 && f < 1030 ? 6 * Math.sin((f - 990) / 4) : 0 },
        { s: 0.85 * (1 - desap), y: pP[1] + 1.2 * desap }));
    }
    if (end && f >= 998) fx.push(pregunta(pP[0] - 0.35, pP[1] + 2.05 + 0.03 * Math.sin(f / 4), pP[2], pop(f, 998, 8)));
    if (end && f >= 1037) { fx.push(aura(pP[0], pP[1] + 1.0, pP[2] + 0.2, E.smooth(E.prog(f, 1037, 1060)), 2.4)); }
    if (end && f >= 1056 && f < 1085) fx.push(destello(pP[0], pP[1] + 1.1, pP[2] + 0.3, (f - 1056) / 29, 3.0));
    if (end && f >= 1064 && f < 1070) flash = 0.4 * (1 - (f - 1064) / 6);
    // conscriptos al fondo, a los lados del haz
    for (const [i, x, z] of [[1, -2.4, -4.5], [4, 2.6, -5.0]]) actors.push(A(f, P(x, z), CONSC[i], 20 + i, { expr: "shock", look: x < 0 ? 0.6 : -0.6 }));
    cam = end ? E.camFromKeys([
      { f: 972, pos: [2.0, 1.45, 6.4], look: [0.95, 0.95, 2.0], fov: 42 },
      { f: 1030, pos: [1.6, 1.4, 5.6], look: [0.95, 1.0, 2.0], fov: 40, ease: "glide" },
      { f: 1062, pos: [2.8, 1.45, 5.4], look: [0.8, 1.7, -3], fov: 44, ease: "glide" },
      { f: 1085, pos: [0.4, 1.5, 6.4], look: [-0.25, 2.1, -9], fov: 46, ease: "out" },
    ], f, { kicks: [{ f: 1037, amp: 0.8 }, { f: 1064, amp: 1.2 }] }) : E.camFromKeys([
      { f: 0, pos: [0.4, 1.5, 6.4], look: [-0.25, 2.1, -9], fov: 46 },
      { f: 40, pos: [2.8, 1.45, 5.6], look: [0.2, 1.9, -7], fov: 44, ease: "glide" },
      { f: 76, pos: [1.4, 1.45, 5.4], look: [0.8, 1.3, -1], fov: 42, ease: "glide" },
    ], f, { kicks: [{ f: 30, amp: 1.0 }] });
    dof = { at: [pP[0], 1.3, pP[2]], cInf: 4 }; shadow = [0, 0, -3, 14]; bloom = 1.0;
  } else if (id === 2) {
    // y volvió con barba de cinco días: reaparece en un destello, primer plano, la barba "brota"
    ponLuz(f, luzEn(f), 1, f < 92 ? 1 - E.prog(f, 76, 92) : 0);
    const cP = P(0, -9.6);
    const barba = f >= 94;
    actors.push(A(f, cP, barba ? CABO_B : CABO, 11, { expr: f < 94 ? "dazed" : "shock", look: f < 94 ? 0.3 : -0.2, headTilt: 7 * Math.sin(f / 5) }, { s: 0.85 * Math.max(0.01, pop(f, 76, 10)) }));
    if (f < 92) fx.push(destello(cP[0], cP[1] + 1.1, cP[2] + 0.3, (f - 76) / 16, 2.6));
    if (f >= 104) fx.push(cartel("+5 DÍAS", cP[0] + 0.05, cP[1] + 2.25, cP[2] + 0.2, pop(f, 104, 10), 1.05));
    if (f >= 76 && f < 81) flash = 0.5 * (1 - (f - 76) / 5);
    cam = E.camFromKeys([
      { f: 76, pos: [0.4, 1.6, -6.6], look: [0, 1.45, -9.6], fov: 40 },
      { f: 130, pos: [0.1, 1.62, -7.6], look: [0, 1.5, -9.6], fov: 40, ease: "glide" },
    ], f, { kicks: [{ f: 94, amp: 0.7 }, { f: 104, amp: 0.5 }] });
    dof = { at: [cP[0], 1.5, cP[2]], cInf: 10 }; shadow = [0, 0, -9.6, 6]; bloom = 0.9;
  } else if (id === 3) {
    // Fue en abril de 1977, en el altiplano, cerca de Putre: dron sobre el pueblo, del atardecer a la noche
    light = ["tarde", "noche", E.smooth(E.prog(f, 150, 250))];
    const X = XP;
    W.letreroPutre.scale.setScalar(Math.max(0.001, f < 150 ? 0.001 : pop(f, 150, 12)));
    cam = E.camFromKeys([
      { f: 130, pos: [X + 30, 34, 60], look: [X - 5, 4, -30], fov: 50 },
      { f: 200, pos: [X + 10, 14, 30], look: [X - 4, 3, -10], fov: 46, ease: "glide" },
      { f: 258, pos: [X - 2.4, 2.4, 13.5], look: [X - 4.5, 2.0, 6], fov: 42, ease: "glide" },
    ], f, { kicks: [{ f: 153, amp: 0.4 }] });
    dof = { at: [X - 4.5, 2, 6], cInf: f > 220 ? 4 : 0 }; shadow = [X, 0, -5, 40];
    // pastor y llamas: una pastora con su rebozo camina por el camino
    actors.push({ x: X - 10 + (f - 130) * 0.03, y: hPutre(X - 10, 3), z: 3, outfit: { jacket: "#b0342c", dress: "#2f4a7a", pattern: "rayasH", patCol: "#f4d03f", hat: "cap", cap: "#3a2a22", shoes: "#2a1d16" }, seed: 55, s: 0.8, side: true, bob: 0,
      opts: { mode: "stroll", stride: 0.5, phase: ((f - 130) / 30 * 1.6) % 1, expr: "smile_closed", blink: E.blinkAt(f, 55) } });
  } else if (id === 4) {
    // Un cabo y siete conscriptos hacían guardia de madrugada: la fila frente a la fogata, la cámara la recorre
    const cP = P(-0.6, 1.4);
    actors.push(A(f, cP, CABO, 11, { expr: f < 269 ? "stern" : "grin", facing: 0, look: 0 }, { s: 0.85 * (f < 266 ? 1 : 1 + 0.12 * Math.sin(Math.PI * E.prog(f, 266, 278))) }));
    FILA.forEach(([x, z], i) => { const a = 278 + i * 3; const k = f < a ? 0 : pop(f, a, 8);
      if (k > 0.01) actors.push(A(f, P(x, z - 3.2), CONSC[i], 20 + i, { expr: f > 313 ? (i % 2 ? "nervous" : "stern") : "neutral", look: -x * 0.1, mode: "stand" }, { s: 0.85 * k })); });
    if (f >= 266 && f < 280) fx.push(cartel("CABO", cP[0], cP[1] + 2.1, cP[2] + 0.1, pop(f, 266, 8) * (f < 276 ? 1 : 1 - E.prog(f, 276, 280)), 0.8, "#f4d03f"));
    if (f >= 287) fx.push(cartel("+7", 0, 2.8, 1.5, pop(f, 287, 10) * (f < 320 ? 1 : 1 - E.prog(f, 320, 330)), 0.9, "#ffffff"));
    cam = E.camFromKeys([
      { f: 258, pos: [-3.5, 1.5, 3.6], look: [0, 1.25, 1.0], fov: 42 },
      { f: 290, pos: [-1.2, 1.7, 5.6], look: [0, 1.25, 0.6], fov: 44, ease: "glide" },
      { f: 345, pos: [2.4, 2.4, 7.4], look: [0, 1.2, 0.0], fov: 46, ease: "glide" },
    ], f, { kicks: [{ f: 269, amp: 0.5 }, { f: 313, amp: 0.4 }] });
    dof = { at: [0, 1.2, 1], cInf: 5 }; shadow = [0, 0, 1, 10];
  } else if (id === 5) {
    // Según contaron, del cerro bajó una luz violeta: plano por detrás de la patrulla mirando al cerro
    const lp = luzEn(f);
    actors.push(A(f, P(0.3, -1.2), CABO, 11, { expr: f < 402 ? "nervous" : "shock", facing: 0, look: 0.2 }));
    [[-2.2, -0.6], [-1.2, 0.2], [1.6, 0.0], [2.6, -0.4]].forEach(([x, z], i) => actors.push(A(f, P(x, z), CONSC[i], 20 + i, { expr: f < 395 ? "nervous" : "shock", look: -x * 0.15, headTilt: f >= 402 ? 4 * Math.sin((f - 402) / 3) * Math.exp(-(f - 402) / 20) : 0 })));
    if (f >= 402 && f < 408) flash = 0.15 * (1 - (f - 402) / 6);
    if (f >= 402 && f < 430) fx.push(destello(lp[0], lp[1], lp[2] + 1, (f - 402) / 28, 8));
    cam = E.camFromKeys([
      { f: 345, pos: [0.2, 1.6, 4.4], look: [-2, 12, -100], fov: 50 },
      { f: 395, pos: [0.3, 1.5, 3.8], look: [-1.5, 9, -80], fov: 48, ease: "glide" },
      { f: 425, pos: [0.4, 1.6, 3.6], look: [0, 3, -11], fov: 46, ease: "glide" },
    ], f, { kicks: [{ f: 402, amp: 0.8 }] });
    dof = { at: [0, 1.2, -1], cInf: 0 }; shadow = [0, 0, -2, 14]; bloom = 1.0;
  } else if (id === 6) {
    // El cabo caminó hacia ella... y se esfumó: de perfil, camina hacia la luz (pantalla a la derecha = -z)
    ponLuz(f, luzEn(f), 1, E.smooth(E.prog(f, 440, 466)));
    const w = E.walk(f, 437, 0.7, 2.2), z = -8.3 - Math.min(w.dist, 1.5), cx = 0.2;
    const k = f < 470 ? 1 : 1 - E.easeIn(E.prog(f, 470, 482));
    if (k > 0.02) actors.push({ x: cx, y: gy(cx, z) + 1.2 * (1 - k), z, outfit: CABO, seed: 11, s: 0.85 * k, side: true, mirror: false, bob: 0,
      opts: { mode: f < 437 ? "stand" : "march", stride: 0.5, phase: w.phase, expr: f < 451 ? "nervous" : "dazed", blink: E.blinkAt(f, 11) } });
    if (f >= 470 && f < 490) { fx.push(destello(cx, gy(cx, z) + 1.1, z, (f - 470) / 20, 3.0)); fx.push(puff(cx + 0.3, gy(cx, z) + 0.2, z, (f - 470) / 20, 1.0)); }
    if (f >= 472 && f < 478) flash = 0.5 * (1 - (f - 472) / 6);
    cam = E.camFromKeys([
      { f: 425, pos: [8.2, 1.6, -9.0], look: [0, 1.7, -9.4], fov: 40 },
      { f: 470, pos: [7.4, 1.55, -9.5], look: [0, 1.8, -9.9], fov: 40, ease: "glide" },
      { f: 490, pos: [7.8, 1.7, -9.8], look: [0, 2.2, -10.2], fov: 42, ease: "out" },
    ], f, { kicks: [{ f: 472, amp: 1.3 }] });
    dof = { at: [cx, 1.3, z], cInf: 6 }; shadow = [0, 0, -9, 8]; bloom = 1.0;
  } else if (id === 7) {
    // Sus soldados lo buscaron gritando en la oscuridad: linternas que barren la pampa
    ponLuz(f, luzEn(f), 0.0);
    const pos = [[-2.4, -3.0], [-0.8, -4.2], [1.0, -3.6], [2.6, -2.8]];
    pos.forEach(([x, z], i) => {
      const yy = gy(x, z), dx = Math.sin(f / 9 + i * 1.7) * 0.4;
      actors.push(A(f, [x + dx * 0.2, yy, z], CONSC[i + 1], 21 + i, { expr: f >= 521 && (Math.floor(f / 8) + i) % 2 ? "shock" : "nervous", prop: "linterna", facing: 0.4, look: 0.6, headTilt: 6 * Math.sin(f / 6 + i) }));
      const h = W.linternas[i]; h.visible = true;
      h.position.set(x + dx * 0.2 + 0.48, yy + 1.05, z + 0.02);
      const ang = -Math.PI / 2 + 0.35 * Math.sin(f / 11 + i * 2.1), yaw = 0.5 * Math.sin(f / 14 + i);
      h.rotation.set(0, 0, 0); h.rotateY(yaw); h.rotateZ(ang); h.rotateX(0.18);
    });
    if (f >= 521) fx.push(cartel("¡MI CABO!", -0.4, 2.9, -3.0, pop(f, 521, 10) * (f < 548 ? 1 : 1 - E.prog(f, 548, 556)), 1.3, "#ffffff"));
    cam = E.camFromKeys([
      { f: 490, pos: [0.4, 1.7, 3.4], look: [0, 1.3, -3.5], fov: 46 },
      { f: 556, pos: [-0.6, 1.5, 2.2], look: [0.2, 1.3, -3.6], fov: 44, ease: "glide" },
    ], f, { kicks: [{ f: 521, amp: 0.6 }] });
    dof = { at: [0, 1.2, -3.4], cInf: 5 }; shadow = [0, 0, -3, 8]; light = { ...E.LIGHTS.noche, hemiI: 0.4, sunI: 0.35 };
  } else if (id === 8 || id === 10) {
    // reloj: 8 = quince minutos después (04:15 -> 04:30), 10 = marcaba cinco días más (25 ABR -> 30 ABR)
    const X = XR;
    let hora, fecha, rojo = 0;
    if (id === 8) { const m = Math.min(30, 15 + Math.floor(E.easeOut(E.prog(f, 560, 586)) * 15)); hora = "04:" + String(m).padStart(2, "0"); fecha = "25 ABR"; }
    else { const d = f < 693 ? 25 : Math.min(30, 25 + Math.floor(E.prog(f, 693, 713) * 6)); hora = "04:30"; fecha = d + " ABR"; rojo = d === 30 ? 1 : 0; }
    W.lcd.material.map = LCD(hora, fecha, rojo); W.lcd.material.needsUpdate = true;
    if (id === 8 && f >= 566) fx.push(cartel("15 MIN", X + 0.75, 0.95, -0.25, pop(f, 566, 10) * (f < 586 ? 1 : 1 - E.prog(f, 586, 592)), 0.55, "#ffffff"));
    if (id === 10 && f >= 713) fx.push(cartel("¡+5 DÍAS!", X + 0.75, 0.95, -0.25, pop(f, 713, 10), 0.6, "#ff5a5a"));
    if (id === 10 && f >= 713 && f < 718) flash = 0.3 * (1 - (f - 713) / 5);
    cam = id === 8 ? E.camFromKeys([
      { f: 556, pos: [X + 0.9, 1.25, 0.5], look: [X + 0.75, 0.6, 0], fov: 40, roll: -0.07 },
      { f: 592, pos: [X + 0.8, 1.12, 0.3], look: [X + 0.75, 0.6, 0], fov: 38, ease: "glide", roll: 0.03 },
    ], f) : E.camFromKeys([
      { f: 672, pos: [X + 1.2, 1.4, 0.8], look: [X + 0.75, 0.6, 0], fov: 40, roll: 0.08 },
      { f: 705, pos: [X + 0.85, 1.15, 0.32], look: [X + 0.75, 0.6, 0], fov: 38, ease: "glide" },
      { f: 737, pos: [X + 0.78, 1.05, 0.25], look: [X + 0.75, 0.6, 0], fov: 36, ease: "glide", roll: -0.05 },
    ], f, { kicks: [{ f: 713, amp: 0.8 }] });
    dof = { at: [X + 0.75, 0.6, 0], cInf: 10 }; shadow = [X, 0, 0, 3];
    light = { ...E.LIGHTS.noche, hemiI: 0.8, sunI: 0.7 };
  } else if (id === 9) {
    // Quince minutos después, apareció tambaleándose (590)... Tenía barba de días (643)
    const lp = luzEn(f);
    ponLuz(f, [lp[0], lp[1] + 4 * E.smooth(E.prog(f, 592, 660)), lp[2] - 6 * E.smooth(E.prog(f, 592, 660))], 1 - 0.5 * E.smooth(E.prog(f, 592, 660)), f < 600 ? 1 - E.prog(f, 592, 600) : 0);
    const cP = P(0.0 + 0.25 * Math.sin(f / 7), -7.6);
    actors.push(A(f, cP, f >= 643 ? CABO_B : CABO, 11, { expr: "dazed", look: 0.4 * Math.sin(f / 9), tilt: 9 * Math.sin(f / 6.5), headTilt: 12 * Math.sin(f / 5 + 1) }, { s: 0.85 * Math.max(0.01, pop(f, 590, 8)) }));
    if (f < 604) fx.push(destello(0, cP[1] + 1.1, cP[2] + 0.3, (f - 592) / 12, 2.8));
    if (f >= 604) fx.push(mareo(cP[0], cP[1] + 2.15, cP[2] + 0.1, f));
    // los soldados corren hacia él con sus linternas
    [[-2.6, -4.4], [2.4, -4.0]].forEach(([x, z], i) => actors.push(A(f, P(x * (1 - 0.3 * E.smooth(E.prog(f, 600, 660))), z), CONSC[i + 2], 22 + i, { expr: "shock", prop: i ? undefined : "linterna", look: x < 0 ? 0.6 : -0.6 })));
    cam = E.camFromKeys([
      { f: 592, pos: [0.6, 1.5, -2.6], look: [0, 1.4, -7.6], fov: 44 },
      { f: 640, pos: [0.3, 1.55, -4.3], look: [0, 1.5, -7.6], fov: 42, ease: "glide" },
      { f: 672, pos: [0.05, 1.6, -5.4], look: [0, 1.55, -7.6], fov: 40, ease: "out" },
    ], f, { kicks: [{ f: 590, amp: 0.9 }, { f: 643, amp: 0.6 }] });
    dof = { at: [cP[0], 1.5, cP[2]], cInf: 8 }; shadow = [0, 0, -7, 8]; bloom = 0.9;
  } else if (id === 11) {
    // Solo dijo: "Nunca sabrán quiénes somos... pero volveremos": primer plano bañado en violeta; la luz se va de golpe
    const lp = luzEn(f), sube = E.easeIn(E.prog(f, 835, 862));
    ponLuz(f, [lp[0], lp[1] + 60 * sube, lp[2] - 30 * sube], 1, 0);
    const cP = P(0, -7.2);
    actors.push(A(f, cP, CABO_B, 11, { expr: f < 771 ? "dazed" : f < 829 ? "stern" : "shock", look: f < 771 ? 0.3 : 0, facing: 0, headTilt: f < 771 ? 6 * Math.sin(f / 6) : 0, tilt: f < 771 ? 5 * Math.sin(f / 7) : 0 }));
    fx.push(aura(cP[0], cP[1] + 1.1, cP[2] - 0.2, 0.6 + 0.4 * E.smooth(E.prog(f, 771, 835)) * (1 - sube), 2.6));
    if (f >= 835 && f < 841) flash = 0.45 * (1 - (f - 835) / 6);
    cam = E.camFromKeys([
      { f: 737, pos: [0.5, 1.5, -4.2], look: [0, 1.15, -7.2], fov: 42, roll: 0 },
      { f: 829, pos: [0.08, 1.5, -5.1], look: [0, 1.2, -7.2], fov: 40, ease: "glide", roll: 0.06 },
      { f: 840, pos: [0.0, 1.5, -5.0], look: [0, 2.6, -9], fov: 44, ease: "out", roll: -0.05 },
      { f: 866, pos: [0.2, 1.3, -4.4], look: [0, 6.0, -16], fov: 50, ease: "glide" },
    ], f, { kicks: [{ f: 771, amp: 0.4 }, { f: 835, amp: 1.4 }] });
    dof = { at: [cP[0], 1.55, cP[2]], cInf: f < 835 ? 11 : 3 }; shadow = [0, 0, -7, 6]; bloom = 1.1;
  } else if (id === 12 || id === 13) {
    // Años después contó que fue una broma (916)... Después dijo que no (958): entrevista en su casa, de día
    const X = XE;
    light = { ...E.LIGHTS.mediodia, sunAz: 170, sunEl: 40, hemiI: 1.25, fog: [200, 2500] };
    const vP = [X - 0.3, 0, -0.4];
    if (id === 12) {
      const risa = f >= 912;
      actors.push(A(f, vP, VIEJO, 70, { expr: risa ? "laugh" : "smile", facing: 0.35, look: 0.4, headTilt: risa ? 5 * Math.sin(f / 2.2) : 0, wave: risa ? 0.5 + 0.5 * Math.sin(f / 3) : undefined }));
      if (f >= 916) fx.push(cartel("¡BROMA!", vP[0] + 0.2, 2.35, vP[2] + 0.1, pop(f, 916, 10), 1.0, "#ffd04a"));
      cam = E.camFromKeys([
        { f: 866, pos: [X + 1.8, 1.6, 3.2], look: [X - 0.3, 1.2, -0.4], fov: 44 },
        { f: 940, pos: [X + 0.8, 1.5, 2.2], look: [X - 0.3, 1.25, -0.4], fov: 42, ease: "glide" },
      ], f, { kicks: [{ f: 916, amp: 0.6 }] });
    } else {
      const no = f >= 955 ? 10 * Math.sin((f - 955) / 2.4) * Math.exp(-(f - 955) / 18) : 0;
      actors.push(A(f, vP, VIEJO, 70, { expr: f < 950 ? "neutral" : "stern", facing: 0, look: 0, headTilt: no }));
      if (f >= 958) fx.push(cartel("NO", vP[0] + 0.45, 2.3, vP[2] + 0.1, pop(f, 958, 8), 0.7, "#ff5a5a"));
      cam = E.camFromKeys([
        { f: 940, pos: [X - 0.3, 1.5, 2.4], look: [X - 0.3, 1.05, -0.4], fov: 40, roll: -0.05 },
        { f: 972, pos: [X - 0.3, 1.45, 2.0], look: [X - 0.3, 1.05, -0.4], fov: 38, ease: "glide", roll: 0 },
      ], f, { kicks: [{ f: 940, amp: 0.8 }, { f: 958, amp: 0.7 }] });
    }
    dof = { at: [vP[0], 1.3, vP[2]], cInf: 8 }; shadow = [X, 0, 0, 6];
  }
  return { cam, light, actors, fx, dof, flash, shadow, ...(bloom !== undefined ? { bloom } : {}) };
}
