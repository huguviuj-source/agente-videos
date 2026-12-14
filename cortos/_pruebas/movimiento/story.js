// Prueba de movimiento (pedido de martin 2026-12-14: "mejorar el movimiento de los personajes, busca referencias"):
// A) Don Pancho camina, arranca y frena suave (E.paso), queda vivo (E.vivo: respira, mira, cambia el peso), se sorprende y asiente.
// B) gestos con anticipación y rebote (E.gesto): salto, risa, giro, golpe, enojo.
// P) pose a pose (como Ricks): conversación donde las poses cambian rápido y se sostienen, con manos que hacen cosas
//    (mano en la cintura, explicar, señalar, brazos cruzados, mano al mentón, encogerse, mano a la boca, manos a la cabeza, celebrar).
// C) animales de una sola pieza con pisadas reales (paso, trote, pasto) junto a un personaje que camina al ritmo de la llama, y un cóndor.
import * as E from "/motor/web/engine.js";
import * as S from "/motor/web/suelos.js";
import * as AN from "/motor/web/animales.js";
export const LOOK = "suave";
export const EXPO = 1.25;
export const TOTAL = 600;
export const CUES = [];
export const MUSIC = { bpm: 100, stop: 99, drone: false };
const W = {};
export function build() {
  S.llano(0, -200, 900, 700, { tipo: "pasto", seed: 3 });
  S.pasto(-14, -6, 60, 9, { seed: 5 });
  S.cordillera(-500, -700, 700, -760, { picos: 5, alto: 380, ancho: 460, tipo: "andes", seed: 2 });
  for (let i = 0; i < 5; i++) E.cloud(-300 + i * 220, 300, -600, 160, i);
  for (const [x, z] of [[-9, -9], [-3, -11], [6, -10], [12, -12], [18, -9], [26, -11]]) E.tree(x, z, 1 + 0.2 * Math.sin(x), "redondo", Math.round(x + 40));
  W.llama = AN.animal("llama", 0, -1.2, { seed: 1, color: 0, adornos: true });
  W.caballo = AN.animal("caballo", 0, -3.4, { seed: 5, color: 1 });
  W.perro = AN.animal("perro", 0, 1.4, { seed: 8, color: 0 });
  W.oveja = AN.animal("oveja", 0, -2.6, { seed: 7, color: 1 });
  W.oveja2 = AN.animal("oveja", 0, -3.0, { seed: 9, color: 0, yaw: 2.6 });
  W.alpaca = AN.animal("alpaca", 0, -1.8, { seed: 2, color: 1, yaw: -0.6 });
  W.condor = AN.condor(0, 9, -6, { yaw: 0, s: 1.2 });
}
const V = (f, s, k = 1) => E.vivo(f, s, k);
const carta = (x, z, outfit, seed, g, opts = {}, extra = {}) => ({ x, y: 0, z, outfit, seed, s: 0.85, bob: g.bob ?? 0, sq: g.sq ?? 0, roll: g.roll ?? 0, sx: g.sx ?? 1, ...extra,
  opts: { mode: "stand", expr: "neutral", blink: g.blink ?? E.blinkAt(0, seed), tilt: g.tilt ?? 0, headTilt: g.headTilt ?? 0, look: g.look ?? 0, nod: g.nod ?? 0, ...opts } });
// P: claves de pose de Don Pancho (izquierda) y del profesor (derecha)
const KP = [[120, { brazos: "jarra", expr: "neutral", headTilt: 4, tilt: -2 }], [138, { brazos: ["cae", "explica"], expr: "grin", headTilt: -7, tilt: -3 }],
  [172, { brazos: ["cae", "senala"], expr: "grin", headTilt: 7, tilt: -4 }], [206, { brazos: "cruzados", expr: "stern", headTilt: -4, tilt: 1 }], [242, { brazos: "celebra", expr: "laugh", headTilt: 8, tilt: 0 }]];
const KH = [[120, { brazos: ["cae", "menton"], expr: "neutral", headTilt: -8, tilt: 2 }], [152, { brazos: "encoge", expr: "nervous", headTilt: 9, tilt: 0 }],
  [186, { brazos: ["boca", "cae"], expr: "shock", headTilt: -5, tilt: 3 }], [222, { brazos: "cabeza", expr: "dazed", headTilt: 6, tilt: 0 }], [248, { brazos: ["jarra", "arriba"], expr: "laugh", headTilt: -8, tilt: 2 }]];
