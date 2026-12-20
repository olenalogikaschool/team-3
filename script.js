(() => {
      const STORAGE_KEY = "schooltime_custom_bells";
      const cells = document.querySelectorAll("#custom-bells-table .editable-bell");
      const resetBtn = document.getElementById("reset-custom-bells");

      const loadBells = () => {
        try {
          const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
          cells.forEach((cell) => {
            const lesson = cell.dataset.lesson;
            if (saved[lesson]) {
              cell.textContent = saved[lesson];
            }
          });
        } catch {}
      };

      const saveBells = () => {
        const data = {};
        cells.forEach((cell) => {
          const lesson = cell.dataset.lesson;
          const val = cell.textContent.trim();
          if (val) data[lesson] = val;
        });
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch {}
      };

      cells.forEach((cell) => {
        cell.addEventListener("input", saveBells);
        cell.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            cell.blur();
          }
        });
      });

      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          cells.forEach((cell) => {
            cell.textContent = "";
          });
          try {
            localStorage.removeItem(STORAGE_KEY);
          } catch {}
        });
      }

      loadBells();
    })();

const KEYS = {
  lessons: "schooltime_lessons",
  grid: "schooltime_schedule_grid",
  teachers: "schooltime_teachers",
  notes: "schooltime_notes",
  books: "schooltime_books",
  settings: "schooltime_settings",
};
const DEFAULTS = { bgMain: "#DBC097", bgSurface: "#F7EFDA", accent: "#3498db", fontScale: 1, compact: false };

const readList = (k) => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch { return []; } };
const writeList = (k, d) => localStorage.setItem(k, JSON.stringify(d));
const esc = (s) => { const d = document.createElement("div"); d.textContent = s ?? ""; return d.innerHTML; };

