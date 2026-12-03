# Review: RECEIPTS #009 "Where your Spotify money goes" (raea/spotify-3d, pass 1)

Render: `raea/spotify-3d/out/spotify.mp4`, 67.77 s, 1080×1920, 30 fps, H.264 6.1 Mb/s, -14.2 LUFS, true peak -1.1 dBTP.
Reviewed frame by frame (2 fps contact sheets and full frames at 0, 2.2, 5.6, 15, 27, 33.8, 39.2, 41.6, 49.5, 56, 60.5, 67.7 s)
against `compositions/timings.json` (same beat starts as `public/episodes/spotify-10/timings.json`) and `SOURCES.md`.
Not covered here: the known 0.1 s flash of the tag "where every €10 goes" at 46.7 s.

## Verdict: 7/10. Postable once the two P1s are fixed.
Every figure is correct, it lands on its word, and the loop is seamless (frame 2032 matches frame 0). The one-object idea
(the €10 stack split twice) reads well. What holds it back:
1. **Safe area.** The label "ROYALTIES & STREAMING" runs to x ≈ 976 at y ≈ 1110, under the platform's action column, for 17 s (25.3 to 42.3 s).
2. **Hook overlap.** In the push-in on "€1.28" (1.0 to 4.2 s), "€10 / OF WHAT SPOTIFY MAKES" is drawn across the lime top of the stack, and "MAKES" can't be read. These are the first 3 seconds.
3. **Two floating cards cover the object.** The "until 2024" card (5.1 to 8.5 s) and the ads card (47.9 to 52.9 s) are dark boxes laid over the stack.
   The ads card hides half the stack, and the stack behind it still shows the cost split, which has nothing to do with ads.
   STUDIO §2 rule 5 wants this shown in the world instead: the 11 "ads" discs from the revenue split are already there.

## Accuracy (all checked against SOURCES.md)
€1.28 (2,198 ÷ 17,186) ✓ · €17.2B ✓ · €8.93 / €1.07 ✓ · €4.63 ✓ · €6.80 / 81¢ / 83¢ / 28¢ / €1.28, which add up to €10.00 ✓ · discs 68/8/8/3/13 and 89/11 ✓ ·
€2.2B and "a record" ✓ · €1.8B ✓ · 82¢ ✓ · ≈€3 (66.3 % × 4.63 = 3.07) ✓ · the source line is on screen the whole reel ✓.
One weak point: the card says "until 2024 / no full year of profit". The newsroom's "first full year of profitability"
is about **net** income, but everywhere else in the reel "profit" means operating income. From memory, Spotify reported a
positive operating income for FY2021 (about €94M, with a net loss); please verify this in the FY2021 20-F. If it is right, a
commenter can say "they made an operating profit in 2021". Write "net profit" on the card (fix 4) and add one line to SOURCES.md.

## Fix list (all in `compositions/spotify.tsx`)

1. **[P1] music → keep · 25.3–42.3 s · "royalties & streaming" crosses x 930 below y 860.** At 28 px it is about 376 px wide from x 600.
   `const ROW_GAP = 128, CALL_X = 540, CALL_TOP = 440, CALL_BOTTOM = 1090;` (the gap also covers fix 8). The text then ends
   at x ≈ 916. The stack's right edge in the close shots is at x ≈ 410–530, so the hairlines still fit. The "you" block also
   uses CALL_X; check it stays inside x 930 (390 px wide).
2. **[P1] hook · 1.0–4.2 s · "€10 / of what Spotify makes" sits on the lime top.** Keep the label and move the stack to the right in the push-in:
   `shot(w("hook", "€1.28") - 0.3, [SX - 1.0, TOP - 0.6, 0], -8, 20, 24)` (fov 17 → 24, look moved -1.0 in x). The stack
   then spans about x 484–1048, and the "€10" block (x 64–464) and "€1.28" stay clear. Do the same for the twist shot, where
   "€1.28 / IT KEEPS (PROFIT)" overlaps the stack's left edge at 5.6 s: `shot(B("twist") - 0.1, [SX - 1.2, 3.4, -0.8], 14, 11, 36)`.
   Check with stills at 2.2 and 5.6 s.
3. **[P2] ads · 47.9–52.9 s · the boxed card hides the stack, which is still showing costs.** Show the ads story on the stack. In `discLook`, before the emphasis step:
   ```ts
   const adsW = win(t, w("ads", "Ads") - 0.2, B("you"), 0.3, 0.3);
   if (adsW > 0) { const a0 = first(REVENUE, 1), isAd = i >= a0;           // the 11 ad discs, on top
     const cost = isAd && i < a0 + 9 ? ramp(t, w("ads", "82¢") + (i - a0) * 0.02, 0.25) : 0;  // 82 % of 11 ≈ 9 go red
     color = hexMix(color, isAd ? hexMix(P.amber, P.red, cost) : hexMix(P.bg, P.teal, 0.3), adsW);
     e = lerp(e, isAd ? 0.6 : 0, adsW); lit = cost > 0.5 ? P.red : isAd ? P.amber : P.teal; }
   ```
   In `emphasis`, return 1 during the ads window. Remove the boxed card. Put "€1.8B / FREE TIER · ADS · 2025" in the header at
   `abs(SAFE.left, 370)` (same style as €17.2B, and hide the tag while it is on screen). Make "82¢ of every €1 / went to costs" a callout row
   with a hairline to the red ad discs. Camera: `shot(B("ads") - 0.15, [SX - 1.0, TOP - 0.6, 0], -14, 14, 26)`.
