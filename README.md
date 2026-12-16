# Star AI Hub — 免费软件展示与分发门户站

> 源码私有隔离 · 静态门户免费托管（GitHub Pages / Cloudflare Pages / 阿里云 Nginx）· 多台电脑通过 GitHub Actions 自动汇聚发布

## 目录结构

```text
star-ai-hub/
├── index.html                                # 门户首页（搜索、筛选、卡片、详情与内测弹窗）
├── styles.css                                # 响应式深浅色样式（零外部 CDN 依赖）
├── app.js                                    # 前端交互逻辑（支持 HTTP 与 file:// 离线打开）
├── projects.json                             # ★ 核心软件目录数据（增改项目只需编辑这里）
├── catalog-data.js                           # 自动生成的离线兜底数据（由同步脚本维护）
├── apps/                                     # 自动收录的可在线体验 Web 工具站
├── scripts/
│   ├── sync_workspace_apps.py                # 同步本地流水线产物并刷新 catalog-data.js
│   └── notify-hub-workflow.example.yml       # 其它电脑私有仓库触发自动发布的 Actions 模板
├── .github/workflows/deploy-pages.yml        # GitHub Pages 自动验收与部署流水线
└── tests/verify.py                           # 门户自动化验收测试
```

---

## 一、如何保持核心源码闭源，同时免费对外展示与下载？

核心原则：**「私有源码仓库」与「公开展示/分发仓库」分离**。

1. **核心软件源码**：全部放在各自独立的 **Private（私有）** GitHub 仓库里，外人完全看不到源代码。
2. **Star AI Hub 门户仓库**：单独建一个 **Public** 仓库（如 `star-ai-hub`），只放本目录里的展示网页、`projects.json` 和编译好的公开安装包（上传到该仓库的 **GitHub Releases**，单个安装包免费支持到 2 GB）。
   - 访问者打开 `https://<你的用户名>.github.io/star-ai-hub/` **无需注册 GitHub 账号**，也**无需购买域名**，只能看到软件介绍、使用说明、内测预约入口和下载按钮，完全接触不到你的私有源码。
   - **可选方案**：如果你希望连门户仓库本身也设为 Private，可以直接免费绑定 **Cloudflare Pages**（支持从私有 GitHub 仓库免费部署且不限流量），或直接把本目录放到你自己的 **阿里云 Nginx** 静态目录中托管。

---

## 二、3 步免费上线到 GitHub Pages

1. 在 GitHub 上新建一个仓库（例如 `star-ai-hub`）。
2. 在本目录中把你的软件安装包发布到 GitHub Releases，并将下载链接填入 `projects.json`，然后同步并推送：
   ```bash
   python3 scripts/sync_workspace_apps.py
   python3 tests/verify.py
   git init && git branch -M main
   git add . && git commit -m "feat: launch Star AI Hub"
   git remote add origin https://github.com/<你的用户名>/star-ai-hub.git
   git push -u origin main
   ```
3. 打开 GitHub 仓库 → **Settings → Pages → Build and deployment → Source** 选择 **`GitHub Actions`**。
   推送完成后约 1 分钟，网站就会自动上线到 `https://<你的用户名>.github.io/star-ai-hub/`。

---

## 三、如何把其它电脑上的项目自动同步到 Star AI Hub？

本仓库已内置 `repository_dispatch` 监听（见 `.github/workflows/deploy-pages.yml`）：

1. 在 GitHub 为 `star-ai-hub` 仓库生成一个 Fine-grained PAT（仅授予 `star-ai-hub` 的 `Contents: Read and write` 权限）。
2. 在你其它电脑的私有项目仓库中，把 `scripts/notify-hub-workflow.example.yml` 复制为 `.github/workflows/publish-to-star-ai-hub.yml`，并在该仓库 Secrets 里填入 `HUB_DISPATCH_TOKEN`。
3. 以后其它电脑上的项目每次打版本标签（`git tag v1.0.0 && git push --tags`），就会自动把新版本说明和下载链接推送到 `Star AI Hub` 并触发 GitHub Pages 重新部署。

---

## 四、本地新增或修改展示项目

只需编辑 `projects.json`，然后运行：

```bash
python3 scripts/sync_workspace_apps.py
python3 tests/verify.py
```

每个项目的 `status` 支持三种形态：
- `"web-live"`：显示 **「在线体验 ↗」** 按钮（直接打开 `liveUrl`）。
- `"released"`：显示 **「下载安装」** 按钮（弹窗展示多平台下载链接、备用镜像与 SHA256 校验码）。
- `"beta-waitlist"`：显示 **「申请内测」** 按钮（面向未成熟/商用前瞻项目，只展示概念与预约内测表单）。
