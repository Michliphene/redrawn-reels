# Generates public/episodes/versailles-1919/episode.json (cue sheet for REDRAWN EP 11, "What Germany signed away").
# Hand edits go here, then: python scripts/cue-versailles.py
import json, os
os.chdir(os.path.join(os.path.dirname(__file__), '..'))
pol = json.load(open('public/episodes/poland-1945/episode.json', encoding='utf8'))
GER, EP, PL, FR, SC, DZ, US = '#D9A441', '#8E6BD8', '#E0565B', '#5B8DEF', '#F28482', '#4FB6A8', '#E07A3F'
ART = 'episodes/versailles-1919/art/'


def bd(name, w=None, t=None, focus='50% 40%', zoom=(1.02, 1.1), dim=0.32):
    a = {"type": "backdrop", "src": ART + name + '.jpg', "focus": focus, "zoom": list(zoom), "dim": dim}
    a.update({"atWord": w} if w else {"atTime": t})
    return a


def dec(i, c, w=None, t=None, q=True):
    a = {"type": "declare", "id": i, "noLabel": True, "color": c, "quiet": q}
    a.update({"atWord": w} if w else {"atTime": t})
    return a


def lab(text, at, w, hold, **k):
    a = {"type": "label", "text": text, "at": at, "atWord": w, "hold": hold, "plate": True}
    a.update(k)
    return a


def callout(text, sub, w, hold, y=1010, size=60, **k):
    a = {"type": "callout", "text": text, "sub": sub, "size": size, "y": y, "atWord": w, "hold": hold}
    a.update(k)
    return a


