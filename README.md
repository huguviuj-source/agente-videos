# Agente de videos (TikTok + YouTube Shorts)

Genera y publica un video corto de historia cada día, automáticamente.

**Cómo funciona**
1. Claude (tarea programada diaria) escribe un guion en `guiones/` siguiendo `AGENTE.md`.
2. Al hacer push, GitHub Actions ejecuta `render.py`: voz IA (edge-tts), imágenes de
   Wikimedia Commons con zoom suave, subtítulos animados, y sube el MP4 como *release*.
3. Al día siguiente Claude programa ese video en TikTok y YouTube vía Metricool.

**Ajustes**
- Voz: campo `"voz"` en el guion (por defecto `es-MX-JorgeNeural`; otras: `es-ES-AlvaroNeural`, `es-CL-LorenzoNeural`).
- Música de fondo: deja archivos `.mp3` libres de derechos en `musica/`.
- Imágenes de respaldo: agrega el secreto `PEXELS_API_KEY` en Settings → Secrets → Actions.
- Generar un guion a mano: crea el JSON en `guiones/` y haz push.

Probar localmente: `pip install -r requirements.txt` y `python render.py guiones/ejemplo.json`.
