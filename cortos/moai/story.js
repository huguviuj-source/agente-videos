// Los moai que "caminaron" en Rapa Nui. La tradición rapanui dice que los moai caminaban movidos por el mana;
// en 2012 un equipo de arqueólogos hizo "caminar" una réplica de ~4,35 t con tres cuerdas y 18 personas (100 m en 40 min).
// 7 planos sincronizados con la voz de Rodrigo (words.json, 31,67 s). Look suave, cartas estilo "rick", Don Pancho al inicio y al final.
import * as E from "/motor/web/engine.js";
import * as K from "/motor/web/kit3d.js";
import { fxPuff, fxBurst } from "/motor/web/toonbase.js";
const { THREE } = E;

export const LOOK = "suave";
export const EXPO = 1.3;
export const TOTAL = 950; // 31,67 s de voz
const s = (f) => +(f / 30).toFixed(3);
export const CUES = [
  { t: 0.1, k: "wave", d: 4.0, g: 0.45 }, { t: s(104), k: "thunk" }, { t: s(112), k: "pop", g: 0.6 },
  { t: s(134), k: "whoosh" }, { t: s(150), k: "wave", d: 4.5, g: 0.45 }, { t: s(232), k: "whoosh" }, { t: s(252), k: "thunk" },
  { t: s(289), k: "whoosh" }, { t: s(337), k: "thunk", g: 0.5 }, { t: s(359), k: "thunk", g: 0.5 }, { t: s(385), k: "ting" },
  { t: s(400), k: "whoosh" }, { t: s(444), k: "pop", g: 0.6 }, { t: s(483), k: "pop", g: 0.6 },
  { t: s(495), k: "whoosh" }, { t: s(498), k: "ting" }, { t: s(560), k: "pop" }, { t: s(620), k: "pop", g: 0.6 }, { t: s(628), k: "pop", g: 0.6 }, { t: s(634), k: "pop", g: 0.6 },
  { t: s(657), k: "pop" }, { t: s(685), k: "creak" }, { t: s(700), k: "thunk", g: 0.6 },
  { t: s(715), k: "whoosh" }, { t: s(737), k: "thunk", g: 0.6 }, { t: s(759), k: "thunk", g: 0.6 }, { t: s(781), k: "thunk", g: 0.6 }, { t: s(786), k: "ting" },
  { t: s(811), k: "whoosh" }, { t: s(850), k: "thunk", g: 0.55 }, { t: s(871), k: "sting" }, { t: s(873), k: "whoosh" }, { t: s(910), k: "pop", g: 0.6 },
  { t: s(934), k: "thunk" }, { t: s(936), k: "creak", g: 0.6 },
];
export const MUSIC = { bpm: 96, stop: s(871), drone: true };

// ---------------------------------------------------------------- planos
const SH = [
  { id: 1, a: 0, b: 134 }, { id: 2, a: 134, b: 289 }, { id: 3, a: 289, b: 400 }, { id: 4, a: 400, b: 495 },
  { id: 5, a: 495, b: 715 }, { id: 6, a: 715, b: 811 }, { id: 7, a: 811, b: 950 },
];
const shotAt = (f) => { const fi = Math.max(0, Math.round(f)); return SH.find((q) => fi >= q.a && fi < q.b) || SH[SH.length - 1]; };

// ---------------------------------------------------------------- vestuario
const RAPA_V = { jacket: "#b8612e", pattern: "rayasH", patCol: "#f0d9a8", hat: "hair", hair: "#e6e2da", hairStyle: "lado", beard: "#e6e2da", shoes: "#5a3a24" };
const RAPA_M = { jacket: "#d98a3a", pattern: "puntos", patCol: "#fff1c8", hat: "hair", hair: "#1c1410", hairStyle: "chasquilla", shoes: "#5a3a24" };
const RAPA_N = { jacket: "#e0a24a", pattern: "rayas", patCol: "#8a3a1e", hat: "hair", hair: "#1c1410", hairStyle: "corto", build: "kid", shoes: "#5a3a24" };
const CAPI = { jacket: "#1f3263", hat: "tricornio", cap: "#1c1a22", buttons: "#e8c45a", moustache: "#2a201a", sleeves: true, build: "stout", shoes: "#1a1416" };
const MARI = [
  { jacket: "#cfc8b4", pattern: "rayas", patCol: "#8a3a2a", hat: "cap", cap: "#3a4a6a" },
  { jacket: "#6a4a3a", hat: "hair", hair: "#a8642a", hairStyle: "chasquilla", sleeves: true, moustache: "#7a4a22" },
];
const EQ = [ // equipo de 2012 (gorros y poleras)
  { jacket: "#e2574c", hat: "cap", cap: "#2f5e9a", shoes: "#3a3a3a" },
  { jacket: "#3d8fd6", pattern: "rayasH", patCol: "#f4f1ea", hat: "hair", hair: "#3a2416", hairStyle: "lado" },
  { jacket: "#f2c84b", hat: "cap", cap: "#e2574c", shoes: "#3a3a3a" },
  { jacket: "#55b67a", pattern: "cuadros", patCol: "#2f6a44", hat: "hair", hair: "#1c1410", hairStyle: "chasquilla" },
  { jacket: "#f08a3c", hat: "cap", cap: "#f4f1ea", capPattern: "rayas", shoes: "#3a3a3a" },
  { jacket: "#c76bc0", pattern: "puntos", patCol: "#f4f1ea", hat: "hair", hair: "#7a4a22", hairStyle: "corto" },
];

