// Interactive workflow screens from the upgrade proposal (sections 3.4, 6, 7, 9, 11, 12, 13.2).
// All data is fictional and held in memory: reloading the page resets it.

// Management, then each bureau: its chief, then each of its teams' leader and member (see TEAM_ROLE_KEYS).
const ROLES = {
  admin: "PMS Administrator",
  director: "Director",
  deputy: "Deputy Director",
  pm: "Project Manager",
  coord: "Project Coordinator",
  depchief: "Deputy Chief", // a deputy chief who does not lead a team; one who leads has their team's leader role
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
// One record per request, raised by Development and signed by the paper chain (chainOf in requests.js).
// `qa` is the request open on screen.
// step: confirm (being signed: r.at is the signer), returned, rejected, forwarded, testing, verify, fix, closed, approved, deploying, released, failed
const qaItem = (id, name, tester, result, attempts = [], verified = false, remark = "") => ({ id, name, inScope: true, tester, result, remark, attempts, verified });
db.qaRequests ||= [
  { id: "FQA03-2026-027", form: "FQA03", build: "Release", ticket: "UP-012", version: "Tax on Income - ToI e-Filing v1.3.4", requestedBy: "Officer A", requestedOn: "2026-12-08", neededBy: "2026-12-09", note: "Hotfix: please test today", step: "released", ref: "IDS-UAT-0415",
    decision: { outcome: "Approved", by: "IT Director", on: "2026-12-09", ref: "Telegram 9 Dec 14:05", note: "", recordedBy: "Project Manager", recordedOn: "2026-12-09" }, approvalDoc: "", failReason: "",
    items: [qaItem("I-01", "Officer sign-in", "QA Tester A", "Pass", ["#1 Pass"], true), qaItem("I-02", "Session timeout after 30 minutes", "QA Tester A", "Pass", ["#1 Pass"], true)],
    report: { id: "RQA05-2026-027", on: "2026-12-09", by: "QA Chief / Leader", items: [{ id: "I-01", name: "Officer sign-in", tester: "QA Tester A", attempts: ["#1 Pass"], result: "Pass" }, { id: "I-02", name: "Session timeout after 30 minutes", tester: "QA Tester A", attempts: ["#1 Pass"], result: "Pass" }] },
    log: [["9 Dec 2026, 18:00", "ITIB Deployment Team", "Production deployment released"], ["9 Dec 2026, 14:10", "Project Manager", "Recorded management decision: Approved by IT Director on 9 Dec · Telegram 9 Dec 14:05"], ["9 Dec 2026, 11:00", "QA Chief / Leader", "Verified all Pass and closed UAT. RQA05-2026-027 issued"], ["8 Dec 2026, 17:40", "Project Manager", "Forwarded to QA"], ["8 Dec 2026, 17:20", "Developer Leader", "Submitted FQA03 to the PM Team. UAT reference: IDS-UAT-0415"]] },
  { id: "FQA03-2026-024", form: "FQA03", build: "Release", ticket: "AP-040", version: "Receiving Payment System v1.2", requestedBy: "Officer A", requestedOn: "2026-11-18", neededBy: "2026-11-25", note: "Receipt layout and bank reconciliation report", step: "released", ref: "IDS-UAT-0398",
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
  // Beta 3 of the same version, signed by R&D and the PM; the QA Leader has to receive it.
  { id: "FQA03-2026-034", form: "FQA03", build: "Beta", betaNo: 3, missing: "", ticket: "AP-026", version: "Tax on Income - ToI e-Filing v1.3.3", requestedBy: "Officer A", requestedOn: "2026-12-15", neededBy: "2026-12-22", note: "Admin report screens only", step: "confirm", at: "recv", ref: "IDS-UAT-0422", priority: "Normal",
    decision: null, approvalDoc: "", failReason: "", items: [qaItem("I-01", "Admin report screens", "", "Not Tested")],
    log: [["15 Dec 2026, 09:40", "Dev Leader", "Sent FQA03 (Beta 3) for signatures. UAT reference: IDS-UAT-0422"]] },
  { id: "FQA04-2026-033", form: "FQA04", build: "Release", ticket: "AP-026", version: "Tax on Income - ToI e-Filing v1.3.3", requestedBy: "Officer A", requestedOn: "2026-12-13", neededBy: "2026-12-17", note: "Label changes only, no logic", step: "chief", confirms: { leader: { by: "Officer A", on: "2026-12-13" } }, ref: "IDS-UAT-0420", decision: null, approvalDoc: "", failReason: "",
    items: [qaItem("I-01", "Spelling of the report filter labels (KH)", "", "Not Tested"), qaItem("I-02", "Export button caption", "", "Not Tested")],
    log: [["13 Dec 2026, 10:15", "Developer Leader", "Submitted FQA04 for confirmation (next: R&D Chief). UAT reference: IDS-UAT-0420"]] },
];
// Every case of the QA route, added to saved data too. fill / fillWith: as for DB_SAMPLES (requests.js).
const qaSampleReport = (id, on, items, paper) => ({ id, on, by: "QA Chief A", items: items.map((i) => ({ id: i.id, name: i.name, tester: i.tester, attempts: [...i.attempts], result: i.result })), ...(paper ? { paper } : {}) });
// Production approval (user, 19 Dec 2026): the UAT decision, then the PM's approval, then the Director's (recorded by the PM).
const signedRqa05 = (uatOn, dirOn, ref, note = "") => ({ outcome: "Approved", by: "PM, Director", on: dirOn, uat: { by: "Business owner", outcome: "Accepted", on: uatOn, comment: "" }, pm: { by: "Project Manager", outcome: "Approved", on: uatOn, comment: "" }, dir: { by: "Director", outcome: "Approved", on: dirOn, comment: note }, ref, note, recordedBy: "Project Manager", recordedOn: dirOn });
const qaSample = (o) => ({ build: "Release", ticket: "", requestedBy: "Officer A", decision: null, approvalDoc: "", failReason: "", at: "", fill: "", log: [], ...o });
const QA_SAMPLES = (() => {
  const pass = (id, name, tester, attempts = ["#1 Pass"]) => qaItem(id, name, tester, "Pass", attempts, true);
  const i46 = [pass("I-01", "Open the arrears screens for Phnom Penh", "QA Tester A"), pass("I-02", "Add the Phnom Penh office to the notice letters", "QA Tester A", ["#1 Fail", "#2 Pass"]), pass("I-03", "Email to the taxpayer on receipt of the notice", "QA Tester B", ["#1 Fail", "#2 Pass"]), pass("I-04", "Index on the arrears table", "QA Tester B")];
  const i50 = [pass("I-01", "Wording of the payment history labels (KH)", "QA Tester A")];
  const i43 = [pass("I-01", "Admin user list", "QA Tester B"), pass("I-02", "Admin audit log", "QA Tester B")];
  const i45 = [pass("I-01", "Staff records: add and edit", "QA Tester A")];
  const i47 = [pass("I-01", "Footer link captions", "QA Tester A")];
  const i38 = [pass("I-01", "Card payment receipt wording (KH)", "QA Tester B")];
  const i48 = [pass("I-01", "Menu names (KH)", "QA Tester B")];
  const i49 = [pass("I-01", "Online filing", "QA Tester A"), pass("I-02", "Payment", "QA Tester B")];
  return [
    // Waiting for each signer in turn.
    qaSample({ id: "FQA03-2026-035", form: "FQA03", ticket: "AP-039", version: "Tax Certificate Management System v1.7", requestedOn: "2026-12-14", neededBy: "2026-12-24", note: "Certificate PDF with QR code", step: "confirm", at: "dd", fill: "dd", priority: "Urgent", ref: "IDS-UAT-0423",
      items: [qaItem("I-01", "Certificate request form", "", "Not Tested"), qaItem("I-02", "Certificate PDF with QR code", "", "Not Tested")], log: [["14 Dec 2026, 10:00", "Dev Leader", "Sent FQA03 for signatures. UAT reference: IDS-UAT-0423"]] }),
    qaSample({ id: "FQA03-2026-036", form: "FQA03", build: "Beta", betaNo: 2, missing: "", ticket: "AP-038", version: "GDT HomeTax / Cambodia Tax Administration System (Web) v2.1", requestedOn: "2026-12-15", neededBy: "2026-12-23", note: "Profile and payment history screens", step: "confirm", at: "pm", fill: "pm", ref: "IDS-UAT-0424",
      items: [qaItem("I-01", "Profile screen", "", "Not Tested"), qaItem("I-02", "Payment history screen", "", "Not Tested")], log: [["15 Dec 2026, 09:00", "Dev Leader", "Sent FQA03 (Beta 2) for signatures. UAT reference: IDS-UAT-0424"]] }),
    qaSample({ id: "FQA04-2026-037", form: "FQA04", ticket: "UP-012", version: "Tax on Income - ToI e-Filing v1.3.4", requestedOn: "2026-12-15", neededBy: "2026-12-19", note: "Error message wording on the sign-in page", step: "confirm", at: "recv", fill: "recv", ref: "IDS-UAT-0426",
      items: [qaItem("I-01", "Sign-in error message (KH and EN)", "", "Not Tested")], log: [["15 Dec 2026, 14:00", "Dev Leader", "Sent FQA04 for signatures. UAT reference: IDS-UAT-0426"]] }),
    // Returned to Development: by the QA Leader on receipt, and after the Deputy Director rejected it.
    qaSample({ id: "FQA04-2026-039", form: "FQA04", ticket: "AP-039", version: "Tax Certificate Management System v1.7", requestedOn: "2026-12-09", neededBy: "2026-12-12", note: "Certificate title wording", step: "returned", fill: "recv", ref: "IDS-UAT-0417", reason: "The UAT link IDS-UAT-0417 does not open; redeploy and send again", returnedBy: "QA Leader", returnedOn: "2026-12-10",
      items: [qaItem("I-01", "Certificate title (KH)", "", "Not Tested")], log: [["10 Dec 2026, 09:10", "QA Leader", "Returned to Development: the UAT link IDS-UAT-0417 does not open"]] }),
    qaSample({ id: "FQA04-2026-040", form: "FQA04", ticket: "AP-031", version: "Human Resource System v1.0.0", requestedOn: "2026-12-12", neededBy: "2026-12-15", note: "Leave type names", step: "returned", fill: "recv", ref: "IDS-UAT-0418",
      fillWith: { dd: { outcome: "Rejected", comment: "Put it in the release request FQA03-2026-031 instead of a separate update" } }, reason: "Rejected: Put it in the release request FQA03-2026-031 instead of a separate update", returnedBy: "Deputy Director", returnedOn: "2026-12-13",
      items: [qaItem("I-01", "Leave type names (KH)", "", "Not Tested")], log: [["13 Dec 2026, 15:00", "Deputy Director A", "Rejected: put it in FQA03-2026-031"]] }),
    // Rejected by the QA Leader: back with the PM, who sends it back to QA or returns it to Development (19 Dec 2026).
    qaSample({ id: "FQA04-2026-032", form: "FQA04", ticket: "AP-026", version: "Tax on Income - ToI e-Filing v1.3.3", requestedOn: "2026-12-16", neededBy: "2026-12-22", note: "Wording of the report buttons", step: "confirm", at: "pm", fill: "recv", ref: "IDS-UAT-0427",
      fillWith: { recv: { by: "QA Leader", outcome: "Rejected", comment: "The test account on IDS-UAT-0427 has no report rights" } }, qaRejected: { by: "QA Leader", on: "2026-12-18", comment: "The test account on IDS-UAT-0427 has no report rights" },
      items: [qaItem("I-01", "Report button labels (KH)", "", "Not Tested")], log: [["18 Dec 2026, 10:20", "QA Leader", "Rejected, back to the PM: the test account on IDS-UAT-0427 has no report rights"], ["16 Dec 2026, 11:00", "Dev Leader", "Sent FQA04 for signatures. UAT reference: IDS-UAT-0427"]] }),
    // In QA: waiting for testers, fixing, waiting for verification.
    qaSample({ id: "FQA03-2026-041", form: "FQA03", build: "Beta", betaNo: 1, missing: "Profile and payment history screens", ticket: "AP-038", version: "GDT HomeTax / Cambodia Tax Administration System (Web) v2.1", requestedOn: "2026-12-12", neededBy: "2026-12-22", note: "Sign-in and monthly return", step: "forwarded", ref: "IDS-UAT-0420",
      items: [qaItem("I-01", "Taxpayer sign-in", "", "Not Tested"), qaItem("I-02", "File a monthly return", "", "Not Tested")], log: [["16 Dec 2026, 10:00", "QA Leader", "Reviewed and approved; QA assigns the testers"]] }),
    qaSample({ id: "FQA04-2026-042", form: "FQA04", ticket: "AP-040", version: "Receiving Payment System v1.2", requestedOn: "2026-12-08", neededBy: "2026-12-12", note: "Receipt footer wording", step: "fix", ref: "IDS-UAT-0414",
      items: [qaItem("I-01", "Receipt footer (KH)", "QA Tester B", "Fail", ["#1 Fail"], false, "D-22: the footer still shows the old hotline number")],
      log: [["11 Dec 2026, 16:00", "QA Leader A", "Verified results; fix and retest needed for I-01"]] }),
    qaSample({ id: "FQA04-2026-044", form: "FQA04", ticket: "AP-039", version: "Tax Certificate Management System v1.7", requestedOn: "2026-12-10", neededBy: "2026-12-16", note: "Button captions", step: "verify", ref: "IDS-UAT-0419",
      items: [qaItem("I-01", "Print button caption", "QA Tester A", "Pass"), qaItem("I-02", "Cancel button caption", "QA Tester A", "Pass")], log: [["16 Dec 2026, 15:00", "QA Tester A", "Results sent for QA Leader verification"]] }),
    // RQA05 issued: signed on paper by the QA Chief, the Deputy Director and the Director, then recorded by the PM.
    // A beta kept as a test build: the final release of v1.3.4 (FQA03-2026-027) went out with it.
    qaSample({ id: "FQA03-2026-046", form: "FQA03", build: "Beta", betaNo: 1, missing: "Menu names", keptAsTest: "2026-12-09", ticket: "AP-042", version: "Tax on Income - ToI e-Filing v1.3.4", requestedOn: "2026-12-06", neededBy: "2026-12-08", note: "Arrears screens and notices for Phnom Penh", step: "closed", ref: "IDS-UAT-0410", priority: "Emergency", items: i46,
      report: { ...qaSampleReport("RQA05-2026-046", "2026-12-08", i46, { lead: "QA Tester A", from: "2026-12-06", to: "2026-12-08", hours: "", builtOn: "2026-12-05", grade: "Fair", tx: { total: 22, pass: 20, low: 0, minor: 1, major: 1, critical: 0 },
        items: [{ id: "I-01", grade: "Good", comment: "" }, { id: "I-02", grade: "Good", comment: "" }, { id: "I-03", grade: "Fair", comment: "Fixed: the email was not sent after the receipt was recorded" }, { id: "I-04", grade: "Good", comment: "" }] }), beta: true },
      log: [["9 Dec 2026, 09:30", "Project Manager", "Kept the beta as a test build: it goes to production with the v1.3.4 release FQA03-2026-027"], ["8 Dec 2026, 16:00", "QA Chief A", "Verified all Pass and closed UAT. RQA05-2026-046 issued for the beta build"]] }),
    qaSample({ id: "FQA03-2026-045", form: "FQA03", build: "Beta", betaNo: 1, missing: "Payroll inputs", ticket: "AP-031", version: "Human Resource System v1.0.0", requestedOn: "2026-11-20", neededBy: "2026-11-27", note: "Staff records only", step: "closed", ref: "IDS-UAT-0401", items: i45,
      report: { ...qaSampleReport("RQA05-2026-045", "2026-11-27", i45), beta: true }, log: [["27 Nov 2026, 15:00", "QA Chief A", "Verified all Pass and closed UAT. RQA05-2026-045 issued for the beta build"]] }),
    qaSample({ id: "FQA03-2026-043", form: "FQA03", ticket: "AP-041", version: "Tax on Income - ToI e-Filing (Admin) v1.0", requestedOn: "2026-11-10", neededBy: "2026-11-20", note: "Admin screens", step: "closed", ref: "IDS-UAT-0395", items: i43, report: qaSampleReport("RQA05-2026-043", "2026-11-19", i43),
      decision: { outcome: "Not approved", by: "Project Manager", on: "2026-11-21", uat: { by: "Business owner", outcome: "Accepted", on: "2026-11-20", comment: "" }, pm: { by: "Project Manager", outcome: "Not approved", on: "2026-11-21", comment: "The project is on hold; deploy it when it restarts" }, ref: "", note: "The project is on hold; deploy it when it restarts", recordedBy: "Project Manager", recordedOn: "2026-11-21" },
      log: [["21 Nov 2026, 09:00", "Project Manager", "Production approval: the PM did not approve; the project is on hold"], ["20 Nov 2026, 15:00", "Project Manager", "UAT decision recorded: accepted by the Business owner"]] }),
    // Approved, deploying, failed and released.
    qaSample({ id: "FQA04-2026-038", form: "FQA04", ticket: "AP-040", version: "Receiving Payment System v1.2", requestedOn: "2026-12-01", neededBy: "2026-12-05", note: "Receipt wording for card payments", step: "approved", ref: "IDS-UAT-0421", items: i38,
      report: qaSampleReport("RQA05-2026-038", "2026-12-04", i38), decision: signedRqa05("2026-12-08", "2026-12-10", "DT 2026/1288"),
      log: [["10 Dec 2026, 16:00", "Project Manager", "Recorded the signed RQA05-2026-038: approved"]] }),
    qaSample({ id: "FQA04-2026-047", form: "FQA04", ticket: "AP-038", version: "GDT HomeTax / Cambodia Tax Administration System (Web) v2.1", requestedOn: "2026-12-01", neededBy: "2026-12-05", note: "Footer links", step: "failed", ref: "IDS-UAT-0405", items: i47, failReason: "The footer template was missing from the deployment package",
      report: qaSampleReport("RQA05-2026-047", "2026-12-04", i47), decision: signedRqa05("2026-12-08", "2026-12-10", "DT 2026/1290"),
      log: [["11 Dec 2026, 21:00", "ITIB Deployment Team", "Production deployment failed: the footer template was missing from the package"], ["10 Dec 2026, 16:00", "Project Manager", "Recorded the signed RQA05-2026-047: approved"]] }),
    qaSample({ id: "FQA04-2026-048", form: "FQA04", ticket: "AP-042", version: "Tax on Income - ToI e-Filing v1.3.4", requestedOn: "2026-12-10", neededBy: "2026-12-14", note: "Menu names", step: "deploying", ref: "IDS-UAT-0406", items: i48,
      report: qaSampleReport("RQA05-2026-048", "2026-12-12", i48), decision: signedRqa05("2026-12-14", "2026-12-16", "DT 2026/1295"),
      log: [["17 Dec 2026, 08:30", "ITIB Deployment Team", "Production deployment started"]] }),
    qaSample({ id: "FQA03-2026-049", form: "FQA03", ticket: "AP-035", version: "GDT HomeTax / Cambodia Tax Administration System (Web) v2.0", requestedOn: "2026-10-20", neededBy: "2026-10-30", note: "Release v2.0", step: "released", ref: "IDS-UAT-0380", failReason: "The production database migration timed out; rolled back to v1.9",
      items: i49, report: qaSampleReport("RQA05-2026-049", "2026-10-29", i49), decision: signedRqa05("2026-10-30", "2026-11-02", "DT 2026/1150"),
      log: [["20 Nov 2026, 17:00", "ITIB Deployment Team", "Production deployment released on the second try"], ["3 Nov 2026, 22:00", "ITIB Deployment Team", "Production deployment failed: the database migration timed out; rolled back"]] }),
    qaSample({ id: "FQA04-2026-050", form: "FQA04", ticket: "AP-035", version: "GDT HomeTax / Cambodia Tax Administration System (Web) v2.0", requestedOn: "2026-11-21", neededBy: "2026-11-26", note: "Payment history labels", step: "released", ref: "IDS-UAT-0386", items: i50,
      report: qaSampleReport("RQA05-2026-050", "2026-11-24", i50, { lead: "QA Tester A", from: "2026-11-22", to: "2026-11-24", hours: "6", builtOn: "2026-11-21", grade: "Very good", tx: { total: 4, pass: 4, low: 0, minor: 0, major: 0, critical: 0 }, items: [{ id: "I-01", grade: "Very good", comment: "" }] }),
      decision: signedRqa05("2026-11-25", "2026-11-26", "DT 2026/1170", "Deploy after office hours"), log: [["27 Nov 2026, 19:00", "ITIB Deployment Team", "Production deployment released"]] }),
  ];
})();
for (const r of QA_SAMPLES) if (!db.qaRequests.some((x) => x.id === r.id)) db.qaRequests.push(r);
let qa = db.qaRequests[0];
const scope = () => qa.items.filter((i) => i.inScope);

/* ---------- QA tasks from the request's test items ---------- */
// Once the QA Leader approves a request, each item under test (a feature or update, or a loose task) is a QA task on the
// ticket's QA card. The task follows the item: the tester is its owner, a recorded result puts it in progress, a verified
// Pass makes it done. A request returned to Development drops the tasks nobody has started.
const qaApproved = (r) => r.confirms?.recv?.outcome === "Approved";
const qaTaskOf = (r, i) => db.tasks.find((k) => k.qaRequest === r.id && k.qaItem === i.id);
// The QA tasks of one item: the one made from it, and any the team added for it by hand.
const qaItemTasks = (r, i) => db.tasks.filter((k) => k.unit === "Quality Assurance" && (k.qaRequest ? k.qaRequest === r.id && k.qaItem === i.id : k.testFor === `${r.id}|${i.id}`));
const qaTasksLine = (r, i) => { const list = qaItemTasks(r, i); return list.length ? `<small class="en">QA tasks: ${list.map((k) => `${esc(k.id)} ${esc(k.status)}${k.owner ? " · " + esc(k.owner) : ""}`).join("; ")}</small>` : ""; };
function syncQaTasks(r) {
  if (!isQaForm(r) || !r.ticket || !qaApproved(r)) return;
  const back = ["returned", "rejected"].includes(r.step), from = r.confirms.recv.on || today();
  const project = projectRecordOf(r.version)?.name || "", later = (a, b) => (a && b && a > b ? a : b || a || "");
  for (const i of r.items.filter((x) => x.inScope)) {
    let k = qaTaskOf(r, i);
    const status = i.verified && i.result === "Pass" ? "Done" : /^(Pass|Fail|Retest Required)$/.test(i.result) ? "In Progress" : "Not Started";
    if (back && (!k || k.status === "Not Started")) { if (k) db.tasks.splice(db.tasks.indexOf(k), 1); continue; }
    if (!k) {
      k = { id: newReference("tasks"), unit: "Quality Assurance", ticket: r.ticket, project, version: r.version, title: `Test ${i.name} · ${i.id} · ${r.id}`, owner: "", assignedOn: "", start: "", due: later(from, r.neededBy), status: "Not Started", finishedOn: "", label: "UAT", qaRequest: r.id, qaItem: i.id };
      db.tasks.push(k);
    }
    if (i.tester && k.owner !== i.tester) Object.assign(k, { owner: i.tester, assignedOn: k.assignedOn || (r.step === "forwarded" ? today() : from) });
    if (k.due && k.assignedOn > k.due) k.due = k.assignedOn;
    if (status !== k.status) {
      k.status = status;
      if (status !== "Not Started") k.start ||= k.assignedOn || today();
      k.finishedOn = status === "Done" ? r.report?.on || today() : "";
      if (k.finishedOn && k.finishedOn < k.start) k.start = k.finishedOn;
    }
  }
}
function qaMove(step, message) {
  if (step !== qa.step) addHistory(qa.ticket, `${qa.id}: ${QA_STAGE[step] || step}`, message);
  qa.step = step;
  syncQaTasks(qa);
  qa.log.unshift([now(), ROLES[role], esc(message)]);
  const back = ui.backTo; // issued from the QA board: stay there
  ui.backTo = "";
  go(back || "qarequest");
}
// Signing (reqSignDialog) and returning (reqReturnDialog) are in requests.js, shared with DB requests.
// Every item needs a tester; each one becomes the owner of the item's QA task.
function qaStartTesting() {
  const none = scope().filter((i) => !i.tester);
  if (none.length) return alert("Choose a tester for " + none.map((i) => i.id).join(", ") + ".");
  qaMove("testing", "Testers assigned; UAT testing started");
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
  syncQaTasks(qa); // a verified Pass is done
  const failed = scope().filter((i) => i.result === "Fail");
  if (failed.length) return qaMove("fix", "Verified results; fix and retest needed for " + failed.map((i) => i.id).join(", "));
  rqa05Dialog(); // QA completes the result report; issuing it closes UAT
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
// Production approval (user, 19 Dec 2026), after the RQA05 is issued, in three steps:
//   1. UAT decision: did the users accept the UAT? The PM records it with the date and who decided.
//   2. PM approval for production: the PM approves or not, in the system.
//   3. Director approval: signed on paper; the PM records the decision and the date.
// It goes to production only when all three say yes. A "no" at any step stops it there, with the reason.
const PROD_STAGES = [
  { key: "uat", label: "UAT decision", yes: "Accepted", no: "Not accepted", by: "Business owner" },
  { key: "pm", label: "PM approval for production", yes: "Approved", no: "Not approved", by: "Project Manager" },
  { key: "dir", label: "Director approval", yes: "Approved", no: "Not approved", by: "Director" },
];
const prodStage = (r) => (r.decision?.outcome ? null : PROD_STAGES.find((x) => !r.decision?.[x.key]));
function qaDecide(form) {
  const st = prodStage(qa);
  if (!st) return;
  if (st.key === "pm" && !["pm", "admin"].includes(role)) return alert("The PM approves the release for production.");
  const outcome = form.outcome.value, on = form.on.value, note = form.note.value.trim(), ref = form.ref.value.trim();
  const by = st.key === "uat" ? form.by.value.trim() || st.by : st.key === "pm" ? actingAs() || st.by : st.by;
  if (!on || on > today()) return alert("Enter the date it was decided. It cannot be in the future.");
  const prev = PROD_STAGES.slice(0, PROD_STAGES.indexOf(st)).map((x) => qa.decision?.[x.key]).filter(Boolean).pop();
  if (qa.report && on < qa.report.on) return alert(`It cannot be decided before ${qa.report.id} was issued (${shortDate(qa.report.on)}).`);
  if (prev && on < prev.on) return alert(`The ${st.label.replace(/^(?!UAT)./, (c) => c.toLowerCase())} comes after ${shortDate(prev.on)}.`);
  if (outcome !== st.yes && !note) return alert("Give the reason.");
  qa.decision = { ...(qa.decision || {}), [st.key]: { by, outcome, on, comment: note }, recordedBy: ROLES[role], recordedOn: today() };
  if (ref) qa.decision.ref = ref;
  const line = `${st.label}: ${by} ${outcome.toLowerCase()} on ${shortDate(on)}${ref ? " · " + ref : ""}${note ? " — " + note : ""}`;
  if (st.key !== "dir" || outcome !== st.yes) addHistory(qa.ticket, `${qa.id}: ${st.label.replace(/^(?!UAT)./, (c) => c.toLowerCase())}`, line);
  if (outcome !== st.yes) {
    Object.assign(qa.decision, { outcome: "Not approved", by, on, note });
    logAdmin(`${qa.id}: ${line}`, currentPage);
    return qaMove("closed", line);
  }
  if (st.key === "dir") {
    Object.assign(qa.decision, { outcome: "Approved", by: "PM, Director", on, note: note || qa.decision.note || "" });
    logAdmin(`${qa.id}: ${line}`, currentPage);
    return qaMove("approved", line);
  }
  logAdmin(`${qa.id}: ${line}`, currentPage);
  qaMove("closed", line);
}
// The production approval so far, and the form for the next step (the PM records all three).
function qaDecisionForm() {
  const d = qa.decision || {}, st = prodStage(qa);
  const done = PROD_STAGES.filter((x) => d[x.key]).map((x) => `<li>${x.label}: <b>${esc(d[x.key].outcome)}</b> · ${esc(d[x.key].by)}, ${shortDate(d[x.key].on)}${d[x.key].comment ? ` · ${esc(d[x.key].comment)}` : ""}</li>`).join("");
  const steps = `<p class="muted">Production approval after ${esc(qa.report?.id || "the RQA05")}: ${PROD_STAGES.map((x) => (d[x.key] ? `${x.label} ✓` : x === st ? `<b>${x.label}</b>` : x.label)).join(" → ")}</p>${done ? `<ul class="plain">${done}</ul>` : ""}`;
  if (!st) return steps;
  if (!allowed("decide") || (st.key === "pm" && !["pm", "admin"].includes(role))) return steps + `<p class="muted">Waiting for the ${st.label.replace(/^(?!UAT)./, (c) => c.toLowerCase())}${st.key === "pm" ? "" : "; the PM records it"}.</p>`;
  const chips = [st.yes, st.no].map((v, i) => `<label class="chip"><input type="radio" name="outcome" value="${v}" ${i ? "" : "checked"}><span>${v}</span></label>`).join("");
  const hint = { uat: "Record whether the users accepted the UAT, who decided and when.", pm: "Approve the release for production, or say why not.", dir: `The Director signs on paper. Record the Director's decision and the date signed.` }[st.key];
  return steps + `<form class="recform" onsubmit="event.preventDefault();qaDecide(this)"><p class="muted">${hint}</p>
    <div class="formgrid"><div class="field"><label>${st.label} <b class="req">*</b></label><div class="chips">${chips}</div></div>
    <div class="field"><label>Date <b class="req">*</b></label><input type="date" name="on" max="${today()}" value="${today()}"></div>
    ${st.key === "uat" ? `<div class="field"><label>Decided by <b class="req">*</b></label><input name="by" value="${st.by}"></div>` : ""}
    <div class="field wide"><label>Reference <em>optional</em></label><input name="ref" placeholder="${st.key === "dir" ? "DT 2026/1201 · scanned approval on the share drive" : "Meeting minutes, letter"}"></div>
    <div class="field wide"><label>Instructions or reason <em>required if not ${st.yes.toLowerCase()}</em></label><textarea name="note" rows="2"></textarea></div></div>
    <button class="btn primary">Record the ${st.label.replace(/^(?!UAT)./, (c) => c.toLowerCase())}</button></form>`;
}
const qaDecisionText = () => qa.decision?.outcome ? `${esc(qa.decision.by)}, ${shortDate(qa.decision.on)}${qa.decision.ref ? " · " + esc(qa.decision.ref) : ""}` : "";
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
      return (qa.step === "returned" ? `<div class="notice">Returned by the ${esc(qa.returnedBy || "reviewer")}${qa.returnedOn ? ` on ${shortDate(qa.returnedOn)}` : ""}: ${esc(qa.reason || qa.note || "")}</div>` : "") +
        only(["devlead", "devmember"], button("Revise the form and resubmit", `requestDialog('${qa.form}','${qa.id}')`, true));
    case "confirm": {
      const s = stepOf(qa);
      return `<p>${confirmChain(qa)}</p>` + (canSignStep(s) ? `${button(s.key === "recv" && !s.approve ? "Receive" : s.key === "pm" ? (qa.qaRejected ? "Decide" : "Review") : s.agree || s.approve ? "Decide" : `Confirm as ${s.label}`, `reqSignDialog('${qa.id}')`, true)} ${s.key === "pm" && qa.qaRejected ? "" : button(s.key === "recv" ? "Return to the PM" : "Return to Development", `reqReturnDialog('${qa.id}')`)}` : `<span class="muted">Waiting for the ${esc(s.label)}${s.deputy ? ` (a deputy chief who manages ${esc(s.deputy)})` : ""}.</span>`);
    }
    case "forwarded":
      return only(["qalead", "qachief"],
        scope().map((i) => `<div class="field"><label>Tester for ${i.id} ${i.name}</label><select onchange="qa.items[${qa.items.indexOf(i)}].tester=this.value">${options(officers.filter((o) => o.active && officerTeam(o) === "Quality Assurance" && ["Team Leader", "Team Member"].includes(o.access)).map((o) => o.name), i.tester)}</select></div>`).join("") +
        button("Assign testers and start UAT", "qaStartTesting()", true));
    case "testing":
      return only(["tester", "qalead"], `<p class="muted">Record Pass or Fail for each item in the table above, then send the results.</p>${button("Send for verification", "qaSendForVerification()", true)}`);
    case "verify":
      return only(["qalead", "qachief"], button("Verify results", "qaVerify()", true));
    case "fix":
      return only("devlead", refField("New UAT rollout reference after the fix") + button("Record rollout and request retest", "qaRetest()", true));
    case "closed":
      if (isBeta(qa) && qa.keptAsTest) return `<div class="notice">Kept as a test build on ${shortDate(qa.keptAsTest)}: not deployed. The Development Leader sends a release request (FQA03) when the whole scope is ready.</div>`;
      return (isBeta(qa) ? `<div class="notice">Beta build: part of the version's scope. Deploy it only if management approves deploying this beta; otherwise keep it as a test build.</div>` +
        (allowed("decide") ? `<p>${button("Keep as test build (no deployment)", "qaKeepBeta()")}</p>` : "") : "") +(qa.decision?.outcome === "Not approved" ? `<div class="notice">The release was not approved (${qaDecisionText()}): ${esc(qa.decision.note)}</div>` : "") +
        qaDecisionForm();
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
  // The form, each signer of the chain, then UAT, the result report, management's approval and production.
  const chain = chainOf(qa), base = chain.length + 1;
  const stages = [qa.form, ...chain.map((s) => s.short), "UAT Testing", "QA Verification", "UAT Closed · RQA05", ...(qa.keptAsTest ? [] : ["Mgmt Approval", "Production"])];
  const at = qa.step === "confirm" ? 1 + chain.findIndex((x) => x.key === qa.at) : { draft: 0, returned: 0, rejected: 0, forwarded: base, testing: base, fix: base, verify: base + 1, closed: base + 3, approved: base + 4, deploying: base + 4, failed: base + 4, released: base + 5 }[qa.step];
  const requestStatus = qa.step === "confirm" ? qaStage(qa) : { draft: "Draft", returned: "Returned to Development", rejected: "Rejected" }[qa.step] || "Forwarded to QA";
  const uat = { forwarded: "Awaiting QA", testing: "Testing In Progress", fix: "Retest Required", verify: "Awaiting QA Leader Verification" }[qa.step] || (at >= base + 2 ? "UAT Closed" : "Not Started");
  const prod = qa.keptAsTest ? "Not deployed (test build)" : { closed: qa.decision?.outcome === "Not approved" ? "Not approved" : `Pending ${prodStage(qa)?.label || "approval"}`, approved: "Approved", deploying: "Deploying", released: "Released", failed: "Failed" }[qa.step] || "Not Started";
  // Unverified results are visible to QA only.
  const qaSide = ["admin", "tester", "qalead", "qachief"].includes(role);
  const rows = scope().map((i) => {
    const visible = qaSide || i.verified || !["testing", "verify"].includes(qa.step);
    const canTest = qa.step === "testing" && ["admin", "tester", "qalead"].includes(role) && !i.verified;
    const i_ = qa.items.indexOf(i);
    return [i.id, esc(i.name) + itemSub(i) + qaTasksLine(qa, i) + (i.desc ? `<small class="en">${esc(i.desc)}</small>` : ""), i.tester, visible ? status(i.result) : status("Pending Verification"), i.attempts.join(", ") || "—",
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
    paperPanel(qa) + rqa05Panel(qa) + panel("Next action", qaActions()) + upload +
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
      ...db.qaRequests.filter((r) => r.step === "closed" && !r.keptAsTest && prodStage(r)).map((r) => [`<a class="link" onclick="openQaRequest('${r.id}')">${r.id}</a>`, `Production release of ${esc(r.version)} (${buildName(r)})`, prodStage(r)?.label || "Production approval", r.report?.on ? shortDate(r.report.on) : "—"])]],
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
