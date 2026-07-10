function openPanel(id) {
  const allPanels = document.querySelectorAll(".panel-overlay.is-open");
  for (let i = 0; i < allPanels.length; i++) {
    allPanels[i].classList.remove("is-open");
  }

  const panel = document.querySelector("#panel-" + id);
  if (!panel) {
    return;
  }
  panel.classList.add("is-open");

  const dockButtons = document.querySelectorAll(".dock-btn");
  for (let i = 0; i < dockButtons.length; i++) {
    if (dockButtons[i].dataset.panel === id) {
      dockButtons[i].classList.add("is-active");
    } else {
      dockButtons[i].classList.remove("is-active");
    }
  }
}

function closePanel(id) {
  const panel = document.querySelector("#panel-" + id);
  if (panel) {
    panel.classList.remove("is-open");
  }

  const dockButtons = document.querySelectorAll(".dock-btn");
  for (let i = 0; i < dockButtons.length; i++) {
    dockButtons[i].classList.remove("is-active");
  }
}

const dockButtons = document.querySelectorAll(".dock-btn");
for (let i = 0; i < dockButtons.length; i++) {
  dockButtons[i].addEventListener("click", function () {
    const id = this.dataset.panel;
    const panel = document.querySelector("#panel-" + id);
    if (panel && panel.classList.contains("is-open")) {
      closePanel(id);
    } else {
      openPanel(id);
    }
  });
}

const closeButtons = document.querySelectorAll(".panel-close");
for (let i = 0; i < closeButtons.length; i++) {
  closeButtons[i].addEventListener("click", function (e) {
    e.stopPropagation();
    closePanel(this.dataset.panel);
  });
}

const panelOverlays = document.querySelectorAll(".panel-overlay");
for (let i = 0; i < panelOverlays.length; i++) {
  panelOverlays[i].addEventListener("click", function (e) {
    if (e.target === this) {
      const id = this.id.replace("panel-", "");
      closePanel(id);
    }
  });
}

document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") {
    const openPanels = document.querySelectorAll(".panel-overlay.is-open");
    for (let i = 0; i < openPanels.length; i++) {
      const id = openPanels[i].id.replace("panel-", "");
      closePanel(id);
    }
  }
});

function updateBadges() {
  const todos = JSON.parse(localStorage.getItem("cc_todos") || "[]");
  const plans = JSON.parse(localStorage.getItem("cc_planner") || "[]");
  const goals = JSON.parse(localStorage.getItem("cc_goals") || "[]");

  let todoPending = 0;
  for (let i = 0; i < todos.length; i++) {
    if (!todos[i].done) {
      todoPending++;
    }
  }

  let goalsPending = 0;
  for (let i = 0; i < goals.length; i++) {
    if (!goals[i].done) {
      goalsPending++;
    }
  }

  setBadge("badge-todo", todoPending);
  setBadge("badge-planner", plans.length);
  setBadge("badge-goals", goalsPending);
}

function setBadge(id, count) {
  const el = document.querySelector("#" + id);
  if (!el) {
    return;
  }
  if (count > 0) {
    el.style.display = "flex";
  } else {
    el.style.display = "none";
  }
  if (count > 9) {
    el.textContent = "9+";
  } else {
    el.textContent = count;
  }
}

