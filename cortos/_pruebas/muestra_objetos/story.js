// Muestra en movimiento de los objetos realistas (pedido de martin 2026-12-22): 9 planos de 1,3 s con los personajes dibujados al lado.
import * as E from "/motor/web/engine.js";
import * as V from "/_pruebas/objetos/story.js";
export const LOOK = "suave", BLUR = false, D = 40;
const DP = { outfit: E.DON_PANCHO, seed: 4 }, OF = (k, seed) => ({ outfit: { ...E.OFICIOS[k] }, seed });
// [vitrina, giro en grados desde/hasta, acercamiento, personajes, cambios de cámara y luz]
const S = [
  ["once", -14, 10, 0.9, [{ ...DP, x: -0.16, z: -0.72, s: 0.62, y: 0.1, opts: { prop: "taza", expr: "feliz" } }], { cam: { pos: [0.5, 1.45, 1.75], look: [-0.02, 0.96, -0.1], fov: 36 }, light: "mediodia" }],
  ["vino", 12, -10, 0.88, [], { light: "manana" }],
  ["musica", -10, 12, 0.9, [{ ...OF("cantante", 9), x: -0.08, z: 0.05, s: 0.8, opts: { expr: "canta", brazos: ["abrazo", "arriba"] } }], { cam: { pos: [0.7, 1.35, 3.6], look: [0.05, 0.95, 0], fov: 38 } }],
  ["deporte", -16, 12, 0.88, [], { cam: { pos: [0.35, 0.85, 2.35], look: [-0.06, 0.36, 0], fov: 36 } }],
  ["casa", -8, 8, 0.92, []],
  ["campo", -12, 10, 0.9, [], { light: "mediodia" }],
  ["auto", -14, 10, 0.95, [], { cam: { pos: [6.4, 1.6, 3.9], look: [0.5, 0.65, 0], fov: 36 } }],
  ["ciencia", 10, -12, 0.9, []],
  ["viaje", -9, 9, 0.92, [{ ...DP, x: -0.2, z: 0.6, s: 0.66, opts: { prop: "maleta", expr: "feliz" } }], { light: "mediodia", cam: { pos: [0.6, 1.2, 3.1], look: [-0.04, 0.7, 0], fov: 40 } }],
];
export const TOTAL = S.length * D, CUES = [], MUSIC = {};
export const build = V.build;
export function frame(f) {
  const i = Math.min(S.length - 1, Math.max(0, Math.floor(f / D))), [n, g0, g1, ac, pers, otro] = S[i], u = E.clamp01((f - i * D) / D), r = { ...V.vitrina(V.NOMBRES.indexOf(n)), ...otro }, { pos, look, fov } = r.cam, a = E.lerp(g0, g1, u) * Math.PI / 180, k = E.lerp(1, ac, u);
  const dx = pos[0] - look[0], dy = pos[1] - look[1], dz = pos[2] - look[2], c = Math.cos(a), s = Math.sin(a), v = E.vivo(f, 4);
  return { ...r, cam: { fov, look, pos: [look[0] + (dx * c + dz * s) * k, look[1] + dy * k, look[2] + (dz * c - dx * s) * k] }, actors: pers.map((p) => ({ y: 0, bob: v.bob, sq: v.sq, ...p, opts: { mode: "stand", tilt: v.tilt, headTilt: v.headTilt, blink: E.blinkAt(f, 4), ...p.opts } })) };
}
