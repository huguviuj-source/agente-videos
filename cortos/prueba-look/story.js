// Prueba del look "suave" (más 3D): Valparaíso. Dron que baja del cerro a la calle y termina en un plano medio.
import * as E from "/motor/web/engine.js";
import * as K from "/motor/web/kit3d.js";
const { THREE } = E;

export const LOOK = "suave";
export const EXPO = 1.35;
export const TOTAL = 150;
export const CUES = [];
export const MUSIC = { bpm: 104, stop: 5, drone: false };

const H = (x, z) => (x < 12 ? 0 : (x - 12) * 0.62 + 3 * Math.sin(z / 23) * E.clamp01((x - 12) / 20) + 2 * E.noise1(x / 17 + z / 29, 4));
const W = {};

export function build() {
  // mar y puerto a la izquierda
  W.mar = E.water(900, 900, -455, -0.5, -60, "#2f7fb5");
  E.tbox(30, 0.6, 140, E.toon("#8c8a84"), -38, -0.4, -50);
  const cont = (W.cont = new K.Flota([[new THREE.BoxGeometry(2.4, 2.6, 12).translate(0, 1.3, 0), K.mate("#ffffff", E.ctex("contenedor", 64, 256, (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.fillStyle = "#d9d9d9"; for (let y = 0; y < h; y += 12) g.fillRect(0, y, w, 4); })), true]], 96));
  const CC = ["#c0392b", "#2e86de", "#f39c12", "#27ae60", "#8e44ad", "#d35400", "#16a085", "#e8e3d6"];
  for (let i = 0; i < 96; i++) { const col = i % 8, row = Math.floor(i / 8) % 4, lay = Math.floor(i / 32); cont.set(i, -30 - col * 2.6, -0.1 + lay * 2.6, -10 - row * 13 - (col % 2) * 2, 0, CC[Math.floor(E.hash(i, 3) * 8)]); }
  const barco = new THREE.Group(); barco.position.set(-120, -0.5, -70); barco.rotation.y = 0.3;
  const casco = new THREE.Mesh(new THREE.BoxGeometry(22, 6, 120), K.mate("#7a2a2a")); casco.position.y = 1; barco.add(casco);
  const sup = new THREE.Mesh(new THREE.BoxGeometry(16, 10, 12), K.mate("#f1efe8")); sup.position.set(0, 9, -48); barco.add(sup);
  const cb = new K.Flota([[new THREE.BoxGeometry(2.4, 2.6, 12).translate(0, 1.3, 0), K.mate("#ffffff"), true]], 40);
  for (let i = 0; i < 40; i++) cb.set(i, -120 + (i % 6) * 2.6 - 6, 4, -60 + Math.floor(i / 6) * 13, 0.3, CC[Math.floor(E.hash(i, 9) * 8)]);
  E.add(barco);
  // baranda de la costanera
  E.tbox(0.12, 1.0, 160, E.toon("#e8e4da"), -8.2, 0.18, -40);
  // calle, veredas, postes con cables, autos estacionados
  K.calle(0, -40, 160, 9, 3.2);
  E.tbox(30, 0.2, 160, E.toon("#ffffff", E.PAINT.stone("#a59f93")), -23.4, -0.1, -40);
  K.postes(-6.4, -110, 30, 15);
  W.parked = K.autos(8, "auto");
  const PC = ["#c9c9cf", "#1f3f6f", "#8a1c22", "#f2f2f0", "#2c2c30", "#5a6b3c", "#b8b0a0", "#3a6f9a"];
  for (let i = 0; i < 8; i++) W.parked.set(i, 3.4, 0, -6 - i * 6.2, Math.PI, PC[i]);
  W.cole = K.autos(3, "colectivo"); W.micro = K.autos(2, "micro");
  // primera línea de edificios y kiosco
  const EC = ["#d9c7a3", "#8fb3c9", "#e0a07a", "#c9d6a3", "#e8d9b8", "#b5a3c9", "#f0c27a"];
  for (let i = 0; i < 12; i++) { const z = 26 - i * 10.5, h = 9 + Math.floor(E.hash(i, 1) * 4) * 3; K.edificio(12.4, z, 8.5, 9.5, h, EC[i % EC.length]); }
  W.kiosco = K.kiosco(6.4, -6.5, -Math.PI / 2 + 0.5, "#2f7f5f", "SOPAIPILLAS");
  W.flag = K.bandera(7.4, 0.18, -12, 6, 1.8);
  K.pare(4.9, -3.5, -Math.PI / 2 + 0.3);
  for (let i = 0; i < 6; i++) K.mobiliario(6.6, -14 - i * 13, -Math.PI / 2, 50 + i);
  for (let i = 0; i < 8; i++) E.tree(-5.6, -8 - i * 14, 0.8, "redondo", 70 + i, 0.18);
  // cerro con casas de colores
  E.terrain(260, 140, H, E.toon("#ffffff", E.PAINT.grass("#8aa457")), 7, 138, -40);
  const casas = (W.casas = K.casasValpo(420)); let n = 0;
  for (let gx = 0; gx < 22 && n < 420; gx++) for (let gz = 0; gz < 24 && n < 420; gz++) {
    const x = 19 + gx * 6.2 + E.hash(n, 1) * 2.5, z = -150 + gz * 7.6 + E.hash(n, 2) * 3;
    if (E.hash(n, 5) < 0.12) { n++; continue; }
    const w = 4.5 + E.hash(n, 3) * 2.5, h = 4 + Math.floor(E.hash(n, 4) * 3) * 2.2, y = H(x, z) - 3;
    casas.set(n, x, y, z, (E.hash(n, 6) - 0.5) * 0.3, K.PALETA_VALPO[Math.floor(E.hash(n, 7) * K.PALETA_VALPO.length)], w, h + 3, w * 0.9); n++;
  }
  for (; n < 420; n++) casas.hide(n);
  for (let i = 0; i < 40; i++) { const x = 22 + E.hash(i, 11) * 120, z = -150 + E.hash(i, 12) * 180; E.tree(x, z, 0.9, i % 3 ? "redondo" : "pino", i, H(x, z) - 0.3); }
  for (let i = 0; i < 6; i++) E.cloud(-200 + i * 90, 120 + E.hash(i, 2) * 40, -420 + E.hash(i, 3) * 80, 120, i);
  // personajes
  W.heroe = new K.Monito({ jacket: "#e0503a", pants: "#2b3550", boots: "#2a2020", hat: "cap", cap: "#1f4f9a" }, 3);
  W.vende = new K.Monito({ jacket: "#f3ead6", pants: "#4a4a50", boots: "#3a2a20", hat: "hair", hair: "#2a1d16", vest: "#2f7f5f", moustache: "#2a1d16", skin: "#f5c9a0" }, 7);
  W.gente = [
    { jacket: "#3f8f6a", pants: "#2f3440", hat: "hair", hair: "#5a3b2a" }, { jacket: "#f2c84b", pants: "#3b4252", hat: "beanie", cap: "#c0392b" },
    { jacket: "#6a5acd", pants: "#2b2b30", hat: "hair", hair: "#1e1a18", skin: "#c99067" }, { jacket: "#e8e3d6", pants: "#5a4a3a", hat: "chupalla" },
  ].map((o, i) => new K.Monito(o, 20 + i));
}

