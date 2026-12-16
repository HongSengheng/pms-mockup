// Interactive workflow screens from the upgrade proposal (sections 3.4, 6, 7, 9, 11, 12, 13.2).
// All data is fictional and held in memory: reloading the page resets it.

// Management, then each bureau: its chief, then each of its teams' leader and member (see TEAM_ROLE_KEYS).
const ROLES = {
  admin: "PMS Administrator",
  director: "Director",
  deputy: "Deputy Director",
  pm: "Project Manager",
  coord: "Project Coordinator",
  ...Object.fromEntries(Object.entries({ rdchief: "R&D Chief", dbchief: "DB Chief", qachief: "QA Chief", itibchief: "ITIB Chief", itschief: "ITSB Chief", mmchief: "Media Chief", trnchief: "Training Chief" })
    .flatMap(([chief, label]) => [[chief, label], ...Object.values(TEAM_ROLE_KEYS).filter((t) => t[3] === CHIEF_BUREAU[chief]).flatMap(([lead, mem, short]) => [[lead, `${short} Leader`], [mem, `${short} Member`]])])),
};
let role = "admin"; // The administrator sees every menu and can run every step.

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const val = (id) => document.getElementById(id).value.trim();
const now = () => new Date().toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
const PHASE_OF_GROUP = { "Work Queue": "queue", "Initiation & Planning": "plan", Execution: "exec", "Release & Handover": "release" };
// The page title sits under a folder tab naming its menu group (e.g. "Execution").
const fileTab = () => {
  const group = (LABELS[currentPage] || "").split(" / ");
  return group.length > 1 ? `<span class="filetab ph-${PHASE_OF_GROUP[group[0]] || "control"}">${group[0]}</span>` : "";
};
const head = (title, desc) => `<div class="head"><div>${fileTab()}<h1>${title}</h1><p>${desc}</p></div></div>`;
const panel = (title, body) => `<section class="panel"><h3>${title}</h3>${body}</section>`;
const options = (list, selected) => list.map((x) => `<option ${x === selected ? "selected" : ""}>${x}</option>`).join("");
const button = (label, call, primary) => `<button class="btn ${primary ? "primary" : ""}" onclick="${call}">${label}</button>`;
// Shows the controls only to the permitted role; others see who has to act.
const only = (allowed, html) =>
  role === "admin" || [].concat(allowed).includes(role)
    ? html
    : `<span class="muted">Waiting for ${[].concat(allowed).map((r) => ROLES[r]).join(" or ")} (switch role at the top right).</span>`;
const tone = (s) =>
  /Pass|Success|Released|Closed|Approved|Completed|Verified|Forwarded|^Done$/.test(s) ? "green"
  : /Fail|Blocked|Rejected/.test(s) ? "red"
  : /Pending|Returned|Retest|Delayed|Awaiting|Unstable/.test(s) ? "amber"
  : /Not |Draft/.test(s) ? "gray"
  : /Progress|Testing|Deploying|Submitted|Running|Review/.test(s) ? "blue" : "";
const status = (s) => pill(s, tone(s));

