#!/usr/bin/env python3
"""Sintetiza la música (marcha corta en loop) y los efectos de un corto a partir de cues.json.
Escribe solo pistas: music.wav y sfx.wav (estéreo, 44,1 kHz). La mezcla la hace mix.py.
Uso: python3 audio.py <cues.json> <carpeta_salida>
cues.json = {"total": cuadros, "cues": [{"t": s, "k": tipo, "d": dur, "g": ganancia}], "music": {"bpm", "stop", "drone"}}
cada efecto puede llevar "p" (-1 izquierda .. 1 derecha) y "r" (lugar: campo calle sala estadio concierto seco)
music puede llevar "estilo" (cueca andino cumbia urbano barra suspenso marcha), "sala" (eco general) y "semilla"
Tipos de efecto y estilos: cortos/MOTOR.md, "Sonido". Los sonidos se fabrican en sonidos.py, distintos en cada video.
"""
import json, sys, os, zlib
import numpy as np
from scipy import signal
from scipy.io import wavfile

import sonidos

SR = 44100
rng = np.random.default_rng(7)


def t_(d): return np.arange(int(d * SR)) / SR
def env(n, a, r, curve=3.0):
    e = np.ones(n); ai = int(a * SR); ri = int(r * SR)
    if ai + ri > n: k = n / max(1, ai + ri); ai = int(ai * k); ri = n - ai  # efectos cortos: ataque y caída caben en la duración
    if ai: e[:ai] = np.linspace(0, 1, ai) ** 1.5
    if ri: e[-ri:] *= np.linspace(1, 0, ri) ** curve
    return e
def lp(x, fc, o=2): return signal.sosfilt(signal.butter(o, min(fc, SR / 2.2), "low", fs=SR, output="sos"), x)
def hp(x, fc, o=2): return signal.sosfilt(signal.butter(o, fc, "high", fs=SR, output="sos"), x)
def bp(x, lo, hi, o=2): return signal.sosfilt(signal.butter(o, [lo, min(hi, SR / 2.2)], "band", fs=SR, output="sos"), x)
def noise(d): return rng.standard_normal(int(d * SR))
def brown(d):
    x = np.cumsum(noise(d)); x = hp(x, 15); return x / (np.abs(x).max() + 1e-9)
def norm(x, p=1.0): return x * (p / (np.abs(x).max() + 1e-9))
def midi(n): return 440.0 * 2 ** ((n - 69) / 12)


# ------------------------------------------------------------------ efectos: están en sonidos.py (propios del canal). Aquí quedan
# solo los de naturaleza y motores que no tienen reemplazo por turnos.
def wave(d=2.4):
    tt = t_(d); x = lp(noise(d), 900) * np.clip(tt / d * 1.4, 0, 1) ** 2 + lp(brown(d), 200) * 0.8
    x *= env(len(tt), 0.2, 0.6)
    return norm(x, 1.0)
def engine(d=1.6):
    tt = t_(d); f = 38 + 6 * np.sin(2 * np.pi * 0.7 * tt)
    x = lp(signal.sawtooth(2 * np.pi * np.cumsum(f) / SR), 500) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * tt))
    return norm(x * env(len(tt), 0.15, 0.4), 0.8)
def squelch(d=0.9):
    tt = t_(d); f = 120 + 90 * np.sin(2 * np.pi * 5 * tt) * np.exp(-tt * 2)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 3) + lp(noise(d), 600) * np.exp(-tt * 5)
    return norm(x, 0.9)
def rain(d=4.0):
    x = hp(noise(d), 2500) * 0.5 + bp(noise(d), 400, 1500) * 0.3
    drops = (rng.random(int(d * SR)) > 0.9993).astype(float); x += bp(drops, 2000, 7000) * 8
    return norm(x * env(int(d * SR), 0.4, 0.6, 1.5), 0.7)
def flow(d=3.0):
    x = bp(noise(d), 300, 2000) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.8 * t_(d))) + lp(brown(d), 300) * 0.5
    return norm(x * env(int(d * SR), 0.8, 0.8, 1.5), 0.7)
FX = dict(wave=wave, engine=engine, squelch=squelch, rain=rain, flow=flow)


# ------------------------------------------------------------------ música: marcha
def kick(): tt = t_(0.3); return np.sin(2 * np.pi * np.cumsum(110 * np.exp(-tt * 20) + 42) / SR) * np.exp(-tt * 12)
def snare(): tt = t_(0.22); return (bp(noise(0.22), 1500, 7000) * 0.8 + np.sin(2 * np.pi * 190 * tt) * 0.5) * np.exp(-tt * 18)
def pluck(f, d=0.35):
    tt = t_(d); x = signal.sawtooth(2 * np.pi * f * tt, 0.3) * np.exp(-tt * 9)
    return lp(x, 900)
