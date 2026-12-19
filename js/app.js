// Navigation, role switching and saving data in the browser.
const $ = (s) => document.querySelector(s), view = $("#view"), crumb = $("#crumb");
const LABELS = {
  dashboard: "Dashboard", myturn: "Work Package", action: "Work Queue / Action Plan", unplanned: "Work Queue / Unplanned Requests",
  assign: "Initiation & Planning / Assign Teams", projectinit: "Initiation & Planning / Project Initialization", ba: "Initiation & Planning / Business Analyst", projectversion: "Project Control / Projects & Versions", charter: "Initiation & Planning / Project Charter", sdlc: "Project Control / SDLC Overview", charterdetail: "Initiation & Planning / Charter Detail",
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
  assign: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 11h6M19 8v6"/>',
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
  risks: ["RSK-003", "RSK-004"], tasks: ["TSK-039"], documents: ["DOC-126", "DOC-127"], timesheets: ["TS-019"],
}).map(([k, ids]) => [k, db[k].filter((r) => ids.includes(r.id))]));
const CASE_PROJECT = { ...db.projects.find((p) => p.id === "SYS-010") };
// QA samples made logical on 18 Dec 2026: every FQA request on a ticket, one final release per version, dates in order.
const QA_LOGIC_REQS = ["FQA03-2026-024", "FQA03-2026-035", "FQA03-2026-036", "FQA04-2026-038", "FQA04-2026-039", "FQA03-2026-041", "FQA04-2026-042", "FQA04-2026-044", "FQA03-2026-046", "FQA03-2026-043", "FQA04-2026-047", "FQA04-2026-048", "FQA03-2026-049", "FQA04-2026-050"];
const QA_LOGIC = { reqs: structuredClone(db.qaRequests.filter((r) => QA_LOGIC_REQS.includes(r.id))), tickets: structuredClone(db.actions.filter((t) => ["AP-026", "AP-035", "AP-038", "AP-039", "AP-040", "AP-041", "AP-042"].includes(t.id))), up012: structuredClone(db.unplanned.find((t) => t.id === "UP-012")) };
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
if (!db.qaLogicSamples) {
  db.qaLogicSamples = true;
  db.qaRequests = db.qaRequests.filter((r) => r.id !== "FQA03-2026-038" && !QA_LOGIC_REQS.includes(r.id)).concat(structuredClone(QA_LOGIC.reqs)); // FQA03-2026-038 is now FQA04-2026-038
  for (const t of QA_LOGIC.tickets) {
    const i = db.actions.findIndex((x) => x.id === t.id);
    if (i < 0) db.actions.push(structuredClone(t));
    else if (["AP-035"].includes(t.id)) db.actions[i] = structuredClone(t);
    else if (t.id === "AP-026") { const a = db.actions[i].assign?.find((x) => x.team === QA_TEAM), b = t.assign.find((x) => x.team === QA_TEAM); if (a) Object.assign(a, { status: a.status === "Assigned" ? "In Progress" : a.status, crews: (a.crews || []).filter((c) => c.version), requests: b.requests }); }
  }
  const i = db.unplanned.findIndex((x) => x.id === "UP-012");
  if (i >= 0) db.unplanned[i] = structuredClone(QA_LOGIC.up012);
}
// Every Development task belongs to a feature or update of its finalized project initialization (18 Dec 2026): the sample
// initializations get their features, AP-026's tasks get F1, and AP-028's task made before finalization goes.
if (!db.devTaskFeatures) {
  db.devTaskFeatures = true;
  const FEATS = {"AP-026-1": [{"num": 1, "type": "Feature", "title": "Monthly report totals and filters by tax office"}, {"num": 2, "type": "Feature", "title": "Export to Excel"}, {"num": 3, "type": "Feature", "title": "Admin report screens"}], "UP-012-1": [{"num": 4, "type": "Update", "title": "Fix the session timeout that blocks sign-in"}], "AP-042-1": [{"num": 5, "type": "Feature", "title": "Arrears screens for Phnom Penh"}, {"num": 6, "type": "Feature", "title": "Arrears notices by letter and email"}, {"num": 7, "type": "Update", "title": "Menu names"}], "AP-033-3": [{"num": 8, "type": "Feature", "title": "Sign in with the shared HomeTax account"}], "AP-038-1": [{"num": 1, "type": "Feature", "title": "Taxpayer sign-in"}, {"num": 2, "type": "Feature", "title": "File a monthly return"}, {"num": 3, "type": "Feature", "title": "Profile screen"}, {"num": 4, "type": "Feature", "title": "Payment history screen"}, {"num": 5, "type": "Update", "title": "Footer links"}], "AP-033-1": [{"num": 6, "type": "Feature", "title": "Shared sign-in for HomeTax and ToI Admin"}], "AP-027-1": [{"num": 7, "type": "Update", "title": "Redesigned tax service workflow screens"}], "AP-039-1": [{"num": 4, "type": "Feature", "title": "Certificate PDF with a QR code"}, {"num": 5, "type": "Update", "title": "Button captions"}, {"num": 6, "type": "Update", "title": "Certificate title wording"}], "AP-040-1": [{"num": 1, "type": "Feature", "title": "Receipt layout"}, {"num": 2, "type": "Feature", "title": "Bank reconciliation report"}, {"num": 3, "type": "Update", "title": "Receipt wording"}], "AP-028-1": [{"num": 4, "type": "Feature", "title": "Pay by KHQR at the counter"}, {"num": 5, "type": "Feature", "title": "Pay by KHQR online"}], "AP-028-2": [{"num": 1, "type": "Feature", "title": "Shared KHQR payment API"}], "AP-031-1": [{"num": 1, "type": "Feature", "title": "Staff records"}, {"num": 2, "type": "Feature", "title": "Leave requests and balance"}, {"num": 3, "type": "Feature", "title": "Payroll inputs"}], "AP-036-1": [{"num": 1, "type": "Feature", "title": "Officer sign-in"}, {"num": 2, "type": "Feature", "title": "Certificate approval"}, {"num": 3, "type": "Feature", "title": "Certificate printing"}], "AP-041-1": [{"num": 1, "type": "Feature", "title": "Admin user list"}, {"num": 2, "type": "Feature", "title": "Admin audit log"}], "AP-033-2": [{"num": 3, "type": "Feature", "title": "Sign in with the shared HomeTax account"}]};
  for (const t of [...db.actions, ...db.unplanned]) for (const ini of t.inits || []) if (FEATS[ini.id] && !(ini.features || []).length) ini.features = FEATS[ini.id];
  const kh = db.actions.find((t) => t.id === "AP-028")?.inits?.find((x) => x.id === "AP-028-1");
  (kh?.tasks || []).forEach((k) => (k.feature ||= 4));
  db.tasks.filter((k) => ["TSK-001", "TSK-002"].includes(k.id) && k.ticket === "AP-026" && !k.feature).forEach((k) => Object.assign(k, { featureInit: "AP-026-1", feature: 1 }));
  db.tasks = db.tasks.filter((k) => k.id !== "TSK-038");
  db.timesheets.forEach((s) => s.rows.forEach((r) => { if (r.task === "TSK-038") Object.assign(r, { task: "TSK-044", hours: [0, 3, 0, 0, 0] }); }));
}
// QA test items are the features and updates of the version (18 Dec 2026). Each version's features are set once in its
// project initialization; each FQA on the version tests some of them: a beta the part that is ready (a later beta may test a
// feature again as a regression), the final release all of them, an FQA04 the updates it changes. The items, their QA tasks
// and their RQA05 rows move to the feature references.
// Done on the QA board means testing is finished and the RQA05 is ready to issue (18 Dec 2026): AP-039's QA finished
// testing FQA04-2026-044 (every item passed), so its card is Done with the RQA05 to issue.
// Production approval became three steps (user, 19 Dec 2026): the UAT decision, the PM's approval, the Director's.
// A decision recorded the old way (Deputy Director, then Director, on the RQA05) maps onto them; the Deputy Director drops out.
if (!db.prodApprovalSteps) {
  db.prodApprovalSteps = true;
  for (const r of db.qaRequests || []) {
    const d = r.decision;
    if (!d?.outcome || d.uat) continue;
    const first = d.dd?.on || d.on, yes = (x) => x?.outcome === "Approved";
    d.uat = { by: "Business owner", outcome: "Accepted", on: r.report?.on && r.report.on > first ? first : r.report?.on || first, comment: "" };
    d.pm = { by: "Project Manager", outcome: !d.dd || yes(d.dd) ? "Approved" : "Not approved", on: first, comment: d.dd && !yes(d.dd) ? d.dd.comment || d.note || "" : "" };
    if (!d.dir && d.pm.outcome === "Approved") d.dir = { by: "Director", outcome: d.outcome, on: d.on, comment: d.note || "" };
    d.by = d.pm.outcome !== "Approved" ? "Project Manager" : "PM, Director";
    delete d.dd;
  }
}
if (!db.qaDoneMeansTested) {
  db.qaDoneMeansTested = true;
  const t = [...db.actions, ...db.unplanned].find((x) => x.id === "AP-039"), a = t?.assign?.find((x) => x.team === "Quality Assurance");
  if (a && a.status !== "Done") Object.assign(a, { status: "Done", doneOn: "2026-12-11" });
  if (a && !(t.history || []).some((h) => /Quality Assurance: testing finished/.test(h.event))) (t.history ||= []).push({ at: "11 Dec 2026, 16:30", by: "QA Leader", event: "Quality Assurance: testing finished", detail: "FQA04-2026-044: every item passed. The RQA05 is ready to issue." });
}
if (!db.featureItemSamples) {
  db.featureItemSamples = true;
  const FI = {"feats": {"AP-026-1": [{"num": 1, "type": "Feature", "title": "Monthly report totals"}, {"num": 2, "type": "Feature", "title": "Report filters by tax office"}, {"num": 3, "type": "Feature", "title": "Export to Excel"}, {"num": 4, "type": "Feature", "title": "Admin report screens"}, {"num": 5, "type": "Update", "title": "Spelling of the report filter labels (KH)"}, {"num": 6, "type": "Update", "title": "Export button caption"}], "UP-012-1": [{"num": 7, "type": "Update", "title": "Officer sign-in"}, {"num": 8, "type": "Update", "title": "Session timeout after 30 minutes"}, {"num": 9, "type": "Update", "title": "Sign-in error message (KH and EN)"}], "AP-042-1": [{"num": 10, "type": "Feature", "title": "Arrears screens for Phnom Penh"}, {"num": 11, "type": "Feature", "title": "Phnom Penh office on the notice letters"}, {"num": 12, "type": "Feature", "title": "Email to the taxpayer on receipt of the notice"}, {"num": 13, "type": "Feature", "title": "Index on the arrears table"}, {"num": 14, "type": "Update", "title": "Menu names (KH)"}], "AP-033-3": [{"num": 15, "type": "Feature", "title": "Sign in with the shared HomeTax account"}], "AP-035-1": [{"num": 1, "type": "Feature", "title": "Online filing"}, {"num": 2, "type": "Feature", "title": "Payment"}, {"num": 3, "type": "Update", "title": "Wording of the payment history labels (KH)"}], "AP-038-1": [{"num": 4, "type": "Feature", "title": "Taxpayer sign-in"}, {"num": 5, "type": "Feature", "title": "File a monthly return"}, {"num": 6, "type": "Feature", "title": "Profile screen"}, {"num": 7, "type": "Feature", "title": "Payment history screen"}, {"num": 8, "type": "Update", "title": "Footer link captions"}], "AP-033-1": [{"num": 9, "type": "Feature", "title": "Shared sign-in for HomeTax and ToI Admin"}], "AP-027-1": [{"num": 10, "type": "Update", "title": "Redesigned tax service workflow screens"}], "AP-039-1": [{"num": 4, "type": "Feature", "title": "Certificate request form"}, {"num": 5, "type": "Feature", "title": "Certificate PDF with a QR code"}, {"num": 6, "type": "Update", "title": "Print button caption"}, {"num": 7, "type": "Update", "title": "Cancel button caption"}, {"num": 8, "type": "Update", "title": "Certificate title (KH)"}], "AP-040-1": [{"num": 1, "type": "Feature", "title": "Printed receipt layout"}, {"num": 2, "type": "Feature", "title": "Bank reconciliation report"}, {"num": 3, "type": "Update", "title": "Card payment receipt wording (KH)"}, {"num": 4, "type": "Update", "title": "Receipt footer (KH)"}], "AP-028-1": [{"num": 5, "type": "Feature", "title": "Pay by KHQR at the counter"}, {"num": 6, "type": "Feature", "title": "Pay by KHQR online"}], "AP-028-2": [{"num": 1, "type": "Feature", "title": "Shared KHQR payment API"}], "AP-031-1": [{"num": 1, "type": "Feature", "title": "Staff records: add and edit"}, {"num": 2, "type": "Feature", "title": "Leave requests and balance"}, {"num": 3, "type": "Feature", "title": "Payroll inputs"}, {"num": 4, "type": "Update", "title": "Leave type names (KH)"}], "AP-041-1": [{"num": 1, "type": "Feature", "title": "Admin user list"}, {"num": 2, "type": "Feature", "title": "Admin audit log"}], "AP-033-2": [{"num": 3, "type": "Feature", "title": "Sign in with the shared HomeTax account"}], "AP-036-1": [{"num": 1, "type": "Feature", "title": "Officer sign-in"}, {"num": 2, "type": "Feature", "title": "Certificate approval"}, {"num": 3, "type": "Feature", "title": "Certificate printing"}]}, "items": {"FQA03-2026-029": ["AP-026-1", [1, 2], {}], "FQA03-2026-030": ["AP-026-1", [3, 1], {"1": "Regression check after Beta 1"}], "FQA04-2026-033": ["AP-026-1", [5, 6], {}], "FQA03-2026-034": ["AP-026-1", [4], {}], "FQA03-2026-027": ["UP-012-1", [7, 8], {}], "FQA04-2026-037": ["UP-012-1", [9], {}], "FQA03-2026-046": ["AP-042-1", [10, 11, 12, 13], {}], "FQA04-2026-048": ["AP-042-1", [14], {}], "FQA03-2026-049": ["AP-035-1", [1, 2], {}], "FQA04-2026-050": ["AP-035-1", [3], {}], "FQA04-2026-047": ["AP-038-1", [8], {}], "FQA03-2026-041": ["AP-038-1", [4, 5], {}], "FQA03-2026-036": ["AP-038-1", [6, 7], {}], "FQA04-2026-039": ["AP-039-1", [8], {}], "FQA04-2026-044": ["AP-039-1", [6, 7], {}], "FQA03-2026-035": ["AP-039-1", [4, 5], {}], "FQA03-2026-024": ["AP-040-1", [1, 2], {}], "FQA04-2026-038": ["AP-040-1", [3], {}], "FQA04-2026-042": ["AP-040-1", [4], {}], "FQA03-2026-045": ["AP-031-1", [1], {}], "FQA03-2026-031": ["AP-031-1", [1, 2, 3], {}], "FQA04-2026-040": ["AP-031-1", [4], {}], "FQA03-2026-043": ["AP-041-1", [1, 2], {}]}, "ap035": {"id": "AP-035-1", "team": "Development", "project": "GDT HomeTax / Cambodia Tax Administration System (Web)", "version": "v2.0", "scope": "Online filing and payment for taxpayers", "size": "Large", "effort": "5", "effortUnit": "months", "deliverable": "HomeTax (Web) v2.0 on production", "charter": "Not required", "status": "Approved", "by": "Developer Leader", "submittedOn": "2026-03-03", "finalizedOn": "2026-03-05", "finalizedBy": "Project Manager", "features": [{"num": 1, "type": "Feature", "title": "Online filing"}, {"num": 2, "type": "Feature", "title": "Payment"}, {"num": 3, "type": "Update", "title": "Wording of the payment history labels (KH)"}]}};
  const tickets = [...db.actions, ...db.unplanned];
  const ap035 = tickets.find((t) => t.id === "AP-035");
  if (ap035 && !(ap035.inits || []).length) ap035.inits = [structuredClone(FI.ap035)];
  for (const t of tickets) for (const ini of t.inits || []) if (FI.feats[ini.id]) ini.features = structuredClone(FI.feats[ini.id]);
  tickets.find((t) => t.id === "AP-028")?.inits?.find((x) => x.id === "AP-028-1")?.tasks?.forEach((k) => { if (Number(k.feature) === 4) k.feature = 5; });
  for (const [rid, [iniId, nums, descs]] of Object.entries(FI.items)) {
    const r = db.qaRequests.find((x) => x.id === rid), t = r && findTicket(r.ticket), ini = t?.inits?.find((x) => x.id === iniId);
    if (!r || !ini) continue;
    const moved = {};
    r.items.forEach((i, n) => {
      const f = ini.features.find((x) => x.num === nums[n]);
      if (!f || i.feature) return;
      const ref = featRef({ ...f, project: ini.project }), old = i.id;
      const tasks = db.tasks.filter((k) => k.ticket === t.id && k.unit === "Development" && (k.featureInit || k.init) === ini.id && Number(k.feature) === f.num).map((k) => k.id);
      Object.assign(i, { id: ref, name: f.title, desc: descs[n] || i.desc || "", feature: { ref, num: f.num, init: ini.id, type: f.type }, tasks });
      moved[old] = ref;
    });
    const to = (id) => moved[id] || id;
    (r.report?.items || []).forEach((x) => { const i = r.items.find((y) => y.id === to(x.id)); x.id = to(x.id); if (i) Object.assign(x, { name: i.name, feature: i.feature, tasks: i.tasks }); });
    (r.report?.paper?.items || []).forEach((x) => (x.id = to(x.id)));
    for (const k of db.tasks) {
      if (k.qaRequest === rid && moved[k.qaItem]) { const i = r.items.find((y) => y.id === moved[k.qaItem]); Object.assign(k, { qaItem: i.id, title: `Test ${i.name} · ${i.id} · ${rid}` }); }
      if (k.testFor && k.testFor.startsWith(rid + "|") && moved[k.testFor.split("|")[1]]) k.testFor = `${rid}|${moved[k.testFor.split("|")[1]]}`;
    }
  }
  const t031 = tickets.find((t) => t.id === "AP-031"), k004 = db.tasks.find((k) => k.id === "TSK-004");
  if (k004 && !k004.ticket) k004.ticket = "AP-031";
  if (t031 && !(t031.assign || []).some((a) => a.team === "Business Analyst")) t031.assign.unshift({ team: "Business Analyst", status: "Done", leader: "Officer B", members: [], main: "", doneOn: "2026-11-28" });
}
// QA starts only with an FQA request the PM approved: a QA assignment open for pick-up with no such request goes back to Waiting.
if (!db.qaWaitsForRequest) {
  db.qaWaitsForRequest = true;
  for (const t of [...db.actions, ...db.unplanned]) {
    const a = (t.assign || []).find((x) => x.team === QA_TEAM);
    if (a && a.status === "Open" && !db.qaRequests.some((r) => r.ticket === t.id && qaArrived(r))) a.status = "Waiting";
  }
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
// Initiation & Planning → Assign Teams (19 Dec 2026): the PM assigns teams and each chief picks up there, not on the boards.
if (!db.assignTeamsMenu) {
  db.assignTeamsMenu = true;
  for (const r of ["pm", "coord", "director", "deputy", DEPUTY_ROLE, ...CHIEF_ROLES]) if (db.menuAccess[r] && !db.menuAccess[r].includes("assign")) db.menuAccess[r].push("assign");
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
// DBR001s already assigned or done get their Database task and count as the team's pick-up (user, 19 Dec 2026).
if (!db.dbrLinked) { db.dbrLinked = true; for (const r of db.dbRequests) if (["Assigned", "Done"].includes(r.status) && r.officer && !dbrTaskOf(r)) dbrLink(r, true); }
// Every request the QA Leader already approved gets its QA tasks, one per item under test (syncQaTasks, workflows.js).
if (!db.qaItemTasks) { db.qaItemTasks = true; db.qaRequests.forEach(syncQaTasks); }
qa = db.qaRequests[0]; // the saved requests replace the samples
seedMeetings();
// Each ticket lists its teams in the SDLC team order.
for (const t of [...db.actions, ...db.unplanned]) (t.assign || []).sort((a, b) => Object.keys(TEAMS).indexOf(a.team) - Object.keys(TEAMS).indexOf(b.team));
syncActAs();
go("dashboard");
