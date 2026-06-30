# 一键启动后端 + 移动端（真机调试）
# 用法: powershell -ExecutionPolicy Bypass -File .\scripts\start-dev.ps1

$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)

Write-Host "=== 启动畅聊开发环境 ===" -ForegroundColor Cyan

# 显示本机 IP
$ip = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object {
    $_.InterfaceAlias -notmatch 'Loopback' -and $_.IPAddress -notmatch '^169\.'
} | Select-Object -First 1).IPAddress

Write-Host "本机局域网 IP: $ip" -ForegroundColor Green
Write-Host "请确认 mobile/constants/theme.js 中 DEV_HOST = '$ip'" -ForegroundColor Yellow
Write-Host ""

Write-Host "正在新窗口启动后端 (server)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\server'; npm run dev"

Start-Sleep -Seconds 2

Write-Host "正在新窗口启动 Expo (mobile)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\mobile'; npx expo start --lan --port 8081"

Write-Host ""
Write-Host "完成！请用 Expo Go 扫描 mobile 窗口中的二维码" -ForegroundColor Green
Write-Host "测试账号: 管理员 13800000000/admin123  普通用户 13900000001/123456"
