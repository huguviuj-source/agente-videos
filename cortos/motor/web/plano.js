// Motor PLANO: cortos dibujados en 2D sobre un solo lienzo (2026-12-31, martin: "el mismo formato de los videos que te mandé": dibujo plano, fondo oscuro,
// un color de acento y la pregunta siempre arriba). La historia exporta PLANO = true, TOTAL, CUES, MUSIC y dibuja(g, f). Coordenadas: 1080 x 1920. Guía: MOTOR.md, "Cortos planos".
import { Pen, bodyFront, setStyle } from "./toonbase.js";
export const W = 1080, H = 1920, FPS = 30;
export const C = { fondo: "#1b1f27", fondo2: "#39414e", papel: "#fbfaf4", tinta: "#16181d", gris: "#a9b1bd", gris2: "#6d7583", linea: "#8f97a5", acento: "#f4b63c", acento2: "#d8912a" };
export const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const sm = (t) => { t = cl(t); return t * t * (3 - 2 * t); };
export const sale = (t) => 1 - (1 - cl(t)) ** 3;                 // frena
export const entra = (t) => cl(t) ** 3;                          // acelera
export const rebote = (t, s = 1.9) => { t = cl(t); return 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2; }; // llega con sobrepaso
export const tiembla = (t, d = 0.5, hz = 9) => (t < 0 || t > d ? 0 : Math.sin(t * hz * 2 * Math.PI) * (1 - t / d) ** 2);
export const azar = (i, s = 1) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
/** avance 0..1 entre dos segundos */
export const av = (t, a, d) => cl((t - a) / d);
// ------------------------------------------------------------------ texto y formas
export const F = (px, peso = 500) => `${peso} ${px}px "CMU Serif"`;
export const FB = (px) => `${px}px "Archivo Black"`;
export const texto = (g, s, x, y, o = {}) => { g.save(); g.font = o.f ?? F(o.px ?? 44, o.peso ?? 500); g.textAlign = o.al ?? "left"; g.textBaseline = "alphabetic"; g.globalAlpha *= o.a ?? 1;
  g.translate(x, y); if (o.rot) g.rotate(o.rot); if (o.k !== undefined) g.scale(o.k, o.k);
  if (o.borde) { g.lineJoin = "round"; g.lineWidth = o.borde; g.strokeStyle = o.cb ?? C.tinta; g.strokeText(s, 0, 0); } g.fillStyle = o.c ?? C.papel; g.fillText(s, 0, 0); g.restore(); };
export const ancho = (g, s, f) => { g.save(); g.font = f; const w = g.measureText(s).width; g.restore(); return w; };
export const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
export const forma = (g, pts, c, ol = 5, col = C.tinta) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); if (c) { g.fillStyle = c; g.fill(); } if (ol) { g.lineWidth = ol; g.lineJoin = "round"; g.strokeStyle = col; g.stroke(); } };
export const trazo = (g, pts, c, w) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineCap = g.lineJoin = "round"; g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
/** línea que se dibuja sola (t 0..1) */
export const raya = (g, x0, y0, x1, y1, t, c = C.acento, w = 6) => { if (t > 0) trazo(g, [[x0, y0], [lerp(x0, x1, sm(t)), lerp(y0, y1, sm(t))]], c, w); };
export const pesos = (n) => "$" + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
/** todo lo de adentro se dibuja con zoom k alrededor de (cx, cy), corrido (dx, dy) y girado */
export const camara = (g, { k = 1, cx = W / 2, cy = H / 2, dx = 0, dy = 0, rot = 0 }, fn) => { g.save(); g.translate(cx + dx, cy + dy); g.rotate(rot); g.scale(k, k); g.translate(-cx, -cy); fn(); g.restore(); };
/** fondo oscuro con una luz suave detrás de la escena */
export const fondo = (g, x = 540, y = 1030, r = 900, c0 = C.fondo2, c1 = C.fondo) => { g.fillStyle = c1; g.fillRect(-1600, -600, W + 3200, H + 1200); const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c0); q.addColorStop(1, c1); g.fillStyle = q; g.fillRect(-400, -400, W + 800, H + 800); };
/** piso: una línea y una sombra que se apaga */
export const piso = (g, y, a = 1) => { g.save(); g.globalAlpha *= a; const q = g.createLinearGradient(0, y, 0, y + 90); q.addColorStop(0, "rgba(10,12,16,.5)"); q.addColorStop(1, "rgba(10,12,16,0)"); g.fillStyle = q; g.fillRect(-1600, y, W + 3200, 90); trazo(g, [[-1600, y], [W + 1600, y]], C.gris2, 5); g.restore(); };
export const polvo = (g, x, y, t, o = {}) => { const n = o.n ?? 14; if (t <= 0 || t > (o.d ?? 0.8)) return; const u = t / (o.d ?? 0.8); g.save();
  for (let i = 0; i < n; i++) { const a = (o.a0 ?? Math.PI) + (o.arco ?? Math.PI) * azar(i, o.s ?? 1), v = (o.v ?? 260) * (0.4 + 0.8 * azar(i, 5)), px = x + Math.cos(a) * v * sale(u), py = y + Math.sin(a) * v * sale(u) + (o.g ?? 0) * u * u; g.globalAlpha = (1 - u) * (o.op ?? 0.9); g.fillStyle = o.c ?? C.gris; g.beginPath(); g.arc(px, py, (o.r ?? 9) * (0.5 + azar(i, 8)), 0, 7); g.fill(); } g.restore(); };
