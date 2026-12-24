"""REDRAWN EP 1, tighter cut (24 Dec 2026): drops "The sign on her square says Place Broglie." (the sign is on screen) from the
same voice take, no new recording → public/redrawn-tight/{voice.wav,timings.json}. Then: audio.py redrawn-tight"""
import json, os, numpy as np, soundfile as sf
P = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public"); O = os.path.join(P, "redrawn-tight"); os.makedirs(O, exist_ok=True)
A, B = 6.84, 9.74; T = json.load(open(os.path.join(P, "redrawn", "timings.json"), encoding="utf8")); v, sr = sf.read(os.path.join(P, "redrawn", "voice.wav"), dtype="float32")
print("level at the cut, dB:", [round(20 * np.log10(np.sqrt((v[int((x - .03) * sr):int((x + .03) * sr)] ** 2).mean()) + 1e-9)) for x in (A, B)])
f = int(.02 * sr); a, b = v[:int(A * sr)].copy(), v[int(B * sr):].copy(); w = np.linspace(0, 1, f, dtype="float32"); a[-f:] = a[-f:] * (1 - w) + b[:f] * w
sf.write(os.path.join(O, "voice.wav"), np.concatenate([a, b[f:]]), sr, subtype="PCM_16"); D = B - A + f / sr
mv = lambda x: round(x - D, 3) if x >= B - .01 else x
for q in T["beats"]:
    q["words"] = [{**x, "start": mv(x["start"]), "end": mv(x["end"])} for x in q["words"] if not (A < x["start"] < B)]; q["start"], q["end"] = mv(q["start"]), mv(q["end"])
    if "text" in q: q["text"] = q["text"].replace(" The sign on her square says Place Broglie.", "")
T["duration"] = round(T["duration"] - D, 3); json.dump(T, open(os.path.join(O, "timings.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1); print("duration", T["duration"])
