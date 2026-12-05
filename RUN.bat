@echo off
setlocal
title NARI-SHIELD 360 Launcher

:: Parse optional flags
set "NO_PAUSE=0"
if /I "%~1"=="--no-pause" set "NO_PAUSE=1"
if "%NARI_NO_PAUSE%"=="1" set "NO_PAUSE=1"

:: 1. Resolve project root directory reliably (no trailing backslash)
set "ROOT_DIR=%~dp0"
if "%ROOT_DIR:~-1%"=="\" set "ROOT_DIR=%ROOT_DIR:~0,-1%"
cd /d "%ROOT_DIR%"
set "NARI_ROOT=%ROOT_DIR%"

echo ========================================================
echo   NARI-SHIELD 360 - One-Click Application Launcher
echo ========================================================
echo.
echo Project Directory: %ROOT_DIR%
echo.

:: 2. Check environment prerequisites
echo [1/5] Checking prerequisites and dependencies...

where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js was not found in system PATH.
    echo         Please install Node.js v18 or higher and try again.
    goto FAILED
)

where npm >nul 2>&1
if errorlevel 1 (
    echo [ERROR] npm was not found in system PATH.
    echo         Please ensure npm is installed and available in system PATH.
    goto FAILED
)

where powershell >nul 2>&1
if errorlevel 1 (
    echo [ERROR] PowerShell was not found in system PATH.
    goto FAILED
)

if not exist "%ROOT_DIR%\package.json" (
    echo [ERROR] package.json not found in "%ROOT_DIR%".
    goto FAILED
)

if not exist "%ROOT_DIR%\vite.config.ts" (
    echo [ERROR] vite.config.ts not found in "%ROOT_DIR%".
    goto FAILED
)

if not exist "%ROOT_DIR%\server\index.js" (
    echo [ERROR] Backend entry point "%ROOT_DIR%\server\index.js" not found.
    goto FAILED
)

if not exist "%ROOT_DIR%\node_modules" (
    echo [ERROR] node_modules directory not found in "%ROOT_DIR%".
    echo         Please run "npm install" in "%ROOT_DIR%" and retry.
    goto FAILED
)

:: Verify all declared dependencies in package.json are installed
node -e "const fs=require('fs'),path=require('path');const pkg=JSON.parse(fs.readFileSync('package.json','utf8'));const deps={...pkg.dependencies,...pkg.devDependencies};const missing=[];for(const name of Object.keys(deps)){const p=path.join('node_modules',...name.split('/'),'package.json');if(!fs.existsSync(p))missing.push(name);}if(!fs.existsSync(path.join('node_modules','.bin','vite.cmd')))missing.push('vite (binary)');if(missing.length){console.error('[ERROR] Missing required npm dependencies:',missing.join(', '));console.error('        Please run npm install in the project root and retry.');process.exit(1);}"
if errorlevel 1 goto FAILED
echo [OK] All Node.js dependencies are installed.

:: Preserve existing SQLite database check (read-only)
if exist "%ROOT_DIR%\server\data\narishield.db" (
    echo [OK] Existing SQLite database detected and preserved: server\data\narishield.db
)

:: 3. Inspect actual configured ports from vite.config.ts and server/index.js
set "FRONTEND_PORT="
set "BACKEND_PORT="

for /f "usebackq tokens=*" %%P in (`node -e "const fs=require('fs');const src=fs.readFileSync('vite.config.ts','utf8').replace(/\/\*[\s\S]*?\*\//g,'').replace(/(^|[^:])\/\/.*$/gm,'$1');const m=src.match(/server\s*:\s*\{([\s\S]*)/);let port=5173;if(m){let d=1,i=0,b=m[1];for(;i<b.length&&d>0;i++){if(b[i]==='{')d++;else if(b[i]==='}')d--;}const blk=b.slice(0,i);const pm=blk.match(/\bport\s*:\s*(\d+)/);if(pm)port=Number(pm[1]);}console.log(port);"`) do set "FRONTEND_PORT=%%P"

