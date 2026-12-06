# HS-Grow-3D-Skill

A complete, self-contained system for making premium 9:16 story Shorts (YouTube Shorts, Reels, TikTok) from code with **Remotion + React + Three.js**.

Format: 1080×1920, 30 fps, 35–60 s, H.264 + AAC, mastered to -14 LUFS.

## What is inside

- **SKILL.md** — the full guide. Read it top to bottom. It covers the script-first pipeline, design rules, camera language, captions, music, SFX and the mandatory still-frame QA loop.
- **project/** — runnable Remotion project (`npm run studio`)
  - 5 compositions: `EmuWar2`, `EmuWar`, `SunWire`, `PyramidBuild`, `CaptionShowcase`
  - 4 ready videos with voiceover, music, SFX and word timings in `project/public/`
  - Core kits: 2D toon characters (`src/sunwire/toon.tsx`), Three.js scenes (`src/sunwire/three.tsx`, `src/pyramid/`), 6 caption styles (`src/captions/Captions.tsx`)
- **scripts/audio/** — free Edge TTS voiceover (`tts.py`), dead-air removal (`tighten_vo.py`), dramatic pads (`pad_vo.py`), 117 procedural SFX (`sfx_library.py`), 12 mood-based music beds (`music_moods.py`)
- **scripts/qa/** — still-frame QA (`qa_stills.sh`, `qa_frames.py`), audio QA (`qa_audio.sh`), render + master to -14 LUFS (`master.sh`)
- **captions/** — PNG examples of all 6 caption styles: punch, karaoke, chip, typewriter, neon, cinema
- **references/** — style reference (65 frames + frame-by-frame analysis), approved videos, user-feedback rules, SFX reel and music previews
- **examples/** — design example, devices ledger (openings/finales never repeat), script example
- **setup/** — one-command install for Linux/macOS/WSL (`install.sh`), Windows (`install.bat`), Colab (`colab_install.txt`)

## Quick start

```bash
bash setup/install.sh
cd project && npm run studio
```

Render 2D/mixed:

```bash
npx remotion render src/index.ts EmuWar2 out.mp4 --concurrency=2
```

Render 3D (needs WebGL / SwiftShader):

```bash
npx remotion render src/index.ts PyramidBuild out.mp4 --gl=swangle --concurrency=2
```

## Pipeline

1. Read the script, write `design.md` — no code before the design
2. Voiceover → `make_voice.sh`
3. Timeline: map every line to a scene from `words.json`
4. Build scenes with the kits
5. Captions: pick 1 of the 6 styles
6. Music score by act + SFX spotted per action
7. **Still-frame QA loop — must not skip**
8. Final render + master to -14 LUFS

Version 1.0 (2026-11-15)
