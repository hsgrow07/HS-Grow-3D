// EmuWar Director's Cut, scenes A-F. Local frame numbers in comments are VO word cues.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, random} from 'remotion';
import {W, H, INK, ip, eio, eo, Layer, Svg, Glow, Vig, Sparks, Guy, Toon, ik, Rays, Flash} from '../sunwire/toon';
import {Land, Wheat, Emu, LewisGun, Truck, Dust, SpeedLines, Sandbags, Shadow, Helmet} from '../emuwar/world';
import {FilmLook, Txt, popK, Stamp, PaperDefs, AUS_D, TAS_D, EmuIcon, WheatIcon, CineCamera, AmmoCrate, Gauge, shake, SERIF, MONO, MONT, LightLeak, Grade} from './kit';

export const KH = {shirt: '#cdb37c', vest: '#8c7444', pants: '#8a7448', shoes: '#4a3322'};
const walk = (ph: number) => ({legL: [26 * Math.sin(ph), -24 * Math.max(0, Math.cos(ph))] as [number, number], legR: [-26 * Math.sin(ph), -24 * Math.max(0, -Math.cos(ph))] as [number, number],
  armL: [-10 + 22 * Math.sin(ph), -14] as [number, number], armR: [10 + 22 * Math.sin(ph), 14] as [number, number]});
const WheatStalk: React.FC<{l?: number}> = ({l = 120}) => <g>
  <line x1={0} y1={0} x2={l} y2={-8} stroke="#b88a2a" strokeWidth={5} strokeLinecap="round" />
  {Array.from({length: 6}).map((_, i) => <g key={i}><ellipse cx={l - 10 + i * 9} cy={-14 - (i % 2) * 2} rx={8} ry={4.5} fill="#f0c34e" stroke={INK} strokeWidth={2} transform={`rotate(-20 ${l - 10 + i * 9} -14)`} />
    <ellipse cx={l - 10 + i * 9} cy={-2} rx={8} ry={4.5} fill="#e2ad3a" stroke={INK} strokeWidth={2} transform={`rotate(20 ${l - 10 + i * 9} -2)`} /></g>)}
</g>;

// ============ A: NEWSREEL COLD OPEN -> film burns -> colour ECU of an emu (0-170) ============
export const A: React.FC = () => {
  const f = useCurrentFrame();
  const fz = Math.min(f, 123); // freeze on the needle scratch
  const burnR = ip(f, [125, 143], [0, 1500], Easing2);
  const cam = {z: ip(fz, [0, 123], [1.0, 1.12]), x: 0, y: 0, ox: 540, oy: 1100};
  // colour ECU
  const ez = ip(f, [125, 158], [1.12, 1.0], eo) * ip(f, [158, 170], [1, 14], (t) => t * t * t);
  const chew = Math.abs(Math.sin(f * .55)) * .45;
  return <AbsoluteFill style={{background: '#000'}}>
    {/* ---- colour layer (revealed by the burn) ---- */}
    {f >= 124 && <AbsoluteFill style={{transform: `scale(${ez})`, transformOrigin: '538px 784px'}}>
      <AbsoluteFill style={{filter: 'blur(9px)'}}><Land cam={{z: 1.3, x: 0, y: 0}} pal="day" hz={1150} gy={1700} sun={[860, 420]} /></AbsoluteFill>
      <Glow x={860} y={420} r={600} c="#fff1c2" o={.7} />
      <Svg><Emu x={-35} y={2680} s={3} eye={f > 150 ? 'half' : 'dot'} look={[-.4, .1]} open={chew} head={[0, Math.sin(f * .55) * 4]} beakItem={<g transform={`rotate(${chew * 30})`}><WheatStalk l={150} /></g>} shadow={false} /></Svg>
      <AbsoluteFill style={{filter: 'blur(14px)'}}><Svg><Wheat y={1660} h={300} n={22} pal="day" seed="aw" s={2.2} /></Svg></AbsoluteFill>
      <LightLeak o={ip(f, [126, 140, 165], [0, .7, .25])} x={950} y={250} />
    </AbsoluteFill>}
    {/* ---- newsreel layer ---- */}
    {f < 145 && <AbsoluteFill style={{WebkitMaskImage: burnR > 0 ? `radial-gradient(circle at 540px 900px, transparent ${burnR}px, #000 ${burnR + 60}px)` : undefined}}>
      <FilmLook amt={1}>
        <Newsreel f={fz} cam={cam} />
      </FilmLook>
      {burnR > 0 && <svg width={W} height={H} style={{position: 'absolute'}}><defs><filter id="burnf"><feTurbulence baseFrequency=".02" numOctaves={2} seed={4} /><feDisplacementMap in="SourceGraphic" scale={70} /><feGaussianBlur stdDeviation={6} /></filter></defs>
        <circle cx={540} cy={900} r={burnR + 30} fill="none" stroke="#ff8a2a" strokeWidth={50} filter="url(#burnf)" opacity={.95} />
        <circle cx={540} cy={900} r={burnR + 55} fill="none" stroke="#3a1a08" strokeWidth={30} filter="url(#burnf)" opacity={.9} /></svg>}
    </AbsoluteFill>}
    {f >= 158 && <AbsoluteFill style={{background: '#000', opacity: ip(f, [162, 170], [0, 1])}} />}
  </AbsoluteFill>;
};
function Easing2(t: number) { return t * t; }

