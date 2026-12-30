// BASE (la escribe el director y nadie más la toca): elenco, cortes, tiempos por palabra, el completo, la balanza, el carrito y la plaza.
// "¿Cuántos completos cuesta Alexis Sánchez?". Cuentas y fuentes en cortos/TEMAS.md. Camisetas lisas, sin escudos ni marcas; Alexis nunca habla.
import * as E from "/motor/web/engine.js";
import * as S from "/motor/web/suelos.js";
import * as K from "/motor/web/kit3d.js";
import * as O from "/motor/web/objetos.js";
import * as M from "/motor/web/materiales.js";
import * as A from "/motor/web/actualidad.js";
import * as PT from "/motor/web/particulas.js";
import * as N from "/navidadtio/base.js";
import * as AB from "/abuelaaura/base.js";
export { E, S, K, O, M, A, PT };
export const { THREE } = E;
export const { malla, caja, lienzo, escena } = N; // malla(geo, mat, padre), caja(x,y,z,ancho,alto,fondo), lienzo(an, al).pinta(clave, (g,a,b)=>..).t, escena(fn) -> grupo
export const { numero } = AB; // numero("890.000", "#ffd23a", { padre }).pon(f, f0, { x, y, z, s, yaw }) / .fuera()
export const { words: WORDS } = await (await fetch("/alexiscompletos/words.json")).json();
const llana = (t) => t.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
/** cuadro en que parte la palabra (n = 0 la primera vez que se dice, 1 la segunda...) */
export const w = (txt, n = 0) => { const q = WORDS.filter((p) => llana(p.w) === llana(txt))[n]; if (!q) throw new Error("palabra no encontrada: " + txt + " " + n); return Math.round(q.t * 30); };
const fin = WORDS[WORDS.length - 1];
export const TOTAL = Math.round((fin.t + fin.d) * 30) + 18;
export const s = (q) => Math.max(0, q / 30);
// cuadro en que parte cada plano (20 planos: 0 a 19)
export const C = [0, w("La", 0) - 3, w("Pero", 0) - 3, w("más") - 3, w("Don", 0) - 5, w("A", 0) - 3, w("son") - 3, w("Hasta") - 2, w("Con") - 6, w("cada") - 3, w("Y", 1) - 3, w("llegan") - 2, w("y", 2) - 3,
  w("En", 2) - 4, w("y", 3) - 2, w("Pero", 1) - 3, w("El", 3) - 3, w("Ochocientos") - 4, w("Bueno") - 6, w("menos", 1) - 3, TOTAL];
export const planoDe = (f) => { let i = 0; while (i < C.length - 2 && Math.round(f) >= C[i + 1]) i++; return i; };

