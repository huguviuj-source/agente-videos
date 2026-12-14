// Prueba de vestimenta por oficio (pedido de martin 2026-12-13): todos los trajes con más detalle, en fila.
import * as E from "/motor/web/engine.js";
import * as S from "/motor/web/suelos.js";
const { THREE } = E;
export const LOOK = "suave";
export const EXPO = 1.25;
export const TOTAL = 240;
export const CUES = [];
export const MUSIC = { bpm: 100, stop: 99, drone: false };
const LISTA = ["arqueologo", "minero", "soldado", "marinero", "capitan", "medico", "enfermera", "cientifico", "bombero", "carabinero", "cura", "pescador", "ballenero", "cocinero", "obrero", "profesor", "campesino", "periodista", "minero1900", "explorador", "aviador"];
export function build() {
  S.llano(0, -200, 800, 600, { tipo: "pasto", seed: 2 });
  
  S.cordillera(-500, -700, 600, -760, { picos: 5, alto: 380, ancho: 460, tipo: "andes", seed: 2 });
  for (let i = 0; i < 4; i++) E.cloud(-300 + i * 220, 300, -600, 160, i);
}
export function frame(f) {
  const id = (s) => E.idle(f, s), actors = [{ x: -2.6, y: 0, z: 0.2, outfit: E.DON_PANCHO, seed: 4, s: 0.85, bob: id(4).bob, opts: { mode: "stand", expr: "grin", blink: E.blinkAt(f, 4), tilt: id(4).tilt, headTilt: id(4).head } }];
  LISTA.forEach((k, i) => { const sd = 10 + i; actors.push({ x: i * 2.0, y: 0, z: 0, outfit: { ...E.OFICIOS[k] }, seed: sd, s: 0.85, bob: id(sd).bob,
    opts: { mode: "stand", expr: i % 3 ? "neutral" : "grin", blink: E.blinkAt(f, sd), tilt: id(sd).tilt, headTilt: id(sd).head, prop: k === "arqueologo" ? "lupa" : k === "minero" ? "linterna" : null } }); });
  const k = Math.floor(f / 10), x = k === 0 ? -2.6 : (k - 1) * 2.0;
  const cam = E.camFromKeys([{ f: 0, pos: [x + 0.15, 1.45, 2.9], look: [x, 1.2, 0], fov: 40 }, { f: 1, pos: [x + 0.15, 1.45, 2.9], look: [x, 1.2, 0], fov: 40 }], 0, {});
  return { cam, actors, light: "mediodia", shadow: [x, 0, 0, 10], dof: { cInf: 0 } };
}
