// Animales 3D con detalle (pedido de martin 2026-12-13: subir el nivel de los animales, como en RicksClips).
// v2 (2026-12-14, "mejora el diseño de los animales" + "mejora el movimiento"): anatomía de verdad.
//  - tronco con cruz, pecho hondo, ijar recogido, anca redonda y bultos de hombro y muslo;
//  - patas con antebrazo/muslo ancho que nace del cuerpo, rodilla (adelante) y corvejón con punta (atrás),
//    caña fina, menudillo, cuartilla inclinada y casco con muralla en pendiente (caballo), pezuña partida con
//    espolones (vaca, oveja, huemul), pie de camélido (almohadilla + dos dedos con uña) o pata de perro (dedos y garras);
//  - cuello curvo que nace del pecho (con cresta en el caballo) y crin que cae a un lado en mechones;
//  - cabeza con cráneo, carrillos, caña nasal y hocico por especie, línea de la boca, ollares, ojos sobre la superficie
//    con párpado y pestañas; pelaje suave con sombras horneadas en uniones, panza y cara interna de las patas.
//  - movimiento con pisadas reales (referencias de animación de cuadrúpedos): paso lateral (trasera izq → delantera izq →
//    trasera der → delantera der), trote en diagonales, galope transverso; apoyo lineal (pie plantado) y vuelo con rodilla
//    y cuartilla que se doblan, el cuerpo baja en el doble apoyo, cabeceo del caballo, balanceo de cadera y cola que llega tarde.
//
// Uso:  import * as A from "/motor/web/animales.js";
//   const ll = A.animal("llama", x, z, { yaw, y, s, seed, color, adornos: true });
//   en frame(f): ll.position.x = x0 + ll.userData.vel("camina") * f; ll.userData.anim(f, { modo: "camina" });
//   modos: "quieto" (respira, orejas, cola, parpadeo), "camina", "trota", "galopa", "come" (cuello abajo), "mira" (gira la cabeza: giro)
//   o en anim: { baja: 0..1 (cuello abajo), giro: rad (cabeza), vel: multiplica la cadencia }
//   userData.vel(modo, vel) = metros por cuadro para que las patas no patinen (ya incluye la escala s).
//   especies: llama, alpaca, guanaco, huemul, caballo, vaca, oveja, perro.  Mira hacia +x (yaw gira).
//   const c = A.condor(x, y, z, { yaw, s }); c.userData.anim(f, { modo: "planea" | "aletea" })
import * as E from "/motor/web/engine.js";
import * as S from "/motor/web/suelos.js";
const { THREE } = E;
const { texDraw, std, mat, h2, R } = S.util;
const lin = (c) => c.map((q) => Math.pow(Math.max(0, q) / 255, 2.2));
const hx = (c) => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const mezcla = (a, b, t) => a.map((q, i) => q + (b[i] - q) * t);
const colC = (c) => new THREE.Color().setRGB(Math.min(255, c[0]) / 255, Math.min(255, c[1]) / 255, Math.min(255, c[2]) / 255, THREE.SRGBColorSpace);
const colH = (c) => "#" + colC(c).getHexString(THREE.SRGBColorSpace);
const ss = (a, b, x) => E.smooth((x - a) / (b - a));
const G = (x, m, w) => Math.exp(-(((x - m) / w) ** 2));
const vn = (x, y, s) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = h2(xi, yi, s), b = h2(xi + 1, yi, s), c = h2(xi, yi + 1, s), d = h2(xi + 1, yi + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const fbm = (x, y, s) => 0.5 * vn(x, y, s) + 0.3 * vn(x * 2.1, y * 2.1, s + 5) + 0.2 * vn(x * 4.3, y * 4.3, s + 9);
const fr = (x) => x - Math.floor(x);

// ------------------------------------------------------------------ pelajes (texturas casi blancas: el color va en los vértices)
// pelo que corre a lo largo del tubo (u), suave y de bajo contraste: se lee como pelaje y no como rayones
const PELO = {
  corto: () => texDraw("animPeloCorto-v2", 256, (g, Sz, rr, dup) => {
    g.fillStyle = "#f2f2f2"; g.fillRect(0, 0, Sz, Sz); g.lineCap = "round";
    for (let i = 0; i < 46; i++) { const x = rr() * Sz, y = rr() * Sz, r = 12 + rr() * 26, c = rr() < 0.5 ? "rgba(205,205,205,0.22)" : "rgba(255,255,255,0.3)";
      dup(x, y, r, (px, py) => { const gr = g.createRadialGradient(px, py, 0, px, py, r); gr.addColorStop(0, c); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(px - r, py - r, 2 * r, 2 * r); }); }
    for (let i = 0; i < 3400; i++) { const x = rr() * Sz, y = rr() * Sz, L = 5 + rr() * 9, a = (rr() - 0.5) * 0.22, c = rr() < 0.5 ? "rgba(175,175,175,0.26)" : "rgba(255,255,255,0.42)", w = 0.8 + rr() * 0.9, cv = (rr() - 0.5) * 2;
      dup(x, y, 16, (px, py) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + Math.cos(a) * L * 0.5, py + Math.sin(a) * L * 0.5 + cv, px + Math.cos(a) * L, py + Math.sin(a) * L); g.stroke(); }); }
  }),
  lana: () => texDraw("animPeloLana-v2", 256, (g, Sz, rr, dup) => {
    g.fillStyle = "#dcdcdc"; g.fillRect(0, 0, Sz, Sz);
    // mechones de fibra: gotas alargadas con brillo arriba y rizo fino
    for (let i = 0; i < 520; i++) { const x = rr() * Sz, y = rr() * Sz, r = 5 + rr() * 6, a = (rr() - 0.5) * 0.7, k = 0.9 + rr() * 0.1, ri = rr() * 6;
      dup(x, y, 16, (px, py) => { g.save(); g.translate(px, py); g.rotate(a); g.scale(1.6, 1);
        const gr = g.createRadialGradient(-r * 0.25, -r * 0.35, r * 0.1, 0, 0, r); gr.addColorStop(0, `rgba(${255 * k | 0},${255 * k | 0},${255 * k | 0},1)`); gr.addColorStop(0.6, "#e6e6e6"); gr.addColorStop(1, "rgba(150,150,150,0)");
        g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
        g.strokeStyle = "rgba(140,140,140,0.35)"; g.lineWidth = 0.8; g.beginPath(); g.arc(0, r * 0.1, r * 0.55, ri, ri + 2.8); g.stroke(); g.restore(); }); }
  }),
  largo: () => texDraw("animPeloLargo-v2", 256, (g, Sz, rr, dup) => {
    g.fillStyle = "#d8d8d8"; g.fillRect(0, 0, Sz, Sz); g.lineCap = "round";
    for (let i = 0; i < 1900; i++) { const x = rr() * Sz, y = rr() * Sz, L = 14 + rr() * 22, a = (rr() - 0.5) * 0.16, c = rr() < 0.42 ? "rgba(120,120,120,0.5)" : "rgba(255,255,255,0.65)", w = 0.9 + rr() * 1.3, cv = (rr() - 0.5) * 5;
      dup(x, y, 40, (px, py) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + Math.cos(a) * L * 0.5, py + Math.sin(a) * L * 0.5 + cv, px + Math.cos(a) * L, py + Math.sin(a) * L); g.stroke(); }); }
  }),
};
const matPelo = (tipo) => mat("animPelo2" + tipo, () => { const t = PELO[tipo](); return std({ map: t.map, bumpMap: t.bump, bumpScale: tipo === "lana" ? 1.0 : 0.45, vertexColors: true, roughness: tipo === "corto" ? 0.78 : 0.95 }); });
const matLiso = (c, rough = 0.6) => mat("animLiso" + c + rough, () => std({ color: c, roughness: rough }));
const matVC = (rough = 0.6) => mat("animVC" + rough, () => std({ vertexColors: true, roughness: rough }));

