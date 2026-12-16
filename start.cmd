@echo off
setlocal
chcp 65001 >nul 2>nul
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\start.ps1" %*
set "RC=%ERRORLEVEL%"
if not "%RC%"=="0" (
  echo.
  echo [DSH Safety Center] startup failed ^(exit %RC%^). Logs: "%LOCALAPPDATA%\dsh-safety-center\logs"
  if not defined SAFETY_NO_PAUSE pause
)
exit /b %RC%
