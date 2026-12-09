// Kit 3D: personajes con cuerpo 3D (cara dibujada) y objetos chilenos para llenar escenas.
// Pensado para LOOK "suave" (luz suave + oclusión ambiental), funciona también en "toon".
import * as E from "./engine.js";
import "./suelos.js"; // registra árboles/arbustos con hojas para E.tree en el look suave
import { faceFront, SKIN, INK } from "./toonbase.js";
const { THREE, Pen } = E;
const V3 = THREE.Vector3, UP = new V3(0, 1, 0);

// ------------------------------------------------------------------ utilidades
const MAT = new Map();
/** material mate cacheado (en LOOK suave es estándar; en toon, toon) */
export const mate = (c, map = null, opts = {}) => E.toon(c, map, opts);
/** material de personaje: sombreado de dibujo (3 tonos), igual en los dos looks */
const CEL = (() => { const d = new Uint8Array([105, 175, 235, 255]); const t = new THREE.DataTexture(d, 4, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
export const cel = (c, map = null) => { const k = "cel" + c + (map ? map.uuid : ""); if (!MAT.has(k)) MAT.set(k, new THREE.MeshToonMaterial({ color: c, map, gradientMap: CEL })); return MAT.get(k); };
const flatMat = (c) => { const k = "flat" + c; if (!MAT.has(k)) MAT.set(k, new THREE.MeshBasicMaterial({ color: c })); return MAT.get(k); };
const shade = (hex, k) => E.shadeHex(hex, k);
/** coloca un cilindro (alto 1, centrado) entre A y B */
const seg = (m, A, B) => { const d = new V3().subVectors(B, A), L = Math.max(1e-4, d.length()); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(UP, d.divideScalar(L)); m.scale.set(1, L, 1); };
/** IK de 2 huesos: S hombro/cadera, T objetivo, a/b largos, hint hacia dónde se dobla. Devuelve [codo, mano] */
function ik2(S, T, a, b, hint) {
  const d = new V3().subVectors(T, S); let L = d.length();
  L = E.clamp(L, Math.abs(a - b) + 1e-3, (a + b) * 0.999);
  const dir = d.normalize(), cosA = (a * a + L * L - b * b) / (2 * a * L), sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
  const perp = hint.clone().sub(dir.clone().multiplyScalar(hint.dot(dir))); if (perp.lengthSq() < 1e-6) perp.set(0, 0, 1); perp.normalize();
  return [S.clone().addScaledVector(dir, a * cosA).addScaledVector(perp, a * sinA), S.clone().addScaledVector(dir, L)];
}

// ------------------------------------------------------------------ caras (textura sobre la cabeza)
const FACES = new Map();
function faceTex(expr, lid, look, skin, moustache, brim, hair) {
  const key = [expr, lid, look, skin, moustache, brim, hair?.c, hair?.k].join("|");
  if (FACES.has(key)) return FACES.get(key);
  const S = 512, cv = document.createElement("canvas"); cv.width = cv.height = S;
  const g = cv.getContext("2d"); g.fillStyle = skin; g.fillRect(0, 0, S, S);
  if (hair) { // pelo dibujado: mancha plana con borde de tinta (la nuca toma el color de los bordes)
    g.fillStyle = hair.c; g.strokeStyle = INK; g.lineWidth = 9; g.lineJoin = "round";
    g.beginPath();
    if (hair.k === "lado") { g.moveTo(0, 0); g.lineTo(S, 0); g.lineTo(S, S * 0.62); g.bezierCurveTo(S * 0.93, S * 0.6, S * 0.86, S * 0.48, S * 0.84, S * 0.36); g.bezierCurveTo(S * 0.7, S * 0.26, S * 0.45, S * 0.2, S * 0.12, S * 0.22); g.lineTo(0, S * 0.26); }
    else if (hair.k === "chasquilla") { g.moveTo(0, 0); g.lineTo(S, 0); g.lineTo(S, S * 0.3); for (let i = 0; i <= 8; i++) { const x = S - (i * S) / 8, y = S * (0.24 + (i % 2 ? 0.05 : 0)); g.lineTo(x, y); } g.lineTo(0, S * 0.3); }
    else { g.moveTo(0, 0); g.lineTo(S, 0); g.lineTo(S, S * 0.2); g.quadraticCurveTo(S / 2, S * 0.08, 0, S * 0.2); }
    g.closePath(); g.fill(); g.stroke();
    g.fillRect(0, 0, 3, S * 0.45); g.fillRect(S - 3, 0, 3, S * 0.45);
  }
  faceFront(new Pen(g), S / 2, S / 2 + 4, S * 1.38, expr, 0, look, lid, brim, skin, moustache, false);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  FACES.set(key, t); return t;
}
let HEADGEO = null;
/** esfera con UV plana desde el frente (la cara queda al frente, la nuca de color piel) */
function headGeo() {
  if (HEADGEO) return HEADGEO;
  const g = new THREE.SphereGeometry(1, 48, 32), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); uv.setXY(i, z > -0.15 ? 0.5 + 0.5 * x : (x >= 0 ? 0.999 : 0.001), 0.5 + 0.5 * y); }
  return (HEADGEO = g);
}
let BODYGEO = null;
/** cuerpo "poroto": más ancho abajo, hombros redondos. Alto 1, radio 1 */
function bodyGeo() {
  if (BODYGEO) return BODYGEO;
  const pts = [];
  for (let i = 0; i <= 32; i++) { const t = (i / 32) * Math.PI, y = (1 - Math.cos(t)) / 2, r = Math.sin(t) ** 0.85 * (1 + 0.16 * Math.cos(t)); pts.push(new THREE.Vector2(Math.max(0.001, r), y)); }
  return (BODYGEO = new THREE.LatheGeometry(pts, 40));
}
const CYL = new THREE.CylinderGeometry(1, 1, 1, 12), BALL = new THREE.SphereGeometry(1, 20, 14);

// ------------------------------------------------------------------ personaje 3D
/** dimensiones (escala 1): alto total ~1,95 m */
const D = { hip: 0.5, bodyY: 0.4, bodyH: 0.74, bodyR: 0.27, headA: 0.37, headB: 0.35, headC: 0.33, sh: 0.98, shX: 0.22, up: 0.27, low: 0.27, thigh: 0.27, shin: 0.26, limb: 0.024, arm: 0.034 };
const PRESET = {
  hang: (s) => [s * 0.36, 0.6, 0.06], hip: (s) => [s * 0.34, 0.72, -0.02], wave: (s) => [s * 0.64, 1.36, 0.22], up: (s) => [s * 0.4, 1.7, 0.16],
  point: (s) => [s * 0.7, 1.05, 0.4], hold: (s) => [s * 0.2, 0.84, 0.36], cross: (s) => [-s * 0.1, 0.86, 0.28], wheel: (s) => [s * 0.18, 0.92, 0.46],
  shrug: (s) => [s * 0.46, 0.98, 0.15], fist: (s) => [s * 0.28, 1.34, 0.24],
};

export class Monito {
  /** o: vestuario como en toonbase {jacket, pants, boots, hat, cap, hair, poncho, ponchoStripe, moustache, skin, vest}. seed: variación */
  constructor(o, seed = 1, s = 1) {
    this.o = o; this.seed = seed; this.s = s; this.skin = o.skin ?? "#f8f5ef";
    this.hairD = o.hat === "hair" || o.hairStyle ? { c: o.hair ?? "#5a3b2a", k: o.hairStyle ?? "lado" } : null;
    const g = (this.g = new THREE.Group()); g.scale.setScalar(s);
    const OL = 6.5, INKC = "#121014";
    const mk = (geo, mat, ol = OL) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; if (ol) E.withOutline(m, ol, INKC); return m; };
    // tronco (pivote en la cadera)
    this.torso = new THREE.Group(); this.torso.position.y = D.hip; g.add(this.torso);
    const jacket = cel(o.jacket), pants = cel(o.legs ?? "#1b1a1f"), boots = cel(o.boots ?? "#1b1a1f"), skinM = cel(this.skin);
    this.body = mk(bodyGeo(), jacket); this.body.scale.set(D.bodyR, D.bodyH, D.bodyR * 0.86); this.body.position.y = D.bodyY - D.hip; this.torso.add(this.body);
    if (o.poncho) {
      const t = E.ctex("poncho" + o.poncho + (o.ponchoStripe || ""), 64, 256, (c, w, h) => { c.fillStyle = o.poncho; c.fillRect(0, 0, w, h); if (o.ponchoStripe) { c.fillStyle = o.ponchoStripe; for (const y of [0.62, 0.74]) c.fillRect(0, h * y, w, h * 0.05); } }, false);
      const pts = []; for (let i = 0; i <= 16; i++) { const v = i / 16, y = 1 - 0.5 * v, r = Math.sin(Math.min(1, 0.25 + v) * Math.PI / 2) * (1.06 + 0.1 * v); pts.push(new THREE.Vector2(r, y)); }
      const pg = new THREE.LatheGeometry(pts.reverse(), 40); const pm = mk(pg, cel("#ffffff", t)); pm.scale.copy(this.body.scale).multiply(new V3(1.04, 1, 1.04)); pm.position.copy(this.body.position); this.torso.add(pm);
    }
    if (o.vest) { const vm = mk(bodyGeo(), cel(o.vest), 0); vm.scale.set(D.bodyR * 1.03, D.bodyH * 0.5, D.bodyR * 0.89); vm.position.y = D.bodyY - D.hip + D.bodyH * 0.38; this.torso.add(vm); }
    // cabeza
    this.neck = new THREE.Group(); this.neck.position.y = D.bodyY + D.bodyH * 0.86 - D.hip; this.torso.add(this.neck);
    this.faceMat = new THREE.MeshToonMaterial({ color: "#ffffff", map: faceTex("neutral", 0, 0, this.skin, o.moustache || null, false, this.hairD), gradientMap: CEL });
    this.head = mk(headGeo(), this.faceMat, 7.5); this.head.scale.set(D.headA, D.headB, D.headC); this.head.position.y = D.headB * 0.78; this.neck.add(this.head);
    this.brim = this.#hat(o, mk);
    // brazos y piernas
    this.arms = [-1, 1].map((side) => ({ side, up: mk(CYL, jacket, 4.5), low: mk(CYL, jacket, 4.5), el: mk(BALL, jacket, 0), hand: mk(BALL, skinM, 4) }));
    this.legs = [-1, 1].map((side) => ({ side, th: mk(CYL, pants, 0), sh: mk(CYL, pants, 0), kn: mk(BALL, pants, 0), foot: mk(BALL, boots, 4) }));
    for (const a of this.arms) { a.el.scale.setScalar(D.arm); a.hand.scale.setScalar(0.058); g.add(a.up, a.low, a.el, a.hand); }
    for (const l of this.legs) { l.kn.scale.setScalar(D.limb); l.foot.scale.set(0.07, 0.05, 0.115); g.add(l.th, l.sh, l.kn, l.foot); }
    this.blob = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#1a1020", transparent: true, opacity: 0.22, depthWrite: false }));
    this.blob.userData.nd = "hide"; this.blob.position.y = 0.015; g.add(this.blob);
    this.prop = null;
    E.add(g, E.root);
  }
  #hat(o, mk) {
    const n = this.neck, hy = D.headB * 0.78, c = o.cap ?? "#c0392b";
    const add = (m, y, sx = 1, sy = 1, sz = 1) => { m.position.y = hy + y; m.scale.set(sx, sy, sz); n.add(m); return m; };
    const rayas = o.capStripes ? E.ctex("rayas" + c + o.capStripes, 256, 64, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = o.capStripes; for (let x = 0; x < w; x += 22) g.fillRect(x, 0, 9, h); }, true) : null;
    const mate = (col) => cel(col, col === c ? rayas : null);
    const dome = (col, k = 1.07, cut = 0.5) => new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI * cut);
    switch (o.hat) {
      case "helmet": add(mk(dome(), mate(c)), D.headB * 0.28, D.headA * 1.08, D.headB * 0.8, D.headC * 1.1); add(mk(new THREE.CylinderGeometry(1, 1, 1, 32), mate(c)), D.headB * 0.3, D.headA * 1.26, 0.03, D.headC * 1.3); return true;
      case "cap": { add(mk(dome(), mate(c)), D.headB * 0.3, D.headA * 1.04, D.headB * 0.72, D.headC * 1.06); const v = add(mk(new THREE.CylinderGeometry(1, 1, 1, 24, 1, false, -Math.PI / 2, Math.PI), mate(shade(c, 0.85))), D.headB * 0.36, 0.26, 0.025, 0.22); v.position.z = D.headC * 0.9; v.rotation.x = 0.12; return true; }
      case "chupalla": { const straw = o.cap ?? "#d9b45a", A = D.headA; add(mk(new THREE.CylinderGeometry(A * 0.56, A * 0.64, 0.18, 28), mate(straw)), D.headB * 0.92, 1, 1, 1); add(mk(new THREE.CylinderGeometry(A * 0.655, A * 0.655, 0.05, 28), mate(o.band ?? "#2b2b2b"), 0), D.headB * 0.84, 1, 1, 1); add(mk(new THREE.CylinderGeometry(A * 1.55, A * 1.6, 0.03, 40), mate(straw)), D.headB * 0.78, 1, 1, 1); return true; }
      case "kepi": { const A = D.headA; add(mk(new THREE.CylinderGeometry(A * 0.98, A * 0.86, 0.2, 32), mate(c)), D.headB * 0.86, 1, 1, 1); add(mk(new THREE.CylinderGeometry(A * 0.87, A * 0.87, 0.06, 32), mate(o.band ?? "#1f2a44"), 0), D.headB * 0.78, 1, 1, 1); const v = add(mk(new THREE.CylinderGeometry(1, 1, 1, 24, 1, false, -Math.PI / 2, Math.PI), mate("#1d1d1d")), D.headB * 0.72, A * 0.75, 0.02, A * 0.6); v.position.z = D.headC * 0.86; return true; }
      case "hair": return false;
      case "beanie": add(mk(dome(0, 1, 0.55), mate(c)), D.headB * 0.3, D.headA * 1.05, D.headB * 0.78, D.headC * 1.07); return false;
      default: return false;
    }
  }
  /**
   * Pose del cuadro. p: {x, y, z, yaw | face:[x,z], lean, twist, bob, head:{yaw, pitch, roll}, expr, blink, look,
   *   armL/armR: preset ("hang" "hip" "wave" "up" "point" "hold" "cross" "wheel" "shrug" "fist") o [x,y,z] local,
   *   walk: {phase, stride}, sit: altura del asiento, show}
   */
  pose(f, p) {
    const g = this.g, s = this.s; g.visible = p.show ?? true; if (!g.visible) return;
    const idl = E.idle(f, this.seed);
    g.position.set(p.x, p.y ?? 0, p.z);
    g.rotation.y = p.face ? Math.atan2(p.face[0] - p.x, p.face[1] - p.z) : (p.yaw ?? 0);
    // piernas: caminar / sentado / parado
    const walk = p.walk, sit = p.sit;
    let hipY = D.hip + (p.bob ?? 0) + idl.bob * 0.6;
    const feet = [];
    if (sit != null) {
      hipY = sit / s;
      for (const l of this.legs) feet.push(new V3(l.side * 0.13, 0.05, 0.48));
    } else if (walk) {
      const ph = walk.phase * Math.PI * 2, st = walk.stride ?? 0.32;
      hipY += -0.025 * Math.abs(Math.cos(ph));
      this.legs.forEach((l, i) => { const q = ph + (i ? Math.PI : 0); feet.push(new V3(l.side * 0.12, 0.05 + 0.09 * Math.max(0, Math.sin(q)), st * Math.cos(q))); });
    } else {
      for (const l of this.legs) feet.push(new V3(l.side * 0.13, 0.05, 0.02));
    }
    const t = this.torso; t.position.y = hipY; t.rotation.set((p.lean ?? 0) + idl.tilt * 0.004, (p.twist ?? 0), idl.dx * 2 + (p.roll ?? 0));
    t.updateMatrix();
    this.legs.forEach((l, i) => {
      const H = new V3(l.side * 0.1, hipY + 0.02, 0), F = feet[i];
      const [K, Fe] = ik2(H, F, D.thigh, D.shin, new V3(0, 0, 1));
      seg(l.th, H, K); seg(l.sh, K, Fe); l.th.scale.x = l.th.scale.z = l.sh.scale.x = l.sh.scale.z = D.limb;
      l.kn.position.copy(K); l.foot.position.copy(Fe).add(new V3(0, -0.01, 0.04)); l.foot.rotation.set(0, 0, 0);
    });
    // cabeza
    const hd = p.head ?? {};
    this.neck.rotation.set((hd.pitch ?? 0) + idl.head * 0.004, (hd.yaw ?? 0) + idl.head * 0.01, (hd.roll ?? 0) + idl.tilt * 0.006);
    const blink = p.blink ?? E.blinkAt(f, this.seed);
    this.faceMat.map = faceTex(p.expr ?? "neutral", Math.round((blink ?? 0) * 2) / 2, Math.round((p.look ?? 0) * 4) / 4, this.skin, this.o.moustache || null, this.brim, this.hairD);
    // brazos
    this.arms.forEach((a) => {
      const key = a.side < 0 ? "armL" : "armR"; let tgt = p[key] ?? "hang";
      if (typeof tgt === "string") tgt = PRESET[tgt](a.side);
      const T = new V3(...tgt);
      if ((p[key] ?? "hang") === "wave") T.x += a.side * 0.1 * Math.sin(f / 3.2 + this.seed);
      if ((p[key] ?? "hang") === "hang") { T.z += 0.04 * Math.sin(f / 23 + a.side + this.seed); }
      if (walk && (p[key] ?? "hang") === "hang") T.z += -a.side * 0.16 * Math.cos(walk.phase * Math.PI * 2);
      const S = new V3(a.side * D.shX, D.sh - D.hip, 0).applyMatrix4(t.matrix);
      const Tw = T.clone(); Tw.y -= D.hip; Tw.applyMatrix4(t.matrix);
      const hint = new V3(a.side * 0.7, -0.4, -0.6);
      const [El, Ha] = ik2(S, Tw, D.up, D.low, hint);
      seg(a.up, S, El); seg(a.low, El, Ha); for (const m of [a.up, a.low]) m.scale.x = m.scale.z = D.arm;
      a.el.position.copy(El); a.hand.position.copy(Ha);
      if (this.prop && this.prop.hand === a.side) this.prop.place(Ha, El);
    });
    this.blob.scale.setScalar(sit != null ? 0.001 : 1);
  }
  /** objeto en la mano: "pala" | "bandera" | "letrero" (texto) */
  hold(kind, side = 1, text = "") {
    const gr = new THREE.Group(); this.g.add(gr);
    if (kind === "pala") {
      const h = new THREE.Mesh(CYL, mate("#8a5a32")); h.scale.set(0.022, 1.25, 0.022); h.position.y = 0.2; gr.add(h);
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.32, 0.03), mate("#9aa3ab", null, { metalness: 0.4, roughness: 0.5 })); b.position.y = -0.55; gr.add(b);
    } else if (kind === "bandera") {
      const h = new THREE.Mesh(CYL, mate("#e8e2d6")); h.scale.set(0.015, 1.1, 0.015); h.position.y = 0.4; gr.add(h);
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.33), new THREE.MeshStandardMaterial({ map: flagTex(), side: THREE.DoubleSide, roughness: 0.8 })); fl.position.set(0.25, 0.78, 0); gr.add(fl);
    }
    gr.traverse((m) => { if (m.isMesh) { m.castShadow = true; E.withOutline(m, 2.4); } });
    this.prop = { hand: side, g: gr, place: (Ha) => { gr.position.copy(Ha); } };
    return gr;
  }
}