// ---------------------------------------------------------------- terreno: pradera de Rapa Nui que baja al mar (hacia -z)
const hLand = (x, z) => 1.4 + 0.9 * Math.sin(x / 27) * Math.cos(z / 33) + 0.35 * Math.sin(x / 11 + z / 13);
const hG = (x, z) => E.lerp(-3.5, hLand(x, z), E.smooth((z + 66) / 20));
const g = (x, z) => [x, hG(x, z), z];
const W = {};
const M = (c, map, o) => K.mate(c, map, o);

/** moai: cuerpo y cabeza alargada de toba volcánica, mira hacia +z. Devuelve {o (base), r (pivote que se mece)} */
function moai(x, y, z, h, col = "#7c7160", seed = 1, yaw = 0, pukao = false) {
  const o = new THREE.Group(); o.position.set(x, y, z); o.rotation.y = yaw;
  const r = new THREE.Group(); o.add(r); r.scale.setScalar(h / 4.6);
  const piedra = M("#ffffff", E.PAINT.rock(col)), oscuro = M(E.shadeHex(col, 0.45)), claro = M("#ffffff", E.PAINT.rock(E.shadeHex(col, 1.08)));
  const caja = (w, hh, d, px, py, pz, mat = piedra, rx = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), mat); m.position.set(px, py, pz); m.rotation.x = rx; r.add(m); return m; };
  const cuerpo = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 1.06, 2.0, 4, 1), piedra); cuerpo.rotation.y = Math.PI / 4; cuerpo.scale.set(1, 1, 0.68); cuerpo.position.y = 1.0; r.add(cuerpo);
  const cabeza = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.72, 2.25, 4, 1), piedra); cabeza.rotation.y = Math.PI / 4; cabeza.scale.set(1, 1, 0.8); cabeza.position.set(0, 3.12, -0.03); r.add(cabeza);
  caja(1.0, 0.24, 0.32, 0, 3.72, 0.38, claro); // ceja
  for (const sx of [-1, 1]) caja(0.3, 0.16, 0.05, sx * 0.25, 3.52, 0.46, oscuro); // cuencas
  caja(0.3, 1.0, 0.36, 0, 3.08, 0.46, claro, -0.08); // nariz
  caja(0.52, 0.1, 0.12, 0, 2.47, 0.5, oscuro); // boca
  caja(0.7, 0.32, 0.3, 0, 2.2, 0.36, claro); // mentón
  for (const sx of [-1, 1]) { caja(0.13, 1.05, 0.32, sx * 0.55, 3.1, 0.0, claro); caja(0.1, 1.3, 0.07, sx * 0.72, 1.15, 0.1, claro); caja(0.55, 0.08, 0.06, sx * 0.4, 0.6, 0.53, claro); } // orejas, brazos, manos
  if (pukao) { const pk = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.55, 0.55, 14), M("#ffffff", E.PAINT.rock("#9a4a32"))); pk.position.set(0, 4.5, -0.05); r.add(pk); }
  E.add(o); o.userData.r = r; return o;
}
/** palma chonta de Juan Fernández: tronco delgado y anillado, copa de hojas arqueadas */
function palmera(x, z, y, h, seed) {
  const gr = new THREE.Group(); gr.position.set(x, y - 0.1, z); gr.rotation.y = E.hash(seed, 1) * 6;
  const lean = (E.hash(seed, 2) - 0.5) * 0.16, tron = M("#ffffff", E.PAINT.bark("#7d7a5e"));
  const n = 5; for (let i = 0; i < n; i++) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.2 - i * 0.015, 0.24 - i * 0.015, h / n + 0.05, 8), tron); t.position.set(lean * i * h / n, h / n * (i + 0.5), 0); gr.add(t); }
  const top = new THREE.Vector3(lean * h, h, 0), hoja = M("#ffffff", E.PAINT.leaves("#3f7a2f"));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + E.hash(seed, i) * 0.3, up = i % 2 ? 0.3 : -0.3;
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.4, 2.8, 4, 1), hoja); f.scale.set(0.2, 1, 1.2);
    f.geometry.translate(0, 1.4, 0); f.position.copy(top); f.rotation.set(0, -a, 0); f.rotateZ(-(Math.PI / 2 - up)); gr.add(f);
  }
  return E.add(gr);
}
/** ahu: plataforma de piedra */
function ahu(x0, x1, z, d, hgt) {
  const y = Math.min(hG(x0, z), hG(x1, z), hG((x0 + x1) / 2, z)) - 0.6;
  E.tbox(x1 - x0, hgt + 0.6, d, M("#ffffff", E.PAINT.stone("#8b8478")), (x0 + x1) / 2, y, z, 0, 2);
  return y + hgt + 0.6;
}
/** letrero de madera con texto (se lee desde +z) */
function letrero(x, y, z, lines, yaw = 0, w = 2.3, h = 1.7, key = "l") {
  const gr = new THREE.Group(); gr.position.set(x, y, z); gr.rotation.y = yaw;
  const tex = E.ctex("letrero" + key, 768, 568, (gg, cw, ch) => {
    gg.fillStyle = "#c99a5e"; gg.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 5; i++) { gg.fillStyle = i % 2 ? "#c29256" : "#cfa266"; gg.fillRect(0, i * ch / 5, cw, ch / 5 - 4); gg.fillStyle = "#8a5f32"; gg.fillRect(0, (i + 1) * ch / 5 - 4, cw, 4); }
    gg.strokeStyle = "#5a3a1e"; gg.lineWidth = 22; gg.strokeRect(11, 11, cw - 22, ch - 22);
    gg.textAlign = "center"; gg.textBaseline = "middle"; gg.fillStyle = "#2f1d10";
    const tot = lines.reduce((a, l) => a + l[1] * 1.08, 0); let yy = ch / 2 - tot / 2;
    for (const [t, px] of lines) { let fs = px; gg.font = `bold ${fs}px DejaVu Sans, sans-serif`; while (gg.measureText(t).width > cw - 90) { fs -= 2; gg.font = `bold ${fs}px DejaVu Sans, sans-serif`; } gg.fillText(t, cw / 2, yy + px * 0.54); yy += px * 1.08; }
  }, false);
  const mad = M("#ffffff", E.PAINT.planks("#9a6a3a"));
  for (const px of [-w / 2 + 0.2, w / 2 - 0.2]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, h + 1.0, 7), M("#6b4a2a")); p.position.set(px, (h + 1.0) / 2, -0.17); gr.add(p); }
  const board = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.12), [mad, mad, mad, mad, M("#ffffff", tex), mad]); board.position.y = 1.0 + h / 2 - 0.2; gr.add(board);
  return E.add(gr);
}
/** cuerda: cilindro delgado entre dos puntos (se actualiza cada cuadro) */
function cuerda() { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 6), M("#c9a46a")); E.add(m); return m; }
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);
function tender(m, a, b) {
  _a.set(...a); _b.set(...b); const d = _b.clone().sub(_a), L = d.length();
  m.position.copy(_a).addScaledVector(d, 0.5); m.scale.set(1, Math.max(0.001, L), 1); m.quaternion.setFromUnitVectors(_up, d.normalize());
}

