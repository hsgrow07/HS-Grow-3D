// HS-Grow premium caption system: 6 styles, one API.
// <Captions words={words} style="punch" keys={['war','emus']} y={1290} />
// words = [{t: startSec, d: durSec, w: 'word'}] from scripts/audio/tts.py (+ tighten_vo.py / pad_vo.py)
// RULE: captions live in the caption band, screen y 1150-1450. No other on-screen text may sit in that band.
import React from 'react';
import {useCurrentFrame, useVideoConfig, spring, interpolate, Easing} from 'remotion';
import {loadFont as mont} from '@remotion/google-fonts/Montserrat';
import {loadFont as anton} from '@remotion/google-fonts/Anton';
import {loadFont as playfair} from '@remotion/google-fonts/PlayfairDisplay';
import {loadFont as courier} from '@remotion/google-fonts/CourierPrime';
import {loadFont as bebas} from '@remotion/google-fonts/BebasNeue';

const MONT = mont('normal', {weights: ['800', '900'], subsets: ['latin']}).fontFamily;
const ANTON = anton('normal', {weights: ['400'], subsets: ['latin']}).fontFamily;
const PLAY = playfair('italic', {weights: ['700', '900'], subsets: ['latin']}).fontFamily;
const MONO = courier('normal', {weights: ['700'], subsets: ['latin']}).fontFamily;
const BEBAS = bebas('normal', {weights: ['400'], subsets: ['latin']}).fontFamily;