// ------------------------------------------------------------------ texturas chilenas
export const flagTex = () => E.ctex("banderaCL", 300, 200, (g, w, h) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h / 2); g.fillStyle = "#d52b1e"; g.fillRect(0, h / 2, w, h / 2);
  g.fillStyle = "#0039a6"; g.fillRect(0, 0, w / 3, h / 2);
  g.fillStyle = "#ffffff"; g.beginPath(); const cx = w / 6, cy = h / 4, R = h * 0.15, r = R * 0.382;
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r : R; g.lineTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a)); } g.closePath(); g.fill();
}, false);
/** fachada de calamina con ventanas (Valparaíso). Blanca para teñir con color de instancia */
const calaminaTex = () => E.ctex("calamina", 256, 256, (g, w, h) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 8) { g.fillStyle = x % 16 ? "#e9e9e9" : "#f7f7f7"; g.fillRect(x, 0, 4, h); }
  const win = (x, y, ww, hh) => { g.fillStyle = "#f4f4f4"; g.fillRect(x - 6, y - 6, ww + 12, hh + 12); g.fillStyle = "#3a4b5c"; g.fillRect(x, y, ww, hh); g.fillStyle = "#56697c"; g.fillRect(x, y, ww, hh * 0.35); g.fillStyle = "#f4f4f4"; g.fillRect(x + ww / 2 - 2, y, 4, hh); };
  win(40, 70, 64, 92); win(152, 70, 64, 92);
  g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(0, 236, w, 20);
}, true);
/** fachada de edificio de ciudad: piso de 3 m con dos ventanas */
const edificioTex = (wall) => E.ctex("edif" + wall, 256, 256, (g, w, h) => {
  g.fillStyle = wall; g.fillRect(0, 0, w, h);
  g.fillStyle = shade(wall, 0.9); g.fillRect(0, 0, w, 14);
  for (const x of [34, 146]) { g.fillStyle = shade(wall, 1.12); g.fillRect(x - 8, 58, 92, 140); g.fillStyle = "#2f4256"; g.fillRect(x, 66, 76, 124); g.fillStyle = "#5b7a96"; g.fillRect(x, 66, 76, 40); g.fillStyle = shade(wall, 1.12); g.fillRect(x + 36, 66, 5, 124); }
}, true);
const asfaltoTex = () => E.ctex("asfalto", 256, 256, (g, w, h) => { g.fillStyle = "#4b4d52"; g.fillRect(0, 0, w, h); const R = E.rng(5); for (let i = 0; i < 900; i++) { g.fillStyle = R() < 0.5 ? "#55575c" : "#424449"; g.fillRect(R() * w, R() * h, 2, 2); } }, true);
const veredaTex = () => E.ctex("vereda", 256, 256, (g, w, h) => { g.fillStyle = "#b9b4aa"; g.fillRect(0, 0, w, h); g.strokeStyle = "#9f9a90"; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } }, true);

