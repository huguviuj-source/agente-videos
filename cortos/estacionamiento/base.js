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
export const PSU = { ...N.ABUELA, apron: null, pattern: null, numero: "PSU", numeroCol: "#ffd23a" }, PAES = { ...N.NINA, pattern: null, numero: "PAES", numeroCol: "#ffffff" };
export const QUIEN = { pancho: [PANCHO, 4, 0.85], psu: [PSU, 9, 0.8], paes: [PAES, 19, 0.74] };
/** carta de un personaje. g = gestos (E.vivo / E.gesto / E.mezclaGestos), opts = cara y brazos, o = extras (y, mirror, side, s, roll...) */
export const carta = (quien, x, z, g = {}, opts = {}, o = {}) => { const [outfit, seed, esc] = QUIEN[quien]; return { x, y: 0, z, s: esc, outfit, seed, bob: g.bob ?? 0, sq: g.sq ?? 0, roll: g.roll ?? 0, sx: g.sx ?? 1, ...o, opts: { mode: "stand", blink: g.blink, tilt: g.tilt ?? 0, headTilt: g.headTilt ?? 0, look: g.look ?? 0, nod: g.nod ?? 0, ...opts } }; };
/** cara con cambios suaves: caras = [[cuadro, "expr"], ...] -> opts */
export const cr = (f, seed, caras) => { const c = E.cara(f, caras); return { expr: c.expr, blink: c.blink ?? E.blinkAt(f, seed), ceja: c.ceja }; };
export const vivo = (f, quien, k = 0.5) => E.vivo(f, QUIEN[quien][1], k);
