@echo off
setlocal
cd /d "%~dp0"
if not exist .local\ai\runtime\python.exe (
  echo Run Install Local AI.cmd first.
  pause
  exit /b 1
)
.local\ai\runtime\python.exe ai\install_gpu.py
if errorlevel 1 (
  echo Setup incomplete. CPU mode is still available.
  pause
  exit /b 1
)
echo Restart ReelForge. Open AI Studio Settings to benchmark the GPU.
pause
