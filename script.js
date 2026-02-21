const noteForm = document.getElementById("noteForm");
const noteInput = document.getElementById("noteInput");
const noteList = document.getElementById("noteList");
const emptyState = document.getElementById("emptyState");

const searchInput = document.getElementById("searchInput");
const filterCategory = document.getElementById("filterCategory");
const categorySelect = document.getElementById("categorySelect");

const noteCount = document.getElementById("noteCount");
const clearAllBtn = document.getElementById("clearAllBtn");
const demoBtn = document.getElementById("demoBtn");

const themeBtn = document.getElementById("themeBtn");
const downloadBtn = document.getElementById("downloadBtn");

const formTitle = document.getElementById("formTitle");
const saveBtn = document.getElementById("saveBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");

function nowLabel() {
  return new Date().toLocaleString();
}

// THEME
const savedTheme = localStorage.getItem("cloud_theme") || "dark";
if (savedTheme === "light") document.body.classList.add("light");
themeBtn.textContent = document.body.classList.contains("light") ? "☀️" : "🌙";

themeBtn.addEventListener("click", () => {
  document.body.classList.toggle("light");
  const isLight = document.body.classList.contains("light");
  localStorage.setItem("cloud_theme", isLight ? "light" : "dark");
  themeBtn.textContent = isLight ? "☀️" : "🌙";
});

// NOTES
let notes = JSON.parse(localStorage.getItem("cloud_notes") || "[]");
let editId = null;

function saveNotes() {
  localStorage.setItem("cloud_notes", JSON.stringify(notes));
}

function updateCount() {
  noteCount.textContent = notes.length;
}

function resetForm() {
  editId = null;
  formTitle.textContent = "New note";
  saveBtn.textContent = "Add Note";
  cancelEditBtn.style.display = "none";
  noteInput.value = "";
  categorySelect.value = "School";
  noteInput.focus();
}

function getFilteredNotes() {
  const q = searchInput.value.trim().toLowerCase();
  const cat = filterCategory.value;

  return notes.filter(n => {
    const matchText = n.text.toLowerCase().includes(q);
    const matchCat = (cat === "All") ? true : n.category === cat;
    return matchText && matchCat;
  });
}

function renderNotes() {
  noteList.innerHTML = "";
  const filtered = getFilteredNotes();

  emptyState.style.display = filtered.length === 0 ? "block" : "none";

  filtered.forEach((note) => {
    const item = document.createElement("div");
    item.className = "note-item";

    const top = document.createElement("div");
    top.className = "note-top";

    const left = document.createElement("div");
    left.style.flex = "1";

    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = note.category;

    const text = document.createElement("p");
    text.className = "note-text";
    text.textContent = note.text;

    left.appendChild(badge);
    left.appendChild(document.createElement("div")).style.height = "6px";
    left.appendChild(text);

    const actions = document.createElement("div");
    actions.className = "small-actions";

    const editBtn = document.createElement("button");
    editBtn.className = "icon-btn";
    editBtn.type = "button";
    editBtn.textContent = "✏️";
    editBtn.title = "Edit note";
    editBtn.addEventListener("click", () => {
      editId = note.id;
      formTitle.textContent = "Edit note";
      saveBtn.textContent = "Save changes";
      cancelEditBtn.style.display = "inline-block";
      noteInput.value = note.text;
      categorySelect.value = note.category;
      noteInput.focus();
    });

    const delBtn = document.createElement("button");
    delBtn.className = "icon-btn";
    delBtn.type = "button";
    delBtn.textContent = "🗑️";
    delBtn.title = "Delete note";
    delBtn.addEventListener("click", () => {
      const ok = confirm("Delete this note?");
      if (!ok) return;
      notes = notes.filter(n => n.id !== note.id);
      saveNotes();
      updateCount();
      if (editId === note.id) resetForm();
      renderNotes();
    });

    actions.appendChild(editBtn);
    actions.appendChild(delBtn);

    top.appendChild(left);
    top.appendChild(actions);

    const meta = document.createElement("div");
    meta.className = "note-meta";
    meta.innerHTML = `<span>Created: ${note.createdAt}</span><span>ID: ${note.id.slice(-6)}</span>`;

    item.appendChild(top);
    item.appendChild(meta);

    noteList.appendChild(item);
  });
}

noteForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const text = noteInput.value.trim();
  const category = categorySelect.value;
  if (!text) return;

  if (editId) {
    const target = notes.find(n => n.id === editId);
    if (target) {
      target.text = text;
      target.category = category;
      target.updatedAt = nowLabel();
    }
  } else {
    notes.unshift({
      id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
      text,
      category,
      createdAt: nowLabel(),
    });
  }

  saveNotes();
  updateCount();
  renderNotes();
  resetForm();
});

cancelEditBtn.addEventListener("click", resetForm);

searchInput.addEventListener("input", renderNotes);
filterCategory.addEventListener("change", renderNotes);

clearAllBtn.addEventListener("click", () => {
  if (notes.length === 0) return;
  const ok = confirm("Delete ALL notes?");
  if (!ok) return;
  notes = [];
  saveNotes();
  updateCount();
  resetForm();
  renderNotes();
});

demoBtn.addEventListener("click", () => {
  const samples = [
    { text: "Study: Node.js http + fs (server.js)", category: "School" },
    { text: "Reminder: git add . then git commit before pushing", category: "Work" },
    { text: "Buy: eggs, rice, vegetables", category: "Personal" },
  ];
  const pick = samples[Math.floor(Math.random() * samples.length)];

  notes.unshift({
    id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
    text: pick.text,
    category: pick.category,
    createdAt: nowLabel(),
  });

  saveNotes();
  updateCount();
  renderNotes();
});

downloadBtn.addEventListener("click", () => {
  if (notes.length === 0) {
    alert("No notes to download.");
    return;
  }

  const lines = notes.map((n, i) => [
    `#${i + 1} [${n.category}]`,
    `Created: ${n.createdAt}`,
    `Note: ${n.text}`,
    "-------------------------",
  ].join("\n"));

  const blob = new Blob([lines.join("\n\n")], { type: "text/plain" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "cloud-notes.txt";
  document.body.appendChild(a);
  a.click();
  a.remove();

  URL.revokeObjectURL(url);
});

// start
updateCount();
renderNotes();
resetForm();