// el "caminar": cada paso = mecerse hacia un lado, girar sobre la esquina apoyada y avanzar
const PASO = 0.34, DUR = 22;
function mecer(f, pasos) {
  let rz = 0, yaw = 0, adv = 0;
  pasos.forEach((p0, i) => {
    const u = E.prog(f, p0, p0 + DUR), dir = i % 2 ? -1 : 1;
    if (f >= p0 && f < p0 + DUR) { rz = dir * 0.12 * Math.sin(Math.PI * u); yaw = dir * 0.13 * Math.sin(Math.PI * u); }
    adv += PASO * E.smooth(u);
  });
  return { rz, yaw, adv };
}
function poseMoai(m, base, st, hW = 0.75) {
  const r = m.userData.r; m.position.set(base[0], base[1] + Math.abs(Math.sin(st.rz)) * hW * 0.5, base[2] + st.adv);
  r.rotation.set(0, st.yaw, st.rz);
}

// ---------------------------------------------------------------- mundo
const AZ = -40, RX = 30, RZ0 = 30; // ahu principal (z), camino de la réplica (x, z inicial)
export function build() {
  W.mar = E.water(6000, 6000, 0, 0, -2600, "#2a86b4");
  E.terrain(700, 230, hG, M("#ffffff", E.PAINT.grass("#7aa64a")), 6, 0, 40);
  // Rano Raraku: el volcán cantera, con cabezas de moai en la ladera
  E.hill(-120, -60, 70, 38, M("#ffffff", E.PAINT.grass("#6f9a44")), 0);
  E.hill(-150, -110, 45, 52, M("#ffffff", E.PAINT.rock("#8a7a62")), 0);
  for (let i = 0; i < 9; i++) { const a = -0.2 + i * 0.16, d = 42 + 10 * E.hash(i, 3), x = -120 + Math.sin(a) * d, z = -60 + Math.cos(a) * d, y = 38 * Math.sqrt(Math.max(0, 1 - (d / 70) ** 2));
    moai(x, y - 2.2, z, 4.6 + 1.5 * E.hash(i, 4), "#7c7160", i, a * 0.6 + 0.3 * (E.hash(i, 5) - 0.5)); }
  // ahu principal con nueve moai mirando tierra adentro
  const top = ahu(-22, 22, AZ, 4.2, 1.2); W.ahuTop = top; W.fila = [];
  for (let i = 0; i < 9; i++) W.fila.push(moai(-18 + i * 4.5, top, AZ, 4.6 + 1.0 * E.hash(i, 9), ["#7c7160", "#6e6656", "#837562"][i % 3], i, 0, i === 2 || i === 6));
  // el más grande que se paró (~80 t), en su propio ahu
  const top2 = ahu(30, 40, AZ - 2, 4.8, 1.4); W.grande = moai(35, top2, AZ - 2, 10, "#756a58", 21, -0.15, false); W.grandeTop = top2;
  // moai repartidos por la isla
  for (let i = 0; i < 26; i++) { const x = -90 + E.hash(i, 31) * 200, z = -50 + E.hash(i, 32) * 150; if (Math.abs(x - RX) < 14 && z > 10) continue; if (Math.abs(z - AZ) < 8 && Math.abs(x) < 45) continue; if (Math.hypot(x + 30, z - 5) < 16) continue;
    moai(x, hG(x, z) - 0.2, z, 3.4 + 1.6 * E.hash(i, 33), "#7c7160", 40 + i, (E.hash(i, 34) - 0.5) * 2); }
  // pasto, piedras y arbustos
  const roca = M("#ffffff", E.PAINT.rock("#6f6a62"));
  for (let i = 0; i < 60; i++) { const x = -70 + E.hash(i, 51) * 150, z = -55 + E.hash(i, 52) * 120, r = 0.25 + 0.6 * E.hash(i, 53);
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), roca); m.position.set(x, hG(x, z) + r * 0.2, z); m.rotation.set(i, i * 2, 0); m.scale.y = 0.6; E.add(m); }
  for (let i = 0; i < 40; i++) { const x = -80 + E.hash(i, 61) * 170, z = -30 + E.hash(i, 62) * 110; if (Math.abs(x - RX) < 4) continue; E.tree(x, z, 0.8 + 0.5 * E.hash(i, 63), "arbusto", i, hG(x, z)); }
  for (const [x, z] of [[-60, 30], [-50, 44], [12, 60], [60, 20], [70, -10]]) E.tree(x, z, 1.4, "redondo", x, hG(x, z));
  for (let i = 0; i < 22; i++) { const x = -40 + E.hash(i, 71) * 110, z = -30 + E.hash(i, 72) * 90; if (Math.abs(x - RX) < 5 && z > 15) continue; if (Math.abs(z - AZ) < 7 && Math.abs(x) < 25) continue; if (Math.hypot(x + 30, z - 5) < 6) continue; palmera(x, z, hG(x, z), 5 + 3 * E.hash(i, 73), i); }
  // piedras sueltas al pie del ahu y pukao caídos
  for (let i = 0; i < 18; i++) { const x = -21 + i * 2.4 + E.hash(i, 81), z = AZ + 2.6 + E.hash(i, 82) * 1.2, r = 0.2 + 0.35 * E.hash(i, 83); const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), roca); m.position.set(x, hG(x, z) + r * 0.3, z); m.rotation.set(i, i, 0); E.add(m); }
  for (const [x, z] of [[-14, AZ + 5], [9, AZ + 6.5]]) { const pk = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 0.6, 14), M("#ffffff", E.PAINT.rock("#9a4a32"))); pk.rotation.z = Math.PI / 2; pk.position.set(x, hG(x, z) + 0.5, z); E.add(pk); }
  for (let i = 0; i < 9; i++) E.cloud(-900 + i * 230, 200 + E.hash(i, 2) * 80, -1300 - E.hash(i, 3) * 300, 150, i).traverse((o) => { o.castShadow = false; });

  // noche de la leyenda: fogata
  W.N = g(-30, 10);
  W.fuego = K.fuego(W.N[0] + 0.2, W.N[2] + 0.9, 0.7, false, W.N[1]);
  W.solo = moai(-31, hG(-31, -1), -1, 4.2, "#6e6656", 77, 0.25); // el moai que camina solo en la leyenda

  // 2012: camino de tierra, réplica y cuerdas
  const camino = M("#ffffff", E.PAINT.dirt("#a5875e"));
  for (let z = RZ0 - 12; z < RZ0 + 20; z += 2) E.tbox(4.5, 0.4, 2.05, camino, RX, hG(RX, z) - 0.36, z, 0, 2);
  W.replica = moai(RX, hG(RX, RZ0), RZ0, 3.2, "#9a968c", 90, 0);
  W.cuerdas = [cuerda(), cuerda(), cuerda()];
  W.meta = letrero(RX - 3.0, hG(RX - 3.0, RZ0 + 7), RZ0 + 7, [["100", 150], ["METROS", 96]], 0.35, 1.7, 1.5, "M");
  W.cartel = letrero(RX - 3.6, hG(RX - 3.6, RZ0 - 2), RZ0 - 2, [["RAPA NUI", 92], ["2012", 140]], 0.3, 1.8, 1.4, "R");
}

