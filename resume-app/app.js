// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------
const STORAGE_KEY = "resumeData";
let state = loadState();
let currentTab = "profile";

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* fall through to default */ }
  return JSON.parse(JSON.stringify(DEFAULT_DATA));
}

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  setStatus("Saved " + new Date().toLocaleTimeString());
}

function setStatus(msg) {
  document.getElementById("statusbar").textContent = msg;
}

function uid(prefix) {
  return prefix + "_" + Math.random().toString(36).slice(2, 10);
}

function escapeHtml(str) {
  if (str == null) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function nl2br(str) {
  return escapeHtml(str).replace(/\n/g, "<br>");
}

// Downscales/compresses an uploaded image file to a square-ish JPEG data URL
// so photos don't bloat the saved .txt file or the exported documents.
function resizeImageToDataURL(file, maxDim, quality) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Not a valid image"));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) { height = Math.round(height * (maxDim / width)); width = maxDim; }
          else { width = Math.round(width * (maxDim / height)); height = maxDim; }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        canvas.getContext("2d").drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

// text-of a translatable field {en,fr} for the *editor* list previews (always English-first)
function t(field) {
  if (!field) return "";
  return field.en || field.fr || "";
}

// text-of a translatable field for *export*, honoring the chosen export language, falling back to English
function tLang(field, lang) {
  if (!field) return "";
  if (lang === "fr") return (field.fr && field.fr.trim()) ? field.fr : field.en || "";
  return field.en || field.fr || "";
}

// ---------------------------------------------------------------------------
// Tabs
// ---------------------------------------------------------------------------
document.querySelectorAll(".tab-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentTab = btn.dataset.tab;
    render();
  });
});

function render() {
  const c = document.getElementById("tabContent");
  c.innerHTML = "";
  switch (currentTab) {
    case "profile": renderProfileTab(c); break;
    case "personal": renderPersonalTab(c); break;
    case "experience": renderExperienceTab(c); break;
    case "education": renderEducationTab(c); break;
    case "skills": renderSkillsTab(c); break;
    case "portfolio": renderPortfolioTab(c); break;
    case "speeches": renderSpeechesTab(c); break;
  }
}

// ---------------------------------------------------------------------------
// Generic modal + field-driven form
// ---------------------------------------------------------------------------
const modalOverlay = document.getElementById("modalOverlay");
const modalTitle = document.getElementById("modalTitle");
const modalBody = document.getElementById("modalBody");
const modalSaveBtn = document.getElementById("modalSave");

document.getElementById("modalClose").addEventListener("click", closeModal);
document.getElementById("modalCancel").addEventListener("click", closeModal);
modalOverlay.addEventListener("click", (e) => { if (e.target === modalOverlay) closeModal(); });

function closeModal() {
  modalOverlay.classList.add("hidden");
  modalBody.innerHTML = "";
  modalSaveBtn.onclick = null;
}

// fields: array of { key, label, type: 'text'|'textarea'|'text-i18n'|'textarea-i18n'|'number' }
// values: plain object with matching keys/shape
// onSave(values) called with the reconstructed object when Save is clicked
// extra: optional { build(container, values), collect(values) } for custom nested UI (skills list)
function openModal(title, fields, values, onSave, extra) {
  modalTitle.textContent = title;
  modalBody.innerHTML = "";

  fields.forEach(f => {
    const wrap = document.createElement("div");
    wrap.className = "field";
    if (f.type === "text-i18n" || f.type === "textarea-i18n") {
      const isArea = f.type === "textarea-i18n";
      wrap.innerHTML = `
        <label>${escapeHtml(f.label)}</label>
        <div class="i18n-row">
          <div class="i18n-col">
            <span class="i18n-tag">EN</span>
            ${isArea
              ? `<textarea name="${f.key}__en" rows="4">${escapeHtml(values[f.key]?.en || "")}</textarea>`
              : `<input type="text" name="${f.key}__en" value="${escapeHtml(values[f.key]?.en || "")}">`}
          </div>
          <div class="i18n-col">
            <span class="i18n-tag">FR</span>
            ${isArea
              ? `<textarea name="${f.key}__fr" rows="4">${escapeHtml(values[f.key]?.fr || "")}</textarea>`
              : `<input type="text" name="${f.key}__fr" value="${escapeHtml(values[f.key]?.fr || "")}">`}
          </div>
        </div>`;
    } else if (f.type === "textarea") {
      wrap.innerHTML = `<label>${escapeHtml(f.label)}</label><textarea name="${f.key}" rows="4">${escapeHtml(values[f.key] || "")}</textarea>`;
    } else if (f.type === "number") {
      wrap.innerHTML = `<label>${escapeHtml(f.label)}</label><input type="number" name="${f.key}" value="${escapeHtml(values[f.key] ?? "")}" min="0" max="100">`;
    } else {
      wrap.innerHTML = `<label>${escapeHtml(f.label)}</label><input type="text" name="${f.key}" value="${escapeHtml(values[f.key] || "")}">`;
    }
    modalBody.appendChild(wrap);
  });

  let extraCollect = null;
  if (extra) {
    const extraWrap = document.createElement("div");
    extraWrap.className = "extra-field";
    modalBody.appendChild(extraWrap);
    extraCollect = extra.build(extraWrap, values);
  }

  modalOverlay.classList.remove("hidden");

  modalSaveBtn.onclick = () => {
    const result = {};
    fields.forEach(f => {
      if (f.type === "text-i18n" || f.type === "textarea-i18n") {
        result[f.key] = {
          en: modalBody.querySelector(`[name="${f.key}__en"]`).value.trim(),
          fr: modalBody.querySelector(`[name="${f.key}__fr"]`).value.trim()
        };
      } else if (f.type === "number") {
        result[f.key] = parseInt(modalBody.querySelector(`[name="${f.key}"]`).value, 10) || 0;
      } else {
        result[f.key] = modalBody.querySelector(`[name="${f.key}"]`).value.trim();
      }
    });
    if (extraCollect) Object.assign(result, extraCollect());
    onSave(result);
    closeModal();
    persist();
    render();
  };
}