// ------------------------------------------------------------------ tubo suave
/** tubo por puntos de control [x, y, z, ancho, altoArriba, altoAbajo] (radios) con curva Catmull-Rom. El plano lateral es z.
 *  col(t, a, p) → color 0..255 del vértice (t 0..1 a lo largo; a: 0 = arriba (dorso), π = abajo; p = posición).
 *  ond: ondulado de lana; forma(t, a, c) → multiplica el radio (bultos de músculo, bordes de mechones). */
function tubo(pts, nL, nR, col, tile = 0.4, ond = null, forma = null, cuad = 1) {
  const P = pts.map((p) => [p[0], p[1], p[2], p[3], p[4] ?? p[3], p[5] ?? p[4] ?? p[3]]), n = P.length, cp = (i) => P[Math.max(0, Math.min(n - 1, i))];
  const at = (t) => { const f = Math.min(n - 1.0001, Math.max(0, t) * (n - 1)), i = Math.floor(f), u = f - i, p0 = cp(i - 1), p1 = cp(i), p2 = cp(i + 1), p3 = cp(i + 2);
    return p1.map((_, k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u * u + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * u * u * u)); };
  const pos = [], uv = [], cl = [], idx = []; let largo = 0, prev = null, per = 0;
  for (let i = 0; i <= nL; i++) { const c = at(i / nL); per += Math.PI * (c[3] + (c[4] + c[5]) / 2); }
  const kV = Math.max(1, Math.round(per / (nL + 1) / tile));
  for (let i = 0; i <= nL; i++) {
    const t = i / nL, c = at(t), a0 = at(Math.max(0, t - 0.01)), a1 = at(Math.min(1, t + 0.01));
    let tx = a1[0] - a0[0], ty = a1[1] - a0[1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
    const nx = -ty, ny = tx; if (prev) largo += Math.hypot(c[0] - prev[0], c[1] - prev[1], c[2] - prev[2]); prev = c;
    for (let j = 0; j <= nR; j++) { const a = (j / nR) * Math.PI * 2, jj = j === nR ? 0 : j, aa = (jj / nR) * Math.PI * 2, ca0 = Math.cos(a), sa0 = Math.sin(a);
      const ca = cuad === 1 ? ca0 : Math.sign(ca0) * Math.abs(ca0) ** cuad, sa = cuad === 1 ? sa0 : Math.sign(sa0) * Math.abs(sa0) ** cuad;
      let k = ond ? 1 + ond.amp * (2 * fbm(t * ond.fl + ond.s, (jj / nR) * ond.fa, ond.s) - 1) * ss(0, 0.12, t) * ss(1, 0.88, t) : 1;
      if (forma) k *= forma(t, aa, c); const rv = (ca0 > 0 ? c[4] : c[5]) * k;
      const p = [c[0] + nx * ca * rv, c[1] + ny * ca * rv, c[2] + sa * c[3] * k]; pos.push(...p); uv.push(largo / tile, (j / nR) * kV);
      cl.push(...lin(col ? col(t, aa, p) : [255, 255, 255])); }
  }
  for (let i = 0; i < nL; i++) for (let j = 0; j < nR; j++) { const a = i * (nR + 1) + j, b = a + 1, c = a + nR + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("color", new THREE.Float32BufferAttribute(cl, 3)); g.setIndex(idx); g.computeVertexNormals();
  const nn = g.attributes.normal; for (let i = 0; i <= nL; i++) { const a = i * (nR + 1), b = a + nR; const x = nn.getX(a) + nn.getX(b), y = nn.getY(a) + nn.getY(b), z = nn.getZ(a) + nn.getZ(b), l = Math.hypot(x, y, z) || 1; nn.setXYZ(a, x / l, y / l, z / l); nn.setXYZ(b, x / l, y / l, z / l); }
  g.userData.at = at; return g;
}
/** punto de la superficie de un tubo (sin ondulado): t a lo largo, a alrededor (0 dorso, π/2 lado +z), salto = separación */
function surf(at, t, a, salto = 0) {
  const c = at(t), a0 = at(Math.max(0, t - 0.01)), a1 = at(Math.min(1, t + 0.01)); let tx = a1[0] - a0[0], ty = a1[1] - a0[1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
  const ca = Math.cos(a), sa = Math.sin(a), rv = (ca > 0 ? c[4] : c[5]) + salto, rz = c[3] + salto;
  return [c[0] - ty * ca * rv, c[1] + tx * ca * rv, c[2] + sa * rz];
}
const tEnX = (at, x) => { let lo = 0, hi = 1; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (at(m)[0] < x) lo = m; else hi = m; } return (lo + hi) / 2; };
const malla = (g, m, padre, sombra = true) => { const me = new THREE.Mesh(g, m); me.castShadow = sombra; me.receiveShadow = true; padre.add(me); return me; };
const bola = (r, c, padre, x, y, z, sx = 1, sy = 1, sz = 1, rough = 0.6) => { const me = malla(new THREE.SphereGeometry(r, 14, 10), matLiso(c, rough), padre); me.position.set(x, y, z); me.scale.set(sx, sy, sz); return me; };
/** esfera deformada y coloreada por vértice (dedos, almohadillas, mechones) */
const bolaC = (r, c, padre, x, y, z, sx = 1, sy = 1, sz = 1, m = null) => { const g = new THREE.SphereGeometry(r, 14, 10); colorear(g, c); const me = malla(g, m ?? matVC(0.7), padre); me.position.set(x, y, z); me.scale.set(sx, sy, sz); return me; };
/** casco: muralla en pendiente (punta adelante, talón más alto y recto), suela apenas más clara */
function cascoGeo(r, h, cAlto = [44, 38, 34], cBajo = [70, 62, 56]) {
  const g = new THREE.CylinderGeometry(r * 0.8, r, h, 20, 4); const p = g.attributes.position, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), yn = (y + h / 2) / h, fr = Math.max(0, x / r);
    const nx = x * (1 + 0.15 * fr * (1 - yn)) - h * yn * (0.18 + 0.5 * fr);
    p.setXYZ(i, nx, y + h / 2, z); col.set(lin(mezcla(cBajo, cAlto, ss(0, 0.35, yn))), i * 3); }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}