/* ---------- QA requests (FQA03 / FQA04), UAT and production release (section 9) ---------- */
// One record per request, raised by Development and confirmed by the Dev Leader, R&D Chief and PM (see requests.js).
// `qa` is the request open on screen.
// step: leader, chief, review (the PM), returned, forwarded, testing, verify, fix, closed, approved, deploying, released, failed
const qaItem = (id, name, tester, result, attempts = [], verified = false, remark = "") => ({ id, name, inScope: true, tester, result, remark, attempts, verified });
db.qaRequests ||= [
  { id: "FQA03-2026-027", form: "FQA03", build: "Release", ticket: "UP-012", version: "Tax on Income - ToI e-Filing v1.3.4", requestedBy: "Officer A", requestedOn: "2026-12-08", neededBy: "2026-12-09", note: "Hotfix: please test today", step: "released", ref: "IDS-UAT-0415",
    decision: { outcome: "Approved", by: "IT Director", on: "2026-12-09", ref: "Telegram 9 Dec 14:05", note: "", recordedBy: "Project Manager", recordedOn: "2026-12-09" }, approvalDoc: "", failReason: "",
    items: [qaItem("I-01", "Officer sign-in", "QA Tester A", "Pass", ["#1 Pass"], true), qaItem("I-02", "Session timeout after 30 minutes", "QA Tester A", "Pass", ["#1 Pass"], true)],
    report: { id: "RQA05-2026-027", on: "2026-12-09", by: "QA Chief / Leader", items: [{ id: "I-01", name: "Officer sign-in", tester: "QA Tester A", attempts: ["#1 Pass"], result: "Pass" }, { id: "I-02", name: "Session timeout after 30 minutes", tester: "QA Tester A", attempts: ["#1 Pass"], result: "Pass" }] },
    log: [["9 Dec 2026, 18:00", "ITIB Deployment Team", "Production deployment released"], ["9 Dec 2026, 14:10", "Project Manager", "Recorded management decision: Approved by IT Director on 9 Dec · Telegram 9 Dec 14:05"], ["9 Dec 2026, 11:00", "QA Chief / Leader", "Verified all Pass and closed UAT. RQA05-2026-027 issued"], ["8 Dec 2026, 17:40", "Project Manager", "Forwarded to QA"], ["8 Dec 2026, 17:20", "Developer Leader", "Submitted FQA03 to the PM Team. UAT reference: IDS-UAT-0415"]] },
  { id: "FQA03-2026-024", form: "FQA03", build: "Release", ticket: "", version: "Receiving Payment System v1.2", requestedBy: "Officer A", requestedOn: "2026-11-18", neededBy: "2026-11-25", note: "Receipt layout and bank reconciliation report", step: "released", ref: "IDS-UAT-0398",
    decision: { outcome: "Approved", by: "IT Director", on: "2026-11-26", ref: "DT 2026/1187", note: "", recordedBy: "Project Manager", recordedOn: "2026-11-26" }, approvalDoc: "", failReason: "",
    items: [qaItem("I-01", "Printed receipt layout", "QA Tester B", "Pass", ["#1 Pass"], true), qaItem("I-02", "Bank reconciliation report", "QA Tester B", "Pass", ["#1 Fail", "#2 Pass"], true)],
    report: { id: "RQA05-2026-024", on: "2026-11-25", by: "QA Chief / Leader", items: [{ id: "I-01", name: "Printed receipt layout", tester: "QA Tester B", attempts: ["#1 Pass"], result: "Pass" }, { id: "I-02", name: "Bank reconciliation report", tester: "QA Tester B", attempts: ["#1 Fail", "#2 Pass"], result: "Pass" }] },
    log: [["27 Nov 2026, 17:30", "ITIB Deployment Team", "Production deployment released"], ["26 Nov 2026, 10:15", "Project Manager", "Recorded management decision: Approved by IT Director on 26 Nov · DT 2026/1187"], ["25 Nov 2026, 16:00", "QA Chief / Leader", "Verified all Pass and closed UAT. RQA05-2026-024 issued"], ["19 Nov 2026, 09:00", "Project Manager", "Forwarded to QA"], ["18 Nov 2026, 15:00", "Developer Leader", "Submitted FQA03 to the PM Team. UAT reference: IDS-UAT-0398"]] },
  { id: "FQA03-2026-031", form: "FQA03", build: "Release", ticket: "AP-031", version: "Human Resource System v1.0.0", requestedBy: "Officer A", requestedOn: "2026-12-05", neededBy: "2026-12-18", note: "Payroll inputs need the test data from DBR001-2026-015", step: "testing", ref: "IDS-UAT-0412", decision: null, approvalDoc: "", failReason: "",
    items: [qaItem("I-01", "Staff records: add and edit", "QA Tester A", "Pass", ["#1 Pass"], true), qaItem("I-02", "Leave requests and balance", "QA Tester A", "Retest Required", ["#1 Fail"], false, ""), qaItem("I-03", "Payroll inputs", "QA Tester B", "Not Tested")],
    log: [["14 Dec 2026, 08:20", "Developer Leader", "Fix rolled out to UAT again: IDS-UAT-0419"], ["11 Dec 2026, 16:00", "QA Chief / Leader", "Verified results; fix and retest needed for I-02 (defect D-14)"], ["7 Dec 2026, 09:00", "QA Chief / Leader", "Testers assigned; UAT testing started"], ["6 Dec 2026, 10:00", "Project Manager", "Forwarded to QA"], ["5 Dec 2026, 15:30", "Developer Leader", "Submitted FQA03 to the PM Team. UAT reference: IDS-UAT-0412"]] },
  { id: "FQA03-2026-029", form: "FQA03", build: "Beta", betaNo: 1, keptAsTest: "2026-12-09", missing: "Export to Excel, admin report screens", ticket: "AP-026", version: "Tax on Income - ToI e-Filing v1.3.3", requestedBy: "Officer A", requestedOn: "2026-12-03", neededBy: "2026-12-08", note: "Early look at the new report totals", step: "closed", ref: "IDS-UAT-0409", decision: null, approvalDoc: "", failReason: "",
    items: [qaItem("I-01", "Monthly report totals", "QA Tester A", "Pass", ["#1 Fail", "#2 Pass"], true), qaItem("I-02", "Report filters by tax office", "QA Tester B", "Pass", ["#1 Pass"], true)],
    report: { id: "RQA05-2026-029", beta: true, on: "2026-12-08", by: "QA Chief / Leader", items: [{ id: "I-01", name: "Monthly report totals", tester: "QA Tester A", attempts: ["#1 Fail", "#2 Pass"], result: "Pass" }, { id: "I-02", name: "Report filters by tax office", tester: "QA Tester B", attempts: ["#1 Pass"], result: "Pass" }] },
    log: [["9 Dec 2026, 09:00", "Project Manager", "Kept the beta as a test build: no deployment"], ["8 Dec 2026, 16:30", "QA Chief / Leader", "Verified all Pass and closed UAT. RQA05-2026-029 issued for the beta build"], ["4 Dec 2026, 09:00", "Project Manager", "Forwarded to QA"], ["3 Dec 2026, 15:00", "Developer Leader", "Submitted FQA03 (beta build) to the PM Team. UAT reference: IDS-UAT-0409"]] },
  // Beta 2 of the same version: more of the scope, in UAT now. The final release request comes when Development is done.
  { id: "FQA03-2026-030", form: "FQA03", build: "Beta", betaNo: 2, missing: "Admin report screens", ticket: "AP-026", version: "Tax on Income - ToI e-Filing v1.3.3", requestedBy: "Officer A", requestedOn: "2026-12-10", neededBy: "2026-12-16", note: "Adds Export to Excel since Beta 1", step: "testing", ref: "IDS-UAT-0415", decision: null, approvalDoc: "", failReason: "",
    items: [qaItem("I-01", "Export to Excel", "QA Tester A", "Pass", ["#1 Pass"]), qaItem("I-02", "Monthly report totals (regression)", "QA Tester B", "Not Tested")],
    log: [["11 Dec 2026, 09:30", "QA Leader", "Testers assigned; UAT testing started"], ["10 Dec 2026, 16:00", "Project Manager", "Forwarded to QA"], ["10 Dec 2026, 11:00", "Dev Leader", "Submitted FQA03 (Beta 2) to the PM Team. UAT reference: IDS-UAT-0415"]] },
  { id: "FQA04-2026-033", form: "FQA04", build: "Release", ticket: "AP-026", version: "Tax on Income - ToI e-Filing v1.3.3", requestedBy: "Officer A", requestedOn: "2026-12-13", neededBy: "2026-12-17", note: "Label changes only, no logic", step: "chief", confirms: { leader: { by: "Officer A", on: "2026-12-13" } }, ref: "IDS-UAT-0420", decision: null, approvalDoc: "", failReason: "",
    items: [qaItem("I-01", "Spelling of the report filter labels (KH)", "", "Not Tested"), qaItem("I-02", "Export button caption", "", "Not Tested")],
    log: [["13 Dec 2026, 10:15", "Developer Leader", "Submitted FQA04 for confirmation (next: R&D Chief). UAT reference: IDS-UAT-0420"]] },
];
let qa = db.qaRequests[0];
const scope = () => qa.items.filter((i) => i.inScope);

