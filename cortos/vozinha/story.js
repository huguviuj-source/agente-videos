// Vozinha: le decían "Abuelita" para burlarse, llegó al Mundial sin club y a los 40 años salió campeón en Chile (2026-12-22).
// Hechos y fuentes en cortos/TEMAS.md. Caricatura respetuosa: camisetas lisas, sin escudos ni marcas, y Vozinha nunca "habla".
import * as E from "/motor/web/engine.js";
import * as S from "/motor/web/suelos.js";
import * as A from "/motor/web/actualidad.js";
const { THREE } = E;
const { words: WORDS } = await (await fetch("/vozinha/words.json")).json();
export const LOOK = "suave";
export const EXPO = 1.25;

// ---------------------------------------------------------------- tiempos: cuadro en que parte cada palabra
const llana = (t) => t.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
const w = (txt, n = 0) => { const q = WORDS.filter((p) => llana(p.w) === llana(txt))[n]; if (!q) throw new Error("palabra no encontrada: " + txt + " " + n); return Math.round(q.t * 30); };
const fin = WORDS[WORDS.length - 1];
export const TOTAL = Math.round((fin.t + fin.d) * 30) + 14;
const s = (q) => Math.max(0, q / 30);
const C = [0, w("para") - 2, w("cuarenta") - 10, w("niño") - 6, w("grandes") - 9, w("corría") - 4, w("eso") - 5, w("hizo") - 8, w("cuarenta", 1) - 6, w("frente") - 4,
  w("siete") - 3, w("cero") - 3, w("horas") - 5, w("firmó") - 4, w("ocho") - 3, w("ganan") - 3, w("sacó") - 16, w("campeón", 1) - 4, w("ojo") - 9, w("gritar") - 3, TOTAL];
const planoDe = (f) => { let i = 0; while (i < C.length - 2 && Math.round(f) >= C[i + 1]) i++; return i; };

// momentos clave
const GOLPE0 = 13, PATADA = w("empate") - 2, MANO = w("sacó") + 3;           // manotazo del gancho, remate del 97 y atajada
const A3 = [0, 1, 2].map((i) => C[10] + 9 + Math.round((i * (C[11] - C[10] - 10)) / 3)); // tres atajadas seguidas

export const CUES = [
  { t: 0, k: "hinchada", d: s(C[1]), g: 0.35, r: "estadio" }, { t: s(GOLPE0), k: "guante", g: 1, r: "estadio" },
  { t: s(C[1]), k: "lazo", g: 0.4 }, { t: s(C[1] + 5), k: "palma", g: 0.35, p: -0.3 }, { t: s(C[1] + 14), k: "palma", g: 0.3, p: 0.3 },
  { t: s(C[2]), k: "gol", d: 2.0, g: 0.6, r: "estadio" }, { t: s(w("campeón")), k: "bombo", g: 0.7, r: "estadio" },
  { t: s(C[3]), k: "zampona", g: 0.45, r: "campo" }, { t: s(C[3] + 20), k: "patada", g: 0.35 }, { t: s(C[4] + 6), k: "tension", d: 1.0, g: 0.3 },
  { t: s(C[5] + 2), k: "arrastre", d: 0.4, g: 0.3 }, { t: s(w("abuelos") - 2), k: "charango", g: 0.5 },
  { t: s(C[6] + 1), k: "pancho", g: 0.8 }, { t: s(w("Vozinha") - 1), k: "corcho", g: 0.5 },
  { t: s(C[7]), k: "poncho", g: 0.4 }, { t: s(w("camiseta") - 2), k: "bombo", g: 0.7 },
  { t: s(C[8]), k: "hinchada", d: s(C[10] - C[8]), g: 0.28, r: "estadio" }, { t: s(w("sin") - 2), k: "arrastre", d: 0.5, g: 0.35 }, { t: s(w("España") - 2), k: "bombo", g: 0.9, r: "estadio" },
  ...A3.map((q, i) => ({ t: s(q), k: "guante", g: 0.95, p: [0.4, -0.4, 0][i], r: "estadio" })), { t: s(C[11] + 1), k: "pito", d: 0.5, g: 0.45, r: "estadio" }, { t: s(C[11] + 6), k: "uuh", d: 0.9, g: 0.4, r: "estadio" },
  { t: s(C[12]), k: "vibra", g: 0.5 }, { t: s(w("millones") - 2), k: "prensa", g: 0.5 }, { t: s(C[13] + 1), k: "clic", g: 0.6, p: -0.4 }, { t: s(C[13] + 10), k: "clic", g: 0.5, p: 0.4 }, { t: s(w("Colo-Colo")), k: "prensa", g: 0.6 },
  { t: s(C[14]), k: "hinchada", d: s(C[16] - C[14]), g: 0.3, r: "estadio" }, { t: s(w("noventa") - 1), k: "bombo", g: 0.8, r: "estadio" }, { t: s(C[15]), k: "tension", d: s(PATADA - C[15]), g: 0.45 },
  { t: s(PATADA), k: "patada", g: 1, r: "estadio" }, { t: s(MANO), k: "guante", g: 1, r: "estadio" }, { t: s(C[17]), k: "gol", d: 1.9, g: 0.9, r: "estadio" },
  { t: s(C[18] + 1), k: "pancho", g: 0.8, r: "estadio" }, { t: s(C[19]), k: "publico", d: s(TOTAL - C[19]), g: 0.4, r: "estadio" }, { t: s(w("entero")), k: "remate", g: 0.8 }];
export const MUSIC = { estilo: [[0, "barra", 118], [s(C[3]), "cumbia", 98], [s(C[8]), "barra", 120]], stop: s(C[18]), drone: false, sala: "estadio", semilla: 97 };

