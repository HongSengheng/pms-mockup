// PMS Administrator screens: accounts, bureaus, access, integrations and audit (sections 5, 10, 13.2).
// Uses the helpers from components.js and workflows.js. Data resets on reload.

const ACCOUNT_ROLES = ["PMS Administrator", "IT Director", "Deputy Director", "Bureau Chief", "Deputy Bureau Chief", "Project Manager", "Project Coordinator", "Team Leader", "QA Chief / Leader", "QA Tester", "Deployment Officer", "Team Member / Officer"];
const bureaus = [["R&DB", "Research & Development"], ["DMB", "Database Management"], ["QAB", "Quality Assurance"], ["TRNB", "Training"], ["MMB", "Media"], ["ITSB", "IT Support"], ["ITIB", "Security & Deployment"]];
const officers = [
  { name: "Officer A", email: "officer.a@example.com", bureau: "R&DB", access: "Team Leader", active: true },
  { name: "QA Tester A", email: "tester.a@example.com", bureau: "QAB", access: "QA Tester", active: true },
  { name: "QA Chief A", email: "qa.chief@example.com", bureau: "QAB", access: "QA Chief / Leader", active: true },
  { name: "Deploy Officer A", email: "deploy.a@example.com", bureau: "ITIB", access: "Deployment Officer", active: true },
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

const isAdmin = () => allowed("officers"); // officers and bureaus screens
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
    panel("Add officer", onlyIf(isAdmin(), `<div class="formgrid">${field("Name", `<input id="officerName">`)}${field("Email registered in GitLab", `<input id="officerEmail" type="email">`)}${field("Bureau", `<select id="officerBureau">${options(BUREAUS)}</select>`)}${field("PMS role", `<select id="officerRole">${options(ACCOUNT_ROLES, "Team Member / Officer")}</select>`)}</div>${button("Add officer", "addOfficer()", true)}`));
}

function bureausPage() {
  const rows = bureaus.map((b) => [b[0], b[1], officers.filter((o) => o.bureau === b[0] && o.active).length]);
  return head("Bureau List", "Maintain DICT bureau and organizational-unit records.") +
    panel("Bureaus", sampleRows([["Code", "Name", "Active officers"], ...rows])) +
    panel("Add bureau", onlyIf(isAdmin(), `<div class="formgrid">${field("Code", `<input id="bureauCode">`)}${field("Name", `<input id="bureauName">`)}</div>${button("Add bureau", "addBureau()", true)}`));
}

// Administrator audit view: account changes and QA/release actions in one place.
const auditTable = () => {
  const rows = [...adminLog, ...qa.log];
  return rows.length ? sampleRows([["Time", "User role", "Action"], ...rows]) : `<div class="empty">No activity yet.</div>`;
};
const generalSettings = pages.systemsettings;
const onlyIf = (ok, html) => (ok ? html : '<span class="muted">Only roles with the "Manage officers and bureaus" permission can do this.</span>');

/* ---------- Roles & Permissions ---------- */
// What each PMS role is for. The role decides the menus' actions; permissions below can widen or narrow it.
const ROLE_INFO = {
  admin: "Runs the system: accounts, bureaus, settings and permissions. Has every permission.",
  director: "Decides on unplanned requests, approves charters and signs off versions.",
  pm: "Plans the work: tickets, projects and versions, documents, final timesheet approval.",
  chief: "Leads a bureau: picks up tickets for their teams, reviews their bureau's timesheets.",
  devlead: "Leads development work and reviews it before it is done.",
  qalead: "Leads Quality Assurance: picks up QA tickets, assigns testers, verifies results.",
  member: "Works on tasks and fills in their timesheet.",
  tester: "Tests the features in scope and records results.",
  deploy: "Deploys approved releases to production.",
};
// Which PMS role an account gets from its account role on the Officer List.
const ROLE_MAP_DEFAULT = { "PMS Administrator": "admin", "IT Director": "director", "Deputy Director": "director", "Bureau Chief": "chief", "Deputy Bureau Chief": "chief", "Project Manager": "pm", "Project Coordinator": "pm", "Team Leader": "devlead", "QA Chief / Leader": "qalead", "QA Tester": "tester", "Deployment Officer": "deploy", "Team Member / Officer": "member" };
db.roleMap ||= { ...ROLE_MAP_DEFAULT };
const ROLE_ORDER = ["admin", "director", "pm", "chief", "devlead", "qalead", "member", "tester", "deploy"];
const canSetPermissions = () => role === "admin"; // only the administrator, so nobody can lock themselves in

