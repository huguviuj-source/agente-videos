// El Riñihuazo (1960): Chile frenó una inundación gigante... con palas.
// 11 planos sincronizados con la voz (words.json, voz de Rodrigo en ElevenLabs). Cuadros a 30 fps.
import * as E from "/motor/web/engine.js";
import { fxPuff, fxBurst, fxCreak, fxRing } from "/motor/web/toonbase.js";
const { THREE } = E;

// ---------------------------------------------------------------- voz de Rodrigo (ElevenLabs)
// La animación se armó sobre la voz anterior (words_edge.json, 42.7 s). Para la voz nueva
// (words.json, 38.45 s) cada cuadro nuevo lee el cuadro "viejo" equivalente con un mapa de tiempo
// monótono y suave (PCHIP) anclado en el inicio de cada frase y en las palabras clave
// (palas, terremoto, derrumbes, reventaba, hundieron, palas, pala). Pares [s nuevo, s viejo].
const WARP = [[0, 0], [1.654, 1.583], [3.831, 3.305], [4.018, 3.493], [4.864, 4.729], [5.779, 5.967], [6.635, 6.816], [9.213, 9.434], [10.711, 10.884], [11.132, 11.274], [14.033, 13.998], [15.729, 15.967], [16.669, 16.675], [17.487, 18.29], [17.952, 18.856], [18.699, 19.611], [21.018, 22.241], [22.623, 23.467], [22.821, 23.667], [24.04, 25.33], [26.694, 27.712], [27.34, 28.95], [29.054, 30.837], [29.758, 31.71], [31.203, 33.172], [31.798, 34.245], [33.57, 36.58], [34.751, 38.349], [35.998, 39.752], [37.586, 40.967], [38.013, 41.592], [38.513, 42.092]];
const pchip = (P) => {
  const n = P.length, h = [], d = [], m = new Array(n).fill(0);
  for (let k = 0; k < n - 1; k++) { h[k] = P[k + 1][0] - P[k][0]; d[k] = (P[k + 1][1] - P[k][1]) / h[k]; }
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let k = 1; k < n - 1; k++) {
    if (d[k - 1] * d[k] <= 0) continue;
    const w1 = 2 * h[k] + h[k - 1], w2 = h[k] + 2 * h[k - 1];
    m[k] = (w1 + w2) / (w1 / d[k - 1] + w2 / d[k]);
  }
  return (x) => {
    if (x <= P[0][0]) return P[0][1] + (x - P[0][0]) * m[0];
    if (x >= P[n - 1][0]) return P[n - 1][1] + (x - P[n - 1][0]) * m[n - 1];
    let k = 0; while (x > P[k + 1][0]) k++;
    const t = (x - P[k][0]) / h[k], t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * P[k][1] + (t3 - 2 * t2 + t) * h[k] * m[k] + (-2 * t3 + 3 * t2) * P[k + 1][1] + (t3 - t2) * h[k] * m[k + 1];
  };
};
const nuevoAViejo = pchip(WARP);
const viejoANuevo = (y) => { let a = -1, b = 60; for (let i = 0; i < 60; i++) { const c = (a + b) / 2; if (nuevoAViejo(c) < y) a = c; else b = c; } return (a + b) / 2; };

const TOTAL_VIEJO = 1281;
export const TOTAL = 1154; // 38.45 s de voz
const LX = 2000; // zona del lago (la ciudad está en el origen)

// ---------------------------------------------------------------- planos
const SH = [
  { id: 1, a: 0, b: 138 }, { id: 2, a: 138, b: 280 }, { id: 3, a: 280, b: 417 }, { id: 4, a: 417, b: 546 },
  { id: 5, a: 546, b: 664 }, { id: 6, a: 664, b: 757 }, { id: 7, a: 757, b: 865 }, { id: 8, a: 865, b: 992 },
  { id: 9, a: 992, b: 1094 }, { id: 10, a: 1094, b: 1147 }, { id: 11, a: 1147, b: 1281 },
];
const shotAt = (f) => SH.find((s) => f >= s.a && f < s.b) || SH[SH.length - 1];

// ---------------------------------------------------------------- sonido (segundos)
const s = (f) => +(f / 30).toFixed(3);
const CUES_VIEJOS = [
  { t: s(2), k: "whoosh" }, { t: s(103), k: "thunk" }, { t: s(138), k: "whoosh" },
  { t: s(200), k: "rumble", d: 2.6 }, { t: s(224), k: "crash" }, { t: s(244), k: "crash", g: 0.7 },
  { t: s(285), k: "whoosh" }, { t: s(332), k: "rumble", d: 2.2 }, { t: s(370), k: "crash" },
  { t: s(441), k: "bubble" }, { t: s(484), k: "bubble" }, { t: s(511), k: "bubble" }, { t: s(480), k: "ting" },
  { t: s(556), k: "creak" }, { t: s(564), k: "crash" }, { t: s(575), k: "wave", d: 2.4 },
  { t: s(664), k: "engine", d: 1.6 }, { t: s(708), k: "squelch" }, { t: s(725), k: "bubble" },
  { t: s(757), k: "whoosh" }, { t: s(829), k: "scrape" }, { t: s(833), k: "ting" },
  { t: s(865), k: "rain", d: 4.2 }, { t: s(880), k: "scrape", g: 0.6 }, { t: s(902), k: "scrape", g: 0.6 }, { t: s(924), k: "scrape", g: 0.6 }, { t: s(946), k: "scrape", g: 0.6 }, { t: s(968), k: "scrape", g: 0.6 },
  { t: s(995), k: "flow", d: 3.3 }, { t: s(1094), k: "ting" }, { t: s(1112), k: "whoosh" },
  { t: s(1147), k: "sting" }, { t: s(1246), k: "thunk" },
];
export const CUES = CUES_VIEJOS.map((c) => {
  const t = viejoANuevo(c.t), o = { ...c, t: +t.toFixed(3) };
  if (c.d) o.d = +(viejoANuevo(c.t + c.d) - t).toFixed(3);
  return o;
});
export const MUSIC = { bpm: 104, stop: +viejoANuevo(s(1147)).toFixed(3), drone: true };

