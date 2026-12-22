// Suelos y objetos con más detalle (pedido de martin, 2026-12-09: calidad tipo RicksClips).
// Texturas procedurales con variación de color por ruido + relieve (bumpMap) y detalle real con instancias:
// matas de pasto, flores, piedrecitas, adoquines redondeados, baldosas, tablas, conchas, rocas con musgo.
// Uso en una historia (LOOK "suave"):  import * as S from "/motor/web/suelos.js";
//   S.pasto(x, z, w, d, {seed, flores, piedras, densidad})   S.adoquines(...)   S.tierra(...)   S.arena(...)
//   S.vereda(...)  S.asfalto(...)  S.tablas(...)  S.pedregal(...)   (x, z = centro del parche; w a lo largo de x, d de z)
//   Objetos: S.roca, S.rocas, S.arbusto, S.arbol, S.cerco, S.barril, S.caja, S.tronco, S.charco
import * as E from "./engine.js";
import { mergeGeometries, mergeVertices } from "/motor/node_modules/three/examples/jsm/utils/BufferGeometryUtils.js";
const { THREE } = E;

// ------------------------------------------------------------------ ruido (repetible y que empalma en bordes)
const h2 = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
/** ruido de valor periódico (periodo P celdas) */
function vnP(x, y, P, s = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const m = (a) => ((a % P) + P) % P, g = (a, b) => h2(m(a), m(b), s);
  return E.lerp(E.lerp(g(xi, yi), g(xi + 1, yi), ux), E.lerp(g(xi, yi + 1), g(xi + 1, yi + 1), ux), uy);
}
/** fbm periódico en [0,1) x [0,1) */
const fbmT = (u, v, P = 4, oct = 5, s = 0) => { let a = 0, w = 0.5, t = 0; for (let o = 0; o < oct; o++) { const p = P << o; a += w * vnP(u * p, v * p, p, s + o * 13); t += w; w *= 0.5; } return a / t; };
const vn = (x, y, s = 0) => vnP(x, y, 1 << 20, s);
const mix = (a, b, t) => [E.lerp(a[0], b[0], t), E.lerp(a[1], b[1], t), E.lerp(a[2], b[2], t)];
const hex = (c) => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const R = (seed) => E.rng(seed * 7919 + 13);

// ------------------------------------------------------------------ dónde se agregan las mallas (girado() las mete en un grupo)
let PADRE = null;
const PAD = () => PADRE || E.root;
/** arma suelos/objetos de S en un grupo ubicado en (x, y, z) y girado `yaw` (p. ej. Math.PI / 2 para una calle a lo largo de z):
 *  dentro de fn las coordenadas son locales (x local = -z del mundo con yaw π/2). Devuelve el grupo (se puede mover/esconder).
 *  Solo para funciones S.* (los K.* y E.* van siempre al mundo; S.linterna pone su luz en coordenadas del mundo). */
export function girado(x, z, yaw, fn, y = 0) {
  const gr = new THREE.Group(); gr.position.set(x, y, z); gr.rotation.y = yaw; E.root.add(gr); gr.updateMatrixWorld(true);
  const prev = PADRE; PADRE = gr; try { fn(); } finally { PADRE = prev; }
  gr.traverse((o) => { if (o.isMesh) o.receiveShadow = true; }); return gr;
}
// ------------------------------------------------------------------ sobre un terreno con relieve
let ALT = null;
const VA = new THREE.Vector3();
/** dentro de fn, los suelos y objetos S.* se apoyan en el terreno: altura(x, z) = la función de alto de E.terrain (p. ej. hG).
 *  Sirve también con girado() adentro. Ej.: S.sobre(hG, () => { S.pasto(0, 0, 20, 14, {base: false}); S.rocas(...); }) */
export function sobre(altura, fn) { const prev = ALT; ALT = altura; try { fn(); } finally { ALT = prev; } }
/** alto del terreno bajo (x, z) en coordenadas del padre actual (0 si no hay sobre()) */
const altY = (x, z) => { if (!ALT) return 0; if (!PADRE) return ALT(x, z); VA.set(x, 0, z).applyMatrix4(PADRE.matrixWorld); return ALT(VA.x, VA.z) - PADRE.position.y; };

// ------------------------------------------------------------------ texturas (color + relieve)
const TEX = new Map();
/** fn(u, v) -> [r, g, b, alto 0..1]. Devuelve {map, bump} que empalman (repeat). */
function texPar(key, size, fn) {
  if (TEX.has(key)) return TEX.get(key);
  const cc = document.createElement("canvas"), hc = document.createElement("canvas"); cc.width = cc.height = hc.width = hc.height = size;
  const ci = cc.getContext("2d").createImageData(size, size), hi = hc.getContext("2d").createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const [r, g, b, h] = fn(x / size, y / size), k = (y * size + x) * 4;
    ci.data[k] = r; ci.data[k + 1] = g; ci.data[k + 2] = b; ci.data[k + 3] = 255;
    const hv = Math.max(0, Math.min(255, h * 255)); hi.data[k] = hi.data[k + 1] = hi.data[k + 2] = hv; hi.data[k + 3] = 255;
  }
  cc.getContext("2d").putImageData(ci, 0, 0); hc.getContext("2d").putImageData(hi, 0, 0);
  const mk = (c, srgb) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const out = { map: mk(cc, true), bump: mk(hc, false), canvas: cc };
  TEX.set(key, out); return out;
}
/** textura dibujada con el canvas 2D (trazos); el relieve sale de la luminancia. draw(g, S, rr, dup) — dup(x, y, fn) repite
 *  el trazo en los bordes para que empalme. */
function texDraw(key, size, draw) {
  if (TEX.has(key)) return TEX.get(key);
  const c = document.createElement("canvas"); c.width = c.height = size; const g = c.getContext("2d"), rr = E.rng(key.length * 131 + 7);
  const dup = (x, y, m, fn) => { for (const ox of [0, -size, size]) for (const oy of [0, -size, size]) { if ((ox && (x > m && x < size - m)) || (oy && (y > m && y < size - m))) continue; fn(x + ox, y + oy); } };
  draw(g, size, rr, dup);
  const mk = (srgb) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const out = { map: mk(true), bump: mk(false), canvas: c }; TEX.set(key, out); return out;
}
const MATS = new Map();
function mat(key, make) { if (!MATS.has(key)) MATS.set(key, make()); return MATS.get(key); }
const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0, ...o });

// ------------------------------------------------------------------ viento (pasto y hojas se mecen; puro en función del cuadro)
const VIENTO = { value: 0 };
E.TICKS.push((f) => { VIENTO.value = f / E.FPS; });
/** modo 0: se dobla según la altura (pasto); modo 1: aleteo de toda la instancia (hojas) */
const swayGLSL = (modo) => `
  {
  #ifdef USE_INSTANCING
    vec3 wp = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; mat3 im = mat3(instanceMatrix); float sc2 = max(1e-4, dot(im[0], im[0]));
  #else
    vec3 wp = vec3(0.0); mat3 im = mat3(1.0); float sc2 = 1.0;
  #endif
    float ph = viento * 2.0 + wp.x * 0.33 + wp.z * 0.21 + wp.y * 0.5;
    float ola = 0.55 + 0.45 * sin(viento * 0.9 + wp.x * 0.11 - wp.z * 0.07);
    vec3 wdir = transpose(im) * vec3(0.85, 0.0, 0.4) / sc2;
  ${modo === 0
    ? "float hk = clamp(position.y / swayH, 0.0, 1.5); transformed += wdir * swayA * hk * hk * ola * (0.55 + 0.45 * sin(ph) + 0.18 * sin(ph * 2.7 + wp.z));"
    : "transformed += (wdir * sin(ph * 1.7) + transpose(im) * vec3(0.0, 0.5, 0.0) / sc2 * sin(ph * 2.3 + 1.0)) * swayA * ola;"}
  }`;
const NDS = new Map();
/** material que se mece + su gemelo para el pase de normales/profundidad (para que la sombra de contacto no se despegue) */
function swayMat(key, base, modo, amp, alto = 0.3) {
  return mat("sw" + key, () => {
    const m = std(base), U = { viento: VIENTO, swayA: { value: amp }, swayH: { value: alto } };
    m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U); sh.vertexShader = "uniform float viento, swayA, swayH;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>" + swayGLSL(modo)); };
    m.customProgramCacheKey = () => "sway" + modo;
    const nd = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...U, far: { value: E.FAR } },
      vertexShader: `uniform float viento, swayA, swayH; varying vec3 vN; varying float vD;
        void main(){ vec3 transformed = position; ${swayGLSL(modo)} vec4 p = vec4(transformed, 1.0); vec3 nn = normal;
        #ifdef USE_INSTANCING
          p = instanceMatrix * p; nn = mat3(instanceMatrix) * nn;
        #endif
          vec4 mv = modelViewMatrix * p; vN = normalize(normalMatrix * nn); vD = -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform float far; varying vec3 vN; varying float vD; void main(){ gl_FragColor = vec4(normalize(vN) * 0.5 + 0.5, vD / far); }` });
    NDS.set(m, nd); return m;
  });
}
const conND = (me) => { const nd = NDS.get(me.material); if (nd) me.userData.ndMat = nd; return me; };

const T = {
  /** pasto visto de cerca: base con manchas + miles de briznas cortas (claras y oscuras) */
  pastoD: (base = "#5f9e36") => texDraw("pastoD" + base, 512, (g, S, rr, dup) => {
    const c0 = hex(base), id = g.createImageData(S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x / S, v = y / S, n = fbmT(u, v, 3, 4, 1), m = fbmT(u, v, 2, 3, 7), k = (y * S + x) * 4;
      const c = mix(mix([c0[0] * 0.62, c0[1] * 0.7, c0[2] * 0.55], c0, n), [c0[0] * 1.2 + 12, c0[1] * 1.12 + 8, c0[2] * 0.8], Math.max(0, m - 0.58) * 2);
      id.data[k] = c[0]; id.data[k + 1] = c[1]; id.data[k + 2] = c[2]; id.data[k + 3] = 255; }
    g.putImageData(id, 0, 0); g.lineCap = "round";
    for (let i = 0; i < 9000; i++) {
      const x = rr() * S, y = rr() * S, L = 5 + rr() * 11, a = -Math.PI / 2 + (rr() - 0.5) * 0.9, k = rr();
      const col = k < 0.3 ? [c0[0] * 0.55, c0[1] * 0.66, c0[2] * 0.5] : k < 0.8 ? [c0[0] * 1.05, c0[1] * 1.04, c0[2] * 0.9] : [c0[0] * 1.35 + 20, c0[1] * 1.22 + 14, c0[2] * 0.85];
      g.strokeStyle = `rgb(${col.map((q) => Math.min(255, q | 0)).join(",")})`; g.lineWidth = 1.2 + rr() * 1.3;
      dup(x, y, 18, (px, py) => { g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + Math.cos(a) * L * 0.5 + (rr() - 0.5) * 3, py + Math.sin(a) * L * 0.5, px + Math.cos(a) * L, py + Math.sin(a) * L); g.stroke(); });
    }
  }),
  /** grava de vía / berma: piedrecitas dibujadas una al lado de otra con luz arriba y sombra abajo */
  grava: (base = "#8d8378") => texDraw("grava" + base, 512, (g, S, rr, dup) => {
    const c0 = hex(base); g.fillStyle = `rgb(${c0.map((q) => q * 0.45 | 0).join(",")})`; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 5200; i++) {
      const x = rr() * S, y = rr() * S, r = 3 + rr() * 6, k = 0.7 + rr() * 0.55, tint = rr() < 0.15 ? [1.15, 0.95, 0.8] : rr() < 0.2 ? [0.85, 0.85, 0.9] : [1, 1, 1];
      const col = c0.map((q, j) => Math.min(255, q * k * tint[j] | 0));
      dup(x, y, 10, (px, py) => {
        g.fillStyle = "rgba(0,0,0,0.35)"; g.beginPath(); g.ellipse(px + 1, py + 1.6, r, r * 0.8, 0, 0, 7); g.fill();
        g.fillStyle = `rgb(${col.join(",")})`; g.beginPath(); g.ellipse(px, py, r, r * (0.6 + rr() * 0.35), rr() * 3, 0, 7); g.fill();
        g.fillStyle = "rgba(255,255,255,0.22)"; g.beginPath(); g.ellipse(px - r * 0.25, py - r * 0.3, r * 0.45, r * 0.3, 0, 0, 7); g.fill();
      });
    }
  }),
  pasto: (base = "#5f9a3e") => texPar("pasto" + base, 512, (u, v) => {
    const c0 = hex(base), n = fbmT(u, v, 3, 5, 1), m = fbmT(u, v, 2, 3, 7), d = fbmT(u, v, 24, 2, 3);
    let c = mix(mix(c0, [c0[0] * 0.72, c0[1] * 0.8, c0[2] * 0.62], n), [c0[0] * 1.18 + 14, c0[1] * 1.1 + 8, c0[2] * 0.85], Math.max(0, m - 0.55) * 2.2);
    c = mix(c, [c0[0] * 0.55, c0[1] * 0.62, c0[2] * 0.5], Math.max(0, d - 0.62) * 2.2); // briznas oscuras
    if (h2(Math.floor(u * 180), Math.floor(v * 180), 5) > 0.985) c = mix(c, [150, 120, 70], 0.6); // tierra que asoma
    return [...c, 0.35 * n + 0.65 * d];
  }),
  tierra: (base = "#8a6a48") => texPar("tierra" + base, 512, (u, v) => {
    const c0 = hex(base), n = fbmT(u, v, 3, 5, 11), g = fbmT(u, v, 40, 2, 12), p = h2(Math.floor(u * 140), Math.floor(v * 140), 9);
    let c = mix(c0, [c0[0] * 0.7, c0[1] * 0.68, c0[2] * 0.66], n);
    c = mix(c, [c0[0] * 1.2, c0[1] * 1.16, c0[2] * 1.1], Math.max(0, g - 0.6) * 1.8);
    if (p > 0.965) c = mix(c, [165, 155, 140], 0.7); else if (p < 0.02) c = mix(c, [60, 45, 32], 0.6);
    return [...c, 0.6 * n + 0.4 * g + (p > 0.965 ? 0.3 : 0)];
  }),
  arena: (base = "#e3cf9d") => texPar("arena" + base, 512, (u, v) => {
    const c0 = hex(base), n = fbmT(u, v, 3, 4, 21), w = fbmT(u, v, 2, 3, 22);
    const rip = (0.5 + 0.5 * Math.sin((v * 22 + 1.6 * Math.sin(u * Math.PI * 6 + w * 9) + 2 * w) * Math.PI * 2)) * (0.4 + 0.6 * fbmT(u, v, 3, 2, 24)), g = h2(Math.floor(u * 220), Math.floor(v * 220), 23);
    let c = mix(c0, [c0[0] * 0.88, c0[1] * 0.85, c0[2] * 0.78], n * 0.9 + rip * 0.1);
    if (g > 0.97) c = mix(c, [120, 105, 90], 0.5); else if (g < 0.02) c = mix(c, [255, 250, 240], 0.6);
    return [...c, 0.3 * rip + 0.7 * n];
  }),
  asfalto: () => texPar("asfalto", 512, (u, v) => {
    const n = fbmT(u, v, 3, 5, 31), g = h2(Math.floor(u * 300), Math.floor(v * 300), 32), cr = fbmT(u, v, 5, 4, 33);
    let c = mix([84, 86, 92], [62, 64, 70], n);
    if (g > 0.9) c = mix(c, [128, 128, 132], 0.6); else if (g < 0.08) c = mix(c, [40, 42, 46], 0.6);
    const grieta = Math.abs(cr - 0.5) < 0.008 ? 1 : 0; if (grieta) c = [32, 33, 36];
    const parche = fbmT(u, v, 2, 2, 34) > 0.66 ? 1 : 0; if (parche) c = mix(c, [52, 54, 58], 0.7);
    return [...c, 0.5 + 0.25 * (g - 0.5) - 0.4 * grieta];
  }),
  piedra: (base = "#8c8780") => texPar("piedra" + base, 256, (u, v) => {
    const c0 = hex(base), n = fbmT(u, v, 4, 5, 41), s = h2(Math.floor(u * 90), Math.floor(v * 90), 42);
    let c = mix(c0, [c0[0] * 0.75, c0[1] * 0.74, c0[2] * 0.72], n); if (s > 0.95) c = mix(c, [220, 216, 205], 0.4);
    return [...c, n];
  }),
  madera: (base = "#a5774a") => texPar("madera" + base, 256, (u, v) => {
    const c0 = hex(base), w = fbmT(u, v, 2, 3, 51), ring = 0.5 + 0.5 * Math.sin((u * 26 + w * 5 + 2 * Math.sin(v * Math.PI * 2)) * Math.PI);
    let c = mix(c0, [c0[0] * 0.7, c0[1] * 0.62, c0[2] * 0.55], ring * 0.55 + fbmT(u, v, 8, 2, 52) * 0.25);
    if (vnP(u * 3, v * 2, 3, 53) > 0.9) c = mix(c, [70, 45, 30], 0.6); // nudo
    return [...c, ring * 0.6 + w * 0.4];
  }),
  musgo: () => texPar("musgo", 256, (u, v) => { const n = fbmT(u, v, 4, 5, 61); return [...mix([70, 110, 48], [110, 150, 60], n), n]; }),
  hojas: (base = "#4f8a3a") => texPar("hojas" + base, 256, (u, v) => {
    const c0 = hex(base), n = fbmT(u, v, 6, 4, 71), cel = h2(Math.floor(u * 40), Math.floor(v * 40), 72);
    const c = mix(mix(c0, [c0[0] * 0.6, c0[1] * 0.7, c0[2] * 0.55], n), [c0[0] * 1.25 + 10, c0[1] * 1.15 + 10, c0[2] * 0.9], cel > 0.8 ? 0.5 : 0);
    return [...c, n * 0.7 + cel * 0.3];
  }),
  corteza: (base = "#6b4a30") => texPar("corteza" + base, 256, (u, v) => {
    const c0 = hex(base), s = fbmT(u, v, 6, 3, 81), q = fbmT(u, v, 3, 3, 82), l = 0.5 + 0.5 * Math.sin((u * 10 + s * 2.2) * Math.PI * 2), sur = Math.pow(l, 3);
    let c = mix([c0[0] * 1.15, c0[1] * 1.12, c0[2] * 1.1], [c0[0] * 0.42, c0[1] * 0.4, c0[2] * 0.38], sur * 0.85);
    c = mix(c, [c0[0] * 0.9, c0[1] * 1.0, c0[2] * 0.8], Math.max(0, q - 0.6) * 1.5);
    return [...c, 1 - sur];
  }),
};
const matT = (key, t, rep = 1, o = {}) => mat("t" + key + rep, () => { const m = std({ map: t.map, bumpMap: t.bump, bumpScale: o.bump ?? 1.2, roughness: o.rough ?? 0.92, color: o.color ?? "#ffffff", ...(o.extra || {}) }); return m; });

