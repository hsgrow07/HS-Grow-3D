import React from 'react';
import {Composition} from 'remotion';
import {EmuWar2, EMU2_DURATION} from './emu2/EmuWar2';
import {EmuWar, EMUWAR_DURATION} from './emuwar/EmuWar';
import {SunWire, SUNWIRE_DURATION} from './sunwire/SunWire';
import {PyramidBuild, PYR_DURATION} from './pyramid/PyramidBuild';
import {CaptionShowcase, CAPTION_SHOW_DURATION} from './captions/CaptionShowcase';

// All videos: 9:16 Shorts, 1080x1920, 30 fps.
// Render 2D/mixed:  npx remotion render src/index.ts EmuWar2 out/emu.mp4 --concurrency=2
// Render pure 3D:   npx remotion render src/index.ts PyramidBuild out/pyr.mp4 --gl=swangle --concurrency=2
export const RemotionRoot: React.FC = () => <>
  <Composition id="EmuWar2" component={EmuWar2} durationInFrames={EMU2_DURATION} fps={30} width={1080} height={1920} />
  <Composition id="EmuWar" component={EmuWar} durationInFrames={EMUWAR_DURATION} fps={30} width={1080} height={1920} />
  <Composition id="SunWire" component={SunWire} durationInFrames={SUNWIRE_DURATION} fps={30} width={1080} height={1920} />
  <Composition id="PyramidBuild" component={PyramidBuild} durationInFrames={PYR_DURATION} fps={30} width={1080} height={1920} />
  <Composition id="CaptionShowcase" component={CaptionShowcase} durationInFrames={CAPTION_SHOW_DURATION} fps={30} width={1080} height={1920} />
</>;
