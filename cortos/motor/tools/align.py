#!/usr/bin/env python3
"""Tiempos por palabra para una voz subida a mano (sin API de timestamps).

Uso: python3 align.py voice.mp3 guion.txt words.json [--motor elevenlabs] [--nota "..."]

Cómo funciona (no escucha el audio: usa el guion conocido):
  1. ffmpeg silencedetect -> tramos con voz separados por pausas.
  2. El guion se corta en frases en la puntuación (. , : ; ... ? !).
  3. Programación dinámica: cada bloque une k frases a l tramos (k=1 o l=1),
     con costo por desajuste duración/sílabas, por frases pegadas sin pausa
     (más caro si es punto final) y por pausas largas dentro de una frase.
  4. Dentro de cada bloque las palabras se reparten por sílabas, saltando pausas.
Imprime la tabla de frases para revisarla.
"""
import json, math, re, subprocess, sys
from pathlib import Path

VOC = "aeiouáéíóúü"
FUERTES = set("aeoáéóíú")  # í/ú acentuadas rompen diptongo

NUM = {"1960": "mil novecientos sesenta"}


def silabas(palabra: str) -> int:
    w = palabra.lower().strip(".,;:!?¡¿…\"'()")
    if w.isdigit():
        w = NUM.get(w, " ".join(["dos"] * len(w)))
        return sum(silabas(x) for x in w.split())
    w = re.sub(r"[^a-záéíóúüñy]", "", w)
    if not w:
        return 0
    if w == "y":
        return 1
    w = re.sub(r"y$", "i", w)
    n, prev = 0, ""
    for c in w:
        if c in VOC:
            if not prev or prev not in VOC or (c in FUERTES and prev in FUERTES):
                n += 1
        prev = c
    return max(1, n)


def frases(texto: str):
    out, cur = [], []
    for tok in texto.split():
        cur.append(tok)
        m = re.search(r"(\.\.\.|…|[.,:;?!])[\"')»]*$", tok)
        if m:
            fin = m.group(1)
            peso = 1.0 if fin in ".?!" else 0.7 if fin in ("...", "…") else 0.35
            out.append((cur, peso))
            cur = []
    if cur:
        out.append((cur, 1.0))
    return out


def tramos(audio: str, db=-35, dmin=0.15):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", audio, "-af", f"silencedetect=noise={db}dB:d={dmin}", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    dur = float(re.search(r"Duration: (\d+):(\d+):([\d.]+)", r).groups()[2]) + 60 * float(re.search(r"Duration: (\d+):(\d+)", r).group(2))
    ss = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", r)]
    se = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", r)]
    segs, t = [], 0.0
    for a, b in zip(ss, se + [dur] * (len(ss) - len(se))):
        if a - t > 0.05:
            segs.append([t, a])
        t = b
    if dur - t > 0.08:
        segs.append([t, dur])
    return segs, dur


def alinear(F, S):
    syl = [sum(silabas(w) for w in f[0]) for f in F]
    habla = sum(b - a for a, b in S)
    rate = sum(syl) / habla
    n, m = len(F), len(S)
    INF = 1e18
    best = [[INF] * (m + 1) for _ in range(n + 1)]
    back = [[None] * (m + 1) for _ in range(n + 1)]
    best[0][0] = 0
    for i in range(n + 1):
        for j in range(m + 1):
            if best[i][j] >= INF:
                continue
            for k in range(1, 6):
                for l in range(1, 6):
                    if k > 1 and l > 1:
                        continue
                    i2, j2 = i + k, j + l
                    if i2 > n or j2 > m:
                        continue
                    s = sum(syl[i:i2])
                    d = sum(b - a for a, b in S[j:j2])
                    c = (math.log(max(d, 0.05) / (s / rate))) ** 2 * (1 + 0.1 * s)
                    for q in range(i, i2 - 1):  # frases pegadas sin pausa
                        c += 1.2 * F[q][1]
                    for q in range(j, j2 - 1):  # pausa dentro de una frase
                        g = S[q + 1][0] - S[q][1]
                        c += 0.4 + 2.0 * max(0, g - 0.25)
                    v = best[i][j] + c
                    if v < best[i2][j2]:
                        best[i2][j2] = v
                        back[i2][j2] = (i, j)
    blocks, i, j = [], n, m
    while (i, j) != (0, 0):
        pi, pj = back[i][j]
        blocks.append((pi, i, pj, j))
        i, j = pi, pj
    return blocks[::-1], syl, rate


def palabras(F, S, blocks):
    words, tabla = [], []
    for i0, i1, j0, j1 in blocks:
        toks = [w for f in F[i0:i1] for w in f[0]]
        ws = [max(1, silabas(w)) for w in toks]
        segs = S[j0:j1]
        total = sum(b - a for a, b in segs)
        # mapa tiempo-de-habla -> tiempo real saltando pausas
        def real(u):
            for a, b in segs:
                if u <= b - a + 1e-9:
                    return a + u
                u -= b - a
            return segs[-1][1]
        acc, sw = 0.0, sum(ws)
        for tok, k in zip(toks, ws):
            u0, u1 = total * acc / sw, total * (acc + k) / sw
            t0, t1 = real(u0 + 1e-6), real(u1 - 1e-6)
            limpio = tok.strip(".,;:!?¡¿…\"'")
            if limpio:
                words.append({"w": limpio, "t": round(t0, 3), "d": round(max(0.05, t1 - t0), 3)})
            acc += k
        tabla.append((segs[0][0], segs[-1][1], " ".join(toks)))
    return words, tabla


def main():
    a = sys.argv[1:]
    audio, guion, out = a[0], a[1], a[2]
    motor = a[a.index("--motor") + 1] if "--motor" in a else "elevenlabs"
    nota = a[a.index("--nota") + 1] if "--nota" in a else "voz subida a mano; tiempos por silencios + guion"
    texto = " ".join(l.strip() for l in Path(guion).read_text(encoding="utf-8").splitlines() if l.strip())
    F = frases(texto)
    S, dur = tramos(audio)
    blocks, syl, rate = alinear(F, S)
    words, tabla = palabras(F, S, blocks)
    for t0, t1, txt in tabla:
        print(f"{t0:6.2f}-{t1:6.2f}  {txt}")
    print(f"{len(words)} palabras, {len(S)} tramos, {rate:.1f} síl/s, duración {dur:.3f} s")
    Path(out).write_text(json.dumps({"motor": motor, "fuente": "manual", "nota": nota, "duracion": round(dur, 3), "words": words},
                                    ensure_ascii=False, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main()
