// Data-driven registers and pages. All records are fictional and saved in this browser (see app.js).

const UNITS = { ba: "Business Analyst", db: "Database Management", dev: "Development", qa: "Quality Assurance", security: "Security Assurance", training: "Training", media: "Media", instruction: "Instruction", deployment: "Deployment", pm: "Project Management" };
const TASK_STATUS = ["Not Started", "In Progress", "Completed", "Delayed", "Blocked"];
const HEALTH = ["On Track", "At Risk", "Critical", "Not Assessed"];
const LIFECYCLE = ["Planning", "In Progress", "On Hold", "Completed", "Closed"];

const DEPUTY_DIRECTORS = ["DD. Sout Saret", "DD. Hak Pagna", "DD. Vanrin"];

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
    { id: "VER-005", project: "GRS", version: "v1.3.4", start: "2026-12-06", target: "2026-12-31", status: "In Progress", progress: 40 },
  ],
  actions: [
    { id: "AP-026", title: "Improve GRS reporting", priority: "High", bureau: "R&DB, QAB", dd: "DD. Sout Saret (P), DD. Vanrin", target: "2027-01-20", status: "In Progress", outcome: "Accurate reports", projects: ["GRS v1.3.3"],
      inits: [{ id: "AP-026-1", team: "Development", project: "GRS", version: "v1.3.3", scope: "Improve the accuracy of GRS reports", dimension: "Medium · about 3 weeks", deliverable: "Updated reports and test note", charter: "Required", charterId: "CH-014", status: "Approved", by: "Developer Leader" }],
      assign: [{ team: "Business Analyst", status: "Done", leader: "", members: ["Officer B"] }, { team: "Development", status: "In Progress", leader: "Officer A", members: ["Officer D"] }],
      history: [
        { at: "2 Nov 2026, 09:10", by: "Project Manager", event: "Registered", detail: "Responsible: R&DB, QAB" },
        { at: "4 Nov 2026, 14:00", by: "Project Manager", event: "Status changed", detail: "Draft → Approved" },
        { at: "5 Nov 2026, 08:45", by: "Project Manager", event: "Assigned to Business Analyst", detail: "Starts now — waiting for chief pick-up" },
        { at: "5 Nov 2026, 08:45", by: "Project Manager", event: "Assigned to Development", detail: "Waits until the PM starts it" },
        { at: "6 Nov 2026, 09:30", by: "Bureau Chief", event: "Business Analyst: picked up", detail: "Members: Officer B" },
        { at: "25 Nov 2026, 16:20", by: "Team Member", event: "Business Analyst: completed", detail: "" },
        { at: "26 Nov 2026, 10:05", by: "Project Manager", event: "Development started", detail: "Waiting for chief pick-up" },
        { at: "26 Nov 2026, 13:40", by: "Bureau Chief", event: "Development: picked up", detail: "Leader: Officer A · Members: Officer D" },
        { at: "27 Nov 2026, 10:00", by: "Developer Leader", event: "Development: project initialization drafted", detail: "1 project sent to the PM to finalize" },
        { at: "28 Nov 2026, 11:00", by: "Project Manager", event: "PM finalized project initialization", detail: "GRS v1.3.3" },
        { at: "30 Nov 2026, 09:00", by: "Developer Leader", event: "Development: work started", detail: "" },
      ] },
    { id: "AP-027", title: "Review tax service workflow", priority: "Medium", bureau: "R&DB", dd: "DD. Hak Pagna", target: "2027-02-05", status: "In Progress", outcome: "Agreed e-Tax workflow",
      assign: [{ team: "Business Analyst", status: "Open", leader: "", members: [] }, { team: "Development", status: "Waiting", leader: "", members: [] }],
      history: [
        { at: "10 Nov 2026, 11:30", by: "Project Manager", event: "Registered", detail: "Responsible: R&DB" },
        { at: "12 Nov 2026, 09:00", by: "Project Manager", event: "Status changed", detail: "Draft → Approved" },
        { at: "3 Dec 2026, 10:15", by: "Project Manager", event: "Assigned to Business Analyst", detail: "Starts now — waiting for chief pick-up" },
        { at: "3 Dec 2026, 10:15", by: "Project Manager", event: "Assigned to Development", detail: "Waits until the PM starts it" },
      ] },
  ],
  unplanned: [
    { id: "UP-011", title: "Urgent security patch", requester: "ITIB", bureau: "ITIB", dd: "", reason: "Security issue", decision: "Pending Director", impact: "Reported security exposure", history: [
      { at: "8 Dec 2026, 15:40", by: "Project Manager", event: "Registered", detail: "Request from ITIB" },
    ] },
    { id: "UP-012", title: "Fix login failure on GRS", requester: "R&DB", bureau: "R&DB", dd: "DD. Sout Saret (P)", reason: "Production incident", decision: "Approved", impact: "Officers cannot sign in",
      assign: [{ team: "Development", status: "Done", leader: "Officer A", members: ["Officer D"] }],
      inits: [{ id: "UP-012-1", team: "Development", project: "GRS", version: "v1.3.4", scope: "Fix the session timeout that blocks officer sign-in", dimension: "Small · about 3 working days", deliverable: "Hotfix release and test note", charter: "Not required", status: "Approved", by: "Developer Leader" }], projects: ["GRS v1.3.4"],
      history: [
        { at: "6 Dec 2026, 08:20", by: "Project Manager", event: "Registered", detail: "Request from R&DB" },
        { at: "6 Dec 2026, 09:05", by: "IT Director", event: "Decision changed", detail: "Pending Director → Approved" },
        { at: "6 Dec 2026, 09:30", by: "Project Manager", event: "Assigned to Development", detail: "Starts now — waiting for chief pick-up" },
        { at: "6 Dec 2026, 10:00", by: "Bureau Chief", event: "Development: picked up", detail: "Leader: Officer A · Members: Officer D" },
        { at: "6 Dec 2026, 10:10", by: "Developer Leader", event: "Development: project initialization drafted", detail: "1 project sent to the PM to finalize" },
        { at: "6 Dec 2026, 10:20", by: "Project Manager", event: "PM finalized project initialization", detail: "GRS v1.3.4" },
        { at: "6 Dec 2026, 10:30", by: "Developer Leader", event: "Development: work started", detail: "" },
        { at: "8 Dec 2026, 16:00", by: "Team Member", event: "Development: sent for leader review", detail: "" },
        { at: "8 Dec 2026, 17:10", by: "Developer Leader", event: "Development: leader review completed", detail: "" },
      ] },
  ],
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
  counters: {}, // last number issued per prefix, so a reference code is never reused after a delete
  settings: { period: "Monthly", timezone: "Asia/Phnom_Penh", gitlab: "Enabled", jenkins: "Enabled" },
};
const ui = { project: "SYS-001", version: "VER-001", tab: {}, group: "bureau" };

