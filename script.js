const KEY_LESSONS = "schooltime_lessons";
const KEY_TEACHERS = "schooltime_teachers";
const KEY_NOTE = "schooltime_note";

function readList(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
}

function writeList(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function esc(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// Підсвічування активної вкладки в навігації
const currentPage = decodeURIComponent(window.location.pathname.split("/").pop() || "index.html");
document.querySelectorAll(".nav-links a").forEach((link) => {
  const target = decodeURIComponent(link.getAttribute("href") || "");
  if (target === currentPage) {
    link.classList.add("active");
  }
});

// Розклад
const lessonForm = document.getElementById("lesson-form");
const lessonsBody = document.getElementById("lessons-body");

if (lessonForm && lessonsBody) {
  let lessons = readList(KEY_LESSONS);

  function drawLessons() {
    if (!lessons.length) {
      lessonsBody.innerHTML = '<tr><td colspan="4">Поки немає доданих уроків.</td></tr>';
      return;
    }

    lessonsBody.innerHTML = lessons.map((item, i) => `
      <tr>
        <td>${i + 1}</td>
        <td>${esc(item.time)}</td>
        <td>${esc(item.day)} — <strong>${esc(item.subject)}</strong>${item.room ? ` (${esc(item.room)})` : ""}</td>
        <td><button type="button" class="del-btn" data-id="${item.id}">✕</button></td>
      </tr>
    `).join("");
  }

  lessonForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(lessonForm);
    lessons.push({
      id: Date.now(),
      day: data.get("day").trim(),
      time: data.get("time").trim(),
      subject: data.get("subject").trim(),
      room: data.get("room").trim(),
    });
    writeList(KEY_LESSONS, lessons);
    drawLessons();
    lessonForm.reset();
  });

  lessonsBody.addEventListener("click", (e) => {
    const btn = e.target.closest(".del-btn");
    if (!btn) return;
    lessons = lessons.filter((item) => item.id !== Number(btn.dataset.id));
    writeList(KEY_LESSONS, lessons);
    drawLessons();
  });

  drawLessons();
}

// Вчителі
const teacherForm = document.getElementById("teacher-form");
const teachersList = document.getElementById("teachers-list");

if (teacherForm && teachersList) {
  let teachers = readList(KEY_TEACHERS);

  function drawTeachers() {
    if (!teachers.length) {
      teachersList.innerHTML = '<div class="teacher-card"><p>Поки немає доданих вчителів.</p></div>';
      return;
    }

    teachersList.innerHTML = teachers.map((t) => `
      <div class="teacher-card">
        <div class="teacher-top">
          <h3>${esc(t.name)}</h3>
          <button type="button" class="del-btn" data-id="${t.id}">✕</button>
        </div>
        <p>Предмет: ${esc(t.subject)}</p>
        <span>${esc(t.room || "Кабінет не вказано")}</span>
      </div>
    `).join("");
  }

  teacherForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(teacherForm);
    teachers.push({
      id: Date.now(),
      name: data.get("name").trim(),
      subject: data.get("subject").trim(),
      room: data.get("room").trim(),
    });
    writeList(KEY_TEACHERS, teachers);
    drawTeachers();
    teacherForm.reset();
  });

  teachersList.addEventListener("click", (e) => {
    const btn = e.target.closest(".del-btn");
    if (!btn) return;
    teachers = teachers.filter((t) => t.id !== Number(btn.dataset.id));
    writeList(KEY_TEACHERS, teachers);
    drawTeachers();
  });

  drawTeachers();
}

// Нотатка на головній
const noteText = document.getElementById("note-text");

if (noteText) {
  const savedNote = localStorage.getItem(KEY_NOTE);
  if (savedNote) {
    noteText.textContent = savedNote;
  }

  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className = "wklad";
  editBtn.style.marginTop = "10px";
  editBtn.textContent = "Змінити нотатку";
  editBtn.addEventListener("click", () => {
    const next = prompt("Нотатка:", noteText.textContent);
    if (next !== null) {
      noteText.textContent = next.trim() || "Порожньо.";
      localStorage.setItem(KEY_NOTE, noteText.textContent);
    }
  });

  noteText.insertAdjacentElement("afterend", editBtn);
}