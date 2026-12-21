@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Install Node.js 24, then open ReelForge again.
  pause
  exit /b 1
)
node -e "fetch('http://127.0.0.1:5173/',{signal:AbortSignal.timeout(1500)}).then(r=>r.text()).then(html=>process.exit(html.includes('ReelForge')?0:1)).catch(()=>process.exit(1))"
if not errorlevel 1 (
  start "" "http://127.0.0.1:5173/"
  exit /b 0
)
if not exist "node_modules\.bin\vite.cmd" (
  call npm.cmd ci --no-fund --no-audit
  if errorlevel 1 (
    pause
    exit /b 1
  )
)
echo Starting ReelForge. Leave this window open while editing.
echo Double-click Stop ReelForge.cmd to stop ReelForge and local AI.
call npm.cmd run dev -- --open
if errorlevel 1 pause

