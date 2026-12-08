#!/usr/bin/env python3
"""Genera un video vertical (1080x1920) a partir de un guion JSON.

Uso:
    python render.py guiones/2026-12-08.json            # modo normal
    python render.py guiones/ejemplo.json --offline     # prueba sin internet

Formato del guion (JSON):
{
  "titulo": "El emperador que perdió una guerra contra conejos",
  "voz": "es-MX-JorgeNeural",            # opcional
  "escenas": [
    {"texto": "En 1807, Napoleón organizó una cacería...", "imagen": "Napoleon Bonaparte painting"},
    ...
  ],
  "descripcion": "Texto para TikTok/YouTube",
  "hashtags": ["#historia", "#curiosidades"]
}

Salida: salida/<nombre>.mp4 y salida/<nombre>.json (metadatos para publicar).
"""
import argparse
import asyncio
import json
import math
import os
import random
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

W, H, FPS = 1080, 1920, 30
VOZ_POR_DEFECTO = "es-MX-JorgeNeural"
UA = "AgenteVideos/1.0 (video generator; contact via repo)"
RAIZ = Path(__file__).resolve().parent


def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        sys.stderr.write(r.stderr[-3000:])
        raise RuntimeError("Falló: " + " ".join(cmd[:3]))
    return r.stdout


def duracion(path):
    out = run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
               "-of", "default=nw=1:nk=1", str(path)])
    return float(out.strip())


# ---------------------------------------------------------------- voz
async def _tts(texto, voz, destino):
    import edge_tts
    com = edge_tts.Communicate(texto, voz, rate="+8%", boundary="WordBoundary")
    palabras = []
    with open(destino, "wb") as f:
        async for ch in com.stream():
            if ch["type"] == "audio":
                f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                palabras.append({
                    "t": ch["offset"] / 1e7,
                    "d": ch["duration"] / 1e7,
                    "w": ch["text"],
                })
    return palabras


def tts(texto, voz, destino, offline=False):
    if offline:
        # audio silencioso con tiempos aproximados (para probar el montaje)
        ws = texto.split()
        dur = max(2.0, len(ws) * 0.38)
        run(["ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono",
             "-t", f"{dur:.2f}", "-q:a", "9", str(destino)])
        paso = dur / len(ws)
        return [{"t": i * paso, "d": paso * 0.9, "w": w} for i, w in enumerate(ws)]
    return asyncio.run(_tts(texto, voz, destino))


# ---------------------------------------------------------------- imágenes
def buscar_imagen(consulta, destino, usadas, offline=False):
    """Busca una imagen de dominio público / libre en Wikimedia Commons.
    Si hay PEXELS_API_KEY, la usa como respaldo."""
    if not offline:
        import requests
        s = requests.Session()
        s.headers["User-Agent"] = UA
        try:
            r = s.get("https://commons.wikimedia.org/w/api.php", params={
                "action": "query", "format": "json", "generator": "search",
                "gsrsearch": f"{consulta} filetype:bitmap", "gsrnamespace": 6,
                "gsrlimit": 12, "prop": "imageinfo", "iiprop": "url|size|extmetadata",
                "iiurlwidth": 1600,
            }, timeout=30)
            paginas = sorted((r.json().get("query", {}).get("pages", {}) or {}).values(),
                             key=lambda p: p.get("index", 99))
            for p in paginas:
                ii = (p.get("imageinfo") or [{}])[0]
                url = ii.get("thumburl") or ii.get("url")
                if not url or url in usadas or ii.get("width", 0) < 500:
                    continue
                lic = ii.get("extmetadata", {}).get("LicenseShortName", {}).get("value", "")
                img = s.get(url, timeout=60)
                if img.ok and len(img.content) > 20000:
                    destino.write_bytes(img.content)
                    usadas.add(url)
                    return {"fuente": "Wikimedia Commons", "titulo": p.get("title"), "licencia": lic}
        except Exception as e:  # noqa
            print("  Wikimedia falló:", e)
        clave = os.environ.get("PEXELS_API_KEY")
        if clave:
            try:
                r = s.get("https://api.pexels.com/v1/search", headers={"Authorization": clave},
                          params={"query": consulta, "orientation": "portrait", "per_page": 10}, timeout=30)
                for f in r.json().get("photos", []):
                    url = f["src"]["large2x"]
                    if url in usadas:
                        continue
                    destino.write_bytes(s.get(url, timeout=60).content)
                    usadas.add(url)
                    return {"fuente": "Pexels", "titulo": f.get("url"), "licencia": "Pexels"}
            except Exception as e:  # noqa
                print("  Pexels falló:", e)
    # Respaldo: fondo de color con el texto de la consulta
    color = random.choice(["0x2b1d0e", "0x1d2b3a", "0x3a1d1d", "0x1e2e1e"])
    run(["ffmpeg", "-y", "-f", "lavfi", "-i", f"color=c={color}:s=1600x2400",
         "-frames:v", "1", str(destino)])
    return {"fuente": "fondo", "titulo": consulta, "licencia": "-"}


