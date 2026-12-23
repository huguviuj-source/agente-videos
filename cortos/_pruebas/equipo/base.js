// BASE (la escribe el director y nadie más la toca): elenco, cortes, tiempos y ayudas que usan todas las partes.
import * as E from "/motor/web/engine.js";
import * as S from "/motor/web/suelos.js";
import * as O from "/motor/web/objetos.js";
export { E, S, O };
export const { THREE } = E;
// En un corto real: const { words: WORDS } = await (await fetch("/<slug>/words.json")).json(); y los cortes salen de w("palabra").
export const C = [0, 30, 60, 90]; // cuadro en que parte cada plano (el último es TOTAL)
export const TOTAL = C[C.length - 1];
export const planoDe = (f) => { let i = 0; while (i < C.length - 2 && Math.round(f) >= C[i + 1]) i++; return i; };
// Elenco: cada personaje se define UNA vez aquí, para que sea igual en todas las partes.
export const ANA = { ...E.OFICIOS.reportera }, LEO = { ...E.OFICIOS.futbolista };
export const carta = (outfit, seed, x, z, g = {}, opts = {}, o = {}) => ({ x, y: 0, z, s: 1, outfit, seed, bob: g.bob ?? 0, sq: g.sq ?? 0, roll: g.roll ?? 0, ...o, opts: { mode: "stand", tilt: g.tilt ?? 0, headTilt: g.headTilt ?? 0, look: g.look ?? 0, nod: g.nod ?? 0, ...opts } });
/** arma algo en su propio grupo para mostrarlo solo en sus planos */
export function escena(fn) { const antes = new Set(E.root.children); fn(); const G = new THREE.Group(); [...E.root.children].filter((o) => !antes.has(o)).forEach((o) => G.add(o)); E.root.add(G); return G; }