const versionNames = () => db.versions.map((v) => `${v.project} ${v.version}`);
const officerNames = () => officers.filter((o) => o.active).map((o) => o.name);

// Requesting units offered in the Unplanned Request form, by group. "" is the ungrouped external units.
const REQUEST_UNITS = () => ({ "": ["DAGA", "DSMT", "DLT"], Internal: BUREAUS }); // BUREAUS loads later, so read it on demand
const pickText = (box) => {
  const picked = [...box.querySelectorAll("input[type=checkbox]:checked")].map((c) => c.value);
  const other = box.querySelector(".other").value.trim();
  box.querySelector("summary").textContent = [...picked, ...(other ? [other] : [])].join(", ") || "Select…";
};
// Field: [key, label, type or list of choices, optional?]
const REG = {
  projects: { prefix: "SYS", title: "Project", fields: [["name", "Project name"], ["bureau", "Lead bureau", () => BUREAUS], ["pm", "Project Manager"], ["health", "Health", HEALTH], ["lifecycle", "Lifecycle", LIFECYCLE]] },
  versions: { prefix: "VER", title: "Version", fields: [["project", "Project", () => db.projects.map((p) => p.name)], ["version", "Version"], ["start", "Start date", "date"], ["target", "Target date", "date"], ["status", "Status", LIFECYCLE], ["progress", "Progress %", "number"]] },
  actions: { prefix: "AP", title: "Action", fields: [["title", "Action title"], ["priority", "Priority", ["High", "Medium", "Low"]], ["bureau", "Responsible bureau(s)", { multi: () => BUREAUS }], ["dd", "Deputy Director(s) — P = main focus", { dd: DEPUTY_DIRECTORS }, true], ["target", "Target date", "date"], ["status", "Status", ["Draft", "Approved", "In Progress", "Completed", "On Hold"]], ["outcome", "Expected outcome", "textarea", true]] },
  unplanned: { prefix: "UP", title: "Request", fields: [["title", "Request title"], ["dt", "DT (Document Tracker Number)", "text", true], ["requester", "Requesting unit", { pick: () => REQUEST_UNITS() }], ["bureau", "Responsible bureau(s)", { multi: () => BUREAUS }], ["dd", "Deputy Director(s) — P = main focus", { dd: DEPUTY_DIRECTORS }, true], ["reason","Reason", ["Security issue", "Regulatory change", "Production incident", "Other"]], ["decision", "Decision", ["Pending Director", "Approved", "Rejected", "Deferred"]], ["impact", "Impact / justification", "textarea"]]  },
  charters: { prefix: "CH", title: "Charter", fields: [["version", "Project / Version", versionNames], ["pm", "Project Manager"], ["objective", "Objective and scope", "textarea"], ["target", "Target completion", "date"], ["status", "Approval status", ["Draft", "Submitted for Approval", "Pending Approval", "Approved by Management", "Returned for Revision"]], ["file", "Signed copy (file name)", "text", true]] },
  documents: { prefix: "DOC", title: "Document", fields: [["version", "Project / Version", versionNames], ["type", "Document type", ["Business Requirement", "Test Report", "User Manual", "Release Note"]], ["owner", "Responsible officer", officerNames], ["due", "Due date", "date"], ["status", "Review status", ["Missing", "Pending Review", "Reviewed"]], ["link", "Document link", "text", true]] },
  risks: { prefix: "RSK", title: "Risk", fields: [["version", "Project / Version", versionNames], ["title", "Risk or issue"], ["severity", "Severity", ["High", "Medium", "Low"]], ["owner", "Owner"], ["status", "Status", ["Open", "Monitoring", "Closed"]]] },
  signoffs: { prefix: "SO", title: "Sign-off", fields: [["version", "Project / Version", versionNames], ["preparedBy", "Prepared by"], ["approver", "Final approver"], ["date", "Sign-off date", "date", true], ["openItems", "Open items", "number"], ["status", "Status", ["Draft", "Pending Sign-off", "Signed Off"]]] },
  tasks: { prefix: "TSK", title: "Task", fields: [["unit", "Work unit", Object.values(UNITS)], ["project", "Project", () => ["", ...db.projects.map((p) => p.name)], true], ["version", "Version", () => ["", ...versionNames()], true], ["title", "Task"], ["owner", "Owner", () => ["", ...officerNames()], true], ["start", "Start date", "date", true], ["due", "Expected finish date", "date", true], ["status", "Status", TASK_STATUS], ["label", "Label", () => ["", ...db.labels.map((l) => l.name)], true]] },
  labels: { prefix: "LBL", title: "Label", fields: [["unit", "Work unit", Object.values(UNITS)], ["name", "Label name"]] },
};

