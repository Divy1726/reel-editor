@echo off
setlocal
cd /d "%~dp0"
echo Installing ReelForge Local AI for Windows x64. Keep this window open.
echo Downloads approximately 3.5 GB. Allow 7 GB of free space.
where node >nul 2>&1 || goto node
where python >nul 2>&1 || goto python
python -c "import sys;assert sys.version_info >= (3,11)" || goto python
if not exist ".local\ai" mkdir ".local\ai"
if not exist ".local\ai\runtime\python.exe" (
  curl.exe -fsSL --retry 5 --retry-all-errors https://www.python.org/ftp/python/3.12.10/python-3.12.10-embed-amd64.zip -o .local\ai\python.zip || goto error
  python -c "import hashlib; assert hashlib.file_digest(open('.local/ai/python.zip','rb'),'sha256').hexdigest()=='4acbed6dd1c744b0376e3b1cf57ce906f9dc9e95e68824584c8099a63025a3c3'" || goto error
  python -m zipfile -e .local\ai\python.zip .local\ai\runtime || goto error
)
findstr /L /C:"../libs" .local\ai\runtime\python312._pth >nul || echo ../libs>>.local\ai\runtime\python312._pth
.local\ai\runtime\python.exe -c "import faster_whisper" >nul 2>&1
if errorlevel 1 (
  python -m pip install --disable-pip-version-check --only-binary=:all: --target .local/ai/libs --python-version 3.12 --no-compile --timeout 90 --retries 6 faster-whisper==1.2.1 || goto error
)
.local\ai\runtime\python.exe -c "import faster_whisper;print('Whisper runtime ready')" || goto error
if not exist ".local\ai\node_modules\@node-llama-cpp\win-x64\package.json" call npm.cmd install --prefix .local/ai --ignore-scripts --omit=optional --no-audit --no-fund node-llama-cpp@3.22.4 @node-llama-cpp/win-x64@3.22.4 || goto error
echo {"lines":[{"text":"Ready."}],"assets":[]}| node ai/director.mjs --check || goto error
.local\ai\runtime\python.exe -c "import cv2;from pathlib import Path;assert Path('.local/ai/libs/rapidocr_onnxruntime/models/ch_PP-OCRv4_rec_infer.onnx').is_file()" >nul 2>&1
if errorlevel 1 (
  python -m pip install --disable-pip-version-check --only-binary=:all: --target .local/ai/libs --python-version 3.12 --no-compile --timeout 90 --retries 6 --no-deps opencv-python-headless==4.12.0.88 rapidocr-onnxruntime==1.4.4 || goto error
)
python ai/models.py || goto error
echo Local AI ready. Open Start ReelForge.cmd.
if not "%1"=="--quiet" pause
exit /b 0
:node
echo Install Node.js 24 first.
goto error
:python
echo Install Python 3.11 or later with pip and add python to your PATH.
:error
echo Setup incomplete. Fix the error above and reopen this installer to resume.
if not "%1"=="--quiet" pause
exit /b 1
