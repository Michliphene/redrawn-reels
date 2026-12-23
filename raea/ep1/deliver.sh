#!/usr/bin/env bash
# deliver.sh <ch>: out/<ch>-raea.mp4 + cover → deliverables/ep1-neuf/<ch>/ with a phone copy under 20 MB. Never touches the Remotion files.
set -euo pipefail; cd "$(dirname "$0")"; C=$1; D=../../deliverables/ep1-neuf/$C; cp out/$C-raea.mp4 $D/$C-ep1-raea.mp4; cp out/$C-cover.png $D/cover_9x16-raea.png
ffmpeg -y -loglevel error -i out/$C-raea.mp4 -vf scale=720:-2 -c:v libx264 -preset slow -b:v 1700k -maxrate 2600k -bufsize 4000k -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart $D/$C-ep1-raea_phone.mp4; ls -la $D/*raea*
