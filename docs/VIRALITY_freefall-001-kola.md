# Virality review: FREEFALL 01, Kola ("50 seconds to the bottom")
> The score below was given to the version just before the last pass (24 Dec 2026). Since then: the Everest/heat overlap is fixed, the mid-film line was replaced as advised, the flashlight enters at 1.8 s. Not scored again.

Film reviewed: `D:/claude/rendus-nouveau-concept/out/kola.mp4`, 70.5 s, 1080×1920, rendered 24 Dec 2026 08:21.
First score, for the earlier 73.8 s render (`freefall/out/kola.mp4`): 69/100.

**Verdict: 74/100 (7.4/10), "can break out", at the low end of that tier.** No blocker is left. One visible label collision
(about 48–49 s) should be fixed before publishing.
**This is a pattern-based estimate, not a prediction.** Account size and the first test audience matter more than anything scored here.

## Evidence
- Read: frames every 0.4 s from 0 to 8 s, every 2 s to the end, close-ups of 28–36, 39.8–54 and 67.2–70.5 s, first and last frame, cover,
  timings, SOURCES.md, POST.md. Brightness was measured on every frame, also in `kola_phone.mp4`. Sound was measured, not listened to.
- 177 words, 2.51 words/s (was 2.24). Voice covers 58.4 s of 70.5 s. Longest silence: 2.0 s, just before the impact. −14.3 LUFS.
- First/last frame SSIM 0.862 (was 0.969; measured at 360 px).

## Earlier faults, checked again
| Fault | Now |
|---|---|
| Eight white frames at 17.8 s | **Gone.** The only near-white frames are the designed flashes: sound barrier (38.5 s) and impact (53.5 s). |
| "The money ran out. So they welded it shut." | **Gone from the voice:** "They never got any deeper. So they sealed it shut." The picture still shows welding sparks, while SOURCES.md records welded or bolted as disputed. Minor. |
| Closed lid on frame 0, drop at 6.75 s | **Mostly fixed.** Drop at 3.5 s. On frame 0 the lid still hides most of the hole; it is clear by 0.4 s. |
| Empty late fall | **Fixed.** Speed, heat and ocean lines fill it. |
| Place never named | **Fixed,** but only as a very small tag: "KOLA, RUSSIA". |
| "SPEED OF SOUND" over "PLANKTON FOSSILS" | **Gone.** |

**New fault:** at about 48–49 s the flame and "HEATING UP" print on top of the Everest icon and "EVEREST, UPSIDE DOWN".

## 1. Scorecard
| Block | Pts | Before | Reason |
|---|---|---|---|
| A. Hook 0–3 s | **20.5/25** | 17.5 | Black depth shows from frame 0, but the lid still dominates it (6/8). "Deepest hole on Earth" is concrete; the number is on screen, spoken later (5.5/7). Subject and place are given, the place in tiny type (4.5/5). Short text (2.5/3). No intro (2/2). |
| B. Retention | **17/25** | 15.5 | Still 50 seconds of one tunnel with icons in one corner (4.5/8). Better escalation, still a list of records (4.5/6). The heat question comes at 47.7 s (68 %), too late to be a mid-film hook (2/4). Strong impact and aftermath (3.5/4). Pace now at the low edge of the target (2.5/3). |
| C. Rewatch and loop | **8/10** | 8.5 | The last line leads into the first (4/5). The lid jumps from closed to part open at the loop (2.5/3). The gauge is worth a pause (1.5/2). |
| D. Shares and saves | **9.5/15** | 9.5 | The 50-second fact is easy to send (5/6). Little to save (1.5/4). Good honest question (2/3). No person in the story (1/2). |
| E. Packaging | **8.5/10** | 8 | Strong cover (3.5/4). "Kola borehole" is now in the description, but "deepest hole on Earth" is not (2.5/3). Clear series idea (2.5/3). |
| F. Codes and trust | **10.5/15** | 10 | Descent visible on the gauge (3/4). Excellent anchors (3/3). No face or human cost (1/3). Honest "counter real, walls slowed" note; the sparks still pick a side (2.5/3). Label collision (1/2). |
| **TOTAL** | **74/100** | 69 | **7.4/10, can break out** |

