# Virality review: versailles-1919 (REDRAWN EP 11, "What Germany signed away"), pass 1

Video `out/versailles-1919.mp4` (69.8 s; >60 s on purpose, for TikTok Creator Rewards) · DA 2 · band backdrops · prequel to EP 8 (Poland 1945, the channel's top performer).
Evidence: `pipeline/virality_metrics.py` (JSON below), hook frames 0–3 s, `loop_first_vs_last.jpg`, and 18 beat sheets
regenerated from **this** render. The sheets were made with a patched copy of `review_frames.py` with no text strip, because ffmpeg drawtext fails on Windows. The earlier sheets came from the
render before pass 1 and still showed "13% OF ITS LAND". Also read: `episode.json`, `SOURCES.md`, `docs/review/versailles-1919-pass1.md`, `scripts/cue-versailles.py`.

> This is a pattern-based estimate, not a prediction. The biggest factor we can't control is creator account size and the history of the
> account (EP 8's performance helps, because the prequel angle gives returning viewers a reason to stay).

Key metrics: 185 words · **2.88 w/s** · first word 0.25 s · hook 3.42 s · 18 beats · 48 cues · **6.9 cues/10 s** ·
4 of 35 two-second windows have no new cue · longest gaps: 9.76 s (4.17 s, *hall*, which has a camera pan west, so it is fine), **46.38 s (4.15 s, *guilt*:
static board, only a backdrop swap)**, 33.24 s (2.73 s) · loop SSIM **0.817** · −14.1 LUFS.

## 1. Scorecard

| Block | Pts | Reason |
|---|---|---|
| A. Hook 0–3 s | **20/25** | Frame 0 (6/8): a 3D board with coloured pieces, the Hall of Mirrors band, the title and a stake card. It works paused, but the crane is tight: East Prussia is cut off at the right edge and the colours have no key yet. Payload (6/7): "signs away a tenth of its people" is concrete, though there is no contradiction. Place (4/5): the title names Germany at frame 0, but the map label only lands at 1.67 s. Text (2/3): the title, the card and the captions are three text blocks competing, and the card wording has a problem (see F). No throat-clearing (2/2). |
| B. Retention | **20/25** | New visual (6/8): 6.9 cues/10 s, and the cut-ins on Alsace, the corridor, Danzig and Silesia land well. But from 42 to 59 s (army, guilt, bill, diktat) the camera stays on the same wide board and only the cards change. Escalation (4/6): the losses build well from west to east, then the coal and the total. After that the middle reads as a list ("and the army… and the guilt… and the bill") before the 1939 turn. Re-hook (3/4): "But Poland gets the east" at 34 s (49 %) plus the cut pull-back at 38 s. Payoff (4/4): the 1939 demand and the invasion are kept for the end and land. Pace (3/3): 2.88 w/s with word-by-word captions. |
| C. Rewatch & loop | **8/10** | Line (5/5): "Twenty years earlier, / 1919. Germany signs away…" closes cleanly. Frame (2/3): SSIM 0.817. The last frame still shows the time rail and no whisper, while frame 0 shows the title block. Density (1/2): only the Danzig and Silesia frames are worth pausing on. |
| D. Shareability & saves | **11/15** | Send (4/6): "East Prussia became an island" and "the 1939 demands were the same corridor" are good "I didn't know" facts for history fans. They are not a myth-bust. Save (3/4): a loss map plus a prequel to EP 8. Comment (3/3): "too harsh or not harsh enough?" is an honest, genuinely debated question. Human (1/2): 6.5–7 M is only a number, with no person on screen. |
| E. Packaging | **8/10** | Cover (3/4): no `thumb` block in `episode.json`. Frame 0 works as a fallback but is cropped. Caption (3/3): none exists yet, so one is written below and scored. Series (2/3): REDRAWN EP 11 badge and house style, but nothing says "prequel to EP 8", which is the lever EP 8's audience would follow. |
| F. Niche codes & trust | **9/15** | Transformation (3/4): pieces recolour one by one, but **Germany never visibly shrinks**. The full-size Reich, with lost pieces painted on, stays on the board from 38 to 58 s. Scale anchor (1/3): only "% / ≈ 70,000 km²", with no miles and no familiar comparison for a US or UK viewer. Face (1/3): none. The backdrops are AI illustrations, and a real image of the signing exists in the public domain. Sourced/hedged (2/3): good hedges ("invasion, symbolic", "how Germany saw the treaty", no "caused WWII"). But **"1 IN 10 GERMANS" overreaches** (see fix 2). Anti-patterns (2/2). |
| **TOTAL** | **76/100 → 7.6/10** | **Tier: can break out** |

## 2. Top changes, ranked by expected gain
All six are cue edits in `scripts/cue-versailles.py`. **No voice re-record is needed**: every fix is on screen.

### 1. Make Germany visibly shrink at "In all" (+3: F transformation, B escalation, D save value)
This is the reel's one missing transformation. It is also the most screenshot-able frame: the 1914 Reich becomes the 1919–22 Germany.
In `total`, sink the lost pieces on "thirteen", so the 13 % lands on a board that has just lost them. Bring them back on "Article",
hidden by the ledger backdrop swap. That keeps the 1919-dated beats accurate and leaves the pieces in place for 1939 and the loop:
```python
# total: add
{"type": "conceal", "ids": ["FR", "SC", "PL", "DZ", "US"], "atWord": "thirteen"},
# army: camera pull-in on the rump board while the pieces are gone
"camera": dict(ALL, span=15.5, yaw=6),
# guilt: add, first action
{"type": "reveal", "ids": ["FR", "SC", "PL", "DZ", "US"], "atWord": "Article"},
```
Keep the existing `pulse` on "In" (not "thirteen") so the pieces flash just before they sink. Check the stills at about 38.0 / 39.2 / 46.6 s.
Factual note: the 13 % sum includes East Upper Silesia (transferred 1922). That is fine here because `total` has `hideDate: True`, so no 1919 header sits over it.

### 2. Fix the hook card wording: "1 IN 10 GERMANS" → "A TENTH OF ITS PEOPLE" (+2: F hedge, A text)
USHMM's figure is **one-tenth of Germany's population**. Many of those 6.5–7 M people were Poles (Posen, West Prussia), Danes or
Alsatians, not ethnic Germans. "1 in 10 Germans" invites exactly the "they weren't German" comment pile-on that kills
shares. It also no longer mirrors the voice word for word. Same fix in the loop, and label Germany from frame 0:
```python
# hook and loop
callout("A TENTH OF ITS PEOPLE", "6.5–7 million · Versailles, 1919", "Germany", 3.2, atTime=0, stamp="SIGNED", stampWord="away")
lab("Germany", [10.3, 51.6], None, 2.6, atTime=0)   # instead of atWord "Germany" (1.67 s), so the place reads before 1.5 s
```
(If `lab` can't take `atWord=None`, write the dict by hand with `"atTime": 0` as the callout already does.)

### 3. Add a scale anchor in miles that a US or UK viewer knows (+2: F anchor)
`SOURCES.md` already has USHMM's "more than 27,000 sq mi". The Republic of Ireland is 70,273 km² (27,133 sq mi), so "about the size of
Ireland" is honest. **Add a SOURCES row first** (CSO Ireland or Britannica area, comparison labelled as ours):
```python
{"type": "bigNumber", "value": 13, "suffix": "%", "label": "of its European land · 27,000+ sq mi ≈ Ireland", "y": 960,
 "atWord": "thirteen", "hold": 2.0, "dur": 0.7},
```
(hold 1.5 → 2.0: at 39.2 s the number is still fading in on the sheet.)

### 4. Put a real image of the signing in `hall` (+2: F face, D human stake)
William Orpen, *The Signing of Peace in the Hall of Mirrors, Versailles, 28th June 1919* (Imperial War Museum, Art.IWM ART 2856).
Orpen died in 1931 and the painting dates from 1919, so it is public domain in the UK, EU and US. It shows the German delegates signing, which gives the "stake"
of the hook a face and an actual moment. It also fixes the fact that the only images in the reel are AI. Add the file and a credits row to SOURCES ("painting, not a photo"):
```python
{"type": "archive", "src": "episodes/versailles-1919/art/orpen-signing.jpg",
 "caption": "Signing the treaty, Hall of Mirrors, 28 June 1919",
 "credit": "painting by William Orpen, 1919 · Imperial War Museum", "y": 640, "w": 860, "hold": 3.4, "focus": "50% 55%", "atWord": "Hall"},
# keep the Versailles marker; shorten the HALL OF MIRRORS callout to hold 1.6 on "proclaimed" so it doesn't stack on the painting
```
Check that no readable text falls below y = 1440 and that the caption band is not covered.

### 5. Break the 42–59 s plateau with things that happen *in the world* (+2: B new visual, B escalation)
On this stretch only the cards change. Use world objects instead of widgets (DA 2 §9):
```python
# army: the 100,000-man army as a small troop group on the rump board
{"type": "units", "kind": "troops", "at": [11.0, 51.3], "count": 6, "spread": 50, "size": 34, "atWord": "army", "hold": 2.8, "caption": "100,000 men, symbolic"},
# guilt: a slow push-in (fills the 4.15 s gap at 46.4 s)
"camera": dict(ALL, span=15.0, yaw=-4),
# bill: falling gold coins on the 132 bn
{"type": "bigNumber", "value": 132, "suffix": " bn", "label": "gold marks · London Schedule, May 1921", "y": 1000,
 "atWord": "hundred", "hold": 3.0, "dur": 0.9, "coins": True},
# diktat: yaw swing for a felt move, e.g. dict(ALL, span=16.0, yaw=-12)
```
Do **not** add a dollar conversion for 132 bn unless it goes into SOURCES with a citation first. A dollar anchor would help (block F),
but none is sourced yet.

### 6. Match the loop frame to frame 0 (+1: C loop)
On the last frame the time rail is still visible, while frame 0 has the clean title header. Hide the rail in the loop beat
(the title already fades back in over the last 0.45 s):
```python
{"id": "loop", ..., "hideDate": True, "hideTimeline": True, ...}
```
Expected SSIM ≥ 0.85. Re-measure with `virality_metrics.py`.

**If all six land, the estimate is about 85–88/100**, at the edge of "strong breakout odds". Fixes 1 and 2 matter most: one is the missing visual, the other is the trust risk.

## 3. Three alternative hooks (all true; any of them needs a re-record of beat 1, so keep them for a re-cut or EP 8-style A/B)
1. **Question (map code):** "Why was East Prussia an island?"
   Frame 0: the *island* shot (purple East Prussia cut off by the red corridor, 25.8 s framing). On screen: **WHY WAS THIS AN ISLAND?**
   Payoff stays at 23–27 s. The answer comes earlier, which suits a 70 s cut.
2. **In-media-res / prequel:** "In 1939, Germany demanded a road across this strip. Twenty years earlier, it had signed it away."
   Frame 0: the corridor close-up with the white road path drawn. On screen: **THE STRIP GERMANY WANTED BACK**.
   (True per USHMM / British Blue Book. No causation claim.) Strongest for EP 8's audience.
3. **Comparison / big number:** "One treaty took land the size of Ireland, and a tenth of Germany's people."
   Frame 0: the rump Germany with the lost pieces sunk (fix 1's frame). On screen: **A TENTH OF ITS PEOPLE**.
   (Ireland needs the SOURCES row from fix 3.)

## 4. Cover, caption, hashtags, pinned comment
**Cover:** add a `thumb` block (Poland-1945 format) so the cover is composed rather than taken from a cropped frame 0:
```json
"thumb": {"kicker": "Versailles, 1919", "main": "What Germany signed away", "mainSize": 120, "mainSizeV": 120,
          "badge": "1 in 10", "badgeSub": "of its people", "fit": ["GER", "EP", "FR", "SC", "PL", "DZ", "US"],
          "mapBoxV": [60, 850, 1020, 1420]}
```
"1 in 10 / of its people" reads as population, which is accurate. For a frame cover instead, use **25.9 s** (East Prussia, now an island), the most
distinctive shape in the reel.

**Caption** (hook line ≤150 chars + 2 keyword lines):
> 1919: Germany signs away a tenth of its people. Twenty years later, Danzig and the corridor are back on the table.
> Treaty of Versailles map: Alsace-Lorraine, the Polish Corridor, Danzig, Upper Silesia, East Prussia.
> REDRAWN EP 11, the prequel to EP 8 (Poland 1945). Sources in the pinned comment.

**Hashtags:** #history #maps #treatyofversailles #ww1 #geography

**Pinned comment:** the `SOURCES.md` block (Avalon/Yale, USHMM, Office of the Historian, IPN/Britannica · map approximate · backdrops are AI illustrations,
plus the Orpen credit if fix 4 lands), ending with: **"Was the treaty too harsh, or not harsh enough?"**
(Backup question for Shorts: "Which of these losses mattered most by 1939?")

## 5. Platform notes
- **TikTok:** keep the 69.8 s cut (>60 s for Creator Rewards). Completion rate is the cost, so fixes 1 and 5 (the middle) matter most here.
  Choose the cover from the composed `thumb`. Put "Treaty of Versailles" in the caption's first line (TikTok search reads caption plus on-screen text).
  Post a "part 2" stitch pointer to EP 8 in a reply, not inside the video.
- **Instagram Reels:** sends per reach drive non-follower reach. The shrink frame (fix 1) and the island frame are the "send to a friend" moments.
  No hashtag gain, so 3 is enough. The `thumb` keeps all text inside the 3:4 grid crop (y 240–1680). Original audio only.
- **YouTube Shorts:** "viewed vs swiped" is decided in second 1. Here the hook gains most from fix 2 (the Germany label at 0 s) and a less tight
  frame 0. Shorts allows up to 3 min, so 69.8 s is fine. Title: "What Germany signed away in 1919 (Treaty of Versailles map)". Put the EP 8 link
  in the related-video field.

VIRALITY SCORE: 76/100 (7.6/10) — can break out
