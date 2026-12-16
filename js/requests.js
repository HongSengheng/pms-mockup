// Requests between teams, after DICT's forms. The system replaces the paper forms.
// Every request (DBR001, FQA03, FQA04) is raised by Development and confirmed by the Development Leader, then the
// R&D Chief, then the PM, before the other team gets it. A request the leader raises starts at the R&D Chief.
// Any of the three can return it to Development with a reason; the resubmitted request starts the confirmations again.
// DBR001: Development asks the DB team for a change script, a script run or other DB work. After the confirmations
//         the DB chief assigns an officer; the officer records the result.
// FQA03:  Development asks QA to test a release. FQA04 is the same request for a small update (spelling, labels)
//         and follows the same flow: confirmations → QA chief assigns testers → test → verify → RQA05 → production approval.
//         A QA request is for a Release (the version's whole scope, which can go to production) or a Beta build
//         (part of the scope, tested early while Development continues). After its RQA05 the PM decides case by case:
//         record management's approval and deploy it as a beta (the normal flow), or keep it as a test build.
// RQA05:  QA's result report, produced when QA closes the testing. The QA flow itself is in workflows.js.

const FORMS = { DBR001: "DB request", FQA03: "QA request", FQA04: "QA request · small update", RQA05: "QA result report" };
const DB_REQUEST_TYPES = ["Change script", "Run script", "Data fix", "Create database or user", "Other"];
const ENVIRONMENTS = ["DEV", "UAT", "Production"];
const DBR_DONE = ["Done", "Cancelled"];
// Who confirms a request, in order, and the status it waits in for each.
const CONFIRMERS = [
  { key: "leader", label: "Dev Leader", roles: ["devlead"], wait: "Waiting for Dev Leader", qa: "leader" },
  { key: "chief", label: "R&D Chief", roles: ["rdchief"], wait: "Waiting for R&D Chief", qa: "chief" },
  { key: "pm", label: "PM", roles: ["pm"], wait: "Waiting for PM", qa: "review" },
];
const DB_WITH_CHIEF = "Waiting for DB chief";
const CONFIRM_WAITS = CONFIRMERS.map((c) => c.wait);
const QA_CONFIRM_STEPS = CONFIRMERS.map((c) => c.qa);
const canConfirm = (c) => !!c && (role === "admin" || c.roles.includes(role));
// A new or resubmitted request: the leader's own request counts as confirmed by the leader.
function startConfirms(r, by) {
  r.confirms = role === "devlead" ? { leader: { by, on: today() } } : {};
  return CONFIRMERS[role === "devlead" ? 1 : 0];
}
function stampConfirm(r, c) { (r.confirms ||= {})[c.key] = { by: ROLES[role], on: today() }; }
// "Dev Leader ✓ 12 Dec · R&D Chief … · PM …"
const confirmChain = (r) => r.confirms ? `<small class="en">${CONFIRMERS.map((c) => r.confirms[c.key] ? `${c.label} ✓ ${shortDate(r.confirms[c.key].on)}` : `<span class="muted">${c.label} …</span>`).join(" · ")}</small>` : "";

