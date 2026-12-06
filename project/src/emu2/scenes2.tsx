// EmuWar Director's Cut, scenes G-K
import React from 'react';
import {AbsoluteFill, useCurrentFrame, random} from 'remotion';
import {W, H, INK, ip, eio, eo, Layer, Svg, Glow, Vig, Sparks, Guy, Toon, Rays} from '../sunwire/toon';
import {Land, Wheat, Emu, LewisGun, Truck, Dust, Shadow, Helmet, PAL} from '../emuwar/world';
import {FilmLook, Txt, popK, Stamp, PaperDefs, Binoculars, BinoMask, Treads, shake, SERIF, MONO, MONT, LightLeak, Grade} from './kit';
import {KH} from './scenes1';

// ============ G: SIX-FOOT LOOKOUT — tilt up, ruler, binocular POV, squawk (local 0 = global 776) ============
export const G: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= 64) return <Squawk f={f - 64} />;
  if (f >= 44) return <BinoPOV f={f - 44} />;
  const ty = ip(f, [0, 36], [1050, 0], eio);
  const P = PAL.day;
  return <AbsoluteFill>
    <div style={{position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${P.sky[0]} 0%, ${P.sky[1]} 55%, ${P.sky[2]} 80%)`}} />
    <Glow x={820} y={500 + ty * .1} r={420} c={P.sun} o={.8} />
    <Svg>
      <g transform={`translate(0 ${-ty * .35})`}>
        <path d={`M-50,${1500} Q300,1380 600,1460 T1150,1430 L1150,3200 L-50,3200 Z`} fill={P.far} opacity={.8} />
        <Wheat y={1560} h={160} n={60} pal="day" seed="gw" s={.8} />
      </g>
      <g transform={`translate(0 ${-ty})`}>
        {/* termite mound */}
        <path d="M180,2900 Q230,2420 330,2330 Q380,2290 430,2330 Q540,2420 600,2900 Z" fill="#b8643a" stroke={INK} strokeWidth={8} />
        <path d="M260,2600 q40,-30 80,0 M330,2450 q30,-20 60,0 M400,2700 q40,-26 90,0" stroke="#8a4628" strokeWidth={8} fill="none" />
        <Emu x={380} y={2330} s={2.4} eye={f > 30 ? 'half' : 'dot'} look={[1, 0]} head={[0, Math.sin(f * .2) * 6]} />
        {f > 38 && <Binoculars x={380 + 185 * 2.4 + 40} y={2330 - 620 * 2.4 - 20} s={1.4} r={-90} />}
        {/* ruler */}
        <g>
          <rect x={60} y={830} width={84} height={1500} fill="#f3c84a" stroke={INK} strokeWidth={6} />
          {Array.from({length: 7}).map((_, i) => <g key={i}><line x1={60} y1={2330 - i * 250} x2={120} y2={2330 - i * 250} stroke={INK} strokeWidth={6} />
            {i > 0 && <text x={150} y={2330 - i * 250 + 14} fontFamily={MONT} fontWeight={900} fontSize={40} fill="#fff" stroke={INK} strokeWidth={7} paintOrder="stroke">{i}</text>}</g>)}
          {Array.from({length: 24}).map((_, i) => <line key={'t' + i} x1={60} y1={2330 - i * 62.5} x2={92} y2={2330 - i * 62.5} stroke={INK} strokeWidth={3} />)}
        </g>
      </g>
      {f >= 34 && <Txt t="6 FT" x={260} y={620} size={150} c="#ffcf3a" stroke={14} s={popK(f, 34)} r={-8} />}
    </Svg>
    <Vig o={.35} c="40,20,0" />
  </AbsoluteFill>;
};
const BinoPOV: React.FC<{f: number}> = ({f}) => {
  const hx = Math.sin(f * .7) * 8, hy = Math.cos(f * .5) * 6;
  const froze = f > 10;
  return <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{transform: `translate(${hx}px,${hy}px) scale(1.15)`}}>
      <Land cam={{z: 1, x: 0, y: 0}} pal="day" hz={760} gy={1300} sun={[900, 420]} />
      <Svg>
        {[260, 520, 790].map((x, i) => { const pk = froze ? 1 : ip(f, [0, 8], [0, 1], eo); return <Toon key={i} x={x + (froze ? 0 : f * 3)} y={1010 - pk * 60 + i * 15} s={.5} noBody hat="helmet" eyes={froze ? 'ring' : 'half'} mouth={froze ? 'o' : 'flat'} sweat={froze ? 1 : 0} look={[.6, 0]} />; })}
        <Wheat y={960} h={160} n={50} pal="day" seed="bw" s={1} />
      </Svg>
    </AbsoluteFill>
    <BinoMask />
    {froze && <Svg><Txt t="SPOTTED." x={540} y={500} size={90} font={MONO} w={700} c="#fff" stroke={8} s={popK(f, 11)} /></Svg>}
  </AbsoluteFill>;
};
const Squawk: React.FC<{f: number}> = ({f}) => {
  const sk = shake(f, 10, 'sq');
  return <AbsoluteFill>
    <AbsoluteFill style={{transform: `translate(${sk.x}px,${sk.y}px)`}}>
      <Land cam={{z: 1.2, x: 0, y: 0}} pal="day" hz={1100} gy={1700} sun={[880, 420]} />
      <Svg>
        {[0, 1, 2].map((i) => { const r = (f - i * 3) * 60; return r > 0 ? <circle key={i} cx={780} cy={760} r={r} fill="none" stroke="#fff" strokeWidth={14 - i * 3} opacity={Math.max(0, 1 - r / 900)} /> : null; })}
        <Emu x={300} y={2350} s={2.6} eye="angry" open={.9} hr={-14} look={[1, 0]} shadow={false} />
      </Svg>
    </AbsoluteFill>
    <Svg><Txt t="SQUAWK!" x={620} y={430} size={140} c="#fff" stroke={14} s={popK(f, 0)} r={6} /></Svg>
  </AbsoluteFill>;
};

// ============ H: TYPEWRITER QUOTE -> match cut to EMU TANK (local 0 = global 850) ============
const QUOTE = ['THEY CAN FACE', 'MACHINE GUNS', 'WITH THE', 'INVULNERABILITY', 'OF TANKS.'];
export const Hh: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= 80) return <EmuTank f={f - 80} />;
  const n = Math.floor(ip(f, [8, 72], [0, QUOTE.join('').length]));
  let rem = n; let line = 0, col = 0;
  for (let i = 0; i < QUOTE.length; i++) { if (rem <= QUOTE[i].length) { line = i; col = rem; break; } rem -= QUOTE[i].length; line = i + 1; col = 0; }
  line = Math.min(line, QUOTE.length - 1);
  const CW = 38, LH = 88;
  const px = 540 + 590 - col * CW; // carriage: the typing point stays at x~700
  const py = 1150; // current line sits on the platen; earlier lines scroll up
  const z = ip(f, [0, 80], [1, 1.12]);
  const circ = ip(f, [72, 79], [0, 1]);
  return <AbsoluteFill style={{background: '#2a1e16'}}>
    <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '540px 1000px'}}>
      <Svg>
        <PaperDefs id="papH" />
        <rect width={W} height={H} fill="#2a1e16" />
        <Glow x={540} y={700} r={700} c="#ffcf8a" o={.25} />
        <g transform={`translate(${px - 540} 0)`}>
          <rect x={60} y={py - 600 - line * LH} width={960} height={1100} fill="#f4ead2" stroke={INK} strokeWidth={6} />
          <rect x={60} y={py - 600 - line * LH} width={960} height={1100} filter="url(#papH)" />
          <text x={110} y={py - 460 - line * LH} fontFamily={MONO} fontWeight={700} fontSize={32} fill="#6a5a4a">MAJOR'S REPORT  ·  1932</text>
          <line x1={110} y1={py - 440 - line * LH} x2={980} y2={py - 440 - line * LH} stroke="#6a5a4a" strokeWidth={3} />
          {QUOTE.map((q, i) => { const shown = i < line ? q : i === line ? q.slice(0, col) : '';
            return <text key={i} x={110} y={py - (QUOTE.length - 1 - i) * 0 - (line - i) * LH} fontFamily={MONO} fontWeight={700} fontSize={64} fill="#1b1626">{shown}</text>; })}
          {circ > 0 && <ellipse cx={110 + 3 * CW + 120} cy={py - 22} rx={190} ry={62} fill="none" stroke="#c8302a" strokeWidth={9} strokeDasharray={900} strokeDashoffset={900 * (1 - circ)} transform={`rotate(-4 ${110 + 3 * CW + 120} ${py - 22})`} />}
        </g>
        {/* typewriter body */}
        <rect x={20} y={1190} width={1040} height={80} rx={30} fill="#1e1c22" stroke={INK} strokeWidth={6} />
        <rect x={40} y={1170} width={1000} height={40} rx={20} fill="#3a3640" stroke={INK} strokeWidth={6} />
        <path d="M0,1270 L1080,1270 L1080,1920 L0,1920 Z" fill="#26232c" />
        {Array.from({length: 4}).map((_, r) => Array.from({length: 10 - (r % 2)}).map((_, c) => { const kx = 110 + c * 95 + (r % 2) * 47, ky = 1420 + r * 110;
          const down = (n + c * 3 + r) % 11 === 0 && f < 72;
          return <g key={`${r}${c}`}><line x1={kx} y1={ky} x2={kx} y2={ky + 60} stroke="#111" strokeWidth={8} /><circle cx={kx} cy={ky + (down ? 8 : 0)} r={36} fill="#efe6d2" stroke={INK} strokeWidth={6} /><circle cx={kx} cy={ky + (down ? 8 : 0)} r={26} fill="none" stroke="#bbb" strokeWidth={3} /></g>; }))}
      </Svg>
    </AbsoluteFill>
    <Vig o={.6} c="20,10,0" />
  </AbsoluteFill>;
};
const EmuTank: React.FC<{f: number}> = ({f}) => {
  const sk = shake(f, f % 6 < 2 ? 8 : 3, 'tk');
  const x = 520 + f * 1.2;
  const pings = [6, 12, 18, 23];
  return <AbsoluteFill>
    <AbsoluteFill style={{transform: `translate(${sk.x}px,${sk.y}px) scale(1.05)`}}>
      <Land cam={{z: 1, x: 0, y: 0}} pal="dusk" hz={1050} gy={1560} sun={[300, 820]} scroll={f * 4} />
      <Rays x={300} y={820} c="#ffd27a" o={.3} rot={f * .4} />
      <Svg>
        <Shadow x={x} y={1600} rx={260} o={.4} />
        <Emu x={x} y={1560} s={1.05} crouch={1} turret={1.15} helmet eye="angry" look={[1, 0]} shadow={false} />
        {/* hull */}
        <path d={`M${x - 230},1380 L${x + 230},1380 L${x + 270},1470 L${x - 270},1470 Z`} fill="#5f6b3a" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        {Array.from({length: 9}).map((_, i) => <circle key={i} cx={x - 200 + i * 50} cy={1400} r={7} fill="#3a4224" />)}
        <text x={x} y={1452} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={40} fill="#e8e0b0" letterSpacing={6}>EMU-1</text>
        <Treads x={x} y={1590} s={1.15} roll={f * 14} />
        {pings.map((p, i) => <Sparks key={i} x={x - 150 + i * 90} y={1250 + (i % 2) * 150} at={p} n={12} seed={'pg' + i} spread={.6} dur={9} />)}
        <Dust x={x - 300} y={1590} at={f - (f % 5)} n={3} seed={'tkd' + Math.floor(f / 5)} dir={-1} dur={14} size={.7} />
      </Svg>
    </AbsoluteFill>
    <Svg>{pings.map((p, i) => f >= p && f < p + 9 ? <Txt key={i} t="PING!" x={300 + i * 170} y={560 + (i % 2) * 120} size={90} c="#fff" stroke={10} s={popK(f, p)} r={i % 2 ? 8 : -8} /> : null)}</Svg>
    <Grade c="#ff7a3a" o={.15} /><Vig o={.5} c="40,10,30" />
  </AbsoluteFill>;
};

// ============ I: THE REPORT — "no casualties ... except their dignity" (local 0 = global 954) ============
export const I: React.FC = () => {
  const f = useCurrentFrame();
  const rot = ip(f, [0, 132], [-4, 2]); const z = ip(f, [0, 132], [1.0, 1.1]);
  const sk = shake(f, f >= 99 && f < 106 ? 12 : 0, 'i');
  const pen = ip(f, [82, 98], [0, 1]);
  const rows: [string, string, number][] = [['ROUNDS FIRED', '9,860', 18], ['EMUS REMAINING', 'MANY', 26], ['CASUALTIES', '', 35]];
  return <AbsoluteFill style={{background: '#3a2414'}}>
    <AbsoluteFill style={{transform: `translate(${sk.x}px,${sk.y}px) rotate(${rot}deg) scale(${z})`, transformOrigin: '540px 800px'}}>
      <Svg>
        <PaperDefs id="papI" />
        {/* desk */}
        <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#6a4026" />
        {Array.from({length: 22}).map((_, i) => <path key={i} d={`M-200,${-200 + i * 110} q600,${30 + (i % 3) * 20} 1480,${-10}`} stroke="#4e2c18" strokeWidth={4} fill="none" opacity={.6} />)}
        {/* coffee ring + helmet with feather */}
        <circle cx={900} cy={1500} r={90} fill="none" stroke="#3a1e10" strokeWidth={10} opacity={.5} />
        <g transform="translate(200 1560)"><circle r={170} fill="#5d6832" stroke={INK} strokeWidth={8} /><circle r={115} fill="#6f7a3c" stroke={INK} strokeWidth={6} />
          <path d="M40,-40 Q140,-180 260,-200 Q170,-120 70,-20 Z" fill="#3a2e26" stroke={INK} strokeWidth={5} /></g>
        {/* the report */}
        <g>
          <rect x={110} y={210} width={860} height={1080} fill="#f4ead2" stroke={INK} strokeWidth={6} transform="rotate(-1 540 750)" />
          <rect x={110} y={210} width={860} height={1080} filter="url(#papI)" transform="rotate(-1 540 750)" />
          <text x={540} y={320} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={60} fill="#1b1626">OPERATION EMU</text>
          <text x={540} y={375} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={30} fill="#5a4a3a" letterSpacing={4}>FINAL REPORT · MAJ. MEREDITH</text>
          <line x1={170} y1={410} x2={910} y2={410} stroke="#1b1626" strokeWidth={4} />
          {rows.map(([k, v, at], i) => f >= at ? <g key={i}>
            <text x={170} y={510 + i * 120} fontFamily={MONO} fontWeight={700} fontSize={44} fill="#1b1626">{k}</text>
            <line x1={170} y1={530 + i * 120} x2={910} y2={530 + i * 120} stroke="#1b1626" strokeWidth={2} strokeDasharray="6 8" />
            <text x={910} y={510 + i * 120} textAnchor="end" fontFamily={MONO} fontWeight={700} fontSize={48} fill="#1b1626">{v}</text></g> : null)}
          <Stamp t="NONE" x={760} y={740} at={42} c="#2a7a3a" r={-8} size={90} w={300} />
          {pen > 0 && <g>
            <text x={190} y={920} fontFamily="'Caveat', 'Comic Sans MS', cursive" fontWeight={700} fontSize={86} fill="none" stroke="#c8302a" strokeWidth={3} strokeDasharray={2200} strokeDashoffset={2200 * (1 - pen)} transform="rotate(-4 190 920)">*except their dignity</text>
            <text x={190} y={920} fontFamily="'Caveat', 'Comic Sans MS', cursive" fontWeight={700} fontSize={86} fill="#c8302a" opacity={ip(pen, [.7, 1], [0, 1])} transform="rotate(-4 190 920)">*except their dignity</text>
          </g>}
          <Stamp t="DIGNITY: LOST" x={540} y={1080} at={99} r={-14} size={110} w={820} />
        </g>
        {/* pen */}
        {pen > 0 && pen < 1 && <g transform={`translate(${190 + pen * 690} ${905 - pen * 50}) rotate(35)`}><rect x={-12} y={-200} width={24} height={200} rx={8} fill="#1b1626" /><path d="M-12,0 L0,30 L12,0 Z" fill="#c8a24a" /></g>}
      </Svg>
    </AbsoluteFill>
    <Vig o={.55} c="20,8,0" />
  </AbsoluteFill>;
};

// ============ J: RETREAT GAG — static wide, tennis-head emus (local 0 = global 1086) ============
export const J: React.FC = () => {
  const f = useCurrentFrame();
  const tx = f < 20 ? 540 : f < 44 ? ip(f, [20, 42], [540, 1500], (t) => t * t) : f < 62 ? ip(f, [47, 62], [1500, 540], eo) : f < 76 ? 540 : ip(f, [76, 90], [540, 1800], (t) => t * t);
  const reversing = f >= 47 && f < 62;
  const labels: [string, number, number][] = [['PULLED OUT', 19, 46], ['CAME BACK', 46, 75], ['PULLED OUT AGAIN', 75, 140]];
  const idle = (f < 20 || (f >= 62 && f < 76)) ? Math.sin(f * 2.4) * 3 : 0;
  const vel = f < 20 ? 0 : f < 44 ? 1 : f < 62 ? -1 : f < 76 ? 0 : 1;
  return <AbsoluteFill>
    <Land cam={{z: 1, x: 0, y: 0}} pal="day" hz={1000} gy={1430} sun={[200, 480]} />
    <Svg>
      <rect x={-20} y={1500} width={W + 40} height={90} fill="#d89a5a" opacity={.6} />
      <g transform="translate(150 1300)"><rect x={-8} y={0} width={16} height={200} fill="#7a5a3a" stroke={INK} strokeWidth={4} />
        <rect x={-110} y={-10} width={220} height={70} rx={8} fill="#f3ead2" stroke={INK} strokeWidth={5} /><text x={0} y={36} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={34} fill={INK}>CAMPION</text></g>
      <Truck x={tx} y={1560} s={.78} roll={-tx * .9} bounce={idle} tilt={vel * -2}
        cab={<Toon x={116} y={-262} s={.33} noBody hat="helmet" eyes={reversing ? 'ring' : 'dot'} mouth={reversing ? 'o' : 'flat'} look={reversing ? [-1, 0] : [1, 0]} />}>
        <Guy x={-200} y={-500} s={.6} {...KH} armL={[-20, -10]} armR={[30, 20]} face={{hat: 'helmet', eyes: 'half', mouth: 'frown'}} />
        <Guy x={-40} y={-500} s={.6} {...KH} armL={[-20, -10]} armR={[30, 20]} face={{hat: 'helmet', eyes: 'half', mouth: 'flat'}} />
      </Truck>
      {vel !== 0 && <Dust x={tx - vel * 220} y={1555} at={f - (f % 4)} n={4} seed={'jd' + Math.floor(f / 4)} dir={-vel} dur={16} size={.8} />}
      {[200, 540, 880].map((x, i) => { const dx = Math.max(-1, Math.min(1, (tx - x) / 400)); const lag = i * 2;
        const shrug = f > 100 && i === 1;
        return <Emu key={i} x={x - 110} y={1975} s={.68} eye={f > 98 ? 'half' : 'dot'} look={[dx, -.3]} head={[dx * 30 - lag, shrug ? -20 : 0]} hr={dx * 10} flip={false} />; })}
    </Svg>
    <Svg>{labels.map(([t, a, b], i) => f >= a && f < b ? <Txt key={i} t={t} x={540} y={430} size={i === 2 ? 92 : 110} c={i === 1 ? '#ffcf3a' : '#fff'} stroke={12} s={popK(f, a)} r={i % 2 ? 4 : -4} /> : null)}</Svg>
    <Vig o={.35} c="40,20,0" />
  </AbsoluteFill>;
};

// ============ K: FINALE — Iwo Jima wheat raise, wink, newsreel THE END (local 0 = global 1204) ============
export const K: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= 64) return <Wink f={f - 64} />;
  const a = ip(f, [6, 52], [-58, -6], eio);
  const z = ip(f, [0, 64], [1.0, 1.12]);
  const base = [640, 1180];
  const SIL = '#2a1838';
  const pole = (t: number) => [base[0] + Math.sin(a * Math.PI / 180) * 640 * t, base[1] - Math.cos(a * Math.PI / 180) * 640 * t];
  const top = pole(1);
  return <AbsoluteFill>
    <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '600px 1100px'}}>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #2a1e6a 0%, #c0506e 45%, #ffb262 70%, #ffd88a 80%)'}} />
      <Rays x={600} y={1000} c="#ffe08a" o={.35} rot={f * .3} n={14} />
      <Glow x={600} y={1000} r={720} c="#ffe08a" o={.9} />
      <Svg>
        <circle cx={600} cy={1000} r={300} fill="#ffe7a0" opacity={.95} />
        <path d="M-50,1500 Q300,1340 620,1170 Q900,1300 1150,1400 L1150,1920 L-50,1920 Z" fill={SIL} />
        <path d="M-50,1650 Q400,1560 1150,1640 L1150,1920 L-50,1920 Z" fill="#1a0e26" />
        {/* the wheat "flag" */}
        <line x1={base[0]} y1={base[1]} x2={top[0]} y2={top[1]} stroke={SIL} strokeWidth={22} strokeLinecap="round" />
        <g transform={`translate(${top[0]} ${top[1]}) rotate(${a + Math.sin(f * .3) * 4})`}>
          {Array.from({length: 9}).map((_, i) => <g key={i}><ellipse cx={-26} cy={-20 - i * 26} rx={24} ry={13} fill={SIL} transform={`rotate(-30 -26 ${-20 - i * 26})`} /><ellipse cx={26} cy={-20 - i * 26} rx={24} ry={13} fill={SIL} transform={`rotate(30 26 ${-20 - i * 26})`} /></g>)}
          {Array.from({length: 7}).map((_, i) => <line key={'w' + i} x1={0} y1={-30 - i * 30} x2={(i % 2 ? 1 : -1) * 50} y2={-60 - i * 30} stroke={SIL} strokeWidth={5} />)}
        </g>
        {[[200, 1400, .4], [370, 1320, .42], [530, 1235, .43], [790, 1250, .38]].map(([x, y, s], i) => (
          <Emu key={i} x={x} y={y} s={s} sil={SIL} shadow={false} flip={i === 3} ph={f * .15 + i} stride={.3} head={[-20, ip(f, [6, 52], [140, 20], eio) + Math.sin(f * .2 + i) * 6]} hr={-20} />
        ))}
      </Svg>
      <LightLeak o={.35} x={600} y={1000} c="255,200,120" />
    </AbsoluteFill>
    <Vig o={.5} c="30,10,40" />
  </AbsoluteFill>;
};
const Wink: React.FC<{f: number}> = ({f}) => {
  const film = ip(f, [34, 46], [0, 1]);
  const iris = ip(f, [60, 72], [1500, 0], eio);
  const chew = Math.abs(Math.sin(f * .5)) * .35;
  return <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{WebkitMaskImage: `radial-gradient(circle at 540px 1000px, #000 ${iris}px, transparent ${iris + 2}px)`}}>
      <FilmLook amt={film} weave={film > 0}>
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #3a2a78 0%, #e0607a 50%, #ffc070 80%)'}} />
        <Glow x={850} y={700} r={600} c="#ffe08a" o={.8} />
        <Svg>
          <Emu x={60} y={2300} s={2.8} eye={f >= 16 && f < 30 ? 'wink' : 'dot'} look={[-.5, .1]} open={chew} head={[0, f < 12 ? ip(f, [0, 12], [40, 0], eo) : 0]} hr={f < 12 ? ip(f, [0, 12], [20, 0], eo) : 0} shadow={false}
            beakItem={<g><line x1={0} y1={0} x2={150} y2={-10} stroke="#b88a2a" strokeWidth={6} /><ellipse cx={160} cy={-14} rx={26} ry={10} fill="#f0c34e" stroke={INK} strokeWidth={3} /></g>} />
          {f >= 16 && f < 30 && <g transform={`translate(780 240) scale(${popK(f, 16)}) rotate(${f * 6})`}><path d="M0,-60 L14,-14 L60,0 L14,14 L0,60 L-14,14 L-60,0 L-14,-14 Z" fill="#fff6c8" stroke={INK} strokeWidth={5} /></g>}
          {film > 0 && <g opacity={film}>
            <rect x={150} y={1060} width={780} height={330} fill="#120e08" stroke="#f3ead2" strokeWidth={6} />
            <rect x={170} y={1080} width={740} height={290} fill="none" stroke="#f3ead2" strokeWidth={2} />
            <Txt t="THE END" x={540} y={1240} size={130} font={SERIF} c="#f3ead2" />
            <Txt t="(of the wheat)" x={540} y={1320} size={46} font={SERIF} w={700} c="#f3ead2" />
          </g>}
        </Svg>
      </FilmLook>
    </AbsoluteFill>
  </AbsoluteFill>;
};
