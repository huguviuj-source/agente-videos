#!/usr/bin/env python3
"""cortos/<slug>/voz_eleven.json (url firmada + words del conector de ElevenLabs) -> voice.mp3 + words.json.
Lo corre GitHub Actions ("Voz de cortos"), porque la nube del agente no puede bajar el mp3."""
import json, sys, urllib.request
from pathlib import Path
d = Path(sys.argv[1]); v = json.loads((d / "voz_eleven.json").read_text(encoding="utf-8"))
urllib.request.urlretrieve(v["url"], d / "voice.mp3")
words = []
for w in v["words"]:
    if w.get("type", "word") != "word": continue
    t = w["text"].strip(".,;:!?¡¿…\"'")
    if t: words.append({"w": t, "t": round(w["start"], 3), "d": round(max(0.05, w["end"] - w["start"]), 3)})
out = {"motor": "elevenlabs", "fuente": "conector", "voz": v.get("voice_id"), "model": v.get("model_id"), "duracion": v.get("duracion"), "words": words}
(d / "words.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
print(d.name, len(words), "palabras")