// ------------------------------------------------------------------ geometrías base
/** caja redondeada (bisel suave) de w x h x d con radio r; base en y = 0 */
function cajaRed(w, h, d, r, seg = 2) {
  const g = new THREE.BoxGeometry(1, 1, 1, seg, seg, seg), p = g.attributes.position, v = new THREE.Vector3(), c = new THREE.Vector3();
  const hx = w / 2, hy = h / 2, hz = d / 2;
  for (let i = 0; i < p.count; i++) {
    v.set(p.getX(i) * w, p.getY(i) * h, p.getZ(i) * d);
    c.set(E.clamp(v.x, -hx + r, hx - r), E.clamp(v.y, -hy + r, hy - r), E.clamp(v.z, -hz + r, hz - r));
    const o = v.clone().sub(c); if (o.lengthSq() > 1e-9) o.setLength(r);
    v.copy(c).add(o); p.setXYZ(i, v.x, v.y + hy, v.z);
  }
  const m = mergeVertices(g.deleteAttribute("normal").deleteAttribute("uv")); m.computeVertexNormals();
  // UV planas (para texturas de piedra/madera)
  const q = m.attributes.position, uv = new Float32Array(q.count * 2); for (let i = 0; i < q.count; i++) { uv[i * 2] = q.getX(i) / Math.max(w, d) + 0.5; uv[i * 2 + 1] = (q.getZ(i) + q.getY(i)) / Math.max(w, d) + 0.5; }
  m.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return m;
}
/** roca: icosaedro deformado con ruido (forma natural, caras planas) */
function rocaGeo(seed, det = 2, aplast = 0.7) {
  const g = mergeVertices(new THREE.IcosahedronGeometry(1, det).deleteAttribute("normal").deleteAttribute("uv")), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.72 + 0.42 * vn(x * 1.6 + seed, z * 1.6 + y, seed) + 0.12 * vn(x * 4 + 9, y * 4 + z, seed + 1);
    p.setXYZ(i, x * k, Math.max(-0.25, y * k * aplast), z * k);
  }
  g.computeVertexNormals();
  const uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) * 0.5 + p.getZ(i) * 0.3; uv[i * 2 + 1] = p.getY(i) * 0.5 + p.getZ(i) * 0.2; }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  // color por vértice: arriba más claro, abajo más oscuro (oclusión falsa)
  const col = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const k = 0.62 + 0.38 * E.clamp01(p.getY(i) * 0.9 + 0.5); col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = k; }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return g;
}
/** mata de pasto: n briznas curvas, oscuras en la base y claras en la punta */
function mataGeo(n = 11, alto = 0.26, seed = 1) {
  const pos = [], col = [], nor = [], rr = R(seed);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rr() * 0.8, r0 = 0.02 + rr() * 0.05, h = alto * (0.6 + rr() * 0.6), lean = 0.12 + rr() * 0.22, w = 0.008 + rr() * 0.007;
    const bx = Math.cos(a) * r0, bz = Math.sin(a) * r0, dx = Math.cos(a), dz = Math.sin(a), px = -dz * w, pz = dx * w;
    const mid = [bx + dx * lean * h * 0.35, h * 0.55, bz + dz * lean * h * 0.35], tip = [bx + dx * lean * h, h, bz + dz * lean * h];
    const quad = [[bx - px, 0, bz - pz], [bx + px, 0, bz + pz], [mid[0] + px * 0.7, mid[1], mid[2] + pz * 0.7], [mid[0] - px * 0.7, mid[1], mid[2] - pz * 0.7]];
    const tri = [quad[3], quad[2], tip];
    const ks = [0.42, 0.42, 0.88, 0.88], kt = [0.88, 0.88, 1.3];
    for (const [ia, ib, ic] of [[0, 1, 2], [0, 2, 3]]) for (const j of [ia, ib, ic]) { pos.push(...quad[j]); col.push(ks[j], ks[j], ks[j]); nor.push(dx * 0.3, 0.95, dz * 0.3); }
    tri.forEach((q, j) => { pos.push(...q); col.push(kt[j], kt[j], kt[j]); nor.push(dx * 0.3, 0.95, dz * 0.3); });
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  return g;
}
/** flor: 5 pétalos + centro (pétalos se tiñen por instancia) */
function florGeo() {
  const pet = [], cen = [];
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, g = new THREE.CircleGeometry(0.03, 6); g.scale(1, 1.8, 1); g.translate(0, 0.045, 0); g.rotateZ(a); g.rotateX(-Math.PI / 2 + 0.25); g.translate(0, 0.2, 0); pet.push(g); }
  const tallo = new THREE.CylinderGeometry(0.004, 0.005, 0.2, 4).translate(0, 0.1, 0);
  cen.push(new THREE.SphereGeometry(0.022, 8, 6).translate(0, 0.205, 0));
  return { petalos: mergeGeometries(pet.map((g) => g.deleteAttribute("uv"))), centro: mergeGeometries([...cen.map((g) => g.deleteAttribute("uv")), tallo.deleteAttribute("uv")]) };
}
/** concha (abanico estriado) */
function conchaGeo() {
  const g = new THREE.SphereGeometry(0.06, 10, 4, 0, Math.PI, 0, Math.PI / 2); g.scale(1, 0.35, 0.8);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)); p.setY(i, p.getY(i) * (1 + 0.25 * Math.sin(a * 14))); }
  g.computeVertexNormals(); return g;
}

// ------------------------------------------------------------------ instancias
const O3 = new THREE.Object3D(), C3 = new THREE.Color();
/** malla instanciada con lista de {x,y,z,ry,rx,rz,s|sx,sy,sz,c} */
function inst(geo, m, list, { sombra = true, recibe = true, padre = null } = {}) {
  const im = new THREE.InstancedMesh(geo, m, Math.max(1, list.length));
  list.forEach((q, i) => {
    O3.position.set(q.x, (q.y ?? 0) + (padre ? 0 : altY(q.x, q.z)), q.z); if (q.q) O3.quaternion.copy(q.q); else O3.rotation.set(q.rx ?? 0, q.ry ?? 0, q.rz ?? 0);
    const s = q.s ?? 1; O3.scale.set(q.sx ?? s, q.sy ?? s, q.sz ?? s); O3.updateMatrix(); im.setMatrixAt(i, O3.matrix);
    im.setColorAt(i, C3.set(q.c ?? "#ffffff"));
  });
  if (!list.length) im.count = 0;
  im.castShadow = sombra; im.receiveShadow = recibe; conND(im);
  // recorte por cámara con la esfera de todas las instancias (+ margen por el viento): ahorra tiempo en escenas grandes
  im.computeBoundingSphere(); if (im.boundingSphere) im.boundingSphere.radius += 1; im.frustumCulled = !!list.length;
  (padre || PAD()).add(im); return im;
}
/** puntos al azar en un rectángulo (centro x,z), con filtro opcional */
function sembrar(x, z, w, d, n, seed, ok = () => true) { const rr = R(seed), out = []; for (let i = 0; i < n * 3 && out.length < n; i++) { const px = x + (rr() - 0.5) * w, pz = z + (rr() - 0.5) * d; if (ok(px, pz, rr)) out.push([px, pz, rr]); } return out; }
/** losa base del parche con UV en metros/tile y un leve relieve */
function losa(x, z, w, d, m, tile, y = 0, relieve = 0.03, seed = 1, paso = 1.5, alza = 0.015) {
  const g = new THREE.PlaneGeometry(w, d, Math.max(1, Math.round(w / paso)), Math.max(1, Math.round(d / paso))); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, uv = g.attributes.uv;
  const lift = ALT ? alza : 0;
  for (let i = 0; i < p.count; i++) { const px = p.getX(i) + x, pz = p.getZ(i) + z; uv.setXY(i, px / tile, -pz / tile); p.setY(i, relieve * (vn(px / 3, pz / 3, seed) - 0.5) * 2 + altY(px, pz) + lift); }
  g.computeVertexNormals();
  const me = new THREE.Mesh(g, m); me.position.set(x, y, z); me.receiveShadow = true; me.castShadow = false; PAD().add(me); return me;
}
const PASTOS = ["#5fa636", "#6db43c", "#7cc044", "#8acb4c", "#58992f", "#98cf55"];
/** matas de pasto sueltas sobre puntos (se mecen con el viento) */
function matas(pts, alto = 0.26, cols = PASTOS, seed = 1, y = 0, viento = 1) {
  const m = swayMat("mata" + viento, { vertexColors: true, side: THREE.DoubleSide, roughness: 0.8 }, 0, 0.07 * viento, 0.3);
  return inst(mataGeo(11, alto, seed), m, pts.map(([px, pz, rr]) => ({ x: px, y, z: pz, ry: rr() * 6.28, s: 0.7 + rr() * 0.7, c: cols[Math.floor(rr() * cols.length)] })), { sombra: false });
}
function piedritas(pts, cols = ["#9a948a", "#7d7870", "#b0a898", "#6a655e"], tam = 0.06, y = 0) {
  const g = rocaGeo(3, 0, 0.55); const m = mat("piedrita", () => std({ vertexColors: true, flatShading: true, roughness: 0.9 }));
  return inst(g, m, pts.map(([px, pz, rr]) => ({ x: px, y: y + 0.005, z: pz, ry: rr() * 6.28, sx: tam * (0.6 + rr()), sy: tam * (0.5 + rr() * 0.6), sz: tam * (0.6 + rr()), c: cols[Math.floor(rr() * cols.length)] })), { sombra: false });
}
function flores(pts, cols = ["#ffffff", "#f4d03f", "#c39bd3", "#f1948a", "#ffffff"], y = 0) {
  const fg = florGeo();
  const L = pts.map(([px, pz, rr]) => ({ x: px, y, z: pz, ry: rr() * 6.28, s: 0.8 + rr() * 0.7, c: cols[Math.floor(rr() * cols.length)] }));
  inst(fg.petalos, mat("petalo", () => std({ side: THREE.DoubleSide, roughness: 0.7 })), L, { sombra: false });
  inst(fg.centro, mat("centroFlor", () => std({ vertexColors: false, color: "#ffffff", roughness: 0.7 })), L.map((q) => ({ ...q, c: "#e8b830" })), { sombra: false });
}

// ================================================================== SUELOS
/** pasto con variación de color, matas 3D, flores y piedrecitas */
/** pasto tupido que se mece: o.alto (0.32 potrero, 0.12 césped), o.densidad (matas/m², 22), o.foco [x, z, r] = tupido solo cerca
 *  de la acción (lejos queda al 20 %, ahorra tiempo de render), o.flores, o.piedras, o.color de la base, o.base = false (solo las
 *  matas, encima de un E.terrain pintado igual), o.evitar [[x, z, r], ...] (sin pasto ahí: fogatas, caminos) */