// ------------------------------------------------------------------ especies
// pata: alto hasta el codo aprox.; L: largo del tronco; rw/rh: radios; panza; talle: ijar recogido (0..1); cruz: alto de la cruz;
// prop: [rodilla, corvejón, menudillo] como fracción de pata; grosor de las cañas;
// cuello [largo, ángulo°, rBase, rPunta, curva, cresta, plano]; cabeza [largo, radio, hocico, ángulo°, carrillo, morro, frente];
// oreja [largo, ancho, tipo, ángulo°]; cola [largo, radio, tipo, ángulo°]; ojo: ángulo alrededor de la cabeza (más alto = más de lado)
const ESP = {
  llama: { pata: 0.84, L: 0.92, rw: 0.28, rh: 0.31, panza: 1.03, talle: 0.3, cruz: 0.02, prop: [0.47, 0.5, 0.1], grosor: 0.95,
    cuello: [0.82, 80, 0.135, 0.1, 0.05, 0, 0.9], cabeza: [0.33, 0.115, 0.64, -6, 0.1, 1.02, 0.05], oreja: [0.24, 0.062, "banana", 8], cola: [0.24, 0.07, "pompon", 35], ojo: 0.4,
    pelo: "lana", pezuna: "camello", lanaAmp: 0.04, labio: true, pestanas: true,
    colores: [["#f2eadb", "#f2eadb", "#e6dccb"], ["#8a5a3a", "#9a6a48", "#6a4228"], ["#3c2a20", "#4a3628", "#2e2018"], ["#efe6d6", "#7a4c30", "#efe6d6"]] },
  alpaca: { pata: 0.64, L: 0.74, rw: 0.3, rh: 0.33, panza: 1.04, talle: 0.1, cruz: 0, prop: [0.47, 0.5, 0.1], grosor: 1.0,
    cuello: [0.6, 82, 0.17, 0.14, 0.03, 0, 1.0], cabeza: [0.24, 0.115, 0.58, -4, 0.08, 1.0, 0.1], oreja: [0.13, 0.05, "punta", 5], cola: [0.16, 0.07, "pompon", 30], ojo: 0.36,
    pelo: "lana", pezuna: "camello", lanaAmp: 0.06, copete: true, labio: true, pestanas: true,
    colores: [["#f3ede2", "#f3ede2", "#ebe3d4"], ["#c99a6a", "#d4a878", "#a87e52"], ["#6b4a36", "#7a5640", "#5a3c2c"], ["#d9d4cc", "#9a948c", "#d9d4cc"]] },
  guanaco: { pata: 0.88, L: 0.95, rw: 0.26, rh: 0.29, panza: 1.0, talle: 0.45, cruz: 0.03, prop: [0.47, 0.5, 0.1], grosor: 0.9,
    cuello: [0.76, 74, 0.125, 0.095, 0.06, 0, 0.88], cabeza: [0.33, 0.1, 0.62, -10, 0.1, 1.0, 0.05], oreja: [0.17, 0.05, "punta", 15], cola: [0.24, 0.06, "pompon", 25], ojo: 0.4,
    pelo: "corto", pezuna: "camello", marca: "guanaco", labio: true, pestanas: true, colores: [["#b9774a", "#f1e9dc", "#5d5450"]] },
  huemul: { pata: 0.74, L: 0.84, rw: 0.23, rh: 0.27, panza: 1.0, talle: 0.5, cruz: 0.05, prop: [0.44, 0.5, 0.11], grosor: 0.8,
    cuello: [0.5, 55, 0.12, 0.085, 0.04, 0.05, 0.85], cabeza: [0.32, 0.1, 0.52, -28, 0.12, 0.95, 0.1], oreja: [0.19, 0.075, "punta", 25], cola: [0.12, 0.05, "corta", 30], ojo: 0.42,
    pelo: "corto", pezuna: "dos", marca: "pecho", astas: true, pestanas: true, colores: [["#7a6a52", "#d8ccb2", "#3a3028"]] },
  caballo: { pata: 0.98, L: 1.15, rw: 0.31, rh: 0.37, panza: 1.06, talle: 0.4, cruz: 0.1, prop: [0.4, 0.5, 0.13], grosor: 1.1,
    cuello: [0.74, 54, 0.21, 0.12, -0.04, 0.35, 0.78], cabeza: [0.56, 0.13, 0.7, -40, 0.38, 1.12, 0], oreja: [0.14, 0.05, "punta", 15], cola: [0.75, 0.07, "crin", -55], ojo: 0.44,
    pelo: "corto", pezuna: "casco", crin: true, colores: [["#7a4426", "#7a4426", "#231a16"], ["#a65a2a", "#a65a2a", "#7a3e1c"], ["#e8e2d6", "#e8e2d6", "#bdb6aa"], ["#2a2422", "#2a2422", "#161210"], ["#c9a46a", "#c9a46a", "#f0e8d8"]] },
  vaca: { pata: 0.64, L: 1.25, rw: 0.38, rh: 0.42, panza: 1.1, talle: 0.12, cruz: 0.04, prop: [0.38, 0.45, 0.13], grosor: 1.15,
    cuello: [0.38, 24, 0.27, 0.19, 0.0, 0.1, 0.8], cabeza: [0.46, 0.16, 0.82, -38, 0.2, 1.3, 0.05], oreja: [0.17, 0.075, "horiz", 0], cola: [0.8, 0.035, "vaca", -80], ojo: 0.46,
    pelo: "corto", pezuna: "partido", cuernos: true, ubre: true, marca: "overa", pestanas: true, colores: [["#fbf9f4", "#1c1a1a", "#fbf9f4"], ["#8a4a2a", "#fbf9f4", "#8a4a2a"], ["#5a3a28", "#5a3a28", "#3a2418"]] },
  oveja: { pata: 0.46, L: 0.78, rw: 0.33, rh: 0.33, panza: 1.0, talle: 0, cruz: 0, prop: [0.36, 0.4, 0.12], grosor: 0.8,
    cuello: [0.26, 38, 0.14, 0.11, 0, 0, 0.95], cabeza: [0.26, 0.1, 0.62, -38, 0.1, 1.0, 0.08], oreja: [0.13, 0.05, "horiz", -15], cola: [0.14, 0.06, "corta", -40], ojo: 0.38,
    pelo: "lana", pezuna: "dos", lanuda: true, colores: [["#f1ece0", "#f1ece0", "#2a2420"], ["#ece5d6", "#ece5d6", "#e6dccb"], ["#3a3230", "#3a3230", "#2a2420"]] },
  perro: { pata: 0.38, L: 0.6, rw: 0.17, rh: 0.2, panza: 0.92, talle: 0.6, cruz: 0.02, prop: [0.3, 0.34, 0.07], grosor: 1.0,
    cuello: [0.24, 52, 0.11, 0.09, 0.02, 0.1, 0.9], cabeza: [0.3, 0.105, 0.48, -10, 0.16, 0.95, 0.16], oreja: [0.1, 0.06, "punta", 10], cola: [0.32, 0.04, "rulo", 60], ojo: 0.3,
    pelo: "corto", pezuna: "pata", marca: "pecho", colores: [["#b5763a", "#f0e2c8", "#2a1e18"], ["#2a2624", "#d8cfc0", "#161210"], ["#d9b27a", "#f4ead6", "#3a2a20"], ["#6a4a34", "#c9b090", "#2a1e18"]] },
};
// pasos (referencia: animación de cuadrúpedos): fase de pisada de cada pata [DI, DD, TI, TD], fracción de apoyo, amplitud
const PASOS = {
  camina: { sp: 0.16, off: [0.25, 0.75, 0, 0.5], duty: 0.66, A: 0.27, rod: 1.0, bob: 1 },
  trota: { sp: 0.3, off: [0, 0.5, 0.5, 0], duty: 0.46, A: 0.4, rod: 1.5, bob: 1.6 },
  galopa: { sp: 0.42, off: [0.45, 0.56, 0, 0.11], duty: 0.32, A: 0.55, rod: 1.8, bob: 2.4 },
};

/** animal cuadrúpedo con detalle. tipo: llama | alpaca | guanaco | huemul | caballo | vaca | oveja | perro.
 *  o: {yaw, y, s (escala), seed, color (índice de pelaje), adornos (pompones de lana en las orejas de la llama), astas (huemul macho), padre} */