// ---------------------------------------------------------------- vestuario
const HOOK = { jacket: "#c8553a", pants: "#3b4a66", boots: "#3a2a20", hat: "helmet", cap: "#f2c230", poncho: "#2f7f8f" };
const WORKERS = [
  HOOK,
  { jacket: "#d0a040", pants: "#40485a", boots: "#2a2420", hat: "helmet", cap: "#eeeeee", poncho: "#d9b32c" },
  { jacket: "#6a4a3a", pants: "#3d3a36", boots: "#2a1a10", hat: "chupalla", cap: "#3a2a22", poncho: "#8a4a3a", ponchoStripe: "#e8d8b0", moustache: "#3a2618" },
  { jacket: "#5d6b3c", pants: "#4c5536", boots: "#2a2420", hat: "cap", cap: "#4f5c35" },
  { jacket: "#b8452c", pants: "#3b3f52", boots: "#3a2a20", hat: "helmet", cap: "#f07a2a", poncho: "#4f6d8f" },
  { jacket: "#5d6b3c", pants: "#4c5536", boots: "#2a2420", hat: "cap", cap: "#4f5c35", moustache: "#3a2618" },
  { jacket: "#7a5a3a", pants: "#3b3f52", boots: "#2a1a10", hat: "chupalla", cap: "#5a2a22", poncho: "#3f5f3f", ponchoStripe: "#d8c890" },
];
const SKINS = ["#ffe2c2", "#f5c9a0", "#ecd0b6", "#c99067"];
const W_ = (i) => ({ ...WORKERS[i % WORKERS.length], skin: SKINS[(i * 3 + 1) % 4] });
const TOWN = [
  { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#5a3b2a" },
  { jacket: "#e07a5f", pants: "#3b3f52", boots: "#3a2a20", hat: "hair", hair: "#2a1d16", dress: "#d9a441" },
  { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", build: "kid" },
  { jacket: "#3f7f5f", pants: "#33363f", boots: "#2a1a10", hat: "hair", hair: "#1e1a18", moustache: "#1e1a18", build: "stout" },
  { jacket: "#c25a7a", pants: "#3b3f52", boots: "#3a2a20", hat: "hair", hair: "#7a4a2a", dress: "#5a8fc2" },
];
const DRIVER = { jacket: "#5a6b7a", pants: "#3b3f52", boots: "#2a2420", hat: "helmet", cap: "#f2c230" };

// ---------------------------------------------------------------- mundo
const crestY = (x, z) => -0.5 + 10.5 * Math.sqrt(Math.max(0, 1 - (x / 26) ** 2 - (z / 13) ** 2));
const W = {};
const stripGeo = (x0, x1, z0, z1, n, yfun) => {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= n; i++) {
    const z = z0 + ((z1 - z0) * i) / n;
    pos.push(x0, yfun(x0, z), z, x1, yfun(x1, z), z); uv.push(0, z / 2, 1, z / 2);
    if (i < n) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
};
const poleTex = () => E.ctex("poste", 128, 1024, (g, w, h) => {
  g.fillStyle = "#b07a46"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 18; i++) { g.fillStyle = "#8a5a30"; g.fillRect(Math.random() * w, Math.random() * h, 3, 30); }
  g.font = "bold 44px DejaVu Sans, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  for (let m = 1; m <= 13; m++) { // 1 m = 1024/14 px; texto legible, no espejado
    const y = h - (m * h) / 14; g.fillStyle = "#f4efe2"; g.fillRect(0, y - 4, w, 8);
    g.fillStyle = "#3a2414"; g.fillText(String(m), w / 2, y - 34);
  }
}, false);
const signTex = () => E.ctex("letrero", 512, 192, (g, w, h) => {
  g.fillStyle = "#f2ead6"; g.fillRect(0, 0, w, h); g.strokeStyle = "#5a3a22"; g.lineWidth = 16; g.strokeRect(8, 8, w - 16, h - 16);
  g.fillStyle = "#3a2414"; g.font = "bold 84px DejaVu Sans, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("VALDIVIA", w / 2, h / 2 + 4);
}, false);

