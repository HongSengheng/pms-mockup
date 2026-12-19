// Data-driven registers and pages. All records are fictional and saved in this browser (see app.js).

const UNITS = { ba: "Business Analyst", dev: "Development", db: "Database Management", qa: "Quality Assurance", security: "Security Assurance", training: "Training", media: "Media", instruction: "Instruction", deployment: "Deployment", pm: "Project Management" };
// A task: Not Started → In Progress (or Blocked) → In Review → Done. Late is not a status: a card past its due date shows a Late tag.
const TASK_STATUS = ["Not Started", "In Progress", "Blocked", "In Review", "Done"];
// Who in management can take a decision the PM records.
const MANAGEMENT = ["IT Director", "Deputy Director", "Management meeting"];
/* ---------- Roles: management, then a chief per bureau, then a leader and members per SDLC team ---------- */
// One chief per bureau. Each controls only the teams of its own bureau.
const CHIEF_BUREAU = { rdchief: "R&DB", dbchief: "DMB", qachief: "QAB", itibchief: "ITIB", trnchief: "TRNB", mmchief: "MMB", itschief: "ITSB" }; // in the SDLC team order
const CHIEF_ROLES = Object.keys(CHIEF_BUREAU);
const BUREAU_CHIEFS = CHIEF_ROLES;
const isChief = (r = role) => r in CHIEF_BUREAU;
// Every SDLC team: [leader role, member role, short name, bureau]. Leaders and members act only for their own team.
const TEAM_ROLE_KEYS = {
  "Business Analyst": ["balead", "bamember", "BA", "R&DB"],
  Development: ["devlead", "devmember", "Dev", "R&DB"],
  "Database Management": ["dblead", "dbmember", "DB", "DMB"],
  "Quality Assurance": ["qalead", "tester", "QA", "QAB"],
  "Security Assurance": ["seclead", "secmember", "Security", "ITIB"],
  Training: ["trnlead", "trnmember", "Training", "TRNB"],
  Media: ["mmlead", "mmmember", "Media", "MMB"],
  Instruction: ["inslead", "insmember", "Instruction", "ITSB"],
  Deployment: ["deplead", "deploy", "Deployment", "ITIB"],
};
const LEADER_ROLES = Object.values(TEAM_ROLE_KEYS).map((x) => x[0]);
const MEMBER_ROLES = Object.values(TEAM_ROLE_KEYS).map((x) => x[1]);
const leaderOf = (team) => TEAM_ROLE_KEYS[team]?.[0];
const memberOf = (team) => TEAM_ROLE_KEYS[team]?.[1];
const teamOfRole = (r) => Object.keys(TEAM_ROLE_KEYS).find((t) => TEAM_ROLE_KEYS[t].slice(0, 2).includes(r));
const isLeader = (r = role) => LEADER_ROLES.includes(r);
const isMember = (r = role) => MEMBER_ROLES.includes(r);
const PM_ROLES = ["pm", "coord"];
const DIRECTOR_ROLES = ["director", "deputy"];
const MANAGEMENT_ROLES = ["director", "deputy", "pm", "coord"];
// Deputy chiefs: one role. The officer it acts as (top bar) covers the projects their chief assigns (db.deputyProjects).
const DEPUTY_ROLE = "depchief";
// Everyone who works in an SDLC team: chiefs, leaders and members.
const TEAM_PEOPLE = [...CHIEF_ROLES, ...LEADER_ROLES, ...MEMBER_ROLES];
const HEALTH = ["On Track", "At Risk", "Critical", "Not Assessed"];
// A version is Closed once it is signed off; there is no separate Completed.
const VERSION_STATUS = ["Planning", "In Progress", "On Hold", "Closed"];

const DEPUTY_DIRECTORS = ["DD. Sout Saret", "DD. Hak Pagna", "DD. Vanrin"];

