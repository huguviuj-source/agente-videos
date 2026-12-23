// Materiales realistas (pedido de martin, 2026-12-22: "que los objetos sean muy realistas, con un detalle muy detallado").
// Cada material trae color, relieve y brillo propios (vetas, poros, rayas de uso, trama, óxido) y refleja una foto real del lugar (E.reflejo).
// Uso:  import * as M from "/motor/web/materiales.js";   M.madera("#8a5a34", { barniz: 0.6 })   M.metal("#d8dade")   M.vidrio()   M.cuero("#5a3420")
//       M.vidrioReal()  M.esmerilado()  M.vidrioColor("#5fa866")  M.liquidoReal("agua")  → deforman lo de atrás;  M.suaviza(geometría, { bisel, niveles })
// Las texturas van en metros: usa M.proj(geometría) o M.lat(perfil) para que la veta y la trama tengan el tamaño real en cualquier forma.
import * as E from "./engine.js";
import { RoundedBoxGeometry } from "/motor/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "/motor/node_modules/three/examples/jsm/utils/BufferGeometryUtils.js";
const { THREE } = E;

// ------------------------------------------------------------------ ruido rápido que empalma (tabla de 256 x 256)
const TB = (() => { const r = E.rng(90210), t = new Float32Array(65536); for (let i = 0; i < 65536; i++) t[i] = r(); return t; })();
/** ruido de valor; px, py = periodo en celdas (enteros) */
export const nz = (x, y, px, py = px, s = 0) => {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const x0 = ((xi % px) + px) % px, x1 = (x0 + 1) % px, y0 = ((yi % py) + py) % py, y1 = (y0 + 1) % py, k = s * 7919;
  const a = TB[(x0 + y0 * 256 + k) & 65535], b = TB[(x1 + y0 * 256 + k) & 65535], c = TB[(x0 + y1 * 256 + k) & 65535], d = TB[(x1 + y1 * 256 + k) & 65535];
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy; };
export const fbm = (u, v, P = 4, oct = 4, s = 0) => { let a = 0, w = 0.5, t = 0, p = P; for (let o = 0; o < oct; o++) { a += w * nz(u * p, v * p, p, p, s + o); t += w; w *= 0.5; p *= 2; } return a / t; };
/** celdas (cuero, barro agrietado): distancia al borde más cercano (0 = grieta) y número de celda */
const celdas = (u, v, P, s) => { const x = u * P, y = v * P, xi = Math.floor(x), yi = Math.floor(y); let a = 9, b = 9, id = 0;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const cx = ((xi + i) % P + P) % P, cy = ((yi + j) % P + P) % P, k = (cx + cy * 256 + s * 4801) & 65535, dx = xi + i + 0.15 + 0.7 * TB[k] - x, dy = yi + j + 0.15 + 0.7 * TB[(k + 13007) & 65535] - y, d = Math.sqrt(dx * dx + dy * dy);
    if (d < a) { b = a; a = d; id = TB[(k + 777) & 65535]; } else if (d < b) b = d; } return [b - a, id]; };
