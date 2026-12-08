// Alejandro Selkirk (1704-1709): el náufrago escocés de Juan Fernández que inspiró Robinson Crusoe.
// En 1966 Chile llamó "Robinson Crusoe" a la isla donde vivió y "Alejandro Selkirk" a otra, donde nunca estuvo.
// 11 planos sincronizados con la voz de Rodrigo (words.json, 30,2 s). Look suave, cartas estilo "rick", Don Pancho al inicio y al final.
import * as E from "/motor/web/engine.js";
import * as K from "/motor/web/kit3d.js";
import { fxPuff, fxBurst, fxCreak, fxRing } from "/motor/web/toonbase.js";
const { THREE } = E;

export const LOOK = "suave";
export const EXPO = 1.3;
export const TOTAL = 907; // 30,22 s de voz
const s = (f) => +(f / 30).toFixed(3);
export const CUES = [
  { t: 0.1, k: "wave", d: 3.0, g: 0.55 }, { t: s(78), k: "thunk" }, { t: s(97), k: "whoosh" }, { t: s(104), k: "wave", d: 3.0, g: 0.5 },
  { t: s(176), k: "pop" }, { t: s(208), k: "thunk", g: 0.6 }, { t: s(256), k: "creak" }, { t: s(296), k: "whoosh" },
  { t: s(331), k: "wave", d: 2.2, g: 0.6 }, { t: s(335), k: "pop" }, { t: s(395), k: "whoosh" },
  { t: s(405), k: "scrape", g: 0.45 }, { t: s(418), k: "scrape", g: 0.45 }, { t: s(431), k: "scrape", g: 0.45 }, { t: s(444), k: "scrape", g: 0.45 },
  { t: s(453), k: "whoosh" }, { t: s(470), k: "thunk", g: 0.5 }, { t: s(483), k: "scrape", g: 0.5 }, { t: s(487), k: "whoosh" }, { t: s(490), k: "rain", d: 3.9, g: 0.3 },
  { t: s(533), k: "pop" }, { t: s(537), k: "pop" }, { t: s(541), k: "pop" }, { t: s(555), k: "pop", g: 0.6 }, { t: s(585), k: "whoosh" }, { t: s(590), k: "thunk" },
  { t: s(606), k: "wave", d: 2.4, g: 0.5 }, { t: s(636), k: "pop" }, { t: s(649), k: "ting" },
  { t: s(685), k: "whoosh" }, { t: s(700), k: "wave", d: 3.0, g: 0.45 }, { t: s(768), k: "thunk" }, { t: s(812), k: "pop", g: 0.6 },
  { t: s(827), k: "whoosh" }, { t: s(840), k: "whoosh" }, { t: s(856), k: "sting" }, { t: s(880), k: "pop", g: 0.6 },
];
export const MUSIC = { bpm: 100, stop: s(856), drone: true };

// ---------------------------------------------------------------- planos
const SH = [
  { id: 1, a: 0, b: 100 }, { id: 2, a: 100, b: 192 }, { id: 3, a: 192, b: 330 }, { id: 4, a: 330, b: 396 },
  { id: 5, a: 396, b: 455 }, { id: 6, a: 455, b: 481 }, { id: 7, a: 481, b: 518 }, { id: 8, a: 518, b: 606 },
  { id: 9, a: 606, b: 686 }, { id: 10, a: 686, b: 830 }, { id: 11, a: 830, b: 907 },
];
// plano según el cuadro entero: las submuestras del desenfoque de movimiento (f ± 0.5) nunca mezclan dos planos
const shotAt = (f) => { const fi = Math.max(0, Math.round(f)); return SH.find((q) => fi >= q.a && fi < q.b) || SH[SH.length - 1]; };

// ---------------------------------------------------------------- vestuario
const SELK = { jacket: "#efe9dc", pattern: "rayasH", patCol: "#2e4f86", hat: "hair", hair: "#c0612b", hairStyle: "lado", shoes: "#3a2a1e" };
const SELK_B = { ...SELK, jacket: "#e0d2b6", patCol: "#41557a", beard: "#b5582a", hairStyle: "chasquilla" }; // 4 años después
const CAPI = { jacket: "#1f3263", hat: "tricornio", cap: "#1c1a22", buttons: "#e8c45a", moustache: "#2a201a", sleeves: true, build: "stout", shoes: "#1a1416" };
const MARI = [
  { jacket: "#cfc8b4", pattern: "rayas", patCol: "#8a3a2a", hat: "cap", cap: "#3a4a6a" },
  { jacket: "#6a4a3a", hat: "hair", hair: "#2a1d16", hairStyle: "chasquilla", sleeves: true },
];

// ---------------------------------------------------------------- terreno de las islas
const XB = -900; // isla Alejandro Selkirk (la isla Robinson Crusoe está en el origen)
const vn = (x, z) => { const xi = Math.floor(x), zi = Math.floor(z), fx = x - xi, fz = z - zi, sx = fx * fx * (3 - 2 * fx), sz = fz * fz * (3 - 2 * fz);
  const h = (a, b) => E.hash(a * 57 + b * 131, 17); return E.lerp(E.lerp(h(xi, zi), h(xi + 1, zi), sx), E.lerp(h(xi, zi + 1), h(xi + 1, zi + 1), sx), sz); };
const fbm = (x, z) => { let a = 0, k = 1, w = 0.5; for (let i = 0; i < 5; i++) { a += w * vn(x * k, z * k); w *= 0.5; k *= 2.03; } return a; };
const shore = (x, sd) => 6 + 3.5 * Math.sin(x / 31 + sd) + 1.6 * Math.sin(x / 11 + sd * 2);
/** altura de una isla: playa suave, luego cerros verdes muy empinados con cumbres de roca (Juan Fernández) */
function hIsla(xr, z, sd, ancho, alto) {
  const d = shore(xr, sd) - z; // metros tierra adentro desde la orilla
  let y = d < 0 ? Math.max(-4, d * 0.14) : d * 0.06;
  const ridge = Math.pow(fbm(xr / 85 + sd * 5, z / 85), 1.4) * 1.7, peaks = 1 - Math.abs(2 * vn(xr / 48 + sd * 3, z / 48) - 1);
  y += E.smooth((d - 15) / 60) * alto * (0.18 + 0.75 * ridge + 0.4 * peaks * E.smooth((d - 50) / 120));
  const edge = E.smooth((ancho - Math.abs(xr)) / 90) * E.smooth((520 - d) / 140);
  return y * edge + (1 - edge) * -5;
}
const hA = (x, z) => hIsla(x, z, 0, 330, 210);
const hB = (x, z) => hIsla(x - XB, z, 1.7, 210, 260);
const gA = (x, din) => { const z = shore(x, 0) - din; return [x, hA(x, z), z]; }; // punto a `din` m de la orilla
const gB = (x, din) => { const z = shore(x - XB, 1.7) - din; return [x, hB(x, z), z]; };

