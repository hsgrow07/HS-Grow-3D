import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';
import {loadFont as loadCourier} from '@remotion/google-fonts/CourierPrime';
import {loadFont as loadElite} from '@remotion/google-fonts/SpecialElite';
import {loadFont as loadOswald} from '@remotion/google-fonts/Oswald';

export const anton = loadAnton('normal', {weights: ['400'], subsets: ['latin']}).fontFamily;
export const courier = loadCourier('normal', {weights: ['700'], subsets: ['latin']}).fontFamily;
export const elite = loadElite('normal', {weights: ['400'], subsets: ['latin']}).fontFamily;
export const oswald = loadOswald('normal', {weights: ['700'], subsets: ['latin']}).fontFamily;

export const C = {
  cream: '#F2E6C9', paper: '#EADBB8', navy: '#1E2A44', navy2: '#2B3A5C', mustard: '#E2A62A', red: '#D2452F',
  teal: '#2F6E6A', sand: '#D9B26F', sand2: '#C4934F', sand3: '#A8743A', honey: '#E8951A', clay: '#B8603A', clay2: '#8E4329',
  ink: '#1B1B22', khaki: '#B9A06A', khaki2: '#8C7646', skin: '#E9B98F', gold: '#F2C440', olive: '#6C7A3A',
};

export const W = 1080, H = 1920;
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ip = (f: number, a: number[], b: number[], ease?: (t: number) => number) => interpolate(f, a, b, {...clamp, easing: ease});
export const eo = Easing.out(Easing.cubic);
export const eio = Easing.inOut(Easing.cubic);

export const usePop = (at: number, damping = 11, stiffness = 180) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - at, fps, config: {damping, stiffness}});
};

// Full-frame SVG stage
export const Stage: React.FC<{children: React.ReactNode; bg?: string}> = ({children, bg}) => (
  <AbsoluteFill style={{background: bg}}>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute'}}>{children}</svg>
  </AbsoluteFill>
);

// Slow push-in camera with optional focus point
export const Cam: React.FC<{children: React.ReactNode; from?: number; to?: number; dur: number; cx?: number; cy?: number; dx?: number}> = ({children, from = 1, to = 1.06, dur, cx = W / 2, cy = H / 2, dx = 0}) => {
  const f = useCurrentFrame();
  const s = ip(f, [0, dur], [from, to]);
  const x = ip(f, [0, dur], [0, dx]);
  return <AbsoluteFill style={{transform: `translateX(${x}px) scale(${s})`, transformOrigin: `${cx}px ${cy}px`}}>{children}</AbsoluteFill>;
};