function confirmDelete(msg) {
  return window.confirm(msg || "Delete this record? This cannot be undone.");
}

function moveItem(arr, index, dir) {
  const newIndex = index + dir;
  if (newIndex < 0 || newIndex >= arr.length) return;
  const tmp = arr[index];
  arr[index] = arr[newIndex];
  arr[newIndex] = tmp;
}

// ---------------------------------------------------------------------------
// Reusable "record list" renderer (experience / education / portfolio / speeches)
// ---------------------------------------------------------------------------
function renderRecordListSection(container, opts) {
  // opts: { title, arrayKey, fields, summary(item), emptyLabel }
  const section = document.createElement("div");
  section.className = "card";
  section.innerHTML = `
    <div class="card-header">
      <h2>${escapeHtml(opts.title)}</h2>
      <button class="btn btn-primary btn-sm" id="add-${opts.arrayKey}">+ Add</button>
    </div>
    <div class="record-list" id="list-${opts.arrayKey}"></div>
  `;
  container.appendChild(section);

  const listEl = section.querySelector(`#list-${opts.arrayKey}`);
  const arr = state[opts.arrayKey];

  if (!arr.length) {
    listEl.innerHTML = `<p class="empty">${escapeHtml(opts.emptyLabel || "No records yet.")}</p>`;
  }

  arr.forEach((item, idx) => {
    const row = document.createElement("div");
    row.className = "record-row";
    row.innerHTML = `
      <div class="record-summary">${opts.summary(item)}</div>
      <div class="record-actions">
        <button class="icon-btn" data-act="up" title="Move up">&uarr;</button>
        <button class="icon-btn" data-act="down" title="Move down">&darr;</button>
        <button class="icon-btn" data-act="edit" title="Edit">&#9998;</button>
        <button class="icon-btn danger" data-act="del" title="Delete">&#128465;</button>
      </div>
    `;
    row.querySelector('[data-act="up"]').addEventListener("click", () => { moveItem(arr, idx, -1); persist(); render(); });
    row.querySelector('[data-act="down"]').addEventListener("click", () => { moveItem(arr, idx, 1); persist(); render(); });
    row.querySelector('[data-act="edit"]').addEventListener("click", () => {
      openModal("Edit " + opts.title, opts.fields, item, (values) => {
        Object.assign(item, values);
      });
    });
    row.querySelector('[data-act="del"]').addEventListener("click", () => {
      if (confirmDelete()) { arr.splice(idx, 1); persist(); render(); }
    });
    listEl.appendChild(row);
  });

  section.querySelector(`#add-${opts.arrayKey}`).addEventListener("click", () => {
    const blank = {};
    opts.fields.forEach(f => { blank[f.key] = (f.type.endsWith("i18n")) ? { en: "", fr: "" } : ""; });
    openModal("Add " + opts.title, opts.fields, blank, (values) => {
      values.id = uid(opts.arrayKey);
      arr.push(values);
    });
  });
}

