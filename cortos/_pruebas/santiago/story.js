// Prueba de escenario: Santiago. Dron desde la cordillera nevada y la torre de vidrio, baja a una plaza con palmeras y
// catedral, y aterriza en Don Pancho (personaje fijo del canal).
import * as E from "/motor/web/engine.js";
import * as K from "/motor/web/kit3d.js";
const { THREE } = E;

export const LOOK = "suave";
export const EXPO = 1.3;
export const TOTAL = 150;
export const CUES = [];
export const MUSIC = { bpm: 104, stop: 5, drone: false };
const W = {};
const M = (c, map, o) => K.mate(c, map, o);

/** palmera chilena: tronco grueso y algo curvo, copa de hojas arqueadas */
function palmera(x, z, h, seed) {
  const gr = new THREE.Group(); gr.position.set(x, 0, z); gr.rotation.y = E.hash(seed, 1) * 6;
  const lean = (E.hash(seed, 2) - 0.5) * 0.12, tron = M("#ffffff", E.PAINT.bark("#8a7a62"));
  const n = 5; for (let i = 0; i < n; i++) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.42 - i * 0.03, 0.48 - i * 0.03, h / n + 0.05, 10), tron); t.position.set(lean * i * h / n, h / n * (i + 0.5), 0); gr.add(t); }
  const top = new THREE.Vector3(lean * n * h / n, h, 0), hoja = M("#ffffff", E.PAINT.leaves("#4f7d35"));
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + E.hash(seed, i) * 0.3, up = i % 2 ? 0.25 : -0.35;
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.45, 3.4, 4, 1), hoja); f.scale.set(0.2, 1, 1.25);
    f.geometry.translate(0, 1.7, 0); f.position.copy(top); f.rotation.set(0, -a, 0); f.rotateZ(-(Math.PI / 2 - up)); gr.add(f);
  }
  const bola = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 8), hoja); bola.position.copy(top); gr.add(bola);
  return E.add(gr);
}

/** catedral neoclásica con dos torres y frontón (genérica, inspirada en las del centro de Santiago) */
function catedral(x, z) {
  const gr = new THREE.Group(); gr.position.set(x, 0, z);
  const muro = "#ece0c4", piedra = M("#ffffff", E.PAINT.plaster ? E.PAINT.plaster(muro) : null), cl = M(muro), osc = M("#3a2c24"), cup = M("#7f9aa3");
  const b = new THREE.Mesh(new THREE.BoxGeometry(34, 18, 16), piedra); b.position.set(0, 9, -8); gr.add(b);
  for (const s of [-1, 1]) {
    const t = new THREE.Mesh(new THREE.BoxGeometry(7, 30, 7), piedra); t.position.set(s * 13.5, 15, 0); gr.add(t);
    const t2 = new THREE.Mesh(new THREE.BoxGeometry(5.4, 6, 5.4), cl); t2.position.set(s * 13.5, 33, 0); gr.add(t2);
    const d = new THREE.Mesh(new THREE.SphereGeometry(2.8, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), cup); d.position.set(s * 13.5, 36, 0); gr.add(d);
    const cr = new THREE.Mesh(new THREE.BoxGeometry(0.25, 2.2, 0.25), osc); cr.position.set(s * 13.5, 39.6, 0); gr.add(cr);
    const cr2 = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.25, 0.25), osc); cr2.position.set(s * 13.5, 40, 0); gr.add(cr2);
    for (let k = 0; k < 2; k++) { const v = new THREE.Mesh(new THREE.BoxGeometry(1.6, 3.2, 0.1), osc); v.position.set(s * 13.5, 20 + k * 7, 3.55); gr.add(v); }
  }
  for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 14, 14), cl); c.position.set(-7.5 + i * 3, 7, 1.2); gr.add(c); }
  const ent = new THREE.Mesh(new THREE.BoxGeometry(22, 1.2, 3), cl); ent.position.set(0, 14.6, 1.2); gr.add(ent);
  const tri = new THREE.Mesh(new THREE.CylinderGeometry(12.5, 12.5, 2.6, 3, 1), cl); tri.rotation.set(Math.PI / 2, 0, Math.PI / 2); tri.scale.set(1, 1, 0.35); tri.position.set(0, 17.2, 1.2); gr.add(tri);
  const pu = new THREE.Mesh(new THREE.BoxGeometry(3.2, 6, 0.2), osc); pu.position.set(0, 3, 0.05); gr.add(pu);
  for (const s of [-1, 1]) { const p2 = new THREE.Mesh(new THREE.BoxGeometry(2, 4.2, 0.2), osc); p2.position.set(s * 6, 2.1, 0.05); gr.add(p2); }
  const esc = new THREE.Mesh(new THREE.BoxGeometry(24, 0.6, 3), M("#cfc6b4")); esc.position.set(0, 0.3, 3); gr.add(esc);
  return E.add(gr);
}

