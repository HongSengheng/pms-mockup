// DICT's paper request forms in the system: DBR001 V1.9 (DB work), FQA03 V1.2.1 (QA request) and FQA04 V1.1.2
// (small update: spelling, wording, numbers that do not touch a formula). The requester fills them in steps; most of it
// comes from the records: the system's code and names from the project, the functions from the Development tasks,
// the supporting documents from Document Tracking, the requester from the Officer List. Each prints in the paper's layout.
// Who signs is in requests.js (chainOf); the QA flow after the signatures is in workflows.js.

/* ---------- What the paper asks ---------- */
const QA_TYPES = ["New System or App", "New Features", "Fixed Bugs", "Enhancements"];
const QA_TYPES_KH = { "New System or App": "ប្រព័ន្ធ-កម្មវិធីថ្មី", "New Features": "បន្ថែមមុខងារថ្មី", "Fixed Bugs": "ដោះស្រាយបញ្ហា", Enhancements: "កែលម្អឱ្យប្រសើរឡើង" };
const QA_PARTS = ["UI", "Mobile", "Desktop", "API", "Microservice", "Cron Job"];
const FQA04_PARTS = ["UI", "Mobile", "Desktop"];
const ASSESSORS = ["Business Analyst", "Project Management", "Software Engineering", "ICT Security", "Network Engineering", "Other"];
// Technical impact, as the paper groups it.
const TECH_IMPACT = [
  ["Low", ["Update of letter templates or wording", "Update of the UI design"]],
  ["Medium", ["Update of algorithms", "Update of data used by database procedures"]],
  ["High", ["Update of the database design (ERD)", "Service calls across the LAN", "Change of connections (domain, IP)", "A service shared with other systems"]],
];
const LEGAL_RISKS = ["Strategic risk", "Financial risk", "Operational risk", "Compliance risk"];
const QA_DOCS = ["Project Charter", "System Requirement Document", "Context Diagram", "Business Flow Diagram", "System Flow Chart", "Entity Relationship Diagram", "Data Dictionary", "System Architecture Diagram", "UX/UI Design", "Legal Document", "Other"];
const SUPPORT_TEAMS = ["DMB", "ITIB"];
const ENVIRONMENTS_FQA04 = ["IWP", "EWP", "OWP"];
// DBR001's two ticks: create new or update. Running a script or fixing data updates; a new database or user is new.
const DB_REQUEST_TYPES = ["Create new structure", "Update structure", "Run script", "Data fix", "Create database or user", "Other"];
const dbTick = (type) => (/^Create/.test(type) ? "Create New" : /Update|Run script|Data fix/.test(type) ? "Update" : "");

/* ---------- Filled in from the records ---------- */
const versionNamed = (name) => db.versions.find((v) => vName(v) === name);
const projectRecordOf = (name) => { if (!name) return undefined; const v = versionNamed(name); return db.projects.find((p) => p.name === (v ? v.project : name.replace(/ v[\d.]+.*$/, ""))); };
// Where one FQA03 document stands for a version (user, 19 Dec 2026). A document filed on the version counts first; one with no
// version counts only through the version's own tickets. The Project Charter also comes from the Project Charter register:
// approved with its signed copy stored = collected, approved = soft copy. "Not required" is said on the document.
const FQA_DOC_STATES = ["Missing", "Soft copy only", "Collected", "Not required"];
const versionTickets = (version) => [...new Set([...allInits().filter(({ ini }) => `${ini.project} ${ini.version}` === version).map(({ t }) => t.id), ...db.qaRequests.filter((r) => r.version === version).map((r) => r.ticket)].filter(Boolean))];
function fqaDocState(version, type, tickets = versionTickets(version)) {
  const docs = db.documents.filter((x) => x.type === type);
  const d = docs.find((x) => x.version === version && x.status !== "Missing") || docs.find((x) => !x.version && tickets.includes(x.ticket) && x.status !== "Missing")
    || docs.find((x) => x.version === version) || docs.find((x) => !x.version && tickets.includes(x.ticket));
  const v = versionNamed(version), c = type === "Project Charter" && v && charterFor(v);
  if (c && c.status === "Approved by Management" && (!d || d.status !== "Collected")) return { state: c.file ? "Collected" : "Soft copy only", charter: c, doc: d, note: `${c.id} approved${c.file ? ", signed copy stored" : ""}` };
  if (!d) return { state: "Missing", charter: c || null, note: c ? `${c.id}: ${c.status}` : "" };
  const state = d.status === "Not required" ? "Not required" : d.status === "Collected" ? "Collected" : d.link || d.status === "Collected (soft copy only)" ? "Soft copy only" : "Missing";
  return { state, doc: d, charter: c || null, note: `${d.id} · ${d.title || d.type}` };
}
function paperDefaults(form, t, version) {
  const v = versionNamed(version), p = projectRecordOf(version), c = v && charterFor(v);
  const first = v && /^v?1(\.0)*$/.test(v.version); // a first release (v1.0, v1.0.0) is a new system
  const tickets = [...new Set([...(t ? [t.id] : []), ...versionTickets(version)])];
  const docs = Object.fromEntries(QA_DOCS.map((type) => {
    const x = fqaDocState(version, type, tickets);
    return [type, { soft: ["Soft copy only", "Collected"].includes(x.state), hard: x.state === "Collected", comment: x.state === "Not required" ? `Not required${x.doc?.comment ? ": " + x.doc.comment : ""}` : x.state === "Missing" ? "" : x.note }];
  }));
  return {
    type: first ? "New System or App" : t?.id.startsWith("UP") ? "Fixed Bugs" : "New Features",
    scope: (c && charterValue(c, "scope")) || t?.titleEn || "",
    users: p?.targetUsers || "",
    parts: { UI: `${v ? v.project : version} ${v ? v.version : ""}`.trim() },
    store: false, reason: "", assess: [], tech: [], legal: [], docs,
    support: [], envs: [], changes: [],
  };
}

/* ---------- The request dialog: one wizard per form ---------- */
const pField = (label, html, req = true, wide = false) => `<div class="field${wide ? " wide" : ""}"><label>${label} ${req ? '<b class="req">*</b>' : "<em>optional</em>"}</label>${html}</div>`;
const pChecks = (name, list, on, kh = {}) => `<div class="chips">${list.map((x) => `<label class="chip"><input type="checkbox" name="${name}" value="${esc(x)}" ${(on || []).includes(x) ? "checked" : ""}><span>${esc(x)}${kh[x] ? ` <small>${kh[x]}</small>` : ""}</span></label>`).join("")}</div>`;
function partsBlock(list, paper) {
  return `<table class="scopetable"><thead><tr><th></th><th>Part</th><th>Service name and version</th></tr></thead><tbody>${list.map((x) => `<tr><td><input type="checkbox" name="p_part" value="${x}" ${paper.parts?.[x] !== undefined ? "checked" : ""} aria-label="Deploy ${x}"></td><td><b>${x}</b></td>
    <td><input name="p_svc_${x.replace(/\W/g, "")}" value="${esc(paper.parts?.[x] || "")}" placeholder="${x === "Mobile" || x === "Desktop" ? "App name" : "Service name Vx.x.x"}" oninput="if(this.value.trim())this.closest('tr').querySelector('[name=p_part]').checked=true"></td></tr>`).join("")}</tbody></table>
    <label class="check"><input type="checkbox" name="p_store" ${paper.store ? "checked" : ""}> Ask ITIB to open internet access so the App Store and Play Store teams can review and approve the app</label>`;
}
// The ticket's Development tasks: those planned under a feature or update (project initialization) are tested as that feature, the others one by one.
function featureGroups(t) {
  const all = db.tasks.filter((k) => k.ticket === t.id && k.unit === "Development"), groups = [];
  for (const k of all) {
    const f = featureOfTask(k);
    if (!f) continue;
    let g = groups.find((x) => x.id === featRef(f));
    if (!g) groups.push((g = { id: featRef(f), init: f.init, f, tasks: [] }));
    g.tasks.push(k);
  }
  return { groups, tasks: all.filter((k) => !featureOfTask(k)) };
}
const taskSpan = (list) => { const s = list.map((k) => k.start).filter(Boolean).sort()[0], e = list.map((k) => k.due).filter(Boolean).sort().at(-1); return [s || "", e || ""]; };
// The tasks of a feature item, as they stand now.
const itemTasks = (i) => (i.tasks || []).map((id) => db.tasks.find((k) => k.id === id)).filter(Boolean);
const itemSub = (i) => (i.feature ? `<small class="en">${esc(i.feature.type || "Feature")}${i.feature.ref ? ` · ${esc(i.feature.ref)}` : ""} · tasks: ${itemTasks(i).map((k) => esc(k.title)).join("; ") || "—"}</small>` : "");
// Only finished work can be sent to QA (user, 19 Dec 2026): a feature or update when every one of its tasks is Done,
// a task when it is Done. The rest is shown greyed out, and a beta lists it under "Not in this build yet".
const groupDone = (g) => g.tasks.length > 0 && g.tasks.every((k) => k.status === "Done");
const notDoneNote = (list) => (list.length ? `Not done yet · ${list.filter((k) => k.status === "Done").length} of ${list.length} task${list.length > 1 ? "s" : ""} done` : "No task yet");
// A task's status in the dialog: a select for whoever may move it on the board (user, 19 Dec 2026), else plain text.
const reqTaskStatusCell = (k) => (k.status !== "Done" && canMoveTask(k)
  ? `<select class="rqstatus" aria-label="Status of ${esc(k.title)}" onchange="reqTaskStatus(this,'${k.id}')">${TASK_COLS.map(([v, l]) => `<option value="${v}" ${v === k.status ? "selected" : ""}>${l}</option>`).join("")}</select>`
  : esc(k.status));
