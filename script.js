
"use strict";

const STORAGE_KEY = "keluz_dashboard_v1";

const defaultData = {
  projects: [
    {
      id: "p1",
      name: "NeoLife Modern Care Clinic",
      category: "Healthcare Website",
      url: "https://keluz358-art.github.io/Neolife-modern-care-clinic-",
      status: "Completed"
    },
    {
      id: "p2",
      name: "KELUZ Motor",
      category: "Automotive Project",
      url: "",
      status: "In Progress"
    },
    {
      id: "p3",
      name: "Building Materials Shop",
      category: "Business Website",
      url: "",
      status: "In Progress"
    }
  ],
  services: [
    { id: "s1", name: "Website Development", description: "Responsive business websites." },
    { id: "s2", name: "App Development", description: "Mobile-friendly applications." },
    { id: "s3", name: "Flyer Design", description: "Promotional flyers and adverts." }
  ],
  pricing: [
    { id: "r1", name: "Basic Website", price: "500", details: "Price negotiable." }
  ],
  messages: []
};

let data = loadData();
let currentType = null;
let editingId = null;

const schemas = {
  projects: [
    ["name", "Project Name", "text"],
    ["category", "Category", "text"],
    ["url", "Website / App Link", "url"],
    ["status", "Status", "text"]
  ],
  services: [
    ["name", "Service Name", "text"],
    ["description", "Description", "textarea"]
  ],
  pricing: [
    ["name", "Plan Name", "text"],
    ["price", "Price in NLe", "number"],
    ["details", "Plan Details", "textarea"]
  ],
  messages: [
    ["name", "Client Name", "text"],
    ["email", "Client Email", "email"],
    ["phone", "Client Phone", "tel"],
    ["message", "Enquiry Message", "textarea"]
  ]
};

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return JSON.parse(JSON.stringify(defaultData));

    const parsed = JSON.parse(saved);

    Object.keys(defaultData).forEach(key => {
      if (!Array.isArray(parsed[key])) {
        parsed[key] = JSON.parse(JSON.stringify(defaultData[key]));
      }
    });

    return parsed;
  } catch {
    return JSON.parse(JSON.stringify(defaultData));
  }
}

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    alert("Unable to save. Check browser storage.");
  }
}

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function makeId() {
  return "id_" + Date.now() + "_" +
    Math.random().toString(36).slice(2, 8);
}

function safeUrl(value) {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol);
  } catch {
    return false;
  }
}

/* NAVIGATION */

function navigate(page) {
  document.querySelectorAll(".section").forEach(section => {
    section.classList.toggle("active", section.id === page);
  });

  document.querySelectorAll(".nav-btn").forEach(button => {
    button.classList.toggle("active", button.dataset.page === page);
  });
}

/* COPY LINK */

async function copyLink(url) {
  if (!url) {
    alert("There is no link to copy.");
    return;
  }

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(url);
    } else {
      const field = document.createElement("textarea");
      field.value = url;
      field.style.position = "fixed";
      field.style.left = "-9999px";
      document.body.appendChild(field);
      field.select();

      const copied = document.execCommand("copy");
      field.remove();

      if (!copied) {
        prompt("Copy this link:", url);
        return;
      }
    }

    alert("Link copied successfully!");
  } catch {
    prompt("Copy this link:", url);
  }
}

/* RENDER TABLES */

function renderProjects() {
  const table = document.getElementById("projectsTable");
  if (!table) return;

  table.innerHTML = data.projects.map(item => `
    <tr>
      <td>${esc(item.name)}</td>
      <td>${esc(item.category)}</td>
      <td>${esc(item.status || "In Progress")}</td>
      <td>
        ${safeUrl(item.url)
          ? `<a href="${esc(item.url)}" target="_blank"
               rel="noopener noreferrer">Open</a>
             <button type="button" data-action="copy"
               data-id="${esc(item.id)}">Copy Link</button>`
          : "No link"}
      </td>
      <td>
        <button type="button" data-action="edit"
          data-type="projects" data-id="${esc(item.id)}">Edit</button>
        <button type="button" data-action="delete"
          data-type="projects" data-id="${esc(item.id)}">Delete</button>
      </td>
    </tr>
  `).join("");

  showEmpty("projectsEmpty", data.projects.length);
}

