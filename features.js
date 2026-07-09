const openPanel = (id) => {
  document
    .querySelectorAll(".panel-overlay.is-open")
    .forEach((el) => el.classList.remove("is-open"));
  const panel = document.querySelector(`#panel-${id}`);
  if (!panel) return;
  panel.classList.add("is-open");
  document
    .querySelectorAll(".dock-btn")
    .forEach((b) => b.classList.toggle("is-active", b.dataset.panel === id));
};

const closePanel = (id) => {
  document.querySelector(`#panel-${id}`)?.classList.remove("is-open");
  document
    .querySelectorAll(".dock-btn")
    .forEach((b) => b.classList.remove("is-active"));
};

document.querySelectorAll(".dock-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const { panel: id } = btn.dataset;
    document.querySelector(`#panel-${id}`)?.classList.contains("is-open")
      ? closePanel(id)
      : openPanel(id);
  });
});

document.querySelectorAll(".panel-close").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    closePanel(btn.dataset.panel);
  });
});

document.querySelectorAll(".panel-overlay").forEach((overlay) => {
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closePanel(overlay.id.replace("panel-", ""));
  });
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    document
      .querySelectorAll(".panel-overlay.is-open")
      .forEach((el) => closePanel(el.id.replace("panel-", "")));
  }
});

const updateBadges = () => {
  const todos = JSON.parse(localStorage.getItem("cc_todos") || "[]");
  const plans = JSON.parse(localStorage.getItem("cc_planner") || "[]");
  const goals = JSON.parse(localStorage.getItem("cc_goals") || "[]");

  const todoPending = todos.filter((t) => !t.done).length;
  const goalsPending = goals.filter((g) => !g.done).length;

  const setBadge = (id, count) => {
    const el = document.querySelector(`#${id}`);
    if (!el) return;
    el.style.display = count > 0 ? "flex" : "none";
    el.textContent = count > 9 ? "9+" : count;
  };

  setBadge("badge-todo", todoPending);
  setBadge("badge-planner", plans.length);
  setBadge("badge-goals", goalsPending);
};

const escHtml = (str) =>
  str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

let todos = JSON.parse(localStorage.getItem("cc_todos") || "[]");
let todoFilter = "all";

const saveTodos = () => {
  localStorage.setItem("cc_todos", JSON.stringify(todos));
  updateBadges();
};

const renderTodos = () => {
  const list = document.querySelector("#todoList");
  const visible = todos.filter((t) => {
    if (todoFilter === "active") return !t.done;
    if (todoFilter === "done") return t.done;
    return true;
  });

  list.innerHTML =
    visible.length === 0
      ? '<li class="empty-hint">Nothing here yet.</li>'
      : visible
          .map(
            (t) => `
        <li class="item-row ${t.done ? "done" : ""}" data-id="${t.id}">
          <button class="item-check ${t.done ? "checked" : ""}" data-action="check"></button>
          <span class="item-label">${escHtml(t.text)}</span>
          <button class="item-del" data-action="del">&#x2715;</button>
        </li>`,
          )
          .join("");

  const pending = todos.filter((t) => !t.done).length;
  const total = todos.length;
  document.querySelector("#todoCount").textContent =
    total === 0
      ? "0 tasks"
      : pending === 0
        ? "All done."
        : `${pending} pending · ${total} total`;
};

document.querySelector("#todoList").addEventListener("click", (e) => {
  const row = e.target.closest(".item-row");
  const action = e.target.closest("[data-action]")?.dataset.action;
  if (!row || !action) return;
  const id = +row.dataset.id;
  if (action === "check") {
    const t = todos.find((x) => x.id === id);
    if (t) {
      t.done = !t.done;
      saveTodos();
      renderTodos();
    }
  } else if (action === "del") {
    todos = todos.filter((x) => x.id !== id);
    row.style.opacity = "0";
    setTimeout(() => {
      saveTodos();
      renderTodos();
    }, 180);
  }
});

const addTodo = (text) => {
  text = text.trim();
  if (!text) return;
  todos.unshift({ id: Date.now(), text, done: false });
  saveTodos();
  renderTodos();
};

