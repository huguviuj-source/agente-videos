// PARTE 2: planos 1 (el tío, de golpe), 5 (Don Pancho) y 6 a 10 (la cena, el pavo, el reloj y la salida a buscar al Viejito).
import { E, S, O, M, PT, THREE, C, w, s, WORDS, carta, cr, vivo, malla, living, L, LUZ_LIVING, TIO } from "./base.js";
export const PLANOS = [1, 4, 5, 6, 7, 8, 9, 10];
const TI = w("tío"), TI2 = w("tío", 1), GR = w("grita"), W = {};
export const CUES = [
  { t: s(C[1]), k: "lazo", g: 0.6 }, { t: s(TI - 1), k: "bombo", g: 0.8 }, { t: s(TI + 4), k: "corcho", g: 0.4 }, { t: s(C[5]), k: "pancho", g: 0.8 }, { t: s(TI2 - 3), k: "poncho", g: 0.5 }, { t: s(TI2), k: "guitarron", g: 0.5 },
  { t: s(C[6] + 2), k: "charango", g: 0.5 }, { t: s(w("pavo") - 4), k: "burbujas", d: 0.6, g: 0.3 }, ...[0, 1, 2, 3].map((i) => ({ t: s(C[8] + 2 + i * 9), k: "palma", g: 0.28 })), { t: s(w("diez") - 2), k: "tormento", g: 0.6 }, { t: s(w("doce") - 1), k: "tension", d: 0.6, g: 0.4 }, { t: s(GR), k: "bombo", g: 0.7 },
  { t: s(C[10]), k: "arrastre", d: 0.4, g: 0.5 }, { t: s(w("buscar")), k: "palma", g: 0.45, p: -0.3 }, { t: s(w("buscar") + 6), k: "palma", g: 0.45, p: 0.3 }, { t: s(w("Viejito")), k: "publico", d: 0.8, g: 0.35 }];