export function pasto(x, z, w, d, o = {}) {
  const sd = o.seed ?? 1, base = o.color ?? "#5f9e36", t = T.pastoD(base);
  if (o.base !== false) losa(x, z, w, d, matT("pastoD" + base, t, 1, { bump: 0.6 }), o.tile ?? 2.2, 0, o.relieve ?? 0.05, sd);
  const n = Math.round(w * d * (o.densidad ?? 22)), F = o.foco, EV = o.evitar ?? [];
  const lejos = (px, pz) => EV.every(([ex, ez, er]) => Math.hypot(px - ex, pz - ez) > er);
  const ok = (px, pz, rr) => lejos(px, pz) && (!F || Math.hypot(px - F[0], pz - F[1]) < F[2] || rr() < 0.2);
  matas(sembrar(x, z, w, d, n, sd, ok), o.alto ?? 0.32, o.cols ?? PASTOS, sd, 0, o.viento ?? 1);
  if (o.flores !== 0) flores(sembrar(x, z, w, d, Math.round(w * d * (o.flores ?? 0.35)), sd + 1, lejos));
  if (o.piedras !== 0) piedritas(sembrar(x, z, w, d, Math.round(w * d * (o.piedras ?? 0.15)), sd + 2, lejos));
}
/** adoquines redondeados (piedra de río/granito) con junta oscura y musgo en las rendijas */
export function adoquines(x, z, w, d, o = {}) {
  const sd = o.seed ?? 2, L = o.largo ?? 0.34, A = o.ancho ?? 0.24, J = 0.035, rr = R(sd);
  losa(x, z, w, d, matT("junta", T.tierra("#4a4038"), 1), 3, -0.005, 0.0, sd);
  const cols = o.cols ?? ["#8e8a84", "#7f7a73", "#9c958a", "#a39a8c", "#76726d", "#8a8378"], list = [];
  const nf = Math.floor(d / (A + J)), nc = Math.ceil(w / (L + J)) + 1;
  for (let j = 0; j < nf; j++) for (let i = 0; i < nc; i++) {
    const off = (j % 2) * (L + J) / 2, px = x - w / 2 + i * (L + J) + off + L / 2, pz = z - d / 2 + j * (A + J) + A / 2;
    if (px + L / 2 > x + w / 2 + 0.001 || px - L / 2 < x - w / 2 - 0.001) continue;
    list.push({ x: px + (rr() - 0.5) * 0.015, y: -0.01 + rr() * 0.012, z: pz + (rr() - 0.5) * 0.015, ry: (rr() - 0.5) * 0.06, rx: (rr() - 0.5) * 0.05, rz: (rr() - 0.5) * 0.05, sx: 1 - rr() * 0.12, sy: 0.85 + rr() * 0.3, sz: 1 - rr() * 0.1, c: cols[Math.floor(rr() * cols.length)] });
  }
  inst(cajaRed(L, 0.09, A, 0.035, 2), matT("adoq", T.piedra("#ffffff"), 1, { bump: 0.8 }), list, { sombra: false });
  if (o.musgo !== 0) matas(sembrar(x, z, w, d, Math.round(w * d * 0.5), sd + 3), 0.07, ["#5a8a3a", "#6a9a40", "#4a7a32"], sd + 3);
}
/** tierra apisonada con huellas de ruedas, piedras y matas secas en los bordes */
export function tierra(x, z, w, d, o = {}) {
  const sd = o.seed ?? 3;
  const me = losa(x, z, w, d, matT("tierra" + (o.color ?? ""), T.tierra(o.color), 1, { bump: 2.2 }), 4, 0, 0.0, sd, o.huellas !== false ? 0.3 : 1.5, 0.07);
  if (o.huellas !== false) { // dos surcos a lo largo de x
    const p = me.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const lz = p.getZ(i); const k = Math.exp(-(((lz - 0.8) / 0.35) ** 2)) + Math.exp(-(((lz + 0.8) / 0.35) ** 2)); p.setY(i, p.getY(i) - 0.05 * k); }
    me.geometry.computeVertexNormals();
  }
  piedritas(sembrar(x, z, w, d, Math.round(w * d * 2.2), sd + 1), undefined, 0.05);
  piedritas(sembrar(x, z, w, d, Math.round(w * d * 0.25), sd + 2), ["#8f897e", "#a49d90", "#77716a"], 0.16);
  if (o.matas !== false) matas(sembrar(x, z, w, d, Math.round(w * d * 1.2), sd + 4, (px, pz) => Math.abs(pz - z) > d * 0.3 || Math.abs(pz - z) < 0.25), 0.22, ["#9a9a52", "#a8a060", "#7f8a44", "#b0a46a"], sd + 4);
}
/** arena de playa con ondas, conchas, piedrecitas, palitos y matas secas al fondo; orilla mojada si o.orilla = "+z" */
export function arena(x, z, w, d, o = {}) {
  const sd = o.seed ?? 4;
  losa(x, z, w, d, matT("arena", T.arena(o.color), 1, { bump: 0.8 }), 5, 0, 0.06, sd);
  if (o.orilla) { const m = mat("arenaMojada", () => std({ color: "#b79e70", roughness: 0.35, transparent: true, opacity: 0.55 })); const s = o.orilla === "+z" ? 1 : -1;
    const b = new THREE.Mesh(new THREE.PlaneGeometry(w, 2.2).rotateX(-Math.PI / 2), m); b.position.set(x, 0.012, z + s * (d / 2 - 1.1)); b.receiveShadow = true; PAD().add(b); }
  const cg = conchaGeo(), cm = mat("concha", () => std({ roughness: 0.6 }));
  inst(cg, cm, sembrar(x, z, w, d, Math.round(w * d * 0.35), sd + 1).map(([px, pz, rr]) => ({ x: px, y: 0.01, z: pz, ry: rr() * 6.28, s: 0.7 + rr() * 0.8, c: ["#f6efe2", "#f2c9b0", "#e8d9c0", "#f7e6d8"][Math.floor(rr() * 4)] })), { sombra: false });
  piedritas(sembrar(x, z, w, d, Math.round(w * d * 0.4), sd + 2), ["#a8a196", "#8d877d", "#c2bab0"], 0.05);
  const palo = new THREE.CylinderGeometry(0.02, 0.025, 1, 5).rotateZ(Math.PI / 2);
  inst(palo, mat("palito", () => std({ color: "#ffffff", roughness: 0.9 })), sembrar(x, z, w, d, Math.round(w * d * 0.06), sd + 3).map(([px, pz, rr]) => ({ x: px, y: 0.02, z: pz, ry: rr() * 6.28, sx: 0.3 + rr() * 0.6, c: "#b49a7a" })), { sombra: true });
  if (o.dunas !== false) matas(sembrar(x, z, w, d, Math.round(w * d * 0.5), sd + 4, (px, pz) => (pz - z) * (o.orilla === "+z" ? -1 : 1) > d * 0.25), 0.38, ["#b8b06a", "#a3a45a", "#c9bf7a"], sd + 4);
}
/** vereda de baldosas biseladas (algunas trizadas) con solera de piedra hacia +z */
export function vereda(x, z, w, d, o = {}) {
  const sd = o.seed ?? 5, B = o.baldosa ?? 0.6, rr = R(sd), y0 = o.y ?? 0.16;
  losa(x, z, w, d, mat("juntaVereda", () => std({ color: "#5e5a55" })), 2, y0 - 0.03, 0, sd);
  const cols = o.cols ?? ["#c9c3b8", "#bfb8ab", "#d2ccc0", "#b8b0a2", "#c4beb2"], list = [];
  for (let i = 0; i < Math.floor(w / B); i++) for (let j = 0; j < Math.floor((d - 0.35) / B); j++)
    list.push({ x: x - w / 2 + (i + 0.5) * B, y: y0 - 0.03 + (rr() - 0.5) * 0.012, z: z - d / 2 + (j + 0.5) * B, rx: (rr() - 0.5) * 0.02, rz: (rr() - 0.5) * 0.02, c: rr() < 0.08 ? "#a89f90" : cols[Math.floor(rr() * cols.length)] });
  inst(cajaRed(B - 0.025, 0.05, B - 0.025, 0.012, 1), matT("baldosa", T.piedra("#ffffff"), 1, { bump: 0.5 }), list, { sombra: false });
  const sol = []; for (let i = 0; i < Math.ceil(w / 1.0); i++) sol.push({ x: x - w / 2 + (i + 0.5) * 1.0, y: -0.02, z: z + d / 2 - 0.15, c: ["#9e9a92", "#a8a39a", "#938e86"][Math.floor(rr() * 3)] });
  inst(cajaRed(0.98, y0 + 0.04, 0.28, 0.03, 2), matT("solera", T.piedra("#ffffff"), 1, { bump: 0.7 }), sol, { sombra: true });
  if (o.pasto !== false) matas(sembrar(x, z, w, d, Math.round(w * d * 0.25), sd + 2), 0.08, ["#6a9a40", "#5a8a3a"], sd + 2, y0);
}
/** asfalto con grietas, parches, línea central gastada y una tapa de alcantarilla */
export function asfalto(x, z, w, d, o = {}) {
  const sd = o.seed ?? 6;
  losa(x, z, w, d, matT("asfalto", T.asfalto(), 1, { bump: 1.0, rough: 0.85 }), 5, 0, 0.0, sd);
  if (o.linea !== false) { const t = E.ctex("lineaGastada", 64, 512, (g, cw, ch) => { const r = E.rng(7); g.clearRect(0, 0, cw, ch); g.fillStyle = "#f2efe2"; for (let yy = 0; yy < ch; yy += 2) for (let xx = 0; xx < cw; xx += 2) if (r() > 0.25) g.fillRect(xx, yy, 2, 2); }, true);
    const lm = mat("lineaG", () => std({ map: t, transparent: true, roughness: 0.6, depthWrite: false })); t.repeat.set(1, 1);
    for (let k = -w / 2 + 1.5; k < w / 2 - 1; k += 4.5) { const l = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.14).rotateX(-Math.PI / 2), lm); l.position.set(x + k, 0.006, z); l.userData.nd = "hide"; PAD().add(l); } }
  if (o.alcantarilla !== false) { const t = E.ctex("alcantarilla", 256, 256, (g) => { g.fillStyle = "#3a3c40"; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.strokeStyle = "#55585e"; g.lineWidth = 8; for (let r = 30; r < 120; r += 22) { g.beginPath(); g.arc(128, 128, r, 0, 7); g.stroke(); } for (let a = 0; a < 8; a++) { g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a * 0.785) * 120, 128 + Math.sin(a * 0.785) * 120); g.stroke(); } }, false);
    const tap = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.42, 0.03, 24), [mat("alcBorde", () => std({ color: "#2e3034", metalness: 0.4, roughness: 0.5 })), mat("alcTapa", () => std({ map: t, metalness: 0.5, roughness: 0.45 })), mat("alcBorde", () => null)]);
    tap.position.set(x + w * 0.22, 0.01, z - d * 0.25); tap.receiveShadow = true; PAD().add(tap); }
}
/** tablas de madera (muelle/terraza) con separación, clavos y vigas debajo; a lo largo de x */
export function tablas(x, z, w, d, o = {}) {
  const sd = o.seed ?? 7, A = o.ancho ?? 0.2, y0 = o.y ?? 0.35, rr = R(sd), list = [], clavos = [];
  const cols = o.cols ?? ["#b8875a", "#a87a4e", "#c4956a", "#9a6e46", "#b07f52"];
  for (let j = 0; j < Math.floor(d / (A + 0.02)); j++) {
    let px = x - w / 2; const pz = z - d / 2 + j * (A + 0.02) + A / 2;
    while (px < x + w / 2 - 0.3) { const L = Math.min(x + w / 2 - px, 2.2 + rr() * 2.4); list.push({ x: px + L / 2, y: y0 - 0.045 + (rr() - 0.5) * 0.01, z: pz, sx: L - 0.02, rz: (rr() - 0.5) * 0.01, c: cols[Math.floor(rr() * cols.length)] });
      for (let k = 0.15; k < L; k += 0.9) for (const s of [-1, 1]) clavos.push({ x: px + k, y: y0 + 0.001, z: pz + s * A * 0.3, c: "#3a3530" }); px += L; }
  }
  if (E.MEJORAS.tablon) { for (let k = 0; k < 5; k++) { const [g, m] = E.MEJORAS.tablon(A, k), q = list.filter((_, i) => i % 5 === k); if (q.length) inst(g, m, q, { sombra: true }); }
    inst(new THREE.BoxGeometry(1, 0.01, 1), mat("bajoTablas", () => std({ color: "#2a1c12", roughness: 1 })), [{ x, y: y0 - 0.075, z, sx: w - 0.06, sz: d - 0.06, c: "#ffffff" }], { sombra: false }); }
  else inst(cajaRed(1, 0.045, A, 0.012, 1), matT("tabla", T.madera("#ffffff"), 1, { bump: 1.5 }), list, { sombra: true });
  inst(new THREE.CylinderGeometry(0.012, 0.012, 0.004, 6), mat("clavo", () => std({ metalness: 0.6, roughness: 0.4 })), clavos, { sombra: false });
  if (o.pilotes !== false) { const pil = []; for (let k = -w / 2 + 0.3; k <= w / 2; k += 2.4) for (const s of [-1, 1]) pil.push({ x: x + k, y: -1.5, z: z + s * (d / 2 - 0.15), sy: y0 + 1.5, c: "#7a5a3c" });
    inst(new THREE.CylinderGeometry(0.13, 0.15, 1, 8).translate(0, 0.5, 0), matT("pilote", T.corteza("#ffffff"), 1), pil); }
}
/** pedregal: grava fina, piedras medianas y rocas con musgo, matas entre medio */
export function pedregal(x, z, w, d, o = {}) {
  const sd = o.seed ?? 8;
  losa(x, z, w, d, matT("grava", T.tierra("#857a6c"), 1, { bump: 2.4 }), 3, 0, 0.08, sd);
  piedritas(sembrar(x, z, w, d, Math.round(w * d * 6), sd + 1), ["#8c867c", "#a29a8e", "#6f6a62", "#b4ab9c"], 0.045);
  piedritas(sembrar(x, z, w, d, Math.round(w * d * 0.6), sd + 2), ["#8c867c", "#9a9286", "#7a746c"], 0.18);
  rocas(sembrar(x, z, w, d, Math.max(2, Math.round(w * d * 0.03)), sd + 3).map(([px, pz, rr]) => [px, pz, 0.5 + rr() * 0.9]), sd + 3, true);
  matas(sembrar(x, z, w, d, Math.round(w * d * 0.8), sd + 4), 0.24, ["#6a8a3a", "#7a9a46", "#8a9a52"], sd + 4);
}

// ================================================================== OBJETOS
const ROCAS = new Map();
/** varias rocas (cada una distinta), con musgo encima si musgo = true. pts = [[x, z, radio], ...] */
export function rocas(pts, seed = 1, musgo = false, col = "#8f8a82") {
  const geos = [0, 1, 2, 3].map((k) => { const key = "r" + ((seed + k) % 7); if (!ROCAS.has(key)) ROCAS.set(key, rocaGeo((seed + k) % 7 + 1, 2, 0.72)); return ROCAS.get(key); });
  const t = T.piedra("#ffffff"), m = mat("roca", () => std({ map: t.map, bumpMap: t.bump, bumpScale: 2, vertexColors: true, flatShading: true, roughness: 0.95 }));
  const rr = R(seed), grupos = [[], [], [], []], cols = [col, E.shadeHex(col, 0.88), E.shadeHex(col, 1.08)];
  pts.forEach(([px, pz, r], i) => grupos[i % 4].push({ x: px, y: r * 0.18, z: pz, ry: rr() * 6.28, sx: r * (0.9 + rr() * 0.3), sy: r * (0.8 + rr() * 0.4), sz: r * (0.8 + rr() * 0.3), c: cols[Math.floor(rr() * 3)] }));
  const out = grupos.map((L, k) => inst(geos[k], m, L));
  if (musgo) { const mm = mat("musgoRoca", () => { const tm = T.musgo(); return std({ map: tm.map, bumpMap: tm.bump, bumpScale: 2, flatShading: true }); });
    grupos.forEach((L, k) => inst(geos[k], mm, L.map((q) => ({ ...q, y: q.y + q.sy * 0.12, sx: q.sx * 0.86, sy: q.sy * 0.75, sz: q.sz * 0.86, c: "#ffffff" })), { sombra: false })); }
  return out;
}
export const roca = (x, z, r = 1, seed = 1, musgo = false, col) => rocas([[x, z, r]], seed, musgo, col);
// hojas sueltas (hexágonos) sobre la superficie de los racimos: lo que da el aspecto "frondoso" de cerca
const HOJA = (() => { const g = new THREE.CircleGeometry(0.5, 6); g.scale(0.78, 1, 1); g.translate(0, 0.32, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -0.18 * p.getY(i) ** 2); g.computeVertexNormals(); return g; })();
const Z3 = new THREE.Vector3(0, 0, 1), V3 = new THREE.Vector3(), Q3 = new THREE.Quaternion(), Q4 = new THREE.Quaternion();
/** racimos = [{geo, cx, cy, cz}] ya ubicados; reparte n hojas por racimo, más claras arriba y más oscuras abajo */
function hojitas(padre, racimos, n, tam, seed, cols) {
  const rr = R(seed + 77), L = [];
  for (const rc of racimos) {
    const p = rc.geo.attributes.position;
    for (let k = 0; k < n; k++) {
      const i = Math.floor(rr() * p.count), px = p.getX(i), py = p.getY(i), pz = p.getZ(i);
      V3.set(px - rc.cx, (py - rc.cy) * 1.2, pz - rc.cz).normalize();
      if (V3.y < -0.55 && rr() < 0.7) continue; // pocas hojas abajo
      Q3.setFromUnitVectors(Z3, V3); Q4.setFromAxisAngle(Z3, rr() * 6.28); Q3.multiply(Q4);
      Q4.setFromEuler(new THREE.Euler((rr() - 0.5) * 0.9, (rr() - 0.5) * 0.9, 0)); Q3.multiply(Q4);
      const up = V3.y * 0.6 + (py - rc.cy0) / rc.alto * 0.5 + (rr() - 0.5) * 0.35;
      const set = up > 0.45 ? cols[0] : up > -0.05 ? cols[1] : cols[2];
      const o = 0.02 + rr() * 0.1; L.push({ x: px + V3.x * o, y: py + V3.y * o, z: pz + V3.z * o, q: Q3.clone(), s: tam * (0.7 + rr() * 0.6), c: set[Math.floor(rr() * set.length)] });
    }
  }
  const m = swayMat("hoja", { side: THREE.DoubleSide, roughness: 0.65 }, 1, 0.025, 1);
  return inst(HOJA, m, L, { sombra: true, padre });
}
const HOJAS_COL = [["#a8d64e", "#b9e05e", "#98cc46", "#c6e46c", "#8cc23f"], ["#7cba40", "#89c447", "#6fae3a", "#94c84a"], ["#5c9c38", "#68a83e", "#548f34", "#72b044"]];
/** racimo grumoso (base oscura de la copa) */
function racimoGeo(seed, k, cx, cy, cz, aplast = 0.9) { const g = rocaGeo(seed, 2, aplast); g.scale(k, k * 0.85, k); g.translate(cx, cy, cz); return g; }
/** cilindro de a hasta b (ramas) */
function palo(a, b, r0, r1, m, padre, seg = 7) {
  const d = new THREE.Vector3().subVectors(b, a), L = d.length(), g = new THREE.CylinderGeometry(r1, r0, L, seg, 1).translate(0, L / 2, 0);
  { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1.5, uv.getY(i) * L * 0.8); }
  const me = new THREE.Mesh(g, m); me.position.copy(a); me.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); padre.add(me); return me;
}
/** arbusto: racimos con relieve cubiertos de hojas sueltas, y algunas florcitas (o.flores = false para sacarlas) */
export function arbusto(x, z, s = 1, seed = 1, o = {}) {
  const gr = new THREE.Group(); gr.position.set(x, (o.y ?? 0) + altY(x, z), z); gr.scale.setScalar(s); gr.rotation.y = h2(seed, 3, 1) * 6;
  const rr = R(seed + 300), parts = [], rac = [];
  for (let i = 0; i < 6; i++) { const a = rr() * 6.28, r = i ? 0.35 + rr() * 0.25 : 0, k = 0.45 + rr() * 0.25, cx = Math.cos(a) * r, cy = 0.42 + rr() * 0.25, cz = Math.sin(a) * r;
    const g = racimoGeo(seed + i, k, cx, cy, cz, 1); parts.push(g); rac.push({ geo: g, cx, cy, cz, cy0: 0.1, alto: 1.0 }); }
  const col = o.color ?? ["#4c8434", "#548c38", "#467c30"][seed % 3], t = T.hojas(col);
  gr.add(new THREE.Mesh(mergeGeometries(parts), mat("arbusto" + col, () => std({ map: t.map, bumpMap: t.bump, bumpScale: 3, vertexColors: true, roughness: 0.85 }))));
  hojitas(gr, rac, o.hojas ?? 260, 0.1, seed, o.hojasCol ?? HOJAS_COL);
  E.add(gr, PAD());
  if (o.flores !== false) flores(sembrar(x, z, 1.3 * s, 1.3 * s, 8, seed + 9), o.floresCol ?? ["#ffffff", "#f1948a", "#f4d03f"], 0.62 * s);
  return gr;
}
/** árbol frondoso: tronco curvo con raíces y corteza estriada, ramas hasta cada racimo, copa grumosa oscura cubierta de
 *  cientos de hojas claras que se mecen. o.alto (tronco, 3.2), o.copa (ancho, 1), o.hojas (por racimo, 90), o.color (copa) */
