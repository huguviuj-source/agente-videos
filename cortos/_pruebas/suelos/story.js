// Prueba de suelos y objetos con más detalle (pedido de martin 2026-12-09, referencia RicksClips):
// campo con carretera y árbol frondoso, copa de cerca, vía de tren en el desierto, mina con faroles, calle de pueblo y costa.
import * as E from "/motor/web/engine.js";
import * as K from "/motor/web/kit3d.js";
import * as S from "/motor/web/suelos.js";
const { THREE } = E;

export const LOOK = "suave";
export const EXPO = 1.25;
export const TOTAL = 420;
export const CUES = [];
export const MUSIC = { bpm: 100, stop: 99, drone: false };
const M = (c, map, o) => K.mate(c, map, o);

// cada escenario lejos de los otros (para que no se vean entre sí)
const A = [0, 0], C = [0, -500], D = [0, 500], EE = [500, 0], F = [-500, 0];
const piso = (o, c, map, rep = 60) => { const m = M(c, map); if (map) { map.repeat.set(rep, rep); } const p = new THREE.Mesh(new THREE.PlaneGeometry(480, 480).rotateX(-Math.PI / 2), m); p.position.set(o[0], -0.03, o[1]); p.receiveShadow = true; E.root.add(p); };
export function build() {
  for (let i = 0; i < 6; i++) E.cloud(-300 + i * 160, 260 + E.hash(i, 2) * 60, -900, 140, i).traverse((o) => { o.castShadow = false; });

  // ---- A/B: campo con carretera, cerco de alambre y árbol grande
  { const [x, z] = A;
    piso(A, "#ffffff", E.ctex("lejA", 256, 256, (g, w, h) => { g.fillStyle = "#6f9a3e"; g.fillRect(0, 0, w, h); const r = E.rng(2); for (let i = 0; i < 2000; i++) { g.fillStyle = r() > 0.5 ? "#7aa646" : "#62893a"; g.fillRect(r() * w, r() * h, 3, 3); } }), 80);
    for (let i = 0; i < 8; i++) E.hill(x - 160 + i * 50, z - 140 - (i % 3) * 30, 70, 22 + (i % 4) * 8, M("#ffffff", E.PAINT.grass("#6f8f45")));
    S.camino(x, z - 6, 120, 7);
    S.pasto(x, z + 6, 44, 14, { foco: [x - 1, z + 3, 11], seed: 1 });
    S.pasto(x, z - 18, 44, 14, { densidad: 7, seed: 2, flores: 0.1 });
    const trigo = E.ctex("trigo", 256, 256, (g, w, h) => { for (let i = 0; i < 32; i++) { g.fillStyle = i % 2 ? "#cdb56a" : "#bfa458"; g.fillRect(0, i * 8, w, 8); } const r = E.rng(3); for (let i = 0; i < 3000; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,240,180,0.35)" : "rgba(120,90,40,0.25)"; g.fillRect(r() * w, r() * h, 2, 3); } });
    trigo.repeat.set(10, 8); const tr = new THREE.Mesh(new THREE.PlaneGeometry(160, 90).rotateX(-Math.PI / 2), M("#ffffff", trigo)); tr.position.set(x, 0.0, z - 70); tr.receiveShadow = true; E.root.add(tr);
    S.cerco(x - 60, z - 11.6, x + 60, z - 11.6, { tipo: "alambre" });
    S.cerco(x - 44, z + 12.6, x + 44, z + 12.6, { tipo: "alambre" });
    S.arbol(x + 3.5, z + 1.6, 1.3, 2);
    S.arbol(x - 24, z + 9, 1.0, 5); S.arbol(x + 22, z - 20, 1.2, 7); S.arbol(x - 14, z - 24, 0.9, 3); S.arbol(x + 40, z - 26, 1.1, 8); S.arbol(x - 40, z - 30, 1.2, 9);
    S.arbusto(x - 9, z + 4, 1.1, 1); S.arbusto(x + 9, z + 10.5, 0.9, 2, { flores: false });
    S.rocas([[x - 3.2, z + 7.4, 0.35], [x - 2.7, z + 7.9, 0.22], [x + 7.5, z + 3.2, 0.3]], 3, true); }

  // ---- C: vía de tren en el desierto con pared de cañón de colores
  { const [x, z] = C;
    piso(C, "#c98a5c", null);
    S.tierra(x, z + 1, 60, 26, { color: "#c98a5c", huellas: false, seed: 21 });
    S.via(x, z + 0.5, 120);
    S.paredRoca(x, z - 7, 130, 16, { color: "#c07a4a", estratos: ["#c87a4a", "#d99a66", "#b86a40", "#e2b080", "#a85c3a", "#cf8a58"], seed: 5, prof: 0.9 });
    S.rocas([[x - 10, z - 4.5, 0.9], [x - 7, z - 5.2, 1.3], [x + 8, z - 4.8, 1.0], [x + 4, z + 6.5, 0.6], [x + 20, z - 4.6, 1.1]], 9, false, "#b96a3c");
    S.pedregal(x - 4, z + 8, 14, 6, { seed: 22 });
    for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 7, 8), M("#6a5038")); p.position.set(x - 40 + i * 18, 3.5, z + 3.4); E.add(p); const t = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 1.4), M("#6a5038")); t.position.set(x - 40 + i * 18, 6.6, z + 3.4); E.add(t); } }

  // ---- D: mina: pasillo con paredes de roca, vigas, faroles, cajas de dinamita y barril
  { const [x, z] = D;
    S.tierra(x, z, 22, 4.4, { color: "#6e5440", huellas: false, matas: false, seed: 31 });
    S.paredRoca(x, z - 2.1, 22, 4.2, { color: "#a87448", seed: 7, prof: 0.45 });
    S.paredRoca(x, z + 2.1, 22, 4.2, { color: "#a07048", seed: 8, prof: 0.45, yaw: Math.PI });
    S.paredRoca(x + 10.5, z, 5, 4.2, { color: "#9a6a44", seed: 9, prof: 0.5, yaw: -Math.PI / 2 });
    const techo = new THREE.Mesh(new THREE.PlaneGeometry(22, 4.4).rotateX(Math.PI / 2), M("#7a5a3c")); techo.position.set(x, 3.6, z); E.add(techo);
    for (let k = 0; k < 6; k++) { const px = x - 8 + k * 3.2;
      for (const sg of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.26, 3.5, 0.26), M("#8a6440")); p.position.set(px, 1.75, z + sg * 1.75); E.add(p); }
      const v = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 4.0), M("#7a5634")); v.position.set(px, 3.45, z); E.add(v);
      if (k % 2 === 0) S.linterna(px + 0.25, 2.2, z - 1.55, { s: 1.6 }); }
    S.caja(x - 1.8, z - 1.2, 1.0, 0.15, 0, "#b88a5a", "DINAMITA"); S.caja(x - 1.6, z - 1.25, 0.8, -0.15, 0.7, "#c29462", "CHILE");
    S.caja(x + 1.6, z + 1.3, 0.9, Math.PI - 0.4, 0, "#a87a4a", "COBRE");
    S.barril(x - 3.4, z + 1.35, 1.0, 0.4);
    S.rocas([[x + 3.5, z - 1.6, 0.35], [x + 4.2, z - 1.4, 0.25], [x - 5.5, z + 1.6, 0.3]], 12, false, "#9a6a44"); }

  // ---- E: calle de pueblo: adoquines + asfalto, veredas, edificios, faroles, barriles, charco
  { const [x, z] = EE;
    piso(EE, "#8a8680", null);
    S.adoquines(x - 9, z, 18, 8, { seed: 41 });
    S.asfalto(x + 9, z, 18, 8, { seed: 42 });
    S.vereda(x, z - 5.5, 36, 3, { seed: 43 });
    const EC = ["#e3d6bd", "#c9b79c", "#d8cbb0", "#a8b3bd", "#cdb89a"];
    for (let i = 0; i < 5; i++) K.edificio(x - 14 + i * 7.5, z - 10.8, 7.2, 7, 7 + (i % 2) * 3, EC[i], { frente: "+z", seed: i + 3 });
    K.farol(x - 4, z - 4.6, 4.2, 1); K.farol(x + 6, z - 4.6, 4.2, 1);
    S.barril(x - 6.5, z - 5.6, 1, 0.3, 0.16); S.barril(x - 5.7, z - 5.9, 0.9, 1.2, 0.16); S.caja(x - 1.4, z - 5.8, 0.9, 0.2, 0.16, "#b88a5a", "FRUTA");
    S.charco(x + 3, z + 1.2, 1.1, 3); S.arbusto(x + 12, z - 6.2, 0.7, 4, { y: 0.16 }); }

  // ---- F: costa: arena, mar, muelle de tablas, rocas con musgo, tronco, pedregal
  { const [x, z] = F;
    piso([x, z - 200], "#d8c08c", null);
    S.arena(x, z + 2, 40, 16, { orilla: "+z", seed: 51 });
    E.water(600, 300, x, -0.06, z + 160, "#3f8fb8");
    S.tablas(x + 8, z + 13.5, 18, 2.4, { y: 0.6 });
    S.rocas([[x - 8, z + 9.4, 1.1], [x - 6.4, z + 10.2, 0.7], [x - 10.2, z + 8.6, 0.8], [x + 6, z + 11, 0.9]], 4, true, "#7d7a74");
    S.tronco(x - 1.2, z + 6.2, 2.6, 0.22, 0.4);
    S.pedregal(x - 14, z - 2, 8, 6, { seed: 52 });
    S.arbusto(x + 4, z - 5, 0.9, 6); S.arbusto(x - 4, z - 5.5, 0.8, 7, { flores: false }); }
}

