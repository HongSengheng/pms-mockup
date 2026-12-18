// SDLC plan per project version. The PM plans it while drafting the version's charter; management's approval freezes
// it as the baseline; the teams then track progress on Version Detail → Delivery. SDLC Overview lists every running version.
// A version that needs no charter is planned on its Delivery tab, without an approval step.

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
// Which activities each kind of work needs; the PM can still switch any of them on or off.
const TEMPLATES = {
  "New system": ACTIVITIES.map((a) => a[0]),
  Enhancement: ["ba", "dbd", "dev", "roll", "qa", "sec", "ins", "prod"],
  "Fix bug": ["dev", "roll", "qa", "sec", "prod"],
};
const workflows = {}; // version id -> activities
const newWorkflow = () =>
  ACTIVITIES.map(([key, , , after]) => ({ key, on: true, due: "", after: [...after], status: "Not Started", members: [], deliverable: "", evidence: "" }));

// Samples: ToI e-Filing's charter waits for approval; Human Resource System's was approved and two dates slipped since;
// Enterprise Audit System's charter is still a draft with dates missing.
function seed(id, done, current, due, off = []) {
  workflows[id] = newWorkflow();
  workflows[id].forEach((a) => {
    if (done.includes(a.key)) a.status = "Completed";
    if (current.includes(a.key)) a.status = "In Progress";
    a.due = due[a.key] || "";
    if (off.includes(a.key)) a.on = false;
  });
}
seed("VER-001", ["ba", "dbd"], ["dev"], { ba: "2026-09-30", dbd: "2026-10-15", dev: "2026-12-16", roll: "2026-12-18", qa: "2026-12-24", sec: "2026-12-22", ins: "2026-12-22", media: "2026-12-26", train: "2026-12-29", prod: "2026-12-31" });
seed("VER-004", ["ba", "dbd", "dev", "roll", "sec"], [], { ba: "2026-10-20", dbd: "2026-10-31", dev: "2026-11-27", roll: "2026-12-02", qa: "2026-12-16", sec: "2026-12-05", ins: "2026-12-10", media: "2026-12-15", train: "2026-12-22", prod: "2026-12-30" });
seed("VER-008", [], [], { ba: "2027-03-15", dbd: "2027-04-05", dev: "2027-06-11" }, ["media"]);
workflows["VER-001"][2].members.push("Officer A");

const info = (key) => ACTIVITIES.find((a) => a[0] === key);
const sdlcVersion = () => db.versions.find((v) => v.id === ui.sdlcVersion) || db.versions[0];
const flow = () => (workflows[sdlcVersion().id] ||= newWorkflow());
const activity = (key) => flow().find((a) => a.key === key);
const canSetup = () => allowed("sdlcSetup");
const canUpdate = () => allowed("sdlcUpdate");
// A chief assigns members of their own bureau only.
const canAssign = (bureau) => canSetup() || CHIEF_BUREAU[role] === bureau;

// QA and production follow the version's latest QA request (FQA03 / FQA04), when it has one.
function fromQaRequest(a, v = sdlcVersion()) {
  // A beta build is tested early: it shows QA at work but never completes QA or leads to production.
  const mine = db.qaRequests.filter((x) => x.version === vName(v)), r = mine.filter((x) => !isBeta(x)).at(-1);
  const betaTested = mine.some((x) => isBeta(x) && !["confirm", "returned", "rejected"].includes(x.step));
  if (!r) return a.key === "qa" && betaTested ? "In Progress" : null;
  // UAT starts when the QA Leader approves the FQA (forwarded) and closes when the RQA05 is issued (closed).
  if (a.key === "qa") return ["forwarded", "testing", "verify", "fix"].includes(r.step) || betaTested && ["confirm", "returned", "rejected"].includes(r.step) ? "In Progress" : ["closed", "approved", "deploying", "released", "failed"].includes(r.step) ? "Completed" : "Not Started";
  if (a.key === "prod") return { deploying: "In Progress", released: "Completed", failed: "Blocked" }[r.step] || "Not Started";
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
  logAdmin(`${vName(sdlcVersion())}: ${message}`, currentPage);
}
// Open a version's Delivery tab, where its plan and progress are.
function pickSdlcVersion(id) {
  Object.assign(ui, { version: id, sdlcVersion: id });
  ui.tab.version = "Delivery";
  go("versiondetail");
}

