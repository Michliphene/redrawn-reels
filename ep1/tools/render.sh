#!/usr/bin/env bash
# ep1/tools/render.sh <redrawn|ungraded|sillage>: mix → video → −14 LUFS master + phone copy + cover, into ep1/out
set -euo pipefail; cd "$(dirname "$0")/../.."; C=$1; export PYTHONUTF8=1 REMOTION_CHROME=
python ep1/tools/audio.py "$C"
npx remotion render ep1/src/index.ts "$C" "ep1/out/$C.raw.mp4" --public-dir=ep1/public --codec=h264 --crf=${3:-18} --concurrency="${2:-4}" --log=error
ffmpeg -y -loglevel error -i "ep1/out/$C.raw.mp4" -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k -movflags +faststart "ep1/out/$C.mp4"; rm "ep1/out/$C.raw.mp4"
npx remotion still ep1/src/index.ts "$C-cover" "ep1/out/$C-cover.png" --public-dir=ep1/public --log=error
ffmpeg -hide_banner -i "ep1/out/$C.mp4" -af ebur128=peak=true -f null - 2>&1 | grep -E "Duration|I:|Peak:|Video:" | tail -5; ls -la "ep1/out/$C.mp4"
