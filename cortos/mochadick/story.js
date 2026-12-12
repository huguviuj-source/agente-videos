// Mocha Dick: el cachalote blanco de la isla Mocha que, según los balleneros, sobrevivió a cien peleas.
// Relato de Jeremiah N. Reynolds en una revista de Nueva York (1839), que leyó Herman Melville antes de escribir Moby Dick (1851).
// 11 planos sincronizados con la voz de Rodrigo (words.json, 31,5 s). Look suave, cartas estilo "rick", Don Pancho al inicio y al final.
import * as E from "/motor/web/engine.js";
import * as K from "/motor/web/kit3d.js";
import * as S from "/motor/web/suelos.js";
import { fxPuff, fxBurst, fxSplash, fxPlank } from "/motor/web/toonbase.js";
const { THREE } = E;

export const LOOK = "suave";
export const EXPO = 1.3;
export const TOTAL = 946; // 31,53 s de voz
const s = (f) => +(f / 30).toFixed(3);
export const CUES = [
  { t: 0.0, k: "wave", d: 2.6, g: 0.55 }, { t: s(64), k: "splash", d: 1.2 }, { t: s(86), k: "whoosh" }, { t: s(100), k: "wave", d: 3.5, g: 0.45 },
  { t: s(150), k: "whoosh" }, { t: s(162), k: "bubble", g: 0.6 }, { t: s(216), k: "whoosh" }, { t: s(240), k: "thunk", g: 0.7 },
  { t: s(260), k: "whoosh" }, { t: s(298), k: "pop", g: 0.6 }, { t: s(302), k: "pop", g: 0.5 }, { t: s(306), k: "pop", g: 0.5 }, { t: s(352), k: "ting" },
  { t: s(380), k: "wave", d: 2.8, g: 0.45 }, { t: s(397), k: "whoosh" }, { t: s(410), k: "splash", d: 0.8, g: 0.6 },
  { t: s(426), k: "crash" }, { t: s(428), k: "splash", d: 1.4 }, { t: s(451), k: "splash", d: 1.0 }, { t: s(470), k: "whoosh" },
  { t: s(478), k: "splash", d: 0.8, g: 0.6 }, { t: s(504), k: "splash", d: 1.4 }, { t: s(516), k: "whoosh" }, { t: s(520), k: "wave", d: 4.0, g: 0.4 },
  { t: s(578), k: "whoosh" }, { t: s(582), k: "splash", d: 1.0 }, { t: s(640), k: "whoosh" }, { t: s(650), k: "whoosh", g: 0.7 },
  { t: s(654), k: "thunk" }, { t: s(682), k: "thunk", g: 0.5 }, { t: s(692), k: "thunk", g: 0.5 }, { t: s(718), k: "whoosh" },
  { t: s(728), k: "thunk" }, { t: s(774), k: "whoosh" }, { t: s(812), k: "pop", g: 0.6 }, { t: s(838), k: "whoosh" }, { t: s(856), k: "scrape", g: 0.4 },
  { t: s(866), k: "scrape", g: 0.4 }, { t: s(870), k: "ting" }, { t: s(883), k: "whoosh" }, { t: s(920), k: "sting" }, { t: s(924), k: "splash", d: 1.4 },
];
export const MUSIC = { bpm: 96, stop: s(920), drone: true };

// ---------------------------------------------------------------- planos
const SH = [
  { id: 1, a: 0, b: 86 }, { id: 2, a: 86, b: 216 }, { id: 3, a: 216, b: 260 }, { id: 4, a: 260, b: 380 },
  { id: 5, a: 380, b: 470 }, { id: 6, a: 470, b: 516 }, { id: 7, a: 516, b: 640 }, { id: 8, a: 640, b: 718 },
  { id: 9, a: 718, b: 774 }, { id: 10, a: 774, b: 883 }, { id: 11, a: 883, b: 946 },
];
const shotAt = (f) => { const fi = Math.max(0, Math.round(f)); return SH.find((q) => fi >= q.a && fi < q.b) || SH[SH.length - 1]; };

// ---------------------------------------------------------------- vestuario
// balleneros de 1830: camisa a cuadros o a rayas, sombrero de hule (sueste), cinturón con cuchillo, botas
const BALL = [
  { jacket: "#d8d2c0", pattern: "cuadros", patCol: "#a83228", hat: "sueste", cap: "#e1b02c", cinturon: "#5a3a22", pants: "#34435e", boots: "#2a2420", beard: "#5a3a24" },
  { jacket: "#e6c23a", hat: "sueste", cap: "#e6c23a", sleeves: true, bolsillos: true, cinturon: "#4a3020", pants: "#3a3530", boots: "#262020" },
  { jacket: "#efe9dc", pattern: "rayasH", patCol: "#2e4f86", hat: "cap", cap: "#2a3550", cinturon: "#5a3a22", pants: "#5a4a3a", boots: "#2a2420" },
  { jacket: "#3c5a7a", hat: "sueste", cap: "#d9a82a", sleeves: true, cinturon: "#3a2a1a", pants: "#2e2e36", boots: "#1e1a18", moustache: "#3a2a1e" },
];
// Melville joven (1839) y años después, escribiendo (barba)
const MEL = { jacket: "#2e3448", sleeves: true, bowtie: "#1a1a22", hat: "hair", hair: "#4a2e1e", hairStyle: "lado", pants: "#2a2a30", shoes: "#1a1416" };
const MEL_B = { ...MEL, jacket: "#3a3040", beard: "#5a3a24", hairStyle: "chasquilla" };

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

