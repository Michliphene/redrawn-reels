#!/usr/bin/env bash
# Fills media/ from the studio's files: the voice, timings and music of `spotify-10` (the text is the only thing kept
# from the Remotion episode), the sfx kit and the house fonts converted to TTF (raea's page engine loads TTF).
# Windows (Git Bash): needs `python` with fonttools + brotli (pip install fonttools brotli).
set -euo pipefail
cd "$(dirname "$0")"
R=../..
PY=python3; [ "$(python3 -c 'print(42)' 2>/dev/null)" = 42 ] || PY=python
mkdir -p media/fonts media/sfx out
cp "$R/public/episodes/spotify-10/music.wav" media/
cp "$R/public/episodes/spotify-10/timings.json" compositions/timings.json
# virality pass (27 Nov 2026): the voice plays 6 % faster (pace 2.5 words/s, reel ~63 s); no re-recording, so the
# timings are scaled by the same factor. The studio copy in public/episodes/spotify-10 stays at 1.0x.
TEMPO=1.06
ffmpeg -y -loglevel error -i "$R/public/episodes/spotify-10/voice.wav" -af "atempo=$TEMPO" media/voice.wav
$PY - "$TEMPO" <<'EOF'
import json, sys
k = float(sys.argv[1]); p = "compositions/timings.json"
d = json.load(open(p, encoding="utf8"))
def sc(o):
    if isinstance(o, dict): return {key: (v / k if key in ("start", "end", "duration") and isinstance(v, (int, float)) else sc(v)) for key, v in o.items()}
    if isinstance(o, list): return [sc(v) for v in o]
    return o
json.dump(sc(d), open(p, "w", encoding="utf8"), ensure_ascii=False)
EOF
cp "$R"/public/sfx/*.wav media/sfx/
# AI backdrops (Nano Banana, Gemini), flipped top-bottom: a Cuboid's front face maps the picture upside down
mkdir -p media/art
shopt -s nullglob
for f in "$R"/public/episodes/spotify-10/art/*.png; do
  $PY -c "import sys; from PIL import Image; Image.open(sys.argv[1]).transpose(Image.FLIP_TOP_BOTTOM).save(sys.argv[2])" "$f" "media/art/$(basename "$f")"
done
cp "$R/public/fonts/OFL.txt" "$R/public/fonts/LICENSES.md" media/fonts/
for f in BricolageGrotesque-latin InstrumentSerif-Italic-latin JetBrainsMono-latin; do
  $PY -c "from fontTools.ttLib import TTFont; f=TTFont('$R/public/fonts/$f.woff2'); f.flavor=None; f.save('media/fonts/$f.ttf')"
done
# a link on Linux/Mac; on Windows Git Bash `ln -s` copies, which is fine too
rm -rf compositions/media; ln -sfn ../media compositions/media 2>/dev/null || cp -r media compositions/media
echo "media ready"