export function arbol(x, z, s = 1, seed = 1, o = {}) {
  const gr = new THREE.Group(); gr.position.set(x, (o.y ?? 0) + altY(x, z), z); gr.rotation.y = h2(seed, 1, 2) * 6; gr.scale.setScalar(s);
  const rr = R(seed + 500), ct = T.corteza(o.corteza ?? "#6e6052"), tm = mat("tronco" + (o.corteza ?? ""), () => std({ map: ct.map, bumpMap: ct.bump, bumpScale: 4 }));
  const H = o.alto ?? 3.2, lean = (rr() - 0.5) * 0.5, CW = o.copa ?? 1;
  // tronco: cilindro con muchos anillos, curvado, con estrías y raíces (lóbulos abajo)
  const tg = new THREE.CylinderGeometry(0.2, 0.3, H, 14, 10, true).translate(0, H / 2, 0), p = tg.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)), r = Math.hypot(p.getX(i), p.getZ(i));
    const k = 1 + 0.9 * Math.exp(-y * 3.2) * (0.6 + 0.4 * Math.sin(a * 5 + seed)) + 0.05 * Math.sin(a * 11 + y * 2);
    p.setXYZ(i, Math.cos(a) * r * k + lean * (y / H) ** 2, y, Math.sin(a) * r * k); }
  tg.computeVertexNormals(); { const uv = tg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 3, uv.getY(i) * H * 0.8); }
  gr.add(new THREE.Mesh(tg, tm));
  // copa: racimos alrededor de la punta + ramas
  const top = new THREE.Vector3(lean, H, 0), parts = [], rac = [], n = o.racimos ?? 9;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.28 + rr() * 0.5, alto = i < 2, r = (alto ? rr() * 0.5 : 1.1 + rr() * 0.9) * CW, k = (0.75 + rr() * 0.6) * (alto ? 1.15 : 1) * Math.sqrt(CW);
    const cx = lean + Math.cos(a) * r, cy = H + (alto ? 1.7 + rr() * 0.5 : -0.1 + rr() * 1.5), cz = Math.sin(a) * r;
    const g = racimoGeo(seed * 3 + i, k, cx, cy, cz, 0.85); parts.push(g); rac.push({ geo: g, cx, cy, cz, cy0: H - 0.4, alto: 2.6 });
    const from = new THREE.Vector3(lean * (0.7 + rr() * 0.2), H * (0.72 + rr() * 0.2), 0);
    palo(from, new THREE.Vector3(cx * 0.8, cy - 0.2, cz * 0.8), 0.1, 0.04, tm, gr);
  }
  palo(new THREE.Vector3(lean * 0.9, H * 0.9, 0), top.clone().setY(H + 0.9), 0.13, 0.06, tm, gr);
  const col = o.color ?? ["#5a9640", "#62a044", "#548c3c"][seed % 3], t = T.hojas(col);
  const copa = new THREE.Mesh(mergeGeometries(parts), mat("copa" + col, () => std({ map: t.map, bumpMap: t.bump, bumpScale: 3, vertexColors: true, roughness: 0.85 })));
  gr.add(copa);
  hojitas(gr, rac, o.hojas ?? 900, 0.13, seed, o.hojasCol ?? HOJAS_COL);
  E.add(gr, PAD()); return gr;
}
/** cerco: o.tipo "tablas" (postes con 2 travesaños) o "alambre" (postes rústicos y 4 hebras de alambre de púas, como en el campo) */
export function cerco(x0, z0, x1, z1, o = {}) {
  const L = Math.hypot(x1 - x0, z1 - z0), alambre = o.tipo === "alambre", n = Math.max(1, Math.round(L / (o.paso ?? (alambre ? 3 : 2)))), yaw = Math.atan2(-(z1 - z0), x1 - x0), t = T.madera("#ffffff");
  const m = mat("cerco", () => std({ map: t.map, bumpMap: t.bump, bumpScale: 1.5 })), rr = R(Math.round(x0 * 7 + z0)), col = o.color ?? (alambre ? "#6e5a46" : "#9a7650"), postes = [], trav = [];
  for (let i = 0; i <= n; i++) { const u = i / n; postes.push({ x: E.lerp(x0, x1, u), y: 0, z: E.lerp(z0, z1, u), ry: yaw + (rr() - 0.5) * 0.4, rx: (rr() - 0.5) * 0.06, rz: (rr() - 0.5) * 0.06, c: E.shadeHex(col, 0.85 + rr() * 0.3) }); }
  if (alambre) {
    const pg = new THREE.CylinderGeometry(0.055, 0.07, 1.35, 7, 3).translate(0, 0.62, 0); { const p = pg.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + 0.12 * Math.sin(p.getY(i) * 9 + p.getX(i) * 20); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } pg.computeVertexNormals(); }
    inst(pg, m, postes);
    const dx = (x1 - x0) / n, dz = (z1 - z0) / n, seg = Math.hypot(dx, dz), wires = [], puas = [];
    for (let i = 0; i < n; i++) for (const yy of [0.38, 0.65, 0.92, 1.18]) {
      const cx = x0 + dx * (i + 0.5), cz = z0 + dz * (i + 0.5);
      wires.push({ x: cx, y: yy - 0.02, z: cz, ry: yaw, sx: seg, c: "#8a8c90" });
      for (let k = 0.15; k < seg; k += 0.3) puas.push({ x: x0 + dx * i + (dx / seg) * k, y: yy, z: z0 + dz * i + (dz / seg) * k, ry: yaw + rr() * 3, rx: rr() * 3, c: "#7a7c80" });
    }
    const wm = mat("alambre", () => std({ metalness: 0.7, roughness: 0.35 }));
    inst(new THREE.CylinderGeometry(0.006, 0.006, 1, 4).rotateZ(Math.PI / 2), wm, wires, { sombra: true });
    const pua = mergeGeometries([new THREE.BoxGeometry(0.06, 0.006, 0.006), new THREE.BoxGeometry(0.006, 0.06, 0.006).rotateX(0.6)]);
    inst(pua, wm, puas, { sombra: false });
    return;
  }
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; for (const yy of [0.45, 0.85]) trav.push({ x: E.lerp(x0, x1, u), y: yy, z: E.lerp(z0, z1, u), ry: yaw, sx: L / n + 0.2, rz: (rr() - 0.5) * 0.04, c: E.shadeHex(col, 0.95 + rr() * 0.15) }); }
  const pg = cajaRed(0.12, 1.15, 0.12, 0.02, 1); { const p = pg.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 1.1) p.setY(i, 1.1 + (0.06 - Math.max(Math.abs(p.getX(i)), Math.abs(p.getZ(i)))) * 1.6); pg.computeVertexNormals(); }
  inst(pg, m, postes); inst(cajaRed(1, 0.1, 0.04, 0.012, 1).translate(0, -0.05, 0), m, trav);
}
/** barril de duelas con zunchos */
export function barril(x, z, s = 1, yaw = 0, y = 0) {
  if (E.MEJORAS.obj) return E.MEJORAS.obj.barril({ x, y, z, yaw, s, padre: PAD() });
  const pts = []; for (let i = 0; i <= 10; i++) { const v = i / 10; pts.push(new THREE.Vector2(0.3 + 0.06 * Math.sin(v * Math.PI), v * 0.9)); }
  const t = E.ctex("duelas", 256, 128, (g, w, h) => { const r = E.rng(3); for (let i = 0; i < 16; i++) { g.fillStyle = E.shadeHex("#9a6a40", 0.85 + r() * 0.3); g.fillRect(i * 16, 0, 16, h); g.fillStyle = "#4a3220"; g.fillRect(i * 16, 0, 2, h); } }, true);
  const gr = new THREE.Group(); gr.position.set(x, y, z); gr.rotation.y = yaw; gr.scale.setScalar(s);
  gr.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 24), mat("barril", () => std({ map: t, roughness: 0.8 }))));
  const tapa = new THREE.Mesh(new THREE.CircleGeometry(0.3, 24).rotateX(-Math.PI / 2), mat("barrilTapa", () => std({ map: T.madera("#ffffff").map, color: "#b0805a" }))); tapa.position.y = 0.89; gr.add(tapa);
  for (const v of [0.12, 0.42, 0.78]) { const r = 0.3 + 0.06 * Math.sin(v / 0.9 * Math.PI); const z2 = new THREE.Mesh(new THREE.TorusGeometry(r + 0.008, 0.014, 6, 28).rotateX(Math.PI / 2), mat("zuncho", () => std({ color: "#3a3a3e", metalness: 0.6, roughness: 0.45 }))); z2.position.y = v; gr.add(z2); }
  E.add(gr, PAD()); return gr;
}
/** caja de madera con marco y tablas */
export function caja(x, z, s = 1, yaw = 0, y = 0, col = "#b88a5a", texto = null) {
  if (E.MEJORAS.obj) return E.MEJORAS.obj.cajon({ x, y, z, yaw, s, padre: PAD(), w: 0.72, h: 0.7, d: 0.72, color: col, texto, seed: Math.round((x + z) * 10) });
  const gr = new THREE.Group(); gr.position.set(x, y, z); gr.rotation.y = yaw; gr.scale.setScalar(s);
  const t = T.madera("#ffffff"), m = std({ map: t.map, bumpMap: t.bump, bumpScale: 1.5, color: col });
  const cuerpo = new THREE.Mesh(cajaRed(0.7, 0.7, 0.7, 0.02, 1), m); gr.add(cuerpo);
  const mo = std({ map: t.map, color: E.shadeHex(col, 0.75) });
  for (const [w, h, d, px, py, pz] of [[0.74, 0.08, 0.08, 0, 0.66, 0.33], [0.74, 0.08, 0.08, 0, 0, 0.33], [0.08, 0.74, 0.08, 0.33, 0, 0.33], [0.08, 0.74, 0.08, -0.33, 0, 0.33],
    [0.74, 0.08, 0.08, 0, 0.66, -0.33], [0.74, 0.08, 0.08, 0, 0, -0.33], [0.08, 0.74, 0.08, 0.33, 0, -0.33], [0.08, 0.74, 0.08, -0.33, 0, -0.33]]) { const b = new THREE.Mesh(cajaRed(w, h, d, 0.015, 1), mo); b.position.set(px, py, pz); gr.add(b); }
  if (texto) { // letras estampadas con plantilla (algo gastadas)
    const tt = E.ctex("estampa" + texto, 512, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "rgba(40,28,20,0.85)"; g.font = "bold 92px Impact, 'Arial Black', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText(texto, w / 2, h / 2, w * 0.92); g.globalCompositeOperation = "destination-out"; const r = E.rng(texto.length); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${0.3 + r() * 0.7})`; g.fillRect(r() * w, r() * h, 2 + r() * 5, 2 + r() * 4); } }, false);
    const dm = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.28), std({ map: tt, transparent: true, depthWrite: false, roughness: 0.9 })); dm.position.set(0, 0.36, 0.352); dm.userData.nd = "hide"; gr.add(dm);
  } else { const dg = new THREE.Mesh(cajaRed(0.9, 0.07, 0.03, 0.01, 1), mo); dg.rotation.z = 0.78; dg.position.set(0, 0.32, 0.36); gr.add(dg); }
  E.add(gr, PAD()); return gr;
}
/** tronco caído con corteza */
export function tronco(x, z, L = 2, r = 0.22, yaw = 0) {
  const ct = T.corteza("#7a5a3a"), m = mat("troncoC", () => std({ map: ct.map, bumpMap: ct.bump, bumpScale: 3 }));
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.1, L, 10, 2).rotateZ(Math.PI / 2), [m, mat("anillos", () => std({ color: "#c9a77a" })), mat("anillos", () => null)]);
  tr.position.set(x, r * 0.9, z); tr.rotation.y = yaw; E.add(tr, PAD()); return tr;
}
/** charco que refleja el cielo */
export function charco(x, z, r = 0.8, seed = 1) {
  const sh = new THREE.Shape(); for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2, k = r * (0.75 + 0.4 * vn(Math.cos(a) * 2 + seed, Math.sin(a) * 2, seed)); i ? sh.lineTo(Math.cos(a) * k, Math.sin(a) * k) : sh.moveTo(Math.cos(a) * k, Math.sin(a) * k); }
  const me = new THREE.Mesh(new THREE.ShapeGeometry(sh, 24).rotateX(-Math.PI / 2), mat("charco", () => std({ color: "#5a6a78", roughness: 0.05, metalness: 0.6 }))); me.position.set(x, 0.012, z); me.receiveShadow = true; PAD().add(me); return me;
}

// ================================================================== CAMINOS, VÍA DE TREN, PAREDES DE ROCA, LUCES
/** línea pintada gastada (plano sobre el suelo); continua o segmentada */
function lineaPintada(x0, x1, z, ancho, y, color, seg = null) {
  const t = E.ctex("pintura" + color, 64, 512, (g, cw, ch) => { const r = E.rng(9); g.clearRect(0, 0, cw, ch); g.fillStyle = color; for (let yy = 0; yy < ch; yy += 2) for (let xx = 0; xx < cw; xx += 2) if (r() > 0.18) g.fillRect(xx, yy, 2, 2); }, true);
  const m = mat("pint" + color, () => std({ map: t, transparent: true, roughness: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  const piezas = seg ? [] : [[x0, x1]]; if (seg) for (let k = x0; k < x1; k += seg[0] + seg[1]) piezas.push([k, Math.min(x1, k + seg[0])]);
  for (const [a, b] of piezas) { const l = new THREE.Mesh(new THREE.PlaneGeometry(b - a, ancho).rotateX(-Math.PI / 2), m); l.position.set((a + b) / 2, y, z); l.receiveShadow = true; l.userData.nd = "hide"; PAD().add(l); }
}
/** carretera a lo largo de x: asfalto con áridos, líneas blancas de borde y central segmentada (Chile) o o.centro = "doble"
 *  (amarilla), bermas de grava con piedrecitas y pasto que se mete en el borde. ancho = calzada (7 m). */
export function camino(x, z, largo, ancho = 7, o = {}) {
  const sd = o.seed ?? 11, B = o.berma ?? 1.4, x0 = x - largo / 2, x1 = x + largo / 2;
  losa(x, z, largo, ancho, matT("asfaltoC", T.asfalto(), 1, { bump: 1.2, rough: 0.82 }), 3.5, 0.03, 0.0, sd);
  for (const sgn of [-1, 1]) {
    losa(x, z + sgn * (ancho / 2 + B / 2), largo, B, matT("berma", T.grava("#9a8e80"), 1, { bump: 2 }), 1.6, 0.0, 0.02, sd + sgn);
    piedritas(sembrar(x, z + sgn * (ancho / 2 + B / 2), largo, B, Math.round(largo * B * 14), sd + 2 + sgn), ["#9a948a", "#7d7870", "#b0a898", "#857a6c"], 0.05);
    lineaPintada(x0, x1, z + sgn * (ancho / 2 - 0.22), 0.13, 0.036, "#f4f1e6");
    matas(sembrar(x, z + sgn * (ancho / 2 + B - 0.1), largo, 0.5, Math.round(largo * 4), sd + 5 + sgn), 0.26, PASTOS, sd + 5);
  }
  if (o.centro === "doble") { lineaPintada(x0, x1, z - 0.09, 0.1, 0.036, "#f2c230"); lineaPintada(x0, x1, z + 0.09, 0.1, 0.036, "#f2c230"); }
  else if (o.centro !== false) lineaPintada(x0, x1, z, 0.12, 0.036, "#f4f1e6", [3, 9]);
  // basuritas/manchas de aceite que dan escala
  const mm = mat("mancha", () => std({ color: "#2a2b2e", transparent: true, opacity: 0.35, depthWrite: false, roughness: 0.4 }));
  const rr = R(sd + 9); for (let i = 0; i < largo / 6; i++) { const mc = new THREE.Mesh(new THREE.CircleGeometry(0.25 + rr() * 0.4, 12).rotateX(-Math.PI / 2), mm); mc.scale.set(1.6, 1, 1); mc.position.set(x0 + rr() * largo, 0.034, z + (rr() - 0.5) * ancho * 0.6); mc.userData.nd = "hide"; PAD().add(mc); }
}
/** vía de tren a lo largo de x: terraplén de balasto (miles de piedras), durmientes de madera, rieles de acero con
 *  trocha ancha chilena (1,676 m) y placas. o.y = altura del terraplén (0.35). */
export function via(x, z, largo, o = {}) {
  const sd = o.seed ?? 12, rr = R(sd), y0 = o.y ?? 0.35, top = 3.0, bot = 4.4, x0 = x - largo / 2;
  const sh = new THREE.Shape([new THREE.Vector2(-bot / 2, 0), new THREE.Vector2(bot / 2, 0), new THREE.Vector2(top / 2, y0), new THREE.Vector2(-top / 2, y0)]);
  const tg = new THREE.ExtrudeGeometry(sh, { depth: largo, bevelEnabled: false }); tg.rotateY(Math.PI / 2); tg.translate(x0, 0, z);
  { const p = tg.attributes.position, uv = tg.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 1.4, (p.getZ(i) + p.getY(i)) / 1.4); }
  const bal = new THREE.Mesh(tg, matT("balasto", T.grava("#8e857b"), 1, { bump: 2.5 })); E.add(bal, PAD());
  const G = o.trocha ?? 1.676, durm = [], placas = [];
  for (let k = 0.3; k < largo; k += 0.62) { const px = x0 + k + (rr() - 0.5) * 0.03; durm.push({ x: px, y: y0 - 0.06, z, ry: (rr() - 0.5) * 0.03, c: E.shadeHex("#857c72", 0.8 + rr() * 0.35) });
    for (const sg of [-1, 1]) placas.push({ x: px, y: y0 + 0.09, z: z + sg * G / 2, c: "#4a4440" }); }
  inst(cajaRed(0.24, 0.16, 2.6, 0.02, 1), matT("durmiente", T.madera("#ffffff"), 1, { bump: 2 }), durm);
  inst(new THREE.BoxGeometry(0.3, 0.02, 0.36), mat("placa", () => std({ metalness: 0.5, roughness: 0.6 })), placas, { sombra: false });
  // riel: perfil en I extruido
  const rp = new THREE.Shape(); [[-0.075, 0], [0.075, 0], [0.075, 0.012], [0.012, 0.03], [0.012, 0.11], [0.036, 0.12], [0.036, 0.155], [-0.036, 0.155], [-0.036, 0.12], [-0.012, 0.11], [-0.012, 0.03], [-0.075, 0.012]].forEach(([a, b], i) => (i ? rp.lineTo(a, b) : rp.moveTo(a, b)));
  const rm = [mat("rielCara", () => std({ color: "#d4d2cc", metalness: 0.8, roughness: 0.3 })), mat("riel", () => std({ color: "#857e78", metalness: 0.6, roughness: 0.5 }))];
  for (const sg of [-1, 1]) { const g = new THREE.ExtrudeGeometry(rp, { depth: largo, bevelEnabled: false }); g.rotateY(Math.PI / 2); const r = new THREE.Mesh(g, rm); r.position.set(x0, y0 + 0.1, z + sg * G / 2); E.add(r, PAD());
    const brillo = new THREE.Mesh(new THREE.PlaneGeometry(largo, 0.06).rotateX(-Math.PI / 2), rm[0]); brillo.position.set(x, y0 + 0.1 + 0.156, z + sg * G / 2); E.add(brillo, PAD()); }
  // piedras del balasto encima y desparramadas a los lados
  const pc = ["#8c867c", "#a29a8e", "#6f6a62", "#b4ab9c", "#94796a", "#7e8086"];
  piedritas(sembrar(x, z, largo, top, Math.round(largo * top * 55), sd + 1), pc, 0.08, y0 - 0.03);
  piedritas(sembrar(x, z, largo, bot + 2.5, Math.round(largo * 6), sd + 2, (px, pz) => Math.abs(pz - z) > top / 2 + 0.2), pc, 0.06);
}
/** pared de roca (mina, quebrada, cañón) mirando a +z desde (x, 0, z): facetas, grietas y, si o.estratos, franjas de colores
 *  como los cerros del norte. o.yaw gira la pared, o.color la roca, o.prof cuánto sobresalen las facetas (0.6). */
export function paredRoca(x, z, w, h, o = {}) {
  const sd = o.seed ?? 13, base = o.color ?? "#b07a4a", c0 = hex(base), est = o.estratos;
  const key = "pared" + base + (est ? est.join("") : "") + sd;
  const t = texPar(key, 512, (u, v) => {
    const n = fbmT(u, v, 3, 5, sd), cr = fbmT(u, v, 4, 4, sd + 3), cr2 = fbmT(u, v, 7, 3, sd + 5);
    let c = mix(c0, [c0[0] * 0.72, c0[1] * 0.68, c0[2] * 0.64], n);
    if (est) { const bv = v * 9 + 0.08 * Math.sin(u * 6.28 * 3) + 0.25 * (n - 0.5), b = bv - Math.floor(bv), i = Math.floor(bv) % est.length; c = mix(hex(est[(i + est.length) % est.length]), c, 0.2 + n * 0.25); if (b < 0.05) c = mix(c, [c[0] * 0.62, c[1] * 0.58, c[2] * 0.55], 0.55); }
    const g1 = Math.abs(cr - 0.5) < 0.006, g2 = Math.abs(cr2 - 0.5) < 0.004;
    if (g1 || g2) c = mix(c, [c0[0] * 0.3, c0[1] * 0.26, c0[2] * 0.22], g1 ? 0.85 : 0.6);
    else if (Math.abs(cr - 0.5) < 0.014) c = mix(c, [Math.min(255, c[0] * 1.2), Math.min(255, c[1] * 1.18), Math.min(255, c[2] * 1.15)], 0.5); // canto claro junto a la grieta
    return [...c, n * 0.7 + (g1 || g2 ? -0.4 : 0) + 0.3];
  });
  const nx = Math.round(w * 3), ny = Math.round(h * 3), g = new THREE.PlaneGeometry(w, h, nx, ny).translate(0, h / 2, 0), p = g.attributes.position, P = o.prof ?? 0.6;
  for (let i = 0; i < p.count; i++) { const px = p.getX(i), py = p.getY(i);
    const capa = est ? py / 6 * 9 : 0, esc = est ? 0.35 * Math.floor(capa) + 0.35 * E.smooth((capa - Math.floor(capa)) * 6) : 0; // cornisas: cada capa sobresale un poco
    const d = P * (vn(px / 2.2, py / 2.2, sd) * 0.7 + vn(px / 0.8, py / 0.8, sd + 1) * 0.3) * (est ? 0.5 : 1) - (est ? esc * 0.25 : 0);
    p.setZ(i, d * (py < 0.05 ? 0.3 : 1)); }
  g.computeVertexNormals();
  const uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 6, p.getY(i) / 6);
  const me = new THREE.Mesh(g, std({ map: t.map, bumpMap: t.bump, bumpScale: 3, flatShading: true, roughness: 0.95 })); me.position.set(x, o.y ?? 0, z); me.rotation.y = o.yaw ?? 0; E.add(me, PAD());
  if (o.piedras !== false) { const a = o.yaw ?? 0, cs = Math.cos(a), sn = Math.sin(a);
    const pts = sembrar(0, 0.9, w, 1.8, Math.round(w * 4), sd + 4).map(([lx, lz, rr]) => [x + lx * cs + lz * sn, z - lx * sn + lz * cs, rr]);
    piedritas(pts, [E.shadeHex(base, 0.8), E.shadeHex(base, 1.0), E.shadeHex(base, 0.65)], 0.12); }
  return me;
}
/** farol a parafina (de mina o de campo) que brilla y alumbra alrededor; colgado si o.colgado */
export function linterna(x, y, z, o = {}) {
  if (E.MEJORAS.obj) { const G = E.MEJORAS.obj.farolParafina({ x, y, z, s: (o.s ?? 1) * 1.05, yaw: (x * 7 + z * 3) % 3, color: o.color, padre: PAD() });
    E.luz(x, y + 0.13 * (o.s ?? 1), z, "#ffb35a", o.I ?? 22, o.dist ?? 9, { flicker: true, siempre: !!o.siempre }); return G; }
  const gr = new THREE.Group(); gr.position.set(x, y, z); gr.scale.setScalar(o.s ?? 1);
  const metal = mat("linMetal", () => std({ color: o.color ?? "#8e2a22", metalness: 0.5, roughness: 0.45 })), osc = mat("linOsc", () => std({ color: "#2a2624", metalness: 0.6, roughness: 0.5 }));
  const vid = E.brillo("#ffd58a", 4.5, !!o.siempre, "#e9dcc2");
  const B = (geo, m, py) => { const me = new THREE.Mesh(geo, m); me.position.y = py; gr.add(me); return me; };
  B(new THREE.CylinderGeometry(0.09, 0.1, 0.05, 16), metal, 0.025);
  B(new THREE.CylinderGeometry(0.065, 0.065, 0.16, 16), vid, 0.13).castShadow = false;
  for (let i = 0; i < 4; i++) { const v = B(new THREE.CylinderGeometry(0.006, 0.006, 0.17, 4), osc, 0.13); const a = i * Math.PI / 2 + 0.4; v.position.x = Math.cos(a) * 0.072; v.position.z = Math.sin(a) * 0.072; }
  B(new THREE.ConeGeometry(0.095, 0.07, 16), metal, 0.245); B(new THREE.CylinderGeometry(0.02, 0.025, 0.04, 8), metal, 0.3);
  const asa = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.006, 6, 20, Math.PI), osc); asa.position.y = 0.3; gr.add(asa);
  E.add(gr, PAD());
  E.luz(x, y + 0.13 * (o.s ?? 1), z, "#ffb35a", o.I ?? 22, o.dist ?? 9, { flicker: true, siempre: !!o.siempre });
  return gr;
}

