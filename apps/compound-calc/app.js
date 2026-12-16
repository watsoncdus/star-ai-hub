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

(function initCompoundCalc() {
  const principalEl = document.getElementById("input-principal");
  const monthlyEl = document.getElementById("input-monthly");
  const rateEl = document.getElementById("input-rate");
  const yearsEl = document.getElementById("input-years");
  const btnCalc = document.getElementById("btn-calculate");
  const btnCsv = document.getElementById("btn-export-csv");
  const kpiFinal = document.getElementById("kpi-final");
  const kpiInvested = document.getElementById("kpi-invested");
  const kpiProfit = document.getElementById("kpi-profit");
  const chartEl = document.getElementById("growth-chart");
  const tableBody = document.getElementById("yearly-table-body");

  let latestRows = [];

  function fmt(num) {
    return "¥" + Math.round(num).toLocaleString("zh-CN");
  }

  function calculate() {
    const principal = Math.max(0, Number(principalEl.value) || 0);
    const monthly = Math.max(0, Number(monthlyEl.value) || 0);
    const annualRate = Math.max(0, Number(rateEl.value) || 0) / 100;
    const years = Math.max(1, Math.min(50, Math.floor(Number(yearsEl.value) || 1)));
    const monthlyRate = annualRate / 12;

    let balance = principal;
    let invested = principal;
    const rows = [];

    for (let y = 1; y <= years; y++) {
      for (let m = 0; m < 12; m++) {
        balance = balance * (1 + monthlyRate) + monthly;
        invested += monthly;
      }
      rows.push({
        year: y,
        invested,
        profit: balance - invested,
        balance,
      });
    }

    latestRows = rows;
    const last = rows[rows.length - 1];
    kpiFinal.textContent = fmt(last.balance);
    kpiInvested.textContent = fmt(last.invested);
    kpiProfit.textContent = fmt(last.profit);

    tableBody.innerHTML = rows
      .map(
        (r) =>
          "<tr><td>第 " + r.year + " 年</td><td>" + fmt(r.invested) +
          "</td><td>" + fmt(r.profit) + "</td><td><strong>" + fmt(r.balance) + "</strong></td></tr>"
      )
      .join("");

    const maxVal = Math.max(1, last.balance);
    const barW = Math.max(18, Math.floor(680 / rows.length) - 6);
    const svgW = Math.max(420, rows.length * (barW + 8) + 24);
    const bars = rows
      .map((r, i) => {
        const h = Math.round((r.balance / maxVal) * 160);
        const hInv = Math.round((r.invested / maxVal) * 160);
        const x = 12 + i * (barW + 8);
        return (
          '<rect x="' + x + '" y="' + (180 - h) + '" width="' + barW + '" height="' + h +
          '" rx="4" fill="var(--accent)" opacity="0.85"></rect>' +
          '<rect x="' + x + '" y="' + (180 - hInv) + '" width="' + barW + '" height="' + hInv +
          '" rx="4" fill="var(--muted)" opacity="0.5"></rect>' +
          '<text x="' + (x + barW / 2) + '" y="198" text-anchor="middle" font-size="11" fill="var(--muted)">Y' +
          r.year + "</text>"
        );
      })
      .join("");
    chartEl.innerHTML =
      '<svg viewBox="0 0 ' + svgW + ' 210" style="width: 100%; max-width: ' + svgW + 'px; height: auto; display: block;" role="img" aria-label="年度资产增长柱状图">' +
      bars + "</svg>";
  }

  btnCalc.addEventListener("click", calculate);
  [principalEl, monthlyEl, rateEl, yearsEl].forEach((el) =>
    el.addEventListener("input", calculate)
  );

  btnCsv.addEventListener("click", () => {
    const header = "年份,累计投入,累计收益,年末资产";
    const lines = latestRows.map(
      (r) => [r.year, Math.round(r.invested), Math.round(r.profit), Math.round(r.balance)].join(",")
    );
    const blob = new Blob(["\uFEFF" + [header, ...lines].join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "compound-growth.csv";
    a.click();
    URL.revokeObjectURL(url);
  });

  calculate();
})();
