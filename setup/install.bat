@echo off
REM HS-Grow-3D: ONE-CLICK INSTALL for Windows. Double-click or run: setup\install.bat
cd /d "%~dp0\.."
where node >nul 2>nul || (echo Installing Node.js LTS... & winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements)
where ffmpeg >nul 2>nul || (echo Installing FFmpeg... & winget install -e --id Gyan.FFmpeg --accept-source-agreements --accept-package-agreements)
where python >nul 2>nul || (echo Installing Python... & winget install -e --id Python.Python.3.12 --accept-source-agreements --accept-package-agreements)
echo If anything was just installed, CLOSE this window and run install.bat again so PATH refreshes.
python -m pip install --upgrade numpy edge-tts
cd project
call npm install --no-fund --no-audit
call npx remotion browser ensure
if not exist ..\qa_out mkdir ..\qa_out
call npx remotion still src/index.ts CaptionShowcase ..\qa_out\install_test.png --frame=31 --scale=0.4
echo INSTALL OK. Preview: cd project ^&^& npm run studio
pause