function escHtml(str) {
  let result = str;
  result = result.replace(/&/g, "&amp;");
  result = result.replace(/</g, "&lt;");
  result = result.replace(/>/g, "&gt;");
  result = result.replace(/"/g, "&quot;");
  return result;
}

let todos = JSON.parse(localStorage.getItem("cc_todos") || "[]");
let todoFilter = "all";

function saveTodos() {
  localStorage.setItem("cc_todos", JSON.stringify(todos));
  updateBadges();
}

function renderTodos() {
  const list = document.querySelector("#todoList");

  const visible = [];
  for (let i = 0; i < todos.length; i++) {
    const t = todos[i];
    if (todoFilter === "active" && t.done) continue;
    if (todoFilter === "done" && !t.done) continue;
    visible.push(t);
  }

  if (visible.length === 0) {
    list.innerHTML = '<li class="empty-hint">Nothing here yet.</li>';
  } else {
    let html = "";
    for (let i = 0; i < visible.length; i++) {
      const t = visible[i];
      const doneClass = t.done ? "done" : "";
      const checkClass = t.done ? "checked" : "";
      html += '<li class="item-row ' + doneClass + '" data-id="' + t.id + '">';
      html +=
        '<button class="item-check ' +
        checkClass +
        '" data-action="check"></button>';
      html += '<span class="item-label">' + escHtml(t.text) + "</span>";
      html += '<button class="item-del" data-action="del">&#x2715;</button>';
      html += "</li>";
    }
    list.innerHTML = html;
  }

  let pending = 0;
  for (let i = 0; i < todos.length; i++) {
    if (!todos[i].done) pending++;
  }
  const total = todos.length;
  const countEl = document.querySelector("#todoCount");
  if (total === 0) {
    countEl.textContent = "0 tasks";
  } else if (pending === 0) {
    countEl.textContent = "All done.";
  } else {
    countEl.textContent = pending + " pending \u00b7 " + total + " total";
  }
}

document.querySelector("#todoList").addEventListener("click", function (e) {
  const row = e.target.closest(".item-row");
  const actionBtn = e.target.closest("[data-action]");
  if (!row || !actionBtn) {
    return;
  }
  const action = actionBtn.dataset.action;
  const id = Number(row.dataset.id);

  if (action === "check") {
    for (let i = 0; i < todos.length; i++) {
      if (todos[i].id === id) {
        todos[i].done = !todos[i].done;
        break;
      }
    }
    saveTodos();
    renderTodos();
  } else if (action === "del") {
    const newTodos = [];
    for (let i = 0; i < todos.length; i++) {
      if (todos[i].id !== id) {
        newTodos.push(todos[i]);
      }
    }
    row.style.opacity = "0";
    setTimeout(function () {
      todos = newTodos;
      saveTodos();
      renderTodos();
    }, 180);
  }
});

function addTodo(text) {
  text = text.trim();
  if (!text) {
    return;
  }
  todos.unshift({ id: Date.now(), text: text, done: false });
  saveTodos();
  renderTodos();
}

document.querySelector("#todoAdd").addEventListener("click", function () {
  const inp = document.querySelector("#todoInput");
  addTodo(inp.value);
  inp.value = "";
  inp.focus();
});

document.querySelector("#todoInput").addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    addTodo(e.target.value);
    e.target.value = "";
  }
});

const filterButtons = document.querySelectorAll(".filter-btn");
for (let i = 0; i < filterButtons.length; i++) {
  filterButtons[i].addEventListener("click", function () {
    todoFilter = this.dataset.filter;
    const buttons = document.querySelectorAll("#panel-todo .filter-btn");
    for (let j = 0; j < buttons.length; j++) {
      if (buttons[j] === this) {
        buttons[j].classList.add("active");
      } else {
        buttons[j].classList.remove("active");
      }
    }
    renderTodos();
  });
}

document.querySelector("#todoClearDone").addEventListener("click", function () {
  const newTodos = [];
  for (let i = 0; i < todos.length; i++) {
    if (!todos[i].done) {
      newTodos.push(todos[i]);
    }
  }
  todos = newTodos;
  saveTodos();
  renderTodos();
});

renderTodos();

let plannerItems = JSON.parse(localStorage.getItem("cc_planner") || "[]");

function savePlanner() {
  localStorage.setItem("cc_planner", JSON.stringify(plannerItems));
  updateBadges();
}

function fmt12(t) {
  if (!t) {
    return "";
  }
  const parts = t.split(":");
  const h = Number(parts[0]);
  const m = Number(parts[1]);
  const ampm = h >= 12 ? "PM" : "AM";
  let h12 = h % 12;
  if (h12 === 0) {
    h12 = 12;
  }
  let mStr = String(m);
  if (mStr.length < 2) {
    mStr = "0" + mStr;
  }
  return h12 + ":" + mStr + "\u00a0" + ampm;
}

