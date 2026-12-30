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
  llama: { pata: 0.9, L: 0.92, rw: 0.25, rh: 0.29, panza: 1.03, talle: 0.3, cruz: 0.02, prop: [0.47, 0.5, 0.1], grosor: 0.95,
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
    cuello: [0.5, 55, 0.12, 0.085, 0.04, 0.05, 0.85], cabeza: [0.28, 0.1, 0.56, -30, 0.14, 0.9, 0.12], oreja: [0.19, 0.075, "punta", 25], cola: [0.12, 0.05, "corta", 30], ojo: 0.42,
    pelo: "corto", pezuna: "dos", marca: "pecho", astas: true, pestanas: true, colores: [["#7a6a52", "#d8ccb2", "#3a3028"]] },
  caballo: { pata: 1.04, L: 1.15, rw: 0.28, rh: 0.34, panza: 1.06, talle: 0.4, cruz: 0.1, prop: [0.4, 0.5, 0.13], grosor: 1.1,
    cuello: [0.74, 54, 0.21, 0.12, -0.04, 0.35, 0.78], cabeza: [0.5, 0.135, 0.76, -42, 0.42, 1.12, 0], oreja: [0.14, 0.05, "punta", 15], cola: [0.75, 0.07, "crin", -55], ojo: 0.44,
    pelo: "corto", pezuna: "casco", crin: true, colores: [["#7a4426", "#7a4426", "#231a16"], ["#a65a2a", "#a65a2a", "#7a3e1c"], ["#e8e2d6", "#e8e2d6", "#bdb6aa"], ["#2a2422", "#2a2422", "#161210"], ["#c9a46a", "#c9a46a", "#f0e8d8"]] },
  vaca: { pata: 0.64, L: 1.25, rw: 0.38, rh: 0.42, panza: 1.1, talle: 0.12, cruz: 0.04, prop: [0.38, 0.45, 0.13], grosor: 1.15,
    cuello: [0.38, 24, 0.27, 0.19, 0.0, 0.1, 0.8], cabeza: [0.42, 0.16, 0.8, -40, 0.22, 1.12, 0.06], oreja: [0.17, 0.075, "horiz", 0], cola: [0.8, 0.035, "vaca", -80], ojo: 0.46,
    pelo: "corto", pezuna: "partido", cuernos: true, ubre: true, marca: "overa", pestanas: true, colores: [["#fbf9f4", "#1c1a1a", "#fbf9f4"], ["#8a4a2a", "#fbf9f4", "#8a4a2a"], ["#5a3a28", "#5a3a28", "#3a2418"]] },
  oveja: { pata: 0.46, L: 0.78, rw: 0.33, rh: 0.33, panza: 1.0, talle: 0, cruz: 0, prop: [0.36, 0.4, 0.12], grosor: 0.8,
    cuello: [0.3, 40, 0.13, 0.1, 0, 0, 0.95], cabeza: [0.29, 0.112, 0.66, -42, 0.1, 1.0, 0.08], oreja: [0.13, 0.05, "horiz", -15], cola: [0.14, 0.06, "corta", -40], ojo: 0.38,
    pelo: "lana", pezuna: "dos", lanuda: true, colores: [["#f1ece0", "#f1ece0", "#2a2420"], ["#ece5d6", "#ece5d6", "#e6dccb"], ["#3a3230", "#3a3230", "#2a2420"]] },
  gato: { pata: 0.27, L: 0.44, rw: 0.1, rh: 0.125, panza: 0.98, talle: 0.35, cruz: 0.01, prop: [0.34, 0.38, 0.08], grosor: 1.0,
    cuello: [0.1, 48, 0.085, 0.078, 0.01, 0, 0.95], cabeza: [0.122, 0.1, 0.5, -4, 0.2, 1.05, 0.12], oreja: [0.105, 0.07, "punta", 0], cola: [0.4, 0.026, "larga", 62], ojo: 0.27,
    pelo: "corto", pezuna: "pata", marca: "pecho", colores: [["#e58a3a", "#fbeed8", "#9a4e1c"], ["#7c8088", "#eceae4", "#3c3e46"], ["#2a2830", "#f4f2ec", "#141218"]] },
  perro: { pata: 0.46, L: 0.62, rw: 0.135, rh: 0.18, panza: 0.88, talle: 0.78, cruz: 0.03, prop: [0.32, 0.36, 0.07], grosor: 0.85,
    cuello: [0.18, 50, 0.112, 0.088, 0.02, 0.05, 0.9], cabeza: [0.29, 0.112, 0.46, -12, 0.1, 0.85, 0.2], oreja: [0.13, 0.065, "punta", 5], cola: [0.32, 0.04, "rulo", 60], ojo: 0.3,
    pelo: "corto", pezuna: "pata", marca: "pecho", colores: [["#b5763a", "#f0e2c8", "#2a1e18"], ["#2a2624", "#d8cfc0", "#161210"], ["#d9b27a", "#f4ead6", "#3a2a20"], ["#6a4a34", "#c9b090", "#2a1e18"]] },
};
// pasos (referencia: animación de cuadrúpedos): fase de pisada de cada pata [DI, DD, TI, TD], fracción de apoyo, amplitud
const PASOS = {
  camina: { sp: 0.16, off: [0.25, 0.75, 0, 0.5], duty: 0.66, A: 0.27, rod: 1.0, bob: 1 },
  trota: { sp: 0.3, off: [0, 0.5, 0.5, 0], duty: 0.46, A: 0.4, rod: 1.5, bob: 1.6 },
  galopa: { sp: 0.42, off: [0.45, 0.56, 0, 0.11], duty: 0.32, A: 0.55, rod: 1.8, bob: 2.4 },
};