function qaMove(step, message) {
  if (step !== qa.step) addHistory(qa.ticket, `${qa.id}: ${QA_STAGE[step] || step}`, message);
  qa.step = step;
  qa.log.unshift([now(), ROLES[role], esc(message)]);
  go("qarequest");
}
function qaSubmit() {
  const ref = val("qaRef");
  const picked = qa.items.filter((i) => document.getElementById("pick-" + i.id).checked);
  if (!ref || !picked.length) return alert("Select at least one item and enter the UAT deployment reference.");
  qa.items.forEach((i) => (i.inScope = picked.includes(i)));
  qa.ref = ref;
  const first = startConfirms(qa, ROLES[role]);
  qaMove(first.qa, `${qa.step === "returned" ? "Resubmitted" : "Submitted"} QA Request for confirmation (next: ${first.label})`);
}
// The Dev Leader, then the R&D Chief, then the PM confirm the request; the PM's confirmation forwards it to QA.
function qaConfirm() {
  const i = QA_CONFIRM_STEPS.indexOf(qa.step), c = CONFIRMERS[i], next = CONFIRMERS[i + 1];
  if (!canConfirm(c)) return;
  stampConfirm(qa, c);
  logAdmin(`Confirmed ${qa.id} as ${c.label}`, currentPage);
  qaMove(next ? next.qa : "forwarded", next ? `Confirmed by the ${c.label}; sent to the ${next.label}` : "Confirmed by the PM and forwarded to QA");
}
function qaReturn() {
  const note = val("qaNote"), c = CONFIRMERS[QA_CONFIRM_STEPS.indexOf(qa.step)];
  if (!note) return alert("Enter a comment for Development.");
  qa.note = note;
  qa.returnedBy = c?.label || "";
  qaMove("returned", `Returned to Development by the ${c?.label || "reviewer"}: ${note}`);
}
function qaResult(index, result) {
  const item = qa.items[index];
  const remark = val("remark-" + item.id);
  if (result === "Fail" && !remark) return alert("A failed item needs a remark or defect reference.");
  item.result = result;
  item.remark = remark;
  qaMove("testing", `${item.id} recorded as ${result}${remark ? " – " + remark : ""}`);
}
function qaSendForVerification() {
  if (scope().some((i) => !/^(Pass|Fail)$/.test(i.result))) return alert("Record a result for every item first.");
  qaMove("verify", "Results sent for QA Leader verification");
}
function qaVerify() {
  scope().forEach((i) => {
    if (i.verified) return;
    i.attempts.push(`#${i.attempts.length + 1} ${i.result}`);
    i.verified = i.result === "Pass";
  });
  const failed = scope().filter((i) => i.result === "Fail");
  if (failed.length) return qaMove("fix", "Verified results; fix and retest needed for " + failed.map((i) => i.id).join(", "));
  makeRqa05();
  qaMove("closed", `Verified all Pass and closed UAT. ${qa.report.id} issued${isBeta(qa) ? " for the beta build; deploy it or keep it as a test build" : "; waiting for management's production approval"}`);
}
function qaRetest() {
  const ref = val("qaRef");
  if (!ref) return alert("Enter the new UAT rollout reference.");
  qa.ref = ref;
  scope().filter((i) => i.result === "Fail").forEach((i) => Object.assign(i, { result: "Retest Required", remark: "" }));
  qaMove("testing", "Fix rolled out to UAT again: " + ref);
}
// A beta that will not be deployed: the PM closes it as a test build.
function qaKeepBeta() {
  if (!confirm(`Keep ${qa.id} as a test build? It will not be deployed.`)) return;
  qa.keptAsTest = today();
  addHistory(qa.ticket, `${qa.id}: kept as a test build`, "Beta tested; not deployed");
  qa.log.unshift([now(), ROLES[role], "Kept the beta as a test build: no deployment"]);
  logAdmin(`${qa.id} kept as a test build`, currentPage);
}
// Management approves the production release outside the system (the Secretary announces it on Telegram); the PM records it.
function qaDecide(form) {
  const outcome = form.outcome.value, on = form.on.value, note = form.note.value.trim();
  if (!on || on > today()) return alert("Enter the date management decided. It cannot be in the future.");
  if (outcome !== "Approved" && !note) return alert("Give the reason management gave.");
  qa.decision = { outcome, by: form.by.value, on, ref: form.ref.value.trim(), note, recordedBy: ROLES[role], recordedOn: today() };
  const line = `${outcome} by ${qa.decision.by} on ${shortDate(on)}${qa.decision.ref ? " · " + qa.decision.ref : ""}${note ? " — " + note : ""}`;
  logAdmin(`Recorded production decision for ${qa.id}: ${line}`, currentPage);
  qaMove(outcome === "Approved" ? "approved" : "closed", "Recorded management decision: " + line);
}
const qaDecisionText = () => qa.decision ? `${esc(qa.decision.by)}, ${shortDate(qa.decision.on)}${qa.decision.ref ? " · " + esc(qa.decision.ref) : ""}` : "";
function qaUpload() {
  const file = document.getElementById("approvalFile").files[0];
  if (!file) return alert("Choose the approval document.");
  qa.approvalDoc = file.name;
  qaMove(qa.step, "Uploaded approval document: " + file.name);
}
function qaDeployFail() {
  const reason = val("failReason");
  if (!reason) return alert("Enter the failure reason.");
  qa.failReason = reason;
  qaMove("failed", "Production deployment failed: " + reason);
}

