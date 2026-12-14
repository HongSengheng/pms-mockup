// PMS Administrator screens: accounts, bureaus, access, integrations and audit (sections 5, 10, 13.2).
// Uses the helpers from components.js and workflows.js. Data resets on reload.

const ACCOUNT_ROLES = ["PMS Administrator", "IT Director", "Deputy Director", "Bureau Chief", "Deputy Bureau Chief", "Project Manager", "Project Coordinator", "Team Leader", "Team Member / Officer"];
const bureaus = [["R&DB", "Research & Development"], ["DMB", "Database Management"], ["QAB", "Quality Assurance"], ["TRNB", "Training"], ["MMB", "Media"], ["ITSB", "IT Support"], ["ITIB", "Security & Deployment"]];
const officers = [
  { name: "Officer A", email: "officer.a@example.com", bureau: "R&DB", access: "Team Leader", active: true },
  { name: "QA Tester A", email: "tester.a@example.com", bureau: "QAB", access: "Team Member / Officer", active: true },
  { name: "Officer B", email: "officer.b@example.com", bureau: "R&DB", access: "Team Member / Officer", active: true },
  { name: "Officer D", email: "officer.d@example.com", bureau: "R&DB", access: "Team Member / Officer", active: true },
  { name: "Officer C", email: "officer.c@example.com", bureau: "DMB", access: "Team Member / Officer", active: true },
  { name: "Officer E", email: "officer.e@example.com", bureau: "ITSB", access: "Team Member / Officer", active: true },
  { name: "Officer F", email: "officer.f@example.com", bureau: "MMB", access: "Team Member / Officer", active: true },
  { name: "Officer G", email: "officer.g@example.com", bureau: "TRNB", access: "Team Member / Officer", active: true },
  { name: "Officer H", email: "officer.h@example.com", bureau: "ITIB", access: "Team Member / Officer", active: true },
  { name: "PM A", email: "pm.a@example.com", bureau: "R&DB", access: "Project Manager", active: true },
  { name: "PM B", email: "pm.b@example.com", bureau: "R&DB", access: "Project Manager", active: true },
  { name: "PM C", email: "pm.c@example.com", bureau: "R&DB", access: "Project Manager", active: true },
  { name: "Coordinator A", email: "coordinator.a@example.com", bureau: "R&DB", access: "Project Coordinator", active: true },
  { name: "Coordinator B", email: "coordinator.b@example.com", bureau: "R&DB", access: "Project Coordinator", active: true },
];
const adminLog = [];

function logAdmin(message, page) {
  adminLog.unshift([now(), ROLES[role], esc(message)]);
  go(page);
}
function addOfficer() {
  const name = val("officerName"), email = val("officerEmail").toLowerCase();
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) return alert("Enter a name and the email registered in GitLab.");
  if (officers.some((o) => o.email === email)) return alert("An account with this email already exists.");
  officers.push({ name, email, bureau: val("officerBureau"), access: val("officerRole"), active: true });
  logAdmin("Created account " + email, "officers");
}
function setOfficer(index, key, value) {
  officers[index][key] = value;
  logAdmin(`Changed ${key} of ${officers[index].email} to ${value}`, "officers");
}
function toggleOfficer(index) {
  const officer = officers[index];
  officer.active = !officer.active;
  logAdmin(`${officer.active ? "Activated" : "Deactivated"} ${officer.email}`, "officers");
}
function addBureau() {
  const code = val("bureauCode").toUpperCase(), name = val("bureauName");
  if (!code || !name) return alert("Enter the bureau code and name.");
  if (bureaus.some((b) => b[0] === code)) return alert("This bureau code already exists.");
  bureaus.push([esc(code), esc(name)]);
  BUREAUS.push(esc(code));
  logAdmin("Added bureau " + code, "bureaus");
}

const isAdmin = () => role === "admin";
const field = (label, control) => `<div class="field"><label>${label}</label>${control}</div>`;

function officersPage() {
  const rows = officers.map((o, i) => [
    esc(o.name),
    esc(o.email),
    isAdmin() ? `<select onchange="setOfficer(${i},'bureau',this.value)">${options(BUREAUS, o.bureau)}</select>` : o.bureau,
    isAdmin() ? `<select onchange="setOfficer(${i},'access',this.value)">${options(ACCOUNT_ROLES, o.access)}</select>` : o.access,
    o.active ? pill("Active", "green") : pill("Inactive", "gray"),
    isAdmin() ? button(o.active ? "Deactivate" : "Activate", `toggleOfficer(${i})`) : "",
  ]);
  return head("Officer List", "Accounts, bureau membership and PMS role. GitLab signs users in; PMS decides what they can do.") +
    panel("Officers", sampleRows([["Name", "GitLab email", "Bureau", "PMS role", "Status", ""], ...rows])) +
    panel("Add officer", only("admin", `<div class="formgrid">${field("Name", `<input id="officerName">`)}${field("Email registered in GitLab", `<input id="officerEmail" type="email">`)}${field("Bureau", `<select id="officerBureau">${options(BUREAUS)}</select>`)}${field("PMS role", `<select id="officerRole">${options(ACCOUNT_ROLES, "Team Member / Officer")}</select>`)}</div>${button("Add officer", "addOfficer()", true)}`));
}

function bureausPage() {
  const rows = bureaus.map((b) => [b[0], b[1], officers.filter((o) => o.bureau === b[0] && o.active).length]);
  return head("Bureau List", "Maintain DICT bureau and organizational-unit records.") +
    panel("Bureaus", sampleRows([["Code", "Name", "Active officers"], ...rows])) +
    panel("Add bureau", only("admin", `<div class="formgrid">${field("Code", `<input id="bureauCode">`)}${field("Name", `<input id="bureauName">`)}</div>${button("Add bureau", "addBureau()", true)}`));
}

// Administrator audit view: account changes and QA/release actions in one place.
const auditTable = () => {
  const rows = [...adminLog, ...qa.log];
  return rows.length ? sampleRows([["Time", "User role", "Action"], ...rows]) : `<div class="empty">No activity yet.</div>`;
};
const generalSettings = pages.systemsettings;

Object.assign(pages, {
  officers: officersPage,
  bureaus: bureausPage,
  systemsettings: () => generalSettings() +
    panel("Integration health", sampleRows([["Integration", "Status", "Last refresh"], ["GitLab", pill("Connected", "green"), "Sample: today 10:42"], ["Jenkins (DEV only)", pill("Connected", "green"), "Sample: today 10:40"], ["Telegram approval detection", pill("Future enhancement", "gray"), "—"]])) +
    panel("Audit history", auditTable()),
});

FOCUS.admin = ["Full menu access: accounts, bureaus, configuration, integration health and audit history.", ["officers", "bureaus", "systemsettings"]];
Object.assign(LINKS, { officers: "Officer List", bureaus: "Bureau List", systemsettings: "System Settings & Audit" });
