; "AVEI.exe": starts the editor without a black window
Unicode true
Name "AVEI"
OutFile "${OUT}"
Icon "icon.ico"
RequestExecutionLevel user
SilentInstall silent
Section
  SetOutPath "$EXEDIR\app"
  ExecShell "" "$EXEDIR\node\node.exe" '"$EXEDIR\app\avei.mjs" open' SW_HIDE
SectionEnd
