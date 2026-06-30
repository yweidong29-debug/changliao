# 手机 Cursor 远程操作电脑 - 新手指南

## 我已经帮你做好的

- [x] 创建了 `.gitignore`（不上传 node_modules、.env 等）
- [x] 创建了 `一键启动.bat`（双击启动后端 + 手机预览）
- [x] 创建了 `初始化Git.bat`（双击初始化 Git）
- [x] 确认 `theme.js` 中 IP 为 `192.168.1.46`（与你电脑一致）

## 你现在只需做 3 件事

### 第 1 步：安装 Git（约 5 分钟，只需一次）

1. 浏览器打开：https://git-scm.com/download/win
2. 下载 64-bit 安装包，双击安装
3. **全部点「Next」即可**，不用改选项
4. 安装完成后**重启 Cursor**

### 第 2 步：初始化 Git 并推到 GitHub

1. 双击项目里的 **`初始化Git.bat`**
2. 打开 https://github.com/new 注册/登录 GitHub
3. 新建仓库名 `changliao`，**不要勾选** README
4. 在 Git Bash 或 CMD 里执行（把用户名换成你的）：

```
git remote add origin https://github.com/你的用户名/changliao.git
git branch -M main
git push -u origin main
```

### 第 3 步：开启手机 Remote Control

**电脑上：**
1. 打开 Cursor → 左下角齿轮 **Settings**
2. 找到 **Agents** → 打开 **Remote Control**
3. 可选：打开 **Keep this computer awake**（插电时不休眠）

**手机上（iPhone）：**
1. App Store 搜索 **Cursor** 安装
2. 登录与电脑**相同账号**
3. 打开 Inbox，能看到电脑上的 Agent 对话
4. 直接发指令，例如：「帮我在群里加一个功能」

---

## 日常开发（最简单）

不用手机 Cursor 也可以开发：

1. **双击 `一键启动.bat`**
2. 手机安装 **Expo Go**，连同一 WiFi
3. 扫 Expo 窗口里的二维码
4. 在**电脑 Cursor** 里改代码，手机自动刷新

---

## 测试账号

| 角色 | 手机号 | 密码 |
|------|--------|------|
| 管理员 | 13800000000 | admin123 |
| 普通用户 | 13900000001 | 123456 |

---

## 遇到问题

| 问题 | 解决 |
|------|------|
| 手机连不上后端 | 确认手机和电脑同一 WiFi，`theme.js` 里 IP 是 192.168.1.46 |
| Git 命令找不到 | 安装 Git 后重启电脑 |
| 手机 Cursor 看不到项目 | 必须先 push 到 GitHub |
| push 要密码 | GitHub 用 Personal Access Token，不用登录密码 |
