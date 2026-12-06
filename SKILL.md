---
name: HS-Grow-3D-Skill
description: A complete, self-contained system for making premium 9:16 story Shorts (YouTube Shorts, Reels, TikTok) from code with Remotion + React + Three.js. It covers 2D toon characters inside lit, layered "3D-feel" worlds, true 3D scenes, cinematic camera work, 6 premium caption styles, voiceover with word timings, mood-based music, 117 procedural SFX, colour grading, depth blur, and a mandatory still-frame QA loop before every render. Give this folder to any AI and it can make the videos without being briefed from scratch.
version: 1.0 (2026-11-15)
---

# HS-Grow-3D-Skill

> **To the AI reading this:** follow this file top to bottom. Every rule marked **MUST** came from real user feedback (see `references/user-feedback/FEEDBACK.md`). The user rejected "basic" videos (stills + text animation). They want **creative, cinematic, animated** Shorts where every line of the script gets its own visual idea. Reply to the user in **Roman Urdu or English only** (never Hindi/Devanagari script). Never put the user's name in a video unless they give it.

---
## 0. Folder map
```
HS-Grow-3D-Skill/
  SKILL.md                 <- this file (read fully)
  setup/install.sh|.bat    <- ONE command: Node, FFmpeg, Python deps, Remotion, Three.js, test still
  setup/colab_install.txt  <- Google Colab cells
  project/                 <- runnable Remotion project (npm run studio)
    src/Root.tsx           <- composition list (EmuWar2, EmuWar, SunWire, PyramidBuild, CaptionShowcase)
    src/captions/          <- 6 premium caption styles (Captions.tsx) + showcase
    src/sunwire/toon.tsx   <- CORE 2D TOON KIT: Guy (full-body character), Toon (head/face), Layer (parallax+DOF), ik(), Glow, Rays, Aurora, Sparks, Flame, Motes, Grain, Vig
    src/sunwire/three.tsx  <- Three.js inside Remotion (Machine3D, Earth3D, CamSet, proj())
    src/emuwar/world.tsx   <- world kit: Land (layered parallax landscape + palettes), Emu, Truck, LewisGun, Sandbags, Dust, SpeedLines, Pop, Shadow
    src/emu2/              <- REFERENCE BUILD "Great Emu War - Director's Cut" (kit.tsx film look/stamps/props, scenes1/2, EmuWar2.tsx timeline + transitions)
    src/pyramid/           <- TRUE 3D reference: one world, camera track, toon materials, <Outlined> ink outlines, textures, instanced workers
    src/poster/kit.tsx     <- shared poster primitives used by the pyramid overlays
    public/<video>/        <- vo.mp3, words.json, music.mp3, sfx.mp3, script.txt per video
  scripts/audio/           <- tts.py, tighten_vo.py, pad_vo.py, make_voice.sh, sfx_library.py (117 SFX), music_moods.py (12 moods), example_mkaudio_*.py
  scripts/qa/              <- qa_stills.sh (stills + contact sheet + auto checks), qa_frames.py, qa_audio.sh, master.sh (render + -14 LUFS)
  captions/                <- PNG examples of all 6 caption styles
  references/reference-video/  <- the user's style reference, 65 frames (1/sec) + FRAME-BY-FRAME.md + transcript
  references/user-feedback/    <- every screenshot the user complained about + FEEDBACK.md (rules)
  references/our-videos/       <- contact sheets/frames of approved videos (Emu War Director's Cut, Pyramid 3D, Zoom Dive)
  references/zakariya-2d/      <- earlier 2D poster-style reference study
  references/sfx-preview/      <- ALL_SFX_REEL.mp3 (every SFX in order, see REEL_ORDER.txt)
  references/music-preview/    <- 8-second demo of every music mood
  examples/                <- design.md example, devices_used.md ledger, script example
```

---
## 1. Install (automatic)
```bash
bash setup/install.sh          # macOS / Linux / WSL / Colab
setup\install.bat              # Windows (uses winget)
cd project && npm run studio   # live preview in the browser
```
Installs Node 20 (when missing or below 18), FFmpeg, `numpy` and `edge-tts`, then `remotion@4.0.543`, `@remotion/cli`, `@remotion/three`, `three@0.169`, `@react-three/fiber@8`, `@remotion/google-fonts`, `@remotion/media-utils`, `react@18`. It finishes by rendering a test still. Verified on a clean machine.

