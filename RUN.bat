@echo off
setlocal enabledelayedexpansion
title NARI-SHIELD 360 Launcher

:: 1. Detect project root automatically (resolve without trailing backslash)
set "ROOT_DIR=%~dp0"
if "%ROOT_DIR:~-1%"=="\" set "ROOT_DIR=%ROOT_DIR:~0,-1%"
cd /d "%ROOT_DIR%"

:: Verified configuration ports
set "FRONTEND_PORT=3000"
set "BACKEND_PORT=5000"
set "FRONTEND_URL=http://localhost:%FRONTEND_PORT%"
set "BACKEND_URL=http://localhost:%BACKEND_PORT%"
set "PID_FILE=%ROOT_DIR%\.nari_pids"

echo ========================================================
echo   NARI-SHIELD 360 - Autonomous Safety Ecosystem
echo ========================================================
echo.
echo Project Directory: %ROOT_DIR%
echo.

:: 2. Check Node.js and npm availability
echo [*] Checking environment prerequisites...
where node >nul 2>&1
if !errorlevel! neq 0 (
    echo [ERROR] Node.js is not found in system PATH.
    echo Please install Node.js v18 or higher and retry.
    goto FAILED
)

where npm >nul 2>&1
if !errorlevel! neq 0 (
    echo [ERROR] npm is not found in system PATH.
    echo Please ensure npm is installed and available in system PATH.
    goto FAILED
)

:: 3. Check required dependencies and entry points
if not exist "%ROOT_DIR%\package.json" (
    echo [ERROR] package.json not found in "%ROOT_DIR%".
    goto FAILED
)

if not exist "%ROOT_DIR%\node_modules" (
    echo [ERROR] node_modules directory not found in "%ROOT_DIR%".
    echo Please run npm install in the project directory before launching.
    goto FAILED
)

if not exist "%ROOT_DIR%\server\index.js" (
    echo [ERROR] Backend entry point "%ROOT_DIR%\server\index.js" not found.
    goto FAILED
)

if not exist "%ROOT_DIR%\vite.config.ts" (
    echo [ERROR] Frontend configuration "%ROOT_DIR%\vite.config.ts" not found.
    goto FAILED
)

:: 4. Check ports and clean up any previous instances started by this launcher
echo [1/4] Checking required ports (%FRONTEND_PORT%, %BACKEND_PORT%)...

:: Stop previous instances using tracked PIDs if present
if exist "%PID_FILE%" (
    powershell -NoProfile -Command "$lines = Get-Content -Path '%PID_FILE%' -ErrorAction SilentlyContinue; foreach ($pidStr in $lines) { $id = $pidStr.Trim(); if ($id) { $p = Get-Process -Id $id -ErrorAction SilentlyContinue; if ($p -and ($p.ProcessName -in @('node', 'cmd', 'npm'))) { Stop-Process -Id $id -Force -ErrorAction SilentlyContinue } } }; Remove-Item -Path '%PID_FILE%' -Force -ErrorAction SilentlyContinue" >nul 2>&1
)

:: Close terminal windows from previous launches
taskkill /FI "WINDOWTITLE eq NARI-SHIELD Backend (Port 5000)*" /T /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq NARI-SHIELD Frontend (Port 3000)*" /T /F >nul 2>&1

powershell -NoProfile -Command "Get-NetTCPConnection -LocalPort 3000,5000 -State Listen -ErrorAction SilentlyContinue | ForEach-Object { $proc = Get-Process -Id $_.OwningProcess -ErrorAction SilentlyContinue; if ($proc -and ($proc.ProcessName -eq 'node' -or $proc.ProcessName -eq 'cmd')) { Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue } }" >nul 2>&1

:: Wait briefly for OS socket release
ping 127.0.0.1 -n 2 >nul

:: Verify ports are clear
set "PORTS_BLOCKED=0"
for /f "tokens=*" %%P in ('powershell -NoProfile -Command "(Get-NetTCPConnection -LocalPort 3000,5000 -State Listen -ErrorAction SilentlyContinue).LocalPort"') do (
    echo [ERROR] Port %%P is currently occupied by an external application.
    set "PORTS_BLOCKED=1"
)
if "!PORTS_BLOCKED!"=="1" (
    echo Please close applications occupying port 3000 or 5000 and run RUN.bat again.
    goto FAILED
)
echo [OK] Ports %FRONTEND_PORT% and %BACKEND_PORT% are clear.

:: 5. Start Backend and Frontend from root directory
echo [2/4] Starting Backend (Port %BACKEND_PORT%) and Frontend (Port %FRONTEND_PORT%)...
start "NARI-SHIELD Backend (Port 5000)" /d "%ROOT_DIR%" cmd /k "title NARI-SHIELD Backend (Port 5000) && npm run server"
start "NARI-SHIELD Frontend (Port 3000)" /d "%ROOT_DIR%" cmd /k "title NARI-SHIELD Frontend (Port 3000) && npm run dev"

