// Prueba de vidrio con transmisión y de suaviza(): mesa junto a una ventana al atardecer. Cuadros: 0 mesa completa, 10 vaso de cerca con el personaje detrás, 20 suaviza (atrás sin, adelante con), 30 esmerilado, color, jugo, lupa, matraz y farol.
import * as E from "/motor/web/engine.js";
import * as M from "/motor/web/materiales.js";
import * as O from "/motor/web/objetos.js";
const { THREE } = E, { mtx } = M;
export const LOOK = "suave", BLUR = false, REFLEJO = "casa", EXPO = 1.2, TOTAL = 40, CUES = [], MUSIC = {};
const REAL = true, Y = 0.762; // REAL = false: el vidrio de antes, para comparar imagen y tiempo
const A = new THREE.Group(), B = new THREE.Group();
export function build() {
  const pone = (g, m, x, y, z) => { const e = new THREE.Mesh(g, m); e.position.set(x, y, z); e.castShadow = e.receiveShadow = true; E.root.add(e); return e; };
  const piso = pone(new THREE.PlaneGeometry(10, 10).rotateX(-Math.PI / 2), E.toon("#ffffff", E.PAINT.planks("#8a6240")), 0, 0, 0); { const u = piso.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 7, u.getY(i) * 7); }
  // pared del fondo con ventana (hueco de 1.3 x 1.2) y un cielo de atardecer detrás
  const pm = M.std({ color: "#c9b79a", roughness: 0.95 }, 0.3), zP = -1.5; pone(new THREE.BoxGeometry(3, 3, 0.12), pm, -1.99, 1.5, zP); pone(new THREE.BoxGeometry(3, 3, 0.12), pm, 2.29, 1.5, zP); pone(new THREE.BoxGeometry(1.3, 0.95, 0.12), pm, 0.15, 0.475, zP); pone(new THREE.BoxGeometry(1.3, 0.8, 0.12), pm, 0.15, 2.6, zP);
  const cielo = M.lienzo(64, 512, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, "#5a6aa8"); q.addColorStop(0.45, "#e8a27a"); q.addColorStop(0.72, "#ffcf7a"); q.addColorStop(0.73, "#5a4a5e"); q.addColorStop(1, "#3a3040"); g.fillStyle = q; g.fillRect(0, 0, w, h); });
  const c = pone(new THREE.PlaneGeometry(5, 3), new THREE.MeshBasicMaterial({ map: cielo }), 0.15, 1.5, -3.2); c.castShadow = false;
  const a = new M.Arma(), md = M.madera("#6a4024", { barniz: 0.6 }); for (const x of [-0.65, 0, 0.65]) a.p(M.tabla(0.05, 1.25, 0.07, 0.006, { eje: "y" }), md, mtx(x + 0.15, 1.57, zP + 0.05)); for (const y of [0.95, 1.57, 2.2]) a.p(M.tabla(1.4, 0.05, 0.07, 0.006), md, mtx(0.15, y, zP + 0.05)); a.fin();
  O.mesa({ w: 1.7, d: 0.8, barniz: 0.7 }); const p = { y: Y, real: REAL ? undefined : false };
  E.root.add(A, B); const b = { ...p, padre: B }; p.padre = A;
  O.vaso({ ...p, x: 0.0, z: 0.2, con: "#cfe6ee", claro: true, lleno: 0.75 }); O.botella({ ...p, x: -0.13, z: 0.06, vidrio: "#2f7a3a", vacia: true, etiqueta: "VALLE", yaw: 0.5 }); O.vaso({ ...p, tipo: "copa", x: 0.13, z: 0.1 });
  // segunda mesa: el resto de los vidrios
  const pf = [[0, 0.002], [0.032, 0], [0.036, 0.006], [0.036, 0.1], [0.0345, 0.1015], [0.033, 0.1], [0.033, 0.006], [0, 0.005]], ju = [[0, 0.007], [0.0322, 0.007], [0.0322, 0.074], [0.0322, 0.075], [0.0314, 0.0752], [0, 0.0752]];
  const fr = (x, z, v, l) => { const a = new M.Arma(); a.p(M.lat(pf, 48, { e: 0.001 }), v); if (l) a.p(M.lat(ju, 48, { e: 0 }), l); a.fin({ x, y: Y, z, s: 1.15, padre: B }); };
  if (REAL) { fr(-0.16, 0.2, M.esmerilado()); fr(-0.05, 0.22, M.vidrioReal(), M.liquidoReal("jugo")); fr(0.06, 0.2, M.vidrioColor("#4f8fd0")); }
  O.lupa({ ...b, x: 0.17, z: 0.16, s: 1 }); O.laboratorio("matraz", { ...b, x: -0.13, z: 0.02, color: "#3fae4a" }); O.farolParafina({ ...b, x: 0.13, z: -0.12 }); O.botella({ ...b, tipo: "bebida", x: 0.01, z: 0.0 });
  // suaviza: atrás la pieza dura, adelante la misma suavizada
  const cruz = new THREE.Shape([[-1, -3], [1, -3], [1, -1], [3, -1], [3, 1], [1, 1], [1, 3], [-1, 3], [-1, 1], [-3, 1], [-3, -1], [-1, -1]].map(([x, y]) => new THREE.Vector2(x * 0.012, y * 0.012)));
  const G = [[new THREE.BoxGeometry(0.07, 0.07, 0.07), M.loza("#d8c49a"), { bisel: 0.008 }, 0.035], [new THREE.CylinderGeometry(0.036, 0.036, 0.07, 8), M.plastico("#b8402e", { liso: true }), { bisel: 0.006, angulo: 50 }, 0.035], [new THREE.ExtrudeGeometry(cruz, { depth: 0.03, bevelEnabled: false }).translate(0, 0, -0.015), M.metal(M.LATON), { bisel: 0.004 }, 0.036]];
  G.forEach(([g, m, o, h], i) => { const x = 0.42 + i * 0.12; pone(g, m, x, Y + h, 0.04).rotation.y = 0.5; pone(M.suaviza(g, { clave: "prueba" + i, ...o }), m, x, Y + h, 0.2).rotation.y = 0.5; });
  E.luz(-0.9, 1.7, 1.0, "#ffd9a8", 5, 5, { siempre: true });
}
const CAM = [{ pos: [0.04, 1.02, 1.3], look: [0.0, 0.94, 0], fov: 38 }, { pos: [0.03, 0.87, 0.66], look: [0.0, 0.85, 0.1], fov: 36 }, { pos: [0.54, 1.12, 0.88], look: [0.54, 0.79, 0.12], fov: 40 }, { pos: [0.0, 1.04, 1.12], look: [0.0, 0.88, 0.1], fov: 38 }];
export const frame = (f) => { const i = Math.min(3, Math.max(0, Math.floor(f / 10))), cam = CAM[i]; A.visible = i < 3; B.visible = i === 3;
  return { cam, light: "tarde", shadow: [0.1, 0.6, 0, 2.4], dof: { at: [0.02, 0.8, 0.15], cInf: i === 1 ? 5 : 3 }, actors: [{ outfit: E.DON_PANCHO, seed: 4, x: i === 1 ? -0.02 : 0.02, y: i === 1 ? -0.3 : -0.12, z: -0.75, s: 0.72, opts: { mode: "stand", expr: "feliz" } }] }; };
