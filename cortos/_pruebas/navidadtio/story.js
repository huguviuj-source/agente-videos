// Prueba: elenco y living del corto "el tío de la Navidad" (peinados nuevos, manos en la guata, moño en la manga, pavo, árbol).
import { E, O, carta, living, LUZ_LIVING, L, TIO, CINTA, regalo } from "/navidadtio/base.js";
export const LOOK = "suave", EXPO = 1.25, TOTAL = 5, CUES = [], MUSIC = { bpm: 100, stop: 99, drone: false };
let R;
export function build() { R = living(); }
export function frame(f) { const n = Math.round(f); R.anim(f, { puerta: n === 1 ? 0.8 : 0, regalos: n === 1 });
  const cam = [{ pos: [0, 1.75, 4.6], look: [0, 1.35, 0], fov: 50 }, { pos: [0.2, 2.0, 7.4], look: [0, 1.35, -1], fov: 58 }, { pos: [-0.35, 1.35, 1.75], look: [-0.35, 0.85, 0.1], fov: 40 }, { pos: [0.1, 1.7, 6.2], look: [0, 1.0, 2], fov: 50 }, { pos: [2.2, 1.6, 1.7], look: [2.75, 1.2, -1.9], fov: 50 }][n];
  const cara = { expr: "neutral" }, actors = n === 0 ? [carta("pedro", -0.55, 2, {}, { expr: "feliz", facing: 0.3, brazos: ["cae", "explica"] }), carta("gordon", 0.5, 2, {}, { expr: "laugh", brazos: "cruzados" })]
    : n === 3 ? [carta("tio", -1.05, 3, {}, { expr: "pained", brazos: "guata" }, { outfit: { ...TIO, cinta: CINTA } }), carta("abuela", -0.35, 2.6, {}, { expr: "smile" }), carta("mama", 0.35, 2.6, {}, cara), carta("papa", 1.0, 2.6, {}, cara), carta("nino", 0, 3.6, {}, { expr: "asombro" }), carta("nina", 0.75, 3.6, {}, { expr: "feliz" })]
    : n === 1 ? [carta("abuela", -1.2, -0.65, {}, { expr: "smile" }), carta("mama", -0.35, -0.65, {}, cara), carta("papa", 0.5, -0.65, {}, cara), carta("tio", 1.45, 0.1, {}, { brazos: "guata", expr: "guino" }), carta("nino", -2.05, 0.2, {}, { expr: "asombro" })] : [];
  return { cam, actors, light: LUZ_LIVING, reflejo: "casa", color: "calido", shadow: [0, 0, 0, 7], dof: { cInf: 0 } }; }
