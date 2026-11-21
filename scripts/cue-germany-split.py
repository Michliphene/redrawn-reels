# Generates public/episodes/germany-split/episode.json (cue sheet for REDRAWN EP 9).
# Kept as a script because the Wall ring comes from scripts/data/west_berlin_ring.json (written by prep-germany.mjs).
# Hand edits go here, then: python scripts/cue-germany-split.py
import json, os
os.chdir(os.path.join(os.path.dirname(__file__), '..'))
pol = json.load(open('public/episodes/poland-1945/episode.json', encoding='utf8'))
ring = json.load(open('scripts/data/west_berlin_ring.json'))
WEST, EAST, ONE = '#5B8DEF', '#E0565B', '#F2C14E'
BLANK = '#5C6170'  # Germany before the zones (1945 header)
SOVDARK = '#7A2E34'  # the Soviet zone dimmed around the Berlin close-ups, so the island reads
EBC = '#A63A42'  # East Berlin: a darker red, so the city reads against the Soviet zone
US, UK, FR, SOV = '#5B8DEF', '#4FB6A8', '#A88BEB', '#E0565B'
BD = 'episodes/germany-split/art/bg-wall.png'
DE = {"center": [10.6, 51.3], "span": 11.5, "pitch": 56}
HOOK = {"center": [11.4, 51.0], "span": 14, "pitch": 56}
BER = {"center": [13.5, 52.74], "span": 0.95, "pitch": 50}


def dec(i, c, w=None, t=None, q=True):
    a = {"type": "declare", "id": i, "noLabel": True, "color": c, "quiet": q}
    a.update({"atWord": w} if w else {"atTime": t})
    return a


def lab(text, at, w, hold):
    return {"type": "label", "text": text, "at": at, "atWord": w, "hold": hold, "plate": True}