const Newsreel: React.FC<{f: number; cam: {z: number; x: number; y: number; ox: number; oy: number}}> = ({f, cam}) => {
  const card = ip(f, [0, 4, 62, 70], [0, 1, 1, 0]);
  return <AbsoluteFill>
    <Land cam={cam} pal="day" hz={1020} gy={1520} sun={[800, 520]} />
    <Layer cam={cam} p={1}>
      <Svg><rect x={-200} y={1516} width={W + 400} height={8} fill="#7a4a2a" opacity={.4} /></Svg>
      {Array.from({length: 5}).map((_, i) => {
        const ph = f * .32 + i * .5; const x = -60 + i * 200 + f * 3.6; const w = walk(ph);
        const bugler = i === 4;
        return <React.Fragment key={i}>
          <Svg><Shadow x={x} y={1525} rx={70} o={.35} /></Svg>
          <Guy x={x} y={1525 - 516 * .62 - Math.abs(Math.sin(ph)) * 8} s={.62} {...KH} legL={w.legL} legR={w.legR}
            armL={bugler ? [140, 60] : w.armL} armR={bugler ? [-150, -40] : [150, 25]}
            handR={bugler ? undefined : <g transform="rotate(180)"><rect x={-8} y={-10} width={16} height={190} rx={6} fill="#6a4a2a" stroke={INK} strokeWidth={5} /></g>}
            handL={bugler ? <g transform="rotate(-80)"><path d="M0,0 L120,-10 L150,-40 L150,30 L120,10 Z" fill="#e8c860" stroke={INK} strokeWidth={5} /></g> : undefined}
            face={{hat: 'slouch', eyes: bugler ? 'closed' : 'dot', mouth: bugler ? 'puff' : 'flat', brow: -8, blush: bugler}} />
        </React.Fragment>;
      })}
    </Layer>
    {/* title card */}
    <Svg><g opacity={card}>
      <rect x={140} y={250} width={800} height={300} fill="#120e08" stroke="#f3ead2" strokeWidth={6} />
      <rect x={160} y={270} width={760} height={260} fill="none" stroke="#f3ead2" strokeWidth={2} />
      {[0, 1, 2, 3].map((k) => <path key={k} d={`M${k < 2 ? 160 : 920},${k % 2 ? 530 : 270} l${k < 2 ? 50 : -50},0 M${k < 2 ? 160 : 920},${k % 2 ? 530 : 270} l0,${k % 2 ? -50 : 50}`} stroke="#f3ead2" strokeWidth={8} />)}
      <Txt t="★ NEWSREEL ★" x={540} y={350} size={46} font={SERIF} w={700} c="#f3ead2" ls={8} />
      <Txt t="NOVEMBER 1932" x={540} y={450} size={88} font={SERIF} w={900} c="#f3ead2" />
      <Txt t="WESTERN AUSTRALIA" x={540} y={505} size={34} font={SERIF} w={700} c="#f3ead2" ls={10} />
    </g>
      {f >= 96 && <g>
        <Txt t="DECLARED" x={540} y={560} size={70} font={SERIF} c="#f3ead2" stroke={8} s={popK(f, 88)} />
        <Txt t="WAR!" x={540} y={820} size={300} font={SERIF} c="#fff" stroke={16} s={popK(f, 96)} r={-4} />
      </g>}
    </Svg>
  </AbsoluteFill>;
};

