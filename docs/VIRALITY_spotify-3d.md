# Virality pass 1: RECEIPTS #009 "Where your Spotify money goes" (raea/spotify-3d)

Render judged: `raea/spotify-3d/out/spotify.mp4` (67.77 s, 1080×1920, after the P1/P2 fixes from `docs/REVIEW_spotify-3d.md`).
Script: `public/episodes/spotify-10/episode.json` · timings `timings.json` · facts `SOURCES.md` · draft kit `deliverables/spotify-10/POST.md`.
Playbook: `docs/VIRALITY_PLAYBOOK.md` (DA 2, so §9 applies; RECEIPTS reading of block F).

> This is a pattern-based estimate, not a prediction. Account size and the first-cohort test matter more than anything
> scored here, and we can't control either.

## Evidence gathered
`pipeline/virality_metrics.py` can't run on this reel as it is: it looks for `out/spotify-10.mp4`, the cue sheet has no
`actions` (raea holds the cues in code), and `python3` is not on PATH on this machine. I measured the same signals
by hand in a scratch folder:

| Metric | Value | Read |
|---|---|---|
| Duration | 67.77 s (voice 67.25 s) | over 60 s (Creator Rewards threshold, §9), so completion pressure is high |
| Words / pace | 151 words · 2.37 w/s over speech, 2.25 w/s over the whole reel | **below** the 2.5–3.2 band |
| First word | 0.25 s ("Spotify") | no throat-clearing |
| Hook line | "Spotify keeps €1.28 of every €10 it makes." (4.0 s) | number in sentence 1 ✓ |
| Visual cues (word-anchored `w()`/`B()` in `spotify.tsx`) | 36 → **5.3 per 10 s**, plus 14 camera shots | good density overall |
| Longest gaps between word cues | 27.2→32.0 s (4.75), 16.7→21.2 (4.5), 42.6→46.8 (4.2), 62.1→66.1 (4.1) | first two are now filled by the word-by-word lists (review fixes 6/11). **The last two are real:** see below |
| Pixel scene cuts (>0.25) | 0 | expected for a one-object reel; the camera moves stand in for cuts |
| Loop SSIM, first vs last frame | **0.990** | seamless |
| Loudness (from the craft review) | −14.2 LUFS, −1.1 dBTP | fine |

Frames read: hook strip 0/0.5/1/1.5/2/3 s, frame 0 at full size, a 0.5 fps contact sheet of the whole reel, full frames at
17, 19, 20.5, 22, 28, 30, 31.5, 43, 44.5, 46, 63, 64.5, 66, 67.5 s, and both covers.

What the frames show:
- **Frame 0** is a real DA 2 object-in-space shot: a gold coin stack on a desk, a record behind it, a listener with headphones at a night window.
  The title "WHERE YOUR SPOTIFY MONEY GOES" sits on it, with "€10 / OF WHAT SPOTIFY MAKES" and the source line. It reads paused and muted.
  But the **payload (€1.28) is not on frame 0**. The stack is plain gold, with no tension. Including the series tag and the source line,
  there are about 20 words of text.
- **0.9–4 s**: the title fades and the camera pushes into the lime top as "€1.28 / IT KEEPS (PROFIT)" lands. This is clean now
  (review fix 2 holds: "OF WHAT SPOTIFY MAKES" is clear of the stack at 2.0 s).
- **16.7–23.2 s (arpu)**: the stack leaves the frame and the camera sits on the record. The three reasons are **mono ~26 px**
  (tiny on a phone). At ~19 s the three-line caption "STUDENTS / AND CHEAPER / COUNTRIES" **collides with the source line** (y ≈ 1390).
- **42.6–46.8 s (keep tail, "of operating profit, its best year yet")**: after the pull-back, the same frame stays for ~3.5 s. "A RECORD" is a tag only, with nothing in the world.
- **62.1–66.1 s (ask)**: the stack holds still under the question for ~3 s, then the drain back to gold starts for the loop.
- **Loop**: "So next time you press play, remember:" then frame 0 and "Spotify keeps €1.28 of every €10…". The verbal and visual loop are both seamless.

## 1. Scorecard

