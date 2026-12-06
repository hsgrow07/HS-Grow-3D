import React from 'react';
import {AbsoluteFill, useCurrentFrame, random} from 'remotion';
import {W, H, INK, ip, eio, eo, Layer, Svg, Glow, Vig, Sparks, Guy, Toon, ik, Motes} from '../sunwire/toon';
import {Land, Wheat, Emu, Helmet, LewisGun, Truck, Pop, Dust, SpeedLines, Sandbags, Shadow} from './world';

const KH = {shirt: '#cdb37c', vest: '#8c7444', pants: '#8a7448', shoes: '#4a3322'};
const SOL = {hat: 'helmet' as const};

// ================= E1: HOOK — salute, emu pecks the helmet off =================
export const E1: React.FC = () => {
  const f = useCurrentFrame(); const peck = 13; const hit = f >= peck + 1;
  const cam = {z: ip(f, [0, 30, 74], [1.5, 1.45, 1.0], eio), x: ip(f, [0, 30, 74], [-30, -30, 0], eio), y: 0, ox: 540, oy: 1000};
  const ex = ip(f, [0, 9], [1300, 900], eo);
  const head: [number, number] = f < peck - 4 ? [0, 0] : f < peck ? [ip(f, [peck - 4, peck], [0, -30]), ip(f, [peck - 4, peck], [0, -24])] : f < peck + 5 ? [92, 32] : [ip(f, [peck + 5, peck + 12], [92, 0], eo), ip(f, [peck + 5, peck + 12], [32, 0], eo)];
  const k = ip(f, [peck + 1, peck + 30], [0, 1]);
  const rise = ip(f, [82, 96], [1, 0], eo);
  return <AbsoluteFill>
    <Land cam={cam} pal="day" hz={960} gy={1640} sun={[820, 520]} />
    <Layer cam={cam} p={.55} blur={1}><Svg>
      {[120, 330, 560, 760, 960].map((x, i) => <Emu key={i} x={x} y={1210 + rise * 260 + (i % 2) * 20} s={.42} flip={i % 2 === 0} eye={f > 96 ? 'half' : 'dot'} head={[0, Math.sin(f * .3 + i) * 10]} shadow={false} />)}
      <Wheat y={1110} h={150} n={60} pal="day" seed="e1w" s={.8} />
    </Svg></Layer>
    <Layer cam={cam} p={1}>
      <Svg><Shadow x={400} y={1702} rx={120} /></Svg>
      <Guy x={400 + (hit ? ip(f, [peck + 1, peck + 6], [0, -24]) : 0)} y={1065} s={1.25} lean={hit ? ip(f, [peck + 1, peck + 5, peck + 18], [0, -9, -3]) : 0} {...KH}
        armR={hit ? [ip(f, [peck + 1, peck + 8], [150, 40]), 30] : ik(58, 128, 70, -22, 88, 84, -1)} armL={hit ? [-40, -40] : [-8, -4]}
        face={{...SOL, hat: hit ? 'none' : 'helmet', eyes: hit ? 'ring' : 'dot', mouth: hit ? 'o' : 'flat', brow: hit ? 18 : -6, sweat: hit ? ip(f, [peck + 4, peck + 22], [0, 1]) : 0, look: hit ? [.6, -.7] : [0, 0], jolt: hit && f < peck + 10 ? 1 : 0}} />
      <Svg>
        <Emu x={ex} y={1700} s={1.3} flip ph={f * .55} stride={ip(f, [0, 8, 10], [1, 1, 0])} head={head} eye={f < peck + 6 ? 'angry' : 'half'} hr={f >= peck && f < peck + 5 ? 14 : 0} />
        {hit && <Helmet x={400 - 520 * k} y={925 - 1150 * k + 640 * k * k} r={-900 * k} s={1.25} />}
      </Svg>
      <Sparks x={440} y={925} at={peck} n={22} seed="clang" spread={1.1} dur={12} />
    </Layer>
    <Pop t="CLANG!" x={560} y={640} at={peck + 1} until={peck + 22} size={140} />
    <Pop t="WESTERN AUSTRALIA, 1932" x={540} y={330} at={36} size={58} r={0} c="#fff" />
    <Vig o={.35} c="40,20,0" />
  </AbsoluteFill>;
};

