// Prueba de animales 3D (pedido de martin 2026-12-13): todas las especies en un potrero, con Don Pancho para la escala.
import * as E from "/motor/web/engine.js";
import * as S from "/motor/web/suelos.js";
import * as AN from "/motor/web/animales.js";
const { THREE } = E;

export const LOOK = "suave";
export const EXPO = 1.25;
export const TOTAL = 400;
export const CUES = [];
export const MUSIC = { bpm: 100, stop: 99, drone: false };
const W = {};
const ZOO = [["llama", 0, 0, true, 5.2], ["alpaca", 3, 1, false, 4.2], ["guanaco", 6, 0, false, 5.2], ["huemul", 9, 0, false, 4.6], ["caballo", 12.5, 0, false, 6.4], ["vaca", 16.5, 0, false, 6], ["oveja", 20, 0, false, 3.6], ["perro", 23, 0, false, 3]];
export function build() {
  S.llano(8, -300, 1600, 1000, { tipo: "pasto", seed: 5, ondas: 5, foco: [8, 0, 50] });
  S.pasto(8, 1, 34, 14, { alto: 0.12, seed: 3, base: false });
  S.cordillera(-700, -900, 800, -1000, { picos: 6, alto: 480, ancho: 520, tipo: "andes", seed: 4 });
  S.montana(-150, -380, 260, 120, "cerro", { seed: 8 }); S.montana(260, -420, 300, 140, "cerro", { seed: 9 });
  S.cerco(-6, -3.2, 30, -3.2, { tipo: "alambre" });
  S.arbol(-3, -6, 1.2, 4); S.arbol(21, -7, 1.1, 6);
  for (let i = 0; i < 5; i++) E.cloud(-500 + i * 260, 330 + E.hash(i, 2) * 80, -800, 180, i);
  W.an = ZOO.map(([t, x, col, ad], i) => AN.animal(t, x, 0, { yaw: -0.35, seed: i + 1, color: col, adornos: ad }));
  W.condor = AN.condor(8, 7, -6, { yaw: Math.PI / 2 + 0.5, s: 1 });
}
export function frame(f) {
  const modos = ["quieto", "come", "mira", "camina", "trota", "quieto", "come", "camina"];
  W.an.forEach((a, i) => a.userData.anim(f, { modo: modos[i] }));
  W.condor.userData.anim(f, { modo: f % 120 < 60 ? "aletea" : "planea" });
  const k = Math.min(ZOO.length, Math.floor(f / 45)), id = E.idle(f, 4);
  let cam, actors = [];
  if (k < ZOO.length) { const [, x, , , d] = ZOO[k], u = (f % 45) / 45; cam = E.camFromKeys([{ f: 0, pos: [x + 0.2 - 0.3, 1.1 + d * 0.08, d], look: [x + 0.15, 0.75, 0], fov: 40 }, { f: 45, pos: [x + 0.2 + 0.3, 1.1 + d * 0.08, d], look: [x + 0.15, 0.75, 0], fov: 40, ease: "lin" }], f % 45, { creep: 0.0 }); }
  else { W.condor.position.set(8, 3.2, -2); cam = E.camFromKeys([{ f: 0, pos: [6.8, 4.6, 2.6], look: [8, 3.1, -2], fov: 40 }, { f: 40, pos: [8.8, 4.5, 2.5], look: [8, 3.1, -2], fov: 40, ease: "lin" }], f - 360, {}); }
  if (k === 0) actors = [{ x: -1.3, y: 0, z: 0.6, outfit: E.DON_PANCHO, seed: 4, s: 0.85, bob: id.bob, opts: { mode: "stand", expr: "grin", blink: E.blinkAt(f, 4), tilt: id.tilt, headTilt: id.head } }];
  return { cam, actors, light: "mediodia", shadow: [cam.pos[0], 0, 0, 10], dof: { cInf: 0 } };
}
