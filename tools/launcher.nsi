; "Film editor.exe": starts the editor without a black window
Unicode true
Name "Film editor"
OutFile "${OUT}"
Icon "icon.ico"
RequestExecutionLevel user
SilentInstall silent
Section
  SetOutPath "$EXEDIR\app"
  ExecShell "" "$EXEDIR\node\node.exe" '"$EXEDIR\app\film-editor.mjs" open' SW_HIDE
SectionEnd