const hex = (v, fb) => {
  const m = (v || "").trim().match(/^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/);
  if (!m) return fb;
  const h = m[1].length === 3 ? m[1].split("").map((c) => c + c).join("") : m[1];
  return `#${h.toLowerCase()}`;
};
const rgb = (h) => { const c = hex(h, "#000000").slice(1); return [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16)); };
const mix = (a, b, w) => "#" + rgb(a).map((v, i) => Math.max(0, Math.min(255, Math.round(v + (rgb(b)[i] - v) * w))).toString(16).padStart(2, "0")).join("");
const isDark = (h) => { const [r, g, b] = rgb(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255 < 0.45; };

function readSettings() {
  try {
    const s = JSON.parse(localStorage.getItem(KEYS.settings)) || {};
    return {
      bgMain: hex(s.bgMain, DEFAULTS.bgMain),
      bgSurface: hex(s.bgSurface, DEFAULTS.bgSurface),
      accent: hex(s.accent, DEFAULTS.accent),
      fontScale: [0.95, 1, 1.12].includes(+s.fontScale) ? +s.fontScale : 1,
      compact: Boolean(s.compact),
    };
  } catch { return { ...DEFAULTS }; }
}

function applySettings(s) {
  const r = document.documentElement.style, dark = isDark(s.bgSurface);
  const mixSurf = (w) => mix(s.bgSurface, dark ? "#ffffff" : "#000000", w);
  r.setProperty("--bg-main", s.bgMain);
  r.setProperty("--bg-surface", s.bgSurface);
  r.setProperty("--bg-card-inner", dark ? mix(s.bgSurface, "#ffffff", 0.11) : mix(s.bgSurface, "#ffffff", 0.72));
  r.setProperty("--bg-table-head", mixSurf(dark ? 0.18 : 0.11));
  r.setProperty("--border-soft", mixSurf(dark ? 0.24 : 0.18));
  r.setProperty("--border-input", mixSurf(dark ? 0.3 : 0.25));
  r.setProperty("--text-main", dark ? "#f3efe6" : "#221c14");
  r.setProperty("--text-muted", dark ? "#cfc6b6" : "#4a3d2e");
  r.setProperty("--accent", s.accent);
  r.setProperty("--accent-hover", mix(s.accent, "#000000", 0.18));
  r.setProperty("--accent-active", mix(s.accent, "#000000", 0.34));
  r.setProperty("--font-scale", String(s.fontScale));
  r.setProperty("--card-pad", s.compact ? "14px" : "20px");
}

let st = readSettings();
applySettings(st);

(() => {
  const fab = Object.assign(document.createElement("button"), {
    type: "button", className: "wklad secondary settings-fab", id: "settings-toggle-btn", textContent: "Налаштування",
  });
  const backdrop = Object.assign(document.createElement("div"), { className: "settings-backdrop", id: "settings-backdrop" });
  const panel = document.createElement("div");
  panel.className = "settings-modal";
  panel.id = "settings-panel";
  panel.innerHTML = `
    <div class="teacher-top" style="margin-bottom:8px;"><h2 style="margin:0;font-size:19px;">Налаштування</h2><button type="button" class="del-btn" id="settings-close-btn">x</button></div>
    <div class="settings-section-title">Теми</div>
    <div class="settings-btn-group">
      <button type="button" class="wklad" data-preset="beige">Бежева</button>
      <button type="button" class="wklad" data-preset="dark">Темна</button>
      <button type="button" class="wklad" data-preset="mint">М'ятна</button>
    </div>
    <div class="settings-section-title">Свої кольори</div>
    ${[["bgMain", "Фон"], ["bgSurface", "Картки"], ["accent", "Кнопки"]].map(([k, lbl]) => `
      <div class="settings-row"><label for="opt-${k}-picker">${lbl}</label><div class="settings-color-inputs">
        <input type="color" id="opt-${k}-picker" value="${esc(st[k])}"><input type="text" id="opt-${k}-text" value="${esc(st[k])}" maxlength="7">
      </div></div>`).join("")}
    <div class="settings-section-title">Текст і вигляд</div>
    <div class="settings-row"><label>Розмір тексту</label><div class="settings-btn-group">
      <button type="button" class="wklad" data-scale="0.95">Малий</button><button type="button" class="wklad" data-scale="1">Звичайний</button><button type="button" class="wklad" data-scale="1.12">Великий</button>
    </div></div>
    <div class="settings-row"><label>Щільність карток</label><div class="settings-btn-group">
      <button type="button" class="wklad" data-compact="0">Звичайна</button>
      <button type="button" class="wklad" data-compact="1">Компактна</button>
    </div></div>
    <div class="settings-section-title">Дані та резервна копія</div>
    <div class="settings-btn-group">
      <button type="button" class="wklad" id="settings-export-btn">Експорт JSON</button>
      <button type="button" class="wklad" id="settings-import-btn">Імпорт JSON</button>
      <button type="button" class="del-btn" id="settings-clear-data" style="padding:6px 10px;">Очистити все</button>
    </div>
    <input type="file" id="settings-import-file" accept=".json,application/json" style="display:none;">
    <div class="settings-status" id="settings-status"></div>`;
  backdrop.appendChild(panel);
  document.body.append(fab, backdrop);

  const $ = (s) => panel.querySelector(s), statusEl = $("#settings-status"), importFile = $("#settings-import-file");
  const setStatus = (m) => { statusEl.textContent = m; clearTimeout(setStatus._t); setStatus._t = setTimeout(() => (statusEl.textContent = ""), 3000); };

  const syncButtons = () => {
    panel.querySelectorAll("[data-scale]").forEach((b) => b.classList.toggle("active", +b.dataset.scale === st.fontScale));
    panel.querySelectorAll("[data-compact]").forEach((b) => b.classList.toggle("active", (b.dataset.compact === "1") === st.compact));
  };

  const save = () => {
    for (const k of ["bgMain", "bgSurface", "accent"]) { $(`#opt-${k}-picker`).value = st[k]; $(`#opt-${k}-text`).value = st[k]; }
    syncButtons();
    applySettings(st);
    localStorage.setItem(KEYS.settings, JSON.stringify(st));
  };
  syncButtons();

  for (const k of ["bgMain", "bgSurface", "accent"]) {
    const p = $(`#opt-${k}-picker`), t = $(`#opt-${k}-text`);
    p.addEventListener("input", () => { st[k] = hex(p.value, st[k]); t.value = st[k]; applySettings(st); localStorage.setItem(KEYS.settings, JSON.stringify(st)); });
    t.addEventListener("change", () => { st[k] = hex(t.value, st[k]); save(); });
  }

  const presets = {
    dark: { bgMain: "#181b20", bgSurface: "#252a34", accent: "#4ea8de" },
    mint: { bgMain: "#b7dfd0", bgSurface: "#eefaf4", accent: "#2a9d8f" },
    beige: { bgMain: DEFAULTS.bgMain, bgSurface: DEFAULTS.bgSurface, accent: DEFAULTS.accent },
  };
  panel.querySelectorAll("[data-preset]").forEach((b) => b.addEventListener("click", () => { st = { ...st, ...presets[b.dataset.preset] }; save(); setStatus("Тему застосовано"); }));
  panel.querySelectorAll("[data-scale]").forEach((b) => b.addEventListener("click", () => { st.fontScale = +b.dataset.scale; save(); setStatus("Розмір тексту оновлено"); }));
  panel.querySelectorAll("[data-compact]").forEach((b) => b.addEventListener("click", () => { st.compact = b.dataset.compact === "1"; save(); setStatus("Щільність карток оновлено"); }));

  $("#settings-export-btn").addEventListener("click", () => {
    let scheduleGrid = {};
    try { scheduleGrid = JSON.parse(localStorage.getItem(KEYS.grid)) || {}; } catch {}
    const blob = new Blob([JSON.stringify({ lessons: readList(KEYS.lessons), scheduleGrid, teachers: readList(KEYS.teachers), notes: readList(KEYS.notes), books: readList(KEYS.books), settings: st }, null, 2)], { type: "application/json" });
    const u = URL.createObjectURL(blob);
    Object.assign(document.createElement("a"), { href: u, download: "schooltime-backup.json" }).click();
    URL.revokeObjectURL(u);
    setStatus("Резервну копію збережено");
  });

  $("#settings-import-btn").addEventListener("click", () => importFile.click());
  importFile.addEventListener("change", async () => {
    const f = importFile.files?.[0];
    if (!f) return;
    try {
      const d = JSON.parse(await f.text());
      if (Array.isArray(d.lessons)) writeList(KEYS.lessons, d.lessons);
      if (d.scheduleGrid && typeof d.scheduleGrid === "object") localStorage.setItem(KEYS.grid, JSON.stringify(d.scheduleGrid));
      if (Array.isArray(d.teachers)) writeList(KEYS.teachers, d.teachers);
      if (Array.isArray(d.notes)) writeList(KEYS.notes, d.notes);
      if (Array.isArray(d.books)) writeList(KEYS.books, d.books);
      if (d.settings && typeof d.settings === "object") localStorage.setItem(KEYS.settings, JSON.stringify(d.settings));
      setStatus("Дані імпортовано, оновлюю...");
      setTimeout(() => location.reload(), 500);
    } catch { setStatus("Помилка файлу JSON"); } finally { importFile.value = ""; }
  });

  $("#settings-clear-data").addEventListener("click", () => {
    if (!confirm("Очистити взагалі все (розклад, уроки, вчителів, нотатки, книжки та тему)?")) return;
    Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
    location.reload();
  });

  const closeModal = () => backdrop.classList.remove("open");
  fab.addEventListener("click", () => backdrop.classList.add("open"));
  $("#settings-close-btn").addEventListener("click", closeModal);
  backdrop.addEventListener("click", (e) => e.target === backdrop && closeModal());
  document.addEventListener("keydown", (e) => e.key === "Escape" && backdrop.classList.contains("open") && closeModal());
})();

const cur = decodeURIComponent(location.pathname.split("/").pop() || "index.html").normalize("NFC").toLowerCase();
document.querySelectorAll(".nav-links a").forEach((a) => decodeURIComponent(a.getAttribute("href") || "").normalize("NFC").toLowerCase() === cur && a.classList.add("active"));

// Розклад уроків (від 1 до 10 для кожного дня)
const lessonForm = document.getElementById("lesson-form");
const days = ["Понеділок", "Вівторок", "Середа", "Четвер", "П'ятниця", "Субота"];

if (lessonForm) {
  let lessons = readList(KEYS.lessons);

  function drawLessons() {
    days.forEach(day => {
      const tbody = document.getElementById(`lessons-body-${day}`);
      if (!tbody) return;

      const dayLessons = lessons.filter(item => item.day === day);

      let html = "";
      for (let i = 1; i <= 10; i++) {
        const lesson = dayLessons.find(item => Number(item.lessonNumber) === i);

        if (lesson) {
          html += `
            <tr>
              <td>${i}</td>
              <td><strong>${esc(lesson.subject)}</strong>${lesson.room ? ` (${esc(lesson.room)})` : ""}</td>
              <td><button type="button" class="del-btn" data-id="${lesson.id}">✕</button></td>
            </tr>
          `;
        } else {
          html += `
            <tr>
              <td>${i}</td>
              <td style="color: #bbb;">—</td>
              <td></td>
            </tr>
          `;
        }
      }
      tbody.innerHTML = html;
    });
  }

  lessonForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(lessonForm);
    const day = data.get("day").trim();
    const lessonNumber = Number(data.get("lessonNumber"));

    lessons = lessons.filter(item => !(item.day === day && Number(item.lessonNumber) === lessonNumber));

    lessons.push({
      id: Date.now(),
      day: day,
      lessonNumber: lessonNumber,
      subject: data.get("subject").trim(),
      room: data.get("room").trim(),
    });

    writeList(KEYS.lessons, lessons);
    drawLessons();
    lessonForm.reset();
  });

  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".del-btn");
    if (!btn) return;
    lessons = lessons.filter((item) => item.id !== Number(btn.dataset.id));
    writeList(KEYS.lessons, lessons);
    drawLessons();
  });

  drawLessons();
}