db.dbRequests ||= [
  { id: "DBR001-2026-010", ticket: "AP-031", version: "Human Resource System v1.0.0", type: "Other", env: "Production", details: "Give HR staff read access to the HRS tables in production", script: "", neededBy: "2026-12-12", requestedBy: "Officer A", requestedOn: "2026-12-08", status: "Returned", returnedOn: "2026-12-08", reason: "Production access is granted by ITIB, not the DB team. Ask ITIB." },
  { id: "DBR001-2026-011", ticket: "AP-031", version: "Human Resource System v1.0.0", type: "Create database or user", env: "UAT", details: "Create the HRS database and its application user on UAT", script: "", neededBy: "2026-11-20", requestedBy: "Officer A", requestedOn: "2026-11-16", status: "Done", officer: "Officer C", assignedOn: "2026-11-16", due: "2026-11-20", doneOn: "2026-11-19", result: "Database hrs_uat and user hrs_app created" },
  { id: "DBR001-2026-012", ticket: "UP-012", version: "Tax on Income - ToI e-Filing v1.3.4", type: "Run script", env: "Production", details: "Clear the stuck sessions that block officer sign-in", script: "P:\\DICT-DEV-PROJECT-MANAGEMENT\\Unplanned Requests\\UP-012 Fix login failure\\clear_sessions.sql", neededBy: "2026-12-07", requestedBy: "Officer A", requestedOn: "2026-12-06", status: "Done", officer: "Officer C", assignedOn: "2026-12-06", due: "2026-12-07", doneOn: "2026-12-07", result: "Ran at 18:30; 412 sessions cleared" },
  { id: "DBR001-2026-013", ticket: "AP-026", version: "Tax on Income - ToI e-Filing v1.3.3", type: "Change script", env: "UAT", details: "Create the report summary views", script: "P:\\DICT-DEV-PROJECT-MANAGEMENT\\Project Documents\\Tax on Income - ToI e-Filing\\v1.3.3\\report_views.sql", neededBy: "2026-12-05", requestedBy: "Officer A", requestedOn: "2026-11-30", status: "Done", officer: "Officer I", assignedOn: "2026-11-30", due: "2026-12-05", doneOn: "2026-12-04", result: "Views created on UAT; script added to the DB repository" },
  { id: "DBR001-2026-014", ticket: "AP-026", version: "Tax on Income - ToI e-Filing v1.3.3", type: "Change script", env: "UAT", details: "Add indexes on the report tables", script: "P:\\DICT-DEV-PROJECT-MANAGEMENT\\Project Documents\\Tax on Income - ToI e-Filing\\v1.3.3\\report_indexes.sql", neededBy: "2026-12-16", requestedBy: "Officer A", requestedOn: "2026-12-11", status: "Assigned", officer: "Officer C", assignedOn: "2026-12-11", due: "2026-12-16" },
  { id: "DBR001-2026-015", ticket: "AP-031", version: "Human Resource System v1.0.0", type: "Run script", env: "UAT", details: "Load the payroll test data for UAT round 2", script: "P:\\DICT-DEV-PROJECT-MANAGEMENT\\Project Documents\\Human Resource System\\v1.0.0\\payroll_seed.sql", neededBy: "2026-12-16", requestedBy: "Officer D", requestedOn: "2026-12-14", status: "Waiting for PM", confirms: { leader: { by: "Officer A", on: "2026-12-14" }, chief: { by: "R&D Chief", on: "2026-12-15" } } },
];

const canRequest = () => allowed("requests");
const isRequester = () => ["admin", "devlead", "devmember"].includes(role);
const canDbChief = () => canPick("Database Management");
const canDbWork = () => canWork() && ["admin", "dbchief", "dblead", "dbmember"].includes(role);
// Tickets Development is working on or has finished: the ones a request can be raised for.
const requestTickets = () => [...db.actions, ...db.unplanned].filter((t) => (t.assign || []).some((a) => a.team === "Development" && ["In Progress", "In Review", "Done"].includes(a.status)));
function nextFormId(code, list) {
  const n = Math.max(0, ...list.map((r) => Number((r.id.match(/-(\d+)$/) || [])[1]) || 0)) + 1;
  return `${code}-${today().slice(0, 4)}-${String(n).padStart(3, "0")}`;
}
const ticketRef = (id) => `<a class="link" onclick="traceReference('${id}')">${id}</a>`;
const formTag = (code) => `<span class="formtag" title="${FORMS[code]}">${code}</span>`;

