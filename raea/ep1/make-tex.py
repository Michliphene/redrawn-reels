"""Textures for the raea sets: signs, cards, covers, labels, and a studio light panorama. All drawn here."""
from PIL import Image, ImageDraw, ImageFont
import numpy as np
F = "media/fonts/"; O = "media/"
def font(n, s, w=None):
    f = ImageFont.truetype(F + {"mont": "Montserrat-VF.ttf", "bric": "BricolageGrotesque-latin.ttf", "mono": "JetBrainsMono-latin.ttf", "hand": "Caveat-latin-700.ttf", "serif": "InstrumentSerif-Italic-latin.ttf"}[n], s)
    if w:
        ax = f.get_variation_axes(); f.set_variation_by_axes([w if b"eight" in a["name"] else (75 if b"idth" in a["name"] else a["default"]) for a in ax])
    return f
def fit(d, t, n, w, maxw, s):
    while d.textlength(t, font=font(n, s, w)) > maxw: s -= 4
    return font(n, s, w)
def sign(name, t, bg, fg, edge):
    im = Image.new("RGB", (1700, 472), bg); d = ImageDraw.Draw(im)
    d.rounded_rectangle((34, 34, 1666, 438), 30, outline=edge, width=14); d.text((850, 236), t, font=fit(d, t, "mont", 800, 1500, 190), fill=fg, anchor="mm")
    for x, y in ((66, 66), (1634, 66), (66, 406), (1634, 406)): d.ellipse((x - 15, y - 15, x + 15, y + 15), fill="#c9c9c9", outline="#444", width=3)
    im.save(O + name + ".png")
sign("sign-fr", "PLACE BROGLIE", "#1C479A", "#ffffff", "#ffffff"); sign("sign-de", "BROGLIEPLATZ", "#F4EFE0", "#17191E", "#17191E"); sign("sign-ns", "ADOLF-HITLER-PLATZ", "#1A1A1C", "#E9E4D6", "#8E2B22")
for l, bg, fg in (("A", "#F6EEDB", "#14171F"), ("B", "#EBDDB9", "#14171F"), ("C", "#DCC48E", "#14171F"), ("D", "#D8342B", "#ffffff")):
    im = Image.new("RGB", (600, 900), bg); d = ImageDraw.Draw(im); d.rectangle((26, 26, 574, 874), outline=fg, width=5)
    d.text((300, 110), "CARTE D'IDENTITÉ", font=font("mono", 48, 700), fill=fg, anchor="mm"); d.line((60, 160, 540, 160), fill=fg, width=4)
    d.text((300, 440), l, font=font("mont", 430, 900), fill=fg, anchor="mm")
    for y in (720, 775, 830): d.line((70, y, 530 if y < 800 else 360, y), fill=fg, width=4)
    im.save(O + f"card-{l}.png")
def bubble():
    im = Image.new("RGB", (1000, 460), "#F6EEDB"); d = ImageDraw.Draw(im); d.text((500, 215), "Bonjour !", font=font("serif", 280), fill="#14171F", anchor="mm"); im.save(O + "bonjour.png")
bubble()
im = Image.new("RGB", (900, 1200), "#EFE3C4"); d = ImageDraw.Draw(im); d.rectangle((30, 30, 870, 1170), outline="#14171F", width=9)
for y, t, z in ((200, "FORCED", 170), (370, "SERVICE", 170), (610, "ALSACE", 120), (740, "+ MOSELLE", 120)): d.text((450, y), t, font=fit(d, t, "mont", 900, 760, z), fill="#14171F", anchor="mm")
d.rectangle((90, 860, 810, 1080), fill="#8E2B22"); d.text((450, 970), "AUGUST 1942", font=fit(d, "AUGUST 1942", "mont", 900, 660, 120), fill="#F6EEDB", anchor="mm"); im.save(O + "order.png")
im = Image.new("RGB", (600, 900), "#6E7F9A"); d = ImageDraw.Draw(im); d.rectangle((26, 26, 574, 874), outline="#F6EEDB", width=6); d.text((300, 450), "?", font=font("mont", 430, 900), fill="#F6EEDB", anchor="mm"); im.save(O + "card-back.png")
# UNGRADED
def grid(name, w, h, bg="#F6F0DC", c="#8FB6D2", s=64):
    im = Image.new("RGB", (w, h), bg); d = ImageDraw.Draw(im)
    for x in range(0, w, s): d.line((x, 0, x, h), fill=c, width=3)
    for y in range(0, h, s): d.line((0, y, w, y), fill=c, width=3)
    r = np.random.default_rng(1).normal(0, 3, (h, w, 1)); Image.fromarray(np.clip(np.asarray(im) + r, 0, 255).astype("uint8")).save(O + name + ".png")
grid("page", 1600, 2400)
def card(name, t, bg="#FFFDF6", fg="#23262E", sz=190, w=1000, h=300, n="hand"):
    im = Image.new("RGB", (w, h), bg); d = ImageDraw.Draw(im); d.rectangle((14, 14, w - 14, h - 14), outline=fg, width=7); d.text((w / 2, h / 2), t, font=fit(d, t, n, None if n != "bric" else 800, w - 90, sz), fill=fg, anchor="mm"); im.save(O + name + ".png")