// ================= E2: 20,000 emus raid the wheat; farmer fumes =================
export const E2: React.FC = () => {
  const f = useCurrentFrame();
  const cam = {z: ip(f, [0, 70], [1.0, 1.08]), x: 0, y: 0, ox: 540, oy: 1100};
  const herd = Array.from({length: 11}).map((_, i) => ({x: 60 + i * 95 + random('hx' + i) * 40, y: 1250 + (i % 3) * 45, s: .36 + (i % 3) * .05, flip: random('hf' + i) > .5}));
  return <AbsoluteFill>
    <Land cam={cam} pal="day" hz={900} gy={1500} sun={[860, 470]} />
    <Layer cam={cam} p={.75}><Svg>
      {herd.map((e, i) => { const pk = Math.max(0, Math.sin(f * .28 + i * 1.3)); return <Emu key={i} x={e.x + Math.sin(f * .05 + i) * 20} y={e.y} s={e.s} flip={e.flip} ph={f * .3 + i} stride={.25} head={[30 * pk, 150 * pk]} hr={pk * 40} eye={pk > .5 ? 'half' : 'dot'} shadow={false} />; })}
      <Wheat y={1230} h={220} n={64} pal="day" seed="e2w" s={1} gone={(i) => ip(f, [8 + (i * 7) % 50, 12 + (i * 7) % 50], [0, random('g' + i) > .55 ? 1 : 0])} />
    </Svg>
      {[0, 1, 2, 3].map((j) => <Svg key={j}><Dust x={200 + j * 230} y={1300} at={10 + j * 12} n={5} seed={'ch' + j} dir={1} c="#f3d27a" dur={14} size={.6} /></Svg>)}
    </Layer>
    <Layer cam={cam} p={1}>
      <Svg><Shadow x={230} y={1892} rx={130} /></Svg>
      <Guy x={230} y={1188} s={1.38} shirt="#efe6d2" vest="#3d5f8a" pants="#3d5f8a" shoes="#4a3322"
        armR={[150 + Math.sin(f * .9) * 20, 25]} armL={[-25, -20]} lean={Math.sin(f * .9) * 2}
        face={{hat: 'straw', eyes: 'ring', mouth: 'scream', brow: -16, look: [1, -.2], sweat: .5}} />
    </Layer>
    <Pop t="20,000 EMUS" x={540} y={340} at={3} size={110} />
    <Vig o={.35} c="40,20,0" />
  </AbsoluteFill>;
};

// ================= E3: the army arrives with machine guns =================
export const E3: React.FC = () => {
  const f = useCurrentFrame(); const stop = 18;
  const tx = ip(f, [0, stop], [-640, 470], eo);
  const st = f - stop; const settle = st > 0 ? Math.exp(-st / 6) : 0;
  const cam = {z: ip(f, [28, 60], [1.0, 1.22], eio), x: ip(f, [28, 60], [0, -60], eio), y: 0, ox: 420, oy: 1250};
  return <AbsoluteFill>
    <Land cam={cam} pal="day" hz={980} gy={1500} sun={[300, 520]} />
    <Layer cam={cam} p={1}>
      <Svg>
        <Truck x={tx} y={1600} s={.95} roll={tx / 62 * 57} bounce={st > 0 ? Math.sin(st * 1.3) * 12 * settle : Math.sin(f * 1.6) * 4} tilt={st > 0 ? -Math.sin(st * .9) * 3 * settle : 0}
          cab={<Toon x={116} y={-262} s={.33} noBody hat="helmet" eyes="dot" mouth="flat" />}>
          <LewisGun x={-150} y={-266} s={.7} r={-6} flash={0} />
          <Guy x={-300} y={-405} s={.75} {...KH} legL={[-90, 90]} legR={[-78, 80]} armL={[-40, -30]} armR={[20, 30]} face={{...SOL, eyes: 'happy', mouth: 'grin'}} />
          <Guy x={-20} y={-561} s={.75} {...KH} armL={[-50, -60]} armR={[30, 20]} face={{...SOL, eyes: 'dot', mouth: 'smirk', look: [-.8, 0]}} />
        </Truck>
        <Dust x={tx - 230} y={1590} at={stop - 2} n={9} seed="brk" dir={-1} dur={24} />
      </Svg>
      <Svg><Shadow x={900} y={1790} rx={115} /></Svg>
      <Guy x={900} y={1150} s={1.25} shirt="#bfa268" vest="#6e5530" pants="#7a6440" shoes="#3a2416"
        armR={ik(58, 128, 36 + Math.sin(f * .7) * 10, 36, 88, 84, -1)} armL={[-30, 70]}
        face={{hat: 'slouch', mous: true, eyes: 'half', mouth: 'smirk', brow: -8, look: [-.7, 0]}} />
    </Layer>
    <Pop t="SCREECH!" x={360} y={420} at={stop - 3} until={stop + 14} size={96} c="#fff" r={-8} />
    <Pop t="2 MACHINE GUNS" x={540} y={330} at={34} size={92} />
    <Vig o={.35} c="40,20,0" />
  </AbsoluteFill>;
};