/** torre de vidrio muy alta (rascacielos genérico) */
function torre(x, z, h) {
  const tex = E.ctex("vidrio", 128, 256, (g, w, h2) => { const gr = g.createLinearGradient(0, 0, w, h2); gr.addColorStop(0, "#9fc3dc"); gr.addColorStop(1, "#4d7896"); g.fillStyle = gr; g.fillRect(0, 0, w, h2); g.fillStyle = "rgba(20,40,60,0.55)"; for (let y = 0; y < h2; y += 8) g.fillRect(0, y, w, 1.5); for (let x0 = 0; x0 < w; x0 += 16) g.fillRect(x0, 0, 1.5, h2); });
  const m = M("#ffffff", tex, { roughness: 0.18, metalness: 0.35 });
  const gr = new THREE.Group(); gr.position.set(x, 0, z);
  const geo = new THREE.CylinderGeometry(15, 21, h, 4, 1); geo.rotateY(Math.PI / 4);
  const t = new THREE.Mesh(geo, m); t.position.y = h / 2; gr.add(t);
  const cor = new THREE.Mesh(new THREE.CylinderGeometry(12, 15, 22, 4, 1, true), M("#d8dde2")); cor.rotation.y = Math.PI / 4; cor.position.y = h + 9; gr.add(cor);
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.8, 18, 6), M("#d8dde2")); ant.position.y = h + 28; gr.add(ant);
  return E.add(gr);
}

/** ruido de valor 2D suave (fbm) */
const vn = (x, z) => { const xi = Math.floor(x), zi = Math.floor(z), fx = x - xi, fz = z - zi, sx = fx * fx * (3 - 2 * fx), sz = fz * fz * (3 - 2 * fz);
  const h = (a, b) => E.hash(a * 57 + b * 131, 17); return E.lerp(E.lerp(h(xi, zi), h(xi + 1, zi), sx), E.lerp(h(xi, zi + 1), h(xi + 1, zi + 1), sx), sz); };
const fbm = (x, z) => { let a = 0, k = 1, w = 0.5; for (let i = 0; i < 5; i++) { a += w * vn(x * k, z * k); w *= 0.5; k *= 2.03; } return a; };
/** cordillera de los Andes: malla low-poly con cumbres nevadas (color por altura) y precordillera café */
function cordillera() {
  const g = new THREE.PlaneGeometry(9000, 2200, 300, 80); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, cols = [], c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i) - 2700, t = E.clamp01((-z - 1700) / 1300);
    const ridge = Math.pow(fbm(x / 520, z / 520), 1.6) * 1.9, peaks = 1 - Math.abs(2 * vn(x / 230 + 7, z / 230) - 1);
    const y = (40 + 520 * E.smooth(t * 1.4) * (0.3 + ridge * 0.9 + 0.45 * peaks * t)) * E.smooth((-z - 1600) / 250);
    p.setY(i, y); p.setZ(i, z);
    const snow = 330 + 90 * vn(x / 70, z / 70);
    if (y > snow) c.set("#f4f6fa"); else if (y > snow - 40) c.set("#c9cbd6"); else if (y > 140) c.set(E.hash(i, 3) < 0.5 ? "#7a6f80" : "#6c6476"); else c.set(E.hash(i, 4) < 0.5 ? "#9a8a6c" : "#8c7d60");
    cols.push(c.r, c.g, c.b);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g.toNonIndexed(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true }));
  m.geometry.computeVertexNormals(); m.castShadow = false; m.receiveShadow = false; E.root.add(m);
}