for /f "usebackq tokens=*" %%P in (`node -e "const fs=require('fs');const src=fs.readFileSync('server/index.js','utf8').replace(/\/\*[\s\S]*?\*\//g,'').replace(/(^|[^:])\/\/.*$/gm,'$1');const pm=src.match(/\bPORT\s*=\s*(?:process\.env\.PORT\s*\|\|\s*)?(\d+)/);console.log(pm?Number(pm[1]):5000);"`) do set "BACKEND_PORT=%%P"

if not defined FRONTEND_PORT (
    echo [ERROR] Could not determine frontend port from vite.config.ts.
    goto FAILED
)
if not defined BACKEND_PORT (
    echo [ERROR] Could not determine backend port from server\index.js.
    goto FAILED
)

set "FRONTEND_URL=http://localhost:%FRONTEND_PORT%"
set "BACKEND_URL=http://localhost:%BACKEND_PORT%"
set "PID_FILE=%ROOT_DIR%\.nari_pids"

set "NARI_PID_FILE=%PID_FILE%"
set "NARI_FRONTEND_PORT=%FRONTEND_PORT%"
set "NARI_BACKEND_PORT=%BACKEND_PORT%"

echo     Frontend Port (from vite.config.ts): %FRONTEND_PORT%
echo     Backend Port  (from server/index.js): %BACKEND_PORT%
echo.

:: 4. Detect already-running tracked instances & check port conflicts
echo [2/5] Checking running state and port availability...

set "BACKEND_ALIVE=0"
set "FRONTEND_ALIVE=0"
set "BACKEND_CONFLICT="
set "FRONTEND_CONFLICT="
set "STALE_PIDS=0"

for /f "usebackq tokens=1,* delims==" %%A in (`powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$pidFile=$env:NARI_PID_FILE; $bPort=[int]$env:NARI_BACKEND_PORT; $fPort=[int]$env:NARI_FRONTEND_PORT;" ^
  "function Get-Listeners([int]$port){ $pids=@(); foreach($line in (netstat -ano)){ $t=$line.Trim() -split '\s+'; if($t.Length -ge 5 -and $t[0] -like 'TCP*' -and $t[3] -eq 'LISTENING' -and $t[1].EndsWith(':' + $port)){ $n=0; if([int]::TryParse($t[4],[ref]$n) -and $n -gt 0 -and ($pids -notcontains $n)){ $pids += $n } } }; return $pids }" ^
  "function Is-TrackedAlive($entry){ if(-not $entry){return $false}; $p=Get-Process -Id ([int]$entry.pid) -ErrorAction SilentlyContinue; if(-not $p){return $false}; try{ return ($p.StartTime.ToFileTimeUtc() -eq [int64]$entry.startTimeTicks) }catch{ return $false } }" ^
  "$bListen=Get-Listeners $bPort; $fListen=Get-Listeners $fPort;" ^
  "$bAlive=$false; $fAlive=$false; $stale=$false;" ^
  "$tracked=@();" ^
  "if(Test-Path $pidFile){ try{ $raw=Get-Content $pidFile -Raw; $data=$raw | ConvertFrom-Json; if($data -and $data.processes){ $tracked=@($data.processes) } }catch{ $stale=$true } }" ^
  "$bNode=$tracked | Where-Object { $_.role -eq 'backend_node' } | Select-Object -First 1;" ^
  "$fNode=$tracked | Where-Object { $_.role -eq 'frontend_node'} | Select-Object -First 1;" ^
  "if((Is-TrackedAlive $bNode) -and ($bListen -contains [int]$bNode.pid)){ $bAlive=$true };" ^
  "if((Is-TrackedAlive $fNode) -and ($fListen -contains [int]$fNode.pid)){ $fAlive=$true };" ^
  "if((-not $bAlive) -and ($bListen.Count -gt 0)){ $cp=$bListen[0]; $proc=Get-Process -Id $cp -ErrorAction SilentlyContinue; $nm=if($proc){$proc.ProcessName}else{'unknown'}; Write-Output ('BACKEND_CONFLICT=' + $cp + ' - ' + $nm) }" ^
  "if((-not $fAlive) -and ($fListen.Count -gt 0)){ $cp=$fListen[0]; $proc=Get-Process -Id $cp -ErrorAction SilentlyContinue; $nm=if($proc){$proc.ProcessName}else{'unknown'}; Write-Output ('FRONTEND_CONFLICT=' + $cp + ' - ' + $nm) }" ^
  "if((Test-Path $pidFile) -and (-not $bAlive) -and (-not $fAlive)){ $stale=$true }" ^
  "Write-Output ('BACKEND_ALIVE=' + $(if($bAlive){1}else{0}));" ^
  "Write-Output ('FRONTEND_ALIVE=' + $(if($fAlive){1}else{0}));" ^
  "Write-Output ('STALE_PIDS=' + $(if($stale){1}else{0}));"`) do (
    set "%%A=%%B"
)

