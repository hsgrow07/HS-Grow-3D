import React from 'react';
import {AbsoluteFill, useCurrentFrame, random} from 'remotion';
import {W, H, INK, ip, eio, eo, Layer, Svg, Glow, Rays, Flash, Vig, Motes, Stars, Aurora, Toon, Sparks, Flame, Guy, ik, Limb} from './toon';
import {Machine3D, Earth3D, proj, knobWorld, Cam3} from './three';

const sky = (a: string, b: string, c: string) => ({background: `linear-gradient(180deg, ${a} 0%, ${b} 45%, ${c} 75%)`});

// ---------- reusable world bits ----------
const Building: React.FC<{x: number; y: number; w: number; h: number; c: string; roof: string; lit?: number; seed?: string}> = ({x, y, w, h, c, roof, lit = .7, seed = 'b'}) => {
  const cols = Math.max(1, Math.floor(w / 70)), rows = Math.max(1, Math.floor((h - 60) / 110));
  return <g>
    <path d={`M${x - 10},${y} L${x + w / 2},${y - 70} L${x + w + 10},${y} Z`} fill={roof} stroke={INK} strokeWidth={4} />
    <rect x={x} y={y} width={w} height={h} fill={c} stroke={INK} strokeWidth={4} />
    {Array.from({length: cols * rows}).map((_, i) => {
      const cx = x + 22 + (i % cols) * ((w - 44) / Math.max(1, cols - .6)), cy = y + 30 + Math.floor(i / cols) * 110; const on = random(seed + i) < lit;
      return <rect key={i} x={cx} y={cy} width={30} height={50} rx={3} fill={on ? '#ffcf6e' : '#1f1838'} stroke={INK} strokeWidth={3} />;
    })}
  </g>;
};
const Pole: React.FC<{x: number; y: number; h: number}> = ({x, y, h}) => (
  <g><rect x={x - 9} y={y - h} width={18} height={h} fill="#3a2a30" stroke={INK} strokeWidth={4} />
    <rect x={x - 70} y={y - h + 20} width={140} height={14} fill="#3a2a30" stroke={INK} strokeWidth={4} />
    {[-55, -20, 20, 55].map((d) => <circle key={d} cx={x + d} cy={y - h + 14} r={7} fill="#9fd6e0" stroke={INK} strokeWidth={3} />)}</g>
);
const wire = (x1: number, y1: number, x2: number, y2: number, sag = 60) => `M${x1},${y1} Q${(x1 + x2) / 2},${(y1 + y2) / 2 + sag} ${x2},${y2}`;

// ================= S1: night street, push into the office window =================
const spiky = (r: number, n: number, j: number, seed: string) => Array.from({length: n}).map((_, i) => { const a = i / n * Math.PI * 2; const rr = i % 2 ? r : r + j * (0.6 + random(seed + i) * 0.8); return `${i ? 'L' : 'M'}${Math.cos(a) * rr},${Math.sin(a) * rr}`; }).join(' ') + 'Z';
const Bird: React.FC<{x: number; y: number; s: number; puff: number; fly: number; f: number; c: string; seed: string; flip?: boolean}> = ({x, y, s, puff, fly, f, c, seed, flip}) => {
  const fx = fly * (flip ? -1 : 1) * 900, fy = -fly * fly * 1400; const flap = fly > 0 ? Math.sin(f * 2.2) * 50 : 0;
  return <g transform={`translate(${x + fx},${y + fy}) scale(${s * (flip ? -1 : 1)},${s}) rotate(${fly * -25})`}>
    {fly > 0 && <path d={`M-10,-10 Q-80,${-60 - flap} -120,${-10 - flap}`} stroke={INK} strokeWidth={8} fill={c} />}
    {puff > 0 ? <path d={spiky(62, 34, 34 * puff, seed)} fill={c} stroke={INK} strokeWidth={6} strokeLinejoin="round" /> : <ellipse cx={0} cy={0} rx={62} ry={56} fill={c} stroke={INK} strokeWidth={6} />}
    <ellipse cx={14} cy={18} rx={34} ry={26} fill="#fff6e8" opacity={.8} />
    <path d="M52,-14 L86,-4 L52,8 Z" fill="#f5a623" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    {puff > 0 ? <><circle cx={26} cy={-18} r={16} fill="#fff" stroke={INK} strokeWidth={4} /><circle cx={26} cy={-18} r={5} fill={INK} /></> : <ellipse cx={28} cy={-18} rx={7} ry={9} fill={INK} />}
    {fly === 0 && <><line x1={-12} y1={52} x2={-14} y2={70} stroke="#f5a623" strokeWidth={6} /><line x1={14} y1={52} x2={16} y2={70} stroke="#f5a623" strokeWidth={6} /></>}
    {puff > 0 && fly === 0 && <text x={-10} y={-90} textAnchor="middle" fontSize={70} fontWeight={900} fill="#fff" stroke={INK} strokeWidth={6} paintOrder="stroke">!</text>}
  </g>;
};
const Cat: React.FC<{x: number; y: number; puff: number; f: number}> = ({x, y, puff, f}) => <g transform={`translate(${x},${y})`}>
  <g transform={`translate(0,${-puff * 30})`}>
    <path d={`M-70,0 Q-60,${-60 - puff * 50} 0,${-60 - puff * 60} Q60,${-60 - puff * 50} 70,0 Z`} fill="#2a2236" stroke={INK} strokeWidth={6} />
    {puff > 0 && <path d={spiky(70, 40, 26 * puff, 'cat')} transform={`translate(0,-40) scale(1,.7)`} fill="#2a2236" stroke={INK} strokeWidth={5} />}
    <path d={`M60,-20 Q${120 + puff * 10},${-80 - puff * 60} ${90},${-140 - puff * 50}`} stroke="#2a2236" strokeWidth={18} fill="none" strokeLinecap="round" />
    <g transform="translate(-80,-70)"><circle r={40} fill="#2a2236" stroke={INK} strokeWidth={6} />
      <path d="M-34,-20 L-30,-62 L-6,-36 Z M34,-20 L30,-62 L6,-36 Z" fill="#2a2236" stroke={INK} strokeWidth={5} />
      <circle cx={-14} cy={-4} r={puff ? 12 : 8} fill="#ffe26a" /><circle cx={14} cy={-4} r={puff ? 12 : 8} fill="#ffe26a" /><circle cx={-14} cy={-4} r={3} fill={INK} /><circle cx={14} cy={-4} r={3} fill={INK} />
      {puff > 0 && <ellipse cx={0} cy={18} rx={8} ry={10} fill="#5b1d2a" />}</g>
    {[-50, -20, 25, 55].map((d) => <rect key={d} x={d - 7} y={-6} width={14} height={14 + puff * 34} rx={5} fill="#2a2236" stroke={INK} strokeWidth={4} />)}
  </g>