function isla(hf, cx, cz, size, seg, sd) {
  const g = new THREE.PlaneGeometry(size, size, seg, seg); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, cols = [], c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + cx, z = p.getZ(i) + cz, y = hf(x, z);
    p.setXYZ(i, x, y, z);
    const sl = Math.hypot(hf(x + 2, z) - hf(x - 2, z), hf(x, z + 2) - hf(x, z - 2)) / 4, n = vn(x / 9 + sd, z / 9);
    if (y < 0.15) c.set("#c9b27e");
    else if (y < 1.25 && sl < 0.35) c.set(n < 0.5 ? "#dcc38c" : "#d3b983");
    else if (sl > 1.25) c.set(n < 0.5 ? "#7b7066" : "#6b625a");
    else if (y > 190) c.set(n < 0.5 ? "#7f8a64" : "#6f7a58");
    else c.set(["#4f8f3a", "#3f7f35", "#5e9c45", "#46853a"][Math.floor(n * 3.99)]);
    cols.push(c.r, c.g, c.b);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
  const m = new THREE.Mesh(g.toNonIndexed(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true }));
  m.geometry.computeVertexNormals(); m.castShadow = false; m.receiveShadow = true; E.root.add(m); return m;
}

const W = {};
const M = (c, map, o) => K.mate(c, map, o);