// ---------------------------------------------------------------- la ballena (cachalote)
// cuerpo paramétrico: cabeza cuadrada y roma (u = 0 nariz, +x local), lomo con joroba, pedúnculo alto y angosto, aletas horizontales.
// Para doblar la cola cada cuadro: W.md.userData.pose(curva) (curva -1..1, cola hacia arriba si > 0).
const NU = 56, NV = 30;
const perfil = (u) => {
  const nose = Math.sqrt(E.clamp01(u / 0.045)), tail = Math.sqrt(E.clamp01((1 - u) / 0.03));
  const k = nose * tail;
  const hy = (u < 0.36 ? 1.45 : E.lerp(1.5, 0.32, E.smooth((u - 0.36) / 0.58))) * k;
  const hz = (u < 0.3 ? 1.12 : u < 0.42 ? E.lerp(1.12, 1.3, (u - 0.3) / 0.12) : E.lerp(1.3, 0.2, E.smooth((u - 0.42) / 0.53))) * k;
  const n = u < 0.3 ? 3.4 : E.lerp(3.4, 2.0, E.smooth((u - 0.3) / 0.2));
  const hump = 0.42 * Math.exp(-(((u - 0.62) / 0.035) ** 2)) + 0.18 * Math.exp(-(((u - 0.7) / 0.03) ** 2));
  return { hy, hz, n, hump };
};
const flex = (u, b) => (u > 0.45 ? b * 2.4 * ((u - 0.45) / 0.55) ** 2 : 0);
const sp = (v, e) => Math.sign(v) * Math.abs(v) ** e;
/** punto de la superficie (coordenadas locales) en u (largo), a (ángulo: π/2 = lomo) */
function superficie(L, u, a, b = 0, sale = 0) {
  const p = perfil(u), ca = Math.cos(a), sa = Math.sin(a), e = 2 / p.n;
  let y = p.hy * sp(sa, e); if (sa > 0) y += p.hump * sa ** 4;
  return [L * (0.5 - u), y + flex(u, b) + sale * sa, p.hz * sp(ca, e) * (1 + sale)];
}
function pielTex(key, base, mancha, cicatriz) {
  return E.ctex("piel" + key, 1024, 256, (g, w, h) => {
    const R = E.rng(key.length * 13 + 5); g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { g.fillStyle = mancha; g.globalAlpha = 0.08 + R() * 0.16; g.beginPath(); g.ellipse(R() * w, R() * h, 6 + R() * 30, 4 + R() * 14, R() * 3, 0, 7); g.fill(); }
    g.globalAlpha = 1; g.strokeStyle = cicatriz; g.lineCap = "round";
    for (let i = 0; i < 70; i++) { const x = R() * w, y = R() * h, l = 20 + R() * 90, an = (R() - 0.5) * 0.8; g.lineWidth = 1.5 + R() * 3; g.globalAlpha = 0.35 + R() * 0.4;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * 0.5, y + (R() - 0.5) * 20, x + l * Math.cos(an), y + l * Math.sin(an)); g.stroke(); }
    g.globalAlpha = 1;
    // arrugas verticales del cuerpo (los cachalotes tienen la piel ondulada)
    g.strokeStyle = mancha; g.lineWidth = 2; g.globalAlpha = 0.22;
    for (let x = w * 0.38; x < w * 0.95; x += 7 + R() * 6) { g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= h; y += 16) g.lineTo(x + Math.sin(y / 23 + x) * 3, y); g.stroke(); }
    g.globalAlpha = 1;
  }, false);
}
function ballena(L, o = {}) {
  const gr = new THREE.Group(), cuerpo = new THREE.Group(); gr.add(cuerpo);
  const geo = new THREE.BufferGeometry(), pos = new Float32Array(NU * (NV + 1) * 3), uv = [], idx = [];
  for (let i = 0; i < NU; i++) for (let j = 0; j <= NV; j++) uv.push(i / (NU - 1), j / NV);
  for (let i = 0; i < NU - 1; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
  const piel = K.mate("#ffffff", pielTex(o.key || "md", o.color || "#f1eee6", o.mancha || "#b9b4aa", o.cicatriz || "#8f8a80"), { roughness: 0.6 });
  const body = new THREE.Mesh(geo, piel); body.castShadow = true; body.receiveShadow = true; cuerpo.add(body);
  // mandíbula inferior, angosta y más clara
  const jaw = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.2, L * 0.27, 10), K.mate(o.jaw || "#f8f6f0", null, { roughness: 0.7 }));
  jaw.rotation.z = Math.PI / 2; jaw.scale.set(1, 1, 1.4); jaw.position.set(L * (0.5 - 0.15), -1.12, 0); cuerpo.add(jaw);
  // aleta pectoral a cada lado
  for (const sz of [-1, 1]) { const ap = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6), piel); ap.scale.set(0.9, 0.12, 0.42); ap.position.set(L * (0.5 - 0.36), -0.95, sz * 1.25); ap.rotation.set(sz * 0.5, 0, -0.35); cuerpo.add(ap); }
  // percebes (cirripedios) en la cabeza
  if (o.percebes !== false) {
    const g1 = new THREE.ConeGeometry(0.075, 0.07, 7, 1, false), m1 = K.mate("#d8cfba", null, { roughness: 0.95 }), N = 240;
    const ins = new THREE.InstancedMesh(g1, m1, N), dm = new THREE.Object3D(), col = new THREE.Color();
    for (let k = 0; k < N; k++) { const u = 0.02 + E.hash(k, 3) ** 1.3 * 0.3, a = 0.25 + E.hash(k, 4) * (Math.PI - 0.5), p = superficie(L, u, a, 0, 0.0);
      dm.position.set(p[0], p[1], p[2]); dm.lookAt(p[0] + (u < 0.06 ? 1 : 0), p[1] + Math.sin(a) * 2, p[2] + Math.cos(a) * 2); dm.rotateX(Math.PI / 2);
      const sc = 0.5 + E.hash(k, 5) * 0.9; dm.scale.set(sc, sc, sc); dm.updateMatrix(); ins.setMatrixAt(k, dm.matrix);
      col.set(["#d8cfba", "#c4bca8", "#e6dfcc", "#a9a294"][k % 4]); ins.setColorAt(k, col); }
    ins.castShadow = false; cuerpo.add(ins);
  }
  // aletas de la cola (horizontales), en un grupo que sigue la punta
  const ala = new THREE.Shape(); ala.moveTo(0, 0); ala.quadraticCurveTo(-0.6, 1.0, -1.7, 2.35); ala.quadraticCurveTo(-0.95, 1.6, -0.55, 0.25);
  ala.quadraticCurveTo(-0.6, 0, -0.55, -0.25); ala.quadraticCurveTo(-0.95, -1.6, -1.7, -2.35); ala.quadraticCurveTo(-0.6, -1.0, 0, 0);
  const ag = new THREE.ExtrudeGeometry(ala, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 2, curveSegments: 10 });
  ag.translate(0, 0, -0.06); ag.rotateX(-Math.PI / 2); ag.scale(L / 18, 1, L / 18);
  const aletas = new THREE.Mesh(ag, piel); aletas.castShadow = true; const aG = new THREE.Group(); aG.add(aletas); cuerpo.add(aG);
  // arpones clavados (se muestran de a uno): asta de madera, casquillo de hierro y cabo colgando
  const harp = [], madera = K.mate("#a07444"), fierro = K.mate("#4a4c50", null, { metalness: 0.5, roughness: 0.5 }), cabo = new THREE.LineBasicMaterial({ color: "#d8c69a" });
  for (let k = 0; k < (o.arpones || 0); k++) {
    const h = new THREE.Group(), largo = 1.7 + E.hash(k, 9) * 0.5;
    const as = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, largo, 6), madera); as.position.y = largo / 2 + 0.25; h.add(as);
    const cq = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.03, 0.4, 6), fierro); cq.position.y = 0.15; h.add(cq);
    const cg = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, largo + 0.2, 0), new THREE.Vector3(0.3, largo * 0.6, 0.2), new THREE.Vector3(0.5, 0.2, 0.5), new THREE.Vector3(0.9, -0.6, 0.6)]);
    h.add(new THREE.Line(cg, cabo));
    h.userData = { u: 0.36 + E.hash(k, 7) * 0.4, a: Math.PI / 2 + (E.hash(k, 8) - 0.5) * 1.3, tx: (E.hash(k, 10) - 0.5) * 0.9, tz: (E.hash(k, 11) - 0.5) * 0.9 };
    cuerpo.add(h); harp.push(h);
  }
  const ojo = [L * (0.5 - 0.33), -0.45, 1.0];
  gr.userData.pose = (b = 0, nArp = 0) => {
    for (let i = 0; i < NU; i++) { const u = i / (NU - 1); for (let j = 0; j <= NV; j++) { const p = superficie(L, u, (j / NV) * Math.PI * 2, b); pos.set(p, (i * (NV + 1) + j) * 3); } }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
    const slope = Math.atan2(b * 2.4 * 2 / 0.55, L);
    aG.position.set(-L * 0.5 + 0.05, flex(1, b), 0); aG.rotation.z = slope;
    harp.forEach((h, k) => { const d = h.userData, p = superficie(L, d.u, d.a, b); h.visible = k < nArp; h.position.set(p[0], p[1] - 0.2, p[2]); h.rotation.set(d.tx + Math.cos(d.a) * 0.6, 0, d.tz - (d.a - Math.PI / 2) * 0.4); });
  };
  gr.userData.ojo = ojo; gr.userData.L = L;
  gr.userData.pose(0, 0);
  return E.add(gr);
}
/** cola sola (pedúnculo + aletas) que se levanta del agua y golpea hacia +z; pivote bajo el agua */
function colaSola() {
  const gr = new THREE.Group(), piel = K.mate("#ffffff", pielTex("md", "#f1eee6", "#b9b4aa", "#8f8a80"), { roughness: 0.6 });
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 1.3, 5.5, 14), piel); ped.scale.set(0.55, 1, 1); ped.position.y = 2.75; gr.add(ped);
  const ala = new THREE.Shape(); ala.moveTo(0, 0); ala.quadraticCurveTo(0.6, 1.0, 1.8, 2.6); ala.quadraticCurveTo(1.0, 1.7, 0.6, 0.25);
  ala.quadraticCurveTo(0.65, 0, 0.6, -0.25); ala.quadraticCurveTo(1.0, -1.7, 1.8, -2.6); ala.quadraticCurveTo(0.6, -1.0, 0, 0);
  const ag = new THREE.ExtrudeGeometry(ala, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 2, curveSegments: 10 });
  ag.translate(0, 0, -0.07); const al = new THREE.Mesh(ag, piel); al.rotation.z = Math.PI / 2; al.rotation.y = Math.PI / 2; al.position.y = 5.4; gr.add(al);
  // las aletas quedan en el plano x-y del grupo (anchas a lo largo de x)
  al.rotation.set(0, 0, Math.PI / 2);
  gr.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return E.add(gr);
}