/* ---------- Raising a request (Development) ---------- */
// One dialog for the three forms. Changing the ticket redraws it, so the versions and tasks follow the ticket.
function requestDialog(form, id = "", ticketId = "") {
  const r = id ? db.dbRequests.find((x) => x.id === id) : {};
  const tickets = requestTickets();
  if (!tickets.length) return alert("No ticket has Development in progress yet.");
  const t = findTicket(ticketId || r.ticket) || tickets[0];
  const versions = t.projects || [];
  const field = (label, html, req = true) => `<div class="field"><label>${label} ${req ? '<b class="req">*</b>' : "<em>optional</em>"}</label>${html}</div>`;
  const wide = (label, html, req = true) => field(label, html, req).replace('class="field"', 'class="field wide"');
  const common = field("Ticket", `<select name="ticket" onchange="requestDialog('${form}','${id}',this.value)">${tickets.map((x) => `<option value="${x.id}" ${x === t ? "selected" : ""}>${x.id} · ${esc(x.titleEn || x.title)}</option>`).join("")}</select>`) +
    field("Project / Version", versions.length ? `<select name="version">${options(versions, r.version)}</select>` : `<input name="version" value="${esc(r.version || "")}" placeholder="Project and version">`);
  let body;
  if (form === "DBR001") {
    body = common +
      field("Request", `<select name="type">${options(DB_REQUEST_TYPES, r.type)}</select>`) +
      field("Environment", `<select name="env">${options(ENVIRONMENTS, r.env || "UAT")}</select>`) +
      wide("What the DB team should do", `<textarea name="details" rows="3" required>${esc(r.details || "")}</textarea>`) +
      wide("Script location (share drive)", `<input name="script" value="${esc(r.script || "")}" placeholder="P:\\DICT-DEV-PROJECT-MANAGEMENT\\...\\change.sql">`, false) +
      field("Needed by", `<input type="date" name="neededBy" required min="${today()}" value="${esc(r.neededBy && r.neededBy >= today() ? r.neededBy : "")}">`);
  } else {
    const tasks = db.tasks.filter((k) => k.ticket === t.id && k.unit === "Development");
    body = common +
      wide("Build", `<div class="chips">${BUILDS.map(([v, l], i) => `<label class="chip"><input type="radio" name="build" value="${v}" ${i ? "" : "checked"} onchange="this.form.querySelector('.missing').hidden=this.value!=='Beta'"><span>${l}</span></label>`).join("")}</div><small class="betahint muted"></small>`) +
      field("UAT deployment reference", `<input name="ref" required placeholder="IDS-UAT-0421">`) +
      field("Needed by", `<input type="date" name="neededBy" required min="${today()}">`) +
      wide("Scope to test", `<p class="muted small">The ticket's Development tasks. Tick the ones in this build and say what QA should check for each. Add anything else below.</p>
        <table class="scopetable"><thead><tr><th></th><th>Task</th><th>What QA should check <em>optional</em></th></tr></thead><tbody>
        ${tasks.length ? tasks.map((k) => `<tr><td><input type="checkbox" name="task" value="${k.id}" aria-label="Include ${esc(k.title)}" ${k.status === "Done" ? "checked" : ""}></td>
          <td><b>${esc(k.id)}</b> ${esc(k.title)}<small class="en">${esc(k.owner || "")}${k.owner ? " · " : ""}${esc(k.status)}</small></td>
          <td><textarea name="desc-${k.id}" rows="2" oninput="if(this.value.trim())this.closest('tr').querySelector('[name=task]').checked=true" placeholder="${form === "FQA04" ? "e.g. Check the KH spelling of the filter labels" : "e.g. Add, edit and search staff; check required fields"}"></textarea></td></tr>`).join("")
          : `<tr><td colspan="3" class="muted">No Development task on this ticket yet. Add the items to test below.</td></tr>`}
        </tbody><tbody class="extra"></tbody></table>
        <button type="button" class="btn small scopeadd" onclick="addScopeRow(this)">＋ Add another item</button>`) +
      wide("Not in this build yet", `<textarea name="missing" rows="2" placeholder="Export to Excel, payroll summary"></textarea>`, false).replace('class="field wide"', 'class="field wide missing" hidden') +
      wide("Note to QA", `<textarea name="note" rows="2"></textarea>`, false);
  }
  const chain = "The Dev Leader, the R&D Chief and the PM confirm it in turn";
  const what = { DBR001: `${chain}; then the DB chief assigns an officer and you see the result here.`, FQA03: `${chain}; then QA assigns testers.`, FQA04: `For a small update (spelling, labels). Same steps as FQA03: ${chain.charAt(0).toLowerCase() + chain.slice(1)}, then QA.` }[form];
  initDialog(`${id ? "Revise" : "New"} ${form} · ${FORMS[form]}`, what, `<div class="formgrid">${body}</div>`, `saveRequest(this,'${form}','${id}')`, id ? "Resubmit" : "Send");
  const f = document.querySelector("#dialog form");
  if (f.querySelector(".betahint")) { betaHint(f); f.version.addEventListener("change", () => betaHint(f)); }
}
function saveRequest(f, form, id) {
  const dev = findTicket(f.ticket.value).assign.find((a) => a.team === "Development") || {};
  const t = findTicket(f.ticket.value), by = role === "devlead" ? (dev.leader || ROLES[role]) : role === "devmember" ? (dev.main || dev.members?.[0] || ROLES[role]) : ROLES[role];
  if (!f.version.value.trim()) return alert("Choose the project and version.");
  if (f.neededBy.value && f.neededBy.value < today()) return alert("The needed-by date cannot be in the past.");
  if (form === "DBR001") {
    if (!f.details.value.trim()) return alert("Say what the DB team should do.");
    const values = { ticket: t.id, version: f.version.value.trim(), type: f.type.value, env: f.env.value, details: f.details.value.trim(), script: f.script.value.trim(), neededBy: f.neededBy.value };
    let r = id && db.dbRequests.find((x) => x.id === id);
    if (r) Object.assign(r, values, { requestedOn: today(), reason: "", returnedOn: "", returnedBy: "" });
    else db.dbRequests.push((r = { id: nextFormId("DBR001", db.dbRequests), ...values, requestedBy: by, requestedOn: today() }));
    const first = startConfirms(r, by);
    r.status = first.wait;
    addHistory(t.id, `${r.id} ${id ? "resubmitted" : "sent"} for confirmation`, `${r.type} on ${r.env}: ${r.details}. Next: ${first.label}`);
    document.getElementById("dialog").close();
    toast(`${r.id} sent to the ${first.label} to confirm.`);
    return logAdmin(`${id ? "Resubmitted" : "Raised"} ${r.id} for ${t.id}`, currentPage);
  }
  const picked = [...f.querySelectorAll("input[name=task]:checked")].map((x) => db.tasks.find((k) => k.id === x.value));
  const lines = [...f.querySelectorAll(".scopetable .extra tr")].map((tr) => ({ name: tr.querySelector("[name=xname]").value.trim(), desc: tr.querySelector("[name=xdesc]").value.trim() })).filter((x) => x.name);
  if (!f.ref.value.trim()) return alert("Enter the UAT deployment reference.");
  if (!picked.length && !lines.length) return alert("List at least one thing to test.");
  const build = f.build.value, open = db.tasks.filter((k) => k.ticket === t.id && k.unit === "Development" && k.status !== "Done");
  const version = f.version.value.trim(), final = finalRequestOf(version);
  if (build === "Beta" && final) return alert(`The final release request ${final.id} is already sent for ${version}. A beta comes before the final request, not after.`);
  if (form === "FQA03" && build === "Release" && final) return alert(`${version} already has its final release request (${final.id}).`);
  if (form === "FQA03" && build === "Release" && open.length) return alert(`A release request covers the whole version, but Development still has ${open.length} open task${open.length > 1 ? "s" : ""} on ${t.id} (${open.map((k) => k.title).join(", ")}). Finish them, or send this as a Beta build.`);
  const items = [...picked.map((k) => ({ id: k.id, name: k.title, desc: f["desc-" + k.id].value.trim() })), ...lines.map((x, i) => ({ id: `I-${String(i + 1).padStart(2, "0")}`, ...x }))]
    .map((x) => ({ ...x, inScope: true, tester: "", result: "Not Tested", remark: "", attempts: [] }));
  const r = { id: nextFormId(form, db.qaRequests), form, ticket: t.id, version: f.version.value.trim(), requestedBy: by, requestedOn: today(), neededBy: f.neededBy.value, note: f.note.value.trim(), step: "", build, ...(build === "Beta" ? { betaNo: nextBetaNo(version) } : {}), missing: build === "Beta" ? f.missing.value.trim() : "", ref: f.ref.value.trim(), decision: null, approvalDoc: "", failReason: "", items, log: [[now(), ROLES[role], `Submitted ${form}${build === "Beta" ? ` (Beta ${nextBetaNo(version)})` : form === "FQA03" ? " (final release)" : ""} to the PM Team. UAT reference: ${esc(f.ref.value.trim())}`]] };
  r.id = r.id.replace(/^FQA0[34]/, form);
  const first = startConfirms(r, by);
  r.step = first.qa;
  r.log[0][2] = r.log[0][2].replace("to the PM Team", `for confirmation (next: ${first.label})`);
  db.qaRequests.push(r);
  addHistory(t.id, `${r.id} sent for confirmation`, `${build === "Beta" ? betaName(r) + " · " : ""}${items.length} item${items.length > 1 ? "s" : ""} to test · UAT ${r.ref} · next: ${first.label}`);
  document.getElementById("dialog").close();
  toast(`${r.id} sent to the ${first.label} to confirm. QA gets it after the PM confirms.`);
  logAdmin(`Raised ${r.id} for ${t.id}`, currentPage);
}

