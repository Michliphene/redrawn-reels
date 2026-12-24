#!/usr/bin/env bash
# freefall/tools/render.sh <composition> <episode folder>: mix, then the film in 3 parallel parts, −14 LUFS master, cover → freefall/out
set -euo pipefail; cd "$(dirname "$0")/../.."; C=$1; E=$2; O=${FREEFALL_OUT:-freefall/out}; export PYTHONUTF8=1; P=${3:-2}
python freefall/tools/audio.py "$E"; mkdir -p $O
npx remotion bundle freefall/src/index.ts --public-dir=freefall/public --out-dir=$O/bundle --log=error
N=$(node -e "const t=require('./freefall/public/$E/timings.json');console.log(Math.round(t.duration*30))"); : > $O/parts.txt; pids=()
for i in $(seq 0 $((P-1))); do a=$((N*i/P)); b=$((N*(i+1)/P-1)); echo "file '$C.p$i.mp4'" >> $O/parts.txt
  npx remotion render $O/bundle "$C" "$O/$C.p$i.mp4" --frames=$a-$b --muted --props='{"mute":true}' --gl=angle --codec=h264 --crf=22 --concurrency=2 --log=error & pids+=($!); done
for p in "${pids[@]}"; do wait $p; done
ffmpeg -y -loglevel error -f concat -safe 0 -i $O/parts.txt -i "freefall/public/$E/mix.wav" -map 0:v -map 1:a -c:v copy -af acompressor=threshold=-20dB:ratio=2.5:attack=8:release=160:makeup=2,loudnorm=I=-13:TP=-1.6:LRA=9,alimiter=limit=0.82:level=false -ar 48000 -c:a aac -b:a 192k -movflags +faststart -shortest "$O/$C.mp4"
npx remotion still $O/bundle "$C-cover" "$O/$C-cover.png" --gl=angle --log=error
rm -rf $O/bundle $O/$C.p*.mp4; ffmpeg -hide_banner -i "$O/$C.mp4" -af ebur128=peak=true -f null - 2>&1 | grep -E "Duration|I:|Peak:|Video:" | tail -4; echo "frames expected $N, got $(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$O/$C.mp4")"
ffmpeg -y -loglevel error -i "$O/$C.mp4" -vf scale=720:-2 -c:v libx264 -crf 26 -preset fast -c:a aac -b:a 128k -movflags +faststart "$O/${C}_phone.mp4"; ls -la $O
# every frame is checked: a lost 3D context shows up as one or more almost black or almost white frames
ffmpeg -hide_banner -i "$O/$C.mp4" -vf "scale=90:-1,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-" -an -f null - 2>/dev/null | python -c "
import sys,re
y=[float(m) for m in re.findall(r'YAVG=([\d.]+)',sys.stdin.read())]; bad=[(i,round(v)) for i,v in enumerate(y) if v<17 or v>200]
print('frames read',len(y),'min',min(y),'max',max(y),'suspect',bad)"