export const Grain: React.FC<{o?: number}> = ({o = 0.28}) => {
  const f = useCurrentFrame();
  const seed = Math.floor(f / 2) % 8;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'multiply', opacity: o}}>
      <svg width={W} height={H}>
        <filter id={`gr${seed}`}><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={seed} /><feColorMatrix type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.28  0 0 0 0 0.2  0 0 0 -1.6 1.25" /></filter>
        <rect width={W} height={H} filter={`url(#gr${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

export const Vignette: React.FC = () => (
  <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(30,20,10,0.38) 100%)'}} />
);

export const Sunburst: React.FC<{cx: number; cy: number; n?: number; r?: number; color: string; rot?: number; o?: number}> = ({cx, cy, n = 24, r = 2400, color, rot = 0, o = 1}) => {
  const ws = [] as React.ReactNode[];
  for (let i = 0; i < n; i++) {
    const a0 = ((i / n) * 360 + rot) * Math.PI / 180;
    const a1 = (((i + 0.5) / n) * 360 + rot) * Math.PI / 180;
    ws.push(<polygon key={i} points={`${cx},${cy} ${cx + r * Math.cos(a0)},${cy + r * Math.sin(a0)} ${cx + r * Math.cos(a1)},${cy + r * Math.sin(a1)}`} fill={color} />);
  }
  return <g opacity={o}>{ws}</g>;
};

export const Halftone: React.FC<{cx: number; cy: number; R: number; color: string; step?: number; max?: number; o?: number}> = ({cx, cy, R, color, step = 20, max = 9, o = 1}) => {
  const ds: React.ReactNode[] = [];
  for (let x = cx - R; x <= cx + R; x += step) for (let y = cy - R; y <= cy + R; y += step) {
    const d = Math.hypot(x - cx, y - cy) / R;
    if (d >= 1) continue;
    const r = max * Math.pow(1 - d, 0.7);
    if (r > 0.6) ds.push(<circle key={`${x}_${y}`} cx={x} cy={y} r={r} />);
  }
  return <g fill={color} opacity={o}>{ds}</g>;
};

// Disc filled with halftone texture (poster sun)
export const HalfSun: React.FC<{cx: number; cy: number; r: number; c1: string; c2: string}> = ({cx, cy, r, c1, c2}) => (
  <g>
    <circle cx={cx} cy={cy} r={r} fill={c1} />
    <clipPath id={`hs${cx}${cy}`}><circle cx={cx} cy={cy} r={r} /></clipPath>
    <g clipPath={`url(#hs${cx}${cy})`}><Halftone cx={cx + r * 0.35} cy={cy + r * 0.45} R={r * 1.5} color={c2} step={18} max={10} /></g>
  </g>
);

// Rubber stamp that slams in
export const Stamp: React.FC<{at: number; x: number; y: number; text: string; size?: number; color?: string; rot?: number; sub?: string}> = ({at, x, y, text, size = 90, color = C.red, rot = -8, sub}) => {
  const f = useCurrentFrame();
  const p = usePop(at, 9, 260);
  if (f < at) return null;
  const s = interpolate(p, [0, 1], [2.4, 1]);
  const r = interpolate(p, [0, 1], [rot - 14, rot]);
  const w = text.length * size * 0.62 + 60;
  const h = size * 1.25 + (sub ? size * 0.5 : 0);
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} opacity={Math.min(1, p * 1.6) * 0.92}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} fill="none" stroke={color} strokeWidth={size * 0.09} />
      <rect x={-w / 2 + 12} y={-h / 2 + 12} width={w - 24} height={h - 24} rx={6} fill="none" stroke={color} strokeWidth={size * 0.035} />
      <text x={0} y={sub ? -size * 0.05 : size * 0.33} textAnchor="middle" fontFamily={elite} fontSize={size} fill={color} letterSpacing={4}>{text}</text>
      {sub && <text x={0} y={size * 0.55} textAnchor="middle" fontFamily={elite} fontSize={size * 0.38} fill={color} letterSpacing={3}>{sub}</text>}
    </g>
  );
};

// Little tick rays that pop around a point
export const Ticks: React.FC<{at: number; x: number; y: number; r?: number; color?: string; n?: number}> = ({at, x, y, r = 120, color = C.red, n = 10}) => {
  const f = useCurrentFrame();
  const t = ip(f, [at, at + 12], [0, 1], eo);
  const o = ip(f, [at + 8, at + 20], [1, 0]);
  if (f < at) return null;
  const ls = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r0 = r * (0.7 + 0.5 * t), r1 = r * (0.95 + 0.7 * t);
    ls.push(<line key={i} x1={x + r0 * Math.cos(a)} y1={y + r0 * Math.sin(a)} x2={x + r1 * Math.cos(a)} y2={y + r1 * Math.sin(a)} stroke={color} strokeWidth={10} strokeLinecap="round" />);
  }
  return <g opacity={o}>{ls}</g>;
};

