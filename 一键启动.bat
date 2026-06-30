@echo off
chcp 65001 >nul
title 畅聊 - 一键启动开发环境
cd /d "%~dp0"

echo ========================================
echo   畅聊 IM - 一键启动
echo   本机 IP 应为: 192.168.1.46
echo ========================================
echo.

echo [1/2] 启动后端 server ...
start "畅聊-后端" cmd /k "cd /d %~dp0server && npm run dev"

timeout /t 3 /nobreak >nul

echo [2/2] 启动 Expo 移动端 ...
start "畅聊-Expo" cmd /k "cd /d %~dp0mobile && npx expo start --lan --port 8081"

echo.
echo 完成！请用 Expo Go 扫描 Expo 窗口中的二维码
echo 测试账号: 13800000000 / admin123
echo           13900000001 / 123456
echo.
pause