if not defined BACKEND_CONFLICT goto CHECK_FRONTEND_CONFLICT
echo [ERROR] Port conflict on backend port %BACKEND_PORT%!
echo         Port %BACKEND_PORT% is already in use by PID %BACKEND_CONFLICT%.
echo         This process was NOT started by NARI-SHIELD 360 and will not be terminated.
echo         Please free port %BACKEND_PORT% and retry.
goto FAILED

:CHECK_FRONTEND_CONFLICT
if not defined FRONTEND_CONFLICT goto CHECK_STALE_PIDS
echo [ERROR] Port conflict on frontend port %FRONTEND_PORT%!
echo         Port %FRONTEND_PORT% is already in use by PID %FRONTEND_CONFLICT%.
echo         This process was NOT started by NARI-SHIELD 360 and will not be terminated.
echo         Please free port %FRONTEND_PORT% and retry.
goto FAILED

:CHECK_STALE_PIDS

if "%STALE_PIDS%"=="1" (
    echo [INFO] Removing stale .nari_pids from an inactive session...
    del /f /q "%PID_FILE%" >nul 2>&1
)

if "%BACKEND_ALIVE%"=="1" if "%FRONTEND_ALIVE%"=="1" (
    echo [INFO] NARI-SHIELD 360 backend and frontend are already running.
    echo        Skipping duplicate startup and verifying endpoints...
    goto VERIFY_ENDPOINTS
)

if "%BACKEND_ALIVE%"=="1" (
    echo [INFO] NARI-SHIELD 360 backend is already running on port %BACKEND_PORT%. Skipping duplicate backend.
)
if "%FRONTEND_ALIVE%"=="1" (
    echo [INFO] NARI-SHIELD 360 frontend is already running on port %FRONTEND_PORT%. Skipping duplicate frontend.
)

:: 5. Start missing services simultaneously from project root
echo [3/5] Starting services simultaneously from project root...

set "NEW_B_CMD_PID="
set "NEW_B_CMD_TICKS="
set "NEW_F_CMD_PID="
set "NEW_F_CMD_TICKS="

if "%BACKEND_ALIVE%"=="1" goto START_FRONTEND_CHECK

for /f "usebackq tokens=1,2 delims=|" %%A in (`powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$cmd = 'title NARI-SHIELD Backend (Port ' + $env:NARI_BACKEND_PORT + ') && set PORT=' + $env:NARI_BACKEND_PORT + ' && npm run server';" ^
  "$p = Start-Process -FilePath 'cmd.exe' -ArgumentList '/k', $cmd -WorkingDirectory $env:NARI_ROOT -PassThru;" ^
  "Start-Sleep -Milliseconds 150;" ^
  "Write-Output ($p.Id.ToString() + '|' + $p.StartTime.ToFileTimeUtc().ToString());"`) do (
    set "NEW_B_CMD_PID=%%A"
    set "NEW_B_CMD_TICKS=%%B"
)
if not defined NEW_B_CMD_PID (
    echo [ERROR] Failed to launch backend process.
    goto FAILED_CLEANUP
)
echo [OK] Backend process launched (PID %NEW_B_CMD_PID%).

