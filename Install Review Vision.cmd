@echo off
cd /d "%~dp0"
if not exist .local\ai\runtime\python.exe (
 echo Run Install Local AI.cmd first.
 pause
 exit /b 1
)
.local\ai\runtime\python.exe ai\review_models.py
if errorlevel 1 (
 echo Installation incomplete. Run again to resume.
 pause
 exit /b 1
)
echo Review vision is ready.
pause