// ------------------------------------------------------------------ personajes (los mismos dibujos del canal)
const CARAS = []; let aux = null, aux2 = null, SC = 1;
const parpadeo = (f, s) => { const p = 74 + 37 * azar(s, 3), q = (f + 40 * azar(s, 4)) % p; return q < 2 ? 1 : q < 4 ? 0.5 : 0; };
/** punto del mundo -> punto del lienzo del personaje (para brazos: {E, H}) */
export const enCarta = (P, X, Y) => [300 + ((X - P.x) / P.k) * (P.mirror ? -1 : 1), 975 - (P.y - Y) / P.k];
/** brazo que llega a un punto del mundo: brazo(P, x, y, caída del codo) */
export const brazo = (P, X, Y, codo = 40, o = {}) => { const h = enCarta(P, X, Y), s = h[0] > 300 ? 1 : -1; return { E: [lerp(300 + s * 100, h[0], 0.5), lerp(575, h[1], 0.5) + codo], H: h, front: true, puno: true, ...o }; };
/** P = {x, y (suelas), k (escala: 0.5 = 410 px de alto), mirror, rot, sq, vestuario, seed} ; opts de bodyFront. Lleva un borde claro para que se recorte en lo oscuro. */
export const persona = (g, P, f, opts = {}) => {
  const k = P.k ?? 0.5, seed = P.seed ?? 1, br = Math.sin((2 * Math.PI * f) / 108 + seed), sq = (P.sq ?? 0) + 0.008 * br, w = Math.ceil(900 * k * SC) + 60, h = Math.ceil(1200 * k * SC) + 60;
  aux ??= new OffscreenCanvas(8, 8); aux2 ??= new OffscreenCanvas(8, 8); for (const c of [aux, aux2]) { c.width = w; c.height = h; }
  const q = aux.getContext("2d"), z = aux2.getContext("2d"); q.setTransform(k * SC, 0, 0, k * SC, 30 + 150 * k * SC, 30 + 200 * k * SC);
  bodyFront(new Pen(q), P.vestuario, { mode: "stand", seed, blink: parpadeo(f, seed), headTilt: 3 * Math.sin(f / 41 + seed * 2), tilt: 1.2 * Math.sin(f / 57 + seed), light: -2.1, p3: false, ...opts });
  z.setTransform(1, 0, 0, 1, 0, 0); const b = (P.borde ?? 5) * SC; for (let i = 0; i < 14; i++) z.drawImage(aux, b * Math.cos((i / 14) * 6.2832), b * Math.sin((i / 14) * 6.2832));
  z.globalCompositeOperation = "source-in"; z.fillStyle = P.halo ?? "#c9ced7"; z.fillRect(0, 0, w, h); z.globalCompositeOperation = "source-over";
  g.save(); g.globalAlpha *= P.a ?? 1; g.translate(P.x, P.y); g.rotate(P.rot ?? 0); g.scale((P.mirror ? -1 : 1) * (1 - 0.5 * sq) / SC, (1 + sq) / SC); const ox = -(30 + 450 * k * SC), oy = -(30 + 1175 * k * SC);
  if (!P.sinHalo) g.drawImage(aux2, ox, oy); g.drawImage(aux, ox, oy);
  const kid = P.vestuario.build === "kid", cy = kid ? 420 : 290, m = g.getTransform(), a = m.transformPoint({ x: 0, y: -(975 - cy) * k * SC }), r = 118 * k * Math.hypot(m.a, m.b) * SC, cw = g.canvas.width, ch = g.canvas.height;
  if ((P.a ?? 1) > 0.4 && a.x > 0 && a.x < cw && a.y > 0 && a.y < ch) CARAS.push([(a.x - r) / cw, (a.y - r) / ch, (a.x + r) / cw, (a.y + r) / ch].map((v) => Math.round(v * 1000) / 1000)); g.restore(); };
// ------------------------------------------------------------------ carga
export async function load(story) {
  setStyle("rick"); const esc = parseFloat(new URLSearchParams(location.search).get("scale") ?? "1") || 1; SC = esc;
  for (const [n, u, w] of [["CMU Serif", "/motor/web/fuentes/cmu-serif-latin-500-normal.woff2", "500"], ["CMU Serif", "/motor/web/fuentes/cmu-serif-latin-700-normal.woff2", "700"], ["Archivo Black", "/motor/fonts/ArchivoBlack-Regular.ttf", "400"]]) document.fonts.add(await new FontFace(n, `url(${u})`, { weight: w }).load());
  const c = document.createElement("canvas"); c.width = Math.round(W * esc / 2) * 2; c.height = Math.round(H * esc / 2) * 2; document.body.appendChild(c); const g = c.getContext("2d");
  window.TOTAL = story.TOTAL; window.CUES = story.CUES ?? []; window.MUSIC = story.MUSIC ?? {}; window.caras = () => CARAS.map((x) => [...x]);
  window.renderFrame = (f) => { CARAS.length = 0; g.setTransform(c.width / W, 0, 0, c.height / H, 0, 0); g.globalAlpha = 1; story.dibuja(g, f); return true; };
}
