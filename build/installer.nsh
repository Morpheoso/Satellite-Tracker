; Extra shortcuts made by the installer: "Satellite Tracker Widget" opens straight into widget mode.
!macro customInstall
  CreateShortCut "$DESKTOP\Satellite Tracker Widget.lnk" "$INSTDIR\${APP_EXECUTABLE_FILENAME}" "--widget"
  CreateShortCut "$SMPROGRAMS\Satellite Tracker Widget.lnk" "$INSTDIR\${APP_EXECUTABLE_FILENAME}" "--widget"
!macroend

!macro customUnInstall
  Delete "$DESKTOP\Satellite Tracker Widget.lnk"
  Delete "$SMPROGRAMS\Satellite Tracker Widget.lnk"
!macroend