const sst = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const TEX = new Map();
const azar = E.rng(4242); // corrimiento de la textura de cada pieza (dos tablas nunca muestran la misma veta)
/** fn(u, v) → [r, g, b (0..1, multiplica al color), alto 0..1, aspereza 0..1, metal 0..1]. Devuelve { map, bump, orm } */
export function tex(key, size, fn) {
  if (TEX.has(key)) return TEX.get(key);
  const cs = [0, 1, 2].map(() => { const c = document.createElement("canvas"); c.width = c.height = size; return c; }), im = cs.map((c) => c.getContext("2d").createImageData(size, size));
  for (let y = 0, k = 0; y < size; y++) for (let x = 0; x < size; x++, k += 4) { const q = fn(x / size, y / size);
    im[0].data[k] = q[0] * 255; im[0].data[k + 1] = q[1] * 255; im[0].data[k + 2] = q[2] * 255; im[1].data[k] = im[1].data[k + 1] = im[1].data[k + 2] = q[3] * 255;
    im[2].data[k] = 255; im[2].data[k + 1] = (q[4] ?? 1) * 255; im[2].data[k + 2] = (q[5] ?? 1) * 255; im[0].data[k + 3] = im[1].data[k + 3] = im[2].data[k + 3] = 255; }
  const [map, bump, orm] = cs.map((c, i) => { c.getContext("2d").putImageData(im[i], 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (!i) t.colorSpace = THREE.SRGBColorSpace; return t; });
  const o = { map, bump, orm }; TEX.set(key, o); return o;
}
const L3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const gris = (k, h = k, r = 1, m = 1) => [k, k, k, h, r, m];

/** líneas finas al azar (rayas de uso): mapa 0..1 precalculado */
const RAYAS = new Map();
const rayas = (size, n, s, largo = [20, 160]) => { const k = size + "|" + n + "|" + s; if (RAYAS.has(k)) return RAYAS.get(k); const a = new Float32Array(size * size), r = E.rng(s * 101 + 7);
  for (let i = 0; i < n; i++) { let x = r() * size, y = r() * size, th = r() * 6.283; const L = largo[0] + r() * r() * (largo[1] - largo[0]), cv = (r() - 0.5) * 0.02, f = 0.25 + 0.75 * r(); for (let j = 0; j < L; j++) { x += Math.cos(th); y += Math.sin(th); th += cv; a[((Math.floor(y) % size + size) % size) * size + ((Math.floor(x) % size + size) % size)] += f * Math.sin(Math.PI * j / L); } } RAYAS.set(k, a); return a; };

export const T = {
  // veta a lo largo de u (1.2 m), v = 0.4 m: anillos de crecimiento, fibras, poros y nudos
  madera: () => { const nud = [[0.22, 0.3, 1], [0.71, 0.74, 0.7], [0.5, 0.08, 0.45]];
    return tex("madera", 1024, (u, v) => { let w = 3.1 * fbm(u, v, 2, 2, 3) + 0.45 * nz(u * 6, v * 24, 6, 24, 9), nk = 0; for (const [a, b, k] of nud) { let dx = Math.abs(u - a); dx = Math.min(dx, 1 - dx) * 3; let dy = Math.abs(v - b); dy = Math.min(dy, 1 - dy); const d2 = (dx * dx * 1.6 + dy * dy) * 420 / k; w += 2.2 * k * Math.exp(-d2 * 0.14); nk = Math.max(nk, Math.exp(-d2 * 1.5)); }
      let q = v * 17 + w; q -= Math.floor(q); const an = q < 0.86 ? Math.pow(q / 0.86, 2.6) : 1 - (q - 0.86) / 0.14, fi = nz(u * 20, v * 256, 20, 256, 21), f2 = nz(u * 48, v * 128, 48, 128, 22), po = sst(0.8, 0.95, nz(u * 64, v * 256, 64, 256, 23)) * (0.4 + 0.6 * an), g = fbm(u, v, 3, 3, 31);
      const k = 0.34 * an + 0.26 * fi + 0.16 * f2 + 0.42 * (g - 0.5) + 0.5 * nk + 0.34 * po, c = L3([1, 0.96, 0.9], [0.46, 0.35, 0.26], Math.max(0, Math.min(1, k * 0.92))); return [c[0], c[1], c[2], 0.72 - 0.2 * an - 0.16 * fi - 0.42 * po + 0.1 * nk, 0.62 + 0.2 * an + 0.16 * fi]; }); },
  // rayas de uso, huellas y manchas de brillo (metal pulido, barniz, pintura, plástico liso)
  uso: () => { const a = rayas(512, 420, 3); return tex("uso", 512, (u, v) => { const r = a[Math.floor(v * 512) * 512 + Math.floor(u * 512)], m = fbm(u, v, 3, 5, 5), h = sst(0.5, 0.75, fbm(u, v, 5, 3, 15)); const k = 1 - 0.05 * (1 - m); return [k, k, k, 0.6 - 0.25 * Math.min(1, r) + 0.02 * m, Math.min(1, 0.6 + 0.16 * h + 0.4 * Math.min(1, r) + 0.1 * m)]; }); },
  cepillado: () => tex("cepillado", 512, (u, v) => { const a = nz(u * 5, v * 256, 5, 256, 2), b = nz(u * 16, v * 256, 16, 256, 4), m = fbm(u, v, 3, 4, 6), k = 0.86 + 0.14 * (0.6 * a + 0.4 * b); return [k, k, k, 0.35 + 0.35 * a + 0.2 * b, 0.6 + 0.3 * a + 0.15 * m]; }),
  martillado: () => tex("martillado", 512, (u, v) => { const [d, id] = celdas(u, v, 22, 3), m = fbm(u, v, 4, 5, 8), k = 0.7 + 0.3 * m; return [k, k * 0.98, k * 0.94, Math.min(1, d * 1.5) * 0.8 + 0.1 * id, 0.65 + 0.3 * (1 - m)]; }),
  oxido: () => tex("oxido", 512, (u, v) => { const m = fbm(u, v, 4, 6, 41), f = fbm(u, v, 24, 3, 44), o = sst(0.47, 0.6, m + 0.14 * (f - 0.5)), c = L3([0.62, 0.6, 0.58], L3([0.5, 0.22, 0.08], [0.78, 0.42, 0.18], f), o); return [c[0], c[1], c[2], 0.4 + 0.35 * o * f + 0.1 * o, 0.5 + 0.45 * o, 1 - o]; }),
  // pintura gastada: donde se saltó se ve el fondo (metal u madera más oscura)
  pintura: () => { const a = rayas(512, 160, 8, [10, 80]); return tex("pintura", 512, (u, v) => { const m = fbm(u, v, 5, 6, 51), f = fbm(u, v, 28, 2, 54), s = sst(0.66, 0.7, m + 0.1 * (f - 0.5)), b = sst(0.6, 0.66, m + 0.1 * (f - 0.5)) - s, r = Math.min(1, a[Math.floor(v * 512) * 512 + Math.floor(u * 512)]) * 0.5; const t = fbm(u, v, 3, 3, 57), k = 0.9 + 0.1 * t, c = L3([k, k, k], [0.3, 0.27, 0.25], Math.min(1, s + 0.15 * r)); return [c[0] * (1 - 0.12 * b), c[1] * (1 - 0.12 * b), c[2] * (1 - 0.12 * b), 0.62 - 0.4 * s + 0.12 * b - 0.12 * r + 0.05 * f, 0.55 + 0.35 * s + 0.2 * r + 0.1 * t]; }); },
  esmalte: () => tex("esmalte", 512, (u, v) => { const m = fbm(u, v, 6, 3, 61), g = nz(u * 90, v * 90, 90, 90, 63) > 0.985 ? 0.8 : 1, k = 0.965 + 0.035 * m; return [k * (0.9 + 0.1 * g), k * (0.88 + 0.12 * g), k * (0.82 + 0.18 * g), 0.4 + 0.3 * m, 0.7 + 0.3 * m]; }),
  grano: () => tex("grano", 512, (u, v) => { const [d] = celdas(u, v, 80, 7), m = fbm(u, v, 4, 4, 9), k = 0.93 + 0.07 * m; return [k, k, k, 0.3 + 0.6 * Math.min(1, d * 1.6), 0.75 + 0.2 * m]; }),
  cuero: () => tex("cuero", 1024, (u, v) => { const wu = u + 0.012 * fbm(u, v, 8, 2, 71), wv = v + 0.012 * fbm(u, v, 8, 2, 72), [d, id] = celdas(wu, wv, 44, 5), [d2] = celdas(wu, wv, 9, 6), m = fbm(u, v, 4, 5, 73), a = sst(0.02, 0.28, d), arr = sst(0.0, 0.07, d2 + 0.05 * (m - 0.5)); const k = (0.66 + 0.34 * a) * (0.8 + 0.2 * arr) * (0.82 + 0.3 * m) * (0.95 + 0.07 * id); return [Math.min(1, k * 1.02), Math.min(1, k * 0.98), Math.min(1, k * 0.94), 0.15 + 0.6 * a * (0.7 + 0.3 * id) + 0.2 * arr, 0.85 - 0.25 * a + 0.12 * m]; }),
  // tela: hilos por encima y por debajo (tile = 0.1 m → 48 hilos)
  trama: () => tex("trama", 512, (u, v) => { const N = 48, x = u * N, y = v * N, p = (Math.floor(x) + Math.floor(y)) % 2, fx = x % 1 - 0.5, fy = y % 1 - 0.5, h = p ? Math.cos(fx * 2.6) * (0.75 + 0.25 * Math.cos(fy * 5)) : Math.cos(fy * 2.6) * (0.75 + 0.25 * Math.cos(fx * 5)), hi = nz(x * 1, y * 6, N, N * 6 > 256 ? 256 : N * 6, 81), m = fbm(u, v, 4, 3, 83), k = 0.6 + 0.34 * h + 0.08 * (hi - 0.5) + 0.1 * (m - 0.5); return gris(Math.min(1, k), 0.1 + 0.8 * h, 0.9 + 0.1 * m); }),
  lana: () => tex("lana", 512, (u, v) => { const N = 14, x = u * N, y = v * N * 1.5, fx = x % 1 - 0.5, sg = Math.sign(fx), yy = y + Math.abs(fx) * 1.1, h = Math.cos((Math.abs(fx) - 0.25) * 6) * (0.72 + 0.28 * Math.sin(yy * 6.283)), pe = nz(u * 128 + sg, v * 128, 128, 128, 87), k = 0.55 + 0.3 * Math.max(0, h) + 0.2 * pe; return gris(Math.min(1, k), 0.75 * Math.max(0, h) + 0.25 * pe, 1); }),
  // totora o mimbre tejido (tile = 0.24 m)
  mimbre: () => tex("mimbre", 512, (u, v) => { const nx = 8, ny = 24, x = u * nx, y = v * ny, p = (Math.floor(x) + Math.floor(y)) % 2, fx = x % 1, fy = y % 1 - 0.5, on = p ? Math.sin(fx * Math.PI) : 0.15 + 0.2 * Math.abs(Math.cos(fx * Math.PI)), h = on * Math.sqrt(Math.max(0, 1 - fy * fy * 3.4)), fi = nz(u * 32, v * 256, 32, 256, 91), t = TB[(Math.floor(y) * 131 + Math.floor((x + (Math.floor(y) % 2)) / 2) * 17) & 65535], c = L3([1, 0.88, 0.66], [0.72, 0.52, 0.3], 0.55 * t + 0.35 * fi), k = 0.3 + 0.7 * sst(0, 0.6, h); return [c[0] * k, c[1] * k, c[2] * k, h * 0.9 + 0.06 * fi, 0.7 + 0.2 * fi]; }),
  costra: () => tex("costra", 512, (u, v) => { const m = fbm(u, v, 4, 5, 95), f = fbm(u, v, 30, 3, 97), [d] = celdas(u, v, 13, 9), gr = 1 - sst(0, 0.05, d), hr = sst(0.55, 0.7, fbm(u, v, 9, 4, 99)); let c = L3([1, 0.86, 0.66], [0.72, 0.46, 0.26], sst(0.32, 0.78, m)); c = L3(c, [1, 0.97, 0.92], 0.75 * hr * f); c = L3(c, [0.55, 0.36, 0.2], 0.2 * gr); return [c[0], c[1], c[2], 0.45 + 0.35 * f - 0.12 * gr + 0.2 * m, 0.72 + 0.2 * f]; }),
  greda: () => tex("greda", 512, (u, v) => { const l = nz(0, v * 90, 1, 90, 101), m = fbm(u, v, 4, 5, 103), pu = nz(u * 150, v * 150, 150, 150, 105) > 0.95 ? 1 : 0, k = 0.78 + 0.16 * m + 0.08 * l - 0.16 * pu; return [k, k * 0.98, k * 0.96, 0.4 + 0.3 * l + 0.15 * m - 0.2 * pu, 0.8 + 0.18 * m]; }),
  hormigon: () => tex("hormigon", 512, (u, v) => { const m = fbm(u, v, 3, 6, 111), f = fbm(u, v, 40, 2, 113), po = 0.6 * sst(0.93, 0.98, nz(u * 90, v * 90, 90, 90, 115)), k = 0.74 + 0.34 * (m - 0.5) + 0.14 * (f - 0.5) + 0.12 - 0.35 * po; return [k, k * 0.99, k * 0.97, 0.6 + 0.2 * f - 0.5 * po, 0.92]; }),
  papel: () => tex("papel", 512, (u, v) => { const f = fbm(u, v, 40, 3, 121), m = fbm(u, v, 3, 4, 123), k = 0.94 + 0.05 * f - 0.05 * (1 - m); return [k, k * 0.99, k * 0.955, 0.4 + 0.25 * f + 0.25 * m, 0.95]; }),
  corcho: () => tex("corcho", 256, (u, v) => { const [d, id] = celdas(u, v, 20, 11), m = fbm(u, v, 5, 4, 125), k = 0.62 + 0.3 * id * sst(0, 0.2, d) + 0.2 * m; return [Math.min(1, k), k * 0.9, k * 0.74, 0.3 + 0.5 * sst(0, 0.2, d), 0.95]; }),
  // rejilla de micrófono y parlante (tile = 0.02 m → 8 huecos)
  rejilla: () => tex("rejilla", 256, (u, v) => { const N = 8, x = (u * N) % 1 - 0.5, y = (v * N) % 1 - 0.5, h = Math.max(Math.cos(x * 6.283) * -0.5 + 0.5, Math.cos(y * 6.283) * -0.5 + 0.5), s = sst(0.3, 0.72, h); return gris(0.1 + 0.9 * s, h, 0.5 + 0.3 * (1 - s), s); }),
  perforado: () => tex("perforado", 256, (u, v) => { const N = 8, yy = Math.floor(v * N), x = (u * N + (yy % 2) * 0.5) % 1 - 0.5, y = (v * N) % 1 - 0.5, d = Math.hypot(x, y), s = sst(0.27, 0.34, d); return gris(0.05 + 0.95 * s, s, 0.55, s); }),
};

// ------------------------------------------------------------------ materiales (guardados: el mismo pedido devuelve el mismo material)
const MATS = new Map();
const guarda = (k, mk) => { if (!MATS.has(k)) MATS.set(k, mk()); return MATS.get(k); };
/** baja un poco la saturación del color pedido (los materiales reales casi nunca son color puro) */
const real = (c, k = 0.2) => { const q = new THREE.Color(c), l = 0.3 * q.r + 0.55 * q.g + 0.15 * q.b; return q.lerp(new THREE.Color(l, l, l), k); };
const con = (t, o) => ({ map: t.map, bumpMap: t.bump, roughnessMap: t.orm, ...o });
/** material suelto con reflejo del lugar */
export const std = (o, k = 1) => E.reflejo(new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0, ...o }), k);
export const fis = (o, k = 1) => E.reflejo(new THREE.MeshPhysicalMaterial({ roughness: 0.6, metalness: 0, ...o }), k);
/** barniz 0 (madera cruda) .. 1 (mueble lustrado) */
export const madera = (c = "#a9743f", o = {}) => guarda("mad" + c + JSON.stringify(o), () => { const b = o.barniz ?? 0.25; return fis({ color: real(c, 0.24), ...con(T.madera(), { bumpScale: 1.6 - 0.9 * b, roughness: 1.15 - 0.5 * b, clearcoat: b > 0.3 ? b * 0.7 : 0, clearcoatRoughness: 0.32 - 0.14 * b }) }, 0.55 + 0.45 * b); });
/** acabado: "pulido" | "cepillado" | "martillado"; rug = aspereza */
export const metal = (c = "#d4d8de", o = {}) => guarda("met" + c + JSON.stringify(o), () => { const a = o.acabado ?? "pulido", t = T[{ pulido: "uso", cepillado: "cepillado", martillado: "martillado" }[a]](); return std({ color: c, metalness: 1, ...con(t, { bumpScale: a === "martillado" ? 2.2 : a === "cepillado" ? 0.5 : 0.25, roughness: o.rug ?? { pulido: 0.32, cepillado: 0.55, martillado: 0.6 }[a] }) }, o.k ?? ([ORO, LATON].includes(c) ? 2.1 : 1.35)); });
export const ORO = "#f2b544", BRONCE = "#b07a3e", COBRE = "#c87146", ACERO = "#cdd2d8", HIERRO = "#4a4c52", CROMO = "#eef1f4", LATON = "#d2a24c";
export const oxido = (c = "#b8a89a", o = {}) => guarda("oxi" + c + JSON.stringify(o), () => { const t = T.oxido(); return std({ color: c, ...con(t, { bumpScale: 2.2, roughness: 1, metalness: 0.9, metalnessMap: t.orm }) }); });
/** pintura con uso (auto viejo, reja, juguete, banca). gasto false = pintura nueva brillante de auto */
export const pintura = (c = "#c8322e", o = {}) => guarda("pin" + c + JSON.stringify(o), () => o.gasto === false ? fis({ color: c, roughnessMap: T.uso().orm, bumpMap: T.uso().bump, bumpScale: 0.08, roughness: 0.62, metalness: o.metal ?? 0.25, clearcoat: 1, clearcoatRoughness: 0.04 }, 1.5) : fis({ color: c, ...con(T.pintura(), { bumpScale: 1.4, roughness: 0.85, clearcoat: 0.35, clearcoatRoughness: 0.35 }) }, 0.9));
export const loza = (c = "#f7f4ec", o = {}) => guarda("loz" + c + JSON.stringify(o), () => fis({ color: c, ...con(T.esmalte(), { bumpScale: 0.25, roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.05 }), ...(o.map ? { map: o.map } : {}) }, 0.95));
export const plastico = (c = "#22242a", o = {}) => guarda("pla" + c + JSON.stringify(o), () => std({ color: c, ...con(o.liso ? T.uso() : T.grano(), { bumpScale: o.liso ? 0.1 : 0.5, roughness: o.rug ?? (o.liso ? 0.4 : 0.7) }) }, 0.9));
export const goma = (c = "#1d1d20") => guarda("gom" + c, () => std({ color: c, ...con(T.grano(), { bumpScale: 0.9, roughness: 1.05 }) }, 0.5));
export const cuero = (c = "#6b3f24", o = {}) => guarda("cue" + c + JSON.stringify(o), () => fis({ color: real(c), ...con(T.cuero(), { bumpScale: 2, roughness: o.rug ?? 0.72, clearcoat: 0.18, clearcoatRoughness: 0.4 }) }, 0.8));
export const tela = (c = "#c8322e", o = {}) => guarda("tel" + c + JSON.stringify({ ...o, map: o.map?.uuid }), () => fis({ color: c, ...con(o.lana ? T.lana() : T.trama(), { bumpScale: o.lana ? 3 : 1.4, roughness: 1, sheen: 0.6, sheenRoughness: 0.55, sheenColor: new THREE.Color(c).lerp(new THREE.Color("#ffffff"), 0.5) }) }, 0.5));
export const mimbre = (c = "#dcae6a") => guarda("mim" + c, () => std({ color: c, ...con(T.mimbre(), { bumpScale: 5, roughness: 0.95 }) }, 0.6));
export const costra = (c = "#f0c48a") => guarda("cos" + c, () => std({ color: real(c, 0.12), ...con(T.costra(), { bumpScale: 2.6, roughness: 0.85 }) }, 0.7));
export const greda = (c = "#a8583a") => guarda("gre" + c, () => std({ color: c, ...con(T.greda(), { bumpScale: 1.6, roughness: 0.95 }) }, 0.6));
export const hormigon = (c = "#b8b4ac") => guarda("hor" + c, () => std({ color: c, ...con(T.hormigon(), { bumpScale: 2.6, roughness: 1 }) }, 0.4));
export const papel = (c = "#f4efe2") => guarda("pap" + c, () => std({ color: c, ...con(T.papel(), { bumpScale: 0.8, roughness: 1 }) }, 0.4));
export const corcho = (c = "#c99a64") => guarda("cor" + c, () => std({ color: c, ...con(T.corcho(), { bumpScale: 1.5, roughness: 1 }) }, 0.4));
export const rejilla = (c = "#c9cdd4", o = {}) => guarda("rej" + c + JSON.stringify(o), () => { const t = o.huecos ? T.perforado() : T.rejilla(); return std({ color: c, ...con(t, { bumpScale: 3, roughness: 0.6, metalness: o.metal ?? 0.9, metalnessMap: t.orm }) }, 1.1); });
/** vidrio: transparente de frente y con reflejo en los bordes, como el real. op = cuánto tiñe (0.1 claro, 0.55 botella verde) */
export const vidrio = (c = "#e6f2f2", o = {}) => guarda("vid" + c + JSON.stringify(o), () => { const m = std({ color: c, roughness: o.rug ?? 0.04, metalness: 0, transparent: true, depthWrite: false, side: o.doble ? THREE.DoubleSide : THREE.FrontSide }, o.k ?? 1.6);
  m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor; const op = (o.op ?? 0.1).toFixed(3);
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", `float fr = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 2.6), al = clamp(${op} + 0.5 * fr, 0.0, 0.92);
    vec3 esp = reflectedLight.directSpecular + reflectedLight.indirectSpecular * (1.0 + 3.0 * fr); gl_FragColor = vec4((reflectedLight.directDiffuse + reflectedLight.indirectDiffuse) * al * (0.4 + 0.5 * fr) + esp, al);`); };
  m.customProgramCacheKey = () => "vidrio" + op; m.userData.vidrio = true; m.userData.real = () => refracta({ tinte: pasa(c, Math.min(1, 1.3 * (o.op ?? 0.1))), rug: Math.max(0.02, o.rug ?? 0), ...(o.macizo ? { grosor: o.macizo, fondo: o.macizo * 1.6, enLienzo: !!o.dentro } : {}) }); return m; });
/** color con que sale la luz después de cruzar algo teñido de c. q = cuánto tiñe, g < 1 = tono menos cargado, m = claridad mínima de un color oscuro */
const pasa = (c, q = 1, g = 1, m = 0.35) => { const t = new THREE.Color(c), x = Math.max(t.r, t.g, t.b, 0.001), k = m + (1 - m) * Math.sqrt(x); return "#" + new THREE.Color(1, 1, 1).lerp(t.setRGB(...[t.r, t.g, t.b].map((v) => k * (v / x) ** g)), q).getHexString(); };
/** líquido: té, vino, agua, café (oscuro al centro, borde con reflejo) */
export const liquido = (c = "#7a3a14", o = {}) => guarda("liq" + c + JSON.stringify(o), () => { const m = fis({ color: c, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.02, transparent: o.op != null, opacity: o.op ?? 1 }, 1.1);
  const denso = (o.op ?? 1) > 0.7;
  m.userData.real = () => refracta({ tinte: pasa(c, Math.min(1, (o.op ?? 1) * 1.4), 0.62, 0.1), ...(denso ? { color: c, turbio: 0.3 } : {}), grosor: 0.06, fondo: 0.16, k: 0.9, ior: 1.33, enLienzo: true, infla: 0.0013 }); return m; });
// ------------------------------------------------------------------ vidrio y líquido de verdad (transmisión: deforman lo que está detrás)
// three dibuja primero lo opaco (piso, cartas con alphaTest, cielo) en un lienzo aparte y el vidrio lo lee corrido según la refracción.
// Ese lienzo va a la mitad del tamaño (se ve igual a través del vidrio y cuesta la cuarta parte).
E.renderer.getDrawingBufferSize = (v) => { const s = E.renderer.getSize(v); return s.set(Math.max(1, Math.ceil(s.x * 0.5)), Math.max(1, Math.ceil(s.y * 0.5))); };
const REFRACTA = THREE.ShaderChunk.transmission_pars_fragment
  .replace("vec4 getIBLVolumeRefraction(", "uniform float uFondo, uK;\n\tvec4 getIBLVolumeRefraction(")
  .replace("vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );", `
    float esc = length(modelMatrix[1].xyz), camino; vec3 r1 = refract(-v, n, 1.0 / ior), transmissionRay;
    if (uFondo > 0.0) { // cuerpo macizo (líquido, lupa, hielo): el rayo se dobla al entrar y otra vez al salir, y sigue hasta el fondo
      camino = thickness * esc * max(dot(r1, -n), 0.12); transmissionRay = r1 * camino + (2.0 * dot(-v, r1) * r1 + v) * uFondo * esc; }
    else { camino = thickness * esc * (1.0 + 6.0 * pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 3.0)); transmissionRay = r1 * camino; } // pared delgada: casi no dobla de frente, mucho en el canto
    transmissionRay = mix(-v * length(transmissionRay), transmissionRay, uK);`)
  .replace("length( transmissionRay ), attenuationColor", "camino, attenuationColor")
  .replace("refractionCoords /= 2.0;", "refractionCoords /= 2.0; refractionCoords = 1.0 - abs(1.0 - mod(refractionCoords, 2.0)); // fuera de cuadro: espejo, no borde negro ni rayas");
/** material con transmisión. grosor = pared (m) o diámetro del cuerpo; fondo > 0 = cuerpo macizo que invierte la imagen (m hasta lo de atrás); tinte = color que queda al cruzar un grosor */
function refracta({ tinte = "#f2faf8", grosor = 0.003, fondo = 0, rug = 0.02, ior = 1.5, k = 1.3, turbio = 0, color = "#ffffff", infla = 0, enLienzo = false, emite = null } = {}) {
  const t = new THREE.Color(tinte); t.setRGB(...[t.r, t.g, t.b].map((x) => Math.min(0.999, Math.max(0.004, x))));
  const m = fis({ color, roughness: rug, ior, transmission: 1 - turbio, thickness: grosor, attenuationColor: t, attenuationDistance: grosor, specularIntensity: 1, clearcoat: rug > 0.2 ? 0 : 1, clearcoatRoughness: 0.02 }, k); if (emite) m.emissive.set(emite);
  const u = m.userData.u = { uFondo: { value: fondo }, uK: { value: 1 } };
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); s.fragmentShader = s.fragmentShader.replace("#include <transmission_pars_fragment>", REFRACTA)
    .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n normal = normalize(normal + 0.16 * normalize(vViewPosition)); // canto menos extremo: sin línea negra de un píxel")
    .replace("#include <opaque_fragment>", "outgoingLight = min(outgoingLight, mix(totalDiffuse * 1.2 + 0.02, vec3(6.0), smoothstep(0.2, 0.5, dot(normal, normalize(vViewPosition))) * (1.0 - smoothstep(0.12, 0.45, length(fwidth(normal)))))); // sin puntos blancos que titilan en los bordes\n#include <opaque_fragment>"); if (infla) s.vertexShader = s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>\n transformed += normal * ${infla.toFixed(5)};`); };
  m.customProgramCacheKey = () => "refracta" + infla;
  // el líquido también se pinta (por su cara de adelante) en el lienzo de three, así se ve a través de la pared del vaso
  if (enLienzo) { let l = THREE.DoubleSide; Object.defineProperty(m, "side", { configurable: true, get: () => l, set: (v) => { l = v === THREE.BackSide ? THREE.FrontSide : v; } }); }
  m.userData.vidrio = m.userData.refracta = true; m.userData.liquido = enLienzo; return m;
}
/** vidrio con transmisión: vidrioReal("#eef8f6", { grosor, fondo, rug, ior }). fondo > 0 para piezas macizas (lupa, bola, hielo) */
export const vidrioReal = (c = "#f0faf7", o = {}) => guarda("vre" + c + JSON.stringify(o), () => refracta({ tinte: c, ...o }));
/** vidrio esmerilado: deja pasar la luz pero borra lo de atrás. rug 0.25 (baño) .. 0.7 (ampolleta) */
export const esmerilado = (c = "#eef6f4", o = {}) => vidrioReal(c, { rug: 0.42, grosor: 0.006, k: 0.8, ...o });
/** vidrio de botella: el color se carga en los cantos, donde el vidrio es más grueso */
export const vidrioColor = (c = "#5fa866", o = {}) => vidrioReal(c, { grosor: 0.0035, ...o });
const LIQ = { agua: { tinte: "#e4f4f6", ior: 1.33 }, jugo: { tinte: "#f0a020", color: "#f59a1c", turbio: 0.55, ior: 1.35 }, vino: { tinte: "#7a0c20", ior: 1.34 }, te: { tinte: "#b8581a", ior: 1.33 } };
/** líquido con transmisión: "agua" | "jugo" | "vino" | "te" o un color. grosor = diámetro del vaso, fondo = distancia a lo de atrás (más = imagen más chica e invertida) */
export const liquidoReal = (c = "agua", o = {}) => guarda("lre" + c + JSON.stringify(o), () => refracta({ grosor: 0.06, fondo: 0.16, k: 0.9, enLienzo: true, ...(LIQ[c] ?? { tinte: c, ior: 1.34 }), ...o }));

