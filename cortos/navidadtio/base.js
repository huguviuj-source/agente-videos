// BASE (la escribe el director y nadie más la toca): elenco, cortes, tiempos por palabra y el living de Nochebuena que comparten las partes 2 y 3.
// Hechos: Pedro Pascal, en el programa digital de Gordon Ramsay (video viral del 21-12-2026), dijo que para los chilenos la Navidad no se trata de la comida: "es una fiesta".
// Fuentes en cortos/TEMAS.md. Caricaturas respetuosas; Pedro y Gordon nunca mueven la boca. Lo ven niños: jamás se muestra al tío con los regalos, solo pistas.
import * as E from "/motor/web/engine.js";
import * as S from "/motor/web/suelos.js";
import * as O from "/motor/web/objetos.js";
import * as M from "/motor/web/materiales.js";
import * as PT from "/motor/web/particulas.js";
export { E, S, O, M, PT };
export const { THREE } = E;
export const { words: WORDS } = await (await fetch("/navidadtio/words.json")).json();
const llana = (t) => t.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
/** cuadro en que parte la palabra (n = 0 la primera vez que se dice, 1 la segunda...) */
export const w = (txt, n = 0) => { const q = WORDS.filter((p) => llana(p.w) === llana(txt))[n]; if (!q) throw new Error("palabra no encontrada: " + txt + " " + n); return Math.round(q.t * 30); };
const fin = WORDS[WORDS.length - 1];
export const TOTAL = Math.round((fin.t + fin.d) * 30) + 16;
export const s = (q) => Math.max(0, q / 30);
// cuadro en que parte cada plano (21 planos: 0 a 20)
export const C = [0, w("se") - 5, w("chef") - 4, w("Pedro", 1) - 5, w("trata") - 4, w("claro") - 4, w("Nochebuena") - 4, w("ni") - 3, w("miran", 1) - 5, w("Faltan") - 4, w("vamos") - 4,
  w("Vuelta") - 3, w("todos") - 2, w("Pero", 1) - 3, w("Me") - 3, w("Qué", 1) - 2, w("volver") - 6, w("nadie") - 7, w("rato") - 7, w("tío", 3) - 8, w("pasó", 1) - 6, TOTAL];
export const planoDe = (f) => { let i = 0; while (i < C.length - 2 && Math.round(f) >= C[i + 1]) i++; return i; };

// ---------------------------------------------------------------- elenco (cada uno se define una vez)
export const PEDRO = { jacket: "#4a1a22", sleeves: true, cuello: "solapa", camisa: "#d8262c", panuelo: "#dd2a2e", hat: "hair", hair: "#2f2620", hairStyle: "atras", hairSide: 1, canas: "#a39a92", moustache: "#5a4c42", beard: "#8d8178", beardStyle: "candado", glasses: "#6b3a1e", skin: "#edc6a2", shoes: "#241418", tejido: "liso" };
export const GORDON = { jacket: "#f8f7f2", sleeves: true, buttons: "#dcd8cc", cuello: "redondo", cuelloCol: "#f3f1ea", hat: "hair", hair: "#d9b777", hairStyle: "puntas", hairSide: -1, skin: "#f2c4a4", shoes: "#1c1d22", tejido: "sarga" };
export const TIO = { build: "stout", jacket: "#18a0a0", sleeves: true, pattern: "puntos", patCol: "#ffd24a", cuello: "camisa", cuelloCol: "#1fb4b0", hat: "hair", hair: "#2a1c14", hairStyle: "rulos", skin: "#e6b48c", short: "#e8dcc0", shoes: "#8a5a34", tejido: "liso" };
export const CINTA = "#e0262e"; // la pista: { ...TIO, cinta: CINTA } deja un moño de regalo pegado en su manga
export const ABUELA = { jacket: "#8a5fb0", sleeves: true, dress: "#8a5fb0", pattern: "puntos", patCol: "#ead8f2", apron: "#f6efe0", glasses: "#3a2a22", hat: "hair", hair: "#e4e1dc", hairStyle: "rulos", skin: "#eec7a4", cuello: "redondo" };
export const MAMA = { jacket: "#d8443c", dress: "#d8443c", sleeves: true, hat: "hair", hair: "#5a3220", hairStyle: "lado", pelo: "largo", skin: "#eabd98", cuello: "redondo" };
export const PAPA = { jacket: "#f0ece0", sleeves: true, pattern: "rayas", patCol: "#6aa0d0", cuello: "camisa", hat: "hair", hair: "#241a14", hairStyle: "corto", glasses: null, skin: "#dfa983", shoes: "#3a2a20" };
export const NINO = { build: "kid", jacket: "#f2b52a", sleeves: true, cuello: "redondo", franja: "#d8443c", short: "#2f5fa8", shoes: "#f4f2ec", hat: "hair", hair: "#3a2418", hairStyle: "chasquilla", skin: "#eabd98" };
export const NINA = { build: "kid", jacket: "#3fae6a", dress: "#3fae6a", sleeves: true, pattern: "puntos", patCol: "#f4f2ec", hat: "hair", hair: "#4a2a1a", hairStyle: "chasquilla", pelo: "largo", skin: "#eabd98", shoes: "#d8443c" };
export const PANCHO = E.DON_PANCHO; // siempre { outfit: PANCHO, seed: 4, s: 0.85 }
/** semilla y escala fijas de cada uno: así la cara no cambia entre planos */
export const QUIEN = { pedro: [PEDRO, 21, 0.86], gordon: [GORDON, 33, 0.88], tio: [TIO, 17, 0.86], abuela: [ABUELA, 9, 0.76], mama: [MAMA, 14, 0.82], papa: [PAPA, 26, 0.86], nino: [NINO, 11, 0.8], nina: [NINA, 19, 0.74], nino2: [{ ...NINO, jacket: "#e8604a", franja: "#f4f2ec", hair: "#241a14", hairStyle: "corto" }, 52, 0.78], nina2: [{ ...NINA, jacket: "#f08ab0", dress: "#f08ab0", hair: "#7a4a24" }, 57, 0.74], nino3: [{ ...NINO, jacket: "#5ab0d8", franja: null, hairStyle: "rulos" }, 63, 0.8], pancho: [PANCHO, 4, 0.85] };
/** carta de un personaje: g = gestos (E.vivo / E.gesto / E.mezclaGestos), opts = cara y brazos, o = extras de la carta (y, mirror, side, outfit...) */
export const carta = (quien, x, z, g = {}, opts = {}, o = {}) => { const [outfit, seed, esc] = QUIEN[quien]; return { x, y: 0, z, s: esc, outfit, seed, bob: g.bob ?? 0, sq: g.sq ?? 0, roll: g.roll ?? 0, sx: g.sx ?? 1, ...o, opts: { mode: "stand", blink: g.blink, tilt: g.tilt ?? 0, headTilt: g.headTilt ?? 0, look: g.look ?? 0, nod: g.nod ?? 0, ...opts } }; };

