function safeStorageGet(key, fallback) {
  try {
    const val = localStorage.getItem(key);
    return val === null ? fallback : val;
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

(function initTheme() {
  const toggleBtn = document.getElementById("theme-toggle");
  const root = document.documentElement;
  const saved = safeStorageGet("factory-theme", "");
  if (saved === "dark" || saved === "light") {
    root.setAttribute("data-theme", saved);
  }
  function syncButton() {
    if (!toggleBtn) return;
    const isDark = root.getAttribute("data-theme") === "dark";
    toggleBtn.setAttribute("aria-pressed", String(isDark));
    toggleBtn.textContent = isDark ? "切换浅色" : "切换深色";
  }
  syncButton();
  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      safeStorageSet("factory-theme", next);
      syncButton();
    });
  }
})();

(function initJsonToolkit() {
  const inputA = document.getElementById("json-input-a");
  const inputB = document.getElementById("json-input-b");
  const output = document.getElementById("json-output");
  const statusBar = document.getElementById("status-bar");
  const btnFormat = document.getElementById("btn-format");
  const btnMinify = document.getElementById("btn-minify");
  const btnDiff = document.getElementById("btn-diff");
  const btnCopy = document.getElementById("btn-copy");

  function setStatus(message, kind) {
    statusBar.textContent = message;
    statusBar.className = "status-bar" + (kind ? " " + kind : "");
  }

  function sortKeys(value) {
    if (Array.isArray(value)) return value.map(sortKeys);
    if (value && typeof value === "object") {
      return Object.keys(value)
        .sort()
        .reduce((acc, k) => {
          acc[k] = sortKeys(value[k]);
          return acc;
        }, {});
    }
    return value;
  }

  function isPlainObject(v) {
    return v !== null && typeof v === "object" && !Array.isArray(v);
  }

  function diffObjects(a, b, prefix) {
    if (!isPlainObject(a) || !isPlainObject(b)) {
      if (JSON.stringify(a) === JSON.stringify(b)) return [];
      const label = prefix || "(root)";
      return ["~ 修改 " + label + ": " + JSON.stringify(a) + " -> " + JSON.stringify(b)];
    }
    const changes = [];
    const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
    for (const key of Array.from(keys).sort()) {
      const path = prefix ? prefix + "." + key : key;
      const inA = Object.prototype.hasOwnProperty.call(a, key);
      const inB = Object.prototype.hasOwnProperty.call(b, key);
      if (!inA) {
        changes.push("+ 新增 " + path + " = " + JSON.stringify(b[key]));
      } else if (!inB) {
        changes.push("- 删除 " + path + " (原值 " + JSON.stringify(a[key]) + ")");
      } else if (isPlainObject(a[key]) && isPlainObject(b[key])) {
        changes.push(...diffObjects(a[key], b[key], path));
      } else if (JSON.stringify(a[key]) !== JSON.stringify(b[key])) {
        changes.push("~ 修改 " + path + ": " + JSON.stringify(a[key]) + " -> " + JSON.stringify(b[key]));
      }
    }
    return changes;
  }

  btnFormat.addEventListener("click", () => {
    try {
      const parsed = sortKeys(JSON.parse(inputA.value));
      output.textContent = JSON.stringify(parsed, null, 2);
      setStatus("格式化成功，Key 已按字母排序。", "ok");
    } catch (err) {
      setStatus("JSON A 语法错误：" + err.message, "error");
    }
  });

  btnMinify.addEventListener("click", () => {
    try {
      const parsed = JSON.parse(inputA.value);
      output.textContent = JSON.stringify(parsed);
      setStatus("压缩成功（" + output.textContent.length + " 字符）。", "ok");
    } catch (err) {
      setStatus("JSON A 语法错误：" + err.message, "error");
    }
  });

  btnDiff.addEventListener("click", () => {
    try {
      const objA = JSON.parse(inputA.value);
      const objB = JSON.parse(inputB.value);
      const diffs = diffObjects(objA, objB, "");
      output.textContent = diffs.length ? diffs.join("\n") : "两段 JSON 内容完全一致。";
      setStatus("对比完成，共发现 " + diffs.length + " 处差异。", "ok");
    } catch (err) {
      setStatus("对比失败，请检查 JSON 语法：" + err.message, "error");
    }
  });

  btnCopy.addEventListener("click", async () => {
    if (!output.textContent) {
      setStatus("输出区为空，请先执行格式化或对比。", "error");
      return;
    }
    try {
      await navigator.clipboard.writeText(output.textContent);
      setStatus("已复制到剪贴板。", "ok");
    } catch (_) {
      setStatus("浏览器限制剪贴板权限，请手动复制。", "error");
    }
  });
})();
