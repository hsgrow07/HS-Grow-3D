"""HS-Grow MUSIC BY MOOD: procedural, copyright-free music beds picked from the script's mood.
python3 music_moods.py <mood> <seconds> out.mp3 [bpm]
python3 music_moods.py score score.json out.mp3      # act-based score: [{"mood":"comedy","from":0,"to":8.2}, ...]
python3 music_moods.py preview out_dir               # 8 s demo of every mood

MOODS (pick from the script, see SKILL.md section 9):
 comedy      pizzicato + bassoon bounce          funny facts, absurd history, animals
 newsreel    lo-fi 1930s march, band-limited      old-timey intros, archival
 suspense    tremolo strings + low pulse          build-up before a reveal, mystery
 chase       fast oom-pah tuba + snare            chases, races, escapes
 epic        brass chords + timpani               big scale, armies, monuments
 triumph     fanfare in major                     endings, victories, payoff
 sad         slow piano, minor                    loss, failure, quiet beats
 mystery     music box + low drone                ancient secrets, puzzles, night
 scifi       detuned pads + arpeggio              space, science, future, tech
 lofi        soft keys + vinyl + light beat       explainers, calm education
 ancient     drone + hand drum + pentatonic flute pyramids, empires, deserts
 tension     ticking clock + heartbeat pulse      countdowns, danger
Mixed in Remotion at volume 0.16 under the VO (VO 1.0, SFX 0.32), master -14 LUFS.
Silence is a tool: drop the music to zero for 0.3-0.6 s on freeze frames and punchlines.
"""
import sys, json, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sfx_library import SR, T, env, lp, hp, noise, nt, place, save, tone, rng

def adsr(t, a, d): return np.minimum(1, t / a) * np.minimum(1, np.maximum(0, d - t) / .03)
# ---- instruments
def pluck(f, d=.35): t = T(d); return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (8 + k * 4)) / k for k in range(1, 6)) * np.minimum(1, t / .003) * .6
def bassoon(f, d=.3): t = T(d); ph = 2 * np.pi * f * t; return lp(np.sin(ph + 1.8 * np.sin(2 * ph)) * .6, 6) * adsr(t, .02, d) * np.exp(-t * 2)
def brass(f, d, br=1.0):
    t = T(d); ph = 2 * np.pi * np.cumsum(f * (1 + .006 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t / .2))) / SR
    return lp(sum(np.sin(k * ph) / k ** (1.2 - .5 * br) for k in range(1, 9)), 4) * adsr(t, .03, d) * .5
def tuba(f, d=.3): t = T(d); return lp(np.sin(2 * np.pi * f * t) + .5 * np.sin(4 * np.pi * f * t), 4) * np.minimum(1, t / .015) * np.exp(-t * 5)
def trem(f, d): t = T(d); return lp(sum(np.sin(2 * np.pi * f * k * t + k) / k for k in range(1, 6)) * (.6 + .4 * np.sin(2 * np.pi * 12 * t)), 5) * np.sin(np.linspace(0, np.pi, len(t))) ** .5 * .4
def piano(f, d=1.2): t = T(d); return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (2 + k * 1.5)) / k ** 1.3 for k in range(1, 7)) * np.minimum(1, t / .004) * .5
def musicbox(f, d=.8): t = T(d); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * f * 4.2 * t)) * np.exp(-t * 4) * .4
def pad(f, d): t = T(d); return sum(np.sin(2 * np.pi * f * dt * t) for dt in (1, 1.004, .996, 2.002)) / 4 * np.minimum(1, np.minimum(t / .4, (d - t) / .4)) * .5
def flute(f, d): t = T(d); return (np.sin(2 * np.pi * f * t * (1 + .004 * np.sin(2 * np.pi * 5 * t))) + hp(noise(d), 2) * .03) * adsr(t, .06, d) * .4
def kick(): t = T(.25); return np.sin(2 * np.pi * (60 + 90 * np.exp(-t * 30)) * t) * np.exp(-t * 9)
def snare(g=.5): n = int(SR * .14); return hp(noise(.14), 2) * env(n, .001, .03) * g
def hat(): n = int(SR * .05); return hp(noise(.05), 1) * env(n, .001, .01) * .25
def timp(f=55, d=.8): t = T(d); return (np.sin(2 * np.pi * f * t) + .4 * np.sin(2 * np.pi * f * 1.5 * t)) * np.exp(-t * 4) + lp(noise(d), 6) * np.exp(-t * 30) * .3
def handdrum(): t = T(.2); return np.sin(2 * np.pi * (180 - 200 * t) * t) * np.exp(-t * 20) * .6
def chord(fn, notes, d, g=1.0): return sum(fn(nt(m), d) for m in notes) * g / len(notes) ** .5

PROG_MAJ = [[60, 64, 67], [65, 69, 72], [67, 71, 74], [60, 64, 67]]
PROG_MIN = [[57, 60, 64], [53, 57, 60], [55, 59, 62], [57, 60, 64]]