// ============ B: PARCHMENT MAP — 20,000 emus swarm the wheatbelt (local 0 = global 164) ============
const WHEAT = Array.from({length: 30}).map((_, i) => ({x: 105 + random('wx' + i) * 120, y: 560 + random('wy' + i) * 110}));
const EMUS = Array.from({length: 64}).map((_, i) => {
  const t = WHEAT[i % WHEAT.length];
  return {sx: 300 + random('ex' + i) * 260, sy: 380 + random('ey' + i) * 300, tx: t.x + (random('jx' + i) - .5) * 30, ty: t.y + (random('jy' + i) - .5) * 20, at: 8 + random('ea' + i) * 26, sp: 22 + random('es' + i) * 14, wi: i % WHEAT.length};
});
export const B: React.FC = () => {
  const f = useCurrentFrame();
  const z = ip(f, [0, 44], [1.0, 2.5], eio); const cx = ip(f, [0, 44], [540, 210], eio), cy = ip(f, [0, 44], [1030, 1180], eio);
  // map space -> screen: map placed at (40,560)
  const T = `translate(540 900) scale(${z}) translate(${-cx} ${-cy}) translate(40 560)`;
  const eaten = (wi: number) => EMUS.some((e) => e.wi === wi && f > e.at + e.sp);
  const count = Math.round(ip(f, [6, 30], [0, 20000], eo) / 10) * 10;
  const arrow = ip(f, [10, 34], [1, 0]);
  return <AbsoluteFill style={{background: '#9fb8bf'}}>
    <Svg>
      <PaperDefs id="papB" />
      <rect width={W} height={H} fill="#e9dcb8" />
      <g transform={T}>
        {/* ocean waves */}
        {Array.from({length: 40}).map((_, i) => <path key={i} d={`M${-300 + (i % 8) * 180},${-200 + Math.floor(i / 8) * 260 + (i % 2) * 90} q20,-14 40,0 q20,14 40,0`} stroke="#8aa0a6" strokeWidth={3} fill="none" opacity={.6} />)}
        <path d={AUS_D} transform="translate(14 16)" fill="#5a4630" opacity={.35} />
        <path d={AUS_D} fill="#ecc98a" stroke={INK} strokeWidth={5} />
        <path d={TAS_D} fill="#ecc98a" stroke={INK} strokeWidth={5} />
        <path d="M330,120 L330,660" stroke="#7a5a3a" strokeWidth={3} strokeDasharray="12 10" />
        <path d="M600,60 L600,700 M330,430 L600,430 M600,330 L960,330 M600,560 L930,560" stroke="#7a5a3a" strokeWidth={2} strokeDasharray="8 10" opacity={.6} />
        <text x={150} y={420} fontFamily={SERIF} fontWeight={900} fontSize={34} fill="#6a4a2a" letterSpacing={6} transform="rotate(-8 150 420)" opacity={ip(f, [0, 20], [1, .3])}>WESTERN</text>
        <text x={140} y={460} fontFamily={SERIF} fontWeight={900} fontSize={34} fill="#6a4a2a" letterSpacing={6} transform="rotate(-8 140 460)" opacity={ip(f, [0, 20], [1, .3])}>AUSTRALIA</text>
        <circle cx={70} cy={620} r={6} fill={INK} /><text x={18} y={652} fontFamily={SERIF} fontWeight={700} fontSize={16} fill={INK}>Perth</text>
        {/* wheatbelt zone */}
        <ellipse cx={165} cy={615} rx={95} ry={80} fill="#e8b84a" opacity={.35} stroke="#a8761e" strokeWidth={3} strokeDasharray="8 6" />
        {WHEAT.map((w, i) => <WheatIcon key={i} x={w.x} y={w.y} s={.9} o={eaten(i) ? ip(f, [0, 1], [0, 0]) : 1} />)}
        {/* migration arrow */}
        <path d="M520,450 Q400,470 260,590" stroke="#c8302a" strokeWidth={8} fill="none" strokeDasharray="600" strokeDashoffset={600 * arrow} strokeLinecap="round" />
        {arrow < .05 && <path d="M260,590 l30,-6 l-14,26 Z" fill="#c8302a" />}
        {EMUS.map((e, i) => { const k = ip(f, [e.at, e.at + e.sp], [0, 1], eo); if (f < e.at) return null;
          const munch = k >= 1; return <EmuIcon key={i} x={e.sx + (e.tx - e.sx) * k} y={e.sy + (e.ty - e.sy) * k + (munch ? Math.abs(Math.sin(f * .6 + i)) * 4 : 0)} s={.62} flip={e.tx < e.sx} ph={f * .8 + i} />; })}
      </g>
      <rect width={W} height={H} filter="url(#papB)" />
      {/* compass */}
      <g transform="translate(900 360)" opacity={.85}><circle r={70} fill="none" stroke="#6a4a2a" strokeWidth={4} /><path d="M0,-90 L16,0 L0,90 L-16,0 Z" fill="#6a4a2a" /><path d="M0,-90 L16,0 L-16,0 Z" fill="#c8302a" /><text y={-100} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={30} fill="#6a4a2a">N</text></g>
      {/* counter */}
      <g transform="translate(70 300)">
        <rect x={0} y={0} width={560} height={200} rx={20} fill="#1b1626" opacity={.9} />
        <text x={36} y={62} fontFamily={MONT} fontWeight={900} fontSize={40} fill="#f3ead2" letterSpacing={6}>EMU COUNT</text>
        <text x={36} y={170} fontFamily={MONT} fontWeight={900} fontSize={110} fill="#ffcf3a">{count.toLocaleString('en-US')}</text>
      </g>
      {f > 46 && <Txt t="WHEATBELT" x={700} y={600} size={64} font={SERIF} c="#6a4a2a" s={popK(f, 46)} r={-6} />}
    </Svg>
    <Vig o={.45} c="60,40,10" />
  </AbsoluteFill>;
};