// ------------------------------------------------------------------ instancias (muchos objetos baratos)
/** grupo de mallas instanciadas que comparten la misma transformación por instancia */
export class Flota {
  constructor(parts, n) {
    this.n = n; this.meshes = parts.map(([geo, mat, tinted]) => {
      const m = new THREE.InstancedMesh(geo, mat, n); m.castShadow = true; m.receiveShadow = true; m.userData.tinted = tinted; m.frustumCulled = false;
      if (tinted) m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3);
      E.root.add(m); return m;
    });
    this.o = new THREE.Object3D(); this.c = new THREE.Color();
  }
  set(i, x, y, z, yaw = 0, color = null, sx = 1, sy = 1, sz = 1) {
    const o = this.o; o.position.set(x, y, z); o.rotation.set(0, yaw, 0); o.scale.set(sx, sy, sz); o.updateMatrix();
    for (const m of this.meshes) { m.setMatrixAt(i, o.matrix); if (color && m.userData.tinted) m.setColorAt(i, this.c.set(color)); m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
    return this;
  }
  hide(i) { return this.set(i, 0, -999, 0, 0, null, 0.001, 0.001, 0.001); }
}
const box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z);
const merge = (gs) => { // fusión simple de geometrías no indexadas
  const ps = [], ns = [], us = [];
  for (const g0 of gs) { const g = g0.index ? g0.toNonIndexed() : g0; ps.push(...g.attributes.position.array); ns.push(...g.attributes.normal.array); us.push(...(g.attributes.uv ? g.attributes.uv.array : new Float32Array(g.attributes.position.count * 2))); }
  const m = new THREE.BufferGeometry(); m.setAttribute("position", new THREE.Float32BufferAttribute(ps, 3)); m.setAttribute("normal", new THREE.Float32BufferAttribute(ns, 3)); m.setAttribute("uv", new THREE.Float32BufferAttribute(us, 2)); return m;
};
const wheelsGeo = (L, W, r, axles) => merge(axles.flatMap((z) => [-1, 1].map((s) => new THREE.CylinderGeometry(r, r, 0.24, 16).rotateZ(Math.PI / 2).translate(s * (W / 2 - 0.1), r, z))));