// ---------------------------------------------------------------- efectos 2D
const puff = (x, y, z, t, w = 1.4) => ({ key: "puff" + Math.round(t * 20), cw: 300, ch: 260, fx: (p) => fxPuff(p, t), x, y, z, w, h: w * 0.87, soft: true, center: true });
const burst = (x, y, z, t, w = 2.6, col = "#fff3b0") => ({ key: "burst" + col + Math.round(t * 24), cw: 500, ch: 500, fx: (p) => fxBurst(p, t, col), x, y, z, w, h: w, center: true, lit: false });
/** chispas de mana (brillos celestes alrededor del moai que camina solo) */
const mana = (x, y, z, f, i) => ({ key: "mana" + ((Math.floor(f / 3) + i) % 3), cw: 200, ch: 200, x, y, z, w: 0.5, h: 0.5, center: true, lit: false,
  fx: (p) => { const k = (Math.floor(f / 3) + i) % 3, r = 30 + k * 18; p.poly([[100, 100 - r], [112, 88], [100 + r, 100], [112, 112], [100, 100 + r], [88, 112], [100 - r, 100], [88, 88]], "#bff4ff", 0); } });

// ---------------------------------------------------------------- actores
const A = (f, P, outfit, seed, opts = {}, extra = {}) => {
  const id = E.idle(f, seed);
  return { x: P[0], y: P[1], z: P[2], outfit, seed, s: 0.85, bob: id.bob, ...extra,
    opts: { mode: "stand", expr: "neutral", blink: E.blinkAt(f, seed), tilt: id.tilt, headTilt: id.head, ...opts } };
};
const laughTilt = (f) => 5 * Math.sin(f / 2.2);

