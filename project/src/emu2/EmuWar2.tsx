import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, spring, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/google-fonts/Montserrat';
import {loadFont as loadPlayfair} from '@remotion/google-fonts/PlayfairDisplay';
import {loadFont as loadCourier} from '@remotion/google-fonts/CourierPrime';
import {loadFont as loadCaveat} from '@remotion/google-fonts/Caveat';
import words from '../../public/emu2/words.json';
import {A, B, C, D, E, F} from './scenes1';
import {G, Hh, I, J, K} from './scenes2';
import {Grain, ip, eio, W} from '../sunwire/toon';

const {fontFamily} = loadFont('normal', {weights: ['900'], subsets: ['latin']});
loadPlayfair('normal', {weights: ['700', '900'], subsets: ['latin']});
loadCourier('normal', {weights: ['700'], subsets: ['latin']});
loadCaveat('normal', {weights: ['700'], subsets: ['latin']});

export const EMU2_DURATION = 1340;
type Tr = 'cut' | 'flash' | 'whip' | 'iris' | 'zoom' | 'slide' | 'dissolve';
// [scene, start frame, transition in, transition frames]
const TL: [React.FC, number, Tr, number][] = [
  [A, 0, 'cut', 0], [B, 164, 'iris', 12], [C, 252, 'whip', 8], [D, 458, 'zoom', 8], [E, 580, 'flash', 0], [F, 654, 'whip', 8],
  [G, 776, 'flash', 0], [Hh, 850, 'zoom', 6], [I, 954, 'slide', 10], [J, 1086, 'flash', 0], [K, 1204, 'dissolve', 12],
];
const KEY = new Set(['war', 'birds', 'twenty', 'thousand', 'emus', 'wheat', 'major', 'meredith', 'machine', 'guns', 'ten', 'bullets', 'camera', 'newsreel', 'ambush', 'jammed', 'truck', 'outran', 'six-foot', 'lookout', 'tanks', 'dignity', 'again', 'casualties', 'thousand']);
type Wd = {t: number; d: number; w: string};
const WS = words as Wd[];

const Caption: React.FC = () => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps;
  const i = WS.findIndex((w, k) => t >= w.t - 0.03 && t < (WS[k + 1] ? Math.min(WS[k + 1].t - 0.03, w.t + w.d + 0.45) : w.t + w.d + 0.5));
  if (i < 0) return null;
  const w = WS[i]; const local = f - Math.round(w.t * fps);
  const s = spring({frame: local, fps, config: {damping: 11, stiffness: 280}});
  const clean = w.w.replace(/[^\w-]/g, '').toLowerCase();
  const key = KEY.has(clean);
  return <div style={{position: 'absolute', top: 1290, width: '100%', textAlign: 'center', fontFamily, fontWeight: 900, fontSize: key ? 88 : 74, color: key ? '#ffd23a' : '#fff',
    transform: `scale(${0.7 + 0.3 * s}) rotate(${key ? -2 : 0}deg)`, WebkitTextStroke: '10px #120c1c', paintOrder: 'stroke fill', textShadow: '0 8px 18px rgba(0,0,0,.6)', letterSpacing: 0.5, textTransform: 'uppercase'}}>{w.w.replace(/[.,]/g, '')}</div>;
};

const Shot: React.FC<{C: React.FC; tin: Tr; din: number; tout: Tr; dout: number; len: number}> = ({C, tin, din, tout, dout, len}) => {
  const f = useCurrentFrame();
  let style: React.CSSProperties = {};
  let flash = 0;
  if (din > 0 && f < din) {
    const p = eio(f / din);
    if (tin === 'whip') style = {transform: `translateX(${(1 - p) * W}px)`, filter: `blur(${(1 - p) * 40}px)`};
    if (tin === 'iris') style = {clipPath: `circle(${p * 1200}px at 540px 900px)`};
    if (tin === 'zoom') style = {transform: `scale(${0.55 + .45 * p})`, opacity: Math.min(1, p * 1.6)};
    if (tin === 'slide') style = {transform: `translateY(${(1 - p) * 1920}px) rotate(${(1 - p) * 6}deg)`};
    if (tin === 'dissolve') style = {opacity: p};
  }
  if (tin === 'flash') flash = ip(f, [0, 6], [.9, 0]);
  if (dout > 0 && f >= len - dout) {
    const p = eio((f - (len - dout)) / dout);
    if (tout === 'whip') style = {transform: `translateX(${-p * W}px)`, filter: `blur(${p * 40}px)`};
    if (tout === 'zoom') style = {transform: `scale(${1 + p * 1.6})`, filter: `blur(${p * 12}px)`};
  }
  return <AbsoluteFill style={style}><C />{flash > 0 && <AbsoluteFill style={{background: '#fff', opacity: flash}} />}</AbsoluteFill>;
};

export const EmuWar2: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    {TL.map(([Sc, start, tin, din], i) => {
      const next = TL[i + 1]; const end = next ? next[1] + next[3] : EMU2_DURATION; const len = end - start;
      return <Sequence key={i} from={start} durationInFrames={len}><Shot C={Sc} tin={tin} din={din} tout={next ? next[2] : 'cut'} dout={next ? next[3] : 0} len={len} /></Sequence>;
    })}
    <Grain o={.07} />
    <Caption />
    <Audio src={staticFile('emu2/vo.mp3')} volume={1} />
    <Audio src={staticFile('emu2/music.mp3')} volume={0.16} />
    <Audio src={staticFile('emu2/sfx.mp3')} volume={0.32} />
  </AbsoluteFill>
);