/** palma chonta de Juan Fernández: tronco delgado y anillado, copa de hojas arqueadas */
function palmera(x, z, y, h, seed) {
  const gr = new THREE.Group(); gr.position.set(x, y - 0.1, z); gr.rotation.y = E.hash(seed, 1) * 6;
  const lean = (E.hash(seed, 2) - 0.5) * 0.16, tron = M("#ffffff", E.PAINT.bark("#7d7a5e"));
  const n = 5; for (let i = 0; i < n; i++) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.2 - i * 0.015, 0.24 - i * 0.015, h / n + 0.05, 8), tron); t.position.set(lean * i * h / n, h / n * (i + 0.5), 0); gr.add(t); }
  const top = new THREE.Vector3(lean * h, h, 0), hoja = M("#ffffff", E.PAINT.leaves("#3f7a2f"));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + E.hash(seed, i) * 0.3, up = i % 2 ? 0.3 : -0.3;
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.4, 2.8, 4, 1), hoja); f.scale.set(0.2, 1, 1.2);
    f.geometry.translate(0, 1.4, 0); f.position.copy(top); f.rotation.set(0, -a, 0); f.rotateZ(-(Math.PI / 2 - up)); gr.add(f);
  }
  return E.add(gr);
}
/** helecho gigante (abundan en el bosque de Juan Fernández) */
function helecho(x, z, y, k, seed) {
  const gr = new THREE.Group(); gr.position.set(x, y, z); gr.scale.setScalar(k); gr.rotation.y = E.hash(seed, 4) * 6;
  const hoja = M("#ffffff", E.PAINT.leaves(["#4a8a34", "#3c7a30", "#5a9a3a"][seed % 3]));
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2, f = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.9, 4, 1), hoja); f.scale.set(0.25, 1, 1);
    f.geometry.translate(0, 0.95, 0); f.position.y = 0.2; f.rotation.set(0, -a, 0); f.rotateZ(-0.85 - 0.25 * E.hash(seed, i)); gr.add(f);
  }
  return E.add(gr);
}
/** espuma de la orilla que entra y sale */
function espuma(cx, sd, hf) {
  const pos = [], idx = [];
  for (let i = 0; i <= 80; i++) { const xr = -60 + i * 1.5, z = shore(xr, sd); pos.push(cx + xr, 0.04, z - 0.25, cx + xr, 0.04, z + 0.55); if (i < 80) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: "#f4fbff", transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false }));
  m.userData.nd = "hide"; E.root.add(m); return m;
}
/** letrero de madera con texto (se lee desde +z). lines = [["ISLA", 64], ["ALEJANDRO", 96], ...] */
function letrero(x, y, z, lines, yaw = 0, w = 2.3, h = 1.7, key = "l") {
  const gr = new THREE.Group(); gr.position.set(x, y, z); gr.rotation.y = yaw;
  const tex = E.ctex("letrero" + key, 768, 568, (g, cw, ch) => {
    g.fillStyle = "#c99a5e"; g.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? "#c29256" : "#cfa266"; g.fillRect(0, i * ch / 5, cw, ch / 5 - 4); g.fillStyle = "#8a5f32"; g.fillRect(0, (i + 1) * ch / 5 - 4, cw, 4); }
    g.strokeStyle = "#5a3a1e"; g.lineWidth = 22; g.strokeRect(11, 11, cw - 22, ch - 22);
    g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#2f1d10";
    const tot = lines.reduce((a, l) => a + l[1] * 1.08, 0); let yy = ch / 2 - tot / 2;
    for (const [t, px] of lines) { let fs = px; g.font = `bold ${fs}px DejaVu Sans, sans-serif`; while (g.measureText(t).width > cw - 90) { fs -= 2; g.font = `bold ${fs}px DejaVu Sans, sans-serif`; } g.fillText(t, cw / 2, yy + px * 0.54); yy += px * 1.08; }
  }, false);
  const mad = M("#ffffff", E.PAINT.planks("#9a6a3a"));
  for (const px of [-w / 2 + 0.2, w / 2 - 0.2]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, h + 1.4, 7), M("#6b4a2a")); p.position.set(px, (h + 1.4) / 2, -0.17); gr.add(p); }
  const board = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.12), [mad, mad, mad, mad, M("#ffffff", tex), mad]); board.position.y = 1.4 + h / 2 - 0.25; gr.add(board);
  return E.add(gr);
}
/** el barco de 1704: casco de madera, alcázar, tres palos con velas hinchadas, bauprés y jarcia. Proa hacia -z. Cubierta en y 2.45 */
const DECK = 2.45;
function barco() {
  const gr = new THREE.Group();
  const tx = (c, rep, rot = 0) => { const t = E.PAINT.planks(c).clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.rotation = rot; return t; };
  const casco = M("#ffffff", tx("#6a4126", 0.45, Math.PI / 2)), cub = M("#ffffff", tx("#8e6640", 0.55)), osc = M("#2a1c14"), oro = M("#d6a53c"), roj = M("#9a2a22");
  const P = [[-2.3, -10], [2.3, -10]];
  const sh0 = new THREE.Shape(); sh0.moveTo(-2.3, -10); sh0.lineTo(2.3, -10); sh0.quadraticCurveTo(3.0, -4, 2.9, 1); sh0.quadraticCurveTo(2.7, 8, 0, 11.5); sh0.quadraticCurveTo(-2.7, 8, -2.9, 1); sh0.quadraticCurveTo(-3.0, -4, -2.3, -10);
  const pts = sh0.getPoints(14);
  const scaled = (kx, ky = kx) => new THREE.Shape(pts.map((v) => new THREE.Vector2(v.x * kx, v.y * ky)));
  const ext = (shape, depth, y, mat) => { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 12 }); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); const m = new THREE.Mesh(g, mat); gr.add(m); return m; };
  ext(sh0, DECK + 1.2, -1.2, [cub, casco]);
  ext(scaled(1.025, 1.01), 0.28, 0.95, [osc, osc]);
  ext(scaled(1.02, 1.008), 0.1, 2.0, [oro, oro]);
  const ring = scaled(1, 1); ring.holes.push(new THREE.Path(pts.map((v) => new THREE.Vector2(v.x * 0.9, v.y * 0.95))));
  ext(ring, 0.75, DECK, [casco, casco]);
  const cap = scaled(1.03, 1.012); cap.holes.push(new THREE.Path(pts.map((v) => new THREE.Vector2(v.x * 0.88, v.y * 0.94))));
  ext(cap, 0.08, DECK + 0.75, [oro, oro]);
  // portas de cañón
  for (const sx of [-1, 1]) for (let z = -6; z <= 3; z += 2.2) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.42, 0.55), osc); b.position.set(sx * 2.95, 1.55, z); gr.add(b);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.6, 8), osc); c.rotation.z = Math.PI / 2; c.position.set(sx * 3.15, 1.55, z); gr.add(c); }
  // alcázar (popa elevada) con puerta, ventanas que se encienden de noche y baranda
  const alc = new THREE.Mesh(E.tboxGeo(4.9, 1.45, 6.1, 1.2), M("#ffffff", tx("#7a4b2c", 0.6))); alc.position.set(0, DECK + 0.72, 7.0); gr.add(alc);
  const vent = E.brillo("#ffcf80", 3.2, false, "#2a3040");
  for (const vx of [-1.4, 1.4]) { const v = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.45), vent); v.position.set(vx, DECK + 0.85, 3.94); v.rotation.y = Math.PI; gr.add(v); }
  const pu = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.15), osc); pu.position.set(0, DECK + 0.58, 3.94); pu.rotation.y = Math.PI; gr.add(pu);
  for (let i = 0; i < 4; i++) { const v = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.5), vent); v.position.set(-1.65 + i * 1.1, DECK - 0.1, 10.02); gr.add(v); }
  const top = DECK + 1.45;
  for (const [w, d, px, pz] of [[4.9, 0.12, 0, 4.0], [4.9, 0.12, 0, 10.0], [0.12, 6.1, -2.45, 7.0], [0.12, 6.1, 2.45, 7.0]]) { const r = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), oro); r.position.set(px, top + 0.75, pz); gr.add(r); }
  for (let i = 0; i <= 8; i++) for (const sx of [-2.45, 2.45]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.75, 5), casco); b.position.set(sx, top + 0.37, 4.0 + i * 0.75); gr.add(b); }
  const farolP = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), E.brillo("#ffd08a", 6, false, "#e8dcc0")); farolP.position.set(0, top + 1.6, 9.7); gr.add(farolP);
  const fp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 6), osc); fp.position.set(0, top + 0.9, 9.7); gr.add(fp);
  // palos, vergas y velas hinchadas por el viento de popa
  const velaTex = E.ctex("vela", 256, 256, (g, w, h) => { g.fillStyle = "#f1e8d2"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(120,100,70,0.35)"; g.lineWidth = 2; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } g.strokeStyle = "rgba(120,100,70,0.5)"; g.lineWidth = 6; g.strokeRect(0, 0, w, h); }, false);
  const vela = M("#ffffff", velaTex, { side: THREE.DoubleSide }), palo = M("#ffffff", E.PAINT.bark("#7a5232"));
  W.velas = [];
  const mastil = (z, y0, hgt, velas) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.24, hgt, 10), palo); m.position.set(0, y0 + hgt / 2, z); gr.add(m);
    const cofa = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.6, 0.3, 12), casco); cofa.position.set(0, y0 + hgt * 0.62, z); gr.add(cofa);
    for (const [ya, yb, w] of velas) {
      const R = 7, L = w / R, sg = new THREE.CylinderGeometry(R, R, yb - ya, 14, 4, true, Math.PI - L / 2, L);
      const p = sg.attributes.position; for (let i = 0; i < p.count; i++) { const yy = p.getY(i) / (yb - ya) + 0.5; p.setZ(i, p.getZ(i) * (0.55 + 0.45 * Math.sin(Math.PI * yy))); } sg.computeVertexNormals();
      const v = new THREE.Mesh(sg, vela); v.position.set(0, (ya + yb) / 2, z + R * 0.55 - 0.35); gr.add(v); W.velas.push(v);
      const yard = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, w + 0.8, 6), palo); yard.rotation.z = Math.PI / 2; yard.position.set(0, yb + 0.05, z + 0.25); gr.add(yard);
    }
  };
  mastil(-6, DECK, 15.5, [[DECK + 3.4, DECK + 8.0, 7.2], [DECK + 8.6, DECK + 12.2, 5.4]]);
  mastil(-0.5, DECK, 18.5, [[DECK + 3.8, DECK + 9.0, 8.4], [DECK + 9.6, DECK + 14.2, 6.2]]);
  mastil(6.6, top, 11.5, [[top + 2.9, top + 7.2, 5.2]]);
  const bp = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.18, 7.5, 8), palo); bp.position.set(0, DECK + 1.6, -14.2); bp.rotation.x = -1.2; gr.add(bp);
  // banderas
  W.banderas = [];
  for (const [y, z, w, col] of [[top + 11.9, 6.6, 1.8, "#b52a24"], [DECK + 19.0, -0.5, 1.4, "#c8a23a"]]) {
    const g = new THREE.PlaneGeometry(w, w * 0.6, 10, 2); g.translate(w / 2, 0, 0); const b = new THREE.Mesh(g, M(col, null, { side: THREE.DoubleSide })); b.position.set(0, y, z); b.rotation.y = Math.PI / 2; gr.add(b); W.banderas.push(b);
  }
  // jarcia (cuerdas negras)
  const L = [], seg = (a, b) => L.push(...a, ...b);
  for (const [z, ht] of [[-6, DECK + 13], [-0.5, DECK + 15.5], [6.6, top + 9]]) for (const sx of [-1, 1]) for (const dz of [-1, 0, 1]) seg([0, ht, z], [sx * 2.95, DECK + 0.75, z + 1.2 + dz * 0.8]);
  seg([0, DECK + 13, -6], [0, DECK + 3.0, -17.2]); seg([0, DECK + 15.5, -0.5], [0, DECK + 12, -6]); seg([0, top + 9, 6.6], [0, DECK + 14, -0.5]);
  const gl = new THREE.BufferGeometry(); gl.setAttribute("position", new THREE.Float32BufferAttribute(L, 3));
  gr.add(new THREE.LineSegments(gl, new THREE.LineBasicMaterial({ color: "#2a1d14" })));
  return E.add(gr);
}
/** libro "Robinson Crusoe" (tapa en la cara +z) */
function libro() {
  const tex = E.ctex("tapaRC", 512, 704, (g, w, h) => {
    g.fillStyle = "#7a2a22"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#e2b54e"; g.lineWidth = 12; g.strokeRect(26, 26, w - 52, h - 52); g.lineWidth = 4; g.strokeRect(46, 46, w - 92, h - 92);
    g.fillStyle = "#f2d27a"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "bold 66px DejaVu Serif, serif"; g.fillText("ROBINSON", w / 2, 150); g.fillText("CRUSOE", w / 2, 232);
    g.font = "bold 40px DejaVu Serif, serif"; g.fillText("1719", w / 2, h - 96);
    // náufrago con quitasol y su isla
    g.fillStyle = "#e7c46a"; g.beginPath(); g.ellipse(w / 2, 560, 170, 34, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#f2d27a"; g.lineWidth = 8; g.beginPath(); g.moveTo(w / 2 + 70, 548); g.lineTo(w / 2 + 70, 440); g.stroke();
    g.beginPath(); g.moveTo(w / 2 + 70, 548); g.quadraticCurveTo(w / 2 + 40, 470, w / 2 + 110, 410); g.stroke();
    g.fillStyle = "#f2d27a"; g.beginPath(); g.arc(w / 2 - 40, 360, 92, Math.PI, 0); g.fill();
    g.fillRect(w / 2 - 44, 360, 8, 150); g.beginPath(); g.arc(w / 2 - 40, 520, 30, 0, Math.PI * 2); g.fill();
    g.fillRect(w / 2 - 62, 520, 44, 40);
  }, false);
  const pag = M("#f3ead6"), lomo = M("#6a221c");
  const b = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.5, 0.26), [pag, lomo, pag, pag, M("#ffffff", tex), lomo]);
  const gr = new THREE.Group(); b.position.y = 0.75; gr.add(b); return E.add(gr);
}

