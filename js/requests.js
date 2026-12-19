// Requests between teams, after DICT's paper forms (requestforms.js fills and prints them).
// Every request (DBR001, FQA03, FQA04) is raised by Development and signed in turn (chainOf, below): the R&D deputy
// chief, the R&D Chief and the PM on the requesting side; the receiving team's leader, deputy chief and chief on the other.
// Anyone in the chain can return it to Development with a reason; the resubmitted request starts the signatures again.
// A Rejected (Deputy Director, PM, chief) returns it the same way: nothing is closed for good. A deputy chief's Disagree
// goes on to the chief with the comment, and the chief decides.
// DBR001: Development asks the DB team to create or update the data structure, run a script, fix data, or create a
//         database or user. The DB Chief approves it with a priority and assigns an officer, who records the result.
// FQA03:  Development asks QA to test a release. FQA04 is the request for a small update (spelling, wording, numbers
//         that do not touch a formula): signatures → testers → test → verify → RQA05 → production approval.
//         A QA request is for a Release (the version's whole scope, which can go to production) or a Beta build
//         (part of the scope, tested early while Development continues). After its RQA05 the PM decides case by case:
//         record management's approval and deploy it as a beta (the normal flow), or keep it as a test build.
// RQA05:  QA's result report, produced when QA closes the testing. The QA flow itself is in workflows.js.

const FORMS = { DBR001: "DB request", FQA03: "QA request", FQA04: "QA request · small update", RQA05: "QA result report" };
const ENVIRONMENTS = ["DEV", "UAT", "Production"];
const DBR_DONE = ["Done", "Cancelled", "Rejected"];
// Who signs a request, in order (decided 19 Dec 2026).
// DBR001: R&D Chief → PM (approves it across to the DB team, or rejects it) → DB officer → DB deputy chief (agrees or disagrees)
// → DB Chief (approves and assigns, or rejects). A bureau with no deputy chief for the project skips the deputy's step.
// FQA03 / FQA04: R&D deputy chief → PM (approves or rejects) → R&D Chief → Deputy Director (approval sends it to QA) → QA Leader
// alone (approves or rejects). A QA Leader's rejection goes back to the PM, who sends it back to the QA Leader or returns it to
// Development. Any other rejection, and a return from anyone else in the chain, goes back to Development.
const REQ_PRIORITIES = ["Normal", "Urgent", "Emergency"];
const prioPill = (p) => pill(p, { Urgent: "amber", Emergency: "red" }[p] || "gray");
const RECEIVER = { DBR001: { bureau: "DMB", short: "DB", lead: "dblead", chief: "dbchief" }, FQA03: { bureau: "QAB", short: "QA", lead: "qalead", chief: "qachief" } };
RECEIVER.FQA04 = RECEIVER.FQA03;
const formOf = (r) => r.form || "DBR001";
const isQaForm = (r) => formOf(r) !== "DBR001";
function chainOf(r) {
  const to = RECEIVER[formOf(r)], qa = isQaForm(r), proj = projectRecordOf(r.version)?.name || "";
  const rdep = deputyOf("R&DB", proj), tdep = deputyOf(to.bureau, proj), dd = ddOf("Development");
  // DBR001 (user, 19 Dec 2026): developer → R&D Chief → PM, then DB officer → DB deputy chief → DB Chief.
  if (!qa) return [
    { key: "rchief", side: "request", label: "R&D Chief", short: "R&D Chief", roles: ["rdchief"], does: "Confirm" },
    { key: "pm", side: "request", label: "PM", short: "PM", roles: ["pm"], does: "Final review: approve to send it to the DB team, or reject", approve: true },
    { key: "recv", side: "receive", label: "DB Officer", short: "DB Officer", roles: ["dbmember", to.lead], officer: true, does: "Review and receive" },
    tdep && { key: "tdeputy", who: tdep, side: "receive", label: "DB Deputy Chief", short: "DB Deputy", deputy: to.bureau, does: "Agree or disagree", agree: true },
    { key: "tchief", side: "receive", label: "DB Chief", short: "DB Chief", roles: [to.chief], does: "Approve and assign, or reject", approve: true, priority: true, assign: true },
  ].filter(Boolean);
  return [
    rdep && { key: "rdeputy", side: "request", label: "R&D Deputy Chief", short: "R&D Deputy", deputy: "R&DB", who: rdep, does: "Confirm" },
    // FQA03/FQA04 (user, 19 Dec 2026): the PM reviews right after the R&D deputy chief; the Deputy Director's approval sends it to QA.
    { key: "pm", side: "request", label: "PM", short: "PM", roles: ["pm"], does: "Review: approve to pass it on, or reject", approve: true },
    { key: "rchief", side: "request", label: "R&D Chief", short: "R&D Chief", roles: ["rdchief"], does: "Confirm", priority: true },
    { key: "dd", side: "request", label: "Deputy Director", short: "Deputy Director", roles: ["deputy"], who: dd, does: "Approve to send it to QA, or reject", approve: true, priority: true },
    { key: "recv", side: "receive", label: `${to.short} Leader`, short: `${to.short} Leader`, roles: [to.lead], does: "Receive and review: approve or reject", approve: true },
  ].filter(Boolean);
}
const stepOf = (r) => (r.at ? chainOf(r).find((s) => s.key === r.at) : null);
// A QA request has reached QA once the Deputy Director approved it: it is on the receiving side or past it.
const qaArrived = (r) => isQaForm(r) && (r.confirms?.dd?.outcome === "Approved" || !!r.qaRejected || (!["draft", "confirm", "returned", "rejected"].includes(r.step)) || (r.step === "confirm" && stepOf(r)?.side === "receive"));
// The PM's approval is what sends the ticket to QA: QA gets the ticket (or it is reopened), waiting for the QA Chief to pick it up.
function qaArrives(r) {
  const t = findTicket(r.ticket);
  if (!t) return;
  t.assign ||= [];
  let a = t.assign.find((x) => x.team === QA_TEAM);
  const what = `${r.form}${isBeta(r) ? " " + betaName(r) : ""} for ${r.version}`;
  if (!a) {
    a = { team: QA_TEAM, status: "Open", leader: "", members: [] };
    t.assign.push(a);
    addHistory(t.id, `${QA_TEAM}: ${r.id} arrived`, `The PM approved ${what}. Waiting for the QA Chief to pick up.`);
  } else if (["Waiting", "Done"].includes(a.status)) {
    a.status = "Open";
    addHistory(t.id, `${QA_TEAM}: ${r.id} arrived`, `The PM approved ${what}. Back with the QA Chief to pick up.`);
  } else addHistory(t.id, `${QA_TEAM}: ${r.id} arrived`, `The PM approved ${what}. Added to the QA team's work on this ticket.`);
  a.requests = [...new Set([...(a.requests || []), r.id])];
  if (["Approved", "Not started"].includes(t.status)) t.status = "In Progress";
}
const signWait = (s) => `Waiting for ${s.label}${s.who ? ` (${s.who})` : ""}`;
// A deputy chief signs only for the bureaus they manage; the others by role. The administrator can sign any step.
// A step with a named signer (the project's deputy chief, the team's Deputy Director) is signed by that officer only.
// A deputy chief's step: that deputy chief signs it, whether their role is Deputy Chief or their team's leader.
const canSignStep = (s) => !!s && (role === "admin" || (s.deputy ? !!s.who && actingAs() === s.who : (s.roles || []).includes(role) && (!s.who || actingAs() === s.who)));
const stepRoles = (s) => (s.deputy ? [DEPUTY_ROLE, ...LEADER_ROLES] : s.roles);
const signerName = (s) => (s.who && actingAs() === s.who ? s.who : ROLES[role]);
// A new or resubmitted request starts at the first signer, with nothing signed.
function startChain(r) {
  r.confirms = {};
  delete r.qaRejected;
  r.at = chainOf(r)[0].key;
  if (isQaForm(r)) r.step = "confirm";
  else r.status = signWait(stepOf(r));
  return stepOf(r);
}
// "R&D Deputy ✓ 12 Dec · R&D Chief … · PM … → DB Leader … · DB Deputy … · DB Chief …"
// The signing route as steps (user, 19 Dec 2026): signed ✓ with its date, rejected or disagreed ✗, the step waiting now
// highlighted, the rest grey; a thin divider between the requesting side and the receiving team.
const confirmChain = (r) => {
  const chain = chainOf(r);
  const node = (s) => {
    const name = s.short;
    const c = (r.confirms || {})[s.key], bad = c && c.outcome && !/Approved|Agree|Received|Confirmed/.test(c.outcome);
    const st = c ? (bad ? "no" : "ok") : s.key === r.at ? "now" : "todo";
    const tip = c ? `${name}: ${c.outcome || "Signed"}${c.by ? " by " + c.by : ""}, ${shortDate(c.on)}` : st === "now" ? `${name}: waiting now` : `${name}: not yet`;
    return `<li class="${st}" title="${esc(tip)}"><i aria-hidden="true">${{ ok: "✓", no: "✗", now: "", todo: "" }[st]}</i><span>${esc(name)}</span>${c ? `<small>${shortDate(c.on)}</small>` : st === "now" ? "<small>now</small>" : ""}</li>`;
  };
  const side = (k) => chain.filter((s) => s.side === k).map(node).join("");
  return `<ol class="route" aria-label="Signing route">${side("request")}<li class="side" title="Then the receiving team" aria-hidden="true"></li>${side("receive")}</ol>`;
};

