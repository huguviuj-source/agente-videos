// BASE (la escribe el director y nadie más la toca): elenco, cortes, tiempos por palabra y los tres escenarios: el dormitorio, el living de día y el pasaje con el lienzo.
// "La que más sufre con la PAES no eres tú". Hechos: los puntajes salen el lunes 4 de enero de 2027 a las 8:00 y se entra con RUT y contraseña (fuentes en cortos/TEMAS.md). La familia es inventada: es la de `navidadtio` y `cabalas`.
import * as E from "/motor/web/engine.js";
import * as S from "/motor/web/suelos.js";
import * as K from "/motor/web/kit3d.js";
import * as O from "/motor/web/objetos.js";
import * as M from "/motor/web/materiales.js";
import * as PT from "/motor/web/particulas.js";
import * as AN from "/motor/web/animales.js";
import * as N from "/navidadtio/base.js";
import * as B from "/cabalas/base.js";
import * as D from "/dulcesligua/base.js"; // solo las ayudas de cámara y manos
export { E, S, K, O, M, PT, AN };
export const { THREE } = E;
export const { malla, caja, lienzo, escena } = N; // malla(geo, mat, padre), caja(x,y,z,ancho,alto,fondo) -> geometría, lienzo(an, al) -> { t, pinta(clave, (g,a,b)=>..) }, escena(fn) -> grupo con todo lo creado en fn
export const { mano, boca, cabeza, enPant, son } = D; // mano(carta, cam, lado -1|1, "copa"|"celebra"|"arriba"|"explica"|"puno") -> Vector3 donde está esa mano; boca(carta, cam); cabeza(carta, cam); enPant(cam, sx, sy, dep) -> punto del mundo que cae en ese lugar de la pantalla; son(t) = resorte que se calma
export const { words: WORDS } = await (await fetch("/puntajepaes/words.json")).json();
const llana = (t) => t.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
/** cuadro en que parte la palabra (n = 0 la primera vez que se dice, 1 la segunda...). Sin tildes ni signos */
export const w = (txt, n = 0) => { const q = WORDS.filter((p) => llana(p.w) === llana(txt))[n]; if (!q) throw new Error("palabra no encontrada: " + txt + " " + n); return Math.round(q.t * 30); };
const fin = WORDS[WORDS.length - 1];
export const TOTAL = Math.round((fin.t + fin.d) * 30) + 18;
export const s = (q) => Math.max(0, q / 30);
// cuadro en que parte cada plano (26 planos: 0 a 25)
export const C = [0, w("y", 0) - 3, w("El", 0) - 4, w("y", 1) - 4, w("Tu", 3) - 4, w("lo") - 3, w("Tu", 4) - 4, w("tantas") - 3, w("que", 2) - 3, w("Y", 2) - 4, w("esperar") - 4, w("Tu", 5) - 4, w("y", 3) - 2,
  w("Falta") - 5, w("No", 1) - 4, w("ni") - 3, w("Las", 1) - 3, w("Y", 4) - 3, w("Nadie") - 4, w("Pero") - 4, w("felicidades") - 5, w("Todo") - 4, w("Y", 5) - 4, w("mama", 2) - 4, w("yo") - 4, w("teatro") + 8, TOTAL];
export const planoDe = (f) => { let i = 0; while (i < C.length - 2 && Math.round(f) >= C[i + 1]) i++; return i; };