# ---------------------------------------------------------------- clips
def clip_ken_burns(img, dur, destino, i):
    frames = max(1, int(math.ceil(dur * FPS)))
    zin = i % 2 == 0
    z = f"min(1+0.12*on/{frames},1.12)" if zin else f"max(1.12-0.12*on/{frames},1)"
    # fondo desenfocado + imagen completa encima, luego zoom suave
    vf = (
        f"[0:v]scale={W*2}:{H*2}:force_original_aspect_ratio=increase,crop={W*2}:{H*2},"
        f"boxblur=30:5,eq=brightness=-0.15[bg];"
        f"[0:v]scale={W*2}:{H*2}:force_original_aspect_ratio=decrease[fg];"
        f"[bg][fg]overlay=(W-w)/2:(H-h)/2,"
        f"zoompan=z='{z}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={frames}:s={W}x{H}:fps={FPS},"
        f"vignette=PI/5,format=yuv420p"
    )
    run(["ffmpeg", "-y", "-loop", "1", "-i", str(img), "-filter_complex", vf,
         "-frames:v", str(frames), "-c:v", "libx264", "-preset", "veryfast",
         "-crf", "20", str(destino)])


# ---------------------------------------------------------------- subtítulos
def ts(t):
    h, rem = divmod(t, 3600)
    m, s = divmod(rem, 60)
    return f"{int(h)}:{int(m):02d}:{s:05.2f}"


def escribir_ass(palabras, destino, titulo):
    cab = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Sub,DejaVu Sans,92,&H00FFFFFF,&H0000FFFF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,7,3,5,60,60,0,1
Style: Titulo,DejaVu Sans,64,&H0000E1FF,&H0000FFFF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,6,2,8,60,60,170,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    lineas = []
    if titulo:
        lineas.append(f"Dialogue: 1,{ts(0)},{ts(3.0)},Titulo,,0,0,0,,{{\\fad(150,300)}}{titulo.upper()}")
    # grupos de hasta 3 palabras; la palabra que suena se resalta en amarillo
    grupos, g = [], []
    for idx, p in enumerate(palabras):
        g.append(p)
        sig = palabras[idx + 1] if idx + 1 < len(palabras) else None
        pausa = sig is not None and sig["t"] - (p["t"] + p["d"]) > 0.25
        if len(g) == 3 or pausa or p.get("fin_escena") or p["w"].endswith((".", ",", "?", "!", ":", ";")):
            grupos.append(g)
            g = []
    if g:
        grupos.append(g)
    for gi, g in enumerate(grupos):
        fin_grupo = grupos[gi + 1][0]["t"] if gi + 1 < len(grupos) else g[-1]["t"] + g[-1]["d"] + 0.3
        for k, p in enumerate(g):
            ini = p["t"]
            fin = g[k + 1]["t"] if k + 1 < len(g) else fin_grupo
            txt = " ".join(
                ("{\\c&H0000FFFF&\\fscx110\\fscy110}" + q["w"].upper() + "{\\r}") if j == k else q["w"].upper()
                for j, q in enumerate(g)
            )
            lineas.append(f"Dialogue: 0,{ts(ini)},{ts(fin)},Sub,,0,0,0,,{txt}")
    destino.write_text(cab + "\n".join(lineas) + "\n", encoding="utf-8")


