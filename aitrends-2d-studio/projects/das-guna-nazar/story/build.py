"""story/build.py — timeline for "Das Guna Nazar" (Edge TTS narration + character voices).

  python3 tools/tts_edge.py --script scripts_src/das-guna-nazar.json --out build_vo/das-guna-nazar
  python3 projects/das-guna-nazar/story/build.py      -> input/voiceover.wav, timeline/words.json, story/shots.json, config.json

Every shot is anchored to a spoken word: (line index, word index). It starts 0.12 s before that word and ends where the
next shot starts, so pictures land exactly on the narration. Character lines get params.say = [start, end] for lip-sync.
Captions are grouped per sentence (word.cap) for the reels-style subtitle under the picture.
"""
import json, os, re, shutil
HERE = os.path.dirname(os.path.abspath(__file__)); P = os.path.dirname(HERE); ROOT = os.path.dirname(os.path.dirname(P))
VO = os.path.join(ROOT, "build_vo", "das-guna-nazar"); SCRIPT = os.path.join(ROOT, "scripts_src", "das-guna-nazar.json")

def sx(*c): return [dict(at=a, name=n, gain=g) for a, n, g in c]
def S(id, L, w, set_, scene, **k): return dict(id=id, L=L, w=w, set=set_, scene=scene, **k)
FL = lambda d=0.3: {"type": "flash", "dur": d}
DIP = lambda d=0.5: {"type": "dip", "dur": d}
WH = lambda d=0.3, dr=1: {"type": "whip", "dur": d, "dir": dr}
ZM = lambda d=0.4: {"type": "zoom", "dur": d}
FD = lambda d=0.5: {"type": "fade", "dur": d}
WIND = {"name": "wind", "gain": -30}; CITY = {"name": "city", "gain": -30}; ROOM = {"name": "roomtone", "gain": -30}; CROWD = {"name": "murmur", "gain": -24}; HUM = {"name": "hum", "gain": -34}

# full-frame 9:16: the 1380x1080 stage is scaled to ZOOM x the width fit and fills the whole frame;
# FRAME reframes single shots (stage units: cx/cy = point at the frame centre, z = extra zoom; [a, b] pans over the shot)
ZOOM = 1.3
FRAME = {**{i: {"z": round(1 / ZOOM, 3)} for i in ['a01', 'b03', 'b05', 'd03', 'e04', 'g07', 'g08', 'g10', 'h03', 'h07', 'i01', 'i06', 'i07', 'i09', 'j03', 'j11', 'k08', 'k17', 'k18', 'k31', 'k34', 'k36', 'k38', 'l03', 'l06', 'l07', 'l09', 'l11', 'm05']},  # wide labels/diagrams: show the whole stage width
         "b06": {"cy": 470}}

