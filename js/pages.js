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
    { id: "AP-026", title: "កែលម្អរបាយការណ៍ GRS", titleEn: "Improve GRS reporting", priority: "High", start: "2026-11-05", target: "2027-01-20", actualStart: "2026-11-06", status: "In Progress", outcome: "Accurate reports", projects: ["GRS v1.3.3"],
      inits: [{ id: "AP-026-1", team: "Development", project: "GRS", version: "v1.3.3", scope: "Improve the accuracy of GRS reports", dimension: "Medium · about 3 weeks", deliverable: "Updated reports and test note", charter: "Required", charterId: "CH-014", status: "Approved", by: "Developer Leader" }],
      assign: [{ team: "Business Analyst", status: "Done", leader: "", members: ["Officer B"], doneOn: "2026-11-25" }, { team: "Development", status: "In Progress", leader: "Officer A", members: ["Officer D"] }],
      history: [
        { at: "2 Nov 2026, 09:10", by: "Project Manager", event: "Registered", detail: "" },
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
    { id: "AP-027", title: "ពិនិត្យលំហូរការងារសេវាពន្ធ", titleEn: "Review tax service workflow", priority: "Medium", start: "2026-12-03", target: "2027-02-05", status: "In Progress", outcome: "Agreed e-Tax workflow", remark: "Waiting for e-Tax team to confirm meeting date",
      assign: [{ team: "Business Analyst", status: "Open", leader: "", members: [] }, { team: "Development", status: "Waiting", leader: "", members: [] }],
      history: [
        { at: "10 Nov 2026, 11:30", by: "Project Manager", event: "Registered", detail: "" },
        { at: "12 Nov 2026, 09:00", by: "Project Manager", event: "Status changed", detail: "Draft → Approved" },
        { at: "3 Dec 2026, 10:15", by: "Project Manager", event: "Assigned to Business Analyst", detail: "Starts now — waiting for chief pick-up" },
        { at: "3 Dec 2026, 10:15", by: "Project Manager", event: "Assigned to Development", detail: "Waits until the PM starts it" },
      ] },
  ],
  unplanned: [
    { id: "UP-011", title: "បំណះសុវត្ថិភាពបន្ទាន់", titleEn: "Urgent security patch", requester: "ITIB", bureau: "ITIB", dd: "", reason: "Security issue", priority: "High", start: "2026-12-11", target: "2026-12-15", decision: "Pending Director", status: "Not started", impact: "Reported security exposure", history: [
      { at: "8 Dec 2026, 15:40", by: "Project Manager", event: "Registered", detail: "Request from ITIB" },
    ] },
    { id: "UP-012", title: "ជួសជុលបញ្ហាចូលប្រព័ន្ធ GRS", titleEn: "Fix login failure on GRS", requester: "R&DB", bureau: "R&DB", dd: "DD. Sout Saret (P)", reason: "Production incident", priority: "High", start: "2026-12-06", target: "2026-12-09", actualStart: "2026-12-06", actualFinish: "2026-12-09", decision: "Approved", status: "Completed", impact: "Officers cannot sign in", remark: "Hotfix released in GRS v1.3.4",
      assign: [{ team: "Development", status: "Done", leader: "Officer A", members: ["Officer D"], doneOn: "2026-12-09" }],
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
    { id: "DOC-101", type: "Business Requirement (BRD)", unit: "Business Analyst", ticket: "AP-026", version: "GRS v1.3.3", owner: "Officer B", due: "2026-11-24", status: "Signed Off", signedOn: "2026-11-25", link: "" },
    { id: "DOC-102", type: "Test Report", unit: "Quality Assurance", ticket: "", version: "GRS v1.3.3", owner: "QA Tester A", due: "2026-12-20", status: "Pending Review", signedOn: "", link: "" },
  ],
  risks: [{ id: "RSK-001", version: "GRS v1.3.3", title: "Open regression defects", severity: "High", owner: "R&DB Lead", status: "Open" }],
  signoffs: [{ id: "SO-026", version: "CTAS v1.7", preparedBy: "PM C", approver: "IT Director", date: "", openItems: 1, status: "Pending Sign-off" }],
  tasks: [
    { id: "TSK-001", unit: "Development", version: "GRS v1.3.3", title: "API implementation", owner: "Officer A", due: "2026-12-18", status: "In Progress", label: "Feature" },
    { id: "TSK-002", unit: "Development", version: "GRS v1.3.3", title: "Code review", owner: "Officer A", due: "2026-12-05", status: "Delayed", label: "" },
    { id: "TSK-003", unit: "Quality Assurance", version: "GRS v1.3.3", title: "Regression testing", owner: "QA Tester A", due: "2026-12-20", status: "Not Started", label: "" },
    { id: "TSK-004", unit: "Business Analyst", project: "ABC", version: "ABC v1.0.0", title: "User profile requirements", owner: "Officer B", due: "2026-12-01", status: "Completed", label: "Requirement" },
    { id: "TSK-005", unit: "Business Analyst", ticket: "AP-026", project: "GRS", version: "GRS v1.3.3", title: "Interview report users about wrong totals", owner: "Officer B", start: "2026-11-06", due: "2026-11-14", status: "Completed", label: "Requirement" },
    { id: "TSK-006", unit: "Business Analyst", ticket: "AP-026", project: "GRS", version: "GRS v1.3.3", title: "Write the report change BRD", owner: "Officer B", start: "2026-11-15", due: "2026-11-24", status: "Completed", label: "Requirement" },
  ],
  labels: [{ id: "LBL-001", unit: "Development", name: "Feature", color: "Indigo" }, { id: "LBL-002", unit: "Development", name: "Bug", color: "Rust" }, { id: "LBL-003", unit: "Business Analyst", name: "Requirement", color: "Teal" }, { id: "LBL-004", unit: "Business Analyst", name: "Change request", color: "Plum" },
    { id: "LBL-005", unit: "Development", name: "Enhancement", color: "Moss" },
    { id: "LBL-006", unit: "Database Management", name: "Schema change", color: "Indigo" },
    { id: "LBL-007", unit: "Database Management", name: "Data fix", color: "Rust" },
    { id: "LBL-008", unit: "Database Management", name: "Migration", color: "Teal" },
    { id: "LBL-009", unit: "Quality Assurance", name: "Regression", color: "Slate" },
    { id: "LBL-010", unit: "Quality Assurance", name: "UAT", color: "Teal" },
    { id: "LBL-011", unit: "Quality Assurance", name: "Defect", color: "Rust" },
    { id: "LBL-012", unit: "Security Assurance", name: "Vulnerability", color: "Rust" },
    { id: "LBL-013", unit: "Security Assurance", name: "Access review", color: "Ochre" },
    { id: "LBL-014", unit: "Instruction", name: "User guide", color: "Teal" },
    { id: "LBL-015", unit: "Instruction", name: "Quick reference", color: "Slate" },
    { id: "LBL-016", unit: "Media", name: "Video", color: "Plum" },
    { id: "LBL-017", unit: "Media", name: "Infographic", color: "Ochre" },
    { id: "LBL-018", unit: "Training", name: "Classroom", color: "Moss" },
    { id: "LBL-019", unit: "Training", name: "Online", color: "Indigo" },
    { id: "LBL-020", unit: "Deployment", name: "Production", color: "Rust" },
    { id: "LBL-021", unit: "Deployment", name: "UAT environment", color: "Teal" },
    { id: "LBL-022", unit: "Deployment", name: "Rollback", color: "Graphite" },
    { id: "LBL-023", unit: "Project Management", name: "Meeting", color: "Slate" },
    { id: "LBL-024", unit: "Project Management", name: "Report", color: "Ochre" }],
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
// Documents a team produces. BA's own deliverables come first.
const DOC_TYPES = ["Business Requirement (BRD)", "Software Requirement Spec (SRS)", "User Stories", "Process Map", "Technical Design", "Database Design", "Test Report", "Security Report", "User Manual", "Training Material", "Training Video", "Release Note", "Deployment Note", "Other"];
// Tickets a task or document can belong to, by reference code.
const ticketChoices = () => ["", ...[...db.actions, ...db.unplanned].map((t) => t.id)];
// Label colours: a fixed, muted set that reads on the form sheet and never looks like a status stamp.
const LABEL_COLORS = { Slate: "#5f6f86", Teal: "#2b7673", Indigo: "#5250a0", Plum: "#8a4877", Ochre: "#8a5c00", Moss: "#2c6a46", Rust: "#9a4a24", Graphite: "#5b6168" };
// A label as a coloured chip; looks the name up in the unit's labels first.
const labelChip = (name, unit) => {
  if (!name) return "—";
  const l = db.labels.find((x) => x.name === name && (!unit || x.unit === unit)) || db.labels.find((x) => x.name === name);
  return `<span class="lchip" style="--lc:${LABEL_COLORS[l?.color] || LABEL_COLORS.Graphite}">${esc(name)}</span>`;
};
// Field: [key, label, type or list of choices, optional?]
const REG = {
  projects: { prefix: "SYS", title: "Project", fields: [["name", "Project name"], ["bureau", "Lead bureau", () => BUREAUS], ["pm", "Project Manager"], ["health", "Health", HEALTH], ["lifecycle", "Lifecycle", LIFECYCLE]] },
  versions: { prefix: "VER", title: "Version", fields: [["project", "Project", () => db.projects.map((p) => p.name)], ["version", "Version"], ["start", "Start date", "date"], ["target", "Target date", "date"], ["status", "Status", LIFECYCLE], ["progress", "Progress %", "number"]] },
  actions: { prefix: "AP", title: "Action", fields: [["title", "Action title (KH)"], ["titleEn", "Action title (EN)", "text", true], ["priority", "Priority", ["", "High", "Medium", "Low"], true], ["start", "Planned start", "date"], ["target", "Planned finish", "date"], ["actualStart", "Actual start", "date", true], ["actualFinish", "Actual finish", "date", true], ["status", "Status", ["Draft", "Approved", "In Progress", "Completed", "On Hold"]], ["outcome", "Expected outcome", "textarea", true], ["remark", "Remark", "textarea", true]] },
  unplanned: { prefix: "UP", title: "Request", fields: [["title", "Request title (KH)"], ["titleEn", "Request title (EN)", "text", true], ["dt", "DT (Document Tracker Number)", "text", true], ["requester", "Requesting unit", { pick: () => REQUEST_UNITS() }], ["bureau", "Responsible bureau(s)", { multi: () => BUREAUS }], ["dd", "Deputy Director(s) — P = main focus", { dd: DEPUTY_DIRECTORS }, true], ["reason", "Reason", ["Security issue", "Regulatory change", "Production incident", "Other"]], ["priority", "Priority", ["", "High", "Medium", "Low"], true], ["start", "Planned start", "date", true], ["target", "Planned finish", "date", true], ["actualStart", "Actual start", "date", true], ["actualFinish", "Actual finish", "date", true], ["decision", "Decision", ["Pending Director", "Approved", "Rejected", "Deferred"]], ["status", "Status (after approval)", ["Not started", "In Progress", "Completed", "On Hold"]], ["impact", "Impact / justification", "textarea"], ["remark", "Remark", "textarea", true]] },
  charters: { prefix: "CH", title: "Charter", fields: [["version", "Project / Version", versionNames], ["pm", "Project Manager"], ["objective", "Objective and scope", "textarea"], ["target", "Target completion", "date"], ["status", "Approval status", ["Draft", "Submitted for Approval", "Pending Approval", "Approved by Management", "Returned for Revision"]], ["file", "Signed copy (file name)", "text", true]] },
  documents: { prefix: "DOC", title: "Document", fields: [["type", "Document type", DOC_TYPES], ["unit", "Work unit", () => ["", ...Object.values(UNITS)], true], ["ticket", "Ticket", ticketChoices, true], ["version", "Project / Version", () => ["", ...versionNames()], true], ["owner", "Responsible officer", officerNames], ["due", "Due date", "date"], ["status", "Review status", ["Draft", "Pending Review", "Reviewed", "Signed Off", "Missing"]], ["signedOn", "Signed off on", "date", true], ["link", "Document link", "text", true]] },
  risks: { prefix: "RSK", title: "Risk", fields: [["version", "Project / Version", versionNames], ["title", "Risk or issue"], ["severity", "Severity", ["High", "Medium", "Low"]], ["owner", "Owner"], ["status", "Status", ["Open", "Monitoring", "Closed"]]] },
  signoffs: { prefix: "SO", title: "Sign-off", fields: [["version", "Project / Version", versionNames], ["preparedBy", "Prepared by"], ["approver", "Final approver"], ["date", "Sign-off date", "date", true], ["openItems", "Open items", "number"], ["status", "Status", ["Draft", "Pending Sign-off", "Signed Off"]]] },
  tasks: { prefix: "TSK", title: "Task", fields: [["title", "Task"], ["ticket", "Ticket", ticketChoices, true], ["unit", "Work unit", Object.values(UNITS)], ["project", "Project", () => ["", ...db.projects.map((p) => p.name)], true], ["version", "Version", () => ["", ...versionNames()], true], ["owner", "Owner", () => ["", ...officerNames()], true], ["start", "Start date", "date", true], ["due", "Expected finish date", "date", true], ["status", "Status", TASK_STATUS], ["label", "Label", { labels: true }, true]] },
  labels: { prefix: "LBL", title: "Label", fields: [["unit", "Work unit", Object.values(UNITS)], ["name", "Label name"], ["color", "Colour", { swatch: LABEL_COLORS }]] },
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
  if (key === "label") return labelChip(value, record.unit);
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const late = ["due", "target"].includes(key) && value < today() && !FINISHED.test(record.status || "");
    return `<time datetime="${value}"${late ? ' class="late" title="Past the date and not finished"' : ""}>${shortDate(value)}${late ? " <small>late</small>" : ""}</time>`;
  }
  return key === "progress" ? `<div class="bar"><i style="width:${Number(value)}%"></i></div>${Number(value)}%` : esc(value);
};

/* ---------- Register: list, search, add, edit, delete, export ---------- */
// Action Plan table: titles stacked KH over EN, and each pair of dates in one column, so the list fits a laptop screen.
const datePair = (r, a, b) => `<span class="dates">${show(a, r[a], r)}<span class="to" aria-label="to">→</span>${show(b, r[b], r)}</span>`;
const titleCell = (r) => `<span class="kh">${esc(r.title)}</span>${r.titleEn ? `<small class="en">${esc(r.titleEn)}</small>` : ""}${r.remark ? `<small class="remark" title="${esc(r.remark)}">Remark: ${esc(r.remark)}</small>` : ""}`;
const fieldOf = (name, key) => REG[name].fields.find((f) => f[0] === key);
const ACTION_MERGE = [
  { label: "Action title", keys: ["title", "titleEn"], cell: titleCell },
  { label: "Planned", keys: ["start", "target"], cell: (r) => datePair(r, "start", "target") },
  { label: "Actual", keys: ["actualStart", "actualFinish"], cell: (r) => (r.actualStart || r.actualFinish ? datePair(r, "actualStart", "actualFinish") : '<span class="muted">Not started</span>') },
];
// Unplanned Requests table: same idea, plus who asked / who is responsible, and decision with status after approval.
// Deputy Directors stay on the form and in Trace, not in the table.
const UNPLANNED_MERGE = [
  { label: "Request title", keys: ["title", "titleEn"], cell: titleCell },
  { label: "Request", keys: ["dt", "requester", "bureau", "dd", "reason", "priority"], cell: (r) =>
    `<span class="dates" title="Requested by → Responsible">${esc(r.requester) || "—"}<span class="to" aria-label="responsible">→</span>${esc(r.bureau) || "—"}</span><small class="en reason">${esc(r.reason)}${r.priority ? `, ${esc(r.priority.toLowerCase())} priority` : ""}</small>${r.dt ? `<small class="en">DT ${esc(r.dt)}</small>` : ""}` },
  { label: "Planned / Actual", keys: ["start", "target", "actualStart", "actualFinish"], cell: (r) =>
    `<span class="dates"><small class="dlabel">Plan</small>${r.start || r.target ? datePair(r, "start", "target") : '<span class="muted">Not set</span>'}</span><br><span class="dates"><small class="dlabel">Actual</small>${r.actualStart || r.actualFinish ? datePair(r, "actualStart", "actualFinish") : '<span class="muted">Not started</span>'}</span>` },
  { label: "Decision / Status", keys: ["decision", "status"], cell: (r) => {
    const one = (key) => (canManage() ? quickSelect("unplanned", r, fieldOf("unplanned", key)) : show(key, r[key], r));
    return `<span class="stack">${one("decision")}${r.decision === "Approved" ? one("status") : '<small class="muted">Status after approval</small>'}</span>`;
  } },
];
const exportButton = `<button class="btn" onclick="exportCsv(this)">Export CSV</button>`;
const searchBox = `<div class="filters"><input placeholder="Search…" oninput="searchRows(this)"></div>`;
const exportPanel = (title, body, controls = "") => `<section class="panel"><div class="panelhead"><h3>${title}</h3><div>${controls} ${exportButton}</div></div>${body}</section>`;

// Row links: two or fewer stay inline; more keep the first one visible and put the rest in a ⋯ menu.
const rowLinks = (id, links) => {
  if (links.length <= 2) return links.join(" · ");
  return `<span class="rowlinks">${links[0]}<details class="rowmenu" ontoggle="placeMenu(this)"><summary aria-label="More actions for ${id}" title="More actions">⋯</summary><div class="menu" role="menu">${links.slice(1).join("")}</div></details></span>`;
};
// The menu is fixed-position so the table's scroll area cannot clip it.
function placeMenu(d) {
  if (!d.open) return;
  document.querySelectorAll("details.rowmenu[open]").forEach((o) => o !== d && (o.open = false));
  const r = d.querySelector("summary").getBoundingClientRect(), menu = d.querySelector(".menu");
  menu.style.top = r.bottom + 4 + "px";
  menu.style.left = Math.max(8, r.right - menu.offsetWidth) + "px";
}
const closeMenus = (e) => document.querySelectorAll("details.rowmenu[open]").forEach((d) => (!e || !d.contains(e.target) || e.target.closest(".menu")) && (d.open = false));
document.addEventListener("click", closeMenus);
document.addEventListener("scroll", () => closeMenus(), true);
document.addEventListener("keydown", (e) => e.key === "Escape" && closeMenus());
// A field listed in `quick` can be changed straight from the table, without opening Edit.
const quickSelect = (name, r, [key, label, list]) =>
  `<select class="pill quick ${statusColor(r[key])}" aria-label="${esc(label)} of ${r.id}" onchange="quickSet('${name}','${r.id}','${key}',this.value)">${list.map((o) => `<option value="${esc(o)}" ${o === r[key] ? "selected" : ""}>${esc(o)}</option>`).join("")}</select>`;
// `merge` folds several fields into one table column, e.g. KH + EN titles: [{ label, keys, cell(r) }].
// The merged column takes the place of its first field; the form still shows every field.
// `hide` drops columns that say the same thing on every row of that page; `empty` is what to show with no rows.
function register(name, { filter, preset = {}, title, extra, derived, quick = [], merge = [], hide = [], empty } = {}) {
  const reg = REG[name];
  const mergeOf = (key) => merge.find((m) => m.keys.includes(key));
  const columns = reg.fields.filter((f) => f[2] !== "textarea" && !hide.includes(f[0]) && (!mergeOf(f[0]) || mergeOf(f[0]).keys[0] === f[0]))
    .map((f) => mergeOf(f[0]) ? [f[0], mergeOf(f[0]).label, mergeOf(f[0]).cell] : f);
  const rows = db[name].filter(filter || (() => true)).map((r) => [
    r.id,
    ...columns.map((f) => (typeof f[2] === "function" && mergeOf(f[0]) ? f[2](r) : canManage() && quick.includes(f[0]) ? quickSelect(name, r, f) : show(f[0], r[f[0]], r))),
    ...(derived ? [derived[1](r)] : []),
    rowLinks(r.id, [
      ...((extra && extra(r).match(/<a [^>]*>.*?<\/a>/g)) || []),
      ...(canManage() ? [`<a class="link" onclick="openForm('${name}','${r.id}')">Edit</a>`, `<a class="link danger" onclick="removeRecord('${name}','${r.id}')">Delete</a>`] : []),
    ]),
  ]);
  const add = canManage() ? `<button class="btn primary" onclick="openForm('${name}','',${esc(JSON.stringify(preset))})">＋ Add ${reg.title}</button>` : "";
  return exportPanel(title || reg.title + " Register", searchBox + sampleRows([["Reference code", ...columns.map((f) => f[1]), ...(derived ? [derived[0]] : []), ""], ...rows], empty), add);
}
// Text of a cell or row as the user sees it: a dropdown counts as its chosen option only.
function shownText(el) {
  const copy = el.cloneNode(true);
  copy.querySelectorAll("select").forEach((s, i) => s.replaceWith(el.querySelectorAll("select")[i].value));
  copy.querySelectorAll(".moretoggle").forEach((b) => b.remove());
  return copy.textContent;
}
// An action can be Completed only when every team on it is Done. Returns the message to show, or "".
function notReadyToComplete(name, rec, status) {
  if (!["actions", "unplanned"].includes(name) || !rec) return "";
  if (name === "unplanned" && ["In Progress", "Completed"].includes(status) && rec.decision !== "Approved") return "The Director has not approved this request yet, so its work cannot start or be completed.";
  if (status !== "Completed") return "";
  const open = (rec.assign || []).filter((a) => a.status !== "Done");
  return open.length ? `This ${name === "actions" ? "action" : "request"} cannot be Completed yet. Still not done: ${open.map((a) => `${a.team} (${a.status})`).join(", ")}.` : "";
}
function quickSet(name, id, key, value) {
  const rec = db[name].find((r) => r.id === id), old = rec[key];
  if (old === value) return;
  const blocked = notReadyToComplete(name, rec, key === "status" ? value : "");
  if (blocked) { alert(blocked); return go(currentPage); }
  rec[key] = value;
  const label = key === "decision" ? "Decision" : "Status";
  addHistory(id, `${label} changed`, `${old} → ${value}`);
  toast(`${id} ${label.toLowerCase()} changed to ${value}.`);
  logAdmin(`Changed ${REG[name].title} ${id} ${label.toLowerCase()}: ${old} → ${value}`, currentPage);
}
function searchRows(input) {
  const text = input.value.toLowerCase();
  input.closest("section").querySelectorAll("tbody tr").forEach((tr) => (tr.hidden = !shownText(tr).toLowerCase().includes(text)));
}
function exportCsv(el) {
  const cell = (c) => {
    let text = shownText(c).trim();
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
    // Label: the team's own labels as coloured chips (every team's when the task has no unit yet).
    if (type.labels) {
      const list = db.labels.filter((l) => !record.unit || l.unit === record.unit);
      const chip = (name, inner) => `<label class="lpick"><input type="radio" name="${key}" value="${esc(name)}" ${name === value ? "checked" : ""}>${inner}</label>`;
      return `<div class="lpicks" role="radiogroup">${chip("", '<span class="lchip none">No label</span>')}${list.map((l) => chip(l.name, labelChip(l.name, l.unit))).join("")}</div>`;
    }
    if (type.swatch) {
      const current = value || Object.keys(type.swatch)[0];
      return `<div class="swatches" role="radiogroup">${Object.entries(type.swatch).map(([n, hex]) => `<label class="swatch" style="--lc:${hex}"><input type="radio" name="${key}" value="${n}" ${n === current ? "checked" : ""}><span>${n}</span></label>`).join("")}</div>`;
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
  const wide = (f) => f[2]?.multi || f[2]?.pick || f[2]?.dd || f[2]?.swatch || f[2]?.labels || f[2] === "textarea";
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
  stampActuals(item);
}
// Actual dates fill themselves in: start when the first team starts work, finish when the action is Completed.
// They stay blank until then. The PM can still correct them in Edit.
function stampActuals(item) {
  if (!item.actualStart && (item.assign || []).some((a) => ["In Progress", "In Review", "Done"].includes(a.status))) item.actualStart = today();
  if (item.status === "Completed") item.actualFinish ||= today();
  else item.actualFinish = "";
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
  const dated = ["actions", "unplanned"].includes(name);
  if (dated && record.start && record.target && record.target < record.start) return alert("The planned finish cannot be before the planned start.");
  const blocked = notReadyToComplete(name, db[name].find((r) => r.id === id) || { decision: record.decision }, record.status);
  if (blocked) return alert(blocked);
  if (dated && record.actualStart && record.actualFinish && record.actualFinish < record.actualStart) return alert("The actual finish cannot be before the actual start.");
  const message = problem(name, record, id);
  if (message) return alert(message);
  if (id) {
    const rec = db[name].find((r) => r.id === id), old = { ...rec };
    Object.assign(rec, record);
    if (["actions", "unplanned"].includes(name) && old.status !== rec.status) addHistory(id, "Status changed", `${old.status} → ${rec.status}`);
    if (name === "unplanned" && old.decision !== rec.decision) addHistory(id, "Decision changed", `${old.decision} → ${rec.decision}`);
  }
  else {
    id = newReference(name);
    db[name].push({ id, ...record });
    addHistory(id, "Registered", name === "unplanned" ? `Request from ${record.requester} · Responsible: ${record.bureau}` : "");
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
const timeSection = (title, entries, empty) =>
  exportPanel(title, sampleRows([["Date", "Officer", "Task", "Hours", "Status"], ...entries.map((t) => [t[0], esc(t[4]), esc(t[1]), t[2], status(t[3])])], empty));

// Drops the heading that head() puts at the start of a screen.
const withoutHead = (html) => html.slice(html.indexOf("</div></div>") + "</div></div>".length);

// Team task list: task first, its ticket under it, one Project / Version column and one pair of dates.
const TASK_MERGE = [
  { label: "Task", keys: ["title", "ticket"], cell: (r) => `<span class="kh">${esc(r.title)}</span>${r.ticket ? `<small class="en">Ticket <a class="link" onclick="traceReference('${r.ticket}')">${r.ticket}</a></small>` : ""}` },
  { label: "Project / Version", keys: ["project", "version"], cell: (r) => esc(r.version || r.project) || '<span class="muted">Not set</span>' },
  { label: "Dates", keys: ["start", "due"], cell: (r) => (r.start || r.due ? datePair(r, "start", "due") : "—") },
];
// Documents: the type (linked when there is a file) with its ticket under it; review status with its sign-off date.
const DOC_MERGE = [
  { label: "Document", keys: ["type", "ticket", "link"], cell: (r) => `<span class="kh">${r.link ? `<a class="link" href="${esc(r.link)}" target="_blank" rel="noopener">${esc(r.type)}</a>` : esc(r.type)}</span>${r.ticket ? `<small class="en">Ticket <a class="link" onclick="traceReference('${r.ticket}')">${r.ticket}</a></small>` : ""}` },
  { label: "Review status", keys: ["status", "signedOn"], cell: (r) => `${show("status", r.status)}${r.signedOn ? `<small class="en">Signed off ${shortDate(r.signedOn)}</small>` : ""}` },
];
// Projects a team touches, from its tickets and its tasks together.
function teamProjects(unit, mine, tickets) {
  const scopes = new Map();
  const add = (name) => scopes.get(name) || scopes.set(name, { tickets: new Set(), tasks: [] }).get(name);
  tickets.forEach(({ t }) => ((t.projects || []).length ? t.projects : ["Not known yet"]).forEach((p) => add(p).tickets.add(t.id)));
  mine.forEach((k) => add(taskScope(k) === "Unassigned" ? "Not known yet" : taskScope(k)).tasks.push(k));
  const rows = [...scopes].map(([name, x]) => {
    const done = x.tasks.filter((k) => k.status === "Completed").length, pct = x.tasks.length ? Math.round((done / x.tasks.length) * 100) : null;
    return [name === "Not known yet" ? '<span class="muted">Not known yet</span>' : esc(name),
      [...x.tickets].map((id) => `<a class="link" onclick="traceReference('${id}')">${id}</a>`).join(", ") || "—",
      x.tasks.length ? `${x.tasks.length - done} open of ${x.tasks.length}` : '<span class="muted">No tasks</span>',
      pct === null ? "—" : `<span class="prog"><span class="bar"><i style="width:${pct}%"></i></span>${pct}%</span>`];
  });
  return exportPanel("Projects for " + unit, sampleRows([["Project / Version", "Tickets", "Tasks", "Progress"], ...rows], "No projects yet. A project appears here once a ticket or task names it."));
}
function workPage(unit) {
  const mine = db.tasks.filter((t) => t.unit === unit), team = TEAMS[unit];
  const tickets = team ? [...db.actions, ...db.unplanned].flatMap((t) => (t.assign || []).filter((a) => a.team === unit).map((a) => ({ t, a }))) : [];
  const extra = { Development: ["Build & Deploy", jenkinsPage], "Quality Assurance": ["QA Request & UAT", qaPage] }[unit];
  const [tab, bar] = tabs(unit, [...(team ? ["Board"] : []), "Task List", "Deliverables", "Project List", "Label List", "Timesheet", ...(extra ? [extra[0]] : [])]);
  let body;
  if (extra && tab === extra[0]) body = withoutHead(extra[1]()); // the unit page already has a heading
  else if (tab === "Board") body = teamBoard(unit);
  else if (tab === "Task List") body = register("tasks", { filter: (t) => t.unit === unit, preset: { unit }, title: unit + " tasks", hide: ["unit"], merge: TASK_MERGE, empty: "No tasks yet. Add one and link it to its ticket, so the board card shows its progress." });
  else if (tab === "Deliverables") body = register("documents", { filter: (d) => d.unit === unit, preset: { unit }, title: unit + " deliverables", hide: ["unit"], merge: DOC_MERGE, empty: "No deliverables yet. Add each document this team produces, such as a BRD, and link it to its ticket." });
  else if (tab === "Label List") body = register("labels", { filter: (l) => l.unit === unit, preset: { unit }, title: unit + " labels", hide: ["unit"], merge: [{ label: "Label", keys: ["name", "color"], cell: (r) => labelChip(r.name, r.unit) }], empty: "No labels yet. Labels group this team's tasks, for example Requirement or Bug." });
  else if (tab === "Timesheet") body = timeSection(unit + " timesheet", timesheet.filter((t) => mine.some((m) => `${taskScope(m)} · ${m.title}` === t[1])), "No time recorded for this team's tasks yet. Officers record hours under Project Control, Timesheet.");
  else body = teamProjects(unit, mine, tickets);
  const thisMonth = today().slice(0, 7);
  const lateTickets = tickets.filter(({ t, a }) => a.status !== "Done" && a.status !== "Waiting" && t.target && t.target < today()).length;
  const cards = team
    ? metric("Waiting for pick-up", tickets.filter(({ a }) => a.status === "Open").length, "Tickets the chief has not picked up") +
      metric("In progress", tickets.filter(({ a }) => ["Assigned", "In Progress", "In Review"].includes(a.status)).length, "Tickets being worked on") +
      metric("Overdue", lateTickets + mine.filter(isOverdue).length, `${plural(lateTickets, "ticket")}, ${plural(mine.filter(isOverdue).length, "task")} past due`) +
      metric("Done this month", tickets.filter(({ a }) => a.status === "Done" && (a.doneOn || "").startsWith(thisMonth)).length, "Tickets finished")
    : metric("Tasks", mine.length, "All statuses") + metric("Open", mine.filter((t) => t.status !== "Completed").length, "Needs follow-up") + metric("Overdue", mine.filter(isOverdue).length, "Past due date") + metric("Blocked", mine.filter((t) => t.status === "Blocked").length, "Needs action");
  return head(unit, team ? "Tickets assigned to this team, its tasks and the documents it delivers." : "Tasks, deliverables, labels and time for this work unit.") + `<div class="cards">${cards}</div>` + bar + body;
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
  action: () => head("Action Plan", "Planned DICT work. Approve a ticket, then assign it to the SDLC teams that should work on it.") + register("actions", { extra: ticketExtra, derived: ["Teams", teamsCell], quick: ["status"], merge: ACTION_MERGE }),
  unplanned: () => head("Unplanned Requests", "Urgent or new work outside the Action Plan. Once approved, assign it to the SDLC teams.") + register("unplanned", { extra: ticketExtra, derived: ["Teams", teamsCell], merge: UNPLANNED_MERGE }),
  charter: () => head("Project Charter", "Draft, submit and track approval. Fields are pending confirmation against the DICT template.") + register("charters"),
  projectversion: () => head("Project &amp; Version", "Master project and version records.") + register("projects", { extra: projectLink }) + register("versions", { extra: versionLink }),
  workspace: workspacePage,
  versiondetail: versionPage,
  documents: () => head("Document Tracking", "Required documents, reviews and due dates.") + register("documents", { merge: DOC_MERGE }),
  signoff: () => head("Project Sign-off", "Record acceptance. Fields are pending confirmation against the DICT template.") + register("signoffs"),
  adminreport: adminReport,
  managementreport: managementPage,
  systemsettings: settingsForm,
  ...Object.fromEntries(Object.entries(UNITS).map(([key, unit]) => [key, () => workPage(unit)])),
};