// Cambio automático: un objeto de vidrio usa la versión real solo si ocupa más de un 6 % del alto del cuadro (más chico no se nota y cuesta).
// El color cambia un poco al cruzar ese límite: si la cámara lo cruza dentro de un plano, fija { real: true } en el objeto y no habrá salto.
// AUTO.on = false lo apaga en toda la historia; { real: true | false } manda en cada objeto.
export const AUTO = { on: true, desde: 0.06, hasta: 0.09 }; // porción del alto del cuadro
const VASOS = [], tV = new THREE.Vector3(), tS = new THREE.Vector3();
const eligeVidrio = (cam) => { for (const e of VASOS) {
  let k = 1; if (e.real !== true) { if (!AUTO.on) k = 0; else { e.G.updateWorldMatrix(true, false); const d = tV.copy(e.c).applyMatrix4(e.G.matrixWorld).distanceTo(cam.position), s = tS.setFromMatrixColumn(e.G.matrixWorld, 1).length(); k = sst(AUTO.desde, AUTO.hasta, 2 * e.r * s / (2 * Math.max(0.05, d) * Math.tan(cam.fov * Math.PI / 360))); } }
  for (const p of e.ps) { if (p.me.material !== p.a && p.me.material !== p.b) continue; // pase de normales: no tocar
    if (k > 0 && !p.b) { p.b = p.a.userData.real(); if (p.b === p.a) p.b = null; } const re = k > 0 && !!p.b; if (re) { p.b.envMap = p.a.envMap ?? p.b.envMap; p.b.userData.u.uK.value = k; }
    p.me.material = re ? p.b : p.a; p.me.renderOrder = re ? 0 : p.ro; p.me.userData.nd = re ? (p.b.userData.liquido ? "hide" : undefined) : p.nd; } } };
{ const antes = E.scene.onBeforeRender; E.scene.onBeforeRender = (r, s, cam, t) => { antes?.call(E.scene, r, s, cam, t); if (VASOS.length) eligeVidrio(cam); }; }
/** anota un grupo para que sus piezas de vidrio y líquido cambien a la versión real. real: true siempre, false nunca, undefined según tamaño en cuadro */
export function vidriosDe(G, real) { if (real === false) return G; const ps = []; G.traverse((me) => { if (me.isMesh && me.material.userData?.real) ps.push({ me, a: me.material, b: null, ro: me.renderOrder, nd: me.userData.nd }); });
  if (!ps.some((p) => p.a.userData.vidrio)) return G; const b = new THREE.Box3(); for (const c of G.children) if (c.isMesh) { c.geometry.computeBoundingBox(); b.union(c.geometry.boundingBox); } const s = b.getBoundingSphere(new THREE.Sphere()); VASOS.push({ G, real, ps, c: s.center, r: s.radius }); return G; }

