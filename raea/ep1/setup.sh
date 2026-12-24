#!/usr/bin/env bash
# media/ for the three episode 1s in raea: fonts as TTF, textures (make-tex.py). Voice, timings and mix come from ep1/public.
set -euo pipefail; cd "$(dirname "$0")"; export PYTHONUTF8=1
mkdir -p media/fonts out
for f in BricolageGrotesque-latin InstrumentSerif-Italic-latin JetBrainsMono-latin Caveat-latin-700; do
  python -c "from fontTools.ttLib import TTFont; f=TTFont('../../ep1/public/fonts/$f.woff2'); f.flavor=None; f.save('media/fonts/$f.ttf')"; done
cp ../../ep1/public/fonts/Montserrat-VF.ttf ../../ep1/public/fonts/LICENSES.md media/fonts/
for c in redrawn ungraded sillage; do cp ../../ep1/public/$c/timings.json compositions/$c.timings.json; done
cp ../../ep1/public/redrawn-tight/timings.json compositions/redrawn.timings.json  # the tighter cut: python ep1/tools/tighten.py
cp ../../ep1/src/map.json compositions/map.json
python make-tex.py
rm -rf compositions/media; cp -r media compositions/media
