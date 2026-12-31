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
  entra: w("diez") - 9, // entra ya con el primer dato
   h1: w("diez") - 3, h2: w("seis"), t1: w("cuatrocientos", 0) - 2, t2: w("doscientos", 0) - 2, ops: w("por", 0) + 2, pausa: wf("pagas", 0) + 2, resp: w("Mil", 0) - 3,
  b: w("Mil", 0) + 1, a: w("dos", 0) - 2, xab: w("No", 1), d: w("Tres", 0) - 2, xd: w("No", 3), e: w("Tres", 1) - 2, xe: w("tres", 2) - 5, c: w("tres", 2) - 2, ok: w("tres", 2) + 5, va: w("Casi") - 6, vuelve: w("tres", 2) - 5, sale: w("Acerto") + 4,
};
// La E queda en duda (naranja, tiritando) mientras se explica qué le faltó y se tacha recién cuando aparece la correcta, para que la respuesta no salga por descarte.
const OPS = [["A", "$2.000", T.a, T.xab], ["B", "$1.800", T.b, T.xab + 3], ["C", "$3.400", T.c, null], ["D", "$3.600", T.d, T.xd], ["E", "$3.200", T.e, T.xe]];
const DOS0 = T.e - 1, DUDA = w("olvidaste") - 1, X0 = 40, Y0 = 118, AN = 1000;
/** chica(f): 0 = tarjeta completa, 1 = tarjeta angosta (desde que se revisan las alternativas: solo el resumen y las cinco opciones) */
export const chica = (f) => (Math.round(f) >= T.resp ? 1 : 0); // cambia en seco, junto con el corte al plano 8
/** alto de la tarjeta en píxeles: crece con cada dato (nunca hay una hoja en blanco), llega a 624 en la pausa para pensar y baja a 232 al revisar las alternativas */
export const alto = (f) => { const c = (a, d) => E.back(E.prog(f, a - 5, a + 5), 1.5) * d; return E.lerp(188 + c(T.t1, 68) + c(T.t2, 70) + c(T.ops, 298), 232, chica(f)) + (f >= T.resp ? 26 * Math.exp(-(f - T.resp) / 3) * Math.cos((f - T.resp) * 0.9) : 0); };
/** dónde termina la tarjeta, en fracción del alto de la pantalla (0,38 en la pausa; 0,18 al revisar) */
export const bordeAbajo = (f) => (Y0 + alto(f)) / 1920;
/** hud: tablero(f) -> función que dibuja, o null si todavía no aparece */
export function tablero(f) {
  if (f < T.entra || f > T.sale + 10 || (f > T.va + 9 && f < T.vuelve)) return null;
  const AL = alto(f), ch = chica(f), baja = E.back(E.prog(f, T.entra, T.entra + 12), 1.4), sube = E.easeIn(E.prog(f, T.sale, T.sale + 9)), dy = -(AL + 160) * (1 - baja + sube + E.easeIn(E.prog(f, T.va, T.va + 9)) - (f >= T.vuelve ? E.back(E.prog(f, T.vuelve, T.vuelve + 7), 1.4) : 0));
  const gana = f >= T.ok ? Math.exp(-(f - T.ok) / 7) : 0, tiembla = [T.xab, T.xd, T.xe].reduce((q, t) => q + (f >= t ? 9 * Math.exp(-(f - t) / 3.5) * Math.sin((f - t) * 2.3) : 0), 0);
  return (g) => {
    g.translate(tiembla, dy); g.translate(540, Y0 + AL / 2); g.rotate(-0.006 + 0.004 * Math.sin(f / 23)); g.scale(1 + 0.035 * gana, 1 + 0.035 * gana); g.translate(-540, -(Y0 + AL / 2));
    g.save(); g.shadowColor = "rgba(10,6,20,0.55)"; g.shadowBlur = 34; g.shadowOffsetY = 14; caja(g, X0, Y0, AN, AL, 30, "#fffdf5"); g.restore();
    g.save(); caja(g, X0, Y0, AN, AL, 30); g.clip(); g.fillStyle = "#c8262b"; g.fillRect(X0, Y0, AN, 62); g.fillStyle = "#24408c"; g.fillRect(X0, Y0 + 62, AN, 9); g.restore();
    caja(g, X0, Y0, AN, AL, 30); g.lineWidth = 7; g.strokeStyle = TINTA; g.stroke();
    g.save(); g.globalAlpha = 1 - ch; if (f >= T.pausa && f < T.resp) { const k = Math.max(0.7, pop(f, T.pausa, 8)) * (1 + 0.035 * Math.sin((f - T.pausa) / 3)); en(g, 540, Y0 + 33, k, () => { g.fillStyle = AMAR; g.fillRect(74, Y0 + 9, 14, 46); g.fillRect(99, Y0 + 9, 14, 46); tx(g, "PAUSA: ¿QUÉ LETRA ES?", 566, Y0 + 34, 63, AMAR, "center"); }); } else { tx(g, "¿CUÁNTO PAGAS?", X0 + 30, Y0 + 33, 40, "#ffffff"); tx(g, "pregunta real de la PSU", X0 + AN - 30, Y0 + 34, 28, "#ffd9d9", "right"); } g.globalAlpha = ch; if (f >= DOS0 && f < T.va + 10) { const k = Math.max(0.7, pop(f, DOS0, 8)) * (1 + 0.025 * Math.sin((f - DOS0) / 2.6)); en(g, 540, Y0 + 33, k, () => tx(g, "QUEDAN DOS: ¿C o E?", 540, Y0 + 34, 58, AMAR, "center")); } else { let x = X0 + 30; for (const [t, c] of [["10:15 a 18:00", "#ffffff"], ["1ª media hora", "#ffd9d9"], ["$400", AMAR], ["resto", "#ffd9d9"], ["$200", AMAR]]) x += tx(g, t, x, Y0 + 33, 34, c) + (t.length > 9 || t === "$400" ? 28 : 14); } g.restore();
    const lleno = 1 - E.clamp01(ch * 1.6); // las horas y la tarifa se van al achicarse la tarjeta
    if (lleno > 0) { g.save(); g.globalAlpha = lleno;
      const hora = (x, t, h, a) => en(g, x + 230, Y0 + 124, pop(f, a), () => { caja(g, x, Y0 + 86, 460, 78, 20, TINTA); tx(g, t, x + 24, Y0 + 126, 34, "#ffffff"); tx(g, h, x + 438, Y0 + 126, 56, AMAR, "right"); });
      hora(X0 + 30, "ENTRAS", "10:15", T.h1); hora(X0 + 510, "SALES", "18:00", T.h2);
      const tarifa = (y, t, p, a) => { const k = pop(f, a); if (k <= 0) return; g.save(); g.globalAlpha = Math.min(1, k) * lleno; tx(g, t, X0 + 34, y, 37); g.restore(); en(g, X0 + 888, y, k, () => { caja(g, X0 + 808, y - 31, 162, 62, 16, AMAR); tx(g, p, X0 + 889, y + 2, 46, TINTA, "center"); }); };
      tarifa(Y0 + 208, "Primera media hora", "$400", T.t1); tarifa(Y0 + 279, "Cada media hora o fracción", "$200", T.t2); g.restore(); }
    // alternativas: grandes en dos filas mientras se piensa, en una sola fila al revisarlas
    OPS.forEach(([l, v, a, x], i) => { const cx = E.lerp(i < 3 ? 220 + i * 320 : 300 + (i - 3) * 320, X0 + 30 + 94 + i * 188, ch), y = E.lerp(Y0 + 336 + (i < 3 ? 0 : 140), Y0 + 88, ch), an = E.lerp(300, 174, ch), al = E.lerp(128, 126, ch), pv = E.lerp(72, 39, ch), pl = E.lerp(52, 45, ch);
      const k0 = pop(f, T.ops - 3 + i * 1.5, 7), viva = (f >= a && (x == null || f < x)) || (l === "C" && f >= DOS0 && f < T.va + 10), mala = x != null && f >= x, bien = x == null && f >= T.ok, duda = l === "E" && f >= DUDA && f < x;
      const k = k0 * (1 - 0.8 * Math.sin(Math.PI * ch)) * (f >= T.resp && !viva && !mala && !bien ? 0.95 : 1) * (viva ? 1 + 0.06 * E.spring(E.prog(f, a, a + 12)) : 1) * (bien ? 1.12 : 1), col = bien ? "#0a5c30" : duda ? "#b4501a" : mala ? GRIS : TINTA;
      en(g, cx, y + al / 2, k, () => { g.save(); if (viva || bien) { g.shadowColor = bien ? "rgba(18,144,76,0.6)" : "rgba(230,160,0,0.6)"; g.shadowBlur = 26; } caja(g, cx - an / 2, y, an, al, 20, bien ? VERDE : duda ? "#ffb37a" : viva ? AMAR : mala ? "#e7e3dc" : "#ffffff"); g.restore(); caja(g, cx - an / 2, y, an, al, 20); g.lineWidth = 6; g.strokeStyle = col; g.stroke();
        tx(g, l, cx, y + al * 0.25, pl, bien ? "#d8ffe6" : mala ? GRIS : "#1f4bb8", "center"); tx(g, v, cx, y + al * 0.71, pv, bien ? "#ffffff" : mala ? GRIS : TINTA, "center"); }, duda ? 0.05 * Math.sin(f * 1.7) : 0);
      if (mala) { const q = E.easeOut(E.prog(f, x, x + 5)), q2 = E.easeOut(E.prog(f, x + 3, x + 8)); g.lineCap = "round"; g.lineWidth = 15; g.strokeStyle = ROJO; const L = (x0, y0, x1, y1, u) => { if (u <= 0) return; g.beginPath(); g.moveTo(x0, y0); g.lineTo(E.lerp(x0, x1, u), E.lerp(y0, y1, u)); g.stroke(); }; L(cx - 66, y + 22, cx + 66, y + 104, q); L(cx + 66, y + 22, cx - 66, y + 104, q2); }
      if (bien) en(g, cx + 74, y + 8, pop(f, T.ok, 8), () => { g.beginPath(); g.arc(cx + 74, y + 8, 36, 0, 7); g.fillStyle = "#ffffff"; g.fill(); g.lineWidth = 7; g.strokeStyle = "#0a5c30"; g.stroke(); g.beginPath(); g.moveTo(cx + 57, y + 9); g.lineTo(cx + 70, y + 22); g.lineTo(cx + 93, y - 7); g.lineWidth = 12; g.lineCap = g.lineJoin = "round"; g.strokeStyle = VERDE; g.stroke(); }); });
    // cuenta regresiva mientras el narrador calla
    const n0 = T.pausa, n1 = T.resp - 3; if (f >= n0 && f < n1) { const u = (f - n0) / (n1 - n0), n = 3 - Math.min(2, Math.floor(u * 3)), v = (u * 3) % 1, cx = 930, cy = Y0 + 550; en(g, cx, cy, 0.9 * (1 + 0.28 * Math.exp(-v * 6)), () => { g.save(); g.shadowColor = "rgba(10,6,20,0.5)"; g.shadowBlur = 22; g.beginPath(); g.arc(cx, cy, 84, 0, 7); g.fillStyle = TINTA; g.fill(); g.restore(); g.beginPath(); g.arc(cx, cy, 70, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - u)); g.lineWidth = 16; g.strokeStyle = AMAR; g.lineCap = "round"; g.stroke(); tx(g, String(n), cx, cy + 6, 92, "#ffffff", "center"); }); }
  };
}
// ---------------------------------------------------------------- la nota: la cuenta de cada alternativa, escrita justo debajo de la maqueta
const NOTAS = [ // [desde, hasta, [[texto, color], ...]] · amarillo = el dato que se está explicando
  // $1.800 y $2.000: el letrero de Don Pancho (parte2.js) cuenta las HORAS y aquí va la cuenta que hizo
  [w("ochocientos") + 8, w("dos", 0) + 1, [["$400 + 7 × $200 = ", "#ffffff"], ["$1.800", AMAR]]], [w("dos", 0) + 1, T.xab + 9, [["$400 + 8 × $200 = ", "#ffffff"], ["$2.000", AMAR]], T.xab],
  [T.d + 6, T.xd + 9, [["$400 + 16 × $200 = ", "#ffffff"], ["$3.600", AMAR]], T.xd],
  [T.e + 6, w("Casi") - 3, [["$400 + 14 × $200 = ", "#ffffff"], ["$3.200", AMAR]]],
  [w("Quedan") + 1, w("un") - 3, [["1ª ya pagada + ", "#ffffff"], ["14", AMAR]]],
  [w("pedazo") + 2, w("quince", 1), [["14 + 1 pedazo = ", "#ffffff"], ["?", AMAR]]], [w("quince", 1), w("Mas", 1) - 2, [["14 + 1 pedazo = ", "#ffffff"], ["15", AMAR]]], [w("Mas", 1) - 2, T.ok - 3, [["$400 + 15 × $200 = ", "#ffffff"], ["?", AMAR]]], [T.ok - 3, T.sale - 6, [["$400 + 15 × $200 = ", "#ffffff"], ["$3.400", "#5fe39a"]]],
];
/** hud: nota(f), centro en y = 1270. El subtítulo va debajo (1410) */
export function nota(f) { const q = NOTAS.find(([a, b]) => f >= a && f < b); if (!q) return null; const k = pop(f, q[0], 8);
  const Q = typeof q[2] === "function" ? q[2](f) : q[2], px = Q.reduce((t, [x]) => t + x.length, 0) > 28 ? 46 : 52; return (g) => { g.font = `900 ${px}px ${F}`; const an = Q.reduce((t, [x]) => t + g.measureText(x).width, 0), W = an + 72; en(g, 540, 1270, k, () => { g.save(); g.shadowColor = "rgba(0,0,0,0.5)"; g.shadowBlur = 20; caja(g, 540 - W / 2, 1224, W, 92, 26, "#141822"); g.restore(); caja(g, 540 - W / 2, 1224, W, 92, 26); g.lineWidth = 5; g.strokeStyle = AMAR; g.stroke(); let x = 540 - an / 2; for (const [t, c] of Q) x += tx(g, t, x, 1273, px, c);
    if (q[3] && f >= q[3]) { const u = E.easeOut(E.prog(f, q[3], q[3] + 5)); for (const [w_, c] of [[30, "#ffffff"], [18, "#f0222a"]]) { g.lineCap = "round"; g.lineWidth = w_; g.strokeStyle = c; g.beginPath(); g.moveTo(540 - W / 2 - 14, 1302); g.lineTo(E.lerp(540 - W / 2 - 14, 540 + W / 2 + 14, u), E.lerp(1302, 1238, u)); g.stroke(); } } }); }; } // q[3]: cuadro en que la cuenta se tacha (el «No»)
