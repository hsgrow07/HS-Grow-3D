"""HS-Grow SFX LIBRARY: 80+ procedural sound effects (numpy only, no downloads, no copyright).
Every function returns a mono float32 numpy array at SR=44100, peak about 0.3-1.0.
RULE: one SFX per VISIBLE on-screen action, timed to the frame of that action. Never a generic bed.

Usage:
    from sfx_library import *
    bus = np.zeros(int(SR * seconds))
    place(bus, whoosh_fast(), at_sec=2.4)          # or at frame: place(bus, pop(), frame/30)
    save(bus, 'public/myvid/sfx.mp3')
Run `python3 sfx_library.py preview out_dir` to render every sound plus a catalog reel.
"""
import numpy as np, subprocess, sys, os
SR = 44100
rng = np.random.default_rng(7)

# ------------------------------------------------------------------ helpers
def T(d): return np.arange(int(SR * d)) / SR
def env(n, a=0.005, r=0.3):
    t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / r)
def lp(x, k=8): return np.convolve(x, np.ones(k) / k, 'same')            # cheap low-pass (bigger k = darker)
def hp(x, k=8): return x - lp(x, k)                                       # cheap high-pass
def noise(d): return rng.standard_normal(int(SR * d))
def bell_env(n, p=1.0): return np.sin(np.linspace(0, np.pi, n)) ** p     # fade in + out
def tone(f, d, r=0.25, harm=(1, .5, .25), a=0.004):
    t = T(d); return sum(h * np.sin(2 * np.pi * f * (k + 1) * t) for k, h in enumerate(harm)) * env(len(t), a, r)
def glide(f0, f1, d, r=None, wave='sin'):
    t = T(d); fr = f0 * (f1 / f0) ** (t / d); ph = 2 * np.pi * np.cumsum(fr) / SR
    x = {'sin': np.sin(ph), 'sq': np.sign(np.sin(ph)) * .5, 'saw': ((ph / (2 * np.pi)) % 1 - .5)}[wave]
    return x * (env(len(t), .01, r) if r else bell_env(len(t)))
def nt(m): return 440 * 2 ** ((m - 69) / 12)                              # midi note -> Hz
def cat(*xs): return np.concatenate(xs)
def gap(d): return np.zeros(int(SR * d))
def mix(*xs):  # sum arrays of different lengths
    out = np.zeros(max(len(x) for x in xs))
    for x in xs: out[:len(x)] += x
    return out
def place(buf, x, at_sec, g=1.0):
    i = int(at_sec * SR)
    if i < 0: x = x[-i:]; i = 0
    j = min(len(buf), i + len(x));
    if j > i: buf[i:j] += x[:j - i] * g
def save(x, path, br='192k'):
    x = x / (np.abs(x).max() * 1.05 + 1e-9)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', br, path],
                   input=(x * 30000).astype(np.int16).tobytes(), check=True)

# ================================================================== 1. WHOOSH / TRANSITIONS
def whoosh(d=.45):        n = int(d * SR); return lp(noise(d), 40) * bell_env(n, 2) * 1.2           # soft camera move / dissolve
def whoosh_fast(d=.22):   n = int(d * SR); return lp(noise(d), 18) * bell_env(n, 3) * 1.4           # whip pan
def whoosh_deep(d=.8):    n = int(d * SR); return lp(noise(d), 120) * bell_env(n, 1.5) * 3          # big zoom / scene change
def swish_up(d=.35):      return glide(300, 2400, d) * .25 + lp(noise(d), 10) * bell_env(int(d * SR)) * .5
def swish_down(d=.35):    return glide(2400, 300, d) * .25 + lp(noise(d), 10) * bell_env(int(d * SR)) * .5
def reverse_suck(d=.7):   n = int(d * SR); return lp(noise(d), 25) * np.linspace(0, 1, n) ** 3 * 1.4  # zoom INTO something
def riser(d=1.5):         t = T(d); return (glide(150, 1800, d, wave='saw') * .3 + hp(noise(d), 3) * .2) * (t / d) ** 2   # tension build before reveal
def downlifter(d=1.2):    t = T(d); return glide(1200, 60, d, wave='saw') * .4 * (1 - t / d)
def film_burn(d=.9):      n = int(d * SR); return lp(noise(d), 6) * bell_env(n) * .6 + glide(80, 40, d) * .3
def tape_stop(d=.6):      return glide(600, 30, d, r=.4, wave='saw') * .6
def flash_pop():          return tone(2600, .12, .04, (1, .3)) * .5 + hp(noise(.12), 2) * env(int(.12 * SR), .001, .02) * .4
def iris_close():         return glide(1400, 200, .35, r=.2) * .4

