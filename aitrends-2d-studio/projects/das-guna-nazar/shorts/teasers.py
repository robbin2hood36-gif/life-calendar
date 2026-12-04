"""Usage: python3 projects/das-guna-nazar/shorts/teasers.py  (after audio/mix.py wrote out/Das_Guna_Nazar.mp4)
Cut two stand-alone teaser clips for Reels/Shorts from the full 9:16 master (narration untouched), each ending on a
2.2 s 'POORI KAHANI DEKHO - PART 1 SE' card with a stinger:
  Clip_Cricket_Archery  ~60 s  cricket ground -> moon -> archery -> "Lekin asli problem... yahin se shuru hoti hai."
  Clip_Mela_Chhutki     ~90 s  Dussehra mela: Chhutki gets lost ... "Bhaiya! Main ruki rahi! Do baar hilaaya!"
"""
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', '..', 'audio'))
import numpy as np
import sfx as SFX
from dsp import SR, write_wav

P = os.path.normpath(os.path.join(HERE, '..'))
SRC, PARTS = f'{P}/out/Das_Guna_Nazar.mp4', f'{P}/build/parts'
os.makedirs(PARTS, exist_ok=True)
subprocess.run(['node', os.path.join(HERE, 'overlays.mjs'), PARTS], check=True)
SH = json.load(open(f'{P}/story/shots.json', encoding='utf-8')); S = SH['shots']; IDX = {x['id']: x for x in S}
END = 2.2
st = SFX.make('stinger', dur=3.0, seed=16)[: int(END * SR)]
st = st / (np.abs(st).max() + 1e-9) * 0.5; f = int(0.6 * SR); st[-f:] *= np.linspace(1, 0, f)[:, None]
write_wav(f'{PARTS}/stinger.wav', st)

CLIPS = [('Clip_Cricket_Archery', 'e01', 'h02'),   # "Cricket ground." ... "Lekin asli problem... yahin se shuru hoti hai."
         ('Clip_Mela_Chhutki', 'k01', 'k33')]      # "Dussehra. Shaam ke chhe bajkar twenty minute." ... "Bhaiya! Main ruki rahi! Do baar hilaaya!"
for name, sid, eid in CLIPS:
    s0 = IDX[sid]; a, b = s0['start'], IDX[eid]['start'] - 0.08
    tr = s0['in'].get('dur', 0.5) if s0['in']['type'] != 'cut' else 0.0   # skip the incoming transition: freeze its first clean frame
    dur = b - a; total = dur + END; out = f'{P}/out/{name}.mp4'
    v = (f"[0:v]trim=start={a + tr:.3f}:end={b:.3f},setpts=PTS-STARTPTS,tpad=start_duration={tr:.3f}:start_mode=clone:stop_duration={END}:stop_mode=clone[b];"
         f"[1:v]format=rgba,fade=in:st={dur:.3f}:d=0.3:alpha=1[ec];[b][ec]overlay=0:0:enable='gte(t,{dur:.3f})'[v];")
    au = (f"[0:a]atrim=start={a:.3f}:end={b:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.04,afade=t=out:st={max(0, dur - 0.5):.3f}:d=0.5,apad=whole_dur={total:.3f}[va];"
          f"[2:a]adelay={int(dur * 1000)}|{int(dur * 1000)},apad=whole_dur={total:.3f}[sa];[va][sa]amix=inputs=2:normalize=0,atrim=0:{total:.3f}[a]")
    cmd = ['ffmpeg', '-y', '-v', 'error', '-i', SRC, '-loop', '1', '-i', f'{PARTS}/endc.png', '-i', f'{PARTS}/stinger.wav',
           '-filter_complex', v + au, '-map', '[v]', '-map', '[a]', '-t', f'{total:.3f}', '-r', '24',
           '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-profile:v', 'high',
           '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', out]
    subprocess.run(cmd, check=True); print(f'{name}: {sid}..{eid} {total:.1f}s -> {out}', flush=True)
