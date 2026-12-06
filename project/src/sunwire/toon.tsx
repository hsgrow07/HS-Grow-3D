import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, Easing, random} from 'remotion';

export const W = 1080, H = 1920;
export const INK = '#1b1626';
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ip = (f: number, a: number[], b: number[], e?: (t: number) => number) => interpolate(f, a, b, {...cl, easing: e});
export const eio = Easing.inOut(Easing.cubic);
export const eo = Easing.out(Easing.cubic);

// ---------- camera + depth layers (2.5D) ----------
export type CamS = {z: number; x: number; y: number; ox?: number; oy?: number};
// p = parallax factor (0 = infinitely far, 1 = focus plane, >1 = foreground). blur in px.
export const Layer: React.FC<{cam: CamS; p: number; blur?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({cam, p, blur = 0, children, style}) => {
  const s = 1 + (cam.z - 1) * p;
  const ox = cam.ox ?? W / 2, oy = cam.oy ?? H / 2;
  return (
    <AbsoluteFill style={{transform: `translate(${-cam.x * p}px, ${-cam.y * p}px) scale(${s})`, transformOrigin: `${ox}px ${oy}px`, filter: blur > 0.2 ? `blur(${blur}px)` : undefined, ...style}}>
      {children}
    </AbsoluteFill>
  );
};
export const Svg: React.FC<{children: React.ReactNode; vb?: string}> = ({children, vb}) => (
  <svg width={W} height={H} viewBox={vb ?? `0 0 ${W} ${H}`} style={{position: 'absolute', overflow: 'visible'}}>{children}</svg>
);

// ---------- light ----------
export const Glow: React.FC<{x: number; y: number; r: number; c: string; o?: number}> = ({x, y, r, c, o = 1}) => (
  <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', opacity: o,
    background: `radial-gradient(circle, ${c} 0%, ${c}88 22%, ${c}22 50%, transparent 70%)`, mixBlendMode: 'screen'}} />
);
export const Rays: React.FC<{x: number; y: number; c: string; o?: number; n?: number; rot?: number; len?: number}> = ({x, y, c, o = .25, n = 9, rot = 0, len = 1600}) => (
  <svg width={W} height={H} style={{position: 'absolute', mixBlendMode: 'screen', opacity: o}}>
    <defs><radialGradient id={`rg${x}${y}`} cx={x} cy={y} r={len} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor={c} stopOpacity=".9" /><stop offset="1" stopColor={c} stopOpacity="0" /></radialGradient></defs>
    {Array.from({length: n}).map((_, i) => {
      const a = rot + i * (360 / n), w = 4 + (i % 3) * 3;
      return <path key={i} d={`M${x},${y} L${x + len},${y - len * Math.tan(w * Math.PI / 360)} L${x + len},${y + len * Math.tan(w * Math.PI / 360)} Z`} fill={`url(#rg${x}${y})`} transform={`rotate(${a} ${x} ${y})`} />;
    })}
  </svg>
);
export const Flash: React.FC<{c: string; o: number}> = ({c, o}) => <AbsoluteFill style={{background: c, opacity: o, mixBlendMode: 'screen'}} />;
export const Vig: React.FC<{o?: number; c?: string}> = ({o = .55, c = '10,6,30'}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 46%, rgba(${c},0) 50%, rgba(${c},${o}) 100%)`}} />
);
export const Grain: React.FC<{o?: number}> = ({o = .07}) => {
  const f = useCurrentFrame(); const s = Math.floor(f / 2) % 6;
  return <AbsoluteFill style={{opacity: o, mixBlendMode: 'overlay'}}><svg width={W} height={H}>
    <filter id={`g${s}`}><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves={2} seed={s} /></filter>
    <rect width={W} height={H} filter={`url(#g${s})`} /></svg></AbsoluteFill>;
};
export const Motes: React.FC<{n?: number; c?: string; seed?: string; spread?: number; size?: number}> = ({n = 30, c = '#ffd98a', seed = 'm', size = 5}) => {
  const f = useCurrentFrame();
  return <>{Array.from({length: n}).map((_, i) => {
    const x = random(seed + i) * W, y0 = random(seed + 'y' + i) * H, sp = 0.3 + random(seed + 's' + i);
    const y = ((y0 - f * sp * 1.4) % H + H) % H, xo = Math.sin(f / 30 + i) * 12;
    const r = size * (0.4 + random(seed + 'r' + i));
    return <div key={i} style={{position: 'absolute', left: x + xo, top: y, width: r, height: r, borderRadius: '50%', background: c, opacity: .35 + .5 * Math.abs(Math.sin(f / 12 + i)), boxShadow: `0 0 ${r * 3}px ${c}`}} />;
  })}</>;
};
export const Stars: React.FC<{n?: number; h?: number; seed?: string}> = ({n = 90, h = 1100, seed = 'st'}) => {
  const f = useCurrentFrame();
  return <svg width={W} height={H} style={{position: 'absolute'}}>{Array.from({length: n}).map((_, i) => {
    const r = 1 + random(seed + i) * 2.4; const tw = .4 + .6 * Math.abs(Math.sin(f / (8 + (i % 7)) + i));
    return <circle key={i} cx={random(seed + 'x' + i) * W} cy={random(seed + 'y' + i) * h} r={r} fill="#fff" opacity={tw} />;
  })}</svg>;
};

