# SPEC — Star AI Hub（软件项目展示与下载门户）

- **Slug**: `star-ai-hub`
- **Template**: `static-web-tool`
- **定位**: 免费静态软件展示、文档说明与安装包分发门户（支持 GitHub Pages / Cloudflare Pages / 阿里云 Nginx 零改动部署）

## 核心架构原则

1. **源码与发布彻底分离**：核心软件源码留在你的私有仓库；本门户只放公开的静态展示页面、说明文档与编译产物下载直链，不泄露任何私有源码。
2. **数据驱动目录**：所有展示项目均由 `projects.json` 维护（自动生成离线兜底 `catalog-data.js`），新项目只需追加一条 JSON 记录并推送即可自动上线。
3. **三态分发模型**：
   - `web-live`：可直接在线打开使用的 Web 工具（自动聚合本流水线产出的工具站）
   - `released`：已发布的桌面客户端 / 插件（提供多平台 GitHub Releases 下载直链、备用镜像与 SHA256 校验）
   - `beta-waitlist`：商用前瞻 / 内测项目（仅展示概念、核心卖点与预约内测表单，保护未成熟实现）
4. **多电脑自动汇总**：内置 `.github/workflows/deploy-pages.yml` 支持 `push` 与跨仓库 `repository_dispatch` 自动更新并部署 GitHub Pages。