# ================================================================== 2. IMPACTS / HITS
def boom():               t = T(.9); return np.sin(2 * np.pi * (70 - 40 * t) * t) * np.exp(-t * 5) * 1.2 + lp(noise(.9), 20) * np.exp(-t * 7) * 1.4
def cinematic_hit():      t = T(1.6); return np.sin(2 * np.pi * (55 - 20 * t) * t) * np.exp(-t * 2.5) + lp(noise(1.6), 8) * np.exp(-t * 9) * 1.2 + tone(110, 1.6, .8, (1, .5, .3)) * .3
def thud():               t = T(.3); return np.sin(2 * np.pi * (90 - 120 * t) * t) * np.exp(-t * 12) * 1.1 + lp(noise(.3), 10) * np.exp(-t * 25) * .5
def punch():              t = T(.18); return np.sin(2 * np.pi * (140 - 300 * t) * t) * np.exp(-t * 22) + hp(noise(.18), 3) * np.exp(-t * 60) * .6
def slam_door():          return mix(thud() * 1.2, cat(gap(.02), creak(.2) * .3))
def stamp():              t = T(.28); return np.sin(2 * np.pi * 75 * t) * np.exp(-t * 18) * .8 + lp(noise(.28), 3) * np.exp(-t * 60) * .35
def body_fall():          return cat(thud(), gap(.05), thud() * .5)
def glass_break():        n = int(.8 * SR); return hp(noise(.8), 2) * (rng.random(n) < .2) * env(n, .001, .2) * 1.2 + sum(tone(f, .8, .3, (1,)) for f in (3100, 4200, 5300)) * .1
def wood_crack():         n = int(.25 * SR); return hp(noise(.25), 3) * (rng.random(n) < .4) * env(n, .001, .05) * 1.5 + thud() [:n] * .4
def metal_clang():        return sum(tone(f, 1.2, .5, (1,)) for f in (420, 1130, 1870, 2650)) * .25
def ping():               t = T(.35); return np.sin(2 * np.pi * (3200 - 1800 * t) * t) * np.exp(-t * 12) * .6   # bullet off armour (non-gory)
def rock_tumble(d=1.2):   x = np.zeros(int(d * SR)); [place(x, thud() * rng.uniform(.2, .6), rng.uniform(0, d - .3)) for _ in range(9)]; return x
def ground_shake(d=2.0):  t = T(d); return lp(noise(d), 300) * 8 * bell_env(len(t), .5) + np.sin(2 * np.pi * 32 * t) * .3 * bell_env(len(t))

