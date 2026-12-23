// Muestra del sistema de partículas (particulas.js): 12 planos de 15 cuadros, uno por tipo. Con VIEW=-1 se dibuja sin partículas y con VIEW=-5, con cinco sistemas a la vez (para medir; los VIEW positivos son las vistas de depuración del motor).
import * as E from "/motor/web/engine.js";
import * as S from "/motor/web/suelos.js";
import * as PT from "/motor/web/particulas.js";
import * as A from "/motor/web/actualidad.js";
const { THREE } = E;
export const LOOK = "suave";
export const EXPO = 1.2;
export const TOTAL = 180;
export const CUES = [];
export const MUSIC = { drone: false };
const VER = +(new URLSearchParams(location.search).get("view") || 0), W = {}, P = {}, X = [0, 200, 400, 600, 800, 1000]; // un lugar cada 200 m
const enX = (k, fn) => { const antes = new Set(E.root.children); fn(X[k]); const G = new THREE.Group(); [...E.root.children].filter((o) => !antes.has(o)).forEach((o) => G.add(o)); E.root.add(G); return G; };
const PLANOS = ["chispas", "brasas", "humo", "polvo", "lluvia", "nieve", "petalos", "hojas", "gotas", "destellos", "pasto", "papelitos"];
const muro = (x, z, w, h, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.4).translate(0, h / 2, 0), S.util.std({ color: c, roughness: 0.95 })); m.position.set(x, 0, z); m.castShadow = m.receiveShadow = true; E.root.add(m); };
const plano = (x, c) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(160, 160).rotateX(-Math.PI / 2), S.util.std({ color: c, roughness: 1 })); p.position.set(x, -0.04, 0); p.receiveShadow = true; E.root.add(p); };
export function build() {
  W.taller = enX(0, (x) => { plano(x, "#4a4a4e"); S.adoquines(x, 0, 14, 12, { seed: 3 }); muro(x, -3, 14, 5, "#5a4238"); S.barril(x - 1.9, -1.8, 1); S.caja(x + 1.9, -1.9, 1, 0.3); const y = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.75, 0.45).translate(0, 0.375, 0), S.util.std({ color: "#3a3d44", metalness: 0.7, roughness: 0.4 })); y.position.set(x + 0.75, 0, 0.35); y.castShadow = true; E.root.add(y); W.luzCh = E.luz(x + 0.7, 1.1, 0.9, "#ffb060", 14, 7, { siempre: true }); });
  W.campa = enX(1, (x) => { plano(x, "#8a6a48"); S.tierra(x, 0, 24, 16, { seed: 5 }); S.arbol(x - 5, -6, 1.2, 4); S.arbol(x + 5.5, -7, 1.3, 6); S.rocas([[x + 2.6, -2.4, 0.5], [x - 2.8, -2, 0.4]], 4); });
  W.fuego = enX(1, (x) => { W.fog = S.fogata(x + 0.75, 0.3, 0.75, { humo: false }); });
  W.barril = enX(1, (x) => { S.barril(x + 0.8, 0.1, 1); });
  W.plaza = enX(2, (x) => { plano(x, "#6a6c70"); S.adoquines(x, 0, 16, 16, { seed: 8 }); muro(x, -6, 18, 5.5, "#a8614a"); S.charco(x + 0.75, 0.75, 0.75, 2); S.barril(x - 2.6, -3.5, 1); });
  W.nieve = enX(3, (x) => { plano(x, "#eef3fa"); for (let i = 0; i < 6; i++) E.tree(x - 9 + i * 3.6, -7 - (i % 3) * 2, 1.2 + 0.2 * (i % 2), "pino", i + 1); E.hill(x, -90, 60, 9, S.util.std({ color: "#e8eef8", roughness: 1 })); });
  W.prado = enX(4, (x) => { plano(x, "#6f9a3e"); S.pasto(x, 0, 18, 14, { foco: [x, 1, 6], seed: 1, flores: 0.1 }); S.arbol(x + 3.4, -4, 1.2, 2); S.arbol(x - 5, -6, 1.3, 7); });
  W.cancha = enX(5, (x) => { plano(x, "#5f9438"); S.pasto(x, 0, 16, 12, { alto: 0.1, seed: 4, flores: 0, piedras: 0 }); S.arbol(x - 4, -6, 1.2, 3); });
  W.bola = A.pelota(0.15); W.bola.position.set(0, -5, 0);
  const x = X, i = (k) => PLANOS.indexOf(k) * 15; // los que salen de golpe parten 2 a 3 cuadros después del corte
  P.chispas = [PT.particulas("chispas", { en: [x[0] + 0.55, 0.82, 0.5], f0: i("chispas"), dir: [-0.55, 0.75, 0.45], dur: 15 })];
  P.brasas = [PT.particulas("brasas", { en: [x[1] + 0.75, 0.45, 0.3], viento: -0.25, f0: -200 })];
  P.humo = [PT.particulas("humo", { en: [x[1] + 0.8, 0.95, 0.1], viento: [0.35, 0, -0.1], f0: -200 })];
  P.polvo = [PT.particulas("polvo", { en: [x[1], 0.05, 0.25], f0: i("polvo") + 1 })];
  P.lluvia = [PT.particulas("lluvia", { en: [x[2], 0, 0.5], viento: 0.9, suelo: 0.07 })];
  P.nieve = [PT.particulas("nieve", { en: [x[3], 0, 0.5], viento: 0.5 })];
  P.petalos = [PT.particulas("petalos", { en: [x[4], 0.03, 0], viento: [-0.6, 0, 0.1] })];
  P.hojas = [PT.particulas("hojas", { en: [x[1], 0.02, 0], viento: [0.8, 0, 0] })];
  P.gotas = [PT.particulas("gotas", { en: [x[2] + 0.1, 0.09, 0.75], f0: i("gotas") + 1, suelo: 0.07 })];
  P.destellos = [PT.particulas("destellos", { en: [x[4], 0.1, 0.3] })];
  P.pasto = [PT.particulas("pasto", { en: [x[5] + 0.45, 0.06, 0.4], dir: [0.5, 1, 0.1], f0: i("pasto") + 1 })];
  P.papelitos = [PT.particulas("papelitos", { en: [x[2], 0.08, 0] })];
  const e = [x[1], 0.02, 0]; P.cinco = [PT.particulas("chispas", { en: [x[1], 1, 0.4], f0: 0, bucle: true }), PT.particulas("humo", { en: [x[1] + 0.8, 0.9, 0], f0: -200 }), PT.particulas("lluvia", { en: e }), PT.particulas("hojas", { en: e }), PT.particulas("papelitos", { en: e })];
}
const V = { // plano: [lugares, luz, vestuario, x del personaje, opciones, cámara {dist, alto, az, y, x}]
  chispas: [["taller"], "noche", { ...E.OFICIOS.obrero }, -0.45, { expr: "concentrado", brazos: ["cintura", "senala"] }, { dist: 4.2, y: 1.15 }],
  brasas: [["campa", "fuego"], "noche", E.OFICIOS.campesino, -0.6, { expr: "feliz", brazos: ["abrazo", "abrazo"] }, { dist: 4.8, y: 1.3 }],
  humo: [["campa", "barril"], "mediodia", E.OFICIOS.bombero, -0.6, { expr: "asombro", brazos: ["cabeza", "boca"] }, { dist: 5.4, y: 1.6 }],
  polvo: [["campa"], "tarde", E.OFICIOS.explorador, 0, { expr: "grito", brazos: ["abrazo", "abrazo"] }, { dist: 4.4, y: 0.95 }],
  lluvia: [["plaza"], "storm", E.OFICIOS.pescador, -0.2, { expr: "triste", brazos: ["cruzados", "cruzados"] }, { dist: 4.6, y: 1.15 }],
  nieve: [["nieve"], "manana", E.OFICIOS.ballenero, -0.2, { expr: "asombro", brazos: ["abrazo", "abrazo"] }, { dist: 4.6, y: 1.35 }],
  petalos: [["prado"], "mediodia", E.OFICIOS.enfermera, -0.2, { expr: "feliz", brazos: ["corazon", "abrazo"] }, { dist: 4.4, y: 1.3 }],
  hojas: [["campa"], "tarde", E.OFICIOS.profesor, -0.2, { expr: "neutral", brazos: ["menton", "abrazo"] }, { dist: 4.5, y: 1.2 }],
  gotas: [["plaza"], "mediodia", E.OFICIOS.marinero, 0.1, { expr: "laugh", brazos: ["arriba", "arriba"] }, { dist: 4.0, y: 0.95 }],
  destellos: [["prado"], "noche", E.OFICIOS.cientifico, -0.2, { expr: "asombro", brazos: ["abrazo", "boca"] }, { dist: 4.4, y: 1.3 }],
  pasto: [["cancha"], "mediodia", E.OFICIOS.futbolista, -0.35, { expr: "concentrado", brazos: ["abrazo", "abrazo"] }, { dist: 3.9, y: 0.85 }],
  papelitos: [["plaza"], "mediodia", E.OFICIOS.hincha, 0, { expr: "grito", brazos: ["puno", "puno"] }, { dist: 4.6, y: 1.4 }],
};
const LUGAR = { taller: 0, campa: 1, plaza: 2, nieve: 3, prado: 4, cancha: 5 };
export function frame(f) {
  const ff = E.clamp(f, 0, TOTAL - 1), k = Math.min(11, Math.floor(ff / 15)), t = ff - k * 15, nom = PLANOS[k], [lug, light, outfit, px, opts, c] = V[nom], x = X[LUGAR[lug[0]]];
  for (const n of ["taller", "campa", "fuego", "barril", "plaza", "nieve", "prado", "cancha"]) W[n].visible = lug.includes(n);
  if (nom === "brasas") W.fog.userData.anim(ff);
  const van = VER === -1 ? [] : VER === -5 ? P.cinco : P[nom]; for (const l of Object.values(P)) for (const p of l) p.visible = false; for (const p of van) p.anim(f);
  const g = nom === "polvo" || nom === "gotas" ? E.gesto(ff, k * 15, "aterriza") : { bob: 0, sq: 0 }, v = E.vivo(ff, k + 1);
  W.bola.visible = nom === "pasto"; if (W.bola.visible) W.bola.position.set(x + 0.5 + 0.07 * t, 0.15 + 0.12 * t - 0.005 * t * t, 0.45);
  const a = { x: x + px, y: 0, z: 0, s: 1, seed: k + 3, outfit, bob: g.bob + v.bob * 0.4, sq: g.sq, side: nom === "pasto", opts: { mode: "stand", ...opts } };
  if (nom === "pasto") a.opts = { mode: "corre", phase: 0.42, expr: "concentrado" };
  return { cam: E.toma("empuje", ff, k * 15 - 60, k * 15 + 75, { at: [x + (c.x ?? 0.1), c.y, 0], dist: c.dist, alto: c.alto ?? 0.25, az: c.az ?? 6, arco: 0.6, fov: 42, mano: 0.2 }), actors: [a], light, shadow: [x, 0, 0, 9], dof: { cInf: 0 } };
}
