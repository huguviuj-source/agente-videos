// PARTE 3 (animador 3): planos 0 y 1 (el gancho), 14 (dron), 15 (¡corre!), 16 (el choque), 17 (la masa) y 18 (la vuelta).
import { E, O, M, S, PT, THREE, C, QUIEN, VECINOS, MALETA, CON_CALZON, LUZ_CALLE, w, s, carta, cr, vivo, vecino, corre, correVecino, son, boca, mano, malla, calle, living, LUZ_LIVING, fuegos, destello, maletaVacia, uva } from "./base.js";
import { Pen, bodySide, fxStars, fxBurst, fxPuff } from "/motor/web/toonbase.js";
export const PLANOS = [0, 1, 14, 15, 16, 17, 18];
const V3 = THREE.Vector3, L = E.lerp, c1 = E.clamp01, sm = E.smooth, PI = Math.PI, R = {};
const u01 = (f, a, b) => c1((f - a) / (b - a));
const mz = (p, q, u) => ({ pos: E.lerp3(p.pos, q.pos, u), look: E.lerp3(p.look, q.look, u), fov: L(p.fov, q.fov, u), roll: L(p.roll ?? 0, q.roll ?? 0, u) });
// ---- palabras
const DOCE2 = w("doce", 1), BOCA = w("boca"), CORRES = w("corres"), MALE1 = w("maleta", 0), VAC1 = w("vacía", 0);
const MAL2 = w("Maleta", 1), VAC2 = w("vacía", 1), VUELTA = w("vuelta"), MANZ = w("manzana"), CORRE = w("Corre"), CHOCA = w("chocas"), TODO = w("todo", 1), BARRIO = w("barrio"), VACS = w("vacías"), VUEL = w("Vuelve"), TODA = w("toda"), FAM = w("familia");

// ---------------------------------------------------------------- cartas que corren de frente (dibujo "march" acelerado) con su maleta
const PER = 16; // cuadros por ciclo: pisa cada 8
const trote = (f, k, per = PER) => { const q = ((f / per + k) % 1 + 1) % 1, a = Math.abs(Math.sin(2 * PI * q)); return { q, g: { bob: 0.1 * a, sq: 0.05 * a - 0.035, roll: 0.05 * Math.sin(2 * PI * q), headTilt: 5 * Math.sin(2 * PI * q + 0.9), tilt: 3 * Math.sin(2 * PI * q) } }; };
/** de frente, hacia la cámara */
const frente = (quien, f, x, z, opts = {}, o = {}, ropa = null) => { const sd = QUIEN[quien][1], t = trote(f, quien === "nico" ? 0 : E.hash(sd, 2)); return carta(quien, x, z, { ...t.g, blink: E.blinkAt(f, sd) }, { mode: "march", stride: 1, phase: t.q, prop: "maleta", objeto: { color: MALETA[quien] }, ...opts }, o, quien === "nico" ? { ...CON_CALZON, ...(ropa ?? {}) } : ropa); };
const vfrente = (i, f, x, z, opts = {}, o = {}) => { const t = trote(f, E.hash(i, 5), 15 + (i % 4)); return vecino(i, x, z, { ...t.g, blink: E.blinkAt(f, i + 41) }, { mode: "march", stride: 1, phase: t.q, prop: "maleta", expr: ["grin", "feliz", "laugh", "grito", "asombro"][i % 5], ...opts }, { ...o, seed: 41 + i }); };
const nicoLado = (f, x, z, opts = {}, o = {}) => corre("nico", f, f, x, z, 1, 0, opts, o, CON_CALZON);
/** dónde está la mano que lleva la maleta en una carta de lado (la misma cuenta del motor) */
const cx1 = document.createElement("canvas").getContext("2d");
const manoLado = (c, cam, ad = 0.05) => { const p = new Pen(cx1), op = { ...c.opts, phase: Math.round((c.opts.phase ?? 0) * 24) / 24, prop: "maleta", p3: true, light: 0, seed: c.seed }; bodySide(p, c.outfit, op); const [X, Y, g] = p.mano, k = E.SU * c.s, a = Math.atan2(cam.pos[0] - c.x, cam.pos[2] - c.z), dx = (X - 300) * k * (c.mirror ? -1 : 1), dy = (1000 - Y) * k - 25 * k;
  return { p: new V3(c.x + Math.cos(a) * dx + Math.sin(a) * ad, (c.y ?? 0) + (c.bob ?? 0) + dy, c.z - Math.sin(a) * dx + Math.cos(a) * ad), g, a }; };

// ---------------------------------------------------------------- dibujos de efectos
/** polilla café con antenas; al = -1..1 aleteo */
const polilla = (x, y, z, W, f, rot = 0) => { const al = Math.round(Math.sin(Math.round(f) * 1.9) * 4) / 4; return { key: "poli" + al, cw: 300, ch: 240, x, y, z, w: W, h: W * 0.8, center: true, lit: false, rot, fx: (p) => { for (const q of [-1, 1]) { const k = 0.45 + 0.55 * Math.abs(al), X = (d) => 150 + q * d * k, up = -26 * al; p.poly([[X(8), 112], [X(60), 40 + up], [X(128), 34 + up], [X(136), 78 + up], [X(92), 126], [X(12), 134]], "#c79a63", 7); p.poly([[X(8), 128], [X(84), 130], [X(88), 176], [X(48), 200], [X(10), 160]], "#a87a48", 7); p.ell(X(98), 78 + up * 0.8, 15 * k, 15, "#5a3a20", 0); p.ell(X(98), 78 + up * 0.8, 7 * k, 7, "#f2ddb0", 0); p.ell(X(56), 162, 9 * k, 9, "#5a3a20", 0); p.stroke([[150 + q * 6, 82], [150 + q * 18, 52], [150 + q * 34, 40]], 5); }
  p.ell(150, 134, 15, 48, "#8a6238", 6); p.ell(150, 84, 17, 16, "#a87a48", 6); p.dot(143, 81, 4.5); p.dot(157, 81, 4.5); } }; };