// ---------------------------------------------------------------- elenco
/** Nico, 18 años, el que dio la PAES: siempre en pijama celeste a cuadros, pelo parado */
export const NICO = { jacket: "#8fc4ea", sleeves: true, cuello: "camisa", tejido: "punto", pattern: "cuadros", patCol: "#4f86bc", hat: "hair", hair: "#33211a", hairStyle: "puntas", skin: "#e8b48c", shoes: "#c8553a" };
const { ABUELA, MAMA, PAPA, NINA } = N;
/** la tía del audio: tubos en el pelo no hay, así que rulos colorines, bata fucsia y lentes */
export const TIA = { build: "stout", jacket: "#d63f8c", dress: "#d63f8c", sleeves: true, pattern: "puntos", patCol: "#ffd9ea", cuello: "redondo", glasses: "#6a2f8a", hat: "hair", hair: "#b0442a", hairStyle: "rulos", skin: "#eabd98" };
const BOM = { ...E.OFICIOS.bombero, skin: "#e2ab82" };
export const PANCHO = E.DON_PANCHO;
/** semilla y escala fijas de cada uno: así la cara no cambia entre planos */
export const QUIEN = { nico: [NICO, 37, 0.86], abuela: [ABUELA, 9, 0.74], mama: [MAMA, 14, 0.82], papa: [PAPA, 26, 0.86], nina: [NINA, 19, 0.74], tia: [TIA, 23, 0.84], bom1: [{ ...BOM, moustache: "#2a1c14" }, 31, 0.9], bom2: [{ ...BOM, skin: "#eec7a4", cap: "#e8b92e" }, 36, 0.86], pancho: [PANCHO, 4, 0.85] };
/** carta de un personaje. g = gestos (E.vivo / E.gesto / E.mezclaGestos), opts = cara y brazos (opts.cachetes 0..1 = mejillas infladas), o = extras (y, mirror, side, s, roll...), ropa = cambios de vestuario */
export const carta = (quien, x, z, g = {}, opts = {}, o = {}, ropa = null) => { const [outfit, seed, esc] = QUIEN[quien]; return { x, y: 0, z, s: esc, outfit: ropa ? { ...outfit, ...ropa } : outfit, seed, bob: g.bob ?? 0, sq: g.sq ?? 0, roll: g.roll ?? 0, sx: g.sx ?? 1, ...o, opts: { mode: "stand", blink: g.blink, tilt: g.tilt ?? 0, headTilt: g.headTilt ?? 0, look: g.look ?? 0, nod: g.nod ?? 0, ...(quien === "mama" ? { ojeras: 1 } : null), ...opts } }; };
/** cara con cambios suaves: caras = [[cuadro, "expr"], ...] -> opts */
export const cr = (f, seed, caras) => { const c = E.cara(f, caras); return { expr: c.expr, blink: c.blink ?? E.blinkAt(f, seed), ceja: c.ceja }; };
export const vivo = (f, quien, k = 0.5) => E.vivo(f, QUIEN[quien][1], k);
/* la mamá lleva tres noches sin dormir: opts.ojeras = 1 en todas sus cartas (carta() lo pone solo) */
export const { VECINOS, vecino } = B; // vecino(i 0..11, x, z, g, opts, o) = 12 vecinos para llenar el pasaje

// ---------------------------------------------------------------- luces
/** dormitorio, madrugada: azul con la vela o la lámpara */
export const LUZ_PIEZA = { ...E.LIGHTS.noche, sun: "#a8c0ff", sunI: 1.1, sunAz: 30, sunEl: 50, hemiSky: "#8aa0e0", hemiGround: "#4a3c50", hemiI: 1.15, relleno: 0.75, card: "#e4e6fa", sat: 1.12, bloom: 0.5, fog: [200, 2500] };
/** living, mañana de verano que entra por la ventana */
export const LUZ_CASA = { ...E.LIGHTS.mediodia, sun: "#ffe6bc", sunAz: 28, sunEl: 50, sunI: 1.9, hemiI: 1.45, hemiSky: "#fff0dc", hemiGround: "#9a7450", relleno: 0.55, sat: 1.15, fog: [200, 2500] };
/** pasaje, ocho de la mañana con sol */
export const LUZ_PASAJE = { ...E.LIGHTS.mediodia, sunAz: 30, sunEl: 44, sun: "#ffeccb", sunI: 2.8, hemiI: 1.35, relleno: 0.5, sat: 1.18 };