function bindCrud({ formId, listId, storageKey, emptyHtml, rowHtml, buildItem }) {
  const form = document.getElementById(formId), list = document.getElementById(listId);
  if (!form || !list) return;
  let items = readList(storageKey);
  const draw = () => { list.innerHTML = items.length ? items.map(rowHtml).join("") : emptyHtml; };
  form.addEventListener("submit", (e) => { e.preventDefault(); const item = buildItem(new FormData(form)); if (!item) return; items.push(item); writeList(storageKey, items); draw(); form.reset(); });
  list.addEventListener("click", (e) => { const b = e.target.closest(".del-btn"); if (!b) return; items = items.filter((x) => x.id !== +b.dataset.id); writeList(storageKey, items); draw(); });
  draw();
}

bindCrud({
  formId: "teacher-form", listId: "teachers-body", storageKey: KEYS.teachers,
  emptyHtml: '<tr><td colspan="4">Поки немає доданих вчителів.</td></tr>',
  buildItem: (d) => ({ id: Date.now(), subject: d.get("subject").trim(), surname: d.get("surname").trim(), name: d.get("name").trim(), room: d.get("room").trim() }),
  rowHtml: (t) => `<tr><td>${esc(t.subject)}${t.room ? ` <small>(${esc(t.room)})</small>` : ""}</td><td>${esc(t.surname)}</td><td>${esc(t.name)}</td><td><button type="button" class="del-btn" data-id="${t.id}">x</button></td></tr>`,
});
bindCrud({
  formId: "note-form", listId: "notes-list", storageKey: KEYS.notes,
  emptyHtml: '<div class="teacher-card"><p>Поки немає нотаток.</p></div>',
  buildItem: (d) => { const text = d.get("text").trim(); return text ? { id: Date.now(), text } : null; },
  rowHtml: (n) => `<div class="teacher-card"><div class="teacher-top"><p>${esc(n.text)}</p><button type="button" class="del-btn" data-id="${n.id}">x</button></div></div>`,
});