function renderServices() {
  const table = document.getElementById("servicesTable");
  if (!table) return;

  table.innerHTML = data.services.map(item => `
    <tr>
      <td>${esc(item.name)}</td>
      <td>${esc(item.description)}</td>
      <td>
        <button type="button" data-action="edit"
          data-type="services" data-id="${esc(item.id)}">Edit</button>
        <button type="button" data-action="delete"
          data-type="services" data-id="${esc(item.id)}">Delete</button>
      </td>
    </tr>
  `).join("");

  showEmpty("servicesEmpty", data.services.length);
}

function renderPricing() {
  const table = document.getElementById("pricingTable");
  if (!table) return;

  table.innerHTML = data.pricing.map(item => `
    <tr>
      <td>${esc(item.name)}</td>
      <td>NLe ${esc(item.price)}</td>
      <td>${esc(item.details)}</td>
      <td>
        <button type="button" data-action="edit"
          data-type="pricing" data-id="${esc(item.id)}">Edit</button>
        <button type="button" data-action="delete"
          data-type="pricing" data-id="${esc(item.id)}">Delete</button>
      </td>
    </tr>
  `).join("");

  showEmpty("pricingEmpty", data.pricing.length);
}

function renderMessages() {
  const table = document.getElementById("messagesTable");
  if (!table) return;

  table.innerHTML = data.messages.map(item => `
    <tr>
      <td>${esc(item.name)}</td>
      <td>${esc(item.email)}</td>
      <td>${esc(item.phone)}</td>
      <td>${esc(item.message)}</td>
      <td>
        <button type="button" data-action="edit"
          data-type="messages" data-id="${esc(item.id)}">Edit</button>
        <button type="button" data-action="delete"
          data-type="messages" data-id="${esc(item.id)}">Delete</button>
      </td>
    </tr>
  `).join("");

  showEmpty("messagesEmpty", data.messages.length);
}

function showEmpty(id, count) {
  const element = document.getElementById(id);
  if (element) element.style.display = count ? "none" : "block";
}

/* STATISTICS AND ANALYTICS */

function renderStats() {
  setText("statProjects", data.projects.length);
  setText("statServices", data.services.length);
  setText("statPricing", data.pricing.length);
  setText("statMessages", data.messages.length);
}

function setText(id, value) {
  const element = document.getElementById(id);
  if (element) element.textContent = value;
}

function renderAnalytics() {
  const container = document.getElementById("analyticsBars");
  if (!container) return;

  const counts = [
    ["Projects", data.projects.length],
    ["Services", data.services.length],
    ["Pricing Plans", data.pricing.length],
    ["Messages", data.messages.length]
  ];

  const max = Math.max(1, ...counts.map(item => item[1]));

  container.innerHTML = counts.map(([label, count]) => `
    <div style="margin-bottom:16px">
      <div style="display:flex;justify-content:space-between">
        <span>${esc(label)}</span><strong>${count}</strong>
      </div>
      <div style="height:10px;background:#15243a;border-radius:8px;margin-top:6px;overflow:hidden">
        <div style="height:100%;width:${count / max * 100}%;background:#168bff;border-radius:8px"></div>
      </div>
    </div>
  `).join("");
}

function render() {
  renderProjects();
  renderServices();
  renderPricing();
  renderMessages();
  renderStats();
  renderAnalytics();
}

/* ADD AND EDIT MODAL */

function openModal(type, id = null) {
  if (!schemas[type] || !Array.isArray(data[type])) return;

  const modal = document.getElementById("recordModal");
  const fields = document.getElementById("modalFields");
  const title = document.getElementById("modalTitle");

  if (!modal || !fields || !title) {
    alert("Modal elements are missing from dashboard/index.html.");
    return;
  }

  const record = id
    ? data[type].find(item => String(item.id) === String(id))
    : null;

  if (id && !record) {
    alert("Record not found.");
    return;
  }

  currentType = type;
  editingId = id;

  const names = {
    projects: "Project",
    services: "Service",
    pricing: "Pricing Plan",
    messages: "Message"
  };

  title.textContent = `${record ? "Edit" : "Add"} ${names[type]}`;

  fields.innerHTML = schemas[type].map(([key, label, kind]) => {
    const value = record?.[key] ?? "";

    if (kind === "textarea") {
      return `<label>${esc(label)}
        <textarea name="${esc(key)}" required>${esc(value)}</textarea>
      </label>`;
    }

    return `<label>${esc(label)}
      <input name="${esc(key)}" type="${esc(kind)}"
        value="${esc(value)}"
        ${kind === "url" ? 'placeholder="https://example.com"' : ""}
        ${kind === "number" ? 'min="0" step="0.01"' : ""}
        required>
    </label>`;
  }).join("");

  modal.style.display = "flex";
  modal.style.visibility = "visible";
  modal.style.opacity = "1";
  modal.classList.add("active");
  modal.setAttribute("aria-hidden", "false");
}