// ---------------------------------------------------------------- dormitorio (planos 0, 1 y, si sirve, el final)
/* Pieza en x 60 (todo se da en coordenadas del mundo): muro del fondo en z = -1.7, de x 57.2 a 62.8, alto 2.8. Cama centrada en (60, 0, 0), larga en x (2.1) y ancha en z (1.0): cabecera en x = 58.95, almohada en x 59.3, colchón arriba en y = R.cama = 0.56.
   Nico acostado: acostado(f, ...) lo tiende con la cabeza en la almohada, tapado por el plumón (malla R.plumon). Entre la cama y el muro hay 1.1 m: ahí se para la mamá (z -0.8) y se agacha sobre él. Velador con lámpara en (58.6, 0, -0.95), y 0.55. Ventana en x = 61.3 (y 1.0 a 2.1). */
let pie = null; export const PX = 60;
export function pieza() { if (pie) return pie; const R = { cama: 0.56 }; pie = R;
  R.g = escena(() => {
    S.tablas(PX, 0.6, 5.8, 4.8, { y: 0, pilotes: false, seed: 5, color: "#9a6a40" });
    const mu = E.ctex("muroPieza", 512, 512, (g, a, b) => { g.fillStyle = "#6fa3c4"; g.fillRect(0, 0, a, b); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "rgba(255,255,255,0.07)" : "rgba(20,50,90,0.06)"; g.fillRect(i * 64, 0, 32, b); } const q = E.rng(4); for (let i = 0; i < 300; i++) { g.fillStyle = "rgba(255,255,255,0.03)"; g.beginPath(); g.ellipse(q() * a, q() * b, 8 + 40 * q(), 5 + 16 * q(), q() * 3, 0, 7); g.fill(); } }), mm = new THREE.MeshStandardMaterial({ map: mu, roughness: 0.94 }), bl = M.madera("#f0e6d2", { barniz: 0.4 });
    malla(caja(PX - 0.85, 1.4, -1.78, 4.2, 2.8, 0.16), mm); malla(caja(PX + 2.4, 1.4, -1.78, 1.0, 2.8, 0.16), mm); malla(caja(PX + 1.3 + 0.27, 0.5, -1.78, 0.75, 1.0, 0.16), mm); malla(caja(PX + 1.57, 2.45, -1.78, 0.75, 0.7, 0.16), mm); malla(caja(PX - 2.85, 1.4, 0, 0.16, 2.8, 3.6), mm); malla(M.rc(5.6, 0.14, 0.04, 0.01).translate(PX, 0.07, -1.68), bl);
    // ventana con madrugada afuera
    const nt = E.ctex("madrugada", 256, 256, (g, a, b) => { const q = g.createLinearGradient(0, 0, 0, b); q.addColorStop(0, "#1a2a60"); q.addColorStop(0.7, "#5a6fb0"); q.addColorStop(1, "#e8a890"); g.fillStyle = q; g.fillRect(0, 0, a, b); g.fillStyle = "#fff"; for (let i = 0; i < 30; i++) g.fillRect((i * 83) % a, (i * 37) % 120, 2, 2); g.fillStyle = "#1c2648"; g.beginPath(); g.moveTo(0, b); g.lineTo(0, 190); g.lineTo(60, 150); g.lineTo(110, 195); g.lineTo(170, 140); g.lineTo(256, 200); g.lineTo(256, b); g.fill(); });
    const vt = malla(new THREE.PlaneGeometry(0.9, 1.3).translate(PX + 1.57, 1.55, -1.9), new THREE.MeshBasicMaterial({ map: nt }), E.root, false); vt.receiveShadow = false; for (const [x, y, a, b] of [[1.57, 1.0, 0.86, 0.07], [1.57, 2.1, 0.86, 0.07], [1.18, 1.55, 0.07, 1.15], [1.96, 1.55, 0.07, 1.15], [1.57, 1.55, 0.04, 1.1]]) malla(M.rc(a, b, 0.12, 0.012).translate(PX + x, y, -1.7), bl);
    // cama de madera
    const md = M.madera("#8a5a34", { barniz: 0.5 }); malla(M.rc(0.07, 1.15, 1.12, 0.02).translate(PX - 1.1, 0.575, 0), md); malla(M.rc(0.07, 0.72, 1.12, 0.02).translate(PX + 1.1, 0.36, 0), md); for (const z of [-0.52, 0.52]) malla(M.rc(2.2, 0.2, 0.05, 0.015).translate(PX, 0.3, z), md); malla(M.rc(2.1, 0.22, 1.02, 0.07, 5).translate(PX, 0.45, 0), M.tela("#f4f0e8"));
    const al = new THREE.SphereGeometry(1, 40, 28); { const p = al.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = 1 / Math.max(0.2, (Math.abs(x) ** 4 + Math.abs(z) ** 4) ** 0.25 || 1) * Math.hypot(x, z); p.setXYZ(i, x * 0.23 * q, y * 0.085, z * 0.36 * q); } al.computeVertexNormals(); } R.almohada = malla(al, M.tela("#ffffff")); R.almohada.position.set(PX - 0.74, 0.62, 0);
    // plumón: bulto con pliegues que cae por el frente. R.respira(k) lo levanta
    const pg = new THREE.PlaneGeometry(1.62, 1.75, 90, 90).rotateX(-Math.PI / 2), p = pg.attributes.position, p0 = p.array.slice(), pt = E.ctex("plumon", 512, 512, (g, a) => { g.fillStyle = "#d8463c"; g.fillRect(0, 0, a, a); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? "#e8b13a" : "#2f6fa8"; if ((i * 3 + j) % 4) continue; g.fillRect(i * 64 + 4, j * 64 + 4, 56, 56); } g.strokeStyle = "rgba(255,255,255,0.35)"; g.setLineDash([8, 6]); for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, a); g.moveTo(0, i * 64); g.lineTo(a, i * 64); g.stroke(); } });
    const pm = new THREE.MeshStandardMaterial({ map: pt, roughness: 0.95, side: THREE.DoubleSide }); R.plumon = malla(pg, pm); R.plumon.position.set(PX + 0.42, 0, 0);
    R.respira = (k = 0) => { for (let i = 0; i < p.count; i++) { const x = p0[i * 3], z = p0[i * 3 + 2], az = Math.abs(z), cae = Math.max(0, az - 0.5), bulto = 0.42 * Math.exp(-(((z - 0.27) / 0.24) ** 2)) * E.smooth(E.clamp01((x + 0.85) / 0.12)) * (1 - 0.35 * E.clamp01((x + 0.1) / 0.9)) * (1 + 0.16 * k), ar = 0.012 * Math.sin(x * 13 + z * 5) + 0.01 * Math.sin(z * 17 - x * 6); p.setXYZ(i, x + 0.01 * Math.sin(z * 9), 0.6 + bulto + ar * (1 + cae) - 1.0 * cae, Math.sign(z) * (Math.min(az, 0.5) + 0.12 * Math.min(1, cae * 4) + 0.05 * cae * Math.sin(x * 14))); } p.needsUpdate = true; pg.computeVertexNormals(); }; R.respira(0);
    // velador, lámpara, facsímiles, escritorio con libros, afiche, mochila
    O.cajon({ x: PX - 1.5, z: -0.95, s: 1 }); R.lampara = O.lampara({ x: PX - 1.5, y: 0.36, z: -0.95, s: 0.8 }); [["MATEMÁTICA", "#2f6fb0"], ["LECTORA", "#c8392e"], ["CIENCIAS", "#2f9a56"], ["HISTORIA", "#e0a030"]].forEach(([titulo, color], i) => O.libro({ titulo, color, x: PX + 0.75, y: 0.0 + i * 0.035, z: 0.95, yaw: 0.3 + i * 0.4, s: 1.1 }));
    const L = lienzo(512, 700); L.pinta("a", (g, a, b) => { g.fillStyle = "#fff6dc"; g.fillRect(0, 0, a, b); g.fillStyle = "#c8322c"; g.font = "900 120px " + M.FUENTE; g.textAlign = "center"; g.fillText("PAES", a / 2, 150); g.fillStyle = "#24304a"; g.font = "900 62px " + M.FUENTE; g.fillText("TÚ PUEDES", a / 2, 240); g.fillStyle = "#ffd23a"; g.beginPath(); for (let k = 0; k < 10; k++) { const t = (k * Math.PI) / 5 - Math.PI / 2, r = k % 2 ? 70 : 165; g.lineTo(a / 2 + r * Math.cos(t), 450 + r * Math.sin(t)); } g.fill(); g.fillStyle = "#24304a"; g.beginPath(); g.arc(a / 2 - 38, 435, 12, 0, 7); g.arc(a / 2 + 38, 435, 12, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = "#24304a"; g.beginPath(); g.arc(a / 2, 460, 44, 0.3, 2.84); g.stroke(); });
    const af = malla(new THREE.PlaneGeometry(0.62, 0.85), new THREE.MeshStandardMaterial({ map: L.t, roughness: 0.8 })); af.position.set(PX + 0.62, 1.75, -1.69); af.rotation.z = -0.03; O.reloj({ x: PX - 2.0, y: 2.05, z: -1.69, r: 0.2 }).hora(4, 37, 10);
    R.vela = E.luz(PX - 0.2, 1.5, 0.5, "#ffc27a", 3.2, 5, { flicker: true, siempre: true });
  });
  R.mostrar = (v) => { R.g.visible = v; }; return R; }
