const mainEl = document.querySelector("#main");
const hh = document.querySelector("#hh");
const mm = document.querySelector("#mm");
const ss = document.querySelector("#ss");
const meridiem = document.querySelector("#meridiem");
const format24 = document.querySelector("#format24");
const dateLine = document.querySelector("#dateLine");
const weatherLine = document.querySelector("#weatherLine");
const clockWidget = document.querySelector("#clockWidget");
const expandedOv = document.querySelector("#expandedOverlay");
const closeExp = document.querySelector("#closeExpanded");
const bigTime = document.querySelector("#bigTime");
const bigDate = document.querySelector("#bigDate");
const weatherTemp = document.querySelector("#weatherTemp");
const weatherDesc = document.querySelector("#weatherDesc");
const weatherLoc = document.querySelector("#weatherLocation");
const themeToggle = document.querySelector("#themeToggle");

if (localStorage.getItem("cc_24h") === "1") format24.checked = true;

const pad = (n) => n.toString().padStart(2, "0");

const updateClock = () => {
  const now = new Date();
  const use24 = format24.checked;
  let h = now.getHours();
  const m = now.getMinutes();
  const s = now.getSeconds();
  const period = h >= 12 ? "PM" : "AM";

  if (!use24) h = h % 12 || 12;

  hh.textContent = pad(h);
  mm.textContent = pad(m);
  ss.textContent = pad(s);
  meridiem.textContent = period;

  const dateStr = now.toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const timeStr = now.toLocaleTimeString(undefined, { hour12: !use24 });

  dateLine.textContent = dateStr;
  bigDate.textContent = dateStr;
  bigTime.textContent = timeStr;
};

updateClock();
setInterval(updateClock, 1000);

format24.addEventListener("change", () => {
  localStorage.setItem("cc_24h", format24.checked ? "1" : "0");
  updateClock();
});

clockWidget.addEventListener("click", (e) => {
  if (e.target.closest(".toggle-24")) return;
  expandedOv.classList.add("is-open");
});

closeExp.addEventListener("click", (e) => {
  e.stopPropagation();
  expandedOv.classList.remove("is-open");
});

expandedOv.addEventListener("click", (e) => {
  if (e.target === expandedOv) expandedOv.classList.remove("is-open");
});

const FALLBACK = { lat: 22.57, lon: 88.36, name: "Kolkata" };

const WCODES = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Foggy",
  48: "Foggy",
  51: "Light drizzle",
  53: "Drizzle",
  55: "Heavy drizzle",
  61: "Light rain",
  63: "Rain",
  65: "Heavy rain",
  71: "Light snow",
  73: "Snow",
  75: "Heavy snow",
  80: "Rain showers",
  81: "Rain showers",
  82: "Heavy showers",
  95: "Thunderstorm",
  96: "Thunderstorm",
  99: "Thunderstorm",
};

const loadWeather = (lat, lon, place) => {
  fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`,
  )
    .then((r) => {
      if (!r.ok) throw 0;
      return r.json();
    })
    .then((data) => {
      const temp = Math.round(data.current_weather.temperature);
      const desc = WCODES[data.current_weather.weathercode] || "Unknown";
      weatherLine.textContent = `${temp}°C · ${desc}`;
      weatherTemp.textContent = `${temp}°C`;
      weatherDesc.textContent = desc;
      weatherLoc.textContent = place || "";
    })
    .catch(() => {
      weatherLine.textContent = "Weather unavailable";
      weatherTemp.textContent = "--°";
      weatherDesc.textContent = "";
      weatherLoc.textContent = "";
    });
};

const initWeather = () => {
  if (!navigator.geolocation) {
    loadWeather(FALLBACK.lat, FALLBACK.lon, FALLBACK.name);
    return;
  }
  navigator.geolocation.getCurrentPosition(
    ({ coords: { latitude: lat, longitude: lon } }) => {
      fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`,
      )
        .then((r) => r.json())
        .then((d) =>
          loadWeather(lat, lon, d.city || d.locality || FALLBACK.name),
        )
        .catch(() => loadWeather(lat, lon, FALLBACK.name));
    },
    () => loadWeather(FALLBACK.lat, FALLBACK.lon, FALLBACK.name),
  );
};

initWeather();

const applyTheme = (theme) => {
  document.documentElement.classList.toggle("light-theme", theme === "light");
  localStorage.setItem("theme", theme);
  themeToggle.textContent = (theme === "light" ? "☀" : "☾") + " Theme";
};

applyTheme(localStorage.getItem("theme") || "dark");

themeToggle.addEventListener("click", () => {
  const isLight = document.documentElement.classList.contains("light-theme");
  applyTheme(isLight ? "dark" : "light");
});

const updateBg = () => {
  const h = new Date().getHours();
  let file = "night.avif";
  if (h >= 5 && h < 8) file = "dawn.avif";
  else if (h >= 8 && h < 12) file = "morning.avif";
  else if (h >= 12 && h < 15) file = "noon.avif";
    else if (h >= 15 && h < 17) file = "afternoon.avif";
  else if (h >= 17 && h < 20) file = "evening.avif";
  if (mainEl) mainEl.style.backgroundImage = `url(backgrounds/${file})`;
};

updateBg();
setInterval(updateBg, 60_000);

setTimeout(() => {
  const loader = document.querySelector("#loader");
  if (loader) loader.style.display = "none";
}, 3700);

const getGreetParts = (hour) => {
  if (hour >= 5 && hour < 12)
    return ["Good Morning", "A fresh start. Make it count."];
  if (hour >= 12 && hour < 17)
    return ["Good Afternoon", "Keep the momentum going."];
  if (hour >= 17 && hour < 21)
    return ["Good Evening", "Wind down with intention."];
  return ["Good Night", "Rest well. Tomorrow is yours."];
};

const setGreeting = (name) => {
  const [greet, sub] = getGreetParts(new Date().getHours());
  const greetLine = document.querySelector("#greeting-line");
  const greetSub = document.querySelector("#greeting-sub");
  if (greetLine) greetLine.textContent = `${greet}, ${name}`;
  if (greetSub) greetSub.textContent = sub;
};

const showNameModal = () => {
  const modal = document.querySelector("#name-modal");
  const input = document.querySelector("#nameInput");
  if (!modal) return;
  modal.classList.add("visible");
  setTimeout(() => input?.focus(), 400);
};

const hideNameModal = () => {
  const modal = document.querySelector("#name-modal");
  if (!modal) return;
  modal.style.opacity = "0";
  setTimeout(() => {
    modal.style.display = "none";
  }, 400);
};

const submitName = () => {
  const input = document.querySelector("#nameInput");
  const name = input?.value.trim();
  if (!name) {
    input?.focus();
    return;
  }
  localStorage.setItem("cc_user_name", name);
  setGreeting(name);
  hideNameModal();
};

const savedName = localStorage.getItem("cc_user_name");
if (savedName) {
  setGreeting(savedName);
} else {
  setTimeout(showNameModal, 3500);
}

document.querySelector("#nameSubmit")?.addEventListener("click", submitName);

document.querySelector("#nameInput")?.addEventListener("keydown", (e) => {
  if (e.key === "Enter") submitName();
});

document.querySelector("#renameBtn")?.addEventListener("click", () => {
  const modal = document.querySelector("#name-modal");
  const input = document.querySelector("#nameInput");
  if (!modal) return;
  if (input) input.value = localStorage.getItem("cc_user_name") || "";
  modal.style.display = "";
  modal.style.opacity = "";
  modal.classList.add("visible");
  setTimeout(() => input?.focus(), 400);
});