// ---------------------------------------------------------------- elenco (fotos de prensa miradas el 25-12: pelo negro corto arriba y parado, costados rapados, barba de días, muñequera blanca)
const ALEXIS = { sleeves: true, cuello: "redondo", hat: "hair", hair: "#17110d", hairStyle: "puntas", beard: "#4a3426", beardStyle: "candado", moustache: null, skin: "#dba67c", tejido: "punto", numero: 10 };
export const ALEXIS_ROJO = { ...ALEXIS, jacket: "#d3232b", numeroCol: "#ffffff", short: "#1f49a8", shortCol: "#ffffff", medias: "#f4f2ec", shoes: "#e9e6dc" };
export const ALEXIS_MTL = { ...ALEXIS, jacket: "#1b1d2a", numeroCol: "#5a9be0", franja: "#2f62b8", short: "#1b1d2a", shortCol: "#5a9be0", medias: "#1b1d2a", shoes: "#e9e6dc" };
export const ALEXIS_PIJAMA = { ...ALEXIS, numero: null, jacket: "#7fb4e0", pattern: "rayas", patCol: "#f4f2ec", cuello: "camisa", shoes: "#7fb4e0" };
const AZUL = "#1c3f9e";
export const HINCHA1 = { jacket: AZUL, sleeves: true, cuello: "redondo", numeroCol: "#ffffff", franja: "#f4f2ec", short: "#23305e", shoes: "#f4f2ec", hat: "hair", hair: "#3a2416", hairStyle: "rulos", skin: "#e2ab82", tejido: "punto" };
export const HINCHA2 = { jacket: AZUL, sleeves: true, cuello: "redondo", hat: "gorro", cap: AZUL, trim: "#f4f2ec", short: "#2a3a5a", shoes: "#c8322e", skin: "#edc6a2", glasses: "#2a2a30", tejido: "punto" };
export const HINCHA3 = { jacket: AZUL, sleeves: true, cuello: "polo", hat: "hair", hair: "#241a14", hairStyle: "chasquilla", pelo: "largo", short: "#23305e", shoes: "#f4f2ec", skin: "#d59c72", tejido: "punto" };
export const PANCHO = E.DON_PANCHO;
/** semilla y escala fijas de cada uno: así la cara no cambia entre planos */
export const QUIEN = { alexis: [ALEXIS_ROJO, 10, 0.86], alexisMtl: [ALEXIS_MTL, 10, 0.86], alexisPijama: [ALEXIS_PIJAMA, 10, 0.86], h1: [HINCHA1, 23, 0.86], h2: [HINCHA2, 31, 0.84], h3: [HINCHA3, 45, 0.8], pancho: [PANCHO, 4, 0.85] };
/** carta de un personaje. g = gestos (E.vivo / E.gesto / E.mezclaGestos), opts = cara y brazos, o = extras (y, mirror, side, s...), ropa = cambios de vestuario */
export const carta = (quien, x, z, g = {}, opts = {}, o = {}, ropa = null) => { const [outfit, seed, esc] = QUIEN[quien]; return { x, y: 0, z, s: esc, outfit: ropa ? { ...outfit, ...ropa } : outfit, seed, bob: g.bob ?? 0, sq: g.sq ?? 0, roll: g.roll ?? 0, sx: g.sx ?? 1, ...o, opts: { mode: "stand", blink: g.blink, tilt: g.tilt ?? 0, headTilt: g.headTilt ?? 0, look: g.look ?? 0, nod: g.nod ?? 0, ...opts } }; };
/** cara con cambios suaves: caras = [[cuadro, "expr"], ...] -> opts */
export const cr = (f, seed, caras) => { const c = E.cara(f, caras); return { expr: c.expr, blink: c.blink ?? E.blinkAt(f, seed), ceja: c.ceja }; };
export const vivo = (f, quien, k = 0.5) => E.vivo(f, QUIEN[quien][1], k);

// ---------------------------------------------------------------- luces
/** tarde de verano en la plaza */
export const LUZ_PLAZA = { ...E.LIGHTS.mediodia, sunAz: 34, sunEl: 44, sunI: 2.9, sat: 1.14, relleno: 0.5 };

// ---------------------------------------------------------------- el completo (italiano). Largo 0.19 m a lo largo de x, alto 0.075, origen en la base
const esf = (a, b, c, u, v) => { const g = new THREE.SphereGeometry(1, u, v); g.scale(a, b, c); return g; };
const capsula = (r, l, u, v) => new THREE.CapsuleGeometry(r, l, u, v).rotateZ(Math.PI / 2);
function panGeo(det = 1) { // pan alargado con la ranura abierta arriba
  const g = capsula(0.031, 0.118, 10 * det, 28 * det), p = g.attributes.position; if (det > 1) { /* más anillos a lo largo no hacen falta: el pan es liso */ }
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); z *= 1.18; const ran = Math.exp(-((z / 0.013) ** 2)) * E.clamp01((y - 0.004) / 0.02) * E.clamp01((0.098 - Math.abs(x)) / 0.03); y = y * (y > 0 ? 0.95 : 0.8) - 0.03 * ran; z += Math.sign(z || 1) * 0.004 * E.clamp01(y / 0.02); p.setXYZ(i, x, y + 0.025, z); }
  g.computeVertexNormals(); return g; }