/** Nico acostado boca arriba en la cama, mirando a la cámara (la cámara va por +z). Es una carta girada 90°: g y opts como en carta() */
export const acostado = (g = {}, opts = {}, o = {}) => carta("nico", PX + 0.72, 0.12, { ...g, roll: 0 }, opts, { y: 0.8, roll: Math.PI / 2, blob: false, ...o });

// ---------------------------------------------------------------- living de día (planos 3 a 10 y 13 a 18)
/* Es el living de `navidadtio` sin Navidad y de mañana. Pieza de x -4.6 a 4.6 y z -3.2 a 4 (la cámara va por +z mirando a -z), alto 3.1. Mesa grande con mantel: centro (-0.35, 0, 0.2), 2.5 x 1.05, alto 0.765 (L.mesaY), VACÍA: ahí va el altar de velas de la abuela.
   La gente se para DETRÁS de la mesa (z -0.65), en las puntas (x -2.0 / 1.35) o adelante (z 1.2). Reloj de pared en (-0.35, 2.35, -3.12), radio 0.3: anim({ hora: [h, m, s] }). Puerta de calle verde en x = -3.1, pared del fondo (abre hacia adentro: anim({ puerta: 0..1 })). Ventana en x = 1.35.
   SOFÁ rojo de 3 plazas en V.sofa = (2.55, 0, -2.2), mira a +z, asientos en x 1.93 / 2.55 / 3.17: se sientan con sentado(quien, plaza 0..2, g, opts). Mesa de centro en (2.55, 0, -0.95), alto V.cy = 0.42, con el notebook V.note (V.note.pantalla(clave, dibujo(g, w, h)); su pantalla mira a -z, hacia el sofá, para verla la cámara va detrás del sofá o se gira V.note.rotation.y). Quiltro V.perro en (0.9, 0, 1.1), mira a +x con yaw 0. */
