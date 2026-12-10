// SDLC workflow per project version: the PM sets it up, teams track progress (sections 6 and 7).

const BUREAUS = ["R&DB", "DMB", "QAB", "TRNB", "MMB", "ITSB", "ITIB"];
const WORK_STATUS = ["Not Started", "In Progress", "Completed", "Delayed", "Blocked"];
// [key, name, bureau, usual dependencies]. An activity may only depend on ones listed above it.
const ACTIVITIES = [
  ["ba", "Requirements & Analysis", "R&DB", []],
  ["dbd", "Database Design", "DMB", ["ba"]],
  ["dev", "Development", "R&DB", ["dbd"]],
  ["roll", "DEV Rollout", "R&DB", ["dev"]],
  ["qa", "QA / UAT", "QAB", ["roll"]],
  ["sec", "Security Review", "ITIB", ["dev"]],
  ["ins", "User Instructions", "ITSB", ["dev"]],
  ["media", "Training Video", "MMB", ["ins"]],
  ["train", "Training", "TRNB", ["media"]],
  ["prod", "Production Deployment", "ITIB", ["qa", "sec"]],
];
const TEMPLATES = {
  "New system": ACTIVITIES.map((a) => a[0]),
  "Bug fix": ["dev", "roll", "qa", "sec", "prod"],
  "DB change": ["dbd", "dev", "roll", "qa", "sec", "prod"],
};
const workflows = {}; // version id -> activities
const newWorkflow = () =>
  ACTIVITIES.map(([key, , , after]) => ({ key, on: true, due: "", after: [...after], status: "Not Started", members: [], deliverable: "", evidence: "" }));

// Samples: ToI e-Filing is in development; Human Resource System has reached QA.
function seed(id, done, current) {
  workflows[id] = newWorkflow();
  workflows[id].forEach((a) => {
    if (done.includes(a.key)) a.status = "Completed";
    if (current.includes(a.key)) a.status = "In Progress";
  });
}
seed("VER-001", ["ba", "dbd"], ["dev"]);
seed("VER-004", ["ba", "dbd", "dev", "roll", "sec"], []);
workflows["VER-001"][2].members.push("Officer A");

const info = (key) => ACTIVITIES.find((a) => a[0] === key);
const sdlcVersion = () => db.versions.find((v) => v.id === ui.sdlcVersion) || db.versions[0];
const flow = () => (workflows[sdlcVersion().id] ||= newWorkflow());
const activity = (key) => flow().find((a) => a.key === key);
const canSetup = () => role === "pm" || role === "admin";
const canUpdate = () => ["admin", "pm", "chief", "member"].includes(role);
// Bureau Chiefs assign their own bureau only (the demo chief belongs to R&DB).
const canAssign = (bureau) => canSetup() || (role === "chief" && bureau === "R&DB");

// For Human Resource System v1.0.0, QA and production follow the QA Request screen.
function fromQaRequest(a, v = sdlcVersion()) {
  if (`${v.project} ${v.version}` !== "Human Resource System v1.0.0") return null;
  if (a.key === "qa") return ["testing", "verify", "fix"].includes(qa.step) ? "In Progress" : ["closed", "approved", "deploying", "released", "failed"].includes(qa.step) ? "Completed" : "Not Started";
  if (a.key === "prod") return { deploying: "In Progress", released: "Completed", failed: "Blocked" }[qa.step] || "Not Started";
  return null;
}
const statusOf = (a, v) => fromQaRequest(a, v) || a.status;
// Unfinished activities this one waits for. A dependency that is not required passes on its own dependencies.
function waitingFor(a) {
  return [...new Set(a.after.flatMap((key) => {
    const other = activity(key);
    if (!other.on) return waitingFor(other);
    return statusOf(other) === "Completed" ? [] : [info(key)[1]];
  }))];
}

function changed(message) {
  const v = sdlcVersion();
  logAdmin(`${v.project} ${v.version}: ${message}`, "sdlc");
}
function pickSdlcVersion(id) {
  ui.sdlcVersion = id;
  go("sdlc");
}
function applyTemplate(name) {
  if (!confirm(`Apply the "${name}" template? It changes which activities are required and resets their dependencies.`)) return;
  flow().forEach((a) => {
    a.on = TEMPLATES[name].includes(a.key);
    a.after = [...info(a.key)[3]];
  });
  changed("applied template " + name);
}
function setSetup(key, field, value) {
  activity(key)[field] = value;
  changed(`changed ${field} of ${info(key)[1]}`);
}
function toggleDependency(key, other, on) {
  const a = activity(key);
  a.after = on ? [...a.after, other] : a.after.filter((k) => k !== other);
  changed("changed dependencies of " + info(key)[1]);
}
function setStatus(key, value) {
  activity(key).status = value;
  changed(`${info(key)[1]} is ${value}`);
}
function addMember(key, name) {
  if (!name) return;
  activity(key).members.push(name);
  changed(`assigned ${name} to ${info(key)[1]}`);
}
function removeMember(key, index) {
  const [name] = activity(key).members.splice(index, 1);
  changed(`removed ${name} from ${info(key)[1]}`);
}

