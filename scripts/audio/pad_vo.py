"""Insert extra silence after given words (dramatic beats). usage: pad_vo.py in.mp3 words.json out.mp3 out.json 'word:idx:sec,...'  (idx = occurrence of the word, 0-based)"""
import sys, json, subprocess, numpy as np
inp, win, out, wout, spec = sys.argv[1:6]
SR = 24000
a = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',inp,'-f','s16le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout, np.int16)
W = json.load(open(win)); pads = []
for item in spec.split(','):
    w, k, s = item.split(':'); k = int(k); s = float(s); n = -1
    for i, x in enumerate(W):
        if x['w'].lower().strip('.,') == w.lower():
            n += 1
            if n == k: pads.append((x['t'] + x['d'] + 0.02, s)); break
pads.sort(); segs = []; last = 0; shift = 0
for t, s in pads:
    i = int(t * SR); segs += [a[last:i], np.zeros(int(s * SR), np.int16)]; last = i
segs.append(a[last:]); b = np.concatenate(segs)
for x in W:
    x['t'] += sum(s for t, s in pads if t <= x['t'])
subprocess.run(['ffmpeg','-y','-v','error','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-b:a','128k',out],input=b.tobytes(),check=True)
json.dump(W, open(wout,'w')); print(len(b)/SR)