export function build() {
  const grass = E.toon("#ffffff", E.PAINT.grass("#6aa84a")), grassDk = E.toon("#ffffff", E.PAINT.grass("#5a9a44"));
  const rock = E.toon("#ffffff", E.PAINT.rock("#7f7a74")), dirt = E.toon("#ffffff", E.PAINT.dirt("#8f6a45")), mud = E.toon("#ffffff", E.PAINT.mud("#6b4d33"));

  // ===== CIUDAD (Valdivia) en el origen
  E.terrain(700, 90, (x, z) => -2.2 * E.smooth(1 - Math.abs(z + 34) / 13) + 0.35 * E.noise1(x / 13, 1) * E.noise1(z / 17, 2) + Math.max(0, -z - 120) * 0.08, grass, 6, 0, -150);
  E.water(500, 22, 0, -0.9, -34, "#3f86b0").userData.town = true;
  W.houses = [];
  const walls = ["#f1e4c8", "#e9d2a6", "#f4c9a0", "#d8e2e6", "#f2d0d8", "#e8e0a0"], roofs = ["#b4533a", "#7d4a3a", "#5f6f7f", "#9a3a30"];
  let k = 0;
  for (const z of [-14, -1, 12]) for (let x = -30; x <= 30; x += 9) {
    if (Math.abs(x) < 4.5) continue;
    const w = 5 + E.hash(k, 1) * 2.5, d = 4.5 + E.hash(k, 2) * 2, h = 3 + E.hash(k, 3) * 2.2;
    W.houses.push(E.house(x + E.hash(k, 4) * 2, z, w, d, h, walls[k % walls.length], roofs[(k * 3) % roofs.length], (E.hash(k, 5) - 0.5) * 0.3, 0, k));
    k++;
  }
  // iglesia
  const ch = new THREE.Group(); ch.position.set(0.5, 0, -23);
  const tw = new THREE.Mesh(E.tboxGeo(3.2, 11, 3.2, 2), E.toon("#ffffff", E.PAINT.plaster("#f2ead6"))); tw.position.y = 5.5; ch.add(tw);
  const sp = new THREE.Mesh(new THREE.ConeGeometry(2.6, 5, 4), E.toon("#ffffff", E.PAINT.shingles("#5f6f7f"))); sp.position.y = 13.5; sp.rotation.y = Math.PI / 4; ch.add(sp);
  E.add(ch); W.church = ch;
  for (let i = 0; i < 26; i++) E.tree(-60 + E.hash(i, 7) * 120, -60 - E.hash(i, 8) * 60, 1.3, i % 3 ? "pino" : "redondo", i);
  for (let i = 0; i < 12; i++) { const x = -40 + i * 7; if (Math.abs(x) > 6) E.tree(x, 26 + E.hash(i, 9) * 6, 1.1, "redondo", 40 + i); }
  E.mountain(-170, -420, 120, 140, rock, 0, 3); E.mountain(60, -470, 150, 170, rock, 0, 4); E.mountain(260, -430, 120, 120, rock, 0, 5);
  E.cloud(-60, 120, -520, 180, 1); E.cloud(120, 140, -560, 200, 2); E.cloud(20, 160, -620, 220, 3);
  W.roofFall = W.houses[15];

  // ===== LAGO RIÑIHUE y el tapón (x = LX)
  const lakeH = (x, z) => {
    const lx = x - LX, kk = E.smooth((-16 - z) / 70), width = 13 + 120 * kk;
    const wall = Math.max(0, Math.abs(lx) - width);
    let h = Math.min(42, Math.pow(wall, 1.2) * 0.9) - 9 * kk;
    h += Math.min(1, wall / 6) * 2.2 * E.noise1(lx / 9, 3) * E.noise1(z / 11, 5);
    return h;
  };
  E.terrain(800, 160, lakeH, grassDk, 6, LX, -200);
  W.river = E.water(9, 420, LX, 0.15, 190, "#3f8fb8");
  W.lake = E.water(300, 500, LX, 0, -248, "#3a86b4");
  // tapón (derrumbe)
  W.dam = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), dirt); E.add(W.dam, E.root, { cast: false });
  W.rocks = [];
  for (let i = 0; i < 8; i++) W.rocks.push(E.tbox(1.4 + E.hash(i) * 1.6, 1.2 + E.hash(i, 2), 1.4 + E.hash(i, 3), rock, 0, 0, 0, 0, 2));
  // canal sobre la cresta: lecho de barro, bordos de tierra y agua que avanza
  const bed = new THREE.Mesh(stripGeo(-1.1, 1.1, -13, 13, 52, (x, z) => crestY(x, z) + 0.04), mud); bed.position.x = LX; bed.receiveShadow = true; E.root.add(bed); W.bed = bed;
  W.ridges = [];
  for (const side of [-1, 1]) for (let i = 0; i < 24; i++) {
    const z = -11.5 + i, y = crestY(side * 1.7, z), dy = crestY(side * 1.7, z + 0.5) - crestY(side * 1.7, z - 0.5);
    const b = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), dirt); b.scale.set(0.75, 1, 0.8); b.position.set(LX + side * 1.75, y, z); b.rotation.x = -Math.atan(dy); b.userData.y0 = y; E.add(b, E.root, { cast: false }); W.ridges.push(b);
  }
  W.flow = new THREE.Mesh(stripGeo(-0.95, 0.95, -13.5, 13, 52, (x, z) => crestY(x, z) + 0.12), new THREE.MeshToonMaterial({ color: "#ffffff", map: E.PAINT.water("#4a9ac4") }));
  W.flow.position.x = LX; W.flow.userData.nd = "water"; E.root.add(W.flow);
  // poste de medición
  const pole = new THREE.Mesh(new THREE.BoxGeometry(0.5, 14, 0.5), [E.toon("#b07a46"), E.toon("#b07a46"), E.toon("#b07a46"), E.toon("#b07a46"), E.toon("#ffffff", poleTex()), E.toon("#b07a46")]);
  pole.position.set(LX + 7, 6, -12); E.add(pole); W.pole = pole;
  // ola imaginada
  const wave = new THREE.Group();
  const prof = new THREE.Shape(); // perfil de ola en (z, y), avanza hacia +z
  prof.moveTo(-14, 0); prof.bezierCurveTo(-8, 1, -3, 5, 0, 9); prof.bezierCurveTo(2, 10.5, 5.5, 10, 6.5, 7.5); prof.bezierCurveTo(5, 8.2, 3.2, 7.4, 3, 5.5); prof.bezierCurveTo(2.8, 3.5, 2, 1.2, 1.5, 0); prof.lineTo(-14, 0);
  const crest = new THREE.Shape(); crest.moveTo(-1.2, 8.2); crest.bezierCurveTo(0.5, 10.6, 5.2, 10.6, 6.8, 7.4); crest.bezierCurveTo(5.4, 8.6, 3.8, 8.6, 3.0, 7.6); crest.bezierCurveTo(1.8, 8.8, 0.2, 9.0, -1.2, 8.2);
  const ext = (sh, mat, d) => { const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false, curveSegments: 16 }); g.translate(0, 0, -d / 2); g.rotateY(-Math.PI / 2); const m = new THREE.Mesh(g, mat); return m; };
  wave.add(ext(prof, E.toon("#ffffff", E.PAINT.water("#4a9ad0")), 26));
  wave.add(ext(crest, E.toon("#f4f8fb"), 26.3));
  E.add(wave); W.wave = wave;
  // casas río abajo + letrero VALDIVIA
  for (let i = 0; i < 6; i++) E.house(LX + (i % 2 ? 9 : -10) + E.hash(i, 3) * 3, 128 + i * 7, 5, 4.5, 3.2, walls[i % 6], roofs[i % 4], (i % 2 ? -0.3 : 0.3), 0, 60 + i);
  const sign = new THREE.Group(); sign.position.set(LX + 4.5, 0, 138);
  for (const px of [-1.3, 1.3]) { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.2, 6), E.toon("#6b4a30")); post.position.set(px, 1.1, 0); sign.add(post); }
  const board = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.2, 0.12), [E.toon("#e8dcc0"), E.toon("#e8dcc0"), E.toon("#e8dcc0"), E.toon("#e8dcc0"), E.toon("#ffffff", signTex()), E.toon("#e8dcc0")]);
  board.position.y = 2.0; sign.add(board); sign.rotation.y = -0.15; E.add(sign);
  // barro y bulldozers
  const mudField = new THREE.Mesh(new THREE.CircleGeometry(16, 40), mud); mudField.rotation.x = -Math.PI / 2; mudField.position.set(LX - 7, 0.06, 46); mudField.receiveShadow = true; E.root.add(mudField);
  const dozer = () => {
    const g = new THREE.Group(), yel = E.toon("#f2b81c"), dk = E.toon("#34343a"), gl = E.toon("#9fc4d8");
    for (const sx of [-1.35, 1.35]) { const t = new THREE.Mesh(E.tboxGeo(0.9, 1.0, 4.2, 1), dk); t.position.set(sx, 0.5, 0); g.add(t); }
    const body = new THREE.Mesh(E.tboxGeo(2.4, 1.3, 3.0, 2), yel); body.position.set(0, 1.55, 0.2); g.add(body);
    for (const [px, pz] of [[-1, 0.6], [1, 0.6], [-1, 1.9], [1, 1.9]]) { const p = new THREE.Mesh(E.tboxGeo(0.12, 1.5, 0.12, 2), dk); p.position.set(px, 2.95, pz); g.add(p); }
    const roof = new THREE.Mesh(E.tboxGeo(2.3, 0.15, 1.6, 2), yel); roof.position.set(0, 3.75, 1.25); g.add(roof);
    const blade = new THREE.Mesh(E.tboxGeo(3.8, 1.4, 0.3, 2), yel); blade.position.set(0, 0.8, -2.6); g.add(blade);
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.2, 8), dk); pipe.position.set(0.8, 2.7, -0.6); g.add(pipe);
    return E.add(g);
  };
  W.dozer = dozer(); W.dozer2 = dozer(); W.dozer2.position.set(LX - 2, -1.2, 62); W.dozer2.rotation.set(0.2, 0.7, -0.15);
  // bosque, montañas (volcán Mocho-Choshuenco) y nubes
  for (let i = 0; i < 70; i++) {
    const side = i % 2 ? 1 : -1, z = -120 + E.hash(i, 1) * 260, lx = side * (17 + E.hash(i, 2) * 40);
    if (z < -20 && Math.abs(lx) < 13 + 120 * E.smooth((-16 - z) / 70) + 4) continue;
    E.tree(LX + lx, z, 1.5, i % 4 ? "pino" : "redondo", 100 + i, lakeH(LX + lx, z) - 0.2);
  }
  E.mountain(LX + 70, -620, 170, 240, rock, 0.34, 7); E.mountain(LX - 240, -560, 150, 170, rock, 0.3, 8); E.mountain(LX + 300, -520, 140, 150, rock, 0.28, 9);
  E.cloud(LX - 80, 150, -640, 220, 1); E.cloud(LX + 140, 170, -700, 260, 2); E.cloud(LX + 30, 200, -760, 240, 3);
  // lluvia
  const N = 2200, rp = new Float32Array(N * 6);
  W.rain = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(rp, 3)), new THREE.LineBasicMaterial({ color: "#d6e2ee", transparent: true, opacity: 0.55, fog: false }));
  W.rain.frustumCulled = false; E.root.add(W.rain);
}