function zigzag(n, k) { const pts = []; for (let i = 0; i <= n; i++) { const u = i / n; pts.push([-0.075 + 0.15 * u, 0.071 + 0.002 * Math.sin(i * 1.7), 0.015 * (i % 2 ? 1 : -1) * (i === 0 || i === n ? 0.3 : 1)]); } return M.tubo(pts, 0.0042, n * k, k > 4 ? 10 : 5); }
/** completo de cerca. o: { x, y, z, yaw, s, padre, papel: true (servilleta debajo), mordido: 0..1 (fijo: mordisco en la punta +x) } */
export function completo(o = {}) {
  const G = new THREE.Group(), r = E.rng(o.semilla ?? 3), corte = o.mordido ? 0.095 - 0.075 * o.mordido : 9, ok = (x) => x < corte;
  const miga = M.costra("#e2a860"), recorta = (g) => { if (!o.mordido) return g; const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), y = p.getY(i), lim = corte + 0.007 * Math.abs(Math.sin(z * 190)) + 0.005 * Math.sin(y * 210); if (p.getX(i) > lim) p.setX(i, lim); } g.computeVertexNormals(); return g; };
  malla(recorta(M.proj(panGeo(3).toNonIndexed(), { tile: 0.16 })), miga, G);
  malla(recorta(capsula(0.0135, 0.166, 12, 32).translate(0, 0.045, 0)), M.fis({ color: "#b4432c", roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.25 }), G);
  const to = M.fis({ color: "#d8301f", roughness: 0.22, clearcoat: 0.9 }); for (let i = 0; i < 70; i++) { const x = -0.08 + 0.16 * r(), z = (r() - 0.5) * 0.04; if (!ok(x)) continue; const q = malla(M.rc(0.0095, 0.008, 0.0095, 0.0018, 2), to, G); q.position.set(x, 0.052 + 0.006 * r() - Math.abs(z) * 0.18, z); q.rotation.set(r() * 3, r() * 6, r() * 3); }
  const pa = esf(0.083, 0.013, 0.0185, 90, 40), pp = pa.attributes.position; for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), z = pp.getZ(i), y = pp.getY(i); pp.setY(i, y * (1 + 0.35 * M.fbm(x * 9 + 1, z * 22 + 1, 8, 3, 4)) + 0.058); pp.setZ(i, z * (1 + 0.35 * (M.fbm(x * 12 + 3, y * 9 + 2, 8, 2, 7) - 0.5))); } pa.computeVertexNormals(); malla(recorta(pa), M.fis({ color: "#8fb63e", roughness: 0.42, clearcoat: 0.35 }), G);
  malla(recorta(zigzag(17, 9)), M.fis({ color: "#fff4cf", roughness: 0.22, clearcoat: 0.9, emissive: "#fff0c0", emissiveIntensity: 0.06 }), G);
  if (o.mordido) { const mi = malla(esf(0.004, 0.024, 0.033, 24, 24), M.std({ color: "#f8e6c0", roughness: 1 }), G); mi.position.set(corte + 0.003, 0.026, 0); const vi = malla(new THREE.CylinderGeometry(0.013, 0.013, 0.006, 24).rotateZ(Math.PI / 2), M.std({ color: "#d9836a", roughness: 0.6 }), G); vi.position.set(corte + 0.006, 0.045, 0); }
  if (o.papel) { const pg = new THREE.PlaneGeometry(0.2, 0.15, 30, 24).rotateX(-Math.PI / 2), q = pg.attributes.position; for (let i = 0; i < q.count; i++) { const z = q.getZ(i), x = q.getX(i), a = Math.max(0, Math.abs(z) - 0.024); q.setXYZ(i, x, -0.001 + a * 1.05 + 0.002 * Math.sin(x * 90 + z * 50), z - Math.sign(z) * a * 0.42); } pg.computeVertexNormals(); const pm = M.papel("#fffdf6").clone(); pm.emissive = new THREE.Color("#fff6e4"); pm.emissiveIntensity = 0.22; pm.side = THREE.DoubleSide; malla(pg, pm, G); }
  return M.coloca(G, o); }