# ================================================================== 3. UI / MOTION-GRAPHICS
def pop():                t = T(.1); return np.sin(2 * np.pi * (300 + 1400 * t) * t) * np.exp(-t * 35) * .5           # text / icon lands
def pop_low():            t = T(.12); return np.sin(2 * np.pi * (120 + 500 * t) * t) * np.exp(-t * 30) * .6
def blip():               return tone(1760, .06, .03, (1,)) * .5
def click():              t = T(.05); return np.sin(2 * np.pi * 2100 * t) * np.exp(-t * 140) * .8 + hp(noise(.05), 2) * np.exp(-t * 200) * .4
def tick(f=2600):         return tone(f, .03, .006, (1,)) * .7
def counter_roll(d=1.2, rate=18): x = np.zeros(int(d * SR)); [place(x, tick(2000 + 600 * (k % 2)) * .5, k / rate) for k in range(int(d * rate))]; return x
def level_up():           return cat(*[tone(nt(m), .07, .05, (1, .3)) for m in (72, 76, 79)], tone(nt(84), .3, .2, (1, .3))) * .6
def success_chime():      return cat(tone(nt(76), .12, .1, (1, .4)), tone(nt(83), .5, .3, (1, .4))) * .5
def error_buzz():         t = T(.35); return lp(np.sign(np.sin(2 * np.pi * 110 * t)), 3) * env(len(t), .005, .2) * .5
def notification():       return cat(tone(nt(88), .08, .06, (1,)), tone(nt(93), .25, .15, (1,))) * .45
def slide_in():           return swish_up(.25) * .6
def underline_draw(d=.4): return glide(800, 1600, d) * .12 + hp(noise(d), 2) * .05 * bell_env(int(d * SR))
def map_pin():            return cat(pop_low(), tone(nt(84), .2, .1, (1,)) * .3)
def checkmark():          return cat(blip(), tone(nt(91), .15, .1, (1,)) * .4)
def card_flip():          n = int(.15 * SR); return lp(noise(.15), 5) * env(n, .002, .04) * .9
def glitch(d=.6):
    n = int(d * SR); x = np.zeros(n)
    for _ in range(9):
        i = rng.integers(0, n - 3000); L = rng.integers(800, 3000); fq = rng.choice([220, 440, 880, 1760])
        x[i:i + L] += np.sign(np.sin(2 * np.pi * fq * np.arange(L) / SR)) * .25
    return np.round(x * 4) / 4 * env(n, .002, d / 2)

# ================================================================== 4. PAPER / OFFICE / RETRO
def key_click():          n = int(.018 * SR); return hp(noise(.018), 4) * env(n, .0005, .003) * .5
def typewriter(n_chars, cps=16):
    x = np.zeros(int(SR * (n_chars / cps + .3)))
    for k in range(n_chars): place(x, mix(key_click() * 1.6 * (.7 + .3 * rng.random()), thud()[:800] * .15), k / cps)
    return x
def typewriter_bell():    return tone(2093, .8, .3, (1, .5, .2)) * .5
def paper_rustle(d=.5):   n = int(d * SR); return hp(noise(d), 3) * (rng.random(n) < .3) * bell_env(n) * .5
def paper_slide(d=.35):   n = int(d * SR); return lp(noise(d), 6) * bell_env(n) * .5
def pencil_scribble(d=.8): n = int(d * SR); x = hp(noise(d), 2) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 7 * np.arange(n) / SR))); return lp(x, 3) * .3
def page_turn():          return paper_slide(.25) + paper_rustle(.25) * .5
def projector(d):
    n = int(SR * d); x = np.zeros(n)
    for i in range(0, n, int(SR / 24)): place(x, click() * .4, i / SR)
    return x + lp(noise(d), 4) * .03
def record_scratch():
    t = T(.45); f0 = 300 + 900 * np.abs(np.sin(2 * np.pi * 4.5 * t)); ph = 2 * np.pi * np.cumsum(f0) / SR
    return (np.sign(np.sin(ph)) * .3 + hp(noise(.45), 3) * .5) * np.minimum(1, (.45 - t) / .1) * .7
def camera_shutter():     return cat(click(), gap(.04), click() * .7)
def old_radio(d=1.0):     t = T(d); return hp(noise(d), 2) * .2 * (rng.random(len(t)) < .5) + glide(900, 1100, d) * .05
def telegraph_key(n=6):   x = np.zeros(int(SR * (n * .18 + .2))); [place(x, tone(800, .09 if k % 3 else .2, .05, (1,)) * .4, k * .18) for k in range(n)]; return x
def cash_register():      return cat(click(), gap(.05), tone(2637, .6, .3, (1, .5)) * .5)