// Typewriter strip (HTML overlay coordinates)
export const TypeStrip: React.FC<{at: number; text: string; x: number; y: number; cps?: number; size?: number; bg?: string; color?: string}> = ({at, text, x, y, cps = 22, size = 34, bg = C.cream, color = C.ink}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (f < at) return null;
  const n = Math.min(text.length, Math.floor(((f - at) / fps) * cps));
  const caret = Math.floor(f / 8) % 2 === 0;
  const slide = ip(f, [at, at + 8], [-40, 0], eo);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translateX(${slide}px)`, background: bg, padding: '10px 18px', fontFamily: courier, fontWeight: 700, fontSize: size, color, letterSpacing: 2, boxShadow: '4px 5px 0 rgba(0,0,0,0.25)', whiteSpace: 'pre'}}>
      {text.slice(0, n)}<span style={{color: C.red, opacity: caret ? 1 : 0}}>▌</span>
    </div>
  );
};

// Big display text that drops & scales in
export const BigType: React.FC<{at: number; text: string; x: number; y: number; size: number; color?: string; anchor?: 'middle' | 'start' | 'end'; stroke?: string}> = ({at, text, x, y, size, color = C.navy, anchor = 'middle', stroke}) => {
  const f = useCurrentFrame();
  const p = usePop(at, 10, 170);
  if (f < at) return null;
  return (
    <g transform={`translate(${x} ${y + (1 - p) * -120}) scale(${0.6 + 0.4 * p})`} opacity={Math.min(1, p * 2)}>
      <text x={6} y={8} textAnchor={anchor} fontFamily={anton} fontSize={size} fill="rgba(0,0,0,0.22)">{text}</text>
      <text textAnchor={anchor} fontFamily={anton} fontSize={size} fill={color} stroke={stroke} strokeWidth={stroke ? 8 : 0} paintOrder="stroke">{text}</text>
    </g>
  );
};

// Banner ribbon with text
export const Banner: React.FC<{at: number; text: string; x: number; y: number; w: number; size?: number; fill?: string; color?: string; rot?: number}> = ({at, text, x, y, w, size = 70, fill = C.red, color = C.cream, rot = -2}) => {
  const f = useCurrentFrame();
  const p = usePop(at, 12, 200);
  if (f < at) return null;
  const h = size * 1.45;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${p} 1)`}>
      <polygon points={`${-w / 2 - 40},${-h / 2 + 14} ${-w / 2},${-h / 2 + 14} ${-w / 2},${h / 2 + 14} ${-w / 2 - 40},${h / 2 + 14} ${-w / 2 - 20},${14}`} fill="#9C2F20" />
      <polygon points={`${w / 2 + 40},${-h / 2 + 14} ${w / 2},${-h / 2 + 14} ${w / 2},${h / 2 + 14} ${w / 2 + 40},${h / 2 + 14} ${w / 2 + 20},${14}`} fill="#9C2F20" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={fill} />
      <text y={size * 0.36} textAnchor="middle" fontFamily={anton} fontSize={size} fill={color} letterSpacing={3}>{text}</text>
    </g>
  );
};

