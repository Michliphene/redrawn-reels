# Virality review: austria-hungary-1918 (REDRAWN EP 12, "The empire that vanished"), pass 1

Video `out/austria-hungary-1918.mp4` (68.2 s; over 60 s on purpose, for TikTok Creator Rewards) · DA 2 · band backdrops · sequel to EP 11 (Versailles), told from the other side of the war.
Evidence used:
- `pipeline/virality_metrics.py` (metrics below). The script did not write hook or loop images on Windows, so I pulled frames at 0 / 0.5 / 1 / 1.5 / 2 / 2.5 / 3 / 4.3 s and the last frame with ffmpeg into a scratch folder.
- All 18 beat sheets in `out/review/austria-hungary-1918/` (made from this render, 21:37) and `cues.md`.
- `episode.json`, `SOURCES.md`, `scripts/cue-austria-hungary.py`.
- For comparison: `docs/review/versailles-1919-virality-pass1.md`.

The clarity review of this render runs in parallel. I did not read it or edit anything for it.

> This is a pattern-based estimate, not a prediction. The biggest factor we can't control is the size and history of the creator account.
> EP 8 (Poland 1945) and EP 11 send returning viewers here, and that helps.

Key metrics:
- 174 words · **2.78 words/s** · first word at 0.25 s · hook 4.74 s · 18 beats.
- 58 cues · **8.5 cues per 10 s** · only 1 of 34 two-second windows has no new cue · longest gaps 2.97 s (18.1 s, `war`), 2.96 s (5.3 s, `before`), 2.34 s (57.0 s, `seven`). The `before` and `seven` gaps contain a camera cut, so they count as new visuals.
- Loop SSIM **0.747** · −14.0 LUFS.

## 1. Scorecard

| Block | Pts | Reason |
|---|---|---|
| A. Hook 0–3 s | **23/25** | **Frame 0 (7/8):** a gold 3D empire on the table, the Vienna band, the title, the label "Austria-Hungary" and the card "51 MILLION PEOPLE" are all there at frame 0. It works paused and muted. The crane starts tight, so the west of the empire is cut off at the left edge for the first ~0.7 s. **Payload (7/7):** "51 million people… breaks apart in fifteen days" gives a number, a stake and a deadline in one sentence. **Place (5/5):** the label and title are visible at frame 0. **Text (2/3):** four text blocks compete: title, whisper, card and caption. The title "The empire that vanished" is a tease, while the card carries the real payload. **No throat-clearing (2/2).** The crack (`dissolve` at 3.4 s) and the 0→15 count are an excellent pattern interrupt, landing just after 3 s. |
| B. Retention | **20/25** | **New visual (7/8):** 8.5 cues/10 s, and the cut-ins on Prague, Zagreb, Budapest, Lviv and Vienna each change the board. Weak stretch: **40.3–45.8 s** (`armistice`, `karlout`). It is the same wide board as the stretch before, with no piece moving, and only the card changes. **Escalation (4/6):** the day counter is a strong spine. But the hook promises "15 days", and **day 1 only arrives at 25.4 s (37 %)**. The 10–25 s preamble (peoples, war, Karl) leaves the board unchanged apart from yaw and pulses. Then "Next, the neighbours" is an "and then" link, not a "but". **Re-hook (3/4):** "Day one" at 25 s plus the cut-in on Prague. It works, but sits slightly early (37 %) and is the only one. **Payoff (3/4):** "51 M → 6.5 M" is kept for the end. On screen, though, it is only a card on a close-up: Austria does not visibly shrink, because the six other pieces stay coloured around it. **Pace (3/3):** 2.78 w/s, word-by-word captions with highlighted keywords. |
| C. Rewatch & loop | **8/10** | **Line (5/5):** "It all fell apart in / 1918. An empire of…" closes cleanly. **Frame (1/3):** SSIM 0.747. The last frame lacks the 51 MILLION card and still shows the "NEW STATES 07/7" tally, and the camera is not quite at the frame-0 crane position. **Density (2/2):** the final 7-colour map (57–60 s) and the day-by-day board are worth a pause or a screenshot. |
| D. Shareability & saves | **12/15** | **Send (5/6):** "51 million people, gone in 15 days" and "Austria kept about an eighth" are good "I didn't know" facts. There is also a strong **identity** trigger: Czech, Slovak, Polish, Ukrainian, Romanian, Croatian, Hungarian and Italian diasporas in the US and UK ("this is where Grandma's village went"). **Save (3/4):** a reference map of the 1920 successors, and EP 11 / EP 8 make a series to complete. **Comment (3/3):** "Which piece does your family come from?" is honest and identity-led. Hungary's seventh (Trianon) will draw comments on its own. **Human (1/2):** Karl is named twice but never shown. The only humans are anonymous AI crowds. |
| E. Packaging | **8/10** | **Cover (3/4):** the `thumb` block exists and reads well (kicker, title, "15 days" badge). But its sub-line "7 new borders" is loose, and the title is still the tease, not the payload. **Caption (3/3):** none exists yet; one is written below and scored. **Series (2/3):** REDRAWN EP 12 badge and house style are there. Nothing on screen or in the cover says "the other side of Versailles" or links to EP 11. |
| F. Niche codes & trust | **9/15** | **Transformation (4/4):** the gold empire cracks at 3.4 s, then the pieces recolour one by one into seven states. This is the clearest transformation in the series so far. **Scale anchor (1/3):** "51 million" is a raw number. There is no area or US/UK comparison, although an honest one exists (see fix 4). **Face (1/3):** none. **Sourced and hedged (1/3):** the hedges are good ("our calculation", "Karl withdraws" rather than "abdicates", "ends up in Poland"). But the **header tally says "NEW STATES 07/7" from 28 s to the end**, and it counts Italy and Romania, which are old kingdoms, and arguably Austria and Hungary too. A history-literate viewer will spot it at once. Also, on "day 4" the Hungary piece lights up with its *1920* (Trianon) borders, so Hungarian viewers will read it as "Hungary was always that small". **Anti-patterns (2/2).** |
| **TOTAL** | **80/100 → 8.0/10** | **Tier: can break out** |