export function frame(f0) {
  const actors = []; let cam, sh;
  if (f0 >= 120 && f0 < 270) { // P
    for (const k of ["llama", "caballo", "perro", "oveja", "oveja2", "alpaca", "condor"]) W[k].position.x = 400;
    const f = f0, A = E.poses(f, KP), B = E.poses(f, KH);
    const gA = E.mezclaGestos(V(f, 4, 0.35), { sq: A.sq, bob: A.bob, tilt: A.opts.tilt, headTilt: A.opts.headTilt }, E.gesto(f, 242, "risa", { dur: 28 }));
    const gB = E.mezclaGestos(V(f, 31, 0.35), { sq: B.sq, bob: B.bob, tilt: B.opts.tilt, headTilt: B.opts.headTilt }, E.gesto(f, 186, "sorpresa", { dir: -1 }), E.gesto(f, 248, "salto", { alto: 0.25 }));
    actors.push(carta(-0.34, 0, E.DON_PANCHO, 4, gA, { brazos: A.opts.brazos, expr: A.opts.expr, look: 0.6, facing: 0.5 }));
    actors.push(carta(0.36, -0.05, { ...E.OFICIOS.profesor }, 31, gB, { brazos: B.opts.brazos, expr: B.opts.expr, look: -0.6, facing: -0.5 }));
    cam = E.camFromKeys([{ f: 120, pos: [0, 1.25, 3.9], look: [0, 1.18, 0], fov: 40 }, { f: 269, pos: [0.04, 1.28, 3.45], look: [0, 1.22, 0], fov: 40 }], f, {}); sh = [0, 0, 0, 5];
    return { cam, actors, light: "mediodia", shadow: sh, dof: { cInf: 0 } };
  }
  const f = f0 >= 270 ? f0 - 150 : f0;
  if (f < 240) for (const k of ["llama", "caballo", "perro", "oveja", "oveja2", "alpaca", "condor"]) W[k].position.x = 400; // los animales salen en C
  if (f < 120) { // A
    const p = E.paso(f, 8, 66, 1.15, 2.1), x = -2.6 + p.dist, v = V(f, 4, p.anda ? 0.3 : 1);
    const g = E.mezclaGestos(v, p.anda ? { roll: p.roll, sq: p.sq } : {}, E.gesto(f, 86, "sorpresa"), E.gesto(f, 104, "asiente"));
    actors.push(carta(x, 0, E.DON_PANCHO, 4, g, { mode: p.anda ? "stroll" : "stand", phase: p.phase, expr: f > 86 ? (f > 104 ? "grin" : "shock") : "neutral", facing: p.anda ? 0.6 : 0 }));
    cam = E.camFromKeys([{ f: 0, pos: [-0.6, 1.35, 4.6], look: [-0.4, 1.0, 0], fov: 40 }, { f: 119, pos: [0.2, 1.4, 4.1], look: [0.0, 1.05, 0], fov: 40 }], f, {}); sh = [0, 0, 0, 6];
    const cx = E.clamp(x + 0.25, -1.6, 0.2); cam.pos[0] = cx; cam.look[0] = cx - 0.1; // la cámara lo acompaña mientras camina
  } else if (f < 240) { // B
    const T = [["minero", -0.95, "salto", 132, { alto: 0.5 }], ["cocinero", -0.32, "risa", 140, { dur: 60 }], ["profesor", 0.32, "giro", 150, {}], ["marinero", 0.95, "golpe", 170, { dir: -1 }]];
    T.forEach(([k, x, tipo, f0, o], i) => { const sd = 20 + i, g = E.mezclaGestos(V(f, sd), E.gesto(f, f0, tipo, o), tipo === "giro" ? E.gesto(f, 205, "giro") : tipo === "salto" ? E.gesto(f, 190, "enojo") : {});
      const sx = tipo === "giro" ? (f >= 205 ? -E.gesto(f, 205, "giro").sx : E.gesto(f, f0, "giro").sx) : 1;
      const expr = tipo === "risa" && f >= f0 ? "laugh" : tipo === "golpe" && f >= f0 ? "shock" : tipo === "salto" && f >= 190 ? "stern" : "neutral";
      actors.push(carta(x, i % 2 ? -0.7 : 0, { ...E.OFICIOS[k] }, sd, { ...g, sx }, { expr })); });
    cam = E.camFromKeys([{ f: 120, pos: [0, 1.45, 6.4], look: [0, 1.1, -0.3], fov: 40 }, { f: 239, pos: [0.15, 1.45, 6.0], look: [0, 1.1, -0.3], fov: 40 }], f, {}); sh = [0, 0, 0, 7];
  } else { // C
    const t = f - 240, ll = W.llama, vL = ll.userData.vel("camina"), xl = -3 + vL * t; ll.position.x = xl; ll.userData.anim(f, { modo: "camina" });
    W.caballo.position.x = -9 + W.caballo.userData.vel("trota") * t; W.caballo.userData.anim(f, { modo: "trota" });
    W.perro.position.x = -4 + W.perro.userData.vel("trota") * t; W.perro.userData.anim(f, { modo: "trota" });
    W.oveja.position.x = 1.5; W.oveja.userData.anim(f, { modo: "come" }); W.oveja2.position.x = 2.4; W.oveja2.userData.anim(f, { modo: "quieto" });
    W.alpaca.position.x = 4.2; W.alpaca.userData.anim(f, { modo: "mira", giro: 0.5 * Math.sin(t / 30) });
    W.condor.position.set(xl - 4 + 0.05 * t, 4.6 + 0.4 * Math.sin(t / 40), -7); W.condor.userData.anim(f, { modo: t > 120 && t < 150 ? "aletea" : "planea", inclina: 0.15 * Math.sin(t / 50) });
    // Don Pancho camina al lado de la llama a su ritmo (sin patinar)
    const p = E.paso(f, 240, Infinity, vL * 30, 1.9), g = E.mezclaGestos(V(f, 4, 0.3), { roll: p.roll, sq: p.sq });
    actors.push(carta(-3.8 + 0.3 * vL * 30 + p.dist, 0.5, E.DON_PANCHO, 4, g, { mode: "stroll", phase: p.phase, expr: "grin", facing: 0.6 }));
    cam = E.camFromKeys([{ f: 240, pos: [xl + 0.6, 1.6, 7.4], look: [xl + 0.9, 1.15, -1], fov: 40 }, { f: 449, pos: [xl + 0.6, 1.7, 6.8], look: [xl + 0.9, 1.2, -1], fov: 40 }], f, {});
    cam.pos[0] = xl + 0.05; cam.look[0] = xl + 0.2; sh = [xl, 0, -1, 9];
  }
  return { cam, actors, light: "mediodia", shadow: sh, dof: { cInf: 0 } };
}
