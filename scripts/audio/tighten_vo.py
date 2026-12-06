"""Remove dead air from a TTS voiceover and re-time its word boundaries.
usage: python3 tighten_vo.py script.txt vo_raw.mp3 words_raw.json vo.mp3 words.json
Gap caps (seconds): between words 0.05, after comma 0.14, after sentence 0.26, after paragraph 0.36."""
import sys, json, subprocess, re, numpy as np
script, inp, win, out, wout = sys.argv[1:6]
SR = 24000
raw = subprocess.run(['ffmpeg','-v','error','-i',inp,'-f','s16le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout
a = np.frombuffer(raw, np.int16).astype(np.float32)
words = json.load(open(win))
# punctuation class after each spoken word, by aligning to script tokens
text = open(script).read().strip()
toks = []
for para in text.split('\n'):
    pt = para.split()
    for k, t in enumerate(pt):
        p = 'para' if k == len(pt)-1 else ('sent' if re.search(r'[.?!]["\')]*$', t) else ('comma' if re.search(r'[,;:\u2014-]$', t) else 'word'))
        toks.append((re.sub(r'[^\w]', '', t).lower(), p))
cls = []; j = 0
for w in words:
    key = re.sub(r'[^\w]', '', w['w']).lower()
    while j < len(toks) and not (toks[j][0] == key or toks[j][0].startswith(key) or key.startswith(toks[j][0])): j += 1
    cls.append(toks[j][1] if j < len(toks) else 'word'); j += 1
CAP = {'word': 0.05, 'comma': 0.14, 'sent': 0.26, 'para': 0.36}
cuts = []  # (start, end) seconds to remove
lead = words[0]['t']
if lead > 0.08: cuts.append((0.0, lead - 0.06))
for i in range(len(words) - 1):
    e = words[i]['t'] + words[i]['d']; s = words[i+1]['t']
    cap = CAP[cls[i]]
    if s - e > cap + 0.02:
        kl = e + max(cap * 0.5, 0.04); kr = s - max(cap * 0.5, 0.03)
        if kr - kl > 0.02: cuts.append((kl, kr))
tail = words[-1]['t'] + words[-1]['d'] + 0.35
X = int(0.008 * SR)  # crossfade
pieces = []; pos = 0
for (cs, ce) in cuts:
    pieces.append(a[pos:int(cs*SR)]); pos = int(ce*SR)
pieces.append(a[pos:int(tail*SR)])
outa = pieces[0]
for p in pieces[1:]:
    if len(outa) > X and len(p) > X:
        r = np.linspace(0, 1, X)
        mid = outa[-X:] * (1 - r) + p[:X] * r
        outa = np.concatenate([outa[:-X], mid, p[X:]])
    else:
        outa = np.concatenate([outa, p])
def shift(t):
    sh = 0.0; k = 0
    for (cs, ce) in cuts:
        if ce <= t: sh += (ce - cs) - (X / SR if cs > 0 else 0); k += 1
    return t - sh
nw = [{'t': round(max(0, shift(w['t'])), 3), 'd': w['d'], 'w': w['w'], 'p': c} for w, c in zip(words, cls)]
json.dump(nw, open(wout, 'w'))
subprocess.run(['ffmpeg','-y','-v','error','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-b:a','160k',out], input=np.clip(outa,-32768,32767).astype(np.int16).tobytes(), check=True)
print(f'in {len(a)/SR:.2f}s -> out {len(outa)/SR:.2f}s, removed {len(cuts)} gaps')