export function build() {
  // suelo de ciudad y plaza
  E.tbox(4000, 0.2, 4000, M("#ffffff", E.PAINT.dirt("#a8a092")), 0, -0.16, -1200, 0, 40);
  const baldosa = E.ctex("baldosaStgo", 256, 256, (g, w, h) => { g.fillStyle = "#d9cfbd"; g.fillRect(0, 0, w, h); const R = E.rng(4); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = ["#d4c9b5", "#ddd3c2", "#cfc3ad"][Math.floor(R() * 3)]; g.fillRect(x * 64 + 2, y * 64 + 2, 60, 60); } g.strokeStyle = "#b8ab95"; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } });
  E.tbox(48, 0.06, 48, M("#ffffff", baldosa), 0, -0.03, -12, 0, 2.4);
  for (const [x, z, w, d] of [[-12, -4, 14, 10], [12, -4, 14, 10], [-12, -22, 14, 10], [12, -22, 14, 10]]) E.tbox(w, 0.25, d, M("#ffffff", E.PAINT.grass("#5f8a3c")), x, 0, z, 0, 3);
  for (const [x, z] of [[-14, -2], [-9, -6], [14, -2], [9, -24], [-14, -24], [12, -20]]) E.tree(x, z, 1.1, "redondo", Math.round(x * 3 - z), 0.25);
  const farol = M("#1e2226"), glob = K.mate("#fff6dc"); for (const [x, z] of [[-24, 0], [-24, -24], [24, 0], [24, -24], [-11, 2.6], [11, 2.6], [-11, -27], [11, -27]]) { const pf = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 4, 8), farol); pf.position.set(x, 2, z); E.add(pf); for (const s2 of [-1, 1]) { const gl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), glob); gl.position.set(x + s2 * 0.4, 4.05, z); E.add(gl); const br = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.05, 0.05), farol); br.position.set(x, 3.8, z); E.add(br); } }
  // pileta al centro
  const pil = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.6, 0.8, 32), M("#cfc6b4")); pil.position.set(0, 0.4, -13); E.add(pil);
  W.agua = E.water(6.2, 6.2, 0, 0.78, -13, "#5aa7c9");
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.6, 2.6, 16), M("#cfc6b4")); col.position.set(0, 1.3, -13); E.add(col);
  for (const [x, z] of [[-18, 4], [-6, 4], [6, 4], [18, 4], [-20, -13], [20, -13], [-18, -30], [-6, -30], [6, -30], [18, -30], [-4, -8], [4, -18], [-23, 8], [23, 8]]) palmera(x, z, 9 + E.hash(x, z) * 4, Math.round(x * 7 + z));
  for (let i = 0; i < 4; i++) K.mobiliario(-15 + i * 10, 1.2 + (i % 2) * 0.2, 0, 60 + i);
  catedral(0, -40);
  W.kiosco = K.kiosco(-8.5, 0.5, 0.4, "#c0392b", "MOTE CON HUESILLO");
  W.flag = K.bandera(-21, 0, -34, 9, 2.4);
  // calles con micros rojas y colectivos alrededor
  K.calle(28, -12, 400, 10, 3);
  W.micros = K.autos(4, "micro"); W.coles = K.autos(4, "colectivo"); W.autos = K.autos(8, "auto");
  // edificios del centro (portales a los lados, bloques más altos atrás)
  const EC = ["#d8cbb0", "#b9b2a7", "#c9b79c", "#e3d6bd", "#a8b3bd", "#cdb89a", "#f0e4cc"];
  for (let i = 0; i < 8; i++) K.edificio(-34, 20 - i * 11, 12, 10.5, 12 + (i % 3) * 3, EC[i % 7]);
  for (let i = 0; i < 10; i++) K.edificio(40, 20 - i * 11, 12, 10.5, 15 + Math.floor(E.hash(i, 3) * 4) * 6, EC[(i + 3) % 7]);
  for (let gx = -6; gx <= 6; gx++) for (let gz = 0; gz < 6; gz++) {
    const x = gx * 26 + E.hash(gx, gz) * 6, z = -80 - gz * 30, h = 18 + Math.floor(E.hash(gx + 9, gz) * 8) * 9;
    if (Math.abs(x) < 26 && gz === 0) continue;
    K.edificio(x, z, 16 + E.hash(gz, gx) * 8, 16, h, EC[(gx + gz + 14) % 7]);
  }
  torre(95, -320, 260);
  for (let i = 0; i < 5; i++) torre(160 + i * 45, -420 - (i % 2) * 60, 70 + i * 18);
  // cerro con estatua blanca en la cima
  E.hill(-230, -520, 130, 95, M("#ffffff", E.PAINT.grass("#6f8f45")));
  for (let i = 0; i < 30; i++) E.tree(-230 + (E.hash(i, 1) - 0.5) * 180, -520 + (E.hash(i, 2) - 0.5) * 160, 3, "redondo", i, 30 + E.hash(i, 3) * 30);
  const est = new THREE.Group(); est.position.set(-230, 94, -520);
  const pe = new THREE.Mesh(new THREE.CylinderGeometry(3, 4, 8, 10), M("#e9e6df")); pe.position.y = 4; est.add(pe);
  const fi = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.6, 12, 10), M("#ffffff")); fi.position.y = 14; est.add(fi);
  const ca = new THREE.Mesh(new THREE.SphereGeometry(1.5, 10, 8), M("#ffffff")); ca.position.y = 21; est.add(ca); E.add(est);
  // cordillera de los Andes nevada al fondo
  cordillera();
  for (let i = 0; i < 7; i++) E.cloud(-600 + i * 200, 900 + E.hash(i, 2) * 120, -1700 + E.hash(i, 3) * 200, 200, i).traverse((o) => { o.castShadow = false; });
  // gente
  W.gente = [
    { jacket: "#3f6fb5", pattern: "puntos", patCol: "#f2f0ea", hat: "hair", hair: "#5a3b2a" },
    { jacket: "#f2c84b", hat: "cap", cap: "#c0392b" },
    { jacket: "#8c3b4a", pattern: "rayasH", patCol: "#6e2b38", hat: "hair", hair: "#1e1a18", hairStyle: "chasquilla" },
    { jacket: "#5d7a3a", pattern: "cuadros", patCol: "#2f4a1e", hat: "hair", hair: "#7a5230", hairStyle: "lado" },
    { jacket: "#e8e3d6", pattern: "rayas", patCol: "#3f6fb5", hat: "tophat" },
    { jacket: "#c96a2a", hat: "hair", hair: "#2a1d16", build: "kid" },
  ];
}