/** geometría liviana con color por vértice, para miles de completos. det 0 = lejos (~260 triángulos), 1 = medio (~900) */
const GEO = {};
export function completoGeo(det = 0) { if (GEO[det]) return GEO[det]; const q = det ? 1 : 0.5, partes = [];
  const pon = (g, c) => { g = g.index ? g.toNonIndexed() : g; const k = new THREE.Color(c), n = g.attributes.position.count, col = new Float32Array(n * 3); for (let i = 0; i < n; i++) { col[i * 3] = k.r; col[i * 3 + 1] = k.g; col[i * 3 + 2] = k.b; } const h = new THREE.BufferGeometry(); h.setAttribute("position", g.attributes.position.clone()); h.setAttribute("normal", g.attributes.normal.clone()); h.setAttribute("color", new THREE.BufferAttribute(col, 3)); partes.push(h); };
  const pg = capsula(0.031, 0.118, det ? 6 : 3, det ? 14 : 8); pg.scale(1, 0.85, 1.18).translate(0, 0.022, 0); pon(pg, "#e0a458"); pon(capsula(0.0135, 0.166, det ? 4 : 2, det ? 10 : 6).translate(0, 0.046, 0), "#b4432c"); pon(esf(0.086, 0.012, 0.024, det ? 14 : 7, det ? 6 : 4).translate(0, 0.05, 0), "#d8301f"); pon(esf(0.08, 0.014, 0.0165, det ? 14 : 7, det ? 6 : 4).translate(0, 0.057, 0), "#8fb63e");
  if (det) pon(zigzag(11, 2), "#fff4cf"); else pon(esf(0.07, 0.006, 0.006, 6, 4).translate(0, 0.071, 0), "#fff4cf");
  const T = partes.reduce((a, h) => a + h.attributes.position.count, 0), out = new THREE.BufferGeometry(); for (const [k, m] of [["position", 3], ["normal", 3], ["color", 3]]) { const arr = new Float32Array(T * m); let i = 0; for (const h of partes) { arr.set(h.attributes[k].array, i); i += h.attributes[k].array.length; } out.setAttribute(k, new THREE.BufferAttribute(arr, m)); } return (GEO[det] = out); }
/** n completos con instancias: G.pon(i, x, y, z, { yaw, pitch, roll, s }) ; G.listo(cuantos) al final de cada cuadro (o una vez si no se mueven) */
export function completos(n, o = {}) { const m = new THREE.InstancedMesh(completoGeo(o.det ?? 0), M.std({ color: "#ffffff", vertexColors: true, roughness: 0.55 }), n), q = new THREE.Object3D(); m.castShadow = o.sombra ?? true; m.receiveShadow = true; m.frustumCulled = false; q.rotation.order = "YXZ"; (o.padre ?? E.root).add(m);
  m.pon = (i, x, y, z, p = {}) => { q.position.set(x, y, z); q.rotation.set(p.pitch ?? 0, p.yaw ?? 0, p.roll ?? 0); q.scale.setScalar(p.s ?? 1); q.updateMatrix(); m.setMatrixAt(i, q.matrix); }; m.listo = (k = n) => { m.count = Math.max(0, Math.min(n, Math.round(k))); m.instanceMatrix.needsUpdate = true; }; return m; }
