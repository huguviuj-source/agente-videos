#!/usr/bin/env python3
"""Arma lo que ve el evaluador, sin nada de cómo se hizo el video.

  python3 tools/hoja_evaluador.py <video.mp4 | carpeta de cuadros del borrador> <salida> [--words words.json] [--fps 30]

Deja en <salida>/ (se borra antes si existe):
  1_gancho.jpg          los primeros 3 s, un cuadro cada 0,33 s
  2_...jpg, 3_...jpg    el resto, un cuadro cada 0,75 s, 8 por hoja, en orden
  voz.txt               lo que dice la voz en cada segundo (si hay words.json)
Cada cuadro lleva su segundo arriba. Un borrador sin subtítulos quemados se entiende con voz.txt.
"""
import sys, os, re, glob, json, shutil, subprocess, tempfile
from PIL import Image, ImageDraw, ImageFont

a = sys.argv[1:]
def opt(n, d=None):
    if n in a:
        i = a.index(n); v = a[i + 1]; del a[i:i + 2]; return v
    return d
words, fps = opt("--words"), float(opt("--fps", 30))
if len(a) != 2: sys.exit(__doc__)
src, out = a
shutil.rmtree(out, ignore_errors=True); os.makedirs(out)
W, H, COLS = 380, 676, 4
fuente = next((f for f in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",) if os.path.exists(f)), None)
F = ImageFont.truetype(fuente, 24) if fuente else ImageFont.load_default()

if os.path.isdir(src):                                  # borrador: f00012.jpg, con saltos
    fs = {int(re.sub(r"\D", "", os.path.basename(f))): f for f in glob.glob(os.path.join(src, "f*.jpg"))}
    if not fs: sys.exit("No hay cuadros f*.jpg en " + src)
    dur = (max(fs) + 1) / fps
    def cuadro(t): return Image.open(fs[min(fs, key=lambda n: abs(n - t * fps))]).convert("RGB")
else:                                                   # video: se extrae una vez a 12 cuadros por segundo
    dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src]))
    tmp = tempfile.mkdtemp()
    subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-vf", f"fps=12,scale={W}:{H}", "-q:v", "3", tmp + "/%05d.jpg"], check=True)
    n = len(glob.glob(tmp + "/*.jpg"))
    def cuadro(t): return Image.open(f"{tmp}/{min(n, max(1, round(t * 12) + 1)):05d}.jpg").convert("RGB")

def hoja(ts, nombre):
    filas = -(-len(ts) // COLS)
    im = Image.new("RGB", (COLS * (W + 8), filas * (H + 38)), "#111"); d = ImageDraw.Draw(im)
    for i, t in enumerate(ts):
        x, y = (i % COLS) * (W + 8), (i // COLS) * (H + 38)
        im.paste(cuadro(t).resize((W, H)), (x, y + 34)); d.text((x + 6, y + 3), f"{t:.1f} s", fill="#fff", font=F)
    im.save(os.path.join(out, nombre), quality=86)

hoja([i / 3 for i in range(9)], "1_gancho.jpg")
ts, t = [], 3.0
while t < dur - .15: ts.append(t); t += .75
ts.append(max(0, dur - .08))
for k in range(0, len(ts), 8): hoja(ts[k:k + 8], f"{k // 8 + 2}_{int(ts[k]):02d}s_a_{int(ts[min(k + 7, len(ts) - 1)]):02d}s.jpg")

if words:
    L = {}
    for w in json.load(open(words))["words"]:
        L.setdefault(int(w["t"]), []).append(w["w"])
    open(os.path.join(out, "voz.txt"), "w").write("".join(f"{s:>3} s  {' '.join(L[s])}\n" for s in sorted(L)))
print(f"{dur:.1f} s", *sorted(os.listdir(out)))