/** cara con cambios suaves: caras = [[cuadro, "expr"], ...] -> { opts para la carta, sq } */
export const cr = (f, seed, caras) => { const c = E.cara(f, caras); return { expr: c.expr, blink: c.blink ?? E.blinkAt(f, seed), ceja: c.ceja }; };
export const vivo = (f, quien, k = 0.5) => E.vivo(f, QUIEN[quien][1], k);

// ---------------------------------------------------------------- luces
/** noche buena adentro: ampolletas cálidas, noche azul afuera */
export const LUZ_LIVING = { ...E.LIGHTS.noche, sun: "#ffdcae", sunI: 0.95, sunAz: 150, sunEl: 60, hemiSky: "#ffe2c0", hemiGround: "#6a4630", hemiI: 0.8, card: "#fff0dc", sat: 1.12, lift: [0.02, 0.01, 0.0], gain: [1.05, 0.99, 0.93], glow: 1, bloom: 0.4, bloomThr: 0.95, fog: [200, 2500] };

// ---------------------------------------------------------------- ayudas
export const malla = (g, m, p = E.root, sombra = true) => { const o = new THREE.Mesh(g, m); o.castShadow = sombra; o.receiveShadow = true; p.add(o); return o; };
export const caja = (x, y, z, a, b, c) => new THREE.BoxGeometry(a, b, c).translate(x, y, z);
/** lienzo que se redibuja solo cuando cambia la clave */
export function lienzo(an, al) { const cv = document.createElement("canvas"); cv.width = an; cv.height = al; const g = cv.getContext("2d"), t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; let k = null;
  return { t, pinta: (clave, fn) => { if (clave === k) return; k = clave; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; fn(g, an, al); t.needsUpdate = true; } }; }
/** arma algo en su propio grupo para mostrarlo solo en sus planos */
export function escena(fn) { const antes = new Set(E.root.children); fn(); const G = new THREE.Group(); [...E.root.children].filter((o) => !antes.has(o)).forEach((o) => G.add(o)); E.root.add(G); return G; }

