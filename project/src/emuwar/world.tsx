import React from 'react';
import {useCurrentFrame, random} from 'remotion';
import {W, H, INK, ip, eo, Layer, Svg, Glow, CamS} from '../sunwire/toon';

// ---------- palettes ----------
export const PAL = {
  day: {sky: ['#6fb6ea', '#bfe2f2', '#f8e3b0'], far: '#a59ccc', mid: '#c4977a', wheat: '#e9b64a', wheatD: '#c48a2c', dirt: '#c8743f', dirtD: '#a85a2e', sun: '#fff1c2'},
  dusk: {sky: ['#2c2160', '#b8546a', '#ffb062'], far: '#5a3a72', mid: '#7a4560', wheat: '#d08a3a', wheatD: '#9a5a26', dirt: '#8f4a2a', dirtD: '#6e3620', sun: '#ffd27a'},
  sunset: {sky: ['#3a2a78', '#e0607a', '#ffc070'], far: '#6a4080', mid: '#8a4a66', wheat: '#d8904a', wheatD: '#a0602e', dirt: '#7a3e2a', dirtD: '#5a2a1e', sun: '#ffe08a'},
};
export type PalK = keyof typeof PAL;

export const Shadow: React.FC<{x: number; y: number; rx: number; o?: number}> = ({x, y, rx, o = .3}) => <ellipse cx={x} cy={y} rx={rx} ry={rx * .14} fill="#1a0e08" opacity={o} />;