</g>;
export const S1: React.FC = () => {
  const F = useCurrentFrame();
  // A: birds on the humming wire get zapped (0-30), then a whip-tilt down to the office
  if (F < 30) {
    const f = F; const zap = 13;
    const cam = {z: ip(f, [0, 30], [1.12, 1.25]), x: 0, y: ip(f, [22, 30], [0, 900], (t) => t * t)};
    const wb = ip(f, [22, 30], [0, 24]);
    const puff = ip(f, [zap, zap + 3], [0, 1]);
    const birds = [[150, '#7ac0ff', 0], [380, '#ff8aa6', 2], [620, '#ffd36a', 1], [860, '#9ae6a0', 3]] as const;
    return <AbsoluteFill style={sky('#070a2e', '#22185a', '#5b2f73')}>
      <AbsoluteFill style={{filter: wb > .5 ? `blur(${wb}px)` : undefined}}>
        <Layer cam={cam} p={.1}><Stars n={110} h={1900} seed="b1" /><Aurora o={ip(f, [0, 30], [.25, .6])} h={1000} seed={1} red={.6} /></Layer>
        <Layer cam={cam} p={.3} blur={6}><Svg>
          {Array.from({length: 9}).map((_, i) => <rect key={i} x={i * 130 - 20} y={1500 - (i % 3) * 90} width={110} height={600} fill="#2a2050" />)}
          {Array.from({length: 30}).map((_, i) => <rect key={i} x={(i * 97) % 1080} y={1540 + (i * 53) % 300} width={22} height={30} fill="#ffcf6e" opacity={.7} />)}
        </Svg></Layer>
        <Layer cam={cam} p={1}><Svg>
          <path d="M-50,980 Q540,1060 1130,980" stroke={INK} strokeWidth={14} fill="none" />
          <path d="M-50,980 Q540,1060 1130,980" stroke="#ffd25a" strokeWidth={8} fill="none" strokeDasharray="40 120" strokeDashoffset={-f * 40} opacity={ip(f, [4, 12], [0, 1])} style={{filter: 'drop-shadow(0 0 14px #ffcf5a)'}} />
          {birds.map(([x, c, d], i) => <Bird key={i} x={x as number} y={926 + Math.sin((x as number) / 1080 * Math.PI) * 30 - (puff ? 0 : Math.abs(Math.sin(f * .5 + i)) * 4)} s={.95} puff={puff} fly={ip(f, [zap + 5 + (d as number) * 1.5, zap + 15 + (d as number) * 1.5], [0, 1])} f={f} c={c as string} seed={'b' + i} flip={i < 2} />)}
        </Svg>
          {f >= zap && <Sparks x={540} y={1010} at={zap} n={30} seed="bz" spread={1.6} dur={14} />}
          <Glow x={540} y={1000} r={500} c="#ffd25a" o={ip(f, [zap, zap + 2, zap + 10], [0, .7, .15])} />
          <Svg>{f >= zap && f < zap + 12 && <text x={540} y={760} textAnchor="middle" fontSize={130} fontWeight={900} fill="#ffe26a" stroke={INK} strokeWidth={9} paintOrder="stroke" transform={`rotate(-6 540 760) scale(${ip(f, [zap, zap + 3], [.6, 1])})`} style={{transformOrigin: '540px 760px'}}>BZZT!</text>}</Svg>
        </Layer>
      </AbsoluteFill>
      <Vig />
    </AbsoluteFill>;
  }
  const f = F - 30 + 14;
  const cam = {z: ip(f, [14, 50, 64], [1.15, 1.5, 2.6], eio), x: 0, y: ip(f, [14, 22, 64], [-500, 0, 40], eio), ox: 540, oy: 1135};
  const aur = ip(f, [20, 80], [0, .45]);
  return <AbsoluteFill style={sky('#070a2e', '#22185a', '#5b2f73')}>
    <Layer cam={cam} p={.08}><Stars /><Aurora o={aur} h={900} seed={1} red={.6} /><Glow x={850} y={330} r={160} c="#fff4d6" o={.6} />
      <Svg><circle cx={850} cy={330} r={58} fill="#fff6dc" /><circle cx={830} cy={318} r={12} fill="#efe3c0" /><circle cx={866} cy={350} r={8} fill="#efe3c0" /></Svg></Layer>
    <Layer cam={cam} p={.25} blur={1.5}><Svg>
      <path d="M-50,1080 L160,860 L330,1000 L520,820 L720,990 L900,870 L1130,1080 Z" fill="#3b2a6b" />
      <path d="M-50,1120 L240,960 L460,1080 L700,940 L1130,1120 Z" fill="#2d2258" /></Svg></Layer>
    <Layer cam={cam} p={.55} blur={.6}><Svg>
      <Building x={-40} y={930} w={230} h={400} c="#3a2c5c" roof="#251c40" lit={.5} seed="a" />
      <Building x={820} y={900} w={260} h={430} c="#3a2c5c" roof="#251c40" lit={.5} seed="c" />
    </Svg></Layer>
    <Layer cam={cam} p={1}>
      <Glow x={540} y={1140} r={420} c="#ffb25a" o={.55} />
      <Svg>
        <rect x={0} y={1440} width={W} height={480} fill="#251c36" />
        <ellipse cx={540} cy={1470} rx={380} ry={60} fill="#ffb25a" opacity={.22} />
        {/* office */}
        <path d="M250,860 L540,700 L830,860 Z" fill="#4a2a35" stroke={INK} strokeWidth={6} />
        <rect x={270} y={860} width={540} height={590} fill="#7a5040" stroke={INK} strokeWidth={6} />
        {Array.from({length: 13}).map((_, i) => <line key={i} x1={272} y1={890 + i * 42} x2={808} y2={890 + i * 42} stroke="#5d3a2f" strokeWidth={4} />)}
        <rect x={330} y={890} width={420} height={78} rx={6} fill="#2a1d2c" stroke="#e7b34c" strokeWidth={5} />
        <text x={540} y={945} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={50} fill="#f5cf6a" letterSpacing={6} opacity={f % 9 < 2 ? .35 : 1}>TELEGRAPH</text>
        <Cat x={420} y={790} puff={1} f={f} />
        <rect x={405} y={1015} width={270} height={250} fill="#ffd27a" stroke={INK} strokeWidth={7} />
        <rect x={405} y={1015} width={270} height={250} fill="url(#winG)" />
        <defs><radialGradient id="winG" cx=".5" cy=".7" r=".8"><stop offset="0" stopColor="#fff3c4" /><stop offset="1" stopColor="#f0a94a" /></radialGradient></defs>
        {/* silhouette inside */}
        <circle cx={545} cy={1150} r={52} fill="#5a3326" opacity={.75} /><rect x={500} y={1195} width={90} height={70} rx={20} fill="#5a3326" opacity={.75} />
        <line x1={540} y1={1015} x2={540} y2={1265} stroke={INK} strokeWidth={6} /><line x1={405} y1={1140} x2={675} y2={1140} stroke={INK} strokeWidth={6} />
        <rect x={700} y={1250} width={80} height={200} fill="#4a2a24" stroke={INK} strokeWidth={5} />
        <circle cx={765} cy={1350} r={6} fill="#e7b34c" />
      </Svg>
    </Layer>
    <Layer cam={cam} p={1.25}><Svg>
      <path d={wire(-20, 760, 200, 770, 50)} stroke={INK} strokeWidth={4} fill="none" />
      <path d={wire(200, 770, 520, 760, 80)} stroke={INK} strokeWidth={4} fill="none" />
      <path d={wire(200, 800, 1100, 780, 110)} stroke={INK} strokeWidth={4} fill="none" />
      <Pole x={200} y={1500} h={740} />
    </Svg></Layer>
    <Layer cam={cam} p={1.9} blur={9}><Svg>
      <rect x={30} y={900} width={22} height={1100} fill="#1a1428" />
      <circle cx={41} cy={890} r={38} fill="#ffe2a0" />
      <path d="M760,1700 L760,1560 L1100,1560 L1100,1700" stroke="#1a1428" strokeWidth={26} fill="none" />
      {[800, 870, 940, 1010].map((x) => <rect key={x} x={x} y={1520} width={22} height={420} fill="#1a1428" />)}
    </Svg><Glow x={41} y={890} r={200} c="#ffcf7a" o={.8} /></Layer>
    <Motes n={22} c="#ffe7a8" seed="s1" size={4} />
    <Flash c="#ffd58a" o={ip(f, [56, 66], [0, .9])} />
    <Vig />
  </AbsoluteFill>;
};

