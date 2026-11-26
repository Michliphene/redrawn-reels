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
