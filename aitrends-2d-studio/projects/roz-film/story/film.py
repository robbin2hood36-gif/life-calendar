"""story/film.py — the dialogue film (no narrator), like the reference: characters speak a few lines,
everything else is acting, music and on-screen Hinglish text.

  python projects/roz-film/story/film.py      -> story/shots.json, timeline/words.json, input/voiceover.wav (dialogue track)

Each shot has a base duration; a spoken line is placed at `say` = (line_id, offset). A shot grows if its line needs more room.
"""
import json, os, subprocess
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); P = os.path.dirname(HERE)
DLG = os.path.join(P, "audio", "dialogue")
SR = 48000

def sx(*c): return [dict(at=a, name=n, gain=g) for a, n, g in c]
def S(id, dur, set_, scene, say=None, **k): return dict(id=id, dur=dur, set=set_, scene=scene, say=say, **k)
CUT = {"type": "cut"}
# a01k key presses: the same formulas as KEYS_L / KEYS_R in scenes/shots/01_night_day1.js, so every click lands on a visible key press
import math
KEYS = [dict(at=round(0.06 + 0.19 * i + 0.03 * math.sin(i * 2.7), 3), name="keyclick", gain=-15, seed=40 + i, pitch=0.9 + 0.2 * ((i * 7) % 5) / 4) for i in range(6)] + \
       [dict(at=round(0.14 + 0.18 * i + 0.03 * math.sin(i * 1.9 + 1), 3), name="keyclick", gain=-15, seed=60 + i, pitch=0.9 + 0.2 * ((i * 3) % 5) / 4) for i in range(11)]
