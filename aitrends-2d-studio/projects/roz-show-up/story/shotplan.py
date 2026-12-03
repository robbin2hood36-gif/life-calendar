"""story/shotplan.py — shot list anchored to NARRATION WORDS (line, word index), not seconds.
Run:  python projects/roz-show-up/story/shotplan.py   -> rewrites story/shots.json from timeline/words.json
So the plan survives any voiceover re-take (Edge TTS or VoiceStudio). Lines are 1-based as in input/script_lines.json.
"""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); P = os.path.dirname(HERE)
LEAD = 0.15
C = lambda: {"type": "cut"}
def S(id, at, set_, scene, **k): return dict(id=id, at=at, set=set_, scene=scene, **k)
sx = lambda *c: [dict(at=a, name=n, gain=g) for a, n, g in c]
PLAN = [
 # ---------- ACT 1: Day 1 high ----------
 S("s001", (1, 0), "room", "Insert pre-dawn: phone on nightstand, screen '5:00 AM' glowing in the blue dark room, slow push-in", bars="wide", amb={"name": "roomtone", "gain": -26}),
 S("s002", (1, 4), "room", "Phone buzzes and hops; HERO's hand slaps out from under the blanket to stop it", sfx=sx((0.05, "phonebuzz", -10), (0.6, "hit", -14))),
 S("s003", (2, 0), "room", "Medium: HERO sits up in bed, hair messy, blinks, lamp clicks on (warm pool), slow push", sfx=sx((0.5, "tick", -14))),
 S("s004", (2, 2), "room", "Big face close-up: HERO determined, brows down, a tiny spark in the eyes, rim from the lamp", bars="scope"),
 S("s005", (3, 0), "room", "HERO slaps a sticky note on the wall: 'AAJ SE GYM' (pops in, wobbles)", sfx=sx((0.15, "pop", -10))),
 S("s006", (3, 3), "room", "Second sticky slapped beside it: 'AAJ SE PADHAI'", sfx=sx((0.1, "pop", -10))),
 S("s007", (3, 6), "room", "Wide: the sticky-note wall fills, HERO hands on hips, proud; text 'AAJ SE SAB BADLEGA' handwritten", sfx=sx((0.2, "shimmer", -14))),
 S("s008", (4, 0), "terrace", "Establishing wide: Indian rooftop at sunrise, water tank, clothesline; HERO doing push-ups; badge 'DAY 1'", **{"in": {"type": "whip", "dur": 0.3}}, sfx=sx((0, "whoosh", -10)), amb={"name": "wind", "gain": -28}),
 S("s009", (4, 2), "terrace", "Medium: HERO sweaty, big grin, thumbs-up to camera, sun glow behind", sfx=sx((0.2, "ding", -14))),
 S("s010", (5, 0), "terrace", "Close: sweat drops fly as he shakes his head, panting (josh)"),
 S("s011", (5, 2), "room", "Insert top-down: new diary opens on the desk, pen writes 'DAY 1' and a big red tick", sfx=sx((0.4, "swish", -14))),
 S("s012", ("after", 5, 0.3), "notebook", "TITLE CARD: handwritten 'ROZ SHOW UP KARO' draws on paper grain, warm glow, tiny sneakers doodle", **{"in": {"type": "fade", "dur": 0.5}}, captions=False, bars="scope", sfx=sx((0.1, "shimmer", -10))),
 # ---------- ACT 2: Day 2 and the Doubt ----------
 S("s013", (6, 0), "room", "Wall calendar insert, grey morning light: '2' circled; badge 'DAY 2'", **{"in": {"type": "dip", "dur": 0.5}}, amb={"name": "rain", "gain": -22}),
 S("s014", (7, 0), "room", "Window close: rain streaks, grey-blue city roofs, drops sliding", amb={"name": "rain", "gain": -18}, sfx=sx((0.3, "thunder", -20))),
 S("s015", (7, 3), "room", "Medium: HERO a blanket burrito, only the face out, sleepy cosy smile", amb={"name": "rain", "gain": -22}),
 S("s016", (8, 0), "room", "Slow pan to the dark corner: scribble shadow, two yellow eyes open and blink", sfx=sx((0.0, "riser", -18)), amb={"name": "rain", "gain": -24}),
 S("s017", (9, 0), "room", "Big face: HERO's eyes open, worried, listening", bars="scope"),
 S("s018", (9, 2), "room", "DOUBT close: the scribble mass leans in, eyes glowing, wisps curling toward him"),
 S("s019", (10, 0), "room", "DOUBT whispers at his ear; jittery scribble text 'TUMSE NAHI HOGA' writes itself, room darkens", captions=False, bars="scope", sfx=sx((0.0, "stinger", -12))),
 S("s020", (11, 0), "room", "DOUBT gently pulls the blanket over HERO's head, almost caring"),
 S("s021", (11, 3), "room", "Insert: a scribble hand crosses out 'AAJ SE GYM' and writes 'KAL SE PAKKA'", sfx=sx((0.1, "swish", -12))),
 S("s022", (12, 0), "room", "Wide: HERO rolls over and sleeps; DOUBT pats him, a little bigger now"),
 S("s023", (13, 0), "room", "Calendar insert: an empty box labelled 'KAL'", sfx=sx((0.0, "tick", -12))),
 S("s024", (13, 1), "room", "Calendar pages flip, empty boxes ('PARSON')", sfx=sx((0.0, "whoosh", -14))),
 S("s025", (13, 2), "room", "Sneakers by the door gather dust and a cobweb ('AGLE HAFTE')", sfx=sx((0.0, "tick", -12))),
 S("s026", (14, 0), "room", "Night wide (purple, fairy lights): HERO on bed with phone glow, DOUBT behind him on the wall", amb={"name": "roomtone", "gain": -24}),
 S("s027", (14, 6), "room", "DOUBT swells to fill the whole wall, eyes huge; camera pulls back, slight shake", sfx=sx((0.2, "impact", -10))),
 S("s028", (15, 0), "phone", "OTS: phone screen, a generic feed scrolling under HERO's thumb, blue glow on his face", sfx=sx((0.2, "swish", -16))),
 S("s029", (16, 0), "phone", "Feed card: abs guy flexing, like counter ticking up", sfx=sx((0.05, "pop", -12))),
 S("s030", (16, 3), "phone", "Feed card: rank card 'AIR 47' with confetti", sfx=sx((0.05, "pop", -12))),
 S("s031", (16, 6), "phone", "Feed card: graduate in a cap holding a 'DREAM ✓' card", sfx=sx((0.05, "pop", -12))),
 S("s032", (17, 0), "room", "Big face: HERO sad in the phone glow, the screen reflected in his eyes", bars="scope"),
 S("s033", (17, 4), "room", "Low point wide: tiny HERO hugs his knees on the floor, giant DOUBT curled around the room, rain", bars="scope", amb={"name": "rain", "gain": -20}),
 # ---------- ACT 3: the secret ----------
 S("s034", (18, 0), "notebook", "Dip to a notebook page; pencil writes 'EK BAAT...' ", **{"in": {"type": "dip", "dur": 0.6}}, captions=False, sfx=sx((0.3, "swish", -14))),
 S("s035", (19, 0), "notebook", "Doodle: a little house; a sparkly guest 'MOTIVATION' with a suitcase knocks", sfx=sx((0.4, "ding", -14))),
 S("s036", (19, 4), "notebook", "The guest waves, walks in, walks straight out again; the door swings", sfx=sx((0.3, "whoosh", -12))),
 S("s037", (20, 0), "notebook", "Inside the house: calm doodle guy 'AADAT' sits with chai"),
 S("s038", (20, 2), "notebook", "The house windows light up warm; text 'AADAT = GHAR'", sfx=sx((0.1, "shimmer", -12))),
 S("s039", (21, 0), "notebook", "A trophy/podium doodle gets crossed out with red pen ('BEST' ✗)", sfx=sx((0.4, "swish", -12))),
 S("s040", (21, 5), "notebook", "A doorway with a welcome mat; little footprints walk in"),
 S("s041", (22, 0), "notebook", "Big red stamp 'ROZ.' slams onto the page", captions=False, bars="scope", sfx=sx((0.0, "impact", -6))),
 S("s042", (23, 0), "room", "Insert: dusty sneakers by the door; HERO's hands pick them up, a puff of dust", **{"in": {"type": "fade", "dur": 0.3}}, amb={"name": "roomtone", "gain": -26}),
 S("s043", (23, 3), "room", "Close: tying the laces, double knot", sfx=sx((0.4, "ding", -14))),
 S("s044", (24, 0), "room", "Insert: the book opens on the desk under the lamp"),
 S("s045", (24, 3), "room", "One page turns; sticky '1 PAGE' pops on the corner", sfx=sx((0.1, "swish", -14), (0.5, "pop", -12))),
 S("s046", (25, 0), "room", "Phone timer '10:00' starts, big digits", sfx=sx((0.1, "blip", -10))),
 S("s047", (25, 2), "room", "Medium: HERO reading under the timer; DOUBT peeks from the shelf, annoyed", sfx=sx((0.0, "clock", -18))),
 # ---------- ACT 4: showing up ----------
 S("s048", (26, 0), "terrace", "Cold foggy blue morning on the terrace: HERO shivers, struggles through ONE push-up; badge 'DAY 3'", **{"in": {"type": "dip", "dur": 0.4}}, amb={"name": "wind", "gain": -22}),
 S("s049", (27, 0), "terrace", "DOUBT sits on the water tank whispering; scribble letters drift toward HERO"),
 S("s050", (28, 0), "terrace", "Split screen: DOUBT arrives on the left, HERO arrives on the right; both every morning", sfx=sx((0.3, "footstep", -14))),
 S("s051", (29, 0), "room", "Calendar fills with red ticks; badge 'DAY 7'", sfx=sx((0.0, "pop", -10))),
 S("s052", (29, 2), "room", "Ticks keep filling; 'DAY 21'", **{"in": {"type": "whip", "dur": 0.25}}, sfx=sx((0.0, "pop", -10))),
 S("s053", (29, 4), "room", "Page full of ticks; 'DAY 50'", **{"in": {"type": "whip", "dur": 0.25}}, sfx=sx((0.0, "pop", -10))),
 S("s054", (30, 0), "terrace", "Golden terrace: HERO doing push-ups, counter 1 → 20", sfx=sx((0.1, "counter", -14))),
 S("s055", (30, 5), "room", "Desk: a stack of finished chapters grows with coloured tabs", sfx=sx((0.3, "ding", -14))),
 S("s056", (31, 0), "room", "Montage: HERO walks in the door with shoes on, three quick mornings", sfx=sx((0.1, "footstep", -14))),
 S("s057", (31, 6), "room", "DOUBT shrinks to cat-size, eyes confused", sfx=sx((0.2, "pop", -10))),
 S("s058", (32, 0), "room", "Night, rain: HERO slumped at the desk, big face tired and sad", bars="scope", amb={"name": "rain", "gain": -22}),
 S("s059", (32, 5), "room", "Face down on the desk next to a broken pencil", amb={"name": "rain", "gain": -22}),
 S("s060", (33, 0), "room", "He still sets the timer '5:00' and reads, half asleep", sfx=sx((0.2, "blip", -12))),
 S("s061", (34, 0), "notebook", "Notebook: 'NIYAM #1' underlined"),
 S("s062", (34, 5), "notebook", "Big handwritten 'ZERO MAT HONE DO', the 0 struck out; calendar with no empty box", captions=False, bars="scope", sfx=sx((0.1, "impact", -8))),
 # ---------- ACT 5: Day 100 ----------
 S("s063", (35, 0), "room", "Calendar pages fly in slow motion", **{"in": {"type": "dip", "dur": 0.5}}, sfx=sx((0.0, "riser", -12))),
 S("s064", (35, 2), "room", "Gold sticker 'DAY 100' slaps onto the calendar", **{"in": {"type": "flash", "dur": 0.3}}, sfx=sx((0.0, "impact", -6), (0.2, "shimmer", -12))),
 S("s065", (36, 0), "mirror", "Mirror: HERO's reflection, calmer, fitter, same mustard hoodie", amb={"name": "roomtone", "gain": -26}),
 S("s066", (36, 4), "mirror", "Split mirror: 'DAY 1' sleepy slouched vs 'DAY 100' standing tall"),
 S("s067", (37, 0), "room", "The same corner: a TINY mouse-sized DOUBT, yellow eyes blink"),
 S("s068", (38, 0), "room", "Tiny DOUBT squeaks; tiny comic text 'tumse nahi hoga...'", captions=False),
 S("s069", (39, 0), "room", "Big face: HERO slowly smiles", bars="scope", sfx=sx((0.3, "shimmer", -14))),
 S("s070", (40, 0), "room", "HERO crouches to the tiny DOUBT and talks to it ('Ho raha hai.')"),
 S("s071", (40, 3), "room", "'Roz.' — DOUBT unravels into pencil dust and sparkles", captions=False, sfx=sx((0.1, "freeze", -10), (0.4, "shimmer", -8))),
 # ---------- ACT 6: outro ----------
 S("s072", (41, 0), "terrace", "Sunrise wide: neighbouring rooftops, other people also showing up (walking, studying, stretching)", **{"in": {"type": "fade", "dur": 0.4}}, amb={"name": "wind", "gain": -26}),
 S("s073", (42, 0), "door", "HERO ties his shoes at the open door, sunlight beam; text 'ROZ AATE HAIN'"),
 S("s074", (43, 0), "room", "The 'KAL SE PAKKA' sticky is ripped off the wall", sfx=sx((0.15, "swish", -8))),
 S("s075", (43, 3), "room", "Under it: a stamp 'AAJ.'", captions=False, bars="scope", sfx=sx((0.0, "impact", -6))),
 S("s076", (44, 0), "notebook", "End screen: notebook page 'Comment mein likho: DIN 1' bubble, subscribe pill, HERO waves", captions=False, sfx=sx((0.2, "pop", -10))),
 S("s077", (44, 5), "door", "HERO walks out the door into the sunrise; 'KAL PHIR AANA' fades in", sfx=sx((0.2, "footstep", -14))),
]
MUSIC = [((1, 0), "hopeful", 0.45), (("after", 5, 0.3), "calm", 0.3), ((8, 0), "dark", 0.45), ((18, 0), "wonder", 0.45),
         ((26, 0), "hopeful", 0.6), ((32, 0), "sad", 0.35), ((35, 0), "triumph", 0.75), ((41, 0), "hopeful", 0.5)]

