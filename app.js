(function () {
  function safeStorageGet(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value === null ? fallback : value;
    } catch (_) {
      return fallback;
    }
  }

  function safeStorageSet(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (_) {}
  }

  function isSafeUrl(raw) {
    if (typeof raw !== "string") return false;
    const url = raw.trim();
    if (!url || url.includes("\x00")) return false;
    if (/^https?:\/\//i.test(url)) return true;
    if (url.startsWith("//") || url.includes("..") || url.includes(":")) return false;
    return /^[A-Za-z0-9._/-]+(?:\?[A-Za-z0-9._=&%-]*)?(?:#[A-Za-z0-9._-]*)?$/.test(url);
  }

  function safeAccent(raw) {
    if (typeof raw === "string" && /^#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3})?(?:[0-9a-fA-F]{2})?$/.test(raw.trim())) {
      return raw.trim();
    }
    return "#3730a3";
  }

  function asStringList(val) {
    if (!Array.isArray(val)) return [];
    return val.filter((item) => typeof item === "string" && item.trim().length > 0).map((s) => s.trim());
  }

  function detectVisitorOS() {
    const ua = String((navigator.userAgentData && navigator.userAgentData.platform) || navigator.userAgent || "").toLowerCase();
    if (ua.includes("android")) return "Android";
    if (ua.includes("iphone") || ua.includes("ipad") || ua.includes("ipod") || ua.includes("ios")) return "iOS";
    if (ua.includes("mac")) return "macOS";
    if (ua.includes("win")) return "Windows";
    if (ua.includes("linux")) return "Linux";
    return "";
  }

  async function copyTextWithFallback(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {}
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "readonly");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return Boolean(ok);
    } catch (_) {
      return false;
    }
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function joinMeta(parts) {
    return parts.filter((p) => typeof p === "string" && p.trim().length > 0).map((p) => p.trim()).join(" · ");
  }

  const STATUS_META = {
    "web-live": { label: "在线即用", cls: "badge-live" },
    released: { label: "开放下载", cls: "badge-released" },
    "beta-waitlist": { label: "内测前瞻", cls: "badge-beta" },
  };

  const TIER_SECTIONS = [
    { key: "flagship", title: "精选旗舰产品", desc: "主打原创 AI 桌面软件、实时语音工具与自动化建站引擎" },
    { key: "labs", title: "工厂在线样板间", desc: "由 Web Software Factory 自动生成并验证的免费离线网页工具" },
    { key: "roadmap", title: "概念前瞻 / 路线图", desc: "早期打磨中项目，开放内测预约与需求反馈" },
  ];

  // DOM refs
  const rootEl = document.documentElement;
  const themeToggle = document.getElementById("theme-toggle");
  const statTotal = document.getElementById("stat-total");
  const statLive = document.getElementById("stat-live");
  const statDownload = document.getElementById("stat-download");
  const statBeta = document.getElementById("stat-beta");
  const searchInput = document.getElementById("search-input");
  const searchClear = document.getElementById("search-clear");
  const platformFilter = document.getElementById("platform-filter");
  const sortSelect = document.getElementById("sort-select");
  const osDetectBar = document.getElementById("os-detect-bar");
  const categoryFilters = document.getElementById("category-filters");
  const resultCount = document.getElementById("result-count");
  const statusBar = document.getElementById("status-bar");
  const projectsContainer = document.getElementById("projects-container");
  const emptyState = document.getElementById("empty-state");
  const resetFiltersBtn = document.getElementById("reset-filters-btn");

  const detailModal = document.getElementById("detail-modal");
  const detailBody = document.getElementById("detail-body");
  const detailCopyLink = document.getElementById("detail-copy-link");
  const detailClose = document.getElementById("detail-close");

  const lightboxModal = document.getElementById("lightbox-modal");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");

  const waitlistModal = document.getElementById("waitlist-modal");
  const waitlistForm = document.getElementById("waitlist-form");
  const waitlistProject = document.getElementById("waitlist-project");
  const waitlistContact = document.getElementById("waitlist-contact");
  const waitlistNote = document.getElementById("waitlist-note");
  const waitlistResult = document.getElementById("waitlist-result");
  const waitlistClose = document.getElementById("waitlist-close");

  // State
  const visitorOS = detectVisitorOS();
  let catalog = { site: {}, projects: [] };
  let activeCategory = "全部";
  let activePlatform = "all";
  let activeStatus = "all";
  let activeSort = "recommended";
  let searchQuery = "";
  let currentDetailProject = null;
  let lastTriggerEl = null;

  // Theme
  const savedTheme = safeStorageGet("star-ai-hub-theme", "");
  if (savedTheme === "dark" || savedTheme === "light") {
    rootEl.setAttribute("data-theme", savedTheme);
  }
  function syncThemeBtn() {
    const isDark = rootEl.getAttribute("data-theme") === "dark";
    themeToggle.setAttribute("aria-pressed", String(isDark));
    themeToggle.textContent = isDark ? "切换浅色" : "切换深色";
  }
  syncThemeBtn();
  themeToggle.addEventListener("click", () => {
    const next = rootEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
    rootEl.setAttribute("data-theme", next);
    safeStorageSet("star-ai-hub-theme", next);
    syncThemeBtn();
  });

  function showNotice(msg, kind) {
    if (!msg) {
      statusBar.hidden = true;
      statusBar.textContent = "";
      statusBar.className = "status-bar";
      return;
    }
    statusBar.hidden = false;
    statusBar.textContent = msg;
    statusBar.className = "status-bar" + (kind ? " " + kind : "");
  }

  function buildCanonicalUrl(appId) {
    try {
      const u = new URL(window.location.href);
      u.search = "";
      if (appId) u.searchParams.set("app", appId);
      return u.toString();
    } catch (_) {
      return appId ? "?app=" + encodeURIComponent(appId) : window.location.href;
    }
  }

  function syncUrlState(appId, push) {
    if (!window.history || typeof window.history.replaceState !== "function") return;
    try {
      const u = new URL(window.location.href);
      if (activeCategory !== "全部") u.searchParams.set("category", activeCategory);
      else u.searchParams.delete("category");
      if (activePlatform !== "all") u.searchParams.set("platform", activePlatform);
      else u.searchParams.delete("platform");
      if (activeStatus !== "all") u.searchParams.set("status", activeStatus);
      else u.searchParams.delete("status");
      if (activeSort !== "recommended") u.searchParams.set("sort", activeSort);
      else u.searchParams.delete("sort");
      if (searchQuery) u.searchParams.set("q", searchQuery);
      else u.searchParams.delete("q");
      if (appId) u.searchParams.set("app", appId);
      else u.searchParams.delete("app");

      if (push && typeof window.history.pushState === "function") {
        window.history.pushState({ modalApp: appId || null }, "", u.toString());
      } else {
        window.history.replaceState({ modalApp: appId || null }, "", u.toString());
      }
    } catch (_) {}
  }

  function applySiteMetadata(site) {
    if (!site || typeof site !== "object") return;
    const subEl = document.querySelector(".brand-subtitle");
    if (subEl && typeof site.tagline === "string" && site.tagline.trim()) {
      subEl.textContent = site.tagline.trim();
    }
    const footerEl = document.querySelector(".footer-notice");
    if (footerEl && typeof site.licenseNotice === "string" && site.licenseNotice.trim()) {
      footerEl.textContent = "";
      footerEl.appendChild(el("strong", "", String(site.name || "Star AI Hub")));
      footerEl.appendChild(document.createTextNode(" · " + site.licenseNotice.trim()));
    }
  }

  function maybeLoadAnalytics(site) {
    if (!site || !site.analytics || !window.location.protocol.startsWith("http")) return;
    const { provider, token } = site.analytics;
    if (provider === "cloudflare" && typeof token === "string" && /^[a-z0-9]{16,64}$/i.test(token)) {
      const s = document.createElement("script");
      s.defer = true;
      s.src = "https://static.cloudflareinsights.com/beacon.min.js";
      s.setAttribute("data-cf-beacon", JSON.stringify({ token }));
      document.head.appendChild(s);
    }
  }

  function getDownloadablePlatforms(project) {
    if (Array.isArray(project.downloadablePlatforms)) {
      return asStringList(project.downloadablePlatforms);
    }
    if (project.status === "web-live") return ["Web"];
    if (project.status === "released") return asStringList(project.platforms);
    return [];
  }

  function getWaitlistPlatforms(project) {
    if (Array.isArray(project.waitlistPlatforms)) {
      return asStringList(project.waitlistPlatforms);
    }
    if (project.status === "beta-waitlist") return asStringList(project.platforms);
    return [];
  }

  function updateStats(projects) {
    statTotal.textContent = String(projects.length);
    statLive.textContent = String(projects.filter((p) => p.status === "web-live").length);
    statDownload.textContent = String(projects.filter((p) => p.status === "released").length);
    statBeta.textContent = String(projects.filter((p) => p.status === "beta-waitlist").length);
  }

  function syncKpiButtons() {
    document.querySelectorAll(".stat-tile[data-status-filter]").forEach((btn) => {
      const isAct = btn.getAttribute("data-status-filter") === activeStatus;
      btn.classList.toggle("active", isAct);
      btn.setAttribute("aria-pressed", String(isAct));
    });
  }

  function renderOsDetectBar() {
    if (!visitorOS) {
      osDetectBar.hidden = true;
      return;
    }
    osDetectBar.hidden = false;
    osDetectBar.textContent = "";
    osDetectBar.appendChild(el("span", "muted", `检测到您当前使用 ${visitorOS}：`));
    const btn = el("button", "btn btn-ghost btn-sm", activePlatform === visitorOS ? "显示全部平台" : `仅看 ${visitorOS} 可用软件`);
    btn.type = "button";
    btn.addEventListener("click", () => {
      activePlatform = activePlatform === visitorOS ? "all" : visitorOS;
      platformFilter.value = activePlatform;
      syncUrlState(currentDetailProject ? currentDetailProject.id : null, false);
      renderOsDetectBar();
      renderProjects();
    });
    osDetectBar.appendChild(btn);
  }

  function syncPlatformFilterOptions(projects) {
    const existing = new Set(Array.from(platformFilter.options).map((opt) => opt.value.toLowerCase()));
    projects.forEach((p) => {
      asStringList(p.platforms).forEach((plat) => {
        if (!existing.has(plat.toLowerCase())) {
          const opt = document.createElement("option");
          opt.value = plat;
          opt.textContent = plat;
          platformFilter.appendChild(opt);
          existing.add(plat.toLowerCase());
        }
      });
    });
  }

  function renderCategoryPills(projects) {
    const seen = new Set(["全部"]);
    projects.forEach((p) => {
      if (typeof p.category === "string" && p.category.trim()) seen.add(p.category.trim());
    });
    categoryFilters.innerHTML = "";
    Array.from(seen).forEach((cat) => {
      const btn = el("button", "pill" + (cat === activeCategory ? " active" : ""), cat);
      btn.type = "button";
      btn.setAttribute("aria-pressed", String(cat === activeCategory));
      btn.addEventListener("click", () => {
        activeCategory = cat;
        syncUrlState(currentDetailProject ? currentDetailProject.id : null, false);
        renderCategoryPills(catalog.projects);
        renderProjects();
      });
      categoryFilters.appendChild(btn);
    });
  }

  function matchesFilter(project) {
    if (activeStatus !== "all" && project.status !== activeStatus) return false;
    if (activeCategory !== "全部" && String(project.category || "").trim() !== activeCategory) return false;
    if (activePlatform !== "all") {
      const plats = asStringList(project.platforms).map((s) => s.toLowerCase());
      if (!plats.includes(activePlatform.toLowerCase())) return false;
    }
    if (searchQuery) {
      const haystack = [
        String(project.name || ""),
        String(project.shortDesc || ""),
        String(project.category || ""),
        String(project.version || ""),
        ...asStringList(project.platforms),
        ...asStringList(project.tags),
        ...asStringList(project.features),
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(searchQuery)) return false;
    }
    return true;
  }

  function sortProjects(list) {
    const arr = list.slice();
    if (activeSort === "updated") {
      arr.sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")));
    } else if (activeSort === "name") {
      arr.sort((a, b) => String(a.name || "").localeCompare(String(b.name || ""), "zh"));
    } else {
      arr.sort((a, b) => (Number(a.order ?? 999) - Number(b.order ?? 999)));
    }
    return arr;
  }

  function lockBodyScroll(locked) {
    document.body.style.overflow = locked ? "hidden" : "";
  }

  function trapModalTab(modalEl, event) {
    if (event.key !== "Tab") return;
    const focusables = modalEl.querySelectorAll(
      'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function appendStepWithCommands(li, stepText) {
    // Turn command patterns like `xattr -cr /Applications/XingBian.app` or `./install.sh` into copyable chips safely
    const cmdRe = /(xattr -cr [^\s)]+|\.\/install\.sh|\.\\install\.ps1|python3? [A-Za-z0-9_./ -]+)/g;
    let lastIdx = 0;
    let m;
    while ((m = cmdRe.exec(stepText)) !== null) {
      if (m.index > lastIdx) {
        li.appendChild(document.createTextNode(stepText.slice(lastIdx, m.index)));
      }
      const cmd = m[0].trim();
      const chip = el("span", "cmd-chip");
      chip.appendChild(el("code", "", cmd));
      const cbtn = el("button", "btn btn-ghost btn-sm", "复制");
      cbtn.type = "button";
      cbtn.addEventListener("click", async () => {
        const ok = await copyTextWithFallback(cmd);
        cbtn.textContent = ok ? "已复制" : "失败";
        setTimeout(() => { cbtn.textContent = "复制"; }, 1800);
      });
      chip.appendChild(cbtn);
      li.appendChild(chip);
      lastIdx = m.index + m[0].length;
    }
    if (lastIdx < stepText.length) {
      li.appendChild(document.createTextNode(stepText.slice(lastIdx)));
    }
  }

  function openLightbox(src, caption) {
    if (!isSafeUrl(src)) return;
    lightboxImg.src = src;
    lightboxCaption.textContent = caption || "预览大图";
    lightboxModal.hidden = false;
    lightboxClose.focus();
  }

  function closeLightbox() {
    lightboxModal.hidden = true;
    lightboxImg.src = "";
    if (!detailModal.hidden) detailClose.focus();
  }

  function openDetailModal(project, triggerEl, skipHistoryPush) {
    currentDetailProject = project;
    lastTriggerEl = triggerEl || document.activeElement;
    detailBody.innerHTML = "";
    detailBody.scrollTop = 0;

    const headRow = el("div", "project-head");
    const ident = el("div", "project-identity");
    const icon = el("div", "project-icon", String(project.icon || "★").slice(0, 3));
    icon.style.background = safeAccent(project.accent);
    const titleWrap = el("div", "project-title-wrap");
    titleWrap.appendChild(el("h3", "project-title", String(project.name || project.id || "")));
    const metaLine = joinMeta([project.category, project.version, project.updatedAt ? "更新于 " + project.updatedAt : ""]);
    if (metaLine) titleWrap.appendChild(el("div", "project-meta", metaLine));
    ident.appendChild(icon);
    ident.appendChild(titleWrap);
    headRow.appendChild(ident);
    const meta = STATUS_META[project.status] || { label: String(project.status || ""), cls: "badge-released" };
    headRow.appendChild(el("span", "badge " + meta.cls, meta.label));
    detailBody.appendChild(headRow);

    detailBody.appendChild(el("p", "", String(project.shortDesc || "")));

    // Screenshot / Preview gallery
    const shots = Array.isArray(project.screenshots)
      ? project.screenshots.filter((s) => s && typeof s === "object" && isSafeUrl(s.src))
      : [];
    if (!shots.length && isSafeUrl(project.coverImage)) {
      shots.push({ src: project.coverImage, caption: "界面预览" });
    }
    if (shots.length > 0) {
      const gal = el("div", "gallery-row");
      shots.forEach((shot) => {
        const btn = el("button", "gallery-item");
        btn.type = "button";
        const img = document.createElement("img");
        img.src = shot.src;
        img.alt = String(shot.caption || project.name || "预览图");
        btn.appendChild(img);
        btn.appendChild(el("span", "gallery-cap", String(shot.caption || "点击放大查看")));
        btn.addEventListener("click", () => openLightbox(shot.src, shot.caption || project.name));
        gal.appendChild(btn);
      });
      detailBody.appendChild(gal);
    }

    // Action bar
    const actionBar = el("div", "card-actions");
    if (isSafeUrl(project.liveUrl)) {
      const liveLink = el("a", "btn", "立即在线体验 ↗");
      liveLink.href = project.liveUrl.trim();
      liveLink.target = "_blank";
      liveLink.rel = "noopener noreferrer";
      actionBar.appendChild(liveLink);
    }
    if (project.status === "beta-waitlist" || project.allowWaitlist) {
      const waitBtn = el("button", project.status === "beta-waitlist" ? "btn" : "btn btn-ghost", String(project.waitlistLabel || "申请内测 / 定制支持"));
      waitBtn.type = "button";
      waitBtn.addEventListener("click", () => {
        closeDetailModal(false, true);
        openWaitlistModal(project, lastTriggerEl);
      });
      actionBar.appendChild(waitBtn);
    }
    if (actionBar.childNodes.length > 0) detailBody.appendChild(actionBar);

    // Downloads section with OS matching, SHA256 verify commands, and security trust box
    const downloads = Array.isArray(project.downloads) ? project.downloads : [];
    const dlPlats = getDownloadablePlatforms(project);
    const wlPlats = getWaitlistPlatforms(project);
    if (downloads.length > 0) {
      const dlSec = el("div", "detail-section");
      dlSec.appendChild(el("h4", "", "安装包下载与完整性校验"));
      if (visitorOS && dlPlats.length > 0 && !dlPlats.some((p) => p.toLowerCase() === visitorOS.toLowerCase())) {
        const warn = el(
          "div",
          "license-box",
          `检测到您当前设备为 ${visitorOS}，公开安装包仅覆盖 ${dlPlats.join(" / ")}` +
            (wlPlats.length ? `；${wlPlats.join(" / ")} 版本目前为受邀内测/开发中。` : "。")
        );
        dlSec.appendChild(warn);
      }

      downloads.forEach((dl) => {
        if (!dl || typeof dl !== "object") return;
        const platText = String(dl.platform || "通用安装包");
        const isOsMatch = visitorOS && platText.toLowerCase().includes(visitorOS.toLowerCase());
        const box = el("div", "download-item" + (isOsMatch ? " recommended" : ""));
        const top = el("div", "download-top");
        const info = el("div");
        info.appendChild(el("strong", "", platText));
        if (dl.size) info.appendChild(el("span", "muted", " · " + String(dl.size)));
        if (isOsMatch) info.appendChild(el("span", "badge badge-rec", "推荐 · 适配当前设备"));
        top.appendChild(info);

        const linkGroup = el("div", "tag-row");
        if (isSafeUrl(dl.url)) {
          const primaryA = el("a", "btn", String(dl.label || "直接下载"));
          primaryA.href = dl.url.trim();
          primaryA.target = "_blank";
          primaryA.rel = "noopener noreferrer";
          linkGroup.appendChild(primaryA);
        }
        if (isSafeUrl(dl.mirrorUrl)) {
          const mirrorA = el("a", "btn btn-ghost", "国内备用镜像");
          mirrorA.href = dl.mirrorUrl.trim();
          mirrorA.target = "_blank";
          mirrorA.rel = "noopener noreferrer";
          linkGroup.appendChild(mirrorA);
        } else if (isSafeUrl(dl.url)) {
          const copyUrlBtn = el("button", "btn btn-ghost btn-sm", "复制下载直链");
          copyUrlBtn.type = "button";
          copyUrlBtn.addEventListener("click", async () => {
            const ok = await copyTextWithFallback(dl.url.trim());
            copyUrlBtn.textContent = ok ? "已复制链接" : "请手动复制";
            setTimeout(() => { copyUrlBtn.textContent = "复制下载直链"; }, 1800);
          });
          linkGroup.appendChild(copyUrlBtn);
        }
        top.appendChild(linkGroup);
        box.appendChild(top);

        if (!isSafeUrl(dl.mirrorUrl)) {
          box.appendChild(el("div", "muted", "提示：当前直链托管于 GitHub Releases；如遇网络较慢，可复制直链至支持断点续传的下载工具。"));
        }

        if (typeof dl.sha256 === "string" && dl.sha256.trim()) {
          const shaVal = dl.sha256.trim();
          const fileName = (() => {
            try { return decodeURIComponent(new URL(dl.url).pathname.split("/").pop() || "package.zip"); }
            catch (_) { return "package.zip"; }
          })();
          const shaRow = el("div", "sha-row");
          shaRow.appendChild(el("span", "", "SHA256: " + shaVal));
          const btnWrap = el("div", "tag-row");
          const copySha = el("button", "btn btn-ghost btn-sm", "复制校验码");
          copySha.type = "button";
          copySha.addEventListener("click", async () => {
            const ok = await copyTextWithFallback(shaVal);
            copySha.textContent = ok ? "已复制" : "失败";
            setTimeout(() => { copySha.textContent = "复制校验码"; }, 1800);
          });
          const isWin = visitorOS === "Windows";
          const verifyCmd = isWin
            ? `Get-FileHash "${fileName}" -Algorithm SHA256`
            : `shasum -a 256 "${fileName}"`;
          const copyCmd = el("button", "btn btn-ghost btn-sm", isWin ? "复制 Win 校验命令" : "复制 Mac/Linux 校验命令");
          copyCmd.type = "button";
          copyCmd.addEventListener("click", async () => {
            const ok = await copyTextWithFallback(verifyCmd);
            copyCmd.textContent = ok ? "已复制命令" : "失败";
            setTimeout(() => { copyCmd.textContent = isWin ? "复制 Win 校验命令" : "复制 Mac/Linux 校验命令"; }, 1800);
          });
          btnWrap.appendChild(copySha);
          btnWrap.appendChild(copyCmd);
          shaRow.appendChild(btnWrap);
          box.appendChild(shaRow);
        }
        dlSec.appendChild(box);
      });

      const trust = document.createElement("details");
      trust.className = "trust-box";
      const sum = document.createElement("summary");
      sum.textContent = "为什么首次运行可能弹出系统安全提示？（安全说明）";
      trust.appendChild(sum);
      trust.appendChild(
        el(
          "p",
          "muted",
          "独立开发者未购买高昂的年度商业签名证书（EV / Apple Developer ID）时，macOS Gatekeeper 或 Windows SmartScreen 会默认提示“未知开发者”。请在安装前务必核对上方 SHA256 校验值与 GitHub 官方 Release 一致。"
        )
      );
      dlSec.appendChild(trust);
      detailBody.appendChild(dlSec);
    } else if (project.status === "released") {
      detailBody.appendChild(el("div", "license-box", "当前版本暂未附带公开直链，请查看下方说明或申请获取安装包。"));
    }

    const features = asStringList(project.features);
    if (features.length > 0) {
      const featSec = el("div", "detail-section");
      featSec.appendChild(el("h4", "", "核心功能"));
      const ul = el("ul", "detail-list");
      features.forEach((f) => ul.appendChild(el("li", "", f)));
      featSec.appendChild(ul);
      detailBody.appendChild(featSec);
    }

    const steps = asStringList(project.installSteps);
    if (steps.length > 0) {
      const stepSec = el("div", "detail-section");
      stepSec.appendChild(el("h4", "", "安装与使用说明"));
      const ol = el("ol", "detail-list");
      steps.forEach((s) => {
        const li = document.createElement("li");
        appendStepWithCommands(li, s);
        ol.appendChild(li);
      });
      stepSec.appendChild(ol);
      detailBody.appendChild(stepSec);
    }

    const changelog = asStringList(project.changelog);
    if (changelog.length > 0) {
      const logSec = el("div", "detail-section");
      logSec.appendChild(el("h4", "", "版本更新日志"));
      const ul = el("ul", "detail-list");
      changelog.forEach((c) => ul.appendChild(el("li", "", c)));
      logSec.appendChild(ul);
      detailBody.appendChild(logSec);
    }

    if (typeof project.license === "string" && project.license.trim()) {
      detailBody.appendChild(el("div", "license-box", "许可与分发说明：" + project.license.trim()));
    }

    detailModal.hidden = false;
    lockBodyScroll(true);
    if (!skipHistoryPush) {
      syncUrlState(project.id, true);
    }
    detailClose.focus();
  }

  function closeDetailModal(restoreFocus, skipHistorySync) {
    if (detailModal.hidden) return;
    detailModal.hidden = true;
    currentDetailProject = null;
    if (waitlistModal.hidden && lightboxModal.hidden) lockBodyScroll(false);
    if (!skipHistorySync) syncUrlState(null, false);
    if (restoreFocus !== false && lastTriggerEl && typeof lastTriggerEl.focus === "function") {
      lastTriggerEl.focus();
    }
  }

  function openWaitlistModal(project, triggerEl) {
    lastTriggerEl = triggerEl || document.activeElement;
    waitlistProject.value = String(project.name || "") + " (" + String(project.id || "") + ")";
    waitlistContact.value = "";
    waitlistNote.value = "";
    waitlistResult.hidden = true;
    waitlistResult.className = "status-bar";
    waitlistResult.textContent = "";
    waitlistModal.hidden = false;
    lockBodyScroll(true);
    waitlistContact.focus();
  }

  function closeWaitlistModal(restoreFocus) {
    waitlistModal.hidden = true;
    if (detailModal.hidden && lightboxModal.hidden) lockBodyScroll(false);
    if (restoreFocus !== false && lastTriggerEl && typeof lastTriggerEl.focus === "function") {
      lastTriggerEl.focus();
    }
  }

  function buildCardElement(project) {
    const card = el("article", "project-card");
    card.setAttribute("data-project-id", String(project.id || ""));

    if (isSafeUrl(project.coverImage)) {
      const cover = el("div", "card-cover");
      const img = document.createElement("img");
      img.src = project.coverImage.trim();
      img.alt = String(project.name || project.id || "") + " 预览图";
      cover.appendChild(img);
      card.appendChild(cover);
    }

    const content = el("div", "card-content");
    const head = el("div", "project-head");
    const ident = el("div", "project-identity");
    const icon = el("div", "project-icon", String(project.icon || "★").slice(0, 3));
    icon.style.background = safeAccent(project.accent);
    const titleWrap = el("div", "project-title-wrap");
    titleWrap.appendChild(el("h3", "project-title", String(project.name || project.id || "")));
    const cardMeta = joinMeta([project.category, project.version, project.updatedAt || ""]);
    if (cardMeta) titleWrap.appendChild(el("div", "project-meta", cardMeta));
    ident.appendChild(icon);
    ident.appendChild(titleWrap);
    head.appendChild(ident);

    const meta = STATUS_META[project.status] || { label: String(project.status || ""), cls: "badge-released" };
    head.appendChild(el("span", "badge " + meta.cls, meta.label));
    content.appendChild(head);

    content.appendChild(el("p", "project-desc", String(project.shortDesc || "")));

    // Honest platform tags: solid = publicly downloadable / web live, dashed = waitlist/in-dev
    const tags = el("div", "tag-row");
    const dlPlats = getDownloadablePlatforms(project);
    const wlPlats = getWaitlistPlatforms(project);
    dlPlats.forEach((plat) => tags.appendChild(el("span", "tag", plat)));
    wlPlats.forEach((plat) => tags.appendChild(el("span", "tag tag-waitlist", plat + " 内测")));
    asStringList(project.tags).slice(0, 2).forEach((t) => tags.appendChild(el("span", "tag", t)));
    content.appendChild(tags);

    const actions = el("div", "card-actions");
    const downloads = Array.isArray(project.downloads) ? project.downloads : [];
    const filteredWaitlistOnly =
      activePlatform !== "all" &&
      !dlPlats.some((p) => p.toLowerCase() === activePlatform.toLowerCase()) &&
      wlPlats.some((p) => p.toLowerCase() === activePlatform.toLowerCase());

    if (project.status === "web-live" && isSafeUrl(project.liveUrl)) {
      const openA = el("a", "btn", "在线体验 ↗");
      openA.href = project.liveUrl.trim();
      openA.target = "_blank";
      openA.rel = "noopener noreferrer";
      openA.addEventListener("click", (ev) => ev.stopPropagation());
      actions.appendChild(openA);
    } else if (filteredWaitlistOnly) {
      const wlBtn = el("button", "btn", String(project.waitlistLabel || `申请 ${activePlatform} 内测`));
      wlBtn.type = "button";
      wlBtn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        openWaitlistModal(project, wlBtn);
      });
      actions.appendChild(wlBtn);
    } else if (project.status === "released" && downloads.length > 0) {
      const dlBtn = el("button", "btn", "下载安装");
      dlBtn.type = "button";
      dlBtn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        openDetailModal(project, dlBtn);
      });
      actions.appendChild(dlBtn);
    } else if (project.status === "beta-waitlist") {
      const betaBtn = el("button", "btn", String(project.waitlistLabel || "申请内测"));
      betaBtn.type = "button";
      betaBtn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        openWaitlistModal(project, betaBtn);
      });
      actions.appendChild(betaBtn);
    }

    const detailBtn = el("button", "btn btn-ghost", "查看详情");
    detailBtn.type = "button";
    detailBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      openDetailModal(project, detailBtn);
    });
    actions.appendChild(detailBtn);
    content.appendChild(actions);
    card.appendChild(content);

    // Whole card click opens detail modal
    card.addEventListener("click", () => openDetailModal(project, card));
    return card;
  }

  function renderProjects() {
    const filtered = sortProjects(catalog.projects.filter(matchesFilter));
    projectsContainer.innerHTML = "";
    searchClear.hidden = !searchInput.value;

    if (filtered.length === 0) {
      emptyState.hidden = false;
      resultCount.textContent = `匹配 0 / ${catalog.projects.length} 款软件`;
      return;
    }

    emptyState.hidden = true;
    resultCount.textContent = `已展示 ${filtered.length} / ${catalog.projects.length} 款软件项目`;

    const isDefaultUnfiltered =
      activeCategory === "全部" &&
      activePlatform === "all" &&
      activeStatus === "all" &&
      activeSort === "recommended" &&
      !searchQuery;

    if (isDefaultUnfiltered) {
      TIER_SECTIONS.forEach((sec) => {
        const items = filtered.filter((p) => (p.tier || (p.status === "web-live" ? "labs" : p.status === "beta-waitlist" ? "roadmap" : "flagship")) === sec.key);
        if (!items.length) return;
        const section = el("section", "tier-section");
        const head = el("div", "tier-head");
        head.appendChild(el("h2", "", sec.title));
        head.appendChild(el("p", "tier-desc", sec.desc));
        section.appendChild(head);
        const grid = el("div", "projects-grid");
        items.forEach((p) => grid.appendChild(buildCardElement(p)));
        section.appendChild(grid);
        projectsContainer.appendChild(section);
      });
    } else {
      const grid = el("div", "projects-grid");
      filtered.forEach((p) => grid.appendChild(buildCardElement(p)));
      projectsContainer.appendChild(grid);
    }
  }

  function resetAllFilters() {
    activeCategory = "全部";
    activePlatform = "all";
    activeStatus = "all";
    activeSort = "recommended";
    searchQuery = "";
    searchInput.value = "";
    platformFilter.value = "all";
    sortSelect.value = "recommended";
    syncKpiButtons();
    renderOsDetectBar();
    renderCategoryPills(catalog.projects);
    syncUrlState(null, false);
    renderProjects();
  }

  // Event bindings
  searchInput.addEventListener("input", () => {
    searchQuery = searchInput.value.trim().toLowerCase();
    syncUrlState(currentDetailProject ? currentDetailProject.id : null, false);
    renderProjects();
  });

  searchClear.addEventListener("click", () => {
    searchInput.value = "";
    searchQuery = "";
    syncUrlState(currentDetailProject ? currentDetailProject.id : null, false);
    renderProjects();
    searchInput.focus();
  });

  platformFilter.addEventListener("change", () => {
    activePlatform = platformFilter.value;
    syncUrlState(currentDetailProject ? currentDetailProject.id : null, false);
    renderOsDetectBar();
    renderProjects();
  });

  sortSelect.addEventListener("change", () => {
    activeSort = sortSelect.value || "recommended";
    syncUrlState(currentDetailProject ? currentDetailProject.id : null, false);
    renderProjects();
  });

  resetFiltersBtn.addEventListener("click", resetAllFilters);

  document.querySelectorAll(".stat-tile[data-status-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeStatus = btn.getAttribute("data-status-filter") || "all";
      syncKpiButtons();
      syncUrlState(currentDetailProject ? currentDetailProject.id : null, false);
      renderProjects();
    });
  });

  detailCopyLink.addEventListener("click", async () => {
    if (!currentDetailProject) return;
    const url = buildCanonicalUrl(currentDetailProject.id);
    const ok = await copyTextWithFallback(url);
    detailCopyLink.textContent = ok ? "已复制直链 ✓" : "请复制地址栏";
    setTimeout(() => { detailCopyLink.textContent = "复制直链"; }, 2000);
  });

  detailClose.addEventListener("click", () => closeDetailModal(true));
  detailModal.addEventListener("click", (e) => {
    if (e.target === detailModal) closeDetailModal(true);
  });

  lightboxClose.addEventListener("click", closeLightbox);
  lightboxModal.addEventListener("click", (e) => {
    if (e.target === lightboxModal) closeLightbox();
  });

  waitlistClose.addEventListener("click", () => closeWaitlistModal(true));
  waitlistModal.addEventListener("click", (e) => {
    if (e.target === waitlistModal) closeWaitlistModal(true);
  });

  window.addEventListener("popstate", () => {
    try {
      const appId = new URLSearchParams(window.location.search).get("app");
      if (!appId && !detailModal.hidden) {
        closeDetailModal(true, true);
      } else if (appId && (!currentDetailProject || currentDetailProject.id !== appId)) {
        const match = catalog.projects.find((p) => p.id === appId);
        if (match) openDetailModal(match, null, true);
      }
    } catch (_) {}
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!lightboxModal.hidden) { closeLightbox(); return; }
      if (!detailModal.hidden) closeDetailModal(true);
      if (!waitlistModal.hidden) closeWaitlistModal(true);
      return;
    }
    if (!lightboxModal.hidden) trapModalTab(lightboxModal, e);
    else if (!detailModal.hidden) trapModalTab(detailModal, e);
    else if (!waitlistModal.hidden) trapModalTab(waitlistModal, e);
  });

  waitlistForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const contact = waitlistContact.value.trim();
    if (!contact) {
      waitlistResult.hidden = false;
      waitlistResult.className = "status-bar error";
      waitlistResult.textContent = "请填写邮箱或微信号后再生成申请单。";
      return;
    }
    const record = {
      project: waitlistProject.value,
      contact: contact,
      note: waitlistNote.value.trim(),
      submittedAt: new Date().toISOString(),
    };
    const summaryText =
      "【Star AI Hub 申请单】项目：" +
      record.project +
      " | 联系方式：" +
      record.contact +
      (record.note ? " | 备注：" + record.note : "");

    const leadCfg = (catalog.site && catalog.site.leadCapture) || {};
    const webhookUrl = typeof leadCfg.webhookUrl === "string" ? leadCfg.webhookUrl.trim() : "";

    // Honest lead capture: only claim "已送达" if a real HTTPS webhook responds HTTP 2xx!
    if (webhookUrl && /^https:\/\//i.test(webhookUrl)) {
      try {
        const resp = await fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(record),
        });
        if (resp.ok) {
          waitlistResult.hidden = false;
          waitlistResult.className = "status-bar ok";
          waitlistResult.textContent = "申请已成功送达开发者后台，请留意您的联系方式。";
          return;
        }
      } catch (_) {}
    }

    // Static fallback: honestly disclose local draft and offer real dispatch channels
    let existing = [];
    try {
      const parsed = JSON.parse(safeStorageGet("star-ai-hub-waitlist", "[]"));
      if (Array.isArray(parsed)) existing = parsed;
    } catch (_) {}
    existing = existing.filter((r) => !(r && r.project === record.project && r.contact === record.contact));
    existing.unshift(record);
    safeStorageSet("star-ai-hub-waitlist", JSON.stringify(existing.slice(0, 20)));

    const copied = await copyTextWithFallback(summaryText);
    waitlistResult.hidden = false;
    waitlistResult.className = "status-bar";
    waitlistResult.textContent = "";
    waitlistResult.appendChild(
      document.createTextNode(
        "已生成申请单并保存到本机草稿（纯静态页面不会自动上传到后台）" +
          (copied ? "，内容已复制到剪贴板。" : "。") +
          " 请选择下方通道发给我们："
      )
    );

    const actions = el("div", "channel-actions");
    const recopyBtn = el("button", "btn btn-ghost btn-sm", "重新复制申请单");
    recopyBtn.type = "button";
    recopyBtn.addEventListener("click", async () => {
      const ok = await copyTextWithFallback(summaryText);
      recopyBtn.textContent = ok ? "已复制 ✓" : "失败";
      setTimeout(() => { recopyBtn.textContent = "重新复制申请单"; }, 1800);
    });
    actions.appendChild(recopyBtn);

    if (typeof leadCfg.contactEmail === "string" && leadCfg.contactEmail.includes("@")) {
      const mailA = el("a", "btn btn-sm", "发送邮件 ↗");
      mailA.href =
        "mailto:" +
        encodeURIComponent(leadCfg.contactEmail.trim()) +
        "?subject=" +
        encodeURIComponent("Star AI Hub 申请：" + record.project) +
        "&body=" +
        encodeURIComponent(summaryText);
      actions.appendChild(mailA);
    }

    const issueBase =
      (typeof leadCfg.githubIssueNewUrl === "string" && isSafeUrl(leadCfg.githubIssueNewUrl)
        ? leadCfg.githubIssueNewUrl.trim()
        : (catalog.site && isSafeUrl(catalog.site.contactUrl) ? catalog.site.contactUrl.trim() : ""));
    if (issueBase) {
      const sep = issueBase.includes("?") ? "&" : "?";
      const issueUrl = issueBase.endsWith("/new")
        ? `${issueBase}${sep}title=${encodeURIComponent("[申请] " + record.project)}&body=${encodeURIComponent("（提示：Issue 为公开可见，请勿填写敏感手机号/密码）\n\n项目：" + record.project + "\n备注：" + (record.note || "无"))}`
        : issueBase;
      const issueA = el("a", "btn btn-ghost btn-sm", "GitHub 公开反馈通道 ↗");
      issueA.href = issueUrl;
      issueA.target = "_blank";
      issueA.rel = "noopener noreferrer";
      actions.appendChild(issueA);
    }
    waitlistResult.appendChild(actions);
    waitlistResult.appendChild(
      el("div", "muted", "隐私提醒：GitHub Issue 为全网公开页面，如包含个人微信号/邮箱，建议优先私信发送已复制的申请单。")
    );
  });

  function applyQueryParamsOnBoot() {
    try {
      const params = new URLSearchParams(window.location.search);
      const q = params.get("q");
      const cat = params.get("category");
      const plat = params.get("platform");
      const st = params.get("status");
      const srt = params.get("sort");
      if (q) { searchQuery = q.trim().toLowerCase(); searchInput.value = q; }
      if (cat) activeCategory = cat;
      if (plat) { activePlatform = plat; platformFilter.value = plat; }
      if (st && ["all", "web-live", "released", "beta-waitlist"].includes(st)) activeStatus = st;
      if (srt && ["recommended", "updated", "name"].includes(srt)) { activeSort = srt; sortSelect.value = srt; }
      const appId = params.get("app");
      return appId || "";
    } catch (_) {
      return "";
    }
  }

  async function loadCatalog() {
    let loaded = null;
    let usedFallbackAfterHttpFailure = false;
    if (window.location.protocol.startsWith("http")) {
      try {
        const resp = await fetch("projects.json", { cache: "no-store" });
        if (resp.ok) loaded = await resp.json();
        else usedFallbackAfterHttpFailure = true;
      } catch (_) {
        usedFallbackAfterHttpFailure = true;
      }
    }
    if (!loaded && window.STAR_AI_HUB_CATALOG) {
      loaded = window.STAR_AI_HUB_CATALOG;
    }
    if (!loaded || !Array.isArray(loaded.projects)) {
      resultCount.textContent = "加载软件目录失败";
      showNotice("未能读取 projects.json 或离线数据，请刷新重试。", "error");
      return;
    }

    catalog = loaded;
    applySiteMetadata(catalog.site);
    maybeLoadAnalytics(catalog.site);
    updateStats(catalog.projects);
    syncPlatformFilterOptions(catalog.projects);
    const bootAppId = applyQueryParamsOnBoot();
    syncKpiButtons();
    renderOsDetectBar();
    renderCategoryPills(catalog.projects);
    renderProjects();
    if (usedFallbackAfterHttpFailure) {
      showNotice("远端目录暂不可用，已切换为内置缓存数据展示。", "error");
    }
    if (bootAppId) {
      const target = catalog.projects.find((p) => p.id === bootAppId);
      if (target) openDetailModal(target, null, true);
    }
  }

  loadCatalog();
})();