// ---------- the office interior (shared by S2, S5, S6b) ----------
const Office: React.FC<{aur: number; f: number}> = ({aur, f}) => <>
  <AbsoluteFill style={{background: 'linear-gradient(180deg,#5a3424 0%,#7a4a30 55%,#4a2a1e 100%)'}} />
  <Svg>
    {Array.from({length: 16}).map((_, i) => <line key={i} x1={i * 72} y1={0} x2={i * 72} y2={H} stroke="#4a2a1c" strokeWidth={5} />)}
    {/* window */}
    <rect x={40} y={260} width={330} height={520} fill="#0b0f3a" stroke={INK} strokeWidth={10} />
  </Svg>
  <div style={{position: 'absolute', left: 40, top: 260, width: 330, height: 520, overflow: 'hidden', background: 'linear-gradient(#0b0f3a,#2a1d5e)'}}>
    <div style={{position: 'absolute', left: -380, top: -60}}><Aurora o={aur} h={700} seed={2} /></div>
  </div>
  <Svg>
    <rect x={40} y={260} width={330} height={520} fill="none" stroke="#3a2016" strokeWidth={16} />
    <line x1={205} y1={260} x2={205} y2={780} stroke="#3a2016" strokeWidth={12} /><line x1={40} y1={520} x2={370} y2={520} stroke="#3a2016" strokeWidth={12} />
    {/* shelf + jars */}
    <rect x={600} y={470} width={440} height={18} fill="#3a2016" stroke={INK} strokeWidth={4} />
    {[640, 720, 800, 900, 980].map((x, i) => <rect key={x} x={x} y={470 - 70 - (i % 2) * 20} width={52} height={70 + (i % 2) * 20} rx={8} fill={['#4f8f7a', '#c9a24a', '#7a5ab0', '#4f8f7a', '#b55a3a'][i]} stroke={INK} strokeWidth={4} />)}
    {/* clock */}
    <circle cx={830} cy={300} r={90} fill="#f2e6c8" stroke={INK} strokeWidth={8} />
    <line x1={830} y1={300} x2={830 + Math.sin(f * .21) * 66} y2={300 - Math.cos(f * .21) * 66} stroke={INK} strokeWidth={5} strokeLinecap="round" />
    <line x1={830} y1={300} x2={870} y2={270} stroke={INK} strokeWidth={8} strokeLinecap="round" />
  </Svg>
  <Glow x={205} y={520} r={330} c="#5dffb5" o={aur * .45} />
</>;
const Desk: React.FC = () => <Svg>
  <rect x={-20} y={1290} width={W + 40} height={40} fill="#6a3a22" stroke={INK} strokeWidth={6} />
  <rect x={-20} y={1330} width={W + 40} height={600} fill="#4a2616" />
  {[1400, 1520, 1640, 1760].map((y) => <line key={y} x1={0} y1={y} x2={W} y2={y} stroke="#3a1c10" strokeWidth={6} />)}
</Svg>;
const Lamp: React.FC<{x: number; y: number; flick?: number}> = ({x, y, flick = 1}) => <>
  <Glow x={x} y={y - 150} r={520} c="#ffb05a" o={.75 * flick} />
  <Svg>
    <ellipse cx={x} cy={y} rx={70} ry={18} fill="#b8862e" stroke={INK} strokeWidth={5} />
    <rect x={x - 14} y={y - 110} width={28} height={110} fill="#c99a3a" stroke={INK} strokeWidth={5} />
    <path d={`M${x - 55},${y - 120} Q${x - 70},${y - 230} ${x},${y - 260} Q${x + 70},${y - 230} ${x + 55},${y - 120} Z`} fill="#fff1c0" opacity={.85} stroke={INK} strokeWidth={5} />
    <path d={`M${x - 10},${y - 140} Q${x},${y - 185} ${x + 10},${y - 140} Z`} fill="#ffb347" />
  </Svg>
</>;

// ---------- placing the 3D machine as a scaled layer ----------
const MCAM: Cam3 = {pos: [2.2, 4.5, 4.2], look: [-0.6, 0.3, 0.4], fov: 36};
const MK = 0.46, MTX = 400, MTY = 600;
const mp = (p: [number, number, number], press = 0): [number, number] => { const [x, y] = proj(p, MCAM); return [x * MK + MTX, y * MK + MTY]; };
const Mach: React.FC<{press: number; lamp?: number; aur?: number; glow?: number}> = (p) => (
  <AbsoluteFill style={{transform: `translate(${MTX}px, ${MTY}px) scale(${MK})`, transformOrigin: '0 0'}}><Machine3D {...p} noDesk cam={MCAM} /></AbsoluteFill>
);
const SideDesk: React.FC<{x0?: number; top?: number}> = ({x0 = 330, top = 1100}) => <Svg>
  <path d={`M${x0},${top} L${x0 + 60},${top - 120} L${W + 60},${top - 150} L${W + 60},${top - 10} Z`} fill="#8a5232" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
  <path d={`M${x0},${top} L${W + 60},${top - 10} L${W + 60},${top + 34} L${x0},${top + 40} Z`} fill="#5a301c" stroke={INK} strokeWidth={6} />
  <rect x={x0 + 20} y={top + 40} width={34} height={300} fill="#4a2616" stroke={INK} strokeWidth={5} />
  <rect x={980} y={top + 30} width={34} height={300} fill="#4a2616" stroke={INK} strokeWidth={5} />
</Svg>;
const Floor: React.FC<{y?: number}> = ({y = 1400}) => <Svg>
  <rect x={-20} y={y} width={W + 40} height={H - y + 20} fill="#3a2016" />
  {Array.from({length: 9}).map((_, i) => <line key={i} x1={540 + (i - 4) * 90} y1={y} x2={540 + (i - 4) * 420} y2={H} stroke="#2a140c" strokeWidth={5} />)}
  <line x1={-20} y1={y} x2={W + 20} y2={y} stroke={INK} strokeWidth={6} />
</Svg>;
const Stool: React.FC<{x: number; y: number; rot?: number; h?: number}> = ({x, y, rot = 0, h = 220}) => <Svg><g transform={`rotate(${rot} ${x} ${y + h - 20})`}>
  <ellipse cx={x} cy={y} rx={80} ry={20} fill="#7a4526" stroke={INK} strokeWidth={6} />
  <line x1={x - 60} y1={y + 10} x2={x - 75} y2={y + h} stroke={INK} strokeWidth={14} strokeLinecap="round" /><line x1={x + 60} y1={y + 10} x2={x + 75} y2={y + h} stroke={INK} strokeWidth={14} strokeLinecap="round" />
  <line x1={x - 68} y1={y + h * .55} x2={x + 68} y2={y + h * .55} stroke={INK} strokeWidth={10} />
</g></Svg>;
const OPF = {hat: 'visor' as const};

// ================= S2: sparks (seated properly at a flat desk, then he jumps off the stool) =================
const armTo = (gx: number, gy: number, s: number, side: 1 | -1, tx: number, ty: number, bend: 1 | -1 = -1): Limb => ik(side * 58, 128, (tx - gx) / s, (ty - gy) / s, 88, 84, bend);
const Key2D: React.FC<{x: number; y: number; press: number}> = ({x, y, press}) => <g>
  <rect x={x - 70} y={y - 22} width={180} height={22} rx={4} fill="#5a2e1a" stroke={INK} strokeWidth={5} />
  <rect x={x + 60} y={y - 52} width={20} height={32} fill="#c99a3a" stroke={INK} strokeWidth={4} />
  <g transform={`rotate(${press * 6} ${x + 70} ${y - 44})`}><rect x={x - 60} y={y - 52} width={140} height={14} rx={6} fill="#d8a84a" stroke={INK} strokeWidth={4} />
    <ellipse cx={x - 55} cy={y - 58} rx={26} ry={12} fill="#2a1a1a" stroke={INK} strokeWidth={4} /></g>