| Block | Pts | Reason |
|---|---|---|
| **A. Hook 0–3 s** | **20/25** | |
| · frame 0 paused + muted | 5/8 | Real object in a space, the subject is named, and it's attractive. But the payload isn't visible: a plain gold stack plus a "where X goes" title is an explainer cover, not a stop. €1.28 only appears at 1.3 s |
| · payload in sentence 1 | 6/7 | "€1.28 of every €10" is concrete. The contradiction (people assume Spotify is pocketing their money) is left implicit |
| · subject < 1.5 s | 5/5 | "Spotify" is in the title on frame 0 and is the first spoken word at 0.25 s |
| · on-screen text ≤ 7 words | 2/3 | It reinforces the voice, but frame 0 carries about 20 words (tag + 5-word title + "€10 of what Spotify makes" + source line) |
| · no throat-clearing | 2/2 | The voice starts at 0.25 s and the title sits on a visual |
| **B. Retention** | **17/25** | |
| · new visual ≤ 2.5 s | 6/8 | 5.3 cues per 10 s plus a camera move per beat. Two real dead stretches of 3–4 s (42.6–46.8, 62.1–66.1) |
| · escalation / but-therefore | 3/6 | Hook, then "And until 2024…" works as a "but". After that, **8.8–23.5 s is 15 s of setup** (revenue, then ARPU) before "Now follow €10", which is what the hook promised. The split itself escalates well |
| · mid-video re-hook | 3/4 | The pull-back on "€2.2B… best year yet" at 42.4 s (63 %) and "The free tier?" at 46.8 s (69 %) both work, but they come late and the first one has no follow-through on screen |
| · payoff not buried | 3/4 | The headline payoff (€1.28 lit lime) comes up front ✓. The personal payoff ("about €3 of your €4.63 pays for what you play") comes at 53.7 s, 79 % in |
| · pace + captions | 2/3 | 2.25–2.37 w/s is slow for a money explainer. Captions mostly read well, but there's one collision at 19 s |
| **C. Rewatch & loop** | **10/10** | Last line completes the first ✓ (5) · SSIM 0.990 ✓ (3) · the fully split stack with callouts is worth pausing on ✓ (2) |
| **D. Shareability & saves** | **11/15** | |
| · send-to-a-friend fact | 4/6 | "Spotify keeps €1.28 of €10" and "no full year of net profit until 2024" are sendable to the "Spotify robs artists" friend, but the reel never frames them as a myth to bust. The strongest send nugget in the data (more spent on marketing than on building the app) goes by in 2 s with no emphasis |
| · save value | 3/4 | The per-€10 split is a reference you'd keep, and the series is numbered. The full split is never held as a clean "receipt" frame long enough to screenshot |
| · honest comment trigger | 3/3 | "Would you pay more for Spotify?", plus the built-in "€4.63? I pay €11.99", which the arpu beat answers honestly |
| · human stake | 1/2 | The listener and "your €4.63 … what you play" are there. Artists, the emotional flashpoint of this topic, appear only as a word in a list |
| **E. Packaging** | **8/10** | |
| · cover as thumbnail | 3/4 | `cover_9x16`/`cover_3x4` are legible, but busy: title + €1.28 + €10 + two mono labels + source, and the stack is barely split |
| · caption + keywords + 3–5 tags | 2/3 | Good hook line and 5 tags. It misses the search phrases people actually type ("how much does Spotify pay artists", "Spotify royalties", "is Spotify profitable") |
| · series identity | 3/3 | The RECEIPTS #009 tag is on screen the whole reel, and the one-object format matches the series |
| **F. Niche codes & trust (RECEIPTS)** | **12/15** | |
| · one visible split | 4/4 | The same 100-disc stack is split twice, in the world, and colour-coded |
| · familiar anchor | 2/3 | €10 works. But it's euros for a US/UK-weighted audience, and €4.63 is an average, not the sticker price viewers know (deliberately, and correctly) |
| · human stake / "you" | 2/3 | "your €4.63", "what you play", "would you pay more". Real, but late (53 s) |
| · source on screen, calcs labelled | 3/3 | "Spotify 20-F FY2025 (SEC) · per €10: our calc." is on screen for the whole reel |
| · no anti-patterns | 1/2 | Tiny labels (mono 26 reasons and sub-labels), a caption over the source line at 19 s, two gaps over 3 s |
| **TOTAL** | **78/100 → 7.8/10** | **Tier: can break out (70–84)** |

## 2. Top 5 changes ranked by expected gain

The first three need **no new voice**. Fix 4 needs no new voice either: the speed-up is an audio edit. Voice-dependent changes are listed separately below.

### 1. Put the payload on frame 0 (picture only), about +3 (A frame 0 +2, A text +1)
Frame 0 should already be the answer, not the question. In `spotify.tsx`:
- **Light the 13 profit discs lime on frame 0** (and therefore on the last frame, so the loop still matches): the HERO state shows the stack
  with the lime top already lit, so the "keeps" idea is visible paused and muted. Keep the drain at `DUR - 1.9` returning to *this* state rather than plain gold.
