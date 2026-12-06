// EmuWar Director's Cut: cinematic kit (film look, transitions, camera shake, HUD, map, paper props)
import React from 'react';
import {AbsoluteFill, useCurrentFrame, random} from 'remotion';
import {W, H, INK, ip, eo, eio, Svg} from '../sunwire/toon';

export const MONT = 'Montserrat, Arial Black, sans-serif';
export const SERIF = '"Playfair Display", Georgia, serif';
export const MONO = '"Courier Prime", "Courier New", monospace';

// ---------- camera shake (deterministic) ----------
export const shake = (f: number, amt: number, seed = 's') => amt <= 0 ? {x: 0, y: 0, r: 0} : ({
  x: (random(seed + Math.floor(f)) - .5) * 2 * amt, y: (random(seed + 'y' + Math.floor(f)) - .5) * 2 * amt, r: (random(seed + 'r' + Math.floor(f)) - .5) * amt * .08,
});
export const Shake: React.FC<{amt: number; seed?: string; children: React.ReactNode}> = ({amt, seed = 's', children}) => {
  const f = useCurrentFrame(); const s = shake(f, amt, seed);
  return <AbsoluteFill style={{transform: `translate(${s.x}px,${s.y}px) rotate(${s.r}deg)`}}>{children}</AbsoluteFill>;
};

// ---------- 1930s newsreel film look ----------
export const FilmLook: React.FC<{amt?: number; children: React.ReactNode; weave?: boolean}> = ({amt = 1, children, weave = true}) => {
  const f = useCurrentFrame();
  const flick = 1 + (random('fl' + f) - .5) * .16 * amt;
  const wx = weave ? (random('wx' + Math.floor(f / 2)) - .5) * 5 * amt : 0, wy = weave ? (random('wy' + Math.floor(f / 2)) - .5) * 4 * amt : 0;
  return <AbsoluteFill>
    <AbsoluteFill style={{filter: amt > 0 ? `grayscale(${amt}) sepia(${.35 * amt}) contrast(${1 + .25 * amt}) brightness(${flick})` : undefined, transform: `translate(${wx}px,${wy}px)`}}>{children}</AbsoluteFill>
    {amt > 0 && <FilmDirt amt={amt} />}
  </AbsoluteFill>;
};
export const FilmDirt: React.FC<{amt?: number}> = ({amt = 1}) => {
  const f = useCurrentFrame();
  const scr = Array.from({length: 3}).map((_, i) => ({x: random('sx' + i + Math.floor(f / 3)) * W, o: random('so' + i + f) > .45 ? .5 : 0, w: 1.5 + random('sw' + i) * 2}));
  const specks = Array.from({length: 7}).map((_, i) => ({x: random('px' + i + f) * W, y: random('py' + i + f) * H, r: 2 + random('pr' + i + f) * 7, o: random('po' + i + f) > .5 ? .7 : 0}));
  return <AbsoluteFill style={{opacity: amt, pointerEvents: 'none'}}>
    <svg width={W} height={H}>
      {scr.map((s, i) => <line key={i} x1={s.x} y1={0} x2={s.x + 6} y2={H} stroke={i % 2 ? '#fff' : '#1a1208'} strokeWidth={s.w} opacity={s.o} />)}
      {specks.map((s, i) => <circle key={'p' + i} cx={s.x} cy={s.y} r={s.r} fill={i % 3 ? '#14100a' : '#fffbe8'} opacity={s.o} />)}
    </svg>
    <AbsoluteFill style={{boxShadow: 'inset 0 0 260px 90px rgba(20,12,4,.85)', borderRadius: 60}} />
  </AbsoluteFill>;
};

// ---------- light leak / bloom ----------
export const LightLeak: React.FC<{o: number; x?: number; y?: number; c?: string}> = ({o, x = 900, y = 300, c = '255,150,60'}) => o <= 0 ? null : (
  <AbsoluteFill style={{mixBlendMode: 'screen', opacity: o, background: `radial-gradient(ellipse 60% 45% at ${x}px ${y}px, rgba(${c},.95), rgba(${c},.35) 40%, transparent 75%)`}} />
);
export const Grade: React.FC<{c: string; o: number; mode?: React.CSSProperties['mixBlendMode']}> = ({c, o, mode = 'soft-light'}) => <AbsoluteFill style={{background: c, opacity: o, mixBlendMode: mode}} />;

