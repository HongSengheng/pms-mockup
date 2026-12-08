// Data-driven registers and pages. All records are fictional and saved in this browser (see app.js).

const UNITS = { ba: "Business Analyst", db: "Database Management", dev: "Development", qa: "Quality Assurance", security: "Security Assurance", training: "Training", media: "Media", instruction: "Instruction", deployment: "Deployment", pm: "Project Management" };
const TASK_STATUS = ["Not Started", "In Progress", "Completed", "Delayed", "Blocked"];
const HEALTH = ["On Track", "At Risk", "Critical", "Not Assessed"];
const LIFECYCLE = ["Planning", "In Progress", "On Hold", "Completed", "Closed"];

const db = {
  projects: [
    { id: "SYS-001", name: "GRS", bureau: "R&DB", pm: "PM A", health: "At Risk", lifecycle: "In Progress" },
    { id: "SYS-002", name: "e-Tax", bureau: "R&DB", pm: "PM B", health: "On Track", lifecycle: "In Progress" },
    { id: "SYS-003", name: "CTAS", bureau: "R&DB", pm: "PM C", health: "On Track", lifecycle: "Closed" },
    { id: "SYS-004", name: "ABC", bureau: "R&DB", pm: "PM A", health: "On Track", lifecycle: "In Progress" },
  ],
  versions: [
    { id: "VER-001", project: "GRS", version: "v1.3.3", start: "2026-09-01", target: "2026-12-31", status: "In Progress", progress: 65 },
    { id: "VER-002", project: "e-Tax", version: "v2.1", start: "2026-09-15", target: "2026-12-30", status: "In Progress", progress: 82 },
    { id: "VER-003", project: "CTAS", version: "v1.7", start: "2026-06-01", target: "2026-11-30", status: "Closed", progress: 100 },
    { id: "VER-004", project: "ABC", version: "v1.0.0", start: "2026-10-01", target: "2026-12-30", status: "In Progress", progress: 70 },
  ],
  actions: [
    { id: "AP-026", title: "Improve GRS reporting", priority: "High", bureau: "R&DB", target: "2027-01-20", status: "Approved", outcome: "Accurate reports" },
    { id: "AP-027", title: "Review tax service workflow", priority: "Medium", bureau: "R&DB", target: "2027-02-05", status: "Draft", outcome: "" },
  ],
  unplanned: [{ id: "UP-011", title: "Urgent security patch", requester: "ITIB", reason: "Security issue", decision: "Pending Director", impact: "Reported security exposure" }],
  charters: [{ id: "CH-014", version: "GRS v1.3.3", pm: "PM A", objective: "Tax reporting enhancements", target: "2026-12-31", status: "Pending Approval", file: "" }],
  documents: [
    { id: "DOC-101", version: "GRS v1.3.3", type: "Business Requirement", owner: "Officer C", due: "2026-12-12", status: "Reviewed", link: "" },
    { id: "DOC-102", version: "GRS v1.3.3", type: "Test Report", owner: "QA Tester A", due: "2026-12-20", status: "Pending Review", link: "" },
  ],
  risks: [{ id: "RSK-001", version: "GRS v1.3.3", title: "Open regression defects", severity: "High", owner: "R&DB Lead", status: "Open" }],
  signoffs: [{ id: "SO-026", version: "CTAS v1.7", preparedBy: "PM C", approver: "IT Director", date: "", openItems: 1, status: "Pending Sign-off" }],
  tasks: [
    { id: "TSK-001", unit: "Development", version: "GRS v1.3.3", title: "API implementation", owner: "Officer A", due: "2026-12-18", status: "In Progress", label: "Feature" },
    { id: "TSK-002", unit: "Development", version: "GRS v1.3.3", title: "Code review", owner: "Officer A", due: "2026-12-05", status: "Delayed", label: "" },
    { id: "TSK-003", unit: "Quality Assurance", version: "GRS v1.3.3", title: "Regression testing", owner: "QA Tester A", due: "2026-12-20", status: "Not Started", label: "" },
    { id: "TSK-004", unit: "Business Analyst", version: "ABC v1.0.0", title: "User profile requirements", owner: "Officer C", due: "2026-12-01", status: "Completed", label: "" },
  ],
  labels: [{ id: "LBL-001", unit: "Development", name: "Feature" }, { id: "LBL-002", unit: "Development", name: "Bug" }],
  settings: { period: "Monthly", timezone: "Asia/Phnom_Penh", gitlab: "Enabled", jenkins: "Enabled" },
};
const ui = { project: "SYS-001", version: "VER-001", tab: {}, group: "bureau" };