// Changes a task's status from the request dialog, as dragging it on the board would, then unlocks what is now done.
function reqTaskStatus(sel, id) {
  const k = db.tasks.find((x) => x.id === id), f = sel.closest("form");
  if (!k || !canMoveTask(k)) { sel.value = k?.status || ""; return alert(TASK_LOCKED); }
  const old = k.status;
  k.status = sel.value;
  if (taskStatusChanged(k, old) === false) { sel.value = k.status; return; }
  logAdmin(`${k.id} moved to ${k.status} (from the ${f.querySelector("[name=build]") ? "QA request" : "request"} dialog)`, currentPage);
  const { groups } = featureGroups(findTicket(k.ticket));
  f.querySelectorAll(".scopetable tbody:not(.extra) tr[data-tasks]").forEach((tr) => {
    const ids = tr.dataset.tasks.split(" "), list = ids.map((x) => db.tasks.find((y) => y.id === x)).filter(Boolean);
    if (!ids.includes(id)) return;
    const g = tr.classList.contains("ftrow") && groups.find((x) => x.id === tr.querySelector("input").value);
    const ok = g ? groupDone(g) : list.every((x) => x.status === "Done"), box = tr.querySelector("input[type=checkbox]"), was = !box.disabled;
    tr.classList.toggle("notdone", !ok); box.disabled = !ok; if (ok && !was) box.checked = true; if (!ok) box.checked = false;
    const note = tr.querySelector(".ndnote"); if (note) { note.hidden = ok; note.textContent = g ? notDoneNote(g.tasks) : "Not done yet"; }
    const d = tr.querySelector(".qadesc"); if (d) d.hidden = !ok;
    if (k.status === "Done") { const c = sel.closest(".rqst"); if (c) c.textContent = "Done"; }
  });
  if (f.missing && f.missing.value === (f.missing.dataset.auto || "")) f.missing.value = f.missing.dataset.auto = [...f.querySelectorAll(".scopetable tr.notdone")].map((tr) => tr.dataset.name).join(", ");
  toast(`${k.id} is now ${k.status}${k.status === "Done" ? "; it can be tested" : ""}.`);
}
function taskTable(form, t, r) {
  const { groups, tasks } = featureGroups(t), saved = (id) => (r.items || []).find((i) => i.id === id);
  const extra = (r.items || []).filter((i) => !tasks.some((k) => k.id === i.id) && !groups.some((g) => g.id === i.id));
  const ph = form === "FQA04" ? "e.g. Check the KH spelling of the filter labels" : "e.g. Add, edit and search staff records";
  const desc = (id, ok = true) => `<textarea class="qadesc" ${ok ? "" : "hidden"} name="desc-${esc(id)}" rows="2" oninput="if(this.value.trim())this.closest('tr').querySelector('[name=task],[name=feature]').checked=true" placeholder="${ph}">${esc(saved(id)?.desc || "")}</textarea>`;
  const span = (list) => taskSpan(list).map((d) => (d ? shortDate(d) : "—")).join(" · ");
  const featRows = groups.map((g) => { const ok = groupDone(g); return `<tr class="ftrow ${ok ? "" : "notdone"}" data-name="${esc(g.f.title)}" data-tasks="${g.tasks.map((k) => k.id).join(" ")}"><td><input type="checkbox" name="feature" value="${esc(g.id)}" aria-label="Include ${esc(g.f.title)}" ${ok ? "" : "disabled"} ${ok && (r.items ? !!saved(g.id) : true) ? "checked" : ""}></td>
      <td><span class="pill gray ndnote" ${ok ? "hidden" : ""}>${notDoneNote(g.tasks)}</span> <code>${esc(g.id)}</code> ${pill(g.f.type || "Feature", g.f.type === "Update" ? "amber" : "blue")} ${esc(g.f.title)}${commitHistory(g.id)}<ul class="fttasks">${g.tasks.map((k) => `<li>${esc(k.title)} <small class="muted">${esc(k.id)} · ${esc(k.owner || "No developer")} · <span class="rqst">${reqTaskStatusCell(k)}</span></small></li>`).join("")}</ul></td>
      <td class="nowrap">${span(g.tasks)}</td><td>${desc(g.id, ok)}</td></tr>`; }).join("");
  const taskRows = tasks.map((k) => { const ok = k.status === "Done"; return `<tr class="${ok ? "" : "notdone"}" data-name="${esc(k.title)}" data-tasks="${k.id}"><td><input type="checkbox" name="task" value="${k.id}" aria-label="Include ${esc(k.title)}" ${ok ? "" : "disabled"} ${ok && (r.items ? !!saved(k.id) : true) ? "checked" : ""}></td>
      <td><span class="pill gray ndnote" ${ok ? "hidden" : ""}>Not done yet</span> <b>${esc(k.id)}</b> ${esc(k.title)}<small class="en">${esc(k.owner || "No developer")} · <span class="rqst">${reqTaskStatusCell(k)}</span></small></td><td class="nowrap">${span([k])}</td><td>${desc(k.id, ok)}</td></tr>`; }).join("");
  return `<p class="muted small">${groups.length ? "The features and updates from the project initialization, each with its git history and its tasks below; then the ticket's other Development tasks." : "The ticket's Development tasks, with their dates and developer."} Only finished work can be tested: a feature or update when all its tasks are Done, a task when it is Done. A task's status can be changed here, or on the <a class="link" onclick="reqGoBoard('${t.id}')">Development board</a>. Tick what is in this build and say what QA should check.</p>
    <table class="scopetable fntable"><thead><tr><th></th><th>${form === "FQA04" ? "Update or task" : "Feature or function"}</th><th>Start · End</th><th>What QA should check <em>optional</em></th></tr></thead><tbody>
    ${featRows + taskRows || `<tr><td colspan="4" class="muted">No Development task on this ticket yet. Add the items to test below.</td></tr>`}
    </tbody><tbody class="extra">${extra.map((i) => `<tr><td><button type="button" class="link danger" aria-label="Remove this item" onclick="this.closest('tr').remove()">✕</button></td><td><input name="xname" value="${esc(i.name)}" aria-label="Item to test"></td><td></td><td><textarea name="xdesc" rows="2" aria-label="What QA should check">${esc(i.desc || "")}</textarea></td></tr>`).join("")}</tbody></table>
    <button type="button" class="btn small scopeadd" onclick="addScopeRow(this)">＋ Add another item</button>`;
}
function changeRows(paper) {
  const row = (c = {}) => `<tr><td><input name="cfrom" value="${esc(c.from || "")}" placeholder="70012-ពន្ធលើប្រាក់ចំណេញប្រចាំឆ្នាំ" aria-label="Change from"></td><td><input name="cto" value="${esc(c.to || "")}" placeholder="70012-ពន្ធលើប្រាក់ចំណូលប្រចាំឆ្នាំ" aria-label="Change to"></td><td><button type="button" class="link danger" aria-label="Remove this change" onclick="this.closest('tr').remove()">✕</button></td></tr>`;
  return `<table class="scopetable changetable"><thead><tr><th>Change from</th><th>To</th><th></th></tr></thead><tbody>${(paper.changes?.length ? paper.changes : [{}]).map(row).join("")}</tbody></table>
    <button type="button" class="btn small" onclick="this.previousElementSibling.tBodies[0].insertAdjacentHTML('beforeend', ${esc(JSON.stringify(row()))})">＋ Add a change</button>`;
}
function systemFacts(version) {
  const p = projectRecordOf(version), v = versionNamed(version);
  return `<dl class="pteam"><dt>Code</dt><dd>${esc(p?.code || "—")}</dd><dt>Abbreviation</dt><dd>${esc(p?.shortcut || "—")}</dd><dt>Version</dt><dd>${esc(v?.version || "—")}</dd><dt>Name (KH)</dt><dd class="kh">${esc(p?.nameKh || "—")}</dd><dt>Name (EN)</dt><dd>${esc(p?.name || version)}</dd></dl><p class="muted small">From the project record. Change them on Project Detail.</p>`;
}

