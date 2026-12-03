"""story/short.py — build the 9:16 YouTube Short from the roz-film shots (same scenes, vertical virtual camera).
   python3 projects/roz-short/story/short.py
Re-times the chosen shots, slices the film's dialogue track, remaps words and writes config/shots/words/voiceover."""
import json, os, subprocess, copy
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); P = os.path.dirname(HERE); FILM = os.path.join(P, '..', 'roz-film')
# (shot id, trim_to_seconds or None, stage)
PICK = [
 ('d07', None, {'cx': 960}),                       # hook: TUMSE NAHI HOGA
 ('a03', None, {'cx': 960}),
 ('b02', None, {'cx': [720, 780]}),
 ('b04', None, {'cx': 980, 'z': 0.92}),
 ('c01', 1.6, {'cx': 960}),
 ('c05', None, {'cx': [560, 640], 'z': 0.92}),
 ('c07', None, {'cx': [880, 800], 'z': 0.88}),
 ('d08', None, {'cx': 960}),
 ('e04', None, {'cx': [1000, 1060], 'z': 1.12, 'cy': 570}),
 ('e05', None, {'cx': 960, 'z': 1.12, 'cy': 570}),
 ('f01', None, {'cx': 840, 'z': 0.85}),
 ('f02', None, {'cx': 960}),
 ('f04', None, {'cx': 960}),
 ('g02', None, {'cx': 960, 'z': 0.88}),
 ('g03', None, {'cx': 950, 'z': 0.72}),
 ('h01', None, {'cx': 958, 'z': 0.72}),
 ('h05', None, {'cx': [330, 360]}),
 ('h06', None, {'cx': 960}),
 ('z01', None, {'cx': 960}),
]
MOOD = {'d07': ('dark', 0.5), 'a03': ('hopeful', 0.45), 'c01': ('mystery', 0.4), 'd08': ('sad', 0.35), 'e04': ('calm', 0.35), 'f02': ('hopeful', 0.5), 'g02': ('triumph', 0.6), 'h01': ('triumph', 0.8), 'z01': ('calm', 0.4)}
film = json.load(open(os.path.join(FILM, 'story/shots.json'))); byid = {s['id']: s for s in film['shots']}
fw = json.load(open(os.path.join(FILM, 'timeline/words.json'))); words = fw['words'] if isinstance(fw, dict) else fw
SR = 48000
vo = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(FILM, 'input/voiceover.wav'), '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.int16)
shots, outw, parts, music, t = [], [], [], [], 0.0
for i, (sid, trim, stage) in enumerate(PICK):
    s = copy.deepcopy(byid[sid]); a, b = s['start'], s['end']; dur = round(min(b - a, trim or 1e9), 3)
    s['start'], s['end'], s['stage'] = round(t, 3), round(t + dur, 3), stage
    if i == 0: s['in'] = {'type': 'cut'}
    s['sfx'] = [x for x in s.get('sfx', []) if x.get('at', 0) < dur]
    shots.append(s)
    for w in words:
        if a - 0.01 <= w['start'] < a + dur: w2 = dict(w); w2['start'] = round(w['start'] - a + t, 3); w2['end'] = round(min(w['end'], a + dur) - a + t, 3); outw.append(w2)
    seg = vo[int(a * SR): int(a * SR) + int(round(dur * SR))]; seg = np.pad(seg, (0, int(round(dur * SR)) - len(seg)))
    parts.append(seg)
    if sid in MOOD: music.append({'start': round(t, 3), 'mood': MOOD[sid][0], 'intensity': MOOD[sid][1]})
    t += dur
for k, m in enumerate(music): m['end'] = music[k + 1]['start'] if k + 1 < len(music) else round(t, 3)
voice = np.concatenate(parts)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', os.path.join(P, 'input/voiceover.wav')], input=voice.tobytes(), check=True)
json.dump({'title': 'Roz Show Up Karo (Short)', 'duration': round(t, 3), 'shots': shots, 'music': music, 'sfx': []}, open(os.path.join(P, 'story/shots.json'), 'w'), ensure_ascii=False, indent=1)
json.dump({'source': 'roz-film', 'words': outw}, open(os.path.join(P, 'timeline/words.json'), 'w'), ensure_ascii=False, indent=1)
cfg = json.load(open(os.path.join(FILM, 'config.json')))
cfg.update({'title': 'Roz Show Up Karo Short', 'aspect': '9:16', 'duration': round(t, 3), 'stage': {'w': 1920, 'h': 1080}, 'captionStyle': {'mode': 'line', 'size': 60, 'y': 1530}, 'fadeIn': 0.0, 'fadeOut': 0.8})
json.dump(cfg, open(os.path.join(P, 'config.json'), 'w'), ensure_ascii=False, indent=1)
print(f'{len(shots)} shots, {t:.2f}s, {len(set(w.get("lid") for w in outw))} lines')