:START_FRONTEND_CHECK
if "%FRONTEND_ALIVE%"=="1" goto SAVE_LAUNCHED_PIDS

for /f "usebackq tokens=1,2 delims=|" %%A in (`powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$cmd = 'title NARI-SHIELD Frontend (Port ' + $env:NARI_FRONTEND_PORT + ') && npm run dev';" ^
  "$p = Start-Process -FilePath 'cmd.exe' -ArgumentList '/k', $cmd -WorkingDirectory $env:NARI_ROOT -PassThru;" ^
  "Start-Sleep -Milliseconds 150;" ^
  "Write-Output ($p.Id.ToString() + '|' + $p.StartTime.ToFileTimeUtc().ToString());"`) do (
    set "NEW_F_CMD_PID=%%A"
    set "NEW_F_CMD_TICKS=%%B"
)
if not defined NEW_F_CMD_PID (
    echo [ERROR] Failed to launch frontend process.
    goto FAILED_CLEANUP
)
echo [OK] Frontend process launched (PID %NEW_F_CMD_PID%).

:SAVE_LAUNCHED_PIDS
:: Record launched launcher PIDs immediately so STOP.bat/cleanup can track them
set "NARI_NEW_B_PID=%NEW_B_CMD_PID%"
set "NARI_NEW_B_TICKS=%NEW_B_CMD_TICKS%"
set "NARI_NEW_F_PID=%NEW_F_CMD_PID%"
set "NARI_NEW_F_TICKS=%NEW_F_CMD_TICKS%"

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$pidFile=$env:NARI_PID_FILE; $procs=@();" ^
  "if(Test-Path $pidFile){ try{ $d=Get-Content $pidFile -Raw | ConvertFrom-Json; if($d -and $d.processes){ $procs=@($d.processes) } }catch{} }" ^
  "if($env:NARI_NEW_B_PID){ $procs = @($procs | Where-Object { $_.role -ne 'backend_cmd' -and $_.role -ne 'backend_node' }); $procs += [PSCustomObject]@{ role='backend_cmd'; pid=[int]$env:NARI_NEW_B_PID; startTimeTicks=[int64]$env:NARI_NEW_B_TICKS } }" ^
  "if($env:NARI_NEW_F_PID){ $procs = @($procs | Where-Object { $_.role -ne 'frontend_cmd' -and $_.role -ne 'frontend_node' }); $procs += [PSCustomObject]@{ role='frontend_cmd'; pid=[int]$env:NARI_NEW_F_PID; startTimeTicks=[int64]$env:NARI_NEW_F_TICKS } }" ^
  "$obj=[PSCustomObject]@{ projectRoot=$env:NARI_ROOT; backendPort=[int]$env:NARI_BACKEND_PORT; frontendPort=[int]$env:NARI_FRONTEND_PORT; updatedAt=(Get-Date).ToUniversalTime().ToString('o'); processes=$procs };" ^
  "$obj | ConvertTo-Json -Depth 4 | Set-Content -Path $pidFile -Encoding ASCII;"

:VERIFY_ENDPOINTS
:: 6. Wait for both Backend (/api/health), Frontend (/), and Vite Proxy (/api/health)
echo [4/5] Waiting for backend (port %BACKEND_PORT%) and frontend (port %FRONTEND_PORT%) to respond...