def render(mood, secs, bpm=None):
    out = np.zeros(int(SR * (secs + 1))); b = 60 / (bpm or {'comedy': 112, 'newsreel': 116, 'suspense': 70, 'chase': 160, 'epic': 84, 'triumph': 100,
        'sad': 66, 'mystery': 76, 'scifi': 96, 'lofi': 82, 'ancient': 90, 'tension': 100}[mood])
    nb = int(secs / b) + 1
    for i in range(nb):
        s = i * b; bar = (i // 4) % 4; beat = i % 4
        if mood == 'comedy':
            place(out, pluck(nt([48, 55, 52, 55][beat] + [0, 5, 7, 0][bar])), s, .9)
            if beat in (1, 3): place(out, bassoon(nt([67, 69, 71, 72][(i // 2) % 4]), b * .8), s, .5)
        elif mood == 'newsreel':
            place(out, tuba(nt([43, 50][beat % 2] + [0, 5, 7, 0][bar])), s, .9); place(out, snare(.35), s + b / 2)
            if beat == 0: place(out, chord(brass, [m + 12 for m in PROG_MAJ[bar]], b * 2, .5), s)
        elif mood == 'suspense':
            if beat == 0: place(out, chord(trem, [m - 12 for m in PROG_MIN[bar]], b * 4, .9), s)
            place(out, kick() * .5, s)
        elif mood == 'chase':
            place(out, tuba(nt([41, 48][i % 2] + [0, 2, 5, 7][bar]), b * .6), s); place(out, snare(.4), s + b / 2); place(out, hat(), s + b * .75)
            if beat == 0: place(out, chord(brass, [m + 12 for m in PROG_MAJ[bar]], b * .5, .4), s)
        elif mood == 'epic':
            if beat == 0: place(out, chord(brass, PROG_MIN[bar], b * 4, .8), s); place(out, timp(nt(45 + [0, -4, -2, 0][bar])), s)
            if beat == 2: place(out, timp(nt(45)) * .6, s)
        elif mood == 'triumph':
            if beat == 0: place(out, chord(brass, [m + 12 for m in PROG_MAJ[bar]], b * 3.8, 1.0), s); place(out, timp(55), s)
            place(out, snare(.25), s + b / 2)
        elif mood == 'sad':
            place(out, piano(nt(PROG_MIN[bar][beat % 3] + 12), b * 2), s, .7)
            if beat == 0: place(out, piano(nt(PROG_MIN[bar][0] - 12), b * 4), s, .6)
        elif mood == 'mystery':
            place(out, musicbox(nt([72, 75, 79, 82, 79, 75, 74, 70][i % 8])), s, .7)
            if i % 8 == 0: place(out, pad(nt(45), b * 8) * .6, s)
        elif mood == 'scifi':
            if beat == 0: place(out, chord(pad, PROG_MIN[bar], b * 4, 1.0), s)
            for k in range(2): place(out, tone(nt(PROG_MIN[bar][(i * 2 + k) % 3] + 24), .15, .08, (1, .2)) * .3, s + k * b / 2)
        elif mood == 'lofi':
            if beat == 0: place(out, chord(piano, PROG_MAJ[bar], b * 4, .7), s)
            place(out, kick() * .6 if beat in (0, 2) else snare(.25), s); place(out, hat(), s + b / 2)
        elif mood == 'ancient':
            if i % 8 == 0: place(out, pad(nt(38), b * 8) + pad(nt(45), b * 8), s, .7)
            place(out, handdrum(), s, .9 if beat == 0 else .5); place(out, handdrum() * .4, s + b * .5)
            if beat == 0 and bar % 2 == 0: place(out, flute(nt([69, 72, 74, 76, 79][(i // 4) % 5]), b * 2), s)
        elif mood == 'tension':
            place(out, tone(2400, .03, .006, (1,)) * .5, s); place(out, tone(1800, .03, .006, (1,)) * .4, s + b / 2)
            if beat == 0: place(out, kick() * .8, s); place(out, kick() * .5, s + .22)
    x = out[:int(SR * secs)]; fade = int(SR * .8); x[-fade:] *= np.linspace(1, 0, fade); x[:int(SR * .05)] *= np.linspace(0, 1, int(SR * .05))
    return x

def score(spec, total=None):
    """Act-based score: each act its own mood, with 0.25 s crossfades. Leave gaps between acts for silent beats."""
    end = total or max(a['to'] for a in spec); out = np.zeros(int(SR * (end + 1)))
    for a in spec:
        x = render(a['mood'], a['to'] - a['from'], a.get('bpm')); f = int(SR * .25)
        x[:f] *= np.linspace(0, 1, f); place(out, x * a.get('gain', 1.0), a['from'])
    return out[:int(SR * end)]

if __name__ == '__main__':
    if sys.argv[1] == 'preview':
        d = sys.argv[2]; os.makedirs(d, exist_ok=True)
        for m in ['comedy', 'newsreel', 'suspense', 'chase', 'epic', 'triumph', 'sad', 'mystery', 'scifi', 'lofi', 'ancient', 'tension']:
            save(render(m, 8), f'{d}/{m}.mp3', '128k'); print(m)
    elif sys.argv[1] == 'score':
        save(score(json.load(open(sys.argv[2]))), sys.argv[3])
    else:
        save(render(sys.argv[1], float(sys.argv[2]), float(sys.argv[4]) if len(sys.argv) > 4 else None), sys.argv[3])