ALL = {"center": [13.6, 51.5], "span": 17.5, "pitch": 56}
ALSACE = {"center": [8.4, 49.4], "span": 6.0, "pitch": 52, "yaw": 8}
NORTH = {"center": [8.8, 53.3], "span": 10.5, "pitch": 54, "yaw": -8}
CORR = {"center": [18.0, 53.1], "span": 8.0, "pitch": 54, "yaw": -10}
ISLAND = {"center": [17.4, 53.7], "span": 11.0, "pitch": 52, "yaw": 14}
SIL = {"center": [18.7, 50.55], "span": 5.2, "pitch": 50, "yaw": 6}
DANZIG = {"center": [18.75, 54.05], "span": 5.2, "pitch": 50, "yaw": -10}
lost_at_0 = [dec("GER", GER, t=0), dec("EP", GER, t=0), dec("FR", FR, t=0), dec("PL", PL, t=0), dec("SC", SC, t=0), dec("DZ", DZ, t=0), dec("US", US, t=0)]
beats = [
    {"id": "hook", "say": "{1919|nineteen nineteen}. Germany signs away a tenth of its people.", "camera": ALL, "hideDate": True,
     "actions": [bd("bg-hall", t=0, focus="50% 30%")] + lost_at_0 + [
         lab("Germany", [10.3, 51.6], "Germany", 2.6, atTime=0),
         {"type": "pulse", "ids": ["FR", "PL", "SC", "DZ", "US"], "atWord": "signs"},
         callout("A TENTH OF ITS PEOPLE", "6.5–7 million · Versailles, 1919", "Germany", 3.2, atTime=0, stamp="SIGNED", stampWord="away")]},
    {"id": "before", "say": "This is Germany in {1914|nineteen fourteen}.", "camera": dict(ALL, yaw=-6, cut=True), "date": "1914",
     "actions": [dec(i, GER, "This") for i in ("EP", "FR", "PL", "SC", "DZ", "US")] + [
         {"type": "chapter", "text": "the German Empire", "atWord": "This"},
         lab("German Empire", [10.3, 51.6], "Germany", 2.0)]},
    {"id": "sign", "say": "{28 June|June twenty-eighth}. Five years to the day after Sarajevo.", "camera": dict(ALL, yaw=8), "date": "1919-06-28",
     "actions": [{"type": "chapter", "text": "the Treaty of Versailles", "atWord": "June"},
                 callout("5 YEARS TO THE DAY", "after Sarajevo · 28 June 1914", "Five", 2.4)]},
    {"id": "hall", "say": "In the Hall of Mirrors, where its empire was proclaimed in {1871|eighteen seventy-one}.", "camera": {"center": [8.0, 50.2], "span": 15, "pitch": 56, "yaw": -4},
     "actions": [{"type": "marker", "text": "Versailles", "at": [2.13, 48.8], "atWord": "Hall", "hold": 3.2}, callout("HALL OF MIRRORS", "Versailles · the empire was proclaimed here, 1871", "Hall", 3.4)]},
    {"id": "alsace", "say": "Alsace-Lorraine goes back to France.", "camera": ALSACE, "date": "1919",
     "actions": [{"type": "chapter", "text": "land lost in the west", "atWord": "Alsace-Lorraine"},
                 dec("FR", GER, "Alsace-Lorraine"), dec("FR", FR, "goes", q=False),
                 lab("→ France", [7.0, 48.9], "goes", 1.1)]},
    {"id": "north", "say": "North Schleswig votes to join Denmark. Eupen-Malmedy goes to Belgium.", "camera": NORTH, "date": "1920",
     "actions": [dec("SC", GER, "North"), dec("SC", SC, "votes", q=False),
                 lab("→ Denmark", [9.3, 55.4], "votes", 1.7),
                 {"type": "marker", "text": "Eupen-Malmedy → Belgium", "at": [6.1, 50.6], "atWord": "Eupen-Malmedy", "hold": 2.2}]},
    {"id": "poland", "say": "Poland is reborn, with a corridor to the sea.", "camera": CORR, "date": "1920",
     "actions": [bd("bg-harbour", "Poland", focus="50% 40%"), {"type": "chapter", "text": "the Polish corridor", "atWord": "Poland"},
                 dec("PL", GER, "Poland"), dec("PL", PL, "reborn,", q=False),
                 lab("→ Poland", [17.2, 52.4], "reborn,", 2.2),
                 {"type": "marker", "text": "the corridor", "at": [18.1, 53.9], "atWord": "corridor", "hold": 2.2}]},
    {"id": "island", "say": "That corridor cuts Germany in two. East Prussia is now an island.", "camera": ISLAND,
     "actions": [dec("EP", EP, "East", q=False),
                 {"type": "pulse", "ids": ["PL"], "atWord": "cuts"},
                 lab("East Prussia", [21.1, 54.0], "East", 2.6)]},
    {"id": "danzig", "say": "And Danzig, a largely German port, becomes a Free City.", "camera": DANZIG, "date": "1920",
     "actions": [{"type": "chapter", "text": "the Free City of Danzig", "atWord": "Danzig,"},
                 dec("DZ", GER, "And"), dec("EP", GER, "And"), dec("DZ", DZ, "Free", q=False),
                 lab("Danzig", [18.65, 54.35], "Danzig,", 2.3),
                 lab("Free City of Danzig", [18.65, 54.2], "Free", 1.5)]},
    {"id": "silesia", "say": "{1921|nineteen twenty-one}. Upper Silesia votes almost sixty percent German. But Poland gets the east, and most of its coal mines.", "camera": SIL, "date": "1921-03-20",
     "actions": [bd("bg-mine", "Upper", focus="50% 40%"), {"type": "chapter", "text": "the Upper Silesia vote", "atWord": "Upper"},
                 callout("≈ 60% VOTE GERMAN", "plebiscite · 20 March 1921", "votes", 2.6),
                 dec("US", GER, "Upper"), dec("US", US, "east,", q=False),
                 lab("→ Poland, 1922", [18.95, 50.45], "east,", 2.6),
                 {"type": "marker", "text": "coal mines", "at": [18.6, 50.1], "atWord": "coal", "hold": 1.8},
                 lab("Upper Silesia", [18.3, 50.55], "Upper", 2.0)]},
    {"id": "total", "say": "In all: thirteen percent of its European land. At least six and a half million people.",
     "camera": dict(ALL, yaw=-8, cut=True), "hideDate": True,
     "actions": [bd("bg-hall", "In", focus="50% 30%"), {"type": "pulse", "ids": ["FR", "PL", "SC", "DZ", "US"], "atWord": "thirteen"}, {"type": "conceal", "ids": ["FR", "PL", "SC", "DZ", "US"], "atWord": "thirteen"},
                 {"type": "bigNumber", "value": 13, "suffix": "%", "label": "of its European land · 27,000+ sq mi ≈ Ireland", "y": 960, "atWord": "thirteen", "hold": 2.0, "dur": 0.7},
                 callout("6.5–7 MILLION", "people, about a tenth of its population", "least", 2.0)]},
    {"id": "army", "say": "The army shrinks to one hundred thousand men. The colonies go too.", "camera": dict(ALL, yaw=6, span=14.0, center=[12.6, 51.6]), "hideDate": True,
     "actions": [callout("100,000 MEN", "the army cap · Article 160", "army", 1.9), callout("COLONIES LOST", "all overseas territories · Article 119", "colonies", 1.6)]},
    {"id": "guilt", "say": "Article two thirty-one: Germany must accept responsibility for the war.", "camera": dict(ALL, yaw=-4, span=15.5), "date": "1919",
     "actions": [bd("bg-ledger", "Article", focus="50% 45%"), {"type": "reveal", "ids": ["FR", "PL", "SC", "DZ", "US"], "atWord": "Article"}, {"type": "chapter", "text": "Article 231", "atWord": "Article"},
                 callout("ARTICLE 231", "the “war guilt” clause", "Article", 3.4)]},
    {"id": "bill", "say": "{1921|nineteen twenty-one}: the bill. One hundred and thirty-two billion gold marks.", "camera": dict(ALL, yaw=4), "date": "1921",
     "actions": [{"type": "chapter", "text": "the reparations bill", "atWord": "bill."},
                 {"type": "bigNumber", "value": 132, "suffix": " bn", "label": "gold marks · London Schedule, May 1921", "y": 1000, "atWord": "hundred", "hold": 3.0, "dur": 0.9}]},
    {"id": "diktat", "say": "Germany calls the treaty a diktat: a peace dictated to it.", "camera": dict(ALL, yaw=-16),
     "actions": [callout("“DIKTAT”", "how Germany saw the treaty", "diktat:", 2.8, stamp="IMPOSED", stampWord="dictated")]},
    {"id": "demand", "say": "{1939|nineteen thirty-nine}. Germany demands Danzig, and a road and railway across the corridor.", "camera": dict(CORR, cut=True), "date": "1939",
     "actions": [{"type": "chapter", "text": "1939: the demands", "atWord": "1939."},
                 bd("bg-border", "1939.", focus="50% 40%", dim=0.3),
                 {"type": "path", "coords": [[16.6, 54.45], [17.75, 54.55], [18.65, 54.35], [19.05, 54.03], [20.5, 54.7]], "atWord": "road", "dur": 1.6, "hold": 2.0, "color": "#F4F1EA", "width": 5, "height": 1.7},
                 lab("Danzig", [18.65, 54.85], "Danzig,", 2.4)]},
    {"id": "invade", "say": "On {1 September|September first}, Germany invades Poland. The next war has begun.", "camera": dict(ALL, yaw=10), "date": "1939-09-01",
     "actions": [{"type": "chapter", "text": "1 September 1939", "atWord": "On"},
                 {"type": "units", "kind": "tanks", "at": [14.8, 52.3], "count": 5, "spread": 60, "size": 40, "approach": [330, 10], "atWord": "invades", "hold": 2.4, "caption": "invasion, symbolic"},
                 {"type": "shake", "amount": 14, "atWord": "invades"},
                 lab("Poland", [20.6, 51.4], "Poland.", 2.0)]},
    {"id": "loop", "say": "Twenty years earlier,", "camera": ALL, "hideDate": True, "hideTimeline": True,
     "actions": [bd("bg-hall", "Twenty", focus="50% 30%")] + [dec("EP", GER, "Twenty"), dec("FR", FR, "Twenty"), dec("PL", PL, "Twenty"), dec("SC", SC, "Twenty"), dec("DZ", DZ, "Twenty"), dec("US", US, "Twenty")] + [
         lab("Germany", [10.3, 51.6], "Twenty", 3.0),
         callout("A TENTH OF ITS PEOPLE", "6.5–7 million · Versailles, 1919", "Twenty", 3.0)]},
]
voice = dict(pol["voice"]); voice["respell"] = {"Eupen-Malmedy": "OY-pen MAL-meh-dee", "Schleswig": "SHLAYS-vig", "diktat:": "dik-TAHT:"}
ep = {"id": "versailles-1919", "series": "REDRAWN", "seriesId": "redrawn", "episode": 11, "da": 2,
      "title": "What Germany signed away", "whisper": "Versailles, 1919", "data": "data/versailles1919.geojson",
      "world": {"center": [13.6, 51.5], "thickness": 0.9}, "voice": voice,
      "backdropMode": "band", "backdropBand": [0.2, 0.31],
      "palette": {"start": "#5C6170", "startStroke": "#8C93A8", "ids": {"GER": GER, "EP": GER, "FR": FR, "PL": PL, "SC": SC, "DZ": DZ, "US": US}},
      "timeline": {"from": "1910-01-01", "to": "1945-01-01", "step": 5}, "counter": False, "legend": False,
      "keywords": ["tenth", "Sarajevo.", "Alsace-Lorraine", "Poland", "island.", "Danzig", "coal", "thirteen", "million", "bill.", "billion", "diktat:", "Poland.", "begun."],
      "thumb": {"kicker": "Versailles, 1919", "main": "What Germany signed away", "mainSize": 120, "mainSizeV": 120, "badge": "1 in 10", "badgeSub": "of its people, signed away", "fit": ["GER", "EP", "FR", "PL", "SC", "DZ", "US"], "mapBoxV": [60, 850, 1020, 1420]},
      "coverCamera": {"center": [13.2, 52.0], "span": 14.5, "pitch": 58, "yaw": -4},
      "creative": {"direction": "pressure",
                   "thesis": "Poland-1945 grammar read backwards: the prequel. A stake in the first words (a tenth of its people), a board that splits, the human/money layer, and a loop that points at 1939. New staging: themed backdrops per chapter in the top band (band mode, as EP 10: the board stays opaque), tight cut-ins on Alsace, the corridor, Danzig and Upper Silesia.",
                   "opening": "hold", "composition": "whole Reich on the board, cuts into Alsace, the corridor and Danzig",
                   "rhythm": "stake, setup, a run of losses, the bill, the payoff in 1939", "sound": "automatic"},
      "beats": beats}
json.dump(ep, open('public/episodes/versailles-1919/episode.json', 'w', encoding='utf8'), indent=1, ensure_ascii=False)
print('words', sum(len(b['say'].split()) for b in beats))
