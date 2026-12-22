# Review: versailles-1919 (REDRAWN EP 11, "What Germany signed away"), pass 1

Video `out/versailles-1919.mp4` (69.8 s; timings 69.23 s) · DA 2 · band backdrops · `npm run validate`: **ok, 0 ✗, 0 !**.
Sheets: `out/review/versailles-1919/` (made with a patched copy of `review_frames.py`, because ffmpeg `drawtext` crashes on
this Windows machine, so the sheets have no text strip) and `out/stills/versailles-1919/sheet.jpg` (guides).

## Verdict
**Not postable yet. 7/10.** The structure is strong: the stake lands in the first words, the cut-ins are clean, the
backdrops change with each chapter, and the 1939 payoff and loop work. Two on-screen claims are wrong or misleading, and
a few labels arrive late or never arrive. All fixes are small edits to `scripts/cue-versailles.py`.

**3 biggest problems**
1. The hook card says "13% OF ITS LAND" while the voice says "a tenth of its people". The card also leaves out "European"
   (Germany lost all of its colonies), so it is inaccurate. The loop repeats the same card.
2. The 1939 "road across the corridor" is drawn from Berlin through Poznań, deep inside Poland, to Königsberg. The
   demand was a strip across Pomerania via Danzig. The map is misleading.
3. Places named but never labelled: Upper Silesia (never named on the map), Danzig (labelled 2.5 s after it is
   spoken), Versailles (off the board), and Poland in the invasion beat (only the ex-German red piece is shown).

## Fix list (all edits in `scripts/cue-versailles.py`)

1. **[P1] hook + loop · 0.0–3.7 s, 68.1 s · the card contradicts the voice and drops "European".** Show the people stake:
   ```python
   callout("1 IN 10 GERMANS", "6.5–7 million people · Versailles, 1919", "Germany", 3.2, atTime=0, stamp="SIGNED", stampWord="away")
   # loop beat: same text and sub, keep "Twenty", 3.0
   ```
   (Source: USHMM, one-tenth / 6.5–7 M. The 13 % then has its own moment in `total`.)

2. **[P1] demand · 62.1 s · the road path runs through Greater Poland.** Redraw it across the corridor
   (Stolp → Lauenburg → Danzig → Marienburg → Königsberg) and shorten it so it does not bleed over the tanks (it stays on screen until 67.7 s):
   ```python
   {"type": "path", "coords": [[16.6, 54.45], [17.75, 54.55], [18.65, 54.35], [19.05, 54.03], [20.5, 54.7]],
    "atWord": "road", "dur": 1.4, "hold": 2.0, "color": "#F4F1EA", "width": 5, "height": 1.7},
   ```

3. **[P2] silesia · 32.5 s · Upper Silesia is never named on the map.** The callout shows a vote for a region the viewer cannot find.
   `"→ Poland, 1922"` and `"coal mines"` also overlap (marker dot on the plate, stills 37.4 s). Add a label and move the marker:
   ```python
   lab("Upper Silesia", [18.3, 50.55], "Upper", 2.0),
   {"type": "marker", "text": "coal mines", "at": [18.6, 50.1], "atWord": "coal", "hold": 1.8},
   ```

4. **[P2] danzig · 27.7 s · Danzig is spoken at 27.68 s but labelled at 30.2 s; East Prussia is still purple.** Purple
   then stays for the rest of the reel and reads as another lost piece in `total` (13 %) and `bill`. In `danzig`:
   ```python
   lab("Danzig", [18.65, 54.35], "Danzig,", 2.3),
   dec("EP", GER, "And", q=True),          # East Prussia back to German gold after the "island" beat
   lab("Free City of Danzig", [18.65, 54.2], "Free", 1.5),   # unchanged
   ```
   Also remove `dec("EP", GER, "Twenty")` from the loop if it becomes redundant (it is harmless).

5. **[P2] total · 38.0–40.7 s · the xl plate "−70,000 km²" covers Poland, the corridor and Danzig.** Those are the pieces
   being summed. It also sits next to a second number (13 %), so two numbers compete for the accent. The bigNumber label
   touches the caption band (y ≈ 1180). Merge them:
   ```python
   # delete lab("−70,000 km²", ...)
   {"type": "bigNumber", "value": 13, "suffix": "%", "label": "of its European land · ≈ 70,000 km²", "y": 960,
    "atWord": "thirteen", "hold": 2.0, "dur": 0.7},
   {"type": "pulse", "ids": ["FR", "PL", "SC", "DZ", "US"], "atWord": "In"},
   ```