// One dialog for the three forms; id revises a returned request. Changing the ticket redraws it.
// From a Development card the ticket and the card's project version come chosen.
function requestDialog(form, id = "", ticketId = "", pickVersion = "") {
  const r = (id && anyRequest(id)) || {};
  const tickets = requestTickets();
  if (!tickets.length) return alert("No ticket has Development in progress yet.");
  const t = findTicket(ticketId || r.ticket) || tickets[0];
  const versions = t.projects || [], version = r.version || (pickVersion && (versions.find((x) => x === pickVersion) || versions.find((x) => (projectRecordOf(x)?.name || "") === pickVersion))) || versions[0] || "";
  const paper = { ...paperDefaults(form, t, version), ...(r.paper || {}) };
  const common = pField("Ticket", `<select name="ticket" onchange="requestDialog('${form}','${id}',this.value)">${tickets.map((x) => `<option value="${x.id}" ${x === t ? "selected" : ""}>${x.id} · ${esc(x.titleEn || x.title)}</option>`).join("")}</select>`) +
    pField("Project / Version", versions.length ? `<select name="version">${options(versions, version)}</select>` : `<input name="version" value="${esc(r.version || "")}" placeholder="Project and version">`);
  let steps;
  if (form === "DBR001") {
    const type = DB_REQUEST_TYPES.includes(r.type) ? r.type : "Update structure";
    steps = [
      ["Request", `<div class="formgrid">${common}${pField("Request", `<select name="type">${options(DB_REQUEST_TYPES, type)}</select>`)}${pField("Environment", `<select name="env">${options(ENVIRONMENTS, r.env || "UAT")}</select>`)}
        ${pField("Needed by", `<input type="date" name="neededBy" min="${today()}" value="${esc(r.neededBy && r.neededBy >= today() ? r.neededBy : "")}">`)}</div>`, "Create new or Update are the paper's two ticks: a new structure, database or user is new; a structure change, a script run or a data fix is an update."],
      ["Subject and reason", `<div class="formgrid">${pField("Subject: what the DB team should do", `<textarea name="details" rows="3">${esc(r.details || "")}</textarea>`, true, true)}
        ${pField("Reason", `<textarea name="reason" rows="3" placeholder="Why it is needed">${esc(r.reason0 || "")}</textarea>`, true, true)}
        ${pField("References", `<input name="refs" value="${esc(r.refs || "")}" placeholder="SRD section 4.2, ERD v3">`, false, true)}
        ${pField("Script or attachment (share drive)", `<input name="script" value="${esc(r.script || "")}" placeholder="P:\\DICT-DEV-PROJECT-MANAGEMENT\\...\\change.sql">`, false, true)}</div>`, "The paper's Subject, Reason detail, References and Attachments File."],
    ];
  } else {
    const build = r.build || "Release";
    const request = `<div class="formgrid">${common}
      ${form === "FQA03" ? pField("Build", `<div class="chips">${BUILDS.map(([v, l]) => `<label class="chip"><input type="radio" name="build" value="${v}" ${v === build ? "checked" : ""} onchange="this.form.querySelector('.missing').hidden=this.value!=='Beta'"><span>${l}</span></label>`).join("")}</div><p class="muted small betahint"></p>`, true, true) : '<input type="hidden" name="build" value="Release">'}
      ${pField("UAT deployment reference", `<input name="ref" value="${esc(r.ref || "")}" placeholder="IDS-UAT-0421">`)}
      ${pField("Needed by", `<input type="date" name="neededBy" min="${today()}" value="${esc(r.neededBy && r.neededBy >= today() ? r.neededBy : "")}">`)}
      ${pField("Not in this build yet", `<textarea name="missing" rows="2" placeholder="Export to Excel, payroll summary">${esc(r.missing || "")}</textarea>`, false, true).replace('class="field wide"', `class="field wide missing"${build === "Beta" ? "" : " hidden"}`)}
      ${pField("Note to QA", `<textarea name="note" rows="2">${esc(r.note || "")}</textarea>`, false, true)}</div>`;
    const technical = (parts) => `<div class="formgrid">${form === "FQA04" ? pField("Teams that support the deployment", pChecks("p_support", SUPPORT_TEAMS, paper.support), false, true) + pField("Environment it goes to", pChecks("p_env", ENVIRONMENTS_FQA04, paper.envs), true, true) : ""}
      ${pField("Parts to deploy", partsBlock(parts, paper), true, true)}
      ${pField(form === "FQA04" ? "Reason or reference" : "Reason for the change", `<textarea name="p_reason" rows="2" placeholder="${form === "FQA04" ? "Wrong wording on the report" : 'Write "None" if there is nothing to explain'}">${esc(paper.reason || "")}</textarea>`, true, true)}</div>`;
    steps = form === "FQA03" ? [
      ["Request", request, "The build QA tests and where it is in UAT."],
      ["System (I)", `${systemFacts(version)}<div class="formgrid">${pField("Type", `<div class="chips">${QA_TYPES.map((x) => `<label class="chip"><input type="radio" name="p_type" value="${x}" ${x === paper.type ? "checked" : ""}><span>${x} <small>${QA_TYPES_KH[x]}</small></span></label>`).join("")}</div>`, true, true)}
        ${pField("Scope", `<textarea name="p_scope" rows="3">${esc(paper.scope)}</textarea>`, true, true)}${pField("User types", `<textarea name="p_users" rows="2" placeholder="One per line">${esc(paper.users)}</textarea>`, true, true)}</div>`, "Section I. Scope comes from the charter; user types from the project."],
      ["Functions to test (II)", taskTable(form, t, r), "Section II: function, start and end dates, developer."],
      ["Technical (III)", technical(QA_PARTS), "Section III: what is deployed, and why it changes."],
      ["Risk assessment (IV)", `<div class="formgrid">${pField("Assessed by", pChecks("p_assess", ASSESSORS, paper.assess), false, true)}
        ${TECH_IMPACT.map(([level, list]) => pField(`Technical impact: ${level.toLowerCase()}`, pChecks("p_tech", list, paper.tech), false, true)).join("")}
        ${pField("Legal impact", pChecks("p_legal", LEGAL_RISKS, paper.legal), false, true)}</div>`, "Section IV. Tick only what applies."],
      ["Documents (V)", `<p class="muted small">Ticked from Document Tracking: soft copy when the document is on the share drive, hard copy when it is collected. Correct what differs.</p>
        <table class="scopetable"><thead><tr><th>Document</th><th>Soft copy</th><th>Hard copy</th><th>Comment</th></tr></thead><tbody>${QA_DOCS.map((d, i) => `<tr><td>${i + 1}. ${esc(d)}</td><td><input type="checkbox" name="p_soft_${i}" ${paper.docs[d]?.soft ? "checked" : ""} aria-label="${esc(d)} soft copy"></td><td><input type="checkbox" name="p_hard_${i}" ${paper.docs[d]?.hard ? "checked" : ""} aria-label="${esc(d)} hard copy"></td><td><input name="p_doc_${i}" value="${esc(paper.docs[d]?.comment || "")}" aria-label="Comment on ${esc(d)}"></td></tr>`).join("")}</tbody></table>`, "Section V."],
    ] : [
      ["Request", request + `<p class="notice">FQA04 is only for simple fixes on the screen: spelling, wording or numbers that do not touch a formula. Anything else is an FQA03.</p>`, "The update QA checks and where it is in UAT."],
      ["Changes (III)", `${systemFacts(version)}<h4>1. Tasks to update</h4>${taskTable(form, t, r)}<h4>2. What changes</h4>${changeRows(paper)}`, "Section III: the tasks, then each change from → to."],
      ["Technical (II)", technical(FQA04_PARTS), "Section II: supporting teams, environment and the parts to deploy."],
    ];
  }
  const chain = chainOf({ form }).map((s) => s.label).join(", ");
  initDialog(`${id ? "Revise" : "New"} ${form} · ${FORMS[form]}`, `Signed in turn by ${chain}.`, wizard(steps), `saveRequest(this,'${form}','${id}')`, id ? "Resubmit" : "Send");
  const f = document.querySelector("#dialog form");
  if (f.querySelector(".betahint")) { betaHint(f); f.version.addEventListener("change", () => betaHint(f)); }
  if (f.missing && !f.missing.value.trim()) f.missing.value = f.missing.dataset.auto = [...f.querySelectorAll(".scopetable tr.notdone")].map((tr) => tr.dataset.name).join(", ");
}

