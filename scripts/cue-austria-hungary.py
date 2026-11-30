# Generates public/episodes/austria-hungary-1918/episode.json (cue sheet for REDRAWN EP 12, "The empire that vanished").
# Hand edits go here, then: python scripts/cue-austria-hungary.py
import json, os
os.chdir(os.path.join(os.path.dirname(__file__), '..'))
pol = json.load(open('public/episodes/poland-1945/episode.json', encoding='utf8'))
EMP = '#D9A441'
AT, HU, CS, YU, RO, PL, IT = '#E0565B', '#4FB6A8', '#5B8DEF', '#8E6BD8', '#F2994A', '#F28482', '#7FC86B'
IDS = ["AT", "HU", "CS", "YU", "RO", "PL", "IT"]
COL = dict(zip(IDS, [AT, HU, CS, YU, RO, PL, IT]))
ART = 'episodes/austria-hungary-1918/art/'


def bd(name, w=None, t=None, focus='50% 40%', zoom=(1.02, 1.1), dim=0.24):
    a = {"type": "backdrop", "src": ART + name + '.jpg', "focus": focus, "zoom": list(zoom), "dim": dim}
    a.update({"atWord": w} if w else {"atTime": t})
    return a


def dec(i, c, w=None, t=None, q=True, count=False):
    a = {"type": "declare", "id": i, "noLabel": True, "color": c, "quiet": q, "count": count}
    a.update({"atWord": w} if w else {"atTime": t})
    return a


def lab(text, at, w, hold, **k):
    a = {"type": "label", "text": text, "at": at, "atWord": w, "hold": hold, "plate": True}
    a.update(k)
    return a


def mark(text, at, w, hold, **k):
    a = {"type": "marker", "text": text, "at": at, "atWord": w, "hold": hold}
    a.update(k)
    return a


def callout(text, sub, w, hold, y=1010, size=60, **k):
    a = {"type": "callout", "text": text, "sub": sub, "size": size, "y": y, "atWord": w, "hold": hold}
    a.update(k)
    return a


def chap(text, w):
    return {"type": "chapter", "text": text, "atWord": w}


ALL = {"center": [17.6, 47.2], "span": 15.5, "pitch": 56}
PRAGUE = {"center": [16.2, 49.6], "span": 7.5, "pitch": 50, "yaw": -8}
ZAGREB = {"fit": "YU", "pitch": 50, "yaw": 8, "pad": 0.28}
BUDA = {"fit": "HU", "pitch": 50, "yaw": -6, "pad": 0.25}
LVIV = {"center": [24.2, 49.9], "span": 8.0, "pitch": 46, "yaw": 10}
VIENNA = {"center": [15.0, 47.9], "span": 8.0, "pitch": 50, "yaw": -6}
EAST = {"center": [23.8, 47.6], "span": 11.0, "pitch": 54, "yaw": 8}
SOUTHW = {"center": [17.6, 48.0], "span": 14.0, "pitch": 52, "yaw": -6}
whole = [dec(i, EMP, t=0) for i in IDS]
PEOPLE = [("Germans", [14.0, 47.4], "Germans,"), ("Hungarians", [19.6, 47.0], "Hungarians,"),
          ("Czechs", [15.4, 49.8], "Czechs,"), ("Poles", [20.6, 50.0], "Poles,"),
          ("Ukrainians", [24.6, 49.0], "Ukrainians,"), ("Romanians", [24.2, 46.5], "Romanians,"),
          ("Croats", [16.0, 45.3], "Croats,"), ("Italians", [11.4, 46.1], "Italians.")]
