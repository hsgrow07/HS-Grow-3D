import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import words from '../../public/pyramid/words.json';
import {C, Grain, Vignette, oswald, anton, courier, ip} from '../poster/kit';
import {Cam, Ground, Sun, Pyramid, Quarry, BlockField, Sledge, Town, TexProvider, RampTeams, Boats, Outlined} from './world';

export const PYR_DURATION = 1600;

type Wd = {t: number; d: number; w: string; p?: string};
const WS = words as Wd[];
const chunks: Wd[][] = [];
{
  let cur: Wd[] = [];
  WS.forEach((w, i) => {
    cur.push(w);
    const n = WS[i + 1];
    const gap = n ? n.t - (w.t + w.d) : 99;
    if (cur.length >= 3 || (w.p && w.p !== 'word') || gap > 0.35) { chunks.push(cur); cur = []; }
  });
  if (cur.length) chunks.push(cur);
}
const KEY = new Set(['thousand', 'cranes', 'iron', 'mountain', 'stone', 'limestone', 'copper', 'wedges', 'muscle', 'two', 'half', 'tons', 'million', 'sledges', 'trick', 'water', 'wet', 'sand', 'ramps', 'layer', 'higher', 'slaves', 'town', 'bakeries', 'medical', 'twenty', 'white', 'sun', 'four', 'tallest', 'earth']);

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const idx = chunks.findIndex((c, i) => t >= c[0].t - 0.05 && t < (chunks[i + 1] ? chunks[i + 1][0].t - 0.05 : c[c.length - 1].t + c[c.length - 1].d + 0.6));
  if (idx < 0) return null;
  const c = chunks[idx];
  const chars = c.reduce((a, w) => a + w.w.length + 1, 0);
  const fs = Math.min(70, Math.floor(1700 / chars));
  const pop = spring({frame: f - Math.round((c[0].t - 0.05) * fps), fps, config: {damping: 13, stiffness: 230}});
  return (
    <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 1250}}>
      <div style={{display: 'flex', gap: 16, background: C.ink, padding: '12px 30px 16px', borderRadius: 16, transform: `scale(${0.7 + 0.3 * pop}) rotate(${(1 - pop) * -4}deg)`, opacity: Math.min(1, pop * 2), boxShadow: '6px 8px 0 rgba(0,0,0,0.25)'}}>
        {c.map((w, i) => {
          const on = t >= w.t - 0.03;
          const key = KEY.has(w.w.replace(/[^\w']/g, '').toLowerCase()) || /\d/.test(w.w);
          return <span key={i} style={{fontFamily: oswald, fontWeight: 700, fontSize: fs, whiteSpace: 'nowrap', textTransform: 'uppercase', lineHeight: 1.1, letterSpacing: 2, color: key ? C.mustard : C.cream, opacity: on ? 1 : 0.25}}>{w.w}</span>;
        })}
      </div>
    </AbsoluteFill>
  );
};



const POPS: [number, number, string][] = [[60, 140, 'NO CRANES. NO IRON.'], [270, 345, 'LIMESTONE'], [349, 440, 'COPPER + WOOD'], [495, 555, '~2.5 TONS EACH'], [560, 640, 'COUNTER'], [665, 720, 'SLEDGES'], [783, 870, 'WET SAND = ½ FORCE'], [945, 1040, 'LAYER BY LAYER'], [1060, 1140, 'NOT SLAVES'], [1146, 1260, "WORKERS' TOWN"], [1283, 1340, '~20 YEARS'], [1342, 1405, 'POLISHED WHITE'], [1427, 1540, 'TALLEST FOR ~3,800 YRS']];
const Pop: React.FC = () => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const p = POPS.find(([a, b]) => f >= a && f < b);
  if (!p) return null;
  const s = spring({frame: f - p[0], fps, config: {damping: 11, stiffness: 190}});
  const out = ip(f, [p[1] - 6, p[1]], [1, 0]);
  const txt = p[2] === 'COUNTER' ? Math.round(ip(f, [560, 600], [0, 2000000], (x) => x * x)).toLocaleString('en-US') + '+' : p[2];
  const fs = Math.min(130, Math.floor(1700 / txt.length));
  return <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 1560}}>
    <div style={{fontFamily: anton, fontSize: fs, color: p[2] === 'NOT SLAVES' ? C.red : C.cream, letterSpacing: 3, WebkitTextStroke: '3px #15151C', textShadow: '6px 7px 0 rgba(0,0,0,0.35)', transform: `scale(${0.6 + 0.4 * s}) translateY(${(1 - s) * 60}px) rotate(-3deg)`, opacity: Math.min(1, s * 2) * out, whiteSpace: 'nowrap'}}>{txt}</div>
  </AbsoluteFill>;
};


