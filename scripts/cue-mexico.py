# Generates public/episodes/mexico-1848/episode.json (cue sheet for REDRAWN EP 10, "Mexico lost half its land").
# Hand edits go here, then: python scripts/cue-mexico.py
import json, os
os.chdir(os.path.join(os.path.dirname(__file__), '..'))
pol = json.load(open('public/episodes/poland-1945/episode.json', encoding='utf8'))
MEX, TXC, US, GADC, GREY = '#2FA36B', '#7FA6F5', '#5B8DEF', '#F2994A', '#8C93A8'
ART = 'episodes/mexico-1848/art/'


def bd(name, w=None, t=None, focus='50% 50%', zoom=(1.02, 1.1), dim=0.22):
    a = {"type": "backdrop", "src": ART + name + '.jpg', "focus": focus, "zoom": list(zoom), "dim": dim}
    a.update({"atWord": w} if w else {"atTime": t})
    return a


def dec(i, c, w=None, t=None, q=True):
    a = {"type": "declare", "id": i, "noLabel": True, "color": c, "quiet": q}
    a.update({"atWord": w} if w else {"atTime": t})
    return a


def lab(text, at, w=None, hold=2.0, t=None, **k):
    a = {"type": "label", "text": text, "at": at, "hold": hold, "plate": True}
    a.update({"atWord": w} if w else {"atTime": t})
    a.update(k)
    return a


def mark(text, at, w, hold=2.4):
    return {"type": "marker", "text": text, "at": at, "atWord": w, "hold": hold}


def callout(text, sub, w=None, hold=2.4, y=1010, size=60, t=None, **k):
    a = {"type": "callout", "text": text, "sub": sub, "size": size, "y": y, "hold": hold}
    a.update({"atWord": w} if w else {"atTime": t})
    a.update(k)
    return a