// ------------------------------------------------------------------ cuerpo de una sola pieza (2026-12-14, pedido de martin:
// "que se vean rellenos, de una sola forma, no armados con figuras distintas"). Tronco, cuello, cabeza, patas, cola y lana se
// definen como tubos y elipsoides, se funden en UN campo de distancia con mínimo suave (uniones redondeadas, sin piezas
// pegadas ni huecos), se convierte en malla con "surface nets" y se le pone piel con huesos: la misma malla se dobla en
// hombros, rodillas, corvejones, cuello y cola. El pelaje va proyectado desde tres lados sobre la pose de reposo (no resbala).
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
function curvaCR(pts) {
  const P = pts.map((p) => [p[0], p[1], p[2], p[3], p[4] ?? p[3], p[5] ?? p[4] ?? p[3]]), n = P.length, cp = (i) => P[Math.max(0, Math.min(n - 1, i))];
  return (t) => { const f = Math.min(n - 1.0001, Math.max(0, t) * (n - 1)), i = Math.floor(f), u = f - i, p0 = cp(i - 1), p1 = cp(i), p2 = cp(i + 1), p3 = cp(i + 2);
    return p1.map((_, k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u * u + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * u * u * u)); };
}
const V3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);
/** parte con forma de tubo, en coordenadas de un hueso (ya ubicado): muestras pasadas a coordenadas del animal */
function parteTubo(pts, hueso, n, o = {}) {
  const at = curvaCR(pts), M = hueso.matrixWorld, R3 = new THREE.Matrix3().setFromMatrix4(M), S = [];
  for (let i = 0; i <= n; i++) { const t = i / n, c = at(t), a0 = at(Math.max(0, t - 0.01)), a1 = at(Math.min(1, t + 0.01)); let tx = a1[0] - a0[0], ty = a1[1] - a0[1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
    const C = V3(c).applyMatrix4(M), N = new THREE.Vector3(-ty, tx, 0).applyMatrix3(R3).normalize(), Z = new THREE.Vector3(0, 0, 1).applyMatrix3(R3).normalize();
    S.push({ t, c: [C.x, C.y, C.z], N: [N.x, N.y, N.z], Z: [Z.x, Z.y, Z.z], w: c[3], top: c[4], bot: c[5] }); }
  const seg = [];
  for (let i = 0; i < n; i++) { const A = S[i], B = S[i + 1], D = [B.c[0] - A.c[0], B.c[1] - A.c[1], B.c[2] - A.c[2]], L2 = D[0] ** 2 + D[1] ** 2 + D[2] ** 2 || 1e-9;
    const r = Math.max(A.w, A.top, A.bot, B.w, B.top, B.bot) * (o.forma ? 1.2 : 1.05) + (o.ruido ? 0.03 : 0) + 0.04;
    seg.push({ A, B, D, L2, L: Math.sqrt(L2), b: [Math.min(A.c[0], B.c[0]) - r, Math.min(A.c[1], B.c[1]) - r, Math.min(A.c[2], B.c[2]) - r, Math.max(A.c[0], B.c[0]) + r, Math.max(A.c[1], B.c[1]) + r, Math.max(A.c[2], B.c[2]) + r] }); }
  return { tipo: "tubo", seg, hueso, p: o.p ?? 2, forma: o.forma, ruido: o.ruido, kJ: o.kJ ?? 0.02, kIn: o.kIn ?? 0.006, col: o.col, sesgo: o.sesgo ?? 0, nombre: o.nombre };
}
/** parte hecha de elipsoides (lana, dedos, almohadillas, ubre): [x, y, z, rx, ry, rz] en coords del hueso */
function parteElip(lista, hueso, o = {}) {
  const M = hueso.matrixWorld, R3 = new THREE.Matrix3().setFromMatrix4(M), X = new THREE.Vector3(1, 0, 0).applyMatrix3(R3).normalize(), Y = new THREE.Vector3(0, 1, 0).applyMatrix3(R3).normalize(), Zv = new THREE.Vector3(0, 0, 1).applyMatrix3(R3).normalize();
  const el = lista.map((q) => { const C = V3(q).applyMatrix4(M), r = Math.max(q[3], q[4], q[5]) + 0.03; return { c: [C.x, C.y, C.z], r: [q[3], q[4], q[5]], b: [C.x - r, C.y - r, C.z - r, C.x + r, C.y + r, C.z + r] }; });
  return { tipo: "elip", el, ax: [[X.x, X.y, X.z], [Y.x, Y.y, Y.z], [Zv.x, Zv.y, Zv.z]], hueso, kJ: o.kJ ?? 0.02, kIn: o.kIn ?? 0.01, col: o.col, sesgo: o.sesgo ?? 0, nombre: o.nombre };
}
const bboxParte = (pt) => { const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const s of pt.tipo === "tubo" ? pt.seg : pt.el) for (let i = 0; i < 3; i++) { b[i] = Math.min(b[i], s.b[i]); b[i + 3] = Math.max(b[i + 3], s.b[i + 3]); } return b; };
/** distancia (aprox.) de un punto a la parte. info ← {t, a} del tramo más cercano (para el color) */
function distParte(pt, x, y, z, info) {
  let best = 1e9, bd = 1e9;
  if (pt.tipo === "elip") { const [X, Y, Z] = pt.ax;
    for (const e of pt.el) { if (x < e.b[0] || x > e.b[3] || y < e.b[1] || y > e.b[4] || z < e.b[2] || z > e.b[5]) continue;
      const qx = x - e.c[0], qy = y - e.c[1], qz = z - e.c[2], a = (qx * X[0] + qy * X[1] + qz * X[2]) / e.r[0], b = (qx * Y[0] + qy * Y[1] + qz * Y[2]) / e.r[1], c = (qx * Z[0] + qy * Z[1] + qz * Z[2]) / e.r[2];
      const k0 = Math.hypot(a, b, c), k1 = Math.hypot(a / e.r[0], b / e.r[1], c / e.r[2]), d = k1 < 1e-9 ? -Math.min(...e.r) : (k0 * (k0 - 1)) / k1;
      best = best > 1e8 ? d : smin(best, d, pt.kIn); }
    if (info) { info.t = 0.5; info.a = 0; } return best; }
  let bt = 0, ba = 0;
  for (const sg of pt.seg) { const bb = sg.b; if (x < bb[0] || x > bb[3] || y < bb[1] || y > bb[4] || z < bb[2] || z > bb[5]) continue;
    const A = sg.A, B = sg.B, D = sg.D, rx = x - A.c[0], ry = y - A.c[1], rz = z - A.c[2]; let u = (rx * D[0] + ry * D[1] + rz * D[2]) / sg.L2, over = 0;
    if (u < 0) { over = -u * sg.L; u = 0; } else if (u > 1) { over = (u - 1) * sg.L; u = 1; }
    let nx = A.N[0] + (B.N[0] - A.N[0]) * u, ny = A.N[1] + (B.N[1] - A.N[1]) * u, nz = A.N[2] + (B.N[2] - A.N[2]) * u; const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
    let zx = A.Z[0] + (B.Z[0] - A.Z[0]) * u, zy = A.Z[1] + (B.Z[1] - A.Z[1]) * u, zz = A.Z[2] + (B.Z[2] - A.Z[2]) * u; const zl = Math.hypot(zx, zy, zz) || 1; zx /= zl; zy /= zl; zz /= zl;
    const qx = rx - D[0] * u, qy = ry - D[1] * u, qz = rz - D[2] * u, ln = qx * nx + qy * ny + qz * nz, lz = qx * zx + qy * zy + qz * zz;
    let w = A.w + (B.w - A.w) * u, rn = ln > 0 ? A.top + (B.top - A.top) * u : A.bot + (B.bot - A.bot) * u; const t = A.t + (B.t - A.t) * u;
    let a = Math.atan2(lz / w, ln / rn); if (a < 0) a += 2 * Math.PI;
    if (pt.forma) { const k = pt.forma(t, a, [A.c[0] + D[0] * u, A.c[1] + D[1] * u, A.c[2] + D[2] * u]); w *= k; rn *= k; }
    // fuera del tramo, la punta es redonda (como una cápsula): así no quedan cuñas vacías en el lado de afuera de las curvas
    const rc = Math.min(rn, w), X = Math.abs(ln) / rn, Y = Math.abs(lz) / w, O = over / rc, e2 = pt.p === 2 ? Math.hypot(X, Y) : (X ** pt.p + Y ** pt.p) ** (1 / pt.p);
    const e = O > 0 ? Math.hypot(e2, O) : e2, k1 = Math.hypot(ln / (rn * rn), lz / (w * w), O / rc);
    const d = k1 < 1e-9 ? -rc : (e * (e - 1)) / k1 * (pt.p === 2 ? 1 : Math.hypot(X, Y, O) / Math.max(e, 1e-6));
    if (d < bd) { bd = d; bt = t; ba = a; }
    best = best > 1e8 ? d : smin(best, d, pt.kIn); }
  if (pt.ruido && best < 0.08) best -= pt.ruido(x, y, z);
  if (info) { info.t = bt; info.a = ba; }
  return best;
}
/** malla de una sola pieza con piel y huesos. partes en orden (la primera es la base). Devuelve SkinnedMesh */
function cuerpoUnico(partes, huesos, h, mat, aoR) {
  let B = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const pt of partes) { pt.bb = bboxParte(pt); for (let i = 0; i < 3; i++) { B[i] = Math.min(B[i], pt.bb[i]); B[i + 3] = Math.max(B[i + 3], pt.bb[i + 3]); } }
  const o = [B[0] - 2 * h, B[1] - 2 * h, B[2] - 2 * h], nx = Math.ceil((B[3] - B[0]) / h) + 5, ny = Math.ceil((B[4] - B[1]) / h) + 5, nz = Math.ceil((B[5] - B[2]) / h) + 5, F = new Float32Array(nx * ny * nz).fill(1);
  const I = (i, j, k) => i + nx * (j + ny * k);
  for (const pt of partes) { // campo de cada parte (se guarda para repartir la piel) y fusión suave con lo anterior
    const i0 = Math.max(0, Math.floor((pt.bb[0] - o[0]) / h)), j0 = Math.max(0, Math.floor((pt.bb[1] - o[1]) / h)), k0 = Math.max(0, Math.floor((pt.bb[2] - o[2]) / h));
    const i1 = Math.min(nx - 1, Math.ceil((pt.bb[3] - o[0]) / h)), j1 = Math.min(ny - 1, Math.ceil((pt.bb[4] - o[1]) / h)), k1 = Math.min(nz - 1, Math.ceil((pt.bb[5] - o[2]) / h));
    const gi = i1 - i0 + 1, gj = j1 - j0 + 1, gk = k1 - k0 + 1, f = new Float32Array(gi * gj * gk); pt.g = { i0, j0, k0, gi, gj, gk, f };
    for (let k = 0; k < gk; k++) for (let j = 0; j < gj; j++) for (let i = 0; i < gi; i++) {
      const d = distParte(pt, o[0] + (i0 + i) * h, o[1] + (j0 + j) * h, o[2] + (k0 + k) * h); f[i + gi * (j + gj * k)] = d;
      const g = I(i0 + i, j0 + j, k0 + k); F[g] = F[g] > 0.99 ? d : smin(F[g], d, pt.kJ); } }
  // surface nets: un vértice por celda cortada (promedio de los cruces), un cuadrilátero por arista cortada
  const cel = new Int32Array(nx * ny * nz).fill(-1), P = [], EJ = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const CO = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]], v8 = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let neg = 0; for (let c = 0; c < 8; c++) { v8[c] = F[I(i + CO[c][0], j + CO[c][1], k + CO[c][2])]; if (v8[c] < 0) neg++; }
    if (neg === 0 || neg === 8) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of EJ) { const va = v8[a], vb = v8[b]; if ((va < 0) === (vb < 0)) continue; const t = va / (va - vb);
      sx += CO[a][0] + (CO[b][0] - CO[a][0]) * t; sy += CO[a][1] + (CO[b][1] - CO[a][1]) * t; sz += CO[a][2] + (CO[b][2] - CO[a][2]) * t; n++; }
    cel[I(i, j, k)] = P.length / 3; P.push(o[0] + (i + sx / n) * h, o[1] + (j + sy / n) * h, o[2] + (k + sz / n) * h); }
  // cada cuadrilátero se corta por la diagonal que deja ambos triángulos mirando hacia afuera, y cada triángulo se orienta solo
  const idx = [], nTri = (a, b, c, f) => { const ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2], vx = P[c * 3] - P[a * 3], vy = P[c * 3 + 1] - P[a * 3 + 1], vz = P[c * 3 + 2] - P[a * 3 + 2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; return (x * f[0] + y * f[1] + z * f[2]) / (Math.hypot(x, y, z) * Math.hypot(f[0], f[1], f[2]) + 1e-12); };
  const tri3 = (a, b, c, f) => { if (nTri(a, b, c, f) >= 0) idx.push(a, b, c); else idx.push(a, c, b); };
  const quad = (a, b, c, d, fuera) => { if (a < 0 || b < 0 || c < 0 || d < 0) return;
    const q1 = Math.min(Math.abs(nTri(a, b, c, fuera)), Math.abs(nTri(a, c, d, fuera))) * (nTri(a, b, c, fuera) * nTri(a, c, d, fuera) > 0 ? 1 : -1);
    const q2 = Math.min(Math.abs(nTri(a, b, d, fuera)), Math.abs(nTri(b, c, d, fuera))) * (nTri(a, b, d, fuera) * nTri(b, c, d, fuera) > 0 ? 1 : -1);
    if (q1 >= q2) { tri3(a, b, c, fuera); tri3(a, c, d, fuera); } else { tri3(a, b, d, fuera); tri3(b, c, d, fuera); } };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const v0 = F[I(i, j, k)]; if (v0 > 0.5) continue;
    const vx = F[I(i + 1, j, k)], vy = F[I(i, j + 1, k)], vz = F[I(i, j, k + 1)];
    if ((v0 < 0) !== (vx < 0)) quad(cel[I(i, j - 1, k - 1)], cel[I(i, j, k - 1)], cel[I(i, j, k)], cel[I(i, j - 1, k)], [vx - v0, 0, 0]);
    if ((v0 < 0) !== (vy < 0)) quad(cel[I(i - 1, j, k - 1)], cel[I(i, j, k - 1)], cel[I(i, j, k)], cel[I(i - 1, j, k)], [0, vy - v0, 0]);
    if ((v0 < 0) !== (vz < 0)) quad(cel[I(i - 1, j - 1, k)], cel[I(i, j - 1, k)], cel[I(i, j, k)], cel[I(i - 1, j, k)], [0, 0, vz - v0]); }
  // suavizado Taubin (quita la escalera de la grilla sin encoger) y normales de la malla, también suavizadas
  const nV0 = P.length / 3, vec = new Int32Array(nV0 + 1);
  for (let t = 0; t < idx.length; t++) vec[idx[t] + 1] += 2;
  for (let v = 0; v < nV0; v++) vec[v + 1] += vec[v];
  const adj = new Int32Array(vec[nV0]), fill = vec.slice(0, nV0);
  for (let t = 0; t < idx.length; t += 3) { const a = idx[t], b = idx[t + 1], c = idx[t + 2]; adj[fill[a]++] = b; adj[fill[a]++] = c; adj[fill[b]++] = c; adj[fill[b]++] = a; adj[fill[c]++] = a; adj[fill[c]++] = b; }
  const lap = (A, k) => { const Q = Float32Array.from(A); for (let v = 0; v < nV0; v++) { const n0 = vec[v], n1 = vec[v + 1]; if (n1 === n0) continue; let sx = 0, sy = 0, sz = 0;
      for (let e = n0; e < n1; e++) { const u = adj[e]; sx += A[u * 3]; sy += A[u * 3 + 1]; sz += A[u * 3 + 2]; } const m = n1 - n0;
      Q[v * 3] += k * (sx / m - A[v * 3]); Q[v * 3 + 1] += k * (sy / m - A[v * 3 + 1]); Q[v * 3 + 2] += k * (sz / m - A[v * 3 + 2]); } return Q; };
  let PS = Float32Array.from(P); for (let it = 0; it < 4; it++) { PS = lap(PS, 0.55); PS = lap(PS, -0.58); }
  for (let i = 0; i < P.length; i++) P[i] = PS[i];
  let NM = new Float32Array(P.length);
  for (let t = 0; t < idx.length; t += 3) { const a = idx[t], b = idx[t + 1], c = idx[t + 2], ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2], vx = P[c * 3] - P[a * 3], vy = P[c * 3 + 1] - P[a * 3 + 1], vz = P[c * 3 + 2] - P[a * 3 + 2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const q of [a, b, c]) { NM[q * 3] += x; NM[q * 3 + 1] += y; NM[q * 3 + 2] += z; } }
  const nrm = (A) => { for (let v = 0; v < nV0; v++) { const l = Math.hypot(A[v * 3], A[v * 3 + 1], A[v * 3 + 2]) || 1; A[v * 3] /= l; A[v * 3 + 1] /= l; A[v * 3 + 2] /= l; } return A; };
  NM = nrm(NM); for (let it = 0; it < 2; it++) NM = nrm(lap(NM, 0.6));
  // muestreo trilineal del campo total y de cada parte
  const tri = (f, gi, gj, gk, x, y, z) => { if (x < 0 || y < 0 || z < 0 || x > gi - 1.001 || y > gj - 1.001 || z > gk - 1.001) return 1; const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = x - i, v = y - j, w = z - k, A = (a, b, c) => f[a + gi * (b + gj * c)];
    return ((A(i, j, k) * (1 - u) + A(i + 1, j, k) * u) * (1 - v) + (A(i, j + 1, k) * (1 - u) + A(i + 1, j + 1, k) * u) * v) * (1 - w) + ((A(i, j, k + 1) * (1 - u) + A(i + 1, j, k + 1) * u) * (1 - v) + (A(i, j + 1, k + 1) * (1 - u) + A(i + 1, j + 1, k + 1) * u) * v) * w; };
  const Ft = (x, y, z) => tri(F, nx, ny, nz, (x - o[0]) / h, (y - o[1]) / h, (z - o[2]) / h);
  const nV = P.length / 3, NR = new Float32Array(nV * 3), COL = new Float32Array(nV * 3), SI = new Uint16Array(nV * 4), SW = new Float32Array(nV * 4), info = { t: 0, a: 0 };
  const hIdx = new Map(huesos.map((b, i) => [b, i]));
  for (let v = 0; v < nV; v++) { const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2], e = h * 0.5;
    let gx = Ft(x + e, y, z) - Ft(x - e, y, z), gy = Ft(x, y + e, z) - Ft(x, y - e, z), gz = Ft(x, y, z + e) - Ft(x, y, z - e); const gl = Math.hypot(gx, gy, gz) || 1; gx /= gl; gy /= gl; gz /= gl;
    NR[v * 3] = NM[v * 3]; NR[v * 3 + 1] = NM[v * 3 + 1]; NR[v * 3 + 2] = NM[v * 3 + 2];
    // reparto de la piel entre huesos: cada parte pesa según qué tan cerca está (suave en las uniones)
    const ds = partes.map((pt) => { const g = pt.g; return tri(g.f, g.gi, g.gj, g.gk, (x - o[0]) / h - g.i0, (y - o[1]) / h - g.j0, (z - o[2]) / h - g.k0) + pt.sesgo; });
    const dmin = Math.min(...ds), pesos = new Map(), cols = [0, 0, 0]; let wTot = 0;
    partes.forEach((pt, i) => { const w = Math.exp(-(ds[i] - dmin) / Math.max(h, pt.kJ * 0.45)); if (w < 0.02) return; pesos.set(pt.hueso, (pesos.get(pt.hueso) ?? 0) + w);
      distParte(pt, x, y, z, info); const c = pt.col(info.t, info.a, [x, y, z]); cols[0] += c[0] * w; cols[1] += c[1] * w; cols[2] += c[2] * w; wTot += w; });
    // oclusión: en pliegues y uniones el campo, un poco hacia afuera, sigue cerca de cero → más oscuro
    const ao = 1 - 0.34 * (1 - E.clamp01(Ft(x + gx * aoR, y + gy * aoR, z + gz * aoR) / aoR));
    const cl = lin(cols.map((q) => (q / wTot) * ao)); COL.set(cl, v * 3);
    const top = [...pesos.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4), sw = top.reduce((s, q) => s + q[1], 0);
    top.forEach(([b, w], k) => { SI[v * 4 + k] = hIdx.get(b); SW[v * 4 + k] = w / sw; }); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute("normal", new THREE.BufferAttribute(NR, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(COL, 3)); geo.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(SI, 4)); geo.setAttribute("skinWeight", new THREE.BufferAttribute(SW, 4));
  geo.setAttribute("posRest", new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute("nrmRest", new THREE.BufferAttribute(NR.slice(), 3)); geo.setIndex(idx);
  const me = new THREE.SkinnedMesh(geo, mat); me.castShadow = true; me.receiveShadow = true; me.frustumCulled = false; return me;
}
/** material de pelaje para el cuerpo único: color por vértice × textura de pelo proyectada desde tres lados (sobre la pose de reposo) */
const matPiel = (tipo) => mat("animPiel" + tipo, () => { const t = PELO[tipo](), m = std({ vertexColors: true, roughness: tipo === "corto" ? 0.74 : 0.95 });
  m.onBeforeCompile = (sh) => { sh.uniforms.furMap = { value: t.map }; sh.uniforms.furK = { value: tipo === "lana" ? 3.2 : 2.6 };
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 posRest; attribute vec3 nrmRest; varying vec3 vPR; varying vec3 vNR;").replace("#include <begin_vertex>", "#include <begin_vertex>\n vPR = posRest; vNR = nrmRest;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D furMap; uniform float furK; varying vec3 vPR; varying vec3 vNR;").replace("#include <map_fragment>",
      `#include <map_fragment>
      { vec3 bw = pow(abs(normalize(vNR)), vec3(4.0)); bw /= (bw.x + bw.y + bw.z);
        vec3 fc = texture2D(furMap, vPR.zy * furK).rgb * bw.x + texture2D(furMap, vPR.xz * furK).rgb * bw.y + texture2D(furMap, vPR.xy * furK).rgb * bw.z;
        diffuseColor.rgb *= fc; }`); };
  m.customProgramCacheKey = () => "animPiel" + tipo; return m; });