/** autos: tipo "auto" (sedán), "colectivo" (negro con letrero amarillo), "micro" (bus), "camioneta". Mira hacia +z */
export function autos(n, tipo = "auto") {
  const glass = mate("#2c3d4f", null, { roughness: 0.25, metalness: 0.2 }), dark = mate("#1c1c20"), paint = mate("#ffffff", null, { roughness: 0.45 }), lightsF = flatMat("#fff3c4"), lightsR = flatMat("#d8303a");
  if (tipo === "micro") {
    const L = 11, W = 2.5;
    return new Flota([
      [merge([box(W, 1.0, L, 0, 0.45), box(W, 0.5, L, 0, 2.55)]), paint, true],
      [merge([box(W * 0.98, 1.1, L * 0.96, 0, 1.45, -0.1), box(W * 0.9, 1.4, 0.05, 0, 1.15, L / 2 + 0.01)]), glass, false],
      [box(W * 0.99, 0.06, L * 0.99, 0, 3.05), mate("#e8e6e0"), false],
      [wheelsGeo(L, W, 0.5, [-L * 0.33, L * 0.3]), dark, false],
      [merge([box(0.4, 0.2, 0.05, -0.85, 0.65, L / 2), box(0.4, 0.2, 0.05, 0.85, 0.65, L / 2)]), lightsF, false],
    ], n);
  }
  const L = tipo === "camioneta" ? 4.9 : 4.3, W = 1.8;
  const parts = [
    [merge([box(W, 0.62, L, 0, 0.32), box(W * 0.92, 0.08, L * 0.5, 0, 1.5, -0.25)]), paint, true],
    [tipo === "camioneta" ? box(W * 0.9, 0.58, L * 0.36, 0, 0.94, 0.45) : box(W * 0.9, 0.56, L * 0.5, 0, 0.94, -0.25), glass, false],
    [wheelsGeo(L, W, 0.33, [-L * 0.32, L * 0.3]), dark, false],
    [merge([box(0.35, 0.14, 0.04, -0.6, 0.72, L / 2), box(0.35, 0.14, 0.04, 0.6, 0.72, L / 2)]), lightsF, false],
    [merge([box(0.35, 0.14, 0.04, -0.6, 0.72, -L / 2 - 0.02), box(0.35, 0.14, 0.04, 0.6, 0.72, -L / 2 - 0.02)]), lightsR, false],
  ];
  if (tipo === "colectivo") parts.push([box(0.7, 0.22, 0.18, 0, 1.58, -0.1), mate("#f2c81f"), false]);
  return new Flota(parts, n);
}

