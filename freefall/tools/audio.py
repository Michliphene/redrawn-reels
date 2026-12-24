"""Sound of the fall, all synthesised here: wind and drone follow the real speed, the pulse accelerates, everything stops at the impact. python freefall/tools/audio.py 001-kola"""
import json, os, re, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); d = os.path.join(R, "public", sys.argv[1]); SR = 48000
T = json.load(open(os.path.join(d, "timings.json"), encoding="utf8")); v, sr = sf.read(os.path.join(d, "voice.wav"), dtype="float32"); assert sr == SR
N = int(round(T["duration"] * 30) / 30 * SR); v = np.pad(v, (0, max(0, N - len(v))))[:N].astype(float); r = np.random.default_rng(5); X = np.arange(N) / SR
G, DEPTH, T0 = 9.80665, 12262, 3.7; FALL = (2 * DEPTH / G) ** .5; HIT = T0 + FALL; when = lambda m: T0 + (2 * m / G) ** .5
nm = lambda s: re.sub(r"[^\w%-]", "", s.lower()); B = {b["id"]: b for b in T["beats"]}; at = lambda b, w: next(x["start"] for x in B[b]["words"] if nm(x["w"]) == nm(w)); st = lambda b: B[b]["start"]
t_ = lambda s: np.arange(int(s * SR)) / SR; noise = lambda s: r.normal(0, 1, int(s * SR)); filt = lambda x, f, k="low", o=2: sosfilt(butter(o, f, k, fs=SR, output="sos"), x)
def add(b, x, t, g=1.0):
    i = int(t * SR); x = x[max(0, -i):]; i = max(0, i); n = min(len(x), N - i)
    if n > 0: b[i:i + n] += g * x[:n]
