#!/usr/bin/env python3
"""Genera voice.mp3 + words.json para cortos/<slug>/ a partir de guion.txt (edge-tts, gratis)."""
import asyncio, json, sys
from pathlib import Path
import edge_tts

async def main(d: Path):
    meta = json.loads((d / "meta.json").read_text(encoding="utf-8")) if (d / "meta.json").exists() else {}
    texto = " ".join(l.strip() for l in (d / "guion.txt").read_text(encoding="utf-8").splitlines() if l.strip())
    voz, vel = meta.get("voz", "es-CL-LorenzoNeural"), meta.get("velocidad", "+6%")
    com = edge_tts.Communicate(texto, voz, rate=vel, boundary="WordBoundary")
    words = []
    with open(d / "voice.mp3", "wb") as f:
        async for ch in com.stream():
            if ch["type"] == "audio":
                f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                words.append({"w": ch["text"], "t": round(ch["offset"] / 1e7, 3), "d": round(ch["duration"] / 1e7, 3)})
    (d / "words.json").write_text(json.dumps({"voz": voz, "words": words}, ensure_ascii=False, indent=1), encoding="utf-8")
    print(d.name, len(words), "palabras")

for a in sys.argv[1:]:
    asyncio.run(main(Path(a)))
