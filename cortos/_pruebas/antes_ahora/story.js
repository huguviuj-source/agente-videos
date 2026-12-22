// La misma escena sirve para comparar versiones del motor (solo usa funciones que existían antes del 2026-12-22).
import * as E from "/motor/web/engine.js";
import * as S from "/motor/web/suelos.js";
import * as A from "/motor/web/actualidad.js";
export const LOOK = "suave", BLUR = false, TOTAL = 3, CUES = [], MUSIC = {};
const { THREE } = E, G = [], OF = (k, seed) => ({ outfit: { ...E.OFICIOS[k] }, seed });
const grupo = (fn) => { const antes = new Set(E.root.children); fn(); const g = new THREE.Group(); E.root.children.filter((o) => !antes.has(o)).forEach((o) => g.add(o)); E.root.add(g); G.push(g); };
export function build() {
  const p = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), E.toon("#e8dcc4", E.PAINT.plaster("#e8dcc4"))); p.position.set(0, 3, -1.6); p.receiveShadow = true; E.root.add(p); S.tablas(0, 1.4, 12, 6, { y: 0, pilotes: false });
  grupo(() => { A.copa(1.5).position.set(-0.35, 0, 0.1); A.pelota(0.2, { contorno: false }).position.set(0.42, 0.2, 0.55); });
  grupo(() => { S.barril(-0.72, -0.1, 1, 0.3, 0); S.caja(0.35, -0.2, 0.9, 0.25, 0, "#b88a5a", "UVAS"); S.linterna(-0.72, 0.9, -0.1, { s: 1.1, I: 3 }); });
  grupo(() => { A.disco(1, "#ffb02e").position.set(-0.55, 0.35, -0.9); });
}
export function frame(f) {
  const i = Math.max(0, Math.min(2, Math.round(f))); G.forEach((g, k) => { g.visible = k === i; });
  const act = [[{ ...OF("futbolista", 6), x: 0.62, z: -0.7, s: 0.82, opts: { prop: "trofeo", expr: "feliz" } }], [{ outfit: E.DON_PANCHO, seed: 4, x: -0.12, z: 0.35, s: 0.72, opts: { prop: "taza", expr: "feliz" } }], [{ ...OF("cantante", 9), x: 0.42, z: 0, s: 0.92, opts: { prop: "microfono", expr: "canta" } }]][i];
  return { light: "mediodia", cam: { pos: [0.5, 1.5, 4.1], look: [0, 0.95, 0], fov: 38 }, actors: act.map((a) => ({ y: 0, ...a, opts: { mode: "stand", ...a.opts } })), dof: { cInf: 0 }, shadow: [0, 0, 0, 4] };
}
