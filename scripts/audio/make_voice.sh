#!/usr/bin/env bash
# One command: script.txt -> public/<name>/vo.mp3 + words.json (tight, natural pacing)
# usage: bash scripts/audio/make_voice.sh project/public/myvideo  "war:0:0.35,emus:0:0.3"(optional pads)
set -e; D=$1; H=$(dirname "$0")
python3 $H/tts.py $D/script.txt $D
python3 $H/tighten_vo.py $D/script.txt $D/vo_raw.mp3 $D/words_raw.json $D/vo_t.mp3 $D/words_t.json
if [ -n "$2" ]; then python3 $H/pad_vo.py $D/vo_t.mp3 $D/words_t.json $D/vo.mp3 $D/words.json "$2"; else cp $D/vo_t.mp3 $D/vo.mp3; cp $D/words_t.json $D/words.json; fi
python3 - "$D/words.json" <<'P'
import json,sys; W=json.load(open(sys.argv[1]))
for w in W: print(f"{round(w['t']*30):5d}f  {w['t']:6.2f}s  {w['w']}")
P