6. **[P2] north · 17.4 s · the "→ Denmark" plate sits at y ≈ 600, against the chapter line "land lost in the west"** (header
   block; stills 17.5 s). Schleswig is half under the header fade. Move the camera north so the piece drops into the stage:
   ```python
   NORTH = {"center": [8.8, 53.3], "span": 10.5, "pitch": 54, "yaw": -8}
   ```
   Also in `alsace`: `lab("→ France", [7.0, 48.9], "goes", 1.1)`. At hold 2.0 it lingers 0.8 s into "North".

7. **[P2] diktat · 57.9 s · the stamp "REJECTED" is wrong.** Germany signed the treaty, and the voice says "dictated". Use
   `stamp="IMPOSED", stampWord="dictated"`.

8. **[P2] hall · 9.5–13.6 s · Versailles is named but sits off the board.** The map has been static since 6.1 s (7.5 s of the
   same board, with only the cards changing). Pan west and pin the place:
   ```python
   {"id": "hall", ..., "camera": {"center": [8.0, 50.2], "span": 15.0, "pitch": 54, "yaw": -4},
    "actions": [{"type": "marker", "text": "Versailles", "at": [2.13, 48.80], "atWord": "Hall", "hold": 3.4},
                callout("HALL OF MIRRORS", "the German Empire was proclaimed here, 1871", "Hall", 3.4)]},
   ```
   This also gives the pre-chapter run a camera move. The `alsace` cut-in then follows naturally from the west.

9. **[P2] invade · 65.5 s · "Poland" is spoken but only the red ex-German strip is on the board.** The tanks drive into
   something unnamed. Add `lab("Poland", [19.8, 52.1], "Poland.", 2.0)`.
   **sign · 7.25 s:** the callout lands on "Five", 0.85 s after "June", and repeats the header date. Make it say the new fact on its word:
   `callout("5 YEARS TO THE DAY", "after Sarajevo · 28 June 1914", "Five", 2.4)`.

10. **[P3] army + guilt + demand · map idle, chapter wasted or stale.**
    - `army` (42.7–46.1 s): nothing moves on the board, and 100,000 is buried in the sub. Change to
      `callout("100,000 MEN", "the army cap", "army", 1.9)` + `callout("COLONIES LOST", "all overseas territory", "colonies", 1.6)`
      and add `{"type": "units", "kind": "troops", "at": [11.0, 51.3], "count": 8, "spread": 50, "size": 34, "atWord": "army", "hold": 3.0}`.
    - `guilt` has `hideDate: True`, and `Atlas.tsx` then hides the chapters too, so "Article 231" is never shown. Replace it with `"date": "1919"`.
    - `demand`: the chapter is on "demands" (60.7 s), so the header reads "1939 / the reparations bill" for 1.8 s. Put it on `"1939."`.
    - The `island` white W–E bar across the corridor reads as a bridge (and the same bar later means "road"). Consider a
      `pulse` on `["PL"]` at "cuts" instead of the path, so the two ideas stay distinct.

## Checked, OK
- Safe area (stills 0.5 / 3.6 / 17.5 / 30.5 / 37.4 / 62.5 s): no readable text above y = 250, below y = 1440, or in the
  right column. Only map pieces pass under y = 1440.
- Captions are never covered. All callouts sit at y ≈ 1010, above the caption band.
- Dates and figures match `SOURCES.md` (28 June 1919, 1871, ≈ 60 % / 20 March 1921, 6.5–7 M, 100,000, Art. 231,
  132 bn / May 1921, 1 Sept 1939). The wording keeps "caused WWII" out.
- Backdrops change on the chapter words (harbour, mine, ledger, border). The cut in `before` and the pull-back in
  `total` work as re-hooks.
- Loop: the last frame (Germany, the coloured pieces, the hall backdrop, the stake card) matches the hook board. Frame 0
  is the engine-default crane (known).