</g>;
const Sounder2D: React.FC<{x: number; y: number; press: number}> = ({x, y, press}) => <g>
  <rect x={x - 110} y={y - 24} width={220} height={24} rx={4} fill="#5a2e1a" stroke={INK} strokeWidth={5} />
  {[-40, 20].map((d) => <g key={d}><rect x={x + d} y={y - 104} width={34} height={80} rx={8} fill="#b8642a" stroke={INK} strokeWidth={4} />{[0, 1, 2, 3, 4].map((k) => <line key={k} x1={x + d} y1={y - 94 + k * 15} x2={x + d + 34} y2={y - 94 + k * 15} stroke="#7a3a1a" strokeWidth={3} />)}</g>)}
  <rect x={x + 76} y={y - 150} width={18} height={128} fill="#c99a3a" stroke={INK} strokeWidth={4} />
  <g transform={`rotate(${-press * 5} ${x + 85} ${y - 136})`}><rect x={x - 70} y={y - 142} width={160} height={14} rx={5} fill="#d8a84a" stroke={INK} strokeWidth={4} /></g>
  <path d={`M${x + 110},${y - 10} Q${x + 200},${y + 30} ${x + 260},${y - 40}`} stroke="#d36b2c" strokeWidth={7} fill="none" />
</g>;
export const S2: React.FC = () => {
  const f = useCurrentFrame(); const hit = 61;
  const cam = {z: ip(f, [0, 110], [1.02, 1.14]), x: ip(f, [0, 110], [-10, 25]), y: 0, oy: 1150};
  const shock = f >= hit;
  const fl = shock ? (random('fl' + f) > .5 ? 1 : 0) * ip(f, [hit, hit + 40], [1, 0]) : 0;
  const press = !shock && Math.floor(f / 6) % 3 === 0 ? 1 : 0;
  const S = 1.15, seat = 1300, deskTop = 1180;
  const jump = shock ? Math.sin(ip(f, [hit, hit + 22], [0, Math.PI])) * 170 : 0;
  const gx = 250, gy = seat - 300 * S - jump;
  const knob: [number, number] = [470, deskTop - 58 - press * 6];
  const armR: Limb = shock ? [155 + Math.sin(f) * 10, 30] : armTo(gx, gy, S, 1, knob[0], knob[1] - 10);
  const armL: Limb = shock ? [-155, -30] : [-10, 70];
  const legs = shock ? {legL: [40 + Math.sin(f * .9) * 30, -60] as Limb, legR: [110 + Math.sin(f * .9 + 2) * 30, -70] as Limb} : {legL: [80, -80] as Limb, legR: [95, -95] as Limb};
  const snd: [number, number] = [860, deskTop - 140];
  return <AbsoluteFill style={{background: '#2a160e'}}>
    <Layer cam={cam} p={.5} blur={2.5}><Office aur={ip(f, [0, 110], [.15, .7])} f={f} /></Layer>
    <Layer cam={cam} p={1}>
      <Floor y={1330} />
      <Svg>
        <ellipse cx={720} cy={1450} rx={420} ry={34} fill="#000" opacity={.3} />
        <ellipse cx={gx + 40} cy={1452} rx={170} ry={22} fill="#000" opacity={.35 - jump / 1000} />
        <rect x={380} y={deskTop} width={760} height={40} fill="#7a4526" stroke={INK} strokeWidth={6} />
        <rect x={400} y={deskTop + 40} width={36} height={1450 - deskTop - 40} fill="#4a2616" stroke={INK} strokeWidth={5} />
        <rect x={1010} y={deskTop + 40} width={36} height={1450 - deskTop - 40} fill="#4a2616" stroke={INK} strokeWidth={5} />
        <rect x={440} y={deskTop + 40} width={560} height={90} fill="#5a301c" stroke={INK} strokeWidth={5} />
        <circle cx={720} cy={deskTop + 85} r={9} fill="#c99a3a" />
        <Key2D x={520} y={deskTop} press={press} />
        <Sounder2D x={snd[0]} y={deskTop} press={press} />
        {/* inkwell + sheets */}
        <rect x={640} y={deskTop - 14} width={130} height={14} fill="#f6eedb" stroke={INK} strokeWidth={4} transform={`rotate(-3 700 ${deskTop})`} />
      </Svg>
      <Lamp x={1000} y={deskTop - 115} flick={1 + fl * .5} />
      <Stool x={gx + 20} y={seat + 10} h={135} rot={shock ? ip(f, [hit + 4, hit + 20], [0, -75], eo) : 0} />
      <Guy x={gx} y={gy} s={S} armR={armR} armL={armL} {...legs} lean={shock ? -8 : 0}
        face={{...OPF, eyes: shock ? 'ring' : 'half', mouth: shock ? (f > hit + 8 ? 'scream' : 'o') : 'flat', brow: shock ? 18 : -6, sweat: shock ? ip(f, [hit + 4, hit + 30], [0, 1]) : 0, look: shock ? [.4, -.2] : [.8, .7], rim: '#5dffb5', rimO: .35}} />
    </Layer>
    {[0, 6, 11, 17, 23, 29].map((d, i) => <Sparks key={i} x={snd[0] + (i % 3) * 30 - 30} y={snd[1] - (i % 2) * 30} at={hit + d} seed={'s2' + i} n={22} spread={1.1} />)}
    <Glow x={snd[0]} y={snd[1]} r={300} c="#fff1c0" o={fl * .6} />
    <Flash c="#fff1c0" o={fl * .22} />
    <Motes n={16} c="#ffd38a" seed="s2" size={4} />
    <Vig o={.6} c="30,10,5" />
  </AbsoluteFill>;
};

