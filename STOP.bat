@echo off
setlocal
title NARI-SHIELD 360 Stopper

:: Parse optional flags
set "NO_PAUSE=0"
if /I "%~1"=="--no-pause" set "NO_PAUSE=1"
if "%NARI_NO_PAUSE%"=="1" set "NO_PAUSE=1"

set "ROOT_DIR=%~dp0"
if "%ROOT_DIR:~-1%"=="\" set "ROOT_DIR=%ROOT_DIR:~0,-1%"
cd /d "%ROOT_DIR%"

:: Inspect configured ports from vite.config.ts and server/index.js
set "FRONTEND_PORT=5173"
set "BACKEND_PORT=5000"

if exist "%ROOT_DIR%\vite.config.ts" (
    for /f "usebackq tokens=*" %%P in (`node -e "const fs=require('fs');const src=fs.readFileSync('vite.config.ts','utf8').replace(/\/\*[\s\S]*?\*\//g,'').replace(/(^|[^:])\/\/.*$/gm,'$1');const m=src.match(/server\s*:\s*\{([\s\S]*)/);let port=5173;if(m){let d=1,i=0,b=m[1];for(;i<b.length&&d>0;i++){if(b[i]==='{')d++;else if(b[i]==='}')d--;}const blk=b.slice(0,i);const pm=blk.match(/\bport\s*:\s*(\d+)/);if(pm)port=Number(pm[1]);}console.log(port);" 2^>nul`) do set "FRONTEND_PORT=%%P"
)
if exist "%ROOT_DIR%\server\index.js" (
    for /f "usebackq tokens=*" %%P in (`node -e "const fs=require('fs');const src=fs.readFileSync('server/index.js','utf8').replace(/\/\*[\s\S]*?\*\//g,'').replace(/(^|[^:])\/\/.*$/gm,'$1');const pm=src.match(/\bPORT\s*=\s*(?:process\.env\.PORT\s*\|\|\s*)?(\d+)/);console.log(pm?Number(pm[1]):5000);" 2^>nul`) do set "BACKEND_PORT=%%P"
)

set "PID_FILE=%ROOT_DIR%\.nari_pids"
set "NARI_PID_FILE=%PID_FILE%"
set "NARI_FRONTEND_PORT=%FRONTEND_PORT%"
set "NARI_BACKEND_PORT=%BACKEND_PORT%"

echo ========================================================
echo   NARI-SHIELD 360 - Stopping Tracked Servers
echo ========================================================
echo.

if not exist "%PID_FILE%" (
    echo [INFO] No active .nari_pids file found.
    echo        No processes started by RUN.bat are currently tracked.
    goto CHECK_PORTS
)

