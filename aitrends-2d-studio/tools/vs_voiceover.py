"""tools/vs_voiceover.py — Hindi voiceover with VoiceStudio's OmniVoice engine (local, CPU ok).

  /home/user/vs-venv/bin/python tools/vs_voiceover.py --script scripts_src/roz-show-up.json --out build_vo/roz-show-up-vs

Per voice: a designed reference clip (instruct + seed), then every line is CLONED from that
reference so the timbre stays identical for the whole video. Lines are split at "..." for
natural pauses. Each chunk is checked with Whisper; poor takes are re-generated with a new seed.
Writes <out>/voiceover.wav + <out>/words.json ({words:[{word, dev, start, end}]}).
"""
import argparse, difflib, json, os, re, subprocess, sys
import numpy as np, torch
VS = os.environ.get("VOICESTUDIO_DIR", "/home/user/debpalash/voicestudio")
sys.path.insert(0, VS)
from omnivoice.models.omnivoice import OmniVoice

SR = 24000
FX = {"monster": "asetrate=24000*0.96,aresample=24000,atempo=1.0417,aecho=0.8:0.55:70|140:0.3|0.15,lowpass=f=4200"}


def trim(a, thr_db=-38, pad=0.06):
    fr = int(0.02 * SR); n = len(a) // fr
    if n < 2: return a
    rms = np.sqrt((a[:n * fr].reshape(n, fr) ** 2).mean(1) + 1e-12)
    on = np.where(20 * np.log10(rms / (rms.max() + 1e-9)) > thr_db)[0]
    if not len(on): return a
    s, e = max(0, on[0] * fr - int(pad * SR)), min(len(a), (on[-1] + 1) * fr + int(pad * SR * 2))
    return a[s:e]


def fx(a, name):
    if not name: return a
    p = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", FX[name], "-f", "f32le", "-ar", str(SR), "-ac", "1", "-"],
                       input=a.astype(np.float32).tobytes(), capture_output=True, check=True)
    return np.frombuffer(p.stdout, np.float32).copy()


def norm(s): return re.sub(r"[^\w]", "", s.replace("़", ""))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--script", required=True); ap.add_argument("--out", required=True)
    ap.add_argument("--steps", type=int, default=32); ap.add_argument("--min-sim", type=float, default=0.72)
    a = ap.parse_args()
    d = json.load(open(a.script, encoding="utf-8")); os.makedirs(os.path.join(a.out, "chunks"), exist_ok=True)
    torch.set_num_threads(os.cpu_count() or 4)
    m = OmniVoice.from_pretrained("k2-fsa/OmniVoice", device_map="cpu", dtype=torch.float32, allow_tokenizer_fallback=True)
    from faster_whisper import WhisperModel
    asr = WhisperModel("small", device="cpu", compute_type="int8")
    def hear(x):
        y = np.interp(np.arange(0, len(x), SR / 16000), np.arange(len(x)), x).astype(np.float32)
        return " ".join(s.text for s in asr.transcribe(y, language="hi", beam_size=3)[0])
    vs = d["vs_voices"]; refs = {}
    for name, v in vs.items():  # 1) designed reference clip per voice
        path = os.path.join(a.out, f"ref_{name}.wav")
        if not os.path.exists(path):
            torch.manual_seed(v.get("seed", 1))
            x = m.generate(text=v["ref_text"], language="hi", instruct=v["instruct"], num_step=a.steps, speed=v.get("speed", 1.0))[0]
            x = trim(np.asarray(x).reshape(-1)); subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", path], input=x.astype(np.float32).tobytes(), check=True)
        refs[name] = path; print("ref", name, "->", hear(trim(np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",path,"-f","f32le","-ac","1","-ar",str(SR),"-"],capture_output=True).stdout,np.float32))), flush=True)
    pieces, words, t = [np.zeros(int(SR * d.get("lead", 0.5)), np.float32)], [], d.get("lead", 0.5)
    for i, ln in enumerate(d["lines"]):
        vname = ln.get("voice", "narrator"); v = vs[vname]
        hs, es = [c.strip() for c in ln["hi"].split("...") if c.strip()], [c.strip() for c in ln["en"].split("...") if c.strip()]
        if len(hs) != len(es) or any(len(h.split()) != len(e.split()) for h, e in zip(hs, es)):
            hs, es = [ln["hi"].replace("...", ",")], [ln["en"]]
        for k, (h, e) in enumerate(zip(hs, es)):
            cache = os.path.join(a.out, "chunks", f"{i + 1:03d}_{k}.npy")
            if os.path.exists(cache):
                x = np.load(cache)
            else:
                best = (-1, None)
                for attempt in range(3):
                    torch.manual_seed(1000 * i + 10 * k + attempt)
                    x = m.generate(text=h, language="hi", ref_audio=refs[vname], ref_text=v["ref_text"], num_step=a.steps, speed=v.get("speed", 1.0))[0]
                    x = trim(np.asarray(x, dtype=np.float32).reshape(-1)); heard = hear(x)
                    sim = difflib.SequenceMatcher(None, norm(h), norm(heard)).ratio()
                    print(f"line {i + 1}.{k} try {attempt} sim {sim:.2f} | {heard.strip()}", flush=True)
                    if sim > best[0]: best = (sim, x)
                    if sim >= a.min_sim: break
                x = best[1]; np.save(cache, x)
            x = fx(x, v.get("fx")); x = trim(x, pad=0.05)
            dur = len(x) / SR; toks, dev = e.split(), h.split()
            s0, s1 = 0.06, max(0.2, dur - 0.1); wts = [len(norm(w)) + 1.5 for w in dev]; acc = s0
            for w, hh, wt in zip(toks, dev, wts):
                dd = (s1 - s0) * wt / sum(wts)
                words.append({"word": w, "dev": hh, "start": round(t + acc, 3), "end": round(t + acc + dd * 0.94, 3), "line": i}); acc += dd
            gap = 0.42 if k < len(hs) - 1 else ln.get("pause", 0.5)
            pieces += [x, np.zeros(int(SR * gap), np.float32)]; t += dur + gap
    pieces.append(np.zeros(int(SR * 0.8), np.float32))
    y = np.concatenate(pieces); y = y / max(1e-6, np.abs(y).max()) * 0.89
    wav = os.path.join(a.out, "voiceover.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", "highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=10:release=120", "-ar", "48000", "-c:a", "pcm_s16le", wav], input=y.astype(np.float32).tobytes(), check=True)
    json.dump({"words": words}, open(os.path.join(a.out, "words.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"voiceover {len(y) / SR:.1f}s, {len(words)} words -> {a.out}")


if __name__ == "__main__":
    main()
