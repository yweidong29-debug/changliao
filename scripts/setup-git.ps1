# 畅聊项目 - Git 初始化脚本（手机 Cursor Remote Control 需要）
# 用法：在 PowerShell 中右键「以管理员身份运行」或在项目根目录执行：
#   powershell -ExecutionPolicy Bypass -File .\scripts\setup-git.ps1

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
Set-Location $root

Write-Host "=== 畅聊 Git 初始化 ===" -ForegroundColor Cyan
Write-Host "项目目录: $root"

# 检查 Git
$git = Get-Command git -ErrorAction SilentlyContinue
if (-not $git) {
    Write-Host "未检测到 Git，正在通过 winget 安装 Git..." -ForegroundColor Yellow
    winget install --id Git.Git -e --accept-package-agreements --accept-source-agreements
    $env:Path = [System.Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path", "User")
}

git --version

if (-not (Test-Path ".git")) {
    git init
    Write-Host "已创建 Git 仓库" -ForegroundColor Green
} else {
    Write-Host "Git 仓库已存在" -ForegroundColor Green
}

git config user.email 2>$null
if ($LASTEXITCODE -ne 0) {
    git config user.email "you@example.com"
    git config user.name "changliao-dev"
    Write-Host "已设置临时 Git 用户名（可在 GitHub 注册后自行修改）" -ForegroundColor Yellow
}

git add .
git status

$committed = git log -1 --oneline 2>$null
if (-not $committed) {
    git commit -m "init: 畅聊 IM 项目初始提交"
    Write-Host "已完成首次提交" -ForegroundColor Green
} else {
    Write-Host "已有提交记录，跳过 init commit" -ForegroundColor Green
}

Write-Host ""
Write-Host "=== 下一步：推送到 GitHub（手机 Cursor 必需）===" -ForegroundColor Cyan
Write-Host "1. 打开 https://github.com/new 创建空仓库（不要勾选 README）"
Write-Host "2. 复制仓库地址，例如: https://github.com/你的用户名/changliao.git"
Write-Host "3. 在本目录执行:"
Write-Host '   git remote add origin https://github.com/你的用户名/changliao.git'
Write-Host "   git branch -M main"
Write-Host "   git push -u origin main"
Write-Host ""
Write-Host "=== 手机 Cursor Remote Control ===" -ForegroundColor Cyan
Write-Host "1. 电脑 Cursor -> Settings -> Agents -> 开启 Remote Control"
Write-Host "2. 手机安装 Cursor App，登录同一账号"
Write-Host "3. 电脑保持开机、联网，在手机上继续对话即可"
