"""tools/tts_edge.py — build a voiceover + exact word timings from a line-by-line script with Edge neural TTS.

  python tools/tts_edge.py --script scripts_src/roz-show-up.json --out build_vo/roz-show-up

Script JSON: {voices:{name:{voice,rate,pitch,fx?}}, lead, lines:[{hi, en, voice?, pause}]}
  hi = text spoken (any language), en = caption text (same number of words, e.g. Hinglish romanisation).
  say = optional spoken text in another script (e.g. Urdu for the ur-IN/ur-PK voices); caption timings are then mapped by position.
Writes <out>/voiceover.wav and <out>/words.json ({words:[{word, dev, start, end}]}) for tools/parse_script.py.
Needs network access to speech.platform.bing.com (uses $HTTPS_PROXY if set).
"""
import argparse, asyncio, json, os, subprocess, sys
import numpy as np
import edge_tts

SR = 48000
FX = {"monster": "aresample=48000,asetrate=45120,aresample=48000,atempo=1.0638,aecho=0.8:0.6:70|140:0.35|0.18,lowpass=f=3800,volume=1.15",
      "kid": "aresample=48000,asetrate=51360,aresample=48000,atempo=0.9346,highpass=f=150",                       # child: formants up 7% (pitch comes from the TTS)
      "phone": "aresample=48000,highpass=f=330,lowpass=f=3300,acompressor=threshold=-20dB:ratio=4:makeup=4,volume=1.2",  # voice on a phone line
      "far": "aresample=48000,highpass=f=220,lowpass=f=5200,aecho=0.8:0.5:60|115:0.28|0.16",                     # calling from downstairs
      "inner": "aresample=48000,lowpass=f=7500,aecho=0.8:0.6:80|170:0.22|0.12"}                                  # inner voice / memory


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


def synth_cached(text, v, mp3, tag):
    cache = mp3[:-4] + ".json"; key = [text, v]
    cached = json.load(open(cache, encoding="utf-8")) if os.path.exists(cache) and os.path.exists(mp3) else None
    if cached and cached.get("key") == key:
        return [tuple(b) for b in cached["bounds"]]
    for attempt in range(8):
        try:
            bounds = asyncio.run(synth(text, v, mp3))
            json.dump({"key": key, "bounds": bounds}, open(cache, "w", encoding="utf-8"), ensure_ascii=False); return bounds
        except Exception as e:
            if attempt == 7: raise
            print("retry", tag, type(e).__name__, flush=True); import time; time.sleep(4 * (attempt + 1))


def load(mp3, v, bounds):
    audio = decode(mp3, FX.get(v.get("fx")))
    if bounds:  # trim trailing silence to last word + 0.22 s, leading to first word - 0.05 s
        head = max(0.0, bounds[0][0] - 0.05)
        tail = min(len(audio) / SR, bounds[-1][1] + 0.22 + (0.25 if v.get("fx") else 0))
        audio = audio[int(head * SR):int(tail * SR)]
        bounds = [(s - head, e - head, w) for s, e, w in bounds]
    return audio, bounds


def squeeze(audio, bounds, mx, toks=None):
    """Shorten silences between words longer than mx s (cut from the middle of the gap), shifting later timings.
    After a '...' token the gap may stay up to 0.55 s (dramatic beat)."""
    out, nb, shift, pos = [], [], 0.0, 0
    for k, (s0, e0, w) in enumerate(bounds):
        if k:
            pe = bounds[k - 1][1]; gap = s0 - pe; m = 0.55 if toks and toks[k - 1].endswith(("...", "…")) else mx
            if gap > m:
                cut = gap - m; a0 = int((pe + m / 2) * SR); a1 = int((pe + m / 2 + cut) * SR)
                out.append(audio[pos:a0]); pos = a1; shift += cut
        nb.append((s0 - shift, e0 - shift, w))
    out.append(audio[pos:])
    return np.concatenate(out), nb