// ============ C: VIDEO-GAME LOADOUT (local 0 = global 252) ============
const SLOT = [[640, 650], [880, 650], [640, 960], [880, 960]];
export const C: React.FC = () => {
  const f = useCurrentFrame();
  const at = [70, 114, 168, 192];
  const cam = ip(f, [0, 214], [1, 1.07]);
  const ammo = Math.round(ip(f, [114, 138], [0, 10000], eo) / 50) * 50;
  const target = f >= 192 ? 3 : f >= 168 ? 2 : f >= 114 ? 1 : f >= 70 ? 0 : -1;
  const salute = f >= 35 && f < 66;
  const point = target >= 0 && f - at[target] < 26;
  const sk = shake(f, at.some((a) => f >= a && f < a + 5) ? 7 : 0, 'c');
  const tg = target >= 0 ? SLOT[target] : SLOT[0];
  return <AbsoluteFill style={{background: '#1a1a14'}}>
    <AbsoluteFill style={{transform: `translate(${sk.x}px,${sk.y}px) scale(${cam})`, transformOrigin: '540px 900px'}}>
      <Svg>
        <defs><radialGradient id="spot" cx=".5" cy=".3" r=".6"><stop offset="0" stopColor="#6b6a4a" /><stop offset="1" stopColor="#1e1d16" /></radialGradient>
          <pattern id="haz" width="60" height="60" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="30" height="60" fill="#ffcf3a" /><rect x="30" width="30" height="60" fill="#1b1626" /></pattern></defs>
        <rect width={W} height={H} fill="url(#spot)" />
        {/* canvas tent seams */}
        {[180, 420, 660, 900].map((x) => <path key={x} d={`M${x},0 Q${x + 20},700 ${x - 10},1500`} stroke="#000" strokeOpacity={.18} strokeWidth={6} fill="none" />)}
        <rect x={0} y={200} width={W} height={26} fill="url(#haz)" />
        <Txt t="LOADOUT" x={540} y={340} size={112} c="#f3ead2" stroke={10} />
        <Txt t="OPERATION: EMU" x={540} y={410} size={42} c="#ffcf3a" ls={8} />
        {/* floor */}
        <rect x={0} y={1400} width={W} height={H} fill="#2c2a1e" />
        {Array.from({length: 8}).map((_, i) => <line key={i} x1={i * 160 - 100} y1={1400} x2={i * 260 - 500} y2={1920} stroke="#000" strokeOpacity={.25} strokeWidth={4} />)}
        <ellipse cx={280} cy={1405} rx={240} ry={34} fill="#000" opacity={.45} />
        <g transform="translate(860 1560)"><rect x={-150} y={-120} width={300} height={170} fill="#7a5a32" stroke={INK} strokeWidth={6} /><line x1={-150} y1={-60} x2={150} y2={-60} stroke={INK} strokeWidth={4} /><text x={0} y={10} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={34} fill="#2a1a0a">PROPERTY OF</text><text x={0} y={42} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={26} fill="#2a1a0a">7TH HEAVY ARTY</text></g>
        <path d="M60,0 L470,0 L420,1300 L120,1300 Z" fill="#fff6c8" opacity={.05} />
        {/* slots */}
        {SLOT.map(([x, y], i) => { const on = f >= at[i]; const k = on ? popK(f, at[i]) : 1; const lit = on ? ip(f, [at[i], at[i] + 10], [1, 0]) : 0;
          const red = i === 3;
          return <g key={i}>
            <rect x={x - 105} y={y - 120} width={210} height={250} rx={22} fill="#14121c" opacity={.85} stroke={on ? (red ? '#ff5a4a' : '#ffcf3a') : '#55524a'} strokeWidth={on ? 7 : 4} />
            {lit > 0 && <rect x={x - 105} y={y - 120} width={210} height={250} rx={22} fill="#fff" opacity={lit * .7} />}
            {!on && <Txt t="?" x={x} y={y + 30} size={90} c="#55524a" />}
            {on && <g transform={`translate(${x} ${y - 10}) scale(${k}) translate(${-x} ${-(y - 10)})`}>
              {i === 0 && <><LewisGun x={x - 10} y={y - 40} s={.32} tripod={false} r={-8} /><LewisGun x={x + 5} y={y + 20} s={.32} tripod={false} r={-8} /></>}
              {i === 1 && <AmmoCrate x={x} y={y + 20} s={.8} />}
              {i === 2 && <CineCamera x={x - 10} y={y + 10} s={.5} crank={f} tripod={false} />}
              {i === 3 && <g><text x={x} y={y + 30} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={110} fill="#ff5a4a">0</text></g>}
            </g>}
            <text x={x} y={y + 115} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={24} fill={on ? '#f3ead2' : '#55524a'} letterSpacing={2}>{['LEWIS GUN', '.303 ROUNDS', 'NEWSREEL CAM', 'EMU INTEL'][i]}</text>
            {on && <g><rect x={x + 30} y={y - 140} width={92} height={50} rx={25} fill={red ? '#ff5a4a' : '#ffcf3a'} stroke={INK} strokeWidth={5} />
              <text x={x + 76} y={y - 104} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={30} fill={INK}>{['×2', '', '×1', '×0'][i] || ''}</text></g>}
            {i === 1 && on && <text x={x} y={y - 60} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={46} fill="#ffcf3a" stroke={INK} strokeWidth={6} paintOrder="stroke">{ammo.toLocaleString('en-US')}</text>}
          </g>;
        })}
        {/* nameplate */}
        {f >= 35 && <g transform={`translate(${ip(f, [35, 45], [-400, 0], eo)} 0)`}>
          <rect x={40} y={460} width={440} height={110} rx={14} fill="#ffcf3a" stroke={INK} strokeWidth={6} />
          <text x={66} y={508} fontFamily={MONT} fontWeight={900} fontSize={40} fill={INK}>MAJOR MEREDITH</text>
          <text x={66} y={550} fontFamily={MONT} fontWeight={900} fontSize={22} fill={INK} letterSpacing={3}>★ ROYAL AUST. ARTILLERY</text>
        </g>}
      </Svg>
      <Guy x={280} y={770} s={1.22} {...KH} lean={Math.sin(f * .08) * 1.5}
        armR={salute ? ik(58, 128, 60, -30, 88, 84, -1) : point ? ik(58, 128, (tg[0] - 280) / 1.22, (tg[1] - 770) / 1.22, 88, 84, -1) : [10, 10]}
        armL={[-14, -10]} handR={<rect x={-5} y={-3} width={1} height={1} fill="none" />}
        face={{hat: 'slouch', mous: true, eyes: target === 3 && f > 196 ? 'ring' : salute ? 'closed' : 'dot', mouth: target === 3 && f > 196 ? 'o' : point ? 'smirk' : 'flat', brow: target === 3 && f > 196 ? 18 : -6,
          sweat: target === 3 ? ip(f, [196, 210], [0, 1]) : 0, look: point ? [.8, -.2] : [0, 0]}} />
      <Svg><g transform="translate(250 975)"><circle r={18} fill="#e8c860" stroke={INK} strokeWidth={4} /><path d="M-10,-30 L0,-14 L10,-30" stroke="#c8302a" strokeWidth={8} fill="none" /></g></Svg>
    </AbsoluteFill>
    <Vig o={.5} />
  </AbsoluteFill>;
};