// Comic starburst with lettering
export const Burst: React.FC<{at: number; x: number; y: number; text: string; r?: number; fill?: string; color?: string; rot?: number}> = ({at, x, y, text, r = 170, fill = C.red, color = C.cream, rot = -10}) => {
  const f = useCurrentFrame();
  const p = usePop(at, 8, 220);
  if (f < at) return null;
  const pts = [];
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; const rr = i % 2 ? r * 0.72 : r; pts.push(`${rr * Math.cos(a)},${rr * Math.sin(a)}`); }
  const wob = Math.sin(f * 0.6) * 2;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot + wob}) scale(${p})`}>
      <polygon points={pts.join(' ')} fill={C.ink} transform="translate(8 10)" opacity={0.3} />
      <polygon points={pts.join(' ')} fill={fill} stroke={C.ink} strokeWidth={6} />
      <text y={r * 0.17} textAnchor="middle" fontFamily={anton} fontSize={r * 0.5} fill={color}>{text}</text>
    </g>
  );
};

// Clay honey jar
export const Jar: React.FC<{x: number; y: number; s?: number; glow?: number; lid?: number}> = ({x, y, s = 1, glow = 0, lid = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {glow > 0 && <g opacity={glow}><Halftone cx={0} cy={-120} R={330} color={C.gold} step={18} max={9} /></g>}
    <ellipse cx={0} cy={6} rx={150} ry={26} fill="rgba(0,0,0,0.25)" />
    <path d="M -70 -300 L 70 -300 L 62 -262 C 150 -235 170 -150 150 -70 C 135 -20 95 0 0 0 C -95 0 -135 -20 -150 -70 C -170 -150 -150 -235 -62 -262 Z" fill={C.clay} />
    <path d="M -150 -70 C -135 -20 -95 0 0 0 C 95 0 135 -20 150 -70 C 120 -40 60 -30 0 -30 C -60 -30 -120 -40 -150 -70 Z" fill={C.clay2} />
    <path d="M -150 -160 C -60 -140 60 -140 150 -160 L 152 -138 C 60 -118 -60 -118 -152 -138 Z" fill={C.cream} opacity={0.85} />
    <path d="M -146 -112 C -60 -94 60 -94 146 -112 L 146 -100 C 60 -84 -60 -84 -146 -100 Z" fill={C.navy} opacity={0.7} />
    <path d="M -110 -230 C -140 -180 -140 -110 -105 -60" stroke="rgba(255,240,210,0.45)" strokeWidth={14} fill="none" strokeLinecap="round" />
    <g transform={`translate(0 ${-300 - lid * 60}) rotate(${lid * -14})`}>
      <rect x={-82} y={-26} width={164} height={30} rx={8} fill={C.clay2} />
      <rect x={-30} y={-52} width={60} height={30} rx={10} fill={C.clay2} />
    </g>
    <path d="M -55 -262 C -55 -240 -40 -236 -38 -214 C -36 -196 -28 -196 -26 -214 C -24 -236 -10 -238 -8 -262 Z" fill={C.honey} />
  </g>
);

// Archaeologist character (flat). walk = phase in frames
export const Explorer: React.FC<{x: number; y: number; s?: number; walk?: number; flip?: boolean; shirt?: string; lantern?: boolean; mous?: boolean; armUp?: number}> = ({x, y, s = 1, walk, flip, shirt = C.khaki, lantern, mous = true, armUp = 0}) => {
  const ph = walk === undefined ? 0 : Math.sin(walk * 0.45);
  const bob = walk === undefined ? 0 : Math.abs(Math.sin(walk * 0.45)) * -8;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={4} rx={60} ry={12} fill="rgba(0,0,0,0.2)" />
      <g transform={`rotate(${ph * 22} 0 -150)`}><rect x={-34} y={-150} width={30} height={150} rx={12} fill={C.khaki2} /><rect x={-40} y={-16} width={44} height={18} rx={8} fill={C.ink} /></g>
      <g transform={`rotate(${-ph * 22} 0 -150)`}><rect x={4} y={-150} width={30} height={150} rx={12} fill={C.khaki2} /><rect x={0} y={-16} width={44} height={18} rx={8} fill={C.ink} /></g>
      <rect x={-50} y={-300} width={100} height={170} rx={40} fill={shirt} />
      <rect x={-50} y={-160} width={100} height={18} fill={C.clay2} />
      <g transform={`rotate(${-ph * 25 - armUp * 150} 0 -280)`}><rect x={-8} y={-290} width={26} height={120} rx={13} fill={shirt} /><circle cx={5} cy={-168} r={15} fill={C.skin} />
        {lantern && <g transform="translate(5 -150)"><line x1={0} y1={-10} x2={0} y2={10} stroke={C.ink} strokeWidth={4} /><rect x={-18} y={10} width={36} height={46} rx={6} fill={C.gold} stroke={C.ink} strokeWidth={5} /></g>}
      </g>
      <rect x={-34} y={-360} width={68} height={80} rx={30} fill={C.skin} />
      <circle cx={-12} cy={-326} r={5.5} fill={C.ink} /><circle cx={14} cy={-326} r={5.5} fill={C.ink} />
      {mous && <path d="M -18 -302 Q 1 -314 20 -302 Q 1 -296 -18 -302 Z" fill={C.ink} />}
      <ellipse cx={0} cy={-356} rx={66} ry={12} fill="#E7D9B0" />
      <path d="M -40 -356 Q -40 -408 0 -408 Q 40 -408 40 -356 Z" fill="#F0E4C0" />
      <rect x={-40} y={-366} width={80} height={8} fill={C.clay2} />
    </g>
  );
};

export const Dust: React.FC<{n?: number; color?: string; seed?: number}> = ({n = 40, color = C.gold, seed = 1}) => {
  const f = useCurrentFrame();
  const ps = [];
  for (let i = 0; i < n; i++) {
    const r1 = Math.abs(Math.sin(i * 12.9898 + seed) * 43758.5453) % 1, r2 = Math.abs(Math.sin(i * 78.233 + seed) * 12543.1) % 1;
    const x = r1 * W + Math.sin(f * 0.02 + i) * 30;
    const y = ((r2 * H - f * (0.6 + r1)) % H + H) % H;
    ps.push(<circle key={i} cx={x} cy={y} r={2 + r2 * 4} fill={color} opacity={0.35 + 0.4 * r1} />);
  }
  return <g>{ps}</g>;
};