const canManage = () => role === "admin" || role === "pm";
const today = () => new Date().toISOString().slice(0, 10);
const isOverdue = (t) => t.status !== "Completed" && !!t.due && t.due < today();
// One colour scale for every status: grey not started, blue in progress, amber needs attention, red blocked, green done.
const statusColor = (value) =>
  /Critical|Blocked|Rejected|Missing|^High$/.test(value) ? "red"
  : /Risk|Pending|Delayed|Returned|^Open$|^Medium$/.test(value) ? "amber"
  : /On Track|Approved|Completed|Reviewed|Signed|Closed/.test(value) ? "green"
  : /In Progress|Submitted|Monitoring|Planning/.test(value) ? "blue"
  : "gray";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
// "2026-12-18" reads as "18 Dec"; the year shows only when it is not this year.
const shortDate = (iso) => {
  const [y, m, d] = iso.split("-");
  return `${Number(d)} ${MONTHS[m - 1]}${y === today().slice(0, 4) ? "" : " " + y}`;
};
const FINISHED = /Completed|Closed|Signed Off|Reviewed/;
const show = (key, value, record = {}) => {
  if (value === "" || value === undefined) return "—";
  if (["status", "health", "lifecycle", "decision", "severity"].includes(key)) return pill(esc(value), statusColor(value));
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const late = ["due", "target"].includes(key) && value < today() && !FINISHED.test(record.status || "");
    return `<time datetime="${value}"${late ? ' class="late" title="Past the date and not finished"' : ""}>${shortDate(value)}${late ? " <small>late</small>" : ""}</time>`;
  }
  return key === "progress" ? `<div class="bar"><i style="width:${Number(value)}%"></i></div>${Number(value)}%` : esc(value);
};