// ---------- type ----------
export const Txt: React.FC<{t: string; x: number; y: number; size: number; c?: string; stroke?: number; font?: string; w?: number; anchor?: 'middle' | 'start' | 'end'; r?: number; s?: number; o?: number; ls?: number; sc?: string}> =
  ({t, x, y, size, c = '#fff', stroke, font = MONT, w = 900, anchor = 'middle', r = 0, s = 1, o = 1, ls = 0, sc = INK}) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={font} fontSize={size} fontWeight={w} fill={c} stroke={stroke ? sc : undefined} strokeWidth={stroke} paintOrder="stroke" strokeLinejoin="round" letterSpacing={ls}
    opacity={o} transform={`translate(${x} ${y}) rotate(${r}) scale(${s}) translate(${-x} ${-y})`}>{t}</text>
);
// pop-in title: scale overshoot
export const popK = (f: number, at: number, until = 99999) => f < at || f > until ? 0 : ip(f, [at, at + 3, at + 6], [.3, 1.15, 1], eo) * ip(f, [until - 4, until], [1, 0]);

// ---------- stamp slam ----------
export const Stamp: React.FC<{t: string; x: number; y: number; at: number; c?: string; r?: number; size?: number; w?: number}> = ({t, x, y, at, c = '#c8302a', r = -12, size = 110, w = 560}) => {
  const f = useCurrentFrame(); if (f < at) return null;
  const k = ip(f, [at, at + 4], [2.4, 1], eo); const o = ip(f, [at, at + 2], [0, .92]);
  return <g opacity={o} transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}>
    <rect x={-w / 2} y={-size * .78} width={w} height={size * 1.18} rx={18} fill="none" stroke={c} strokeWidth={12} />
    <rect x={-w / 2 + 16} y={-size * .78 + 16} width={w - 32} height={size * 1.18 - 32} rx={10} fill="none" stroke={c} strokeWidth={4} />
    <text x={0} y={size * .22} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={size * .72} fill={c} letterSpacing={4}>{t}</text>
    {/* ink wear */}
    {Array.from({length: 18}).map((_, i) => <circle key={i} cx={(random('stw' + t + i) - .5) * w} cy={(random('sth' + t + i) - .5) * size} r={3 + random('str' + t + i) * 9} fill="#f3ead2" opacity={.8} />)}
  </g>;
};

// ---------- paper ----------
export const PaperDefs: React.FC<{id?: string}> = ({id = 'pap'}) => <defs>
  <filter id={id} x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves={3} seed={3} /><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .33  0 0 0 0 .18  0 0 0 .16 0" /><feComposite in2="SourceGraphic" operator="in" /></filter>
</defs>;

// ---------- Australia (cartoon outline, 1000 x 950 space) ----------
const AUS = [[30, 330], [10, 420], [40, 520], [60, 620], [50, 700], [130, 720], [260, 690], [330, 660], [420, 640], [500, 660], [540, 700], [575, 670], [600, 720], [620, 700], [660, 760], [700, 790], [770, 815], [800, 840], [850, 800], [900, 760], [935, 660], [950, 620], [975, 550], [975, 470], [960, 420], [900, 330], [870, 280], [830, 220], [800, 170], [780, 110], [730, 0], [710, 60], [700, 150], [650, 220], [620, 180], [610, 100], [600, 60], [520, 40], [470, 60], [420, 90], [380, 140], [360, 170], [320, 140], [280, 110], [250, 150], [200, 230], [140, 260], [110, 290]];
const smoothPath = (pts: number[][]) => {
  let d = `M${(pts[0][0] + pts[1][0]) / 2},${(pts[0][1] + pts[1][1]) / 2}`;
  for (let i = 1; i <= pts.length; i++) { const p = pts[i % pts.length], q = pts[(i + 1) % pts.length]; d += ` Q${p[0]},${p[1]} ${(p[0] + q[0]) / 2},${(p[1] + q[1]) / 2}`; }
  return d + 'Z';
};
export const AUS_D = smoothPath(AUS);
export const TAS_D = smoothPath([[760, 870], [830, 860], [840, 910], [800, 950], [770, 920]]);