split0 = [dec(i, WEST, t=0) for i in ("US", "UK", "FR", "WB")] + [dec("SOV", EAST, t=0), dec("EB", EBC, t=0)]
beats = [
    {"id": "hook", "say": "West Germany pays billions to buy people out of East Germany.", "camera": HOOK, "hideDate": True,
     "actions": [{"type": "backdrop", "src": BD, "atTime": 0, "focus": "50% 35%", "zoom": [1.02, 1.1], "dim": 0.3}] + split0 + [
         {"type": "label", "text": "West Germany", "at": [8.3, 50.4], "atTime": 0, "hold": 2.6, "plate": True},
         {"type": "label", "text": "East Germany", "at": [13.1, 51.6], "atTime": 0, "hold": 2.6, "plate": True},
         {"type": "pulse", "ids": ["EB", "WB"], "atWord": "buy"},
         {"type": "callout", "text": "33,755 PEOPLE", "sub": "bought free · 1963–1989", "size": 64, "y": 1010, "atTime": 0, "hold": 3.0,
          "stamp": "PAID", "stampWord": "people"}]},
    {"id": "zones", "say": "It starts in {1945|nineteen forty-five}. Germany is beaten, and cut into four zones.",
     "camera": {"center": [10.4, 51.2], "span": 11, "pitch": 52, "yaw": -10, "cut": True}, "date": "1945-06-05",
     "actions": [{"type": "chapter", "text": "four occupation zones", "atWord": "It"},
                 *[dec(i, BLANK, "It") for i in ("US", "UK", "FR", "SOV", "WB", "EB")],
                 dec("SOV", SOV, "four", q=False), dec("EB", SOV, "four"), dec("US", US, "four", q=False),
                 dec("UK", UK, "four", q=False), dec("FR", FR, "four", q=False), dec("WB", SOV, "four"),
                 {"type": "shake", "amount": 8, "atWord": "beaten,"}]},
    {"id": "powers", "say": "The Soviets take the east. The Americans, British and French, the west.",
     "camera": {"center": [10.4, 51.2], "span": 11.5, "pitch": 54, "yaw": 8},
     "actions": [{"type": "pulse", "ids": ["SOV", "EB", "WB"], "atWord": "Soviets"},
                 lab("Soviet", [12.6, 51.6], "Soviets", 3.6), lab("US", [10.9, 49.4], "Americans,", 2.4),
                 lab("UK", [8.9, 52.7], "British", 2.0), lab("France", [7.4, 48.6], "French,", 1.6)]},
    {"id": "berlin", "say": "But Berlin sits deep inside the Soviet zone. So the city is cut four ways too.",
     "camera": {"center": [13.2, 52.4], "span": 4.5, "pitch": 50, "yaw": -8},
     "actions": [{"type": "marker", "text": "Berlin", "at": [13.4, 52.52], "atWord": "Berlin", "hold": 2.2},
                 {"type": "backdrop", "src": BD, "atWord": "city", "focus": "30% 30%", "zoom": [1.25, 1.35], "dim": 0.32},
                 dec("WB", WEST, "four"), {"type": "pulse", "ids": ["WB"], "atWord": "four"},
                 lab("3 western sectors", [13.2, 52.47], "four", 1.6)]},
    {"id": "blockade", "say": "In {1948|nineteen forty-eight}, Stalin blockades West Berlin. For almost a year, the Allies fly everything in.",
     "camera": {"center": [11.6, 52.3], "span": 6.5, "pitch": 50, "yaw": 10}, "date": "1948-06-24",
     "actions": [{"type": "chapter", "text": "Berlin Blockade, 1948–49", "atWord": "In"},
                 {"type": "pulse", "ids": ["WB"], "atWord": "blockades"}, lab("blockaded", [13.3, 52.75], "blockades", 2.2),
                 {"type": "path", "coords": [[8.68, 50.11], [13.4, 52.47]], "atWord": "fly", "dur": 0.7, "hold": 1.3, "color": "#FFC94D", "width": 4, "height": 1.6},
                 {"type": "path", "coords": [[9.73, 52.37], [13.38, 52.5]], "atWord": "everything", "dur": 0.6, "hold": 0.9, "color": "#FFC94D", "width": 4, "height": 1.6},
                 lab("airlift", [10.6, 51.6], "fly", 1.3)]},
    {"id": "states", "say": "In {1949|nineteen forty-nine}, the zones become two countries: West Germany and East Germany.",
     "camera": {"center": [10.6, 51.3], "span": 11.5, "pitch": 56, "yaw": -6}, "date": "1949-10-07",
     "actions": [{"type": "chapter", "text": "two German states", "atWord": "In"},
                 dec("US", WEST, "West", q=False), dec("UK", WEST, "West"), dec("FR", WEST, "West"),
                 dec("SOV", EAST, "East", q=False), dec("EB", EBC, "East"),
                 lab("West Germany", [8.6, 51.0], "West", 2.4), lab("East Germany", [12.6, 51.4], "East", 1.6)]},
    {"id": "island", "say": "West Berlin is now an island, about {100|a hundred} miles inside the East.",
     "camera": {"center": [12.4, 52.4], "span": 5.5, "pitch": 54, "yaw": 14},
     "actions": [{"type": "pulse", "ids": ["WB"], "atWord": "island,"},
                 {"type": "path", "coords": [[10.9, 52.42], [13.12, 52.47]], "atWord": "miles", "dur": 0.8, "hold": 1.8, "color": "#FFFFFF", "width": 4, "height": 1.6},
                 lab("~100 mi", [11.9, 52.62], "miles", 1.8)]},
    {"id": "leave", "say": "By {1961|nineteen sixty-one}, about {2.7 million|two point seven million} people have left the East. Many through Berlin.",
     "camera": {"center": [11.2, 51.8], "span": 8, "pitch": 52, "yaw": -8}, "date": "1961",
     "actions": [{"type": "chapter", "text": "the exodus, 1949–61", "atWord": "By"},
                 {"type": "units", "kind": "crowd", "at": [10.2, 51.9], "count": 14, "spread": 90, "size": 40, "approach": [330, 0],
                  "atWord": "people", "hold": 3.2, "caption": "leaving the East"},
                 {"type": "bigNumber", "value": 2.7, "decimals": 1, "suffix": " million", "label": "left the East, 1949–61", "y": 1000, "atWord": "people", "hold": 0.9, "dur": 0.6},
                 {"type": "callout", "text": "THE BUYOUTS", "sub": "coming: 1963 →", "size": 56, "y": 1010, "atWord": "through", "hold": 0.9},
                 {"type": "pulse", "ids": ["WB"], "atWord": "Berlin."}]},
    {"id": "wall", "say": "So on {13 August 1961|August thirteenth, nineteen sixty-one}, the East walls West Berlin in.",
     "camera": dict(BER, cut=True, yaw=-10), "date": "1961-08-13",
     "actions": [{"type": "chapter", "text": "the Berlin Wall", "atWord": "So"},
                 {"type": "backdrop", "src": BD, "atWord": "So", "focus": "20% 25%", "zoom": [1.35, 1.5], "dim": 0.25},
                 {"type": "path", "coords": ring, "atWord": "walls", "dur": 1.6, "hold": 12, "color": "#F4F1EA", "width": 4.5, "height": 1.55},
                 {"type": "shake", "amount": 12, "atWord": "walls"},
                 dec("SOV", SOVDARK, "So"),
                 lab("West Berlin", [13.22, 52.47], "13", 2.4), lab("East Berlin", [13.56, 52.53], "13", 2.4)]},
    {"id": "dead", "say": "At least {140|a hundred and forty} people die at the Wall.", "camera": dict(BER, yaw=8, span=0.85),
     "actions": [{"type": "callout", "text": "AT LEAST 140", "sub": "died at the Wall · 1961–1989", "size": 64, "y": 1010, "atWord": "least", "hold": 2.2}]},
    {"id": "prison", "say": "Many who try to flee and fail end up in prison.", "camera": dict(BER, yaw=-4, span=1.05, pitch=54),
     "actions": [{"type": "pulse", "ids": ["EB"], "atWord": "prison."}, lab("East Berlin", [13.62, 52.6], "flee", 1.4)]},
    {"id": "buy", "say": "From {1963|nineteen sixty-three}, West Germany buys them out. {40,000|Forty thousand} marks a head, at first.",
     "camera": {"center": [11.4, 51.6], "span": 9, "pitch": 54, "yaw": 10, "cut": True}, "date": "1963",
     "actions": [{"type": "chapter", "text": "prisoner buyouts", "atWord": "From"},
                 {"type": "backdrop", "src": BD, "atWord": "From", "focus": "60% 70%", "zoom": [1.15, 1.25], "dim": 0.3},
                 {"type": "pulse", "ids": ["US", "UK", "FR"], "atWord": "buys"}, dec("SOV", EAST, "From"),
                 {"type": "units", "kind": "crowd", "at": [10.0, 51.4], "count": 10, "spread": 70, "size": 38, "approach": [300, -20], "atWord": "buys", "hold": 2.2, "caption": "bought free"},
                 {"type": "bigNumber", "value": 40000, "prefix": "DM ", "label": "per prisoner, at first", "y": 1000, "atWord": "40,000", "hold": 2.6}]},
    {"id": "total", "say": "By the end: {33,755|thirty-three thousand, seven hundred and fifty-five} prisoners. Almost {3.5|three and a half} billion marks.",
     "camera": {"center": [11.4, 51.6], "span": 10, "pitch": 56, "yaw": -6}, "date": "1989",
     "actions": [{"type": "bigNumber", "value": 33755, "from": 0, "label": "political prisoners bought free", "y": 1000, "atWord": "33,755", "hold": 2.8},
                 {"type": "callout", "text": "ALMOST DM 3.5 BILLION", "sub": "cash and goods · 1963–1989", "size": 60, "y": 1010, "atWord": "Almost", "hold": 1.7,
                  "stamp": "PAID", "stampWord": "marks."}]},
    {"id": "open", "say": "On {9 November 1989|November ninth, nineteen eighty-nine}, the Wall opens.", "camera": dict(BER, yaw=12, span=1.05, cut=True),
     "date": "1989-11-09",
     "actions": [{"type": "chapter", "text": "the Wall falls", "atWord": "On"},
                 {"type": "backdrop", "src": BD, "atWord": "On", "focus": "50% 20%", "zoom": [1.0, 1.08], "dim": 0.15},
                 {"type": "path", "coords": ring, "from": 1, "atWord": "On", "dur": 0.1, "hold": 2.2, "color": "#F4F1EA", "width": 4.5, "height": 1.55},
                 {"type": "shake", "amount": 14, "atWord": "opens."}, dec("SOV", SOVDARK, "On"),
                 dec("WB", ONE, "opens."), dec("EB", ONE, "opens."), {"type": "pulse", "ids": ["WB", "EB"], "atWord": "opens."}]},
    {"id": "one", "say": "On {3 October 1990|October third, nineteen ninety}, Germany is one country again.", "camera": DE, "date": "1990-10-03",
     "actions": [{"type": "chapter", "text": "reunification", "atWord": "On"},
                 dec("US", ONE, "one", q=False), dec("UK", ONE, "one"), dec("FR", ONE, "one"), dec("SOV", ONE, "one"),
                 lab("Germany", [10.4, 51.2], "one", 2.0)]},
    {"id": "loop", "say": "But for twenty-six years, quietly,", "camera": HOOK, "hideDate": True,
     "actions": [dec(i, WEST, "twenty-six") for i in ("US", "UK", "FR", "WB")] + [dec("SOV", EAST, "twenty-six"), dec("EB", EBC, "twenty-six")] + [
         {"type": "label", "text": "West Germany", "at": [8.3, 50.4], "atWord": "quietly,", "hold": 3, "plate": True},
         {"type": "label", "text": "East Germany", "at": [13.1, 51.6], "atWord": "quietly,", "hold": 3, "plate": True},
         {"type": "callout", "text": "33,755 PEOPLE", "sub": "bought free · 1963–1989", "size": 64, "y": 1010, "atWord": "twenty-six", "hold": 3}]},
]
voice = dict(pol["voice"]); voice["respell"] = {}
ep = {"id": "germany-split", "series": "REDRAWN", "seriesId": "redrawn", "episode": 9, "da": 2,
      "title": "West Germany bought people", "whisper": "Germany, 1945–1990", "data": "data/germany1945.geojson",
      "world": {"center": [10.6, 51.3], "thickness": 0.8}, "voice": voice,
      "palette": {"start": "#5C6170", "startStroke": "#8C93A8", "ids": {"US": US, "UK": UK, "FR": FR, "SOV": SOV, "WB": WEST, "EB": EBC}},
      "timeline": {"from": "1940-01-01", "to": "1995-01-01", "step": 10}, "counter": False, "legend": False,
      "keywords": ["buy", "billions", "Soviets", "Berlin", "island,", "Wall.", "prison.", "buys", "opens.", "one", "quietly,"],
      "creative": {"direction": "pressure",
                   "thesis": "Same grammar as Poland 1945 (big human stake, the board moves, the human layer, a loop), new device: a push into Berlin as the mid-reel re-hook, and a themed backdrop behind the board.",
                   "opening": "hold", "composition": "country board, cut into the Berlin island twice",
                   "rhythm": "setup in zones, accelerate through 1948-61, hold the money beats, release at 1989", "sound": "automatic"},
      "beats": beats}
json.dump(ep, open('public/episodes/germany-split/episode.json', 'w', encoding='utf8'), indent=1, ensure_ascii=False)
print('words', sum(len(b['say'].split()) for b in beats))