# ================================================================== 5. CARTOON / COMEDY
def boing():              t = T(.7); fr = 180 + 260 * np.exp(-t * 6) * np.cos(2 * np.pi * 9 * t); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 4.5) * .55
def slide_whistle_up():   return glide(400, 1600, .5, wave='sin') * .5
def slide_whistle_down(): return glide(1600, 300, .6, wave='sin') * .5
def zip_run(d=.3):        return glide(500, 2500, d, r=.2, wave='sq') * .3
def bonk():               return cat(tone(780, .2, .08, (1, .6, .3)) * .7 + thud()[:int(.2 * SR)] * .5)
def squeak():             return glide(1400, 2200, .12, r=.08) * .5
def pop_cork():           t = T(.15); return np.sin(2 * np.pi * (600 - 2000 * t) * t) * np.exp(-t * 40) + hp(noise(.15), 2) * np.exp(-t * 80) * .5
def wobble(d=.8):         t = T(d); return np.sin(2 * np.pi * (300 + 60 * np.sin(2 * np.pi * 9 * t)) * t) * bell_env(len(t)) * .4
def stretch(d=1.3):
    t = T(d); fr = 140 * (3.2 ** (t / d)) * (1 + .04 * np.sin(2 * np.pi * 14 * t)); ph = 2 * np.pi * np.cumsum(fr) / SR
    return lp(np.sign(np.sin(ph)) * .3 + np.sin(ph * 2) * .2, 6) * bell_env(len(t)) * .8
def sweat_drop():         return glide(1800, 900, .15, r=.1) * .3
def wink_ding():          return tone(nt(96), .6, .25, (1, .3)) * .4
def dizzy_tweets(d=1.2):  x = np.zeros(int(d * SR)); [place(x, glide(2400, 3200, .08, r=.05) * .3, k * .15) for k in range(int(d / .15))]; return x
def rimshot():            return cat(punch() * .5, gap(.12), thud()[:int(.1 * SR)] * .4 + hp(noise(.1), 2)[:int(.1 * SR)] * .5, gap(.12), metal_clang() * .4)
def sad_trombone():       return cat(*[glide(nt(m), nt(m) * .97, .35 if i < 3 else .9, wave='saw') * .4 for i, m in enumerate((58, 57, 56, 55))])
def laugh_crowd(d=1.5):   t = T(d); return lp(noise(d), 12) * (.6 + .4 * np.abs(np.sin(2 * np.pi * 5 * t))) * bell_env(len(t), .4) * 1.2
def gasp_crowd():         n = int(.5 * SR); return lp(noise(.5), 8) * env(n, .03, .15) * 1.2

# ================================================================== 6. CREATURES / PEOPLE (stylised)
def footstep(g=1):        t = T(.08); return (np.sin(2 * np.pi * (110 - 300 * t) * t) * np.exp(-t * 40) * .8 + lp(noise(.08), 6) * np.exp(-t * 60) * .25) * g
def footsteps(n=6, rate=3.0): x = np.zeros(int(SR * (n / rate + .2))); [place(x, footstep(.7 + .3 * (k % 2)), k / rate) for k in range(n)]; return x
def march(n=8):           return footsteps(n, 2.2) * 1.3
def gallop(d=2.0):        x = np.zeros(int(d * SR)); [place(x, footstep(.8), t) for b in np.arange(0, d, .36) for t in (b, b + .09, b + .18)]; return x
def bird_squawk(d=.7):
    t = T(d); ph = 2 * np.pi * np.cumsum(520 + 120 * np.sin(2 * np.pi * 7 * t)) / SR
    return lp(np.sign(np.sin(ph + 2.5 * np.sin(ph * 1.5))) * .4 + hp(noise(d), 4) * .2, 3) * np.minimum(1, t / .02) * np.minimum(1, (d - t) / .1)
def bird_chirp():         return cat(glide(2800, 4200, .07, r=.05), gap(.04), glide(3000, 4500, .06, r=.04)) * .4
def wings_flap(n=4):      x = np.zeros(int(SR * (n * .14 + .2))); [place(x, lp(noise(.08), 10) * .8, k * .14) for k in range(n)]; return x
def cat_hiss():           n = int(.6 * SR); return hp(noise(.6), 2) * env(n, .02, .3) * .5
def dog_bark():           t = T(.18); return lp(np.sign(np.sin(2 * np.pi * (380 - 500 * t) * t)), 4) * np.exp(-t * 14) * .7
def heartbeat(n=3):       x = np.zeros(int(SR * (n * .8 + .3))); [place(x, thud() * .8, k * .8) or place(x, thud() * .5, k * .8 + .22) for k in range(n)]; return x
def snore():              t = T(1.4); return lp(noise(1.4), 30) * np.sin(np.linspace(0, np.pi, len(t))) * 2 + glide(90, 70, 1.4) * .2
def munch(n=4):           x = np.zeros(int(SR * (n * .2 + .2))); [place(x, lp(hp(noise(.1), 3) * (rng.random(int(.1 * SR)) < .35), 2) * env(int(.1 * SR), .002, .04) * 1.4, k * .2) for k in range(n)]; return x

