// Interactive workflow screens from the upgrade proposal (sections 3.4, 6, 7, 9, 11, 12, 13.2).
// All data is fictional and held in memory: reloading the page resets it.

const ROLES = {
  admin: "PMS Administrator",
  pm: "Project Manager",
  devlead: "Developer Leader",
  qalead: "QA Chief / Leader",
  tester: "QA Tester",
  deploy: "ITIB Deployment Team",
  chief: "Bureau Chief",
  member: "Team Member",
  director: "IT Director",
};
let role = "admin"; // The administrator sees every menu and can run every step.

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const val = (id) => document.getElementById(id).value.trim();
const now = () => new Date().toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
const head = (title, desc) => `<div class="head"><div><h1>${title}</h1><p>${desc}</p></div></div>`;
const panel = (title, body) => `<section class="panel"><h3>${title}</h3>${body}</section>`;
const options = (list, selected) => list.map((x) => `<option ${x === selected ? "selected" : ""}>${x}</option>`).join("");
const button = (label, call, primary) => `<button class="btn ${primary ? "primary" : ""}" onclick="${call}">${label}</button>`;
// Shows the controls only to the permitted role; others see who has to act.
const only = (allowed, html) =>
  role === "admin" || [].concat(allowed).includes(role)
    ? html
    : `<span class="muted">Waiting for ${[].concat(allowed).map((r) => ROLES[r]).join(" or ")} (switch role at the top right).</span>`;
const tone = (s) =>
  /Pass|Success|Released|Closed|Approved|Completed|Verified|Forwarded/.test(s) ? "green"
  : /Fail|Blocked|Rejected/.test(s) ? "red"
  : /Pending|Returned|Retest|Delayed|Awaiting|Unstable/.test(s) ? "amber"
  : /Not |Draft/.test(s) ? "gray" : "";
const status = (s) => pill(s, tone(s));

/* ---------- QA Request, UAT and production release (section 9) ---------- */
const qa = {
  step: "draft", // draft, review, returned, forwarded, testing, verify, fix, closed, approved, deploying, released, failed
  ref: "", note: "", telegram: "", approvalDoc: "", failReason: "",
  items: [
    { id: "F-001", name: "User Login", inScope: true, tester: "QA Tester A", result: "Not Tested", remark: "", attempts: [] },
    { id: "F-002", name: "User Profile", inScope: true, tester: "QA Tester A", result: "Not Tested", remark: "", attempts: [] },
    { id: "T-015", name: "Export Report", inScope: true, tester: "QA Tester B", result: "Not Tested", remark: "", attempts: [] },
  ],
  log: [],
};
const scope = () => qa.items.filter((i) => i.inScope);

