#!/usr/bin/env bash
# sheet.sh <ch> <seconds,...> <out.jpg> [cols]: stills of a composition as one contact sheet
set -euo pipefail; cd "$(dirname "$0")"; R="${RAEA_BIN:-$HOME/.raea/versions/0.1.8-rc11/raea/bin/raea.exe}"; C=$1; D=out/s-$C; rm -rf $D
F=$(python -c "print(','.join(str(round(float(x)*30)) for x in '$2'.split(',')))"); N=$(echo $2 | tr ',' '\n' | wc -l)
"$R" render compositions/$C.tsx --composition $C --at $F -o $D/ 2>&1 | grep -vE "note  |clips|floats" | head -40 || true
ffmpeg -y -loglevel error -framerate 1 -i $D/frame-%05d.png -vf "scale=360:-1,tile=${4:-6}x$(( (N+${4:-6}-1)/${4:-6} )):padding=4" -frames:v 1 $3