// ---------- tiny map emu icon ----------
export const EmuIcon: React.FC<{x: number; y: number; s?: number; flip?: boolean; ph?: number; c?: string}> = ({x, y, s = 1, flip, ph = 0, c = '#3a2c22'}) => (
  <g transform={`translate(${x},${y}) scale(${(flip ? -1 : 1) * s},${s})`}>
    <line x1={-3} y1={0} x2={-6 + Math.sin(ph) * 4} y2={14} stroke={c} strokeWidth={2.5} strokeLinecap="round" />
    <line x1={3} y1={0} x2={6 - Math.sin(ph) * 4} y2={14} stroke={c} strokeWidth={2.5} strokeLinecap="round" />
    <ellipse cx={0} cy={-4} rx={11} ry={7} fill={c} />
    <path d="M8,-6 Q12,-16 13,-22" stroke={c} strokeWidth={3.5} fill="none" strokeLinecap="round" />
    <circle cx={14} cy={-23} r={3.5} fill={c} /><path d="M16,-23 l5,1 l-5,1z" fill={c} />
  </g>
);
export const WheatIcon: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
    {[-8, 0, 8].map((d, i) => <g key={i} transform={`rotate(${d * 2})`}><line x1={0} y1={14} x2={0} y2={-12} stroke="#a8761e" strokeWidth={2.5} />
      {[0, 1, 2].map((k) => <g key={k}><ellipse cx={-3} cy={-10 + k * 6} rx={2.6} ry={4.5} fill="#e6b13c" transform={`rotate(-30 -3 ${-10 + k * 6})`} /><ellipse cx={3} cy={-10 + k * 6} rx={2.6} ry={4.5} fill="#e6b13c" transform={`rotate(30 3 ${-10 + k * 6})`} /></g>)}</g>)}
  </g>
);