// What the requester typed on the paper sections.
function readPaper(f, form) {
  const all = (name) => [...f.querySelectorAll(`[name=${name}]:checked`)].map((x) => x.value);
  const parts = Object.fromEntries(all("p_part").map((x) => [x, f[`p_svc_${x.replace(/\W/g, "")}`].value.trim()]));
  const base = { parts, store: !!f.p_store?.checked, reason: f.p_reason.value.trim() };
  if (form === "FQA04") return { ...base, support: all("p_support"), envs: all("p_env"), changes: [...f.querySelectorAll(".changetable tbody tr")].map((tr) => ({ from: tr.querySelector("[name=cfrom]").value.trim(), to: tr.querySelector("[name=cto]").value.trim() })).filter((c) => c.from || c.to) };
  return { ...base, type: f.p_type.value, scope: f.p_scope.value.trim(), users: f.p_users.value.trim(), assess: all("p_assess"), tech: all("p_tech"), legal: all("p_legal"),
    docs: Object.fromEntries(QA_DOCS.map((d, i) => [d, { soft: f[`p_soft_${i}`].checked, hard: f[`p_hard_${i}`].checked, comment: f[`p_doc_${i}`].value.trim() }])) };
}
function saveRequest(f, form, id) {
  const t = findTicket(f.ticket.value), dev = t.assign.find((a) => a.team === "Development") || {};
  const by = role === "devlead" ? (dev.leader || ROLES[role]) : role === "devmember" ? (actingAs() || dev.main || dev.members?.[0] || ROLES[role]) : ROLES[role];
  const version = f.version.value.trim(), old = id && anyRequest(id);
  if (!version) return alert("Choose the project and version.");
  if (!f.neededBy.value) return alert("Enter the date it is needed by.");
  if (f.neededBy.value < today()) return alert("The needed-by date cannot be in the past.");
  if (form === "DBR001") {
    if (!f.details.value.trim()) return alert("Step 2: write the subject: what the DB team should do.");
    if (!f.reason.value.trim()) return alert("Step 2: give the reason.");
    const values = { form: "DBR001", ticket: t.id, version, type: f.type.value, env: f.env.value, details: f.details.value.trim(), reason0: f.reason.value.trim(), refs: f.refs.value.trim(), script: f.script.value.trim(), neededBy: f.neededBy.value };
    let r = old;
    if (r) Object.assign(r, values, { requestedOn: today(), reason: "", returnedOn: "", returnedBy: "" });
    else db.dbRequests.push((r = { id: nextFormId("DBR001", db.dbRequests), ...values, requestedBy: by, requestedOn: today() }));
    const first = startChain(r);
    reqLog(r, `${r.id} ${id ? "resubmitted" : "sent"}`, `${r.type} on ${r.env}: ${r.details}. Next: ${first.label}`);
    document.getElementById("dialog").close();
    toast(`${r.id} sent to the ${first.label}.`);
    return logAdmin(`${id ? "Resubmitted" : "Raised"} ${r.id} for ${t.id}`, currentPage);
  }
  const paper = readPaper(f, form);
  const picked = [...f.querySelectorAll("input[name=task]:checked")].map((x) => db.tasks.find((k) => k.id === x.value));
  const lines = [...f.querySelectorAll(".scopetable .extra tr")].map((tr) => ({ name: tr.querySelector("[name=xname]").value.trim(), desc: tr.querySelector("[name=xdesc]").value.trim() })).filter((x) => x.name);
  if (!f.ref.value.trim()) return alert("Step 1: enter the UAT deployment reference.");
  const { groups } = featureGroups(t), feats = [...f.querySelectorAll("input[name=feature]:checked")].map((x) => groups.find((g) => g.id === x.value)).filter(Boolean);
  const unfinished = [...feats.filter((g) => !groupDone(g)).map((g) => g.f.title), ...picked.filter((k) => k && k.status !== "Done").map((k) => k.title)];
  if (unfinished.length) return alert(`Only finished work can go to QA. Not done yet: ${unfinished.join(", ")}. Untick it, or finish its tasks first.`);
  if (!picked.length && !feats.length && !lines.length) return alert(`Step ${form === "FQA04" ? 2 : 3}: list at least one thing to test.`);
  if (!Object.keys(paper.parts).length) return alert("Technical step: tick at least one part to deploy.");
  if (!paper.reason) return alert(`Technical step: give the ${form === "FQA04" ? "reason or reference" : 'reason for the change, or write "None"'}.`);
  if (form === "FQA03" && (!paper.type || !paper.scope || !paper.users)) return alert("Step 2: choose the type and fill in the scope and the user types.");
  if (form === "FQA04" && !paper.envs.length) return alert("Technical step: tick the environment it goes to.");
  if (form === "FQA04" && !paper.changes.length) return alert("Step 2: describe at least one change, from → to.");
  const build = f.build.value, open = db.tasks.filter((k) => k.ticket === t.id && k.unit === "Development" && k.status !== "Done");
  const final = finalRequestOf(version);
  if (!old || old.build !== build || old.version !== version) {
    if (build === "Beta" && final && final !== old) return alert(`The final release request ${final.id} is already sent for ${version}. A beta comes before the final request, not after.`);
    if (form === "FQA03" && build === "Release" && final && final !== old) return alert(`${version} already has its final release request (${final.id}).`);
  }
  if (form === "FQA03" && build === "Release" && open.length) return alert(`A release request covers the whole version, but Development still has ${open.length} open task${open.length > 1 ? "s" : ""} on ${t.id} (${open.map((k) => k.title).join(", ")}). Finish them, or send a Beta build for part of the scope.`);
  const items = [...feats.map((g) => ({ id: g.id, name: g.f.title, desc: f["desc-" + g.id].value.trim(), feature: { ref: g.id, num: fnum(g.f), init: g.init, type: g.f.type || "Feature" }, tasks: g.tasks.map((k) => k.id) })), ...picked.map((k) => ({ id: k.id, name: k.title, desc: f["desc-" + k.id].value.trim() })), ...lines.map((x, i) => ({ id: `I-${String(i + 1).padStart(2, "0")}`, ...x }))]
    .map((x) => ({ ...x, inScope: true, tester: "", result: "Not Tested", remark: "", attempts: [] }));
  const values = { form, ticket: t.id, version, neededBy: f.neededBy.value, note: f.note.value.trim(), build, ref: f.ref.value.trim(), items, paper, ...(build === "Beta" ? { missing: f.missing.value.trim() } : { missing: "" }) };
  let r = old;
  if (r) Object.assign(r, values, { reason: "", returnedBy: "", returnedOn: "", requestedOn: today() });
  else {
    r = { id: nextFormId(form, db.qaRequests).replace(/^FQA0[34]/, form), requestedBy: by, requestedOn: today(), ...values, ...(build === "Beta" ? { betaNo: nextBetaNo(version) } : {}), decision: null, approvalDoc: "", failReason: "", log: [] };
    db.qaRequests.push(r);
  }
  const first = startChain(r);
  reqLog(r, `${r.id} ${old ? "resubmitted" : "sent"}`, `${build === "Beta" ? betaName(r) + " · " : ""}${items.length} item${items.length > 1 ? "s" : ""} to test · UAT ${r.ref} · next: ${first.label}`);
  document.getElementById("dialog").close();
  toast(`${r.id} sent to the ${first.label}.`);
  logAdmin(`${old ? "Resubmitted" : "Raised"} ${r.id} for ${t.id}`, currentPage);
}

/* ---------- The paper on screen: the QA request page shows what was filled in ---------- */
const tick = (on) => (on ? "☑" : "☐");
function paperPanel(r) {
  const p = r.paper;
  if (!p) return "";
  const parts = Object.entries(p.parts || {}).map(([k, v]) => `${k}${v ? `: ${esc(v)}` : ""}`).join(" · ") || "—";
  const rows = r.form === "FQA04"
    ? [["Supporting teams", esc((p.support || []).join(", ") || "None")], ["Environment", esc((p.envs || []).join(", "))], ["Parts to deploy", parts + (p.store ? " · store review asked" : "")], ["Reason or reference", esc(p.reason)],
      ["Changes", (p.changes || []).map((c) => `${esc(c.from)} → ${esc(c.to)}`).join("<br>")]]
    : [["Type", esc(p.type)], ["Scope", `<span class="prewrap">${esc(p.scope)}</span>`], ["User types", `<span class="prewrap">${esc(p.users)}</span>`], ["Parts to deploy", parts + (p.store ? " · store review asked" : "")], ["Reason for the change", esc(p.reason)],
      ["Risk", [p.assess?.length && `Assessed by ${esc(p.assess.join(", "))}`, p.tech?.length && `Technical: ${esc(p.tech.join("; "))}`, p.legal?.length && `Legal: ${esc(p.legal.join(", "))}`].filter(Boolean).join("<br>") || "None ticked"],
      ["Required documents", (r.requiredDocs || []).length ? `${r.requiredDocs.map((d) => { const x = fqaDocState(r.version, d, [...new Set([r.ticket, ...versionTickets(r.version)])]); return `${esc(d)} ${pill(x.state, FQA_STATE_PILL[x.state])}`; }).join("<br>")}<small class="en">Ticked by ${esc(r.requiredDocsBy || "")} on ${shortDate(r.requiredDocsOn || "")}${qaDocsDue(r) ? "" : ". They show in Document Tracking → Required for FQA once the QA Leader approves"}</small>` : '<span class="muted">The R&amp;D deputy chief ticks them when confirming</span>'],
      ["Documents", QA_DOCS.filter((d) => p.docs?.[d]?.soft || p.docs?.[d]?.hard).map((d) => `${esc(d)} (${[p.docs[d].soft && "soft", p.docs[d].hard && "hard"].filter(Boolean).join(" + ")})`).join(", ") || "None"]];
  return `<section class="panel"><div class="panelhead"><h3>${formTag(r.form)} Request form</h3><div>${button("Print form", `printRequest('${r.id}')`)}</div></div>
    <dl class="pteam">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}<dt>Signatures</dt><dd>${confirmChain(r)}</dd></dl></section>`;
}

