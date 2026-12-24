// BASE (la escribe el director y nadie más la toca): elenco, cortes, tiempos por palabra, el patio con parrón y el marcador de aura.
// "La batalla de aura del almuerzo de Navidad". Hechos sobre las batallas de aura (agosto de 2026): fuentes en cortos/TEMAS.md. La familia es inventada.
import * as E from "/motor/web/engine.js";
import * as S from "/motor/web/suelos.js";
import * as O from "/motor/web/objetos.js";
import * as M from "/motor/web/materiales.js";
import * as PT from "/motor/web/particulas.js";
import * as AN from "/motor/web/animales.js";
import * as N from "/navidadtio/base.js"; // la misma familia del corto del tío, y el árbol y el pavo
export { E, S, O, M, PT, AN };
export const { THREE } = E;
export const { words: WORDS } = await (await fetch("/abuelaaura/words.json")).json();
const llana = (t) => t.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
/** cuadro en que parte la palabra (n = 0 la primera vez que se dice, 1 la segunda...) */
export const w = (txt, n = 0) => { const q = WORDS.filter((p) => llana(p.w) === llana(txt))[n]; if (!q) throw new Error("palabra no encontrada: " + txt + " " + n); return Math.round(q.t * 30); };
const fin = WORDS[WORDS.length - 1];
export const TOTAL = Math.round((fin.t + fin.d) * 30) + 16;
export const s = (q) => Math.max(0, q / 30);
// cuadro en que parte cada plano (26 planos: 0 a 25)
export const C = [0, w("sin") - 4, w("mi", 1) - 4, w("Así") - 4, w("haces") - 3, w("público") - 4, w("Lentes") - 4, w("Más", 0) - 3, w("Arriba") - 4, w("Hasta") - 5, w("Cinco") - 3, w("Y", 1) - 4, w("Menos") - 4,
  w("Pero") + 1, w("Porque") - 3, w("No", 0) - 4, w("No", 1) - 3, w("Solo") - 4, w("Se", 2) - 4, w("Se", 3) - 3, w("El", 3) - 4, w("pide") - 3, w("y", 2) - 3, w("Por") - 5, w("ahí") - 1, w("este") - 3, TOTAL];
export const planoDe = (f) => { let i = 0; while (i < C.length - 2 && Math.round(f) >= C[i + 1]) i++; return i; };

// ---------------------------------------------------------------- elenco
export const PRIMO = { jacket: "#f7f5ef", sleeves: true, cuello: "redondo", hat: "hair", hair: "#3a2416", hairStyle: "rizos", skin: "#e2ab82", short: "#1d2430", shortCol: "#1d2430", medias: "#f4f2ec", shoes: "#f4f2ec", tejido: "punto" };
export const GAFAS = "#15161c"; // { ...PRIMO, gafas: GAFAS }; opts.gafasY: 0 puestos, 16 caídos en la nariz, -26 en la frente
const { ABUELA, MAMA, PAPA, NINO, NINA, TIO } = N;
export const PANCHO = E.DON_PANCHO;
/** semilla y escala fijas de cada uno: así la cara no cambia entre planos */
export const QUIEN = { primo: [PRIMO, 37, 0.86], abuela: [ABUELA, 9, 0.74], mama: [MAMA, 14, 0.82], papa: [PAPA, 26, 0.86], tio: [TIO, 17, 0.86], nino: [NINO, 11, 0.8], nina: [NINA, 19, 0.74], pancho: [PANCHO, 4, 0.85] };
/** carta de un personaje. g = gestos (E.vivo / E.gesto / E.mezclaGestos), opts = cara y brazos, o = extras de la carta (y, mirror, side, s...).
 *  ropa: { gafas: GAFAS, mayo: 0..1 } se suma al vestuario */
export const carta = (quien, x, z, g = {}, opts = {}, o = {}, ropa = null) => { const [outfit, seed, esc] = QUIEN[quien]; return { x, y: 0, z, s: esc, outfit: ropa ? { ...outfit, ...ropa } : outfit, seed, bob: g.bob ?? 0, sq: g.sq ?? 0, roll: g.roll ?? 0, sx: g.sx ?? 1, ...o, opts: { mode: "stand", blink: g.blink, tilt: g.tilt ?? 0, headTilt: g.headTilt ?? 0, look: g.look ?? 0, nod: g.nod ?? 0, ...opts } }; };
/** cara con cambios suaves: caras = [[cuadro, "expr"], ...] -> opts */
export const cr = (f, seed, caras) => { const c = E.cara(f, caras); return { expr: c.expr, blink: c.blink ?? E.blinkAt(f, seed), ceja: c.ceja }; };
export const vivo = (f, quien, k = 0.5) => E.vivo(f, QUIEN[quien][1], k);