- **Replace the 5-word title on frame 0** with the payload in display type: `€1.28` (lime, display 140) over `OF EVERY €10 SPOTIFY MAKES` (mono 28),
  and move the series title "Where your Spotify money goes" to the caption/cover only. Total on-screen text at frame 0 drops to ~7 words + tag.
  `titleO` then guards this block. The separate "€10 / of what Spotify makes" block at y 850 becomes redundant in 0–2.9 s: start `tenO` at `w("hook","€10") - 0.1`.
- **Fade the source line in at 3.0 s** (it's still there for 64 of 68 s), which frees frame 0 from 8 words of mono.
Check the two hook frames (0 and 2.2 s) and re-measure loop SSIM (it must stay ≥ 0.85; it will, since both ends change together).

### 2. Fill the two dead stretches with in-world events (picture only), about +2 (B ≤2.5 s +1, B re-hook +1)
- **42.6–46.8 s, "its best year yet":** show the record *in the world*. Ghost a translucent second stack beside the main one, the
  **2024 split**, with only **9 discs lit** (2024 operating income 1,365 ÷ revenue 15,673 = 8.71 % → €0.87 per €10; both figures are in the
  SOURCES.md facts table, so add the derivation line "€0.87 per €10 in 2024, our calc"). Label it `2024 · €0.87`, with a hairline to its lime top,
  and on "best" (`w("keep","best")`) grow the 2025 lime top from 9 to 13 discs. This turns the tag "A RECORD" into a visible comparison, and it's the save-worthy frame.
- **62.1–66.1 s, the ask:** at `w("ask","Spotify?")`, pulse the 13 lime discs (`pulse(t, at, 0.4)` on `e` for profit discs, as in craft-review fix 15).
  At `w("ask","comments.")`, show a slow camera arc. One move, then the loop.

### 3. Re-frame the 8.8–23.5 s setup visually and fix the arpu beat (picture only), about +2 (B escalation +1, F anti-patterns +1)
The voice has to stay. But the picture can tell the viewer the promised split is coming, and it can stop being tiny:
- Keep the **stack in frame during arpu** (it leaves the frame at 17–23 s). Use the record shot with the stack as a left-edge foreground,
  so the object never disappears.
- Set "pulled down by / family plans / students / cheaper countries" in **display 44** (not mono 26), one line per word cue, left margin.
- **Fix the 19 s caption collision**: the three-line "STUDENTS / AND CHEAPER / COUNTRIES" overruns the source line. Cap captions at 2 lines
  (PHRASES chunker) or lift the caption block 40 px while the source line is visible.
- On "Now follow €10" (23.5 s), add a **hard cut** (not a blend) to the close shot. It's the one cut DA 2 allows, and it marks where the promised payoff starts.

### 4. Speed the existing voice up 6 % (audio edit, no re-recording), about +1.5 (B pace +1, completion)
`ffmpeg -i voice.wav -filter:a atempo=1.06` on the existing `voice.wav`, and scale every `start`/`end` in `timings.json` by 1/1.06
(word anchors stay correct because the stretch is uniform). Pace goes from 2.37 to 2.51 w/s, and the reel from 67.8 s to about **64.0 s** (still > 60 s).
George at 1.04 × 1.06 ≈ 1.10 stays natural. Listen to the "€17.2B" and "€4.63" reads before you lock it. Re-time the music bed to the new length.

### 5. Packaging: new cover and search-keyword caption (no render), about +1.5 (E cover +1, E caption +1)
See section 4: cover from the fully split stack, and a caption with the phrases people search for.

**Expected after fixes 1–5 (no new voice): about 87/100 (8.7).**

### Fixes that need a new voice (cost credits; do them only if you're re-recording anyway)
- **V1 [trust, do it if you ever re-record]:** twist line → "And until 2024, it had never made a **net** profit in a full year."
  The screen already says "net profit", but the voice says "a profit". SOURCES.md flags a possible positive *operating* income in FY2021
  (not re-checked). Matching voice to screen closes off the "they made a profit in 2021" comment. **Zero gain in points, but it protects the share rate.**
- **V2 [+2, B escalation]:** shorten the setup by merging total and arpu into one line, e.g.
  "In 2025, it took in €17.2B, nearly nine euros in ten from subscribers, who paid €4.63 a month on average: family plans, students and cheaper countries pull it down."
  Facts identical to SOURCES.md. This cuts about 3 s and brings "Now follow €10" forward to about 19 s.
- **V3 [+1, D send]:** give the strongest send nugget its own sentence in the company beat:
  "Building the app: 81¢. Marketing: 83¢, **more than the app itself**. Offices and admin: 28¢." (S&M 1,426 > R&D 1,393, 20-F; true.)
- **V4 [+1, A payload]:** hook with the contradiction made explicit (see hook B below).

## 3. Alternative hooks (all true, from SOURCES.md)

**A. Big number / in-world (works with the current voice, picture-only variant of fix 1).**
- Verbal: "Spotify keeps €1.28 of every €10 it makes." (unchanged)
- Frame 0: the stack with 13 lime discs lit on top, camera already tight on the lime top. The other 87 discs are gold and blurred below.
- On-screen: **€1.28 OF EVERY €10** (5 words)

**B. Myth-bust / contrarian (new voice).**
- Verbal: "Most of your Spotify money doesn't stay at Spotify. Of every €10, €6.80 goes straight back out."
- Frame 0: the full stack with the bottom 68 discs coral and sliding off toward the record. The 13 lime discs sit on top.
- On-screen: **€6.80 OUT. €1.28 KEPT.** (4 words)
- Truth note: "most … doesn't stay" = 87.2 % goes to costs (cost of revenue + opex), which is true at company level. Don't say "goes to artists":
  the 20-F says cost of revenue is "predominantly" royalties and distribution, and gives no royalty total.

**C. Comparison / surprise (new voice).**
- Verbal: "Spotify spent more on marketing last year than on building the app. Here's every euro."
- Frame 0: two thin slices pulled out of the stack side by side, violet (83¢) slightly taller than blue (81¢), with the rest of the stack behind.
- On-screen: **MARKETING 83¢ > APP 81¢** (4 words)
- Truth note: "last year" = fiscal 2025 (S&M €1,426M vs R&D €1,393M, 20-F). Keep "building the app" = R&D as labelled in the reel. The gap is small (2¢),
  so don't call it "way more".

(Guess-before-the-count variant of A, if you want a second-person format: "Guess how much of every €10 Spotify keeps." Frame 0 shows the stack with a
pulsing "?" over the top. The answer has to land on screen by 2.5 s.)

## 4. Cover, caption, hashtags, pinned comment

**Cover frame.** Don't use the current frame-0 crop. Compose it from **~44 s** (the pulled-back, fully split stack: coral / blue / violet / grey / lime)
with the 2024 ghost stack if fix 2 is in. Text: **SPOTIFY KEEPS** (display, white) / **€1.28** (display 200, lime) / **OF EVERY €10** (mono 32).
Keep the series tag top-left and drop the source line from the cover. Check the 3:4 grid crop: the €1.28 must sit between y 400 and 1400 of the 9:16 frame.

**Caption (TikTok / Instagram).**
> Spotify keeps €1.28 of every €10 it makes. Here's where the other €8.72 goes.
>
> How much Spotify pays in royalties, what it spends on the app and marketing, and how much profit it made in 2025.
> Spotify royalties · Spotify profit 2025 · is Spotify profitable · Spotify Premium price explained
>
> Every number from Spotify's 2025 annual report (Form 20-F, SEC). Per €10: our calculation. Same split in any currency (12.8 % kept).

(€8.72 = 6.80 + 0.81 + 0.83 + 0.28 ✓. "12.8 %" = 2,198 ÷ 17,186 ✓. Ratios are currency-free; don't convert the € amounts to $.)

**Hashtags (5):** `#spotify #musicindustry #royalties #moneyexplained #receipts`
(swap `#streaming` → `#royalties`: it matches the search intent better.)

**Pinned comment question:**
> What do you pay for Spotify where you live? The 2025 average was €4.63 a month, and family plans, students and cheaper countries pull it down.
> (Then the existing source line from POST.md.)

This invites honest, country-by-country comments (identity trigger, §5) and uses the €4.63 vs sticker-price reaction instead of fighting it.
Keep "Would you pay more for Spotify?" as the in-video ask.

## 5. Platform notes
- **TikTok.** Keep it over 60 s (64 s after fix 4) if the account is in Creator Rewards; otherwise a 45 s cut (hook → split → €1.28 → point → loop,
  without total/arpu/ads) would likely complete better. The on-screen hook text and the caption keywords drive search. Make sure the bottom caption stays above y 1440 (it does).
- **Instagram Reels.** Sends are the lever: the 2024 vs 2025 ghost-stack frame and "marketing 83¢ > app 81¢" are the DM-able moments, so give each 1.5 s of hold.
  Upload the 3:4 cover. No TikTok watermark (originality filter). Hashtags don't help reach here; the caption keywords do.
- **YouTube Shorts.** "Viewed vs swiped away" is decided in second 1, so fix 1 (payload on frame 0) matters most here. Title:
  "Spotify keeps €1.28 of every €10 it makes". The seamless loop counts for Shorts replays, so keep the end exactly as is.
  Put the sources in the description (already in POST.md).
- **All platforms.** The euro framing is honest (Spotify reports in euros). For the US/UK, the caption line "same split in any currency" does the job without
  converting any figure. Don't re-voice in dollars.

VIRALITY SCORE: 78/100 (7.8/10) — can break out
