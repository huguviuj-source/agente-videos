// BASE (la escribe el director y nadie más la toca): elenco, cortes, tiempos por palabra, el perro y el gato, y los dos escenarios que se reutilizan (living de Año Nuevo y calle de noche).
// "Lo que tu perro cree que pasa en Año Nuevo". La historia es inventada. El consejo (no retarlo por tener miedo, acompañarlo) está verificado: fuentes en cortos/TEMAS.md.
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
export const { mano, boca, cabeza, enPant, son } = D; // mano(carta, cam, lado -1|1, "copa"|"celebra"|"arriba"|"explica"|"puno") -> Vector3; boca(carta, cam); cabeza(carta, cam); enPant(cam, sx, sy, dep) -> punto del mundo que cae en ese lugar de la pantalla; son(t) = resorte que se calma
export const { fuegos, destello, LUZ_CALLE, LUZ_LIVING, VECINOS, vecino, lluviaBilletes, copaUvas } = B; // fuegos(f, { centro: [x,y,z], ancho, alto, cada, w }) -> lista para fx
export const { words: WORDS } = await (await fetch("/perronuevo/words.json")).json();
const llana = (t) => t.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
/** cuadro en que parte la palabra (n = 0 la primera vez que se dice, 1 la segunda...). Sin tildes ni signos */
export const w = (txt, n = 0) => { const q = WORDS.filter((p) => llana(p.w) === llana(txt))[n]; if (!q) throw new Error("palabra no encontrada: " + txt + " " + n); return Math.round(q.t * 30); };
export const TOTAL = 1026;
export const s = (q) => Math.max(0, q / 30);
// cuadro en que parte cada plano (25 planos: 0 a 24)
export const C = [0, 35, 71, 119, 162, 214, 273, 325, 367, 391, 432, 465, 494, 533, 577, 610, 674, 704, 735, 774, 805, 855, 898, 926, 971, TOTAL];
export const planoDe = (f) => { let i = 0; while (i < C.length - 2 && Math.round(f) >= C[i + 1]) i++; return i; };

// ---------------------------------------------------------------- elenco (el dueño del perro es Don Pancho)
export const { NICO } = B; const { ABUELA, MAMA, PAPA, NINA } = N;
export const PANCHO = E.DON_PANCHO;
export const QUIEN = { nico: [NICO, 37, 0.86], abuela: [ABUELA, 9, 0.74], mama: [MAMA, 14, 0.82], papa: [PAPA, 26, 0.86], nina: [NINA, 19, 0.74], pancho: [PANCHO, 4, 0.85] };
/** carta de un personaje. g = gestos (E.vivo / E.gesto / E.mezclaGestos), opts = cara y brazos, o = extras (y, mirror, side, s, roll...), ropa = cambios de vestuario (a Pancho nunca) */
export const carta = (quien, x, z, g = {}, opts = {}, o = {}, ropa = null) => { const [outfit, seed, esc] = QUIEN[quien]; return { x, y: 0, z, s: esc, outfit: ropa ? { ...outfit, ...ropa } : outfit, seed, bob: g.bob ?? 0, sq: g.sq ?? 0, roll: g.roll ?? 0, sx: g.sx ?? 1, ...o, opts: { mode: "stand", blink: g.blink, tilt: g.tilt ?? 0, headTilt: g.headTilt ?? 0, look: g.look ?? 0, nod: g.nod ?? 0, ...opts } }; };
/** cara con cambios suaves: caras = [[cuadro, "expr"], ...] -> opts */
export const cr = (f, seed, caras) => { const c = E.cara(f, caras); return { expr: c.expr, blink: c.blink ?? E.blinkAt(f, seed), ceja: c.ceja }; };
export const vivo = (f, quien, k = 0.5) => E.vivo(f, QUIEN[quien][1], k);