beats = [
    {"id": "hook", "say": "{1918|nineteen eighteen}. An empire of fifty-one million people breaks apart in fifteen days.", "camera": ALL, "hideDate": True,
     "actions": [bd("bg-vienna", t=0, focus="50% 35%")] + whole + [
         lab("Austria-Hungary", [17.5, 47.6], "empire", 2.4, atTime=0),
         callout("51 MILLION PEOPLE", "more than the UK in 1911 · 1910 census", "fifty-one", 2.2, atTime=0),
         {"type": "dissolve", "atWord": "breaks"},
         {"type": "bigNumber", "value": 15, "suffix": " days", "label": "28 October → 11 November 1918", "y": 1000, "atWord": "fifteen", "hold": 0.9, "dur": 0.6}]},
    {"id": "before", "say": "This is Austria-Hungary in {1914|nineteen fourteen}, ruled from Vienna by the Habsburgs.", "camera": dict(ALL, yaw=-6, cut=True), "date": "1914",
     "actions": [chap("the Habsburg empire", "This"),
                 mark("Vienna", [16.37, 48.21], "Vienna", 2.6),
                 mark("Budapest", [19.04, 47.5], "Habsburgs.", 1.6)]},
    {"id": "peoples", "say": "Germans, Hungarians, Czechs, Poles, Ukrainians, Romanians, Croats, Italians. One emperor.", "camera": dict(ALL, yaw=6),
     "actions": [chap("one empire, many peoples", "Germans,"),
                 *[lab(n, at, w, 1.2) for n, at, w in PEOPLE],
                 callout("ONE EMPEROR", "a dozen peoples · two capitals", "One", 0.9), {"type": "shake", "amount": 8, "atWord": "One"}]},
    {"id": "war", "say": "In {1914|nineteen fourteen}, it goes to war. By {1918|nineteen eighteen}, it is losing.", "camera": {"center": [15.2, 46.6], "span": 11.0, "pitch": 52, "yaw": -4},
     "actions": [bd("bg-front", "In", focus="50% 40%"), chap("the war", "In"),
                 callout("1914 → 1918", "four years of war", "war.", 1.4), mark("Italian front", [13.6, 46.0], "losing.", 1.6), {"type": "shake", "amount": 10, "atWord": "losing."}]},
    {"id": "karl", "say": "{16 October|October sixteenth}: Emperor Karl offers a federation. Nobody accepts it.", "camera": {"center": [16.6, 47.8], "span": 9.5, "pitch": 50, "yaw": 4}, "date": "1918-10-16",
     "actions": [chap("Karl's last offer", "Emperor"),
                 callout("A FEDERATION?", "Karl's manifesto · 16 October 1918", "federation.", 1.6, stamp="REFUSED", stampWord="accepts")]},
    {"id": "cs", "say": "Day one, {28 October|October twenty-eighth}: Prague declares Czechoslovakia.", "camera": dict(PRAGUE, cut=True), "date": "1918-10-28",
     "actions": [bd("bg-prague", "Day", focus="50% 40%"), chap("day 1", "Day"),
                 dec("CS", CS, "Czechoslovakia.", q=False, count=True),
                 mark("Prague", [14.42, 50.08], "Prague", 2.0),
                 lab("Czechoslovakia", [17.4, 49.2], "Czechoslovakia.", 1.6)]},
    {"id": "yu", "say": "Day two: Zagreb breaks away, for a South Slav state.", "camera": ZAGREB, "date": "1918-10-29",
     "actions": [chap("day 2", "Day"),
                 mark("Zagreb", [15.98, 45.81], "Zagreb", 1.8),
                 dec("YU", YU, "breaks", q=False, count=True),
                 lab("South Slav state", [17.6, 44.4], "South", 1.6)]},
    {"id": "hu", "say": "Day four: Hungary ends its union with Vienna.", "camera": BUDA, "date": "1918-10-31",
     "actions": [chap("day 4", "Day"),
                 dec("HU", HU, "Hungary", q=False, count=True),
                 mark("Budapest", [19.04, 47.5], "Hungary", 1.8),
                 lab("Hungary · later borders", [19.8, 46.7], "union", 1.6)]},
    {"id": "lviv", "say": "Day five: in Lviv, Ukrainians declare a republic. Poles fight them for the city.", "camera": LVIV, "date": "1918-11-01",
     "actions": [chap("day 5", "Day"),
                 mark("Lviv", [24.03, 49.84], "Lviv,", 2.6),
                 {"type": "pulse", "ids": ["PL"], "atWord": "Ukrainians"},
                 callout("CONTESTED", "Lviv · November 1918", "fight", 1.2),
                 lab("West Ukrainian republic", [24.9, 49.0], "republic.", 1.6), lab("Poles", [22.4, 50.2], "Poles", 1.4)]},
    {"id": "armistice", "say": "Day seven: the empire signs an armistice.", "camera": dict(ALL, yaw=-6, cut=True), "date": "1918-11-03",
     "actions": [bd("bg-parliament", "Day", focus="50% 40%"), chap("day 7", "Day"),
                 callout("ARMISTICE", "Villa Giusti · 3 November 1918", "signs", 1.4)]},
    {"id": "karlout", "say": "Day fifteen: Karl steps back from power.", "camera": dict(ALL, yaw=4), "date": "1918-11-11",
     "actions": [chap("day 15", "Day"),
                 callout("DAY 15", "Karl withdraws · 11 November 1918", "Karl", 1.4)]},
    {"id": "republic", "say": "The next day, Vienna becomes the capital of a small German-Austrian republic.", "camera": VIENNA, "date": "1918-11-12",
     "actions": [chap("a republic in Vienna", "Vienna"),
                 dec("AT", AT, "Vienna", q=False, count=True),
                 mark("Vienna", [16.37, 48.21], "Vienna", 2.4),
                 lab("German-Austria", [14.4, 47.4], "small", 1.8)]},
    {"id": "romania", "say": "Next, the neighbours: Transylvania and Bukovina join Romania.", "camera": dict(EAST, cut=True), "date": "1918-12-01",
     "actions": [bd("bg-mountains", "Next,", focus="50% 45%"), chap("the neighbours", "Next,"),
                 dec("RO", RO, "Transylvania", q=False, count=True),
                 lab("→ Romania", [24.6, 46.4], "Romania.", 1.6),
                 mark("Bukovina", [25.6, 48.0], "Bukovina", 1.4)]},
    {"id": "italy", "say": "South Tyrol and Trieste go to Italy. Galicia ends up in Poland.", "camera": dict(SOUTHW, cut=True), "date": "1919",
     "actions": [dec("IT", IT, "South", q=False, count=True),
                 mark("South Tyrol", [11.35, 46.6], "South", 1.6), mark("Trieste", [13.77, 45.65], "Trieste", 1.4),
                 dec("PL", PL, "Galicia", q=False, count=True),
                 lab("Galicia → Poland", [22.3, 49.9], "Galicia", 1.6)]},
    {"id": "seven", "say": "By {1920|nineteen twenty}, the empire's land is split among seven states.", "camera": dict(ALL, yaw=-6, cut=True), "date": "1920",
     "actions": [chap("seven states", "split"),
                 {"type": "pulse", "ids": IDS, "atWord": "split"},
                 {"type": "bigNumber", "value": 7, "suffix": " states", "label": "on the empire's 1914 land · treaties of 1919–20", "y": 960, "atWord": "seven", "hold": 1.8, "dur": 0.5}]},
    {"id": "shares", "say": "Austria keeps an eighth of it. Hungary, a seventh.", "camera": dict(ALL, yaw=4),
     "actions": [{"type": "pulse", "ids": ["AT"], "atWord": "Austria"}, {"type": "pulse", "ids": ["HU"], "atWord": "Hungary,"},
                 lab("≈ 1/8 · our calc.", [14.2, 47.5], "eighth", 1.4), lab("≈ 1/7 · our calc.", [19.4, 46.9], "seventh.", 1.0)]},
    {"id": "vienna", "say": "Vienna goes from fifty-one million people to six and a half.", "camera": dict(ALL, yaw=-4),
     "actions": [mark("Vienna", [16.37, 48.21], "Vienna", 3.0)] + [{"type": "conceal", "ids": ["HU", "CS", "YU", "RO", "PL", "IT"], "atWord": "fifty-one"}] + [
                 callout("51 M → 6.5 M", "people ruled from Vienna · 1910 → 1923", "fifty-one", 1.9)]},
    {"id": "loop", "say": "It all fell apart in", "camera": ALL, "hideDate": True, "hideTimeline": True,
     "actions": [bd("bg-vienna", "It", focus="50% 35%")] + [dec(i, EMP, "It") for i in IDS] + [{"type": "reveal", "ids": ["HU", "CS", "YU", "RO", "PL", "IT"], "atWord": "It"},
         lab("Austria-Hungary", [17.5, 47.6], "It", 2.0), callout("51 MILLION PEOPLE", "more than the UK in 1911 · 1910 census", "It", 1.4)]},
]
voice = dict(pol["voice"]); voice["respell"] = {"Lviv": "Luh-VEEV", "Bukovina": "Boo-ko-VEE-nuh", "Trieste": "Tree-EST"}
ep = {"id": "austria-hungary-1918", "series": "REDRAWN", "seriesId": "redrawn", "episode": 12, "da": 2,
      "title": "The empire that vanished", "whisper": "Austria-Hungary, 1918", "data": "data/austria-hungary-1918.geojson",
      "world": {"center": [17.6, 47.2], "thickness": 0.9}, "voice": voice,
      "backdropMode": "band", "backdropBand": [0.2, 0.31],
      "palette": {"start": "#5C6170", "startStroke": "#8C93A8", "ids": COL},
      "timeline": {"from": "1910-01-01", "to": "1925-01-01", "step": 5},
      "counter": {"label": "SPLIT INTO", "total": 7}, "legend": False,
      "keywords": ["fifteen", "Habsburgs.", "emperor.", "Karl", "Czechoslovakia.", "Zagreb", "Hungary", "Lviv,", "armistice.", "republic.", "Romania.", "Italy.", "Poland.", "seven", "eighth", "seventh.", "half."],
      "thumb": {"kicker": "Austria-Hungary, 1918", "main": "The empire that vanished", "mainSize": 120, "mainSizeV": 120,
                "badge": "15 days", "badgeSub": "51 million people · 7 states", "fit": IDS, "mapBoxV": [60, 850, 1020, 1420]},
      "coverCamera": {"center": [17.6, 47.4], "span": 14.0, "pitch": 58, "yaw": -4},
      "creative": {"direction": "pressure",
                   "thesis": "A countdown: the empire whole on the board, then one piece leaves per day (day 1, 2, 4, 5, 7, 15) while the tally climbs, then the neighbours take the rest. Sequel to Versailles (EP 11) on the other side of the war.",
                   "opening": "hold", "composition": "the whole empire, cut-ins on Prague, Zagreb, Budapest, Lviv, Vienna, then Transylvania and the Adriatic",
                   "rhythm": "stake, the empire, the war, day-by-day breakaways, the neighbours, the shares, Vienna shrunk, loop", "sound": "automatic"},
      "beats": beats}
os.makedirs('public/episodes/austria-hungary-1918/art', exist_ok=True)
json.dump(ep, open('public/episodes/austria-hungary-1918/episode.json', 'w', encoding='utf8'), indent=1, ensure_ascii=False)
print('words', sum(len(b['say'].split()) for b in beats))
