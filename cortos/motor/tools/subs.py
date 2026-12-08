#!/usr/bin/env python3
"""Subtítulos palabra por palabra (ASS) desde words.json (+ guion.txt para recuperar la puntuación).

Uso: python3 subs.py words.json guion.txt salida.ass

Estilo: Archivo Black (cortos/motor/fonts), blanco con borde negro grueso, al centro un poco bajo la mitad,
fuera de la zona de botones de TikTok/YouTube. Cada bloque tiene 1-3 palabras (máx ~14 letras, corta en la
puntuación) y aparece con un pequeño "pop".
"""
import json, re, sys
from pathlib import Path

PUNCT = ".,;:!?¡¿…\"'"
FUNC = set("a al con de del el en la las lo los mi no se si su sus un una y que por para tu ya".split())


def tc(t):
    t = max(0.0, t)
    h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"


def main():
    wj, guion, out = sys.argv[1:4]
    words = json.loads(Path(wj).read_text(encoding="utf-8"))["words"]
    toks = " ".join(l.strip() for l in Path(guion).read_text(encoding="utf-8").splitlines() if l.strip()).split()
    toks = [t for t in toks if t.strip(PUNCT)]
    if len(toks) == len(words) and all(t.strip(PUNCT).lower() == w["w"].strip(PUNCT).lower() for t, w in zip(toks, words)):
        texts = [t.replace("...", "…") for t in toks]
    else:
        texts = [w["w"] for w in words]
    texts = [t.strip("¡¿\"'") for t in texts]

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
        # \pos: centro a 62 % del alto; pop de 112 % a 100 % en 90 ms
        ev.append(f"Dialogue: 0,{tc(t0 - 0.03)},{tc(t1 - 0.01)},W,,0,0,0,,{{\\pos(540,1190)\\fscx112\\fscy112\\t(0,90,\\fscx100\\fscy100)}}{txt}")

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
    print(f"{len(ev)} subtítulos")


if __name__ == "__main__":
    main()
