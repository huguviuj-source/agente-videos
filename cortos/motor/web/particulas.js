// Sistema de partículas general: chispas, brasas, humo, polvo, lluvia, nieve, pétalos, hojas, gotas, destellos, pasto y papelitos.
// Cada sistema es UNA malla con instancias; todo el movimiento va en el shader de vértices y depende solo del cuadro (sin estado).
// Uso:  import * as PT from "/motor/web/particulas.js";
//   const p = PT.particulas("chispas", { en: [0, 1, 0], f0: 40, dir: [1, 1, 0] });   // en build
//   p.anim(f);                                                                          // en frame, en cada cuadro
import * as E from "./engine.js";
import * as S from "./suelos.js";
const { THREE } = E;

/** valores de cada tipo. Tiempos en segundos (dur en cuadros), metros y m/s. modo: humo | luz | agua | nieve | solido.
 *  aire: llena la zona y cae desde arriba (en = centro del piso de la zona); si no, sale del punto `en` en un cono.
 *  suelo: "queda" (se posa) | "rebota" | "salpica" | null.  grano: parte de las partículas que son terrones que rebotan */
export const TIPOS = {
  chispas:   { modo: "luz", n: 150, dur: 5, vida: [0.35, 1.15], vel: [1.8, 6.5], cono: [0, 42], g: -9.8, roce: 0.9, tam: [0.013, 0.013], estela: 0.032, piso: "rebota", col: ["#ffa23c", "#ff7a1e", "#ff9430"], brillo: 6.5, zona: [0.04, 0.04, 0.04] },
  brasas:    { modo: "luz", n: 80, bucle: true, vida: [1.8, 4], vel: [0.5, 1.5], cono: [0, 22], g: 0.45, roce: 0.8, turb: 0.3, tam: [0.034, 0.022], estela: 0.006, col: ["#ff6a1a", "#ff4a10", "#ff8a2c"], brillo: 5, titila: 0.6, zona: [0.6, 0.1, 0.6] },
  humo:      { modo: "humo", n: 60, bucle: true, vida: [2.6, 4.6], vel: [0.7, 1.2], cono: [0, 12], g: 0.22, roce: 0.5, turb: 0.16, tam: [0.26, 1.4], giro: 0.5, col: ["#8f8a84", "#7d7974", "#a19c95"], op: 0.58, zona: [0.18, 0.05, 0.18] },
  polvo:     { modo: "humo", n: 90, dur: 5, vida: [0.7, 1.9], vel: [1.0, 3.6], cono: [48, 88], g: 0.12, roce: 3.0, turb: 0.06, tam: [0.16, 0.72], giro: 0.9, piso: "rebota", grano: 0.35, col: ["#c2a27a", "#b08e66", "#cfb48e"], op: 0.46, zona: [0.35, 0.03, 0.25] },
  lluvia:    { modo: "agua", aire: true, n: 1100, bucle: true, cae: 8.5, roce: 6, tam: [0.0055, 0.0055], estela: 0.034, piso: "salpica", col: ["#ffffff"], op: 0.6, zona: [9, 6, 9] },
  nieve:     { modo: "nieve", aire: true, n: 2200, bucle: true, cae: 0.95, roce: 3, turb: 0.28, tam: [0.036, 0.036], giro: 1, piso: "queda", reposo: 1, col: ["#ffffff"], op: 0.95, zona: [8, 5, 8] },
  petalos:   { modo: "solido", forma: 0, aire: true, n: 230, bucle: true, cae: 0.85, roce: 2.5, turb: 0.42, tam: [0.085, 0.085], asp: 0.82, giro: 1.3, vaiven: 1, curva: 0.9, piso: "queda", reposo: 4, col: ["#ffc4d6", "#ffb0c8", "#ffe2ea", "#ff9dbc"], zona: [6, 4, 6] },
  hojas:     { modo: "solido", forma: 1, aire: true, n: 130, bucle: true, cae: 1.15, roce: 2.2, turb: 0.55, tam: [0.15, 0.15], asp: 0.72, giro: 1.6, vaiven: 1, curva: 0.55, piso: "queda", reposo: 6, col: ["#d8862a", "#b8481e", "#e2b03a", "#8a5a26"], zona: [6, 4, 6] },
  gotas:     { modo: "agua", n: 240, dur: 4, vida: [1.4, 1.6], vel: [1.4, 4.6], cono: [4, 40], g: -9.8, roce: 0.5, tam: [0.021, 0.021], estela: 0.012, piso: "salpica", col: ["#ffffff"], op: 0.8, zona: [0.3, 0.02, 0.2] },
  destellos: { modo: "luz", aire: true, vuela: true, n: 110, bucle: true, vida: [2.5, 5], g: 0, roce: 1, turb: 0.28, tam: [0.02, 0.02], col: ["#ffe9a8", "#ffd27a", "#fff6da"], brillo: 5, titila: 0.8, halo: 1, zona: [3.5, 2.6, 3] },
  pasto:     { modo: "solido", forma: 2, n: 150, dur: 2, vida: [1.8, 2.6], vel: [1.6, 5], cono: [5, 52], g: -9.8, roce: 1.3, tam: [0.16, 0.16], asp: 0.15, giro: 9, curva: 0.5, piso: "queda", grano: 0.35, col: ["#7fb043", "#9cc85a", "#5f8c30", "#b9d67c"], colGrano: "#43372a", zona: [0.18, 0.02, 0.18] },
  papelitos: { modo: "solido", forma: 3, aire: true, n: 520, bucle: true, cae: 1.25, roce: 2.4, turb: 0.35, tam: [0.11, 0.11], asp: 0.6, giro: 6, curva: 0.35, piso: "queda", reposo: 6, col: ["#ff4a5a", "#ffd23a", "#4ac0ff", "#7ae06a"], zona: [7, 5, 6] },
};

