# 案例全库 - 云部署指南

## 部署方案概览

```
┌─────────────────────────────────────────────────────────────┐
│                        用户访问                              │
│                    扫码 → Vercel 域名                        │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                     Vercel (前端)                           │
│              https://xxx.vercel.app                         │
│                  (静态网站托管)                               │
└─────────────────────────┬───────────────────────────────────┘
                          │ API 请求
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                  Railway (后端)                             │
│              https://xxx.railway.app                       │
│                   (Node.js 服务)                            │
└─────────────────────────┬───────────────────────────────────┘
                          │ 数据库连接
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                    Supabase (数据库)                        │
│               (已配置，自动连接)                            │
└─────────────────────────────────────────────────────────────┘
```

## 第一步：部署后端到 Railway

### 1.1 创建 Railway 账号
1. 访问 https://railway.app
2. 使用 GitHub 账号登录
3. 点击 "New Project" → "Deploy from GitHub repo"

### 1.2 连接 GitHub 仓库
1. 选择你的仓库
2. Railway 会自动检测 Node.js 项目

### 1.3 设置环境变量
在 Railway 项目的 "Variables" 中添加：

| 变量名 | 值 | 说明 |
|--------|-----|------|
| `COZE_SUPABASE_URL` | 从 Coze 平台获取 | Supabase 连接地址 |
| `COZE_SUPABASE_ANON_KEY` | 从 Coze 平台获取 | Supabase 匿名密钥 |
| `COZE_SUPABASE_SERVICE_ROLE_KEY` | 从 Coze 平台获取 | Supabase 服务密钥 |
| `NODE_ENV` | `production` | 生产环境 |
| `PORT` | `5000` | 端口号 |

### 1.4 获取后端地址
部署完成后，在 Railway 的 "Settings" → "Networking" 中获取公共域名，例如：
```
https://nursing-cases-api.up.railway.app
```

---

## 第二步：部署前端到 Vercel

### 2.1 修改 API 地址
在后端地址获取后，需要修改前端代码。

编辑 `/client/app.config.ts`，添加后端地址：

```typescript
"extra": {
  "backendUrl": "你的Railway后端地址"
}
```

### 2.2 创建 Vercel 账号
1. 访问 https://vercel.com
2. 使用 GitHub 账号登录

### 2.3 导入项目
1. 点击 "Add New" → "Project"
2. 选择你的 GitHub 仓库
3. 配置构建命令：
   - **Build Command**: `pnpm expo export:web`
   - **Output Directory**: `dist`
   - **Install Command**: `pnpm install`

### 2.4 设置环境变量
在 Vercel 项目的 "Environment Variables" 中添加：

| 变量名 | 值 |
|--------|-----|
| `EXPO_PUBLIC_BACKEND_BASE_URL` | `https://xxx.railway.app` |

### 2.5 部署
点击 "Deploy"，等待构建完成。

---

## 第三步：生成二维码

### 3.1 获取访问地址
Vercel 部署完成后，你会获得一个域名，例如：
```
https://nursing-cases.vercel.app
```

### 3.2 生成二维码
1. 访问 https://www.qrcode-monkey.com
2. 在 URL 框中输入你的 Vercel 地址
3. 点击 "Create QR Code"
4. 下载二维码图片

### 3.3 打印二维码
将二维码打印出来，贴在病房护士站或办公区域。

---

## 第四步：使用

用户只需用微信/浏览器扫描二维码，即可直接访问应用，无需下载 App！

---

## 成本估算

| 服务 | 费用 | 说明 |
|------|------|------|
| Railway | 免费 | 每月 500 小时/月 |
| Vercel | 免费 | 每月 100GB 带宽 |
| Supabase | 免费 | 已包含在 Coze 平台中 |

**总成本：0元/月**

---

## 故障排除

### 后端部署失败
- 检查环境变量是否正确配置
- 查看 Railway 日志排查错误

### 前端无法连接后端
- 确认 `EXPO_PUBLIC_BACKEND_BASE_URL` 设置正确
- 检查后端 CORS 配置

### 数据库连接失败
- 确认 Supabase 环境变量正确
- 检查 Supabase 项目状态