db.dbRequests ||= [
  { id: "DBR001-2026-010", ticket: "AP-031", version: "Human Resource System v1.0.0", type: "Other", env: "Production", details: "Give HR staff read access to the HRS tables in production", script: "", neededBy: "2026-12-12", requestedBy: "Officer A", requestedOn: "2026-12-08", status: "Returned", returnedOn: "2026-12-08", reason: "Production access is granted by ITIB, not the DB team. Ask ITIB." },
  { id: "DBR001-2026-011", ticket: "AP-031", version: "Human Resource System v1.0.0", type: "Create database or user", env: "UAT", details: "Create the HRS database and its application user on UAT", script: "", neededBy: "2026-11-20", requestedBy: "Officer A", requestedOn: "2026-11-16", status: "Done", officer: "Officer C", assignedOn: "2026-11-16", due: "2026-11-20", doneOn: "2026-11-19", result: "Database hrs_uat and user hrs_app created" },
  { id: "DBR001-2026-012", ticket: "UP-012", version: "Tax on Income - ToI e-Filing v1.3.4", type: "Run script", env: "Production", details: "Clear the stuck sessions that block officer sign-in", script: "P:\\DICT-DEV-PROJECT-MANAGEMENT\\Unplanned Requests\\UP-012 Fix login failure\\clear_sessions.sql", neededBy: "2026-12-07", requestedBy: "Officer A", requestedOn: "2026-12-06", status: "Done", priority: "Emergency", officer: "Officer C", assignedOn: "2026-12-06", due: "2026-12-07", doneOn: "2026-12-07", result: "Ran at 18:30; 412 sessions cleared" },
  { id: "DBR001-2026-013", ticket: "AP-026", version: "Tax on Income - ToI e-Filing v1.3.3", type: "Change script", env: "UAT", details: "Create the report summary views", script: "P:\\DICT-DEV-PROJECT-MANAGEMENT\\Project Documents\\Tax on Income - ToI e-Filing\\v1.3.3\\report_views.sql", neededBy: "2026-12-05", requestedBy: "Officer A", requestedOn: "2026-11-30", status: "Done", officer: "Officer I", assignedOn: "2026-11-30", due: "2026-12-05", doneOn: "2026-12-04", result: "Views created on UAT; script added to the DB repository" },
  { id: "DBR001-2026-014", ticket: "AP-026", version: "Tax on Income - ToI e-Filing v1.3.3", type: "Change script", env: "UAT", details: "Add indexes on the report tables", script: "P:\\DICT-DEV-PROJECT-MANAGEMENT\\Project Documents\\Tax on Income - ToI e-Filing\\v1.3.3\\report_indexes.sql", neededBy: "2026-12-16", requestedBy: "Officer A", requestedOn: "2026-12-11", status: "Assigned", priority: "Urgent", officer: "Officer C", assignedOn: "2026-12-11", due: "2026-12-16" },
  { id: "DBR001-2026-015", ticket: "AP-031", version: "Human Resource System v1.0.0", type: "Run script", env: "UAT", details: "Load the payroll test data for UAT round 2", script: "P:\\DICT-DEV-PROJECT-MANAGEMENT\\Project Documents\\Human Resource System\\v1.0.0\\payroll_seed.sql", neededBy: "2026-12-16", requestedBy: "Officer D", requestedOn: "2026-12-14", status: "Waiting for PM", confirms: { leader: { by: "Officer A", on: "2026-12-14" }, chief: { by: "R&D Chief", on: "2026-12-15" } } },
  // On the paper route: one with the DB deputy chief (agree or disagree), one with the R&D deputy chief (just sent).
  { id: "DBR001-2026-016", form: "DBR001", ticket: "AP-026", version: "Tax on Income - ToI e-Filing v1.3.3", type: "Update structure", env: "UAT", details: "Add the tax office column to the monthly report table", reason0: "The report filter by tax office needs it (SRD 4.2)", refs: "SRD ToI e-Filing reporting, section 4.2", script: "P:\\DICT-DEV-PROJECT-MANAGEMENT\\Project Documents\\Tax on Income - ToI e-Filing\\v1.3.3\\add_tax_office.sql", neededBy: "2026-12-22", requestedBy: "Officer A", requestedOn: "2026-12-15", at: "tdeputy" },
  { id: "DBR001-2026-017", form: "DBR001", ticket: "AP-031", version: "Human Resource System v1.0.0", type: "Data fix", env: "UAT", details: "Correct the leave balances of 12 test staff", reason0: "UAT round 2 found wrong opening balances", refs: "", script: "", neededBy: "2026-12-21", requestedBy: "Officer N", requestedOn: "2026-12-17", at: "rchief" },
];

