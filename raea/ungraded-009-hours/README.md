# UNGRADED #009 · It was never 10,000 hours. · raea (local render)

UNGRADED #009 (`ten-thousand-hours`) is made directly in **raea** (0.1.7, Windows app CLI) on the PC's GPU. The script,
Brian's voice (ElevenLabs), the word timings, the music bed, the AI backdrop and the sources are in
`public/episodes/ten-thousand-hours/`. Sources: Ericsson & Pool (Salon 2016 / *Peak*), the 1993 Berlin violin study,
Macnamara, Hambrick & Oswald (2014) (see `SOURCES.md`).

**A new world:** a conservatory practice room (AI backdrop, Nano Banana). A big mechanical hour counter rolls its five
digit drums (about X): 10,000 → 20,000 → 10,000 → 01,100 → 10,000 → 00,020 MINUTES → 10,000. It sits low under the
title in the hook and at the loop seam, high in between. A paper tag under it carries one short line per idea; ten
violin students stand on a shelf (half turn grey on "Half"); a metronome swings all reel; paper cards carry the gig
line, the practice checklist, the 2014 review's bars, the rule flip and tonight's plan.

| Beats | What happens |
|---|---|
| hook | the counter spins and lands on 10,000; tag "= expert?", struck on "not" |
| book, study | tags: the rule (2008 bestseller), the number (1993, violin students, Berlin); ten students pop on the shelf |
| avg | AVERAGE stamp on the counter; half the students turn grey: "half of them: under 10,000" |
| masters | "at 20: promising, not masters"; the counter rolls to 20,000 for top pianists (about 30) |
| beatles | 10,000 (the book's estimate) → 01,100 (a biographer's count); card "a gig isn't practice" |
| kind | counter back to 10,000; checklist: alone, just past what you can do, feedback on every mistake |
| meta | 2014 review · 11,000 people: music 21%, school 4% |
| school | rule card: AT SCHOOL "more hours = progress" → OUT HERE "the kind of hour is what counts" |
| do | plate → MINUTES, drums → 00020; card: ~~1 hour of rereading~~, 20 min on what you get wrong, check every answer |
| loop | "nothing magic about it"; the counter rolls back to 10,000 HOURS and sinks to its frame-0 place |

## Run it (Git Bash)

```bash
raea/ungraded-009-hours/setup.sh    # media/: voice, timings, music, sfx, fonts as TTF, glyphs.json, art (flipped)
raea/ungraded-009-hours/render.sh   # → raea/ungraded-009-hours/out/hours.mp4 (+ .check.json from raea check)
```

Stills: `raea render compositions/hours.tsx --composition hours --frame 0 -o out/s0.png` (from this folder).
Cover: `raea render compositions/hours.tsx --composition cover --frame 0 -o out/cover.png`.

## Notes
- Kit shared with #004–#008: glyph-outline text in textures, the ballpoint `ink` port, paper standees, the caption
  pager, the two-pass loudnorm to −14 LUFS, frames rendered in chunks of 150.
- Drums have one textured plane per side; the back side's drawing is mirrored left-right so it reads right after a roll
  about X. Each drum only rolls when its digit changes (the opening spin rolls all five).
