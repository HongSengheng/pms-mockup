// PMS Administrator screens: accounts, bureaus, access, integrations and audit (sections 5, 10, 13.2).
// Uses the helpers from components.js and workflows.js. Data resets on reload.

// Account roles on the Officer List. A chief, leader or member gets the PMS role of their own bureau or team.
const ACCOUNT_ROLES = ["PMS Administrator", "Director", "Deputy Director", "Project Manager", "Project Coordinator", "Bureau Chief", "Deputy Bureau Chief", "Team Leader", "Team Member"];
const bureaus = [["R&DB", "Research & Development"], ["DMB", "Database Management"], ["QAB", "Quality Assurance"], ["TRNB", "Training"], ["MMB", "Media"], ["ITSB", "IT Support"], ["ITIB", "Security & Deployment"]];
// team: needed only in a bureau with more than one team (R&DB: BA or Development; ITIB: Security Assurance or Deployment).
const officers = [
  { name: "Officer A", email: "officer.a@example.com", bureau: "R&DB", team: "Development", access: "Team Leader", active: true },
  { name: "Officer B", email: "officer.b@example.com", bureau: "R&DB", team: "Business Analyst", access: "Team Leader", active: true },
  { name: "Officer D", email: "officer.d@example.com", bureau: "R&DB", team: "Business Analyst", access: "Team Member", active: true },
  { name: "Officer N", email: "officer.n@example.com", bureau: "R&DB", team: "Development", access: "Team Member", active: true },
  { name: "Officer C", email: "officer.c@example.com", bureau: "DMB", access: "Team Leader", active: true },
  { name: "Officer I", email: "officer.i@example.com", bureau: "DMB", access: "Team Member", active: true },
  { name: "QA Leader A", email: "qa.leader@example.com", bureau: "QAB", access: "Team Leader", active: true },
  { name: "QA Tester A", email: "tester.a@example.com", bureau: "QAB", access: "Team Member", active: true },
  { name: "QA Tester B", email: "tester.b@example.com", bureau: "QAB", access: "Team Member", active: true },
  { name: "Officer H", email: "officer.h@example.com", bureau: "ITIB", team: "Security Assurance", access: "Team Leader", active: true },
  { name: "Officer O", email: "officer.o@example.com", bureau: "ITIB", team: "Security Assurance", access: "Team Member", active: true },
  { name: "Deploy Officer A", email: "deploy.a@example.com", bureau: "ITIB", team: "Deployment", access: "Team Leader", active: true },
  { name: "Officer M", email: "officer.m@example.com", bureau: "ITIB", team: "Deployment", access: "Team Member", active: true },
  { name: "Officer E", email: "officer.e@example.com", bureau: "ITSB", access: "Team Leader", active: true },
  { name: "Officer J", email: "officer.j@example.com", bureau: "ITSB", access: "Team Member", active: true },
  { name: "Officer F", email: "officer.f@example.com", bureau: "MMB", access: "Team Leader", active: true },
  { name: "Officer K", email: "officer.k@example.com", bureau: "MMB", access: "Team Member", active: true },
  { name: "Officer G", email: "officer.g@example.com", bureau: "TRNB", access: "Team Leader", active: true },
  { name: "Officer L", email: "officer.l@example.com", bureau: "TRNB", access: "Team Member", active: true },
  { name: "Chief R&DB", email: "chief.rdb@example.com", bureau: "R&DB", access: "Bureau Chief", active: true },
  { name: "Chief DMB", email: "chief.dmb@example.com", bureau: "DMB", access: "Bureau Chief", active: true },
  { name: "QA Chief A", email: "qa.chief@example.com", bureau: "QAB", access: "Bureau Chief", active: true },
  { name: "Chief ITIB", email: "chief.itib@example.com", bureau: "ITIB", access: "Bureau Chief", active: true },
  { name: "Chief ITSB", email: "chief.itsb@example.com", bureau: "ITSB", access: "Bureau Chief", active: true },
  { name: "Chief MMB", email: "chief.mmb@example.com", bureau: "MMB", access: "Bureau Chief", active: true },
  { name: "Chief TRNB", email: "chief.trnb@example.com", bureau: "TRNB", access: "Bureau Chief", active: true },
  { name: "Director A", email: "director@example.com", bureau: "R&DB", access: "Director", active: true },
  { name: "Deputy Director A", email: "deputy.director@example.com", bureau: "R&DB", access: "Deputy Director", active: true },
  { name: "PM A", email: "pm.a@example.com", bureau: "R&DB", access: "Project Manager", active: true },
  { name: "PM B", email: "pm.b@example.com", bureau: "R&DB", access: "Project Manager", active: true },
  { name: "PM C", email: "pm.c@example.com", bureau: "R&DB", access: "Project Manager", active: true },
  { name: "Coordinator A", email: "coordinator.a@example.com", bureau: "R&DB", access: "Project Coordinator", active: true },
  { name: "Coordinator B", email: "coordinator.b@example.com", bureau: "R&DB", access: "Project Coordinator", active: true },
];
const OFFICER_DEFAULTS = officers.map((o) => ({ ...o })); // for moving saved accounts to the new roles (app.js)
const teamsOfBureau = (b) => Object.keys(TEAM_ROLE_KEYS).filter((t) => TEAM_ROLE_KEYS[t][3] === b);
// The officer's SDLC team: the one they are set to, or their bureau's only team.
const officerTeam = (o) => (o.team && teamsOfBureau(o.bureau).includes(o.team) ? o.team : teamsOfBureau(o.bureau)[0] || "");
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
  if (key === "bureau") officers[index].team = teamsOfBureau(value)[0] || "";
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
    teamsOfBureau(o.bureau).length > 1 && isAdmin() ? `<select aria-label="Team of ${esc(o.name)}" onchange="setOfficer(${i},'team',this.value)">${options(teamsOfBureau(o.bureau), officerTeam(o))}</select>` : esc(officerTeam(o) || "—"),
    isAdmin() ? `<select onchange="setOfficer(${i},'access',this.value)">${options(ACCOUNT_ROLES, o.access)}</select>` : o.access,
    `<b>${esc(ROLES[pmsRoleOf(o)] || "—")}</b>`,
    o.active ? pill("Active", "green") : pill("Inactive", "gray"),
    isAdmin() ? button(o.active ? "Deactivate" : "Activate", `toggleOfficer(${i})`) : "",
  ]);
  return head("Officer List", "Accounts, bureau, team and role. GitLab signs users in; the account role and team decide the PMS role.") +
    panel("Officers", sampleRows([["Name", "GitLab email", "Bureau", "Team", "Account role", "PMS role", "Status", ""], ...rows])) +
    panel("Add officer", onlyIf(isAdmin(), `<div class="formgrid">${field("Name", `<input id="officerName">`)}${field("Email registered in GitLab", `<input id="officerEmail" type="email">`)}${field("Bureau", `<select id="officerBureau">${options(BUREAUS)}</select>`)}${field("Account role", `<select id="officerRole">${options(ACCOUNT_ROLES, "Team Member")}</select>`)}</div>${button("Add officer", "addOfficer()", true)}`));
}

