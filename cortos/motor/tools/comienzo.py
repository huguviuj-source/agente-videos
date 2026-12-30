#!/usr/bin/env python3
"""Mide el primer segundo y medio de un corto (2026-12-30): ¿la imagen cambia a tiempo para que nadie pase de largo?

Por qué: en los 18 cortos medidos, los que cambian la imagen entera antes de 1,3 s retuvieron a más gente en YouTube
("se quedaron para mirar"). Son pocos videos: orienta, no demuestra. Las reglas están en RETENCION.md, "El primer segundo y medio".

Uso (borrador: TODOS los cuadros del 0 al 60, unos 2 minutos):
  node render.mjs <slug> /tmp/ini 0-60 --scale 0.25 --procs 3
  python3 tools/comienzo.py /tmp/ini ../<slug>/words.json
  python3 tools/comienzo.py video.mp4 [words.json]                         (video ya terminado)
Sale con código 1 si falla alguna de las dos medidas.
"""
import glob, json, os, subprocess, sys
import numpy as np

FPS, W, H = 30, 108, 192
CAMBIO, CAMBIO_MAX, MOVIMIENTO = 1.0, 1.3, 11.0


def cuadros(fuente):
    if os.path.isdir(fuente):
        from PIL import Image
        fs = sorted(glob.glob(os.path.join(fuente, "f*.jpg")))
        nums = [int(os.path.basename(f)[1:-4]) for f in fs]
        n = next((i for i, x in enumerate(nums) if x != i), len(nums))      # solo la parte seguida desde el cuadro 0
        if n < 46:
            sys.exit("Faltan cuadros: renderiza del 0 al 60, todos seguidos (0-60), no con pasoN.")
        return np.stack([np.asarray(Image.open(f).convert("RGB").resize((W, H), Image.BILINEAR)) for f in fs[:n]]).astype(float)
    raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-t", "5", "-i", fuente, "-an", "-vf", f"fps={FPS},scale={W}:{H}",
                          "-pix_fmt", "rgb24", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).astype(float)


def main():
    a = cuadros(sys.argv[1])
    g = (a @ [.299, .587, .114]).reshape(len(a), 48, 4, 27, 4).mean((2, 4)).reshape(len(a), -1)
    parecido = [float(np.corrcoef(g[0], x)[0, 1]) if x.std() > 0 and g[0].std() > 0 else 1.0 for x in g]
    otra = next((k / FPS for k, x in enumerate(parecido) if x < .3), None)
    mov = float(np.abs(np.diff(a[:46], axis=0)).mean())
    ok1, ok2 = otra is not None and otra <= CAMBIO_MAX, mov >= MOVIMIENTO
    cuando = f"{otra:.2f} s" if otra is not None else f"no cambia en los primeros {len(a) / FPS:.1f} s"
    print(f"1. La imagen entera ya es otra: {cuando}  (meta {CAMBIO} s, máximo {CAMBIO_MAX} s)  {'bien' if ok1 else 'FALLA'}")
    print(f"2. Movimiento de 0 a 1,5 s: {mov:.1f}  (mínimo {MOVIMIENTO:.0f})  {'bien' if ok2 else 'FALLA'}")
    if ok2 and not ok1:
        print("   Se mueven cosas chicas y la imagen sigue igual: mueve la cámara o al protagonista.")
    if len(sys.argv) > 2:
        w = json.load(open(sys.argv[2]))
        w = w.get("words", w) if isinstance(w, dict) else w
        dicho = [(x.get("w") or x.get("word") or x.get("text") or "", x.get("t", x.get("start", 0))) for x in w]
        print("3. Se alcanza a decir antes de 1,5 s:", " ".join(t for t, s in dicho if float(s) < 1.5), "| ¿ya se dijo lo raro?, ¿parte con un lugar o una fecha?")
    print("Comienzo aprobado" if ok1 and ok2 else "Comienzo por arreglar")
    sys.exit(0 if ok1 and ok2 else 1)


if __name__ == "__main__":
    main()
