# DSH 安全中心 · Windows 启动器（兼容 Windows PowerShell 5.1）
# 不依赖 PATH 里的 node：优先使用 DSH 桌面版自带的 Node，其次系统 node。
$ErrorActionPreference = 'Stop'
$script:ArgList = @($args)
$packageRoot = Split-Path -Parent $PSScriptRoot
$versionFile = Join-Path $packageRoot 'VERSION'
$CenterVersion = '0.4.3'
if (Test-Path -LiteralPath $versionFile) {
  $versionText = ([IO.File]::ReadAllText($versionFile)).Trim().TrimStart([char]0xFEFF)
  if ($versionText) { $CenterVersion = $versionText }
}

function Has-Flag([string]$name) {
  return [Array]::IndexOf($script:ArgList, $name) -ge 0
}

function Get-ArgValue([string]$name) {
  $i = [Array]::IndexOf($script:ArgList, $name)
  if ($i -ge 0 -and $i + 1 -lt $script:ArgList.Count) { return [string]$script:ArgList[$i + 1] }
  return $null
}

function Show-Usage {
  Write-Host @"
DSH 安全中心启动器

用法：
  start.cmd [选项]

选项：
  --home <dir>          DSH_HOME（默认环境变量 DSH_HOME 或 %USERPROFILE%\.dsh）
  --profile <name>      要体检的 profile（默认 desktop / web 自动探测）
  --port <n>            本地端口（默认 8766；被占用时自动换下一个空闲端口）
  --no-open             只启动服务，不打开窗口
  --foreground          前台运行（调试用）
  --default-browser     用系统默认浏览器，不用 Edge/Chrome 独立窗口
  --stop                停止已经启动的安全中心
  --help                显示本帮助
"@
}

