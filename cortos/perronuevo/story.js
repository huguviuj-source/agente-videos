// Lo que tu perro cree que pasa en Año Nuevo (2026-12-29). story.js solo junta las partes; el perro y el gato que actúan están en motor/web/animales.js (opción expresivo).
import { E, C, TOTAL as T, planoDe, s, living, calle, animales, LUGAR } from "./base.js";
import * as B from "./base.js";
import * as P1 from "./parte1.js";
import * as P2 from "./parte2.js";
import * as P3 from "./parte3.js";
const PARTES = [P1, P2, P3];
export const LOOK = "suave";
export const EXPO = 1.25;
export const TOTAL = T;
export const CUES = PARTES.flatMap((p) => p.CUES).sort((x, y) => x.t - y.t);
export const MUSIC = { estilo: [[0, "cumbia", 102], [s(C[3]), "suspenso", 90], [s(C[7]), "cumbia", 102], [s(C[10]), "suspenso", 84], [s(C[19]), "andino", 108]], stop: s(C[24]), drone: false, sala: "sala", semilla: 291 };
export function build() { living(); calle(); animales(); for (const p of PARTES) p.build(); }
export function frame(f) { const ff = Math.max(0, Math.min(TOTAL - 1, f)), k = planoDe(f), l = LUGAR(k); living().mostrar(l === "living"); calle().mostrar(l === "calle"); B.PERRO.visible = B.GATO.visible = false; for (const p of PARTES) p.mostrar(k); const due = PARTES.find((p) => p.PLANOS.includes(k));
  if (!due) { if (l === "living") living().anim(f); if (l === "calle") calle().anim(f); B.perro(f, 0, 2, -1.4, {}); return { cam: { pos: [0.3, 0.8, 3.9], look: [0, 0.6, 0], fov: 50 }, actors: [], light: B.LUZ_LIVING }; } // plano todavía sin hacer
  return due.frame(k, Math.max(C[k], Math.min(C[k + 1] - 0.01, ff)), C[k], C[k + 1]); }
