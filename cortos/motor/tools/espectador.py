#!/usr/bin/env python3
"""Prueba del espectador (pedido de martin, 2026-12-22): ¿alguien vería este corto hasta el final?

Mira un borrador del corto como lo haría una persona en el teléfono y pone una nota de 0 a 100, con la lista de
problemas y el segundo en que pasan. Con menos de 80, o con un problema GRAVE, el corto NO se publica: se arregla
la historia y se prueba de nuevo.

Uso:
  node render.mjs <slug> /tmp/borrador paso6 --scale 0.25 --procs 3        (1 a 2 minutos)
  python3 tools/espectador.py /tmp/borrador ../<slug>/words.json ../<slug>/guion.txt [informe.txt]

Qué revisa: gancho (primer cuadro y primera palabra), planos quietos, planos largos, imagen oscura, imagen vacía,
personajes muy chicos, caras cortadas por el borde, texto encima de caras, silencios.
"""
import glob, json, os, sys
import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import subs

FPS = 30
W, H = 90, 160


def tramos(malos, ts, minimo):
    """junta muestras seguidas que cumplen la condición: [(t0, t1)] de al menos `minimo` segundos"""
    out, ini, paso = [], None, (ts[1] - ts[0]) if len(ts) > 1 else 0.2
    for t, m in list(zip(ts, malos)) + [(ts[-1] + paso, False)]:
        if m and ini is None:
            ini = t
        elif not m and ini is not None:
            if t - ini >= minimo:
                out.append((ini, t))
            ini = None
    return out