## 2. Where viewers are most likely to leave (editorial judgement, no analytics)
| Seconds | Why |
|---|---|
| 1–3 | The hole is open and nothing moves until the flashlight enters at about 3 s. |
| **16–27** | **Now the weakest stretch.** The tunnel has become familiar, and "as wide as a dinner plate" repeats "nine inches wide" from 4.9 s. |
| 35–38.5 | Quiet stretch between the mine and the sound barrier: 1.5 s without voice, no new mark on screen. |
| 67.5–70.5 | The story is over after "0.2% of the way". |

## 3. What is genuinely strong
- The idea fits in one sentence and gives a reason to stay: seeing the bottom.
- The gauge with question marks, and a counter that obeys checkable physics.
- The run from the sound barrier to the impact (38.5–53.5 s) is now the best sustained passage.
- "You: 50 seconds / Them: 19 years", then "0.2% of the way".

## 4. The three fixes with the best return
Gains are my scoring estimates.
1. **Turn the dinner plate line into the mid-film hook (+1.5 to 2).** At 19.6 s replace "Nobody can climb down. The hole is as wide as a dinner plate."
   with **"Nobody can climb down. And the bottom is not what they expected."** It is sourced (356 °F against 212 °F expected) and pays off at 57 s.
   Move the plate icon to "nine inches wide" at 4.9 s.
2. **Remove the Everest and flame collision (+0.5).** In `MS` (`Kola.tsx`), give Everest `hold: 1.8`.
3. **Break the tunnel once between 16 and 27 s (+1).** Let one landmark exist in the shaft instead of the corner: for example the Burj Khalifa
   drawn upside down along the wall as the flashlight passes its height. Keep it stylised and never call it to scale.

**Small extras:** open the lid further on frame 0; enlarge "KOLA, RUSSIA"; start sliding the lid in the last 0.3 s so the loop matches frame 0;
add the location to the facts table in SOURCES.md; replace the weld sparks with bolts tightening, or accept the "welded" reading.

## 5. Hook strength, first 3 seconds only
| Film | /10 | Why |
|---|---|---|
| REDRAWN ep 1 | **8** | Full contradiction on frame 0, both countries labelled, the border jumps from about 1.2 s. |
| **FREEFALL 01** | **7.5** (was 7) | The most physical image and depth at once, but still between 1 and 3 s. |
| SILLAGE ep 1 | **5.5** | Good irony, almost nothing moves for 3 s. |

REDRAWN and SILLAGE keep their scores from the first pass. These compare openings only, not the full films.

## 6. Three alternative hooks
1. **Big number:** voice "This flashlight will fall for fifty seconds." Frame 0: flashlight over the open hole. Text: "50 SECONDS TO THE BOTTOM". Best match for the cover.
2. **Contrast:** voice "It's as wide as a dinner plate, and deeper than the deepest ocean." Frame 0: plate beside the open hole. Text: "9 INCHES WIDE. 7.5 MILES DEEP."
3. **In the action:** voice "You're falling down the deepest hole on Earth." Frame 0: already in the shaft. Text: "THE REAL SPEED".

## 7. Packaging
- **Cover:** keep `kola-cover.png`.
- **Description:** "Drop a flashlight down the deepest hole on Earth: 50 seconds to the bottom. The Kola Superdeep Borehole, Russia: nine inches wide,
  7.5 miles deep. Real falling speed, ignoring air."
- **Hashtags:** #geology #science #todayilearned
- **Pinned question:** "Where should we drop it next: the Titanic, Everest or the Moon?" Keep the current sources and hoax note.

## 8. Platform notes
- **TikTok:** 70.5 s keeps it over one minute; the loop and gauge suit rewatching.
- **Reels:** lead the description with the 50-second fact, the part people would send.
- **Shorts:** the swipe decision comes first; alternative hook 1 is the version to try.