// ---------- aurora curtains ----------
export const Aurora: React.FC<{o: number; top?: number; h?: number; seed?: number; red?: number}> = ({o, top = 0, h = 1100, seed = 0, red = 1}) => {
  const f = useCurrentFrame() + seed * 40;
  const bands = [
    {c1: '#4dffb0', c2: '#1fd1a0', y: .62, amp: 70, k: .006, sp: .03, w: 1.0},
    {c1: '#8affc9', c2: '#2be38f', y: .52, amp: 90, k: .0045, sp: -.025, w: .8},
    {c1: '#ff4f7a', c2: '#ff7a59', y: .28, amp: 60, k: .005, sp: .02, w: red},
    {c1: '#d24dff', c2: '#ff5fa2', y: .18, amp: 50, k: .007, sp: -.018, w: red * .8},
  ];
  return (
    <svg width={W} height={H} style={{position: 'absolute', opacity: o, mixBlendMode: 'screen'}}>
      <defs>
        {bands.map((b, i) => (
          <linearGradient key={i} id={`au${i}${seed}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={b.c1} stopOpacity="0" /><stop offset=".55" stopColor={b.c1} stopOpacity={.55 * b.w} /><stop offset=".85" stopColor={b.c2} stopOpacity={.95 * b.w} /><stop offset="1" stopColor={b.c2} stopOpacity="0" />
          </linearGradient>
        ))}
        <filter id={`aub${seed}`}><feGaussianBlur stdDeviation="10" /></filter>
      </defs>
      {bands.map((b, i) => {
        const base = top + b.y * h; const pts: string[] = [];
        for (let x = -100; x <= W + 100; x += 30) pts.push(`${x},${base + Math.sin(x * b.k + f * b.sp * 3) * b.amp + Math.sin(x * b.k * 2.3 - f * b.sp * 5) * b.amp * .35}`);
        const d = `M${pts[0]} L${pts.join(' L')} L${W + 100},${base - 420} L-100,${base - 420} Z`;
        // vertical streaks
        const streaks = Array.from({length: 26}).map((_, j) => {
          const x = j * 44 + Math.sin(j * 7.3 + f * .05) * 20; const yb = base + Math.sin(x * b.k + f * b.sp * 3) * b.amp;
          return <rect key={j} x={x} y={yb - 360} width={6 + (j % 3) * 4} height={360} fill={b.c1} opacity={(.12 + .12 * Math.sin(f * .2 + j)) * b.w} />;
        });
        return <g key={i} filter={`url(#aub${seed})`}><path d={d} fill={`url(#au${i}${seed})`} />{streaks}</g>;
      })}
    </svg>
  );
};

// ---------- the toon character (big round head, tube body, line arms) ----------
export type Eyes = 'dot' | 'ring' | 'half' | 'happy' | 'wide' | 'closed';
export type Mouth = 'flat' | 'o' | 'grin' | 'frown' | 'scream' | 'smirk' | 'puff' | 'teeth';
export const Toon: React.FC<{
  x: number; y: number; s?: number; eyes?: Eyes; mouth?: Mouth; brow?: number; browR?: number; look?: [number, number];
  sweat?: number; blush?: boolean; hat?: 'visor' | 'straw' | 'cap' | 'none' | 'top' | 'bonnet' | 'night' | 'helmet' | 'slouch'; body?: string; vest?: string; armL?: number; armR?: number; elL?: number; elR?: number;
  rim?: string; rimO?: number; tilt?: number; jolt?: number; noBody?: boolean; mous?: boolean; garter?: string; flip?: boolean; handR?: React.ReactNode;
}> = ({x, y, s = 1, eyes = 'dot', mouth = 'flat', brow = 0, browR, look = [0, 0], sweat = 0, blush, hat = 'none', body = '#f3efe6', vest = '#6b3b2a', armL = 20, armR = -20, elL = 0, elR = 0, rim, rimO = .8, tilt = 0, jolt = 0, noBody, mous, garter = '#c43a3a', flip, handR}) => {
  const f = useCurrentFrame();
  const R = 100; const lx = look[0] * 10, ly = look[1] * 8;
  const jx = jolt ? Math.sin(f * 2.1) * 6 * jolt : 0;
  const eye = (cx: number) => {
    const c = cx + lx, cy = -6 + ly;
    switch (eyes) {
      case 'ring': return <g><circle cx={c} cy={cy} r={21} fill="#fff" stroke={INK} strokeWidth={6} /><circle cx={c} cy={cy} r={6} fill={INK} /></g>;
      case 'wide': return <g><circle cx={c} cy={cy} r={24} fill="#fff" stroke={INK} strokeWidth={6} /><circle cx={c} cy={cy} r={3.5} fill={INK} /></g>;
      case 'half': return <g><path d={`M${c - 20},${cy} a20,20 0 0 0 40,0`} fill="#fff" stroke={INK} strokeWidth={6} /><line x1={c - 23} y1={cy} x2={c + 23} y2={cy} stroke={INK} strokeWidth={7} strokeLinecap="round" /><circle cx={c + lx * .2} cy={cy + 8} r={6} fill={INK} /></g>;
      case 'happy': return <path d={`M${c - 17},${cy + 6} q17,-24 34,0`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />;
      case 'closed': return <path d={`M${c - 16},${cy} q16,12 32,0`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />;
      default: return <ellipse cx={c} cy={cy} rx={9} ry={12} fill={INK} />;
    }
  };
  const bR = browR ?? -brow;
  const mouthEl = (() => {
    const mx = lx * .5, my = 42 + ly * .5;
    switch (mouth) {
      case 'o': return <ellipse cx={mx} cy={my} rx={13} ry={17} fill="#5b1d2a" stroke={INK} strokeWidth={6} />;
      case 'scream': return <g><path d={`M${mx - 30},${my - 12} q30,-10 60,0 q-4,48 -30,48 q-26,0 -30,-48 Z`} fill="#5b1d2a" stroke={INK} strokeWidth={6} /><path d={`M${mx - 14},${my + 26} q14,-10 28,0`} fill="#e86a7a" /></g>;
      case 'grin': return <g><path d={`M${mx - 34},${my - 10} q34,40 68,0 Z`} fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><line x1={mx - 30} y1={my - 4} x2={mx + 30} y2={my - 4} stroke={INK} strokeWidth={3} /></g>;
      case 'teeth': return <g><rect x={mx - 30} y={my - 12} width={60} height={26} rx={10} fill="#fff" stroke={INK} strokeWidth={6} />{[-15, 0, 15].map((d) => <line key={d} x1={mx + d} y1={my - 10} x2={mx + d} y2={my + 12} stroke={INK} strokeWidth={3} />)}</g>;
      case 'frown': return <path d={`M${mx - 22},${my + 8} q22,-20 44,0`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />;
      case 'smirk': return <path d={`M${mx - 22},${my} q22,10 40,-10`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />;
      case 'puff': return <circle cx={mx} cy={my} r={8} fill="#5b1d2a" stroke={INK} strokeWidth={5} />;
      default: return <line x1={mx - 18} y1={my} x2={mx + 18} y2={my} stroke={INK} strokeWidth={7} strokeLinecap="round" />;
    }
  })();
  const arm = (side: 1 | -1, a: number, el: number) => {
    const sx = side * 52, sy = 150; const L = 85;
    const r1 = (90 + side * a) * Math.PI / 180; const ex = sx + Math.cos(r1) * L * side, ey = sy + Math.sin(r1) * L;
    const r2 = r1 + side * el * Math.PI / 180; const hx = ex + Math.cos(r2) * L * side, hy = ey + Math.sin(r2) * L;
    return <g><path d={`M${sx},${sy} L${ex},${ey} L${hx},${hy}`} fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={hx} cy={hy} r={11} fill={INK} />{side === -1 && handR ? <g transform={`translate(${hx},${hy})`}>{handR}</g> : null}</g>;
  };
  const id = `tn${Math.round(x)}${Math.round(y)}`;
  return (
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <radialGradient id={`${id}sh`} cx=".35" cy=".3" r=".85"><stop offset=".55" stopColor="#ffffff" /><stop offset="1" stopColor="#cfc9d8" /></radialGradient>
        {rim && <linearGradient id={`${id}rim`} x1={flip ? '1' : '0'} y1="0" x2={flip ? '0' : '1'} y2="0"><stop offset="0" stopColor={rim} stopOpacity={rimO} /><stop offset=".35" stopColor={rim} stopOpacity="0" /></linearGradient>}
      </defs>
      <g transform={`translate(${x + jx},${y}) scale(${(flip ? -1 : 1) * s},${s}) rotate(${tilt})`}>
        {!noBody && <g>
          <path d="M-58,98 L-64,330 Q0,350 64,330 L58,98 Q0,80 -58,98 Z" fill={body} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <path d="M-58,110 L-62,300 L-22,300 L-10,110 Z M58,110 L62,300 L22,300 L10,110 Z" fill={vest} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <rect x={-44} y={196} width={22} height={10} fill={garter} transform="rotate(8 -33 201)" /><rect x={22} y={196} width={22} height={10} fill={garter} transform="rotate(-8 33 201)" />
          <path d="M-8,96 L0,120 L8,96" fill="#2a2440" stroke={INK} strokeWidth={4} />
          {arm(1, armL, elL)}{arm(-1, armR, elR)}
        </g>}
        <circle cx={0} cy={0} r={R} fill={`url(#${id}sh)`} stroke={INK} strokeWidth={7} />
        {rim && <circle cx={0} cy={0} r={R - 4} fill={`url(#${id}rim)`} style={{mixBlendMode: 'screen'}} />}
        {blush && <g opacity=".55"><ellipse cx={-48} cy={26} rx={16} ry={9} fill="#ff8aa0" /><ellipse cx={48} cy={26} rx={16} ry={9} fill="#ff8aa0" /></g>}
        {eye(-34)}{eye(34)}
        <line x1={-52} y1={-40 + brow * .4} x2={-16} y2={-40 - brow * .4} stroke={INK} strokeWidth={7} strokeLinecap="round" />
        <line x1={16} y1={-40 - bR * .4} x2={52} y2={-40 + bR * .4} stroke={INK} strokeWidth={7} strokeLinecap="round" />
        {mous && <path d="M-34,30 q17,-14 34,0 q17,-14 34,0 q-10,14 -34,4 q-24,10 -34,-4 Z" fill={INK} />}
        {mouthEl}
        {sweat > 0 && <path d={`M${78},${-50 + sweat * 20} q12,22 0,30 q-12,-8 0,-30 Z`} fill="#8fd3ff" stroke={INK} strokeWidth={4} opacity={Math.min(1, sweat * 3)} />}
        {hat === 'visor' && <g><path d="M-92,-52 Q0,-110 92,-52 L104,-30 Q0,-74 -104,-30 Z" fill="#2fae6a" opacity=".92" stroke={INK} strokeWidth={6} /><path d="M-94,-56 Q0,-100 94,-56" fill="none" stroke={INK} strokeWidth={8} /></g>}
        {hat === 'straw' && <g><ellipse cx={0} cy={-62} rx={150} ry={30} fill="#e8c46a" stroke={INK} strokeWidth={6} /><path d="M-70,-66 Q-60,-150 0,-150 Q60,-150 70,-66 Z" fill="#f0d27e" stroke={INK} strokeWidth={6} /><rect x={-70} y={-86} width={140} height={14} fill="#c43a3a" /></g>}
        {hat === 'top' && <g><rect x={-66} y={-200} width={132} height={140} rx={8} fill="#22202e" stroke={INK} strokeWidth={6} /><rect x={-66} y={-92} width={132} height={18} fill="#8a2f3a" /><ellipse cx={0} cy={-62} rx={112} ry={20} fill="#22202e" stroke={INK} strokeWidth={6} /></g>}
        {hat === 'bonnet' && <g><path d="M-112,10 Q-120,-120 0,-122 Q120,-120 112,10 Q90,-70 0,-74 Q-90,-70 -112,10 Z" fill="#c98ab0" stroke={INK} strokeWidth={6} /><path d="M-100,0 Q-60,90 -30,110" stroke="#c98ab0" strokeWidth={10} fill="none" /></g>}
        {hat === 'night' && <g><path d="M-96,-40 Q-60,-120 40,-110 Q130,-100 150,-10 L120,0 Q100,-60 40,-70 Q-40,-80 -96,-40 Z" fill="#e8e0ff" stroke={INK} strokeWidth={6} /><circle cx={150} cy={0} r={18} fill="#fff" stroke={INK} strokeWidth={5} /></g>}
        {hat === 'helmet' && <g transform="translate(0,-8)"><path d="M-78,-50 Q-74,-136 0,-138 Q74,-136 78,-50 Z" fill="#6f7a3c" stroke={INK} strokeWidth={6} /><path d="M-128,-52 Q0,-30 128,-52 Q138,-40 126,-32 Q0,-12 -126,-32 Q-138,-40 -128,-52 Z" fill="#5d6832" stroke={INK} strokeWidth={6} /><path d="M-50,-110 Q-30,-128 0,-130" stroke="#a3ad6a" strokeWidth={8} fill="none" strokeLinecap="round" /></g>}
        {hat === 'slouch' && <g><path d="M-80,-56 Q-76,-142 0,-150 Q76,-142 80,-56 Z" fill="#a88a52" stroke={INK} strokeWidth={6} /><path d="M0,-150 L0,-100" stroke="#7d6538" strokeWidth={6} /><rect x={-80} y={-84} width={160} height={20} fill="#5a3d22" /><path d="M-150,-56 Q0,-28 150,-56 Q150,-40 0,-36 Q-110,-38 -150,-56 Z" fill="#b8985c" stroke={INK} strokeWidth={6} /><path d="M-78,-60 Q-150,-90 -138,-150 Q-100,-120 -70,-84 Z" fill="#b8985c" stroke={INK} strokeWidth={6} /><circle cx={-112} cy={-112} r={12} fill="#e7c25a" stroke={INK} strokeWidth={4} /></g>}
        {hat === 'cap' && <g><path d="M-86,-48 Q-80,-112 0,-112 Q80,-112 86,-48 Z" fill="#33405e" stroke={INK} strokeWidth={6} /><path d="M-90,-48 L110,-48 Q118,-36 100,-32 L-90,-40 Z" fill="#232c44" stroke={INK} strokeWidth={5} /></g>}
      </g>
    </svg>
  );
};

// ---------- small props ----------
export const Sparks: React.FC<{x: number; y: number; at: number; n?: number; seed?: string; spread?: number; dur?: number; c?: string}> = ({x, y, at, n = 26, seed = 'sp', spread = 1, dur = 16, c = '#fff3b0'}) => {
  const f = useCurrentFrame(); const t = f - at; if (t < 0 || t > dur) return null;
  return <svg width={W} height={H} style={{position: 'absolute', mixBlendMode: 'screen'}}>
    {Array.from({length: n}).map((_, i) => {
      const a = random(seed + i) * Math.PI * 2, v = (10 + random(seed + 'v' + i) * 26) * spread; const k = t / dur;
      const px = x + Math.cos(a) * v * t, py = y + Math.sin(a) * v * t + 0.9 * t * t;
      const qx = px - Math.cos(a) * v * 1.6, qy = py - Math.sin(a) * v * 1.6 - 1.8 * t;
      return <line key={i} x1={qx} y1={qy} x2={px} y2={py} stroke={i % 3 ? c : '#ffffff'} strokeWidth={5 * (1 - k) + 1} strokeLinecap="round" opacity={1 - k} />;
    })}
    <circle cx={x} cy={y} r={60 * (1 - t / dur)} fill="#fff6c8" opacity={(1 - t / dur) * .8} />
  </svg>;
};
export const Flame: React.FC<{x: number; y: number; s: number; seed?: number}> = ({x, y, s, seed = 0}) => {
  const f = useCurrentFrame() + seed * 7; if (s <= 0.01) return null;
  const tongue = (k: number, c: string, sc: number) => {
    const w = Math.sin(f * .6 + k) * 10, h = 1 + Math.sin(f * .9 + k * 2) * .12;
    return <path key={c} d={`M${-50 * sc},0 Q${-60 * sc},${-70 * sc * h} ${w * sc},${-170 * sc * h} Q${(10 + w) * sc},${-90 * sc} ${30 * sc},${-110 * sc * h} Q${60 * sc},${-50 * sc} ${50 * sc},0 Z`} fill={c} />;
  };
  return <g transform={`translate(${x},${y}) scale(${s})`}>{tongue(0, '#ff5a2a', 1)}{tongue(1, '#ff9d2e', .72)}{tongue(2, '#ffe27a', .42)}</g>;
};

// ---------- full-body character (v2): Toon head on a real body with sleeves, hands and legs ----------
// angle convention: 0 = straight down, +90 = toward +x (screen right), 180 = up, -90 = left. Second number = bend relative to first.
const vec = (a: number, L: number) => [Math.sin(a * Math.PI / 180) * L, Math.cos(a * Math.PI / 180) * L];
export type Limb = [number, number];
export const Guy: React.FC<{
  x: number; y: number; s?: number; armL?: Limb; armR?: Limb; legL?: Limb; legR?: Limb; shirt?: string; vest?: string; pants?: string; shoes?: string;
  lean?: number; handL?: React.ReactNode; handR?: React.ReactNode; dress?: string; face?: Omit<React.ComponentProps<typeof Toon>, 'x' | 'y' | 's'>; hideLegs?: boolean; z?: number;
}> = ({x, y, s = 1, armL = [-12, -8], armR = [12, 8], legL = [-6, 0], legR = [6, 0], shirt = '#f3efe6', vest = '#6b3b2a', pants = '#2e2a44', shoes = '#1b1626', lean = 0, handL, handR, dress, face = {}, hideLegs}) => {
  const limb = (sx: number, sy: number, l: Limb, L1: number, L2: number, w: number, col: string, end: React.ReactNode, endEl?: React.ReactNode) => {
    const [ex, ey] = vec(l[0], L1); const [hx, hy] = vec(l[0] + l[1], L2);
    const e = [sx + ex, sy + ey], h = [e[0] + hx, e[1] + hy];
    const d = `M${sx},${sy} L${e[0]},${e[1]} L${h[0]},${h[1]}`;
    return <g>
      <path d={d} stroke={INK} strokeWidth={w + 10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke={col} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <g transform={`translate(${h[0]},${h[1]}) rotate(${-(l[0] + l[1])})`}>{end}{endEl}</g>
    </g>;
  };
  const hand = <circle cx={0} cy={6} r={19} fill="#fbf7ef" stroke={INK} strokeWidth={6} />;
  const shoe = <ellipse cx={0} cy={8} rx={30} ry={16} fill={shoes} stroke={INK} strokeWidth={5} />;
  return <>
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
      <g transform={`translate(${x},${y}) scale(${s}) rotate(${lean} 0 300)`}>
        {!hideLegs && !dress && <>{limb(-30, 300, legL, 100, 100, 34, pants, shoe)}{limb(30, 300, legR, 100, 100, 34, pants, shoe)}</>}
        {!hideLegs && dress && <>{limb(-22, 300, legL, 100, 100, 22, '#fbf7ef', shoe)}{limb(22, 300, legR, 100, 100, 22, '#fbf7ef', shoe)}
          <path d="M-60,180 L-95,400 Q0,425 95,400 L60,180 Z" fill={dress} stroke={INK} strokeWidth={7} strokeLinejoin="round" /></>}
        {limb(-58, 128, armL, 88, 84, 28, shirt, hand, handL)}
        <path d="M-60,96 Q0,82 60,96 L66,305 Q0,322 -66,305 Z" fill={shirt} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        {!dress && <path d="M-60,100 L-66,300 L-22,306 L-12,102 Z M60,100 L66,300 L22,306 L12,102 Z" fill={vest} stroke={INK} strokeWidth={5} strokeLinejoin="round" />}
        {dress && <path d="M-60,96 Q0,82 60,96 L62,190 L-62,190 Z" fill={dress} stroke={INK} strokeWidth={6} />}
        <path d="M-10,94 L0,122 L10,94" fill="#2a2440" stroke={INK} strokeWidth={4} />
        {!dress && <rect x={-66} y={285} width={132} height={20} fill="#3a2418" stroke={INK} strokeWidth={4} />}
        {limb(58, 128, armR, 88, 84, 28, shirt, hand, handR)}
      </g>
    </svg>
    <Toon x={x + Math.sin(lean * Math.PI / 180) * 300 * s} y={y + (1 - Math.cos(lean * Math.PI / 180)) * 300 * s} s={s} noBody {...face} tilt={(face.tilt ?? 0) + lean} />
  </>;
};

// 2-link IK in the Guy angle convention. Returns [a1, bend] for a limb from shoulder to target.
export const ik = (sx: number, sy: number, tx: number, ty: number, L1: number, L2: number, bend: 1 | -1 = 1): Limb => {
  const dx = tx - sx, dy = ty - sy; const d = Math.min(L1 + L2 - 0.01, Math.hypot(dx, dy));
  const base = Math.atan2(dx, dy) * 180 / Math.PI;
  const a = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)))) * 180 / Math.PI;
  const b = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2)))) * 180 / Math.PI;
  return [base + bend * a, -bend * (180 - b)];
};
