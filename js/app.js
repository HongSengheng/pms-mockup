// Navigation, role switching and saving data in the browser.
const $ = (s) => document.querySelector(s), view = $("#view"), crumb = $("#crumb");
const LABELS = {
  dashboard: "Dashboard", myturn: "Work Package", action: "Work Queue / Action Plan", unplanned: "Work Queue / Unplanned Requests",
  projectinit: "Initiation & Planning / Project Initialization", ba: "Initiation & Planning / Business Analyst", projectversion: "Project Control / Projects & Versions", charter: "Initiation & Planning / Project Charter", sdlc: "Project Control / SDLC Overview", charterdetail: "Initiation & Planning / Charter Detail",
  workspace: "Project Control / Project Detail", versiondetail: "Project Control / Version Detail",
  db: "Execution / Database", dev: "Execution / Development", qa: "Execution / Quality Assurance", security: "Execution / Security Assurance",
  instruction: "Release & Handover / Instruction", media: "Release & Handover / Media", training: "Release & Handover / Training", deployment: "Release & Handover / Deployment", signoff: "Release & Handover / Project Sign-off", signoffdetail: "Release & Handover / Project Sign-off / Review",
  pm: "Project Control / Project Management", documents: "Project Control / Document Tracking", timesheet: "Project Control / Timesheet",
  managementreport: "Reports / Management", adminreport: "Reports / Admin & Data Quality",
  officers: "Administration / Officers & Roles", bureaus: "Administration / Bureaus & Deputies", systemsettings: "Administration / System Settings",
};
// Screens that are now tabs inside another menu item: [menu page, tab group, tab name].
const TAB_PAGES = { jenkins: ["dev", "Development", "Build & Deploy"], qarequest: ["qa", "Quality Assurance", "QA Requests & UAT"],
  roles: ["officers", "officers", "Roles & Permissions"], deputychiefs: ["bureaus", "bureaus", "Deputy Chiefs"], deputydirectors: ["bureaus", "bureaus", "Deputy Directors"] };
// Detail screens keep their parent menu item highlighted.
const MENU_PARENT = { workspace: "projectversion", versiondetail: "projectversion", charterdetail: "charter", signoffdetail: "signoff" };
let currentPage = "dashboard";

/* ---------- Saved data ---------- */
const STORE_KEY = "dict-pms-mockup-v3";
const state = { db, workflows, builds, officers, bureaus, BUREAUS, adminLog, rosters };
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
  applyMenuAccess();
  refreshTurnCount();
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

// Style: Workspace (Jira / OpenProject layout) or the original Registry look; kept per browser.
const themeSelect = $("#theme");
// "Route line" is the Workspace layout with its own skin (html[data-skin=line]).
themeSelect.value = localStorage.getItem("dict-pms-theme") || "work";
themeSelect.addEventListener("change", () => {
  const v = themeSelect.value, d = document.documentElement.dataset;
  d.theme = v === "line" ? "work" : v; d.skin = v === "line" ? "line" : "";
  localStorage.setItem("dict-pms-theme", v);
});

