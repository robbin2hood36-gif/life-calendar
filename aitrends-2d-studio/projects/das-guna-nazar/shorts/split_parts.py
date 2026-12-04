"""Usage: python3 projects/das-guna-nazar/shorts/split_parts.py  (after audio/mix.py wrote out/Das_Guna_Nazar.mp4)
Cut the full 9:16 master into four <3-min Shorts/Reels parts at story breaks (narration untouched):
0.25 s lead-in freeze, PART n/3 pill, and a 2.2 s 'next part' end card with a stinger on parts 1-2."""
import os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', '..', 'audio'))
import numpy as np
import sfx as SFX
from dsp import SR, write_wav

P = os.path.normpath(os.path.join(HERE, '..'))
SRC, PARTS = f'{P}/out/Das_Guna_Nazar.mp4', f'{P}/build/parts'
os.makedirs(PARTS, exist_ok=True)
import json
SH = json.load(open(f'{P}/story/shots.json', encoding='utf-8')); IDX = {x['id']: x for x in SH['shots']}
def brk(sid):  # cut in the pause before shot sid: previous part ends a hair earlier, the next one starts on sid
    s0 = IDX[sid]['start']; return s0 - 0.08, s0
# story breaks (each in a pause):  1 | "Lekin asli problem..."   2 | "Dussehra. Shaam ke..."   3 | "Tum use utha lete ho."   4
BREAKS = ['h01', 'k01', 'k33']; N = len(BREAKS) + 1
cs = [brk(sid) for sid in BREAKS]
CUTS = [(0.0, cs[0][0])] + [(cs[k][1], cs[k + 1][0]) for k in range(len(cs) - 1)] + [(cs[-1][1], SH['duration'])]
BLACK = {i + 2: IDX[sid]['start'] + IDX[sid]['in'].get('dur', 0.5) / 2 for i, sid in enumerate(BREAKS) if IDX[sid]['in']['type'] in ('dip', 'dipWhite')}   # dips: hide the out-going shot's last frames
subprocess.run(['node', os.path.join(HERE, 'overlays.mjs'), PARTS, str(N)], check=True)
for i, (a, b) in enumerate(CUTS, 1): assert b - a + 2.5 < 180, f'part {i} is {b - a:.1f}s: over the 3-min Shorts/Reels limit'
LEAD, END = 0.25, 2.2
st = SFX.make('stinger', dur=3.0, seed=16)[: int(END * SR)]
st = st / (np.abs(st).max() + 1e-9) * 0.5; f = int(0.6 * SR); st[-f:] *= np.linspace(1, 0, f)[:, None]
write_wav(f'{PARTS}/stinger.wav', st)
for i, (a, b) in enumerate(CUTS, 1):
    dur, last = b - a, i == len(CUTS)
    out = f'{P}/out/Das_Guna_Nazar_Part{i}_of_{N}.mp4'
    cmd = ['ffmpeg', '-y', '-v', 'error', '-ss', f'{a:.3f}', '-to', f'{b:.3f}', '-i', SRC, '-loop', '1', '-i', f'{PARTS}/pill{i}.png']
    if not last: cmd += ['-loop', '1', '-i', f'{PARTS}/end{i}.png', '-i', f'{PARTS}/stinger.wav']
    lead = 0 if i == 1 else LEAD
    tail = 0 if last else END
    total = lead + dur + tail
    bk = f",drawbox=x=0:y=0:w=1080:h=1920:color=black:t=fill:enable='lt(t,{lead + BLACK[i] - a:.3f})'" if i in BLACK else ''
    v = f"[0:v]tpad=start_duration={lead}:start_mode=clone:stop_duration={tail}:stop_mode=clone,setpts=PTS-STARTPTS{bk}[b];"
    v += f"[1:v]format=rgba,fade=in:st=0:d=0.4:alpha=1[pl];[b][pl]overlay=0:0:shortest=0:enable='lte(t,{total - 0.05})'[v1];"
    if not last:
        t0 = lead + dur
        v += f"[2:v]format=rgba,fade=in:st={t0}:d=0.3:alpha=1[ec];[v1][ec]overlay=0:0:enable='gte(t,{t0})'[v];"
        ms = int(lead * 1000)
        au = (f"[0:a]asetpts=PTS-STARTPTS,afade=t=in:d=0.04,afade=t=out:st={max(0, dur - 0.5):.3f}:d=0.5,adelay={ms}|{ms},apad=whole_dur={total:.3f}[va];"
              f"[3:a]adelay={int(t0 * 1000)}|{int(t0 * 1000)},apad=whole_dur={total:.3f}[sa];[va][sa]amix=inputs=2:normalize=0,atrim=0:{total:.3f}[a]")
    else:
        v = v.replace('[v1];', '[v];'); ms = int(lead * 1000)
        au = f"[0:a]asetpts=PTS-STARTPTS,afade=t=in:d=0.04,adelay={ms}|{ms},apad=whole_dur={total:.3f},atrim=0:{total:.3f}[a]"
    cmd += ['-filter_complex', v + au, '-map', '[v]', '-map', '[a]', '-t', f'{total:.3f}', '-r', '24',
            '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-profile:v', 'high',
            '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', out]
    subprocess.run(cmd, check=True); print(f'part {i}: {total:.2f}s -> {out}', flush=True)