// ============ D: DUSK AMBUSH AT THE DAM — rack focus (local 0 = global 458) ============
const HERD = Array.from({length: 30}).map((_, i) => ({x: 380 + random('hx' + i) * 760, d: random('hd' + i), ph: random('hp' + i) * 6}));
export const D: React.FC = () => {
  const f = useCurrentFrame();
  const bgBlur = ip(f, [38, 60], [7, 0], eio), fgBlur = ip(f, [38, 60], [0, 8], eio);
  const cam = {z: ip(f, [0, 122], [1.0, 1.14]), x: ip(f, [0, 122], [0, 40]), y: 0, ox: 760, oy: 1150};
  const seen = f > 66;
  return <AbsoluteFill>
    <AbsoluteFill style={{filter: bgBlur > .3 ? `blur(${bgBlur}px)` : undefined}}>
      <Land cam={cam} pal="dusk" hz={980} gy={1420} sun={[620, 820]} dam />
      <Layer cam={cam} p={.6}><Svg>
        <ellipse cx={760} cy={1150} rx={460} ry={70} fill="#e8a070" opacity={.35} />
        {HERD.sort((a, b) => a.d - b.d).map((e, i) => { const s = .1 + e.d * .2; const adv = f * (.6 + e.d * 1.4);
          return <Emu key={i} x={e.x - adv} y={1080 + e.d * 220 + adv * .25} s={s * (1 + f * .002)} flip ph={f * .35 + e.ph} stride={.6} shadow={false} sil={e.d < .35 ? '#4a2848' : undefined} />; })}
      </Svg>
        <Svg>{Array.from({length: 8}).map((_, i) => <circle key={i} cx={900 + i * 40 - f * 1.2} cy={1100 + (i % 3) * 20} r={50 + i * 6} fill="#e0a878" opacity={.25} />)}</Svg>
      </Layer>
    </AbsoluteFill>
    <Glow x={620} y={820} r={700} c="#ffb062" o={.5} />
    {/* foreground: soldiers behind sandbags */}
    <AbsoluteFill style={{filter: fgBlur > .3 ? `blur(${fgBlur}px)` : undefined}}>
      <Guy x={150} y={1490} s={.82} {...KH} armL={[-30, -40]} armR={ik(58, 128, 380, 120, 88, 84, 1)}
        face={{hat: 'helmet', eyes: seen ? 'wide' : 'half', mouth: seen ? 'teeth' : 'flat', look: [1, -.2], sweat: seen ? ip(f, [66, 80], [0, 1]) : 0, rim: '#ffb062'}} />
      <Guy x={400} y={1470} s={.82} {...KH} armL={[-60, -50]} armR={[40, 40]}
        face={{hat: 'helmet', eyes: seen ? 'ring' : 'dot', mouth: f > 93 ? 'grin' : 'flat', brow: -10, look: [1, -.1], rim: '#ffb062'}} />
      <Svg>
        <LewisGun x={560} y={1555} s={.85} r={-6} tripod={false} />
        <Sandbags x={-60} y={1580} cols={6} rows={3} />
      </Svg>
    </AbsoluteFill>
    {f >= 37 && <Svg><Txt t="1,000 EMUS" x={540} y={430} size={120} c="#ffcf3a" stroke={12} s={popK(f, 37)} r={-4} /></Svg>}
    <Grade c="#ff7a3a" o={.18} />
    <Vig o={.55} c="40,10,30" />
  </AbsoluteFill>;
};

