# ep1: the three episode 1s, made from scratch (Dec 2026)
Self-contained Remotion project; it shares only node_modules and pipeline/tts.py with the rest of the repo.
- `public/<channel>/episode.json` script and voice → `tools/voice.py` records it → `tools/edit_voice.py` trims and tightens → `timings.json`
- `tools/audio.py` synthesises music and effects → `mix.wav`; `tools/map.mjs` builds the REDRAWN map
- `src/{Redrawn,Ungraded,Sillage}.tsx` one file per film; `src/Decor.tsx` drawn backdrops. A picture in `public/art/` named in `src/art.json` ({"square": "x.jpg"}; keys square, room, desk, street, salon, jasmine) replaces its drawn backdrop.
- `tools/stills.mjs <channel> 24` contact sheet; `tools/render.sh <channel>` final MP4 and cover in `out/`
Voice edits used: redrawn 1.08; ungraded 1.06; sillage 1.04 bet:0:8 works:all