// A scope item that is not one of the ticket's tasks: what it is and what QA should check.
function addScopeRow(btn) {
  const body = btn.closest(".field").querySelector(".scopetable .extra");
  body.insertAdjacentHTML("beforeend", `<tr><td><button type="button" class="link danger" aria-label="Remove this item" onclick="this.closest('tr').remove()">✕</button></td>
    <td><input name="xname" placeholder="Item to test, e.g. Payroll export" aria-label="Item to test"></td><td><textarea name="xdesc" rows="2" placeholder="What QA should check" aria-label="What QA should check"></textarea></td></tr>`);
  body.lastElementChild.querySelector("input").focus();
}

/* ---------- DB requests (DBR001): confirmations, then the DB chief assigns and the officer records the result ---------- */
const dbReq = (id) => db.dbRequests.find((x) => x.id === id);
const dbConfirmer = (r) => CONFIRMERS.find((c) => c.wait === r.status);
function dbConfirm(id) {
  const r = dbReq(id), c = dbConfirmer(r), next = CONFIRMERS[CONFIRMERS.indexOf(c) + 1];
  if (!canConfirm(c)) return;
  stampConfirm(r, c);
  r.status = next ? next.wait : DB_WITH_CHIEF;
  addHistory(r.ticket, `${r.id} confirmed by the ${c.label}`, next ? `Next: ${next.label}` : "Sent to the DB chief");
  toast(`${r.id} confirmed. ${next ? `Next: the ${next.label}.` : "Sent to the DB chief."}`);
  logAdmin(`Confirmed ${r.id} as ${c.label}`, currentPage);
}
function dbAssignDialog(id) {
  const r = dbReq(id), staff = staffOf("Database Management").map((o) => o.name);
  initDialog(`Assign ${r.id}`, `${esc(r.type)} on ${esc(r.env)} · ${esc(r.details)}`,
    `<div class="formgrid"><div class="field"><label>Officer <b class="req">*</b></label><select name="officer">${options(staff, r.officer)}</select></div>
     <div class="field"><label>Due <b class="req">*</b></label><input type="date" name="due" required value="${esc(r.neededBy || today())}"></div></div>`,
    `dbAssign(this,'${id}')`, "Assign");
}
function dbAssign(f, id) {
  const r = dbReq(id);
  Object.assign(r, { status: "Assigned", officer: f.officer.value, due: f.due.value, assignedOn: today() });
  addHistory(r.ticket, `${r.id} assigned`, `${r.officer}, due ${shortDate(r.due)}`);
  document.getElementById("dialog").close();
  logAdmin(`Assigned ${r.id} to ${r.officer}`, currentPage);
}
function dbReturnDialog(id) {
  const r = dbReq(id);
  initDialog(`Return ${r.id} to Development`, esc(r.details), `<div class="field wide"><label>Reason <b class="req">*</b></label><textarea name="reason" rows="3" required></textarea></div>`, `dbReturn(this,'${id}')`, "Return");
}
function dbReturn(f, id) {
  const r = dbReq(id), reason = f.reason.value.trim();
  if (!reason) return alert("Say why it is returned.");
  const by = dbConfirmer(r)?.label || "DB team";
  Object.assign(r, { status: "Returned", reason, returnedOn: today(), returnedBy: by });
  addHistory(r.ticket, `${r.id} returned by the ${by}`, reason);
  document.getElementById("dialog").close();
  logAdmin(`Returned ${r.id}: ${reason}`, currentPage);
}
function dbDoneDialog(id) {
  const r = dbReq(id);
  initDialog(`Record the result of ${r.id}`, `${esc(r.type)} on ${esc(r.env)} · ${esc(r.details)}`,
    `<div class="formgrid"><div class="field"><label>Done on <b class="req">*</b></label><input type="date" name="on" required max="${today()}" value="${today()}"></div>
     <div class="field wide"><label>Result <b class="req">*</b></label><textarea name="result" rows="3" required placeholder="Ran on UAT at 14:00; 120 rows updated"></textarea></div></div>`,
    `dbDone(this,'${id}')`, "Mark done");
}
function dbDone(f, id) {
  const r = dbReq(id), result = f.result.value.trim();
  if (!result) return alert("Record what was done, so Development knows.");
  if (f.on.value > today()) return alert("The date cannot be in the future.");
  Object.assign(r, { status: "Done", doneOn: f.on.value, result });
  addHistory(r.ticket, `${r.id} done by the DB team`, result);
  document.getElementById("dialog").close();
  logAdmin(`${r.id} done: ${result}`, currentPage);
}
function dbCancel(id) {
  const r = dbReq(id);
  if (!confirm(`Cancel ${r.id}? The DB team will not work on it.`)) return;
  r.status = "Cancelled";
  addHistory(r.ticket, `${r.id} cancelled by Development`, "");
  logAdmin(`Cancelled ${r.id}`, currentPage);
}
const DBR_TONE = { ...Object.fromEntries(CONFIRM_WAITS.map((w) => [w, "amber"])), [DB_WITH_CHIEF]: "blue", Assigned: "blue", Done: "green", Returned: "amber", Cancelled: "gray" };
function dbRequestTable(list, empty) {
  const rows = [...list].sort((a, b) => DBR_DONE.includes(a.status) - DBR_DONE.includes(b.status) || (a.requestedOn < b.requestedOn ? 1 : -1)).map((r) => {
    const late = [...CONFIRM_WAITS, DB_WITH_CHIEF, "Assigned"].includes(r.status) && (r.due || r.neededBy) && (r.due || r.neededBy) < today();
    const acts = [];
    if (dbConfirmer(r) && canConfirm(dbConfirmer(r))) acts.push(`<a class="link" onclick="dbConfirm('${r.id}')">Confirm</a>`, `<a class="link" onclick="dbReturnDialog('${r.id}')">Return</a>`);
    if (r.status === DB_WITH_CHIEF && canDbChief()) acts.push(`<a class="link" onclick="dbAssignDialog('${r.id}')">Assign</a>`, `<a class="link" onclick="dbReturnDialog('${r.id}')">Return</a>`);
    if (r.status === "Assigned" && canDbWork()) acts.push(`<a class="link" onclick="dbDoneDialog('${r.id}')">Record result</a>`);
    if (r.status === "Returned" && canRequest() && isRequester()) acts.push(`<a class="link" onclick="requestDialog('DBR001','${r.id}')">Revise</a>`, `<a class="link danger" onclick="dbCancel('${r.id}')">Cancel</a>`);
    return [
      `<span class="stack">${formTag("DBR001")}<small class="en">${r.id.replace("DBR001-", "")}</small></span>`,
      `<span class="stack">${ticketRef(r.ticket)}<small class="en">${esc(r.version)}</small></span>`,
      `<span class="stack"><b>${esc(r.type)} · ${esc(r.env)}</b><small class="en iwrap">${esc(r.details)}</small>${r.script ? `<small class="en iwrap muted" title="${esc(r.script)}">${esc(r.script.split("\\").pop())}</small>` : ""}</span>`,
      `<span class="stack">${esc(r.requestedBy)}<small class="en">${shortDate(r.requestedOn)}</small></span>`,
      `${r.due || r.neededBy ? shortDate(r.due || r.neededBy) : "—"}${late ? " " + pill("Late", "red") : ""}`,
      r.officer ? esc(r.officer) : '<span class="muted">—</span>',
      `<span class="stack">${pill(r.status, DBR_TONE[r.status])}${r.status === "Done" ? `<small class="en iwrap">${shortDate(r.doneOn)} · ${esc(r.result)}</small>` : r.status === "Returned" ? `<small class="en iwrap">${r.returnedBy ? `By the ${esc(r.returnedBy)}: ` : ""}${esc(r.reason)}</small>` : ""}${CONFIRM_WAITS.includes(r.status) ? confirmChain(r) : ""}</span>`,
      acts.join(" · "),
    ];
  });
  return `<div class="wrapcells">${sampleRows([["Form", "Ticket", "Request", "Requested", "Needed by", "Officer", "Status", ""], ...rows], empty)}</div>`;
}
// Database → DB Requests tab.
function dbRequestsTab() {
  const open = db.dbRequests.filter((r) => !DBR_DONE.includes(r.status));
  return head("DB Requests", "") + exportPanel("DB requests (DBR001)",
    `<p class="muted">Sent by Development for a change script, a script run or other DB work. The Dev Leader, the R&D Chief and the PM confirm it; then the DB chief assigns an officer and the officer records the result. ${open.length} open.</p>` + searchBox + dbRequestTable(db.dbRequests, "No DB requests yet."));
}

