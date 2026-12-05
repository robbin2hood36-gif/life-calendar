#!/usr/bin/env python3
"""new_episode.py: create a new episode project in the aitrends-2d-studio engine, already set up for this series.

  python new_episode.py --slug s01-kal-snooze --format short --title "Meri parchhai mujhe gym nahi jaane deti" [--duration 40]
  python new_episode.py --slug l01-din-1 --format long --title "DIN 1 (47vi baar)" --duration 420 [--res 1080p]

short = 9:16, 1080x1920, 24 fps.  long = 16:9, 720p by default (small files, like the reference), 24 fps.
Style: nightink (no grain, so files stay small). Shots import the shared series library from projects/mkm/scenes/lib/.
Creates: config.json, story/shots.json (one starter shot), story/voice.json, story/script.md, story/scenes.md,
timeline/words.json, scenes/shots/ep.js (starter code), audio/lines/ (put one clip per spoken line here).
"""
import argparse, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
TEMPLATE = os.path.join(HERE, "..", "templates", "ep.js")


def find_studio():
    d = os.getcwd()
    for _ in range(6):
        for cand in (d, os.path.join(d, "aitrends-2d-studio")):
            if os.path.exists(os.path.join(cand, "render.mjs")) and os.path.isdir(os.path.join(cand, "projects", "mkm")):
                return cand
        d = os.path.dirname(d)
    sys.exit("could not find aitrends-2d-studio (with projects/mkm) from here: run this inside the life-calendar repo")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--slug", required=True); ap.add_argument("--format", choices=["short", "long"], required=True)
    ap.add_argument("--title", required=True); ap.add_argument("--duration", type=float); ap.add_argument("--res")
    a = ap.parse_args()
    studio = find_studio(); P = os.path.join(studio, "projects", a.slug)
    if os.path.exists(P):
        sys.exit(f"{P} already exists: pick another --slug or work in that project")
    short = a.format == "short"; dur = a.duration or (40 if short else 420)
    for d in ("story", "timeline", "scenes/shots", "audio/lines", "input"):
        os.makedirs(os.path.join(P, d), exist_ok=True)
    cfg = {"title": a.title, "aspect": "9:16" if short else "16:9", "resolution": a.res or ("1080p" if short else "720p"), "fps": 24,
           "style": "nightink", "voiceover": None, "script": None, "duration": dur, "captions": False, "bars": "none",
           "fadeIn": 0, "fadeOut": 0.4 if short else 1.0, "music": {"enabled": True, "gainDb": -18}, "sfx": {"enabled": True, "gainDb": -6}, "loudness": -14}
    json.dump(cfg, open(os.path.join(P, "config.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    shots = {"title": a.title, "duration": dur, "shots": [{"id": "s01", "set": "bedroom-night", "scene": "starter", "start": 0, "end": dur,
             "in": {"type": "cut"}, "bars": "none", "sfx": [], "notes": "replace with the shot list from story/scenes.md", "line": ""}]}
    json.dump(shots, open(os.path.join(P, "story", "shots.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    json.dump({"lines": []}, open(os.path.join(P, "story", "voice.json"), "w", encoding="utf-8"), indent=1)
    json.dump({"words": []}, open(os.path.join(P, "timeline", "words.json"), "w", encoding="utf-8"))
    for name, head in (("script.md", "Script"), ("scenes.md", "Scenes and animation")):
        open(os.path.join(P, "story", name), "w", encoding="utf-8").write(f"# {a.title}: {head}\n\n(fill in with the master prompt)\n")
    lay = "L916" if short else "L169"
    code = open(TEMPLATE, encoding="utf-8").read().replace("__SLUG__", a.slug).replace("__LAYOUT__", lay)
    open(os.path.join(P, "scenes", "shots", "ep.js"), "w", encoding="utf-8").write(code)
    print(f"created {P}\n  {cfg['aspect']} {cfg['resolution']} {dur}s, style nightink\n  next: write story/script.md, story/scenes.md, then the shots in scenes/shots/ep.js")


if __name__ == "__main__":
    main()