# ================================================================== 7. MACHINES / VEHICLES / WEAPONS (non-gory)
def engine(d, rpm=1.0):
    t = T(d); fq = 38 * rpm; x = np.sign(np.sin(2 * np.pi * fq * t)) * .4 + np.sin(2 * np.pi * fq * 2 * t) * .3 + lp(noise(d), 20) * 2
    return lp(x, 12) * np.minimum(1, np.minimum(t / .15, (d - t) / .25)) * .6
def car_horn():           t = T(.5); return lp(np.sign(np.sin(2 * np.pi * 350 * t)) + np.sign(np.sin(2 * np.pi * 440 * t)), 4) * env(len(t), .01, .4) * .3
def tyre_skid(d=.8):      t = T(d); return (glide(900, 700, d, wave='sq') * .2 + hp(noise(d), 2) * .3) * bell_env(len(t), .5)
def gears(d=1.0):         x = np.zeros(int(d * SR)); [place(x, tick(1500) * .5, k * .09) for k in range(int(d / .09))]; return x   # ONLY when gears are on screen
def steam_hiss(d=1.0):    n = int(d * SR); return hp(noise(d), 2) * bell_env(n, .3) * .4
def whirr(d):             t = T(d); return lp(np.sign(np.sin(2 * np.pi * (24 + 6 * np.sin(2 * np.pi * 3 * t)) * t)), 6) * .3 + hp(noise(d), 2) * .05
def electric_zap():       t = T(.25); return np.sign(np.sin(2 * np.pi * (1200 - 3000 * t) * t)) * np.exp(-t * 14) * .35
def spark_crackle(d=.6):  n = int(d * SR); return hp(noise(d), 2) * (rng.random(n) < .03) * 3 * bell_env(n, .5) * .5
def power_down():         return glide(800, 40, 1.0, r=.6, wave='saw') * .5
def gun_shot():           t = T(.12); return (lp(noise(.12), 3) * np.exp(-t * 30) * 1.2 + np.sin(2 * np.pi * 90 * t) * np.exp(-t * 25)) * .9
def machine_gun(n=10, rate=12): x = np.zeros(int(SR * (n / rate + .3))); [place(x, gun_shot() * .8, k / rate) for k in range(n)]; return x
def shell_casing():       t = T(.12); return np.sin(2 * np.pi * 4200 * t) * np.exp(-t * 40) * .3
def gun_jam_click():      return cat(click(), gap(.08), click() * .6)
def cannon():             return mix(boom() * 1.2, gun_shot() * .5)
def alarm():              return cat(tone(880, .14, .1, (1, .3)), gap(.06), tone(660, .2, .14, (1, .3))) * .5
def siren(d=2.0):         t = T(d); return np.sin(2 * np.pi * np.cumsum(700 + 250 * np.sin(2 * np.pi * .8 * t)) / SR) * .3 * bell_env(len(t), .2)
def creak(d=.6):
    t = T(d); ph = 2 * np.pi * np.cumsum(180 + 60 * np.sin(2 * np.pi * 1.3 * t)) / SR
    return lp(np.sign(np.sin(ph)) * (rng.random(len(t)) < .3), 4) * .4

