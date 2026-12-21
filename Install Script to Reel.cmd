@echo off
setlocal
cd /d "%~dp0"
set "UV_CACHE_DIR=%CD%\.local\uv-cache"
set "UV_PYTHON_INSTALL_DIR=%CD%\.local\py"
set "UV_HTTP_TIMEOUT=150"
set "UV_SYSTEM_CERTS=true"
set "UV=.local\uv\bin\uv.exe"
set "V=.local\ai\speech\venv"
set "P=%V%\Scripts\python.exe"
if not exist "%UV%" python -m pip install --target .local\uv uv==0.14.0 || goto fail
if not exist "%P%" "%UV%" venv --managed-python --python 3.12 "%V%" || goto fail
if exist ".local\ai\speech\ready" (
  "%P%" ai\speech.py --check && goto ready
)
"%UV%" pip install --python "%P%" --no-deps chatterbox-tts==0.1.7 || goto fail
"%UV%" pip install --python "%P%" -r ai\turbo.txt || goto fail
python ai\speech_models.py || goto fail
"%P%" ai\speech.py --check || goto fail
:ready
python ai\install_mouth.py || echo Optional lip sync unavailable. Using voice and word timing.
echo English Turbo is ready.
if "%~1"=="" pause
exit /b 0
:fail
echo Setup incomplete. Run this file again to resume.
if "%~1"=="" pause
exit /b 1