function bureausPage() {
  const rows = bureaus.map((b) => [b[0], b[1], officers.filter((o) => o.bureau === b[0] && o.active).length]);
  return head("Bureau List", "Maintain DICT bureau and organizational-unit records.") +
    panel("Bureaus", sampleRows([["Code", "Name", "Active officers"], ...rows])) +
    panel("Add bureau", onlyIf(isAdmin(), `<div class="formgrid">${field("Code", `<input id="bureauCode">`)}${field("Name", `<input id="bureauName">`)}</div>${button("Add bureau", "addBureau()", true)}`));
}

// Administrator audit view: account changes and QA/release actions in one place.
const auditTable = () => {
  const rows = [...adminLog, ...db.qaRequests.flatMap((r) => r.log)];
  return rows.length ? sampleRows([["Time", "User role", "Action"], ...rows]) : `<div class="empty">No activity yet.</div>`;
};
const generalSettings = pages.systemsettings;
const onlyIf = (ok, html) => (ok ? html : '<span class="muted">Only roles with the "Manage officers and bureaus" permission can do this.</span>');

/* ---------- Roles & Permissions ---------- */
// What each PMS role is for. The role decides the menus' actions; permissions below can widen or narrow it.
const CHIEF_INFO = {
  rdchief: "picks up and reviews Business Analyst and Development work",
  dbchief: "picks up Database work, assigns DB requests (DBR001)",
  qachief: "picks up QA tickets, can assign testers and verify results",
  itibchief: "picks up and reviews Security Assurance and Deployment work",
  itschief: "picks up and reviews Instruction work",
  mmchief: "picks up and reviews Media work",
  trnchief: "picks up and reviews Training work",
};
const TEAM_INFO = {
  devlead: "Leads Development: drafts project initialization, raises DB and QA requests, reviews the team's work.",
  qalead: "Leads QA: assigns testers, verifies results and issues the RQA05.",
  deplead: "Leads Deployment: deploys approved releases to production.",
  tester: "Tests the features in scope and records the results.",
  deploy: "Deploys approved releases to production.",
};
const ROLE_INFO = {
  admin: "Runs the system: accounts, bureaus, settings and permissions. Has every permission and can override locks.",
  director: "Management. Does not need to log in: the PM records the Director's decisions. Can view everything.",
  deputy: "Management, like the Director. The PM records the decisions.",
  pm: "Plans the work: tickets, projects and versions, charters, documents; records management's decisions; approves timesheets.",
  coord: "Helps the PM keep tickets, projects, versions and documents up to date.",
  ...Object.fromEntries(Object.entries(CHIEF_INFO).map(([r, t]) => [r, `Chief of ${CHIEF_BUREAU[r]}: ${t}, reviews the bureau's timesheets.`])),
  ...Object.fromEntries(Object.entries(TEAM_ROLE_KEYS).flatMap(([t, [l, m]]) => [
    [l, TEAM_INFO[l] || `Leads ${t}: starts the team's tickets, reviews its work before it is done.`],
    [m, TEAM_INFO[m] || `Works on ${t} tasks and fills in their timesheet.`]])),
};
// Which PMS role an account gets from its account role on the Officer List.
// A chief, leader or member account gets the role of the officer's own bureau or team.
const BY_CHIEF = "bychief", BY_LEADER = "byleader", BY_MEMBER = "bymember";
const ROLE_MAP_DEFAULT = { "PMS Administrator": "admin", Director: "director", "Deputy Director": "deputy", "Project Manager": "pm", "Project Coordinator": "coord", "Bureau Chief": BY_CHIEF, "Deputy Bureau Chief": BY_CHIEF, "Team Leader": BY_LEADER, "Team Member": BY_MEMBER };
db.roleMap ||= { ...ROLE_MAP_DEFAULT };
const ROLE_ORDER = Object.keys(ROLES); // management, then each bureau: chief, then each team's leader and member
const pmsRoleOf = (o) => {
  const m = db.roleMap[o.access];
  if (m === BY_CHIEF) return CHIEF_ROLES.find((r) => CHIEF_BUREAU[r] === o.bureau);
  if (m === BY_LEADER) return leaderOf(officerTeam(o));
  if (m === BY_MEMBER) return memberOf(officerTeam(o));
  return m;
};
const BY_LABEL = { [BY_CHIEF]: "Chief of the officer's own bureau", [BY_LEADER]: "Leader of the officer's own team", [BY_MEMBER]: "Member of the officer's own team" };
const roleLabel = (r) => BY_LABEL[r] || ROLES[r] || "—";
// The role tables are long: show one group at a time.
const ROLE_VIEWS = { "Management & chiefs": ["admin", ...MANAGEMENT_ROLES, ...CHIEF_ROLES], "Team leaders": LEADER_ROLES, "Team members": MEMBER_ROLES };
const viewRoles = () => ROLE_VIEWS[ui.roleView] || ROLE_VIEWS["Management & chiefs"];
const roleViewBar = () => `<div class="tabs" role="tablist" aria-label="Roles to show">${Object.keys(ROLE_VIEWS).map((v) => `<button role="tab" aria-selected="${v === (ui.roleView || "Management & chiefs")}" class="${v === (ui.roleView || "Management & chiefs") ? "active" : ""}" onclick="ui.roleView='${v}';go('systemsettings')">${v} (${ROLE_VIEWS[v].length})</button>`).join("")}</div>`;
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
  logAdmin(`Account role ${account} now gets the PMS role ${roleLabel(r)}`, "systemsettings");
}
function resetPermissions() {
  if (!confirm("Put every permission and account-role mapping back to the defaults?")) return;
  db.permissions = permDefaults();
  db.roleMap = { ...ROLE_MAP_DEFAULT };
  db.menuAccess = menuDefaults();
  logAdmin("Reset roles and permissions to the defaults", "systemsettings");
}
function rolesAndPermissions() {
  const edit = canSetPermissions();
  const count = (r) => (r === "admin" ? PERMISSIONS.length : PERMISSIONS.filter((p) => allowedFor(p[1], r)).length);
  const accounts = (r) => ACCOUNT_ROLES.filter((a) => db.roleMap[a] === r || (db.roleMap[a] === BY_CHIEF && isChief(r)) || (db.roleMap[a] === BY_LEADER && isLeader(r)) || (db.roleMap[a] === BY_MEMBER && isMember(r)));
  const people = (r) => officers.filter((o) => o.active && pmsRoleOf(o) === r).length;
  const roleRows = viewRoles().map((r) => [`<b>${esc(ROLES[r])}</b>`, `<span class="wrapcell">${ROLE_INFO[r]}</span>`, accounts(r).map(esc).join(", ") || '<span class="muted">—</span>', people(r), `${count(r)} of ${PERMISSIONS.length}`]);
  const mapRows = ACCOUNT_ROLES.map((a) => [esc(a), edit ? `<select aria-label="PMS role for ${esc(a)}" onchange="setRoleMap('${esc(a)}',this.value)">${[BY_CHIEF, BY_LEADER, BY_MEMBER, ...ROLE_ORDER].map((r) => `<option value="${r}" ${db.roleMap[a] === r ? "selected" : ""}>${esc(roleLabel(r))}</option>`).join("")}</select>` : esc(roleLabel(db.roleMap[a])), officers.filter((o) => o.active && o.access === a).length]);
  let area = "";
  const cols = viewRoles();
  const matrix = PERMISSIONS.flatMap(([group, key, label]) => {
    const head = group !== area ? [(area = group), `<tr class="permgroup"><th colspan="${cols.length + 1}">${esc(group)}</th></tr>`][1] : "";
    const cells = cols.map((r) => {
      const on = r === "admin" || allowedFor(key, r), lock = r === "admin" || !edit;
      return `<td class="pcheck"><input type="checkbox" ${on ? "checked" : ""} ${lock ? "disabled" : ""} aria-label="${esc(ROLES[r])}: ${esc(label)}" ${lock ? (r === "admin" ? 'title="The administrator always has every permission"' : "") : `onchange="togglePermission('${key}','${r}',this.checked)"`}></td>`;
    }).join("");
    return [head + `<tr><td class="plabel">${esc(label)}</td>${cells}</tr>`];
  }).join("");
  return roleViewBar() + panel("Roles", `<p class="muted">Each account gets a PMS role from its account role and team on the Officer List (mapping below). The role decides what the officer can do and which menus they see.</p>` + sampleRows([["PMS role", "What it is for", "Account roles", "Active officers", "Permissions"], ...roleRows])) +
    `<section class="panel"><div class="panelhead"><h3>Permissions</h3>${edit ? button("Reset to defaults", "resetPermissions()") : ""}</div>${edit ? '<p class="muted">Tick to give a role a permission. Changes apply at once and are recorded in the audit history.</p>' : '<p class="muted">Only the PMS Administrator can change permissions.</p>'}
      <div class="tablewrap"><table class="permtable"><thead><tr><th>Permission</th>${cols.map((r) => `<th class="prole"><span>${esc(ROLES[r])}</span></th>`).join("")}</tr></thead><tbody>${matrix}</tbody></table></div>
      <p class="muted small">A chief acts only for the teams of their own bureau (R&D Chief: Business Analyst and Development; ITIB Chief: Security Assurance and Deployment). A leader or member acts only for their own team. A management role given these permissions acts for every team.</p></section>` +
    menuAccessPanel(edit) +
    panel("Account role → PMS role", `<p class="muted">A Bureau Chief account gets the chief role of the officer's own bureau (an R&DB chief becomes R&D Chief). A Team Leader or Team Member account gets the role of the officer's own team (a Media team leader becomes Media Leader).</p>` + sampleRows([["Account role (Officer List)", "PMS role", "Active officers"], ...mapRows]));
}
/* ---------- Menu access: which menu items each role sees ---------- */
// Everyone sees the shared menus; each chief sees their own teams' menus; the PM and Director see planning and control.
const MENU_COMMON = ["dashboard", "myturn", "action", "unplanned", "projectversion", "sdlc", "timesheet"];
const TEAM_MENU = { "Business Analyst": "ba", Development: "dev", "Database Management": "db", "Quality Assurance": "qa", "Security Assurance": "security", Instruction: "instruction", Media: "media", Training: "training", Deployment: "deployment" };
const teamMenus = (r) => (ROLE_TEAMS[r] || []).map((t) => TEAM_MENU[t]);
function menuDefaults() {
  const all = [...document.querySelectorAll(".nav button[data-page]")].map((b) => b.dataset.page);
  const adminOnly = ["officers", "bureaus", "systemsettings"];
  const management = [...MENU_COMMON, "projectinit", "charter", "signoff", "documents", "managementreport"];
  const byRole = {
    pm: all.filter((p) => !adminOnly.includes(p)),
    coord: all.filter((p) => !adminOnly.includes(p)),
    director: management,
    deputy: management,
    rdchief: [...MENU_COMMON, ...teamMenus("rdchief"), "projectinit", "charter"],
    devlead: [...MENU_COMMON, "dev", "qa", "projectinit"], // QA: the leader's steps on QA requests (submit, fix and retest)
    deplead: [...MENU_COMMON, "deployment", "qa"], // production deployment is a step of the QA request
    deploy: [...MENU_COMMON, "deployment", "qa"],
  };
  for (const r of [...CHIEF_ROLES, ...LEADER_ROLES, ...MEMBER_ROLES]) byRole[r] ||= [...MENU_COMMON, ...teamMenus(r)];
  return byRole;
}
db.menuAccess ||= {}; // filled from menuDefaults() once every script has loaded (app.js)
const canSeeMenu = (page, r = role) => r === "admin" || page === "dashboard" || (db.menuAccess[r] || []).includes(page);
function toggleMenu(page, r, on) {
  const list = (db.menuAccess[r] ||= []);
  if (on && !list.includes(page)) list.push(page);
  if (!on && list.includes(page)) list.splice(list.indexOf(page), 1);
  logAdmin(`${on ? "Showed" : "Hid"} the menu "${document.querySelector(`.nav button[data-page="${page}"] .txt`)?.textContent}" ${on ? "to" : "from"} ${ROLES[r]}`, "systemsettings");
}
// Hide the menu items the current role does not use, and a menu group when all its items are hidden.
function applyMenuAccess() {
  document.querySelectorAll(".nav button[data-page]").forEach((b) => (b.hidden = !canSeeMenu(b.dataset.page)));
  document.querySelectorAll(".nav .submenu").forEach((g) => {
    const toggle = document.querySelector(`.nav .menu-toggle[data-target="${g.id}"]`);
    const empty = ![...g.querySelectorAll("button[data-page]")].some((b) => !b.hidden);
    g.hidden = empty;
    if (toggle) toggle.hidden = empty;
  });
}
function menuAccessPanel(edit) {
  const rows = [...document.querySelectorAll(".nav button[data-page]")].map((b) => {
    const group = b.closest(".submenu") ? document.querySelector(`.nav .menu-toggle[data-target="${b.closest(".submenu").id}"] .txt`)?.textContent.replace(/^\d+\.\s*/, "") : "";
    return { page: b.dataset.page, label: b.querySelector(".txt")?.textContent || b.textContent, group };
  });
  let area = null;
  const cols = viewRoles();
  const body = rows.map(({ page, label, group }) => {
    const head = group !== area ? [(area = group), group ? `<tr class="permgroup"><th colspan="${cols.length + 1}">${esc(group)}</th></tr>` : ""][1] : "";
    const fixed = page === "dashboard";
    const cells = cols.map((r) => {
      const on = canSeeMenu(page, r), lock = r === "admin" || fixed || !edit;
      return `<td class="pcheck"><input type="checkbox" ${on ? "checked" : ""} ${lock ? "disabled" : ""} aria-label="${esc(ROLES[r])}: ${esc(label)}" ${lock ? "" : `onchange="toggleMenu('${page}','${r}',this.checked)"`}></td>`;
    }).join("");
    return head + `<tr><td class="plabel">${esc(label)}</td>${cells}</tr>`;
  }).join("");
  return `<section class="panel"><div class="panelhead"><h3>Menu access</h3></div><p class="muted">Which menu items each role sees. A hidden menu can still be reached from a link, for example from Work Package. The Dashboard is always shown.</p>
    <div class="tablewrap"><table class="permtable"><thead><tr><th>Menu</th>${cols.map((r) => `<th class="prole"><span>${esc(ROLES[r])}</span></th>`).join("")}</tr></thead><tbody>${body}</tbody></table></div></section>`;
}
const allowedFor = (key, r) => r === "admin" || (db.permissions[key] || PERMISSIONS.find((p) => p[1] === key)?.[3] || []).includes(r);

Object.assign(pages, {
  officers: officersPage,
  bureaus: bureausPage,
  systemsettings: () => {
    const [tab, bar] = tabs("settings", ["General", "Roles & Permissions", "Public holidays", "Integrations", "Audit history"]);
    const body = {
      General: () => withoutHead(generalSettings()),
      "Roles & Permissions": rolesAndPermissions,
      "Public holidays": holidayPanel,
      Integrations: () => panel("Integration health", sampleRows([["Integration", "Status", "Last refresh"], ["GitLab", pill("Connected", "green"), "Sample: today 10:42"], ["Jenkins (DEV only)", pill("Connected", "green"), "Sample: today 10:40"], ["Telegram approval detection", pill("Future enhancement", "gray"), "—"]])),
      "Audit history": () => panel("Audit history", auditTable()),
    };
    return head("System Settings", "General configuration, who can do what, integrations and the audit history.") + bar + body[tab]();
  },
});

FOCUS.admin = ["Full menu access: accounts, bureaus, configuration, integration health and audit history.", ["officers", "bureaus", "systemsettings"]];
Object.assign(LINKS, { officers: "Officer List", bureaus: "Bureau List", systemsettings: "System Settings & Audit" });