// ================= E4 + E5: the dam ambush, then the jam =================
const Dam: React.FC<{f: number; jam: boolean}> = ({f, jam}) => {
  const g = jam ? f + 90 : f; // continuous march clock
  const scat = jam ? f - 26 : -1;
  const cam = jam ? {z: 1.5, x: Math.sin(f * 2.5) * (f > 20 && f < 28 ? 8 : 0), y: 0, ox: 660, oy: 1290} : {z: ip(f, [0, 90], [1.0, 1.12], eio), x: 0, y: 0, ox: 400, oy: 1250};
  const rows = [{y: 1270, s: .38, n: 16, sp: 105, off: 0}, {y: 1330, s: .47, n: 13, sp: 130, off: 50}];
  const shoot = jam && f < 19;
  const bang = jam ? ip(f, [17, 20, 22], [0, 1, 0]) : 0;
  const mag: [number, number, number] = jam ? [ip(f, [21, 38], [0, -180]), ip(f, [21, 28, 38], [0, -150, 60]), ip(f, [21, 38], [0, -260])] : [0, 0, 0];
  const gunner = {x: 720, y: 1130};
  const grip: [number, number] = [641, 1431], stock: [number, number] = [744, 1398];
  return <AbsoluteFill>
    <Land cam={cam} pal="dusk" hz={980} gy={1360} sun={[300, 800]} dam wheat={false} />
    <Layer cam={cam} p={.7}><Svg>
      {rows.map((r, ri) => Array.from({length: r.n}).map((_, i) => {
        const bx = 230 + r.off - i * r.sp + g * 4.5;
        if (scat < 0) return <Emu key={`${ri}-${i}`} x={bx} y={r.y} s={r.s * (1 + g / 400)} ph={g * .35 + (i % 2) * .4} stride={.6} eye="dot" shadow />;
        const dir = random('sd' + ri + i) > .45 ? -1 : 1; const v = 18 + random('sv' + ri + i) * 16;
        return <Emu key={`${ri}-${i}`} x={bx + dir * v * scat} y={r.y + (random('sy' + ri + i) - .5) * 60 * Math.min(1, scat / 6)} s={r.s * (1 + g / 400)} flip={dir < 0} ph={g * 1.3 + i} stride={1.1} eye="wide" head={[30, 20]} />;
      }))}
      {scat >= 0 && [0, 1, 2, 3, 4].map((j) => <Dust key={j} x={-100 + j * 220} y={1330} at={26 + j} n={6} seed={'sc' + j} dir={j % 2 ? 1 : -1} dur={20} c="#d89a6a" />)}
    </Svg></Layer>
    <Layer cam={cam} p={1}>
      <Guy x={940} y={1150} s={.95} {...KH} hideLegs armL={jam ? [-20, -10] : [-120 + Math.sin(f * .3) * 6, -20]} armR={[20, 10]}
        face={{...SOL, eyes: jam && f > 22 ? 'ring' : 'dot', mouth: jam ? (f > 22 ? 'scream' : 'flat') : f > 40 ? 'o' : 'flat', look: [-1, .1], brow: jam ? 16 : 0}} />
      <Guy x={gunner.x} y={gunner.y} s={1.0} {...KH} hideLegs
        armL={ik(-58, 128, grip[0] - gunner.x, grip[1] - gunner.y, 88, 84, 1)}
        armR={jam && f >= 15 && f < 24 ? ik(58, 128, -10, ip(f, [15, 19, 21], [60, -40, 250]), 88, 84, -1) : ik(58, 128, stock[0] - gunner.x, stock[1] - gunner.y, 88, 84, -1)}
        face={{...SOL, eyes: jam ? (f > 20 ? 'ring' : 'half') : f > 58 ? 'happy' : 'half', mouth: jam ? (f > 20 ? 'o' : 'frown') : f > 58 ? 'teeth' : 'smirk', look: [-1, .2], sweat: jam ? ip(f, [4, 20], [.2, 1]) : 0, brow: jam ? 14 : -10}} />
      <Svg>
        <LewisGun x={600} y={1398 + bang * 10} s={.9} flip tripod={false} r={shoot ? Math.sin(f * 3) * .8 : bang * -6} mag={mag} />
        {jam && f >= 21 && <path d={`M630,1360 l10,-${ip(f, [21, 25], [0, 30])} l-20,-${ip(f, [21, 25], [0, 30])} l20,-${ip(f, [21, 25], [0, 30])} l-20,-${ip(f, [21, 25], [0, 30])}`} stroke="#c8c8d0" strokeWidth={6} fill="none" />}
        <Sandbags x={520} y={1418} cols={5} rows={4} />
      </Svg>
    </Layer>
    {jam && <><Pop t="click." x={330} y={760} at={2} until={9} size={80} c="#fff" r={-4} /><Pop t="click..." x={420} y={680} at={10} until={18} size={80} c="#fff" r={5} />
      <Pop t="BOING!" x={560} y={520} at={21} until={40} size={120} /></>}
    {!jam && <Pop t="1,000 EMUS" x={540} y={330} at={6} size={96} c="#ffe26a" />}
    <Vig o={.5} c="40,10,20" />
  </AbsoluteFill>;
};
export const E4: React.FC = () => { const f = useCurrentFrame(); return <Dam f={f} jam={false} />; };
export const E5: React.FC = () => { const f = useCurrentFrame(); return <Dam f={f} jam />; };

