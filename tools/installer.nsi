; The Windows installer. For this user only, so it asks for no administrator password. Films are never kept or removed here.
Unicode true
SetCompressor lzma
!include "MUI2.nsh"
Name "AVEI"
OutFile "${OUT}"
InstallDir "$LOCALAPPDATA\Programs\AVEI"
RequestExecutionLevel user
BrandingText "AVEI ${VERSION}"
!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_FINISHPAGE_RUN "$INSTDIR\AVEI.exe"
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
!define KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\AVEI"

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
  ; the app was called "Film editor" before: take that one away, so there are not two. It keeps the films
  IfFileExists "$LOCALAPPDATA\Programs\Film editor\Uninstall.exe" 0 +2
    ExecWait '"$LOCALAPPDATA\Programs\Film editor\Uninstall.exe" /S'
  SetOutPath "$INSTDIR"
  File "${STAGE}\AVEI.exe"
  File /r "${STAGE}\app"
  File /r "${STAGE}\node"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortcut "$SMPROGRAMS\AVEI.lnk" "$INSTDIR\AVEI.exe"
  WriteRegStr HKCU "${KEY}" "DisplayName" "AVEI"
  WriteRegStr HKCU "${KEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${KEY}" "DisplayIcon" "$INSTDIR\AVEI.exe"
  WriteRegStr HKCU "${KEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegDWORD HKCU "${KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${KEY}" "NoRepair" 1
SectionEnd

Section "Uninstall"
  !insertmacro CloseEditor
  RMDir /r "$INSTDIR\app"
  RMDir /r "$INSTDIR\node"
  Delete "$INSTDIR\AVEI.exe"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
  Delete "$SMPROGRAMS\AVEI.lnk"
  DeleteRegKey HKCU "${KEY}"
SectionEnd
