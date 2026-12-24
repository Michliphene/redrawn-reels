# FREEFALL — series bible (working title)

**What it is:** drop something, and fall with it at the real speed. One take, looking straight down, a counter that obeys
physics. The comparisons pass when the fall passes them. Proposed 24 Dec 2026 in place of UNGRADED; not yet approved by the owner.

## Concepts compared
| Concept | Frame 0 works muted | Reason to stay | Topic supply | Risk | Verdict |
|---|---|---|---|---|---|
| **FREEFALL**: a real-time fall | yes, a hole at your feet | you want to see the bottom; a visible countdown | wide: 10 below | each episode needs one new set | **chosen** |
| REAL TIME: famous seconds at true length (Flight 1549 lasted about 208 s) | medium, needs context | strong | good | most events do not fit in 60–75 s; disasters are touchy | kept as an idea |
| TRUE SIZE: objects side by side | yes | weak, no ending | very wide | crowded format, easy to copy | rejected |
| MYTH, BUSTED: false things you learned | no, needs text | medium | wide | a school lesson again, what UNGRADED already was | rejected |

## Rules
- The counter is the truth: `d = ½·g·t²`, no air. Say so out loud. The walls are stylised and are never called "to scale".
- A landmark appears at the second the fall really reaches it. The script is written on that clock (`place.json`), never the reverse.
- One take. No cutaway during the fall. The only scene change is after the impact.
- Every depth and date is in the episode's SOURCES.md; disputed ones are worded neutrally.
- 62–75 s. The last image is the first one.

## Next drops (each to be verified before scripting)
1. Sixty seconds of falling on every world: the Moon, Mars, Jupiter, side by side.
2. The Titanic: how long the wreck took to reach the bottom.
3. The deepest mine lift, ridden in real time.
4. The tallest cliff in the Solar System (Verona Rupes, on Miranda).
5. From the edge of space: the first minute of Felix Baumgartner's jump.
6. Everest's summit to sea level.
7. The deepest cave, Veryovkina.
8. Challenger Deep: sinking, so a different clock.
9. The tallest building, floor by floor.
10. Straight through the Earth.

## Files
`freefall/`: `src/Shaft.tsx` the shaft (shader and flashlight, reusable), `src/Kola.tsx` episode 1, `tools/voice.py` voice laid on the
fall clock, `tools/audio.py` sound, `tools/stills.mjs <comp> <times>`, `tools/render.sh <comp> <episode>`.
