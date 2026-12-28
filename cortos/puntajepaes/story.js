// La que más sufre con la PAES no eres tú: la casa esperando los puntajes del 4 de enero (2026-12-28). story.js solo junta las partes.
// Versión 2: caras completas en el gancho, el reloj, la clave y el final; el lienzo se abre antes.
import { E, C, TOTAL as T, planoDe, s, w, pieza, living, pasaje } from "./base.js";
import * as P1 from "./parte1.js";
import * as P2 from "./parte2.js";
import * as P3 from "./parte3.js";
const PARTES = [P1, P2, P3];
export const LOOK = "suave";
export const EXPO = 1.25;
export const TOTAL = T;
export const CUES = PARTES.flatMap((p) => p.CUES).sort((x, y) => x.t - y.t);
export const MUSIC = { estilo: [[0, "suspenso", 88], [s(C[2]), "cueca", 98], [s(C[13]), "suspenso", 86], [s(C[16]), "cueca", 98], [s(C[22]), "suspenso", 84]], stop: s(C[24]), drone: false, sala: "sala", semilla: 128 };
/** en qué escenario pasa cada plano: "pieza" | "living" | "pasaje" | "propio" (la parte muestra lo suyo) */
const LUGAR = (k) => (k < 2 ? "pieza" : k === 2 || k >= 19 ? "pasaje" : k === 11 || k === 12 ? "propio" : "living");
export function build() { pieza(); living(); pasaje(); for (const p of PARTES) p.build(); }
export function frame(f) { const ff = Math.max(0, Math.min(TOTAL - 1, f)), k = planoDe(f), l = LUGAR(k); pieza().mostrar(l === "pieza"); living().mostrar(l === "living"); pasaje().mostrar(l === "pasaje"); for (const p of PARTES) p.mostrar(k); const due = PARTES.find((p) => p.PLANOS.includes(k));
  if (!due) return { cam: { pos: [0, 1.6, 5], look: [0, 1.2, 0], fov: 50 }, actors: [], light: "mediodia" }; // plano todavía sin hacer
  return due.frame(k, Math.max(C[k], Math.min(C[k + 1] - 0.01, ff)), C[k], C[k + 1]); }