export function frame(f) {
  // tráfico
  const lane = (i, dir, v, off) => { const z = dir > 0 ? -120 + ((off + f * v) % 170) : 50 - ((off + f * v) % 170); return z; };
  for (let i = 0; i < 3; i++) W.cole.set(i, i === 1 ? 2.2 : -2.2, 0, lane(i, i === 1 ? -1 : 1, 0.42, i * 57), i === 1 ? Math.PI : 0, "#16161a");
  for (let i = 0; i < 2; i++) W.micro.set(i, i ? 2.3 : -2.3, 0, lane(i, i ? -1 : 1, 0.3, 30 + i * 80), i ? Math.PI : 0, i ? "#f2c84b" : "#e8e6e0");
  W.mar.userData.flow(f, 0.0015, 0.004); W.flag.userData.flap(f);
  // cámara: dron desde el mar sobre el cerro, baja a la calle y aterriza en el plano medio
  const keys = [
    { f: 0, pos: [-62, 58, 72], look: [40, 20, -40], fov: 44 },
    { f: 50, pos: [-14, 19, 40], look: [12, 4, 0], fov: 42, ease: "lin" },
    { f: 88, pos: [1.0, 2.6, 13.5], look: [5.4, 1.5, 2.2], fov: 36, ease: "out" },
    { f: 150, pos: [7.1, 1.72, 7.6], look: [5.45, 1.45, 2.0], fov: 31 },
  ];
  const cam = E.camFromKeys(keys, f, { creep: 0.01 });
  // héroe: mira el tráfico, se da vuelta a la cámara, sonríe y saluda
  const turn = E.smooth((f - 96) / 14), happy = f > 112;
  W.heroe.pose(f, {
    x: 5.6, z: 2.2, yaw: -Math.PI / 2 + 0.2 + turn * 2.05, head: { yaw: -0.3 * (1 - turn), pitch: 0.04 },
    expr: happy ? (f > 128 ? "laugh" : "grin") : "neutral", look: turn > 0.5 ? 0 : -0.5,
    armR: happy ? "wave" : "hip", armL: "hip", lean: happy ? 0.04 * Math.sin(f / 5) : 0,
  });
  W.vende.pose(f, { x: 6.2, z: -4.6, face: [7.1, 7.6], expr: f > 120 ? "laugh" : "smile", armL: "hold", armR: f > 120 ? "fist" : "hold", lean: f > 120 ? -0.05 * Math.abs(Math.sin(f / 4)) : 0 });
  W.gente.forEach((m, i) => {
    const sp = 1.1 + i * 0.12, dir = i % 2 ? -1 : 1, z0 = [-30, 12, -60, 0][i], x = [-6.0, -5.2, 6.0, -6.6][i];
    const z = z0 + dir * (f / 30) * sp;
    m.pose(f, { x, z, yaw: dir > 0 ? 0 : Math.PI, walk: { phase: (f / 30) * sp / 0.95 }, expr: i === 3 ? "whistle" : "neutral" });
  });
  const close = E.smooth((f - 100) / 30);
  return {
    cam, light: { ...E.LIGHTS.day, sunAz: 300, sunEl: 40, sunI: 3.0, hemiI: 1.25, sat: 1.18 }, shadow: f < 70 ? [10, 0, -20, 90] : [5, 0, 4, 16],
    dof: { at: [5.6, 1.55, 2.2], cInf: 9 * close },
  };
}