// Every case of the request route, added to saved data too (DB_SAMPLES below). fill: sign the steps before that one
// (empty: all of them) when the data is upgraded (upgradeRequests); fillWith: change what one signer decided.
const DB_SAMPLES = [
  { id: "DBR001-2026-018", form: "DBR001", ticket: "AP-026", version: "Tax on Income - ToI e-Filing v1.3.3", type: "Run script", env: "UAT", details: "Reload the tax office lookup table", reason0: "The lookup still has the 2025 office codes", refs: "", script: "P:\\DICT-DEV-PROJECT-MANAGEMENT\\Project Documents\\Tax on Income - ToI e-Filing\\v1.3.3\\reload_offices.sql", neededBy: "2026-12-23", requestedBy: "Officer B", requestedOn: "2026-12-16", at: "rchief", fill: "rchief" },
  { id: "DBR001-2026-019", form: "DBR001", ticket: "AP-031", version: "Human Resource System v1.0.0", type: "Create database or user", env: "Production", details: "Create the HRS production database and its application user", reason0: "Go-live of HRS v1.0.0 is planned for January", refs: "Charter HRS v1.0.0, delivery plan", script: "", neededBy: "2026-12-30", requestedBy: "Officer D", requestedOn: "2026-12-15", at: "pm", fill: "pm" },
  { id: "DBR001-2026-020", form: "DBR001", ticket: "UP-012", version: "Tax on Income - ToI e-Filing v1.3.4", type: "Run script", env: "Production", details: "Purge the expired sign-in tokens every night", reason0: "Stuck sessions came back after the hotfix", refs: "UP-012", script: "P:\\DICT-DEV-PROJECT-MANAGEMENT\\Unplanned Requests\\UP-012 Fix login failure\\purge_tokens.sql", neededBy: "2026-12-19", requestedBy: "Officer A", requestedOn: "2026-12-16", priority: "Urgent", at: "recv", fill: "recv" },
  // The DB deputy chief disagreed; the DB Chief decides.
  { id: "DBR001-2026-021", form: "DBR001", ticket: "AP-026", version: "Tax on Income - ToI e-Filing v1.3.3", type: "Update structure", env: "UAT", details: "Add two indexes on the monthly report table", reason0: "The report takes 40 seconds to open", refs: "", script: "P:\\DICT-DEV-PROJECT-MANAGEMENT\\Project Documents\\Tax on Income - ToI e-Filing\\v1.3.3\\report_indexes_2.sql", neededBy: "2026-12-22", requestedBy: "Officer A", requestedOn: "2026-12-14", at: "tchief", fill: "tchief",
    fillWith: { tdeputy: { outcome: "Disagree", comment: "One composite index (office, month) is enough; two single indexes slow the nightly load" } } },
  // Rejected by the DB Chief, and by the PM: both back with Development to revise.
  { id: "DBR001-2026-022", form: "DBR001", ticket: "AP-031", version: "Human Resource System v1.0.0", type: "Data fix", env: "Production", details: "Delete the duplicate staff records", reason0: "Imported twice from the old HR file", refs: "", script: "", neededBy: "2026-12-18", requestedBy: "Officer N", requestedOn: "2026-12-12", status: "Returned", at: "", fill: "",
    fillWith: { tchief: { outcome: "Rejected", comment: "Attach the list of duplicates and HR's written confirmation first" } }, reason: "Rejected: Attach the list of duplicates and HR's written confirmation first", returnedBy: "DB Chief", returnedOn: "2026-12-12" },
  { id: "DBR001-2026-023", form: "DBR001", ticket: "UP-012", version: "Tax on Income - ToI e-Filing v1.3.4", type: "Update structure", env: "Production", details: "Drop the old session table", reason0: "Not used since the hotfix", refs: "", script: "", neededBy: "2026-12-20", requestedBy: "Officer A", requestedOn: "2026-12-10", status: "Returned", at: "", fill: "pm",
    fillWith: { pm: { outcome: "Rejected", comment: "Keep it until the year-end audit; ask again in January" } }, reason: "Rejected: Keep it until the year-end audit; ask again in January", returnedBy: "PM", returnedOn: "2026-12-11" },
  { id: "DBR001-2026-024", form: "DBR001", ticket: "AP-026", version: "Tax on Income - ToI e-Filing v1.3.3", type: "Create new structure", env: "DEV", details: "Create the archive schema for old returns", reason0: "Planned for the archive feature", refs: "", script: "", neededBy: "2026-12-12", requestedBy: "Officer B", requestedOn: "2026-12-05", status: "Cancelled", at: "", fill: "", priority: "Normal", officer: "Officer I", assignedOn: "2026-12-06", due: "2026-12-12" },
];
for (const r of DB_SAMPLES) if (!db.dbRequests.some((x) => x.id === r.id)) db.dbRequests.push(r);
const canRequest = () => allowed("requests");
const isRequester = () => ["admin", "devlead", "devmember"].includes(role);
const canDbChief = () => canPick("Database Management");
const canDbWork = () => canWork() && ["admin", "dbchief", "dblead", "dbmember"].includes(role);
// Tickets Development is working on or has finished: the ones a request can be raised for.
// Tickets Development can raise a request on: its team, or one of its project cards, in progress, in review or done.
const REQUEST_FROM = ["In Progress", "In Review", "Done"];
const requestTickets = () => [...db.actions, ...db.unplanned].filter((t) => (t.assign || []).some((a) => a.team === "Development" && (REQUEST_FROM.includes(a.status) || (a.crews || []).some((c) => REQUEST_FROM.includes(c.status)))));
function nextFormId(code, list) {
  const n = Math.max(0, ...list.map((r) => Number((r.id.match(/-(\d+)$/) || [])[1]) || 0)) + 1;
  return `${code}-${today().slice(0, 4)}-${String(n).padStart(3, "0")}`;
}
const ticketRef = (id) => `<a class="link" onclick="traceReference('${id}')">${id}</a>`;
const formTag = (code) => `<span class="formtag" title="${FORMS[code]}">${code}</span>`;