function qaMove(step, message) {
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
  qaMove("review", (qa.step === "returned" ? "Resubmitted" : "Submitted") + " QA Request to PM Team");
}
function qaReturn() {
  const note = val("qaNote");
  if (!note) return alert("Enter a comment for the Developer Leader.");
  qa.note = note;
  qaMove("returned", "Returned to Developer Leader: " + note);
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
  qaMove("closed", "Verified all Pass and closed UAT. Production task sent to ITIB, pending management approval");
}
function qaRetest() {
  const ref = val("qaRef");
  if (!ref) return alert("Enter the new UAT rollout reference.");
  qa.ref = ref;
  scope().filter((i) => i.result === "Fail").forEach((i) => Object.assign(i, { result: "Retest Required", remark: "" }));
  qaMove("testing", "Fix rolled out to UAT again: " + ref);
}
function qaApprove() {
  qa.telegram = val("telegram");
  qaMove("approved", "Recorded Management approval. Telegram reference: " + (qa.telegram || "not available"));
}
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
      return only("devlead",
        (qa.step === "returned" ? `<div class="notice">PM Team comment: ${esc(qa.note)}</div>` : "") +
        `<div class="checklist">${qa.items.map((i) => `<label class="check"><input type="checkbox" id="pick-${i.id}" ${i.inScope ? "checked" : ""}> ${i.id} ${i.name}</label>`).join("")}</div><br>` +
        refField("UAT deployment reference (Infrastructure Deployment System)") +
        button(qa.step === "returned" ? "Resubmit for PM Review" : "Submit to PM Team", "qaSubmit()", true));
    case "review":
      return only("pm", `<div class="field"><label>Comment (required to return)</label><textarea id="qaNote" rows="2"></textarea></div>${button("Forward to QA", "qaMove('forwarded','Forwarded to QA')", true)} ${button("Return to Developer Leader", "qaReturn()")}`);
    case "forwarded":
      return only("qalead",
        scope().map((i) => `<div class="field"><label>Tester for ${i.id} ${i.name}</label><select onchange="qa.items[${qa.items.indexOf(i)}].tester=this.value">${options(["QA Tester A", "QA Tester B"], i.tester)}</select></div>`).join("") +
        button("Assign testers and start UAT", "qaMove('testing','Testers assigned; UAT testing started')", true));
    case "testing":
      return only("tester", `<p class="muted">Record Pass or Fail for each item in the table above, then send the results.</p>${button("Send for verification", "qaSendForVerification()", true)}`);
    case "verify":
      return only("qalead", button("Verify results", "qaVerify()", true));
    case "fix":
      return only("devlead", refField("New UAT rollout reference after the fix") + button("Record rollout and request retest", "qaRetest()", true));
    case "closed":
      return only("pm", `<div class="notice">Management grants the approval (announced by the Secretary on Telegram). The PM only records it here.</div><div class="field"><label>Telegram confirmation reference / time (if available)</label><input id="telegram"></div>${button("Record Management Approved", "qaApprove()", true)}`);
    case "approved":
      return only("deploy", button("Start production deployment", "qaMove('deploying','Production deployment started')", true));
    case "deploying":
      return only("deploy", `<div class="field"><label>Failure reason (required if failed)</label><input id="failReason"></div>${button("Mark Released", "qaMove('released','Production deployment released')", true)} ${button("Mark Failed", "qaDeployFail()")}`);
    case "released":
      return `<b>${status("Released")} This release is complete.</b>`;
    case "failed":
      return `<div class="notice">Deployment failed: ${esc(qa.failReason)}</div>` + only("deploy", button("Retry deployment", "qaMove('deploying','Production deployment retried')", true));
  }
}

function qaPage() {
  const stages = ["QA Request", "PM Review", "UAT Testing", "QA Verification", "UAT Closed", "Mgmt Approval", "Production"];
  const at = { draft: 0, returned: 0, review: 1, forwarded: 2, testing: 2, fix: 2, verify: 3, closed: 5, approved: 6, deploying: 6, failed: 6, released: 7 }[qa.step];
  const requestStatus = { draft: "Draft", review: "Under PM Review", returned: "Returned to Developer Leader" }[qa.step] || "Forwarded to QA";
  const uat = { forwarded: "Awaiting QA", testing: "Testing In Progress", fix: "Retest Required", verify: "Awaiting QA Leader Verification" }[qa.step] || (at >= 5 ? "UAT Closed" : "Not Started");
  const prod = { closed: "Pending Approval from Management", approved: "Approved", deploying: "Deploying", released: "Released", failed: "Failed" }[qa.step] || "Not Started";
  // Unverified results are visible to QA only.
  const qaSide = ["admin", "tester", "qalead"].includes(role);
  const rows = scope().map((i) => {
    const visible = qaSide || i.verified || !["testing", "verify"].includes(qa.step);
    const canTest = qa.step === "testing" && ["admin", "tester"].includes(role) && !i.verified;
    const i_ = qa.items.indexOf(i);
    return [i.id, i.name, i.tester, visible ? status(i.result) : status("Pending Verification"), i.attempts.join(", ") || "—",
      canTest ? `<input id="remark-${i.id}" placeholder="Remark / defect ref" value="${esc(i.remark)}"> ${button("Pass", `qaResult(${i_},'Pass')`)} ${button("Fail", `qaResult(${i_},'Fail')`)}` : visible ? esc(i.remark) || "—" : "—"];
  });
  const upload = ["approved", "deploying", "released", "failed"].includes(qa.step)
    ? panel("Official approval document", qa.approvalDoc ? `Attached: <b>${esc(qa.approvalDoc)}</b>` : only("pm", `<div class="field"><input type="file" id="approvalFile"></div>${button("Upload document", "qaUpload()")}`))
    : "";
  return head("QA Request &amp; UAT · ABC v1.0.0", "QA-REQ-2026-001: from UAT rollout to production release.") +
    `<section class="panel"><div class="stage">${stages.map((s, n) => `<span class="${n < at ? "done" : n === at ? "current" : ""}">${s}</span>`).join("")}</div></section>` +
    `<div class="cards">${metric("QA Request", status(requestStatus), qa.ref ? "UAT ref: " + esc(qa.ref) : "Not submitted")}${metric("UAT Testing", status(uat), scope().length + " items in scope")}${metric("Production", status(prod), "Executed by ITIB")}${metric("Your role", ROLES[role], "Change at the top right")}</div>` +
    panel("Scope under test", sampleRows([["Item", "Feature / Task", "Tester", "Result", "Verified attempts", "Remark"], ...rows])) +
    panel("Next action", qaActions()) + upload +
    panel("Audit history", qa.log.length ? sampleRows([["Time", "User role", "Action"], ...qa.log]) : `<div class="empty">No activity yet.</div>`);
}