const versionNames = () => db.versions.map((v) => `${v.project} ${v.version}`);
const officerNames = () => officers.filter((o) => o.active).map((o) => o.name);

// Field: [key, label, type or list of choices, optional?]
const REG = {
  projects: { prefix: "SYS", title: "Project", fields: [["name", "Project name"], ["bureau", "Lead bureau", () => BUREAUS], ["pm", "Project Manager"], ["health", "Health", HEALTH], ["lifecycle", "Lifecycle", LIFECYCLE]] },
  versions: { prefix: "VER", title: "Version", fields: [["project", "Project", () => db.projects.map((p) => p.name)], ["version", "Version"], ["start", "Start date", "date"], ["target", "Target date", "date"], ["status", "Status", LIFECYCLE], ["progress", "Progress %", "number"]] },
  actions: { prefix: "AP", title: "Action", fields: [["title", "Action title"], ["priority", "Priority", ["High", "Medium", "Low"]], ["bureau", "Responsible bureau", () => BUREAUS], ["target", "Target date", "date"], ["status", "Status", ["Draft", "Approved", "In BA", "In Progress", "Completed", "On Hold"]], ["outcome", "Expected outcome", "textarea", true]] },
  unplanned: { prefix: "UP", title: "Request", fields: [["title", "Request title"], ["requester", "Requesting unit"], ["reason", "Reason", ["Security issue", "Regulatory change", "Production incident", "Other"]], ["decision", "Decision", ["Pending Director", "Approved", "Rejected", "Deferred"]], ["impact", "Impact / justification", "textarea"]] },
  charters: { prefix: "CH", title: "Charter", fields: [["version", "Project / Version", versionNames], ["pm", "Project Manager"], ["objective", "Objective and scope", "textarea"], ["target", "Target completion", "date"], ["status", "Approval status", ["Draft", "Submitted for Approval", "Pending Approval", "Approved by Management", "Returned for Revision"]], ["file", "Signed copy (file name)", "text", true]] },
  documents: { prefix: "DOC", title: "Document", fields: [["version", "Project / Version", versionNames], ["type", "Document type", ["Business Requirement", "Test Report", "User Manual", "Release Note"]], ["owner", "Responsible officer", officerNames], ["due", "Due date", "date"], ["status", "Review status", ["Missing", "Pending Review", "Reviewed"]], ["link", "Document link", "text", true]] },
  risks: { prefix: "RSK", title: "Risk", fields: [["version", "Project / Version", versionNames], ["title", "Risk or issue"], ["severity", "Severity", ["High", "Medium", "Low"]], ["owner", "Owner"], ["status", "Status", ["Open", "Monitoring", "Closed"]]] },
  signoffs: { prefix: "SO", title: "Sign-off", fields: [["version", "Project / Version", versionNames], ["preparedBy", "Prepared by"], ["approver", "Final approver"], ["date", "Sign-off date", "date", true], ["openItems", "Open items", "number"], ["status", "Status", ["Draft", "Pending Sign-off", "Signed Off"]]] },
  tasks: { prefix: "TSK", title: "Task", fields: [["unit", "Work unit", Object.values(UNITS)], ["version", "Project / Version", versionNames], ["title", "Task"], ["owner", "Owner", officerNames], ["due", "Due date", "date"], ["status", "Status", TASK_STATUS], ["label", "Label", () => ["", ...db.labels.map((l) => l.name)], true]] },
  labels: { prefix: "LBL", title: "Label", fields: [["unit", "Work unit", Object.values(UNITS)], ["name", "Label name"]] },
};

const canManage = () => role === "admin" || role === "pm";
const today = () => new Date().toISOString().slice(0, 10);
const isOverdue = (t) => t.status !== "Completed" && t.due < today();
const show = (key, value) => {
  if (value === "" || value === undefined) return "—";
  if (["status", "health", "lifecycle", "decision"].includes(key)) {
    const color = /Critical|Blocked|Rejected|Missing/.test(value) ? "red" : /Risk|Pending|Delayed|Returned/.test(value) ? "amber" : /On Track|Approved|Completed|Reviewed|Signed/.test(value) ? "green" : "";
    return pill(esc(value), color);
  }
  return key === "progress" ? `<div class="bar"><i style="width:${Number(value)}%"></i></div>${Number(value)}%` : esc(value);
};

