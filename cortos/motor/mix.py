#!/usr/bin/env python3
"""Mezcla con niveles fijos: música = 50 % de la voz (-6 dB, RMS con compuerta), efectos <= 50 % y picos <= 0,7 x pico de voz.
Sin compresión ni ducking: solo ganancias lineales. Uso: python3 mix.py voice.mp3 music.wav sfx.wav [salida.wav]"""
import sys, subprocess, numpy as np
from scipy.io import wavfile
SR = 44100
def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
def grms(x, win=0.4):
    m = x.mean(1); n = int(win * SR); k = len(m) // n
    if k == 0: return np.sqrt((m ** 2).mean())
    p = (m[: k * n].reshape(k, n) ** 2).mean(1); db = 10 * np.log10(p + 1e-12)
    g = p[(db > -60) & (db > db.max() - 20)]
    return np.sqrt(g.mean()) if len(g) else 1e-9
v, mu, fx = load(sys.argv[1]), load(sys.argv[2]), load(sys.argv[3])
out = sys.argv[4] if len(sys.argv) > 4 else "mix.wav"
n = max(len(mu), len(v)); pad = lambda x: np.vstack([x, np.zeros((n - len(x), 2))]) if len(x) < n else x[:n]
v, mu, fx = pad(v), pad(mu), pad(fx)
rv = grms(v); pv = np.abs(v).max()
gm = 0.5 * rv / grms(mu)
gf = 0.5 * rv / grms(fx) if np.abs(fx).max() > 0 else 0
if gf and np.abs(fx * gf).max() > 0.7 * pv: gf = 0.7 * pv / np.abs(fx).max()
mix = v + mu * gm + fx * gf
db = lambda a, b: 20 * np.log10(a / b)
print(f"música vs voz: {db(grms(mu * gm), rv):+.1f} dB | efectos vs voz: {db(grms(fx * gf), rv):+.1f} dB | pico efectos/pico voz: {np.abs(fx * gf).max() / pv:.2f}")
wavfile.write(out, SR, mix.astype(np.float32))
