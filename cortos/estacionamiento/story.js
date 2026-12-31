// Más de la mitad no supo pagar este estacionamiento (2026-12-30): una pregunta real de la PSU, explicada alternativa por alternativa. story.js solo junta las partes.
import { E, C, TOTAL as T, planoDe, s, w } from "./base.js";
import { lugar } from "./lugar.js";
import { mesa, LUZ_MESA, CAM_MESA } from "./mesa.js";
import { escrito, T as TT, bordeAbajo, chica } from "./tablero.js";
import * as P1 from "./parte1.js";
import * as P2 from "./parte2.js";
import * as P3 from "./parte3.js";
import * as P4 from "./parte4.js";
import * as P5 from "./parte5.js";
import * as P6 from "./parte6.js";
const PARTES = [P6, P5, P4, P1, P2, P3], CASETA = w("nuevo") - 2, CORTE9 = TT.xab + 16; // el 9 y el 11 se parten en dos: la segunda mitad (9.5 y 11.5) pasa en el estacionamiento real
/** plano que toca: 1 a 17, con el 11.5 desde CASETA */
const cual = (f) => { const k = planoDe(f); return k === 9 && Math.round(f) >= CORTE9 && P6.PLANOS.includes(9.5) ? 9.5 : k === 11 && Math.round(f) >= CASETA && P4.PLANOS.includes(11.5) ? 11.5 : k; };
const tramo = (k) => (k === 9.5 ? [CORTE9, C[9]] : k === 9 && P6.PLANOS.includes(9.5) ? [C[8], CORTE9] : k === 11.5 ? [CASETA, C[11]] : k === 11 && P4.PLANOS.includes(11.5) ? [C[10], CASETA] : [C[k - 1], C[k]]);
const quien = (k) => PARTES.find((p) => p.PLANOS.includes(k)), enLote = (k) => (quien(k)?.LOTE ?? []).includes(k); // cada parte dice cuáles de sus planos pasan en el estacionamiento real
const TINTE = [[14, "#ffffff", 1], [12, "#ffb46a", 1.4], [10, "#ff7f9a", 1.8], [8, "#6fe6d6", 2.4], [3, "#ffffff", 1.3]];
export const LOOK = "suave";
export const EXPO = 1.25;
export const TOTAL = T;
export const CUES = PARTES.flatMap((p) => p.CUES.filter((c) => quien(cual(c.t * 30 + 0.5)) === p)).sort((x, y) => x.t - y.t); // cada sonido solo si su plano lo hace esa parte
export const MUSIC = { estilo: [[0, "urbano", 96], [s(TT.pausa), "suspenso", 88], [s(TT.resp), "urbano", 96]], stop: s(C[17]), drone: false, sala: "sala", semilla: 1015 };
export function build() { lugar(); mesa(); for (const p of PARTES) p.build(); }
export function frame(f) { const ff = Math.max(0, Math.min(TOTAL - 1, f)), k = cual(ff), lo = enLote(k), [a, b] = tramo(k); lugar().mostrar(lo); mesa().mostrar(!lo); for (const p of PARTES) p.mostrar(k); const due = quien(k); let q;
  if (!due) { if (lo) lugar().anim(f, {}); else mesa().anim(f, {}); q = { cam: lo ? { pos: [0, 2.4, 12], look: [0, 1.6, 0], fov: 50 } : CAM_MESA(), light: lo ? E.LIGHTS.noche : LUZ_MESA, actors: [] }; } // plano todavía sin hacer
  else q = due.frame(k, Math.max(a, Math.min(b - 0.01, ff)), a, b);
  if (!lo) { const c = TINTE.find(([a]) => k >= a); if (c) { mesa().fondo.color.set(c[1]).multiplyScalar(c[2]); mesa().suelo.color.set(c[1]).multiplyScalar(0.22); } } // cada alternativa tiene su color de fondo
  if (!lo && ff > TT.entra + 6) { encuadra(q, ff); if (ff < TT.va + 9 || ff >= TT.vuelve) agacha(q); } return { hud: escrito(ff), ...q }; }
/** en la mesa, todo baja mientras la tarjeta está grande (pausa para pensar) y sube un poco cuando se achica */
function encuadra(q, f) { const c = q.cam, n = Math.hypot(...c.look.map((v, i) => v - c.pos[i])), d = (Math.max(0, bordeAbajo(f) - 0.305) - 0.07 * chica(f)) * 2 * n * Math.tan((c.fov * Math.PI) / 360); q.cam = { ...c, pos: [c.pos[0], c.pos[1] + d, c.pos[2]], look: [c.look[0], c.look[1] + d, c.look[2]] }; }
/** en los acercamientos nadie asoma por encima de la tarjeta: si el sombrero sube más allá de ella, el personaje baja y queda tapado */
function agacha(q) { const c = q.cam, P = c.pos, d = c.look.map((v, i) => v - P[i]), n = Math.hypot(...d), [dx, dy, dz] = d.map((v) => v / n), th = Math.tan((c.fov * Math.PI) / 360), h = Math.hypot(dx, dz);
  for (const a of q.actors ?? []) { const s = a.s ?? 1, hy = 1000 * E.SU * s * 0.755, x = a.x - P[0], y = (a.y ?? 0) + hy - P[1], z = a.z - P[2], dep = x * dx + y * dy + z * dz; if (dep < 0.3) continue; const up = y * h - (x * dx + z * dz) * (dy / h), Y = 0.5 - up / (2 * dep * th), ry = (0.27 * s) / (2 * dep * th), falta = 0.075 - (Y - 1.75 * ry); if (falta > 0) a.y = (a.y ?? 0) - (falta * 2.6 * 2 * dep * th) / Math.max(0.3, h); } }