// Raising a request (requestDialog, saveRequest) and the paper forms and their print are in requestforms.js.

// A scope item that is not one of the ticket's tasks: what it is and what QA should check.
function addScopeRow(btn) {
  const body = btn.closest(".field").querySelector(".scopetable .extra");
  body.insertAdjacentHTML("beforeend", `<tr><td><button type="button" class="link danger" aria-label="Remove this item" onclick="this.closest('tr').remove()">✕</button></td>
    <td><input name="xname" placeholder="Item to test, e.g. Payroll export" aria-label="Item to test"></td><td><textarea name="xdesc" rows="2" placeholder="What QA should check" aria-label="What QA should check"></textarea></td></tr>`);
  body.lastElementChild.querySelector("input").focus();
}

/* ---------- DB requests (DBR001): confirmations, then the DB chief assigns and the officer records the result ---------- */
const dbReq = (id) => db.dbRequests.find((x) => x.id === id);

/* ---------- Signing a request: one dialog for every step of the chain, DB or QA ---------- */
const anyRequest = (id) => db.dbRequests.find((x) => x.id === id) || db.qaRequests.find((x) => x.id === id);
const chipRadios = (name, list, checked) => `<div class="chips">${list.map((v) => `<label class="chip"><input type="radio" name="${name}" value="${v}" ${v === checked ? "checked" : ""}><span>${v}</span></label>`).join("")}</div>`;
// A request's history line goes on its ticket and, for a QA request, on its own log too.
function reqLog(r, event, detail = "") {
  if (r.ticket && findTicket(r.ticket)) addHistory(r.ticket, event, detail);
  if (isQaForm(r)) (r.log ||= []).unshift([now(), signerName(stepOf(r) || {}), esc(detail ? `${event}: ${detail}` : event)]);
}
function reqSignDialog(id) {
  const r = anyRequest(id), s = stepOf(r);
  if (!canSignStep(s)) return alert(s ? `It is the ${s.label}'s turn.` : "Nobody has to sign this request now.");
  const f = (label, html, wide) => `<div class="field${wide ? " wide" : ""}"><label>${label}</label>${html}</div>`, req = ' <b class="req">*</b>';
  let body = `<div class="field wide">${confirmChain(r)}</div>`;
  const objection = chainOf(r).find((x) => x.agree && r.confirms?.[x.key]?.outcome === "Disagree");
  if (s.approve && objection) body += `<div class="field wide"><p class="notice">The ${esc(objection.label)} disagreed: ${esc(r.confirms[objection.key].comment)}. You decide: approve it anyway, or reject it back to Development.</p></div>`;
  if (s.priority) body += f("Priority" + req, chipRadios("priority", REQ_PRIORITIES, r.priority || "Normal"), true);
  if (s.agree) body += f("Decision" + req, chipRadios("outcome", ["Agree", "Disagree"], "Agree"), true);
  const backFromQa = s.key === "pm" && r.qaRejected;
  if (backFromQa) body += `<div class="field wide"><p class="notice">The QA Leader rejected it on ${shortDate(r.qaRejected.on)}: ${esc(r.qaRejected.comment)}. Send it back to the QA Leader, or return it to Development to revise.</p></div>` +
    f("Decision" + req, chipRadios("outcome", [QA_RESEND, "Return to Development"], QA_RESEND), true);
  else if (s.approve) body += f("Decision" + req, chipRadios("outcome", ["Approved", "Rejected"], "Approved"), true);
  // FQA03: the R&D deputy chief (or the R&D Chief when the project has none) ticks the documents this release must provide.
  if (s.key === reqDocStep(r)) body += f("Documents this release must provide" + req, `<p class="muted small">Ticked from what Development listed on the form. After the QA Leader approves, the missing ones show in Document Tracking → Required for FQA.</p><div class="reqdocs">${FQA_DOC_TYPES.map((d) => { const x = fqaDocState(r.version, d, [...new Set([r.ticket, ...versionTickets(r.version)])]); return `<label class="chip"><input type="checkbox" name="reqdoc" value="${esc(d)}" ${(r.requiredDocs || defaultRequiredDocs(r)).includes(d) ? "checked" : ""}><span>${esc(d)}</span></label>${pill(x.state, FQA_STATE_PILL[x.state])}`; }).join("<br>")}</div>`, true);
  if (s.assign) body += f("Officer who does it" + req, dbOfficerSelect(r)) + f("Due" + req, `<input type="date" name="due" value="${esc(r.neededBy || today())}">`);
  body += f(`Comment ${backFromQa ? "<em>required to return it to Development</em>" : s.key === "recv" && isQaForm(r) ? "<em>required to reject. A rejection goes back to the PM</em>" : s.agree || s.approve ? "<em>required to disagree or reject. A rejection returns it to Development; a disagreement goes on to the chief</em>" : "<em>optional</em>"}`, `<textarea name="comment" rows="2"></textarea>`, true);
  initDialog(`${s.does} · ${esc(r.id)}`, `${esc(s.label)} · ${esc(r.version)}`, `<div class="formgrid">${body}</div>`, `saveReqSign(this,'${id}')`, s.agree || s.approve ? "Save decision" : s.key === "recv" ? "Receive" : "Confirm");
}
function saveReqSign(f, id) {
  const r = anyRequest(id), s = stepOf(r), chain = chainOf(r), comment = f.comment.value.trim();
  if (!canSignStep(s)) return;
  const outcome = f.outcome?.value || (s.key === "recv" ? "Received" : "Confirmed");
  if (/Disagree|Rejected|Return to Development/.test(outcome) && !comment) return alert("Say why in the comment.");
  const qa0 = isQaForm(r);
  // Back from the QA Leader: the PM sends it straight back to them, or returns it to Development.
  if (qa0 && s.key === "pm" && r.qaRejected && outcome === QA_RESEND) {
    r.confirms = { ...(r.confirms || {}), pm: { by: signerName(s), on: today(), outcome: "Approved", comment } };
    delete r.confirms.recv; delete r.qaRejected; r.at = "recv"; r.step = "confirm";
    reqLog(r, `${r.id}: the PM sent it back to the QA Leader`, comment);
    document.getElementById("dialog").close();
    toast(`${r.id} sent back to the QA Leader.`);
    return logAdmin(`${r.id}: PM sent it back to the QA Leader${comment ? ` (${comment})` : ""}`, currentPage);
  }
  if (qa0 && s.key === "recv" && outcome === "Rejected") {
    document.getElementById("dialog").close();
    return qaBackToPm(r, comment);
  }
  if (s.assign && outcome === "Approved" && (!f.officer.value || !f.due.value)) return alert("Choose the officer and the due date.");
  const reqDocs = s.key === reqDocStep(r) && outcome !== "Rejected" ? [...f.querySelectorAll("[name=reqdoc]:checked")].map((x) => x.value) : null;
  if (reqDocs && !reqDocs.length) return alert("Tick at least one document this release must provide.");
  if (reqDocs) Object.assign(r, { requiredDocs: reqDocs, requiredDocsBy: signerName(s), requiredDocsOn: today() });
  const rec = { by: s.officer ? actingAs() || ROLES[role] : signerName(s), on: today(), outcome, comment, ...(f.priority ? { priority: f.priority.value } : {}) };
  r.confirms = { ...(r.confirms || {}), [s.key]: rec };
  if (rec.priority) r.priority = rec.priority;
  const qa = isQaForm(r), who = s.label;
  let toastText;
  if (outcome === "Rejected" || outcome === "Return to Development") {
    delete r.qaRejected;
    // Nothing closes for good: a rejection returns it to Development to revise and resubmit. A deputy chief's Disagree
    // does not: it goes on to the chief, who decides (the deputy chief is below the chief).
    const verb = "rejected";
    Object.assign(r, { at: "", reason: outcome === "Rejected" ? `Rejected: ${comment}` : comment, returnedBy: who, returnedOn: today() });
    if (qa) r.step = "returned"; else r.status = "Returned";
    reqLog(r, `${r.id} ${verb} by the ${who}, returned to Development`, comment);
    toastText = `${r.id} ${verb}: returned to Development to revise and resubmit.`;
  } else {
    const next = chain[chain.findIndex((x) => x.key === s.key) + 1];
    if (qa && s.key === "dd") qaArrives(r);
    if (qa && s.key === "recv") syncQaTasks(r); // the items under test become the QA team's tasks
    if (next) { r.at = next.key; if (qa) r.step = "confirm"; else r.status = signWait(next); }
    else { r.at = ""; if (qa) r.step = "forwarded"; else { Object.assign(r, { status: "Assigned", officer: f.officer.value, due: f.due.value, assignedOn: today() }); dbrLink(r); } }
    const done = next ? `Next: ${next.label}${qa && s.key === "dd" ? `; the ticket is now on the QA board` : ""}` : qa ? `${r.items.filter((i) => i.inScope).length} QA tasks created; QA assigns the testers` : `Assigned to ${r.officer}, due ${shortDate(r.due)}`;
    reqLog(r, `${r.id}: ${who} ${outcome.toLowerCase()}`, [rec.priority && `Priority ${rec.priority}`, comment, done].filter(Boolean).join(". "));
    toastText = `${r.id}: ${outcome.toLowerCase()}. ${done}.`;
  }
  document.getElementById("dialog").close();
  toast(toastText);
  logAdmin(`${r.id}: ${who} ${outcome.toLowerCase()}${comment ? ` (${comment})` : ""}`, currentPage);
}
const QA_RESEND = "Send back to the QA Leader";
// The step that decides an FQA03's required documents: the R&D deputy chief, or the R&D Chief when the project has none.
const reqDocStep = (r) => (r.form === "FQA03" ? chainOf(r).find((x) => ["rdeputy", "rchief"].includes(x.key))?.key : "");
// The QA Leader's rejection (or return) goes back to the PM (user, 19 Dec 2026), not to Development.
function qaBackToPm(r, comment) {
  r.qaRejected = { by: signerName(stepOf(r)), on: today(), comment };
  r.confirms = { ...(r.confirms || {}), recv: { by: r.qaRejected.by, on: today(), outcome: "Rejected", comment } };
  delete r.confirms.pm;
  r.at = "pm"; r.step = "confirm";
  reqLog(r, `${r.id} rejected by the QA Leader, back to the PM`, comment);
  toast(`${r.id} rejected: back to the PM, who sends it back to QA or returns it to Development.`);
  logAdmin(`${r.id}: QA Leader rejected (${comment})`, currentPage);
}
// Anyone in the chain can send the request back to Development with a reason; the revised one starts again.
function reqReturnDialog(id) {
  const r = anyRequest(id);
  initDialog(`Return ${esc(r.id)} to ${isQaForm(r) && stepOf(r)?.key === "recv" ? "the PM" : "Development"}`, esc(r.version), `<div class="field wide"><label>Reason <b class="req">*</b></label><textarea name="reason" rows="3" required></textarea></div>`, `reqReturn(this,'${id}')`, "Return");
}
function reqReturn(f, id) {
  const r = anyRequest(id), s = stepOf(r), reason = f.reason.value.trim();
  if (!reason) return alert("Say why it is returned.");
  if (isQaForm(r) && s?.key === "recv") { document.getElementById("dialog").close(); return qaBackToPm(r, reason); }
  delete r.qaRejected;
  Object.assign(r, { at: "", reason, returnedOn: today(), returnedBy: s?.label || ROLES[role] });
  if (isQaForm(r)) { r.step = "returned"; syncQaTasks(r); } else r.status = "Returned";
  reqLog(r, `${r.id} returned by the ${r.returnedBy}`, reason);
  document.getElementById("dialog").close();
  logAdmin(`Returned ${r.id}: ${reason}`, currentPage);
}
const signLinks = (r) => (canSignStep(stepOf(r)) ? [`<a class="link" onclick="reqSignDialog('${r.id}')">${stepOf(r).key === "recv" && !stepOf(r).approve ? "Receive" : stepOf(r).agree || stepOf(r).approve ? "Decide" : "Confirm"}</a>`, `<a class="link" onclick="reqReturnDialog('${r.id}')">Return</a>`] : []);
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
  dbrTask(r);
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
const dbTone = (st) => (st.startsWith("Waiting") ? "amber" : { Assigned: "blue", Done: "green", Returned: "amber", Rejected: "red", Cancelled: "gray" }[st] || "");
function dbRequestTable(list, empty) {
  const rows = [...list].sort((a, b) => DBR_DONE.includes(a.status) - DBR_DONE.includes(b.status) || (a.requestedOn < b.requestedOn ? 1 : -1)).map((r) => {
    const late = !DBR_DONE.includes(r.status) && r.status !== "Returned" && (r.due || r.neededBy) && (r.due || r.neededBy) < today();
    const acts = signLinks(r);
    if (r.status === "Assigned" && canDbWork()) acts.push(`<a class="link" onclick="dbDoneDialog('${r.id}')">Record result</a>`);
    if (r.status === "Returned" && canRequest() && isRequester()) acts.push(`<a class="link" onclick="requestDialog('DBR001','${r.id}')">Revise</a>`, `<a class="link danger" onclick="dbCancel('${r.id}')">Cancel</a>`);
    acts.push(`<a class="link" onclick="printRequest('${r.id}')">Print</a>`);
    return [
      `<span class="stack">${formTag("DBR001")}<small class="en">${r.id.replace("DBR001-", "")}</small></span>`,
      `<span class="stack">${ticketRef(r.ticket)}<small class="en">${esc(r.version)}</small></span>`,
      `<span class="stack"><b>${esc(r.type)} · ${esc(r.env)}</b>${r.priority ? ` ${prioPill(r.priority)}` : ""}<small class="en iwrap">${esc(r.details)}</small>${r.script ? `<small class="en iwrap muted" title="${esc(r.script)}">${esc(r.script.split("\\").pop())}</small>` : ""}</span>`,
      `<span class="stack">${esc(r.requestedBy)}<small class="en">${shortDate(r.requestedOn)}</small></span>`,
      `${r.due || r.neededBy ? shortDate(r.due || r.neededBy) : "—"}${late ? " " + pill("Late", "red") : ""}`,
      r.officer ? esc(r.officer) : '<span class="muted">—</span>',
      `<span class="stack">${pill(r.status, dbTone(r.status))}${r.status === "Done" ? `<small class="en iwrap">${shortDate(r.doneOn)} · ${esc(r.result)}</small>` : /Returned|Rejected/.test(r.status) ? `<small class="en iwrap">${r.returnedBy ? `By the ${esc(r.returnedBy)}: ` : ""}${esc(r.reason)}</small>` : ""}${r.at || r.status === "Assigned" ? confirmChain(r) : ""}</span>`,
      acts.join(" · "),
    ];
  });
  return `<div class="wrapcells">${sampleRows([["Form", "Ticket", "Request", "Requested", "Needed by", "Officer", "Status", ""], ...rows], empty)}</div>`;
}
// Database → DB Requests tab.
function dbRequestsTab() {
  const open = db.dbRequests.filter((r) => !DBR_DONE.includes(r.status));
  return head("DB Requests", "") + exportPanel("DB requests (DBR001)",
    `<p class="muted">Sent by Development (DBR001) to create or update the data structure, run a script, fix data, or create a database or user. The R&D Chief confirms it and the PM approves it; a DB officer reviews and receives it, the DB deputy chief agrees or disagrees, and the DB Chief approves it with a priority and assigns an officer, who records the result. ${open.length} open.</p>` + searchBox + dbRequestTable(db.dbRequests, "No DB requests yet."));
}

