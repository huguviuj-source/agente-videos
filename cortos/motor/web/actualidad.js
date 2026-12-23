// Escenarios y objetos de actualidad (pedido de martin, 2026-12-22: "gente famosa, deporte, artistas, noticias de hoy").
// Uso (LOOK "suave"):  import * as A from "/motor/web/actualidad.js";
//   const est = A.estadio({ colores: ["#f4f2ec", "#1c1e26"] })  → est.anim(f, { festejo: 0..1, ola: 0..1 }), est.gol(f, f0, x, y), est.arco (posición del arco)
//   const con = A.escenario({ colores: ["#ff3d8a", "#6a5cff"] }) → con.anim(f, { energia: 0..1 })
//   const tv = A.estudio({ titulo: "HOY EN CHILE" })             → tv.anim(f)
//   A.pelota(r), A.copa(s), A.telefono(o), A.disco(s), A.confeti(n), A.gente(puntos, o)  (devuelven grupos: posición y giro libres)
// Sin escudos, marcas ni logos: camisetas lisas, letreros con palabras comunes. Todo es función pura del cuadro f.
import * as E from "./engine.js";
import * as S from "./suelos.js";
import { mergeGeometries } from "/motor/node_modules/three/examples/jsm/utils/BufferGeometryUtils.js";
const { THREE } = E;
const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.7, metalness: 0, ...o });
const M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), V3 = new THREE.Vector3(), S3 = new THREE.Vector3(), EU = new THREE.Euler();
const mtx = (x, y, z, ry = 0, sx = 1, sy = sx, sz = sx, rx = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, "YXZ")), new THREE.Vector3(sx, sy, sz));
const caja = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const tubo = (a, b, r = 0.05, n = 8) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r, r, d.length(), n);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); return g; };
const malla = (g, m, padre = E.root, o = {}) => { const me = new THREE.Mesh(g, m); me.castShadow = o.sombra ?? true; me.receiveShadow = o.recibe ?? true; if (o.nd) me.userData.nd = o.nd; padre.add(me); return me; };
const lienzo = (w, h, draw, o = {}) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (o.repite) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.userData = { g, c }; return t; };
const FUENTE = '"Archivo Black", "DejaVu Sans", sans-serif';

// ================================================================== GENTE (público dibujado, miles de personas en una sola malla)
const ROPAS = ["futbolista", "hincha", "urbano", "reportera", "rockero", "entrenador", "cantante", "animador"];
let ATLAS = null;
/** hoja con 8 personas dibujadas (mismo estilo de los personajes) x 3 poses: sentada, brazos arriba, celebrando con grito */
function atlasGente() {
  if (ATLAS) return ATLAS;
  const cw = 168, ch = 256, N = ROPAS.length;
  ATLAS = lienzo(cw * N, ch * 3, (g) => {
    for (let j = 0; j < 3; j++) for (let i = 0; i < N; i++) {
      const c = document.createElement("canvas"); c.width = cw; c.height = ch; const q = c.getContext("2d"), k = ch / 1000; q.setTransform(k, 0, 0, k, (cw - 600 * k) / 2, 0);
      const o = { ...E.OFICIOS[ROPAS[i]] }; delete o.numero; delete o.guantes;
      E.bodyFront(new E.Pen(q), o, { mode: "stand", seed: 21 + i, light: -45, expr: ["atento", "feliz", i % 2 ? "laugh" : "feliz"][j], brazos: [null, ["arriba", "arriba"], i % 3 ? ["celebra", "celebra"] : ["puno", "arriba"]][j] });
      g.drawImage(c, i * cw, j * ch);
    }
  });
  return ATLAS;
}
/** espaldas del público (para mirar hacia el escenario o la cancha): cabezas con pelo, hombros, brazos y celulares encendidos */
let ESPALDAS = null;
function atlasEspaldas() {
  if (ESPALDAS) return ESPALDAS;
  const cw = 168, ch = 256, pelos = ["#241a16", "#4a2e1c", "#1a1414", "#6a4426", "#2c1c18", "#8a5a2c", "#1c1c22", "#3a2418"], ropas = ["#c8322e", "#2f5aa8", "#e8e4da", "#23262e", "#d98a2a", "#5a3a8a", "#2f8a5a", "#c84a7a"];
  ESPALDAS = lienzo(cw * 8, ch * 3, (g) => {
    for (let j = 0; j < 3; j++) for (let i = 0; i < 8; i++) {
      g.save(); g.beginPath(); g.rect(i * cw, j * ch, cw, ch); g.clip(); g.translate(i * cw + cw / 2, j * ch); g.lineJoin = g.lineCap = "round"; g.strokeStyle = "#15121c";
      const brazo = (s, hy, cel) => { for (const [w, c] of [[17, "#15121c"], [10, i % 2 ? ropas[i] : "#f0c8a4"]]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(s * 27, 142); g.quadraticCurveTo(s * 52, 118, s * 40, hy); g.stroke(); }
        g.fillStyle = "#f0c8a4"; g.strokeStyle = "#15121c"; g.lineWidth = 3; g.beginPath(); g.arc(s * 40, hy, 8, 0, 7); g.fill(); g.stroke();
        if (cel) { g.fillStyle = "#15121c"; g.fillRect(s * 40 - 12, hy - 30, 24, 36); g.fillStyle = "#dff2ff"; g.fillRect(s * 40 - 9, hy - 27, 18, 29); } };
      if (j === 1) { brazo(-1, 44); brazo(1, 50); } if (j === 2) brazo(i % 2 ? 1 : -1, 52, true);
      g.strokeStyle = "#15121c"; g.lineWidth = 6; const gr = g.createLinearGradient(0, 120, 0, 256); gr.addColorStop(0, ropas[i]); gr.addColorStop(1, "#0c0a14"); g.fillStyle = gr;
      g.beginPath(); g.moveTo(-36, 262); g.bezierCurveTo(-44, 150, -34, 126, 0, 124); g.bezierCurveTo(34, 126, 44, 150, 36, 262); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = pelos[i]; g.beginPath(); g.ellipse(0, 88, 33, 37, 0, 0, 7); g.fill(); g.stroke();
      if (i % 3 === 0) { g.beginPath(); g.moveTo(-31, 84); g.quadraticCurveTo(-38, 150, -20, 160); g.lineTo(20, 160); g.quadraticCurveTo(38, 150, 31, 84); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.ellipse(0, 86, 30, 33, 0, Math.PI, 0); g.fill(); }
      if (i % 4 === 1) { g.fillStyle = ropas[(i + 3) % 8]; g.beginPath(); g.ellipse(0, 78, 35, 30, 0, Math.PI, 0); g.fill(); g.stroke(); }
      g.globalAlpha = 0.5; g.strokeStyle = "#fff"; g.lineWidth = 2; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(k * 9, 62); g.quadraticCurveTo(k * 13, 80, k * 12, 100); g.globalAlpha = 0.12; g.stroke(); }
      g.restore();
    }
  });
  return ESPALDAS;
}
/** público instanciado. pts = [[x, y, z, yaw]], o.alto (m, 1.55), o.espaldas, o.tinte (colores que tiñen un poco la ropa), o.cel (0..1 celulares que titilan).
 *  Devuelve malla con .anim(f, festejo 0..1, ola 0..1): respiran, saltan y levantan los brazos cada uno a su ritmo. */
