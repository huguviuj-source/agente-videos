// Motor de cortos animados: personajes 2D (cartas dibujadas en canvas) en un mundo 3D toon con tinta,
// desenfoque de lente y cámaras que se deslizan. Todo es función pura del número de cuadro (f).
// Pases: color (MSAA) -> normal+profundidad -> tinta + grado de color -> desenfoque (DOF) -> pantalla.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, INK, setStyle, STYLE, DON_PANCHO, OFICIOS } from "./toonbase.js";

export { THREE, Pen, bodyFront, bodySide, INK, setStyle, STYLE, DON_PANCHO, OFICIOS };
export const FPS = 30;
const Q = new URLSearchParams(location.search);
export const SCALE = parseFloat(Q.get("scale") || "1");
export const W = Math.round(1080 * SCALE), H = Math.round(1920 * SCALE);
export const FAR = 3000;

// ------------------------------------------------------------------ utilidades / movimiento
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const clamp01 = (x) => clamp(x, 0, 1);
export const lerp = (a, b, t) => a + (b - a) * t;
export const lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const smooth = (x) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const glide = (x) => { const u = clamp01(x); return u * u * u * (u * (6 * u - 15) + 10); };
export const easeOut = (x) => 1 - (1 - clamp01(x)) ** 4;
export const easeIn = (x) => clamp01(x) ** 3;
export const back = (x, s = 1.7) => { const u = clamp01(x) - 1; return 1 + u * u * ((s + 1) * u + s); };
export const spring = (x, k = 3) => { const u = Math.max(0, x); return 1 - Math.exp(-5 * u) * Math.cos(k * Math.PI * u); };
export const prog = (f, a, b) => clamp01((f - a) / (b - a));
const qn = (v, n = 60) => Math.round(v * n) / n;
export const hash = (i, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
export const noise1 = (x, s = 0) => { const i = Math.floor(x), t = x - i, u = t * t * (3 - 2 * t); return lerp(hash(i, s), hash(i + 1, s), u) * 2 - 1; };
const EASES = { glide, out: easeOut, in: easeIn, lin: clamp01, smooth };

/** Catmull-Rom por puntos intermedios */
const cr = (p0, p1, p2, p3, t) => {
  const t2 = t * t, t3 = t2 * t;
  return p1.map((_, i) => 0.5 * ((2 * p1[i]) + (-p0[i] + p2[i]) * t + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t2 + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * t3));
};
const along = (pts, t) => {
  if (pts.length === 2) return lerp3(pts[0], pts[1], t);
  const n = pts.length - 1, x = clamp01(t) * n, i = Math.min(n - 1, Math.floor(x));
  return cr(pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(n, i + 2)], x - i);
};

/**
 * Cámara por llaves: keys = [{f, pos, look, fov, roll, ease, via:[[x,y,z],...]}]. Entre llaves interpola con la
 * curva `ease` de la llave de llegada (por defecto glide). Las esperas nunca quedan quietas: deriva lenta (creep).
 * opts.kicks = [{f, amp}] sacudida de 7 cuadros en impactos.
 */
export function camFromKeys(keys, f, opts = {}) {
  let a = keys[0], b = keys[0];
  for (let i = 0; i < keys.length; i++) { if (keys[i].f <= f) a = keys[i]; if (keys[i].f > f) { b = keys[i]; break; } b = keys[i]; }
  const u = b === a ? 0 : (EASES[b.ease || "glide"])((f - a.f) / (b.f - a.f));
  const path = b.via ? [a.pos, ...b.via, b.pos] : [a.pos, b.pos];
  const pos = along(path, u), look = lerp3(a.look, b.look, u);
  let fov = lerp(a.fov ?? 40, b.fov ?? 40, u), roll = lerp(a.roll ?? 0, b.roll ?? 0, u);
  const cr = opts.creep ?? 0.012; // deriva: ~1 cm por cuadro
  pos[0] += cr * 6 * noise1(f / 50, 1); pos[1] += cr * 3 * noise1(f / 60, 2); pos[2] += cr * 6 * noise1(f / 55, 3);
  for (const k of opts.kicks || []) {
    const t = f - k.f;
    if (t >= 0 && t < 7) { const e = (1 - t / 7) * k.amp; const odd = Math.floor(t) % 2; pos[1] += e * (odd ? -1 : 1) * 0.06; roll += e * (odd ? 1 : -1) * 0.012; }
  }
  return { pos, look, fov, roll };
}
/** vida para cada personaje: respiración, balanceo y cabeceo suaves */
export const idle = (f, seed = 1) => ({
  bob: 0.012 * Math.sin(f / 19 + seed * 2.1), tilt: 1.6 * noise1(f / 45, seed), head: 2.4 * noise1(f / 37, seed + 9), dx: 0.01 * noise1(f / 70, seed + 4),
});
/** parpadeos: 0 abierto .. 1 cerrado. Cada 0.6-2.3 s, 4 cuadros */
export const blinkAt = (f, seed = 1) => {
  let t = Math.floor(hash(seed, 7) * 40);
  for (let i = 0; i < 400 && t <= f; i++) { const k = f - t; if (k < 4) return [0.5, 1, 1, 0.5][Math.floor(k)]; t += 18 + Math.floor(hash(seed + i, 3) * 52); }
  return 0;
};
/** caminata: fase de paso (0..1) y distancia recorrida */
export const walk = (f, f0, speed = 1.2, cadence = 2) => { const t = Math.max(0, f - f0) / FPS; return { dist: t * speed, phase: (t * cadence / 2) % 1 }; };

// ------------------------------------------------------------------ movimiento de personajes con más vida (2026-12-14)
// Referencias: los 12 principios de animación (anticipación, estirar y aplastar, acción complementaria, entradas y salidas
// lentas, arcos) y el ciclo de caminata (contacto → bajada → paso → subida). Todo es función pura del cuadro.
/** caminata que arranca y frena suave (sin patinar): f0..f1 tramo caminando, speed m/s, cadence pasos/s.
 *  Devuelve {dist, phase, anda, roll, sq}: dist/phase como walk(); anda = sigue moviéndose (si no, usar mode "stand");
 *  roll/sq van a la carta: traspaso de peso de lado a lado y un leve aplaste en cada pisada. */
export const paso = (f, f0, f1 = Infinity, speed = 1.2, cadence = 2, tau = 0.3) => {
  const t = Math.max(0, Math.min(f, f1) - f0) / FPS, tb = Math.max(0, f - Math.max(f0, f1)) / FPS;
  let dist = speed * (t - tau * (1 - Math.exp(-t / tau))), v = speed * (1 - Math.exp(-t / tau));
  if (tb > 0) { dist += v * tau * (1 - Math.exp(-tb / tau)); v *= Math.exp(-tb / tau); }
  const phase = ((dist * cadence) / (2 * speed)) % 1, k = clamp01(v / speed);
  return { dist, phase, anda: v > 0.12 * speed, roll: 0.022 * k * Math.sin(2 * Math.PI * phase), sq: -0.018 * k * Math.max(0, Math.cos(4 * Math.PI * (phase - 0.04))) };
};
/** mirada que cambia de vez en cuando (movimiento rápido de ojos y pausa), -1..1 */
export const mirada = (f, seed = 1) => {
  const OBJ = [0, -0.6, 0, 0.5, 0.2, -0.3, 0, 0.7];
  let t = 0, prev = 0, cur = OBJ[Math.floor(hash(seed, 21) * OBJ.length)];
  for (let i = 0; i < 400; i++) { const L = 45 + Math.floor(hash(seed + i, 5) * 95); if (t + L > f) break; t += L; prev = cur; cur = OBJ[Math.floor(hash(seed + i, 9) * OBJ.length)]; }
  return lerp(prev, cur, smooth((f - t) / 4));
};
/** vida en reposo (más rica que idle): respiración que estira la carta, traspaso de peso lento, cabeceos, miradas y parpadeos.
 *  Uso: const v = E.vivo(f, seed); actor = {..., bob: v.bob, sq: v.sq, roll: v.roll, opts: {..., tilt: v.tilt, headTilt: v.headTilt, look: v.look, blink: v.blink}} */
/** valor que se SOSTIENE y cambia de golpe cada 1,3-3 s (pose a pose, como en Ricks): transición corta con sobrepaso */
export const sostenido = (f, seed = 1, vals = [-1, -0.5, 0, 0.5, 1], tr = 6, minL = 40, maxL = 90) => {
  let t = 0, prev = 0, cur = vals[Math.floor(hash(seed, 31) * vals.length)];
  for (let i = 0; i < 400; i++) { const L = minL + Math.floor(hash(seed + i, 13) * (maxL - minL)); if (t + L > f) break; t += L; prev = cur; cur = vals[Math.floor(hash(seed + i, 17) * vals.length)]; }
  return lerp(prev, cur, back(Math.max(0, f - t) / tr, 1.4));
};
export const vivo = (f, seed = 1, k = 1) => {
  const br = Math.sin((2 * Math.PI * f) / (FPS * 3.6) + seed);
  // inclinaciones de cabeza grandes y sostenidas (±8°) + traspaso de peso, con un poco de ruido para que nunca quede congelado
  return { bob: 0.004 * k * br, sq: 0.009 * k * br, roll: 0.012 * k * noise1(f / 95, seed + 2), tilt: k * (2.2 * sostenido(f, seed + 3, [-1, -0.4, 0, 0.5, 1], 8, 55, 110) + 0.5 * noise1(f / 50, seed)),
    headTilt: k * (8 * sostenido(f, seed + 9, [-1, -0.6, 0, 0.4, 0.8, 1], 6, 40, 85) + 1.2 * noise1(f / 38, seed + 9)), look: k * mirada(f, seed), blink: blinkAt(f, seed) };
};
/** POSE A POSE para una persona: keys = [[cuadro, {brazos, expr, tilt, headTilt, look, prop...}], ...] ordenadas.
 *  Cada pose se alcanza en tr cuadros con sobrepaso y luego se sostiene (los brazos van en arco). Devuelve opts listos para la carta
 *  (los números se mezclan, brazos → [antes, ahora, t], el resto cambia a mitad de la transición) + acento {sq, bob} para la carta.
 *  Ej.: const P = E.poses(f, [[0, {brazos: "jarra", expr: "stern"}], [40, {brazos: ["cae", "senala"], headTilt: -8, expr: "grin"}]]);
 *       actor = {..., sq: P.sq, bob: P.bob, opts: {...P.opts, look: v.look}} */
export const poses = (f, keys, tr = 6) => {
  let i = 0; while (i + 1 < keys.length && keys[i + 1][0] <= f) i++;
  const [f1, b] = keys[i], a = i > 0 ? keys[i - 1][1] : b, t = i > 0 ? clamp01((f - f1) / tr) : 1, e = back(t, 1.6), opts = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const va = a[k] ?? (typeof b[k] === "number" ? 0 : undefined), vb = b[k] ?? (typeof a[k] === "number" ? 0 : undefined);
    if (k === "brazos") { const L = (q, j) => (q == null ? "cae" : typeof q === "string" ? q : q[j]); opts.brazos = t >= 1 ? vb : [0, 1].map((j) => [L(va, j), L(vb, j), e]); }
    else if (typeof va === "number" && typeof vb === "number") opts[k] = lerp(va, vb, e);
    else opts[k] = t < 0.5 ? va : vb;
  }
  const u = i > 0 ? (f - f1) / 14 : 9; // acento: el cuerpo se encoge un poco al llegar a la pose y rebota
  return { opts, sq: i > 0 ? -0.04 * resorte(u, 2.5) : 0, bob: i > 0 ? 0.006 * Math.max(0, resorte(u, 2.5)) : 0 };
};
const resorte = (x, k = 3, d = 4.5) => (x < 0 ? 0 : Math.exp(-d * x) * Math.cos(k * Math.PI * x)); // 1 → oscila y se calma
/** gestos con anticipación → acción → sobrepaso → asentarse. f0: cuadro en que empieza. o: {alto (salto, m), dir (golpe: ±1), dur (risa)}
 *  tipo: "salto" | "sorpresa" | "asiente" | "niega" | "risa" | "golpe" | "giro" | "aterriza" | "enojo"
 *  Devuelve {bob, sq, roll, sx, tilt, headTilt, look, nod}: bob/sq/roll/sx a la carta (sumar), tilt/headTilt/look/nod a opts. */
export const gesto = (f, f0, tipo, o = {}) => {
  const t = f - f0, r = { bob: 0, sq: 0, roll: 0, sx: 1, tilt: 0, headTilt: 0, look: 0, nod: 0, dx: 0 };
  if (t < 0) return r;
  if (tipo === "salto") { const A = 6, V = Math.round(10 + 10 * (o.alto ?? 0.4)), h = o.alto ?? 0.4;
    if (t < A) { const u = smooth(t / A); r.sq = -0.14 * u; r.bob = -0.035 * u; }
    else if (t < A + V) { const u = (t - A) / V; r.bob = 4 * h * u * (1 - u); r.sq = 0.13 * Math.abs(1 - 2 * u) ** 1.5; r.headTilt = 3 * (1 - 2 * u); }
    else { const u = (t - A - V) / 14; r.sq = -0.16 * resorte(u); r.bob = -0.03 * Math.max(0, resorte(u)); } }
  else if (tipo === "aterriza") { const u = t / 14; r.sq = -0.16 * resorte(u); r.bob = -0.03 * Math.max(0, resorte(u)); }
  else if (tipo === "sorpresa") { if (t < 3) { r.sq = -0.06 * (t / 3); r.bob = -0.015 * (t / 3); }
    else { const u = (t - 3) / 16; r.sq = 0.11 * resorte(u, 2.5); r.bob = 0.06 * Math.max(0, resorte(u, 2.5)); r.headTilt = -5 * Math.exp(-2 * u) * (o.dir ?? 1); r.tilt = -2 * Math.exp(-3 * u) * (o.dir ?? 1); } }
  else if (tipo === "asiente") { if (t < 30) r.nod = Math.max(0, Math.sin((2 * Math.PI * t) / 10)) * Math.exp(-t / 35); }
  else if (tipo === "niega") { if (t < 36) { const e = Math.exp(-t / 40); r.look = 0.9 * Math.sin((2 * Math.PI * t) / 12) * e; r.headTilt = 3 * Math.sin((2 * Math.PI * t) / 12) * e; } }
  else if (tipo === "risa") { const D = o.dur ?? 40, e = smooth(t / 4) * smooth((D - t) / 8), w = (2 * Math.PI * t) / 7;
    r.tilt = 4 * Math.sin(w) * e; r.bob = 0.018 * Math.abs(Math.sin(w)) * e; r.sq = 0.03 * Math.sin(2 * w) * e; r.headTilt = 3 * Math.sin(w + 0.6) * e; }
  else if (tipo === "golpe") { const d = o.dir ?? 1; if (t < 2) { r.sq = -0.1 * (t / 2); } else { const u = (t - 2) / 18; r.roll = -0.14 * d * resorte(u, 2); r.sq = -0.1 * resorte(u, 3); r.headTilt = 6 * d * resorte(u, 2.5); } }
  else if (tipo === "enojo") { if (t < 4) { r.sq = -0.05 * (t / 4); } else { const e = Math.exp(-(t - 4) / 30); r.sq = 0.05 * e; r.bob = 0.02 * Math.abs(Math.sin((t - 4) * 1.4)) * e; r.tilt = 2.5 * Math.sin((t - 4) * 1.4) * e; } }
  else if (tipo === "baila") { const w = (2 * Math.PI * t) / (o.per ?? 16), e = smooth(t / 5) * smooth(((o.dur ?? 1e6) - t) / 8); // al ritmo: per = cuadros por pulso
    r.bob = 0.05 * Math.abs(Math.sin(w / 2)) * e; r.sq = -0.05 * Math.cos(w) * e; r.roll = 0.07 * Math.sin(w / 2) * e; r.tilt = 5 * Math.sin(w / 2 + 0.5) * e; r.headTilt = -8 * Math.sin(w / 2 + 0.9) * e; }
  else if (tipo === "tiembla") { const e = smooth(t / 3) * smooth(((o.dur ?? 1e6) - t) / 6); r.roll = 0.012 * Math.sin(t * 2.4) * e; r.headTilt = 1.6 * Math.sin(t * 2.9 + 1) * e; r.sq = -0.03 * e; }
  else if (tipo === "festejo") { const A = 6, u = (t - A) / 13; if (t < A) { r.sq = -0.15 * smooth(t / A); r.bob = -0.03 * smooth(t / A); } // saltos seguidos cada vez más bajos, con el puño arriba
    else { const k = Math.floor(u), v = u - k, h = (o.alto ?? 0.5) * 0.72 ** k; if (k < 5) { r.bob = 4 * h * v * (1 - v) - (k === 0 ? 0.03 * (1 - smooth(v * 5)) : 0); r.sq = 0.12 * Math.abs(1 - 2 * v) - 0.05 - (k === 0 ? 0.22 * (1 - smooth(v * 5)) : 0); r.roll = (k % 2 ? -1 : 1) * 0.05 * Math.sin(Math.PI * v); r.headTilt = 5 * Math.sin(2 * Math.PI * v); } } }
  else if (tipo === "vuela") { const d = o.dir ?? 1, A = 7, V = o.dur ?? 20, L = o.largo ?? 1.4; const hc = 0.95 * (o.s ?? 1); // arquero: se agacha, empuja y vuela de lado con los brazos estirados. dx: sumar a x. El giro es alrededor de la cadera
    let cx = 0, cy = hc, an = 0;
    if (t < A) { const u = smooth(t / A); r.sq = -0.17 * u; an = -0.1 * u; cx = -0.06 * u; cy = hc; }
    else if (t < A + V) { const u = (t - A) / V; cx = L * (1 - (1 - u) ** 1.7); cy = lerp(hc, 0.3, u * u) + 4 * (o.alto ?? 0.5) * u * (1 - u); an = lerp(-0.1, 1.5, smooth(u * 1.35)); r.sq = 0.13 * Math.sin(Math.PI * Math.min(1, u * 1.2)) - 0.17 * (1 - smooth(u * 7)); }
    else { const u = (t - A - V) / 16; cx = L + 0.25 * (1 - Math.exp(-3 * u)); an = 1.5 + 0.07 * resorte(u, 2); cy = 0.3 + 0.12 * Math.abs(Math.sin(Math.PI * Math.min(1, u * 1.6))) * Math.exp(-2 * u); r.sq = -0.07 * resorte(u, 2.5); }
    r.roll = -d * an; r.dx = d * (cx - Math.sin(an) * hc); r.bob = cy - Math.cos(an) * hc; }
  else if (tipo === "patea") { const d = o.dir ?? 1; if (t < 7) { const u = smooth(t / 7); r.roll = 0.16 * d * u; r.sq = -0.05 * u; } else { const u = (t - 7) / 14; r.roll = d * (t < 11 ? lerp(0.16, -0.2, easeOut((t - 7) / 4)) : -0.2 * resorte((t - 11) / 14, 1.6)); const e = smooth((t - 7) / 4); r.sq = lerp(-0.05, 0.07 * resorte(u, 2.4), e); r.headTilt = -7 * d * resorte(u, 2) * e; } }
  else if (tipo === "giro") { const u = clamp01(t / 6); r.sx = Math.cos(Math.PI * u); if (Math.abs(r.sx) < 0.08) r.sx = 0.08 * Math.sign(r.sx || 1); r.bob = 0.03 * Math.sin(Math.PI * u); }
  return r;
};
/** suma varios resultados de gesto()/vivo()/paso() (bob, sq, roll, tilt, headTilt, look, nod se suman; sx se multiplica) */
export const mezclaGestos = (...gs) => gs.reduce((a, g) => { for (const k of ["bob", "sq", "roll", "tilt", "headTilt", "look", "nod", "dx"]) a[k] = (a[k] ?? 0) + (g?.[k] ?? 0); a.sx *= g?.sx ?? 1; if (g?.blink !== undefined) a.blink = g.blink; return a; }, { sx: 1 });