function qaActions() {
  const refField = (label) => `<div class="field"><label>${label}</label><input id="qaRef" placeholder="e.g. IDS-UAT-0412"></div>`;
  switch (qa.step) {
    case "draft":
    case "returned":
      return only(["devlead", "devmember"],
        (qa.step === "returned" ? `<div class="notice">${qa.returnedBy ? `${esc(qa.returnedBy)}'s` : "Returned with this"} comment: ${esc(qa.note)}</div>` : "") +
        `<div class="checklist">${qa.items.map((i) => `<label class="check"><input type="checkbox" id="pick-${i.id}" ${i.inScope ? "checked" : ""}> ${i.id} ${i.name}${i.desc ? `<small class="en">${esc(i.desc)}</small>` : ""}</label>`).join("")}</div><br>` +
        refField("UAT deployment reference (Infrastructure Deployment System)") +
        button(qa.step === "returned" ? "Resubmit for confirmation" : "Submit for confirmation", "qaSubmit()", true));
    case "leader":
    case "chief":
    case "review": {
      const c = CONFIRMERS[QA_CONFIRM_STEPS.indexOf(qa.step)];
      return `<p>${confirmChain(qa)}</p>` + only(c.roles, `<div class="field"><label>Comment (required to return)</label><textarea id="qaNote" rows="2"></textarea></div>${button(c.key === "pm" ? "Confirm and forward to QA" : `Confirm as ${c.label}`, "qaConfirm()", true)} ${button("Return to Development", "qaReturn()")}`);
    }
    case "forwarded":
      return only(["qalead", "qachief"],
        scope().map((i) => `<div class="field"><label>Tester for ${i.id} ${i.name}</label><select onchange="qa.items[${qa.items.indexOf(i)}].tester=this.value">${options(officers.filter((o) => o.active && officerTeam(o) === "Quality Assurance" && ["Team Leader", "Team Member"].includes(o.access)).map((o) => o.name), i.tester)}</select></div>`).join("") +
        button("Assign testers and start UAT", "qaMove('testing','Testers assigned; UAT testing started')", true));
    case "testing":
      return only(["tester", "qalead"], `<p class="muted">Record Pass or Fail for each item in the table above, then send the results.</p>${button("Send for verification", "qaSendForVerification()", true)}`);
    case "verify":
      return only(["qalead", "qachief"], button("Verify results", "qaVerify()", true));
    case "fix":
      return only("devlead", refField("New UAT rollout reference after the fix") + button("Record rollout and request retest", "qaRetest()", true));
    case "closed":
      if (isBeta(qa) && qa.keptAsTest) return `<div class="notice">Kept as a test build on ${shortDate(qa.keptAsTest)}: not deployed. The Development Leader sends a release request (FQA03) when the whole scope is ready.</div>`;
      return (isBeta(qa) ? `<div class="notice">Beta build: part of the version's scope. Deploy it only if management approves deploying this beta; otherwise keep it as a test build.</div>` +
        (allowed("decide") ? `<p>${button("Keep as test build (no deployment)", "qaKeepBeta()")}</p>` : "") : "") +(qa.decision?.outcome === "Not approved" ? `<div class="notice">Management did not approve the release (${qaDecisionText()}): ${esc(qa.decision.note)}</div>` : "") +
        (allowed("decide") ? `<form class="recform" onsubmit="event.preventDefault();qaDecide(this)" onchange="this.note.required=this.outcome.value!=='Approved'">
        <p class="muted">Management approves the production release (the Secretary announces it on Telegram). Record what they decided and the date they decided it.</p>
        <div class="formgrid"><div class="field wide"><label>Outcome <b class="req">*</b></label><div class="chips">${["Approved", "Not approved"].map((v, i) => `<label class="chip"><input type="radio" name="outcome" value="${v}" ${i ? "" : "checked"}><span>${v}</span></label>`).join("")}</div></div>
        <div class="field"><label>Decided by <b class="req">*</b></label><select name="by">${MANAGEMENT.map((m) => `<option>${m}</option>`).join("")}</select></div>
        <div class="field"><label>Date of the decision <b class="req">*</b></label><input type="date" name="on" required max="${today()}" value="${today()}"></div>
        <div class="field wide"><label>Reference <em>optional</em></label><input name="ref" placeholder="Telegram message 14 Dec 09:12 · DT 2026/1201"></div>
        <div class="field wide"><label>Reason or note <em>required if not approved</em></label><textarea name="note" rows="2"></textarea></div></div>
        <button class="btn primary">Record decision</button></form>` : `<p class="muted">Waiting for the PM to record management's decision.</p>`);
    case "approved":
      return only(["deploy", "deplead"], button("Start production deployment", "qaMove('deploying','Production deployment started')", true));
    case "deploying":
      return only(["deploy", "deplead"], `<div class="field"><label>Failure reason (required if failed)</label><input id="failReason"></div>${button("Mark Released", "qaMove('released','Production deployment released')", true)} ${button("Mark Failed", "qaDeployFail()")}`);
    case "released":
      return `<b>${status("Released")} This release is complete.</b>`;
    case "failed":
      return `<div class="notice">Deployment failed: ${esc(qa.failReason)}</div>` + only(["deploy", "deplead"], button("Retry deployment", "qaMove('deploying','Production deployment retried')", true));
  }
}

function qaPage() {
  if (!ui.qaOpen || !db.qaRequests.some((r) => r.id === ui.qaOpen)) return qaRequestsList();
  qa = db.qaRequests.find((r) => r.id === ui.qaOpen);
  const stages = [qa.form, "Dev Leader", "R&D Chief", "PM", "UAT Testing", "QA Verification", "UAT Closed · RQA05", ...(qa.keptAsTest ? [] : ["Mgmt Approval", "Production"])];
  const at = { draft: 0, returned: 0, leader: 1, chief: 2, review: 3, forwarded: 4, testing: 4, fix: 4, verify: 5, closed: 7, approved: 8, deploying: 8, failed: 8, released: 9 }[qa.step];
  const requestStatus = { draft: "Draft", leader: "Waiting for Dev Leader", chief: "Waiting for R&D Chief", review: "Waiting for PM", returned: "Returned to Development" }[qa.step] || "Forwarded to QA";
  const uat = { forwarded: "Awaiting QA", testing: "Testing In Progress", fix: "Retest Required", verify: "Awaiting QA Leader Verification" }[qa.step] || (at >= 7 ? "UAT Closed" : "Not Started");
  const prod = qa.keptAsTest ? "Not deployed (test build)" : { closed: qa.decision?.outcome === "Not approved" ? "Not approved" : "Pending Approval from Management", approved: "Approved", deploying: "Deploying", released: "Released", failed: "Failed" }[qa.step] || "Not Started";
  // Unverified results are visible to QA only.
  const qaSide = ["admin", "tester", "qalead", "qachief"].includes(role);
  const rows = scope().map((i) => {
    const visible = qaSide || i.verified || !["testing", "verify"].includes(qa.step);
    const canTest = qa.step === "testing" && ["admin", "tester", "qalead"].includes(role) && !i.verified;
    const i_ = qa.items.indexOf(i);
    return [i.id, esc(i.name) + (i.desc ? `<small class="en">${esc(i.desc)}</small>` : ""), i.tester, visible ? status(i.result) : status("Pending Verification"), i.attempts.join(", ") || "—",
      canTest ? `<input id="remark-${i.id}" placeholder="Remark / defect ref" value="${esc(i.remark)}"> ${button("Pass", `qaResult(${i_},'Pass')`)} ${button("Fail", `qaResult(${i_},'Fail')`)}` : visible ? esc(i.remark) || "—" : "—"];
  });
  const upload = ["approved", "deploying", "released", "failed"].includes(qa.step)
    ? panel("Official approval document", qa.approvalDoc ? `Attached: <b>${esc(qa.approvalDoc)}</b>` : only("pm", `<div class="field"><input type="file" id="approvalFile"></div>${button("Upload document", "qaUpload()")}`))
    : "";
  return head(`${qa.id} · ${esc(qa.version)}`, "") +
    `<div class="filters"><a class="link" onclick="closeQaRequest()">← All QA requests</a> <span>${formTag(qa.form)} <b>${esc(qa.id)}</b>${betaTag(qa)} · ${FORMS[qa.form]} for ${ticketRef(qa.ticket)} · ${esc(qa.version)} · requested by ${esc(qa.requestedBy)} on ${shortDate(qa.requestedOn)}${qa.neededBy ? ", needed by " + shortDate(qa.neededBy) : ""}</span></div>` +
    (isBeta(qa) ? `<p class="muted">Beta build: part of the version's scope.${qa.missing ? " Not in this build yet: " + esc(qa.missing) + "." : ""}</p>` : "") +
    (qa.note ? `<p class="muted">Note to QA: ${esc(qa.note)}</p>` : "") +
    `<section class="panel"><div class="stage">${stages.map((s, n) => `<span class="${n < at ? "done" : n === at ? "current" : ""}">${s}</span>`).join("")}</div></section>` +
    `<div class="cards">${metric("QA Request", status(requestStatus), qa.ref ? "UAT ref: " + esc(qa.ref) : "Not submitted")}${metric("UAT Testing", status(uat), scope().length + " items in scope")}${metric("Production", status(prod), qa.decision ? qaDecisionText() : "Executed by ITIB")}${metric("Your role", ROLES[role], "Change at the top right")}</div>` +
    panel("Scope under test", sampleRows([["Item", "Feature / Task", "Tester", "Result", "Verified attempts", "Remark"], ...rows])) +
    rqa05Panel(qa) + panel("Next action", qaActions()) + upload +
    panel("Audit history", qa.log.length ? sampleRows([["Time", "User role", "Action"], ...qa.log]) : `<div class="empty">No activity yet.</div>`);
}

/* ---------- Jenkins Build & Deploy to DEV (section 11) ---------- */
const builds = [["#245", "v1.0.0", "release/1.0.0", status("Success"), status("Success"), "06 Dec 2026, 16:30"]];
function runBuild() {
  const [build, deploy] = { "Build and deploy succeed": ["Success", "Success"], "Deployment fails": ["Success", "Failed"], "Build fails": ["Failed", "Not Attempted"] }[val("outcome")];
  builds.unshift(["#" + (245 + builds.length), val("buildVersion"), val("branch"), status(build), status(deploy), now()]);
  go("jenkins");
}
function jenkinsPage() {
  return head("Jenkins Build &amp; Deploy · Human Resource System", "Repository hrs-backend is already linked. Target environment: DEV only.") +
    panel("Build &amp; Deploy to DEV", only("devlead", `<div class="formgrid"><div class="field"><label>Project version</label><select id="buildVersion">${options(["v1.0.0", "v1.0.1"])}</select></div><div class="field"><label>GitLab branch / tag</label><select id="branch">${options(["release/1.0.0", "develop", "tag v1.0.0"])}</select></div><div class="field"><label>Environment</label><input value="DEV" disabled></div><div class="field"><label>Simulated result (mockup only)</label><select id="outcome">${options(["Build and deploy succeed", "Deployment fails", "Build fails"])}</select></div></div>${button("Build &amp; Deploy", "runBuild()", true)}`)) +
    panel("Execution history", sampleRows([["Build", "Version", "Branch / Tag", "Build result", "DEV deployment", "Time"], ...builds]));
}


/* ---------- Management reports (section 12.2): worked out from the data in the system ---------- */
// Each report is [what it shows, header, rows]. GitLab activity is the only one still sample data (not connected in the mockup).
const versionLinkCell = (v) => `<a class="link" onclick="openVersion('${v.id}')">${esc(vName(v))}</a>`;
const daysText = (n) => (n === null ? "—" : n > 0 ? `<span class="late">+${n} days</span>` : n < 0 ? `${n} days` : "On plan");
const REPORTS = {
  "Portfolio & Delivery": () => ["Every version: where it is, against the target management approved in its charter.",
    ["Version", "Status", "Health", "Target", "Progress", "Where it is"],
    db.versions.map((v) => {
      const p = db.projects.find((x) => x.name === v.project), c = charterFor(v), base = baselineOf(c), now = planTarget(v) || v.target || "", w = whereIs(v);
      const approved = base && c.baselineTarget ? `<small class="en">Approved ${shortDate(c.baselineTarget)} · ${daysText(dayDiff(c.baselineTarget, now || c.baselineTarget))}</small>` : '<small class="en muted">No approved charter</small>';
      return [`${versionLinkCell(v)}<small class="en" title="Project manager">${esc(p?.managers || "No PM")}</small>`, show("status", v.status), p ? healthCell(p) : "—", `${now ? shortDate(now) : "—"}${approved}`, `${versionProgress(v).pct}%<small class="en">${esc(versionProgress(v).how)}</small>`, w ? `<span class="iwrap">${w.note}</span>` : "Signed off"];
    })],
  "Backlog & Action Plan": () => ["Every Action Plan and Unplanned ticket, most urgent first, with its teams.",
    ["Ticket", "Title", "Priority", "Decision", "Teams", "Status"],
    [...db.actions, ...db.unplanned].sort((a, b) => prioRank(a.priority) - prioRank(b.priority)).map((t) => [`<a class="link" onclick="traceReference('${t.id}')">${t.id}</a>`, `<span class="kh">${esc(t.title)}</span>${t.titleEn ? `<small class="en">${esc(t.titleEn)}</small>` : ""}`, t.priority ? prioChip(t.priority) : "—",
      show("status", t.decision || (isApproved(t) ? "Approved" : "Pending")) + (t.decisionOn ? `<small class="en">${shortDate(t.decisionOn)}${t.decidedBy ? " · " + esc(t.decidedBy) : ""}</small>` : ""), teamsCell(t), show("status", t.status)])],
  "SDLC Bottlenecks": () => ["SDLC activities that are blocked, delayed or past their due date, in running versions.",
    ["Version", "Activity", "Bureau", "Due", "Status", "Late by"],
    db.versions.filter((v) => v.status !== "Closed" && workflows[v.id]).flatMap((v) => workflows[v.id].filter((a) => a.on).map((a) => ({ v, a, st: statusOf(a, v) }))
      .filter(({ a, st }) => st !== "Completed" && (/Blocked|Delayed/.test(st) || (a.due && a.due < today())))
      .map(({ v, a, st }) => [versionLinkCell(v), info(a.key)[1], info(a.key)[2], a.due ? shortDate(a.due) : "—", status(st), a.due && a.due < today() ? `<span class="late">${dayDiff(a.due, today())} days</span>` : "—"]))],
  "Risks & Exceptions": () => ["Open risks, overdue tasks and health warnings the data shows.",
    ["Project / Version", "Exception", "Severity", "Owner", "Source"],
    [...db.risks.filter((r) => r.status !== "Closed").map((r) => [esc(r.version), esc(r.title), show("severity", r.severity), esc(r.owner || "—"), "Risk " + esc(r.id)]),
      ...db.tasks.filter(isOverdue).map((k) => [esc(k.version || k.project || "—"), `Overdue task: ${esc(k.title)} (due ${shortDate(k.due)})`, pill("Overdue", "red"), esc(k.owner || "—"), "Task " + esc(k.id)]),
      ...db.projects.filter((p) => healthJudged(p) && ["On Track", "Not Assessed"].includes(p.health)).flatMap((p) => healthSigns(p).filter((x) => /past its target/.test(x)).map((x) => [esc(p.name), x, pill("Check health", "amber"), esc(p.managers || "—"), "Health check"]))]],
  "Approvals & Signatures": () => ["What is waiting for management: decisions to record and signatures (PM → Deputy Director → Director).",
    ["Reference", "What", "Waiting for", "Since"],
    [...db.unplanned.filter((u) => /Pending Director|Deferred/.test(u.decision)).map((u) => [u.id, `Decision on ${esc(u.titleEn || u.title)}`, "Management decision", u.requestedOn ? shortDate(u.requestedOn) : "—"]),
      ...db.actions.filter((a) => a.status === "Draft").map((a) => [a.id, `Approval of ${esc(a.titleEn || a.title)}`, "Management decision", "—"]),
      ...db.charters.filter((c) => nextSigner(c)).map((c) => [`<a class="link" onclick="openCharter('${c.id}')">${c.id}</a>`, `Charter for ${esc(c.version)}`, nextSigner(c).label + (nextSigner(c).key === "pm" ? " (to finish and sign)" : ""), Object.values(signsOf(c)).map((g) => g.on).sort().pop() ? shortDate(Object.values(signsOf(c)).map((g) => g.on).sort().pop()) : "—"]),
      ...db.signoffs.filter((x) => nextSigner(x)).map((x) => [`<a class="link" onclick="openSignoff('${x.id}')">${x.id}</a>`, `Sign-off of ${esc(x.version)}`, nextSigner(x).label + (nextSigner(x).key === "pm" && signoffCheck(x).notDone.length ? " (tickets not completed)" : ""), Object.values(signsOf(x)).map((g) => g.on).sort().pop() ? shortDate(Object.values(signsOf(x)).map((g) => g.on).sort().pop()) : "—"]),
      ...db.qaRequests.filter((r) => r.step === "closed" && !r.keptAsTest && r.decision?.outcome !== "Not approved").map((r) => [`<a class="link" onclick="openQaRequest('${r.id}')">${r.id}</a>`, `Production release of ${esc(r.version)} (${buildName(r)})`, "Management decision", r.report?.on ? shortDate(r.report.on) : "—"])]],
  "QA & Releases": () => ["Every build sent to QA: Beta 1, Beta 2 … then the final release, with its result report.",
    ["Version", "Build", "Request", "Requested", "Stage", "Result report"],
    db.versions.flatMap((v) => buildsOf(vName(v)).map((r) => [versionLinkCell(v), buildName(r), `<a class="link" onclick="openQaRequest('${r.id}')">${r.id}</a>`, shortDate(r.requestedOn), status(qaStage(r)), r.report?.id || "—"]))],
  "Jenkins Build & DEV": () => ["DEV builds run from Build & Deploy (Jenkins).", ["Build", "Version", "Branch / Tag", "Build result", "DEV deployment", "Time"], builds],
  "GitLab Activity": () => ["Sample data: the GitLab integration is not connected in this mockup.", ["Project", "Repository", "Commits", "Branches", "Open MRs", "Pending review"],
    [["Human Resource System", "hrs-backend", 55, 4, 2, 1], ["Tax on Income - ToI e-Filing", "toi-efiling-backend", 80, 6, 3, 2], ["Tax Certificate Management System", "tcms-backend", 35, 3, 1, 0]]],
};
let report = Object.keys(REPORTS)[0];
function showReport(index) {
  report = Object.keys(REPORTS)[index];
  go("managementreport");
}
const managementSummary = pages.managementreport;

/* ---------- Role-based workspace (section 13.2) ---------- */
const FOCUS = {
  pm: ["Cross-bureau dependencies, approvals and exceptions.", ["sdlc", "qarequest"]],
  devlead: ["DEV rollout, UAT rollout and QA requests.", ["jenkins", "qarequest"]],
  qalead: ["Incoming QA requests, tester assignment and verification.", ["qarequest"]],
  tester: ["Features assigned to you for UAT.", ["qarequest"]],
  deploy: ["Production handovers waiting for approval or deployment.", ["qarequest"]],
  rdchief: ["Business Analyst and Development pick-ups, reviews and your bureau's timesheets.", ["ba", "dev", "timesheet"]],
  dbchief: ["DB tickets and DB requests (DBR001) to assign, and your bureau's timesheets.", ["db", "timesheet"]],
  itibchief: ["Security Assurance and Deployment pick-ups and reviews, and your bureau's timesheets.", ["security", "deployment", "timesheet"]],
  itschief: ["Instruction pick-ups and reviews, and your bureau's timesheets.", ["instruction", "timesheet"]],
  mmchief: ["Media pick-ups and reviews, and your bureau's timesheets.", ["media", "timesheet"]],
  trnchief: ["Training pick-ups and reviews, and your bureau's timesheets.", ["training", "timesheet"]],
  qachief: ["QA pick-ups and reviews, QA requests, and your bureau's timesheets.", ["qarequest", "timesheet"]],
  coord: ["Tickets, projects and documents you help the PM keep up to date.", ["sdlc", "timesheet"]],
  director: ["Portfolio delivery, critical risks and decisions required.", ["managementreport"]],
  deputy: ["Portfolio delivery, critical risks and decisions required.", ["managementreport"]],
};
// Team leaders and members without their own entry: their team's menu and their time.
const focusOf = (r) => {
  if (FOCUS[r]) return FOCUS[r];
  const team = teamOfRole(r), page = TEAM_MENU[team];
  if (!page) return ["Your work.", ["timesheet"]];
  return isLeader(r) ? [`${team} work: start your team's tickets, review them and finish them.`, [page, "timesheet"]] : [`Your ${team} tasks and time.`, [page, "timesheet"]];
};
const LINKS = { qa: "Quality Assurance", ba: "Business Analyst", dev: "Development", db: "Database", security: "Security Assurance", deployment: "Deployment", instruction: "Instruction", media: "Media", training: "Training", sdlc: "SDLC Overview", qarequest: "QA Request & UAT", jenkins: "Jenkins Build & Deploy", timesheet: "Timesheet", managementreport: "Management Reports" };
const departmentDashboard = pages.dashboard;

Object.assign(pages, {
  qarequest: qaPage,
  jenkins: jenkinsPage,
  timesheet: () => timesheetMain(),
  dashboard: () => `<div class="continuity"><b>${ROLES[role]} workspace:</b> ${focusOf(role)[0]} ${focusOf(role)[1].map((k) => `<a class="link" onclick="go('${k}')">${LINKS[k]}</a>`).join(" · ")}</div>` + departmentDashboard(),
  managementreport: () => managementSummary() +
    `<div class="tabs">${Object.keys(REPORTS).map((name, i) => `<button class="${name === report ? "active" : ""}" onclick="showReport(${i})">${name}</button>`).join("")}</div>` +
    (() => { const [about, header, rows] = REPORTS[report](); return exportPanel(`${report} (${rows.length})`, `<p class="muted">${about}</p><div class="wrapcells">${sampleRows([header, ...rows], "Nothing to report.")}</div>`); })(),
});