const db = {
  projects: [
    { id: "SYS-001", code: "DICT-WEB-TOI", nameKh: "ប្រព័ន្ធដាក់លិខិតប្រកាសពន្ធលើប្រាក់ចំណូលតាមអេឡិចត្រូនិក", name: "Tax on Income - ToI e-Filing", shortcut: "TOI", platform: "Web", type: "External", owner: "DLT", targetUsers: "Taxpayers", managers: "PM A", coordinators: "Coordinator A", health: "At Risk", healthReason: "Regression defects still open and the code review is late; v1.3.3 may slip past 31 Dec.", healthOn: "2026-12-09", healthBy: "Project Manager" },
    { id: "SYS-002", code: "DICT-WEB-HOMETAX", nameKh: "ប្រព័ន្ធរដ្ឋបាលសារពើពន្ធកម្ពុជា (គេហទំព័រ)", name: "GDT HomeTax / Cambodia Tax Administration System (Web)", shortcut: "HOMETAX", platform: "Web", type: "External", owner: "DSMT", targetUsers: "Taxpayers, Public", managers: "PM B", coordinators: "Coordinator B", health: "On Track" },
    { id: "SYS-003", code: "DICT-WEB-TCM", nameKh: "ប្រព័ន្ធគ្រប់គ្រងវិញ្ញាបនបត្រពន្ធដារ", name: "Tax Certificate Management System", shortcut: "TCM", platform: "Web", type: "External", owner: "DLT", targetUsers: "Taxpayers", managers: "PM C", coordinators: "", health: "On Track" },
    { id: "SYS-004", code: "DICT-WEB-HRS", nameKh: "ប្រព័ន្ធគ្រប់គ្រងធនធានមនុស្ស", name: "Human Resource System", shortcut: "HRS", platform: "Web", type: "Internal", owner: "DAGA", targetUsers: "Internal officers", managers: "PM A", coordinators: "Coordinator A", health: "On Track" },
    { id: "SYS-005", code: "DICT-WEB-RPS", nameKh: "ប្រព័ន្ធទទួលការបង់ប្រាក់", name: "Receiving Payment System", shortcut: "RPS", platform: "Web", type: "Internal", owner: "DAGA", targetUsers: "Internal officers", managers: "PM B", coordinators: "", health: "On Track" },
    { id: "SYS-006", code: "DICT-WEB-TOIADM", nameKh: "ប្រព័ន្ធដាក់លិខិតប្រកាសពន្ធលើប្រាក់ចំណូល (រដ្ឋបាល)", name: "Tax on Income - ToI e-Filing (Admin)", shortcut: "TOIADM", platform: "Web", type: "Internal", owner: "DLT", targetUsers: "Internal officers", managers: "PM A", coordinators: "Coordinator A", health: "On Track" },
    { id: "SYS-007", code: "DICT-WEB-TCMO", nameKh: "ប្រព័ន្ធគ្រប់គ្រងវិញ្ញាបនបត្រពន្ធដារសម្រាប់មន្ត្រី", name: "Tax Certificate Management System for Officer", shortcut: "TCMO", platform: "Web", type: "Internal", owner: "DLT", targetUsers: "Internal officers", managers: "PM C", coordinators: "", health: "Not Assessed", pause: "On Hold", pausedOn: "2026-12-01", pausedBy: "Project Manager", pauseReason: "Waiting for the officer user list from the Tax Certificate office.", resumeOn: "2027-01-15" },
    { id: "SYS-008", code: "DICT-WEB-EMS", nameKh: "ប្រព័ន្ធគ្រប់គ្រងការចំណាយ", name: "Expense Management System", shortcut: "EMS", platform: "Web", type: "Internal", owner: "DAGA", targetUsers: "Internal officers", managers: "PM B", coordinators: "Coordinator B", health: "At Risk", healthReason: "Users asked for changes to the approval screens at the demo; BA is revising, so development cannot start yet.", healthOn: "2026-12-10", healthBy: "Project Manager" },
    { id: "SYS-009", code: "DICT-API-EAS", nameKh: "ប្រព័ន្ធសវនកម្មសហគ្រាស", name: "Enterprise Audit System", shortcut: "EAS", platform: "API", type: "Internal", owner: "DSMT", targetUsers: "Other agencies", managers: "PM C", coordinators: "", health: "Not Assessed" },
    { id: "SYS-010", code: "DICT-APP-HOMETAX", nameKh: "ប្រព័ន្ធរដ្ឋបាលសារពើពន្ធកម្ពុជា (កម្មវិធីទូរស័ព្ទ)", name: "GDT HomeTax / Cambodia Tax Administration System (App)", shortcut: "HOMETAX", platform: "Mobile App", type: "External", owner: "DSMT", targetUsers: "Taxpayers, Public", managers: "PM B", coordinators: "Coordinator B", health: "Critical", healthReason: "Six weeks behind after the suspension; the store review is not booked yet", restarted: { by: "IT Director", on: "2026-11-02", ref: "MoM 2 Nov 2026", recordedBy: "Project Manager", recordedOn: "2026-11-02", suspendedOn: "2026-09-21" } },
    { id: "SYS-011", code: "DICT-DESK-KIOSK", nameKh: "ម៉ាស៊ីនបង់ពន្ធតាមអនឡាញ", name: "Online Tax Payment Kiosk", shortcut: "KIOSK", platform: "Desktop", type: "External", owner: "DAGA", targetUsers: "Public", managers: "PM C", coordinators: "", health: "At Risk", pause: "Suspended", pausedOn: "2026-11-20", pausedBy: "Project Manager", pauseReason: "Director decision: stop until the new payment regulation is issued.", pauseRef: "DT 2026/1187 · MoM 19 Nov 2026", pauseBy: "IT Director", pauseDecidedOn: "2026-11-19" },
  ],
  versions: [
    { id: "VER-001", project: "Tax on Income - ToI e-Filing", version: "v1.3.3", start: "2026-09-01", target: "2026-12-31", status: "In Progress", progress: 65 },
    { id: "VER-002", project: "GDT HomeTax / Cambodia Tax Administration System (Web)", version: "v2.1", start: "2026-09-15", target: "2026-12-10", status: "In Progress", progress: 100 },
    { id: "VER-003", project: "Tax Certificate Management System", version: "v1.7", start: "2026-06-01", target: "2026-11-30", status: "In Progress", progress: 100 },
    { id: "VER-004", project: "Human Resource System", version: "v1.0.0", start: "2026-10-01", target: "2026-12-30", status: "In Progress", progress: 70 },
    { id: "VER-005", project: "Tax on Income - ToI e-Filing", version: "v1.3.4", start: "2026-12-06", target: "2026-12-31", status: "In Progress", progress: 40 },
    // Samples for each project lifecycle: a closed version beside a live one, a project whose only version is on hold,
    // one whose only version is still being planned, and an on-hold project whose version had started.
    { id: "VER-006", project: "GDT HomeTax / Cambodia Tax Administration System (Web)", version: "v2.0", start: "2026-03-02", target: "2026-08-31", status: "Closed", progress: 100 },
    { id: "VER-007", project: "Tax on Income - ToI e-Filing (Admin)", version: "v1.0", start: "2026-10-01", target: "2027-01-29", status: "On Hold", progress: 30 },
    { id: "VER-008", project: "Enterprise Audit System", version: "v1.0", start: "2027-02-01", target: "2027-07-30", status: "Planning", progress: 0 },
    { id: "VER-010", project: "Online Tax Payment Kiosk", version: "v1.0", start: "2026-08-03", target: "2026-12-18", status: "In Progress", progress: 25 },
    { id: "VER-011", project: "GDT HomeTax / Cambodia Tax Administration System (Web)", version: "v2.2", start: "2026-12-07", target: "2027-01-29", status: "Planning", progress: 0 },
    { id: "VER-012", project: "Tax on Income - ToI e-Filing (Admin)", version: "v1.1", start: "2026-12-07", target: "2027-01-29", status: "Planning", progress: 0 },
    { id: "VER-013", project: "Tax on Income - ToI e-Filing", version: "v1.3.5", start: "2026-12-07", target: "2027-01-29", status: "Planning", progress: 0 },
    // Released on 27 Nov with no sign-off yet: the version Add Sign-off offers.
    { id: "VER-014", project: "Receiving Payment System", version: "v1.2", start: "2026-09-01", target: "2026-11-30", status: "In Progress", progress: 100 },
    { id: "VER-009", project: "Tax Certificate Management System for Officer", version: "v1.0", start: "2026-11-02", target: "2027-03-31", status: "In Progress", progress: 15 },
    { id: "VER-015", project: "Tax Certificate Management System", version: "v1.8", start: "2026-12-08", target: "2027-02-26", status: "Planning", progress: 0 },
  ],
  actions: [
    { id: "AP-026", title: "កែលម្អរបាយការណ៍ ToI e-Filing", titleEn: "Improve ToI e-Filing reporting", priority: "High", start: "2026-11-05", target: "2027-01-20", actualStart: "2026-11-06", status: "In Progress", outcome: "Accurate reports", projects: ["Tax on Income - ToI e-Filing v1.3.3"],
      inits: [{ id: "AP-026-1", features: [{ num: 1, type: "Feature", title: "Monthly report totals" }, { num: 2, type: "Feature", title: "Report filters by tax office" }, { num: 3, type: "Feature", title: "Export to Excel" }, { num: 4, type: "Feature", title: "Admin report screens" }, { num: 5, type: "Update", title: "Spelling of the report filter labels (KH)" }, { num: 6, type: "Update", title: "Export button caption" }], team: "Development", project: "Tax on Income - ToI e-Filing", version: "v1.3.3", scope: "Improve the accuracy of ToI e-Filing reports", size: "Medium", effort: "3", effortUnit: "weeks", deliverable: "Updated reports and test note", charter: "Required", charterId: "CH-014", status: "Approved", by: "Developer Leader", submittedOn: "2026-11-27", finalizedOn: "2026-11-28", finalizedBy: "Project Manager" }],
      assign: [{ team: "Business Analyst", status: "Done", leader: "Officer B, Officer D", members: [], main: "", codes: [{ code: "BA-2026-041", project: "Tax on Income - ToI e-Filing", leader: "Officer B", members: [], main: "", status: "Done", doneOn: "2026-11-25", weight: 70 }, { code: "BA-2026-042", project: "Tax on Income - ToI e-Filing (Admin)", leader: "Officer D", members: [], main: "", status: "Done", doneOn: "2026-11-21", weight: 30 }], doneOn: "2026-11-25" }, { team: "Development", status: "In Progress", leader: "Officer A", members: ["Officer D"], main: "Officer D" }, { team: "Database Management", status: "In Review", crews: [{ project: "Tax on Income - ToI e-Filing", version: "v1.3.3", leader: "Officer C", colead: "", members: ["Officer I"], main: "Officer I" }, { project: "Tax on Income - ToI e-Filing (Admin)", version: "", leader: "Officer C", colead: "", members: ["Officer I"], main: "Officer I" }], leader: "Officer C", members: ["Officer I"], main: "Officer I" }, { team: "Quality Assurance", status: "In Progress", crews: [{ project: "Tax on Income - ToI e-Filing", version: "v1.3.3", leader: "QA Chief A", colead: "", members: ["QA Tester A"], main: "" }], leader: "QA Chief A", members: ["QA Tester A"], main: "", requests: ["FQA03-2026-029", "FQA03-2026-030", "FQA03-2026-034"] }, { team: "Security Assurance", status: "Waiting" }, { team: "Instruction", status: "Assigned", crews: [{ project: "Tax on Income - ToI e-Filing", version: "v1.3.3", leader: "Officer E", colead: "", members: [], main: "" }, { project: "Tax on Income - ToI e-Filing (Admin)", version: "", leader: "Officer E", colead: "", members: [], main: "" }], leader: "Officer E", members: [], main: "" }, { team: "Media", status: "Open" }, { team: "Deployment", status: "Waiting" }],
      history: [
        { at: "2 Nov 2026, 09:10", by: "Project Manager", event: "Registered", detail: "" },
        { at: "4 Nov 2026, 14:00", by: "Project Manager", event: "Status changed", detail: "Draft → Approved" },
        { at: "5 Nov 2026, 08:45", by: "Project Manager", event: "Assigned to Business Analyst", detail: "Starts now — waiting for chief pick-up" },
        { at: "5 Nov 2026, 08:45", by: "Project Manager", event: "Assigned to Development", detail: "Waits until the PM starts it" },
        { at: "6 Nov 2026, 09:30", by: "Bureau Chief", event: "Business Analyst: picked up", detail: "BA-2026-041 (Tax on Income - ToI e-Filing): Lead Officer B · BA-2026-042 (Tax on Income - ToI e-Filing (Admin)): Lead Officer D" },
        { at: "25 Nov 2026, 16:20", by: "Team Member", event: "Business Analyst: completed", detail: "" },
        { at: "26 Nov 2026, 10:05", by: "Project Manager", event: "Development started", detail: "Waiting for chief pick-up" },
        { at: "26 Nov 2026, 13:40", by: "Bureau Chief", event: "Development: picked up", detail: "Project lead: Officer A · Members: Officer D (P)" },
        { at: "27 Nov 2026, 10:00", by: "Developer Leader", event: "Development: project initialization drafted", detail: "1 project sent to the PM to finalize" },
        { at: "28 Nov 2026, 11:00", by: "Project Manager", event: "PM finalized project initialization", detail: "Tax on Income - ToI e-Filing v1.3.3" },
        { at: "30 Nov 2026, 09:00", by: "Developer Leader", event: "Development: work started", detail: "" },
        { at: "30 Nov 2026, 09:30", by: "Project Manager", event: "Assigned to Database Management", detail: "Starts now — waiting for chief pick-up" },
        { at: "30 Nov 2026, 14:00", by: "Bureau Chief", event: "Database Management: picked up", detail: "Project lead: Officer C · Members: Officer I (P)" },
        { at: "12 Dec 2026, 16:40", by: "Team Member", event: "Database Management: sent for leader review", detail: "" },
        { at: "12 Dec 2026, 10:00", by: "Project Manager", event: "Assigned to Quality Assurance", detail: "Starts now — waiting for chief pick-up" },
        { at: "12 Dec 2026, 15:00", by: "QA Chief", event: "Quality Assurance: picked up", detail: "Project lead: QA Chief A · Members: QA Tester A" },
        { at: "13 Dec 2026, 09:00", by: "Project Manager", event: "Assigned to Instruction and Media", detail: "Instruction picked up by Officer E; Media waiting for pick-up" }
      ] },
    { id: "AP-027", title: "ពិនិត្យលំហូរការងារសេវាពន្ធ", titleEn: "Review tax service workflow", priority: "Normal", start: "2026-12-03", target: "2027-02-05", status: "In Progress", outcome: "Agreed HomeTax workflow", remark: "Waiting for HomeTax team to confirm meeting date",
      assign: [{ team: "Business Analyst", status: "Open", leader: "", members: [] }, { team: "Development", status: "Assigned", leader: "Officer A", members: [], main: "" }],
      // Sample: a draft the PM returned to the Development leader.
      inits: [{ id: "AP-027-1", features: [{ num: 10, type: "Update", title: "Redesigned tax service workflow screens" }], team: "Development", project: "GDT HomeTax / Cambodia Tax Administration System (Web)", version: "v2.2", scope: "Redesign the tax service workflow screens", size: "Large", effort: "6", effortUnit: "weeks", charter: "Required", deliverable: "New workflow screens and test note", projects: [], teams: ["Quality Assurance"], tasks: [], status: "Returned", by: "Developer Leader", submittedOn: "2026-12-09", note: "Scope is too wide. Split the workflow review (BA) from the new screens, and size the screens after BA's flow is done.", returnedOn: "2026-12-10", returnedBy: "Project Manager" }],
      history: [
        { at: "10 Nov 2026, 11:30", by: "Project Manager", event: "Registered", detail: "" },
        { at: "12 Nov 2026, 09:00", by: "Project Manager", event: "Status changed", detail: "Draft → Approved" },
        { at: "3 Dec 2026, 10:15", by: "Project Manager", event: "Assigned to Business Analyst", detail: "Starts now — waiting for chief pick-up" },
        { at: "3 Dec 2026, 10:15", by: "Project Manager", event: "Assigned to Development", detail: "Waits until the PM starts it" },
      ] },
    { id: "AP-028", title: "បន្ថែមការទូទាត់តាម QR ក្នុងប្រព័ន្ធទទួលការទូទាត់", titleEn: "Add QR payment to Receiving Payment System", priority: "High", start: "2026-12-01", target: "2027-01-31", actualStart: "2026-12-08", status: "In Progress", outcome: "Taxpayers can pay by KHQR",
      assign: [{ team: "Business Analyst", status: "In Progress", leader: "Officer B, Officer D", members: ["Officer A"], main: "", codes: [{ code: "BA-2026-055", project: "Receiving Payment System", leader: "Officer B", members: ["Officer D"], main: "Officer D", status: "In Progress", weight: 60, parts: ["Flow", "UI/UX"] }, { code: "BA-2026-056", project: "GDT HomeTax / Cambodia Tax Administration System (App)", leader: "Officer D", members: ["Officer A"], main: "Officer A", status: "In Progress", weight: 40, parts: ["Flow", "UI/UX"] }],
        streams: [{ key: "Flow:BA-2026-055+BA-2026-056", part: "Flow", codes: ["BA-2026-055", "BA-2026-056"], own: "BA-2026-057", status: "In Progress" }, { key: "UI/UX:BA-2026-055", part: "UI/UX", codes: ["BA-2026-055"], status: "Assigned" }, { key: "UI/UX:BA-2026-056", part: "UI/UX", codes: ["BA-2026-056"], status: "Assigned" }] },
        { team: "Development", status: "Assigned", leader: "Officer A", members: ["Officer D"], main: "" }, { team: "Database Management", status: "Open" }, { team: "Security Assurance", status: "Open" }, { team: "Instruction", status: "Open" }, { team: "Media", status: "Waiting" }, { team: "Training", status: "Open" }, { team: "Deployment", status: "Waiting" }],
      // Sample: two drafts waiting for the PM, one on an existing project (new version), one on a new project.
      inits: [
        { id: "AP-028-1", features: [{ num: 5, type: "Feature", title: "Pay by KHQR at the counter" }, { num: 6, type: "Feature", title: "Pay by KHQR online" }], team: "Development", project: "Receiving Payment System", version: "v2.0", scope: "Add KHQR as a payment method at the counter and online", size: "Medium", effort: "4", effortUnit: "weeks", charter: "Required", deliverable: "KHQR payment screens, API integration and test note", projects: ["GDT HomeTax / Cambodia Tax Administration System (App)"], teams: ["Database Management", "Quality Assurance"],
          group: "AP-028-G1", problem: "Taxpayers can pay only by bank transfer or cash at the counter, and queue at peak times.", objective: "Taxpayers pay by scanning a KHQR code, at the counter and online.",
          usage: "Counter officers of the Receiving Payment System; taxpayers on HomeTax App.", risks: [{ risk: "The bank's KHQR API changes during development", impact: "Medium", action: "Agree a fixed API version with the bank" }],
          devTeam: [{ name: "Officer A", resp: "Lead the team; develop API" }, { name: "Officer N", resp: "Develop UI" }], needs: { charter: "Yes", ba: "Yes", db: "Yes", training: "Don't know", video: "No", instruction: "Don't know" }, unsure: ["Training", "Instruction"], expStart: "2026-12-16", expEnd: "",
          tasks: [{ no: 1, feature: 5, unit: "Database Management", title: "Payment table changes", owner: "Officer C", days: 5, start: "2026-12-16", due: "2026-12-22" }, { no: 2, feature: 5, unit: "Development", title: "KHQR API integration", owner: "Officer A", pred: 1, days: 12, start: "2026-12-23", due: "2027-01-08" }], status: "Submitted", by: "Developer Leader", submittedOn: "2026-12-12" },
        { id: "AP-028-2", features: [{ num: 1, type: "Feature", title: "Shared KHQR payment API" }], group: "AP-028-G1", team: "Development", project: "KHQR Payment Gateway", version: "v1.0", scope: "A shared gateway that other systems call to create and confirm KHQR payments", size: "Large", effort: "2", effortUnit: "months", charter: "Required", deliverable: "Gateway service and API documentation", projects: ["Receiving Payment System"], teams: ["Security Assurance"], tasks: [], status: "Submitted", by: "Developer Leader", submittedOn: "2026-12-12" },
      ],
      history: [
        { at: "1 Dec 2026, 10:00", by: "Project Manager", event: "Registered", detail: "" },
        { at: "2 Dec 2026, 09:00", by: "Project Manager", event: "Status changed", detail: "Draft → Approved" },
        { at: "2 Dec 2026, 09:05", by: "Project Manager", event: "Assigned to Business Analyst", detail: "Starts now — waiting for chief pick-up" },
        { at: "4 Dec 2026, 14:20", by: "Bureau Chief", event: "Business Analyst: picked up", detail: "BA-2026-055 (Receiving Payment System): Lead Officer B, Officer D (P) · BA-2026-056 (GDT HomeTax / Cambodia Tax Administration System (App)): Lead Officer D, Officer A (P)" },
        { at: "4 Dec 2026, 15:00", by: "Team Leader", event: "Business Analyst BA-2026-055: broke down into 3 tasks", detail: "Business Requirement, Draw Flow, Draw UI/UX" },
        { at: "8 Dec 2026, 08:30", by: "Team Member", event: "Business Analyst BA-2026-055: work started", detail: "First task started: Business Requirement" },
        { at: "10 Dec 2026, 09:00", by: "Project Manager", event: "Development started", detail: "Waiting for chief pick-up" },
        { at: "10 Dec 2026, 14:00", by: "Bureau Chief", event: "Development: picked up", detail: "Project lead: Officer A · Members: Officer D" },
        { at: "12 Dec 2026, 16:30", by: "Developer Leader", event: "Development: project initialization drafted", detail: "2 projects sent to the PM to finalize" },
        { at: "12 Dec 2026, 09:00", by: "Project Manager", event: "Assigned to Database Management, Security Assurance, Instruction and Training", detail: "Starts now — waiting for chief pick-up" },
        { at: "12 Dec 2026, 09:00", by: "Project Manager", event: "Assigned to Media and Deployment", detail: "Waits until the PM starts it" }
      ] },
    { id: "AP-029", title: "បន្ថែមលំហូរអនុម័តសំណើចំណាយ ក្នុងប្រព័ន្ធគ្រប់គ្រងចំណាយ", titleEn: "Add an approval flow for expense claims in the Expense Management System", priority: "Normal", start: "2026-11-16", target: "2026-12-31", actualStart: "2026-11-18", status: "In Progress", outcome: "Expense claims are approved online by the head of each bureau", remark: "Demo held 5 Dec with the Finance Bureau; two screens to revise",
      assign: [{ team: "Business Analyst", status: "In Review", leader: "Officer B", members: ["Officer D"], main: "", codes: [{ code: "BA-2026-048", project: "Expense Management System", leader: "Officer B", members: ["Officer D"], main: "Officer D", status: "In Review", weight: 100, parts: ["Flow", "UI/UX"] }],
        streams: [{ key: "Flow:BA-2026-048", part: "Flow", codes: ["BA-2026-048"], own: "BA-2026-049", status: "Done", doneOn: "2026-11-28" }, { key: "UI/UX:BA-2026-048", part: "UI/UX", codes: ["BA-2026-048"], status: "In Review" }] }, { team: "Development", status: "Assigned", leader: "Officer A", members: ["Officer D"], main: "" }, { team: "Database Management", status: "In Progress", crews: [{ project: "Expense Management System", version: "", leader: "Officer C", colead: "", members: ["Officer I"], main: "" }], leader: "Officer C", members: ["Officer I"], main: "" }, { team: "Quality Assurance", status: "Waiting" }, { team: "Instruction", status: "Waiting" }, { team: "Training", status: "Waiting" }],
      history: [
        { at: "11 Dec 2026, 09:00", by: "Project Manager", event: "Development started", detail: "Waiting for chief pick-up" },
        { at: "11 Dec 2026, 15:10", by: "Bureau Chief", event: "Development: picked up", detail: "Project lead: Officer A · Members: Officer D" },
        { at: "16 Nov 2026, 09:00", by: "Project Manager", event: "Registered", detail: "" },
        { at: "16 Nov 2026, 09:30", by: "Project Manager", event: "Status changed", detail: "Draft → Approved" },
        { at: "16 Nov 2026, 09:35", by: "Project Manager", event: "Assigned to Business Analyst", detail: "Starts now — waiting for chief pick-up" },
        { at: "16 Nov 2026, 09:35", by: "Project Manager", event: "Assigned to Development", detail: "Waits until the PM starts it" },
        { at: "17 Nov 2026, 10:10", by: "Bureau Chief", event: "Business Analyst: picked up", detail: "BA-2026-048 (Expense Management System): Lead Officer B, Officer D (P)" },
        { at: "17 Nov 2026, 11:00", by: "Team Leader", event: "Business Analyst: broke down into 3 tasks", detail: "Business Requirement, Draw Flow, Draw UI/UX" },
        { at: "18 Nov 2026, 08:30", by: "Team Member", event: "Business Analyst: work started", detail: "First task started: Business Requirement" },
        { at: "5 Dec 2026, 16:00", by: "Team Leader", event: "Business Analyst BA-2026-048 UI/UX: sent for user review", detail: "Showing the work to users and revising it from their feedback", remark: "Demo to Finance on 5 Dec. Users asked for a clearer reason when a claim is rejected." },
        { at: "8 Dec 2026, 15:30", by: "Team Leader", event: "Business Analyst: tasks updated", detail: "Added TSK-013 Revise approval screens after demo" },
        { at: "8 Dec 2026, 09:00", by: "Project Manager", event: "Assigned to Database Management", detail: "Starts now — waiting for chief pick-up" },
        { at: "8 Dec 2026, 13:30", by: "Bureau Chief", event: "Database Management: picked up", detail: "Project lead: Officer C · Members: Officer I" },
        { at: "9 Dec 2026, 08:30", by: "Officer C", event: "Database Management: work started", detail: "" }
      ] },
    { id: "AP-031", title: "ដាក់ឱ្យប្រើប្រាស់ប្រព័ន្ធគ្រប់គ្រងធនធានមនុស្ស v1.0.0", titleEn: "Roll out the Human Resource System v1.0.0", priority: "High", start: "2026-10-01", target: "2026-12-30", actualStart: "2026-10-02", status: "In Progress", outcome: "HR staff manage staff records and leave in the new system", decisionOn: "2026-09-25", decidedBy: "IT Director", decisionRef: "MoM 25 Sep 2026", projects: ["Human Resource System v1.0.0"],
      inits: [{ id: "AP-031-1", features: [{ num: 1, type: "Feature", title: "Staff records: add and edit" }, { num: 2, type: "Feature", title: "Leave requests and balance" }, { num: 3, type: "Feature", title: "Payroll inputs" }, { num: 4, type: "Update", title: "Leave type names (KH)" }], team: "Development", project: "Human Resource System", version: "v1.0.0", scope: "Staff records, leave and payroll inputs for DICT HR", size: "Large", effort: "10", effortUnit: "weeks", deliverable: "HRS v1.0.0 on production, user guide, training", charter: "Required", charterId: "CH-012", status: "Approved", by: "Developer Leader", submittedOn: "2026-09-10", finalizedOn: "2026-09-12", finalizedBy: "Project Manager" }],
      assign: [{ team: "Business Analyst", status: "Done", leader: "Officer B", members: [], main: "", doneOn: "2026-11-28" }, { team: "Development", status: "Done", leader: "Officer A", members: ["Officer B"], main: "Officer B", doneOn: "2026-11-27" }, { team: "Database Management", status: "Done", crews: [{ project: "Human Resource System", version: "v1.0.0", leader: "Officer C", colead: "", members: [], main: "" }], leader: "Officer C", members: [], main: "", doneOn: "2026-10-30" },
        { team: "Quality Assurance", status: "In Progress", crews: [{ project: "Human Resource System", version: "v1.0.0", leader: "QA Chief A", colead: "", members: ["QA Tester A","QA Tester B"], main: "QA Tester A" }], leader: "QA Chief A", members: ["QA Tester A", "QA Tester B"], main: "QA Tester A" }, { team: "Security Assurance", status: "Done", crews: [{ project: "Human Resource System", version: "v1.0.0", leader: "Officer H", colead: "", members: [], main: "" }], leader: "Officer H", members: [], main: "", doneOn: "2026-12-04" },
        { team: "Instruction", status: "In Review", crews: [{ project: "Human Resource System", version: "v1.0.0", leader: "Officer E", colead: "", members: ["Officer J"], main: "Officer E" }], leader: "Officer E", members: ["Officer J"], main: "Officer E" }, { team: "Media", status: "In Progress", crews: [{ project: "Human Resource System", version: "v1.0.0", leader: "Officer F", colead: "", members: ["Officer K"], main: "Officer F" }], leader: "Officer F", members: ["Officer K"], main: "Officer F" },
        { team: "Training", status: "Assigned", crews: [{ project: "Human Resource System", version: "v1.0.0", leader: "Officer G", colead: "", members: ["Officer L"], main: "" }], leader: "Officer G", members: ["Officer L"], main: "" }, { team: "Deployment", status: "Open" }],
      history: [
        { at: "8 Sep 2026, 09:00", by: "Project Manager", event: "Registered", detail: "" },
        { at: "8 Sep 2026, 09:20", by: "Project Manager", event: "Assigned to Development and Database Management", detail: "Starts now — waiting for chief pick-up" },
        { at: "12 Sep 2026, 11:00", by: "Project Manager", event: "PM finalized project initialization", detail: "Human Resource System v1.0.0" },
        { at: "30 Oct 2026, 16:00", by: "Bureau Chief", event: "Database Management: completed", detail: "" },
        { at: "27 Nov 2026, 17:00", by: "Developer Leader", event: "Development: leader review completed", detail: "" },
        { at: "28 Nov 2026, 09:00", by: "Project Manager", event: "Assigned to Security Assurance, Instruction and Media", detail: "Starts now — waiting for chief pick-up" },
        { at: "4 Dec 2026, 15:00", by: "Bureau Chief", event: "Security Assurance: completed", detail: "No high findings" },
        { at: "7 Dec 2026, 09:00", by: "QA Chief", event: "Quality Assurance: picked up", detail: "Project lead: QA Chief A · Members: QA Tester A (P), QA Tester B" },
        { at: "12 Dec 2026, 16:00", by: "Officer E", event: "Instruction: sent for leader review", detail: "User guide and quick reference ready" },
        { at: "14 Dec 2026, 08:30", by: "Project Manager", event: "Assigned to Training and Deployment", detail: "Training picked up by Officer G; Deployment waiting for pick-up" },
      ] },
    { id: "AP-030", title: "រៀបចំប្រព័ន្ធគ្រប់គ្រងសវនកម្មសហគ្រាស", titleEn: "Build the Enterprise Audit System", priority: "Normal", start: "2027-02-01", target: "2027-07-30", status: "Draft", outcome: "Audit cases tracked in one system instead of spreadsheets", assign: [],
      history: [{ at: "10 Dec 2026, 10:00", by: "Project Manager", event: "Registered", detail: "Proposed for the 2027 Action Plan, waiting for management's approval" }] },
    // Sample for Development across projects: AP-032 waits for the R&D Chief and has no project yet (Development defines them), AP-033 was picked up with a crew per project.
    { id: "AP-032", title: "បន្ថែមត្រាឌីជីថលលើវិញ្ញាបនបត្រពន្ធដារ", titleEn: "Add a digital stamp to tax certificates", priority: "High", start: "2026-12-15", target: "2027-02-26", status: "In Progress", outcome: "Certificates carry a verifiable digital stamp in the officer and taxpayer systems", decisionOn: "2026-12-11", decidedBy: "IT Director", decisionRef: "MoM 11 Dec 2026", projects: [],
      assign: [{ team: "Development", status: "Open", leader: "", members: [] }],
      history: [
        { at: "11 Dec 2026, 15:00", by: "Project Manager", event: "Recorded management decision", detail: "Approved by IT Director on 11 Dec 2026 (MoM 11 Dec 2026)" },
        { at: "15 Dec 2026, 09:20", by: "Project Manager", event: "Assigned to Development", detail: "Starts now, waiting for chief pick-up" },
      ] },
    { id: "AP-033", title: "បង្កើតការចូលប្រើរួមសម្រាប់ HomeTax និង ToI Admin", titleEn: "Share one sign-in between HomeTax and ToI Admin", priority: "Normal", start: "2026-12-01", target: "2027-01-29", actualStart: "2026-12-03", status: "In Progress", outcome: "Officers sign in once for both systems", decisionOn: "2026-11-27", decidedBy: "IT Director", decisionRef: "MoM 27 Nov 2026", projects: ["GDT HomeTax / Cambodia Tax Administration System (Web) v2.2", "Tax on Income - ToI e-Filing (Admin) v1.1", "Tax on Income - ToI e-Filing v1.3.5"],
      // Three finalized initializations, none with a charter yet: the PM can combine them into one charter.
      inits: [{ id: "AP-033-1", features: [{ num: 9, type: "Feature", title: "Shared sign-in for HomeTax and ToI Admin" }], team: "Development", project: "GDT HomeTax / Cambodia Tax Administration System (Web)", version: "v2.2", scope: "Single sign-in for taxpayers on HomeTax", size: "Medium", effort: "4", effortUnit: "weeks", deliverable: "HomeTax Web v2.2 with shared sign-in", charter: "Required", status: "Approved", by: "Developer Leader", submittedOn: "2026-12-04", finalizedOn: "2026-12-07", finalizedBy: "Project Manager" },
        { id: "AP-033-2", features: [{ num: 3, type: "Feature", title: "Sign in with the shared HomeTax account" }], team: "Development", project: "Tax on Income - ToI e-Filing (Admin)", version: "v1.1", scope: "Officer sign-in shared with HomeTax", size: "Small", effort: "3", effortUnit: "weeks", deliverable: "ToI Admin v1.1 with shared sign-in", charter: "Required", status: "Approved", by: "Developer Leader", submittedOn: "2026-12-04", finalizedOn: "2026-12-07", finalizedBy: "Project Manager" },
        { id: "AP-033-3", features: [{ num: 15, type: "Feature", title: "Sign in with the shared HomeTax account" }], team: "Development", project: "Tax on Income - ToI e-Filing", version: "v1.3.5", scope: "ToI e-Filing accepts the shared sign-in", size: "Small", effort: "2", effortUnit: "weeks", deliverable: "ToI e-Filing v1.3.5 with shared sign-in", charter: "Required", status: "Approved", by: "Developer Leader", submittedOn: "2026-12-04", finalizedOn: "2026-12-07", finalizedBy: "Project Manager" }],
      assign: [{ team: "Development", status: "In Progress", leader: "Officer A, Officer N", colead: "Officer D", members: [], main: "",
        crews: [{ project: "GDT HomeTax / Cambodia Tax Administration System (Web)", leader: "Officer A", colead: "Officer D", members: [], main: "", status: "In Progress" }, { project: "Tax on Income - ToI e-Filing (Admin)", leader: "Officer N", colead: "", members: [], main: "", status: "Assigned" }] }],
      history: [
        { at: "27 Nov 2026, 14:00", by: "Project Manager", event: "Recorded management decision", detail: "Approved by IT Director on 27 Nov 2026 (MoM 27 Nov 2026)" },
        { at: "2 Dec 2026, 09:00", by: "Project Manager", event: "Assigned to Development", detail: "Starts now, waiting for chief pick-up" },
        { at: "3 Dec 2026, 10:30", by: "Bureau Chief", event: "Development: picked up", detail: "GDT HomeTax / Cambodia Tax Administration System (Web): Project lead Officer A · Co-lead Officer D; Tax on Income - ToI e-Filing (Admin): Project lead Officer N" },
        { at: "9 Dec 2026, 08:30", by: "Developer Leader", event: "Development GDT HomeTax / Cambodia Tax Administration System (Web): work started", detail: "" },
      ] },
    // Every ticket status: AP-034 approved but not started, AP-035 completed, AP-036 on hold with its paused project, AP-037 waiting for its charter.
    { id: "AP-034", title: "ធ្វើបច្ចុប្បន្នភាពទម្រង់លិខិតប្រកាស ToI e-Filing តាមច្បាប់ពន្ធឆ្នាំ ២០២៧", titleEn: "Update the ToI e-Filing return forms for the 2027 tax law", priority: "High", start: "2027-01-04", target: "2027-03-31", status: "Approved", outcome: "Return forms match the 2027 tax law", decisionOn: "2026-12-14", decidedBy: "IT Director", decisionRef: "MoM 14 Dec 2026", projects: [], assign: [],
      history: [
        { at: "2 Dec 2026, 09:00", by: "Project Manager", event: "Registered", detail: "Proposed for the 2027 Action Plan" },
        { at: "14 Dec 2026, 16:00", by: "Project Manager", event: "Recorded management decision", detail: "Approved by IT Director on 14 Dec 2026 (MoM 14 Dec 2026)" },
      ] },
    { id: "AP-035", title: "ដាក់ឱ្យប្រើប្រាស់ HomeTax (គេហទំព័រ) v2.0", titleEn: "Release HomeTax (Web) v2.0", priority: "High", start: "2026-03-02", target: "2026-08-31", actualStart: "2026-03-02", actualFinish: "2026-11-27", status: "Completed", outcome: "HomeTax (Web) v2.0 on production", decisionOn: "2026-02-20", decidedBy: "IT Director", decisionRef: "MoM 20 Feb 2026", projects: ["GDT HomeTax / Cambodia Tax Administration System (Web) v2.0"],
      inits: [{ id: "AP-035-1", features: [{ num: 1, type: "Feature", title: "Online filing" }, { num: 2, type: "Feature", title: "Payment" }, { num: 3, type: "Update", title: "Wording of the payment history labels (KH)" }], team: "Development", project: "GDT HomeTax / Cambodia Tax Administration System (Web)", version: "v2.0", scope: "Online filing and payment for taxpayers", size: "Large", effort: "5", effortUnit: "months", deliverable: "HomeTax (Web) v2.0 on production", charter: "Not required", status: "Approved", by: "Developer Leader", submittedOn: "2026-03-03", finalizedOn: "2026-03-05", finalizedBy: "Project Manager" }],
      assign: [{ team: "Development", status: "Done", leader: "Officer A", members: ["Officer D"], main: "Officer D", doneOn: "2026-08-14" }, { team: "Quality Assurance", status: "Done", leader: "QA Chief A", members: ["QA Tester A"], main: "QA Tester A", doneOn: "2026-11-24", requests: ["FQA03-2026-049", "FQA04-2026-050"] }, { team: "Deployment", status: "Done", leader: "Deploy Officer A", members: [], main: "", doneOn: "2026-11-27" }],
      history: [
        { at: "20 Feb 2026, 15:00", by: "Project Manager", event: "Recorded management decision", detail: "Approved by IT Director on 20 Feb 2026 (MoM 20 Feb 2026)" },
        { at: "21 Oct 2026, 09:00", by: "Project Manager", event: "Quality Assurance: FQA03-2026-049 arrived", detail: "The PM approved FQA03 for GDT HomeTax / Cambodia Tax Administration System (Web) v2.0. Waiting for the QA Chief to pick up." },
        { at: "3 Nov 2026, 22:00", by: "Deploy Officer A", event: "Deployment: release failed", detail: "FQA03-2026-049: database migration timed out; rolled back to v1.9" },
        { at: "20 Nov 2026, 17:00", by: "Deploy Officer A", event: "Deployment: release completed", detail: "FQA03-2026-049: v2.0 live in production on the second try" },
        { at: "22 Nov 2026, 09:00", by: "Project Manager", event: "Quality Assurance: FQA04-2026-050 arrived", detail: "The PM approved FQA04 for GDT HomeTax / Cambodia Tax Administration System (Web) v2.0. Added to the QA team's work on this ticket." },
        { at: "27 Nov 2026, 19:00", by: "Deploy Officer A", event: "Deployment: completed", detail: "FQA04-2026-050 payment history labels live" },
        { at: "27 Nov 2026, 19:30", by: "Project Manager", event: "Status changed", detail: "In Progress → Completed" },
      ] },
    { id: "AP-036", title: "បង្កើតប្រព័ន្ធគ្រប់គ្រងវិញ្ញាបនបត្រពន្ធដារសម្រាប់មន្ត្រី v1.0", titleEn: "Build the Tax Certificate Management System for Officer v1.0", priority: "Normal", start: "2026-11-02", target: "2027-03-31", actualStart: "2026-11-02", status: "On Hold", outcome: "Officers issue certificates in their own system", remark: "On hold with the project since 1 Dec: waiting for the officer user list", decisionOn: "2026-10-28", decidedBy: "IT Director", decisionRef: "MoM 28 Oct 2026", projects: ["Tax Certificate Management System for Officer v1.0"],
      inits: [{ id: "AP-036-1", features: [{ num: 1, type: "Feature", title: "Officer sign-in" }, { num: 2, type: "Feature", title: "Certificate approval" }, { num: 3, type: "Feature", title: "Certificate printing" }], team: "Development", project: "Tax Certificate Management System for Officer", version: "v1.0", scope: "Officer sign-in, certificate approval and printing", size: "Large", effort: "4", effortUnit: "months", deliverable: "TCMO v1.0 on production", charter: "Required", charterId: "CH-017", status: "Approved", by: "Developer Leader", submittedOn: "2026-11-05", finalizedOn: "2026-11-10", finalizedBy: "Project Manager" }],
      assign: [{ team: "Business Analyst", status: "Done", leader: "Officer B", members: [], main: "", doneOn: "2026-11-20" }, { team: "Development", status: "In Progress", leader: "Officer N", members: [], main: "" }],
      history: [
        { at: "28 Oct 2026, 15:00", by: "Project Manager", event: "Recorded management decision", detail: "Approved by IT Director on 28 Oct 2026 (MoM 28 Oct 2026)" },
        { at: "1 Dec 2026, 10:00", by: "Project Manager", event: "Status changed", detail: "In Progress → On Hold: the project is on hold until the officer user list arrives" },
      ] },
    { id: "AP-037", title: "បោះពុម្ពវិញ្ញាបនបត្រពន្ធដារជាបាច់", titleEn: "Print tax certificates in bulk", priority: "Normal", start: "2026-12-01", target: "2027-02-26", actualStart: "2026-12-08", status: "In Progress", outcome: "Large taxpayers get all their certificates in one print run", decisionOn: "2026-11-30", decidedBy: "Deputy Director", decisionRef: "DT 2026/1301", projects: ["Tax Certificate Management System v1.8"],
      inits: [{ id: "AP-037-1", team: "Development", project: "Tax Certificate Management System", version: "v1.8", scope: "Select many certificates and print them in one run", size: "Medium", effort: "6", effortUnit: "weeks", deliverable: "TCMS v1.8 with bulk printing", charter: "Required", charterId: "CH-016", status: "Approved", by: "Developer Leader", submittedOn: "2026-12-09", finalizedOn: "2026-12-12", finalizedBy: "Project Manager",
        features: [{ num: 1, type: "Feature", title: "Select many certificates" }, { num: 2, type: "Feature", title: "Print the selected certificates in one run" }, { num: 3, type: "Update", title: "Print log shows the batch number" }],
        tasks: [{ no: 1, feature: 1, unit: "Development", title: "Selection checkbox on the certificate list", owner: "Officer N", days: 2, start: "2026-12-10", due: "2026-12-11" }, { no: 2, feature: 1, unit: "Development", title: "Select all on the filtered page", owner: "Officer N", pred: 1, days: 1, start: "2026-12-14", due: "2026-12-14" },
          { no: 3, feature: 2, unit: "Development", title: "Batch print job and merged PDF", owner: "Officer N", pred: 2, days: 3, start: "2026-12-15", due: "2026-12-17" }, { no: 4, feature: 2, unit: "Development", title: "Printer queue status", owner: "Officer N", pred: 3, days: 3, start: "2026-12-18", due: "2026-12-22" }, { no: 5, feature: 3, unit: "Development", title: "Batch number in the print log", owner: "Officer A", days: 1, start: "2026-12-15", due: "2026-12-15" }] }],
      assign: [{ team: "Development", status: "In Progress", leader: "Officer A", members: ["Officer N"], main: "Officer N" }],
      history: [
        { at: "30 Nov 2026, 16:00", by: "Project Manager", event: "Recorded management decision", detail: "Approved by Deputy Director on 30 Nov 2026 (DT 2026/1301)" },
        { at: "15 Dec 2026, 11:00", by: "Project Manager", event: "Charter CH-016 signed by the PM", detail: "Waiting for the Deputy Director" },
      ] },
    { id: "AP-038", title: "ដាក់ឱ្យប្រើប្រាស់ HomeTax (គេហទំព័រ) v2.1", titleEn: "Release HomeTax (Web) v2.1", priority: "High", start: "2026-09-15", target: "2026-12-31", actualStart: "2026-09-15", status: "In Progress", outcome: "Taxpayers file monthly returns in HomeTax v2.1", decisionOn: "2026-09-10", decidedBy: "IT Director", decisionRef: "MoM 10 Sep 2026", projects: ["GDT HomeTax / Cambodia Tax Administration System (Web) v2.1"],
      inits: [{ id: "AP-038-1", features: [{ num: 4, type: "Feature", title: "Taxpayer sign-in" }, { num: 5, type: "Feature", title: "File a monthly return" }, { num: 6, type: "Feature", title: "Profile screen" }, { num: 7, type: "Feature", title: "Payment history screen" }, { num: 8, type: "Update", title: "Footer link captions" }], team: "Development", project: "GDT HomeTax / Cambodia Tax Administration System (Web)", version: "v2.1", scope: "New sign-in, monthly return, profile and payment history screens", size: "Large", effort: "3", effortUnit: "months", deliverable: "HomeTax (Web) v2.1 on production", charter: "Not required", status: "Approved", by: "Developer Leader", submittedOn: "2026-09-16", finalizedOn: "2026-09-18", finalizedBy: "Project Manager" }],
      assign: [{ team: "Development", status: "In Progress", crews: [{ project: "GDT HomeTax / Cambodia Tax Administration System (Web)", version: "v2.1", leader: "Officer A", colead: "", members: ["Officer D"], main: "" }], leader: "Officer A", members: ["Officer D"], main: "" }, { team: "Quality Assurance", status: "In Progress", crews: [{ project: "GDT HomeTax / Cambodia Tax Administration System (Web)", version: "v2.1", leader: "QA Chief A", colead: "", members: ["QA Tester A"], main: "" }], leader: "QA Chief A", members: ["QA Tester A"], main: "", requests: ["FQA04-2026-047", "FQA03-2026-041"] }, { team: "Deployment", status: "In Progress", crews: [{ project: "GDT HomeTax / Cambodia Tax Administration System (Web)", version: "v2.1", leader: "Deploy Officer A", colead: "", members: ["Officer M"], main: "" }], leader: "Deploy Officer A", members: ["Officer M"], main: "" }],
      history: [
        { at: "10 Sep 2026, 15:00", by: "Project Manager", event: "Recorded management decision", detail: "Approved by IT Director on 10 Sep 2026 (MoM 10 Sep 2026)" },
        { at: "18 Sep 2026, 10:00", by: "Project Manager", event: "PM finalized project initialization", detail: "GDT HomeTax / Cambodia Tax Administration System (Web) v2.1" },
        { at: "2 Dec 2026, 10:00", by: "Project Manager", event: "Quality Assurance: FQA04-2026-047 arrived", detail: "The PM approved FQA04 for GDT HomeTax / Cambodia Tax Administration System (Web) v2.1. Waiting for the QA Chief to pick up." },
        { at: "11 Dec 2026, 21:00", by: "Deploy Officer A", event: "Deployment: release failed", detail: "FQA04-2026-047: the footer template was missing from the package" },
        { at: "14 Dec 2026, 09:00", by: "Project Manager", event: "Quality Assurance: FQA03-2026-041 arrived", detail: "The PM approved FQA03 Beta 1 for GDT HomeTax / Cambodia Tax Administration System (Web) v2.1. Added to the QA team's work on this ticket." },
      ] },
    { id: "AP-039", title: "ដាក់ឱ្យប្រើប្រាស់ប្រព័ន្ធគ្រប់គ្រងវិញ្ញាបនបត្រពន្ធដារ v1.7", titleEn: "Release the Tax Certificate Management System v1.7", priority: "Normal", start: "2026-06-01", target: "2026-12-31", actualStart: "2026-06-02", status: "In Progress", outcome: "Certificates as PDF with a QR code", decisionOn: "2026-05-25", decidedBy: "IT Director", decisionRef: "MoM 25 May 2026", projects: ["Tax Certificate Management System v1.7"],
      inits: [{ id: "AP-039-1", features: [{ num: 4, type: "Feature", title: "Certificate request form" }, { num: 5, type: "Feature", title: "Certificate PDF with a QR code" }, { num: 6, type: "Update", title: "Print button caption" }, { num: 7, type: "Update", title: "Cancel button caption" }, { num: 8, type: "Update", title: "Certificate title (KH)" }], team: "Development", project: "Tax Certificate Management System", version: "v1.7", scope: "Certificate PDF with QR code, button and title wording", size: "Medium", effort: "5", effortUnit: "months", deliverable: "TCMS v1.7 on production", charter: "Not required", status: "Approved", by: "Developer Leader", submittedOn: "2026-06-03", finalizedOn: "2026-06-05", finalizedBy: "Project Manager" }],
      assign: [{ team: "Development", status: "In Progress", crews: [{ project: "Tax Certificate Management System", version: "v1.7", leader: "Officer A", colead: "", members: ["Officer N"], main: "" }], leader: "Officer A", members: ["Officer N"], main: "" }, { team: "Quality Assurance", status: "Done", doneOn: "2026-12-11", crews: [{ project: "Tax Certificate Management System", version: "v1.7", leader: "QA Chief A", colead: "", members: ["QA Tester A"], main: "" }], leader: "QA Chief A", members: ["QA Tester A"], main: "", requests: ["FQA04-2026-039", "FQA04-2026-044"] }],
      history: [
        { at: "25 May 2026, 15:00", by: "Project Manager", event: "Recorded management decision", detail: "Approved by IT Director on 25 May 2026 (MoM 25 May 2026)" },
        { at: "5 Jun 2026, 10:00", by: "Project Manager", event: "PM finalized project initialization", detail: "Tax Certificate Management System v1.7" },
        { at: "9 Dec 2026, 15:00", by: "Project Manager", event: "Quality Assurance: FQA04-2026-039 arrived", detail: "The PM approved FQA04 for Tax Certificate Management System v1.7. Waiting for the QA Chief to pick up." },
        { at: "10 Dec 2026, 09:10", by: "QA Leader", event: "FQA04-2026-039 returned by the QA Leader", detail: "The UAT link IDS-UAT-0417 does not open" },
        { at: "10 Dec 2026, 15:00", by: "Project Manager", event: "Quality Assurance: FQA04-2026-044 arrived", detail: "The PM approved FQA04 for Tax Certificate Management System v1.7. Added to the QA team's work on this ticket." },
      ] },
    { id: "AP-040", title: "ដាក់ឱ្យប្រើប្រាស់ប្រព័ន្ធទទួលការបង់ប្រាក់ v1.2", titleEn: "Release the Receiving Payment System v1.2", priority: "High", start: "2026-09-01", target: "2026-12-15", actualStart: "2026-09-01", status: "In Progress", outcome: "New receipt layout and bank reconciliation report on production", decisionOn: "2026-08-25", decidedBy: "IT Director", decisionRef: "DT 2026/0980", projects: ["Receiving Payment System v1.2"],
      inits: [{ id: "AP-040-1", features: [{ num: 1, type: "Feature", title: "Printed receipt layout" }, { num: 2, type: "Feature", title: "Bank reconciliation report" }, { num: 3, type: "Update", title: "Card payment receipt wording (KH)" }, { num: 4, type: "Update", title: "Receipt footer (KH)" }], team: "Development", project: "Receiving Payment System", version: "v1.2", scope: "Receipt layout, bank reconciliation report, receipt wording", size: "Medium", effort: "3", effortUnit: "months", deliverable: "RPS v1.2 on production", charter: "Not required", status: "Approved", by: "Developer Leader", submittedOn: "2026-09-02", finalizedOn: "2026-09-03", finalizedBy: "Project Manager" }],
      assign: [{ team: "Development", status: "In Progress", crews: [{ project: "Receiving Payment System", version: "v1.2", leader: "Officer A", colead: "", members: ["Officer D"], main: "" }], leader: "Officer A", members: ["Officer D"], main: "" }, { team: "Quality Assurance", status: "In Progress", crews: [{ project: "Receiving Payment System", version: "v1.2", leader: "QA Chief A", colead: "", members: ["QA Tester B"], main: "" }], leader: "QA Chief A", members: ["QA Tester B"], main: "", requests: ["FQA03-2026-024", "FQA04-2026-038", "FQA04-2026-042"] }, { team: "Deployment", status: "Assigned", crews: [{ project: "Receiving Payment System", version: "v1.2", leader: "Deploy Officer A", colead: "", members: ["Officer M"], main: "" }], leader: "Deploy Officer A", members: ["Officer M"], main: "" }],
      history: [
        { at: "25 Aug 2026, 15:00", by: "Project Manager", event: "Recorded management decision", detail: "Approved by IT Director on 25 Aug 2026 (DT 2026/0980)" },
        { at: "3 Sep 2026, 10:00", by: "Project Manager", event: "PM finalized project initialization", detail: "Receiving Payment System v1.2" },
        { at: "19 Nov 2026, 09:00", by: "Project Manager", event: "Quality Assurance: FQA03-2026-024 arrived", detail: "The PM approved FQA03 for Receiving Payment System v1.2. Waiting for the QA Chief to pick up." },
        { at: "27 Nov 2026, 17:30", by: "Deploy Officer A", event: "Deployment: release completed", detail: "FQA03-2026-024: v1.2 live in production" },
        { at: "2 Dec 2026, 09:00", by: "Project Manager", event: "Quality Assurance: FQA04-2026-038 arrived", detail: "The PM approved FQA04 for Receiving Payment System v1.2. Back with the QA Chief to pick up." },
        { at: "9 Dec 2026, 09:00", by: "Project Manager", event: "Quality Assurance: FQA04-2026-042 arrived", detail: "The PM approved FQA04 for Receiving Payment System v1.2. Added to the QA team's work on this ticket." },
      ] },
    { id: "AP-041", title: "បង្កើតប្រព័ន្ធ ToI e-Filing (Admin) v1.0", titleEn: "Build ToI e-Filing (Admin) v1.0", priority: "Normal", start: "2026-10-01", target: "2027-01-29", actualStart: "2026-10-01", status: "On Hold", outcome: "Administrators manage ToI users and see the audit log", decisionOn: "2026-09-28", decidedBy: "IT Director", decisionRef: "MoM 28 Sep 2026", projects: ["Tax on Income - ToI e-Filing (Admin) v1.0"],
      inits: [{ id: "AP-041-1", features: [{ num: 1, type: "Feature", title: "Admin user list" }, { num: 2, type: "Feature", title: "Admin audit log" }], team: "Development", project: "Tax on Income - ToI e-Filing (Admin)", version: "v1.0", scope: "Admin user list and audit log", size: "Medium", effort: "4", effortUnit: "months", deliverable: "ToI Admin v1.0 on production", charter: "Not required", status: "Approved", by: "Developer Leader", submittedOn: "2026-10-02", finalizedOn: "2026-10-05", finalizedBy: "Project Manager" }],
      assign: [{ team: "Development", status: "Done", crews: [{ project: "Tax on Income - ToI e-Filing (Admin)", version: "v1.0", leader: "Officer A", colead: "", members: ["Officer D"], main: "" }], leader: "Officer A", members: ["Officer D"], main: "", doneOn: "2026-11-09" }, { team: "Quality Assurance", status: "Done", crews: [{ project: "Tax on Income - ToI e-Filing (Admin)", version: "v1.0", leader: "QA Chief A", colead: "", members: ["QA Tester B"], main: "" }], leader: "QA Chief A", members: ["QA Tester B"], main: "", doneOn: "2026-11-19", requests: ["FQA03-2026-043"] }],
      history: [
        { at: "28 Sep 2026, 15:00", by: "Project Manager", event: "Recorded management decision", detail: "Approved by IT Director on 28 Sep 2026 (MoM 28 Sep 2026)" },
        { at: "5 Oct 2026, 10:00", by: "Project Manager", event: "PM finalized project initialization", detail: "Tax on Income - ToI e-Filing (Admin) v1.0" },
        { at: "11 Nov 2026, 09:00", by: "Project Manager", event: "Quality Assurance: FQA03-2026-043 arrived", detail: "The PM approved FQA03 for Tax on Income - ToI e-Filing (Admin) v1.0. Waiting for the QA Chief to pick up." },
        { at: "19 Nov 2026, 16:00", by: "QA Chief", event: "Quality Assurance: completed", detail: "RQA05-2026-043 issued" },
        { at: "22 Nov 2026, 09:10", by: "Project Manager", event: "Status changed", detail: "In Progress → On Hold: production not approved while the project is on hold" },
      ] },
    { id: "AP-042", title: "បន្ថែមអេក្រង់ប្រាក់ពន្ធជំពាក់សម្រាប់រាជធានីភ្នំពេញ ក្នុង ToI e-Filing", titleEn: "Add the Phnom Penh arrears screens to ToI e-Filing", priority: "Critical", start: "2026-12-06", target: "2026-12-31", actualStart: "2026-12-06", status: "In Progress", outcome: "The Phnom Penh office sends arrears notices from ToI e-Filing", decisionOn: "2026-12-04", decidedBy: "IT Director", decisionRef: "DT 2026/1236", projects: ["Tax on Income - ToI e-Filing v1.3.4"],
      inits: [{ id: "AP-042-1", features: [{ num: 10, type: "Feature", title: "Arrears screens for Phnom Penh" }, { num: 11, type: "Feature", title: "Phnom Penh office on the notice letters" }, { num: 12, type: "Feature", title: "Email to the taxpayer on receipt of the notice" }, { num: 13, type: "Feature", title: "Index on the arrears table" }, { num: 14, type: "Update", title: "Menu names (KH)" }], team: "Development", project: "Tax on Income - ToI e-Filing", version: "v1.3.4", scope: "Arrears screens and notices for Phnom Penh, menu names", size: "Small", effort: "2", effortUnit: "weeks", deliverable: "Released with ToI e-Filing v1.3.4", charter: "Not required", status: "Approved", by: "Developer Leader", submittedOn: "2026-12-06", finalizedOn: "2026-12-06", finalizedBy: "Project Manager" }],
      assign: [{ team: "Development", status: "Done", crews: [{ project: "Tax on Income - ToI e-Filing", version: "v1.3.4", leader: "Officer A", colead: "", members: ["Officer D"], main: "" }], leader: "Officer A", members: ["Officer D"], main: "", doneOn: "2026-12-10" }, { team: "Quality Assurance", status: "Done", crews: [{ project: "Tax on Income - ToI e-Filing", version: "v1.3.4", leader: "QA Chief A", colead: "", members: ["QA Tester A", "QA Tester B"], main: "" }], leader: "QA Chief A", members: ["QA Tester A", "QA Tester B"], main: "", doneOn: "2026-12-12", requests: ["FQA03-2026-046", "FQA04-2026-048"] }, { team: "Deployment", status: "In Progress", crews: [{ project: "Tax on Income - ToI e-Filing", version: "v1.3.4", leader: "Deploy Officer A", colead: "", members: ["Officer M"], main: "" }], leader: "Deploy Officer A", members: ["Officer M"], main: "" }],
      history: [
        { at: "4 Dec 2026, 15:00", by: "Project Manager", event: "Recorded management decision", detail: "Approved by IT Director on 4 Dec 2026 (DT 2026/1236)" },
        { at: "6 Dec 2026, 10:20", by: "Project Manager", event: "PM finalized project initialization", detail: "Tax on Income - ToI e-Filing v1.3.4" },
        { at: "6 Dec 2026, 14:00", by: "Project Manager", event: "Quality Assurance: FQA03-2026-046 arrived", detail: "The PM approved FQA03 Beta 1 for Tax on Income - ToI e-Filing v1.3.4. Waiting for the QA Chief to pick up." },
        { at: "9 Dec 2026, 09:30", by: "Project Manager", event: "FQA03-2026-046 kept as a test build", detail: "It goes to production with the v1.3.4 release FQA03-2026-027" },
        { at: "11 Dec 2026, 09:00", by: "Project Manager", event: "Quality Assurance: FQA04-2026-048 arrived", detail: "The PM approved FQA04 for Tax on Income - ToI e-Filing v1.3.4. Back with the QA Chief to pick up." },
        { at: "12 Dec 2026, 16:00", by: "QA Chief", event: "Quality Assurance: completed", detail: "RQA05-2026-048 issued" },
        { at: "17 Dec 2026, 08:30", by: "Deploy Officer A", event: "Deployment: release started", detail: "FQA04-2026-048 menu names" },
      ] },
  ],
  unplanned: [
    { id: "UP-011", title: "បំណះសុវត្ថិភាពបន្ទាន់", titleEn: "Urgent security patch", requester: "ITIB", requestedOn: "2026-12-08", refDocs: [{ type: "DT", title: "DT letter from ITIB", path: "P:\\DICT-DEV-PROJECT-MANAGEMENT\\Unplanned Requests\\UP-011 Urgent security patch\\ITIB security notice.pdf" }, { type: "MoM", title: "MoM security review 8 Dec", path: "P:\\DICT-DEV-PROJECT-MANAGEMENT\\Unplanned Requests\\UP-011 Urgent security patch\\MoM 2026-12-08.docx" }], bureau: "ITIB", dd: "", reason: "Security issue", priority: "Critical", start: "2026-12-11", target: "2026-12-15", decision: "Pending Director", status: "Not started", impact: "Reported security exposure", history: [
      { at: "8 Dec 2026, 15:40", by: "Project Manager", event: "Registered", detail: "Request from ITIB" },
    ] },
    { id: "UP-012", title: "ជួសជុលបញ្ហាចូលប្រព័ន្ធ ToI e-Filing", titleEn: "Fix login failure on ToI e-Filing", requester: "R&DB", bureau: "R&DB", dd: "DD. Sout Saret (P)", reason: "Production incident", priority: "High", start: "2026-12-06", target: "2026-12-09", actualStart: "2026-12-06", decision: "Approved", decisionOn: "2026-12-05", decidedBy: "IT Director", decisionRef: "DT 2026/1240", recordedBy: "Project Manager", recordedOn: "2026-12-05", status: "In Progress", impact: "Officers cannot sign in", remark: "Hotfix released in ToI e-Filing v1.3.4",
      assign: [{ team: "Development", status: "Done", leader: "Officer A", members: ["Officer D"], main: "Officer D", doneOn: "2026-12-09" }, { team: "Quality Assurance", status: "Open", crews: [{ project: "Tax on Income - ToI e-Filing", version: "v1.3.4", leader: "QA Chief A", colead: "", members: ["QA Tester A"], main: "" }], leader: "QA Chief A", members: ["QA Tester A"], main: "", requests: ["FQA03-2026-027", "FQA04-2026-037"] }, { team: "Security Assurance", status: "Done", crews: [{ project: "Tax on Income - ToI e-Filing", version: "v1.3.4", leader: "Officer H", colead: "", members: [], main: "" }], leader: "Officer H", members: [], main: "", doneOn: "2026-12-09" }, { team: "Deployment", status: "Done", crews: [{ project: "Tax on Income - ToI e-Filing", version: "v1.3.4", leader: "Deploy Officer A", colead: "", members: ["Officer M"], main: "" }], leader: "Deploy Officer A", members: ["Officer M"], main: "", doneOn: "2026-12-09" }],
      inits: [{ id: "UP-012-1", features: [{ num: 7, type: "Update", title: "Officer sign-in" }, { num: 8, type: "Update", title: "Session timeout after 30 minutes" }, { num: 9, type: "Update", title: "Sign-in error message (KH and EN)" }], team: "Development", project: "Tax on Income - ToI e-Filing", version: "v1.3.4", scope: "Fix the session timeout that blocks officer sign-in", size: "Small", effort: "3", effortUnit: "days", deliverable: "Hotfix release and test note", charter: "Not required", status: "Approved", by: "Developer Leader", submittedOn: "2026-12-06", finalizedOn: "2026-12-06", finalizedBy: "Project Manager" }], projects: ["Tax on Income - ToI e-Filing v1.3.4"],
      history: [
        { at: "6 Dec 2026, 08:20", by: "Project Manager", event: "Registered", detail: "Request from R&DB" },
        { at: "6 Dec 2026, 09:05", by: "IT Director", event: "Decision changed", detail: "Pending Director → Approved" },
        { at: "6 Dec 2026, 09:30", by: "Project Manager", event: "Assigned to Development", detail: "Starts now — waiting for chief pick-up" },
        { at: "6 Dec 2026, 10:00", by: "Bureau Chief", event: "Development: picked up", detail: "Project lead: Officer A · Members: Officer D (P)" },
        { at: "6 Dec 2026, 10:10", by: "Developer Leader", event: "Development: project initialization drafted", detail: "1 project sent to the PM to finalize" },
        { at: "6 Dec 2026, 10:20", by: "Project Manager", event: "PM finalized project initialization", detail: "Tax on Income - ToI e-Filing v1.3.4" },
        { at: "6 Dec 2026, 10:30", by: "Developer Leader", event: "Development: work started", detail: "" },
        { at: "8 Dec 2026, 16:00", by: "Team Member", event: "Development: sent for leader review", detail: "" },
        { at: "8 Dec 2026, 17:10", by: "Developer Leader", event: "Development: leader review completed", detail: "" },
        { at: "8 Dec 2026, 17:20", by: "Project Manager", event: "Assigned to Security Assurance and Deployment", detail: "Starts now" },
        { at: "8 Dec 2026, 17:30", by: "Project Manager", event: "Quality Assurance: FQA03-2026-027 arrived", detail: "The PM approved FQA03 for Tax on Income - ToI e-Filing v1.3.4. Waiting for the QA Chief to pick up." },
        { at: "9 Dec 2026, 11:00", by: "QA Chief", event: "Quality Assurance: completed", detail: "Sign-in fix verified on UAT" },
        { at: "9 Dec 2026, 11:30", by: "Bureau Chief", event: "Security Assurance: completed", detail: "Session handling checked" },
        { at: "9 Dec 2026, 18:00", by: "Deploy Officer A", event: "Deployment: completed", detail: "Hotfix live in production" },
        { at: "15 Dec 2026, 16:00", by: "Project Manager", event: "Quality Assurance: FQA04-2026-037 arrived", detail: "The PM approved FQA04 for Tax on Income - ToI e-Filing v1.3.4 (sign-in error message wording). Back with the QA Chief to pick up." },
        { at: "15 Dec 2026, 16:05", by: "Project Manager", event: "Status changed", detail: "Completed → In Progress: a correction is in QA review" }
      ] },
    { id: "UP-013", title: "បន្តសុពលភាពវិញ្ញាបនបត្រ SSL នៃវិបផតថលពន្ធសាធារណៈ", titleEn: "Renew SSL certificates on the public tax portals", requester: "ITIB", requestedOn: "2026-12-09", bureau: "ITIB", dd: "", reason: "Security issue", priority: "Critical", start: "2026-12-10", target: "2026-12-18", actualStart: "2026-12-10", decision: "Approved", decisionOn: "2026-12-09", decidedBy: "Deputy Director", decisionRef: "DT 2026/1262", recordedBy: "Project Manager", recordedOn: "2026-12-09", status: "In Progress", impact: "Certificates expire on 20 Dec; the portals would show security warnings",
      assign: [{ team: "Security Assurance", status: "In Progress", leader: "Officer H", members: ["Officer O"], main: "Officer H" }, { team: "Quality Assurance", status: "Waiting", leader: "", members: [], main: "" }, { team: "Deployment", status: "Assigned", leader: "Deploy Officer A", members: ["Officer M"], main: "" }],
      history: [
        { at: "9 Dec 2026, 10:00", by: "Project Manager", event: "Registered", detail: "Request from ITIB" },
        { at: "9 Dec 2026, 16:30", by: "Project Manager", event: "Management decision recorded", detail: "Pending Director → Approved · Deputy Director, 9 Dec · DT 2026/1262" },
        { at: "10 Dec 2026, 08:30", by: "Project Manager", event: "Assigned to Security Assurance and Deployment", detail: "Starts now — waiting for chief pick-up" },
        { at: "10 Dec 2026, 10:00", by: "Bureau Chief", event: "Security Assurance: picked up", detail: "Project lead: Officer H · Members: Officer M" },
        { at: "11 Dec 2026, 09:00", by: "Bureau Chief", event: "Deployment: picked up", detail: "Project lead: Deploy Officer A · Members: Officer M" },
      ] },
    // Every decision: UP-014 rejected, UP-015 deferred, UP-016 approved and on hold.
    { id: "UP-014", title: "កែទម្រង់លិខិតប្រកាសតាមសេចក្តីណែនាំថ្មី", titleEn: "Change the return form for the new DLT instruction", requester: "DLT", requestedOn: "2026-12-01", bureau: "R&DB", dd: "DD. Sout Saret (P)", reason: "Regulatory change", priority: "Normal", decision: "Rejected", decisionOn: "2026-12-04", decidedBy: "IT Director", decisionRef: "MoM 4 Dec 2026", recordedBy: "Project Manager", recordedOn: "2026-12-04", status: "Not started", impact: "Officers would fill the new fields by hand", remark: "Rejected: the 2027 form update (AP-034) already covers it", assign: [],
      history: [
        { at: "1 Dec 2026, 10:00", by: "Project Manager", event: "Registered", detail: "Request from DLT" },
        { at: "4 Dec 2026, 16:00", by: "Project Manager", event: "Management decision recorded", detail: "Pending Director → Rejected · IT Director, 4 Dec · MoM 4 Dec 2026" },
      ] },
    { id: "UP-015", title: "នាំចេញរបាយការណ៍សង្ខេបការបង់ប្រាក់ប្រចាំខែ", titleEn: "Export a monthly payment summary from RPS", requester: "DAGA", requestedOn: "2026-12-05", bureau: "R&DB", dd: "", reason: "Other", priority: "Low", decision: "Deferred", decisionOn: "2026-12-10", decidedBy: "Deputy Director", decisionRef: "Signed paper", recordedBy: "Project Manager", recordedOn: "2026-12-10", status: "Not started", impact: "DAGA builds the summary in a spreadsheet each month", remark: "Deferred until the KHQR release (AP-028) is live", assign: [],
      history: [
        { at: "5 Dec 2026, 09:30", by: "Project Manager", event: "Registered", detail: "Request from DAGA" },
        { at: "10 Dec 2026, 15:00", by: "Project Manager", event: "Management decision recorded", detail: "Pending Director → Deferred · Deputy Director, 10 Dec" },
      ] },
    { id: "UP-016", title: "ជួសជុលការស្វែងរកវិញ្ញាបនបត្រយឺត", titleEn: "Fix slow certificate search for officers", requester: "ITIB", requestedOn: "2026-11-24", bureau: "R&DB", dd: "DD. Hak Pagna (P)", reason: "Production incident", priority: "High", start: "2026-11-26", target: "2026-12-05", actualStart: "2026-11-26", decision: "Approved", decisionOn: "2026-11-25", decidedBy: "IT Director", decisionRef: "MoM 25 Nov 2026", recordedBy: "Project Manager", recordedOn: "2026-11-25", status: "On Hold", impact: "Officers wait over a minute per search", remark: "On hold with the Tax Certificate Management System for Officer project",
      assign: [{ team: "Development", status: "Assigned", leader: "Officer N", members: [], main: "" }],
      history: [
        { at: "24 Nov 2026, 11:00", by: "Project Manager", event: "Registered", detail: "Request from ITIB" },
        { at: "25 Nov 2026, 16:00", by: "Project Manager", event: "Management decision recorded", detail: "Pending Director → Approved · IT Director, 25 Nov · MoM 25 Nov 2026" },
        { at: "1 Dec 2026, 10:05", by: "Project Manager", event: "Status changed", detail: "In Progress → On Hold: the project is on hold" },
      ] },
  ],
  charters: [
    { id: "CH-012", version: "Human Resource System v1.0.0", pm: "PM B", objective: "Staff records, leave and payroll inputs in one system for DICT HR", target: "2026-12-30", status: "Approved by Management", decisionOn: "2026-09-25", decidedBy: "Director", submittedOn: "2026-09-18",
      signs: { pm: { by: "PM B", on: "2026-09-18", recordedBy: "Project Manager" }, deputy: { by: "Deputy Director", on: "2026-09-22", ref: "Signed paper", recordedBy: "Project Manager" }, director: { by: "Director", on: "2026-09-25", ref: "MoM 25 Sep 2026", recordedBy: "Project Manager" } }, file: "Charter HRS v1.0.0 signed.pdf",
      baseline: { ba: "2026-10-20", dbd: "2026-10-31", dev: "2026-11-20", roll: "2026-11-25", qa: "2026-12-09", sec: "2026-12-05", ins: "2026-12-10", media: "2026-12-15", train: "2026-12-22", prod: "2026-12-30" }, baselineTarget: "2026-12-30" },
    { id: "CH-014", version: "Tax on Income - ToI e-Filing v1.3.3", pm: "PM A", objective: "Tax reporting enhancements", sponsor: "GDT Deputy Director General", owner: "DLT Director", requestedOn: "2026-11-02", problem: "Officers find mismatches between the ToI e-Filing reports and the filed returns, and correct them by hand each month.", problemRef: "MoM 30 Oct 2026 with DLT", target: "2026-12-31", status: "Waiting for Director", submittedOn: "2026-12-08", file: "",
      signs: { pm: { by: "PM A", on: "2026-12-08", recordedBy: "Project Manager" }, deputy: { by: "Deputy Director", on: "2026-12-11", ref: "Signed paper", recordedBy: "Project Manager" } } },
    { id: "CH-015", version: "Enterprise Audit System v1.0", pm: "PM C", objective: "Track audit cases, findings and follow-ups in one system instead of spreadsheets", status: "Draft", createdOn: "2026-12-10", file: "", signs: {} },
    // Waiting for the Deputy Director, and returned for revision by the Deputy Director.
    { id: "CH-016", version: "Tax Certificate Management System v1.8", pm: "PM C", objective: "Print tax certificates in bulk for large taxpayers", target: "2027-02-26", status: "Waiting for Deputy Director", submittedOn: "2026-12-15", file: "",
      signs: { pm: { by: "PM C", on: "2026-12-15", recordedBy: "Project Manager" } } },
    { id: "CH-017", version: "Tax Certificate Management System for Officer v1.0", pm: "PM C", objective: "Officers issue and approve tax certificates in their own system", target: "2027-03-31", status: "Returned for Revision", submittedOn: "2026-11-24", file: "", signs: {},
      returned: { by: "Deputy Director", on: "2026-11-28", reason: "Wait for the officer user list from the Tax Certificate office, then update the scope and the timeline", recordedBy: "Project Manager", recordedOn: "2026-11-28" } },
  ],
  documents: [
    { id: "DOC-101", type: "System Requirement Document", title: "SRD ToI e-Filing reporting", code: "BA-2026-041", unit: "Business Analyst", ticket: "AP-026", version: "", updatedOn: "2026-11-24", status: "Collected", collectedOn: "2026-11-25", link: "P:\\DICT-DEV-PROJECT-MANAGEMENT\\Project Documents\\Tax on Income - ToI e-Filing\\v1.3.3\\SRD ToI e-Filing reporting.pdf" },
    { id: "DOC-103", type: "System Requirement Document", title: "SRD Expense approval flow", code: "BA-2026-048", unit: "Business Analyst", ticket: "AP-029", version: "", updatedOn: "2026-12-10", status: "Missing", collectedOn: "", link: "" },
    { id: "DOC-102", type: "Testing Report", title: "Test report ToI e-Filing v1.3.3", unit: "Quality Assurance", ticket: "", version: "Tax on Income - ToI e-Filing v1.3.3", updatedOn: "2026-12-09", status: "Collected (soft copy only)", collectedOn: "2026-12-10", link: "P:\\DICT-DEV-PROJECT-MANAGEMENT\\Project Documents\\Tax on Income - ToI e-Filing\\v1.3.3\\Test report v1.3.3.xlsx" },
    { id: "DOC-104", type: "Context Diagram", title: "Context diagram ToI admin reports", code: "BA-2026-042", unit: "Business Analyst", ticket: "AP-026", version: "Tax on Income - ToI e-Filing (Admin)", updatedOn: "2026-11-20", status: "Collected", collectedOn: "2026-11-25", link: "P:\\DICT-DEV-PROJECT-MANAGEMENT\\Project Documents\\Tax on Income - ToI e-Filing\\v1.3.3\\Context diagram admin.pdf" },
    { id: "DOC-105", type: "Business Flow Diagram", title: "Flow QR payment, Receiving Payment and HomeTax App", code: "BA-2026-057", unit: "Business Analyst", ticket: "AP-028", version: "", updatedOn: "2026-12-11", status: "Missing", collectedOn: "", link: "" },
    { id: "DOC-106", type: "Business Flow Diagram", title: "Flow expense approval", code: "BA-2026-049", unit: "Business Analyst", ticket: "AP-029", version: "Expense Management System", updatedOn: "2026-11-28", status: "Collected", collectedOn: "2026-11-29", link: "P:\\DICT-DEV-PROJECT-MANAGEMENT\\Project Documents\\Expense Management System\\Flow expense approval.pdf" },
    { id: "DOC-107", type: "UX/UI Design", title: "UI expense approval screens", code: "BA-2026-048", unit: "Business Analyst", ticket: "AP-029", version: "Expense Management System", updatedOn: "2026-12-08", status: "Collected (soft copy only)", collectedOn: "2026-12-08", link: "P:\\DICT-DEV-PROJECT-MANAGEMENT\\Project Documents\\Expense Management System\\UI expense approval v2.fig.pdf" },
    { id: "DOC-108", type: "Minute of Meeting (MoM)", title: "MoM demo to Finance 5 Dec", code: "BA-2026-048", unit: "Business Analyst", ticket: "AP-029", version: "", updatedOn: "2026-12-05", status: "Collected", collectedOn: "2026-12-06", link: "P:\\DICT-DEV-PROJECT-MANAGEMENT\\Project Documents\\Expense Management System\\MoM\\MoM 2026-12-05 demo Finance.pdf" },
    { id: "DOC-109", type: "System Architecture Diagram", title: "Architecture ToI e-Filing v1.3.3", code: "", unit: "Development", ticket: "AP-026", version: "Tax on Income - ToI e-Filing v1.3.3", updatedOn: "2026-12-01", status: "Collected (soft copy only)", collectedOn: "2026-12-02", link: "P:\\DICT-DEV-PROJECT-MANAGEMENT\\Project Documents\\Tax on Income - ToI e-Filing\\v1.3.3\\Architecture v1.3.3.vsdx" },
    { id: "DOC-110", type: "Entity Relationship Diagram", title: "ERD ToI e-Filing v1.3.3", code: "", unit: "Development", ticket: "AP-026", version: "Tax on Income - ToI e-Filing v1.3.3", updatedOn: "", status: "Missing", collectedOn: "", link: "" },
    { id: "DOC-111", type: "Data Dictionary", title: "Data dictionary ToI e-Filing v1.3.3", code: "", unit: "Database Management", ticket: "", version: "Tax on Income - ToI e-Filing v1.3.3", updatedOn: "2026-12-04", status: "Missing", collectedOn: "", link: "" },
    { id: "DOC-112", type: "Testing Report", title: "Test report login hotfix", code: "", unit: "Quality Assurance", ticket: "UP-012", version: "Tax on Income - ToI e-Filing v1.3.3", updatedOn: "2026-12-09", status: "Collected", collectedOn: "2026-12-10", link: "P:\\DICT-DEV-PROJECT-MANAGEMENT\\Project Documents\\Unplanned Requests\\UP-012 Fix login failure\\Test report hotfix.pdf" },
    { id: "DOC-113", type: "Project Charter", title: "Charter ToI e-Filing v1.3.3", code: "", unit: "", ticket: "", version: "Tax on Income - ToI e-Filing v1.3.3", updatedOn: "2026-11-02", status: "Collected", collectedOn: "2026-11-03", link: "P:\\DICT-DEV-PROJECT-MANAGEMENT\\Project Documents\\Tax on Income - ToI e-Filing\\v1.3.3\\Project charter signed.pdf" },
    { id: "DOC-114", type: "Legal Document", title: "Data-sharing agreement with HomeTax", code: "", unit: "", ticket: "AP-028", version: "GDT HomeTax / Cambodia Tax Administration System (App)", updatedOn: "", status: "Missing", collectedOn: "", link: "" },
    { id: "DOC-115", type: "Other", title: "Vendor quotation for QR gateway", code: "", unit: "", ticket: "AP-028", version: "Receiving Payment System", updatedOn: "2026-12-09", status: "Collected (soft copy only)", collectedOn: "2026-12-09", link: "P:\\DICT-DEV-PROJECT-MANAGEMENT\\Project Documents\\Receiving Payment System\\Quotation QR gateway.pdf" },
    { id: "DOC-124", type: "Entity Relationship Diagram", title: "ERD Human Resource System", code: "", unit: "Database Management", ticket: "AP-031", version: "Human Resource System v1.0.0", updatedOn: "2026-10-30", status: "Collected", collectedOn: "2026-10-31", link: "P:\\DICT-DEV-PROJECT-MANAGEMENT\\Project Documents\\Human Resource System\\v1.0.0\\ERD HRS.pdf" },
    { id: "DOC-125", type: "Data Dictionary", title: "Data dictionary HRS v1.0.0", code: "", unit: "Database Management", ticket: "AP-031", version: "Human Resource System v1.0.0", updatedOn: "2026-11-02", status: "Collected (soft copy only)", collectedOn: "2026-11-03", link: "P:\\DICT-DEV-PROJECT-MANAGEMENT\\Project Documents\\Human Resource System\\v1.0.0\\Data dictionary HRS.xlsx" },
    { id: "DOC-116", type: "Testing Report", title: "UAT round 1 report HRS", code: "", unit: "Quality Assurance", ticket: "AP-031", version: "Human Resource System v1.0.0", updatedOn: "2026-12-11", status: "Collected", collectedOn: "2026-12-12", link: "P:\\DICT-DEV-PROJECT-MANAGEMENT\\Project Documents\\Human Resource System\\v1.0.0\\UAT round 1 report.pdf" },
    { id: "DOC-117", type: "QA Result Report (RQA05)", title: "RQA05-2026-027 · Tax on Income - ToI e-Filing v1.3.4", code: "", unit: "Quality Assurance", ticket: "UP-012", version: "Tax on Income - ToI e-Filing v1.3.4", updatedOn: "2026-12-09", status: "Collected", collectedOn: "2026-12-10", link: "DICT-PMS RQA05-2026-027" },
    { id: "DOC-118", type: "Other", title: "Vulnerability scan report HRS", code: "", unit: "Security Assurance", ticket: "AP-031", version: "Human Resource System v1.0.0", updatedOn: "2026-12-04", status: "Collected", collectedOn: "2026-12-05", link: "P:\\DICT-DEV-PROJECT-MANAGEMENT\\Project Documents\\Human Resource System\\v1.0.0\\Vulnerability scan.pdf" },
    { id: "DOC-119", type: "Other", title: "Certificate renewal record", code: "", unit: "Security Assurance", ticket: "UP-013", version: "", updatedOn: "2026-12-12", status: "Missing", collectedOn: "", link: "" },
    { id: "DOC-120", type: "Other", title: "HRS user guide v1.0", code: "", unit: "Instruction", ticket: "AP-031", version: "Human Resource System v1.0.0", updatedOn: "2026-12-11", status: "Collected (soft copy only)", collectedOn: "2026-12-12", link: "P:\\DICT-DEV-PROJECT-MANAGEMENT\\Project Documents\\Human Resource System\\v1.0.0\\HRS user guide v1.0.docx" },
    { id: "DOC-121", type: "Other", title: "HRS training video", code: "", unit: "Media", ticket: "AP-031", version: "Human Resource System v1.0.0", updatedOn: "2026-12-13", status: "Missing", collectedOn: "", link: "" },
    { id: "DOC-122", type: "Other", title: "Training attendance list HRS", code: "", unit: "Training", ticket: "AP-031", version: "Human Resource System v1.0.0", updatedOn: "", status: "Missing", collectedOn: "", link: "" },
    { id: "DOC-123", type: "Other", title: "Deployment record ToI v1.3.4 hotfix", code: "", unit: "Deployment", ticket: "UP-012", version: "Tax on Income - ToI e-Filing v1.3.4", updatedOn: "2026-12-09", status: "Collected", collectedOn: "2026-12-10", link: "P:\\DICT-DEV-PROJECT-MANAGEMENT\\Project Documents\\Tax on Income - ToI e-Filing\\v1.3.4\\Deployment record.pdf" },
    { id: "DOC-126", type: "System Flow Chart", title: "System flow KHQR payment", code: "", unit: "Development", ticket: "AP-028", version: "", updatedOn: "2026-12-14", status: "Missing", collectedOn: "", link: "" },
    { id: "DOC-127", type: "Project Sign-off Form", title: "Sign-off HomeTax (Web) v2.0", code: "", unit: "Project Management", ticket: "AP-035", version: "GDT HomeTax / Cambodia Tax Administration System (Web) v2.0", updatedOn: "2026-11-27", status: "Collected", collectedOn: "2026-11-27", link: "P:\\DICT-DEV-PROJECT-MANAGEMENT\\Project Documents\\GDT HomeTax\\v2.0\\Sign-off v2.0 signed.pdf" },
  ],
  risks: [{ id: "RSK-001", version: "Tax on Income - ToI e-Filing v1.3.3", title: "Open regression defects", severity: "High", owner: "R&DB Lead", status: "Open", action: "Fix the open defects first; QA retests before the release request" },
    { id: "RSK-002", version: "Tax on Income - ToI e-Filing v1.3.3", title: "Team members moved to other urgent projects", severity: "Medium", owner: "PM A", status: "Monitoring", action: "Agree the crew with the R&D Chief before each phase" },
    { id: "RSK-003", version: "Human Resource System v1.0.0", title: "Payroll inputs not ready for the beta", severity: "Low", owner: "PM B", status: "Closed", action: "Beta 1 covers staff records only; payroll comes with the release build" },
    { id: "RSK-004", version: "Receiving Payment System v1.2", title: "Receipt printers differ between branches", severity: "Low", owner: "PM B", status: "Open", action: "Test the receipt on both printer models before release" }],
  // The PM signs, then the Deputy Director, then the Director. The PM records management's signatures.
  signoffs: [
    // One sample per stage: Signed Off (SO-021), Waiting for Director (SO-029), Waiting for Deputy Director (SO-026),
    // Returned (SO-027) and Draft (SO-028). The older versions have no charter, so their form text is saved on the sign-off;
    // SO-028 shows a form filled in from its approved charter and the timesheets, with the comments only suggested.
    { id: "SO-021", version: "GDT HomeTax / Cambodia Tax Administration System (Web) v2.0", preparedBy: "PM B", status: "Signed Off",
      signs: { pm: { by: "PM B", on: "2026-09-03", recordedBy: "Project Manager" }, deputy: { by: "Deputy Director", on: "2026-09-07", ref: "Signed paper", recordedBy: "Project Manager" }, director: { by: "Director", on: "2026-09-10", ref: "DT 2026/0912", recordedBy: "Project Manager" } },
      fields: { sponsor: "GDT Director General", owner: "GDT Deputy Director General (Taxpayer Services)", leader: "IT Director", coordinators: "Coordinator A, Coordinator B",
        objective: "Let taxpayers file and pay the monthly taxes online instead of at the tax branch.",
        scope: "HomeTax (Web) v2.0:\n- Taxpayer profile update\n- Monthly returns: prepayment on profit, salary tax, VAT\n- Online payment through partner banks\nExcluded: the annual tax on income return (ToI e-Filing).",
        deliverables: "HomeTax v2.0 on production, user guide, training video, three classroom sessions for taxpayers' accountants." },
      actualStart: "2026-03-02", actualEnd: "2026-08-27",
      resource: [{ name: "PM B", position: "Project Manager", resp: "Manage and follow up the project", group: "Project management team" }, { name: "Coordinator A", position: "Project Coordinator", resp: "Coordinate with GDT departments", group: "Project management team" },
        { name: "Officer B", position: "Team Leader", resp: "Business analysis: lead", group: "Research and development" }, { name: "Officer A", position: "Team Leader", resp: "Development: lead; payment API", group: "Research and development" }, { name: "Officer N", position: "Team Member", resp: "Development: filing screens", group: "Research and development" },
        { name: "Officer C", position: "Team Leader", resp: "Database design and migration", group: "Data management" }, { name: "QA Tester A", position: "Team Member", resp: "UAT and regression", group: "Quality assurance" },
        { name: "Officer H", position: "Team Leader", resp: "Security scan and production deployment", group: "IT infrastructure" }, { name: "Officer G", position: "Team Leader", resp: "Classroom training", group: "Training" }, { name: "Officer F", position: "Team Leader", resp: "Training video", group: "Media" }],
      hours: { "Officer B": 180, "Officer A": 420, "Officer N": 360, "Officer C": 150, "QA Tester A": 210, "Officer H": 60, "Officer G": 48, "Officer F": 40 },
      comments: { document: true, scope: true, quality: true, time: true } },
    { id: "SO-029", version: "GDT HomeTax / Cambodia Tax Administration System (Web) v2.1", preparedBy: "PM B", status: "Waiting for Director",
      signs: { pm: { by: "PM B", on: "2026-12-12", note: "Released one day late: the bank's test environment was down on 9 Dec.", recordedBy: "Project Manager" }, deputy: { by: "Deputy Director", on: "2026-12-14", ref: "Signed paper", recordedBy: "Project Manager" } },
      fields: { sponsor: "GDT Director General", owner: "GDT Deputy Director General (Taxpayer Services)", leader: "IT Director", coordinators: "Coordinator A",
        objective: "Add KHQR payment and e-receipts to HomeTax.", scope: "HomeTax (Web) v2.1:\n- Pay by KHQR from the return screen\n- E-receipt by email after payment\nExcluded: refunds.", deliverables: "HomeTax v2.1 on production, updated user guide." },
      actualStart: "2026-09-15", actualEnd: "2026-12-11",
      resource: [{ name: "PM B", position: "Project Manager", resp: "Manage and follow up the project", group: "Project management team" }, { name: "Officer A", position: "Team Leader", resp: "KHQR integration", group: "Research and development" },
        { name: "Officer N", position: "Team Member", resp: "E-receipt screens", group: "Research and development" }, { name: "Officer I", position: "Team Member", resp: "Payment tables", group: "Data management" },
        { name: "QA Tester B", position: "Team Member", resp: "UAT", group: "Quality assurance" }, { name: "Deploy Officer A", position: "Team Member", resp: "Production deployment", group: "IT infrastructure" }, { name: "Officer E", position: "Team Leader", resp: "User guide update", group: "IT services" }],
      hours: { "Officer A": 210, "Officer N": 160, "Officer I": 40, "QA Tester B": 96, "Deploy Officer A": 12, "Officer E": 24 },
      comments: { document: true, scope: true, quality: true, time: false } },
    { id: "SO-026", version: "Tax Certificate Management System v1.7", preparedBy: "PM C", status: "Waiting for Deputy Director",
      signs: { pm: { by: "PM C", on: "2026-12-08", note: "Released 28 Nov; the user manual is still being printed.", recordedBy: "Project Manager" } },
      fields: { sponsor: "GDT Director General", owner: "Director of Tax Certificates", leader: "IT Director", coordinators: "Coordinator B",
        objective: "Issue tax compliance certificates online with a QR code anyone can check.", scope: "Tax Certificate Management System v1.7:\n- Online request and payment\n- Certificate with QR code\n- Public check page\nExcluded: certificates for officers (separate system).",
        deliverables: "TCM v1.7 on production, printed user manual, public check page." },
      actualStart: "2026-06-01", actualEnd: "2026-11-28",
      resource: [{ name: "PM C", position: "Project Manager", resp: "Manage and follow up the project", group: "Project management team" }, { name: "Officer B", position: "Team Leader", resp: "Business analysis", group: "Research and development" },
        { name: "Officer N", position: "Team Member", resp: "Development", group: "Research and development" }, { name: "Officer C", position: "Team Leader", resp: "Database", group: "Data management" },
        { name: "QA Tester A", position: "Team Member", resp: "UAT", group: "Quality assurance" }, { name: "Officer J", position: "Team Member", resp: "User manual", group: "IT services" }],
      hours: { "Officer B": 120, "Officer N": 380, "Officer C": 90, "QA Tester A": 140, "Officer J": 56 },
      comments: { document: false, scope: true, quality: true, time: true } },
    { id: "SO-027", version: "Tax on Income - ToI e-Filing v1.3.4", preparedBy: "PM A", status: "Returned", signs: {},
      returned: { by: "Deputy Director", on: "2026-12-12", reason: "Attach RQA05-2026-027, and say in the scope that this hotfix fixes the session timeout only.", recordedBy: "Project Manager", recordedOn: "2026-12-12" },
      fields: { sponsor: "GDT Director General", owner: "DLT Director", leader: "IT Director", coordinators: "Coordinator A",
        objective: "Stop officers being signed out while they file.", scope: "ToI e-Filing v1.3.4 hotfix: the session timeout fix.", deliverables: "v1.3.4 on production." } },
    { id: "SO-028", version: "Human Resource System v1.0.0", preparedBy: "PM A", status: "Draft", signs: {} },
  ],
  tasks: [
    { id: "TSK-001", unit: "Development", ticket: "AP-026", featureInit: "AP-026-1", feature: 1, project: "Tax on Income - ToI e-Filing", version: "Tax on Income - ToI e-Filing v1.3.3", title: "API implementation", owner: "Officer A", due: "2026-12-18", status: "In Review", progress: 100, label: "Feature" },
    { id: "TSK-002", unit: "Development", ticket: "AP-026", featureInit: "AP-026-1", feature: 1, project: "Tax on Income - ToI e-Filing", version: "Tax on Income - ToI e-Filing v1.3.3", title: "Code review", owner: "Officer A", due: "2026-12-05", status: "In Progress", progress: 30, label: "" },
    { id: "TSK-003", unit: "Quality Assurance", ticket: "AP-026", project: "Tax on Income - ToI e-Filing", version: "Tax on Income - ToI e-Filing v1.3.3", title: "Regression testing", owner: "QA Tester A", due: "2026-12-20", status: "Not Started", label: "" },
    { id: "TSK-004", unit: "Business Analyst", ticket: "AP-031", project: "Human Resource System", version: "Human Resource System v1.0.0", title: "User profile requirements", owner: "Officer B", due: "2026-12-01", status: "Done", finishedOn: "2026-11-28", label: "Requirement" },
    { id: "TSK-005", unit: "Business Analyst", ticket: "AP-026", code: "BA-2026-041", project: "Tax on Income - ToI e-Filing", version: "Tax on Income - ToI e-Filing v1.3.3", title: "Interview report users about wrong totals", owner: "Officer B", assignedOn: "2026-11-06", start: "2026-11-06", due: "2026-11-14", status: "Done", finishedOn: "2026-11-13", label: "Requirement" },
    { id: "TSK-006", unit: "Business Analyst", ticket: "AP-026", code: "BA-2026-041", project: "Tax on Income - ToI e-Filing", version: "Tax on Income - ToI e-Filing v1.3.3", title: "Write the report change BRD", owner: "Officer B", assignedOn: "2026-11-06", start: "2026-11-15", due: "2026-11-24", status: "Done", finishedOn: "2026-11-25", label: "Signed Covers (DICT only)" },
    { id: "TSK-007", unit: "Business Analyst", ticket: "AP-028", code: "BA-2026-055", project: "Receiving Payment System", version: "", title: "Business Requirement", owner: "Officer B, Officer D", assignedOn: "2026-12-04", start: "2026-12-08", due: "2026-12-16", status: "In Progress", progress: 60, label: "Signed Covers (DICT & External)" },
    { id: "TSK-008", unit: "Business Analyst", ticket: "AP-028", code: "BA-2026-055, BA-2026-056", project: "Receiving Payment System, GDT HomeTax / Cambodia Tax Administration System (App)", version: "", title: "Draw Flow", owner: "Officer D", assignedOn: "2026-12-04", start: "", due: "2026-12-19", status: "Not Started", label: "Flow" },
    { id: "TSK-009", unit: "Business Analyst", ticket: "AP-028", code: "BA-2026-055", project: "Receiving Payment System", version: "", title: "Draw UI/UX", owner: "Officer D", assignedOn: "2026-12-04", start: "", due: "2026-12-24", status: "Not Started", label: "UI/UX" },
    { id: "TSK-010", unit: "Business Analyst", ticket: "AP-029", code: "BA-2026-048", project: "Expense Management System", version: "", title: "Business Requirement", owner: "Officer B", assignedOn: "2026-11-17", start: "2026-11-18", due: "2026-11-25", status: "Done", finishedOn: "2026-11-24", label: "Requirement" },
    { id: "TSK-011", unit: "Business Analyst", ticket: "AP-029", code: "BA-2026-048", project: "Expense Management System", version: "", title: "Draw Flow", owner: "Officer D", assignedOn: "2026-11-17", start: "2026-11-24", due: "2026-11-28", status: "Done", finishedOn: "2026-11-28", label: "Flow" },
    { id: "TSK-012", unit: "Business Analyst", ticket: "AP-029", code: "BA-2026-048", project: "Expense Management System", version: "", title: "Draw UI/UX", owner: "Officer D, Officer B", assignedOn: "2026-11-17", start: "2026-11-27", due: "2026-12-04", status: "Done", finishedOn: "2026-12-04", label: "UI/UX" },
    { id: "TSK-013", unit: "Business Analyst", ticket: "AP-029", code: "BA-2026-048", project: "Expense Management System", version: "", title: "Revise approval screens after demo", owner: "Officer D", assignedOn: "2026-12-08", start: "2026-12-09", due: "2026-12-15", status: "In Progress", progress: 50, label: "UI/UX" },
    { id: "TSK-015", unit: "Database Management", ticket: "AP-026", project: "Tax on Income - ToI e-Filing", version: "Tax on Income - ToI e-Filing v1.3.3", title: "Build report summary views", owner: "Officer I", assignedOn: "2026-11-30", start: "2026-12-01", due: "2026-12-10", status: "Done", finishedOn: "2026-12-10", label: "Schema change" },
    { id: "TSK-016", unit: "Database Management", ticket: "AP-026", project: "Tax on Income - ToI e-Filing", version: "Tax on Income - ToI e-Filing v1.3.3", title: "Tune indexes for report queries", owner: "Officer C", assignedOn: "2026-11-30", start: "2026-12-08", due: "2026-12-12", status: "Done", finishedOn: "2026-12-11", label: "Schema change" },
    { id: "TSK-017", unit: "Database Management", ticket: "AP-029", project: "Expense Management System", version: "", title: "Add approval tables and status history", owner: "Officer C", assignedOn: "2026-12-08", start: "2026-12-09", due: "2026-12-17", status: "In Progress", progress: 40, label: "Schema change" },
    { id: "TSK-018", unit: "Database Management", ticket: "AP-029", project: "Expense Management System", version: "", title: "Migrate open claims to the new statuses", owner: "Officer I", assignedOn: "2026-12-08", start: "2026-12-16", due: "2026-12-22", status: "Not Started", label: "Migration" },
    { id: "TSK-019", unit: "Database Management", ticket: "AP-031", project: "Human Resource System", version: "Human Resource System v1.0.0", title: "Design staff, leave and payroll schema", owner: "Officer C", assignedOn: "2026-10-02", start: "2026-10-05", due: "2026-10-30", status: "Done", finishedOn: "2026-10-30", label: "Schema change" },
    { id: "TSK-020", unit: "Quality Assurance", ticket: "AP-031", project: "Human Resource System", version: "Human Resource System v1.0.0", title: "UAT round 1: staff records and leave", owner: "QA Tester A", assignedOn: "2026-12-07", start: "2026-12-07", due: "2026-12-11", status: "Done", finishedOn: "2026-12-11", label: "UAT" },
    { id: "TSK-021", unit: "Quality Assurance", ticket: "AP-031", project: "Human Resource System", version: "Human Resource System v1.0.0", title: "UAT round 2: payroll inputs", owner: "QA Tester B", assignedOn: "2026-12-07", start: "2026-12-12", due: "2026-12-18", status: "In Progress", progress: 60, label: "UAT" },
    { id: "TSK-022", unit: "Quality Assurance", ticket: "AP-031", project: "Human Resource System", version: "Human Resource System v1.0.0", title: "Retest leave balance defect D-14", owner: "QA Tester A", assignedOn: "2026-12-12", start: "2026-12-14", due: "2026-12-16", status: "In Progress", progress: 20, label: "Defect" },
    { id: "TSK-023", unit: "Quality Assurance", ticket: "UP-012", project: "Tax on Income - ToI e-Filing", version: "Tax on Income - ToI e-Filing v1.3.4", title: "Verify the sign-in fix and session timeout", owner: "QA Tester A", assignedOn: "2026-12-08", start: "2026-12-08", due: "2026-12-09", status: "Done", finishedOn: "2026-12-09", label: "Regression" },
    { id: "TSK-024", unit: "Security Assurance", ticket: "AP-031", project: "Human Resource System", version: "Human Resource System v1.0.0", title: "Vulnerability scan before UAT", owner: "Officer H", assignedOn: "2026-11-28", start: "2026-11-30", due: "2026-12-05", status: "Done", finishedOn: "2026-12-04", label: "Vulnerability" },
    { id: "TSK-025", unit: "Security Assurance", ticket: "UP-012", project: "Tax on Income - ToI e-Filing", version: "Tax on Income - ToI e-Filing v1.3.4", title: "Check session handling of the hotfix", owner: "Officer H", assignedOn: "2026-12-08", start: "2026-12-08", due: "2026-12-09", status: "Done", finishedOn: "2026-12-09", label: "Vulnerability" },
    { id: "TSK-026", unit: "Security Assurance", ticket: "UP-013", project: "GDT HomeTax / Cambodia Tax Administration System (Web)", version: "", title: "List the certificates on every public portal", owner: "Officer M", assignedOn: "2026-12-10", start: "2026-12-10", due: "2026-12-12", status: "Done", finishedOn: "2026-12-12", label: "Access review" },
    { id: "TSK-027", unit: "Security Assurance", ticket: "UP-013", project: "GDT HomeTax / Cambodia Tax Administration System (Web)", version: "", title: "Issue and validate the new certificates", owner: "Officer H, Officer O", assignedOn: "2026-12-10", start: "2026-12-11", due: "2026-12-13", status: "In Progress", progress: 80, label: "Vulnerability" },
    { id: "TSK-028", unit: "Instruction", ticket: "AP-031", project: "Human Resource System", version: "Human Resource System v1.0.0", title: "Write the HRS user guide for HR staff", owner: "Officer E", assignedOn: "2026-11-28", start: "2026-11-30", due: "2026-12-11", status: "Done", finishedOn: "2026-12-11", label: "User guide" },
    { id: "TSK-029", unit: "Instruction", ticket: "AP-031", project: "Human Resource System", version: "Human Resource System v1.0.0", title: "Quick reference card for leave requests", owner: "Officer J", assignedOn: "2026-11-28", start: "2026-12-07", due: "2026-12-12", status: "Done", finishedOn: "2026-12-12", label: "Quick reference" },
    { id: "TSK-030", unit: "Instruction", ticket: "AP-026", project: "Tax on Income - ToI e-Filing", version: "Tax on Income - ToI e-Filing v1.3.3", title: "Update the reporting chapter of the ToI user guide", owner: "Officer E", assignedOn: "2026-12-13", start: "2026-12-15", due: "2026-12-23", status: "Not Started", label: "User guide" },
    { id: "TSK-031", unit: "Media", ticket: "AP-031", project: "Human Resource System", version: "Human Resource System v1.0.0", title: "Record the HRS training video", owner: "Officer F", assignedOn: "2026-11-28", start: "2026-12-08", due: "2026-12-18", status: "In Progress", progress: 50, label: "Video" },
    { id: "TSK-032", unit: "Media", ticket: "AP-031", project: "Human Resource System", version: "Human Resource System v1.0.0", title: "Leave request infographic", owner: "Officer K", assignedOn: "2026-11-28", start: "2026-12-01", due: "2026-12-09", status: "In Progress", progress: 30, label: "Infographic" },
    { id: "TSK-033", unit: "Training", ticket: "AP-031", project: "Human Resource System", version: "Human Resource System v1.0.0", title: "Plan classroom sessions for HR staff", owner: "Officer G", assignedOn: "2026-12-14", start: "2026-12-15", due: "2026-12-19", status: "Not Started", label: "Classroom" },
    { id: "TSK-034", unit: "Training", ticket: "AP-031", project: "Human Resource System", version: "Human Resource System v1.0.0", title: "Prepare the online training module", owner: "Officer L", assignedOn: "2026-12-14", start: "2026-12-15", due: "2026-12-24", status: "Not Started", label: "Online" },
    { id: "TSK-035", unit: "Deployment", ticket: "UP-012", project: "Tax on Income - ToI e-Filing", version: "Tax on Income - ToI e-Filing v1.3.4", title: "Deploy the hotfix to UAT", owner: "Officer M", assignedOn: "2026-12-08", start: "2026-12-08", due: "2026-12-08", status: "Done", finishedOn: "2026-12-08", label: "UAT environment" },
    { id: "TSK-036", unit: "Deployment", ticket: "UP-012", project: "Tax on Income - ToI e-Filing", version: "Tax on Income - ToI e-Filing v1.3.4", title: "Deploy the hotfix to production", owner: "Deploy Officer A", assignedOn: "2026-12-08", start: "2026-12-09", due: "2026-12-09", status: "Done", finishedOn: "2026-12-09", label: "Production" },
    { id: "TSK-037", unit: "Deployment", ticket: "UP-013", project: "GDT HomeTax / Cambodia Tax Administration System (Web)", version: "", title: "Book the certificate switch-over window", owner: "Deploy Officer A", assignedOn: "2026-12-11", start: "2026-12-15", due: "2026-12-17", status: "Not Started", label: "Production" },
    { id: "TSK-014", unit: "Business Analyst", ticket: "AP-028", code: "BA-2026-056", project: "GDT HomeTax / Cambodia Tax Administration System (App)", version: "", title: "Draw UI/UX", owner: "Officer A, Officer D", assignedOn: "2026-12-04", start: "", due: "2026-12-28", status: "Not Started", label: "UI/UX" },
    { id: "TSK-040", unit: "Development", ticket: "AP-037", project: "Tax Certificate Management System", version: "Tax Certificate Management System v1.8", init: "AP-037-1", feature: 1, title: "Selection checkbox on the certificate list", owner: "Officer N", assignedOn: "2026-12-09", start: "2026-12-10", due: "2026-12-11", status: "Done", finishedOn: "2026-12-11", label: "" },
    { id: "TSK-041", unit: "Development", ticket: "AP-037", project: "Tax Certificate Management System", version: "Tax Certificate Management System v1.8", init: "AP-037-1", feature: 1, title: "Select all on the filtered page", owner: "Officer N", assignedOn: "2026-12-09", start: "2026-12-14", due: "2026-12-14", status: "Done", finishedOn: "2026-12-14", label: "" },
    { id: "TSK-042", unit: "Development", ticket: "AP-037", project: "Tax Certificate Management System", version: "Tax Certificate Management System v1.8", init: "AP-037-1", feature: 2, title: "Batch print job and merged PDF", owner: "Officer N", assignedOn: "2026-12-09", start: "2026-12-15", due: "2026-12-17", status: "Done", finishedOn: "2026-12-16", label: "" },
    { id: "TSK-043", unit: "Development", ticket: "AP-037", project: "Tax Certificate Management System", version: "Tax Certificate Management System v1.8", init: "AP-037-1", feature: 2, title: "Printer queue status", owner: "Officer N", assignedOn: "2026-12-09", start: "2026-12-18", due: "2026-12-22", status: "In Progress", progress: 40, label: "" },
    { id: "TSK-044", unit: "Development", ticket: "AP-037", project: "Tax Certificate Management System", version: "Tax Certificate Management System v1.8", init: "AP-037-1", feature: 3, title: "Batch number in the print log", owner: "Officer A", assignedOn: "2026-12-09", start: "2026-12-15", due: "2026-12-15", status: "Done", finishedOn: "2026-12-15", label: "" },
    { id: "TSK-039", unit: "Project Management", ticket: "AP-033", project: "GDT HomeTax / Cambodia Tax Administration System (Web)", version: "", title: "Combine the AP-033 initializations into one charter", owner: "PM A", assignedOn: "2026-12-08", start: "2026-12-09", due: "2026-12-21", status: "In Progress", progress: 50, label: "Report" },
  ],
  labels: [{ id: "LBL-001", unit: "Development", name: "Feature", color: "Indigo" }, { id: "LBL-002", unit: "Development", name: "Bug", color: "Rust" }, { id: "LBL-003", unit: "Business Analyst", name: "Requirement", color: "Teal" },
    { id: "LBL-025", unit: "Business Analyst", name: "Signed Covers (DICT only)", color: "Ochre" },
    { id: "LBL-026", unit: "Business Analyst", name: "Signed Covers (DICT & External)", color: "Indigo" },
    { id: "LBL-027", unit: "Business Analyst", name: "Flow", color: "Slate" },
    { id: "LBL-028", unit: "Business Analyst", name: "UI/UX", color: "Moss" },
    { id: "LBL-029", unit: "Business Analyst", name: "Feature", color: "Rust" },
    { id: "LBL-030", unit: "Business Analyst", name: "Enhance", color: "Graphite" },
    { id: "LBL-031", unit: "Business Analyst", name: "Research", color: "Plum" },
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
// Project people: managers and coordinators are officers with that account role; each team's project lead is kept in the saved project teams (roster.js).
const namesWithAccess = (access) => officers.filter((o) => o.active && o.access === access).map((o) => o.name);
const PLATFORMS = { Web: "WEB", "Mobile App": "APP", Desktop: "DESK", API: "API" }; // platform → its part of the project code
const TARGET_USERS = ["Internal officers", "Other departments", "Taxpayers", "Other agencies", "Public"];
const projectCode = (r) => (r.platform && r.shortcut ? `DICT-${PLATFORMS[r.platform]}-${r.shortcut}` : "");

// Requesting units offered in the Unplanned Request form, by group. "" is the ungrouped external units.
const REQUEST_UNITS = () => ({ "": ["DAGA", "DSMT", "DLT"], Internal: BUREAUS }); // BUREAUS loads later, so read it on demand
const pickText = (box) => {
  const picked = [...box.querySelectorAll("input[type=checkbox]:checked")].map((c) => c.value);
  const other = box.querySelector(".other").value.trim();
  box.querySelector("summary").textContent = [...picked, ...(other ? [other] : [])].join(", ") || "Select…";
};
// Documents a team produces. BA's own documents come first.
// The PM collects each document and uploads it to the share drive, then sets its status.
const DOC_STATUS = ["Collected", "Collected (soft copy only)", "Missing", "Not required"]; // Not required: not needed for this release (shown on the FQA03)
const isCollected = (d) => String(d.status).startsWith("Collected");
const DOC_TYPES = ["Project Charter", "System Requirement Document", "Context Diagram", "Business Flow Diagram", "System Flow Chart", "Entity Relationship Diagram", "Data Dictionary", "System Architecture Diagram", "UX/UI Design", "Testing Report", "QA Result Report (RQA05)", "Legal Document", "Minute of Meeting (MoM)", "Project Sign-off Form", "Other"];
// Tickets a task or document can belong to, by reference code.
const ticketChoices = () => ["", ...[...db.actions, ...db.unplanned].map((t) => t.id)];
// A team's own tickets (the ones it has picked up), keeping the record's current ticket in the list.
const teamTickets = (r) => ["", ...[...db.actions, ...db.unplanned].filter((t) => t.id === r.ticket || !TEAMS[r.unit] || (t.assign || []).some((a) => a.team === r.unit && !["Waiting", "Open"].includes(a.status))).map((t) => t.id)];
// Every BA code in use, with the ticket it is on: project codes and the Flows' own codes.
const baCodes = () => [...db.actions, ...db.unplanned].flatMap((t) => (t.assign || []).flatMap((a) => [
  ...(a.codes || []).map((c) => ({ code: c.code, project: c.project, projects: [c.project], ticket: t.id })),
  ...(a.streams || []).filter((x) => x.own).map((x) => { const projects = x.codes.map((c) => a.codes.find((y) => y.code === c)?.project).filter(Boolean); return { code: x.own, project: `Flow for ${projects.join(", ")}`, projects, ticket: t.id }; }),
]));
// Document form lists that follow each other: BA codes of the chosen ticket; the chosen code's project (and its versions), else the ticket's projects, else all.
const codesFor = (ticket) => ["", ...new Set(baCodes().filter((c) => !ticket || c.ticket === ticket).map((c) => c.code))];
function versionsFor(ticket, code) {
  const c = code && baCodes().find((x) => x.code === code), t = ticket && findTicket(ticket);
  const projects = c ? c.projects : t ? [...new Set([...(t.projects || []), ...baCodes().filter((x) => x.ticket === ticket).flatMap((x) => x.projects)])] : [];
  // Each project on its own (when no version applies yet), followed by its versions.
  const names = projects.length ? projects : db.projects.map((p) => p.name);
  return ["", ...names.flatMap((p) => [p, ...db.versions.filter((v) => v.project === p).map((v) => `${v.project} ${v.version}`)])];
}
function docCascade(form, changed) {
  if (!["ticket", "code"].includes(changed)) return;
  const fill = (select, list) => { if (!select) return; const keep = list.includes(select.value) ? select.value : ""; select.innerHTML = list.map((o) => `<option value="${esc(o)}">${esc(o) || "—"}</option>`).join(""); select.value = keep; };
  if (changed === "code" && form.code.value && form.ticket && !form.ticket.value) form.ticket.value = baCodes().find((x) => x.code === form.code.value)?.ticket || "";
  if (changed === "ticket") fill(form.code, codesFor(form.ticket.value));
  fill(form.version, versionsFor(form.ticket?.value, form.code?.value));
}
const isBA = (r) => !!(TEAMS[r.unit] && TEAMS[r.unit].codes);
const onUnitPage = () => !!UNITS[currentPage];
// Label colours: a fixed, muted set that reads on the form sheet and never looks like a status stamp.
// Priority of an action or request, most urgent first: colour and what it means.
const PRIORITIES = {
  Critical: ["#a3262a", "Immediate attention required"],
  High: ["#b5531c", "Should be addressed as soon as possible"],
  Normal: ["#2f5d8a", "Standard planned work"],
  Low: ["#5f6f86", "Can be postponed"],
  Lowest: ["#73777d", "Minor or optional work"],
};
// Sort key: Critical 0 … Lowest 4; no priority sits with Normal.
const prioRank = (p) => (p in PRIORITIES ? Object.keys(PRIORITIES).indexOf(p) : 2);
const prioChip = (p) => (p ? `<span class="prio lchip" style="--lc:${(PRIORITIES[p] || ["#5b6168"])[0]}" title="${esc((PRIORITIES[p] || [, ""])[1])}">${esc(p)}</span>` : "");
// Kinds of reference document on a request, each with its own colour.
const REF_TYPES = { MoM: "#2b7673", DT: "#8a5c00", "Change Request": "#5250a0" };
const refChip = (type) => `<span class="lchip" style="--lc:${REF_TYPES[type] || "#5b6168"}">${esc(type || "Type?")}</span>`;
const LABEL_COLORS = { Slate: "#5f6f86", Teal: "#2b7673", Indigo: "#5250a0", Plum: "#8a4877", Ochre: "#8a5c00", Moss: "#2c6a46", Rust: "#9a4a24", Graphite: "#5b6168" };
// A label as a coloured chip; looks the name up in the unit's labels first.
const labelChip = (name, unit) => {
  if (!name) return "—";
  const l = db.labels.find((x) => x.name === name && (!unit || x.unit === unit)) || db.labels.find((x) => x.name === name);
  return `<span class="lchip" style="--lc:${LABEL_COLORS[l?.color] || LABEL_COLORS.Graphite}">${esc(name)}</span>`;
};
// A task can carry several labels, stored as "A, B".
const labelChips = (value, unit) => (value ? String(value).split(", ").filter(Boolean).map((n) => labelChip(n, unit)).join(" ") : "—");
// Label choices for one unit. A task has at most one label: ticking one clears the others,
// ticking it again leaves the task without a label.
const labelBoxes = (unit, name, picked = []) => db.labels.filter((l) => !unit || l.unit === unit).map((l) =>
  `<label class="lpick"><input type="checkbox" name="${name}" value="${esc(l.name)}" ${picked[0] === l.name ? "checked" : ""} onchange="pickOne(this)">${labelChip(l.name, l.unit)}</label>`).join("");
function pickOne(box) {
  if (box.checked) box.closest(".lpicks").querySelectorAll(`input[name="${CSS.escape(box.name)}"]`).forEach((o) => o !== box && (o.checked = false));
  const pop = box.closest("details.lpop");
  if (pop) pop.querySelector("summary").textContent = [...pop.querySelectorAll("input:checked")].map((i) => i.value).join(", ") || "No label";
}
// A task can have several owners, kept as "Officer B, Officer D" like labels.
const ownersOf = (k) => String(k.owner || "").split(",").map((x) => x.trim()).filter(Boolean);
// Owner picker: a dropdown of tick boxes. `then` runs after each tick (e.g. the bulk row copying its choice).
// Short form for narrow cells: "Officer B +1"; the full list is in the tooltip.
const ownerShort = (list) => (list.length > 1 ? `${list[0]} +${list.length - 1}` : list[0] || "Owner…");
const ownerPop = (name, people, picked = [], then = "") => {
  const all = [...new Set([...people, ...picked])];
  return `<details class="lpop opop" ontoggle="placePop(this)"><summary title="${esc(picked.join(", "))}">${esc(ownerShort(picked))}</summary><div class="lpicks olist">${all.length ? all.map((p) => `<label class="pickrow"><input type="checkbox" name="${name}" value="${esc(p)}" ${picked.includes(p) ? "checked" : ""} onchange="ownerText(this);${then}"><span>${esc(p)}</span></label>`).join("") : '<span class="muted">No officers to choose.</span>'}</div></details>`;
};
function ownerText(box) {
  const pop = box.closest("details");
  const list = [...pop.querySelectorAll("input:checked")].map((i) => i.value), summary = pop.querySelector("summary");
  summary.textContent = ownerShort(list);
  summary.title = list.join(", ");
}
// Field: [key, label, type or list of choices, optional?]
const REG = {
  projects: { prefix: "SYS", title: "Project", fields: [["nameKh", "Project name (KH)"], ["name", "Project name (EN)"],
    ["shortcut", "Shortcut", "text", false, { hint: "TOI — letters and digits, becomes part of the project code" }], ["platform", "Platform", ["", ...Object.keys(PLATFORMS)]], ["type", "Type", ["", "Internal", "External"]],
    ["owner", "Project owner", { pick: () => REQUEST_UNITS(), other: "Type another department" }], ["targetUsers", "Target users", { pick: () => ({ "": TARGET_USERS }), other: "Type another user group" }],
    ["managers", "Project managers", { owners: () => namesWithAccess("Project Manager") }], ["coordinators", "Project coordinators", { owners: () => namesWithAccess("Project Coordinator") }, true],
    ["health", "Health", HEALTH], ["healthReason", "Why this health", "textarea", true, { needed: true }],
    ["pause", "Paused", ["", "On Hold", "Suspended"], true], ["pauseReason", "Reason for the pause", "textarea", true, { needed: true }],
    ["resumeOn", "Expected resume date", "date", true], ["pauseBy", "Suspended by", ["", ...MANAGEMENT], true, { needed: true }], ["pauseDecidedOn", "Date of the decision", "date", true, { needed: true }], ["pauseRef", "Decision reference (DT / MoM)", "text", true, { hint: "DT 2026/1187 · MoM 19 Nov 2026" }], ["restartBy", "Restart decided by", ["", ...MANAGEMENT], true, { needed: true }], ["restartOn", "Date of the restart decision", "date", true, { needed: true }], ["restartRef", "Restart reference (DT / MoM)", "text", true, { hint: "DT 2027/0042 · MoM 8 Jan 2027" }]], onchange: "projectFields" },
  versions: { prefix: "VER", title: "Version", fields: [["project", "Project", () => db.projects.map((p) => p.name)], ["version", "Version"], ["start", "Start date", "date"], ["target", "Target date", "date"], ["status", "Status", VERSION_STATUS], ["progressOverride", "Progress override %", "number", true, { hint: "Leave empty: progress comes from the version's tasks" }], ["progressReason", "Reason for the override", "text", true]] },
  actions: { prefix: "AP", title: "Action", fields: [["title", "Action title (KH)"], ["titleEn", "Action title (EN)", "text", true], ["priority", "Priority", { priority: true }, true], ["start", "Planned start", "date"], ["target", "Planned finish", "date"], ["actualStart", "Actual start", "date", true], ["actualFinish", "Actual finish", "date", true], ["status", "Status", ["Draft", "Approved", "In Progress", "Completed", "On Hold"]], ["decisionOn", "Approval date", "date", true], ["decidedBy", "Approved by", ["", ...MANAGEMENT], true], ["decisionRef", "Approval reference", "text", true, { hint: "Action Plan 2026 · MoM 12 Jan 2026" }], ["outcome", "Expected outcome", "textarea", true], ["remark", "PM remark", "textarea", true]] },
  unplanned: { prefix: "UP", title: "Request", fields: [["title", "Request title (KH)"], ["titleEn", "Request title (EN)", "text", true], ["dt", "DT (Document Tracker Number)", "text", true], ["requester", "Requesting unit", { pick: () => REQUEST_UNITS() }], ["requestedOn", "Requested date", "date", true], ["bureau", "Responsible bureau(s)", { multi: () => BUREAUS }], ["dd", "Deputy Director(s) — P = main focus", { dd: DEPUTY_DIRECTORS }, true], ["reason", "Reason", ["Security issue", "Regulatory change", "Production incident", "Other"]], ["priority", "Priority", { priority: true }, true], ["start", "Planned start", "date", true], ["target", "Planned finish", "date", true], ["actualStart", "Actual start", "date", true], ["actualFinish", "Actual finish", "date", true], ["decision", "Decision", ["Pending Director", "Approved", "Rejected", "Deferred"]], ["decisionOn", "Decision date", "date", true], ["decidedBy", "Decided by", ["", ...MANAGEMENT], true], ["status", "Status (after approval)", ["Not started", "In Progress", "Completed", "On Hold"]], ["impact", "Impact / justification", "textarea"], ["refDocs", "Reference documents", { refs: true }, true], ["remark", "PM remark", "textarea", true]] },
  charters: { prefix: "CH", title: "Charter", fields: [["version", "Project / Version", versionNames], ["pm", "Project Manager"], ["coverIds", "Also cover (finalized initializations of the same ticket)", { cover: true }, true], ["file", "Signed copy (file name)", "text", true]], onchange: "charterCovers" },
  // Field 5 is optional: { show(record) } hides a field that does not apply (it keeps its value), { hint } is a placeholder.
  documents: { prefix: "DOC", title: "Document", onchange: "docCascade", fields: [["type", "Document type", DOC_TYPES], ["title", "Title"], ["unit", "Work unit", () => ["", ...Object.values(UNITS)], true, { show: () => !onUnitPage() }], ["ticket", "Ticket", teamTickets, true], ["code", "BA code", (r) => codesFor(r.ticket), true, { show: isBA }], ["version", "Project & Version", (r) => versionsFor(r.ticket, r.code), true], ["status", "Status", DOC_STATUS], ["collectedOn", "Collected on", "date", true], ["updatedOn", "Last updated", "date", true], ["link", "File", { upload: docFolder }, true]] },
  risks: { prefix: "RSK", title: "Risk", fields: [["version", "Project / Version", versionNames], ["title", "Risk or issue"], ["severity", "Severity", ["High", "Medium", "Low"]], ["owner", "Owner"], ["status", "Status", ["Open", "Monitoring", "Closed"]], ["action", "Risk reduction action", "textarea", true]] },
  signoffs: { prefix: "SO", title: "Sign-off", fields: [["version", "Project / Version", versionNames], ["preparedBy", "Prepared by (PM)", () => namesWithAccess("Project Manager")], ["file", "Signed copy (share-drive path)", "text", true, { hint: "P:\\DICT-DEV-PROJECT-MANAGEMENT\\Project Documents\\…\\Sign-off signed.pdf" }]] },
  tasks: { prefix: "TSK", title: "Task", fields: [["title", "Task"], ["ticket", "Ticket", ticketChoices, true], ["code", "BA code", "text", true], ["unit", "Work unit", Object.values(UNITS)], ["project", "Project", () => ["", ...db.projects.map((p) => p.name)], true], ["version", "Version", () => ["", ...versionNames()], true], ["owner", "Owner(s)", { owners: () => officerNames() }, true], ["assignedOn", "Assign date", "date", true], ["start", "Start date", "date", true], ["due", "Due date", "date", true], ["status", "Status", TASK_STATUS], ["progress", "Progress %", "number", true, { hint: "0 when Not Started, 100 when Done; set it while the task is in progress" }], ["finishedOn", "Finished", "date", true], ["label", "Label", { labels: true }, true]] },
  labels: { prefix: "LBL", title: "Label", fields: [["unit", "Work unit", Object.values(UNITS)], ["name", "Label name"], ["color", "Colour", { swatch: LABEL_COLORS }]] },
};

/* ---------- Roles and permissions: who may do what (Administration → Officers & Roles) ---------- */
// [area, key, what it allows, roles that have it by default]. The PMS Administrator always has every permission.
const PERMISSIONS = [
  ["Work Queue", "tickets", "Create, edit and assign tickets (Action Plan, Unplanned Requests)", PM_ROLES],
  ["Work Queue", "pickup", "Pick up tickets for their own team and choose the crew", CHIEF_ROLES],
  ["Work Queue", "work", "Move ticket cards, work on their own tasks and add team remarks (own team)", TEAM_PEOPLE],
  ["Work Queue", "taskAny", "Move and update any task of their team, not only their own", [...CHIEF_ROLES, ...LEADER_ROLES]],
  ["Work Queue", "taskAssign", "Create tasks and assign their owners (own team)", [...CHIEF_ROLES, ...LEADER_ROLES]],
  ["Work Queue", "meetings", "Record meetings with the requester on tickets they work on", [...PM_ROLES, ...TEAM_PEOPLE]],
  ["Work Queue", "review", "Complete a team's review (In Review → Done, own team)", [...CHIEF_ROLES, ...LEADER_ROLES]],
  ["Projects", "projects", "Manage projects, versions, charters, risks and sign-offs", PM_ROLES],
  ["Projects", "documents", "Record documents (collected, soft copy, missing)", PM_ROLES],
  ["Requests", "requests", "Raise DB and QA requests (DBR001, FQA03, FQA04)", ["devlead", "devmember"]],
  ["Projects", "initDraft", "Draft project initialization (Development)", ["devlead"]],
  ["Projects", "initFinalize", "Finalize project initialization (creates projects and versions)", ["pm"]],
  ["Projects", "sdlcSetup", "Set up a version's SDLC workflow", PM_ROLES],
  ["Projects", "sdlcUpdate", "Update SDLC activity status", [...PM_ROLES, ...CHIEF_ROLES, ...LEADER_ROLES]],
  ["Timesheet", "tsFill", "Fill in and submit timesheets", TEAM_PEOPLE],
  ["Timesheet", "tsReview", "Review timesheets of their own bureau", CHIEF_ROLES],
  ["Timesheet", "tsApprove", "Approve reviewed timesheets", ["pm"]],
  // Management does not use the system: the PM records what the Director decided, and when.
  ["Management decisions", "decide", "Record management approval of actions and decisions on unplanned requests", ["pm", ...DIRECTOR_ROLES]],
  ["Management decisions", "charterApprove", "Record the Deputy Director's and Director's signatures on charters", ["pm", ...DIRECTOR_ROLES]],
  ["Management decisions", "signoff", "Record the Deputy Director's and Director's signatures on sign-offs", ["pm", ...DIRECTOR_ROLES]],
  ["Administration", "deputies", "Assign their own bureau's deputy chiefs to projects (Administration → Bureaus & Deputies)", [...CHIEF_ROLES]],
  ["Administration", "ddteams", "Set which bureaus and teams each Deputy Director leads (Administration → Bureaus & Deputies)", ["pm", "director"]],
  ["Administration", "officers", "Manage officers and bureaus", []],
  ["Administration", "settings", "Change system settings", []],
];
const permDefaults = () => Object.fromEntries(PERMISSIONS.map((p) => [p[1], [...p[3]]]));
db.permissions ||= permDefaults();
const allowed = (key) => role === "admin" || (db.permissions[key] || PERMISSIONS.find((p) => p[1] === key)?.[3] || []).includes(role);
// Which permission guards each register's Add, Edit and Delete.
const REG_PERM = { projects: "projects", versions: "projects", charters: "projects", signoffs: "projects", risks: "projects", documents: "documents" };
const canManage = () => allowed("tickets");
// Management decisions. Management does not use the system, so the PM records each decision: the outcome, who decided,
// the date they decided (not the day it was typed in), and the DT or MoM it came from.
// name → [field, permission, when it is waiting, the outcomes, the field that keeps the decision date]
const DECISIONS = {
  actions: ["status", "decide", /^Draft$/, ["Approved"], "decisionOn"],
  unplanned: ["decision", "decide", /Pending Director|Deferred/, ["Approved", "Rejected", "Deferred"], "decisionOn"],
};
const DECISION_WHAT = { actions: "Approval of the action", unplanned: "Decision on the request", charters: "Charter approval", signoffs: "Version sign-off" };
const decisionLocked = (name, key, value) => { const d = DECISIONS[name]; return !!d && d[0] === key && d[3].includes(value) && !allowed(d[1]); };
const isDecision = (name, key, value) => { const d = DECISIONS[name]; return !!d && d[0] === key && d[3].includes(value); };
// "12 Dec · IT Director · DT 2026/1187" under a decided status.
const decisionLine = (name, r) => { const d = DECISIONS[name]; if (!d || !d[3].includes(r[d[0]]) || !r[d[4]]) return ""; return `<small class="en" title="${r.recordedBy ? `Recorded by ${esc(r.recordedBy)}${r.recordedOn ? " on " + shortDate(r.recordedOn) : ""}` : ""}${r.decisionNote ? " — " + esc(r.decisionNote) : ""}">${shortDate(r[d[4]])}${r.decidedBy ? " · " + esc(r.decidedBy) : ""}${r.decisionRef ? " · " + esc(r.decisionRef) : ""}</small>`; };
const decisionLinks = (name, r) => { const d = DECISIONS[name]; return d && allowed(d[1]) && d[2].test(r[d[0]] || "") ? [`<a class="link" onclick="decideDialog('${name}','${r.id}')">Record decision</a>`] : []; };
function decideDialog(name, id, preset = "") {
  const d = DECISIONS[name], r = db[name].find((x) => x.id === id);
  const what = ["unplanned", "actions"].includes(name) ? `${r.id} · ${r.titleEn || r.title}` : `${r.id} · ${r.version}`;
  const by = r.decidedBy || (name === "signoffs" && MANAGEMENT.includes(r.approver) ? r.approver : "IT Director");
  const dialog = document.getElementById("dialog");
  dialog.innerHTML = `<form class="recform stepform" onsubmit="event.preventDefault();saveDecision(this,'${name}','${id}')" onchange="this.note.required=!/Approved|Signed/.test(this.outcome.value);this.querySelector('.notelabel').innerHTML=this.note.required?'Reason <b class=req>*</b>':'Note <em>optional</em>'"><header><div><h3>Record decision</h3><small>${DECISION_WHAT[name]} · ${esc(what)}</small></div><button type="button" class="x" aria-label="Close" onclick="this.closest('dialog').close()">×</button></header>
    <div class="formgrid"><div class="field wide"><label>Outcome <b class="req">*</b></label><div class="chips">${d[3].map((v, i) => `<label class="chip"><input type="radio" name="outcome" value="${esc(v)}" required ${v === preset || (!preset && i === 0) ? "checked" : ""}><span>${esc(v)}</span></label>`).join("")}</div></div>
      <div class="field"><label>Decided by <b class="req">*</b></label><select name="by">${MANAGEMENT.map((m) => `<option ${m === by ? "selected" : ""}>${m}</option>`).join("")}</select></div>
      <div class="field"><label>Date of the decision <b class="req">*</b></label><input type="date" name="on" required max="${today()}" value="${today()}"></div>
      <div class="field wide"><label>Reference <em>optional</em></label><input name="ref" placeholder="DT 2026/1187 · MoM 19 Nov 2026" value="${esc(r.decisionRef || "")}"></div>
      <div class="field wide"><label class="notelabel">${/Approved|Signed/.test(preset || d[3][0]) ? "Note <em>optional</em>" : 'Reason <b class="req">*</b>'}</label><textarea name="note" rows="2" ${/Approved|Signed/.test(preset || d[3][0]) ? "" : "required"} placeholder="Why, or what should change"></textarea></div>
      <p class="muted wide">Record what management decided and the date they decided it. The record shows you entered it.</p></div>
    <footer><button type="button" class="btn" onclick="this.closest('dialog').close()">Cancel</button><button class="btn primary">Record decision</button></footer></form>`;
  dialog.showModal();
}
function saveDecision(form, name, id) {
  const d = DECISIONS[name], r = db[name].find((x) => x.id === id), old = r[d[0]];
  const value = form.outcome.value, on = form.on.value, note = form.note.value.trim();
  if (!on || on > today()) return alert("Enter the date management decided. It cannot be in the future.");
  if (!/Approved|Signed/.test(value) && !note) return alert("Give the reason management gave.");
  Object.assign(r, { [d[0]]: value, [d[4]]: on, decidedBy: form.by.value, decisionRef: form.ref.value.trim(), decisionNote: note, recordedBy: ROLES[role], recordedOn: today() });
  if (name === "charters" && value === "Approved by Management") captureBaseline(r);
  if (["unplanned", "actions"].includes(name)) { stepRemark = note; addHistory(id, "Management decision recorded", `${old} → ${value} · ${r.decidedBy}, ${shortDate(on)}${r.decisionRef ? " · " + r.decisionRef : ""}`); }
  document.getElementById("dialog").close();
  toast(`${id}: ${value} (${r.decidedBy}, ${shortDate(on)}).`);
  logAdmin(`Recorded decision for ${id}: ${old} → ${value} by ${r.decidedBy} on ${on}${note ? " — " + note : ""}`, currentPage);
}
// The charter and sign-off lists show the decision date and who decided under the status.
// Charter lists open the charter (scope and SDLC plan together); the target comes from the plan.
// A charter is changed on its own page (Edit charter, Change PM, Change combined projects), never in a record form.
// Only a Draft is deleted (the administrator can delete any); deleting frees its initializations for Add charter.
const CHARTER_LIST = { form: () => "pickCharterInit()", can: (r) => !r && allowed("projects"), canDelete: (r) => allowed("projects") && (r.status === "Draft" || role === "admin"), extra: (r) => `<a class="link" onclick="openCharter('${r.id}')">Open</a> ·`, derived: [["Approval status", (r) => `<span class="stack">${charterState(r)}${signChain(r)}</span>`], ["Target (from plan)", (r) => (charterTarget(r) ? shortDate(charterTarget(r)) : '<span class="muted">Not planned</span>')]] };
const DECISION_MERGE = (name) => [{ label: name === "charters" ? "Approval status" : "Status", keys: name === "charters" ? ["status", "decisionOn", "decidedBy"] : ["status"], cell: (r) => show("status", r.status) + decisionLine(name, r) }];
// The local date (Cambodia is UTC+7: toISOString would give yesterday before 7 a.m.).
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const isOverdue = (t) => t.status !== "Done" && !!t.due && t.due < today();
// One colour scale for every status: grey not started, blue in progress, amber needs attention, red blocked, green done.
const statusColor = (value) =>
  /Critical|Blocked|Rejected|Missing|Suspended|^High$/.test(value) ? "red"
  : /Risk|Pending|Delayed|Returned|^Open$|^Medium$|soft copy only|^Waiting for/.test(value) ? "amber"
  : /On Track|Approved|Completed|Reviewed|Signed|Closed|^Collected$|^Done$/.test(value) ? "green"
  : /In Progress|In Review|Submitted|Monitoring|Planning/.test(value) ? "blue"
  : "gray";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
// "2026-12-18" reads as "18 Dec"; the year shows only when it is not this year.
const shortDate = (iso) => {
  const [y, m, d] = iso.split("-");
  return `${Number(d)} ${MONTHS[m - 1]}${y === today().slice(0, 4) ? "" : " " + y}`;
};
const FINISHED = /Completed|Closed|Signed Off|Reviewed|^Done$/;
const show = (key, value, record = {}) => {
  if (value === "" || value === undefined) return "—";
  if (["status", "health", "lifecycle", "decision", "severity"].includes(key)) return pill(esc(value), statusColor(value));
  if (key === "label") return labelChips(value, record.unit);
  if (key === "priority") return prioChip(value);
  if (["project", "name", "version"].includes(key) && typeof value === "string") return `<span class="pn">${esc(value)}</span>`; // long project names wrap
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const late = ["due", "target"].includes(key) && value < today() && !FINISHED.test(record.status || "");
    return `<time datetime="${value}"${late ? ' class="late" title="Past the date and not finished"' : ""}>${shortDate(value)}${late ? " <small>late</small>" : ""}</time>`;
  }
  return key === "progress" ? `<div class="bar"><i style="width:${Number(value)}%"></i></div>${Number(value)}%` : esc(value);
};

/* ---------- Register: list, search, add, edit, delete, export ---------- */
// Action Plan table: titles stacked KH over EN, and each pair of dates in one column, so the list fits a laptop screen.
const datePair = (r, a, b) => `<span class="dates">${show(a, r[a], r)}<span class="to" aria-label="to">→</span>${show(b, r[b], r)}</span>`;
const titleCell = (r) => `<span class="kh">${esc(r.title)}</span>${r.titleEn ? `<small class="en">${esc(r.titleEn)}</small>` : ""}${r.remark ? `<small class="remark" title="${esc(r.remark)}">PM remark: ${esc(r.remark)}</small>` : ""}`;
const fieldOf = (name, key) => REG[name].fields.find((f) => f[0] === key);
const ACTION_MERGE = [
  { label: "Action title", keys: ["title", "titleEn"], cell: titleCell },
  { label: "Planned", keys: ["start", "target"], cell: (r) => datePair(r, "start", "target") },
  { label: "Actual", keys: ["actualStart", "actualFinish"], cell: (r) => (r.actualStart || r.actualFinish ? datePair(r, "actualStart", "actualFinish") : '<span class="muted">Not started</span>') },
  // Approved is management's decision: the approval date and who approved show under the status.
  { label: "Status", keys: ["status", "decisionOn", "decidedBy", "decisionRef"], cell: (r) => `<span class="stack">${canManage() ? quickSelect("actions", r, fieldOf("actions", "status")) : show("status", r.status, r)}${r.decisionOn ? `<small class="en" title="${r.decisionRef ? esc(r.decisionRef) : ""}">Approved ${shortDate(r.decisionOn)}${r.decidedBy ? " · " + esc(r.decidedBy) : ""}</small>` : ""}</span>` },
];
// Unplanned Requests table: same idea, plus who asked / who is responsible, and decision with status after approval.
// Deputy Directors stay on the form and in Trace, not in the table.
const UNPLANNED_MERGE = [
  { label: "Request title", keys: ["title", "titleEn"], cell: titleCell },
  { label: "Request", keys: ["dt", "requester", "requestedOn", "refDocs", "bureau", "dd", "reason", "priority"], cell: (r) =>
    `<span class="dates" title="Requested by → Responsible">${esc(r.requester) || "—"}<span class="to" aria-label="responsible">→</span>${esc(r.bureau) || "—"}</span><small class="en reason">${esc(r.reason)}</small>${r.priority ? prioChip(r.priority) : ""}${r.dt ? `<small class="en">DT ${esc(r.dt)}</small>` : ""}${r.requestedOn ? `<small class="en">Requested ${shortDate(r.requestedOn)}</small>` : ""}${(r.refDocs || []).length ? `<span class="refchips" title="${esc(r.refDocs.map((x) => `${x.type}: ${x.title}`).join("\n"))}">${r.refDocs.map((x) => refChip(x.type)).join("")}</span>` : ""}` },
  { label: "Planned / Actual", keys: ["start", "target", "actualStart", "actualFinish"], cell: (r) =>
    `<span class="dates"><small class="dlabel">Plan</small>${r.start || r.target ? datePair(r, "start", "target") : '<span class="muted">Not set</span>'}</span><br><span class="dates"><small class="dlabel">Actual</small>${r.actualStart || r.actualFinish ? datePair(r, "actualStart", "actualFinish") : '<span class="muted">Not started</span>'}</span>` },
  { label: "Decision / Status", keys: ["decision", "status"], cell: (r) => {
    const one = (key) => ((key === "decision" ? allowed("decide") || canManage() : canManage()) ? quickSelect("unplanned", r, fieldOf("unplanned", key)) : show(key, r[key], r));
    return `<span class="stack">${one("decision")}${decisionLine("unplanned", r)}${r.decision === "Approved" ? one("status") : '<small class="muted">Status after approval</small>'}</span>`;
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
const quickSelect = (name, r, [key, label, list]) => // a decision value is greyed out for roles that may not take it
  `<select class="pill quick ${statusColor(r[key])}" aria-label="${esc(label)} of ${r.id}" onchange="quickSet('${name}','${r.id}','${key}',this.value)">${list.map((o) => `<option value="${esc(o)}" ${o === r[key] ? "selected" : ""} ${o !== r[key] && decisionLocked(name, key, o) ? "disabled" : ""}>${esc(o)}</option>`).join("")}</select>`;
// `merge` folds several fields into one table column, e.g. KH + EN titles: [{ label, keys, cell(r) }].
// The merged column takes the place of its first field; the form still shows every field.
// `hide` drops columns that say the same thing on every row of that page; `empty` is what to show with no rows.
// can(row) decides Edit and quick changes on a row, can() with no row decides Add; canDelete(row) defaults to can(row).
function register(name, { filter, preset = {}, title, extra, derived, quick = [], merge = DECISIONS[name] && name !== "unplanned" ? DECISION_MERGE(name) : [], hide = [], empty, can, canDelete, sort, tools = "", form, ref } = {}) {
  can ||= () => allowed(REG_PERM[name] || "tickets");
  canDelete ||= can;
  // `form(id)` returns the onclick code for Add ("") and Edit (id) when a page has its own form.
  const open = (id) => (form ? form(id) : id ? `openForm('${name}','${id}')` : `openForm('${name}','',${esc(JSON.stringify(preset))})`);
  const reg = REG[name];
  const derivedCols = derived ? (Array.isArray(derived[0]) ? derived : [derived]) : []; // one [label, cell] pair or a list of them
  const mergeOf = (key) => merge.find((m) => m.keys.includes(key));
  const columns = reg.fields.filter((f) => f[2] !== "textarea" && !hide.includes(f[0]) && (!mergeOf(f[0]) || mergeOf(f[0]).keys[0] === f[0]))
    .map((f) => mergeOf(f[0]) ? [f[0], mergeOf(f[0]).label, mergeOf(f[0]).cell] : f);
  const rows = db[name].filter(filter || (() => true)).sort(sort || (() => 0)).map((r) => [
    ref ? ref[1](r) : r.id,
    ...columns.map((f) => (typeof f[2] === "function" && mergeOf(f[0]) ? f[2](r) : can(r) && quick.includes(f[0]) ? quickSelect(name, r, f) : show(f[0], r[f[0]], r))),
    ...derivedCols.map((d) => d[1](r)),
    rowLinks(r.id, [
      ...((extra && extra(r).match(/<a [^>]*>.*?<\/a>/g)) || []),
      ...decisionLinks(name, r),
      ...(can(r) ? [`<a class="link" onclick="${open(r.id)}">Edit</a>`] : []),
      ...(canDelete(r) ? [`<a class="link danger" onclick="removeRecord('${name}','${r.id}')">Delete</a>`] : []),
    ]),
  ]);
  const add = can() ? `<button class="btn primary" onclick="${open("")}">＋ Add ${reg.title}</button>` : "";
  return exportPanel(title || reg.title + " Register", (tools ? searchBox.replace("</div>", tools + "</div>") : searchBox) + sampleRows([[ref ? ref[0] : "Reference code", ...columns.map((f) => f[1]), ...derivedCols.map((d) => d[0]), ""], ...rows], empty), add);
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
  if (isDecision(name, key, value)) { go(currentPage); return decideDialog(name, id, value); } // a decision needs its date and who decided
  const blocked = notReadyToComplete(name, rec, key === "status" ? value : "") || (name === "versions" && key === "status" && value === "Closed" && signoffOf(rec)?.status !== "Signed Off" ? "A version is closed by its sign-off. Open Project Sign-off and complete the signatures." : "");
  if (blocked) { alert(blocked); return go(currentPage); }
  if (name === "tasks" && !canEditTask(rec)) { alert(TASK_LOCKED); return go(currentPage); }
  rec[key] = value;
  const label = key === "decision" ? "Decision" : "Status";
  if (name === "tasks") taskStatusChanged(rec, old);
  else addHistory(id, `${label} changed`, `${old} → ${value}`);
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
// Reference documents (user, 19 Dec 2026): the officer uploads the file; the system stores it in the request's folder on the
// share drive and keeps that path. A document already stored shows its path; uploading again replaces it.
const SHARE_ROOT = "P:\\DICT-DEV-PROJECT-MANAGEMENT";
const refFolder = (name, id, title) => `${SHARE_ROOT}\\${name === "unplanned" ? "Unplanned Requests" : "Action Plans"}\\${id}${title ? " " + String(title).replace(/[\\/:*?"<>|]/g, "").trim() : ""}`;
const refRow = (key, v = {}) => `<div class="refrow"><select name="${key}Type" aria-label="Document type" onchange="this.style.setProperty('--lc', REF_TYPES[this.value] || '')" style="--lc:${REF_TYPES[v.type] || ""}"><option value="">Type…</option>${Object.keys(REF_TYPES).map((t) => `<option ${t === v.type ? "selected" : ""}>${t}</option>`).join("")}</select><input type="text" name="${key}Title" value="${esc(v.title || "")}" placeholder="Title, e.g. MoM kick-off 3 Dec" aria-label="Document title"><button type="button" class="x" aria-label="Remove this document" onclick="const l=this.closest('.refs');this.parentElement.remove();l.querySelector('.refrow')||l.insertAdjacentHTML('afterbegin',refRow('${key}'))">×</button><input type="hidden" name="${key}" value="${esc(v.path || "")}"><label class="refup"><input type="file" name="${key}File" aria-label="Upload the document" onchange="refPicked(this)"><span class="btn small">${v.path ? "Replace file" : "Upload file"}</span><span class="refstored" title="${esc(v.path || "")}">${v.path ? `Stored: <code>${esc(v.path)}</code>` : '<span class="muted">No file yet</span>'}</span></label></div>`;
// Document Tracking (user, 19 Dec 2026): the document is uploaded and stored on the share drive, in its project version's
// folder (Project Documents\<project>\<version>), else in its ticket's folder, else in Project Documents\Other.
function docFolder(r) {
  const v = r.version && versionNamed(r.version), t = r.ticket && findTicket(r.ticket);
  if (v) return `${SHARE_ROOT}\\Project Documents\\${v.project}\\${v.version}`;
  if (t) return refFolder(t.id.startsWith("UP") ? "unplanned" : "actions", t.id, t.titleEn || t.title);
  return `${SHARE_ROOT}\\Project Documents\\Other`;
}
// One uploaded file: the stored path (hidden), the file picker, and where it is or will be stored.
const uploadField = (key, path) => `<div class="refrow upone"><input type="hidden" name="${key}" value="${esc(path || "")}"><label class="refup"><input type="file" name="${key}File" aria-label="Upload the file" onchange="uploadPicked(this)"><span class="btn small">${path ? "Replace file" : "Upload file"}</span><span class="refstored" title="${esc(path || "")}">${path ? `Stored: <code>${esc(path)}</code>` : '<span class="muted">No file yet</span>'}</span></label></div><small class="muted">The file is stored on the share drive in the project version's folder (or the ticket's folder when there is no version), and its path is kept here.</small>`;
function uploadPicked(input) {
  const file = input.files[0], form = input.form, title = form?.querySelector("[name=title]");
  if (!file) return;
  if (title && !title.value.trim()) title.value = file.name.replace(/\.[^.]+$/, "");
  input.closest(".refup").querySelector(".refstored").innerHTML = `<b>${esc(file.name)}</b> <span class="muted">is stored on the share drive when you save</span>`;
}
// A file was chosen: take its name as the title when there is none, and say where it will be stored.
function refPicked(input) {
  const row = input.closest(".refrow"), file = input.files[0], title = row.querySelector('[name$="Title"]');
  if (!file) return;
  if (!title.value.trim()) title.value = file.name.replace(/\.[^.]+$/, "");
  row.querySelector(".refstored").innerHTML = `<b>${esc(file.name)}</b> <span class="muted">is stored in the request's share-drive folder when you save</span>`;
}
function openForm(name, id, preset = {}) {
  const reg = REG[name];
  const record = db[name].find((r) => r.id === id) || preset;
  const f4 = (key) => reg.fields.find((f) => f[0] === key)[4] || {};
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
      return `<details class="pick" onchange="pickText(this)"><summary>${esc(picked.join(", ")) || "Select…"}</summary><div class="picklist">${lists}<div class="pickgroup">Other</div><input type="text" class="other" name="${key}" value="${esc(other)}" placeholder="${esc(type.other || "Type another unit")}" oninput="pickText(this.closest('details'))"></div></details>`;
    }
    // Reference documents: type, title and an uploaded file, stored on the share drive (refRow).
    if (type.upload) return uploadField(key, value);
    if (type.refs) return `<div class="refs">${(Array.isArray(value) && value.length ? value : [{}]).map((v) => refRow(key, v)).join("")}<button type="button" class="link addpath" onclick="this.insertAdjacentHTML('beforebegin',refRow('${key}'))">＋ Add another document</button></div><small class="muted">Give the type and title, and upload the file. It is stored on the share drive in the request's folder, e.g. P:\\DICT-DEV-PROJECT-MANAGEMENT\\Unplanned Requests\\UP-011 Urgent security patch\\, and its path is kept here.</small>`;
    if (type.cover) return `<div class="coverlist" data-charter="${id}"></div>`;
    if (type.priority) return `<div class="priopick" role="radiogroup" aria-label="Priority">${Object.entries(PRIORITIES).map(([p, [c, d]]) => `<label style="--lc:${c}" title="${d}"><input type="radio" name="${key}" value="${p}" ${p === value ? "checked" : ""}><span>${p}</span></label>`).join("")}<label class="none" title="Decide later"><input type="radio" name="${key}" value="" ${value ? "" : "checked"}><span>Not set</span></label></div>`;
    if (type.owners) return ownerPop(key, type.owners(), String(value).split(",").map((x) => x.trim()).filter(Boolean));
    // Labels: the team's own labels as coloured chips (every team's when the task has no unit yet).
    if (type.labels) return `<div class="lpicks">${labelBoxes(record.unit, key, String(value).split(", ")) || '<span class="muted">This team has no labels yet.</span>'}</div><small class="muted">Optional. One label per task: click it again to clear it.</small>`;
    if (type.swatch) {
      const current = value || Object.keys(type.swatch)[0];
      return `<div class="swatches" role="radiogroup">${Object.entries(type.swatch).map(([n, hex]) => `<label class="swatch" style="--lc:${hex}"><input type="radio" name="${key}" value="${n}" ${n === current ? "checked" : ""}><span>${n}</span></label>`).join("")}</div>`;
    }
    if (type.multi) {
      const picked = String(value).split(",").map((x) => x.trim());
      const all = type.multi().every((o) => picked.includes(o)) ? "checked" : "";
      return `<div class="chips"><label class="chip all"><input type="checkbox" ${all} onchange="this.closest('.chips').querySelectorAll('input[name]').forEach((c) => (c.checked = this.checked))"><span>SDLC</span></label>${type.multi().map((o) => `<label class="chip"><input type="checkbox" name="${key}" value="${esc(o)}" ${picked.includes(o) ? "checked" : ""} onchange="const m=this.closest('.chips');m.querySelector('.all input').checked=[...m.querySelectorAll('input[name]')].every((c)=>c.checked)"><span>${esc(o)}</span></label>`).join("")}</div>`;
    }
    const list = typeof type === "function" ? type(record) : Array.isArray(type) ? type : null;
    if (list) {
      const all = value && !list.includes(value) ? [value, ...list] : list;
      return `<select ${attrs}>${all.map((o) => `<option value="${esc(o)}" ${o === value ? "selected" : ""} ${o !== value && decisionLocked(name, key, o) ? "disabled" : ""}>${esc(o) || "—"}${o !== value && decisionLocked(name, key, o) ? " (decision-maker only)" : ""}</option>`).join("")}</select>`;
    }
    if (type.check) return `<label class="checkrow"><input type="checkbox" name="${key}" value="yes" ${value ? "checked" : ""}><span>${esc(type.check)}</span></label>`;
    if (type === "textarea") return `<textarea rows="3" ${attrs}>${esc(value)}</textarea>`;
    const limits = type === "number" ? `min="0" max="${/^progress/.test(key) ? 100 : 999}"` : "";
    return `<input type="${type}" ${limits} value="${esc(value)}" ${attrs}${f4(key).hint ? ` placeholder="${esc(f4(key).hint)}" spellcheck="false"` : ""}>`;
  };
  const dialog = document.getElementById("dialog");
  const wide = (f) => f[2]?.priority || f[2]?.refs || f[2]?.upload || f[2]?.multi || f[2]?.pick || f[2]?.dd || f[2]?.swatch || f[2]?.labels || f[2]?.check || f[2]?.cover || f[2] === "textarea";
  const label = (f) => `<label>${f[1]}${f[3] && !f[4]?.needed ? ' <em>optional</em>' : ' <b class="req">*</b>'}</label>`; // needed: required whenever it is shown
  dialog.innerHTML = `<form class="recform" data-id="${id}" onsubmit="saveForm(event,'${name}','${id}')"${reg.onchange ? ` onchange="${reg.onchange}(this, event.target.name)"` : ""}><header><div><h3>${id ? "Edit" : "Add"} ${reg.title}</h3><small>${id ? esc(record.code || id) : name === "projects" ? "Project code is built from the platform and shortcut" : "Reference code is generated on save"} · <b class="req">*</b> required</small></div><button type="button" class="x" aria-label="Close" onclick="this.closest('dialog').close()">×</button></header><div class="formgrid">${reg.fields.map((f) => (f[4]?.show && !f[4].show(record) ? (record[f[0]] ? `<input type="hidden" name="${f[0]}" value="${esc(record[f[0]])}">` : "") : `<div class="field${wide(f) ? " wide" : ""}">${label(f)}${control(f)}</div>`)).join("")}</div><footer><button type="button" class="btn" onclick="this.closest('dialog').close()">Cancel</button><button class="btn primary">Save</button></footer></form>`;
  if (reg.onchange) window[reg.onchange](dialog.querySelector("form"), ""); // set the form's starting state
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
  if (name === "charters" && /Pending|Submitted/.test(record.status) && record.status !== old?.status) {
    const v = versionOfCharter(record), gaps = v ? planGaps(v) : "Choose the version first.";
    if (gaps) return `The delivery plan is not ready to submit. ${gaps} Open the charter to plan it.`;
  }
  if (name === "signoffs" && others.some((r) => r.version === record.version)) return "This version already has a sign-off. Open it from the list.";
  if (name === "versions" && record.status === "Closed" && old?.status !== "Closed" && signoffOf(record)?.status !== "Signed Off") return "A version is closed by its sign-off. Open Project Sign-off and complete the signatures.";
  if (name === "versions" && record.progressOverride !== "" && record.progressOverride !== undefined && !record.progressReason && db.tasks.some((k) => k.version === `${record.project} ${record.version}`)) return "Say why you override the progress the tasks give.";
  if (name === "versions") {
    if (others.some((r) => r.project === record.project && r.version === record.version)) return "This project already has that version.";
    if (old && (old.project !== record.project || old.version !== record.version) && isUsed(old)) return "Other records use this version, so its name cannot change.";
  }
  return "";
}
// A remark typed when moving a step (see stepDialog); the next history entry takes it, then it is cleared.
let stepRemark = "";
// Process history kept on each Action / Unplanned Request, so a PM can see every step and which team had it.
function addHistory(id, event, detail = "") {
  const item = [...db.actions, ...db.unplanned].find((r) => r.id === id);
  if (!item) return;
  (item.history ||= []).push({ at: now(), by: ROLES[role], event, detail, ...(stepRemark ? { remark: stepRemark } : {}) });
  stepRemark = ""; // a step's remark goes on its first history entry only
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
// The reference a new record will get, without taking it.
const peekReference = (name) => { const p = REG[name].prefix, n = Math.max(db.counters[p] || 0, Math.max(0, ...db[name].map((r) => Number(r.id.split("-")[1]) || 0))) + 1; return `${p}-${String(n).padStart(3, "0")}`; };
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
  const record = Object.fromEntries([...new Set(form.keys())].map((k) => [k, form.getAll(k).map((v) => (typeof v === "string" ? v.trim() : "")).filter(Boolean).join(", ")]));
  if (record.ddP !== undefined) {
    const main = record.ddP;
    delete record.ddP;
    const list = (record.dd ? record.dd.split(", ") : []).filter(Boolean);
    if (main && !list.includes(main)) list.push(main);
    record.dd = list.map((x) => (x === main ? x + " (P)" : x)).join(", ");
  }
  if (name === "charters") { record.coverIds = form.getAll("coverIds"); }
  // An uploaded file is stored in its folder on the share drive; the record keeps the path.
  for (const f of REG[name].fields.filter((x) => x[2]?.upload)) {
    const k = f[0], file = form.get(k + "File");
    delete record[k + "File"];
    if (file && typeof file !== "string" && file.name) Object.assign(record, { [k]: `${f[2].upload(record)}\\${file.name}`, uploadedOn: today(), uploadedBy: actingAs() || ROLES[role] });
  }
  // Reference documents come back as parallel lists: type, title, stored path, and the file uploaded now (if any).
  // An uploaded file goes into the request's folder on the share drive; the path is what the record keeps.
  for (const f of REG[name].fields.filter((x) => x[2]?.refs)) {
    const k = f[0], types = form.getAll(k + "Type"), titles = form.getAll(k + "Title").map((x) => x.trim()), paths = form.getAll(k).map((x) => x.trim()), files = form.getAll(k + "File");
    const folder = refFolder(name, id || peekReference(name), record.titleEn || record.title);
    record[k] = paths.map((path, i) => { const file = files[i]; const up = file && typeof file !== "string" && file.name; return { type: types[i], title: titles[i], path: up ? `${folder}\\${file.name}` : path, ...(up ? { uploadedOn: today(), uploadedBy: actingAs() || ROLES[role] } : {}) }; }).filter((x) => x.type || x.title || x.path);
    delete record[k + "Type"]; delete record[k + "Title"]; delete record[k + "File"];
    const bad = record[k].find((x) => !x.type || !x.title || !x.path);
    if (bad) return alert(`Each reference document needs a type, a title and an uploaded file.${bad.title ? ` Check "${bad.title}".` : ""}`);
  }
  for (const f of REG[name].fields) if ((f[2]?.multi || f[2]?.pick || f[2]?.dd || f[2]?.labels || f[2]?.owners || f[2]?.check) && !record[f[0]]) record[f[0]] = "";
  if (REG[name].fields.some((f) => !f[3] && !record[f[0]])) return alert("Fill in all required fields.");
  if (name === "tasks" && record.start && record.due && record.due < record.start) return alert("The expected finish date cannot be before the start date.");
  if (name === "tasks" && record.assignedOn && record.due && record.due < record.assignedOn) return alert("The expected finish date cannot be before the assign date.");
  if (name === "tasks" && record.finishedOn && record.status !== "Done") return alert("Only a Done task has a finished date. Set the status to Done, or clear the finished date.");
  if (name === "tasks" && record.finishedOn && record.start && record.finishedOn < record.start) return alert("The finished date cannot be before the start date.");
  const dated = ["actions", "unplanned"].includes(name);
  if (dated && record.start && record.target && record.target < record.start) return alert("The planned finish cannot be before the planned start.");
  const blocked = notReadyToComplete(name, db[name].find((r) => r.id === id) || { decision: record.decision }, record.status);
  if (blocked) return alert(blocked);
  if (dated && record.actualStart && record.actualFinish && record.actualFinish < record.actualStart) return alert("The actual finish cannot be before the actual start.");
  if (name === "documents" && isCollected(record)) {
    if (!record.link) return alert("A collected document needs its file. Upload it, or set the status to Missing.");
    record.collectedOn ||= today();
  }
  if (name === "documents" && record.code) { const c = baCodes().find((x) => x.code === record.code); if (c && record.ticket && c.ticket !== record.ticket) return alert(`${record.code} belongs to ${c.ticket}, not ${record.ticket}. Choose the ticket again or another BA code.`); if (c) record.ticket = c.ticket; }
  const dc = DECISIONS[name];
  if (dc && dc[3].includes(record[dc[0]]) && !record[dc[4]]) return alert(`Enter the date management decided (${record[dc[0]]}).`);
  if (dc && record[dc[4]] > today()) return alert("The decision date cannot be in the future.");
  if (name === "projects") {
    const was = db.projects.find((r) => r.id === id) || {};
    record.shortcut = (record.shortcut || "").toUpperCase().replace(/\s+/g, "");
    if (!/^[A-Z0-9]{2,12}$/.test(record.shortcut)) return alert("The shortcut takes 2 to 12 letters or digits, e.g. TOI or HOMETAX.");
    record.code = projectCode(record);
    const twin = db.projects.find((r) => r.id !== id && r.code === record.code);
    if (twin) return alert(`${record.code} is already the code of ${twin.name}. Use another shortcut, or check the platform.`);
    if (/Risk|Critical/.test(record.health) && !record.healthReason) return alert(`Say why the project is ${record.health}, so the Director knows what to act on.`);
    if (!/Risk|Critical/.test(record.health)) record.healthReason = "";
    if (record.health !== was.health || record.healthReason !== (was.healthReason || "")) Object.assign(record, { healthOn: today(), healthBy: ROLES[role] });
    if (record.pause && !record.pauseReason) return alert(`Say why the project is ${record.pause === "Suspended" ? "suspended" : "on hold"}.`);
    if (record.pause === "Suspended" && (!record.pauseBy || !record.pauseDecidedOn)) return alert("A suspension is a management decision. Enter who decided it and the date they decided.");
    if (record.pause === "Suspended" && record.pauseDecidedOn > today()) return alert("The decision date cannot be in the future.");
    if (was.pause === "Suspended" && record.pause !== "Suspended") {
      if (!record.restartBy || !record.restartOn) return alert("Lifting a suspension is a management decision. Enter who decided to restart and the date they decided.");
      if (record.restartOn > today()) return alert("The restart decision date cannot be in the future.");
      record.restarted = { by: record.restartBy, on: record.restartOn, ref: record.restartRef || "", recordedBy: ROLES[role], recordedOn: today(), suspendedOn: was.pauseDecidedOn || was.pausedOn || "" };
    }
    for (const k of ["restartBy", "restartOn", "restartRef"]) delete record[k];
    if (record.pause !== "On Hold") record.resumeOn = "";
    if (record.pause !== "Suspended") Object.assign(record, { pauseRef: "", pauseBy: "", pauseDecidedOn: "" });
    if (!record.pause) record.pauseReason = "";
    if (record.pause !== (was.pause || "")) Object.assign(record, record.pause ? { pausedOn: today(), pausedBy: ROLES[role] } : { pausedOn: "", pausedBy: "" });
  }
  const message = problem(name, record, id);
  if (message) return alert(message);
  if (id) {
    const rec = db[name].find((r) => r.id === id), old = { ...rec };
    Object.assign(rec, record);
    if (["actions", "unplanned"].includes(name) && old.status !== rec.status) addHistory(id, "Status changed", `${old.status} → ${rec.status}`);
    if (name === "unplanned" && old.decision !== rec.decision) addHistory(id, "Decision changed", `${old.decision} → ${rec.decision}`);
    if (name === "tasks" && old.status !== rec.status) taskStatusChanged(rec, old.status);
    if (name === "charters" && rec.status === "Approved by Management" && old.status !== rec.status) captureBaseline(rec);
    if (name === "charters") setCovers(rec, record.coverIds);
  }
  else {
    id = newReference(name);
    db[name].push({ id, ...record, ...(["signoffs", "charters"].includes(name) ? { status: "Draft", signs: {} } : {}) });
    if (name === "tasks") stampTask(db.tasks.at(-1));
    addHistory(id, "Registered", name === "unplanned" ? `Request from ${record.requester} · Responsible: ${record.bureau}` : "");
    created = true;
    if (name === "charters") setCovers(db.charters.at(-1), record.coverIds);
  }
  document.getElementById("dialog").close();
  if (created) toast(`Reference code ${id} generated${name === "actions" || name === "unplanned" ? " — use it to trace this item later" : ""}.`);
  logAdmin(`Saved ${REG[name].title} ${id}`, currentPage);
}
// The delete confirmation says what goes and what stays, so nobody deletes blind.
function deleteMessage(name, r) {
  const what = `${REG[name]?.title || "record"} ${r.id}`.trim(), label = r.version || r.name || r.title || "";
  const lines = [`Delete ${what}${label ? ` (${label})` : ""}?`, ""];
  const signed = SIGNERS.filter((x) => signsOf(r)[x.key]).map((x) => x.label);
  if (name === "charters" || name === "signoffs") {
    if (r.status !== "Draft") lines.push(`It is ${r.status}${signed.length ? `, signed by ${signed.join(", ")}` : ""}. Only the admin can delete it, and the delete is logged.`, "");
  }
  if (name === "charters") {
    const effects = charterDeleteEffects(r);
    if (effects.length) lines.push("What happens:");
    for (const { t, freed, removed, kept } of effects) {
      if (freed.length) lines.push(`• ${t.id}: ${freed.map(iniLabel).join(", ")} goes back to Add charter`);
      if (removed.length) lines.push(`• ${t.id}: ${removed.map((a) => a.team).join(", ")} removed (added by this charter, nobody picked up yet)`);
      if (kept.length) lines.push(`• ${t.id}: ${kept.join(", ")} stays (already picked up)`);
    }
    if (!effects.length) lines.push("No ticket initialization is linked to it.");
    lines.push("", `Tasks, documents and timesheets stay.${effects.some((e) => e.freed.length) ? " The PM can make a new charter for the freed projects." : ""}`);
  } else if (name === "signoffs") {
    lines.push(`${r.version} goes back to the Add sign-off list. Tickets, tasks and timesheets stay.`);
    if (r.file) lines.push(`The signed copy (${r.file}) is no longer linked.`);
  } else lines.push("This cannot be undone.");
  return lines.join("\n");
}
function removeRecord(name, id) {
  const record = db[name].find((r) => r.id === id);
  if (name === "projects" && db.versions.some((v) => v.project === record.name)) return alert("Delete this project's versions first.");
  if (name === "versions" && isUsed(record)) return alert("Delete the tasks, documents and other records of this version first.");
  if (!confirm(deleteMessage(name, record))) return;
  db[name].splice(db[name].indexOf(record), 1);
  if (name === "charters") freeCharterInits(record);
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

// Drops the heading that head() puts at the start of a screen.
const withoutHead = (html) => html.slice(html.indexOf("</div></div>") + "</div></div>".length);

// Team task list: task first, its ticket under it, one Project / Version column and one pair of dates.
const TASK_MERGE = [
  { label: "Task", keys: ["title", "ticket", "code", "label"], cell: (r) => `<span class="kh">${esc(r.title)}</span> ${typeChip(r)}${belongChip(r)}${r.ticket ? `<small class="en">Ticket <a class="link" onclick="traceReference('${r.ticket}')">${r.ticket}</a>${r.code ? ` · ${esc(taskCodeText(r))}` : ""}</small>` : ""}${r.label ? `<span class="tlabels">${labelChips(r.label, r.unit)}</span>` : ""}${waitNote(r)}` },
  { label: "Project / Version", keys: ["project", "version"], cell: (r) => (r.version || r.project ? `<span class="pn">${esc(r.version || r.project)}</span>` : '<span class="muted">Not set</span>') },
  { label: "Dates", keys: ["assignedOn", "start", "due", "finishedOn"], cell: (r) => `${r.start || r.due ? datePair(r, "start", "due") : "—"}${r.finishedOn ? `<small class="en done">Finished ${shortDate(r.finishedOn)}${r.due && r.finishedOn > r.due ? `, ${daysBetween(r.due, r.finishedOn)} day${daysBetween(r.due, r.finishedOn) === 1 ? "" : "s"} late` : ""}</small>` : ""}${r.assignedOn ? `<small class="en">Assigned ${shortDate(r.assignedOn)}</small>` : ""}` },
];
// Documents: the type (linked when there is a file) with its ticket under it; review status with its sign-off date.
const DOC_MERGE = [
  { label: "Document", keys: ["type", "title", "ticket", "link"], cell: (r) => `<span class="kh">${esc(r.title || r.type)}</span>${r.title ? `<small class="en">${esc(r.type)}</small>` : ""}${r.ticket ? `<small class="en">Ticket <a class="link" onclick="traceReference('${r.ticket}')">${r.ticket}</a></small>` : ""}${r.link ? `<small class="en docpath"><span title="${esc(r.link)}">${esc(r.link)}</span><button type="button" class="link" onclick="copyPath(this)" data-path="${esc(r.link)}">Copy path</button></small>` : ""}` },
  { label: "Project & Version", keys: ["code", "version"], cell: (r) => { const c = r.code && baCodes().find((x) => x.code === r.code); return [r.code ? `<span class="code">${esc(r.code)}</span>` : "", r.version || c ? `<small class="en pn">${esc(r.version || c.project)}</small>` : ""].filter(Boolean).join("") || '<span class="muted">—</span>'; } },
  { label: "Status", keys: ["status", "collectedOn"], cell: (r) => `${show("status", r.status)}${r.collectedOn ? `<small class="en">Collected ${shortDate(r.collectedOn)}</small>` : ""}` },
];
// Projects a team touches, from its tickets and its tasks together.
function teamProjects(unit, mine, tickets) {
  if (TEAMS[unit] && TEAMS[unit].codes) return baProjects(unit, mine, tickets);
  const scopes = new Map();
  const add = (name) => scopes.get(name) || scopes.set(name, { tickets: new Set(), tasks: [] }).get(name);
  tickets.forEach(({ t }) => ((t.projects || []).length ? t.projects : ["Not known yet"]).forEach((p) => add(p).tickets.add(t.id)));
  mine.forEach((k) => add(taskScope(k) === "Unassigned" ? "Not known yet" : taskScope(k)).tasks.push(k));
  const rows = [...scopes].map(([name, x]) => {
    const done = x.tasks.filter((k) => k.status === "Done").length, pct = x.tasks.length ? Math.round((done / x.tasks.length) * 100) : null;
    return [name === "Not known yet" ? '<span class="muted">Not known yet</span>' : esc(name),
      [...x.tickets].map((id) => `<a class="link" onclick="traceReference('${id}')">${id}</a>`).join(", ") || "—",
      x.tasks.length ? `${x.tasks.length - done} open of ${x.tasks.length}` : '<span class="muted">No tasks</span>',
      pct === null ? "—" : `<span class="prog"><span class="bar"><i style="width:${pct}%"></i></span>${pct}%</span>`];
  });
  return exportPanel("Projects for " + unit, sampleRows([["Project / Version", "Tickets", "Tasks", "Progress"], ...rows], "No projects yet. A project appears here once a ticket or task names it."));
}
// BA works per BA code, and each code belongs to one project: one row per code.
function baProjects(unit, mine, tickets) {
  const rows = new Map();
  const add = (code, project) => rows.get(code + "|" + project) || rows.set(code + "|" + project, { code, project, tickets: new Set(), status: "", tasks: [] }).get(code + "|" + project);
  tickets.forEach(({ t, a }) => (a.codes || []).forEach((c) => { const r = add(c.code, c.project); r.tickets.add(t.id); r.status = c.status || a.status; }));
  tickets.forEach(({ t, a }) => (a.streams || []).filter((x) => x.own).forEach((x) => { const r = add(x.own, `Flow for ${x.codes.map((c) => a.codes.find((y) => y.code === c)?.project || c).join(", ")}`); r.tickets.add(t.id); r.status = x.status; }));
  mine.forEach((k) => {
    const card = k.code && taskCard(k);
    if (card && card.own) return [...rows.values()].find((x) => x.code === card.own).tasks.push(k);
    const codes = (k.code || "").split(",").map((x) => x.trim()).filter(Boolean);
    if (!codes.length) return add("", k.project || "").tasks.push(k);
    codes.forEach((code) => { const r = [...rows.values()].find((x) => x.code === code) || add(code, k.project || ""); r.tasks.push(k); });
  });
  const list = [...rows.values()].sort((x, y) => (!x.code) - (!y.code) || x.project.localeCompare(y.project) || x.code.localeCompare(y.code)).map((r) => {
    const done = r.tasks.filter((k) => k.status === "Done").length, pct = r.tasks.length ? Math.round((done / r.tasks.length) * 100) : null;
    return [r.code ? `<span class="code">${esc(r.code)}</span>` : '<span class="muted">No BA code</span>',
      r.project ? esc(r.project) : '<span class="muted">Not known yet</span>',
      [...r.tickets].map((id) => `<a class="link" onclick="traceReference('${id}')">${id}</a>`).join(", ") || "—",
      r.status ? `<span class="tag ${stateClass(r.status)}">${esc(r.status)}</span>` : "—",
      r.tasks.length ? `${r.tasks.length - done} open of ${r.tasks.length}` : '<span class="muted">No tasks</span>',
      pct === null ? "—" : `<span class="prog"><span class="bar"><i style="width:${pct}%"></i></span>${pct}%</span>`];
  });
  return exportPanel("Projects for " + unit, sampleRows([["BA code", "Project", "Ticket", "Status", "Tasks", "Progress"], ...list], "No BA codes yet. A BA code appears here once a ticket is picked up with it."));
}
// Task List: open work first (soonest due on top), finished work last (latest first).
const TASK_LIST_FILTERS = ["All", "Open", "Overdue", "Done"];
const taskOrder = (a, b) => (a.status === "Done") - (b.status === "Done")
  || (a.status === "Done" ? (b.finishedOn || "").localeCompare(a.finishedOn || "") : (a.due || "9999").localeCompare(b.due || "9999"));
function taskList(unit, mine) {
  const f = ui.taskList ||= { show: "Open", owner: "", ticket: "", type: "" };
  const keep = { All: () => true, Open: (k) => k.status !== "Done", Overdue: isOverdue, Done: (k) => k.status === "Done" }[f.show];
  const count = (s) => mine.filter({ All: () => true, Open: (k) => k.status !== "Done", Overdue: isOverdue, Done: (k) => k.status === "Done" }[s]).length;
  const pick = (key, label, list) => `<select aria-label="${label}" onchange="ui.taskList.${key}=this.value;go(currentPage)"><option value="">${label}: all</option>${list.map((o) => `<option ${o === f[key] ? "selected" : ""}>${esc(o)}</option>`).join("")}</select>`;
  const tools = `<div class="seg" role="group" aria-label="Show">${TASK_LIST_FILTERS.map((s) => `<button type="button" aria-pressed="${s === f.show}" onclick="ui.taskList.show='${s}';go(currentPage)">${s} <small>${count(s)}</small></button>`).join("")}</div>`
    + pick("owner", "Owner", [...new Set(mine.flatMap(ownersOf))].sort())
    + pick("ticket", "Ticket", [...new Set(mine.map((k) => k.ticket).filter(Boolean))].sort())
    + (TEAMS[unit]?.codes ? pick("type", "Stage", ["Flow", "UI/UX"]) : "");
  return register("tasks", {
    filter: (k) => k.unit === unit && keep(k) && (!f.owner || ownersOf(k).includes(f.owner)) && (!f.ticket || k.ticket === f.ticket) && (!f.type || taskType(k).startsWith(f.type)),
    sort: taskOrder, tools, can: (r) => (r ? canEditTask(r) : canAssignTasks(unit)), canDelete: (r) => canAssignTasks(r.unit), quick: ["status"],
    preset: { unit, assignedOn: today() }, form: TEAMS[unit] ? (id) => `taskForm('${unit}','${id}')` : undefined, title: unit + " tasks", hide: ["unit"], merge: TASK_MERGE,
    empty: mine.length ? "No tasks match these filters." : "No tasks yet. Add one and link it to its ticket, so the board card shows its progress.",
  });
}
function workPage(unit) {
  const mine = db.tasks.filter((t) => t.unit === unit), team = TEAMS[unit];
  const tickets = team ? [...db.actions, ...db.unplanned].flatMap((t) => (t.assign || []).filter((a) => a.team === unit).map((a) => ({ t, a }))) : [];
  // Tabs a team has beyond the usual ones: its requests (DBR001, FQA03/FQA04) and Development's builds.
  const extras = { Development: [["Requests", devRequestsTab], ["Build & Deploy", jenkinsPage]], "Database Management": [["DB Requests", dbRequestsTab]], "Quality Assurance": [["QA Requests & UAT", qaPage]] }[unit] || [];
  const [tab, bar] = tabs(unit, [...(team ? ["Board"] : []), "Task List", "Documents", "Project List", "Label List", "Timesheet", ...extras.map((x) => x[0])]);
  const extra = extras.find((x) => x[0] === tab);
  let body;
  if (extra) body = withoutHead(extra[1]()); // the unit page already has a heading
  else if (tab === "Board") body = teamBoard(unit);
  else if (tab === "Task List") body = taskList(unit, mine);
  else if (tab === "Documents") body = register("documents", { filter: (d) => d.unit === unit, preset: { unit }, title: unit + " documents", hide: ["unit"], merge: DOC_MERGE, empty: "No documents yet. Add each document this team produces, such as a BRD, and link it to its ticket." });
  else if (tab === "Label List") body = register("labels", { filter: (l) => l.unit === unit, preset: { unit }, title: unit + " labels", hide: ["unit"], merge: [{ label: "Label", keys: ["name", "color"], cell: (r) => labelChip(r.name, r.unit) }], empty: "No labels yet. Labels group this team's tasks, for example Requirement or Bug." });
  else if (tab === "Timesheet") body = timesheetView(staffOf(unit).map((o) => o.name), unit + " timesheet");
  else body = teamProjects(unit, mine, tickets);
  const thisMonth = today().slice(0, 7);
  const lateTickets = tickets.filter(({ t, a }) => a.status !== "Done" && a.status !== "Waiting" && t.target && t.target < today()).length;
  const cards = team
    ? metric("Waiting for pick-up", tickets.filter(({ a }) => a.status === "Open").length, "Tickets the chief has not picked up") +
      metric("In progress", tickets.filter(({ a }) => WORKING.includes(a.status)).length, "Tickets being worked on") +
      metric("Overdue", lateTickets + mine.filter(isOverdue).length, `${plural(lateTickets, "ticket")}, ${plural(mine.filter(isOverdue).length, "task")} past due`) +
      metric("Done this month", tickets.filter(({ a }) => a.status === "Done" && (a.doneOn || "").startsWith(thisMonth)).length, "Tickets finished")
    : metric("Tasks", mine.length, "All statuses") + metric("Open", mine.filter((t) => t.status !== "Done").length, "Needs follow-up") + metric("Overdue", mine.filter(isOverdue).length, "Past due date") + metric("Blocked", mine.filter((t) => t.status === "Blocked").length, "Needs action");
  return head(unit, team ? "Tickets assigned to this team, its tasks and the documents it delivers." : "Tasks, documents, labels and time for this work unit.") + `<div class="cards">${cards}</div>` + bar + body;
}

/* ---------- Projects & Versions: a version always belongs to its project ---------- */
const vName = (v) => `${v.project} ${v.version}`;
const versionsOf = (p) => db.versions.filter((v) => v.project === p.name).sort((a, b) => (a.start || "").localeCompare(b.start || "")); // oldest first
const projectOfVersion = (name) => db.versions.find((v) => vName(v) === name)?.project;
// Every project and version a ticket touches: the versions it names, its initialization lines, its BA codes and its tasks.
// A ticket's projects are never typed in: they come from what the teams recorded. `projects` holds the project versions the PM finalized;
// the rest comes from project initializations, BA codes, a team's project crews, and tasks.
const ticketLinks = (t) => [
  ...(t.projects || []).map((x) => ({ project: projectOfVersion(x) || x, version: projectOfVersion(x) ? x : "" })),
  ...(t.inits || []).map((i) => ({ project: i.project, version: i.version ? `${i.project} ${i.version}` : "" })),
  ...(t.assign || []).flatMap((a) => a.codes || []).map((c) => ({ project: c.project, version: "" })),
  ...(t.assign || []).flatMap((a) => a.crews || []).filter((c) => c.project).map((c) => ({ project: c.project, version: c.version ? `${c.project} ${c.version}` : "" })),
  ...db.tasks.filter((k) => k.ticket === t.id).map((k) => ({ project: k.project || projectOfVersion(k.version) || "", version: k.version || "" })),
];
const ticketsFor = (project, version) => [...db.actions, ...db.unplanned].filter((t) => ticketLinks(t).some((l) => (version ? l.version === version : l.project === project)));
// A version's progress: the average % of its tasks, unless the PM overrides it with a reason. Signed off: 100.
// A version with no task yet keeps the % the PM recorded.
function versionProgress(v) {
  if (v.status === "Closed") return { pct: 100, how: "Signed off" };
  if (v.progressOverride !== undefined && v.progressOverride !== "") return { pct: Math.max(0, Math.min(100, Number(v.progressOverride))), how: `PM override${v.progressReason ? ": " + v.progressReason : ""}` };
  const name = vName(v), ids = ticketsFor("", name).map((t) => t.id);
  const tasks = db.tasks.filter((k) => k.version === name || (!k.version && k.ticket && ids.includes(k.ticket)));
  return tasks.length ? { pct: avgPct(tasks), how: `Average of ${tasks.length} task${tasks.length > 1 ? "s" : ""}` } : { pct: Number(v.progress) || 0, how: "No tasks yet: recorded by the PM" };
}
// A project's lifecycle comes from its versions; only "on hold" is set by hand.
function projectLifecycle(p) {
  if (p.pause) return p.pause; // On Hold or Suspended, set on the project
  const st = versionsOf(p).map((v) => v.status);
  return !st.length ? "Planning" : st.includes("In Progress") ? "In Progress" : st.includes("Planning") ? "Planning" : st.includes("On Hold") ? "On Hold" : "Closed";
}
const lifecycleNote = (p) => (p.pause === "Suspended" ? "Suspended by decision" : p.pause ? "Put on hold" + (p.resumeOn ? `, back ${shortDate(p.resumeOn)}` : "") : !versionsOf(p).length ? "No version yet" : "From its versions");
// On a paused project: since when, why, and either the decision (suspended) or when it should resume (on hold).
const pauseBanner = (p) => !p.pause ? (p.restarted ? `<p class="muted">Restarted after a suspension: decided by ${esc(p.restarted.by)} on ${shortDate(p.restarted.on)}${p.restarted.ref ? " · " + esc(p.restarted.ref) : ""}, recorded by ${esc(p.restarted.recordedBy)}.</p>` : "") : `<div class="pausebanner ${p.pause === "Suspended" ? "susp" : ""}"><b>${p.pause}</b>${p.pausedOn ? ` since ${shortDate(p.pausedOn)}` : ""}${p.pausedBy ? `, recorded by ${esc(p.pausedBy)}` : ""}.
  ${p.pauseReason ? esc(p.pauseReason) : ""}${p.pause === "Suspended" ? (p.pauseBy || p.pauseRef ? ` <span class="muted">Decided by ${esc(p.pauseBy || "management")}${p.pauseDecidedOn ? " on " + shortDate(p.pauseDecidedOn) : ""}${p.pauseRef ? " · " + esc(p.pauseRef) : ""}.</span>` : "") + " Restarting needs a new decision." : p.resumeOn ? ` <span class="muted">Expected to resume ${shortDate(p.resumeOn)}.</span>` : ""}</div>`;
// Project form: show only the fields the chosen health and pause need.
function projectFields(form) {
  if (!form.pause) return;
  const v = form.pause.value, row = (n) => form[n]?.closest(".field");
  const restarting = db.projects.find((p) => p.id === form.dataset.id)?.pause === "Suspended" && v !== "Suspended";
  for (const n of ["restartBy", "restartOn", "restartRef"]) if (row(n)) row(n).hidden = !restarting;
  for (const [n, on] of [["healthReason", /Risk|Critical/.test(form.health.value)], ["pauseReason", !!v], ["resumeOn", v === "On Hold"], ["pauseRef", v === "Suspended"], ["pauseBy", v === "Suspended"], ["pauseDecidedOn", v === "Suspended"]]) if (row(n)) row(n).hidden = !on;
}
/* ---------- Health: the PM's judgement, with the warning signs the data shows beside it ---------- */
const healthJudged = (p) => !["Closed", "Suspended"].includes(projectLifecycle(p)); // no health for a closed or suspended project
function healthSigns(p) {
  const vs = versionsOf(p).filter((v) => v.status !== "Closed"), names = versionsOf(p).map(vName);
  const late = vs.filter((v) => v.target && v.target < today()).map((v) => `${v.version} is past its target date (${shortDate(v.target)})`);
  const tasks = db.tasks.filter((k) => (k.project === p.name || names.includes(k.version)) && isOverdue(k));
  const risks = db.risks.filter((r) => names.includes(r.version) && r.severity === "High" && r.status !== "Closed");
  return [...late, ...(tasks.length ? [`${plural(tasks.length, "overdue task")}: ${tasks.map((k) => esc(k.title)).join(", ")}`] : []), ...(risks.length ? [`${plural(risks.length, "open High risk")}: ${risks.map((r) => esc(r.title)).join(", ")}`] : [])];
}
// The health stamp; "check" beside it when the data shows warning signs the PM's health does not reflect.
function healthCell(p) {
  if (!healthJudged(p)) return `<span class="muted" title="No health for a ${projectLifecycle(p).toLowerCase()} project">—</span>`;
  const signs = healthSigns(p), calm = ["On Track", "Not Assessed"].includes(p.health);
  const why = [p.healthReason, p.healthOn && `Assessed ${shortDate(p.healthOn)}${p.healthBy ? " by " + p.healthBy : ""}`].filter(Boolean).join(" · ");
  return `<span class="healthcell" title="${esc(why)}">${show("health", p.health)}${signs.length && calm ? `<span class="hcheck" title="Check the health: ${esc(signs.join("; ").replace(/<[^>]+>/g, ""))}">check</span>` : ""}</span>`;
}
// Project Detail: the reason, when it was assessed, and the warning signs.
function healthBox(p) {
  if (!healthJudged(p)) return "";
  const signs = healthSigns(p);
  if (!p.healthReason && !signs.length) return "";
  return `<div class="healthbox">${p.healthReason ? `<p><b>Health: ${esc(p.health)}.</b> ${esc(p.healthReason)}${p.healthOn ? ` <span class="muted">Assessed ${shortDate(p.healthOn)}${p.healthBy ? " by " + esc(p.healthBy) : ""}.</span>` : ""}</p>` : ""}${signs.length ? `<p class="signs"><b>Warning signs from the data:</b></p><ul>${signs.map((x) => `<li>${x}</li>`).join("")}</ul>${["On Track", "Not Assessed"].includes(p.health) ? '<p class="muted">Health says ' + esc(p.health) + ". Check whether it still holds.</p>" : ""}` : ""}</div>`;
}
const isOpenTicket = (t) => t.status !== "Completed" && t.decision !== "Rejected";
// The tickets panel of a project or a version: ticket, its teams, the BA codes for this project, status.
function ticketPanel(list, project) {
  const rows = list.map((t) => {
    const codes = (t.assign || []).flatMap((a) => a.codes || []).filter((c) => c.project === project).map((c) => `<span class="code">${esc(c.code)}</span>`).join(" ");
    return [`<a class="link" onclick="traceReference('${t.id}')">${t.id}</a>`, `<span class="kh">${esc(t.title)}</span>${t.titleEn ? `<small class="en">${esc(t.titleEn)}</small>` : ""}`, t.priority ? prioChip(t.priority) : "—", teamsCell(t), codes || "—", show("status", t.status)];
  });
  return exportPanel(`Tickets (${list.length})`, sampleRows([["Ticket", "Title", "Priority", "Teams", "BA code", "Status"], ...rows], "No Action Plan or Unplanned ticket touches this yet."));
}
// The list: one row per project, its versions under its name.
// On a version chip: the latest beta while the version is still in betas, or that the final release is under way.
const latestBuild = (v) => { const b = buildsOf(vName(v)), fin = b.find((r) => r.form === "FQA03" && !isBeta(r)), beta = b.filter(isBeta).pop(); return fin ? `<small class="vbuild final">final ${buildState(fin)}</small>` : beta ? `<small class="vbuild">${betaName(beta)} ${buildState(beta)}</small>` : ""; };
const PROJECT_MERGE = [{ label: "Project and its versions", keys: ["nameKh", "name"], cell: (p) => {
  const vs = versionsOf(p);
  return `<div class="pcell"><a class="link kh" onclick="openProject('${p.id}')">${esc(p.nameKh || p.name)}</a>${p.nameKh ? `<small class="en">${esc(p.name)}</small>` : ""}<span class="vlist">${vs.length ? vs.map((v) => `<a class="vchip" onclick="openVersion('${v.id}')" title="${esc(v.status)} · ${versionProgress(v).pct}% · target ${shortDate(v.target)}">${esc(v.version)}<small>${v.status === "In Progress" ? versionProgress(v).pct + "%" : esc(v.status.toLowerCase())}</small>${latestBuild(v)}</a>`).join("") : '<span class="muted">No version yet</span>'}</span></div>`;
} }];
const peopleText = (s) => (s ? esc(String(s).split(",").map((x) => x.trim()).join(", ")) : "—");
// Project Detail: who runs the project.
function projectTeam(p) {
  const leads = Object.entries(projectLeads(p)).map(([t, name]) => `<span class="leadchip"><b>${TEAMS[t].label}</b> ${esc(name)}</span>`).join("");
  return panel("Project team", `<dl class="pteam"><dt>Project managers</dt><dd>${peopleText(p.managers)}</dd><dt>Project coordinators</dt><dd>${peopleText(p.coordinators)}</dd><dt>Project leads</dt><dd>${leads || '<span class="muted">No project leads set yet.</span>'}</dd></dl>`);
}
const projectsPage = () => head("Projects &amp; Versions", "Each project and its versions. Open a project to add a version.") +
  register("projects", { merge: [...PROJECT_MERGE, { label: "Health", keys: ["health"], cell: healthCell }], extra: projectLink, ref: ["Project code", (p) => `<span class="pcode">${esc(p.code || p.id)}</span>${p.type ? `<small class="en">${esc(p.type)}</small>` : ""}`], hide: ["platform", "type", "shortcut", "targetUsers", "coordinators", "leaders", "pause", "resumeOn", "pauseRef", "pauseBy", "pauseDecidedOn", "restartBy", "restartOn", "restartRef"], derived: [["Lifecycle", (p) => `<span title="${lifecycleNote(p)}">${show("lifecycle", projectLifecycle(p))}</span>`], ["Open tickets", (p) => ticketsFor(p.name).filter(isOpenTicket).length || '<span class="muted">—</span>']] });

function workspacePage() {
  const p = db.projects.find((x) => x.id === ui.project) || db.projects[0];
  if (!p) return head("Project Detail", "Add a project under Projects &amp; Versions first.");
  const names = versionsOf(p).map(vName), tickets = ticketsFor(p.name);
  const ofProject = (r) => names.includes(r.version) || r.version === p.name;
  const docOfProject = (d) => ofProject(d) || (!d.version && d.code && baCodes().find((c) => c.code === d.code)?.project === p.name);
  return head(esc(p.nameKh || p.name), `${p.nameKh ? esc(p.name) + " · " : ""}<a class="link" onclick="go('projectversion')">‹ All projects</a>`) +
    `<div class="filters"><select aria-label="Project" onchange="openProject(this.value)">${db.projects.map((x) => `<option value="${x.id}" ${x === p ? "selected" : ""}>${esc(x.name)}</option>`).join("")}</select>${allowed("projects") ? button("Edit project", `openForm('projects','${p.id}')`) : ""}</div>` +
    pauseBanner(p) + `<div class="cards">${metric("Project code", `<span class="pcode big">${esc(p.code || p.id)}</span>`, [p.platform, p.type].filter(Boolean).map(esc).join(" · "))}${metric("Project owner", peopleText(p.owner), "For " + peopleText(p.targetUsers))}${metric("Lifecycle", show("lifecycle", projectLifecycle(p)), `${lifecycleNote(p)} · ${plural(names.length, "version")}`)}${metric("Health", healthCell(p), healthJudged(p) && p.healthOn ? `Assessed ${shortDate(p.healthOn)}` : plural(tickets.filter(isOpenTicket).length, "open ticket"))}</div>` + healthBox(p) + projectTeam(p) +
    register("versions", { title: "Versions", filter: (v) => v.project === p.name, preset: { project: p.name }, extra: versionLink, hide: ["project", "progressOverride", "progressReason"], derived: [["Progress", (v) => show("progress", versionProgress(v).pct) + `<small class="en">${esc(versionProgress(v).how)}</small>`], ["Builds (Beta 1, Beta 2 … then the final release)", (v) => buildChips(vName(v))]], empty: "No version yet. Add the first version of this project." }) +
    teamPanel(p) +
    ticketPanel(tickets, p.name) +
    register("risks", { filter: ofProject }) + register("documents", { title: "Documents", filter: docOfProject, merge: DOC_MERGE, hide: ["unit"] });
}

function versionPage() {
  const v = db.versions.find((x) => x.id === ui.version) || db.versions[0];
  if (!v) return head("Version Detail", "Add a version first.");
  const name = vName(v), p = db.projects.find((x) => x.name === v.project);
  const mine = (r) => r.version === name, tickets = ticketsFor("", name);
  const [tab, bar] = tabs("version", ["Overview", "Tasks", "Timesheets", "Delivery", "Risks & Documents", "Audit History"]);
  // Switch between versions, grouped under their projects.
  const picker = `<select aria-label="Version" onchange="openVersion(this.value)">${db.projects.filter((x) => versionsOf(x).length).map((x) => `<optgroup label="${esc(x.name)}">${versionsOf(x).map((o) => `<option value="${o.id}" ${o === v ? "selected" : ""}>${esc(o.version)}</option>`).join("")}</optgroup>`).join("")}</select>`;
  const missing = db.documents.filter((d) => mine(d) && d.status === "Missing");
  const content = {
    Overview: () => `<div class="cards">${metric("Status", show("status", v.status), "Version lifecycle")}${metric("Progress", versionProgress(v).pct + "%", versionProgress(v).how)}${metric("Target", shortDate(v.target), "Started " + shortDate(v.start))}${metric("Open tasks", db.tasks.filter((t) => mine(t) && t.status !== "Completed").length, "All work units")}</div>` +
      panel("Builds sent to QA", `<p class="muted">Beta 1, Beta 2 … each test part of the scope; the final release request covers the whole version.</p>${buildChips(name)}`) +
      ticketPanel(tickets, v.project) +
      (missing.length ? panel(`Documents still missing (${missing.length})`, sampleRows([["Document", "Type", "Ticket"], ...missing.map((d) => [esc(d.title || d.type), esc(d.type), d.ticket ? `<a class="link" onclick="traceReference('${d.ticket}')">${d.ticket}</a>` : "—"])])) : "") +
      register("charters", { ...CHARTER_LIST, filter: mine, preset: { version: name } }),
    Tasks: () => register("tasks", { filter: mine, preset: { project: v.project, version: name } }),
    Timesheets: () => versionHours(name),
    Delivery: () => versionDelivery(v),
    "Risks & Documents": () => register("risks", { filter: mine, preset: { version: name } }) + register("documents", { title: "Documents", filter: mine, preset: { version: name }, merge: DOC_MERGE, hide: ["unit"] }),
    "Audit History": () => panel("Audit history of this version", versionAudit(v, tickets)),
  };
  return head("Version Detail · " + esc(name), `Version of <a class="link" onclick="openProject('${p?.id || ""}')">${esc(v.project)}</a>`) +
    `<div class="filters">${picker}${allowed("projects") ? button("Edit version", `openForm('versions','${v.id}')`) : ""}</div>` + bar + content[tab]();
}
// Delivery: where the version stands, its progress (teams update it here), then its plan.
function versionDelivery(v) {
  const w = whereIs(v), c = charterFor(v), planned = (workflows[v.id] || []).some((a) => a.on);
  const strip = w ? `<div class="vphase">${phaseStrip(w)}</div>` : `<p><b>Signed off.</b> This version is closed and signed off.</p>`;
  const source = c ? `<p class="muted">Planned in charter <a class="link" onclick="openCharter('${c.id}')">${c.id}</a>${c.version !== vName(v) ? ` (base: ${esc(c.version)})` : ""} · ${show("status", c.status)} ${signChain(c)}</p>`
    : `<p class="muted">This version has no charter, so the PM plans it here without an approval step.</p>`;
  return panel("Where it stands", strip + source) + (planned ? progressTab(v) : "") + planEditor(v);
}
// Audit history of one version: its tickets' history, then system log lines that name the version or one of its tickets.
function versionAudit(v, tickets) {
  const name = vName(v), ids = tickets.map((t) => t.id), when = (s) => Date.parse(String(s).replace(",", "")) || 0;
  const rows = [
    ...tickets.flatMap((t) => (t.history || []).map((h) => [h.at, esc(h.by), `<a class="link" onclick="traceReference('${t.id}')">${t.id}</a> ${esc(h.event)}${h.detail ? ": " + esc(h.detail) : ""}`])),
    ...adminLog.filter((r) => r[2].includes(esc(name)) || r[2].includes(v.id) || ids.some((id) => r[2].includes(id))),
  ].sort((x, y) => when(y[0]) - when(x[0]));
  return rows.length ? `<div class="wrapcells">${sampleRows([["Time", "By", "What happened"], ...rows])}</div>` : `<div class="empty">Nothing recorded for this version yet.</div>`;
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
  if (!flow) return { at: -1, note: `<a class="link" onclick="pickSdlcVersion('${v.id}')">Plan the SDLC</a>` };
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
  draft: ["devlead", "Submit the QA request"], returned: ["devlead", "Revise the returned QA request"],
  forwarded: ["qalead", "Assign testers to the QA request"], testing: ["tester", "Test the features in scope"], verify: ["qalead", "Verify the test results"],
  fix: ["devlead", "Fix defects and request a retest"], closed: ["pm", "Record management approval"], approved: ["deploy", "Deploy to production"],
  deploying: ["deploy", "Confirm the production deployment"], failed: ["deploy", "Retry the failed deployment"],
};
// The Dashboard's short list: the first few of Work Package, with a link to all of them.
function waitingOnYou() {
  const items = myTurnItems(), first = items.slice(0, 6);
  const body = items.length ? `<div class="wrapcells">${sampleRows([["Reference", "What to do", "Status", "Waiting since", ""], ...turnRows(first)])}</div>` : `<div class="empty">Nothing is waiting on you. Switch role at the top right to see another officer's work.</div>`;
  return `<section class="panel"><div class="panelhead"><h3>Waiting on you</h3><span>${items.length > first.length ? `<span class="muted">${first.length} of ${items.length}</span> ` : ""}<a class="link" onclick="go('myturn')">Open Work Package (${items.length})</a></span></div>${body}</section>`;
}

function dashboardPage() {
  const count = (list, test) => list.filter(test).length;
  const projectOf = (v) => db.projects.find((p) => p.name === v.project);
  const live = db.versions.map((v) => [v, whereIs(v)]).filter(([, w]) => w);
  const rows = live.map(([v, w]) => [
    `<a class="link pn" onclick="openVersion('${v.id}')">${esc(`${v.project} ${v.version}`)}</a>`,
    phaseStrip(w),
    show("progress", versionProgress(v).pct),
    projectOf(v) ? (projectOf(v).pause ? show("lifecycle", projectOf(v).pause) : healthCell(projectOf(v))) : "—",
    show("target", v.target, v),
  ]);
  return head("Department Dashboard", "What needs action, and where each project version stands.") +
    waitingOnYou() +
    panel("Project versions in progress", sampleRows([["Project / version", "Stage", "Progress", "Health", "Target"], ...rows])) +
    `<div class="cards">${metric("Projects", db.projects.length, "Counted once")}${metric("Queue items", db.actions.length + db.unplanned.length, `${db.actions.length} planned, ${db.unplanned.length} unplanned`)}${metric("Open versions", count(db.versions, (v) => v.status !== "Closed"), "Not closed")}${metric("At risk or critical", count(db.projects, (p) => healthJudged(p) && /Risk|Critical/.test(p.health)), "Projects needing attention")}</div>`;
}

const GROUPS = { bureau: "Bureau", unit: "Work unit", version: "Project / Version", owner: "Officer" };
function managementPage() {
  const key = (t) => (ui.group === "bureau" ? officers.find((o) => o.name === ownersOf(t)[0])?.bureau || "Unassigned" : t[ui.group]);
  const rows = [...new Set(db.tasks.map(key))].map((group) => {
    const list = db.tasks.filter((t) => key(t) === group);
    const done = list.filter((t) => t.status === "Done").length;
    return [esc(group), list.length, done, list.filter(isOverdue).length, Math.round((done / list.length) * 100) + "%"];
  });
  const picker = `<select onchange="ui.group=this.value;go('managementreport')">${Object.entries(GROUPS).map(([k, label]) => `<option value="${k}" ${k === ui.group ? "selected" : ""}>Group by: ${label}</option>`).join("")}</select>`;
  return head("Report for Management", "Task delivery grouped as you choose.") +
    exportPanel("Management summary", sampleRows([[GROUPS[ui.group], "Tasks", "Done", "Overdue", "Completion"], ...rows]), picker);
}

function adminReport() {
  return head("Report for Admin", "Data-quality checks.") + exportPanel("Exceptions", sampleRows([["Check", "Records"],
    ["Inactive accounts", officers.filter((o) => !o.active).length],
    ["Tasks owned by no active officer", db.tasks.filter((t) => !ownersOf(t).length || ownersOf(t).some((n) => !officerNames().includes(n))).length],
    ["Overdue tasks", db.tasks.filter(isOverdue).length],
    ["Versions without a charter", versionNames().filter((n) => !db.charters.some((c) => c.version === n)).length]]));
}

function settingsForm() {
  const select = (key, label, list) => `<div class="field"><label>${label}</label><select ${allowed("settings") ? "" : "disabled"} onchange="db.settings.${key}=this.value;logAdmin('Changed setting ${key} to '+this.value,'systemsettings')">${options(list, db.settings[key])}</select></div>`;
  return head("System Settings", "Changes are saved immediately.") +
    panel("General configuration", `<div class="formgrid">${select("period", "Default reporting period", ["Monthly", "Weekly", "Quarterly"])}${select("timezone", "Timezone", ["Asia/Phnom_Penh", "UTC"])}${select("gitlab", "GitLab integration", ["Enabled", "Disabled"])}${select("jenkins", "Jenkins integration", ["Enabled", "Disabled"])}</div>${role === "admin" ? button("Reset all demo data", "resetData()") : ""}`);
}

const pages = {
  dashboard: dashboardPage,
  action: () => head("Action Plan", "Planned DICT work. Record management's approval, then assign it to the SDLC teams that should work on it.") + register("actions", { extra: ticketExtra, derived: ["Teams", teamsCell], quick: ["status"], merge: ACTION_MERGE }),
  unplanned: () => head("Unplanned Requests", "Urgent or new work outside the Action Plan. Once approved, assign it to the SDLC teams.") + register("unplanned", { extra: ticketExtra, derived: ["Teams", teamsCell], merge: UNPLANNED_MERGE }),
  charter: () => head("Project Charter", "Each charter carries the scope and the SDLC delivery plan. Draft both; the PM signs, then the Deputy Director, then the Director. The Director's signature approves the plan as the baseline.") + register("charters", CHARTER_LIST),
  projectversion: projectsPage,
  workspace: workspacePage,
  versiondetail: versionPage,
  documents: () => head("Document Tracking", "Documents each team produces, where they are on the share drive, and their review status.") + register("documents", { merge: DOC_MERGE }),
  signoff: () => head("Project Sign-off", "The PM signs once every ticket of the version is Completed, then the Deputy Director and the Director. Review a sign-off to see everything about the version before signing.") + signoffList(),
  adminreport: adminReport,
  managementreport: managementPage,
  systemsettings: settingsForm,
  ...Object.fromEntries(Object.entries(UNITS).map(([key, unit]) => [key, () => workPage(unit)])),
};