/* ---------- Configurable SDLC workflow (section 7) ---------- */
const STATUSES = ["Not Required", "Not Started", "In Progress", "Completed", "Delayed", "Blocked"];
const activities = [
  ["BA requirements / UI-UX", "R&DB", "Completed"], ["DB design", "DMB", "Completed"], ["Development", "R&DB", "In Progress"],
  ["DEV rollout", "R&DB Developer Leader", "In Progress"], ["QA testing", "QAB", "Not Started"], ["Security review", "ITIB", "Not Started"],
  ["Training", "TRNB", "Not Started"], ["Training video", "MMB", "Not Required"], ["User instructions", "ITSB", "Not Started"],
  ["Production deployment", "ITIB", "Not Started"],
];
function setActivity(index, value) {
  activities[index][2] = value;
  go("sdlc");
}
function sdlcPage() {
  const applicable = activities.filter((a) => a[2] !== "Not Required");
  const done = applicable.filter((a) => a[2] === "Completed").length;
  const percent = applicable.length ? Math.round((done / applicable.length) * 100) : 0;
  const canEdit = role === "pm" || role === "admin";
  return head("SDLC Workflow · GRS v1.3.3", "The PM selects the activities that apply to this version. Not Required activities do not count towards progress.") +
    `<div class="cards">${metric("Progress", percent + "%", `${done} of ${applicable.length} applicable`)}${metric("Not Required", activities.length - applicable.length, "Excluded")}${metric("Blocked", applicable.filter((a) => a[2] === "Blocked").length, "Needs action")}${metric("Delayed", applicable.filter((a) => a[2] === "Delayed").length, "Needs follow-up")}</div>` +
    panel("Activities", (canEdit ? "" : `<div class="notice">Read only. Switch to Project Manager to configure.</div>`) +
      sampleRows([["Activity", "Responsible", "Status"], ...activities.map((a, i) => [a[0], a[1], canEdit ? `<select onchange="setActivity(${i},this.value)">${options(STATUSES, a[2])}</select>` : status(a[2])])]));
}

/* ---------- Bureau member assignment (section 6) ---------- */
const BUREAUS = ["R&DB", "DMB", "QAB", "TRNB", "MMB", "ITSB", "ITIB"];
const assignments = [["R&DB", "Officer A", "Developer Leader", "Chief A"], ["QAB", "QA Tester A", "Tester", "Chief B"], ["DMB", "Officer C", "DB Officer", "Chief C"]];
let myBureau = "R&DB";
function addAssignment() {
  const name = val("memberName");
  if (!name) return alert("Enter the member name.");
  assignments.push([role === "chief" ? myBureau : val("memberBureau"), esc(name), esc(val("memberDuty")) || "—", ROLES[role]]);
  go("assignment");
}
function assignmentPage() {
  return head("Member Assignment · GRS v1.3.3", "Bureau Chiefs assign members of their own bureau. The PM can assist.") +
    panel("Assigned members", sampleRows([["Bureau", "Member", "Responsibility", "Assigned by"], ...assignments])) +
    panel("Assign a member", only(["chief", "pm"], `<div class="formgrid"><div class="field"><label>Bureau</label><select id="memberBureau" ${role === "chief" ? "disabled" : ""}>${options(BUREAUS, myBureau)}</select></div><div class="field"><label>Member</label><input id="memberName"></div><div class="field"><label>Responsibility</label><input id="memberDuty"></div></div>${button("Assign", "addAssignment()", true)}`));
}