# ================================================================== 8. NATURE / ELEMENTS
def wind(d=3.0):          t = T(d); return lp(noise(d), 60) * 4 * (.6 + .4 * np.sin(2 * np.pi * .3 * t)) * bell_env(len(t), .3)
def rain(d=3.0):          n = int(d * SR); return hp(noise(d), 2) * (rng.random(n) < .08) * .5 * bell_env(n, .2)
def thunder():            t = T(2.5); x = lp(noise(2.5), 200) * 10 * np.exp(-t * 1.5); place(x, boom(), 0); return x
def water_splash():       n = int(.5 * SR); return lp(hp(noise(.5), 2), 3) * env(n, .003, .12) * 1.2
def water_drip():         return glide(1200, 2400, .06, r=.04) * .5
def bubbles(d=1.0):       x = np.zeros(int(d * SR)); [place(x, glide(400, 900, .05, r=.03) * .3, rng.uniform(0, d - .05)) for _ in range(int(d * 14))]; return x
def fire_crackle(d=2.0):  n = int(SR * d); return (hp(noise(d), 2) * (rng.random(n) < .01) * 3 + lp(noise(d), 30) * 1.5) * bell_env(n) * .6
def lava_bubble(d=1.5):   return bubbles(d) * .6 + lp(noise(d), 80) * 2 * bell_env(int(d * SR))
def sand_pour(d=2.0):     n = int(d * SR); return lp(hp(noise(d), 3) * (rng.random(n) < .25), 3) * .2 * bell_env(n, .3)
def ocean_waves(d=4.0):   t = T(d); return lp(noise(d), 40) * 3 * (.4 + .6 * np.sin(np.pi * t / 2) ** 2)
def crickets(d=3.0):      t = T(d); return np.sin(2 * np.pi * 4500 * t) * (np.sin(2 * np.pi * 18 * t) > .6) * (np.sin(2 * np.pi * .7 * t) > 0) * .12
def explosion():          return boom() * 1.3 + cat(gap(.1), rock_tumble(1.0)) [:int(.9 * SR)] * .6

# ================================================================== 9. MAGIC / SCI-FI / SPACE
def shimmer(d=1.4):       t = T(d); x = sum(np.sin(2 * np.pi * f * t + rng.random() * 6) for f in (1760, 2217, 2637, 3520)) / 4; return x * bell_env(len(t)) * (.6 + .4 * np.sin(2 * np.pi * 9 * t)) * .4
def sparkle():            x = np.zeros(int(.8 * SR)); [place(x, tone(rng.choice([2637, 3136, 3520, 4186]), .3, .1, (1,)) * .25, k * .06) for k in range(10)]; return x
def magic_swell(d=1.6):   t = T(d); x = sum(np.sin(2 * np.pi * f * t) for f in (262, 330, 392, 523)) / 4; return x * np.minimum(1, t / (d * .6)) * np.exp(-np.maximum(0, t - d * .6) * 4) * .5
def laser():              return glide(3000, 300, .25, r=.15, wave='sq') * .35
def teleport():           return cat(glide(200, 3000, .4, wave='sin') * .3, sparkle()[:int(.4 * SR)])
def space_drone(d=4.0):   t = T(d); return (lp(noise(d), 200) * 6 + .4 * np.sin(2 * np.pi * 42 * t)) * np.minimum(1, np.minimum(t / .6, (d - t) / .6))
def scanner(d=1.0):       t = T(d); return np.sin(2 * np.pi * (1000 + 400 * np.sign(np.sin(2 * np.pi * 6 * t))) * t) * .2 * bell_env(len(t), .2)
def radar_ping():         return tone(1320, 1.2, .5, (1, .2)) * .4
def ufo_wobble(d=1.5):    t = T(d); return np.sin(2 * np.pi * np.cumsum(600 + 200 * np.sin(2 * np.pi * 4 * t)) / SR) * .3 * bell_env(len(t), .3)
def freeze_time():        return glide(900, 120, 1.4, r=.6) * .45
def heartbeat_slowmo():   return heartbeat(2) * 1.2


# ================================================================== legacy names (used by the example scripts)
swoosh = whoosh; suck = reverse_suck; freeze = freeze_time; swell = magic_swell; zap = electric_zap; sand = sand_pour; rumble = space_drone
def rise(d=1.2): return glide(200, 1600, d) * .45
def chime(f=1318): return tone(f, 1.2, .45, (1, .4, .2)) * .45
def ribbon(): n = int(.22 * SR); return lp(noise(.22), 12) * env(n, .02, .06) * .8
def type_run(n_chars, cps=22): return typewriter(n_chars, cps)
def growl(d=1.0):
    t = T(d); saw = ((60 * t) % 1 - .5) + ((61.3 * t) % 1 - .5); return lp(saw + lp(noise(d), 60) * 2, 30) * bell_env(len(t)) * .9