function Resolve-UserPath([string]$p) {
  if ([string]::IsNullOrWhiteSpace($p)) { return $null }
  if ($p -eq '~') { return $env:USERPROFILE }
  if ($p.StartsWith('~/') -or $p.StartsWith('~\')) { $p = Join-Path $env:USERPROFILE $p.Substring(2) }
  if (-not [IO.Path]::IsPathRooted($p)) { $p = Join-Path (Get-Location).Path $p }
  return [IO.Path]::GetFullPath($p)
}

function Find-ProfileDir([string]$root, [string]$name) {
  $dir = Join-Path (Join-Path $root 'profiles') $name
  if (-not (Test-Path -LiteralPath $dir)) { return $false }
  return ((Test-Path -LiteralPath (Join-Path $dir 'package.json')) -or (Test-Path -LiteralPath (Join-Path $dir 'cordis.yml')) -or (Test-Path -LiteralPath (Join-Path $dir 'cordis.patch.yml')))
}

function Get-Profiles([string]$root) {
  $profilesDir = Join-Path $root 'profiles'
  $out = @()
  if (Test-Path -LiteralPath $profilesDir) {
    $out = @(Get-ChildItem -LiteralPath $profilesDir -Directory -ErrorAction SilentlyContinue | ForEach-Object { $_.Name } | Sort-Object)
  }
  return $out
}

function Find-DshDesktop {
  $candidates = New-Object System.Collections.Generic.List[string]
  if ($env:DSH_DESKTOP_DIR) { $candidates.Add($env:DSH_DESKTOP_DIR) }
  if ($env:DSH_INSTALL_DIR) { $candidates.Add($env:DSH_INSTALL_DIR) }
  if ($env:LOCALAPPDATA) { $candidates.Add((Join-Path $env:LOCALAPPDATA 'Programs\DeepSeek Harness')) }
  if ($env:ProgramFiles) { $candidates.Add((Join-Path $env:ProgramFiles 'DeepSeek Harness')) }
  $pf86 = [Environment]::GetEnvironmentVariable('ProgramFiles(x86)')
  if ($pf86) { $candidates.Add((Join-Path $pf86 'DeepSeek Harness')) }

  foreach ($candidate in $candidates) {
    try { $candidate = [IO.Path]::GetFullPath($candidate) } catch { continue }
    $resources = $null
    if (Test-Path -LiteralPath (Join-Path $candidate 'resources\app.asar')) {
      $resources = Join-Path $candidate 'resources'
    } elseif (Test-Path -LiteralPath (Join-Path $candidate 'app.asar')) {
      $resources = $candidate
    }
    if (-not $resources) { continue }

    $appRoot = Split-Path -Parent $resources
    $exe = $null
    $preferred = Join-Path $appRoot 'DeepSeek Harness.exe'
    if (Test-Path -LiteralPath $preferred) {
      $exe = $preferred
    } else {
      $exe = Get-ChildItem -LiteralPath $appRoot -Filter '*.exe' -File -ErrorAction SilentlyContinue |
        Where-Object { $_.Name -notlike 'Uninstall*' } |
        Select-Object -First 1 -ExpandProperty FullName
    }

    $node = $null
    $runtimeRoot = Join-Path $resources 'runtime'
    if (Test-Path -LiteralPath $runtimeRoot) {
      $node = Get-ChildItem -LiteralPath $runtimeRoot -Directory -ErrorAction SilentlyContinue | ForEach-Object {
        $p = Join-Path $_.FullName 'dependencies\node\bin\node.exe'
        if (Test-Path -LiteralPath $p) { Get-Item -LiteralPath $p }
      } | Sort-Object LastWriteTime -Descending | Select-Object -First 1 -ExpandProperty FullName
    }
    return @{ Root = $appRoot; Resources = $resources; Electron = $exe; Node = $node }
  }
  return $null
}

function Get-FreePort([int]$start) {
  if ($start -lt 1) { $start = 8766 }
  for ($p = $start; $p -le [Math]::Min($start + 40, 65535); $p++) {
    $listener = $null
    try {
      $listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $p)
      $listener.Start()
      return $p
    } catch {
      # occupied, try next
    } finally {
      if ($listener) { try { $listener.Stop() } catch { } }
    }
  }
  throw "找不到可用端口（从 $start 开始的 40 个端口都被占用）"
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
    $text = $reader.ReadToEnd()
    return ($text | ConvertFrom-Json)
  } catch {
    return $null
  } finally {
    if ($reader) { $reader.Close() }
    if ($response) { $response.Close() }
  }
}

function Get-DataDir {
  if ($env:SAFETY_DATA_DIR) { return (Resolve-UserPath $env:SAFETY_DATA_DIR) }
  if ($env:LOCALAPPDATA) { return (Join-Path $env:LOCALAPPDATA 'dsh-safety-center') }
  return (Join-Path $env:USERPROFILE '.dsh\safety\center')
}

function Test-CenterProcess([int]$processId) {
  try {
    $proc = Get-CimInstance Win32_Process -Filter "ProcessId = $processId" -ErrorAction SilentlyContinue
    return [bool]($proc -and (([string]$proc.CommandLine) -match 'adapters[\\/]server\.mjs'))
  } catch {
    return $false
  }
}

function Write-StateFile([string]$dataDir, $state) {
  if (-not (Test-Path -LiteralPath $dataDir)) { New-Item -ItemType Directory -Path $dataDir -Force | Out-Null }
  $json = $state | ConvertTo-Json -Depth 5
  $path = Join-Path $dataDir 'last-start.json'
  $utf8 = New-Object System.Text.UTF8Encoding($false)
  [IO.File]::WriteAllText($path, $json, $utf8)
}

