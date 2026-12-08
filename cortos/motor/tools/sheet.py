#!/usr/bin/env python3
"""Hoja de contacto: python3 sheet.py <carpeta> <salida.jpg> [columnas]"""
import sys, glob, os
from PIL import Image, ImageDraw
files = sorted(glob.glob(os.path.join(sys.argv[1], "f*.jpg")))
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 8
tw = 240
ims = [Image.open(f) for f in files]
th = int(ims[0].height * tw / ims[0].width)
rows = (len(ims) + cols - 1) // cols
sheet = Image.new("RGB", (cols * tw, rows * (th + 18)), "#111")
d = ImageDraw.Draw(sheet)
for i, (f, im) in enumerate(zip(files, ims)):
    x, y = (i % cols) * tw, (i // cols) * (th + 18)
    sheet.paste(im.resize((tw, th)), (x, y + 18))
    d.text((x + 4, y + 3), os.path.basename(f)[1:-4], fill="#ddd")
sheet.save(sys.argv[2], quality=88)
