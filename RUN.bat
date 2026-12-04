@echo off
setlocal enabledelayedexpansion
title NARI-SHIELD 360 Launcher

:: 1. Detect project root automatically (resolve without trailing backslash)
set "ROOT_DIR=%~dp0"
if "%ROOT_DIR:~-1%"=="\" set "ROOT_DIR=%ROOT_DIR:~0,-1%"
cd /d "%ROOT_DIR%"

:: Default verified configuration ports (auto-checked against config files below)
set "FRONTEND_PORT=3000"
set "BACKEND_PORT=5000"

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

:: 3. Check required files and dependencies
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

:: Inspect configured frontend & backend ports from vite.config.ts and server/index.js
for /f "usebackq tokens=*" %%P in (`node -e "const fs=require('fs');const v=fs.readFileSync('vite.config.ts','utf8').match(/port:\s*(\d+)/);console.log(v?v[1]:3000)"`) do set "FRONTEND_PORT=%%P"
for /f "usebackq tokens=*" %%P in (`node -e "const fs=require('fs');const s=fs.readFileSync('server/index.js','utf8').match(/PORT\s*=\s*process\.env\.PORT\s*\|\|\s*(\d+)/);console.log(s?s[1]:5000)"`) do set "BACKEND_PORT=%%P"

set "FRONTEND_URL=http://localhost:%FRONTEND_PORT%"
set "BACKEND_URL=http://localhost:%BACKEND_PORT%"
set "BACKEND_HEALTH_URL=%BACKEND_URL%/api/health"
set "PID_FILE=%ROOT_DIR%\.nari_pids"

echo     Frontend Port: %FRONTEND_PORT%
echo     Backend Port:  %BACKEND_PORT%
echo.

:: 4. Clean up previous NARI-SHIELD instances and verify ports (IPv4 + IPv6)
echo [1/4] Checking required ports %FRONTEND_PORT% and %BACKEND_PORT%...

if exist "%PID_FILE%" (
    for /f "usebackq tokens=*" %%I in ("%PID_FILE%") do (
        if not "%%I"=="" taskkill /PID %%I /T /F >nul 2>&1
    )
    del /f /q "%PID_FILE%" >nul 2>&1
)

taskkill /FI "WINDOWTITLE eq NARI-SHIELD Backend (Port %BACKEND_PORT%)*" /T /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq NARI-SHIELD Frontend (Port %FRONTEND_PORT%)*" /T /F >nul 2>&1

:: Stop any leftover node/cmd listeners specifically on configured NARI ports (IPv4 and IPv6)
for /f "tokens=5" %%P in ('netstat -ano -p TCP ^| findstr /R /C:":%FRONTEND_PORT% .*LISTENING" /C:":%BACKEND_PORT% .*LISTENING"') do (
    for /f "tokens=1" %%N in ('tasklist /FI "PID eq %%P" /NH 2^>nul ^| findstr /I "node.exe cmd.exe"') do (
        taskkill /PID %%P /T /F >nul 2>&1
    )
)
for /f "tokens=5" %%P in ('netstat -ano -p TCPv6 ^| findstr /R /C:":%FRONTEND_PORT% .*LISTENING" /C:":%BACKEND_PORT% .*LISTENING"') do (
    for /f "tokens=1" %%N in ('tasklist /FI "PID eq %%P" /NH 2^>nul ^| findstr /I "node.exe cmd.exe"') do (
        taskkill /PID %%P /T /F >nul 2>&1
    )
)

ping 127.0.0.1 -n 2 >nul

:: Verify ports are clear (IPv4 and IPv6)
set "PORTS_BLOCKED=0"
for /f "tokens=2,5" %%A in ('netstat -ano -p TCP ^| findstr /R /C:":%FRONTEND_PORT% .*LISTENING" /C:":%BACKEND_PORT% .*LISTENING"') do (
    echo [ERROR] Port %%A is already in use by PID %%B.
    set "PORTS_BLOCKED=1"
)
for /f "tokens=2,5" %%A in ('netstat -ano -p TCPv6 ^| findstr /R /C:":%FRONTEND_PORT% .*LISTENING" /C:":%BACKEND_PORT% .*LISTENING"') do (
    echo [ERROR] Port %%A is already in use by PID %%B.
    set "PORTS_BLOCKED=1"
)
if "!PORTS_BLOCKED!"=="1" (
    echo Please close the application using port %FRONTEND_PORT% or %BACKEND_PORT% and run RUN.bat again.
    goto FAILED
)
echo [OK] Ports %FRONTEND_PORT% and %BACKEND_PORT% are clear.