/* ---------- Print: each form in its paper layout ---------- */
const psHeader = (code, titleKh, titleEn, id) => `<header class="ps-head"><div><b>ក្រសួងសេដ្ឋកិច្ចនិងហិរញ្ញវត្ថុ</b><small>អគ្គនាយកដ្ឋានពន្ធដារ</small><small>នាយកដ្ឋានបច្ចេកវិទ្យាព័ត៌មាន</small><small class="ps-formcode">ទម្រង់ ${code}</small></div>
  <div class="ps-title">${PS_LOGO}<b>ព្រះរាជាណាចក្រកម្ពុជា</b><small>ជាតិ សាសនា ព្រះមហាក្សត្រ</small><h1 class="kh">${titleKh}</h1><small>${titleEn}</small></div><div class="ps-ref">លេខ / No<br>${esc(id)}</div></header>`;
const psSign = (c) => (c ? `${esc(c.by)}${c.outcome && !/Confirmed|Received/.test(c.outcome) ? ` · ${esc(c.outcome)}` : ""}<br><small>${khDate(c.on)}${c.recordedBy ? ` · recorded by the ${esc(c.recordedBy)}` : ""}</small>` : "");
const psTicks = (list, on, kh = {}) => list.map((x) => `${tick((on || []).includes(x))} ${kh[x] ? `${kh[x]} ` : ""}${esc(x)}`).join("&emsp;");
function psDecision(kh, en, c, { priority = false, outcomes = ["Approved", "Rejected"] } = {}) {
  return `<table class="ps-table ps-decision"><thead><tr><th colspan="3">${kh} / ${en}</th></tr></thead><tbody>
    ${priority ? `<tr><th>កម្រិតអាទិភាព<br><small>Priority</small></th><td colspan="2">${psTicks(REQ_PRIORITIES, [c?.priority])}</td></tr>` : ""}
    <tr><th>ការសម្រេចចិត្ត<br><small>Decision</small></th><td>${psTicks(outcomes, [c?.outcome])}</td><td rowspan="2" class="ps-sigcell">${psSign(c)}</td></tr>
    <tr><th>មតិយោបល់<br><small>Comment</small></th><td>${esc(c?.comment || "")}</td></tr></tbody></table>`;
}
function psPerson(kh, en, name, c) {
  const o = officerNamed(name) || {};
  return `<table class="ps-table"><thead><tr><th colspan="4">${kh} / ${en}</th></tr></thead><tbody>
    <tr><th>គោត្តនាម-នាម<br><small>Name</small></th><td>${esc(name || "")}</td><th>អត្តលេខ<br><small>Officer ID</small></th><td></td></tr>
    <tr><th>តួនាទី<br><small>Role</small></th><td>${esc(o.access || "")}</td><th>ការិយាល័យ<br><small>Bureau</small></th><td>${esc(o.bureau || "")}</td></tr>
    <tr><th>ហត្ថលេខា<br><small>Signature</small></th><td class="ps-sigcell"></td><th>កាលបរិច្ឆេទ<br><small>Date</small></th><td>${c ? khDate(c.on) : ""}</td></tr></tbody></table>`;
}
function psSystem(r) {
  const p = projectRecordOf(r.version) || {}, v = versionNamed(r.version);
  return `<table class="ps-table ps-headtable"><tbody><tr><th>លេខសម្គាល់<br><small>Code</small></th><td>${esc(p.code || "")}</td><th>អក្សរកាត់<br><small>Abbreviation</small></th><td>${esc(p.shortcut || "")}</td><th>ជំនាន់<br><small>Version</small></th><td>${esc(v?.version || "")}${isBeta(r) ? ` [${betaName(r)}]` : ""}</td></tr>
    <tr><th>ឈ្មោះជាភាសាខ្មែរ<br><small>Name (KH)</small></th><td colspan="2" class="kh">${esc(p.nameKh || "")}</td><th>ឈ្មោះជាភាសាអង់គ្លេស<br><small>Name (EN)</small></th><td colspan="2">${esc(p.name || r.version)}</td></tr>`;
}
function psFunctions(r) {
  return `<table class="ps-table"><thead><tr><th>ល.រ</th><th>មុខងារ / Function</th><th>កាលបរិច្ឆេទចាប់ផ្តើម<br><small>Start</small></th><th>កាលបរិច្ឆេទបញ្ចប់<br><small>End</small></th><th>ឈ្មោះអ្នកអភិវឌ្ឍ<br><small>Developer</small></th></tr></thead><tbody>
    ${r.items.filter((i) => i.inScope).map((i, n) => { const k = db.tasks.find((x) => x.id === i.id), list = i.feature ? itemTasks(i) : k ? [k] : [], [s, e] = taskSpan(list); return `<tr><td>${n + 1}</td><td>${esc(i.name)}${i.feature ? `<br><small>${list.map((x) => "- " + esc(x.title)).join("<br>")}</small>` : ""}${i.desc ? `<br><small>${esc(i.desc)}</small>` : ""}</td><td>${s ? khDate(s) : ""}</td><td>${e ? khDate(e) : ""}</td><td>${esc([...new Set(list.map((x) => x.owner).filter(Boolean))].join(", "))}</td></tr>`; }).join("")}</tbody></table>`;
}
const psParts = (list, p) => `${tick(p.store)} ស្នើសុំការិយាល័យហេដ្ឋារចនាសម្ព័ន្ធបច្ចេកវិទ្យាព័ត៌មាន បើកបណ្តាញអ៊ីនធឺណិត ឱ្យក្រុមការងារ App Store និង Play Store ត្រួតពិនិត្យ និងអនុម័តកម្មវិធី<br>` +
  list.map((x, i) => `${tick(p.parts?.[x] !== undefined)} ${i + 1}. ${x}${p.parts?.[x] ? `: ${esc(p.parts[x])}` : ""}`).join("<br>");