/** ruido que empalma (R grueso, G fino): cada partícula lo muestrea en otro lugar, así no hay dos iguales */
let RUIDO = null;
const ruido = () => { if (RUIDO) return RUIDO; const n = 128, d = new Uint8Array(n * n * 4), { fbmT } = S.util; for (let i = 0; i < n * n; i++) { const u = (i % n) / n, v = Math.floor(i / n) / n; d[i * 4] = 255 * fbmT(u, v, 4, 4, 71); d[i * 4 + 1] = 255 * fbmT(u, v, 9, 3, 72); d[i * 4 + 3] = 255; }
  RUIDO = new THREE.DataTexture(d, n, n); RUIDO.wrapS = RUIDO.wrapT = THREE.RepeatWrapping; RUIDO.magFilter = THREE.LinearFilter; RUIDO.minFilter = THREE.LinearMipmapLinearFilter; RUIDO.generateMipmaps = true; RUIDO.needsUpdate = true; return RUIDO; };

const VERT = `
attribute vec4 aA, aB; varying vec2 vP; varying vec4 vC, vR; varying vec3 vN; varying float vU, vH, vG, vS, vF;
uniform float uT, uAbs, uDur, uG, uK, uTurb, uGiro, uSuelo, uGrano, uEstela, uCurva, uAsp, uAlto, uRaf, uTitila; uniform vec2 uVida, uVel, uTam, uCono, uFog; uniform vec3 uEn, uZona, uEje, uViento, uCol[4], uColG;
vec3 p0, v0; float g, k, T0; vec4 A, B;
float raf(float t){ return -cos(1.3 * t) / 1.3 - 0.5 * cos(3.1 * t + 1.0) / 3.1; } // integral de la ráfaga
vec3 lugar(float a){ float e = (1.0 - exp(-k * a)) / k; vec3 vt = uViento + vec3(0.0, g / k, 0.0);
  vec3 p = p0 + vt * a + (v0 - vt) * e + uViento * uRaf * (raf(T0 + a) - raf(T0)) * (1.0 - exp(-k * a));
  float q = uTurb * smoothstep(0.0, 1.2, a) * (1.0 - vG); vec3 w = 1.1 + 1.3 * B.xyz;
  vec3 d = vec3(sin(a * w.x + 6.3 * B.y) + 0.5 * sin(a * w.z * 2.3 + 6.3 * A.x), 0.6 * sin(a * w.y * 1.4 + 6.3 * B.x), cos(a * w.z + 6.3 * B.w) + 0.5 * sin(a * w.y * 2.1 + 6.3 * A.z));
  #ifdef CAE
    d.y = 0.0;
  #endif
  return p + q * d; }
mat2 giro(float a){ float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
void main(){
  float L = mix(uVida.x, uVida.y, aB.x), nac, c = 0.0;
  #ifdef BUCLE
    float tt = uT - aB.w * L; c = floor(tt / L); nac = c * L + aB.w * L; bool ve = c >= 0.0 && nac <= uDur;
  #else
    nac = aB.w * aB.w * uDur; bool ve = uT >= nac && uT <= nac + L;
  #endif
  float a = uT - nac; A = fract(aA + c * vec4(0.7549, 0.5698, 0.8192, 0.6711)); B = fract(aB + c * vec4(0.6180, 0.4656, 0.8567, 0.7245)); T0 = uAbs - a;
  vU = clamp(a / L, 0.0, 1.0); vG = step(aB.z, uGrano); vS = -1.0; vR = vec4(A.x, B.y, A.z, B.x); g = mix(uG, -9.8, vG); k = max(0.02, mix(uK, 0.6, vG));
  #ifdef AIRE
    p0 = uEn + vec3((A.x - 0.5) * uZona.x, uZona.y, (A.z - 0.5) * uZona.z); v0 = vec3(uViento.x, g / k, uViento.z);
    #ifndef CAE
      p0.y = uEn.y + A.y * uZona.y;
    #endif
  #else
    p0 = uEn + (A.xyz - 0.5) * uZona; float ct = cos(mix(uCono.x, uCono.y, sqrt(B.y))), st = sqrt(1.0 - ct * ct), ph = 6.2832 * A.w;
    vec3 ex = normalize(abs(uEje.y) < 0.95 ? cross(uEje, vec3(0.0, 1.0, 0.0)) : cross(uEje, vec3(1.0, 0.0, 0.0))), ez = cross(ex, uEje);
    v0 = (uEje * ct + (ex * cos(ph) + ez * sin(ph)) * st) * mix(uVel.x, uVel.y, B.z * B.z * 0.5 + B.z * 0.5);
    if (vG > 0.5) v0 = v0 * 0.75 + vec3(0.0, 1.6 * A.y + 0.5, 0.0);
  #endif
  // choque con el suelo: se busca el instante en que y(t) = suelo
  float tc = 1e6; vec3 p, v;
  #ifdef SUELO
    if (lugar(L).y < uSuelo) { float lo = 0.0, hi = L; for (int i = 0; i < 11; i++) { float m = 0.5 * (lo + hi); if (lugar(m).y > uSuelo) lo = m; else hi = m; } tc = hi; }
  #endif
  float ta = min(a, tc), dp = max(0.0, a - tc); p = lugar(ta); v = (p - lugar(max(0.0, ta - 0.01))) / max(0.001, min(ta, 0.01));
  if (dp > 0.0) {
    p.y = uSuelo;
    #if SUELO == 3
      vS = dp / 0.24; if (vS > 1.0) ve = false;
    #else
      float reb = vG; 
      #if SUELO == 2
        reb = 1.0;
      #endif
      #if SUELO == 1
        p.y += 0.004 + 0.012 * A.w;
      #endif
      if (reb > 0.5) { float vy = max(0.0, -v.y) * (0.28 + 0.25 * B.z), r = dp; vec2 vh = v.xz * 0.55; v = vec3(0.0); // dos rebotes y queda quieta
        for (int i = 0; i < 2; i++) { float d = vy / 4.9, s = min(r, d); p.xz += vh * s; if (r < d) { p.y += vy * r - 4.9 * r * r; v = vec3(vh.x, vy - 9.8 * r, vh.y); r = 0.0; break; } r -= d; vy *= 0.35; vh *= 0.5; } }
    #endif
  }
  float al = 1.0;
  #ifdef AIRE
    vec2 zz = uZona.xz, q2 = mod(p.xz - uEn.xz + 0.5 * zz, zz) - 0.5 * zz; p.xz = uEn.xz + q2; vec2 bo = (0.5 * zz - abs(q2)) / zz; al = smoothstep(0.0, 0.06, min(bo.x, bo.y)); // el viento da la vuelta a la zona
  #endif
  float cre = 1.0 - (1.0 - vU) * (1.0 - vU), tam = mix(uTam.x, uTam.y, cre) * (0.6 + 0.8 * A.w); vec2 q = position.xy; vP = q * 2.0;
  int ic = int(floor(aB.y * 3.999)); vC.rgb = mix(uCol[ic], uColG * (0.7 + 0.6 * A.w), vG);
  vN = vec3(0.0, 1.0, 0.0); vec3 des = vec3(0.0);
  #if MODO == 0
    al *= smoothstep(0.0, 0.05, vU) * pow(1.0 - vU, 1.3); vP = giro(6.28 * aB.z + uGiro * a * (A.x - 0.5) * 2.0) * vP;
    if (vG > 0.5) { tam = 0.014 + 0.026 * A.w * A.w; al = 1.0 - smoothstep(0.75, 1.0, vU); }
    #ifdef SUELO
      else p.y = max(p.y, uSuelo + 0.22 * tam);
    #endif
  #elif MODO == 3
    al *= smoothstep(0.0, 0.04, vU) * (1.0 - smoothstep(0.88, 1.0, vU)); tam *= mix(0.6, 1.0, A.y);
  #elif MODO == 4
    al *= 1.0 - smoothstep(0.9, 1.0, vU);
    if (vG > 0.5) tam = 0.014 + 0.04 * A.w * A.w;
  #elif MODO == 1
    al *= smoothstep(0.0, 0.05, vU) * (1.0 - smoothstep(0.35, 1.0, vU)); al *= 1.0 - uTitila * (0.5 + 0.5 * sin(uAbs * (5.0 + 9.0 * A.x) + 40.0 * A.z)); 
  #endif
  #if MODO == 2 && !defined(AIRE)
    tam *= 0.45 + 1.5 * B.x * B.x * B.x; // muchas gotitas y pocas gotas grandes
  #endif
  vec4 mv;
  #if MODO == 4
    if (vG < 0.5) { // piezas planas que giran en 3D: vaivén de péndulo (hojas, pétalos) o vueltas completas
      float s = tam, po = smoothstep(0.0, 0.14, dp), yaw = 6.28 * A.y + uGiro * (A.x - 0.5) * 1.6 * ta; vec3 m = vec3(q.x * s * uAsp, uCurva * s * (q.y * q.y + 0.6 * q.x * q.x) - 0.1 * s, q.y * s);
      vN = normalize(vec3(-1.2 * uCurva * q.x, 1.0, -2.0 * uCurva * q.y));
      #ifdef VAIVEN
        float ax = 1.0 * sin(ta * (1.1 + 1.3 * B.x) * 1.6 + 6.3 * B.y) * (1.0 - po) + 0.5 * (B.z - 0.5), az = 0.9 * sin(ta * (1.1 + 1.3 * B.z) * 1.4 + 6.3 * B.w) * (1.0 - po);
      #else
        float ax = 6.28 * B.x + uGiro * (0.5 + A.w) * ta, az = 6.28 * B.y + uGiro * 0.3 * (B.z - 0.5) * ta; ax = mix(ax, floor(ax / 3.1416 + 0.5) * 3.1416 + 0.2 * (B.z - 0.5), po); az = mix(az, floor(az / 3.1416 + 0.5) * 3.1416, po);
      #endif
      mat2 gx = giro(ax), gz = giro(az), gy = giro(yaw); m.yz = gx * m.yz; vN.yz = gx * vN.yz; m.xy = gz * m.xy; vN.xy = gz * vN.xy; m.xz = gy * m.xz; vN.xz = gy * vN.xz; if (dp > 0.0) m.y = max(m.y, 0.0); p += m;
      mv = modelViewMatrix * vec4(p, 1.0); }
    else { p.y += 0.4 * tam * step(0.0001, dp); mv = modelViewMatrix * vec4(p, 1.0); mv.xy += giro(6.28 * B.x + 8.0 * ta) * q * tam; }
  #else
    mv = modelViewMatrix * vec4(p, 1.0); float px = 2.0 * max(0.1, -mv.z) / (projectionMatrix[1][1] * uAlto), t0 = tam; tam = max(tam, 1.5 * px); al *= pow(t0 / tam, 0.7); // nunca más fina que un píxel y medio
    #if MODO == 2
      if (vS >= 0.0) { float w = (0.05 + 0.075 * A.w) * (uTam.x > 0.01 ? 1.3 : 1.0); mv.xy += vec2(q.x * w * 1.6, (q.y + 0.42) * w); al = 1.0 - vS * vS; }
      else
    #endif
    { vec2 d = (modelViewMatrix * vec4(v, 0.0)).xy; float l = length(d), e = l * uEstela * smoothstep(0.0, 0.06, a);
      if (uEstela > 0.0 && l > 0.001) { d /= l; mv.xy += d * ((q.x - 0.5) * (e + tam) + 0.5 * tam) + vec2(-d.y, d.x) * q.y * tam; vF = tam / (e + tam); }
      else { vF = 1.0; mv.xy += q * tam * (uTitila > 0.0 && uEstela == 0.0 ? 4.0 : 1.0); } }
  #endif
  vH = ((inverse(viewMatrix) * mv).y - uSuelo) / max(0.02, tam); 
  float dc = -mv.z; al *= smoothstep(0.2, 0.7, dc); vC.a = ve ? al : 0.0; vU = clamp(vU, 0.0, 1.0);
  gl_Position = ve && vC.a > 0.002 ? projectionMatrix * mv : vec4(2.0, 2.0, 2.0, 1.0);
}`;
const FRAG = `
uniform sampler2D uRuido; uniform vec3 uSol, uSolDir, uSolV, uCielo, uPiso, uFogC; uniform vec2 uFog; uniform float uOp, uBrillo, uHalo; uniform vec3 uFarolC;
varying vec2 vP; varying vec4 vC, vR; varying vec3 vN; varying float vU, vH, vG, vS, vF;
vec3 pieza(vec3 al, vec3 n){ if (!gl_FrontFacing) n = -n; float d = dot(n, uSolDir); return al * (uSol * (max(d, 0.0) + 0.7 * max(-d, 0.0)) + 1.25 * mix(uPiso, uCielo, 0.5 + 0.5 * n.y) + uFarolC * 0.5); }
vec4 terron(float r){ float n = texture2D(uRuido, vP * 0.2 + vR.xy).r, a = 1.0 - smoothstep(0.6, 0.72, r + (n - 0.5) * 1.5); vec3 nv = normalize(vec3(vP, 0.8)); return vec4(vC.rgb * (0.7 + 0.6 * n) * (uSol * max(0.0, dot(nv, uSolV)) + mix(uPiso, uCielo, 0.5 + 0.5 * nv.y) + uFarolC * 0.4), a); }
void main(){
  float r = length(vP), a = 0.0, ad = 0.0; vec3 c = vec3(0.0);
  #if MODO == 0
    if (vG > 0.5) { vec4 t = terron(r); c = t.rgb; a = t.a; }
    else { vec2 o = vR.xy * 7.0; vec2 dv = 0.12 * (texture2D(uRuido, vP * 0.16 + o.yx).rg - 0.5); // borde mordido por el ruido, distinto en cada una y cambia con la vida
      float n = texture2D(uRuido, vP * 0.17 + o + dv + vU * 0.10).r, m = texture2D(uRuido, vP * 0.3 + o.yx - vU * 0.16).g, h = n * 0.68 + m * 0.32;
      float de = (1.0 - r) * 1.25 + (h - 0.5) * 2.1 - 0.12 - 0.25 * vU; a = smoothstep(0.0, 0.85, de) * (1.0 - smoothstep(0.72, 1.0, r)) * uOp;
      a *= smoothstep(-0.02, 0.35, vH); // se funde con el suelo, sin corte recto
      float n2 = texture2D(uRuido, vP * 0.17 + o + dv + vU * 0.10 + uSolV.xy * 0.045).r, bul = clamp(0.5 + (n - n2) * 2.6, 0.0, 1.0); // relieve hacia el sol
      vec3 nv = normalize(vec3(vP * 0.9, 0.7)); float so = clamp(0.5 + 0.35 * dot(nv, uSolV) + (bul - 0.5) * 0.9, 0.0, 1.0), con = pow(max(0.0, -uSolV.z), 3.0);
      c = vC.rgb * (uSol * (0.15 + 0.75 * so + con * (1.0 - a) * 0.8) + mix(uPiso, uCielo, 0.6 + 0.4 * nv.y) + uFarolC * (0.5 + 0.5 * bul)); }
  #elif MODO == 1
    if (uHalo > 0.5) { r *= 4.0; float nu = exp(-r * r * 2.2), ha = exp(-r * 1.7) * 0.16 * (1.0 - smoothstep(3.0, 4.0, r)), cr = exp(-abs(vP.x) * 5.0 - abs(vP.y) * 90.0) + exp(-abs(vP.y) * 5.0 - abs(vP.x) * 90.0); c = vC.rgb * (nu + ha + 0.35 * cr * step(0.6, vR.y) * (1.0 - smoothstep(0.7, 1.0, r * 0.25))) * uBrillo; }
    else { float x = vP.x * 0.5 + 0.5, y = abs(vP.y), ca = smoothstep(0.0, 0.9, x) * (1.0 - smoothstep(1.0 - vF * 0.5, 1.0, x)), w = 1.0 - smoothstep(0.1, 1.0, y / mix(0.45, 1.0, x)); ca *= w;
      if (vF > 0.7) ca = exp(-r * r * 3.0) * (1.0 - smoothstep(0.8, 1.0, r));
      vec3 cal = mix(vC.rgb + vec3(0.2, 0.22, 0.1) * step(1e-3, 1.0 - vF), vC.rgb * vec3(1.0, 0.5, 0.3), smoothstep(0.0, 0.5, vU)); c = cal * uBrillo * mix(0.35, 1.0, x); a = ca; } // se enfría: blanca, amarilla, roja
    if (uHalo > 0.5) { a = 1.0; ad = 1.0; } else ad = 0.1; // tapa un poco lo de atrás: sobre un cielo claro sigue naranja
  #elif MODO == 2
    vec3 am = uCielo * 1.15 + uSol * 0.35 + uFarolC * 0.8;
    if (vS >= 0.0) { vec2 q = vec2(vP.x, vP.y * 0.5 + 0.42); float s = vS; // salpicadura: corona de gotitas y anillo en el suelo
      for (int i = 0; i < 5; i++) { float fi = float(i), an = fract(vR.x * 7.0 + fi * 0.37), sx = (fi - 2.0) * 0.36 + (an - 0.5) * 0.3, h = 0.5 + 0.45 * fract(an * 5.3); vec2 g = vec2(sx * (0.25 + 0.75 * s), 4.0 * h * s * (1.0 - s) * 0.85); a = max(a, 1.0 - smoothstep(0.03, 0.10, length((q - g) * vec2(1.6, 1.0)))); }
      float ra = 0.15 + 0.75 * s, e = length(vec2(q.x, q.y * 3.6)); a = max(a, 0.55 * (1.0 - smoothstep(0.0, 0.16, abs(e - ra))) * step(-0.25, q.y)); c = am * 1.5; a *= min(1.0, uOp * 1.4); }
    else { float x = vP.x * 0.5 + 0.5, y = abs(vP.y); if (vF > 0.3) { a = 1.0 - smoothstep(0.78, 1.0, r); vec3 nv = vec3(vP, sqrt(max(0.0, 1.0 - r * r))); float bo = smoothstep(0.35, 0.95, r) * smoothstep(0.35, 0.8, vF), es = pow(max(0.0, dot(normalize(nv + vec3(0.0, 0.0, 0.6)), normalize(uSolV + vec3(0.0, 0.0, 1.0)))), 40.0);
        c = mix(am * mix(0.55, 1.15, 0.5 - 0.5 * vP.y), am * 0.35, bo * 0.7) + uSol * es * 2.0; a *= uOp * mix(0.32, 0.85, max(bo, min(1.0, es * 2.0))); }
      else { a = (1.0 - smoothstep(0.2, 1.0, y)) * smoothstep(0.0, 0.45, x) * (1.0 - smoothstep(0.92, 1.0, x)) * uOp; c = am; } }
  #elif MODO == 3
    float n = texture2D(uRuido, vP * 0.14 + vR.xy).r; a = (1.0 - smoothstep(0.35, 0.95, r + (n - 0.5) * 0.7)) * uOp; vec3 nv = normalize(vec3(vP, 0.9)); c = vC.rgb * 1.15 * (uSol * (0.55 + 0.45 * dot(nv, uSolV)) + mix(uPiso, uCielo, 0.75 + 0.25 * nv.y) + uFarolC * 0.6);
  #else
    if (vG > 0.5) { vec4 t = terron(r); c = t.rgb; a = t.a; }
    else { vec2 q = vP; vec3 al = vC.rgb; float w = 0.0; float n = texture2D(uRuido, q * 0.13 + vR.xy).r;
      #if FORMA == 0
        float y = q.y * 0.5 + 0.5; w = 0.98 * pow(max(0.0, sin(3.1416 * pow(y, 0.72) * 0.93 + 0.12)), 0.7) - abs(q.x); w = min(w, (0.86 + 0.5 * abs(q.x) - q.y) * 1.2); al *= mix(vec3(0.95, 0.55, 0.66), vec3(1.05), smoothstep(0.0, 0.6, y)) * (0.92 + 0.16 * n) * (1.0 - 0.1 * smoothstep(0.75, 1.0, sin(q.x * 16.0 / (0.35 + y))));
      #elif FORMA == 1
        float ne = abs(q.x), an = atan(q.x, q.y + 0.35), y = q.y * 0.5 + 0.5; // la mitad tipo haya (óvalo con punta), la mitad tipo arce (lóbulos)
        if (vR.y < 0.5) { w = 0.62 * pow(max(0.0, sin(3.1416 * pow(clamp((y - 0.12) / 0.88, 0.0, 1.0), 0.8))), 0.85) * (1.0 + 0.025 * sin(q.y * 40.0)) - ne; }
        else { w = (0.62 + 0.36 * pow(abs(cos(an * 2.5)), 0.8) * (1.0 - 0.18 * abs(an)) + 0.025 * sin(an * 25.0)) * (1.0 - 0.45 * smoothstep(2.0, 3.1, abs(an))) - length(q - vec2(0.0, -0.25)); }
        w = max(w, min(0.045 - ne, 0.2 - q.y - 0.0) * step(-1.0, q.y)); float ve = min(ne * 1.6, abs(fract((q.y - ne * 0.9) * 3.2) - 0.5) * 0.9 + 0.02); al *= (0.72 + 0.6 * n) * mix(1.28, 0.95, smoothstep(0.02, 0.09, ve)); al = mix(al, al * vec3(0.6, 0.45, 0.35), smoothstep(0.18, 0.0, w));
      #elif FORMA == 2
        float y = q.y * 0.5 + 0.5; w = (0.95 * pow(1.0 - y, 0.55) + 0.05) - abs(q.x); al *= mix(0.65, 1.2, y) * (1.0 - 0.25 * smoothstep(0.25, 0.0, abs(q.x))); al = mix(vec3(0.75, 0.72, 0.5), al, smoothstep(0.0, 0.12, y));
      #else
        w = min(1.0 - abs(q.x), 1.0 - abs(q.y)); al *= 0.95 + 0.1 * n;
      #endif
      float an2 = max(fwidth(w), 0.01); a = smoothstep(-an2, an2, w); c = pieza(al, normalize(vN));
      #if FORMA == 3
        c += uSol * 0.35 * pow(abs(dot(normalize(vN), normalize(uSolDir + vec3(0.0, 0.4, 0.6)))), 24.0); // brillo de papel metálico al girar
      #endif
    }
  #endif
  a *= vC.a; float nf = clamp((1.0 / gl_FragCoord.w - uFog.x) / (uFog.y - uFog.x), 0.0, 1.0); c = mix(c, uFogC * (1.0 - ad), nf);
  #if MODO == 4
    if (a < 0.35) discard;
  #else
    if (a < 0.003) discard;
  #endif
  gl_FragColor = vec4(c * a, a * (1.0 - ad)); // alfa premultiplicado: 0 = suma de luz
}`;