:: 5. Start Backend and Frontend from root directory
echo [2/4] Starting Backend on port %BACKEND_PORT% and Frontend on port %FRONTEND_PORT%...
start "NARI-SHIELD Backend (Port %BACKEND_PORT%)" /d "%ROOT_DIR%" cmd /k "title NARI-SHIELD Backend (Port %BACKEND_PORT%) && npm run server"
start "NARI-SHIELD Frontend (Port %FRONTEND_PORT%)" /d "%ROOT_DIR%" cmd /k "title NARI-SHIELD Frontend (Port %FRONTEND_PORT%) && npm run dev"

:: 6. Wait until both backend (Express + SQLite) and frontend respond successfully
echo [3/4] Waiting for backend and frontend services to initialize...
echo       Backend Health: %BACKEND_HEALTH_URL%
echo       Frontend URL:   %FRONTEND_URL%
echo.

set /a attempts=0
set /a max_attempts=30
set "BACKEND_READY=0"
set "FRONTEND_READY=0"

:WAIT_LOOP
set /a attempts+=1
ping 127.0.0.1 -n 2 >nul

if !BACKEND_READY! equ 0 (
    curl.exe -s -f -o NUL %BACKEND_HEALTH_URL% >nul 2>&1
    if !errorlevel! equ 0 (
        set "BACKEND_READY=1"
        echo    [OK] Backend and SQLite database responded on %BACKEND_URL%
    )
)

if !FRONTEND_READY! equ 0 (
    curl.exe -s -f -o NUL %FRONTEND_URL% >nul 2>&1
    if !errorlevel! equ 0 (
        set "FRONTEND_READY=1"
        echo    [OK] Frontend responded on %FRONTEND_URL%
    )
)

if !BACKEND_READY! equ 1 if !FRONTEND_READY! equ 1 goto SERVICES_READY
if !attempts! geq !max_attempts! goto SERVICES_TIMEOUT

echo    Waiting for services to respond - attempt !attempts! of !max_attempts!...
goto WAIT_LOOP

:SERVICES_TIMEOUT
echo.
echo ========================================================
echo   [ERROR] Service startup timed out after !max_attempts! seconds
echo ========================================================
echo.
if !BACKEND_READY! equ 1 (
    echo   [OK]   Backend:  Responding on %BACKEND_URL%
) else (
    echo   [FAIL] Backend:  Failed to respond on %BACKEND_HEALTH_URL%. Check the Backend terminal window.
)
if !FRONTEND_READY! equ 1 (
    echo   [OK]   Frontend: Responding on %FRONTEND_URL%
) else (
    echo   [FAIL] Frontend: Failed to respond on %FRONTEND_URL%. Check the Frontend terminal window.
)
echo.
echo Server terminal windows remain open with detailed logs.
echo Run STOP.bat to clean up any running processes.
echo.
goto FAILED

:SERVICES_READY
:: Record started PIDs safely in .nari_pids for STOP.bat (IPv4 + IPv6)
(
    for /f "tokens=5" %%P in ('netstat -ano -p TCP ^| findstr /R /C:":%FRONTEND_PORT% .*LISTENING" /C:":%BACKEND_PORT% .*LISTENING"') do echo %%P
    for /f "tokens=5" %%P in ('netstat -ano -p TCPv6 ^| findstr /R /C:":%FRONTEND_PORT% .*LISTENING" /C:":%BACKEND_PORT% .*LISTENING"') do echo %%P
) > "%PID_FILE%"

echo.
echo [OK] Both backend and frontend services verified!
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
