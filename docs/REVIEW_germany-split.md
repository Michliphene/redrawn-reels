# Review — germany-split (REDRAWN EP 9, DA 2), pass 1

Video `out/germany-split.mp4` (67.1 s, mtime 21 Nov 18:48). `npm run validate germany-split`: **ok, 0 ✗, 0 !**.
Sheets: 16 beats × 3 frames plus close-ups at 0, 0.5, 1.2, 21.4, 29.9, 39.8, 60.0, 60.4 and 66.9 s.
(`pipeline/review_frames.py` crashes on Windows in its `drawtext` step, and two runs writing to the same
`out/review/<id>/_f*.jpg` mixed up the frames. I rebuilt the sheets in a scratch folder with unique frame names.)
Safe areas were measured on the frames. I did not run `npm run stills --guides`.

## Verdict
**Not postable yet. 6.5/10.** Strong hook: frame 0 already shows the title, both states labelled, the 33,755 card and
the watchtower backdrop, and the last frame matches frame 0 almost exactly. Facts match SOURCES.md. Three problems block posting:
1. **The Wall-opening payoff glitches (60.0 s).** The Berlin pieces shoot up into grey towers that cover the
   "1989 / the Wall falls" header, with black holes underneath, and settle to yellow at about 60.4 s.
2. **The airlift and "~100 mi" ribbons don't show.** The paths are drawn at the default height (1.25), which puts them
   under the raised (non-quiet) zone pieces. So "the Allies fly everything in" has no visual. From 17.9 to 22 s the only
   new thing is the "airlift" label.
3. **The map is wrong or unclear in two places.** Under "1945 · four occupation zones" (3.4 to 6.7 s) the map shows the
   1949+ two-state colours, with West Berlin blue. And in the Berlin close-up (36 to 43 s) neither piece is labelled,
   so a first-time viewer can't tell West Berlin from East Berlin.

## Fixes (edits to `scripts/cue-germany-split.py`, then re-run it and re-render)

**P0 — blocks posting**
1. **[P0] open · 59.78 s · the Berlin pieces turn into towers over the header (the non-quiet declare lift is far too big at span 1.05).**
   In the `open` beat use `dec("WB", "#F2C14E", w="opens.", q=True)` and `dec("EB", "#F2C14E", w="opens.", q=True)`,
   and add `{"type":"pulse","ids":["WB","EB"],"atWord":"opens."}` for the beat. Engine fix if you want to keep the rise:
   in `Map3D`, cap the declare lift to a fixed number of piece thicknesses, not world units.
2. **[P0] blockade · 20.73 to 23.3 s, and island · 29.35 to 31.2 s · the ribbons are hidden under the raised pieces.**
   Add `"height": 1.6` to both airlift paths and to the `~100 mi` path (the Wall ring already uses 1.55 for the same reason).
   Check with a still at 21.4 s and 29.9 s.
3. **[P0] zones · 3.41 to 6.72 s · anachronism: the 1945 header sits over the 1949 to 1989 map, with West Berlin blue.**
   At `w="It"`, declare all six ids grey, using `palette.start` = `#5C6170`, `q=True`. That gives a neutral beaten Germany
   (the `shake` at "beaten," then lands on a grey board). Then colour the four zones at "four" as now.
   ```python
   [dec(i, "#5C6170", w="It", q=True) for i in ("US","UK","FR","SOV","WB","EB")]
   ```