function closeModal() {
  const modal = document.getElementById("recordModal");
  if (!modal) return;

  modal.classList.remove("active");
  modal.style.display = "none";
  modal.setAttribute("aria-hidden", "true");

  currentType = null;
  editingId = null;
}

/* SAVE RECORD */

function saveRecord(event) {
  event.preventDefault();

  if (!currentType || !schemas[currentType]) return;

  const form = document.getElementById("recordForm");
  const recordData = {};

  for (const [key] of schemas[currentType]) {
    const field = form.elements.namedItem(key);
    if (!field) continue;
    recordData[key] = field.value.trim();
  }

  if (currentType === "projects" &&
      recordData.url && !safeUrl(recordData.url)) {
    alert("Enter a valid HTTP or HTTPS website/app link.");
    return;
  }

  if (editingId) {
    const index = data[currentType].findIndex(
      item => String(item.id) === String(editingId)
    );

    if (index !== -1) {
      data[currentType][index] = {
        ...data[currentType][index],
        ...recordData
      };
    }
  } else {
    data[currentType].push({
      id: makeId(),
      ...recordData
    });
  }

  saveData();
  render();
  closeModal();
}

/* DELETE */

function deleteRecord(type, id) {
  if (!Array.isArray(data[type])) return;

  if (!confirm("Delete this record?")) return;

  data[type] = data[type].filter(
    item => String(item.id) !== String(id)
  );

  saveData();
  render();
}

/* EXPORT AND RESET */

function exportData() {
  const blob = new Blob(
    [JSON.stringify(data, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "keluz-dashboard-backup.json";
  link.click();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function resetData() {
  if (!confirm("Reset all dashboard records to the defaults?")) return;

  data = JSON.parse(JSON.stringify(defaultData));
  saveData();
  render();
}

/* CONNECT ALL BUTTONS */

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".nav-btn[data-page]").forEach(button => {
    button.addEventListener("click", () => navigate(button.dataset.page));
  });

  document.querySelectorAll("[data-goto]").forEach(button => {
    button.addEventListener("click", () => navigate(button.dataset.goto));
  });

  const addButtons = {
    addProjectBtn: "projects",
    projectsAddBtn: "projects",
    addServiceBtn: "services",
    servicesAddBtn: "services",
    addPriceBtn: "pricing",
    pricingAddBtn: "pricing",
    messagesAddBtn: "messages"
  };

  Object.entries(addButtons).forEach(([id, type]) => {
    document.getElementById(id)?.addEventListener("click", event => {
      event.preventDefault();
      openModal(type);
    });
  });

  document.addEventListener("click", event => {
    const button = event.target.closest("[data-action]");
    if (!button) return;

    event.preventDefault();

    const { action, type, id } = button.dataset;

    if (action === "copy") {
      const project = data.projects.find(
        item => String(item.id) === String(id)
      );

      if (project) copyLink(project.url);
      return;
    }

    if (action === "edit") {
      openModal(type, id);
      return;
    }

    if (action === "delete") {
      deleteRecord(type, id);
    }
  });

  document.getElementById("recordForm")?.addEventListener(
    "submit", saveRecord
  );

  document.getElementById("closeModalBtn")?.addEventListener(
    "click", closeModal
  );

  document.getElementById("cancelModalBtn")?.addEventListener(
    "click", closeModal
  );

  document.getElementById("recordModal")?.addEventListener("click", event => {
    if (event.target.id === "recordModal") closeModal();
  });

  document.getElementById("exportBtn")?.addEventListener(
    "click", exportData
  );

  document.getElementById("resetBtn")?.addEventListener(
    "click", resetData
  );

  render();
});
