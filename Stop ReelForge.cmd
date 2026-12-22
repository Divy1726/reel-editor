@echo off
setlocal
cd /d "%~dp0"
node ai\stop.mjs
if errorlevel 1 (
  echo Please close the ReelForge launcher with Ctrl+C if it is still open.
  pause
  exit /b 1
)
exit /b 0