export function build() {
  // mar abierto (Pacífico) y las dos islas
  W.mar = E.water(7000, 7000, -450, 0, -300, "#2a86b4");
  isla(hA, 0, -300, 820, 205, 0);
  isla(hB, XB, -230, 560, 140, 1.7);
  W.espA = espuma(0, 0); W.espB = espuma(XB, 1.7);
  // vegetación: palmas y helechos tras la playa, bosque en las laderas
  const veg = (hf, cx, sd, n, seed) => {
    for (let i = 0; i < n; i++) {
      const x = cx + (E.hash(i, seed) - 0.5) * 120, din = 13 + E.hash(i, seed + 1) * 16, z = shore(x - cx, sd) - din, y = hf(x, z);
      if (i % 3 === 0) palmera(x, z, y, 6 + E.hash(i, seed + 2) * 3, seed + i); else helecho(x, z, y, 0.9 + E.hash(i, seed + 3) * 0.7, i);
    }
    for (let i = 0; i < 70; i++) {
      const x = cx + (E.hash(i, seed + 5) - 0.5) * 420, z = shore(x - cx, sd) - 34 - E.hash(i, seed + 6) * 220, y = hf(x, z);
      if (y > 175 || y < 2) continue;
      E.tree(x, z, 2.2 + E.hash(i, seed + 7) * 1.8, i % 4 ? "redondo" : "pino", seed + i, y - 0.3);
    }
  };
  veg(hA, 0, 0, 46, 11); veg(hB, XB, 1.7, 30, 31);
  // rocas en la orilla
  const roca = M("#ffffff", E.PAINT.rock("#76706a"));
  for (const [cx, sd, hf, sdd] of [[0, 0, hA, 3], [XB, 1.7, hB, 9]]) for (let i = 0; i < 16; i++) {
    const x = cx + (E.hash(i, sdd) - 0.5) * 110, z = shore(x - cx, sd) - 1 - E.hash(i, sdd + 1) * 3, r = 0.5 + E.hash(i, sdd + 2) * 1.4;
    if (Math.abs(x - cx) < 14) continue;
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), roca); m.position.set(x, hf(x, z) + r * 0.2, z); m.rotation.set(i, i * 2, 0); m.scale.y = 0.7; E.add(m);
  }
  for (let i = 0; i < 9; i++) E.cloud(-1200 + i * 260, 260 + E.hash(i, 2) * 90, -1300 - E.hash(i, 3) * 300, 160, i).traverse((o) => { o.castShadow = false; });

  // ---- isla Robinson Crusoe: lugares del náufrago
  W.A1 = gA(0, 3); W.A2 = gA(3, 8); W.A3 = gA(-6, 9); W.A4 = gA(11, 5);
  // tronco para sentarse + palo con las rayas de los días
  const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 1.6, 9), M("#ffffff", E.PAINT.bark("#6b4a30"))); tronco.rotation.z = Math.PI / 2; tronco.position.set(W.A2[0], W.A2[1] + 0.2, W.A2[2] - 0.35); E.add(tronco);
  const postA = new THREE.Group(); postA.position.set(W.A2[0] + 1.15, W.A2[1], W.A2[2] - 0.2);
  const poste = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.9, 0.2), M("#ffffff", E.PAINT.planks("#a77a48"))); poste.position.y = 0.95; postA.add(poste);
  W.rayas = []; const tinta = M("#2a1a10");
  for (let i = 0; i < 30; i++) { const g5 = Math.floor(i / 5), k = i % 5, row = Math.floor(g5 / 2), col = g5 % 2;
    const r = new THREE.Mesh(new THREE.BoxGeometry(k === 4 ? 0.15 : 0.018, k === 4 ? 0.018 : 0.14, 0.01), tinta);
    r.position.set(-0.1 + col * 0.15 + (k === 4 ? 0.02 : k * 0.028), 1.65 - row * 0.2, 0.106); if (k === 4) r.rotation.z = 0.5; postA.add(r); W.rayas.push(r); }
  E.add(postA);
  // fogata (se enciende con "fuego")
  W.fuego = K.fuego(W.A3[0] + 0.6, W.A3[2] + 0.85, 0.65, false, W.A3[1]);
  // letrero moderno + bandera chilena (1966)
  W.letA = letrero(W.A4[0] + 0.7, W.A4[1], W.A4[2] - 1.6, [["ISLA", 70], ["ROBINSON", 100], ["CRUSOE", 104], ["CHILE · 1966", 46]], -0.1, 2.0, 1.9, "A");
  W.flag = K.bandera(W.A4[0] + 2.0, W.A4[1], W.A4[2] - 4.0, 7.5, 2.2);
  W.libro = libro(); W.libro.position.set(W.A2[0] + 0.95, W.A2[1], W.A2[2] + 0.45);

  // ---- isla Alejandro Selkirk: Don Pancho y su letrero
  W.B1 = gB(XB, 4);
  W.letB = letrero(W.B1[0] + 1.2, W.B1[1], W.B1[2] - 3.2, [["ISLA", 70], ["ALEJANDRO", 100], ["SELKIRK", 108]], -0.08, 2.0, 1.6, "B");

  W.barco = barco();
}

