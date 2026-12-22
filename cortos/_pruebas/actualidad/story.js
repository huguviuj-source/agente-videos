// Muestra de actualidad (pedido de martin 2026-12-22): estadio de noche con atajada, concierto y Don Pancho hablando con la boca sincronizada.
import * as E from "/motor/web/engine.js";
import * as A from "/motor/web/actualidad.js";
import { WORDS } from "/_pruebas/actualidad/palabras.js";
const { THREE } = E;
export const LOOK = "suave";
export const EXPO = 1.2;
export const TOTAL = 540;
const s = (q) => q / 30;
export const CUES = [
  { t: 0, k: "hinchada", d: 10.6, g: 0.3 }, { t: 0.15, k: "pito", g: 0.35, d: 0.45 }, { t: s(70), k: "lazo", g: 0.4 },
  ...[0, 1, 2, 3].map((i) => ({ t: s(70 + 13 * i), k: "patada", g: 0.28, p: 0.2 })), { t: s(133), k: "patada", g: 1 }, { t: s(150), k: "tension", d: 1.4, g: 0.35 },
  { t: s(194), k: "patada", g: 0.7 }, { t: s(197), k: "uuh", d: 0.9, g: 0.45 }, { t: s(220), k: "guante", g: 1, p: 0.4 }, { t: s(223), k: "gol", d: 3.2, g: 0.9 }, { t: s(251), k: "remate", g: 0.6 },
  { t: s(320), k: "bajon", g: 0.95, r: "concierto" }, { t: s(322), k: "publico", d: 3.0, g: 0.4, r: "concierto" }, { t: s(372), k: "acople", g: 0.5, r: "concierto" },
  { t: s(415), k: "pancho", g: 0.8, r: "campo" }, { t: s(473), k: "nota", g: 0.4, r: "campo" }, { t: s(503), k: "corcho", g: 0.5, r: "campo" }];
