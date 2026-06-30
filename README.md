# 微信风格 IM 即时通讯 App

React Native (Expo) + Node.js + Express + Socket.IO + MongoDB

## 项目结构

```
├── server/                 # 后端
│   ├── models/             # MongoDB Schema
│   ├── routes/             # 路由
│   ├── controllers/        # 控制器
│   ├── services/           # 业务逻辑
│   ├── socket/             # Socket.IO
│   ├── middleware/         # 中间件
│   ├── scripts/seed.js     # 种子数据
│   └── app.js
├── mobile/                 # React Native 前端
│   ├── screens/            # 10+ 页面
│   ├── components/         # UI 组件
│   ├── navigation/         # Tab + Stack 导航
│   ├── services/           # API + Socket
│   ├── store/              # Auth Context
│   └── constants/          # 主题色
└── README.md
```

## 环境要求

- Node.js 18+
- **无需安装 MongoDB**（默认使用内存数据库）
- Expo Go App（手机测试，可选）

## 一、启动后端（无需 MongoDB）

项目默认开启 **内存数据库模式**（`USE_MEMORY_DB=true`），不需要安装 MongoDB，直接运行即可：

```bash
cd server
npm install
npm run dev
```

首次启动会自动创建测试账号，控制台会输出：

```
MongoDB connected (内存模式，无需安装 MongoDB)
测试账号 - 管理员: 13800000000 / admin123
测试账号 - 普通用户: 13900000001 / 123456
Server running on http://0.0.0.0:3000
```

> **注意**：内存模式下，重启服务后聊天记录会清空，测试账号会自动重建。

### 可选：使用真实 MongoDB（数据持久化）

**方式一：Docker（推荐）**

```bash
# 项目根目录
docker compose up -d

# 编辑 server/.env
USE_MEMORY_DB=false
MONGODB_URI=mongodb://127.0.0.1:27017/im_app

cd server && npm run dev
```

**方式二：MongoDB Atlas 云数据库**

编辑 `server/.env`：

```env
USE_MEMORY_DB=false
MONGODB_URI=mongodb+srv://用户名:密码@cluster.xxxxx.mongodb.net/im_app
```

然后执行 `npm run seed` 创建测试账号（若数据库为空会自动创建）。

## 二、启动移动端

```bash
cd mobile
npm install
npx expo start
```

## 三、配置 API 地址

编辑 `mobile/constants/theme.js`：

- **Android 模拟器**：默认 `10.0.2.2`（已配置）
- **iOS 模拟器**：改为 `localhost`
- **真机调试**：改为你电脑的局域网 IP，例如 `192.168.1.100`

```javascript
const DEV_HOST = '192.168.1.100'; // 真机时使用
```

## 四、功能说明

### 用户系统
- 手机号注册（无短信验证码）
- 图形验证码
- JWT 登录
- 修改昵称/头像

### 聊天系统
- 私聊（必须好友关系）
- 群聊（Socket Room）
- 消息类型：text / image / 表情
- **历史消息分页加载**（上滑加载更多）
- **消息先 HTTP 存库，再 Socket 广播**

### 好友系统
- 普通用户只能添加管理员
- 好友申请需审核（同意/拒绝/拉黑）
- **扫码加好友**（我的二维码 / 扫一扫）

### 群聊系统
- 仅管理员可创建群
- 入群需审核
- 角色：owner / admin / member
- 禁言 / 踢人 / 群公告

## 五、API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/auth/captcha | 获取验证码 |
| POST | /api/auth/register | 注册 |
| POST | /api/auth/login | 登录 |
| GET | /api/friends/list | 好友列表 |
| POST | /api/friends/request | 发送好友申请 |
| POST | /api/chat/messages | 发送消息 |
| GET | /api/chat/conversations | 会话列表 |
| POST | /api/groups | 创建群（管理员） |

## 六、Socket 事件

| 事件 | 方向 | 说明 |
|------|------|------|
| joinRoom | Client → Server | 加入会话房间 |
| receiveMessage | Server → Client | 接收新消息 |
| sendMessage | Client → Server | **拒绝**（必须走 HTTP） |

## 七、UI 页面

1. 登录页（渐变 + 验证码）
2. 聊天列表
3. 私聊 / 群聊
4. 通讯录
5. 添加好友
6. 个人中心
7. 群管理
8. 消息通知
9. 设置
10. 发现

## 八、快速体验流程

1. 启动后端（`cd server && npm run dev`）+ 移动端（`cd mobile && npx expo start`）
2. 用 `13900000001` 登录普通用户
3. 添加好友 → 搜索管理员 `13800000000` → 发送申请
4. 用管理员账号登录 → 同意好友申请
5. 普通用户发起私聊
6. 管理员创建群聊 → 邀请成员