function setupTab() {
  const edit = canSetup() ? "" : "disabled";
  const rows = flow().map((a, i) => {
    const [, name, bureau] = info(a.key);
    const depends = ACTIVITIES.slice(0, i).map(([key, label]) => `<label class="dep"><input type="checkbox" ${edit} ${a.after.includes(key) ? "checked" : ""} onchange="toggleDependency('${a.key}','${key}',this.checked)"> ${label}</label>`).join("");
    return [
      `<label><input type="checkbox" ${edit} ${a.on ? "checked" : ""} onchange="setSetup('${a.key}','on',this.checked)"> <b>${name}</b></label>`,
      bureau,
      a.on ? `<input type="date" ${edit} value="${esc(a.due)}" onchange="setSetup('${a.key}','due',this.value)">` : "Not required",
      !a.on || !i ? "—" : `<details><summary>${a.after.map((k) => info(k)[1]).join(", ") || "Nothing"}</summary>${depends}</details>`,
    ];
  });
  const templates = canSetup() ? `<div class="filters"><span class="muted">Start from template:</span>${Object.keys(TEMPLATES).map((n) => button(n, `applyTemplate('${n}')`)).join("")}</div>` : `<div class="notice">Read only. The Project Manager sets up the workflow.</div>`;
  return panel("Which activities does this version need?", templates + sampleRows([["Activity", "Bureau", "Due date", "Starts after"], ...rows]));
}

function activityCard(a) {
  const [, name, bureau] = info(a.key);
  const waits = waitingFor(a);
  const linked = fromQaRequest(a);
  const current = statusOf(a);
  const locked = !linked && waits.length > 0 && a.status === "Not Started";
  const edit = canUpdate() && !locked ? "" : "disabled";
  const state = linked
    ? `${status(linked)} <a class="link" onclick="go('qarequest')">From QA Request &amp; UAT</a>`
    : locked
      ? `${pill("Locked", "gray")} Waiting for ${waits.join(", ")}`
      : canUpdate() ? `<select onchange="setStatus('${a.key}',this.value)">${options(WORK_STATUS, a.status)}</select>` : status(current);
  const warning = !locked && !linked && waits.length ? `<div class="notice">An earlier activity was reopened: ${waits.join(", ")}.</div>` : "";
  const members = a.members.map((m, i) => pill(esc(m) + (canAssign(bureau) ? ` <a class="link" onclick="removeMember('${a.key}',${i})">×</a>` : ""))).join(" ") || `<span class="muted">No members yet</span>`;
  const available = officers.filter((o) => o.active && o.bureau === bureau && !a.members.includes(o.name));
  const assign = canAssign(bureau)
    ? available.length ? `<select onchange="addMember('${a.key}',this.value)"><option value="">＋ Assign member</option>${available.map((o) => `<option>${esc(o.name)}</option>`).join("")}</select>` : `<span class="muted">No other ${bureau} officers.</span>`
    : "";
  const text = (field, label) => `<div class="field"><label>${label}</label><input ${edit} value="${esc(a[field])}" onchange="setSetup('${a.key}','${field}',this.value)"></div>`;
  const late = a.due && current !== "Completed" && a.due < today() ? pill("Overdue", "red") : "";
  return `<section class="panel"><div class="panelhead"><h3>${name} <span class="muted">· ${bureau}${a.due ? " · due " + esc(a.due) : ""}</span> ${late}</h3><div>${state}</div></div>${warning}<p>${members} ${assign}</p><div class="formgrid">${text("deliverable", "Deliverable")}${text("evidence", "Evidence (link or reference)")}</div></section>`;
}

function progressTab() {
  const required = flow().filter((a) => a.on);
  if (!required.length) return panel("Progress", `<div class="empty">No activities are required. Select them in Setup.</div>`);
  const done = required.filter((a) => statusOf(a) === "Completed").length;
  const line = required.map((a) => {
    const state = statusOf(a);
    const css = state === "Completed" ? "done" : state === "Not Started" ? "" : "current";
    const mark = state === "Completed" ? "✓ " : state === "Not Started" && waitingFor(a).length ? "🔒 " : "";
    return `<span class="${css}">${mark}${info(a.key)[1]}</span>`;
  }).join("");
  return `<div class="cards">${metric("Progress", Math.round((done / required.length) * 100) + "%", `${done} of ${required.length} required`)}${metric("In progress", required.filter((a) => statusOf(a) === "In Progress").length, "Active now")}${metric("Blocked / delayed", required.filter((a) => /Blocked|Delayed/.test(statusOf(a))).length, "Needs action")}${metric("Not required", flow().length - required.length, "Excluded")}</div>` +
    `<section class="panel"><div class="stage">${line}</div></section>` + required.map(activityCard).join("");
}

pages.sdlc = () => {
  const v = sdlcVersion();
  if (!v) return head("SDLC Workflow", "Add a project version first.");
  const [tab, bar] = tabs("sdlc", ["Progress", "Setup"]);
  const picker = `<div class="filters"><label>Version <select onchange="pickSdlcVersion(this.value)">${db.versions.map((x) => `<option value="${x.id}" ${x === v ? "selected" : ""}>${esc(`${x.project} ${x.version}`)}</option>`).join("")}</select></label></div>`;
  return head("SDLC Workflow", "Set up the activities for a version, then track and staff them.") + picker + bar + (tab === "Setup" ? setupTab() : progressTab());
};