function togglePermission(key, r, on) {
  const list = (db.permissions[key] ||= [...(PERMISSIONS.find((p) => p[1] === key)[3])]);
  if (on && !list.includes(r)) list.push(r);
  if (!on) list.splice(list.indexOf(r), 1);
  const label = PERMISSIONS.find((p) => p[1] === key)[2];
  logAdmin(`${on ? "Gave" : "Took away"} "${label}" ${on ? "to" : "from"} ${ROLES[r]}`, "systemsettings");
}
function setRoleMap(account, r) {
  db.roleMap[account] = r;
  logAdmin(`Account role ${account} now gets the PMS role ${ROLES[r]}`, "systemsettings");
}
function resetPermissions() {
  if (!confirm("Put every permission and account-role mapping back to the defaults?")) return;
  db.permissions = permDefaults();
  db.roleMap = { ...ROLE_MAP_DEFAULT };
  logAdmin("Reset roles and permissions to the defaults", "systemsettings");
}
function rolesAndPermissions() {
  const edit = canSetPermissions();
  const count = (r) => (r === "admin" ? PERMISSIONS.length : PERMISSIONS.filter((p) => allowedFor(p[1], r)).length);
  const accounts = (r) => ACCOUNT_ROLES.filter((a) => db.roleMap[a] === r);
  const people = (r) => officers.filter((o) => o.active && db.roleMap[o.access] === r).length;
  const roleRows = ROLE_ORDER.map((r) => [`<b>${esc(ROLES[r])}</b>`, `<span class="wrapcell">${ROLE_INFO[r]}</span>`, accounts(r).map(esc).join(", ") || '<span class="muted">—</span>', people(r), `${count(r)} of ${PERMISSIONS.length}`]);
  const mapRows = ACCOUNT_ROLES.map((a) => [esc(a), edit ? `<select aria-label="PMS role for ${esc(a)}" onchange="setRoleMap('${esc(a)}',this.value)">${ROLE_ORDER.map((r) => `<option value="${r}" ${db.roleMap[a] === r ? "selected" : ""}>${esc(ROLES[r])}</option>`).join("")}</select>` : esc(ROLES[db.roleMap[a]] || "—"), officers.filter((o) => o.active && o.access === a).length]);
  let area = "";
  const matrix = PERMISSIONS.flatMap(([group, key, label]) => {
    const head = group !== area ? [(area = group), `<tr class="permgroup"><th colspan="${ROLE_ORDER.length + 1}">${esc(group)}</th></tr>`][1] : "";
    const cells = ROLE_ORDER.map((r) => {
      const on = r === "admin" || allowedFor(key, r), lock = r === "admin" || !edit;
      return `<td class="pcheck"><input type="checkbox" ${on ? "checked" : ""} ${lock ? "disabled" : ""} aria-label="${esc(ROLES[r])}: ${esc(label)}" ${lock ? (r === "admin" ? 'title="The administrator always has every permission"' : "") : `onchange="togglePermission('${key}','${r}',this.checked)"`}></td>`;
    }).join("");
    return [head + `<tr><td class="plabel">${esc(label)}</td>${cells}</tr>`];
  }).join("");
  return panel("Roles", `<p class="muted">Each account gets a PMS role from its account role on the Officer List (mapping below). The role decides what the officer can do.</p>` + sampleRows([["PMS role", "What it is for", "Account roles", "Active officers", "Permissions"], ...roleRows])) +
    `<section class="panel"><div class="panelhead"><h3>Permissions</h3>${edit ? button("Reset to defaults", "resetPermissions()") : ""}</div>${edit ? '<p class="muted">Tick to give a role a permission. Changes apply at once and are recorded in the audit history.</p>' : '<p class="muted">Only the PMS Administrator can change permissions.</p>'}
      <div class="tablewrap"><table class="permtable"><thead><tr><th>Permission</th>${ROLE_ORDER.map((r) => `<th class="prole"><span>${esc(ROLES[r])}</span></th>`).join("")}</tr></thead><tbody>${matrix}</tbody></table></div>
      <p class="muted small">A Bureau Chief or QA Chief picks up and reviews only for the teams they lead. Another role given those permissions can act for every team.</p></section>` +
    panel("Account role → PMS role", sampleRows([["Account role (Officer List)", "PMS role", "Active officers"], ...mapRows]));
}
const allowedFor = (key, r) => r === "admin" || (db.permissions[key] || PERMISSIONS.find((p) => p[1] === key)?.[3] || []).includes(r);

Object.assign(pages, {
  officers: officersPage,
  bureaus: bureausPage,
  systemsettings: () => {
    const [tab, bar] = tabs("settings", ["General", "Roles & Permissions", "Integrations", "Audit history"]);
    const body = {
      General: () => withoutHead(generalSettings()),
      "Roles & Permissions": rolesAndPermissions,
      Integrations: () => panel("Integration health", sampleRows([["Integration", "Status", "Last refresh"], ["GitLab", pill("Connected", "green"), "Sample: today 10:42"], ["Jenkins (DEV only)", pill("Connected", "green"), "Sample: today 10:40"], ["Telegram approval detection", pill("Future enhancement", "gray"), "—"]])),
      "Audit history": () => panel("Audit history", auditTable()),
    };
    return head("System Settings", "General configuration, who can do what, integrations and the audit history.") + bar + body[tab]();
  },
});

FOCUS.admin = ["Full menu access: accounts, bureaus, configuration, integration health and audit history.", ["officers", "bureaus", "systemsettings"]];
Object.assign(LINKS, { officers: "Officer List", bureaus: "Bureau List", systemsettings: "System Settings & Audit" });
