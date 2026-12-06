#!/usr/bin/env bash
# HS-Grow-3D: ONE-COMMAND INSTALL (macOS / Linux / Colab / WSL)
#   bash setup/install.sh
# Installs: Node 20 (if missing), FFmpeg, Python deps (numpy, edge-tts), Remotion 4 + Three.js + React Three Fiber,
# Google Fonts loader, then renders one test still to prove everything works.
set -e
cd "$(dirname "$0")/.."
echo "== 1/5 Node.js =="
if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 18 ]; then
  echo "Installing Node 20 via nvm..."
  curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
  export NVM_DIR="$HOME/.nvm"; . "$NVM_DIR/nvm.sh"; nvm install 20; nvm use 20
fi
node -v
echo "== 2/5 FFmpeg =="
if ! command -v ffmpeg >/dev/null; then
  if command -v brew >/dev/null; then brew install ffmpeg
  elif command -v apt-get >/dev/null; then (sudo apt-get update && sudo apt-get install -y ffmpeg) || (apt-get update && apt-get install -y ffmpeg)
  else echo "Please install ffmpeg manually: https://ffmpeg.org/download.html"; exit 1; fi
fi
ffmpeg -version | head -1
echo "== 3/5 Python deps =="
python3 -m pip install --upgrade numpy edge-tts >/dev/null && echo "numpy + edge-tts ok"
echo "== 4/5 Remotion + Three.js =="
cd project && npm install --no-fund --no-audit
# Remotion downloads its own headless Chrome on first render.
npx remotion browser ensure || true
echo "== 5/5 Test still =="
mkdir -p ../qa_out && npx remotion still src/index.ts CaptionShowcase ../qa_out/install_test.png --frame=31 --scale=0.4
echo "INSTALL OK -> qa_out/install_test.png. Open 'npm run studio' (inside project/) to preview videos live."