// E.tree("redondo" | "arbusto") usa estas versiones en el look suave (así mejoran también las historias que ya existen)
E.MEJORAS.tree = (x, z, s, kind, seed, y) => kind === "redondo" ? arbol(x, z, s * 0.78, seed, { y, hojas: 260, racimos: 7 })
  : kind === "arbusto" ? arbusto(x, z, s * 0.9, seed, { y, hojas: 120, flores: false }) : null;

// ================================================================== CASA CON DETALLE (pueblo chileno)
const tingladoT = () => texPar("tinglado", 256, (u, v) => { // tablas horizontales traslapadas (casa de madera), tono blanco que tiñe el color
  const b = (v * 8) % 1, n = fbmT(u, v, 8, 3, 91), veta = fbmT(u * 0.3, v * 8, 4, 2, 92);
  let k = 0.9 + 0.1 * n - 0.05 * veta; if (b > 0.86) k *= 0.55 + 0.3 * (1 - (b - 0.86) / 0.14); else if (b < 0.1) k *= 1.08;
  const c = Math.min(255, 255 * k); return [c, c, c, b > 0.86 ? 0.1 : 0.55 + 0.4 * (1 - b)];
});
const estucoT = () => texPar("estuco", 256, (u, v) => { const n = fbmT(u, v, 6, 5, 95), s = h2(Math.floor(u * 120), Math.floor(v * 120), 96); let k = 0.92 + 0.08 * n; if (s > 0.97) k *= 0.88; const c = 255 * k; return [c, c, c, n]; });
/** casa de pueblo con detalle: tablas traslapadas o estuco, zócalo, esquineros, ventanas con marco, cruceta, alféizar y
 *  postigos, jardinera con flores, puerta con peldaño y farolito, techo de tejas con alero y cumbrera, canaleta y chimenea.
 *  De noche se encienden algunas ventanas y el farolito. El frente mira a +z (antes de girar con yaw). */
export function casa(x, z, w = 6, d = 5, h = 3.2, wall = "#f1e4c8", roof = "#b4533a", yaw = 0, y = 0, seed = 1, o = {}) {
  const rr = R(seed + 900), gr = new THREE.Group(); gr.position.set(x, y, z); gr.rotation.y = yaw;
  const GE = new Map(), put = (m, g) => { g = g.index ? g.toNonIndexed() : g; if (!GE.has(m)) GE.set(m, []); GE.get(m).push(g); };
  const caja = (m, bw, bh, bd, px, py, pz) => put(m, new THREE.BoxGeometry(bw, bh, bd).translate(px, py, pz));
  const tipo = o.tipo ?? (seed % 3 === 2 ? "estuco" : "tablas"), tt = tipo === "tablas" ? tingladoT() : estucoT();
  const TRIM = ["#f4f1e8", "#f4f1e8", "#2f3a46", "#5a3a26"][seed % 4], POST = ["#2f6f5a", "#3a5f9a", "#8a2a2a", "#e9e2d0", "#2a2a2e"][Math.floor(rr() * 5)];
  const mW = mat("casaW" + wall + tipo, () => std({ map: tt.map, bumpMap: tt.bump, bumpScale: tipo === "tablas" ? 2.5 : 0.8, color: wall }));
  const mT = mat("trim" + TRIM, () => std({ color: TRIM, roughness: 0.7 })), mP = mat("post" + POST, () => std({ color: POST, roughness: 0.75 }));
  const mZ = mat("zocalo", () => { const t = T.piedra("#ffffff"); return std({ map: t.map, bumpMap: t.bump, bumpScale: 1, color: "#8f8a84" }); });
  const mV = mat("vidrio", () => std({ color: "#25323f", roughness: 0.15, metalness: 0.4 }));
  const mVL = mat("vidrioLuz", () => E.emisivo(std({ color: "#3a3428", emissive: "#ffc874", emissiveIntensity: 0, roughness: 0.3 }), 1.4));
  const mR = mat("techo" + roof, () => std({ map: E.PAINT.roof(roof), roughness: 0.8 })), mRc = mat("cumbre" + roof, () => std({ color: E.shadeHex(roof, 0.7), roughness: 0.8 }));
  // muros + frontones
  put(mW, E.tboxGeo(w, h, d, 2).translate(0, h / 2, 0));
  const rh = o.pendiente ?? d * 0.3, ov = 0.42;
  for (const s of [-1, 1]) { const tri = new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, rh)]));
    const uv = tri.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 2, uv.getY(i) / 2);
    tri.rotateY(s * Math.PI / 2); tri.translate(s * (w / 2 + 0.002), h, 0); put(mW, tri); }
  // zócalo, esquineros, cornisa y canaleta
  caja(mZ, w + 0.1, 0.42, d + 0.1, 0, 0.21, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) caja(mT, 0.16, h - 0.4, 0.16, sx * (w / 2 + 0.01), 0.42 + (h - 0.4) / 2, sz * (d / 2 + 0.01));
  caja(mT, w + 0.12, 0.14, d + 0.12, 0, h - 0.07, 0);
  const mG = mat("canaleta", () => std({ color: "#8c9096", metalness: 0.6, roughness: 0.4 }));
  put(mG, new THREE.CylinderGeometry(0.045, 0.045, h, 6).translate(w / 2 - 0.12, h / 2, d / 2 + 0.12));
  // techo: dos faldones con alero, tapacanes y cumbrera
  const a = Math.atan2(rh, d / 2), L = (d / 2 + ov) / Math.cos(a);
  for (const s of [-1, 1]) {
    const g = new THREE.BoxGeometry(w + 0.8, 0.13, L), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (w + 0.8) / 1.4, uv.getY(i) * L / 1.4);
    g.rotateX(s * a); g.translate(0, h + rh / 2 - ov * Math.tan(a) / 2 + 0.09, s * (d / 2 + ov) / 2); put(mR, g);
    caja(mT, w + 0.82, 0.2, 0.06, 0, h - ov * Math.tan(a) - 0.02, s * (d / 2 + ov + 0.02));
  }
  caja(mRc, w + 0.86, 0.16, 0.3, 0, h + rh + 0.1, 0);
  if (o.chimenea ?? rr() < 0.55) { const cx = (rr() - 0.5) * w * 0.6, cz = -d * 0.18, mL = mat("ladrillo", () => std({ map: E.PAINT.stone ? E.PAINT.stone("#9a5a44") : null, color: "#b0644a" }));
    caja(mL, 0.5, 1.4, 0.5, cx, h + rh * (1 - Math.abs(cz) / (d / 2)) + 0.3, cz); caja(mRc, 0.66, 0.1, 0.66, cx, h + rh * (1 - Math.abs(cz) / (d / 2)) + 1.02, cz); }
  // ventana en una cara: (posición a lo largo de la cara, cara: 0 frente +z, 1 atrás, 2 +x, 3 -x)
  const ventana = (px, cara, lado) => {
    const parts = [], vw = 0.86, vh = 1.12, py = Math.min(h - 0.95, 1.05 + vh / 2), luz = rr() < 0.45;
    const P2 = (m, bw, bh, bd, qx, qy, qz) => parts.push([m, new THREE.BoxGeometry(bw, bh, bd).translate(qx, qy, qz)]);
    P2(luz ? mVL : mV, vw, vh, 0.04, 0, py, 0.0);
    P2(mT, vw + 0.16, 0.1, 0.1, 0, py + vh / 2 + 0.03, 0.04); P2(mT, vw + 0.16, 0.08, 0.1, 0, py - vh / 2 - 0.02, 0.04);
    for (const s of [-1, 1]) P2(mT, 0.09, vh + 0.12, 0.1, s * (vw / 2 + 0.03), py, 0.04);
    P2(mT, 0.05, vh, 0.06, 0, py, 0.03); P2(mT, vw, 0.05, 0.06, 0, py + vh * 0.12, 0.03);
    P2(mT, vw + 0.3, 0.07, 0.22, 0, py - vh / 2 - 0.07, 0.1); // alféizar
    if (rr() < 0.6) for (const s of [-1, 1]) { P2(mP, vw / 2 - 0.02, vh + 0.05, 0.05, s * (vw * 0.75 + 0.06), py, 0.03); for (let k = -4; k <= 4; k++) P2(mP, vw / 2 - 0.06, 0.02, 0.07, s * (vw * 0.75 + 0.06), py + k * vh / 10, 0.05); }
    const jard = cara === 0 && rr() < 0.5;
    if (jard) P2(mat("jardinera", () => std({ color: "#6b4a30" })), vw + 0.1, 0.18, 0.22, 0, py - vh / 2 - 0.2, 0.18);
    const rot = [0, Math.PI, Math.PI / 2, -Math.PI / 2][cara], off = cara < 2 ? d / 2 + 0.005 : w / 2 + 0.005;
    for (const [m, g] of parts) { g.translate(px, 0, off); g.rotateY(rot); put(m, g); }
    if (jard) { const pts = []; for (let i = 0; i < 9; i++) { const q = new THREE.Vector3(px - vw / 2 + 0.05 + (i / 8) * (vw - 0.1), 0, off + 0.18).applyAxisAngle(new THREE.Vector3(0, 1, 0), rot); pts.push([q.x, q.z, rr]); }
      const prev = PADRE; PADRE = gr; flores(pts, ["#e2574c", "#f4d03f", "#ffffff", "#c76bc0"], py - vh / 2 - 0.32); PADRE = prev; }
  };
  // puerta con marco, tableros, manilla, peldaño y farolito
  const nV = Math.max(1, Math.floor((w - 0.8) / 1.7)), dx = (rr() < 0.5 ? -1 : 1) * (nV > 1 ? w / (nV + 1) / 2 : w * 0.25);
  const mD = mat("puerta" + POST, () => std({ color: E.shadeHex(POST, 0.85), roughness: 0.6 })), dh = Math.min(2.15, h - 0.6);
  caja(mD, 0.98, dh, 0.08, dx, 0.42 + dh / 2 - 0.05, d / 2 + 0.03);
  for (const yy of [0.32, 0.72]) caja(mat("puertaT" + POST, () => std({ color: E.shadeHex(POST, 0.7) })), 0.66, dh * 0.3, 0.04, dx, 0.42 + dh * yy, d / 2 + 0.08);
  caja(mT, 1.2, 0.12, 0.12, dx, 0.42 + dh + 0.0, d / 2 + 0.05); for (const s of [-1, 1]) caja(mT, 0.1, dh, 0.12, dx + s * 0.54, 0.42 + dh / 2 - 0.05, d / 2 + 0.05);
  put(mat("manilla", () => std({ color: "#c9a446", metalness: 0.8, roughness: 0.3 })), new THREE.SphereGeometry(0.04, 8, 6).translate(dx + 0.33, 0.42 + dh * 0.48, d / 2 + 0.1));
  caja(mZ, 1.4, 0.2, 0.5, dx, 0.1, d / 2 + 0.25);
  put(E.brillo("#ffd58a", 3, false, "#e9e2d0"), new THREE.BoxGeometry(0.14, 0.2, 0.14).translate(dx + 0.75, 0.42 + dh - 0.1, d / 2 + 0.12));
  caja(mat("faroNeg", () => std({ color: "#1e1f22" })), 0.2, 0.05, 0.2, dx + 0.75, 0.42 + dh + 0.02, d / 2 + 0.12);
  // ventanas: frente (sin pisar la puerta), atrás y una por costado
  for (let i = 0; i < nV + 1; i++) { const px = -w / 2 + (i + 0.5) * (w / (nV + 1)); if (Math.abs(px - dx) < 1.1) continue; ventana(px, 0); }
  for (let i = 0; i < nV; i++) ventana(-w / 2 + (i + 0.5) * (w / nV), 1);
  if (d > 3.2) { ventana(0, 2); ventana(0, 3); }
  for (const [m, gs] of GE) gr.add(new THREE.Mesh(mergeGeometries(gs), m));
  E.add(gr, PAD()); gr.children.forEach((c) => { if (c.material?.isMeshBasicMaterial) c.castShadow = false; });
  return gr;
}
E.MEJORAS.house = (x, z, w, d, h, wall, roof, yaw, y, seed) => casa(x, z, w, d, h, wall, roof, yaw, y, seed);

