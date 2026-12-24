"""Record one take, then lay each beat at its own time on the fall clock: python freefall/tools/voice.py <ep>
place.json: {"beat": seconds}; a beat without a time follows the previous one after GAP. Fails if two beats overlap."""
import json, os, sys, numpy as np, soundfile as sf
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); sys.path.insert(0, os.path.join(R, "pipeline")); import tts
d = os.path.join(R, "freefall", "public", sys.argv[1]); p = lambda n: os.path.join(d, n); GAP = 0.3
tts.elevenlabs(json.load(open(p("episode.json"), encoding="utf8")), d)
a, sr = sf.read(p("voice.wav"), dtype="float32"); T = json.load(open(p("timings.json"), encoding="utf8")); B = T["beats"]
P = json.load(open(p("place.json"))) if os.path.exists(p("place.json")) else {}
tail = P.pop("_tail", 0.5); out = []; cur = 0.12
for i, b in enumerate(B):
    s, e = b["start"], b["end"]; nxt = B[i + 1]["start"] if i + 1 < len(B) else len(a) / sr
    s0 = max(0, s - 0.05); e0 = min(e + 0.14, nxt - 0.05); at = P.get(b["id"], cur + (GAP if i else 0))
    if at < cur - 0.01: os.remove(p('timings.json')); sys.exit(f"{b['id']} at {at:.2f} overlaps the previous beat, which ends at {cur:.2f}")
    c = a[int(s0 * sr):int(e0 * sr)].copy(); f = int(.02 * sr); c[:f] *= np.linspace(0, 1, f); c[-f:] *= np.linspace(1, 0, f)
    out.append((at - (s - s0), c)); sh = at - s
    for w in b["words"]: w["start"] = round(w["start"] + sh, 3); w["end"] = round(w["end"] + sh, 3)
    b["start"], b["end"] = round(s + sh, 3), round(e + sh, 3); cur = b["end"]
D = P.get("_end", cur + tail); v = np.zeros(int(D * sr) + sr, "float32")
for t, c in out: i = max(0, int(t * sr)); v[i:i + len(c)] += c
sf.write(p("voice.wav"), v[:int(D * sr)], sr); T["duration"] = round(D, 3); json.dump(T, open(p("timings.json"), "w", encoding="utf8"), indent=1, ensure_ascii=False)
print("placed", round(D, 2)); [print(f'  {b["id"]:8s} {b["start"]:6.2f}-{b["end"]:6.2f}  ', " ".join(w["w"] for w in b["words"])) for b in B]