/* ---------- Development → Requests tab: what Development has asked the DB team and QA for ---------- */
const QA_STAGE = {
  draft: "Draft", leader: "Waiting for Dev Leader", chief: "Waiting for R&D Chief", review: "Waiting for PM", returned: "Returned to Development", forwarded: "Waiting for testers", testing: "Testing", fix: "Fix and retest",
  verify: "Waiting for QA verification", closed: "UAT closed · waiting for production approval", approved: "Approved for production", deploying: "Deploying", released: "Released", failed: "Deployment failed",
};
const isBeta = (r) => r.build === "Beta";
const BUILDS = [["Release", "Release · whole version"], ["Beta", "Beta · part of the version"]];
// A version can have Beta 1, Beta 2, … (each part of the scope), then one final release request for the whole version.
const betaName = (r) => `Beta${r.betaNo ? " " + r.betaNo : ""}`;
const betaTag = (r) => (isBeta(r) ? ` <span class="pill amber" title="Part of the version's scope">${betaName(r)}</span>` : "");
const buildName = (r) => (isBeta(r) ? betaName(r) : r.form === "FQA04" ? "Small update" : "Final release");
const nextBetaNo = (version) => Math.max(0, ...db.qaRequests.filter((r) => r.version === version && isBeta(r)).map((r) => r.betaNo || 0)) + 1;
// The final release request of a version, once sent (a returned one does not count).
const finalRequestOf = (version) => db.qaRequests.find((r) => r.version === version && r.form === "FQA03" && !isBeta(r) && r.step !== "returned");
// Every build of a version in order: betas first by number, then the final release and small updates by date.
const buildsOf = (version) => db.qaRequests.filter((r) => r.version === version).sort((a, b) => (isBeta(b) - isBeta(a)) || (a.betaNo || 0) - (b.betaNo || 0) || (a.requestedOn || "").localeCompare(b.requestedOn || ""));
const BUILD_STATE = { draft: "requested", returned: "returned", leader: "confirming", chief: "confirming", review: "confirming", forwarded: "in UAT", testing: "in UAT", fix: "fixing", verify: "in UAT", closed: "tested", approved: "deploying", deploying: "deploying", failed: "deploy failed", released: "deployed" };
const buildState = (r) => (r.keptAsTest ? "test build" : r.step === "closed" && r.decision?.outcome === "Not approved" ? "not approved" : BUILD_STATE[r.step] || r.step);
const buildChip = (r) => `<a class="bchip ${isBeta(r) ? "beta" : "final"} ${r.step === "released" ? "done" : ""}" onclick="openQaRequest('${r.id}')" title="${esc(r.id)} · ${esc(qaStage(r))}">${buildName(r)}<small>${buildState(r)}</small></a>`;
const buildChips = (version) => { const b = buildsOf(version); return b.length ? `<span class="bchips">${b.map(buildChip).join("")}</span>` : '<span class="muted">No QA request yet</span>'; };
// The version select in the request dialog says which beta this will be.
function betaHint(f) {
  const v = f.version.value.trim(), done = finalRequestOf(v), n = nextBetaNo(v), betas = buildsOf(v).filter(isBeta).map(betaName);
  f.querySelector(".betahint").innerHTML = done ? `The final release request ${done.id} is already sent for this version, so no more betas.` : `${betas.length ? `So far: ${betas.join(", ")}. ` : ""}A beta now would be <b>Beta ${n}</b>; the release request is the final one for the whole version.`;
}
const qaStage = (r) => (r.step === "closed" && r.keptAsTest ? "Beta tested · kept as test build" : r.step === "closed" && isBeta(r) && !r.decision ? "Beta tested · deploy or keep as test?" : r.step === "released" && isBeta(r) ? "Released (beta)" : r.step === "closed" && r.decision?.outcome === "Not approved" ? "UAT closed · production not approved" : QA_STAGE[r.step]);
function qaRequestTable(list, empty) {
  const order = ["returned", "leader", "chief", "review", "forwarded", "testing", "fix", "verify", "closed", "approved", "deploying", "failed", "released"];
  const rows = [...list].sort((a, b) => order.indexOf(a.step) - order.indexOf(b.step)).map((r) => [
    `<span class="stack"><span>${formTag(r.form)}${betaTag(r)}</span><small class="en">${r.id.replace(/^FQA0\d-/, "")}</small></span>`,
    `<span class="stack">${ticketRef(r.ticket)}<small class="en">${esc(r.version)}</small></span>`,
    `<span class="stack">${r.items.filter((i) => i.inScope).length} item${r.items.filter((i) => i.inScope).length === 1 ? "" : "s"}<small class="en iwrap">${r.items.filter((i) => i.inScope).map((i) => esc(i.name)).slice(0, 3).join(" · ")}</small></span>`,
    `<span class="stack">${esc(r.requestedBy)}<small class="en">${shortDate(r.requestedOn)}</small></span>`,
    r.neededBy ? shortDate(r.neededBy) : "—",
    `<span class="stack">${status(qaStage(r))}${QA_CONFIRM_STEPS.includes(r.step) ? confirmChain(r) : ""}${r.report ? `<a class="link" onclick="openQaRequest('${r.id}')">${r.report.id}</a>` : ""}</span>`,
    `<a class="link" onclick="openQaRequest('${r.id}')">Open</a>`,
  ]);
  return `<div class="wrapcells">${sampleRows([["Form", "Ticket", "What to test", "Requested", "Needed by", "Stage", ""], ...rows], empty)}</div>`;
}
function devRequestsTab() {
  const buttons = canRequest() && isRequester() ? `${button("＋ DB request (DBR001)", "requestDialog('DBR001')", true)} ${button("＋ QA request (FQA03)", "requestDialog('FQA03')")} ${button("＋ Small update (FQA04)", "requestDialog('FQA04')")}` : "";
  return head("Requests", "") +
    `<p class="muted">Ask the DB team for DB work (DBR001), or QA to test a release (FQA03) or a small update such as spelling and labels (FQA04). QA answers with its result report (RQA05).</p>` +
    (buttons ? `<div class="filters">${buttons}</div>` : "") +
    exportPanel("QA requests (FQA03 · FQA04)", qaRequestTable(db.qaRequests, "No QA requests yet.")) +
    exportPanel("DB requests (DBR001)", dbRequestTable(db.dbRequests, "No DB requests yet."));
}

