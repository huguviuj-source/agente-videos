// Banco de prueba (no se publica): la mesa con la maqueta, fichas, elenco y tablero. Un caso cada 10 cuadros.
import { E, carta, vivo } from "/estacionamiento/base.js";
import { lugar } from "/estacionamiento/lugar.js";
import { mesa, MX, CAM_MESA, PISO, LUZ_MESA, parquimetro, baston, ORO_, ROJA, PLATA } from "/estacionamiento/mesa.js";
import { escrito, T } from "/estacionamiento/tablero.js";
export const LOOK = "suave", EXPO = 1.25, TOTAL = 100, CUES = [], MUSIC = {};
let pq, bs; const SOLO = new URLSearchParams(location.search).get("scale") !== null;
export function build() { mesa(); document.fonts.ready; pq = parquimetro({ x: MX + 4, z: 0 }); bs = baston({ x: MX + 5, z: 0 }); }
export function frame(f) { const i = Math.floor(f / 10), m = mesa(), cam = CAM_MESA(), fi = (n, t = "plata") => [...Array(n)].map((_, k) => ({ c: k + 1, tipo: t }));
  const P = carta("pancho", MX - 0.45, -0.55, vivo(f, "pancho"), { expr: ["feliz", "atento", "duda", "shock", "orgullo", "furia"][i % 6], brazos: ["explica", "menton"] }, { y: PISO }), A = carta("psu", MX + 0.48, -0.6, vivo(f, "psu"), { expr: i % 2 ? "stern" : "neutral", brazos: ["jarra", "senala"] }, { y: PISO });
  const casos = [{ auto: 3 }, { auto: 14.75, fichas: [{ c: 0, tipo: "oro" }], luz: { 0: [ORO_, 0.8] } }, { fichas: [{ c: 0, tipo: "oro" }, ...fi(15).filter((q) => q.c % 2 === 0)], luz: Object.fromEntries([1, 3, 5, 7, 9, 11, 13].map((c) => [c, [ROJA, 0.7]])) }, { fichas: [{ c: 0, tipo: "oro" }, { c: 0, tipo: "roja", piso: 1, dx: 0.02 }, ...fi(15)] }, { fichas: [{ c: 0, tipo: "oro" }, ...fi(14)], luz: { 15: [ROJA, 0.8] }, numeros: 14, barrera: 1 }, { fichas: [{ c: 0, tipo: "oro" }, ...fi(14), { c: 15, k: 0.4 }], numeros: 15 }];
  m.anim(f, casos[i] ?? casos[0]); const q = [T.h2 + 8, T.t2 + 12, T.a + 12, T.d + 24, T.xe - 3, T.ok + 14][i] ?? 0;
  if (i === 6) return { cam: { pos: [MX - 0.35, 1.55, 1.7], look: [MX - 0.45, 1.05, 0.1], fov: 40 }, light: LUZ_MESA, actors: [P, A], shadow: [MX, 0.8, 0, 2.2] };
  if (i === 7) return { cam: { pos: [MX + 4.4, 1.3, 4], look: [MX + 4.4, 0.75, 0], fov: 40 }, light: LUZ_MESA, actors: [], shadow: [MX + 4.4, 0.8, 0, 2.2] };
  if (i === 8) return { cam: { pos: [MX, 1.3, 5], look: [MX, 0.9, 0], fov: 40 }, light: LUZ_MESA, actors: [{ ...carta("psu", MX - 0.4, 1, {}, { expr: "stern" }) }, carta("paes", MX + 0.45, 1, {}, { expr: "feliz" })], shadow: [MX, 0.8, 0, 3] };
  return { cam, light: LUZ_MESA, actors: [P, A], shadow: [MX, 0.8, 0, 2.2], hud: escrito(q) }; }