4. **[P2] twist · 5.1–8.5 s · a boxed card over the stack that shows only "UNTIL 2024" for 1.4 s.** Move it to the header, without a box:
   `abs(SAFE.left, 370, { opacity: yearO })` → mono 28 amber "until 2024", then `display(72)` "no full year<br/>of net profit"
   on "never". Add `|| yearO > 0.5` to the tag-hiding condition in `tagO`. The stack, as it greys out, becomes the visual.
5. **[P2] ads · 47.88 s · "€1.8B" shows 0.8 s before the voice says it (48.69).** Give the figure its own opacity:
   `ramp(t, w("ads", "€1.8B") - 0.05, 0.15)`.
6. **[P2] music · 27.8–34.1 s · 6.3 s with nothing new on screen** (the voice lists labels, publishers, artists, streaming).
   Under the €6.80 row, add a second mono-26 line that builds word by word:
   `labels` at `w("music","labels")`, `· publishers` at `w("music","publishers")`, `· artists` at `w("music","artists,")`,
   then a third line `+ streaming` at `w("music","streaming")`. Keep it inside the row (CALL_X to 930), and flash a brief glow on the red slice
   with each word (`pulse(t, at, 0.3)` added to `e` for k === 0).
7. **[P2] company · 32.9–40 s · the hairlines cut through the captions.** The €6.80 hairline runs down to the slice centre at y ≈ 1270, through the
   words "BUILDING THE / APP" and "OFFICES AND / ADMIN". In `Callouts`, aim each hairline at the visible top of its slice and clamp it to the stage:
   `const ly = Math.min(1120, project(cam, [SX, BASE + (first(s, k) + s.segs[k].n) * DH - 0.08, 0])[1]);`
8. **[P2] company · 38.9 s · the rows 28¢ / 83¢ / 81¢ touch each other** (each label sits right on the next number). ROW_GAP 128 (in fix 1) fixes this.
9. **[P2] whole reel · broken captions.** "IT HAD NEVER MADE A / PROFIT IN A / FULL YEAR.", "ALMOST NINE EUROS IN TEN CAME FROM",
   and one-word fragments left behind by the hidden figures ("TO" 21.0 s, "THAT'S" 42.3 s, "NOW FOLLOW", "SO OF YOUR"); raea check flags
   11 of them as on for less than 1 s. In `PHRASES`: (a) when a chunk would overflow, never end it on a function word. Move a trailing
   `a|the|in|of|to|and|for|from|your|it` into the next chunk. (b) before `flush()` on a hidden figure, if `cur` holds 1–2 words and
   `prev` + `cur` ≤ 38 characters, append `cur` to `prev` instead of starting a new chunk.
10. **[P2] total · 15.77–16.2 s · "€1.07 ADS" is on screen for only about 0.5 s** (raea check). Set the ads segment `at: w("total", "ten")`,
    and in `Callouts` fade REVENUE out at `w("arpu", "plans,")` rather than `B("arpu") - 0.45`. Move the arpu shot to
    `B("arpu") + 0.3` so the row stays next to its slice while it is on screen.
11. **[P2] arpu · 17–23 s · "+ family plans / + students / + cheaper countries" reads as "plus".** These pull the average down. Add a
    mono heading `pulled down by` above them and drop the "+". Avoid ↓ or −, which may be missing from the latin font subset.
12. **[P3] music · 24.2–33 s · two "€10"s on screen** (the "€10" stake and the tag "where every €10 goes"). Change that tag to
    `"where it goes · 2025"`, which matches "where it comes from · 2025". Put a mono-26 "of revenue" under the stake so nobody
    takes €10 for a subscription price (the €4.63 came 2 s earlier).
13. **[P3] music · 26.4–27.8 s · "goes straight back out" moves the royalty discs away from the record.** The record is at +x; the code subtracts dx.
    Use `SX + tilt * 0.05 + d.dx` for the discs and `SX + d.dx` for the rims.
14. **[P3] you · 53.7–57.5 s · the €4.63 / ≈€3 block on the right has no hairline** (the left-margin rule says text away from the margin must be pinned).
    Add a hairline from "≈ €3" to the lit royalty slice, like the callout rows. Note in SOURCES.md that this slice is 68 % (company level)
    while ≈€3 uses 66 % (Premium).
15. **[P3] point · 57.8–60.0 s and ask · 62.1–65.1 s · about 2–3 s each with only the camera moving.** On "music" (59.12), lift the record with the same
    `lift` pulse used on "play". On "Spotify?" (62.88), give the 13 lime discs a short pulse to echo the hook.
16. **[P3] arpu · 18.7–21.2 s · 2.5 s with no change on screen.** On `w("arpu","average")`, dim the three reasons to 50 % so the eye moves to
    where the number will appear.
17. **[P3] hook · 0–0.8 s · the title is on screen for 1.0 s** (5 words need 1.5 s). Across the loop it adds up to about 1.7 s, which is acceptable. To give it more
    time, fade it at `w("hook","€1.28") - 0.2` and keep "€1.28" (at y 640) clear of the title's last line (y ≈ 618).

## Art direction (STUDIO §2, §4)
Frame 0 reads as an object in a space ✓ (the coin stack, the record and the night window). There is one camera idea per beat ✓, and the
pull-back on "€2.2B" (42.4 s, 63 % in) works as the re-hook ✓. Lime is used only for the series tag, the keywords, the profit discs and the
profit figures ✓. Text sits on the left margin or is pinned by a hairline, except the "you" block (fix 14). The only places where a widget
stands in for the world are the two cards (fixes 3 and 4). The backdrops change with the subject (listening → studio → office → studio →
listening), and the loop return matches the start.