/** gorra o sombrero que sale volando */
const gorro = (tipo, col, x, y, z, W, rot) => ({ key: "gorro" + tipo + col, cw: 360, ch: 240, x, y, z, w: W, h: W * 0.667, center: true, lit: false, rot, fx: (p) => { if (tipo === "gorra") { p.poly([[70, 150], [78, 92], [120, 54], [180, 44], [236, 60], [268, 104], [274, 150]], col, 10); p.poly([[250, 136], [330, 146], [344, 166], [270, 170], [70, 162], [68, 146]], E.shadeHex(col, 0.7), 10); p.ell(178, 44, 12, 8, col, 7); p.stroke([[172, 52], [164, 100], [166, 146]], 5, "rgba(0,0,0,0.25)"); } else { p.ell(180, 164, 160, 32, col, 10); p.poly([[104, 160], [112, 76], [146, 58], [214, 58], [248, 76], [256, 160]], col, 10); p.band([[104, 144], [256, 144]], "#2a1d18", 22, 5); } } });
const puff = (x, y, z, W, t, col) => ({ key: "pf" + Math.round(t * 16) + (col ?? ""), cw: 400, ch: 300, fx: (p, g) => S.fxPolvo(p, g, c1(t), 3, col ?? [206, 204, 226]), x, y, z, w: W, h: W * 0.75, soft: true, lit: false });
/** fuegos artificiales para una cámara que mira hacia -x */
const fuegosX = (f, x, o) => fuegos(f, { centro: [0, o.y ?? 16, 0], ...o }).map((e) => ({ ...e, x: x + e.z * 2, z: (o.z ?? 0) + e.x }));
const estrellas = (x, y, z, W, f) => ({ key: "estr" + (((Math.round(f) % 24) + 24) % 24), cw: 420, ch: 210, fx: (p) => fxStars(p, (Math.round(f) % 24) / 24), x, y, z, w: W, h: W / 2, center: true, lit: false });

