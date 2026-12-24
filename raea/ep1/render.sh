#!/usr/bin/env bash
# raea/ep1/render.sh <redrawn|ungraded|sillage>: 3D film (raea) + the mix of ep1/public/<ch>/mix.wav → out/<ch>-raea.mp4 (−14 LUFS)
set -euo pipefail; cd "$(dirname "$0")"; C=$1; O="${OUT:-out}"; mkdir -p "$O"  # OUT=D:/some/folder when C: is short of space
RAEA="${RAEA_BIN:-$HOME/.raea/versions/0.1.8-rc11/raea/bin/raea.exe}"
[ -d compositions/media ] || ./setup.sh; [ -f ../../ep1/public/$C/mix.wav ] || (cd ../.. && python ep1/tools/audio.py $C)
"$RAEA" render compositions/$C.tsx --composition $C -o $O/$C.raw.mp4 --kbps 30000 --manifest $O/$C.render.json 2>&1 | tail -5 || true  # raea exits non-zero when flowers, tiles or signs overlap on purpose
python - "$C" "$O" <<'P' || { echo "TRUNCATED: raea stopped early, run it again"; exit 1; }
import json, subprocess, sys
c = sys.argv[1]; want = json.load(open(f"compositions/{c}.timings.json", encoding="utf8"))["duration"]
got = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f"{sys.argv[2]}/{c}.raw.mp4"])); sys.exit(abs(got - want) > 0.2)
P
D=../../deliverables/ep1-neuf/$C/$C-ep1.mp4  # same sound, bit for bit, as the Remotion version when it is on disk
X=../../ep1/public/$C-tight/mix.wav  # REDRAWN's tighter cut has its own sound
if [ -s "$X" ]; then I=$(ffmpeg -hide_banner -i $X -af ebur128 -f null - 2>&1 | awk '/^    I:/{print $2}'); G=$(python -c "print(round(-13.9-($I),2))"); A=(-i $X -map 0:v -map 1:a -af "volume=${G}dB,alimiter=limit=0.82:level=false" -ar 48000 -c:a aac -b:a 192k)
elif [ -s "$D" ]; then A=(-i "$D" -map 0:v -map 1:a -c:a copy); else A=(-i ../../ep1/public/$C/mix.wav -map 0:v -map 1:a -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k); fi
ffmpeg -y -loglevel error -i $O/$C.raw.mp4 "${A[@]}" -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -movflags +faststart -shortest $O/$C-raea.mp4 && rm $O/$C.raw.mp4
ffmpeg -hide_banner -i $O/$C-raea.mp4 -vf blackdetect=d=1,freezedetect=d=1.5 -af ebur128=peak=true -f null - 2>&1 | grep -E "Duration|^    I:|^    Peak:|black_start|freeze_start"; ls -la $O/$C-raea.mp4
