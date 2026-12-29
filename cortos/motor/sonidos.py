"""Sonidos propios del canal (pedido de martin, 2026-12-22: "que los efectos no sean tan genéricos, como los que usan todos").

Nada viene de bancos de sonidos: todo se fabrica aquí imitando cosas reales de Chile (charango, bombo legüero, palmas y tormento
de cueca, espuelas, poncho, lazo, corcho de chicha, vasos, pito de árbitro, hinchada...). Cada golpe sale distinto: la nota, la
fuerza, el material y el lugar del estéreo cambian con la semilla del video y el número del efecto. No se repite ni dentro del video.

Los nombres antiguos (whoosh, pop, ting, thunk, sting...) siguen sirviendo, pero ahora eligen entre varios sonidos propios sin
repetir dos veces seguidas el mismo. Lista completa y cuándo usar cada uno: cortos/MOTOR.md, "Sonido".
"""
import numpy as np
from scipy import signal

SR = 44100


def t_(d): return np.arange(int(d * SR)) / SR
def lp(x, fc, o=2): return signal.sosfilt(signal.butter(o, min(fc, SR / 2.2), "low", fs=SR, output="sos"), x)
def hp(x, fc, o=2): return signal.sosfilt(signal.butter(o, fc, "high", fs=SR, output="sos"), x)
def bp(x, lo, hi, o=2): return signal.sosfilt(signal.butter(o, [lo, min(hi, SR / 2.2)], "band", fs=SR, output="sos"), x)
def norm(x, p=1.0): return x * (p / (np.abs(x).max() + 1e-9))
def midi(n): return 440.0 * 2 ** ((n - 69) / 12)
def pon(buf, x, at, g=1.0):
    i = int(at * SR)
    if 0 <= i < len(buf):
        n = min(len(x), len(buf) - i); buf[i:i + n] += x[:n] * g
def caida(n, seg): return np.exp(-np.arange(n) / SR / seg)
def bordes(x, a=0.004, r=0.03):
    """entra y sale sin chasquidos"""
    x = x.copy(); na, nr = max(1, int(a * SR)), max(1, int(r * SR))
    x[:na] *= np.linspace(0, 1, na)[:len(x)]; x[-nr:] *= np.linspace(1, 0, nr)[-len(x):]; return x


