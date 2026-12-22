"""Illustrated backdrops of ussr-1991-v3, drawn in code (no AI image, no photo): apartment blocks, TV tower, snowy Moscow night."""
import math, random, sys
from PIL import Image, ImageDraw, ImageFilter
W, H, K = 1080, 1920, 2
OUT = sys.argv[1]
def sky(stops):
    im = Image.new('RGB', (1, H))
    for y in range(H):
        p = y / H
        for (a, ca), (b, cb) in zip(stops, stops[1:]):
            if a <= p <= b:
                k = (p - a) / (b - a); im.putpixel((0, y), tuple(round(ca[i] + (cb[i] - ca[i]) * k) for i in range(3))); break
    return im.resize((W * K, H * K))
def glow(im, x, y, r, c, a):
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).ellipse([(x - r) * K, (y - r) * K, (x + r) * K, (y + r) * K], fill=a)
    m = m.filter(ImageFilter.GaussianBlur(r * K * 0.45)); im.paste(Image.new('RGB', im.size, c), (0, 0), m)
def rect(d, x0, y0, x1, y1, c): d.rectangle([x0 * K, y0 * K, x1 * K, y1 * K], fill=c)
def poly(d, pts, c): d.polygon([(x * K, y * K) for x, y in pts], fill=c)
def block(d, rnd, x, y, w, h, wall, side, dark, lit, p=0.3, cw=34, rh=44, depth=26):
    poly(d, [(x + w, y), (x + w + depth, y - 14), (x + w + depth, y + h), (x + w, y + h)], side)
    rect(d, x, y, x + w, y + h, wall); rect(d, x - 4, y - 8, x + w + 4, y, side)
    n = int((w - 16) // cw); x0 = x + (w - n * cw) / 2
    for r in range(int((h - 20) // rh)):
        rect(d, x, y + 14 + r * rh + rh - 9, x + w, y + 14 + r * rh + rh - 7, side)
        for c in range(n):
            on = rnd.random() < p; wx, wy = x0 + c * cw + 6, y + 16 + r * rh
            rect(d, wx, wy, wx + cw - 13, wy + rh - 18, rnd.choice(lit) if on else dark)
            rect(d, wx + (cw - 13) / 2 - 1, wy, wx + (cw - 13) / 2 + 1, wy + rh - 18, side)
def snow(im, rnd, n, y1):
    l = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(l)
    for _ in range(n):
        x, y, r = rnd.random() * W, rnd.random() * y1, rnd.choice([1.4, 2, 2.6, 4])
        d.ellipse([(x - r) * K, (y - r) * K, (x + r) * K, (y + r) * K], fill=(255, 255, 255, rnd.randint(70, 190)))
    im.paste(l, (0, 0), l)
def save(im, n):
    im = im.resize((W, H), Image.LANCZOS); g = Image.effect_noise((W, H), 14).convert('RGB')
    Image.blend(im, g, 0.035).save(f'{OUT}/{n}.jpg', quality=92)
LIT = [(255, 205, 120), (255, 184, 96), (246, 222, 160)]

# 1. apartment blocks at dusk
r = random.Random(4); im = sky([(0, (38, 48, 84)), (0.22, (120, 88, 116)), (0.36, (226, 142, 104)), (0.5, (240, 184, 130)), (1, (60, 48, 60))])
glow(im, 640, 640, 240, (255, 214, 150), 190); d = ImageDraw.Draw(im)
for x, y, w, h in [(-30, 470, 190, 900), (240, 520, 150, 900), (470, 430, 130, 900), (690, 540, 200, 900), (930, 460, 170, 900)]: block(d, r, x, y, w, h, (112, 84, 104), (96, 70, 92), (92, 70, 92), LIT, 0.16, 26, 34, 14)
for x, y, w, h in [(-60, 330, 330, 1200), (380, 640, 300, 1200), (780, 380, 330, 1200)]: block(d, r, x, y, w, h, (72, 62, 84), (50, 44, 64), (38, 38, 60), LIT, 0.34, 44, 58, 34)
rect(d, 0, 1290, W, H, (44, 38, 52))
for x in (110, 330, 720, 960):
    rect(d, x - 5, 1080, x + 5, 1420, (26, 24, 36))
    for i in range(9): a = -math.pi / 2 + (i - 4) * 0.28; d.line([x * K, (1130 + i * 12) * K, (x + math.cos(a) * 110) * K, (1130 + math.sin(a) * 120) * K], fill=(26, 24, 36), width=4 * K)
save(im, 'bg-blocks')

# 2. TV tower, winter dawn
r = random.Random(9); im = sky([(0, (24, 34, 62)), (0.25, (64, 84, 124)), (0.45, (170, 160, 176)), (1, (70, 74, 96))])
glow(im, 540, 700, 300, (236, 196, 190), 130); d = ImageDraw.Draw(im); T = (30, 34, 52)
poly(d, [(505, 1300), (575, 1300), (553, 470), (527, 470)], T); poly(d, [(440, 440), (640, 440), (596, 500), (484, 500)], T)
d.ellipse([430 * K, 402 * K, 650 * K, 462 * K], fill=(44, 50, 74)); rect(d, 450, 428, 630, 436, (255, 208, 130))
poly(d, [(520, 410), (560, 410), (548, 250), (532, 250)], T); rect(d, 536, 70, 544, 260, (190, 72, 70))
for y in (110, 170, 230): rect(d, 536, y, 544, y + 24, (232, 230, 232))
glow(im, 540, 70, 22, (255, 70, 60), 230); d = ImageDraw.Draw(im)
for i in range(46):
    x = i * 25 - 20 + r.random() * 12; h = 110 + r.random() * 120; y = 1010 + r.random() * 30; c = r.choice([(38, 46, 66), (46, 56, 78), (32, 40, 58)])
    for k in range(3): poly(d, [(x - 34 + k * 8, y - h * k * 0.27), (x + 34 - k * 8, y - h * k * 0.27), (x, y - h * (0.45 + k * 0.27))], c)
rect(d, 0, 1000, W, H, (186, 192, 210)); snow(im, r, 380, H); save(im, 'bg-tower')

# 3. Moscow, December night: a red-brick wall tower and a bare flagpole over a snowy square
r = random.Random(12); im = sky([(0, (10, 14, 34)), (0.3, (26, 32, 66)), (0.5, (70, 58, 92)), (1, (40, 40, 64))]); glow(im, 700, 620, 280, (232, 150, 110), 90)
d = ImageDraw.Draw(im); B, BD, BL = (118, 44, 46), (84, 30, 36), (150, 62, 56)
rect(d, 0, 640, W, 1120, BD)
for x in range(-20, W, 62): poly(d, [(x, 640), (x, 590), (x + 14, 604), (x + 28, 590), (x + 28, 640)], BD)
rect(d, 650, 470, 890, 1120, B); rect(d, 850, 470, 890, 1120, BD); rect(d, 684, 330, 856, 480, B); rect(d, 828, 330, 856, 480, BD)
for x in (650, 700, 750, 800, 862): poly(d, [(x, 470), (x + 14, 420), (x + 28, 470)], BL)
d.ellipse([722 * K, 350 * K, 812 * K, 440 * K], fill=(28, 28, 44)); d.ellipse([728 * K, 356 * K, 806 * K, 434 * K], outline=(236, 196, 110), width=5 * K)
d.line([767 * K, 395 * K, 767 * K, 366 * K], fill=(236, 196, 110), width=4 * K); d.line([767 * K, 395 * K, 786 * K, 402 * K], fill=(236, 196, 110), width=4 * K)
poly(d, [(690, 330), (850, 330), (782, 130), (758, 130)], (44, 84, 78)); poly(d, [(800, 330), (850, 330), (782, 130), (772, 130)], (30, 62, 60))
glow(im, 770, 100, 34, (255, 60, 50), 210); d = ImageDraw.Draw(im)
poly(d, [(770 + (30 if i % 2 == 0 else 12) * math.sin(i * math.pi / 5), 100 - (30 if i % 2 == 0 else 12) * math.cos(i * math.pi / 5)) for i in range(10)], (240, 70, 58))
rect(d, 300, 180, 308, 700, (170, 172, 186)); d.ellipse([294 * K, 168 * K, 314 * K, 188 * K], fill=(230, 196, 120))
rect(d, 180, 700, 430, 760, (150, 120, 110)); poly(d, [(170, 700), (440, 700), (400, 670), (210, 670)], (60, 92, 88))
rect(d, 0, 1040, W, H, (150, 156, 186)); snow(im, r, 700, H); save(im, 'bg-moscow')
