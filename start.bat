@echo off
chcp 65001 >nul
title 菜鸟驿站（模仿与制作）启动器 - 万逸泽 24001010412
cd /d "%~dp0backend"

echo ======================================================
echo  菜鸟驿站（模仿与制作）  高级网页设计I 三级项目
echo  作者：万逸泽  学号：24001010412  班级：24004
echo ======================================================

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo [错误] 没有检测到 Node.js
  echo 请先安装 Node.js 18 / 20 / 22 LTS：https://nodejs.org/
  echo.
  pause
  exit /b 1
)

netstat -ano | findstr /R /C:":3000 .*LISTENING" >nul 2>nul
if not errorlevel 1 (
  echo.
  echo [提示] 端口 3000 已被占用。
  echo 请先关闭占用该端口的程序，或在 backend\.env 中把 WAN_PORT 改成其他端口。
  echo.
  pause
  exit /b 1
)

if not exist "node_modules\express\package.json" (
  echo.
  echo [1/2] 首次运行，正在安装依赖（需要联网，约 1 分钟）...
  call npm install
  if errorlevel 1 (
    echo.
    echo [错误] 依赖安装失败。
    echo 请确认网络正常，并使用 Node.js 18 / 20 / 22 LTS 版本后重试。
    echo.
    pause
    exit /b 1
  )
)

echo.
echo [2/2] 正在启动服务，启动后自动打开浏览器...
echo  前台首页：http://localhost:3000/
echo  后台管理：http://localhost:3000/admin/login.html
echo  演示账号：wan_admin / 123456   （普通用户 wanyize / 123456）
echo  关闭本窗口即可停止服务。
echo.

start "" powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Seconds 3; Start-Process 'http://localhost:3000/'"
call node server.js
pause
