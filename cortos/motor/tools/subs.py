#!/usr/bin/env python3
"""Subtítulos palabra por palabra (ASS) desde words.json (+ guion.txt para recuperar la puntuación).

Uso: python3 subs.py words.json guion.txt salida.ass [carpeta_de_cuadros]

Estilo: Archivo Black (cortos/motor/fonts), blanco con borde negro grueso, siempre a la misma altura (73 % del alto),
fuera de la zona de botones de TikTok/YouTube. Si se da la carpeta de cuadros (con los caras_*.json que escribe
render.mjs), cada bloque busca la altura que no tapa ninguna cara; si no hay choque se queda en la de siempre. Cada bloque tiene 1-3 palabras (máx ~14 letras, corta en la
puntuación) y aparece con un pequeño "pop".
Si al lado de words.json hay un zonas.json, sus cajas tampoco se tapan (un puntaje, un letrero, un animal):
[{"de": cuadro, "a": cuadro, "caja": [x0, y0, x1, y1]}], en fracciones de la pantalla.
"""
import glob, json, os, re, sys
from pathlib import Path

PUNCT = ".,;:!?¡¿…\"'"
FUNC = set("a al con de del el en la las lo los mi no se si su sus un una y que por para tu ya".split())


def tc(t):
    t = max(0.0, t)
    h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"


FPS = 30
Y0 = 1410                                   # altura normal (73 % del alto), siempre la misma mientras no tape una cara (2026-12-30: antes saltaba 6 a 16 veces por corto)
ALTURAS = [1410, 1500, 1300, 1190, 1080, 330, 430]  # centro del texto, en orden de preferencia (abajo de 1560 están los botones)
SALTO = 0.9                                 # lo que cuesta cambiar de altura: equivale a tapar un 4 % de una cara


FIJAS = []                                  # alturas puestas a mano en zonas.json


def leer_caras(carpeta):
    """{cuadro: [[x0, y0, x1, y1], ...]} en fracciones de la pantalla"""
    caras = {}
    for a in glob.glob(os.path.join(carpeta, "caras_*.json")):
        caras.update({int(k): v for k, v in json.loads(Path(a).read_text()).items()})
    return caras


def sumar_zonas(caras, wj):
    """agrega a las caras las cajas de zonas.json (junto a words.json), si existe"""
    z = Path(wj).with_name("zonas.json")
    for d in json.loads(z.read_text()) if z.exists() else []:
        if "fija" in d:                      # {"de", "a", "fija": y}: el texto que parte entre esos cuadros va a esa altura, sin calcular
            FIJAS.append((d["de"], d["a"], d["fija"]))
            continue
        for f in range(d["de"], d["a"] + 1):
            caras[f] = caras.get(f, []) + [d["caja"]]
    return caras


def tapa(caras, t0, t1, y, letras):
    """parte de cara tapada (0 = nada, 1 = una cara entera) por un texto centrado en y durante [t0, t1]; el peor cuadro"""
    ancho = min(0.94, (letras * 74 + 40) / 1080)
    x0, x1, ya, yb = 0.5 - ancho / 2, 0.5 + ancho / 2, (y - 66) / 1920, (y + 66) / 1920
    peor = 0.0
    for f, cs in caras.items():
        if not t0 * FPS - 3 <= f <= t1 * FPS + 3:
            continue
        for a, b, c, d in cs:
            if d - b < 0.022:                # cara de un personaje lejano: no se distingue
                continue
            b += (d - b) * 0.12              # la frente y el pelo se pueden rozar; ojos y boca no
            w, h = min(c, x1) - max(a, x0), min(d, yb) - max(b, ya)
            if w > 0 and h > 0:
                peor = max(peor, w * h / ((c - a) * (d - b)))
    return peor


