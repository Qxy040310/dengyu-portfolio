@echo off
chcp 65001 >nul
cd /d "%~dp0"

if not exist node_modules (
  echo Installing dependencies...
  call npm.cmd install
  if errorlevel 1 (
    echo Install failed. Please check Node.js and your network connection.
    pause
    exit /b 1
  )
)

echo Starting the portfolio site...
call npm.cmd run dev -- --open