/* ---------- Jenkins Build & Deploy to DEV (section 11) ---------- */
const builds = [["#245", "v1.0.0", "release/1.0.0", status("Success"), status("Success"), "06 Dec 2026, 16:30"]];
function runBuild() {
  const [build, deploy] = { "Build and deploy succeed": ["Success", "Success"], "Deployment fails": ["Success", "Failed"], "Build fails": ["Failed", "Not Attempted"] }[val("outcome")];
  builds.unshift(["#" + (245 + builds.length), val("buildVersion"), val("branch"), status(build), status(deploy), now()]);
  go("jenkins");
}
function jenkinsPage() {
  return head("Jenkins Build &amp; Deploy · ABC", "Repository abc-backend is already linked. Target environment: DEV only.") +
    panel("Build &amp; Deploy to DEV", only("devlead", `<div class="formgrid"><div class="field"><label>Project version</label><select id="buildVersion">${options(["v1.0.0", "v1.0.1"])}</select></div><div class="field"><label>GitLab branch / tag</label><select id="branch">${options(["release/1.0.0", "develop", "tag v1.0.0"])}</select></div><div class="field"><label>Environment</label><input value="DEV" disabled></div><div class="field"><label>Simulated result (mockup only)</label><select id="outcome">${options(["Build and deploy succeed", "Deployment fails", "Build fails"])}</select></div></div>${button("Build &amp; Deploy", "runBuild()", true)}`)) +
    panel("Execution history", sampleRows([["Build", "Version", "Branch / Tag", "Build result", "DEV deployment", "Time"], ...builds]));
}

/* ---------- Timesheet entry and approval (section 3.4) ---------- */
const timesheet = [["10 Dec 2026", "GRS v1.3.3 · API implementation", 6, "Submitted", "Officer A"], ["09 Dec 2026", "GRS v1.3.3 · Code review", 2, "Approved", "Officer A"]];
function addTime() {
  const task = val("timeTask"), hours = Number(val("timeHours"));
  if (!(hours > 0 && hours <= 24)) return alert("Enter hours between 0 and 24.");
  timesheet.unshift([new Date().toLocaleDateString("en-GB", { dateStyle: "medium" }), task, hours, "Submitted", val("timeOfficer")]);
  go("timesheet");
}
function approveTime(index) {
  timesheet[index][3] = "Approved";
  go("timesheet");
}
function timesheetPage() {
  const sum = (s) => timesheet.filter((t) => t[3] === s).reduce((total, t) => total + t[2], 0);
  const approver = ["admin", "pm", "chief"].includes(role);
  return head("Timesheet", "Members confirm their own hours. GitLab activity is a reference only and never counts as hours worked.") +
    `<div class="cards">${metric("Approved", sum("Approved") + "h", "Sample entries")}${metric("Awaiting approval", sum("Submitted") + "h", "PM / leader review")}</div>` +
    panel("Record time", only("member", `<div class="formgrid"><div class="field"><label>Officer</label><select id="timeOfficer">${options(officerNames().map(esc))}</select></div><div class="field"><label>Assigned task</label><select id="timeTask">${options(db.tasks.map((t) => esc(`${t.version} · ${t.title}`)))}</select></div><div class="field"><label>Hours</label><input id="timeHours" type="number" min="0.5" max="24" step="0.5"></div></div>${button("Submit entry", "addTime()", true)}`)) +
    panel("Entries", sampleRows([["Date", "Task", "Hours", "Status", ""], ...timesheet.map((t, i) => [t[0], esc(t[1]), t[2], status(t[3]), approver && t[3] === "Submitted" ? button("Approve", `approveTime(${i})`) : ""])]));
}