// ================= S3: the telegram sheets catch fire; he beats it with his cap =================
const Sheet: React.FC<{x: number; y: number; r: number; burn: number; seed: string}> = ({x, y, r, burn, seed}) => (
  <g transform={`translate(${x},${y}) rotate(${r})`}>
    <rect x={-150} y={-100} width={300} height={200} rx={6} fill={burn > .6 ? '#4a3020' : '#f6eedb'} stroke={INK} strokeWidth={5} />
    <text x={0} y={-62} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={26} fill="#8a2f2a">TELEGRAM</text>
    <line x1={-120} y1={-48} x2={120} y2={-48} stroke="#8a2f2a" strokeWidth={3} />
    {Array.from({length: 5}).map((_, i) => <g key={i}>{Array.from({length: 9}).map((_, j) => <rect key={j} x={-120 + j * 27} y={-30 + i * 24} width={random(seed + i + j) > .5 ? 18 : 6} height={6} rx={3} fill="#3a3040" />)}</g>)}
    <rect x={-150} y={-100} width={300} height={200} rx={6} fill="#1a0c06" opacity={Math.min(.85, burn)} />
  </g>
);
export const S3: React.FC = () => {
  const f = useCurrentFrame();
  const cam = {z: ip(f, [0, 60], [1, 1.14], eo), x: 0, y: ip(f, [0, 60], [0, -20])};
  const s = ip(f, [2, 24], [.25, 1.6], eo);
  const swing = Math.sin(f * .7);
  const fly = ip(f, [12, 53], [0, 1]);
  return <AbsoluteFill style={{background: '#3a1a0c'}}>
    <Layer cam={cam} p={.4} blur={10}><Office aur={.7} f={f} /></Layer>
    <Layer cam={cam} p={.8}>
      <Guy x={760} y={760} s={1.05} lean={-6 + swing * 3} armR={[150 + swing * 30, 30 + swing * 20]} armL={[-60, -50]} hideLegs
        handR={<g transform="rotate(180) translate(0,10)"><path d="M-60,-10 Q0,-70 60,-10 L74,10 Q0,-30 -74,10 Z" fill="#2fae6a" stroke={INK} strokeWidth={6} /></g>}
        face={{...OPF, eyes: 'wide', mouth: 'scream', brow: 22, sweat: 1, jolt: .5, look: [-.7, .9], rim: '#ff8a3a', rimO: .6}} />
    </Layer>
    <Layer cam={cam} p={1}>
      <Svg>
        <path d="M-80,1060 L1160,1000 L1160,1920 L-80,1920 Z" fill="#7a4526" stroke={INK} strokeWidth={6} />
        {Array.from({length: 6}).map((_, i) => <line key={i} x1={-80} y1={1150 + i * 140} x2={1160} y2={1100 + i * 140} stroke="#5a301c" strokeWidth={5} />)}
        <ellipse cx={860} cy={1500} rx={70} ry={26} fill="#1c2a3a" stroke={INK} strokeWidth={5} /><path d="M880,1490 L990,1260" stroke="#f2e6c8" strokeWidth={10} />
        <Sheet x={420} y={1450} r={-8} burn={0} seed="a" />
        <Sheet x={470} y={1400} r={6} burn={ip(f, [20, 50], [0, .5])} seed="b" />
        <Sheet x={440} y={1360} r={-3} burn={ip(f, [6, 34], [0, .95])} seed="c" />
        <Flame x={420} y={1380} s={s} /><Flame x={520} y={1370} s={s * .8} seed={3} /><Flame x={340} y={1395} s={s * .6} seed={5} />
        {/* a burning sheet flutters up */}
        {fly > 0 && <g transform={`translate(${480 + fly * 260 + Math.sin(f * .3) * 40},${1300 - fly * 700}) rotate(${f * 6}) scale(.45)`}><Sheet x={0} y={0} r={0} burn={.8} seed="d" /><Flame x={0} y={-60} s={.9} seed={7} /></g>}
      </Svg>
      <Glow x={440} y={1280} r={520} c="#ff8a2a" o={ip(f, [0, 20], [.3, .95])} />
    </Layer>
    <Svg>{Array.from({length: 6}).map((_, i) => { const t = (f + i * 9) % 54; return <circle key={i} cx={440 + Math.sin(t / 6 + i) * 40} cy={1200 - t * 9} r={30 + t} fill="#5a4a4a" opacity={.3 * (1 - t / 54)} />; })}</Svg>
    <Motes n={34} c="#ffb24a" seed="emb" size={6} />
    <Vig o={.6} c="40,10,0" />
  </AbsoluteFill>;
};

// ================= S4: the whole street looks up; whip pan to Cuba =================
const VP = [540, 1180];
const StreetSide: React.FC<{side: 1 | -1}> = ({side}) => {
  const xo = side === -1 ? -40 : W + 40; const blocks = [0, 1, 2, 3];
  return <g>{blocks.map((i) => {
    const t0 = i / 4, t1 = (i + 1) / 4 * 0.92; const px = (t: number, x: number) => x + (VP[0] - x) * t; const py = (t: number, y: number) => y + (VP[1] - y) * t;
    const xa = side * 0 + px(t0, xo), xb = px(t1, xo); const topA = py(t0, -200), topB = py(t1, -200) + 20 * i, botA = py(t0, 1700), botB = py(t1, 1700);
    const c = ['#4a3768', '#3d2d5c', '#4a3768', '#3d2d5c'][i];
    const wins = Array.from({length: 4}).map((_, r) => Array.from({length: 2}).map((_, k) => {
      const tt = t0 + (t1 - t0) * (0.25 + k * 0.4); const x = px(tt, xo); const yt = py(tt, 300 + r * 280), h = (1 - tt) * 150, w = (1 - tt) * 70 * side;
      return <path key={`${r}${k}`} d={`M${x},${yt} l${w},${-h * .05 * side} l0,${h} l${-w},${h * .05 * side} Z`} fill={random('w' + i + r + k + side) > .4 ? '#ffcf6e' : '#1f1838'} stroke={INK} strokeWidth={3} />;
    }));
    return <g key={i}><path d={`M${xa},${topA} L${xb},${topB} L${xb},${botB} L${xa},${botA} Z`} fill={c} stroke={INK} strokeWidth={5} />{wins}</g>;
  })}</g>;
};
const Dog: React.FC<{x: number; y: number; s: number; f: number}> = ({x, y, s, f}) => <Svg><g transform={`translate(${x},${y}) scale(${s})`}>
  <ellipse cx={0} cy={0} rx={70} ry={38} fill="#c98a4a" stroke={INK} strokeWidth={6} />
  {[-45, -20, 25, 50].map((d) => <rect key={d} x={d - 8} y={20} width={16} height={50} rx={6} fill="#c98a4a" stroke={INK} strokeWidth={5} />)}
  <g transform="translate(60,-30) rotate(-55)"><ellipse cx={0} cy={0} rx={42} ry={30} fill="#c98a4a" stroke={INK} strokeWidth={6} /><ellipse cx={34} cy={6} rx={24} ry={16} fill="#c98a4a" stroke={INK} strokeWidth={5} /><circle cx={6} cy={-6} r={5} fill={INK} /><ellipse cx={46} cy={14} rx={8} ry={8 + Math.sin(f * .4) * 3} fill="#5b1d2a" /><path d="M-20,-24 q-14,-30 6,-30 q10,10 6,26" fill="#8a5a2a" stroke={INK} strokeWidth={5} /></g>
  <path d="M-68,-10 q-30,-30 -20,-50" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
</g>
  <text x={x + 120 * s} y={y - 140 * s} fontSize={50 * s + 10} fontWeight={900} fill="#fff" stroke={INK} strokeWidth={5} paintOrder="stroke" transform={`rotate(-12 ${x} ${y})`} opacity={.5 + .5 * Math.sin(f * .3)}>AWOOO</text>
