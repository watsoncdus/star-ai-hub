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
    } catch (_) {
      // Ignore storage quota or restricted context errors
    }
  }

  function isSafeUrl(raw) {
    if (typeof raw !== "string") return false;
    const url = raw.trim();
    if (!url || url.includes("\x00")) return false;
    if (/^https?:\/\//i.test(url)) return true;
    // Allow safe relative paths (e.g. apps/json-toolkit/index.html), blocking protocol-relative // and ..
    if (url.startsWith("//") || url.includes("..") || url.includes(":")) return false;
    return /^[A-Za-z0-9._/-]+(?:\?[A-Za-z0-9._=&%-]*)?(?:#[A-Za-z0-9._-]*)?$/.test(url);
  }

  function safeAccent(raw) {
    if (typeof raw === "string" && /^#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3})?(?:[0-9a-fA-F]{2})?$/.test(raw.trim())) {
      return raw.trim();
    }
    return "#4338ca";
  }

  function asStringList(val) {
    if (!Array.isArray(val)) return [];
    return val.filter((item) => typeof item === "string" && item.trim().length > 0).map((s) => s.trim());
  }

  async function copyTextWithFallback(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {
        // Fall through to execCommand fallback
      }
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return Boolean(ok);
    } catch (_) {
      return false;
    }
  }

  // Theme controller
  const root = document.documentElement;
  const themeToggle = document.getElementById("theme-toggle");
  const savedTheme = safeStorageGet("star-ai-hub-theme", "");
  if (savedTheme === "dark" || savedTheme === "light") {
    root.setAttribute("data-theme", savedTheme);
  }
  function syncThemeButton() {
    if (!themeToggle) return;
    const isDark = root.getAttribute("data-theme") === "dark";
    themeToggle.setAttribute("aria-pressed", String(isDark));
    themeToggle.textContent = isDark ? "切换浅色" : "切换深色";
  }
  syncThemeButton();
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      safeStorageSet("star-ai-hub-theme", next);
      syncThemeButton();
    });
  }

  // DOM references
  const statTotal = document.getElementById("stat-total");
  const statLive = document.getElementById("stat-live");
  const statDownload = document.getElementById("stat-download");
  const statBeta = document.getElementById("stat-beta");
  const searchInput = document.getElementById("search-input");
  const categoryFilters = document.getElementById("category-filters");
  const platformFilter = document.getElementById("platform-filter");
  const projectsGrid = document.getElementById("projects-grid");
  const emptyState = document.getElementById("empty-state");
  const statusBar = document.getElementById("status-bar");

  const detailModal = document.getElementById("detail-modal");
  const detailClose = document.getElementById("detail-close");
  const detailBody = document.getElementById("detail-body");

  const waitlistModal = document.getElementById("waitlist-modal");
  const waitlistClose = document.getElementById("waitlist-close");
  const waitlistForm = document.getElementById("waitlist-form");
  const waitlistProject = document.getElementById("waitlist-project");
  const waitlistContact = document.getElementById("waitlist-contact");
  const waitlistNote = document.getElementById("waitlist-note");
  const waitlistResult = document.getElementById("waitlist-result");

  const STATUS_META = {
    "web-live": { label: "在线即用", cls: "badge-live" },
    released: { label: "开放下载", cls: "badge-released" },
    "beta-waitlist": { label: "内测前瞻", cls: "badge-beta" },
  };

  let catalog = { site: {}, projects: [] };
  let activeCategory = "全部";
  let activePlatform = "all";
  let searchQuery = "";
  let lastTriggerEl = null;

  function setStatus(msg, kind) {
    if (!statusBar) return;
    statusBar.textContent = msg;
    statusBar.className = "status-bar" + (kind ? " " + kind : "");
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (typeof text === "string") node.textContent = text;
    return node;
  }

  function joinMeta(parts) {
    return parts
      .filter((p) => typeof p === "string" && p.trim().length > 0)
      .map((p) => p.trim())
      .join(" · ");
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

  function updateStats(projects) {
    statTotal.textContent = String(projects.length);
    statLive.textContent = String(projects.filter((p) => p.status === "web-live").length);
    statDownload.textContent = String(projects.filter((p) => p.status === "released").length);
    statBeta.textContent = String(projects.filter((p) => p.status === "beta-waitlist").length);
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
      if (typeof p.category === "string" && p.category.trim()) {
        seen.add(p.category.trim());
      }
    });
    categoryFilters.innerHTML = "";
    Array.from(seen).forEach((cat) => {
      const btn = el("button", "pill" + (cat === activeCategory ? " active" : ""), cat);
      btn.type = "button";
      btn.setAttribute("aria-pressed", String(cat === activeCategory));
      btn.addEventListener("click", () => {
        activeCategory = cat;
        renderCategoryPills(catalog.projects);
        renderProjects();
      });
      categoryFilters.appendChild(btn);
    });
  }

  function matchesFilter(project) {
    if (activeCategory !== "全部" && String(project.category || "").trim() !== activeCategory) {
      return false;
    }
    if (activePlatform !== "all") {
      const platforms = asStringList(project.platforms).map((s) => s.toLowerCase());
      if (!platforms.includes(activePlatform.toLowerCase())) {
        return false;
      }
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
      if (!haystack.includes(searchQuery)) {
        return false;
      }
    }
    return true;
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

  function openDetailModal(project, triggerEl) {
    lastTriggerEl = triggerEl || document.activeElement;
    detailBody.innerHTML = "";
    detailBody.scrollTop = 0;

    const headRow = el("div", "project-head");
    const ident = el("div", "project-identity");
    const icon = el("div", "project-icon", String(project.icon || "★").slice(0, 3));
    icon.style.background = safeAccent(project.accent);
    const titleWrap = el("div", "project-title-wrap");
    titleWrap.appendChild(el("h3", "project-title", String(project.name || project.id || "")));
    const metaLine = joinMeta([
      project.category,
      project.version,
      project.updatedAt ? "更新于 " + project.updatedAt : "",
    ]);
    if (metaLine) {
      titleWrap.appendChild(el("div", "project-meta", metaLine));
    }
    ident.appendChild(icon);
    ident.appendChild(titleWrap);
    headRow.appendChild(ident);

    const meta = STATUS_META[project.status] || { label: String(project.status || ""), cls: "badge-released" };
    headRow.appendChild(el("span", "badge " + meta.cls, meta.label));
    detailBody.appendChild(headRow);

    detailBody.appendChild(el("p", "project-desc", String(project.shortDesc || "")));

    // Action bar inside detail modal
    const actionBar = el("div", "card-actions");
    if (isSafeUrl(project.liveUrl)) {
      const liveLink = el("a", "btn", "立即在线体验 ↗");
      liveLink.href = project.liveUrl.trim();
      liveLink.target = "_blank";
      liveLink.rel = "noopener noreferrer";
      actionBar.appendChild(liveLink);
    }
    if (project.status === "beta-waitlist" || project.allowWaitlist) {
      const waitBtn = el(
        "button",
        project.status === "beta-waitlist" ? "btn" : "btn btn-ghost",
        String(project.waitlistLabel || "申请内测资格")
      );
      waitBtn.type = "button";
      waitBtn.addEventListener("click", () => {
        closeDetailModal(false);
        openWaitlistModal(project, lastTriggerEl);
      });
      actionBar.appendChild(waitBtn);
    }
    if (actionBar.childNodes.length > 0) {
      detailBody.appendChild(actionBar);
    }

    // Downloads section
    const downloads = Array.isArray(project.downloads) ? project.downloads : [];
    if (downloads.length > 0) {
      const dlSec = el("div", "detail-section");
      dlSec.appendChild(el("h4", "", "安装包下载"));
      downloads.forEach((dl) => {
        if (!dl || typeof dl !== "object") return;
        const box = el("div", "download-item");
        const top = el("div", "download-top");
        const info = el("div");
        info.appendChild(el("strong", "", String(dl.platform || "通用安装包")));
        if (dl.size) {
          info.appendChild(el("span", "muted", " · " + String(dl.size)));
        }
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
          const mirrorA = el("a", "btn btn-ghost", "备用镜像");
          mirrorA.href = dl.mirrorUrl.trim();
          mirrorA.target = "_blank";
          mirrorA.rel = "noopener noreferrer";
          linkGroup.appendChild(mirrorA);
        }
        top.appendChild(linkGroup);
        box.appendChild(top);

        if (typeof dl.sha256 === "string" && dl.sha256.trim()) {
          const shaVal = dl.sha256.trim();
          const shaRow = el("div", "sha-row");
          shaRow.appendChild(el("span", "", "SHA256: " + shaVal));
          const copySha = el("button", "btn btn-ghost", "复制校验码");
          copySha.type = "button";
          copySha.addEventListener("click", async () => {
            const ok = await copyTextWithFallback(shaVal);
            copySha.textContent = ok ? "已复制 ✓" : "请手动复制";
            setTimeout(() => {
              copySha.textContent = "复制校验码";
            }, 2000);
          });
          shaRow.appendChild(copySha);
          box.appendChild(shaRow);
        }
        dlSec.appendChild(box);
      });
      detailBody.appendChild(dlSec);
    } else if (project.status === "released") {
      detailBody.appendChild(el("div", "license-box", "当前版本暂未附带公开直链，请查看下方安装说明或联系开发者获取安装包。"));
    }

    // Features
    const features = asStringList(project.features);
    if (features.length > 0) {
      const featSec = el("div", "detail-section");
      featSec.appendChild(el("h4", "", "核心功能"));
      const ul = el("ul", "detail-list");
      features.forEach((f) => ul.appendChild(el("li", "", f)));
      featSec.appendChild(ul);
      detailBody.appendChild(featSec);
    }

    // Install & Usage Steps
    const steps = asStringList(project.installSteps);
    if (steps.length > 0) {
      const stepSec = el("div", "detail-section");
      stepSec.appendChild(el("h4", "", "安装与使用说明"));
      const ol = el("ol", "detail-list");
      steps.forEach((s) => ol.appendChild(el("li", "", s)));
      stepSec.appendChild(ol);
      detailBody.appendChild(stepSec);
    }

    // Changelog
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
    detailClose.focus();
  }

  function closeDetailModal(restoreFocus) {
    detailModal.hidden = true;
    if (waitlistModal.hidden) lockBodyScroll(false);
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
    if (detailModal.hidden) lockBodyScroll(false);
    if (restoreFocus !== false && lastTriggerEl && typeof lastTriggerEl.focus === "function") {
      lastTriggerEl.focus();
    }
  }

  function renderProjects() {
    const filtered = catalog.projects.filter(matchesFilter);
    projectsGrid.innerHTML = "";

    if (filtered.length === 0) {
      emptyState.hidden = false;
      setStatus("当前筛选条件下暂无匹配软件（共收录 " + catalog.projects.length + " 款）。", "");
      return;
    }

    emptyState.hidden = true;
    setStatus(
      "已展示 " + filtered.length + " / " + catalog.projects.length + " 款软件项目 · 点击卡片按钮查看说明或开始体验。",
      "ok"
    );

    filtered.forEach((project) => {
      const card = el("article", "project-card");

      const head = el("div", "project-head");
      const ident = el("div", "project-identity");
      const icon = el("div", "project-icon", String(project.icon || "★").slice(0, 3));
      icon.style.background = safeAccent(project.accent);
      const titleWrap = el("div", "project-title-wrap");
      titleWrap.appendChild(el("h3", "project-title", String(project.name || project.id || "")));
      const cardMeta = joinMeta([project.category, project.version]);
      if (cardMeta) {
        titleWrap.appendChild(el("div", "project-meta", cardMeta));
      }
      ident.appendChild(icon);
      ident.appendChild(titleWrap);
      head.appendChild(ident);

      const meta = STATUS_META[project.status] || { label: String(project.status || ""), cls: "badge-released" };
      head.appendChild(el("span", "badge " + meta.cls, meta.label));
      card.appendChild(head);

      card.appendChild(el("p", "project-desc", String(project.shortDesc || "")));

      const tags = el("div", "tag-row");
      asStringList(project.platforms).forEach((plat) => tags.appendChild(el("span", "tag", plat)));
      asStringList(project.tags).slice(0, 3).forEach((t) => tags.appendChild(el("span", "tag", t)));
      card.appendChild(tags);

      const actions = el("div", "card-actions");
      const downloads = Array.isArray(project.downloads) ? project.downloads : [];
      if (project.status === "web-live" && isSafeUrl(project.liveUrl)) {
        const openA = el("a", "btn", "在线体验 ↗");
        openA.href = project.liveUrl.trim();
        openA.target = "_blank";
        openA.rel = "noopener noreferrer";
        actions.appendChild(openA);
      } else if (project.status === "released" && downloads.length > 0) {
        const dlBtn = el("button", "btn", "下载安装");
        dlBtn.type = "button";
        dlBtn.addEventListener("click", () => openDetailModal(project, dlBtn));
        actions.appendChild(dlBtn);
      } else if (project.status === "beta-waitlist") {
        const betaBtn = el("button", "btn", String(project.waitlistLabel || "申请内测"));
        betaBtn.type = "button";
        betaBtn.addEventListener("click", () => openWaitlistModal(project, betaBtn));
        actions.appendChild(betaBtn);
      }

      const detailBtn = el("button", "btn btn-ghost", "查看说明");
      detailBtn.type = "button";
      detailBtn.addEventListener("click", () => openDetailModal(project, detailBtn));
      actions.appendChild(detailBtn);

      card.appendChild(actions);
      projectsGrid.appendChild(card);
    });
  }

  // Event bindings
  searchInput.addEventListener("input", () => {
    searchQuery = searchInput.value.trim().toLowerCase();
    renderProjects();
  });

  platformFilter.addEventListener("change", () => {
    activePlatform = platformFilter.value;
    renderProjects();
  });

  detailClose.addEventListener("click", () => closeDetailModal(true));
  detailModal.addEventListener("click", (e) => {
    if (e.target === detailModal) closeDetailModal(true);
  });

  waitlistClose.addEventListener("click", () => closeWaitlistModal(true));
  waitlistModal.addEventListener("click", (e) => {
    if (e.target === waitlistModal) closeWaitlistModal(true);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!detailModal.hidden) closeDetailModal(true);
      if (!waitlistModal.hidden) closeWaitlistModal(true);
      return;
    }
    if (!detailModal.hidden) trapModalTab(detailModal, e);
    else if (!waitlistModal.hidden) trapModalTab(waitlistModal, e);
  });

  waitlistForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const contact = waitlistContact.value.trim();
    if (!contact) {
      waitlistResult.hidden = false;
      waitlistResult.className = "status-bar error";
      waitlistResult.textContent = "请填写邮箱或微信号后再提交。";
      return;
    }
    const record = {
      project: waitlistProject.value,
      contact: contact,
      note: waitlistNote.value.trim(),
      submittedAt: new Date().toISOString(),
    };
    let existing = [];
    try {
      const parsed = JSON.parse(safeStorageGet("star-ai-hub-waitlist", "[]"));
      if (Array.isArray(parsed)) existing = parsed;
    } catch (_) {
      existing = [];
    }
    existing = existing.filter(
      (r) => !(r && r.project === record.project && r.contact === record.contact)
    );
    existing.unshift(record);
    safeStorageSet("star-ai-hub-waitlist", JSON.stringify(existing.slice(0, 20)));

    const summaryText =
      "【Star AI Hub 内测申请】项目：" +
      record.project +
      " | 联系方式：" +
      record.contact +
      (record.note ? " | 备注：" + record.note : "");

    const copied = await copyTextWithFallback(summaryText);

    waitlistResult.hidden = false;
    waitlistResult.className = "status-bar ok";
    waitlistResult.textContent = "";
    waitlistResult.appendChild(
      document.createTextNode(
        "预约已记录！" +
          (copied ? " 申请摘要已自动复制到剪贴板。" : " 申请摘要：" + summaryText + " ")
      )
    );
    const contactUrl = catalog.site && isSafeUrl(catalog.site.contactUrl) ? catalog.site.contactUrl.trim() : "";
    if (contactUrl) {
      waitlistResult.appendChild(document.createTextNode(" 可直接前往 "));
      const issueLink = el("a", "", "开发者反馈通道提交 ↗");
      issueLink.href = contactUrl;
      issueLink.target = "_blank";
      issueLink.rel = "noopener noreferrer";
      waitlistResult.appendChild(issueLink);
    }
  });

  async function loadCatalog() {
    let loaded = null;
    let usedFallbackAfterHttpFailure = false;
    if (window.location.protocol.startsWith("http")) {
      try {
        const resp = await fetch("projects.json", { cache: "no-store" });
        if (resp.ok) {
          loaded = await resp.json();
        } else {
          usedFallbackAfterHttpFailure = true;
        }
      } catch (_) {
        usedFallbackAfterHttpFailure = true;
        loaded = null;
      }
    }
    if (!loaded && window.STAR_AI_HUB_CATALOG) {
      loaded = window.STAR_AI_HUB_CATALOG;
    }
    if (!loaded || !Array.isArray(loaded.projects)) {
      setStatus("目录加载失败：请检查 projects.json 格式。", "error");
      return;
    }
    catalog = loaded;
    applySiteMetadata(catalog.site);
    updateStats(catalog.projects);
    syncPlatformFilterOptions(catalog.projects);
    renderCategoryPills(catalog.projects);
    renderProjects();
    if (usedFallbackAfterHttpFailure) {
      setStatus("在线读取 projects.json 异常，已自动切换至离线内置目录展示。", "");
    }
  }

  loadCatalog();
})();