const Tab: React.FC = () => {
  const f = useCurrentFrame();
  return <div style={{position: 'absolute', left: 90, top: 150, background: C.cream, padding: '10px 18px', fontFamily: courier, fontWeight: 700, fontSize: 34, color: C.ink, letterSpacing: 2, boxShadow: '4px 5px 0 rgba(0,0,0,0.25)'}}>SITE LOG // GIZA, c. 2560 BC<span style={{color: C.red, opacity: Math.floor(f / 8) % 2 ? 0 : 1}}>▌</span></div>;
};
const End: React.FC = () => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  if (f < 1540) return null;
  const s = spring({frame: f - 1540, fps, config: {damping: 10, stiffness: 160}});
  return <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 480}}>
    <div style={{fontFamily: anton, fontSize: 120, color: C.mustard, WebkitTextStroke: '4px #15151C', textShadow: '7px 8px 0 rgba(0,0,0,0.35)', transform: `scale(${s})`, textAlign: 'center', lineHeight: 1.05}}>BUILT BY<br />HUMAN HANDS.</div>
  </AbsoluteFill>;
};

export const PyramidBuild: React.FC = () => {
  const f = useCurrentFrame();
  const layers = f < 184 ? 24 : f < 875 ? ip(f, [184, 215], [24, 3]) : ip(f, [875, 1046], [3, 24]);
  const casing = f < 400 ? ip(f, [184, 200], [1, 0]) : ip(f, [1300, 1345], [0, 1]);
  const ramp = f < 1100 ? ip(f, [875, 892], [0, 1]) : ip(f, [1265, 1300], [1, 0]);
  const glint = ip(f, [1365, 1385], [0, 1]) * ip(f, [1385, 1420], [1, 0]);
  const fade = interpolate(f, [1572, 1600], [1, 0], {extrapolateLeft: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{opacity: fade}}>
        <ThreeCanvas width={1080} height={1920} camera={{fov: 50, near: 0.1, far: 500}}>
          <color attach="background" args={['#A9CFE0']} />
          <fog attach="fog" args={['#E3D2AE', 90, 300]} />
          <Cam f={f} />
          <hemisphereLight args={['#D8E8F2', '#6E4A28', 0.7]} />
          <directionalLight position={[-40, 50, 30]} intensity={3.0} color="#FFF1D8" />
          <TexProvider><Outlined>
          <Sun f={f} />
          <Ground />
          <Boats f={f} />
          <Pyramid layers={layers} casing={casing} ramp={ramp} glint={glint} f={f} />
          {f > 860 && f < 1300 && <RampTeams f={f} layers={layers} o={ramp} />}
          {f > 200 && f < 700 && <Quarry f={f} lift={ip(f, [440, 500], [0, 1])} />}
          {f > 500 && f < 900 && <BlockField n={Math.round(ip(f, [520, 600], [0, 2600], (x) => x * x))} />}
          {f > 520 && f < 1000 && <Sledge f={f} t={ip(f, [601, 870], [0, 1], (x) => x)} wet={ip(f, [725, 745], [0, 1])} water={f > 715 && f < 870} />}
          {f > 1000 && f < 1330 && <Town f={f} />}
          </Outlined></TexProvider>
        </ThreeCanvas>
        <Grain o={0.1} />
        <Vignette />
        <Tab />
        <Pop />
        <End />
        <Captions />
      </AbsoluteFill>
      <Audio src={staticFile('pyramid/vo.mp3')} />
      <Audio src={staticFile('pyramid/music.mp3')} volume={0.16} />
      <Audio src={staticFile('pyramid/sfx.mp3')} volume={0.32} />
    </AbsoluteFill>
  );
};
