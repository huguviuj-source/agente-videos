// BASE (la escribe el director y nadie más la toca).
import * as E from "/motor/web/engine.js";
import * as S from "/motor/web/suelos.js";
import * as K from "/motor/web/kit3d.js";
import * as O from "/motor/web/objetos.js";
import * as M from "/motor/web/materiales.js";
import * as PT from "/motor/web/particulas.js";
import * as N from "/navidadtio/base.js";
import * as D from "/dulcesligua/base.js"; // solo las ayudas de cámara y manos
export { E, S, K, O, M, PT };
export const { THREE } = E;
export const { malla, caja, lienzo, escena } = N;
export const { mano, boca, cabeza, enPant, son } = D;
export * from "./tiempo.js";
import "./tablero.js"; // carga la letra antes de pintar carteles
// ---------------------------------------------------------------- elenco
export const PANCHO = E.DON_PANCHO;
/** la abuela PSU (cobra y corrige) y su nieta PAES: el nombre va escrito en la ropa */
export const PSU = { ...N.ABUELA, apron: null, pattern: null, pecho: "PSU" }, PAES = { ...N.NINA, pattern: null, pecho: "PAES", hair: "#8a5228" };
export const QUIEN = { pancho: [PANCHO, 4, 0.85], psu: [PSU, 9, 0.8], paes: [PAES, 19, 0.74] };
/** carta de un personaje. g = gestos (E.vivo / E.gesto / E.mezclaGestos), opts = cara y brazos, o = extras (y, mirror, side, s, roll...) */
export const carta = (quien, x, z, g = {}, opts = {}, o = {}) => { const [outfit, seed, esc] = QUIEN[quien]; return { x, y: 0, z, s: esc, outfit, seed, bob: g.bob ?? 0, sq: g.sq ?? 0, roll: g.roll ?? 0, sx: g.sx ?? 1, ...o, opts: { mode: "stand", blink: g.blink, tilt: g.tilt ?? 0, headTilt: g.headTilt ?? 0, look: g.look ?? 0, nod: g.nod ?? 0, ...opts } }; };
/** cara con cambios suaves: caras = [[cuadro, "expr"], ...] -> opts */
export const cr = (f, seed, caras) => { const c = E.cara(f, caras); return { expr: c.expr, blink: c.blink ?? E.blinkAt(f, seed), ceja: c.ceja }; };
export const vivo = (f, quien, k = 0.5) => E.vivo(f, QUIEN[quien][1], k);
// ---------------------------------------------------------------- cortes: cada plano parte 3 cuadros antes de su palabra
import { w } from "./tiempo.js";
import { TOTAL as FIN } from "./tiempo.js";
const c3 = (t, n = 0) => Math.max(0, w(t, n) - 3);
export const C = [0, c3("Salio"), c3("Entras"), c3("Sales"), c3("La", 5), c3("Despues"), c3("Cuanto"), c3("Mil", 0), c3("No", 1), c3("Tres", 0), c3("No", 3), c3("Tres", 1), c3("Casi"), c3("Quedan"), c3("Mas", 1), c3("Acerto"), c3("resto") - 4, FIN];
/** plano (1 a 17) que toca en el cuadro f */
export const planoDe = (f) => { const q = Math.round(f); let i = 0; while (i < 16 && q >= C[i + 1]) i++; return i + 1; }; // redondeado: el desenfoque pide f ± 0,25 y mezclaba dos planos