// ------------------------------------------------------------------ voz → boca y énfasis, cambios de cara (2026-12-22)
/** visema de cada letra: vocales mandan; m/p/b cierran los labios; f/v muerden el labio; el resto apenas abre */
const VIS = { a: ["A", 1], á: ["A", 1.15], e: ["E", 1], é: ["E", 1.15], i: ["I", 1], í: ["I", 1.1], y: ["I", 0.8], o: ["O", 1], ó: ["O", 1.15], u: ["U", 1], ú: ["U", 1.1], ü: ["U", 1], m: ["M", 0], b: ["M", 0], p: ["M", 0], v: ["F", 1], f: ["F", 1], l: ["L", 0.8], n: ["L", 0.55], d: ["L", 0.6], t: ["L", 0.5], r: ["L", 0.6], s: ["I", 0.6], c: ["E", 0.5], z: ["I", 0.6], j: ["E", 0.6], g: ["E", 0.6], q: ["U", 0.6], k: ["E", 0.5], x: ["I", 0.6], ñ: ["L", 0.6], h: null };
const PESO = { A: 2.2, E: 2, I: 1.8, O: 2.2, U: 1.9, M: 1.1, F: 1, L: 0.8 };
const FONEMAS = new Map();
const fonemas = (w) => { if (FONEMAS.has(w)) return FONEMAS.get(w); const out = []; let tot = 0;
  for (const ch of w.toLowerCase().replace(/qu/g, "k").replace(/gu([ei])/g, "g$1").replace(/ll/g, "y")) { const v = VIS[ch]; if (!v) continue; const p = PESO[v[0]] * (v[1] > 1 ? 1.4 : v[0] === "M" || v[1] >= 1 ? 1 : 0.7); out.push([v[0], v[1], tot, (tot += p)]); }
  for (const o of out) { o[2] /= tot || 1; o[3] /= tot || 1; } FONEMAS.set(w, out); return out; };
/** boca del que habla en el cuadro f: words = words.json ({w, t, d} en segundos). Devuelve ["A", apertura] para opts.boca, o null en
 *  silencio (queda la boca de la expresión). Úsala SOLO en quien dice esa frase en pantalla (Don Pancho o el personaje citado). */
export const habla = (f, words, { desde = 0, hasta = Infinity } = {}) => {
  if (f < desde || f > hasta) return null; const t = Math.round(f) / FPS + 0.02;
  let i = 0, j = words.length - 1; while (i < j) { const m = (i + j + 1) >> 1; if (words[m].t <= t) i = m; else j = m - 1; }
  const w = words[i]; if (!w || t < w.t) return null; const u = (t - w.t) / Math.max(0.06, w.d);
  if (u >= 1) { const sig = words[i + 1]; return sig && sig.t - t < 0.12 ? ["M", 0] : null; }
  const ph = fonemas(w.w); if (!ph.length) return null; const k = ph.find((q) => u < q[3]) ?? ph[ph.length - 1];
  const c = clamp01((u - k[2]) / (k[3] - k[2])); return [k[0], qn(k[1] * (0.72 + 0.28 * Math.sin(Math.PI * c)), 8)];
};
/** hablar con el cuerpo: boca + cabeceo y cejas en las palabras fuertes (largas, con número o antes de una pausa).
 *  Uso: const h = E.hablar(f, WORDS, 4); actor.bob += h.bob; opts: {..., boca: h.boca, ceja: h.ceja, nod: h.nod, headTilt: g.headTilt + h.headTilt} */
export const hablar = (f, words, seed = 1, o = {}) => {
  const boca = habla(f, words, o), r = { boca, ceja: [0, 0], nod: 0, headTilt: 0, bob: 0, sq: 0 }; if (f < (o.desde ?? 0) || f > (o.hasta ?? Infinity)) return r;
  const t = f / FPS;
  words.forEach((w, i) => { const e = (t - w.t + 0.06) / 0.42; if (e < 0 || e > 1.4) return; const sig = words[i + 1], fuerte = w.w.length >= 7 || /\d/.test(w.w) || (sig && sig.t - w.t - w.d > 0.22 && w.w.length > 3); if (!fuerte) return;
    const k = Math.sin(Math.PI * Math.min(1, e * 1.25)) * Math.exp(-1.2 * e), sg = hash(i, seed) < 0.5 ? -1 : 1;
    r.nod += 0.55 * k; r.headTilt += 4.5 * sg * k; r.sq += -0.022 * k; r.ceja[0] -= 4.5 * k; r.ceja[1] -= 4 * k; });
  r.ceja = r.ceja.map((v) => qn(v, 2)); r.nod = Math.min(1, r.nod); return r;
};
/** cambio de cara como en animación: parpadea 2 cuadros antes, cambia con los ojos cerrados y las cejas llegan con sobrepaso.
 *  caras = [[cuadro, "neutral"], [cuadro, "asombro"], ...]. Devuelve {expr, blink, ceja, sq} (mezclar con vivo(): blink manda si no es null). */
export const cara = (f, caras) => {
  let i = 0; while (i + 1 < caras.length && caras[i + 1][0] <= f) i++;
  const t = f - caras[i][0], ant = i + 1 < caras.length ? caras[i + 1][0] - f : 99, u = t / 12;
  return { expr: caras[i][1], blink: i > 0 && t < 1 ? 1 : ant <= 2 ? (ant <= 1 ? 1 : 0.5) : null, ceja: i > 0 && t < 20 ? [qn(-5 * resorte(u, 2.2), 2), qn(-5 * resorte(u, 2.2), 2)] : [0, 0], sq: i > 0 ? 0.035 * resorte(u, 2.4) : 0 };
};

// ------------------------------------------------------------------ cámara: tomas listas con peso de cámara real (2026-12-22)
/** movimiento de cámara en mano: suma de vaivén lento (respiración), pasos y temblor fino. k = 1 natural, 2 reportaje, 0.4 trípode suelto */
export const enMano = (cam, f, k = 1, seed = 1) => {
  const d = Math.hypot(cam.pos[0] - cam.look[0], cam.pos[1] - cam.look[1], cam.pos[2] - cam.look[2]), a = 0.011 * k * d;
  const n = (s, p) => noise1(f / p, seed + s);
  return { ...cam, pos: [cam.pos[0] + a * 0.7 * n(1, 41), cam.pos[1] + a * 0.6 * n(2, 33), cam.pos[2] + a * 0.4 * n(3, 47)],
    look: [cam.look[0] + a * (n(4, 27) + 0.22 * n(5, 7)), cam.look[1] + a * (0.8 * n(6, 23) + 0.2 * n(7, 6)), cam.look[2]], roll: (cam.roll ?? 0) + 0.006 * k * n(8, 37) };
};
/** golpe de cámara (impacto, gol, explosión): sacudida que se amortigua. Suma varios: E.golpeCam(cam, f, [[cuadro, fuerza]]) */
export const golpeCam = (cam, f, golpes) => { let x = 0, y = 0, ro = 0, z = 0;
  for (const [f0, k = 1] of golpes) { const t = f - f0; if (t < 0 || t > 26) continue; const e = k * Math.exp(-t / 6.5); x += e * 0.05 * Math.sin(t * 2.1 + f0); y += e * 0.07 * Math.cos(t * 2.6); ro += e * 0.016 * Math.sin(t * 1.9 + 1); z += e * 1.4 * Math.exp(-t / 3); }
  const d = Math.hypot(cam.pos[0] - cam.look[0], cam.pos[1] - cam.look[1], cam.pos[2] - cam.look[2]) / 4;
  return { ...cam, look: [cam.look[0] + x * d, cam.look[1] + y * d, cam.look[2]], roll: (cam.roll ?? 0) + ro, fov: (cam.fov ?? 40) - z }; };
/** toma(tipo, f, f0, f1, o): o.at = [x, y, z] lo que se mira (o función f → [x, y, z] para seguirlo), o.dist, o.alto (sobre at), o.az (grados, 0 = desde +z),
 *  o.fov. Tipos: "empuje" (se acerca con un arco leve), "aleja", "orbita" (o.giro grados), "dron" (baja de lejos sin cortar; o.desde = {dist, alto, az}),
 *  "grua" (sube o baja: o.sube m), "lateral" (o.recorre m, se ve la profundidad), "vertigo" (el fondo se estira y la cara queda igual),
 *  "sigue" (persigue a un corredor con retraso: at función), "barrido" (llega de un latigazo desde o.desdeAz). Todas inclinan apenas la cámara al girar. */
export function toma(tipo, f, f0, f1, o = {}) {
  const u0 = clamp01((f - f0) / Math.max(1, f1 - f0)), at = (q) => (typeof o.at === "function" ? o.at(q) : o.at ?? [0, 1, 0]);
  const suave = (x) => x * 0.35 + 0.65 * smooth(x); // nunca parte ni termina quieta
  let u = suave(u0), dist = o.dist ?? 4, alto = o.alto ?? 0.25, az = o.az ?? 0, fov = o.fov ?? 40, look = at(f), roll = o.roll ?? 0, lado = 0;
  if (tipo === "empuje") { dist *= lerp(1.16, 0.88, u); az += lerp(-(o.arco ?? 5), o.arco ?? 5, u); alto += lerp(0.06, -0.02, u); }
  else if (tipo === "aleja") { dist *= lerp(0.85, 1.3, u); az += lerp(4, -4, u); alto += lerp(0, 0.15, u); }
  else if (tipo === "orbita") { const g = o.giro ?? 50; az += g * (u - 0.5); roll += 0.0006 * g * Math.sin(Math.PI * u0); }
  else if (tipo === "dron") { const d = { dist: 60, alto: 26, az: az - 38, ...(o.desde || {}) }, v = 1 - (1 - u0) ** 2.6; dist = Math.exp(lerp(Math.log(d.dist), Math.log(dist), v)); alto = lerp(d.alto, alto, 1 - (1 - v) ** 1.5); az = lerp(d.az, az, smooth(v)); roll += 0.05 * Math.sin(Math.PI * v) * Math.sign(az - d.az || 1); fov = lerp(d.fov ?? fov + 8, fov, v); }
  else if (tipo === "grua") { alto += (o.sube ?? 2) * u; dist *= lerp(1, 1.1, u); }
  else if (tipo === "lateral") lado = (o.recorre ?? 1.6) * (u - 0.5);
  else if (tipo === "vertigo") { const f1v = o.fov1 ?? fov * 0.45, F = lerp(fov * 1.35, f1v, smooth(u0)); dist = dist * Math.tan(THREE.MathUtils.degToRad(fov / 2)) / Math.tan(THREE.MathUtils.degToRad(F / 2)); fov = F; }
  else if (tipo === "sigue") { look = lerp3(at(f - 5), at(f + 3), 0.5); const q = at(f - 9), v = at(f + 1); lado = 0.35 * (q[0] - v[0]); roll += clamp(0.02 * (v[0] - q[0]), -0.05, 0.05); dist *= lerp(1.06, 0.95, u); }
  else if (tipo === "barrido") { const v = easeOut(clamp01((f - f0) / (o.golpe ?? 9))); az = lerp(o.desdeAz ?? az - 75, az, v) + 4 * u; roll += 0.09 * (1 - v); fov = lerp(fov + 14, fov, v); dist *= lerp(1, 0.93, u); }
  const A = THREE.MathUtils.degToRad(az), s = Math.sin(A), c = Math.cos(A);
  const pos = [look[0] + s * dist + c * lado, Math.max(o.minY ?? 0.15, look[1] + alto), look[2] + c * dist - s * lado];
  return enMano({ pos, look: [look[0] + c * lado * 0.55, look[1] + (o.arriba ?? 0), look[2] - s * lado * 0.55], fov, roll }, f, o.mano ?? 0.5, o.seed ?? 1);
}
/** foco que viaja de un sujeto a otro (rack focus): devuelve el dof del cuadro */
export const foco = (f, f0, f1, a, b, cInf = 12) => ({ at: lerp3(a, b, glide((f - f0) / Math.max(1, f1 - f0))), cInf });

