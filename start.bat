@echo off
setlocal EnableExtensions
cd /d "%~dp0"
title Lyvo Portfolio

if not defined PORT set PORT=3000

echo ==========================================
echo   Lyvo Portfolio - Starting project
echo ==========================================
echo.

where npm >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js / npm was not found. Please install Node.js first.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo [1/4] Installing dependencies...
  call npm install
  if errorlevel 1 goto :fail
) else (
  echo [1/4] Dependencies already installed.
)

echo [2/4] Preparing database...
call npx prisma migrate deploy
if errorlevel 1 goto :fail
call npx prisma generate
if errorlevel 1 goto :fail

echo [3/4] Building project...
call npm run build
if errorlevel 1 goto :fail

echo [4/4] Starting server at http://localhost:%PORT% ...
echo Portfolio:   http://localhost:%PORT%/ar
echo Admin panel: http://localhost:%PORT%/ar/admin
echo.
if not defined LYVO_NO_BROWSER (
  start "" /min powershell -NoProfile -ExecutionPolicy Bypass -Command "Start-Sleep -Seconds 3; Start-Process 'http://localhost:%PORT%/ar'; Start-Process 'http://localhost:%PORT%/ar/admin'"
)

call npm run start -- -p %PORT%
goto :eof

:fail
echo.
echo [ERROR] Failed to start the project. Check the output above.
pause
exit /b 1
