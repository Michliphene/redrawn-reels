# REDRAWN EP 10 | Mexico lost half its land — rebuild (26 Nov 2026)

The first cut (fd6f67d, "Gold before the treaty") was rejected by the owner: the see-through board made the map look like a
sticker pasted over the illustrations (no sea, no neighbours, faces covered, the cession cut at the frame edge).

Rebuild:
- Engine: new opt-in backdrop mode `backdropMode: "band"` (`backdropBand: [start, end]` as frame fractions). The 3D board stays
  opaque (sea, land, graticule), masked to fade out only at the top; the illustration is cropped to the top band and sits behind
  the header. EP 9 keeps the "see" mode unchanged.
- Map: Mexican Cession from the National Atlas polygon (526,497 sq mi on our map; 525,000 published), Texas and today's Mexico,
  the Gadsden strip derived from AZ+NM. "About half" = Texas + cession / Mexico in 1848 on our map = 50 % (labelled our calculation).
- Script: cash hook in the first words ("Mexico loses about half its land. The US pays $15 million"), the gold twist nine days
  before the signature, payoff "fifteen times the price" (our calculation), loop "All of it began in → 1848".
- Cameras moved north so the cession stays in the opaque part of the frame; one overlapping label removed.

Checks: validate 0 ✗ (one ! : the hook beat lasts 5.4 s; its first sentence — the stake — lands within 3.3 s). Voice 66.1 s;
MP4 66.7 s, 1080×1920. Contact sheet and cover frame checked by eye. Not yet run: the reel-reviewer and virality-reviewer agents.

## Review pass 1 (reel-reviewer, band cut, 66.7 s)

**Verdict: not postable yet — 6/10.** Band mode works: the board reads as one opaque map and the illustration stays in the
header band in 13 of 14 beats. What blocks posting is overlapping text, plus one shot (Gadsden) where the map climbs into the picture.
Biggest 3: (1) number cards cover each other (price, payoff) and the hook's "$15M" stamp never appears; (2) the Gadsden close-up
pushes the blue cession up to y≈250–600, over the gold-hand illustration and the "1853" header; (3) labels are hidden or overlap
(hook "Mexico" under the callout, Nevada on California, Mexico City in the captions band).
Validate: 0 ✗, 1 ! (hook 5.4 s: justified, the stake lands by 3.2 s). Frames were pulled with plain ffmpeg every ~1.5 s.
All fixes below are edits to `scripts/cue-mexico.py`.

### P0 — wrong / unreadable / overlapping
1. **hook · 4.3 s · the "$15M" stamp never shows** (callout hold 3.6 s ends before "pays" at 4.33). The money hook is only spoken.
   `callout("≈ HALF OF MEXICO", ..., t=0, hold=5.5, stamp="$15M", stampWord="pays")`
2. **hook + loop · 1–3 s, 65 s · the "Mexico" label sits under the HALF OF MEXICO callout** (y≈960 vs the card's top at 1010; the camera drift hides it).
   Move it north, in both beats: `lab("Mexico", [-106.5, 29.6], ...)`.
3. **price · 39.6–40.4 s · "< 5¢ AN ACRE" renders under "$15 million"** (bigNumber hold 2.4 → 40.35; callout at "Under" 39.65).
   `{"type": "bigNumber", ..., "atWord": "For", "hold": 1.6, ...}`
4. **payoff · 63.1–64.6 s · "$200M+" covers the "≈ 15× THE PRICE" card**, and its label touches the caption.
   bigNumber `"hold": 1.5`; callout `hold=1.35` (ends before the loop starts at 64.59).
5. **loop · 64.6–65.7 s · the red "15×" stamp carries over onto the loop's HALF OF MEXICO card** (wrong number on the loop card).
   Same fix as 4 (payoff callout `hold=1.35`).
6. **gadsden · 54.5–58.4 s · the map climbs over the illustration**: at span 10 / lat 34.2 the cession fills y≈250–600. It is
   half-transparent over the gold hand and under the "1853" / chapter text, which is exactly the "pasted" look the owner rejected.
   `"camera": {"center": [-110.5, 32.4], "span": 12, "pitch": 46, "yaw": 10, "cut": True}`. Also tighten the band fade
   so no board shows above the header: `"backdropBand": [0.2, 0.31]`, then re-check frame 0 and 56 s.

### P1 — sync / layout / accuracy
7. **war · 13.1 s · the header says 1847 while the voice says "War breaks out in 1846".** Set `"date": "1846"` and put the year on the marker:
   `mark("Mexico City · Sept 1847", [-99.13, 19.43], "take", 2.6)`; chapter `"the Mexican–American War, 1846–48"`.
8. **war · 17.4 s · the "Mexico City" marker is in the captions band** (y≈1220, next to "AMERICAN TROOPS"). Move the camera south:
   `"camera": {"center": [-100.5, 23.2], "span": 15, "pitch": 54, "yaw": -8}`.
9. **cession · 27.1–27.9 s · "Nevada" overlaps "California".** `lab("California", [-119.8, 36.2], "California,", 0.85)`.
10. **payoff · 58.7–64 s · the chapter still reads "the Gadsden Purchase, 1853" under "1855".** Add
   `{"type": "chapter", "text": "the gold rush, 1848–1855", "atWord": "By"}`.
11. **payoff · 58.7–61.6 s · 2.9 s with nothing new after the cut.** Add `mark("Coloma", [-120.89, 38.80], "California", 2.0)`.
12. **people · 41.3–44.3 s · "a hundred thousand" is never on screen; the crowd pins are tiny.** Add
   `{"type": "bigNumber", "value": 100000, "prefix": "~", "suffix": "", "label": "Mexicans, now in the US · estimates vary", "y": 1000, "atWord": "hundred", "hold": 2.4, "dur": 0.8}`,
   units `"size": 64, "hold": 2.4` (ends before "Los" 44.56), and drop the units' caption (the bigNumber label replaces it).

### P2 — clarity / polish
13. **all beats · the rest of the US is an unnamed dark shape**, so Texas looks like an island. In `before`, add `lab("United States", [-97.0, 38.5], "This", 2.2)`.
14. **before · 6.3 s · the "Mexico" label sits on the 1835 border line**: `lab("Mexico", [-108.5, 33.0], "Mexico", 2.2)`, so it is clearly inside the whole green shape.
15. **texas · 8.5 / 11 s ·** the grey state is unnamed. Add `lab("Republic of Texas", [-99.3, 30.2], "breaks", 1.8)` and `lab("US state", [-99.3, 30.2], "annexes", 1.2)`, and drop the "Texas" label's hold to 0.4.
16. **sign · 23.8–25.5 s · "American troops are in its capital" has nothing on screen.** Shorten the treaty callout to `2.2`, then add
   `callout("US TROOPS IN MEXICO CITY", "since Sept 1847", "troops", 1.6)`.
17. **numbers→price · 37.7–38.8 s · "Rio Grande border" carries over above "$15 million".** Set `hold=1.2`.
18. **gold · 49.2–51.6 s · a big blue land with no name.** Add `lab("California", [-119.5, 37.4], "Nine", 2.0)`.
19. **keywords · "Mexico" is in accent in 8 captions** (incl. "New Mexico", "Mexico City"), which waters down the accent. Remove `"Mexico"` from `keywords`.

Not an issue: the illustrations never sit behind map labels except at Gadsden (P0 6). Captions stay at y≈1240. Nothing readable is above y=250
or in the bottom-right UI zone. Facts on screen match SOURCES.md (2 Feb 1848, $15M, >525,000 sq mi, <5¢, 24 Jan 1848, $10M 1853, $200M+, 15×).