export function animal(tipo, x, z, o = {}) {
  const D = ESP[tipo] ?? ESP.llama, sd = o.seed ?? 1, rr = R(sd + 900), iCol = (o.color ?? sd) % D.colores.length, C = D.colores[iCol].map(hx);
  const [cBase, cPanza, cOsc] = C, mP = matPelo(D.pelo), mC = matPelo(D.pelo === "lana" ? "corto" : D.pelo), lana = D.pelo === "lana";
  const gr = new THREE.Group(); gr.position.set(x, o.y ?? 0, z); gr.rotation.y = o.yaw ?? 0; gr.scale.setScalar(o.s ?? 1);
  const cu = new THREE.Group(); gr.add(cu);
  const { pata, L, rw, rh } = D, yc = pata + rh * 0.3, yBel = pata - 0.7 * rh, var1 = (p) => 0.93 + 0.14 * fbm(p[0] * 3 + p[2] * 2, p[1] * 3, sd);
  // color de cada punto según la especie: lomo, panza, patas, cara y manchas
  const pinta = (p, a, parte) => {
    let c = cBase;
    if (D.marca === "guanaco") { const lado = Math.cos(a); c = mezcla(cPanza, cBase, ss(-0.35, 0.05, lado + 0.15 * (fbm(p[0] * 4, p[1] * 4, sd) - 0.5))); if (parte === "pata") c = mezcla(cPanza, cBase, ss(0.25, 0.6, p[1] / pata) * 0.85); }
    else if (D.marca === "overa") { const m = fbm(p[0] * 2.2 + p[2] * 1.7 + sd, p[1] * 2.2 + p[2] * 0.9, sd + 3); c = mezcla(cBase, cPanza, ss(0.49, 0.535, m)); if (parte === "pata" && p[1] < pata * 0.45) c = cBase; }
    else if (D.marca === "pecho") { if (Math.cos(a) < -0.3 && (parte === "cuerpo" || parte === "cuello")) c = mezcla(cBase, cPanza, ss(-0.3, -0.75, Math.cos(a))); if (parte === "pata" && tipo === "huemul") c = mezcla(cBase, cPanza, 0.25 * ss(0.3, 0.1, p[1] / pata)); }
    else if (parte === "cuerpo" || parte === "cuello") c = mezcla(cBase, cPanza, ss(-0.2, -0.9, Math.cos(a)) * 0.6);
    if (parte === "pata" && tipo === "caballo" && p[1] < pata * 0.42 && iCol === 0) c = mezcla(cOsc, cBase, ss(pata * 0.36, pata * 0.44, p[1]));
    if ((parte === "cuerpo" || parte === "cuello") && !lana) c = mezcla(c, c.map((q) => q * 0.82), ss(0.75, 1, Math.cos(a)) * 0.6); // raya del lomo más oscura
    return c.map((q) => q * var1(p));
  };
  // sombra horneada (no hay oclusión ambiental en el motor): panza, uniones, cara interna de las patas
  const oscurece = (c, k) => c.map((q) => q * k);

  // ---- tronco: anca → lomo → cruz → pecho, con bultos de hombro y muslo
  const ta = D.talle ?? 0.2, pz = D.panza, cr = D.cruz ?? 0.04;
  const ptsT = [[-L * 0.74, yc + rh * 0.2, 0, rw * 0.1, rh * 0.1, rh * 0.1], [-L * 0.66, yc + rh * 0.16, 0, rw * 0.62, rh * 0.72, rh * 0.8], [-L * 0.47, yc + rh * 0.12, 0, rw * 0.95, rh * 0.92, rh * 0.95],
    [-L * 0.2, yc + rh * 0.03, 0, rw * 0.95, rh * 0.88, rh * (0.96 - 0.22 * ta) * pz], [L * 0.08, yc, 0, rw, rh * 0.9, rh * 1.03 * pz], [L * 0.36, yc + rh * 0.06, 0, rw * 0.92, rh * (0.95 + cr), rh * 1.06],
    [L * 0.58, yc + rh * 0.08, 0, rw * 0.7, rh * 0.86, rh * 0.95], [L * 0.7, yc + rh * 0.08, 0, rw * 0.12, rh * 0.15, rh * 0.15]];
  const bultos = (t, a, c) => { const u = c[0] / L, am = a > Math.PI ? 2 * Math.PI - a : a;
    return 1 + 0.11 * G(u, 0.34, 0.12) * G(am, 0.66 * Math.PI, 0.34) + 0.11 * G(u, -0.46, 0.15) * G(am, 0.5 * Math.PI, 0.4); };
  const gT = tubo(ptsT, D.marca === "overa" ? 110 : lana ? 60 : 44, D.marca === "overa" ? 72 : lana ? 44 : 32,
    (t, a, p) => oscurece(pinta(p, a, "cuerpo"), 1 - 0.12 * ss(0.3, 0.95, -Math.cos(a))), 0.4, lana ? { amp: D.lanaAmp ?? 0.045, fl: 9, fa: 7, s: sd } : null, bultos, 0.82);
  malla(gT, mP, cu);
  // ---- oveja lanuda: muchas motas chicas (no "cabritas") que cubren lomo y costados
  if (D.lanuda) { const at = gT.userData.at, L2 = [];
    for (let i = 0; i < 460; i++) { const t = 0.04 + 0.92 * rr(), a = (rr() - 0.5) * 4.6, c = at(t), rv = Math.cos(a) > 0 ? c[4] : c[5];
      const r0 = 0.055 + 0.04 * rr(), px = c[0], py = c[1] + Math.cos(a) * rv * 0.9, pzz = Math.sin(a) * c[3] * 0.9;
      const k = (0.9 + 0.14 * rr()) * (1 - 0.18 * ss(0.2, 0.95, -Math.cos(a))); L2.push({ x: px, y: py, z: pzz, s: r0, c: colH(pinta([px, py, pzz], a, "cuerpo").map((q) => Math.min(255, q * k))) }); }
    const geo = new THREE.IcosahedronGeometry(1, 3), im = new THREE.InstancedMesh(geo, mat("animMota2", () => { const t = PELO.lana(); return std({ map: t.map, bumpMap: t.bump, bumpScale: 1.6, roughness: 1 }); }), L2.length);
    const O = new THREE.Object3D(); L2.forEach((q, i) => { O.position.set(q.x, q.y, q.z); O.rotation.set(rr() * 3, rr() * 3, 0); O.scale.set(q.s * 1.25, q.s * 0.95, q.s * 1.15); O.updateMatrix(); im.setMatrixAt(i, O.matrix); im.setColorAt(i, new THREE.Color(q.c)); });
    im.castShadow = true; im.receiveShadow = true; cu.add(im); }

  // ---- cuello curvo (pivote en la base) que nace del pecho; cabeza en la punta
  const [cl, cAng, cr0, cr1, curva = 0, cresta = 0, plano = 0.9] = D.cuello, ca = (cAng * Math.PI) / 180, cuello = new THREE.Group(); cuello.position.set(L * 0.5, yc + rh * 0.42, 0); cu.add(cuello);
  const dx = Math.cos(ca), dy = Math.sin(ca), nxD = -dy, nyD = dx; // n: lado dorsal (crin)
  const pN = (s, w, top, bot) => { const off = curva * Math.sin(Math.PI * E.clamp01(s)) * cl; return [dx * cl * s + nxD * off, dy * cl * s + nyD * off, 0, w * plano, top, bot]; };
  const rm = (cr0 + cr1) / 2;
  const gN = tubo([pN(-0.4, Math.min(cr0 * 1.4, rw * 0.68 / plano), cr0 * 1.3, cr0 * 1.6), pN(0, Math.min(cr0 * 1.08, rw * 0.62 / plano), cr0 * 1.12 * (1 + cresta * 0.25), cr0 * 1.3), pN(0.45, rm, rm * (1 + cresta), rm * 0.98), pN(0.82, cr1, cr1 * (1 + cresta * 0.55), cr1 * 1.02), pN(1.04, cr1 * 0.82, cr1 * 0.85, cr1 * 0.9)],
    lana ? 30 : 22, lana ? 26 : 20, (t, a, p) => oscurece(pinta([p[0] + L * 0.5, p[1] + yc, p[2]], a, "cuello"), 1 - 0.14 * ss(0.4, 0, t) * ss(0, -0.8, Math.cos(a)) - 0.1 * ss(0.85, 1, t) * ss(0, -0.8, Math.cos(a))),
    0.4, lana && tipo !== "oveja" ? { amp: (D.lanaAmp ?? 0.045) * 1.2, fl: 6, fa: 6, s: sd + 4 } : null);
  malla(gN, lana && tipo !== "oveja" ? mP : mC, cuello);
  const atN = gN.userData.at;
  if (D.lanuda) for (let i = 0; i < 40; i++) { const t = 0.05 + 0.55 * rr(), a = (rr() - 0.5) * 4, p = surf(atN, t, a, -0.01);
    bolaC(0.035 + 0.02 * rr(), cBase.map((q) => q * (0.92 + 0.12 * rr())), cuello, p[0], p[1], p[2], 1.2, 1, 1.1, mat("animMotaC", () => { const tt = PELO.lana(); return std({ map: tt.map, bumpMap: tt.bump, bumpScale: 1.6, vertexColors: true, roughness: 1 }); })); }
  // crin del caballo: manto de mechones que cae a un lado (+z), con borde de puntas desparejas
  if (D.crin) { const cc = cOsc, nS = 44, nA = 9, pos = [], uv = [], col = [], idx = [];
    for (let i = 0; i <= nS; i++) { const t = 0.12 + 0.82 * (i / nS), lock = Math.abs(Math.sin(i * 0.9 + sd)), aMax = Math.PI * (0.3 + 0.1 * lock + 0.06 * fbm(i * 0.4, 1, sd)) * (1 - 0.25 * ss(0.85, 0.96, t));
      for (let j = 0; j <= nA; j++) { const v = j / nA, a = -0.12 + (aMax + 0.12) * v, p = surf(atN, t, a, 0.012 + 0.03 * (1 - v) * (1 - v));
        pos.push(...p); uv.push(v * 1.6, t * 6); col.push(...lin(cc.map((q) => q * (0.85 + 0.25 * v) * (0.9 + 0.2 * h2(i, 3, sd))))); } }
    for (let i = 0; i < nS; i++) for (let j = 0; j < nA; j++) { const a = i * (nA + 1) + j, b = a + 1, c = a + nA + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    malla(g, mat("animCrin2", () => { const t = PELO.largo(); return std({ map: t.map, bumpMap: t.bump, bumpScale: 1.2, vertexColors: true, roughness: 0.7, side: THREE.DoubleSide }); }), cuello);
    // borde del otro lado: una fila corta para que se vea desde -z
    for (let i = 0; i < 10; i++) { const t = 0.15 + i * 0.08, p = surf(atN, t, -0.2, 0.01); const m = bolaC(0.035, cc.map((q) => q * 0.9), cuello, p[0], p[1], p[2], 1.6, 0.7, 0.6, mat("animCrinB", () => { const tt = PELO.largo(); return std({ map: tt.map, bumpMap: tt.bump, bumpScale: 1.2, vertexColors: true, roughness: 0.7 }); })); m.rotation.z = ca + 1.2; } }

  const cabeza = new THREE.Group(); cabeza.position.set(dx * cl, dy * cl, 0); cuello.add(cabeza);
  const [hl, hr, hoc, hAng, mej = 0.1, morro = 1, frente = 0] = D.cabeza, ha = (hAng * Math.PI) / 180, cabRot = new THREE.Group(); cabRot.rotation.z = ha; cabeza.add(cabRot);
  const cara = tipo === "oveja" || D.marca === "guanaco" ? cOsc : cBase;
  const gH = tubo([[-hr * 0.88, hr * 0.12, 0, hr * 0.25], [-hr * 0.56, hr * 0.14, 0, hr * 0.8, hr * 0.85, hr * 0.86], [-hr * 0.12, hr * 0.1, 0, hr * 0.95, hr * (0.95 + frente * 0.5), hr * (0.95 + mej)],
    [hl * 0.25, hr * 0.02, 0, hr * 0.88, hr * (0.82 + frente), hr * (0.9 + mej * 0.7)], [hl * 0.52, -hr * 0.08, 0, hr * hoc * 0.98, hr * hoc * 0.86, hr * hoc * 1.0],
    [hl * 0.8, -hr * 0.13, 0, hr * hoc * morro, hr * hoc * 0.86, hr * hoc * 0.98], [hl * 0.97, -hr * 0.15, 0, hr * hoc * morro * 0.92, hr * hoc * 0.74, hr * hoc * 0.86],
    [hl * 1.04, -hr * 0.16, 0, hr * hoc * 0.55, hr * hoc * 0.45, hr * hoc * 0.5], [hl * 1.065, -hr * 0.16, 0, hr * 0.05]],
    34, 24, (t, a, p) => { let c = tipo === "oveja" || D.marca === "guanaco" ? mezcla(cara, cBase, ss(0.22, 0.0, t) * 0.7) : pinta([p[0] + 9, p[1] + 9, p[2]], a, "cara");
      if (tipo === "vaca" && t > 0.76) c = mezcla(c, [222, 160, 150], ss(0.76, 0.84, t)); if (tipo === "vaca" && Math.cos(a) > 0.5 && t > 0.2 && t < 0.8 && iCol !== 2) c = mezcla(c, [250, 248, 242], 0.85); // testuz blanca
      if (tipo === "caballo" && t > 0.22 && Math.cos(a) > 0.6 && Math.abs(p[2]) < hr * 0.28) c = [240, 236, 228]; // lucero
      const hoK = { caballo: 0.55, huemul: 0.45, llama: 0.78, alpaca: 0.8, guanaco: 0.7, perro: 0.85 }[tipo]; if (hoK) c = mezcla(c, c.map((q) => q * hoK), ss(0.84, 0.95, t)); // hocico
      const k = 1 - 0.16 * ss(0.5, 0.1, t) * ss(-0.2, -0.85, Math.cos(a)); // sombra bajo la quijada
      return c.map((q) => q * k * (0.95 + 0.1 * vn(p[0] * 30, p[1] * 30, sd))); });
  malla(gH, mC, cabRot);
  const atH = gH.userData.at;
  // ojos sobre la superficie de la cabeza, mirando hacia afuera: blanco, iris, pupila, brillo, párpado y pestañas
  const ojos = [], mOjo = mat("animOjo2", () => std({ color: "#1a120e", roughness: 0.1 })), mIris = mat("animIris2", () => std({ color: "#3a2416", roughness: 0.2 })), mBr = mat("animBrillo", () => new THREE.MeshBasicMaterial({ color: "#ffffff", fog: false }));
  const tOjo = tEnX(atH, hl * 0.12), aOjo = Math.PI * (D.ojo ?? 0.4), er = hr * (tipo === "caballo" || tipo === "vaca" ? 0.25 : 0.29);
  for (const sz of [-1, 1]) { const pc = atH(tOjo), ps = surf(atH, tOjo, sz > 0 ? aOjo : 2 * Math.PI - aOjo, -er * 0.45); let d = [ps[0] - pc[0], ps[1] - pc[1], ps[2] - pc[2]]; const dl = Math.hypot(...d); d = d.map((q) => q / dl);
    const og = new THREE.Group(); og.position.set(...ps); og.rotation.order = "YXZ"; og.rotation.set(-Math.asin(E.clamp(d[1], -1, 1)) * 0.6, Math.atan2(d[0], d[2]), 0); cabRot.add(og);
    const bl = malla(new THREE.SphereGeometry(er, 16, 12), matLiso("#f4f0e8", 0.3), og, false); bl.scale.set(1.15, 1, 0.55);
    const iris = malla(new THREE.SphereGeometry(er * 0.8, 16, 12), mIris, og, false); iris.scale.set(1.0, 1.0, 0.5); iris.position.set(er * 0.1 * sz, 0, er * 0.2);
    const pup = malla(new THREE.SphereGeometry(er * 0.5, 14, 10), mOjo, og, false); pup.scale.set(1, 1, 0.45); pup.position.set(er * 0.12 * sz, 0, er * 0.38);
    const br = malla(new THREE.SphereGeometry(er * 0.2, 8, 6), mBr, og, false); br.position.set(er * 0.3 * sz, er * 0.3, er * 0.6); br.userData.nd = "hide";
    const pg = new THREE.SphereGeometry(er * 1.14, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.3); colorear(pg, cara.map((q) => q * 0.92));
    const par = malla(pg, mC, og); par.position.set(0, er * 0.42, -er * 0.12); par.scale.set(1.12, 0.55, 0.66);
    if (D.pestanas) for (let k = 0; k < 4; k++) { const ps2 = malla(new THREE.CylinderGeometry(er * 0.03, er * 0.05, er * 0.42, 4), matLiso("#1c1410", 0.8), og, false); const u = (k - 1.5) / 1.5;
      ps2.position.set(u * er * 0.85 * sz, er * 0.62, er * 0.32); ps2.rotation.set(0.6, 0, -u * 0.55 * sz - 0.25 * sz); ps2.userData.nd = "hide"; }
    ojos.push(og); }
  // ollares, línea de la boca (y labio partido de los camélidos)
  const tN = 0.955, mNar = matLiso(tipo === "vaca" ? "#6a3c38" : "#1c1412", 0.4);
  for (const sz of [-1, 1]) { const p = surf(atH, tN, sz > 0 ? Math.PI * 0.32 : Math.PI * 1.68, -hr * hoc * 0.06); const na = malla(new THREE.SphereGeometry(hr * hoc * 0.2, 12, 8), mNar, cabRot, false);
    na.position.set(...p); na.scale.set(0.55, tipo === "caballo" ? 1.15 : 0.8, 0.75); na.rotation.set(0, 0, tipo === "caballo" ? -0.5 : -0.2); na.userData.nd = "hide"; }
  const mLab = matLiso("#24180f", 0.6);
  if (tipo === "perro" || tipo === "huemul") { const nz = malla(new THREE.SphereGeometry(hr * hoc * 0.56, 16, 12), matLiso("#141010", 0.18), cabRot); nz.position.set(hl * 1.035, -hr * 0.1, 0); nz.scale.set(0.75, 0.72, 1.05); }
  for (const sz of [-1, 1]) { const pts = []; for (let i = 0; i <= 8; i++) { const t = 0.72 + 0.21 * (i / 8), a = Math.PI * (0.66 - 0.06 * (i / 8)); pts.push(new THREE.Vector3(...surf(atH, t, sz > 0 ? a : 2 * Math.PI - a, -0.002))); }
    const m = malla(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, hr * 0.022, 5), mLab, cabRot, false); m.userData.nd = "hide"; }
  if (D.labio) { const pts = [[0.95, 0], [0.985, 0], [1, 0], [0.985, Math.PI]].map(([t, a]) => new THREE.Vector3(...surf(atH, t, a, -0.002))); const m = malla(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 6, hr * 0.02, 5), mLab, cabRot, false); m.userData.nd = "hide"; }
  // orejas (con interior más oscuro o rosado)
  const [ol, ow, oTipo, oAng] = D.oreja, orejas = [];
  for (const sz of [-1, 1]) { const op = new THREE.Group(); op.position.set(-hr * 0.18, hr * 0.74, sz * hr * 0.5); cabRot.add(op);
    const g = new THREE.SphereGeometry(1, 12, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let px = p.getX(i) * ow, py = (p.getY(i) + 1) * ol / 2, pz = p.getZ(i) * ow * 0.35; const v = py / ol; px *= 1 - 0.55 * v * v; if (oTipo === "banana") px += ow * (0.6 * v * v - 0.3 * v * v * v); pz -= ow * 0.25 * (1 - Math.abs(p.getX(i))) * (p.getZ(i) > 0 ? 1 : 0) * 0.8; p.setXYZ(i, px, py, pz); }
    g.computeVertexNormals(); colorear(g, cara); const me = malla(g, mC, op);
    const gi = g.clone(); gi.scale(0.62, 0.84, 0.45); colorear(gi, tipo === "vaca" || tipo === "oveja" || tipo === "perro" ? [196, 130, 120] : cOsc.map((q) => q * 0.55)); const inn = malla(gi, mC, op, false); inn.position.set(0, ol * 0.06, sz * ow * 0.16);
    const base = oTipo === "horiz" ? [sz * 1.35, 0, 0.2] : oTipo === "banana" ? [sz * 0.18, 0, -0.1] : [sz * 0.35, 0, -0.15];
    op.rotation.set(base[0], base[1], base[2] + (oAng * Math.PI) / 180 - ha);
    op.userData.base = op.rotation.clone(); orejas.push(op);
    if (o.adornos && tipo === "llama") { const cols = ["#e2453c", "#f4c430", "#3d8fd6", "#e85fa0", "#3fae5a"]; for (let k = 0; k < 3; k++) { const b = bola(0.026 + 0.006 * k, cols[(sd + k + (sz > 0 ? 2 : 0)) % 5], op, 0, ol * (0.3 + 0.2 * k), sz * 0.012, 1, 1, 1, 0.95); b.material = mat("animPompon" + cols[(sd + k + (sz > 0 ? 2 : 0)) % 5], () => { const t = PELO.lana(); return std({ color: cols[(sd + k + (sz > 0 ? 2 : 0)) % 5], map: t.map, bumpMap: t.bump, bumpScale: 1.5, roughness: 1 }); }); }
      const lazo = malla(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 4), matLiso(cols[(sd + 1) % 5], 0.9), op, false); lazo.position.set(0.02, ol * 0.28, sz * 0.02); lazo.rotation.z = 0.5; }
  }
  // copete de la alpaca: domo de rizos chicos sobre la frente
  if (D.copete) { const mm = mat("animMotaC", () => { const tt = PELO.lana(); return std({ map: tt.map, bumpMap: tt.bump, bumpScale: 1.6, vertexColors: true, roughness: 1 }); });
    for (let i = 0; i < 44; i++) { const t = 0.1 + 0.3 * rr(), a = (rr() - 0.5) * 2.0, p = surf(atH, t, a, -0.002); bolaC(0.018 + 0.01 * rr(), cBase.map((q) => q * (0.94 + 0.1 * rr())), cabRot, p[0], p[1], p[2], 1, 0.9, 1, mm); } }
  if (D.lanuda) { const mm = mat("animMotaC", () => { const tt = PELO.lana(); return std({ map: tt.map, bumpMap: tt.bump, bumpScale: 1.6, vertexColors: true, roughness: 1 }); });
    for (let i = 0; i < 18; i++) { const t = 0.05 + 0.2 * rr(), a = (rr() - 0.5) * 2.2, p = surf(atH, t, a, -0.006); bolaC(0.03 + 0.012 * rr(), cBase.map((q) => q * (0.94 + 0.1 * rr())), cabRot, p[0], p[1], p[2], 1.1, 0.9, 1, mm); } }
  if (tipo === "caballo") { const mm = mat("animCrinB", () => { const tt = PELO.largo(); return std({ map: tt.map, bumpMap: tt.bump, bumpScale: 1.2, vertexColors: true, roughness: 0.7 }); }); // tupé
    for (let i = 0; i < 4; i++) { const p = surf(atH, 0.13 + i * 0.03, (i - 1.5) * 0.18, 0.004); const m = bolaC(0.05, cOsc.map((q) => q * (0.9 + 0.08 * i)), cabRot, p[0] + 0.03, p[1], p[2], 1.5, 0.42, 0.5, mm); m.rotation.z = -0.5 - 0.15 * i; } }
  if (D.cuernos) for (const sz of [-1, 1]) { const g = tubo([[0, 0, 0, 0.035], [0.02, 0.05, sz * 0.06, 0.028], [0.08, 0.1, sz * 0.1, 0.018], [0.14, 0.12, sz * 0.1, 0.006]], 8, 8, (t) => mezcla([236, 226, 200], [60, 50, 44], ss(0.6, 1, t)));
    const m = malla(g, mat("animCuerno", () => std({ vertexColors: true, roughness: 0.45 })), cabRot); m.position.set(-hr * 0.3, hr * 0.78, sz * hr * 0.42); }
  if (D.astas && o.astas !== false) for (const sz of [-1, 1]) { const mA = mat("animAsta", () => std({ color: "#8a7458", roughness: 0.8 }));
    const g1 = tubo([[0, 0, 0, 0.025], [0.02, 0.15, sz * 0.05, 0.02], [0.08, 0.3, sz * 0.09, 0.014], [0.12, 0.4, sz * 0.1, 0.006]], 8, 7); const a1 = malla(g1, mA, cabRot); a1.position.set(-hr * 0.25, hr * 0.82, sz * hr * 0.35);
    const g2 = tubo([[0, 0, 0, 0.014], [0.08, 0.08, sz * 0.02, 0.01], [0.15, 0.12, sz * 0.03, 0.005]], 6, 6); const a2 = malla(g2, mA, a1); a2.position.set(0.03, 0.18, sz * 0.06); }

  // ---- patas con anatomía: hombro/muslo ancho que sale del cuerpo → rodilla o corvejón → caña → menudillo → cuartilla → casco
  const [fK, fH, fF] = D.prop ?? [0.42, 0.5, 0.12], H = pata, yT = yc + rh * 0.05, rP = Math.max(0.028, rw * 0.15) * (D.grosor ?? 1), Y = (y) => y - yT;
  const patas = [], cPezuna = tipo === "vaca" ? [40, 34, 30] : tipo === "caballo" ? (iCol === 2 ? [96, 86, 74] : [46, 40, 36]) : [44, 38, 34];
  // color de la pata con su posición real (así las manchas siguen del cuerpo a la pata) y, arriba, fundido con el color del cuerpo
  const legCol = (px, sz) => (t, a, p, yOff, xOff = 0) => { const yA = p[1] + yOff, P3 = [px + xOff + p[0], yA, sz * rw * 0.4 + p[2]]; let c = pinta(P3, a, "pata");
    const wB = ss(yBel - 0.03 * rh, yBel + 0.18 * rh, yA); if (wB > 0) c = mezcla(c, pinta(P3, Math.atan2(Math.abs(P3[2]) / rw, (yA - yc) / rh), "cuerpo"), wB);
    const adentro = Math.max(0, -Math.sin(a) * sz), k = (1 - 0.2 * G(yA, yBel + 0.02, 0.07) * (0.4 + 0.6 * adentro)) * (1 - 0.1 * adentro); return oscurece(c, k); };
  for (const [del, pxB] of [[1, L * 0.36], [0, -L * 0.46 + 0.05 * H]]) for (const sz of [-1, 1]) {
    const lg = new THREE.Group(); lg.position.set(pxB, yT, sz * rw * 0.4); cu.add(lg);
    const j = H * (del ? fK : fH), fY = H * fF, e = Math.max(yBel, j + 0.18 * H), cF = legCol(pxB, sz);
    const up = del ? [[rP * 0.6, Y(yc + rh * 0.25), 0, rw * 0.26, rh * 0.36, rh * 0.34], [rP * 0.3, Y(e + rh * 0.12), 0, rP * 1.45, rP * 2.1, rP * 2.4],
      [0, Y(E.lerp(e, j, 0.28)), 0, rP * 1.35, rP * 1.6, rP * 1.75], [0, Y(E.lerp(e, j, 0.78)), 0, rP * 1.12, rP * 1.12, rP * 1.02], [0, Y(j), 0, rP * 1.08, rP * 1.2, rP * 1.0]]
      : [[0, Y(yc + rh * 0.3), 0, rw * 0.28, rh * 0.42, rh * 0.5], [H * 0.07, Y(e + rh * 0.1), 0, rP * 1.6, rP * 2.1, rP * 3.0], [-H * 0.02, Y(E.lerp(e, j, 0.45)), 0, rP * 1.3, rP * 1.15, rP * 1.8],
        [-H * 0.08, Y(E.lerp(e, j, 0.84)), 0, rP * 0.95, rP * 0.85, rP * 1.05], [-H * 0.1, Y(j), 0, rP * 1.0, rP * 0.95, rP * 1.32]];
    malla(tubo(up, 18, 16, (t, a, p) => cF(t, a, p, yT)), lana ? mP : mC, lg); // arriba, el mismo pelaje del cuerpo
    const kx = up[4][0], rod = new THREE.Group(); rod.position.set(kx, Y(j), 0); lg.add(rod);
    const dj = j - fY, lo = [[0, rP * 0.45, 0, rP * 1.04, rP * 1.15, del ? rP * 1.0 : rP * 1.3], [0, -dj * 0.22, 0, rP * 0.8, rP * 0.78, rP * 0.85], [0, -dj * 0.76, 0, rP * 0.8, rP * 0.78, rP * 0.86],
      [-rP * 0.06, -dj, 0, rP * 0.98, rP * 0.92, rP * 1.22], [rP * 0.12, -dj - rP * 0.5, 0, rP * 0.72]];
    malla(tubo(lo, 16, 14, (t, a, p) => cF(t, a, p, j, kx)), mC, rod);
    const pie = new THREE.Group(); pie.position.set(-rP * 0.02, -dj, 0); rod.add(pie);
    // cuartilla + casco / pezuña / pie de camélido / pata de perro (origen del pie en el menudillo, suelo en y = -fY)
    const pz2 = D.pezuna, cH = pz2 === "casco" ? Math.min(fY * 0.62, rP * 1.45) : pz2 === "partido" ? Math.min(fY * 0.6, rP * 1.3) : pz2 === "dos" ? Math.min(fY * 0.55, rP * 1.15) : rP * 0.7;
    const inc = pz2 === "camello" ? 0.95 : pz2 === "pata" ? 0.8 : 0.62, hx2 = (fY - cH) * inc;
    malla(tubo([[0, rP * 0.2, 0, rP * 0.85], [hx2 * 0.5, -(fY - cH) * 0.5, 0, rP * 0.72], [hx2, -(fY - cH), 0, rP * 0.78], [hx2 * 1.05, -(fY - cH) - rP * 0.3, 0, rP * 0.7]], 10, 12, (t, a, p) => cF(t, a, p, fY, kx)), mC, pie);
    const ex = hx2, ey = -fY; // centro del apoyo
    if (pz2 === "casco") { const m = malla(cascoGeo(rP * 1.3, cH, cPezuna, cPezuna.map((q) => q * 1.4)), matVC(0.45), pie); m.position.set(ex + rP * 0.2, ey, 0);
      const cor = malla(new THREE.TorusGeometry(rP * 1.02, rP * 0.16, 6, 16), mC, pie); cor.geometry = cor.geometry.clone(); colorear(cor.geometry, pinta([pxB, 0.03, sz], 0, "pata")); cor.rotation.x = Math.PI / 2; cor.position.set(ex - rP * 0.12, ey + cH * 0.95, 0); }
    else if (pz2 === "partido" || pz2 === "dos") { const gP = cascoGeo(rP * (pz2 === "partido" ? 1.12 : 0.98), cH, cPezuna, cPezuna.map((q) => q * 1.35));
      for (const d of [-1, 1]) { const m = malla(gP, matVC(0.45), pie); m.position.set(ex + rP * 0.25, ey, d * rP * 0.5); m.scale.set(1.2, 1, 0.48); }
      for (const d of [-1, 1]) bolaC(rP * 0.26, cPezuna, pie, -rP * 0.55, ey + cH + (fY - cH) * 0.55, d * rP * 0.35, 1, 1.2, 0.8, matVC(0.5)); } // espolones
    else if (pz2 === "camello") { const cP = pinta([pxB, 0.02, sz], 3, "pata");
      bolaC(rP * 1.05, [70, 60, 54], pie, ex + rP * 0.55, ey + rP * 0.28, 0, 1.75, 0.42, 1.3, matVC(0.8)); // almohadilla
      for (const d of [-1, 1]) { bolaC(rP * 0.75, cP, pie, ex + rP * 0.85, ey + rP * 0.62, d * rP * 0.46, 1.5, 0.75, 0.82, mC);
        const u = malla(new THREE.ConeGeometry(rP * 0.3, rP * 0.8, 8), matLiso("#2a201a", 0.35), pie); u.position.set(ex + rP * 1.85, ey + rP * 0.5, d * rP * 0.48); u.rotation.z = -Math.PI / 2 - 0.55; u.scale.z = 0.8; } }
    else { const cP = pinta([pxB, 0.02, sz], 3, "pata"); bolaC(rP * 1.15, cP, pie, ex + rP * 0.5, ey + rP * 0.55, 0, 1.45, 0.62, 1.1, mC);
      for (const d of [-1.5, -0.5, 0.5, 1.5]) { bolaC(rP * 0.42, cP, pie, ex + rP * (1.45 - 0.12 * Math.abs(d)), ey + rP * 0.38, d * rP * 0.5, 1.2, 0.85, 0.9, mC);
        const u = malla(new THREE.ConeGeometry(rP * 0.13, rP * 0.38, 6), matLiso("#2a201c", 0.4), pie); u.position.set(ex + rP * (1.95 - 0.12 * Math.abs(d)), ey + rP * 0.22, d * rP * 0.5); u.rotation.z = -Math.PI / 2 - 0.4; u.userData.nd = "hide"; } }
    patas.push({ lg, rod, pie, del, sz, Lp: yT - 0 });
  }
  if (D.ubre) { const u = bola(0.16, "#e8b4a6", cu, -L * 0.3, yc - rh * 1.02, 0, 1.2, 0.7, 1, 0.5); for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) { const t = malla(new THREE.CylinderGeometry(0.018, 0.014, 0.07, 6), matLiso("#d99a8c", 0.5), u); t.position.set(a * 0.06 / 1.2, -0.13 / 0.7, b * 0.06); t.scale.set(1 / 1.2, 1 / 0.7, 1); } }
  // ---- cola
  const [tl, tr, tTipo, tAng] = D.cola, cola = new THREE.Group(); cola.position.set(-L * 0.68, yc + rh * 0.25, 0); cu.add(cola);
  const tA = (tAng * Math.PI) / 180, tdx = -Math.cos(tA), tdy = Math.sin(tA);
  if (tTipo === "crin") { const cc = colH(cOsc), mCr = mat("animCrinCola" + cc, () => { const t = PELO.largo(); return std({ color: cc, map: t.map, bumpMap: t.bump, bumpScale: 1.4, roughness: 0.75 }); });
    malla(tubo([[0, 0, 0, 0.06], [-0.12, -0.08, 0, 0.07], [-0.2, -0.22, 0, 0.06]], 6, 10), mCr, cola);
    for (let i = 0; i < 11; i++) { const sp = (i - 5) * 0.016, g = tubo([[-0.15, -0.1, sp, 0.035], [-0.24 - 0.04 * rr(), -0.35, sp * 1.5, 0.045], [-0.26 - 0.06 * rr(), -tl * 0.75, sp * 2.2, 0.035], [-0.22 - 0.08 * rr(), -tl * (0.92 + 0.1 * rr()), sp * 2.6, 0.008]], 10, 6); malla(g, mCr, cola); } }
  else if (tTipo === "vaca") { malla(tubo([[0, 0, 0, tr * 1.6], [tdx * tl * 0.1, tdy * tl * 0.1, 0, tr], [tdx * tl * 0.2 - 0.02, -tl * 0.55, 0, tr * 0.8], [tdx * tl * 0.2, -tl * 0.85, 0, tr * 0.7], [tdx * tl * 0.2, -tl * 0.88, 0, tr * 0.5]], 12, 8, (t, a, p) => pinta([p[0] - L * 0.7, p[1] + yc, 0.3], a, "cola")), mC, cola);
    const pom = bola(0.06, colH(cOsc.map((q) => q * 0.6)), cola, tdx * tl * 0.2, -tl * 0.95, 0, 0.8, 1.6, 0.8, 0.9); pom.material = mat("animPompon" + cOsc, () => { const t = PELO.largo(); return std({ color: colC(cOsc.map((q) => q * 0.6)), map: t.map, bumpMap: t.bump, bumpScale: 1.5 }); }); }
  else if (tTipo === "rulo") malla(tubo([[0, 0, 0, tr * 1.3], [-0.08, 0.1, 0, tr * 1.2], [-0.06, 0.24, 0, tr * 1.1], [0.04, 0.3, 0, tr * 0.9], [0.1, 0.24, 0, tr * 0.5]], 14, 10, (t, a, p) => mezcla(pinta([-L, yc, 0], a, "cola"), cPanza, ss(0.6, 1, t))), mC, cola);
  else { const pts = tTipo === "pompon" ? [[0, 0, 0, tr * 0.8], [tdx * tl * 0.35, tdy * tl * 0.35, 0, tr * 1.25], [tdx * tl * 0.75, tdy * tl * 0.75 - 0.04, 0, tr * 1.1], [tdx * tl, tdy * tl - 0.08, 0, tr * 0.4]] : [[0, 0, 0, tr], [tdx * tl * 0.6, tdy * tl * 0.6, 0, tr * 1.2], [tdx * tl, tdy * tl, 0, tr * 0.5]];
    malla(tubo(pts, 10, 10, (t, a, p) => pinta([p[0] - L * 0.7, p[1] + yc, 0], a, "cola"), 0.4, lana ? { amp: 0.08, fl: 5, fa: 5, s: sd + 7 } : null), lana ? mP : mC, cola); }

  // ---- movimiento (puro en función del cuadro). Pisadas de referencia: apoyo con el pie plantado (giro lineal hacia atrás)
  //      y vuelo con rodilla, corvejón y cuartilla doblados; el cuerpo baja cuando dos patas apoyan en los extremos.
  const base = { cu: cu.position.y }, frec = (modo, v = 1) => (PASOS[modo]?.sp ?? 0) * v * (0.9 / (pata + 0.1)) / (2 * Math.PI); // ciclos por cuadro
  gr.userData.vel = (modo, v = 1) => { const P = PASOS[modo]; if (!P) return 0; return (2 * Math.sin(P.A) * yT / P.duty) * frec(modo, v) * gr.scale.x; };
  gr.userData.anim = (f, m = {}) => {
    const modo = m.modo ?? "quieto", P = PASOS[modo], cyc = P ? f * frec(modo, m.vel ?? 1) + sd * 0.37 : 0;
    let hov = 0, nApo = 0;
    patas.forEach((q, k) => {
      if (!P) { q.lg.rotation.z = 0; q.rod.rotation.z = 0; q.pie.rotation.z = 0; return; }
      const ph = fr(cyc - P.off[k]); let th, lift = 0, push = 0;
      if (ph < P.duty) { const u = ph / P.duty; th = P.A * (1 - 2 * u); push = ss(0.7, 1, u); hov += yT * (1 - Math.cos(th)); nApo++; }
      else { const u = (ph - P.duty) / (1 - P.duty); th = -P.A + 2 * P.A * (E.smooth(u) + 0.07 * Math.sin(Math.PI * u)); lift = Math.pow(Math.sin(Math.PI * u), 0.85); }
      q.lg.rotation.z = th * (q.del ? 1 : 0.9);
      q.rod.rotation.z = (q.del ? -1 : 0.85) * lift * 0.95 * P.rod;
      q.pie.rotation.z = -lift * 0.9 * P.rod - push * 0.35;
    });
    const c2 = 2 * Math.PI * cyc;
    const caer = P ? hov / Math.max(1, nApo) : 0, bob = P ? (modo === "galopa" ? 0.05 * pata * Math.sin(c2) : 0.012 * pata * P.bob * Math.cos(2 * c2)) : 0;
    cu.position.y = base.cu - caer * 0.75 + bob;
    cu.rotation.z = modo === "galopa" ? 0.075 * Math.sin(c2 + 0.6) : P ? 0.012 * Math.sin(2 * c2) : 0;
    cu.rotation.x = P ? (modo === "camina" ? 0.022 : 0.012) * Math.sin(c2) : 0;
    const resp = 1 + 0.012 * Math.sin(f * 0.11 + sd); cu.children[0].scale.set(1, resp, resp);
    const baja = m.baja ?? (modo === "come" ? 1 : 0), giro = m.giro ?? (modo === "mira" ? 0.6 : 0.2 * Math.sin(f * 0.017 + sd * 2) * (P ? 0.3 : 1));
    const nod = !P ? 0.02 * Math.sin(f * 0.05 + sd) : modo === "galopa" ? 0.1 * Math.sin(c2 - 0.4) : (tipo === "caballo" || tipo === "vaca" || tipo === "huemul" ? 0.055 : 0.025) * Math.sin(2 * c2 - 0.5);
    cuello.rotation.z = -baja * (ca + 0.55) + nod;
    cabeza.rotation.set(0, giro, -baja * 0.55 - nod * 0.6 + (modo === "come" ? 0.08 * Math.sin(f * 0.5) : 0));
    const parp = ((f + sd * 37) % 97 + 97) % 97 < 4; ojos.forEach((q) => q.scale.set(1, parp ? 0.12 : 1, 1));
    orejas.forEach((q, i) => { const b = q.userData.base, tic = Math.max(0, Math.sin(f * 0.07 + sd * 3 + i * 1.3) - 0.85) * 4; q.rotation.set(b.x + tic * 0.25 * (i ? 1 : -1), b.y, b.z - tic * 0.2 + (P ? 0.04 * Math.sin(2 * c2 - 1.2) : 0)); });
    cola.rotation.set(P ? 0.22 * Math.sin(c2 - 1.1) : 0.25 * Math.sin(f * 0.09 + sd), 0, P ? 0.1 * Math.sin(2 * c2 - 1.4) + (modo === "galopa" ? 0.25 : 0) : 0.05 * Math.sin(f * 0.05 + sd));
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