export function frame(f) {
  const lane = (off, dir, v) => (dir > 0 ? -200 + ((off + f * v) % 400) : 200 - ((off + f * v) % 400)) - 12;
  for (let i = 0; i < 4; i++) W.micros.set(i, i % 2 ? 30.3 : 25.7, 0, lane(i * 100, i % 2 ? -1 : 1, 0.35), i % 2 ? Math.PI : 0, i % 2 ? "#d8303a" : "#f2f2f0");
  for (let i = 0; i < 4; i++) W.coles.set(i, i % 2 ? 30.5 : 25.5, 0, lane(50 + i * 100, i % 2 ? -1 : 1, 0.45), i % 2 ? Math.PI : 0, "#16161a");
  const PC = ["#c9c9cf", "#1f3f6f", "#8a1c22", "#f2f2f0", "#2c2c30", "#5a6b3c", "#b8b0a0", "#3a6f9a"];
  for (let i = 0; i < 8; i++) W.autos.set(i, i % 2 ? 30.4 : 25.6, 0, lane(25 + i * 50, i % 2 ? -1 : 1, 0.5), i % 2 ? Math.PI : 0, PC[i]);
  W.agua.userData.flow?.(f, 0.002, 0.004); W.flag.userData.flap(f);
  // cámara: desde lo alto con la cordillera, baja sobre la plaza y aterriza en Don Pancho
  const keys = [
    { f: 0, pos: [70, 110, 160], look: [-40, 90, -1300], fov: 42 },
    { f: 55, pos: [30, 38, 60], look: [0, 10, -40], fov: 40, ease: "lin" },
    { f: 100, pos: [6, 4.5, 16], look: [0, 2.2, 0], fov: 36, ease: "out" },
    { f: 150, pos: [1.4, 1.45, 6.4], look: [0.2, 1.3, 2.0], fov: 32 },
  ];
  const cam = E.camFromKeys(keys, f, { creep: 0.01 });
  const camR = [-(cam.look[2] - cam.pos[2]), cam.look[0] - cam.pos[0]];
  const happy = f > 112, id = E.idle(f, 4);
  const actors = [{ x: 0, y: 0, z: 2, outfit: E.DON_PANCHO, seed: 4, s: 0.88, bob: id.bob + (f > 130 ? 0.01 * Math.abs(Math.sin(f / 2.3)) : 0),
    opts: { mode: "stand", expr: happy ? (f > 130 ? "laugh" : "grin") : "smile", look: f < 100 ? -0.6 : 0, facing: f < 104 ? -0.5 : 0,
      blink: E.blinkAt(f, 4), tilt: id.tilt, headTilt: id.head + (f > 130 ? 4 * Math.sin(f / 2.3) : 0), ...(happy ? { wave: 0.5 + 0.5 * Math.sin(f / 2.6) } : {}) } }];
  // vendedor del kiosco y gente paseando por la plaza
  actors.push({ x: -8.2, y: 0, z: 1.6, outfit: { jacket: "#f3ead6", pattern: "cuadros", patCol: "#c0453a", hat: "hair", hair: "#2a1d16", hairStyle: "chasquilla", moustache: "#2a1d16", build: "stout" }, seed: 7, s: 0.85,
    opts: { mode: "stand", expr: "smile", facing: 1, blink: E.blinkAt(f, 7), tilt: E.idle(f, 7).tilt } });
  W.gente.forEach((o, i) => {
    const sp = 1.0 + i * 0.1, dir = i % 2 ? -1 : 1, x = [-16, -2.8, 15, 3.2, -10, 9][i], z0 = [-6, -10, -20, -2, -26, -14][i];
    const dist = (f / 30) * sp, z = z0 + dir * dist, mirror = dir * camR[1] < 0;
    actors.push({ x, y: 0, z, outfit: { ...o, boots: "#222" }, seed: 20 + i, s: o.build === "kid" ? 0.72 : 0.84, side: true, mirror,
      opts: { mode: "march", stride: 0.6, stomp: 0.55, phase: (dist / 0.85) % 1, expr: "neutral", blink: E.blinkAt(f, 20 + i) } });
  });
  // dos conversando cerca de la pileta
  for (const [x, z, fc, s, o] of [[-3.6, -9.5, 1, 31, { jacket: "#2f9a8a", pattern: "rayas", patCol: "#24806f", hat: "hair", hair: "#5a3a22" }], [-2.2, -9.8, -1, 32, { jacket: "#b33a6a", pattern: "puntos", patCol: "#f2d6e2", hat: "bonnet" }]])
    actors.push({ x, y: 0, z, outfit: o, seed: s, s: 0.84, opts: { mode: "stand", facing: fc, expr: Math.floor(f / 20 + s) % 3 ? "smile" : "laugh", blink: E.blinkAt(f, s), tilt: E.idle(f, s).tilt, headTilt: E.idle(f, s).head } });
  const close = E.smooth((f - 100) / 30);
  return {
    cam, actors, light: { ...E.LIGHTS.day, sunAz: 320, sunEl: 42, sunI: 2.9, hemiI: 1.2, sat: 1.15, hor: "#dfe4e8", fog: [900, 7000] },
    shadow: f < 80 ? [0, 0, -20, 80] : [0, 0, -2, 22], dof: { at: [0, 1.4, 2], cInf: 10 * close },
  };
}
