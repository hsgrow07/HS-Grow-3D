import sys; import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, subprocess
from sfx_library import *
D = 21.5; N = int(SR * D); fr = lambda k: k / 30
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../project/public/sunwire/')
def save(x, name):
    x = x / (np.abs(x).max() * 1.05)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '160k', OUT + name], input=(x * 30000).astype(np.int16).tobytes(), check=True)
# ---------- music: music-box + pad, D minor -> F major lift at aurora, bright resolve at sun ----------
mus = np.zeros(N)
def pluck(f, d=0.9):
    t = T(d); return (np.sin(2*np.pi*f*t) + .35*np.sin(2*np.pi*2*f*t) + .12*np.sin(2*np.pi*3.01*f*t)) * np.exp(-t*5.5) * np.minimum(1, t/0.003)
def pad(fs, d, att=0.8):
    t = T(d); x = sum(np.sin(2*np.pi*f*t + k) + .5*np.sin(2*np.pi*f*1.003*t) for k, f in enumerate(fs)) / len(fs)
    e = np.minimum(1, t/att) * np.minimum(1, (d - t)/0.6); return lp(x, 3) * e
nt = lambda m: 440 * 2 ** ((m - 69) / 12)
beat = 60/96
# section A (0-7.6s) mysterious D minor arpeggio
arpA = [62, 65, 69, 72, 69, 65]
for i in range(int(7.6/(beat/2))):
    place(mus, pluck(nt(arpA[i % 6] + 12), .7), i*beat/2, .32)
place(mus, pad([nt(50), nt(57), nt(62), nt(65)], 7.9), 0, .5)
# section B (7.6-11.6) aurora: F major lift, faster sparkle
arpB = [65, 69, 72, 77, 72, 69]
for i in range(int(4.0/(beat/3))):
    place(mus, pluck(nt(arpB[i % 6] + 12), .6), 7.6 + i*beat/3, .3)