/* ---------- Register: list, search, add, edit, delete, export ---------- */
const exportButton = `<button class="btn" onclick="exportCsv(this)">Export CSV</button>`;
const searchBox = `<div class="filters"><input placeholder="Search…" oninput="searchRows(this)"></div>`;
const exportPanel = (title, body, controls = "") => `<section class="panel"><div class="panelhead"><h3>${title}</h3><div>${controls} ${exportButton}</div></div>${body}</section>`;

function register(name, { filter, preset = {}, title, extra, derived } = {}) {
  const reg = REG[name];
  const columns = reg.fields.filter((f) => f[2] !== "textarea");
  const rows = db[name].filter(filter || (() => true)).map((r) => [
    r.id,
    ...columns.map((f) => show(f[0], r[f[0]], r)),
    ...(derived ? [derived[1](r)] : []),
    (extra ? extra(r) + " " : "") + (canManage() ? `<a class="link" onclick="openForm('${name}','${r.id}')">Edit</a> · <a class="link" onclick="removeRecord('${name}','${r.id}')">Delete</a>` : ""),
  ]);
  const add = canManage() ? `<button class="btn primary" onclick="openForm('${name}','',${esc(JSON.stringify(preset))})">＋ Add ${reg.title}</button>` : "";
  return exportPanel(title || reg.title + " Register", searchBox + sampleRows([["ID", ...columns.map((f) => f[1]), ...(derived ? [derived[0]] : []), ""], ...rows]), add);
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
// Deputy Director picker: ticking P also ticks that DD; unticking a DD clears P if it was theirs.
function ddMain(radio) {
  if (radio.value) radio.closest(".ddrow").querySelector("input[type=checkbox]").checked = true;
}
function ddToggle(box) {
  const none = box.closest(".dd").querySelectorAll("input[type=radio]");
  const main = [...none].find((r) => r.checked);
  if (!box.checked && main && main.value === box.value) [...none].find((r) => !r.value).checked = true;
}
function openForm(name, id, preset = {}) {
  const reg = REG[name];
  const record = db[name].find((r) => r.id === id) || preset;
  const control = ([key, , type = "text", optional]) => {
    const value = record[key] ?? "";
    const attrs = `name="${key}" ${optional ? "" : "required"}`;
    if (type.dd) {
      const picked = String(value).split(",").map((x) => x.trim()).filter(Boolean);
      const main = (picked.find((x) => x.endsWith(" (P)")) || "").replace(" (P)", "");
      const names = picked.map((x) => x.replace(" (P)", ""));
      return `<div class="dd">${type.dd.map((o) => `<div class="ddrow"><label class="ddname"><input type="checkbox" name="${key}" value="${esc(o)}" ${names.includes(o) ? "checked" : ""} onchange="ddToggle(this)"><span>${esc(o)}</span></label><label class="pbtn" title="Mark as main focus"><input type="radio" name="ddP" value="${esc(o)}" ${o === main ? "checked" : ""} onchange="ddMain(this)"><span>P</span></label></div>`).join("")}<label class="ddclear"><input type="radio" name="ddP" value="" ${main ? "" : "checked"}><span>No main focus</span></label></div>`;
    }
    if (type.pick) {
      const groups = type.pick(), known = Object.values(groups).flat();
      const picked = String(value).split(",").map((x) => x.trim()).filter(Boolean);
      const box = (o) => `<label class="pickrow"><input type="checkbox" name="${key}" value="${esc(o)}" ${picked.includes(o) ? "checked" : ""}><span>${esc(o)}</span></label>`;
      const lists = Object.entries(groups).map(([group, list]) => (group ? `<div class="pickgroup">${esc(group)}</div>` : "") + list.map(box).join("")).join("");
      const other = picked.filter((x) => !known.includes(x)).join(", ");
      return `<details class="pick" onchange="pickText(this)"><summary>${esc(picked.join(", ")) || "Select…"}</summary><div class="picklist">${lists}<div class="pickgroup">Other</div><input type="text" class="other" name="${key}" value="${esc(other)}" placeholder="Type another unit" oninput="pickText(this.closest('details'))"></div></details>`;
    }
    if (type.multi) {
      const picked = String(value).split(",").map((x) => x.trim());
      const all = type.multi().every((o) => picked.includes(o)) ? "checked" : "";
      return `<div class="chips"><label class="chip all"><input type="checkbox" ${all} onchange="this.closest('.chips').querySelectorAll('input[name]').forEach((c) => (c.checked = this.checked))"><span>SDLC</span></label>${type.multi().map((o) => `<label class="chip"><input type="checkbox" name="${key}" value="${esc(o)}" ${picked.includes(o) ? "checked" : ""} onchange="const m=this.closest('.chips');m.querySelector('.all input').checked=[...m.querySelectorAll('input[name]')].every((c)=>c.checked)"><span>${esc(o)}</span></label>`).join("")}</div>`;
    }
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
  const wide = (f) => f[2]?.multi || f[2]?.pick || f[2]?.dd || f[2] === "textarea";
  const label = (f) => `<label>${f[1]}${f[3] ? ' <em>optional</em>' : ' <b class="req">*</b>'}</label>`;
  dialog.innerHTML = `<form class="recform" onsubmit="saveForm(event,'${name}','${id}')"><header><div><h3>${id ? "Edit" : "Add"} ${reg.title}</h3><small>${id ? esc(id) : "Reference code is generated on save"} · <b class="req">*</b> required</small></div><button type="button" class="x" aria-label="Close" onclick="this.closest('dialog').close()">×</button></header><div class="formgrid">${reg.fields.map((f) => `<div class="field${wide(f) ? " wide" : ""}">${label(f)}${control(f)}</div>`).join("")}</div><footer><button type="button" class="btn" onclick="this.closest('dialog').close()">Cancel</button><button class="btn primary">Save</button></footer></form>`;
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
// Process history kept on each Action / Unplanned Request, so a PM can see every step and which team had it.
function addHistory(id, event, detail = "") {
  const item = [...db.actions, ...db.unplanned].find((r) => r.id === id);
  if (!item) return;
  (item.history ||= []).push({ at: now(), by: ROLES[role], event, detail });
}
// Issues the next unique reference code, e.g. AP-028. Numbers are never reused, even after a delete.
function newReference(name) {
  const prefix = REG[name].prefix;
  const highest = Math.max(0, ...db[name].map((r) => Number(r.id.split("-")[1]) || 0));
  const next = Math.max(db.counters[prefix] || 0, highest) + 1;
  db.counters[prefix] = next;
  return `${prefix}-${String(next).padStart(3, "0")}`;
}
function toast(text) {
  const el = Object.assign(document.createElement("div"), { className: "toast", textContent: text });
  document.body.append(el);
  setTimeout(() => el.remove(), 5000);
}
function saveForm(event, name, id) {
  let created = false;
  event.preventDefault();
  const form = new FormData(event.target);
  const record = Object.fromEntries([...new Set(form.keys())].map((k) => [k, form.getAll(k).map((v) => v.trim()).filter(Boolean).join(", ")]));
  if (record.ddP !== undefined) {
    const main = record.ddP;
    delete record.ddP;
    const list = (record.dd ? record.dd.split(", ") : []).filter(Boolean);
    if (main && !list.includes(main)) list.push(main);
    record.dd = list.map((x) => (x === main ? x + " (P)" : x)).join(", ");
  }
  for (const f of REG[name].fields) if ((f[2]?.multi || f[2]?.pick || f[2]?.dd) && !record[f[0]]) record[f[0]] = "";
  if (REG[name].fields.some((f) => !f[3] && !record[f[0]])) return alert("Fill in all required fields.");
  if (name === "tasks" && record.start && record.due && record.due < record.start) return alert("The expected finish date cannot be before the start date.");
  const message = problem(name, record, id);
  if (message) return alert(message);
  if (id) {
    const rec = db[name].find((r) => r.id === id), old = { ...rec };
    Object.assign(rec, record);
    if (name === "actions" && old.status !== rec.status) addHistory(id, "Status changed", `${old.status} → ${rec.status}`);
    if (name === "unplanned" && old.decision !== rec.decision) addHistory(id, "Decision changed", `${old.decision} → ${rec.decision}`);
  }
  else {
    id = newReference(name);
    db[name].push({ id, ...record });
    addHistory(id, "Registered", name === "unplanned" ? `Request from ${record.requester} · Responsible: ${record.bureau}` : `Responsible: ${record.bureau}`);
    created = true;
  }
  document.getElementById("dialog").close();
  if (created) toast(`Reference code ${id} generated${name === "actions" || name === "unplanned" ? " — use it to trace this item later" : ""}.`);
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
const taskScope = (t) => t.version || t.project || "Unassigned";

/* ---------- Pages ---------- */
const timeSection = (title, entries) =>
  exportPanel(title, sampleRows([["Date", "Officer", "Task", "Hours", "Status"], ...entries.map((t) => [t[0], esc(t[4]), esc(t[1]), t[2], status(t[3])])]));

// Drops the heading that head() puts at the start of a screen.
const withoutHead = (html) => html.slice(html.indexOf("</div></div>") + "</div></div>".length);

function workPage(unit) {
  const mine = db.tasks.filter((t) => t.unit === unit);
  const extra = { Development: ["Build & Deploy", jenkinsPage], "Quality Assurance": ["QA Request & UAT", qaPage] }[unit];
  const [tab, bar] = tabs(unit, ["Task List", "Project List", "Label List", "Timesheet", ...(extra ? [extra[0]] : [])]);
  let body;
  if (extra && tab === extra[0]) body = withoutHead(extra[1]()); // the unit page already has a heading
  else if (tab === "Task List") body = (TEAMS[unit] ? ticketQueue(unit) : "") + register("tasks", { filter: (t) => t.unit === unit, preset: { unit }, title: unit + " tasks" });
  else if (tab === "Label List") body = register("labels", { filter: (l) => l.unit === unit, preset: { unit }, title: unit + " labels" });
  else if (tab === "Timesheet") body = timeSection(unit + " timesheet", timesheet.filter((t) => mine.some((m) => `${taskScope(m)} · ${m.title}` === t[1])));
  else {
    const rows = [...new Set(mine.map(taskScope))].map((name) => {
      const label = name === "Unassigned" ? "Unassigned (project/version not set)" : name;
      const list = mine.filter((t) => taskScope(t) === name);
      const done = list.filter((t) => t.status === "Completed").length;
      return [esc(label), list.length - done, show("progress", Math.round((done / list.length) * 100))];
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
    Delivery: () => panel("Delivery screens", `<p>${link("sdlc", "SDLC Workflow")} covers every version. ${link("qarequest", "QA Request &amp; UAT")} and ${link("jenkins", "Jenkins Build &amp; Deploy")} use the ABC sample.</p>`),
    "Risks & Documents": () => register("risks", { filter: mine, preset: { version: name } }) + register("documents", { filter: mine, preset: { version: name } }),
    "Audit History": () => panel("Audit history (all records)", auditTable()),
  };
  return head("Version Detail · " + esc(name), "Parent project: " + esc(v.project)) + bar + content[tab]();
}

/* ---------- Dashboard: what is waiting on me, then where each version stands, then totals ---------- */
// Lifecycle phases a version moves through, matching the menu groups. Each SDLC activity belongs to one.
const PHASES = [
  { key: "plan", name: "Planning", full: "Initiation & Planning", activities: ["ba"] },
  { key: "exec", name: "Execution", full: "Execution", activities: ["dbd", "dev", "roll", "qa", "sec"] },
  { key: "release", name: "Release", full: "Release & Handover", activities: ["ins", "media", "train", "prod"] },
  { key: "release", name: "Sign-off", full: "Project sign-off", activities: [] },
];
const versionId = (name) => db.versions.find((v) => `${v.project} ${v.version}` === name)?.id;
const unitPage = (unit) => Object.keys(UNITS).find((k) => UNITS[k] === unit) || "pm";

// Where a version is: the phase index it has reached and what is happening there. Null once it is signed off.
function whereIs(v) {
  const signoff = db.signoffs.find((s) => s.version === `${v.project} ${v.version}`);
  if (v.status === "Closed") return signoff?.status === "Signed Off" ? null : { at: 3, note: "Waiting for sign-off" };
  const flow = workflows[v.id];
  if (!flow) return { at: -1, note: `<a class="link" onclick="pickSdlcVersion('${v.id}')">Set up the SDLC workflow</a>` };
  const open = flow.filter((a) => a.on && statusOf(a, v) !== "Completed");
  if (!open.length) return { at: 3, note: "All activities completed" };
  const busy = open.filter((a) => statusOf(a, v) !== "Not Started");
  return {
    at: PHASES.findIndex((p) => p.activities.includes(open[0].key)),
    stuck: open.some((a) => /Blocked|Delayed/.test(statusOf(a, v))),
    note: (busy.length ? busy : [open[0]]).map((a) => `${info(a.key)[1]}: ${statusOf(a, v).toLowerCase()}`).join(", "),
  };
}
const phaseStrip = (w) =>
  `<ol class="phasebar" aria-label="Lifecycle stage">${PHASES.map((p, i) => {
    const state = i < w.at ? "done" : i === w.at ? "now" + (w.stuck ? " stuck" : "") : "";
    return `<li class="ph-${p.key} ${state}" title="${p.full}${i === w.at ? " (current)" : ""}">${p.name}</li>`;
  }).join("")}</ol><span class="stagenote">${w.note}</span>`;

// Records that need an action from the selected role. The administrator sees all of them.
const QA_TURN = {
  draft: ["devlead", "Submit the QA request"], returned: ["devlead", "Revise the returned QA request"], review: ["pm", "Review the QA request"],
  forwarded: ["qalead", "Assign testers to the QA request"], testing: ["tester", "Test the features in scope"], verify: ["qalead", "Verify the test results"],
  fix: ["devlead", "Fix defects and request a retest"], closed: ["pm", "Record management approval"], approved: ["deploy", "Deploy to production"],
  deploying: ["deploy", "Confirm the production deployment"], failed: ["deploy", "Retry the failed deployment"],
};
function waitingOnYou() {
  const items = [];
  const add = (roles, ref, task, state, open) => { if (role === "admin" || roles.includes(role)) items.push([esc(ref), task, state, `<a class="link" onclick="${open}">Open</a>`]); };
  db.unplanned.filter((u) => u.decision === "Pending Director").forEach((u) => add(["director"], u.id, `Decide on ${esc(u.title)}`, show("decision", u.decision), "go('unplanned')"));
  db.charters.filter((c) => /Pending|Submitted/.test(c.status)).forEach((c) => add(["director"], c.id, `Approve the charter for ${esc(c.version)}`, show("status", c.status), "go('charter')"));
  db.signoffs.filter((x) => x.status === "Pending Sign-off").forEach((x) => add(["director"], x.id, `Sign off ${esc(x.version)}`, show("status", x.status), "go('signoff')"));
  db.documents.filter((d) => d.status === "Pending Review").forEach((d) => add(["pm"], d.id, `Review the ${esc(d.type.toLowerCase())} for ${esc(d.version)}`, show("due", d.due, d), "go('documents')"));
  db.risks.filter((r) => r.status === "Open" && r.severity === "High").forEach((r) => add(["pm", "director"], r.id, `Resolve risk: ${esc(r.title)}`, show("severity", r.severity), `openVersion('${versionId(r.version)}')`));
  [...db.actions, ...db.unplanned].forEach((t) => (t.assign || []).filter((a) => a.status === "Open").forEach((a) =>
    add([a.team === "Quality Assurance" ? "qalead" : "chief"], t.id, `Pick up ${esc(t.title)} for ${esc(a.team)}`, `<span class="tag st-Open">Open</span>`, `go('${t.id.startsWith("AP") ? "action" : "unplanned"}')`)));
  db.tasks.filter(isOverdue).forEach((t) => add(["pm", "chief", "devlead", "qalead", "member", "tester"], t.id, `${esc(t.title)} (${esc(t.owner)})`, show("due", t.due, t), `go('${unitPage(t.unit)}')`));
  const turn = QA_TURN[qa.step];
  if (turn) add([turn[0]], qa.ref || "QA request", `${turn[1]} for ABC v1.0.0`, status(turn[0] === "deploy" ? "Awaiting deployment" : "Pending"), "go('qarequest')");
  const body = items.length
    ? sampleRows([["Reference", "Action needed", "Status or date", ""], ...items])
    : `<div class="empty">Nothing is waiting on you. Switch role at the top right to see another officer's work.</div>`;
  return `<section class="panel"><div class="panelhead"><h3>Waiting on you</h3><span class="muted">${items.length} ${items.length === 1 ? "item" : "items"}</span></div>${body}</section>`;
}

function dashboardPage() {
  const count = (list, test) => list.filter(test).length;
  const healthOf = (v) => db.projects.find((p) => p.name === v.project)?.health;
  const live = db.versions.map((v) => [v, whereIs(v)]).filter(([, w]) => w);
  const rows = live.map(([v, w]) => [
    `<a class="link" onclick="openVersion('${v.id}')">${esc(`${v.project} ${v.version}`)}</a>`,
    phaseStrip(w),
    show("progress", v.progress),
    show("health", healthOf(v)),
    show("target", v.target, v),
  ]);
  return head("Department Dashboard", "What needs action, and where each project version stands.") +
    waitingOnYou() +
    panel("Project versions in progress", sampleRows([["Project / version", "Stage", "Progress", "Health", "Target"], ...rows])) +
    `<div class="cards">${metric("Projects", db.projects.length, "Counted once")}${metric("Queue items", db.actions.length + db.unplanned.length, `${db.actions.length} planned, ${db.unplanned.length} unplanned`)}${metric("Open versions", count(db.versions, (v) => v.status !== "Closed"), "Not closed")}${metric("At risk or critical", count(db.projects, (p) => /Risk|Critical/.test(p.health)), "Projects needing attention")}</div>`;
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
  return exportPanel(title, searchBox + sampleRows([[label, "Approved", "Pending"], ...rows]));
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
  action: () => head("Action Plan", "Planned DICT work. Approve a ticket, then assign it to the SDLC teams that should work on it.") + register("actions", { extra: ticketExtra, derived: ["Teams", teamsCell] }),
  unplanned: () => head("Unplanned Requests", "Urgent or new work outside the Action Plan. Once approved, assign it to the SDLC teams.") + register("unplanned", { extra: ticketExtra, derived: ["Teams", teamsCell] }),
  charter: () => head("Project Charter", "Draft, submit and track approval. Fields are pending confirmation against the DICT template.") + register("charters"),
  projectversion: () => head("Project &amp; Version", "Master project and version records.") + register("projects", { extra: projectLink }) + register("versions", { extra: versionLink }),
  workspace: workspacePage,
  versiondetail: versionPage,
  documents: () => head("Document Tracking", "Required documents, reviews and due dates.") + register("documents"),
  signoff: () => head("Project Sign-off", "Record acceptance. Fields are pending confirmation against the DICT template.") + register("signoffs"),
  adminreport: adminReport,
  managementreport: managementPage,
  systemsettings: settingsForm,
  ...Object.fromEntries(Object.entries(UNITS).map(([key, unit]) => [key, () => workPage(unit)])),
};
