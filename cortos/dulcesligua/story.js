// Un japonés tomó un bus en Chile... y se le subió una pastelería: los dulces de La Ligua (2026-12-26). story.js solo junta las partes; el plano 18 abre con el avión por fuera y el 12 (la persecución) parte en "esa". El plano 0 parte con el canasto que revienta la puerta (2026-12-30). Itto y Don Pancho viajan también en el tren y en el bus antiguo (planos 13 y 14).
import { C, TOTAL as T, planoDe, s, cabina } from "./base.js";
import * as P1 from "./parte1.js";
import * as P2 from "./parte2.js";
import * as P3 from "./parte3.js";
const PARTES = [P1, P2, P3];
/** qué cabina se ve en cada plano (los demás no usan ninguna) */
const CABINA = { 0: "bus", 1: "bus", 2: "bus", 3: "bus", 4: "bus", 5: "bus", 6: "bus", 7: "bus", 8: "bus", 9: "bus", 11: "bus", 13: "tren", 14: "retro", 18: "avion", 19: "avion" };
export const LOOK = "suave";
export const EXPO = 1.25;
export const TOTAL = T;
export const CUES = PARTES.flatMap((p) => p.CUES).sort((x, y) => x.t - y.t);
export const MUSIC = { estilo: [[0, "andino", 106], [s(C[7]), "suspenso", 88], [s(C[10]), "cueca", 98], [s(C[13]), "andino", 108]], stop: s(C[18]), drone: false, sala: "calle", semilla: 57 };
export function build() { for (const t of ["bus", "tren", "retro", "avion"]) cabina(t); for (const p of PARTES) p.build(); }
export function frame(f) { const ff = Math.max(0, Math.min(TOTAL - 1, f)), k = planoDe(f); for (const t of ["bus", "tren", "retro", "avion"]) { const v = CABINA[k] === t; cabina(t).mostrar(v); if (v) cabina(t).anim(ff, t === "avion" ? 0.15 : 1); } for (const p of PARTES) p.mostrar(k); const due = PARTES.find((p) => p.PLANOS.includes(k));
  if (!due) return { cam: { pos: [0, 1.6, 5], look: [0, 1.2, 0], fov: 50 }, actors: [], light: "mediodia" }; // plano todavía sin hacer
  return due.frame(k, Math.max(C[k], Math.min(C[k + 1] - 0.01, ff)), C[k], C[k + 1]); }