// ---------------------------------------------------------------------------
// Profile & Contact tab (singleton, inline editable)
// ---------------------------------------------------------------------------
function renderProfileTab(container) {
  const card = document.createElement("div");
  card.className = "card";
  card.innerHTML = `
    <div class="card-header"><h2>Profile</h2></div>
    <div class="field">
      <label>Profile photo</label>
      <div class="photo-editor">
        <img id="p-photo-preview" class="photo-preview" src="${state.profile.photo || ""}" style="${state.profile.photo ? "" : "display:none;"}">
        <div class="photo-preview-placeholder" id="p-photo-placeholder" style="${state.profile.photo ? "display:none;" : ""}">No photo</div>
        <div class="photo-editor-actions">
          <button type="button" class="btn btn-secondary btn-sm" id="p-photo-upload">Upload photo</button>
          <button type="button" class="btn btn-danger btn-sm" id="p-photo-remove" ${state.profile.photo ? "" : "disabled"}>Remove</button>
          <input type="file" id="p-photo-input" accept="image/*" hidden>
        </div>
      </div>
    </div>
    <div class="field"><label>First name</label><input type="text" id="p-first" value="${escapeHtml(state.profile.firstName)}"></div>
    <div class="field"><label>Last name</label><input type="text" id="p-last" value="${escapeHtml(state.profile.lastName)}"></div>
    <div class="field">
      <label>Job title</label>
      <div class="i18n-row">
        <div class="i18n-col"><span class="i18n-tag">EN</span><input type="text" id="p-title-en" value="${escapeHtml(state.profile.title.en)}"></div>
        <div class="i18n-col"><span class="i18n-tag">FR</span><input type="text" id="p-title-fr" value="${escapeHtml(state.profile.title.fr)}"></div>
      </div>
    </div>
    <div class="field">
      <label>Profile summary</label>
      <div class="i18n-row">
        <div class="i18n-col"><span class="i18n-tag">EN</span><textarea id="p-summary-en" rows="6">${escapeHtml(state.profile.summary.en)}</textarea></div>
        <div class="i18n-col"><span class="i18n-tag">FR</span><textarea id="p-summary-fr" rows="6">${escapeHtml(state.profile.summary.fr)}</textarea></div>
      </div>
    </div>
    <button class="btn btn-primary" id="p-save">Save Profile</button>
  `;
  container.appendChild(card);

  const photoImg = card.querySelector("#p-photo-preview");
  const photoPlaceholder = card.querySelector("#p-photo-placeholder");
  const photoRemoveBtn = card.querySelector("#p-photo-remove");
  const photoInput = card.querySelector("#p-photo-input");

  card.querySelector("#p-photo-upload").addEventListener("click", () => photoInput.click());

  photoInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    resizeImageToDataURL(file, 500, 0.85).then((dataUrl) => {
      state.profile.photo = dataUrl;
      photoImg.src = dataUrl;
      photoImg.style.display = "";
      photoPlaceholder.style.display = "none";
      photoRemoveBtn.disabled = false;
      persist();
    }).catch((err) => alert("Could not load this image: " + err.message));
    e.target.value = "";
  });

  photoRemoveBtn.addEventListener("click", () => {
    state.profile.photo = "";
    photoImg.removeAttribute("src");
    photoImg.style.display = "none";
    photoPlaceholder.style.display = "";
    photoRemoveBtn.disabled = true;
    persist();
  });

  const contact = document.createElement("div");
  contact.className = "card";
  contact.innerHTML = `
    <div class="card-header"><h2>Contact</h2></div>
    <div class="field"><label>Phone</label><input type="text" id="c-phone" value="${escapeHtml(state.contact.phone)}"></div>
    <div class="field"><label>Email</label><input type="text" id="c-email" value="${escapeHtml(state.contact.email)}"></div>
    <div class="field"><label>Secondary email</label><input type="text" id="c-email2" value="${escapeHtml(state.contact.email2)}"></div>
    <div class="field"><label>GitHub</label><input type="text" id="c-github" value="${escapeHtml(state.contact.github)}"></div>
    <div class="field"><label>Website / portfolio link</label><input type="text" id="c-website" value="${escapeHtml(state.contact.website)}"></div>
    <div class="field">
      <label>Location</label>
      <div class="i18n-row">
        <div class="i18n-col"><span class="i18n-tag">EN</span><input type="text" id="c-location-en" value="${escapeHtml(state.contact.location.en)}"></div>
        <div class="i18n-col"><span class="i18n-tag">FR</span><input type="text" id="c-location-fr" value="${escapeHtml(state.contact.location.fr)}"></div>
      </div>
    </div>
    <button class="btn btn-primary" id="c-save">Save Contact</button>
  `;
  container.appendChild(contact);

  card.querySelector("#p-save").addEventListener("click", () => {
    state.profile.firstName = document.getElementById("p-first").value.trim();
    state.profile.lastName = document.getElementById("p-last").value.trim();
    state.profile.title.en = document.getElementById("p-title-en").value.trim();
    state.profile.title.fr = document.getElementById("p-title-fr").value.trim();
    state.profile.summary.en = document.getElementById("p-summary-en").value.trim();
    state.profile.summary.fr = document.getElementById("p-summary-fr").value.trim();
    persist();
  });

  contact.querySelector("#c-save").addEventListener("click", () => {
    state.contact.phone = document.getElementById("c-phone").value.trim();
    state.contact.email = document.getElementById("c-email").value.trim();
    state.contact.email2 = document.getElementById("c-email2").value.trim();
    state.contact.github = document.getElementById("c-github").value.trim();
    state.contact.website = document.getElementById("c-website").value.trim();
    state.contact.location.en = document.getElementById("c-location-en").value.trim();
    state.contact.location.fr = document.getElementById("c-location-fr").value.trim();
    persist();
  });
}

