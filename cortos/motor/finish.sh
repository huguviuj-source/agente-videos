#!/usr/bin/env bash
# Une cuadros + mezcla: una ganancia lineal a ~-14 LUFS + limitador -1 dBFS, H.264 CRF 17 + AAC, control de calidad.
# Uso: bash finish.sh <carpeta_cuadros> <mix.wav> <salida.mp4> [subtitulos.ass]
set -euo pipefail
FR=$1; MIX=$2; OUT=$3; SUBS=${4:-}
VF="null"; [ -n "$SUBS" ] && VF="ass=$SUBS:fontsdir=$(dirname "$0")/fonts"
I=$(ffmpeg -hide_banner -nostats -i "$MIX" -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1 | awk '{print $2}')
G=$(python3 -c "print(round(-14 - ($I), 2))")
echo "sonoridad medida: $I LUFS -> ganancia $G dB"
ffmpeg -y -v error -framerate 30 -i "$FR/f%04d.jpg" -i "$MIX" -vf "$VF" \
  -af "volume=${G}dB,alimiter=limit=0.891:attack=5:release=50:level=disabled" \
  -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 192k -ar 44100 -shortest "$OUT"
echo "--- QA"
ffmpeg -hide_banner -nostats -i "$OUT" -vf "freezedetect=n=0.001:d=0.4,blackdetect=d=0.1" -af ebur128 -f null - 2>&1 | grep -E "freeze_duration|black_start|^\s+I:" || true
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT")
ffmpeg -y -v error -i "$OUT" -vf "fps=8/$D,scale=180:-1,tile=8x1" -frames:v 1 "${OUT%.mp4}_qa.jpg"
echo "listo: $OUT ($D s)"