def brass(fs, d):
    tt = t_(d); x = sum(signal.sawtooth(2 * np.pi * f * tt) + 0.5 * signal.sawtooth(2 * np.pi * f * 1.003 * tt) for f in fs)
    return lp(x, 1400) * env(len(tt), 0.12, 0.25, 2)
def glock(f, d=0.6): tt = t_(d); return (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * 2.76 * f * tt)) * np.exp(-tt * 7)

def place(buf, x, at, g=1.0):
    i = int(at * SR)
    if i >= len(buf) or i < 0: return
    n = min(len(x), len(buf) - i); buf[i:i + n] += x[:n] * g

def music(total_s, bpm=104, stop=None, drone=True):
    out = np.zeros(int(total_s * SR) + SR)
    beat = 60 / bpm; bar = 4 * beat
    prog = [(50, [62, 65, 69]), (46, [58, 62, 65]), (53, [60, 65, 69]), (48, [60, 64, 67])]  # Dm Bb F C
    melody = [74, 72, 69, 72, 74, 77, 76, 74]
    end = stop if stop else total_s
    nb = int(np.ceil(end / bar)) + 1
    for b in range(nb):
        t0 = b * bar; root, ch = prog[b % 4]
        for q in range(4):
            tq = t0 + q * beat
            if q in (0, 2): place(out, kick(), tq, 0.9)
            if q in (1, 3): place(out, snare(), tq, 0.45)
            for e, n in enumerate([root, root, root + 7, root]):
                if q * 2 + e < 8: place(out, pluck(midi(n - 12)), tq + e * beat / 2, 0.5)
        if b % 4 == 3:  # redoble
            for r in range(6): place(out, snare(), t0 + 3 * beat + r * beat / 6, 0.18 + r * 0.04)
        place(out, brass([midi(n) for n in ch], bar), t0, 0.12)
        if b >= 2: place(out, glock(midi(melody[(b * 2) % 8] + 12)), t0, 0.22); place(out, glock(midi(melody[(b * 2 + 1) % 8] + 12)), t0 + 2 * beat, 0.18)
    if stop:
        i = int(stop * SR); fade = int(0.04 * SR)
        out[i:i + fade] *= np.linspace(1, 0, fade); out[i + fade:] = 0
        if drone:
            d = total_s - stop + 0.5; tt = t_(d)
            dr = (np.sin(2 * np.pi * midi(38) * tt) + 0.5 * np.sin(2 * np.pi * midi(45) * tt) + 0.25 * lp(signal.sawtooth(2 * np.pi * midi(26) * tt), 200)) * env(len(tt), 0.8, 0.6)
            place(out, dr, stop + 0.3, 0.35)
    return out[: int(total_s * SR)]


# ------------------------------------------------------------------ música con instrumentos de aquí (2026-12-22)
ESCALAS = {"mayor": [0, 2, 4, 7, 9], "menor": [0, 3, 5, 7, 10]}
# acordes por compás: (raíz, notas del rasgueo)
RE, LA7, SOL, SIm = (50, (62, 66, 69, 74)), (45, (61, 64, 67, 73)), (43, (62, 67, 71, 74)), (47, (62, 66, 71, 74))
LAm, SOLm, FA, DO, MI = (45, (60, 64, 69, 72)), (43, (62, 67, 71, 74)), (41, (60, 65, 69, 72)), (48, (60, 64, 67, 72)), (40, (59, 64, 68, 71))
ESTILOS = {
    # pasos por compás, duración del paso en pulsos, acordes, escala y raíz de la melodía
    "cueca": dict(n=6, paso=1 / 3, acordes=[RE, LA7, LA7, RE, SOL, RE, LA7, RE], esc="mayor", raiz=74),
    "andino": dict(n=8, paso=0.25, acordes=[LAm, LAm, DO, SOLm, FA, DO, MI, LAm], esc="menor", raiz=69),
    "cumbia": dict(n=8, paso=0.5, acordes=[LAm, FA, DO, SOLm], esc="menor", raiz=69),
    "urbano": dict(n=8, paso=0.5, acordes=[LAm, LAm, FA, SOLm], esc="menor", raiz=69),
    "barra": dict(n=8, paso=0.5, acordes=[RE, RE, SOL, LA7], esc="mayor", raiz=62),
    "suspenso": dict(n=8, paso=0.5, acordes=[LAm, LAm, FA, MI], esc="menor", raiz=69),
}