// ---------------------------------------------------------------------------
// Personal, Interests & Connect tab
// ---------------------------------------------------------------------------
function renderPersonalTab(container) {
  const card = document.createElement("div");
  card.className = "card";
  card.innerHTML = `
    <div class="card-header"><h2>Personal Info</h2></div>
    ${["nationality", "languages", "hobby", "religion"].map(k => `
      <div class="field">
        <label>${k.charAt(0).toUpperCase() + k.slice(1)}</label>
        <div class="i18n-row">
          <div class="i18n-col"><span class="i18n-tag">EN</span><input type="text" id="pi-${k}-en" value="${escapeHtml(state.personal[k].en)}"></div>
          <div class="i18n-col"><span class="i18n-tag">FR</span><input type="text" id="pi-${k}-fr" value="${escapeHtml(state.personal[k].fr)}"></div>
        </div>
      </div>
    `).join("")}
    <button class="btn btn-primary" id="pi-save">Save Personal Info</button>
  `;
  container.appendChild(card);
  card.querySelector("#pi-save").addEventListener("click", () => {
    ["nationality", "languages", "hobby", "religion"].forEach(k => {
      state.personal[k].en = document.getElementById(`pi-${k}-en`).value.trim();
      state.personal[k].fr = document.getElementById(`pi-${k}-fr`).value.trim();
    });
    persist();
  });

  renderRecordListSection(container, {
    title: "Interests",
    arrayKey: "interests",
    fields: [{ key: "text", label: "Interest", type: "text-i18n" }],
    summary: (item) => `<strong>${escapeHtml(t(item.text))}</strong>`,
    emptyLabel: "No interests yet."
  });

  renderRecordListSection(container, {
    title: "Connect (social links)",
    arrayKey: "connect",
    fields: [
      { key: "platform", label: "Platform", type: "text-i18n" },
      { key: "value", label: "Handle / URL", type: "text" }
    ],
    summary: (item) => `<strong>${escapeHtml(t(item.platform))}</strong> — ${escapeHtml(item.value)}`,
    emptyLabel: "No social links yet."
  });
}

// ---------------------------------------------------------------------------
// Work Experience
// ---------------------------------------------------------------------------
function renderExperienceTab(container) {
  renderRecordListSection(container, {
    title: "Work Experience",
    arrayKey: "experience",
    fields: [
      { key: "year", label: "Year / Period", type: "text" },
      { key: "title", label: "Company / Achievement", type: "text-i18n" },
      { key: "subtitle", label: "Role (optional)", type: "text-i18n" },
      { key: "description", label: "Description", type: "textarea-i18n" }
    ],
    summary: (item) => `
      <span class="tag">${escapeHtml(item.year)}</span>
      <strong>${escapeHtml(t(item.title))}</strong>
      ${t(item.subtitle) ? `<div class="muted">${escapeHtml(t(item.subtitle))}</div>` : ""}
    `,
    emptyLabel: "No work experience yet."
  });
}

// ---------------------------------------------------------------------------
// Education
// ---------------------------------------------------------------------------
function renderEducationTab(container) {
  renderRecordListSection(container, {
    title: "Education",
    arrayKey: "education",
    fields: [
      { key: "degree", label: "Degree / Level", type: "text-i18n" },
      { key: "years", label: "Years", type: "text" },
      { key: "institution", label: "Institution", type: "text-i18n" }
    ],
    summary: (item) => `
      <strong>${escapeHtml(t(item.degree))}</strong>
      ${item.years ? `<span class="tag">${escapeHtml(item.years)}</span>` : ""}
      <div class="muted">${escapeHtml(t(item.institution))}</div>
    `,
    emptyLabel: "No education records yet."
  });
}

// ---------------------------------------------------------------------------
// Skills (groups with nested skill items)
// ---------------------------------------------------------------------------
function renderSkillsTab(container) {
  const section = document.createElement("div");
  section.className = "card";
  section.innerHTML = `
    <div class="card-header">
      <h2>Skill Groups</h2>
      <button class="btn btn-primary btn-sm" id="add-skillgroup">+ Add group</button>
    </div>
    <div class="record-list" id="list-skillgroups"></div>
  `;
  container.appendChild(section);
  const listEl = section.querySelector("#list-skillgroups");

  if (!state.skillGroups.length) {
    listEl.innerHTML = `<p class="empty">No skill groups yet.</p>`;
  }

  state.skillGroups.forEach((group, idx) => {
    const row = document.createElement("div");
    row.className = "record-row skillgroup-row";
    row.innerHTML = `
      <div class="record-summary">
        <strong>${escapeHtml(t(group.category))}</strong>
        <div class="skill-bars">
          ${group.skills.map(s => `
            <div class="skill-bar-item">
              <span>${escapeHtml(s.name)}</span>
              <div class="bar"><div class="bar-fill" style="width:${s.level}%"></div></div>
              <span class="pct">${s.level}%</span>
            </div>
          `).join("")}
        </div>
      </div>
      <div class="record-actions">
        <button class="icon-btn" data-act="up" title="Move up">&uarr;</button>
        <button class="icon-btn" data-act="down" title="Move down">&darr;</button>
        <button class="icon-btn" data-act="edit" title="Edit">&#9998;</button>
        <button class="icon-btn danger" data-act="del" title="Delete">&#128465;</button>
      </div>
    `;
    row.querySelector('[data-act="up"]').addEventListener("click", () => { moveItem(state.skillGroups, idx, -1); persist(); render(); });
    row.querySelector('[data-act="down"]').addEventListener("click", () => { moveItem(state.skillGroups, idx, 1); persist(); render(); });
    row.querySelector('[data-act="del"]').addEventListener("click", () => {
      if (confirmDelete()) { state.skillGroups.splice(idx, 1); persist(); render(); }
    });
    row.querySelector('[data-act="edit"]').addEventListener("click", () => openSkillGroupModal(group));
    listEl.appendChild(row);
  });

  section.querySelector("#add-skillgroup").addEventListener("click", () => {
    openSkillGroupModal(null);
  });
}

