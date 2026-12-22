// Prueba de caras, bocas al hablar, ropa de deporte y música, poses y carrera (pedido de martin 2026-12-22): hojas de 8 personajes.
import * as E from "/motor/web/engine.js";
import * as S from "/motor/web/suelos.js";
export const LOOK = "suave";
export const EXPO = 1.25;
export const CUES = [];
export const MUSIC = { bpm: 100, stop: 99, drone: false };
const D = { outfit: E.DON_PANCHO, seed: 4 }, O = (k) => ({ outfit: { ...E.OFICIOS[k] }, seed: 11 });
const HOJAS = [
  ["feliz", "asombro", "triste", "llanto", "furia", "concentrado", "picaro", "guino"].map((e, i) => ({ ...(i % 2 ? O("reportera") : O("futbolista")), opts: { expr: e, fase: 0.3 } })),
  ["grito", "miedo", "orgullo", "canta", "atento", "duda", "neutral", "grin"].map((e, i) => ({ ...(i % 2 ? O("urbano") : D), opts: { expr: e } })),
  ["A", "E", "I", "O", "U", "M", "F", "L"].map((v, i) => ({ ...(i % 2 ? O("animador") : D), opts: { expr: i % 4 < 2 ? "atento" : "neutral", boca: [v, 1] } })),
  ["futbolista", "arquero", "arbitro", "entrenador", "hincha", "urbano", "cantante", "rockero"].map((k, i) => ({ ...O(k), opts: { expr: "atento", prop: k === "cantante" || k === "urbano" ? "microfono" : k === "futbolista" ? "trofeo" : null, brazos: k === "arquero" ? ["celebra", "celebra"] : null } })),
  ["animador", "reportera", "nadador", "tirador", "canoista", "futbolista", "arquero", "hincha"].map((k, i) => ({ ...O(k), opts: { expr: "feliz", prop: k === "reportera" ? "microfono" : k === "hincha" ? "celular" : null, brazos: [null, null, ["puno", "jarra"], ["corazon", null], ["abrazo", "abrazo"], ["oreja", "oreja"], ["vuela", "vuela"], null][i] } })),
  [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875].map((ph, i) => ({ ...O(i % 2 ? "futbolista" : "arquero"), side: true, opts: { mode: "corre", phase: ph, expr: "concentrado" } })),
];
export const TOTAL = HOJAS.length;
export function build() { S.llano(0, -200, 800, 600, { tipo: "pasto", seed: 2 }); S.cordillera(-500, -700, 600, -760, { picos: 5, alto: 380, ancho: 460, tipo: "andes", seed: 2 }); }
export function frame(f) {
  const h = HOJAS[Math.max(0, Math.min(HOJAS.length - 1, Math.round(f)))];
  const actors = h.map((a, i) => ({ x: (i % 4 - 1.5) * 1.25, y: i < 4 ? 2.1 : 0, z: 0, s: 0.85, shadow: false, blob: false, ...a, opts: { mode: "stand", ...a.opts } }));
  return { cam: { pos: [0, 2.1, 6.6], look: [0, 2.0, 0], fov: 52 }, actors, light: "mediodia", shadow: [0, 0, 0, 10], dof: { cInf: 0 } };
}