/* ---------- Six core management reports (section 12.2) ---------- */
const REPORTS = {
  "Portfolio & Delivery": [["Project", "PM", "Lifecycle", "Health", "Baseline", "Forecast"], ["ABC System", "Dara", "In Progress", status("Green"), "30 Dec 2026", "28 Dec 2026"], ["GRS", "Sokha", "In Progress", pill("Amber", "amber"), "20 Dec 2026", "05 Jan 2027"], ["CTAS", "Vannak", "Completed", pill("Green", "green"), "15 Nov 2026", "14 Nov 2026"]],
  "Backlog & Action Plan": [["Action", "Planned action", "Priority", "Bureau / PM", "Status", "Next step"], ["ACT-026", "Enhance ABC reporting", "High", "R&DB / Dara", "Ready to Start", "Initiate BA"], ["ACT-027", "Review GRS user access", "Medium", "ITSB / Sokha", "In Progress", "Complete assessment"], ["ACT-028", "Improve CTAS data validation", "High", "R&DB / Vannak", pill("Overdue", "red"), "Confirm revised plan"]],
  "SDLC Bottlenecks": [["Project", "Stage", "Team", "Activity", "Status", "Next action"], ["ABC v1.0.0", "Development", "R&DB", "User profile", status("In Progress"), "Continue"], ["ABC v1.0.0", "Database", "DMB", "Data dictionary", status("Blocked"), "BA field confirmation"], ["GRS v1.3.3", "QA", "QAB", "Regression testing", status("Delayed"), "Coordinate fixes"]],
  "Risks & Exceptions": [["ID", "Project", "Exception", "Severity", "Owner", "Decision / action"], ["EX-001", "GRS v1.3.3", "Open regression defects", "High", "R&DB Lead", "Prioritize fixes"], ["EX-002", "ABC v1.0.0", "Database design unconfirmed", "Medium", "DMB Chief", "Confirm fields"], ["EX-003", "CTAS v2.1.0", "Production approval pending", "High", "PM", "Management decision"]],
  "GitLab Activity": [["Project", "Repository", "Commits", "Branches", "Open MRs", "Pending review"], ["ABC", "abc-backend", 55, 4, 2, 1], ["GRS", "grs-backend", 80, 6, 3, 2], ["CTAS", "ctas-backend", 35, 3, 1, 0]],
  "Jenkins Build & DEV": [["Project", "Build", "Build result", "Duration", "DEV deployment"], ["ABC v1.0.0", "#245", status("Success"), "6m 32s", status("Success")], ["GRS v1.3.3", "#188", status("Failed"), "2m 10s", status("Not Attempted")], ["CTAS v2.1.0", "#092", status("Success"), "8m 05s", status("Failed")]],
};
let report = Object.keys(REPORTS)[0];
function showReport(index) {
  report = Object.keys(REPORTS)[index];
  go("managementreport");
}
const managementSummary = pages.managementreport;

/* ---------- Role-based workspace (section 13.2) ---------- */
const FOCUS = {
  pm: ["Cross-bureau dependencies, approvals and exceptions.", ["sdlc", "qarequest", "assignment"]],
  devlead: ["DEV rollout, UAT rollout and QA requests.", ["jenkins", "qarequest"]],
  qalead: ["Incoming QA requests, tester assignment and verification.", ["qarequest"]],
  tester: ["Features assigned to you for UAT.", ["qarequest"]],
  deploy: ["Production handovers waiting for approval or deployment.", ["qarequest"]],
  chief: ["Your bureau's assignments and blocked work.", ["assignment", "timesheet"]],
  member: ["Your tasks and time.", ["timesheet"]],
  director: ["Portfolio delivery, critical risks and decisions required.", ["managementreport"]],
};
const LINKS = { sdlc: "SDLC Workflow", qarequest: "QA Request & UAT", assignment: "Member Assignment", jenkins: "Jenkins Build & Deploy", timesheet: "Timesheet", managementreport: "Management Reports" };
const departmentDashboard = pages.dashboard;

Object.assign(pages, {
  qarequest: qaPage,
  sdlc: sdlcPage,
  assignment: assignmentPage,
  jenkins: jenkinsPage,
  timesheet: timesheetPage,
  dashboard: () => `<div class="continuity"><b>${ROLES[role]} workspace:</b> ${FOCUS[role][0]} ${FOCUS[role][1].map((k) => `<a class="link" onclick="go('${k}')">${LINKS[k]}</a>`).join(" · ")}</div>` + departmentDashboard(),
  managementreport: () => managementSummary() +
    `<div class="tabs">${Object.keys(REPORTS).map((name, i) => `<button class="${name === report ? "active" : ""}" onclick="showReport(${i})">${name}</button>`).join("")}</div>` +
    panel(report, sampleRows(REPORTS[report]) + `<p class="muted">Illustrative data.</p>`),
});
