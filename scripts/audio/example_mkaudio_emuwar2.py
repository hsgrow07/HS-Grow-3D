"""EmuWar Director's Cut: act-based score + per-action SFX. Frame numbers = global 30fps frames."""
import sys; import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, subprocess
from sfx_library import *
D = 1340 / 30 + .5; N = int(SR * D); F = lambda k: k / 30
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../project/public/emu2/')
def save(x, name):
    x = x / (np.abs(x).max() * 1.05)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '160k', OUT + name], input=(x * 30000).astype(np.int16).tobytes(), check=True)
nt = lambda m: 440 * 2 ** ((m - 69) / 12)
def adsr(t, a, d): return np.minimum(1, t / a) * np.minimum(1, np.maximum(0, (d - t)) / .03)
# ---------- instruments ----------
def brass(f, d, br=1.0):
    t = T(d); vib = 1 + .006 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t / .2); ph = 2 * np.pi * np.cumsum(f * vib) / SR
    x = sum(np.sin(k * ph) / k ** (1.2 - .5 * br) for k in range(1, 9))
    return lp(x, 4) * adsr(t, .03, d) * .5
def tuba(f, d=.3):
    t = T(d); x = np.sin(2 * np.pi * f * t) + .5 * np.sin(4 * np.pi * f * t) + .25 * np.sin(6 * np.pi * f * t)
    return lp(x, 4) * np.minimum(1, t / .015) * np.exp(-t * 5)
def pluck(f, d=.35):  # pizzicato strings
    t = T(d); x = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (8 + k * 4)) / k for k in range(1, 6)); return x * np.minimum(1, t / .003) * .6
def bassoon(f, d=.3):
    t = T(d); ph = 2 * np.pi * f * t; x = np.sin(ph + 1.8 * np.sin(2 * ph)) * .6
    return lp(x, 6) * adsr(t, .02, d) * np.exp(-t * 2)
def snare(g=.5):
    n = int(SR * .14); return hp(rng.standard_normal(n), 2) * env(n, .001, .03) * g
def kick():
    t = T(.25); return np.sin(2 * np.pi * (60 + 90 * np.exp(-t * 30)) * t) * np.exp(-t * 9)
def timp(f=55, d=.8):
    t = T(d); return (np.sin(2 * np.pi * f * t) + .4 * np.sin(2 * np.pi * f * 1.5 * t)) * np.exp(-t * 4) + lp(rng.standard_normal(len(t)), 6) * np.exp(-t * 30) * .3
def trem(f, d):  # tremolo strings
    t = T(d); x = sum(np.sin(2 * np.pi * f * k * t + k) / k for k in range(1, 6)) * (.6 + .4 * np.sin(2 * np.pi * 12 * t))
    return lp(x, 5) * np.sin(np.linspace(0, np.pi, len(t))) ** .5 * .4
def chord(fn, notes, d, g=1.0):
    return sum(fn(nt(m), d) for m in notes) * g / len(notes) ** .5

