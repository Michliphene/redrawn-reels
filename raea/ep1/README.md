# Episode 1s in raea (3D editions)

Second version of the three episode 1s: same scripts, voices, sound and figures as the Remotion films in `ep1/`, pictures rebuilt in 3D.
Remotion films are kept: `deliverables/ep1-neuf/<ch>/<ch>-ep1.mp4`. These are `<ch>-ep1-raea.mp4` beside them.

- `./setup.sh` then `./render.sh redrawn|ungraded|sillage` (raea film + the sound of the Remotion master) → `out/<ch>-raea.mp4`
- `./sheet.sh <ch> 0,4.5,12 out/x.jpg 6`: contact sheet of stills at those seconds
- `compositions/kit.tsx`: time, cameras, captions shared by the three; `make-tex.py`: signs, cards, labels
- `<ch>-cover` composition = cover image
- An `<Entity>` with no transform hides its children: always give it one.
- Large `<Instances>` sets need `allowOverlap`, or raea's clip check runs for more than 10 minutes.
- raea exits non-zero because tiles, wall and signs touch on purpose; `render.sh` goes on if the film exists.
- SILLAGE draws 10,600 jasmine flowers (106 sets of 100) and 336 roses (JAS, ROS).

## REDRAWN v2 (24 Dec 2026)
Tighter cut: border already moving on frame 0, the 1868 sign scene cut from 7 s to 4 s (one spoken line dropped from the same take). 71.7 s.
`python ep1/tools/tighten.py && python ep1/tools/audio.py redrawn-tight && bash raea/ep1/setup.sh && bash raea/ep1/render.sh redrawn`
`OUT=D:/folder` sends the render elsewhere. render.sh refuses a film shorter than its timings: raea can panic mid-render and leave a truncated file.