// ---------------------------------------------------------------- elenco
const PIEL = ["#a8704a", "#92603e", "#b98258", "#c99067", "#ecd0b6"];
const PELO = { hat: "hair", hair: "#17120f" };
const V_CLUB = { ...E.OFICIOS.arquero, ...PELO, skin: PIEL[0], jacket: "#f08a2c", numero: 29, numeroCol: "#17120f", short: "#23242c", shortCol: "#f08a2c", medias: "#f08a2c", guantes: "#f6f4ec" };
const V_MUNDIAL = { ...E.OFICIOS.arquero, ...PELO, skin: PIEL[0], numero: 1 };
const V_TERNO = { jacket: "#23242c", sleeves: true, cuello: "solapa", camisa: "#f4f1ea", ...PELO, skin: PIEL[0], tejido: "liso" };
const NINO = { build: "kid", jacket: "#f2c230", sleeves: true, cuello: "redondo", franja: "#2f6fc0", short: "#2f6fc0", shortCol: "#f2c230", shoes: "#f4f2ec", ...PELO, skin: PIEL[0] };
const G1 = { jacket: "#d9465a", sleeves: true, cuello: "redondo", pattern: "rayasH", patCol: "#f4f2ec", short: "#2a3a5a", shoes: "#f4f2ec", ...PELO, skin: PIEL[1] };
const G2 = { jacket: "#3f8f6a", sleeves: true, cuello: "polo", short: "#c9b48a", shoes: "#e8503a", hat: "cap", cap: "#c8322e", skin: PIEL[2] };
const G3 = { jacket: "#4a78c8", cuello: "redondo", numero: 9, numeroCol: "#ffffff", short: "#f4f2ec", shoes: "#f0b02a", ...PELO, hairStyle: "rulos", skin: PIEL[1] };
const ABUELA = { jacket: "#8a5fb0", sleeves: true, pattern: "puntos", patCol: "#f2dff4", dress: "#8a5fb0", apron: "#f6efe0", glasses: "#3a2a22", hat: "hair", hair: "#d9d6d2", hairStyle: "rulos", skin: PIEL[0], cuello: "redondo" };
const ABUELO = { ...E.OFICIOS.campesino, jacket: "#e9e2cf", chaleco: "#6a5038", cap: "#d8c38e", moustache: "#dcd8d2", skin: PIEL[1] };
const ROJO = (n, i) => ({ ...E.OFICIOS.futbolista, jacket: "#c8262e", numero: n, numeroCol: "#f2c230", short: "#23305e", shortCol: "#f2c230", medias: "#23305e", skin: PIEL[[4, 3, 4][i]], hair: ["#3a2418", "#1c1614", "#7a5230"][i], hairStyle: ["lado", "corto", "chasquilla"][i] });
const RIVAL = { ...E.OFICIOS.futbolista, jacket: "#b8262c", numero: 18, numeroCol: "#ffffff", short: "#b8262c", shortCol: "#ffffff", medias: "#b8262c", hair: "#241a16" };
const ALBO = (n, i) => ({ ...E.OFICIOS.futbolista, numero: n, hair: ["#241a16", "#5a3b22"][i], hairStyle: ["corto", "lado"][i] });

// ---------------------------------------------------------------- ayudas
const W = {}, FZ = -52.5, FU = '"Archivo Black", "DejaVu Sans", sans-serif';
const malla = (g, m, p = E.root, sombra = true) => { const o = new THREE.Mesh(g, m); o.castShadow = sombra; o.receiveShadow = true; p.add(o); return o; };
const caja = (x, y, z, a, b, c) => new THREE.BoxGeometry(a, b, c).translate(x, y, z);
/** lienzo que se redibuja solo cuando cambia la clave (tablero, letrero) */
function lienzo(an, al) { const cv = document.createElement("canvas"); cv.width = an; cv.height = al; const g = cv.getContext("2d"), t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; let k = null;
  return { t, pinta: (clave, fn) => { if (clave === k) return; k = clave; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; fn(g, an, al); t.needsUpdate = true; } }; }
const texto = (g, t, x, y, px, col, max = 1e4) => { g.fillStyle = col; g.textAlign = "center"; g.textBaseline = "middle"; do { g.font = `900 ${px}px ${FU}`; px -= 4; } while (g.measureText(t).width > max); g.fillText(t, x, y); };
/** arma una escena en su propio grupo para mostrarla solo en sus planos */
function escena(fn) { const antes = new Set(E.root.children), r = fn(), G = new THREE.Group(); [...E.root.children].filter((o) => !antes.has(o)).forEach((o) => G.add(o)); E.root.add(G); return [G, r]; }