for k, t in (("wedge", "(r²hπ) / 2"), ("cone", "(2r²hπ) / 3"), ("spheroid", "(4r²hπ) / 3"), ("half", "(7r²hπ) / 3")): card("f-" + k, t); card("f-" + k + "-on", t, "#FFD84A", "#D23A2E")
for n, bg in ((2, "#5B8FE0"), (5, "#EFA544"), (7, "#5DB37A")):
    im = Image.new("RGB", (760, 1000), bg); d = ImageDraw.Draw(im); d.rectangle((50, 50, 710, 950), outline="#FFFDF6", width=10); d.text((380, 230), "CHAPTER", font=font("bric", 120, 800), fill="#FFFDF6", anchor="mm"); d.text((380, 580), str(n), font=font("bric", 560, 800), fill="#FFFDF6", anchor="mm"); im.save(O + f"book-{n}.png")
def formula(name, a, b, bg="#FFFDF6", fg="#23262E"):  # Caveat has no π: that one letter comes from Bricolage, or a system face if it is missing there too
    im = Image.new("RGB", (1000, 300), bg); d = ImageDraw.Draw(im); d.rectangle((14, 14, 986, 286), outline=fg, width=7); f = font("hand", 190); g = ImageFont.truetype("C:/Windows/Fonts/segoesc.ttf", 130)
    parts = [("(" + a, f), ("π", g), (") / " + b, f)]; x = 500 - sum(d.textlength(t, font=q) for t, q in parts) / 2
    for t, q in parts: d.text((x, 205), t, font=q, fill=fg, anchor="ls"); x += d.textlength(t, font=q)
    im.save(O + name + ".png")
for k, a, b in (("wedge", "r²h", "2"), ("cone", "2r²h", "3"), ("spheroid", "4r²h", "3"), ("half", "7r²h", "3")): formula("f-" + k, a, b); formula("f-" + k + "-on", a, b, "#FFD84A", "#D23A2E")
def mark(name, c, pts):
    im = Image.new("RGBA", (256, 256), (0, 0, 0, 0)); d = ImageDraw.Draw(im); d.ellipse((6, 6, 250, 250), fill=c)
    for p in pts: d.line(p, fill="#fff", width=34, joint="curve"); [d.ellipse((x - 17, y - 17, x + 17, y + 17), fill="#fff") for x, y in p]
    im.save(O + name + ".png")
mark("ok", "#2C8C4B", [[(70, 135), (112, 178), (190, 84)]]); mark("no", "#D23A2E", [[(82, 82), (174, 174)], [(174, 82), (82, 174)]])
# SILLAGE
def label(name, a, b, bg="#F7EDD8", fg="#0D0B0C", edge="#B58A32"):
    im = Image.new("RGB", (900, 650), bg); d = ImageDraw.Draw(im); d.rectangle((0, 0, 899, 649), outline=edge, width=34); d.rectangle((56, 56, 844, 594), outline=fg, width=5)
    if a: d.text((450, 285), a, font=font("serif", 420), fill=fg, anchor="mm")
    if b: d.text((450, 505), b, font=font("mono", 68, 700), fill=fg, anchor="mm")
    im.save(O + name + ".png")
label("label-joy", "JOY", "JEAN PATOU"); label("label-blank", "", ""); label("label-dior", "JOY", "by DIOR", "#F9D9DD", "#2A1418", "#E9B9C0"); label("label-dior0", "", "", "#F9D9DD", "#2A1418", "#E9B9C0"); label("label-n5", "N°5", "CHANEL", "#ffffff", "#111111", "#111111")
im = Image.new("RGB", (1200, 760), "#F7EDD8"); d = ImageDraw.Draw(im); d.rectangle((24, 24, 1176, 736), outline="#9C7426", width=12); d.rectangle((48, 48, 1152, 712), outline="#9C7426", width=4)
d.text((600, 260), "“something", font=font("serif", 230), fill="#0D0B0C", anchor="mm"); d.text((600, 470), "extravagant”", font=font("serif", 230), fill="#0D0B0C", anchor="mm"); d.text((600, 640), "PATOU TO HIS PERFUMER", font=font("mono", 42, 700), fill="#9C7426", anchor="mm"); im.save(O + "note.png")
im = Image.new("RGB", (900, 330), "#C8102E"); d = ImageDraw.Draw(im); d.rectangle((20, 20, 880, 310), outline="#fff", width=10); d.text((450, 165), "SOLD", font=font("bric", 260, 800), fill="#fff", anchor="mm"); im.save(O + "sold.png")
# studio panorama: soft boxes on near-black, for reflections
H, W = 512, 1024; y, x = np.mgrid[0:H, 0:W]; e = np.zeros((H, W, 3)) + np.array([14, 13, 16]); e += np.clip(1 - y / 200, 0, 1)[..., None] * np.array([46, 44, 48])
def box(cx, cy, w, h, c, soft=10):
    global e; m = np.clip((w / 2 - np.abs((x - cx + W / 2) % W - W / 2)) / soft, 0, 1) * np.clip((h / 2 - np.abs(y - cy)) / soft, 0, 1); e = e * (1 - m[..., None]) + np.array(c) * m[..., None]
box(180, 200, 90, 260, (255, 246, 228)); box(860, 210, 46, 300, (255, 226, 186)); box(520, 70, 300, 50, (235, 240, 255)); box(640, 250, 22, 220, (170, 190, 230))
Image.fromarray(np.clip(e, 0, 255).astype("uint8")).save(O + "studio.png")