export const MUSIC = { estilo: [[0, "barra", 118], [s(320), "urbano", 96]], stop: 13.8, drone: false, sala: "estadio" };
const W = {}, FZ = -52.5;
const P = [0, 70, 150, 250, 320, 415, TOTAL]; // cortes de plano
const DELANTERO = { ...E.OFICIOS.futbolista, jacket: "#c8322e", numeroCol: "#ffffff", short: "#23305e", medias: "#ffffff" }, ARQUERO = { ...E.OFICIOS.arquero }, CANTANTE = { ...E.OFICIOS.urbano, jacket: "#f0b429", franja: "#1c1e26", cadena: "#ffffff" };
export function build() {
  W.est = A.estadio({ colores: ["#ffffff", "#e8453c", "#3f6fd0"], led: ["¡VAMOS!", "CHILE", "¡QUÉ ATAJADA!"] });
  W.estG = new THREE.Group(); [...E.root.children].forEach((o) => W.estG.add(o));
  W.bola = A.pelota(0.17); W.conf = A.confeti(700, [0, 2.4, FZ + 2.6, 9, 7, 7], undefined, P[3] - 14);
  const antes = new Set(E.root.children); E.root.add(W.estG);
  W.con = A.escenario({ colores: ["#ff3d8a", "#4f7bff"], texto: "EN VIVO" });
  W.conG = new THREE.Group(); [...E.root.children].filter((o) => !antes.has(o) && o !== W.estG).forEach((o) => W.conG.add(o)); E.root.add(W.conG);
}
const T0 = 194; // la pelota sale del pie
export function frame(f) {
  const ff = Math.max(0, Math.min(TOTAL - 1, f)), k = P.findIndex((q, i) => ff < P[i + 1]), a = P[k], b = P[k + 1], t = ff - a;
  const estadio = k !== 4; W.estG.visible = estadio; W.conG.visible = !estadio; W.bola.visible = estadio && k < 4; W.conf.visible = false;
  const v = (s) => E.vivo(ff, s); let cam, actors = [], light = "estadio", dof = { cInf: 0 }, shadow = [0, 0, FZ + 6, 14];
  const arq = (o) => ({ x: 0, y: 0, z: FZ + 0.7, s: 1, outfit: ARQUERO, seed: 11, ...o, opts: { mode: "stand", ...o.opts } });
  if (k === 0) { // dron: entra al estadio lleno
    W.est.anim(ff, { ola: 1, festejo: 0.25 }); cam = E.toma("dron", ff, a, b + 6, { at: [0, 1.4, FZ + 3], dist: 13, alto: 3.4, az: 8, desde: { dist: 84, alto: 27, az: -34 }, fov: 44 });
    actors.push(arq({ bob: v(11).bob, opts: { expr: "concentrado", brazos: ["abrazo", "abrazo"] } })); W.bola.position.set(0, 0.17, FZ + 11);
  } else if (k === 1) { // el delantero corre y patea
    W.est.anim(ff, { ola: 0.6, festejo: 0.15 }); const at = (q) => { const u = Math.min(1, (q - a) / 58); return [-6.2 + 5.9 * u, 1.25, FZ + 12]; }, p = at(ff), mira = (q) => [at(q)[0] + 0.4, 1.2, FZ + 12], corre = t < 58;
    cam = E.toma("sigue", ff, a, b, { at: mira, dist: 4.7, alto: 0.05, fov: 42 });
    const g = E.gesto(ff, a + 56, "patea", { dir: 1 }); actors.push({ x: p[0], y: 0, z: FZ + 12, s: 1, side: true, outfit: DELANTERO, seed: 12, roll: g.roll, sq: g.sq, opts: { mode: "corre", phase: corre ? t / 17 : 58 / 17 + 0.42 * E.smooth((t - 58) / 9), expr: "concentrado" } });
    const s = Math.max(0, t - 62); if (t < 62) { const w = (t / 13) % 1; W.bola.position.set(E.lerp(p[0] + 0.5, 0.12, E.smooth((t - 50) / 10)) + 0.28 * Math.sin(Math.PI * w) * (t < 50 ? 1 : 0), 0.17, FZ + 12.12); W.bola.rotation.set(0, 0, -t * 0.35); } else W.bola.position.set(0.12 + s * 0.5, 0.17 + s * 0.05, FZ + 12.05); if (s) W.bola.rotation.set(0, 0, -s * 0.8);
  } else if (k === 2) { // atajada en cámara lenta
    const u = (ff - T0) / 26, B0 = [-1.4, 0.4, FZ + 11], B1 = [2.3, 1.42, FZ + 0.95]; W.est.anim(ff, { ola: 0, festejo: E.smooth((ff - 226) / 12) });
    const g = E.gesto(ff, T0 + 4, "vuela", { dir: 1, largo: 1.45, alto: 0.42, dur: 26 }), c = E.cara(ff, [[a, "concentrado"], [T0 - 4, "miedo"], [T0 + 8, "grito"]]);
    if (u < 1) { const w = Math.max(0, u); W.bola.position.set(...E.lerp3(B0, B1, w)); W.bola.position.y += 0.5 * Math.sin(Math.PI * w); W.bola.rotation.set(-w * 9, w * 4, 0); } else { const s = (u - 1) * 26 / 30; W.bola.position.set(B1[0] + 2.6 * s, B1[1] + 2.2 * s - 4.9 * s * s, B1[2] + 3.4 * s); W.bola.rotation.set(s * 8, 0, s * 5); }
    const prep = ff < T0 + 2, bal = prep ? E.gesto(ff, 0, "baila", { per: 11 }) : { bob: 0, sq: 0, tilt: 0, headTilt: 0, roll: 0 };
    actors.push(arq({ x: g.dx, bob: g.bob + bal.bob, sq: g.sq + bal.sq + c.sq, roll: g.roll + bal.roll * 0.5, opts: { expr: c.expr, blink: c.blink ?? 0, ceja: c.ceja, look: prep ? -0.3 : 0.6, brazos: prep ? ["abrazo", "abrazo"] : ["vuela", "vuela"] } }));
    cam = E.golpeCam(E.toma("empuje", ff, a, b, { at: (q) => [1.5 * E.smooth((q - T0) / 26), 1.25, FZ + 0.7], dist: 6.4, alto: -0.35, az: -10, arco: 7, fov: 46, mano: 0.8 }), ff, [[T0 + 26, 0.55]]); dof = { at: [0, 1, FZ + 0.7], cInf: 9 };
  } else if (k === 3) { // celebra
    W.est.anim(ff, { festejo: 1 }); W.conf.visible = true; W.conf.anim(ff); W.bola.visible = false; const g = E.gesto(ff, a + 2, "festejo", { alto: 0.42 }), c = E.cara(ff, [[a, "grito"], [a + 34, "orgullo"]]), h = E.gesto(ff, a + 36, "asiente");
    actors.push(arq({ z: FZ + 3, bob: g.bob, sq: g.sq + c.sq, roll: g.roll, opts: { expr: c.expr, blink: c.blink ?? 0, ceja: c.ceja, headTilt: g.headTilt + (h.headTilt ?? 0), nod: h.nod ?? 0, brazos: t < 34 ? ["puno", "puno"] : ["corazon", "puno"] } }));
    cam = E.toma("empuje", ff, a, b, { at: [0, 1.55, FZ + 3], dist: 3.5, alto: -0.25, az: 14, arco: 10, fov: 42, mano: 1 }); dof = { at: [0, 1.4, FZ + 3], cInf: 14 };
  } else if (k === 4) { // concierto
    light = "concierto"; W.con.anim(ff, { energia: 1, bpm: 124 }); const m = E.gesto(ff, a, "baila", { per: 14.5 }), l = t < 50, s = v(9);
    actors.push({ x: 0, y: W.con.alto, z: -0.6, s: 1.05, outfit: CANTANTE, seed: 9, bob: m.bob, sq: m.sq, roll: m.roll, rim: 1.5, opts: { mode: "stand", expr: "canta", prop: "microfono", brazos: [Math.floor(t / 29) % 2 ? "arriba" : "abrazo", null], tilt: m.tilt, headTilt: m.headTilt + s.headTilt * 0.3, boca: [["A", "O", "E", "O"][Math.floor(t / 7) % 4], 0.6 + 0.4 * Math.abs(Math.sin(t * 0.45))] } });
    cam = l ? E.toma("dron", ff, a, a + 50, { at: [0, 3.1, -0.6], dist: 10.5, alto: 0.3, az: 4, desde: { dist: 30, alto: 6, az: -26 }, fov: 46 }) : E.toma("orbita", ff, a + 50, b, { at: [0, 2.65, -0.6], dist: 3.6, alto: -0.35, az: 0, giro: 34, fov: 42, mano: 0.9 });
    shadow = [0, 1.3, -0.6, 8]; dof = l ? { cInf: 0 } : { at: [0, 2.5, -0.6], cInf: 12 };
  } else { // Don Pancho habla: boca, cejas y cabeza siguen la voz
    W.est.anim(ff, { ola: 1, festejo: 0.2 }); const h = E.hablar(ff, WORDS, 4), s = v(4), c = E.cara(ff, [[a, "atento"], [a + 52, "feliz"], [a + 92, "picaro"]]), br = E.poses(ff, [[a, { brazos: ["jarra", "cae"] }], [a + 14, { brazos: ["explica", "explica"] }], [a + 58, { brazos: ["cae", "senala"] }], [a + 88, { brazos: ["encoge", "encoge"] }]]);
    actors.push({ x: 0, y: 0, z: FZ + 10, s: 1, outfit: E.DON_PANCHO, seed: 4, bob: s.bob, sq: (s.sq ?? 0) + h.sq + c.sq + br.sq, roll: s.roll ?? 0, opts: { mode: "stand", expr: c.expr, blink: c.blink ?? E.blinkAt(ff, 4), ceja: [h.ceja[0] + c.ceja[0], h.ceja[1] + c.ceja[1]], boca: h.boca, nod: h.nod, tilt: s.tilt ?? 0, headTilt: (s.headTilt ?? 0) * 0.5 + h.headTilt, ...br.opts } });
    cam = E.toma("empuje", ff, a, b, { at: [0, 1.5, FZ + 10], dist: 3.5, alto: 0, az: -12, arco: 8, fov: 40, mano: 0.6 }); shadow = [0, 0, FZ + 10, 10]; dof = { at: [0, 1.4, FZ + 10], cInf: 14 };
  }
  return { cam, actors, light, shadow, dof };
}
