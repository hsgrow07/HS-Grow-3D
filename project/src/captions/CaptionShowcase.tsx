import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {Captions, CAPTION_STYLES, Word} from './Captions';
import {loadFont} from '@remotion/google-fonts/Montserrat';
const MONT = loadFont('normal', {weights: ['900'], subsets: ['latin']}).fontFamily;

// fake word timings: one word every 0.32 s
const LINE = 'Twenty thousand emus were eating the wheat belt.'.split(' ');
const WORDS: Word[] = LINE.map((w, i) => ({t: 0.2 + i * 0.32, d: 0.28, w}));
const KEYS = ['emus', 'wheat'];
const BG: Record<string, string> = {punch: 'linear-gradient(#ffb36b,#c4563c)', karaoke: 'linear-gradient(#3a7bd5,#1d2b64)', chip: 'linear-gradient(#e9d8b4,#8c6a3d)',
  typewriter: 'linear-gradient(#5b4a3a,#2a201a)', neon: 'linear-gradient(#120a2c,#3a0f5a)', cinema: 'linear-gradient(#2b1a12,#0d0907)'};
export const SHOW_LEN = 120;
export const CAPTION_SHOW_DURATION = SHOW_LEN * CAPTION_STYLES.length;

const Card: React.FC<{s: string}> = ({s}) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{background: BG[s]}}>
    <div style={{position: 'absolute', top: 420, width: '100%', textAlign: 'center', fontFamily: MONT, fontWeight: 900, fontSize: 64, color: 'rgba(255,255,255,.85)'}}>STYLE: {s.toUpperCase()}</div>
    {/* caption-safe band guide */}
    <div style={{position: 'absolute', top: 1150, height: 300, left: 40, right: 40, border: '3px dashed rgba(255,255,255,.25)', borderRadius: 20}} />
    <Captions words={WORDS} style={s as any} keys={KEYS} />
    <div style={{position: 'absolute', bottom: 60, width: '100%', textAlign: 'center', color: 'rgba(255,255,255,.4)', fontFamily: MONT, fontSize: 28}}>frame {f}</div>
  </AbsoluteFill>;
};
export const CaptionShowcase: React.FC = () => <AbsoluteFill>
  {CAPTION_STYLES.map((s, i) => <Sequence key={s} from={i * SHOW_LEN} durationInFrames={SHOW_LEN}><Card s={s} /></Sequence>)}
</AbsoluteFill>;
