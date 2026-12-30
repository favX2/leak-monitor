// ДЕМО: данные вымышлены, всё считается локально в браузере.
const DOMAINS = ["college.ru", "college.ru", "college.ru", "mail.college.ru", "student.college.ru"];
const EMAILS = [
  "ivanov@college.ru", "petrova@college.ru", "sidorov@college.ru",
  "kuznetsov@college.ru", "smirnova@college.ru", "popov@college.ru",
  "vasiliev@college.ru", "novikova@college.ru", "morozov@college.ru"
];
const TYPES = ["пароль", "куки", "токен", "карта"];
const SOURCES = ["breach-2024", "stealer-log", "combo-list", "forum-dump"];
const STATUSES = ["подтверждено", "подтверждено", "требует проверки"];
const ACTIONS = ["Сменить пароль", "Отозвать сессию", "Включить 2FA", "Уведомить сотрудника"];

const rand = (a) => a[Math.floor(Math.random() * a.length)];
const rnd = (n) => Math.floor(Math.random() * n);
const pad = (n) => String(n).padStart(2, "0");
const dateStr = (d) => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;

let leaks = [];

function makeLeak(i) {
  const type = rand(TYPES);
  const email = rand(EMAILS);
  const domain = email.split("@")[1];
  const daysAgo = rnd(90);
  const d = new Date(Date.now() - daysAgo * 86400000);
  return {
    id: "L-" + (1000 + i),
    date: dateStr(d),
    email, domain, type,
    source: rand(SOURCES),
    status: rand(STATUSES),
    action: type === "куки" ? "Отозвать сессию" : (type === "пароль" ? "Сменить пароль" : rand(ACTIONS))
  };
}

// 18 демо-утечек
leaks = Array.from({ length: 18 }, (_, i) => makeLeak(i));

const state = {
  checked: 42,
  domains: new Set(leaks.map(l => l.domain)),
  updated: new Date()
};

function badge(status) {
  if (status === "подтверждено") return `<span class="badge bad">подтверждено</span>`;
  return `<span class="badge warn">требует проверки</span>`;
}
let sortKey = null, sortDir = 1;

function updateSortArrows() {
  document.querySelectorAll("th[data-sort]").forEach(th => {
    const base = th.dataset.label || th.textContent.replace(/[↑↓]\s*$/, "").trim();
    th.dataset.label = base;
    th.textContent = base + (th.dataset.sort === sortKey ? (sortDir === 1 ? " ↑" : " ↓") : "");
  });
}

document.querySelectorAll("th[data-sort]").forEach(th => {
  th.style.cursor = "pointer";
  th.addEventListener("click", () => {
    const key = th.dataset.sort;
    if (sortKey === key) sortDir *= -1;
    else { sortKey = key; sortDir = 1; }
    updateSortArrows();
    render();
  });
});
function render() {
  const crit = leaks.filter(l => l.type === "пароль" || l.type === "куки").length;
  const sf = document.getElementById("statusFilter").value;
 countUp(document.getElementById("sChecked"), state.checked);
countUp(document.getElementById("sLeaks"), leaks.length);
countUp(document.getElementById("sCritical"), crit);
countUp(document.getElementById("sDomains"), state.domains.size);
  const q = document.getElementById("q").value.toLowerCase();
  const tf = document.getElementById("typeFilter").value;
  let rows = leaks.filter(l =>
  (!sf || l.status === sf) &&
  (!tf || l.type === tf) &&
  (!q || (l.email + l.domain + l.type + l.source).toLowerCase().includes(q))
);
if (sortKey) {
  rows.sort((a, b) => (a[sortKey] > b[sortKey] ? 1 : -1) * sortDir);
}
  document.getElementById("leakRows").innerHTML = rows.map(l => `
    
    <tr>
      <td>${l.date}</td>
      <td><span class="copy-email" data-email="${l.email}" style="cursor:pointer;border-bottom:1px dashed #CBD5E1">${l.email}</span></td>
      <td>${l.domain}</td>
      <td>${l.type}</td>
      <td>${l.source}</td>
      <td>${badge(l.status)}</td>
    </tr>
  `).join("");

  // рекомендации (уникальные действия)
  const recs = [...new Set(leaks.map(l => l.action))].slice(0, 6);
  document.getElementById("recommendations").innerHTML = recs.map(r =>
    `<li><span>${r}</span><span>→</span></li>`
  ).join("");

  drawChart();
}

