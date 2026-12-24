# REVIEW: FREEFALL 01, Kola (`freefall/out/kola.mp4`, 73.8 s, 24 Dec 2026)

**Verdict: not postable as rendered (render defect at 17.77 s). 7/10 now, about 8.5 once the P1 and P2 items are fixed.**
The concept, the drop and the impact work. The three biggest problems:
1. Ten broken frames at 17.77-18.10 s: the shaft disappears, black then full white.
2. Labels collide at 43.7-44.4 s ("SPEED OF SOUND" under "PLANKTON FOSSILS").
3. The ending undoes itself: the weld un-draws backwards, and the surface hole comes back pink.

How it was checked: 1 fps sheets of the whole film, consecutive frames at the transitions, a frame-difference and brightness scan of all
2,214 frames, code and word timings. Audio was measured, not listened to. No web source was re-read.

## Fixes
1. **[P1] soviet · 17.77-18.10 s (frames 533-542) · broken render.** Two frames with a black background, then eight white, with a broken-canvas
   icon top left; the type stays. `kola_phone.mp4` has it too. No other blank frame in either file. Likely cause (inferred, no log seen): a lost
   WebGL context, with 3 renders x 2 tabs on one GPU.
   Fix: re-render with fewer parallel tabs (`render.sh` third argument `1`, or `--concurrency=1`). In `Shaft.tsx`, after creating the renderer,
   fail loudly: `domElement.addEventListener('webglcontextlost', () => cancelRender(new Error('WebGL context lost')))`.
   Then scan the final file with `signalstats`: outside the two intended flashes (41.73 s, 56.77 s) no frame should have YAVG > 170 or < 14.
2. **[P2] sound/fossil · 43.72-44.45 s · two labels on top of each other.** `Kola.tsx` MS, 5998 m: add `hold: 1.7` (gone at 43.68).
   Same fault, 2 frames, at 28.0 s: plate `hold: 2.4` -> `2.2`.
3. **[P2] loop · 73.45-73.65 s · the weld is erased anticlockwise** while the caption says "welded it shut".
   `state()`: remove `* (1 - prog(t, T.duration - 0.35, 0.3))` from `weld`; add a uniform `glow` with that value and multiply the weld colour
   by it in `lidC`, so the ring cools down in place.
4. **[P2] loop · 70.47-71.4 s · the hole at the surface has pink deep rock and dark red depths**; in the hook it is grey.
   `real(t)` stays at 12,262 m after the fall. `state()`: `deep: top ? 0 : clamp(...)`, and `heat: hit ? ... : top ? 0 : 0.32 * ...`.
5. **[P2] mine · 37.2-39.7 s · "Below this line": no line on screen.** The ring passed at 35.4 s and the pickaxe leaves at 38.0 s.
   Give MS 4000 m `hold: 4.2`, and from `at('mine','line')` draw a yellow rule under its label with "NO HUMAN BELOW" (40 px, x 600-930).
6. **[P2] impact · 56.77-56.95 s · the MARIANA TRENCH icon sits over the flash and the flashlight.** MS 10935 m: `hold: 2.4` (gone at 56.62).
7. **[P2] drop · 12.0-14.7 s · "This is the real speed" over walls that are slowed on purpose** (`S()`/`V()`). The series rule says the
   counter is the truth; the film never says the walls are not. Show under the mph line, 12.2-14.6 s, 34 px: "COUNTER: REAL · WALLS: SLOWED".
   It also fills the empty 13.5-14.75 s.
8. **[P2] pacing · 46.6-49.2 s and 52.2-54.0 s · nothing new but the counter**, just when the fall should build.
   Two computed marks need no voice and no new source, drawn as large type like 1970:
   `{m: 8047, big: '5 MILES', icon: 'num', name: '', hold: 1.7}` (47.26 s) and `{m: 10189, big: '1,000 MPH', icon: 'num', name: '', hold: 1.3}` (52.34 s).
   Other quiet stretches (29.5-31.3, 39.7-41.7 s) are acceptable as breath.
9. **[P2] heat · 65.2-66.4 s · "squeezes the hole shut": it narrows, and the flashlight ends wider than the hole, floating over the rock.**
   The squeeze also finishes on the very frame of the cut. End it at `at('heat','shut') + 0.25`, move the torch to the centre and
   sink or dim it with `squeeze`.
10. **[P2] SOURCES.md · Burj Khalifa, Everest and Challenger Deep are "not re-read today"; Veryovkina rests on search results.** Four of the
   eight landmarks. Open one source for each before posting; check that 2,212 m is still the current cave figure.
11. **[P3] earth · 66.45 to about 68 s · a black speck floats in the sky.** It is the zero-length dotted path's round cap. Render that path only when `t > k`.
12. **[P3] earth · 66.47 s · ghost of the counter and gauge over the Earth, 1-2 frames.** Counter and Gauge: fade from `start - 0.42`.
13. **[P3] tag · whole film · "FREEFALL · 01" is 27 px**, under the 28 px floor. Use 30.
14. **[P3] bottom · 57.95 s · "Bottom." comes 1.2 s after the impact (56.76 s).** The silence works; if tightened, `place.json` bottom: 57.4.
15. **[P3] loop · wording.** Our own notes say the cap is disputed (bolted or welded) and that some sources blame heat, not money. The series rule
   asks for neutral wording; "So they" also states a cause. If the voice is redone: "Then the money ran out. And they sealed it shut."
16. **[P3] sound · pinned comment.** There is no speed of sound in a vacuum: add "sound = 343 m/s, in air at 20 °C".
17. **[P3] audio · -15.6 LUFS integrated measured**; the script header aims at -14.

## Accuracy: recomputed, g = 9.80665, no air, drop at 6.75 s
| Mark | Depth | Fall | Film time | Speed | Voice starts |
|---|---|---|---|---|---|
| Tallest building | 828 m / 2,717 ft | 12.99 s | 19.74 | 285 mph | 19.80 |
| Deepest cave | 2,212 m | 21.24 s | 27.99 | 466 | 28.00 |
| Water | 3,000 m | 24.74 s | 31.49 | 543 | 31.55 |
| Deepest mine | 4,000 m | 28.56 s | 35.31 | 627 | 35.35 |
| Speed of sound | 5,998 m | 34.98 s | 41.73 | 767 | 41.78 |
| Fossils | 6,700 m | 36.97 s | 43.72 | 811 | 44.05 |
| Everest | 8,849 m | 42.48 s | 49.23 | 932 | 49.27 |
| Deepest ocean | 10,935 m | 47.22 s | 53.97 | 1,036 | 54.00 |
| Bottom | 12,262 m / 40,230 ft | 50.01 s | 56.76 | 1,097 | 57.95 |

All right: 7.5 miles (7.62), 0.2 % (0.19), 3,951 miles, 1 pixel (1.0), 343 m/s at 35.0 s. The remaining spoken and displayed claims match
SOURCES.md: 9 inches, 1970, 19 years, 356 and 212 °F, fossils, mine, water.

## What holds
- **Drop, 6.3-8 s:** consecutive frames are continuous through the rim; no jump, no hole in the wall.
- **Impact, 56.5-58 s:** floor grows, flash, settle; clean apart from item 6. **Earth zoom:** continuous apart from items 11 and 12.
- **Sync:** landmarks land within 0.06 s of the voice, fossils 0.33 s early, water icon on the word. Good.
- **Safe area:** nothing readable crosses the limits at rest. The tightest is "EVEREST, UPSIDE DOWN", which ends near x = 927.
- **Loop:** last and first frames match in framing and title; only the caption differs. Good once items 3 and 4 are done.
