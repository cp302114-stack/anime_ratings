@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required to launch AniVerse.
  echo Install it from https://nodejs.org and run this file again.
  pause
  exit /b 1
)
node serve.js
if errorlevel 1 pause