/** cerro de completos en cono, quieto. { x, y, z, radio, alto, n, s (escala de cada completo), det, padre }. G.listo(k) muestra solo los primeros k (se llena de abajo hacia arriba) */
export function cerro(o = {}) { const R = o.radio ?? 1, H = o.alto ?? 0.8, n = o.n ?? 600, r = E.rng(o.semilla ?? 8), sc = o.s ?? 1, ps = [];
  for (let i = 0; i < n; i++) { const u = 1 - Math.sqrt(1 - (i + 0.5) / n), y = u * H, rr = R * (1 - u) * (0.86 + 0.16 * r()), a = i * 2.39996 + r() * 0.5; ps.push([rr * Math.cos(a), y, rr * Math.sin(a), a]); }
  const G = new THREE.Group(); (o.padre ?? E.root).add(G); G.position.set(o.x ?? 0, o.y ?? 0, o.z ?? 0); const nu = malla(new THREE.ConeGeometry(R * 0.9, H * 0.93, 40).translate(0, H * 0.465, 0), M.std({ color: "#c98a45", roughness: 1 }), G); const m = completos(n, { det: o.det ?? 0, padre: G });
  ps.forEach(([x, y, z, a], i) => m.pon(i, x, y, z, { yaw: r() * 6.28, pitch: (r() - 0.5) * 0.7, roll: (r() - 0.5) * 0.7, s: sc * (0.95 + 0.12 * r()) })); m.listo(n); G.m = m; G.listo = (k) => { m.listo(k); nu.scale.setScalar(Math.max(0.001, 1)); const u = 1 - Math.sqrt(Math.max(0, 1 - k / n)); nu.visible = k > n * 0.02; nu.scale.y = Math.max(0.02, u); }; G.alto = H; return G; }

// ---------------------------------------------------------------- la balanza gigante
/* Columna de bronce de 4.3 m en el origen del grupo; brazos de 2.0 m a cada lado (x = ±2.0). Los platos (radio 1.05) cuelgan de cadenas. Mira a +z.
   b.pon(k): k = -1 (abajo el plato IZQUIERDO, el de Alexis) .. 0 nivelada .. +1 (abajo el DERECHO, el de los completos).
   b.izq / b.der = { x, y, z } en coordenadas del mundo de la superficie del plato: ahí se paran (y del personaje = b.izq.y). Con k=-1: izq.y ≈ 0.45, der.y ≈ 1.75; nivelada 1.1. b.platoD es el grupo del plato derecho (para colgarle cosas: su origen es la superficie) */
export function balanza(o = {}) {
  const G = new THREE.Group(), la = M.metal(M.LATON, { rug: 0.28 }), br = M.metal(M.BRONCE, { rug: 0.4 }), ma = M.madera("#5a3420", { barniz: 0.6 }); G.position.set(o.x ?? 0, 0, o.z ?? 0); (o.padre ?? E.root).add(G);
  malla(M.rc(1.5, 0.16, 1.1, 0.03).translate(0, 0.08, 0), ma, G); malla(M.rc(1.2, 0.12, 0.85, 0.03).translate(0, 0.22, 0), ma, G);
  malla(M.lat(M.curva([[0, 0.28], [0.3, 0.28], [0.32, 0.34], [0.16, 0.44], [0.11, 0.6], [0.14, 0.8], [0.09, 0.95], [0.075, 1.8], [0.085, 2.6], [0.12, 2.75], [0.08, 2.85], [0.07, 3.6], [0.11, 3.72], [0.07, 3.8], [0, 3.82]], 120), 40), la, G);
  const V = new THREE.Group(); V.position.y = 3.95; G.add(V); malla(M.lat([[0, -0.16], [0.14, -0.12], [0.18, 0], [0.14, 0.12], [0.05, 0.17], [0.09, 0.3], [0.04, 0.42], [0, 0.44]], 32), la, V);
  malla(M.tubo([[-2, 0, 0], [-1.6, 0.13, 0], [-0.9, 0.06, 0], [-0.3, 0.12, 0], [0, 0, 0], [0.3, 0.12, 0], [0.9, 0.06, 0], [1.6, 0.13, 0], [2, 0, 0]], 0.055, 120, 16), br, V); for (const x of [-2, 2]) malla(new THREE.SphereGeometry(0.095, 24, 18).translate(x, 0, 0), la, V); for (const x of [-1.1, 1.1]) malla(new THREE.TorusGeometry(0.15, 0.022, 12, 36).translate(x, -0.07, 0), la, V);
  malla(new THREE.ConeGeometry(0.03, 0.75, 12).rotateZ(Math.PI).translate(0, -0.5, 0.13), M.pintura("#c8262e", { gasto: false }), V); const arco = malla(new THREE.TorusGeometry(0.62, 0.012, 8, 40, 1.2).rotateZ(-Math.PI / 2 - 0.6), la, G); arco.position.set(0, 3.95, 0.11);
  const plato = () => { const P = new THREE.Group(); G.add(P); malla(M.lat(M.curva([[0, -0.09], [0.4, -0.085], [0.85, -0.05], [1.06, 0.05], [1.1, 0.075], [1.06, 0.07], [0.88, 0.012], [0.5, 0], [0, 0]], 70), 72), la, P); malla(new THREE.TorusGeometry(1.08, 0.022, 12, 80).rotateX(Math.PI / 2).translate(0, 0.075, 0), br, P);
    const LG = 2.85, es = new THREE.TorusGeometry(0.03, 0.008, 6, 12), ne = 46, cad = new THREE.InstancedMesh(es, la, ne * 3), q = new THREE.Object3D(); cad.castShadow = true; P.add(cad); for (let c = 0; c < 3; c++) { const a = Math.PI / 2 + Math.PI + c * 2.0944, p0 = new THREE.Vector3(1.08 * Math.cos(a), 0.08, 1.08 * Math.sin(a) * (c ? 1 : 1)), p1 = new THREE.Vector3(0, LG, 0); for (let i = 0; i < ne; i++) { q.position.lerpVectors(p0, p1, (i + 0.5) / ne); q.scale.set(1, 1.25, 1); q.lookAt(q.position.x + (i % 2 ? 1 : 0), q.position.y, q.position.z + (i % 2 ? 0 : 1)); q.updateMatrix(); cad.setMatrixAt(c * ne + i, q.matrix); } } P.LG = LG; return P; };
  const PI_ = plato(), PD = plato(); G.platoI = PI_; G.platoD = PD; G.izq = {}; G.der = {};
  G.pon = (k, bal = 0) => { const a = -k * 0.335; V.rotation.z = a; for (const [P, sg, sal] of [[PI_, -1, G.izq], [PD, 1, G.der]]) { const x = sg * 2 * Math.cos(a), y = 3.95 + sg * 2 * Math.sin(a) - P.LG; P.position.set(x + bal * 0.05, y, 0); P.rotation.z = bal * 0.03 * sg; sal.x = G.position.x + x + bal * 0.05; sal.y = y; sal.z = G.position.z; } }; G.pon(0); return G; }