class Taller:
    """fabrica sonidos con su propio azar (repetible): Taller(semilla)"""

    def __init__(self, semilla=1):
        self.r = np.random.default_rng(semilla)

    # ------------------------------------------------ materiales
    def u(self, a, b): return float(self.r.uniform(a, b))
    def ruido(self, d): return self.r.standard_normal(int(d * SR))
    def cuerda(self, f, d=0.9, brillo=0.6, apaga=0.996, dedo=0.18):
        """cuerda pulsada: un golpe de ruido que da vueltas por una línea de retardo (cada vuelta pierde brillo)"""
        N = SR / f - 0.5; n0 = int(N); s = N - n0; n = int(d * SR)
        ex = np.zeros(n); m = min(n, int(SR / f)); e = self.r.uniform(-1, 1, m); e = lp(e, 1500 + 9000 * brillo, 1)
        k = max(1, int(m * dedo)); e = e - np.concatenate([np.zeros(k), e[:-k]]) if k < m else e
        ex[:m] = e
        a = np.zeros(n0 + 3); a[0] = 1; a[n0:n0 + 3] -= apaga * np.convolve([1 - s, s], [0.5, 0.5])
        return bordes(signal.lfilter([1.0], a, ex), 0.0005, min(0.08, d / 3))
    def modos(self, fs, amps, segs, d):
        """cuerpo que resuena (madera, metal, vidrio, parche): suma de modos que se apagan"""
        t = t_(d); return sum(a * np.sin(2 * np.pi * f * t + self.u(0, 6.28)) * np.exp(-t / q) for f, a, q in zip(fs, amps, segs))

    # ------------------------------------------------ instrumentos
    def charango(self, notas=(76,), paso=0.018, d=1.1, caja=1.0):
        """rasgueo o nota de charango: órdenes dobles (dos cuerdas casi iguales) y caja chica"""
        out = np.zeros(int((d + paso * len(notas) + 0.05) * SR))
        for i, n in enumerate(notas):
            for dt in (0, self.u(0.002, 0.006)):
                pon(out, self.cuerda(midi(n) * (1 + self.u(-0.0016, 0.0016)), d, self.u(0.55, 0.9), 0.9935), i * paso + dt, self.u(0.75, 1))
        return norm(hp(out + caja * 0.5 * bp(out, 450, 1100), 180), 0.85)
    def guitarron(self, n=40, d=1.6):
        x = self.cuerda(midi(n), d, 0.25, 0.9985, 0.3); return norm(lp(x, 1800) + 0.5 * bp(x, 80, 220), 0.95)
    def bombo(self, f=None, d=0.9, palo=0.5, aro=False):
        """bombo legüero: parche de cuero con lana, tronco ahuecado y el palo en el aro"""
        f = f or self.u(62, 82); t = t_(d); F = f * (1 + 0.55 * np.exp(-t * 38)); ph = 2 * np.pi * np.cumsum(F) / SR
        x = sum(a * np.sin(ph * k + self.u(0, 1)) * np.exp(-t * q) for k, a, q in [(1, 1, 6.5), (1.59, 0.42, 11), (2.14, 0.26, 15), (2.65, 0.16, 20)])
        x += palo * lp(self.ruido(d), 1400) * np.exp(-t * 70)
        x = np.tanh(1.9 * x) + 0.22 * np.sin(ph * 3.6) * np.exp(-t * 26)      # armónicos para que se oiga también en el parlante del teléfono
        if aro: x = 0.25 * x + self.madera(self.u(900, 1300), 0.12, d)
        return norm(x, 1.0)
    def madera(self, f=700, seg=0.05, d=0.35):
        return norm(self.modos([f, f * 2.71, f * 4.9, f * 0.52], [1, 0.5, 0.22, 0.35], [seg, seg * 0.5, seg * 0.3, seg * 1.2], d) + 0.5 * bp(self.ruido(d), 1500, 6000) * np.exp(-t_(d) * 260), 0.9)
    def palma(self, d=0.25, hueca=None):
        """una palma de cueca: tres rebotes de aire y la mano hueca o plana"""
        f = hueca or self.u(900, 1700); out = np.zeros(int(d * SR))
        for i in range(3): pon(out, bp(self.ruido(0.05), f * 0.6, f * 2.4) * caida(int(0.05 * SR), 0.004 + 0.012 * (i == 2)), i * self.u(0.006, 0.011), 0.5 + 0.5 * (i == 2))
        return norm(out, 0.85)
    def zampona(self, n=72, d=0.5, aire=0.45):
        """caña soplada: tono casi puro con soplo y el golpe de aire del principio"""
        t = t_(d); f = midi(n) * (1 + 0.006 * np.sin(2 * np.pi * 5.2 * t) * np.clip(t * 4 - 0.5, 0, 1)); ph = 2 * np.pi * np.cumsum(f) / SR; e = np.clip(t / 0.045, 0, 1) * np.clip((d - t) / 0.09, 0, 1)
        x = (np.sin(ph) + 0.12 * np.sin(2 * ph) + 0.22 * np.sin(3 * ph)) * e
        return norm(x + aire * bp(self.ruido(d), midi(n) * 0.85, midi(n) * 3.4) * e * (0.35 + 1.4 * np.exp(-t * 26)), 0.8)

    # ------------------------------------------------ objetos
    def espuela(self, d=0.9, k=6):
        """espuelas de huaso: varias rodajas de acero que tintinean desordenadas (la firma de Don Pancho)"""
        out = np.zeros(int(d * SR)); base = self.u(3300, 4100)
        for i in range(k):
            f = base * self.u(0.82, 1.35); pon(out, self.modos([f, f * 1.47, f * 2.09, f * 2.56], [1, 0.7, 0.45, 0.3], [0.09, 0.06, 0.04, 0.03], 0.4), 0.05 * i + self.u(0, 0.035), self.u(0.35, 1) * 0.87 ** i)
        return norm(out, 0.7)
    def vaso(self, d=1.0):
        """dos vasos que brindan"""
        f = self.u(1750, 2300); out = np.zeros(int(d * SR))
        for i, q in enumerate((1, self.u(1.12, 1.3))): pon(out, self.modos([f * q, f * q * 2.32, f * q * 4.25, f * q * 6.63], [1, 0.55, 0.3, 0.12], [0.22, 0.12, 0.06, 0.03], d), 0.004 * i)
        return norm(out, 0.7)
    def corcho(self, d=0.4):
        """corcho de botella de chicha y las burbujas"""
        t = t_(d); f = 420 + self.u(500, 800) * np.clip(t / 0.03, 0, 1); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 46) + 0.5 * bp(self.ruido(d), 700, 3000) * np.exp(-t * 95)
        return norm(x + 0.05 * hp(self.ruido(d), 5000) * np.clip((t - 0.05) * 9, 0, 1) * np.exp(-t * 7), 0.85)
    def poncho(self, d=0.55):
        """tela pesada que se sacude: aire grave que aletea"""
        t = t_(d); fl = 0.5 + 0.5 * np.abs(np.sin(2 * np.pi * (self.u(7, 10) + 9 * t) * t)) ** 3; x = bp(self.ruido(d), 160, 1500) * fl + 0.35 * bp(self.ruido(d), 2500, 6500) * fl ** 3
        return norm(x * np.sin(np.pi * np.clip(t / d, 0, 1) ** 0.6) ** 1.3, 0.85)
    def lazo(self, d=0.7, vueltas=None):
        """lazo de huaso que gira cada vez más rápido y pasa por delante"""
        t = t_(d); v = vueltas or self.u(3, 4.5); giro = 0.5 + 0.5 * np.sin(2 * np.pi * v * (t / d) ** 1.5 * 1.3 - 1.2); f = 380 + 900 * giro * (0.5 + t / d)
        n = self.ruido(d); x = sum(bp(n, c, c * 1.35) * np.exp(-((f - c * 1.16) / (c * 0.4)) ** 2) for c in (320, 450, 640, 900, 1280, 1800))
        return norm(x * (0.25 + giro) * np.clip(t / 0.06, 0, 1) * np.clip((d - t) / 0.12, 0, 1), 0.85)
    def soplido(self, d=0.6):
        """barrido de aire por los tubos de una zampoña, de grave a agudo o al revés"""
        esc = [60, 62, 64, 67, 69, 72, 74, 76, 79]; out = np.zeros(int((d + 0.12) * SR)); q = esc if self.r.random() < 0.6 else esc[::-1]; tr = int(self.r.integers(0, 5))
        for i, n in enumerate(q): pon(out, self.zampona(n + tr, d / 5, 1.6), i * d / 10, 0.4 + 0.6 * np.sin(np.pi * (i + 1) / 10))
        return norm(out + 0.4 * norm(self.poncho(d + 0.12))[:len(out)] , 0.8)
    def carreta(self, d=0.8):
        """eje de madera de carreta: roce que se pega y se suelta"""
        t = t_(d); f = self.u(70, 105) * (1 + 0.5 * np.sin(2 * np.pi * self.u(0.8, 1.5) * t)); p = np.diff(np.floor(np.cumsum(f * (1 + 0.2 * lp(self.ruido(d), 30))) / SR), prepend=0) != 0
        x = p.astype(float) * self.r.uniform(0.4, 1, len(t)); y = sum(bp(x, c, c * 1.12) * g for c, g in ((420, 1), (860, 0.8), (1430, 0.6), (2300, 0.35)))
        return norm(bordes(y, 0.05, 0.2), 0.8)
    def arrastre(self, d=0.35):
        """pala en la tierra con piedrecitas"""
        t = t_(d); gr = lp((self.r.random(len(t)) > 0.985).astype(float), 5000) * self.r.uniform(0.2, 1, len(t)); return norm(bordes(bp(self.ruido(d), 900, 4200) * np.sin(np.pi * t / d) ** 0.7 * 0.6 + 4 * bp(gr, 1500, 6000) + lp(self.ruido(d), 260) * np.exp(-t * 20), 0.004, 0.05), 0.8)
    def clic(self, d=0.3):
        """obturador de cámara de prensa: cortina, espejo y recogida"""
        out = np.zeros(int(d * SR))
        for at, f, g in ((0, 2600, 0.8), (0.018, 1500, 1), (self.u(0.07, 0.1), 2100, 0.7)): pon(out, self.madera(f * self.u(0.9, 1.1), 0.006, 0.06), at, g)
        return norm(out, 0.75)
    def prensa(self, d=1.4):
        out = np.zeros(int(d * SR))
        for i in range(int(d * 9)): pon(out, self.clic(), self.u(0, d - 0.3), self.u(0.25, 1))
        return norm(out, 0.8)
    def vibra(self, d=0.7):
        """celular que vibra sobre una mesa de madera"""
        t = t_(d); x = np.sign(np.sin(2 * np.pi * 172 * t)) * (np.sin(2 * np.pi * t / 0.36) > -0.2); return norm(bordes(bp(x, 150, 900) + 0.6 * bp(x * self.ruido(d), 700, 2600), 0.01, 0.05), 0.65)

    # ------------------------------------------------ deporte y conciertos
    def patada(self, d=0.4):
        """cuero golpeado: puño grave, palmada del empeine y el aire de la pelota"""
        t = t_(d); f = 150 * np.exp(-t * 22) + 78; x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 17) + 0.55 * bp(self.ruido(d), 500, 2300) * np.exp(-t * 85) + 0.16 * np.sin(2 * np.pi * self.u(300, 350) * t) * np.exp(-t * 24)
        return norm(x, 1.0)
    def guante(self, d=0.35):
        t = t_(d); return norm(bp(self.ruido(d), 260, 1700) * np.exp(-t * 52) + 0.8 * np.sin(2 * np.pi * 105 * t) * np.exp(-t * 30) + 0.3 * bp(self.ruido(d), 2500, 6000) * np.exp(-t * 120), 1.0)
    def palo(self, d=1.3):
        """pelotazo en el palo: tubo de fierro"""
        f = self.u(290, 340); return norm(self.modos([f, f * 2.76, f * 5.4, f * 8.9, f * 1.0], [1, 0.8, 0.45, 0.2, 0.2], [0.3, 0.2, 0.1, 0.05, 0.6], d) + 0.5 * self.patada(d), 0.95)
    def red(self, d=0.6):
        t = t_(d); return norm(bp(self.ruido(d), 1800, 7500) * (np.exp(-t * 9) * (0.55 + 0.45 * np.sin(2 * np.pi * 23 * t))) * np.clip(t / 0.02, 0, 1), 0.7)
    def pito(self, d=0.7):
        """pito de árbitro con la bolita que gira adentro"""
        t = t_(d); w = np.sin(2 * np.pi * self.u(31, 38) * t); f = self.u(2650, 2900) * (1 + 0.035 * w); ph = 2 * np.pi * np.cumsum(f) / SR
        return norm(bordes((np.sin(ph) + 0.7 * np.sin(1.063 * ph) + 0.15 * bp(self.ruido(d), 2000, 6000)) * (0.72 + 0.28 * w), 0.012, 0.05), 0.6)
    def voces(self, d, vocal="o", n=70, grito=0.4, curva=None):
        """muchas gargantas a la vez: cada una con su tono y su vocal (a, o, u, e)"""
        t = t_(d); F = {"a": (730, 1250, 2500), "o": (480, 880, 2450), "u": (330, 760, 2300), "e": (450, 1850, 2550)}[vocal]; src = np.zeros(len(t)); c = curva if curva is not None else np.ones(len(t))
        for _ in range(n):
            f0 = self.u(115, 215) * (2 if self.r.random() < 0.35 else 1); g = f0 * c * (1 + 0.02 * np.sin(2 * np.pi * self.u(3, 6) * t + self.u(0, 6))); at = self.u(0, 0.12) * d
            src += signal.sawtooth(2 * np.pi * np.cumsum(g) / SR + self.u(0, 6.28)) * np.clip((t - at) / 0.12, 0, 1) * self.u(0.4, 1)
        src = src / np.sqrt(n) + grito * self.ruido(d); y = sum(bp(src, q * 0.84, q * 1.18) * a for q, a in zip(F, (1, 0.7, 0.35)))
        return y + 0.12 * bp(self.ruido(d), 900, 5000)
    def hinchada(self, d=3.0):
        """estadio lleno de fondo: murmullo, gritos sueltos y el bombo de la barra a lo lejos"""
        t = t_(d); x = norm(self.voces(d, "a", 40, 1.0)) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.35 * t + self.u(0, 6))); x += 0.4 * norm(self.voces(d, "e", 14, 0.2)); b = np.zeros(len(t)); p = 60 / 118
        for i, q in enumerate(np.arange(0, d, p / 2)):
            if i % 8 in (0, 2, 4, 5, 6): pon(b, self.bombo(74, 0.5), q, 0.8)
            if i % 8 in (4, 5, 6): [pon(b, self.palma(), q + self.u(0, 0.02), 0.3) for _ in range(4)]
        return norm(bordes(x + 0.5 * lp(b, 1400), 0.35, 0.5), 0.8)
    def gol(self, d=2.6):
        """el estadio explota: sube el tono, se abre la vocal y entran palmas"""
        t = t_(d); c = 1 + 0.45 * np.clip(t / 0.35, 0, 1) * np.exp(-t * 0.5); x = norm(self.voces(d, "o", 90, 0.7, c)) + 0.8 * norm(self.voces(d, "a", 60, 1.0, c)) * np.clip(t / 0.4, 0, 1); e = np.clip(t / 0.1, 0, 1) * np.exp(-np.clip(t - 1.1, 0, None) * 1.1)
        return norm(bordes(x * e, 0.01, 0.4), 1.0)
    def uuh(self, d=1.5):
        """¡casi!: miles de personas que dicen uuuh y bajan"""
        t = t_(d); return norm(bordes(self.voces(d, "u", 80, 0.35, 1.25 - 0.45 * np.clip(t / d, 0, 1) ** 1.4) * np.sin(np.pi * np.clip(t / d, 0, 1) ** 0.5), 0.03, 0.3), 0.9)
    def publico(self, d=2.2):
        """fans de concierto: gritos agudos"""
        t = t_(d); c = 1.6 + 0.25 * np.sin(2 * np.pi * 0.7 * t); return norm(bordes(norm(self.voces(d, "a", 70, 0.6, c)) + 0.6 * norm(self.voces(d, "e", 50, 0.8, c * 1.2)), 0.2, 0.7), 0.85)
    def bajon(self, d=1.6):
        """entra el bajo del concierto: subida corta y golpe que se hunde"""
        s = 0.35; t = t_(d); pre = bp(self.ruido(d), 500, 5000) * np.clip(t / s, 0, 1) ** 3 * (t < s); u = np.clip(t - s, 0, None); f = 34 + 95 * np.exp(-u * 7); x = np.tanh(2.2 * np.sin(2 * np.pi * np.cumsum(f * (t >= s)) / SR)) * np.exp(-u * 2.4) * (t >= s)
        out = 0.35 * norm(pre) + x; pon(out, self.palma(0.3, 1200), s, 0.5); return norm(bordes(out, 0.02, 0.1), 1.0)
    def acople(self, d=0.7):
        t = t_(d); f = self.u(1900, 2500); return norm(bordes(np.sin(2 * np.pi * f * t + 0.4 * np.sin(2 * np.pi * 6 * t)) * np.clip(t / 0.35, 0, 1) ** 2, 0.02, 0.12), 0.35)

    # ------------------------------------------------ marcas del canal
    def pancho(self, d=1.3):
        """firma de Don Pancho: dos pasos con espuela y un remate de charango de tres notas"""
        out = np.zeros(int(d * SR)); pon(out, self.espuela(0.5, 4), 0, 0.5); pon(out, self.madera(210, 0.03), 0, 0.35); pon(out, self.espuela(0.5, 3), 0.2, 0.4)
        for i, n in enumerate((74, 78, 81)): pon(out, self.charango((n,), d=0.8), 0.3 + 0.105 * i, 0.6 + 0.2 * (i == 2))
        return norm(out, 0.9)
    def remate(self, d=1.8):
        """cierre de cueca: rasgueo, bombo y dos palmas"""
        out = np.zeros(int(d * SR)); pon(out, self.charango((62, 66, 69, 74, 78), 0.012, 1.4), 0, 0.8); pon(out, self.bombo(), 0, 0.9); pon(out, self.palma(), 0.24, 0.6); pon(out, self.palma(), 0.36, 0.8); pon(out, self.guitarron(38, 1.4), 0, 0.6); return norm(out, 1.0)
    def tension(self, d=2.4):
        """algo no calza: guitarrón rozado, redoble lento de bombo y una caña desafinada"""
        out = np.zeros(int(d * SR)); [pon(out, self.guitarron(n, 2.0), 0.01 * i, 0.7) for i, n in enumerate((38, 39, 45))]; [pon(out, self.bombo(60), q, 0.4 + 0.1 * i) for i, q in enumerate((0, 0.55, 0.95, 1.2, 1.36))]
        z = self.zampona(63, max(0.2, min(1.6, d - 0.3)), 1.0); pon(out, z, 0.2, 0.22); return norm(bordes(out, 0.002, 0.3), 1.0)
    def temblor(self, d=2.0):
        """temblor: suelo grave con loza y ventanas que tiritan"""
        t = t_(d); x = lp(np.cumsum(self.ruido(d)) * 0.02, 110, 2); x = norm(hp(x, 18)) * (0.7 + 0.3 * np.sin(2 * np.pi * 6.3 * t))
        for _ in range(int(d * 16)): pon(x, self.vaso(0.25), self.u(0, max(0.05, d - 0.25)), self.u(0.03, 0.12))
        return norm(bordes(x, 0.25, 0.6), 1.0)
    def derrumbe(self, d=1.5):
        out = np.zeros(int(d * SR)); pon(out, self.bombo(48, 1.0, 1.2), 0, 1); 
        for _ in range(26): q = self.u(0, 1) ** 1.6 * (d - 0.3); pon(out, self.madera(self.u(180, 900), self.u(0.015, 0.05)), q, self.u(0.15, 0.6) * (1 - 0.6 * q / d))
        return norm(out + 0.5 * bp(self.ruido(d), 150, 2500) * np.exp(-t_(d) * 4), 1.0)
    # ------------------------------------------------ animales y pirotecnia (corto `perronuevo`, 2026-12-29)
    def ladrido(self, d=0.32, grave=1.0):
        """un ladrido de quiltro: garganta ronca que sube y cae, con la boca que se abre y se cierra"""
        t = t_(d); u = t / d; f = self.u(300, 360) * grave * (0.75 + 0.65 * np.sin(np.pi * np.clip(u * 1.15, 0, 1)) ** 0.8); ph = 2 * np.pi * np.cumsum(f) / SR; src = signal.sawtooth(ph) + 0.5 * signal.sawtooth(ph * 0.5) + 0.7 * self.ruido(d)
        y = bp(src, 480 * grave, 1000 * grave) + 0.7 * bp(src, 1200 * grave, 2000 * grave) + 0.25 * bp(src, 2400, 4200); return norm(np.tanh(2 * norm(y)) * np.clip(t / 0.012, 0, 1) * np.exp(-np.clip(u - 0.35, 0, None) * 6), 1.0)
    def ladridos(self, d=1.1):
        out = np.zeros(int(d * SR)); q = 0.0
        while q < d - 0.3: pon(out, self.ladrido(self.u(0.24, 0.32)), q, self.u(0.8, 1)); q += self.u(0.3, 0.4)
        return norm(out, 1.0)
    def ladrocielo(self, d=1.6):
        """el cielo ladra: ladrido enorme y grave con eco de trueno"""
        out = np.zeros(int(d * SR)); pon(out, self.ladrido(0.6, 0.42), 0, 1.0); pon(out, self.bombo(42, 1.2, 1.0), 0, 0.9); pon(out, self.ladrido(0.6, 0.38), 0.55, 0.8); pon(out, self.bombo(40, 1.0, 1.0), 0.55, 0.7); return norm(bordes(out, 0.002, 0.4), 1.0)
    def gemido(self, d=0.7):
        """perro que llora bajito por la nariz"""
        t = t_(d); u = t / d; f = 900 + 420 * np.sin(np.pi * u) + 35 * np.sin(2 * np.pi * 9 * t); return norm(bordes(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * u) ** 0.7 + 0.08 * bp(self.ruido(d), 900, 2500), 0.03, 0.1), 0.5)
    def jadeo(self, d=1.2):
        t = t_(d); return norm(bordes(bp(self.ruido(d), 700, 3800) * np.clip(np.sin(2 * np.pi * 3.6 * t), 0, 1) ** 1.5, 0.05, 0.1), 0.45)
    def maullido(self, d=0.7):
        t = t_(d); u = t / d; f = 520 + 330 * np.sin(np.pi * u ** 0.7); src = signal.sawtooth(2 * np.pi * np.cumsum(f * (1 + 0.012 * np.sin(2 * np.pi * 7 * t))) / SR); c = 0.5 - 0.5 * np.cos(2 * np.pi * u); return norm(bordes(bp(src, 700, 1500) * (0.4 + c) + 0.5 * bp(src, 1800, 3000), 0.05, 0.2) * np.sin(np.pi * u) ** 0.5, 0.7)
    def petardo(self, d=0.8):
        """estallido de fuego artificial: golpe seco, pecho grave y chisporroteo"""
        t = t_(d); x = 1.2 * self.ruido(d) * np.exp(-t * 55) + 1.0 * lp(self.ruido(d), 190) * 5 * np.exp(-t * 9); x += norm(self.bombo(50, d, 0.4))[: len(x)] if len(self.bombo(50, d, 0.4)) >= len(x) else 0
        for _ in range(int(26 * d)): pon(x, hp(self.ruido(0.012), 3000) * np.exp(-t_(0.012) * 350), self.u(0.12, max(0.14, d - 0.05)), self.u(0.15, 0.5))
        return norm(bordes(np.tanh(x), 0.001, 0.15), 1.0)
    def silbido(self, d=0.7):
        """cohete que sube"""
        t = t_(d); f = 900 + 1900 * (t / d) ** 0.8 + 25 * np.sin(2 * np.pi * 31 * t); return norm(bordes(np.sin(2 * np.pi * np.cumsum(f) / SR) * (1 - 0.6 * t / d) + 0.25 * bp(self.ruido(d), 1500, 6000), 0.05, 0.08), 0.5)
    # agua: burbujas y rompiente hechas gota a gota
    def gota(self, d=0.12):
        t = t_(d); f = self.u(420, 1500); return np.sin(2 * np.pi * np.cumsum(f * (1 + 2.2 * t / d)) / SR) * np.exp(-t * self.u(30, 60))
    def burbujas(self, d=0.6):
        out = np.zeros(int(d * SR)); [pon(out, self.gota(), self.u(0, 1) ** 1.3 * (d - 0.12), self.u(0.3, 1)) for _ in range(int(14 * d) + 3)]; return norm(out, 0.75)
    def chapuzon(self, d=1.1):
        t = t_(d); x = bp(self.ruido(d), 300, 4200) * np.exp(-t * 7) * np.clip(t / 0.01, 0, 1) + 0.6 * lp(self.ruido(d), 260) * np.exp(-t * 10); [pon(x, self.gota(), 0.12 + self.u(0, 1) ** 1.5 * (d - 0.3), self.u(0.1, 0.5)) for _ in range(34)]; return norm(x, 1.0)