const confirmsOf = (r) => r.confirms || {};
// The signatures the paper has no place for (the PM, the receiving side) are listed under the form, as recorded in DICT-PMS.
function psSystemSigns(r, keys) {
  const rows = chainOf(r).filter((s) => keys.includes(s.key)).map((s) => `<tr><th>${esc(s.label)}</th><td>${psSign(confirmsOf(r)[s.key]) || '<span class="ps-muted">Not yet</span>'}</td><td>${esc(confirmsOf(r)[s.key]?.comment || "")}</td></tr>`).join("");
  return rows ? `<h2>Recorded in DICT-PMS</h2><table class="ps-table"><thead><tr><th>Step</th><th>Signed</th><th>Comment</th></tr></thead><tbody>${rows}</tbody></table>` : "";
}
function printRequest(id) {
  const r = anyRequest(id);
  if (formOf(r) === "DBR001") return printDbr001(r);
  if (r.form === "FQA04") return printFqa04(r);
  return printFqa03(r);
}
function printDbr001(r) {
  const o = officerNamed(r.requestedBy) || {}, v = versionNamed(r.version), p = projectRecordOf(r.version) || {}, c = confirmsOf(r);
  const tk = dbTick(r.type);
  printSheet(psHeader("DBR001", "លិខិតស្នើសុំ បង្កើតថ្មី ឬបច្ចុប្បន្នភាពប្លង់រចនាសម្ព័ន្ធទិន្នន័យ", "Request to create or update the data structure", r.id) +
    `<h2>ព័ត៌មានអ្នកស្នើសុំ / Requester Information</h2><table class="ps-table ps-headtable"><tbody>
    <tr><th>ឈ្មោះមន្ត្រី<br><small>Name</small></th><td>${esc(r.requestedBy)}</td><th>ឈ្មោះជាអក្សរឡាតាំង<br><small>Name in Latin</small></th><td></td><th>អត្តលេខមន្ត្រី<br><small>Officer ID</small></th><td></td></tr>
    <tr><th>ន.ដ្ឋាន/សាខា<br><small>Dept./Branch</small></th><td>DICT</td><th>ការិយាល័យ<br><small>Bureau</small></th><td colspan="3">${esc(o.bureau || "R&DB")}</td></tr>
    <tr><th>ទូរស័ព្ទ<br><small>Mobile</small></th><td></td><th>សារអេឡិចត្រូនិក<br><small>Email</small></th><td colspan="3">${esc(o.email || "")}</td></tr>
    <tr><th>ប្រព័ន្ធ<br><small>System</small></th><td colspan="3">${esc(p.name || r.version)}</td><th>ជំនាន់<br><small>Version</small></th><td>${esc(v?.version || "")}</td></tr>
    <tr><td colspan="6">${tick(tk === "Create New")} បង្កើតថ្មី Create New&emsp;${tick(tk === "Update")} បច្ចុប្បន្នភាព Update&emsp;${tick(!!r.refs)} ឯកសារ References&emsp;${tick(!!r.script)} ឯកសារភ្ជាប់ Attachments File</td></tr>
    <tr><th>កម្មវត្ថុ<br><small>Subject</small></th><td colspan="5">${esc(r.type)} on ${esc(r.env)}: ${esc(r.details)}${r.refs ? `<br><small>References: ${esc(r.refs)}</small>` : ""}${r.script ? `<br><small>Attachment: ${esc(r.script)}</small>` : ""}</td></tr>
    <tr><th>មូលហេតុ<br><small>Reason Detail</small></th><td colspan="5" class="prewrap">${esc(r.reason0 || "")}</td></tr></tbody></table>
    <table class="ps-table ps-approval"><tbody><tr><th>ហត្ថលេខា និងឈ្មោះអ្នកស្នើសុំ<br><small>Requester</small></th><td class="ps-sigcell">${esc(r.requestedBy)}<br><small>${khDate(r.requestedOn)}</small></td></tr>
    <tr><th>ហត្ថលេខាប្រធានការិយាល័យ<br><small>Chief of the requester's bureau</small></th><td class="ps-sigcell">${psSign(c.rchief)}</td></tr></tbody></table>` +
    `<div class="ps-break"></div>` +
    psDecision("សម្រាប់មន្ត្រីការិយាល័យគ្រប់គ្រងទិន្នន័យ", "Officer of Database Management Bureau", c.recv, { outcomes: ["Received"] }) +
    psDecision("សម្រាប់អនុប្រធានការិយាល័យគ្រប់គ្រងទិន្នន័យ", "Deputy Chief of Database Management Bureau", c.tdeputy, { outcomes: ["Agree", "Disagree"] }) +
    psDecision("សម្រាប់ប្រធានការិយាល័យគ្រប់គ្រងទិន្នន័យ", "Chief of Database Management Bureau", c.tchief, { priority: true }) +
    psSystemSigns(r, ["pm"]));
}
function printFqa03(r) {
  const p = r.paper || paperDefaults("FQA03", findTicket(r.ticket), r.version), c = confirmsOf(r);
  printSheet(psHeader("FQA03 / V1.2.1", "ទម្រង់ស្នើសុំត្រួតពិនិត្យគុណភាព ប្រព័ន្ធ-កម្មវិធីរបស់អគ្គនាយកដ្ឋានពន្ធដារ", "Request for a quality check of a GDT system or application", r.id) +
    `<h2>I. ព័ត៌មានប្រព័ន្ធ-កម្មវិធី / System</h2>${psSystem(r)}
      <tr><th>ប្រភេទ<br><small>Type</small></th><td colspan="5">${psTicks(QA_TYPES, [p.type], QA_TYPES_KH)}</td></tr>
      <tr><th>វិសាលភាព<br><small>Scope</small></th><td colspan="5" class="prewrap">${esc(p.scope || "")}</td></tr>
      <tr><th>ប្រភេទអ្នកប្រើប្រាស់<br><small>User types</small></th><td colspan="5" class="prewrap">${esc(p.users || "")}</td></tr></tbody></table>
    <h2>II. មុខងារស្នើសុំត្រួតពិនិត្យ / Functions to test</h2>${psFunctions(r)}
    <h2>III. កំណត់សម្គាល់បច្ចេកទេស / Technical notes</h2><table class="ps-table"><tbody><tr><th>ផ្នែកត្រូវដាក់ដំណើរការ<br><small>Parts to deploy</small></th><td>${psParts(QA_PARTS, p)}</td></tr>
      <tr><th>មូលហេតុនៃការផ្លាស់ប្តូរ<br><small>Reason for the change</small></th><td>${esc(p.reason || "")}</td></tr></tbody></table>
    <h2>IV. ការវាយតម្លៃហានិភ័យ / Risk assessment</h2><table class="ps-table"><tbody><tr><th>ការវាយតម្លៃផលប៉ះពាល់<br><small>Assessed by</small></th><td colspan="3">${psTicks(ASSESSORS, p.assess)}</td></tr>
      <tr><th>ផលប៉ះពាល់ផ្នែកបច្ចេកទេស<br><small>Technical impact</small></th>${TECH_IMPACT.map(([level, list]) => `<td><b>${level}</b><br>${list.map((x) => `${tick((p.tech || []).includes(x))} ${esc(x)}`).join("<br>")}</td>`).join("")}</tr>
      <tr><th>ផលប៉ះពាល់ផ្នែកច្បាប់<br><small>Legal impact</small></th><td colspan="3">${psTicks(LEGAL_RISKS, p.legal)}</td></tr></tbody></table>
    <h2>V. ព័ត៌មានសំណុំឯកសារគាំទ្រអភិវឌ្ឍប្រព័ន្ធ-កម្មវិធី / Supporting documents</h2><table class="ps-table"><thead><tr><th>ល.រ</th><th>ប្រភេទឯកសារ / Document</th><th>ឯកសារទន់<br><small>Soft</small></th><th>ឯកសាររឹង<br><small>Hard</small></th><th>មតិយោបល់ / Comment</th></tr></thead><tbody>
      ${QA_DOCS.map((d, i) => `<tr><td>${i + 1}</td><td>${esc(d)}</td><td class="ps-box">${tick(p.docs?.[d]?.soft)}</td><td class="ps-box">${tick(p.docs?.[d]?.hard)}</td><td>${esc(p.docs?.[d]?.comment || "")}</td></tr>`).join("")}</tbody></table>
    <h2>VI. ព័ត៌មានអ្នកស្នើសុំ / Requester</h2>${psPerson("អ្នកស្នើសុំ", "Requester", r.requestedBy, { on: r.requestedOn })}
    <h2>VII. អនុប្រធានការិយាល័យ / Deputy chief of the bureau</h2>${psDecision("អនុប្រធានការិយាល័យ", "Deputy Chief", c.rdeputy, { outcomes: ["Confirmed"] })}
    <h2>VIII. ប្រធានការិយាល័យ / Chief of the bureau</h2>${psDecision("ប្រធានការិយាល័យ", "Chief", c.rchief ? { ...c.rchief, outcome: "Approved" } : null, { priority: true })}
    <h2>VIIII. អនុប្រធាននាយកដ្ឋាន / Deputy Director of the Department</h2>${psDecision("អនុប្រធាននាយកដ្ឋាន", "Deputy Director", c.dd, { priority: true })}` +
    psSystemSigns(r, ["recv"]));
}
function printFqa04(r) {
  const p = r.paper || paperDefaults("FQA04", findTicket(r.ticket), r.version), c = confirmsOf(r), d = r.decision || {};
  const testers = [...new Set(r.items.map((i) => i.tester).filter(Boolean))];
  printSheet(psHeader("FQA04 / V1.1.2", "ទម្រង់ស្នើសុំកែតម្រូវ ប្រព័ន្ធ-កម្មវិធីរបស់អគ្គនាយកដ្ឋានពន្ធដារ", "Request for a correction to a GDT system or application", r.id) +
    `<h2>I. ព័ត៌មានប្រព័ន្ធ-កម្មវិធី / System</h2>${psSystem(r)}</tbody></table>
    <h2>II. កំណត់សម្គាល់បច្ចេកទេស / Technical notes</h2><table class="ps-table"><tbody>
      <tr><th>ក្រុមការងារពាក់ព័ន្ធគាំទ្រពេលដាក់ដំណើរការ<br><small>Supporting teams</small></th><td>${psTicks(SUPPORT_TEAMS, p.support)}</td></tr>
      <tr><th>បរិស្ថានដែលនឹងដាក់ដំណើរការ<br><small>Environment</small></th><td>${psTicks(ENVIRONMENTS_FQA04, p.envs)}</td></tr>
      <tr><th>ផ្នែក UI ដែលត្រូវដាក់ដំណើរការ<br><small>Parts to deploy</small></th><td>${psParts(FQA04_PARTS, p)}</td></tr>
      <tr><th>មូលហេតុ-យោង<br><small>Reason or reference</small></th><td>${esc(p.reason || "")}</td></tr></tbody></table>
    <h2>III. ព័ត៌មានស្នើសុំកែតម្រូវ / The correction</h2><p><b>1. ផ្នែកការងារដែលត្រូវធ្វើបច្ចុប្បន្នភាព / Tasks to update</b></p>${psFunctions(r)}
    <p><b>2. បរិយាយចំណុចផ្លាស់ប្តូរ / What changes</b></p><table class="ps-table"><thead><tr><th>ល.រ</th><th>ផ្លាស់ប្តូរពី / From</th><th>ទៅជា / To</th></tr></thead><tbody>${(p.changes || []).map((x, i) => `<tr><td>${i + 1}</td><td>${esc(x.from)}</td><td>${esc(x.to)}</td></tr>`).join("")}</tbody></table>
    <h2>IV. មតិយោបល់ និងការសម្រេចរបស់ការិយាល័យស្រាវជ្រាវ និងអភិវឌ្ឍប្រព័ន្ធ / Research and Development Bureau</h2>
      ${psPerson("1. អ្នកស្នើសុំ", "Requester", r.requestedBy, { on: r.requestedOn })}
      ${psDecision("2. ប្រធានការិយាល័យ", "Chief of the bureau", c.rchief ? { ...c.rchief, outcome: "Approved" } : null, { priority: true })}
      ${psDecision("3. អនុប្រធាននាយកដ្ឋាន", "Deputy Director", c.dd)}
    <h2>V. មតិយោបល់ និងការសម្រេចរបស់ការិយាល័យធានាគុណភាព / Quality Assurance Bureau</h2>
      ${psPerson("1. អ្នកត្រួតពិនិត្យគុណភាព", "QA tester", testers.join(", "), r.report ? { on: r.report.on } : null)}
      ${psDecision("2. ប្រធានការិយាល័យ", "Chief of the bureau", r.report ? { by: r.report.by, on: r.report.on, outcome: "Approved", comment: `${r.report.id}: all items passed` } : null)}
      ${psDecision("3. អនុប្រធាននាយកដ្ឋាន", "Deputy Director", d.dd ? { ...d.dd, by: "Deputy Director", outcome: d.dd.outcome === "Approved" ? "Approved" : "Rejected" } : null)}
    <h2>VI. ការពិនិត្យសម្រេច និងការផ្តល់អនុសាសន៍ណែនាំរបស់ប្រធាននាយកដ្ឋាន / Director's review and decision</h2>
      ${psDecision("ប្រធាននាយកដ្ឋាន", "Director", d.dir ? { ...d.dir, by: "Director", outcome: d.dir.outcome === "Approved" ? "Approved" : "Rejected" } : null)}
    <p class="ps-note">* FQA04 is used only for simple fixes on the screen, such as spelling, wording or numbers, that do not touch a formula.</p>` +
    psSystemSigns(r, ["rdeputy", "pm", "recv"]));
}