/** las 18 personas: 8 por cuerda lateral (izquierda y derecha) y 2 en la cuerda de atrás */
function equipo(f, m, base, st, { aparece = 0, tiro = 0, expr = "stern", cuerdasOn = [1, 1, 1] } = {}) {
  const actors = [], fx = [];
  const r = m.userData.r; m.updateMatrixWorld(true);
  const hd = (lx, ly, lz) => { const v = new THREE.Vector3(lx, ly, lz); r.localToWorld(v); return [v.x, v.y, v.z]; };
  const mx = base[0], mz = base[2] + st.adv;
  // anclajes en el cuello (coordenadas locales del moai de 4,6 de diseño)
  const anc = [hd(-0.6, 2.6, 0), hd(0.6, 2.6, 0), hd(0, 2.6, -0.4)];
  const lean = (side) => -10 - 10 * tiro * (side * st.rz > 0 ? 1 : 0.3);
  const fila = (side) => {
    const pts = [];
    for (let i = 0; i < 8; i++) { const x = mx + side * (1.9 + i * 0.5), z = mz - 0.5 + (i % 2) * 0.35; pts.push([x, hG(x, z), z]); }
    return pts;
  };
  const L = fila(-1), R = fila(1), B = [[mx - 0.25, 0, mz - 3.0], [mx + 0.2, 0, mz - 3.7]].map(([x, , z]) => [x, hG(x, z), z]);
  const grupos = [[L, -1], [R, 1]];
  let n = 0;
  for (const [pts, side] of grupos) pts.forEach((P, i) => {
    const k = E.back(E.prog(f, aparece + n * 0.8, aparece + n * 0.8 + 8), 2), seed = 100 + n; n++;
    if (k <= 0.01) return;
    actors.push({ x: P[0], y: P[1], z: P[2], outfit: EQ[(i + (side > 0 ? 3 : 0)) % EQ.length], seed, s: 0.82 * k, side: true, mirror: side < 0 ? false : true,
      opts: { mode: "march", stride: 0.35, phase: 0.12, expr, blink: E.blinkAt(f, seed), tilt: lean(side) * (side < 0 ? 1 : 1), headTilt: E.idle(f, seed).head } });
  });
  B.forEach((P, i) => {
    const k = E.back(E.prog(f, aparece + (16 + i) * 0.8, aparece + (16 + i) * 0.8 + 8), 2), seed = 116 + i;
    if (k <= 0.01) return;
    actors.push(A(f, P, EQ[(i + 1) % EQ.length], seed, { expr, facing: 0, look: 0 }, { s: 0.82 * k }));
  });
  // cuerdas: si nadie tira todavía, la punta queda en el suelo
  const fin = [L[7], R[7], B[1]], conGente = f >= aparece + 6;
  W.cuerdas.forEach((c, i) => {
    c.visible = cuerdasOn[i] > 0.01;
    const e = fin[i], end = conGente ? [e[0], e[1] + 0.95, e[2]] : [E.lerp(anc[i][0], e[0], 0.6 * cuerdasOn[i]), e[1] + 0.03, E.lerp(anc[i][2], e[2], 0.6 * cuerdasOn[i])];
    tender(c, anc[i], end);
  });
  return { actors, fx };
}