</Svg>;
export const S4: React.FC = () => {
  const f = useCurrentFrame(); const whip = 71;
  if (f < whip + 3) {
    const cam = {z: ip(f, [0, 70], [1.0, 1.12], eio), x: ip(f, [60, 75], [0, -900], Easing2), y: ip(f, [0, 70], [280, -260], eio)};
    const wb = ip(f, [62, 70, 75], [0, 22, 30]);
    const up = (i: number) => ({eyes: 'wide' as const, mouth: 'o' as const, brow: 14, look: [0, -1] as [number, number], rim: '#5dffb5', rimO: .7, tilt: -6 + i * 3});
    return <AbsoluteFill style={sky('#060a2a', '#1b1550', '#3a2468')}>
      <AbsoluteFill style={{filter: wb > .5 ? `blur(${wb}px)` : undefined}}>
        <Layer cam={cam} p={.15}><Stars n={120} h={1600} /><Aurora o={1} h={1300} top={-250} seed={3} /></Layer>
        <Layer cam={cam} p={.35}><Aurora o={.75} h={1200} top={-60} seed={4} /></Layer>
        <Layer cam={cam} p={1}>
          <Svg>
            <path d={`M-40,1700 L${VP[0] - 40},${VP[1]} L${VP[0] + 40},${VP[1]} L${W + 40},1700 L${W + 40},2300 L-40,2300 Z`} fill="#2a2240" />
            {Array.from({length: 10}).map((_, i) => { const t = (i / 10) ** 1.6; const y = VP[1] + (1700 - VP[1]) * (1 - t) + (2200 - 1700) * 0; return <line key={i} x1={-40} y1={1700 + (2200 - 1700) * (1 - i / 10) * .0 + 50 * i} x2={W + 40} y2={1700 + 50 * i} stroke="#221a36" strokeWidth={4} />; })}
            <StreetSide side={-1} /><StreetSide side={1} />
            {/* balcony + man in nightcap */}
<rect x={760} y={860} width={220} height={22} fill="#2a1d2c" stroke={INK} strokeWidth={4} />
          </Svg>
          <Guy x={860} y={530} s={.62} armR={[160, 10]} armL={[-30, 40]} hideLegs shirt="#e8e0ff" vest="#e8e0ff" face={{...up(2), hat: 'night'}} />
          <Svg><line x1={760} y1={740} x2={980} y2={740} stroke={INK} strokeWidth={10} />{Array.from({length: 8}).map((_, i) => <line key={i} x1={765 + i * 30} y1={740} x2={765 + i * 30} y2={862} stroke={INK} strokeWidth={7} />)}</Svg>
          <Glow x={540} y={1650} r={800} c="#3dffb0" o={.3} />
          {/* lamp post */}
          <Svg><rect x={120} y={1050} width={20} height={700} fill="#1a1428" stroke={INK} strokeWidth={4} /><path d="M100,1050 L160,1050 L150,990 L110,990 Z" fill="#ffe2a0" stroke={INK} strokeWidth={5} /></Svg>
          <Glow x={130} y={1020} r={200} c="#ffcf7a" o={.8} />
          {/* crowd, back to front */}
          <Guy x={420} y={1380} s={.42} armR={[165, 5]} vest="#2f4a8a" face={{...up(1), hat: 'cap'}} />
          <Guy x={660} y={1390} s={.42} armL={[-160, -5]} dress="#7a3a8a" face={{...up(3), hat: 'bonnet'}} />
          <Guy x={290} y={1420} s={.6} armR={[160, 10]} armL={[-25, 20]} vest="#2f6a4a" face={{...up(0), hat: 'top'}} />
          {/* dad with kid on shoulders */}
          <Guy x={760} y={1470} s={.62} armR={[170, 20]} armL={[-170, -20]} vest="#6a4a2a" face={{...up(4)}} />
          <Guy x={760} y={1340} s={.36} armR={[160, 10]} armL={[-150, -10]} legL={[-70, 60]} legR={[70, -60]} vest="#c43a3a" face={{...up(5), mouth: 'grin', eyes: 'happy', blush: true}} />
          <Dog x={470} y={1780} s={.9} f={f} />
        </Layer>
        <Layer cam={cam} p={1.6} blur={8}><Svg><path d={wire(-50, 1060, 1150, 1000, 160)} stroke="#120d22" strokeWidth={10} fill="none" /></Svg></Layer>
      </AbsoluteFill>
      <Vig o={.5} />
    </AbsoluteFill>;
  }
  // Cuba: fisherman seated in his boat, then he stands up and wobbles
  const g = f - whip; const stand = ip(g, [22, 32], [0, 1], eo);
  const rock = Math.sin(g / 5) * (4 + stand * 9);
  const cam = {z: ip(g, [0, 48], [1.12, 1.0], eo), x: ip(g, [0, 10], [500, 0], eo), y: 0};
  const wb = ip(g, [0, 8], [26, 0]);
  const by = 1460 + Math.sin(g / 8) * 8;
  return <AbsoluteFill style={sky('#0a0a33', '#3a1a5e', '#ff6a7a')}>
    <AbsoluteFill style={{filter: wb > .5 ? `blur(${wb}px)` : undefined}}>
      <Layer cam={cam} p={.15}><Stars n={80} h={900} seed="cu" /><Aurora o={1} h={1000} top={-150} seed={5} red={1.4} /></Layer>
      <Layer cam={cam} p={.4}><Svg>
        <rect x={0} y={1080} width={W} height={840} fill="#1a1450" />
        {Array.from({length: 18}).map((_, i) => <rect key={i} x={((i * 137 + g * 4) % 1300) - 100} y={1100 + i * 42} width={90 + (i % 4) * 60} height={6} rx={3} fill={i % 2 ? '#5dffb5' : '#ff6a8a'} opacity={.55} />)}
      </Svg><Glow x={540} y={1180} r={600} c="#ff5f8a" o={.35} /></Layer>
      <Layer cam={cam} p={.7}><Svg>
        <path d="M-40,1180 Q200,1120 420,1170 L420,1200 L-40,1200 Z" fill="#2a1a3a" />
        {[[70, 1180, -14], [230, 1170, 8]].map(([x, y, r], i) => <g key={i} transform={`rotate(${r} ${x} ${y})`}>
          <path d={`M${x},${y} Q${x + 20},${y - 230} ${x + 10},${y - 460}`} stroke="#2a1a2e" strokeWidth={22} fill="none" />
          {[0, 1, 2, 3, 4, 5].map((k) => <path key={k} d={`M${x + 10},${y - 460} q${Math.cos(k) * 140},${-50 + Math.sin(k * 2) * 40} ${Math.cos(k) * 230},${70 + k * 10}`} stroke="#1f3a2a" strokeWidth={26} fill="none" strokeLinecap="round" />)}
        </g>)}
      </Svg></Layer>
      <Layer cam={cam} p={1}>
        <AbsoluteFill style={{transform: `rotate(${rock}deg)`, transformOrigin: `620px ${by + 40}px`}}>
          <Svg><path d={`M360,${by - 40} L880,${by - 40} L900,${by - 60} L340,${by - 60} Z`} fill="#5a2a1e" stroke={INK} strokeWidth={5} /></Svg>
          <Guy x={620} y={by - 300 - stand * 190} s={.9} shirt="#fff7e8" vest="#e8e0c8" pants="#5a6a8a"
            legL={stand ? [-14 - rock, 0] : [-80, 80]} legR={stand ? [14 - rock, 0] : [80, -80]}
            armL={stand ? [-110 + rock * 3, -20] : [-40, -70]} armR={stand ? [110 + rock * 3, 20] : [150, 20]}
            face={{hat: 'straw', eyes: stand ? 'ring' : 'wide', mouth: 'o', brow: 16, look: [-.2, -1], rim: '#ff6a8a', rimO: .7, sweat: stand}} />
          {/* oar resting across the boat */}
          <Svg><line x1={420} y1={by - 120} x2={980} y2={by + 60} stroke="#a8743a" strokeWidth={14} strokeLinecap="round" /><ellipse cx={985} cy={by + 64} rx={40} ry={16} fill="#a8743a" stroke={INK} strokeWidth={4} transform={`rotate(18 985 ${by + 64})`} />
            {/* hull in front hides his legs while seated */}
            <path d={`M330,${by - 60} Q620,${by - 20} 910,${by - 60} L860,${by + 70} Q620,${by + 110} 380,${by + 70} Z`} fill="#8a4a30" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
            <path d={`M350,${by - 30} Q620,${by + 8} 895,${by - 30}`} stroke="#c97a4a" strokeWidth={8} fill="none" />
            <text x={620} y={by + 55} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={34} fill="#f2e6c8">LA PALOMA</text>
          </Svg>
        </AbsoluteFill>
        <Svg>{g > 8 && <g transform={`translate(${660 + (g - 8) * 3},${by - 250 + Math.min(260, (g - 8) ** 2 * .5)}) rotate(${g * 9})`}><rect x={-20} y={-5} width={40} height={10} rx={4} fill="#7a4a2a" /><circle cx={20} cy={0} r={6} fill="#ff6a2a" /></g>}
          <ellipse cx={620} cy={by + 110} rx={330} ry={22} fill="#ff6a8a" opacity={.18} /></Svg>
      </Layer>
      <Motes n={14} c="#ffd0e0" seed="cu" size={4} />
    </AbsoluteFill>
    <Vig o={.5} />
  </AbsoluteFill>;
};
const Easing2 = (t: number) => t * t * t;

