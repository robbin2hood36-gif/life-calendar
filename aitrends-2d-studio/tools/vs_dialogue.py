"""tools/vs_dialogue.py — render each dialogue line to its own clip with VoiceStudio (OmniVoice).

  /home/user/vs-venv/bin/python tools/vs_dialogue.py --script scripts_src/roz-film-dialogue.json --out projects/<slug>/audio/dialogue

Voices either clone an existing reference clip ("ref" + "ref_text") or are designed first ("instruct" + "seed").
Chunks split at "..." get a short natural pause. Every chunk is checked with Whisper and retried if unclear.
Writes <out>/<id>.wav (48 kHz mono) and <out>/clips.json {id: {who, dur, words:[{word, dev, start, end}]}}.
"""
import argparse, difflib, json, os, re, subprocess, sys
import numpy as np, torch
sys.path.insert(0, os.environ.get("VOICESTUDIO_DIR", "/home/user/debpalash/voicestudio"))
from omnivoice.models.omnivoice import OmniVoice
SR = 24000
# doubt: formants and pitch down ~7 semitones, plus an octave-down layer underneath for a deep, chesty growl
FX = {"doubt": "asplit=2[m][s];[m]asetrate=24000*0.66,aresample=24000,atempo=1.418[m1];[s]asetrate=24000*0.33,aresample=24000,atempo=1.418,atempo=2.0,lowpass=f=900[s1];"
               "[m1][s1]amix=inputs=2:weights=1 0.4:normalize=0,bass=g=9:f=100,equalizer=f=2500:t=q:w=1:g=3,aecho=0.8:0.6:70|140:0.3|0.15,lowpass=f=3400,alimiter=limit=0.9",
      "tiny": "asetrate=24000*1.45,aresample=24000,atempo=0.85,highpass=f=300,aecho=0.6:0.4:30:0.2"}


def trim(a, thr_db=-38, pad=0.05):
    fr = int(0.02 * SR); n = len(a) // fr
    if n < 2: return a
    rms = np.sqrt((a[:n * fr].reshape(n, fr) ** 2).mean(1) + 1e-12)
    on = np.where(20 * np.log10(rms / (rms.max() + 1e-9)) > thr_db)[0]
    if not len(on): return a
    return a[max(0, on[0] * fr - int(pad * SR)): min(len(a), (on[-1] + 1) * fr + int(pad * SR * 2))]


def ff(a, filt, out=None):
    cmd = ["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-"] + (["-af", filt] if filt else [])
    if out: subprocess.run(cmd + ["-ar", "48000", "-c:a", "pcm_s16le", "-y", out], input=a.astype(np.float32).tobytes(), check=True); return None
    return np.frombuffer(subprocess.run(cmd + ["-f", "f32le", "-ar", str(SR), "-ac", "1", "-"], input=a.astype(np.float32).tobytes(), capture_output=True, check=True).stdout, np.float32).copy()


def norm(s): return re.sub(r"[^\w]", "", s.replace("़", ""))


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--script", required=True); ap.add_argument("--out", required=True)
    ap.add_argument("--steps", type=int, default=32); ap.add_argument("--only", default="")
    a = ap.parse_args(); d = json.load(open(a.script, encoding="utf-8")); os.makedirs(os.path.join(a.out, "cache"), exist_ok=True)
    torch.set_num_threads(os.cpu_count() or 4)
    m = OmniVoice.from_pretrained("k2-fsa/OmniVoice", device_map="cpu", dtype=torch.float32, allow_tokenizer_fallback=True)
    from faster_whisper import WhisperModel
    asr = WhisperModel("small", device="cpu", compute_type="int8")
    hear = lambda x: " ".join(s.text for s in asr.transcribe(np.interp(np.arange(0, len(x), SR / 16000), np.arange(len(x)), x).astype(np.float32), language="hi", beam_size=3)[0])
    refs = {}
    for name, v in d["voices"].items():
        if v.get("ref"): refs[name] = v["ref"]; continue
        path = os.path.join(a.out, f"ref_{name}.wav")
        if not os.path.exists(path):
            torch.manual_seed(v.get("seed", 1))
            x = trim(np.asarray(m.generate(text=v["ref_text"], language="hi", instruct=v["instruct"], num_step=a.steps, speed=v.get("speed", 1.0))[0], np.float32).reshape(-1))
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", path], input=x.tobytes(), check=True)
            print("designed", name, "->", hear(x), flush=True)
        refs[name] = path
    meta_p = os.path.join(a.out, "clips.json"); meta = json.load(open(meta_p)) if os.path.exists(meta_p) else {}
    only = set(a.only.split(",")) if a.only else None
    for lid, ln in d["lines"].items():
        if only and lid not in only: continue
        v = d["voices"][ln["who"]]
        hs = [c.strip() for c in ln["hi"].split("...") if c.strip()]; es = [c.strip() for c in ln["en"].split("...") if c.strip()]
        parts, words, t = [], [], 0.0
        for k, (h, e) in enumerate(zip(hs, es)):
            cache = os.path.join(a.out, "cache", f"{lid}_{k}.npy")
            if os.path.exists(cache): x = np.load(cache)
            else:
                best = (-1, None)
                for att in range(3):
                    torch.manual_seed(97 * int(lid[1:]) + 7 * k + att)
                    x = trim(np.asarray(m.generate(text=h, language="hi", ref_audio=refs[ln["who"]], ref_text=v["ref_text"], num_step=a.steps, speed=v.get("speed", 1.0))[0], np.float32).reshape(-1))
                    heard = hear(x); sim = difflib.SequenceMatcher(None, norm(h), norm(heard)).ratio()
                    print(f"{lid}.{k} try {att} sim {sim:.2f} | {heard.strip()}", flush=True)
                    if sim > best[0]: best = (sim, x)
                    if sim >= 0.72: break
                x = best[1]; np.save(cache, x)
            if v.get("fx"): x = trim(ff(x, FX[v["fx"]]), pad=0.04)
            dur = len(x) / SR; dev, toks = h.split(), e.split(); wts = [len(norm(w)) + 1.5 for w in dev]; acc = 0.05; span = max(0.2, dur - 0.12)
            for w, hh, wt in zip(toks, dev, wts):
                dd = span * wt / sum(wts); words.append({"word": w, "dev": hh, "start": round(t + acc, 3), "end": round(t + acc + dd * 0.94, 3)}); acc += dd
            parts.append(x); t += dur
            if k < len(hs) - 1: parts.append(np.zeros(int(SR * 0.38), np.float32)); t += 0.38
        y = np.concatenate(parts); ff(y, "highpass=f=70", os.path.join(a.out, f"{lid}.wav"))
        meta[lid] = {"who": ln["who"], "dur": round(len(y) / SR, 3), "words": words, "en": ln["en"]}
        json.dump(meta, open(meta_p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        print("clip", lid, round(len(y) / SR, 2), "s", flush=True)
    print("DONE", len(meta), "clips")


if __name__ == "__main__":
    main()
