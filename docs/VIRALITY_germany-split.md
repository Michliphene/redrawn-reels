# Virality pass 1: germany-split (REDRAWN EP 9, DA 2), "West Germany bought people"

Video `out/germany-split.mp4`, md5 `7bd87d82…`, rendered 21 Nov 2026 18:48. The file was re-rendered while this pass was
running, so every metric and frame below was measured again on this final file. Benchmark: poland-1945 (EP 8, the
channel's best performer). I compare the two by pattern only, because I have no Poland analytics.

**This is a pattern-based estimate, not a prediction.** Account size and the first test cohort matter more than
anything scored here.

## Evidence
- `virality_metrics.py`: 67.1 s · 173 words · **2.79 w/s** · first word 0.25 s · hook 2.88 s · 46 cues = **6.9 cues/10 s** ·
  3 of 34 two-second windows have no cue · longest gaps 3.29 s @52.0 (the counter is still counting, so it's fine),
  3.23 s @36.0 (the Berlin cut, then nothing until "walls" at 39.2) and 3.17 s @22.1 (covered by the camera pull-back) ·
  −14.3 LUFS · **loop SSIM 0.836** (target ≥ 0.85) · the metric's number flag is `false` because "billions" isn't a
  digit, but the hook card shows "33,755 PEOPLE" on frame 0.
- I read the hook frames (0, 0.5, 1, 1.5, 2, 3 s), the first/last frame, all 16 beat sheets, cues.md, SOURCES.md and
  POST.md. Beat sheets were rebuilt in a scratch folder because `review_frames.py` crashes on this machine
  (fontconfig: ffmpeg `drawtext` dies).
- **Defects seen on frames:**
  1. **Frame 0 crops the subject.** At 0–0.5 s the opening crane pushes West Germany off the left edge; the whole
     country only reads from about 1.0 s. Poland pass 1 had the same problem and fixed it with the camera.
  2. **The airlift ribbons don't render.** At 21.4 s the "airlift" plate floats over the map with no yellow paths.
  3. **3.4–6.7 s: "5 JUN 1945" over a board already split into West (blue) and East (red)**, before the four zones
     appear on "four". That suggests two states existed in 1945. Small, but the fix is free.
  4. **The Berlin push-in (36–43 s) has no labels.** A blue blob and a red blob on a red field; "East Berlin" only
     appears at 43.8 s.
  5. **Last frame ≠ frame 0.** At the end the labels and the 33,755 card are gone, and the crane pose differs.
- **The script holds up:** every figure matches SOURCES.md, hedges are on screen ("almost", "at least", "≈",
  "cash and goods"), miles come first, and the backdrop is logged as AI, not a photo.

## 1. Scorecard

| Block | Pts | Reason |
|---|---|---|
| A. Hook 0–3 s | **21.5/25** | Frame 0: title + two Germanys + "33,755 PEOPLE" card on a backdrop with depth, but the map is cropped left until about 1 s (6/8). "Pays billions to buy people" is a moral shock with a number-ish payload; the exact number is on screen, not spoken (6/7). Both states labelled at frame 0 (5/5). Text reinforces the line but three blocks compete: title, labels, card (2.5/3). No throat-clearing (2/2). |
| B. Retention | **19.5/25** | 6.9 cues/10 s with camera moves between them; the one real dead spot is 36.0–39.2 s (6.5/8). The "but / so" chain is clean, but **3–45 s is the textbook Germany recap** and the hook's topic only comes back at 45.7 s (68 %). 16–31 s (blockade, states, island) is the plateau risk (4/6). The mid re-hook is strong: cut into Berlin at 36 s (54 %), the Wall, 140 dead (3.5/4). The payoff (40,000 → 33,755 → 3.5 bn) sits at 68–85 %, late but not buried (2.5/4). 2.79 w/s, word-by-word captions (3/3). |
| C. Rewatch & loop | **8.5/10** | "But for twenty-six years, quietly, → West Germany pays billions…" completes cleanly (5/5). SSIM 0.836, just under (2/3). The money frames and the 1945→1990 rail are worth a pause; the Berlin close-ups are sparse (1.5/2). |
| D. Shareability & saves | **12.5/15** | "West Germany bought 33,755 prisoners" is a true "I didn't know that" fact people send (5.5/6). Saving: a Cold War Germany explainer on a series, but no single reference map to keep (2.5/4). The pinned family question is honest and personal, and the 3–8 bn debate is pre-answered (2.5/3). 140 dead plus jailed escapees give the human stake (2/2). |
| E. Packaging | **7.5/10** | No `thumb` block and no cover yet; the frame at 1.0 s works as a cover (2.5/4). Caption scored on the rewrite in §4: search keywords + 5 tags (3/3). The "REDRAWN EP 9" tag is clear, but the owner calls it 006: pick one number everywhere (2/3). |
| F. Niche codes & trust | **11.5/15** | Visible transformation: four zones → two states → walled island → one gold Germany (4/4). "About 100 miles" anchors distance; the money has no familiar anchor (2/3). No face; the human cost is only spoken (1.5/3). Sources and hedges are exemplary (3/3). Anti-patterns: a floating "airlift" label with no ribbons, the 1945 header over a two-state board, the unlabelled Berlin close-up (1/2). |
| **TOTAL** | **81/100 → 8.1/10** | **Tier: can break out** |

**Against Poland 1945.** Poland is about 41 s. Its sentence 1 carries a hard figure ("almost half its land"), and the
promised change (the country moves west) is on screen from second 1 and pays off all the way through. Germany has
the stronger shock and the better mid-reel device (the Berlin cut). But it is 26 s longer (the ≥ 60 s house rule),
and its hook topic disappears for 42 s. That gap is where it can lose to Poland on completion. Fixes 2 and 4 below
target it without re-recording.

## 2. Top 5 changes, ranked by expected gain (cue sheet only, no re-recording)

`episode.json` is **generated**: make every edit in `scripts/cue-germany-split.py`, then run
`python scripts/cue-germany-split.py`. Every fix is a cue or camera change and invents no facts. Check each one on a
still before the full render.

### 1. Uncropped frame 0 + a seamless loop (about +2.5: A +1, C +1.5)
Widen and centre the shared `HOOK` camera. It is used by both `hook` and `loop`, so the seam stays matched:
```python
HOOK = {"center": [10.9, 51.1], "span": 13.5, "pitch": 56}
```
Then rebuild the frame-0 state on the last word of `loop` so the last frame matches the first. Append these to the
`loop` actions and cut the "1963–1989" label to `"hold": 0.9` so it clears before "quietly,", which starts at 65.73 s:
```json
{"type":"label","text":"West Germany","at":[8.3,50.4],"atWord":"quietly,","hold":1.0,"plate":true},
{"type":"label","text":"East Germany","at":[13.1,51.6],"atWord":"quietly,","hold":1.0,"plate":true},
{"type":"callout","text":"33,755 PEOPLE","sub":"bought free · 1963–1989","size":64,"y":1010,"atWord":"quietly,","hold":1.0}
```
If the label anchors drift with the wider camera, move both so they stay inside x < 930.

### 2. Tie the long middle to the hook (about +2: B +2)
The viewer stops for "buy people" and then gets 42 s of zones and airlift. One forward reference before the Berlin
cut keeps the promise alive. It is true and it is paid off at 45.7 s. Add to `leave`, on "Many" (34.82 s):
```json
{"type":"callout","text":"THE BUYOUTS: 1963 →","size":44,"y":1010,"atWord":"Many","hold":1.2}
```
Optional second one in `island` on "inside" (about 29.6 s), same style, text `"FIRST, THE ISLAND"`. Use one or both,
never more: each must stay a forward reference, not a tease.

### 3. Add `thumb` + post kit (about +2: E +2)
There's no cover yet, and Poland had a `thumb` block. Add it to the episode dict in the script and render the
covers with it:
```json
"thumb": {"kicker":"Germany, 1963–1989","main":"West Germany bought people","mainSize":120,"mainSizeV":120,
          "badge":"33,755","badgeSub":"political prisoners bought free","fit":["US","UK","FR","SOV","WB","EB"],
          "mapBoxV":[60,850,1020,1420]}
```
Put the §4 caption and tags in POST.md. Settle "EP 9" vs "006": the tag (`episode` in the script), the caption and
the pinned comment must use the same number.

### 4. Make the buyout happen in the world, not just in a counter (about +1.5: F +0.5, B +0.5, D +0.5)
DA 2 §9 asks for in-world information. Today "West Germany buys them out" is only a pulse plus floating numbers.
Use the same symbolic crowd as `leave`, crossing the inner border westward. In `buy`, on "buys" (48.0 s):
```json
{"type":"units","kind":"crowd","at":[9.9,51.2],"count":14,"spread":90,"size":40,"approach":[360,0],"hold":3.0,
 "caption":"bought free, 1963–89"}
```
Truth note: add one line under SOURCES "Debated / limits": *"the buyout crowd is symbolic, not a route"*. The
crossing points and the bus transfers aren't in our sources, so the reel must not show or caption them.

### 5. Clean the three visual slips (about +1.5: F +1, B +0.5)
- **1945 board.** In `zones`, on "It" (3.41 s), declare all six ids grey (`palette.start`). Germany 1945 then reads
  as one beaten country, and "four" becomes a visible grey → four-colour split:
  ```python
  [dec(i, "#5C6170", "It", q=True) for i in ("US", "UK", "FR", "SOV", "WB", "EB")]
  ```
  This is a small accuracy fix as well as a retention one.
- **Berlin close-up.** Label the two halves in `wall` on "August" (36.7 s). This fills the 3.2 s gap and tells
  non-map viewers what they're looking at:
  ```json
  {"type":"label","text":"West Berlin","at":[13.28,52.5],"atWord":"August","hold":2.2,"plate":true},
  {"type":"label","text":"East Berlin","at":[13.55,52.52],"atWord":"August","hold":2.2,"plate":true}
  ```
- **Airlift ribbons.** They don't show at 21.4 s. Frankfurt (8.68 E) is at the left edge of the `blockade` camera
  and the lines may be hidden under the extruded land. Try `"height": 1.2` on both airlift paths (the Wall ring
  uses `height`), and/or `blockade` camera `{"center":[11.0,51.8],"span":8,"pitch":52,"yaw":10}`. Check on a still
  at 21.4 s. If the ribbons still don't draw, drop the "airlift" label rather than leave it floating.

**Projected after 1–5: about 88–89/100** (pattern estimate; check on stills and the render).

**Only with a re-record (not critical, owner's call):**
- Sentence 1 with the exact figure: *"West Germany paid billions to buy 33,755 people out of East Germany."* This
  needs the loop line changed to "But for twenty-six years, quietly," + past tense; the facts stay the same.
- Cutting the `blockade` beat takes the reel from about 67 s to about 61 s. It stays over 60 s, and the island beat
  still makes sense without it.

## 3. Three alternative hooks (all in SOURCES.md; each needs a re-record of the hook line)

| Archetype | Verbal line | Frame-0 visual | On-screen text |
|---|---|---|---|
| **Big number** | "West Germany bought 33,755 prisoners out of East Germany." (loops with the current tail) | Whole two-tone Germany under the title, "33,755" as a big counter over the inner border | **33,755 PEOPLE. BOUGHT.** |
| **Question (defined shape)** | "Why did West Germany pay 40,000 marks for one prisoner?" (loop tail becomes "…and that was only the first price.", which is true: 95,847 DM from 1977 per SOURCES) | East Berlin close-up, Wall ring drawn, "DM 40,000" big number on it | **DM 40,000 PER PERSON** |
| **In media res / contradiction** | "Behind the Berlin Wall, prisoners had a price: 40,000 marks, at first." | The Berlin push-in already moving on frame 0, white ring around West Berlin | **PRISONERS HAD A PRICE** |

Keep "prisoners", not "people", in hooks 2 and 3: the 40,000 figure is per political prisoner. Exit visas bought
for about 250,000 others are a different programme and must not be mixed in.

## 4. Cover, caption, hashtags, pinned comment

- **Cover:** render it from the `thumb` block above: title + whole two-tone Germany + "33,755 / political prisoners
  bought free". With today's cut, the best existing frame is **1.0 s** (title, full map, labels, card). Second
  choice is **55.6 s** ("≈ DM 3.5 BILLION" + the PAID stamp), but it has no title. For the 3:4 grid crop, keep the
  title and the badge inside the centre band.
- **Caption (hook line, ≤ 150 chars):**
  `For 26 years, West Germany quietly paid East Germany to free its political prisoners: 33,755 people, almost 3.5 billion marks.`
  - Keywords 1: `Berlin Wall · East Germany vs West Germany · Cold War · political prisoners · Häftlingsfreikauf`
  - Keywords 2: `Germany split 1945–1990: four zones, the Berlin Airlift, the Wall, reunification. Map history, REDRAWN EP 9.`
- **Hashtags (5):** `#history #berlinwall #coldwar #maphistory #germany`
- **Pinned comment:** keep the draft's sources paragraph as is. It's excellent trust insurance. Question:
  **"Did anyone in your family cross from East to West?"** Backup: *"Which border should REDRAWN draw next?"*
  Don't use a "was it right to pay?" question: that's an opinion bait our sources don't frame.
- "Secretly" in the YouTube title is supported ("informal, and for many years, secret", per Wikipedia in SOURCES).
  "Quietly" in the caption matches the narration.

## 5. Platform notes

- **TikTok.** 67 s is over the 1-minute bar (playbook §9, unverified). Keep it. The completion risk is the 16–31 s
  stretch, so ship fixes 2 and 5 at least. The loop matters most here: get SSIM ≥ 0.85 with fix 1. Use the caption
  as is; the on-screen text already carries the search terms (Berlin, Wall, East/West Germany).
- **Instagram Reels.** Ranked on sends, and the send line is the 33,755 fact. Make sure the cover badge says it.
  Upload a clean file with no other platform's watermark. The grid shows a 3:4 crop, so check the title stays in.
  The hashtags are for search only (Mosseri); the caption keywords do the work.
- **YouTube Shorts.** Ranked on "viewed vs swiped away" in the first second, so fix 1 (uncropped frame 0) matters
  most here. Use the POST.md title ("West Germany secretly bought 33,755 people from East Germany") and keep the
  sources paragraph in the description. 67 s is fine for Shorts.