const homeNotes = document.getElementById("home-notes");
if (homeNotes) { const notes = readList(KEYS.notes); if (notes.length) homeNotes.innerHTML = notes.map((n) => `<p>• ${esc(n.text)}</p>`).join(""); }

const localPdfUrls = new Map();
const bookForm = document.getElementById("book-form"), booksList = document.getElementById("books-list");
const pdfBox = document.getElementById("pdf-viewer-box"), pdfTitle = document.getElementById("pdf-viewer-title");
const pdfFrame = document.getElementById("pdf-frame"), closePdf = document.getElementById("close-pdf-btn"), fsPdf = document.getElementById("fullscreen-pdf-btn");

const safeUrl = (u) => {
  const t = (u || "").trim();
  if (!t) return "";
  if (localPdfUrls.has(t)) return localPdfUrls.get(t);
  try { const p = new URL(t, location.href); return ["http:", "https:", "file:"].includes(p.protocol) ? p.href : ""; } catch { return ""; }
};
const isPdf = (u, blob) => blob || /\.pdf($|[?#])/i.test((u || "").trim());

if (fsPdf && pdfBox) {
  fsPdf.addEventListener("click", async () => { try { document.fullscreenElement === pdfBox ? await document.exitFullscreen() : await pdfBox.requestFullscreen?.(); } catch {} });
  document.addEventListener("fullscreenchange", () => (fsPdf.textContent = document.fullscreenElement === pdfBox ? "Згорнути" : "На весь екран"));
}
if (closePdf && pdfBox && pdfFrame) {
  closePdf.addEventListener("click", async () => { if (document.fullscreenElement === pdfBox) try { await document.exitFullscreen?.(); } catch {} pdfFrame.src = ""; pdfBox.style.display = "none"; });
}

if (bookForm && booksList) {
  let books = readList(KEYS.books);
  const drawBooks = () => {
    if (!books.length) return void (booksList.innerHTML = '<div class="teacher-card"><p>Поки немає доданих книжок.</p></div>');
    booksList.innerHTML = books.map((b) => {
      const hasF = Boolean(b.fileKey && localPdfUrls.has(b.fileKey));
      const src = (hasF ? localPdfUrls.get(b.fileKey) : "") || safeUrl(b.link);
      const ext = safeUrl(b.link);
      const btns = src || ext
        ? `<div class="book-btns">${isPdf(src, hasF) ? `<button type="button" class="wklad read-pdf-btn" data-src="${esc(src)}" data-title="${esc(b.title)}">Читати тут</button>` : ""}${ext ? `<a class="wklad" href="${esc(ext)}" target="_blank" rel="noopener noreferrer">Відкрити</a>` : ""}</div>`
        : "<span>Посилання або файл не вказано</span>";
      return `<div class="teacher-card"><div class="teacher-top"><h3>${esc(b.title)}</h3><button type="button" class="del-btn" data-id="${b.id}">x</button></div>${b.subject ? `<p>${esc(b.subject)}</p>` : ""}${b.fileName ? `<p><small>Файл: ${esc(b.fileName)}</small></p>` : ""}${btns}</div>`;
    }).join("");
  };

  bookForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const d = new FormData(bookForm), file = document.getElementById("book-pdf")?.files?.[0];
    const fileKey = file ? `local_${Date.now()}_${file.name}` : "";
    if (file) localPdfUrls.set(fileKey, URL.createObjectURL(file));
    books.push({ id: Date.now(), title: (d.get("title") || "").toString().trim(), subject: (d.get("subject") || "").toString().trim(), link: (d.get("link") || "").toString().trim(), fileKey, fileName: file ? file.name : "" });
    writeList(KEYS.books, books); drawBooks(); bookForm.reset();
  });

  booksList.addEventListener("click", (e) => {
    const r = e.target.closest(".read-pdf-btn");
    if (r && pdfBox && pdfFrame) {
      if (pdfTitle) pdfTitle.textContent = r.dataset.title || "Перегляд PDF";
      pdfFrame.src = r.dataset.src; pdfBox.style.display = "block"; pdfBox.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const del = e.target.closest(".del-btn");
    if (!del) return;
    const target = books.find((b) => b.id === +del.dataset.id);
    if (target?.fileKey && localPdfUrls.has(target.fileKey)) { URL.revokeObjectURL(localPdfUrls.get(target.fileKey)); localPdfUrls.delete(target.fileKey); }
    books = books.filter((b) => b.id !== +del.dataset.id);
    writeList(KEYS.books, books); drawBooks();
  });
  drawBooks();
}