// ---------------------------------------------------------------- objetos de Navidad (todos: { x, y, z, yaw, s, padre })
/** pavo asado en su fuente, con papas doradas, limón y hierbas (unos 55 cm de largo; el largo va por x) */
export function pavo(o = {}) {
  const G = new THREE.Group(), r = E.rng(5), piel = E.ctex("pielPavo", 512, 512, (g, a, b) => { g.fillStyle = "#8e4416"; g.fillRect(0, 0, a, b); const q = E.rng(3);
    for (let i = 0; i < 900; i++) { g.fillStyle = ["rgba(110,48,14,0.10)", "rgba(230,150,70,0.12)", "rgba(80,30,8,0.10)"][i % 3]; g.beginPath(); g.ellipse(q() * a, q() * b, 6 + 34 * q(), 5 + 22 * q(), q() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 2600; i++) { g.fillStyle = i % 2 ? "rgba(70,26,8,0.28)" : "rgba(255,200,130,0.2)"; g.beginPath(); g.arc(q() * a, q() * b, 1 + 1.6 * q(), 0, 7); g.fill(); } });
  const mp = new THREE.MeshPhysicalMaterial({ map: piel, bumpMap: piel, bumpScale: 1.2, roughness: 0.42, clearcoat: 0.45, clearcoatRoughness: 0.35 });
  const hueso = new THREE.MeshStandardMaterial({ color: "#f1e4c8", roughness: 0.55 });
  const deforma = (g, fn) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, ...fn(p.getX(i), p.getY(i), p.getZ(i))); g.computeVertexNormals(); return g; };
  malla(M.lat(M.curva([[0, 0], [0.2, 0], [0.29, 0.018], [0.33, 0.032], [0.335, 0.036], [0.29, 0.026], [0.2, 0.01], [0, 0.01]], 40), 72), M.loza ? M.loza("#f6f3ea") : hueso, G).scale.set(1.12, 1, 0.8);
  malla(deforma(new THREE.SphereGeometry(1, 64, 44), (x, y, z) => { const pecho = 1 + 0.16 * Math.exp(-((x + 0.25) ** 2) * 5) * Math.max(0, y), surco = 1 - 0.09 * Math.exp(-z * z * 90) * Math.max(0, y); return [x * 0.235, 0.135 + y * 0.125 * pecho * surco, z * 0.165 * (1 - 0.22 * Math.max(0, x))]; }), mp, G);
  for (const sd of [-1, 1]) { const m = new THREE.Group(); m.position.set(0.1, 0.13, sd * 0.125); m.rotation.set(sd * 0.28, sd * 0.22, 0.36); G.add(m);
    malla(deforma(new THREE.SphereGeometry(1, 40, 28), (x, y, z) => { const k = 0.075 * (1 - 0.58 * E.clamp((x + 0.3) / 1.3, 0, 1)); return [x * 0.135, y * k, z * k * 0.95]; }), mp, m); malla(new THREE.CylinderGeometry(0.013, 0.016, 0.075, 16).rotateZ(Math.PI / 2).translate(0.155, 0, 0), hueso, m);
    for (const q of [-1, 1]) malla(new THREE.SphereGeometry(0.0165, 16, 12).translate(0.193, q * 0.009, 0), hueso, m);
    const al = malla(deforma(new THREE.SphereGeometry(1, 32, 22), (x, y, z) => [x * 0.1, y * 0.036, z * 0.036]), mp, G); al.position.set(-0.09, 0.135, sd * 0.165); al.rotation.set(0, sd * 0.35, -0.5); }
  const papa = new THREE.MeshPhysicalMaterial({ color: "#b87322", bumpMap: piel, bumpScale: 0.8, roughness: 0.5, clearcoat: 0.4 }), hoja = new THREE.MeshStandardMaterial({ color: "#3f7a34", roughness: 0.7, side: THREE.DoubleSide }), limon = new THREE.MeshPhysicalMaterial({ color: "#f3cf3a", roughness: 0.35, clearcoat: 0.5 });
  for (let i = 0; i < 17; i++) { const t = (i / 17) * 6.283, x = Math.cos(t) * 0.3, z = Math.sin(t) * 0.205; if (i % 6 === 4) malla(new THREE.SphereGeometry(0.03, 20, 14, 0, 7, 0, Math.PI / 2).rotateX(-1).translate(x, 0.045, z), limon, G); else malla(new THREE.SphereGeometry(0.026 + 0.008 * r(), 18, 14).scale(1.15, 0.85, 1).rotateY(r() * 3).translate(x, 0.05, z), papa, G);
    for (let k = 0; k < 4; k++) malla(new THREE.SphereGeometry(0.02, 8, 5).scale(1, 0.12, 0.42).rotateZ(0.5 * r()).rotateY(r() * 6).translate(x + 0.03 * (r() - 0.5), 0.06 + 0.02 * r(), z + 0.03 * (r() - 0.5)), hoja, G, false); }
  G.position.set(o.x ?? 0, o.y ?? 0, o.z ?? 0); G.rotation.y = o.yaw ?? 0; G.scale.setScalar(o.s ?? 1); (o.padre ?? E.root).add(G); return G; }