// ---------------------------------------------------------------- efectos 2D
const puff = (x, y, z, t, w = 1.4) => ({ key: "puff" + Math.round(t * 20), cw: 300, ch: 260, fx: (p) => fxPuff(p, t), x, y, z, w, h: w * 0.87, soft: true, center: true });
const burst = (x, y, z, t, w = 2.6, col = "#fff3b0") => ({ key: "burst" + col + Math.round(t * 24), cw: 500, ch: 500, fx: (p) => fxBurst(p, t, col), x, y, z, w, h: w, center: true, lit: false });
const creak = (x, y, z, t, w = 1.2) => ({ key: "creak" + Math.round(t * 20), cw: 300, ch: 300, fx: (p) => fxCreak(p, t), x, y, z, w, h: w, center: true });
/** cabra de perfil (mira a la derecha si dir = 1); ph = fase de carrera */
const cabra = (x, y, z, ph, dir = 1) => ({
  key: "cabra" + dir + Math.round((ph % 1) * 8), cw: 420, ch: 320, x, y, z, w: 1.25, h: 0.95,
  fx: (p) => {
    const X = (v) => (dir > 0 ? v : 420 - v), pt = (a) => a.map(([u, v]) => [X(u), v]);
    const leg = (hx, k) => { const a = Math.sin((ph + k) * Math.PI * 2) * 26; p.stroke(pt([[hx, 200], [hx + a * 0.5, 252], [hx + a, 300]]), 11); p.ell(X(hx + a), 302, 10, 6, "#2a1c14", 0); };
    leg(150, 0); leg(270, 0.5);
    p.stroke(pt([[110, 150], [86, 118]]), 9); // cola
    p.ell(X(200), 180, 108, 56, "#f1ece0", 8);
    p.ell(X(170), 168, 34, 22, "#a6764a", 0); p.ell(X(236), 196, 26, 16, "#a6764a", 0);
    leg(185, 0.5); leg(300, 0);
    p.poly(pt([[285, 150], [315, 92], [340, 100], [318, 165]]), "#f1ece0", 8); // cuello
    p.ell(X(340), 98, 40, 30, "#f1ece0", 8); // cabeza
    p.stroke(pt([[326, 72], [300, 40], [278, 52]]), 10, "#7a6a58"); p.stroke(pt([[344, 70], [326, 34], [306, 42]]), 10, "#8a7a66"); // cuernos
    p.poly(pt([[352, 122], [366, 158], [342, 128]]), "#e6dccb", 5); // barbita
    p.dot(X(350), 90, 6); p.ell(X(312), 92, 16, 8, "#e6dccb", 5); // ojo y oreja
  },
});
/** gato sentado de frente (col = pelaje); salto: t 0..1 en arco */
const gato = (x, y, z, col, seed, f, w = 0.55) => ({
  key: "gato" + col + (Math.floor(f / 3 + seed) % 2), cw: 300, ch: 320, x, y, z, w, h: w * 1.07,
  fx: (p) => {
    const sw = Math.floor(f / 3 + seed) % 2 ? 1 : -1;
    p.stroke([[190, 290], [250, 280], [262 + 14 * sw, 220]], 14, col); p.stroke([[190, 290], [250, 280], [262 + 14 * sw, 220]], 3);
    p.ell(150, 235, 70, 70, col, 8);
    p.ell(150, 275, 40, 26, "#f6efe2", 0);
    for (const sx of [-1, 1]) p.poly([[150 + sx * 28, 100], [150 + sx * 52, 40], [150 + sx * 60, 110]], col, 8);
    p.ell(150, 120, 62, 52, col, 8);
    for (const sx of [-1, 1]) { p.ell(150 + sx * 22, 112, 11, 14, "#f8f2c0", 4); p.ell(150 + sx * 22, 114, 4, 10, "#1a1410", 0); }
    p.poly([[143, 134], [157, 134], [150, 142]], "#e88a9a", 3);
    for (const sx of [-1, 1]) for (const dy of [-6, 6]) p.stroke([[150 + sx * 30, 140 + dy * 0.3], [150 + sx * 78, 134 + dy]], 3);
    p.stroke([[136, 152], [150, 146], [164, 152]], 4);
  },
});
/** ratón de perfil (mira a la derecha si dir = 1) */
const raton = (x, y, z, ph, dir = 1) => ({
  key: "raton" + dir + Math.round((ph % 1) * 6), cw: 300, ch: 160, x, y, z, w: 0.56, h: 0.3,
  fx: (p) => {
    const X = (v) => (dir > 0 ? v : 300 - v), pt = (a) => a.map(([u, v]) => [X(u), v]);
    const a = Math.sin(ph * Math.PI * 2) * 10;
    p.stroke(pt([[70, 110], [30, 90 + a], [8, 120]]), 6, "#c98a8a");
    for (const [hx, k] of [[110, 1], [190, -1]]) p.stroke(pt([[hx, 120], [hx + k * a, 150]]), 7);
    p.ell(X(140), 105, 80, 42, "#8f8a90", 7);
    p.poly(pt([[200, 85], [262, 112], [205, 128]]), "#8f8a90", 7);
    p.ell(X(196), 70, 20, 22, "#e3a7b0", 6); p.dot(X(236), 100, 6); p.dot(X(264), 112, 6, "#e88a9a");
  },
});
/** palitos frotándose con humo (manos del náufrago) */
const palitos = (x, y, z, f) => ({
  key: "palitos" + (f % 4), cw: 300, ch: 220, x, y, z, w: 0.55, h: 0.4, center: true,
  fx: (p) => { const j = [0, 9, 0, -9][f % 4];
    p.stroke([[60 + j, 170], [240 + j, 120]], 14, "#7a5232"); p.stroke([[60 + j, 170], [240 + j, 120]], 3);
    p.stroke([[150 - j, 60], [160 - j, 190]], 14, "#8a6238"); p.stroke([[150 - j, 60], [160 - j, 190]], 3);
    p.ell(150, 140, 18, 18, "rgba(240,232,220,0.85)", 0); p.ell(132 + j, 104, 14, 14, "rgba(240,232,220,0.6)", 0);
    if (f % 4 < 2) { p.dot(168, 156, 5, "#ffb030"); p.dot(140, 150, 4, "#ff7a20"); } },
});

// ---------------------------------------------------------------- utilidades de actores
const A = (f, P, outfit, seed, opts = {}, extra = {}) => {
  const id = E.idle(f, seed);
  return { x: P[0], y: P[1], z: P[2], outfit, seed, s: 0.85, bob: id.bob, ...extra,
    opts: { mode: "stand", expr: "neutral", blink: E.blinkAt(f, seed), tilt: id.tilt, headTilt: id.head, ...opts } };
};
const laughTilt = (f) => 5 * Math.sin(f / 2.2);
const CYC = ["manana", "mediodia", "tarde", "atardecer", "noche", "manana", "mediodia", "tarde", "atardecer"];