// Menu: an icon per item, the group number kept apart (the Workspace style hides it), and a collapsed icon rail.
const NAV_ICONS = {
  dashboard: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
  myturn: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  action: '<path d="m3 7 2 2 4-4"/><path d="m3 17 2 2 4-4"/><path d="M13 6h8M13 12h8M13 18h8"/>',
  unplanned: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
  ba: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  projectinit: '<path d="M4 22V4"/><path d="M4 4h12l-2 4 2 4H4"/>',
  charter: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',
  db: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  dev: '<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>',
  qa: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  security: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  instruction: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
  media: '<rect x="2" y="5" width="15" height="14" rx="2"/><path d="m17 10 5-3v10l-5-3"/>',
  training: '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>',
  deployment: '<path d="M12 19V9m-4 4 4-4 4 4"/><path d="M20 16.6A5 5 0 0 0 18 7h-1.3A8 8 0 1 0 4 15.3"/>',
  signoff: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  projectversion: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  pm: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>',
  sdlc: '<circle cx="6" cy="6" r="2"/><circle cx="18" cy="18" r="2"/><circle cx="6" cy="18" r="2"/><path d="M6 8v8M8 6h6a4 4 0 0 1 4 4v6"/>',
  documents: '<path d="M15 2H8a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7z"/><path d="M15 2v5h5M4 8v12a2 2 0 0 0 2 2h10"/>',
  timesheet: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  managementreport: '<path d="M3 3v18h18"/><path d="M8 17v-5M13 17V8M18 17v-8"/>',
  adminreport: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  officers: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0"/><path d="M16 3.1a4 4 0 0 1 0 7.8M22 21a7 7 0 0 0-5-6.7"/>',
  bureaus: '<rect x="4" y="2" width="16" height="20" rx="1"/><path d="M9 22v-4h6v4M8 6h2M14 6h2M8 10h2M14 10h2M8 14h2M14 14h2"/>',
  systemsettings: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
};
const svgIcon = (paths) => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
document.querySelectorAll(".nav button").forEach((b) => {
  const t = b.querySelector(".txt");
  const m = t.textContent.match(/^(\d+\.)\s*(.*)$/);
  if (m) t.innerHTML = `<span class="num">${m[1]} </span>${esc(m[2])}`;
  b.title = m ? m[2] : t.textContent;
  if (NAV_ICONS[b.dataset.page]) b.insertAdjacentHTML("afterbegin", `<span class="ico">${svgIcon(NAV_ICONS[b.dataset.page])}</span>`);
});
const navMin = (on) => { document.documentElement.classList.toggle("navmin", on); localStorage.setItem("dict-pms-navmin", on ? "1" : ""); navToggle.setAttribute("aria-expanded", String(!on)); navToggle.title = on ? "Expand the menu" : "Collapse the menu"; };
const navToggle = document.createElement("button");
navToggle.className = "navcollapse";
navToggle.innerHTML = `${svgIcon('<path d="m15 18-6-6 6-6"/>')}<span>Collapse menu</span>`;
navToggle.addEventListener("click", () => navMin(!document.documentElement.classList.contains("navmin")));
$(".sidefoot").append(navToggle);
navMin(localStorage.getItem("dict-pms-navmin") === "1");

const roleSelect = $("#role");
// Grouped like the organization: management, then each bureau with its chief, team leaders and members.
const roleGroups = [["Management", ["admin", ...MANAGEMENT_ROLES, DEPUTY_ROLE]], ...CHIEF_ROLES.map((c) => [`${CHIEF_BUREAU[c]} · ${bureaus.find((b) => b[0] === CHIEF_BUREAU[c])?.[1] || ""}`, Object.keys(ROLES).filter((r) => r === c || TEAM_ROLE_KEYS[teamOfRole(r)]?.[3] === CHIEF_BUREAU[c])])];
roleSelect.innerHTML = roleGroups.map(([label, list]) => `<optgroup label="${esc(label)}">${list.map((k) => `<option value="${k}">${esc(ROLES[k])}</option>`).join("")}</optgroup>`).join("");
// A member role acts as one of its team's members, so the board knows which tasks are "own".
const actSelect = $("#actas");
function syncActAs() {
  const names = actAsNames();
  actSelect.hidden = !names.length;
  actSelect.innerHTML = names.map((n) => `<option ${n === actingAs() ? "selected" : ""}>${esc(n)}</option>`).join("");
}
actSelect.addEventListener("change", () => {
  const saved = JSON.parse(localStorage.getItem("dict-pms-actas") || "{}");
  saved[role] = actSelect.value;
  localStorage.setItem("dict-pms-actas", JSON.stringify(saved));
  go(canSeeMenu(MENU_PARENT[currentPage] || currentPage) ? currentPage : "dashboard"); // a deputy chief of another bureau has other team menus
});
roleSelect.addEventListener("change", () => {
  role = roleSelect.value;
  syncActAs();
  $(".avatar").textContent = ROLES[role].split(" ").map((w) => w[0]).join("").slice(0, 2);
  go(canSeeMenu(MENU_PARENT[currentPage] || currentPage) ? currentPage : "dashboard"); // a menu this role does not have: back to the Dashboard
});