function drawChart() {
  const c = document.getElementById("chart");
  const ctx = c.getContext("2d");
  const w = c.width, h = c.height;
  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = "rgba(18,51,34,.8)";
  for (let y = 20; y < h; y += 28) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  const pts = Array.from({ length: 24 }, (_, i) => 30 + Math.abs(Math.sin(i * 0.6)) * (h - 50));
  ctx.beginPath();
  pts.forEach((y, i) => { const x = (i / (pts.length - 1)) * w; i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); });
  ctx.strokeStyle = "#00ff9c"; ctx.lineWidth = 2; ctx.stroke();
  ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath();
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "rgba(0,255,156,.25)"); g.addColorStop(1, "rgba(0,255,156,0)");
  ctx.fillStyle = g; ctx.fill();
}

document.getElementById("loginForm").addEventListener("submit", (e) => {
  e.preventDefault();
  document.getElementById("login").classList.add("hidden");
  document.getElementById("app").classList.remove("hidden");
  render();
});

document.getElementById("btnLogout").addEventListener("click", () => location.reload());
document.getElementById("q").addEventListener("input", render);
document.getElementById("typeFilter").addEventListener("change", render);
setInterval(() => {
  leaks.unshift(makeLeak(leaks.length + 100));
  if (leaks.length > 60) leaks.pop();
  state.updated = new Date();
  render();
}, 6000);
// --- автообновление ---
let timer = null;
let paused = false;

function startAuto() {
  if (timer) return;
  timer = setInterval(() => {
    leaks.unshift(makeLeak(leaks.length + 100));
    if (leaks.length > 60) leaks.pop();
    state.updated = new Date();
    render();
  }, 6000);
}

function stopAuto() {
  if (timer) { clearInterval(timer); timer = null; }
}

// кнопка паузы/старта
const btnPause = document.getElementById("btnPause");
const livePill = document.getElementById("livePill");
if (btnPause) {
  btnPause.addEventListener("click", () => {
    paused = !paused;
    if (paused) {
      stopAuto();
      btnPause.textContent = "Старт";
      livePill.textContent = "● ПАУЗА";
      livePill.style.color = "#ffc857";
      livePill.style.borderColor = "rgba(255,200,87,.35)";
    } else {
      startAuto();
      btnPause.textContent = "Пауза";
      livePill.textContent = "● LIVE";
      livePill.style.color = "";
      livePill.style.borderColor = "";
    }
  });
}

// запуск после входа
document.getElementById("loginForm").addEventListener("submit", () => {
  setTimeout(startAuto, 500);
});
function exportCSV() {
  const head = ["Дата", "Email", "Домен", "Тип данных", "Источник", "Статус", "Рекомендация"];
  const rows = leaks.map(l => [l.date, l.email, l.domain, l.type, l.source, l.status, l.action]);
  const csv = [head, ...rows]
    .map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(","))
    .join("\r\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `leaks_${new Date().toISOString().slice(0,10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

const btnExport = document.getElementById("btnExport");
if (btnExport) btnExport.addEventListener("click", exportCSV);
// --- toast ---
function toast(msg) {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2200);
}

// --- проверить домен ---
const btnDomain = document.getElementById("btnDomain");
if (btnDomain) {
  btnDomain.addEventListener("click", () => {
    const d = prompt("Введите домен для проверки (например, college.ru):");
    if (!d) return;
    document.getElementById("q").value = d.trim().toLowerCase();
    render();
    toast("Фильтр по домену: " + d);
  });
}

// --- count-up для карточек ---
function countUp(el, to) {
  if (!el) return;
  const from = 0;
  const dur = 500;
  const start = performance.now();
  function step(now) {
    const p = Math.min(1, (now - start) / dur);
    el.textContent = Math.round(from + (to - from) * p);
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
document.addEventListener("click", (e) => {
  const el = e.target.closest(".copy-email");
  if (!el) return;
  navigator.clipboard.writeText(el.dataset.email)
    .then(() => toast("Скопировано: " + el.dataset.email))
    .catch(() => toast("Не удалось скопировать"));
});
const statusFilter = document.getElementById("statusFilter");
if (statusFilter) statusFilter.addEventListener("change", render);