// ------------------------------------------------------------------ texturas pintadas
const TEX = new Map();
export const rng = (seed) => { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
export function ctex(key, w, h, draw, repeat = true) {
  if (TEX.has(key)) return TEX.get(key);
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const g = cv.getContext("2d"); draw(g, w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.name = key; TEX.set(key, t); return t;
}
const speckle = (g, w, h, cols, n, r0, r1, R) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[Math.floor(R() * cols.length)]; const r = r0 + R() * (r1 - r0); g.beginPath(); g.ellipse(R() * w, R() * h, r, r * (0.5 + R() * 0.5), R() * 3, 0, 7); g.fill(); } };
export const PAINT = {
  grass: (c = "#6fae4a") => ctex("grass" + c, 256, 256, (g, w, h) => { const R = rng(3); g.fillStyle = c; g.fillRect(0, 0, w, h); speckle(g, w, h, [shadeHex(c, 0.88), shadeHex(c, 1.08), shadeHex(c, 0.8)], 260, 2, 7, R); for (let i = 0; i < 90; i++) { g.strokeStyle = shadeHex(c, 0.72); g.lineWidth = 1.5; const x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y - 6); g.stroke(); } }),
  dirt: (c = "#9a7048") => ctex("dirt" + c, 256, 256, (g, w, h) => { const R = rng(5); g.fillStyle = c; g.fillRect(0, 0, w, h); speckle(g, w, h, [shadeHex(c, 0.85), shadeHex(c, 1.1), shadeHex(c, 0.7)], 320, 1.5, 6, R); }),
  mud: (c = "#6b4d33") => ctex("mud" + c, 256, 256, (g, w, h) => { const R = rng(9); g.fillStyle = c; g.fillRect(0, 0, w, h); speckle(g, w, h, [shadeHex(c, 0.8), shadeHex(c, 1.15), "#5b6b78"], 120, 4, 16, R); }),
  stone: (c = "#9a968c") => ctex("stone" + c, 256, 256, (g, w, h) => { const R = rng(11); g.fillStyle = shadeHex(c, 0.6); g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) for (let x = (y / 32) % 2 ? -24 : 0; x < w; x += 48) { g.fillStyle = shadeHex(c, 0.9 + R() * 0.2); g.beginPath(); g.roundRect(x + 2, y + 2, 44, 28, 6); g.fill(); } }),
  planks: (c = "#a9743f") => ctex("planks" + c, 256, 256, (g, w, h) => { const R = rng(13); for (let x = 0; x < w; x += 32) { g.fillStyle = shadeHex(c, 0.88 + R() * 0.22); g.fillRect(x, 0, 32, h); g.fillStyle = shadeHex(c, 0.55); g.fillRect(x, 0, 3, h); for (let k = 0; k < 3; k++) { g.fillRect(x + 8 + R() * 16, R() * h, 2, 18); } } }),
  plaster: (c = "#f1e4c8") => ctex("plaster" + c, 256, 256, (g, w, h) => { const R = rng(17); g.fillStyle = c; g.fillRect(0, 0, w, h); speckle(g, w, h, [shadeHex(c, 0.94), shadeHex(c, 1.03)], 120, 3, 14, R); }),
  roof: (c = "#b4533a") => ctex("roof" + c, 256, 256, (g, w, h) => { const R = rng(19); g.fillStyle = shadeHex(c, 0.6); g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 24) for (let x = (y / 24) % 2 ? -16 : 0; x < w; x += 32) { g.fillStyle = shadeHex(c, 0.9 + R() * 0.2); g.beginPath(); g.roundRect(x + 1, y + 1, 30, 21, [0, 0, 10, 10]); g.fill(); } }),
  shingles: (c = "#7d6a5a") => ctex("shing" + c, 256, 256, (g, w, h) => { const R = rng(23); g.fillStyle = shadeHex(c, 0.6); g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 20) for (let x = (y / 20) % 2 ? -10 : 0; x < w; x += 20) { g.fillStyle = shadeHex(c, 0.85 + R() * 0.3); g.beginPath(); g.roundRect(x + 1, y + 1, 18, 18, [0, 0, 9, 9]); g.fill(); } }),
  water: (c = "#3f8fb8") => ctex("water" + c, 256, 256, (g, w, h) => { const R = rng(29); g.fillStyle = c; g.fillRect(0, 0, w, h); g.strokeStyle = shadeHex(c, 1.35); g.lineWidth = 3; g.lineCap = "round"; for (let i = 0; i < 40; i++) { const x = R() * w, y = R() * h, l = 10 + R() * 26; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 4, x + l, y); g.stroke(); } }),
  bark: (c = "#6b4a30") => ctex("bark" + c, 128, 256, (g, w, h) => { const R = rng(31); g.fillStyle = c; g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { g.fillStyle = shadeHex(c, 0.7); g.fillRect(R() * w, R() * h, 3, 20 + R() * 40); } }),
  leaves: (c = "#3f7d3a") => ctex("leaves" + c, 256, 256, (g, w, h) => { const R = rng(37); g.fillStyle = c; g.fillRect(0, 0, w, h); speckle(g, w, h, [shadeHex(c, 0.8), shadeHex(c, 1.18), shadeHex(c, 0.7)], 300, 4, 12, R); }),
  snow: () => ctex("snow", 128, 128, (g, w, h) => { const R = rng(41); g.fillStyle = "#f4f6fb"; g.fillRect(0, 0, w, h); speckle(g, w, h, ["#dfe6f2", "#ffffff"], 60, 3, 9, R); }),
  rock: (c = "#7c7a78") => ctex("rock" + c, 256, 256, (g, w, h) => { const R = rng(43); g.fillStyle = c; g.fillRect(0, 0, w, h); speckle(g, w, h, [shadeHex(c, 0.8), shadeHex(c, 1.15), shadeHex(c, 0.65)], 140, 5, 22, R); }),
};
export function shadeHex(c, k) {
  const n = parseInt(c.slice(1), 16), ch = (v) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255)}${ch((n >> 8) & 255)}${ch(n & 255)}`;
}

// ------------------------------------------------------------------ materiales toon
const GRAD = (() => { const d = new Uint8Array([150, 150, 255, 255]); const t = new THREE.DataTexture(d, 4, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const MATS = new Map();
/** estilo: "toon" (plano + tinta, el original) o "suave" (luz suave, oclusión ambiental, tinta solo en personajes 3D).
 *  Lo fija la historia con `export const LOOK = "suave"` (se lee antes de build). */
export let LOOK = "toon";
/** material del mundo: toon de 2 tonos, o estándar mate en LOOK "suave". tile = metros por repetición (tbox) */
export function toon(color = "#ffffff", map = null, opts = {}) {
  const key = LOOK + color + (map ? map.uuid : "") + JSON.stringify(opts);
  if (MATS.has(key)) return MATS.get(key);
  const m = LOOK === "suave"
    ? MEJORAS.pbr?.(map?.name, color, opts) ?? patina(new THREE.MeshStandardMaterial({ color, map, roughness: opts.roughness ?? 0.9, metalness: opts.metalness ?? 0, ...opts }))
    : new THREE.MeshToonMaterial({ color, map, gradientMap: GRAD, ...opts });
  MATS.set(key, m); return m;
}
/** pátina (2026-12-22): los objetos de un solo color dejan de verse como plástico liso. Agrega manchas suaves, relieve fino y brillo desigual,
 *  con medidas reales (m) sobre el propio objeto. Se apaga con toon(c, null, { patina: false }). */
let PATINA = null;
const texPatina = () => PATINA ??= (() => { const n = 256, d = new Uint8Array(n * n * 4), r = rng(77), g = [4, 16, 64, 128].map((p) => { const a = new Float32Array(p * p); for (let i = 0; i < p * p; i++) a[i] = r(); return [p, a]; });
  const v = ([p, a], x, y) => { x *= p / n; y *= p / n; const xi = Math.floor(x), yi = Math.floor(y), fx = smooth(x - xi), fy = smooth(y - yi), q = (i, j) => a[((j + p) % p) * p + ((i + p) % p)]; return lerp(lerp(q(xi, yi), q(xi + 1, yi), fx), lerp(q(xi, yi + 1), q(xi + 1, yi + 1), fx), fy); };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const a = v(g[0], x, y), b = v(g[1], x, y), c = v(g[2], x, y), e = v(g[3], x, y), i = (y * n + x) * 4; d[i] = 255 * (0.5 * a + 0.35 * b + 0.15 * c); d[i + 1] = 255 * (0.25 * b + 0.4 * c + 0.35 * e); d[i + 2] = 255 * b; d[i + 3] = 255; }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; })();
function patina(m) {
  if (m.map || m.bumpMap || m.transparent || m.vertexColors || m.userData.patina === false || m.emissiveIntensity * (m.emissive.r + m.emissive.g + m.emissive.b) > 0) return m;
  m.onBeforeCompile = (s) => { s.uniforms.uPat = { value: texPatina() };
    s.vertexShader = "varying vec3 vPp, vPn;\n" + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
      mat4 mP = modelMatrix;
      #ifdef USE_INSTANCING
        mP = mP * instanceMatrix;
      #endif
      vPp = position * vec3(length(mP[0].xyz), length(mP[1].xyz), length(mP[2].xyz)); vPn = normal;`);
    s.fragmentShader = "uniform sampler2D uPat; varying vec3 vPp, vPn; vec4 gPa, gPb;\n" + s.fragmentShader
      .replace("#include <color_fragment>", `#include <color_fragment>
        { vec3 a = abs(vPn); vec2 q = a.x > a.y && a.x > a.z ? vPp.zy : a.y > a.z ? vPp.xz : vPp.xy; gPa = texture2D(uPat, q * 0.9 + 0.13); gPb = texture2D(uPat, q * 6.0); diffuseColor.rgb *= 0.86 + 0.2 * gPa.r + 0.08 * gPb.g; }`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n roughnessFactor = clamp(roughnessFactor * (0.78 + 0.3 * gPa.b + 0.16 * gPb.g), 0.04, 1.0);")
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
        { float h = (gPb.g * 0.0011 + gPb.r * 0.0016); vec3 px = dFdx(vViewPosition), py = dFdy(vViewPosition); vec3 r1 = cross(py, normal), r2 = cross(normal, px); float dt = dot(px, r1); vec3 gr = sign(dt) * (dFdx(h) * r1 + dFdy(h) * r2); normal = normalize(abs(dt) * normal + gr * 0.8); }`); };
  m.customProgramCacheKey = () => "patina"; return m;
}
/** contorno de tinta para mallas 3D (casco invertido, grosor constante en pantalla). px = grosor a 1080 de ancho */
const OUTLINES = [];
const olVert = `uniform float k, maxD; varying float vD;
  void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vec3 n = normalize(normalMatrix * normal);
    mv.xyz += n * k * min(-mv.z, maxD); vD = -mv.z; gl_Position = projectionMatrix * mv; }`;
export function outlineMat(px = 3, color = "#241726") {
  const m = new THREE.ShaderMaterial({ uniforms: { k: { value: 0 }, px: { value: px }, maxD: { value: 40 }, col: { value: new THREE.Color(color) } },
    vertexShader: olVert, fragmentShader: "uniform vec3 col; void main(){ gl_FragColor = vec4(col, 1.0); }", side: THREE.BackSide });
  OUTLINES.push(m); return m;
}
const ndOutlineMats = new Map();
/** añade contorno a una malla (hijo que comparte geometría) */
export function withOutline(mesh, px = 3, color) {
  const o = new THREE.Mesh(mesh.geometry, outlineMat(px, color)); o.userData.nd = "outline"; o.castShadow = false; o.receiveShadow = false;
  mesh.add(o); return mesh;
}

// ------------------------------------------------------------------ escena
export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(40, W / H, 0.1, FAR);
export const root = new THREE.Group(); scene.add(root);
export const sun = new THREE.DirectionalLight(0xffffff, 2.2);
// Sombra suave de verdad (PCSS): nítida donde el objeto toca el suelo y cada vez más difusa al alejarse, como con el sol real.
// Solo para el sol: shadowFocus() le pasa el tamaño por shadow.radius (>= 100); las demás luces siguen con la sombra de three.
{ const T = THREE.ShaderChunk, B = "#elif defined( SHADOWMAP_TYPE_PCF_SOFT )", F = "float getShadow( sampler2D shadowMap,", c = T.shadowmap_pars_fragment; if (!c.includes(B) || !c.includes(F)) throw new Error("three cambió el código de sombras");
  T.shadowmap_pars_fragment = c.replace(F, `
	float sombraSuave( sampler2D m, vec2 tam, float radio, vec3 q ) {
		float cot = floor( radio / 100.0 - 1.0 ) / 20.0, k = mod( radio, 100.0 ) / 50.0, px = 1.0 / tam.x, pend = 0.036 * cot / max( k, 1e-4 );   // pend: cuánto cambia la profundidad del suelo por uv (para no darse sombra a sí mismo)
		float giro = 6.2832 * fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ), R = max( k * 0.03, 3.0 * px ), suma = 0.0, n = 0.0;
		for ( int i = 0; i < 14; i ++ ) { float t = float( i ), l = R * sqrt( ( t + 0.5 ) / 14.0 ), a = t * 2.39996 + giro; float d = unpackRGBAToDepth( texture2D( m, q.xy + l * vec2( cos( a ), sin( a ) ) ) ); if ( d < q.z - l * pend ) { suma += d; n += 1.0; } }
		if ( n < 0.5 ) return 1.0;
		float w = clamp( ( q.z - suma / n ) * k, 1.3 * px, R ), luz = 0.0;
		for ( int i = 0; i < 24; i ++ ) { float t = float( i ), l = w * sqrt( ( t + 0.5 ) / 24.0 ), a = t * 2.39996 + giro; luz += step( q.z - l * pend, unpackRGBAToDepth( texture2D( m, q.xy + l * vec2( cos( a ), sin( a ) ) ) ) ); }
		return luz / 24.0;
	}
	` + F).replace(B, `#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			if ( shadowRadius >= 100.0 ) return sombraSuave( shadowMap, shadowMapSize, shadowRadius, shadowCoord.xyz );`); }
sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);
export const hemi = new THREE.HemisphereLight(0xcfe6ff, 0x6a5a40, 1.1); scene.add(hemi);
scene.fog = new THREE.Fog(0xcfe3f0, 60, 900);