def musica(total_s, estilo, bpm, stop, drone, semilla):
    """pista de fondo por pasos. La melodía se inventa con la semilla del video (frase de 2 compases que vuelve con cambios)"""
    E, T, r = ESTILOS[estilo], sonidos.Taller(semilla), np.random.default_rng(semilla + 11)
    out = np.zeros(int(total_s * SR) + SR); fin = stop or total_s; paso = E["paso"] * 60 / bpm; comp = E["n"] * paso; hechos = {}
    def toca(clave, fn, at, g=1.0):                       # 3 versiones de cada golpe: suena tocado, no copiado
        if at >= fin: return
        v = (clave, int(r.integers(0, 3)))
        if v not in hechos: hechos[v] = fn()
        place(out, hechos[v], max(0, at + r.normal(0, 0.004)), g * r.uniform(0.85, 1.05))
    grados = [E["raiz"] + 12 * o + k for o in (0, 1) for k in ESCALAS[E["esc"]]]; frase, g = [], int(r.integers(2, 6))
    for i in range(2 * E["n"]):                           # frase: camina por la escala, con silencios
        g = int(np.clip(g + r.choice([-2, -1, -1, 0, 1, 1, 2]), 0, len(grados) - 1)); frase.append(grados[g] if r.random() < (0.9 if i % 2 == 0 else 0.45) else None)
    for b in range(int(np.ceil(fin / comp)) + 1):
        raiz, ac = E["acordes"][b % len(E["acordes"])]; t0 = b * comp; mel = b % 4 < 3 or estilo == "cumbia"
        for i in range(E["n"]):
            t = t0 + i * paso; nota = frase[(b % 2) * E["n"] + i]
            if nota and b % 8 >= 6 and i % 3 == 0: nota += 12 if nota < 80 else -12
            if estilo == "cueca":                          # 6/8 contra 3/4: guitarrón en 1-3-5, bombo en 1 y 4, palmas
                if i in (0, 2, 4): toca(("g", raiz + (0 if i != 2 else 7)), lambda: T.guitarron(raiz + (0 if i != 2 else 7), 0.8), t, 0.55)
                toca(("r", ac, i in (0, 3)), lambda: T.charango(ac if i in (0, 3) else ac[1:], 0.007, 0.35), t, 0.42 if i in (0, 3, 5) else 0.2)
                if i in (0, 3): toca("b", lambda: T.bombo(72, 0.5), t, 0.6 if i == 0 else 0.4)
                if i in (2, 4, 5) and b % 2: toca("p", T.palma, t, 0.28)
                if i in (1, 4): toca("t", lambda: T.madera(780, 0.03), t, 0.16)
            elif estilo == "andino":                       # huayno: charango galopado, bombo y zampoña
                if i in (0, 2, 3, 4, 6, 7): toca(("r", ac, i in (0, 4)), lambda: T.charango(ac, 0.006, 0.3), t, 0.36 if i in (0, 4) else 0.2)
                if i in (0, 4): toca(("g", raiz), lambda: T.guitarron(raiz, 0.7), t, 0.5)
                if i in (0, 3, 4): toca("b", lambda: T.bombo(70, 0.5), t, 0.5 if i == 0 else 0.3)
            elif estilo == "cumbia":                       # güiro (raspado), bajo en 1-3-4 y acordes a contratiempo
                toca(("güiro", i % 2), lambda: T.arrastre(0.16 if i % 2 == 0 else 0.07), t, 0.22 if i % 2 == 0 else 0.14)
                if i in (0, 4, 6): toca(("g", raiz + (0, 7)[i > 0]), lambda: T.guitarron(raiz + (0, 7)[i > 0] - 5 * (raiz > 46), 0.6), t, 0.75)
                if i % 2: toca(("r", ac), lambda: T.charango(ac, 0.003, 0.16), t, 0.32)
                if i in (0, 3, 6, 7): toca(("c", i > 5), lambda: T.bombo(150 if i > 5 else 110, 0.25), t, 0.3)
            elif estilo == "urbano":                       # tumbao 3-3-2 con palmas en vez de caja y charango picado
                if i in (0, 4): toca("b", lambda: T.bombo(52, 0.45, 0.7), t, 0.85)
                if i in (3, 6): toca("p", lambda: norm(T.palma() + 0.4 * T.madera(330, 0.04, 0.25)), t - 0.5 * paso * (i == 3), 0.5)
                if i in (0, 3, 6): toca(("g", raiz - 12 if raiz > 44 else raiz), lambda: T.guitarron(raiz - 12 if raiz > 44 else raiz, 0.7), t, 0.6)
                toca("h", lambda: T.arrastre(0.05), t, 0.1)
            elif estilo == "barra":                        # bombo de barra, palmas de tablón y coro ooh
                if i in (0, 2, 4, 5, 6): toca("b", lambda: T.bombo(76, 0.45), t, 0.7)
                if i in (4, 5, 6): [toca("p", T.palma, t + 0.012 * k, 0.2) for k in range(3)]
                if i in (0, 4): toca(("g", raiz), lambda: T.guitarron(raiz, 0.8), t, 0.4)
            elif estilo == "suspenso":                     # guitarrón que insiste y golpes sueltos
                if i % 2 == 0: toca(("g", raiz + (0, 0, 1, 0)[i // 2]), lambda: T.guitarron(raiz + (0, 0, 1, 0)[i // 2], 0.6), t, 0.5)
                if i == 0 or (i == 7 and b % 2): toca("b", lambda: T.bombo(58, 0.8), t, 0.6)
                if i in (3, 6): toca("t", lambda: T.madera(1150, 0.02), t, 0.13)
            if nota and mel and b:
                if estilo in ("andino", "suspenso", "barra"): toca(("z", nota), lambda: T.zampona(nota, min(0.6, paso * 2.4), 0.6), t, {"andino": 0.3, "suspenso": 0.16, "barra": 0.26}[estilo])
                elif i % 2 == 0 or estilo == "urbano": toca(("m", nota), lambda: T.charango((nota + (0 if estilo == "cueca" else 12 if nota < 72 else 0),), d=0.6), t, 0.34)
    if stop:
        i, f = int(stop * SR), int(0.04 * SR); out[i:i + f] *= np.linspace(1, 0, f); out[i + f:] = 0
        if drone: place(out, norm(T.guitarron(38, 2.2)) , stop + 0.3, 0.35)
    return out[: int(total_s * SR)]


def efectos(cj, total_s, semilla):
    """pista estéreo de efectos: cada uno con su propia semilla, lugar y eco; los nombres antiguos se turnan sin repetirse seguidos"""
    n = int(total_s * SR); pistas, vuelta, m = {}, {}, cj.get("music") or {}; r = np.random.default_rng(semilla + 5)
    for i, c in enumerate(cj.get("cues", [])):
        tipo, T = c["k"], sonidos.Taller(semilla * 131 + i)
        if tipo in sonidos.TURNOS:
            op = sonidos.TURNOS[tipo]; vuelta.setdefault(tipo, int(r.integers(0, len(op)))); vuelta[tipo] += 1 if len(op) < 3 else int(r.integers(1, len(op))); nombre = op[vuelta[tipo] % len(op)]
        else: nombre = tipo
        x = FX[nombre](**({"d": c["d"]} if "d" in c else {})) if nombre in FX else sonidos.crear(T, nombre, c.get("d"))
        if x is None: print("efecto desconocido:", tipo); continue
        x = sonidos.bordes(x, 0.0008, 0.02); p = c.get("p", float(r.uniform(-0.35, 0.35)) if len(x) < 1.3 * SR else 0.0); a = (p + 1) * np.pi / 4
        pista = pistas.setdefault(c.get("r", m.get("sala", "calle")), np.zeros((n, 2)))
        for k, g in ((0, np.cos(a)), (1, np.sin(a))): place(pista[:, k], x, c["t"], c.get("g", 1.0) * g * 1.414)
    out = np.zeros((n, 2))
    for sala, x in pistas.items(): out += sonidos.con_sala(x, sala)
    return out


def stereo(x, w=0.0):  # leve ensanche
    d = int(0.011 * SR); r = np.concatenate([np.zeros(d), x[:-d]]) if w else x
    return np.stack([x, x * (1 - w) + r * w], 1)

if __name__ == "__main__":
    cj = json.load(open(sys.argv[1])); outd = sys.argv[2]; os.makedirs(outd, exist_ok=True)
    total_s = cj["total"] / 30.0
    m = cj.get("music") or {}
    semilla = int(m.get("semilla") or zlib.crc32(json.dumps(cj.get("cues", [])).encode()) % 100000)
    estilo = m.get("estilo", "andino")
    if isinstance(estilo, list):                          # por partes: [[desde_s, "estilo", bpm], ...]
        mus = np.zeros(int(total_s * SR))
        for k, (a, e, *q) in enumerate(estilo):
            b = estilo[k + 1][0] if k + 1 < len(estilo) else total_s; ult = k + 1 == len(estilo); stop = m.get("stop") - a if ult and m.get("stop") else None
            x = musica(b - a, e if e in ESTILOS else "andino", q[0] if q else m.get("bpm", 104), stop, ult and m.get("drone", True), semilla + k)
            place(mus, sonidos.bordes(norm(x), 0.01, 0.01 if ult else 0.12), a)
    elif estilo == "marcha": mus = music(total_s, m.get("bpm", 104), m.get("stop"), m.get("drone", True))
    else: mus = musica(total_s, estilo if estilo in ESTILOS else "andino", m.get("bpm", 104), m.get("stop"), m.get("drone", True), semilla)
    sfx = efectos(cj, total_s, semilla)
    wavfile.write(os.path.join(outd, "music.wav"), SR, stereo(norm(mus, 0.9), 0.35).astype(np.float32))
    wavfile.write(os.path.join(outd, "sfx.wav"), SR, norm(sfx, 0.9).astype(np.float32))
    print("pistas listas:", total_s, "s")