// ================= S5: "something crazy" — full body by the window =================
export const S5: React.FC = () => {
  const f = useCurrentFrame(); const turn = 26;
  const cam = {z: ip(f, [0, 60], [1.0, 1.14]), x: 0, y: 0, oy: 800};
  const sly = f >= turn; const k = ip(f, [turn, turn + 8], [0, 1], eo);
  return <AbsoluteFill style={{background: '#2a160e'}}>
    <Layer cam={cam} p={.35} blur={10}><Office aur={1} f={f} /></Layer>
    <Layer cam={cam} p={.7}><Svg>
      <rect x={560} y={150} width={480} height={900} fill="#0b0f3a" stroke="#3a2016" strokeWidth={20} />
    </Svg><div style={{position: 'absolute', left: 560, top: 150, width: 480, height: 900, overflow: 'hidden', background: 'linear-gradient(#0b0f3a,#3a2468)'}}><div style={{position: 'absolute', left: -300, top: -100}}><Aurora o={1} h={1000} seed={7} /></div></div>
      <Svg><line x1={800} y1={150} x2={800} y2={1050} stroke="#3a2016" strokeWidth={14} /><line x1={560} y1={600} x2={1040} y2={600} stroke="#3a2016" strokeWidth={14} /></Svg>
      <Glow x={800} y={600} r={600} c="#5dffb5" o={.45} /></Layer>
    <Layer cam={cam} p={1}>
      <Floor y={1300} />
      <Svg><ellipse cx={470} cy={1402} rx={190} ry={26} fill="#000" opacity={.35} /></Svg>
      <Guy x={470} y={760} s={1.25} lean={sly ? 3 : -4}
        armR={sly ? [ip(k, [0, 1], [150, 30]), ip(k, [0, 1], [30, 120])] : [150, 28]} armL={sly ? [-30, -120] : [-40, -40]}
        legL={[-8, 0]} legR={[8, 0]}
        face={{...OPF, eyes: sly ? 'half' : 'dot', mouth: sly ? 'smirk' : 'flat', brow: sly ? -10 : 4, browR: sly ? 28 : 4, look: sly ? [-.6, .1] : [1, -.4], rim: '#5dffb5', rimO: .8, tilt: sly ? 6 : -6}} />
    </Layer>
    {sly && <Svg>{[0, 1, 2].map((i) => { const t = f - turn; return <path key={i} d={`M${330 - i * 30},${560 - i * 40} l${-30 - t},${-20 - t * .5}`} stroke="#ffe08a" strokeWidth={8} strokeLinecap="round" opacity={ip(t, [0, 4, 14], [0, 1, 0])} />; })}</Svg>}
    <Flash c="#5dffb5" o={.04 + .04 * Math.sin(f / 3)} />
    <Vig o={.6} c="20,8,4" />
  </AbsoluteFill>;
};

// ================= S6a: tug-of-war with the battery wire; he lands on his bum =================
export const S6a: React.FC = () => {
  const f = useCurrentFrame(); const yank = 7;
  const shake = f >= yank && f < yank + 8 ? Math.sin(f * 3) * 14 : 0;
  const cam = {z: ip(f, [0, 45], [1.06, 1.0]), x: shake, y: 0};
  const on = f < yank ? 1 : ip(f, [yank, yank + 14], [1, .08]);
  const fall = ip(f, [yank, yank + 10], [0, 1], eo);
  const gx = 760 + fall * 70, gy = 980 + fall * 260;
  const hand: [number, number] = [gx - 58 * 1.0 - 60, gy + 300 * 1.0 - 120];
  return <AbsoluteFill style={{background: '#22140c'}}>
    <Layer cam={cam} p={.4} blur={12}><Office aur={.9} f={f} /></Layer>
    <Layer cam={cam} p={1}>
      <Floor y={1500} />
      <Svg>
        <rect x={20} y={1110} width={460} height={24} fill="#5a301c" stroke={INK} strokeWidth={5} />
        <rect x={30} y={1134} width={24} height={370} fill="#4a2616" stroke={INK} strokeWidth={4} /><rect x={446} y={1134} width={24} height={370} fill="#4a2616" stroke={INK} strokeWidth={4} />
        {[110, 250, 390].map((x, i) => <g key={x}>
          <rect x={x - 60} y={850} width={120} height={260} rx={18} fill="#9fd6e0" opacity={.35} stroke={INK} strokeWidth={6} />
          <rect x={x - 54} y={940} width={108} height={164} rx={14} fill="#2f7fd6" opacity={.55 + .35 * on} />
          <rect x={x - 38} y={820} width={18} height={230} fill="#b5562a" stroke={INK} strokeWidth={4} /><rect x={x + 20} y={820} width={18} height={230} fill="#8d8d9a" stroke={INK} strokeWidth={4} />
          <circle cx={x - 29} cy={812} r={13} fill="#c99a3a" stroke={INK} strokeWidth={4} /><circle cx={x + 29} cy={812} r={13} fill="#c99a3a" stroke={INK} strokeWidth={4} />
          {i < 2 && <path d={`M${x + 29},812 Q${x + 70},760 ${x + 111},812`} stroke="#d36b2c" strokeWidth={7} fill="none" />}
        </g>)}
        {/* the lead from the last cell to his hands */}
        <path d={f < yank ? `M419,812 Q${(419 + hand[0]) / 2},${830} ${hand[0]},${hand[1]}` : `M${hand[0] - 140 + fall * 40},${hand[1] - 80 * (1 - fall)} Q${hand[0] - 60},${hand[1] - 40} ${hand[0]},${hand[1]}`} stroke="#d36b2c" strokeWidth={12} fill="none" strokeLinecap="round" />
      </Svg>
      {[110, 250, 390].map((x) => <Glow key={x} x={x} y={1020} r={170} c="#3aa0ff" o={.6 * on} />)}
      <Guy x={gx} y={gy} s={1.0} lean={f < yank ? -18 + Math.sin(f * 2) * 3 : ip(fall, [0, 1], [-18, -6])}
        armL={ik(gx - 58, gy + 128, hand[0], hand[1], 88, 84, 1)} armR={ik(gx + 58, gy + 128, hand[0] + 20, hand[1] + 14, 88, 84, 1)}
        legL={f < yank ? [-30, 10] : [-100, 30]} legR={f < yank ? [20, -10] : [-120, 50]}
        face={{...OPF, eyes: f < yank ? 'closed' : 'ring', mouth: f < yank ? 'teeth' : 'o', brow: f < yank ? -14 : 18, sweat: f < yank ? .6 : 1, look: [-.8, 0]}} />
    </Layer>
    <Sparks x={430} y={810} at={yank} n={34} seed="yank" spread={1.4} dur={18} />
    <Svg>{f >= yank + 8 && <text x={820} y={1160} fontSize={84} fontWeight={900} fill="#ffe08a" stroke={INK} strokeWidth={7} paintOrder="stroke" transform="rotate(-10 820 1160)" opacity={ip(f, [yank + 8, yank + 12, 41], [0, 1, 1])}>THUD!</text>}</Svg>
    <Flash c="#ffffff" o={ip(f, [yank, yank + 1, yank + 5], [0, .25, 0])} />
    <Vig o={.6} c="10,5,20" />
  </AbsoluteFill>;
};

