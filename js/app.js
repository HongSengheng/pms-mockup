// Navigation, role switching and saving data in the browser.
const $ = (s) => document.querySelector(s), view = $("#view"), crumb = $("#crumb");
const LABELS = {
  dashboard: "Dashboard", action: "Work Queue / Action Plan", unplanned: "Work Queue / Unplanned Requests",
  projectinit: "Initiation & Planning / Project Initialization", ba: "Initiation & Planning / Business Analyst", projectversion: "Project Control / Projects & Versions", charter: "Initiation & Planning / Project Charter", sdlc: "Project Control / SDLC Overview", charterdetail: "Initiation & Planning / Charter Detail",
  workspace: "Project Control / Project Detail", versiondetail: "Project Control / Version Detail",
  db: "Execution / Database", dev: "Execution / Development", qa: "Execution / Quality Assurance", security: "Execution / Security Assurance",
  instruction: "Release & Handover / Instruction", media: "Release & Handover / Media", training: "Release & Handover / Training", deployment: "Release & Handover / Deployment", signoff: "Release & Handover / Project Sign-off",
  pm: "Project Control / Project Management", documents: "Project Control / Document Tracking", timesheet: "Project Control / Timesheet",
  managementreport: "Reports / Management", adminreport: "Reports / Admin & Data Quality",
  officers: "Administration / Officers", bureaus: "Administration / Bureaus", systemsettings: "Administration / System Settings",
};
// Screens that are now tabs inside another menu item: [menu page, tab group, tab name].
const TAB_PAGES = { jenkins: ["dev", "Development", "Build & Deploy"], qarequest: ["qa", "Quality Assurance", "QA Request & UAT"] };
// Detail screens keep their parent menu item highlighted.
const MENU_PARENT = { workspace: "projectversion", versiondetail: "projectversion", charterdetail: "charter" };
let currentPage = "dashboard";

/* ---------- Saved data ---------- */
const STORE_KEY = "dict-pms-mockup-v3";
const state = { db, qa, workflows, builds, officers, bureaus, BUREAUS, adminLog };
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
      if (!state[key]) continue; // saved by an older version of the mockup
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
  if (TAB_PAGES[key]) {
    const [page, group, tab] = TAB_PAGES[key];
    ui.tab[group] = tab;
    key = page;
  }
  if (!pages[key]) key = "dashboard";
  currentPage = key;
  document.querySelectorAll(".nav button").forEach((b) => b.classList.toggle("active", b.dataset.page === (MENU_PARENT[key] || key)));
  crumb.textContent = LABELS[key];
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
// Data saved by an older version kept reference documents as text (file names or paths, one per line or comma-separated).
for (const r of [...db.actions, ...db.unplanned]) {
  if (r.refDocs && !Array.isArray(r.refDocs)) r.refDocs = String(r.refDocs).split(/\n|, (?=[A-Za-z]:\\)|, (?!.*\\)/).map((x) => x.trim()).filter(Boolean).map((path) => ({ type: "", title: path.split("\\").pop(), path }));
  else if (!r.refDocs) delete r.refDocs;
}
// Older saved data used Medium; the scale is now Critical, High, Normal, Low, Lowest.
for (const r of [...db.actions, ...db.unplanned]) if (r.priority === "Medium") r.priority = "Normal";
// Document types were replaced by DICT's own list.
const OLD_DOC_TYPES = { "Business Requirement (BRD)": "System Requirement Document", "Software Requirement Spec (SRS)": "System Requirement Document", "Process Map": "Business Flow Diagram", "Technical Design": "System Architecture Diagram", "Database Design": "Entity Relationship Diagram", "Test Report": "Testing Report", "Security Report": "Testing Report" };
for (const d of db.documents) if (!DOC_TYPES.includes(d.type)) d.type = OLD_DOC_TYPES[d.type] || "Other";
// Document status is now whether the PM has collected it: signed-off and reviewed ones count as collected.
for (const d of db.documents) if (!DOC_STATUS.includes(d.status)) { const done = ["Signed Off", "Reviewed"].includes(d.status); d.status = done ? "Collected" : "Missing"; d.collectedOn ||= done ? d.signedOn || "" : ""; delete d.signedOn; }
// Management does not use the system: the PM records its decisions, so the PM gets those permissions.
for (const k of ["decide", "charterApprove", "signoff"]) if (db.permissions?.[k] && !db.permissions[k].includes("pm")) db.permissions[k].push("pm");
// Every team now has a leader review, completed by its leader or chief.
if (db.permissions?.review) for (const r of ["chief", "qalead"]) if (!db.permissions.review.includes(r)) db.permissions.review.push(r);
// Account roles added later (QA Chief, QA Tester, Deployment Officer) get their default PMS role.
for (const [a, r] of Object.entries(ROLE_MAP_DEFAULT)) db.roleMap[a] ||= r;
// Projects now record managers instead of one PM, and an owner instead of a lead bureau.
for (const p of db.projects) {
  if (p.pm !== undefined) { p.managers ||= p.pm === "To be assigned" ? "" : p.pm; delete p.pm; }
  if (p.bureau !== undefined) { p.owner ||= p.bureau; delete p.bureau; }
  p.leaders ||= {};
}
// Project lifecycle is now worked out from the versions; only "on hold" is kept. Versions have no Completed: it is Closed.
for (const p of db.projects) { if (p.lifecycle === "On Hold" || p.onHold) p.pause ||= "On Hold"; delete p.lifecycle; delete p.onHold; }
for (const v of db.versions) if (v.status === "Completed") v.status = "Closed";
// Timesheets now have two sign-offs: Submitted became In Review (the chief's turn); one "decided" pair became approved or returned.
for (const t of db.timesheets || []) {
  if (t.status === "Submitted") t.status = "In Review";
  if (t.decidedOn) Object.assign(t, t.status === "Returned" ? { returnedBy: t.decidedBy, returnedOn: t.decidedOn } : { approvedBy: t.decidedBy, approvedOn: t.decidedOn });
  delete t.decidedBy; delete t.decidedOn;
}
// BA's "Demo & Revising" step is now called In Review, like Development's.
for (const r of [...db.actions, ...db.unplanned]) for (const a of r.assign || []) for (const x of [a, ...(a.codes || []), ...(a.streams || [])]) if (x.status === "Demo & Revising") x.status = "In Review";
// The Action Plan is approved by management: actions already past Draft get the 2026 plan's approval.
for (const a of db.actions) if (a.status !== "Draft" && !a.decisionOn) Object.assign(a, { decisionOn: "2026-01-12", decidedBy: "Management meeting", decisionRef: "Action Plan 2026 · MoM 12 Jan 2026" });
go("dashboard");