export function gente(pts, o = {}) {
  const alto = o.alto ?? 1.55, rr = E.rng((o.seed ?? 1) * 97 + 5), tex = o.espaldas ? atlasEspaldas() : atlasGente(), n = pts.length;
  const g = new THREE.PlaneGeometry(alto * 168 / 256, alto).translate(0, alto * 0.49, 0), ig = new THREE.InstancedBufferGeometry().copy(g);
  const a = new Float32Array(n * 4); for (let i = 0; i < n; i++) { a[i * 4] = Math.floor(rr() * 8); a[i * 4 + 1] = rr(); a[i * 4 + 2] = rr(); a[i * 4 + 3] = Math.atan2(pts[i][0], pts[i][2]); }
  g.setAttribute("aP", new THREE.InstancedBufferAttribute(a, 4));
  const u = { t: { value: 0 }, fes: { value: 0 }, ola: { value: 0 }, cel: { value: o.cel ?? 0 } };
  const m = new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.45, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, { uT: u.t, uFes: u.fes, uOla: u.ola, uCel: u.cel });
    sh.vertexShader = "attribute vec4 aP; uniform float uT, uFes, uOla; varying float vC;\n" + sh.vertexShader
      .replace("#include <uv_vertex>", `#include <uv_vertex>
        float ola = smoothstep(0.75, 1.0, cos(aP.w - uT * 1.6)) * uOla, an = clamp(uFes * (0.75 + 0.5 * aP.z) , 0.0, 1.0);
        float fila = an > 0.35 ? (aP.y > 0.4 ? 2.0 : 1.0) : ola > 0.4 ? 1.0 : (aP.y > 0.93 ? 1.0 : 0.0);
        vMapUv = vec2((vMapUv.x + aP.x) / 8.0, (vMapUv.y + 2.0 - fila) / 3.0); vC = step(uv.y, 0.55);`)
      .replace("#include <beginnormal_vertex>", "vec3 objectNormal = vec3(0.0, 0.75, 0.66);")
      .replace("#include <begin_vertex>", `vec3 transformed = position;
        float w = uT * (5.6 + 2.2 * aP.y) + aP.z * 6.2831; transformed.y += abs(sin(w)) * (0.34 * an + 0.03) + 0.22 * ola; transformed.x += sin(w * 0.5) * (0.07 * an + 0.02) * position.y;`);
    sh.fragmentShader = "uniform float uCel; varying float vC;\n" + sh.fragmentShader.replace("#include <color_fragment>", "diffuseColor.rgb *= mix(vec3(max(vColor.r, max(vColor.g, vColor.b))), vColor, vC); // el tinte va en la ropa, no en la cara").replace("#include <opaque_fragment>", `if (uCel > 0.0 && diffuseColor.r > 0.7 * diffuse.r && diffuseColor.b > 0.93 * diffuse.b) outgoingLight = max(outgoingLight, vec3(1.6, 1.8, 2.1) * uCel);
        #include <opaque_fragment>`); };
  const me = new THREE.InstancedMesh(g, m, n), tint = (o.tinte ?? []).map((c) => new THREE.Color(c)), bl = new THREE.Color("#ffffff"), c = new THREE.Color();
  pts.forEach(([x, y, z, yaw = 0], i) => { const s = 0.9 + 0.2 * rr(); me.setMatrixAt(i, mtx(x, y, z, yaw, s)); c.copy(bl).multiplyScalar(0.82 + 0.18 * rr()); if (tint.length && rr() < (o.kTinte ?? 0.65)) c.multiply(tint[Math.floor(rr() * tint.length)]); me.setColorAt(i, c); });
  me.frustumCulled = false; me.receiveShadow = false; me.castShadow = false; me.userData.nd = "hide"; (o.padre ?? E.root).add(me);
  me.anim = (f, festejo = 0, ola = 0) => { u.t.value = f / E.FPS; u.fes.value = festejo; u.ola.value = ola; };
  return me;
}

// ================================================================== ESTADIO
/** óvalo rectangular: punto a la distancia d del borde de la cancha (semiejes a, b, radio de esquina r) */
function anillo(a, b, r, N) { const out = []; const L = [[a - r, b - r, 0], [-(a - r), b - r, 1], [-(a - r), -(b - r), 2], [a - r, -(b - r), 3]];
  for (const [cx, cz, q] of L) for (let i = 0; i <= N; i++) { const th = (q + i / N) * Math.PI / 2, c = Math.cos(th), s = Math.sin(th); out.push([cx, cz, c, s, r]); } return out; }