/** regalo envuelto con cinta y moño. t = tamaño en metros, papel y cinta = colores, dibujo: "rayas" | "puntos" | "estrellas" */
export function regalo(o = {}) {
  const G = new THREE.Group(), t = o.t ?? 0.4, h = t * (o.alto ?? 0.8), c = o.papel ?? "#d8343c", c2 = o.cinta ?? "#ffd24a", d = o.dibujo ?? "rayas";
  const map = E.ctex(["regalo", c, d, c2].join(), 256, 256, (g, a) => { g.fillStyle = c; g.fillRect(0, 0, a, a); g.fillStyle = "rgba(255,255,255,0.55)"; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = 32 + 64 * i + (j % 2) * 32, y = 32 + 64 * j; if (d === "puntos") { g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); } else if (d === "estrellas") { g.beginPath(); for (let k = 0; k < 10; k++) { const q = (k * Math.PI) / 5 - 1.571, R = k % 2 ? 6 : 15; g.lineTo(x + R * Math.cos(q), y + R * Math.sin(q)); } g.fill(); } else if (!j) { g.save(); g.translate(i * 64, 0); g.transform(1, 0, -0.5, 1, 0, 0); g.fillRect(0, 0, 18, a * 1.2); g.fillRect(128, 0, 18, a * 1.2); g.restore(); } } });
  malla(M.rc(t, h, t, 0.012, 3).translate(0, h / 2, 0), new THREE.MeshPhysicalMaterial({ map, roughness: 0.32, clearcoat: 0.4 }), G); const mc = new THREE.MeshPhysicalMaterial({ color: c2, roughness: 0.28, clearcoat: 0.6, side: THREE.DoubleSide });
  malla(M.rc(t * 1.012, h * 1.012, t * 0.13, 0.004, 2).translate(0, h / 2, 0), mc, G); malla(M.rc(t * 0.13, h * 1.012, t * 1.012, 0.004, 2).translate(0, h / 2, 0), mc, G);
  for (const sd of [-1, 1]) { const m = malla(new THREE.TorusGeometry(t * 0.13, t * 0.045, 12, 28), mc, G); m.scale.set(1.25, 0.8, 1.2); m.position.set(sd * t * 0.15, h + t * 0.09, 0); m.rotation.z = sd * 0.45; const p = malla(M.rc(t * 0.26, 0.004, t * 0.09, 0.001, 1), mc, G); p.position.set(sd * t * 0.18, h + 0.02, t * 0.12); p.rotation.set(0.12, sd * 0.7, -sd * 0.1); } malla(new THREE.SphereGeometry(t * 0.06, 18, 14).translate(0, h + t * 0.07, 0), mc, G);
  G.position.set(o.x ?? 0, o.y ?? 0, o.z ?? 0); G.rotation.y = o.yaw ?? 0; G.scale.setScalar(o.s ?? 1); (o.padre ?? E.root).add(G); return G; }
/** árbol de Navidad: ramas con miles de agujas, esferas brillantes, luces y estrella. alto en metros. G.titila(f) en cada cuadro */
export function arbolNavidad(o = {}) {
  const G = new THREE.Group(), H = o.alto ?? 2.4, r = E.rng(o.semilla ?? 8), agu = new THREE.ConeGeometry(0.006, 0.12, 4).translate(0, 0.06, 0), N = 9000, im = new THREE.InstancedMesh(agu, new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.75 }), N), q = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0), col = new THREE.Color();
  const radio = (t) => 0.36 * H * (1 - t) ** 0.85 * (0.82 + 0.18 * Math.abs(Math.sin(t * 22))) + 0.02;
  for (let i = 0; i < N; i++) { const t = r() ** 1.35, a = r() * 6.283, R = radio(t) * (0.62 + 0.38 * r()), y = H * (0.13 + 0.83 * t) - 0.05 * R; q.position.set(Math.cos(a) * R, y, Math.sin(a) * R); q.quaternion.setFromUnitVectors(up, new THREE.Vector3(Math.cos(a) + (r() - 0.5) * 1.2, 0.1 + (r() - 0.5) * 0.9, Math.sin(a) + (r() - 0.5) * 1.2).normalize()); q.scale.setScalar(0.8 + 0.7 * r()); q.updateMatrix(); im.setMatrixAt(i, q.matrix); im.setColorAt(i, col.set(["#1f5a30", "#2b7040", "#174a28", "#3a8048"][i % 4])); }
  im.castShadow = im.receiveShadow = true; G.add(im); malla(new THREE.ConeGeometry(0.27 * H, 0.8 * H, 24).translate(0, 0.53 * H, 0), new THREE.MeshStandardMaterial({ color: "#123a20", roughness: 1 }), G); malla(new THREE.CylinderGeometry(0.05, 0.06, 0.3, 14).translate(0, 0.2, 0), M.madera("#5a3a22"), G);
  malla(M.lat(M.curva([[0, 0], [0.16, 0], [0.21, 0.22], [0.225, 0.235], [0.2, 0.24], [0, 0.22]], 24), 36), M.mimbre(), G); const cs = ["#d8262e", "#f0b428", "#2f6fd0", "#e8e4dc", "#c03a8a"];
  for (let i = 0; i < 30; i++) { const t = 0.04 + 0.86 * (i / 30), a = i * 2.39996, R = radio(t) * 1.0, b = malla(new THREE.SphereGeometry(0.045 - 0.015 * t, 24, 18), new THREE.MeshPhysicalMaterial({ color: cs[i % 5], roughness: 0.12, metalness: 0.55, clearcoat: 1 }), G); b.position.set(Math.cos(a) * R, H * (0.12 + 0.83 * t) - 0.03, Math.sin(a) * R); malla(new THREE.CylinderGeometry(0.01, 0.01, 0.014, 10), M.metal(M.LATON), G, false).position.set(b.position.x, b.position.y + 0.047 - 0.015 * t, b.position.z); }
  const lz = [["#ffd27a", 5], ["#ff5a4a", 5], ["#6ad0ff", 5]].map(([c, k]) => E.brillo(c, k, true)), foco = []; for (let i = 0; i < 90; i++) { const t = i / 90, a = t * 6.283 * 7, R = radio(t) * 1.02, b = malla(new THREE.SphereGeometry(0.0125, 8, 6), lz[i % 3], G, false); b.position.set(Math.cos(a) * R, H * (0.12 + 0.83 * t), Math.sin(a) * R); foco.push(b); }
  const st = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = (k * Math.PI) / 5 + Math.PI / 2, R = k % 2 ? 0.055 : 0.13; st[k ? "lineTo" : "moveTo"](R * Math.cos(a), R * Math.sin(a)); } malla(new THREE.ExtrudeGeometry(st, { depth: 0.02, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.015, bevelSegments: 3 }), E.brillo("#ffd86a", 3, true), G, false).position.set(0, H * 0.985 + 0.06, -0.01);
  G.titila = (f) => foco.forEach((b, i) => b.scale.setScalar(1 + 0.75 * Math.max(0, Math.sin(f / 7 + i * 2.1)))); G.position.set(o.x ?? 0, o.y ?? 0, o.z ?? 0); G.scale.setScalar(o.s ?? 1); (o.padre ?? E.root).add(G); return G; }