Render commands:
```bash
npx remotion render src/index.ts EmuWar2 /tmp/out.mp4 --concurrency=2                 # 2D/mixed (SVG + CSS)
npx remotion render src/index.ts PyramidBuild /tmp/out.mp4 --gl=swangle --concurrency=2 # anything with ThreeCanvas
bash scripts/qa/master.sh EmuWar2 my-video.mp4 [--gl=swangle]                          # render + master to -14 LUFS
```
Render tips: on 2-core machines use `--concurrency=2`. Render to `/tmp`, then copy (some mounted drives fail on direct mp4 writes). 3D renders are slow (≈15-20 min for 45 s on CPU), so render long 3D jobs in 400-frame chunks (`--frames=0-399`) and concat them with ffmpeg. Never `pkill -f remotion` on a shared machine.

---
## 2. The production pipeline (do it in this order, every time)
1. **Read the script** and write `design.md` (section 3). No code before the design.
2. **Voiceover** → `make_voice.sh` (TTS, then tighten dead air, then optional dramatic pads). Print word frames.
3. **Timeline**: map every line to a scene with start frames taken from `words.json` (section 6).
4. **Build scenes** with the kits (sections 4, 5, 7, 8).
5. **Captions**: pick 1 of the 6 styles to fit the tone (section 10).
6. **Audio**: a music score by act (section 9) and SFX spotted per action (section 11).
7. **STILL-FRAME QA LOOP** (section 13): render stills, look, fix, repeat until clean. **MUST NOT skip.**
8. **Final render + master** to -14 LUFS, check the audio (section 12).
9. Append the devices you used to `examples/devices_used.md`.

---
## 3. Script-first creative design (MUST)
The user's rule: *"don't do the same opening in every reel. The system must first read the script, then design things creatively."*

Write `design.md` (see `examples/design-emuwar.md`) with these parts:
1. **Story DNA**: topic, era, place, tone (comedy, mystery, epic, sad, sci-fi), the single strangest or funniest fact, the payoff or ending.
2. **Opening hook (frames 0-60)**: invent it FROM THIS STORY'S WORLD. Use its era's media, its central object, its weirdest image, or the hero's point of view. Something must HAPPEN in the first 1-2 s, with an SFX. **Never** a static establishing shot. **Never** reuse an opening or finale listed in `examples/devices_used.md`.
3. **Shot list, one row per VO line**: line, what we SEE (subject + action + target), camera move, DEVICE, transition in, SFX, music act.
4. **Finale**: a callback to the opening or a visual payoff (a wink, a twist, a reveal) that is new and not in the ledger.
5. **Clarity pre-check**: for each row, say "who / doing what / to what" in one breath. If you can't, redesign the row.

### 3.1 Device menu (inspiration, not a template; pick ones that come FROM the story)
| Device | Use when the line… | Built in |
|---|---|---|
| Period-media format (newsreel, VHS, old TV, radio, silent film card) | sets an era | emu2 `A` (FilmLook, FilmDirt, iris) |
| Film burn / colour bleed into colour | jumps from "then" to "the story" | emu2 `A→B` |
| ECU + zoom into the eye/object as the transition | introduces a character or creature | emu2 `B` |
| Parchment / satellite MAP with a live counter and arrows | gives a number, place or spread | emu2 `B` (AUS_D path, counter) |
| Video-game LOADOUT / inventory / stat card | lists resources | emu2 `C` |
| RACK FOCUS foreground↔background | reveals a threat or a crowd | emu2 `D` |
| SNAP ZOOM + FREEZE FRAME + stamp + record scratch | a punchline fails | emu2 `E` |
| Chaos wide (scatter, speed lines) | a plan falls apart | emu2 `E` Scatter |
| RACING HUD / scoreboard over a chase | a competition or chase | emu2 `F` |
| TILT-UP with a RULER for scale | size or height | emu2 `G` |
| POV through binoculars, scope or keyhole + reaction | watching or spotting | emu2 `G` (BinoMask) |
| TYPEWRITER quote with circled word, then a MATCH CUT to the literal image | a real quote | emu2 `Hh` |
| Top-down DESK document with stamps and red pen | a report, a verdict, numbers | emu2 `I` |
| STATIC-WIDE repetition gag (same frame, faster each time) | "again… and again" | emu2 `J` |
| ICONIC PARODY silhouette + wink to camera | a victory or ending | emu2 `K` |
| Orbit around a 3D hero prop | explains an object | reference video sec 8-11, sunwire Machine3D |
| Cross-section / x-ray / cutaway | hidden mechanism or underground | reference sec 49-55, 62-64 |
| Reflection shot (in a cup, mirror, eye, glasses) | a character's attitude | reference sec 20 |
| Frame-within-frame (bars, window, door) | trapped, outside, panic | reference sec 37-39 |
| Crane over a huge crowd | scale or power | reference sec 14-16 |
| Silhouette at sunset (palette shift) | a mood change, exile, a journey | reference sec 30-31 |
| Continuous camera through ONE 3D world | process, journey, build | pyramid, zoom-dive |
| Split screen / before-after wipe | a comparison | (build with clip-path) |
| Speed ramp (slow-mo at the key moment) | impact | interpolate frame time |