let R;
export function build() { R = living(); W.vapor = PT.particulas("humo", { en: [L.mesa[0], 1.08, 0.25], n: 24, f0: C[7] - 70, dur: 200, tam: 0.3, fuerza: 0.45, op: 0.2, semilla: 6 }); W.pap = PT.particulas("papelitos", { en: [0.5, 1.2, 0.8], zona: [3.4, 3, 2.2], n: 240, f0: C[4] - 40, semilla: 7, suelo: 0.02 }); }
export function mostrar(k) { R.mostrar(PLANOS.includes(k) || [13, 14, 16, 17, 19, 20].includes(k)); W.vapor.visible = W.pap.visible = false; }
const base = (o) => ({ light: LUZ_LIVING, reflejo: "casa", color: "calido", shadow: [0, 0, 0.5, 7], ...o });
const MX = L.mesa[0];
/** la familia sentada detrás de la mesa; caras = { quien: [[cuadro, expr], ...] } */
const cena = (f, caras, ex = {}) => [["mama", MX - 0.78, 0], ["nino", MX - 0.26, 0.24], ["nina", MX + 0.26, 0.3], ["papa", MX + 0.78, 0], ["abuela", MX - 1.62, 0]].map(([q, x, y]) => carta(q, x, q === "abuela" ? 0.25 : -0.62, vivo(f, q, 0.5), { ...cr(f, 80, caras[q]), look: 0, brazos: ["cae", "cae"], ...(ex[q] ?? {}) }, { y: q === "abuela" ? 0 : y - 0.08, blob: false }));
export function frame(k, f, a, b) {
  const t = Math.max(0, f - a), T = E.toma, ANIM = (o) => R.anim(f, o);
  if (k === 1) { // golpe de zoom al tío, que se hace el leso junto al árbol
    ANIM({ hora: [23, 50] }); const u = E.easeOut(E.prog(f, a, TI + 2)), g = E.mezclaGestos(vivo(f, "tio", 0.4), E.gesto(f, TI - 2, "sorpresa"));
    return base({ cam: E.golpeCam(T("empuje", f, a, b, { at: [1.55, E.lerp(1.38, 1.46, u), -0.4], dist: E.lerp(3.5, 2.5, u), alto: 0.1, az: E.lerp(-16, -2, u), arco: 2, fov: 44, mano: 0.8 }), f, [[TI, 0.5]]), dof: { at: [1.55, 1.45, -0.4], cInf: 10 },
      actors: [carta("tio", 1.55, -0.4, g, { ...cr(f, 17, [[a, "picaro"], [TI - 2, "nervous"]]), brazos: [["jarra", "guata", E.back(E.prog(f, TI - 6, TI), 1.4)], ["jarra", "guata", E.back(E.prog(f, TI - 5, TI + 1), 1.4)]], look: f < TI ? 0.8 : -0.1 + 0.5 * Math.sin(f / 4), rubor: 1 })] }); }
  if (k === 4) { // "no se trata de la comida: es una fiesta": el baile en la casa; atrás, el tío mira la hora
    ANIM({ hora: [23, 20] }); W.pap.anim(f); const FI = w("fiesta"), z = Math.floor((f - a) / 7) % 2;
    const d = (q, i) => E.mezclaGestos(E.vivo(f, i, 0.3), E.gesto(f, a - 6, "baila", { per: 14, dur: 90 }), { bob: 0.05 * Math.abs(Math.sin((f + i * 3) / 4.5)) });
    return base({ cam: E.golpeCam(T("orbita", f, a, b, { at: [0.55, 1.28, 1.2], dist: 3.7, alto: 0.3, az: -4, giro: 14, fov: 48, mano: 1 }), f, [[FI, 0.4]]), color: "vivo", dof: { at: [0.55, 1.3, 1.3], cInf: 4 },
      actors: [["abuela", 0.02, 1.3], ["papa", 1.08, 1.0], ["nina", 0.56, 1.75]].map(([q, x, zz], i) => carta(q, x, zz, d(q, i * 7 + 3), { ...cr(f, 40 + i, [[a, "feliz"], [FI - 2 + i, "laugh"]]), brazos: (z + i) % 2 ? ["celebra", "puno"] : ["puno", "celebra"], facing: i % 2 ? -0.2 : 0.2 })).concat(carta("mama", 0.56, 0.35, d("mama", 5), { ...cr(f, 44, [[a, "feliz"], [FI, "laugh"]]), brazos: z ? "aplaude" : "abrazo" }, { y: 0.06 })) }); }
  if (k === 5) { // Don Pancho: "Claro. Pero falta el tío", y el tío se asoma por detrás
    ANIM({ hora: [23, 40] }); const h = E.hablar(f, WORDS, 4, { desde: a, hasta: b }), P = E.poses(f, [[a, { brazos: ["jarra", "explica"], headTilt: 5 }], [w("Pero") - 3, { brazos: ["jarra", "arriba"], headTilt: -5 }], [TI2 - 5, { brazos: ["jarra", "senala"], headTilt: 7 }]]), as = E.back(E.prog(f, TI2 - 4, TI2 + 4), 1.8);
    const c = cr(f, 4, [[a, "smile"], [w("Pero") - 2, "duda"], [TI2 - 2, "picaro"]]), g = E.mezclaGestos(vivo(f, "pancho", 0.4), h, { sq: P.sq, bob: P.bob, headTilt: P.opts.headTilt });
    const co = TI2 - 5; if (Math.round(f) >= co) return base({ cam: E.golpeCam(T("empuje", f, co, b, { at: [1.5, 1.46, 0.6], dist: 2.0, alto: 0.05, az: -4, fov: 42, mano: 0.6 }), f, [[TI2, 0.35]]), dof: { at: [1.5, 1.45, 0.6], cInf: 12 }, // el tío solo, sospechoso, mirando la puerta
      actors: [carta("tio", 1.5, 0.6, vivo(f, "tio", 0.6), { ...cr(f, 17, [[a, "neutral"], [TI2, "nervous"]]), brazos: ["guata", ["jarra", "guata", E.back(E.prog(f, TI2 - 2, TI2 + 5), 1.4)]], look: f < TI2 + 4 ? -0.9 : 0.1, headTilt: -5, rubor: 1 })] });
    return base({ cam: T("empuje", f, a, b, { at: [0.0, 1.45, 1.6], dist: 3.1, alto: 0.1, az: 6, arco: -7, fov: 44, mano: 0.7 }), dof: { at: [0.1, 1.4, 1.6], cInf: 6 },
      actors: [carta("pancho", -0.12, 1.7, g, { ...c, ceja: [c.ceja?.[0] + h.ceja[0] || 0, c.ceja?.[1] + h.ceja[1] || 0], boca: h.boca, brazos: P.opts.brazos, facing: f > TI2 - 5 ? 0.35 : 0, look: f > TI2 - 5 ? 0.8 : 0 })] }); }
  if (k === 6) { // Nochebuena: la mesa entera, la cámara entra planeando
    ANIM({ hora: [23, 45] }); return base({ cam: T("dron", f, a - 3, b + 6, { at: [MX, 1.35, -0.3], dist: 2.7, alto: 0.3, az: 0, fov: 46, desde: { dist: 3.9, alto: 0.7, az: 16, fov: 52 }, mano: 0.5 }), dof: { at: [MX, 1.3, -0.4], cInf: 3 },
      actors: [...cena(f, { mama: [[a, "feliz"]], papa: [[a, "smile"]], abuela: [[a, "feliz"]], nino: [[a, "neutral"], [w("niños") - 3, "duda"]], nina: [[a, "neutral"], [w("niños"), "duda"]] }, { papa: { brazos: ["cae", "explica"] }, mama: { brazos: ["corazon", "cae"] }, nino: { brazos: Math.floor(f / 4) % 2 ? ["puno", "abrazo"] : ["abrazo", "puno"], headTilt: 8 * Math.sin(f / 4) }, nina: { brazos: [["cae", "menton", E.prog(f, w("niños") - 6, w("niños"))], "jarra"], headTilt: -9, look: 0.9 * Math.sin(f / 7) } })] }); }
  if (k === 7) { // el pavo en primer plano, humeando; atrás, los niños ni lo miran
    ANIM({ hora: [23, 48] }); W.vapor.anim(f); const u = E.prog(f, a, b); return base({ cam: T("orbita", f, a, b, { at: [MX, 1.08, 0.15], dist: 2.05, alto: 0.24, az: 6, giro: -22, fov: 44, mano: 0.5, arriba: 0.1 }), dof: E.foco(f, w("pavo") + 4, b, [MX, 0.95, 0.25], [MX, 1.4, -0.6], 9),
      actors: [["nino", -0.36, 0.12, "menton"], ["nina", 0.36, 0.18, "menton"]].map(([q, x, y, p], i) => carta(q, MX + x, -0.62, vivo(f, q, 0.5), { ...cr(f, 90 + i, [[a, "duda"]]), brazos: i ? [p, "cae"] : ["cae", p], look: 0.9, facing: 0.35, headTilt: i ? 8 : 6, nod: -0.25 }, { y, blob: false })) }); }
  if (k === 8) { // los niños miran el reloj: ojos que siguen el segundero
    ANIM({ hora: [23, 49] }); const tic = Math.floor((f - a) / 9); return base({ cam: T("empuje", f, a, b, { at: [L.reloj[0], 1.72, -1.9], dist: 2.75, alto: 0.05, az: 3, arco: -5, fov: 44, mano: 0.5 }), dof: { at: [L.reloj[0], 1.8, -2.4], cInf: 3 },
      actors: [["nino", -0.33], ["nina", 0.3]].map(([q, dx], i) => { const g = E.gesto(f, a + 2 + tic * 9, "asiente"), sd = i ? -1 : 1; return carta(q, L.reloj[0] + dx, -1.9, E.mezclaGestos(vivo(f, q, 0.2), { sq: g.sq, roll: sd * (0.2 + 0.03 * (tic % 2)) }), { ...cr(f, 92 + i, [[a, "atento"], [w("reloj") - 2, "asombro"]]), mode: "stand", brazos: "cae" }, { side: true, mirror: i === 1, y: 0.42, blob: false }); }) }); }
  if (k === 9) { // el reloj llega a las 11:50; latigazo a la abuela que grita
    const co = w("alguien") - 3, sal = E.back(E.prog(f, w("diez") - 1, w("diez") + 4), 2.5); ANIM({ hora: [23, 49 + sal, 0] });
    if (Math.round(f) < co) return base({ cam: T("empuje", f, a, co, { at: [L.reloj[0], L.reloj[1], L.reloj[2]], dist: 1.75, alto: -0.15, az: 6, arco: -8, fov: 38, mano: 0.4 }), dof: { at: L.reloj, cInf: 5 }, actors: [] });
    return base({ cam: E.golpeCam(T("barrido", f, co, b, { at: [-0.35, 1.32, 1.5], dist: 2.9, alto: 0.05, az: 0, desdeAz: -40, fov: 44, mano: 0.9 }), f, [[GR, 0.5]]), dof: { at: [-0.35, 1.3, 1.5], cInf: 10 },
      actors: [carta("abuela", -0.35, 1.5, E.mezclaGestos(vivo(f, "abuela", 0.3), E.gesto(f, GR - 5, "salto", { alto: 0.16 })), { ...cr(f, 9, [[co, "asombro"], [GR - 2, "grito"]]), brazos: [["cae", "celebra", E.back(E.prog(f, GR - 5, GR + 1), 1.6)], ["cae", "arriba", E.back(E.prog(f, GR - 4, GR + 2), 1.6)]] }), carta("papa", 0.62, 0.95, E.gesto(f, GR + 1, "sorpresa"), { ...cr(f, 26, [[co, "neutral"], [GR + 1, "asombro"]]), look: -0.8, facing: -0.3 })] }); }
  // k === 10: ¡vamos a buscar al Viejito! todos corren a la puerta
  ANIM({ hora: [23, 50], puerta: E.easeOut(E.prog(f, a + 2, a + 10)) }); const act = [], ir = (q, x0, z0, f0, v, i) => { const d = Math.max(0, f - f0) * v, x = Math.max(-3.1, x0 - d), z = E.lerp(z0, -2.6, E.clamp01((-1.7 - x) / 1.4) ** 1.2); if (x <= -3.1 && f - f0 > (x0 + 3.1) / v + 3) return; act.push(carta(q, x, z, {}, { ...cr(f, 30 + i, [[a, "feliz"]]), expr: i % 2 ? "feliz" : "grito", mode: "corre", phase: (f + i * 5) / 15 }, { side: true, mirror: true })); };
  ir("nino", -0.9, 1.7, a, 0.078, 0); ir("nina", 0.0, 1.9, a + 2, 0.078, 1); ir("abuela", 0.9, 1.4, a + 3, 0.074, 2); ir("mama", 1.7, 1.7, a + 4, 0.078, 3); ir("papa", 2.5, 1.5, a + 5, 0.08, 4);
  return base({ cam: T("lateral", f, a, b, { at: [E.lerp(-0.3, -1.6, E.smooth(E.prog(f, a, b))), 1.15, 0.6], dist: 4.2, alto: 0.35, az: 12, recorre: -0.8, fov: 48, mano: 1 }), dof: { at: [-1, 1.2, 0.3], cInf: 3 }, actors: act });
}
