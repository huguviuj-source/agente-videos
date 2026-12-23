// Prueba de parecido con personas reales (pedido de martin 2026-12-23): pelo rizado con volumen, barba corta, caras y ropa.
import * as E from "/motor/web/engine.js";
import * as S from "/motor/web/suelos.js";
export const LOOK = "suave";
export const EXPO = 1.25;
export const CUES = [];
export const MUSIC = { bpm: 100, stop: 99, drone: false };
const P = { hat: "hair", hair: "#1d1512", hairStyle: "rizos", beard: "#1f1613", beardStyle: "corta", skin: "#b57d57" };
const CLUB = { ...E.OFICIOS.arquero, ...P, jacket: "#22232b", numero: 29, numeroCol: "#e0342c", short: "#22232b", shortCol: "#e0342c", medias: "#22232b", guantes: "#f6f4ec" };
const MUNDIAL = { ...E.OFICIOS.arquero, ...P, jacket: "#f2d428", numero: 1, numeroCol: "#17181e", short: "#f2d428", shortCol: "#17181e", medias: "#f2d428", guantes: "#f6f4ec" };
const H = [["concentrado", CLUB], ["feliz", MUNDIAL], ["orgullo", CLUB], ["grito", CLUB], ["triste", MUNDIAL], ["asombro", CLUB], ["nervous", MUNDIAL], ["atento", { ...MUNDIAL, build: "kid", beard: null, guantes: null, numero: null }]];
export const TOTAL = 2;
export function build() { S.llano(0, -200, 800, 600, { tipo: "pasto", seed: 2 }); }
export function frame(f) {
  const cerca = Math.round(f) === 1;
  const actors = (cerca ? H.slice(1, 3) : H).map(([expr, outfit], i) => ({ x: cerca ? (i - 0.5) * 0.95 : (i % 4 - 1.5) * 1.25, y: cerca ? 0 : i < 4 ? 2.1 : 0, z: 0, s: 0.85, shadow: false, blob: false, outfit, seed: 11, opts: { mode: "stand", expr, facing: i === 3 ? 0.4 : 0, blink: 0 } }));
  return { cam: cerca ? { pos: [0, 1.75, 3.0], look: [0, 1.55, 0], fov: 48 } : { pos: [0, 2.1, 9.6], look: [0, 1.9, 0], fov: 50 }, actors, light: "mediodia", shadow: [0, 0, 0, 10], dof: { cInf: 0 } };
}