/* ---------- Development → Requests tab: what Development has asked the DB team and QA for ---------- */
const QA_STAGE = {
  draft: "Draft", confirm: "Being signed", returned: "Returned to Development", rejected: "Rejected", forwarded: "Waiting for testers", testing: "Testing", fix: "Fix and retest",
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
const BUILD_STATE = { draft: "requested", returned: "returned", rejected: "rejected", confirm: "signing", forwarded: "in UAT", testing: "in UAT", fix: "fixing", verify: "in UAT", closed: "tested", approved: "deploying", deploying: "deploying", failed: "deploy failed", released: "deployed" };
const buildState = (r) => (r.keptAsTest ? "test build" : r.step === "closed" && r.decision?.outcome === "Not approved" ? "not approved" : BUILD_STATE[r.step] || r.step);
const buildChip = (r) => `<a class="bchip ${isBeta(r) ? "beta" : "final"} ${r.step === "released" ? "done" : ""}" onclick="openQaRequest('${r.id}')" title="${esc(r.id)} · ${esc(qaStage(r))}">${buildName(r)}<small>${buildState(r)}</small></a>`;
const buildChips = (version) => { const b = buildsOf(version); return b.length ? `<span class="bchips">${b.map(buildChip).join("")}</span>` : '<span class="muted">No QA request yet</span>'; };
// The version select in the request dialog says which beta this will be.
function betaHint(f) {
  const v = f.version.value.trim(), done = finalRequestOf(v), n = nextBetaNo(v), betas = buildsOf(v).filter(isBeta).map(betaName);
  f.querySelector(".betahint").innerHTML = done ? `The final release request ${done.id} is already sent for this version, so no more betas.` : `${betas.length ? `So far: ${betas.join(", ")}. ` : ""}A beta now would be <b>Beta ${n}</b>; the release request is the final one for the whole version.`;
}
const qaStage = (r) => (r.step === "confirm" && stepOf(r) ? signWait(stepOf(r)) : r.step === "closed" && r.decision?.outcome === "Not approved" ? "Not approved for production" : r.step === "closed" && r.keptAsTest ? "Beta tested · kept as test build" : r.step === "closed" && isBeta(r) && !r.decision ? "Beta tested · deploy or keep as test?" : r.step === "released" && isBeta(r) ? "Released (beta)" : r.step === "closed" && r.decision?.outcome === "Not approved" ? "UAT closed · production not approved" : QA_STAGE[r.step]);
function qaRequestTable(list, empty) {
  const order = ["returned", "confirm", "forwarded", "testing", "fix", "verify", "closed", "approved", "deploying", "failed", "released"];
  const rows = [...list].sort((a, b) => order.indexOf(a.step) - order.indexOf(b.step)).map((r) => [
    `<span class="stack"><span>${formTag(r.form)}${betaTag(r)}</span><small class="en">${r.id.replace(/^FQA0\d-/, "")}</small></span>`,
    `<span class="stack">${ticketRef(r.ticket)}<small class="en">${esc(r.version)}</small></span>`,
    `<span class="stack">${r.items.filter((i) => i.inScope).length} item${r.items.filter((i) => i.inScope).length === 1 ? "" : "s"}<small class="en iwrap">${r.items.filter((i) => i.inScope).map((i) => esc(i.name)).slice(0, 3).join(" · ")}</small></span>`,
    `<span class="stack">${esc(r.requestedBy)}<small class="en">${shortDate(r.requestedOn)}</small></span>`,
    r.neededBy ? shortDate(r.neededBy) : "—",
    `<span class="stack">${status(qaStage(r))}${r.step === "confirm" ? confirmChain(r) : ""}${r.report ? `<a class="link" onclick="openQaRequest('${r.id}')">${r.report.id}</a>` : ""}</span>`,
    `<a class="link" onclick="openQaRequest('${r.id}')">Open</a>`,
  ]);
  return `<div class="wrapcells">${sampleRows([["Form", "Ticket", "What to test", "Requested", "Needed by", "Stage", ""], ...rows], empty)}</div>`;
}
// Development → Requests (user, 19 Dec 2026): pick the kind first (QA or DB), each with its colour and counts, then its list.
const qaReqOpen = (r) => !["released", "rejected"].includes(r.step) && !r.keptAsTest && !(r.step === "closed" && r.decision?.outcome === "Not approved");
const qaReqMine = (r) => (r.step === "confirm" && canSignStep(stepOf(r))) || (r.step === "returned" && canRequest() && isRequester());
const dbReqOpen = (r) => !DBR_DONE.includes(r.status);
const dbReqMine = (r) => canSignStep(stepOf(r)) || (r.status === "Assigned" && canDbWork()) || (r.status === "Returned" && canRequest() && isRequester());
const REQ_KINDS = {
  QA: { cls: "qa", code: "FQA03 · FQA04", title: "QA requests", what: "Ask QA to test a beta, the final release, or a small update (spelling, labels, numbers). QA answers with the RQA05.",
    list: () => db.qaRequests, open: qaReqOpen, mine: qaReqMine, table: qaRequestTable,
    route: "R&D deputy chief → PM → R&D Chief → Deputy Director → QA Leader",
    add: () => `${button("＋ FQA03 release or beta", "requestDialog('FQA03')", true)} ${button("＋ FQA04 small update", "requestDialog('FQA04')")}` },
  DB: { cls: "db", code: "DBR001", title: "DB requests", what: "Ask the DB team to change the structure, run a script, fix data, or create a database or user.",
    list: () => db.dbRequests, open: dbReqOpen, mine: dbReqMine, table: dbRequestTable,
    route: "R&D Chief → PM → DB officer → DB deputy chief → DB Chief",
    add: () => button("＋ DBR001 DB request", "requestDialog('DBR001')", true) },
};
const REQ_SHOWS = ["Needs you", "Open", "Finished", "All"];
function devRequestsTab() {
  const f = (ui.devReq ||= { kind: "QA", show: "Open" });
  const k = REQ_KINDS[f.kind] || REQ_KINDS.QA, all = k.list();
  const pick = { "Needs you": k.mine, Open: k.open, Finished: (r) => !k.open(r), All: () => true };
  const n = (kind, fn) => REQ_KINDS[kind].list().filter(fn).length;
  const card = (key) => {
    const x = REQ_KINDS[key], mine = n(key, x.mine);
    return `<button type="button" class="reqkind ${x.cls} ${key === f.kind ? "active" : ""}" aria-pressed="${key === f.kind}" onclick="ui.devReq.kind='${key}';go(currentPage)">
      <span class="rkcode">${x.code}</span><b>${x.title}</b><small>${x.what}</small>
      <span class="rknums"><span><b>${n(key, x.open)}</b> open</span>${mine ? `<span class="mine"><b>${mine}</b> need${mine === 1 ? "s" : ""} you</span>` : ""}<span><b>${x.list().length}</b> in all</span></span></button>`;
  };
  const shows = REQ_SHOWS.map((name) => `<button type="button" class="btn small ghost ${name === f.show ? "on" : ""}" aria-pressed="${name === f.show}" onclick="ui.devReq.show='${name}';go(currentPage)">${name} <span class="cnt">${all.filter(pick[name]).length}</span></button>`).join("");
  const rows = all.filter(pick[f.show] || pick.Open);
  const empty = f.show === "Needs you" ? `Nothing waits for you in ${k.title}.` : `No ${k.title} here.`;
  const add = canRequest() && isRequester() ? k.add() : "";
  return head("Requests", "") + `<div class="reqkinds">${card("QA")}${card("DB")}</div>` +
    `<section class="panel reqpanel ${k.cls}"><div class="panelhead"><h3>${k.title} <span class="rkcode">${k.code}</span></h3><div>${add} ${exportButton}</div></div>
      <p class="muted reqroute">Signed in the PMS: ${k.route}.</p>
      <div class="filters reqshow">${shows}<input placeholder="Search ${k.title}…" oninput="searchRows(this)"></div>
      ${k.table(rows, empty)}</section>`;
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
    `<p class="muted">Sent by Development. The R&D deputy chief confirms it, the PM reviews it, the R&D Chief confirms it and the Deputy Director approves it to QA; the QA Leader reviews it and approves it, or rejects it back to the PM (who sends it back to QA or returns it to Development). Then testers are assigned. Closing the testing produces the result report (RQA05). The PM then records the UAT decision, the PM's approval and the Director's approval for production. ${open} not released yet.</p>` +
    searchBox + qaRequestTable(db.qaRequests, "No QA requests yet."));
}