// ---------------------------------------------------------------- estado del mundo por cuadro
const lakeLevel = (f, id) => {
  if (id === 3) return E.lerp(-0.6, 0.6, E.prog(f, 372, 417));
  if (id === 4) { let l = 1.2; for (const [a, d] of [[441, 1.1], [484, 1.3], [511, 1.4]]) l += d * E.spring((f - a) / 16); return l; }
  if (id === 5) return 8.6;
  if (id === 9) return E.lerp(9.0, 8.3, E.prog(f, 1010, 1094));
  if (id === 11) return 8.3;
  return 9.0;
};
function world(f, id) {
  const L = lakeLevel(f, id); W.lake.position.y = L; W.lake.userData.flow(f, 0.0006, 0.001); W.river.userData.flow(f, 0, -0.012);
  // tapón: se desliza desde el cerro derecho en el plano 3
  const u = id === 3 ? E.easeIn(E.prog(f, 330, 372)) : id < 3 && id !== 1 ? 0 : 1;
  W.dam.position.set(LX + E.lerp(34, 0, u), E.lerp(10, -0.5, u), E.lerp(-4, 0, u));
  W.dam.scale.set(E.lerp(9, 26, u), E.lerp(6, 10.5, u), E.lerp(8, 13, u)); W.dam.rotation.z = E.lerp(-0.5, 0, u);
  W.dam.visible = u > 0.001;
  W.rocks.forEach((r, i) => {
    const v = id === 3 ? E.easeIn(E.prog(f, 334 + i * 2, 372 + i * 3)) : 1;
    r.visible = id >= 3 && !(id === 3 && v <= 0);
    r.position.set(LX + E.lerp(28 - i, -9 + i * 2.6, v), E.lerp(12 + i, 0.5 + (i % 3) * 0.4, v) + (id === 3 ? Math.sin(v * Math.PI) * 2 : 0), E.lerp(-2, 9 + (i % 2) * 2, v));
    r.rotation.set(v * 4 + i, v * 2, v * 3);
  });
  // canal: crece durante los planos 8-9, agua avanza en el 9
  const dig = id < 8 ? (id === 7 ? 0.15 : 0) : id === 8 ? E.lerp(0.25, 0.9, E.prog(f, 865, 992)) : 1;
  W.bed.visible = dig > 0.05 && id !== 1; W.bed.scale.y = 1;
  for (const r of W.ridges) { r.visible = W.bed.visible; r.scale.y = 0.05 + 0.55 * dig; r.position.y = r.userData.y0 - 0.05; }
  const flow = id === 9 ? E.smooth(E.prog(f, 1000, 1084)) : id >= 10 || id === 11 ? 1 : 0;
  W.flow.visible = flow > 0.01; W.flow.geometry.setDrawRange(0, Math.ceil(52 * flow) * 6); W.flow.material.map.offset.set(0, -f * 0.03);
  if (id === 1 || id === 11) { W.bed.visible = id === 11; for (const r of W.ridges) r.visible = id === 11; W.flow.visible = id === 11; }
  W.pole.visible = id === 4; W.river.visible = id === 3 || id === 5;
  // ola (plano 5)
  const wv = id === 5 ? E.prog(f, 572, 640) : 0;
  W.wave.visible = id === 5 && f >= 570; W.wave.position.set(LX, -6 + 6.5 * E.smooth(wv * 3), E.lerp(10, 118, E.smooth(wv))); W.wave.rotation.x = 0; W.wave.scale.set(1, 1.5, 1.2);
  // bulldozer (plano 6)
  const drive = E.easeOut(E.prog(f, 664, 704)), sink = E.easeIn(E.prog(f, 709, 748)) * 0.6 + E.smooth(E.prog(f, 709, 757)) * 0.4;
  W.dozer.position.set(LX - 7.5, -1.6 * sink + 0.04 * Math.sin(f * 1.3) * (1 - sink), E.lerp(60, 47, drive)); W.dozer.rotation.set(0.22 * sink, 0.25, -0.1 * sink);
  W.dozer.visible = W.dozer2.visible = id === 6;
  // casas que tiemblan (plano 2)
  const q = id === 2 ? E.prog(f, 202, 210) * (1 - E.prog(f, 262, 280)) : 0;
  W.houses.forEach((h, i) => { h.rotation.z = q * 0.045 * Math.sin(f * 1.9 + i * 1.3); h.position.y = q * 0.06 * Math.abs(Math.sin(f * 2.3 + i)); });
  W.church.rotation.z = q * 0.03 * Math.sin(f * 1.7);
  const rf = W.roofFall.children[1]; const fall = id === 2 ? E.easeIn(E.prog(f, 222, 246)) : 0;
  rf.rotation.z = fall * 0.9; rf.position.set(fall * 2.4, W.roofFall.children[0].geometry.parameters.height * (1 - 0.0) - fall * 3.3, 0);
  // lluvia (plano 8)
  W.rain.visible = id === 8;
  if (id === 8) {
    const a = W.rain.geometry.attributes.position, N = a.count / 2;
    for (let i = 0; i < N; i++) {
      const x = LX - 9 + E.hash(i, 1) * 18, z = -10 + E.hash(i, 2) * 22, y = 19 - ((f * 0.7 + E.hash(i, 3) * 14) % 14);
      a.setXYZ(i * 2, x, y, z); a.setXYZ(i * 2 + 1, x + 0.08, y - 0.7, z + 0.05);
    }
    a.needsUpdate = true;
  }
}

