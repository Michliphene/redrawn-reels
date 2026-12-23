#!/usr/bin/env bash
# raea/ep1/render.sh <redrawn|ungraded|sillage>: 3D film (raea) + the mix of ep1/public/<ch>/mix.wav → out/<ch>-raea.mp4 (−14 LUFS)
set -euo pipefail; cd "$(dirname "$0")"; C=$1; RAEA="${RAEA_BIN:-$HOME/.raea/versions/0.1.8-rc11/raea/bin/raea.exe}"
[ -d compositions/media ] || ./setup.sh; [ -f ../../ep1/public/$C/mix.wav ] || (cd ../.. && python ep1/tools/audio.py $C)
"$RAEA" render compositions/$C.tsx --composition $C -o out/$C.raw.mp4 --kbps 30000 --manifest out/$C.render.json 2>&1 | tail -5 || true  # raea exits non-zero when flowers, tiles or signs overlap on purpose
[ -s out/$C.raw.mp4 ] && ffprobe -v error out/$C.raw.mp4
D=../../deliverables/ep1-neuf/$C/$C-ep1.mp4  # same sound, bit for bit, as the Remotion version when it is on disk
if [ -s "$D" ]; then A=(-i "$D" -map 0:v -map 1:a -c:a copy); else A=(-i ../../ep1/public/$C/mix.wav -map 0:v -map 1:a -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k); fi
ffmpeg -y -loglevel error -i out/$C.raw.mp4 "${A[@]}" -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -movflags +faststart -shortest out/$C-raea.mp4 && rm out/$C.raw.mp4
ffmpeg -hide_banner -i out/$C-raea.mp4 -vf blackdetect=d=1,freezedetect=d=1.5 -af ebur128=peak=true -f null - 2>&1 | grep -E "Duration|^    I:|^    Peak:|black_start|freeze_start"; ls -la out/$C-raea.mp4