# ---------------------------------------------------------------- principal
def render(guion_path, offline=False, salida_dir=None):
    guion = json.loads(Path(guion_path).read_text(encoding="utf-8"))
    nombre = Path(guion_path).stem
    salida_dir = Path(salida_dir or RAIZ / "salida")
    salida_dir.mkdir(parents=True, exist_ok=True)
    voz = guion.get("voz") or VOZ_POR_DEFECTO
    tmp = Path(tempfile.mkdtemp(prefix="vid_"))
    usadas, creditos, todas, t0 = set(), [], [], 0.0
    audios, clips = [], []
    try:
        for i, esc in enumerate(guion["escenas"]):
            print(f"Escena {i+1}/{len(guion['escenas'])}")
            a = tmp / f"a{i}.mp3"
            ws = tts(esc["texto"], voz, a, offline)
            d = duracion(a) + 0.15
            for k, w in enumerate(ws):
                todas.append({**w, "t": w["t"] + t0, "fin_escena": k == len(ws) - 1})
            img = tmp / f"i{i}.jpg"
            creditos.append(buscar_imagen(esc.get("imagen") or esc["texto"][:60], img, usadas, offline))
            c = tmp / f"c{i}.mp4"
            clip_ken_burns(img, d, c, i)
            audios.append((a, d))
            clips.append(c)
            t0 += d

        # unir clips de video
        lst = tmp / "clips.txt"
        lst.write_text("".join(f"file '{c.as_posix()}'\n" for c in clips))
        video = tmp / "video.mp4"
        run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(video)])

        # unir audio (cada escena rellenada a su duración exacta)
        partes = []
        for i, (a, d) in enumerate(audios):
            p = tmp / f"ap{i}.wav"
            run(["ffmpeg", "-y", "-i", str(a), "-af", f"apad=whole_dur={d:.3f}", "-ar", "44100",
                 "-ac", "2", str(p)])
            partes.append(p)
        alst = tmp / "audios.txt"
        alst.write_text("".join(f"file '{p.as_posix()}'\n" for p in partes))
        voz_wav = tmp / "voz.wav"
        run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(alst), "-c", "copy", str(voz_wav)])

        # música de fondo opcional: cualquier mp3 en musica/
        musica = sorted((RAIZ / "musica").glob("*.mp3")) if (RAIZ / "musica").exists() else []
        ass = tmp / "subs.ass"
        escribir_ass(todas, ass, guion.get("titulo_en_pantalla", ""))
        final = salida_dir / f"{nombre}.mp4"
        ass_esc = ass.as_posix().replace(":", "\\:")
        cmd = ["ffmpeg", "-y", "-i", str(video), "-i", str(voz_wav)]
        if musica:
            cmd += ["-stream_loop", "-1", "-i", str(random.choice(musica))]
            af = ("[1:a]loudnorm=I=-14:TP=-1.5:LRA=11[vz];[2:a]volume=0.10[m];"
                  "[vz][m]amix=inputs=2:duration=first:dropout_transition=0:normalize=0[a]")
        else:
            af = "[1:a]loudnorm=I=-14:TP=-1.5:LRA=11[a]"
        cmd += ["-filter_complex", f"[0:v]ass='{ass_esc}',scale=out_range=tv,format=yuv420p[v];{af}", "-map", "[v]", "-map", "[a]",
                "-c:v", "libx264", "-preset", "medium", "-crf", "21", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "160k", "-ar", "44100", "-movflags", "+faststart", "-shortest", str(final)]
        run(cmd)

        meta = {
            "video": final.name,
            "duracion_s": round(duracion(final), 1),
            "titulo": guion.get("titulo", nombre),
            "descripcion": guion.get("descripcion", ""),
            "hashtags": guion.get("hashtags", []),
            "creditos_imagenes": creditos,
        }
        (salida_dir / f"{nombre}.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
        print("Listo:", final, f"({meta['duracion_s']} s)")
        return final
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("guiones", nargs="+")
    ap.add_argument("--offline", action="store_true", help="prueba sin internet (sin voz ni imágenes reales)")
    ap.add_argument("--salida", default=None)
    a = ap.parse_args()
    for g in a.guiones:
        render(g, a.offline, a.salida)