/* ---------- Register: list, search, add, edit, delete, export ---------- */
const exportButton = `<button class="btn" onclick="exportCsv(this)">Export CSV</button>`;
const searchBox = `<div class="filters"><input placeholder="Search…" oninput="searchRows(this)"></div>`;
const exportPanel = (title, body, controls = "") => `<section class="panel"><div class="panelhead"><h3>${title}</h3><div>${controls} ${exportButton}</div></div>${body}</section>`;

function register(name, { filter, preset = {}, title, extra } = {}) {
  const reg = REG[name];
  const columns = reg.fields.filter((f) => f[2] !== "textarea");
  const rows = db[name].filter(filter || (() => true)).map((r) => [
    r.id,
    ...columns.map((f) => show(f[0], r[f[0]])),
    (extra ? extra(r) + " " : "") + (canManage() ? `<a class="link" onclick="openForm('${name}','${r.id}')">Edit</a> · <a class="link" onclick="removeRecord('${name}','${r.id}')">Delete</a>` : ""),
  ]);
  const add = canManage() ? `<button class="btn primary" onclick="openForm('${name}','',${esc(JSON.stringify(preset))})">＋ Add ${reg.title}</button>` : "";
  return exportPanel(title || reg.title + " Register", searchBox + sampleRows([["ID", ...columns.map((f) => f[1]), ""], ...rows]), add);
}
function searchRows(input) {
  const text = input.value.toLowerCase();
  input.closest("section").querySelectorAll("tbody tr").forEach((tr) => (tr.hidden = !tr.textContent.toLowerCase().includes(text)));
}
function exportCsv(el) {
  const cell = (c) => {
    let text = c.textContent.trim();
    if (/^[=+\-@]/.test(text)) text = "'" + text; // stop spreadsheets running it as a formula
    return `"${text.replace(/"/g, '""')}"`;
  };
  const lines = [...el.closest("section").querySelectorAll("tr")].filter((tr) => !tr.hidden).map((tr) => [...tr.children].map(cell).join(","));
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv" }));
  link.download = currentPage + ".csv";
  link.click();
}
function openForm(name, id, preset = {}) {
  const reg = REG[name];
  const record = db[name].find((r) => r.id === id) || preset;
  const control = ([key, , type = "text", optional]) => {
    const value = record[key] ?? "";
    const attrs = `name="${key}" ${optional ? "" : "required"}`;
    const list = typeof type === "function" ? type() : Array.isArray(type) ? type : null;
    if (list) {
      const all = value && !list.includes(value) ? [value, ...list] : list;
      return `<select ${attrs}>${all.map((o) => `<option value="${esc(o)}" ${o === value ? "selected" : ""}>${esc(o) || "—"}</option>`).join("")}</select>`;
    }
    if (type === "textarea") return `<textarea rows="3" ${attrs}>${esc(value)}</textarea>`;
    const limits = type === "number" ? `min="0" max="${key === "progress" ? 100 : 999}"` : "";
    return `<input type="${type}" ${limits} value="${esc(value)}" ${attrs}>`;
  };
  const dialog = document.getElementById("dialog");
  dialog.innerHTML = `<form onsubmit="saveForm(event,'${name}','${id}')"><h3>${id ? "Edit" : "Add"} ${reg.title}</h3><div class="formgrid">${reg.fields.map((f) => `<div class="field"><label>${f[1]}</label>${control(f)}</div>`).join("")}</div><button class="btn primary">Save</button> <button type="button" class="btn" onclick="this.closest('dialog').close()">Cancel</button></form>`;
  dialog.showModal();
}
const isUsed = (v) => ["charters", "documents", "risks", "signoffs", "tasks"].some((n) => db[n].some((r) => r.version === `${v.project} ${v.version}`));
// Returns a message when saving would duplicate a record or break a link between registers.
function problem(name, record, id) {
  const others = db[name].filter((r) => r.id !== id);
  const old = db[name].find((r) => r.id === id);
  if (name === "projects") {
    if (others.some((r) => r.name.toLowerCase() === record.name.toLowerCase())) return "A project with this name already exists.";
    if (old && old.name !== record.name && db.versions.some((v) => v.project === old.name)) return "This project has versions, so its name cannot change.";
  }
  if (name === "versions") {
    if (others.some((r) => r.project === record.project && r.version === record.version)) return "This project already has that version.";
    if (old && (old.project !== record.project || old.version !== record.version) && isUsed(old)) return "Other records use this version, so its name cannot change.";
  }
  return "";
}
function saveForm(event, name, id) {
  event.preventDefault();
  const record = Object.fromEntries([...new FormData(event.target)].map(([k, v]) => [k, v.trim()]));
  if (REG[name].fields.some((f) => !f[3] && !record[f[0]])) return alert("Fill in all required fields.");
  const message = problem(name, record, id);
  if (message) return alert(message);
  if (id) Object.assign(db[name].find((r) => r.id === id), record);
  else {
    const next = Math.max(0, ...db[name].map((r) => Number(r.id.split("-")[1]))) + 1;
    id = `${REG[name].prefix}-${String(next).padStart(3, "0")}`;
    db[name].push({ id, ...record });
  }
  document.getElementById("dialog").close();
  logAdmin(`Saved ${REG[name].title} ${id}`, currentPage);
}
function removeRecord(name, id) {
  const record = db[name].find((r) => r.id === id);
  if (name === "projects" && db.versions.some((v) => v.project === record.name)) return alert("Delete this project's versions first.");
  if (name === "versions" && isUsed(record)) return alert("Delete the tasks, documents and other records of this version first.");
  if (!confirm(`Delete ${id}?`)) return;
  db[name].splice(db[name].indexOf(record), 1);
  logAdmin(`Deleted ${REG[name].title} ${id}`, currentPage);
}

