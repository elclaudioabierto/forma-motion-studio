@echo off
cd /d "%~dp0"
if not exist node_modules\esbuild (
  echo Run npm ci in this folder first.
  pause
  exit /b 1
)
call npm run build
if errorlevel 1 exit /b 1
node open.cjs
if errorlevel 1 pause