Compared with EP 11 before fixes (76): EP 12 has a stronger hook payload, a visible transformation and denser cues. It loses points on trust (the tally label), on the face and on a payoff that is told by a card rather than shown on the board.

## 2. Top changes, ranked by expected gain
All fixes are cue edits in `scripts/cue-austria-hungary.py` (then regenerate `episode.json`). **No voice re-record is needed.**

### 1. Trust pass: the tally label, the cover sub-line and the day-4 Hungary piece (+3: F hedge 2, E cover 1)
"NEW STATES" is wrong for Italy and Romania, and it stays on screen for 40 s. The tally counts every `count: True` declare (CS, YU, HU, AT, RO, IT, PL), so relabel what it actually counts:
```python
# ep dict
"counter": {"label": "STATES ON ITS LAND", "total": 7},
# thumb
"badgeSub": "51 million people · split among 7 states",
# hu beat: say on the board that the piece shows the later border
lab("Hungary · later borders", [19.8, 46.7], "union", 1.6),
```
If "STATES ON ITS LAND" overflows the series bar on the right, use "SPLIT INTO" (it reads "SPLIT INTO 07/7"). Check that the tally stays left of x = 930 (safe area).
The pinned comment in `SOURCES.md` also needs one change: "Which successor state…" → "Which piece of the old empire does your family come from?" (Italy and Romania are not usually called successor states).

### 2. Make the payoff visible: Austria shrinks on the board at "six and a half" (+3: B payoff 1, D save 1, F/C screenshot frame 1)
Right now the payoff is a card on a close-up. Do the DA 2 "pull back before the payoff": go back to the wide board and sink the six other pieces, so the red rump sits alone where the empire was. Then raise them in gold for the loop.
```python
{"id": "vienna", "say": "Vienna goes from fifty-one million people to six and a half.", "camera": dict(ALL, span=14.0, yaw=-4),   # pull back, no cut
 "actions": [mark("Vienna", [16.37, 48.21], "Vienna", 3.0),
             {"type": "conceal", "ids": ["HU", "CS", "YU", "RO", "PL", "IT"], "atWord": "fifty-one"},
             callout("51 M → 6.5 M", "people ruled from Vienna · 1910 → 1923", "six", 2.0)]},
{"id": "loop", ...,
 "actions": [{"type": "reveal", "ids": ["HU", "CS", "YU", "RO", "PL", "IT"], "atWord": "It"}, bd("bg-vienna", "It", focus="50% 35%")] + [dec(i, EMP, "It") for i in IDS] + [...]},
```
If it is available in Map3D, add `{"type": "ghost", "id": X}` for one or two of the sunk pieces so the 1914 outline still reads. Check the stills at about 64.0 / 65.5 / 66.5 s.
Factually this is fine: the 6.5 M (1923) refers to Austria alone, which is exactly what stays on the board.