/* ---------- Tabs and navigation between records ---------- */
function tabs(key, names) {
  const active = names.includes(ui.tab[key]) ? ui.tab[key] : names[0];
  return [active, `<div class="tabs">${names.map((n) => `<button class="${n === active ? "active" : ""}" onclick="showTab('${key}','${n}')">${n}</button>`).join("")}</div>`];
}
function showTab(key, name) {
  ui.tab[key] = name;
  go(currentPage);
}
function openProject(id) {
  ui.project = id;
  go("workspace");
}
function openVersion(id) {
  ui.version = id;
  go("versiondetail");
}
const projectLink = (p) => `<a class="link" onclick="openProject('${p.id}')">Open</a> ·`;
const versionLink = (v) => `<a class="link" onclick="openVersion('${v.id}')">Open</a> ·`;
function startBa(id) {
  db.actions.find((a) => a.id === id).status = "In BA";
  logAdmin(`Initiated BA for ${id}`, "action");
}

/* ---------- Pages ---------- */
const timeSection = (title, entries) =>
  exportPanel(title, sampleRows([["Date", "Officer", "Task", "Hours", "Status"], ...entries.map((t) => [t[0], esc(t[4]), esc(t[1]), t[2], status(t[3])])]));

function workPage(unit) {
  const mine = db.tasks.filter((t) => t.unit === unit);
  const [tab, bar] = tabs(unit, ["Project List", "Task List", "Label List", "Timesheet"]);
  let body;
  if (tab === "Task List") body = register("tasks", { filter: (t) => t.unit === unit, preset: { unit }, title: unit + " tasks" });
  else if (tab === "Label List") body = register("labels", { filter: (l) => l.unit === unit, preset: { unit }, title: unit + " labels" });
  else if (tab === "Timesheet") body = timeSection(unit + " timesheet", timesheet.filter((t) => mine.some((m) => `${m.version} · ${m.title}` === t[1])));
  else {
    const rows = [...new Set(mine.map((t) => t.version))].map((name) => {
      const list = mine.filter((t) => t.version === name);
      const done = list.filter((t) => t.status === "Completed").length;
      return [esc(name), list.length - done, show("progress", Math.round((done / list.length) * 100))];
    });
    body = panel("Projects assigned to " + unit, sampleRows([["Project / Version", "Open tasks", "Progress"], ...rows]));
  }
  return head(unit, "Assignments, deliverables, labels and time for this work unit.") +
    `<div class="cards">${metric("Tasks", mine.length, "All statuses")}${metric("Open", mine.filter((t) => t.status !== "Completed").length, "Needs follow-up")}${metric("Overdue", mine.filter(isOverdue).length, "Past due date")}${metric("Blocked", mine.filter((t) => t.status === "Blocked").length, "Needs action")}</div>` + bar + body;
}

