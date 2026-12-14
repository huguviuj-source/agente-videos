// Animales 3D con detalle (pedido de martin 2026-12-13: subir el nivel de los animales, como en RicksClips).
// Cuadrúpedos armados con tubos suaves (cuerpo, cuello, cabeza, patas con rodilla), pelaje con textura y relieve,
// marcas por especie (guanaco bicolor, vaca overa, caballo con crin y cola de pelos, oveja de lana en motas),
// ojos con brillo que parpadean, orejas y cola que se mueven. Y un cóndor que planea o aletea.
//
// Uso:  import * as A from "/motor/web/animales.js";
//   const ll = A.animal("llama", x, z, { yaw, y, s, seed, color, adornos: true });
//   en frame(f): ll.position.x = ...; ll.userData.anim(f, { modo: "camina" });
//   modos: "quieto" (respira, orejas, cola, parpadeo), "camina", "trota", "galopa", "come" (cuello abajo), "mira" (gira la cabeza: giro)
//   o en anim: { baja: 0..1 (cuello abajo), giro: rad (cabeza), vel: multiplica la velocidad de las patas }
//   especies: llama, alpaca, guanaco, huemul, caballo, vaca, oveja, perro.  Mira hacia +x (yaw gira).
//   const c = A.condor(x, y, z, { yaw, s }); c.userData.anim(f, { modo: "planea" | "aletea" })
import * as E from "/motor/web/engine.js";
import * as S from "/motor/web/suelos.js";
const { THREE } = E;
const { texDraw, std, mat, h2, R } = S.util;
const lin = (c) => c.map((q) => Math.pow(q / 255, 2.2));
const hx = (c) => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const mezcla = (a, b, t) => a.map((q, i) => q + (b[i] - q) * t);
const colC = (c) => new THREE.Color().setRGB(Math.min(255, c[0]) / 255, Math.min(255, c[1]) / 255, Math.min(255, c[2]) / 255, THREE.SRGBColorSpace);
const colH = (c) => "#" + colC(c).getHexString(THREE.SRGBColorSpace);
const ss = (a, b, x) => E.smooth((x - a) / (b - a));
const vn = (x, y, s) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = h2(xi, yi, s), b = h2(xi + 1, yi, s), c = h2(xi, yi + 1, s), d = h2(xi + 1, yi + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const fbm = (x, y, s) => 0.5 * vn(x, y, s) + 0.3 * vn(x * 2.1, y * 2.1, s + 5) + 0.2 * vn(x * 4.3, y * 4.3, s + 9);

// ------------------------------------------------------------------ pelajes (texturas casi blancas: el color va en los vértices)
const PELO = {
  corto: () => texDraw("peloCorto", 256, (g, Sz, rr, dup) => {
    g.fillStyle = "#e9e9e9"; g.fillRect(0, 0, Sz, Sz); g.lineCap = "round";
    for (let i = 0; i < 2600; i++) { const x = rr() * Sz, y = rr() * Sz, L = 4 + rr() * 7, k = rr(), a = (rr() - 0.5) * 0.35;
      g.strokeStyle = k < 0.45 ? "rgba(150,150,150,0.55)" : "rgba(255,255,255,0.7)"; g.lineWidth = 0.8 + rr() * 0.8;
      dup(x, y, 12, (px, py) => { g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a) * L, py + Math.sin(a) * L); g.stroke(); }); }
  }),
  lana: () => texDraw("peloLana", 256, (g, Sz, rr, dup) => {
    g.fillStyle = "#d2d2d2"; g.fillRect(0, 0, Sz, Sz);
    for (let i = 0; i < 900; i++) { const x = rr() * Sz, y = rr() * Sz, r = 3 + rr() * 5;
      dup(x, y, 10, (px, py) => { const gr = g.createRadialGradient(px - r * 0.3, py - r * 0.35, r * 0.1, px, py, r);
        gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.65, "#e2e2e2"); gr.addColorStop(1, "rgba(140,140,140,0)"); g.fillStyle = gr; g.beginPath(); g.arc(px, py, r, 0, 7); g.fill();
        g.strokeStyle = "rgba(120,120,120,0.45)"; g.lineWidth = 0.9; g.beginPath(); g.arc(px, py, r * 0.62, rr() * 6, rr() * 6 + 3.6); g.stroke(); }); }
  }),
  largo: () => texDraw("peloLargo", 256, (g, Sz, rr, dup) => {
    g.fillStyle = "#dcdcdc"; g.fillRect(0, 0, Sz, Sz); g.lineCap = "round";
    for (let i = 0; i < 1800; i++) { const x = rr() * Sz, y = rr() * Sz, L = 10 + rr() * 16, k = rr(), a = (rr() - 0.5) * 0.5;
      g.strokeStyle = k < 0.4 ? "rgba(120,120,120,0.6)" : "rgba(255,255,255,0.75)"; g.lineWidth = 1 + rr() * 1.2;
      dup(x, y, 26, (px, py) => { g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + Math.cos(a) * L * 0.5, py + Math.sin(a) * L * 0.5 + 2, px + Math.cos(a) * L, py + Math.sin(a) * L); g.stroke(); }); }
  }),
};
const matPelo = (tipo) => mat("animPelo" + tipo, () => { const t = PELO[tipo](); return std({ map: t.map, bumpMap: t.bump, bumpScale: tipo === "lana" ? 1.1 : 0.8, vertexColors: true, roughness: 0.95 }); });
const matLiso = (c, rough = 0.6) => mat("animLiso" + c + rough, () => std({ color: c, roughness: rough }));

// ------------------------------------------------------------------ tubo suave
/** tubo por puntos de control [x, y, z, ancho, altoArriba, altoAbajo] (radios) con curva Catmull-Rom. El plano lateral es z.
 *  col(t, a, p) → color 0..255 del vértice (t 0..1 a lo largo; a: 0 = arriba, π = abajo; p = posición). */