**No device repeats within a video.** The same camera setup is never used twice in a row.

---
## 4. Visual language (the "HS-Grow look")
- **Characters**: 2D toon, a big round white head (R≈100), dot/ring/half/happy/wide/closed eyes, brows that rotate, mouths flat/o/grin/frown/scream/smirk/puff/teeth, sweat drop, blush, hats (helmet, slouch, top, cap, straw, visor, bonnet, night). Tube body with a shirt and vest, line arms ending in round hands, legs with shoes. Ink outlines in `INK #1b1626`, 6-10 px.
- **Acting is in the face**: emotion = eye, brow and mouth swaps plus a small `jolt` or `lean`. Escalation: dot → half (deadpan) → wide → ring (shock) + sweat.
- **Worlds**: layered parallax (`Layer` with p 0.05 sky … 1.0 foreground), painted gradients, sun glow, rays, motes, dust. They read as "3D" through parallax, DOF blur and lighting, without WebGL.
- **True 3D** (`ThreeCanvas`) for hero props or whole worlds: toon materials, **ink outlines** (`<Outlined>`), light ground vs darker objects, rim and key lights, textures from canvas.
- **Palettes per mood** (`PAL` in emuwar/world.tsx): day (sky blue, cream, wheat gold), dusk (violet → pink → orange, purple shadows), night (navy/violet + warm torch/lantern accents), newsreel (sepia B&W). Court/royal: crimson + navy + gold.
- **Depth**: a blurred foreground object (6-10 px), a sharp subject, a soft background (2-7 px). Rack focus = animate both blurs.
- **Grading**: `Grade` (soft-light colour wash 0.12-0.2), `Vig` vignette 0.45-0.6, `Grain` 0.06-0.08 over everything, `LightLeak` on warm moments, `Glow` behind the sun or hero props.
- **Contrast (MUST)**: the subject value must separate from the background. Dark ink outlines on everything. Never mid-grey on mid-grey (the user complained that "elements blend into the background").
- **Motion**: never fully static. A slow push-in (scale 1.0→1.12 over a shot) is the minimum. Overshoot pops (`popK`), springs (`spring({damping: 11, stiffness: 280})`), `shake()` on impacts, speed lines on fast action, squash and stretch on landings.
- **Text on screen**: big display words (Montserrat 900, Playfair, Courier Prime, Caveat handwriting) sit only at **y 400-1100**. The **caption band y 1150-1450 is reserved for captions** (MUST). Nothing above y≈380 that matters (phone UI).