function workspacePage() {
  const p = db.projects.find((x) => x.id === ui.project) || db.projects[0];
  if (!p) return head("Project Detail", "Add a project under Project &amp; Version first.");
  const mine = (r) => r.version.startsWith(p.name + " ");
  return head("Project Detail · " + esc(p.name), "Shared information and all versions of this project.") +
    `<div class="filters"><select onchange="openProject(this.value)">${db.projects.map((x) => `<option value="${x.id}" ${x === p ? "selected" : ""}>${esc(x.name)}</option>`).join("")}</select>${canManage() ? button("Edit project", `openForm('projects','${p.id}')`) : ""}</div>` +
    `<div class="cards">${metric("Lead bureau", esc(p.bureau), p.id)}${metric("Project Manager", esc(p.pm), "Coordinator")}${metric("Lifecycle", show("lifecycle", p.lifecycle), "Project")}${metric("Health", show("health", p.health), "Separate from lifecycle")}</div>` +
    register("versions", { filter: (v) => v.project === p.name, preset: { project: p.name }, extra: versionLink }) +
    register("risks", { filter: mine }) + register("documents", { filter: mine });
}

function versionPage() {
  const v = db.versions.find((x) => x.id === ui.version) || db.versions[0];
  if (!v) return head("Version Detail", "Add a version first.");
  const name = `${v.project} ${v.version}`;
  const mine = (r) => r.version === name;
  const [tab, bar] = tabs("version", ["Overview", "Tasks", "Timesheets", "Delivery", "Risks & Documents", "Audit History"]);
  const link = (page, text) => `<a class="link" onclick="go('${page}')">${text}</a>`;
  const content = {
    Overview: () => `<div class="cards">${metric("Status", show("status", v.status), "Version lifecycle")}${metric("Progress", Number(v.progress) + "%", "Recorded value")}${metric("Target", esc(v.target), "Started " + esc(v.start))}${metric("Open tasks", db.tasks.filter((t) => mine(t) && t.status !== "Completed").length, "All work units")}</div>` + register("charters", { filter: mine, preset: { version: name } }),
    Tasks: () => register("tasks", { filter: mine, preset: { version: name } }),
    Timesheets: () => timeSection("Time recorded", timesheet.filter((t) => t[1].startsWith(name + " "))),
    Delivery: () => panel("Delivery screens", `<p>${link("sdlc", "SDLC Workflow")} and ${link("assignment", "Member Assignment")} use the GRS v1.3.3 sample. ${link("qarequest", "QA Request &amp; UAT")} and ${link("jenkins", "Jenkins Build &amp; Deploy")} use the ABC sample.</p>`),
    "Risks & Documents": () => register("risks", { filter: mine, preset: { version: name } }) + register("documents", { filter: mine, preset: { version: name } }),
    "Audit History": () => panel("Audit history (all records)", auditTable()),
  };
  return head("Version Detail · " + esc(name), "Parent project: " + esc(v.project)) + bar + content[tab]();
}

function dashboardPage() {
  const count = (list, test) => list.filter(test).length;
  const open = db.versions.filter((v) => v.status !== "Closed");
  return head("Department Dashboard", "Calculated from the records in this mockup.") +
    `<div class="cards">${metric("Projects", db.projects.length, "Counted once")}${metric("Queue items", db.actions.length + db.unplanned.length, `${db.actions.length} planned · ${db.unplanned.length} unplanned`)}${metric("Open versions", open.length, "Not closed")}${metric("At risk / critical", count(db.projects, (p) => /Risk|Critical/.test(p.health)), "Needs attention")}</div>` +
    `<div class="grid2">${panel("Delivery watchlist", sampleRows([["Project / Version", "Progress", "Health", ""], ...open.map((v) => [esc(`${v.project} ${v.version}`), show("progress", v.progress), show("health", db.projects.find((p) => p.name === v.project)?.health), `<a class="link" onclick="openVersion('${v.id}')">Open</a>`])]))}` +
    panel("Decisions and exceptions", sampleRows([["Item", "Count"], ["Charters awaiting approval", count(db.charters, (c) => /Pending|Submitted/.test(c.status))], ["Unplanned requests awaiting decision", count(db.unplanned, (u) => u.decision === "Pending Director")], ["Overdue tasks", count(db.tasks, isOverdue)], ["Open risks", count(db.risks, (r) => r.status !== "Closed")], ["Sign-offs pending", count(db.signoffs, (s) => s.status === "Pending Sign-off")]])) + `</div>`;
}