function tubo(pts, nL, nR, col, tile = 0.4, ond = null) {
  const P = pts.map((p) => [p[0], p[1], p[2], p[3], p[4] ?? p[3], p[5] ?? p[4] ?? p[3]]), n = P.length, cp = (i) => P[Math.max(0, Math.min(n - 1, i))];
  const at = (t) => { const f = Math.min(n - 1.0001, t * (n - 1)), i = Math.floor(f), u = f - i, p0 = cp(i - 1), p1 = cp(i), p2 = cp(i + 1), p3 = cp(i + 2);
    return p1.map((_, k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u * u + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * u * u * u)); };
  const pos = [], uv = [], cl = [], idx = []; let largo = 0, prev = null, per = 0;
  for (let i = 0; i <= nL; i++) { const c = at(i / nL); per += Math.PI * (c[3] + (c[4] + c[5]) / 2); }
  const kV = Math.max(1, Math.round(per / (nL + 1) / tile));
  for (let i = 0; i <= nL; i++) {
    const t = i / nL, c = at(t), a0 = at(Math.max(0, t - 0.01)), a1 = at(Math.min(1, t + 0.01));
    let tx = a1[0] - a0[0], ty = a1[1] - a0[1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
    const nx = -ty, ny = tx; if (prev) largo += Math.hypot(c[0] - prev[0], c[1] - prev[1], c[2] - prev[2]); prev = c;
    for (let j = 0; j <= nR; j++) { const a = (j / nR) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), jj = j === nR ? 0 : j;
      const k = ond ? 1 + ond.amp * (2 * fbm(t * ond.fl + ond.s, (jj / nR) * ond.fa, ond.s) - 1) * ss(0, 0.12, t) * ss(1, 0.88, t) : 1, rv = (ca > 0 ? c[4] : c[5]) * k;
      const p = [c[0] + nx * ca * rv, c[1] + ny * ca * rv, c[2] + sa * c[3] * k]; pos.push(...p); uv.push(largo / tile, (j / nR) * kV);
      cl.push(...lin(col ? col(t, a, p) : [255, 255, 255])); }
  }
  for (let i = 0; i < nL; i++) for (let j = 0; j < nR; j++) { const a = i * (nR + 1) + j, b = a + 1, c = a + nR + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("color", new THREE.Float32BufferAttribute(cl, 3)); g.setIndex(idx); g.computeVertexNormals();
  const nn = g.attributes.normal; for (let i = 0; i <= nL; i++) { const a = i * (nR + 1), b = a + nR; const x = nn.getX(a) + nn.getX(b), y = nn.getY(a) + nn.getY(b), z = nn.getZ(a) + nn.getZ(b), l = Math.hypot(x, y, z) || 1; nn.setXYZ(a, x / l, y / l, z / l); nn.setXYZ(b, x / l, y / l, z / l); }
  g.userData.at = at; return g;
}
const malla = (g, m, padre, sombra = true) => { const me = new THREE.Mesh(g, m); me.castShadow = sombra; me.receiveShadow = true; padre.add(me); return me; };
const bola = (r, c, padre, x, y, z, sx = 1, sy = 1, sz = 1, rough = 0.6) => { const me = malla(new THREE.SphereGeometry(r, 14, 10), matLiso(c, rough), padre); me.position.set(x, y, z); me.scale.set(sx, sy, sz); return me; };

// ------------------------------------------------------------------ especies
// pata: largo de pata hasta la articulación; L: largo del tronco; rw/rh: radios del tronco; cuello [largo, ángulo°, rBase, rPunta];
// cabeza [largo, radio, hocico (proporción), ángulo°]; oreja [largo, ancho, tipo, ángulo°]; cola [largo, radio, tipo, ángulo°]
const ESP = {
  llama: { pata: 0.82, L: 0.95, rw: 0.3, rh: 0.33, panza: 1.05, cuello: [0.78, 78, 0.15, 0.11], cabeza: [0.36, 0.11, 0.62, -8], oreja: [0.2, 0.055, "banana", 10], cola: [0.24, 0.07, "pompon", 35],
    pelo: "lana", pezuna: "dos", lanaAmp: 0.045, colores: [["#efe6d6", "#efe6d6", "#e6dccb"], ["#8a5a3a", "#9a6a48", "#7a4c30"], ["#3c2a20", "#4a3628", "#2e2018"], ["#efe6d6", "#7a4c30", "#efe6d6"]] },
  alpaca: { pata: 0.66, L: 0.74, rw: 0.3, rh: 0.33, panza: 1.06, cuello: [0.62, 80, 0.18, 0.14], cabeza: [0.25, 0.12, 0.55, -4], oreja: [0.13, 0.05, "punta", 5], cola: [0.16, 0.07, "pompon", 30],
    pelo: "lana", pezuna: "dos", lanaAmp: 0.06, copete: true, colores: [["#f3ede2", "#f3ede2", "#ebe3d4"], ["#c99a6a", "#d4a878", "#b78a5c"], ["#6b4a36", "#7a5640", "#5a3c2c"], ["#d9d4cc", "#9a948c", "#d9d4cc"]] },
  guanaco: { pata: 0.86, L: 0.95, rw: 0.27, rh: 0.3, panza: 1.0, cuello: [0.75, 72, 0.13, 0.1], cabeza: [0.34, 0.1, 0.6, -10], oreja: [0.17, 0.05, "punta", 15], cola: [0.24, 0.06, "pompon", 25],
    pelo: "corto", pezuna: "dos", marca: "guanaco", colores: [["#b9774a", "#f1e9dc", "#5d5450"]] },
  huemul: { pata: 0.72, L: 0.85, rw: 0.24, rh: 0.28, panza: 1.0, cuello: [0.48, 55, 0.12, 0.09], cabeza: [0.32, 0.1, 0.55, -25], oreja: [0.17, 0.07, "punta", 25], cola: [0.12, 0.05, "corta", 30],
    pelo: "corto", pezuna: "dos", marca: "pecho", astas: true, colores: [["#7a6a52", "#cfc2a8", "#3a3028"]] },
  caballo: { pata: 0.95, L: 1.15, rw: 0.32, rh: 0.38, panza: 1.08, cuello: [0.72, 52, 0.22, 0.13], cabeza: [0.55, 0.13, 0.7, -38], oreja: [0.13, 0.05, "punta", 15], cola: [0.75, 0.07, "crin", -55],
    pelo: "corto", pezuna: "casco", crin: true, colores: [["#7a4426", "#7a4426", "#231a16"], ["#a65a2a", "#a65a2a", "#7a3e1c"], ["#e8e2d6", "#e8e2d6", "#bdb6aa"], ["#2a2422", "#2a2422", "#161210"], ["#c9a46a", "#c9a46a", "#f0e8d8"]] },
  vaca: { pata: 0.62, L: 1.25, rw: 0.38, rh: 0.42, panza: 1.12, cuello: [0.36, 22, 0.27, 0.2], cabeza: [0.46, 0.16, 0.82, -35], oreja: [0.16, 0.07, "horiz", 0], cola: [0.8, 0.035, "vaca", -80],
    pelo: "corto", pezuna: "casco", cuernos: true, ubre: true, marca: "overa", colores: [["#fbf9f4", "#1c1a1a", "#fbf9f4"], ["#8a4a2a", "#fbf9f4", "#8a4a2a"], ["#5a3a28", "#5a3a28", "#3a2418"]] },
  oveja: { pata: 0.42, L: 0.78, rw: 0.33, rh: 0.33, panza: 1.0, cuello: [0.24, 35, 0.14, 0.11], cabeza: [0.26, 0.1, 0.62, -35], oreja: [0.13, 0.05, "horiz", -15], cola: [0.14, 0.06, "corta", -40],
    pelo: "lana", pezuna: "dos", lanuda: true, colores: [["#f1ece0", "#f1ece0", "#2a2420"], ["#e9e2d2", "#e9e2d2", "#e6dccb"], ["#3a3230", "#3a3230", "#2a2420"]] },
  perro: { pata: 0.36, L: 0.6, rw: 0.17, rh: 0.2, panza: 0.9, cuello: [0.24, 50, 0.11, 0.09], cabeza: [0.27, 0.1, 0.5, -10], oreja: [0.1, 0.06, "punta", 10], cola: [0.32, 0.04, "rulo", 60],
    pelo: "corto", pezuna: "pata", marca: "pecho", colores: [["#b5763a", "#f0e2c8", "#2a1e18"], ["#2a2624", "#d8cfc0", "#161210"], ["#d9b27a", "#f4ead6", "#3a2a20"], ["#6a4a34", "#c9b090", "#2a1e18"]] },
};

/** animal cuadrúpedo con detalle. tipo: llama | alpaca | guanaco | huemul | caballo | vaca | oveja | perro.
 *  o: {yaw, y, s (escala), seed, color (índice de pelaje), adornos (pompones de lana en las orejas de la llama), astas (huemul macho), padre} */
export function animal(tipo, x, z, o = {}) {
  const D = ESP[tipo] ?? ESP.llama, sd = o.seed ?? 1, rr = R(sd + 900), C = D.colores[(o.color ?? sd) % D.colores.length].map(hx);
  const [cBase, cPanza, cOsc] = C, mP = matPelo(D.pelo), mC = matPelo(D.pelo === "lana" ? "corto" : D.pelo);
  const gr = new THREE.Group(); gr.position.set(x, o.y ?? 0, z); gr.rotation.y = o.yaw ?? 0; gr.scale.setScalar(o.s ?? 1);
  const cu = new THREE.Group(); gr.add(cu);
  const { pata, L, rw, rh } = D, yc = pata + rh * 0.3, var1 = (p) => 0.9 + 0.2 * fbm(p[0] * 3 + p[2] * 2, p[1] * 3, sd);
  // color de cada punto según la especie: lomo, panza, patas, cara y manchas
  const pinta = (p, a, parte) => {
    let c = cBase;
    if (D.marca === "guanaco") { const lado = Math.cos(a); c = mezcla(cPanza, cBase, ss(-0.35, 0.05, lado + 0.15 * (fbm(p[0] * 4, p[1] * 4, sd) - 0.5))); if (parte === "pata") c = mezcla(cPanza, cBase, ss(0.2, 0.55, p[1] / pata) * 0.8); }
    else if (D.marca === "overa") { const m = fbm(p[0] * 2.2 + p[2] * 1.7 + sd, p[1] * 2.2 + p[2] * 0.9, sd + 3); c = mezcla(cBase, cPanza, ss(0.5, 0.54, m)); if (parte === "pata" && p[1] < pata * 0.45) c = cBase; }
    else if (D.marca === "pecho") { if (Math.cos(a) < -0.3 && (parte === "cuerpo" || parte === "cuello")) c = mezcla(cBase, cPanza, ss(-0.3, -0.7, Math.cos(a))); }
    else if (parte === "cuerpo" || parte === "cuello") c = mezcla(cBase, cPanza, ss(-0.2, -0.9, Math.cos(a)) * 0.6);
    if (parte === "pata" && tipo === "caballo" && p[1] < pata * 0.35) c = (o.color ?? sd) % D.colores.length === 0 ? cOsc : c;
    return c.map((q) => q * var1(p));
  };
  // ---- tronco: anca → lomo → cruz → pecho
  const panza = D.panza;
  const gT = tubo([[-L * 0.72, yc + rh * 0.12, 0, rw * 0.12, rh * 0.12, rh * 0.12], [-L * 0.6, yc + rh * 0.12, 0, rw * 0.7, rh * 0.78, rh * 0.8], [-L * 0.32, yc + rh * 0.08, 0, rw * 0.95, rh * 0.95, rh * 0.98 * panza],
    [L * 0.05, yc, 0, rw, rh * 0.95, rh * 1.05 * panza], [L * 0.38, yc + rh * 0.06, 0, rw * 0.95, rh, rh * 1.02], [L * 0.6, yc + rh * 0.1, 0, rw * 0.72, rh * 0.82, rh * 0.9], [L * 0.72, yc + rh * 0.12, 0, rw * 0.12, rh * 0.12, rh * 0.12]],
    D.pelo === "lana" || D.marca === "overa" ? 56 : 34, D.pelo === "lana" || D.marca === "overa" ? 40 : 24, (t, a, p) => pinta(p, a, "cuerpo"), 0.4, D.pelo === "lana" ? { amp: D.lanaAmp ?? 0.045, fl: 9, fa: 7, s: sd } : null);
  malla(gT, mP, cu);
  // ---- lana en motas (alpaca, llama) y oveja lanuda
  const mechones = D.lanuda ? 150 : D.mechones ?? 0;
  if (mechones) { const at = gT.userData.at, L2 = [];
    for (let i = 0; i < mechones; i++) { const t = 0.1 + 0.8 * rr(), a = (rr() - 0.5) * (D.lanuda ? 4.2 : 3.2), c = at(t), rv = Math.cos(a) > 0 ? c[4] : c[5];
      const r0 = (D.lanuda ? 0.09 + 0.06 * rr() : 0.05 + 0.04 * rr()), px = c[0], py = c[1] + Math.cos(a) * rv * 0.96, pz = Math.sin(a) * c[3] * 0.96;
      const k = 0.92 + 0.14 * rr(); L2.push({ x: px, y: py, z: pz, s: r0, c: colH(pinta([px, py, pz], a, "cuerpo").map((q) => Math.min(255, q * k))) }); }
    const geo = new THREE.IcosahedronGeometry(1, 2), im = new THREE.InstancedMesh(geo, mat("animMota", () => { const t = PELO.lana(); return std({ map: t.map, bumpMap: t.bump, bumpScale: 2, roughness: 1 }); }), L2.length);
    const O = new THREE.Object3D(); L2.forEach((q, i) => { O.position.set(q.x, q.y, q.z); O.rotation.set(rr() * 3, rr() * 3, 0); O.scale.set(q.s * 1.2, q.s, q.s * 1.1); O.updateMatrix(); im.setMatrixAt(i, O.matrix); im.setColorAt(i, new THREE.Color(q.c)); });
    im.castShadow = true; im.receiveShadow = true; cu.add(im); }
  // ---- cuello (pivote en la base) y cabeza (pivote en la punta del cuello)
  const [cl, cAng, cr0, cr1] = D.cuello, ca = (cAng * Math.PI) / 180, cuello = new THREE.Group(); cuello.position.set(L * 0.5, yc + rh * 0.35, 0); cu.add(cuello);
  const dx = Math.cos(ca), dy = Math.sin(ca);
  const gN = tubo([[-dx * cl * 0.35, -dy * cl * 0.35, 0, cr0 * 1.6], [0, 0, 0, cr0 * 1.15, cr0 * 1.15, cr0 * 1.3], [dx * cl * 0.5, dy * cl * 0.5, 0, (cr0 + cr1) / 2], [dx * cl, dy * cl, 0, cr1], [dx * cl * 1.08, dy * cl * 1.08, 0, cr1 * 0.7]],
    D.pelo === "lana" ? 28 : 16, D.pelo === "lana" ? 24 : 16, (t, a, p) => pinta([p[0] + L * 0.5, p[1] + yc, p[2]], a, "cuello"), 0.4, D.pelo === "lana" && tipo !== "oveja" ? { amp: (D.lanaAmp ?? 0.045) * 1.1, fl: 6, fa: 6, s: sd + 4 } : null);
  malla(gN, D.pelo === "lana" && tipo !== "oveja" ? mP : mC, cuello);
  if (D.lanuda || D.copete) for (let i = 0; i < (D.lanuda ? 10 : 14); i++) { const t = rr() * 0.8, b = bola(0.06 + 0.03 * rr(), colH(cBase.map((q) => q * (0.95 + 0.1 * rr()))), cuello, dx * cl * t - dy * 0.05, dy * cl * t + dx * 0.05, (rr() - 0.5) * cr0 * 1.4); b.material = mat("animMotaN" + cBase, () => { const tt = PELO.lana(); return std({ color: colC(cBase), map: tt.map, bumpMap: tt.bump, bumpScale: 2, roughness: 1 }); }); }
  if (D.crin) { const cc = colH(cOsc), mCr = mat("animCrin" + cc, () => { const t = PELO.largo(); return std({ color: cc, map: t.map, bumpMap: t.bump, bumpScale: 1.5, roughness: 0.8 }); });
    for (let i = 0; i < 9; i++) { const t = 0.05 + i * 0.11, m = malla(new THREE.SphereGeometry(1, 10, 8), mCr, cuello); m.position.set(dx * cl * t - dy * cr0 * (1.05 - 0.4 * t), dy * cl * t + dx * cr0 * (1.05 - 0.4 * t), 0.02 * (i % 2 ? 1 : -1)); m.rotation.z = ca + 0.5; m.scale.set(0.13, 0.05, 0.05 + 0.012 * Math.sin(i)); } }
  const cabeza = new THREE.Group(); cabeza.position.set(dx * cl, dy * cl, 0); cuello.add(cabeza);
  const [hl, hr, hoc, hAng] = D.cabeza, ha = (hAng * Math.PI) / 180, cabRot = new THREE.Group(); cabRot.rotation.z = ha; cabeza.add(cabRot);
  const cara = tipo === "oveja" ? cOsc : D.marca === "guanaco" ? cOsc : tipo === "caballo" ? cBase : cBase;
  const gH = tubo([[-hr * 0.75, hr * 0.15, 0, hr * 0.3], [-hr * 0.35, hr * 0.15, 0, hr * 0.92, hr * 0.95, hr * 0.95], [hl * 0.22, hr * 0.05, 0, hr * 0.92, hr * 0.85, hr * 1.0], [hl * 0.55, -hr * 0.08, 0, hr * hoc * 1.05, hr * hoc * 0.95, hr * hoc * 1.0],
    [hl * 0.88, -hr * 0.12, 0, hr * hoc * 0.95, hr * hoc * 0.85, hr * hoc * 0.9], [hl * 1.0, -hr * 0.14, 0, hr * hoc * 0.6, hr * hoc * 0.55, hr * hoc * 0.6], [hl * 1.04, -hr * 0.15, 0, hr * 0.06]],
    20, 16, (t, a, p) => { let c = tipo === "oveja" || D.marca === "guanaco" ? mezcla(cara, cBase, ss(0.25, 0.0, t) * 0.7) : pinta([p[0] + 9, p[1] + 9, p[2]], a, "cara");
      if (tipo === "vaca" && t > 0.78) c = [214, 150, 140]; if (tipo === "caballo" && t > 0.25 && Math.cos(a) > 0.55 && Math.abs(p[2]) < hr * 0.3) c = [240, 236, 228]; // lucero
      if (t > 0.86 && tipo !== "vaca") c = c.map((q) => q * 0.55); return c.map((q) => q * (0.94 + 0.12 * vn(p[0] * 30, p[1] * 30, sd))); });
  malla(gH, mC, cabRot);
  // ojos con brillo (parpadean), narices, boca
  const ojos = [], mOjo = mat("animOjo", () => std({ color: "#120c0a", roughness: 0.12 })), mBr = mat("animBrillo", () => new THREE.MeshBasicMaterial({ color: "#ffffff", fog: false }));
  for (const sz of [-1, 1]) { const og = new THREE.Group(); og.position.set(hl * 0.16, hr * 0.4, sz * hr * 0.86); cabRot.add(og);
    const er = hr * (tipo === "caballo" || tipo === "vaca" ? 0.24 : 0.28), bl = malla(new THREE.SphereGeometry(er, 14, 10), matLiso("#f3efe6", 0.3), og, false); bl.scale.set(1.1, 1, 0.5);
    const ojo = malla(new THREE.SphereGeometry(er * 0.78, 14, 10), mOjo, og, false); ojo.scale.set(1.05, 1.05, 0.55); ojo.position.set(er * 0.12, 0, sz * er * 0.14);
    const br = malla(new THREE.SphereGeometry(er * 0.22, 8, 6), mBr, og, false); br.position.set(er * 0.4, er * 0.32, sz * er * 0.5); br.userData.nd = "hide";
    const ceja = malla(new THREE.SphereGeometry(er * 1.15, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.45), mC, og); ceja.position.y = er * 0.42; ceja.scale.set(1.1, 0.45, 0.62); ceja.geometry = ceja.geometry.clone(); colorear(ceja.geometry, cara);
    ojos.push(og); }
  for (const sz of [-1, 1]) { const na = bola(hr * hoc * 0.18, tipo === "vaca" ? "#5a3a36" : "#1e1614", cabRot, hl * 1.0, -hr * 0.08, sz * hr * hoc * 0.32, 0.6, 1, 0.8, 0.4); na.userData.nd = "hide"; }
  const boca = malla(new THREE.TorusGeometry(hr * hoc * 0.55, hr * 0.025, 5, 12, Math.PI * 0.7), matLiso("#2a1c18"), cabRot, false); boca.position.set(hl * 0.9, -hr * 0.42, 0); boca.rotation.set(Math.PI / 2, 0, -Math.PI * 0.35); boca.scale.z = 0.4; boca.userData.nd = "hide";
  // orejas
  const [ol, ow, oTipo, oAng] = D.oreja, orejas = [];
  for (const sz of [-1, 1]) { const op = new THREE.Group(); op.position.set(-hr * 0.15, hr * 0.78, sz * hr * 0.5); cabRot.add(op);
    const g = new THREE.SphereGeometry(1, 10, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let px = p.getX(i) * ow, py = (p.getY(i) + 1) * ol / 2, pz = p.getZ(i) * ow * 0.35; px *= 1 - 0.55 * Math.pow(py / ol, 2); if (oTipo === "banana") px -= 0.6 * ow * Math.pow(py / ol, 2) * -1 + ow * 0.3 * Math.pow(py / ol, 3); p.setXYZ(i, px, py, pz); }
    g.computeVertexNormals(); colorear(g, cara); const me = malla(g, mC, op);
    const gi = g.clone(); gi.scale(0.6, 0.85, 0.5); colorear(gi, tipo === "vaca" || tipo === "oveja" ? [190, 120, 110] : cOsc.map((q) => q * 0.6)); const inn = malla(gi, mC, op, false); inn.position.set(ow * 0.15, ol * 0.04, sz * ow * 0.12);
    const base = oTipo === "horiz" ? [sz * 1.35, 0, 0.2] : oTipo === "banana" ? [sz * 0.2, 0, -0.1] : [sz * 0.35, 0, -0.15];
    op.rotation.set(base[0], base[1], base[2] + (oAng * Math.PI) / 180 - ha); op.userData.base = op.rotation.clone(); orejas.push(op);
    if (o.adornos && tipo === "llama") { const cols = ["#e2453c", "#f4c430", "#3d8fd6", "#e85fa0", "#3fae5a"]; for (let k = 0; k < 3; k++) { const b = bola(0.024 + 0.006 * k, cols[(sd + k + (sz > 0 ? 2 : 0)) % 5], op, 0, ol * (0.35 + 0.2 * k), sz * 0.01, 1, 1, 1, 0.9); b.userData.nd = "hide"; }
      const lazo = malla(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 4), matLiso(cols[(sd + 1) % 5], 0.9), op, false); lazo.position.set(0.02, ol * 0.3, sz * 0.02); lazo.rotation.z = 0.5; }
  }
  if (D.copete) for (let i = 0; i < 9; i++) bola(0.045 + 0.02 * rr(), colH(cBase.map((q) => q * (0.96 + 0.08 * rr()))), cabRot, -hr * 0.2 + rr() * hr * 0.7, hr * (0.85 + 0.2 * rr()), (rr() - 0.5) * hr, 1, 0.85, 1, 1);
  if (tipo === "caballo") { const cc = colH(cOsc); for (let i = 0; i < 3; i++) { const m = bola(0.06, cc, cabRot, -hr * 0.1 + i * 0.03, hr * 0.9 - i * 0.04, (i - 1) * 0.03, 1.4, 0.5, 0.5, 0.8); m.rotation.z = -0.9; } } // tupé
  if (D.cuernos) for (const sz of [-1, 1]) { const g = tubo([[0, 0, 0, 0.035], [0.02, 0.05, sz * 0.06, 0.028], [0.08, 0.1, sz * 0.1, 0.018], [0.14, 0.12, sz * 0.1, 0.006]], 8, 8, (t) => mezcla([236, 226, 200], [60, 50, 44], ss(0.6, 1, t)));
    const m = malla(g, mat("animCuerno", () => std({ vertexColors: true, roughness: 0.45 })), cabRot); m.position.set(-hr * 0.25, hr * 0.8, sz * hr * 0.45); }
  if (D.astas && o.astas !== false) for (const sz of [-1, 1]) { const mA = mat("animAsta", () => std({ color: "#8a7458", roughness: 0.8 }));
    const g1 = tubo([[0, 0, 0, 0.025], [0.02, 0.15, sz * 0.05, 0.02], [0.08, 0.3, sz * 0.09, 0.014], [0.12, 0.4, sz * 0.1, 0.006]], 8, 7); const a1 = malla(g1, mA, cabRot); a1.position.set(-hr * 0.2, hr * 0.85, sz * hr * 0.35);
    const g2 = tubo([[0, 0, 0, 0.014], [0.08, 0.08, sz * 0.02, 0.01], [0.15, 0.12, sz * 0.03, 0.005]], 6, 6); const a2 = malla(g2, mA, a1); a2.position.set(0.03, 0.18, sz * 0.06); }
  // ---- patas: muslo (pivote en la cadera/hombro) y caña (pivote en la rodilla); casco, pezuña de dos dedos o pata de perro
  const patas = [], rP = Math.max(0.035, rw * 0.17) * (tipo === "caballo" || tipo === "vaca" ? 1.1 : 1);
  for (const [px, del] of [[L * 0.42, 1], [-L * 0.5, 0]]) for (const sz of [-1, 1]) {
    const lg = new THREE.Group(); lg.position.set(px, pata, sz * rw * 0.45); cu.add(lg);
    const h1 = pata * 0.5, h2l = pata * 0.5, atras = del ? 0 : -0.06;
    const gU = tubo([[0, rh * 0.5, 0, rP * (del ? 1.3 : 1.6)], [atras * 0.3, 0, 0, rP * (del ? 1.5 : 1.9)], [atras, -h1 * 0.6, 0, rP * 1.1], [atras * 0.5, -h1, 0, rP * 1.05], [0, -h1 * 1.08, 0, rP * 0.9]], 12, 12, (t, a, p) => pinta([px, pata + p[1], sz], a, "pata"));
    malla(gU, mC, lg);
    const rod = new THREE.Group(); rod.position.set(atras * 0.5, -h1, 0); lg.add(rod);
    const casco = D.pezuna === "casco" ? rP * 1.3 : rP * 0.9;
    const gL = tubo([[0, rP * 0.5, 0, rP * 1.1], [0, -h2l * 0.4, 0, rP * 0.82], [-atras * 0.5, -h2l * 0.85, 0, rP * 0.9], [-atras * 0.5, -(h2l - casco * 0.9), 0, rP * 1.05], [-atras * 0.5, -(h2l - casco * 0.5), 0, rP * 0.9]], 12, 12, (t, a, p) => pinta([px, pata * 0.5 + p[1], sz], a, "pata"));
    malla(gL, mC, rod);
    const pie = new THREE.Group(); pie.position.set(-atras * 0.5, -h2l, 0); rod.add(pie);
    if (D.pezuna === "casco") { const m = malla(new THREE.CylinderGeometry(rP * 1.05, rP * 1.3, casco, 14), matLiso(tipo === "vaca" ? "#3a302a" : "#2c2420", 0.5), pie); m.position.y = casco / 2; }
    else if (D.pezuna === "dos") for (const d of [-1, 1]) { const m = bola(rP * 0.75, "#2a221e", pie, rP * 0.5, rP * 0.45, d * rP * 0.45, 1.5, 0.7, 0.75, 0.5); m.castShadow = true; }
    else { const m = bola(rP * 1.25, colH(pinta([px, 0.02, sz], 3, "pata")), pie, rP * 0.6, rP * 0.7, 0, 1.6, 0.75, 1.1, 0.8);
      for (const d of [-1, 0, 1]) { const u = bola(rP * 0.28, "#2a201c", pie, rP * 2.2, rP * 0.35, d * rP * 0.55, 1, 0.6, 1, 0.5); u.userData.nd = "hide"; } }
    patas.push({ lg, rod, del, sz });
  }
  if (D.ubre) { const u = bola(0.16, "#e8b4a6", cu, -L * 0.3, yc - rh * 1.02, 0, 1.2, 0.7, 1, 0.5); for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) { const t = malla(new THREE.CylinderGeometry(0.018, 0.014, 0.07, 6), matLiso("#d99a8c", 0.5), u); t.position.set(a * 0.06 / 1.2, -0.13 / 0.7, b * 0.06); t.scale.set(1 / 1.2, 1 / 0.7, 1); } }
  // ---- cola
  const [tl, tr, tTipo, tAng] = D.cola, cola = new THREE.Group(); cola.position.set(-L * 0.68, yc + rh * 0.25, 0); cu.add(cola);
  const ta = (tAng * Math.PI) / 180, tdx = -Math.cos(ta), tdy = Math.sin(ta);
  if (tTipo === "crin") { const cc = colH(cOsc), mCr = mat("animCrinCola" + cc, () => { const t = PELO.largo(); return std({ color: cc, map: t.map, bumpMap: t.bump, bumpScale: 1.4, roughness: 0.8 }); });
    malla(tubo([[0, 0, 0, 0.06], [-0.12, -0.08, 0, 0.07], [-0.2, -0.22, 0, 0.06]], 6, 10), mCr, cola);
    for (let i = 0; i < 9; i++) { const sp = (i - 4) * 0.018, g = tubo([[-0.15, -0.1, sp, 0.035], [-0.24 - 0.04 * rr(), -0.35, sp * 1.5, 0.045], [-0.26 - 0.06 * rr(), -tl * 0.75, sp * 2.2, 0.035], [-0.22 - 0.08 * rr(), -tl, sp * 2.6, 0.008]], 10, 6); malla(g, mCr, cola); } }
  else if (tTipo === "vaca") { malla(tubo([[0, 0, 0, tr * 1.6], [tdx * tl * 0.1, tdy * tl * 0.1, 0, tr], [tdx * tl * 0.2 - 0.02, -tl * 0.55, 0, tr * 0.8], [tdx * tl * 0.2, -tl * 0.85, 0, tr * 0.7], [tdx * tl * 0.2, -tl * 0.88, 0, tr * 0.5]], 12, 8, (t, a, p) => pinta([p[0] - L * 0.7, p[1] + yc, 0.3], a, "cola")), mC, cola);
    const pom = bola(0.06, colH(cOsc.map((q) => q * 0.6)), cola, tdx * tl * 0.2, -tl * 0.95, 0, 0.8, 1.6, 0.8, 0.9); pom.material = mat("animPompon" + cOsc, () => { const t = PELO.largo(); return std({ color: colC(cOsc.map((q) => q * 0.6)), map: t.map, bumpMap: t.bump, bumpScale: 1.5 }); }); }
  else if (tTipo === "rulo") malla(tubo([[0, 0, 0, tr * 1.3], [-0.08, 0.1, 0, tr * 1.2], [-0.06, 0.24, 0, tr * 1.1], [0.04, 0.3, 0, tr * 0.9], [0.1, 0.24, 0, tr * 0.5]], 14, 10, (t, a, p) => mezcla(pinta([-L, yc, 0], a, "cola"), cPanza, ss(0.6, 1, t))), mC, cola);
  else { const pts = tTipo === "pompon" ? [[0, 0, 0, tr * 0.8], [tdx * tl * 0.35, tdy * tl * 0.35, 0, tr * 1.25], [tdx * tl * 0.75, tdy * tl * 0.75 - 0.04, 0, tr * 1.1], [tdx * tl, tdy * tl - 0.08, 0, tr * 0.4]] : [[0, 0, 0, tr], [tdx * tl * 0.6, tdy * tl * 0.6, 0, tr * 1.2], [tdx * tl, tdy * tl, 0, tr * 0.5]];
    malla(tubo(pts, 10, 10, (t, a, p) => pinta([p[0] - L * 0.7, p[1] + yc, 0], a, "cola")), D.pelo === "lana" ? mP : mC, cola); }
  // ---- movimiento (puro en función del cuadro)
  const base = { cu: cu.position.y };
  gr.userData.anim = (f, m = {}) => {
    const modo = m.modo ?? "quieto", sp = modo === "galopa" ? 0.42 : modo === "trota" ? 0.3 : modo === "camina" ? 0.16 : 0, ph = f * sp * (m.vel ?? 1) * (0.9 / (pata + 0.1)) + sd;
    const amp = modo === "galopa" ? 0.6 : modo === "trota" ? 0.45 : 0.32;
    patas.forEach((q, k) => { const off = modo === "galopa" ? [0, 0.6, 2.6, 3.2][k] : [0, Math.PI, Math.PI, 0][k] + (modo === "camina" ? (q.del ? 0 : Math.PI / 2) : 0);
      const s = sp ? Math.sin(ph + off) : 0, lev = sp ? Math.max(0, Math.cos(ph + off)) : 0;
      q.lg.rotation.z = amp * s * (q.del ? 1 : 0.85); q.rod.rotation.z = -lev * (q.del ? 0.9 : 0.6) * (amp / 0.32) * 0.7; });
    const bob = sp ? Math.abs(Math.sin(ph)) * (modo === "galopa" ? 0.06 : modo === "trota" ? 0.035 : 0.015) : 0;
    cu.position.y = base.cu + bob * (pata / 0.8); cu.rotation.z = modo === "galopa" ? 0.06 * Math.sin(ph * 1) : 0;
    const resp = 1 + 0.012 * Math.sin(f * 0.11 + sd); cu.children[0].scale.set(1, resp, resp);
    const baja = m.baja ?? (modo === "come" ? 1 : 0), giro = m.giro ?? (modo === "mira" ? 0.6 : 0.2 * Math.sin(f * 0.017 + sd * 2) * (sp ? 0.3 : 1));
    cuello.rotation.z = -baja * (ca + 0.55) + (sp ? 0.04 * Math.sin(ph * 2) : 0.02 * Math.sin(f * 0.05 + sd));
    cabeza.rotation.set(0, giro, -baja * 0.55 + (modo === "come" ? 0.08 * Math.sin(f * 0.5) : 0));
    const parp = ((f + sd * 37) % 97) < 4; ojos.forEach((q) => q.scale.set(1, parp ? 0.12 : 1, 1));
    orejas.forEach((q, i) => { const b = q.userData.base, tic = Math.max(0, Math.sin(f * 0.07 + sd * 3 + i * 1.3) - 0.85) * 4; q.rotation.set(b.x + tic * 0.25 * (i ? 1 : -1), b.y, b.z - tic * 0.2); });
    cola.rotation.set(0.25 * Math.sin(f * 0.09 + sd), 0, (sp ? 0.15 * Math.sin(ph * 2) : 0.05 * Math.sin(f * 0.05 + sd)));
  };
  gr.userData.anim(0);
  E.add(gr, o.padre ?? E.root); return gr;
}
function colorear(g, c) { const p = g.attributes.position, a = new Float32Array(p.count * 3), l = lin(c); for (let i = 0; i < p.count; i++) a.set(l, i * 3); g.setAttribute("color", new THREE.BufferAttribute(a, 3)); if (!g.attributes.uv) g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(p.count * 2), 2)); }