/** superficie que recorre el anillo con un perfil [[dist, alto], ...] (graderías, techo, cornisas) */
function barrido(path, perfil) {
  const n = path.length, m = perfil.length, pos = [], uv = [], idx = []; let largo = 0;
  for (let i = 0; i <= n; i++) { const [cx, cz, c, s, r] = path[i % n], [px, pz, pc, ps] = path[(i + n - 1) % n]; if (i) largo += Math.hypot(cx + c * (r + 8) - px - pc * (r + 8), cz + s * (r + 8) - pz - ps * (r + 8)); let v = 0;
    for (let j = 0; j < m; j++) { const [d, y] = perfil[j]; if (j) v += Math.hypot(d - perfil[j - 1][0], y - perfil[j - 1][1]); pos.push(cx + c * (r + d), y, cz + s * (r + d)); uv.push(largo, v); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + m; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  let g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g = g.toNonIndexed(); g.computeVertexNormals(); return g;
}
/** cancha con franjas de corte, desgaste frente al arco y líneas pintadas (textura) + césped 3D cerca de la acción */
function cancha(o) {
  const W = 68, L = 105, mg = 5, k = 20, tw = Math.round((W + 2 * mg) * k), tl = Math.round((L + 2 * mg) * k), X = (x) => (x + W / 2 + mg) * k, Z = (z) => (z + L / 2 + mg) * k;
  const tex = lienzo(tw, tl, (g) => {
    const f = o.franja ?? 5.25; for (let i = -1; i < L / f + 1; i++) { g.fillStyle = i % 2 ? "#4f9a34" : "#5fae3e"; g.fillRect(0, Z(-L / 2 + i * f), tw, f * k + 1); }
    const rr = E.rng(5); for (let i = 0; i < 26000; i++) { g.fillStyle = rr() < 0.5 ? "rgba(20,60,10,0.13)" : "rgba(200,240,120,0.10)"; g.fillRect(rr() * tw, rr() * tl, 2 + rr() * 3, 4 + rr() * 10); }
    for (const s of [-1, 1]) for (let i = 0; i < 90; i++) { const x = (rr() - 0.5) * 7, z = s * (L / 2 - 1.2 - rr() * rr() * 7); g.fillStyle = `rgba(150,125,70,${0.05 + 0.07 * rr()})`; g.beginPath(); g.ellipse(X(x), Z(z), 16 + rr() * 30, 10 + rr() * 16, rr() * 3, 0, 7); g.fill(); }
    g.strokeStyle = g.fillStyle = "#f7faf2"; g.lineWidth = 0.12 * k; const rect = (x, z, w, l) => g.strokeRect(X(x), Z(z), w * k, l * k), arco = (x, z, r, a, b) => { g.beginPath(); g.arc(X(x), Z(z), r * k, a, b); g.stroke(); }, punto = (x, z) => { g.beginPath(); g.arc(X(x), Z(z), 0.16 * k, 0, 7); g.fill(); };
    rect(-W / 2, -L / 2, W, L); g.beginPath(); g.moveTo(X(-W / 2), Z(0)); g.lineTo(X(W / 2), Z(0)); g.stroke(); arco(0, 0, 9.15, 0, 7); punto(0, 0);
    for (const s of [-1, 1]) { const z0 = s < 0 ? -L / 2 : L / 2; rect(-20.16, s < 0 ? z0 : z0 - 16.5, 40.32, 16.5); rect(-9.16, s < 0 ? z0 : z0 - 5.5, 18.32, 5.5); punto(0, z0 - s * 11); const a = Math.acos(5.5 / 9.15); s < 0 ? arco(0, z0 + 11, 9.15, Math.PI / 2 - a, Math.PI / 2 + a) : arco(0, z0 - 11, 9.15, -Math.PI / 2 - a, -Math.PI / 2 + a); }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) arco(sx * W / 2, sz * L / 2, 1, sx > 0 ? (sz > 0 ? Math.PI : Math.PI / 2) : (sz > 0 ? -Math.PI / 2 : 0), sx > 0 ? (sz > 0 ? 1.5 * Math.PI : Math.PI) : (sz > 0 ? 0 : Math.PI / 2));
  });
  tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.anisotropy = 16;
  // detalle de cerca: briznas cortadas (se repite cada 1.6 m) multiplicadas sobre las franjas
  const br = S.util.texDraw("cespedCancha", 512, (g, S2, rr) => { g.fillStyle = "#8a8a8a"; g.fillRect(0, 0, S2, S2); for (let i = 0; i < 15000; i++) { const x = rr() * S2, y = rr() * S2, l = 5 + rr() * 9, q = Math.floor(70 + 165 * rr()); g.strokeStyle = `rgba(${q},${q},${Math.floor(q * 0.86)},0.75)`; g.lineWidth = 0.9 + rr() * 1.1; for (const ox of [0, x > S2 - 16 ? -S2 : 0]) for (const oy of [0, y > S2 - 16 ? -S2 : 0]) { g.beginPath(); g.moveTo(x + ox, y + oy); g.lineTo(x + ox + (rr() - 0.5) * 7, y + oy + l); g.stroke(); } } });
  const pasto = std({ map: tex, bumpMap: br.bump, bumpScale: 1.1, roughness: 0.82 }); br.bump.repeat.set((W + 2 * mg) / 1.6, (L + 2 * mg) / 1.6);
  pasto.onBeforeCompile = (sh) => { sh.uniforms.uBr = { value: br.map }; sh.fragmentShader = "uniform sampler2D uBr;\n" + sh.fragmentShader.replace("#include <map_fragment>", `#include <map_fragment>
    { vec2 q = vMapUv * vec2(${((W + 2 * mg) / 1.6).toFixed(2)}, ${((L + 2 * mg) / 1.6).toFixed(2)}); float d = texture2D(uBr, q).g; diffuseColor.rgb *= 0.42 + 1.15 * d; }`); };
  const me = malla(new THREE.PlaneGeometry(W + 2 * mg, L + 2 * mg).rotateX(-Math.PI / 2).translate(0, 0.01, 0), pasto, E.root, { sombra: false });
  malla(new THREE.PlaneGeometry(220, 260).rotateX(-Math.PI / 2).translate(0, -0.03, 0), std({ color: "#3a4048", roughness: 0.95 }), E.root, { sombra: false });
  if (o.cesped) { const [x, z, w, d] = o.cesped, claro = ["#a6f06c", "#98e460", "#b6f87e"], osc = ["#84d054", "#7ac64c", "#90dc5e"], f = o.franja ?? 5.25; // matas cortas del mismo color de cada franja
    for (let i = 0; i < L / f; i++) { const z0 = -L / 2 + i * f, a = Math.max(z0, z - d / 2), b = Math.min(z0 + f, z + d / 2); if (b - a > 0.05) S.pasto(x, (a + b) / 2, w, b - a, { base: false, alto: 0.05, densidad: o.densidad ?? 45, flores: 0, piedras: 0, viento: 0.35, seed: i + 3, cols: i % 2 ? osc : claro, evitar: [[0, -L / 2 + 0.2, 1.2]] }); } }
  return me;
}
/** arco reglamentario con red que se infla cuando entra la pelota. Origen en el centro de la línea; la red va hacia -z */
export function arco(padre = E.root) {
  const G = new THREE.Group(); padre.add(G); const w = 7.32, h = 2.44, dt = 0.9, db = 2.1, r = 0.06;
  malla(mergeGeometries([tubo([-w / 2, 0, 0], [-w / 2, h + r, 0], r, 14), tubo([w / 2, 0, 0], [w / 2, h + r, 0], r, 14), tubo([-w / 2 - r, h, 0], [w / 2 + r, h, 0], r, 14)]), std({ color: "#fafbfd", roughness: 0.35 }), G);
  malla(mergeGeometries([tubo([-w / 2, h, 0], [-w / 2, h, -dt], 0.025), tubo([w / 2, h, 0], [w / 2, h, -dt], 0.025), tubo([-w / 2, h, -dt], [-w / 2, 0, -db], 0.025), tubo([w / 2, h, -dt], [w / 2, 0, -db], 0.025), tubo([-w / 2, 0.03, -db], [w / 2, 0.03, -db], 0.025)]), std({ color: "#c9d0d8", roughness: 0.5 }), G);
  const t = lienzo(64, 64, (g) => { g.clearRect(0, 0, 64, 64); g.strokeStyle = "rgba(255,255,255,0.95)"; g.lineWidth = 6; g.strokeRect(0, 0, 64, 64); }, { repite: true });
  const u = { p: { value: new THREE.Vector3(0, 1.2, 0) }, k: { value: 0 } }, m = new THREE.MeshLambertMaterial({ map: t, transparent: true, side: THREE.DoubleSide, depthWrite: false, opacity: 0.85 });
  m.onBeforeCompile = (sh) => { sh.uniforms.uP = u.p; sh.uniforms.uK = u.k; sh.vertexShader = "uniform vec3 uP; uniform float uK;\n" + sh.vertexShader.replace("#include <begin_vertex>", "vec3 transformed = position; { float d = length((position - uP) * vec3(1.0, 1.0, 0.5)); transformed.z -= uK * exp(-d * d * 0.55); transformed.y += uK * 0.12 * exp(-d * d * 0.2); }"); };
  const cara = (a, b, c, d, nu, nv) => { const g = new THREE.PlaneGeometry(1, 1, nu, nv), p = g.attributes.position, uv = g.attributes.uv, A = new THREE.Vector3(), B = new THREE.Vector3(), l1 = Math.hypot(...a.map((v, i) => v - b[i])), l2 = Math.hypot(...a.map((v, i) => v - c[i]));
    for (let i = 0; i < p.count; i++) { const s = p.getX(i) + 0.5, q = 0.5 - p.getY(i); A.set(...a).lerp(B.set(...b), s); const D = new THREE.Vector3(...c).lerp(B.set(...d), s); A.lerp(D, q); A.z -= 0.1 * Math.sin(Math.PI * s) * Math.sin(Math.PI * q); p.setXYZ(i, A.x, A.y, A.z); uv.setXY(i, s * l1 / 0.14, q * l2 / 0.14); } g.computeVertexNormals(); return g; };
  for (const g of [cara([-w / 2, h, -dt], [w / 2, h, -dt], [-w / 2, 0, -db], [w / 2, 0, -db], 44, 16), cara([-w / 2, h, 0], [w / 2, h, 0], [-w / 2, h, -dt], [w / 2, h, -dt], 20, 4), cara([-w / 2, h, 0], [-w / 2, h, -dt], [-w / 2, 0, 0], [-w / 2, 0, -db], 6, 10), cara([w / 2, h, 0], [w / 2, h, -dt], [w / 2, 0, 0], [w / 2, 0, -db], 6, 10)]) malla(g, m, G, { sombra: false, recibe: false, nd: "hide" });
  /** la red recibe la pelota en el cuadro f0 en (x, y): se infla y vuelve temblando */
  G.golpe = (f, f0, x = 0, y = 1.2, k = 0.75) => { const t = (f - f0) / 5; u.p.value.set(x, y, -E.lerp(db, dt, y / h)); u.k.value = t < 0 || t > 14 ? 0 : k * (t < 1 ? Math.sin(t * Math.PI / 2) : Math.exp(-(t - 1) * 0.55) * (0.55 + 0.45 * Math.cos((t - 1) * 1.9))); };
  return G;
}
/** estadio de noche o de día: cancha, dos arcos, graderías llenas de gente dibujada, letreros LED, torres de luz y techo.
 *  o.colores (tiñe al público), o.filas (24), o.gente (1 = lleno), o.cesped [x, z, ancho, largo] (matas 3D cerca de la acción), o.led (textos) */
export function estadio(o = {}) {
  const col = o.colores ?? ["#f4f2ec", "#c8322e", "#2f5aa8"], filas = o.filas ?? 24, a = 42, b = 60, r = 14, P = anillo(a, b, r, 14), rr = E.rng(31);
  cancha(o);
  const A1 = arco(), A2 = arco(); A1.position.set(0, 0, -52.5); A2.position.set(0, 0, 52.5); A2.rotation.y = Math.PI;
  // graderías: dos bandejas de escalones con baranda y vomitorios
  const paso = 0.85, sube = 0.5, perf = [[0, 0], [0, 1.6]], ys = []; let d = 0, y = 1.6;
  for (let i = 0; i < filas; i++) { if (i === Math.floor(filas * 0.45)) { perf.push([d + 1.6, y]); d += 1.6; perf.push([d, y + 2.4]); y += 2.4; } ys.push([d + 0.35, y]); perf.push([d + paso, y]); d += paso; y += sube; perf.push([d, y]); }
  perf.push([d + 1.2, y], [d + 1.2, 0]);
  const cem = S.util.texPar("gradaCemento", 256, (u, v) => { const n = S.util.fbmT(u, v, 4, 5, 3), q = 0.72 + 0.4 * (n - 0.5); return [150 * q, 154 * q, 164 * q, n]; });
  const gm = std({ map: cem.map, bumpMap: cem.bump, bumpScale: 0.6, roughness: 0.95 }); cem.map.repeat.set(1, 1); malla(barrido(P, perf), gm, E.root, { sombra: false });
  malla(barrido(P, [[-0.12, 0], [-0.12, 1.75], [0.06, 1.75], [0.06, 1.5]]), std({ color: o.muro ?? col[0], roughness: 0.6 }), E.root, { sombra: false });
  // público: una persona cada ~0.62 m en cada fila, con pasillos
  const pts = [], fila = (dd, yy, idx) => { let acc = rr() * 0.6, w = 0; for (let i = 0; i < P.length; i++) { const [cx, cz, c, s, R0] = P[i], [nx, nz, nc, ns] = P[(i + 1) % P.length], x0 = cx + c * (R0 + dd), z0 = cz + s * (R0 + dd), x1 = nx + nc * (R0 + dd), z1 = nz + ns * (R0 + dd), L = Math.hypot(x1 - x0, z1 - z0); if (L < 0.01) continue;
      for (; acc < L; acc += 0.54 + 0.12 * rr()) { w = acc / L; const x = E.lerp(x0, x1, w), z = E.lerp(z0, z1, w); if (((Math.round(x / 0.6) + 900) % 26 === 0 && Math.abs(z) > 58) || ((Math.round(z / 0.6) + 900) % 26 === 0 && Math.abs(x) > 40)) continue; if (rr() < (o.gente ?? 0.97)) pts.push([x, yy, z, Math.atan2(-x, -z)]); } acc -= L; } };
  ys.forEach(([dd, yy], i) => fila(dd, yy, i));
  const pub = gente(pts, { alto: 1.7, tinte: col, seed: 3, cel: o.cel ?? 0 });
  // techo en voladizo con vigas y tira de luz en el borde
  const T0 = d - 9, yT = y + 6.5; malla(barrido(P, [[d + 1.2, yT + 0.6], [T0, yT + 2.4], [T0, yT + 1.9], [d + 1.2, yT]]), std({ color: "#dfe4ec", roughness: 0.5, side: THREE.DoubleSide }), E.root, { sombra: false });
  malla(barrido(P, [[T0 - 0.05, yT + 1.85], [T0 + 0.5, yT + 1.72]]), E.brillo("#e9f2ff", 2.4, true), E.root, { sombra: false, recibe: false });
  const vig = []; for (let i = 0; i < P.length; i += 2) { const [cx, cz, c, s, R0] = P[i], p = (dd, yy) => [cx + c * (R0 + dd), yy, cz + s * (R0 + dd)]; vig.push(tubo(p(d + 1.4, 0), p(d + 1.4, yT + 5), 0.28, 8), tubo(p(d + 1.4, yT + 5), p(T0 + 2, yT + 2.3), 0.12, 6)); } malla(mergeGeometries(vig), std({ color: "#b9c1cc", roughness: 0.45, metalness: 0.4 }), E.root, { sombra: false });
  // torres de luz
  const foc = [], tor = [], lente = E.brillo("#f4f8ff", 9, true); for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const x = sx * 62, z = sz * 80, h = y + 24, yaw = Math.atan2(-x, -z); for (const q of [-1.6, 1.6]) tor.push(tubo([x + q, 0, z], [x + q * 0.6, h, z], 0.3, 8)); for (let i = 0; i < 9; i++) tor.push(tubo([x - 1.5, i * h / 9, z], [x + 1.5, (i + 1) * h / 9, z], 0.1, 5));
    const M = mtx(x, h + 3, z, yaw, 1, 1, 1, 0.32); tor.push(caja(11, 7, 0.5).toNonIndexed().applyMatrix4(M)); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) foc.push(new THREE.CircleGeometry(0.66, 14).translate((i - 2.5) * 1.75, (j - 1.5) * 1.65, 0.3).applyMatrix4(M)); }
  malla(mergeGeometries(tor.map((g) => (g.index ? g.toNonIndexed() : g))), std({ color: "#6f7885", roughness: 0.5, metalness: 0.4 }), E.root, { sombra: false }); malla(mergeGeometries(foc), lente, E.root, { sombra: false, recibe: false });
  // letreros LED al borde de la cancha: texto que corre
  const txt = (o.led ?? ["¡VAMOS!", "CHILE", "¡GOL!", "ARRIBA"]).join("   •   ") + "   •   ";
  const led = lienzo(2048, 96, (g, w, h) => { const q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, "#c8242a"); q.addColorStop(0.5, "#1f3f9a"); q.addColorStop(1, "#c8242a"); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = `900 62px ${FUENTE}`; g.textBaseline = "middle"; const tw = g.measureText(txt).width, n = Math.max(1, Math.round(w / tw)); g.save(); g.scale(w / (tw * n), 1); for (let i = 0; i < n; i++) g.fillText(txt, i * tw, h / 2 + 3); g.restore(); g.fillStyle = "rgba(0,0,0,0.22)"; for (let x = 0; x < w; x += 4) g.fillRect(x, 0, 1, h); for (let yy = 0; yy < h; yy += 4) g.fillRect(0, yy, w, 1); }, { repite: true });
  const lm = new THREE.MeshBasicMaterial({ map: led, color: new THREE.Color(1.5, 1.5, 1.5) }), tr = [], cj = [];
  for (const [x, z, w, yaw] of [[0, -57.2, 66, 0], [0, 57.2, 66, Math.PI], [-38.6, 0, 100, Math.PI / 2], [38.6, 0, 100, -Math.PI / 2]]) { const g = new THREE.PlaneGeometry(w, 0.95), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * w / 20); tr.push(g.translate(0, 0.55, 0.13).applyMatrix4(mtx(x, 0, z, yaw))); cj.push(caja(w + 0.1, 1.08, 0.24, 0, 0.55, 0).applyMatrix4(mtx(x, 0, z, yaw))); }
  malla(mergeGeometries(tr), lm, E.root, { sombra: false, recibe: false }); malla(mergeGeometries(cj), std({ color: "#1b1e26" }), E.root);
  // banderines de esquina
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { malla(tubo([sx * 34, 0, sz * 52.5], [sx * 34, 1.5, sz * 52.5], 0.025), std({ color: "#f0e04a" })); malla(new THREE.PlaneGeometry(0.42, 0.3).translate(-sx * 0.21, 0, 0).applyMatrix4(mtx(sx * 34, 1.33, sz * 52.5)), std({ color: "#d8322e", side: THREE.DoubleSide })); }
  return { arco: A1, arco2: A2, publico: pub, personas: pts.length, anim: (f, q = {}) => { pub.anim(f, q.festejo ?? 0, q.ola ?? 0); led.offset.x = f * 0.0016; } };
}

