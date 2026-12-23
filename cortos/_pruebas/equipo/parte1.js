// PARTE 1 (animador 1): planos 0 y 2.
import { E, S, O, C, ANA, carta, escena } from "./base.js";
export const PLANOS = [0, 2];
export const CUES = [{ t: 0.1, k: "charango", g: 0.5 }];
const W = {};
export function build() { W.g = escena(() => { S.pasto(0, 0, 14, 12, { seed: 3 }); S.arbol(-2.2, -3, 4.2, 5); }); W.bola = O.pelota(0.17); E.root.add(W.bola); }
/** se llama en cada cuadro, también en los planos ajenos: aquí se esconde lo propio */
export function mostrar(k) { W.g.visible = PLANOS.includes(k); W.bola.visible = k === 0; }
export function frame(k, f, a, b) {
  const t = Math.max(0, f - a), g = E.mezclaGestos(E.vivo(f, 11), E.gesto(f, a + 8, k ? "risa" : "sorpresa"));
  W.bola.position.set(0.7, 0.17 + 0.5 * Math.abs(Math.sin(t / 7)), 0.4);
  return { cam: E.toma("empuje", f, a, b, { at: [0, 1.3, 0], dist: 4.4, az: k ? -10 : 8, arco: 8, fov: 44, arriba: -0.32 }), light: k ? "atardecer" : "mediodia", shadow: [0, 0, 0, 7], dof: { at: [0, 1.3, 0], cInf: 8 },
    actors: [carta(ANA, 21, 0, 0, g, { expr: k ? "laugh" : "asombro", brazos: ["jarra", "explica"] })] };
}
