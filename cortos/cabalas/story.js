// El minuto más estresante del año en Chile: las cábalas de Año Nuevo en un minuto y las llaves que quedaron adentro (2026-12-27). story.js solo junta las partes.
import { boca, uva, C, TOTAL as T, planoDe, s, w, living, calle } from "./base.js";
import * as P1 from "./parte1.js";
import * as P2 from "./parte2.js";
import * as P3 from "./parte3.js";
const PARTES = [P1, P2, P3];
const ADENTRO = (k) => k >= 2 && k <= 13; // el living; los demás planos son la calle
export const LOOK = "suave";
export const EXPO = 1.25;
export const TOTAL = T;
export const CUES = PARTES.flatMap((p) => p.CUES).sort((x, y) => x.t - y.t);
export const MUSIC = { estilo: [[0, "cumbia", 102], [s(C[2]), "suspenso", 88], [s(C[9]), "cumbia", 102], [s(C[18]), "suspenso", 86]], stop: s(C[24]), drone: false, sala: "calle", semilla: 71 };
let UB = [];
export function build() { living(); calle(); UB = [0, 1, 2].map(() => uva({ s: 2.1 })); for (const p of PARTES) p.build(); }
export function frame(f) { const ff = Math.max(0, Math.min(TOTAL - 1, f)), k = planoDe(f), v = ADENTRO(k); living().mostrar(v); calle().mostrar(!v); for (const p of PARTES) p.mostrar(k); const due = PARTES.find((p) => p.PLANOS.includes(k));
  if (!due) return { cam: { pos: [0, 1.6, 5], look: [0, 1.2, 0], fov: 50 }, actors: [], light: "noche" }; // plano todavía sin hacer
  const st = due.frame(k, Math.max(C[k], Math.min(C[k + 1] - 0.01, ff)), C[k], C[k + 1]);
  if (k >= 12 && k <= 21) for (const c of st.actors) if (c.seed === 37) c.opts.cachetes ??= 0.85; // Nico sigue con las uvas en la boca hasta que se sienta en la solera (igual que en el plano 0)
  // uvas que asoman de la boca: en el gancho y en el empalme del final
  const n = [0, 1, 24].includes(k) && st.actors.find((c) => c.seed === 37 && (Array.isArray(c.opts.cachetes) ? c.opts.cachetes[0] : c.opts.cachetes ?? 0) > 0.5);
  if (n) n.opts.boca = ["A", 1.9]; // boca bien abierta, llena
  UB.forEach((u, i) => { u.visible = !!n; if (!n) return; const P = boca(n, st.cam), a = Math.atan2(st.cam.pos[0] - P.x, st.cam.pos[2] - P.z), dx = [-0.024, 0.025, 0.001][i], dy = [-0.03, -0.027, -0.058][i] + 0.006 * Math.sin(f * 1.1 + i * 2); u.position.set(P.x + dx * Math.cos(a) + 0.05 * Math.sin(a), P.y + dy, P.z - dx * Math.sin(a) + 0.05 * Math.cos(a)); u.rotation.set(0.5, i, 0.4 * (i - 1)); });
  return st; }