/** añade una malla con sombras */
export function add(obj, parent = root, { cast = true, receive = true } = {}) {
  obj.traverse((o) => { if (o.isMesh) { const skip = o.userData.nd === "outline" || o.userData.nd === "hide"; o.castShadow = cast && !skip; o.receiveShadow = receive && !skip; } });
  parent.add(obj); return obj;
}
/** caja con UV a escala del mundo (texel constante): tile = metros por repetición */
export function tboxGeo(w, h, d, tile = 2) {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; // +x -x +y -y +z -z
  for (let face = 0; face < 6; face++) for (let i = 0; i < 4; i++) { const k = face * 4 + i; uv.setXY(k, uv.getX(k) * dims[face][0] / tile, uv.getY(k) * dims[face][1] / tile); }
  return g;
}
export function tbox(w, h, d, mat, x = 0, y = 0, z = 0, yaw = 0, tile = 2, parent = root) {
  const m = new THREE.Mesh(tboxGeo(w, h, d, tile), mat); m.position.set(x, y + h / 2, z); m.rotation.y = yaw; return add(m, parent);
}
/** prisma (techo a dos aguas) de ancho w (x), largo d (z), alto h */
export function gable(w, h, d, mat, tile = 2) {
  const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, h)]);
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2);
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / tile, uv.getY(i) / tile);
  return new THREE.Mesh(g, mat);
}
/** terreno con función de altura h(x, z). seg = subdivisiones */
export function terrain(size, seg, hfun, mat, tile = 6, cx = 0, cz = 0) {
  const g = new THREE.PlaneGeometry(size, size, seg, seg); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) + cx, z = p.getZ(i) + cz; p.setXYZ(i, x, hfun(x, z), z); uv.setXY(i, x / tile, z / tile); }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.castShadow = false; m.receiveShadow = true; root.add(m); return m;
}
export function hill(x, z, r, h, mat, y = 0) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), mat); m.scale.set(r, h, r); m.position.set(x, y, z); return add(m, root, { cast: false }); }
export function mountain(x, z, r, h, rockMat, snow = 0.32, seed = 1) {
  if (LOOK === "suave" && MEJORAS.mountain) return MEJORAS.mountain(x, z, r, h, rockMat, snow, seed);
  const gr = new THREE.Group(); gr.position.set(x, 0, z); gr.rotation.y = hash(seed) * 6;
  const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 9, 1), rockMat); c.position.y = h / 2; gr.add(c);
  if (snow > 0) { const s = new THREE.Mesh(new THREE.ConeGeometry(r * snow * 1.04, h * snow * 1.01, 9, 1), toon("#ffffff", PAINT.snow())); s.position.y = h - (h * snow) / 2 + 0.02 * h; gr.add(s); }
  return add(gr, root, { cast: false });
}
/** árboles: "pino" (conos), "redondo" (copa esférica), "alerce" (alto y angosto), "arbusto" */
/** versiones con más detalle que registran otros módulos (suelos.js: árbol frondoso y arbusto con hojas en el look suave) */
// relieve seguro: en cantos vistos de lado la derivada puede ser cero y normalizar daba puntos blancos (NaN) que el brillo agrandaba
THREE.ShaderChunk.bumpmap_pars_fragment = THREE.ShaderChunk.bumpmap_pars_fragment.replace("return normalize( abs( fDet ) * surf_norm - vGrad );", "vec3 qN = abs( fDet ) * surf_norm - vGrad; float lN = dot( qN, qN ); return lN > 1e-20 ? qN * inversesqrt( lN ) : surf_norm;");
export const MEJORAS = {};
export function tree(x, z, s = 1, kind = "pino", seed = 1, y = 0) {
  if (LOOK === "suave" && MEJORAS.tree) { const r = MEJORAS.tree(x, z, s, kind, seed, y); if (r) return r; }
  const gr = new THREE.Group(); gr.position.set(x, y, z); gr.rotation.y = hash(seed, 2) * 6; gr.scale.setScalar(s * (0.85 + 0.3 * hash(seed, 5)));
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 2, 6), toon("#ffffff", PAINT.bark())); trunk.position.y = 1; gr.add(trunk);
  const green = ["#3f7d3a", "#4b8a3c", "#356b37", "#5a9440"][Math.floor(hash(seed, 9) * 4)], lm = toon("#ffffff", PAINT.leaves(green));
  if (kind === "pino" || kind === "alerce") {
    const n = kind === "alerce" ? 4 : 3, wd = kind === "alerce" ? 0.9 : 1.6;
    for (let i = 0; i < n; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(wd * (1 - i * 0.2), 2.4, 8), lm); c.position.y = 2 + i * 1.3; gr.add(c); }
  } else if (kind === "redondo") {
    const c = new THREE.Mesh(new THREE.IcosahedronGeometry(1.6, 1), lm); c.position.y = 3.1; c.scale.y = 0.9; gr.add(c);
    const c2 = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1, 1), lm); c2.position.set(0.9, 2.6, 0.3); gr.add(c2);
  } else { trunk.visible = false; const c = new THREE.Mesh(new THREE.IcosahedronGeometry(0.8, 1), lm); c.position.y = 0.5; gr.add(c); }
  return add(gr);
}
/** casa simple con techo a dos aguas, puerta y ventanas pintadas */
export function house(x, z, w = 6, d = 5, h = 3.2, wall = "#f1e4c8", roof = "#b4533a", yaw = 0, y = 0, seed = 1) {
  if (LOOK === "suave" && MEJORAS.house) return MEJORAS.house(x, z, w, d, h, wall, roof, yaw, y, seed);
  const gr = new THREE.Group(); gr.position.set(x, y, z); gr.rotation.y = yaw;
  const wt = ctex(`fach${wall}${seed}`, 256, 128, (g, cw, ch) => {
    g.fillStyle = wall; g.fillRect(0, 0, cw, ch); speckle(g, cw, ch, [shadeHex(wall, 0.94), shadeHex(wall, 1.03)], 60, 2, 8, rng(seed));
    const win = (wx) => { g.fillStyle = "#3b4a5a"; g.fillRect(wx, 40, 34, 40); g.strokeStyle = shadeHex(wall, 0.55); g.lineWidth = 5; g.strokeRect(wx, 40, 34, 40); g.fillStyle = "#7a5034"; g.fillRect(wx - 6, 36, 46, 6); };
    win(30); win(cw - 64); g.fillStyle = "#6b3f26"; g.fillRect(cw / 2 - 20, 52, 40, 76); g.strokeStyle = "#3d2414"; g.lineWidth = 4; g.strokeRect(cw / 2 - 20, 52, 40, 76);
  }, false);
  const walls = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [toon("#ffffff", wt), toon("#ffffff", wt), toon(wall), toon(wall), toon("#ffffff", wt), toon("#ffffff", wt)]);
  walls.position.y = h / 2; gr.add(walls);
  const rf = gable(w + 0.6, h * 0.55, d + 0.6, toon("#ffffff", PAINT.roof(roof)), 1.5); rf.position.y = h; gr.add(rf);
  return add(gr);
}
/** agua plana (lago, río): se marca para el pase de normales con normal plana */
export function water(w, d, x = 0, y = 0, z = 0, color = "#3f8fb8") {
  if (LOOK === "suave" && MEJORAS.water) return MEJORAS.water(w, d, x, y, z, color);
  const t = PAINT.water(color).clone(); t.needsUpdate = true; t.repeat.set(w / 8, d / 8);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), (LOOK === "suave" ? new THREE.MeshStandardMaterial({ color: "#ffffff", map: t, roughness: 0.35, metalness: 0 }) : new THREE.MeshToonMaterial({ color: "#ffffff", map: t, gradientMap: GRAD })));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; m.userData.nd = "water"; root.add(m);
  m.userData.flow = (f, vx = 0, vz = 0.004) => { t.offset.set(f * vx, f * vz); };
  return m;
}
/** nube pintada (billboard lejano) */
export function cloud(x, y, z, s = 30, seed = 1) {
  if (LOOK === "suave" && MEJORAS.cloud) return MEJORAS.cloud(x, y, z, s, seed);
  const t = ctex("cloud" + (seed % 4), 512, 256, (g, cw, ch) => {
    const R = rng(seed * 13 + 1); g.fillStyle = "#ffffff";
    for (let i = 0; i < 9; i++) { const bx = cw * (0.2 + 0.6 * R()), by = ch * (0.45 + 0.2 * R()), r = ch * (0.18 + 0.16 * R()); g.beginPath(); g.arc(bx, by, r, 0, 7); g.fill(); }
    g.fillRect(cw * 0.15, ch * 0.55, cw * 0.7, ch * 0.18);
    g.globalCompositeOperation = "source-atop"; const gr = g.createLinearGradient(0, ch * 0.3, 0, ch * 0.8); gr.addColorStop(0, "#ffffff"); gr.addColorStop(1, "#c9d6e6"); g.fillStyle = gr; g.fillRect(0, 0, cw, ch);
  }, false);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false }));
  m.position.set(x, y, z); m.userData.nd = "hide"; m.userData.billboard = true; root.add(m); return m;
}