/** objeto que brilla (ampolleta, pantalla): igual que E.brillo pero con nombre corto */
export const luz = (c = "#ffe2ad", k = 4, siempre = true, dia = null) => E.brillo(c, k, siempre, dia);

// ------------------------------------------------------------------ dibujo sobre objetos (etiquetas, letreros, diarios)
export const FUENTE = '"Archivo Black", "DejaVu Sans", sans-serif';
export const lienzo = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData = { g, c }; return t; };
/** texto que se achica hasta caber en ancho */
export const texto = (g, t, x, y, px, ancho, o = {}) => { let s = px; do { g.font = `${o.peso ?? 900} ${s}px ${o.fuente ?? FUENTE}`; s -= Math.max(1, px * 0.04); } while (g.measureText(t).width > ancho && s > 6); g.textAlign = o.al ?? "center"; g.textBaseline = "middle"; g.fillText(t, x, y); };
/** superficie impresa (papel, etiqueta, cartel): lienzo + relieve del papel */
export const impreso = (t, o = {}) => { const p = T.papel(); return fis({ map: t, bumpMap: p.bump, bumpScale: 0.35, roughness: o.brillo ? 0.35 : 0.85, clearcoat: o.brillo ? 0.6 : 0, clearcoatRoughness: 0.2, transparent: !!o.recorte, alphaTest: o.recorte ? 0.4 : 0 }, 0.6); };