/* ---------- Saved and sample requests from before the paper route ---------- */
// The old route was Dev Leader → R&D Chief → PM, then the DB chief or QA. A request still on its way is moved to the
// matching signer of the new chain; signatures it already has are kept, and the steps before them are filled as done.
// DBR001 has no R&D deputy chief or Deputy Director step since 19 Dec 2026: their turns pass to the R&D Chief and the PM.
const DB_KEY = (k) => ({ rdeputy: "rchief", dd: "pm" })[k] || k;
const OLD_WAITS = { "Waiting for Dev Leader": "rdeputy", leader: "rdeputy", "Waiting for R&D Chief": "rchief", chief: "rchief", "Waiting for PM": "dd", review: "dd", "Waiting for DB chief": "recv", Submitted: "recv" };
function fillConfirms(r, uptoKey) {
  const chain = chainOf(r), upto = uptoKey ? chain.findIndex((s) => s.key === uptoKey) : chain.length, old = r.confirms || {};
  r.confirms = {};
  chain.slice(0, upto < 0 ? 0 : upto).forEach((s) => {
    const was = { rchief: old.chief || old.rchief, pm: old.pm }[s.key] || old[s.key];
    r.confirms[s.key] = was?.outcome ? was : { by: s.who ? s.who : was?.by && s.key !== "pm" ? was.by : s.label, on: was?.on || r.requestedOn || today(),
      outcome: s.key === "recv" && !s.approve ? "Received" : s.agree ? "Agree" : s.approve ? "Approved" : "Confirmed", comment: "", ...(s.priority && r.priority ? { priority: r.priority } : {}) };
  });
}
// A sample written as the steps it has passed: fill signs every step before r.fill (all of them when empty), fillWith
// changes what a signer decided (a Disagree, a Rejected).
function fillSample(r) {
  if (r.fill === undefined) return false;
  fillConfirms(r, r.fill || undefined);
  for (const [k, v] of Object.entries(r.fillWith || {})) r.confirms[k] = { ...(r.confirms[k] || { by: chainOf(r).find((s) => s.key === k)?.label || k, on: r.requestedOn }), ...v };
  delete r.fill; delete r.fillWith;
  if (!isQaForm(r) && r.at) r.status = signWait(stepOf(r));
  return true;
}
function upgradeRequests() {
  for (const r of db.dbRequests) {
    r.form = "DBR001";
    if (fillSample(r)) continue;
    if (r.status === "Rejected") r.status = "Returned"; // rejections now return to Development
    if (r.type === "Change script") r.type = "Update structure";
    if (r.at && !r.confirms) { fillConfirms(r, r.at); r.status = signWait(stepOf(r)); continue; } // a sample written for the new route
    if (r.at !== undefined && r.confirms && !r.confirms.leader) continue; // already on the paper route
    const key = DB_KEY(OLD_WAITS[r.status]);
    if (key && chainOf(r).some((s) => s.key === key)) { fillConfirms(r, key); r.at = key; r.status = signWait(stepOf(r)); }
    else if (key) { fillConfirms(r, "rchief"); r.at = "rchief"; r.status = signWait(stepOf(r)); }
    else { r.at = ""; if (["Assigned", "Done"].includes(r.status)) fillConfirms(r); else delete r.confirms; }
  }
  for (const r of db.qaRequests) {
    const sample = fillSample(r);
    if (r.step === "rejected") r.step = "returned";
    if (sample) { /* signed as written */ }
    else if (r.at && !r.confirms) { fillConfirms(r, r.at); r.step = "confirm"; }
    else if (r.at === undefined || r.confirms?.leader) {
      const key = OLD_WAITS[r.step];
      if (key) { fillConfirms(r, chainOf(r).some((s) => s.key === key) ? key : "rchief"); r.at = chainOf(r).some((s) => s.key === key) ? key : "rchief"; r.step = "confirm"; }
      else { r.at = ""; if (!["draft", "returned"].includes(r.step)) fillConfirms(r); }
    }
    r.paper ||= { ...paperDefaults(r.form, findTicket(r.ticket), r.version), reason: r.form === "FQA04" ? "Wrong wording on the report screens" : "None", envs: r.form === "FQA04" ? ["EWP"] : [],
      ...(r.form === "FQA04" ? { changes: [{ from: "ការិយាល័យពន្ធ", to: "ការិយាល័យពន្ធដារ" }, { from: "Exprot to Excel", to: "Export to Excel" }] } : { assess: ["Business Analyst", "Software Engineering"] }) };
  }
  // FQA03 and FQA04: the QA Leader alone reviews and approves on the QA side (18 Dec 2026). A request waiting for the QA deputy chief
  // or the QA Chief goes back to the QA Leader; a decision the QA Chief already made becomes the QA Leader's step.
  for (const r of db.qaRequests) {
    const c = r.confirms;
    if (!c) continue;
    if (["tdeputy", "tchief"].includes(r.at)) { r.at = "recv"; delete c.recv; }
    else if (c.recv?.outcome === "Received" && r.at !== "recv") c.recv.outcome = "Approved"; // the QA Leader's step is now a decision
    if (c.tchief && !/Approved|Rejected/.test(c.recv?.outcome || "")) c.recv = { ...(c.recv || { by: "QA Leader", comment: "" }), on: c.tchief.on, outcome: c.tchief.outcome === "Rejected" ? "Rejected" : "Approved" };
    delete c.tdeputy; delete c.tchief;
  }
  // The Deputy Director now approves in the system (step dd) instead of the PM recording it on the PM step.
  for (const r of db.qaRequests) {
    const c = r.confirms;
    if (c?.pm?.by === "Deputy Director") { c.dd = { ...c.pm }; c.pm = { by: "Project Manager", on: c.pm.recordedOn || c.pm.on, outcome: "Confirmed", comment: "" }; }
    // (Only for a request already past the requesting side: since 19 Dec the PM signs before the Deputy Director.)
    else if (c?.pm && !c.dd && (c.recv || !["confirm", "draft", "returned"].includes(r.step))) c.dd = { by: "Deputy Director", on: c.pm.on, outcome: "Approved", comment: "" };
  }
  // FQA03/FQA04 order of 19 Dec 2026 (R&D deputy → PM → R&D Chief → Deputy Director): a request still on the requesting
  // side waits for the first step in the new order that has not signed.
  for (const r of db.qaRequests) {
    if (r.qaRejected && r.confirms?.pm?.on <= r.qaRejected.on) delete r.confirms.pm; // the PM decides again
    if (r.step !== "confirm" || stepOf(r)?.side !== "request") continue;
    const first = chainOf(r).find((x) => x.side === "request" && !r.confirms?.[x.key]);
    if (first) r.at = first.key;
  }
  // Required documents (19 Dec 2026): an FQA03 already past the step that decides them gets the usual set for its kind of change.
  for (const r of db.qaRequests) if (r.form === "FQA03" && !r.requiredDocs && r.confirms?.[reqDocStep(r)]) Object.assign(r, { requiredDocs: defaultRequiredDocs(r, false), requiredDocsBy: r.confirms[reqDocStep(r)].by, requiredDocsOn: r.confirms[reqDocStep(r)].on });
  // DBR001 route of 19 Dec 2026: a turn with the R&D deputy chief or the Deputy Director moves on; a Deputy Director's
  // rejection becomes the PM's; their signatures are dropped. The DB Leader's receipt becomes the DB officer's.
  for (const r of db.dbRequests) {
    const c = r.confirms;
    if (r.at && DB_KEY(r.at) !== r.at) { r.at = DB_KEY(r.at); r.status = signWait(stepOf(r)); }
    if (!c) continue;
    if (c.dd?.outcome === "Rejected") { c.pm = { ...c.dd, by: "Project Manager" }; if (r.returnedBy === "Deputy Director") r.returnedBy = "PM"; }
    delete c.rdeputy; delete c.dd; delete c.leader; delete c.chief;
    if (/^DB (Leader|Officer)$/.test(c.recv?.by || "")) c.recv.by = r.officer || "Officer C";
  }
}