function renderPlanner() {
  const container = document.querySelector("#plannerList");

  const sorted = plannerItems.slice();
  sorted.sort(function (a, b) {
    return a.time.localeCompare(b.time);
  });

  if (sorted.length === 0) {
    container.innerHTML = '<div class="empty-hint">No events yet.</div>';
    return;
  }

  let html = "";
  for (let i = 0; i < sorted.length; i++) {
    const item = sorted[i];
    html += '<div class="planner-item" data-id="' + item.id + '">';
    html += '<span class="planner-time">' + fmt12(item.time) + "</span>";
    html += '<span class="planner-task">' + escHtml(item.task) + "</span>";
    html += '<button class="planner-del">&#x2715;</button>';
    html += "</div>";
  }
  container.innerHTML = html;

  const deleteButtons = container.querySelectorAll(".planner-del");
  for (let i = 0; i < deleteButtons.length; i++) {
    deleteButtons[i].addEventListener("click", function () {
      const id = Number(this.closest(".planner-item").dataset.id);
      const newItems = [];
      for (let j = 0; j < plannerItems.length; j++) {
        if (plannerItems[j].id !== id) {
          newItems.push(plannerItems[j]);
        }
      }
      plannerItems = newItems;
      savePlanner();
      renderPlanner();
    });
  }
}

function addPlannerItem() {
  const time = document.querySelector("#plannerTime").value;
  const task = document.querySelector("#plannerTask").value.trim();
  if (!task) {
    document.querySelector("#plannerTask").focus();
    return;
  }
  let t = time;
  if (!t) {
    t = new Date().toTimeString().slice(0, 5);
  }
  plannerItems.push({ id: Date.now(), time: t, task: task });
  savePlanner();
  renderPlanner();
  document.querySelector("#plannerTask").value = "";
  document.querySelector("#plannerTask").focus();
}

document.querySelector("#plannerAdd").addEventListener("click", addPlannerItem);
document
  .querySelector("#plannerTask")
  .addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      addPlannerItem();
    }
  });

renderPlanner();

let goals = JSON.parse(localStorage.getItem("cc_goals") || "[]");
let tickerIdx = 0;
let tickerTimer = null;

const today = new Date().toDateString();
if (localStorage.getItem("cc_goals_date") !== today) {
  goals = [];
  localStorage.setItem("cc_goals_date", today);
  localStorage.setItem("cc_goals", "[]");
}

function saveGoals() {
  localStorage.setItem("cc_goals", JSON.stringify(goals));
  updateBadges();
}

function getActiveGoals() {
  const active = [];
  for (let i = 0; i < goals.length; i++) {
    if (!goals[i].done) {
      active.push(goals[i]);
    }
  }
  return active;
}

function updateTicker() {
  const el = document.querySelector("#goalsTickerText");
  if (!el) {
    return;
  }
  const active = getActiveGoals();
  if (active.length === 0) {
    if (goals.length > 0) {
      el.textContent = "All goals completed!";
    } else {
      el.textContent = "No goals set yet.";
    }
    return;
  }
  if (tickerIdx >= active.length) {
    tickerIdx = 0;
  }
  el.textContent = active[tickerIdx].text;
}

function startTicker() {
  if (tickerTimer) {
    clearInterval(tickerTimer);
  }
  tickerTimer = setInterval(function () {
    const el = document.querySelector("#goalsTickerText");
    if (!el) {
      return;
    }
    const active = getActiveGoals();
    if (active.length <= 1) {
      updateTicker();
      return;
    }
    el.classList.add("out");
    setTimeout(function () {
      tickerIdx = tickerIdx + 1;
      if (tickerIdx >= active.length) {
        tickerIdx = 0;
      }
      el.textContent = active[tickerIdx].text;
      el.classList.remove("out");
      el.classList.add("in-from-below");
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          el.classList.remove("in-from-below");
        });
      });
    }, 340);
  }, 5500);
}

