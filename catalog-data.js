// Auto-generated from projects.json by scripts/sync_workspace_apps.py
// Enables offline file:// browsing without CORS errors.
window.STAR_AI_HUB_CATALOG = {
  "site": {
    "name": "Star AI Hub",
    "tagline": "精选自研 AI 软件与自动化工具中心 · 免费下载 · 在线即用 · 内测抢先体验",
    "author": "Star Studio",
    "licenseNotice": "本门户展示软件均为原创发行产物。公开页面仅提供使用说明、在线工具与编译安装包分发，核心源码受版权保护。",
    "contactUrl": "https://github.com/watsoncdus/star-ai-hub/issues",
    "baseUrl": "https://watsoncdus.github.io/star-ai-hub/",
    "leadCapture": {
      "webhookUrl": "",
      "contactEmail": "",
      "githubIssueNewUrl": "https://github.com/watsoncdus/star-ai-hub/issues/new",
      "wechatHint": "纯静态门户不会自动上传隐私；可点击复制申请单发给开发者微信，或通过上方公开反馈通道提交。"
    },
    "analytics": {
      "provider": "",
      "token": ""
    }
  },
  "projects": [
    {
      "id": "xingjiang-papershift",
      "name": "星降 AI · 英文学术论文非对称回译降 AI 工作台 (PaperShift Workbench)",
      "shortDesc": "去程大模型拆解长难句为直白中文、回程本地纯传统 NMT（OPUS-MT / NLLB）打散统计指纹的英文学术论文保格式降 AI 与五维审查工作台，内置四大代码级硬红线。",
      "category": "AI 学术工具",
      "status": "released",
      "allowWaitlist": true,
      "waitlistLabel": "申请 CUDA 离线增强包 / 定制支持",
      "version": "v1.0.0",
      "updatedAt": "2026-12-17",
      "icon": "PS",
      "accent": "#0ea5e9",
      "platforms": [
        "Windows"
      ],
      "tags": [
        "非对称回译降 AI",
        "Word 保格式",
        "四大代码级红线",
        "闭源发行"
      ],
      "liveUrl": "",
      "downloads": [
        {
          "platform": "Windows 10 / 11 (64 位 · 免 Python / 免 Node 独立编译包)",
          "label": "下载 Windows 发行包 (.zip)",
          "url": "https://github.com/watsoncdus/star-ai-hub/releases/download/xingjiang-papershift-v1.0.0/PaperShiftWorkbench-v1.0.0-win64.zip",
          "mirrorUrl": "",
          "size": "20.06 MB",
          "sha256": "c48ca321fe62fe167f142dc98dc7eff6561a105a2291ee810010eb66ab98bbf3"
        }
      ],
      "features": [
        "前后端一体化 Windows 64 位独立编译发行：无需预装 Python 或 Node.js，解压后双击 PaperShiftWorkbench.exe 即可在本地浏览器直接开启完整工作台",
        "非对称异构回译引擎：去程支持任意 OpenAI 兼容接口（DeepSeek / OpenAI / 通义千问 / 本地 Ollama）主动拆解长难句，回程支持外挂本地纯传统 NMT（OPUS-MT / NLLB）彻底打散 LLM 统计指纹",
        "Word（.docx）四步保格式流水线：自动跳过标题样式（Heading 1~9）、独立公式块与 References 全部条目（0 积分），保留表格、图片、脚注与原位排版",
        "四大代码级硬红线：句内引文/公式/数值硬锁定、强制保留自然翻译腔（禁用黑盒风格润色）、EditBudgetGuard 最小粒度词级修复熔断、抽取式删句字数校准",
        "100% 本地数据隐私与闭源保护：SQLite 任务历史、术语词库与积分账本全部存储于本机目录，公开门户仅分发编译运行产物与安装文档，核心源码完全私有隔离"
      ],
      "installSteps": [
        "点击上方「下载 Windows 发行包 (.zip)」并核对 SHA256 校验值。",
        "将压缩包完整解压至不含特殊字符的本地目录（推荐如 D:\\PaperShiftWorkbench\\，保持 PaperShiftWorkbench.exe 与 _internal 同目录）。",
        "双击 PaperShiftWorkbench.exe 启动本地工作台（首次运行若出现 Windows SmartScreen 提示，点击「更多信息 → 仍要运行」），程序会自动生成默认 .env 并在浏览器打开 http://127.0.0.1:8000/。",
        "默认内置零依赖离线演示模式便于体验全流程；打开目录内 .env 填入您的 DeepSeek / OpenAI / Ollama 接口即可启用真实去程引擎，并可按 INSTALL.md 挂载本地 CUDA OPUS-MT / NLLB 回程模型。"
      ],
      "changelog": [
        "v1.0.0 (2026-12-17)：首个公开发布的 Windows 64 位前后端一体化闭源编译发行版（免 Python / 免 Node.js）；集成文本与 .docx 四步保格式流水线、Turnitin 反对称去排比规则、嵌套公式与代码块保护、五维译后审查评分卡与抽取式字数校准面板。"
      ],
      "license": "闭源专有许可 · 公开门户仅分发编译后的 Windows 运行产物与安装使用说明，核心算法与私有源代码完全隔离保护；仅供合规学术辅助与译后校对评估使用",
      "order": 10,
      "tier": "flagship",
      "downloadablePlatforms": [
        "Windows"
      ],
      "waitlistPlatforms": [],
      "coverImage": "assets/previews/xingjiang-papershift.svg",
      "screenshots": [
        {
          "src": "assets/previews/xingjiang-papershift.svg",
          "caption": "产品能力与架构预览示意图"
        }
      ]
    },
    {
      "id": "xingbian",
      "name": "星变 · 实时 AI 变声与防穿帮视觉控制台 (XingBian)",
      "shortDesc": "纯本地离线的实时 AI 变声与防穿帮四模式虚拟摄像头控制台，无缝路由至腾讯会议 / Zoom，支持外挂 RVC v2 / Seed-VC / FasterLivePortrait ONNX 模型与动态主从音画对齐。",
      "category": "AI 音视频",
      "status": "released",
      "allowWaitlist": true,
      "waitlistLabel": "申请 Windows RTX 4090 版 / 定制支持",
      "version": "v1.0.0",
      "updatedAt": "2026-12-21",
      "icon": "XB",
      "accent": "#6366f1",
      "platforms": [
        "macOS",
        "Windows"
      ],
      "tags": [
        "实时 AI 变声",
        "防穿帮变脸",
        "音画同步",
        "闭源发行"
      ],
      "liveUrl": "",
      "downloads": [
        {
          "platform": "macOS Apple Silicon (M1–M4 · 免 Python 原生编译包)",
          "label": "下载 macOS 发行包 (.dmg)",
          "url": "https://github.com/watsoncdus/star-ai-hub/releases/download/xingbian-v1.0.0/XingBian-v1.0.0-macOS-arm64.dmg",
          "mirrorUrl": "",
          "size": "166.50 MB",
          "sha256": "0ef1855794a518d65522045db14ed7bcac7ee28cfb15c4f775c19b209db7d4b5"
        }
      ],
      "features": [
        "100% 本地离线独立编译发行：无需预装 Python，17 个核心音视频与调度模块已编译为原生 ARM64 机器码，内置 Apple CoreML/ANE 硬件加速、MediaPipe 离线防穿帮追踪模型与 3 位高写实 AI 合成虚拟人",
        "双引擎低延迟实时变声：内置神经音色与纯 DSP 变调双引擎，同时开放即插即用本地 AI 插件槽（RVC v2 ONNX 音色权重与 Seed-VC 零样本流式克隆），配合会议级降噪、VAD 门限与 Watchdog 防卡顿熔断",
        "防穿帮四模式虚拟摄像头：自由切换参考人像驱动、原生面部重塑（肤色/五官/发色调整）、内置高写实 AI 虚拟人与风格化卡通化身，支持外挂 FasterLivePortrait ONNX，并内置手挡嘴、低头喝水、眼镜反光与大角度侧脸防穿帮护盾",
        "动态主从音画对齐与独立开关：支持「仅变声」「仅变脸」「音画同开」一键组合切换及 Cmd/Ctrl+Shift+V 紧急直通保护，自动将较快流对齐至较慢流确保会议口型与声音同步",
        "会议软件无缝路由：macOS 配合免费 BlackHole 2ch + OBS Virtual Camera、Windows 配合 VB-Cable + OBS Virtual Camera 即可直接接入腾讯会议与 Zoom，核心源码完全私有闭源保护"
      ],
      "installSteps": [
        "macOS Apple Silicon (M1/M2/M3/M4)：点击上方「下载 macOS 发行包 (.dmg)」并核对 SHA256 校验值。",
        "双击打开 .dmg 镜像，将 XingBian.app 拖入 Applications（应用程序）文件夹；首次打开右键点击「打开」（或在终端执行 xattr -cr /Applications/XingBian.app）并授予麦克风与摄像头权限。",
        "接入腾讯会议 / Zoom：安装免费虚拟声卡 BlackHole 2ch 与 OBS Studio（开启一次 OBS Virtual Camera）；在星变控制台将音频输出设为 BlackHole 2ch，在会议软件中分别选择 BlackHole 2ch 麦克风与 OBS Virtual Camera 摄像头。",
        "可选高阶外挂模型：首次运行后可将 RVC v2 ONNX、Seed-VC 或 FasterLivePortrait ONNX 权重放入 ~/Library/Application Support/XingBian/models/ 对应子目录即可热加载。",
        "Windows (NVIDIA RTX 4090 / CUDA) 独立安装包采用受邀打包分发，可点击「申请 Windows RTX 4090 版 / 定制支持」获取。"
      ],
      "changelog": [
        "v1.0.0 (2026-12-21 加固重编译版)：完成 78 轮独立对抗与实机质检（累计修复 303 项缺陷、1,342 项回归测试全过，第 76–78 轮全三面连续 3 轮 0 Bug 达标）；强化切隐私模式即时清空视频延迟队列防原画泄露、MediaPipe 并发锁与生命周期安全、本地 HTTP/WS 防 DNS 重绑定与 nosniff 头、ONNX 外部权重走私拦截、前端全 5 域并发与失败重对齐零分裂收敛、Windows VB-Audio Cable A/B 识别及 SOLA 无缝音频拼接，并完成只读挂载实机全栈验收。",
        "v1.0.0 (2026-12-17)：首个公开发布的 macOS Apple Silicon (arm64) 独立闭源发行版（.dmg）；经 12 轮对抗质检（240 项自动化回归）与 3 轮 Apple M3 实机测试验证（Core Audio BlackHole 2ch 多进程回环、OBS 虚拟摄像头推流、真实浏览器与闭源 App 验收，并修复局部配置补丁设备保留问题）。"
      ],
      "license": "闭源专有许可 · 公开门户仅分发编译后的运行产物与安装文档，核心源代码与私有素材完全隔离保护；人像与声音功能仅限本人或知情同意场景离线使用",
      "order": 20,
      "tier": "flagship",
      "downloadablePlatforms": [
        "macOS"
      ],
      "waitlistPlatforms": [
        "Windows"
      ],
      "coverImage": "assets/previews/xingbian.svg",
      "screenshots": [
        {
          "src": "assets/previews/xingbian.svg",
          "caption": "产品能力与架构预览示意图"
        }
      ]
    },
    {
      "id": "xing-unified-console",
      "name": "星八客 · 多平台矩阵统一指挥台 (Xing Unified Console)",
      "shortDesc": "面向多设备与多平台运营的一体化 Windows 桌面指挥台，集成星图定时发布、星说智能互动、星圈私域协同、实时未读聚合、可视化多机投屏与多级权限工作台。",
      "category": "AI 自动化",
      "status": "beta-waitlist",
      "allowWaitlist": true,
      "waitlistLabel": "申请内测 / 企业版部署",
      "version": "v6.0.44",
      "updatedAt": "2026-12-17",
      "icon": "X8",
      "accent": "#0f766e",
      "platforms": [
        "Windows"
      ],
      "tags": [
        "多平台矩阵",
        "桌面指挥台",
        "AI 拟稿防封",
        "闭源受邀分发"
      ],
      "liveUrl": "",
      "downloads": [],
      "features": [
        "原生 Windows Edge WebView2 商业桌面端，单实例托盘常驻、防重复启动，支持独立商业化部署",
        "统一整合星图图文发布、星说精准互动、星圈私域协同与实时未读收件箱，支持按优先等级分流与人工审核编辑",
        "内置公域防封敏感词校验、多渠道资料包钩子严格匹配、防刷屏冷却及闲时错峰防风控调度",
        "内置 scrcpy 与 ADB 运行时组件，支持多台 Android 终端集中绑定、一键高清投屏与可视化状态巡检",
        "支持自定义接入 DeepSeek、Gemini 及 OpenAI 兼容大模型接口，全部运行状态与配置本地独立存储，核心源码闭源保护"
      ],
      "installSteps": [
        "本项目采用闭源受邀分发机制，公开门户不提供二进制安装包直接下载，以保护核心算法与商业策略。",
        "请点击「申请内测 / 企业版部署」提交联系方式与团队设备规模，审核通过后将一对一发放专属授权安装包与部署指引。",
        "获得授权包后解压至本地 Windows 10/11 目录，填入您自己的大模型 API Key 并绑定 Android 设备即可启用。"
      ],
      "changelog": [
        "v6.0.44 (2026-12-17)：支持星图/星说/星圈统一调度、防焦点丢失 AI 拟稿编辑器、严格匹配资料包钩子引擎、闲时互加守护进程及内置 scrcpy/ADB 运行时，采用闭源受邀制面向企业与种子用户分发。"
      ],
      "license": "闭源商业软件 · 受邀内测与授权部署制（公开门户仅展示产品能力，不分发源码或公开二进制包）",
      "order": 30,
      "tier": "flagship",
      "downloadablePlatforms": [],
      "waitlistPlatforms": [
        "Windows"
      ],
      "coverImage": "assets/previews/xing-unified-console.svg",
      "screenshots": [
        {
          "src": "assets/previews/xing-unified-console.svg",
          "caption": "产品能力与架构预览示意图"
        }
      ]
    },
    {
      "id": "xing-voice-bridge",
      "name": "星八客实时语音桥 (XingVoiceBridge)",
      "shortDesc": "手机与电脑 AI 语音助手（Antigravity）之间的低延迟双向 24kHz PCM 语音桥，支持双端实时对话文字同步、多电脑一键热切换、锁屏保活与硬件级外放增响。",
      "category": "AI 语音工具",
      "status": "released",
      "allowWaitlist": true,
      "waitlistLabel": "申请桌面端 / iOS 内测",
      "version": "v3.6.0",
      "updatedAt": "2026-12-22",
      "icon": "VB",
      "accent": "#0284c7",
      "platforms": [
        "Android",
        "iOS",
        "macOS",
        "Windows"
      ],
      "tags": [
        "24kHz 低延迟语音",
        "实时双端文字",
        "多设备一键切换",
        "闭源发行"
      ],
      "liveUrl": "",
      "downloads": [
        {
          "platform": "Android 8.0+ (独立 APK · 免 Google Play)",
          "label": "下载 Android 原生客户端 (.apk)",
          "url": "https://github.com/watsoncdus/star-ai-hub/releases/download/xing-voice-bridge-v3.6.0/XingVoiceBridge_v3.6.0_Android.apk",
          "mirrorUrl": "",
          "size": "5.30 MB",
          "sha256": "f83e84d484eae6651c936593c16bec8c49a451cdfc245e5111b4df706e74ed4f"
        }
      ],
      "features": [
        "24kHz 单声道低延迟双向 PCM 语音传输，内置 220ms 自适应防抖缓冲与广播级电平均衡，句间停顿不断流",
        "Android 端采用原生 AudioRecord/AudioTrack 硬件 AEC 回声消除 + 外放增益与前台服务锁屏保活，免 Google Play 依赖",
        "双端实时通话文字同步：手机端与电脑端实时展示双方对话气泡，并支持在手机端直接打字下发指令",
        "多设备管理与一键热切换：同一部手机可保存多台 macOS / Windows 电脑配置，点选卡片即可毫秒级切换通话目标",
        "配套电脑端（macOS / Windows）支持自动唤醒桌面 AI 语音模式与虚拟声卡零回声路由，核心源码闭源保护"
      ],
      "installSteps": [
        "Android 手机：点击上方「下载 Android 原生客户端 (.apk)」，安装后允许麦克风、通知与相机（用于离线扫码）权限。",
        "打开应用后扫描或粘贴电脑端语音桥生成的专属配对二维码 / 链接，即可一键接通语音与实时文字同步。",
        "多台电脑用户可依次扫码保存设备名称（如「办公室 Windows」「随身 MacBook」），在顶部设备列表一键切换。",
        "macOS / Windows 桌面伴侣端与 iOS 原生客户端（TestFlight）目前采用闭源受邀分发，请点击「申请桌面端 / iOS 内测」获取专属安装包。"
      ],
      "changelog": [
        "v3.6.0 (2026-12-22)：正式上线 Android 原生 V2 签名 APK（零 Google Play 依赖）、双端实时通话文字同步、手机打字直发、多电脑一键热切换、广播级音频均衡与外放增响。"
      ],
      "license": "闭源商业发行 · 公开门户仅分发闭源编译客户端与使用说明，核心源码与私有中转服务完全隔离",
      "order": 40,
      "tier": "flagship",
      "downloadablePlatforms": [
        "Android"
      ],
      "waitlistPlatforms": [
        "iOS",
        "macOS",
        "Windows"
      ],
      "coverImage": "assets/previews/xing-voice-bridge.svg",
      "screenshots": [
        {
          "src": "assets/previews/xing-voice-bridge.svg",
          "caption": "产品能力与架构预览示意图"
        }
      ]
    },
    {
      "id": "web-software-factory",
      "name": "Web Software Factory 自动化流水线插件",
      "shortDesc": "面向 Antigravity 的端到端批量建站引擎：4 套母版模板、需求完整度评分、7 层质量门禁（含 Playwright 真浏览器校验）、自愈 Diff、增量迭代与一键发布。",
      "category": "AI 插件",
      "status": "released",
      "version": "v0.2.0",
      "updatedAt": "2026-12-22",
      "icon": "AI",
      "accent": "#4f46e5",
      "platforms": [
        "macOS",
        "Windows",
        "Linux"
      ],
      "tags": [
        "Antigravity 插件",
        "4 套母版模板",
        "7 层真浏览器门禁"
      ],
      "liveUrl": "",
      "downloads": [
        {
          "platform": "macOS / Linux / Windows (Python 3.9+ 通用发行包)",
          "label": "下载跨平台发行包 (.zip)",
          "url": "https://github.com/watsoncdus/star-ai-hub/releases/download/v0.2.0/web-software-factory-v0.2.0.zip",
          "mirrorUrl": "",
          "size": "101 KB",
          "sha256": "566372fe40cc23d6f87a336634705abcc67526ebec969fbf80e2b90c158a1bfb"
        }
      ],
      "features": [
        "内置 4 套高质量母版模板：static-web-tool（单页工具）、marketing-landing（营销落地页）、dashboard-app（数据看板 + CSV）、fullstack-mini（Python SQLite API + 离线前端）",
        "7 层确定性质量门禁：文件契约、HTML/SEO、JS/CSS 与 DOM ID 交叉检查、Node 语法、Spec 契约、HTTP 冒烟、测试脚本与 Playwright 真浏览器桌面/手机溢出及报错检测",
        "需求完整度评估（intake）与 Webhook 归一化入队，自愈 Diff 追踪、Token/费用监控与 --max-budget 成本熔断",
        "本地交互式控制台（preview）、保留 Git 历史的增量迭代（iterate）与一键同步 Star AI Hub（publish）"
      ],
      "installSteps": [
        "点击上方「下载跨平台发行包 (.zip)」下载 web-software-factory-v0.2.0.zip 并解压到任意目录（支持含空格/中文路径）。",
        "macOS 可双击 install.command 或在终端运行 ./install.sh；Linux 运行 ./install.sh；Windows 双击 install.bat（自动绕过 PowerShell ExecutionPolicy）。",
        "安装脚本会自动执行 python3 factory_cli.py doctor 检查环境，卸载只需运行 uninstall.sh 或 uninstall.ps1。",
        "进入解压后的 engine 目录运行 python3 factory_cli.py init && python3 factory_cli.py run --provider mock 即可验证完整流水线与 7 层浏览器门禁。"
      ],
      "changelog": [
        "v0.2.0 (2026-12-22)：升级至 4 套母版模板、Layer 7 Playwright 真浏览器运行时门禁、intake 需求评估/Webhook 入队、成本预算护栏、自愈 Diff、增量迭代、交互控制台、doctor 自检与双击安装/卸载脚本。",
        "v0.1.1 (2026-12-17)：移除全部本机硬编码路径实现真跨平台安装，升级多页子应用质量门禁与路径安全校验。",
        "v0.1.0 (2026-12-16)：首个稳定版本，通过 10 轮压力与浏览器实测。"
      ],
      "license": "闭源商业许可 · 仅授权个人评估与内部部署",
      "order": 50,
      "tier": "flagship",
      "downloadablePlatforms": [
        "macOS",
        "Windows",
        "Linux"
      ],
      "waitlistPlatforms": [],
      "coverImage": "assets/previews/web-software-factory.svg",
      "screenshots": [
        {
          "src": "assets/previews/web-software-factory.svg",
          "caption": "产品能力与架构预览示意图"
        }
      ]
    },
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
      "license": "免费使用 · 仅分发前端运行产物",
      "order": 60,
      "tier": "labs",
      "downloadablePlatforms": [
        "Web"
      ],
      "waitlistPlatforms": [],
      "coverImage": "assets/previews/json-toolkit.png",
      "screenshots": [
        {
          "src": "assets/previews/json-toolkit.png",
          "caption": "实时网页工具截图"
        }
      ]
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
      "license": "免费使用",
      "order": 70,
      "tier": "labs",
      "downloadablePlatforms": [
        "Web"
      ],
      "waitlistPlatforms": [],
      "coverImage": "assets/previews/focus-pomodoro.png",
      "screenshots": [
        {
          "src": "assets/previews/focus-pomodoro.png",
          "caption": "实时网页工具截图"
        }
      ]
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
      "license": "免费使用",
      "order": 80,
      "tier": "labs",
      "downloadablePlatforms": [
        "Web"
      ],
      "waitlistPlatforms": [],
      "coverImage": "assets/previews/compound-calc.png",
      "screenshots": [
        {
          "src": "assets/previews/compound-calc.png",
          "caption": "实时网页工具截图"
        }
      ]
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
      "license": "商业闭源软件 · 内测邀请制",
      "order": 90,
      "tier": "roadmap",
      "downloadablePlatforms": [],
      "waitlistPlatforms": [
        "macOS",
        "Windows"
      ],
      "coverImage": "assets/previews/star-desktop-assistant.svg",
      "screenshots": [
        {
          "src": "assets/previews/star-desktop-assistant.svg",
          "caption": "产品能力与架构预览示意图"
        }
      ]
    }
  ]
};
