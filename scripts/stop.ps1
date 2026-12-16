# 停止由 start.ps1 启动的 DSH 安全中心服务（Windows PowerShell 5.1 兼容）
$ErrorActionPreference = 'Stop'

function Resolve-UserPath([string]$p) {
  if ([string]::IsNullOrWhiteSpace($p)) { return $null }
  if ($p -eq '~') { return $env:USERPROFILE }
  if ($p.StartsWith('~/') -or $p.StartsWith('~\')) { $p = Join-Path $env:USERPROFILE $p.Substring(2) }
  if (-not [IO.Path]::IsPathRooted($p)) { $p = Join-Path (Get-Location).Path $p }
  return [IO.Path]::GetFullPath($p)
}

function Get-DataDir {
  if ($env:SAFETY_DATA_DIR) { return (Resolve-UserPath $env:SAFETY_DATA_DIR) }
  if ($env:LOCALAPPDATA) { return (Join-Path $env:LOCALAPPDATA 'dsh-safety-center') }
  return (Join-Path $env:USERPROFILE '.dsh\safety\center')
}

function Get-Health([int]$port) {
  $response = $null
  $reader = $null
  try {
    $request = [System.Net.WebRequest]::Create("http://127.0.0.1:$port/api/health")
    $request.Timeout = 1500
    $request.Proxy = $null
    $response = $request.GetResponse()
    $reader = New-Object System.IO.StreamReader($response.GetResponseStream())
    return (($reader.ReadToEnd()) | ConvertFrom-Json)
  } catch {
    return $null
  } finally {
    if ($reader) { $reader.Close() }
    if ($response) { $response.Close() }
  }
}

try {
  $dataDir = Get-DataDir
  $statePath = Join-Path $dataDir 'last-start.json'
  if (-not (Test-Path -LiteralPath $statePath)) {
    Write-Host "[安全中心] 没有找到这次启动的记录：$statePath"
    exit 0
  }
  $state = Get-Content -LiteralPath $statePath -Raw | ConvertFrom-Json
  $targetPid = [int]$state.pid
  $port = [int]$state.port
  if ($targetPid -le 0) {
    Write-Host "[安全中心] 启动记录里的 PID 无效。"
    exit 1
  }

  $verified = $false
  $health = Get-Health $port
  if ($health -and $health.service -eq 'dsh-safety-center' -and ([int]$health.pid -eq $targetPid)) {
    $verified = $true
  } else {
    $proc = Get-CimInstance Win32_Process -Filter "ProcessId = $targetPid" -ErrorAction SilentlyContinue
    if ($proc -and (([string]$proc.CommandLine) -match 'adapters[\\/]server\.mjs')) {
      $verified = $true
    }
  }

  if (-not $verified) {
    Write-Host "[安全中心] 记录的进程 $targetPid 已经不在，清理启动记录。"
    Remove-Item -LiteralPath $statePath -Force -ErrorAction SilentlyContinue
    exit 0
  }

  Stop-Process -Id $targetPid -Force -ErrorAction SilentlyContinue
  Start-Sleep -Milliseconds 400
  if (Get-Process -Id $targetPid -ErrorAction SilentlyContinue) {
    Write-Host "[安全中心] 停止失败：进程 $targetPid 仍在运行。" -ForegroundColor Red
    exit 1
  }
  Remove-Item -LiteralPath $statePath -Force -ErrorAction SilentlyContinue
  Write-Host "[安全中心] 已停止（PID $targetPid，端口 $port）。"
  exit 0
} catch {
  Write-Host "[安全中心] 停止失败：$($_.Exception.Message)" -ForegroundColor Red
  exit 1
}
