import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, spring, useVideoConfig, interpolate} from 'remotion';
import {loadFont} from '@remotion/google-fonts/Montserrat';
import words from '../../public/emuwar/words.json';
import {E1, E2, E3, E4, E5, E6, E7, E8, E9, E10} from './scenes';
import {Grain, ip} from '../sunwire/toon';

const {fontFamily} = loadFont('normal', {weights: ['900'], subsets: ['latin']});
export const EMUWAR_DURATION = 850;
// [start, end, transition-in frames (0 = hard cut)]
const SHOTS: [React.FC, number, number, number][] = [
  [E1, 0, 118, 0], [E2, 118, 188, 0], [E3, 188, 255, 6], [E4, 255, 345, 6], [E5, 345, 392, 0],
  [E6, 392, 508, 6], [E7, 508, 605, 6], [E8, 605, 686, 6], [E9, 686, 758, 6], [E10, 758, 850, 6],
];
type Wd = {t: number; d: number; w: string};
const WS = words as Wd[];

const Caption: React.FC = () => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps;
  const i = WS.findIndex((w, k) => t >= w.t - 0.03 && t < (WS[k + 1] ? WS[k + 1].t - 0.03 : w.t + w.d + 0.5));
  if (i < 0) return null;
  const w = WS[i]; const local = f - Math.round(w.t * fps);
  const s = spring({frame: local, fps, config: {damping: 12, stiffness: 260}});
  const txt = w.w;
  return <div style={{position: 'absolute', top: 1305, width: '100%', textAlign: 'center', fontFamily, fontWeight: 900, fontSize: 66, color: '#fff',
    transform: `scale(${0.82 + 0.18 * s})`, WebkitTextStroke: '9px #120c1c', paintOrder: 'stroke fill', textShadow: '0 6px 14px rgba(0,0,0,.55)', letterSpacing: 0.5}}>{txt}</div>;
};

const Shot: React.FC<{C: React.FC; tin: number}> = ({C, tin}) => {
  const f = useCurrentFrame();
  const o = tin ? ip(f, [0, tin], [0, 1]) : 1;
  const z = tin ? interpolate(f, [0, tin], [1.06, 1], {extrapolateRight: 'clamp'}) : 1;
  return <AbsoluteFill style={{opacity: o, transform: `scale(${z})`}}><C /></AbsoluteFill>;
};

export const EmuWar: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    {SHOTS.map(([C, a, b, tin], i) => {
      const from = a - (tin ? tin : 0);
      return <Sequence key={i} from={Math.max(0, from)} durationInFrames={b - Math.max(0, from) + (SHOTS[i + 1] ? SHOTS[i + 1][3] : 0)}><Shot C={C} tin={from < 0 ? 0 : tin} /></Sequence>;
    })}
    <Grain o={.08} />
    <Caption />
    <Audio src={staticFile('emuwar/vo.mp3')} volume={1} />
    <Audio src={staticFile('emuwar/music.mp3')} volume={0.16} />
    <Audio src={staticFile('emuwar/sfx.mp3')} volume={0.32} />
  </AbsoluteFill>
);