// ============ E: GUN JAM — snap zoom, firing, *click*, freeze frame, then guerrilla scatter (local 0 = global 580) ============
export const E: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= 58) return <Scatter f={f - 58} />;
  const fz = Math.min(f, 47);
  const firing = fz >= 9 && fz < 34; const fl = firing && fz % 3 === 0 ? 1 : 0;
  const z = ip(f, [0, 6], [1.6, 1], eo);
  const sk = shake(f, firing ? 9 : 0, 'e');
  const frozen = f >= 47; const g = ip(f, [47, 50], [0, 1]);
  const magPop = ip(fz, [42, 47], [0, 1], eo);
  return <AbsoluteFill>
    <AbsoluteFill style={{transform: `translate(${sk.x}px,${sk.y}px) scale(${z})`, transformOrigin: '600px 1150px', filter: frozen ? `grayscale(${g}) contrast(${1 + .3 * g})` : undefined}}>
      <AbsoluteFill style={{filter: 'blur(2px)'}}><Land cam={{z: 1.1, x: 60, y: 0}} pal="dusk" hz={1000} gy={1420} sun={[880, 760]} dam /></AbsoluteFill>
      {/* the target: emus at the dam, clearly visible on the right, unharmed - bullets only kick up dirt */}
      <Svg>
        {[[780, 1060, .2], [870, 1075, .22], [960, 1055, .19], [1040, 1080, .23], [920, 1100, .25]].map(([ex, ey, es], i) => {
          const hop = firing ? Math.abs(Math.sin(fz * .9 + i)) * 26 : 0;
          return <Emu key={i} x={ex} y={ey - hop} s={es} flip={i % 2 === 0} ph={i} eye={frozen ? 'wide' : firing ? 'wide' : 'dot'} head={frozen ? [0, -10] : [0, 0]} />; })}
        {firing && Array.from({length: 5}).map((_, i) => { const t = (fz - 9 + i * 3) % 9; const dx = 760 + ((i * 97) % 320);
          return <circle key={i} cx={dx} cy={1110 - t * 5} r={10 + t * 4} fill="#e8c49a" stroke={INK} strokeWidth={3} opacity={1 - t / 9} />; })}
      </Svg>
      {/* gunner: full body, behind the sandbag wall, both hands on the gun */}
      <Guy x={300} y={880} s={1.2} {...KH} lean={firing ? Math.sin(fz * 1.7) * 2 : 0}
        armR={ik(58, 128, 138, 262, 88, 84, 1)} armL={ik(-58, 128, 70, 236, 88, 84, 1)}
        face={{hat: 'helmet', eyes: f >= 44 ? 'ring' : firing ? 'half' : 'dot', mouth: f >= 44 ? 'o' : firing ? 'teeth' : 'flat', brow: f >= 44 ? 18 : -14, look: [1, 0], jolt: firing ? .6 : 0, sweat: f >= 44 ? 1 : 0}} />
      <Svg>
        <ellipse cx={420} cy={1440} rx={420} ry={26} fill="#000" opacity={.25} />
        <Sandbags x={40} y={1240} cols={6} rows={3} />
        <LewisGun x={560} y={1180} s={1.6} r={-4} tripod={false} flash={fl} mag={[0, -magPop * 60, magPop * 25]} />
        {/* bipod resting on the bags */}
        <g stroke={INK} strokeWidth={10} strokeLinecap="round"><line x1={740} y1={1170} x2={715} y2={1245} /><line x1={740} y1={1170} x2={770} y2={1245} /></g>
        {firing && Array.from({length: 4}).map((_, i) => { const t = (fz - 9 + i * 2) % 8; return <rect key={i} x={520 + t * 10} y={1120 - t * 26 + t * t * 4} width={12} height={26} rx={4} fill="#d8a845" stroke={INK} strokeWidth={3} transform={`rotate(${t * 50} ${526 + t * 10} ${1133 - t * 26 + t * t * 4})`} />; })}
        {fl > 0 && <circle cx={900} cy={1150} r={90} fill="#ffe27a" opacity={.4} />}
      </Svg>
    </AbsoluteFill>
    {firing && <Svg><Txt t="RAT-TAT-TAT" x={600} y={560} size={100} c="#ffcf3a" stroke={10} s={popK(fz, 9)} r={-6} /></Svg>}
    {frozen && <>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, transparent 40%, rgba(160,20,20,.55) 100%)', opacity: g}} />
      <Svg><Txt t="*click*" x={600} y={620} size={130} font={MONO} w={700} c="#fff" stroke={10} s={popK(f, 47)} />
        <Stamp t="JAMMED" x={560} y={420} at={50} size={120} w={600} /></Svg>
    </>}
  </AbsoluteFill>;
};
const Scatter: React.FC<{f: number}> = ({f}) => {
  const dirs = [-160, -120, -60, -20, 20, 60, 120, 160, 90, -90];
  return <AbsoluteFill>
    <Land cam={{z: 1, x: 0, y: 0}} pal="dusk" hz={980} gy={1300} sun={[540, 820]} />
    <Svg>{dirs.map((a, i) => { const r = 110 + f * 38; const rad = a * Math.PI / 180; const x = 540 + Math.sin(rad) * r * 1.3, y = 1560 + Math.cos(rad) * r * .35 - (Math.abs(a) > 90 ? 120 : 0);
      return <g key={i}><Dust x={x} y={y} at={0} n={3} seed={'sc' + i} dir={Math.sin(rad) > 0 ? -1 : 1} dur={30} size={.5} />
        <Emu x={x} y={y} s={.5 - (Math.abs(a) > 90 ? .14 : 0)} flip={Math.sin(rad) < 0} ph={f * 1.1 + i} stride={1.1} eye="wide" /></g>; })}</Svg>
    <SpeedLines o={.5} />
    <Svg><Txt t="SCATTER!" x={540} y={520} size={120} c="#fff" stroke={12} s={popK(f, 2)} r={5} /></Svg>
    <Grade c="#ff7a3a" o={.15} /><Vig o={.5} c="40,10,30" />
  </AbsoluteFill>;
};