:: 6. Wait until both services respond successfully
echo [3/4] Waiting for services to initialize...
echo       Backend:  %BACKEND_URL%
echo       Frontend: %FRONTEND_URL%
echo.

set /a attempts=0
set /a max_attempts=30
set "BACKEND_READY=0"
set "FRONTEND_READY=0"

:WAIT_LOOP
set /a attempts+=1
ping 127.0.0.1 -n 2 >nul

:: Check backend HTTP response
if !BACKEND_READY! equ 0 (
    curl.exe -s -o NUL %BACKEND_URL% >nul 2>&1
    if !errorlevel! equ 0 (
        set "BACKEND_READY=1"
        echo    [OK] Backend responded on %BACKEND_URL%
    )
)

:: Check frontend HTTP response (HTTP 200)
if !FRONTEND_READY! equ 0 (
    curl.exe -s -f -o NUL %FRONTEND_URL% >nul 2>&1
    if !errorlevel! equ 0 (
        set "FRONTEND_READY=1"
        echo    [OK] Frontend responded on %FRONTEND_URL%
    )
)

:: If both are online, proceed
if !BACKEND_READY! equ 1 if !FRONTEND_READY! equ 1 goto SERVICES_READY

if !attempts! geq !max_attempts! goto SERVICES_TIMEOUT

echo    Waiting for services to respond (Attempt !attempts! of !max_attempts!)...
goto WAIT_LOOP

:SERVICES_TIMEOUT
echo.
echo ========================================================
echo   [ERROR] Service startup timed out after !max_attempts! seconds
echo ========================================================
echo.
if !BACKEND_READY! equ 1 goto DIAG_BACKEND_OK
powershell -NoProfile -Command "if (Get-NetTCPConnection -LocalPort 5000 -State Listen -ErrorAction SilentlyContinue) { Write-Host '  [FAIL] Backend:  Port 5000 is open, but HTTP requests failed to respond.' -ForegroundColor Red } else { Write-Host '  [FAIL] Backend:  Not listening on port 5000. Check the Backend terminal window for errors.' -ForegroundColor Red }"
goto DIAG_CHECK_FRONTEND
:DIAG_BACKEND_OK
echo   [OK]   Backend:  Responding on %BACKEND_URL%

:DIAG_CHECK_FRONTEND
if !FRONTEND_READY! equ 1 goto DIAG_FRONTEND_OK
powershell -NoProfile -Command "if (Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue) { Write-Host '  [FAIL] Frontend: Port 3000 is open, but HTTP requests failed to respond.' -ForegroundColor Red } else { Write-Host '  [FAIL] Frontend: Not listening on port 3000. Check the Frontend terminal window for errors.' -ForegroundColor Red }"
goto DIAG_DONE
:DIAG_FRONTEND_OK
echo   [OK]   Frontend: Responding on %FRONTEND_URL%

:DIAG_DONE
echo.
echo Server terminal windows remain open with detailed error logs.
echo To safely close all server instances, run STOP.bat.
echo.
goto FAILED

:SERVICES_READY
:: Track PIDs safely in .nari_pids
powershell -NoProfile -Command "$pids = @(); Get-NetTCPConnection -LocalPort 3000,5000 -State Listen -ErrorAction SilentlyContinue | ForEach-Object { $pids += $_.OwningProcess }; Get-Process cmd -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowTitle -like 'NARI-SHIELD*' } | ForEach-Object { $pids += $_.Id }; if ($pids.Count -gt 0) { $pids | Sort-Object -Unique | Out-File -FilePath '%PID_FILE%' -Encoding ascii }" >nul 2>&1

echo.
echo [OK] Both backend and frontend services responded successfully!
echo [4/4] Opening Google Chrome at %FRONTEND_URL%...

set "CHROME_PATH="
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" (
    set "CHROME_PATH=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
) else if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" (
    set "CHROME_PATH=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
) else if exist "%LocalAppData%\Google\Chrome\Application\chrome.exe" (
    set "CHROME_PATH=%LocalAppData%\Google\Chrome\Application\chrome.exe"
)

if defined CHROME_PATH (
    start "" "!CHROME_PATH!" "%FRONTEND_URL%"
) else (
    start "" chrome "%FRONTEND_URL%" 2>nul || start "" "%FRONTEND_URL%"
)

echo.
echo ========================================================
echo   [SUCCESS] NARI-SHIELD 360 is running!
echo   Frontend URL: %FRONTEND_URL%
echo   Backend URL:  %BACKEND_URL%
echo   Terminal logs remain open in separate server windows.
echo   To stop all servers, run STOP.bat
echo ========================================================
echo.
pause
exit /b 0

:FAILED
echo.
echo ========================================================
echo   [LAUNCH FAILED] Server startup aborted or failed.
echo ========================================================
echo.
pause
exit /b 1
