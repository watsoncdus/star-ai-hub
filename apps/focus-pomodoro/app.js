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

(function initPomodoro() {
  const display = document.getElementById("timer-display");
  const completedEl = document.getElementById("completed-count");
  const modeFocus = document.getElementById("mode-focus");
  const modeShort = document.getElementById("mode-short");
  const modeLong = document.getElementById("mode-long");
  const btnStart = document.getElementById("btn-start");
  const btnPause = document.getElementById("btn-pause");
  const btnReset = document.getElementById("btn-reset");
  const taskInput = document.getElementById("task-input");
  const btnAddTask = document.getElementById("btn-add-task");
  const taskList = document.getElementById("task-list");

  const MODES = { focus: 25 * 60, short: 5 * 60, long: 15 * 60 };
  const MODE_BTNS = { focus: modeFocus, short: modeShort, long: modeLong };
  let currentMode = "focus";
  let remaining = MODES.focus;
  let timerId = null;
  let completed = Math.max(0, Number(safeStorageGet("pomo-completed", "0")) || 0);
  let tasks = [];
  try {
    const parsed = JSON.parse(safeStorageGet("pomo-tasks", "[]"));
    if (Array.isArray(parsed)) {
      tasks = parsed.filter((x) => x && typeof x.title === "string").map((x) => ({ title: x.title, done: Boolean(x.done) }));
    }
  } catch (_) {
    tasks = [];
  }

  function renderClock() {
    const mins = String(Math.floor(remaining / 60)).padStart(2, "0");
    const secs = String(remaining % 60).padStart(2, "0");
    display.textContent = mins + ":" + secs;
    completedEl.textContent = String(completed);
    Object.keys(MODE_BTNS).forEach((m) => {
      MODE_BTNS[m].className = m === currentMode ? "btn" : "btn btn-ghost";
    });
  }

  function stopTimer() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function setMode(mode) {
    stopTimer();
    currentMode = mode;
    remaining = MODES[mode];
    renderClock();
  }

  function saveTasks() {
    safeStorageSet("pomo-tasks", JSON.stringify(tasks));
  }

  function renderTasks() {
    taskList.innerHTML = "";
    tasks.forEach((item, index) => {
      const row = document.createElement("div");
      row.className = "task-row" + (item.done ? " done" : "");
      const label = document.createElement("span");
      label.textContent = item.title;
      label.style.cursor = "pointer";
      label.addEventListener("click", () => {
        tasks[index].done = !tasks[index].done;
        saveTasks();
        renderTasks();
      });
      const del = document.createElement("button");
      del.className = "btn btn-ghost";
      del.type = "button";
      del.textContent = "删除";
      del.addEventListener("click", () => {
        tasks.splice(index, 1);
        saveTasks();
        renderTasks();
      });
      row.appendChild(label);
      row.appendChild(del);
      taskList.appendChild(row);
    });
  }

  modeFocus.addEventListener("click", () => setMode("focus"));
  modeShort.addEventListener("click", () => setMode("short"));
  modeLong.addEventListener("click", () => setMode("long"));

  btnStart.addEventListener("click", () => {
    if (timerId !== null) return;
    timerId = setInterval(() => {
      if (remaining > 0) {
        remaining -= 1;
        renderClock();
      } else {
        stopTimer();
        if (currentMode === "focus") {
          completed += 1;
          safeStorageSet("pomo-completed", String(completed));
        }
        renderClock();
      }
    }, 1000);
  });

  btnPause.addEventListener("click", stopTimer);
  btnReset.addEventListener("click", () => setMode(currentMode));

  function addTask() {
    const title = taskInput.value.trim();
    if (!title) return;
    tasks.push({ title, done: false });
    taskInput.value = "";
    saveTasks();
    renderTasks();
  }

  btnAddTask.addEventListener("click", addTask);
  taskInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") addTask();
  });

  renderClock();
  renderTasks();
})();