// ================================================================== FUEGO, PALMERAS Y EFECTOS (moai v2, 2026-12-09)
const UPV = new THREE.Vector3(0, 1, 0);
/** textura de llama (lágrima difusa, blanca-amarilla abajo, roja y transparente arriba); k = variante de forma */
const llamaTex = (k) => E.ctex("llama" + k, 128, 256, (g, w, h) => {
  const rr = E.rng(k * 97 + 5), wob = (y) => 6 * Math.sin(y / 23 + k * 1.7) + 4 * Math.sin(y / 9 + k);
  const forma = (sx, top, col) => {
    g.beginPath(); g.moveTo(w / 2 + wob(top), top);
    for (let y = top; y <= h - 18; y += 8) { const t = (y - top) / (h - 18 - top), r = sx * Math.pow(Math.sin(Math.min(1, t * 1.08) * Math.PI * 0.62), 1.25); g.lineTo(w / 2 + wob(y) * (1 - t) + r, y); }
    for (let y = h - 18; y >= top; y -= 8) { const t = (y - top) / (h - 18 - top), r = sx * Math.pow(Math.sin(Math.min(1, t * 1.08) * Math.PI * 0.62), 1.25) * (0.9 + 0.1 * rr()); g.lineTo(w / 2 + wob(y) * (1 - t) - r, y); }
    g.closePath(); g.fillStyle = col; g.fill();
  };
  g.filter = "blur(7px)";
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "rgba(255,60,10,0)"); gr.addColorStop(0.25, "rgba(255,90,20,0.55)"); gr.addColorStop(0.6, "rgba(255,150,40,0.95)"); gr.addColorStop(1, "rgba(255,190,80,1)");
  forma(46, 18 + 20 * rr(), gr);
  g.filter = "blur(5px)";
  const gi = g.createLinearGradient(0, h * 0.35, 0, h); gi.addColorStop(0, "rgba(255,230,140,0)"); gi.addColorStop(0.5, "rgba(255,240,170,0.9)"); gi.addColorStop(1, "rgba(255,255,225,1)");
  forma(24, h * 0.42 + 20 * rr(), gi);
}, false);
const blobTex = (key, stops) => E.ctex(key, 128, 128, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, w, w); }, false);
const brasasT = () => texPar("brasas", 256, (u, v) => {
  const n = fbmT(u, v, 6, 4, 301), c = fbmT(u, v, 12, 3, 302), cr = Math.abs(fbmT(u, v, 4, 4, 303) - 0.5);
  let k = Math.max(0, (n - 0.42) * 2.4) * (cr < 0.06 ? 1.6 : 1) * (0.6 + 0.6 * c);
  k = Math.min(1.4, k); const col = k > 1 ? [255, 235, 160] : k > 0.55 ? [255, 140 + 90 * (k - 0.55), 40] : k > 0.15 ? [200 * k + 40, 40 * k, 8] : [18, 12, 10];
  return [...col.map((q) => Math.min(255, q)), k];
});
const cenizaT = () => E.ctex("ceniza", 256, 256, (g, w) => {
  const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, "rgba(28,24,22,1)"); gr.addColorStop(0.55, "rgba(52,46,42,0.95)"); gr.addColorStop(0.8, "rgba(70,62,55,0.5)"); gr.addColorStop(1, "rgba(80,70,60,0)");
  g.fillStyle = gr; g.fillRect(0, 0, w, w); const rr = E.rng(4);
  for (let i = 0; i < 260; i++) { const a = rr() * 6.28, d = rr() * w * 0.4; g.fillStyle = rr() < 0.5 ? "rgba(140,135,128,0.5)" : "rgba(10,8,8,0.6)"; g.fillRect(w / 2 + Math.cos(a) * d, w / 2 + Math.sin(a) * d, 2 + rr() * 3, 2 + rr() * 3); }
}, false);
const aditivo = (map, col, op = 1) => new THREE.MeshBasicMaterial({ map, color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
/** fogata de campamento: anillo de piedras, troncos en tipi carbonizados arriba, cama de brasas que late, llamas (cartas
 *  aditivas que cambian de forma), lenguas que suben, chispas, humo, resplandor en el suelo y luz que parpadea.
 *  Misma API que K.fuego: userData.anim(f) en cada cuadro, userData.luz (userData.dim 0..1 la apaga). o.y, o.seed, o.humo */
export function fogata(x, z, s = 1, o = {}) {
  const y = (o.y ?? 0) + altY(x, z), rr = R(o.seed ?? 11);
  const gr = new THREE.Group(); gr.position.set(x, y, z); gr.scale.setScalar(s); PAD().add(gr);
  // ceniza y piedras
  const ce = new THREE.Mesh(new THREE.CircleGeometry(0.95, 24).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: cenizaT(), transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }));
  ce.position.y = 0.012; ce.userData.nd = "hide"; ce.receiveShadow = true; gr.add(ce);
  const pm = mat("piedraFogata", () => { const t = T.piedra("#ffffff"); return std({ map: t.map, bumpMap: t.bump, bumpScale: 2, vertexColors: true, flatShading: true }); });
  const pl = []; for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.28 + rr() * 0.2, r = 0.66 + rr() * 0.07, k = 0.12 + rr() * 0.06; pl.push({ x: Math.cos(a) * r, y: 0.02, z: Math.sin(a) * r, ry: rr() * 6, sx: k * 1.3, sy: k, sz: k, c: ["#6b6660", "#4f4a45", "#7a746c", "#3e3a37"][i % 4] }); }
  inst(rocaGeo(5, 1, 0.6), pm, pl, { padre: gr });
  // troncos en tipi (carbonizados arriba)
  const tm = mat("leñaFogata", () => { const t = T.corteza("#ffffff"); return std({ map: t.map, bumpMap: t.bump, bumpScale: 3, vertexColors: true, color: "#9a7050" }); });
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * 6.28 + rr() * 0.3, b = new THREE.Vector3(Math.cos(a) * 0.46, 0.03, Math.sin(a) * 0.46), t = new THREE.Vector3(Math.cos(a + 2) * 0.05, 0.6 + rr() * 0.12, Math.sin(a + 2) * 0.05);
    const L = b.distanceTo(t) + 0.08, g = new THREE.CylinderGeometry(0.045, 0.065, 1, 7, 5).translate(0, 0.5, 0), p = g.attributes.position, col = new Float32Array(p.count * 3);
    for (let k = 0; k < p.count; k++) { const c = E.lerp(1, 0.14, E.smooth((p.getY(k) - 0.3) / 0.55)); col[k * 3] = col[k * 3 + 1] = col[k * 3 + 2] = c; }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.scale(1, L, 1);
    const me = new THREE.Mesh(g, tm); me.position.copy(b); me.quaternion.setFromUnitVectors(UPV, t.clone().sub(b).normalize()); gr.add(me);
  }
  for (const a of [0.4, 2.2]) { const me = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.9, 7).rotateZ(Math.PI / 2), tm); me.position.set(0, 0.07, 0); me.rotation.y = a; gr.add(me); }
  // brasas que laten
  const bt = brasasT(), bm = new THREE.MeshBasicMaterial({ map: bt.map, color: "#ffffff" });
  const br = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 6, 0, Math.PI * 2, 0, Math.PI / 2), bm); br.scale.y = 0.22; br.position.y = 0.01; gr.add(br);
  // llamas: núcleo + exterior (cartas de frente a la cámara) y lenguas que suben
  const T4 = [0, 1, 2, 3, 4, 5].map(llamaTex), plano = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0);
  const capa = (w, h, col, op, dx, dz) => { const m = new THREE.Mesh(plano, aditivo(T4[0], col, op)); m.userData.base = { w, h, dx, dz }; m.position.set(dx, 0.08, dz); m.userData.billboard = true; m.userData.nd = "hide"; m.renderOrder = 3; gr.add(m); return m; };
  const llamas = [capa(1.25, 1.75, new THREE.Color(1.1, 0.45, 0.15), 0.55, 0, 0), capa(0.85, 1.55, new THREE.Color(1.6, 0.8, 0.3), 0.9, -0.12, 0.05), capa(0.8, 1.35, new THREE.Color(1.6, 0.85, 0.35), 0.9, 0.13, -0.04), capa(0.55, 1.05, new THREE.Color(2.2, 1.6, 0.8), 1, 0.02, 0.06)];
  const lenguas = []; for (let i = 0; i < 7; i++) lenguas.push(capa(0.3, 0.5, new THREE.Color(1.8, 0.9, 0.35), 1, 0, 0));
  // chispas
  const NS = 34, sp = new Float32Array(NS * 3), sc = new Float32Array(NS * 3), sg = new THREE.BufferGeometry();
  sg.setAttribute("position", new THREE.BufferAttribute(sp, 3)); sg.setAttribute("color", new THREE.BufferAttribute(sc, 3));
  const chispas = new THREE.Points(sg, new THREE.PointsMaterial({ size: 0.05, map: blobTex("chispa", [[0, "rgba(255,255,255,1)"], [0.35, "rgba(255,220,150,0.9)"], [1, "rgba(255,120,30,0)"]]), vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  chispas.frustumCulled = false; chispas.userData.nd = "hide"; gr.add(chispas);
  // humo
  const humoT = blobTex("humo", [[0, "rgba(255,255,255,0.75)"], [0.5, "rgba(255,255,255,0.35)"], [1, "rgba(255,255,255,0)"]]), humos = [];
  if (o.humo !== false) for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: humoT, color: "#6d625a", transparent: true, opacity: 0, depthWrite: false })); m.userData.billboard = true; m.userData.nd = "hide"; m.renderOrder = 2; gr.add(m); humos.push(m); }
  // resplandor en el suelo
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), aditivo(blobTex("resplandor", [[0, "rgba(255,170,80,1)"], [0.4, "rgba(255,120,40,0.45)"], [1, "rgba(255,90,20,0)"]]), new THREE.Color(0.9, 0.5, 0.25), 0.8));
  glow.scale.set(4.2, 1, 4.2); glow.position.y = 0.03; glow.userData.nd = "hide"; gr.add(glow);
  gr.traverse((m) => { if (m.isMesh || m.isPoints) { if (m.userData.nd === "hide") { m.castShadow = false; m.receiveShadow = false; } else { m.castShadow = true; m.receiveShadow = true; } } });
  gr.userData.luz = E.luz(x, y + 1.0 * s, z, "#ff8a3a", 36 * s, 14 * s, { flicker: true, siempre: true });
  gr.userData.anim = (f) => {
    const t = f / E.FPS, fl = 0.85 + 0.15 * E.noise1(f / 2.1, 3) + 0.08 * Math.sin(f * 1.7);
    bm.color.setScalar(1.6 + 0.5 * fl); bt.map.offset.set(0.02 * Math.sin(t * 0.7), t * 0.01);
    llamas.forEach((m, i) => { const b = m.userData.base, k = 0.85 + 0.22 * E.noise1(f / 3 + i * 3, i + 5) + 0.06 * Math.sin(f * 1.1 + i);
      m.material.map = T4[(Math.floor(f / 2) + i * 2) % 6]; m.scale.set(b.w * (1 + 0.07 * Math.sin(f * 0.9 + i)), b.h * k, 1);
      m.position.set(b.dx + 0.05 * E.noise1(f / 4, i + 20), 0.06, b.dz); });
    lenguas.forEach((m, i) => { const per = 16 + (i % 3) * 4, u = ((f + i * 7.3) / per) % 1, a = i * 2.4 + Math.floor((f + i * 7.3) / per);
      m.material.map = T4[(i + Math.floor(f / 3)) % 6]; m.material.opacity = Math.sin(Math.PI * u) * 0.9;
      m.position.set(Math.cos(a) * 0.16 + 0.1 * E.noise1(f / 5, i), 0.45 + u * 1.0, Math.sin(a) * 0.12); m.scale.set(0.32 * (1 - u * 0.6), 0.55 * (1 - u * 0.5), 1); });
    for (let i = 0; i < NS; i++) { const per = 24 + (i % 7) * 5, u = ((f + i * 13.7) / per) % 1, cyc = Math.floor((f + i * 13.7) / per), a = E.hash(i, cyc) * 6.28, r0 = 0.25 * E.hash(i + 3, cyc);
      sp[i * 3] = Math.cos(a) * r0 + 0.35 * u * Math.sin(u * 5 + i) + 0.25 * u; sp[i * 3 + 1] = 0.3 + u * (1.6 + 1.2 * E.hash(i, cyc + 9)); sp[i * 3 + 2] = Math.sin(a) * r0 + 0.25 * u * Math.cos(u * 4 + i);
      const k = (1 - u) * (u < 0.08 ? u / 0.08 : 1) * (0.6 + 0.4 * Math.sin(f * 1.3 + i)); sc[i * 3] = 2.4 * k; sc[i * 3 + 1] = 1.2 * k; sc[i * 3 + 2] = 0.35 * k; }
    sg.attributes.position.needsUpdate = true; sg.attributes.color.needsUpdate = true;
    humos.forEach((m, i) => { const per = 70, u = ((f + i * per / humos.length) / per) % 1;
      m.position.set(0.25 * u + 0.15 * Math.sin(u * 4 + i), 1.3 + u * 3.0, 0.1 * Math.cos(u * 3 + i)); m.scale.setScalar(0.7 + u * 1.8); m.material.opacity = 0.22 * Math.sin(Math.PI * Math.min(1, u * 1.2)); });
    glow.material.opacity = 0.65 + 0.25 * fl;
  };
  return gr;
}

/** anillos del tronco de palmera (una vuelta de textura = un anillo) */
const anillosT = () => texPar("anillosPalma", 256, (u, v) => {
  const n = fbmT(u, v, 4, 4, 401), fib = fbmT(u, v, 32, 2, 402), ring = Math.pow(Math.abs(Math.sin(v * Math.PI)), 0.35);
  const c = mix([88, 76, 62], [150, 136, 112], ring * (0.7 + 0.3 * n)); return [...mix(c, [c[0] * 0.8, c[1] * 0.8, c[2] * 0.78], fib * 0.5), ring * 0.8 + fib * 0.2];
});
/** palmera cocotera (como las de Anakena): tronco curvo y anillado con base ensanchada, copa de pencas arqueadas con
 *  folíolos (geometría real, sin transparencias), cocos. La copa se mece. h = alto del tronco (m) */
export function palmera(x, z, h = 7, seed = 1, o = {}) {
  const y = (o.y ?? 0) + altY(x, z), rr = R(seed + 900), gr = new THREE.Group(); gr.position.set(x, y - 0.05, z); gr.rotation.y = rr() * 6.28; PAD().add(gr);
  const lean = (o.inclina ?? (0.1 + rr() * 0.18)) * h, curva = (t) => [lean * t * t, h * t];
  const seg = 28, tg = new THREE.CylinderGeometry(1, 1, 1, 12, seg, true).translate(0, 0.5, 0), p = tg.attributes.position, uv = tg.attributes.uv;
  for (let i = 0; i < p.count; i++) { const t = p.getY(i), [cx, cy] = curva(t), r = 0.16 * (1 + 0.9 * Math.exp(-t * 16)) * (1 - 0.25 * t);
    p.setXYZ(i, cx + p.getX(i) * r, cy, p.getZ(i) * r); uv.setXY(i, uv.getX(i) * 2, t * h / 0.32); }
  tg.computeVertexNormals();
  const at = anillosT(), tron = new THREE.Mesh(tg, mat("troncoPalma", () => std({ map: at.map, bumpMap: at.bump, bumpScale: 3 }))); gr.add(tron);
  const [tx, ty] = curva(1), copa = new THREE.Group(); copa.position.set(tx, ty, 0); gr.add(copa);
  // pencas: raquis arqueado + folíolos a ambos lados en V
  const pos = [], col = [], n = o.pencas ?? 15, esc = h / 7, verdes = [[0.31, 0.55, 0.18], [0.38, 0.62, 0.2], [0.45, 0.68, 0.24], [0.52, 0.72, 0.28]], seca = [0.62, 0.56, 0.3];
  const tri = (a, b, c, ca, cb, cc) => { pos.push(...a, ...b, ...c); col.push(...ca, ...cb, ...cc); };
  for (let k = 0; k < n; k++) {
    const az = (k / n) * 6.28 + rr() * 0.35, vieja = k % 5 === 4, L = (2.5 + rr() * 0.9) * esc, sube = vieja ? -0.2 : 0.35 + rr() * 0.55, cae = 1.0 + rr() * 0.6 + (vieja ? 0.6 : 0);
    const dir = [Math.cos(az), 0, Math.sin(az)], per = [-Math.sin(az), 0, Math.cos(az)], base = vieja ? seca : verdes[Math.floor(rr() * verdes.length)];
    const P = (s) => [dir[0] * L * s, L * (sube * s - cae * s * s * 0.5), dir[2] * L * s];
    const NJ = 22; let prev = P(0);
    for (let j = 1; j <= NJ; j++) {
      const s = j / NJ, q = P(s), tng = [q[0] - prev[0], q[1] - prev[1], q[2] - prev[2]], tl = Math.hypot(...tng) || 1;
      // raquis (cinta)
      const wr = 0.03 * (1 - s * 0.7) * esc; tri([prev[0] - per[0] * wr, prev[1], prev[2] - per[2] * wr], [prev[0] + per[0] * wr, prev[1], prev[2] + per[2] * wr], [q[0], q[1], q[2]], base.map((c) => c * 0.75), base.map((c) => c * 0.75), base.map((c) => c * 0.8));
      if (s > 0.12) for (const sd of [-1, 1]) {
        const lf = (0.62 * Math.pow(Math.sin(Math.PI * Math.min(1, s * 1.05)), 0.7) + 0.08) * esc, cai = 0.45 + 0.25 * s;
        const d = [per[0] * sd * Math.cos(cai) + tng[0] / tl * 0.35, -Math.sin(cai), per[2] * sd * Math.cos(cai) + tng[2] / tl * 0.35], dl = Math.hypot(...d);
        const tip = [q[0] + d[0] / dl * lf, q[1] + d[1] / dl * lf - 0.12 * lf, q[2] + d[2] / dl * lf], mid = [q[0] + d[0] / dl * lf * 0.5, q[1] + d[1] / dl * lf * 0.5 + 0.02, q[2] + d[2] / dl * lf * 0.5];
        const w = 0.05 * esc, a1 = [q[0] - tng[0] / tl * w, q[1] - tng[1] / tl * w, q[2] - tng[2] / tl * w], a2 = [q[0] + tng[0] / tl * w, q[1] + tng[1] / tl * w, q[2] + tng[2] / tl * w];
        const cb = base.map((c) => c * 0.7), cm = base, ct = base.map((c) => Math.min(1, c * 1.25 + 0.05));
        tri(a1, a2, mid, cb, cb, cm); tri(a2, [mid[0] + tng[0] / tl * w * 0.4, mid[1], mid[2] + tng[2] / tl * w * 0.4], mid, cb, cm, cm); tri(mid, [mid[0] + tng[0] / tl * w * 0.4, mid[1], mid[2] + tng[2] / tl * w * 0.4], tip, cm, cm, ct);
      }
      prev = q;
    }
  }
  const fg = new THREE.BufferGeometry(); fg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); fg.setAttribute("color", new THREE.Float32BufferAttribute(col.map((c) => Math.pow(c, 2.2)), 3)); fg.computeVertexNormals();
  copa.add(new THREE.Mesh(fg, mat("pencas", () => std({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.7 }))));
  // vainas y cocos
  const coc = []; for (let i = 0; i < 5 + Math.floor(rr() * 3); i++) { const a = rr() * 6.28; coc.push({ x: Math.cos(a) * 0.2, y: -0.25 - rr() * 0.15, z: Math.sin(a) * 0.2, s: 0.13 + rr() * 0.03, c: rr() < 0.6 ? "#6f5a2e" : "#8a8a3a" }); }
  inst(new THREE.SphereGeometry(1, 10, 8), mat("coco", () => std({ roughness: 0.6 })), coc, { padre: copa });
  const vaina = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.55, 9).translate(0, -0.15, 0), mat("vainaPalma", () => { const t = T.corteza("#ffffff"); return std({ map: t.map, color: "#7a6a4a" }); })); copa.add(vaina);
  E.add(gr, PAD());
  const ph = rr() * 6.28; E.TICKS.push((f) => { const t = f / E.FPS; copa.rotation.set(0.035 * Math.sin(t * 1.1 + ph), 0, 0.05 * Math.sin(t * 0.8 + ph) + 0.02); });
  return gr;
}