// ------------------------------------------------------------------ geometría con medidas reales
/** caja con cantos redondeados (r en m), centrada */
export const rc = (w, h, d, r = 0.008, seg = 3) => proj(new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2.02, h / 2.02, d / 2.02)), { tile: 0.3 });
/** pone la textura en metros proyectando por la cara dominante. eje = dirección de la veta ("x" | "y" | "z"); tile = [largo, ancho] en m */
export function proj(g0, o = {}) {
  const g = g0.index ? g0.toNonIndexed() : g0; if (!g.attributes.normal) g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2), [tu, tv] = Array.isArray(o.tile) ? o.tile : [o.tile ?? 0.5, o.tile ?? 0.5], ou = o.off?.[0] ?? azar(), ov = o.off?.[1] ?? azar(), I = { x: 0, y: 1, z: 2 };
  let eje = o.eje; if (!eje) { g.computeBoundingBox(); const s = g.boundingBox.getSize(new THREE.Vector3()); eje = s.x >= s.y && s.x >= s.z ? "x" : s.y >= s.z ? "y" : "z"; }
  const e = I[eje], q = [0, 0, 0], c = [0, 0, 0];
  for (let i = 0; i < p.count; i += 3) { q[0] = q[1] = q[2] = 0; for (let j = 0; j < 3; j++) { q[0] += n.getX(i + j); q[1] += n.getY(i + j); q[2] += n.getZ(i + j); } const a = q.map(Math.abs), d = a[0] > a[1] && a[0] > a[2] ? 0 : a[1] > a[2] ? 1 : 2, U = d === e ? (e + 1) % 3 : e, V = 3 - d - U;
    for (let j = 0; j < 3; j++) { c[0] = p.getX(i + j); c[1] = p.getY(i + j); c[2] = p.getZ(i + j); uv[(i + j) * 2] = c[U] / tu + ou; uv[(i + j) * 2 + 1] = c[V] / tv + ov + (d === 1 ? 0.37 : 0); } }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); return g;
}
/** tablón de madera con veta a lo largo */
export const tabla = (w, h, d, r = 0.006, o = {}) => proj(rc(w, h, d, r, 2), { tile: [1.2, 0.4], ...o });
/** suaviza las esquinas de un perfil [[x, y], ...] con radio e (así los bordes agarran luz) */
export const bisel = (pf, e = 0.003) => { const o = [pf[0]]; for (let i = 1; i < pf.length - 1; i++) { const a = pf[i - 1], b = pf[i], c = pf[i + 1], u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]], lu = Math.hypot(...u) || 1, lv = Math.hypot(...v) || 1, cs = (u[0] * v[0] + u[1] * v[1]) / (lu * lv); if (cs < -0.93) { o.push(b); continue; } const r = Math.min(e, lu * 0.45, lv * 0.45), A = [b[0] + u[0] / lu * r, b[1] + u[1] / lu * r], C = [b[0] + v[0] / lv * r, b[1] + v[1] / lv * r]; o.push(A, [(A[0] + C[0]) / 4 + b[0] / 2, (A[1] + C[1]) / 4 + b[1] / 2], C); } o.push(pf[pf.length - 1]); return o; };
/** curva suave que pasa por los puntos (para perfiles de loza, botellas, copas) */
export const curva = (pts, n = 40) => new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(n).map((v) => [Math.max(0, v.x), v.y]);
/** pieza torneada; perfil [[radio, alto], ...] de abajo hacia arriba por fuera. tile en m */
export function lat(pf, seg = 40, o = {}) {
  const P = o.e === 0 ? pf : bisel(pf, o.e ?? 0.003), g = new THREE.LatheGeometry(P.map(([x, y]) => new THREE.Vector2(x, y)), seg, o.f0 ?? 0, o.fl ?? 2 * Math.PI), uv = g.attributes.uv, m = P.length, tile = Array.isArray(o.tile) ? o.tile : [o.tile ?? 0.3, o.tile ?? 0.3]; if (o.uv === false) return g.toNonIndexed();
  let l = 0, rm = 0; const s = [0]; for (let i = 1; i < m; i++) { l += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); s.push(l); rm = Math.max(rm, P[i][0]); } const nu = Math.max(1, Math.round((o.fl ?? 2 * Math.PI) * rm / tile[0])), of = azar();
  for (let i = 0; i <= seg; i++) for (let j = 0; j < m; j++) { const a = i / seg * nu, b = s[j] / tile[1]; o.gira ? uv.setXY(i * m + j, b + of, a) : uv.setXY(i * m + j, a, b + of); } return g.toNonIndexed();
}
/** tubo que sigue puntos 3D; r = radio o función t → radio */
export function tubo(pts, r = 0.01, n = 32, k = 10, o = {}) {
  const c = pts.length === 2 ? new THREE.LineCurve3(new THREE.Vector3(...pts[0]), new THREE.Vector3(...pts[1])) : new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), !!o.cerrado), g = new THREE.TubeGeometry(c, n, 1, k, !!o.cerrado), p = g.attributes.position, nn = g.attributes.normal, uv = g.attributes.uv, L = c.getLength(), v = new THREE.Vector3(), t = o.tile ?? 0.2, rr0 = typeof r === "function" ? r(0.5) : r, nu = Math.max(1, Math.round(2 * Math.PI * rr0 / t));
  for (let i = 0; i <= n; i++) { c.getPointAt(o.cerrado ? (i / n) % 1 : i / n, v); const R = typeof r === "function" ? r(i / n) : r; for (let j = 0; j <= k; j++) { const q = i * (k + 1) + j; p.setXYZ(q, v.x + nn.getX(q) * R, v.y + nn.getY(q) * R, v.z + nn.getZ(q) * R); uv.setXY(q, i / n * L / t, j / k * nu); } }
  const out = g.toNonIndexed(); if (o.tapas === false || o.cerrado) return out;
  const caps = [0, 1].map((e) => { const R = typeof r === "function" ? r(e) : r, s = new THREE.SphereGeometry(R, k, 6); c.getPointAt(e, v); s.translate(v.x, v.y, v.z); return s.toNonIndexed(); }); return mergeGeometries([out, ...caps]);
}
/** figura plana [[x, y], ...] con espesor d (en z, centrada) y canto redondeado */
export const plancha = (pts, d = 0.02, e = 0.003, o = {}) => { const s = Array.isArray(pts) ? new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))) : pts, g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.0005, d - 2 * e), bevelEnabled: e > 0, bevelSize: e, bevelThickness: e, bevelOffset: -e, bevelSegments: o.seg ?? 2, curveSegments: o.cs ?? 20 }); g.translate(0, 0, -d / 2 + e); return proj(g, { tile: o.tile ?? [1.2, 0.4], eje: o.eje }); };
// ------------------------------------------------------------------ bisel + subdivisión para cualquier geometría de aristas duras
const SUAVES = new Map();
/** suaviza(geometría, { bisel, niveles }) → cantos redondeados y curvas subdivididas (Catmull-Clark con pliegues). Para cajas simples basta rc().
 *  bisel = radio del canto en m (por defecto 4 % del lado menor); niveles = subdivisiones (0..3); seg = tramos del canto; angulo = desde cuántos grados una arista es dura;
 *  pliegue = en cuántos niveles la arista resiste (Infinity = canto firme; 1 = se ablanda como cojín); tile, off, eje = como en proj; clave = guarda el resultado */