/* ---------- QA → QA Requests & UAT: the list, then one request ---------- */
function openQaRequest(id) {
  qa = db.qaRequests.find((r) => r.id === id) || qa;
  ui.qaOpen = qa.id;
  go("qarequest");
}
function closeQaRequest() {
  ui.qaOpen = "";
  go("qarequest");
}
function qaRequestsList() {
  const open = db.qaRequests.filter((r) => !["released"].includes(r.step)).length;
  return head("QA Requests", "") + exportPanel("QA requests (FQA03 · FQA04)",
    `<p class="muted">Sent by Development and confirmed by the Dev Leader, the R&D Chief and the PM. Then the QA chief assigns testers. Closing the testing produces the result report (RQA05). ${open} not released yet.</p>` +
    searchBox + qaRequestTable(db.qaRequests, "No QA requests yet."));
}

/* ---------- RQA05: QA's result report, produced when the testing closes ---------- */
function makeRqa05() {
  const items = qa.items.filter((i) => i.inScope);
  qa.report = { id: qa.id.replace(/^FQA0\d/, "RQA05"), beta: isBeta(qa), on: today(), by: ROLES[role], items: items.map((i) => ({ id: i.id, name: i.name, desc: i.desc || "", tester: i.tester, attempts: [...i.attempts], result: i.result })) };
  const t = findTicket(qa.ticket);
  db.documents.push({ id: newReference("documents"), type: "QA Result Report (RQA05)", title: `${qa.report.id} · ${qa.version}`, code: "", unit: "Quality Assurance", ticket: qa.ticket, version: qa.version, updatedOn: today(), status: "Collected", collectedOn: today(), link: `DICT-PMS ${qa.report.id}` });
  if (t) addHistory(t.id, `${qa.report.id} issued`, `QA result report for ${qa.id}${isBeta(qa) ? " (beta build)" : ""}: all ${items.length} items passed`);
}
function rqa05Panel(r) {
  if (!r.report) return "";
  const p = r.report, retests = p.items.filter((i) => i.attempts.length > 1).length;
  return `<section class="panel report"><div class="panelhead"><h3>${formTag("RQA05")} Result report · ${esc(p.id)}${betaTag(r)}</h3><div>${button("Print", "window.print()")}</div></div>
    <dl class="pteam"><dt>Request</dt><dd>${esc(r.id)} · ${FORMS[r.form]}</dd><dt>Ticket</dt><dd>${ticketRef(r.ticket)} · ${esc(r.version)}</dd><dt>Build</dt><dd>${isBeta(r) ? `Beta: part of the version's scope${r.missing ? `. Not included: ${esc(r.missing)}` : ""}` : "Release: the whole version"}</dd><dt>UAT reference</dt><dd>${esc(r.ref)}</dd><dt>Issued</dt><dd>${shortDate(p.on)} by ${esc(p.by)}</dd>
    <dt>Result</dt><dd>All ${p.items.length} items passed${retests ? `; ${retests} needed a retest` : " on the first attempt"}. ${p.beta ? "Beta result: part of the version's scope. It goes to production only if management approves deploying this beta." : "Ready for production approval."}</dd></dl>` +
    sampleRows([["Item", "Feature / Task", "Tester", "Attempts", "Final result"], ...p.items.map((i) => [esc(i.id), esc(i.name) + (i.desc ? `<small class="en">${esc(i.desc)}</small>` : ""), esc(i.tester || "—"), esc(i.attempts.join(", ") || "—"), status(i.result)])]) + `</section>`;
}
