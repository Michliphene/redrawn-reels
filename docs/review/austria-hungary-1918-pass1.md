# Review — austria-hungary-1918 (REDRAWN EP 12, DA 2, band backdrop) · pass 1

Video `out/austria-hungary-1918.mp4` (timings 67.6 s). Sheets: `out/review/austria-hungary-1918/` (made with a scratch
copy of review_frames.py, without the drawtext strip). Guides: `out/stills/austria-hungary-1918/sheet.jpg`.
`npm run validate`: 0 ✗, 1 ! (hook 4.7 s, see #10). All fixes go in `scripts/cue-austria-hungary.py`.

## Verdict
**Not postable yet. 6.5/10.** The day-by-day countdown works: each breakaway gets a colour, a named city, a label
and +1 on the tally, and the dates and numbers match SOURCES.md. Three things hold it back:
1. **The first 25 s are one static gold blob.** hook, before, peoples, war and karl all use the `ALL` framing. The
   pulses in `peoples` are almost invisible, so eight peoples are named and nothing on screen moves.
2. **Cut-ins push the map into the header.** In yu, hu, lviv, republic, romania, italy and vienna the zoomed table
   rises to y≈450–600, and the chapter line ("day 2", "day 4", "a republic in Vienna", "the neighbours") turns into
   amber italic on a gold or blue fill. Those chapter lines are the reel's day counter.
3. **Callouts run into the next beat** (callouts are not clamped at beat ends). This happens 7 times, e.g. "A
   FEDERATION?" over Prague's day 1, "51 M → 6.5 M" over the loop's "Austria-Hungary". The `vienna` payoff also
   never shows the shrink.

## Fixes (prioritised)
1. **[P1] peoples · 9.9–16.4 s · pulses unreadable, "Ukrainians" has no cue at all.** Replace the 7 pulses with short
   pinned labels, one per people. These are approximate areas (where most of each people lived), not an ethnic map:
   ```python
   PEOPLE = [("Germans", [14.0, 47.4], "Germans,"), ("Hungarians", [19.6, 47.0], "Hungarians,"),
             ("Czechs", [15.4, 49.8], "Czechs,"), ("Poles", [20.6, 50.0], "Poles,"),
             ("Ukrainians", [24.6, 49.0], "Ukrainians,"), ("Romanians", [24.2, 46.5], "Romanians,"),
             ("Croats", [16.0, 45.3], "Croats,"), ("Italians", [11.4, 46.1], "Italians.")]
   # in peoples.actions, instead of the pulses:
   *[lab(n, at, w, 1.2) for n, at, w in PEOPLE],
   ```
   Keep the pulses as well if you like. Trim `callout("ONE EMPEROR", …, "One", 1.6)` to hold `0.9` (see #3).
2. **[P1] yu/hu/lviv/republic/romania/italy/vienna · header collision.** Frame the subject in the stage
   (560–1130) with `fit` instead of `center/span`; resolveShot fits the piece into STAGE_RECT:
   ```python
   ZAGREB = {"fit": "YU", "pitch": 50, "yaw": 8, "pad": 0.10}
   BUDA   = {"fit": "HU", "pitch": 50, "yaw": -6, "pad": 0.10}
   VIENNA = {"fit": "AT", "pitch": 48, "yaw": -6, "pad": 0.08}
   EAST   = {"fit": "RO", "pitch": 52, "yaw": 8, "pad": 0.08}
   LVIV   = {"center": [24.2, 49.9], "span": 8.0, "pitch": 46, "yaw": 10}   # PL piece is too wide to fit; move north, flatten
   SOUTHW = {"center": [17.6, 48.0], "span": 14.0, "pitch": 52, "yaw": -6}
   ```
   Then re-run stills with guides at 30.5, 34.5, 37, 46.8, 51, 54 and check that nothing but the backdrop sits behind
   y 318–600. If neighbours still climb into the title band, lower pitch to 44–46 on those beats.
3. **[P1] all · callouts outlive their beat** (they are not in the cut clamp `HOLD`). Change:
   `ONE EMPEROR` hold 0.9 · karl `A FEDERATION?` hold 1.6 · `CONTESTED` hold 1.2 · `ARMISTICE` → `atWord "signs"`,
   hold 1.4 · `DAY 15` hold 1.4 · hook `bigNumber 15` hold 0.9 · `51 M → 6.5 M` → `atWord "fifty-one"`, hold 1.9 (ends
   ≈66.1, before the loop). Engine option (better): add `callout` and `bigNumber` to `HOLD` in Atlas.tsx and clamp
   them at the next beat start, not just at cuts.
4. **[P2] war + karl · 16.6–25.4 s · 8.8 s with the same framing and no change on the map.** One camera idea each:
   ```python
   # war: push to the Italian front, the place where "it is losing"
   "camera": {"center": [13.4, 46.2], "span": 9.0, "pitch": 50, "yaw": -8},
   mark("Italian front", [13.6, 46.0], "losing.", 1.6),
   # karl: pull to Vienna, put the offer on the capital (replaces the floating callout)
   "camera": {"center": [16.8, 48.0], "span": 11.0, "pitch": 46, "yaw": 4},
   mark("Vienna", [16.37, 48.21], "Emperor", 2.6),
   lab("A federation?", [16.4, 47.6], "federation.", 1.6, stamp="REFUSED", stampWord="accepts"),  # if label supports stamp; else keep the callout
   ```
   Keep `cut=True` on `cs`; it is the mid-reel re-hook.
5. **[P2] lviv · 35.3–40.1 s · nothing changes on the map.** The PL pulse is invisible, and no shape stands for the
   Ukrainian republic. Add pinned labels for both sides:
   `lab("West Ukrainian republic", [24.9, 49.0], "republic.", 1.6)` and `lab("Poles", [22.4, 50.2], "Poles", 1.4)`.
   Swap the floating callout for `mark("contested", [24.03, 49.84], "fight", 1.2, …)` or keep `CONTESTED` at hold 1.2.
6. **[P2] italy · 53.1–53.6 s · "South Tyrol" passes over Hungary while the camera travels from EAST, and
   "→ Romania" lingers.** Make the beat a cut. This also clamps the old labels, and sets the date you planned:
   `"camera": dict(SOUTHW, cut=True), "date": "1919"`.
7. **[P2] vienna · 63.2–65.9 s · the payoff is a close-up of red Austria, so the shrink is never shown.** Pull back and
   grey out everything but Austria. The loop then turns it all gold again, which is a strong loop:
   ```python
   {"id": "vienna", ..., "camera": dict(ALL, cut=True),
    "actions": [*[dec(i, "#5C6170", "Vienna") for i in IDS if i != "AT"],
                mark("Vienna", [16.37, 48.21], "Vienna", 3.0),
                callout("51 M → 6.5 M", "people ruled from Vienna · 1910 → 1923", "fifty-one", 1.9)]}
   ```
8. **[P2] hu · 33.4 s · simplification.** HU is drawn with its 1920 (Trianon) borders on 31 Oct 1918, so Transylvania
   stays gold "empire" after Hungary leaves. One honest word fixes it: `lab("Hungary · 1920 borders", …)`. Or, on
   the first declare in `cs`, set the chapter to `"day 1 · borders as of 1920"`.
9. **[P3] shares · 60.4–63.0 s · two centred callouts in 2.5 s, the second runs into `vienna`.** Pin them to the pieces
   (labels get clamped by the cut in #7): `lab("≈ 1/8", [14.2, 47.5], "eighth", 1.4)`,
   `lab("≈ 1/7", [19.4, 46.9], "seventh.", 1.4)`. Put "of the empire's land · our calculation" once as the
   `chap(...)` on "Austria".
10. **[P3] hook (4.7 s) / seven.** The validator `!` is acceptable: the hook carries two numbers (51 M, 15 days) and
    frame 0 is striking. Justify it in the post notes, or re-voice it as "1918. Fifty-one million people. Gone in
    fifteen days." In `seven`, nothing happens for 2.3 s before "seven": move `chap` and the `pulse` to
    `atWord "split"` and keep the bigNumber on "seven". Also set `bigNumber` `y: 960` in hook and seven, because its
    sub-line ends at y≈1185, inside the captions band.

## Checked and fine
- Accuracy: 51 M / 1910 census, 28 Oct → 11 Nov, 16 Oct manifesto, Villa Giusti 3 Nov, 12 Nov republic,
  1 Dec Transylvania, 1/8 and 1/7 (13 % / 14.7 %), 6.5 M in 1923 all match SOURCES.md. "Karl withdraws", not
  "abdicates". Minor: the AT piece includes Burgenland (Hungarian until 1921), already noted in SOURCES.
- Sync: the declares, markers and tally +1 all land on their word (±0.1 s). The marker `Budapest` in `before` fires
  on "Habsburgs."; acceptable.
- Safe area: nothing readable above y 250 or below 1440. The right column (x>930, y>860) only has map fill under it.
- Loop: the end frame (gold empire + "Austria-Hungary" plate + Vienna backdrop) matches frame 0. Frame-0 crane is the
  engine default (known).
- Accent: used on keywords and numbers only.