def line_words(ln, i, bounds, t, dur):
    toks, dev = ln["en"].split(), ln["hi"].split(); out = []
    if len(bounds) == len(toks):
        for (s, e, _), w, h in zip(bounds, toks, dev):
            out.append({"word": w, "dev": h, "start": round(t + s, 3), "end": round(t + e, 3), "line": i})
    elif bounds:  # different word count (other script): map each caption word by its relative position in the line
        print(f"line {i + 1}: {len(bounds)} boundaries vs {len(toks)} caption words -> position-mapped timing")
        bl = [max(1, len(b[2])) for b in bounds]; bc = [sum(bl[:k]) for k in range(len(bl) + 1)]
        tl = [len(x.strip(".,!?…")) or 1 for x in toks]; tc = [sum(tl[:k]) for k in range(len(tl) + 1)]
        def at(f):  # fraction of the spoken characters -> time
            c = f * bc[-1]
            for k in range(len(bounds)):
                if c <= bc[k + 1] or k == len(bounds) - 1:
                    u = min(1.0, max(0.0, (c - bc[k]) / bl[k])); s0, e0 = bounds[k][0], bounds[k][1]
                    if u <= 0 and k: return bounds[k - 1][1] + (s0 - bounds[k - 1][1]) * 0.5 if c <= bc[k] else s0
                    return s0 + (e0 - s0) * u
        for k, (w, h) in enumerate(zip(toks, dev + [""] * len(toks))):
            s0, e0 = at(tc[k] / tc[-1]), at(tc[k + 1] / tc[-1])
            out.append({"word": w, "dev": h, "start": round(t + s0, 3), "end": round(t + max(s0 + 0.08, e0), 3), "line": i})
    else:
        print(f"line {i + 1}: no boundaries -> even timing")
        for k, (w, h) in enumerate(zip(toks, dev + [""] * len(toks))):
            out.append({"word": w, "dev": h, "start": round(t + dur * k / len(toks), 3), "end": round(t + dur * (k + 0.9) / len(toks), 3), "line": i})
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--script", required=True)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    d = json.load(open(a.script, encoding="utf-8"))
    os.makedirs(os.path.join(a.out, "lines"), exist_ok=True)
    pieces, words, t = [np.zeros(int(SR * d.get("lead", 0.5)), np.float32)], [], d.get("lead", 0.5)
    L = d["lines"]; vk = lambda ln: ln.get("voice", "narrator")
    # flow: consecutive lines of a voice with "flow" are spoken as one paragraph (natural sentence-to-sentence prosody);
    # a paragraph breaks at a voice change, a dramatic pause (>= flowBreak s), a per-line override or after flowMax lines
    groups, i = [], 0
    while i < len(L):
        g = [i]; v = d["voices"][vk(L[i])]
        if v.get("flow") and "say" not in L[i] and "rate" not in L[i]:
            while (i + 1 < len(L) and len(g) < d.get("flowMax", 4) and vk(L[i + 1]) == vk(L[i]) and "say" not in L[i + 1] and "rate" not in L[i + 1]
                   and L[i].get("pause", 0.5) < d.get("flowBreak", 0.3)):
                i += 1; g.append(i)
        groups.append(g); i += 1
    for g in groups:
        v = d["voices"][vk(L[g[0]])]
        if len(g) > 1:
            text = " ".join(L[k]["hi"] for k in g); mp3 = os.path.join(a.out, "lines", f"p{g[0] + 1:03d}-{g[-1] + 1:03d}.mp3")
            bounds = synth_cached(text, v, mp3, f"{g[0] + 1}-{g[-1] + 1}")
            n = [len(L[k]["hi"].split()) for k in g]
            if len(bounds) == sum(n) and all(len(L[k]["hi"].split()) == len(L[k]["en"].split()) for k in g):
                audio, bounds = load(mp3, v, bounds); audio, bounds = squeeze(audio, bounds, d.get("flowGap", 0.3), text.split()); j = 0
                for k, c in zip(g, n):
                    words += line_words(L[k], k, bounds[j:j + c], t, 0); j += c
                dur = len(audio) / SR; pause = L[g[-1]].get("pause", 0.5)
                pieces += [audio, np.zeros(int(SR * pause), np.float32)]; t += dur + pause
                continue
            print(f"lines {g[0] + 1}-{g[-1] + 1}: {len(bounds)} boundaries vs {sum(n)} words -> line by line")
        for i in g:
            ln = L[i]; v = d["voices"][vk(ln)]
            if "rate" in ln: v = dict(v, rate=ln["rate"])   # per-line pace override
            mp3 = os.path.join(a.out, "lines", f"{i + 1:03d}.mp3")
            bounds = synth_cached(ln.get("say", ln["hi"]), v, mp3, i + 1)
            audio, bounds = load(mp3, v, bounds); dur = len(audio) / SR
            words += line_words(ln, i, bounds, t, dur)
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