function openSkillGroupModal(existingGroup) {
  const isNew = !existingGroup;
  const values = existingGroup
    ? { category: existingGroup.category }
    : { category: { en: "", fr: "" } };
  // working copy of skills for the nested editor
  let skillsWorking = existingGroup ? existingGroup.skills.map(s => ({ ...s })) : [];

  openModal(isNew ? "Add Skill Group" : "Edit Skill Group",
    [{ key: "category", label: "Category name", type: "text-i18n" }],
    values,
    (result) => {
      result.skills = skillsWorking;
      if (isNew) {
        result.id = uid("sg");
        state.skillGroups.push(result);
      } else {
        Object.assign(existingGroup, result);
      }
    },
    {
      build: (containerEl) => {
        containerEl.innerHTML = `<label>Skills</label><div class="skill-editor" id="skillEditorRows"></div>
          <button type="button" class="btn btn-secondary btn-sm" id="addSkillRow">+ Add skill</button>`;
        const rowsEl = containerEl.querySelector("#skillEditorRows");

        function renderRows() {
          rowsEl.innerHTML = "";
          skillsWorking.forEach((s, i) => {
            const r = document.createElement("div");
            r.className = "skill-editor-row";
            r.innerHTML = `
              <input type="text" placeholder="Skill name" value="${escapeHtml(s.name)}" class="sk-name">
              <input type="number" min="0" max="100" value="${s.level}" class="sk-level">
              <span class="pct">%</span>
              <button type="button" class="icon-btn danger sk-remove">&#128465;</button>
            `;
            r.querySelector(".sk-name").addEventListener("input", (e) => { s.name = e.target.value; });
            r.querySelector(".sk-level").addEventListener("input", (e) => { s.level = parseInt(e.target.value, 10) || 0; });
            r.querySelector(".sk-remove").addEventListener("click", () => { skillsWorking.splice(i, 1); renderRows(); });
            rowsEl.appendChild(r);
          });
        }
        renderRows();
        containerEl.querySelector("#addSkillRow").addEventListener("click", () => {
          skillsWorking.push({ id: uid("sk"), name: "", level: 50 });
          renderRows();
        });
      }
    }
  );
}

// ---------------------------------------------------------------------------
// Portfolio
// ---------------------------------------------------------------------------
function renderPortfolioTab(container) {
  renderRecordListSection(container, {
    title: "Works Portfolio",
    arrayKey: "portfolio",
    fields: [
      { key: "title", label: "Title", type: "text-i18n" },
      { key: "description", label: "Description", type: "textarea-i18n" },
      { key: "link", label: "Link (optional)", type: "text" }
    ],
    summary: (item) => `
      <strong>${escapeHtml(t(item.title))}</strong>
      ${item.link ? `<div class="muted">${escapeHtml(item.link)}</div>` : ""}
    `,
    emptyLabel: "No portfolio items yet."
  });
}

// ---------------------------------------------------------------------------
// Speeches & Conferences
// ---------------------------------------------------------------------------
function renderSpeechesTab(container) {
  renderRecordListSection(container, {
    title: "Speeches & Conferences",
    arrayKey: "speeches",
    fields: [
      { key: "year", label: "Year", type: "text" },
      { key: "event", label: "Event", type: "text-i18n" },
      { key: "title", label: "Talk title", type: "text-i18n" },
      { key: "organizers", label: "Organizers", type: "text-i18n" },
      { key: "link", label: "Link (optional)", type: "text" }
    ],
    summary: (item) => `
      <span class="tag">${escapeHtml(item.year)}</span>
      <strong>${escapeHtml(t(item.event))}</strong>
      ${t(item.title) ? `<div class="muted">${escapeHtml(t(item.title))}</div>` : ""}
    `,
    emptyLabel: "No speeches yet."
  });
}

// ---------------------------------------------------------------------------
// Save / Load .txt
// ---------------------------------------------------------------------------
document.getElementById("btnSaveFile").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "resume-data.txt";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  setStatus("Data exported to resume-data.txt");
});

document.getElementById("btnLoadFile").addEventListener("click", () => {
  document.getElementById("fileInput").click();
});

document.getElementById("fileInput").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      if (!parsed.profile || !parsed.contact) throw new Error("Missing expected fields");
      state = parsed;
      persist();
      render();
      setStatus("Loaded data from " + file.name);
    } catch (err) {
      alert("Could not load this file: " + err.message);
    }
  };
  reader.readAsText(file);
  e.target.value = "";
});

document.getElementById("btnReset").addEventListener("click", () => {
  if (!window.confirm("Reset all data back to the original seed data? This cannot be undone.")) return;
  state = JSON.parse(JSON.stringify(DEFAULT_DATA));
  persist();
  render();
});

