// ¿Cuántos completos cuesta Alexis Sánchez?: su sueldo en Montreal contado en completos (2026-12-25). story.js solo junta las partes.
import { C, TOTAL as T, planoDe, s, w, plaza } from "./base.js";
import * as P1 from "./parte1.js";
import * as P2 from "./parte2.js";
import * as P3 from "./parte3.js";
const PARTES = [P1, P2, P3];
const PLAZA = [0, 1, 4, 5, 6, 15, 16, 17, 18, 19]; // planos que pasan en la plaza
export const LOOK = "suave";
export const EXPO = 1.25;
export const TOTAL = T;
export const CUES = PARTES.flatMap((p) => p.CUES).sort((x, y) => x.t - y.t);
export const MUSIC = { estilo: [[0, "cumbia", 98], [s(C[7]), "suspenso", 88], [s(C[8]), "barra", 118], [s(C[10]), "cumbia", 100]], stop: s(C[18]), drone: false, sala: "calle", semilla: 38 };
export function build() { plaza(); for (const p of PARTES) p.build(); }
export function frame(f) { const ff = Math.max(0, Math.min(TOTAL - 1, f)), k = planoDe(f); plaza().mostrar(PLAZA.includes(k)); if (PLAZA.includes(k)) plaza().anim(ff); for (const p of PARTES) p.mostrar(k); const due = PARTES.find((p) => p.PLANOS.includes(k));
  if (!due) return { cam: { pos: [0, 1.6, 5], look: [0, 1.2, 0], fov: 50 }, actors: [], light: "mediodia" }; // plano todavía sin hacer
  return due.frame(k, Math.max(C[k], Math.min(C[k + 1] - 0.01, ff)), C[k], C[k + 1]); }