// ---------------------------------------------------------------- bote ballenero (de dos proas), en dos mitades para que se parta
const BL = 4.3, BW = 0.95;
const bw = (x) => BW * Math.sqrt(Math.max(0, 1 - (x / BL) ** 2)) ;
function medioBote(sg) {
  const gr = new THREE.Group();
  const casco = K.mate("#ffffff", E.PAINT.planks("#ece6d8")), franja = K.mate("#2f3e5a"), borda = K.mate("#7a4e2c"), int = K.mate("#ffffff", E.PAINT.planks("#b8875a"));
  const N = 14, xs = []; for (let i = 0; i <= N; i++) xs.push(sg * BL * (i / N) ** 0.9 * 0.999);
  const lente = (k) => { const sh = new THREE.Shape(); sh.moveTo(0, -bw(0) * k); xs.forEach((x) => sh.lineTo(x, bw(x) * k)); xs.slice().reverse().forEach((x) => sh.lineTo(x, -bw(x) * k)); return sh; };
  const anillo = (k0, k1) => { const sh = new THREE.Shape(), pts = [];
    xs.forEach((x) => pts.push([x, bw(x) * k0])); xs.slice().reverse().forEach((x) => pts.push([x, -bw(x) * k0]));
    const inn = []; xs.forEach((x) => inn.push([x * 0.97, -bw(x) * k1])); xs.slice().reverse().forEach((x) => inn.push([x * 0.97, bw(x) * k1]));
    const all = [...pts, ...inn]; sh.moveTo(all[0][0], all[0][1]); all.slice(1).forEach((p) => sh.lineTo(p[0], p[1])); return sh; };
  const ext = (sh, d, y, m) => { const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); if (sg < 0) g.scale(1, 1, 1); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); const me = new THREE.Mesh(g, m); gr.add(me); return me; };
  ext(lente(0.82), 0.3, -0.3, [int, casco]);
  ext(anillo(1, 0.86), 0.85, -0.3, [borda, casco]);
  ext(anillo(1.02, 0.95), 0.12, 0.2, [franja, franja]);
  ext(anillo(1.03, 0.84), 0.06, 0.55, [borda, borda]);
  // bancadas y remos
  for (const x of [0.9, 2.1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, bw(x) * 1.7), int); b.position.set(sg * x, 0.25, 0); gr.add(b); }
  gr.userData.remos = [];
  for (const x of [1.3, 2.5]) for (const sz of [-1, 1]) { const r = new THREE.Group(); r.position.set(sg * x, 0.55, sz * bw(x));
    const pa = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.2, 6), borda); pa.rotation.x = Math.PI / 2; pa.position.z = sz * 1.3; r.add(pa);
    const pl = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 0.6), borda); pl.position.z = sz * 2.75; r.add(pl); r.userData.sz = sz; gr.add(r); gr.userData.remos.push(r); }
  if (sg > 0) { // cuba con el cabo enrollado en la proa
    const cu = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.28, 0.35, 14), K.mate("#ffffff", E.PAINT.planks("#9a6a3a"))); cu.position.set(sg * 0.35, 0.15, 0); gr.add(cu);
    const ro = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 6, 16), K.mate("#d8c69a")); ro.rotation.x = Math.PI / 2; ro.position.set(sg * 0.35, 0.34, 0); gr.add(ro);
  }
  gr.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return gr;
}
function bote() {
  const gr = new THREE.Group(), a = medioBote(1), b = medioBote(-1); gr.add(a, b); gr.userData.mitades = [a, b];
  gr.userData.remar = (f, k = 1) => { for (const m of [a, b]) m.userData.remos.forEach((r) => { const ph = f / 7; r.rotation.y = r.userData.sz * 0.35 * Math.sin(ph) * k; r.rotation.x = r.userData.sz * (0.12 + 0.1 * Math.cos(ph) * k); }); };
  return E.add(gr);
}