place(mus, pad([nt(53), nt(60), nt(65), nt(69)], 4.2), 7.5, .6)
# section C (11.6-16.9) mischief: staccato bass + plucks
for i in range(int(5.3/(beat/2))):
    place(mus, pluck(nt([50, 50, 57, 55][i % 4]), .25) * 1.2, 11.6 + i*beat/2, .35)
    if i % 2: place(mus, pluck(nt([74, 72, 69, 72][(i//2) % 4]), .4), 11.6 + i*beat/2, .25)
place(mus, pad([nt(50), nt(57), nt(62)], 5.4, .3), 11.6, .35)
# section D (16.9-end) wonder: D major, big
for i in range(int(4.6/(beat/3))):
    place(mus, pluck(nt([74, 78, 81, 86, 81, 78][i % 6]), .8), 16.95 + i*beat/3, .28)
place(mus, pad([nt(50), nt(57), nt(62), nt(66), nt(69)], 4.55, 1.2), 16.95, .75)
save(mus, 'music.mp3')
# ---------- sfx: one sound per on-screen action ----------
sfx = np.zeros(N)
def P(buf, k, g=1.0): place(sfx, buf, fr(k), g)
def crickets(d):
    t = T(d); ch = np.sin(2*np.pi*4300*t) * (np.sin(2*np.pi*28*t) > .3) * (np.sin(2*np.pi*1.6*t) > -.2)
    return ch * 0.08
def spark():
    n = int(SR*.09); return hp(rng.standard_normal(n), 2) * env(n, .0005, .02) * 0.9 + zap()[:n] * .5
def crackle(d):
    x = np.zeros(int(SR*d))
    for i in rng.integers(0, len(x) - 300, int(60*d)): x[i:i+150] += hp(rng.standard_normal(150), 2) * rng.random() * .7
    return x
def ignite():
    n = int(SR*.6); return lp(rng.standard_normal(n), 6) * np.linspace(0, 1, n)**.5 * np.exp(-np.linspace(0, 3, n)) * 1.4
def clack():   # telegraph sounder: down 'click' + up 'clack'
    t = T(.05); return np.sin(2*np.pi*1900*t)*np.exp(-t*120)*.7 + hp(rng.standard_normal(len(t)), 3)*np.exp(-t*160)*.4
def clack_up():
    t = T(.05); return np.sin(2*np.pi*1300*t)*np.exp(-t*120)*.5 + hp(rng.standard_normal(len(t)), 3)*np.exp(-t*160)*.3
def waves(d):
    n = int(SR*d); x = lp(rng.standard_normal(n), 30) * (0.6 + 0.4*np.sin(np.arange(n)/SR*2*np.pi*0.35)); return x * np.sin(np.linspace(0, np.pi, n))
def tickclock(): t = T(.03); return np.sin(2*np.pi*3200*t)*np.exp(-t*200)*.4
# S1 night street
def hum(d):
    t = T(d); return (np.sin(2*np.pi*120*t) + .5*np.sin(2*np.pi*240*t)) * np.linspace(.2, 1, len(t)) * .25
def chirp():
    t = T(.12); return np.sin(2*np.pi*(2600 + 1800*t/.12)*t) * env(len(t), .005, .1) * .5
def flap():
    n = int(SR*.06); return lp(rng.standard_normal(n), 8) * env(n, .002, .05) * .8
def hiss():
    n = int(SR*.6); return hp(rng.standard_normal(n), 3) * np.sin(np.linspace(0, np.pi, n)) * .5
def thud():
    t = T(.35); return np.sin(2*np.pi*(90 - 120*t)*t) * np.exp(-t*12) * 1.2 + lp(rng.standard_normal(len(t)), 10) * np.exp(-t*25) * .6
P(hum(.45), 0, .7); P(spark(), 13, 1.0); P(zap(), 13, .7); P(crackle(.4), 14, .4)
for k in [16, 18, 21, 24]: P(chirp(), k, .5)
for k in range(19, 31, 3): P(flap(), k, .4)
P(swoosh(.4), 22, .55); P(crickets(1.8), 30, 1.0); P(hiss(), 34, .45); P(swoosh(.5), 56, .5)
# S2 office: clock ticks, sparks
for k in range(78, 176, 15): P(tickclock(), k, .5)
for k in [133, 137, 142, 146, 151, 156, 160, 166]: P(spark(), k, .7)
P(crackle(1.2), 135, .35)
# S3 fire
P(ignite(), 177, .9); P(crackle(1.6), 180, .5); P(swoosh(.3), 205, .4)
# S4 aurora + whip to Cuba
P(shimmer(2.6), 229, .7); P(swell(2.4), 236, .35); P(swoosh(.45), 296, .7); P(waves(1.8), 304, .6); P(shimmer(1.4) * .6, 306, .4)
# S5 sly look
P(pop(), 352, .25); P(boing() * .5, 377, .35)
# S6 unplug
P(stretch(.25) * .6, 404, .3); P(spark(), 411, 1.0); P(zap(), 411, .5); P(freeze() * .7, 413, .45); P(thud(), 415, .9)
# S6b morse keying
morse = '.-- .. .-. . ... ..- -.'
k = 448
for ch in morse:
    if ch == ' ': k += 6; continue
    L = 3 if ch == '.' else 8
    P(clack(), k, .8); P(clack_up(), k + L, .6); k += L + 3
    if k > 505: break
for k in [452, 470, 488]: P(rise(.35) * .4, k, .25)
# S7 up to space, sun, wink
P(suck(.8), 506, .5); P(rumble(3.0), 520, .45); P(swell(1.6), 540, .45); P(chime(1760), 548, .35)
P(shimmer(1.2), 575, .35); P(boing() * .6, 610, .3); P(chime(2093), 612, .35)
save(sfx, 'sfx.mp3')
print('ok')
