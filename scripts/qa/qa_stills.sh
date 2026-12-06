#!/usr/bin/env bash
# PRE-RENDER QA: render stills and build contact sheets so the AI (or you) can LOOK at every shot before the full render.
# usage: bash scripts/qa/qa_stills.sh <CompositionId> "<frames space separated>" [--gl=swangle]
#   e.g. bash scripts/qa/qa_stills.sh EmuWar2 "10 40 120 200 330 460 520 600 625 700"
#   Tip: pass every scene start+10, every scene middle, and every punchline frame from words.json.
set -e
ID=$1; FRAMES=$2; GL=${3:-}; cd "$(dirname "$0")/../../project"
OUT=../qa_out/$ID; rm -rf $OUT; mkdir -p $OUT
npx remotion bundle src/index.ts --out-dir /tmp/hs_bundle > /dev/null
for f in $FRAMES; do npx remotion still /tmp/hs_bundle $ID $OUT/f$(printf %05d $f).png --frame=$f --scale=0.3 $GL > /dev/null; echo "still $f"; done
N=$(ls $OUT/*.png | wc -l); COLS=$(( N < 8 ? N : 8 ))
ffmpeg -v error -y -pattern_type glob -i "$OUT/f*.png" -vf "drawtext=text='%{eif\:n\:d}':x=8:y=8:fontsize=22:fontcolor=yellow:box=1:boxcolor=black@.6,tile=${COLS}x$(( (N + COLS - 1) / COLS ))" $OUT/contact.jpg 2>/dev/null || \
ffmpeg -v error -y -pattern_type glob -i "$OUT/f*.png" -vf "tile=${COLS}x$(( (N + COLS - 1) / COLS ))" $OUT/contact.jpg
python3 ../scripts/qa/qa_frames.py $OUT
echo "Contact sheet: $OUT/contact.jpg  -> OPEN IT AND RUN THE CHECKLIST (SKILL.md section 13)"
