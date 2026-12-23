// A Pedro Pascal se le olvidó el tío: el tío al que cada Nochebuena "le duele la guata" justo antes de las doce (2026-12-23). story.js solo junta las partes. Versión 2: con los arreglos de la evaluación final.
import { C, TOTAL as T, planoDe, s, w } from "./base.js";
import * as P1 from "./parte1.js";
import * as P2 from "./parte2.js";
import * as P3 from "./parte3.js";
const PARTES = [P1, P2, P3];
export const LOOK = "suave";
export const EXPO = 1.25;
export const TOTAL = T;
export const CUES = PARTES.flatMap((p) => p.CUES).sort((x, y) => x.t - y.t);
export const MUSIC = { estilo: [[0, "urbano", 96], [s(C[5]), "cumbia", 100]], stop: s(C[19]), drone: false, sala: "sala", semilla: 24 };
{ const n = C.length - 1, v = PARTES.flatMap((p) => p.PLANOS).sort((x, y) => x - y); if (v.join() !== [...Array(n).keys()].join()) throw new Error("cada plano debe tener un solo dueño; hay: " + v); }
export function build() { for (const p of PARTES) p.build(); }
export function frame(f) { const ff = Math.max(0, Math.min(TOTAL - 1, f)), k = planoDe(f); for (const p of PARTES) p.mostrar(k); return PARTES.find((p) => p.PLANOS.includes(k)).frame(k, Math.max(C[k], Math.min(C[k + 1] - 0.01, ff)), C[k], C[k + 1]); }