function Same-Path([string]$a, [string]$b) {
  if (-not $a -or -not $b) { return $false }
  try {
    $fa = [IO.Path]::GetFullPath($a)
    $fb = [IO.Path]::GetFullPath($b)
    return [string]::Equals($fa.TrimEnd('\', '/'), $fb.TrimEnd('\', '/'), [StringComparison]::OrdinalIgnoreCase)
  } catch {
    return ($a -ieq $b)
  }
}

function Open-Center([int]$port, [bool]$useDefaultBrowser) {
  $url = "http://127.0.0.1:$port/"
  if (-not $useDefaultBrowser) {
    $browser = $null
    $candidates = @()
    if ($env:ProgramFiles) { $candidates += (Join-Path $env:ProgramFiles 'Microsoft\Edge\Application\msedge.exe') }
    $pf86 = [Environment]::GetEnvironmentVariable('ProgramFiles(x86)')
    if ($pf86) { $candidates += (Join-Path $pf86 'Microsoft\Edge\Application\msedge.exe') }
    if ($env:LOCALAPPDATA) { $candidates += (Join-Path $env:LOCALAPPDATA 'Microsoft\Edge\Application\msedge.exe') }
    if ($env:ProgramFiles) { $candidates += (Join-Path $env:ProgramFiles 'Google\Chrome\Application\chrome.exe') }
    if ($pf86) { $candidates += (Join-Path $pf86 'Google\Chrome\Application\chrome.exe') }
    if ($env:LOCALAPPDATA) { $candidates += (Join-Path $env:LOCALAPPDATA 'Google\Chrome\Application\chrome.exe') }
    foreach ($c in $candidates) { if (Test-Path -LiteralPath $c) { $browser = $c; break } }
    if ($browser) {
      Start-Process -FilePath $browser -ArgumentList @("--app=$url", '--window-size=1280,860') | Out-Null
      return
    }
  }
  Start-Process $url | Out-Null
}

try {
  if (Has-Flag '--help' -or Has-Flag '-h') { Show-Usage; exit 0 }
  if (Has-Flag '--stop') {
    & (Join-Path $PSScriptRoot 'stop.ps1')
    exit $LASTEXITCODE
  }

  $root = Split-Path -Parent $PSScriptRoot
  $serverScript = Join-Path $root 'adapters\server.mjs'
  if (-not (Test-Path -LiteralPath $serverScript)) { throw "找不到服务脚本：$serverScript" }

  # ── 运行时：DSH 自带 Node → 系统 Node → DSH Electron（as node） ──
  $desktop = Find-DshDesktop
  $node = $null
  if ($env:DSH_SAFETY_NODE -and (Test-Path -LiteralPath $env:DSH_SAFETY_NODE)) {
    $node = $env:DSH_SAFETY_NODE
  } elseif ($desktop -and $desktop.Node) {
    $node = $desktop.Node
  } else {
    $cmd = Get-Command node.exe -ErrorAction SilentlyContinue
    if ($cmd) { $node = $cmd.Source }
    if (-not $node -and $env:ProgramFiles) {
      $p = Join-Path $env:ProgramFiles 'nodejs\node.exe'
      if (Test-Path -LiteralPath $p) { $node = $p }
    }
    if (-not $node -and $env:LOCALAPPDATA) {
      $p = Join-Path $env:LOCALAPPDATA 'Programs\nodejs\node.exe'
      if (Test-Path -LiteralPath $p) { $node = $p }
    }
    if (-not $node -and $desktop -and $desktop.Electron) { $node = $desktop.Electron }
  }
  if (-not $node) {
    throw "找不到 Node 运行时。请安装 DSH 桌面版，或安装 Node.js 20+，或设置 DSH_SAFETY_NODE 指向 node.exe。"
  }

  $nodeLeaf = [IO.Path]::GetFileName($node)
  $isElectronRuntime = ($nodeLeaf -match 'DeepSeek\s*Harness') -or ($nodeLeaf -match '^electron')
  if ($isElectronRuntime) { $env:ELECTRON_RUN_AS_NODE = '1' }
  try {
    $versionText = (& $node --version 2>$null | Select-Object -First 1)
  } catch {
    $versionText = ''
  }
  if ($versionText) {
    $m = [regex]::Match([string]$versionText, 'v(\d+)\.')
    if ($m.Success -and [int]$m.Groups[1].Value -lt 20) {
      Write-Host "[安全中心] 警告：Node $versionText 低于 20，部分 provider 可能不可用。" -ForegroundColor Yellow
    }
  }

  # ── DSH_HOME / profile ──
  $homeArg = Get-ArgValue '--home'
  if ($homeArg) {
    $HomeDir = Resolve-UserPath $homeArg
  } elseif ($env:DSH_HOME) {
    $HomeDir = Resolve-UserPath $env:DSH_HOME
  } else {
    $HomeDir = Join-Path $env:USERPROFILE '.dsh'
  }
  if (-not (Test-Path -LiteralPath $HomeDir)) {
    Write-Host "[安全中心] 警告：DSH_HOME 不存在：$HomeDir（仍会启动，但体检可能全部失败）" -ForegroundColor Yellow
  }

  $profileArg = Get-ArgValue '--profile'
  $ProfileName = $null
  if ($profileArg) {
    if (-not (Find-ProfileDir $HomeDir $profileArg)) { throw "指定的 profile 不存在：$HomeDir\profiles\$profileArg" }
    $ProfileName = $profileArg
  } else {
    if ($env:DSH_PROFILE -and (Find-ProfileDir $HomeDir $env:DSH_PROFILE)) {
      $ProfileName = $env:DSH_PROFILE
    } else {
      foreach ($candidate in @('desktop', 'web', 'lab')) {
        if (Find-ProfileDir $HomeDir $candidate) { $ProfileName = $candidate; break }
      }
      if (-not $ProfileName) {
        foreach ($candidate in (Get-Profiles $HomeDir)) {
          if (Find-ProfileDir $HomeDir $candidate) { $ProfileName = $candidate; break }
        }
      }
      if (-not $ProfileName) { $ProfileName = 'web' }
    }
  }

  $env:DSH_HOME = $HomeDir
  $env:DSH_PROFILE = $ProfileName
  if ($desktop -and $desktop.Electron -and -not $env:DSH_SAFETY_ELECTRON) {
    $env:DSH_SAFETY_ELECTRON = $desktop.Electron
  }
  if (-not $env:NODE_EXTRA_CA_CERTS) {
    $ca = Join-Path $HomeDir 'kaspersky-ca.pem'
    if (Test-Path -LiteralPath $ca) { $env:NODE_EXTRA_CA_CERTS = $ca }
  }
  $useDefaultBrowser = (Has-Flag '--default-browser') -or ($env:SAFETY_BROWSER -eq 'default')

  # ── 端口 ──
  $portArg = Get-ArgValue '--port'
  if ($portArg) { $requestedPort = [int]$portArg }
  elseif ($env:SAFETY_PORT) { $requestedPort = [int]$env:SAFETY_PORT }
  else { $requestedPort = 8766 }
  if ($requestedPort -lt 1 -or $requestedPort -gt 65535) { $requestedPort = 8766 }

  $port = $null
  $portNote = $null
  $existing = Get-Health $requestedPort
  if ($existing -and $existing.service -eq 'dsh-safety-center') {
    if ((Same-Path $existing.home $HomeDir) -and ($existing.profile -eq $ProfileName)) {
      $oldVersion = [string]$existing.version
      if ($oldVersion -eq $CenterVersion) {
        if (-not (Has-Flag '--no-open')) { Open-Center $requestedPort $useDefaultBrowser }
        Write-Host "[安全中心] 已在运行：http://127.0.0.1:$requestedPort/（版本 $CenterVersion，home=$HomeDir profile=$ProfileName）"
        exit 0
      }
      # 同一个 home/profile 上跑的是另一个版本：优先替换，避免用户打开旧界面。
      $oldPid = 0
      try { $oldPid = [int]$existing.pid } catch { $oldPid = 0 }
      $stopped = $false
      if ($oldPid -gt 0 -and (Test-CenterProcess $oldPid)) {
        try {
          Stop-Process -Id $oldPid -Force -ErrorAction Stop
          Start-Sleep -Milliseconds 500
          $stopped = $true
          Write-Host "[安全中心] 已停止旧版本 $oldVersion（PID $oldPid），改用 $CenterVersion。" -ForegroundColor Yellow
        } catch {
          $stopped = $false
        }
      }
      if ($stopped) {
        $port = Get-FreePort $requestedPort
        if ($port -ne $requestedPort) { $portNote = "旧端口 $requestedPort 尚未释放，改用 $port" }
      } else {
        $port = Get-FreePort ($requestedPort + 1)
        $portNote = "端口 $requestedPort 上是旧版本 $oldVersion，无法自动停止；改用 $port"
      }
    } else {
      $port = Get-FreePort ($requestedPort + 1)
      $portNote = "端口 $requestedPort 已被另一个安全中心实例（profile=$($existing.profile)）占用，改用 $port"
    }
  } else {
    $port = Get-FreePort $requestedPort
    if ($port -ne $requestedPort) { $portNote = "端口 $requestedPort 已被占用，改用 $port" }
  }
  if ($portNote) { Write-Host "[安全中心] $portNote" -ForegroundColor Yellow }

  if (Has-Flag '--foreground') {
    & $node $serverScript --home $HomeDir --profile $ProfileName --port $port
    exit $LASTEXITCODE
  }

  # ── 启动服务 ──
  $dataDir = Get-DataDir
  $logDir = Join-Path $dataDir 'logs'
  if (-not (Test-Path -LiteralPath $logDir)) { New-Item -ItemType Directory -Path $logDir -Force | Out-Null }
  $outLog = Join-Path $logDir 'server.out.log'
  $errLog = Join-Path $logDir 'server.err.log'

  $argString = (@($serverScript, '--home', $HomeDir, '--profile', $ProfileName, '--port', "$port") | ForEach-Object {
    '"' + ([string]$_).Replace('"', '\"') + '"'
  }) -join ' '

  $proc = Start-Process -FilePath $node -ArgumentList $argString -WorkingDirectory $root -WindowStyle Hidden -PassThru -RedirectStandardOutput $outLog -RedirectStandardError $errLog
  if ($isElectronRuntime) { Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue }

  $deadline = (Get-Date).AddSeconds(30)
  $health = $null
  while ((Get-Date) -lt $deadline) {
    Start-Sleep -Milliseconds 300
    $health = Get-Health $port
    if ($health -and $health.service -eq 'dsh-safety-center') { break }
    if (-not (Get-Process -Id $proc.Id -ErrorAction SilentlyContinue)) { break }
  }
  if (-not $health -or $health.service -ne 'dsh-safety-center') {
    Write-Host "[安全中心] 服务没有在 30 秒内就绪。日志：$logDir" -ForegroundColor Red
    if (Test-Path -LiteralPath $errLog) { Get-Content -LiteralPath $errLog -Tail 30 | ForEach-Object { Write-Host $_ } }
    if (Test-Path -LiteralPath $outLog) { Get-Content -LiteralPath $outLog -Tail 20 | ForEach-Object { Write-Host $_ } }
    exit 1
  }

  Write-StateFile $dataDir @{
    pid = $proc.Id
    port = $port
    home = $HomeDir
    profile = $ProfileName
    server = $serverScript
    startedAt = (Get-Date).ToString('o')
    logDir = $logDir
  }

  Write-Host "[安全中心] 已启动：http://127.0.0.1:$port/"
  Write-Host "[安全中心] 体检对象：$HomeDir · profile $ProfileName"
  Write-Host "[安全中心] 日志：$logDir"
  Write-Host "[安全中心] 停止：start.cmd --stop"
  if (-not (Has-Flag '--no-open')) { Open-Center $port $useDefaultBrowser }
  exit 0
} catch {
  Write-Host "[安全中心] 启动失败：$($_.Exception.Message)" -ForegroundColor Red
  exit 1
}
