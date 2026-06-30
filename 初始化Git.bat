@echo off
chcp 65001 >nul
title 畅聊 - Git 初始化（手机 Cursor 需要）
cd /d "%~dp0"

echo ========================================
echo   Git 初始化 - 手机 Cursor Remote Control 必需
echo ========================================
echo.

where git >nul 2>&1
if errorlevel 1 (
    echo [错误] 未安装 Git！
    echo.
    echo 请手动安装 Git：
    echo   1. 打开 https://git-scm.com/download/win
    echo   2. 下载并安装（全部点下一步即可）
    echo   3. 安装完成后重新运行本脚本
    echo.
    echo 或在 PowerShell 执行: winget install Git.Git
    echo.
    pause
    exit /b 1
)

git --version
echo.

if not exist ".git" (
    git init
    echo 已创建 Git 仓库
)

git config user.email >nul 2>&1
if errorlevel 1 (
    git config user.email "you@example.com"
    git config user.name "changliao-dev"
)

git add .
git status
echo.

git log -1 >nul 2>&1
if errorlevel 1 (
    git commit -m "init: 畅聊 IM 项目初始提交"
    echo 已完成首次提交
) else (
    echo 已有提交记录
)

echo.
echo ========================================
echo   下一步：推送到 GitHub
echo ========================================
echo   1. 打开 https://github.com/new 创建空仓库
echo   2. 复制仓库地址，在本窗口执行：
echo.
echo      git remote add origin https://github.com/你的用户名/changliao.git
echo      git branch -M main
echo      git push -u origin main
echo.
echo   3. 电脑 Cursor - Settings - Agents - 开启 Remote Control
echo   4. 手机 Cursor App 登录同一账号即可远程操作
echo.
pause