# ================================================================== CATALOG (action -> sound). Copy this logic when spotting SFX.
CATALOG = {
    'camera push / slow move': 'whoosh(.6) at 30% volume, or nothing', 'whip pan / whip transition': 'whoosh_fast()', 'zoom into object / eye': 'reverse_suck()',
    'scene change, big': 'whoosh_deep()', 'flash cut': 'flash_pop()', 'iris close / end card': 'iris_close() + projector()', 'colour reveal from B&W': 'film_burn()',
    'tension before reveal': 'riser(1.5) ending ON the reveal frame + cinematic_hit()', 'freeze frame': 'record_scratch() or freeze_time()', 'text / title lands': 'pop() or stamp() for heavy words',
    'icon or chip appears': 'pop() / blip()', 'numbers counting': 'counter_roll(d)', 'inventory slot fills / upgrade': 'level_up()', 'stamp hits paper': 'stamp() + small shake',
    'typing text': 'typewriter(n_chars) + typewriter_bell() at line end', 'map pin drops': 'map_pin()', 'line / arrow draws': 'underline_draw(d)', 'checkmark / correct': 'checkmark() / success_chime()',
    'wrong / failure': 'error_buzz() or sad_trombone() for comedy', 'surprise reaction (ring eyes)': 'boing() or bonk()', 'sweat drop': 'sweat_drop()', 'wink to camera': 'wink_ding()',
    'character runs off fast': 'zip_run()', 'something rises / pops up': 'slide_whistle_up()', 'falls / drops': 'slide_whistle_down() + thud()', 'walk': 'footsteps(n, rate)', 'army march': 'march()',
    'running animal / chase': 'gallop()', 'bird reacts': 'bird_squawk()', 'birds fly off': 'wings_flap()', 'eating': 'munch()', 'crowd laughs': 'laugh_crowd()', 'crowd shocked': 'gasp_crowd()',
    'vehicle drives': 'engine(d)', 'brakes': 'tyre_skid()', 'gun fires (no hits shown)': 'machine_gun(n) + shell_casing()', 'gun jams': 'gun_jam_click()', 'bullet on armour': 'ping()',
    'electric spark': 'electric_zap() / spark_crackle()', 'machine powers down': 'power_down()', 'door / gate': 'creak() + slam_door()', 'explosion / collapse': 'explosion() + rock_tumble()',
    'earthquake': 'ground_shake()', 'fire': 'fire_crackle(d)', 'water': 'water_splash() / water_drip()', 'night ambience': 'crickets(d) quiet', 'wind / desert': 'wind(d) quiet',
    'space / cosmic': 'space_drone(d) + shimmer()', 'magic / glow': 'sparkle() / magic_swell()', 'scan / HUD': 'scanner() / radar_ping()', 'old film': 'projector(d)', 'telegraph': 'telegraph_key()',
}

ALL = {k: v for k, v in globals().items() if callable(v) and not k.startswith('_') and k not in
       ('T', 'env', 'lp', 'hp', 'noise', 'bell_env', 'tone', 'glide', 'nt', 'cat', 'gap', 'mix', 'place', 'save', 'typewriter', 'counter_roll', 'engine', 'whirr', 'projector', 'swoosh', 'suck', 'freeze', 'swell', 'zap', 'sand', 'rumble', 'rise', 'chime', 'ribbon', 'type_run', 'growl')}

if __name__ == '__main__' and len(sys.argv) > 2 and sys.argv[1] == 'preview':
    out = sys.argv[2]; os.makedirs(out, exist_ok=True); reel = []; names = []
    for name, fn in ALL.items():
        try:
            try: x = fn()
            except TypeError: x = fn(1.0)
        except Exception as e: print('FAIL', name, e); continue
        x = np.asarray(x, dtype=np.float64)
        if not len(x) or not np.isfinite(x).all(): continue
        save(x, f'{out}/{name}.mp3'); reel += [x / (np.abs(x).max() + 1e-9) * .8, gap(.35)]; names.append(name)
    save(np.concatenate(reel), f'{out}/_ALL_SFX_REEL.mp3')
    open(f'{out}/_REEL_ORDER.txt', 'w').write('\n'.join(names)); print(len(names), 'sounds ->', out)
