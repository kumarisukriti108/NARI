@echo off
setlocal enabledelayedexpansion
title NARI-SHIELD 360 Stopper

set "ROOT_DIR=%~dp0"
if "%ROOT_DIR:~-1%"=="\" set "ROOT_DIR=%ROOT_DIR:~0,-1%"
cd /d "%ROOT_DIR%"

set "FRONTEND_PORT=3000"
set "BACKEND_PORT=5000"
for /f "usebackq tokens=*" %%P in (`node -e "const fs=require('fs');const v=fs.readFileSync('vite.config.ts','utf8').match(/port:\s*(\d+)/);console.log(v?v[1]:3000)" 2^>nul`) do set "FRONTEND_PORT=%%P"
for /f "usebackq tokens=*" %%P in (`node -e "const fs=require('fs');const s=fs.readFileSync('server/index.js','utf8').match(/PORT\s*=\s*process\.env\.PORT\s*\|\|\s*(\d+)/);console.log(s?s[1]:5000)" 2^>nul`) do set "BACKEND_PORT=%%P"

set "PID_FILE=%ROOT_DIR%\.nari_pids"

echo ========================================================
echo   NARI-SHIELD 360 - Stopping Servers
echo ========================================================
echo.

echo Stopping NARI-SHIELD server instances...

:: 1. Safely stop tracked process IDs recorded by RUN.bat
if exist "%PID_FILE%" (
    echo Stopping tracked server processes from .nari_pids...
    for /f "usebackq tokens=*" %%I in ("%PID_FILE%") do (
        if not "%%I"=="" (
            echo    Stopping PID %%I...
            taskkill /PID %%I /T /F >nul 2>&1
        )
    )
    del /f /q "%PID_FILE%" >nul 2>&1
)

:: 2. Close specific terminal windows started by RUN.bat
taskkill /FI "WINDOWTITLE eq NARI-SHIELD Backend (Port %BACKEND_PORT%)*" /T /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq NARI-SHIELD Frontend (Port %FRONTEND_PORT%)*" /T /F >nul 2>&1

ping 127.0.0.1 -n 2 >nul

:: 3. Verify ports are released (IPv4 and IPv6)
set "STILL_RUNNING=0"
for /f "tokens=2,5" %%A in ('netstat -ano -p TCP ^| findstr /R /C:":%FRONTEND_PORT% .*LISTENING" /C:":%BACKEND_PORT% .*LISTENING"') do (
    set "STILL_RUNNING=1"
)
for /f "tokens=2,5" %%A in ('netstat -ano -p TCPv6 ^| findstr /R /C:":%FRONTEND_PORT% .*LISTENING" /C:":%BACKEND_PORT% .*LISTENING"') do (
    set "STILL_RUNNING=1"
)

echo.
if "!STILL_RUNNING!"=="0" (
    echo [OK] NARI-SHIELD 360 servers stopped successfully.
    echo Ports %FRONTEND_PORT% and %BACKEND_PORT% are now clear.
) else (
    echo [WARNING] Port %FRONTEND_PORT% or %BACKEND_PORT% is still in use by another process not started by RUN.bat.
)
echo.
pause