export const L = N.L; let viv = null;
export function living() { if (viv) return viv; const V = N.living(); viv = V; const [mx, , mz] = L.mesa;
  for (const o of V.g.children) { const p = o.position; if (Math.abs(p.x - mx) < 1.35 && Math.abs(p.z - mz) < 0.62 && p.y > 0.7 && p.y < 0.8) o.visible = false; } // despeja la mesa
  V.arbol.visible = V.regalos.visible = V.pavo.visible = false; V.luces.forEach((b) => { b.visible = false; });
  for (const o of V.g.children) if (o.isPointLight || o.isLight) o.visible = o.visible; // las luces quedan
  { const dia = E.ctex("barrioDia", 1024, 512, (g, a, b) => { const q = g.createLinearGradient(0, 0, 0, b); q.addColorStop(0, "#5aa6e4"); q.addColorStop(1, "#dcecf4"); g.fillStyle = q; g.fillRect(0, 0, a, b); g.fillStyle = "#b8c4d4"; g.beginPath(); g.moveTo(0, 360); for (let i = 0; i <= 12; i++) g.lineTo(i * 86, 250 + 60 * Math.sin(i * 2.1)); g.lineTo(a, b); g.lineTo(0, b); g.fill(); for (let i = 0; i < 9; i++) { const x = i * 118 - 20, h = 110 + 14 * (i % 4); g.fillStyle = ["#e9c46a", "#a8d0c8", "#f4a6a0"][i % 3]; g.fillRect(x, b - h, 104, h); g.beginPath(); g.moveTo(x - 10, b - h); g.lineTo(x + 52, b - h - 46); g.lineTo(x + 114, b - h); g.fillStyle = "#a8503a"; g.fill(); g.fillStyle = "#4a6a8a"; g.fillRect(x + 18, b - h + 30, 24, 28); g.fillRect(x + 62, b - h + 30, 24, 28); } }); V.afuera.material = new THREE.MeshBasicMaterial({ map: dia }); }
  const antes = new Set(E.root.children);
  V.sofa = O.sillon({ x: 2.55, z: -2.2, plazas: 3, material: "tela", color: "#b8423a" }); O.mesa({ x: 2.55, z: -0.95, w: 1.15, d: 0.55, h: 0.42, patas: "recta" }); V.cy = 0.42; V.note = O.notebook({ x: 2.55, y: 0.42, z: -0.98, yaw: Math.PI, s: 1.35 });
  V.perro = AN.animal("perro", 0.9, 1.1, { yaw: 0, color: 0, seed: 3, s: 0.95, orejas: "caidas", collar: "#d8262e", lengua: true }); S.util; [...E.root.children].filter((o) => !antes.has(o)).forEach((o) => V.g.add(o));
  const anim0 = V.anim; /** en cada cuadro de un plano del living. hora: [h, m, s], puerta 0..1, perro: { x, y, z, yaw, modo, giro } o false para esconderlo */
  V.anim = (f, o = {}) => { anim0(f, { hora: [7, 40, f / 30], ...o, regalos: false }); V.arbol.visible = false; const d = o.perro ?? {}; V.perro.visible = o.perro !== false; V.perro.position.set(d.x ?? 0.9, d.y ?? 0.0, d.z ?? 1.1); V.perro.rotation.y = d.yaw ?? 0; V.perro.userData.anim(f, { modo: d.modo ?? "quieto", giro: d.giro, baja: d.baja, vel: d.vel }); };
  return V; }