// ============ F: TRUCK CHASE with racing HUD (local 0 = global 654) ============
export const F: React.FC = () => {
  const f = useCurrentFrame();
  const scroll = f * 46;
  const ex = ip(f, [0, 92, 122], [60, 900, 1250], eio);
  const swap = ip(f, [88, 96], [0, 1], eio);
  const bounce = Math.sin(f * 1.7) * 14 + (random('bn' + Math.floor(f / 4)) - .5) * 18;
  const sk = shake(f, 6, 'f');
  return <AbsoluteFill>
    <AbsoluteFill style={{transform: `translate(${sk.x}px,${sk.y}px) scale(1.04)`}}>
      <Land cam={{z: 1, x: 0, y: 0}} pal="day" hz={980} gy={1380} sun={[860, 460]} scroll={scroll} />
      <Svg>
        {/* fence posts whipping by */}
        {Array.from({length: 6}).map((_, i) => { const x = ((i * 240 - scroll * .9) % 1440 + 1440) % 1440 - 180; return <g key={i}><rect x={x} y={1290} width={18} height={110} fill="#7a5a3a" stroke={INK} strokeWidth={4} /></g>; })}
        <line x1={-20} y1={1310} x2={W + 20} y2={1305} stroke="#5a4a3a" strokeWidth={4} /><line x1={-20} y1={1345} x2={W + 20} y2={1340} stroke="#5a4a3a" strokeWidth={4} />
        <Truck x={440} y={1490} s={.9} roll={-scroll * .9} bounce={bounce} tilt={Math.sin(f * 1.1) * 4}
          cab={<Toon x={116} y={-262} s={.33} noBody hat="helmet" eyes="ring" mouth="teeth" sweat={1} />}>
          <g transform={`rotate(${Math.sin(f * .9) * 22} -150 -270)`}><LewisGun x={-150} y={-270} s={.7} r={-6} tripod={false} /></g>
          <Guy x={-250} y={-528 + Math.abs(Math.sin(f * .85)) * -14} s={.75} {...KH} armL={[-120 + Math.sin(f) * 40, -30]} armR={[100 + Math.sin(f * 1.3) * 40, 30]}
            legL={[-30 + Math.sin(f) * 30, 20]} legR={[30 - Math.sin(f) * 30, -20]} lean={Math.sin(f * .7) * 10}
            face={{hat: f < 60 ? 'helmet' : 'none', eyes: 'ring', mouth: 'scream', sweat: 1, jolt: 1, brow: 16}} />
        </Truck>
        {f >= 60 && <Helmet x={210 - (f - 60) * 18} y={930 - (f - 60) * 14 + (f - 60) * (f - 60) * .9} r={-(f - 60) * 24} s={.6} />}
        <Dust x={180} y={1480} at={f - (f % 6)} n={4} seed={'td' + Math.floor(f / 6)} dir={-1} dur={14} size={.7} />
        <Emu x={ex} y={1790} s={.8} ph={f * .95} stride={1.15} eye={f > 70 ? 'half' : 'angry'} look={f > 70 ? [-1, 0] : [1, 0]} open={f > 96 ? .4 : 0} />
        <Dust x={ex - 100} y={1780} at={f - (f % 5)} n={3} seed={'ed' + Math.floor(f / 5)} dir={-1} dur={12} size={.5} />
      </Svg>
      <SpeedLines o={.55} />
    </AbsoluteFill>
    {/* HUD */}
    <Svg>
      <Gauge x={170} y={420} v={.9 + Math.sin(f * 1.3) * .06} label="TRUCK" r={105} />
      <g transform="translate(600 300)">
        <rect width={420} height={230} rx={18} fill="#14121c" opacity={.85} stroke="#fff" strokeWidth={4} />
        <text x={24} y={52} fontFamily={MONT} fontWeight={900} fontSize={34} fill="#ffcf3a" letterSpacing={4}>POSITION</text>
        <g transform={`translate(0 ${110 + swap * 80})`}><text x={24} y={0} fontFamily={MONT} fontWeight={900} fontSize={50} fill="#fff">{swap > .5 ? '2' : '1'}  TRUCK</text></g>
        <g transform={`translate(0 ${190 - swap * 80})`}><text x={24} y={0} fontFamily={MONT} fontWeight={900} fontSize={50} fill={swap > .5 ? '#ffcf3a' : '#fff'}>{swap > .5 ? '1' : '2'}  EMU</text></g>
      </g>
      {f >= 92 && <Txt t="OVERTAKEN!" x={540} y={700} size={110} c="#ff5a4a" stroke={12} s={popK(f, 92)} r={-5} />}
    </Svg>
    <Vig o={.35} c="40,20,0" />
  </AbsoluteFill>;
};