node -e "const bPort=process.env.NARI_BACKEND_PORT,fPort=process.env.NARI_FRONTEND_PORT;const bUrl='http://127.0.0.1:'+bPort+'/api/health';const fUrl='http://localhost:'+fPort+'/';const pUrl='http://localhost:'+fPort+'/api/health';const deadline=Date.now()+30000;let bOk=false,fOk=false,pOk=false;async function checkJson(url){const c=new AbortController();const t=setTimeout(()=>c.abort(),2000);try{const r=await fetch(url,{signal:c.signal,headers:{Connection:'close'}});const txt=await r.text();if(!r.ok)return false;const j=JSON.parse(txt);return j&&j.status==='ok';}catch{return false;}finally{clearTimeout(t);}}async function checkHttp(url){const c=new AbortController();const t=setTimeout(()=>c.abort(),2000);try{const r=await fetch(url,{signal:c.signal,headers:{Connection:'close'}});await r.arrayBuffer();return r.ok;}catch{return false;}finally{clearTimeout(t);}}(async()=>{let attempt=0;while(Date.now()<deadline){attempt++;if(!bOk)bOk=await checkJson(bUrl);if(!fOk)fOk=await checkHttp(fUrl);if(bOk&&fOk&&!pOk)pOk=await checkJson(pUrl);if(bOk&&fOk&&pOk){console.log('[OK] Backend health check passed on '+bUrl);console.log('[OK] Frontend responded on '+fUrl);console.log('[OK] Vite /api proxy verified on '+pUrl);return;}if((attempt-3*Math.floor(attempt/3))===0){console.log('     Waiting... (Backend: '+(bOk?'READY':'starting')+', Frontend: '+(fOk?'READY':'starting')+')');}await new Promise(r=>setTimeout(r,1000));}console.error('[FAIL] Startup timed out after 30s. Backend ready='+bOk+', Frontend ready='+fOk+', Proxy ready='+pOk);process.exitCode=1;})();"
if errorlevel 1 (
    echo [ERROR] Services did not become ready in time. Chrome will NOT be opened.
    if "%BACKEND_ALIVE%"=="0" goto FAILED_CLEANUP
    if "%FRONTEND_ALIVE%"=="0" goto FAILED_CLEANUP
    goto FAILED
)

if "%BACKEND_ALIVE%"=="1" if "%FRONTEND_ALIVE%"=="1" goto OPEN_CHROME

:: Record actual listening node.exe PIDs + StartTimeTicks into .nari_pids
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$pidFile=$env:NARI_PID_FILE; $bPort=[int]$env:NARI_BACKEND_PORT; $fPort=[int]$env:NARI_FRONTEND_PORT;" ^
  "function Get-NodeListener([int]$port){ foreach($line in (netstat -ano)){ $t=$line.Trim() -split '\s+'; if($t.Length -ge 5 -and $t[0] -like 'TCP*' -and $t[3] -eq 'LISTENING' -and $t[1].EndsWith(':' + $port)){ $n=0; if([int]::TryParse($t[4],[ref]$n) -and $n -gt 0){ $p=Get-Process -Id $n -ErrorAction SilentlyContinue; if($p -and $p.ProcessName -eq 'node'){ return $p } } } }; return $null }" ^
  "$d=Get-Content $pidFile -Raw | ConvertFrom-Json; $procs=@($d.processes);" ^
  "$bn=Get-NodeListener $bPort; if($bn){ $procs=@($procs | Where-Object { $_.role -ne 'backend_node' }); $procs += [PSCustomObject]@{ role='backend_node'; pid=$bn.Id; startTimeTicks=$bn.StartTime.ToFileTimeUtc() } }" ^
  "$fn=Get-NodeListener $fPort; if($fn){ $procs=@($procs | Where-Object { $_.role -ne 'frontend_node' }); $procs += [PSCustomObject]@{ role='frontend_node'; pid=$fn.Id; startTimeTicks=$fn.StartTime.ToFileTimeUtc() } }" ^
  "$d.processes=$procs; $d.updatedAt=(Get-Date).ToUniversalTime().ToString('o'); $d | ConvertTo-Json -Depth 4 | Set-Content -Path $pidFile -Encoding ASCII;"

