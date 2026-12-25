; The Windows installer. For this user only, so it asks for no administrator password. Films are never kept or removed here.
Unicode true
SetCompressor lzma
!include "MUI2.nsh"
Name "Film editor"
OutFile "${OUT}"
InstallDir "$LOCALAPPDATA\Programs\Film editor"
RequestExecutionLevel user
BrandingText "Film editor ${VERSION}"
!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_FINISHPAGE_RUN "$INSTDIR\Film editor.exe"
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
!define KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\Film editor"

!macro CloseEditor
  nsExec::Exec `powershell -NoProfile -Command "Get-CimInstance Win32_Process -Filter \"Name='node.exe'\" | Where-Object { $$_.ExecutablePath -eq '$INSTDIR\node\node.exe' } | ForEach-Object { Stop-Process -Id $$_.ProcessId -Force }"`
  Pop $0
!macroend

Section
  !insertmacro CloseEditor
  RMDir /r "$INSTDIR\app\app"
  RMDir /r "$INSTDIR\app\server"
  RMDir /r "$INSTDIR\app\edit"
  RMDir /r "$INSTDIR\app\presets"
  RMDir /r "$INSTDIR\app\vendor"
  RMDir /r "$INSTDIR\node"
  SetOutPath "$INSTDIR"
  File "${STAGE}\Film editor.exe"
  File /r "${STAGE}\app"
  File /r "${STAGE}\node"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortcut "$SMPROGRAMS\Film editor.lnk" "$INSTDIR\Film editor.exe"
  WriteRegStr HKCU "${KEY}" "DisplayName" "Film editor"
  WriteRegStr HKCU "${KEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${KEY}" "DisplayIcon" "$INSTDIR\Film editor.exe"
  WriteRegStr HKCU "${KEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegDWORD HKCU "${KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${KEY}" "NoRepair" 1
SectionEnd

Section "Uninstall"
  !insertmacro CloseEditor
  RMDir /r "$INSTDIR\app"
  RMDir /r "$INSTDIR\node"
  Delete "$INSTDIR\Film editor.exe"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
  Delete "$SMPROGRAMS\Film editor.lnk"
  DeleteRegKey HKCU "${KEY}"
SectionEnd