// ---------------------------------------------------------------- cuadro
export function frame(f) {
  const sh = shotAt(f), id = sh.id;
  let actors = [], fx = [];
  let cam, light = "mediodia", dof = { cInf: 0 }, flash = 0, shadow = [0, 0, 0, 20], bloom;
  W.mar.userData.flow(f, 0.0012, 0.003);
  W.fuego.userData.anim(f);
  const noche = id === 3;
  W.fuego.visible = noche; W.fuego.userData.luz.userData.dim = noche ? 1 : 0;
  W.solo.visible = noche;
  W.cuerdas.forEach((c) => { c.visible = false; });
  // la fila del ahu, quieta (el del centro da un paso en "caminando")
  W.fila.forEach((m, i) => { m.userData.r.rotation.set(0, 0, 0); m.position.set(-18 + i * 4.5, W.ahuTop, AZ); });
  // réplica en su lugar de partida
  const baseR = [RX, hG(RX, RZ0), RZ0];
  poseMoai(W.replica, baseR, { rz: 0, yaw: 0, adv: 0 });

  if (id === 1) {
    // Don Pancho frente al ahu: "estatuas de piedra que llegaron caminando"
    const P = g(-2, AZ + 6.5);
    const m4 = W.fila[4], st = mecer(f, [-8, 98]);
    m4.userData.r.rotation.set(0, st.yaw, st.rz); m4.position.set(0, W.ahuTop + Math.abs(Math.sin(st.rz)) * 0.4, AZ + st.adv);
    const mira = f >= 108;
    actors.push(A(f, P, E.DON_PANCHO, 4, {
      expr: f < 14 ? "shock" : f < 104 ? "grin" : "shock", look: mira || f < 14 ? -0.9 : 0.5, facing: mira || f < 14 ? -0.6 : 0.3,
      ...(f >= 18 && f < 96 ? { wave: 0.6 + 0.4 * Math.sin(f / 5) } : {}) }, { bob: E.idle(f, 4).bob + (f >= 106 && f < 116 ? 0.05 * Math.sin(E.prog(f, 106, 116) * Math.PI) : 0) }));
    if (f >= 104 && f < 118) fx.push(puff(0, W.ahuTop + 0.1, AZ + 1.2, (f - 104) / 14, 1.6));
    cam = E.camFromKeys([
      { f: 0, pos: [P[0] + 0.7, P[1] + 1.0, P[2] + 6.0], look: [P[0] + 1.0, P[1] + 2.6, P[2] - 3], fov: 46 },
      { f: 30, pos: [P[0] + 0.5, P[1] + 1.25, P[2] + 4.4], look: [P[0] + 0.5, P[1] + 2.1, P[2] - 3], fov: 44, ease: "out" },
      { f: 60, pos: [P[0] + 0.6, P[1] + 1.3, P[2] + 4.6], look: [P[0] + 0.6, P[1] + 2.15, P[2] - 3], fov: 44, ease: "lin" },
      { f: 100, pos: [P[0] + 1.6, P[1] + 1.8, P[2] + 10.5], look: [P[0] + 1.2, P[1] + 3.6, P[2] - 6], fov: 46, ease: "glide" },
      { f: 134, pos: [P[0] + 1.7, P[1] + 1.85, P[2] + 10.2], look: [P[0] + 1.3, P[1] + 3.7, P[2] - 6], fov: 46, ease: "lin" },
    ], f, { kicks: [{ f: 0, amp: 1.0 }, { f: 105, amp: 1.0 }] });
    if (f < 10) fx.push(puff(0, W.ahuTop + 0.1, AZ + 1.2, (f + 4) / 14, 1.6));
    dof = { at: [P[0], P[1] + 1.4, P[2]], cInf: E.lerp(6, 1, E.prog(f, 60, 100)) };
    light = "mediodia"; shadow = [P[0], P[1], P[2] - 3, 14];
  } else if (id === 2) {
    // casi mil moai... y el más grande pesa unas ochenta toneladas
    const G = W.grande.position;
    cam = E.camFromKeys([
      { f: 134, pos: [-34, 38, 80], look: [-8, 2, -40], fov: 48 },
      { f: 220, pos: [12, 12, 8], look: [28, 5, -40], fov: 46, ease: "glide" },
      { f: 252, pos: [G.x + 2.5, W.grandeTop + 1.0, G.z + 12], look: [G.x, W.grandeTop + 7.5, G.z], fov: 50, ease: "out" },
      { f: 289, pos: [G.x + 2.2, W.grandeTop + 0.9, G.z + 11], look: [G.x, W.grandeTop + 7.8, G.z], fov: 50, roll: 0.03, ease: "lin" },
    ], f, { kicks: [{ f: 252, amp: 1.2 }] });
    // dos visitantes chicos a los pies del gigante para dar escala
    actors.push(A(f, g(G.x - 1.2, G.z + 4.6), EQ[0], 31, { expr: f < 252 ? "smile" : "shock", look: -0.3 }));
    actors.push(A(f, g(G.x + 1.1, G.z + 5.0), EQ[3], 32, { expr: f < 252 ? "neutral" : "shock", look: 0.4, ...(f >= 254 ? { wave: 0.8 } : {}) }));
    flash = f < 140 ? 0.5 * (1 - (f - 134) / 6) : 0;
    dof = { at: [G.x, W.grandeTop + 3, G.z + 4.6], cInf: E.lerp(0, 4, E.prog(f, 230, 260)) };
    light = "mediodia"; shadow = f < 220 ? [0, 0, -20, 60] : [G.x, W.grandeTop, G.z + 3, 14];
  } else if (id === 3) {
    // la leyenda, de noche junto al fuego: los moai caminaban solos, movidos por el mana
    const N = W.N;
    actors.push(A(f, [N[0] - 0.9, N[1] + 0.05, N[2] + 0.2], RAPA_V, 51, { mode: "sit", expr: f < 337 ? "smile" : "grin", facing: 0.5, look: 0.6,
      ...(f >= 330 && f < 390 ? { wave: 0.5 + 0.4 * Math.sin(f / 4) } : {}) }));
    actors.push(A(f, [N[0] + 1.1, N[1] + 0.05, N[2] + 0.5], RAPA_M, 52, { mode: "sit", expr: "smile", facing: -0.4, look: -0.5 }));
    actors.push(A(f, [N[0] + 0.5, N[1] + 0.05, N[2] + 1.7], RAPA_N, 53, { mode: "sit", expr: f < 340 ? "neutral" : f < 385 ? "shock" : "grin", facing: -0.3, look: -0.8 }, { s: 0.8 }));
    // el moai camina solo al fondo
    const st = mecer(f, [326, 348, 370]);
    const bS = [-31, hG(-31, -1), -1];
    W.solo.position.set(bS[0] + st.adv * 0.9, bS[1] + Math.abs(Math.sin(st.rz)) * 0.35, bS[2] + st.adv * 0.35);
    W.solo.userData.r.rotation.set(0, st.yaw, st.rz);
    if (f >= 320) for (let i = 0; i < 6; i++) { const a = f / 9 + i * 1.05, rr = 1.3 + 0.3 * Math.sin(f / 7 + i); fx.push(mana(W.solo.position.x + Math.cos(a) * rr, W.solo.position.y + 1.2 + i * 0.55, W.solo.position.z + Math.sin(a) * rr * 0.6, f, i)); }
    if (f >= 383 && f < 399) fx.push(burst(W.solo.position.x, W.solo.position.y + 3.4, W.solo.position.z + 0.5, (f - 383) / 16, 3.0, "#bff4ff"));
    cam = E.camFromKeys([
      { f: 289, pos: [N[0] + 0.6, N[1] + 1.1, N[2] + 5.4], look: [N[0] + 0.1, N[1] + 0.9, N[2]], fov: 44 },
      { f: 330, pos: [N[0] + 0.4, N[1] + 1.5, N[2] + 7.2], look: [N[0] - 0.4, N[1] + 2.0, N[2] - 5], fov: 46, ease: "glide" },
      { f: 400, pos: [N[0] + 0.3, N[1] + 1.55, N[2] + 7.6], look: [N[0] - 0.3, N[1] + 2.2, N[2] - 6], fov: 46, ease: "lin" },
    ], f, { kicks: [{ f: 337, amp: 0.5 }, { f: 359, amp: 0.5 }] });
    if (f >= 359 && f < 384) cam = E.camFromKeys([ // el niño, con la boca abierta, y el moai detrás
      { f: 359, pos: [N[0] + 0.75, N[1] + 0.75, N[2] + 3.6], look: [N[0] + 0.1, N[1] + 1.9, N[2] - 2], fov: 42 },
      { f: 384, pos: [N[0] + 0.7, N[1] + 0.8, N[2] + 3.3], look: [N[0] + 0.0, N[1] + 2.0, N[2] - 2], fov: 42, ease: "lin" },
    ], f, { kicks: [{ f: 359, amp: 0.6 }] });
    flash = f < 296 ? 0.6 * (1 - (f - 289) / 7) : 0;
    dof = { at: [N[0], N[1] + 1, N[2] + 0.5], cInf: f < 315 ? 8 : E.lerp(8, 3, E.prog(f, 315, 340)) };
    light = "noche"; shadow = [N[0], N[1], N[2] - 3, 12];
  } else if (id === 4) {
    // por siglos, los de afuera se rieron
    const P = g(-9, AZ + 7.0);
    const rie = f >= 440;
    actors.push(A(f, [P[0] - 0.95, P[1], P[2] + 0.3], CAPI, 61, { expr: f < 440 ? "smile" : f < 457 ? "laugh" : f < 476 ? "grin" : "laugh", facing: 0.3, look: 0.4,
      ...(f >= 457 && f < 476 ? { wave: 0.4 + 0.3 * Math.sin(f / 3) } : {}), headTilt: rie && (f < 457 || f >= 476) ? laughTilt(f) : E.idle(f, 61).head }));
    actors.push(A(f, [P[0] + 0.75, P[1], P[2] - 0.2], MARI[0], 62, { expr: rie ? "laugh" : "grin", facing: -0.3, look: -0.4, headTilt: rie ? laughTilt(f + 3) : E.idle(f, 62).head,
      ...(f >= 444 ? { wave: 0.8 + 0.2 * Math.sin(f / 2.5) } : {}) }, { s: 0.83 }));
    actors.push(A(f, [P[0] + 0.1, P[1], P[2] - 1.2], MARI[1], 63, { expr: rie ? "laugh" : "smile", look: 0.2, headTilt: rie ? laughTilt(f + 6) : E.idle(f, 63).head }, { s: 0.83 }));
    if (f >= 483 && f < 495) fx.push(puff(P[0] + 0.2, P[1] + 0.1, P[2] + 0.2, (f - 483) / 12, 1.2));
    cam = E.camFromKeys([
      { f: 400, pos: [P[0] + 3.5, P[1] + 2.2, P[2] + 9], look: [P[0] - 0.5, P[1] + 2.6, P[2] - 6], fov: 46 },
      { f: 444, pos: [P[0] + 0.2, P[1] + 1.4, P[2] + 4.8], look: [P[0] - 0.1, P[1] + 2.1, P[2] - 1], fov: 44, ease: "glide" },
      { f: 457, pos: [P[0] + 0.2, P[1] + 1.4, P[2] + 4.8], look: [P[0] - 0.1, P[1] + 2.1, P[2] - 1], fov: 44 },
      { f: 466, pos: [P[0] + 2.6, P[1] + 1.4, P[2] - 1.8], look: [-9, W.ahuTop + 3.4, AZ], fov: 40, ease: "out" },
      { f: 480, pos: [P[0] + 2.6, P[1] + 1.4, P[2] - 2.0], look: [-9, W.ahuTop + 3.5, AZ], fov: 40, ease: "lin" },
      { f: 488, pos: [P[0] + 0.15, P[1] + 1.35, P[2] + 4.4], look: [P[0] - 0.1, P[1] + 2.05, P[2] - 1], fov: 44, ease: "out" },
      { f: 495, pos: [P[0] + 0.15, P[1] + 1.35, P[2] + 4.3], look: [P[0] - 0.1, P[1] + 2.05, P[2] - 1], fov: 44, roll: -0.03, ease: "lin" },
    ], f, { kicks: [{ f: 444, amp: 0.7 }, { f: 488, amp: 0.8 }] });
    dof = { at: P, cInf: E.lerp(1, 8, E.prog(f, 420, 450)) };
    light = "tarde"; shadow = [P[0], P[1], P[2], 12];
  } else if (id === 5 || id === 6) {
    // 2012: la réplica, tres cuerdas, dieciocho personas, de lado a lado... y camina
    const pasos = id === 5 ? [685] : [715, 737, 759, 781];
    const st = id === 5 ? mecer(f, pasos) : (() => { const q = mecer(f, pasos); return q; })();
    poseMoai(W.replica, baseR, st);
    const on = [E.back(E.prog(f, 618, 626)), E.back(E.prog(f, 626, 634)), E.back(E.prog(f, 632, 640))];
    const tiro = id === 6 ? 1 : E.prog(f, 680, 690);
    const eq = equipo(f, W.replica, baseR, st, { aparece: id === 5 ? 655 : -100, tiro, expr: id === 6 ? "grin" : f < 685 ? "smile" : "stern", cuerdasOn: id === 6 ? [1, 1, 1] : on });
    actors.push(...eq.actors); fx.push(...eq.fx);
    const mz = baseR[2] + st.adv, my = baseR[1];
    if (id === 5) {
      // dos arqueólogos junto a la réplica antes de que llegue el equipo
      if (f < 660) {
        actors.push(A(f, [RX - 1.3, hG(RX - 1.3, mz + 1.4), mz + 1.4], EQ[1], 71, { expr: f < 560 ? "smile" : "grin", look: 0.6, facing: 0.4, ...(f >= 560 && f < 600 ? { wave: 0.6 + 0.3 * Math.sin(f / 4) } : {}) }));
        actors.push(A(f, [RX + 1.4, hG(RX + 1.4, mz + 1.1), mz + 1.1], EQ[4], 72, { expr: "smile", look: -0.6, facing: -0.4 }));
      }
      if (f >= 558 && f < 574) fx.push(burst(RX, my + 1.8, mz + 0.6, (f - 558) / 16, 3.4, "#ffffff"));
      if (f >= 655 && f < 672) for (const sd of [-1, 1]) fx.push(puff(RX + sd * 4.3, my + 0.2, mz - 0.3, (f - 655) / 17, 3.0));
      cam = E.camFromKeys([
        { f: 495, pos: [RX + 1.5, my + 1.6, mz + 7.5], look: [RX, my + 1.7, mz], fov: 46 },
        { f: 600, pos: [RX + 1.2, my + 1.7, mz + 8.2], look: [RX, my + 1.8, mz], fov: 46, ease: "lin" },
        { f: 650, pos: [RX + 2, my + 6, mz + 17], look: [RX, my + 1.2, mz - 1], fov: 50, ease: "glide" },
        { f: 715, pos: [RX + 1.6, my + 5.2, mz + 15], look: [RX, my + 1.4, mz - 1], fov: 50, ease: "lin" },
      ], f, { kicks: [{ f: 700, amp: 0.6 }] });
      flash = f < 503 ? 1 - (f - 495) / 8 : 0;
      dof = { at: [RX, my + 1.4, mz], cInf: E.lerp(6, 1, E.prog(f, 600, 650)) };
      light = "manana"; shadow = [RX, my, mz, 14];
    } else {
      // paso a paso: cien metros en cuarenta minutos (cámara de costado que acompaña)
      cam = E.camFromKeys([
        { f: 715, pos: [RX + 6.5, my + 2.6, mz + 7.5], look: [RX, my + 1.7, mz], fov: 46 },
        { f: 811, pos: [RX + 5.2, my + 2.2, mz + 6.0], look: [RX + 0.6, my + 1.6, mz + 1.5], fov: 46, ease: "lin" },
      ], f, { kicks: [{ f: 737, amp: 0.5 }, { f: 759, amp: 0.5 }, { f: 781, amp: 0.5 }] });
      if (f >= 757 && f < 784) cam = E.camFromKeys([ // contrapicado a ras de suelo: el moai avanza hacia la cámara
        { f: 757, pos: [RX + 1.6, my + 0.35, mz + 4.2], look: [RX, my + 2.3, mz], fov: 52 },
        { f: 784, pos: [RX + 1.5, my + 0.3, mz + 3.6], look: [RX, my + 2.4, mz], fov: 52, ease: "lin" },
      ], f, { kicks: [{ f: 759, amp: 0.9 }, { f: 781, amp: 0.9 }] });
      for (const p0 of pasos) if (f >= p0 + 18 && f < p0 + 30) fx.push(puff(RX + 0.2, my + 0.05, mz + 0.5, (f - p0 - 18) / 12, 1.5));
      if (f >= 784 && f < 800) fx.push(burst(W.meta.position.x, W.meta.position.y + 2, W.meta.position.z, (f - 784) / 16, 2.6));
      dof = { at: [RX, my + 1.4, mz], cInf: 5 };
      light = ["manana", "mediodia", E.prog(f, 715, 811)]; shadow = [RX, my, mz, 12];
    }
  } else if (id === 7) {
    // "la leyenda tenía razón"... solo se le olvidó mencionar a los dieciocho tirando las cuerdas
    const pasos = [826, 848, 932];
    const st = mecer(f, pasos), base = [RX, hG(RX, RZ0 + 1.5), RZ0 + 1.5];
    poseMoai(W.replica, base, st);
    const mz = base[2] + st.adv, my = base[1];
    const P = [RX + 1.25, hG(RX + 1.25, mz + 1.4), mz + 1.4];
    const reve = f >= 871, risa = f >= 936;
    actors.push(A(f, P, E.DON_PANCHO, 4, {
      expr: f < 835 ? "smile" : f < 871 ? "grin" : f < 936 ? "smile_closed" : "laugh", look: f < 871 ? -0.7 : 0.6, facing: f < 871 ? -0.4 : 0.3,
      ...(f >= 838 && f < 868 ? { wave: 0.6 + 0.35 * Math.sin(f / 4) } : {}), headTilt: risa ? laughTilt(f) : E.idle(f, 4).head }));
    const eq = equipo(f, W.replica, base, st, { aparece: -100, tiro: f >= 926 ? 1 : 0.3, expr: f < 930 ? "pained" : f < 940 ? "stern" : "dazed" });
    actors.push(...eq.actors);
    if (f >= 934 && f < 950) fx.push(puff(RX, my + 0.05, mz + 0.6, (f - 934) / 16, 2.2));
    cam = E.camFromKeys([
      { f: 811, pos: [RX + 0.75, my + 1.2, mz + 6.6], look: [RX + 0.6, my + 2.3, mz + 0.5], fov: 44 },
      { f: 850, pos: [RX + 0.9, my + 1.15, mz + 5.4], look: [RX + 0.7, my + 2.25, mz + 0.5], fov: 44, ease: "out" },
      { f: 871, pos: [RX + 0.85, my + 1.15, mz + 5.2], look: [RX + 0.7, my + 2.2, mz + 0.5], fov: 44, ease: "lin" },
      { f: 905, pos: [RX + 0.9, my + 4.2, mz + 13.5], look: [RX + 0.3, my + 1.3, mz - 0.5], fov: 56, ease: "out" },
      { f: 950, pos: [RX + 0.8, my + 3.9, mz + 12.8], look: [RX + 0.3, my + 1.35, mz - 0.5], fov: 56, roll: 0.03, ease: "glide" },
    ], f, { kicks: [{ f: 850, amp: 0.5 }, { f: 934, amp: 1.1 }] });
    flash = f < 818 ? 0.6 * (1 - (f - 811) / 7) : 0;
    dof = { at: P, cInf: reve ? E.lerp(8, 1, E.prog(f, 871, 895)) : 8 };
    light = "tarde"; shadow = [RX, my, mz, reve ? 16 : 8];
  }
  return { cam, light, actors, fx, dof, flash, shadow, ...(bloom !== undefined ? { bloom } : {}) };
}