# nombre antiguo -> sonidos propios que lo reemplazan (se van turnando)
TURNOS = {
    "whoosh": ["poncho", "lazo", "soplido"], "pop": ["tormento", "corcho", "nota", "palma"], "ting": ["espuela", "vaso", "armonico"], "thunk": ["bombo", "cajon", "bombo_aro"],
    "sting": ["remate", "tension"], "rumble": ["temblor"], "crash": ["derrumbe"], "creak": ["carreta"], "scrape": ["arrastre"], "bubble": ["burbujas"], "splash": ["chapuzon"],
}
RECETAS = {
    "tormento": lambda s, d: s.madera(s.u(520, 980), 0.035), "nota": lambda s, d: s.charango((int(s.r.choice([69, 74, 76, 78, 81])),), d=0.7), "armonico": lambda s, d: s.charango((int(s.r.choice([86, 88, 93])),), d=1.2, caja=0.2),
    "cajon": lambda s, d: norm(s.madera(s.u(120, 170), 0.06, 0.4) + 0.7 * s.bombo(s.u(85, 105), 0.4)), "bombo_aro": lambda s, d: s.bombo(None, 0.6, 0.3, True),
}


def crear(taller, tipo, d=None):
    """arma el sonido `tipo` (mono). None si no existe"""
    if tipo in RECETAS: return RECETAS[tipo](taller, d)
    fn = getattr(Taller, tipo, None)
    if fn is None or tipo.startswith("_") or tipo in ("u", "ruido", "cuerda", "modos", "voces"): return None
    return fn(taller, d) if d and "d" in fn.__code__.co_varnames[:2] else fn(taller, **({"d": d} if d else {}))


SALAS = {"campo": (0.35, 0.10, 3200), "calle": (0.6, 0.16, 4200), "sala": (0.45, 0.22, 5200), "estadio": (2.0, 0.32, 3000), "concierto": (1.5, 0.28, 3600), "seco": (0, 0, 0)}


def con_sala(x, sala, semilla=3):
    """eco del lugar (estéreo): respuesta de ruido que se apaga, distinta en cada oído. x: (n, 2)"""
    seg, k, fc = SALAS.get(sala, SALAS["calle"])
    if k <= 0: return x
    r = np.random.default_rng(semilla); n = int(seg * 1.3 * SR); e = np.exp(-6.9 * np.arange(n) / (seg * SR)); e[: int(0.012 * SR)] *= np.linspace(0, 1, int(0.012 * SR)); out = x.copy()
    for c in (0, 1):
        ir = lp(r.standard_normal(n), fc, 1) * e; ir /= np.sqrt((ir ** 2).sum()) + 1e-9
        out[:, c] += k * 2.2 * signal.fftconvolve(x.mean(1), ir)[: len(x)]
    return out