// ---------------------------------------------------------------- luces
/** sol de mediodía de diciembre que se cuela por el parrón */
export const LUZ_PATIO = { ...E.LIGHTS.mediodia, sunAz: 28, sunEl: 52, sunI: 2.9, hemiI: 1.35, hemiSky: "#cfe2ff", hemiGround: "#8a7450", relleno: 0.55, sat: 1.16 };
/** la nube de la abuela: mismo patio, azul y oscuro. Mezcla: light: [LUZ_PATIO, LUZ_ABUELA, t] */
export const LUZ_ABUELA = { ...E.LIGHTS.storm, top: "#28344e", hor: "#5d6a82", fog: [120, 1500], sunAz: 28, sunEl: 52, sun: "#a8bce8", sunI: 0.8, hemiSky: "#7f96c4", hemiGround: "#3c3a44", hemiI: 0.95, card: "#c3cfec", relleno: 0.7, glow: 0.25, bloom: 0.5, bloomThr: 1.2, sat: 0.95, lift: [0, 0.005, 0.03], gain: [0.92, 0.96, 1.08], disc: 0, halo: 0.1, stars: 0, moon: 0 };

// ---------------------------------------------------------------- ayudas
export const { malla, caja, lienzo, escena, pavo, regalo } = N;

/** número grande 3D que salta en el aire: G.pon(f, f0, { x, y, z, s, yaw }) lo muestra con rebote desde f0. Mira a +z. */
export function numero(txt, color = "#ffd23a", o = {}) {
  const G = new THREE.Group(), dib = (c, borde) => { const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 384; const g = cv.getContext("2d"); let px = 300; g.textAlign = "center"; g.textBaseline = "middle"; do { g.font = `900 ${px}px ${M.FUENTE}`; px -= 8; } while (g.measureText(txt).width > 930); g.lineJoin = "round"; if (borde) { g.strokeStyle = borde; g.lineWidth = 44; g.strokeText(txt, 512, 200); } g.fillStyle = c; g.fillText(txt, 512, 200); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshBasicMaterial({ map: t, transparent: false, alphaTest: 0.5, side: THREE.DoubleSide }); };
  const lado = dib(E.shadeHex(color, 0.45), E.shadeHex(color, 0.3)), cara = dib(color, "#1b1420"), geo = new THREE.PlaneGeometry(1.6, 0.6); for (let i = 0; i < 7; i++) malla(geo, lado, G, false).position.z = -0.014 * (7 - i); malla(geo, cara, G, false); G.visible = false; (o.padre ?? E.root).add(G);
  G.pon = (f, f0, p = {}) => { const t = f - f0; G.visible = t >= 0; if (t < 0) return; const k = E.back(E.clamp01(t / 7), 2.4); G.position.set(p.x ?? 0, (p.y ?? 2) + 0.05 * Math.sin(t / 7), p.z ?? 0); G.rotation.set(0, (p.yaw ?? 0) + 0.14 * Math.sin(t / 9), (p.giro ?? -0.07) + 0.03 * Math.sin(t / 6)); G.scale.setScalar(Math.max(0.01, (p.s ?? 1) * k)); };
  G.fuera = () => { G.visible = false; }; return G; }