/** casas de Valparaíso instanciadas: n casas de calamina de colores con techo */
export const PALETA_VALPO = ["#f2c84b", "#e2574c", "#3d8fd6", "#55b67a", "#f08a3c", "#c76bc0", "#4fc1c9", "#f2efe6", "#9bd04f", "#ef6f8f"];
export function casasValpo(n) {
  const wm = mate("#ffffff", calaminaTex());
  const roof = E.gable(1.1, 0.35, 1.1, null).geometry;
  const paredes = new Flota([[box(1, 1, 1), wm, true]], n), techos = new Flota([[roof, mate("#ffffff"), true]], n);
  const TECHO = ["#a85a3c", "#8e8e8e", "#b9473a", "#6f7f8f", "#c0662f"];
  return {
    set(i, x, y, z, yaw, color, w, h, d) { paredes.set(i, x, y, z, yaw, color, w, h, d); techos.set(i, x, y + h, z, yaw, TECHO[i % TECHO.length], w, Math.min(w, d) * 0.9, d); return this; },
    hide(i) { paredes.hide(i); techos.hide(i); return this; },
  };
}
/** señal PARE (octágono rojo, como en Chile) */
export function pare(x, z, yaw = 0) {
  const gr = new THREE.Group(); gr.position.set(x, 0, z); gr.rotation.y = yaw;
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 8), mate("#9a9a9a")); p.position.y = 1.3; gr.add(p);
  const t = E.ctex("pare", 256, 256, (g, w, h) => { g.fillStyle = "#ffffff"; g.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; g.lineTo(w / 2 + 126 * Math.cos(a), h / 2 + 126 * Math.sin(a)); } g.fill(); g.fillStyle = "#c8102e"; g.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; g.lineTo(w / 2 + 114 * Math.cos(a), h / 2 + 114 * Math.sin(a)); } g.fill(); g.fillStyle = "#ffffff"; g.font = "bold 82px DejaVu Sans, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("PARE", w / 2, h / 2 + 4); }, false);
  const s = new THREE.Mesh(new THREE.CircleGeometry(0.42, 8, Math.PI / 8), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); s.position.set(0, 2.55, 0.05); gr.add(s);
  const b = new THREE.Mesh(new THREE.CircleGeometry(0.42, 8, Math.PI / 8), mate("#9a9a9a")); b.position.set(0, 2.55, 0.04); b.rotation.y = Math.PI; gr.add(b);
  return E.add(gr);
}
/** árbol de vereda, banca y basurero: relleno de calle */
export function mobiliario(x, z, yaw = 0, seed = 1) {
  const gr = new THREE.Group(); gr.position.set(x, 0.18, z); gr.rotation.y = yaw;
  const banca = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 0.45), mate("#8a5a32")); banca.position.y = 0.45; gr.add(banca);
  const resp = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.4, 0.06), mate("#8a5a32")); resp.position.set(0, 0.75, -0.2); gr.add(resp);
  for (const s of [-0.7, 0.7]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.45, 0.4), mate("#2b2b2b")); l.position.set(s, 0.22, 0); gr.add(l); }
  const bas = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.8, 14), mate("#2f6f4f")); bas.position.set(1.3, 0.4, 0); gr.add(bas);
  E.add(gr);
  E.tree(x + Math.sin(yaw) * 0 - 0.0, z - 2.4, 0.75, "redondo", seed, 0.18);
  return gr;
}
/** fachada de 4 × 4 pisos-módulo (cada módulo 3 m, dos ventanas) con cortinas, persianas y alféizares variados.
 *  Su mapa de emisión enciende ventanas al azar de noche. */