const P = (o, x, y, z) => [o[0] + x, y, o[1] + z];
const SHOTS = [
  { a: 0, b: 75, light: "mediodia", sh: [...P(A, 2, 0, 2), 16], at: P(A, 0.4, 1.0, 4.2),
    keys: [{ f: 0, pos: P(A, -6.8, 1.25, 10.5), look: P(A, 3, 1.5, 0.5), fov: 44 }, { f: 75, pos: P(A, -4.6, 1.35, 9.2), look: P(A, 3, 1.7, 0.4), fov: 42, ease: "glide" }] },
  { a: 75, b: 140, light: "tarde", sh: [...P(A, 3, 3, 1.6), 12], at: P(A, 4, 5.2, 1.6),
    keys: [{ f: 75, pos: P(A, -1.5, 2.6, 7.6), look: P(A, 3.8, 5.0, 1.4), fov: 46 }, { f: 140, pos: P(A, -2.6, 3.6, 8.2), look: P(A, 3.8, 5.3, 1.3), fov: 44, ease: "glide" }] },
  { a: 140, b: 205, light: "tarde", sh: [...P(C, 0, 0, 0), 18], at: P(C, -3.6, 1.0, 2.7),
    keys: [{ f: 140, pos: P(C, -12, 1.5, 3.4), look: P(C, 2, 0.9, 0.2), fov: 44 }, { f: 205, pos: P(C, -8.5, 1.6, 3.1), look: P(C, 5, 1.0, 0.0), fov: 44, ease: "glide" }] },
  { a: 205, b: 270, light: "noche", sh: [...P(D, 0, 1, 0), 10], at: P(D, -0.4, 1.0, 0.4),
    keys: [{ f: 205, pos: P(D, -7.5, 1.5, 1.2), look: P(D, 3, 1.2, -0.7), fov: 50 }, { f: 270, pos: P(D, -5.2, 1.4, 1.0), look: P(D, 4, 1.1, -0.8), fov: 50, ease: "glide" }] },
  { a: 270, b: 335, light: "manana", sh: [...P(EE, -2, 0, -3), 16], at: P(EE, -0.8, 1.0, -5.0),
    keys: [{ f: 270, pos: P(EE, -9.5, 1.2, 2.6), look: P(EE, 1, 0.9, -4.2), fov: 46 }, { f: 335, pos: P(EE, -6.5, 1.3, 1.8), look: P(EE, 3, 1.0, -4.6), fov: 46, ease: "glide" }] },
  { a: 335, b: 420, light: "tarde", sh: [...P(F, 2, 0, 6), 16], at: P(F, 2.0, 1.0, 4.4),
    keys: [{ f: 335, pos: P(F, -5.5, 1.1, -0.8), look: P(F, 2.6, 1.2, 8), fov: 46 }, { f: 420, pos: P(F, -2.2, 1.2, 0.4), look: P(F, 2.4, 1.25, 6.5), fov: 42, ease: "glide" }] },
];
const PANCHO = [P(A, 0.4, 0, 4.2), null, P(C, -3.6, 0, 2.7), P(D, -0.4, 0, 0.4), P(EE, -0.8, 0.16, -5.0), P(F, 2.0, 0, 4.4)];

export function frame(f) {
  const r = Math.round(f), k0 = SHOTS.findIndex((s) => r >= s.a && r < s.b), k = k0 < 0 ? SHOTS.length - 1 : k0, sh = SHOTS[k];
  const cam = E.camFromKeys(sh.keys, f, { creep: 0.01 }), id = E.idle(f, 4), pp = PANCHO[k], fin = k === 5 && r > 380;
  const actors = pp ? [{ x: pp[0], y: pp[1], z: pp[2], outfit: E.DON_PANCHO, seed: 4, s: 0.88, bob: id.bob,
    opts: { mode: "stand", expr: fin ? "grin" : "smile", blink: E.blinkAt(f, 4), tilt: id.tilt, headTilt: id.head, ...(fin ? { wave: 0.5 + 0.5 * Math.sin(f / 2.6) } : {}) } }] : [];
  return { cam, actors, light: sh.light, shadow: sh.sh, dof: { at: sh.at, cInf: k === 1 ? 4 : 7 }, flash: r - sh.a < 3 && sh.a > 0 ? 0.25 * (1 - (r - sh.a) / 3) : 0 };
}