/** pizarra del jurado: "AURA" y los puntos. G.pon(f, [[cuadro, "+100"], [cuadro, "-10.000"], ...], { x, y, z, yaw, s }). Al cambiar, el número baja como tablero de fichas. Alto 1.35 m, ancho 0.95; mira a +z */
export function marcador(o = {}) {
  const G = new THREE.Group(), md = M.madera("#8a5a34", { barniz: 0.45 }); (o.padre ?? E.root).add(G);
  for (const sd of [-1, 1]) { malla(M.tabla(0.05, 1.4, 0.035).rotateX(-0.12).translate(sd * 0.47, 0.68, 0), md, G); malla(M.tabla(0.045, 1.36, 0.03).rotateX(0.26).translate(sd * 0.43, 0.66, -0.26), md, G); }
  for (const y of [0.42, 1.34]) malla(M.tabla(0.98, 0.06, 0.04).translate(0, y, 0.03 - (y - 0.42) * 0.12), md, G); malla(M.tabla(0.98, 0.03, 0.1).translate(0, 0.46, 0.07), md, G); malla(new THREE.CylinderGeometry(0.008, 0.008, 0.08, 10).rotateZ(1.5).translate(0.28, 0.485, 0.075), M.papel("#ffffff"), G); malla(new THREE.CylinderGeometry(0.008, 0.008, 0.06, 10).rotateZ(1.5).translate(0.14, 0.485, 0.08), M.papel("#ffd04a"), G);
  const L = lienzo(900, 860), me = malla(new THREE.PlaneGeometry(0.89, 0.86), new THREE.MeshStandardMaterial({ map: L.t, roughness: 0.85, emissive: "#ffffff", emissiveMap: L.t, emissiveIntensity: 0.25 }), G); me.position.set(0, 0.89, 0.02); me.rotation.x = -0.12; malla(caja(0, 0, -0.014, 0.93, 0.9, 0.018), md, me);
  G.pon = (f, claves, p = {}) => { G.visible = true; G.position.set(p.x ?? 0, p.y ?? 0, p.z ?? 0); G.rotation.y = p.yaw ?? 0; G.scale.setScalar(p.s ?? 1); let i = 0; while (i < claves.length - 1 && f >= claves[i + 1][0]) i++; const t = E.clamp01((f - claves[i][0]) / 5), q = i ? Math.round(E.back(t, 2) * 20) / 20 : 1, tx = claves[i][1], an = claves[Math.max(0, i - 1)][1];
    if (i) G.rotation.z = 0.05 * Math.sin((f - claves[i][0]) * 1.1) * Math.exp(-(f - claves[i][0]) / 6); else G.rotation.z = 0;
    L.pinta([tx, an, q].join("|"), (g, a, b) => { g.fillStyle = "#1f3a30"; g.fillRect(0, 0, a, b); const r = E.rng(5); for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(255,255,255,${0.012 + 0.03 * r()})`; g.beginPath(); g.ellipse(r() * a, r() * b, 60 + 160 * r(), 14 + 30 * r(), r() * 3, 0, 7); g.fill(); }
      g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#f6f1e0"; g.font = `900 170px ${M.FUENTE}`; g.fillText("AURA", a / 2, 150); g.strokeStyle = "#ffd04a"; g.lineWidth = 12; g.lineCap = "round"; g.beginPath(); g.moveTo(150, 265); g.quadraticCurveTo(a / 2, 285, 750, 258); g.stroke();
      g.save(); g.beginPath(); g.rect(20, 300, a - 40, 520); g.clip(); const num = (t2, y) => { let px = 360; do { g.font = `900 ${px}px ${M.FUENTE}`; px -= 10; } while (g.measureText(t2).width > 820); g.fillStyle = t2[0] === "-" ? "#ff7a66" : t2 === "0" ? "#f6f1e0" : "#ffe06a"; g.fillText(t2, a / 2, y); }; if (q < 1) num(an, 560 + 540 * q); num(tx, 560 - 540 * (1 - q)); g.restore(); }); };
  G.fuera = () => { G.visible = false; }; return G; }

/** fuente con papas mayo (la papa mayo): cubos de papa con mayonesa, cilantro y una cuchara de servir. radio 0.15 */
export function papasMayo(o = {}) {
  const G = new THREE.Group(), r = E.rng(o.semilla ?? 4), papa = M.fis({ color: "#f3dc86", roughness: 0.5, clearcoat: 0.35 }), mayo = M.fis({ color: "#fff6d6", roughness: 0.3, clearcoat: 0.8 }), ver = M.std({ color: "#4f9a3e", roughness: 0.7 });
  if (o.fuente !== false) malla(M.lat(M.curva([[0, 0], [0.07, 0], [0.08, 0.012], [0.135, 0.05], [0.16, 0.085], [0.165, 0.09], [0.155, 0.086], [0.12, 0.045], [0.06, 0.018], [0, 0.015]], 50), 64), M.loza("#3f7fb0"), G);
  const n = o.n ?? 62; for (let i = 0; i < n; i++) { const a = i * 2.4, k = Math.sqrt(i / n), R = 0.125 * k * (o.ancho ?? 1), y = 0.07 + 0.075 * (1 - k * k) + 0.01 * r(), q = malla(M.rc(0.03, 0.026, 0.03, 0.006, 3), i % 3 ? papa : mayo, G); q.position.set(R * Math.cos(a), y, R * Math.sin(a)); q.rotation.set(r() * 3, r() * 3, r() * 3); }
  const cu = malla(new THREE.SphereGeometry(1, 40, 24), mayo, G); cu.scale.set(0.118 * (o.ancho ?? 1), 0.062, 0.118 * (o.ancho ?? 1)); cu.position.y = 0.072; for (let i = 0; i < 46; i++) { const a = r() * 6.28, R = 0.11 * Math.sqrt(r()) * (o.ancho ?? 1); const q = malla(caja(0, 0, 0, 0.009, 0.002, 0.005), ver, G, false); q.position.set(R * Math.cos(a), 0.102 + 0.062 * (1 - (R / 0.125) ** 2), R * Math.sin(a)); q.rotation.set(r(), r() * 6, r()); }
  return M.coloca(G, o); }
/** fuente con ensalada chilena: tomate en gajos, cebolla en pluma y cilantro */
export function ensalada(o = {}) {
  const G = new THREE.Group(), r = E.rng(9), to = M.fis({ color: "#d8321f", roughness: 0.25, clearcoat: 0.8 }), ce = M.fis({ color: "#f6ecf0", roughness: 0.3, clearcoat: 0.6 }), ver = M.std({ color: "#3f8a34", roughness: 0.7 });
  malla(M.lat(M.curva([[0, 0], [0.07, 0], [0.08, 0.012], [0.14, 0.045], [0.165, 0.07], [0.155, 0.068], [0.12, 0.035], [0, 0.015]], 50), 64), M.loza("#f3ead6"), G);
  for (let i = 0; i < 46; i++) { const a = i * 2.4, k = Math.sqrt(i / 46), q = malla(new THREE.SphereGeometry(0.03, 18, 10, 0, 2), to, G); q.scale.set(1, 0.6, 1); q.position.set(0.125 * k * Math.cos(a), 0.05 + 0.055 * (1 - k * k), 0.125 * k * Math.sin(a)); q.rotation.set(r() * 3, r() * 6, r() * 3); }
  for (let i = 0; i < 44; i++) { const a = r() * 6.28, R = 0.12 * Math.sqrt(r()), q = malla(new THREE.TorusGeometry(0.026, 0.0028, 6, 18, 2), ce, G); q.position.set(R * Math.cos(a), 0.095 + 0.04 * (1 - (R / 0.125) ** 2), R * Math.sin(a)); q.rotation.set(r() * 3, r() * 6, r() * 3); const v = malla(caja(0, 0, 0, 0.012, 0.002, 0.006), ver, G, false); v.position.set(R * Math.sin(a), 0.105 + 0.04 * (1 - (R / 0.125) ** 2), R * Math.cos(a)); v.rotation.set(r(), r() * 6, r()); }
  return M.coloca(G, o); }

// ---------------------------------------------------------------- el patio
/* Medidas (metros). Piso de pastelones de x -5 a 5 y z -4 a 4; más allá, pasto. La cámara mira normalmente hacia -z.
   Casa de adobe blanco al fondo: muro en z = -4.0 (x -6 a 6, alto 3). Puerta de la cocina en x = -1.55 (1.05 x 2.15, vano oscuro con cortina de tiras). Ventana en x = 1.1.
   Parrón: 8 postes y vigas, techo de hojas y racimos a 2.75 de alto, x -4.4 a 4.4, z -3.4 a 3.2.
   Mesa larga con mantel: centro (0.35, 0, -0.5), 2.9 x 1.05, alto 0.765 (P.mesaY). Los que almuerzan van DETRÁS (z -1.35) o en las puntas (x -1.5 / 2.2, z -0.5).
   Silla del primo (sobre la que se sube) en (-2.1, 0, 0.75): el asiento queda a 0.47. Árbol de Navidad en (3.45, 0, -2.7), alto 2.2.
   Lavadero de cemento con llave: (-4.35, 0, -0.6), mira a +x: la poza queda en y 0.9. Frente a él se paran en x = -3.45.
   Perro: P.perro (quiltro rubio, mira a +x con yaw 0). Hacia +z (detrás de la cámara): pasto, pandereta en z = 11 y cordillera; también cordillera sobre la pandereta por los costados. */
export const P = { mesa: [0.35, 0, -0.5], mesaY: 0.765, silla: [-2.1, 0, 0.75], asiento: 0.47, arbol: [3.45, 0, -2.7], lavadero: [-4.35, 0, -0.6], poza: 0.9, puerta: [-1.55, 0, -4.0] };
let armado = null;
export function patio() { if (armado) return armado; const R = {}; armado = R;
  R.g = escena(() => {
    const r = E.rng(21);
    S.llano(0, 0, 160, 160, { tipo: "pasto", seed: 4 }); S.vereda(0, 0, 10, 8, { y: 0.012, baldosa: 0.5 }); S.pasto(0, 7.2, 14, 6.2, { alto: 0.13, densidad: 20, flores: true, foco: [0, 5, 6] }); S.pasto(-7.2, 0, 4.2, 9, { alto: 0.13, densidad: 18 }); S.pasto(7.2, 0, 4.2, 9, { alto: 0.13, densidad: 18 });
    S.cordillera(-90, -95, 90, -95, { picos: 9, alto: 34, ancho: 26, tipo: "andes", seed: 5, nieve: 0.45 }); S.cordillera(-95, 70, -95, -80, { picos: 6, alto: 30, ancho: 26, tipo: "andes", seed: 8, nieve: 0.45 }); for (const [x, y, z, q] of [[-50, 46, -120, 30], [35, 52, -130, 38], [-100, 44, 10, 30]]) E.cloud(x, y, z, q, x + 200);
    // pandereta de placas de hormigón a los costados y al frente
    const pan = M.hormigon("#cdc6b8"); for (let i = 0; i < 9; i++) for (const sd of [-1, 1]) { malla(M.rc(0.08, 1.9, 1.94, 0.012).translate(sd * 9, 0.95, -5 + i * 2), pan); malla(M.rc(0.16, 2.05, 0.16, 0.02).translate(sd * 9, 1.02, -6 + i * 2), pan); } for (let i = 0; i < 9; i++) { malla(M.rc(1.94, 1.9, 0.08, 0.012).translate(-8 + i * 2, 0.95, 11.5), pan); malla(M.rc(0.16, 2.05, 0.16, 0.02).translate(-9 + i * 2, 1.02, 11.5), pan); }
    S.arbol(-7.4, -3.2, 0.62, 3, { copa: 1 }); S.arbol(7.5, 4.6, 0.6, 7, { copa: 1 }); for (const [x, z, k] of [[-5.8, 4.6, 5], [5.9, -3.2, 6], [-8.2, 2.2, 7]]) S.arbusto(x, z, 0.8, k);
    // casa: muro de adobe encalado, zócalo azul, puerta con cortina de tiras, ventana con rejas, alero de tejas
    const cal = E.ctex("calPatio", 512, 512, (g, a, b) => { g.fillStyle = "#f3ead8"; g.fillRect(0, 0, a, b); const q = E.rng(2); for (let i = 0; i < 700; i++) { g.fillStyle = i % 2 ? "rgba(190,165,125,0.05)" : "rgba(255,255,255,0.10)"; g.beginPath(); g.ellipse(q() * a, q() * b, 10 + 60 * q(), 6 + 22 * q(), q() * 3, 0, 7); g.fill(); } g.strokeStyle = "rgba(120,95,65,0.22)"; for (let i = 0; i < 5; i++) { let x = q() * a, y = q() * b; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 7; k++) { x += (q() - 0.5) * 44; y += 12 + 18 * q(); g.lineTo(x, y); } g.stroke(); } });
    const mc = cal.clone(); mc.repeat.set(0.5, 0.5); mc.needsUpdate = true; const mu = new THREE.MeshStandardMaterial({ map: mc, bumpMap: mc, bumpScale: 1.2, roughness: 0.95 }), zo = new THREE.MeshStandardMaterial({ color: "#2f6f9a", bumpMap: mc, bumpScale: 1.2, roughness: 0.85 });
    const muro = (x0, x1, y0, y1, m = mu, z = -4.15, e = 0.3) => { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, e).translate((x0 + x1) / 2, (y0 + y1) / 2, z), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getY(i)); malla(g, m); };
    muro(-6, -2.1, 0, 3); muro(-2.1, -1.0, 2.18, 3); muro(-1.0, 0.45, 0, 3); muro(0.45, 1.75, 0, 1.05); muro(0.45, 1.75, 2.2, 3); muro(1.75, 6, 0, 3); for (const [a, b] of [[-6, -2.12], [-0.98, 6]]) muro(a, b, 0, 0.55, zo, -4.0, 0.05);
    const osc = new THREE.MeshStandardMaterial({ color: "#2a1d16", roughness: 1 }); malla(caja(-1.55, 1.3, -5.2, 2.6, 2.7, 0.05), osc); malla(caja(1.1, 1.5, -5.0, 2, 1.8, 0.05), osc); malla(caja(-1.55, 0, -4.7, 2.6, 0.03, 1.2), M.madera("#5a3a24"));
    const az = M.pintura("#2f6f9a", { gasto: true, metal: 0 }); for (const [x, y, a, b] of [[-2.1, 1.09, 0.1, 2.2], [-1.0, 1.09, 0.1, 2.2], [-1.55, 2.2, 1.2, 0.1], [1.1, 1.05, 1.42, 0.08], [1.1, 2.2, 1.42, 0.08], [0.45, 1.62, 0.08, 1.2], [1.75, 1.62, 0.08, 1.2], [1.1, 1.62, 0.05, 1.15]]) malla(M.rc(a, b, 0.14, 0.014).translate(x, y, -3.98), az); malla(M.rc(1.6, 0.05, 0.3, 0.014).translate(1.1, 0.99, -3.92), M.madera("#8a5a34")); const fi = M.metal("#2a2c30", { rug: 0.5 }); for (let i = 0; i < 6; i++) malla(new THREE.CylinderGeometry(0.009, 0.009, 1.15, 10).translate(0.6 + i * 0.2, 1.62, -3.95), fi);
    for (const x of [0.72, 1.1, 1.48]) O.planta({ x, y: 1.015, z: -3.86, s: 0.33 });
    R.tiras = []; const ct = ["#e8d8b0", "#d8443c", "#3f8ab0", "#e8d8b0", "#3f9a5a"]; for (let i = 0; i < 25; i++) { const m = malla(M.rc(0.03, 2.08, 0.006, 0.002, 1).translate(0, -1.04, 0), M.plastico(ct[i % 5], { liso: true })); m.position.set(-2.03 + i * 0.04, 2.15, -3.99); R.tiras.push(m); }
    const te = M.greda("#b8603c"); for (let i = 0; i < 48; i++) malla(new THREE.CylinderGeometry(0.115, 0.135, 1.05, 14, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2 + 0.38).translate(-5.9 + i * 0.25, 3.2, -3.85), te); malla(caja(0, 3.03, -3.75, 12.2, 0.05, 0.9), M.madera("#6a4428")); for (let i = 0; i < 16; i++) malla(M.rc(0.09, 0.11, 1.0, 0.012).translate(-5.7 + i * 0.76, 2.97, -3.72), M.madera("#5a3820"));
    // parrón: postes, vigas, sarmientos, hojas y racimos
    const po = M.madera("#7a5636", { barniz: 0.1 }); for (const x of [-4.4, -2.85, 1.95, 4.4]) for (const z of [-3.3, 3.2]) if (!(z > 0 && Math.abs(x) < 2)) { malla(new THREE.CylinderGeometry(0.06, 0.075, 2.75, 16).translate(x, 1.375, z), po); malla(M.tubo([[x + 0.08, 0, z], [x - 0.09, 0.7, z + 0.09], [x + 0.1, 1.5, z - 0.05], [x - 0.05, 2.3, z + 0.08], [x, 2.75, z]], 0.026, 30, 8), po); }
    for (const z of [-3.3, -1.1, 1.1, 3.2]) malla(new THREE.CylinderGeometry(0.05, 0.055, 9.2, 12).rotateZ(Math.PI / 2).translate(0, 2.75, z), po); for (let i = 0; i < 12; i++) malla(new THREE.CylinderGeometry(0.022, 0.026, 6.9, 8).rotateX(Math.PI / 2).translate(-4.4 + i * 0.8, 2.82, -0.05), po);
    const ho = new THREE.Shape(); { const q = 40; for (let i = 0; i <= q; i++) { const a = (i / q) * 6.283 - Math.PI / 2, R2 = 0.095 * (0.72 + 0.2 * Math.abs(Math.cos(a * 2.5)) + 0.1 * Math.abs(Math.sin(a * 9))); ho[i ? "lineTo" : "moveTo"](R2 * Math.cos(a), R2 * Math.sin(a)); } }
    const hg = new THREE.ShapeGeometry(ho, 1).rotateX(-Math.PI / 2), hp = hg.attributes.position; for (let i = 0; i < hp.count; i++) hp.setY(i, -2.2 * (hp.getX(i) ** 2) + 0.01); hg.computeVertexNormals(); const NH = 4200, hm = new THREE.InstancedMesh(hg, new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.6, side: THREE.DoubleSide, emissive: "#3f7a1c", emissiveIntensity: 0.28 }), NH), q = new THREE.Object3D(), col = new THREE.Color();
    for (let i = 0; i < NH; i++) { const x = -4.7 + 9.4 * r(), z = -3.5 + 7.0 * r(), borde = Math.abs(x) > 4.3 || Math.abs(z) > 3.1; q.position.set(x, 2.84 + 0.16 * r() - (borde ? 0.35 * r() : 0) + 0.05 * Math.sin(x * 3) * Math.cos(z * 4), z); q.rotation.set((r() - 0.5) * 1.5, r() * 6.28, (r() - 0.5) * 1.5); q.scale.setScalar(0.9 + 0.8 * r()); q.updateMatrix(); hm.setMatrixAt(i, q.matrix); hm.setColorAt(i, col.set(["#5f9a34", "#78b040", "#4a8230", "#8cc04c"][(r() * 4) | 0])); } hm.castShadow = hm.receiveShadow = true; E.root.add(hm);
    const NU = 46, uv2 = new THREE.InstancedMesh(new THREE.SphereGeometry(0.017, 14, 10), M.fis({ color: "#ffffff", roughness: 0.25, clearcoat: 0.6 }), NU * 38); let n = 0; for (let i = 0; i < NU; i++) { const x = -4.2 + 8.4 * r(), z = -3.1 + 6 * r(), y = 2.72, neg = i % 3 === 0; for (let k = 0; k < 38; k++) { const t = k / 38, R2 = 0.06 * (1 - t) * (0.6 + 0.4 * r()) + 0.006, a = k * 2.4; q.position.set(x + R2 * Math.cos(a), y - 0.24 * t, z + R2 * Math.sin(a)); q.rotation.set(0, 0, 0); q.scale.setScalar(0.9 + 0.25 * r()); q.updateMatrix(); uv2.setMatrixAt(n, q.matrix); uv2.setColorAt(n++, col.set(neg ? ["#4a2350", "#5c2e60"][k % 2] : ["#b8cc62", "#a4bc50", "#c8d878"][k % 3])); } } uv2.castShadow = true; E.root.add(uv2);
    // mesa servida
    const [mx, , mz] = P.mesa, Y = P.mesaY; O.mesa({ x: mx, z: mz, w: 2.9, d: 1.05, patas: "recta" }); O.mantel({ x: mx, z: mz, w: 2.92, d: 1.07, cuadros: "#c8382e", caida: 0.26 }); R.pavo = pavo({ x: mx + 0.05, y: Y, z: mz, yaw: 0.2 }); R.papas = papasMayo({ x: mx - 0.72, y: Y, z: mz + 0.12 }); R.ensalada = ensalada({ x: mx + 0.72, y: Y, z: mz + 0.1 });
    for (const [x, z] of [[-1.1, -0.36], [-0.38, -0.38], [0.38, -0.38], [1.1, -0.36]]) { O.plato({ x: mx + x, y: Y, z: mz + z }); O.cubierto("tenedor", { x: mx + x - 0.17, y: Y + 0.004, z: mz + z }); O.cubierto("cuchillo", { x: mx + x + 0.17, y: Y + 0.004, z: mz + z }); } for (const [x, z] of [[-0.85, -0.28], [-0.12, -0.3], [0.62, -0.3], [1.32, -0.2]]) O.vaso({ con: "jugo", hielo: true, x: mx + x, y: Y, z: mz + z }); O.vaso({ tipo: "jarra", con: "jugo", hielo: true, x: mx + 1.12, y: Y, z: mz + 0.2 }); O.panera({ x: mx - 1.15, y: Y, z: mz + 0.2, s: 0.9 });
    for (const x of [-1.1, -0.38, 0.38, 1.1]) O.silla({ x: mx + x, z: mz - 1.0, color: "#7a4a28" }); R.silla = O.silla({ x: P.silla[0], z: P.silla[2], yaw: 0, color: "#8a5630" }); O.silla({ x: 2.35, z: 0.9, yaw: -2.2, color: "#7a4a28" });
    // árbol, regalos y guirnalda
    R.arbol = N.arbolNavidad({ x: P.arbol[0], z: P.arbol[2], alto: 2.2 }); R.focos = []; R.arbol.traverse((o) => { if (o.isMesh && o.material.isMeshBasicMaterial) R.focos.push(o); }); [[2.6, -2.35, 0.4, "#d8343c", "#ffd24a", "rayas"], [2.95, -1.75, 0.34, "#2f6fd0", "#f4f2ec", "estrellas"], [3.6, -1.6, 0.42, "#2f9a56", "#d8262e", "puntos"], [4.2, -2.0, 0.36, "#f0b428", "#d8343c", "rayas"]].forEach(([x, z, t, papel, cinta, dibujo], i) => regalo({ x, z, t, papel, cinta, dibujo, yaw: i * 0.8 }));
    R.luces = []; const cg = ["#ff5a4a", "#ffd04a", "#5ae07a", "#5ab0ff"].map((c) => E.brillo(c, 3.2, true)), apag = new THREE.MeshStandardMaterial({ color: "#3a3f4a", roughness: 0.3 }), pts = []; for (let i = 0; i <= 44; i++) { const x = -4.3 + i * 0.195; pts.push([x, 2.62 - 0.16 * Math.abs(Math.sin(i * 0.357)), -3.2]); } malla(M.tubo(pts, 0.005, 200, 6), M.plastico("#1f4a2a"), E.root, false); pts.forEach((p, i) => { const b = malla(new THREE.SphereGeometry(0.026, 12, 8), cg[i % 4], E.root, false); b.position.set(p[0], p[1] - 0.035, p[2]); R.luces.push(b); R.focos.push(b); });
    R.focos.forEach((b) => { b.userData.prende = b.material; b.userData.apaga = apag; });
    // lavadero de cemento con llave de agua, repisa y paño
    const he = M.hormigon("#c4c0b6"), [lx, , lz] = P.lavadero; for (const z of [-0.55, 0.55]) malla(M.rc(0.62, 0.62, 0.1, 0.02).translate(lx, 0.31, lz + z), he); for (const [x, y, z, a, b, c] of [[0, 0.63, 0, 0.66, 0.06, 1.3], [0.3, 0.76, 0, 0.06, 0.3, 1.3], [-0.3, 0.76, 0, 0.06, 0.3, 1.3], [0, 0.76, 0.62, 0.66, 0.3, 0.06], [0, 0.76, -0.62, 0.66, 0.3, 0.06], [0, 0.76, -0.08, 0.6, 0.26, 0.05]]) malla(M.rc(a, b, c, 0.016).translate(lx + x, y, lz + z), he); malla(M.rc(0.1, 1.7, 1.5, 0.02).translate(lx - 0.42, 0.85, lz), he);
    const cr = M.metal(M.LATON, { rug: 0.25 }); malla(M.tubo([[lx - 0.38, 1.25, lz + 0.25], [lx - 0.16, 1.25, lz + 0.25], [lx - 0.1, 1.22, lz + 0.25], [lx - 0.1, 1.15, lz + 0.25]], 0.017, 30, 14), cr); malla(new THREE.CylinderGeometry(0.022, 0.022, 0.05, 18).translate(lx - 0.2, 1.29, lz + 0.25), cr); malla(M.rc(0.09, 0.012, 0.018, 0.005).translate(lx - 0.2, 1.32, lz + 0.25), cr);
    R.agua = malla(new THREE.CylinderGeometry(0.008, 0.01, 0.32, 12).translate(lx - 0.1, 0.99, lz + 0.25), M.vidrio("#d8f0fa"), E.root, false); R.agua.visible = false; malla(new THREE.PlaneGeometry(0.54, 0.6).rotateX(-Math.PI / 2).translate(lx, 0.86, lz + 0.27), M.fis({ color: "#cfe8ee", roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.85 }), E.root, false);
    for (const [x, z, k] of [[-4.75, 3.0, 1.2], [4.7, 2.6, 1.3], [-0.35, -3.6, 0.9], [2.35, -3.6, 1.0]]) O.planta({ x, z, s: k }); R.perro = AN.animal("perro", -1.0, 0.9, { yaw: 2.6, color: 0, seed: 3, s: 0.95, orejas: "caidas", collar: "#d8262e", lengua: true });
  });
  /** en cada cuadro de un plano del patio. luces: true/false (o función i => bool para apagarlas de a una), cortina 0..1 (abierta por quien sale), agua, silla: [x, z, yaw, inclinación], perro: { x, z, yaw, modo, ... } */
  R.anim = (f, o = {}) => { R.arbol.titila(f); const on = o.luces ?? true; R.focos.forEach((b, i) => { const v = typeof on === "function" ? on(i, R.focos.length) : on; b.material = v ? b.userData.prende : b.userData.apaga; }); R.luces.forEach((b, i) => b.scale.setScalar(1 + 0.5 * Math.max(0, Math.sin(f / 9 + i * 1.57))));
    const c = o.cortina ?? 0; R.tiras.forEach((m, i) => { const u = (i - 12) / 12; m.position.x = -1.55 + 0.48 * u + c * 0.3 * Math.sign(u || 1) * (1 - Math.abs(u)); m.rotation.set(0.03 * Math.sin(f / 13 + i) + c * 0.28 * Math.sin(f / 4 + i * 0.7), 0, c * -0.2 * (u || 0.05) * (1.2 - Math.abs(u)) + 0.012 * Math.sin(f / 11 + i * 1.7)); }); R.agua.visible = !!o.agua; if (o.agua) R.agua.scale.x = R.agua.scale.z = 1; const [sx, sz, sy, si] = o.silla ?? [P.silla[0], P.silla[2], 0, 0]; R.silla.position.set(sx, 0, sz); R.silla.rotation.set(0, sy ?? 0, si ?? 0);
    const d = o.perro ?? {}; R.perro.visible = o.perro !== false; R.perro.position.set(d.x ?? -1.0, d.y ?? 0.012, d.z ?? 0.9); R.perro.rotation.y = d.yaw ?? 2.6; R.perro.userData.anim(f, { modo: d.modo ?? "quieto", giro: d.giro, baja: d.baja, vel: d.vel }); };
  R.mostrar = (v) => { R.g.visible = v; };
  return R; }