const fachadaTex = (wall, noche) => E.ctex((noche ? "fachN" : "fach") + wall, 1024, 1024, (g, w, h) => {
  const R = E.rng(parseInt(wall.slice(1), 16) % 997 + 3);
  if (!noche) { g.fillStyle = wall; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.fillStyle = R() < 0.5 ? shade(wall, 0.96) : shade(wall, 1.04); g.fillRect(R() * w, R() * h, 3, 3); } }
  else { g.fillStyle = "#000000"; g.fillRect(0, 0, w, h); }
  const CORT = ["#c94f4f", "#e8d6a8", "#6f8fb8", "#d9a441", "#8a6aa8", "#f2efe6"];
  for (let ty = 0; ty < 4; ty++) for (let tx = 0; tx < 4; tx++) {
    const ox = tx * 256, oy = ty * 256;
    if (!noche) { g.fillStyle = shade(wall, 0.9); g.fillRect(ox, oy, 256, 10); g.fillStyle = shade(wall, 0.82); g.fillRect(ox, oy + 10, 256, 3); }
    for (const x0 of [34, 146]) {
      const x = ox + x0, y = oy + 66, ww = 76, hh = 124, k = R();
      if (noche) {
        if (k < 0.42) { const c = ["#ffd58a", "#ffc46b", "#ffe2b0", "#bfe0ff"][Math.floor(R() * 4)]; g.fillStyle = c; g.fillRect(x, y, ww, hh); if (R() < 0.5) { g.fillStyle = "rgba(0,0,0,0.55)"; g.fillRect(x, y, ww * (0.2 + 0.3 * R()), hh); } }
        continue;
      }
      g.fillStyle = shade(wall, 1.15); g.fillRect(x - 9, y - 9, ww + 18, hh + 14);          // marco
      g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(x - 9, y + hh + 5, ww + 18, 8);         // sombra del alféizar
      g.fillStyle = shade(wall, 1.22); g.fillRect(x - 13, y + hh, ww + 26, 7);             // alféizar
      const gr = g.createLinearGradient(0, y, 0, y + hh); gr.addColorStop(0, "#8fb2cf"); gr.addColorStop(0.45, "#3d5672"); gr.addColorStop(1, "#22344a");
      g.fillStyle = gr; g.fillRect(x, y, ww, hh);
      if (k < 0.3) { g.fillStyle = CORT[Math.floor(R() * CORT.length)]; const cw = ww * (0.25 + 0.2 * R()); g.fillRect(x, y, cw, hh); g.fillRect(x + ww - cw * 0.8, y, cw * 0.8, hh); }
      else if (k < 0.5) { g.fillStyle = "#e9e4d8"; const bh = hh * (0.3 + 0.5 * R()); g.fillRect(x, y, ww, bh); g.fillStyle = "rgba(0,0,0,0.15)"; for (let yy = y + 5; yy < y + bh; yy += 7) g.fillRect(x, yy, ww, 1.5); }
      else if (k < 0.58) { g.fillStyle = "#3f7d3a"; for (let m = 0; m < 5; m++) { g.beginPath(); g.arc(x + 10 + m * 14, y + hh - 6, 9, 0, 7); g.fill(); } }
      g.fillStyle = "rgba(255,255,255,0.18)"; g.beginPath(); g.moveTo(x + 8, y); g.lineTo(x + 30, y); g.lineTo(x + 6, y + 50); g.lineTo(x, y + 50); g.fill(); // reflejo
      g.fillStyle = shade(wall, 1.15); g.fillRect(x + ww / 2 - 2.5, y, 5, hh); g.fillRect(x, y + hh * 0.38, ww, 4);                     // palillaje
    }
  }
}, true);
const MATF = new Map();
const fachadaMat = (wall) => {
  if (MATF.has(wall)) return MATF.get(wall);
  const map = fachadaTex(wall, false), em = fachadaTex(wall, true);
  map.repeat.set(0.25, 0.25); em.repeat.set(0.25, 0.25);
  const m = E.LOOK === "suave" ? E.emisivo(new THREE.MeshStandardMaterial({ map, emissive: "#ffffff", emissiveMap: em, emissiveIntensity: 0, roughness: 0.92 }), 1.7) : mate("#ffffff", map);
  MATF.set(wall, m); return m;
};
const LETREROS = ["ALMACÉN", "FARMACIA", "PANADERÍA", "BAZAR", "FUENTE DE SODA", "ZAPATERÍA", "FERRETERÍA", "PELUQUERÍA", "LIBRERÍA", "EMPANADAS"];
const LCOL = ["#c0392b", "#1f6f8b", "#2f7f4f", "#d98a1c", "#6a3d8a", "#b0472a", "#1d4f9a"];
/** franja de locales comerciales (vitrinas, letreros) para el primer piso; n locales */
const tiendaTex = (seed, n, noche) => E.ctex((noche ? "tiendaN" : "tienda") + seed + "_" + n, 256 * n, 256, (g, w, h) => {
  const R = E.rng(seed * 31 + 7);
  for (let i = 0; i < n; i++) {
    const x = i * 256, col = LCOL[Math.floor(R() * LCOL.length)], txt = LETREROS[Math.floor(R() * LETREROS.length)];
    if (noche) { g.fillStyle = "#000"; g.fillRect(x, 0, 256, h); if (R() < 0.8) { g.fillStyle = "#ffd690"; g.fillRect(x + 22, 92, 140, 150); g.fillStyle = "#ffe9b8"; g.fillRect(x + 20, 30, 216, 48); } continue; }
    g.fillStyle = "#d9d2c4"; g.fillRect(x, 0, 256, h);
    g.fillStyle = col; g.fillRect(x + 12, 26, 232, 56); g.fillStyle = "#ffffff"; g.font = `bold ${txt.length > 9 ? 26 : 34}px DejaVu Sans, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, x + 128, 55);
    g.fillStyle = "#3b3a38"; g.fillRect(x + 16, 88, 154, 160); const gr = g.createLinearGradient(0, 92, 0, 244); gr.addColorStop(0, "#9ab4c8"); gr.addColorStop(1, "#2a3646"); g.fillStyle = gr; g.fillRect(x + 22, 92, 140, 150);
    g.fillStyle = "rgba(255,255,255,0.2)"; g.fillRect(x + 30, 92, 18, 150);
    g.fillStyle = "#4a3426"; g.fillRect(x + 180, 100, 58, 148); g.fillStyle = "#e0c26a"; g.fillRect(x + 226, 170, 5, 5);
  }
}, false);
const toldoTex = (col) => E.ctex("toldo" + col, 128, 64, (g, w, h) => { for (let x = 0; x < w; x += 16) { g.fillStyle = (x / 16) % 2 ? "#f4efe2" : col; g.fillRect(x, 0, 16, h); } g.fillStyle = "rgba(0,0,0,0.15)"; g.fillRect(0, h - 10, w, 10); }, true);
/** edificios de ciudad con ventanas a escala real (piso = 3 m). opts (o un número = yaw antiguo):
 *  {frente: "+x" | "-x" | "+z" | "-z" (cara que da a la calle), tiendas: true (locales con letrero y toldo en el primer piso),
 *   balcones: true, seed}. De noche se encienden ventanas y vitrinas solas. */
export function edificio(x, z, w, d, h, wall = "#c9b79c", opts = {}) {
  if (typeof opts === "number") opts = {};
  const fr = opts.frente, yaw = { "+z": 0, "+x": Math.PI / 2, "-z": Math.PI, "-x": -Math.PI / 2 }[fr] ?? 0;
  const wf = fr === "+x" || fr === "-x" ? d : w, df = fr === "+x" || fr === "-x" ? w : d, seed = opts.seed ?? Math.round(Math.abs(x * 13 + z * 7 + h));
  const gr = new THREE.Group(); gr.position.set(x, 0, z); gr.rotation.y = yaw;
  const fm = fachadaMat(wall), tm = mate(shade(wall, 0.8)), cm = mate(shade(wall, 0.86));
  const m = new THREE.Mesh(E.tboxGeo(wf, h, df, 3), [fm, fm, tm, tm, fm, fm]); m.position.y = h / 2; gr.add(m);
  const cor = [box(wf + 0.5, 0.45, df + 0.5, 0, h), box(wf + 0.25, 0.22, df + 0.25, 0, h - 0.6)];
  if (h > 7) cor.push(box(wf + 0.2, 0.18, df + 0.2, 0, 3.15));
  gr.add(new THREE.Mesh(merge(cor), cm));
  if (fr && opts.tiendas !== false) {
    const n = Math.max(1, Math.round(wf / 5.5)), t = tiendaTex(seed % 50, n, false), tn = tiendaTex(seed % 50, n, true);
    const sm = E.LOOK === "suave" ? E.emisivo(new THREE.MeshStandardMaterial({ map: t, emissive: "#ffffff", emissiveMap: tn, emissiveIntensity: 0, roughness: 0.7 }), 1.6) : mate("#ffffff", t);
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(wf - 0.2, 3.1), sm); pl.position.set(0, 1.55, df / 2 + 0.04); gr.add(pl);
    const R = E.rng(seed);
    for (let i = 0; i < n; i++) {
      if (R() < 0.3) continue;
      const sw = (wf - 0.2) / n, cx = -wf / 2 + 0.1 + sw * (i + 0.5) - sw * 0.14, col = LCOL[Math.floor(R() * LCOL.length)];
      const tg = new THREE.BoxGeometry(sw * 0.62, 0.06, 1.25); tg.translate(0, 0, 0.62); tg.rotateX(0.38);
      const to = new THREE.Mesh(tg, mate("#ffffff", toldoTex(col))); to.position.set(cx, 3.0, df / 2); gr.add(to);
    }
  }
  if (fr && opts.balcones !== false && h > 8) {
    const pisos = Math.floor(h / 3), sl = [], rl = [];
    for (let p = 2; p < pisos; p += 2) for (let xx = -wf / 2; xx < wf / 2 - 1; xx += 3) for (const o of [0.28, 0.72]) {
      const bx = xx + o * 3; if (Math.abs(bx) > wf / 2 - 0.7) continue;
      sl.push(box(1.15, 0.1, 0.6, bx, p * 3 + 0.02, df / 2 + 0.3)); rl.push(box(1.15, 0.55, 0.04, bx, p * 3 + 0.12, df / 2 + 0.58));
      for (const sx of [-0.55, 0.55]) rl.push(box(0.04, 0.55, 0.56, bx + sx, p * 3 + 0.12, df / 2 + 0.3));
    }
    if (sl.length) { gr.add(new THREE.Mesh(merge(sl), cm)); gr.add(new THREE.Mesh(merge(rl), mate("#2a2a2e"))); }
  }
  E.add(gr); return gr;
}
/** farol de plaza: poste negro ornamentado con 1-2 globos que se encienden solos al atardecer y de noche */
export function farol(x, z, alto = 4.2, globos = 2, color = "#ffd08a") {
  const gr = new THREE.Group(); gr.position.set(x, 0, z);
  const neg = mate("#1b1d21", null, { roughness: 0.5, metalness: 0.3 });
  const parts = [new THREE.CylinderGeometry(0.22, 0.28, 0.6, 10).translate(0, 0.3, 0), new THREE.CylinderGeometry(0.06, 0.1, alto, 10).translate(0, alto / 2, 0),
    new THREE.TorusGeometry(0.14, 0.03, 6, 14).rotateX(Math.PI / 2).translate(0, 0.9, 0)];
  if (globos > 1) parts.push(new THREE.BoxGeometry(1.0, 0.05, 0.05).translate(0, alto - 0.15, 0), ...[-1, 1].map((s) => new THREE.CylinderGeometry(0.03, 0.03, 0.2, 6).translate(s * 0.48, alto - 0.05, 0)));
  gr.add(new THREE.Mesh(merge(parts), neg));
  const bm = E.brillo(color, 7, false, "#efe9dc");
  for (const s of globos > 1 ? [-1, 1] : [0]) {
    const gb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), bm); gb.position.set(s * 0.48, alto + 0.17, 0); gb.userData.nd = "world"; gr.add(gb);
    const tp = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.12, 10), neg); tp.position.set(s * 0.48, alto + 0.42, 0); gr.add(tp);
  }
  E.add(gr); gr.children.forEach((c) => { if (c.material === bm) c.castShadow = false; });
  E.luz(x, alto + 0.1, z, color, 38, 15);
  return gr;
}
/** fogata o brasero: llamas que se mueven, brasas que brillan y luz que parpadea (tiñe a quien esté cerca). anim(f) cada cuadro */
export function fuego(x, z, s = 1, brasero = true, y = 0) {
  const gr = new THREE.Group(); gr.position.set(x, y, z); gr.scale.setScalar(s);
  if (brasero) {
    gr.add(new THREE.Mesh(merge([new THREE.CylinderGeometry(0.42, 0.3, 0.3, 16).translate(0, 0.75, 0), ...[0, 1, 2].map((i) => new THREE.CylinderGeometry(0.03, 0.03, 0.75, 6).translate(0.3 * Math.cos(i * 2.1), 0.37, 0.3 * Math.sin(i * 2.1)))]), mate("#2b2522", null, { roughness: 0.6, metalness: 0.4 })));
  } else for (let i = 0; i < 7; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.9, 6), mate("#5a3a22")); p.rotation.set(Math.PI / 2 - 0.25, i * 0.9, 0); p.position.set(0, 0.12, 0); gr.add(p); }
  const by = brasero ? 0.92 : 0.15;
  const brasas = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), E.brillo("#ff5a1e", 3.5, true)); brasas.scale.y = 0.25; brasas.position.y = by - 0.04; gr.add(brasas);
  const llamas = [];
  for (let i = 0; i < 8; i++) {
    const hh = 0.45 + 0.35 * E.hash(i, 5), out = new THREE.Mesh(new THREE.ConeGeometry(0.09 + 0.04 * E.hash(i, 6), hh, 7).translate(0, hh / 2, 0), E.brillo(["#ff6a1a", "#ff8a2a", "#ffa43a"][i % 3], 3.2, true));
    const a = i * 0.8, r = i ? 0.1 + 0.12 * E.hash(i, 7) : 0; out.position.set(r * Math.cos(a), by, r * Math.sin(a)); out.rotation.set(0.15 * Math.cos(a), 0, 0.15 * Math.sin(a)); gr.add(out); llamas.push(out);
    if (i < 3) { const inn = new THREE.Mesh(new THREE.ConeGeometry(0.06, hh * 0.55, 7).translate(0, hh * 0.27, 0), E.brillo("#ffe7a0", 4.5, true)); inn.position.copy(out.position); inn.position.y += 0.02; gr.add(inn); llamas.push(inn); }
  }
  E.add(gr); llamas.forEach((l) => { l.castShadow = false; l.receiveShadow = false; }); brasas.castShadow = false;
  gr.userData.luz = E.luz(x, y + (by + 0.95) * s, z, "#ff9440", 30 * s, 12 * s, { flicker: true, siempre: true }); // .userData.dim 0..1 para encenderlo
  gr.userData.anim = (f) => llamas.forEach((l, i) => { const k = 0.75 + 0.35 * (0.5 + 0.5 * Math.sin(f * 0.9 + i * 1.7)) + 0.15 * E.noise1(f / 3 + i, i); l.scale.set(1 - 0.15 * Math.sin(f * 1.3 + i), k, 1 - 0.15 * Math.cos(f * 1.1 + i)); l.rotation.z = 0.15 * E.noise1(f / 4, i + 9); });
  return gr;
}
/** calle recta a lo largo de z: asfalto con líneas, veredas y soleras. Devuelve {x0, x1} de las veredas */
export function calle(x, z, len, ancho = 9, vereda = 3.2) {
  const lane = E.ctex("lineas", 64, 256, (g, w, h) => { g.drawImage(asfaltoTex().image, 0, 0, w, h); g.fillStyle = "#f1f1ea"; g.fillRect(w / 2 - 3, 0, 6, h * 0.5); }, true);
  const a = new THREE.Mesh(new THREE.PlaneGeometry(ancho, len).rotateX(-Math.PI / 2), mate("#ffffff", lane)); a.position.set(x, 0.01, z); a.receiveShadow = true; E.root.add(a);
  lane.repeat.set(1, len / 6);
  for (const s of [-1, 1]) {
    const vx = x + s * (ancho / 2 + vereda / 2);
    const v = new THREE.Mesh(E.tboxGeo(vereda, 0.18, len, 1.6), mate("#ffffff", veredaTex())); v.position.set(vx, 0.09, z); E.add(v);
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, len), mate("#d9d6cf")); c.position.set(x + s * (ancho / 2 + 0.09), 0.1, z); E.add(c);
  }
  return { ancho, vereda };
}
/** poste de luz + cables (lo más porteño que hay) */
export function postes(x, z0, z1, paso = 14, h = 8) {
  const out = [];
  for (let z = z0; z <= z1; z += paso) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, h, 8), mate("#6f6a62")); p.position.set(x, h / 2, z); E.add(p);
    const b = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.1, 0.1), mate("#6f6a62")); b.position.set(x, h - 0.6, z); E.add(b);
    out.push([x, h - 0.5, z]);
  }
  const pts = []; for (let i = 0; i + 1 < out.length; i++) for (const dx of [-0.7, 0, 0.7]) { const [ax, ay, az] = out[i], [bx, by, bz] = out[i + 1]; for (let k = 0; k < 8; k++) { const t0 = k / 8, t1 = (k + 1) / 8, sag = (t) => -0.6 * 4 * t * (1 - t); pts.push(ax + dx, ay + sag(t0), az + (bz - az) * t0, ax + dx, ay + sag(t1), az + (bz - az) * t1); } }
  const gl = new THREE.BufferGeometry(); gl.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  E.root.add(new THREE.LineSegments(gl, new THREE.LineBasicMaterial({ color: "#1d1d22" })));
  return out;
}
/** bandera chilena en asta, flameando. Devuelve la malla (llamar .userData.flap(f)) */
export function bandera(x, y, z, alto = 6, ancho = 1.8) {
  const asta = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, alto, 8), mate("#e6e2da")); asta.position.set(x, y + alto / 2, z); E.add(asta);
  const g = new THREE.PlaneGeometry(ancho, ancho * 2 / 3, 16, 8), base = g.attributes.position.array.slice();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: flagTex(), side: THREE.DoubleSide, roughness: 0.85 })); m.position.set(x + ancho / 2, y + alto - ancho / 3, z); m.castShadow = true; E.root.add(m); m.userData.asta = asta;
  m.userData.flap = (f) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const bx = base[i * 3], k = (bx + ancho / 2) / ancho; p.setZ(i, 0.18 * k * Math.sin(f / 4 - k * 5) ); p.setY(i, base[i * 3 + 1] - 0.05 * k * k); } p.needsUpdate = true; g.computeVertexNormals(); };
  return m;
}
/** kiosco de diario / sopaipillas */
export function kiosco(x, z, yaw = 0, color = "#2f7f5f", texto = "SOPAIPILLAS") {
  const gr = new THREE.Group(); gr.position.set(x, 0, z); gr.rotation.y = yaw;
  const b = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.2, 1.6), mate(color)); b.position.y = 1.1; gr.add(b);
  const t = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 2.0), mate(shade(color, 0.7))); t.position.y = 2.3; gr.add(t);
  const sign = E.ctex("kiosco" + texto, 512, 96, (g, w, h) => { g.fillStyle = "#f2c84b"; g.fillRect(0, 0, w, h); g.fillStyle = "#7a2a1a"; g.font = "bold 62px DejaVu Sans, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(texto, w / 2, h / 2 + 3); }, false);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.42), mate("#ffffff", sign)); s.position.set(0, 2.62, 0.81); gr.add(s);
  const sb = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.44, 0.04), mate("#7a2a1a")); sb.position.set(0, 2.62, 0.78); gr.add(sb);
  const ven = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.8), mate("#3a2a1a")); ven.position.set(0, 1.45, 0.805); gr.add(ven);
  return E.add(gr);
}