/** ventilador de pie (es diciembre y hace calor). G.gira(f) en cada cuadro */
export function ventilador(o = {}) {
  const G = new THREE.Group(), me = M.metal("#d8dce0", { rug: 0.25 }), pl = M.plastico("#f0efe8"), H = 1.25; malla(M.lat(M.curva([[0, 0], [0.2, 0], [0.2, 0.015], [0.05, 0.04], [0.018, 0.06], [0.016, H], [0, H]], 40), 40), pl, G); const c = new THREE.Group(); c.position.set(0, H + 0.05, 0.02); G.add(c);
  malla(new THREE.CylinderGeometry(0.06, 0.05, 0.16, 28).rotateX(Math.PI / 2).translate(0, 0, -0.1), pl, c); for (const z of [-0.05, 0.05]) { malla(new THREE.TorusGeometry(0.22, 0.006, 8, 60).translate(0, 0, z * 0.6), me, c); for (let i = 0; i < 28; i++) { const a = (i / 28) * 6.283; malla(M.tubo([[0.03 * Math.cos(a), 0.03 * Math.sin(a), z * 1.3], [0.13 * Math.cos(a), 0.13 * Math.sin(a), z * 1.25], [0.22 * Math.cos(a), 0.22 * Math.sin(a), z * 0.6]], 0.0017, 8, 5), me, c, false); } }
  const as = new THREE.Group(); c.add(as); const ma = new THREE.MeshPhysicalMaterial({ color: "#5aa8d8", transparent: true, opacity: 0.75, roughness: 0.2, side: THREE.DoubleSide }); for (let i = 0; i < 4; i++) { const p = malla(new THREE.SphereGeometry(1, 18, 10).scale(0.09, 0.055, 0.004).translate(0.1, 0, 0), ma, as, false); p.rotation.set(0.45, 0, 0); const h = new THREE.Group(); h.rotation.z = (i * Math.PI) / 2; h.add(p); as.add(h); } malla(new THREE.SphereGeometry(0.03, 18, 12).translate(0, 0, 0.03), pl, as);
  G.gira = (f) => { as.rotation.z = f * 0.9; c.rotation.y = 0.5 * Math.sin(f / 40); }; G.position.set(o.x ?? 0, o.y ?? 0, o.z ?? 0); G.rotation.y = o.yaw ?? 0; (o.padre ?? E.root).add(G); return G; }

// ---------------------------------------------------------------- el living (lo usan las partes 2 y 3)
/* Medidas: pieza de x -4.6 a 4.6 y z -3.2 a 4 (sin muro al frente ni a los costados cercanos a la cámara), alto 3.1. Pared del fondo en z = -3.2.
   Mesa con mantel: centro (-0.35, 0, 0.2), 2.5 x 1.05 m, alto 0.76 (L.mesaY). Pavo en el centro. Las cartas que cenan van DETRÁS de la mesa (z -0.65) o en las puntas (x -2.0 / 1.35).
   Reloj de pared en (-0.35, 2.35, -3.12), radio 0.34. Árbol en (2.75, 0, -1.9), alto 2.5. Puerta de calle en la pared del fondo, x = -3.1 (1.05 x 2.15), abre hacia adentro. Ventana en x = 1.35. Sillón en (3.4, 0, 0.3) mirando a -x. */