PLAN = [
 # A — the night before
 S("a01", 2.0, "room", "Night bedroom wide (purple, fairy lights): HERO at the desk under the lamp, working; label 'RAAT 11:48'", amb={"name": "roomtone", "gain": -26}),
 S("a01k", 2.2, "room", "Over-the-shoulder insert: his hands type on the laptop (keys light up, text grows on the screen), then the left hand turns a page of the open book", sfx=KEYS + sx((1.45, "pageflip", -10)), amb={"name": "roomtone", "gain": -26}),
 S("a01b", 3.8, "room", "Over-the-desk insert: his hand writes the plan in the notebook under the lamp; camera rides the pen", sfx=sx((0.2, "swish", -16), (1.0, "swish", -16), (1.9, "swish", -16), (2.8, "swish", -16)), amb={"name": "roomtone", "gain": -26}),
 S("a02", 2.6, "room", "Insert: hand sticks notes on the wall: '5 AM GYM', 'PADHAI'", sfx=sx((0.4, "pop", -12), (1.4, "pop", -12))),
 S("a03", 3.4, "room", "Medium: HERO leans back, determined little smile", say=("d01", 0.5)),
 S("a04", 2.2, "room", "Insert: phone alarm set to 5:00 AM, the lamp clicks off", sfx=sx((0.3, "blip", -12), (1.5, "tick", -10))),
 # B — Day 1
 S("b01", 2.4, "room", "Pre-dawn: phone on the nightstand ringing '5:00'; label 'DAY 1'", **{"in": {"type": "dip", "dur": 0.6}}, sfx=sx((0.1, "phonering", -12))),
 S("b02", 2.8, "room", "HERO jumps out of bed, fists up", say=("d02", 0.35), sfx=sx((0.15, "whoosh", -10))),
 S("b03", 4.0, "terrace", "Rooftop at sunrise: HERO doing push-ups", **{"in": {"type": "whip", "dur": 0.3}}, amb={"name": "wind", "gain": -28}, sfx=sx((0, "whoosh", -12))),
 S("b03b", 3.2, "terrace", "Ground-level close-up: palms on the mat, face drops in, sweat drips, count 1-2-3", amb={"name": "wind", "gain": -28}, sfx=sx((0.5, "pop", -14), (1.55, "pop", -14), (2.6, "pop", -14))),
 S("b04", 3.0, "terrace", "Medium: sweaty, huge grin, thumbs up", say=("d03", 0.3), sfx=sx((1.6, "ding", -14))),
 S("b05", 2.4, "room", "Insert: diary 'DAY 1' + big red tick", sfx=sx((0.5, "swish", -12))),
 # C — Day 2 (rain + the Doubt)
 S("c01", 2.8, "room", "Window: rain on the glass, grey; label 'DAY 2'", **{"in": {"type": "dip", "dur": 0.5}}, amb={"name": "rain", "gain": -18}, sfx=sx((0.6, "thunder", -18))),
 S("c02", 2.4, "room", "Phone ringing 5:00, a hand from the blanket hits snooze", amb={"name": "rain", "gain": -22}, sfx=sx((0.0, "phonering", -14), (1.3, "hit", -14))),
 S("c03", 2.6, "room", "Wide, dark rainy room at 5 AM: rain light crawls over the blanket; lightning briefly reveals a shape in the corner", amb={"name": "rain", "gain": -22}, sfx=sx((1.4, "thunder", -16))),
 S("c04", 3.0, "room", "Dark corner: scribble shadow, two yellow eyes open", amb={"name": "rain", "gain": -24}, sfx=sx((0.0, "riser", -16)), bars="scope"),
 S("c05", 5.29, "room", "The Doubt leans over the bed, whispering", say=("d04", 0.3), amb={"name": "rain", "gain": -24}, bars="scope"),
 S("c06", 2.6, "room", "Close-up: HERO sleepy, mumbles", say=("d05", 0.25), amb={"name": "rain", "gain": -24}),
 S("c07", 2.98, "room", "Insert: a scribble hand crosses out '5 AM GYM' and writes 'KAL SE PAKKA'", say=("d06", 0.35), sfx=sx((0.2, "swish", -12))),
 # D — skipping days
 S("d01", 2.6, "room", "Calendar: empty boxes; label 'DAY 3… 5… 9'", **{"in": {"type": "dip", "dur": 0.4}}, sfx=sx((0.2, "tick", -12), (0.9, "tick", -12), (1.6, "tick", -12))),
 S("d02", 2.2, "room", "Sneakers by the door gather dust and a cobweb"),
 S("d03", 3.0, "room", "Night: HERO on the bed scrolling his phone; the Doubt on the wall, bigger", amb={"name": "roomtone", "gain": -24}),
 S("d04", 1.6, "phone", "Feed card: abs guy, likes ticking up", sfx=sx((0.05, "pop", -12))),
 S("d05", 1.6, "phone", "Feed card: 'AIR 47' rank card with confetti", sfx=sx((0.05, "pop", -12))),
 S("d06", 3.32, "room", "OTS: the Doubt whispers by his ear", say=("d07", 0.25), bars="scope"),
 S("d07", 3.0, "room", "The Doubt fills the wall; jittery text 'TUMSE NAHI HOGA'", say=("d08", 0.3), captions=False, sfx=sx((0.2, "stinger", -10))),
 S("d08", 4.4, "room", "Low point: HERO hugging his knees on the floor, the giant Doubt around him", say=("d09", 0.6), amb={"name": "rain", "gain": -22}, bars="scope"),
 # E — video call with Rohan
 S("e01", 2.2, "phone", "Phone: video call 'ROHAN'", **{"in": {"type": "dip", "dur": 0.4}}, sfx=sx((0.1, "phonering", -12))),
 S("e02", 2.6, "call", "Split screen: Rohan left, HERO right", say=("d10", 0.3)),
 S("e03", 3.4, "call", "HERO (right panel) sad", say=("d11", 0.2)),
 S("e04", 4.2, "call", "Rohan (left panel) leaning in, serious", say=("d12", 0.2)),
 S("e05", 2.8, "call", "Rohan holds up ten fingers", say=("d13", 0.2)),
 S("e06", 2.4, "room", "Close-up: HERO, a tiny spark", say=("d14", 0.2)),
 # F — decision
 S("f01", 3.43, "room", "Night: HERO looks at the dusty sneakers by the door; the Doubt behind", say=("d15", 0.7), bars="scope"),
 S("f02", 3.2, "room", "HERO picks up the sneakers, dust puff", say=("d16", 0.3), sfx=sx((0.2, "swish", -14))),
 S("f03", 2.2, "room", "Close-up: tying the laces", sfx=sx((1.2, "ding", -14))),
 S("f04", 2.0, "phone", "Timer 10:00 starts", sfx=sx((0.2, "blip", -10))),
 # G — showing up
 S("g01", 5.33, "terrace", "Foggy cold dawn: HERO struggles through ONE push-up; the Doubt on the water tank; label 'DAY 10'", say=("d17", 0.5), **{"in": {"type": "dip", "dur": 0.4}}, amb={"name": "wind", "gain": -22}),
 S("g02", 2.8, "terrace", "HERO panting but smiling", say=("d18", 0.3)),
 S("g03", 2.2, "room", "Calendar: red ticks filling; label 'DAY 21'", **{"in": {"type": "whip", "dur": 0.3}}, sfx=sx((0.2, "pop", -12), (0.7, "pop", -12), (1.2, "pop", -12))),
 S("g04", 2.8, "terrace", "Golden morning: push-ups, counter 1 → 20; the Doubt smaller", sfx=sx((0.1, "counter", -14))),
 S("g05", 2.2, "room", "Desk: a stack of finished chapters grows; label 'DAY 50'", **{"in": {"type": "whip", "dur": 0.3}}, sfx=sx((0.3, "ding", -14))),
 S("g05b", 2.4, "room", "Top-down insert: highlighter over the chapter, CH 7-8-9 DONE", sfx=sx((0.1, "swish", -16), (0.8, "swish", -16), (1.5, "swish", -16), (2.0, "ding", -16))),
 S("g06", 2.2, "room", "The Doubt shrinks to cat-size, confused '?'", sfx=sx((0.3, "pop", -10))),
 S("g07", 4.0, "room", "Rainy night: HERO exhausted at the desk, still starts a 5:00 timer", say=("d19", 0.3), amb={"name": "rain", "gain": -22}),
 S("g08", 2.6, "room", "Calendar: no empty box; handwritten 'ZERO MAT HONE DO'", captions=False, sfx=sx((0.2, "impact", -10))),
 # H — Day 100
 S("h01", 2.4, "room", "Gold sticker 'DAY 100' slaps onto the calendar", **{"in": {"type": "flash", "dur": 0.3}}, sfx=sx((0.0, "impact", -6), (0.25, "shimmer", -12))),
 S("h02", 3.0, "mirror", "Mirror: HERO's reflection, calm and confident", amb={"name": "roomtone", "gain": -26}),
 S("h03", 3.0, "room", "The corner: a TINY Doubt squeaks", say=("d20", 0.4)),
 S("h04", 2.2, "room", "Close-up: HERO slowly smiles", sfx=sx((0.4, "shimmer", -14))),
 S("h05", 2.8, "room", "HERO crouches and answers the tiny Doubt", say=("d21", 0.3)),
 S("h06", 2.2, "room", "The Doubt unravels into pencil dust and sparkles", captions=False, sfx=sx((0.1, "freeze", -10), (0.4, "shimmer", -8)), bars="scope"),
 S("h07", 3.2, "door", "Sunrise through the open door: HERO walks out, sneakers on", sfx=sx((0.4, "footstep", -14), (1.0, "footstep", -14)), bars="scope"),
 # I — outside: the story leaves the room
 S("i01", 3.0, "street", "Sunrise street: he steps out and stretches, proud sparkle; label 'BAHAR CHALO'", **{"in": {"type": "flash", "dur": 0.35}}, amb={"name": "wind", "gain": -26}, sfx=sx((0.2, "whoosh", -14), (1.6, "shimmer", -16))),
 S("i02", 3.6, "street", "Tracking side shot: he runs down the street, Rohan sprints in and joins him — 'CHAL!'", bars="scope", amb={"name": "wind", "gain": -24}, sfx=sx((0.1, "whoosh", -12), (0.4, "footstep", -14), (0.7, "footstep", -14), (1.0, "footstep", -14), (1.3, "footstep", -14), (1.6, "footstep", -14), (1.9, "footstep", -14), (2.2, "footstep", -14), (2.4, "pop", -12), (2.5, "footstep", -14), (2.8, "footstep", -14), (3.1, "footstep", -14))),
 S("i03", 2.4, "street", "Ground-level: sneakers slap the road, dust, speed streaks", **{"in": {"type": "whip", "dur": 0.25}}, bars="scope", amb={"name": "wind", "gain": -22}, sfx=sx((0.0, "whoosh", -12), (0.15, "footstep", -10), (0.43, "footstep", -10), (0.71, "footstep", -10), (1.0, "footstep", -10), (1.28, "footstep", -10), (1.57, "footstep", -10), (1.85, "footstep", -10), (2.14, "footstep", -10))),
 S("i04", 3.8, "park", "Hilltop park at sunrise: CHAPAK! high-five, then both arms up to the sun", bars="scope", **{"in": {"type": "dip", "dur": 0.4}}, amb={"name": "wind", "gain": -26}, sfx=sx((0.82, "hit", -8), (0.85, "shimmer", -12), (2.0, "cheer", -20))),
 # END
 S("z01", 3.6, "end", "Black card: 'ROZ SHOW UP KARO.'", **{"in": {"type": "fade", "dur": 0.6}}, captions=False),
 S("z02", 3.2, "end", "Small: 'Comment mein likho: DAY 1'", **{"in": {"type": "fade", "dur": 0.4}}, captions=False),
]
MUSIC = [("a01", "calm", 0.3), ("b01", "hopeful", 0.5), ("c01", "mystery", 0.35), ("d03", "dark", 0.45), ("e01", "calm", 0.3),
         ("f02", "hopeful", 0.45), ("g03", "triumph", 0.6), ("g07", "sad", 0.3), ("h01", "triumph", 0.75), ("i01", "hopeful", 0.6), ("i02", "triumph", 0.85), ("z01", "calm", 0.35)]