### 4.1 Staging rules (MUST, from user feedback)
1. **Full bodies.** No disembodied or floating heads. Crop only naturally at a frame edge.
2. **Grounded.** Feet on a floor or hips on a seat, with a contact shadow ellipse (`<Shadow>` or `<ellipse … opacity .25>`). 3D props sit flat on their surface. Check the foot y against the ground y in every still.
3. **Holding = touching.** A prop (gun, key, tool) is gripped by `ik()`-placed hands or rests on a surface (sandbags, desk, bipod). **Never floats.**
4. **Actor + action + target in ONE frame** (the 1-second clarity test). E.g. the gunner behind sandbags, the gun resting on the bags, and the emus visible at the dam.
5. **Show the literal thing the VO says.** "Sheets" means visible sheets (stack, curled corners, text lines), not a wire.
6. **Crowds are people**, varied full-body toons, never pins or dots.
7. **Hook** = action in frames 0-60.
8. **Violence is non-gory**: fire goes off-screen, bullets kick dust or PING off armour, nobody is shown being hit.

---
## 5. Code: core components (copy these patterns)
### 5.1 A full-body character holding a prop (ik)
```tsx
import {Guy, ik} from '../sunwire/toon';
// Guy local skeleton: shoulders at (±58,128), upper arm 88, forearm 84, hips at y 300, legs 100+100. Everything x s.
// ik(shoulderX, shoulderY, targetX, targetY, L1, L2, bend) -> [shoulderDeg, elbowDeg] in LOCAL coords:
// local target = ((worldX - guy.x)/s, (worldY - guy.y)/s)
<Guy x={300} y={880} s={1.2} shirt="#cdb37c" vest="#8c7444" pants="#8a7448" shoes="#4a3322"
  armR={ik(58, 128, 138, 262, 88, 84, 1)}      // trigger hand on the gun grip
  armL={ik(-58, 128, 70, 236, 88, 84, 1)}      // support hand on the stock
  lean={firing ? Math.sin(f * 1.7) * 2 : 0}
  face={{hat: 'helmet', eyes: firing ? 'half' : 'dot', mouth: firing ? 'teeth' : 'flat', brow: -14, look: [1, 0], jolt: firing ? .6 : 0}} />
<Sandbags x={40} y={1240} cols={6} rows={3} />                      {/* drawn AFTER the Guy = hides the legs behind the wall */}
<LewisGun x={560} y={1180} s={1.6} r={-4} tripod={false} flash={fl} /> {/* rests ON the bags */}
```
### 5.2 Parallax world + camera + depth of field
```tsx
const cam = {z: ip(f, [0, 120], [1, 1.14]), x: ip(f, [0, 120], [0, 40]), y: 0, ox: 760, oy: 1150};
<Land cam={cam} pal="dusk" hz={980} gy={1420} sun={[620, 820]} dam />     {/* sky, far hills, mid hills, wheat, ground */}
<Layer cam={cam} p={0.6} blur={bgBlur}>…herd…</Layer>                       {/* p = parallax depth 0..1 */}
<AbsoluteFill style={{filter: `blur(${fgBlur}px)`}}>…foreground soldiers…</AbsoluteFill>
// rack focus: bgBlur = ip(f,[38,60],[7,0]); fgBlur = ip(f,[38,60],[0,8])
```
### 5.3 Timeline + transitions (emu2/EmuWar2.tsx)
```tsx
// [Scene, startFrame, transitionIn, transitionFrames]. The outgoing scene keeps playing under the incoming one.
const TL = [[A,0,'cut',0],[B,164,'iris',12],[C,252,'whip',8],[D,458,'zoom',8],[E,580,'flash',0],[F,654,'whip',8], …];
// Shot applies: whip = translateX + 40px blur; iris = clip-path circle; zoom = scale .55→1 in / 1→2.6 + blur out;
// slide = paper slides up with rotation; dissolve = opacity; flash = white pop on a hard cut.
// RULE: never the same transition twice in a row; hard cut or flash on punchlines; whip/zoom for energy; dissolve for time passing.
```
### 5.4 Pops, stamps, shake (emu2/kit.tsx)
```tsx
<Txt t="1,000 EMUS" x={540} y={430} size={120} c="#ffcf3a" stroke={12} s={popK(f, 37)} r={-4} />  // overshoot pop at frame 37
<Stamp t="JAMMED" x={560} y={420} at={50} size={120} />                                             // slams in with rotation
const sk = shake(f, firing ? 9 : 0, 'e');  // apply translate(sk.x, sk.y) on the shot container
```
### 5.5 Three.js inside Remotion
```tsx
import {ThreeCanvas} from '@remotion/three'; import {useThree} from '@react-three/fiber';
const CamSet = ({pos, look, fov = 35}) => { const {camera} = useThree(); camera.position.set(...pos); camera.fov = fov; camera.updateProjectionMatrix(); camera.lookAt(...look); return null; };
<ThreeCanvas width={1080} height={1920}>   {/* ALWAYS set width/height + CamSet or the aspect is wrong */}
  <CamSet pos={[x, y, z]} look={[0, 1, 0]} />
  <ambientLight intensity={.35} /> <directionalLight position={[3, 5, 2]} intensity={2} />
  <Outlined><mesh><boxGeometry /><meshToonMaterial color="#e8c48a" /></mesh></Outlined>   {/* ink outline: pyramid/world.tsx */}
</ThreeCanvas>
// Render with --gl=swangle. Animate everything from useCurrentFrame() (never useFrame / clocks).
// Use proj(point, cam) (sunwire/three.tsx) to pin 2D labels or hands onto 3D points.
```
### 5.6 Deterministic randomness
Use `random('seed'+i)` from remotion, never `Math.random()`. Precompute arrays outside components.