// ================================================================== CONCIERTO
/** escenario de concierto: tarima, estructura metálica, tres pantallas LED animadas, haces de luz que se mueven, parlantes, humo y público de espaldas.
 *  La gente está hacia +z (el artista mira a +z, parado en y = 1.3). o.colores [a, b], o.publico (filas, 16), o.texto (pantalla central) */
export function escenario(o = {}) {
  const [c1, c2] = o.colores ?? ["#ff3d8a", "#5b6cff"], y0 = 1.3, W = 17, D = 9, rr = E.rng(12);
  malla(new THREE.PlaneGeometry(160, 160).rotateX(-Math.PI / 2), std({ color: "#1c1a26", roughness: 0.55 }), E.root, { sombra: false });
  const tab = S.util.texPar("tarima", 256, (u, v) => { const j = (v * 8) % 1 < 0.03 || (u * 4 + Math.floor(v * 8) * 0.37) % 1 < 0.012, n = S.util.fbmT(u, v, 4, 4, 9), q = j ? 0.35 : 0.8 + 0.4 * (n - 0.5); return [58 * q, 54 * q, 70 * q, j ? 0 : 0.7]; });
  tab.map.repeat.set(4, 2); tab.bump.repeat.set(4, 2); malla(caja(W, y0, D, 0, y0 / 2, -D / 2 + 1), [0, 1, 2, 3, 4, 5].map((i) => (i === 2 ? std({ map: tab.map, bumpMap: tab.bump, bumpScale: 0.4, roughness: 0.28 }) : std({ color: "#15141c", roughness: 0.6 }))));
  malla(caja(W + 0.02, 0.09, 0.05, 0, y0 - 0.04, 1.02), E.brillo(c1, 3.2, true), E.root, { sombra: false }); malla(caja(W + 0.02, 0.05, 0.05, 0, 0.35, 1.02), E.brillo(c2, 2.6, true), E.root, { sombra: false });
  // estructura (truss): dos torres por lado y un puente arriba
  const tr = [], viga = (a, b, n, e = 0.24) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A).normalize(), u = Math.abs(d.y) > 0.5 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), v = new THREE.Vector3().crossVectors(d, u), p = (t, s, q) => A.clone().lerp(B, t).addScaledVector(u, s * e).addScaledVector(v, q * e).toArray();
    for (const s of [-1, 1]) for (const q of [-1, 1]) tr.push(tubo(p(0, s, q), p(1, s, q), 0.035, 6)); for (let i = 0; i < n; i++) { const t = i / n, t2 = (i + 1) / n; tr.push(tubo(p(t, -1, 1), p(t2, 1, 1), 0.02, 4), tubo(p(t, 1, -1), p(t2, 1, 1), 0.02, 4), tubo(p(t, -1, -1), p(t2, -1, 1), 0.02, 4)); } };
  const hT = 9.5; for (const s of [-1, 1]) { viga([s * (W / 2 - 0.4), 0, 0.7], [s * (W / 2 - 0.4), hT, 0.7], 16); viga([s * (W / 2 - 0.4), 0, -D + 1.6], [s * (W / 2 - 0.4), hT, -D + 1.6], 16); viga([s * (W / 2 - 0.4), hT, 0.7], [s * (W / 2 - 0.4), hT, -D + 1.6], 10); } viga([-W / 2 + 0.4, hT, 0.7], [W / 2 - 0.4, hT, 0.7], 26); viga([-W / 2 + 0.4, hT, -D / 2], [W / 2 - 0.4, hT, -D / 2], 26);
  malla(mergeGeometries(tr), std({ color: "#aab2c0", roughness: 0.35, metalness: 0.7 }), E.root);
  // pantallas LED: barras y ondas de color que se mueven con el ritmo; la central puede llevar texto
  const uP = { t: { value: 0 }, e: { value: 1 }, a: { value: new THREE.Color(c1) }, b: { value: new THREE.Color(c2) }, tx: { value: lienzo(1024, 512, (g, w, h) => { g.fillStyle = "#000"; g.fillRect(0, 0, w, h); if (o.texto) { g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; let s = 200; do { g.font = `900 ${s}px ${FUENTE}`; s -= 8; } while (g.measureText(o.texto).width > w * 0.9); g.fillText(o.texto, w / 2, h / 2); } }) }, kt: { value: 0 } };
  const pan = (x, y, z, w, h, yaw, central) => { const m = new THREE.ShaderMaterial({ uniforms: { ...uP, kt: { value: central && o.texto ? 1 : 0 }, asp: { value: w / h }, sd: { value: x }, brillo: { value: o.brillo ?? 0.8 } }, vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform float t, e, kt, asp, sd, brillo; uniform vec3 a, b; uniform sampler2D tx; varying vec2 vUv; float h1(float n){ return fract(sin(n * 91.7) * 4375.5); }
      void main(){ vec2 q = vUv; float n = 22.0 * asp, i = floor(q.x * n), fx = fract(q.x * n); float al = 0.18 + 0.62 * abs(sin(t * (2.0 + 2.5 * h1(i + sd)) + i * 0.7)) * (0.4 + 0.6 * e);
        float bar = step(0.12, fx) * step(fx, 0.88) * step(abs(q.y - 0.5) * 2.0, al); float on = 0.5 + 0.5 * sin(q.x * 9.0 + sin(q.y * 6.0 + t * 1.7) * 1.6 + t * 2.0);
        vec3 c = mix(b, a, on) * (0.22 + 0.25 * on) + mix(a, vec3(1.0), 0.45 * q.y) * bar * 1.15; float tt = texture2D(tx, q).r * kt; c = mix(c * (1.0 - 0.45 * kt), vec3(2.2), tt);
        vec2 px = fract(q * vec2(96.0 * asp, 96.0)); c *= 0.72 + 0.4 * smoothstep(0.0, 0.25, px.x) * smoothstep(0.0, 0.25, px.y); gl_FragColor = vec4(c * brillo, 1.0); }` });
    const G = new THREE.Group(); G.position.set(x, y, z); G.rotation.y = yaw; E.root.add(G); malla(new THREE.PlaneGeometry(w, h).translate(0, 0, 0.12), m, G, { sombra: false, recibe: false }); malla(caja(w + 0.25, h + 0.25, 0.2), std({ color: "#101018", roughness: 0.5 }), G); };
  pan(0, y0 + 4.1, -D + 1.7, 9.2, 5.6, 0, true); pan(-7.6, y0 + 4.3, -D + 3.2, 3.4, 6.2, 0.5); pan(7.6, y0 + 4.3, -D + 3.2, 3.4, 6.2, -0.5);
  // parlantes colgados y monitores de piso
  const pk = std({ color: "#1c1c24", roughness: 0.7 }), rej = std({ color: "#33343f", roughness: 0.9 }), pp = [], pr = []; for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const M = mtx(s * (W / 2 + 1.5), hT - 0.6 - i * 0.62, 1.1 - i * i * 0.02, 0, 1, 1, 1, i * 0.05); pp.push(caja(1.7, 0.58, 0.9).applyMatrix4(M)); pr.push(caja(1.55, 0.46, 0.04, 0, 0, 0.46).applyMatrix4(M)); }
  for (const x of [-4.2, -1.4, 1.4, 4.2]) { const M = mtx(x, y0 + 0.2, 0.55, Math.PI, 1, 1, 1, 0.6); pp.push(caja(0.9, 0.46, 0.5).applyMatrix4(M)); pr.push(caja(0.8, 0.36, 0.03, 0, 0, 0.26).applyMatrix4(M)); } malla(mergeGeometries(pp), pk); malla(mergeGeometries(pr), rej);
  // haces de luz: conos con caída suave que barren el aire
  const haces = [], conoG = new THREE.CylinderGeometry(0.1, 1.35, 15, 20, 1, true).translate(0, -7.5, 0);
  const hm = (c) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Color(c) }, k: { value: 1 } }, vertexShader: "varying float vY; varying vec3 vN, vV; void main(){ vY = -position.y / 15.0; vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-p.xyz); gl_Position = projectionMatrix * p; }", fragmentShader: "uniform vec3 c; uniform float k; varying float vY; varying vec3 vN, vV; void main(){ float b = pow(abs(dot(normalize(vN), normalize(vV))), 1.6); gl_FragColor = vec4(c * k * b * pow(1.0 - vY, 1.5) * 0.55, 1.0); }" });
  const cab = std({ color: "#14141c" }); for (let i = 0; i < 10; i++) { const G = new THREE.Group(), z = i % 2 ? 0.7 : -D / 2, x = (i - 4.5) * 1.62; G.position.set(x, hT - 0.45, z); E.root.add(G); malla(new THREE.CylinderGeometry(0.2, 0.26, 0.5, 14).translate(0, -0.05, 0), cab, G, { sombra: false }); const col = i % 3 === 0 ? "#ffffff" : i % 2 ? c1 : c2; malla(new THREE.CircleGeometry(0.22, 16).rotateX(Math.PI / 2).translate(0, -0.31, 0), E.brillo(col, 8, true), G, { sombra: false, recibe: false }); const m = hm(col); malla(conoG, m, G, { sombra: false, recibe: false, nd: "hide" }).renderOrder = 3; haces.push([G, m, i]); }
  E.luz(-4.5, 7.5, 3.5, c1, 95, 22, { siempre: true }); E.luz(4.5, 7.5, 3.5, c2, 95, 22, { siempre: true }); E.luz(0, 5.6, 3.6, "#fff4e8", 210, 16, { siempre: true });
  // público: filas de espaldas (mirando al artista) y, más atrás, gente de frente si la cámara mira desde la tarima
  const filas = o.publico ?? 16, pE = [], pF = []; for (let i = 0; i < filas; i++) { const z = 3.6 + i * 0.78; for (let x = -13; x < 13; x += 0.6 + 0.14 * rr()) { const p = [x + (rr() - 0.5) * 0.25, 0, z + (rr() - 0.5) * 0.3]; pE.push([...p, 0]); pF.push([p[0], 0, p[2], Math.PI]); } }
  for (let i = 0; i < 26; i++) { const z = 3.6 + (filas + i) * 0.8, y = 0.34 * i; for (let x = -22; x < 22; x += 0.62 + 0.14 * rr()) pF.push([x + (rr() - 0.5) * 0.25, y, z, Math.PI]); } // gradería del fondo (se ve desde la tarima)
  const esp = gente(pE, { alto: 1.75, espaldas: true, seed: 7, cel: 1 }), fre = gente(pF, { alto: 1.75, seed: 8 }); esp.visible = true; fre.visible = false;
  return { alto: y0, anim: (f, q = {}) => { const t = f / E.FPS, en = q.energia ?? 1, bpm = q.bpm ?? 120, p = t * bpm / 60, golpe = Math.exp(-3.2 * (p - Math.floor(p))); uP.t.value = t * (0.8 + 0.6 * en); uP.e.value = en;
      for (const [G, m, i] of haces) { G.rotation.set(-0.35 + 0.42 * Math.sin(t * 1.1 + i * 0.8) * en, 0, 0.6 * Math.sin(t * 0.9 + i * 1.3 + (i % 2 ? 0 : 2)) * en); m.uniforms.k.value = (0.55 + 0.75 * golpe) * (0.5 + 0.5 * en) * (q.desdeTarima ? 0.3 : 1); }
      const atras = q.desdeTarima; esp.visible = !atras; fre.visible = !!atras; esp.anim(f, 0.35 + 0.65 * en); fre.anim(f, 0.35 + 0.65 * en); } };
}

// ================================================================== ESTUDIO DE TV / NOTICIAS
/** set de televisión: mesa curva con luz, pantalla grande con mapa/título, columnas iluminadas y piso brillante. El conductor va detrás de la mesa en (0, 0, -0.9).
 *  o.titulo, o.bajada, o.colores [fondo, acento] */
export function estudio(o = {}) {
  const [c1, c2] = o.colores ?? ["#1d3f9c", "#ff5a4a"];
  malla(new THREE.PlaneGeometry(40, 30).rotateX(-Math.PI / 2), std({ color: "#28345c", roughness: 0.16, metalness: 0.15 }), E.root, { sombra: false });
  malla(new THREE.CylinderGeometry(9, 9, 7, 48, 1, true, Math.PI * 0.62, Math.PI * 0.76).translate(0, 3.5, 2.5), std({ color: c1, roughness: 0.75, side: THREE.DoubleSide }), E.root, { sombra: false });
  for (let i = 0; i < 9; i++) { const th = Math.PI + (i - 4) * 0.23, x = Math.sin(th) * 8.7, z = 2.5 + Math.cos(th) * 8.7; malla(caja(0.16, 7, 0.1, 0, 3.5, 0).applyMatrix4(mtx(x, 0, z, th + Math.PI)), E.brillo(i % 2 ? "#9fc0ff" : c2, 2.4, true), E.root, { sombra: false, recibe: false }); }
  const t = lienzo(1024, 576, (g, w, h) => { const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, "#0c1f5a"); q.addColorStop(1, "#3a74e0"); g.fillStyle = q; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(255,255,255,0.12)"; g.lineWidth = 3; for (let i = -6; i < 16; i++) { g.beginPath(); g.moveTo(i * 90, 0); g.lineTo(i * 90 + 300, h); g.stroke(); } g.fillStyle = c2; g.fillRect(0, h * 0.7, w, h * 0.16); g.fillStyle = "#fff"; g.textBaseline = "middle"; g.textAlign = "center"; let s = 120; const T = o.titulo ?? "HOY EN CHILE"; do { g.font = `900 ${s}px ${FUENTE}`; s -= 6; } while (g.measureText(T).width > w * 0.88); g.fillText(T, w / 2, h * 0.42); let s2 = 52; const B = o.bajada ?? "LO QUE TODOS COMENTAN"; do { g.font = `900 ${s2}px ${FUENTE}`; s2 -= 3; } while (g.measureText(B).width > w * 0.88); g.fillText(B, w / 2, h * 0.785); });
  malla(new THREE.PlaneGeometry(6.4, 3.6).translate(0, 3.3, -5.7), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(1.15, 1.15, 1.15) }), E.root, { sombra: false, recibe: false }); malla(caja(6.7, 3.9, 0.2, 0, 3.3, -5.85), std({ color: "#11131c", roughness: 0.4 }));
  const mesa = new THREE.CylinderGeometry(2.2, 1.9, 1.0, 48, 1, false, -Math.PI * 0.42, Math.PI * 0.84).translate(0, 0.5, -1.5); malla(mesa, std({ color: "#f2f4f8", roughness: 0.3 })); malla(new THREE.CylinderGeometry(2.36, 2.36, 0.07, 48, 1, false, -Math.PI * 0.44, Math.PI * 0.88).translate(0, 1.03, -1.5), std({ color: "#1c2a52", roughness: 0.2, metalness: 0.2 }));
  malla(new THREE.CylinderGeometry(2.2, 2.17, 0.1, 48, 1, true, -Math.PI * 0.42, Math.PI * 0.84).translate(0, 0.62, -1.485), E.brillo(c2, 2.6, true), E.root, { sombra: false, recibe: false });
  E.luz(0, 5, 3.4, "#fff4e6", 90, 16, { siempre: true }); E.luz(-4, 4, -1, "#8fb4ff", 40, 12, { siempre: true });
  return { pantalla: t };
}

// ================================================================== OBJETOS
/** pelota de fútbol (r en m, 0.11 real; 0.16 se ve mejor junto a los personajes): 12 pentágonos oscuros y costuras. rodar: g.rotation */
export function pelota(r = 0.14, o = {}) {
  if (E.MEJORAS.obj) return E.MEJORAS.obj.pelota(r, o);
  const f = (1 + Math.sqrt(5)) / 2, V = []; for (const a of [-1, 1]) for (const b of [-f, f]) V.push([0, a, b], [a, b, 0], [b, 0, a]); const l = Math.hypot(1, f), P5 = V.map((v) => v.map((x) => x / l));
  const H6 = []; for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++) { const d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; if (d(P5[i], P5[j]) > 0.4 && d(P5[j], P5[k]) > 0.4 && d(P5[i], P5[k]) > 0.4) { const s = [0, 1, 2].map((q) => P5[i][q] + P5[j][q] + P5[k][q]), n = Math.hypot(...s); H6.push(s.map((x) => x / n)); } }
  const C = [...P5.map((v) => [...v, 1]), ...H6.map((v) => [...v, 0])], tw = 512, th = 256, t = lienzo(tw, th, (g) => { const im = g.createImageData(tw, th), ink = S.util.hex(o.tinta ?? "#1c1e28"), col = S.util.hex(o.color ?? "#fbfbf8");
    for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) { const ph = (x / tw) * 2 * Math.PI, te = (y / th) * Math.PI, d = [-Math.cos(ph) * Math.sin(te), Math.cos(te), Math.sin(ph) * Math.sin(te)]; let a = -2, b = -2, k = 0; for (const c of C) { const q = Math.acos(E.clamp(d[0] * c[0] + d[1] * c[1] + d[2] * c[2], -1, 1)), v = -(q - (c[3] ? 0 : 0.055)); if (v > a) { b = a; a = v; k = c[3]; } else if (v > b) b = v; }
      const cos = a - b < 0.028, c = k ? ink : cos ? [120, 124, 134] : col, i = (y * tw + x) * 4; im.data[i] = c[0]; im.data[i + 1] = c[1]; im.data[i + 2] = c[2]; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); });
  const G = new THREE.Group(); malla(new THREE.SphereGeometry(r, 36, 24), std({ map: t, roughness: 0.42 }), G); if (o.contorno !== false) { const b = malla(new THREE.SphereGeometry(r * 1.07, 28, 18), new THREE.MeshBasicMaterial({ color: "#17141f", side: THREE.BackSide }), G, { sombra: false, recibe: false }); b.userData.nd = "hide"; } E.root.add(G); return G;
}
/** copa dorada de campeón (alto ≈ 0.62·s m) con asas y base de madera; brilla con la luz del entorno */
export function copa(s = 1) {
  if (E.MEJORAS.obj) return E.MEJORAS.obj.copa(s);
  const G = new THREE.Group(), oro = std({ color: "#ffae2e", metalness: 0.6, roughness: 0.26 }), lat = (p, n = 40) => new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), n);
  malla(lat([[0, 0.14], [0.1, 0.14], [0.075, 0.17], [0.03, 0.2], [0.025, 0.25], [0.045, 0.27], [0.03, 0.29], [0.07, 0.33], [0.13, 0.4], [0.16, 0.5], [0.17, 0.62], [0.178, 0.625], [0.165, 0.625], [0.15, 0.5], [0.12, 0.41], [0, 0.35]]), oro, G);
  for (const q of [-1, 1]) malla(new THREE.TorusGeometry(0.085, 0.014, 10, 24, Math.PI * 1.15).rotateZ(q > 0 ? -Math.PI * 0.58 : Math.PI * 0.43).translate(q * 0.155, 0.5, 0), oro, G); malla(lat([[0, 0], [0.13, 0], [0.13, 0.05], [0.115, 0.06], [0.115, 0.14], [0, 0.14]]), std({ color: "#4a2c1a", roughness: 0.4 }), G); malla(new THREE.CylinderGeometry(0.117, 0.117, 0.045, 40, 1, true).translate(0, 0.1, 0), oro, G); G.scale.setScalar(s); E.root.add(G); return G;
}
/** celular gigante con pantalla: G.pantalla(clave, (g, w, h) => ...) la redibuja (lienzo 540 x 1080); ideal para "se hizo viral", contadores o mapas */
export function telefono(o = {}) {
  if (E.MEJORAS.obj) return E.MEJORAS.obj.celular({ alto: 3, ...o });
  const h = o.alto ?? 3, w = h * 0.5, G = new THREE.Group(); malla(S.util.cajaRed(w, h, h * 0.045, h * 0.02, 6), std({ color: o.color ?? "#20222c", roughness: 0.25, metalness: 0.5 }), G); const t = lienzo(540, 1080, (g, a, b) => { g.fillStyle = "#101626"; g.fillRect(0, 0, a, b); });
  const p = malla(new THREE.PlaneGeometry(w * 0.92, h * 0.94).translate(0, h / 2, h * 0.0235), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(1.12, 1.12, 1.12) }), G, { sombra: false, recibe: false }); let k = null;
  G.pantalla = (key, draw) => { if (key === k) return; k = key; t.userData.g.setTransform(1, 0, 0, 1, 0, 0); draw(t.userData.g, 540, 1080); t.needsUpdate = true; }; G.cara = p; E.root.add(G); return G;
}
/** pantalla de red social genérica con un número que sube (sin marcas): usar con telefono().pantalla */
export const pantallaViral = (g, w, h, o = {}) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, o.a ?? "#ff5a7a"); q.addColorStop(1, o.b ?? "#5a3aa8"); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(255,255,255,0.16)"; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(w * (0.1 + 0.2 * i), h * (0.2 + 0.13 * ((i * 3) % 5)), 40 + 22 * i, 0, 7); g.fill(); }
  g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; let s = 150; do { g.font = `900 ${s}px ${FUENTE}`; s -= 6; } while (g.measureText(o.numero ?? "0").width > w * 0.86); g.fillText(o.numero ?? "0", w / 2, h * 0.45); g.font = `900 52px ${FUENTE}`; g.fillText(o.texto ?? "REPRODUCCIONES", w / 2, h * 0.55, w * 0.86);
  g.save(); g.translate(w / 2, h * 0.72); const c = o.late ?? 1; g.scale(c, c); g.beginPath(); g.moveTo(0, 60); g.bezierCurveTo(-120, -20, -70, -100, 0, -45); g.bezierCurveTo(70, -100, 120, -20, 0, 60); g.fill(); g.restore(); };
/** disco de oro/platino enmarcado (premio de música), alto ≈ 1.3·s */
export function disco(s = 1, color = "#ffb02e") {
  if (E.MEJORAS.obj) return E.MEJORAS.obj.discoOro(s, color === "#ffb02e" ? undefined : color);
  const G = new THREE.Group(); malla(caja(1.1, 1.3, 0.06, 0, 0.65, 0), std({ color: "#2a1c14", roughness: 0.4 }), G); malla(caja(0.98, 1.18, 0.02, 0, 0.65, 0.03), std({ color: "#f4f0e6", roughness: 0.8 }), G);
  const surc = lienzo(256, 256, (g) => { g.fillStyle = "#808080"; g.fillRect(0, 0, 256, 256); for (let r = 40; r < 126; r += 3) { g.strokeStyle = r % 2 ? "#a0a0a0" : "#5a5a5a"; g.lineWidth = 1.4; g.beginPath(); g.arc(128, 128, r, 0, 7); g.stroke(); } }); malla(new THREE.CircleGeometry(0.43, 48).translate(0, 0.78, 0.048), std({ color, metalness: 0.55, roughness: 0.3, bumpMap: surc, bumpScale: 1 }), G); malla(new THREE.CircleGeometry(0.14, 32).translate(0, 0.78, 0.052), std({ color: "#c8322e", roughness: 0.5 }), G); malla(caja(0.5, 0.12, 0.012, 0, 0.18, 0.045), std({ color, metalness: 0.8, roughness: 0.3 }), G); G.scale.setScalar(s); E.root.add(G); return G;
}
/** confeti que cae girando desde f0 en una zona [x, y, z, ancho, alto, largo]; G.anim(f) */
export function confeti(n = 500, zona = [0, 8, 0, 20, 8, 12], cols = ["#ff4a5a", "#ffd23a", "#4ac0ff", "#7ae06a", "#ffffff"], f0 = 0) {
  const [x, y, z, w, h, d] = zona, m = std({ side: THREE.DoubleSide, roughness: 0.5 }), me = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.09, 0.14), m, n), c = new THREE.Color(); for (let i = 0; i < n; i++) me.setColorAt(i, c.set(cols[i % cols.length])); me.frustumCulled = false; me.userData.nd = "hide"; me.castShadow = false; E.root.add(me);
  me.anim = (f) => { const t = (f - f0) / E.FPS; me.visible = t > 0; if (t <= 0) return; for (let i = 0; i < n; i++) { const a = E.hash(i, 1), b = E.hash(i, 2), e = E.hash(i, 3), v = 1.1 + 0.8 * a, yy = y + h * b - v * t + (1 - Math.exp(-3 * t)) * 1.5; const Y = Math.max(0.03, yy), q = yy > 0.03 ? t : (y + h * b) / v; me.setMatrixAt(i, M4.compose(V3.set(x + (a - 0.5) * w + 0.35 * Math.sin(q * 2.2 + i), Y, z + (e - 0.5) * d + 0.3 * Math.cos(q * 1.8 + i * 2)), Q4.setFromEuler(EU.set(yy > 0.03 ? q * (3 + 4 * a) + i : Math.PI / 2, q * (2 + 3 * b), i)), S3.set(1, 1, 1))); } me.instanceMatrix.needsUpdate = true; };
  return me;
}
