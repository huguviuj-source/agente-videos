#!/usr/bin/env python3
"""Mezcla: la voz manda. Pedido de martin (2026-12-30): la música tapaba la voz y "no se entendía mucho".
Mientras se habla, música 26 dB y efectos 20 dB por debajo de la voz; en los silencios suben a -18 y -10 dB, con una curva suave.
Antes eran -6 dB fijos los dos. Al final imprime la claridad: cuánto le gana la voz al resto, por tramos, donde se entienden las palabras (300 a 4.000 Hz).
Uso: python3 mix.py voice.mp3 music.wav sfx.wav [salida.wav]"""
import sys, subprocess, numpy as np
from scipy import signal
from scipy.io import wavfile
from scipy.ndimage import minimum_filter1d, uniform_filter1d
SR = 44100
MUS_VOZ, MUS_AIRE, FX_VOZ, FX_AIRE = -26.0, -18.0, -20.0, -10.0  # dB respecto de la voz: hablando / en silencio
def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
def grms(x, win=0.4):
    m = x.mean(1); n = int(win * SR); k = len(m) // n
    if k == 0: return np.sqrt((m ** 2).mean())
    p = (m[: k * n].reshape(k, n) ** 2).mean(1); db = 10 * np.log10(p + 1e-12)
    g = p[(db > -60) & (db > db.max() - 20)]
    return np.sqrt(g.mean()) if len(g) else 1e-9
def hablando(v):
    """0 a 1 en cada muestra: 1 mientras se habla. Se adelanta 0,12 s a la palabra y suelta 0,3 s después; los huecos cortos entre palabras no cuentan como silencio"""
    n = int(0.02 * SR); k = len(v) // n; e = np.sqrt((v[: k * n].mean(1).reshape(k, n) ** 2).mean(1)); on = 20 * np.log10(e + 1e-9) > 20 * np.log10(grms(v)) - 24
    m = np.convolve(on, np.ones(37), "full")[12 : 12 + k] > 0  # 0,24 s antes y 0,48 s después
    w = np.hanning(17); s = np.convolve(np.pad(m.astype(float), 8, mode="edge"), w / w.sum(), "valid")
    return np.interp(np.arange(len(v)), (np.arange(k) + 0.5) * n, s)
def claridad(v, resto, h):
    sos = signal.butter(4, [300, 4000], "bandpass", fs=SR, output="sos"); a, b = (signal.sosfilt(sos, x.mean(1)) for x in (v, resto)); n = int(0.25 * SR); k = len(a) // n
    r = lambda x: 10 * np.log10((x[: k * n].reshape(k, n) ** 2).mean(1) + 1e-10); A, B = r(a), r(b); hay = A > A.max() - 22
    return (A - B)[hay]
if __name__ == "__main__":
    v, mu, fx = load(sys.argv[1]), load(sys.argv[2]), load(sys.argv[3]); out = sys.argv[4] if len(sys.argv) > 4 else "mix.wav"
    n = max(len(mu), len(v)); pad = lambda x: np.vstack([x, np.zeros((n - len(x), 2))]) if len(x) < n else x[:n]
    v, mu, fx = pad(v), pad(mu), pad(fx); h = hablando(v)[:, None]; rv, pv = grms(v), np.abs(v).max()
    curva = lambda a, b: 10 ** ((b + (a - b) * h) / 20)
    mu = mu * rv / grms(mu) * curva(MUS_VOZ, MUS_AIRE)
    if np.abs(fx).max() > 0:
        fx = fx * rv / grms(fx) * curva(FX_VOZ, FX_AIRE); tope = pv * (0.6 - 0.3 * h[:, 0]); env = np.abs(fx).max(1)  # ningún golpe pasa del 30 % del pico de la voz mientras se habla (60 % en silencio)
        g = np.minimum(1, tope / np.maximum(env, 1e-9)); w = int(0.004 * SR)
        fx = fx * uniform_filter1d(minimum_filter1d(g, 2 * w + 1), w)[:, None]
    mix = v + mu + fx; c = claridad(v, mu + fx, h)
    print(f"claridad de la voz: mediana {np.median(c):.0f} dB, tramos por debajo de 10 dB: {100 * (c < 10).mean():.0f} % | voz sonando {100 * h.mean():.0f} % del tiempo")
    wavfile.write(out, SR, mix.astype(np.float32))