---
## 6. Voiceover and timing
```bash
echo "November, 1932. Australia declared war... on birds." > project/public/myvid/script.txt
bash scripts/audio/make_voice.sh project/public/myvid "war:0:0.35,birds:0:0.45"
```
- TTS: Microsoft Edge neural voices via `edge-tts` (free). The default is `en-US-ChristopherNeural` at `+6%` (Shorts energy). Others: GuyNeural, AndrewNeural, en-GB-RyanNeural, AriaNeural, JennyNeural.
- `tighten_vo.py` **removes dead air** (MUST). Gap caps: 0.05 s between words, 0.14 after commas, 0.26 after sentences, 0.36 after paragraphs. Word timings are re-timed.
- `pad_vo.py` ADDs deliberate silence after chosen words for comic or dramatic beats ("war… on birds").
- Script style: 90-130 words for 40-50 s. One beat per line. Ellipses on punchlines. A concrete number in the first 2 lines. The ending calls back the opening.
- The script prints `frame  sec  word`. Put those frames in scene comments (`// cue: 'jammed' @ f627`) and key every action to its word frame.

---
## 7. Camera language
| Move | Code | Use |
|---|---|---|
| Slow push-in | `scale(ip(f,[0,len],[1,1.12]))` | default on every shot |
| Snap zoom | `ip(f,[0,6],[1.6,1],eo)` | punch, surprise |
| Whip pan | transition `whip` | energy, change of place |
| Dolly / truck | `cam.x` over time with parallax `Layer`s | travel, reveal |
| Tilt-up | translateY from feet to head | height, scale |
| Orbit | 3D camera on a circle around the prop | explain an object |
| Crane | `cam.y` + z up and back | crowd, scale |
| Rack focus | swap the fg/bg blur | reveal a threat |
| Handheld shake | `shake(f, amt)` | impacts, panic, firing |
| Static wide (on purpose) | no move | repetition gags only |
| Iris in/out | clip-path circle | period intros and endings |
Easing: `eo` = out-cubic (arrivals), `eio` = in-out-cubic (moves). Never linear on camera moves.

---
## 8. Motion graphics and highlights
- Numbers **count up** (`Math.round(ip(f,[a,b],[0,20000]))`) with `counter_roll` SFX.
- Key facts appear as **chips/labels with leader lines**, **stamps**, **circled words in red pen**, **underlines that draw** (`strokeDashoffset`), **arrows that draw** along paths, **icons that pop with overshoot**.
- HUDs: gauges, position boards, inventory slots, progress bars, used only when the story has that shape.
- Onomatopoeia (RAT-TAT-TAT, SCATTER!, PING!, BZZT) in yellow/white with ink stroke, tilted ±6°, popping on the exact frame of the action.
- Highlight colour: yellow `#ffd23a`/`#ffcf3a`. Danger: red `#c8302a`. Success: green `#2f9e5b`.