f = np.clip(X - T0, 0, FALL); k = f / FALL; on = ((X >= T0) & (X < HIT)).astype(float); on = np.minimum(on, np.clip((X - T0) / 1.2, 0, 1)); on[X >= HIT] = 0
M, F = np.zeros(N), np.zeros(N)
# wind: three noise bands crossfaded by speed, with slow gusts
w = r.normal(0, 1, N); gust = 1 + .35 * np.interp(X, np.arange(0, T["duration"] + 1, .4), r.normal(0, 1, len(np.arange(0, T["duration"] + 1, .4))))
lo, mi, hi = filt(w, [90, 420], "band"), filt(w, [400, 1500], "band"), filt(w, [1500, 6000], "band")
F += on * gust * (lo * (.25 + .5 * k) * 1.6 + mi * k ** .9 * 1.0 + hi * k ** 2 * .5) * .34
# drone: rises one octave over the fall; pulse from 70 to 190 bpm
ph = 2 * np.pi * np.cumsum(41 * 2 ** (k * 1.0)) / SR; M += on * (np.sin(ph) + .5 * np.sin(2.01 * ph) + .28 * np.sin(3.02 * ph) + .16 * np.sin(4.76 * ph) * k) * (.25 + .55 * k)
q = T0; step = 0
def kick(): t = t_(.4); return np.sin(2 * np.pi * (46 * t + 7 * (1 - np.exp(-t * 30)))) * np.exp(-t * 12)
def tick(): t = t_(.05); return filt(noise(.05), 3200, "high") * np.exp(-t * 90)
def note(m, s=1.2, g=3.0): t = t_(s); h = 440 * 2 ** ((m - 69) / 12); return sum(np.sin(2 * np.pi * h * n * t) * np.exp(-t * (g + n)) / n ** 1.6 for n in range(1, 6)) * np.minimum(1, t / .005)
while q < HIT - .05:
    kk = (q - T0) / FALL; add(M, kick(), q, .55 + .5 * kk); add(M, tick(), q + 30 / (70 + 120 * kk), .10 + .12 * kk)
    if step % 2 == 0: add(M, note([50, 53, 57, 56][step // 2 % 4] + (12 if kk > .6 else 0), .9), q, .20 + .1 * kk)
    q += 60 / (70 + 120 * kk); step += 1
def whoosh(s=.5, a=300, b=2600): t = t_(s); return filt(noise(s), [a, b], "band") * np.sin(np.pi * t / s) ** 2
def boom(s=1.6, h=38): t = t_(s); return np.sin(2 * np.pi * (h * t + 6 * (1 - np.exp(-t * 14)))) * np.exp(-t * 3)
def bell(h=1320, s=1.2): t = t_(s); return sum(np.sin(2 * np.pi * h * n * t) * np.exp(-t * 3.4 * n) / n for n in (1, 2.01, 3.02))
def clang(s=1.0): t = t_(s); return sum(a * np.sin(2 * np.pi * h * t) * np.exp(-t * z) for h, a, z in ((311, .6, 6), (742, .5, 8), (1290, .35, 11), (2210, .25, 15), (3470, .15, 22))) + .7 * filt(noise(s), 1200) * np.exp(-t * 40)
def scrape(s): t = t_(s); return filt(noise(s), [500, 3200], "band") * (.5 + .5 * np.abs(np.sin(2 * np.pi * 9 * t + 3 * np.sin(5 * t)))) * np.sin(np.pi * t / s) ** .6
add(F, scrape(1.0), .0, .6); add(F, clang(), .9, .4); add(F, boom(2.4, 32), .7, .6); add(F, filt(noise(2.6), 110) * np.minimum(1, t_(2.6) / .8) * .8, .9, .9)
add(F, bell(1760, .4), T0 - .1, .10); add(F, whoosh(1.0), T0 + .15, .8)
for m in (828, 2209, 4000, 6700, 8849, 10935): add(F, whoosh(.55), when(m) - .3, .9); add(F, bell(880 + m / 12, .9), when(m), .13); add(F, boom(.7), when(m), .4)
add(F, bell(660, .8), at("plate", "bottom"), .10); add(F, whoosh(.5), 1.7, .4); [add(F, bell(900 + 700 * r.random(), .18), st("water") + .2 + 3 * r.random(), .05) for _ in range(26)]
s = when(5998); add(F, boom(2.2, 34), s, 1.5); add(F, filt(noise(.5), 2500) * np.exp(-t_(.5) * 14), s, .9)
# impact, then near silence: a hot room tone
add(F, boom(2.6, 30), HIT, 2.4); add(F, filt(noise(.6), 3000) * np.exp(-t_(.6) * 12), HIT, 1.2); add(F, clang(1.4), HIT + .02, .7); add(F, clang(.7), HIT + .34, .28); add(F, clang(.5), HIT + .55, .14)
e = st("earth") - .2; L = st("loop"); D = N / SR; room = filt(r.normal(0, 1, N), 95) * ((X > HIT + .5) & (X < e)) * np.clip((X - HIT - .5) / 2, 0, 1); F += room * 1.3
add(F, bell(740, .8), at("bottom", "nineteen"), .10); add(F, boom(1.0), at("heat", "356"), .8)
sq = at("heat", "squeezes") - .8
for i in range(7): add(F, filt(scrape(.6), 700), sq + i * .33, .5 + .12 * i); add(F, boom(.5, 34 + 2 * i), sq + i * .33, .35)
add(F, whoosh(1.7, 150, 1800), e - .1, 1.0)
for i, c in enumerate(((38, 50, 57, 62, 66), (43, 50, 59, 62, 67))): [add(M, note(m, 3.2, .5) * np.minimum(1, t_(3.2) / .3), e + .2 + i * 1.9, .15) for m in c]
add(F, bell(1175, 1.4), at("earth", "0.2%") if any(nm(x["w"]) == nm("0.2%") for x in B["earth"]["words"]) else e + 2.6, .16)
add(F, whoosh(.5), L - .35, .9); add(F, scrape(.6), at("loop", "deeper") - .45, .6); add(F, clang(), at("loop", "deeper") + .08, .7)
z = at("loop", "sealed") - .25; c = filt(noise(1.0), 1800, "high") * (r.random(SR) > .55) * np.minimum(1, (1 - t_(1.0)) / .3); add(F, c, z, .17); add(F, np.sin(2 * np.pi * 100 * t_(1)) * np.sign(np.sin(2 * np.pi * 50 * t_(1))) * np.minimum(1, (1 - t_(1.0)) / .2), z, .12)
ir = noise(1.6) * np.exp(-t_(1.6) * 3.6); ir /= np.sqrt((ir ** 2).sum()); F = .8 * F + .30 * fftconvolve(F, ir)[:N]; M = .9 * M + .2 * fftconvolve(M, ir)[:N]
# the voice sits in the shaft: a short echo that grows with depth and stops at the surface
ev = fftconvolve(v, ir)[:N]; wet = np.where((X > T0) & (X < e), .05 + .10 * np.clip((X - T0) / FALL, 0, 1), .0); wet = fftconvolve(wet, np.ones(2400) / 2400, "same"); vv = v + ev * wet
rms = lambda x, m=slice(None): np.sqrt((x[m] ** 2).mean()); vr = rms(v[np.abs(v) > .01]); fall = (X > T0) & (X < HIT)
M *= .20 * vr / rms(M, fall); F *= .30 * vr / rms(F, fall)
env = np.sqrt(fftconvolve(v ** 2, np.ones(4800) / 4800, "same").clip(0)); duck = fftconvolve(1 - .55 * np.clip(env / (.5 * vr), 0, 1), np.ones(7200) / 7200, "same")
fade = np.minimum(1, np.minimum(np.arange(N) / (.03 * SR), (N - np.arange(N)) / (.10 * SR))); x = (vv + (M + F) * duck) * fade
x = np.tanh(x / np.abs(vv).max() * 1.05); sf.write(os.path.join(d, "mix.wav"), (x * .89).astype("float32"), SR, subtype="PCM_16")
sp = env > .3 * vr; print(round(N / SR, 2), "s; voice over bed while speaking:", round(20 * np.log10(rms(v, sp) / rms((M + F) * duck, sp)), 1), "dB")