// Samples for every use case, added once to saved data too (the saved arrays replace the samples on load).
const CASE_SAMPLES = Object.fromEntries(Object.entries({
  dbRequests: DB_SAMPLES.map((r) => r.id), qaRequests: QA_SAMPLES.map((r) => r.id), versions: ["VER-015"],
  actions: ["AP-034", "AP-035", "AP-036", "AP-037"], unplanned: ["UP-014", "UP-015", "UP-016"], charters: ["CH-016", "CH-017"],
  risks: ["RSK-003", "RSK-004"], tasks: ["TSK-038", "TSK-039"], documents: ["DOC-126", "DOC-127"], timesheets: ["TS-019"],
}).map(([k, ids]) => [k, db[k].filter((r) => ids.includes(r.id))]));
const CASE_PROJECT = { ...db.projects.find((p) => p.id === "SYS-010") };
const FEATURE_SAMPLE = { ini: db.actions.find((t) => t.id === "AP-037")?.inits?.[0], tasks: db.tasks.filter((k) => ["TSK-040", "TSK-041", "TSK-042", "TSK-043", "TSK-044"].includes(k.id)) };
load();
if (!db.samplesReviewAll) {
  db.samplesReviewAll = true;
  // QA samples first put on the paused Kiosk and TCMS-for-Officer projects now sit on active projects.
  const moved = ["FQA03-2026-038", "FQA03-2026-041", "FQA04-2026-044", "FQA04-2026-048"];
  db.qaRequests = db.qaRequests.filter((r) => !moved.includes(r.id));
  for (const [k, rows] of Object.entries(CASE_SAMPLES)) for (const r of rows) if (!db[k].some((x) => x.id === r.id)) db[k].push(r);
  const hometaxApp = db.projects.find((p) => p.id === "SYS-010");
  if (hometaxApp && !hometaxApp.restarted && !hometaxApp.pause) Object.assign(hometaxApp, { health: CASE_PROJECT.health, healthReason: CASE_PROJECT.healthReason, restarted: CASE_PROJECT.restarted });
}
// Features and updates in the project initialization: the TCMS v1.8 sample (AP-037) gets its features, timeline and tasks.
if (!db.featureSamples) {
  db.featureSamples = true;
  const ini = db.actions.find((t) => t.id === "AP-037")?.inits?.find((x) => x.id === "AP-037-1");
  if (ini && !ini.features) Object.assign(ini, { features: FEATURE_SAMPLE.ini.features, tasks: ini.tasks?.length ? ini.tasks : FEATURE_SAMPLE.ini.tasks });
  for (const k of FEATURE_SAMPLE.tasks) if (!db.tasks.some((x) => x.id === k.id)) db.tasks.push({ ...k });
}
// Features first had a key (F1) and a git branch; now a number per project, and the commits are found by its reference.
for (const t of [...db.actions, ...db.unplanned]) for (const x of t.inits || []) for (const f of x.features || []) { f.num = fnum(f); delete f.key; delete f.git; }
// The first feature samples were assigned after some were due.
for (const k of db.tasks) if (k.init === "AP-037-1" && k.assignedOn === "2026-12-12" && /^TSK-04[0-4]$/.test(k.id)) k.assignedOn = "2026-12-09";
upgradeProjectLeads();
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
// Development members raise requests too now; the Dev Leader confirms them.
if (db.permissions?.requests && !db.permissions.requests.includes("devmember")) db.permissions.requests.push("devmember");
// Roles became management, a chief per bureau, and a leader and member per SDLC team.
// Saved accounts move to the new account roles; permissions, menus and the role mapping go back to their defaults.
if (db.roleModel !== 2) {
  const OLD_ACCESS = { "IT Director": "Director", "QA Chief / Leader": "Bureau Chief", "QA Tester": "Team Member", "Deployment Officer": "Team Member", "Team Member / Officer": "Team Member" };
  for (const o of officers) {
    const d = OFFICER_DEFAULTS.find((x) => x.email === o.email);
    if (d) Object.assign(o, { access: d.access, team: d.team || "" });
    else { if (o.access === "Deployment Officer") o.team = "Deployment"; o.access = OLD_ACCESS[o.access] || o.access; }
  }
  for (const d of OFFICER_DEFAULTS) if (!officers.some((o) => o.email === d.email)) officers.push({ ...d });
  Object.assign(db, { permissions: permDefaults(), menuAccess: menuDefaults(), roleModel: 2 });
}
for (const [r, pagesOf] of Object.entries(menuDefaults())) db.menuAccess[r] ||= pagesOf;
// Deputy chiefs are their own role now (they confirm requests for the bureaus they manage), and the PM sets those bureaus.
// The PM sets them in System Settings (Deputy chiefs tab), not on the Bureau List.
if (db.menuAccess.pm && !db.deputiesInSettings) { db.deputiesInSettings = true; db.menuAccess.pm = db.menuAccess.pm.filter((p) => p !== "bureaus"); if (!db.menuAccess.pm.includes("systemsettings")) db.menuAccess.pm.push("systemsettings"); }
if (db.permissions && !db.permissions.deputies) db.permissions.deputies = ["pm"];
// The Deputy Director approves requests in the system, so they see the request menus.
if (db.menuAccess.deputy && !db.ddApprovesRequests) { db.ddApprovesRequests = true; for (const p of ["dev", "db", "qa"]) if (!db.menuAccess.deputy.includes(p)) db.menuAccess.deputy.push(p); }
// Deputy chiefs now cover projects their chief assigns (not whole bureaus); Deputy Directors cover teams, set by the PM.
if (!db.deputiesPerProject) {
  db.deputiesPerProject = true; delete db.deputyBureaus;
  if (db.permissions) { db.permissions.deputies = [...CHIEF_ROLES]; db.permissions.ddteams ||= ["pm"]; }
  for (const r of CHIEF_ROLES) if (db.menuAccess[r] && !db.menuAccess[r].includes("systemsettings")) db.menuAccess[r].push("systemsettings");
  for (const d of OFFICER_DEFAULTS) if (!officers.some((o) => o.email === d.email)) officers.push({ ...d });
}
// Management, PMs and coordinators belong to no bureau.
if (!db.managementNoBureau) { db.managementNoBureau = true; for (const o of officers) if (NO_BUREAU.includes(o.access)) Object.assign(o, { bureau: "", team: "" }); }
// UP-016 sample: Development cannot be in progress before its project initialization.
if (!db.up016Assigned) { db.up016Assigned = true; const d = db.unplanned.find((t) => t.id === "UP-016")?.assign?.find((x) => x.team === "Development"); if (d && d.status === "In Progress" && !(db.unplanned.find((t) => t.id === "UP-016").inits || []).length) d.status = "Assigned"; }
// The Director sets the Deputy Directors' teams too.
if (!db.directorSetsDdTeams) {
  db.directorSetsDdTeams = true;
  if (db.permissions?.ddteams && !db.permissions.ddteams.includes("director")) db.permissions.ddteams.push("director");
  if (db.menuAccess.director && !db.menuAccess.director.includes("systemsettings")) db.menuAccess.director.push("systemsettings");
}
if (db.menuAccess.director && !db.directorApprovesFqa04) { db.directorApprovesFqa04 = true; if (!db.menuAccess.director.includes("qa")) db.menuAccess.director.push("qa"); }
// Deputy chiefs and Deputy Directors have their own Administration menus now, not System Settings tabs.
if (!db.deputyMenus) {
  db.deputyMenus = true;
  for (const [r, list] of Object.entries(db.menuAccess)) if (r !== "admin" && list.includes("systemsettings")) { list.splice(list.indexOf("systemsettings"), 1); for (const p of ["deputychiefs", "deputydirectors"]) if (!list.includes(p)) list.push(p); }
  // Every bureau has deputy chiefs now: add the sample ones and their projects.
  for (const d of OFFICER_DEFAULTS) if (d.access === "Deputy Bureau Chief" && !officers.some((o) => o.email === d.email)) officers.push({ ...d });
  for (const [b, list] of Object.entries(DEPUTY_SEED)) if (!db.deputyProjects[b]) db.deputyProjects[b] = { ...list };
}
// Chiefs do not use the Deputy Directors page; a deputy chief gets their own bureau's team menus (narrowed by canSeeMenu).
if (!db.deputyMenusByBureau) {
  db.deputyMenusByBureau = true;
  for (const r of CHIEF_ROLES) if (db.menuAccess[r]) db.menuAccess[r] = db.menuAccess[r].filter((p) => p !== "deputydirectors");
  if (db.menuAccess[DEPUTY_ROLE]) for (const p of TEAM_PAGES) if (!db.menuAccess[DEPUTY_ROLE].includes(p)) db.menuAccess[DEPUTY_ROLE].push(p);
}
// Administration has three menus now: Officers & Roles, Bureaus & Deputies (deputy chiefs and Deputy Directors are tabs), System Settings.
// Deputy chiefs say whether they also lead projects (most do).
if (!db.adminMenusMerged) {
  db.adminMenusMerged = true;
  for (const list of Object.values(db.menuAccess)) if (list.some((p) => p === "deputychiefs" || p === "deputydirectors")) { for (const p of ["deputychiefs", "deputydirectors"]) if (list.includes(p)) list.splice(list.indexOf(p), 1); if (!list.includes("bureaus")) list.push("bureaus"); }
  for (const d of OFFICER_DEFAULTS) { const o = officers.find((x) => x.email === d.email); if (o && d.access === "Deputy Bureau Chief" && o.access === d.access && o.leads === undefined && d.leads) Object.assign(o, { leads: true, team: d.team || o.team }); }
}
delete db.roleMap; // the account role → PMS role rule is fixed now
// Projects now record managers instead of one PM, and an owner instead of a lead bureau.
for (const p of db.projects) {
  if (p.pm !== undefined) { p.managers ||= p.pm === "To be assigned" ? "" : p.pm; delete p.pm; }
  if (p.bureau !== undefined) { p.owner ||= p.bureau; delete p.bureau; }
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
// Charter approval became three signatures (PM, Deputy Director, Director) instead of one recorded decision.
for (const c of db.charters) {
  if (c.signs) continue;
  c.signs = {};
  const pm = { by: c.pm, on: c.submittedOn || c.decisionOn || today(), recordedBy: "Project Manager" };
  if (c.status === "Approved by Management") Object.assign(c.signs, { pm, deputy: { by: "Deputy Director", on: c.decisionOn || pm.on, recordedBy: "Project Manager" }, director: { by: "Director", on: c.decisionOn || pm.on, ref: c.decisionRef || "", recordedBy: "Project Manager" } });
  else if (/Pending|Submitted/.test(c.status)) { c.signs.pm = pm; c.status = "Waiting for Deputy Director"; }
  else if (c.status === "Returned for Revision") c.returned = { by: c.decidedBy || "Director", on: c.decisionOn || "", reason: c.decisionNote || "" };
}
// Sign-off became three signatures (PM, Deputy Director, Director) instead of one status and an approver.
for (const so of db.signoffs) {
  if (so.signs) continue;
  so.signs = {};
  if (so.status === "Signed Off") for (const k of ["pm", "deputy", "director"]) so.signs[k] = { by: k === "pm" ? so.preparedBy : k === "deputy" ? "Deputy Director" : "Director", on: so.date || "", recordedBy: "Project Manager" };
  else if (so.status === "Pending Sign-off") { so.signs.pm = { by: so.preparedBy, on: so.date || today(), recordedBy: "Project Manager" }; so.status = "Waiting for Deputy Director"; }
  else so.status = "Draft";
  delete so.approver; delete so.date; delete so.openItems;
}
// Betas are numbered per version (Beta 1, Beta 2 …) in the order they were requested.
for (const r of [...db.qaRequests].filter((x) => x.build === "Beta" && !x.betaNo).sort((a, b) => (a.requestedOn || "").localeCompare(b.requestedOn || ""))) r.betaNo = nextBetaNo(r.version);
// Tasks: Completed is now Done, and Delayed is not a status any more (a late task shows a Late tag).
for (const k of db.tasks) k.status = { Completed: "Done", Delayed: "In Progress" }[k.status] || k.status;
// Requests follow the paper signers now (R&D deputy chief, R&D Chief, PM, then the receiving leader, deputy chief and chief).
// Sample data covering every case: one project has no R&D deputy chief, so its requests skip that step.
if (!db.samplesAllCases) { db.samplesAllCases = true; }
// The "no R&D deputy chief" case lives on an active project (Receiving Payment System), not a paused one.
if (!db.deputySamplesActive) { db.deputySamplesActive = true; const rd = db.deputyProjects?.["R&DB"]; if (rd) Object.assign(rd, { "Receiving Payment System": "", "GDT HomeTax / Cambodia Tax Administration System (Web)": "Deputy Chief D", "Tax Certificate Management System for Officer": "Deputy Chief A" }); }
upgradeRequests();
qa = db.qaRequests[0]; // the saved requests replace the samples
seedMeetings();
// Each ticket lists its teams in the SDLC team order.
for (const t of [...db.actions, ...db.unplanned]) (t.assign || []).sort((a, b) => Object.keys(TEAMS).indexOf(a.team) - Object.keys(TEAMS).indexOf(b.team));
syncActAs();
go("dashboard");
