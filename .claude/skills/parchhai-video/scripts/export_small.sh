#!/usr/bin/env bash
# export_small.sh: re-encode a finished video so it stays small (low MB) and still looks clean.
#   bash export_small.sh <in.mp4> [out.mp4] [crf]
# Defaults: crf 28, H.264 tuned for animation, AAC 96 kbps, faststart. Keeps the input's size and fps.
# The dark, flat Night Ink look compresses very well: about 3 to 4 MB per minute at 720p.
# crf: 24 = cleaner/bigger (good master to upload to YouTube), 28 = small (default), 30 = smallest (texture starts to smear).
set -euo pipefail
in="${1:?usage: export_small.sh in.mp4 [out.mp4] [crf]}"
out="${2:-${in%.*}_small.mp4}"
crf="${3:-28}"
if ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 "$in" | grep -q .; then
  audio=(-af "alimiter=limit=0.891:level=disabled" -c:a aac -b:a 96k -ac 2)   # peak safety at -1 dBFS
else
  audio=(-an)
fi
ffmpeg -y -v error -i "$in" -c:v libx264 -preset slow -tune animation -crf "$crf" -pix_fmt yuv420p "${audio[@]}" -movflags +faststart "$out"
python3 - "$in" "$out" <<'PY'
import os, subprocess, sys
def info(p):
    d = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], capture_output=True, text=True).stdout.strip() or 0)
    return os.path.getsize(p), d
for tag, p in (("in ", sys.argv[1]), ("out", sys.argv[2])):
    s, d = info(p)
    print(f"{tag} {p}: {s/1e6:.2f} MB, {d:.1f} s, {s*8/1000/max(d,0.01):.0f} kbps, {s/1e6/max(d,0.01)*60:.2f} MB/min")
PY