let FAROLES = null;
const faroles = () => { if (!FAROLES) { FAROLES = []; E.root.traverse((o) => { if (o.isPointLight) FAROLES.push(o); }); } return FAROLES; };
const PL = new THREE.Vector3(), CP = new THREE.Vector3(), v3 = (v) => (Array.isArray(v) ? new THREE.Vector3(...v) : new THREE.Vector3(v ?? 0, 0, 0));
const GEO = {}, geo = (sol) => (GEO[+sol] ??= new THREE.PlaneGeometry(1, 1, sol ? 2 : 1, sol ? 2 : 1));
/** sistema de partículas de un `tipo` de TIPOS. En build; después G.anim(f) en cada cuadro.
 *  en [x, y, z]: punto de salida (o centro del piso de la zona en los que caen del aire) · zona [ancho, alto, largo] · n cantidad
 *  f0 cuadro en que empieza (los de `aire` sin f0 ya están cayendo) · dur cuadros en que nacen · dir hacia dónde salen · viento m/s (número en x, o [x, y, z])
 *  fuerza y tam multiplican lo normal del tipo (1) · color uno o hasta 4 · semilla · bucle sigue naciendo sin parar
 *  también se puede cambiar: vida [min, max] s, cono [min, max] grados, g, roce, turb, brillo, op, suelo (altura; null = sin suelo), rafaga 0..1, grano 0..1 */