// ---------------------------------------------------------------- objetos del cuarto de Melville
function revistaTex() {
  return E.ctex("revista", 600, 820, (g, w, h) => {
    g.fillStyle = "#efe4c6"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(120,90,40,${0.03 + Math.random() * 0.05})`; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
    g.fillStyle = "#2a2018"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "bold 34px DejaVu Serif, serif"; g.fillText("REVISTA DE NUEVA YORK", w / 2, 58);
    g.fillRect(40, 84, w - 80, 4); g.font = "26px DejaVu Serif, serif"; g.fillText("MAYO · 1839", w / 2, 112); g.fillRect(40, 132, w - 80, 2);
    g.font = "bold 78px DejaVu Serif, serif"; g.fillText("MOCHA DICK", w / 2, 210);
    g.font = "italic 30px DejaVu Serif, serif"; g.fillText("o la ballena blanca del Pacífico", w / 2, 268);
    // grabado: la ballena blanca hace volar un bote
    g.strokeStyle = "#2a2018"; g.lineWidth = 4; g.strokeRect(60, 300, w - 120, 300);
    g.fillStyle = "#c9d6d8"; g.fillRect(62, 302, w - 124, 296);
    g.fillStyle = "#7f99a4"; g.fillRect(62, 500, w - 124, 98);
    g.fillStyle = "#f6f3ea"; g.beginPath(); g.ellipse(300, 495, 170, 52, -0.12, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(140, 520); g.quadraticCurveTo(110, 470, 90, 430); g.lineTo(130, 450); g.lineTo(115, 405); g.quadraticCurveTo(150, 460, 160, 510); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#2a2018"; g.beginPath(); g.arc(415, 478, 6, 0, 7); g.fill();
    g.fillStyle = "#8a5a34"; g.save(); g.translate(430, 380); g.rotate(0.6); g.fillRect(-60, -10, 120, 20); g.restore();
    for (let i = 0; i < 6; i++) { g.strokeStyle = "#2a2018"; g.lineWidth = 2; g.beginPath(); g.moveTo(380 + i * 12, 420); g.lineTo(372 + i * 14, 350 - i * 6); g.stroke(); }
    g.fillStyle = "#2a2018"; for (let r = 0; r < 6; r++) for (let c = 0; c < 2; c++) g.fillRect(60 + c * 250, 630 + r * 28, 220 - (r === 5 ? 80 : 0), 8);
  }, false);
}
function libroTex() {
  return E.ctex("tapaMD", 512, 704, (g, w, h) => {
    g.fillStyle = "#1f3a5a"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#e2b54e"; g.lineWidth = 12; g.strokeRect(26, 26, w - 52, h - 52); g.lineWidth = 4; g.strokeRect(46, 46, w - 92, h - 92);
    g.fillStyle = "#f2d27a"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "bold 92px DejaVu Serif, serif"; g.fillText("MOBY", w / 2, 150); g.fillText("DICK", w / 2, 250);
    g.font = "bold 40px DejaVu Serif, serif"; g.fillText("1851", w / 2, h - 96);
    // ballena dorada saltando
    g.beginPath(); g.ellipse(w / 2, 460, 150, 50, -0.3, 0, 7); g.fill();
    g.beginPath(); g.moveTo(w / 2 - 130, 520); g.quadraticCurveTo(w / 2 - 175, 560, w / 2 - 205, 600); g.lineTo(w / 2 - 150, 575); g.lineTo(w / 2 - 170, 630); g.quadraticCurveTo(w / 2 - 130, 570, w / 2 - 110, 515); g.closePath(); g.fill();
    g.fillStyle = "#1f3a5a"; g.beginPath(); g.arc(w / 2 + 100, 420, 8, 0, 7); g.fill();
    g.strokeStyle = "#f2d27a"; g.lineWidth = 6; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(w / 2 + 130, 395); g.quadraticCurveTo(w / 2 + 140 + i * 25, 340, w / 2 + 150 + i * 45, 320); g.stroke(); }
  }, false);
}
function libro() {
  const pag = K.mate("#f3ead6"), lomo = K.mate("#16283f");
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.58, 0.1), [pag, lomo, pag, pag, K.mate("#ffffff", libroTex()), lomo]);
  const gr = new THREE.Group(); gr.add(b); return E.add(gr);
}
/** el cuarto: piso de tablas, muros de estuco con zócalo, ventana con luna, estante con libros, escritorio, silla, vela */
const RX = 1500, RZ = 1500, RY = 0.6;
function cuarto() {
  const gr = new THREE.Group(); gr.position.set(RX, 0, RZ); E.add(gr);
  S.tablas(RX, RZ, 7, 6, { y: RY, pilotes: false, cols: ["#7a5232", "#6e4a2c", "#86593a", "#704c2e"] });
  const muro = K.mate("#ffffff", E.PAINT.plaster("#c9b48e")), zoc = K.mate("#ffffff", E.PAINT.planks("#5a3a22")), mad = K.mate("#ffffff", E.PAINT.planks("#6a4426"));
  const box = (w, h, d, m, x, y, z, p = gr) => { const b = new THREE.Mesh(E.tboxGeo(w, h, d, 1.2), m); b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; p.add(b); return b; };
  box(7, 3.4, 0.2, muro, 0, RY + 1.7, -3); box(0.2, 3.4, 6, muro, -3.5, RY + 1.7, 0); box(0.2, 3.4, 6, muro, 3.5, RY + 1.7, 0);
  box(7, 0.2, 6, mad, 0, RY + 3.4, 0);
  box(7, 0.5, 0.06, zoc, 0, RY + 0.25, -2.88); box(0.06, 0.5, 6, zoc, -3.38, RY + 0.25, 0);
  for (let x = -3; x <= 3; x += 1.5) box(0.16, 0.2, 6, mad, x, RY + 3.25, 0); // vigas
  // ventana con luna y cielo de noche
  const vid = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.5), E.brillo("#7f9ad0", 1.6, true)); vid.position.set(1.7, RY + 2.0, -2.88); gr.add(vid);
  const luna = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20), E.brillo("#fff6d8", 4, true)); luna.position.set(2.0, RY + 2.4, -2.87); gr.add(luna);
  for (const [w, h, x, y] of [[1.5, 0.1, 1.7, RY + 2.75], [1.5, 0.12, 1.7, RY + 1.25], [0.1, 1.5, 0.98, RY + 2.0], [0.1, 1.5, 2.42, RY + 2.0], [1.3, 0.05, 1.7, RY + 2.0], [0.05, 1.5, 1.7, RY + 2.0]]) box(w, h, 0.08, mad, x, y, -2.84);
  // estante con libros
  const est = new THREE.Group(); est.position.set(-2.0, RY, -2.65); gr.add(est);
  box(1.8, 2.4, 0.35, mad, 0, 1.2, -0.05, est);
  for (let r = 0; r < 4; r++) { let x = -0.8; let k = 0; while (x < 0.75) { const bw = 0.06 + E.hash(k + r * 20, 3) * 0.06, bh = 0.32 + E.hash(k + r * 20, 4) * 0.15;
      const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.26), K.mate(["#7a2a22", "#2a4a6a", "#3a5a2a", "#6a4a2a", "#8a6a2a", "#4a2a4a"][(k + r) % 6])); b.position.set(x + bw / 2, 0.15 + r * 0.56 + bh / 2, 0.08); est.add(b); x += bw + 0.01; k++; } }
  // escritorio y silla
  box(2.2, 0.08, 1.0, mad, 0, RY + 0.86, -1.2);
  box(2.1, 0.7, 0.04, mad, 0, RY + 0.48, -0.74); // faldón del escritorio
  for (const [x, z] of [[-1.0, -1.6], [1.0, -1.6], [-1.0, -0.8], [1.0, -0.8]]) box(0.08, 0.84, 0.08, mad, x, RY + 0.42, z);
  box(0.6, 0.06, 0.55, mad, 0, RY + 0.48, -2.0); box(0.6, 1.0, 0.06, mad, 0, RY + 1.0, -2.3);
  // tintero, papeles, vela
  const tin = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.09, 12), K.mate("#1a1a22", null, { roughness: 0.3 })); tin.position.set(0.55, RY + 0.95, -1.5); gr.add(tin);
  const W2 = {};
  W2.papeles = []; for (let i = 0; i < 14; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.012, 0.4), K.mate(i % 2 ? "#f2ead6" : "#ece2c8")); p.position.set(0.68, RY + 0.91 + i * 0.014, -1.1); p.rotation.y = (E.hash(i, 2) - 0.5) * 0.2; gr.add(p); W2.papeles.push(p); }
  const vela = new THREE.Group(); vela.position.set(-0.95, RY + 0.9, -1.5); gr.add(vela);
  const pla = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.03, 14), K.mate("#b08a3a", null, { metalness: 0.5, roughness: 0.4 })); vela.add(pla);
  W2.cera = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.3, 12), K.mate("#f4ecd8")); W2.cera.geometry.translate(0, 0.15, 0); vela.add(W2.cera);
  W2.llama = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), E.brillo("#ffcf6a", 4, true)); W2.llama.scale.set(1, 2, 1); vela.add(W2.llama); W2.llama.castShadow = false;
  W2.velaG = vela;
  W2.luzV = E.luz(RX - 0.95, RY + 1.4, RZ - 1.5, "#ffb35a", 3, 7, { flicker: true, siempre: true });
  E.luz(RX + 1.2, RY + 2.6, RZ + 1.5, "#ffd8b0", 3, 10, { siempre: true });
  // revista (para la mesa) y libro
  W2.revista = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.01, 0.58), [K.mate("#e0d4b4"), K.mate("#e0d4b4"), K.mate("#ffffff", revistaTex()), K.mate("#e0d4b4"), K.mate("#e0d4b4"), K.mate("#e0d4b4")]);
  W2.revista.castShadow = true; E.add(W2.revista);
  return W2;
}
const W = {};


const DP = [0, 1.3, 18.5]; // Don Pancho al final del muelle de la isla Mocha
const SHIP = [44, 0, 150];

export function build() {
  // mar abierto y la isla Mocha (costa a lo largo de x, tierra hacia -z)
  W.mar = E.water(7000, 7000, 0, 0, 0, "#2a86b4");
  isla(hA, 0, -300, 820, 205, 0);
  W.espA = espuma(0, 0);
  for (let i = 0; i < 46; i++) {
    const x = (E.hash(i, 11) - 0.5) * 120, din = 13 + E.hash(i, 12) * 16, z = shore(x, 0) - din, y = hA(x, z);
    if (Math.abs(x) < 5) continue;
    if (i % 3 === 0) helecho(x, z, y, 0.9 + E.hash(i, 14) * 0.7, i); else E.tree(x, z, 1.6 + E.hash(i, 13), "redondo", 40 + i, y - 0.2);
  }
  for (let i = 0; i < 60; i++) {
    const x = (E.hash(i, 15) - 0.5) * 420, z = shore(x, 0) - 34 - E.hash(i, 16) * 220, y = hA(x, z);
    if (y > 175 || y < 2) continue;
    E.tree(x, z, 2.2 + E.hash(i, 17) * 1.8, i % 4 ? "redondo" : "pino", 70 + i, y - 0.3);
  }
  S.rocas([[-4, 5.2, 0.9], [-6.5, 6.0, 1.3], [4.2, 5.6, 1.0], [6.8, 6.4, 0.8], [-9, 6.5, 1.5], [9.5, 6.8, 1.2], [3, 7.2, 0.5], [-2.6, 7.0, 0.45]], 5, true, "#76706a");
  for (let i = 0; i < 9; i++) E.cloud(-1200 + i * 260, 230 + E.hash(i, 2) * 90, -1300 - E.hash(i, 3) * 300, 160, i).traverse((o) => { o.castShadow = false; });
  for (let i = 0; i < 7; i++) E.cloud(-900 + i * 300, 200 + E.hash(i, 6) * 80, 1300 + E.hash(i, 7) * 300, 150, 20 + i).traverse((o) => { o.castShadow = false; });
  // muelle de tablas que entra al mar, con barriles, cajas, rollos de cabo y un farol
  S.tablas(0, 12, 3, 16, { y: DP[1] });
  S.barril(-0.9, 15.6, 1, 0.3, DP[1]); S.barril(-0.95, 16.4, 0.9, 1.2, DP[1]);
  S.caja(0.85, 14.2, 0.9, 0.2, DP[1], "#b88a5a", "ACEITE");
  S.linterna(1.05, DP[1] + 0.02, 19.6, { s: 1.4 });
  W.letrero = letrero(1.25, DP[1], 16.2, [["ISLA", 66], ["MOCHA", 110], ["CHILE", 54]], -Math.PI / 2, 1.7, 1.3, "M");

  // el barco ballenero
  W.barco = barco();
  // los cachalotes
  W.md = ballena(18, { arpones: 20 });
  W.vaca = ballena(12, { key: "vaca", color: "#9aa5ae", mancha: "#6f7a83", cicatriz: "#56606a", jaw: "#c9cdd0", percebes: false });
  W.cola = colaSola();
  // botes balleneros
  W.botes = [bote(), bote(), bote()];
  // arpones que vuelan (plano 5 y plano 8)
  W.vuelan = [0, 1, 2].map(() => { const g = new THREE.Group(); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.0, 6), K.mate("#a07444")); a.rotation.z = Math.PI / 2; g.add(a);
    const p = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.3, 6), K.mate("#6f7780", null, { metalness: 0.5 })); p.rotation.z = -Math.PI / 2; p.position.x = 1.1; g.add(p); return E.add(g); });
  // el cuarto donde Melville lee y escribe
  Object.assign(W, cuarto());
  W.libro = libro();
}

// ---------------------------------------------------------------- efectos 2D
const puff = (x, y, z, t, w = 1.4) => ({ key: "puff" + Math.round(t * 20), cw: 300, ch: 300, fx: (p) => fxPuff(p, t), x, y, z, w, h: w, soft: true, center: true });
const burst = (x, y, z, t, w = 2.6, col = "#fff3b0") => ({ key: "burst" + col + Math.round(t * 24), cw: 500, ch: 500, fx: (p) => fxBurst(p, t, col), x, y, z, w, h: w, center: true, lit: false });
const splash = (x, y, z, t, w = 6) => ({ key: "spl" + Math.round(t * 20), cw: 800, ch: 800, fx: (p) => fxSplash(p, t), x, y: y - w * 0.11, z, w, h: w });
const tabla = (x, y, z, k) => ({ key: "tabla", cw: 320, ch: 110, fx: (p) => fxPlank(p), x, y, z, w: 1.1, h: 0.38, center: true, rot: k });
/** chorro del cachalote: penacho de rocío inclinado hacia adelante */
const chorro = (x, y, z, t, w = 3) => ({ key: "chorro" + Math.round(t * 16), cw: 300, ch: 500, x, y, z, w, h: w * 1.67, soft: true,
  fx: (p) => { const k = Math.sin(Math.min(1, t * 1.2) * Math.PI); if (k < 0.02) return;
    for (let i = 0; i < 14; i++) { const u = i / 13, yy = 480 - u * 420 * k, xx = 150 + u * 60 * k + Math.sin(i * 2.1) * 30 * u, r = (18 + 40 * u) * (0.6 + 0.4 * k);
      p.ell(xx, yy, r, r * 0.8, `rgba(245,250,255,${(0.75 * (1 - 0.5 * u) * (1 - Math.max(0, t - 0.6) * 2.2)).toFixed(3)})`, 0); } } });
/** ojo dibujado de la ballena: blanco con pupila y ceja; humor = "calma" | "enojo" | "triste" | "cerrado" */
const ojo = (P, humor, f, w = 0.7, dir = 1) => ({ key: "ojo" + humor + dir + (E.blinkAt(f, 9) > 0.5 ? "b" : ""), cw: 300, ch: 240, x: P[0], y: P[1], z: P[2], w, h: w * 0.8, center: true,
  fx: (p) => {
    const X = (v) => (dir > 0 ? v : 300 - v), cerr = humor === "cerrado" || E.blinkAt(f, 9) > 0.5;
    if (cerr) { p.stroke([[X(80), 140], [X(150), 156], [X(220), 140]], 10); }
    else { p.ell(X(150), 140, 70, 52, "#fbfaf4", 9); p.ell(X(humor === "triste" ? 138 : 165), humor === "triste" ? 150 : 140, 26, 30, "#1a1410", 0); p.ell(X(humor === "triste" ? 130 : 157), humor === "triste" ? 140 : 130, 8, 8, "#ffffff", 0); }
    if (humor === "enojo") p.stroke([[X(70), 60], [X(160), 84], [X(230), 96]], 14);
    else if (humor === "triste") { p.stroke([[X(80), 92], [X(160), 70], [X(220), 62]], 12); p.ell(X(120), 212, 10, 16, "#9fd4ff", 4); }
    else p.stroke([[X(80), 74], [X(150), 66], [X(220), 76]], 10);
  } });

// ---------------------------------------------------------------- utilidades
const A = (f, P, outfit, seed, opts = {}, extra = {}) => {
  const id = E.idle(f, seed);
  return { x: P[0], y: P[1], z: P[2], outfit, seed, s: 0.85, bob: id.bob, ...extra,
    opts: { mode: "stand", expr: "neutral", blink: E.blinkAt(f, seed), tilt: id.tilt, headTilt: id.head, ...opts } };
};
const laughTilt = (f) => 5 * Math.sin(f / 2.2);
const V = new THREE.Vector3();
const mundo = (obj, p) => { obj.updateMatrixWorld(true); V.set(p[0], p[1], p[2]); obj.localToWorld(V); return [V.x, V.y, V.z]; };
const ojoMD = (wh, lado = 1) => mundo(wh, superficie(wh.userData.L, 0.33, lado > 0 ? -0.28 : Math.PI + 0.28, 0, 0.05));
/** salto del cachalote: t 0..1 (sale de punta, cae de lomo). Devuelve [y, pitch] */
const salto = (t) => { const u = E.clamp01(t); return [-9.5 + 15 * Math.sin(Math.PI * u), 1.15 - 1.7 * u]; };
const ponMD = (wh, x, y, z, yaw, pitch, b, n, roll = 0) => { wh.visible = true; wh.position.set(x, y, z); wh.rotation.set(roll, yaw, pitch, "YZX"); wh.userData.pose(b, n); };

// ---------------------------------------------------------------- cuadro
export function frame(f) {
  const sh = shotAt(f), id = sh.id;
  const actors = [], fx = [];
  let cam, light = "mediodia", dof = { cInf: 0 }, flash = 0, shadow = [0, 0, 0, 20];
  W.mar.userData.flow(f, 0.0012, 0.003);
  W.espA.position.z = 0.55 * Math.sin(f / 21); W.espA.material.opacity = 0.55 + 0.25 * Math.sin(f / 21 + 1.2);
  W.banderas.forEach((b, i) => { b.rotation.y = Math.PI / 2 + 0.25 * Math.sin(f / 7 + i); });
  W.barco.position.set(SHIP[0], 0.08 * Math.sin(f / 19), SHIP[2]); W.barco.rotation.set(0.012 * Math.sin(f / 23), 0.5, 0.02 * Math.sin(f / 17));
  W.md.visible = W.vaca.visible = W.cola.visible = false; W.botes.forEach((b) => { b.visible = false; }); W.vuelan.forEach((v) => { v.visible = false; });
  W.revista.visible = false; W.libro.visible = false;
  W.llama.scale.set(1 + 0.15 * Math.sin(f / 2.3), 2 + 0.4 * Math.sin(f / 1.7), 1);
  const dy = (x, z, k = 1) => 0.12 * k * Math.sin(f / 13 + x * 0.2 + z * 0.13);

  if (id === 1 || id === 11) {
    // Don Pancho en el muelle de la isla Mocha; atrás salta la ballena blanca
    const [bx, by, bz] = DP;
    const t = id === 1 ? E.prog(f, -20, 60) : E.prog(f, 896, 976), [wy, pit] = salto(t);
    ponMD(W.md, bx + 19, wy, bz + 8.5, -0.45, pit, 0.25 * Math.sin(f / 6), 6);
    const reent = id === 1 ? 50 : 924;
    if (f >= reent && f < reent + 22) fx.push(splash(bx + 17, 0, bz + 8.5, (f - reent) / 22, 15));
    if (id === 1) {
      actors.push(A(f, [bx, by, bz], E.DON_PANCHO, 4, {
        expr: f < 40 ? "grin" : f < 62 ? "shock" : "laugh", look: 0.6, facing: f < 50 ? 0.45 : 0.2,
        ...(f >= 4 && f < 58 ? { wave: 0.6 + 0.4 * Math.sin(f / 5) } : {}), headTilt: f >= 64 ? laughTilt(f) : E.idle(f, 4).head }));
      cam = E.camFromKeys([
        { f: 0, pos: [bx - 9.5, by + 1.1, bz - 1.2], look: [bx + 18, by + 4.6, bz + 7.5], fov: 46 },
        { f: 60, pos: [bx - 8.6, by + 1.1, bz - 1.0], look: [bx + 18, by + 4.0, bz + 7.5], fov: 46, ease: "lin" },
        { f: 86, pos: [bx - 5.2, by + 2.2, bz + 1.6], look: [bx + 20, by + 6, bz + 2], fov: 48, ease: "in" },
      ], f, { kicks: [{ f: 63, amp: 1.0 }] });
      dof = { at: [bx, by + 1.5, bz], cInf: 5 };
    } else {
      // remate: el libro en la mano, MOBY DICK, y la ballena que salta otra vez
      const lk = E.back(E.prog(f, 886, 900), 2.0);
      W.libro.visible = true; W.libro.position.set(bx - 0.25, by + 0.78 + 0.02 * Math.sin(f / 9), bz + 0.36); W.libro.rotation.set(0, -Math.PI / 2 + 0.3, 0.08); W.libro.scale.setScalar(0.62 * Math.max(0.01, lk));
      actors.push(A(f, [bx, by, bz], E.DON_PANCHO, 4, {
        expr: f < 920 ? "smile" : "laugh", look: 0.2, facing: 0.3, headTilt: f >= 924 ? laughTilt(f) : E.idle(f, 4).head }));
      cam = E.camFromKeys([
        { f: 883, pos: [bx - 5.4, by + 2.0, bz + 1.4], look: [bx + 8, by + 3, bz], fov: 46 },
        { f: 905, pos: [bx - 3.2, by + 1.3, bz + 0.8], look: [bx + 2, by + 1.6, bz - 0.2], fov: 44, ease: "glide" },
        { f: 920, pos: [bx - 2.8, by + 1.2, bz + 0.6], look: [bx, by + 1.15, bz + 0.15], fov: 42, ease: "glide" },
        { f: 946, pos: [bx - 9.5, by + 1.1, bz - 1.2], look: [bx + 18, by + 4.6, bz + 7.5], fov: 46, ease: "glide" },
      ], f, { kicks: [{ f: 921, amp: 1.2 }] });
      flash = f < 888 ? 0.7 * (1 - (f - 883) / 5) : 0;
      dof = { at: [bx - 0.3, by + 1.2, bz], cInf: E.lerp(3, 8, E.prog(f, 900, 920)) };
    }
    light = "mediodia"; shadow = [bx, by, bz, 10];
  } else if (id === 2) {
    // los balleneros en cubierta → dron sobre la isla Mocha → baja hasta el cachalote blanco
    const sx = SHIP[0], sz = SHIP[2], DY = W.barco.position.y + DECK;
    const pa = mundo(W.barco, [-1.2, DECK, 1.6]), pb = mundo(W.barco, [0.4, DECK, 2.3]);
    actors.push(A(f, pa, BALL[0], 21, { expr: f < 130 ? "grin" : "shock", wave: 0.5 + 0.4 * Math.sin(f / 4), look: -0.6, facing: -0.4 }, { s: 0.83 }));
    actors.push(A(f, pb, BALL[1], 22, { expr: f < 120 ? "smile" : "shock", look: -0.8, facing: -0.5, prop: "arpon" }, { s: 0.83 }));
    const u = E.prog(f, 120, 216), wx = 18 + 14 * u, wz = 92;
    ponMD(W.md, wx, -0.55 + 0.1 * Math.sin(f / 11), wz, 0.15, 0.02, 0.35 * Math.sin(f / 9), 6);
    if (f >= 158 && f < 200) fx.push(chorro(...mundo(W.md, [9.2, 1.2, 0.4]), (f - 158) / 42, 4));
    cam = E.camFromKeys([
      { f: 86, pos: [pa[0] - 1.2, pa[1] + 1.25, pa[2] + 3.6], look: [pa[0] + 0.3, pa[1] + 1.4, pa[2]], fov: 46 },
      { f: 112, pos: [pa[0] - 1.6, pa[1] + 1.6, pa[2] + 4.6], look: [pa[0] + 0.3, pa[1] + 1.5, pa[2]], fov: 46, ease: "lin" },
      { f: 150, pos: [sx + 30, 62, sz + 70], look: [10, 12, 0], fov: 48, ease: "glide" },
      { f: 196, pos: [wx + 4, 3.4, wz + 15], look: [wx - 1, 0.6, wz], fov: 44, ease: "glide" },
      { f: 216, pos: [wx + 2.5, 2.9, wz + 12.5], look: [wx - 1, 0.6, wz], fov: 44, ease: "lin" },
    ], f);
    flash = f < 92 ? 0.8 * (1 - (f - 86) / 6) : 0;
    dof = f < 118 ? { at: pa, cInf: 7 } : { at: [wx, 0.5, wz], cInf: E.lerp(0, 4, E.prog(f, 180, 210)) };
    light = "mediodia"; shadow = f < 118 ? [pa[0], pa[1], pa[2], 10] : [wx, 0, wz, 30];
  } else if (id === 3 || id === 4) {
    // de cerca: el ojo (Mocha Dick), los percebes de la cabeza y los arpones del lomo
    const wx = 32, wz = 92;
    ponMD(W.md, wx, -0.55 + 0.08 * Math.sin(f / 11), wz, 0.15, 0.02, 0.25 * Math.sin(f / 9), id === 3 ? 8 : (f < 340 ? 8 : 8));
    const oj = ojoMD(W.md, 1);
    fx.push(ojo(oj, f < 236 ? "calma" : "enojo", f, 0.75, 1));
    if (id === 3) {
      cam = E.camFromKeys([
        { f: 216, pos: [oj[0] + 2.2, oj[1] + 0.9, oj[2] + 6.5], look: [oj[0] - 0.2, oj[1] + 0.35, oj[2]], fov: 40 },
        { f: 240, pos: [oj[0] + 1.2, oj[1] + 0.6, oj[2] + 4.2], look: [oj[0], oj[1] + 0.3, oj[2]], fov: 40, ease: "out" },
        { f: 260, pos: [oj[0] + 1.0, oj[1] + 0.55, oj[2] + 3.8], look: [oj[0], oj[1] + 0.3, oj[2]], fov: 40, ease: "lin" },
      ], f, { kicks: [{ f: 238, amp: 1.0 }] });
      dof = { at: oj, cInf: 9 };
    } else {
      const head = mundo(W.md, [7.6, 1.5, 0]), back = mundo(W.md, [-2.5, 1.7, 0]);
      cam = E.camFromKeys([
        { f: 260, pos: [head[0] + 3.5, head[1] + 2.6, head[2] + 4.2], look: [head[0] + 0.3, head[1] - 0.1, head[2]], fov: 42 },
        { f: 310, pos: [head[0] + 1.8, head[1] + 2.2, head[2] + 3.4], look: [head[0] - 0.4, head[1] - 0.1, head[2]], fov: 40, ease: "glide" },
        { f: 352, pos: [back[0] + 3.5, back[1] + 3.6, back[2] + 8.5], look: [back[0] - 0.5, back[1] + 0.3, back[2]], fov: 44, ease: "glide" },
        { f: 380, pos: [back[0] + 2.8, back[1] + 3.4, back[2] + 8.0], look: [back[0] - 0.5, back[1] + 0.3, back[2]], fov: 44, ease: "lin" },
      ], f, { kicks: [{ f: 353, amp: 0.8 }] });
      if (f >= 296 && f < 312) fx.push(burst(head[0] - 0.2, head[1] + 0.2, head[2] + 0.6, (f - 296) / 16, 1.6, "#ffffff"));
      dof = { at: f < 330 ? head : back, cInf: 8 };
    }
    light = "mediodia"; shadow = [wx, 0, wz, 16];
  } else if (id === 5) {
    // atacan con el arpón… y la cola hace pedazos el bote
    const P = [-30, 0, 60], b = W.botes[0], hit = 426;
    const brk = E.prog(f, hit, hit + 30);
    b.visible = true; b.position.set(P[0], 0.05 + dy(P[0], P[2]), P[2]); b.rotation.set(0.03 * Math.sin(f / 9), 0, 0.02 * Math.sin(f / 11));
    b.userData.remar(f, f < 397 ? 1 : 0.2);
    const [ma, mb] = b.userData.mitades;
    if (f >= hit) { const k = E.easeOut(brk);
      ma.position.set(1.2 * k, 0.8 * Math.sin(Math.PI * Math.min(1, brk * 1.4)) - 0.5 * k, 0.6 * k); ma.rotation.set(0.5 * k, 0, -0.9 * k);
      mb.position.set(-1.3 * k, 0.7 * Math.sin(Math.PI * Math.min(1, brk * 1.4)) - 0.5 * k, 0.4 * k); mb.rotation.set(-0.4 * k, 0, 0.8 * k); }
    else { ma.position.set(0, 0, 0); ma.rotation.set(0, 0, 0); mb.position.set(0, 0, 0); mb.rotation.set(0, 0, 0); }
    // la cola: sube detrás del bote y golpea hacia adelante
    W.cola.visible = true;
    const th = f < 404 ? -1.6 : f < hit - 6 ? E.lerp(-1.6, -0.35, E.easeOut(E.prog(f, 404, 418))) : f < hit ? E.lerp(-0.35, 0.95, E.easeIn(E.prog(f, hit - 6, hit))) : E.lerp(0.95, 1.6, E.prog(f, hit, hit + 30));
    W.cola.position.set(P[0] + 0.3, -1.2, P[2] - 5.4); W.cola.rotation.set(th, 0.05, 0.08 * Math.sin(f / 5));
    if (f >= 404 && f < 424) fx.push(splash(P[0] + 0.3, 0, P[2] - 4.8, (f - 404) / 20, 7));
    if (f >= hit && f < hit + 26) fx.push(splash(P[0], 0, P[2] + 0.3, (f - hit) / 26, 11));
    if (f >= 448 && f < 470) fx.push(splash(P[0] + 0.6, 0, P[2] + 1.0, (f - 448) / 22, 8));
    // tablas volando
    if (f >= hit) for (let k = 0; k < 6; k++) { const t = (f - hit) / 30, vx = (E.hash(k, 3) - 0.5) * 9, vy = 6 + E.hash(k, 4) * 5, vz = 1.5 + E.hash(k, 5) * 3;
      const y = 0.5 + vy * t - 9.8 * t * t; if (y > -0.3) fx.push({ ...tabla(P[0] + vx * t, y, P[2] + vz * t, k), key: "tabla" }); }
    // balleneros: tres remando, el arponero en la proa; con el golpe salen volando
    const crew = [[-2.1, 0.32, 0.25, BALL[2], 31, "sit"], [-0.9, 0.32, -0.25, BALL[3], 32, "sit"], [0.9, 0.32, 0.2, BALL[0], 33, "sit"], [3.0, 0.32, 0, BALL[1], 34, "stand"]];
    crew.forEach(([cx, cy, cz, ou, sd, md], i) => {
      let x = P[0] + cx, y = b.position.y + cy, z = P[2] + cz, mode = md, expr = i === 3 ? "stern" : "neutral";
      if (f >= 404 && f < hit) expr = "shock";
      if (f >= hit) { const t = (f - hit) / 30, vx = cx * 2.2 + (i - 1.5), vy = 5.5 + i * 0.6; x += vx * t; y = Math.max(-0.6, y + vy * t - 9.8 * t * t); z += 1.2 * t; mode = "fall"; expr = "shock"; }
      const thr = i === 3 && f < 397 ? { prop: "arpon" } : {};
      actors.push(A(f, [x, y, z], ou, sd, { mode, expr, look: i === 3 ? -0.3 : 0.4, facing: i === 3 ? -0.3 : 0.2, ...thr }, { s: 0.8 }));
    });
    // el arpón lanzado
    if (f >= 397 && f < 412) { const v = W.vuelan[0], t = E.prog(f, 397, 412); v.visible = true; v.position.set(P[0] + 3.2 - 2.5 * t, 2.2 + 1.2 * Math.sin(Math.PI * t) - t, P[2] - 4.5 * t); v.rotation.set(0, -1.9, -0.3 + 0.6 * t); }
    cam = E.camFromKeys([
      { f: 380, pos: [P[0] + 1.5, 1.6, P[2] + 9.5], look: [P[0] + 0.5, 1.3, P[2]], fov: 44 },
      { f: 404, pos: [P[0] + 1.2, 1.7, P[2] + 10.5], look: [P[0] + 0.4, 2.0, P[2] - 1], fov: 46, ease: "glide" },
      { f: 424, pos: [P[0] + 1.0, 2.2, P[2] + 13.5], look: [P[0] + 0.3, 3.4, P[2] - 2], fov: 50, ease: "glide" },
      { f: 470, pos: [P[0] + 0.6, 2.0, P[2] + 12.5], look: [P[0] + 0.3, 2.4, P[2] - 1], fov: 50, ease: "lin" },
    ], f, { kicks: [{ f: 427, amp: 1.6 }, { f: 451, amp: 0.8 }] });
    flash = f >= hit && f < hit + 5 ? 0.6 * (1 - (f - hit) / 5) : 0;
    dof = { at: [P[0], 1.2, P[2]], cInf: 3 };
    light = "mediodia"; shadow = [P[0], 0, P[2] - 2, 12];
  } else if (id === 6) {
    // salta entero frente al barco: sobrevivió a cien peleas
    const C = [SHIP[0] - 30, 0, SHIP[2] - 34], t = E.prog(f, 466, 512), [wy, pit] = salto(t);
    ponMD(W.md, C[0], wy, C[2], 0.2, pit, 0.4 * Math.sin(f / 5), 10, 0.25 * t);
    if (f >= 470 && f < 486) fx.push(splash(C[0] + 6, 0, C[2], (f - 470) / 16, 10));
    if (f >= 503) fx.push(splash(C[0] - 2, 0, C[2], (f - 503) / 22, 18));
    const pa = mundo(W.barco, [-1.2, DECK, -4]);
    actors.push(A(f, pa, BALL[3], 35, { expr: "shock", look: -0.6, facing: -0.3 }, { s: 0.83 }));
    cam = E.camFromKeys([
      { f: 470, pos: [C[0] + 4, 1.4, C[2] + 36], look: [C[0], 4.5, C[2]], fov: 50 },
      { f: 516, pos: [C[0] + 2, 1.2, C[2] + 31], look: [C[0], 6.5, C[2]], fov: 52, ease: "glide" },
    ], f, { kicks: [{ f: 496, amp: 1.0 }, { f: 504, amp: 1.3 }] });
    flash = f < 475 ? 0.7 * (1 - (f - 470) / 5) : 0;
    dof = { cInf: 0 }; light = "mediodia"; shadow = [C[0], 0, C[2], 30];
  } else if (id === 7) {
    // 1838, al atardecer, mirando mar afuera: una ballena que perdió a su cría… y Mocha Dick llega a defenderla
    const C = [120, 0, 260];
    W.vaca.visible = true; W.vaca.position.set(C[0] - 2, -0.25 + 0.08 * Math.sin(f / 13), C[2]); W.vaca.rotation.set(0, Math.PI + 0.25, 0, "YZX"); W.vaca.userData.pose(0.18 * Math.sin(f / 12), 0);
    fx.push(ojo(ojoMD(W.vaca, 1), "triste", f, 0.55, -1));
    // dos botes que se acercan desde mar afuera
    W.botes.forEach((b, i) => { const x = C[0] - 4 + i * 9, z = C[2] + 22 - 7 * E.prog(f, 516, 640) + i * 2; b.visible = i < 2; if (i >= 2) return;
      b.position.set(x, 0.05 + dy(x, z), z); b.rotation.set(0, 0.12 * (i ? 1 : -1), 0); b.userData.remar(f + i * 4); b.userData.mitades.forEach((m) => { m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); });
      actors.push(A(f, [x - 0.9, b.position.y + 0.32, z - 0.2], BALL[i], 41 + i, { mode: "sit", expr: "stern", look: 0.3 }, { s: 0.8 }));
      actors.push(A(f, [x + 3.0, b.position.y + 0.32, z], BALL[2 + i], 43 + i, { mode: "stand", expr: f < 580 ? "stern" : "shock", prop: "arpon", look: 0.4 }, { s: 0.8 })); });
    // Mocha Dick entra por la derecha y se pone entre los botes y la ballena
    const u = E.easeOut(E.prog(f, 562, 598)), mx = E.lerp(C[0] - 46, C[0] + 3, u), mz = C[2] + 9;
    ponMD(W.md, mx, -0.5 + 0.1 * Math.sin(f / 9), mz, 0.0, 0.03, 0.5 * Math.sin(f / 5), 12);
    if (f >= 566) fx.push(ojo(ojoMD(W.md, -1), "enojo", f, 0.85, -1));
    if (f >= 576 && f < 598) fx.push(splash(mx + 8, 0, mz - 1, (f - 576) / 22, 9));
    if (f >= 600 && f < 640) fx.push(chorro(...mundo(W.md, [9.2, 1.2, 0.4]), (f - 600) / 40, 4));
    cam = E.camFromKeys([
      { f: 516, pos: [C[0] + 6, 7, C[2] - 30], look: [C[0], 1.5, C[2] + 8], fov: 46 },
      { f: 566, pos: [C[0] + 3, 2.6, C[2] - 13], look: [C[0], 1.3, C[2] + 6], fov: 46, ease: "glide" },
      { f: 600, pos: [C[0] + 2, 2.3, C[2] - 10.5], look: [C[0], 1.4, C[2] + 6], fov: 46, ease: "glide" },
      { f: 640, pos: [C[0] + 1.6, 2.3, C[2] - 9.5], look: [C[0], 1.4, C[2] + 6], fov: 45, ease: "lin" },
    ], f, { kicks: [{ f: 579, amp: 1.0 }] });
    flash = f < 522 ? 0.8 * (1 - (f - 516) / 6) : 0;
    dof = { at: [C[0], 1, C[2] + 5], cInf: 2 }; light = ["tarde", "atardecer", 0.45]; shadow = [C[0], 0, C[2] + 5, 30];
  } else if (id === 8) {
    // ahí lo cazaron: arpones al aire y veinte clavados; cae la noche (cámara del lado de mar afuera)
    const C = [123, 0, 269];
    const n = f < 653 ? 12 : Math.round(E.lerp(12, 20, E.prog(f, 668, 700)));
    ponMD(W.md, C[0], -0.5 + 0.05 * Math.sin(f / 15), C[2], 0.0, 0.02, 0.15 * Math.sin(f / 14) * (1 - E.prog(f, 650, 700)), n);
    fx.push(ojo(ojoMD(W.md, -1), f < 664 ? "enojo" : "cerrado", f, 0.85, -1));
    W.vuelan.forEach((v, i) => { const t = E.prog(f, 640 + i * 4, 654 + i * 4); if (t <= 0 || t >= 1) return; v.visible = true;
      v.position.set(C[0] + 6 - 8 * t + i * 2, 1.0 + 4 * Math.sin(Math.PI * t), C[2] - 9 + 8 * t); v.rotation.set(0, -Math.PI * 0.6, 0.5 - t); });
    W.botes.forEach((b, i) => { const x = C[0] - 6 + i * 6, z = C[2] - 10 - (i % 2) * 2.5; b.visible = true; b.position.set(x, 0.05 + dy(x, z), z); b.rotation.set(0, 0.2 - 0.2 * i, 0); b.userData.remar(f, 0.3); b.userData.mitades.forEach((m) => { m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); });
      actors.push(A(f, [x - 0.5, b.position.y + 0.32, z + 0.1], BALL[i], 51 + i, { mode: "sit", expr: f < 672 ? "stern" : "nervous", look: 0.4 }, { s: 0.8 })); });
    if (f >= 653 && f < 666) fx.push(burst(C[0] + 1, 2.2, C[2] - 1.5, (f - 653) / 13, 2.4, "#ffffff"));
    const a = E.lerp(-0.45, 0.3, E.smooth(E.prog(f, 640, 718)));
    cam = { pos: [C[0] + 1 + Math.sin(a) * 17, 7 - 2 * E.prog(f, 640, 718), C[2] - Math.cos(a) * 17], look: [C[0] + 1, 0.8, C[2]], fov: 46, roll: 0.03 };
    dof = { at: [C[0], 1, C[2] - 1], cInf: 3 }; light = ["atardecer", "noche", E.smooth(E.prog(f, 645, 712))]; shadow = [C[0], 0, C[2], 24];
  } else if (id === 9 || id === 10) {
    // el cuarto: la revista cae sobre la mesa; Melville la lee y años después escribe la novela
    const D = [RX, RY + 0.905, RZ - 1.2];
    const drop = id === 9 ? E.prog(f, 718, 728) : 1;
    W.revista.visible = true; W.revista.position.set(D[0] - 0.1, D[1] + 0.9 * (1 - E.easeIn(drop)) + (drop >= 1 && f < 736 ? 0.02 * Math.exp(-(f - 728) / 3) * Math.abs(Math.sin((f - 728) * 1.5)) : 0), D[2] + 0.15); W.revista.rotation.set(0, 0.08, 0);
    const late = f >= 838;
    W.cera.scale.y = late ? 0.45 : 1; W.llama.position.y = late ? 0.15 : 0.32;
    W.papeles.forEach((p, i) => { p.visible = i < (f < 838 ? 2 : f < 856 ? 6 : Math.round(E.lerp(6, 14, E.prog(f, 856, 876)))); });
    if (id === 9) {
      if (f >= 727 && f < 740) fx.push(puff(D[0] - 0.1, D[1], D[2] + 0.2, (f - 727) / 13, 0.8));
      cam = E.camFromKeys([
        { f: 718, pos: [D[0] - 0.1, D[1] + 1.35, D[2] + 0.95], look: [D[0] - 0.1, D[1], D[2] + 0.12], fov: 42 },
        { f: 774, pos: [D[0] - 0.1, D[1] + 0.95, D[2] + 0.72], look: [D[0] - 0.1, D[1], D[2] + 0.1], fov: 40, ease: "glide" },
      ], f, { kicks: [{ f: 728, amp: 0.7 }] });
      flash = f < 724 ? 0.8 * (1 - (f - 718) / 6) : 0;
      dof = { at: [D[0] - 0.1, D[1], D[2] + 0.12], cInf: 6 };
    } else {
      const P = [RX, RY + 0.46, RZ - 2.0];
      const wr = f >= 856;
      actors.push(A(f, P, late ? MEL_B : MEL, 61, {
        mode: "sit", expr: f < 812 ? "neutral" : f < 838 ? "shock" : wr ? "grin" : "smile", look: f < 838 ? -0.2 : 0.3, facing: 0.1,
        ...(wr ? { prop: "pluma" } : {}), headTilt: wr ? 3 * Math.sin(f / 3) : E.idle(f, 61).head }));
      if (f >= 812 && f < 828) fx.push(burst(P[0] + 0.35, P[1] + 1.75, P[2] + 0.2, (f - 812) / 16, 0.9, "#fff3b0"));
      if (f >= 868 && f < 882) fx.push(burst(D[0] + 0.65, D[1] + 0.3, D[2] + 0.15, (f - 868) / 14, 0.8, "#fff3b0"));
      cam = E.camFromKeys([
        { f: 774, pos: [P[0] + 0.5, P[1] + 1.5, P[2] + 3.6], look: [P[0] + 0.1, P[1] + 1.0, P[2]], fov: 44 },
        { f: 836, pos: [P[0] + 0.4, P[1] + 1.45, P[2] + 3.1], look: [P[0] + 0.1, P[1] + 1.0, P[2]], fov: 44, ease: "lin" },
        { f: 883, pos: [P[0] + 0.7, P[1] + 1.55, P[2] + 3.3], look: [P[0] + 0.3, P[1] + 0.95, P[2]], fov: 44, ease: "glide" },
      ], f, { kicks: [{ f: 839, amp: 0.8 }] });
      flash = (f < 780 ? 0.8 * (1 - (f - 774) / 6) : 0) + (f >= 836 && f < 842 ? 0.9 * (1 - Math.abs(f - 838) / 4) : 0);
      dof = { at: [P[0], P[1] + 1.1, P[2]], cInf: 6 };
    }
    light = "noche"; shadow = [RX, RY, RZ - 1.5, 6];
  }
  return { cam, light, actors, fx, dof, flash, shadow };
}
