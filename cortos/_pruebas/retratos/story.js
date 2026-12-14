// Retratos de animales (pedido de martin 2026-12-13/14 "mejora el diseño de los animales" y "el movimiento"):
// cada especie sola: de lado entera, cabeza en 3/4 y caminando (cámara que la sigue). Al final el cóndor.
import * as E from "/motor/web/engine.js";
import * as S from "/motor/web/suelos.js";
import * as AN from "/motor/web/animales.js";
export const LOOK = "suave";
export const EXPO = 1.25;
export const CUES = [];
export const MUSIC = { bpm: 100, stop: 99, drone: false };
// [especie, pelaje, largo total aprox (m), alto de la cabeza (m), modo al moverse]
const ESPS = [["llama", 0, 2.1, 1.85, "camina"], ["alpaca", 1, 1.7, 1.45, "camina"], ["guanaco", 0, 2.1, 1.85, "trota"], ["huemul", 0, 1.8, 1.45, "camina"],
  ["caballo", 0, 2.6, 2.0, "trota"], ["vaca", 0, 2.6, 1.45, "camina"], ["oveja", 0, 1.4, 0.95, "camina"], ["perro", 0, 1.1, 0.75, "trota"]];
const N = 45;
export const TOTAL = ESPS.length * N + 30;
const W = {};
export function build() {
  S.llano(100, -300, 1400, 900, { tipo: "pasto", seed: 2 });
  S.cordillera(-400, -800, 700, -900, { picos: 5, alto: 420, ancho: 480, tipo: "andes", seed: 4 });
  for (let i = 0; i < 5; i++) E.cloud(-300 + i * 250, 330, -700, 170, i);
  W.an = ESPS.map(([t, c], i) => AN.animal(t, i * 30, 0, { yaw: 0, seed: i + 1, color: c, adornos: t === "llama" }));
  W.condor = AN.condor(260, 3, 0, { yaw: Math.PI / 2 + 0.6 });
}
export function frame(f) {
  const ff = Math.max(0, f), k = Math.floor(ff / N), v = Math.floor((ff % N) / 15), t = (ff % N) - v * 15;
  W.condor.userData.anim(f, { modo: "planea" });
  let cam;
  W.an.forEach((a, i) => { a.position.x = i * 30; a.userData.anim(f, { modo: "quieto" }); });
  if (k < ESPS.length) {
    const [, , len, hh, modo] = ESPS[k], a = W.an[k], x = k * 30, d = len * 2.35;
    if (v === 0) cam = { pos: [x, hh * 0.55, d], look: [x + 0.1, hh * 0.5, 0], fov: 40 };
    else if (v === 1) { const hx = x + len * 0.42, hy = hh * 0.92; cam = { pos: [hx + len * 0.55, hy + 0.12, len * 0.55], look: [hx - 0.05, hy - 0.05, 0], fov: 40 }; }
    else { const vel = a.userData.vel(modo), ax = x - 0.9 + vel * t; a.position.x = ax; a.userData.anim(f, { modo });
      cam = { pos: [ax + len * 0.3, hh * 0.45, d * 0.95], look: [ax + len * 0.1, hh * 0.42, 0], fov: 40 }; }
  } else cam = (ff - ESPS.length * N) < 15 ? { pos: [262, 4.5, 3.2], look: [260, 3, 0], fov: 40 } : { pos: [260, 1.2, 2.2], look: [260, 3, 0], fov: 40 };
  return { cam, actors: [], light: "mediodia", shadow: [cam.look[0], 0, 0, 8], dof: { cInf: 0 } };
}