/** todo lo que va escrito encima: hud: escrito(f) */
/** la pregunta para comentar, encima de los autos que buscan la salida; se va antes del último cuadro para no romper la vuelta al comienzo */
const FINAL = [w("El", 1) - 6, w("salida") + 8]; function comenta(f) { const [a, b] = FINAL; if (f < a || f > b + 7) return null; const k = pop(f, a, 9) * (1 - E.easeIn(E.prog(f, b, b + 7))) * (1 + 0.02 * Math.sin((f - a) / 3)); return (g) => en(g, 540, 285, k, () => { g.save(); g.shadowColor = "rgba(10,6,20,0.55)"; g.shadowBlur = 30; caja(g, 90, 178, 900, 214, 34, AMAR); g.restore(); caja(g, 90, 178, 900, 214, 34); g.lineWidth = 9; g.strokeStyle = TINTA; g.stroke(); tx(g, "¿Qué letra marcaste?", 540, 232, 68, TINTA, "center"); ["A", "B", "C", "D", "E"].forEach((l, i) => { const x = 540 + (i - 2) * 158, q = pop(f, a + 5 + i * 1.5, 7) * (1 + 0.07 * Math.max(0, Math.sin((f - a) / 2.2 - i * 1.1))); en(g, x, 324, q, () => { caja(g, x - 62, 277, 124, 94, 20, "#fffdf5"); caja(g, x - 62, 277, 124, 94, 20); g.lineWidth = 7; g.strokeStyle = TINTA; g.stroke(); tx(g, l, x, 326, 74, TINTA, "center"); }); }); }, -0.02); }
export const escrito = (f) => { const c = comenta(f); if (c) return c;  const a = tablero(f), b = nota(f); return a || b ? (g) => { if (a) { g.save(); a(g); g.restore(); } if (b) { g.save(); b(g); g.restore(); } } : null; };
