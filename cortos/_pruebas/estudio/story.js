// Prueba del set de TV y los objetos de actualidad (2026-12-22): 0 reportera y animador, 1 Don Pancho con celular gigante, 2 copa, disco y pelota,
// 3 público visto desde la tarima. También prueba leer words.json y la boca que habla.
import * as E from "/motor/web/engine.js";
import * as A from "/motor/web/actualidad.js";
const { words: WORDS } = await (await fetch("/once/words.json")).json();
const { THREE } = E;
export const LOOK = "suave";
export const EXPO = 1.2;
export const TOTAL = 40;
export const CUES = [];
export const MUSIC = { bpm: 100, stop: 99, drone: false };
const W = {};
const grupo = (fn) => { const antes = new Set(E.root.children), r = fn(), G = new THREE.Group(); [...E.root.children].filter((o) => !antes.has(o)).forEach((o) => G.add(o)); E.root.add(G); return [r, G]; };
export function build() {
  [W.tv, W.tvG] = grupo(() => A.estudio({ titulo: "HOY EN CHILE", bajada: "LO QUE TODOS COMENTAN" }));
  [W.tel] = [A.telefono({ alto: 2.3 })]; W.copa = A.copa(1.5); W.disco = A.disco(1); W.bola = A.pelota(0.2);
  [W.con, W.conG] = grupo(() => A.escenario({ colores: ["#ffb02a", "#e8354a"], texto: "CHILE" }));
}
export function frame(f) {
  const k = Math.max(0, Math.min(3, Math.floor(f / 10))), tv = k < 3; W.tvG.visible = tv; W.conG.visible = !tv; W.tel.visible = k === 1; W.copa.visible = W.disco.visible = W.bola.visible = k === 2;
  const h = E.hablar(f + 20, WORDS, 4), P = (x, y, z, outfit, seed, opts, s = 1) => ({ x, y, z, s, outfit, seed, opts: { mode: "stand", ...opts } });
  W.tel.position.set(0.72, 0.02, 1.2); W.tel.rotation.y = -0.25; W.tel.pantalla("a" + k, (g, w, hh) => A.pantallaViral(g, w, hh, { numero: "2.300.000", texto: "REPRODUCCIONES" }));
  W.copa.position.set(-0.5, 1.07, 0.35); W.disco.position.set(0.55, 1.07, 0.1); W.disco.rotation.set(-0.12, -0.25, 0); W.bola.position.set(0.05, 1.27, 0.55);
  if (k === 0) return { cam: { pos: [0.3, 1.9, 5.2], look: [0, 1.75, -1], fov: 42 }, light: "mediodia", shadow: [0, 0, 0, 8], actors: [P(-0.75, 0.25, -1.4, E.OFICIOS.reportera, 21, { expr: "atento", brazos: ["explica", "cae"] }), P(0.75, 0.25, -1.4, E.OFICIOS.animador, 22, { expr: "asombro", brazos: ["cae", "senala"] })], dof: { at: [0, 1.5, -1.4], cInf: 6 } };
  if (k === 1) return { cam: { pos: [0, 1.5, 5.6], look: [0.1, 1.25, 1.8], fov: 42 }, light: "mediodia", shadow: [0, 0, 2, 6], actors: [P(-0.42, 0, 2, E.DON_PANCHO, 4, { expr: "asombro", boca: h.boca, ceja: h.ceja, headTilt: h.headTilt, brazos: ["cae", "senala"] }, 0.95)], dof: { at: [0, 1.4, 2], cInf: 10 } };
  if (k === 2) return { cam: { pos: [0.2, 1.8, 3.9], look: [0.05, 1.55, 0.2], fov: 40 }, light: "mediodia", shadow: [0, 1, 0, 4], actors: [], dof: { at: [0, 1.4, 0.3], cInf: 10 } };
  W.con.anim(f * 3, { energia: 1, desdeTarima: true });
  return { cam: { pos: [0.9, 3.1, -4.2], look: [0.1, 2.0, 4], fov: 50 }, light: "concierto", shadow: [0, 1.3, -1, 8], actors: [P(0.25, W.con.alto, -1.4, E.OFICIOS.cantante, 23, { expr: "orgullo", brazos: ["celebra", "celebra"] })], dof: { cInf: 0 } };
}
