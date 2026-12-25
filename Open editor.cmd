@echo off
cd /d "%~dp0"
set EDITOR_CMD=1
:start
node film-editor.mjs open --stay --browser
if %errorlevel%==75 (
  set EDITOR_AGAIN=1
  goto start
)
pause