// ---------------------------------------------------------------- el carrito de Don Pancho
/* Mesón de acero de 1.9 x 0.75, alto 0.98 (G.Y), sobre ruedas, con quitasol a rayas azul y blanco (alto 2.75) y letrero al frente (+z) "COMPLETOS $3.000".
   Don Pancho atiende DETRÁS (z -0.75 respecto del carrito). Encima: plancha con vapor, tres botellas de salsa y una fila de 4 completos. */
export function carrito(o = {}) {
  const G = new THREE.Group(), ac = M.metal(M.ACERO, { acabado: "cepillado", rug: 0.35 }), az = M.pintura("#2458b8", { gasto: false }), Y = 0.98; G.Y = Y;
  malla(M.rc(1.9, 0.56, 0.72, 0.03).translate(0, 0.66, 0), az, G); malla(M.rc(2.0, 0.045, 0.82, 0.015).translate(0, Y - 0.022, 0), ac, G); for (const y of [0.4, 0.92]) malla(M.rc(1.92, 0.03, 0.735, 0.008).translate(0, y, 0), ac, G);
  const L = lienzo(1024, 300); L.pinta("letrero", (g, a, b) => { g.fillStyle = "#fff6df"; g.fillRect(0, 0, a, b); g.strokeStyle = "#d8262e"; g.lineWidth = 18; g.strokeRect(14, 14, a - 28, b - 28); g.fillStyle = "#d8262e"; M.texto(g, "COMPLETOS", a / 2, 112, 150, 900); g.fillStyle = "#1f3f9a"; M.texto(g, "$3.000", a / 2, 226, 112, 600); }); const le = malla(new THREE.PlaneGeometry(1.5, 0.44), new THREE.MeshStandardMaterial({ map: L.t, roughness: 0.6 }), G); le.position.set(0, 0.66, 0.365);
  /** el letrero cambia de texto (plano 15: "¡FIRMA! Y TE DOY UNO") */ G.letrero = (firma) => L.pinta(firma ? "firma" : "letrero", (g, a, b) => { g.fillStyle = "#fff6df"; g.fillRect(0, 0, a, b); g.strokeStyle = "#d8262e"; g.lineWidth = 18; g.strokeRect(14, 14, a - 28, b - 28); g.fillStyle = "#d8262e"; M.texto(g, firma ? "¡FIRMA!" : "COMPLETOS", a / 2, 112, 150, 900); g.fillStyle = "#1f3f9a"; M.texto(g, firma ? "Y TE DOY UNO" : "$3.000", a / 2, 226, 112, firma ? 860 : 600); });
  const go = M.goma(), ra = M.metal(M.CROMO); for (const x of [-0.72, 0.72]) for (const z of [-0.36, 0.36]) { malla(new THREE.TorusGeometry(0.2, 0.035, 14, 40).translate(x, 0.235, z), go, G); malla(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 16).rotateX(Math.PI / 2).translate(x, 0.235, z), ra, G); for (let i = 0; i < 10; i++) malla(new THREE.CylinderGeometry(0.004, 0.004, 0.38, 6).rotateZ(i * Math.PI / 10).translate(x, 0.235, z), ra, G, false); }
  malla(M.tubo([[0.95, 0.86, -0.25], [1.2, 0.9, -0.25], [1.24, 0.9, 0], [1.2, 0.9, 0.25], [0.95, 0.86, 0.25]], 0.018, 40, 12), ra, G);
  const qx = -0.62; malla(new THREE.CylinderGeometry(0.02, 0.02, 1.85, 16).translate(qx, Y + 0.9, -0.2), ra, G); const gajo = [M.tela("#2458b8").clone(), M.tela("#f6f1e4").clone()]; gajo.forEach((m) => { m.side = THREE.DoubleSide; }); const nq = 12; for (let i = 0; i < nq; i++) { malla(new THREE.ConeGeometry(1.35, 0.5, 6, 6, true, (i / nq) * 6.2832, 6.2832 / nq).translate(qx + 0.45, Y + 1.6, -0.1), gajo[i % 2], G); const a0 = (i / nq) * 6.2832, a1 = ((i + 1) / nq) * 6.2832, fl = new THREE.CylinderGeometry(1.35, 1.37, 0.14, 6, 1, true, a0, a1 - a0).translate(qx + 0.45, Y + 1.28, -0.1); malla(fl, gajo[i % 2], G); } malla(new THREE.SphereGeometry(0.04, 16, 12).translate(qx + 0.45, Y + 1.88, -0.1), ra, G); malla(M.tubo([[qx, Y + 1.8, -0.2], [qx + 0.2, Y + 1.86, -0.15], [qx + 0.45, Y + 1.85, -0.1]], 0.018, 20, 10), ra, G);
  const bot = (x, z, c) => { malla(M.lat(M.curva([[0, 0], [0.034, 0], [0.036, 0.02], [0.036, 0.13], [0.028, 0.15], [0.012, 0.165], [0.005, 0.2], [0, 0.2]], 40), 28).translate(x, Y, z), M.plastico(c, { liso: true }), G); }; bot(0.62, 0.2, "#d8262e"); bot(0.72, 0.16, "#f2c22e"); bot(0.82, 0.2, "#6fa336");
  malla(M.rc(0.62, 0.05, 0.42, 0.015).translate(-0.6, Y + 0.02, -0.02), M.metal("#3a3c42", { rug: 0.5 }), G); const vi = M.fis({ color: "#b4432c", roughness: 0.3, clearcoat: 0.8 }); for (let i = 0; i < 7; i++) malla(capsula(0.0135, 0.15, 8, 16).rotateY(Math.PI / 2).translate(-0.83 + i * 0.075, Y + 0.058, -0.02), vi, G);
  G.filas = []; if (o.filas !== false) for (let i = 0; i < 4; i++) G.filas.push(completo({ padre: G, x: -0.12 + i * 0.16, y: Y + 0.002, z: 0.1, yaw: Math.PI / 2, papel: true, semilla: i + 2 }));
  return M.coloca(G, o); }