// ---------------------------------------------------------------- efectos 2D
const puff = (x, y, z, t, w = 2.4) => ({ key: "puff" + Math.round(t * 20), cw: 300, ch: 260, fx: (p) => fxPuff(p, t), x, y, z, w, h: w * 0.87, soft: true, center: true });
const burst = (x, y, z, t, w = 3, col = "#fff3b0") => ({ key: "burst" + col + Math.round(t * 24), cw: 500, ch: 500, fx: (p) => fxBurst(p, t, col), x, y, z, w, h: w, center: true, lit: false });
const creak = (x, y, z, t, w = 1.6) => ({ key: "creak" + Math.round(t * 20), cw: 300, ch: 300, fx: (p) => fxCreak(p, t), x, y, z, w, h: w, center: true });
const ring = (x, y, z, t, w = 1.2) => ({ key: "ring" + Math.round(t * 20), cw: 400, ch: 400, fx: (p) => fxRing(p, t), x, y, z, w, h: w, flat: true });
const clod = (x, y, z, t, seed) => ({
  key: "clod" + (seed % 3), cw: 128, ch: 128, fx: (p, g) => { p.ell(64, 64, 34 + (seed % 3) * 6, 26, "#6b4a2e", 7); }, x: x + t * 1.4 * (seed % 2 ? 1 : -1), y: y + 3.2 * t - 4.9 * t * t, z, w: 0.35, h: 0.35, center: true,
});
const mudSplat = (x, y, z, t) => ({
  key: "mud" + Math.round(t * 16), cw: 400, ch: 300, fx: (p) => { for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI - Math.PI, d = 60 + 120 * t; p.ell(200 + d * Math.cos(a), 250 + d * 0.8 * Math.sin(a), 26 * (1 - 0.6 * t), 22 * (1 - 0.6 * t), "#5a3e26", 6); } }, x, y, z, w: 4, h: 3,
});

// ---------------------------------------------------------------- actores
const A = (f, x, y, z, outfit, seed, opts = {}, extra = {}) => {
  const id = E.idle(f, seed);
  return { x: x + id.dx, y, z, outfit, seed, bob: id.bob, ...extra, opts: { mode: "stand", blink: E.blinkAt(f, seed), tilt: id.tilt, headTilt: id.head, ...opts } };
};
/** clavar la pala: anticipación -> golpe con rebote -> asentarse. Devuelve k (0 arriba .. 1 clavada) */
const plant = (f, at) => { const t = f - at; if (t < -10) return 0.15; if (t < 0) return 0.15 - 0.15 * E.smooth((t + 10) / 10); return Math.min(1.08, E.back(t / 5)) - 0.08 * E.smooth((t - 5) / 6); };

