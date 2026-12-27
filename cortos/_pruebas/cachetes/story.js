// Banco de prueba de cortos/cabalas/base.js: cachetes de hámster, calzón, objetos, calle y casa por fuera.
import { E, M, calle, living, carta, vivo, calzon, billete, copaUvas, lentejas, llaves, maletaVacia, uva, corre, correVecino, fuegos, CON_CALZON, LUZ_CALLE, LUZ_LIVING, L, malla, O } from "/cabalas/base.js";
export const LOOK = "suave", EXPO = 1.25, TOTAL = 13, CUES = [], MUSIC = { bpm: 100, stop: 99, drone: false };
let G;
export function build() { living(); calle(); G = new E.THREE.Group(); G.position.set(300, 0, 0); E.root.add(G); O.mesa({ w: 2.4, d: 1.2, padre: G }); const y = 0.765; calzon({ x: -0.5, y: y + 0.35, z: 0, padre: G }); billete({ x: 0.1, y: y + 0.3, z: 0, s: 2, padre: G }); copaUvas({ x: 0.45, y, z: 0.1, padre: G }); lentejas({ x: -0.15, y, z: 0.3, padre: G }); llaves({ x: 0.25, y, z: 0.4, s: 1.5, padre: G }); maletaVacia({ x: 0.75, y, z: -0.1, s: 0.8, padre: G }); uva({ x: 0.1, y, z: 0.42, s: 2, padre: G }); }
export function frame(f) { const k = Math.round(f), t = k * 7, st = { light: LUZ_CALLE, dof: { cInf: 0 }, actors: [], fx: [] }, C = (p, l, fov = 45) => ({ pos: p, look: l, fov }), adentro = k === 3 || k === 4; living().mostrar(adentro); calle().mostrar(!adentro); calle().anim(t, { puerta: k === 6 ? 1 : 0 }); living().anim(t, { hora: [23, 59, 0] });
  if (k < 2) { st.cam = C([0, 1.5, 4.5], [0, 1.1, 0]); st.actors = [carta("nico", -0.6, 0, vivo(t, "nico"), { expr: "shock", cachetes: k ? 1 : 0.4 }, {}, CON_CALZON), k ? corre("nico", 0, 0, 0.7, 0, 1, 3, { cachetes: 1, expr: "nervous" }) : carta("nico", 0.7, 0, {}, { expr: "nervous", cachetes: [0, 1] })]; st.fx = fuegos(40); }
  else if (k === 2) { st.cam = C([299.45, 1.25, 1.3], [299.5, 1.08, 0]); st.light = LUZ_LIVING; }
  else if (k === 3) { st.cam = C([-0.3, 1.9, 4.6], [-0.35, 1.5, -1], 55); st.light = LUZ_LIVING; st.actors = [carta("nico", -0.35, -0.65, {}, {}), carta("pancho", 1.5, 0.2, {}, {})]; }
  else if (k === 4) { st.cam = C([L.mesa[0] + 0.2, 1.5, 1.4], [L.mesa[0] + 0.15, 0.8, 0.2], 45); st.light = LUZ_LIVING; }
  else if (k === 5) { st.cam = C([0, 1.7, -1.5], [0, 1.6, -8.6], 58); st.fx = fuegos(40); }
  else if (k === 6) { st.cam = C([-1.3, 1.5, -3.2], [-1.3, 1.3, -8.6], 50); st.actors = [carta("nico", -1.3, -7.4, {}, {}, { y: 0.16 })]; }
  else if (k === 7) { st.cam = C([1.4, 1.35, -10.9], [1.3, 1.25, -8.6], 60); st.actors = ["nico", "mama", "abuela"].map((q, i) => carta(q, 0.8 + i * 0.5, -8.15, {}, { expr: "shock" }, { y: 0.03 })); st.fx = fuegos(40, { centro: [0, 14, 40] }); }
  else if (k === 8) st.cam = C([1.4, 1.35, -8.75], [1.35, 0.8, -9.5], 40);
  else if (k === 9) { st.cam = C([300.7, 1.7, 1.2], [300.75, 0.9, -0.1]); st.light = LUZ_LIVING; }
  else if (k === 12) { st.cam = C([0, 62, 4], [0, 0, -20], 52); }
  else if (k === 10) { st.cam = C([20, 2.4, 9], [26, 1, -4], 55); st.actors = [0, 1, 2, 3, 4].map((i) => correVecino(i, 0, 0, 22 + i * 1.4, -1 + (i % 3), i % 2 ? 1 : -1)); st.fx = fuegos(40); }
  else { st.cam = C([-6, 1.8, 6], [2, 1.3, -4], 50); st.fx = fuegos(40); }
  st.shadow = [st.cam.look[0], 0, st.cam.look[2], k === 9 ? 40 : 7]; return st; }