/* ---------- RQA05: QA's result report, produced when the testing closes ---------- */
function makeRqa05(paper) {
  const items = qa.items.filter((i) => i.inScope);
  qa.report = { id: qa.id.replace(/^FQA0\d/, "RQA05"), beta: isBeta(qa), on: today(), by: ROLES[role], items: items.map((i) => ({ id: i.id, name: i.name, desc: i.desc || "", ...(i.feature ? { feature: i.feature, tasks: i.tasks } : {}), tester: i.tester, attempts: [...i.attempts], result: i.result })), ...(paper ? { paper } : {}) };
  const t = findTicket(qa.ticket);
  db.documents.push({ id: newReference("documents"), type: "QA Result Report (RQA05)", title: `${qa.report.id} · ${qa.version}`, code: "", unit: "Quality Assurance", ticket: qa.ticket, version: qa.version, updatedOn: today(), status: "Collected", collectedOn: today(), link: `DICT-PMS ${qa.report.id}` });
  if (t) addHistory(t.id, `${qa.report.id} issued`, `QA result report for ${qa.id}${isBeta(qa) ? " (beta build)" : ""}: all ${items.length} items passed`);
}
function rqa05Panel(r) {
  if (!r.report) return "";
  const p = r.report, retests = p.items.filter((i) => i.attempts.length > 1).length;
  return `<section class="panel report"><div class="panelhead"><h3>${formTag("RQA05")} Result report · ${esc(p.id)}${betaTag(r)}</h3><div>${r.step === "closed" && !r.decision?.outcome && canIssueRqa05() ? button("Edit report", "rqa05Dialog()") + " " : ""}${button("Print RQA05", `printRqa05('${r.id}')`)}</div></div>
    <dl class="pteam"><dt>Request</dt><dd>${esc(r.id)} · ${FORMS[r.form]}</dd><dt>Ticket</dt><dd>${ticketRef(r.ticket)} · ${esc(r.version)}</dd><dt>Build</dt><dd>${isBeta(r) ? `Beta: part of the version's scope${r.missing ? `. Not included: ${esc(r.missing)}` : ""}` : "Release: the whole version"}</dd><dt>UAT reference</dt><dd>${esc(r.ref)}</dd><dt>Issued</dt><dd>${shortDate(p.on)} by ${esc(p.by)}</dd><dt>Testing</dt><dd>${(() => { const x = rqa05Of(r); return `Led by ${esc(x.lead || "—")}, ${shortDate(x.from)} to ${shortDate(x.to)}. ${x.tx.total} transactions: ${x.tx.pass} passed${SEVERITIES.filter(([k]) => x.tx[k]).map(([k, en]) => `, ${x.tx[k]} ${en.toLowerCase()} bug${x.tx[k] > 1 ? "s" : ""}`).join("")}. Assessment: ${esc(x.grade)}.`; })()}</dd>
    <dt>Result</dt><dd>All ${p.items.length} items passed${retests ? `; ${retests} needed a retest` : " on the first attempt"}. ${p.beta ? "Beta result: part of the version's scope. It goes to production only if management approves deploying this beta." : "Ready for production approval."}</dd></dl>` +
    sampleRows([["Item", "Feature / Task", "Tester", "Attempts", "Final result"], ...p.items.map((i) => [esc(i.id), esc(i.name) + itemSub(i) + (i.desc ? `<small class="en">${esc(i.desc)}</small>` : ""), esc(i.tester || "—"), esc(i.attempts.join(", ") || "—"), status(i.result)])]) + `</section>`;
}

/* ---------- DBR001 ↔ the Database team and its task (user, 19 Dec 2026) ---------- */
// The DB Chief's approval is also the Database team's pick-up for the request, so the chief decides once: the team is
// added to the ticket (or picked up, or reopened) with the officer in the crew, and the request gets one Database task
// owned by the officer. Recording the result closes the task; finishing the task on the board asks for the result.
const DB_UNIT = "Database Management";
const dbrPlace = (r) => { const v = db.versions.find((x) => vName(x) === r.version); return { project: v ? v.project : projectRecordOf(r.version)?.name || "", version: v?.version || "" }; };
const dbrTaskOf = (r) => db.tasks.find((k) => k.dbRequest === r.id);
function dbrTask(r) {
  if (!r.ticket || !r.officer || !["Assigned", "Done"].includes(r.status)) return null;
  let k = dbrTaskOf(r);
  if (!k) {
    k = { id: newReference("tasks"), unit: DB_UNIT, ticket: r.ticket, project: dbrPlace(r).project, version: r.version, title: `${r.id} · ${r.type} on ${r.env}: ${r.details}`, owner: r.officer, assignedOn: r.assignedOn || today(), start: "", due: r.due || r.neededBy || "", status: "Not Started", finishedOn: "", label: "", dbRequest: r.id };
    db.tasks.push(k);
  }
  if (k.owner !== r.officer) k.owner = r.officer;
  if (r.status === "Done" && k.status !== "Done") Object.assign(k, { status: "Done", start: k.start || r.assignedOn || r.doneOn, finishedOn: r.doneOn || today() });
  return k;
}
// The crew a DBR001 lands on: the Database crew of the request's project, else the team's people on the ticket.
function dbCrewOf(r) {
  const a = findTicket(r.ticket)?.assign?.find((x) => x.team === DB_UNIT);
  if (!a || ["Waiting", "Open"].includes(a.status)) return [];
  const { project, version } = dbrPlace(r), c = (a.crews || []).find((x) => x.project === project && (!x.version || !version || x.version === version));
  const who = c || a;
  return [...new Set([who.leader, who.colead, ...(who.members || [])].join(",").split(",").map((x) => x.trim()).filter(Boolean))];
}
function dbOfficerSelect(r) {
  const all = staffOf(DB_UNIT).map((o) => o.name), crew = dbCrewOf(r).filter((n) => all.includes(n)), rest = all.filter((n) => !crew.includes(n)), pick = r.officer || crew[0] || r.confirms?.recv?.by;
  const opt = (n) => `<option ${n === pick ? "selected" : ""}>${esc(n)}</option>`;
  return `<select name="officer">${crew.length ? `<optgroup label="On this project's Database crew">${crew.map(opt).join("")}</optgroup><optgroup label="Other DB officers">${rest.map(opt).join("")}</optgroup>` : all.map(opt).join("")}</select>`;
}
function dbrLink(r, quiet = false) {
  const t = findTicket(r.ticket);
  if (!t || !r.officer) return;
  t.assign ||= [];
  const { project, version } = dbrPlace(r), solo = { leader: r.officer, colead: "", members: [], main: "" };
  const done = r.status === "Done", state = done ? "Done" : "Assigned", stamp = done ? { doneOn: r.doneOn || today() } : { doneOn: "" };
  let a = t.assign.find((x) => x.team === DB_UNIT), what = "";
  if (!a) {
    a = { team: DB_UNIT, status: state, ...solo, ...stamp, ...(project ? { crews: [{ project, version, ...solo, status: state, ...stamp }] } : {}), byRequest: r.id };
    t.assign.push(a);
    what = `${DB_UNIT} added by ${r.id}`;
  } else if (["Waiting", "Open"].includes(a.status)) {
    Object.assign(a, { status: state, ...solo, ...stamp }, project ? { crews: [{ project, version, ...solo, status: state, ...stamp }] } : {});
    what = `${DB_UNIT}: picked up with ${r.id}`;
  } else {
    const c = project && (a.crews || []).find((x) => x.project === project && (!x.version || !version || x.version === version));
    const into = (x) => { const people = [x.leader, x.colead, ...(x.members || [])].join(",").split(",").map((y) => y.trim()); if (!people.includes(r.officer)) (x.members ||= []).push(r.officer); };
    if (project && a.crews?.length && !c) a.crews.push({ project, version, ...solo, status: state, ...stamp });
    else if (c) { into(c); if (!done && c.status === "Done") Object.assign(c, { status: "Assigned", doneOn: "" }); }
    into(a);
    if (!done && a.status === "Done") { Object.assign(a, { status: "Assigned", doneOn: "" }); what = `${DB_UNIT} reopened by ${r.id}`; }
    syncCrews(a);
  }
  if (["Approved", "Not started"].includes(t.status) && a.status !== "Waiting") t.status = "In Progress";
  dbrTask(r);
  if (!quiet) addHistory(t.id, what || `${DB_UNIT}: ${r.id} assigned`, `${r.officer} · due ${shortDate(r.due)} · task ${dbrTaskOf(r)?.id || ""}`);
}
// A DBR001's task moved to Done (board, list, edit): record the request's result first; the task closes with it.
function dbrTaskDone(k, old) {
  const r = k.dbRequest && db.dbRequests.find((x) => x.id === k.dbRequest);
  if (!r || k.status !== "Done" || old === "Done" || r.status !== "Assigned") return false;
  k.status = old || "Not Started";
  setTimeout(() => (canDbWork() ? dbDoneDialog(r.id) : alert(`${k.id} finishes with ${r.id}: the DB team records the request's result, which closes the task.`)), 0);
  return true;
}
