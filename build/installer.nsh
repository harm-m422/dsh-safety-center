; Use the Windows XP-era SimSun (Song) face for the installer UI and the
; license page. The license text itself must also be UTF-8 with a BOM:
; NSIS reads a BOM-less license file as ANSI, which turns Chinese into
; mojibake (for example 安全 -> 瀹夊叏) regardless of the selected font.
!include "WinMessages.nsh"

SetFont "SimSun" 9

; The MUI license page uses a RichEdit control; set its face explicitly too.
; This is installer-only: defining it for the uninstaller would make its
; welcome page try to call a non-un.* function from an uninstall section.
!ifndef BUILD_UNINSTALLER
  !define MUI_PAGE_CUSTOMFUNCTION_SHOW SetLicenseFont

  !macro customHeader
    Function SetLicenseFont
      FindWindow $0 "#32770" "" $HWNDPARENT
      CreateFont $1 "SimSun" 9
      GetDlgItem $0 $0 1000
      SendMessage $0 ${WM_SETFONT} $1 1
    FunctionEnd
  !macroend
!endif
