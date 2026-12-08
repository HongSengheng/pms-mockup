// Navigation, role switching and saving data in the browser.
const $ = (s) => document.querySelector(s), view = $("#view"), crumb = $("#crumb");
const LABELS = {
  dashboard: "Dashboard", action: "Queue Project / Action Plan", unplanned: "Queue Project / Unplanned",
  projectversion: "Planning / Project & Version", charter: "Planning / Project Charter", sdlc: "Planning / SDLC Workflow", assignment: "Planning / Member Assignment",
  workspace: "Running Project / Project Detail", versiondetail: "Version Detail", qarequest: "Running Project / QA Request & UAT", jenkins: "Running Project / Jenkins Build & Deploy", timesheet: "Running Project / Timesheet", documents: "Running Project / Document Tracking",
  closure: "Project Closure", signoff: "Project Closure / Project Sign-off",
  memberreport: "Report / Member Timesheet", projectreport: "Report / Project Timesheet", adminreport: "Report / Admin", managementreport: "Report / Management", versionreport: "Report / Project Version",
  bureaus: "Setting / Bureau List", officers: "Setting / Officer List", systemsettings: "Setting / System Settings",
};
let currentPage = "dashboard";

/* ---------- Saved data ---------- */
const STORE_KEY = "dict-pms-mockup-v1";
const state = { db, qa, activities, assignments, builds, timesheet, officers, bureaus, BUREAUS, adminLog };
function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    // Storage unavailable: the mockup still works, but changes are lost on reload.
  }
}
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY));
    for (const [key, value] of Object.entries(saved || {})) {
      if (Array.isArray(state[key])) state[key].splice(0, state[key].length, ...value);
      else Object.assign(state[key], value);
    }
  } catch {
    // Ignore unreadable data and start from the samples.
  }
}
function resetData() {
  if (!confirm("Delete all changes and restore the sample data?")) return;
  localStorage.removeItem(STORE_KEY);
  location.reload();
}

/* ---------- Router ---------- */
function go(key) {
  if (!pages[key]) key = "dashboard";
  currentPage = key;
  document.querySelectorAll(".nav button").forEach((b) => b.classList.toggle("active", b.dataset.page === key && !b.classList.contains("menu-toggle")));
  crumb.textContent = LABELS[key] || (UNITS[key] ? "Running Project / " + UNITS[key] : "Dashboard");
  view.innerHTML = pages[key]();
  save();
}
document.querySelectorAll(".nav button:not(.menu-toggle)").forEach((b) => b.addEventListener("click", () => go(b.dataset.page)));
document.querySelectorAll(".nav button.menu-toggle").forEach((toggle) => {
  toggle.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!expanded));
    document.getElementById(toggle.dataset.target).classList.toggle("is-collapsed", expanded);
  });
});
// Some controls change data without re-rendering the page.
document.querySelector("#view").addEventListener("change", save);

const roleSelect = $("#role");
roleSelect.innerHTML = Object.entries(ROLES).map(([k, v]) => `<option value="${k}">${v}</option>`).join("");
roleSelect.addEventListener("change", () => {
  role = roleSelect.value;
  $(".avatar").textContent = ROLES[role].split(" ").map((w) => w[0]).join("").slice(0, 2);
  go(currentPage);
});

load();
go("dashboard");
