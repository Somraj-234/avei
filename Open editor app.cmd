@echo off
cd /d "%~dp0"
if not "%1"=="run" (
  start "Film editor" /min cmd /c ""%~f0" run"
  exit /b
)
set EDITOR_CMD=1
:start
node film-editor.mjs open --stay
if %errorlevel%==75 (
  set EDITOR_AGAIN=1
  goto start
)
if not %errorlevel%==0 pause
