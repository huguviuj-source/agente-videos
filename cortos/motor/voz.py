#!/usr/bin/env python3
"""Genera voice.mp3 + words.json para cortos/<slug>/ a partir de guion.txt.
Motor por defecto: ElevenLabs (voz Rodrigo, Multilingual v2) con marcas de tiempo por carácter -> palabras.
Requiere ELEVENLABS_API_KEY. meta.json puede cambiar: motor ("elevenlabs" | "edge"), voice_id, model_id, ajustes.
"""
import asyncio, base64, json, os, sys, urllib.request
from pathlib import Path

ELEVEN = {
    "voice_id": "Ol36Ik3IUXEnXKMyM7Sr",  # Rodrigo - Spanish Entertainment Host
    "model_id": "eleven_multilingual_v2",
    "voice_settings": {"stability": 0.45, "similarity_boost": 0.75, "style": 0.0, "use_speaker_boost": True, "speed": 1.2},
}

def eleven(texto, meta, d):
    key = os.environ.get("ELEVENLABS_API_KEY")
    if not key:
        sys.exit("Falta el secreto ELEVENLABS_API_KEY (Settings > Secrets and variables > Actions).")
    cfg = {**ELEVEN, **{k: meta[k] for k in ("voice_id", "model_id") if k in meta}}
    vs = {**ELEVEN["voice_settings"], **meta.get("voice_settings", {})}
    body = json.dumps({"text": texto, "model_id": cfg["model_id"], "voice_settings": vs}).encode()
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{cfg['voice_id']}/with-timestamps?output_format=mp3_44100_128",
                                 data=body, headers={"xi-api-key": key, "Content-Type": "application/json"})
    try:
        r = json.load(urllib.request.urlopen(req, timeout=180))
    except urllib.error.HTTPError as e:
        sys.exit(f"ElevenLabs respondió {e.code}: {e.read().decode()[:400]}")
    (d / "voice.mp3").write_bytes(base64.b64decode(r["audio_base64"]))
    al = r.get("normalized_alignment") or r["alignment"]
    ch, t0, t1 = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
    words, cur, ws = [], "", None
    for c, a, b in zip(ch, t0, t1):
        if c.isspace():
            if cur: words.append({"w": cur.strip(".,;:!?¡¿…\"'"), "t": round(ws, 3), "d": round(we - ws, 3)}); cur = ""
            continue
        if not cur: ws = a
        cur += c; we = b
    if cur: words.append({"w": cur.strip(".,;:!?¡¿…\"'"), "t": round(ws, 3), "d": round(we - ws, 3)})
    words = [w for w in words if w["w"]]
    return {"motor": "elevenlabs", "voz": cfg["voice_id"], "model": cfg["model_id"], "settings": vs, "words": words}

async def edge(texto, meta, d):
    import edge_tts
    voz, vel = meta.get("voz", "es-CL-LorenzoNeural"), meta.get("velocidad", "+6%")
    com = edge_tts.Communicate(texto, voz, rate=vel, boundary="WordBoundary")
    words = []
    with open(d / "voice.mp3", "wb") as f:
        async for c in com.stream():
            if c["type"] == "audio": f.write(c["data"])
            elif c["type"] == "WordBoundary": words.append({"w": c["text"], "t": round(c["offset"] / 1e7, 3), "d": round(c["duration"] / 1e7, 3)})
    return {"motor": "edge", "voz": voz, "words": words}

def main(d: Path):
    meta = json.loads((d / "meta.json").read_text(encoding="utf-8")) if (d / "meta.json").exists() else {}
    texto = " ".join(l.strip() for l in (d / "guion.txt").read_text(encoding="utf-8").splitlines() if l.strip())
    out = asyncio.run(edge(texto, meta, d)) if meta.get("motor") == "edge" else eleven(texto, meta, d)
    (d / "words.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    print(d.name, out["motor"], len(out["words"]), "palabras")

for a in sys.argv[1:]:
    main(Path(a))