def main():
    carpeta = sys.argv[1]
    fs = sorted(glob.glob(os.path.join(carpeta, "f*.jpg")))
    nums = [int(os.path.basename(f)[1:-4]) for f in fs]
    if len(nums) > 1 and nums[1] - nums[0] < 4:                   # video completo: se mira un cuadro de cada 6
        fs, nums = zip(*[(f, n) for f, n in zip(fs, nums) if n % 6 == 0])
    ts = [n / FPS for n in nums]
    caras = subs.leer_caras(carpeta)
    ims = [np.asarray(Image.open(f).convert("RGB").resize((W, H), Image.BILINEAR), dtype=np.int16) for f in fs]
    luz = [im @ np.array([0.299, 0.587, 0.114]) for im in ims]
    prob = []                                                     # (resta, grave, segundo, texto)
    add = lambda resta, t, txt, grave=False: prob.append((resta, grave, t, txt))

    # movimiento entre muestras y cortes de plano
    dif = [0.0] + [float(np.abs(a - b).mean()) for a, b in zip(luz[1:], luz[:-1])]
    hist = [np.histogramdd(im.reshape(-1, 3), bins=(6, 6, 6), range=[(0, 256)] * 3)[0].ravel() / (W * H) for im in ims]
    dh = [0.0] + [float(np.abs(a - b).sum() / 2) for a, b in zip(hist[1:], hist[:-1])]
    corte = [i for i in range(1, len(ims)) if dh[i] > 0.30 and dif[i] > 14 or dif[i] > 38]
    ini = [0] + corte
    planos = [(a, b) for a, b in zip(ini, ini[1:] + [len(ims)])]

    # 1. gancho
    if dif[1:6] and max(dif[1:6]) < 2.0:
        add(12, 0, "el primer segundo está casi quieto: tiene que pasar algo de inmediato", True)
    prim = caras.get(nums[0], [])
    if not any(d - b > 0.05 for a, b, c, d in prim) and not any(any(d - b > 0.05 for a, b, c, d in caras.get(n, [])) for n in nums[: max(1, int(45 / max(1, nums[1] - nums[0])))]):
        add(5, 0, "no aparece ninguna cara reconocible en el primer segundo y medio")

    # 2. planos quietos y planos largos
    quieto = [d < 1.1 and i not in corte for i, d in enumerate(dif)]
    for a, b in tramos(quieto, ts, 2.0):
        add(8, a, f"imagen casi quieta por {b - a:.1f} s", b - a > 3.5)
    for a, b in planos:
        dur = (nums[b - 1] - nums[a]) / FPS
        if dur > 5.5:
            mov = float(np.mean(dif[a + 1:b])) if b - a > 1 else 0
            add(7 if mov < 4 else 3, ts[a], f"mismo plano por {dur:.1f} s (cambiar cada 2 a 4 s)")

    # 3. luz y vacío
    med = [float(l.mean()) for l in luz]
    p90 = [float(np.percentile(l, 90)) for l in luz]
    for a, b in tramos([m < 48 and p < 130 for m, p in zip(med, p90)], ts, 0.8):
        add(6 + 2 * min(4, b - a), a, f"muy oscuro por {b - a:.1f} s: subir la luz o acercar algo que ilumine", b - a > 4)
    vac = []
    for l in luz:                                                 # celdas lisas (sin detalle) en la mitad que mira la gente
        z = l[8:136, 6:84]
        c = z[: z.shape[0] // 8 * 8, : z.shape[1] // 6 * 6].reshape(z.shape[0] // 8, 8, z.shape[1] // 6, 6)
        vac.append(float((c.std(axis=(1, 3)) < 3.2).mean()))
    for a, b in tramos([v > 0.58 for v in vac], ts, 1.0):
        add(7, a, f"cuadro vacío por {b - a:.1f} s (cielo, agua o suelo sin nada): acercar la cámara o llenar el fondo", b - a > 4)

    # 4. personajes: tamaño y encuadre
    alto = [max([d - b for a, b, c, d in caras.get(n, [])] or [0]) for n in nums]
    if caras:
        for a, b in tramos([h < 0.055 for h in alto], ts, 4.0):
            add(6, a, f"{b - a:.1f} s sin un personaje que se vea bien (cara de menos del 5,5 % del alto)", b - a > 8)
        borde = []
        for n in nums:
            m = False
            for a, b, c, d in caras.get(n, []):
                if d - b > 0.10:
                    fuera = 1 - (max(0, min(1, c) - max(0, a)) * max(0, min(1, d) - max(0, b))) / ((c - a) * (d - b))
                    m = m or fuera > 0.3
            borde.append(m)
        for a, b in tramos(borde, ts, 0.6):
            add(5, a, f"cara grande cortada por el borde durante {b - a:.1f} s")

    # 5. voz y texto
    notas = []
    if len(sys.argv) > 3 and os.path.exists(sys.argv[2]) and os.path.exists(sys.argv[3]):
        ws = json.load(open(sys.argv[2], encoding="utf-8"))["words"]
        if ws[0]["t"] > 0.4:
            add(8, 0, f"la voz parte recién a los {ws[0]['t']:.1f} s")
        for a, b in zip(ws, ws[1:]):
            if b["t"] - a["t"] - a["d"] > 1.1:
                add(3, a["t"], f"silencio de {b['t'] - a['t'] - a['d']:.1f} s")
        bl = subs.bloques_de(sys.argv[2], sys.argv[3])
        ys = subs.elegir_alturas(bl, caras) if caras else [subs.Y0] * len(bl)
        for (t0, t1, txt), y in zip(bl, ys):
            k = subs.tapa(caras, t0, t1, y, len(txt))
            if k > 0.18:
                add(3, t0, f"el texto «{txt}» tapa parte de una cara: mover al personaje o la cámara")
        notas.append(f"{sum(y != subs.Y0 for y in ys)} de {len(bl)} textos se corrieron solos para no tapar caras")

    nota = max(0, round(100 - sum(p[0] for p in prob)))
    pasa = nota >= 80 and not any(p[1] for p in prob)
    L = [f"PRUEBA DEL ESPECTADOR: {nota}/100  {'PASA' if pasa else 'NO PASA: arreglar antes de publicar'}",
         f"{ts[-1]:.1f} s, {len(planos)} planos (promedio {ts[-1] / max(1, len(planos)):.1f} s), luz media {np.mean(med):.0f}/255"]
    L += [f"  {'GRAVE ' if g else ''}{t:5.1f} s  -{r:.0f}  {x}" for r, g, t, x in sorted(prob, key=lambda p: p[2])]
    L += ["  " + n for n in notas]
    L += ["Además, míralo tú de corrido y contesta: ¿qué pregunta abre en los primeros 2 s?, ¿en qué segundo pasarías al siguiente video?, ¿el final sorprende?"]
    txt = "\n".join(L)
    print(txt)
    if len(sys.argv) > 4:
        open(sys.argv[4], "w", encoding="utf-8").write(txt + "\n")
    sys.exit(0 if pasa else 1)


if __name__ == "__main__":
    main()