// ------------------------------------------------------------------ efectos 2D suaves (para cartas {fx, soft: true})
const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
const mancha = (g, x, y, r, c, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(c, a)); gr.addColorStop(0.55, rgba(c, a * 0.6)); gr.addColorStop(1, rgba(c, 0)); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
/** polvo que levanta un golpe o un paso (lienzo 400 x 300; la base del polvo está abajo al centro). t 0..1 */
export const fxPolvo = (p, g, t, seed = 1, col = [214, 196, 165]) => {
  const rr = E.rng(seed * 31 + 7), e = 1 - (1 - t) ** 2.4, a = Math.pow(1 - t, 1.4);
  for (let i = 0; i < 11; i++) { const sd = i % 2 ? 1 : -1, d = (30 + 150 * rr()) * e, up = (10 + 70 * rr()) * e, r = (26 + 30 * rr()) * (0.6 + 0.9 * e), k = 0.85 + 0.3 * rr();
    mancha(g, 200 + sd * d, 250 - up, r, col.map((c) => c * k), 0.55 * a); }
  for (let i = 0; i < 9; i++) { const vx = (rr() - 0.5) * 380, vy = 160 + rr() * 220, x = 200 + vx * t, y = 255 - vy * t + 330 * t * t, r = 3 + rr() * 4;
    if (y < 290) { g.fillStyle = rgba(col.map((c) => c * 0.55), a * 1.2); g.beginPath(); g.ellipse(x, y, r, r * 0.8, rr() * 3, 0, 7); g.fill(); } }
};
/** destello: brillo suave, rayos finos, anillo y chispitas (lienzo 500 x 500). t 0..1 */
export const fxDestello = (p, g, t, col = [255, 244, 200]) => {
  const e = 1 - (1 - t) ** 3, a = 1 - t, c = 250;
  mancha(g, c, c, 60 + 170 * e, col, 0.85 * a);
  mancha(g, c, c, 40 + 40 * e, [255, 255, 255], a);
  g.save(); g.translate(c, c); g.rotate(t * 0.6);
  for (let i = 0; i < 12; i++) { const L = (i % 2 ? 150 : 235) * (0.4 + 0.6 * e), w = (i % 2 ? 5 : 9) * a + 1; g.rotate(Math.PI / 6);
    const gr = g.createLinearGradient(0, 0, L, 0); gr.addColorStop(0, rgba([255, 255, 255], a)); gr.addColorStop(1, rgba(col, 0)); g.fillStyle = gr;
    g.beginPath(); g.moveTo(0, -w); g.lineTo(L, 0); g.lineTo(0, w); g.closePath(); g.fill(); }
  g.restore();
  g.strokeStyle = rgba(col, 0.7 * a); g.lineWidth = 3 + 9 * a; g.beginPath(); g.arc(c, c, 40 + 190 * e, 0, 7); g.stroke();
  for (let i = 0; i < 8; i++) { const an = i * 0.785 + 0.3, d = 80 + 150 * e, x = c + Math.cos(an) * d, y = c + Math.sin(an) * d, r = 14 * a + 3; estrella(g, x, y, r, rgba([255, 255, 255], a)); }
};
/** estrellita de 4 puntas */
const estrella = (g, x, y, r, fill) => { g.fillStyle = fill; g.beginPath(); g.moveTo(x, y - r); g.quadraticCurveTo(x, y, x + r, y); g.quadraticCurveTo(x, y, x, y + r); g.quadraticCurveTo(x, y, x - r, y); g.quadraticCurveTo(x, y, x, y - r); g.fill(); };
/** brillo mágico (mana): núcleo blanco, halo de color y destello de 4 puntas que gira (lienzo 200 x 200). k = fase 0..1 */
export const fxMana = (p, g, k, col = [150, 235, 255]) => {
  mancha(g, 100, 100, 95, col, 0.35 + 0.15 * Math.sin(k * 6.28)); mancha(g, 100, 100, 34, [235, 252, 255], 0.95);
  g.save(); g.translate(100, 100); g.rotate(k * Math.PI / 2); estrella(g, 0, 0, 62 + 18 * Math.sin(k * 6.28), rgba([255, 255, 255], 0.95)); g.restore();
};
/** aura suave alrededor de algo mágico (lienzo 300 x 300) */
export const fxAura = (p, g, a = 1, col = [120, 220, 255]) => { mancha(g, 150, 150, 148, col, 0.5 * a); mancha(g, 150, 150, 80, [200, 245, 255], 0.35 * a); };

/** utilidades internas para historias que construyen piezas propias con el mismo estilo (texturas con relieve, cajas
 *  redondeadas, rocas, instancias) */
export const util = { texPar, texDraw, fbmT, vnP, vn, h2, mix, hex, R, std, mat, matT, T, cajaRed, rocaGeo, inst, sembrar, matas, piedritas, altY: (x, z) => altY(x, z) };

// ================================================================== MONTAÑAS Y NUBES CON DETALLE (pedido de martin, 2026-12-13)
// Montaña = malla polar densa con forma (perfil + crestas con ruido "ridged" y quebradas que bajan), pintada por pendiente
// y altura: pasto/bosque en lo suave, tierra y pedrero al medio, roca en lo empinado (con estratos en el desierto) y nieve
// arriba que se corta en las quebradas. Árboles instanciados en las laderas suaves.
const ridged = (x, y, s, oct = 5) => { let a = 0, w = 0.55, f = 1, t = 0; for (let o = 0; o < oct; o++) { const n = 1 - Math.abs(2 * vn(x * f, y * f, s + o * 7) - 1); a += w * n * n; t += w; w *= 0.5; f *= 2.03; } return a / t; };
const fbm2 = (x, y, s, oct = 4) => { let a = 0, w = 0.5, f = 1, t = 0; for (let o = 0; o < oct; o++) { a += w * vn(x * f, y * f, s + o * 11); t += w; w *= 0.5; f *= 2.1; } return a / t; };
const sstep = (a, b, x) => E.smooth((x - a) / (b - a));
const PALETAS = {
  andes: { pasto: [[0.42, 0.5, 0.25], [0.52, 0.55, 0.3]], tierra: [0.5, 0.42, 0.33], roca: [[0.42, 0.38, 0.35], [0.55, 0.5, 0.45], [0.33, 0.3, 0.29]], nieve: 0.56, arbol: 0.35, bosque: 0.25, tipoArbol: "pino" },
  verde: { pasto: [[0.22, 0.42, 0.14], [0.3, 0.5, 0.18]], tierra: [0.45, 0.38, 0.28], roca: [[0.45, 0.43, 0.4], [0.56, 0.54, 0.5], [0.36, 0.35, 0.33]], nieve: 2, arbol: 0.85, bosque: 0.55, tipoArbol: "mixto" },
  cerro: { pasto: [[0.55, 0.52, 0.3], [0.48, 0.5, 0.28]], tierra: [0.58, 0.46, 0.33], roca: [[0.5, 0.42, 0.36], [0.6, 0.52, 0.44], [0.4, 0.34, 0.3]], nieve: 2, arbol: 0.7, bosque: 0.3, tipoArbol: "espino" },
  desierto: { pasto: [[0.72, 0.55, 0.36], [0.78, 0.6, 0.4]], tierra: [0.8, 0.6, 0.42], roca: [[0.7, 0.42, 0.28], [0.82, 0.55, 0.36], [0.55, 0.32, 0.24], [0.88, 0.7, 0.5]], nieve: 0.8, arbol: 0, bosque: 0, tipoArbol: null, estratos: true, terrazas: 0.7 },
  volcan: { pasto: [[0.38, 0.46, 0.24], [0.46, 0.5, 0.28]], tierra: [0.36, 0.32, 0.3], roca: [[0.3, 0.28, 0.27], [0.42, 0.38, 0.35], [0.24, 0.22, 0.22]], nieve: 0.58, arbol: 0.25, bosque: 0.3, tipoArbol: "pino" },
};
const lin = (c) => c.map((q) => Math.pow(q, 2.2));
const detalleT = () => texPar("detalleMonte", 256, (u, v) => { const n = fbmT(u, v, 8, 4, 501), m = fbmT(u, v, 32, 2, 502); const k = 0.82 + 0.25 * n + 0.12 * (m - 0.5); return [255 * k, 255 * k, 255 * k, n * 0.6 + m * 0.4]; });
/** árbol lejano barato (para laderas): "pino" (conos), "redondo" (copa), "espino" (copa ancha y plana) */
const ARB = new Map();
function arbolitoGeo(tipo) {
  if (ARB.has(tipo)) return ARB.get(tipo);
  const parts = [], tr = new THREE.CylinderGeometry(0.08, 0.12, 1, 5).translate(0, 0.5, 0);
  const col = (g, k) => { const p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const v = k * (0.7 + 0.3 * E.clamp01(p.getY(i) / 4)); c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = v; } g.setAttribute("color", new THREE.BufferAttribute(c, 3)); g.deleteAttribute("uv"); return g; };
  parts.push(col(tr, 0.45));
  if (tipo === "pino") for (let i = 0; i < 3; i++) parts.push(col(new THREE.ConeGeometry(0.9 - i * 0.22, 1.5, 7).translate(0, 1.3 + i * 0.75, 0), 1));
  else if (tipo === "redondo") { for (const [bx, by, bz, br] of [[0, 2.1, 0, 1.05], [0.55, 1.75, 0.2, 0.75], [-0.5, 1.8, -0.25, 0.75], [0.1, 2.6, -0.2, 0.7]]) { const g = new THREE.IcosahedronGeometry(br, 2); g.translate(bx, by, bz); parts.push(col(g, 1)); } }
  else if (tipo === "espino") { for (const [bx, by, bz, br] of [[0, 1.55, 0, 0.95], [0.75, 1.38, 0.3, 0.68], [-0.65, 1.42, -0.35, 0.72], [0.1, 1.85, -0.25, 0.62], [-0.25, 1.33, 0.65, 0.58]]) { const g = new THREE.IcosahedronGeometry(br, 2); g.scale(1.2, 0.74, 1.2); g.translate(bx, by, bz); parts.push(col(g, 1)); }
    for (const [ax, az] of [[0.5, 0.2], [-0.45, -0.25]]) { const b = new THREE.CylinderGeometry(0.03, 0.06, 0.8, 4); b.rotateZ(-ax); b.rotateX(az); b.translate(ax * 0.5, 1.05, az * 0.5); parts.push(col(b, 0.45)); } }
  else { for (const [x, y, z, r] of [[0, 1.9, 0, 0.95], [0.45, 1.6, 0.2, 0.65], [-0.4, 1.7, -0.2, 0.7]]) { const g = new THREE.IcosahedronGeometry(r, 1); g.translate(x, y, z); parts.push(col(g, 1)); } }
  const g = mergeGeometries(parts.map((q) => q.index ? q.toNonIndexed() : q)); ARB.set(tipo, g); return g;
}
/** montaña con detalle. tipo: "andes" (roca y nieve), "verde" (bosque, sur de Chile), "cerro" (cerro de Chile central con
 *  espinos), "desierto" (roca rojiza con estratos, norte), "volcan" (cono con cráter y nieve). o: {seed, nieve (0..1 de la
 *  altura donde empieza; 2 = sin nieve), arboles (cantidad), det (resolución, 1 = normal), y, crestas (0..1)} */
