@echo off
setlocal enabledelayedexpansion
title NARI-SHIELD 360 Stopper

set "ROOT_DIR=%~dp0"
if "%ROOT_DIR:~-1%"=="\" set "ROOT_DIR=%ROOT_DIR:~0,-1%"
cd /d "%ROOT_DIR%"

set "PID_FILE=%ROOT_DIR%\.nari_pids"

echo ========================================================
echo   NARI-SHIELD 360 - Stopping Servers
echo ========================================================
echo.

echo Stopping NARI-SHIELD server instances on ports 3000 and 5000...

:: 1. Safely stop only tracked process IDs recorded by RUN.bat
if not exist "%PID_FILE%" goto SKIP_PID_STOP
echo Stopping tracked processes from %PID_FILE%...
powershell -NoProfile -Command "$lines = Get-Content -Path '%PID_FILE%' -ErrorAction SilentlyContinue; foreach ($pidStr in $lines) { $id = $pidStr.Trim(); if ($id) { $p = Get-Process -Id $id -ErrorAction SilentlyContinue; if ($p -and ($p.ProcessName -in @('node', 'cmd', 'npm'))) { Write-Host ('   Stopping ' + $p.ProcessName + ' (PID ' + $id + ')'); Stop-Process -Id $id -Force -ErrorAction SilentlyContinue } } }; Remove-Item -Path '%PID_FILE%' -Force -ErrorAction SilentlyContinue"
:SKIP_PID_STOP

:: 2. Close specific terminal windows started by RUN.bat
taskkill /FI "WINDOWTITLE eq NARI-SHIELD Backend (Port 5000)*" /T /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq NARI-SHIELD Frontend (Port 3000)*" /T /F >nul 2>&1

:: 3. Double-check ports 3000 and 5000: stop only node/cmd processes listening on these ports
powershell -NoProfile -Command "Get-NetTCPConnection -LocalPort 3000,5000 -State Listen -ErrorAction SilentlyContinue | ForEach-Object { $proc = Get-Process -Id $_.OwningProcess -ErrorAction SilentlyContinue; if ($proc -and ($proc.ProcessName -eq 'node' -or $proc.ProcessName -eq 'cmd')) { Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue } }" >nul 2>&1

:: Wait briefly for OS socket release
ping 127.0.0.1 -n 2 >nul

:: 4. Verify ports are completely released
set "STILL_RUNNING=0"
for /f "tokens=*" %%P in ('powershell -NoProfile -Command "(Get-NetTCPConnection -LocalPort 3000,5000 -State Listen -ErrorAction SilentlyContinue).LocalPort"') do (
    set "STILL_RUNNING=1"
)

echo.
if "!STILL_RUNNING!"=="0" (
    echo [OK] NARI-SHIELD 360 servers stopped successfully.
    echo Ports 3000 and 5000 are now clear.
) else (
    echo [WARNING] Port 3000 or 5000 is still in use by an external application.
)
echo.
pause