export type Word = {t: number; d: number; w: string};
export type CaptionStyle = 'punch' | 'karaoke' | 'chip' | 'typewriter' | 'neon' | 'cinema';
const INK = '#120c1c';
const clean = (s: string) => s.replace(/[^\w'-]/g, '').toLowerCase();
const ease = (x: number) => Easing.bezier(.2, .9, .2, 1)(Math.max(0, Math.min(1, x)));

// index of the word on screen at time t (holds a word up to 0.45 s past its end, never past the next word)
const activeIndex = (W: Word[], t: number) => W.findIndex((w, k) => t >= w.t - 0.03 && t < (W[k + 1] ? Math.min(W[k + 1].t - 0.03, w.t + w.d + 0.45) : w.t + w.d + 0.6));
// split words into chunks of max n words, breaking after punctuation so a chunk never crosses a sentence
const chunks = (W: Word[], n: number) => {
  const out: number[][] = []; let cur: number[] = [];
  W.forEach((w, i) => { cur.push(i); if (cur.length >= n || /[.,!?;:]$/.test(w.w)) { out.push(cur); cur = []; } });
  if (cur.length) out.push(cur); return out;
};

export const Captions: React.FC<{words: Word[]; style: CaptionStyle; keys?: string[]; y?: number; accent?: string}> = ({words, style, keys = [], y = 1290, accent}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps;
  const K = new Set(keys.map(clean));
  const i = activeIndex(words, t);
  if (i < 0) return null;
  const w = words[i]; const local = f - Math.round(w.t * fps); const isKey = K.has(clean(w.w));
  const txt = w.w.replace(/[.,;:]/g, '');
  const box: React.CSSProperties = {position: 'absolute', top: y, left: 0, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center'};

  // 1. PUNCH POP: one word, heavy sans, ink stroke, spring overshoot; key words bigger, yellow, tilted. Default for comedy/history.
  if (style === 'punch') {
    const s = spring({frame: local, fps, config: {damping: 11, stiffness: 280}});
    return <div style={box}><div style={{fontFamily: MONT, fontWeight: 900, fontSize: isKey ? 92 : 76, color: isKey ? (accent ?? '#ffd23a') : '#fff', textTransform: 'uppercase',
      transform: `scale(${.7 + .3 * s}) rotate(${isKey ? -2 : 0}deg)`, WebkitTextStroke: `10px ${INK}`, paintOrder: 'stroke fill', textShadow: '0 8px 18px rgba(0,0,0,.6)'}}>{txt}</div></div>;
  }

  // 2. KARAOKE CHUNK: 3-word line, a colored pill slides under the word being spoken. Default for explainers / fast talk.
  if (style === 'karaoke') {
    const ch = chunks(words, 3).find((c) => c.includes(i))!;
    return <div style={{...box, gap: 10, flexWrap: 'wrap', left: 50, width: 980}}>{ch.map((k) => {
      const on = k === i; const past = k < i; const lk = f - Math.round(words[k].t * fps);
      const p = on ? ease(lk / 4) : 0; const kk = K.has(clean(words[k].w));
      return <div key={k} style={{position: 'relative', padding: '4px 14px', fontFamily: MONT, fontWeight: 900, fontSize: 60, textTransform: 'uppercase',
        color: on && p > .5 ? INK : past || on ? '#fff' : 'rgba(255,255,255,.75)', transform: `scale(${on ? 1 + .08 * p : 1}) translateY(${on ? -4 * p : 0}px)`,
        WebkitTextStroke: on && p > .5 ? '0px' : `8px ${INK}`, paintOrder: 'stroke fill'}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: 18, background: kk ? '#ff4d6d' : (accent ?? '#7CFF6B'), transform: `scaleX(${p})`, transformOrigin: 'left', boxShadow: '0 8px 0 ' + INK, border: `5px solid ${INK}`, opacity: p > 0 ? 1 : 0}} />
        <span style={{position: 'relative'}}>{words[k].w.replace(/[.,;:]/g, '')}</span></div>;
    })}</div>;
  }

  // 3. GLASS CHIP: 2-4 word phrase in a dark frosted chip, key word in mustard, chip slides up + fades. Premium documentary / poster style.
  if (style === 'chip') {
    const ch = chunks(words, 4).find((c) => c.includes(i))!; const start = Math.round(words[ch[0]].t * fps);
    const p = ease((f - start) / 7);
    return <div style={box}><div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', maxWidth: 940, gap: '4px 14px', padding: '18px 34px', borderRadius: 26, background: 'rgba(18,14,28,.72)', backdropFilter: 'blur(14px)',
      border: '2px solid rgba(255,255,255,.18)', boxShadow: '0 18px 40px rgba(0,0,0,.45)', transform: `translateY(${(1 - p) * 40}px)`, opacity: p}}>
      {ch.map((k) => { const kk = K.has(clean(words[k].w)); const said = k <= i;
        return <span key={k} style={{fontFamily: MONT, fontWeight: 800, fontSize: 54, color: kk ? (accent ?? '#f2b631') : '#f6efe0', opacity: said ? 1 : .35}}>{words[k].w}</span>; })}
    </div></div>;
  }

  // 4. TYPEWRITER: monospace letters type in on a paper strip with a red caret. Mystery / documents / investigations.
  if (style === 'typewriter') {
    const ch = chunks(words, 4).find((c) => c.includes(i))!; const start = Math.round(words[ch[0]].t * fps);
    const line = ch.map((k) => words[k].w).join(' '); const shown = Math.min(line.length, Math.floor((f - start) * 1.6));
    const keyRange = ch.filter((k) => K.has(clean(words[k].w))).map((k) => words[k].w);
    const visible = line.slice(0, shown);
    return <div style={box}><div style={{background: '#f4ead2', padding: '16px 30px', transform: 'rotate(-1.2deg)', boxShadow: `6px 8px 0 ${INK}`, border: `4px solid ${INK}`,
      fontFamily: MONO, fontWeight: 700, fontSize: 56, color: '#1c1a17', letterSpacing: 1}}>
      {visible.split(' ').map((wd, j) => <React.Fragment key={j}><span style={{color: keyRange.includes(wd) ? '#c4271c' : undefined, textDecoration: keyRange.includes(wd) ? 'underline' : undefined}}>{wd}</span>{' '}</React.Fragment>)}
      <span style={{display: 'inline-block', width: 26, height: 52, background: '#c4271c', verticalAlign: 'middle', opacity: Math.floor(f / 8) % 2 ? 1 : .2}} />
    </div></div>;
  }

  // 5. NEON: condensed display type with layered glow, flicker-on per word, key words shift to hot pink. Night, sci-fi, tech, space.
  if (style === 'neon') {
    const c = isKey ? '#ff3df0' : (accent ?? '#3df2ff');
    const flick = local < 6 ? [0.2, 1, 0.4, 1, 0.7, 1][Math.max(0, local)] : 1;
    return <div style={box}><div style={{fontFamily: BEBAS, fontSize: isKey ? 128 : 112, letterSpacing: 6, color: '#fff', opacity: flick, textTransform: 'uppercase',
      textShadow: `0 0 6px #fff, 0 0 18px ${c}, 0 0 40px ${c}, 0 0 80px ${c}, 0 6px 0 ${INK}`, transform: `scale(${interpolate(local, [0, 5], [1.15, 1], {extrapolateRight: 'clamp'})})`}}>{txt}</div></div>;
  }

  // 6. CINEMA SERIF: elegant italic serif, letter-spaced, blur-in from soft focus, thin gold rule grows under key words. Emotional / historical / endings.
  const blur = interpolate(local, [0, 5], [8, 0], {extrapolateRight: 'clamp'});
  const op = interpolate(local, [0, 4], [0, 1], {extrapolateRight: 'clamp'});
  const rule = isKey ? ease((local - 4) / 10) : 0;
  return <div style={box}><div style={{textAlign: 'center'}}>
    <div style={{fontFamily: PLAY, fontStyle: 'italic', fontWeight: isKey ? 900 : 700, fontSize: isKey ? 96 : 80, color: isKey ? (accent ?? '#f3d48a') : '#fbf6ea', letterSpacing: 2,
      filter: `blur(${blur}px)`, opacity: op, textShadow: '0 4px 24px rgba(0,0,0,.7)'}}>{w.w.replace(/[,;:]/g, '')}</div>
    <div style={{height: 4, width: 260, margin: '6px auto 0', background: accent ?? '#f3d48a', transform: `scaleX(${rule})`, borderRadius: 2}} />
  </div></div>;
};

// Showcase: each style for 4 s over a neutral scene, used to make the caption reference stills.
export const CAPTION_STYLES: CaptionStyle[] = ['punch', 'karaoke', 'chip', 'typewriter', 'neon', 'cinema'];
