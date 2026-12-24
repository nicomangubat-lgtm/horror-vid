#!/usr/bin/env bash
# Render on your own machine, no GitHub.   bash render_local.sh "Title" [workers=2]
# Resumable: stop it any time and run it again, finished frames are skipped.
set -e; T="${1:-video}"; P="${2:-2}"
TOTAL=$(node -e "import('./web/story.js').then(m=>console.log(m.TOTAL))")
CH=$(( (TOTAL + P - 1) / P )); mkdir -p frames; export RESUME=1
for i in $(seq 0 $((P-1))); do
  a=$((i*CH)); b=$((a+CH-1)); [ "$b" -ge "$TOTAL" ] && b=$((TOTAL-1)); [ "$a" -le "$b" ] && node render.mjs frames "$a-$b" &
done; wait
python3 audio.py && python3 mix.py voice.mp3 music.wav sfx.wav
rm -f segments.txt; bash finish.sh "$T"