/** sienta a alguien en el sofá: plaza 0 (izquierda), 1 (centro, siempre Nico) o 2. Usa las piernas dobladas de "sit" */
export const sentado = (quien, plaza, g = {}, opts = {}, o = {}, ropa = null) => carta(quien, 2.55 + (plaza - 1) * 0.62, -1.93, g, { mode: "sit", ...opts }, { y: 0.47, ...o }, ropa);

// ---------------------------------------------------------------- el pasaje (planos 2 y 19 a 25): la calle de `cabalas`, de día
/* Calle a lo largo de x (centro z = 0, asfalto de z -4 a 4; veredas hasta z ±6.4, alto 0.16). NUESTRA CASA mira a +z: fachada en z = -8.6, x -4.2 a 4.2. Puerta verde en x = -1.35 con rellano (y 0.16, hasta z -7.4): anim({ puerta: 0..1 }). Ventana en x = 1.3. Senda de baldosas de la puerta a la vereda.
   LIENZO entre dos palos en R.lienzo: 3.5 x 1.35 m, centro (0, 3.0, -6.5), mira a +z, dice FELICIDADES / DOCTOR. R.lienzo.pon(f, k, o): k 0 enrollado arriba, 1 desplegado; o.cae 0..1 = se suelta la punta derecha y queda colgando. */
