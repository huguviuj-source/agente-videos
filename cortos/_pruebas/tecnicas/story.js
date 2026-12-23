// Muestra de las técnicas que pidió martin (2026-12-23) en una sola plaza: sombras suaves, vidrio real, partículas, bordes biselados y color de cine.
// Cada 10 cuadros cambia la gradación de color (COLORES en engine.js); el último plano es el vidrio de cerca.
import * as E from "/motor/web/engine.js";
import * as M from "/motor/web/materiales.js";
import * as O from "/motor/web/objetos.js";
import * as K from "/motor/web/kit3d.js";
import * as S from "/motor/web/suelos.js";
import * as PT from "/motor/web/particulas.js";
const { THREE } = E, LOOKS = ["natural", "cine", "vivo", "calido", "frio", "recuerdo", "drama"];
export const LOOK = "suave", BLUR = false, TOTAL = LOOKS.length * 10 + 20, CUES = [], MUSIC = {};
let hojas, polvo;
export function build() {
  const malla = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; E.root.add(o); return o; };
  S.adoquines(0, 0, 14, 12); K.farol(0.85, -1.35, 3.1, 2);
  const muro = malla(new THREE.BoxGeometry(14, 5, 0.3), E.toon("#9cc4cf", E.PAINT.plaster("#9cc4cf"))); muro.position.set(0, 2.5, -2.6);
  O.banca({ padre: E.root, x: -0.75, z: -1.5 }); O.mesa({ padre: E.root, w: 0.9, d: 0.6 }).position.set(0.95, 0.06, 0.5);
  O.vaso({ padre: E.root, tipo: "vaso", lleno: 0.7, x: 0.78, y: 0.822, z: 0.62 }); O.botella({ padre: E.root, x: 1.08, y: 0.822, z: 0.42 });
  const bloque = malla(M.suaviza(new THREE.BoxGeometry(0.62, 0.5, 0.5), { bisel: 0.035, clave: "banquito" }), M.hormigon("#b9b2a4")); bloque.position.set(-1.25, 0.31, 0.75);
  hojas = PT.particulas("hojas", { en: [0, 0.08, 0], n: 90, viento: 0.8, semilla: 4 }); polvo = PT.particulas("destellos", { en: [0.3, 0.2, 0.2], n: 70, semilla: 8 });
}
export function frame(f) {
  const i = Math.min(LOOKS.length, Math.floor(f / 10)), t = f % 10, cerca = i === LOOKS.length; hojas.anim(f + 60); polvo.anim(f + 60);
  const actors = [{ outfit: E.DON_PANCHO, seed: 4, x: cerca ? 0.8 : -0.3, z: cerca ? -0.35 : 0.1, y: 0.06, opts: { mode: "stand", expr: cerca ? "feliz" : "picaro", brazos: cerca ? ["jarra", "cae"] : ["explica", "jarra"] } }];
  const cam = cerca ? { pos: [0.85 - 0.01 * t, 1.12, 1.55], look: [0.82, 1.13, 0.3], fov: 36 } : { pos: [0.7, 2.1, 5.0], look: [0.05, 1.2, 0], fov: 40 };
  return { cam, actors, light: cerca ? "tarde" : "mediodia", sombra: i === 0 && t < 5 ? 0.02 : 1, color: cerca ? "calido" : LOOKS[i], shadow: [0, 0, 0, 7], dof: { at: cerca ? [0.8, 1, 0.6] : [0, 1, 0], cInf: cerca ? 9 : 4 } };
}
