#!/usr/bin/env bash
# FINAL RENDER + MASTER: render -> loudnorm -14 LUFS / -1 dBTP -> faststart mp4
# usage: bash scripts/qa/master.sh <CompositionId> out_name.mp4 [--gl=swangle]
set -e; ID=$1; NAME=$2; GL=${3:-}; cd "$(dirname "$0")/../../project"; mkdir -p out
npx remotion render src/index.ts $ID /tmp/hs_raw.mp4 --concurrency=2 $GL
ffmpeg -y -v error -i /tmp/hs_raw.mp4 -af "loudnorm=I=-14:TP=-1:LRA=11" -c:v copy -c:a aac -b:a 192k -movflags +faststart out/$NAME
bash ../scripts/qa/qa_audio.sh out/$NAME
echo "DONE -> project/out/$NAME"