mus = np.zeros(N)
def M(x, k, g=1.0): place(mus, x, F(k), g)
# --- act 1: newsreel march 0-123 (lo-fi band-limited) ---
act1 = np.zeros(int(SR * 4.3)); bt = 60 / 116
mel = [67, 67, 72, 74, 76, 74, 72, 69, 71, 72, 74, 67, 76, 77, 79, 0]
bas = [48, 55, 48, 55, 53, 60, 55, 50]
for i in range(int(4.1 / (bt / 2))):
    t0 = i * bt / 2
    place(act1, tuba(nt(bas[(i // 2) % 8]) if i % 2 == 0 else nt(bas[(i // 2) % 8] + 12), .28), t0, .6 if i % 2 == 0 else .35)
    if i % 2: place(act1, snare(.35), t0)
    m = mel[i % 16]
    if m: place(act1, brass(nt(m), bt / 2 * .9), t0, .45)
act1 = hp(lp(act1, 6), 30) * 1.4 + lp(rng.standard_normal(len(act1)), 3) * .02 * (rng.random(len(act1)) < .02)
M(act1[:int(SR * F(123))], 0)
# --- act 2: playful pizzicato theme 130-458 ---
bt = 60 / 124; pz = [64, 67, 69, 67, 64, 0, 62, 64, 60, 0, 62, 64, 67, 69, 71, 72]
pb = [48, 43, 45, 41]
t = F(132)
while t < F(456):
    i = int(round((t - F(132)) / (bt / 2)))
    if i % 2 == 0: M(bassoon(nt(pb[(i // 8) % 4] - 12 + (7 if i % 4 == 2 else 0)), .3), t * 30, .5)
    m = pz[i % 16]
    if m: M(pluck(nt(m + 12)), t * 30, .5)
    if i % 4 == 2: M(snare(.18), t * 30)
    t += bt / 2
# --- act 3: dusk tension 458-627 ---
for k in range(458, 627, 15): M(timp(49, .6), k, .55 if k % 30 == 8 else .35)
M(trem(nt(50), F(627 - 458)), 458, .5); M(trem(nt(53), F(627 - 470)), 470, .35); M(trem(nt(57), F(627 - 520)), 520, .3)
# freeze: silence 627-638. scatter run 638-654
for i, m in enumerate([72, 74, 76, 77, 79, 81, 83, 84]): M(pluck(nt(m)), 638 + i * 2, .5)
# --- act 4: chase gallop 654-776 (fast oom-pah) ---
bt = 60 / 168; cm = [76, 76, 74, 72, 74, 76, 79, 76, 77, 76, 74, 72, 71, 72, 74, 67]
t = F(656); i = 0
while t < F(774):
    M(tuba(nt(43 if (i // 4) % 2 == 0 else 38) if i % 2 == 0 else nt(55), .2), t * 30, .6 if i % 2 == 0 else .35)
    if i % 2: M(snare(.3), t * 30)
    M(brass(nt(cm[i % 16]), bt / 2 * .85), t * 30, .35); t += bt / 2; i += 1
# --- act 5: lookout suspense 776-850 ---
for i, m in enumerate([50, 53, 50, 56, 50, 53, 57, 58]): M(pluck(nt(m), .5), 778 + i * 8, .5)
M(brass(nt(62), .6, .4), 840, .3)
# --- act 6: typewriter bed + tank anthem 850-954 ---
M(trem(nt(45), F(80)), 850, .25)
for i, (m, d) in enumerate([(55, .25), (60, .25), (64, .25), (67, .7)]): M(chord(brass, [m, m + 4, m + 7], d, .8), 930 + i * 7, .5)
for k in range(930, 954, 8): M(timp(41, .5), k, .4)
# --- act 7: report walk 954-1086 ---
for i in range(16): M(bassoon(nt([45, 48, 52, 50][i % 4] - 12), .28), 958 + i * 7, .45)
for i, m in enumerate([58, 57, 56]): M(brass(nt(m), .4, .3), 1056 + i * 12, .35)
t0 = T(1.2); M(brass(nt(55) * (1 + .015 * np.sin(2 * np.pi * 6 * t0)), 1.2, .3) if False else brass(nt(55), 1.2, .3), 1092 - 6, .35)
# --- act 8: retreat gag 1086-1204: same 4-note phrase 3x, faster each time ---
ph = [67, 72, 76, 79]
for rep, (k0, sp) in enumerate([(1104, 5), (1131, 4), (1160, 3)]):
    for i, m in enumerate(ph if rep != 1 else ph[::-1]): M(brass(nt(m), sp / 30 * .9), k0 + i * sp, .45)
    M(tuba(nt(43), .3), k0, .6)
# --- act 9: emus' triumphant fanfare 1204-1300, final chord + film ---
fan = [([60, 64, 67], 0, .4), ([60, 64, 67], 9, .2), ([65, 69, 72], 14, .4), ([67, 71, 74], 26, .4), ([72, 76, 79], 38, 1.4)]
for notes, off, d in fan: M(chord(brass, notes, d, 1.0), 1208 + off, .6)
for k in [1208, 1222, 1234, 1246]: M(timp(48, .9), k, .5)
M(chord(pluck, [72, 76, 79, 84], .8), 1282, .5)
fin = chord(brass, [60, 67, 72, 76], 1.6, 1.0); M(hp(lp(fin, 6), 30), 1306, .5)
save(mus, 'music.mp3')

# ================= SFX =================
sfx = np.zeros(N)
def P(x, k, g=1.0): place(sfx, x, F(k), g)
def step(g=1):
    t = T(.08); return (np.sin(2 * np.pi * (110 - 300 * t) * t) * np.exp(-t * 40) * .8 + lp(rng.standard_normal(len(t)), 6) * np.exp(-t * 60) * .25) * g
def boom():
    t = T(.9); return np.sin(2 * np.pi * (70 - 40 * t) * t) * np.exp(-t * 5) * 1.2 + lp(rng.standard_normal(len(t)), 20) * np.exp(-t * 7) * 1.4
def scratch():
    t = T(.45); f0 = 300 + 900 * np.abs(np.sin(2 * np.pi * 4.5 * t)); ph = 2 * np.pi * np.cumsum(f0) / SR
    return (np.sign(np.sin(ph)) * .3 + hp(rng.standard_normal(len(t)), 3) * .5) * np.minimum(1, (.45 - t) / .1) * .7
def fire_crackle(d):
    n = int(SR * d); x = hp(rng.standard_normal(n), 2) * (rng.random(n) < .01) * 3 + lp(rng.standard_normal(n), 30) * 1.5
    return x * np.sin(np.linspace(0, np.pi, n)) * .6
def crunch():
    n = int(SR * .14); x = hp(rng.standard_normal(n), 3) * (rng.random(n) < .35); return lp(x, 2) * env(n, .002, .05) * 1.2
def scribble(d):
    n = int(SR * d); x = hp(rng.standard_normal(n), 2) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 7 * np.arange(n) / SR))); return lp(x, 3) * .3
def levelup():
    return np.concatenate([tone(nt(m), .07, .05, (1, .3)) for m in (72, 76, 79)] + [tone(nt(84), .3, .2, (1, .3))]) * .6
def buzz():
    t = T(.35); return lp(np.sign(np.sin(2 * np.pi * 110 * t)), 3) * env(len(t), .005, .2) * .5
def whirr(d):
    t = T(d); return lp(np.sign(np.sin(2 * np.pi * (24 + 6 * np.sin(2 * np.pi * 3 * t)) * t)), 6) * .3 + hp(rng.standard_normal(len(t)), 2) * .05
def shot():
    t = T(.12); return (lp(rng.standard_normal(len(t)), 3) * np.exp(-t * 30) * 1.2 + np.sin(2 * np.pi * 90 * t) * np.exp(-t * 25)) * .9
def tink():
    t = T(.12); return np.sin(2 * np.pi * 4200 * t) * np.exp(-t * 40) * .3
def click():
    t = T(.05); return np.sin(2 * np.pi * 2100 * t) * np.exp(-t * 140) * .8 + hp(rng.standard_normal(len(t)), 2) * np.exp(-t * 200) * .4
def engine(d, rpm=1.0):
    t = T(d); fq = 38 * rpm; x = np.sign(np.sin(2 * np.pi * fq * t)) * .4 + np.sin(2 * np.pi * fq * 2 * t) * .3 + lp(rng.standard_normal(len(t)), 20) * 2
    return lp(x, 12) * np.minimum(1, np.minimum(t / .15, (d - t) / .25)) * .6
def thud():
    t = T(.3); return np.sin(2 * np.pi * (90 - 120 * t) * t) * np.exp(-t * 12) * 1.1 + lp(rng.standard_normal(len(t)), 10) * np.exp(-t * 25) * .5
def squawk(d=.7):
    t = T(d); f0 = 520 + 120 * np.sin(2 * np.pi * 7 * t); ph = 2 * np.pi * np.cumsum(f0) / SR
    x = np.sign(np.sin(ph + 2.5 * np.sin(ph * 1.5))) * .4 + hp(rng.standard_normal(len(t)), 4) * .2
    return lp(x, 3) * np.minimum(1, t / .02) * np.minimum(1, (d - t) / .1)
def ping():
    t = T(.35); return np.sin(2 * np.pi * (3200 - 1800 * t) * t) * np.exp(-t * 12) * .6
def bell(): return tone(2093, .8, .3, (1, .5, .2)) * .5
def creak(d):
    t = T(d); f0 = 180 + 60 * np.sin(2 * np.pi * 1.3 * t); ph = 2 * np.pi * np.cumsum(f0) / SR
    return lp(np.sign(np.sin(ph)) * (rng.random(len(t)) < .3), 4) * .4
def ding(): return tone(1568, 1.0, .5, (1, .3, .1)) * .6
def projector(d):
    n = int(SR * d); x = np.zeros(n); per = int(SR / 24)
    for i in range(0, n, per): c = click() * .4; x[i:i + len(c)] += c[:max(0, min(len(c), n - i))]
    return x + lp(rng.standard_normal(n), 4) * .03
# A
for k in range(2, 123, 9): P(step(.8), k)
P(boom(), 96, .9); P(stamp(), 96, .8); P(swoosh(.3), 88, .3)
P(scratch(), 123, .9); P(fire_crackle(.7), 125, .8); P(swoosh(.6), 126, .5)
for k in [136, 146, 155]: P(crunch(), k, .7)
P(suck(.4), 158, .6)
# B
P(swoosh(.4), 164, .5); P(scribble(.8), 174, .7)
for k in range(170, 196, 2): P(tick(), k, .35)
for k in range(176, 230, 3): P(step(.25), k)
P(pop(), 210, .6)
# C
P(swoosh(.35), 250, .6); P(swoosh(.25), 287, .5); P(swoosh(.2), 290, .3)
for k in [322, 366, 420]: P(levelup(), k, .7); P(pop(), k, .6)
for k in range(366, 390, 2): P(tick(3000), k, .3)
P(whirr(.9), 420, .6); P(buzz(), 444, .8); P(pop(), 444, .5)
# D
P(swoosh(.4), 456, .5)
for k in range(470, 580, 6): P(step(.35 + (k - 470) / 300), k)
P(pop(), 495, .6); P(tone(300, .3, .1, (1,)) * .3, 524, .6)
# E
for k in range(589, 614, 3): P(shot(), k, .9); P(tink(), k + 4, .5)
P(click(), 621, 1.0); P(click(), 624, 1.0); P(boing(), 623, .5)
P(scratch(), 627, .8); P(stamp(), 630, .9)
P(swoosh(.5), 638, .6)
for k in range(639, 654, 2): P(step(.5), k)
# F
P(swoosh(.35), 652, .6); P(engine(F(122), 1.7), 654, .8)
for k in range(656, 776, 7): P(thud(), k, .35)
for k in range(654, 776, 3): P(step(.3), k)
P(boing(), 714, .5); P(swoosh(.5), 738, .6); P(pop(), 746, .6)
# G
P(rise(1.2), 776, .3); P(pop(), 810, .6); P(click(), 820, .7); P(tone(nt(70), .4, .2, (1, .4)) * .5, 831, .7)
P(squawk(.6), 840, 1.0)
for k in [841, 844, 847]: P(swoosh(.25), k, .3)
# H
P(swoosh(.3), 848, .5)
txt = ['THEY CAN FACE', 'MACHINE GUNS', 'WITH THE', 'INVULNERABILITY', 'OF TANKS.']; total = sum(len(s) for s in txt)
acc = 0
for li, s in enumerate(txt):
    for c in range(len(s)):
        k = 858 + (acc + c) * 64 / total
        if s[c] != ' ': P(key_click() * 2, k, .9)
    acc += len(s)
    if li < len(txt) - 1: P(bell(), 858 + acc * 64 / total, .4); P(swoosh(.15), 859 + acc * 64 / total, .3)
P(scribble(.25), 922, .6); P(swoosh(.4), 929, .6)
P(engine(1.2, .8), 930, .6)
for k in [936, 942, 948, 953]: P(ping(), k, .8)
# I
P(swoosh(.4), 952, .6)
for k in [972, 980, 989]: P(type_run(8, 40), k, .5)
P(stamp(), 996, .9); P(scribble(.6), 1036, .7); P(stamp(), 1053, 1.0); P(boom(), 1053, .5)
# J
P(engine(.8, 1.4), 1105, .7); P(engine(.6, 1.1), 1133, .6); P(engine(.6, 2.0), 1162, .8)
for k in [1105, 1132, 1161]: P(pop(), k, .6)
P(swoosh(.4), 1110, .5); P(swoosh(.4), 1134, .5); P(swoosh(.3), 1163, .6)
# K
P(creak(1.4), 1210, .5); P(ding(), 1284, .8); P(projector(1.3), 1300, .6)
save(sfx, 'sfx.mp3'); print('ok')