ALL = {"center": [-106.5, 32.8], "span": 30, "pitch": 56}
frame0 = [dec("MEX", MEX, t=0), dec("TX", TXC, t=0), dec("CESSION", US, t=0), dec("GAD", MEX, t=0)]
beats = [
    {"id": "hook", "say": "{1848|eighteen forty-eight}. Mexico loses about half its land. The US pays {$15 million|fifteen million dollars}.",
     "camera": ALL, "hideDate": True,
     "actions": [bd("bg-plaza", t=0, focus="50% 45%")] + frame0 + [
         lab("Mexico", [-106.5, 29.6], t=0, hold=3.2), lab("to the US", [-113.5, 37.8], t=0, hold=3.2),
         {"type": "pulse", "ids": ["CESSION", "TX"], "atWord": "loses"},
         callout("≈ HALF OF MEXICO", "lost in 1848 · our calculation", t=0, hold=5.5, stamp="$15M", stampWord="pays")]},
    {"id": "before", "say": "This is Mexico in {1835|eighteen thirty-five}.", "camera": dict(ALL, yaw=-6, cut=True), "date": "1835",
     "actions": [dec("TX", MEX, "This"), dec("CESSION", MEX, "This"),
                 {"type": "chapter", "text": "Mexico, 1835", "atWord": "This"},
                 lab("Mexico", [-106.5, 31.5], "Mexico", 2.2)]},
    {"id": "texas", "say": "Texas breaks away in {1836|eighteen thirty-six}. The US annexes it in {1845|eighteen forty-five}.",
     "camera": {"center": [-100.0, 32.0], "span": 14, "pitch": 54, "yaw": 8}, "date": "1845",
     "actions": [{"type": "chapter", "text": "Texas, 1836–1845", "atWord": "Texas"},
                 dec("TX", GREY, "breaks", q=False), dec("TX", TXC, "annexes", q=False),
                 lab("Texas", [-99.3, 31.3], "Texas", 3.4)]},
    {"id": "war", "say": "War breaks out in {1846|eighteen forty-six}. In {1847|eighteen forty-seven}, American troops take Mexico City.",
     "camera": {"center": [-100.5, 23.2], "span": 15, "pitch": 54, "yaw": -8}, "date": "1846",
     "actions": [bd("bg-zocalo", "War", focus="50% 55%"),
                 {"type": "chapter", "text": "the Mexican–American War", "atWord": "War"},
                 {"type": "units", "kind": "troops", "at": [-99.1, 21.0], "count": 8, "spread": 60, "size": 40, "approach": [0, -380], "atWord": "troops", "hold": 2.4, "caption": "US troops, symbolic"},
                 mark("Mexico City · Sept 1847", [-99.13, 19.43], "1847,", 3.2),
                 {"type": "shake", "amount": 12, "atWord": "take"}]},
    {"id": "sign", "say": "{February 1848|February eighteen forty-eight}. Mexico signs the Treaty of Guadalupe Hidalgo. American troops are in its capital.",
     "camera": dict(ALL, yaw=8, cut=True), "date": "1848-02-02",
     "actions": [bd("bg-treaty", "Mexico", focus="50% 55%"),
                 {"type": "chapter", "text": "Treaty of Guadalupe Hidalgo", "atWord": "Treaty"},
                 callout("2 FEBRUARY 1848", "Treaty of Guadalupe Hidalgo", "Treaty", 2.8), mark("Mexico City", [-99.13, 19.43], "capital.", 1.4),
                 bd("bg-zocalo", "troops", focus="50% 55%")]},
    {"id": "cession", "say": "It gives up California, Nevada, Utah, most of Arizona and New Mexico, and parts of Colorado and Wyoming.",
     "camera": {"center": [-113.0, 39.0], "span": 21, "pitch": 54, "yaw": 8},
     "actions": [bd("bg-treaty", "gives", focus="50% 55%"), {"type": "chapter", "text": "the Mexican Cession", "atWord": "gives"},
                 dec("CESSION", US, "gives", q=False),
                 lab("California", [-119.6, 37.2], "California,", 1.6), lab("Nevada", [-116.4, 40.6], "Nevada,", 1.4),
                 lab("Utah", [-111.7, 39.6], "Utah,", 1.4), lab("Arizona", [-111.8, 34.9], "Arizona", 1.6),
                 lab("New Mexico", [-106.3, 35.0], "Mexico,", 1.6), lab("Colorado · Wyoming (parts)", [-107.6, 40.3], "Colorado", 1.8)]},
    {"id": "numbers", "say": "More than {525,000|five hundred and twenty-five thousand} square miles. And Mexico accepts that Texas is gone.",
     "camera": dict(ALL, yaw=-6),
     "actions": [{"type": "bigNumber", "value": 525000, "prefix": "> ", "suffix": " sq mi", "label": "the Mexican Cession", "y": 1000, "atWord": "More", "hold": 2.8, "dur": 0.9},
                 {"type": "pulse", "ids": ["TX"], "atWord": "Texas"},
                 {"type": "path", "coords": [[-106.5, 31.75], [-104.4, 29.6], [-103.2, 29.0], [-101.4, 29.8], [-99.5, 27.5], [-97.15, 25.95]], "atWord": "accepts", "dur": 1.0, "hold": 2.2, "color": "#FFFFFF", "width": 5, "height": 1.6},
                 lab("Rio Grande border", [-101.0, 27.8], "Texas", 1.3)]},
    {"id": "price", "say": "For {$15 million|fifteen million dollars}. Under five cents an acre.", "camera": dict(ALL, yaw=4),
     "actions": [{"type": "bigNumber", "value": 15, "prefix": "$", "suffix": " million", "label": "paid by the US", "y": 1000, "atWord": "For", "hold": 1.15, "dur": 0.8},
                 callout("< 5¢ AN ACRE", "our calculation", "Under", 2.0)]},
    {"id": "people", "say": "Around a hundred thousand Mexicans suddenly live in the United States.",
     "camera": {"center": [-110.0, 37.0], "span": 15, "pitch": 52, "yaw": 10},
     "actions": [{"type": "units", "kind": "crowd", "at": [-109.5, 35.5], "count": 12, "spread": 90, "size": 42, "approach": [0, 0], "atWord": "Mexicans", "hold": 3.2, "caption": "Mexicans, now in the US"},
                 {"type": "pulse", "ids": ["CESSION"], "atWord": "suddenly"},
                 {"type": "bigNumber", "value": 100000, "prefix": "~", "label": "Mexicans, now in the US · estimates vary", "y": 1000, "atWord": "Around", "hold": 2.6, "dur": 0.8}]},
    {"id": "cities", "say": "Los Angeles, San Francisco, Santa Fe: Mexican towns, now American.",
     "camera": {"center": [-114.0, 38.0], "span": 16, "pitch": 54, "yaw": -8},
     "actions": [mark("Los Angeles", [-118.24, 34.05], "Angeles,", 3.0), mark("San Francisco", [-122.42, 37.77], "Francisco,", 2.6),
                 mark("Santa Fe", [-105.94, 35.69], "Fe:", 2.2)]},
    {"id": "gold", "say": "Nine days before the signature, a carpenter finds gold in California. Nobody at the table knows.",
     "camera": {"center": [-120.3, 39.6], "span": 9, "pitch": 50, "yaw": -8, "cut": True}, "date": "1848-01-24",
     "actions": [bd("bg-gold", "Nine", focus="50% 45%", dim=0.15),
                 {"type": "chapter", "text": "gold at Coloma, 24 Jan 1848", "atWord": "Nine"},
                 mark("Coloma", [-120.89, 38.80], "gold", 3.0), lab("California", [-121.4, 40.2], "California.", 1.6),
                 callout("24 JANUARY 1848", "nine days before the treaty", "carpenter", 3.0)]},
    {"id": "gadsden", "say": "In {1853|eighteen fifty-three}, the US buys one more strip: {$10 million|ten million dollars}.",
     "camera": {"center": [-110.5, 32.4], "span": 12, "pitch": 46, "yaw": 10, "cut": True}, "date": "1853",
     "actions": [{"type": "chapter", "text": "the Gadsden Purchase, 1853", "atWord": "In"},
                 dec("GAD", GADC, "buys", q=False),
                 callout("GADSDEN PURCHASE", "$10 million · 1853", "strip:", 2.4)]},
    {"id": "payoff", "say": "By {1855|eighteen fifty-five}, California gold is worth over two hundred million dollars. Fifteen times the price.",
     "camera": dict(ALL, yaw=-4, cut=True), "date": "1855",
     "actions": [{"type": "chapter", "text": "the gold rush, 1848–55", "atWord": "By"}, {"type": "pulse", "ids": ["CESSION"], "atWord": "By"}, lab("California", [-119.6, 37.2], "California", 1.8),
                 {"type": "bigNumber", "value": 200, "prefix": "$", "suffix": "M+", "label": "California gold by 1855 · our calculation", "y": 1000, "atWord": "two", "hold": 1.05, "dur": 0.9},
                 callout("≈ 15× THE PRICE", "$200M+ of gold vs $15M paid · our calc.", "Fifteen", 1.35, stamp="15×", stampWord="price.")]},
    {"id": "loop", "say": "All of it began in", "camera": ALL, "hideDate": True,
     "actions": [bd("bg-plaza", "All", focus="50% 45%"), dec("GAD", MEX, "All"), dec("TX", TXC, "All"), dec("CESSION", US, "All"),
                 lab("Mexico", [-106.5, 29.6], "All", 3.0), lab("to the US", [-113.5, 37.8], "All", 3.0),
                 callout("≈ HALF OF MEXICO", "lost in 1848 · our calculation", "All", 3.0)]},
]
voice = dict(pol["voice"]); voice["respell"] = {"Guadalupe": "Gwah-dah-LOO-pay", "Hidalgo": "ee-DAHL-go", "Coloma": "Kuh-LOH-muh"}
ep = {"id": "mexico-1848", "series": "REDRAWN", "seriesId": "redrawn", "episode": 10, "da": 2,
      "title": "Mexico lost half its land", "whisper": "Mexico, 1848", "data": "data/mexico1848.geojson",
      "world": {"center": [-106.5, 30.0], "thickness": 0.9}, "voice": voice,
      "backdropMode": "band", "backdropBand": [0.2, 0.31],
      "palette": {"start": "#5C6170", "startStroke": "#8C93A8", "ids": {"MEX": MEX, "TX": TXC, "CESSION": US, "GAD": GADC}},
      "timeline": {"from": "1830-01-01", "to": "1860-01-01", "step": 5}, "counter": False, "legend": False,
      "keywords": ["half", "pays", "Texas", "troops", "Treaty", "California,", "gone.", "acre.", "gold", "Nobody", "buys", "price."],
      "coverCamera": {"center": [-107.5, 33.5], "span": 25, "pitch": 58, "yaw": -4},
      "creative": {"direction": "pressure",
                   "thesis": "Poland 1945's grammar for a US/UK audience: a stake and a price in the first words, the board changing hands, a human layer (100,000 Mexicans, the cities), a twist (gold nine days before the signature) that pays off the money hook. Backdrops in band mode: the map stays a whole board, the illustration lives in the top band.",
                   "opening": "hold", "composition": "whole theatre on the board, cuts into Texas, Mexico City, the cession, Coloma and the Gadsden strip",
                   "rhythm": "stake, setup 1835–47, the signature, the numbers, the twist, the payoff", "sound": "automatic"},
      "beats": beats}
json.dump(ep, open('public/episodes/mexico-1848/episode.json', 'w', encoding='utf8'), indent=1, ensure_ascii=False)
print('words', sum(len(b['say'].split()) for b in beats))