function renderGoals() {
  const list = document.querySelector("#goalsList");

  let pending = 0;
  for (let i = 0; i < goals.length; i++) {
    if (!goals[i].done) pending++;
  }
  const total = goals.length;

  const countEl = document.querySelector("#goalsCount");
  if (total === 0) {
    countEl.textContent = "0 goals";
  } else if (pending === 0) {
    countEl.textContent = "All done.";
  } else {
    countEl.textContent = pending + " pending \u00b7 " + total + " total";
  }

  if (goals.length === 0) {
    list.innerHTML = '<li class="empty-hint">Set your goals for today.</li>';
  } else {
    let html = "";
    for (let i = 0; i < goals.length; i++) {
      const g = goals[i];
      const doneClass = g.done ? "done" : "";
      const checkClass = g.done ? "checked" : "";
      html += '<li class="item-row ' + doneClass + '" data-id="' + g.id + '">';
      html +=
        '<button class="item-check ' +
        checkClass +
        '" data-action="check"></button>';
      html += '<span class="item-label">' + escHtml(g.text) + "</span>";
      html += '<button class="item-del" data-action="del">&#x2715;</button>';
      html += "</li>";
    }
    list.innerHTML = html;
  }

  updateTicker();
}

document.querySelector("#goalsList").addEventListener("click", function (e) {
  const row = e.target.closest(".item-row");
  const actionBtn = e.target.closest("[data-action]");
  if (!row || !actionBtn) {
    return;
  }
  const action = actionBtn.dataset.action;
  const id = Number(row.dataset.id);

  if (action === "check") {
    for (let i = 0; i < goals.length; i++) {
      if (goals[i].id === id) {
        goals[i].done = !goals[i].done;
        break;
      }
    }
    saveGoals();
    renderGoals();
  } else if (action === "del") {
    const newGoals = [];
    for (let i = 0; i < goals.length; i++) {
      if (goals[i].id !== id) {
        newGoals.push(goals[i]);
      }
    }
    goals = newGoals;
    saveGoals();
    renderGoals();
  }
});

function addGoal(text) {
  text = text.trim();
  if (!text) {
    return;
  }
  goals.push({ id: Date.now(), text: text, done: false });
  saveGoals();
  renderGoals();
}

document.querySelector("#goalsAdd").addEventListener("click", function () {
  const inp = document.querySelector("#goalsInput");
  addGoal(inp.value);
  inp.value = "";
  inp.focus();
});

document.querySelector("#goalsInput").addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    addGoal(e.target.value);
    e.target.value = "";
  }
});

document
  .querySelector("#goalsClearDone")
  .addEventListener("click", function () {
    const newGoals = [];
    for (let i = 0; i < goals.length; i++) {
      if (!goals[i].done) {
        newGoals.push(goals[i]);
      }
    }
    goals = newGoals;
    saveGoals();
    renderGoals();
  });

renderGoals();
startTicker();

const POMO_MINUTES = { work: 25, short: 5, long: 15 };
const RING_CIRCLE_LENGTH = 427.3;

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

function pomoRefresh() {
  const m = Math.floor(pomoLeft / 60);
  const s = pomoLeft % 60;
  let mStr = String(m);
  let sStr = String(s);
  if (mStr.length < 2) mStr = "0" + mStr;
  if (sStr.length < 2) sStr = "0" + sStr;
  pomoDisplay.textContent = mStr + ":" + sStr;
  pomoRingFill.style.strokeDashoffset =
    RING_CIRCLE_LENGTH * (1 - pomoLeft / pomoTotal);
}

function pomoSetMode(mode) {
  pomoMode = mode;
  pomoTotal = POMO_MINUTES[mode] * 60;
  pomoLeft = pomoTotal;
  pomoRunning = false;
  clearInterval(pomoTimer);
  pomoTimer = null;
  pomoPlayEl.style.display = "";
  pomoPauseEl.style.display = "none";

  const tabs = document.querySelectorAll(".pomo-tab");
  for (let i = 0; i < tabs.length; i++) {
    if (tabs[i].dataset.mode === mode) {
      tabs[i].classList.add("active");
    } else {
      tabs[i].classList.remove("active");
    }
  }

  if (mode === "work") {
    pomoLabelEl.textContent = "Work";
  } else if (mode === "short") {
    pomoLabelEl.textContent = "Short Break";
  } else {
    pomoLabelEl.textContent = "Long Break";
  }

  if (mode === "work") {
    pomoRingFill.style.stroke = "rgba(255,255,255,0.65)";
  } else {
    pomoRingFill.style.stroke = "rgba(140,220,150,0.65)";
  }

  pomoRefresh();
}