def elegir_alturas(bloques, caras):
    """bloques: [(t0, t1, texto)] -> altura de cada uno. No tapar caras manda; después, cambiar de altura lo menos posible:
    se mira el corto entero, para no bajar y volver a subir por un solo texto"""
    total, camino = {y: 0.0 for y in ALTURAS}, []
    for t0, t1, txt in bloques:
        fija = next((y for de, a, y in FIJAS if de <= round(t0 * FPS) <= a), None)
        opciones = [fija] if fija else ALTURAS
        nuevo, desde = {}, {}
        for y in opciones:
            propio = 20 * tapa(caras, t0, t1, y, len(txt)) + 0.12 * (ALTURAS.index(y) if y in ALTURAS else 0)
            antes = min(total, key=lambda p: total[p] + (SALTO if p != y else 0))
            nuevo[y], desde[y] = total[antes] + (SALTO if antes != y else 0) + propio, antes
        total = nuevo
        camino.append(desde)
    if not camino:
        return []
    y = min(total, key=total.get)
    ys = [y]
    for desde in reversed(camino[1:]):
        y = desde[y]
        ys.append(y)
    return ys[::-1]


def main():
    wj, guion, out = sys.argv[1:4]
    caras = sumar_zonas(leer_caras(sys.argv[4]) if len(sys.argv) > 4 else {}, wj)
    evs = bloques_de(wj, guion)
    ys = elegir_alturas(evs, caras)
    ev = [f"Dialogue: 0,{tc(t0)},{tc(t1)},W,,0,0,0,,{{\\pos(540,{y})\\fscx112\\fscy112\\t(0,90,\\fscx100\\fscy100)}}{txt}"
          for (t0, t1, txt), y in zip(evs, ys)]
    escribir(out, ev)
    saltos = sum(a != b for a, b in zip(ys, ys[1:]))
    print(f"{len(ev)} subtítulos" + (f", cambian de altura {saltos} veces para no tapar caras" if caras else "")
          + (". Son muchas: deja libre la franja del 70 al 77 % del alto en esos planos" if saltos > 5 else ""))


def bloques_de(wj, guion):
    """[(t0, t1, texto)] de cada bloque en pantalla"""
    words = json.loads(Path(wj).read_text(encoding="utf-8"))["words"]
    toks = " ".join(l.strip() for l in Path(guion).read_text(encoding="utf-8").splitlines() if l.strip()).split()
    toks = [t for t in toks if t.strip(PUNCT)]
    if len(toks) == len(words) and all(t.strip(PUNCT).lower() == w["w"].strip(PUNCT).lower() for t, w in zip(toks, words)):
        texts = [t.replace("...", "…") for t in toks]
    else:
        texts = [w["w"] for w in words]
    texts = [t.strip("\"'") for t in texts]

    # bloques
    blocks, cur = [], []
    for i, (t, w) in enumerate(zip(texts, words)):
        cur.append((t, w))
        txt = " ".join(x[0] for x in cur)
        nxt = texts[i + 1] if i + 1 < len(texts) else ""
        corta = re.search(r"[.,;:!?…]$", t) or len(cur) >= 3 or len(txt) + 1 + len(nxt) > 15
        corta = corta or (i + 1 < len(words) and words[i + 1]["t"] - (w["t"] + w["d"]) > 0.25)
        # palabras de una o dos letras se pegan a la siguiente

        if corta:
            corto = lambda x: x[0].lower() in FUNC
            if all(corto(x) for x in cur) and nxt:  # solo "de la": seguir juntando
                continue
            if len(cur) > 1 and corto(cur[-1]) and nxt:  # "la", "del", "de"... van con la palabra siguiente
                blocks.append(cur[:-1]); cur = [cur[-1]]
            else:
                blocks.append(cur); cur = []
    if cur:
        blocks.append(cur)

    ev = []
    for k, b in enumerate(blocks):
        t0 = b[0][1]["t"]
        fin = b[-1][1]["t"] + b[-1][1]["d"]
        sig = blocks[k + 1][0][1]["t"] if k + 1 < len(blocks) else fin + 0.4
        t1 = sig - 0.03 if sig - fin < 0.5 else fin + 0.25
        txt = " ".join(x[0] for x in b)
        ev.append((max(0.0, t0 - 0.03), t1 - 0.01, txt))
    return ev


def escribir(out, ev):
    head = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: W,Archivo Black,108,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,1,0,1,9,3,5,50,50,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    Path(out).write_text(head + "\n".join(ev) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
