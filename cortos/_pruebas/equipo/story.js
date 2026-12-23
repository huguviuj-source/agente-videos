// Plantilla de un corto hecho en equipo (ver cortos/EQUIPO.md). story.js solo junta: la base es del director y cada animador escribe su parteN.js.
import { C, TOTAL as T, planoDe } from "./base.js";
import * as P1 from "./parte1.js";
import * as P2 from "./parte2.js";
const PARTES = [P1, P2];
export const LOOK = "suave";
export const EXPO = 1.25;
export const TOTAL = T;
export const CUES = PARTES.flatMap((p) => p.CUES).sort((x, y) => x.t - y.t);
export const MUSIC = { bpm: 100, stop: 99, drone: false };
{ const n = C.length - 1, v = PARTES.flatMap((p) => p.PLANOS).sort((x, y) => x - y); if (v.join() !== [...Array(n).keys()].join()) throw new Error("cada plano debe tener un solo dueño; hay: " + v); }
export function build() { for (const p of PARTES) p.build(); }
export function frame(f) {
  const ff = Math.max(0, Math.min(TOTAL - 1, f)), k = planoDe(f);
  for (const p of PARTES) p.mostrar(k);
  return PARTES.find((p) => p.PLANOS.includes(k)).frame(k, ff, C[k], C[k + 1]);
}
