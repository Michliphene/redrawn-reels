"""Original music bed + sound effects (all synthesised here, no third-party audio), ducked under the voice → mix.wav.  python ep1/tools/audio.py <ch>"""
import json, os, re, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); d = os.path.join(R, "public", sys.argv[1]); ch, _, cut = sys.argv[1].partition("-"); SR = 48000
T = json.load(open(os.path.join(d, "timings.json"), encoding="utf8")); v, sr = sf.read(os.path.join(d, "voice.wav"), dtype="float32"); assert sr == SR
N = int(np.ceil(T["duration"] * 30) / 30 * SR); v = np.pad(v, (0, max(0, N - len(v))))[:N]; r = np.random.default_rng(3)
nm = lambda s: re.sub(r"[^\w%-]", "", s.lower())
def at(b, w=None, n=1):
    B = next(x for x in T["beats"] if x["id"] == b)
    return B["start"] if w is None else [x for x in B["words"] if nm(x["w"]) == nm(w)][n - 1]["start"]
t_ = lambda s: np.arange(int(s * SR)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
filt = lambda x, f, k="low", o=2: sosfilt(butter(o, f, k, fs=SR, output="sos"), x)
def add(b, x, t, g=1.0):
    i = int(t * SR); x = x[max(0, -i):]; i = max(0, i); n = min(len(x), len(b) - i)
    if n > 0: b[i:i + n] += g * x[:n]
M, F = np.zeros(N), np.zeros(N); D = N / SR
def piano(m, s=1.6, b=1.0): t = t_(s); f = hz(m); return sum(np.sin(2 * np.pi * f * k * t * (1 + 0.0004 * k * k)) * np.exp(-t * (1.6 + 1.1 * k)) / k ** (1.7 / b) for k in range(1, 8)) * np.minimum(1, t / 0.004) * np.minimum(1, (s - t) / 0.05)
def pad(ms, s): t = t_(s); x = sum(((hz(m) * dt * t) % 1) - 0.5 for m in ms for dt in (0.996, 1, 1.004)); return filt(x, 620) * np.minimum(1, t / 0.7) * np.minimum(1, (s - t) / 0.7)
kick = lambda: (lambda t: np.sin(2 * np.pi * (48 * t + 9 * (1 - np.exp(-t * 28)))) * np.exp(-t * 11))(t_(0.45))
noise = lambda s: r.normal(0, 1, int(s * SR))
hat = lambda s=0.05, f=7000: filt(noise(s), f, "high") * np.exp(-t_(s) * 70)
if ch == "redrawn":
    q = 60 / 84
    for i, c in enumerate([(38, 50, 53, 57), (34, 46, 53, 58), (41, 48, 53, 57), (33, 45, 52, 57)] * 12): add(M, pad(c, 4 * q + 0.7), i * 4 * q - 0.3, 0.05)
    for i in range(int(D / q)):
        add(M, kick(), i * q, 0.32 if i % 2 == 0 else 0.12); add(M, hat(0.03, 5000), i * q + q / 2, 0.05)
        if i % 4 == 3: [add(M, filt(noise(0.09), 1800, "high") * np.exp(-t_(0.09) * 45), i * q + k * q / 4, 0.045 + 0.02 * k) for k in range(4)]
elif ch == "ungraded":
    q = 60 / 92; ch4 = [(48, 64, 67, 71), (45, 60, 64, 67), (50, 65, 69, 72), (43, 59, 65, 69)]
    for i in range(int(D / q)):
        c = ch4[(i // 4) % 4]; b = i % 4
        if b in (0, 2): add(M, filt(piano(c[0], 1.2), 500), i * q, 0.42)
        add(M, piano(c[1 + (i * 2) % 3] + 12 * (b == 3), 0.9, 0.8), i * q, 0.11); add(M, piano(c[1 + (i * 2 + 1) % 3], 0.8, 0.8), i * q + q * 0.56, 0.08)
        if b in (0, 2): add(M, kick(), i * q, 0.26)
        else: add(M, filt(noise(0.12), 1500, "high") * np.exp(-t_(0.12) * 34), i * q, 0.05)
        add(M, hat(), i * q + q * 0.56, 0.035)
else:
    q = 60 / 126; ch4 = [(45, 60, 64, 67), (50, 60, 66, 69), (43, 59, 62, 66), (48, 59, 64, 67), (54, 57, 60, 64), (47, 57, 63, 66), (40, 59, 64, 67), (40, 56, 62, 66)]; mel = [76, 74, 72, 71, 69, 71, 67, 68]
    for i in range(int(D / q)):
        c = ch4[(i // 3) % 8]; b = i % 3
        if b == 0: add(M, filt(piano(c[0], 1.3), 420), i * q, 0.5); add(M, piano(mel[(i // 3) % 8], 1.8), i * q, 0.12)
        else: [add(M, piano(m, 0.55), i * q, 0.075) for m in c[1:]]
        if b == 2 and (i // 3) % 2: add(M, piano(mel[(i // 3) % 8] + 3, 1), i * q, 0.08)
        add(M, filt(noise(0.14), 3500, "high") * np.exp(-t_(0.14) * 26), i * q, 0.02 if b else 0.008)
ir = noise(1.1) * np.exp(-t_(1.1) * 5.5); ir /= np.sqrt((ir ** 2).sum()); M = 0.85 * M + 0.25 * fftconvolve(M, ir)[:N]
# effects
def clang(): t = t_(0.7); return sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, a, k in ((523, .5, 9), (1187, .4, 12), (2210, .3, 17), (3470, .2, 24))) + 0.9 * filt(noise(0.7), 900) * np.exp(-t * 38) + 0.8 * np.sin(2 * np.pi * 85 * t) * np.exp(-t * 16)
def whoosh(s=0.5): t = t_(s); x = noise(s); return (filt(x, [300, 2200], "band") * np.sin(np.pi * t / s) ** 2)
def scratch(s=0.35): t = t_(s); return filt(noise(s), [2200, 6500], "band") * (0.55 + 0.45 * np.sin(2 * np.pi * 13 * t)) * np.minimum(1, (s - t) / 0.05)
def pop(f=520): t = t_(0.12); return np.sin(2 * np.pi * f * t * (1 + 2 * t)) * np.exp(-t * 38)
def boom(): t = t_(1.2); return np.sin(2 * np.pi * (42 * t + 5 * (1 - np.exp(-t * 12)))) * np.exp(-t * 3.6)
def bell(f=1320, s=1.4): t = t_(s); return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * 3 * k) / k for k in (1, 2.01, 3.02))
if ch == "redrawn":
    h = at("hook")
    for a in ((-.12, .95, 1.8, 2.65) if cut == "tight" else (h + .75, h + 1.45, h + 2.1, h + 2.7)): add(F, whoosh(0.4), a, 0.42); add(F, boom(), a + 0.3, 0.3)
    for b, w in (("b1871", "Germany"), ("b1918", "Germany"), ("b1940", "Nazi"), ("b1944", "Strasbourg")): add(F, whoosh(1.2), at(b, w), 0.45); add(F, boom(), at(b, w) + 0.9, 0.55)
    add(F, clang(), at("b1868") + 0.1, 0.4)
    for b, w in (("b1871", "Broglieplatz."), ("b1918", "sign"), ("b1940", "Adolf-Hitler-Platz."), ("b1944", "sign")): add(F, clang(), at(b, w) + 0.12, 0.4)
    for w in "ABCD": add(F, pop(300), at("cards", w), 0.35)
    for w in ("banned", "beret"): add(F, scratch(0.3), at("b1940", w) + 0.05, 0.3)
    for i in range(5): add(F, clang(), at("loop") - 0.02 + i * 0.13, 0.2)
elif ch == "ungraded":
    for b in ("setup", "block", "test", "why", "big", "do", "loop"): add(F, whoosh(0.3), at(b) - 0.14, 0.3)
    add(F, boom(), at("hook", "20%") + 0.15, 0.45); add(F, scratch(0.5), at("hook", "test."), 0.2)
    for i in range(4): add(F, scratch(0.5), at("setup") + 0.7 + i * 0.62, 0.16)
    b0 = at("block", "wedges.") - 0.4; m0 = at("mix", "Wedge,") - 0.05
    for i in range(16): add(F, pop(300 if i in (3, 9) else 760), b0 + i * 0.29 + 0.22, 0.13); add(F, pop(260 if i in (0, 1, 2, 4, 6, 9) else 760), m0 + i * 0.2 + 0.22, 0.13)
    add(F, bell(880), at("block", "89%"), 0.12); add(F, scratch(0.4), at("trap", "trap."), 0.34)
    add(F, whoosh(0.6), at("test", "20%."), 0.4); add(F, boom(), at("test", "20%.") + 0.5, 0.6); add(F, bell(1175), at("test", "63%.") + 0.1, 0.15)
    add(F, scratch(0.5), at("big", "38%.") - 0.4, 0.2); add(F, scratch(0.6), at("big", "61%.") - 0.4, 0.2); add(F, bell(1175), at("big", "61%.") + 0.1, 0.15)
    for w in ("Take", "One", "go"): add(F, scratch(0.4), at("do", w), 0.18)
else:
    add(F, bell(660), at("hook", "And"), 0.14); add(F, whoosh(1.6), at("crash", "Wall"), 0.4); add(F, boom(), at("crash", "crashes,") + 0.7, 0.6)
    add(F, pop(180), at("bet", "something") + 0.1, 0.5)
    n0 = at("jasmine", "10,600") - 0.3; s = at("jasmine", "Every") - n0 + 0.1
    for i in range(170): add(F, bell(1500 + 1900 * r.random(), 0.25), n0 + s * i / 170 * (0.9 + 0.1 * r.random()), 0.012)
    for i in range(48): add(F, pop(200 + 160 * r.random()), at("roses", "roses.") - 0.1 + 1.6 * i / 48, 0.09)
    o = at("ounce"); add(F, whoosh(1.0), o + 0.05, 0.6); add(F, boom(), o + 0.95, 0.5); add(F, bell(1320), o + 1.0, 0.16)
    add(F, bell(990), at("name", "Joy."), 0.18); add(F, whoosh(0.3), at("name", "price:") - 0.1, 0.3); add(F, bell(1320), at("century", "public") + 0.3, 0.14)
    add(F, pop(150), at("dior", "buys") + 0.18, 0.55); add(F, whoosh(0.7), at("dior", "Joy") - 0.15, 0.35); add(F, whoosh(1.0), at("loop", "no"), 0.3)
rms = lambda x: np.sqrt((x ** 2).mean()); M *= 0.05 / rms(M) * rms(v) / 0.1; F *= 0.8 * rms(v) / 0.1
env = np.sqrt(fftconvolve(v.astype(float) ** 2, np.ones(4800) / 4800, "same").clip(0)); duck = 1 - 0.55 * np.clip(env / (0.6 * rms(v)), 0, 1); duck = fftconvolve(duck, np.ones(9600) / 9600, "same")
fade = np.minimum(1, np.minimum(np.arange(N) / (0.05 * SR), (N - np.arange(N)) / (0.12 * SR)))
x = (v + M * duck * 0.5 + F * 0.6) * fade; x *= 0.89 / max(1e-9, np.abs(x).max()); sf.write(os.path.join(d, "mix.wav"), x.astype("float32"), SR, subtype="PCM_16")
print(ch, round(N / SR, 2), "s  voice/music dB", round(20 * np.log10(rms(v) / rms(M * duck * 0.5)), 1), " voice/fx", round(20 * np.log10(rms(v) / rms(F * .6)), 1))
