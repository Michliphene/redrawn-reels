import numpy as np, os
from PIL import Image, ImageFilter
d = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public", "art"); r = np.random.default_rng(7)
def paper(name, amp, fibre):
    n = r.normal(0, 1, (1920, 1080)); big = np.asarray(Image.fromarray(r.normal(0, 1, (60, 34)).astype("float32")).resize((1080, 1920), 3))
    f = np.asarray(Image.fromarray(r.normal(0, 1, (1920, 90)).astype("float32")).resize((1080, 1920), 2))
    g = np.clip(238 + amp * n + 9 * big + fibre * f, 0, 255).astype("uint8")
    Image.fromarray(g).filter(ImageFilter.GaussianBlur(.6)).save(os.path.join(d, name), quality=88)
paper("grain.jpg", 11, 3); paper("paper.jpg", 5, 2)
