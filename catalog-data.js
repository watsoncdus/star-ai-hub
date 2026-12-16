// Auto-generated from projects.json by scripts/sync_workspace_apps.py
// Enables offline file:// browsing without CORS errors.
window.STAR_AI_HUB_CATALOG = {
  "site": {
    "name": "Star AI Hub",
    "tagline": "精选自研 AI 软件与自动化工具中心 · 免费下载 · 在线即用 · 内测抢先体验",
    "author": "Star Studio",
    "contactEmail": "hello@star-ai-hub.example",
    "licenseNotice": "本门户展示软件均为原创发行产物。公开页面仅提供使用说明、在线工具与编译安装包分发，核心源码受版权保护。"
  },
  "projects": [
    {
      "id": "json-toolkit",
      "name": "JSON 格式化与对比工具",
      "shortDesc": "本地离线 JSON 美化、按 Key 排序、一键压缩与双栏字段级 Diff 对比。",
      "category": "Web 工具",
      "status": "web-live",
      "version": "v1.0.0",
      "updatedAt": "2026-12-16",
      "icon": "{}",
      "accent": "#2563eb",
      "platforms": [
        "Web"
      ],
      "tags": [
        "离线可用",
        "开发者工具",
        "零上传隐私安全"
      ],
      "liveUrl": "apps/json-toolkit/index.html",
      "downloads": [],
      "features": [
        "一键美化并按字母自动排序所有 Key，方便人工阅读与代码评审",
        "支持单行压缩与实时 JSON 语法错误定位",
        "支持左右双栏嵌套对象与原始值 Diff 差异分析",
        "纯本地浏览器计算，数据绝不上传云端，支持深浅色主题切换"
      ],
      "installSteps": [
        "点击「在线体验」直接在浏览器中打开，无需安装任何软件。",
        "也可以通过浏览器「添加到主屏幕 / 安装应用」离线常驻使用。"
      ],
      "changelog": [
        "v1.0.0 (2026-12-16)：首个稳定版本，支持原始值 Diff、排序美化与深色模式。"
      ],
      "license": "免费使用 · 仅分发前端运行产物"
    },
    {
      "id": "focus-pomodoro",
      "name": "番茄钟与专注任务计时器",
      "shortDesc": "清爽无广告的 25/5/15 分钟专注倒计时、本地待办任务清单与今日番茄统计。",
      "category": "Web 工具",
      "status": "web-live",
      "version": "v1.0.0",
      "updatedAt": "2026-12-16",
      "icon": "25",
      "accent": "#e11d48",
      "platforms": [
        "Web"
      ],
      "tags": [
        "效率工具",
        "本地持久化",
        "免登录"
      ],
      "liveUrl": "apps/focus-pomodoro/index.html",
      "downloads": [],
      "features": [
        "专注 25 分钟 / 短休 5 分钟 / 长休 15 分钟一键切换",
        "待办任务回车即添、点击勾选完成、刷新页面不丢失（localStorage 容错存储）",
        "自动累计今日完成番茄数，极简界面零打扰"
      ],
      "installSteps": [
        "点击「在线体验」直接开始专注计时，支持桌面端与手机浏览器自适应。"
      ],
      "changelog": [
        "v1.0.0 (2026-12-16)：支持回车快速建任务、模式状态高亮与本地持久化。"
      ],
      "license": "免费使用"
    },
    {
      "id": "compound-calc",
      "name": "个人复利与定投收益计算器",
      "shortDesc": "实时测算本金、月定投、年化收益率与逐年资产增长柱状图，支持 Excel 兼容 CSV 导出。",
      "category": "Web 工具",
      "status": "web-live",
      "version": "v1.0.0",
      "updatedAt": "2026-12-16",
      "icon": "¥",
      "accent": "#059669",
      "platforms": [
        "Web"
      ],
      "tags": [
        "理财测算",
        "SVG 图表",
        "CSV 导出"
      ],
      "liveUrl": "apps/compound-calc/index.html",
      "downloads": [],
      "features": [
        "实时联动测算初始本金、每月定投、预期年化收益率与 1–50 年周期",
        "自动生成响应式 SVG 年度本金/复利堆叠柱状图与年度明细表",
        "导出带 UTF-8 BOM 的 CSV 文件，macOS/Windows Excel 直接打开不乱码"
      ],
      "installSteps": [
        "点击「在线体验」即可测算，点击页面内「导出 CSV 明细」即可保存表格。"
      ],
      "changelog": [
        "v1.0.0 (2026-12-16)：上线移动端自适应 SVG 柱状图与带 BOM 的 CSV 导出。"
      ],
      "license": "免费使用"
    },
    {
      "id": "web-software-factory",
      "name": "Web Software Factory 自动化流水线插件",
      "shortDesc": "面向 Antigravity 的端到端批量建站引擎：需求队列、标准脚手架、6 层确定性门禁与自愈修复闭环。",
      "category": "AI 插件",
      "status": "released",
      "version": "v0.1.0",
      "updatedAt": "2026-12-16",
      "icon": "AI",
      "accent": "#4f46e5",
      "platforms": [
        "macOS",
        "Windows",
        "Linux"
      ],
      "tags": [
        "Antigravity 插件",
        "批量自动化",
        "6 层质量门禁"
      ],
      "liveUrl": "",
      "downloads": [
        {
          "platform": "macOS / Linux",
          "label": "直接下载安装包 (.zip)",
          "url": "https://github.com/watsoncdus/star-ai-hub/releases/download/v0.1.0/web-software-factory-v0.1.0.zip",
          "mirrorUrl": "",
          "size": "62 KB",
          "sha256": "b8016c77921802b105f84eb152f3641d3d69f409c5cf82e95651001a802e49c1"
        },
        {
          "platform": "Windows",
          "label": "直接下载安装包 (.zip)",
          "url": "https://github.com/watsoncdus/star-ai-hub/releases/download/v0.1.0/web-software-factory-v0.1.0.zip",
          "mirrorUrl": "",
          "size": "62 KB",
          "sha256": "b8016c77921802b105f84eb152f3641d3d69f409c5cf82e95651001a802e49c1"
        }
      ],
      "features": [
        "SQLite WAL 持久化任务队列，支持多线程并发批量开发与断点续跑",
        "内置 6 层确定性质量门禁（文件契约、HTML/SEO、JS/CSS 语法与 DOM ID 交叉检查、Spec 契约、HTTP 冒烟、项目测试）",
        "门禁失败自动回传精准报错日志触发自愈补丁循环，超限生成人工诊断报告",
        "可插拔 AI Provider：支持本地 agy CLI、Gemini 4 API 与 OpenAI 兼容接口"
      ],
      "installSteps": [
        "点击上方「直接下载安装包 (.zip)」下载 web-software-factory-v0.1.0.zip 并解压。",
        "macOS / Linux 在解压目录运行 ./install.sh；Windows 在 PowerShell 运行 .\\install.ps1 即可自动安装 Antigravity 插件。",
        "进入 engine 目录运行 python3 factory_cli.py init && python3 factory_cli.py run --provider mock 即可验证完整流水线。",
        "接入真实模型时可切换 --provider agy、--provider gemini 或 --provider openai_compat。"
      ],
      "changelog": [
        "v0.1.0 (2026-12-16)：通过 10 轮严格压力与浏览器实测、24 项回归测试与 agy plugin validate --strict 校验。"
      ],
      "license": "闭源商业许可 · 仅授权个人评估与内部部署"
    },
    {
      "id": "star-desktop-assistant",
      "name": "Star 桌面自动化工作台（概念前瞻）",
      "shortDesc": "跨设备同步客户需求、一键打包并自动分发到 Star AI Hub 的桌面客户端，正在封闭内测中。",
      "category": "内测前瞻",
      "status": "beta-waitlist",
      "version": "Preview",
      "updatedAt": "2026-12-16",
      "icon": "★",
      "accent": "#7c3aed",
      "platforms": [
        "macOS",
        "Windows"
      ],
      "tags": [
        "闭源商业版",
        "内测预约",
        "跨设备同步"
      ],
      "liveUrl": "",
      "downloads": [],
      "features": [
        "自动接收来自表单、飞书或企微的客户需求并生成标准化任务单",
        "多台开发机通过 GitHub Actions 自动编译并汇总更新到统一官网",
        "内置授权校验与版本静默更新机制，保护核心商业逻辑"
      ],
      "installSteps": [
        "当前处于早期内测打磨阶段，暂未开放公开安装包下载。",
        "点击「申请内测」留下联系方式与使用场景，开放测试资格后将优先发送专属下载通道。"
      ],
      "changelog": [
        "Preview (2026-12-16)：开放概念展示与首批种子用户内测预约。"
      ],
      "license": "商业闭源软件 · 内测邀请制"
    }
  ]
};