/* ---------- The plan, the charter that approves it, and its baseline ---------- */
// A charter covers its base version and any combined versions; one set of signatures and one plan, kept on the base.
const charterFor = (v) => db.charters.find((c) => c.version === vName(v) || (c.covers || []).includes(vName(v)));
const combinedOf = (c) => (c.covers || []).map((n) => db.versions.find((v) => vName(v) === n)).filter(Boolean);
const versionOfCharter = (c) => db.versions.find((v) => vName(v) === c.version);
const planTarget = (v) => (workflows[v.id] || []).filter((a) => a.on && a.due).map((a) => a.due).sort().pop() || "";
const charterTarget = (c) => { const v = versionOfCharter(c); return (v && planTarget(v)) || c.target || ""; };
const awaitingApproval = (c) => !!c && /Waiting for|Pending|Submitted/.test(c.status); // signed by the PM, not yet by the Director
// The last approved plan. It stays while a changed charter is being signed again, so the changes still show.
const baselineOf = (c) => c?.baseline || null;
const dayDiff = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 864e5);
// What stops the plan from going to management: nothing chosen, or a required activity without a due date.
function planGaps(v) {
  const req = (workflows[v.id] || []).filter((a) => a.on);
  if (!req.length) return "Choose the SDLC activities this version needs.";
  const undated = req.filter((a) => !a.due).map((a) => info(a.key)[1]);
  return undated.length ? `Give a due date to ${undated.join(", ")}.` : "";
}
// Management's approval freezes the plan: each required activity's due date and the target.
function captureBaseline(c) {
  const v = versionOfCharter(c);
  if (!v) return;
  c.baseline = Object.fromEntries((workflows[v.id] || []).filter((a) => a.on).map((a) => [a.key, a.due]));
  c.baselineTarget = c.target = planTarget(v);
  c.baselineScope = c.objective || "";
  c.baselineText = charterSnap(c); // every section of the form as the Director signed it
  delete c.changes;
}
// What changed in the plan or the scope since management approved the charter.
function charterChanges(c) {
  const v = c && versionOfCharter(c), base = c?.baseline;
  if (!v || !base) return [];
  const out = (workflows[v.id] || []).flatMap((a) => {
    const name = info(a.key)[1], was = base[a.key];
    if (a.on && was === undefined) return [`${name} added`];
    if (!a.on && was !== undefined) return [`${name} dropped`];
    if (a.on && (a.due || "") !== (was || "")) return [`${name}: due ${was ? shortDate(was) : "not set"} → ${a.due ? shortDate(a.due) : "not set"}`];
    return [];
  });
  return out.concat(charterTextChanges(c));
}
// An approved charter whose plan or scope has changed since: the changes must be signed again (PM, Deputy Director, Director).
const needsResign = (c) => c?.status === "Approved by Management" && charterChanges(c).length > 0;
const charterState = (c) => `${show("status", c.status)}${needsResign(c) ? " " + pill("Changed · sign again", "amber") : c.rev && c.status !== "Approved by Management" ? " " + pill("Revision " + c.rev, "amber") : ""}`;
// Start signing the changes: the approval is kept in the charter's revisions, the signatures start again from the PM.
function startResign(id) {
  const c = db.charters.find((x) => x.id === id), changes = charterChanges(c);
  if (!needsResign(c)) return;
  if (!confirm(`Sign the changes to charter ${c.id} again?\n\n${changes.join("\n")}\n\nThe PM signs, then the Deputy Director, then the Director. Until the Director signs, the last approved plan stays the baseline.`)) return;
  (c.revisions ||= []).push({ rev: c.rev || 0, signs: c.signs, decisionOn: c.decisionOn, baseline: c.baseline, baselineTarget: c.baselineTarget });
  Object.assign(c, { rev: (c.rev || 0) + 1, status: "Draft", signs: {}, changes });
  logAdmin(`Charter ${c.id} of ${c.version}: revision ${c.rev} started to sign the changes (${changes.join("; ")})`, currentPage);
  signDialog(c.id, "charters");
}
function openCharter(id) {
  ui.charter = id;
  go("charterdetail");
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

// The delivery plan: which activities, their due dates and order. Locked while the charter waits for management;
// after approval every change is shown against the approved baseline.
function planEditor(v) {
  ui.sdlcVersion = v.id;
  // The administrator can change a locked plan; the change goes to the audit log like any other.
  const c = charterFor(v), locked = awaitingApproval(c), base = baselineOf(c), can = canSetup() && (!locked || role === "admin"), edit = can ? "" : "disabled";
  const templates = can && !base ? `<div class="filters"><span class="muted">Start from template:</span>${Object.keys(TEMPLATES).map((n) => button(n, `applyTemplate('${n}')`)).join("")}</div>` : "";
  const note = locked ? `<div class="notice">Charter ${c.id} is waiting for signatures, so the plan is locked. It unlocks when the Director signs (the plan becomes the baseline) or when it is returned.${role === "admin" ? " As administrator you can still change it; every change is logged." : ""}</div>`
    : needsResign(c) ? `<div class="notice">The plan or scope has changed since the Director approved charter ${c.id}${c.decisionOn ? " on " + shortDate(c.decisionOn) : ""}. The changes must be signed again: open the <a class="link" onclick="openCharter('${c.id}')">charter</a>.</div>`
    : base && c.status !== "Approved by Management" ? `<p class="muted">Revision ${c.rev || 1} of charter ${c.id}: changes are compared with the last approved plan until the Director signs.</p>`
    : base ? `<p class="muted">Approved${c.decisionOn ? " on " + shortDate(c.decisionOn) : ""}${c.decidedBy ? " by " + esc(c.decidedBy) : ""}. Any change to the plan or scope must be signed again.</p>`
    : !canSetup() ? `<p class="muted">Read only. The Project Manager plans the SDLC.</p>` : "";
  if (!workflows[v.id]) return panel("Delivery plan (SDLC)", note + (can ? `<p class="muted">No plan yet. Start from a template, then set the due dates.</p>` + templates : `<div class="empty">No plan yet.</div>`));
  const was = (a) => {
    if (!base) return [];
    if (!a.on) return [base[a.key] !== undefined ? pill("Dropped after approval", "amber") : "—"];
    if (base[a.key] === undefined) return [pill("Added after approval", "amber")];
    const d = a.due && base[a.key] ? dayDiff(base[a.key], a.due) : 0;
    return [(base[a.key] ? shortDate(base[a.key]) : "—") + (d ? ` ${pill((d > 0 ? "+" : "") + d + " days", d > 0 ? "red" : "green")}` : "")];
  };
  const rows = flow().map((a, i) => {
    const [, name, bureau] = info(a.key);
    const depends = ACTIVITIES.slice(0, i).map(([key, label]) => `<label class="dep"><input type="checkbox" ${edit} ${a.after.includes(key) ? "checked" : ""} onchange="toggleDependency('${a.key}','${key}',this.checked)"> ${label}</label>`).join("");
    return [
      `<label><input type="checkbox" ${edit} ${a.on ? "checked" : ""} onchange="setSetup('${a.key}','on',this.checked)"> <b>${name}</b></label>`,
      bureau,
      a.on ? (() => { const s = activityStart(v, a); return can ? `<input type="date" value="${esc(a.start || "")}" onchange="setSetup('${a.key}','start',this.value)" title="${s.auto && s.on ? "Empty: starts the day after what it waits for, " + shortDate(s.on) : ""}">${s.auto && s.on ? `<small class="muted">auto ${shortDate(s.on)}</small>` : ""}` : s.on ? shortDate(s.on) : "—"; })() : "—",
      a.on ? (can ? `<input type="date" value="${esc(a.due)}" onchange="setSetup('${a.key}','due',this.value)">` : a.due ? shortDate(a.due) : '<span class="muted">Not set</span>') : '<span class="muted">Not required</span>',
      !a.on || !i ? "—" : `<details><summary>${a.after.map((k) => info(k)[1]).join(", ") || "Nothing"}</summary>${depends}</details>`,
      ...was(a),
    ];
  });
  const target = planTarget(v), late = base && c.baselineTarget && target && target !== c.baselineTarget ? ` <span class="muted">(approved ${shortDate(c.baselineTarget)})</span>` : "";
  return panel("Delivery plan (SDLC)", note + templates + sampleRows([["Activity", "Bureau", "Start", "Due date", "Starts after", ...(base ? ["Approved date"] : [])], ...rows]) +
    `<p>Target from the plan: <b>${target ? shortDate(target) : "not set"}</b>${late}</p>`);
}

function activityCard(a) {
  const [, name, bureau] = info(a.key);
  const waits = waitingFor(a);
  const linked = fromQaRequest(a);
  const current = statusOf(a);
  const locked = !linked && waits.length > 0 && a.status === "Not Started";
  const edit = canUpdate() && (!locked || role === "admin") ? "" : "disabled"; // the administrator can override the lock
  const state = linked
    ? `${status(linked)} <a class="link" onclick="openQaRequest('${db.qaRequests.filter((x) => x.version === vName(sdlcVersion())).at(-1)?.id}')">From the QA request</a>`
    : locked
      ? `${pill("Locked", "gray")} Waiting for ${waits.join(", ")}${role === "admin" ? ` <select title="Administrator override" onchange="setStatus('${a.key}',this.value)">${options(WORK_STATUS, a.status)}</select>` : ""}`
      : canUpdate() ? `<select onchange="setStatus('${a.key}',this.value)">${options(WORK_STATUS, a.status)}</select>` : status(current);
  const warning = !locked && !linked && waits.length ? `<div class="notice">An earlier activity was reopened: ${waits.join(", ")}.</div>` : "";
  const members = a.members.map((m, i) => pill(esc(m) + (canAssign(bureau) ? ` <a class="link" onclick="removeMember('${a.key}',${i})">×</a>` : ""))).join(" ") || `<span class="muted">No members yet</span>`;
  const available = officers.filter((o) => o.active && o.bureau === bureau && !a.members.includes(o.name));
  const assign = canAssign(bureau)
    ? available.length ? `<select onchange="addMember('${a.key}',this.value)"><option value="">＋ Assign member</option>${available.map((o) => `<option>${esc(o.name)}</option>`).join("")}</select>` : `<span class="muted">No other ${bureau} officers.</span>`
    : "";
  const text = (field, label) => `<div class="field"><label>${label}</label><input ${edit} value="${esc(a[field])}" onchange="setSetup('${a.key}','${field}',this.value)"></div>`;
  const late = a.due && current !== "Completed" && a.due < today() ? pill("Overdue", "red") : "";
  return `<section class="panel"><div class="panelhead"><h3>${name} <span class="muted">· ${bureau}${a.due ? " · due " + shortDate(a.due) : ""}</span> ${late}</h3><div>${state}</div></div>${warning}<p>${members} ${assign}</p><div class="formgrid">${text("deliverable", "Deliverable")}${text("evidence", "Evidence (link or reference)")}</div></section>`;
}

function progressTab(v) {
  ui.sdlcVersion = v.id;
  const required = flow().filter((a) => a.on);
  if (!required.length) return panel("Progress", `<div class="empty">No activities are required. Choose them in the delivery plan.</div>`);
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

// SDLC Overview: every running version, where it is and what needs attention. Plans live in charters; progress on each version.
pages.sdlc = () => {
  const rows = db.versions.filter((v) => v.status !== "Closed").map((v) => {
    const c = charterFor(v), base = baselineOf(c), req = (workflows[v.id] || []).filter((a) => a.on), w = whereIs(v);
    const done = req.filter((a) => statusOf(a, v) === "Completed").length, open = req.filter((a) => statusOf(a, v) !== "Completed");
    const late = open.filter((a) => a.due && a.due < today()).length, slipped = base ? req.filter((a) => base[a.key] && a.due > base[a.key]).length : 0;
    const next = open.filter((a) => a.due).sort((x, y) => (x.due < y.due ? -1 : 1))[0];
    return [
      `<a class="link" onclick="pickSdlcVersion('${v.id}')">${esc(vName(v))}</a>`,
      c ? `<span class="stack"><a class="link" onclick="openCharter('${c.id}')">${c.id}</a>${show("status", c.status)}</span>` : `<span class="muted">${req.length ? "No charter" : "Not planned"}</span>`,
      !req.length || !w ? "—" : `<span class="stack">${w.at < 0 ? "—" : `<b>${PHASES[w.at].name}</b>`}<small class="en">${w.note}</small></span>`,
      req.length ? `<span class="stack"><span>${Math.round((done / req.length) * 100)}% <small class="muted">${done} of ${req.length}</small></span>${[late ? pill(`${late} overdue`, "red") : "", slipped ? pill(`${slipped} later than approved`, "amber") : ""].filter(Boolean).join(" ")}</span>` : "—",
      next ? `${esc(info(next.key)[1])}<small class="en">${shortDate(next.due)}</small>` : "—",
    ];
  });
  return head("SDLC Overview", "Where every running version stands. The PM plans a version in its charter; teams update progress on the version's Delivery tab.") +
    exportPanel("Running versions", searchBox + `<div class="wrapcells">${sampleRows([["Version", "Charter", "Stage", "Progress", "Next due"], ...rows])}</div>`);
};

// Charter Detail: the charter, its delivery plan, and management's decision on both.
pages.charterdetail = () => {
  const c = db.charters.find((x) => x.id === ui.charter) || db.charters[0];
  if (!c) return head("Project Charter", "No charter yet.");
  const v = versionOfCharter(c), edit = allowed("projects"), drafting = /Draft|Returned/.test(c.status);
  const gaps = v ? planGaps(v) : "The charter's version no longer exists.", req = v ? (workflows[v.id] || []).filter((a) => a.on) : [];
  const actions = [
    canEditCharter(c) ? button("Edit charter", `charterEditDialog('${c.id}')`, true) : "",
    edit && drafting ? button("Change PM", `charterPmDialog('${c.id}')`) : "",
    edit && (c.status === "Approved by Management" || role === "admin") ? button(c.file ? "Change signed copy" : "Record signed copy", `charterCopyDialog('${c.id}')`) : "",
    button("Print for signature", `printCharter('${c.id}')`),
  ].filter(Boolean).join(" ");
  const base = baselineOf(c);
  return head(`Charter ${esc(c.id)} · ${esc(c.version)}`, v ? `Plans <a class="link" onclick="openVersion('${v.id}')">${esc(c.version)}</a>. Draft the scope and the SDLC plan together; then the PM signs, then the Deputy Director, then the Director.` : "") +
    `<div class="cards">${metric("Approval status", charterState(c), `${SIGNERS.filter((x) => signsOf(c)[x.key]).length} of 3 signatures`)}${metric("Target", charterTarget(c) ? shortDate(charterTarget(c)) : "Not set", base && c.baselineTarget ? "Approved " + shortDate(c.baselineTarget) : "From the delivery plan")}${metric("SDLC activities", req.length, v && workflows[v.id] ? `${workflows[v.id].length - req.length} not required` : "No plan yet")}${metric("Project Manager", esc(c.pm || "—"), "")}</div>` +
    (actions ? `<div class="filters">${actions}</div>` : "") +
    (c.file ? `<p class="muted">Signed copy: <span class="docpath">${esc(c.file)}</span></p>` : "") +
    (edit && drafting && gaps ? `<div class="notice">Before the PM signs: ${gaps}</div>` : "") +
    (needsResign(c) ? `<div class="notice"><b>Changed since the approval${c.decisionOn ? " of " + shortDate(c.decisionOn) : ""}. The changes must be signed again.</b><ul>${charterChanges(c).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>${["admin", "pm"].includes(role) ? button("Sign the changes as PM", `startResign('${c.id}')`, true) : '<span class="muted">Waiting for the PM to sign the changes.</span>'}</div>`
      : c.rev && c.status !== "Approved by Management" && c.changes?.length ? `<div class="notice">Revision ${c.rev}: signing these changes again.<ul>${c.changes.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>` : "") +
    ((c.covers || []).length ? panel("Projects covered", `<p class="muted">Base: <b>${esc(c.version)}</b>. The base version's plan and sign-off apply to all of them.</p><ul>${c.covers.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>`) : "") +
    (edit && drafting && c.ticket ? `<div class="filters">${button("Change combined projects", `charterDialog('${c.ticket}','${c.base}','${c.id}')`)}</div>` : "") +
    charterNav() +
    panel(`<span class="kh">ការស្នើសុំដាក់ឱ្យដំណើរការគម្រោង</span> Project Charter`, `<p class="muted">In the order of DICT's paper charter. Fields marked <small class="pulled">from …</small> are filled in from the system; the PM types the rest with <b>Edit charter</b>.${awaitingApproval(c) ? " The charter is waiting for signatures, so it cannot be changed now." : ""}</p>${charterForm(c)}${c.file ? `<p class="muted">Signed copy: ${esc(c.file)}</p>` : ""}`) +
    charterRiskPanel(c, canEditCharter(c)) + charterResourcePanel(c, canEditCharter(c)) + charterMilestonePanel(c) +
    (v ? planEditor(v) : "") +
    anchored(7, panel(secTitle(7, "ការអនុម័ត", "Approval"), `<p class="muted">The PM signs first, then the Deputy Director, then the Director. The Director's signature approves the charter and freezes its plan as the baseline.</p>${signBoxes(c, "charters")}`)) +
    charterTimelinePanel(c) + charterAttachPanel(c);
};