/* ---------- Document Tracking → Required for FQA (user, 19 Dec 2026) ---------- */
// What the deputy chief's ticks start from: the documents Development listed on the form (section V), else by the kind of
// change: a new system or new features need the full set (Legal only when listed); a bug fix the SRD and the system flow.
function defaultRequiredDocs(r, useListed = true) {
  const listed = FQA_DOC_TYPES.filter((d) => r.paper?.docs?.[d]?.soft || r.paper?.docs?.[d]?.hard);
  if (useListed && listed.length) return listed;
  const v = versionNamed(r.version), charter = v && charterFor(v);
  if (r.paper?.type === "Fixed Bugs") return ["System Requirement Document", "System Flow Chart"];
  return FQA_DOC_TYPES.filter((d) => d !== "Legal Document" && (d !== "Project Charter" || charter));
}
// An FQA03 the QA Leader approved: its required documents are what QA expects to have.
const qaDocsDue = (r) => r.form === "FQA03" && r.confirms?.recv?.outcome === "Approved" && !["returned", "rejected", "draft"].includes(r.step);
// The 10 FQA03 documents (section V, without Other) for each version being built: from a finalized project initialization or
// an FQA03 request. Shows what is collected, soft copy only, missing or not required, so Development sees the gaps before
// raising the FQA03. Search and filters: project, status, and only versions with an FQA03 request.
const FQA_DOC_TYPES = QA_DOCS.filter((d) => d !== "Other");
const FQA_STATE_PILL = { Missing: "red", "Soft copy only": "amber", Collected: "green", "Not required": "gray" };
function fqaDocsPanel() {
  const f = (ui.fqaDocs ||= { project: "", state: "Not ready", open: true });
  const can = allowed("documents");
  const reqs = db.qaRequests.filter(qaDocsDue).filter((r) => (!f.project || versionNamed(r.version)?.project === f.project) && (!f.open || !["released", "failed"].includes(r.step) && !r.keptAsTest))
    .sort((x, y) => (x.version + x.id).localeCompare(y.version + y.id));
  const all = reqs.flatMap((r) => { const tickets = [...new Set([r.ticket, ...versionTickets(r.version)])]; return (r.requiredDocs || []).map((type) => ({ r, n: r.version, type, tickets, ...fqaDocState(r.version, type, tickets) })); });
  const keep = (x) => !f.state || (f.state === "Not ready" ? ["Missing", "Soft copy only"].includes(x.state) : x.state === f.state);
  const rows = all.filter(keep);
  const count = (st) => all.filter((x) => x.state === st).length;
  const ready = (r) => all.filter((x) => x.r === r && ["Collected", "Not required"].includes(x.state)).length;
  const act = (x) => {
    const out = [];
    if (x.doc && can) out.push(`<a class="link" onclick="openForm('documents','${x.doc.id}')">Open</a>`);
    if (x.charter) out.push(`<a class="link" onclick="openCharter('${x.charter.id}')">Charter</a>`);
    if (!x.doc && can && x.state === "Missing") {
      const preset = { type: x.type, title: x.type, version: x.n, ticket: x.r.ticket || x.tickets[0] || "", status: "Missing" };
      out.push(`<a class="link" onclick="openForm('documents','',${esc(JSON.stringify(preset))})">Add</a>`, `<a class="link" onclick="fqaNotRequired(${esc(JSON.stringify(x.n))},${esc(JSON.stringify(x.type))})">Not required</a>`);
    }
    return out.join(" · ");
  };
  const projects = [...new Set(db.qaRequests.filter(qaDocsDue).map((r) => versionNamed(r.version)?.project).filter(Boolean))].sort();
  const sel = (key, list, cur) => `<select aria-label="${key}" onchange="ui.fqaDocs.${key}=this.value;go(currentPage)">${list.map(([v, l]) => `<option value="${esc(v)}" ${v === cur ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>`;
  const filters = `<div class="filters fqafilters"><input placeholder="Search request, version, document…" oninput="searchRows(this)">
    ${sel("project", [["", "All projects"], ...projects.map((p) => [p, p])], f.project)}
    ${sel("state", [["Not ready", "Not ready (missing or soft copy only)"], ["", "Every status"], ...FQA_DOC_STATES.map((x) => [x, x])], f.state)}
    <label class="chip"><input type="checkbox" ${f.open ? "checked" : ""} onchange="ui.fqaDocs.open=this.checked;go(currentPage)"><span>Only requests not yet released</span></label></div>`;
  const sum = `<p class="muted tssum">${reqs.length} FQA03 request${reqs.length === 1 ? "" : "s"} approved by the QA Leader · ${count("Missing")} missing · ${count("Soft copy only")} soft copy only · ${count("Collected")} collected · ${count("Not required")} not required</p>`;
  // The request is written once per group; the rows after it keep it as hidden text so search still finds them.
  const head1 = (r) => `<a class="link fqagroup" onclick="openQaRequest('${r.id}')">${esc(r.id)}</a> <span class="pn">${esc(r.version)}</span><small class="en">${ready(r)}/${(r.requiredDocs || []).length} ready · required by ${esc(r.requiredDocsBy || "the R&D deputy chief")} · QA Leader approved ${shortDate(r.confirms.recv.on)}</small>`;
  const table = sampleRows([["FQA03 request", "Document", "Status", "Details", ""], ...rows.map((x, i) => [
    i && rows[i - 1].r === x.r ? `<span class="sr">${esc(x.r.id)} ${esc(x.n)}</span>` : head1(x.r),
    esc(x.type), pill(x.state, FQA_STATE_PILL[x.state]), x.note ? `<small>${esc(x.note)}</small>` : '<span class="muted">—</span>', act(x)])],
    reqs.length ? "Nothing matches these filters." : "No FQA03 request has been approved by the QA Leader yet.");
  return exportPanel("Required for FQA", `<p class="muted">The documents each FQA03 must provide, as the R&D deputy chief ticked them when confirming it (the R&D Chief when the project has no deputy chief). A request shows here once the QA Leader approves it, with each document checked against Document Tracking. A document that does not apply can be marked <b>Not required</b>.</p>` + filters + sum + `<div class="fqatable">${table}</div>`);
}
// Marks a document not required for a version: a Document Tracking record with that status, which the FQA03 shows.
function fqaNotRequired(version, type) {
  if (!allowed("documents")) return;
  const why = prompt(`Why is the ${type} not required for ${version}? (optional)`, "");
  if (why === null) return;
  const id = newReference("documents"), ticket = versionTickets(version)[0] || "";
  db.documents.push({ id, type, title: type, unit: "", ticket, code: "", version, status: "Not required", collectedOn: "", updatedOn: today(), link: "", comment: why.trim() });
  if (ticket) addHistory(ticket, `${type} not required for ${version}`, why.trim());
  toast(`${id}: ${type} marked not required for ${version}.`);
  logAdmin(`${id}: ${type} not required for ${version}${why.trim() ? ` (${why.trim()})` : ""}`, currentPage);
}
pages.documents = () => {
  const [tab, bar] = tabs("docs", ["Documents", "Required for FQA"]);
  return head("Document Tracking", "Documents each team produces, where they are on the share drive, and their review status.") + bar + (tab === "Documents" ? register("documents", { merge: DOC_MERGE }) : fqaDocsPanel());
};
// "Development board" in the request dialog: close it (nothing is saved) and open the board's task view on that ticket.
function reqGoBoard(ticketId) {
  if (!confirm("Leave this request to update the tasks on the Development board? What you typed here is not saved.")) return;
  document.getElementById("dialog").close();
  ui.tab.Development = "Board";
  go("dev");
  toast(`Update ${ticketId}'s tasks on the board, then raise the request again.`);
}