// ================= S6b: keying with no batteries; the wire glows =================
// ================= S6b: keying with no batteries — the wire glows =================
const MORSE = (() => { const out: number[] = []; let k = 3; for (const ch of '.-- .. .-. . ... ..- -.') { if (ch === ' ') { k += 6; continue; } const L = ch === '.' ? 3 : 8; for (let i = 0; i < L; i++) out[k + i] = 1; k += L + 3; } return out; })();
export const S6b: React.FC = () => {
  const f = useCurrentFrame();
  const a = ip(f, [0, 70], [-0.6, 0.5]);
  const press = MORSE[f] ? 1 : 0;
  const glow = .55 + .45 * press;
  return <AbsoluteFill style={{background: '#1a0e14'}}>
    <Layer cam={{z: 1.1, x: 0, y: 0}} p={.4} blur={16}><Office aur={1} f={f} /></Layer>
    <Glow x={540} y={1150} r={600} c="#5dffb5" o={.25} />
    <Machine3D press={press} aur={1.2} lamp={.7} glow={glow} cam={{pos: [Math.sin(a) * 4.6, 2.3, Math.cos(a) * 4.6 + 0.4], look: [0, 0.5, 0], fov: 38}} />
    <Svg>{Array.from({length: 7}).map((_, i) => {
      const t = (f * 2 + i * 22) % 150; const sym = i % 3 === 1 ? '—' : '•';
      return <text key={i} x={300 + (i * 97) % 520 + Math.sin(t / 10 + i) * 30} y={1250 - t * 6} fontSize={70} fontWeight={900} fill="#ffe08a" opacity={Math.sin(t / 150 * Math.PI) * .9} textAnchor="middle" style={{filter: 'drop-shadow(0 0 12px #ffcf5a)'}}>{sym}</text>;
    })}</Svg>
    <Motes n={18} c="#9affd0" seed="s6" size={5} />
    <Vig o={.6} c="10,5,20" />
  </AbsoluteFill>;
};

// ================= S7: up the wire, into space: the sun did it =================
export const S7: React.FC = () => {
  const f = useCurrentFrame(); const sunHit = 39, wink = 101;
  if (f < 30) {
    const cam = {z: 1.1, x: 0, y: ip(f, [0, 30], [500, -700], (t) => t * t)};
    const blur = ip(f, [10, 30], [0, 18]);
    return <AbsoluteFill style={sky('#050820', '#1b1550', '#3a2468')}>
      <AbsoluteFill style={{filter: blur > .5 ? `blur(${blur}px)` : undefined}}>
        <Layer cam={cam} p={.3}><Stars n={140} h={2400} seed="s7" /><Aurora o={1} h={1400} top={-300} seed={6} /></Layer>
        <Layer cam={cam} p={1}><Svg>
          <path d="M540,2600 L540,1100 Q560,600 700,-600" stroke={INK} strokeWidth={22} fill="none" />
          <path d="M540,2600 L540,1100 Q560,600 700,-600" stroke="#ffcf5a" strokeWidth={10} fill="none" strokeDasharray="60 90" strokeDashoffset={-f * 30} style={{filter: 'drop-shadow(0 0 18px #ffcf5a)'}} />
          <Pole x={540} y={2200} h={1000} />
        </Svg></Layer>
      </AbsoluteFill>
      <Flash c="#fff3c8" o={ip(f, [20, 30], [0, 1])} />
    </AbsoluteFill>;
  }
  const g = f - 30;
  const z = ip(g, [0, 106], [1.18, 1.0], eo);
  const hot = ip(f, [sunHit, sunHit + 6, sunHit + 30], [0, 1, .45]);
  const winking = f >= wink && f < wink + 26;
  const sx = 200, sy = 560;
  return <AbsoluteFill style={{background: 'radial-gradient(circle at 20% 28%, #3a1d4a 0%, #0d0b2a 45%, #050512 100%)'}}>
    <Layer cam={{z, x: 0, y: 0}} p={.2}><Stars n={160} h={H} seed="sp" /></Layer>
    <Layer cam={{z, x: 0, y: 0, ox: sx, oy: sy}} p={1}>
      <Rays x={sx} y={sy} c="#ffcf5a" o={.35 + hot * .3} n={14} rot={f * .4} len={1700} />
      <Glow x={sx} y={sy} r={760 + hot * 200} c="#ffb03a" o={.85} />
      <Svg>
        {/* CME stream to Earth */}
        {Array.from({length: 46}).map((_, i) => { const t = ((f * 1.6 + i * 9) % 100) / 100; const x = sx + 200 + t * 540, y = sy + 230 + t * 640 + Math.sin(i * 3 + t * 6) * (40 + t * 120);
          return <circle key={i} cx={x} cy={y} r={5 + 7 * (1 - t)} fill={i % 3 ? '#ffd27a' : '#ff8a4a'} opacity={(1 - t) * .9} />; })}
        <circle cx={sx} cy={sy} r={300} fill="#ffcf4a" stroke={INK} strokeWidth={10} />
        <circle cx={sx} cy={sy} r={300} fill="url(#sunG)" />
        <defs><radialGradient id="sunG" cx=".4" cy=".35" r=".7"><stop offset="0" stopColor="#fff6c8" /><stop offset=".6" stopColor="#ffbe3a" stopOpacity=".6" /><stop offset="1" stopColor="#ff7a2a" /></radialGradient></defs>
        {/* sun face */}
        <g transform={`translate(${sx + 70},${sy + 40}) scale(1.5)`}>
          <ellipse cx={-34} cy={-10} rx={10} ry={14} fill={INK} />
          {winking ? <path d="M18,-8 q16,-14 32,0" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" /> : <ellipse cx={34} cy={-10} rx={10} ry={14} fill={INK} />}
          <path d={hot > .3 || winking ? 'M-34,30 q34,40 68,0 Z' : 'M-20,34 q20,12 40,0'} fill={hot > .3 || winking ? '#fff' : 'none'} stroke={INK} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
          <ellipse cx={-55} cy={20} rx={14} ry={8} fill="#ff7a5a" opacity={.5} /><ellipse cx={55} cy={20} rx={14} ry={8} fill="#ff7a5a" opacity={.5} />
        </g>
      </Svg>
    </Layer>
    <Layer cam={{z, x: 0, y: 0}} p={1.05}>
      <AbsoluteFill style={{transform: 'translate(170px, 330px)'}}><Earth3D rot={f * .012} aur={1} zoom={1.2} /></AbsoluteFill>
      <Glow x={710} y={1290} r={420} c="#6ab0ff" o={.35} />
      <Glow x={710} y={1060} r={180} c="#5dffb5" o={.5 + .2 * Math.sin(f / 4)} />
    </Layer>
    {winking && <Svg>{[0, 1, 2, 3].map((k) => { const t = f - wink; const a = k * Math.PI / 2 + .4; return <path key={k} d={`M${sx + 180 + Math.cos(a) * (30 + t * 3)},${sy - 40 + Math.sin(a) * (30 + t * 3)} l0,-26 l8,26 l26,8 l-26,8 l-8,26 l-8,-26 l-26,-8 l26,-8 Z`} fill="#fff" opacity={1 - t / 26} />; })}</Svg>}
    <Flash c="#ffd27a" o={ip(f, [sunHit, sunHit + 3, sunHit + 16], [0, .35, 0]) + ip(f, [30, 38], [.9, 0])} />
    <Motes n={20} c="#ffe2a0" seed="s7m" size={4} />
    <Vig o={.45} c="5,3,15" />
  </AbsoluteFill>;
};
