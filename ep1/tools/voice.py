"""Record the voice of one ep1 reel: python ep1/tools/voice.py <redrawn|ungraded|sillage>  (cached by script hash)"""
import json, os, sys
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(R, "pipeline"))
import tts
d = os.path.join(R, "ep1", "public", sys.argv[1])
tts.elevenlabs(json.load(open(os.path.join(d, "episode.json"), encoding="utf8")), d)