PLAN = [
 # A — rooftop at dawn: the hook
 S("a01", 0, 0, "rooftop", "Dawn establishing: Indian city roofs, sun rising, far temple; clock 7:00", amb=CITY, sfx=sx((0.3, "tick", -16), (0.8, "tick", -16))),
 S("a02", 1, 0, "rooftop", "Medium: Arjun (red hoodie) at the parapet, hands on the wall, looking out right", amb=WIND),
 S("a03", 2, 0, "rooftop", "OTS wide: tiny temple on the horizon, dimension line 2 KM draws to it", amb=WIND, sfx=sx((0.2, "whoosh", -14))),
 S("a04", 2, 3, "temple", "10x LENS zooms into the temple bell; a spider sits on the brass", **{"in": ZM(0.35)}, sfx=sx((0.0, "powerup", -12), (0.35, "shimmer", -14))),
 S("a05", 3, 0, "temple", "Macro: spider on the bell, legs counted 1..8 on 'aath'", sfx=sx((1.2, "blip", -16), (1.4, "blip", -16), (1.6, "blip", -16))),
 S("a06", 4, 0, "rooftop", "Opposite balcony: uncle in a vest reads a big newspaper; Arjun blurred OTS", amb=CITY),
 S("a07", 5, 0, "rooftop", "LENS on the newspaper's back page: the headline is mirrored (ULTA), eyes track", sfx=sx((0.1, "shimmer", -16))),
 S("a08", 6, 0, "courtyard", "Courtyard below: Maa looks up, hands cupped to her mouth", amb=ROOM),
 S("a09", 7, 0, "courtyard", "Maa big face calling up, steaming cup in hand", amb=ROOM),
 S("a10", 8, 0, "rooftop", "Side medium: Arjun lifts the chai cup... and freezes", amb=WIND, sfx=sx((1.4, "freeze", -14))),
 S("a11", 9, 0, "cup", "Top-down macro LENS into the cup: a tiny ant floating, ripples", **{"in": ZM(0.3)}, sfx=sx((0.1, "slowmo", -14))),
 S("a12", 10, 0, "courtyard", "Maa downstairs, smiling, oblivious, back to the kitchen", amb=ROOM),
 S("a13", 11, 0, "rooftop", "Giant face: Arjun, eyes glint teal, slow push", sfx=sx((0.4, "shimmer", -14))),
 S("a14", 12, 0, "rooftop", "Hero medium at dawn, name tag ARJUN pops", sfx=sx((0.3, "pop", -12))),
 S("a15", 13, 0, "eye", "Extreme close-up of the eye: iris glows teal, '10x' slams in", **{"in": FL(0.3)}, sfx=sx((0.05, "riser", -14), (1.25, "impact", -6))),
 # B — the eye chart
 S("b01", 14, 0, "clinic", "Eye clinic establishing: lit Snellen chart, doctor with pointer, Arjun seated", **{"in": DIP(0.5)}, amb=HUM),
 S("b02", 15, 0, "clinic", "Chart insert: '6/6' badge on the chart", sfx=sx((1.2, "pop", -12))),
 S("b03", 16, 0, "blueprint", "Diagram: normal figure 6 m from the chart reads the 6/6 line", sfx=sx((0.3, "blip", -14), (2.2, "blip", -14))),
 S("b04", 17, 0, "clinic", "Giant face: Arjun smirks", sfx=sx((0.1, "swish", -16))),
 S("b05", 18, 0, "blueprint", "Diagram: Arjun at 6 m reads what others read at 60 cm (ghost walks up)", sfx=sx((0.3, "whoosh", -16), (2.4, "pop", -12))),
 S("b06", 19, 0, "clinic", "Insert: the doctor's finger on the bottom line", amb=HUM),
 S("b07", 20, 0, "clinic", "Doctor medium-close, glasses, raised brows: 'Beta, aakhri line?'", amb=HUM),
 S("b08", 21, 0, "clinic", "Arjun relaxed in the chair, reading; the bottom row lights letter by letter", sfx=sx((0.3, "blip", -18), (0.5, "blip", -18), (0.7, "blip", -18))),
 S("b09", 21, 3, "clinic", "LENS on the tiny footer: 'SHARMA PRINTERS, MEERUT'", sfx=sx((0.0, "shimmer", -12))),
 S("b10", 22, 0, "clinic", "Doctor giant face: shocked, glasses slip", sfx=sx((0.1, "stinger", -12))),
 # C — the rule, then the title
 S("c01", 23, 0, "void", "Dark void, Arjun under one spotlight; '1 RULE' card", **{"in": DIP(0.4)}, sfx=sx((0.2, "impact", -10))),
 S("c02", 24, 0, "blueprint", "Split: EYE 10x (gold) vs BRAIN 1x (coral)", sfx=sx((0.3, "pop", -12), (1.6, "buzz", -18))),
 S("c03", 25, 0, "blueprint", "Brain battery drains as images pour in through the eye", sfx=sx((0.2, "glitch", -16), (1.6, "glitch", -18))),
 S("c04", 26, 0, "void", "Arjun giant face, wide eyes, images flicker around him", sfx=sx((0.2, "heartbeat", -10))),
 S("c05", 27, 0, "title", "TITLE: 'DAS GUNA NAZAR' over the dawn roof, eye emblem", **{"in": FL(0.35)}, sfx=sx((0.0, "impact", -6), (0.3, "shimmer", -12)), title=False),
 # D — school
 S("d01", 28, 0, "classroom", "Classroom wide: Arjun on the last bench, board far left", **{"in": WH(0.3)}, amb=ROOM, sfx=sx((0.0, "whoosh", -14))),
 S("d02", 29, 0, "classroom", "LENS from the last bench: tiny chalk text becomes a headline", sfx=sx((0.1, "shimmer", -14))),
 S("d03", 30, 0, "classroom", "Arjun smug; classmates in thick glasses squint; PLUS tag", sfx=sx((0.1, "ding", -14))),
 S("d04", 31, 0, "classroom", "Teacher talking; LENS on the nose: nose hairs; MINUS tag", sfx=sx((0.2, "buzz", -18), (1.0, "glitch", -16))),
 S("d05", 31, 9, "classroom", "Arjun facepalm, 'ROZ.'", sfx=sx((0.1, "hit", -14))),
 # E — cricket
 S("e01", 32, 0, "cricket", "Cricket ground establishing at golden hour", **{"in": WH(0.3)}, amb=CROWD, sfx=sx((0.0, "whoosh", -14))),
 S("e02", 33, 0, "cricket", "Bowler sprints in and releases; Arjun at the crease far right", amb=CROWD, sfx=sx((0.5, "footstep", -16), (0.8, "footstep", -16), (1.1, "swish", -10))),
 S("e03", 34, 0, "cricket", "Normal view: a red blur streaks across, 'NORMAL'", sfx=sx((0.1, "whoosh", -10))),
 S("e04", 35, 0, "cricket", "FREEZE: giant red ball, crisp seam rotating, manga lines, 'SEAM'", **{"in": FL(0.3)}, sfx=sx((0.0, "freeze", -8), (0.9, "pop", -14))),
 S("e05", 36, 0, "cricket", "Top-down pitch: predicted swing curve glows, then the ball follows it", sfx=sx((0.2, "riser", -16))),
 S("e06", 36, 4, "cricket", "Arjun swings, CRACK, the ball flies out", sfx=sx((0.15, "hit", -4), (0.3, "whoosh", -10), (0.6, "cheer", -16))),
 S("e07", 37, 0, "cricket", "Kabir (yellow cap) holds his head in disbelief", amb=CROWD),
 S("e08", 38, 0, "cricket", "Kabir giant face: 'Tu insaan hai ya CCTV camera?' + REC badge", amb=CROWD, sfx=sx((1.4, "blip", -14))),
 # F — the moon
 S("f01", 39, 0, "rooftopNight", "Night roof: Arjun sits looking at the big moon; a covered telescope beside him", **{"in": DIP(0.5)}, amb={"name": "wind", "gain": -32}),
 S("f02", 40, 0, "moon", "LENS on the moon: craters counted, counter climbs", sfx=sx((0.3, "counter", -16))),
 # G — archery
 S("g01", 41, 0, "archery", "Archery range at golden hour: Arjun with a bow, targets far right", **{"in": WH(0.3)}, amb=WIND, sfx=sx((0.0, "whoosh", -14))),
 S("g02", 42, 0, "archery", "Coach Mehra (green cap) points Arjun back; '70 M' dimension", amb=WIND),
 S("g03", 43, 0, "archery", "Lateral pan along the range; 'OLYMPIC DISTANCE' card", sfx=sx((0.2, "pop", -12))),
 S("g04", 44, 0, "target", "Target face close: gold 10-ring highlighted, '12 cm'", sfx=sx((1.6, "blip", -14))),
 S("g05", 45, 0, "archery", "POV from 70 m: target is a dot, 'NORMAL'", amb=WIND),
 S("g06", 46, 0, "target", "LENS: the 10-ring fills the view like a plate (THAALI)", **{"in": ZM(0.3)}, sfx=sx((0.2, "shimmer", -12))),
 S("g07", 47, 0, "archery", "Arjun draws and releases the first arrow", sfx=sx((0.3, "swish", -10))),
 S("g08", 47, 2, "target", "THUNK: arrow in the centre, '10'", sfx=sx((0.0, "hit", -6), (0.15, "ding", -12))),
 S("g09", 48, 0, "target", "Second arrow lands beside it, '10'", sfx=sx((0.35, "hit", -6), (0.5, "ding", -12))),
 S("g10", 49, 0, "target", "Slow motion: the third arrow splits the first, manga freeze", **{"in": FL(0.25)}, sfx=sx((0.0, "slowmo", -10), (1.05, "impact", -4))),
 S("g11", 50, 0, "archery", "Coach giant face, speechless; clipboard drops", sfx=sx((1.2, "hit", -18))),
 S("g12", 51, 0, "archery", "Coach points at Arjun: 'NATIONAL TRIALS • AGLE HAFTE'", sfx=sx((0.5, "stinger", -12))),
 # H — the cost
 S("h01", 52, 0, "street", "Dusk street: Arjun alone, a streetlight flickers", **{"in": DIP(0.5)}, amb=CITY, sfx=sx((0.4, "buzz", -20))),
 S("h02", 53, 0, "street", "Two-shot: Kabir talks animatedly, Arjun stares", amb=CITY),
 S("h03", 54, 0, "kabirSkin", "LENS on Kabir's face: every pore and bead of sweat", sfx=sx((0.0, "shimmer", -14))),
 S("h04", 55, 0, "street", "Kabir giant face, nervous, leaning away", amb=CITY),
 S("h05", 56, 0, "station", "Railway platform: the crowd streams past, Arjun stops still", **{"in": WH(0.3)}, amb=CROWD, sfx=sx((0.0, "whoosh", -14), (0.6, "whistle", -22))),
 S("h06", 57, 0, "faces", "Wall of faces, every one sharp, reticles everywhere", sfx=sx((0.0, "glitch", -14), (1.0, "glitch", -16), (2.0, "glitch", -14))),
 S("h07", 58, 0, "station", "Arjun giant face in pain, hands on head, spiral drill lines", sfx=sx((0.1, "buzz", -10), (0.4, "glitch", -12))),
 S("h08", 59, 0, "station", "Arjun on a bench, head down, the crowd blurred around him", amb=CROWD),
 # I — fovea science + the cost
 S("i01", 60, 0, "blueprint", "Blueprint eye: the fovea glows gold, label FOVEA", **{"in": ZM(0.4)}, sfx=sx((0.3, "blip", -12))),
 S("i02", 61, 0, "blueprint", "Line figure stretches an arm, thumb up: sharp zone = thumbnail", sfx=sx((0.2, "swish", -14))),
 S("i03", 62, 0, "street", "Demo: street view blurred except a thumb-sized sharp circle", sfx=sx((0.1, "shimmer", -18))),
 S("i04", 63, 0, "blueprint", "A gift box opens: 'DHUNDHLAPAN = TOHFA'", sfx=sx((0.4, "pop", -12), (0.6, "shimmer", -14))),
 S("i05", 64, 0, "blueprint", "Brain icon calm, slow breathing waves", sfx=sx((0.2, "ding", -16))),
 S("i06", 65, 0, "blueprint", "Data card: WAZAN 2% vs ENERGY 20% bars", sfx=sx((0.4, "counter", -16), (3.2, "counter", -16))),
 S("i07", 66, 0, "bedroomNight", "3 AM: Arjun lies awake staring at the ceiling cracks", **{"in": DIP(0.4)}, amb={"name": "roomtone", "gain": -28}, sfx=sx((0.2, "clock", -18))),
 S("i08", 67, 0, "bedroomNight", "Arjun sits on the bed edge holding his head; a tablet strip", sfx=sx((0.2, "heartbeat", -12))),
 S("i09", 68, 0, "street", "Tracking: Arjun walks in black sunglasses", amb=CITY, sfx=sx((0.2, "footstep", -18), (0.6, "footstep", -18), (1.0, "footstep", -18))),
 S("i10", 69, 0, "street", "A neighbour waves; Arjun looks down and walks past", amb=CITY),
 S("i11", 70, 0, "street", "Two aunties whisper and point: 'GHAMANDI?'", amb=CITY, sfx=sx((0.4, "pop", -14))),
 S("i12", 71, 0, "void", "Darkness: a sea of silhouettes fills the frame — 'BHEED'", sfx=sx((1.3, "stinger", -8)), amb={"name": "murmur", "gain": -22}),
 S("i13", 72, 0, "street", "A Dussehra Mela poster on a wall; '50,000' counter", sfx=sx((0.3, "pop", -12), (1.7, "counter", -16))),
 # J — Chhutki
 S("j01", 73, 0, "home", "Warm evening home: Chhutki runs in and hugs Arjun", **{"in": DIP(0.5)}, amb=ROOM, sfx=sx((0.4, "footstep", -18), (0.7, "footstep", -18))),
 S("j02", 74, 0, "home", "Chhutki medium, name tag 'CHHUTKI • 7 SAAL'", sfx=sx((0.3, "pop", -12))),
 S("j03", 75, 0, "palm", "Insert: a small palm, a blue pen draws a smiley", sfx=sx((0.6, "swish", -20), (1.6, "swish", -20), (2.6, "ding", -16))),
 S("j04", 76, 0, "home", "Chhutki shows her palm proudly: 'Ye lucky hai, bhaiya'", amb=ROOM),
 S("j05", 77, 0, "home", "Siblings sit together on the bed by the window", amb=ROOM),
 S("j06", 78, 0, "home", "Chhutki giant face, curious: 'tum meri aankhon mein kya dekhte ho?'", amb=ROOM),
 S("j07", 79, 0, "home", "Arjun giant face, a slow smile", sfx=sx((0.3, "shimmer", -18))),
 S("j08", 80, 0, "home", "Arjun teases, pointing at her nose; she gasps", amb=ROOM),
 S("j09", 81, 0, "home", "Arjun kneels to her level, one finger up", amb=ROOM),
 S("j10", 82, 0, "home", "Arjun giant face, serious: 'bhaagna mat'", amb=ROOM),
 S("j11", 83, 0, "home", "Chhutki demonstrates: stands still, hand up, waves twice", amb=ROOM, sfx=sx((1.4, "pop", -16))),
 S("j12", 84, 0, "home", "Chhutki laughs", amb=ROOM),
 S("j13", 85, 0, "home", "Chhutki, hands on hips: 'Main kabhi nahi khoungi'", amb=ROOM),
 S("j14", 86, 0, "bedroomNight", "Night: lamp-lit bedtime story, Chhutki in bed", **{"in": DIP(0.4)}, amb={"name": "roomtone", "gain": -30}),
 S("j15", 87, 0, "story", "Storybook: Guru Drona and young Arjun; a wooden bird on a branch", **{"in": FD(0.6)}, sfx=sx((0.3, "shimmer", -18))),
 S("j16", 88, 0, "story", "LENS on the bird's eye; everything else fades to black", sfx=sx((0.2, "freeze", -14))),
 S("j17", 89, 0, "bedroomNight", "Arjun and sleepy Chhutki: 'Sab kuch mat dekho'", **{"in": FD(0.5)}),
 S("j18", 89, 5, "palm", "Her palm with the smiley under the lamp light", sfx=sx((0.2, "shimmer", -18))),
 # K — Dussehra
 S("k01", 90, 0, "mela", "Mela establishing at dusk: Ravan effigy, ferris wheel; '6:20 PM'", **{"in": DIP(0.6)}, amb={"name": "murmur", "gain": -20}, sfx=sx((0.4, "pop", -14))),
 S("k02", 91, 0, "mela", "Pan right: beyond the mela, the stadium floodlights; 'STADIUM'", amb={"name": "murmur", "gain": -20}),
 S("k03", 92, 0, "watch", "Insert: wrist watch + phone note '7:00 PM — TRIAL FINAL'", sfx=sx((0.2, "tick", -14), (0.7, "tick", -14), (1.2, "tick", -14))),
 S("k04", 93, 0, "mela", "Tracking: Arjun and Chhutki hand in hand through the crowd", amb={"name": "murmur", "gain": -20}),
 S("k05", 94, 0, "mela", "Low angle: the Ravan effigy catches fire", amb={"name": "murmur", "gain": -18}, sfx=sx((0.3, "whoosh", -8), (0.6, "thunder", -16))),
 S("k06", 95, 0, "mela", "Fireworks burst, flashes, camera shake", sfx=sx((0.1, "impact", -8), (0.5, "flash", -10), (0.8, "impact", -10), (1.2, "cheer", -14))),
 S("k07", 96, 0, "mela", "The crowd surges forward like a wave", sfx=sx((0.2, "whoosh", -10)), amb={"name": "murmur", "gain": -14}),
 S("k08", 97, 0, "hands", "Slow motion: their hands slip apart; his hand empty", sfx=sx((0.2, "slowmo", -10), (1.6, "heartbeat", -8))),
 S("k09", 98, 0, "mela", "Arjun giant face, panic, shouting", amb={"name": "murmur", "gain": -16}),
 S("k10", 99, 0, "mela", "Arjun turns around in the crowd, camera circles", amb={"name": "murmur", "gain": -16}, sfx=sx((0.2, "whoosh", -12), (1.0, "whoosh", -12))),
 S("k11", 100, 0, "faces", "Overload: 50,000 sharp faces, reticles, counter", sfx=sx((0.0, "glitch", -10), (0.8, "glitch", -12), (1.6, "glitch", -10))),
 S("k12", 101, 0, "details", "Rapid lenses: a pore, a jhumka, a tear — then all at once", sfx=sx((0.0, "flash", -12), (0.7, "flash", -12), (1.4, "flash", -12), (2.2, "glitch", -8))),
 S("k13", 102, 0, "mela", "Arjun giant face, burning red glow, shake", sfx=sx((0.1, "buzz", -10), (0.3, "riser", -10))),
 S("k14", 103, 0, "mela", "White-out: the frame floods with white", sfx=sx((0.2, "flash", -6))),
 S("k15", 104, 0, "whiteVoid", "Arjun kneels alone in the white void", sfx=sx((0.2, "heartbeat", -8), (2.2, "heartbeat", -10))),
 S("k16", 105, 0, "phone", "Phone vibrates: 'COACH MEHRA'", **{"in": FL(0.2)}, sfx=sx((0.0, "phonebuzz", -8), (0.9, "phonebuzz", -8))),
 S("k17", 106, 0, "stadium", "Coach in the floodlit stadium, shouting into the phone; '40 MIN'", sfx=sx((0.2, "tick", -14))),
 S("k18", 107, 0, "montage", "Three panels: 3 SAAL practice, 1 TRIAL, 1 SAPNA gold medal", sfx=sx((0.1, "pop", -12), (1.0, "pop", -12), (1.8, "pop", -12))),
 S("k19", 108, 0, "mela", "High wide over the crowd; somewhere a tiny hand", sfx=sx((0.4, "heartbeat", -12))),
 S("k20", 109, 0, "split", "Split screen: gold medal vs her smiley palm", sfx=sx((0.2, "riser", -14))),
 S("k21", 110, 0, "phone", "Thumb presses the red button: call ended", sfx=sx((0.5, "blip", -8))),
 S("k22", 111, 0, "mela", "Arjun giant face, eyes close, the noise dims", sfx=sx((0.2, "slowmo", -14))),
 S("k23", 112, 0, "breath", "Black: a breathing ring, '1' ... '2'", sfx=sx((0.0, "heartbeat", -12))),
 S("k24", 113, 0, "story", "Memory: the storybook bird's eye glows, her smiley", **{"in": FD(0.4)}, sfx=sx((0.2, "shimmer", -12))),
 S("k25", 114, 0, "mela", "Arjun's eyes snap open, teal focus", **{"in": FL(0.3)}, sfx=sx((0.0, "powerup", -8))),
 S("k26", 115, 0, "filter", "The crowd desaturates; faces blur away, only hands glow", sfx=sx((0.2, "shimmer", -12))),
 S("k27", 116, 0, "filter", "Only small raised hands remain... one waving twice", sfx=sx((1.5, "blip", -12), (1.8, "blip", -12))),
 S("k28", 117, 0, "mela", "Wide: 300 M dimension to the ferris wheel, reticle locks", sfx=sx((0.3, "whoosh", -12), (1.3, "ding", -10))),
 S("k29", 118, 0, "palm", "LENS: the small palm with the blue smiley, waving", **{"in": ZM(0.3)}, sfx=sx((0.2, "shimmer", -8))),
 S("k30", 119, 0, "mela", "Arjun sprints through the crowd, afterimages", sfx=sx((0.0, "whoosh", -8), (0.2, "footstep", -12), (0.45, "footstep", -12), (0.7, "footstep", -12), (0.95, "footstep", -12))),
 S("k31", 120, 0, "mela", "Chhutki by the ferris wheel, holding the balloon seller's kurta", amb={"name": "murmur", "gain": -22}),
 S("k32", 121, 0, "mela", "Chhutki giant face, tears + smile: 'Do baar hilaaya!'", amb={"name": "murmur", "gain": -22}),
 S("k33", 122, 0, "mela", "Arjun lifts her into a hug and spins", sfx=sx((0.3, "whoosh", -14), (0.8, "shimmer", -14))),
 S("k34", 123, 0, "mela", "The crowd around them claps", sfx=sx((0.1, "applause", -12))),
 S("k35", 124, 0, "mela", "Chacha hands her a free red balloon", sfx=sx((0.8, "pop", -16))),
 S("k36", 125, 0, "stadium", "Watch 7:05; the far stadium, the trial is over", sfx=sx((0.2, "tick", -12)), amb={"name": "wind", "gain": -28}),
 S("k37", 126, 0, "phone", "Phone rings again: 'COACH MEHRA'", sfx=sx((0.0, "phonebuzz", -8), (0.8, "phonebuzz", -8))),
 S("k38", 127, 0, "stadium", "Coach in the empty floodlit stadium on the phone", amb={"name": "wind", "gain": -28}),
 S("k39", 128, 0, "mela", "Arjun on the phone, Chhutki on his hip with the balloon", amb={"name": "murmur", "gain": -26}),
 S("k40", 129, 0, "stadium", "Coach giant face, long silence, eyes close", amb={"name": "wind", "gain": -26}, sfx=sx((0.3, "hum", -24))),
 S("k41", 130, 0, "stadium", "Coach softens, a small smile", amb={"name": "wind", "gain": -28}),
 S("k42", 131, 0, "mela", "Arjun looks down at Chhutki and her balloon", amb={"name": "murmur", "gain": -26}),
 S("k43", 132, 0, "mela", "Chhutki's face in soft warm focus — no detail, just glow", sfx=sx((0.2, "shimmer", -16))),
 S("k44", 133, 0, "mela", "Chhutki's smile with bokeh lights", amb={"name": "murmur", "gain": -26}),
 S("k45", 134, 0, "mela", "Arjun giant face, calm smile; the teal glow warms", amb={"name": "murmur", "gain": -26}),
 S("k46", 135, 0, "mela", "Wide: siblings walk away into the mela lights, fireworks", sfx=sx((0.6, "impact", -18), (1.6, "impact", -20))),
 # L — is it real?
 S("l01", 136, 0, "blueprint", "Card: 'KYA YE SACH HO SAKTA HAI?'", **{"in": DIP(0.6)}, sfx=sx((0.2, "stinger", -12))),
 S("l02", 137, 0, "blueprint", "Eagle silhouette + bars: INSAAN 1x, EAGLE 2-3x", sfx=sx((0.3, "whoosh", -14), (2.4, "pop", -12))),
 S("l03", 138, 0, "blueprint", "Blueprint eagle eye with two gold fovea", sfx=sx((1.2, "blip", -12), (1.6, "blip", -12))),
 S("l04", 139, 0, "blueprint", "Zoom on the glowing fovea", sfx=sx((0.2, "shimmer", -14))),
 S("l05", 140, 0, "blueprint", "Big '10x ?' wobbling", sfx=sx((0.1, "stinger", -12))),
 S("l06", 141, 0, "blueprint", "Physics: normal eye vs the giant eye a 10x vision would need", sfx=sx((1.0, "powerup", -16), (3.0, "pop", -12))),
 S("l07", 142, 0, "blueprint", "Brain filter: a funnel lets only a few dots through", sfx=sx((0.4, "blip", -14))),
 S("l08", 143, 0, "blueprint", "Card: '1999 • SIMONS & CHABRIS'", sfx=sx((0.2, "pop", -12))),
 S("l09", 144, 0, "gym", "Six players pass basketballs; a counter ticks", sfx=sx((0.3, "kick", -16), (0.9, "kick", -16), (1.5, "kick", -16))),
 S("l10", 145, 0, "gym", "A gorilla walks through the middle and beats its chest", sfx=sx((1.6, "hit", -14), (1.8, "hit", -14))),
 S("l11", 146, 0, "blueprint", "50% of the audience icons: 'DEKHA HI NAHI'", sfx=sx((0.5, "counter", -16))),
 S("l12", 147, 0, "gym", "Attention spotlight: only the ball is lit", sfx=sx((0.2, "shimmer", -14))),
 S("l13", 148, 0, "blueprint", "Eye + brain glowing, question mark", sfx=sx((0.4, "riser", -16))),
 # M — the cliffhanger + CTA
 S("m01", 149, 0, "rooftopNight", "Night roof: Arjun's silhouette against the huge moon", **{"in": DIP(0.6)}, amb={"name": "wind", "gain": -30}),
 S("m02", 150, 0, "moon", "LENS on a crater rim... something moves", sfx=sx((0.0, "riser", -12), (2.0, "glitch", -10))),
 S("m03", 151, 0, "rooftopNight", "Arjun giant face, shocked, the moon in his eyes", sfx=sx((0.1, "stinger", -6))),
 S("m04", 152, 0, "end", "End card: 'TUM KYA SOCHTE HO?'", **{"in": DIP(0.4)}, sfx=sx((0.2, "pop", -14))),
 S("m05", 153, 0, "end", "Comment bubble: 'AGLA SUPERPOWER?'", sfx=sx((0.3, "pop", -12), (1.8, "pop", -14))),
 S("m06", 154, 0, "end", "Like + follow, 'PART 2' teaser, cast line-up", sfx=sx((0.3, "pop", -12), (1.2, "ding", -12))),
]
MUSIC = [("a01", "wonder", 0.35), ("b01", "playful", 0.35), ("c01", "mystery", 0.45), ("d01", "playful", 0.5), ("e01", "hopeful", 0.6),
         ("f01", "wonder", 0.3), ("g01", "triumph", 0.55), ("h01", "dark", 0.4), ("h05", "tension", 0.6), ("i01", "mystery", 0.3), ("i07", "sad", 0.35),
         ("i12", "dark", 0.5), ("j01", "calm", 0.35), ("j14", "wonder", 0.3), ("k01", "hopeful", 0.45), ("k05", "action", 0.7), ("k08", "tension", 0.85),
         ("k15", "dark", 0.4), ("k16", "tension", 0.65), ("k22", "calm", 0.2), ("k25", "epic", 0.7), ("k31", "triumph", 0.5), ("k36", "sad", 0.35),
         ("k41", "hopeful", 0.45), ("l01", "mystery", 0.35), ("m01", "dark", 0.5), ("m04", "mystery", 0.35)]