function tablero() { // pantalla del estadio colgada detrás del arco
  const G = new THREE.Group(); G.position.set(0, 5.9, FZ - 6.2); E.root.add(G); const L = lienzo(1024, 512), marco = S.util.std({ color: "#1b1e26", roughness: 0.5, metalness: 0.4 });
  malla(caja(0, 0, -0.2, 9.4, 4.9, 0.35), marco, G); malla(new THREE.PlaneGeometry(9, 4.5), new THREE.MeshBasicMaterial({ map: L.t, color: new THREE.Color(1.25, 1.25, 1.25) }), G, false);
  for (const x of [-3.6, 3.6]) { malla(caja(x, -4.6, -0.3, 0.28, 4.8, 0.28), marco, G); malla(caja(x, 2.65, 0.1, 0.5, 0.3, 0.5), E.brillo("#f4f8ff", 5, true), G, false); }
  G.marcador = (minuto, a, b, res) => L.pinta([minuto, a, b, res].join(), (g, an, al) => { g.fillStyle = "#0b1330"; g.fillRect(0, 0, an, al); g.fillStyle = "#16245a"; g.fillRect(0, 0, an, 128); g.fillStyle = "#f2c230"; g.fillRect(0, 128, an, 8);
    texto(g, minuto, an / 2, 68, 104, "#ffe27a"); texto(g, a, 200, 220, 62, "#cfe0ff", 360); texto(g, b, 824, 220, 62, "#cfe0ff", 360); texto(g, res, an / 2, 368, 230, "#ffffff"); });
  return G;
}
function calleMindelo() { // calle de un puerto de Cabo Verde: casas pastel, adoquines, muro con la palabra pintada, mar y cerros secos
  S.adoquines(0, 1, 26, 9, { seed: 4 }); S.vereda(0, -4.4, 26, 2.0, { y: 0.16 }); S.llano(0, -20, 260, 60, { tipo: "arena", color: "#cbb284", seed: 3 }); S.tierra(0, 9, 30, 8, { color: "#b99a6a" });
  const M = [["#f2b84b", "#a8492e"], ["#e98b8b", "#8a4a34"], ["#7fc4d6", "#a8492e"], ["#f4ecd8", "#b4533a"], ["#9ad0a0", "#8a4a34"]];
  M.forEach(([m, t], i) => S.casa(-11.4 + i * 5.7, -8.2, 5.2, 5, 3.3 + 0.35 * (i % 2), m, t, 0, 0.1, i * 3 + 2, { tipo: "estuco", chimenea: false }));
  E.water(420, 200, 0, -0.6, -150, "#2f9fc4"); S.montana(-95, -270, 100, 72, "desierto", { seed: 3, nieve: 2 }); S.montana(70, -300, 130, 88, "desierto", { seed: 8, nieve: 2 });
  S.palmera(-9.2, -3.6, 6.2, 3); S.palmera(8.7, -3.7, 6.8, 5); S.palmera(3.0, -12.6, 7.4, 8); E.cloud(-60, 74, -260, 60); E.cloud(50, 92, -280, 80);
  S.barril(-6.0, -3.9, 0.9, 0, 0.16); S.caja(5.6, -3.9, 0.7, 0.3, 0.16, "#b88a5a", "PEIXE"); S.caja(6.4, -4.1, 0.55, -0.2, 0.16, "#a9743f", "FRUTA");
  // banderines de colores que cruzan la calle
  const cols = ["#e8453c", "#f2c230", "#2f8fd0", "#58b368", "#f4f2ec"]; W.band = []; for (let k = 0; k < 3; k++) for (let i = 0; i < 18; i++) { const u = i / 17, x = -9 + 18 * u, y = 5.0 - 1.5 * Math.sin(Math.PI * u) + 0.25 * k, g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([-0.17, 0, 0, 0.17, 0, 0, 0, -0.42, 0], 3)); g.computeVertexNormals();
    const m = malla(g, S.util.std({ color: cols[(i + k) % 5], side: THREE.DoubleSide, roughness: 0.8 })); m.position.set(x, y, -3.2 + k * 1.7); W.band.push(m); }
}
function muroPintado() { // muro encalado donde Don Pancho muestra qué significa el apodo
  const G = new THREE.Group(); G.position.set(60, 0, 0); E.root.add(G); const L = lienzo(1400, 900), r = E.rng(7);
  L.pinta("muro", (g, an, al) => { g.fillStyle = "#f3e6c8"; g.fillRect(0, 0, an, al); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "150,120,70" : "255,255,245"},0.07)`; g.beginPath(); g.ellipse(r() * an, r() * al, 10 + 50 * r(), 6 + 26 * r(), r() * 3, 0, 7); g.fill(); }
    g.fillStyle = "#2f8fd0"; g.fillRect(0, al - 170, an, 170); g.fillStyle = "#f2c230"; g.fillRect(0, al - 188, an, 18);
    for (let i = 0; i < 6; i++) { const x = r() * an, y = r() * 500; g.strokeStyle = "rgba(110,90,60,0.45)"; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) g.lineTo(x + (r() - 0.5) * 50 + k * 9, y + k * 20); g.stroke(); }
    texto(g, "VOZINHA", an / 2, 215, 250, "#c8322e", 520); g.fillStyle = "#c8322e"; g.fillRect(an / 2 - 262, 285, 524, 9); });
  malla(caja(0, 1.8, -0.2, 5.6, 3.6, 0.35), [0, 1, 2, 3, 4, 5].map((i) => (i === 4 ? S.util.std({ map: L.t, roughness: 0.92 }) : S.util.std({ color: "#e6d6b2", roughness: 0.95 }))), G);
  const tej = S.util.std({ color: "#b4533a", roughness: 0.85 }); for (let i = 0; i < 19; i++) malla(new THREE.CylinderGeometry(0.17, 0.17, 0.62, 12, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2).translate(-2.7 + i * 0.3, 3.62, -0.18), tej, G);
  const L2 = lienzo(1200, 220); L2.pinta("trad", (g, an, al) => { g.clearRect(0, 0, an, al); texto(g, "= ABUELITA", an / 2, al / 2, 190, "#1f5a9a", 1120); }); // se escribe de izquierda a derecha en su palabra
  W.trad = malla(new THREE.PlaneGeometry(2.15, 0.394), new THREE.MeshBasicMaterial({ map: L2.t, transparent: true, color: "#e8e8e8" }), G, false); W.trad.position.set(0, 2.18, 0.0);
  S.adoquines(60, 2.6, 12, 5.2, { seed: 9 }); S.palmera(56.4, -1.8, 5.8, 12); S.palmera(64.0, -1.5, 6.6, 14); S.rocas([[57.4, 0.5, 0.3], [62.7, 0.45, 0.25]], 4); S.arbusto(62.5, 0.4, 0.75, 5); S.barril(57.35, 0.6, 0.8);
  S.montana(20, -230, 100, 66, "desierto", { seed: 5, nieve: 2 }); S.montana(130, -250, 110, 74, "desierto", { seed: 9, nieve: 2 }); S.llano(60, -60, 260, 118, { tipo: "arena", color: "#cbb284", seed: 6 });
}
function camarin() { // camarín: casilleros de madera, banca, camiseta colgada con el apodo, guantes y pelota
  const ma = E.toon("#a9743f", E.PAINT.planks("#a9743f")), os = S.util.std({ color: "#4a3020", roughness: 0.8 }), me = S.util.std({ color: "#c9ced6", metalness: 0.7, roughness: 0.3 });
  malla(caja(0, -0.02, 1, 14, 0.04, 9), S.util.std({ color: "#5a6472", roughness: 0.28 }), E.root, false); for (let i = -7; i <= 7; i++) { malla(caja(i, 0.003, 1, 0.02, 0.004, 9), os, E.root, false); if (Math.abs(i) < 5) malla(caja(0, 0.003, 1 + i, 14, 0.004, 0.02), os, E.root, false); }
  malla(caja(0, 2.2, -1.75, 14, 4.4, 0.15), S.util.std({ color: "#e6eaf0", roughness: 0.8 }), E.root, false); malla(caja(0, 3.55, -1.62, 14, 0.22, 0.1), S.util.std({ color: "#23242c", roughness: 0.6 }));
  for (let i = -3; i <= 3; i++) { const x = i * 1.75; malla(caja(x - 0.86, 1.4, -1.25, 0.08, 2.8, 0.9), ma); malla(caja(x, 2.78, -1.25, 1.75, 0.09, 0.9), ma); malla(caja(x, 1.4, -1.66, 1.7, 2.75, 0.04), ma); malla(caja(x, 0.5, -0.95, 1.75, 0.1, 1.1), ma); malla(caja(x, 0.22, -1.2, 1.7, 0.44, 0.6), os);
    malla(new THREE.CylinderGeometry(0.022, 0.022, 1.66, 10).rotateZ(Math.PI / 2).translate(x, 2.42, -1.2), me); malla(new THREE.PlaneGeometry(1.5, 0.05).translate(x, 2.72, -0.79), E.brillo("#fff2d8", 3, true), E.root, false);
    if (i) for (const q of [-0.35, 0.3]) malla(caja(x + q, 1.75, -1.25, 0.5, 1.0, 0.07), S.util.std({ color: ["#f4f2ec", "#23242c", "#e9e6dc"][(i + 9 + (q > 0)) % 3], roughness: 0.9 })); }
  // camiseta con el apodo: silueta gruesa con manga corta, pliegues y costuras
  const sh = new THREE.Shape(); [[-0.2, 0.62], [-0.44, 0.52], [-0.78, 0.2], [-0.58, 0.02], [-0.43, 0.17], [-0.42, -0.62], [0.42, -0.62], [0.43, 0.17], [0.58, 0.02], [0.78, 0.2], [0.44, 0.52], [0.2, 0.62]].forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y))); sh.quadraticCurveTo(0, 0.5, -0.2, 0.62);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 3, curveSegments: 16 }), uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + 0.82) / 1.64, (p.getY(i) + 0.68) / 1.36);
  const L = lienzo(1024, 850); L.pinta("cam", (c, an, al) => { c.fillStyle = "#3fae5a"; c.fillRect(0, 0, an, al); const r = E.rng(5); for (let y = 0; y < al; y += 6) { c.fillStyle = "rgba(0,40,10,0.06)"; c.fillRect(0, y, an, 2); }
    for (let i = 0; i < 9; i++) { const x = 260 + i * 64, q = c.createLinearGradient(x, 0, x + 40, 0); q.addColorStop(0, "rgba(0,40,10,0)"); q.addColorStop(0.5, "rgba(0,40,10,0.22)"); q.addColorStop(1, "rgba(255,255,255,0.07)"); c.fillStyle = q; c.fillRect(x, 330 + 160 * r(), 44, 520); }
    c.fillStyle = "#2b7f40"; c.fillRect(0, al - 34, an, 12); c.strokeStyle = "rgba(20,70,36,0.8)"; c.lineWidth = 4; c.setLineDash([12, 8]); c.beginPath(); c.moveTo(236, 70); c.lineTo(248, 320); c.moveTo(788, 70); c.lineTo(776, 320); c.stroke(); c.setLineDash([]);
    texto(c, "VOZINHA", an / 2, 250, 120, "#ffffff", 480); texto(c, "1", an / 2, 520, 380, "#ffffff"); });
  W.cam = new THREE.Group(); W.cam.scale.setScalar(0.84); W.cam.position.set(-0.3, 1.72, -0.62); E.root.add(W.cam); malla(g, S.util.std({ map: L.t, roughness: 0.85 }), W.cam); malla(new THREE.TorusGeometry(0.07, 0.012, 8, 20, Math.PI * 1.4).translate(0, 0.76, 0.03), me, W.cam); malla(caja(0, 0.64, 0.03, 0.5, 0.03, 0.03), ma, W.cam);
  const b = A.pelota(0.17); E.root.add(b); b.position.set(-0.75, 0.72, -0.75); E.luz(0.2, 3.3, 1.9, "#fff0d8", 48, 11, { siempre: true });
}
export function build() {
  [W.gE, W.est] = escena(() => { const e = A.estadio({ colores: ["#ffffff", "#f1efe8", "#2a2c36", "#c8322e"], muro: "#f1efe8", led: ["¡ABUELITA!", "VOZINHA", "¡VAMOS!"] }); W.tab = tablero(); return e; });
  [W.gC] = escena(calleMindelo); [W.gM] = escena(muroPintado); [W.gL] = escena(camarin);
  [W.gT] = escena(() => A.estudio({ titulo: "VOZINHA", bajada: "NUEVO ARQUERO", colores: ["#2a2c36", "#c8262e"] }));
  W.bola = A.pelota(0.17); E.root.add(W.bola); W.copa = A.copa(1.25); E.root.add(W.copa); W.fono = A.telefono({ alto: 2.5 });
  W.conf = [A.confeti(520, [0, 2.2, FZ + 5, 9, 7, 7], undefined, C[2] - 24), A.confeti(620, [0, 2.2, FZ + 5, 9, 7, 7], undefined, C[17] - 10), A.confeti(620, [0, 2.4, FZ + 6.5, 10, 7, 6], undefined, C[19] - 14)];
}

// ---------------------------------------------------------------- planos
const carta = (outfit, seed, x, z, g, o = {}, opts = {}) => ({ x: x + (g.dx ?? 0), y: 0, z, s: 1, outfit, seed, bob: g.bob ?? 0, sq: g.sq ?? 0, roll: g.roll ?? 0, sx: g.sx ?? 1, ...o, opts: { mode: "stand", tilt: g.tilt ?? 0, headTilt: g.headTilt ?? 0, look: g.look ?? 0, nod: g.nod ?? 0, ...opts } });
const conCara = (c, f, seed) => ({ expr: c.expr, blink: c.blink ?? E.blinkAt(f, seed), ceja: c.ceja });
const masSq = (g, c) => ({ ...g, sq: (g.sq ?? 0) + c.sq });
/** tomas con la cámara apenas inclinada hacia abajo: las caras quedan en la mitad de arriba y el texto debajo */
const toma = (tipo, f, a, b, o) => E.toma(tipo, f, a, b, { arriba: -0.32, ...o });
/** pelota que viaja de a a b entre f0 y f1 (con comba) y después rebota */
function vuelo(ff, f0, f1, a, b, comba, rebote) { const u = (ff - f0) / (f1 - f0); if (u < 1) { const q = Math.max(0, u); W.bola.position.set(...E.lerp3(a, b, q)); W.bola.position.y += comba * Math.sin(Math.PI * q); W.bola.rotation.set(-q * 9, q * 4, 0); }
  else { const t = (u - 1) * (f1 - f0) / 30; W.bola.position.set(b[0] + rebote[0] * t, Math.max(0.17, b[1] + rebote[1] * t - 4.9 * t * t), b[2] + rebote[2] * t); W.bola.rotation.set(t * 8, 0, t * 5); } }

export function frame(f) {
  const ff = Math.max(0, Math.min(TOTAL - 1, f)), k = planoDe(f), a = C[k], b = C[k + 1], t = ff - a, v = (sd, q = 1) => E.vivo(ff, sd, q);
  const escenaDe = { 1: "gC", 3: "gC", 4: "gC", 5: "gC", 6: "gM", 7: "gL", 13: "gT" }[k] ?? "gE"; for (const g of ["gE", "gC", "gM", "gL", "gT"]) W[g].visible = g === escenaDe;
  W.bola.visible = W.copa.visible = W.fono.visible = false; W.conf.forEach((c) => (c.visible = false));
  let cam, actors = [], fx = [], light = "estadio", dof = { cInf: 0 }, shadow = [0, 0, FZ + 6, 14], flash = 0;
  if (k === 0) { // GANCHO: ya va volando hacia la pelota
    W.est.anim(ff, { ola: 0.8, festejo: E.smooth((ff - GOLPE0) / 8) }); W.tab.marcador("97'", "LOCAL", "VISITA", "2 - 1"); W.bola.visible = true;
    const g = E.gesto(ff, GOLPE0 - 30, "vuela", { dir: 1, largo: 1.45, alto: 0.5, dur: 31 }), c = E.cara(ff, [[0, "concentrado"], [GOLPE0 - 3, "grito"]]);
    vuelo(ff, -8, GOLPE0, [-1.2, 0.5, FZ + 9], [2.3, 1.45, FZ + 0.95], 0.4, [2.6, 2.4, 3.6]);
    actors.push(carta(V_CLUB, 11, 0, FZ + 0.7, masSq(g, c), {}, { ...conCara(c, ff, 11), look: 0.6, brazos: ["vuela", "vuela"] }));
    cam = E.golpeCam(toma("empuje", ff, a, b, { at: (q) => [E.lerp(0.95, 1.5, E.smooth(q / (GOLPE0 + 6))), 1.2, FZ + 0.7], dist: 4.9, alto: -0.25, az: -8, arco: 9, fov: 44, mano: 0.8 }), ff, [[GOLPE0, 0.7]]); dof = { at: [1, 1, FZ + 0.7], cInf: 9 };
  } else if (k === 1) { // los grandes se ríen
    light = "tarde"; shadow = [0, 0, 0, 9];
    [[G1, 21, -0.7, -0.1, "puno"], [G2, 22, 0.02, 0.25, "senala"], [G3, 23, 0.74, -0.1, "jarra"]].forEach(([o, sd, x, z, br], i) => { const g = E.mezclaGestos(v(sd, 0.4), E.gesto(ff, a - 4 + i * 3, "risa", { dur: 70 })); actors.push(carta(o, sd, x, z, g, { s: 0.92 }, { expr: "laugh", brazos: [br, i === 1 ? "boca" : "cae"], look: 0.2 })); });
    cam = toma("barrido", ff, a, b, { at: [0.02, 1.35, 0], dist: 4.5, alto: -0.1, az: 6, desdeAz: -50, golpe: 7, fov: 44, mano: 1 }); dof = { at: [0, 1.4, 0], cInf: 10 };
  } else if (k === 2) { // campeón a los cuarenta: levanta la copa
    W.est.anim(ff, { festejo: 1 }); W.tab.marcador("FINAL", "LOCAL", "VISITA", "2 - 1"); W.conf[0].visible = true; W.conf[0].anim(ff); const G0 = w("campeón") - 8;
    const c = E.cara(ff, [[a, "orgullo"], [G0, "grito"], [G0 + 26, "feliz"]]), g = E.mezclaGestos(v(11, 0.5), E.gesto(ff, G0, "festejo", { alto: 0.32 }));
    [[ALBO(7, 0), 31, -0.86], [ALBO(10, 1), 32, 0.9]].forEach(([o, sd, x], i) => { const h = E.mezclaGestos(v(sd, 0.5), E.gesto(ff, a + 4 + 5 * i, "festejo", { alto: 0.35 })); actors.push(carta(o, sd, x, FZ + 3.3, h, { s: 0.94 }, { expr: i ? "grito" : "feliz", brazos: i ? ["celebra", "celebra"] : ["puno", "aplaude"] })); });
    actors.push(carta(V_CLUB, 11, 0, FZ + 4.4, masSq(g, c), {}, { ...conCara(c, ff, 11), prop: "trofeo", brazos: [ff < G0 ? "jarra" : "puno", null] }));
    cam = E.golpeCam(toma("orbita", ff, a, b, { at: [0.1, 1.72, FZ + 4.4], dist: 4.6, alto: -0.4, az: 0, giro: 18, fov: 44, mano: 0.8 }), ff, [[G0 + 8, 0.4]]); dof = { at: [0, 1.5, FZ + 4.4], cInf: 10 };
  } else if (k === 3) { // Cabo Verde: el dron baja a la calle, un niño domina la pelota
    light = "tarde"; shadow = [0, 0, 0, 12]; W.bola.visible = true; const h = (t / 15) % 1, n = E.mezclaGestos(v(11, 0.4), { bob: 0.05 * Math.abs(Math.sin(Math.PI * t / 15)) });
    W.bola.position.set(0.25, 0.42 + 1.9 * h * (1 - h) * 1.4, 0.62); W.bola.rotation.set(t * 0.25, 0, 0); actors.push(carta(NINO, 11, 0, 0.4, n, {}, { expr: "feliz", brazos: ["explica", "explica"], look: 0.3 }));
    actors.push(carta(ABUELO, 41, 3.3, -3.7, v(41), { y: 0.16, s: 0.88 }, { expr: "smile", brazos: ["jarra", "cae"] })); actors.push(carta(ABUELA, 42, 2.2, -3.6, v(42), { y: 0.16, s: 0.82 }, { expr: "smile", brazos: ["cae", "corazon"] }));
    cam = toma("dron", ff, a, b - 6, { at: [0.35, 1.1, 0.2], dist: 4.4, alto: 0.35, az: 8, desde: { dist: 25, alto: 10, az: -24 }, fov: 46 });
  } else if (k === 4) { // los más grandes lo molestan
    light = "tarde"; shadow = [0, 0, 0, 9]; W.bola.visible = true; const c = E.cara(ff, [[a, "nervous"], [w("molestaban"), "triste"]]);
    const q = E.smooth((ff - a - 6) / 10); W.bola.position.set(0.8, 1.95 + 0.35 * q + 0.05 * Math.sin(t / 4), 0.35);
    [[G1, 21, -0.78, -0.3], [G3, 23, 0.1, -0.95], [G2, 22, 0.8, -0.2]].forEach(([o, sd, x, z], i) => { const g = E.mezclaGestos(v(sd, 0.4), E.gesto(ff, a + 2 + 4 * i, "risa", { dur: 90 })); actors.push(carta(o, sd, x, z, g, { s: 1.0 }, { expr: i === 1 ? "picaro" : "laugh", brazos: i === 2 ? ["arriba", "arriba"] : ["senala", "jarra"], look: i === 2 ? -0.6 : 0.3, facing: [0.4, 0, -0.4][i] })); });
    actors.push(carta(NINO, 11, -0.12, 0.75, masSq(E.mezclaGestos(v(11, 0.4), E.gesto(ff, w("molestaban") - 2, "niega")), c), {}, { ...conCara(c, ff, 11), brazos: ff < w("molestaban") ? ["arriba", "cae"] : ["cae", "cae"], look: 0.5 }));
    cam = toma("empuje", ff, a, b, { at: [0, 1.3, 0.2], dist: 5.0, alto: 0.15, az: -9, arco: 9, fov: 44, mano: 1 }); dof = { at: [0, 1.2, 0.5], cInf: 6 };
  } else if (k === 5) { // corre donde sus abuelos
    light = "tarde"; shadow = [2, 0, 0, 10]; const f1 = w("abuelos") - 2, u = E.clamp01((ff - a) / (f1 - a)), x = E.lerp(-2.6, 1.35, u), llega = ff >= f1;
    const c = E.cara(ff, [[a, "miedo"], [f1, "smile_closed"]]), ga = E.gesto(ff, f1 - 2, "sorpresa");
    actors.push(carta(ABUELA, 42, 2.05, -0.35, masSq(E.mezclaGestos(v(42, 0.5), ga), { sq: 0 }), { s: 0.88 }, { expr: llega ? "feliz" : "smile", brazos: llega ? ["abrazo", "cae"] : ["explica", "explica"], look: -0.6, facing: -0.4 }));
    actors.push(carta(ABUELO, 41, 2.85, -0.75, E.mezclaGestos(v(41, 0.5), E.gesto(ff, f1 + 4, "asiente")), { s: 0.94 }, { expr: "smile", brazos: ["jarra", "explica"], look: -0.6, facing: -0.4 }));
    if (llega) actors.push(carta(NINO, 11, 1.4, 0.1, masSq(E.gesto(ff, f1, "aterriza"), c), {}, { ...conCara(c, ff, 11), brazos: ["cae", "abrazo"], facing: 0.4, headTilt: 9 })); else actors.push(carta(NINO, 11, x, 0.1, {}, { side: true }, { mode: "corre", phase: t / 15, expr: "miedo" }));
    cam = toma("empuje", ff, a, b, { at: (q) => [E.lerp(-2.15, 2.1, E.clamp01((q - a) / (f1 - a))), 1.15, 0], dist: 5.0, alto: 0.2, az: 6, arco: 6, fov: 44, mano: 0.9 }); dof = { at: [x, 1.1, 0.1], cInf: 6 };
  } else if (k === 6) { // Don Pancho muestra qué significa
    light = "tarde"; shadow = [60, 0, 1, 7]; const pt = w("abuelita", 1), tr = E.smooth((ff - pt + 3) / 9); W.trad.scale.set(Math.max(0.001, tr), 1, 1); W.trad.position.x = -1.05 * (1 - tr); W.trad.visible = tr > 0.01;
    const h = E.hablar(ff, WORDS, 4, { desde: a, hasta: b }), c = E.cara(ff, [[a, "atento"], [w("Vozinha") - 1, "feliz"], [pt, "guino"], [pt + 14, "picaro"]]), P = E.poses(ff, [[a, { brazos: ["cae", "explica"] }], [w("Vozinha") - 3, { brazos: ["arriba", "jarra"] }], [pt - 2, { brazos: ["arriba", "encoge"] }], [w("portugués"), { brazos: ["jarra", "explica"] }]]);
    const g = E.mezclaGestos(v(4, 0.4), h, { sq: P.sq + c.sq, bob: P.bob });
    actors.push(carta(E.DON_PANCHO, 4, 59.42, 1.35, g, { s: 0.86 }, { ...conCara(c, ff, 4), ceja: [h.ceja[0] + c.ceja[0], h.ceja[1] + c.ceja[1]], boca: h.boca, ...P.opts, headTilt: g.headTilt, look: 0.2 }));
    const n = E.mezclaGestos(v(11, 0.5), E.gesto(ff, pt, "asiente")); actors.push(carta(NINO, 11, 60.66, 1.2, n, {}, { expr: ff < pt ? "duda" : "smile", brazos: ff < pt ? ["cae", "menton"] : ["jarra", "jarra"], look: -0.5, facing: -0.3 }));
    cam = toma("empuje", ff, a, b, { at: [60.05, 1.72, 0.7], dist: 5.0, alto: 0.05, az: -5, arco: 9, fov: 44, mano: 0.7 }); dof = { at: [60, 1.5, 0.9], cInf: 4 };
  } else if (k === 7) { // el apodo a la camiseta
    light = "mediodia"; shadow = [0, 0, 0, 6]; const p = w("camiseta") - 5, g0 = E.back(E.prog(ff, a + 3, a + 17), 1.3); W.cam.position.y = 1.72 + 0.5 * (1 - g0); W.cam.rotation.set(0, 0.35 * (1 - g0) + 0.06 * Math.sin(t / 9), 0.05 * Math.sin(t / 7) * Math.exp(-t / 40));
    const c = E.cara(ff, [[a, "duda"], [w("apodo") - 2, "picaro"], [p, "orgullo"]]), g = E.mezclaGestos(v(11, 0.4), E.gesto(ff, p, "asiente"));
    actors.push(carta({ ...V_MUNDIAL, numero: null, jacket: "#e9e6dc", guantes: null, medias: "#f4f2ec", short: "#1f5a30" }, 11, 0.82, -0.05, masSq(g, c), { s: 0.94 }, { ...conCara(c, ff, 11), brazos: ff < p ? ["arriba", "menton"] : ["senala", "puno"], look: -0.6, facing: -0.35 }));
    cam = E.golpeCam(toma("empuje", ff, a, b, { at: [0.22, 1.5, -0.4], dist: 4.5, alto: 0.05, az: -10, arco: 10, fov: 44, mano: 0.7 }), ff, [[p + 4, 0.35]]); dof = { at: [0.4, 1.5, -0.4], cInf: 8 };
  } else if (k === 8) { // llega al Mundial con la maleta... y sin club
    W.est.anim(ff, { ola: 0.7, festejo: 0.1 }); W.tab.marcador("MUNDIAL 2026", "ESPAÑA", "C. VERDE", "0 - 0"); const q = w("sin") - 4, m = E.paso(ff, a - 20, q - 2, 1.25, 1.9), c = E.cara(ff, [[a, "asombro"], [q, "nervous"], [q + 13, "triste"]]);
    const g = E.mezclaGestos(v(11, m.anda ? 0.3 : 0.6), E.gesto(ff, q + 4, "niega"), { sq: m.sq, roll: m.roll }), z = FZ + 11 + m.dist;
    actors.push(carta(V_TERNO, 11, 0, z, masSq(g, c), {}, { ...conCara(c, ff, 11), mode: m.anda ? "stroll" : "stand", phase: m.phase, prop: "maleta", brazos: ff > q ? ["encoge", null] : null }));
    cam = toma("dron", ff, a, q + 6, { at: [0, 1.45, FZ + 14.4], dist: 3.6, alto: -0.1, az: 3, desde: { dist: 17, alto: 3.2, az: -20 }, fov: 45, mano: 0.8 }); shadow = [0, 0, FZ + 14, 10]; dof = { at: [0, 1.4, z], cInf: 7 };
  } else if (k === 9) { // al frente, tres delanteros de rojo
    W.est.anim(ff, { ola: 0.4, festejo: 0.2 }); W.tab.marcador("MUNDIAL 2026", "ESPAÑA", "C. VERDE", "0 - 0"); W.bola.visible = true; W.bola.position.set(0.05, 0.17, FZ + 11.6);
    [[0, -0.74, -0.3], [1, 0.03, 0.7], [2, 0.8, -0.3]].forEach(([i, x, z]) => { const p = a + 3 + 3 * i, g = E.mezclaGestos(v(50 + i, 0.5), E.gesto(ff, p, "asiente")); actors.push(carta(ROJO([7, 19, 10][i], i), 50 + i, x, FZ + 10 + z, g, { s: 1.03 }, { expr: ["stern", "concentrado", "stern"][i], brazos: [["cruzados", "cruzados"], ["jarra", "jarra"], ["puno", "cae"]][i] })); });
    cam = toma("empuje", ff, a, b, { at: [0.05, 1.45, FZ + 10.4], dist: 4.7, alto: -0.62, az: 10, arco: -9, fov: 46, mano: 1.1 }); shadow = [0, 0, FZ + 10, 9]; dof = { at: [0, 1.4, FZ + 10.5], cInf: 10 };
  } else if (k === 10) { // siete atajadas: tres manotazos seguidos, con corte en cada uno
    W.est.anim(ff, { ola: 0, festejo: 0.6 }); W.tab.marcador("MUNDIAL 2026", "ESPAÑA", "C. VERDE", "0 - 0"); W.bola.visible = true;
    const i = Math.round(f) < (A3[0] + A3[1]) / 2 ? 0 : Math.round(f) < (A3[1] + A3[2]) / 2 ? 1 : 2, H = A3[i], d = [1, -1, 1][i];
    if (i < 2) { const g = E.gesto(ff, H - 18, "vuela", { dir: d, largo: 1.3, alto: 0.5, dur: 22 }); vuelo(ff, H - 14, H, [-1.4 * d, 0.5, FZ + 8], [2.15 * d, 1.5, FZ + 0.95], 0.3, [3 * d, 2, 4]); actors.push(carta(V_MUNDIAL, 11, 0, FZ + 0.7, g, {}, { expr: "grito", look: 0.6 * d, brazos: ["vuela", "vuela"] })); }
    else { const g = E.gesto(ff, H - 13, "salto", { alto: 0.55 }); vuelo(ff, H - 14, H, [0.6, 0.4, FZ + 9], [0.05, 2.6, FZ + 0.95], 0.2, [0.4, 4, 3.5]); actors.push(carta(V_MUNDIAL, 11, 0, FZ + 0.7, g, {}, { expr: "grito", brazos: ["celebra", "celebra"] })); }
    cam = E.golpeCam(toma("empuje", ff, a, b, { at: i < 2 ? [1.0 * d, 1.25, FZ + 0.7] : [0, 1.7, FZ + 0.7], dist: [5.6, 5.2, 4.6][i], alto: -0.35, az: [-14, 16, 0][i], fov: 46, mano: 1.1 }), ff, A3.map((q) => [q, 0.6])); dof = { at: [0, 1, FZ + 0.7], cInf: 8 };
  } else if (k === 11) { // cero goles
    W.est.anim(ff, { festejo: 0.9 }); W.tab.marcador("FINAL", "ESPAÑA", "C. VERDE", "0 - 0"); const c = E.cara(ff, [[a, "grito"], [a + 22, "orgullo"]]), g = E.gesto(ff, a, "festejo", { alto: 0.35 });
    actors.push(carta(V_MUNDIAL, 11, 0.45, FZ + 3.2, masSq(g, c), {}, { ...conCara(c, ff, 11), brazos: ["puno", "puno"] })); actors.push(carta(ROJO(7, 0), 50, -0.95, FZ + 3.6, E.mezclaGestos(v(50, 0.5), E.gesto(ff, a + 4, "niega")), {}, { expr: "shock", brazos: ["cabeza", "cabeza"], headTilt: 6 }));
    cam = toma("grua", ff, a, b, { at: [-0.1, 2.35, FZ + 3.2], dist: 5.4, alto: -1.6, sube: 0.5, az: 4, fov: 50, mano: 0.8 }); shadow = [0, 0, FZ + 3, 9];
  } else if (k === 12) { // de cincuenta mil a millones
    W.est.anim(ff, { ola: 0.6, festejo: 0.3 }); W.tab.marcador("MUNDIAL 2026", "ESPAÑA", "C. VERDE", "0 - 0"); W.fono.visible = true; W.fono.position.set(0.5, 0.02, FZ + 9.2); W.fono.rotation.set(0, -0.12 + 0.05 * Math.sin(t / 12), 0);
    const f0 = w("seguidores"), f1 = w("millones") + 2, fe = Math.round(ff), u = E.clamp01((fe - f0) / (f1 - f0)), n = Math.round(50000 * Math.pow(140, u) / 1000) * 1000, txt = n < 2e6 ? n.toLocaleString("es-CL") : "+" + Math.floor(n / 1e6) + " MILLONES";
    W.fono.pantalla(txt + Math.round((fe - a) / 3) % 4, (g, x, y) => A.pantallaViral(g, x, y, { numero: txt, texto: "SEGUIDORES", late: 1 + 0.12 * Math.abs(Math.sin((fe - a) / 5)), a: "#2f8fd0", b: "#23305e" }));
    const h = E.hablar(ff, WORDS, 4, { desde: a, hasta: b }), c = E.cara(ff, [[a, "atento"], [f0, "asombro"], [f1 - 4, "shock"]]), P = E.poses(ff, [[a, { brazos: ["cae", "senala"] }], [w("cincuenta") - 3, { brazos: ["jarra", "senala"] }], [f1 - 8, { brazos: ["cabeza", "cabeza"] }]]);
    const g = E.mezclaGestos(v(4, 0.4), h, E.gesto(ff, f1 - 6, "sorpresa"), { sq: P.sq + c.sq, bob: P.bob });
    actors.push(carta(E.DON_PANCHO, 4, -0.66, FZ + 9.7, g, { s: 0.92 }, { ...conCara(c, ff, 4), ceja: [h.ceja[0] + c.ceja[0], h.ceja[1] + c.ceja[1]], boca: h.boca, ...P.opts, headTilt: g.headTilt, look: 0.6 }));
    cam = E.golpeCam(toma("empuje", ff, a, b, { at: [0.05, 1.6, FZ + 9.4], dist: 5.4, alto: 0, az: 5, arco: -8, fov: 44, mano: 0.8 }), ff, [[f1, 0.5]]); shadow = [0, 0, FZ + 9, 8]; dof = { at: [0, 1.5, FZ + 9.5], cInf: 10 };
  } else if (k === 13) { // la firma: conferencia con flashes
    light = "mediodia"; shadow = [0, 0, 0, 7]; const c = E.cara(ff, [[a, "orgullo"], [w("Colo-Colo") - 1, "feliz"]]), g = E.mezclaGestos(v(11, 0.5), E.gesto(ff, w("Colo-Colo") - 3, "festejo", { alto: 0.14 }));
    actors.push(carta({ ...V_CLUB, guantes: null }, 11, 0, -0.9, masSq(g, c), {}, { ...conCara(c, ff, 11), brazos: ff < w("Colo-Colo") - 3 ? ["cae", "explica"] : ["arriba", "puno"] }));
    flash = [4, 11, 19, 27].some((q) => Math.round(t) === q) ? 0.28 : 0; cam = toma("empuje", ff, a, b, { at: [0, 2.0, -1.2], dist: 4.7, alto: -0.1, az: -4, arco: 7, fov: 50, mano: 0.9 }); dof = { at: [0, 1.5, -0.9], cInf: 5 };
  } else if (k === 14) { // minuto 97: el tablero y el arquero
    W.est.anim(ff, { ola: 1, festejo: 0.15 }); const m = w("noventa"); W.tab.marcador(ff < m ? "8 NOV 2026" : "97'", "LOCAL", "VISITA", "2 - 1"); const g = E.mezclaGestos(E.gesto(ff, a, "baila", { per: 13 }), {}), c = E.cara(ff, [[a, "concentrado"], [m, "nervous"]]);
    actors.push(carta(V_CLUB, 11, 0, FZ + 1.2, { ...masSq(g, c), roll: g.roll * 0.5 }, {}, { ...conCara(c, ff, 11), brazos: ["abrazo", "abrazo"] }));
    cam = E.golpeCam(toma("dron", ff, a, b - 8, { at: [0, 2.7, FZ + 1.2], dist: 6.4, alto: -1.6, az: 0, desde: { dist: 40, alto: 12, az: -26 }, fov: 50, mano: 0.8 }), ff, [[m, 0.45]]); shadow = [0, 0, FZ + 3, 12];
  } else if (k === 15) { // el rival corre y remata
    W.est.anim(ff, { ola: 0.3, festejo: 0.1 }); W.tab.marcador("97'", "LOCAL", "VISITA", "2 - 1"); W.bola.visible = true; const zz = FZ + 12, kk = PATADA - 7, u = E.clamp01((ff - a) / (kk - a)), px = E.lerp(-5.2, -0.3, u), corre = ff < kk, L = kk - a;
    const g = E.gesto(ff, kk, "patea", { dir: 1 }); actors.push(carta(RIVAL, 12, px, zz, g, { side: true }, { mode: "corre", phase: corre ? t / 17 : L / 17 + 0.42 * E.smooth((ff - kk) / 9), expr: "concentrado", tilt: 0, headTilt: 0 }));
    const st = Math.max(0, ff - PATADA); W.bola.position.set(st ? 0.12 + st * 0.5 : Math.min(0.12, px + 0.55 + 0.25 * Math.sin(Math.PI * ((t / 13) % 1)) * (1 - E.smooth((u - 0.8) / 0.2))), 0.17 + st * 0.05, zz + 0.1); W.bola.rotation.set(0, 0, -t * 0.35 - st * 0.8);
    cam = E.golpeCam(toma("sigue", ff, a, b, { at: (q) => [E.lerp(-5.2, -0.3, E.clamp01((q - a) / (kk - a))) + 0.35, 1.2, zz], dist: 4.5, alto: 0.05, fov: 43 }), ff, [[PATADA, 0.4]]); shadow = [px, 0, zz, 9]; dof = { at: [px, 1.2, zz], cInf: 9 };
  } else if (k === 16) { // ¡la sacó!
    W.est.anim(ff, { festejo: E.smooth((ff - MANO - 3) / 8) }); W.tab.marcador("97'", "LOCAL", "VISITA", "2 - 1"); W.bola.visible = true; const g = E.gesto(ff, MANO - 20, "vuela", { dir: 1, largo: 1.5, alto: 0.42, dur: 24 }), c = E.cara(ff, [[a, "miedo"], [MANO - 8, "grito"]]);
    vuelo(ff, a - 6, MANO, [-1.4, 0.4, FZ + 11], [2.35, 1.42, FZ + 0.95], 0.5, [2.8, 2.4, 3.4]); actors.push(carta(V_CLUB, 11, 0, FZ + 0.7, masSq(g, c), {}, { ...conCara(c, ff, 11), look: 0.6, brazos: ["vuela", "vuela"] }));
    cam = E.golpeCam(toma("empuje", ff, a, b, { at: (q) => [0.3 + 1.2 * E.smooth((q - a) / (MANO - a)), 1.2, FZ + 0.7], dist: 5.3, alto: -0.35, az: 13, arco: -8, fov: 46, mano: 0.8 }), ff, [[MANO, 0.8]]); dof = { at: [1, 1, FZ + 0.7], cInf: 9 };
  } else if (k === 17) { // ¡campeón!
    W.est.anim(ff, { festejo: 1 }); W.tab.marcador("¡CAMPEÓN!", "LOCAL", "VISITA", "2 - 1"); W.conf[1].visible = true; W.conf[1].anim(ff); const g = E.gesto(ff, a - 2, "festejo", { alto: 0.45 });
    [[ALBO(7, 0), 31, -0.82], [ALBO(10, 1), 32, 0.86]].forEach(([o, sd, x], i) => actors.push(carta(o, sd, x, FZ + 3.2, E.gesto(ff, a + 3 * i, "festejo", { alto: 0.4 }), {}, { expr: "grito", brazos: ["celebra", "celebra"] })));
    actors.push(carta(V_CLUB, 11, 0, FZ + 4, g, {}, { expr: "grito", brazos: ["puno", "puno"] })); cam = E.golpeCam(toma("empuje", ff, a, b, { at: [0, 1.6, FZ + 4], dist: 4.7, alto: -0.4, az: -12, arco: 12, fov: 45, mano: 1.2 }), ff, [[a + 1, 0.5]]); dof = { at: [0, 1.4, FZ + 4], cInf: 10 };
  } else { // remate: Don Pancho en la cancha y el estadio entero detrás
    const ult = k === 19, U = w("entero"); W.est.anim(ff, { ola: ult ? 0 : 1, festejo: ult ? 1 : 0.25 }); W.tab.marcador("VOZINHA", "LOCAL", "VISITA", "2 - 1"); if (ult) { W.conf[2].visible = true; W.conf[2].anim(ff); }
    const h = E.hablar(ff, WORDS, 4, { desde: a }), c = E.cara(ff, ult ? [[a, "asombro"], [U - 2, "picaro"]] : [[a, "atento"], [w("apodos") - 1, "duda"], [w("día") - 2, "picaro"]]);
    const P = E.poses(ff, ult ? [[a, { brazos: ["celebra", "celebra"] }], [U - 3, { brazos: ["jarra", "senala"] }]] : [[a, { brazos: ["cae", "senala"] }], [w("apodos") - 3, { brazos: ["encoge", "encoge"] }], [w("día") - 3, { brazos: ["jarra", "explica"] }]]);
    const g = E.mezclaGestos(v(4, 0.4), h, { sq: P.sq + c.sq, bob: P.bob });
    actors.push(carta(E.DON_PANCHO, 4, ult ? -0.72 : -0.3, FZ + 9, g, { s: 0.95 }, { ...conCara(c, ff, 4), ceja: [h.ceja[0] + c.ceja[0], h.ceja[1] + c.ceja[1]], boca: h.boca, ...P.opts, headTilt: g.headTilt, look: 0 }));
    const vg = ult ? E.gesto(ff, a, "festejo", { alto: 0.32 }) : v(11, 0.6); actors.push(carta(V_CLUB, 11, ult ? 0.68 : 0.95, FZ + (ult ? 8.7 : 7.2), vg, {}, { expr: ult ? "feliz" : "orgullo", prop: "trofeo", brazos: [ult ? "puno" : "jarra", null] }));
    cam = ult ? E.golpeCam(toma("empuje", ff, a, b, { at: [0, 1.75, FZ + 8.9], dist: 5.0, alto: -0.35, az: 6, arco: -8, fov: 47, mano: 0.8 }), ff, [[U, 0.4]]) : toma("empuje", ff, a, b, { at: [0.1, 1.62, FZ + 8.8], dist: 4.0, alto: -0.1, az: -9, arco: 9, fov: 43, mano: 0.7 }); shadow = [0, 0, FZ + 9, 10]; dof = { at: [0, 1.5, FZ + 9], cInf: 9 };
  }
  return { cam, actors, fx, light, shadow, dof, flash };
}
