// Antes y después (pedido de martin 2026-12-13): mismo plano con los diseños de antes y con los nuevos
// (montañas, nubes, agua y suelo; animales; ropa por oficio). Los rótulos ANTES / DESPUÉS se ponen con ffmpeg.
import * as E from "/motor/web/engine.js";
import * as K from "/motor/web/kit3d.js";
import * as S from "/motor/web/suelos.js";
import * as AN from "/motor/web/animales.js";
const { THREE } = E;
export const LOOK = "suave";
export const EXPO = 1.25;
export const TOTAL = 600;
export const CUES = [];
export const MUSIC = { bpm: 100, stop: 99, drone: false };
const M = (c, map, o) => K.mate(c, map, o);
const W = { an: [] };
const P1 = [0, 0], P2 = [9000, 0], A1 = [0, 9000], A2 = [9000, 9000], R1 = [0, -9000], R2 = [9000, -9000];
/** llama como se hacía antes (esferas y cilindros) */
function llamaVieja(x, z, yaw, seed) {
  const gr = new THREE.Group(); gr.position.set(x, 0, z); gr.rotation.y = yaw;
  const lana = M(["#efe6d6", "#8a5a3a", "#d8c8a8", "#4a3424"][seed % 4], null, { roughness: 1 });
  const cu = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 10), lana); cu.scale.set(1.5, 0.9, 0.9); cu.position.y = 1.0; gr.add(cu);
  const cue = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, 0.9, 10), lana); cue.position.set(0.55, 1.55, 0); cue.rotation.z = -0.2; gr.add(cue);
  const ca = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), lana); ca.scale.set(1.5, 1, 1); ca.position.set(0.72, 2.0, 0); gr.add(ca);
  for (const sz of [-1, 1]) { const o = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.22, 6), lana); o.position.set(0.66, 2.2, sz * 0.08); gr.add(o); }
  for (const [px, pz] of [[0.45, 0.2], [0.45, -0.2], [-0.45, 0.2], [-0.45, -0.2]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.75, 6), lana); p.position.set(px, 0.38, pz); gr.add(p); }
  return E.add(gr);
}
const pisoViejo = (o, c = "#6fae4a") => E.terrain(2400, 8, () => 0, M("#ffffff", E.PAINT.grass(c)), 6, o[0], o[1] - 600);
function paisajeViejo([x, z]) {
  pisoViejo([x, z]); E.water(1400, 500, x, 0.05, z - 380, "#3a86b4");
  const roca = M("#ffffff", E.PAINT.rock("#8c847a"));
  for (let i = 0; i < 6; i++) E.mountain(x - 1000 + i * 400, z - 1150 - E.hash(i, 3) * 200, 300 + 80 * E.hash(i, 4), 420 + 160 * E.hash(i, 5), roca, 0.3, i);
  E.mountain(x - 380, z - 700, 260, 160, M("#ffffff", E.PAINT.grass("#7a9a48")), 0, 7); E.mountain(x + 360, z - 720, 280, 150, M("#ffffff", E.PAINT.grass("#7a9a48")), 0, 8);
  for (let i = 0; i < 7; i++) E.cloud(x - 900 + i * 300, 420 + E.hash(i, 2) * 120, z - 900, 200, i);
  for (let i = 0; i < 14; i++) E.tree(x - 40 + i * 6 + E.hash(i, 9) * 3, z - 26 - E.hash(i, 8) * 20, 1.4, "pino", i);
}
function paisajeNuevo([x, z]) {
  S.llano(x, z - 600, 2400, 2400, { tipo: "pasto", seed: 3 }); E.water(1400, 500, x, 0.05, z - 380, "#3a86b4");
  S.cordillera(x - 1100, z - 1150, x + 1100, z - 1300, { picos: 7, alto: 560, ancho: 560, tipo: "andes", seed: 3 });
  S.montana(x - 380, z - 700, 300, 170, "verde", { seed: 5 }); S.montana(x + 360, z - 720, 320, 160, "cerro", { seed: 6 });
  for (let i = 0; i < 7; i++) E.cloud(x - 900 + i * 300, 420 + E.hash(i, 2) * 120, z - 900, 200, i);
  for (let i = 0; i < 14; i++) E.tree(x - 40 + i * 6 + E.hash(i, 9) * 3, z - 26 - E.hash(i, 8) * 20, 1.4, "pino", i);
  S.pasto(x, z + 4, 40, 26, { alto: 0.26, foco: [x, z + 8, 10], seed: 7, base: false });
}
export function build() {
  const guard = { ...E.MEJORAS }; for (const k of ["mountain", "cloud", "water"]) delete E.MEJORAS[k];
  paisajeViejo(P1);
  pisoViejo(A1, "#8aa04e"); E.mountain(A1[0] - 200, A1[1] - 600, 300, 380, M("#ffffff", E.PAINT.rock("#8c847a")), 0.3, 2); E.mountain(A1[0] + 260, A1[1] - 700, 320, 420, M("#ffffff", E.PAINT.rock("#8c847a")), 0.3, 3);
  [[0, 0, 0.4], [2.2, -0.8, -0.3], [4.4, 0.2, 0.2]].forEach(([dx, dz, a], i) => llamaVieja(A1[0] + dx, A1[1] + dz, a, i));
  pisoViejo(R1, "#8aa04e");
  Object.assign(E.MEJORAS, guard);
  paisajeNuevo(P2);
  S.llano(A2[0], A2[1] - 600, 2400, 2400, { tipo: "seco", seed: 4 }); S.pasto(A2[0] + 2, A2[1] + 2, 30, 12, { alto: 0.14, seed: 4, base: false });
  S.montana(A2[0] - 200, A2[1] - 600, 360, 380, "andes", { seed: 12 }); S.montana(A2[0] + 260, A2[1] - 700, 380, 420, "andes", { seed: 13 });
  W.an = [AN.animal("llama", A2[0], A2[1], { yaw: 0.4, seed: 1, color: 0, adornos: true }), AN.animal("guanaco", A2[0] + 2.2, A2[1] - 0.8, { yaw: -0.3, seed: 2 }),
    AN.animal("alpaca", A2[0] + 4.4, A2[1] + 0.2, { yaw: 0.2, seed: 3, color: 1 }), AN.animal("caballo", A2[0] + 7, A2[1] - 1.5, { yaw: -0.5, seed: 4, color: 0 })];
  S.llano(R2[0], R2[1] - 600, 2400, 2400, { tipo: "pasto", seed: 5 }); S.pasto(R2[0], R2[1] + 2, 20, 10, { alto: 0.12, seed: 5, base: false });
  for (const o of [R1, R2]) { S.cerco(o[0] - 8, o[1] - 3, o[0] + 8, o[1] - 3, { tipo: "alambre" }); for (let i = 0; i < 4; i++) E.cloud(o[0] - 300 + i * 220, 300, o[1] - 600, 160, i); }
  S.cordillera(R2[0] - 500, R2[1] - 700, R2[0] + 600, R2[1] - 760, { picos: 5, alto: 380, ancho: 460, tipo: "andes", seed: 2 });
  { const guard2 = { ...E.MEJORAS }; delete E.MEJORAS.mountain; delete E.MEJORAS.cloud; for (let i = 0; i < 5; i++) E.mountain(R1[0] - 500 + i * 250, R1[1] - 730, 230, 380, M("#ffffff", E.PAINT.rock("#8c847a")), 0.3, i); Object.assign(E.MEJORAS, guard2); }
}
const VIEJA = [{ jacket: "#c9b48a", hat: "cap", cap: "#8a6a3a", tela: false }, { jacket: "#e0782c", hat: "helmet", cap: "#f2c230", tela: false }, { jacket: "#f6f6f2", hat: "hair", hair: "#3a2a20", tela: false }];
const NUEVA = [E.OFICIOS.arqueologo, E.OFICIOS.minero, E.OFICIOS.medico];
const SH = [
  { o: P1, cam: (u) => ({ pos: [0 + u * 6, 7 + u * 2, 40], look: [0 + u * 10, 170, -1000], fov: 50 }) },
  { o: P2, cam: (u) => ({ pos: [9000 + u * 6, 7 + u * 2, 40], look: [9000 + u * 10, 170, -1000], fov: 50 }) },
  { o: A1, cam: (u) => ({ pos: [A1[0] + 1.2 + u * 2.4, 1.7, A1[1] + 8.6], look: [A1[0] + 1.6 + u * 2.4, 1.0, A1[1] - 0.4], fov: 44 }) },
  { o: A2, cam: (u) => ({ pos: [A2[0] + 1.2 + u * 2.4, 1.7, A2[1] + 8.6], look: [A2[0] + 1.6 + u * 2.4, 1.0, A2[1] - 0.4], fov: 44 }) },
  { o: R1, cam: (u) => ({ pos: [R1[0] - 1.2 + u * 2.4, 1.4, R1[1] + 6.2], look: [R1[0] - 1.2 + u * 2.4, 1.2, R1[1]], fov: 40 }) },
  { o: R2, cam: (u) => ({ pos: [R2[0] - 1.2 + u * 2.4, 1.4, R2[1] + 6.2], look: [R2[0] - 1.2 + u * 2.4, 1.2, R2[1]], fov: 40 }) },
];
export function frame(f) {
  const k = Math.max(0, Math.min(5, Math.floor(f / 100))), u = Math.max(0, f - k * 100) / 100, sh = SH[k], c = sh.cam(u);
  W.an.forEach((a, i) => { a.userData.anim(f, { modo: ["camina", "quieto", "come", "quieto"][i] }); });
  if (W.an[0]) W.an[0].position.x = A2[0] - 1.2 + ((f % 300) / 300) * 1.6;
  const actors = [];
  if (k >= 4) { const L = k === 4 ? VIEJA : NUEVA; L.forEach((ou, i) => { const sd = 20 + i, id = E.idle(f, sd);
    actors.push({ x: sh.o[0] - 1.5 + i * 1.5, y: 0, z: sh.o[1], outfit: ou, seed: sd, s: 0.85, bob: id.bob, opts: { mode: "stand", expr: i === 1 ? "grin" : "neutral", blink: E.blinkAt(f, sd), tilt: id.tilt, headTilt: id.head, prop: i === 0 ? "lupa" : i === 1 ? "linterna" : null } }); }); }
  if (k === 2 || k === 3) { const id = E.idle(f, 4); actors.push({ x: sh.o[0] - 1.4, y: 0, z: sh.o[1] + 1.2, outfit: E.DON_PANCHO, seed: 4, s: 0.85, bob: id.bob, opts: { mode: "stand", expr: "grin", blink: E.blinkAt(f, 4), tilt: id.tilt, headTilt: id.head } }); }
  return { cam: c, actors, light: "mediodia", shadow: [c.pos[0], 0, sh.o[1], k < 2 ? 40 : 10], dof: { cInf: 0 } };
}