### 3. Give Karl a face, in `karl` and `karlout` (+3: F face 2, D human 1; also fills the 40–46 s plateau)
Karl I has many public-domain photographs (for example the official portraits of 1916–1918 on Wikimedia Commons, published before 1929, so public domain in the US, with photographers dead for more than 70 years). Fetch one with `scripts/fetch_commons.py` and add a credits row to `SOURCES.md` (file name, author, date, licence).
```python
# karl: the face takes the REFUSED stamp instead of the card
{"type": "portrait", "key": "karl-i", "name": "Emperor Karl I", "role": "offers a federation · 16 Oct 1918",
 "side": "right", "y": 980, "stamp": "REFUSED", "stampWord": "accepts", "atWord": "Emperor"},
# karlout: same portrait, stamped on "power."
{"type": "portrait", "key": "karl-i", "name": "Karl I", "role": "withdraws from power · 11 Nov 1918 (no abdication)",
 "side": "right", "y": 980, "stamp": "WITHDRAWS", "stampWord": "power.", "atWord": "Karl"},
```
Remove the two callouts these replace ("A FEDERATION?" and "DAY 15"). Keep the date in the header. Check that the portrait stays inside x ≤ 930 and y ≤ 1440.

### 4. Add an honest US/UK scale anchor (+2: F anchor)
Two true comparisons are available. Add a `SOURCES.md` row for each and label any computed value as ours:
- **People:** 51.4 M (1910 census) is more than the United Kingdom's 45.2 M in the 1911 census (England & Wales 36.1 M + Scotland 4.8 M + Ireland 4.4 M; source: UK census reports / ONS historical tables).
- **Area:** the official 676,615 km² is about **261,000 sq mi**, close to Texas (268,596 sq mi) and about 2.8 times the UK (our calculation).
```python
# hook card: the anchor goes in the sub-line, so the voice is unchanged
callout("51 MILLION PEOPLE", "more than the UK had · 1910–11 censuses", "fifty-one", 2.2, atTime=0),
# before: an area anchor on "Habsburgs." (fills the 2.96 s gap at 5.3 s)
callout("≈ 261,000 SQ MI", "almost the size of Texas · our calculation", "Habsburgs.", 1.8),
```
The census source then moves to the pinned comment, which already cites it. If the owner wants the census credit kept on the card, put the anchor in the `before` callout only.

### 5. Shorten the wait for day 1 visually: tease the countdown in the preamble (+2: B escalation 1, B new visual 1)
Day 1 arrives at 25 s, and from 10 to 25 s the board does not change. Without touching the voice:
```python
# peoples: one piece lifts on each name (the board moves instead of a faint outline pulse)
{"type": "shake", "amount": 0.4, "atWord": "One"},   # the board shudders on "One emperor."
# war: push in and lower the camera on "losing." so the board itself shows the pressure
"camera": dict(ALL, span=13.5, pitch=50, yaw=-4),
{"type": "shake", "amount": 0.6, "atWord": "losing."},
# karl: put a countdown chip where day 1 will be, so the promise of "15 days" stays on screen
{"type": "sticker", "text": "DAY 0 / 15", "x": 540, "y": 1180, "size": 44, "hold": 3.6, "atWord": "Emperor"},
```
The day-1 cut to Prague then works as the mid-video re-hook it already almost is.

### 6. Close the loop frame (+1: C frame)
Make the last 1.4 s match frame 0 exactly: the same camera and the same card.
```python
{"id": "loop", "say": "It all fell apart in", "camera": dict(ALL, cut=True), "hideDate": True, "hideTimeline": True,
 "actions": [... existing ...,
             callout("51 MILLION PEOPLE", "Austria-Hungary · 1910 census", "It", 2.0)]},   # same text as the hook card (or fix 4's sub-line)
```
The "STATES ON ITS LAND 07/7" tally will still differ from frame 0. Hiding it during the loop needs a one-line change in `Atlas.tsx` (`!beat?.hideTimeline` also gating `right={…}`), so that one is for the code owner to decide.

