"""Trim whole word ranges out of a take and tighten the tempo; rewrites voice.wav and timings.json (raw take kept as take.wav)."""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ch, tempo, cuts = sys.argv[1], float(sys.argv[2]), [c.split(":") for c in sys.argv[3:]]  # beat:first:last (word indexes, inclusive) or beat:all
d = os.path.join(R, "public", ch); p = lambda n: os.path.join(d, n)
if not os.path.exists(p("take.wav")):
    os.rename(p("voice.wav"), p("take.wav")); os.rename(p("timings.json"), p("take.json"))
a, sr = sf.read(p("take.wav"), dtype="float32"); T = json.load(open(p("take.json"), encoding="utf8"))
flat = [(b["id"], i, w) for b in T["beats"] for i, w in enumerate(b["words"])]
drop = set()
for c in cuts:
    for k, (b, i, w) in enumerate(flat):
        if b == c[0] and (c[1] == "all" or int(c[1]) <= i <= int(c[2])): drop.add(k)
out, shift, removed, k = [], {}, 0.0, 0; cur = 0
while k < len(flat):
    if k in drop:
        e = k
        while e + 1 in drop: e += 1
        s0 = flat[k][2]["start"] - 0.04; s1 = flat[e + 1][2]["start"] - 0.04 if e + 1 < len(flat) else len(a) / sr
        out.append(a[int(cur * sr):int(s0 * sr)]); cur = s1; removed += s1 - s0; k = e + 1
    else:
        shift[k] = removed; k += 1
out.append(a[int(cur * sr):])
f = int(0.008 * sr)
for i in range(len(out)):
    o = out[i].copy()
    if i: o[:f] *= np.linspace(0, 1, f)
    if i < len(out) - 1: o[-f:] *= np.linspace(1, 0, f)
    out[i] = o
sf.write(p("tmp.wav"), np.concatenate(out), sr)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", p("tmp.wav"), "-af", f"atempo={tempo}", "-ar", "48000", p("voice.wav")], check=True); os.remove(p("tmp.wav"))
beats = {}
for k, (b, i, w) in enumerate(flat):
    if k in drop: continue
    beats.setdefault(b, []).append({"w": w["w"], "start": round((w["start"] - shift[k]) / tempo, 3), "end": round((w["end"] - shift[k]) / tempo, 3)})
B = [{"id": b, "start": ws[0]["start"], "end": ws[-1]["end"], "words": ws} for b, ws in beats.items()]
dur = sf.info(p("voice.wav")).duration
json.dump({"duration": round(dur, 3), "beats": B}, open(p("timings.json"), "w", encoding="utf8"), indent=1, ensure_ascii=False)
print(ch, round(dur, 2)); [print(f'  {b["id"]:8s} {b["start"]:6.2f}-{b["end"]:6.2f} ', " ".join(w["w"] for w in b["words"])[:110]) for b in B]