echo [1/2] Stopping only processes started by RUN.bat...
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$pidFile=$env:NARI_PID_FILE;" ^
  "$raw=Get-Content $pidFile -Raw -ErrorAction SilentlyContinue;" ^
  "if(-not $raw){ exit 0 };" ^
  "$entries=@();" ^
  "try{ $data=$raw | ConvertFrom-Json; if($data -and $data.processes){ $entries=@($data.processes) } }catch{" ^
  "  Write-Output '[INFO] Legacy PID file format detected; validating process identity before stopping...';" ^
  "  foreach($line in ($raw -split '\r?\n')){ $t=$line.Trim(); if($t -match '^\d+$'){ $entries += [PSCustomObject]@{ role='legacy'; pid=[int]$t; startTimeTicks=$null } } }" ^
  "}" ^
  "$allProcs=$null;" ^
  "try{ $allProcs=Get-CimInstance Win32_Process -ErrorAction Stop }catch{ $allProcs=$null }" ^
  "function Get-TreePids([int]$rootPid, [datetime]$rootStart){" ^
  "  $result=@($rootPid); if(-not $allProcs){ return $result };" ^
  "  $allowed=@('cmd.exe','node.exe','esbuild.exe','conhost.exe');" ^
  "  $queue=New-Object System.Collections.Generic.Queue[int]; $queue.Enqueue($rootPid);" ^
  "  while($queue.Count -gt 0){ $cur=$queue.Dequeue(); foreach($child in ($allProcs | Where-Object { $_.ParentProcessId -eq $cur })){ $cid=[int]$child.ProcessId; if(($result -notcontains $cid) -and $child.CreationDate -and ($child.CreationDate -ge $rootStart) -and ($allowed -contains $child.Name.ToLower())){ $result += $cid; $queue.Enqueue($cid) } } };" ^
  "  [Array]::Reverse($result); return $result" ^
  "}" ^
  "$stoppedAny=$false;" ^
  "foreach($e in $entries){" ^
  "  $p=Get-Process -Id ([int]$e.pid) -ErrorAction SilentlyContinue;" ^
  "  if(-not $p){ continue }" ^
  "  $verified=$false;" ^
  "  if($e.startTimeTicks -ne $null){" ^
  "    try{ if($p.StartTime.ToFileTimeUtc() -eq [int64]$e.startTimeTicks){ $verified=$true } }catch{}" ^
  "  } elseif($e.role -eq 'legacy'){" ^
  "    if($p.ProcessName -eq 'node' -or $p.ProcessName -eq 'cmd'){ if($allProcs){ $w=$allProcs | Where-Object { $_.ProcessId -eq $p.Id } | Select-Object -First 1; if($w -and ($w.CommandLine -match 'NARI' -or $w.CommandLine -match 'server[/\\]index\.js' -or $w.CommandLine -match 'vite')){ $verified=$true } } }" ^
  "  }" ^
  "  if(-not $verified){ Write-Output ('   Skipping PID ' + $e.pid + ' (' + $p.ProcessName + ') - not owned by this launcher.'); continue }" ^
  "  $tree=Get-TreePids ([int]$e.pid) $p.StartTime;" ^
  "  foreach($tp in $tree){" ^
  "    $procObj=Get-Process -Id $tp -ErrorAction SilentlyContinue;" ^
  "    if($procObj){ Write-Output ('   Stopping ' + $e.role + ' PID ' + $tp + ' (' + $procObj.ProcessName + ')...'); Stop-Process -Id $tp -Force -ErrorAction SilentlyContinue; $stoppedAny=$true }" ^
  "  }" ^
  "}" ^
  "if(-not $stoppedAny){ Write-Output '   No active NARI-SHIELD processes needed termination.' }"

del /f /q "%PID_FILE%" >nul 2>&1
if not exist "%PID_FILE%" (
    echo [OK] Temporary PID file .nari_pids removed.
) else (
    echo [WARNING] Could not remove .nari_pids.
)

:: Brief pause to allow OS to release sockets
node -e "setTimeout(()=>{}, 800)" >nul 2>&1

:CHECK_PORTS
echo.
echo [2/2] Verifying ports %BACKEND_PORT% and %FRONTEND_PORT%...
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "function Show-PortStatus([int]$port, [string]$label){" ^
  "  $pids=@();" ^
  "  foreach($line in (netstat -ano)){ $t=$line.Trim() -split '\s+'; if($t.Length -ge 5 -and $t[0] -like 'TCP*' -and $t[3] -eq 'LISTENING' -and $t[1].EndsWith(':' + $port)){ $n=0; if([int]::TryParse($t[4],[ref]$n) -and $n -gt 0 -and ($pids -notcontains $n)){ $pids += $n } } }" ^
  "  if($pids.Count -eq 0){ Write-Output ('[OK] ' + $label + ' port ' + $port + ' is clear.'); return }" ^
  "  foreach($cp in $pids){ $p=Get-Process -Id $cp -ErrorAction SilentlyContinue; $nm=if($p){$p.ProcessName}else{'unknown'}; Write-Output ('[INFO] Port ' + $port + ' is still used by PID ' + $cp + ' (' + $nm + ') - NOT started by RUN.bat, left untouched.') }" ^
  "}" ^
  "Show-PortStatus ([int]$env:NARI_BACKEND_PORT) 'Backend';" ^
  "Show-PortStatus ([int]$env:NARI_FRONTEND_PORT) 'Frontend';"

echo.
echo ========================================================
echo   [DONE] STOP.bat completed safely.
echo ========================================================
echo.
if "%NO_PAUSE%"=="1" exit /b 0
powershell -NoProfile -Command "if([Console]::IsInputRedirected){exit 1}else{exit 0}" >nul 2>&1
if not errorlevel 1 pause
exit /b 0