export function suaviza(geo, o = {}) {
  if (o.clave && SUAVES.has(o.clave)) return SUAVES.get(o.clave);
  const V3 = THREE.Vector3, src = geo.index ? geo.toNonIndexed() : geo, sp = src.attributes.position, niveles = Math.min(3, o.niveles ?? 2), cosD = Math.cos((o.angulo ?? 35) * Math.PI / 180), seg = Math.max(1, o.seg ?? 3), KE = (a, b) => a * 4194304 + b;
  src.computeBoundingBox(); const dim = src.boundingBox.getSize(new V3()), dia = dim.length() || 1, menor = Math.min(...[dim.x, dim.y, dim.z].filter((q) => q > dia * 1e-4)), B = o.bisel ?? menor * 0.04;
  // 1. junta vértices repetidos y une triángulos del mismo plano en una sola cara
  let P = [], F = []; { const id = new Map(), q = dia * 1e-5, idx = []; for (let i = 0; i < sp.count; i++) { const v = new V3().fromBufferAttribute(sp, i), k = [v.x, v.y, v.z].map((x) => Math.round(x / q)).join(","); if (!id.has(k)) { id.set(k, P.length); P.push(v); } idx.push(id.get(k)); }
    for (let i = 0; i < idx.length; i += 3) if (idx[i] !== idx[i + 1] && idx[i + 1] !== idx[i + 2] && idx[i] !== idx[i + 2]) F.push([idx[i], idx[i + 1], idx[i + 2]]); }
  const normal = (f) => { const n = new V3(); for (let i = 0; i < f.length; i++) { const a = P[f[i]], b = P[f[(i + 1) % f.length]]; n.x += (a.y - b.y) * (a.z + b.z); n.y += (a.z - b.z) * (a.x + b.x); n.z += (a.x - b.x) * (a.y + b.y); } return n.normalize(); };
  const medias = () => { const h = new Map(); F.forEach((f, i) => f.forEach((a, j) => h.set(KE(a, f[(j + 1) % f.length]), i))); return h; };
  F = F.filter((f) => normal(f).lengthSq() > 0.5);
  { const h = medias(), N = F.map(normal), g = F.map((_, i) => i), raiz = (i) => { while (g[i] !== i) i = g[i] = g[g[i]]; return i; }; F.forEach((f, i) => f.forEach((a, j) => { const k = h.get(KE(f[(j + 1) % 3], a)); if (k !== undefined && N[i].dot(N[k]) > 0.99999) g[raiz(i)] = raiz(k); }));
    const gr = new Map(); F.forEach((_, i) => { const r = raiz(i); (gr.get(r) ?? gr.set(r, []).get(r)).push(i); }); const out = [];
    for (const l of gr.values()) { const sig = new Map(); let n = 0, ok = l.length > 1; for (const i of l) F[i].forEach((a, j) => { const b = F[i][(j + 1) % 3], k = h.get(KE(b, a)); if (k === undefined || raiz(k) !== raiz(i)) { if (sig.has(a)) ok = false; sig.set(a, b); n++; } });
      if (ok) { const ini = sig.keys().next().value, f = [ini]; let c = sig.get(ini); while (c !== ini && c !== undefined && f.length <= n) { f.push(c); c = sig.get(c); }
        if (c === ini && f.length === n) { const ce = f.reduce((s, a) => s.add(P[a]), new V3()).divideScalar(n), nn = N[l[0]]; ok = f.every((a, j) => P[a].clone().sub(ce).cross(P[f[(j + 1) % n]].clone().sub(ce)).dot(nn) > dia * dia * 1e-9); } else ok = false; if (ok) { out.push(f); continue; } }
      for (const i of l) out.push(F[i]); } F = out; }
  // 2. aristas duras: ángulo grande o borde abierto. dura: arista → niveles que le quedan de pliegue
  const kE = (a, b) => a < b ? KE(a, b) : KE(b, a); let dura = new Map(), borde = new Set();
  { const h = medias(), N = F.map(normal); F.forEach((f, i) => f.forEach((a, j) => { const b = f[(j + 1) % f.length], k = h.get(KE(b, a)); if (k === undefined) { dura.set(kE(a, b), Infinity); borde.add(kE(a, b)); } else if (N[i].dot(N[k]) < cosD) dura.set(kE(a, b), o.pliegue ?? Infinity); })); }
  // 3. Catmull-Clark: las aristas duras se subdividen solo a lo largo de sí mismas (el cilindro se redondea, la caja no se hunde)
  for (let L = 0; L < niveles; L++) {
    const n0 = P.length, cf = F.map((f) => f.reduce((s, a) => s.add(P[a]), new V3()).divideScalar(f.length)), ar = new Map(), vf = P.map(() => []), ve = P.map(() => []);
    F.forEach((f, i) => f.forEach((a, j) => { vf[a].push(i); const b = f[(j + 1) % f.length], k = kE(a, b); let e = ar.get(k); if (!e) { ar.set(k, e = { a, b, c: [], s: dura.get(k) ?? 0 }); ve[a].push(e); ve[b].push(e); } e.c.push(i); }));
    const NP = P.map((p, i) => { const d = ve[i].filter((e) => e.s > 0), n = vf[i].length; if (!n || d.length > 2) return p.clone(); if (d.length === 2) { const q = d.map((e) => P[e.a === i ? e.b : e.a]), u = q[0].clone().sub(p).normalize(), w = q[1].clone().sub(p).normalize(); return u.dot(w) > -0.5 ? p.clone() : p.clone().multiplyScalar(0.75).addScaledVector(q[0], 0.125).addScaledVector(q[1], 0.125); }
      const Q = new V3(), R = new V3(); for (const f of vf[i]) Q.add(cf[f]); for (const e of ve[i]) R.add(P[e.a]).add(P[e.b]); return Q.divideScalar(n * n).add(R.divideScalar(ve[i].length * n)).addScaledVector(p, (n - 3) / n); });
    cf.forEach((c) => NP.push(c)); const nd = new Map(), nb = new Set();
    for (const [k, e] of ar) { const m = P[e.a].clone().add(P[e.b]); e.i = NP.length; NP.push(e.s > 0 || e.c.length < 2 ? m.multiplyScalar(0.5) : m.add(cf[e.c[0]]).add(cf[e.c[1]]).multiplyScalar(0.25)); if (e.s > 1) for (const q of [e.a, e.b]) { nd.set(kE(q, e.i), e.s - 1); if (borde.has(k)) nb.add(kE(q, e.i)); } }
    const NF = []; F.forEach((f, i) => f.forEach((a, j) => { const p = f[(j + f.length - 1) % f.length], s = f[(j + 1) % f.length]; NF.push([a, ar.get(kE(a, s)).i, n0 + i, ar.get(kE(p, a)).i]); })); P = NP; F = NF; dura = nd; borde = nb; }
  // 4. bisel redondo: cada esquina de cara se corre hacia adentro y el hueco se llena con un arco
  const h = medias(), N = F.map(normal), sal = { p: [], n: [] }, tri = (...v) => { const a = v[1].p.clone().sub(v[0].p).cross(v[2].p.clone().sub(v[0].p)); if (a.length() < dia * dia * 1e-12) return; for (const q of v) { sal.p.push(q.p.x, q.p.y, q.p.z); sal.n.push(q.n.x, q.n.y, q.n.z); } };
  const esD = (a, b) => dura.has(kE(a, b)) && !borde.has(kE(a, b)); let b = B; F.forEach((f) => f.forEach((a, j) => { const s = f[(j + 1) % f.length], p = f[(j + f.length - 1) % f.length]; if (esD(a, s)) b = Math.min(b, 0.46 * P[p].distanceTo(P[a])); if (esD(p, a)) b = Math.min(b, 0.46 * P[s].distanceTo(P[a])); }));
  const Q = F.map((f) => f.map(() => null)), sen = (u, w) => Math.max(0.3, Math.sqrt(Math.max(0, 1 - u.dot(w) ** 2))), corre = new Map(), dirDe = (a, c) => P[c].clone().sub(P[a]).normalize();
  F.forEach((f) => f.forEach((a, j) => { const s = f[(j + 1) % f.length], p = f[(j + f.length - 1) % f.length], ds = esD(a, s), dp = esD(p, a); if (ds !== dp) { const c = ds ? p : s, k = KE(a, c), l = corre.get(k) ?? corre.set(k, []).get(k); l.push(b / sen(dirDe(a, p), dirDe(a, s))); } }));
  const abierto = new Set(); for (const k of borde) { abierto.add(k % 4194304); abierto.add(Math.floor(k / 4194304)); }
  const anillo = P.map(() => null); F.forEach((f, i) => f.forEach((a, j) => { anillo[a] ??= [i, j]; }));
  F.forEach((f, i) => f.forEach((a, j) => { const s = f[(j + 1) % f.length], p = f[(j + f.length - 1) % f.length], ds = esD(a, s), dp = esD(p, a), v = P[a].clone(), us = dirDe(a, s), up = dirDe(a, p); if (!abierto.has(a)) { if (ds && dp) { const q = b / sen(us, up); v.addScaledVector(us, q).addScaledVector(up, q); } else for (const [c, u, otra] of [[s, us, dp], [p, up, ds]]) { const l = corre.get(KE(a, c)); if (l && otra) v.addScaledVector(u, l.reduce((x, y) => x + y, 0) / l.length); } }
    // normal del sector: suma de las caras vecinas hasta la próxima arista dura
    const n = N[i].clone(), pasa = (sent) => { let g = i, k = j; for (let t = 0; t < 40; t++) { const ff = F[g], o2 = sent > 0 ? ff[(k + 1) % ff.length] : ff[(k + ff.length - 1) % ff.length]; if (dura.has(kE(a, o2))) return false; g = h.get(sent > 0 ? KE(o2, a) : KE(a, o2)); if (g === undefined) return false; if (g === i) return true; k = F[g].indexOf(a); n.add(N[g]); } return true; }; if (!pasa(1)) pasa(-1); Q[i][j] = { p: v, n: n.normalize() }; }));
  F.forEach((f, i) => { for (let j = 1; j < f.length - 1; j++) tri(Q[i][0], Q[i][j], Q[i][j + 1]); });
  const nDur = P.map(() => 0); for (const k of dura.keys()) if (!borde.has(k)) { nDur[k % 4194304]++; nDur[Math.floor(k / 4194304)]++; }
  const mez = (x, y, t) => x.n.clone().multiplyScalar(1 - t).addScaledVector(y.n, t).normalize(), arco = (a, u, x, y) => { const c = P[a].clone(); if (nDur[a] !== 2) c.addScaledVector(u, x.p.clone().add(y.p).multiplyScalar(0.5).sub(c).dot(u)); const l = []; for (let t = 0; t <= seg; t++) { const q = t / seg; l.push({ p: x.p.clone().multiplyScalar((1 - q) ** 2).addScaledVector(c, 2 * q * (1 - q)).addScaledVector(y.p, q * q), n: mez(x, y, q) }); } l.c = c; return l; };
  F.forEach((f, i) => f.forEach((a, j) => { const s = f[(j + 1) % f.length], k = h.get(KE(s, a)); if (!esD(a, s) || k === undefined || a > s) return; const g = F[k], u = dirDe(a, s), A = arco(a, u, Q[i][j], Q[k][g.indexOf(a)]), S = arco(s, u, Q[i][(j + 1) % f.length], Q[k][g.indexOf(s)]); for (let t = 0; t < seg; t++) { tri(A[t], A[t + 1], S[t + 1]); tri(A[t], S[t + 1], S[t]); } }));
  P.forEach((_, a) => { if (nDur[a] < 3 || abierto.has(a) || !anillo[a]) return; const [i0] = anillo[a]; let i = i0; const pts = [], ar = []; for (let t = 0; t < 40; t++) { const f = F[i], j = f.indexOf(a), p = f[(j + f.length - 1) % f.length], k = h.get(KE(a, p)); if (k === undefined) return; if (esD(p, a)) { const x = Q[i][j], y = Q[k][F[k].indexOf(a)]; pts.push(x); ar.push(arco(a, dirDe(a, p), x, y)); } i = k; if (i === i0) break; }
    if (pts.length === 3) { const [A, B2, C] = pts, [ab, bc, ca] = ar.map((l) => l.c), pt = (x, y) => { const u = 1 - (x + y) / seg, v = x / seg, w = y / seg; return { p: A.p.clone().multiplyScalar(u * u).addScaledVector(B2.p, v * v).addScaledVector(C.p, w * w).addScaledVector(ab, 2 * u * v).addScaledVector(bc, 2 * v * w).addScaledVector(ca, 2 * w * u), n: A.n.clone().multiplyScalar(u).addScaledVector(B2.n, v).addScaledVector(C.n, w).normalize() }; };
      for (let x = 0; x < seg; x++) for (let y = 0; x + y < seg; y++) { tri(pt(x, y), pt(x + 1, y), pt(x, y + 1)); if (x + y < seg - 1) tri(pt(x + 1, y), pt(x + 1, y + 1), pt(x, y + 1)); } }
    else { const l = ar.flatMap((q) => q.slice(0, -1)), c = { p: l.reduce((s, q) => s.add(q.p), new V3()).divideScalar(l.length).multiplyScalar(0.8).addScaledVector(P[a], 0.2), n: l.reduce((s, q) => s.add(q.n), new V3()).normalize() }; l.forEach((q, t) => tri(c, q, l[(t + 1) % l.length])); } });
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(sal.p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(sal.n, 3));
  const r = proj(g, { tile: o.tile ?? 0.3, eje: o.eje, off: o.off ?? [0.31, 0.17] }); if (o.clave) SUAVES.set(o.clave, r); return r;
}
export const mtx = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, "YXZ")), Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s));

