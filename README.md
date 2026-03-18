# 🖼️ Quick BG Remover

一键去除图片背景的工具，基于 Cloudflare Workers + Remove.bg API。

## 功能特性

- 🚀 快速上传，立即处理
- 💾 内存处理，无需存储
- ☁️ Cloudflare 全球 CDN 加速
- 📱 响应式设计，支持移动端

## 技术栈

- **后端**: Cloudflare Workers
- **核心API**: Remove.bg
- **部署**: Cloudflare

## 部署步骤

### 1. 准备工作

- 注册 [Cloudflare](https://cloudflare.com) 账号
- 注册 [Remove.bg](https://www.remove.bg/api) 获取 API Key（免费 50 张/月）

### 2. 安装 Wrangler

```bash
npm install -g wrangler
```

### 3. 登录 Cloudflare

```bash
wrangler login
```

### 4. 设置 API Key

```bash
cd bg-remover
wrangler secret put REMOVE_BG_API_KEY
# 输入你的 Remove.bg API Key
```

### 5. 部署

```bash
wrangler deploy
```

部署完成后会返回一个 URL，例如：
```
https://bg-remover.your-username.workers.dev
```

## 本地开发

```bash
wrangler dev
```

## 成本

| 服务 | 免费额度 | 超出费用 |
|------|----------|----------|
| Cloudflare Workers | 100k 请求/月 | $0.013/百万请求 |
| Cloudflare 带宽 | 1GB/月 | $0.015/GB |
| Remove.bg API | 50 张/月 | $0.02/张 |

## 许可证

MIT
