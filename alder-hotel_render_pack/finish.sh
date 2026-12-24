#!/usr/bin/env bash
# Encode frames (or segments.txt) + mix -> mp4, then QA.   bash finish.sh "Title Of Short"
# Audio: ONE linear gain to about -14 LUFS, then a -1 dBFS peak limiter. No compression and no dynamic
# normalisation, so the voice / music / SFX ratios that mix.py set are kept exactly.
set -e; T="${1:-short}"; F="out/${T// /-}.mp4"; mkdir -p out
LUFS=$(ffmpeg -nostats -i mix_raw.wav -af ebur128 -f null - 2>&1 | awk '/^ *I: /{v=$2} END{print v}')
[ -n "$LUFS" ] || { echo "could not measure loudness of mix_raw.wav"; exit 1; }
GAIN=$(awk -v l="$LUFS" 'BEGIN{printf "%.2f", -14 - l}')
echo "mix_raw.wav is $LUFS LUFS -> linear gain ${GAIN} dB, limiter at -1 dBFS"
ffmpeg -v error -y -i mix_raw.wav -af "volume=${GAIN}dB,alimiter=limit=0.891:attack=5:release=50:level=0" -ar 48000 -ac 2 mix.wav
if [ -f segments.txt ]; then VIN="-f concat -safe 0 -i segments.txt"; VC="-c:v copy"   # pre-encoded segments (GitHub Actions)
else VIN="-framerate 30 -i frames/f%04d.jpg"; VC="-c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p"; fi
ffmpeg -v error -y $VIN -i mix.wav -map 0:v:0 -map 1:a:0 $VC -c:a aac -b:a 192k -shortest -movflags +faststart "$F"
ffprobe -v error -show_entries format=duration -show_entries stream=width,height,r_frame_rate -of compact "$F"
echo "--- QA (empty = no black/frozen spans)"; ffmpeg -i "$F" -vf "freezedetect=n=0.0005:d=0.4,blackdetect=d=0.05" -an -f null - 2>&1 | grep -E "freeze_start|black_start" || true
ffmpeg -i "$F" -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$F"); SF=$(awk -v d="$DUR" 'BEGIN{printf "%.5f", 40/d}')   # 40 thumbnails spread over the whole video
ffmpeg -v error -y -i "$F" -vf "fps=${SF},scale=240:-1,tile=8x5" -frames:v 1 out/qa_sheet.jpg; echo "$F"