document.querySelector("#todoAdd").addEventListener("click", () => {
  const inp = document.querySelector("#todoInput");
  addTodo(inp.value);
  inp.value = "";
  inp.focus();
});

document.querySelector("#todoInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    addTodo(e.target.value);
    e.target.value = "";
  }
});

document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    todoFilter = btn.dataset.filter;
    document
      .querySelectorAll("#panel-todo .filter-btn")
      .forEach((b) => b.classList.toggle("active", b === btn));
    renderTodos();
  });
});

document.querySelector("#todoClearDone").addEventListener("click", () => {
  todos = todos.filter((t) => !t.done);
  saveTodos();
  renderTodos();
});

renderTodos();

let plannerItems = JSON.parse(localStorage.getItem("cc_planner") || "[]");

const savePlanner = () => {
  localStorage.setItem("cc_planner", JSON.stringify(plannerItems));
  updateBadges();
};

const fmt12 = (t) => {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, "0")}\u00a0${ampm}`;
};

const renderPlanner = () => {
  const container = document.querySelector("#plannerList");
  const sorted = [...plannerItems].sort((a, b) => a.time.localeCompare(b.time));

  if (sorted.length === 0) {
    container.innerHTML = '<div class="empty-hint">No events yet.</div>';
    return;
  }

  container.innerHTML = sorted
    .map(
      (item) => `
    <div class="planner-item" data-id="${item.id}">
      <span class="planner-time">${fmt12(item.time)}</span>
      <span class="planner-task">${escHtml(item.task)}</span>
      <button class="planner-del">&#x2715;</button>
    </div>`,
    )
    .join("");

  container.querySelectorAll(".planner-del").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = +btn.closest(".planner-item").dataset.id;
      plannerItems = plannerItems.filter((x) => x.id !== id);
      savePlanner();
      renderPlanner();
    });
  });
};

const addPlannerItem = () => {
  const time = document.querySelector("#plannerTime").value;
  const task = document.querySelector("#plannerTask").value.trim();
  if (!task) {
    document.querySelector("#plannerTask").focus();
    return;
  }
  const t = time || new Date().toTimeString().slice(0, 5);
  plannerItems.push({ id: Date.now(), time: t, task });
  savePlanner();
  renderPlanner();
  document.querySelector("#plannerTask").value = "";
  document.querySelector("#plannerTask").focus();
};

document.querySelector("#plannerAdd").addEventListener("click", addPlannerItem);
document.querySelector("#plannerTask").addEventListener("keydown", (e) => {
  if (e.key === "Enter") addPlannerItem();
});

renderPlanner();

let goals = JSON.parse(localStorage.getItem("cc_goals") || "[]");
let tickerIdx = 0;
let tickerTimer = null;

(() => {
  const today = new Date().toDateString();
  if (localStorage.getItem("cc_goals_date") !== today) {
    goals = [];
    localStorage.setItem("cc_goals_date", today);
    localStorage.setItem("cc_goals", "[]");
  }
})();

const saveGoals = () => {
  localStorage.setItem("cc_goals", JSON.stringify(goals));
  updateBadges();
};

const updateTicker = () => {
  const el = document.querySelector("#goalsTickerText");
  if (!el) return;
  const active = goals.filter((g) => !g.done);
  if (active.length === 0) {
    el.textContent =
      goals.length > 0 ? "All goals completed!" : "No goals set yet.";
    return;
  }
  if (tickerIdx >= active.length) tickerIdx = 0;
  el.textContent = active[tickerIdx].text;
};

const startTicker = () => {
  if (tickerTimer) clearInterval(tickerTimer);
  tickerTimer = setInterval(() => {
    const el = document.querySelector("#goalsTickerText");
    if (!el) return;
    const active = goals.filter((g) => !g.done);
    if (active.length <= 1) {
      updateTicker();
      return;
    }
    el.classList.add("out");
    setTimeout(() => {
      tickerIdx = (tickerIdx + 1) % active.length;
      el.textContent = active[tickerIdx].text;
      el.classList.remove("out");
      el.classList.add("in-from-below");
      requestAnimationFrame(() =>
        requestAnimationFrame(() => el.classList.remove("in-from-below")),
      );
    }, 340);
  }, 5500);
};

const renderGoals = () => {
  const list = document.querySelector("#goalsList");
  const pending = goals.filter((g) => !g.done).length;
  const total = goals.length;

  document.querySelector("#goalsCount").textContent =
    total === 0
      ? "0 goals"
      : pending === 0
        ? "All done."
        : `${pending} pending · ${total} total`;

  list.innerHTML =
    goals.length === 0
      ? '<li class="empty-hint">Set your goals for today.</li>'
      : goals
          .map(
            (g) => `
        <li class="item-row ${g.done ? "done" : ""}" data-id="${g.id}">
          <button class="item-check ${g.done ? "checked" : ""}" data-action="check"></button>
          <span class="item-label">${escHtml(g.text)}</span>
          <button class="item-del" data-action="del">&#x2715;</button>
        </li>`,
          )
          .join("");

  updateTicker();
};

document.querySelector("#goalsList").addEventListener("click", (e) => {
  const row = e.target.closest(".item-row");
  const action = e.target.closest("[data-action]")?.dataset.action;
  if (!row || !action) return;
  const id = +row.dataset.id;
  if (action === "check") {
    const g = goals.find((x) => x.id === id);
    if (g) {
      g.done = !g.done;
      saveGoals();
      renderGoals();
    }
  } else if (action === "del") {
    goals = goals.filter((x) => x.id !== id);
    saveGoals();
    renderGoals();
  }
});

const addGoal = (text) => {
  text = text.trim();
  if (!text) return;
  goals.push({ id: Date.now(), text, done: false });
  saveGoals();
  renderGoals();
};

document.querySelector("#goalsAdd").addEventListener("click", () => {
  const inp = document.querySelector("#goalsInput");
  addGoal(inp.value);
  inp.value = "";
  inp.focus();
});

document.querySelector("#goalsInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    addGoal(e.target.value);
    e.target.value = "";
  }
});

document.querySelector("#goalsClearDone").addEventListener("click", () => {
  goals = goals.filter((g) => !g.done);
  saveGoals();
  renderGoals();
});

renderGoals();
startTicker();

const POMO = { work: 25, short: 5, long: 15 };
const PCIRC = 427.3;
const pomoPlayEl = document.querySelector("#pomoPlayIcon");
const pomoPauseEl = document.querySelector("#pomoPauseIcon");
const pomoDisplay = document.querySelector("#pomoDisplay");
const pomoRingFill = document.querySelector("#pomoRingFill");
const pomoSessionEl = document.querySelector("#pomoSession");
const pomoLabelEl = document.querySelector("#pomoSessionLabel");

let pomoMode = "work";
let pomoTotal = 25 * 60;
let pomoLeft = pomoTotal;
let pomoRunning = false;
let pomoTimer = null;
let pomoSession = 1;

const pomoRefresh = () => {
  const m = Math.floor(pomoLeft / 60);
  const s = pomoLeft % 60;
  pomoDisplay.textContent = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  pomoRingFill.style.strokeDashoffset = PCIRC * (1 - pomoLeft / pomoTotal);
};

const pomoSetMode = (mode) => {
  pomoMode = mode;
  pomoTotal = POMO[mode] * 60;
  pomoLeft = pomoTotal;
  pomoRunning = false;
  clearInterval(pomoTimer);
  pomoTimer = null;
  pomoPlayEl.style.display = "";
  pomoPauseEl.style.display = "none";
  document
    .querySelectorAll(".pomo-tab")
    .forEach((t) => t.classList.toggle("active", t.dataset.mode === mode));
  pomoLabelEl.textContent = {
    work: "Work",
    short: "Short Break",
    long: "Long Break",
  }[mode];
  pomoRingFill.style.stroke =
    mode === "work" ? "rgba(255,255,255,0.65)" : "rgba(140,220,150,0.65)";
  pomoRefresh();
};

const pomoStep = () => {
  if (pomoLeft <= 0) {
    clearInterval(pomoTimer);
    pomoTimer = null;
    pomoRunning = false;
    pomoPlayEl.style.display = "";
    pomoPauseEl.style.display = "none";
    if (pomoMode === "work") {
      pomoSession++;
      pomoSessionEl.textContent = pomoSession;
      pomoSetMode(pomoSession % 4 === 0 ? "long" : "short");
    } else {
      pomoSetMode("work");
    }
    return;
  }
  pomoLeft--;
  pomoRefresh();
};

document.querySelector("#pomoStartStop").addEventListener("click", () => {
  if (pomoRunning) {
    clearInterval(pomoTimer);
    pomoTimer = null;
    pomoRunning = false;
    pomoPlayEl.style.display = "";
    pomoPauseEl.style.display = "none";
  } else {
    pomoRunning = true;
    pomoPlayEl.style.display = "none";
    pomoPauseEl.style.display = "";
    pomoTimer = setInterval(pomoStep, 1000);
  }
});

document.querySelector("#pomoReset").addEventListener("click", () => {
  clearInterval(pomoTimer);
  pomoTimer = null;
  pomoRunning = false;
  pomoLeft = pomoTotal;
  pomoPlayEl.style.display = "";
  pomoPauseEl.style.display = "none";
  pomoRefresh();
});

document.querySelector("#pomoSkip").addEventListener("click", () => {
  pomoLeft = 0;
  pomoStep();
});

document.querySelectorAll(".pomo-tab").forEach((tab) => {
  tab.addEventListener("click", () => pomoSetMode(tab.dataset.mode));
});

pomoRefresh();

const FALLBACK_QUOTES = [
  {
    content: "The secret of getting ahead is getting started.",
    author: "Mark Twain",
  },
  {
    content: "It always seems impossible until it's done.",
    author: "Nelson Mandela",
  },
  {
    content: "The only way to do great work is to love what you do.",
    author: "Steve Jobs",
  },
  {
    content: "In the middle of every difficulty lies opportunity.",
    author: "Albert Einstein",
  },
  {
    content: "Believe you can and you're halfway there.",
    author: "Theodore Roosevelt",
  },
  {
    content: "Start where you are. Use what you have. Do what you can.",
    author: "Arthur Ashe",
  },
  {
    content:
      "Success is not final, failure is not fatal — courage is what counts.",
    author: "Winston Churchill",
  },
  {
    content: "You miss 100% of the shots you don't take.",
    author: "Wayne Gretzky",
  },
  { content: "Dream big and dare to fail.", author: "Norman Vaughan" },
  {
    content: "Act as if what you do makes a difference. It does.",
    author: "William James",
  },
  {
    content: "Don't watch the clock; do what it does. Keep going.",
    author: "Sam Levenson",
  },
  {
    content: "Energy and persistence conquer all things.",
    author: "Benjamin Franklin",
  },
];

let qPool = [...FALLBACK_QUOTES].sort(() => Math.random() - 0.5);
let qIdx = 0;

const showWidgetQuote = (i) => {
  const textEl = document.querySelector("#quoteWidgetText");
  const authEl = document.querySelector("#quoteWidgetAuthor");
  const widget = document.querySelector("#quote-widget");
  if (!textEl || !authEl || qPool.length === 0) return;
  const q = qPool[i % qPool.length];
  widget.classList.add("fading");
  setTimeout(() => {
    textEl.textContent = q.content || q.text || "";
    authEl.textContent = `\u2014 ${q.author || ""}`;
    widget.classList.remove("fading");
  }, 460);
};

const fetchQuotes = (cb) => {
  fetch("https://api.quotable.io/quotes/random?limit=10&maxLength=120")
    .then((r) => {
      if (!r.ok) throw 0;
      return r.json();
    })
    .then((data) => {
      const results = Array.isArray(data) ? data : data.results || [];
      cb(results.length > 0 ? results : FALLBACK_QUOTES);
    })
    .catch(() => cb(FALLBACK_QUOTES));
};

const initQuotes = () => {
  showWidgetQuote(qIdx);
  fetchQuotes((results) => {
    qPool = results;
    qIdx = Math.floor(Math.random() * qPool.length);
    showWidgetQuote(qIdx);
  });
  setInterval(() => {
    qIdx = (qIdx + 1) % qPool.length;
    if (qIdx === 0) {
      fetchQuotes((r) => {
        qPool = r;
        showWidgetQuote(qIdx);
      });
    } else {
      showWidgetQuote(qIdx);
    }
  }, 60_000);
};

initQuotes();

updateBadges();