export function particulas(tipo, o = {}) {
  const B = TIPOS[tipo]; if (!B) throw new Error(`particulas: no existe el tipo "${tipo}" (${Object.keys(TIPOS).join(", ")})`);
  const q = { turb: 0, giro: 0, estela: 0, curva: 0, asp: 1, grano: 0, op: 1, brillo: 1, titila: 0, halo: 0, ...B, ...o }, fu = o.fuerza ?? 1, kt = o.tam ?? 1, n = Math.max(1, Math.round(q.n)), en = o.en ?? [0, 0, 0], zona = q.zona, sinSuelo = !B.piso || o.suelo === null, cae = B.aire && !B.vuela;
  const g = cae ? -q.cae * fu * q.roce : q.g, tv = zona[1] / Math.max(0.05, q.cae * fu), vida = o.vida ?? (cae ? [tv * 1.02 + (q.reposo ?? 0.26), tv * 1.05 + (q.reposo ?? 0.26) * 1.5] : q.vida), bucle = o.bucle ?? !!B.bucle, f0 = o.f0 ?? (bucle && B.aire ? -1800 : 0), dur = o.dur ?? (bucle ? Infinity : B.dur ?? 6);
  const bg = geo(B.modo === "solido"), G = new THREE.InstancedBufferGeometry(), r = E.rng((o.semilla ?? 1) * 7919 + 101), a = new Float32Array(n * 4), b = new Float32Array(n * 4); for (let i = 0; i < 9; i++) r();
  for (let i = 0; i < n * 4; i++) { a[i] = r(); b[i] = r(); } if (bucle) for (let i = 0; i < n; i++) b[i * 4 + 3] = (i + b[i * 4 + 3]) / n; // nacimientos parejos
  G.index = bg.index; G.setAttribute("position", bg.attributes.position); G.setAttribute("aA", new THREE.InstancedBufferAttribute(a, 4)); G.setAttribute("aB", new THREE.InstancedBufferAttribute(b, 4)); G.instanceCount = n;
  const cols = [].concat(o.color ?? B.col), C = (i) => new THREE.Color(cols[i % cols.length]), rad = THREE.MathUtils.degToRad, U = (value) => ({ value }), modo = { humo: 0, luz: 1, agua: 2, nieve: 3, solido: 4 }[B.modo];
  const u = { uT: U(0), uAbs: U(0), uDur: U(Math.min(1e6, dur / E.FPS)), uG: U(g), uK: U(q.roce), uTurb: U(q.turb), uGiro: U(q.giro), uSuelo: U(o.suelo ?? (B.aire ? en[1] : 0)), uGrano: U(q.grano), uEstela: U(q.estela), uCurva: U(q.curva), uAsp: U(q.asp), uAlto: U(E.H), uRaf: U(q.rafaga ?? 0.6), uTitila: U(q.titila),
    uVida: U(new THREE.Vector2(...vida)), uVel: U(new THREE.Vector2(...(q.vel ?? [0, 0])).multiplyScalar(fu)), uTam: U(new THREE.Vector2(...B.tam).multiplyScalar(kt)), uCono: U(new THREE.Vector2(...(q.cono ?? [0, 0]).map(rad))), uFog: U(new THREE.Vector2(1, 1e4)), uEn: U(v3(en)), uZona: U(v3(zona)), uEje: U(v3(o.dir ?? [0, 1, 0]).normalize()), uViento: U(v3(o.viento)), uCol: U([C(0), C(1), C(2), C(3)]), uColG: U(new THREE.Color(B.colGrano ?? cols[0]).multiplyScalar(B.colGrano ? 1 : 0.5)),
    uRuido: U(ruido()), uSol: U(new THREE.Color()), uSolDir: U(new THREE.Vector3()), uSolV: U(new THREE.Vector3()), uCielo: U(new THREE.Color()), uPiso: U(new THREE.Color()), uFogC: U(new THREE.Color()), uOp: U(q.op), uBrillo: U(q.brillo), uHalo: U(q.halo), uFarolC: U(new THREE.Color()) };
  const defines = { MODO: modo, FORMA: B.forma ?? 0 }; if (bucle) defines.BUCLE = 1; if (B.aire) defines.AIRE = 1; if (cae) defines.CAE = 1; if (B.vaiven) defines.VAIVEN = 1; if (!sinSuelo) defines.SUELO = { queda: 1, rebota: 2, salpica: 3 }[B.piso];
  const m = new THREE.ShaderMaterial({ uniforms: u, defines, vertexShader: VERT.replace(/#if SUELO/g, "#if defined(SUELO) && SUELO"), fragmentShader: FRAG, transparent: true, premultipliedAlpha: true, depthWrite: modo === 4, side: THREE.DoubleSide, fog: false });
  const me = new THREE.Mesh(G, m); me.frustumCulled = false; me.userData.nd = "hide"; me.userData.u = u; me.castShadow = me.receiveShadow = false; me.renderOrder = modo === 4 ? 1.5 : modo === 0 ? 2 : 2.5; me.visible = false; E.root.add(me);
  // la luz se lee al dibujar: el sol, el cielo, la niebla y el farol o fuego que más alumbra ese lugar
  me.onBeforeRender = (_r, _s, cam) => { const pi = 1 / Math.PI, L = E.LIGHT; u.uSol.value.copy(E.sun.color).multiplyScalar(E.sun.intensity * pi); u.uCielo.value.copy(E.hemi.color).multiplyScalar(L.hemiI * pi); u.uPiso.value.copy(E.hemi.groundColor).multiplyScalar(L.hemiI * pi);
    u.uSolDir.value.copy(E.sun.position).sub(E.sun.target.position).normalize(); u.uSolV.value.copy(u.uSolDir.value).transformDirection(cam.matrixWorldInverse); const fo = E.scene.fog; if (fo) { u.uFogC.value.copy(fo.color); u.uFog.value.set(fo.near, fo.far); }
    let mx = 0; u.uFarolC.value.setRGB(0, 0, 0); CP.copy(u.uEn.value); if (!B.aire) CP.y += 0.5; for (const l of faroles()) { if (l.intensity <= 0) continue; let p = l, vis = true; while (p) { vis = vis && p.visible; p = p.parent; } if (!vis) continue; const d = Math.max(0.8, l.getWorldPosition(PL).distanceTo(CP)), k = l.intensity * pi / (d * d); if (k > mx) { mx = k; u.uFarolC.value.copy(l.color).multiplyScalar(Math.min(k, 2.5)); } } m.uniformsNeedUpdate = true; };
  const fin = dur + vida[1] * E.FPS;
  me.anim = (f) => { const t = f - f0; me.visible = t >= 0 && t <= fin; u.uT.value = t / E.FPS; u.uAbs.value = f / E.FPS; return me; };
  return me;
}