4. **[P0] wall/dead · 35.99 to 43.2 s · in the Berlin close-up neither half is named.** Add
   `lab("West Berlin", [13.25, 52.50], "13", 2.6)` and `lab("East Berlin", [13.55, 52.52], "13", 2.6)` to `wall`.
   Drop the later `East Berlin` label in `prison` (see #9).

**P1**
5. **[P1] leave · 30.67 to 33.34 s · the key number "2.7 million" is not on screen, and the header still says "two German states".**
   Add `{"type":"bigNumber","value":2.7,"suffix":" MILLION","label":"left the East, 1949–61","y":1000,"atWord":"2.7","hold":2.2}`,
   or a callout `"≈ 2.7 MILLION"` if `bigNumber` can't format decimals. Add `{"type":"chapter","text":"the great exodus","atWord":"By"}`.
   Move the crowd to `"atWord":"left"` so the two land one after the other.
6. **[P1] blockade · 17.88 to 20.73 s · 2.9 s with nothing new.** After fix 2, start the first ribbon at `"atWord":"almost"`
   and the second at `"fly"`. Or add `lab("West Berlin cut off", [13.3, 52.6], "blockades", 2.0)`.
7. **[P1] open/wall · 36 to 45 s and 57.5 to 60.2 s (about 12 s) · the close-up is a flat red field and the backdrop cues
   there have no visible effect.** At the `wall` cut, darken the surrounding zone so Berlin pops:
   `dec("SOV", "#7A2E33", w="So", q=True)`, and restore it to `#A63A42`/`#E0565B` at `buy`.
   Or raise the camera to `"pitch": 60, "span": 1.4` so the board edge and the backdrop show at the top.

**P2**
8. **[P2] Labels run into the next idea.** In each case, shorten the hold so the item ends before the next beat starts:

   | Item | Beat | Current hold | Now runs into | New hold |
   |---|---|---|---|---|
   | `3 western sectors` | `berlin` | 1.6 | `blockade` (16.2 s) | 0.9 |
   | `airlift` label | `blockade` | 2.4 | `states` (22.07 s) | 1.3 |
   | `~100 mi` label | `island` | 1.8 | `leave` (30.67 s) | 1.2 |
   | `DM 40,000` | `buy` | 2.6 | `total` (51.1 s), under the "1989" header | 1.8 |
9. **[P2] prison · 44.96 s · the `EB` pulse raises the piece over its own "East Berlin" label (end frame).**
   Remove the `EB` pulse. Show the idea instead: `lab("jailed for trying to flee", [13.4, 52.36], "prison.", 1.4)`.
10. **[P2] states/buy/one · old zone lines stay visible inside West Germany (1949 to 1989) and inside unified Germany.**
    This undercuts "two countries" and "one country". Component change in `Map3D`: skip the shared-edge stroke between two
    pieces that have the same declared colour, or give `declare` a `stroke:false` option.
11. **[P2] buy · 45.67 to 50.8 s · "buys them out" is only a pulse.** Add a money ribbon from Bonn to East Berlin,
    `{"type":"path","coords":[[7.1,50.73],[13.4,52.52]],"atWord":"buys","dur":1.0,"hold":1.8,"color":"#FFC94D","width":4,"height":1.6}`.
12. **[P2] wall/dead/open · the top right (x > 930, y < 600) shows a dark wedge of the board edge.** It reads as a render glitch.
    Shift the `BER` center to `[13.45, 52.70]`, or use `yaw` 0 in those beats.

**P3**
13. **[P3] dead · the card says "killed at the Wall", but the 140 includes accidents and suicides.** Change `sub` to `"died at the Wall · 1961–1989"`.
14. **[P3] total · `"≈ DM 3.5 BILLION"`: the source says "fast" (almost).** Use `"ALMOST DM 3.5 BN"` to match the voice and SOURCES.
15. **[P3] buy/total · the big numbers start at x ≈ 285 to 330, not on the left margin (STUDIO §4).** Pin them left, or anchor them to the map.
16. **[P3] The backdrop is the 112 px preview, upscaled.** It is acceptable while blurred, but replace it with the full Canva export
    when credits return (already logged in SOURCES).

## Checks passed
- Safe areas: nothing readable above y 250; the header block ends at about y 600; captions sit at about y 1245 (band 1170 to 1410).
  The hook and total cards end at about y 1176, which just touches the top of the captions band. Nothing readable sits
  right of x 930 below y 860.
- Sync: zone colours land on "four", the West/East merges on "West"/"East", the Wall ring on "walls", the ring dissolves
  on "opens", unified Germany on "one". All within ±0.2 s.
- Accuracy: 33,755, DM 40,000, 1963 to 1989, 5 Jun 1945, 24 Jun 1948, 7 Oct 1949, 13 Aug 1961, 9 Nov 1989 and
  3 Oct 1990 all match SOURCES.md.
- Loop: the frame at 66.9 s matches frame 0 (same camera, same colours).