/** armador: junta piezas por material para que un objeto con 200 piezas se dibuje rápido.
 *  const a = new M.Arma(); a.p(geometría, material, matriz); return a.fin({ x, y, z, yaw, s, padre }); */
export class Arma {
  constructor() { this.m = new Map(); }
  p(g, mat, M) { const q = g.index ? g.toNonIndexed() : g.clone(); for (const k of Object.keys(q.attributes)) if (k !== "position" && k !== "normal" && k !== "uv") q.deleteAttribute(k); if (!q.attributes.uv) q.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(q.attributes.position.count * 2), 2)); if (M) { q.applyMatrix4(M); if (M.determinant() < 0) { for (const at of Object.values(q.attributes)) { const n = at.itemSize, a = at.array; for (let i = 0; i < at.count; i += 3) for (let j = 0; j < n; j++) { const t = a[(i + 1) * n + j]; a[(i + 1) * n + j] = a[(i + 2) * n + j]; a[(i + 2) * n + j] = t; } } } } if (!this.m.has(mat)) this.m.set(mat, []); this.m.get(mat).push(q); return this; }
  fin(o = {}) { const G = new THREE.Group(); for (const [mat, gs] of this.m) { const me = new THREE.Mesh(gs.length > 1 ? mergeGeometries(gs) : gs[0], mat); const v = mat.userData?.vidrio, re = mat.userData?.refracta, b = mat.isMeshBasicMaterial; me.castShadow = !v && !b; me.receiveShadow = !b; if (v && !re) me.renderOrder = 2; if (v && (!re || mat.userData.liquido)) me.userData.nd = "hide"; G.add(me); } return vidriosDe(coloca(G, o), o.real); }
}
export function coloca(G, o = {}) { G.position.set(o.x ?? 0, o.y ?? 0, o.z ?? 0); if (o.yaw) G.rotation.y = o.yaw; if (o.s) G.scale.setScalar(o.s); (o.padre ?? E.root).add(G); return G; }

