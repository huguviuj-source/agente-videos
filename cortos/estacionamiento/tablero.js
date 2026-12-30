// EL TABLERO: hoja de prueba con la pregunta y sus cinco alternativas, dibujada nítida encima de la imagen (hud). Lo escribe el director; las partes no lo tocan.
import * as E from "/motor/web/engine.js";
import { w, wf } from "./tiempo.js";
// la misma letra de los subtítulos
try { const ff = new FontFace("Archivo Black", "url(/motor/fonts/ArchivoBlack-Regular.ttf)"); await ff.load(); document.fonts.add(ff); } catch (e) { console.error("sin Archivo Black", e.message); }
const F = '"Archivo Black", "DejaVu Sans", sans-serif', TINTA = "#1d1a24", ROJO = "#d3262c", VERDE = "#12904c", AMAR = "#ffd23a", GRIS = "#8b8791";
const pop = (f, a, n = 9) => (f < a ? 0 : E.back(E.prog(f, a, a + n), 2.1)); // 0 -> 1 con rebote
const tx = (g, t, x, y, px, col = TINTA, al = "left") => { g.font = `900 ${px}px ${F}`; g.fillStyle = col; g.textAlign = al; g.textBaseline = "middle"; g.fillText(t, x, y); return g.measureText(t).width; };
const caja = (g, x, y, a, b, r, col) => { g.beginPath(); g.roundRect(x, y, a, b, r); if (col) { g.fillStyle = col; g.fill(); } };
const en = (g, x, y, k, fn, rot = 0) => { if (k <= 0.001) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); g.translate(-x, -y); fn(); g.restore(); };
// cuándo pasa cada cosa (cuadros)
export const T = {
  entra: w("Entras") - 6, h1: w("diez"), h2: w("seis"), t1: w("cuatrocientos", 0) - 2, t2: w("doscientos", 0) - 2, ops: w("Cuanto") - 2, pausa: wf("pagas", 0) + 2, resp: w("Mil", 0) - 3,
  b: w("Mil", 0) - 2, a: w("dos", 0) - 2, xab: w("No", 1), d: w("Tres", 0) - 2, xd: w("No", 3), e: w("Tres", 1) - 2, xe: w("olvidaste") - 1, c: w("tres", 2) - 2, ok: w("tres", 2) + 5, sale: w("Acerto") + 4,
};
const OPS = [["A", "$2.000", T.a, T.xab], ["B", "$1.800", T.b, T.xab + 3], ["C", "$3.400", T.c, null], ["D", "$3.600", T.d, T.xd], ["E", "$3.200", T.e, T.xe]];
const X0 = 40, Y0 = 118, AN = 1000, AL = 470; // termina en y = 588 (30,6 % del alto)
/** hud: tablero(f) -> función que dibuja, o null si todavía no aparece */
export function tablero(f) {
  if (f < T.entra || f > T.sale + 10) return null;
  const baja = E.back(E.prog(f, T.entra, T.entra + 12), 1.4), sube = E.easeIn(E.prog(f, T.sale, T.sale + 9)), dy = -(AL + 160) * (1 - baja) - (AL + 160) * sube;
  const gana = f >= T.ok ? Math.exp(-(f - T.ok) / 7) : 0, tiembla = [T.xab, T.xd, T.xe].reduce((q, t) => q + (f >= t ? 9 * Math.exp(-(f - t) / 3.5) * Math.sin((f - t) * 2.3) : 0), 0);
  return (g) => {
    g.translate(tiembla, dy); g.translate(540, Y0 + AL / 2); g.rotate(-0.006 + 0.004 * Math.sin(f / 23)); g.scale(1 + 0.035 * gana, 1 + 0.035 * gana); g.translate(-540, -(Y0 + AL / 2));
    g.save(); g.shadowColor = "rgba(10,6,20,0.55)"; g.shadowBlur = 34; g.shadowOffsetY = 14; caja(g, X0, Y0, AN, AL, 30, "#fffdf5"); g.restore();
    g.save(); caja(g, X0, Y0, AN, AL, 30); g.clip(); g.fillStyle = "#c8262b"; g.fillRect(X0, Y0, AN, 62); g.fillStyle = "#24408c"; g.fillRect(X0, Y0 + 62, AN, 9); g.restore();
    caja(g, X0, Y0, AN, AL, 30); g.lineWidth = 7; g.strokeStyle = TINTA; g.stroke();
    tx(g, "PREGUNTA REAL DE LA PSU", X0 + 30, Y0 + 33, 34, "#ffffff");
    // horas
    const hora = (x, t, h, a) => en(g, x + 230, Y0 + 124, pop(f, a), () => { caja(g, x, Y0 + 86, 460, 78, 20, TINTA); tx(g, t, x + 24, Y0 + 126, 34, "#ffffff"); tx(g, h, x + 438, Y0 + 126, 56, AMAR, "right"); });
    hora(X0 + 30, "ENTRAS", "10:15", T.h1); hora(X0 + 510, "SALES", "18:00", T.h2);
    // tarifa
    const tarifa = (y, t, p, a) => { const k = pop(f, a); if (k <= 0) return; g.save(); g.globalAlpha = Math.min(1, k); tx(g, t, X0 + 34, y, 37); g.restore(); en(g, X0 + 888, y, k, () => { caja(g, X0 + 808, y - 31, 162, 62, 16, AMAR); tx(g, p, X0 + 889, y + 2, 46, TINTA, "center"); }); };
    tarifa(Y0 + 208, "Primera media hora", "$400", T.t1); tarifa(Y0 + 279, "Cada media hora o fracción", "$200", T.t2);
    // alternativas
    OPS.forEach(([l, v, a, x], i) => { const cx = X0 + 30 + 94 + i * 188, y = Y0 + 326, k0 = pop(f, T.ops + i * 3), viva = f >= a && (x == null || f < x), mala = x != null && f >= x, bien = x == null && f >= T.ok;
      const apaga = f >= T.resp && !viva && !mala && !bien ? 0.95 : 1, k = k0 * apaga * (viva ? 1 + 0.1 * E.spring(E.prog(f, a, a + 12)) : 1) * (bien ? 1.12 : 1);
      en(g, cx, y + 60, k, () => { g.save(); if (viva || bien) { g.shadowColor = bien ? "rgba(18,144,76,0.6)" : "rgba(230,160,0,0.6)"; g.shadowBlur = 26; } caja(g, cx - 88, y, 176, 120, 20, bien ? VERDE : viva ? AMAR : mala ? "#e7e3dc" : "#ffffff"); g.restore(); caja(g, cx - 88, y, 176, 120, 20); g.lineWidth = 6; g.strokeStyle = bien ? "#0a5c30" : mala ? GRIS : TINTA; g.stroke();
        tx(g, l, cx, y + 30, 32, bien ? "#d8ffe6" : mala ? GRIS : "#6a6472", "center"); tx(g, v, cx, y + 80, 45, bien ? "#ffffff" : mala ? GRIS : TINTA, "center"); });
      if (mala) { const q = E.easeOut(E.prog(f, x, x + 5)), q2 = E.easeOut(E.prog(f, x + 3, x + 8)); g.lineCap = "round"; g.lineWidth = 15; g.strokeStyle = ROJO; const L = (x0, y0, x1, y1, u) => { if (u <= 0) return; g.beginPath(); g.moveTo(x0, y0); g.lineTo(E.lerp(x0, x1, u), E.lerp(y0, y1, u)); g.stroke(); }; L(cx - 66, y + 20, cx + 66, y + 102, q); L(cx + 66, y + 20, cx - 66, y + 102, q2); }
      if (bien) en(g, cx + 74, y + 6, pop(f, T.ok, 8), () => { g.beginPath(); g.arc(cx + 74, y + 6, 36, 0, 7); g.fillStyle = "#ffffff"; g.fill(); g.lineWidth = 7; g.strokeStyle = "#0a5c30"; g.stroke(); g.beginPath(); g.moveTo(cx + 57, y + 7); g.lineTo(cx + 70, y + 20); g.lineTo(cx + 93, y - 9); g.lineWidth = 12; g.lineCap = g.lineJoin = "round"; g.strokeStyle = VERDE; g.stroke(); }); });
    // cuenta regresiva mientras el narrador calla
    const n0 = T.pausa, n1 = T.resp; if (f >= n0 && f < n1) { const u = (f - n0) / (n1 - n0), n = 3 - Math.min(2, Math.floor(u * 3)), v = (u * 3) % 1, cx = 540, cy = Y0 + AL + 118; en(g, cx, cy, 1 + 0.28 * Math.exp(-v * 6), () => { g.save(); g.shadowColor = "rgba(10,6,20,0.5)"; g.shadowBlur = 22; g.beginPath(); g.arc(cx, cy, 84, 0, 7); g.fillStyle = TINTA; g.fill(); g.restore(); g.beginPath(); g.arc(cx, cy, 70, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - u)); g.lineWidth = 16; g.strokeStyle = AMAR; g.lineCap = "round"; g.stroke(); tx(g, String(n), cx, cy + 6, 92, "#ffffff", "center"); }); }
  };
}
// ---------------------------------------------------------------- la nota: la cuenta de cada alternativa, escrita justo debajo de la maqueta
const NOTAS = [ // [desde, hasta, [[texto, color], ...]] · amarillo = el dato que se está explicando
  [T.b + 6, T.a, [["$400 + 7 × $200 = ", "#ffffff"], ["$1.800", AMAR]]], [T.a, T.xab + 14, [["$400 + 8 × $200 = ", "#ffffff"], ["$2.000", AMAR]]], [T.xab + 14, T.d - 2, [["1 hora = ", "#ffffff"], ["2 medias horas", AMAR]]],
  [T.d + 6, T.xd + 24, [["$400 + 16 × $200 = ", "#ffffff"], ["$3.600", AMAR]]], [T.xd + 24, T.e - 2, [["La trampa favorita: ", "#ffffff"], ["16 % la marcó", "#ff8a80"]]],
  [T.e + 6, T.xe, [["$400 + 14 × $200 = ", "#ffffff"], ["$3.200", AMAR]]], [T.xe, w("Son") - 4, [["17:45 a 18:00: ", "#ffffff"], ["¡falta!", "#ff8a80"]]],
  [wf("pedazo") - 6, w("Mas", 1) - 2, [["14 + 1 pedazo = ", "#ffffff"], ["15", AMAR]]], [w("Mas", 1) - 2, T.ok - 3, [["$400 + 15 × $200 = ", "#ffffff"], ["?", AMAR]]], [T.ok - 3, T.sale - 6, [["$400 + 15 × $200 = ", "#ffffff"], ["$3.400", "#5fe39a"]]],
];
/** hud: nota(f), centro en y = 1380. El subtítulo va debajo (1490) mientras dura la mesa */
export function nota(f) { const q = NOTAS.find(([a, b]) => f >= a && f < b); if (!q) return null; const k = pop(f, q[0], 8);
  return (g) => { g.font = `900 52px ${F}`; const an = q[2].reduce((t, [x]) => t + g.measureText(x).width, 0), W = an + 72; en(g, 540, 1380, k, () => { g.save(); g.shadowColor = "rgba(0,0,0,0.5)"; g.shadowBlur = 20; caja(g, 540 - W / 2, 1334, W, 92, 26, "#141822"); g.restore(); caja(g, 540 - W / 2, 1334, W, 92, 26); g.lineWidth = 5; g.strokeStyle = AMAR; g.stroke(); let x = 540 - an / 2; for (const [t, c] of q[2]) x += tx(g, t, x, 1383, 52, c); }); }; }
/** todo lo que va escrito encima: hud: escrito(f) */
export const escrito = (f) => { const a = tablero(f), b = nota(f); return a || b ? (g) => { if (a) { g.save(); a(g); g.restore(); } if (b) { g.save(); b(g); g.restore(); } } : null; };