export function montana(x, z, r, h, tipo = "andes", o = {}) {
  const P = PALETAS[tipo] ?? PALETAS.andes, sd = o.seed ?? 1, det = o.det ?? 1, rr = R(sd + 600);
  const NR = Math.round(72 * det), NS = Math.round(168 * det), cr = o.crestas ?? 1, volc = tipo === "volcan";
  const nieve = o.nieve ?? P.nieve, k = 1 / r, ox = sd * 17.3, oz = sd * 9.1;
  const nBr = volc ? 0 : 2 + Math.floor(rr() * 3), fase = rr() * 6.28, terr = o.terrazas ?? P.terrazas ?? 0, paso = h / (o.bandas ?? 7);
  // forma: perfil + aristas radiales (brazos) + crestas con ruido "ridged" + quebradas finas + escalones (terrazas)
  const alto = (px, pz) => {
    const d = Math.hypot(px, pz) * k; if (d >= 1) return 0;
    const ca = px / (d * r + 1e-6), sa = pz / (d * r + 1e-6), ang = Math.atan2(pz, px);
    const u = E.clamp01(d * (1 + 0.2 * (fbm2(ca * 1.3 + ox, sa * 1.3 + oz, sd + 5) - 0.5)));
    let base;
    if (volc) { base = Math.pow(1 - u, 1.65); base = Math.min(base, 0.9 + 0.12 * Math.pow(u / 0.08, 2)) - 0.07 * Math.exp(-((u / 0.06) ** 2)); }
    else base = 0.55 * Math.pow(1 - u, 1.45) + 0.45 * Math.pow(1 - E.smooth(u), 1.3);
    const wx = px * k * 2.2 + 0.6 * fbm2(px * k * 1.5 + ox, pz * k * 1.5, sd), wz = pz * k * 2.2 + 0.6 * fbm2(px * k * 1.5, pz * k * 1.5 + oz, sd + 3);
    const crest = ridged(wx + ox, wz + oz, sd + 9);
    let y = base * (volc ? 1 : 0.8 + 0.3 * crest * cr);
    if (nBr) { const wa = 1.1 * (fbm2(px * k * 1.8 + ox, pz * k * 1.8 + oz, sd + 51) - 0.5), arms = 1 - Math.abs(Math.sin(nBr * (ang + fase) + wa));
      y *= 1 - 0.3 * cr * sstep(0.03, 0.22, u) * (1 - sstep(0.72, 1, u)) * (1 - arms); }
    const Rn = (volc ? 5 : 4) + 0.9 * u, gul = ridged(ca * Rn + ox + 0.3 * fbm2(px * k * 4, pz * k * 4, sd + 55), sa * Rn + oz, sd + 13, 3);
    const env = Math.pow(1 - u, 0.6) * sstep(0.02, 0.2, u);
    y += env * (volc ? 0.075 : 0.09 * cr) * (gul - 0.45) + env * 0.022 * (fbm2(px * k * 16, pz * k * 16, sd + 21) - 0.5);
    y = Math.max(0, y) * h;
    if (terr > 0) { const f = y / paso + 0.6 * fbm2(px * k * 3 + ox, pz * k * 3, sd + 57), i = Math.floor(f), fr = f - i; y = E.lerp(y, (i + sstep(0.55, 0.95, fr)) * paso - 0.6 * fbm2(px * k * 3 + ox, pz * k * 3, sd + 57) * paso, terr * sstep(0.01, 0.08, y / h)); }
    return Math.max(0, y);
  };
  const pos = [], idx = [], rad = [];
  pos.push(0, alto(0, 0), 0); rad.push(0);
  for (let i = 1; i <= NR; i++) { const rd = r * Math.pow(i / NR, 1.35); for (let j = 0; j < NS; j++) { const a = (j / NS) * Math.PI * 2 + (i % 2) * Math.PI / NS; const px = Math.cos(a) * rd, pz = Math.sin(a) * rd; pos.push(px, alto(px, pz) - (i === NR ? h * 0.02 + 1 : 0), pz); rad.push(rd); } }
  for (let j = 0; j < NS; j++) idx.push(0, 1 + ((j + 1) % NS), 1 + j);
  for (let i = 1; i < NR; i++) for (let j = 0; j < NS; j++) { const a = 1 + (i - 1) * NS + j, b = 1 + (i - 1) * NS + ((j + 1) % NS), c = 1 + i * NS + j, d = 1 + i * NS + ((j + 1) % NS); idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const p = g.attributes.position, nn = g.attributes.normal, N = p.count;
  // curvatura: >0 = quebrada (cóncavo, más oscuro, guarda nieve), <0 = arista (convexo, más claro)
  const lap = new Float32Array(N), cav = new Float32Array(N), Y = (q) => p.getY(q);
  for (let i = 1; i <= NR; i++) { let s2 = 0; for (let j = 0; j < NS; j++) { const q = 1 + (i - 1) * NS + j, L = 1 + (i - 1) * NS + ((j + NS - 1) % NS), Rr = 1 + (i - 1) * NS + ((j + 1) % NS);
      const In = i === 1 ? 0 : q - NS, Out = i === NR ? q : q + NS; lap[q] = (Y(L) + Y(Rr) + Y(In) + Y(Out)) / 4 - Y(q); s2 += lap[q] * lap[q]; }
    const rms = Math.sqrt(s2 / NS) + 1e-6; for (let j = 0; j < NS; j++) { const q = 1 + (i - 1) * NS + j; cav[q] = Math.max(-1, Math.min(1, lap[q] / (rms * 2.2))); } }
  const col = new Float32Array(N * 3), uv = new Float32Array(N * 2), bosque = [];
  const nieveCol = [0.95, 0.96, 0.99], nieveSom = [0.78, 0.84, 0.95];
  for (let i = 0; i < N; i++) {
    const px = p.getX(i), py = p.getY(i), pz = p.getZ(i), t = py / h, sl = 1 - nn.getY(i), cv = cav[i], d = rad[i] * k;
    const ca = px / (rad[i] + 1e-6), sa = pz / (rad[i] + 1e-6);
    const n1 = fbm2(px * 0.05 + ox, pz * 0.05, sd + 31), n2 = vn(px * 0.4, pz * 0.4, sd + 33);
    const vet = fbm2(ca * 16 + ox, sa * 16 + d * 2.5 + oz, sd + 61, 3); // vetas que bajan por la ladera
    const pa = P.pasto[n2 > 0.5 ? 1 : 0], ro = P.roca[Math.floor(vn(px * 0.08, py * 0.15 + pz * 0.08, sd + 35) * P.roca.length) % P.roca.length];
    let c = pa.map((q) => q * (0.82 + 0.32 * n1));
    const piedra = sstep(0.26, 0.48, sl + 0.12 * (n1 - 0.5) - 0.08 * cv + 0.25 * sstep(P.arbol, P.arbol + 0.25, t));
    c = mix(c, P.tierra.map((q) => q * (0.88 + 0.24 * n2)), sstep(0.16, 0.32, sl + 0.1 * (n2 - 0.5)) * 0.8);
    let rc = ro.map((q) => q * (0.78 + 0.4 * vet));
    if (P.estratos) { const b = 0.5 + 0.5 * Math.sin(py * (6.28 / (paso * 0.5)) + 2.2 * fbm2(px * 0.02, pz * 0.02, sd + 37)); rc = mix(rc, P.roca[(Math.floor(py / (paso * 0.25) + 3 * n1) % P.roca.length + P.roca.length) % P.roca.length], 0.45 + 0.4 * b); rc = rc.map((q) => q * (0.85 + 0.25 * b)); }
    c = mix(c, rc, piedra);
    if (volc && t > 0.25) c = mix(c, [0.2, 0.18, 0.18], sstep(0.2, 0.7, cv) * 0.6 * sstep(0.25, 0.4, t)); // lava vieja en las quebradas
    // luz de oficio: quebradas oscuras, aristas claras (da la definición que tienen los cerros de Ricks)
    c = c.map((q) => q * (1 - 0.38 * Math.max(0, cv) + 0.16 * Math.max(0, -cv)));
    const nv = sstep(nieve - 0.035, nieve + 0.04, t + 0.1 * (n1 - 0.5) + 0.12 * cv + 0.07 * (vet - 0.5)) * (1 - sstep(0.6, 0.85, sl - 0.15 * cv));
    const nc = mix(nieveCol, nieveSom, E.clamp01(cv * 1.4 + 0.15)).map((q) => q * (0.94 + 0.06 * n2));
    c = mix(c, nc, nv);
    c = c.map((q) => q * (0.8 + 0.2 * E.clamp01(t * 2 + 0.4)));
    col.set(lin(c), i * 3); uv[i * 2] = px / 40; uv[i * 2 + 1] = (pz + py * 0.5) / 40;
    if (P.tipoArbol && sl < 0.3 && t < P.arbol && t > 0.02 && nv < 0.1 && vn(px * 0.03, pz * 0.03, sd + 41) < P.bosque + 0.25 && h2(i, sd, 43) < 0.5) bosque.push([px, py, pz]);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  const dt = detalleT(), m = mat("montana", () => { const mm = std({ vertexColors: true, map: dt.map, bumpMap: dt.bump, bumpScale: 0.8, roughness: 1 }); menosNiebla(mm, 0.62); return mm; });
  const me = new THREE.Mesh(g, m), gr = new THREE.Group(); gr.position.set(x, (o.y ?? 0) + altY(x, z), z); gr.rotation.y = rr() * 6.28; gr.add(me); me.receiveShadow = true; me.castShadow = !!o.sombra;
  // bosque en las laderas suaves
  const nA = o.arboles ?? Math.round(Math.min(1800, r * r * 0.014 * (P.bosque + 0.2))), list = [];
  if (P.tipoArbol && bosque.length) for (let i = 0; i < nA; i++) { const b = bosque[Math.floor(rr() * bosque.length)], j = r / NR;
    const tipo2 = P.tipoArbol === "mixto" ? (rr() < 0.5 ? "pino" : "redondo") : P.tipoArbol, ax = b[0] + (rr() - 0.5) * j * 1.5, az = b[2] + (rr() - 0.5) * j * 1.5;
    list.push({ t: tipo2, x: ax, y: alto(ax, az) - 0.3, z: az, ry: rr() * 6.28, s: (o.tamArbol ?? Math.max(1, r / 60)) * (0.7 + rr() * 0.6), c: ["#2f5a2a", "#3a6a30", "#29502a", "#456f34", "#335f2c"][Math.floor(rr() * 5)] }); }
  const mArb = mat("arbolito", () => { const mm = std({ vertexColors: true, roughness: 0.9 }); menosNiebla(mm, 0.62); return mm; });
  for (const tt of ["pino", "redondo", "espino"]) { const L = list.filter((q) => q.t === tt); if (L.length) inst(arbolitoGeo(tt), mArb, L, { padre: gr, sombra: false }); }
  PAD().add(gr); return gr;
}
/** baja la niebla de un material (k = 0..1 de la niebla normal): los cerros lejanos conservan color y contraste */
function menosNiebla(m, kk) { m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace("#include <fog_fragment>", `#ifdef USE_FOG
  float fogF = smoothstep( fogNear, fogFar, vFogDepth ) * ${kk.toFixed(3)};
  gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogF );
#endif`); }; m.customProgramCacheKey = () => "menosNiebla" + kk; }
/** cordillera: varias montañas encadenadas entre (x0, z0) y (x1, z1) para el fondo. o: {picos, alto, ancho, tipo, seed, nieve} */
export function cordillera(x0, z0, x1, z1, o = {}) {
  const n = o.picos ?? 6, rr = R((o.seed ?? 1) + 700), out = [];
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, a = (o.alto ?? 300) * (0.65 + 0.6 * rr()), w = Math.max((o.ancho ?? 280) * (0.75 + 0.5 * rr()), a * 1.15);
    out.push(montana(E.lerp(x0, x1, t) + (rr() - 0.5) * w * 0.3, E.lerp(z0, z1, t) + (rr() - 0.5) * w * 0.35, w, a, o.tipo ?? "andes", { seed: (o.seed ?? 1) * 13 + i, nieve: o.nieve, det: o.det ?? 0.8, arboles: o.arboles })); }
  return out;
}

/** nube cúmulo 3D: muchas esferas blandas con base plana, iluminadas por el sol (de noche quedan oscuras solas).
 *  Devuelve una malla (tiene .material como E.cloud). s = ancho en m */
export function nube(x, y, z, s = 150, seed = 1, o = {}) {
  const rr = R(seed + 800), L = [], n = o.bolas ?? 34;
  for (let i = 0; i < n; i++) { const a = rr() * 6.28, d = Math.pow(rr(), 0.6), px = Math.cos(a) * d * 0.5, pz = Math.sin(a) * d * 0.22, r = (0.16 + 0.14 * rr()) * (1 - 0.45 * d);
    L.push({ x: px * s, y: (r * 0.35 + (1 - d) * 0.14 * rr()) * s, z: pz * s, s: r * s, c: "#ffffff" }); }
  if (!NUBEG) { NUBEG = new THREE.IcosahedronGeometry(1, 3); const p = NUBEG.attributes.position, c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { const k = 0.72 + 0.28 * E.clamp01(p.getY(i) * 0.8 + 0.6); c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = k; } NUBEG.setAttribute("color", new THREE.BufferAttribute(c, 3)); }
  const m = new THREE.MeshStandardMaterial({ color: "#ffffff", vertexColors: true, roughness: 1, emissive: "#9fb2cc", emissiveIntensity: 0.35, fog: false });
  const im = new THREE.InstancedMesh(NUBEG, m, L.length);
  L.forEach((q, i) => { O3.position.set(q.x, Math.max(q.y, q.s * 0.3), q.z); O3.rotation.set(0, 0, 0); O3.scale.set(q.s, q.s * 0.8, q.s); O3.updateMatrix(); im.setMatrixAt(i, O3.matrix); });
  im.position.set(x, y, z); im.userData.nd = "hide"; im.castShadow = false; im.receiveShadow = false; im.frustumCulled = false; E.root.add(im);
  return im;
}
let NUBEG = null;
// en el look suave, E.mountain y E.cloud usan estas versiones (las historias viejas mejoran solas al re-renderizar)
E.MEJORAS.mountain = (x, z, r, h, rockMat, snow, seed) => montana(x, z, r, h, snow > 0 ? "andes" : "cerro", { seed, nieve: snow > 0 ? 1 - snow : 2, det: 0.9 });
E.MEJORAS.cloud = (x, y, z, s, seed) => nube(x, y, z, s, seed);

/** llano grande y barato para el fondo (reemplaza al plano liso de un solo color): el color cambia por manchas grandes
 *  (pasto verde, seco, oscuro, tierra) así no se nota la repetición de la textura. tipo: "pasto" | "seco" | "tierra" | "arena" | "nieve"
 *  o: {seed, tile, color, ondas (m de lomaje lejos), foco: [x, z, r] (zona plana sin lomaje), y} */
const LLANOS = {
  pasto: { tex: "pastoD", base: "#4a6a2c", tile: 2.2, cols: [[1, 1, 1], [1.25, 1.1, 0.62], [0.62, 0.8, 0.66], [1.15, 0.9, 0.65]] },
  seco: { tex: "pastoD", base: "#8f8642", tile: 2.2, cols: [[1, 1, 1], [1.12, 1.02, 0.8], [0.8, 0.86, 0.78], [1.05, 0.88, 0.7]] },
  tierra: { tex: "tierra", base: "#8a6a48", tile: 3.5, cols: [[1, 1, 1], [1.14, 1.06, 0.92], [0.78, 0.76, 0.74], [1.05, 0.9, 0.8]] },
  arena: { tex: "arena", base: "#e3cf9d", tile: 4, cols: [[1, 1, 1], [1.05, 1.0, 0.92], [0.88, 0.86, 0.84], [1.04, 0.95, 0.85]] },
  nieve: { tex: "arena", base: "#f2f4f8", tile: 5, cols: [[1, 1, 1], [0.92, 0.95, 1.02], [0.85, 0.9, 1.0], [1, 1, 1]] },
};
const GRANO = {
  pastoD: (base) => texDraw("granoP" + base, 512, (g, S, rr, dup) => {
    const c0 = hex(base), id = g.createImageData(S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const n = fbmT(x / S, y / S, 32, 2, 91), k = (y * S + x) * 4, c = c0.map((q) => q * (0.84 + 0.22 * n));
      id.data[k] = c[0]; id.data[k + 1] = c[1]; id.data[k + 2] = c[2]; id.data[k + 3] = 255; }
    g.putImageData(id, 0, 0); g.lineCap = "round";
    for (let i = 0; i < 8000; i++) { const x = rr() * S, y = rr() * S, L = 5 + rr() * 10, a = -Math.PI / 2 + (rr() - 0.5) * 0.9, k = rr();
      const col = k < 0.35 ? c0.map((q) => q * 0.62) : k < 0.85 ? c0.map((q) => q * 1.06) : [c0[0] * 1.3 + 18, c0[1] * 1.2 + 12, c0[2] * 0.9];
      g.strokeStyle = `rgb(${col.map((q) => Math.min(255, q | 0)).join(",")})`; g.lineWidth = 1.2 + rr() * 1.2;
      dup(x, y, 16, (px, py) => { g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a) * L, py + Math.sin(a) * L); g.stroke(); }); }
  }),
  tierra: (base) => texPar("granoT" + base, 512, (u, v) => { const c0 = hex(base), n = fbmT(u, v, 24, 3, 92), gr = fbmT(u, v, 64, 2, 93), pp = h2(Math.floor(u * 170), Math.floor(v * 170), 94);
    let c = c0.map((q) => q * (0.86 + 0.2 * n + 0.12 * (gr - 0.5))); if (pp > 0.975) c = mix(c, [170, 160, 146], 0.65); else if (pp < 0.02) c = mix(c, [70, 52, 38], 0.55);
    return [...c, 0.5 * n + 0.5 * gr + (pp > 0.975 ? 0.25 : 0)]; }),
  arena: (base) => texPar("granoA" + base, 512, (u, v) => { const c0 = hex(base), w = fbmT(u, v, 8, 2, 95), n = fbmT(u, v, 48, 2, 96);
    const rip = 0.5 + 0.5 * Math.sin((v * 16 + 1.2 * Math.sin(u * Math.PI * 8 + w * 6)) * Math.PI * 2);
    const c = c0.map((q) => q * (0.9 + 0.08 * rip + 0.08 * (n - 0.5))); return [...c, 0.6 * rip + 0.4 * n]; }),
};
export function llano(x, z, w, d, o = {}) {
  const L = LLANOS[o.tipo ?? "pasto"] ?? LLANOS.pasto, sd = o.seed ?? 1, tile = o.tile ?? L.tile;
  const sx = Math.max(8, Math.min(256, Math.round(w / 10))), sz = Math.max(8, Math.min(256, Math.round(d / 10)));
  const g = new THREE.PlaneGeometry(w, d, sx, sz).rotateX(-Math.PI / 2), p = g.attributes.position, uv = g.attributes.uv, col = new Float32Array(p.count * 3);
  const fo = o.foco ?? [x, z, Math.min(w, d) * 0.08];
  for (let i = 0; i < p.count; i++) {
    const wx = p.getX(i) + x, wz = p.getZ(i) + z, m1 = fbm2(wx / 220 + sd, wz / 220, sd + 71), m2 = fbm2(wx / 60, wz / 60 + sd, sd + 72), m3 = fbm2(wx / 25, wz / 25, sd + 73, 2);
    let c = mix(L.cols[0], L.cols[1], sstep(0.45, 0.68, m1));
    c = mix(c, L.cols[2], sstep(0.52, 0.72, m2) * 0.85); c = mix(c, L.cols[3], sstep(0.62, 0.8, m3) * 0.6);
    c = c.map((q) => q * (0.9 + 0.2 * m3));
    col.set(lin(c.map((q) => Math.min(1.3, q) / 1.3)).map((q) => q * 1.78), i * 3);
    const y = (o.ondas ?? 0) * (fbm2(wx / 140, wz / 140, sd + 74) - 0.35) * 2 * sstep(fo[2], fo[2] + 80, Math.hypot(wx - fo[0], wz - fo[1]));
    p.setY(i, y); uv.setXY(i, wx / tile, wz / tile);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  const t = (GRANO[L.tex] ?? GRANO.tierra)(o.color ?? L.base);
  const m = mat("llano" + L.tex + (o.color ?? L.base), () => std({ map: t.map, bumpMap: t.bump, bumpScale: 0.5, vertexColors: true }));
  const me = new THREE.Mesh(g, m); me.position.set(x, (o.y ?? 0) - 0.03, z); me.receiveShadow = true; PAD().add(me); return me;
}

/** agua con reflejo del cielo (más reflejo mientras más rasante se mira), brillo del sol y ondas que se mueven.
 *  Misma firma que E.water: agua(w, d, x, y, z, color); devuelve la malla con userData.flow(f, vx, vz). */
export function agua(w, d, x = 0, y = 0, z = 0, color = "#2a86b4", o = {}) {
  const t = texPar("olas", 256, (u, v) => { const a = fbmT(u, v, 6, 4, 81), b = fbmT(u + 0.3, v, 14, 3, 82); const hgt = 0.55 * a + 0.45 * (0.5 + 0.5 * Math.sin((v * 10 + a * 3) * 6.283)) * b; const k = 225 + 30 * hgt; return [k, k, k, hgt]; });
  const tile = o.tile ?? Math.max(6, Math.min(22, Math.min(w, d) / 30)), bump = t.bump.clone(); bump.needsUpdate = true; bump.repeat.set(w / tile, d / tile);
  const U = { cTop: { value: new THREE.Color() }, cHor: { value: new THREE.Color() } };
  const m = std({ color: new THREE.Color(color).multiplyScalar(0.75), roughness: 0.2, bumpMap: bump, bumpScale: o.olas ?? 1.6 });
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U);
    sh.fragmentShader = "uniform vec3 cTop, cHor;\n" + sh.fragmentShader.replace("#include <fog_fragment>", `{ vec3 vd = normalize(vViewPosition), up = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
  float fr = pow(1.0 - clamp(dot(up, vd), 0.0, 1.0), 4.0), ola = clamp(dot(normal - up, vd) * 3.0, -1.0, 1.0);
  vec3 refl = mix(cTop, cHor, clamp(0.3 + 0.35 * fr + 0.3 * ola, 0.0, 1.0)) * (0.8 + 0.25 * ola);
  gl_FragColor.rgb = mix(gl_FragColor.rgb, refl, clamp(0.12 + 0.5 * fr, 0.0, 0.6)); }
#include <fog_fragment>`); };
  m.customProgramCacheKey = () => "aguaRefl";
  const me = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); me.rotation.x = -Math.PI / 2; me.position.set(x, y, z); me.receiveShadow = true; me.userData.nd = "water";
  me.onBeforeRender = () => { U.cTop.value.set(E.LIGHT.top); U.cHor.value.set(E.LIGHT.hor); };
  me.userData.flow = (f, vx = 0, vz = 0.004) => { bump.offset.set(f * vx, f * vz); };
  E.root.add(me); return me;
}
E.MEJORAS.water = (w, d, x, y, z, color) => agua(w, d, x, y, z, color);