// ------------------------------------------------------------------ las texturas pintadas de antes (E.PAINT) pasan a materiales con relieve en el look "suave"
const viejas = {
  planks: (c) => { const t = T.madera(), N = 8; return tex("tablasV" + c, 1024, (u, v) => { const x = u * N, i = Math.floor(x), fx = x - i, r1 = TB[i * 31 + 5], b = sst(0, 0.035, fx) * sst(0, 0.035, 1 - fx), q = maderaEn(t, (v + r1) % 1, ((fx * 0.8 + i * 3.7 + r1 * 5) / 4) % 1), k = (0.8 + 0.28 * TB[i * 17 + 9]) * (0.25 + 0.75 * b), cl = Math.min(Math.hypot((fx - 0.2) * 1, (((v * 1 + r1) % 1) - 0.06) * 8), Math.hypot((fx - 0.8) * 1, (((v * 1 + r1) % 1) - 0.06) * 8)), cv = sst(0.03, 0.05, cl); return [Math.min(1, q[0] * k) * (0.3 + 0.7 * cv), Math.min(1, q[1] * k) * (0.3 + 0.7 * cv), Math.min(1, q[2] * k) * (0.3 + 0.7 * cv), q[3] * 0.5 * b + 0.45 * b, 0.6 + 0.35 * (1 - q[3])]; }); },
  plaster: () => tex("estuco", 512, (u, v) => { const m = fbm(u, v, 3, 5, 201), f = fbm(u, v, 24, 3, 203), k = 0.9 + 0.12 * (m - 0.5) + 0.06 * (f - 0.5); return [k, k * 0.995, k * 0.985, 0.5 + 0.4 * (f - 0.5) + 0.3 * (m - 0.5), 0.95]; }),
};
const maderaEn = (() => { let d = null; return (t, u, v) => { d ??= [t.map, t.bump].map((q) => q.image.getContext("2d").getImageData(0, 0, 1024, 1024).data); const k = ((Math.floor(v * 1024) & 1023) * 1024 + (Math.floor(u * 1024) & 1023)) * 4; return [d[0][k] / 255, d[0][k + 1] / 255, d[0][k + 2] / 255, d[1][k] / 255]; }; })();
E.MEJORAS.pbr = (nombre, color, opts) => { const m = /^(planks|plaster)(#[0-9a-fA-F]{6})/.exec(nombre ?? ""); if (!m || opts.map || opts.transparent) return null; const t = viejas[m[1]](m[1] === "planks" ? "" : ""), c = new THREE.Color(color).multiply(new THREE.Color(m[2])); if (m[1] === "planks") c.copy(real(c, 0.18)).multiplyScalar(1.25);
  return std({ ...con(t, { bumpScale: m[1] === "planks" ? 2.4 : 1.4 }), ...opts, color: c, roughness: opts.roughness ?? (m[1] === "planks" ? 0.85 : 1) }, m[1] === "planks" ? 0.7 : 0.35); };