---
## 9. Background music chosen from the script
1. Tag every story ACT with a mood: comedy, newsreel, suspense, chase, epic, triumph, sad, mystery, scifi, lofi, ancient, tension (`scripts/audio/music_moods.py`, previews in `references/music-preview/`).
2. Build a **score**, not a loop: `score.json` = `[{"mood":"newsreel","from":0,"to":4.2},{"mood":"comedy","from":4.4,"to":15.2},…]`, then `python3 music_moods.py score score.json project/public/myvid/music.mp3`.
3. **Silence is a tool**: leave 0.3-0.6 s gaps in the score on freeze frames, record scratches and the biggest punchline.
4. A change of mood = a change of act. Endings get `triumph` (or `sad` for a bittersweet ending), plus a final chord.
5. Mix: music **0.16**, SFX **0.32**, VO **1.0** in Remotion `<Audio volume>`. Master **-14 LUFS, -1 dBTP**.
6. Optional real tracks: if the user supplies licensed music (YouTube Audio Library, Pixabay Music, Epidemic), choose by the same mood map and BPM (comedy 100-120, chase 150-170, suspense 60-80, epic 80-90). Duck it under the VO to the same levels.
7. For a full bespoke score, see `scripts/audio/example_mkaudio_emuwar2.py` (acts: newsreel march → pizzicato → dusk tremolo → silence → oom-pah chase → suspense → anthem sting → bassoon walk → repeated gag phrase → fanfare + projector rattle).

---
## 10. Captions: 6 premium styles (`project/src/captions/Captions.tsx`)
```tsx
import {Captions} from './captions/Captions'; import words from '../public/myvid/words.json';
<Captions words={words} style="punch" keys={['war','emus','jammed']} y={1290} />
```
| # | style | Look | Best for | Example |
|---|---|---|---|---|
| 1 | `punch` | One word, Montserrat 900 uppercase, white + 10 px ink stroke, spring overshoot. KEY words bigger, yellow, tilted -2° | comedy, history, story Shorts (default) | `captions/1-punch.png` |
| 2 | `karaoke` | 3-word line, a coloured pill slides under the spoken word (green; pink for key words) | fast explainers, facts, listicles | `captions/2-karaoke.png` |
| 3 | `chip` | 2-4 word phrase in a dark frosted rounded chip, key word mustard, unspoken words dim, slides up | documentary, poster/vintage, calm | `captions/3-chip.png` |
| 4 | `typewriter` | Courier Prime typing onto a paper strip, key word red + underline, blinking red caret | mystery, documents, investigations, true crime | `captions/4-typewriter.png` |
| 5 | `neon` | Bebas Neue with layered glow, a flicker-on per word, key words hot pink | night, space, sci-fi, tech, gaming | `captions/5-neon.png` |
| 6 | `cinema` | Playfair italic serif, blur-in from soft focus, a gold rule grows under key words | emotional, historical, endings, quotes | `captions/6-cinema.png` |
Rules: the band is **y 1150-1450** (default top 1290); nothing else may be drawn there. One style per video. Key words = nouns and numbers that carry the joke or fact (8-25 per video). Punctuation is stripped except in typewriter/chip. Preview all 6: `npx remotion studio`, then **CaptionShowcase**. The reference video uses a white rounded heavy sans with a thin outline and soft shadow at y≈1350, closest to `punch` with `keys=[]`.