def main():
    cfg = json.load(open(os.path.join(P, "config.json")))
    words = json.load(open(os.path.join(P, "timeline", "words.json")))["words"]
    byline = {}
    for w in words: byline.setdefault(w["line"] + 1, []).append(w)
    def t_of(at):
        if at[0] == "after": return byline[at[1]][-1]["end"] + at[2]
        ln, k = at; return max(0.0, byline[ln][k]["start"] - LEAD)
    dur = round(max(cfg["duration"], words[-1]["end"] + 1.5), 3)
    shots = []
    for i, s in enumerate(PLAN):
        s = dict(s); at = s.pop("at"); s["start"] = 0.0 if i == 0 else round(t_of(at), 3)
        s.setdefault("in", C()); s.setdefault("bars", None); s.setdefault("sfx", []); s.setdefault("notes", "")
        shots.append(s)
    for i, s in enumerate(shots): s["end"] = shots[i + 1]["start"] if i + 1 < len(shots) else dur
    for s in shots: s["line"] = " ".join(w["word"] for w in words if s["start"] <= w["start"] < s["end"])
    order = ["id", "start", "end", "line", "scene", "set", "bars", "in", "sfx", "amb", "captions", "notes"]
    shots = [{k: s[k] for k in order if k in s} for s in shots]
    music = []
    for j, (at, mood, inten) in enumerate(MUSIC):
        st = 0.0 if j == 0 else round(t_of(at), 3)
        music.append({"start": st, "mood": mood, "intensity": inten})
    for j, m in enumerate(music): m["end"] = music[j + 1]["start"] if j + 1 < len(music) else dur
    bad = [s["id"] for s in shots if s["end"] - s["start"] < 0.5]
    json.dump({"title": cfg["title"], "duration": dur, "shots": shots, "music": music, "sfx": []},
              open(os.path.join(HERE, "shots.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    d = sorted(s["end"] - s["start"] for s in shots)
    print(f"{len(shots)} shots, {dur:.1f}s, median {d[len(d)//2]:.2f}s, min {d[0]:.2f}s, max {d[-1]:.2f}s, too short: {bad}")

if __name__ == "__main__":
    main()