// ================= E6: gun on a truck; the emu runs alongside, then overtakes =================
export const E6: React.FC = () => {
  const f = useCurrentFrame(); const scroll = f * 30; const go = 72;
  const cam = {z: 1.0, x: 0, y: Math.sin(f * .9) * 4};
  const b = -Math.abs(Math.sin(f * .8)) * 26 + (random('tb' + f) - .5) * 6;
  const sb = -Math.max(0, Math.sin(f * .8 + 1.2)) * 60;
  const exr = f < 22 ? ip(f, [0, 22], [-260, 870], eo) : f < go ? 870 + Math.sin(f * .12) * 24 : ip(f, [go, 112], [870, 1900], (t) => t * t);
  const looking = f >= 26 && f < go;
  return <AbsoluteFill>
    <Land cam={cam} pal="day" hz={1000} gy={1480} sun={[850, 480]} scroll={scroll} />
    <Layer cam={cam} p={.8}><Svg>
      {Array.from({length: 8}).map((_, i) => { const span = W + 300; const x = ((i * 180 - scroll * .8) % span + span) % span - 150;
        return <g key={i}><rect x={x} y={1330} width={16} height={130} fill="#7a5a3a" stroke={INK} strokeWidth={4} /></g>; })}
      <line x1={-100} y1={1360} x2={W + 100} y2={1360} stroke="#5a4030" strokeWidth={4} /><line x1={-100} y1={1400} x2={W + 100} y2={1400} stroke="#5a4030" strokeWidth={4} />
    </Svg></Layer>
    <Layer cam={cam} p={1}><Svg>
      <Truck x={400} y={1560} s={.9} roll={f * 30} bounce={b} tilt={Math.sin(f * .55) * 3}
        cab={<Toon x={116} y={-262} s={.33} noBody hat="helmet" eyes="wide" mouth="teeth" />}>
        <LewisGun x={-170} y={-262} s={.7} flip r={Math.sin(f * 1.1) * 8} />
        <Guy x={-40} y={-405 + sb} s={.75} {...KH} legL={[-70, 60]} legR={[70, -60]}
          armL={[-150 + Math.sin(f * .9) * 30, -30]} armR={[150 + Math.sin(f * .9 + 1) * 30, 30]}
          face={{...SOL, eyes: looking && f > 40 ? 'wide' : 'ring', mouth: 'scream', sweat: 1, look: [.6, .2]}} />
      </Truck>
      {[0, 6, 12, 18, 24, 30, 36, 42, 48, 54, 60, 66, 72, 78, 84, 90, 96, 102].map((a) => <Dust key={a} x={400 - 300} y={1560} at={a} n={3} seed={'td' + a} dir={-1} dur={14} size={.7} />)}
      {[0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100].map((a) => <Dust key={'e' + a} x={exr - 110} y={1720} at={a} n={2} seed={'ed' + a} dir={-1} dur={12} size={.6} />)}
      <Emu x={exr} y={1720} s={.85} ph={f * (f < go ? .9 : 1.5)} stride={f < go ? 1.0 : 1.3} head={f < go ? (looking ? [-40, -20] : [30, 20]) : [60, 50]} hr={looking ? -14 : 10}
        eye={looking ? 'half' : f >= go ? 'angry' : 'dot'} look={looking ? [-1, -.4] : [1, 0]} />
    </Svg></Layer>
    <SpeedLines o={.35} />
    <Pop t="TOO BUMPY!" x={540} y={340} at={8} until={60} size={96} c="#fff" r={-4} />
    <Pop t="ZOOM!" x={760} y={430} at={go + 2} size={130} r={-10} />
    <Vig o={.35} c="40,20,0" />
  </AbsoluteFill>;
};