// ---------------------------------------------------------------------------
// Export: Preview / PDF (browser print)
// ---------------------------------------------------------------------------
function currentExportLang() {
  return document.getElementById("exportLang").value;
}

function buildPreviewHTML(lang) {
  const p = state.profile;
  const c = state.contact;
  const per = state.personal;

  const skillsHtml = state.skillGroups.map(g => `
    <div class="r-skillgroup">
      <h5>${escapeHtml(tLang(g.category, lang))}</h5>
      ${g.skills.map(s => `
        <div class="r-skill">
          <span class="r-skill-name">${escapeHtml(s.name)}</span>
          <div class="r-bar"><div class="r-bar-fill" style="width:${s.level}%"></div></div>
        </div>
      `).join("")}
    </div>
  `).join("");

  const expHtml = state.experience.map(item => `
    <div class="r-item">
      <div class="r-item-year">${escapeHtml(item.year)}</div>
      <div class="r-item-body">
        <div class="r-item-title">${escapeHtml(tLang(item.title, lang))}</div>
        ${tLang(item.subtitle, lang) ? `<div class="r-item-subtitle">${escapeHtml(tLang(item.subtitle, lang))}</div>` : ""}
        ${tLang(item.description, lang) ? `<div class="r-item-desc">${nl2br(tLang(item.description, lang))}</div>` : ""}
      </div>
    </div>
  `).join("");

  const eduHtml = state.education.map(item => `
    <div class="r-item">
      <div class="r-item-year">${escapeHtml(item.years)}</div>
      <div class="r-item-body">
        <div class="r-item-title">${escapeHtml(tLang(item.degree, lang))}</div>
        <div class="r-item-subtitle">${escapeHtml(tLang(item.institution, lang))}</div>
      </div>
    </div>
  `).join("");

  const pfHtml = state.portfolio.map(item => `
    <div class="r-item">
      <div class="r-item-body" style="margin-left:0">
        <div class="r-item-title">▪ ${escapeHtml(tLang(item.title, lang))}</div>
        ${tLang(item.description, lang) ? `<div class="r-item-desc">${nl2br(tLang(item.description, lang))}</div>` : ""}
        ${item.link ? `<div class="r-item-link">${escapeHtml(item.link)}</div>` : ""}
      </div>
    </div>
  `).join("");

  const spHtml = state.speeches.map(item => `
    <div class="r-item">
      <div class="r-item-year">${escapeHtml(item.year)}</div>
      <div class="r-item-body">
        <div class="r-item-title">${escapeHtml(tLang(item.event, lang))}</div>
        ${tLang(item.title, lang) ? `<div class="r-item-subtitle">${escapeHtml(tLang(item.title, lang))}</div>` : ""}
        ${tLang(item.organizers, lang) ? `<div class="r-item-desc">${escapeHtml(tLang(item.organizers, lang))}</div>` : ""}
        ${item.link ? `<div class="r-item-link">${escapeHtml(item.link)}</div>` : ""}
      </div>
    </div>
  `).join("");

  const L = lang === "fr"
    ? { contact: "CONTACT", personal: "PERSONNEL", interests: "CENTRES D'INTÉRÊT", connect: "RÉSEAUX", skills: "COMPÉTENCES", profile: "PROFIL", exp: "EXPÉRIENCE PROFESSIONNELLE", edu: "FORMATION", pf: "PORTFOLIO", sp: "CONFÉRENCES & INTERVENTIONS", nat: "Nationalité", lang_: "Langues", hobby: "Loisir", rel: "Religion" }
    : { contact: "CONTACT", personal: "PERSONAL", interests: "INTERESTS", connect: "CONNECT", skills: "SKILLS", profile: "PROFILE", exp: "WORK EXPERIENCE", edu: "EDUCATION", pf: "WORKS PORTFOLIO", sp: "SPEECHES & CONFERENCES", nat: "Nationality", lang_: "Languages", hobby: "Hobby", rel: "Religion" };

  return `
  <div class="resume">
    <aside class="resume-sidebar">
      ${p.photo ? `<img class="resume-photo" src="${p.photo}" alt="">` : ""}
      <div class="resume-name">${escapeHtml(p.firstName)}<br>${escapeHtml(p.lastName)}</div>
      <div class="resume-title">${escapeHtml(tLang(p.title, lang))}</div>

      <div class="resume-section">
        <h4>${L.contact}</h4>
        ${c.phone ? `<div>${escapeHtml(c.phone)}</div>` : ""}
        ${c.email ? `<div>${escapeHtml(c.email)}</div>` : ""}
        ${c.email2 ? `<div>${escapeHtml(c.email2)}</div>` : ""}
        ${c.github ? `<div>${escapeHtml(c.github)}</div>` : ""}
        ${c.website ? `<div>${escapeHtml(c.website)}</div>` : ""}
        ${tLang(c.location, lang) ? `<div>${escapeHtml(tLang(c.location, lang))}</div>` : ""}
      </div>

      <div class="resume-section">
        <h4>${L.personal}</h4>
        ${tLang(per.nationality, lang) ? `<div>${L.nat}: ${escapeHtml(tLang(per.nationality, lang))}</div>` : ""}
        ${tLang(per.languages, lang) ? `<div>${L.lang_}: ${escapeHtml(tLang(per.languages, lang))}</div>` : ""}
        ${tLang(per.hobby, lang) ? `<div>${L.hobby}: ${escapeHtml(tLang(per.hobby, lang))}</div>` : ""}
        ${tLang(per.religion, lang) ? `<div>${L.rel}: ${escapeHtml(tLang(per.religion, lang))}</div>` : ""}
      </div>

      <div class="resume-section">
        <h4>${L.interests}</h4>
        <ul>${state.interests.map(i => `<li>${escapeHtml(tLang(i.text, lang))}</li>`).join("")}</ul>
      </div>

      <div class="resume-section">
        <h4>${L.connect}</h4>
        ${state.connect.map(cn => `<div>${escapeHtml(tLang(cn.platform, lang))}: ${escapeHtml(cn.value)}</div>`).join("")}
      </div>

      <div class="resume-section">
        <h4>${L.skills}</h4>
        ${skillsHtml}
      </div>
    </aside>

    <main class="resume-main">
      <div class="resume-section">
        <h4>${L.profile}</h4>
        <p class="r-profile-text">${nl2br(tLang(p.summary, lang))}</p>
      </div>
      <div class="resume-section">
        <h4>${L.exp}</h4>
        ${expHtml}
      </div>
      <div class="resume-section">
        <h4>${L.edu}</h4>
        ${eduHtml}
      </div>
      <div class="resume-section">
        <h4>${L.pf}</h4>
        ${pfHtml}
      </div>
      <div class="resume-section">
        <h4>${L.sp}</h4>
        ${spHtml}
      </div>
    </main>
  </div>`;
}