CHAR = {"maa", "doc", "kabir", "coach", "coachph", "chhutki", "arjun"}


def main():
    sc = json.load(open(SCRIPT, encoding="utf-8")); wj = json.load(open(os.path.join(VO, "words.json"), encoding="utf-8"))["words"]
    lines = {}
    for w in wj: lines.setdefault(w["line"], []).append(w)
    assert len(lines) == len(sc["lines"]), (len(lines), len(sc["lines"]))
    # caption groups: sentences (a token ending in . ? ! but not "..."), short pieces merged forward
    cap = 0
    for i in sorted(lines):
        L = lines[i]; groups, cur = [], []
        for w in L:
            cur.append(w)
            if re.search(r"[.?!]$", w["word"]) and not w["word"].endswith("...") : groups.append(cur); cur = []
        if cur: groups.append(cur)
        merged = []
        for gr in groups:
            if merged and (gr[-1]["end"] - gr[0]["start"] < 0.5 or merged[-1][-1]["end"] - merged[-1][0]["start"] < 0.45) and len(merged[-1]) + len(gr) <= 7: merged[-1] = merged[-1] + gr
            else: merged.append(gr)
        for gr in merged:
            for w in gr: w["cap"] = cap; w["who"] = sc["lines"][i]["voice"]
            cap += 1
    vo_end = max(w["end"] for w in wj); total = round(vo_end + 2.2, 3)
    shots = []
    for k, s in enumerate(PLAN):
        s = dict(s); L, wi = s.pop("L"), s.pop("w"); w = lines[L][wi]
        s["start"] = 0.0 if k == 0 else round(w["start"] - 0.12, 3)
        s["line"] = " ".join(x["word"] for x in lines[L][wi:])
        v = sc["lines"][L]["voice"]
        if v in CHAR: s.setdefault("params", {})["say"] = [lines[L][0]["start"], lines[L][-1]["end"]]; s["params"]["who"] = v
        s.setdefault("in", {"type": "cut"}); s.setdefault("sfx", []); s.setdefault("notes", "")
        shots.append(s)
    for s in shots:
        if s["id"] in FRAME: s["stage"] = FRAME[s["id"]]
    for k, s in enumerate(shots): s["end"] = shots[k + 1]["start"] if k + 1 < len(shots) else total
    for s in shots: assert s["end"] - s["start"] > 0.3, s["id"]
    ids = [s["id"] for s in shots]; music = []
    for sid, mood, inten in MUSIC: music.append({"start": shots[ids.index(sid)]["start"], "mood": mood, "intensity": inten})
    for j, m in enumerate(music): m["end"] = music[j + 1]["start"] if j + 1 < len(music) else total
    json.dump({"title": "Das Guna Nazar", "duration": total, "shots": shots, "music": music, "sfx": []}, open(os.path.join(HERE, "shots.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    json.dump({"source": "edge-tts", "words": wj}, open(os.path.join(P, "timeline", "words.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    shutil.copy2(os.path.join(VO, "voiceover.wav"), os.path.join(P, "input", "voiceover.wav"))
    cfg_p = os.path.join(P, "config.json"); cfg = json.load(open(cfg_p)) if os.path.exists(cfg_p) else {}
    cfg.update({"title": "Das Guna Nazar", "aspect": "9:16", "resolution": cfg.get("resolution", "1080p"), "fps": 24, "style": cfg.get("style", "dusk"),
                "voiceover": "input/voiceover.wav", "script": "input/script.txt", "duration": total, "captions": True, "bars": "none",
                "fadeIn": 0.0, "fadeOut": 1.2, "music": cfg.get("music", {"enabled": True, "gainDb": -15}), "sfx": cfg.get("sfx", {"enabled": True, "gainDb": -5}), "loudness": -14,
                "stage": {"w": 1380, "h": 1080},
                "full": {"zoom": ZOOM, "titleY": 290, "titleSize": 56,
                         "title": [[["KYA HO AGAR TUMHARI", "#f5c518"]], [["AANKHEIN ", "#f5c518"], ["10x TEZ HON?", "#ffffff"]]]},
                "captionStyle": {"mode": "words", "size": 68, "y": 1470, "max": 4}})
    cfg.pop("panel", None)
    json.dump(cfg, open(cfg_p, "w"), ensure_ascii=False, indent=1)
    durs = sorted(s["end"] - s["start"] for s in shots)
    print(f"{len(shots)} shots, {total:.1f}s ({total / 60:.2f} min), median shot {durs[len(durs) // 2]:.2f}s, min {durs[0]:.2f}s, max {durs[-1]:.2f}s, {cap} caption groups")


if __name__ == "__main__":
    main()