// ---------------------------------------------------------------- cuadro
export function frame(fn) {
  return frameViejo(Math.min(TOTAL_VIEJO - 1, Math.max(0, nuevoAViejo(fn / 30) * 30)));
}
function frameViejo(f) {
  const sh = shotAt(f), id = sh.id;
  world(f, id);
  const actors = [], fx = [];
  let cam, light = "day", dof = { cInf: 0 }, flash = 0, shadow, kicks = [];
  const cy = crestY(0, 4);

  if (id === 1 || id === 11) {
    // palero del gancho sobre la cresta, con el lago gigante detrás
    const at = id === 1 ? 103 : 1246, k = plant(f, at);
    const exprs = id === 1 ? (f < 60 ? "stern" : f < 103 ? "smirk_" : "grin") : (f < 1230 ? "stern" : "grin");
    actors.push(A(f, LX - 0.15, crestY(0, 4.2), 4.2, HOOK, 3, { expr: exprs === "smirk_" ? "neutral" : exprs, prop: ["shovel", k, false], headTilt: f > at && f < at + 8 ? 4 : undefined }));
    actors.push(A(f, LX + 2.6, crestY(2.6, 1.2), 1.2, W_(1), 5, { expr: "neutral", prop: ["shovel", 0.6 + 0.4 * Math.sin(f / 9), true] }, { s: 0.95 }));
    actors.push(A(f, LX - 3.2, crestY(-3.2, 0.2), 0.2, W_(3), 6, { expr: "stern", prop: ["shovel", 0.5 + 0.5 * Math.sin(f / 8 + 2), true] }, { s: 0.95 }));
    if (f >= at && f < at + 14) fx.push(puff(LX + 0.35, crestY(0, 4.6) + 0.2, 4.6, (f - at) / 14, 1.6));
    if (id === 1) {
      cam = E.camFromKeys([
        { f: 0, pos: [LX + 0.5, cy + 1.55, 6.9], look: [LX - 0.1, cy + 1.45, 4.2], fov: 38 },
        { f: 36, pos: [LX + 0.6, cy + 1.6, 6.6], look: [LX - 0.1, cy + 1.45, 4.2], fov: 38 },
        { f: 96, pos: [LX + 4.5, cy + 3.4, 12.5], look: [LX - 0.5, cy + 1.6, 0], fov: 46, ease: "glide" },
        { f: 138, pos: [LX + 4.9, cy + 3.3, 12.0], look: [LX - 0.5, cy + 1.4, 0], fov: 46 },
      ], f, { kicks: [{ f: 104, amp: 1 }] });
      dof = { at: [LX, cy + 1.5, 4.2], cInf: f < 40 ? 10 : E.lerp(10, 2, E.prog(f, 40, 96)) };
      light = "day";
    } else {
      cam = E.camFromKeys([
        { f: 1147, pos: [LX + 2.2, cy + 2.2, 10.5], look: [LX - 0.2, cy + 1.4, 3.5], fov: 44 },
        { f: 1236, pos: [LX + 0.45, cy + 1.6, 6.7], look: [LX - 0.1, cy + 1.5, 4.2], fov: 36, roll: 0.06, ease: "glide" },
        { f: 1281, pos: [LX + 0.4, cy + 1.55, 6.5], look: [LX - 0.1, cy + 1.5, 4.2], fov: 35, roll: 0.05 },
      ], f, { kicks: [{ f: 1247, amp: 1.3 }] });
      dof = { at: [LX, cy + 1.5, 4.2], cInf: E.lerp(4, 11, E.prog(f, 1147, 1236)) };
      light = "golden";
    }
    shadow = [LX, cy, 3, 14];
  } else if (id === 2) {
    // Valdivia: terremoto
    const q = E.prog(f, 202, 208) * (1 - E.prog(f, 262, 278));
    const kk = []; for (let t = 204; t < 270; t += 7) kk.push({ f: t, amp: 1.2 * (1 - (t - 204) / 70) });
    cam = E.camFromKeys([
      { f: 138, pos: [3, 15, 46], look: [0, 3, -4], fov: 44 },
      { f: 200, pos: [1.6, 3.2, 30], look: [0.2, 3.4, -6], fov: 44, ease: "glide" },
      { f: 280, pos: [1.4, 3.0, 29], look: [0.2, 3.2, -6], fov: 44 },
    ], f, { kicks: kk });
    const shake = q * 0.9; cam.pos[0] += shake * 0.25 * Math.sin(f * 2.1); cam.pos[1] += shake * 0.18 * Math.sin(f * 2.9);
    const sx = q * 3 * Math.sin(f * 1.7);
    actors.push(A(f, -0.9, 0, 23.2, TOWN[0], 11, { expr: f < 204 ? "neutral" : "shock", tilt: sx, wave: f > 210 ? 0.6 + 0.4 * Math.sin(f / 3) : undefined }));
    actors.push(A(f, 0.9, 0, 22.4, TOWN[1], 12, { expr: f < 206 ? "smile" : "shock", tilt: -sx }));
    actors.push(A(f, 0.1, 0, 21.4, TOWN[2], 13, { expr: f < 206 ? "grin" : "nervous", tilt: sx * 1.2 }, { s: 0.9 }));
    if (f > 222 && f < 252) fx.push(puff(W.roofFall.position.x + 2.6, 0.8, W.roofFall.position.z + 2, E.prog(f, 236, 252), 4));
    for (let i = 0; i < 3; i++) { const t0 = 210 + i * 14; if (f >= t0 && f < t0 + 16) { const h = W.houses[3 + i * 4]; fx.push(puff(h.position.x, 0.6, h.position.z + 3, (f - t0) / 16, 3)); } }
    flash = f < 144 ? 1 - (f - 138) / 6 : 0;
    dof = { at: [0, 1.5, 22.5], cInf: E.lerp(0, 3, E.prog(f, 180, 210)) };
    shadow = [3, 0, 2, 34];
  } else if (id === 3) {
    // derrumbes tapan la salida del lago
    cam = E.camFromKeys([
      { f: 280, pos: [LX - 4, 24, 78], look: [LX + 4, 3, -12], fov: 46 },
      { f: 368, pos: [LX - 2, 21, 66], look: [LX + 5, 4, -8], fov: 46, ease: "glide" },
      { f: 417, pos: [LX + 1, 22, 52], look: [LX, 6, -16], fov: 46, ease: "glide" },
    ], f, { kicks: [{ f: 372, amp: 1.6 }, { f: 380, amp: 0.8 }] });
    if (f >= 338 && f < 372) fx.push(puff(W.dam.position.x + 4, W.dam.position.y + 3, W.dam.position.z + 6, ((f - 338) % 12) / 12, 9));
    if (f >= 368 && f < 400) { fx.push(puff(LX + 2, 7, 6, E.prog(f, 368, 400), 16)); fx.push(puff(LX - 6, 4, 10, E.prog(f, 372, 400), 12)); }
    light = ["day", "storm", E.prog(f, 300, 340)];
    shadow = [LX, 0, -4, 60];
  } else if (id === 4) {
    // el lago sube: poste de medición
    const L = lakeLevel(f, 4);
    cam = E.camFromKeys([
      { f: 417, pos: [LX + 7.6, L + 1.3, -5.2], look: [LX + 7, L + 0.9, -12], fov: 38 },
      { f: 545, pos: [LX + 7.9, L + 1.6, -6.0], look: [LX + 7, L + 1.1, -12], fov: 40 },
    ], f);
    cam.pos[1] = L + 1.3 + 0.3 * E.prog(f, 417, 545); cam.look[1] = L + 0.9 + 0.2 * E.prog(f, 417, 545);
    for (const a of [441, 484, 511]) if (f >= a && f < a + 18) fx.push(ring(LX + 7, L + 0.03, -11.6, (f - a) / 18, 1.6));
    // un día pasa en un parpadeo
    const t = f;
    light = t < 476 ? "storm" : t < 486 ? ["storm", "golden", E.prog(t, 476, 486)] : t < 496 ? ["golden", "night", E.prog(t, 486, 496)] : t < 508 ? ["night", "day", E.prog(t, 498, 508)] : ["day", "storm", E.prog(t, 512, 530)];
    dof = { at: [LX + 7, L + 1, -12], cInf: 9 };
    shadow = [LX + 7, L, -12, 10];
  } else if (id === 5) {
    // si el tapón reventaba: la ola imaginada hasta Valdivia (luz de noche = explicación)
    cam = E.camFromKeys([
      { f: 546, pos: [LX + 11, 9, 30], look: [LX, 8, 4], fov: 42 },
      { f: 566, pos: [LX + 10, 8.6, 28], look: [LX, 8, 4], fov: 42 },
      { f: 600, pos: [LX + 3.5, 3.6, 152], look: [LX - 4, 5, 108], fov: 46, ease: "out" },
      { f: 664, pos: [LX + 3.2, 3.2, 149], look: [LX - 4, 5, 112], fov: 44 },
    ], f, { kicks: [{ f: 566, amp: 1.4 }, { f: 630, amp: 1.0 }] });
    if (f >= 580) { // sigue a la ola desde el costado del valle: se ve el rizo
      const wz = W.wave.position.z, u = E.glide(E.prog(f, 580, 600));
      const tp = [LX + 6.5, 1.3, 151], tl = [LX - 1, 7.5, wz];
      cam.pos = E.lerp3(cam.pos, tp, u); cam.look = E.lerp3(cam.look, tl, u); cam.fov = 48;
    }
    if (f >= 554 && f < 572) fx.push(creak(LX + 1.5, 7.5, 9.2, (f - 554) / 18, 2.2), creak(LX - 3, 6.2, 9.8, (f - 556) / 18, 1.8));
    if (f >= 566 && f < 584) fx.push(burst(LX, 9, 8, (f - 566) / 18, 9, "#ffffff"));
    if (f >= 590) { const wz = W.wave.position.z; fx.push(puff(LX - 4, 1.2, wz + 3, ((f - 590) % 16) / 16, 6), puff(LX + 6, 1.2, wz + 3.5, ((f - 582) % 16) / 16, 6)); }
    light = f < 572 ? ["storm", "night", E.prog(f, 546, 566)] : "night";
    dof = f < 590 ? { at: [LX, 8, 8], cInf: 2 } : { cInf: 0 };
    shadow = f < 590 ? [LX, 5, 6, 30] : [LX, 0, 120, 40];
  } else if (id === 6) {
    // los bulldozers se hunden en el barro
    const dz = W.dozer.position;
    cam = E.camFromKeys([
      { f: 664, pos: [LX + 4, 3.6, 59], look: [LX - 7.5, 1.6, 50], fov: 44 },
      { f: 705, pos: [LX + 3, 3.2, 55], look: [LX - 7.5, 1.5, 47.5], fov: 42, ease: "glide" },
      { f: 757, pos: [LX + 1.2, 2.4, 52], look: [LX - 7.5, 1.0, 47], fov: 40, ease: "glide" },
    ], f, { kicks: [{ f: 712, amp: 0.7 }] });
    const sink = E.prog(f, 709, 757);
    actors.push({ x: dz.x + 0.3, y: dz.y + 1.95, z: dz.z + 1.25, outfit: DRIVER, seed: 21, s: 0.78, blob: false, opts: { mode: "sit", expr: f < 708 ? "grin" : f < 726 ? "shock" : "dazed", blink: E.blinkAt(f, 21), tilt: 6 * sink } });
    if (f >= 710 && f < 728) fx.push(mudSplat(dz.x + 1.8, 0.1, dz.z - 1, (f - 710) / 18), mudSplat(dz.x - 2.2, 0.1, dz.z + 1, (f - 712) / 18));
    for (const a of [722, 734, 744]) if (f >= a && f < a + 14) fx.push(ring(dz.x + (a % 3) - 1, 0.1, dz.z - 2 + (a % 2), (f - a) / 14, 1.2));
    light = "storm"; dof = { at: [dz.x, 1.5, dz.z], cInf: 4 };
    shadow = [LX - 7.5, 0, 48, 16];
  } else if (id === 7) {
    // cientos de trabajadores y soldados toman palas
    const raise = (i) => E.back(E.prog(f, 826 + i * 2, 838 + i * 2));
    for (let i = 0; i < 7; i++) {
      const x = LX - 7.5 + i * 2.5, k = 1 - raise(i) * 0.95;
      actors.push(A(f, x, 0, 21 + (i % 2) * 0.6, W_(i), 30 + i, { expr: f < 830 ? "stern" : "grin", prop: ["shovel", k, false], look: (i - 3) * 0.1 }));
    }
    for (let i = 0; i < 9; i++) {
      const x = LX - 9 + i * 2.25 + (i % 2) * 0.5, z = 16.5 - (i % 3) * 1.2;
      actors.push(A(f, x, 0, z, W_(i + 3), 40 + i, { expr: f < 834 ? "neutral" : "grin", prop: ["shovel", 1 - raise(i + 3) * 0.9, false] }, { s: 0.95 }));
    }
    for (let i = 0; i < 8; i++) { const z = 9 - (i % 2) * 2, x = LX - 8 + i * 2.3; actors.push(A(f, x, crestY(x - LX, z), z, W_(i + 1), 60 + i, { expr: "neutral", prop: ["shovel", 0.5, false] }, { s: 0.9, shadow: false })); }
    cam = E.camFromKeys([
      { f: 757, pos: [LX - 4.5, 0.9, 27.6], look: [LX - 3.5, 3.0, 15], fov: 48 },
      { f: 820, pos: [LX + 1.5, 1.0, 27.4], look: [LX + 0.5, 3.2, 15], fov: 50, ease: "glide" },
      { f: 865, pos: [LX + 2.2, 0.8, 27.9], look: [LX + 0.5, 3.4, 15], fov: 52, roll: -0.03 },
    ], f, { kicks: [{ f: 832, amp: 0.6 }] });
    light = ["storm", "day", 0.4]; dof = { at: [LX, 1.6, 21], cInf: 3 };
    shadow = [LX, 0, 18, 18];
  } else if (id === 8) {
    // dos meses cavando bajo la lluvia, día y noche
    const diggers = [[-2.1, -1.4, 0], [2.0, 0.6, 1], [-1.9, 3.4, 4], [2.2, 5.6, 6]];
    diggers.forEach(([x, z, i], n) => {
      const ph = ((f - 865) / 22 + n * 0.37) % 1, k = 0.5 - 0.5 * Math.cos(ph * Math.PI * 2);
      actors.push(A(f, LX + x, crestY(x, z), z, W_(i), 70 + n, { expr: f < 951 ? "stern" : f < 960 ? "nervous" : "stern", prop: ["shovel", k, k > 0.6], tilt: 8 * k - 4 }));
      if (ph > 0.05 && ph < 0.4) fx.push(clod(LX + x * 0.6, crestY(x, z) + 1.2, z, (ph - 0.05) / 0.35, n));
    });
    cam = E.camFromKeys([
      { f: 865, pos: [LX + 7.0, crestY(0, 8) + 3.2, 12.0], look: [LX, crestY(0, 1) + 1.0, 1.5], fov: 44 },
      { f: 992, pos: [LX + 5.8, crestY(0, 7) + 2.6, 10.2], look: [LX, crestY(0, 1) + 1.0, 1.5], fov: 42, ease: "lin" },
    ], f);
    light = f < 948 ? "storm" : f < 958 ? ["storm", "day", E.prog(f, 948, 952)] : ["day", "night", E.prog(f, 958, 964)];
    dof = { at: [LX, crestY(0, 1) + 1, 1], cInf: 4 };
    shadow = [LX, crestY(0, 2), 2, 12];
  } else if (id === 9) {
    // a fines de julio, el agua empieza a salir de a poco
    for (const [x, z, i, n] of [[-2.4, -0.5, 2, 0], [2.5, 1.5, 4, 1], [-2.6, 4.5, 0, 2], [2.6, 6.0, 3, 3]]) {
      const cheer = f > 1040;
      actors.push(A(f, LX + x, crestY(x, z), z, W_(i), 80 + n, { expr: cheer ? (n % 2 ? "laugh" : "grin") : "neutral", look: x > 0 ? -0.3 : 0.3, wave: cheer && n % 2 === 0 ? 0.5 + 0.5 * Math.sin(f / 4 + n) : undefined, prop: cheer && n % 2 === 0 ? null : ["shovel", 1, false] }, { bob: cheer ? 0.06 * Math.abs(Math.sin(f / 5 + n)) : 0 }));
    }
    cam = E.camFromKeys([
      { f: 992, pos: [LX + 0.2, crestY(0, 9) + 2.9, 12.5], look: [LX, crestY(0, -2) + 0.6, -5], fov: 42 },
      { f: 1094, pos: [LX + 0.6, crestY(0, 8) + 3.3, 11.0], look: [LX, crestY(0, -2) + 0.8, -5], fov: 44, ease: "glide" },
    ], f);
    light = ["storm", "golden", E.prog(f, 992, 1030)]; dof = { at: [LX, crestY(0, 0) + 1, 0], cInf: 3 };
    shadow = [LX, crestY(0, 2), 2, 14];
  } else {
    // Valdivia se salvó
    const t = f - 1094;
    TOWN.forEach((o, i) => {
      const x = -1.9 + i * 0.95, z = 22.5 + (i % 2) * 0.9, hop = Math.abs(Math.sin((t + i * 5) / 5));
      actors.push(A(f, x, 0.12 * hop, z, o, 90 + i, { expr: i % 2 ? "laugh" : "grin", wave: i % 2 ? undefined : 0.5 + 0.5 * Math.sin(f / 3.5 + i), headTilt: 6 * Math.sin(f / 6 + i) }, { s: o.build === "kid" ? 0.9 : 1 }));
    });
    cam = E.camFromKeys([
      { f: 1094, pos: [0.6, 1.9, 31.5], look: [0.2, 2.4, 18], fov: 44 },
      { f: 1147, pos: [0.5, 1.7, 30.0], look: [0.2, 2.2, 18], fov: 42 },
    ], f);
    light = "day"; dof = { at: [0, 1.5, 23], cInf: 5 }; shadow = [0, 0, 18, 22];
  }
  return { cam, light, actors, fx, dof, flash, shadow };
}