function closePreview() {
  document.body.classList.remove("previewing");
}

document.getElementById("btnPreview").addEventListener("click", () => {
  const printArea = document.getElementById("printArea");
  printArea.innerHTML = buildPreviewHTML(currentExportLang());
  document.body.classList.add("previewing");
  window.scrollTo(0, 0);
});

document.getElementById("previewCloseBtn").addEventListener("click", closePreview);

document.getElementById("printArea").addEventListener("click", (e) => {
  if (e.target.id === "printArea") closePreview();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && document.body.classList.contains("previewing")) {
    closePreview();
  }
});

document.getElementById("btnExportPdf").addEventListener("click", () => {
  const printArea = document.getElementById("printArea");
  printArea.innerHTML = buildPreviewHTML(currentExportLang());
  document.body.classList.add("printing");
  window.print();
});

window.addEventListener("afterprint", () => {
  document.body.classList.remove("printing");
});

// ---------------------------------------------------------------------------
// Export: Word (.doc) - table based layout with inline styles for compatibility
// ---------------------------------------------------------------------------
function buildWordHTML(lang) {
  const p = state.profile;
  const c = state.contact;
  const per = state.personal;

  const sideStyle = 'style="background:#1f2d3d;color:#ffffff;padding:16px;width:34%;vertical-align:top;font-family:Calibri,Arial,sans-serif;font-size:11pt;"';
  const mainStyle = 'style="padding:16px;width:66%;vertical-align:top;font-family:Calibri,Arial,sans-serif;font-size:11pt;"';
  const h4Style = 'style="color:#4fd1c5;font-size:12pt;margin:14px 0 6px 0;border-bottom:1px solid #4fd1c5;padding-bottom:3px;"';
  const h4MainStyle = 'style="color:#1f2d3d;font-size:13pt;margin:14px 0 6px 0;border-bottom:2px solid #1f2d3d;padding-bottom:3px;"';

  const skillsHtml = state.skillGroups.map(g => `
    <h5 style="margin:8px 0 4px 0;">${escapeHtml(tLang(g.category, lang))}</h5>
    ${g.skills.map(s => `<div style="font-size:10pt;margin:2px 0;">${escapeHtml(s.name)} &mdash; ${s.level}%</div>`).join("")}
  `).join("");

  const expHtml = state.experience.map(item => `
    <p style="margin:8px 0;">
      <b>${escapeHtml(item.year)} &nbsp; ${escapeHtml(tLang(item.title, lang))}</b><br>
      ${tLang(item.subtitle, lang) ? `<i>${escapeHtml(tLang(item.subtitle, lang))}</i><br>` : ""}
      ${tLang(item.description, lang) ? `${nl2br(tLang(item.description, lang))}` : ""}
    </p>`).join("");

  const eduHtml = state.education.map(item => `
    <p style="margin:6px 0;"><b>${escapeHtml(tLang(item.degree, lang))}</b> ${item.years ? "(" + escapeHtml(item.years) + ")" : ""}<br>${escapeHtml(tLang(item.institution, lang))}</p>
  `).join("");

  const pfHtml = state.portfolio.map(item => `
    <p style="margin:6px 0;">&#9642; <b>${escapeHtml(tLang(item.title, lang))}</b><br>${nl2br(tLang(item.description, lang))}${item.link ? "<br>" + escapeHtml(item.link) : ""}</p>
  `).join("");

  const spHtml = state.speeches.map(item => `
    <p style="margin:6px 0;"><b>${escapeHtml(item.year)} &nbsp; ${escapeHtml(tLang(item.event, lang))}</b>
    ${tLang(item.title, lang) ? "<br><i>" + escapeHtml(tLang(item.title, lang)) + "</i>" : ""}
    ${tLang(item.organizers, lang) ? "<br>" + escapeHtml(tLang(item.organizers, lang)) : ""}
    ${item.link ? "<br>" + escapeHtml(item.link) : ""}</p>
  `).join("");

  const L = lang === "fr"
    ? { contact: "CONTACT", personal: "PERSONNEL", interests: "CENTRES D'INTÉRÊT", connect: "RÉSEAUX", skills: "COMPÉTENCES", profile: "PROFIL", exp: "EXPÉRIENCE PROFESSIONNELLE", edu: "FORMATION", pf: "PORTFOLIO", sp: "CONFÉRENCES & INTERVENTIONS", nat: "Nationalité", lang_: "Langues", hobby: "Loisir", rel: "Religion" }
    : { contact: "CONTACT", personal: "PERSONAL", interests: "INTERESTS", connect: "CONNECT", skills: "SKILLS", profile: "PROFILE", exp: "WORK EXPERIENCE", edu: "EDUCATION", pf: "WORKS PORTFOLIO", sp: "SPEECHES & CONFERENCES", nat: "Nationality", lang_: "Languages", hobby: "Hobby", rel: "Religion" };

  return `
  <table style="width:100%;border-collapse:collapse;">
    <tr>
      <td ${sideStyle}>
        ${p.photo ? `<img src="${p.photo}" alt="" style="width:110px;height:110px;border-radius:50%;object-fit:cover;display:block;margin:0 0 10px 0;">` : ""}
        <div style="font-size:16pt;font-weight:bold;">${escapeHtml(p.firstName)}<br>${escapeHtml(p.lastName)}</div>
        <div style="font-size:11pt;letter-spacing:1px;">${escapeHtml(tLang(p.title, lang))}</div>

        <h4 ${h4Style}>${L.contact}</h4>
        ${c.phone ? `<div>${escapeHtml(c.phone)}</div>` : ""}
        ${c.email ? `<div>${escapeHtml(c.email)}</div>` : ""}
        ${c.email2 ? `<div>${escapeHtml(c.email2)}</div>` : ""}
        ${c.github ? `<div>${escapeHtml(c.github)}</div>` : ""}
        ${c.website ? `<div>${escapeHtml(c.website)}</div>` : ""}
        ${tLang(c.location, lang) ? `<div>${escapeHtml(tLang(c.location, lang))}</div>` : ""}

        <h4 ${h4Style}>${L.personal}</h4>
        ${tLang(per.nationality, lang) ? `<div>${L.nat}: ${escapeHtml(tLang(per.nationality, lang))}</div>` : ""}
        ${tLang(per.languages, lang) ? `<div>${L.lang_}: ${escapeHtml(tLang(per.languages, lang))}</div>` : ""}
        ${tLang(per.hobby, lang) ? `<div>${L.hobby}: ${escapeHtml(tLang(per.hobby, lang))}</div>` : ""}
        ${tLang(per.religion, lang) ? `<div>${L.rel}: ${escapeHtml(tLang(per.religion, lang))}</div>` : ""}

        <h4 ${h4Style}>${L.interests}</h4>
        ${state.interests.map(i => `<div>${escapeHtml(tLang(i.text, lang))}</div>`).join("")}

        <h4 ${h4Style}>${L.connect}</h4>
        ${state.connect.map(cn => `<div>${escapeHtml(tLang(cn.platform, lang))}: ${escapeHtml(cn.value)}</div>`).join("")}

        <h4 ${h4Style}>${L.skills}</h4>
        ${skillsHtml}
      </td>
      <td ${mainStyle}>
        <h4 ${h4MainStyle}>${L.profile}</h4>
        <p>${nl2br(tLang(p.summary, lang))}</p>
        <h4 ${h4MainStyle}>${L.exp}</h4>
        ${expHtml}
        <h4 ${h4MainStyle}>${L.edu}</h4>
        ${eduHtml}
        <h4 ${h4MainStyle}>${L.pf}</h4>
        ${pfHtml}
        <h4 ${h4MainStyle}>${L.sp}</h4>
        ${spHtml}
      </td>
    </tr>
  </table>`;
}

document.getElementById("btnExportWord").addEventListener("click", () => {
  const lang = currentExportLang();
  const body = buildWordHTML(lang);
  const html = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8"><title>Resume</title></head>
<body>${body}</body>
</html>`;
  const blob = new Blob(["﻿", html], { type: "application/msword" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  const name = `${state.profile.firstName}_${state.profile.lastName}_Resume_${lang.toUpperCase()}.doc`.replace(/\s+/g, "_");
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  setStatus("Word document exported: " + name);
});

// ---------------------------------------------------------------------------
// Init
// ---------------------------------------------------------------------------
render();
