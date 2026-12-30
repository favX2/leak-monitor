// Лёгкие эффекты: параллакс карточек при движении мыши
document.addEventListener("mousemove", (e) => {
  const cards = document.querySelectorAll(".card");
  if (!cards.length) return;
  const x = (e.clientX / window.innerWidth - 0.5) * 8;
  const y = (e.clientY / window.innerHeight - 0.5) * 8;
  cards.forEach((c) => {
    c.style.setProperty("--tx", x.toFixed(2));
    c.style.setProperty("--ty", y.toFixed(2));
  });
});
// счётчик + статус-строка
(function () {
  const countEl = document.getElementById("radarCount");
  const statusEl = document.getElementById("radarStatus");
  if (!countEl) return;

  let n = 0;
  const target = 18;
  const tick = setInterval(() => {
    n += 1;
    countEl.textContent = n;
    if (n >= target) clearInterval(tick);
  }, 120);

  const statuses = [
    "сканирование домена college.ru…",
    "сверка с breach-базами…",
    "проверка stealer-логов…",
    "найдено 3 новых совпадения",
    "формирование рекомендаций…"
  ];
  let i = 0;
  setInterval(() => {
    if (!statusEl) return;
    statusEl.style.opacity = "0";
    setTimeout(() => {
      i = (i + 1) % statuses.length;
      statusEl.textContent = statuses[i];
      statusEl.style.opacity = "1";
    }, 300);
  }, 2600);
})();