// ---------------------------------------------------------------- cuadro
export function frame(f) {
  const sh = shotAt(f), id = sh.id;
  const actors = [], fx = [];
  let cam, light = "mediodia", dof = { cInf: 0 }, flash = 0, shadow = [0, 0, 0, 20], bloom;
  // animación permanente del mundo
  W.mar.userData.flow(f, 0.0012, 0.003);
  for (const [m, k] of [[W.espA, 0], [W.espB, 1]]) { m.position.z = 0.55 * Math.sin(f / 21 + k); m.material.opacity = 0.55 + 0.25 * Math.sin(f / 21 + k + 1.2); }
  W.flag.userData.flap(f); W.flag.visible = W.flag.userData.asta.visible = id >= 10;
  W.banderas.forEach((b, i) => { b.rotation.y = Math.PI / 2 + 0.25 * Math.sin(f / 7 + i); });
  W.fuego.userData.anim(f);
  // fuego: apagado hasta "fuego" (cuadro 488), luego prende con rebote
  const ign = f < 488 ? 0 : E.back(E.prog(f, 488, 500));
  W.fuego.scale.setScalar(0.65 * Math.max(0.001, ign)); W.fuego.visible = ign > 0.01; W.fuego.userData.luz.userData.dim = E.clamp01(ign);
  // rayas de los días: aparecen durante el paso del tiempo
  const nr = f < 396 ? 2 : Math.round(E.lerp(2, 30, E.prog(f, 400, 450)));
  W.rayas.forEach((r, i) => { r.visible = i < nr; });
  // libro: aparece con "novela" (637)
  const lk = id === 9 ? E.back(E.prog(f, 635, 650), 2.2) : 0; W.libro.visible = lk > 0.01; W.libro.scale.setScalar(Math.max(0.001, lk));
  // letrero moderno: cae con "Robinson" (769)
  const drop = f < 700 ? -4 : E.lerp(4.5, 0, E.easeIn(E.prog(f, 757, 769))) + (f >= 769 ? 0.12 * Math.exp(-(f - 769) / 4) * Math.sin((f - 769) * 1.6) : 0);
  W.letA.position.y = W.A4[1] + drop; W.letA.visible = id >= 10 && f >= 757;
  // barco: posición según el plano
  let SP = [18, 0, 150 - f * 0.06], yawB = 0;
  if (id === 4) { const t = f - 330; SP = [W.A1[0] + 9 + t * 0.12, 0, W.A1[2] + 80 + t * 0.55]; yawB = Math.PI + 0.215; }
  W.barco.visible = id <= 4;
  W.barco.position.set(SP[0], 0.08 * Math.sin(f / 19), SP[2]); W.barco.rotation.set(0.012 * Math.sin(f / 23), yawB, 0.02 * Math.sin(f / 17));
  const DY = W.barco.position.y + DECK;

  if (id === 1 || id === 11) {
    // isla Alejandro Selkirk: Don Pancho junto al letrero
    const [bx, by, bz] = W.B1;
    if (id === 1) {
      const stomp = f >= 74 && f < 86 ? Math.sin(E.prog(f, 74, 86) * Math.PI) : 0;
      actors.push(A(f, [bx, by, bz], E.DON_PANCHO, 4, {
        expr: f < 30 ? "smile" : f < 79 ? "grin" : "laugh", look: f < 70 ? 0.7 : 0, facing: f < 70 ? 0.45 : 0,
        ...(f >= 14 && f < 70 ? { wave: 0.6 + 0.4 * Math.sin(f / 5) } : {}), headTilt: f >= 82 ? laughTilt(f) : E.idle(f, 4).head }, { bob: E.idle(f, 4).bob - 0.05 * stomp }));
      if (f >= 79 && f < 93) fx.push(puff(bx + 0.1, by + 0.15, bz + 0.2, (f - 79) / 14, 1.1));
      cam = E.camFromKeys([
        { f: 0, pos: [bx + 0.6, by + 1.35, bz + 5.0], look: [bx + 0.6, by + 1.95, bz - 1.2], fov: 44 },
        { f: 56, pos: [bx + 0.58, by + 1.32, bz + 4.6], look: [bx + 0.58, by + 1.9, bz - 1.2], fov: 44, ease: "lin" },
        { f: 100, pos: [bx + 8, by + 16, bz + 58], look: [bx - 3, by + 22, bz - 60], fov: 48, ease: "glide" },
      ], f, { kicks: [{ f: 80, amp: 0.8 }] });
      dof = { at: [bx, by + 1.4, bz], cInf: E.lerp(5, 1, E.prog(f, 55, 95)) };
      light = "mediodia"; shadow = [bx, by, bz - 1, 12];
    } else {
      // el remate: de la isla Robinson Crusoe a la otra isla, donde nunca estuvo
      const laugh = f >= 862;
      actors.push(A(f, [bx, by, bz], E.DON_PANCHO, 4, {
        expr: f < 862 ? "grin" : "laugh", look: f < 872 ? 0.6 : 0, facing: f < 872 ? 0.4 : 0,
        ...(f >= 858 && f < 878 ? { wave: 0.7 + 0.3 * Math.sin(f / 4) } : {}), headTilt: laugh ? laughTilt(f) : E.idle(f, 4).head }, { bob: E.idle(f, 4).bob + (laugh ? 0.012 * Math.abs(Math.sin(f / 2.2)) : 0) }));
      if (f >= 858 && f < 876) fx.push(burst(bx + 2.2, by + 3.3, bz - 3.0, (f - 858) / 18, 3.4, "#ffffff"));
      cam = E.camFromKeys([
        { f: 842, pos: [bx + 26, by + 34, bz + 60], look: [bx, by + 8, bz - 20], fov: 48 },
        { f: 862, pos: [bx + 0.75, by + 1.6, bz + 6.0], look: [bx + 0.65, by + 1.95, bz - 1.4], fov: 44, ease: "out" },
        { f: 907, pos: [bx + 0.6, by + 1.4, bz + 4.9], look: [bx + 0.6, by + 1.9, bz - 1.2], fov: 44, roll: 0.04, ease: "glide" },
      ], f, { kicks: [{ f: 857, amp: 1.1 }] });
      if (f < 842) {
        // latigazo de cámara desde el letrero de la isla Robinson Crusoe hacia el oeste
        const [ax, ay, az] = W.A4, u = E.easeIn(E.prog(f, 830, 842));
        cam = { pos: [ax + 1.2 - u * 30, ay + 2.2 + u * 25, az + 8 + u * 6], look: [ax + 0.6 - u * 400, ay + 2.0 + u * 10, az - 2 - u * 40], fov: 40 + u * 10, roll: -0.15 * u };
        actors.push(A(f, [W.A4[0] - 0.8, W.A4[1], W.A4[2] + 0.4], SELK_B, 3, { expr: "nervous", look: -1 }));
      }
      flash = f >= 838 && f < 848 ? 1 - Math.abs(f - 842) / 5 : 0;
      dof = { at: [bx, by + 1.5, bz], cInf: E.lerp(0, 9, E.prog(f, 850, 880)) };
      light = "tarde"; shadow = [bx, by, bz - 1, 12];
    }
  } else if (id === 2 || id === 3) {
    const sx = SP[0], sz = SP[2];
    const pS = [sx - 0.45, DY, sz + 2.25], pC = [sx + 0.05, DY, sz + 1.45];
    // marineros: uno arreglando la borda, otro en la proa
    actors.push(A(f, [sx - 2.3, DY, sz + 1.85], MARI[0], 11, { expr: "neutral", prop: ["hammer", 0.5 + 0.5 * Math.sin(f / 6)] }, { s: 0.83 }));
    actors.push(A(f, [sx - 1.4, DY, sz - 7.5], MARI[1], 12, { expr: "smile", wave: 0.4 + 0.3 * Math.sin(f / 9) }, { s: 0.83 }));
    if (id === 2) {
      actors.push(A(f, pS, SELK, 3, { expr: f < 176 ? "smile" : "grin", ...(f >= 174 ? { wave: 0.5 + 0.5 * Math.sin(f / 3.5) } : {}), look: f < 160 ? -0.3 : 0 }));
      actors.push(A(f, pC, CAPI, 6, { expr: "stern", facing: -0.5, look: -0.6 }));
      cam = E.camFromKeys([
        { f: 100, pos: [sx + 46, 24, sz + 54], look: [sx - 4, 7, sz - 30], fov: 44 },
        { f: 146, pos: [sx + 24, 7, sz + 14], look: [sx, 6, sz], fov: 46, ease: "glide" },
        { f: 176, pos: [sx + 2.6, DY + 1.7, sz + 2.1], look: [sx - 0.3, DY + 1.25, sz + 1.8], fov: 48, ease: "glide" },
        { f: 192, pos: [sx + 2.55, DY + 1.65, sz + 2.0], look: [sx - 0.3, DY + 1.25, sz + 1.75], fov: 48 },
      ], f);
      flash = f < 106 ? 1 - (f - 100) / 6 : 0;
      dof = { at: [sx - 0.2, DY + 1.4, sz + 1.85], cInf: E.lerp(0, 8, E.prog(f, 150, 180)) };
      light = "manana"; shadow = [sx, DY, sz, f < 150 ? 28 : 10];
    } else {
      // la pelea: Selkirk alega, el capitán no transa
      const arg = f < 300, hund = f >= 257 && f < 275;
      actors.push(A(f, pS, SELK, 3, {
        expr: hund ? "shock" : f >= 275 && f < 300 ? "nervous" : f >= 300 ? "smile" : "stern", facing: 0.5, look: 0.8,
        ...(arg ? { wave: 0.5 + 0.5 * Math.sin(f / 2.4) } : {}), headTilt: arg ? 4 * Math.sin(f / 3.1) : E.idle(f, 3).head }));
      actors.push(A(f, pC, CAPI, 6, {
        expr: f < 215 ? "stern" : f < 257 ? "stern" : f < 300 ? "grin" : "neutral", facing: -0.5, look: -0.8,
        ...(f >= 205 && f < 240 ? { wave: 0.3 + 0.3 * Math.sin(f / 3) } : {}), headTilt: f >= 208 && f < 216 ? -5 : E.idle(f, 6).head }));
      if (f >= 257 && f < 275) fx.push(creak(sx - 0.3, DY + 0.4, sz + 1.0, (f - 257) / 18, 1.1));
      cam = E.camFromKeys([
        { f: 192, pos: [sx + 2.55, DY + 1.65, sz + 2.0], look: [sx - 0.3, DY + 1.25, sz + 1.75], fov: 48 },
        { f: 255, pos: [sx + 2.45, DY + 1.6, sz + 1.9], look: [sx - 0.3, DY + 1.25, sz + 1.8], fov: 46, ease: "lin" },
        { f: 292, pos: [sx + 2.4, DY + 1.62, sz + 1.85], look: [sx - 0.3, DY + 1.25, sz + 1.8], fov: 46, ease: "lin" },
        { f: 324, pos: [sx + 9, DY + 3.5, sz + 4.5], look: [sx - 12, DY + 25, sz - 160], fov: 46, ease: "glide" },
        { f: 330, pos: [sx + 9.1, DY + 3.55, sz + 4.5], look: [sx - 12, DY + 25, sz - 160], fov: 46 },
      ], f, { kicks: [{ f: 258, amp: 1.2 }] });
      dof = { at: [sx - 0.2, DY + 1.4, sz + 1.85], cInf: f < 296 ? 9 : E.lerp(9, 0, E.prog(f, 296, 318)) };
      light = "mediodia"; shadow = [sx, DY, sz, 10];
    }
  } else if (id === 4) {
    // se arrepiente al tiro... pero el barco ya se iba
    const P = W.A1, t = f - 330;
    actors.push(A(f, P, SELK, 3, { expr: f < 336 ? "smile" : f < 372 ? "shock" : "pained", ...(f >= 336 ? { wave: 0.5 + 0.5 * Math.sin(f / 2.2) } : {}), headTilt: f >= 336 && f < 372 ? 5 * Math.sin(f / 2.6) : E.idle(f, 3).head },
      { bob: E.idle(f, 3).bob + (f >= 336 && f < 372 ? 0.02 * Math.abs(Math.sin(f / 2.6)) : 0) }));
    // baúl del marinero en la arena
    fx.push({ key: "baul", cw: 300, ch: 220, x: P[0] + 0.75, y: P[1], z: P[2] + 0.25, w: 0.6, h: 0.44,
      fx: (p) => { p.poly([[30, 90], [270, 90], [262, 210], [38, 210]], "#7a4b2c", 7); p.ell(150, 92, 120, 36, "#8a5a34", 7, 180, 360); p.stroke([[150, 92], [150, 140]], 8, "#d6a53c"); p.stroke([[30, 120], [270, 120]], 5, "#4a2c18"); } });
    cam = E.camFromKeys([
      { f: 330, pos: [P[0] + 0.35, P[1] + 1.55, P[2] - 4.6], look: [P[0] + 1.6, P[1] + 1.6, P[2] + 20], fov: 40 },
      { f: 396, pos: [P[0] + 0.3, P[1] + 1.45, P[2] - 3.8], look: [P[0] + 1.45, P[1] + 1.5, P[2] + 20], fov: 39, ease: "lin" },
    ], f, { kicks: [{ f: 337, amp: 0.9 }] });
    dof = { at: P, cInf: 4 };
    light = ["tarde", "atardecer", E.smooth(E.prog(f, 330, 396))]; shadow = [P[0], P[1], P[2], 10];
  } else if (id === 5) {
    // cuatro años y cuatro meses: el tiempo vuela (días y noches), crecen la barba y las rayas
    const P = W.A2, sit = [P[0], P[1] + 0.05, P[2]];
    const ou = f < 418 ? SELK : SELK_B;
    actors.push(A(f, sit, ou, 3, { mode: "sit", expr: f < 418 ? "neutral" : f < 440 ? "dazed" : "neutral", look: 0.5, facing: 0.3 }));
    if (f >= 416 && f < 428) fx.push(puff(P[0], P[1] + 1.2, P[2] + 0.3, (f - 416) / 12, 1.0));
    const u = E.prog(f, 398, 453) * (CYC.length - 1), k = Math.min(CYC.length - 2, Math.floor(u));
    light = [CYC[k], CYC[k + 1], E.smooth(u - k)];
    const a = E.lerp(-0.5, 0.45, E.smooth(E.prog(f, 396, 455))), r = 4.6;
    cam = { pos: [P[0] + 0.5 + Math.sin(a) * r, P[1] + 1.35, P[2] + Math.cos(a) * r], look: [P[0] + 0.55, P[1] + 0.95, P[2] - 0.2], fov: 40, roll: 0 };
    flash = f < 400 ? 0.6 * (1 - (f - 396) / 4) : 0;
    dof = { at: P, cInf: 8 }; shadow = [P[0], P[1], P[2], 8];
  } else if (id === 6) {
    // cazaba cabras
    const P = W.A2, t = f - 455, gx = P[0] - 3.2 + t * 0.2, z = P[2] + 2.0, y = hA(gx, z);
    fx.push(cabra(gx, hA(gx, z), z, t / 7, 1));
    const sxp = gx - 1.3, ph = (t / 9) % 1;
    actors.push({ x: sxp, y: hA(sxp, z + 0.1), z: z + 0.1, outfit: { ...SELK_B, boots: "#3a2a1e" }, seed: 3, s: 0.85, side: true, mirror: false,
      opts: { mode: "march", stride: 0.75, stomp: 0.7, phase: ph, expr: "grin", blink: 0 } });
    if (f >= 468 && f < 480) fx.push(puff(gx - 0.5, y + 0.1, z + 0.3, (f - 468) / 12, 0.9));
    const mid = gx - 0.65;
    cam = { pos: [mid + 0.35, y + 1.25, z + 6.5], look: [mid, y + 0.75, z], fov: 42, roll: 0 };
    dof = { at: [mid, y + 0.6, z], cInf: 6 }; light = "mediodia"; shadow = [gx, y, z, 8];
  } else if (id === 7 || id === 8) {
    // de noche, junto al fuego: frota palos, y los gatos lo cuidan de las ratas
    const P = W.A3, sit = [P[0], P[1] + 0.05, P[2]];
    const laugh = f >= 594;
    actors.push(A(f, sit, SELK_B, 3, {
      mode: "sit", expr: f < 488 ? "stern" : f < 520 ? "grin" : f < 556 ? "smile" : f < 574 ? "nervous" : f < 594 ? "shock" : "laugh",
      look: f < 520 ? 0.6 : -0.4, facing: f < 520 ? 0.3 : -0.2, headTilt: laugh ? laughTilt(f) : E.idle(f, 3).head }));
    if (id === 7) fx.push(palitos(P[0] + 0.3, P[1] + 0.6, P[2] + 0.3, f));
    if (f >= 486 && f < 500) fx.push(burst(W.fuego.position.x, P[1] + 0.6, W.fuego.position.z, (f - 486) / 14, 1.6, "#ffcf6a"));
    // gatos: aparecen con "gatos" (534)
    const cats = [[P[0] - 0.85, P[2] + 0.45, "#e8913a", 1, 534], [P[0] + 0.05, P[2] + 1.35, "#8c8f99", 2, 538], [P[0] - 0.5, P[2] + 1.5, "#2e2a30", 3, 542]];
    cats.forEach(([cx, cz, col, sd, at], i) => {
      if (f < at) return;
      const k = E.back(E.prog(f, at, at + 8), 2.4);
      let x = cx, z = cz, y = hA(cx, cz);
      if (i === 1 && f >= 584) { const u = E.prog(f, 584, 594); x = E.lerp(cx, P[0] - 0.55, u); z = E.lerp(cz, P[2] + 0.95, u); y += 0.6 * Math.sin(Math.PI * u); }
      fx.push(gato(x, y, z, col, sd, f, 0.55 * Math.max(0.01, k)));
    });
    if (f >= 534 && f < 548) fx.push(puff(P[0] - 0.4, P[1] + 0.2, P[2] + 1.0, (f - 534) / 14, 1.2));
    // ratas: llegan desde la izquierda con "ratas" (555), muerden casi los pies, y huyen con el salto del gato
    if (f >= 553 && f < 606) {
      const flee = f >= 590, u = flee ? E.prog(f, 590, 606) : E.smooth(E.prog(f, 553, 584));
      const rx = flee ? E.lerp(P[0] - 0.65, P[0] - 3.2, u) : E.lerp(P[0] - 2.0, P[0] - 0.62, u), rz = P[2] + 0.95;
      fx.push(raton(rx, hA(rx, rz) + 0.02, rz, f / 4, flee ? -1 : 1));
      if (f >= 588 && f < 600) fx.push(puff(P[0] - 0.6, P[1] + 0.1, rz, (f - 588) / 12, 0.8));
    }
    if (id === 7) {
      cam = E.camFromKeys([
        { f: 481, pos: [P[0] + 0.5, P[1] + 0.95, P[2] + 3.1], look: [P[0] + 0.25, P[1] + 0.6, P[2] + 0.4], fov: 44 },
        { f: 518, pos: [P[0] + 0.55, P[1] + 1.0, P[2] + 3.4], look: [P[0] + 0.25, P[1] + 0.62, P[2] + 0.4], fov: 44, ease: "lin" },
      ], f, { kicks: [{ f: 489, amp: 0.7 }] });
      dof = { at: [P[0] + 0.4, P[1] + 0.6, P[2] + 0.3], cInf: 10 };
    } else {
      cam = E.camFromKeys([
        { f: 518, pos: [P[0] + 0.1, P[1] + 1.3, P[2] + 4.6], look: [P[0] - 0.3, P[1] + 0.65, P[2] + 0.6], fov: 44 },
        { f: 580, pos: [P[0] - 0.15, P[1] + 1.0, P[2] + 3.9], look: [P[0] - 0.45, P[1] + 0.45, P[2] + 0.8], fov: 44, ease: "glide" },
        { f: 606, pos: [P[0] - 0.1, P[1] + 1.05, P[2] + 3.8], look: [P[0] - 0.35, P[1] + 0.55, P[2] + 0.7], fov: 44, ease: "glide" },
      ], f, { kicks: [{ f: 590, amp: 0.9 }] });
      dof = { at: [P[0] - 0.4, P[1] + 0.5, P[2] + 0.9], cInf: 9 };
    }
    light = "noche"; shadow = [P[0], P[1], P[2], 8];
  } else if (id === 9) {
    // la novela Robinson Crusoe
    const P = W.A2;
    actors.push(A(f, [P[0] - 0.15, P[1], P[2] + 0.2], SELK_B, 3, { expr: f < 637 ? "neutral" : f < 651 ? "shock" : "grin", look: f >= 637 ? 0.9 : 0, facing: f >= 637 ? 0.5 : 0,
      ...(f >= 656 ? { wave: 0.6 + 0.3 * Math.sin(f / 5) } : {}) }));
    if (f >= 649 && f < 667) fx.push(burst(W.libro.position.x, P[1] + 1.5, W.libro.position.z - 0.1, (f - 649) / 18, 2.6));
    cam = E.camFromKeys([
      { f: 606, pos: [P[0] + 0.4, P[1] + 1.55, P[2] + 5.8], look: [P[0] + 0.4, P[1] + 1.1, P[2] + 0.2], fov: 46 },
      { f: 640, pos: [P[0] + 0.4, P[1] + 1.5, P[2] + 5.4], look: [P[0] + 0.4, P[1] + 1.05, P[2] + 0.2], fov: 46, ease: "lin" },
      { f: 664, pos: [P[0] + 0.85, P[1] + 0.95, P[2] + 3.4], look: [P[0] + 0.85, P[1] + 0.85, P[2] + 0.45], fov: 40, ease: "out" },
      { f: 686, pos: [P[0] + 0.83, P[1] + 0.93, P[2] + 3.1], look: [P[0] + 0.83, P[1] + 0.85, P[2] + 0.45], fov: 40 },
    ], f, { kicks: [{ f: 650, amp: 0.8 }] });
    dof = { at: [P[0] + 0.9, P[1] + 0.9, P[2] + 0.45], cInf: 8 };
    light = ["manana", "mediodia", 0.5]; shadow = [P[0], P[1], P[2], 8];
  } else if (id === 10) {
    // 1966: Chile bautiza la isla donde vivió
    const P = W.A4, pS = [P[0] - 0.8, P[1], P[2] + 0.4];
    actors.push(A(f, pS, SELK_B, 3, { expr: f < 769 ? "smile" : f < 811 ? "grin" : "laugh", look: 0.7, facing: f < 805 ? 0.4 : 0,
      ...(f >= 771 && f < 800 ? { wave: 0.6 + 0.35 * Math.sin(f / 4) } : {}), headTilt: f >= 811 ? 6 * Math.sin((f - 811) / 3) * Math.exp(-(f - 811) / 18) : E.idle(f, 3).head }));
    if (f >= 769 && f < 783) fx.push(puff(P[0] + 0.7, P[1] + 0.2, P[2] - 1.3, (f - 769) / 14, 2.2));
    cam = E.camFromKeys([
      { f: 686, pos: [P[0] + 14, P[1] + 9, P[2] + 30], look: [P[0] + 2, P[1] + 4, P[2] - 6], fov: 44 },
      { f: 748, pos: [P[0] + 1.2, P[1] + 2.2, P[2] + 8.6], look: [P[0] + 0.6, P[1] + 2.8, P[2] - 2], fov: 46, ease: "glide" },
      { f: 790, pos: [P[0] + 0.15, P[1] + 1.8, P[2] + 6.2], look: [P[0] + 0.05, P[1] + 2.0, P[2] - 1.5], fov: 46, ease: "glide" },
      { f: 830, pos: [P[0] + 0.1, P[1] + 1.75, P[2] + 5.8], look: [P[0] + 0.05, P[1] + 1.95, P[2] - 1.5], fov: 45, ease: "lin" },
    ], f, { kicks: [{ f: 770, amp: 1.0 }] });
    flash = f < 694 ? 1 - (f - 686) / 8 : 0;
    dof = { at: pS, cInf: E.lerp(0, 7, E.prog(f, 730, 760)) };
    light = "tarde"; shadow = [P[0], P[1], P[2] - 1, 14];
  }
  return { cam, light, actors, fx, dof, flash, shadow, ...(bloom !== undefined ? { bloom } : {}) };
}
