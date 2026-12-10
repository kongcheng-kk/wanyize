@echo off
rem ============================================================
rem  File   : start.bat  (Windows one-click launcher)
rem  Project: Cainiao Station imitation - Web Design I
rem  Author : Wan Yize   ID 24001010412   Class 24004
rem  Note   : ASCII only on purpose, so it runs on any Windows
rem           regardless of system code page.
rem ============================================================
cd /d "%~dp0backend"
if errorlevel 1 (
  echo [ERROR] Cannot enter the backend folder.
  pause
  exit /b 1
)

echo ======================================================
echo  Cainiao Station - one-click launcher
echo  Author: Wan Yize   ID: 24001010412   Class: 24004
echo ======================================================

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo [ERROR] Node.js was not found.
  echo Please install Node.js 18 / 20 / 22 LTS from https://nodejs.org/
  echo.
  pause
  exit /b 1
)

netstat -ano | findstr "LISTENING" | findstr ":3000 " >nul 2>nul
if not errorlevel 1 (
  echo.
  echo [WARN] Port 3000 is already in use.
  echo Close the program that uses it, or change WAN_PORT in backend\.env
  echo.
  pause
  exit /b 1
)

if not exist "node_modules\express\package.json" (
  echo.
  echo [1/2] First run: installing dependencies, please wait...
  call npm install
  if errorlevel 1 (
    echo.
    echo [ERROR] npm install failed.
    echo Check the network, and use Node.js 20 or 22 LTS.
    echo.
    pause
    exit /b 1
  )
)

echo.
echo [2/2] Starting the server, the browser will open automatically...
echo  Home page : http://localhost:3000/
echo  Admin     : http://localhost:3000/admin/login.html
echo  Accounts  : wan_admin / 123456   (normal user: wanyize / 123456)
echo  Close this window to stop the server.
echo.

start "" powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Seconds 3; Start-Process 'http://localhost:3000/'"
call node server.js
pause