export const L = { mesa: [-0.35, 0, 0.2], mesaY: 0.765, reloj: [-0.35, 2.35, -3.12], arbol: [2.75, 0, -1.9], puerta: [-3.1, 0, -3.2] };
let armado = null;
export function living() { if (armado) return armado; const R = {}; armado = R;
  R.g = escena(() => {
    S.tablas(0, 0.4, 9.4, 7.4, { y: 0, pilotes: false, seed: 3, color: "#a9713f" });
    const papel = E.ctex("papelMural", 256, 256, (g, a, b) => { g.fillStyle = "#e9d2a6"; g.fillRect(0, 0, a, b); for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? "rgba(196,120,70,0.10)" : "rgba(255,246,220,0.35)"; g.fillRect(i * 64, 0, 32, b); } for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const x = 64 + i * 128, y = 64 + j * 128 + i * 64; g.fillStyle = "rgba(160,84,52,0.35)"; for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(x + 13 * Math.cos(k * 1.047), y + 13 * Math.sin(k * 1.047), 8, 5, k * 1.047, 0, 7); g.fill(); } g.fillStyle = "rgba(90,120,70,0.4)"; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(x + sd * 12, y + 34, 13, 5, sd * 0.7, 0, 7); g.fill(); } } });
    const pm = papel.clone(); pm.wrapS = pm.wrapT = THREE.RepeatWrapping; pm.repeat.set(1.6, 1.6); pm.needsUpdate = true; const mu = new THREE.MeshStandardMaterial({ map: pm, roughness: 0.92 }), bl = M.madera("#f0e6d2", { barniz: 0.4 }), za = M.madera("#e6d8bc", { barniz: 0.3 });
    const muro = (x0, x1, y0, y1) => { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, 0.16).translate((x0 + x1) / 2, (y0 + y1) / 2, -3.28), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getY(i)); malla(g, mu); };
    muro(-4.7, -3.64, 0, 3.1); muro(-3.64, -2.56, 2.18, 3.1); muro(-2.56, 0.72, 0, 3.1); muro(0.72, 1.98, 0, 1.0); muro(0.72, 1.98, 2.3, 3.1); muro(1.98, 4.7, 0, 3.1);
    for (const sd of [-1, 1]) { const g = new THREE.BoxGeometry(0.16, 3.1, 4.4).translate(sd * 4.68, 1.55, -1.1), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getZ(i), p.getY(i)); malla(g, mu); malla(M.rc(0.03, 0.16, 4.4, 0.008).translate(sd * 4.585, 0.08, -1.1), za); }
    for (const [a, b] of [[-4.6, -3.7], [-2.5, 4.6]]) { malla(M.rc(b - a, 0.16, 0.03, 0.008).translate((a + b) / 2, 0.08, -3.185), za); malla(M.rc(b - a, 0.05, 0.03, 0.01).translate((a + b) / 2, 0.98, -3.185), za); } malla(M.rc(9.3, 0.12, 0.1, 0.03).translate(0, 3.04, -3.15), za); malla(caja(0, 3.14, 1.2, 9.5, 0.08, 9.4), new THREE.MeshStandardMaterial({ color: "#f6efe2", roughness: 0.95 }), E.root, false);
    // afuera: noche de barrio detrás de la ventana y la puerta
    const nt = E.ctex("nocheBarrio", 1024, 512, (g, a, b) => { const q = g.createLinearGradient(0, 0, 0, b); q.addColorStop(0, "#0c1638"); q.addColorStop(0.65, "#2c4a86"); q.addColorStop(1, "#5a6a94"); g.fillStyle = q; g.fillRect(0, 0, a, b); const r = E.rng(6); for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,255,240,${0.3 + 0.7 * r()})`; g.beginPath(); g.arc(r() * a, r() * b * 0.55, 0.8 + 1.4 * r(), 0, 7); g.fill(); }
      for (let i = 0; i < 9; i++) { const x = i * 118 - 20, h = 110 + 50 * r(); g.fillStyle = ["#39466e", "#2f3a60", "#44507a"][i % 3]; g.fillRect(x, b - h, 104, h); g.beginPath(); g.moveTo(x - 10, b - h); g.lineTo(x + 52, b - h - 46); g.lineTo(x + 114, b - h); g.fillStyle = "#1c2444"; g.fill(); g.fillStyle = "#ffd58a"; g.fillRect(x + 18, b - h + 30, 24, 28); g.fillRect(x + 62, b - h + 30, 24, 28); for (let k = 0; k < 9; k++) { g.fillStyle = ["#ff6a5a", "#ffd86a", "#7ae08a", "#7ac0ff"][k % 4]; g.beginPath(); g.arc(x + 4 + k * 12, b - h + 6 + 4 * Math.sin(k), 3.4, 0, 7); g.fill(); } } });
    R.afuera = malla(new THREE.PlaneGeometry(9, 4.5).translate(-0.8, 1.7, -5.4), new THREE.MeshBasicMaterial({ map: nt }), E.root, false); R.afuera.receiveShadow = false; malla(caja(-3.1, -0.03, -4.2, 2.4, 0.05, 2.0), new THREE.MeshStandardMaterial({ color: "#6a6a78", roughness: 0.9 }));
    // ventana con marco, travesaños, alféizar y cortinas
    for (const [x, y, a, b] of [[1.35, 1.0, 1.36, 0.07], [1.35, 2.3, 1.36, 0.07], [0.72, 1.65, 0.07, 1.36], [1.98, 1.65, 0.07, 1.36], [1.35, 1.65, 0.04, 1.3], [1.35, 1.65, 1.26, 0.04]]) malla(M.rc(a, b, 0.12, 0.012).translate(x, y, -3.2), bl); malla(M.rc(1.5, 0.045, 0.24, 0.014).translate(1.35, 0.965, -3.1), bl);
    for (const sd of [-1, 1]) { const g = new THREE.PlaneGeometry(0.42, 1.62, 60, 20), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, 0.035 * Math.sin(x * 62) * (0.6 + 0.4 * (0.8 - y))); p.setX(i, x * (0.86 + 0.14 * Math.cos(y * 2))); } g.computeVertexNormals(); const m = M.tela("#c8402e").clone(); m.side = THREE.DoubleSide; malla(g.translate(1.35 + sd * 0.72, 1.66, -3.06), m); } malla(new THREE.CylinderGeometry(0.014, 0.014, 2.0, 14).rotateZ(Math.PI / 2).translate(1.35, 2.5, -3.06), M.metal(M.LATON));
    // puerta de calle con marco, tableros y manilla (R.abre(k): 0 cerrada, 1 abierta)
    for (const [x, y, a, b] of [[-3.68, 1.1, 0.1, 2.24], [-2.52, 1.1, 0.1, 2.24], [-3.1, 2.22, 1.28, 0.1]]) malla(M.rc(a, b, 0.22, 0.014).translate(x, y, -3.24), bl); const hj = new THREE.Group(); hj.position.set(-3.62, 0, -3.2); E.root.add(hj); const mv = M.pintura("#2f6a4a", { gasto: false, metal: 0 });
    malla(M.rc(1.04, 2.14, 0.05, 0.008).translate(0.53, 1.08, 0), mv, hj); for (const [y, h] of [[0.5, 0.66], [1.5, 0.94]]) for (const x of [0.3, 0.76]) { malla(M.rc(0.36, h, 0.02, 0.01).translate(x, y, 0.028), M.pintura("#27593e", { gasto: false, metal: 0 }), hj); malla(M.rc(0.27, h - 0.1, 0.022, 0.012).translate(x, y, 0.036), mv, hj); } malla(new THREE.SphereGeometry(0.034, 24, 18).translate(0.95, 1.02, 0.085), M.metal(M.LATON, { rug: 0.2 }), hj); malla(new THREE.CylinderGeometry(0.012, 0.012, 0.07, 14).rotateX(Math.PI / 2).translate(0.95, 1.02, 0.05), M.metal(M.LATON), hj);
    const co = new THREE.Group(); co.position.set(0.53, 1.62, 0.07); hj.add(co); for (let i = 0; i < 130; i++) { const a = i * 0.4, q = malla(new THREE.ConeGeometry(0.014, 0.1, 5), new THREE.MeshStandardMaterial({ color: ["#2b7040", "#1f5a30", "#3a8048"][i % 3], roughness: 0.8 }), co, false); q.position.set(Math.cos(a) * (0.16 + 0.03 * Math.sin(i * 7)), Math.sin(a) * (0.16 + 0.03 * Math.sin(i * 7)), 0.01 * Math.sin(i * 3)); q.rotation.set(0.5 * Math.sin(i), 0.5 * Math.cos(i * 2), a + 0.6); } for (let i = 0; i < 9; i++) malla(new THREE.SphereGeometry(0.02, 14, 10).translate(0.16 * Math.cos(i * 0.7), 0.16 * Math.sin(i * 0.7), 0.035), new THREE.MeshPhysicalMaterial({ color: "#d8262e", roughness: 0.2, clearcoat: 1 }), co);
    R.abre = (k) => { hj.rotation.y = -1.75 * k; };
    // mesa servida
    const [mx, , mz] = L.mesa; O.mesa({ x: mx, z: mz, w: 2.5, d: 1.05, patas: "torneada" }); O.mantel({ x: mx, z: mz, w: 2.52, d: 1.07, cuadros: "#b8322c", caida: 0.24 }); const Y = L.mesaY; R.pavo = pavo({ x: mx, y: Y, z: mz + 0.02, yaw: 0.25, s: 1.12 });
    for (const [x, z] of [[-0.85, -0.36], [0, -0.38], [0.85, -0.36], [-0.8, 0.38], [0.75, 0.38]]) { O.plato({ x: mx + x, y: Y, z: mz + z }); O.cubierto("tenedor", { x: mx + x - 0.17, y: Y + 0.004, z: mz + z }); O.cubierto("cuchillo", { x: mx + x + 0.17, y: Y + 0.004, z: mz + z }); }
    O.vaso({ tipo: "copa", con: "jugo", x: mx - 0.5, y: Y, z: mz - 0.28 }); O.vaso({ tipo: "copa", con: "jugo", x: mx + 0.42, y: Y, z: mz - 0.3 }); O.vaso({ con: "jugo", x: mx + 0.5, y: Y, z: mz + 0.3 }); O.vaso({ con: "jugo", x: mx - 0.52, y: Y, z: mz + 0.34 }); O.vaso({ tipo: "jarra", con: "leche", x: mx - 0.72, y: Y, z: mz + 0.02 }); O.panPascua({ x: mx + 0.78, y: Y, z: mz + 0.02 }); O.vela({ x: mx - 1.08, y: Y, z: mz - 0.1, luz: false }); O.vela({ x: mx + 1.08, y: Y, z: mz - 0.1, luz: false });
    R.sillasAtras = [-0.85, 0, 0.85].map((x) => O.silla({ x: mx + x, z: mz - 0.95 }));
    // reloj de pared (R.reloj.hora(23, 50, seg)), árbol, regalos (escondidos al principio), sillón, ventilador, cuadros
    R.reloj = O.reloj({ x: L.reloj[0], y: L.reloj[1], z: L.reloj[2], r: 0.3 }); R.reloj.hora(23, 40, 0); R.arbol = arbolNavidad({ x: L.arbol[0], z: L.arbol[2], alto: 2.5 });
    R.regalos = new THREE.Group(); E.root.add(R.regalos); [[1.75, -1.75, 0.46, "#d8343c", "#ffd24a", "rayas"], [2.2, -1.1, 0.4, "#2f6fd0", "#f4f2ec", "estrellas"], [2.85, -0.85, 0.5, "#2f9a56", "#d8262e", "puntos"], [3.5, -1.15, 0.42, "#f0b428", "#d8343c", "rayas"], [2.5, -0.55, 0.28, "#c03a8a", "#ffd24a", "puntos"], [1.8, -0.75, 0.3, "#f4efe2", "#2f9a56", "estrellas"], [3.9, -1.8, 0.55, "#7a4ac0", "#ffd24a", "estrellas"], [3.35, -0.5, 0.26, "#e8703a", "#f4f2ec", "puntos"]].forEach(([x, z, t, papel2, cinta, dibujo], i) => regalo({ x, z, t, papel: papel2, cinta, dibujo, yaw: i * 0.9, alto: 0.6 + 0.12 * (i % 4), padre: R.regalos })); R.regalos.visible = false;
    O.sillon({ x: 3.75, z: 1.0, yaw: -Math.PI / 2 - 0.25, plazas: 1, material: "tela", color: "#2f6a6a" }); R.vent = ventilador({ x: -4.0, z: -1.6, yaw: 0.9 }); O.cuadro({ x: -1.75, y: 1.95, z: -3.17, w: 0.6, h: 0.45 }); O.cuadro({ x: 3.95, y: 2.0, z: -3.17, w: 0.42, h: 0.55, marco: "madera" }); O.planta({ x: -4.15, z: -2.75, s: 1.1 });
    // guirnalda de luces en la pared
    R.luces = []; const cg = ["#ff5a4a", "#ffd04a", "#5ae07a", "#5ab0ff"].map((c) => E.brillo(c, 4, true)), pts = []; for (let i = 0; i <= 40; i++) { const x = -2.4 + i * 0.17; pts.push([x, 2.88 - 0.14 * Math.abs(Math.sin(i * 0.3927)), -3.13]); } malla(M.tubo(pts, 0.004, 160, 6), M.plastico("#1f4a2a"), E.root, false); pts.forEach((p, i) => { const b = malla(new THREE.SphereGeometry(0.021, 10, 8), cg[i % 4], E.root, false); b.position.set(p[0], p[1] - 0.03, p[2] + 0.01); R.luces.push(b); });
    E.luz(L.mesa[0], 2.6, 0.7, "#ffdca8", 4.5, 8, { siempre: true }); E.luz(L.arbol[0] - 0.5, 1.5, -0.9, "#ffc07a", 4, 5, { siempre: true });
  });
  /** en cada cuadro de un plano del living: hora del reloj, puerta (0..1), regalos (true/false) */
  R.anim = (f, o = {}) => { R.arbol.titila(f); R.vent.gira(f); R.luces.forEach((b, i) => b.scale.setScalar(1 + 0.6 * Math.max(0, Math.sin(f / 9 + i * 1.57)))); R.abre(o.puerta ?? 0); R.regalos.visible = !!o.regalos; const [h, m, sg] = o.hora ?? [23, 45, f / 30]; R.reloj.hora(h, m, sg); };
  R.mostrar = (v) => { R.g.visible = v; };
  return R; }