// ---------------------------------------------------------------- el perro y el gato (uno solo de cada uno, los comparten todas las partes)
/* PERRO, el protagonista: quiltro café con cara blanca, orejas caídas negras, collar rojo. Con s 1 mide ~0.75 m a la cabeza y ~0.9 m de largo; mira hacia +x con yaw 0 (yaw = -Math.PI / 2 mira a +z, hacia la cámara; yaw positivo gira hacia -z).
   perro(f, x, z, yaw, act, y) lo ubica, lo anima y devuelve el Vector3 del centro de su cara. act:
     modo: "quieto" | "camina" | "trota" | "galopa" (avanza v = PERRO.userData.vel(modo) m por cuadro para que no patine)
     ladra 0..1 abre el hocico · orejas -1 gachas .. 1 paradas (0.5 a 1 = volando) · cola -1 entre las patas .. 1 feliz · ojos escala (1.3 = susto) · mirada [lado, alto] -1..1 pupilas · ceja -1 pena .. 1 enojo · cierra 0..1 párpados
     sube rad levanta la cabeza · ladea rad la inclina de lado (0.35 = "¿qué?") · giro rad la gira · baja 0..1 cabeza al suelo · sentado 0..1 · echado 0..1 · pata 0..1 levanta la mano derecha (pataY la sube más) · tiembla 0..1
   gato(...) igual, más chico (~0.42 m a la cabeza), naranjo atigrado de ojos verdes. Los dos se esconden solos en cada cuadro si no los llamas. */
export let PERRO, GATO; const V = new THREE.Vector3();
export function animales() { if (PERRO) return; PERRO = AN.animal("perro", 0, 0, { color: 0, seed: 3, orejas: "caidas", collar: "#d8262e", expresivo: true, ojos: 1.45 }); GATO = AN.animal("gato", 0, 0, { color: 0, seed: 5, expresivo: true, ojos: 1.35, iris: "#8fc43a" }); }
const pone = (A, f, x, z, yaw, act, y, esc) => { A.visible = true; A.position.set(x, y, z); A.rotation.set(0, yaw, 0); A.scale.setScalar(esc); A.userData.anim(f, act); A.updateMatrixWorld(true); const h = A.userData.huesos; return new THREE.Vector3(h.hl * 0.45, 0, 0).applyMatrix4(h.cabeza.matrixWorld); };
export const perro = (f, x, z, yaw = 0, act = {}, y = 0, esc = 1) => pone(PERRO, f, x, z, yaw, act, y, esc);
export const gato = (f, x, z, yaw = 0, act = {}, y = 0, esc = 1) => pone(GATO, f, x, z, yaw, act, y, esc);
/** Vector3 de la mano derecha ("manoDer") o izquierda del animal, después de llamar perro()/gato() */
export const manoDe = (A, cual = "manoDer") => A.userData.huesos[cual].getWorldPosition(new THREE.Vector3());

// ---------------------------------------------------------------- escenarios que ya existen (lee sus medidas en el comentario de cada uno)
/** living() = el de `cabalas`, puesto para Año Nuevo (medidas en /cabalas/base.js y /navidadtio/base.js): pieza de x -4.6 a 4.6 y z -3.2 a 4, cámara por +z mirando a -z. Mesa en (-0.35, 0, 0.2) de 2.5 x 1.05, alto 0.765; ventana en x 1.35 (z -3.2, y 1.0 a 2.3); puerta verde x -3.1; sillón en (3.75, 0, 1.0); reloj en (-0.35, 2.35, -3.12).
 *  En cada cuadro: living().anim(f, { hora: [h, m, s], puerta: 0..1 }). living().afuera = el cielo detrás de la ventana */
export const living = B.living;
/** calle() = la de `cabalas`, de noche. Nuestra casa mira a +z: fachada z -8.6, x -4.2 a 4.2; puerta verde x -1.35 (rellano y 0.16 hasta z -7.4); ventana grande x 1.3 (y 0.95 a 2.35); antejardín con pasto z -8.5 a -6.5; vereda z -6.4 a -4 (y 0.16); asfalto z -4 a 4. En cada cuadro: calle().anim(f, { puerta: 0..1 }) */
export const calle = B.calle;
/** en qué escenario pasa cada plano */
export const LUGAR = (k) => (k <= 2 || (k >= 7 && k <= 11) || (k >= 21 && k <= 22) || k === 24 ? "living" : k >= 12 && k <= 14 ? "cama" : "calle");
