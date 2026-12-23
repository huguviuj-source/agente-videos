// PARTE 2 (animador 2): plano 1.
import { E, S, C, LEO, carta, escena } from "./base.js";
export const PLANOS = [1];
export const CUES = [{ t: C[1] / 30, k: "bombo", g: 0.6 }];
const W = {};
export function build() { W.g = escena(() => { S.adoquines(40, 0, 12, 10, { seed: 4 }); S.barril(41.2, -1.2, 0.9); }); }
export function mostrar(k) { W.g.visible = PLANOS.includes(k); }
export function frame(k, f, a, b) {
  return { cam: E.toma("orbita", f, a, b, { at: [40, 1.3, 0], dist: 4.4, giro: 16, fov: 44, arriba: -0.32 }), light: "tarde", shadow: [40, 0, 0, 7], dof: { at: [40, 1.3, 0], cInf: 6 },
    actors: [carta(LEO, 12, 40, 0, E.gesto(f, a + 4, "festejo", { alto: 0.3 }), { expr: "grito", brazos: ["celebra", "celebra"] })] };
}