// ---------------------------------------------------------------- la ruta de la manzana (plano 14): rectángulo de esquinas redondas por el eje de las calles
const RUTA = (() => { const x0 = -26, x1 = 26, z0 = 0, z1 = -42, r = 4, P = [], arc = (cx, cz, a0) => { for (let i = 0; i <= 10; i++) { const a = a0 - (i / 10) * PI / 2; P.push([cx + r * Math.cos(a), cz + r * Math.sin(a)]); } };
  P.push([-1.35, z0]); arc(x1 - r, z0 - r, PI / 2); arc(x1 - r, z1 + r, 0); arc(x0 + r, z1 + r, -PI / 2); arc(x0 + r, z0 - r, -PI); P.push([-1.35, z0]);
  const D = [0]; for (let i = 1; i < P.length; i++) D.push(D[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const T = D[D.length - 1];
  const en = (d) => { d = ((d % T) + T) % T; let i = 1; while (i < D.length - 1 && D[i] < d) i++; const u = (d - D[i - 1]) / Math.max(1e-6, D[i] - D[i - 1]), dx = P[i][0] - P[i - 1][0], dz = P[i][1] - P[i - 1][1]; return { x: L(P[i - 1][0], P[i][0], u), z: L(P[i - 1][1], P[i][1], u), a: Math.atan2(-dz, dx) }; }; return { T, en }; })();
/** ficha vista desde arriba: cabeza, hombros, piernas que corren y maleta. Mira hacia la derecha del dibujo */
const ficha = (i, polera, pelo, mal, x, z, a, W, f) => { const k = Math.round(Math.sin(f * 0.9 + i) * 3) / 3; return { key: `fic${polera}${pelo}${mal}${k}`, cw: 300, ch: 300, x, y: 1.2, z, w: W, h: W, flat: true, center: false, lit: false, rot: a, fx: (p) => { p.ell(150, 150, 118, 118, "rgba(255,255,255,0.92)", 0); p.line([[150, 122], [150 + 60 * k, 118]], "#26324e", 20, true); p.line([[150, 178], [150 - 60 * k, 182]], "#26324e", 20, true); p.ell(150, 150, 38, 74, polera, 9); p.poly([[118, 226], [204, 226], [204, 282], [118, 282]], mal, 9); p.stroke([[146, 226], [146, 212], [176, 212], [176, 226]], 9); p.ell(158, 150, 44, 44, pelo, 9); p.ell(172, 134, 12, 8, "rgba(255,255,255,0.3)", 0); } }; };

// ---------------------------------------------------------------- escena
const FAMI = ["nico", "nina", "mama", "papa", "abuela"], FMAS = [["nico", 0.0], ["mama", -1.02], ["papa", 1.02]];
export const CUES = [
  { t: 0, k: "bombo", g: 0.8 }, { t: s(8), k: "bombo_aro", g: 0.5 }, { t: s(DOCE2 - 2), k: "poncho", g: 0.6 }, { t: s(BOCA - 2), k: "corcho", g: 0.8 },
  { t: s(C[1] + 1), k: "arrastre", d: 0.55, g: 0.7 }, { t: s(MALE1 - 1), k: "cajon", g: 0.8 }, { t: s(VAC1 - 2), k: "clic", g: 0.7 }, { t: s(VAC1 + 1), k: "carreta", d: 0.5, g: 0.45 },
  { t: s(VAC2 + 3), k: "soplido", d: 0.8, g: 0.6 }, { t: s(VUELTA), k: "charango", g: 0.6 }, { t: s(MANZ + 8), k: "espuela", g: 0.6 },
  { t: s(CORRE - 1), k: "patada", g: 0.9 }, { t: s(CORRE + 6), k: "tormento", g: 0.6 }, { t: s(CORRE + 14), k: "tormento", g: 0.5, p: 0.4 },
  { t: s(CHOCA - 1), k: "derrumbe", d: 0.9, g: 0.9 }, { t: s(CHOCA + 5), k: "lazo", g: 0.5 }, { t: s(TODO), k: "publico", d: 0.9, g: 0.4 },
  { t: s(C[17] + 2), k: "arrastre", d: 1.0, g: 0.35 }, { t: s(VACS - 1), k: "prensa", g: 0.7 }, { t: s(VACS + 4), k: "vibra", d: 0.4, g: 0.35 },
  { t: s(C[18] + 2), k: "arrastre", d: 0.4, g: 0.35 }, { t: s(FAM), k: "palma", g: 0.9 }];
export function build() {
  R.mv = maletaVacia({ s: 1.5 }); R.uvas = [0, 1, 2].map(() => uva({ s: 2.6 }));
  R.m17 = [MALETA.nico, MALETA.mama, MALETA.papa, "#e0a030", "#4aa0c8", "#c03a8a", "#f0a030"].map((color) => maletaVacia({ color, s: 0.8 })); R.m17.forEach((G) => { G.rotation.order = "YXZ"; });
  R.vuelan = ["#e0a030", "#2e8b57", "#6b4424", "#c0392b", "#4aa0c8", "#c03a8a", "#d8322c"].map((color, i) => (i % 2 ? O.maleta({ color, s: 0.8 }) : maletaVacia({ color, s: 0.7 }))); R.vuelan.forEach((G) => E.root.add(G));
  // ruta: rayas luminosas y flecha
  R.ruta = new THREE.Group(); E.root.add(R.ruta); const mr = E.brillo("#ffd21f", 2.2, true), bo = E.brillo("#fff6d0", 1.2, true); R.n = Math.floor(RUTA.T / 4.2); R.rayas = [...Array(R.n)].map((_, i) => { const q = RUTA.en((i + 0.5) * (RUTA.T / R.n)), m = malla(M.rc(2.6, 0.3, 1.25, 0.14, 3), mr, R.ruta, false); m.position.set(q.x, 0.5, q.z); m.rotation.y = q.a; return m; });
  const h = new THREE.Shape(); [[3.6, 0], [-1.2, 3.1], [-0.2, 0], [-1.2, -3.1]].forEach(([x, y], i) => h[i ? "lineTo" : "moveTo"](x, y)); const ge = (k) => new THREE.ExtrudeGeometry(h, { depth: 0.4, bevelEnabled: true, bevelSize: 0.25 + k, bevelThickness: 0.15, bevelSegments: 3 }).rotateX(-PI / 2); R.fle = new THREE.Group(); E.root.add(R.fle); malla(ge(0), E.brillo("#ff5a3c", 1.8, true), R.fle, false).position.y = 1.4; malla(ge(0.45), bo, R.fle, false).position.y = 0.9;
  const gr = { color: ["#b9b4c8", "#a49fb8", "#d2cede"], grano: 0.2 };
  R.fren = PT.particulas("polvo", { ...gr, en: [9.6, 0.05, 0], f0: C[1] + 2, n: 70, dur: 12, fuerza: 0.8, zona: [0.5, 0.05, 0.5] });
  R.cae = PT.particulas("polvo", { ...gr, en: [10.5, 0.05, 0], f0: MALE1, n: 50, fuerza: 0.6, zona: [0.6, 0.03, 0.4] });
  R.sale = PT.particulas("polvo", { ...gr, en: [-1.35, 0.2, -7.9], f0: CORRE, n: 90, dur: 16, fuerza: 1.1, zona: [1.0, 0.1, 0.5] });
  R.choq = PT.particulas("polvo", { ...gr, en: [26, 0.5, 0.1], f0: CHOCA - 1, n: 130, dur: 5, fuerza: 1.5, tam: 0.8, zona: [0.4, 0.5, 0.3] });
  R.pap = PT.particulas("papelitos", { en: [0, 0, -5], zona: [6, 4.5, 4], n: 260, f0: C[18] - 60, suelo: 0.17, tam: 0.06 });
}
export function mostrar(k) { void k; for (const o of [R.mv, R.ruta, R.fle, R.fren, R.cae, R.sale, R.choq, R.pap, ...R.uvas, ...R.m17, ...R.vuelan]) o.visible = false; }

const LUZ_X = { ...LUZ_CALLE, sunAz: 66, sunEl: 38 };
export function frame(k, f, a, b) { return [plano0, plano1][k]?.(f, a, b) ?? { 14: plano14, 15: plano15, 16: plano16, 17: plano17, 18: plano18 }[k](f, a, b); }

// ---------------------------------------------------------------- 0: corre hacia la cámara con la boca llena
const V0 = 0.125, NX = (f) => 0.2 + V0 * f, AZ0 = 82; // metros por cuadro
const gradoCam = (x, z, d, az, y, ly, fov, roll = 0) => { const q = (az * PI) / 180; return { pos: [x + d * Math.sin(q), y, z + d * Math.cos(q)], look: [x, ly, z], fov, roll }; };
const FIESTA = [[-7.5, 1.7, 8], [-6.2, -0.5, 10], [-4.6, 1.35, 2], [-3.3, -1.25, 1], [-2.6, 0.95, 7], [-2.2, -1.12, 4], [1.6, 1.2, 9], [3.4, -1.05, 5], [5.2, 1.2, 3], [6.9, -1.1, 0], [8.2, 1.3, 11]];
const fiesta = (f, xm) => FIESTA.filter(([x]) => x < xm).map(([x, z, i], j) => { const h = ((f + j * 5) % 18) / 18; return vecino(i, x, z, { bob: 0.22 * Math.sin(PI * c1(h * 1.6)), sq: 0.05 * Math.sin(2 * PI * h), headTilt: 7 * Math.sin(f / 5 + j), blink: 0 }, { brazos: j % 3 ? "celebra" : "puno", expr: ["laugh", "feliz", "grin", "asombro"][j % 4] }); });
function plano0(f) { calle().anim(f, { hora: [0, 5, 0] });
  const x = NX(f), z = 0.12 * Math.sin(f / 9), ac = E.back(u01(f, DOCE2 - 4, DOCE2 + 5), 1.2), q = f - BOCA + 1; // ac: acercamiento
  const reb = q < 0 ? 0 : son(q, 0.9, 6), late = 0.06 * Math.sin((2 * PI * f) / 8), r2 = f < DOCE2 ? 0 : 0.16 * son(f - DOCE2, 0.8, 6);
  const infla = q < 0 && q > -9 ? 0.12 * sm((q + 9) / 7) : 0, ch = [0.98 + late + r2 + infla + 0.16 * reb, 0.98 - late - r2 + infla - 0.22 * reb].map((v) => Math.round(v * 40) / 40);
  const n = frente("nico", f, x, z, { ...cr(f, 37, [[-9, "shock"], [BOCA + 7, "miedo"]]), blink: 0, cachetes: ch, look: 0.4 * Math.sin(f / 7), nod: 0 });
  let cam = gradoCam(x, z * 0.6, L(2.45, 1.72, ac) - 0.1 * u01(f, 0, 30), AZ0 - 6 * Math.sin(f / 40), L(1.12, 1.2, ac), L(0.98, 1.12, ac), 42, 0.03 * Math.sin(f / 16 * PI));
  cam = E.golpeCam(E.enMano(cam, f, 1.2), f, [...[...Array(10)].map((_, i) => [i * 8 - 1, 0.28]), [DOCE2, 0.55], [BOCA - 1, 0.6]]);
  // uvas que se escapan hacia la cámara
  const bo = boca(n, cam, 0.1), P = new V3(...cam.pos); R.uvas.forEach((G, i) => { const t = (q - i * 2.5) / 13; G.visible = t > 0 && t < 1; if (!G.visible) return; const A = 0.93 * t, e = bo.clone().lerp(P, A); e.y += [0.2, 0.1, 0.3][i] * Math.sin(PI * t) * (1 - 0.5 * t) + [0.02, -0.08, -0.03][i] * t; e.z += [0.02, -0.1, 0.12][i] * t * (1 - 0.3 * t); G.position.copy(e); G.rotation.set(f * 0.5 + i, f * 0.3, i); G.scale.setScalar(2.6); });
  return { cam, light: LUZ_X, color: "vivo", shadow: [x, 0, 0, 4], dof: { at: [x, 1.1, 0], cInf: 4 }, actors: [n, ...fiesta(f, x + 1.6)], blur: 3,
    fx: [...fuegosX(f + 20, -26, { y: 12, z: -5, ancho: 17, alto: 9, cada: 5, w: 11 }), ...[0, 1].map((i) => { const t = ((f + i * 8) % 16) / 16; return puff(x - 0.25 - 0.04 * t * 16, 0, z + (i ? 0.25 : -0.25), 0.5 + 0.5 * t, t); })] }; }

// ---------------------------------------------------------------- 1: frenazo y maleta vacía
function plano1(f, a) { calle().anim(f, { hora: [0, 5, 0] }); const t = f - a, fr = E.easeOut(t / 13), X1 = 9.7, x = L(NX(a), X1, fr), suelta = MALE1 - 6, cy = u01(f, suelta, MALE1), ab = E.back(u01(f, VAC1 - 3, VAC1 + 3), 1.6);
  const quieto = t >= 11, P = E.poses(f, [[0, { brazos: ["celebra", "cae"], headTilt: -6 }], [CORRES - 1, { brazos: ["encoge", "cae"], headTilt: 8 }], [suelta - 4, { brazos: ["cae", "celebra"], headTilt: -8 }], [suelta + 2, { brazos: ["explica", "explica"], headTilt: 5 }], [VAC1 + 4, { brazos: "encoge", headTilt: 11 }]], 5);
  const g = E.mezclaGestos(vivo(f, "nico", 0.4), { headTilt: P.opts.headTilt, sq: P.sq - 0.12 * (1 - fr) + 0.05 * son(t - 11, 0.6, 6) * (t > 11 ? 1 : 0), bob: P.bob, roll: -0.2 * Math.sin(PI * c1(t / 14)) }, E.gesto(f, VAC1 - 7, "sorpresa"), { bob: 0.05 * Math.sin(PI * u01(f, VAC1 + 4, VAC1 + 11)) });
  const mira = f < CORRES + 4 ? 0 : f < suelta ? 0.8 : f < VAC1 + 6 ? 0 : 0;
  const n = carta("nico", x, 0, g, { ...cr(f, 37, [[-9, "miedo"], [CORRES, "duda"], [MALE1 + 1, "atento"], [VAC1 - 4, "shock"], [VAC1 + 7, "duda"]]), brazos: P.opts.brazos, cachetes: [1 + 0.1 * son(t - 10, 0.8, 7), 1 - 0.1 * son(t - 10, 0.8, 7)].map((v) => Math.round(v * 40) / 40), look: mira, ...(f < suelta ? { prop: "maleta", objeto: { color: MALETA.nico } } : {}) }, {}, CON_CALZON);
  const c0 = gradoCam(x, 0, 3.3, 80, 1.05, 0.92, 44, 0.05 * (1 - fr)), c2 = gradoCam(X1 + 0.35, 0, 2.75, 86, 1.62, 0.78, 45), c3 = gradoCam(X1 + 0.35, 0, 2.5, 90, 1.7, 0.73, 46); let cam = mz(mz(c0, c2, sm(u01(f, suelta - 4, MALE1 + 2))), c3, sm(u01(f, VAC1 - 4, C[2])));
  cam = E.golpeCam(E.enMano(cam, f, 0.8), f, [[a + 3, 0.5], [MALE1, 0.7], [VAC1 - 2, 0.3]]);
  const G = R.mv; G.visible = f >= suelta; if (G.visible) { const re = f > MALE1 ? 0.07 * Math.abs(Math.sin((f - MALE1) * 0.5)) * Math.exp(-(f - MALE1) / 4) : 0; G.scale.setScalar(L(0.9, 1.5, cy)); G.position.set(L(x + 0.1, X1 + 0.95, cy), L(0.62, 0.01, cy * cy) + 0.3 * Math.sin(PI * cy) + re, L(-0.42, 0, cy)); G.rotation.set(0, PI / 2 + 2.2 * (1 - cy), 0.5 * (1 - cy)); G.abre(ab * (1 + 0.05 * son(f - VAC1 - 3, 0.9, 5) * (f > VAC1 + 3 ? 1 : 0))); }
  R.fren.visible = true; R.fren.anim(f); R.cae.visible = true; R.cae.anim(f);
  const fx = fuegosX(f + 20, -26, { y: 12, z: -5, ancho: 17, alto: 9, cada: 5, w: 11 }), v = u01(f, VAC1, C[2] + 3); if (v > 0) fx.push(polilla(X1 + L(0.95, 1.0, v), 0.25 + 0.98 * v + 0.04 * Math.sin(f * 0.8), 0.05 + 0.3 * Math.sin(v * 5.5), 0.24, f, 0.3 * Math.sin(f * 0.5)));
  return { cam, light: LUZ_X, color: "vivo", shadow: [x + 0.4, 0, 0, 3], dof: { at: [x + 0.4, 0.9, 0], cInf: 4 }, actors: [n, ...fiesta(f, x + 0.5)], fx, blur: (f > MALE1 - 7 && f < MALE1 + 4) || (f > VAC1 - 4 && f < VAC1 + 4) ? 5 : quieto ? 1 : 3 }; }

// ---------------------------------------------------------------- 14a: todavía en el living, Nico da vuelta la maleta y no cae nada
function maletaAdentro(f, a) { const V = living(), t = f - a, G = R.mv, X = 1.42, Z = 1.25, g = E.mezclaGestos(vivo(f, "nico", 0.4), { bob: 0.05 * Math.abs(Math.sin(t * 0.55)), sq: 0.04 * Math.sin(t * 1.1), headTilt: 6 * Math.sin(t * 0.5) }); V.mostrar(true); calle().mostrar(false); V.anim(f, { hora: [0, 0, 7] });
  const n = carta("nico", X, Z, g, { ...cr(f, 37, [[-9, "asombro"], [VAC2 - 1, "feliz"]]), brazos: "celebra" }, {}, CON_CALZON); R.ruta.visible = false; R.fle.visible = false;
  G.visible = true; G.scale.setScalar(1.1); G.position.set(X, 1.88 + g.bob + 0.03 * Math.sin(t * 1.1), Z + 0.3); G.rotation.order = "YXZ"; G.rotation.set(1.75 + 0.16 * Math.sin(t * 1.1), 0, 0.05 * Math.sin(t * 0.8)); G.abre(0.62 + 0.08 * Math.sin(t * 1.1));
  const q = (f - VAC2) / 14, fx = q > 0 ? [polilla(X + 0.42 * Math.sin(q * 5), 1.62 - 0.1 * q + 0.25 * q * q, Z + 0.55, 0.16, f, 0.3 * Math.sin(f * 0.5))] : [];
  return { cam: E.golpeCam({ pos: [X + 0.25 - 0.012 * t, 1.55, Z + 3.0 - 0.02 * t], look: [X, 1.5, Z], fov: 45 }, f, [[a + 2, 0.4], [VAC2, 0.4]]), light: LUZ_LIVING, color: "vivo", shadow: [X, 0, Z, 4], dof: { at: [X, 1.4, Z], cInf: 5 }, actors: [n], fx }; }

// ---------------------------------------------------------------- 14: la vuelta a la manzana desde el dron
function plano14(f, a, b) { calle().anim(f); const CORTE = VUELTA - 3; if (f < CORTE) return maletaAdentro(f, a); const t = f - a, e = L(0.86, 1, E.easeOut(u01(f, CORTE, CORTE + 9))), X = 1.5, sac = Math.max(0, 1 - e * 4), G = R.mv;
  const g = E.mezclaGestos(vivo(f, "nico", 0.4), { bob: 0.05 * Math.abs(Math.sin(t * 0.55)), sq: 0.04 * Math.sin(t * 1.1), headTilt: 6 * Math.sin(t * 0.5) }), n = carta("nico", X, 0, g, { ...cr(f, 37, [[-9, "asombro"], [VAC2 - 1, "feliz"]]), brazos: "celebra" }, {}, CON_CALZON);
  const alto = Math.exp(L(Math.log(1.35), Math.log(74), e)), la = sm((alto - 14) / 60), cam = { pos: [L(X + 3.2, 13, la), alto, L(0, -21, la)], look: [L(X, 1.5, la), L(1.35, 0, e), L(0, -21, la)], fov: L(46, 60, e), roll: 0.12 * Math.sin(PI * e) };
  // la maleta, boca abajo: la sacude y no cae nada
  G.visible = e < 0.75; G.scale.setScalar(1.15); G.position.set(X + 0.3, 1.86 + g.bob + 0.03 * Math.sin(t * 1.1), 0); G.rotation.set(0, PI / 2, 0); G.rotation.order = "YXZ"; G.rotation.x = 1.75 + 0.16 * Math.sin(t * 1.1) * sac; G.abre(0.62 + 0.08 * Math.sin(t * 1.1));
  const u = sm(u01(f, VUELTA - 1, MANZ + 7)) , d = u * RUTA.T; R.ruta.visible = e > 0.55; R.rayas.forEach((m, i) => { const q = d - (i + 0.5) * (RUTA.T / R.n), k = c1(q / 5); m.visible = k > 0; m.scale.setScalar(Math.max(0.01, E.back(k, 2.6)) * (1 + 0.16 * Math.sin(f * 0.7 - i * 0.6))); }); R.fle.visible = e > 0.55 && u > 0; const p = RUTA.en(Math.min(d, RUTA.T - 0.5)); R.fle.position.set(p.x, 0.4, p.z); R.fle.rotation.y = p.a; R.fle.scale.setScalar(1.15 + 0.12 * Math.sin(f * 0.8));
  const fx = [], ka = E.back(u01(f, VUELTA, VUELTA + 6), 1.6); if (ka > 0.02) { const gente = [["#22a79a", "#33211a", "#d8322c"], ["#e0447a", "#1c1416", "#2e8b57"], ["#3f7fd8", "#3a2a1c", "#6b4424"], ["#c9a0e0", "#e4e1dc", "#8a5fb0"], ["#f0a030", "#4a2a18", "#f0a030"]]; gente.forEach(([po, pe, ma], i) => { const q = RUTA.en(Math.max(-1, d - 7) - 5.2 * i + 0.25 * t); fx.push(ficha(i, po, pe, ma, q.x, q.z, q.a, 5.2 * ka, f)); }); }
  if (e > 0.3) for (const v of fuegos(f + 9, { centro: [0, 0, 0], ancho: 1, alto: 1, cada: 4, w: 13 })) { const i = Math.abs(Math.round(v.rot * 1000)), [x, z] = [[-12, -12], [13, -30], [-14, -32], [12, -12], [34, -20], [-36, -24], [0, -21], [36, 4], [-34, 3]][i % 9]; fx.push({ ...v, x: x + v.x * 5, z: z + v.y * 5, y: 18 + (i % 7), flat: true, w: v.w * 0.95, h: v.h * 0.95 }); }
  if (e < 0.4) fx.push(...fuegosX(f + 20, -30, { y: 12, z: -5, ancho: 17, alto: 9, cada: 6, w: 11 }));
  return { cam: E.golpeCam(cam, f, [[MANZ + 7, 0.35]]), light: { ...LUZ_X, hemiI: L(1.9, 2.4, e) }, color: "vivo", shadow: [L(X, 0, e), 0, L(0, -21, e), L(4, 44, e)], dof: { at: [X, 1, 0], cInf: L(4, 0, e) }, actors: e < 0.6 ? [n] : [], fx, bloom: L(0.7, 0.45, e) }; }

// ---------------------------------------------------------------- 15: ¡corre!
function plano15(f, a) { const t = f - a, ab = f < CORRE - 3 ? 0.16 : L(0.16, 1, E.back(u01(f, CORRE - 3, CORRE + 1), 2)); calle().anim(f, { puerta: ab, tiembla: a - 1 });
  const FILA = [["nico", CORRE - 3, 0.0, 0.1], ["nina", CORRE + 3, -0.42, -0.62], ["mama", CORRE + 7, 0.4, 0.62], ["papa", CORRE + 11, -0.3, -0.5], ["abuela", CORRE + 14, 0.2, 0.6]], act = [], fx = [];
  FILA.forEach(([q, f0, x0, x1], i) => { const v = 0.17 + 0.006 * i, d = Math.max(0, f - f0) * v, z = -8.95 + d, u = c1((d - 0.45) / 2); if (f < f0 && i) return; const sal = Math.sin(PI * c1((d - 1.3) / 0.9)) * (z > -7.8 && z < -6.6 ? 0.16 : 0); const y = L(0.16, 0.05, c1((z + 7.5) / 0.3)); act.push(frente(q, f + i * 3, -1.35 + L(x0, x1, u), z, { ...(q === "nico" ? { ...cr(f, 37, [[-9, "picaro"], [CORRE - 2, "grito"], [CORRE + 12, "feliz"]]) } : { expr: ["", "laugh", "grito", "shock", "asombro"][i] }) }, { y: y + sal })); if (z > -7.4) { const p = ((f + i * 4) % 9) / 9; fx.push(puff(-1.35 + L(x0, x1, u) + 0.2, 0.05, z - 0.3, 0.5 + 0.6 * p, p)); } });
  const cam = E.golpeCam(E.enMano({ pos: [-1.35 + 0.1 * Math.sin(t / 9), L(1.35, 1.6, sm(t / 28)), L(-5.0, -2.0, sm(t / 28))], look: [-1.35, L(1.1, 0.8, sm(t / 28)), -8.2], fov: 47, roll: 0.02 * Math.sin(t / 4) }, f, 1.2), f, [[CORRE - 1, 1], [CORRE + 6, 0.35], [CORRE + 13, 0.35], [CORRE + 20, 0.35]]);
  R.sale.visible = true; R.sale.anim(f); return { cam, light: LUZ_CALLE, color: "vivo", shadow: [-1.35, 0, -6.5, 4], dof: { at: [-1.35, 1, -6], cInf: 2 }, actors: act, fx }; }

// ---------------------------------------------------------------- 16: el choque en la esquina
function plano16(f, a, b) { calle().anim(f); const t = f - a, H = CHOCA - 1, h = Math.round(f) < H ? Math.min(-0.01, f - H) : Math.max(0, f - H), XC = 26, act = [], fx = [], v = 0.125, an = f < H ? H - f : 0, golpe = (k, d) => (h < 0 ? {} : { roll: k * 0.2 * E.easeOut(h / 5) * Math.exp(-h / 16), sq: -0.22 * son(h, 0.7, 5), sx: 1 });
  const atras = (d) => (h < 0 ? 0 : d * E.easeOut(h / 10)), salto = (al) => (h < 0 ? 0 : al * Math.max(0, Math.sin(PI * c1(h / 11))));
  // la familia desde la izquierda
  const nx = XC - 0.34 - an * v - atras(0.14); if (h < 0) { act.push(nicoLado(f, nx, 0.25, { ...cr(f, 37, [[-9, "grin"], [CHOCA - 9, "feliz"], [CHOCA - 4, "shock"]]) })); [["nina", -0.95, 0.0, "laugh"], ["papa", -1.55, -0.35, "grin"], ["mama", -2.3, 0.05, "laugh"], ["abuela", -3.0, -0.3, "grin"]].forEach(([q, dx, z, ex]) => act.push(corre(q, f, f, nx + dx, z, 1, 0, { expr: ex }))); }
  else { act.push(carta("nico", nx, 0.3, E.mezclaGestos({ bob: salto(0.32), ...golpe(1) }, vivo(f, "nico", 0.6)), { ...cr(f, 37, [[-9, "shock"], [CHOCA + 7, "dazed"], [TODO + 1, "shock"]]), brazos: h < 9 ? "celebra" : ["cabeza", "cae"], look: f > TODO ? 0.8 : 0 }, {}, CON_CALZON)); [["nina", -0.75, 0.0, "laugh"], ["papa", -1.05, -0.5, "shock"], ["mama", -1.6, -0.1, "shock"], ["abuela", -1.95, -0.7, "dazed"]].forEach(([q, dx, z, ex], i) => act.push(carta(q, nx + dx, z, E.mezclaGestos({ bob: salto(0.2 - 0.03 * i), roll: 0.16 * E.easeOut(h / 5) * Math.exp(-h / 14) }, vivo(f, q, 0.6)), { expr: ex, brazos: h < 12 ? "celebra" : ["encoge", "cae"] }))); }
  // los vecinos desde la derecha
  const VR = [[4, 0, 0.1], [2, 0.75, -0.3], [7, 1.35, 0.15], [0, 2.0, -0.4], [9, 2.7, 0.1], [10, 3.3, -0.35], [3, 4.0, 0.15], [5, 4.6, -0.2]]; VR.forEach(([i, dx, z], j) => { const x = XC + 0.34 + dx + an * v * 1.05; if (h < 0) act.push(correVecino(i, f, f, x, z, -1, 0, { expr: an < 5 && j < 2 ? "shock" : ["laugh", "grin", "feliz"][j % 3] })); else { const [ou] = VECINOS[i], sinG = ou.hat === "cap"; const c = vecino(i, x + atras(0.12), z, E.mezclaGestos({ bob: salto(0.3 - 0.03 * j), ...(j < 4 ? golpe(-1) : {}) }, E.vivo(f, i, 0.6)), { expr: j < 2 ? (h < 10 ? "shock" : "dazed") : ["shock", "asombro", "laugh"][j % 3], brazos: h < 12 || j % 2 ? "celebra" : "encoge" }); if (sinG) c.outfit = { ...ou, hat: "hair", hair: "#2a1d16", hairStyle: "corto" }; act.push(c); } });
  // todo el barrio: calle transversal llena, corriendo hacia la cámara
  if (h >= 0) for (let i = 0; i < 26; i++) { const fi = Math.floor(i / 3), cx = (i % 3) - 1, z = -4.2 - fi * 2.6 - 0.8 * E.hash(i, 3) + 0.06 * h * (fi ? 1 : 0.6), x = XC + cx * (1.4 + 0.12 * fi) + 0.7 * (E.hash(i, 4) - 0.5); act.push(vfrente((i * 5 + 1) % 12, f + i * 3, x, z)); }
  const cA = { pos: [nx + 1.75, 1.45, 2.35], look: [nx - 0.02, 0.98, 0], fov: 45 }, bx = XC - 0.35 * v * an, cB = { pos: [bx, 1.35, 3.4 + Math.min(3, 0.3 * an) + 0.35 * u01(h, 0, 8)], look: [bx, 1.0, 0], fov: 49 }, cC = { pos: [XC + 0.2, 3.7, 6.0], look: [XC, 0.75, -4.0], fov: 52 };
  const cb = mz(cA, cB, sm(u01(f, CHOCA - 20, CHOCA - 8))), up = E.glide(u01(f, CHOCA + 15, BARRIO + 3)); let cam = mz(h < 0 ? cb : cB, cC, up); cam.roll = 0.03 * Math.sin(t / 8) * (1 - up); cam = E.golpeCam(E.enMano(cam, f, 1), f, [[H, 0.8], ...(h < 0 ? [...Array(4)].map((_, i) => [a + i * 8, 0.25]) : [])]);
  // objetos por el aire
  R.vuelan.forEach((G, i) => { const T = 26 + 3 * (i % 3), y = h / 30; G.visible = h >= 0 && h < 60; if (!G.visible) return; const an2 = -1.2 + (i / 6) * 2.4, r = 1.1 + 0.6 * E.hash(i, 3), vy = 5.2 + 1.7 * E.hash(i, 2), hh = 0.6 + vy * y - 5.2 * y * y, piso = hh < 0.12; const te = piso ? (vy + Math.sqrt(vy * vy + 4 * 5.2 * 0.48)) / 10.4 : y; G.position.set(XC + 0.42 * Math.sign(an2 || 1) + 0.2 * an2 + Math.sin(an2) * r * te, Math.max(0.12, hh), -0.35 - 0.2 * te * Math.cos(an2)); G.rotation.set(te * (5 + i), te * 4 + i, te * (3 - i)); if (G.abre) G.abre(c1(h / 5)); void T; });
  if (h >= 0) { [["gorra", "#27ae60", -0.5, 5.6], ["gorra", "#f4f2ec", 0.55, 5.9], ["chupalla", "#e2c070", 0.1, 6.6], ["gorra", "#c0392b", 0.95, 5.0]].forEach(([ti, co, vx, vy], i) => { const y = h / 30, Y = 1.5 + vy * y - 4.6 * y * y; if (Y > 0.1) fx.push(gorro(ti, co, XC + vx * y * 1.6 + 0.2 * (i - 1.5), Y, 0.6, 0.42, y * (5 - 3 * i))); });
    if (h < 5) fx.push({ key: "bur" + Math.round(h), cw: 500, ch: 500, fx: (p) => fxBurst(p, 0.5 + Math.round(h) / 17, "#ffe14a", 12, 90, 240), x: XC, y: 1.5, z: -0.12, w: 1.5, h: 1.5, center: true, lit: false }); if (h > 5) { fx.push(estrellas(nx, 1.98, 0.35, 0.75, f), estrellas(XC + 0.34 + 0.35, 1.98, 0.35, 0.75, f + 9)); } }
  R.choq.visible = true; R.choq.anim(f); fx.push(...fuegos(f, { centro: [XC, 20, -60], ancho: 34, alto: 16, cada: 6, w: 15 }));
  return { cam, light: LUZ_CALLE, color: "vivo", shadow: [XC, 0, L(0, -6, up), L(4, 12, up)], dof: { at: [XC, 1, 0], cInf: L(5, 0, up) }, actors: act, fx, flash: h >= 0 && h < 2 ? 0.2 * (1 - h / 2) : 0, ...(h > -2 && h < 1.5 ? { blur: 5 } : {}) }; }

// ---------------------------------------------------------------- 17: todos corriendo, maletas que se abren a la vez
function plano17(f, a, b) { calle().anim(f); const t = f - a, X = -6 + 0.12 * t, act = [], fx = [], ab = E.back(u01(f, VACS - 2, VACS + 3), 1.7), cer = sm(u01(f, VACS - 10, VACS + 2));
  const cam = E.golpeCam(E.enMano({ pos: [X + L(0.35, 0.05, cer) + 0.25 * Math.sin(t / 14), L(1.35, 1.0, cer), L(5.3, 4.35, cer)], look: [X + L(0.1, 0.05, cer), L(0.95, 0.56, cer), 0.6], fov: L(44, 42, cer), roll: 0.02 * Math.sin(t / 6) }, f, 1), f, [...[...Array(7)].map((_, i) => [a + i * 8, 0.22]), [VACS - 1, 0.8]]);
  const D = [["nico", 0, 1.25, 0], ["mama", -0.84, 0.95, 1], ["papa", 0.86, 0.95, 2]], caras = (i) => cr(f, 30 + i, [[-9, ["feliz", "laugh", "grin"][i % 3]], [VACS, "shock"], [VACS + 9, ["nervous", "laugh", "atento"][i % 3]]]);
  const cuelga = (c, i, gz = 0) => { const G = R.m17[i], m = manoLado(c, cam, 0.13); G.visible = true; G.abre(Math.max(0, ab)); G.scale.setScalar(0.86); G.rotation.set(-PI / 2 + 0.05, m.a + PI + 0.0, 0); G.rotation.z = 0; const e = 0.262 * 0.86, ro = -0.6 * m.g + 0.05 * Math.sin(f * 0.8 + i) + gz; G.position.set(m.p.x + e * Math.sin(ro), m.p.y - e * Math.cos(ro), m.p.z + 0.07); G.rotation.z = 0; };
  D.forEach(([q, dx, z, i]) => { const x = X + dx + 0.06 * Math.sin(f / 7 + i * 2), c = q === "nico" ? nicoLado(f, x, z, caras(i)) : corre(q, f, f, x, z, 1, 0, caras(i)); c.opts.prop = null; c.opts.objeto = undefined; act.push(c); cuelga(c, i); });
  [[1, -0.42, 0.25, 3], [8, 0.46, 0.2, 4], [9, 1.35, 0.1, 5]].forEach(([i, dx, z, m]) => { const c = correVecino(i, f, f, X + dx + 0.07 * Math.sin(f / 6 + i), z, 1, 0, caras(i)); void m; act.push(c); });
  for (let i = 0; i < 11; i++) { const fi = i % 2, x = X - 2.3 + i * 0.46 + 0.08 * Math.sin(f / 6 + i); act.push(correVecino((i * 7 + 3) % 12, f, f, x, -0.5 - 0.75 * fi, 1, 0, { expr: ["laugh", "grin", "feliz"][i % 3] }, { seed: 60 + i })); }
  if (f >= VACS) D.forEach(([, dx, z], i) => { const q = (f - VACS - i) / 22; if (q > 0) fx.push(polilla(X + dx + 0.2 + 0.18 * Math.sin(q * 6 + i) - 0.35 * q, 0.55 + 1.15 * q, z + 0.35, 0.15, f + i * 2, 0.3 * Math.sin(f * 0.4 + i))); });
  for (let i = 0; i < 4; i++) { const p = ((f + i * 3) % 12) / 12; fx.push(puff(X - 1 + i * 0.75 - 0.9 * p, 0, 1.1, 0.4 + 0.5 * p, p)); } fx.push(...fuegos(f, { centro: [X, 16, -46], ancho: 24, alto: 12, cada: 6, w: 13 }));
  return { cam, light: LUZ_CALLE, color: "vivo", shadow: [X, 0, 0.6, 4], dof: { at: [X, 0.9, 1], cInf: 5 }, actors: act, fx, blur: 3 }; }

// ---------------------------------------------------------------- 18: vuelven reventados y felices
function plano18(f, a, b) { calle().anim(f); const fr = Math.round(f); const t = f - a, act = [], fx = [], VA = FAM + 6, cel = TODA + 1;
  const Q = [["nico", -0.55, -5.0, 0], ["papa", 0.22, -5.35, 1], ["mama", 0.9, -5.0, 2], ["nina", -0.12, -4.55, 3], ["abuela", 0.62, -4.5, 4]];
  Q.forEach(([q, x1, z, i]) => { const lle = TODA - 2 + (i % 3), u = u01(f, a - 5, lle), x = x1 + 1.3 * (1 - (0.6 * u + 0.4 * sm(u))), y = 0.16, sd = QUIEN[q][1];
    if (fr < lle) { const c = carta(q, x, z, { bob: 0.02 * Math.sin(t * 0.8 + i), roll: 0.13 + 0.09 * Math.sin(t * 0.45 + i), headTilt: 9 + 7 * Math.sin(t * 0.5 + i) }, { mode: "stroll", phase: (t / 20 + i * 0.27) % 1, expr: ["pained", "dazed", "relief", "lick", "dazed"][i], prop: "maleta", objeto: { color: MALETA[q] }, blink: E.blinkAt(f, sd) }, { y }, q === "nico" ? CON_CALZON : null); act.push(c); return; }
    if (q === "nico" && fr >= VA) { const v = Math.max(0, f - VA), xx = x1 - 0.004 * v * v - 0.05 * v, zz = z - 0.12 * v; act.push(corre("nico", f, f, xx, zz, -1, 0, { ...cr(f, 37, [[-9, "feliz"]]) }, { y: L(0.16, 0.05, c1((-6.4 - zz) / 0.3)) + (zz < -7.3 ? 0.11 : 0) }, CON_CALZON)); return; }
    const g = E.mezclaGestos(vivo(f, q, 0.5), E.gesto(f, lle - 2 + (i % 2) * 2, "festejo", { alto: 0.2 })); act.push(carta(q, x1, z, g, { ...cr(f, sd, [[lle, ["feliz", "laugh", "orgullo", "asombro", "feliz"][i]]]), brazos: q === "nico" ? ["puno", "celebra"] : q === "papa" ? ["celebra", "puno"] : "celebra", look: 0 }, { y }, q === "nico" ? CON_CALZON : null)); });
  if (fr >= TODA - 1) [[1, 0.98, -4.3, 0.3, 0], [3, -0.66, -4.55, -0.25, 0], [2, 0.26, -4.12, 0.2, 1]].forEach(([i, x, z, yaw, ab]) => { const G = R.vuelan[i]; G.visible = i !== 3 || fr < VA; G.position.set(x, 0.17, z); G.rotation.set(0, yaw, 0); if (G.abre) G.abre(ab); });
  const h = f - FAM; if (h >= 0 && h < 12) fx.push(destello(-0.2, 1.6, -4.9, h / 12, 0.8));
  R.pap.visible = true; R.pap.anim(f); const ul = u01(f, a - 5, TODA - 1), of = 1.3 * (1 - (0.6 * ul + 0.4 * sm(ul))), u = sm(t / 30), v = sm(u01(f, VA, b)); const cam = E.golpeCam(E.enMano({ pos: [L(0.12 + 0.85 * of, -0.75, v), 1.5, L(L(-1.05, -0.8, u), -1.5, v)], look: [L(0.08 + 0.85 * of, -0.95, v), 1.02, -5.6], fov: 48 }, f, 0.9), f, [[FAM, 0.5]]);
  return { cam, light: LUZ_CALLE, color: "vivo", shadow: [0, 0, -5, 3], dof: { at: [0, 1, -5], cInf: 3 }, actors: act, fx }; }