// ---------- landscape layers ----------
const hills = (base: number, amp: number, k: number, off: number, seed: number) => {
  const pts: string[] = [];
  for (let x = -100; x <= W + 100; x += 30) { const u = x + off; pts.push(`${x},${base - amp * (0.55 + 0.45 * Math.sin(u * k + seed)) - amp * .25 * Math.sin(u * k * 2.7 + seed * 3)}`); }
  return `M-100,${H} L${pts.join(' L')} L${W + 100},${H} Z`;
};
export const Wheat: React.FC<{y: number; h: number; n: number; pal: PalK; off?: number; seed?: string; s?: number; gone?: (i: number) => number}> = ({y, h, n, pal, off = 0, seed = 'w', s = 1, gone}) => {
  const f = useCurrentFrame(); const P = PAL[pal];
  const span = W + 240;
  return <g>
    <rect x={-100} y={y + h * .35} width={W + 200} height={H} fill={P.wheatD} />
    <rect x={-100} y={y + h * .2} width={W + 200} height={h * .6} fill={P.wheat} />
    {Array.from({length: n}).map((_, i) => {
      const x = ((i * span / n + random(seed + i) * 30 + off) % span + span) % span - 120;
      const g = gone ? gone(i) : 0; if (g >= 1) return <line key={i} x1={x} y1={y + h * .35} x2={x} y2={y + h * .25} stroke={P.wheatD} strokeWidth={5 * s} />;
      const hh = h * (0.75 + random(seed + 'h' + i) * .35) * (1 - g);
      const sw = Math.sin(f / 14 + i * .7) * 10 * s;
      return <g key={i}>
        <path d={`M${x},${y + h * .4} Q${x + sw * .3},${y + h * .4 - hh * .5} ${x + sw},${y + h * .4 - hh}`} stroke={P.wheatD} strokeWidth={4 * s} fill="none" />
        <ellipse cx={x + sw} cy={y + h * .4 - hh - 14 * s} rx={7 * s} ry={20 * s} fill={i % 3 ? P.wheat : '#f6d36e'} stroke={INK} strokeWidth={2.5 * s} transform={`rotate(${sw} ${x + sw} ${y + h * .4 - hh})`} />
      </g>;
    })}
  </g>;
};
export const Land: React.FC<{cam: CamS; pal: PalK; hz?: number; gy?: number; sun?: [number, number]; scroll?: number; dam?: boolean; wheat?: boolean}> = ({cam, pal, hz = 1000, gy = 1450, sun = [780, 560], scroll = 0, dam, wheat = true}) => {
  const P = PAL[pal];
  return <>
    <div style={{position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${P.sky[0]} 0%, ${P.sky[1]} 42%, ${P.sky[2]} 62%)`}} />
    <Layer cam={cam} p={.05}><Glow x={sun[0]} y={sun[1]} r={pal === 'day' ? 340 : 520} c={P.sun} o={.9} /><Svg><circle cx={sun[0]} cy={sun[1]} r={pal === 'day' ? 70 : 110} fill={P.sun} opacity={.95} /></Svg></Layer>
    <Layer cam={cam} p={.15} blur={2}><Svg><path d={hills(hz, 140, .004, scroll * .15, 1)} fill={P.far} opacity={.85} /></Svg></Layer>
    <Layer cam={cam} p={.3} blur={1.2}><Svg><path d={hills(hz + 40, 90, .007, scroll * .3, 4)} fill={P.mid} />
      {dam && <><ellipse cx={380} cy={hz + 70} rx={420} ry={46} fill={pal === 'day' ? '#7ac0e0' : '#e89a7a'} stroke={INK} strokeWidth={4} /><ellipse cx={420} cy={hz + 64} rx={260} ry={14} fill="#fff" opacity={.35} /></>}
    </Svg></Layer>
    {wheat && <Layer cam={cam} p={.55} blur={.6}><Svg><Wheat y={hz + 50} h={110} n={70} pal={pal} off={-scroll * .55} seed="wf" s={.6} /></Svg></Layer>}
    <Layer cam={cam} p={1}><Svg>
      <rect x={-200} y={gy} width={W + 400} height={H} fill={P.dirt} />
      <rect x={-200} y={gy} width={W + 400} height={14} fill={P.dirtD} />
      {Array.from({length: 18}).map((_, i) => { const span = W + 300; const x = ((i * 97 + random('st' + i) * 60 - scroll) % span + span) % span - 150; const yy = gy + 40 + random('sy' + i) * (H - gy - 60);
        return <ellipse key={i} cx={x} cy={yy} rx={10 + random('sr' + i) * 26} ry={5 + random('sq' + i) * 8} fill={P.dirtD} opacity={.6} />; })}
    </Svg></Layer>
  </>;
};

// ---------- the emu ----------
export type EmuEye = 'dot' | 'wide' | 'half' | 'wink' | 'ring' | 'angry';
const spikyEllipse = (rx: number, ry: number, n: number, seed: string) => Array.from({length: n + 1}).map((_, i) => {
  const a = i / n * Math.PI * 2; const down = Math.max(0, Math.sin(a));
  const ext = (i % 2 ? 1 : .25) * (8 + down * 34 + random(seed + i) * 8);
  return `${i ? 'L' : 'M'}${Math.cos(a) * (rx + ext * .6)},${Math.sin(a) * (ry + ext)}`;
}).join(' ') + 'Z';
export const Emu: React.FC<{x: number; y: number; s?: number; ph?: number; stride?: number; flip?: boolean; head?: [number, number]; hr?: number; eye?: EmuEye;
  open?: number; helmet?: boolean; c?: string; shadow?: boolean; beakItem?: React.ReactNode; turret?: number; look?: [number, number]; sil?: string; crouch?: number}> =
  ({x, y, s = 1, ph = 0, stride = 0, flip, head = [0, 0], hr = 0, eye = 'dot', open = 0, helmet, c = '#5a4838', shadow = true, beakItem, turret = 0, look = [0, 0], sil, crouch = 0}) => {
  const bob = -Math.abs(Math.sin(ph)) * 16 * stride + crouch * 60;
  const body = sil ?? c; const legC = sil ?? '#7f8496'; const skin = sil ?? '#9fb5d2'; const dark = sil ?? '#3a2e26';
  const L = 140 - crouch * 10;
  const leg = (p: number, back: boolean) => {
    const fx = Math.sin(p) * 95 * stride + (back ? -14 : 10), lift = Math.max(0, Math.cos(p)) * 60 * stride;
    const hx = back ? -24 : 0, hy = -250 + bob;
    const vx = fx - hx, vy = -lift - hy; const d = Math.min(2 * L - 1, Math.hypot(vx, vy));
    const mx = (hx + fx) / 2, my = (hy - lift) / 2; const nx = -vy / Math.hypot(vx, vy), ny = vx / Math.hypot(vx, vy);
    const hh = Math.sqrt(Math.max(0, L * L - (d / 2) ** 2)); const jx = mx + nx * hh, jy = my + ny * hh;
    const col = back ? (sil ?? '#62667a') : legC;
    const toes = `M${fx},${-lift} l46,${4} M${fx},${-lift} l34,${-8} M${fx},${-lift} l-26,${2}`;
    return <g>
      <path d={`M${hx},${hy} L${jx},${jy} L${fx},${-lift}`} stroke={INK} strokeWidth={26} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <path d={`M${hx},${hy} L${jx},${jy} L${fx},${-lift}`} stroke={col} strokeWidth={15} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <path d={toes} stroke={INK} strokeWidth={15} strokeLinecap="round" /><path d={toes} stroke={col} strokeWidth={7} strokeLinecap="round" />
      <circle cx={jx} cy={jy} r={11} fill={col} stroke={INK} strokeWidth={4} />
    </g>;
  };
  const cy = -345 + bob;
  const nb: [number, number] = [105, cy - 30]; const hp: [number, number] = [185 + head[0], -620 + head[1] + bob]; const nc: [number, number] = [210 + head[0] * .3, cy - 120];
  const t = .45; const sx = (1 - t) ** 2 * nb[0] + 2 * (1 - t) * t * nc[0] + t * t * hp[0], sy = (1 - t) ** 2 * nb[1] + 2 * (1 - t) * t * nc[1] + t * t * hp[1];
  const c2x = (1 - t) * nc[0] + t * hp[0], c2y = (1 - t) * nc[1] + t * hp[1];
  const ex = 6 + look[0] * 7, ey = -12 + look[1] * 6;
  const eyeEl = (() => {
    switch (eye) {
      case 'wink': return <path d="M-10,-12 q16,12 32,0" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />;
      case 'half': return <g><circle cx={6} cy={-12} r={18} fill="#fff" stroke={INK} strokeWidth={5} /><circle cx={ex + 2} cy={ey + 4} r={6} fill={INK} /><path d="M-13,-12 a19,19 0 0 1 38,0 Z" fill={skin} stroke={INK} strokeWidth={5} /></g>;
      case 'wide': return <g><circle cx={6} cy={-12} r={22} fill="#fff" stroke={INK} strokeWidth={5} /><circle cx={ex} cy={ey} r={3.5} fill={INK} /></g>;
      case 'ring': return <g><circle cx={6} cy={-12} r={20} fill="#fff" stroke={INK} strokeWidth={5} /><circle cx={ex} cy={ey} r={8} fill={INK} /><circle cx={ex + 3} cy={ey - 3} r={2.5} fill="#fff" /></g>;
      case 'angry': return <g><circle cx={6} cy={-12} r={18} fill="#fff" stroke={INK} strokeWidth={5} /><circle cx={ex} cy={ey} r={7} fill={INK} /><path d="M-14,-34 L28,-22" stroke={INK} strokeWidth={7} strokeLinecap="round" /></g>;
      default: return <g><circle cx={6} cy={-12} r={18} fill="#fff" stroke={INK} strokeWidth={5} /><circle cx={ex} cy={ey} r={7} fill={INK} /><circle cx={ex + 2.5} cy={ey - 2.5} r={2.2} fill="#fff" /></g>;
    }
  })();
  return <g transform={`translate(${x},${y}) scale(${(flip ? -1 : 1) * s},${s})`}>
    {shadow && <Shadow x={0} y={4} rx={170} o={.32} />}
    {leg(ph + Math.PI, true)}
    {/* body */}
    <g transform={`translate(0,${cy}) rotate(-8)`}>
      <path d={spikyEllipse(165, 108, 46, 'eb')} fill={body} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {!sil && <>{[[-90, -20], [-40, 10], [10, -30], [60, 0], [-10, 40], [-70, 40], [40, 45]].map(([a, b], i) => <path key={i} d={`M${a},${b} q20,22 6,48`} stroke="#7a6450" strokeWidth={6} fill="none" strokeLinecap="round" />)}
        <path d="M-130,-40 Q-40,-100 90,-60" stroke="#76604c" strokeWidth={10} fill="none" strokeLinecap="round" opacity={.8} /></>}
      {turret > 0 && <g transform={`translate(-10,-110) scale(${turret})`}>
        <rect x={-80} y={-60} width={160} height={70} rx={14} fill="#6a7244" stroke={INK} strokeWidth={6} />
        <rect x={60} y={-44} width={170} height={22} fill="#565d36" stroke={INK} strokeWidth={6} />
        <circle cx={-30} cy={-26} r={10} fill="#3a3f24" /><path d="M-60,-60 L-60,-90 L-30,-90" stroke={INK} strokeWidth={6} fill="none" />
      </g>}
    </g>
    {/* neck */}
    <path d={`M${nb[0]},${nb[1]} Q${nc[0]},${nc[1]} ${hp[0]},${hp[1]}`} stroke={INK} strokeWidth={50} fill="none" strokeLinecap="round" />
    <path d={`M${nb[0]},${nb[1]} Q${nc[0]},${nc[1]} ${hp[0]},${hp[1]}`} stroke={dark} strokeWidth={36} fill="none" strokeLinecap="round" />
    <path d={`M${sx},${sy} Q${c2x},${c2y} ${hp[0]},${hp[1]}`} stroke={skin} strokeWidth={26} fill="none" strokeLinecap="round" />
    {/* head */}
    <g transform={`translate(${hp[0]},${hp[1]}) rotate(${hr})`}>
      {[-30, -14, 2, 18].map((d, i) => <path key={i} d={`M${d},-30 l${-8 + i * 2},-26`} stroke={dark} strokeWidth={9} strokeLinecap="round" />)}
      <ellipse cx={0} cy={0} rx={46} ry={40} fill={skin} stroke={INK} strokeWidth={6} />
      <g transform={`rotate(${open * 28} 34 8)`}><path d="M32,8 Q66,14 92,10 Q70,24 34,20 Z" fill="#4a3c3a" stroke={INK} strokeWidth={5} strokeLinejoin="round" /></g>
      <path d="M30,-4 Q70,-14 100,4 Q72,10 32,10 Z" fill="#3e3236" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {open > .3 && <path d="M40,12 Q60,18 78,14" stroke="#c9566a" strokeWidth={6} />}
      {beakItem && <g transform="translate(84,10)">{beakItem}</g>}
      {!sil && eyeEl}
      {helmet && <g transform="translate(-6,-36) rotate(-8)">
        <path d="M-50,0 Q-48,-62 0,-64 Q48,-62 50,0 Z" fill="#6f7a3c" stroke={INK} strokeWidth={5} />
        <path d="M-82,0 Q0,16 82,0 Q90,8 80,14 Q0,30 -80,14 Q-90,8 -82,0 Z" fill="#5d6832" stroke={INK} strokeWidth={5} /></g>}
    </g>
    {leg(ph, false)}
  </g>;
};

// ---------- props ----------
export const Helmet: React.FC<{x: number; y: number; s?: number; r?: number}> = ({x, y, s = 1, r = 0}) => <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
  <path d="M-78,0 Q-74,-86 0,-88 Q74,-86 78,0 Z" fill="#6f7a3c" stroke={INK} strokeWidth={6} />
  <path d="M-128,-2 Q0,20 128,-2 Q138,10 126,18 Q0,38 -126,18 Q-138,10 -128,-2 Z" fill="#5d6832" stroke={INK} strokeWidth={6} />
</g>;
export const LewisGun: React.FC<{x: number; y: number; s?: number; r?: number; flip?: boolean; mag?: [number, number, number]; tripod?: boolean; flash?: number}> = ({x, y, s = 1, r = 0, flip, mag = [0, 0, 0], tripod = true, flash = 0}) => (
  <g transform={`translate(${x},${y}) scale(${(flip ? -1 : 1) * s},${s}) rotate(${r})`}>
    {tripod && <g stroke={INK} strokeWidth={14} strokeLinecap="round"><line x1={0} y1={10} x2={-70} y2={120} /><line x1={0} y1={10} x2={60} y2={120} /><line x1={0} y1={10} x2={8} y2={110} />
      <g stroke="#4a4a52" strokeWidth={7}><line x1={0} y1={10} x2={-70} y2={120} /><line x1={0} y1={10} x2={60} y2={120} /><line x1={0} y1={10} x2={8} y2={110} /></g></g>}
    <path d="M-170,6 L-60,-14 L-50,14 L-160,30 Z" fill="#8a5530" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-44,10 L-58,58 L-36,60 L-24,14 Z" fill="#6a4026" stroke={INK} strokeWidth={5} />
    <rect x={-60} y={-24} width={110} height={40} rx={6} fill="#3c3c44" stroke={INK} strokeWidth={6} />
    <rect x={50} y={-22} width={180} height={36} rx={8} fill="#4c4c56" stroke={INK} strokeWidth={6} />
    {Array.from({length: 8}).map((_, i) => <line key={i} x1={66 + i * 20} y1={-20} x2={66 + i * 20} y2={12} stroke="#2a2a30" strokeWidth={4} />)}
    <rect x={228} y={-10} width={40} height={14} fill="#2a2a30" stroke={INK} strokeWidth={4} />
    <g transform={`translate(${mag[0]},${mag[1]}) rotate(${mag[2]} -4 -40)`}>
      <ellipse cx={-4} cy={-38} rx={64} ry={14} fill="#55555f" stroke={INK} strokeWidth={5} /><rect x={-68} y={-52} width={128} height={14} fill="#55555f" />
      <ellipse cx={-4} cy={-52} rx={64} ry={14} fill="#6a6a76" stroke={INK} strokeWidth={5} /><circle cx={-4} cy={-52} r={10} fill="#2a2a30" />
    </g>
    {flash > 0 && <path d="M270,-4 l60,-30 l-20,30 l70,0 l-70,16 l30,30 l-70,-26 Z" fill="#ffe27a" stroke="#ff9a2e" strokeWidth={4} opacity={flash} />}
  </g>
);
export const Truck: React.FC<{x: number; y: number; s?: number; roll: number; bounce?: number; tilt?: number; children?: React.ReactNode; front?: React.ReactNode; cab?: React.ReactNode; sil?: string}> = ({x, y, s = 1, roll, bounce = 0, tilt = 0, children, front, cab, sil}) => {
  const G = sil ?? '#5f6b3a', GD = sil ?? '#4a5530', WD = sil ?? '#7d6440';
  const wheel = (cx: number) => <g transform={`translate(${cx},-62)`}>
    <circle r={62} fill="#1f1c22" stroke={INK} strokeWidth={6} /><circle r={34} fill={sil ?? '#8a8a72'} stroke={INK} strokeWidth={5} />
    <g transform={`rotate(${roll})`}>{[0, 60, 120].map((a) => <line key={a} x1={0} y1={-32} x2={0} y2={32} stroke={INK} strokeWidth={6} transform={`rotate(${a})`} />)}</g>
    <circle r={9} fill={INK} />
  </g>;
  return <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={380} ry={30} fill="#1a0e08" opacity={.3} />
    <g transform={`translate(0,${bounce}) rotate(${tilt} 0 -100)`}>
      <rect x={-340} y={-140} width={660} height={34} fill="#2a2a24" stroke={INK} strokeWidth={5} />
      {children}
      <rect x={-340} y={-180} width={380} height={42} fill={WD} stroke={INK} strokeWidth={6} />
      {[-300, -220, -140, -60].map((d) => <line key={d} x1={d} y1={-178} x2={d} y2={-140} stroke={INK} strokeWidth={4} />)}
      <path d="M40,-140 L40,-330 Q40,-345 56,-345 L176,-345 Q192,-345 192,-330 L192,-140 Z" fill={G} stroke={INK} strokeWidth={6} />
      <rect x={66} y={-318} width={100} height={84} rx={6} fill={sil ?? '#bfe3f0'} stroke={INK} strokeWidth={5} />
      {cab}
      <path d="M192,-240 L340,-240 Q362,-240 362,-218 L362,-140 L192,-140 Z" fill={G} stroke={INK} strokeWidth={6} />
      {[220, 250, 280, 310].map((d) => <line key={d} x1={d} y1={-224} x2={d} y2={-160} stroke={GD} strokeWidth={6} />)}
      <rect x={358} y={-236} width={20} height={96} fill="#3a3a32" stroke={INK} strokeWidth={4} />
      <circle cx={368} cy={-256} r={18} fill={sil ?? '#ffe7a0'} stroke={INK} strokeWidth={5} />
      <path d="M-300,-118 Q-220,-196 -140,-118" fill={GD} stroke={INK} strokeWidth={5} /><path d="M170,-118 Q250,-196 330,-118" fill={GD} stroke={INK} strokeWidth={5} />
    </g>
    {wheel(-220)}{wheel(250)}
    {front}
  </g>;
};
export const Pop: React.FC<{t: string; x: number; y: number; at: number; c?: string; size?: number; r?: number; until?: number}> = ({t, x, y, at, c = '#ffe26a', size = 110, r = -6, until = 9999}) => {
  const f = useCurrentFrame(); if (f < at || f > until) return null;
  const k = ip(f, [at, at + 4], [.4, 1], eo) * (1 + .06 * Math.max(0, 1 - (f - at) / 6));
  return <Svg><text x={x} y={y} textAnchor="middle" fontFamily="Montserrat, Arial Black, sans-serif" fontSize={size} fontWeight={900} fill={c} stroke={INK} strokeWidth={size / 12} paintOrder="stroke" strokeLinejoin="round"
    transform={`translate(${x} ${y}) rotate(${r}) scale(${k}) translate(${-x} ${-y})`} opacity={ip(f, [until - 4, until], [1, 0])}>{t}</text></Svg>;
};
export const Dust: React.FC<{x: number; y: number; at: number; n?: number; seed?: string; dir?: number; c?: string; dur?: number; size?: number}> = ({x, y, at, n = 8, seed = 'd', dir = -1, c = '#e8c49a', dur = 22, size = 1}) => {
  const f = useCurrentFrame(); const t = f - at; if (t < 0 || t > dur) return null; const k = t / dur;
  return <g>{Array.from({length: n}).map((_, i) => {
    const a = random(seed + i), v = 3 + a * 6;
    return <circle key={i} cx={x + dir * (v * t + i * 8)} cy={y - 10 - random(seed + 'y' + i) * 40 * k - i * 3} r={(18 + 30 * k + a * 14) * size} fill={c} stroke={INK} strokeWidth={3} opacity={(1 - k) * .85} />;
  })}</g>;
};
export const SpeedLines: React.FC<{o?: number; seed?: string}> = ({o = .5, seed = 'sl'}) => {
  const f = useCurrentFrame();
  return <Svg>{Array.from({length: 14}).map((_, i) => { const y = 200 + random(seed + i) * 1500; const x = ((W + 400) - ((f * 70 + random(seed + 'x' + i) * 2000) % (W + 800)));
    return <line key={i} x1={x} y1={y} x2={x + 260} y2={y} stroke="#fff" strokeWidth={5} opacity={o} strokeLinecap="round" />; })}</Svg>;
};
export const Sandbags: React.FC<{x: number; y: number; cols: number; rows: number}> = ({x, y, cols, rows}) => <g>
  {Array.from({length: rows}).map((_, r) => Array.from({length: cols - (r % 2 ? 1 : 0)}).map((_, c) => {
    const bx = x + c * 120 + (r % 2 ? 60 : 0), by = y + r * 62;
    return <g key={`${r}-${c}`}><rect x={bx} y={by} width={124} height={70} rx={30} fill={r % 2 ? '#b89a68' : '#c8aa76'} stroke={INK} strokeWidth={6} />
      <path d={`M${bx + 30},${by + 20} q30,10 64,0`} stroke="#9a7c4c" strokeWidth={4} fill="none" /></g>;
  }))}
</g>;