// ------------------------------------------------------------------ cielo y luces
const skyMat = new THREE.ShaderMaterial({
  uniforms: { top: { value: new THREE.Color("#5aa0e0") }, hor: { value: new THREE.Color("#cfe3f0") }, sunDir: { value: new THREE.Vector3(0, 1, 0) },
    sunCol: { value: new THREE.Color("#ffffff") }, disc: { value: 0 }, halo: { value: 0 }, stars: { value: 0 }, moon: { value: 0 } },
  vertexShader: "varying vec3 vW; void main(){ vW = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float disc, halo, stars, moon; varying vec3 vW;
    void main(){
      vec3 v = normalize(vW); float t = pow(clamp(v.y * 1.6 + 0.02, 0.0, 1.0), 0.7);
      vec3 c = mix(hor, top, t);
      float d = max(dot(v, sunDir), 0.0);
      c += sunCol * halo * (pow(d, 6.0) * 0.35 * (1.0 - t * 0.7) + pow(d, 60.0) * 0.6);   // resplandor alrededor del sol
      float r = mix(0.9995, 0.99965, moon);
      float dk = smoothstep(r - 0.00012, r, d) * disc;
      c = mix(c, mix(sunCol * 9.0, vec3(2.4, 2.45, 2.6), moon), dk);                      // disco del sol o la luna
      if (stars > 0.0) { vec3 q = floor(v * 520.0); float h = fract(sin(dot(q, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
        c += vec3(1.6) * step(0.9982, h) * stars * smoothstep(0.02, 0.25, v.y) * (0.5 + 0.5 * fract(h * 97.0)); }
      gl_FragColor = vec4(c, 1.0); }`,
  side: THREE.BackSide, depthWrite: false, fog: false,
});
export const sky = new THREE.Mesh(new THREE.SphereGeometry(FAR * 0.9, 32, 16), skyMat); sky.userData.nd = "hide"; sky.renderOrder = -10; scene.add(sky);

/** momentos del día (los nombres en español son los nuevos): manana, mediodia, tarde, atardecer, noche (+ day golden storm night).
 *  glow = cuánto se encienden faroles, ventanas y fuegos (0 de día, 1 de noche). bloom = brillo alrededor de lo luminoso. */
const LDEF = { disc: 1, halo: 0.6, stars: 0, moon: 0, glow: 0, bloom: 0.25, bloomThr: 1.8 };
export const LIGHTS = {
  manana: { top: "#6aa3dc", hor: "#f4dcc2", fog: [250, 3500], sunAz: 95, sunEl: 14, sun: "#ffd6a8", sunI: 2.5, hemiSky: "#b5cdf0", hemiGround: "#7a6a55", hemiI: 1.0, card: "#fff1e2", sat: 1.1, lift: [0.01, 0.01, 0.02], gain: [1.02, 1.0, 0.96], disc: 1, halo: 0.9, stars: 0, moon: 0, glow: 0.05, bloom: 0.3, bloomThr: 1.6 },
  mediodia: { top: "#3f8ad8", hor: "#cfe2f2", fog: [300, 4000], sunAz: 35, sunEl: 58, sun: "#fff3df", sunI: 3.0, hemiSky: "#b8d4ff", hemiGround: "#6f6046", hemiI: 1.15, card: "#ffffff", sat: 1.15, lift: [0.0, 0.0, 0.015], gain: [1.0, 1.0, 1.0], disc: 1, halo: 0.5, stars: 0, moon: 0, glow: 0, bloom: 0.22, bloomThr: 2.0 },
  tarde: { top: "#5677b8", hor: "#f6c48c", fog: [200, 3000], sunAz: 290, sunEl: 15, sun: "#ffb46a", sunI: 3.1, hemiSky: "#a9b8e6", hemiGround: "#6a4a30", hemiI: 0.85, card: "#ffe0bd", sat: 1.18, lift: [0.02, 0.0, 0.01], gain: [1.05, 0.98, 0.9], disc: 1, halo: 1.1, stars: 0, moon: 0, glow: 0.15, bloom: 0.4, bloomThr: 1.4 },
  atardecer: { top: "#33427e", hor: "#ff925a", fog: [150, 2500], sunAz: 285, sunEl: 3, relleno: 0.5, sun: "#ff7440", sunI: 2.2, hemiSky: "#8481bf", hemiGround: "#4a3020", hemiI: 0.75, card: "#ffc6a2", sat: 1.22, lift: [0.02, 0.0, 0.03], gain: [1.05, 0.95, 0.95], disc: 1, halo: 1.6, stars: 0.15, moon: 0, glow: 0.75, bloom: 0.6, bloomThr: 1.0 },
  noche: { top: "#0a1636", hor: "#2c4482", fog: [120, 2200], sunAz: 210, sunEl: 38, relleno: 1.5, sun: "#a9c0ff", sunI: 1.7, hemiSky: "#6482cc", hemiGround: "#2a3354", hemiI: 1.7, card: "#cbd5f6", sat: 1.1, lift: [0.0, 0.01, 0.035], gain: [0.9, 0.95, 1.12], disc: 0.8, halo: 0.35, stars: 1, moon: 1, glow: 1, bloom: 0.95, bloomThr: 0.55 },
  // de noche bajo focos: estadio (luz blanca que cae de las torres) y concierto (contraluz violeta) (2026-12-22)
  estadio: { top: "#060a18", hor: "#1a2544", fog: [140, 1800], sunAz: 28, sunEl: 52, sun: "#f6f8ff", sunI: 3.0, hemiSky: "#a9bdf0", hemiGround: "#3f5a34", hemiI: 1.05, card: "#fbfcff", sat: 1.18, lift: [0.0, 0.005, 0.02], gain: [1.0, 1.0, 1.03], disc: 0, halo: 0.25, stars: 0.6, moon: 1, glow: 1, bloom: 0.7, bloomThr: 1.5 },
  concierto: { top: "#0b0820", hor: "#2a1450", fog: [60, 700], sunAz: 160, sunEl: 40, sun: "#ff8ae0", sunI: 1.7, hemiSky: "#7a6ae0", hemiGround: "#3a1c4a", hemiI: 1.0, card: "#f3ecff", sat: 1.18, lift: [0.01, 0.0, 0.03], gain: [1.02, 0.97, 1.08], disc: 0, halo: 0.25, stars: 0.3, moon: 1, glow: 1, bloom: 1.0, bloomThr: 0.9 },
  day: { top: "#4f97dd", hor: "#d3e6f2", fog: [70, 900], sunAz: 35, sunEl: 50, sun: "#fff4e0", sunI: 2.3, hemiSky: "#d2e6ff", hemiGround: "#6f6046", hemiI: 1.15, card: "#ffffff", sat: 1.12, lift: [0.0, 0.0, 0.01], gain: [1.0, 1.0, 1.0] },
  golden: { top: "#5d7fc0", hor: "#f2c890", fog: [60, 800], sunAz: 318, sunEl: 18, sun: "#ffc27a", sunI: 2.5, hemiSky: "#f4d2a8", hemiGround: "#5a4632", hemiI: 0.95, card: "#ffe6c8", sat: 1.15, lift: [0.02, 0.0, 0.0], gain: [1.04, 0.98, 0.9] },
  storm: { top: "#5e6d80", hor: "#a9b4be", fog: [40, 520], sunAz: 25, sunEl: 62, sun: "#e6ecf2", sunI: 1.1, hemiSky: "#c4cfdb", hemiGround: "#4b4a44", hemiI: 1.35, card: "#d8e0ea", sat: 0.92, lift: [0.0, 0.01, 0.02], gain: [0.95, 0.98, 1.03] },
  night: { top: "#0f1d3d", hor: "#33507e", fog: [40, 600], sunAz: 20, sunEl: 45, sun: "#9db8ff", sunI: 0.9, hemiSky: "#5470a8", hemiGround: "#1d2333", hemiI: 1.0, card: "#a7b9e6", sat: 0.95, lift: [0.0, 0.01, 0.04], gain: [0.85, 0.92, 1.1] },
};
const C = (h) => new THREE.Color(h);
const mixL = (a, b, t) => {
  const o = {};
  for (const k of Object.keys(a)) {
    const va = a[k], vb = b[k];
    if (k === "foto") o[k] = t < 0.5 ? va : vb;
    else if (typeof va === "number") o[k] = lerp(va, vb, t);
    else if (Array.isArray(va)) o[k] = va.map((v, i) => lerp(v, vb[i], t));
    else o[k] = "#" + C(va).lerp(C(vb), t).getHexString();
  }
  return o;
};
for (const k of Object.keys(LIGHTS)) LIGHTS[k] = { ...LDEF, ...LIGHTS[k] };
LIGHTS.night = { ...LIGHTS.night, stars: 1, moon: 1, disc: 0.8, glow: 1, bloom: 0.9, bloomThr: 0.55 };
LIGHTS.estadio.foto = LIGHTS.concierto.foto = "luces"; // foto que reflejan los objetos (si no se dice, se elige por la hora)
LIGHTS.golden = { ...LIGHTS.golden, halo: 1.1, glow: 0.15, bloom: 0.4, bloomThr: 1.4 };
export let LIGHT = LIGHTS.day;
/** aplica un preset de luz, o una mezcla: applyLight("day", "golden", 0.3) */
export function applyLight(a, b, t = 0) {
  const full = (x) => ({ ...LDEF, ...(LIGHTS[x] || x) });
  const L = b ? mixL(full(a), full(b), t) : full(a);
  LIGHT = L;
  skyMat.uniforms.top.value.set(L.top); skyMat.uniforms.hor.value.set(L.hor);
  scene.fog.color.set(L.hor); scene.fog.near = L.fog[0]; scene.fog.far = L.fog[1];
  sun.color.set(L.sun); sun.intensity = L.sunI; hemi.color.set(L.hemiSky); hemi.groundColor.set(L.hemiGround); hemi.intensity = L.hemiI;
  const az = THREE.MathUtils.degToRad(L.sunAz), el = THREE.MathUtils.degToRad(L.sunEl);
  SUNDIR.set(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)).normalize();
  const su = skyMat.uniforms; su.sunDir.value.copy(SUNDIR); su.sunCol.value.set(L.sun); su.disc.value = L.disc; su.halo.value = L.halo; su.stars.value = L.stars; su.moon.value = L.moon;
  for (const c of CARDS) c.mat.color.set(L.card);
  entorno(L); reflejosLuz(L); relleno.color.set(L.hemiSky); relleno.intensity = LOOK === "suave" ? L.relleno ?? 0 : 0;
  post.uniforms.solCol.value.set(L.sun); post.uniforms.somTinte.value.set(L.hemiSky); post.uniforms.scat.value = LOOK === "suave" ? 0.3 * L.halo * (L.moon ? 0.35 : 1) : 0;
  { const c = post.uniforms.somTinte.value, m = Math.max(c.r, c.g, c.b, 0.01); c.multiplyScalar(1 / m); const d = post.uniforms.solTinte.value.set(L.sun), n = Math.max(d.r, d.g, d.b, 0.01); d.multiplyScalar(1 / n); }
  post.uniforms.sat.value = L.sat; post.uniforms.lift.value.set(...L.lift); post.uniforms.gain.value.set(...L.gain);
}
const SUNDIR = new THREE.Vector3(0, 1, 0);
/** luz de entorno (2026-12-22): el cielo del momento se hornea en un mapa que ilumina y se refleja en TODOS los objetos (metal, agua, plástico,
 *  vidrio, cuero...). Reemplaza parte de la luz hemisférica pareja, así cada cara del objeto recibe un color distinto según hacia dónde mira. */
const ENTORNOS = new Map(); let PMREM = null;
const envMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sue: { value: new THREE.Color() }, sol: { value: new THREE.Color() }, dir: { value: new THREE.Vector3() }, k: { value: 1 }, h: { value: 0 }, foto: { value: null }, fk: { value: 0 }, prom: { value: 1 } },
  vertexShader: "varying vec3 v; void main(){ v = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: `uniform vec3 top, hor, sue, sol, dir; uniform float k, h, fk, prom; uniform sampler2D foto; varying vec3 v; void main(){ vec3 d = normalize(v);
    vec3 c = d.y > 0.0 ? mix(hor, top, pow(clamp(d.y * 1.4, 0.0, 1.0), 0.6)) : mix(hor * 0.8, sue, smoothstep(0.0, -0.25, d.y));
    float s = max(dot(d, dir), 0.0); c += sol * h * (pow(s, 8.0) * 0.9 + pow(s, 90.0) * 5.0);
    if (fk > 0.0) { vec3 q = min(texture2D(foto, vec2(atan(d.z, d.x) * 0.159155 + 0.5, asin(clamp(d.y, -1.0, 1.0)) * 0.31831 + 0.5)).rgb / prom, vec3(24.0)); vec3 am = (top * 0.6 + hor + sue * 0.4) * 0.5; c = q * mix(vec3(dot(am, vec3(0.33))), am, 0.4) * fk + sol * h * pow(s, 60.0) * 3.0; }
    gl_FragColor = vec4(c * k, 1.0); }` });
/** luz de relleno: viene desde el lado de la cámara para que de noche lo que está cerca no quede negro (campo `relleno` de cada luz) */
const relleno = new THREE.DirectionalLight(0xffffff, 0); scene.add(relleno, relleno.target);
const envScene = new THREE.Scene(); envScene.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), envMat));
function entorno(L) {
  if (LOOK !== "suave") { scene.environment = null; return; }
  const q = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b].map((v) => Math.round(v * 24)).join(","); };
  const key = [q(L.top), q(L.hor), q(L.hemiSky), q(L.hemiGround), q(L.sun), Math.round(L.sunAz / 6), Math.round(L.sunEl / 4), Math.round(L.hemiI * 12)].join("|");
  if (!ENTORNOS.has(key)) {
    PMREM ??= new THREE.PMREMGenerator(renderer); const u = envMat.uniforms;
    u.top.value.set(L.top).lerp(tmpC.set(L.hemiSky), 0.6); u.hor.value.set(L.hor).lerp(tmpC.set(L.hemiSky), 0.35); u.sue.value.set(L.hemiGround); u.sol.value.set(L.sun); u.dir.value.copy(SUNDIR); u.k.value = 0.26 * L.hemiI; u.h.value = L.moon ? 0.5 : 1.1;
    const t = renderer.getRenderTarget(); ENTORNOS.set(key, PMREM.fromScene(envScene, 0.02).texture); renderer.setRenderTarget(t);
  }
  scene.environment = ENTORNOS.get(key); hemi.intensity = L.hemiI * 0.6;
}

/** reflejos con fotos reales de 360° (reflejos/*.exr, dominio público CC0 de Poly Haven): metal, vidrio, loza y barniz reflejan un lugar de verdad,
 *  teñido con la luz del momento. Lugar: casa | dia | atardecer | luces | estudio | ciudad. La historia lo fija con `export const REFLEJO = "casa"`
 *  o por cuadro con st.reflejo; si no, se elige por la luz. */
const FOTOS = new Map(), REFLEJAN = [], FOTO_ENV = new Map(); let FOTO = null;
async function cargarFotos() {
  const { EXRLoader } = await import("/motor/node_modules/three/examples/jsm/loaders/EXRLoader.js"), L = new EXRLoader(); L.setDataType(THREE.FloatType);
  await Promise.all(["casa", "dia", "atardecer", "luces", "estudio", "ciudad"].map(async (n) => { const t = await L.loadAsync(`/motor/web/reflejos/${n}.exr`), d = t.image.data; let s = 0, c = 0; for (let i = 0; i < d.length; i += 4 * 7) { s += Math.min(20, (d[i] + d[i + 1] + d[i + 2]) / 3); c++; }
    t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = THREE.RepeatWrapping; t.generateMipmaps = false; t.needsUpdate = true; FOTOS.set(n, { t, prom: s / c }); }));
}
/** hace que un material refleje la foto del lugar; k = cuánto (metal 1.2, barniz 0.7, tela 0.4) */
export function reflejo(m, k = 1) { REFLEJAN.push([m, k]); m.envMapIntensity = k; return m; }
function reflejosLuz(L) {
  if (LOOK !== "suave" || !FOTOS.size || !REFLEJAN.length) return;
  const n = FOTO ?? STORY?.REFLEJO ?? L.foto ?? (L.moon ? "ciudad" : L.sunEl < 20 ? "atardecer" : "dia"), F = FOTOS.get(n) ?? FOTOS.get("dia"), u = envMat.uniforms;
  const q = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b].map((v) => Math.round(v * 12)).join(","); }, key = [n, q(L.hemiSky), q(L.hemiGround), q(L.sun), Math.round(L.sunAz / 12), Math.round(L.sunEl / 8), Math.round(L.hemiI * 8)].join("|");
  if (!FOTO_ENV.has(key)) { PMREM ??= new THREE.PMREMGenerator(renderer);
    u.top.value.set(L.hemiSky); u.hor.value.set(L.hor).lerp(tmpC.set(L.hemiSky), 0.35); u.sue.value.set(L.hemiGround); u.sol.value.set(L.sun); u.dir.value.copy(SUNDIR); u.h.value = L.moon ? 0.15 : 0.5; u.foto.value = F.t; u.prom.value = F.prom; u.fk.value = 0.85 * L.hemiI;
    const t = renderer.getRenderTarget(); FOTO_ENV.set(key, PMREM.fromScene(envScene, 0).texture); renderer.setRenderTarget(t); u.fk.value = 0; }
  const t = FOTO_ENV.get(key); for (const [m] of REFLEJAN) if (m.envMap !== t) m.envMap = t;
}

// ------------------------------------------------------------------ luces locales (faroles, ventanas, fuego)
const LUCES = [], BRILLOS = [], EMISIVOS = [], tmpC = new THREE.Color();
/** luz puntual (farol, fogata, vela). I ~ 25-60, alcance en m. opts: {flicker (fuego), siempre (encendida también de día)}.
 *  Tiñe también a los personajes cercanos. */
export function luz(x, y, z, color = "#ffb35a", I = 30, dist = 16, opts = {}) {
  const l = new THREE.PointLight(color, 0, dist, 2); l.position.set(x, y, z); root.add(l);
  const e = { l, I, col: new THREE.Color(color), flicker: !!opts.flicker, siempre: !!opts.siempre, seed: LUCES.length * 7 + 3, k: 0 };
  LUCES.push(e); return l;
}
/** material que brilla (ampolleta, fuego, vitral): k = intensidad (2-8). De día se ve apagado (color `dia`, p. ej. vidrio
 *  oscuro) salvo siempre=true. Se enciende solo al atardecer y de noche. */
export function brillo(color = "#fff2cc", k = 5, siempre = false, dia = null) {
  const m = new THREE.MeshBasicMaterial({ color }); BRILLOS.push({ m, base: new THREE.Color(color), dia: new THREE.Color(dia ?? color), k, siempre }); return m;
}
/** registra un MeshStandardMaterial con emissive (ventanas iluminadas): intensidad = k × glow */
export function emisivo(mat, k = 1.5) { EMISIVOS.push({ m: mat, k }); return mat; }
function updateLuces(f) {
  const g = LIGHT.glow ?? 0;
  for (const e of LUCES) {
    const fl = e.flicker ? 0.8 + 0.13 * noise1(f / 2.3, e.seed) + 0.07 * noise1(f / 0.9, e.seed + 1) : 1;
    e.k = (e.siempre ? 1 : g) * fl * (e.l.userData.dim ?? 1); e.l.intensity = e.I * e.k;
  }
  for (const b of BRILLOS) { if (b.siempre) b.m.color.copy(b.base).multiplyScalar(b.k); else b.m.color.copy(b.dia).lerp(tmpC.copy(b.base).multiplyScalar(b.k), g); }
  for (const e of EMISIVOS) e.m.emissiveIntensity = e.k * g;
}
/** color de las cartas cerca de luces: se acerca al color de la luz (no lo suma), como una cara iluminada por el fuego */
const DOM = { w: 0, dir: new THREE.Vector3(), col: new THREE.Color() };
const cardTint = (x, y, z, out) => {
  let W = 0; tmpC.setRGB(0, 0, 0); DOM.w = 0; DOM.dir.set(0, 0, 0);
  for (const e of LUCES) {
    if (e.k <= 0.01) continue;
    const d2 = (e.l.position.x - x) ** 2 + (e.l.position.y - y - 1) ** 2 + (e.l.position.z - z) ** 2, r = e.l.distance;
    const w = (e.I * e.k * 0.07) / (1 + d2 * 0.5) * Math.max(0, 1 - Math.sqrt(d2) / r);
    tmpC.r += e.col.r * w; tmpC.g += e.col.g * w; tmpC.b += e.col.b * w; W += w;
    const d = Math.sqrt(d2) || 1; DOM.dir.x += w * (e.l.position.x - x) / d; DOM.dir.y += w * (e.l.position.y - y - 1) / d; DOM.dir.z += w * (e.l.position.z - z) / d;
  }
  if (W > 0.001) { const a = Math.min(0.8, W); tmpC.multiplyScalar(1.15 / W); out.lerp(tmpC, a); DOM.w = W; DOM.col.copy(tmpC); DOM.dir.normalize(); }
  return DOM;
};
/** centra la sombra del sol en la acción del plano */
export function shadowFocus(x, y, z, r = 25) {
  sun.target.position.set(x, y, z); sun.position.set(x + SUNDIR.x * 200, y + SUNDIR.y * 200, z + SUNDIR.z * 200);
  const c = sun.shadow.camera; c.left = -r; c.right = r; c.top = r; c.bottom = -r; const cerca = r <= 14; c.near = cerca ? 100 : 10; c.far = cerca ? 300 : 450; c.updateProjectionMatrix();
  // sesgo en metros según el tamaño de cada punto de sombra: antes era fijo (17 cm) y los objetos chicos (tazas, pelotas) no daban sombra
  const px = 2 * r / sun.shadow.mapSize.x, m = LOOK === "suave" ? 0.004 + px * (1.5 + 1.2 / Math.max(0.12, Math.tan(Math.asin(clamp(SUNDIR.y, 0.02, 0.999))))) : 0.176;
  sun.shadow.bias = -m / (c.far - c.near); sun.shadow.normalBias = LOOK === "suave" ? clamp(px * 3, 0.004, 0.03) : 0.03;
  // radius lleva dos datos: 100 x (1 + 20 x cotangente de la altura del sol) + 50 x k, con k = penumbra en uv por unidad de profundidad (0.036 = sol un poco más grande que el real, para que se note)
  const cot = clamp(1 / Math.tan(Math.asin(clamp(SUNDIR.y, 0.05, 0.99))), 0.8, 8);
  sun.shadow.radius = LOOK === "suave" ? 100 * (1 + Math.round(cot * 20)) + Math.min(95, 50 * (c.far - c.near) * 0.036 * SOMBRA / (2 * r)) : 1;
}
/** qué tan difusas son las sombras del sol en este cuadro (1 = normal, 2 = nublado); se elige con `sombra` en lo que devuelve frame() */
let SOMBRA = 1;

// ------------------------------------------------------------------ cartas (personajes y efectos 2D)
const CARDS = [];
const POOL = new Map();
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
const blobTex = ctex("blob", 128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, "rgba(20,10,30,0.55)"); gr.addColorStop(0.6, "rgba(20,10,30,0.35)"); gr.addColorStop(1, "rgba(20,10,30,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, false);
export const SU = 0.00225; // metros por unidad de diseño (600 x 1000, suelas en y = 975)

/** sombra de las cartas: alfa ensanchado a lo ancho para que las piernas de palo también den sombra */
const cardDepthMat = () => new THREE.ShaderMaterial({
  uniforms: { map: { value: blank }, d: { value: 0.012 } }, side: THREE.DoubleSide,
  vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: `#include <packing>
    uniform sampler2D map; uniform float d; varying vec2 vUv;
    void main(){
      float a = texture2D(map, vUv).a;
      for (int i = 1; i <= 3; i++) { float o = d * float(i) / 3.0; a = max(a, max(texture2D(map, vUv + vec2(o, 0.0)).a, texture2D(map, vUv - vec2(o, 0.0)).a)); }
      if (a < 0.5) discard;
      gl_FragColor = packDepthToRGBA(gl_FragCoord.z);
    }`,
});
/** luz sobre las cartas (2026-12-22): el dibujo recibe la misma luz que el mundo: borde iluminado del lado del sol (o del farol más
 *  cercano), sombra suave del lado contrario y un poco de color del suelo en los pies. ldir: hacia la luz en uv de la carta. */
const cardMat = () => { const m = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
  m.userData.u = { ldir: { value: new THREE.Vector2(0.7, 0.7) }, rimCol: { value: new THREE.Color("#ffffff") }, rimK: { value: 0 }, shCol: { value: new THREE.Color("#8090b0") }, shK: { value: 0 }, sueloCol: { value: new THREE.Color("#ffffff") }, sueloK: { value: 0 } };
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, m.userData.u);
    sh.fragmentShader = "uniform vec2 ldir; uniform vec3 rimCol, shCol, sueloCol; uniform float rimK, shK, sueloK;\n" + sh.fragmentShader.replace("#include <alphatest_fragment>", `#include <alphatest_fragment>
      if (rimK + shK > 0.001) { vec2 q = ldir * vec2(1.0, 0.6); // la carta mide 600 x 1000
        float luz = 0.0, som = 0.0;
        for (int i = 0; i < 4; i++) { float fi = float(i); luz += 1.0 - texture2D(map, vMapUv + q * (0.016 + 0.008 * fi)).a; som += 1.0 - texture2D(map, vMapUv - q * (0.018 + 0.022 * fi)).a; }
        float claro = smoothstep(0.1, 0.35, dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114)) / max(0.05, dot(diffuse, vec3(0.299, 0.587, 0.114))));
        diffuseColor.rgb *= mix(vec3(1.0), shCol, shK * som * 0.25);
        diffuseColor.rgb *= mix(vec3(1.0), sueloCol, sueloK * smoothstep(0.42, 0.03, vMapUv.y));
        diffuseColor.rgb += rimCol * rimK * smoothstep(0.1, 0.9, luz * 0.25) * claro; }`); };
  m.customProgramCacheKey = () => "carta-luz"; return m; };
class Card {
  constructor() {
    this.mat = cardMat();
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), this.mat);
    this.mesh.customDepthMaterial = cardDepthMat();
    this.mesh.userData.nd = "card"; this.mesh.renderOrder = 1; this.mesh.castShadow = true;
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    this.blob.userData.nd = "hide"; this.blob.renderOrder = 0.5;
    // carta invisible girada hacia el sol: sólo da la sombra (la silueta completa, aunque la cámara la vea de canto)
    this.sh = new THREE.Mesh(this.mesh.geometry, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }));
    this.sh.customDepthMaterial = cardDepthMat(); this.sh.castShadow = true; this.sh.userData.nd = "hide";
    scene.add(this.mesh, this.blob, this.sh); CARDS.push(this);
  }
  hide() { this.mesh.visible = false; this.blob.visible = false; this.sh.visible = false; }
}
let MANO = null; // [x, y, giro, unidad, guante]: mano que sostiene algo en la última carta dibujada
/** objetos reales en 3D en la mano de los personajes dibujados (LOOK "suave"; con opts.objeto = {...} se cambian, opts.p3 = false vuelve al dibujo) */
const EN_MANO = new Map(), puntoGeo = new THREE.CircleGeometry(1, 24); let enUso = [];
function ponEnMano(c, prop, q, s, mirror) {
  const nom = Array.isArray(prop) ? prop[0] : prop, D = MEJORAS.mano[nom], od = { ...(nom === "maleta" && q.maletaCol ? { color: q.maletaCol } : {}), ...(q.objeto ?? {}) }, id = nom + JSON.stringify(od) + (Array.isArray(prop) && prop[2] ? "+" : "");
  let l = EN_MANO.get(id); if (!l) EN_MANO.set(id, l = []); let e = l.find((x) => x.f !== FRAME || !x.G.visible);
  if (!e) { const G = new THREE.Group(), ob = D.crea({ ...od, s: 1, padre: G }, prop), a = D.ancla ?? [0, 0, 0]; ob.position.set(-a[0], -a[1], -a[2]); const eje = new THREE.Group(); G.remove(ob); eje.add(ob); G.add(eje);
    // el dibujo no se oscurece a contraluz; el objeto que sostiene tampoco: relleno propio suave
    ob.traverse((m) => { if (!m.isMesh || !m.material.isMeshStandardMaterial || m.material.userData.vidrio) return; const q = m.material = m.material.clone(), me = q.metalness > 0.5; q.emissive.copy(q.color); if (q.map) q.emissiveMap = q.map; q.emissiveIntensity = me ? 0.12 : 0.26; q.envMapIntensity *= me ? 1.7 : 1.3; });
    const pt = new THREE.Mesh(puntoGeo, new THREE.MeshBasicMaterial({ color: "#1b1820" })); pt.userData.nd = "hide"; pt.renderOrder = 3; scene.add(G, pt); e = { G, eje, pt }; l.push(e); }
  const [mx, my, mg, u, gu] = MANO, um = u * SU * s, k = D.k * um / 0.005, v = tmpV.set((mx - 300) / 600, (1000 - my) / 1000, 0); c.mesh.updateMatrixWorld(); c.mesh.localToWorld(v);
  // el objeto y el punto de la mano se adelantan hacia la cámara, así en la imagen no se corren de la mano dibujada
  const n = tmpL.copy(camera.position).sub(v).normalize(), sg = mirror ? -1 : 1, pr = (D.prof ?? 0.03) * k;
  e.G.visible = e.pt.visible = true; e.f = FRAME; e.G.position.copy(v).addScaledVector(n, pr + 0.012); e.G.quaternion.copy(c.mesh.quaternion); e.G.scale.set(D.dir ? k * sg : k, k, k);
  const gz = (D.giro ? D.giro(prop) : D.rz ?? 0) - mg; e.eje.rotation.set(D.rx ?? 0, D.ry ?? 0, D.dir ? gz : gz * sg, "ZXY");
  e.pt.position.copy(v).addScaledVector(n, 2 * pr + 0.02); e.pt.quaternion.copy(c.mesh.quaternion); e.pt.scale.setScalar(4.6 * um); e.pt.material.color.set(gu && gu[0] === "#" ? gu : "#1b1820"); enUso.push(e);
}
const cardTex = (key, cw, ch, k, draw) => {
  const id = `${cw}x${ch}|${key}`;
  let e = POOL.get(id);
  if (!e) {
    const cv = document.createElement("canvas"); cv.width = cw; cv.height = ch;
    const g = cv.getContext("2d"), pen = new Pen(g); g.setTransform(k, 0, 0, k, 0, 0); draw(pen, g);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    e = { tex, used: 0, mano: pen.mano }; POOL.set(id, e);
  }
  e.used = FRAME; MANO = e.mano; return e.tex;
};
let FRAME = 0;
export const CARAS = [];
/** cabezas de personajes 3D (animales que actúan): [{ o: Object3D de la cabeza, p: [x, y, z] en sus coordenadas, r }]. Cuentan como caras para los subtítulos y la prueba del espectador */
export const CABEZAS = [];
const cabezas3D = () => { for (const { o, p, r } of CABEZAS) { let v = true; for (let q = o; q; q = q.parent) v = v && q.visible; if (!v) continue; o.updateWorldMatrix(true, false); const P = tmpV.set(...p).applyMatrix4(o.matrixWorld).applyMatrix4(camera.matrixWorldInverse), z = -P.z; if (z < 0.2) continue; const th = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), X = 0.5 + P.x / (2 * z * th * camera.aspect), Y = 0.5 - P.y / (2 * z * th), ry = (r * o.matrixWorld.getMaxScaleOnAxis()) / (2 * z * th), rx = ry / camera.aspect; if (X + rx > 0 && X - rx < 1 && Y + ry > 0 && Y - ry < 1) CARAS.push([X - rx, Y - ry, X + rx, Y + ry].map((v) => qn(v, 1000))); } };
window.caras = () => CARAS.map((c) => [...c]);
const gc = () => { for (const [k, e] of POOL) if (FRAME - e.used > 2) { e.tex.dispose(); cardNdMats.get(e.tex)?.dispose(); cardNdMats.delete(e.tex); POOL.delete(k); } };
const tier = (d) => (d < 3 ? 2.0 : d < 6 ? 1.3 : d < 14 ? 0.7 : 0.35) * Math.max(0.5, SCALE);
const camRight = new THREE.Vector3(), camFwd = new THREE.Vector3(), tmpV = new THREE.Vector3();
/** ángulo 2D (canvas) desde donde viene la luz, en pasos de 45° (caché pequeña) */
const light2D = (mirror) => { const sx = SUNDIR.dot(camRight) * (mirror ? -1 : 1), sy = -SUNDIR.y; return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4); };

/**
 * Personaje: {x, y, z, outfit, opts (bodyFront), s (escala), side (vista lateral), mirror, seed, yaw}
 * opts: expr, mode (stand/stroll/march/sit/fall), phase, prop, tilt, headTilt, wave, look, blink, facing, lift, nod (asentir 0..1)
 * carta: bob (m), roll (rad, gira sobre los pies), sq (estirar + / aplastar -), sx (giro: 1 → -1, ver gesto "giro")
 * Efecto: {fx: (pen, g) => ..., key, cw, ch, x, y, z, w, h, soft, flat, rot}
 */
const OPTS = { f: null, v: [] };
const tmpL = new THREE.Vector3(), tmpU = new THREE.Vector3();
function luzCarta(u, dom, mirror, roll, k) {
  if (LOOK !== "suave") { u.rimK.value = u.shK.value = u.sueloK.value = 0; return; }
  camera.getWorldDirection(camFwd); tmpL.copy(SUNDIR); let I = 0.12 + 0.1 * Math.min(1, LIGHT.sunI / 3);
  u.rimCol.value.set(LIGHT.sun);
  if (dom && dom.w > 0.05) { const a = Math.min(1, dom.w * 1.3); tmpL.lerp(dom.dir, a).normalize(); u.rimCol.value.lerp(dom.col, a); I = lerp(I, 0.42, a); }
  const contra = clamp01(tmpL.dot(camFwd) * 0.9 + 0.25); // contraluz: el borde brilla más cuando la luz viene de atrás
  tmpU.set(0, 1, 0).applyQuaternion(camera.quaternion);
  let lx = tmpL.dot(camRight), ly = Math.max(-0.2, tmpL.dot(tmpU)) + 0.15; if (roll) { const c = Math.cos(roll), sn = Math.sin(roll); [lx, ly] = [lx * c + ly * sn, -lx * sn + ly * c]; } if (mirror) lx = -lx;
  const l = Math.hypot(lx, ly) || 1; u.ldir.value.set(lx / l, ly / l);
  u.rimK.value = k * I * (0.65 + 1.5 * contra); u.shK.value = 0.55; u.shCol.value.set(LIGHT.hemiSky).lerp(tmpC.set("#ffffff"), 0.18); u.sueloCol.value.set(LIGHT.hemiGround).lerp(tmpC.set("#ffffff"), 0.45); u.sueloK.value = 0.4;
}
function placeCards(actors, fxs) {
  let i = 0; CARAS.length = 0; cabezas3D(); for (const e of enUso) e.G.visible = e.pt.visible = false; enUso = [];
  const next = () => (CARDS[i] || new Card(), CARDS[i++]);
  camera.getWorldDirection(camFwd); camRight.crossVectors(camFwd, camera.up).normalize();
  // el dibujo (cara, brazos, piernas) es uno solo por cuadro: con desenfoque de movimiento se corre la carta, no se mezclan dos caras
  if (OPTS.f !== FRAME || OPTS.v.length !== actors.length) { OPTS.f = FRAME; OPTS.v = actors.map((a) => ({ o: a.opts, sq: a.sq ?? 0, sx: a.sx ?? 1 })); }
  for (const [ia, a] of actors.entries()) {
    const c = next(), s = a.s ?? 1, d = tmpV.set(a.x, a.y ?? 0, a.z).distanceTo(camera.position);
    const k = tier(d / s), cw = Math.round(600 * k), ch = Math.round(1000 * k);
    const mirror = !!a.mirror, opts = { light: light2D(mirror), seed: a.seed ?? 1, ...OPTS.v[ia].o };
    const q = { ...opts, phase: qn(opts.phase ?? 0, 24), tilt: qn(opts.tilt ?? 0, 2), headTilt: qn(opts.headTilt ?? 0, 2), blink: qn(+(opts.blink ?? 0), 2), look: qn(opts.look ?? 0, 10), nod: qn(opts.nod ?? 0, 12) };
    if (Array.isArray(q.boca)) q.boca = [q.boca[0], qn(q.boca[1] ?? 1, 6)]; if (Array.isArray(q.ceja)) q.ceja = q.ceja.map((v) => qn(v, 1)); if (q.fase != null) q.fase = qn(q.fase, 8);
    if (Array.isArray(q.prop)) q.prop = [q.prop[0], qn(q.prop[1], 30), q.prop[2]];
    if (Array.isArray(q.brazos)) q.brazos = q.brazos.map((b) => (Array.isArray(b) ? [b[0], b[1], qn(b[2], 20)] : b));
    const nomP = Array.isArray(q.prop) ? q.prop[0] : q.prop, en3D = LOOK === "suave" && q.p3 !== false && !!MEJORAS.mano?.[nomP] && (!a.side || nomP === "maleta"); q.p3 = en3D || undefined;
    const key = JSON.stringify([a.outfit, q, !!a.side]);
    const tex = cardTex(key, cw, ch, k, (p) => (a.side ? bodySide(p, a.outfit, q) : bodyFront(p, a.outfit, q)));
    c.mat.color.set(LIGHT.card); const dom = cardTint(a.x, a.y ?? 0, a.z, c.mat.color);
    luzCarta(c.mat.userData.u, dom, mirror, a.roll ?? 0, a.rim ?? 1);
    c.mat.map = tex; c.mesh.customDepthMaterial.uniforms.map.value = tex; c.mesh.customDepthMaterial.uniforms.d.value = 0.012; c.mesh.material = c.mat;
    const { sq, sx } = OPTS.v[ia]; // estirar (+) / aplastar (-) con volumen constante; sx: giro (1 → -1) o angostar
    c.mesh.scale.set(600 * SU * s * (mirror ? -1 : 1) * (1 - 0.5 * sq) * sx, 1000 * SU * s * (1 + sq), 1);
    const yb = (a.y ?? 0) - 25 * SU * s + (a.bob ?? 0);
    c.mesh.position.set(a.x, yb, a.z);
    c.mesh.rotation.set(0, a.yaw ?? Math.atan2(camera.position.x - a.x, camera.position.z - a.z), (a.roll ?? 0));
    c.mesh.visible = true; c.mesh.castShadow = false;
    if (en3D && MANO) ponEnMano(c, q.prop, { ...q, maletaCol: a.outfit?.maleta }, s, mirror !== sx < 0);
    c.sh.visible = a.shadow ?? true; c.sh.customDepthMaterial.uniforms.map.value = tex; c.sh.customDepthMaterial.uniforms.d.value = 0.012;
    c.sh.scale.copy(c.mesh.scale); c.sh.position.copy(c.mesh.position); c.sh.rotation.set(0, Math.atan2(SUNDIR.x, SUNDIR.z), 0);
    { // recuadro de la cabeza en pantalla (0..1, y hacia abajo): lo usan los subtítulos para no tapar caras y la prueba del espectador
      const hs = a.outfit?.build === "kid" ? 0.36 : 0.245, r0 = 0.27 * s, hy = 1000 * SU * s * (1 + sq) * (1 - hs), cr = Math.cos(a.roll ?? 0), sr = Math.sin(a.roll ?? 0);
      const P = tmpV.set(a.x + camRight.x * -sr * hy, yb + cr * hy, a.z + camRight.z * -sr * hy).applyMatrix4(camera.matrixWorldInverse), z = -P.z;
      if (z > 0.2) { const th = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), X = 0.5 + P.x / (2 * z * th * camera.aspect), Y = 0.5 - P.y / (2 * z * th), ry = r0 / (2 * z * th), rx = ry / camera.aspect;
        if (X + rx > 0 && X - rx < 1 && Y + ry > 0 && Y - ry < 1) CARAS.push([X - rx, Y - ry, X + rx, Y + ry].map((v) => qn(v, 1000))); } }
    c.blob.visible = a.blob ?? true; c.blob.position.set(a.x, (a.y ?? 0) + 0.02, a.z); c.blob.scale.set(1.1 * s, 1, 0.8 * s);
  }
  for (const e of fxs) {
    const c = next(), k = e.k ?? 1;
    const tex = cardTex("fx|" + e.key, Math.round((e.cw ?? 512) * k), Math.round((e.ch ?? 512) * k), k, e.fx);
    c.mat.userData.u.rimK.value = 0; c.mat.userData.u.shK.value = 0; c.mat.userData.u.sueloK.value = 0;
    const m = e.soft ? c.soft : c.mat; m.map = tex; c.mesh.material = m; m.color.set(e.tint ?? (e.lit === false ? "#ffffff" : LIGHT.card));
    c.mesh.customDepthMaterial.uniforms.map.value = tex; c.mesh.customDepthMaterial.uniforms.d.value = 0; c.mesh.castShadow = !!e.shadow;
    c.mesh.scale.set(e.w, e.h, 1); c.mesh.position.set(e.x, e.y - (e.center ? e.h / 2 : 0), e.z);
    if (e.flat) c.mesh.rotation.set(-Math.PI / 2, 0, e.rot ?? 0);
    else c.mesh.rotation.set(0, e.yaw ?? Math.atan2(camera.position.x - e.x, camera.position.z - e.z), e.rot ?? 0);
    c.mesh.visible = true; c.blob.visible = false; c.sh.visible = false; c.mesh.userData.nd = e.soft ? "hide" : "card";
  }
  for (; i < CARDS.length; i++) CARDS[i].hide();
}
// mantener userData.nd de cartas de personaje
const resetCardNd = () => { for (const c of CARDS) c.mesh.userData.nd = "card"; };

// ------------------------------------------------------------------ pases de render
export const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
document.body.appendChild(renderer.domElement);
const rtOpts = { type: THREE.HalfFloatType, colorSpace: THREE.LinearSRGBColorSpace };
const rtColor = new THREE.WebGLRenderTarget(W, H, { ...rtOpts, samples: 4 });
const rtND = new THREE.WebGLRenderTarget(W, H, { ...rtOpts, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtPost = new THREE.WebGLRenderTarget(W, H, rtOpts);
const BW = Math.round(W / 4), BH = Math.round(H / 4);
const rtB1 = new THREE.WebGLRenderTarget(BW, BH, rtOpts), rtB2 = new THREE.WebGLRenderTarget(BW, BH, rtOpts);

const ndVert = `#include <common>
#include <skinning_pars_vertex>
varying vec3 vN; varying float vD; varying vec2 vUv;
  void main(){ vec3 objectNormal = normal; vec3 transformed = position;
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <skinning_vertex>
    vec4 p = vec4(transformed, 1.0); vec3 nn = objectNormal;
  #ifdef USE_INSTANCING
    p = instanceMatrix * p; nn = mat3(instanceMatrix) * nn;
  #endif
    vec4 mv = modelViewMatrix * p; vN = normalize(normalMatrix * nn); vD = -mv.z; vUv = uv; gl_Position = projectionMatrix * mv; }`;
const ndWorld = new THREE.ShaderMaterial({ vertexShader: ndVert, fragmentShader: `uniform float far; varying vec3 vN; varying float vD; void main(){ gl_FragColor = vec4(normalize(vN) * 0.5 + 0.5, vD / far); }`, uniforms: { far: { value: FAR } }, side: THREE.DoubleSide });
const ndWater = new THREE.ShaderMaterial({ vertexShader: ndVert, fragmentShader: `uniform float far; uniform vec3 up; varying float vD; void main(){ gl_FragColor = vec4(up * 0.5 + 0.5, vD / far); }`, uniforms: { far: { value: FAR }, up: { value: new THREE.Vector3() } } });
const ndCard = new THREE.ShaderMaterial({ vertexShader: ndVert, fragmentShader: `uniform float far; uniform sampler2D map; varying float vD; varying vec2 vUv; void main(){ if (texture2D(map, vUv).a < 0.5) discard; gl_FragColor = vec4(0.5, 0.5, 0.5, vD / far); }`, uniforms: { far: { value: FAR }, map: { value: null } }, side: THREE.DoubleSide });
const cardNdMats = new Map();
const ndOutline = new THREE.ShaderMaterial({ vertexShader: olVert, fragmentShader: "uniform float far; varying float vD; void main(){ gl_FragColor = vec4(0.5, 0.5, 1.0, vD / far); }",
  uniforms: { k: { value: 0 }, maxD: { value: 40 }, far: { value: FAR } }, side: THREE.BackSide });
const ndFor = (o) => {
  if (o.userData.ndMat) return o.userData.ndMat; // material propio para el pase normal/profundidad (p. ej. pasto que se mece)
  const t = o.userData.nd;
  if (t === "outline") { let m = ndOutlineMats.get(o.material); if (!m) { m = ndOutline.clone(); m.uniforms.k = o.material.uniforms.k; m.uniforms.maxD = o.material.uniforms.maxD; ndOutlineMats.set(o.material, m); } return m; }
  if (t === "card") { const map = o.material.map; let m = cardNdMats.get(map); if (!m) { m = ndCard.clone(); m.uniforms.map.value = map; cardNdMats.set(map, m); } return m; }
  if (t === "water") return ndWater;
  return ndWorld;
};

const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
const qScene = new THREE.Scene(); qScene.add(quad);
const qCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const qVert = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";

// brillo (bloom): lo más luminoso de la imagen (ampolletas, fuego, sol, ventanas) se difumina alrededor
const brightMat = new THREE.ShaderMaterial({ uniforms: { tC: { value: rtColor.texture }, tND: { value: rtND.texture }, px: { value: new THREE.Vector2(1 / W, 1 / H) }, thr: { value: 1.5 } },
  vertexShader: qVert, fragmentShader: `uniform sampler2D tC, tND; uniform vec2 px; uniform float thr; varying vec2 vUv;
    void main(){
      vec3 c = vec3(0.0);
      for (int i = 0; i < 4; i++) { vec2 o = vec2(i == 0 || i == 2 ? -1.5 : 1.5, i < 2 ? -1.5 : 1.5) * px;
        vec4 s = texture2D(tND, vUv + o); vec3 n = s.rgb * 2.0 - 1.0; if (dot(n, n) < 0.1 && s.a < 0.999) continue; // las cartas no brillan
        vec3 x = texture2D(tC, vUv + o).rgb; float l = max(x.r, max(x.g, x.b)); c += x * max(l - thr, 0.0) / max(l, 1e-3); }
      gl_FragColor = vec4(min(c * 0.25, vec3(5.0)), 1.0); }` }); // tope bajo: un destello de pocos píxeles (el borde de una copa) no deja una mancha cuadriculada
const blurMat = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, dir: { value: new THREE.Vector2() } }, vertexShader: qVert,
  fragmentShader: `uniform sampler2D t; uniform vec2 dir; varying vec2 vUv;
    void main(){ vec3 c = texture2D(t, vUv).rgb * 0.227;
      c += (texture2D(t, vUv + dir * 1.385).rgb + texture2D(t, vUv - dir * 1.385).rgb) * 0.316;
      c += (texture2D(t, vUv + dir * 3.231).rgb + texture2D(t, vUv - dir * 3.231).rgb) * 0.070;
      gl_FragColor = vec4(c, 1.0); }` });
function bloomPass() {
  brightMat.uniforms.thr.value = LIGHT.bloomThr ?? 1.8;
  quad.material = brightMat; renderer.setRenderTarget(rtB1); renderer.render(qScene, qCam);
  quad.material = blurMat;
  for (const k of [1, 2.5, 5]) {
    blurMat.uniforms.t.value = rtB1.texture; blurMat.uniforms.dir.value.set(k / BW, 0); renderer.setRenderTarget(rtB2); renderer.render(qScene, qCam);
    blurMat.uniforms.t.value = rtB2.texture; blurMat.uniforms.dir.value.set(0, k / BH); renderer.setRenderTarget(rtB1); renderer.render(qScene, qCam);
  }
}

// rayos de sol: lo luminoso del cielo cerca del sol se estira desde él hacia afuera; edificios, árboles y tribunas lo cortan
const rtR1 = new THREE.WebGLRenderTarget(BW, BH, rtOpts), rtR2 = new THREE.WebGLRenderTarget(BW, BH, rtOpts);
const rayMask = new THREE.ShaderMaterial({ uniforms: { tND: { value: rtND.texture }, sol: { value: new THREE.Vector2() }, asp: { value: W / H } }, vertexShader: qVert,
  fragmentShader: `uniform sampler2D tND; uniform vec2 sol; uniform float asp; varying vec2 vUv; void main(){ float a = texture2D(tND, vUv).a; vec2 d = (vUv - sol) * vec2(asp, 1.0); float r = length(d);
    gl_FragColor = vec4(vec3(a >= 0.999 ? exp(-r * r * 9.0) + 0.25 * exp(-r * 3.0) : 0.0), 1.0); }` });
const rayBlur = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, sol: { value: new THREE.Vector2() }, k: { value: 1 } }, vertexShader: qVert,
  fragmentShader: `uniform sampler2D t; uniform vec2 sol; uniform float k; varying vec2 vUv; void main(){ vec2 d = (sol - vUv) * k / 14.0; vec2 uv = vUv; float c = 0.0, w = 1.0, sw = 0.0;
    for (int i = 0; i < 14; i++) { c += texture2D(t, clamp(uv, 0.0, 1.0)).r * w; sw += w; w *= 0.93; uv += d; } gl_FragColor = vec4(vec3(c / sw), 1.0); }` });
function rayosPass(k) {
  camera.getWorldDirection(camFwd); const fr = SUNDIR.dot(camFwd); post.uniforms.rayos.value = 0; if (LOOK !== "suave" || k <= 0 || fr < 0.2) return;
  const p = tmpV.copy(camera.position).addScaledVector(SUNDIR, 500).project(camera), x = p.x * 0.5 + 0.5, y = p.y * 0.5 + 0.5, fuera = Math.max(0, Math.abs(x - 0.5) - 0.5, Math.abs(y - 0.5) - 0.5), I = k * clamp01(1 - fuera / 0.45);
  if (I <= 0.01) return; rayMask.uniforms.sol.value.set(x, y); rayBlur.uniforms.sol.value.set(x, y);
  quad.material = rayMask; renderer.setRenderTarget(rtR1); renderer.render(qScene, qCam); quad.material = rayBlur;
  rayBlur.uniforms.k.value = 0.85; rayBlur.uniforms.t.value = rtR1.texture; renderer.setRenderTarget(rtR2); renderer.render(qScene, qCam);
  rayBlur.uniforms.k.value = 0.22; rayBlur.uniforms.t.value = rtR2.texture; renderer.setRenderTarget(rtR1); renderer.render(qScene, qCam);
  post.uniforms.tRayos.value = rtR1.texture; post.uniforms.rayos.value = I;
}

/** gradaciones de color ("color grading"): som / luz = tinte de sombras y luces, con = contraste, vib = viveza (sube más los colores apagados), sat = saturación.
 *  Se eligen por plano con `color` en lo que devuelve frame(): "cine", un objeto con estos campos, o ["cine", 0.6] para usar una parte */
export const COLORES = {
  natural: { som: [1, 1, 1], luz: [1, 1, 1], con: 0, vib: 0, sat: 1 },
  cine: { som: [0.84, 1.0, 1.14], luz: [1.08, 1.0, 0.88], con: 0.35, vib: 0.18, sat: 1 },          // sombras azul verdosas, luces cálidas
  vivo: { som: [0.96, 0.98, 1.06], luz: [1.03, 1.01, 0.97], con: 0.28, vib: 0.4, sat: 1.05 },      // fiesta, deporte, mercado
  calido: { som: [1.04, 0.96, 0.94], luz: [1.1, 1.01, 0.84], con: 0.15, vib: 0.15, sat: 1.02 },    // hogar, abrazo, recuerdo feliz
  frio: { som: [0.84, 0.95, 1.16], luz: [0.94, 1.0, 1.08], con: 0.25, vib: 0, sat: 0.86 },         // soledad, sur, madrugada
  recuerdo: { som: [1.08, 0.98, 0.84], luz: [1.08, 1.0, 0.8], con: -0.12, vib: -0.1, sat: 0.62 },  // foto antigua
  drama: { som: [0.82, 0.88, 1.1], luz: [1.08, 0.99, 0.9], con: 0.6, vib: -0.05, sat: 0.9 },       // tensión
};
const aplicaColor = (c) => { const [q, a] = Array.isArray(c) ? c : [c, 1], G = typeof q === "string" ? COLORES[q] : { ...COLORES.natural, ...q }; if (!G) throw new Error(`color "${q}" no existe: ${Object.keys(COLORES)}`);
  const u = post.uniforms, m = (v, n) => lerp(n, v, a); u.gSom.value.set(...G.som.map((v) => m(v, 1))); u.gLuz.value.set(...G.luz.map((v) => m(v, 1))); u.gMas.value.set(m(G.con, 0), m(G.vib, 0), m(G.sat, 1)); };
export const post = new THREE.ShaderMaterial({
  uniforms: {
    tC: { value: rtColor.texture }, tND: { value: rtND.texture }, px: { value: new THREE.Vector2(1 / W, 1 / H) }, inkR: { value: 2.4 * SCALE },
    inkCol: { value: new THREE.Color("#241726") }, far: { value: FAR }, sat: { value: 1.1 }, lift: { value: new THREE.Vector3() }, gain: { value: new THREE.Vector3(1, 1, 1) },
    vign: { value: 0.28 }, flash: { value: 0 }, flashCol: { value: new THREE.Color("#ffffff") }, inkOn: { value: 1 }, dbg: { value: +(Q.get("view") || 0) },
    tBloom: { value: rtB1.texture }, bloomStr: { value: 0 }, aoOn: { value: 0 }, aoR: { value: 0.9 }, aoStr: { value: 0.75 }, tanH: { value: 0.364 }, aspect: { value: W / H }, tone: { value: 0 }, expo: { value: 1.0 },
    tRayos: { value: null }, rayos: { value: 0 }, solV: { value: new THREE.Vector3(0, 0, 1) }, solCol: { value: new THREE.Color() }, gSom: { value: new THREE.Vector3(1, 1, 1) }, gLuz: { value: new THREE.Vector3(1, 1, 1) }, gMas: { value: new THREE.Vector3(0, 0, 1) }, scat: { value: 0 }, somTinte: { value: new THREE.Color("#ffffff") }, solTinte: { value: new THREE.Color("#ffffff") },
  },
  vertexShader: qVert,
  fragmentShader: `
    uniform sampler2D tC, tND, tBloom; uniform float bloomStr; uniform vec2 px; uniform float inkR, far, sat, vign, flash, inkOn, dbg, aoOn, aoR, aoStr, tanH, aspect, tone, expo; uniform vec3 inkCol, lift, gain, flashCol;
    uniform sampler2D tRayos; uniform float rayos, scat; uniform vec3 solV, solCol, somTinte, solTinte, gSom, gLuz, gMas;
    varying vec2 vUv;
    vec3 vpos(vec2 uv, float a){ float d = a * far; vec2 n = uv * 2.0 - 1.0; return vec3(n.x * d * tanH * aspect, n.y * d * tanH, -d); }
    float rnd(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    vec3 aces(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
    float iz(vec4 s){ return s.a >= 0.999 ? 0.0 : 1.0 / (s.a * far); }
    bool isCard(vec4 s){ vec3 n = s.rgb * 2.0 - 1.0; return dot(n, n) < 0.1 && s.a < 0.999; }
    void main(){
      vec3 c = texture2D(tC, vUv).rgb;
      vec4 s0 = texture2D(tND, vUv);
      bool card = isCard(s0);
      float ink = 0.0;
      if (inkOn > 0.5 && !isCard(s0) && s0.a < 0.999) {
        float z0 = iz(s0); vec3 n0 = s0.rgb * 2.0 - 1.0;
        vec2 dirs[4]; dirs[0] = vec2(1.0, 0.0); dirs[1] = vec2(0.0, 1.0); dirs[2] = vec2(0.7071, 0.7071); dirs[3] = vec2(0.7071, -0.7071);
        for (int i = 0; i < 4; i++) {
          vec2 o = dirs[i] * inkR * px;
          vec4 a = texture2D(tND, vUv + o), b = texture2D(tND, vUv - o);
          if (isCard(a) || isCard(b)) continue;
          float lap = z0 - 0.5 * (iz(a) + iz(b));
          if (lap > 0.035 * z0) ink = 1.0;                       // borde de silueta (lado cercano)
          vec3 na = a.rgb * 2.0 - 1.0, nb = b.rgb * 2.0 - 1.0;
          if (a.a < 0.999 && abs(iz(a) - z0) < 0.03 * z0 && dot(n0, na) < 0.6) ink = max(ink, 0.85); // pliegue (misma superficie)
          if (b.a < 0.999 && abs(iz(b) - z0) < 0.03 * z0 && dot(n0, nb) < 0.6) ink = max(ink, 0.85);
        }
        float dist = s0.a * far;
        ink *= 1.0 - smoothstep(140.0, 520.0, dist);
      }
      float ao = 0.0, ao2 = 0.0;
      if (aoOn > 0.5 && s0.a < 0.999 && !card) {
        vec3 P = vpos(vUv, s0.a), N = normalize(s0.rgb * 2.0 - 1.0);
        float rpx = clamp(aoR / (2.0 * (-P.z) * tanH) / px.y, 2.0, 90.0);
        float j = rnd(vUv * 731.0) * 6.2832;
        for (int i = 0; i < 26; i++) {                         // 16 muestras de alcance normal + 10 de cerca (contacto de objetos chicos sobre la mesa)
          bool fino = i >= 16; float fi = float(fino ? i - 16 : i), R = fino ? aoR * 0.16 : aoR, r = (fino ? max(rpx * 0.16, 2.0) : rpx) * sqrt((fi + 0.5) / (fino ? 10.0 : 16.0)), th = fi * 2.39996 + j;
          vec2 uv = vUv + vec2(cos(th), sin(th)) * r * px;
          vec4 s = texture2D(tND, uv);
          if (s.a >= 0.999) continue;
          vec3 v = vpos(uv, s.a) - P; float L = length(v);
          float q = max(0.0, dot(N, v / L) - 0.12) * (1.0 - smoothstep(R * 0.6, R * 1.6, L)); if (fino) ao2 += q; else ao += q;
        }
        ao = clamp(ao / 16.0 * 2.2 + ao2 / 10.0 * 0.9, 0.0, 1.0);
      }
      if (dbg > 3.5) { gl_FragColor = vec4(vec3(1.0 - ao), 1.0); return; }
      if (dbg > 2.5) { gl_FragColor = vec4(vec3(ink), 1.0); return; }
      c *= mix(vec3(1.0), somTinte * 0.3, aoStr * ao * 0.92);   // la sombra de contacto toma el color del cielo, no queda gris
      if (scat > 0.001 && !card && s0.a < 0.999) {              // aire: la luz del sol se nota en la distancia al mirar hacia él
        float pd = max(dot(normalize(vpos(vUv, 0.5)), solV), 0.0), d = s0.a * far;
        c += solCol * scat * (pow(pd, 3.0) * 0.35 + pow(pd, 18.0) * 0.9) * (1.0 - exp(-d * 0.006)); }
      if (rayos > 0.001) c += texture2D(tRayos, vUv).rgb * solCol * rayos * (card ? 0.35 : 1.0);
      vec3 bl = bloomStr > 0.0 ? texture2D(tBloom, vUv).rgb * bloomStr : vec3(0.0);
      if (tone > 0.5 && !card) c = aces((c + bl) * expo); else c = c + bl * 0.7;
      c = mix(c, inkCol * 0.25, ink * 0.92);
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c = mix(vec3(l), c, sat);
      if (tone > 0.5) { float lc = clamp(dot(c, vec3(0.2126, 0.7152, 0.0722)), 0.0, 1.0);           // color de cine: sombras frías, luces cálidas, un poco más de contraste
        c *= mix(vec3(1.0), somTinte, 0.2 * (1.0 - lc) * (1.0 - lc)); c *= mix(vec3(1.0), solTinte, 0.12 * lc);
        vec3 k = clamp(c, 0.0, 1.0); c = mix(c, k * k * (3.0 - 2.0 * k), 0.1); }
      c = c * gain + lift * (1.0 - c);
      { float y = clamp(dot(c, vec3(0.2126, 0.7152, 0.0722)), 0.0, 1.0), p = pow(y, 0.4545), s = card ? 0.6 : 1.0;   // gradación del plano; los personajes la reciben más suave
        c *= mix(vec3(1.0), gSom, s * (1.0 - smoothstep(0.0, 0.6, p))) * mix(vec3(1.0), gLuz, s * smoothstep(0.35, 1.0, p));
        float p2 = p < 0.5 ? 0.5 * pow(2.0 * p, 1.0 + gMas.x * s) : 1.0 - 0.5 * pow(2.0 * (1.0 - p), 1.0 + gMas.x * s); c *= pow(p2 / max(p, 0.001), 2.2);
        float y2 = dot(c, vec3(0.2126, 0.7152, 0.0722)), mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)); c = max(mix(vec3(y2), c, gMas.z * (1.0 + gMas.y * (1.0 - (mx - mn) / max(mx, 0.001)))), 0.0); }
      vec2 q = vUv - 0.5; q.x *= 0.5625;
      c *= 1.0 - vign * smoothstep(0.25, 0.75, length(q) * 1.25);
      c = mix(c, flashCol, flash);
      gl_FragColor = vec4(c, 1.0);
    }`,
});
export const dof = new THREE.ShaderMaterial({
  uniforms: { tC: { value: rtPost.texture }, tND: { value: rtND.texture }, px: { value: new THREE.Vector2(1 / W, 1 / H) }, focus: { value: 5 }, cInf: { value: 0 }, maxCoC: { value: 18 * SCALE }, far: { value: FAR }, view: { value: +(Q.get("view") || 0) }, nitidez: { value: 0 } },
  vertexShader: qVert,
  fragmentShader: `
    uniform sampler2D tC, tND; uniform vec2 px; uniform float focus, cInf, maxCoC, far, view, nitidez; varying vec2 vUv;
    float coc(float a){ float d = a >= 0.999 ? 1e5 : a * far; return clamp(cInf * abs(1.0 - focus / d), 0.0, maxCoC); }
    vec3 toSRGB(vec3 c){ c = max(c, 0.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
    void main(){
      vec3 c0 = texture2D(tC, vUv).rgb;
      if (view > 0.5 && view < 2.5) { vec4 s = texture2D(tND, vUv); gl_FragColor = view < 1.5 ? vec4(s.rgb, 1.0) : vec4(vec3(fract(s.a * far / 10.0)), 1.0); return; }
      vec3 v4 = (texture2D(tC, vUv + vec2(px.x, 0.0)).rgb + texture2D(tC, vUv - vec2(px.x, 0.0)).rgb + texture2D(tC, vUv + vec2(0.0, px.y)).rgb + texture2D(tC, vUv - vec2(0.0, px.y)).rgb) * 0.25;
      vec3 nit = max(c0 + (c0 - v4) * nitidez, 0.0);
      if (cInf <= 0.01) { gl_FragColor = vec4(toSRGB(nit), 1.0); return; }
      float a0 = texture2D(tND, vUv).a, k0 = coc(a0);
      if (k0 < 0.8) c0 = nit;
      vec3 acc = c0; float wsum = 1.0;
      float R = maxCoC;
      for (int i = 1; i < 48; i++) {
        float fi = float(i), r = R * sqrt(fi / 48.0), th = fi * 2.39996;
        vec2 o = vec2(cos(th), sin(th)) * r;
        vec2 uv = vUv + o * px;
        float a = texture2D(tND, uv).a, k = coc(a);
        float lim = a > a0 ? min(k, k0) : k;           // el fondo no se derrama sobre lo enfocado
        float w = smoothstep(r - 1.0, r + 0.5, lim);
        acc += texture2D(tC, uv).rgb * w; wsum += w;
      }
      gl_FragColor = vec4(toSRGB(acc / wsum), 1.0);
    }`,
});

const hidden = [];
function ndPass() {
  ndWater.uniforms.up.value.set(0, 1, 0).transformDirection(camera.matrixWorldInverse);
  const swaps = [];
  scene.traverseVisible((o) => {
    if (!o.isMesh) { if (o.isLine || o.isPoints || o.isSprite) { o.visible = false; hidden.push(o); } return; }
    if (o.userData.nd === "hide") { o.visible = false; hidden.push(o); return; }
    swaps.push([o, o.material]); o.material = ndFor(o);
  });
  const fog = scene.fog; scene.fog = null;
  const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false;
  renderer.setClearColor(0x808080, 1.0);
  renderer.setRenderTarget(rtND); renderer.clear(); renderer.render(scene, camera);
  for (const [o, m] of swaps) o.material = m;
  for (const o of hidden) o.visible = true; hidden.length = 0;
  scene.fog = fog; renderer.shadowMap.enabled = sm;
}

// ------------------------------------------------------------------ cuadro
let STORY = null;
export const ctx = { };
/** Carga la historia: módulo con build(ctx) y frame(f, ctx) -> estado del cuadro */
export async function load(story) {
  STORY = story;
  LOOK = story.LOOK || "toon";
  if (LOOK === "suave") { post.uniforms.inkOn.value = 0; post.uniforms.aoOn.value = 1; post.uniforms.tone.value = 1; post.uniforms.expo.value = story.EXPO ?? 1.15; dof.uniforms.nitidez.value = 0.3; }
  // estilo de los personajes: "rick" (cabeza blanca, contorno negro, piernas de palo) por defecto en el look suave
  if (LOOK === "suave") { await cargarFotos(); await import("./objetos.js"); } // materiales y objetos realistas (también mejoran las historias anteriores)
  setStyle(story.DIBUJO ?? (LOOK === "suave" ? "rick" : "clasico"));
  applyLight("day");
  await story.build?.(ctx);
  window.TOTAL = story.TOTAL; window.CUES = story.CUES || []; window.MUSIC = story.MUSIC || {};
}
const rtOne = new THREE.WebGLRenderTarget(W, H, rtOpts), rtAcc = new THREE.WebGLRenderTarget(W, H, rtOpts);
const copyMat = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, w: { value: 1 } }, vertexShader: qVert,
  fragmentShader: "uniform sampler2D t; uniform float w; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(t, vUv).rgb * w, 1.0); }",
  blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false });
const plainCopy = new THREE.ShaderMaterial({ uniforms: { t: { value: null } }, vertexShader: qVert,
  fragmentShader: "uniform sampler2D t; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(t, vUv).rgb, 1.0); }", depthTest: false, depthWrite: false });
/** cuánto se mueve la imagen entre f-0.5 y f+0.5 por la cámara (px a 1920 de alto) */
const camMotion = (f) => {
  const a = STORY.frame(f - 0.5, ctx)?.cam, b = STORY.frame(f + 0.5, ctx)?.cam; if (!a || !b) return 0;
  const fa = new THREE.Vector3(...a.look).sub(new THREE.Vector3(...a.pos)), fb = new THREE.Vector3(...b.look).sub(new THREE.Vector3(...b.pos));
  const ang = fa.angleTo(fb) + Math.abs((a.roll ?? 0) - (b.roll ?? 0)) * 0.5;
  const dist = Math.max(1, fa.length()), mv = new THREE.Vector3(...a.pos).distanceTo(new THREE.Vector3(...b.pos)) / dist;
  return (ang + mv) * 1920 / (2 * Math.tan(THREE.MathUtils.degToRad((b.fov ?? 40) / 2)));
};
/** st.blur: submuestras de desenfoque de movimiento (o automático en LOOK "suave" cuando la cámara se mueve rápido) */
export function renderFrame(f) {
  let K = 1;
  // m > 500 px en un cuadro = corte de plano (no un paneo): sin desenfoque, si no se mezclan los dos planos (imagen fantasma)
  if (STORY.BLUR !== false && (LOOK === "suave" || STORY.BLUR)) { const m = camMotion(f); K = m > 10 && m < 500 ? Math.min(6, Math.ceil(m / 8)) : 1; }
  const forced = STORY.frame(f, ctx)?.blur; if (forced) K = Math.max(K, forced);
  if (K <= 1) { renderOnce(f, null); hudPass(f); gc(); return true; }
  renderer.setRenderTarget(rtAcc); renderer.setClearColor(0x000000, 1); renderer.clear();
  for (let i = 0; i < K; i++) {
    renderOnce(f + 0.5 * ((i + 0.5) / K - 0.5), rtOne);
    copyMat.uniforms.t.value = rtOne.texture; copyMat.uniforms.w.value = 1 / K;
    quad.material = copyMat; renderer.setRenderTarget(rtAcc); renderer.autoClear = false; renderer.render(qScene, qCam); renderer.autoClear = true;
  }
  plainCopy.uniforms.t.value = rtAcc.texture; quad.material = plainCopy; renderer.setRenderTarget(null); renderer.render(qScene, qCam);
  hudPass(f); gc(); return true;
}
/** letrero plano encima de todo (tablero de preguntas, marcador): frame() devuelve `hud: (g) => ...` y se dibuja en un lienzo de 1080 x 1920,
 *  nítido, sin desenfoque, tinta ni color de cine. No tapa las caras para los subtítulos: deja libre la zona donde lo pongas. */
let hudCv = null, hudTex = null, hudMat = null;
function hudPass(f) {
  const st = STORY.frame(f, ctx); if (!st?.hud) return;
  if (!hudCv) { hudCv = document.createElement("canvas"); hudCv.width = W; hudCv.height = H; hudTex = new THREE.CanvasTexture(hudCv); hudTex.minFilter = hudTex.magFilter = THREE.LinearFilter; hudTex.generateMipmaps = false; hudTex.premultiplyAlpha = true;
    hudMat = new THREE.ShaderMaterial({ uniforms: { t: { value: hudTex } }, vertexShader: qVert, fragmentShader: "uniform sampler2D t; varying vec2 vUv; void main(){ gl_FragColor = texture2D(t, vUv); }", depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }); }
  const g = hudCv.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(W / 1080, 0, 0, H / 1920, 0, 0); g.save(); st.hud(g); g.restore(); hudTex.needsUpdate = true;
  quad.material = hudMat; renderer.setRenderTarget(null); renderer.autoClear = false; renderer.render(qScene, qCam); renderer.autoClear = true;
}
/** funciones que se llaman en cada (sub)cuadro antes de dibujar, p. ej. el viento de suelos.js */
export const TICKS = [];
function renderOnce(f, target) {
  FRAME = Math.round(f); resetCardNd();
  for (const fn of TICKS) fn(f);
  const st = STORY.frame(f, ctx) || {};
  const cam = st.cam;
  camera.position.set(...cam.pos); camera.fov = cam.fov ?? 40; camera.up.set(0, 1, 0); camera.lookAt(...cam.look);
  if (cam.roll) camera.rotateZ(cam.roll);
  camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const tanH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)); post.uniforms.tanH.value = tanH;
  for (const m of OUTLINES) m.uniforms.k.value = m.uniforms.px.value * 2 * tanH / 1920;
  FOTO = st.reflejo ?? null;
  if (st.light) Array.isArray(st.light) ? applyLight(...st.light) : applyLight(st.light);
  updateLuces(f);
  relleno.target.position.set(...cam.look); relleno.position.copy(camera.position).y += 0.35 * camera.position.distanceTo(relleno.target.position);
  post.uniforms.bloomStr.value = LOOK === "suave" ? (st.bloom ?? LIGHT.bloom ?? 0) : (st.bloom ?? 0);
  SOMBRA = st.sombra ?? 1; const sf = st.shadow || [cam.look[0], cam.look[1], cam.look[2], 30]; shadowFocus(...sf);
  sky.position.copy(camera.position);
  root.traverse((o) => { if (o.userData.billboard) o.quaternion.copy(camera.quaternion); });
  placeCards(st.actors || [], st.fx || []);
  // dof: {focus (m) o en: [x,y,z], cInf (px a 1080)}
  const D = st.dof || { cInf: 0 };
  let focus = D.focus ?? 5;
  if (D.at) { camera.getWorldDirection(camFwd); focus = tmpV.set(...D.at).sub(camera.position).dot(camFwd); }
  dof.uniforms.focus.value = Math.max(0.3, focus); dof.uniforms.cInf.value = (D.cInf ?? 0) * SCALE;
  aplicaColor(st.color ?? STORY.COLOR ?? "natural"); post.uniforms.flash.value = st.flash ?? 0; post.uniforms.flashCol.value.set(st.flashCol || "#ffffff"); post.uniforms.vign.value = st.vign ?? 0.28;
  // pases
  renderer.setClearColor(0x000000, 1);
  renderer.setRenderTarget(rtColor); renderer.clear(); renderer.render(scene, camera);
  ndPass();
  if (post.uniforms.bloomStr.value > 0) bloomPass();
  rayosPass(st.rayos ?? (LIGHT.moon ? 0.12 : 0.32) * (LIGHT.halo ?? 0));
  post.uniforms.solV.value.copy(SUNDIR).transformDirection(camera.matrixWorldInverse);
  quad.material = post; renderer.setRenderTarget(rtPost); renderer.render(qScene, qCam);
  quad.material = dof; renderer.setRenderTarget(target); renderer.render(qScene, qCam);
}
window.renderFrame = renderFrame;
