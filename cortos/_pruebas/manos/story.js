// Prueba (pedido de martin 2026-12-22): objetos reales en 3D en la mano de los personajes, que siguen dibujados planos.
import * as E from "/motor/web/engine.js";
import * as S from "/motor/web/suelos.js";
export const LOOK = "suave";
export const CUES = [];
export const MUSIC = { bpm: 100, stop: 99, drone: false };
const OF = ["minero", "reportera", "futbolista", "cantante"], T = E.DON_PANCHO;
const HOJAS = [["taza", "copa", "botella", "maleta"], ["lupa", "linterna", "celular", "trofeo"], ["microfono", "pan", "panduro", "arpon"], ["pluma", ["shovel", 0.5, true], ["hammer", 0.3], "maleta"]];
export const TOTAL = HOJAS.length;
export function build() { S.tablas(0, 0, 14, 10, { color: "#b98a5a" }); }
export function frame(f) {
  const n = Math.max(0, Math.min(HOJAS.length - 1, Math.round(f))), g = HOJAS[n];
  const actors = g.map((prop, i) => ({ x: i % 2 ? 0.95 : -0.95, y: i < 2 ? 2.3 : 0, z: 0, shadow: i > 1, blob: i > 1, outfit: i === 0 ? T : { ...E.OFICIOS[OF[i]] }, seed: 4 + i, mirror: i === 3, side: n === 3 && i === 3, opts: { mode: "stand", expr: "feliz", prop } }));
  return { cam: { pos: [0, 2.35, 7.4], look: [0, 2.25, 0], fov: 46 }, actors, light: "tarde", shadow: [0, 0, 0, 6], dof: { cInf: 0 } };
}