def main():
    clips = json.load(open(os.path.join(DLG, "clips.json"))) if os.path.exists(os.path.join(DLG, "clips.json")) else {}
    shots, t = [], 0.0
    track = []
    for s in PLAN:
        s = dict(s); dur = s.pop("dur"); say = s.pop("say")
        if say:
            lid, off = say; c = clips.get(lid); need = off + (c["dur"] if c else 1.8) + 0.45
            dur = max(dur, need); s["say"] = lid
            if c: track.append((t + off, lid, c))
        s.update(start=round(t, 3), end=round(t + dur, 3)); s.setdefault("in", CUT); s.setdefault("bars", "none"); s.setdefault("sfx", []); s.setdefault("notes", "")
        s["line"] = clips[say[0]]["en"] if say and say[0] in clips else ""
        shots.append(s); t += dur
    total = round(t, 3)
    # dialogue track + words (each word keeps its line id so captions show whole lines)
    y = np.zeros(int(total * SR) + SR, np.float32); words = []
    for st, lid, c in track:
        a = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(DLG, f"{lid}.wav"), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, np.float32)
        i0 = int(st * SR); y[i0:i0 + len(a)] += a[: len(y) - i0]
        for w in c["words"]: words.append({"word": w["word"], "dev": w["dev"], "start": round(st + w["start"], 3), "end": round(st + w["end"], 3), "lid": lid, "who": c["who"]})
    y = y[: int(total * SR)]; peak = np.abs(y).max() or 1; y = y / peak * 0.89
    os.makedirs(os.path.join(P, "input"), exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "pcm_s16le", os.path.join(P, "input", "voiceover.wav")], input=y.tobytes(), check=True)
    json.dump({"source": "dialogue (VoiceStudio OmniVoice)", "words": words}, open(os.path.join(P, "timeline", "words.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    ids = [s["id"] for s in shots]; music = []
    for j, (sid, mood, inten) in enumerate(MUSIC):
        st = shots[ids.index(sid)]["start"]; music.append({"start": st, "mood": mood, "intensity": inten})
    for j, m in enumerate(music): m["end"] = music[j + 1]["start"] if j + 1 < len(music) else total
    json.dump({"title": "Roz Show Up Karo", "duration": total, "shots": shots, "music": music, "sfx": []}, open(os.path.join(HERE, "shots.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    cfg_p = os.path.join(P, "config.json"); cfg = json.load(open(cfg_p)); cfg.update(duration=total, bars="none", style="toon",
        captions=True, captionStyle={"mode": "line", "size": 62, "y": 995}, fadeIn=0.6, fadeOut=1.0)
    json.dump(cfg, open(cfg_p, "w"), indent=1)
    missing = [s["say"] for s in shots if s.get("say") and s["say"] not in clips]
    print(f"{len(shots)} shots, {total:.1f}s, {len(track)} lines placed, missing clips: {missing}")


if __name__ == "__main__":
    main()