// ---------------------------------------------------------------- la plaza (balanza y carrito viven aquí)
/* Adoquines de 26 x 22 al centro, pasto alrededor, casas y edificios al fondo (z -17), cordillera nevada detrás, árboles, faroles y banderines azules y blancos.
   Balanza en (0, 0, 0). Carrito en (3.9, 0, 1.6). La cámara mira hacia -z. R.b = balanza, R.c = carrito, R.anim(f), R.mostrar(v). */
let armada = null;
export function plaza() { if (armada) return armada; const R = {}; armada = R;
  R.g = escena(() => {
    S.llano(0, 0, 300, 300, { tipo: "pasto", seed: 6 }); S.adoquines(0, 0, 26, 22); S.pasto(0, 13.5, 30, 5, { alto: 0.13, densidad: 16, flores: true }); S.pasto(-15.5, 0, 5, 22, { alto: 0.13, densidad: 14, flores: true }); S.pasto(15.5, 0, 5, 22, { alto: 0.13, densidad: 14, flores: true });
    S.cordillera(-130, -120, 130, -120, { picos: 11, alto: 46, ancho: 34, tipo: "andes", seed: 12, nieve: 0.5 }); for (const [x, y, z, q] of [[-55, 62, -140, 34], [30, 70, -150, 40], [85, 58, -140, 30]]) E.cloud(x, y, z, q, x + 300);
    const cs = ["#e8c9a0", "#d98f6a", "#f0e2c4", "#9fc0c8", "#e6b8a8"]; [-17, -8.6, 0, 8.6, 17].forEach((x, i) => K.edificio(x, -17, 7.6, 6, [6.5, 9, 7, 10, 6.5][i], cs[i], { frente: "+z", tiendas: true, balcones: i % 2 === 1, seed: i + 3 }));
    for (const [x, z, k] of [[-11, -9, 3], [11, -9, 5], [-12.5, 2, 9], [12.5, 3, 11], [-5.5, -11, 14], [6, -11, 17]]) S.arbol(x, z, 0.75, k, { copa: 1 }); for (const [x, z] of [[-7.5, -6.5], [7.5, -6.5], [-7.8, 4.5]]) K.farol(x, z, 3.6, 3); O.banca({ x: -6.5, z: -8.4 }); O.banca({ x: 2.8, z: -8.6 }); O.basurero({ x: 5.2, z: -8.2 }); for (const [x, z] of [[-9.5, -9.5], [-9.5, 6], [9.5, -9.5]]) O.planta({ x, z, s: 1.5 });
    R.ban = []; const tz = [M.tela("#1c3f9e").clone(), M.tela("#f6f3ea").clone()]; tz.forEach((m) => { m.side = THREE.DoubleSide; }); const tri = new THREE.Shape(); tri.moveTo(-0.16, 0); tri.lineTo(0.16, 0); tri.lineTo(0, -0.4); const tg = new THREE.ShapeGeometry(tri); for (const [z, y0] of [[-7.6, 5.4], [-10.5, 6.2]]) { const pts = []; for (let i = 0; i <= 44; i++) { const x = -11 + i * 0.5, y = y0 - 0.5 * Math.abs(Math.sin((i / 44) * Math.PI * 3)); pts.push([x, y, z]); const b = malla(tg, tz[i % 2], E.root, false); b.position.set(x, y, z); R.ban.push(b); } malla(M.tubo(pts, 0.012, 160, 6), M.plastico("#f0f0f0"), E.root, false); }
    R.b = balanza(); R.c = carrito({ x: 3.9, z: 1.6 });
  });
  R.anim = (f) => { R.ban.forEach((b, i) => { b.rotation.x = 0.28 * Math.sin(f / 8 + i * 0.6); }); }; R.mostrar = (v) => { R.g.visible = v; }; return R; }
