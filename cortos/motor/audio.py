#!/usr/bin/env python3
"""Sintetiza la música (marcha corta en loop) y los efectos de un corto a partir de cues.json.
Escribe solo pistas: music.wav y sfx.wav (estéreo, 44,1 kHz). La mezcla la hace mix.py.
Uso: python3 audio.py <cues.json> <carpeta_salida>
cues.json = {"total": cuadros, "cues": [{"t": s, "k": tipo, "d": dur, "g": ganancia}], "music": {"bpm", "stop", "drone"}}
Tipos: whoosh thunk rumble crash ting sting creak bubble wave engine squelch scrape rain flow splash pop
"""
import json, sys, os
import numpy as np
from scipy import signal
from scipy.io import wavfile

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


# ------------------------------------------------------------------ efectos
def whoosh(d=0.6):
    n = noise(d); tt = t_(d); out = np.zeros_like(n)
    for i, (lo, hi) in enumerate([(300, 900), (700, 2400), (1500, 5000)]):
        out += bp(n, lo, hi) * np.sin(np.pi * np.clip(tt / d + (i - 1) * 0.08, 0, 1)) ** 2
    return norm(out, 0.8)
def thunk(d=0.45):
    tt = t_(d); f = 95 * np.exp(-tt * 6) + 45
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 11)
    x += lp(noise(d), 1800) * np.exp(-tt * 45) * 0.6  # chasquido de tierra
    return norm(x, 1.0)
def rumble(d=2.0):
    x = lp(brown(d), 120, 4) * env(int(d * SR), 0.3, 0.9) * (1 + 0.4 * np.sin(2 * np.pi * 7 * t_(d)))
    return norm(x, 1.0)
def crash(d=1.4):
    tt = t_(d); x = bp(noise(d), 200, 4000) * np.exp(-tt * 5)
    for k in range(14):  # escombros
        at = int(rng.uniform(0.02, d * 0.7) * SR); ln = int(0.05 * SR)
        if at + ln < len(x): x[at:at + ln] += bp(noise(0.05), 800, 3000) * np.exp(-np.arange(ln) / SR * 60) * rng.uniform(0.3, 0.9)
    x += lp(noise(d), 150) * np.exp(-tt * 3) * 2
    return norm(x, 1.0)
def ting(d=1.2):
    tt = t_(d); x = sum(a * np.sin(2 * np.pi * f * tt) * np.exp(-tt * k) for f, a, k in [(1568, 1, 3), (3136, 0.4, 5), (4704, 0.2, 7), (2093, 0.5, 4)])
    return norm(x, 0.8)
def sting(d=2.6):
    tt = t_(d); x = np.sin(2 * np.pi * 41 * tt) * np.exp(-tt * 1.4) * 1.2
    x += lp(noise(d), 90) * np.exp(-tt * 4)
    br = sum(signal.sawtooth(2 * np.pi * midi(n) * tt) for n in [38, 45, 50, 51])  # cluster disonante
    x += lp(br, 900) * env(len(tt), 0.04, 1.6) * 0.25
    return norm(x, 1.0)
def creak(d=0.8):
    tt = t_(d); f = 160 + 60 * np.sin(2 * np.pi * 1.3 * tt)
    pulses = (np.sin(2 * np.pi * np.cumsum(f) / SR) > 0.97).astype(float)
    x = bp(pulses + 0.05 * noise(d), 300, 2500) * env(len(tt), 0.05, 0.3)
    return norm(x, 0.8)
def bubble(d=0.5):
    out = np.zeros(int(d * SR))
    for k in range(4):
        at = int(k * 0.09 * SR); ln = int(0.08 * SR); tt = np.arange(ln) / SR
        b = np.sin(2 * np.pi * (500 + 2200 * tt / 0.08 + 120 * k) * tt) * np.exp(-tt * 40)
        out[at:at + ln] += b[: len(out) - at]
    return norm(out, 0.7)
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
def scrape(d=0.35):
    tt = t_(d); x = bp(noise(d), 1200, 5000) * np.sin(np.pi * tt / d) ** 0.7 + lp(noise(d), 300) * np.exp(-tt * 18) * 1.5
    return norm(x, 0.8)
def rain(d=4.0):
    x = hp(noise(d), 2500) * 0.5 + bp(noise(d), 400, 1500) * 0.3
    drops = (rng.random(int(d * SR)) > 0.9993).astype(float); x += bp(drops, 2000, 7000) * 8
    return norm(x * env(int(d * SR), 0.4, 0.6, 1.5), 0.7)
def flow(d=3.0):
    x = bp(noise(d), 300, 2000) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.8 * t_(d))) + lp(brown(d), 300) * 0.5
    return norm(x * env(int(d * SR), 0.8, 0.8, 1.5), 0.7)
def splash(d=1.0):
    tt = t_(d); return norm(bp(noise(d), 500, 6000) * np.exp(-tt * 6) + lp(noise(d), 300) * np.exp(-tt * 9), 1.0)
def pop(d=0.15):
    tt = t_(d); return norm(np.sin(2 * np.pi * (900 - 2000 * tt) * tt) * np.exp(-tt * 35), 0.8)
FX = dict(whoosh=whoosh, thunk=thunk, rumble=rumble, crash=crash, ting=ting, sting=sting, creak=creak, bubble=bubble, wave=wave,
          engine=engine, squelch=squelch, scrape=scrape, rain=rain, flow=flow, splash=splash, pop=pop)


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


def stereo(x, w=0.0):  # leve ensanche
    d = int(0.011 * SR); r = np.concatenate([np.zeros(d), x[:-d]]) if w else x
    return np.stack([x, x * (1 - w) + r * w], 1)

if __name__ == "__main__":
    cj = json.load(open(sys.argv[1])); outd = sys.argv[2]; os.makedirs(outd, exist_ok=True)
    total_s = cj["total"] / 30.0
    m = cj.get("music") or {}
    mus = music(total_s, m.get("bpm", 104), m.get("stop"), m.get("drone", True))
    sfx = np.zeros(int(total_s * SR))
    for c in cj.get("cues", []):
        fn = FX.get(c["k"])
        if not fn: print("efecto desconocido:", c["k"]); continue
        x = fn(c["d"]) if "d" in c else fn()
        place(sfx, x, c["t"], c.get("g", 1.0))
    for name, x, w in [("music.wav", mus, 0.35), ("sfx.wav", sfx, 0.15)]:
        wavfile.write(os.path.join(outd, name), SR, (stereo(norm(x, 0.9), w)).astype(np.float32))
    print("pistas listas:", total_s, "s")