const GROUPS = { bureau: "Bureau", unit: "Work unit", version: "Project / Version", owner: "Officer" };
function managementPage() {
  const key = (t) => (ui.group === "bureau" ? officers.find((o) => o.name === t.owner)?.bureau || "Unassigned" : t[ui.group]);
  const rows = [...new Set(db.tasks.map(key))].map((group) => {
    const list = db.tasks.filter((t) => key(t) === group);
    const done = list.filter((t) => t.status === "Completed").length;
    return [esc(group), list.length, done, list.filter(isOverdue).length, Math.round((done / list.length) * 100) + "%"];
  });
  const picker = `<select onchange="ui.group=this.value;go('managementreport')">${Object.entries(GROUPS).map(([k, label]) => `<option value="${k}" ${k === ui.group ? "selected" : ""}>Group by: ${label}</option>`).join("")}</select>`;
  return head("Report for Management", "Task delivery grouped as you choose.") +
    exportPanel("Management summary", sampleRows([[GROUPS[ui.group], "Tasks", "Completed", "Overdue", "Completion"], ...rows]), picker);
}

// Totals of timesheet hours per officer or per task.
function timeReport(title, label, column) {
  const rows = [...new Set(timesheet.map((t) => t[column]))].map((group) => {
    const hours = (s) => timesheet.filter((t) => t[column] === group && t[3] === s).reduce((sum, t) => sum + t[2], 0);
    return [esc(group), hours("Approved") + "h", hours("Submitted") + "h"];
  });
  return head(title, "Calculated from timesheet entries.") + exportPanel(title, searchBox + sampleRows([[label, "Approved", "Pending"], ...rows]));
}

function adminReport() {
  return head("Report for Admin", "Data-quality checks.") + exportPanel("Exceptions", sampleRows([["Check", "Records"],
    ["Inactive accounts", officers.filter((o) => !o.active).length],
    ["Tasks owned by no active officer", db.tasks.filter((t) => !officerNames().includes(t.owner)).length],
    ["Overdue tasks", db.tasks.filter(isOverdue).length],
    ["Versions without a charter", versionNames().filter((n) => !db.charters.some((c) => c.version === n)).length]]));
}

function settingsForm() {
  const select = (key, label, list) => `<div class="field"><label>${label}</label><select ${role === "admin" ? "" : "disabled"} onchange="db.settings.${key}=this.value;logAdmin('Changed setting ${key} to '+this.value,'systemsettings')">${options(list, db.settings[key])}</select></div>`;
  return head("System Settings", "Changes are saved immediately.") +
    panel("General configuration", `<div class="formgrid">${select("period", "Default reporting period", ["Monthly", "Weekly", "Quarterly"])}${select("timezone", "Timezone", ["Asia/Phnom_Penh", "UTC"])}${select("gitlab", "GitLab integration", ["Enabled", "Disabled"])}${select("jenkins", "Jenkins integration", ["Enabled", "Disabled"])}</div>${role === "admin" ? button("Reset all demo data", "resetData()") : ""}`);
}

const pages = {
  dashboard: dashboardPage,
  action: () => head("Action Plan", "Planned DICT work before BA and delivery.") + register("actions", { extra: (r) => (canManage() && r.status === "Approved" ? `<a class="link" onclick="startBa('${r.id}')">Initiate BA</a> ·` : "") }),
  unplanned: () => head("Unplanned Requests", "Urgent or new work outside the Action Plan.") + register("unplanned"),
  charter: () => head("Project Charter", "Draft, submit and track approval. Fields are pending confirmation against the DICT template.") + register("charters"),
  projectversion: () => head("Project &amp; Version", "Master project and version records.") + register("projects", { extra: projectLink }) + register("versions", { extra: versionLink }),
  workspace: workspacePage,
  versiondetail: versionPage,
  documents: () => head("Document Tracking", "Required documents, reviews and due dates.") + register("documents"),
  closure: () => head("Project Closure", "Versions awaiting acceptance and formal closure.") + register("signoffs"),
  signoff: () => head("Project Sign-off", "Record acceptance. Fields are pending confirmation against the DICT template.") + register("signoffs"),
  memberreport: () => timeReport("Member Timesheet", "Officer", 4),
  projectreport: () => timeReport("Project Timesheet", "Project / Task", 1),
  adminreport: adminReport,
  managementreport: managementPage,
  versionreport: () => head("Project Version Report", "Schedule, status and progress of every version.") + register("versions", { extra: versionLink }),
  systemsettings: settingsForm,
  ...Object.fromEntries(Object.entries(UNITS).map(([key, unit]) => [key, () => workPage(unit)])),
};
