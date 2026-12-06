"""Automatic frame checks on QA stills (run by qa_stills.sh). Flags what a human/AI must then look at.
Checks: black/blank frames, washed-out or muddy frames (low contrast), near-identical neighbours (static shots),
busy caption band (things competing with captions at y 1150-1450), and edge clutter."""
import sys, glob, subprocess, numpy as np, os
d = sys.argv[1]; files = sorted(glob.glob(f'{d}/f*.png')); prev = None; issues = 0
def load(p):
    w, h = map(int, subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', p], capture_output=True, text=True).stdout.strip().split(','))
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(h, w).astype(np.float32)
for p in files:
    g = load(p); h, w = g.shape; name = os.path.basename(p); msgs = []
    if g.mean() < 12: msgs.append('BLACK/near-black frame')
    if g.std() < 18: msgs.append(f'LOW CONTRAST (std {g.std():.0f}) -> add value contrast / outlines / grade')
    band = g[int(h * 1150 / 1920):int(h * 1450 / 1920)]
    edges = np.abs(np.diff(band, axis=1)).mean()
    if edges > 14: msgs.append(f'BUSY caption band (edge {edges:.1f}) -> simplify/blur area behind captions or darken')
    if prev is not None and prev.shape == g.shape and np.abs(g - prev).mean() < 2.0: msgs.append('NEAR-IDENTICAL to previous still -> static shot? add camera move/action')
    if msgs: issues += 1; print(f'[!] {name}: ' + ' | '.join(msgs))
    prev = g
print(f'auto-check done: {len(files)} stills, {issues} flagged. Automatic checks are hints; the visual checklist is the real QA.')