// ================= E7: the six-foot lookout =================
export const E7: React.FC = () => {
  const f = useCurrentFrame(); const sq = 61;
  const cam = {z: 1.0, x: 0, y: ip(f, [0, 30], [320, 0], eio), ox: 540, oy: 1000};
  const duck = ip(f, [sq + 2, sq + 9], [0, 1], eo);
  const open = ip(f, [sq - 1, sq + 2, sq + 18, sq + 22], [0, 1, 1, 0]);
  const flip = f < 20 ? false : f < 42 ? true : false;
  const ruler = ip(f, [26, 36], [0, 1], eo);
  return <AbsoluteFill>
    <Land cam={cam} pal="day" hz={1040} gy={1720} sun={[300, 460]} />
    <Layer cam={cam} p={.8}><Svg>
      {Array.from({length: 9}).map((_, i) => { const pk = Math.max(0, Math.sin(f * .3 + i * 1.1));
        return <Emu key={i} x={40 + i * 92} y={1500 + (i % 2) * 30} s={.4} flip={i % 2 === 1} head={[20 * pk, 120 * pk + duck * 220]} hr={pk * 30} crouch={duck} eye={duck > .5 ? 'wide' : 'dot'} shadow={false} />; })}
      <Wheat y={1420} h={210} n={60} pal="day" seed="e7w" />
    </Svg></Layer>
    <Layer cam={cam} p={1}><Svg>
      <path d="M330,1720 Q310,1300 410,1150 Q510,1060 670,1070 Q830,1080 890,1200 L910,1720 Z" fill="#9a7a66" stroke={INK} strokeWidth={8} />
      <path d="M410,1170 Q510,1090 670,1092 Q770,1096 830,1150" stroke="#c4a48c" strokeWidth={14} fill="none" strokeLinecap="round" />
      <Shadow x={600} y={1092} rx={150} o={.35} />
      <Emu x={600} y={1090} s={1.05} c="#262026" flip={flip} shadow={false} open={open} head={f >= sq - 1 && f < sq + 22 ? [30, -50] : [0, 0]} hr={f >= sq - 1 && f < sq + 22 ? -24 : 0} eye={f >= sq - 1 && f < sq + 22 ? 'wide' : 'dot'} />
      <g transform={`translate(300,1090) scale(1,${ruler})`}>
        <rect x={-18} y={-660} width={36} height={660} fill="#f2d25a" stroke={INK} strokeWidth={5} />
        {Array.from({length: 13}).map((_, i) => <line key={i} x1={-18} y1={-i * 55} x2={i % 2 ? -4 : 6} y2={-i * 55} stroke={INK} strokeWidth={4} />)}
      </g>
    </Svg></Layer>
    <Pop t="6 FT" x={300} y={400} at={32} until={59} size={92} r={0} />
    <Pop t="SQUAWK!" x={700} y={330} at={sq} until={sq + 26} size={120} r={-8} />
    <Vig o={.35} c="40,20,0" />
  </AbsoluteFill>;
};

