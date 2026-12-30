@echo off
setlocal EnableExtensions
cd /d "%~dp0"
title Lyvo Portfolio

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js was not found. Please install Node.js 20+ first.
  pause
  exit /b 1
)

node "%~dp0start.mjs"
if errorlevel 1 (
  echo.
  echo [ERROR] Failed to start the project. Check the output above.
  pause
  exit /b 1
)
