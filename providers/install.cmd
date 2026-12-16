@echo off
setlocal
set "HERE=%~dp0"
for %%P in ("dsh-rescue-guard@0.9.2" "dsh-plugin-health@3.4.0" "dsh-plugin-healthcheck@0.3.2" "dsh-doctor@0.4.3" "dsh-plugin-diagnose@0.2.11" "dsh-compat-guardian@0.2.1" "dsh-plugin-ops@0.21.5" "dsh-fix@0.2.0" "dsh-git-backup@0.1.5") do (
  for /f "tokens=1 delims=@" %%N in ("%%~P") do (
    echo == %%~P
    if not exist "%HERE%%%N\package.json" npm init -y --prefix "%HERE%%%N" >nul 2>&1
    call npm i "%%~P" --prefix "%HERE%%%N" --no-audit --no-fund
  )
)
echo done.
