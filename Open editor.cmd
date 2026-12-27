@echo off
cd /d "%~dp0"
set EDITOR_CMD=1
:start
node avei.mjs open --stay --browser
if %errorlevel%==75 (
  set EDITOR_AGAIN=1
  goto start
)
pause