/** animal cuadrúpedo con detalle. tipo: llama | alpaca | guanaco | huemul | caballo | vaca | oveja | perro | gato.
 *  o: {yaw, y, s (escala), seed, color (índice de pelaje), adornos (pompones de lana en las orejas de la llama), astas (huemul macho), padre} */
export function animal(tipo, x, z, o = {}) {
  const D = ESP[tipo] ?? ESP.llama, sd = o.seed ?? 1, rr = R(sd + 900), iCol = (o.color ?? sd) % D.colores.length, C = D.colores[iCol].map(hx);
  const [cBase, cPanza, cOsc] = C, mC = matPelo(D.pelo === "lana" ? "corto" : D.pelo), lana = D.pelo === "lana";
  const gr = new THREE.Group(); // se arma en reposo (sin mover) y al final se ubica
  const cu = new THREE.Bone(); gr.add(cu);
  const { pata, L, rw, rh } = D, yc = pata + rh * 0.3, yBel = pata - 0.7 * rh, var1 = (p) => 0.93 + 0.14 * fbm(p[0] * 3 + p[2] * 2, p[1] * 3, sd);
  const torax = new THREE.Bone(); torax.position.set(0, yc, 0); cu.add(torax);
  // color de cada punto según la especie: lomo, panza, patas, cara y manchas
  const pinta = (p, a, parte) => {
    let c = cBase;
    if (D.marca === "guanaco") { const lado = Math.cos(a); c = mezcla(cPanza, cBase, ss(-0.35, 0.05, lado + 0.15 * (fbm(p[0] * 4, p[1] * 4, sd) - 0.5))); if (parte === "pata") c = mezcla(cPanza, cBase, ss(0.25, 0.6, p[1] / pata) * 0.85); }
    else if (D.marca === "overa") { const m = fbm(p[0] * 2.2 + p[2] * 1.7 + sd, p[1] * 2.2 + p[2] * 0.9, sd + 3); c = mezcla(cBase, cPanza, ss(0.49, 0.535, m)); if (parte === "pata" && p[1] < pata * 0.45) c = cBase; }
    else if (D.marca === "pecho") { if (Math.cos(a) < -0.3 && (parte === "cuerpo" || parte === "cuello")) c = mezcla(cBase, cPanza, ss(-0.3, -0.75, Math.cos(a))); if (parte === "pata" && tipo === "huemul") c = mezcla(cBase, cPanza, 0.25 * ss(0.3, 0.1, p[1] / pata)); }
    else if (parte === "cuerpo" || parte === "cuello") c = mezcla(cBase, cPanza, ss(-0.2, -0.9, Math.cos(a)) * 0.6);
    if (tipo === "gato" && iCol < 2 && Math.cos(a) > -0.35) c = mezcla(c, cOsc, 0.62 * ss(0.55, 0.8, Math.sin((parte === "pata" || parte === "cola" ? p[1] : p[0]) * 74 + 2.5 * fbm(p[0] * 6, p[2] * 9, sd))) * ss(-0.35, 0.1, Math.cos(a))); // atigrado
    if (o.expresivo && parte === "pata" && p[1] < pata * 0.3) c = mezcla(cPanza, c, ss(pata * 0.2, pata * 0.3, p[1])); // calcetines
    if (parte === "pata" && tipo === "caballo" && p[1] < pata * 0.42 && iCol === 0) c = mezcla(cOsc, cBase, ss(pata * 0.36, pata * 0.44, p[1]));
    if (parte === "pata" && tipo === "oveja" && cOsc[0] < 100) c = mezcla(cOsc, cBase, ss(pata * 0.6, pata * 0.95, p[1])); // oveja de cara negra: patas negras
    if ((parte === "cuerpo" || parte === "cuello") && !lana) c = mezcla(c, c.map((q) => q * 0.82), ss(0.75, 1, Math.cos(a)) * 0.6); // raya del lomo más oscura
    return c.map((q) => q * var1(p));
  };
  const oscurece = (c, k) => c.map((q) => q * k);
  const PT = [], ruidoLana = lana ? (x2, y2, z2) => (D.lanaAmp ?? 0.045) * 0.5 * (2 * (0.68 * vn(x2 * 5.5 + z2 * 3, y2 * 5.5 - z2 * 4, sd) + 0.32 * vn(x2 * 11 - z2 * 5, y2 * 11 + z2 * 7, sd + 4)) - 1) : null;

  // ---- tronco: anca → lomo → cruz → pecho, con bultos de hombro y muslo (en el hueso del tórax, que respira)
  const ta = D.talle ?? 0.2, pz = D.panza, cr = D.cruz ?? 0.04;
  const ptsT = [[-L * 0.74, rh * 0.2, 0, rw * 0.1, rh * 0.1, rh * 0.1], [-L * 0.66, rh * 0.16, 0, rw * 0.62, rh * 0.72, rh * 0.8], [-L * 0.47, rh * 0.12, 0, rw * 0.95, rh * 0.92, rh * 0.95],
    [-L * 0.2, rh * 0.03, 0, rw * 0.95, rh * 0.88, rh * (0.96 - 0.22 * ta) * pz], [L * 0.08, 0, 0, rw, rh * 0.9, rh * 1.03 * pz], [L * 0.36, rh * 0.06, 0, rw * 0.92, rh * (0.95 + cr), rh * 1.06],
    [L * 0.58, rh * 0.08, 0, rw * 0.7, rh * 0.86, rh * 0.95], [L * 0.7, rh * 0.08, 0, rw * 0.12, rh * 0.15, rh * 0.15]];
  const bultos = (t, a, c) => { const u = c[0] / L, am = a > Math.PI ? 2 * Math.PI - a : a;
    return 1 + 0.11 * G(u, 0.34, 0.12) * G(am, 0.66 * Math.PI, 0.34) + 0.11 * G(u, -0.46, 0.15) * G(am, 0.5 * Math.PI, 0.4); };
  const colCuerpo = (t, a, p) => oscurece(pinta(p, a, "cuerpo"), 1 - 0.12 * ss(0.3, 0.95, -Math.cos(a)));

  // ---- huesos del cuello y la cabeza
  const [cl, cAng, cr0, cr1, curvaN = 0, cresta = 0, plano = 0.9] = D.cuello, ca = (cAng * Math.PI) / 180, cuello = new THREE.Bone(); cuello.position.set(L * 0.5, yc + rh * 0.42, 0); cu.add(cuello);
  const dx = Math.cos(ca), dy = Math.sin(ca), nxD = -dy, nyD = dx; // n: lado dorsal (crin)
  const pN = (s, w, top, bot) => { const off = curvaN * Math.sin(Math.PI * E.clamp01(s)) * cl; return [dx * cl * s + nxD * off, dy * cl * s + nyD * off, 0, w * plano, top, bot]; };
  const rm = (cr0 + cr1) / 2;
  const ptsN = [pN(-0.4, Math.min(cr0 * 1.4, rw * 0.68 / plano), cr0 * 1.3, cr0 * 1.6), pN(0, Math.min(cr0 * 1.08, rw * 0.62 / plano), cr0 * 1.12 * (1 + cresta * 0.25), cr0 * 1.3), pN(0.45, rm, rm * (1 + cresta), rm * 0.98), pN(0.82, cr1, cr1 * (1 + cresta * 0.55), cr1 * 1.02), pN(1.04, cr1 * 0.82, cr1 * 0.85, cr1 * 0.9)];
  const atN = curvaCR(ptsN);
  const cabeza = new THREE.Bone(); cabeza.position.set(dx * cl, dy * cl, 0); cuello.add(cabeza);
  const [hl, hr, hoc, hAng, mej = 0.1, morro = 1, frente = 0] = D.cabeza, ha = (hAng * Math.PI) / 180, cabRot = new THREE.Bone(); cabRot.rotation.z = ha; cabeza.add(cabRot);
  const cara = tipo === "oveja" || D.marca === "guanaco" ? cOsc : cBase;
  const ptsH = [[-hr * 0.88, hr * 0.12, 0, hr * 0.25], [-hr * 0.56, hr * 0.14, 0, hr * 0.8, hr * 0.85, hr * 0.86], [-hr * 0.12, hr * 0.1, 0, hr * 0.95, hr * (0.95 + frente * 0.5), hr * (0.95 + mej)],
    [hl * 0.25, hr * 0.02, 0, hr * 0.88, hr * (0.82 + frente), hr * (0.9 + mej * 0.7)], [hl * 0.52, -hr * 0.08, 0, hr * hoc * 0.98, hr * hoc * 0.86, hr * hoc * 1.0],
    [hl * 0.8, -hr * 0.13, 0, hr * hoc * morro, hr * hoc * 0.86, hr * hoc * 0.98], [hl * 0.97, -hr * 0.15, 0, hr * hoc * morro * 0.92, hr * hoc * 0.74, hr * hoc * 0.86],
    [hl * 1.04, -hr * 0.16, 0, hr * hoc * 0.55, hr * hoc * 0.45, hr * hoc * 0.5], [hl * 1.065, -hr * 0.16, 0, hr * 0.05]];
  const atH = curvaCR(ptsH);
  const colCara = (t, a, p) => { let c = tipo === "oveja" || D.marca === "guanaco" ? mezcla(cara, cBase, ss(0.22, 0.0, t) * 0.7) : pinta([p[0] + 9, p[1] + 9, p[2]], a, "cara");
    if (tipo === "vaca" && t > 0.76) c = mezcla(c, [222, 160, 150], ss(0.76, 0.84, t)); if (tipo === "vaca" && Math.cos(a) > 0.5 && t > 0.2 && t < 0.8 && iCol !== 2) c = mezcla(c, [250, 248, 242], 0.85); // testuz blanca
    if (tipo === "caballo" && t > 0.22 && Math.cos(a) > 0.6 && Math.abs(p[2]) < hr * 0.28) c = [240, 236, 228]; // lucero
    const hoK = { caballo: 0.55, huemul: 0.45, llama: 0.78, alpaca: 0.8, guanaco: 0.7, perro: 0.85 }[tipo]; if (hoK) c = mezcla(c, c.map((q) => q * hoK), ss(0.84, 0.95, t)); // hocico
    if (o.expresivo) { const ab = -Math.cos(a), hz = Math.abs(Math.sin(a)); c = tipo === "gato" ? mezcla(c, cPanza, Math.max(ss(0.5, 0.66, t) * ss(-0.75, -0.2, ab), ss(0.35, 0.6, ab) * 0.95)) : mezcla(cBase, cPanza, Math.max(ss(0.5, 0.68, t) * ss(-0.9, -0.35, ab), ss(0.3, 0.6, ab) * ss(0.2, 0.4, t), ss(0.26, 0.12, hz) * ss(0.1, 0.25, t) * ss(0, -0.4, ab))); }
    const k = 1 - 0.16 * ss(0.5, 0.1, t) * ss(-0.2, -0.85, Math.cos(a)); return c.map((q) => q * k * (0.95 + 0.1 * vn(p[0] * 30, p[1] * 30, sd))); };

  // ---- huesos de las patas: hombro/cadera (lg) → rodilla/corvejón (rod) → menudillo (pie)
  const [fK, fH, fF] = D.prop ?? [0.42, 0.5, 0.12], H = pata, yT = yc + rh * 0.05, rP = Math.max(0.028, rw * 0.15) * (D.grosor ?? 1), Y = (y) => y - yT;
  const patas = [], cPezuna = tipo === "vaca" ? [40, 34, 30] : tipo === "caballo" ? (iCol === 2 ? [96, 86, 74] : [46, 40, 36]) : [44, 38, 34];
  const colPata = (sz) => (t, a, P3) => { const yA = P3[1]; let c = pinta(P3, a, "pata"); const wB = ss(yBel - 0.03 * rh, yBel + 0.18 * rh, yA); if (wB > 0) c = mezcla(c, pinta(P3, Math.atan2(Math.abs(P3[2]) / rw, (yA - yc) / rh), "cuerpo"), wB);
    const adentro = Math.max(0, -Math.sin(a) * sz); return oscurece(c, 1 - 0.1 * adentro); };
  const piernas = [];
  for (const [del, pxB] of [[1, L * 0.36], [0, -L * 0.46 + 0.05 * H]]) for (const sz of [-1, 1]) {
    const lg = new THREE.Bone(); lg.position.set(pxB, yT, sz * rw * 0.4); cu.add(lg);
    const j = H * (del ? fK : fH), fY = H * fF, e = Math.max(yBel, j + 0.18 * H);
    const up = del ? [[rP * 0.6, Y(yc + rh * 0.25), 0, rw * 0.26, rh * 0.36, rh * 0.34], [rP * 0.3, Y(e + rh * 0.12), 0, rP * 1.45, rP * 2.1, rP * 2.4],
      [0, Y(E.lerp(e, j, 0.28)), 0, rP * 1.35, rP * 1.6, rP * 1.75], [0, Y(E.lerp(e, j, 0.78)), 0, rP * 1.12, rP * 1.12, rP * 1.02], [0, Y(j), 0, rP * 1.08, rP * 1.2, rP * 1.0]]
      : [[0, Y(yc + rh * 0.3), 0, rw * 0.28, rh * 0.42, rh * 0.5], [H * 0.07, Y(e + rh * 0.1), 0, rP * 1.6, rP * 2.1, rP * 3.0], [-H * 0.02, Y(E.lerp(e, j, 0.45)), 0, rP * 1.3, rP * 1.15, rP * 1.8],
        [-H * 0.08, Y(E.lerp(e, j, 0.84)), 0, rP * 0.95, rP * 0.85, rP * 1.05], [-H * 0.1, Y(j), 0, rP * 1.0, rP * 0.95, rP * 1.32]];
    const kx = up[4][0], rod = new THREE.Bone(); rod.position.set(kx, Y(j), 0); lg.add(rod);
    const dj = j - fY, lo = [[0, rP * 0.45, 0, rP * 1.04, rP * 1.15, del ? rP * 1.0 : rP * 1.3], [0, -dj * 0.22, 0, rP * 0.8, rP * 0.78, rP * 0.85], [0, -dj * 0.76, 0, rP * 0.8, rP * 0.78, rP * 0.86],
      [-rP * 0.06, -dj, 0, rP * 0.98, rP * 0.92, rP * 1.22], [rP * 0.12, -dj - rP * 0.5, 0, rP * 0.72]];
    const pie = new THREE.Bone(); pie.position.set(-rP * 0.02, -dj, 0); rod.add(pie);
    const pz2 = D.pezuna, cH = pz2 === "casco" ? Math.min(fY * 0.62, rP * 1.45) : pz2 === "partido" ? Math.min(fY * 0.6, rP * 1.3) : pz2 === "dos" ? Math.min(fY * 0.55, rP * 1.15) : rP * 0.7;
    const inc = pz2 === "camello" ? 0.95 : pz2 === "pata" ? 0.8 : 0.62, hx2 = (fY - cH) * inc;
    const cuart = [[0, rP * 0.2, 0, rP * 0.85], [hx2 * 0.5, -(fY - cH) * 0.5, 0, rP * 0.72], [hx2, -(fY - cH), 0, rP * 0.78], [hx2 * 1.05, -(fY - cH) - rP * 0.3, 0, rP * 0.7]];
    piernas.push({ del, sz, pxB, lg, rod, pie, up, lo, cuart, cH, hx2, fY, pz2 });
    patas.push({ lg, rod, pie, del, sz });
  }
  // ---- hueso de la cola
  const [tl, tr, tTipo, tAng] = D.cola, cola = new THREE.Bone(); cola.position.set(-L * 0.68, yc + rh * 0.25, 0); cu.add(cola);
  const tA = (tAng * Math.PI) / 180, tdx = -Math.cos(tA), tdy = Math.sin(tA);

  // ======== cuerpo de una sola pieza: partes → campo → malla con piel ========
  gr.updateMatrixWorld(true);
  const S = rw / 0.3; // escala de las uniones según el tamaño del animal
  PT.push(parteTubo(ptsT, torax, 30, { p: 2.4, forma: bultos, ruido: ruidoLana, kJ: 0.02, col: colCuerpo, nombre: "tronco" }));
  PT.push(parteTubo(ptsN, cuello, 16, { ruido: lana && tipo !== "oveja" ? ruidoLana : null, kJ: 0.09 * S, col: (t, a, p) => oscurece(pinta(p, a, "cuello"), 1 - 0.1 * ss(0.85, 1, t) * ss(0, -0.8, Math.cos(a))), nombre: "cuello" }));
  PT.push(parteTubo(ptsH, cabRot, 22, { kJ: 0.45 * hr, col: (t, a, P3) => colCara(t, a, V3(P3).applyMatrix4(new THREE.Matrix4().copy(cabRot.matrixWorld).invert()).toArray()), sesgo: -0.004, nombre: "cabeza" }));
  if (D.lanuda) { const at = curvaCR(ptsT), L2 = [], L3 = [], L4 = [];
    for (let i = 0; i < 300; i++) { const t = 0.06 + 0.88 * rr(), a = (rr() - 0.5) * 4.3, c = at(t), rv = Math.cos(a) > 0 ? c[4] : c[5], r0 = 0.06 + 0.035 * rr();
      L2.push([c[0], c[1] + Math.cos(a) * rv * 0.92, Math.sin(a) * c[3] * 0.92, r0 * 1.15, r0 * 0.95, r0 * 1.05]); }
    for (let i = 0; i < 40; i++) { const t = 0.0 + 0.42 * rr(), a = (rr() - 0.5) * 4, p = surf(atN, t, a, -0.02), r0 = 0.04 + 0.02 * rr(); L3.push([p[0], p[1], p[2], r0, r0, r0]); }
    for (let i = 0; i < 14; i++) { const t = 0.04 + 0.2 * rr(), a = (rr() - 0.5) * 2.2, p = surf(atH, t, a, -0.012), r0 = 0.03 + 0.012 * rr(); L4.push([p[0], p[1], p[2], r0, r0 * 0.9, r0]); }
    const colLana = (t, a, p) => oscurece(pinta(p, Math.atan2(p[2] / rw, (p[1] - yc) / rh), "cuerpo"), 1 - 0.15 * ss(yc - 0.2 * rh, yc - rh, p[1]));
    PT.push(parteElip(L2, torax, { kJ: 0.03, kIn: 0.022, col: colLana, nombre: "lana" }));
    PT.push(parteElip(L3, cuello, { kJ: 0.03, kIn: 0.02, col: colLana, nombre: "lanaCuello" }));
    PT.push(parteElip(L4, cabRot, { kJ: 0.02, kIn: 0.016, col: () => cBase.map((q) => q * 0.97), nombre: "lanaCabeza" })); }
  if (D.copete) { const L4 = []; for (let i = 0; i < 34; i++) { const t = 0.1 + 0.3 * rr(), a = (rr() - 0.5) * 2.0, p = surf(atH, t, a, -0.006), r0 = 0.022 + 0.01 * rr(); L4.push([p[0], p[1], p[2], r0, r0 * 0.9, r0]); }
    PT.push(parteElip(L4, cabRot, { kJ: 0.015, kIn: 0.014, col: () => cBase.map((q) => q * 0.98), nombre: "copete" })); }
  if (D.ubre) PT.push(parteElip([[-L * 0.3, -rh * 1.0, 0, 0.19, 0.11, 0.16]], torax, { kJ: 0.06, col: () => [232, 180, 166], nombre: "ubre" }));
  // cola de carne (no la de pelos del caballo)
  if (tTipo !== "crin") { const pts = tTipo === "pompon" ? [[0, 0, 0, tr * 0.8], [tdx * tl * 0.35, tdy * tl * 0.35, 0, tr * 1.25], [tdx * tl * 0.75, tdy * tl * 0.75 - 0.04, 0, tr * 1.1], [tdx * tl, tdy * tl - 0.08, 0, tr * 0.4]]
      : tTipo === "rulo" ? [[0, 0, 0, tr * 1.3], [-0.08, 0.1, 0, tr * 1.2], [-0.06, 0.24, 0, tr * 1.1], [0.04, 0.3, 0, tr * 0.9], [0.1, 0.24, 0, tr * 0.5]]
      : tTipo === "vaca" ? [[0, 0, 0, tr * 1.6], [tdx * tl * 0.1, tdy * tl * 0.1, 0, tr], [tdx * tl * 0.2 - 0.02, -tl * 0.55, 0, tr * 0.8], [tdx * tl * 0.2, -tl * 0.85, 0, tr * 0.7], [tdx * tl * 0.2, -tl * 0.88, 0, tr * 0.5]]
      : tTipo === "larga" ? [[0, 0, 0, tr * 1.2], [tdx * tl * 0.5 - 0.05, tdy * tl * 0.35, 0, tr], [tdx * tl * 0.75 - 0.05, tdy * tl * 0.75, 0, tr * 0.95], [tdx * tl * 0.6, tdy * tl * 1.05, 0, tr * 0.9], [tdx * tl * 0.35, tdy * tl * 1.12, 0, tr * 0.6]]
      : [[0, 0, 0, tr], [tdx * tl * 0.6, tdy * tl * 0.6, 0, tr * 1.2], [tdx * tl, tdy * tl, 0, tr * 0.5]];
    PT.push(parteTubo(pts, cola, 12, { kJ: 0.6 * tr + 0.01, ruido: lana ? ruidoLana : null, col: (t, a, p) => tTipo === "rulo" ? mezcla(pinta(p, a, "cola"), cPanza, ss(0.6, 1, t)) : pinta(p, a, "cola"), nombre: "cola" })); }
  else PT.push(parteTubo([[0, 0, 0, 0.06], [-0.12, -0.08, 0, 0.07], [-0.2, -0.22, 0, 0.05]], cola, 8, { kJ: 0.05, col: () => cOsc, nombre: "colaBase" }));
  for (const q of piernas) { const cP = colPata(q.sz);
    PT.push(parteTubo(q.up, q.lg, 14, { kJ: 1.15 * rP, col: cP, sesgo: 0.006, nombre: "muslo" }));
    PT.push(parteTubo(q.lo, q.rod, 12, { kJ: 0.45 * rP, col: cP, nombre: "cana" }));
    PT.push(parteTubo(q.cuart, q.pie, 6, { kJ: 0.35 * rP, col: cP, nombre: "cuartilla" }));
    const ex = q.hx2, ey = -q.fY;
    if (q.pz2 === "camello") PT.push(parteElip([[ex + rP * 0.85, ey + rP * 0.62, -rP * 0.46, rP * 1.1, rP * 0.55, rP * 0.6], [ex + rP * 0.85, ey + rP * 0.62, rP * 0.46, rP * 1.1, rP * 0.55, rP * 0.6]], q.pie, { kJ: 0.3 * rP, kIn: 0.3 * rP, col: cP, nombre: "dedos" }));
    else if (q.pz2 === "pata" && tipo === "gato" && o.expresivo) PT.push(parteElip([[ex + rP * 0.55, ey + rP * 0.95, 0, rP * 1.75, rP * 1.15, rP * 1.5], ...[-1, 0, 1].map((d) => [ex + rP * (1.75 - 0.2 * Math.abs(d)), ey + rP * 0.72, d * rP * 0.72, rP * 0.62, rP * 0.62, rP * 0.52])], q.pie, { kJ: 0.4 * rP, kIn: 0.3 * rP, col: () => cPanza, nombre: "pata" })); // guante redondo
    else if (q.pz2 === "pata") PT.push(parteElip([[ex + rP * 0.5, ey + rP * 0.55, 0, rP * 1.6, rP * 0.7, rP * 1.15], ...[-1.5, -0.5, 0.5, 1.5].map((d) => [ex + rP * (1.45 - 0.12 * Math.abs(d)), ey + rP * 0.4, d * rP * 0.5, rP * 0.5, rP * 0.38, rP * 0.4])], q.pie, { kJ: 0.3 * rP, kIn: 0.25 * rP, col: cP, nombre: "pata" })); }
  const huesos = [cu, torax, cuello, cabeza, cabRot, cola, ...patas.flatMap((q) => [q.lg, q.rod, q.pie])];
  const h = E.clamp(rw * 0.042, 0.0065, 0.013);
  const cuerpo = cuerpoUnico(PT, huesos, h, matPiel(D.pelo), 0.05 * S);
  gr.add(cuerpo); gr.updateMatrixWorld(true); cuerpo.bind(new THREE.Skeleton(huesos));

  // ======== piezas que de verdad van aparte: ojos, orejas, cuernos, cascos, crin, pompones ========
  // crin del caballo: manto de mechones que cae a un lado (+z), con borde de puntas desparejas
  if (D.crin) { const cc = cOsc, nS = 44, nA = 9, pos = [], uv = [], col = [], idx = [];
    for (let i = 0; i <= nS; i++) { const t = 0.12 + 0.82 * (i / nS), lock = Math.abs(Math.sin(i * 0.9 + sd)), aMax = Math.PI * (0.3 + 0.1 * lock + 0.06 * fbm(i * 0.4, 1, sd)) * (1 - 0.25 * ss(0.85, 0.96, t));
      for (let j = 0; j <= nA; j++) { const v = j / nA, a = -0.12 + (aMax + 0.12) * v, p = surf(atN, t, a, 0.02 + 0.03 * (1 - v) * (1 - v));
        pos.push(...p); uv.push(v * 1.6, t * 6); col.push(...lin(cc.map((q) => q * (0.85 + 0.25 * v) * (0.9 + 0.2 * h2(i, 3, sd))))); } }
    for (let i = 0; i < nS; i++) for (let j = 0; j < nA; j++) { const a = i * (nA + 1) + j, b = a + 1, c = a + nA + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    malla(g, mat("animCrin2", () => { const t = PELO.largo(); return std({ map: t.map, bumpMap: t.bump, bumpScale: 1.2, vertexColors: true, roughness: 0.7, side: THREE.DoubleSide }); }), cuello);
    for (let i = 0; i < 10; i++) { const t = 0.15 + i * 0.08, p = surf(atN, t, -0.2, 0.018); const m = bolaC(0.035, cc.map((q) => q * 0.9), cuello, p[0], p[1], p[2], 1.6, 0.7, 0.6, mat("animCrinB", () => { const tt = PELO.largo(); return std({ map: tt.map, bumpMap: tt.bump, bumpScale: 1.2, vertexColors: true, roughness: 0.7 }); })); m.rotation.z = ca + 1.2; } }
  // ojos sobre la superficie de la cabeza, mirando hacia afuera: blanco, iris, pupila, brillo, párpado y pestañas
  const ojos = [], mOjo = mat("animOjo2", () => std({ color: "#1a120e", roughness: 0.1 })), mIris = mat("animIris2", () => std({ color: "#3a2416", roughness: 0.2 })), mBr = mat("animBrillo", () => new THREE.MeshBasicMaterial({ color: "#ffffff", fog: false }));
  const tOjo = tEnX(atH, hl * (o.expresivo ? (tipo === "gato" ? 0.3 : 0.25) : 0.12)), aOjo = Math.PI * (o.expresivo ? (tipo === "gato" ? 0.27 : 0.25) : D.ojo ?? 0.4), er = hr * (tipo === "caballo" || tipo === "vaca" ? 0.25 : 0.29) * (o.ojos ?? 1), mIr = o.iris ? matLiso(o.iris, 0.15) : mIris, pupilas = [];
  for (const sz of [-1, 1]) { const pc = atH(tOjo), ps = surf(atH, tOjo, sz > 0 ? aOjo : 2 * Math.PI - aOjo, -er * 0.3); let d = [ps[0] - pc[0], ps[1] - pc[1], ps[2] - pc[2]]; const dl = Math.hypot(...d); d = d.map((q) => q / dl); if (o.expresivo) { d = tipo === "gato" ? [0.88, 0.1, 0.42 * sz] : [0.82, 0.12, 0.52 * sz]; const e = er * (tipo === "gato" ? 0.22 : 0.05); ps[0] += d[0] * e; ps[2] += d[2] * e; }
    const og = new THREE.Group(); og.position.set(...ps); og.rotation.order = "YXZ"; og.rotation.set(-Math.asin(E.clamp(d[1], -1, 1)) * 0.6 , Math.atan2(d[0], d[2]), 0); cabRot.add(og);
    const bl = malla(new THREE.SphereGeometry(er, 16, 12), matLiso("#f4f0e8", 0.3), og, false); bl.scale.set(1.15, 1, 0.55);
    const iris = malla(new THREE.SphereGeometry(er * 0.8, 16, 12), mIr, og, false); iris.scale.set(1.0, 1.0, 0.5); iris.position.set(er * 0.1 * sz, 0, er * 0.2);
    const pup = malla(new THREE.SphereGeometry(er * 0.5, 14, 10), mOjo, og, false); pup.scale.set(1, 1, 0.45); pup.position.set(er * 0.12 * sz, 0, er * 0.38);
    const br = malla(new THREE.SphereGeometry(er * 0.2, 8, 6), mBr, og, false); br.position.set(er * 0.3 * sz, er * 0.3, er * 0.6); br.userData.nd = "hide";
    const pg = new THREE.SphereGeometry(er * 1.14, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.3); colorear(pg, cara.map((q) => q * 0.92));
    const par = malla(pg, mC, og); par.position.set(0, er * 0.42, -er * 0.12); par.scale.set(1.12, 0.55, 0.66);
    if (D.pestanas) for (let k = 0; k < 4; k++) { const ps2 = malla(new THREE.CylinderGeometry(er * 0.03, er * 0.05, er * 0.42, 4), matLiso("#1c1410", 0.8), og, false); const u = (k - 1.5) / 1.5;
      ps2.position.set(u * er * 0.85 * sz, er * 0.62, er * 0.32); ps2.rotation.set(0.6, 0, -u * 0.55 * sz - 0.25 * sz); ps2.userData.nd = "hide"; }
    pupilas.push([iris, pup, br, iris.position.clone(), pup.position.clone(), br.position.clone()]); ojos.push(og); }
  // cara que actúa (o.expresivo, perro y gato): mandíbula que se abre, lengua, colmillos y cejas
  let mand = null; const cejas = [], parpados = [];
  if (o.expresivo) { const g1 = tipo === "gato" ? 0.9 : 1, cP = tipo === "perro" ? mezcla(cBase, cPanza, 0.75) : cPanza;
    mand = new THREE.Group(); mand.position.set(hl * 0.36, -hr * 0.36, 0); cabRot.add(mand);
    const jaw = new THREE.SphereGeometry(1, 28, 18); colorear(jaw, cP); const J = malla(jaw, mC, mand); J.scale.set(hl * 0.33, hr * 0.17, hr * hoc * 0.8 * g1); J.position.set(hl * 0.29, -hr * 0.1, 0);
    const enc = malla(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), matLiso("#7a2230", 0.4), mand, false); enc.scale.set(hl * 0.295, hr * 0.055, hr * hoc * 0.66 * g1); enc.position.set(hl * 0.29, -hr * 0.035, 0);
    const le = malla(new THREE.SphereGeometry(1, 24, 14), matLiso("#ee7f92", 0.3), mand, false); le.scale.set(hl * 0.25, hr * 0.06, hr * hoc * 0.46 * g1); le.position.set(hl * 0.31, hr * 0.03, 0);
    const pal = malla(new THREE.SphereGeometry(1, 24, 14), matLiso("#4a1420", 0.5), cabRot, false); pal.scale.set(hl * 0.27, hr * 0.16, hr * hoc * 0.62 * g1); pal.position.set(hl * 0.62, -hr * 0.47, 0); mand.userData.pal = pal;
    for (const sz of [-1, 1]) { const c = malla(new THREE.ConeGeometry(hr * 0.045, hr * 0.2, 10), matLiso("#fffaf0", 0.25), mand, false); c.position.set(hl * 0.5, hr * 0.06, sz * hr * hoc * 0.42); const d = malla(new THREE.ConeGeometry(hr * 0.05, hr * 0.24, 10), matLiso("#fffaf0", 0.25), pal, false); d.scale.set(1 / (hl * 0.27), 1 / (hr * 0.16), 1 / (hr * hoc * 0.62)); d.position.set(0.72, -0.75, sz * 0.62); d.rotation.x = Math.PI; }
    for (const [k, q] of ojos.entries()) { const sz = k ? 1 : -1, c = new THREE.SphereGeometry(1, 18, 12); colorear(c, tipo === "gato" ? cOsc : mezcla(cPanza, [255, 246, 224], 0.4)); const pv = new THREE.Group(); pv.position.copy(q.position); pv.rotation.copy(q.rotation); cabRot.add(pv); const m = malla(c, mC, pv, false); m.scale.set(er * 0.62, er * 0.19, er * 0.3); m.position.set(0, er * 0.95, er * 0.34); cejas.push([m, sz]);
      // ojo cerrado de verdad: párpado redondo del color de la cara y una línea curva gruesa (se ve con cierra > 0.7)
      const pc = new THREE.Group(); pc.position.copy(q.position); pc.rotation.copy(q.rotation); pc.visible = false; cabRot.add(pc); const lg = new THREE.SphereGeometry(er, 28, 20); colorear(lg, tipo === "gato" ? cBase : mezcla(cPanza, cBase, 0.18)); malla(lg, mC, pc, false).scale.set(1.15, 0.98, 0.6); const li = []; for (let i = 0; i <= 12; i++) { const a = -1 + i / 6, X = a * 0.86, Y = -0.05 - 0.36 * (1 - a * a); li.push(new THREE.Vector3(X * er, Y * er, er * 0.6 * Math.sqrt(Math.max(0.02, 1 - (X / 1.15) ** 2 - (Y / 0.98) ** 2)) + er * 0.02)); } malla(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(li), 28, er * 0.085, 8), matLiso("#1c120e", 0.6), pc, false); parpados.push(pc); } }
  // ollares, línea de la boca (y labio partido de los camélidos)
  const tN = 0.955, mNar = matLiso(tipo === "vaca" ? "#6a3c38" : "#1c1412", 0.4);
  for (const sz of [-1, 1]) { const p = surf(atH, tN, sz > 0 ? Math.PI * 0.32 : Math.PI * 1.68, 0.002); const na = malla(new THREE.SphereGeometry(hr * hoc * 0.2, 12, 8), mNar, cabRot, false);
    na.position.set(...p); na.scale.set(0.55, tipo === "caballo" ? 1.15 : 0.8, 0.75); na.rotation.set(0, 0, tipo === "caballo" ? -0.5 : -0.2); na.userData.nd = "hide"; }
  const mLab = matLiso("#24180f", 0.6);
  if (tipo === "perro" || tipo === "huemul" || tipo === "gato") { const nz = malla(new THREE.SphereGeometry(hr * hoc * (tipo === "gato" ? 0.34 : 0.56), 16, 12), matLiso(tipo === "gato" ? "#d8707a" : "#141010", 0.18), cabRot); nz.position.set(hl * (o.expresivo ? (tipo === "gato" ? 1.16 : 1.085) : 1.04), -hr * (o.expresivo ? 0.0 : 0.1), 0); nz.scale.set(0.75, 0.72, 1.05); }
  if (tipo === "gato") for (const sz of [-1, 1]) for (let i = 0; i < 3; i++) { const b = malla(new THREE.CylinderGeometry(0.0004, 0.0011, 0.11, 5).translate(0, 0.055, 0), matLiso("#fffdf4", 0.5), cabRot, false); b.position.set(hl * 0.92, -hr * (0.12 + 0.09 * i), sz * hr * 0.36); b.rotation.set(sz * (1.35 + 0.17 * i), 0, 0.35); b.userData.nd = "hide"; }
  for (const sz of [-1, 1]) { const pts = []; for (let i = 0; i <= 8; i++) { const t = 0.72 + 0.21 * (i / 8), a = Math.PI * (0.66 - 0.06 * (i / 8)); pts.push(new THREE.Vector3(...surf(atH, t, sz > 0 ? a : 2 * Math.PI - a, 0.004))); }
    const m = malla(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, hr * 0.022, 5), mLab, cabRot, false); m.userData.nd = "hide"; }
  if (D.labio) { const pts = [[0.95, 0], [0.985, 0], [1, 0], [0.985, Math.PI]].map(([t, a]) => new THREE.Vector3(...surf(atH, t, a, 0.004))); const m = malla(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 6, hr * 0.02, 5), mLab, cabRot, false); m.userData.nd = "hide"; }
  // orejas (con interior más oscuro o rosado)
  const caidas = tipo === "perro" && o.orejas === "caidas", [ol, ow, oTipo, oAng] = caidas ? [0.19, 0.085, "caida", 0] : D.oreja, orejas = []; // perro quiltro: { orejas: "caidas", collar: "#d8262e", lengua: true }
  if (o.lengua) { const le = malla(new THREE.SphereGeometry(1, 20, 14), matLiso("#e8788a", 0.35), cabRot); le.scale.set(hl * 0.2, hr * 0.06, hr * 0.26); le.position.set(hl * 0.84, -hr * 0.62, hr * 0.12); le.rotation.z = -1.0; }
  if (o.collar) { const co = new THREE.Group(); co.position.set(-hr * 0.12, -hr * 0.98, 0); co.rotation.order = "YZX"; co.rotation.z = -0.5; cabRot.add(co); const t = malla(new THREE.TorusGeometry(hr * 0.93, hr * 0.13, 12, 40).rotateX(Math.PI / 2), matLiso(o.collar, 0.5), co); t.scale.set(1.36, 1, 1.05); const pl = malla(new THREE.CylinderGeometry(hr * 0.24, hr * 0.24, hr * 0.06, 24).rotateZ(Math.PI / 2), matLiso("#f2c14a", 0.2), co); pl.position.set(hr * 1.4, -hr * 0.26, 0); gr.userData.collar = co; }
  for (const sz of [-1, 1]) { const op = new THREE.Group(); op.position.set(-hr * 0.18, hr * 0.7, sz * hr * 0.5); cabRot.add(op);
    const g = new THREE.SphereGeometry(1, 12, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let px = p.getX(i) * ow, py = (p.getY(i) + 1) * ol / 2, pz = p.getZ(i) * ow * 0.35; const v = py / ol; px *= 1 - 0.55 * v * v; if (oTipo === "banana") px += ow * (0.6 * v * v - 0.3 * v * v * v); pz -= ow * 0.25 * (1 - Math.abs(p.getX(i))) * (p.getZ(i) > 0 ? 1 : 0) * 0.8; p.setXYZ(i, px, py, pz); }
    if (tipo === "gato") for (let i = 0; i < p.count; i++) { const v = E.clamp01(p.getY(i) / ol); p.setX(i, p.getX(i) * 0.55); p.setZ(i, p.getZ(i) * (3.2 - 2.9 * v)); }
    g.computeVertexNormals(); colorear(g, caidas ? cOsc : cara); malla(g, mC, op);
    const gi = g.clone(); gi.scale(0.62, 0.84, 0.45); colorear(gi, tipo === "vaca" || tipo === "oveja" || tipo === "perro" || tipo === "gato" ? [196, 130, 120] : cOsc.map((q) => q * 0.55)); const inn = malla(gi, mC, op, false); if (tipo === "gato") inn.position.set(ow * 0.3, ol * 0.05, 0); else inn.position.set(0, ol * 0.06, sz * ow * 0.16);
    const base = oTipo === "caida" ? [sz * 2.55, 0, 0.1] : oTipo === "horiz" ? [sz * 1.35, 0, 0.2] : oTipo === "banana" ? [sz * 0.18, 0, -0.1] : [sz * 0.35, 0, -0.15];
    op.rotation.set(base[0], base[1], base[2] + (oAng * Math.PI) / 180 - ha); op.userData.base = op.rotation.clone(); orejas.push(op);
    if (o.adornos && tipo === "llama") { const cols = ["#e2453c", "#f4c430", "#3d8fd6", "#e85fa0", "#3fae5a"]; for (let k = 0; k < 3; k++) { const cc = cols[(sd + k + (sz > 0 ? 2 : 0)) % 5], b = bola(0.026 + 0.006 * k, cc, op, 0, ol * (0.3 + 0.2 * k), sz * 0.012, 1, 1, 1, 0.95); b.material = mat("animPompon" + cc, () => { const t = PELO.lana(); return std({ color: cc, map: t.map, bumpMap: t.bump, bumpScale: 1.5, roughness: 1 }); }); }
      const lazo = malla(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 4), matLiso(cols[(sd + 1) % 5], 0.9), op, false); lazo.position.set(0.02, ol * 0.28, sz * 0.02); lazo.rotation.z = 0.5; }
  }
  if (tipo === "caballo") { const mm = mat("animCrinB", () => { const tt = PELO.largo(); return std({ map: tt.map, bumpMap: tt.bump, bumpScale: 1.2, vertexColors: true, roughness: 0.7 }); }); // tupé
    for (let i = 0; i < 4; i++) { const p = surf(atH, 0.13 + i * 0.03, (i - 1.5) * 0.18, 0.012); const m = bolaC(0.05, cOsc.map((q) => q * (0.9 + 0.08 * i)), cabRot, p[0] + 0.03, p[1], p[2], 1.5, 0.42, 0.5, mm); m.rotation.z = -0.5 - 0.15 * i; } }
  if (D.cuernos) for (const sz of [-1, 1]) { const g = tubo([[0, 0, 0, 0.035], [0.02, 0.05, sz * 0.06, 0.028], [0.08, 0.1, sz * 0.1, 0.018], [0.14, 0.12, sz * 0.1, 0.006]], 8, 8, (t) => mezcla([236, 226, 200], [60, 50, 44], ss(0.6, 1, t)));
    const m = malla(g, mat("animCuerno", () => std({ vertexColors: true, roughness: 0.45 })), cabRot); m.position.set(-hr * 0.3, hr * 0.74, sz * hr * 0.42); }
  if (D.astas && o.astas !== false) for (const sz of [-1, 1]) { const mA = mat("animAsta", () => std({ color: "#8a7458", roughness: 0.8 }));
    const g1 = tubo([[0, 0, 0, 0.025], [0.02, 0.15, sz * 0.05, 0.02], [0.08, 0.3, sz * 0.09, 0.014], [0.12, 0.4, sz * 0.1, 0.006]], 8, 7); const a1 = malla(g1, mA, cabRot); a1.position.set(-hr * 0.25, hr * 0.8, sz * hr * 0.35);
    const g2 = tubo([[0, 0, 0, 0.014], [0.08, 0.08, sz * 0.02, 0.01], [0.15, 0.12, sz * 0.03, 0.005]], 6, 6); const a2 = malla(g2, mA, a1); a2.position.set(0.03, 0.18, sz * 0.06); }
  // cascos, pezuñas partidas con espolones, uñas de camélido y garras de perro
  for (const q of piernas) { const ex = q.hx2, ey = -q.fY, pie = q.pie, pz2 = q.pz2, cH = q.cH;
    if (pz2 === "casco") { const m = malla(cascoGeo(rP * 1.3, cH, cPezuna, cPezuna.map((v) => v * 1.4)), matVC(0.45), pie); m.position.set(ex + rP * 0.2, ey, 0); }
    else if (pz2 === "partido" || pz2 === "dos") { const gP = cascoGeo(rP * (pz2 === "partido" ? 1.12 : 0.98), cH, cPezuna, cPezuna.map((v) => v * 1.35));
      for (const d of [-1, 1]) { const m = malla(gP, matVC(0.45), pie); m.position.set(ex + rP * 0.25, ey, d * rP * 0.5); m.scale.set(1.2, 1, 0.48); }
      for (const d of [-1, 1]) bolaC(rP * 0.26, cPezuna, pie, -rP * 0.55, ey + cH + (q.fY - cH) * 0.55, d * rP * 0.35, 1, 1.2, 0.8, matVC(0.5)); }
    else if (pz2 === "camello") { bolaC(rP * 1.05, [70, 60, 54], pie, ex + rP * 0.6, ey + rP * 0.22, 0, 1.75, 0.36, 1.3, matVC(0.8));
      for (const d of [-1, 1]) { const u = malla(new THREE.ConeGeometry(rP * 0.3, rP * 0.8, 8), matLiso("#2a201a", 0.35), pie); u.position.set(ex + rP * 1.95, ey + rP * 0.5, d * rP * 0.48); u.rotation.z = -Math.PI / 2 - 0.55; u.scale.z = 0.8; } }
    else if (!(tipo === "gato" && o.expresivo)) for (const d of [-1.5, -0.5, 0.5, 1.5]) { const u = malla(new THREE.ConeGeometry(rP * 0.13, rP * 0.38, 6), matLiso("#2a201c", 0.4), pie); u.position.set(ex + rP * (2.0 - 0.12 * Math.abs(d)), ey + rP * 0.22, d * rP * 0.5); u.rotation.z = -Math.PI / 2 - 0.4; u.userData.nd = "hide"; } }
  if (D.ubre) for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) { const t = malla(new THREE.CylinderGeometry(0.018, 0.014, 0.07, 6), matLiso("#d99a8c", 0.5), torax); t.position.set(-L * 0.3 + a * 0.06, -rh * 1.0 - 0.12, b * 0.06); }
  // cola de pelos del caballo y borla de la vaca
  if (tTipo === "crin") { const cc = colH(cOsc), mCr = mat("animCrinCola" + cc, () => { const t = PELO.largo(); return std({ color: cc, map: t.map, bumpMap: t.bump, bumpScale: 1.4, roughness: 0.75 }); });
    for (let i = 0; i < 11; i++) { const sp = (i - 5) * 0.016, g = tubo([[-0.15, -0.1, sp, 0.035], [-0.24 - 0.04 * rr(), -0.35, sp * 1.5, 0.045], [-0.26 - 0.06 * rr(), -tl * 0.75, sp * 2.2, 0.035], [-0.22 - 0.08 * rr(), -tl * (0.92 + 0.1 * rr()), sp * 2.6, 0.008]], 10, 6); malla(g, mCr, cola); } }
  else if (tTipo === "vaca") { const pom = bola(0.06, colH(cOsc.map((q) => q * 0.6)), cola, tdx * tl * 0.2, -tl * 0.95, 0, 0.8, 1.6, 0.8, 0.9); pom.material = mat("animPompon" + cOsc, () => { const t = PELO.largo(); return std({ color: colC(cOsc.map((q) => q * 0.6)), map: t.map, bumpMap: t.bump, bumpScale: 1.5 }); }); }

  // ---- movimiento (puro en función del cuadro). Pisadas de referencia: apoyo con el pie plantado (giro lineal hacia atrás)
  //      y vuelo con rodilla, corvejón y cuartilla doblados; el cuerpo baja cuando dos patas apoyan en los extremos.
  const base = { cu: cu.position.y }, frec = (modo, v = 1) => (PASOS[modo]?.sp ?? 0) * v * (0.9 / (pata + 0.1)) / (2 * Math.PI); // ciclos por cuadro
  gr.userData.vel = (modo, v = 1) => { const P = PASOS[modo]; if (!P) return 0; return (2 * Math.sin(P.A) * yT / P.duty) * frec(modo, v) * gr.scale.x; };
  if (o.expresivo) E.CABEZAS.push({ o: cabRot, p: [hl * 0.45, 0, 0], r: hr * 1.25 });
  gr.userData.huesos = { cabeza: cabRot, manoDer: patas.find((q) => q.del && q.sz > 0).pie, manoIzq: patas.find((q) => q.del && q.sz < 0).pie, cola, hl, hr };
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
    const resp = 1 + 0.012 * Math.sin(f * 0.11 + sd); torax.scale.set(1, resp, resp);
    const baja = m.baja ?? (modo === "come" ? 1 : 0), giro = m.giro ?? (modo === "mira" ? 0.6 : 0.2 * Math.sin(f * 0.017 + sd * 2) * (P ? 0.3 : 1));
    const nod = !P ? 0.02 * Math.sin(f * 0.05 + sd) : modo === "galopa" ? 0.1 * Math.sin(c2 - 0.4) : (tipo === "caballo" || tipo === "vaca" || tipo === "huemul" ? 0.055 : 0.025) * Math.sin(2 * c2 - 0.5);
    cuello.rotation.z = -baja * (ca + 0.55) + nod;
    cabeza.rotation.set(0, giro, -baja * 0.55 - nod * 0.6 + (modo === "come" ? 0.08 * Math.sin(f * 0.5) : 0));
    const parp = ((f + sd * 37) % 97 + 97) % 97 < 4; ojos.forEach((q) => q.scale.set(1, parp ? 0.12 : 1, 1));
    orejas.forEach((q, i) => { const b = q.userData.base, tic = Math.max(0, Math.sin(f * 0.07 + sd * 3 + i * 1.3) - 0.85) * 4; q.rotation.set(b.x + tic * 0.25 * (i ? 1 : -1), b.y, b.z - tic * 0.2 + (P ? 0.04 * Math.sin(2 * c2 - 1.2) : 0)); });
    // actuación: { ladra 0..1, orejas -1 (gachas) .. 1 (paradas), cola -1 (entre las patas) .. 1 (feliz), ojos escala, mirada [lado, alto], ceja -1 (pena) .. 1 (enojo), cierra 0..1, sube rad (cabeza arriba),
    //   ladea rad, sentado 0..1, echado 0..1, pata 0..1 (levanta la mano derecha), pataY extra, tiembla 0..1 }
    const act = m, coArr = act.cola ?? null;
    if (act.sube) cabeza.rotation.z += act.sube; if (act.ladea) cabeza.rotation.x = act.ladea; if (gr.userData.collar) { gr.userData.collar.rotation.y = -0.75 * giro; const lz = cabeza.rotation.x; gr.userData.collar.rotation.x = -lz; const fi = Math.min(0, act.sube ?? 0), cx = -hr * 0.12, cy = -hr * 0.98 * Math.cos(lz); gr.userData.collar.rotation.z = -0.5 - fi; gr.userData.collar.position.set(cx * Math.cos(fi) + cy * Math.sin(fi), -cx * Math.sin(fi) + cy * Math.cos(fi), hr * 0.98 * Math.sin(lz)); } // el collar queda en el cuello aunque gire la cabeza
    if (mand) { const k = E.clamp01(act.ladra ?? 0); mand.rotation.z = -0.72 * k; mand.userData.pal.visible = k > 0.04; cabRot.rotation.z = ha + 0.16 * k; }
    if (act.ojos != null || act.cierra != null) ojos.forEach((q) => { const e0 = act.ojos ?? 1; q.scale.set(e0, e0 * (parp && !act.cierra ? 0.12 : Math.max(0.08, 1 - (act.cierra ?? 0))), 1 + (e0 - 1) * 0.5); });
    if (parpados.length) { const cz = (act.cierra ?? 0) > 0.7; parpados.forEach((q, i) => { q.visible = cz; q.scale.setScalar(act.ojos ?? 1); ojos[i].visible = !cz; }); }
    if (act.mirada) pupilas.forEach(([a, b, c, a0, b0, c0], k) => { const dx = act.mirada[0] * er * 0.34, dy = act.mirada[1] * er * 0.34; a.position.set(a0.x + dx, a0.y + dy, a0.z); b.position.set(b0.x + dx * 1.1, b0.y + dy * 1.1, b0.z); c.position.set(c0.x + dx, c0.y + dy, c0.z); });
    if (cejas.length) cejas.forEach(([q, sz]) => { const c = act.ceja ?? 0; q.rotation.z = -sz * c * 0.55; q.position.y = er * (0.95 + 0.16 * Math.abs(Math.min(0, c)) - 0.3 * Math.max(0, c)) * (act.ojos ?? 1); q.position.z = er * (0.3 + 0.2 * Math.max(0, c)); });
    if (act.orejas != null) orejas.forEach((q, i) => { const sz = i ? 1 : -1, b = q.userData.base, k = act.orejas; if (caidas) q.rotation.set(b.x - sz * (k > 0 ? 1.55 * k : 0.12 * k), b.y, b.z + (k < 0 ? 0.75 * -k : 0)); else q.rotation.set(b.x + sz * (k < 0 ? 0.95 * -k : 0), b.y, b.z + (k < 0 ? 0.7 * -k : 0)); });
    const se = act.sentado ?? 0, ec = act.echado ?? 0, pa = act.pata ?? 0;
    if (se || ec) { const th = 0.62 * se * (1 - ec), hx = L * 0.36, dyS = yT - (hx * Math.sin(th) + yT * Math.cos(th)); cu.rotation.z = th; cu.rotation.x = 0; cu.position.y = base.cu + dyS - ec * (yT - rh * 0.72 - rP * 0.4); cu.position.x = hx - (hx * Math.cos(th) - yT * Math.sin(th)); cuello.rotation.z -= th * 0.55;
      patas.forEach((q) => { if (q.del) { q.lg.rotation.z = E.lerp(-th, 1.42, ec); q.rod.rotation.z = 0; q.pie.rotation.z = 0; } else { const k = Math.max(se, ec); q.lg.rotation.z = E.lerp(0, 1.42, k) - th; q.rod.rotation.z = E.lerp(0, E.lerp(-1.42, -2.75, ec), k); q.pie.rotation.z = E.lerp(0, ec * 1.3, k); } }); } else cu.position.x = 0;
    if (pa) { const q = patas.find((z) => z.del && z.sz > 0); q.lg.rotation.z += pa * (1.25 + (act.pataY ?? 0)); q.rod.rotation.z -= pa * 0.75; }
    if (act.tiembla) { cu.rotation.x += 0.02 * act.tiembla * Math.sin(f * 2.7); cu.position.z = 0.006 * act.tiembla * Math.sin(f * 3.1); } else cu.position.z = 0;
    if (coArr != null) { const k = coArr; cola.rotation.set(k > 0 ? 0.75 * k * Math.sin(f * 0.75) : 0, 0, k < 0 ? 2.3 * -k : 0.12 * k); return; }
    cola.rotation.set(P ? 0.22 * Math.sin(c2 - 1.1) : 0.25 * Math.sin(f * 0.09 + sd), 0, P ? 0.1 * Math.sin(2 * c2 - 1.4) + (modo === "galopa" ? 0.25 : 0) : 0.05 * Math.sin(f * 0.05 + sd));
  };
  gr.position.set(x, o.y ?? 0, z); gr.rotation.y = o.yaw ?? 0; gr.scale.setScalar(o.s ?? 1);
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
