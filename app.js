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

  function updateStats(projects) {
    statTotal.textContent = String(projects.length);
    statLive.textContent = String(projects.filter((p) => p.status === "web-live").length);
    statDownload.textContent = String(projects.filter((p) => p.status === "released").length);
    statBeta.textContent = String(projects.filter((p) => p.status === "beta-waitlist").length);
  }

  function renderCategoryPills(projects) {
    const seen = new Set(["全部"]);
    projects.forEach((p) => {
      if (p.category) seen.add(p.category);
    });
    categoryFilters.innerHTML = "";
    Array.from(seen).forEach((cat) => {
      const btn = el("button", "pill" + (cat === activeCategory ? " active" : ""), cat);
      btn.type = "button";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(cat === activeCategory));
      btn.addEventListener("click", () => {
        activeCategory = cat;
        renderCategoryPills(catalog.projects);
        renderProjects();
      });
      categoryFilters.appendChild(btn);
    });
  }

  function matchesFilter(project) {
    if (activeCategory !== "全部" && project.category !== activeCategory) {
      return false;
    }
    if (activePlatform !== "all") {
      const platforms = Array.isArray(project.platforms) ? project.platforms : [];
      if (!platforms.includes(activePlatform)) {
        return false;
      }
    }
    if (searchQuery) {
      const haystack = [
        project.name,
        project.shortDesc,
        project.category,
        project.version,
        ...(project.platforms || []),
        ...(project.tags || []),
        ...(project.features || []),
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(searchQuery)) {
        return false;
      }
    }
    return true;
  }

  function openDetailModal(project) {
    detailBody.innerHTML = "";

    const headRow = el("div", "project-head");
    const ident = el("div", "project-identity");
    const icon = el("div", "project-icon", project.icon || "★");
    icon.style.background = project.accent || "#4f46e5";
    const titleWrap = el("div", "project-title-wrap");
    titleWrap.appendChild(el("h3", "project-title", project.name));
    titleWrap.appendChild(
      el(
        "div",
        "project-meta",
        (project.category || "") +
          " · " +
          (project.version || "") +
          " · 更新于 " +
          (project.updatedAt || "-")
      )
    );
    ident.appendChild(icon);
    ident.appendChild(titleWrap);
    headRow.appendChild(ident);

    const meta = STATUS_META[project.status] || { label: project.status, cls: "badge-released" };
    headRow.appendChild(el("span", "badge " + meta.cls, meta.label));
    detailBody.appendChild(headRow);

    detailBody.appendChild(el("p", "project-desc", project.shortDesc));

    // Action bar inside detail modal
    const actionBar = el("div", "card-actions");
    if (project.liveUrl) {
      const liveLink = el("a", "btn", "立即在线体验 ↗");
      liveLink.href = project.liveUrl;
      liveLink.target = "_blank";
      liveLink.rel = "noopener noreferrer";
      actionBar.appendChild(liveLink);
    }
    if (project.status === "beta-waitlist" || project.allowWaitlist) {
      const waitBtn = el(
        "button",
        project.status === "beta-waitlist" ? "btn" : "btn btn-ghost",
        project.waitlistLabel || "申请内测资格"
      );
      waitBtn.type = "button";
      waitBtn.addEventListener("click", () => {
        closeDetailModal();
        openWaitlistModal(project);
      });
      actionBar.appendChild(waitBtn);
    }
    if (actionBar.childNodes.length > 0) {
      detailBody.appendChild(actionBar);
    }

    // Downloads section
    if (Array.isArray(project.downloads) && project.downloads.length > 0) {
      const dlSec = el("div", "detail-section");
      dlSec.appendChild(el("h3", "", "安装包下载"));
      project.downloads.forEach((dl) => {
        const box = el("div", "download-item");
        const top = el("div", "download-top");
        const info = el("div");
        info.appendChild(el("strong", "", dl.platform || "通用安装包"));
        if (dl.size) {
          info.appendChild(el("span", "muted", " · " + dl.size));
        }
        top.appendChild(info);

        const linkGroup = el("div", "tag-row");
        if (dl.url) {
          const primaryA = el("a", "btn", dl.label || "直接下载");
          primaryA.href = dl.url;
          primaryA.target = "_blank";
          primaryA.rel = "noopener noreferrer";
          linkGroup.appendChild(primaryA);
        }
        if (dl.mirrorUrl) {
          const mirrorA = el("a", "btn btn-ghost", "备用镜像");
          mirrorA.href = dl.mirrorUrl;
          mirrorA.target = "_blank";
          mirrorA.rel = "noopener noreferrer";
          linkGroup.appendChild(mirrorA);
        }
        top.appendChild(linkGroup);
        box.appendChild(top);

        if (dl.sha256) {
          const shaRow = el("div", "sha-row");
          shaRow.appendChild(el("span", "", "SHA256: " + dl.sha256));
          const copySha = el("button", "btn btn-ghost", "复制校验码");
          copySha.type = "button";
          copySha.addEventListener("click", async () => {
            try {
              await navigator.clipboard.writeText(dl.sha256);
              copySha.textContent = "已复制 ✓";
            } catch (_) {
              copySha.textContent = "请手动复制";
            }
          });
          shaRow.appendChild(copySha);
          box.appendChild(shaRow);
        }
        dlSec.appendChild(box);
      });
      detailBody.appendChild(dlSec);
    }

    // Features
    if (Array.isArray(project.features) && project.features.length > 0) {
      const featSec = el("div", "detail-section");
      featSec.appendChild(el("h3", "", "核心功能"));
      const ul = el("ul", "detail-list");
      project.features.forEach((f) => ul.appendChild(el("li", "", f)));
      featSec.appendChild(ul);
      detailBody.appendChild(featSec);
    }

    // Install & Usage Steps
    if (Array.isArray(project.installSteps) && project.installSteps.length > 0) {
      const stepSec = el("div", "detail-section");
      stepSec.appendChild(el("h3", "", "安装与使用说明"));
      const ol = el("ol", "detail-list");
      project.installSteps.forEach((s) => ol.appendChild(el("li", "", s)));
      stepSec.appendChild(ol);
      detailBody.appendChild(stepSec);
    }

    // Changelog
    if (Array.isArray(project.changelog) && project.changelog.length > 0) {
      const logSec = el("div", "detail-section");
      logSec.appendChild(el("h3", "", "版本更新日志"));
      const ul = el("ul", "detail-list");
      project.changelog.forEach((c) => ul.appendChild(el("li", "", c)));
      logSec.appendChild(ul);
      detailBody.appendChild(logSec);
    }

    if (project.license) {
      detailBody.appendChild(el("div", "license-box", "许可与分发说明：" + project.license));
    }

    detailModal.hidden = false;
  }

  function closeDetailModal() {
    detailModal.hidden = true;
  }

  function openWaitlistModal(project) {
    waitlistProject.value = project.name + " (" + project.id + ")";
    waitlistContact.value = "";
    waitlistNote.value = "";
    waitlistResult.hidden = true;
    waitlistResult.textContent = "";
    waitlistModal.hidden = false;
    waitlistContact.focus();
  }

  function closeWaitlistModal() {
    waitlistModal.hidden = true;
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
      const icon = el("div", "project-icon", project.icon || "★");
      icon.style.background = project.accent || "#4f46e5";
      const titleWrap = el("div", "project-title-wrap");
      titleWrap.appendChild(el("h3", "project-title", project.name));
      titleWrap.appendChild(
        el(
          "div",
          "project-meta",
          (project.category || "") + " · " + (project.version || "")
        )
      );
      ident.appendChild(icon);
      ident.appendChild(titleWrap);
      head.appendChild(ident);

      const meta = STATUS_META[project.status] || { label: project.status, cls: "badge-released" };
      head.appendChild(el("span", "badge " + meta.cls, meta.label));
      card.appendChild(head);

      card.appendChild(el("p", "project-desc", project.shortDesc));

      const tags = el("div", "tag-row");
      (project.platforms || []).forEach((plat) => tags.appendChild(el("span", "tag", plat)));
      (project.tags || []).slice(0, 3).forEach((t) => tags.appendChild(el("span", "tag", t)));
      card.appendChild(tags);

      const actions = el("div", "card-actions");
      if (project.status === "web-live" && project.liveUrl) {
        const openA = el("a", "btn", "在线体验 ↗");
        openA.href = project.liveUrl;
        openA.target = "_blank";
        openA.rel = "noopener noreferrer";
        actions.appendChild(openA);
      } else if (project.status === "released") {
        const dlBtn = el("button", "btn", "下载安装");
        dlBtn.type = "button";
        dlBtn.addEventListener("click", () => openDetailModal(project));
        actions.appendChild(dlBtn);
      } else if (project.status === "beta-waitlist") {
        const betaBtn = el("button", "btn", "申请内测");
        betaBtn.type = "button";
        betaBtn.addEventListener("click", () => openWaitlistModal(project));
        actions.appendChild(betaBtn);
      }

      const detailBtn = el("button", "btn btn-ghost", "查看说明");
      detailBtn.type = "button";
      detailBtn.addEventListener("click", () => openDetailModal(project));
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

  detailClose.addEventListener("click", closeDetailModal);
  detailModal.addEventListener("click", (e) => {
    if (e.target === detailModal) closeDetailModal();
  });

  waitlistClose.addEventListener("click", closeWaitlistModal);
  waitlistModal.addEventListener("click", (e) => {
    if (e.target === waitlistModal) closeWaitlistModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!detailModal.hidden) closeDetailModal();
      if (!waitlistModal.hidden) closeWaitlistModal();
    }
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
    existing.unshift(record);
    safeStorageSet("star-ai-hub-waitlist", JSON.stringify(existing.slice(0, 20)));

    const summaryText =
      "【Star AI Hub 内测申请】项目：" +
      record.project +
      " | 联系方式：" +
      record.contact +
      (record.note ? " | 备注：" + record.note : "");

    let copied = false;
    try {
      await navigator.clipboard.writeText(summaryText);
      copied = true;
    } catch (_) {
      copied = false;
    }

    waitlistResult.hidden = false;
    waitlistResult.className = "status-bar ok";
    waitlistResult.textContent =
      "预约已记录！" +
      (copied ? " 申请摘要已自动复制到剪贴板，可直接发送给开发者确认。" : " 申请摘要：" + summaryText);
  });

  async function loadCatalog() {
    let loaded = null;
    if (window.location.protocol.startsWith("http")) {
      try {
        const resp = await fetch("projects.json", { cache: "no-store" });
        if (resp.ok) {
          loaded = await resp.json();
        }
      } catch (_) {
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
    updateStats(catalog.projects);
    renderCategoryPills(catalog.projects);
    renderProjects();
  }

  loadCatalog();
})();