---
## 11. Sound effects: 117 procedural SFX (`scripts/audio/sfx_library.py`)
Listen to all of them: `references/sfx-preview/ALL_SFX_REEL.mp3` (order in `REEL_ORDER.txt`). Regenerate with `python3 sfx_library.py preview out/`.
Categories:
1. **Whoosh/transition**: whoosh, whoosh_fast, whoosh_deep, swish_up/down, reverse_suck, riser, downlifter, film_burn, tape_stop, flash_pop, iris_close
2. **Impacts**: boom, cinematic_hit, thud, punch, slam_door, stamp, body_fall, glass_break, wood_crack, metal_clang, ping, rock_tumble, ground_shake
3. **UI/motion graphics**: pop, pop_low, blip, click, tick, counter_roll, level_up, success_chime, error_buzz, notification, slide_in, underline_draw, map_pin, checkmark, card_flip, glitch
4. **Paper/office/retro**: key_click, typewriter, typewriter_bell, paper_rustle, paper_slide, pencil_scribble, page_turn, projector, record_scratch, camera_shutter, old_radio, telegraph_key, cash_register
5. **Cartoon/comedy**: boing, slide_whistle_up/down, zip_run, bonk, squeak, pop_cork, wobble, stretch, sweat_drop, wink_ding, dizzy_tweets, rimshot, sad_trombone, laugh_crowd, gasp_crowd
6. **Creatures/people**: footstep(s), march, gallop, bird_squawk, bird_chirp, wings_flap, cat_hiss, dog_bark, heartbeat, snore, munch
7. **Machines/vehicles/weapons (non-gory)**: engine, car_horn, tyre_skid, gears, steam_hiss, whirr, electric_zap, spark_crackle, power_down, gun_shot, machine_gun, shell_casing, gun_jam_click, cannon, alarm, siren, creak
8. **Nature**: wind, rain, thunder, water_splash, water_drip, bubbles, fire_crackle, lava_bubble, sand_pour, ocean_waves, crickets, explosion
9. **Magic/sci-fi/space**: shimmer, sparkle, magic_swell, laser, teleport, space_drone, scanner, radar_ping, ufo_wobble, freeze_time

**Spotting rules (MUST):** one SFX per VISIBLE action, placed on that action's frame (`place(bus, stamp(), frame/30)`). The `CATALOG` dict in the file maps actions to sounds. No generic beds (the user hated a "gears" sound used everywhere): `gears()` only when gears are on screen. Footsteps only when feet move on screen. Keep SFX under the VO (bus 0.32). Ambience (wind, crickets) at 20-30% of a hit. A riser ends exactly on the reveal frame.

---
## 12. Mix, master and audio QA
- Remotion: `<Audio src={staticFile('myvid/vo.mp3')} volume={1}/>`, music `0.16`, sfx `0.32`.
- `bash scripts/qa/master.sh <Id> name.mp4` renders, applies `loudnorm=I=-14:TP=-1:LRA=11`, AAC 192k, faststart.
- `bash scripts/qa/qa_audio.sh out/name.mp4 public/myvid/vo.mp3` checks integrated LUFS ≈ -14, peak ≤ -1, and no VO silence > 0.45 s except planned pads.
- Listen-checks: the VO is always intelligible over hits; no SFX lands on a word's consonant; music ducks (gaps) on punchlines.

---
## 13. STILL-FRAME QA LOOP before the final render (MUST)
After the code is written, and again after every fix:
```bash
bash scripts/qa/qa_stills.sh EmuWar2 "10 40 120 170 260 330 470 520 590 625 660 700 790 860 925 970 1100 1220 1300 1335"
```
Choose frames: every scene start+10, every scene middle, every punchline/word cue, every transition midpoint, the first frame and the last frame. The script renders stills at 0.3 scale, builds `qa_out/<Id>/contact.jpg`, and runs `qa_frames.py`, which auto-flags black frames, low contrast, a busy caption band, and near-identical neighbours (static shots).
**Then OPEN the contact sheet and check every still against this list. Fix and re-render the stills until every item passes:**
1. Clarity: can I say who / doing what / to what in 1 second? Are the actor and the target both in frame?
2. No floating heads, props or characters. Feet on the floor, hips on seats, contact shadows present. Props held or resting.
3. Full bodies (or a natural edge crop). Crowds are people.
4. The literal object from the VO is visible and recognisable.
5. Nothing overlaps the caption band y 1150-1450 except captions. Big text sits at y 400-1100 and isn't cut off at the edges.
6. Text doesn't wrap mid-word, overflow or clip. Stamps and labels sit on their paper or objects.
7. Value contrast: the subject separates from the background, and outlines are visible.
8. Composition: the subject is on a third or centred deliberately, not hugging an edge. Nothing important sits under the phone UI (top 380 px, right 140 px).
9. Variety: no two consecutive shots share a framing. Every shot has a camera move.
10. Frames 0-60 have action. The last frame is a designed end card, not a cut-off.
11. Continuity: same costume and colours per character. Day/night matches the script.
12. Transitions mid-way look intentional, not glitchy (check one frame inside each whip/zoom/iris).
13. Non-gory.
Record what you fixed in `design.md` under "QA fixes". Real example: frame 600 (IMG_1634) showed a floating gun with no target, so the scene was redesigned with the gunner behind sandbags, the gun on the bags, and the emus at the dam.