:OPEN_CHROME

:: 7. Locate and launch Google Chrome
echo [5/5] Opening Google Chrome at %FRONTEND_URL%...

set "CHROME_PATH="
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" (
    set "CHROME_PATH=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
) else if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" (
    set "CHROME_PATH=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
) else if exist "%LocalAppData%\Google\Chrome\Application\chrome.exe" (
    set "CHROME_PATH=%LocalAppData%\Google\Chrome\Application\chrome.exe"
)

if not defined CHROME_PATH (
    for /f "usebackq tokens=*" %%C in (`powershell -NoProfile -ExecutionPolicy Bypass -Command ^
      "$p=(Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe' -ErrorAction SilentlyContinue).'(default)';" ^
      "if(-not $p){ $p=(Get-ItemProperty 'HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe' -ErrorAction SilentlyContinue).'(default)' };" ^
      "if($p -and (Test-Path $p)){ Write-Output $p }"`) do set "CHROME_PATH=%%C"
)

if defined CHROME_PATH (
    set "NARI_CHROME=%CHROME_PATH%"
    set "NARI_OPEN_URL=%FRONTEND_URL%"
    powershell -NoProfile -ExecutionPolicy Bypass -Command "Start-Process -FilePath $env:NARI_CHROME -ArgumentList $env:NARI_OPEN_URL"
) else (
    where chrome >nul 2>&1
    if not errorlevel 1 (
        start "" chrome "%FRONTEND_URL%"
    ) else (
        echo [WARNING] Google Chrome executable was not found in standard locations. Opening default browser...
        start "" "%FRONTEND_URL%"
    )
)

echo.
echo ========================================================
echo   [SUCCESS] NARI-SHIELD 360 is running!
echo   Frontend URL: %FRONTEND_URL%
echo   Backend URL:  %BACKEND_URL%
echo   PID Tracker:  .nari_pids
echo   To stop all servers safely, run STOP.bat
echo ========================================================
echo.
goto DO_PAUSE_OK

:FAILED_CLEANUP
echo [INFO] Cleaning up partially launched processes from this failed run...
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$targets=@();" ^
  "if($env:NARI_NEW_B_PID -and $env:NARI_NEW_B_TICKS){ $targets += @{ pid=[int]$env:NARI_NEW_B_PID; ticks=[int64]$env:NARI_NEW_B_TICKS } };" ^
  "if($env:NARI_NEW_F_PID -and $env:NARI_NEW_F_TICKS){ $targets += @{ pid=[int]$env:NARI_NEW_F_PID; ticks=[int64]$env:NARI_NEW_F_TICKS } };" ^
  "foreach($t in $targets){ $p=Get-Process -Id $t.pid -ErrorAction SilentlyContinue; if($p){ try{ if($p.StartTime.ToFileTimeUtc() -eq $t.ticks){ Stop-Process -Id $t.pid -Force -ErrorAction SilentlyContinue } }catch{} } }"
if "%BACKEND_ALIVE%"=="0" if "%FRONTEND_ALIVE%"=="0" (
    if exist "%PID_FILE%" del /f /q "%PID_FILE%" >nul 2>&1
)

:FAILED
echo.
echo ========================================================
echo   [LAUNCH FAILED] NARI-SHIELD 360 could not be started.
echo ========================================================
echo.
call :MAYBE_PAUSE
exit /b 1

:DO_PAUSE_OK
call :MAYBE_PAUSE
exit /b 0

:MAYBE_PAUSE
if "%NO_PAUSE%"=="1" exit /b 0
powershell -NoProfile -Command "if([Console]::IsInputRedirected){exit 1}else{exit 0}" >nul 2>&1
if not errorlevel 1 pause
exit /b 0