Expected total if 1–6 land: about **91** on paper. Realistically **86–88**, because the gains overlap.

## 3. Three alternative hooks (all true; each needs only the SOURCES rows named)

| Archetype | Verbal line | Frame-0 visual | On-screen text |
|---|---|---|---|
| **Comparison** | "In 1918, an empire with more people than Britain fell apart in fifteen days." | the gold empire on the table, with a small ghosted UK outline at the same scale beside it | "51 M PEOPLE. 15 DAYS." |
| **In-media-res / countdown** | "Day one: Prague walks out. Day fifteen: the emperor steps back. Fifty-one million people, one empire, gone in fifteen days." | the Prague cut-in with the blue Czechoslovakia piece already lifting off the gold board, and a "DAY 1 / 15" chip | "DAY 1 OF 15" |
| **Question / myth-bust** | "Why is Austria so small? In 1918 it kept about an eighth of its empire." | the red Austria rump alone, inside the ghosted gold outline of 1914 (the end state of fix 2) | "WHY IS AUSTRIA SO SMALL?" |

The question hook also works as the TikTok text overlay if the verbal hook stays as it is. "About an eighth" must keep "our calculation" on screen.

## 4. Cover, caption, hashtags, pinned comment

**Cover:** compose the cracked board from the hook (the mid-`dissolve` state at about **4.3 s**: gold pieces split apart, with dark gaps), with the big **"15 DAYS"**. Use the title line "AN EMPIRE BROKE APART" and the kicker "Austria-Hungary, 1918 · REDRAWN EP 12". This shows the transformation at its most dramatic, which the static coloured map does not.
Fallback, as the second slide / Shorts thumbnail: the final 7-colour map at **59.5 s** with "1 EMPIRE → 7 STATES".
Change the `thumb` block to match: `"main": "An empire broke apart"`, `"badge": "15 days"`, `"badgeSub": "51 million people · split among 7 states"`.

**Caption** (hook line, 119 characters):
> In 1918 an empire of 51 million people broke apart in 15 days. Day by day, this is how Austria-Hungary became 7 states.

Austria-Hungary collapse 1918 · end of the Habsburg empire · World War 1 map · Czechoslovakia, Yugoslavia, Poland, Romania
Before Versailles came the other side: REDRAWN EP 12 (EP 11: what Germany signed away)

**Hashtags (5):** #history #maps #austriahungary #ww1 #redrawn

**Pinned comment:** keep the sources block in `SOURCES.md`, and replace the question with:
> 👉 Which piece of the old empire does your family come from? (Czech, Slovak, Polish, Ukrainian, Romanian, Croatian, Slovene, Hungarian, Austrian, Italian…)

## 5. Platform notes
- **TikTok:** keep the 68 s cut for Creator Rewards. Without fix 5 the 10–25 s sag is where completion drops most, so this is the platform that rewards that fix most. Add the native text overlay "51 MILLION PEOPLE. 15 DAYS." for the first 3 s only, inside the safe area (the frame is already busy, so don't duplicate the title). Post the pinned comment within the first minute; identity comments drive the second-cohort push.
- **Instagram Reels:** sends per reach is the lever. The identity question in the caption ("send this to the friend whose grandparents came from…") fits Reels better than TikTok. Keep the hashtags at 3–5; they don't add reach. Use the cracked-board cover, because Reels grid crops to 4:5 or 1:1 around the centre, so keep "15 DAYS" centred.
- **YouTube Shorts:** the hook metric is "viewed vs swiped away", and frame 0 is already strong. Consider a **59 s** cut to sit inside the classic Shorts feed. Drop `peoples` (6.5 s) or merge `war` into `karl` in the edit only; no new voice is needed if beats are trimmed whole. Title: "Austria-Hungary broke apart in 15 days (1918 map)". Link the EP 11 Short as the related video.

VIRALITY SCORE: 80/100 (8.0/10) — can break out