/** cóndor andino (macho): negro con collar blanco, parche blanco en las alas, cabeza pelada con cresta y plumas-dedos en las puntas.
 *  ~3 m de punta a punta. o: {yaw, s}. anim(f, {modo: "planea" | "aletea", inclina}) */
export function condor(x, y, z, o = {}) {
  const gr = new THREE.Group(); gr.position.set(x, y, z); gr.rotation.y = o.yaw ?? 0; gr.scale.setScalar(o.s ?? 1);
  const negro = [32, 30, 34], mN = mat("condorPluma", () => { const t = PELO.largo(); return std({ map: t.map, bumpMap: t.bump, bumpScale: 1.2, vertexColors: true, roughness: 0.55 }); });
  const cuerpo = tubo([[-0.6, 0.02, 0, 0.03], [-0.45, 0.02, 0, 0.12, 0.08, 0.1], [-0.15, 0.03, 0, 0.19, 0.16, 0.17], [0.12, 0.05, 0, 0.17, 0.15, 0.16], [0.28, 0.08, 0, 0.1], [0.34, 0.1, 0, 0.06]], 20, 16, () => negro);
  malla(cuerpo, mN, gr);
  // collar blanco de plumón
  const rq = R(77); for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2 + rq() * 0.2, b = bola(0.038, "#e9e6de", gr, 0.27 + rq() * 0.05, 0.09 + Math.cos(a) * 0.088, Math.sin(a) * 0.092, 1, 1, 1, 0.95); b.scale.set(0.8 + rq() * 0.4, 0.8 + rq() * 0.5, 0.8 + rq() * 0.4); }
  const mPiel = mat("condorPiel", () => std({ vertexColors: true, roughness: 0.6 }));
  const cab = tubo([[0.28, 0.1, 0, 0.045], [0.36, 0.13, 0, 0.05], [0.44, 0.15, 0, 0.055, 0.06, 0.05], [0.52, 0.15, 0, 0.04], [0.57, 0.14, 0, 0.025], [0.6, 0.12, 0, 0.018], [0.61, 0.09, 0, 0.006]], 16, 12,
    (t) => t > 0.78 ? mezcla([90, 80, 74], [236, 226, 206], ss(0.82, 0.95, t)) : [120, 86, 80]);
  malla(cab, mPiel, gr);
  const cresta = malla(tubo([[0.39, 0.19, 0, 0.012], [0.44, 0.215, 0, 0.022], [0.5, 0.2, 0, 0.02], [0.54, 0.17, 0, 0.008]], 8, 8, () => [92, 60, 60]), mPiel, gr);
  for (const sz of [-1, 1]) { const oj = bola(0.012, "#1a1210", gr, 0.47, 0.17, sz * 0.045, 1, 1, 1, 0.15); oj.userData.nd = "hide"; const br = malla(new THREE.SphereGeometry(0.004, 6, 4), mat("animBrillo", () => new THREE.MeshBasicMaterial({ color: "#ffffff" })), gr, false); br.position.set(0.478, 0.176, sz * 0.054); br.userData.nd = "hide"; }
  // alas: brazo (con parche blanco) + mano (con 6 plumas-dedo)
  const alas = [];
  for (const sz of [-1, 1]) {
    const hombro = new THREE.Group(); hombro.position.set(0.02, 0.07, sz * 0.13); gr.add(hombro);
    const gB = tuboZ(sz, [[0.0, 0.0, 0.02, 0.02, 0.02], [0.12, 0.0, 0.24, 0.028, 0.03], [0.4, -0.02, 0.27, 0.024, 0.026], [0.72, -0.04, 0.24, 0.02, 0.02], [0.76, -0.04, 0.2, 0.018, 0.018]], (t, top, atras) => top && t > 0.1 && t < 0.97 && atras > -0.1 ? [236, 234, 228] : negro);
    malla(gB, mN, hombro);
    const codo = new THREE.Group(); codo.position.set(0, 0, sz * 0.74); hombro.add(codo);
    malla(tuboZ(sz, [[0, -0.04, 0.2, 0.018, 0.018], [0.25, -0.03, 0.17, 0.016, 0.016], [0.48, -0.02, 0.12, 0.012, 0.012]], () => negro), mN, codo);
    for (let i = 0; i < 6; i++) { const f = new THREE.Group(); f.position.set(-0.04 - i * 0.045, 0, sz * (0.3 + i * 0.025)); f.rotation.y = sz * (-0.15 - i * 0.12); codo.add(f);
      const pl = malla(new THREE.SphereGeometry(1, 10, 6), mN, f); pl.geometry = pl.geometry.clone(); colorear(pl.geometry, negro); pl.scale.set(0.035, 0.008, 0.22 + 0.02 * (3 - Math.abs(i - 2.5))); pl.position.z = sz * 0.18; }
    alas.push({ hombro, codo, sz });
  }
  for (let i = 0; i < 5; i++) { const pl = malla(new THREE.SphereGeometry(1, 10, 6), mN, gr); pl.geometry = pl.geometry.clone(); colorear(pl.geometry, negro); pl.scale.set(0.2, 0.01, 0.05); pl.position.set(-0.68, 0.02, (i - 2) * 0.045); pl.rotation.y = (i - 2) * 0.18; }
  gr.userData.anim = (f, m = {}) => {
    const modo = m.modo ?? "planea", ph = f * 0.28;
    alas.forEach((q) => { const fl = modo === "aletea" ? 0.55 * Math.sin(ph) : 0.08 + 0.03 * Math.sin(f * 0.05); q.hombro.rotation.x = q.sz * -fl; q.codo.rotation.x = q.sz * -(modo === "aletea" ? 0.35 * Math.sin(ph - 0.8) : 0.06); });
    gr.rotation.x = (m.inclina ?? 0) + 0.04 * Math.sin(f * 0.03);
  };
  gr.userData.anim(0); E.add(gr, o.padre ?? E.root); return gr;
}
/** tubo plano que corre hacia ±z (alas). pts: [x, y, z, ancho(x), grosor] → arma sobre un tubo en x y lo rota */
function tuboZ(sz, pts, col) {
  const g = tubo(pts.map((p) => [p[0], p[1], 0, p[2], p[3], p[3]]), 12, 12, (t, a, p) => col(t, Math.cos(a) > 0.3, p[2] * sz));
  // en el tubo base x es el largo del ala y el ancho va en z: lo roto para que el largo vaya a ±z y la cuerda a x
  g.rotateY(-sz * Math.PI / 2); return g;
}
