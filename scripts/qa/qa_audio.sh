#!/usr/bin/env bash
# AUDIO QA on the final mp4: loudness (target -14 LUFS, true peak <= -1 dBTP), and VO dead-air check.
# usage: bash scripts/qa/qa_audio.sh out/video.mp4 [project/public/<name>/vo.mp3]
V=$1; VO=$2
echo "== Loudness ==";  ffmpeg -nostats -i "$V" -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
if [ -n "$VO" ]; then echo "== VO silences > 0.45 s (should be none except planned dramatic pads) =="; ffmpeg -i "$VO" -af silencedetect=n=-40dB:d=0.45 -f null - 2>&1 | grep silence_duration; fi
echo "== Clipping check =="; ffmpeg -i "$V" -af volumedetect -f null - 2>&1 | grep -E "max_volume"
