#!/usr/bin/env python3
"""place_lines.py: put each spoken line (its own audio clip) at its time and write one voice track.

  python place_lines.py --project aitrends-2d-studio/projects/<slug>

Reads <project>/story/voice.json:
  {"lines": [{"id": "l1", "who": "parchhai", "at": 4.6, "text": "Kal se pakka...", "say": "कल से पक्का...",
              "clip": "audio/lines/l1.wav"}]}
  at   = second in the video where the line starts
  clip = path relative to the project (default audio/lines/<id>.wav, or .mp3/.m4a/.ogg with the same name)
Writes <project>/input/voiceover.wav (48 kHz mono, full video length) and sets config.json "voiceover" to it,
so aitrends-2d-studio/audio/mix.py can duck music under the lines. Silence everywhere else (no narrator).
"""
import argparse, json, os, subprocess, sys
import numpy as np

SR = 48000


def decode(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)


def find_clip(P, line):
    if line.get("clip"):
        return os.path.join(P, line["clip"])
    for ext in (".wav", ".mp3", ".m4a", ".ogg", ".flac"):
        p = os.path.join(P, "audio", "lines", line["id"] + ext)
        if os.path.exists(p):
            return p
    return os.path.join(P, "audio", "lines", line["id"] + ".wav")


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--project", required=True); ap.add_argument("--out", default="input/voiceover.wav")
    a = ap.parse_args(); P = a.project
    cfg_path = os.path.join(P, "config.json"); cfg = json.load(open(cfg_path, encoding="utf-8"))
    story = json.load(open(os.path.join(P, "story", "shots.json"), encoding="utf-8"))
    total = float(story.get("duration") or cfg.get("duration") or story["shots"][-1]["end"])
    lines = sorted(json.load(open(os.path.join(P, "story", "voice.json"), encoding="utf-8"))["lines"], key=lambda l: l["at"])
    track = np.zeros(int(total * SR) + SR, np.float32); missing = []; prev_end = -1
    for i, l in enumerate(lines):
        clip = find_clip(P, l)
        if not os.path.exists(clip):
            missing.append(f'{l["id"]} ({l.get("who", "?")}: {l.get("text", "")}) -> {os.path.relpath(clip, P)}'); continue
        x = decode(clip); s = int(l["at"] * SR); e = s + len(x); dur = len(x) / SR
        if l["at"] < prev_end:
            print(f'warning: {l["id"]} starts at {l["at"]:.2f}s but the previous line runs to {prev_end:.2f}s')
        nxt = lines[i + 1]["at"] if i + 1 < len(lines) else total
        if l["at"] + dur > nxt + 0.05:
            print(f'warning: {l["id"]} is {dur:.2f}s long and runs past {nxt:.2f}s (next line or video end): trim it or move "at"')
        if e > len(track):
            track = np.concatenate([track, np.zeros(e - len(track), np.float32)])
        track[s:e] += x; prev_end = l["at"] + dur
        print(f'{l["id"]:>5}  {l["at"]:6.2f}s  {dur:5.2f}s  {l.get("who", ""):<10} {l.get("text", "")}')
    if missing:
        print("missing clips (record or generate these, then run again):\n  " + "\n  ".join(missing)); sys.exit(1)
    track = track[: int(total * SR)]
    peak = float(np.abs(track).max() or 1)
    if peak > 0.98:
        track = track / peak * 0.98
    out = os.path.join(P, a.out); os.makedirs(os.path.dirname(out), exist_ok=True)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "pcm_s16le", out], input=track.tobytes(), check=True)
    cfg["voiceover"] = a.out; json.dump(cfg, open(cfg_path, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print(f"wrote {out} ({total:.1f}s, {len(lines)} line(s)); config.voiceover = {a.out}")


if __name__ == "__main__":
    main()
