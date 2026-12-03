import sys, subprocess, numpy as np
def load(f):
    return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f,"-f","f32le","-ac","1","-ar","16000","-"],capture_output=True,check=True).stdout,dtype=np.float32).copy()
from faster_whisper import WhisperModel
m = WhisperModel(sys.argv[1], device="cpu", compute_type="int8")
for f in sys.argv[2:]:
    segs, info = m.transcribe(load(f), language="hi", beam_size=5)
    print(f, "|", " ".join(s.text.strip() for s in segs), flush=True)