let pas = null;
export function pasaje() { if (pas) return pas; const R = B.calle(); pas = R; R.luces.forEach((b) => { b.visible = false; });
  const antes = new Set(E.root.children), G = new THREE.Group(); E.root.add(G); const T = lienzo(1400, 540); T.pinta("l", (g, a, b) => { g.fillStyle = "#fffaf0"; g.fillRect(0, 0, a, b); const q = E.rng(6); for (let i = 0; i < 500; i++) { g.fillStyle = "rgba(120,100,70,0.03)"; g.fillRect(q() * a, q() * b, 40 * q(), 2); } g.textAlign = "center"; g.textBaseline = "middle"; g.font = "900 205px " + M.FUENTE; g.fillStyle = "#c8262c"; let px = 205; while (g.measureText("FELICIDADES").width > a - 110) g.font = `900 ${(px -= 4)}px ` + M.FUENTE; g.fillText("FELICIDADES", a / 2, 160); g.font = "900 250px " + M.FUENTE; px = 250; while (g.measureText("DOCTOR").width > a - 330) g.font = `900 ${(px -= 4)}px ` + M.FUENTE; g.fillStyle = "#1f4fa0"; g.fillText("DOCTOR", a / 2, 385); for (const x of [90, a - 90]) { g.strokeStyle = "#1f9a6a"; g.lineWidth = 16; g.lineCap = "round"; g.beginPath(); g.moveTo(x, 300); g.quadraticCurveTo(x - 50, 350, x, 390); g.quadraticCurveTo(x + 40, 430, x, 470); g.stroke(); g.beginPath(); g.arc(x, 300, 12, 0, 7); g.stroke(); } });
  const W = 3.5, H = 1.35, pg = new THREE.PlaneGeometry(W, H, 60, 24), p = pg.attributes.position, p0 = p.array.slice(), te = malla(pg, new THREE.MeshStandardMaterial({ map: T.t, roughness: 0.92, side: THREE.DoubleSide, emissive: "#ffffff", emissiveMap: T.t, emissiveIntensity: 0.12 }), G); te.position.set(0, 3.0, -6.5); for (const x of [-1, 1]) malla(new THREE.CylinderGeometry(0.035, 0.045, 3.9, 14).translate(x * (W / 2 + 0.04), 1.95, -6.52), M.madera("#a87a48"), G); [...E.root.children].filter((o) => !antes.has(o)).forEach((o) => R.g.add(o));
  R.lienzo = G; G.pon = (f, k = 1, o = {}) => { const c = E.clamp01(o.cae ?? 0); for (let i = 0; i < p.count; i++) { const x = p0[i * 3], y = p0[i * 3 + 1], u = (x + W / 2) / W, v = (H / 2 - y) / H; let yy = H / 2 - v * H * k, zz = 0.05 * Math.sin(f / 9 + u * 7 + v * 2) * (0.3 + v) * k + (1 - k) * 0.06 * Math.sin(v * 40), xx = x; if (c) { const an = -c * 1.25 * u ** 0.7, r = u * W * (1 - 0.1 * c); xx = -W / 2 + r * Math.cos(an) + v * H * k * Math.sin(an); yy = H / 2 + r * Math.sin(an) - v * H * k * Math.cos(an); zz += 0.12 * c * Math.sin(u * 14 + v * 5); } p.setXYZ(i, xx, yy, zz); } p.needsUpdate = true; pg.computeVertexNormals(); }; G.pon(0, 1);
  return R; }