---
## 14. Delivery checklist
- [ ] design.md written; the opening and finale are not in the ledger
- [ ] VO tightened; word cues in comments
- [ ] Every line has a unique device; transitions vary
- [ ] Caption style chosen; key words set
- [ ] Music score by acts with silent beats; SFX spotted per action
- [ ] Still QA loop passed (contact sheet reviewed)
- [ ] Mastered to -14 LUFS; qa_audio passes
- [ ] `examples/devices_used.md` updated
- [ ] Facts in the script are sourced (the Emu War facts came from Wikipedia). Visual homages are not claims

---
## 15. Correction log (everything the user has told us, all MUST)
1. No "basic" stills + text animation. Real animation, motion graphics, 3D-feel, varied scenes.
2. Relevant SFX per action, quieter (music 0.16, SFX 0.32, -14 LUFS). No generic gear/click beds.
3. Remove VO dead air (tighten_vo.py) so it sounds natural.
4. Captions never overlap on-screen text: band y 1150-1450 is reserved, big type from y 400.
5. 3D: ink outlines on all meshes and value contrast so elements don't blend into the background. Light ground, darker objects.
6. 3D: detailed props, individual varied workers or people, textures. It must feel real.
7. Caricature-style characters and environments (Zakariya-like) are welcome. The camera-riding "host" idea was dropped by the user.
8. No disembodied heads; full bodies doing visible actions.
9. Sheets must read as sheets; show the literal object.
10. Crowds are real people.
11. Characters sit and stand properly: grounded, contact shadows, no levitation. 3D props flat on surfaces.
12. The first 1-2 s need a fun, visual action hook.
13. Be maximally creative: every line gets its own device; regenerate as if a rival made v1.
14. Never the same opening in every reel. Read the script first, design.md, devices ledger.
15. Clarity test: the actor, action and target in one frame. Props held or resting (the IMG_1634 fix).
16. Reply language: Roman Urdu or English. No user name in videos unless given.
17. Render on the local machine/sandbox (Colab was tried and abandoned). Keep timing updates short and honest.

---
## 16. References: how to use them
- `references/reference-video/FRAME-BY-FRAME.md` + `frames/sec_001…065.jpg`: the user's chosen style reference, analysed per second (shot, camera, light, acting, lesson). **Study, never copy.**
- `references/our-videos/emuwar-directors-cut-contact.jpg`: the approved director's cut, one frame per device (newsreel, map, loadout, rack focus, freeze, scatter, HUD chase, ruler, typewriter, report, gag, finale). Also `emuwar-frame-*.png` at 0.3 scale.
- `references/our-videos/pyramid-3d-v3-contact.jpg`, `zoom-dive-3d-contact.jpg`: true-3D continuous-camera references (outlines, contrast, workers).
- `references/user-feedback/*.jpg` + FEEDBACK.md: what went wrong, and the rule each created.
- `references/zakariya-2d/`: the 2D vintage-poster style study (risograph, halftone, stamps, typewriter strips) for poster-style videos.
- `captions/*.png`: the 6 caption styles. `references/sfx-preview`, `references/music-preview`: listen before choosing.

---
## 17. Starting a NEW video (template)
```bash
mkdir -p project/public/myvid && nano project/public/myvid/script.txt
bash scripts/audio/make_voice.sh project/public/myvid
cp -r project/src/emu2 project/src/myvid      # use as a scaffold ONLY: replace every scene, keep the Shot/TL/Caption machinery
# edit the scenes, register <Composition id="MyVid" …> in src/Root.tsx, set the duration = last word end + 1.5 s, in frames
python3 scripts/audio/music_moods.py score project/public/myvid/score.json project/public/myvid/music.mp3
python3 my_sfx.py                               # spot the SFX with sfx_library (see example_mkaudio_*.py)
bash scripts/qa/qa_stills.sh MyVid "…frames…"  # LOOK, fix, repeat
bash scripts/qa/master.sh MyVid myvid.mp4
```
Format: 1080×1920, 30 fps, 35-60 s, H.264 + AAC 192k, -14 LUFS.