// ================= E8: the major writes his report; thought bubble = emu tank =================
export const E8: React.FC = () => {
  const f = useCurrentFrame(); const bub = ip(f, [30, 38], [0, 1], eo); const tank = 52;
  const cam = {z: ip(f, [0, 80], [1.04, 1.14]), x: 0, y: 0, ox: 540, oy: 1250};
  const hx = 612 + Math.sin(f * 1.3) * 16;
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#8a6a3e 0%,#d8bd86 35%,#c8a46a 100%)'}}>
    <Layer cam={cam} p={.6} blur={3}><Svg>
      <path d="M0,200 L540,40 L1080,200" stroke="#7a5a32" strokeWidth={20} fill="none" />
      {[-300, -100, 100, 300].map((d) => <line key={d} x1={540} y1={40} x2={540 + d * 2.4} y2={1600} stroke="#b8945a" strokeWidth={6} />)}
      <rect x={530} y={40} width={22} height={1560} fill="#6a4a28" />
    </Svg></Layer>
    <Layer cam={cam} p={1}>
      <Svg>
        <rect x={-100} y={1600} width={W + 200} height={400} fill="#7a5634" />
        {Array.from({length: 9}).map((_, i) => <line key={i} x1={-100} y1={1620 + i * 40} x2={W + 100} y2={1620 + i * 40} stroke="#68472a" strokeWidth={4} />)}
        <Shadow x={420} y={1604} rx={120} o={.35} /><Shadow x={780} y={1604} rx={240} o={.3} />
        {/* stool */}
        <rect x={350} y={1490} width={150} height={22} rx={6} fill="#6a4026" stroke={INK} strokeWidth={5} />
        <line x1={366} y1={1512} x2={350} y2={1600} stroke={INK} strokeWidth={12} /><line x1={484} y1={1512} x2={500} y2={1600} stroke={INK} strokeWidth={12} />
        {/* desk */}
        <rect x={560} y={1330} width={440} height={28} fill="#7a4a2a" stroke={INK} strokeWidth={6} />
        <rect x={580} y={1358} width={22} height={242} fill="#5e3820" stroke={INK} strokeWidth={4} /><rect x={958} y={1358} width={22} height={242} fill="#5e3820" stroke={INK} strokeWidth={4} />
        <rect x={600} y={1300} width={150} height={32} fill="#fffaf0" stroke={INK} strokeWidth={4} transform="rotate(-4 675 1316)" />
        {[0, 1, 2].map((i) => <line key={i} x1={612} y1={1310 + i * 8} x2={612 + Math.min(120, Math.max(0, (f - i * 25) * 4))} y2={1310 + i * 8} stroke="#334" strokeWidth={2.5} />)}
        <rect x={790} y={1290} width={36} height={40} rx={6} fill="#22202e" stroke={INK} strokeWidth={4} />
        <path d="M920,1330 L940,1230 L980,1230 L1000,1330 Z" fill="#8a6a2a" stroke={INK} strokeWidth={5} /><ellipse cx={960} cy={1220} rx={34} ry={40} fill="#ffe7a0" stroke={INK} strokeWidth={5} />
      </Svg>
      <Glow x={960} y={1230} r={380} c="#ffd27a" o={.55} />
      <Guy x={420} y={1190} s={1.0} shirt="#bfa268" vest="#6e5530" pants="#7a6440" shoes="#3a2416" legL={[90, -90]} legR={[80, -80]}
        armR={ik(58, 128, hx - 420, 1312 - 1190, 88, 84, 1)} armL={[60, 30]}
        handR={<line x1={0} y1={0} x2={10} y2={-40} stroke="#2a2a36" strokeWidth={6} />}
        face={{hat: 'slouch', mous: true, eyes: f > tank ? 'ring' : 'dot', mouth: f > tank ? 'o' : 'flat', brow: 12, sweat: ip(f, [0, 40], [.3, 1]), look: f > 34 ? [.5, -.8] : [.8, .6]}} />
    </Layer>
    {bub > 0 && <AbsoluteFill style={{transform: `scale(${bub})`, transformOrigin: '520px 1000px'}}><Svg>
      <circle cx={540} cy={1010} r={18} fill="#fff" stroke={INK} strokeWidth={5} /><circle cx={600} cy={940} r={30} fill="#fff" stroke={INK} strokeWidth={5} />
      {[[560, 620, 150], [740, 560, 170], [880, 680, 140], [700, 760, 170], [500, 740, 130]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fff" stroke={INK} strokeWidth={7} />)}
      {[[560, 620, 143], [740, 560, 163], [880, 680, 133], [700, 760, 163], [500, 740, 123]].map(([x, y, r], i) => <circle key={'i' + i} cx={x} cy={y} r={r} fill="#fff" />)}
      <Emu x={650} y={880} s={.62} ph={f * .5} stride={.4} turret={ip(f, [tank, tank + 5], [0, 1], eo)} eye={f > 40 ? 'half' : 'dot'} shadow={false} />
      {[0, 1, 2].map((i) => { const t = f - (38 + i * 5); if (t < 0 || t > 10) return null; const y = 640 + i * 40;
        return <g key={i}><line x1={430 + t * 22} y1={y} x2={470 + t * 22} y2={y} stroke="#ffcf3a" strokeWidth={8} strokeLinecap="round" opacity={t < 6 ? 1 : 0} />
          {t >= 6 && <line x1={560} y1={y} x2={560 - (t - 6) * 20} y2={y - (t - 6) * 26} stroke="#ffcf3a" strokeWidth={8} strokeLinecap="round" />}</g>; })}
    </Svg></AbsoluteFill>}
    <Pop t="PING! PING!" x={540} y={340} at={42} size={84} r={-4} c="#fff" />
    <Pop t="TANK?!" x={860} y={460} at={tank + 2} size={92} r={8} />
    <Vig o={.45} c="40,20,0" />
  </AbsoluteFill>;
};

// ================= E9: a month later, the army drives home at sunset =================
export const E9: React.FC = () => {
  const f = useCurrentFrame(); const tx = ip(f, [0, 72], [420, 960]);
  const cam = {z: ip(f, [0, 72], [1.0, 1.06]), x: 0, y: 0, ox: 540, oy: 1200};
  return <AbsoluteFill>
    <Land cam={cam} pal="sunset" hz={1080} gy={1250} sun={[560, 1000]} wheat={false} />
    <Layer cam={cam} p={.85}><Svg>
      <path d="M-100,1380 Q540,1290 1180,1250 L1180,1300 Q540,1340 -100,1440 Z" fill="#c07a5a" />
      <Truck x={tx} y={1330 - (tx - 420) * .08} s={.5} roll={f * 22} bounce={Math.sin(f * .7) * 3}
        cab={<Toon x={116} y={-262} s={.33} noBody hat="slouch" mous eyes="half" mouth="frown" />}>
        <Guy x={-280} y={-405} s={.75} {...KH} legL={[-90, 90]} legR={[-80, 80]} armL={[-10, 0]} armR={[10, 0]} lean={-6} face={{...SOL, eyes: 'half', mouth: 'frown', tilt: -12}} />
        <Guy x={-130} y={-405} s={.75} {...KH} legL={[-90, 90]} legR={[-80, 80]} armL={[-10, 0]} armR={[10, 0]} lean={5} face={{hat: 'none', eyes: 'closed', mouth: 'frown', tilt: 10}} />
      </Truck>
      {[0, 8, 16, 24, 32, 40, 48, 56, 64].map((a) => <Dust key={a} x={tx - 150} y={1325 - (tx - 420) * .08} at={a} n={2} seed={'sd' + a} dir={-1} dur={18} size={.5} c="#e0a07a" />)}
    </Svg></Layer>
    <Layer cam={cam} p={1.25}><Svg>
      <path d="M-100,1700 Q300,1640 700,1680 Q950,1700 1180,1660 L1180,1920 L-100,1920 Z" fill="#2a1630" />
      <Emu x={110} y={1690} s={.5} sil="#2a1630" shadow={false} />
      <Emu x={260} y={1684} s={.56} sil="#2a1630" shadow={false} head={[0, Math.max(0, Math.sin(f * .35)) * 40]} hr={Math.sin(f * .35) * 14} />
      <Emu x={980} y={1672} s={.52} sil="#2a1630" shadow={false} flip />
    </Svg></Layer>
    <Pop t="1 MONTH LATER" x={540} y={330} at={1} size={84} r={0} c="#fff" />
    <Vig o={.45} c="30,10,40" />
  </AbsoluteFill>;
};

// ================= E10: the emu kept the wheat (and the helmet) — wink =================
export const E10: React.FC = () => {
  const f = useCurrentFrame(); const wink = 38;
  const cam = {z: ip(f, [0, 92], [1.0, 1.16]), x: 0, y: 0, ox: 470, oy: 1000};
  const chew = f < wink - 4 ? .15 + .15 * Math.sin(f * .9) : 0;
  return <AbsoluteFill>
    <Land cam={cam} pal="day" hz={980} gy={1600} sun={[860, 460]} />
    <Layer cam={cam} p={.5} blur={3}><Svg>
      {[150, 380, 700, 960].map((x, i) => { const pk = Math.max(0, Math.sin(f * .25 + i)); return <Emu key={i} x={x} y={1240} s={.35} flip={i % 2 === 0} head={[20 * pk, 120 * pk]} hr={pk * 30} shadow={false} />; })}
      <Wheat y={1160} h={140} n={50} pal="day" seed="e10w" s={.7} />
    </Svg></Layer>
    <Layer cam={cam} p={1}><Svg>
      <Emu x={430} y={1762} s={1.45} helmet open={chew} eye={f >= wink && f < wink + 12 ? 'wink' : f >= wink + 12 ? 'half' : 'dot'} look={f > 24 ? [-.3, .2] : [1, 0]} head={[0, f > 24 ? -10 : 0]} hr={f > 24 ? -6 : 0}
        beakItem={<g transform={`rotate(${Math.sin(f * .9) * 10 - 10})`}><line x1={0} y1={0} x2={90} y2={-20} stroke="#c48a2c" strokeWidth={6} /><ellipse cx={100} cy={-24} rx={10} ry={24} fill="#f6d36e" stroke={INK} strokeWidth={3} transform="rotate(70 100 -24)" /></g>} />
      {f >= wink && f < wink + 14 && <g transform={`translate(${430 + 185 * 1.45 + 30},${1762 - 620 * 1.45 - 40}) scale(${ip(f, [wink, wink + 4, wink + 14], [0, 1.2, 0])})`}><path d="M0,-40 L10,-10 L40,0 L10,10 L0,40 L-10,10 L-40,0 L-10,-10 Z" fill="#fff6c8" stroke={INK} strokeWidth={4} /></g>}
    </Svg></Layer>
    <Pop t="EMUS 1 · ARMY 0" x={540} y={330} at={wink + 6} size={84} r={0} />
    <Motes n={10} c="#fff1c2" seed="e10" size={4} />
    <Vig o={.35} c="40,20,0" />
    <AbsoluteFill style={{background: '#000', opacity: ip(f, [82, 92], [0, 1])}} />
  </AbsoluteFill>;
};