// ---------- props ----------
export const CineCamera: React.FC<{x: number; y: number; s?: number; crank?: number; tripod?: boolean}> = ({x, y, s = 1, crank = 0, tripod = true}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {tripod && <g stroke={INK} strokeWidth={12} strokeLinecap="round"><line x1={0} y1={40} x2={-70} y2={230} /><line x1={0} y1={40} x2={70} y2={230} /><line x1={0} y1={40} x2={0} y2={220} />
      <g stroke="#8a5a32" strokeWidth={6}><line x1={0} y1={40} x2={-70} y2={230} /><line x1={0} y1={40} x2={70} y2={230} /><line x1={0} y1={40} x2={0} y2={220} /></g></g>}
    <rect x={-80} y={-50} width={150} height={96} rx={10} fill="#3b3a42" stroke={INK} strokeWidth={6} />
    <circle cx={-40} cy={-92} r={44} fill="#4a4954" stroke={INK} strokeWidth={6} /><circle cx={34} cy={-92} r={44} fill="#4a4954" stroke={INK} strokeWidth={6} />
    {[-40, 34].map((cx) => <g key={cx} transform={`rotate(${crank * 2} ${cx} -92)`}>{[0, 60, 120].map((a) => <line key={a} x1={cx} y1={-128} x2={cx} y2={-56} stroke="#2a2930" strokeWidth={5} transform={`rotate(${a} ${cx} -92)`} />)}</g>)}
    <rect x={70} y={-22} width={46} height={40} fill="#2a2930" stroke={INK} strokeWidth={5} /><circle cx={124} cy={-2} r={22} fill="#7fb8d8" stroke={INK} strokeWidth={6} /><circle cx={118} cy={-8} r={6} fill="#fff" />
    <g transform={`rotate(${crank * 10} -80 0)`}><line x1={-80} y1={0} x2={-80} y2={46} stroke={INK} strokeWidth={6} /><circle cx={-80} cy={46} r={8} fill="#c8a24a" stroke={INK} strokeWidth={4} /></g>
  </g>
);
export const AmmoCrate: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-90} y={-60} width={180} height={110} rx={6} fill="#6d7a3e" stroke={INK} strokeWidth={6} />
    <rect x={-90} y={-60} width={180} height={26} fill="#5a6632" stroke={INK} strokeWidth={6} />
    <rect x={-20} y={-74} width={40} height={18} rx={4} fill="#3a3a32" stroke={INK} strokeWidth={4} />
    <text x={0} y={22} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={30} fill="#f0e2b0">.303</text>
    {[-60, -40, -20, 0, 20, 40, 60].map((d) => <g key={d}><rect x={d - 6} y={-110} width={12} height={40} rx={5} fill="#d8a845" stroke={INK} strokeWidth={3} /><path d={`M${d - 6},-110 q6,-16 12,0`} fill="#b07a3a" stroke={INK} strokeWidth={3} /></g>)}
  </g>
);
export const Binoculars: React.FC<{x: number; y: number; s?: number; r?: number}> = ({x, y, s = 1, r = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
    <rect x={-46} y={-26} width={40} height={60} rx={12} fill="#2e2c34" stroke={INK} strokeWidth={5} /><rect x={6} y={-26} width={40} height={60} rx={12} fill="#2e2c34" stroke={INK} strokeWidth={5} />
    <rect x={-8} y={-10} width={16} height={22} fill="#4a4852" stroke={INK} strokeWidth={4} />
    <circle cx={-26} cy={36} r={16} fill="#8fc4e0" stroke={INK} strokeWidth={5} /><circle cx={26} cy={36} r={16} fill="#8fc4e0" stroke={INK} strokeWidth={5} />
  </g>
);
export const Gauge: React.FC<{x: number; y: number; v: number; label: string; r?: number}> = ({x, y, v, label, r = 110}) => {
  const a = -120 + Math.max(0, Math.min(1, v)) * 240;
  return <g transform={`translate(${x},${y})`}>
    <circle r={r} fill="#14121c" opacity={.82} stroke="#fff" strokeWidth={6} />
    {Array.from({length: 9}).map((_, i) => { const t = (-120 + i * 30) * Math.PI / 180; return <line key={i} x1={Math.sin(t) * r * .72} y1={-Math.cos(t) * r * .72} x2={Math.sin(t) * r * .88} y2={-Math.cos(t) * r * .88} stroke={i > 6 ? '#ff5a4a' : '#fff'} strokeWidth={6} strokeLinecap="round" />; })}
    <line x1={0} y1={0} x2={Math.sin(a * Math.PI / 180) * r * .78} y2={-Math.cos(a * Math.PI / 180) * r * .78} stroke="#ffcf3a" strokeWidth={9} strokeLinecap="round" />
    <circle r={12} fill="#ffcf3a" />
    <text y={r * .55} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={r * .26} fill="#fff">{label}</text>
  </g>;
};
// emu-tank tread unit
export const Treads: React.FC<{x: number; y: number; s?: number; roll: number}> = ({x, y, s = 1, roll}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-210} y={-90} width={420} height={96} rx={48} fill="#3a3d2a" stroke={INK} strokeWidth={8} />
    {Array.from({length: 22}).map((_, i) => { const u = ((i * 40 + roll) % 880 + 880) % 880; let px = 0, py = 0;
      if (u < 330) { px = -165 + u; py = -90; } else if (u < 440) { const t = (u - 330) / 110 * Math.PI; px = 165 + Math.sin(t) * 48; py = -42 - Math.cos(t) * 48; } else if (u < 770) { px = 165 - (u - 440); py = 6; } else { const t = (u - 770) / 110 * Math.PI; px = -165 - Math.sin(t) * 48; py = -42 + Math.cos(t) * 48; }
      return <rect key={i} x={px - 9} y={py - 6} width={18} height={12} rx={3} fill="#22241a" />; })}
    {[-150, -75, 0, 75, 150].map((d) => <g key={d}><circle cx={d} cy={-42} r={32} fill="#5c614a" stroke={INK} strokeWidth={6} /><circle cx={d} cy={-42} r={10} fill={INK} transform={`rotate(${roll})`} /></g>)}
  </g>
);

// ---------- binocular mask ----------
export const BinoMask: React.FC<{o?: number}> = ({o = 1}) => (
  <svg width={W} height={H} style={{position: 'absolute', opacity: o}}>
    <defs><mask id="bino"><rect width={W} height={H} fill="#fff" /><circle cx={330} cy={900} r={330} fill="#000" /><circle cx={750} cy={900} r={330} fill="#000" /></mask>
      <radialGradient id="binoV" cx=".5" cy=".5" r=".5"><stop offset=".75" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".7" /></radialGradient></defs>
    <rect width={W} height={H} fill="#07060a" mask="url(#bino)" />
    <circle cx={330} cy={900} r={330} fill="url(#binoV)" /><circle cx={750} cy={900} r={330} fill="url(#binoV)" />
    <line x1={540} y1={760} x2={540} y2={1040} stroke="#fff" strokeOpacity={.25} strokeWidth={3} />
    <line x1={400} y1={900} x2={680} y2={900} stroke="#fff" strokeOpacity={.25} strokeWidth={3} />
  </svg>
);

export {ip, eo, eio};
