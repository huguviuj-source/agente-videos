// Prueba de detalle (pedido de martin 2026-12-13: más detalle en montañas, animales, ropa y suelos, comparado con RicksClips).
// Escenarios lejos entre sí: Andes con nieve, sur verde con bosque y lago, desierto con estratos, volcán.
import * as E from "/motor/web/engine.js";
import * as K from "/motor/web/kit3d.js";
import * as S from "/motor/web/suelos.js";
const { THREE } = E;

export const LOOK = "suave";
export const EXPO = 1.25;
export const TOTAL = 480;
export const CUES = [];
export const MUSIC = { bpm: 100, stop: 99, drone: false };
const M = (c, map, o) => K.mate(c, map, o);
const A = [0, 0], B = [9000, 0], C = [0, 9000], D = [9000, 9000];
const piso = (o, c, tile = 2.2) => { const t = S.util.T.pastoD(c); const m = S.util.std({ map: t.map, bumpMap: t.bump, bumpScale: 0.6 }); t.map.repeat.set(1, 1);
  const g = new THREE.PlaneGeometry(3000, 3000, 1, 1).rotateX(-Math.PI / 2), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 3000 / tile, uv.getY(i) * 3000 / tile);
  const p = new THREE.Mesh(g, m); p.position.set(o[0], -0.02, o[1]); p.receiveShadow = true; E.root.add(p); };
const pisoT = (o, col) => { const t = S.util.T.tierra(col); const g = new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 700, uv.getY(i) * 700);
  const p = new THREE.Mesh(g, S.util.std({ map: t.map, bumpMap: t.bump, bumpScale: 2 })); p.position.set(o[0], -0.02, o[1]); p.receiveShadow = true; E.root.add(p); };

export function build() {
  // ---- A: Andes con nieve, cerros con espinos al medio, potrero adelante, nubes
  { const [x, z] = A; S.llano(x, z - 600, 3000, 3000, { tipo: "pasto", seed: 1, ondas: 6, foco: [x, z, 60] });
    S.cordillera(x - 1100, z - 1150, x + 1100, z - 1250, { picos: 7, alto: 520, ancho: 560, tipo: "andes", seed: 3 });
    S.montana(x - 380, z - 520, 300, 170, "cerro", { seed: 5 }); S.montana(x + 330, z - 480, 280, 150, "cerro", { seed: 6 });
    S.pasto(x, z + 4, 40, 26, { alto: 0.3, foco: [x, z + 8, 10], seed: 7, base: false });
    S.cerco(x - 30, z - 6, x + 30, z - 6, { tipo: "alambre" });
    S.arbol(x + 9, z - 2, 1.2, 4);
    for (let i = 0; i < 7; i++) E.cloud(x - 900 + i * 300, 420 + E.hash(i, 2) * 120, z - 900 - E.hash(i, 3) * 300, 200, i); }
  // ---- B: sur verde, bosque y lago
  { const [x, z] = B; S.llano(x, z - 600, 3000, 3000, { tipo: "pasto", seed: 2 });
    const lago = E.water(1400, 700, x, 0.05, z - 420, "#2f6f8f"); W.lago = lago;
    S.montana(x - 420, z - 900, 520, 380, "verde", { seed: 11 }); S.montana(x + 300, z - 1000, 600, 460, "verde", { seed: 12 });
    S.montana(x + 50, z - 1500, 700, 900, "andes", { seed: 13, nieve: 0.5 });
    S.pasto(x, z + 6, 40, 30, { alto: 0.26, foco: [x, z + 10, 10], seed: 14, base: false });
    S.arbol(x - 8, z - 4, 1.3, 9); S.arbol(x + 12, z - 10, 1.1, 10);
    for (let i = 0; i < 6; i++) E.cloud(x - 800 + i * 320, 380 + E.hash(i, 5) * 100, z - 1100, 220, 10 + i); }
  // ---- C: desierto con estratos (norte)
  { const [x, z] = C; S.llano(x, z - 600, 3000, 3000, { tipo: "tierra", color: "#c48a58", seed: 3, ondas: 4, foco: [x, z, 60] });
    S.montana(x - 300, z - 600, 380, 220, "desierto", { seed: 21 }); S.montana(x + 280, z - 700, 420, 300, "desierto", { seed: 22 });
    S.cordillera(x - 1200, z - 1400, x + 1200, z - 1500, { picos: 6, alto: 650, ancho: 600, tipo: "andes", seed: 23, nieve: 0.75 });
    S.tierra(x, z + 4, 40, 30, { color: "#c48a58", huellas: false, seed: 24 }); }
  // ---- D: volcán con lago
  { const [x, z] = D; S.llano(x, z - 600, 3000, 3000, { tipo: "pasto", seed: 4 });
    E.water(2200, 900, x, 0.05, z - 500, "#2a6a90");
    S.montana(x, z - 1300, 900, 700, "volcan", { seed: 31 });
    S.montana(x - 700, z - 950, 420, 260, "verde", { seed: 32 }); S.montana(x + 750, z - 1000, 460, 300, "verde", { seed: 33 });
    S.pasto(x, z + 6, 40, 30, { alto: 0.26, foco: [x, z + 10, 10], seed: 34, base: false });
    for (let i = 0; i < 5; i++) E.cloud(x - 700 + i * 350, 520 + E.hash(i, 8) * 120, z - 1200, 240, 30 + i); }
}
const W = {};
const SHOTS = [
  { a: 0, b: 120, o: A, light: "mediodia", keys: [{ f: 0, pos: [0, 6, 40], look: [0, 160, -1000], fov: 50 }, { f: 120, pos: [6, 9, 30], look: [20, 170, -1000], fov: 48, ease: "lin" }] },
  { a: 120, b: 240, o: B, light: "tarde", keys: [{ f: 120, pos: [9000, 8, 40], look: [9000, 200, -1100], fov: 50 }, { f: 240, pos: [9010, 12, 30], look: [9020, 210, -1100], fov: 48, ease: "lin" }] },
  { a: 240, b: 360, o: C, light: "manana", keys: [{ f: 240, pos: [0, 6, 9040], look: [0, 150, 8300], fov: 50 }, { f: 360, pos: [-8, 9, 9030], look: [-10, 160, 8300], fov: 48, ease: "lin" }] },
  { a: 360, b: 480, o: D, light: "atardecer", keys: [{ f: 360, pos: [9000, 8, 9040], look: [9000, 260, 7700], fov: 50 }, { f: 480, pos: [9012, 14, 9030], look: [9010, 270, 7700], fov: 48, ease: "lin" }] },
];
export function frame(f) {
  const r = Math.round(f), sh = SHOTS.find((s) => r >= s.a && r < s.b) || SHOTS[SHOTS.length - 1];
  if (W.lago) W.lago.userData.flow(f, 0.0006, 0.0015);
  const cam = E.camFromKeys(sh.keys, f, { creep: 0.01 });
  return { cam, actors: [], light: sh.light, shadow: [sh.o[0], 0, sh.o[1] - 10, 40], dof: { cInf: 0 } };
}
