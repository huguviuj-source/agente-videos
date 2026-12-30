"""Prueba de Chatterbox (voz gratis, licencia MIT) con un guion nuestro. Corre en GitHub Actions, sin tarjeta de video.
Uso: python generar.py <texto.txt> <salida> <expresividad> <cfg> <velocidad>"""
import json, subprocess, sys, time
import numpy as np, soundfile as sf, torch
from huggingface_hub import hf_hub_download
from safetensors.torch import load_file
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

texto, salida, exa, cfg, vel = sys.argv[1], sys.argv[2], *map(float, sys.argv[3:6])
torch.set_num_threads(4); torch.manual_seed(7)
t0 = time.time()
m = ChatterboxMultilingualTTS.from_pretrained(device="cpu", t3_model="v3")
latam = "ResembleAI/Chatterbox-Multilingual-es-mx-latam"
estado = load_file(hf_hub_download(latam, "t3_es_mx_latam.safetensors"))
m.t3.load_state_dict(estado)
m.s3gen.load_state_dict(torch.load(hf_hub_download(latam, "s3gen_v3.pt"), map_location="cpu", weights_only=True), strict=False)
print(f"modelo listo en {time.time() - t0:.0f} s", flush=True)
trozos = []
for linea in [l.strip() for l in open(texto, encoding="utf8") if l.strip()]:
    t = time.time()
    w = m.generate(linea, language_id="es", exaggeration=exa, cfg_weight=cfg, temperature=0.7).squeeze(0).numpy()
    fuerte = np.where(np.abs(w) > 0.01)[0]
    w = w[max(0, fuerte[0] - 1200): fuerte[-1] + 2400] if len(fuerte) else w
    trozos += [w, np.zeros(int(m.sr * 0.12))]
    print(f"{len(w) / m.sr:.1f} s de voz en {time.time() - t:.0f} s: {linea}", flush=True)
sf.write(salida + ".wav", np.concatenate(trozos), m.sr)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", salida + ".wav", "-af", f"atempo={vel},loudnorm=I=-16", "-b:a", "128k", salida + ".mp3"], check=True)
from faster_whisper import WhisperModel
seg, _ = WhisperModel("small", device="cpu", compute_type="int8").transcribe(salida + ".mp3", language="es", word_timestamps=True)
ws = [{"w": x.word.strip(), "t": round(x.start, 3), "d": round(x.end - x.start, 3)} for s in seg for x in s.words]
json.dump(ws, open(salida + ".json", "w"), ensure_ascii=False)
print("lo que se entiende:", " ".join(x["w"] for x in ws)); print("total", round(time.time() - t0), "s")
