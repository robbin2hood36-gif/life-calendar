"""tools/tts_edge.py — build a voiceover + exact word timings from a line-by-line script with Edge neural TTS.

  python tools/tts_edge.py --script scripts_src/roz-show-up.json --out build_vo/roz-show-up

Script JSON: {voices:{name:{voice,rate,pitch,fx?}}, lead, lines:[{hi, en, voice?, pause}]}
  hi = text spoken (any language), en = caption text (same number of words, e.g. Hinglish romanisation).
Writes <out>/voiceover.wav and <out>/words.json ({words:[{word, dev, start, end}]}) for tools/parse_script.py.
Needs network access to speech.platform.bing.com (uses $HTTPS_PROXY if set).
"""
import argparse, asyncio, json, os, subprocess, sys
import numpy as np
import edge_tts

SR = 48000
FX = {"monster": "aresample=48000,asetrate=45120,aresample=48000,atempo=1.0638,aecho=0.8:0.6:70|140:0.35|0.18,lowpass=f=3800,volume=1.15",
      "kid": "aresample=48000,asetrate=55200,aresample=48000,atempo=0.8696,highpass=f=170",                       # child: pitch + formants up 15%
      "phone": "aresample=48000,highpass=f=330,lowpass=f=3300,acompressor=threshold=-20dB:ratio=4:makeup=4,volume=1.2",  # voice on a phone line
      "far": "aresample=48000,highpass=f=220,lowpass=f=5200,aecho=0.8:0.5:60|115:0.28|0.16",                     # calling from downstairs
      "inner": "aresample=48000,lowpass=f=6500,aecho=0.8:0.7:90|190:0.34|0.2"}                                  # inner voice / memory


async def synth(text, v, path):
    kw = {"rate": v.get("rate", "+0%"), "pitch": v.get("pitch", "+0Hz"), "boundary": "WordBoundary"}
    if os.environ.get("HTTPS_PROXY"):
        kw["proxy"] = os.environ["HTTPS_PROXY"]
    c = edge_tts.Communicate(text, v["voice"], **kw)
    bounds = []
    with open(path, "wb") as f:
        async for ch in c.stream():
            if ch["type"] == "audio":
                f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                bounds.append((ch["offset"] / 1e7, (ch["offset"] + ch["duration"]) / 1e7, ch["text"]))
    return bounds


def decode(path, fx=None):
    cmd = ["ffmpeg", "-v", "error", "-i", path]
    if fx:
        cmd += ["-af", fx]
    cmd += ["-f", "f32le", "-ac", "1", "-ar", str(SR), "-"]
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, dtype=np.float32).copy()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--script", required=True)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    d = json.load(open(a.script, encoding="utf-8"))
    os.makedirs(os.path.join(a.out, "lines"), exist_ok=True)
    pieces, words, t = [np.zeros(int(SR * d.get("lead", 0.5)), np.float32)], [], d.get("lead", 0.5)
    for i, ln in enumerate(d["lines"]):
        v = d["voices"][ln.get("voice", "narrator")]
        mp3 = os.path.join(a.out, "lines", f"{i + 1:03d}.mp3")
        cache = mp3[:-4] + ".json"; key = [ln["hi"], v]
        cached = json.load(open(cache, encoding="utf-8")) if os.path.exists(cache) and os.path.exists(mp3) else None
        for attempt in range(4):
            if cached and cached.get("key") == key:
                bounds = [tuple(b) for b in cached["bounds"]]; break
            try:
                bounds = asyncio.run(synth(ln["hi"], v, mp3))
                json.dump({"key": key, "bounds": bounds}, open(cache, "w", encoding="utf-8"), ensure_ascii=False); break
            except Exception as e:
                if attempt == 3: raise
                print("retry", i + 1, e)
        audio = decode(mp3, FX.get(v.get("fx")))
        if bounds:  # trim trailing silence to last word + 0.22 s, leading to first word - 0.05 s
            head = max(0.0, bounds[0][0] - 0.05)
            tail = min(len(audio) / SR, bounds[-1][1] + 0.22 + (0.25 if v.get("fx") else 0))
            audio = audio[int(head * SR):int(tail * SR)]
            bounds = [(s - head, e - head, w) for s, e, w in bounds]
        toks, dev = ln["en"].split(), ln["hi"].split()
        dur = len(audio) / SR
        if len(bounds) == len(toks):
            for (s, e, _), w, h in zip(bounds, toks, dev):
                words.append({"word": w, "dev": h, "start": round(t + s, 3), "end": round(t + e, 3), "line": i})
        else:  # fall back to length-weighted spread across the spoken part
            print(f"line {i + 1}: {len(bounds)} boundaries vs {len(toks)} caption words -> proportional timing")
            s0, s1 = (bounds[0][0], bounds[-1][1]) if bounds else (0, dur)
            wts = [len(x) + 2 for x in toks]; acc = s0
            for w, h, wt in zip(toks, dev, wts):
                dd = (s1 - s0) * wt / sum(wts)
                words.append({"word": w, "dev": h, "start": round(t + acc, 3), "end": round(t + acc + dd * 0.92, 3), "line": i}); acc += dd
        pieces += [audio, np.zeros(int(SR * ln.get("pause", 0.5)), np.float32)]
        t += dur + ln.get("pause", 0.5)
    pieces.append(np.zeros(int(SR * 0.8), np.float32))
    y = np.concatenate(pieces)
    y = y / max(1e-6, np.abs(y).max()) * 0.89
    wav = os.path.join(a.out, "voiceover.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-i", "-", "-c:a", "pcm_s16le", wav], input=y.tobytes(), check=True)
    json.dump({"words": words}, open(os.path.join(a.out, "words.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"voiceover {len(y) / SR:.1f}s, {len(words)} words -> {a.out}")


if __name__ == "__main__":
    main()