function pomoStep() {
  if (pomoLeft <= 0) {
    clearInterval(pomoTimer);
    pomoTimer = null;
    pomoRunning = false;
    pomoPlayEl.style.display = "";
    pomoPauseEl.style.display = "none";

    if (pomoMode === "work") {
      pomoSession = pomoSession + 1;
      pomoSessionEl.textContent = pomoSession;
      if (pomoSession % 4 === 0) {
        pomoSetMode("long");
      } else {
        pomoSetMode("short");
      }
    } else {
      pomoSetMode("work");
    }
    return;
  }
  pomoLeft = pomoLeft - 1;
  pomoRefresh();
}

document.querySelector("#pomoStartStop").addEventListener("click", function () {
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

document.querySelector("#pomoReset").addEventListener("click", function () {
  clearInterval(pomoTimer);
  pomoTimer = null;
  pomoRunning = false;
  pomoLeft = pomoTotal;
  pomoPlayEl.style.display = "";
  pomoPauseEl.style.display = "none";
  pomoRefresh();
});

document.querySelector("#pomoSkip").addEventListener("click", function () {
  pomoLeft = 0;
  pomoStep();
});

const pomoTabs = document.querySelectorAll(".pomo-tab");
for (let i = 0; i < pomoTabs.length; i++) {
  pomoTabs[i].addEventListener("click", function () {
    pomoSetMode(this.dataset.mode);
  });
}

pomoRefresh();

const FALLBACK_QUOTES = [
  {
    text: "The secret of getting ahead is getting started.",
    author: "Mark Twain",
  },
  {
    text: "It always seems impossible until it's done.",
    author: "Nelson Mandela",
  },
  {
    text: "The only way to do great work is to love what you do.",
    author: "Steve Jobs",
  },
  {
    text: "In the middle of every difficulty lies opportunity.",
    author: "Albert Einstein",
  },
  {
    text: "Believe you can and you're halfway there.",
    author: "Theodore Roosevelt",
  },
  {
    text: "Start where you are. Use what you have. Do what you can.",
    author: "Arthur Ashe",
  },
  {
    text: "Success is not final, failure is not fatal, courage is what counts.",
    author: "Winston Churchill",
  },
  {
    text: "You miss 100% of the shots you don't take.",
    author: "Wayne Gretzky",
  },
  { text: "Dream big and dare to fail.", author: "Norman Vaughan" },
  {
    text: "Act as if what you do makes a difference. It does.",
    author: "William James",
  },
];

let currentQuote = FALLBACK_QUOTES[0];

function showWidgetQuote(quote) {
  const textEl = document.querySelector("#quoteWidgetText");
  const authEl = document.querySelector("#quoteWidgetAuthor");
  const widget = document.querySelector("#quote-widget");
  if (!textEl || !authEl) {
    return;
  }

  widget.classList.add("fading");
  setTimeout(function () {
    textEl.textContent = quote.text;
    authEl.textContent = "\u2014 " + quote.author;
    widget.classList.remove("fading");
  }, 460);
}

const QUOTE_MAX_LENGTH = 100;

function fetchQuote(attemptsLeft) {
  if (attemptsLeft === undefined) {
    attemptsLeft = 5;
  }

  fetch("https://dummyjson.com/quotes/random")
    .then(function (response) {
      if (!response.ok) {
        throw new Error("Request failed");
      }
      return response.json();
    })
    .then(function (data) {
      if (data.quote.length > QUOTE_MAX_LENGTH) {
        if (attemptsLeft > 0) {
          fetchQuote(attemptsLeft - 1);
        } else {
          const randomIndex = Math.floor(
            Math.random() * FALLBACK_QUOTES.length
          );
          currentQuote = FALLBACK_QUOTES[randomIndex];
          showWidgetQuote(currentQuote);
        }
        return;
      }
      const quote = { text: data.quote, author: data.author };
      currentQuote = quote;
      showWidgetQuote(quote);
    })
    .catch(function () {
      const randomIndex = Math.floor(Math.random() * FALLBACK_QUOTES.length);
      currentQuote = FALLBACK_QUOTES[randomIndex];
      showWidgetQuote(currentQuote);
    });
}

function initQuotes() {
  showWidgetQuote(currentQuote);
  fetchQuote();
  setInterval(fetchQuote, 60000);
}

initQuotes();

updateBadges();