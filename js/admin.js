// PMS Administrator screens: accounts, bureaus, access, integrations and audit (sections 5, 10, 13.2).
// Uses the helpers from components.js and workflows.js. Data resets on reload.

// Account roles on the Officer List. A chief, leader or member gets the PMS role of their own bureau or team.
// A Deputy Bureau Chief who also leads projects (leads: true) works as their team's leader and still approves the requests of the projects their chief assigns.
// Management and the PMS team sit above the bureaus: their accounts have no bureau.
const NO_BUREAU = ["PMS Administrator", "Director", "Deputy Director", "Project Manager", "Project Coordinator"];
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
  { name: "Deputy Chief A", email: "deputy.a@example.com", bureau: "R&DB", team: "Development", access: "Deputy Bureau Chief", leads: true, active: true },
  { name: "Deputy Chief B", email: "deputy.b@example.com", bureau: "DMB", access: "Deputy Bureau Chief", leads: true, active: true },
  { name: "Deputy Chief C", email: "deputy.c@example.com", bureau: "QAB", access: "Deputy Bureau Chief", leads: true, active: true },
  { name: "Deputy Chief D", email: "deputy.d@example.com", bureau: "R&DB", team: "Business Analyst", access: "Deputy Bureau Chief", leads: true, active: true },
  { name: "Deputy Chief E", email: "deputy.e@example.com", bureau: "TRNB", access: "Deputy Bureau Chief", leads: true, active: true },
  { name: "Deputy Chief F", email: "deputy.f@example.com", bureau: "MMB", access: "Deputy Bureau Chief", leads: true, active: true },
  { name: "Deputy Chief G", email: "deputy.g@example.com", bureau: "ITSB", access: "Deputy Bureau Chief", active: true },
  { name: "Deputy Chief H", email: "deputy.h@example.com", bureau: "ITIB", team: "Deployment", access: "Deputy Bureau Chief", leads: true, active: true },
  { name: "Chief DMB", email: "chief.dmb@example.com", bureau: "DMB", access: "Bureau Chief", active: true },
  { name: "QA Chief A", email: "qa.chief@example.com", bureau: "QAB", access: "Bureau Chief", active: true },
  { name: "Chief ITIB", email: "chief.itib@example.com", bureau: "ITIB", access: "Bureau Chief", active: true },
  { name: "Chief ITSB", email: "chief.itsb@example.com", bureau: "ITSB", access: "Bureau Chief", active: true },
  { name: "Chief MMB", email: "chief.mmb@example.com", bureau: "MMB", access: "Bureau Chief", active: true },
  { name: "Chief TRNB", email: "chief.trnb@example.com", bureau: "TRNB", access: "Bureau Chief", active: true },
  { name: "Director A", email: "director@example.com", bureau: "", access: "Director", active: true },
  { name: "Deputy Director A", email: "deputy.director@example.com", bureau: "", access: "Deputy Director", active: true },
  { name: "Deputy Director B", email: "deputy.director.b@example.com", bureau: "", access: "Deputy Director", active: true },
  { name: "PM A", email: "pm.a@example.com", bureau: "", access: "Project Manager", active: true },
  { name: "PM B", email: "pm.b@example.com", bureau: "", access: "Project Manager", active: true },
  { name: "PM C", email: "pm.c@example.com", bureau: "", access: "Project Manager", active: true },
  { name: "Coordinator A", email: "coordinator.a@example.com", bureau: "", access: "Project Coordinator", active: true },
  { name: "Coordinator B", email: "coordinator.b@example.com", bureau: "", access: "Project Coordinator", active: true },
];
const OFFICER_DEFAULTS = officers.map((o) => ({ ...o })); // for moving saved accounts to the new roles (app.js)
const teamsOfBureau = (b) => Object.keys(TEAM_ROLE_KEYS).filter((t) => TEAM_ROLE_KEYS[t][3] === b);
// The officer's SDLC team: the one they are set to, or their bureau's only team.
const officerTeam = (o) => (o.team && teamsOfBureau(o.bureau).includes(o.team) ? o.team : teamsOfBureau(o.bureau)[0] || "");
const adminLog = [];
// Deputy chiefs: each covers the projects their bureau's chief assigns them (db.deputyProjects: bureau → project → deputy).
// On a request, the deputy chief of the project in the requesting bureau and in the receiving bureau signs before the
// chief; a project with no deputy chief assigned in a bureau skips that step.
const leadsTeam = (o) => o.access === "Team Leader" || (o.access === "Deputy Bureau Chief" && !!o.leads);
const officerNamed = (n) => officers.find((o) => o.name === n);
const isDeputyChief = (n) => officerNamed(n)?.access === "Deputy Bureau Chief";
const deputyOfficers = (bureau) => officers.filter((o) => o.active && o.access === "Deputy Bureau Chief" && (!bureau || o.bureau === bureau)).map((o) => o.name);
const DEPUTY_SEED = Object.fromEntries([["R&DB", (p) => (p === "GDT HomeTax / Cambodia Tax Administration System (Web)" ? "Deputy Chief D" : p === "Receiving Payment System" ? "" : "Deputy Chief A")], ["DMB", () => "Deputy Chief B"], ["QAB", () => "Deputy Chief C"],
  ["TRNB", () => "Deputy Chief E"], ["MMB", () => "Deputy Chief F"], ["ITSB", () => "Deputy Chief G"], ["ITIB", () => "Deputy Chief H"]]
  .map(([b, who]) => [b, Object.fromEntries(db.projects.map((p) => [p.name, who(p.name)]))]));
db.deputyProjects ||= JSON.parse(JSON.stringify(DEPUTY_SEED));
const deputyOf = (bureau, project) => { const n = db.deputyProjects[bureau]?.[project]; return n && deputyOfficers(bureau).includes(n) ? n : ""; };
// The bureau whose deputies a role assigns: a chief their own bureau; the administrator any.
const canAssignDeputies = (bureau) => role === "admin" || (allowed("deputies") && CHIEF_BUREAU[role] === bureau);
function setProjectDeputy(bureau, project, name) {
  if (!canAssignDeputies(bureau)) return;
  (db.deputyProjects[bureau] ||= {})[project] = name;
  logAdmin(name ? `${name} now covers ${project} as ${bureau} deputy chief` : `${project} has no ${bureau} deputy chief now`, "deputychiefs");
}
// Deputy Directors: each covers whole bureaus, or some teams of a bureau (db.ddTeams lists the teams), set in Administration → Bureaus & Deputies. On a request the Deputy Director
// covering Development approves it in the system; the one covering Quality Assurance signs the RQA05 on paper.
const ddOfficers = () => officers.filter((o) => o.active && o.access === "Deputy Director").map((o) => o.name);
db.ddTeams ||= { "Deputy Director A": ["Business Analyst", "Development", "Database Management"], "Deputy Director B": ["Quality Assurance", "Security Assurance", "Deployment", "Training", "Media", "Instruction"] };
const ddOf = (team) => ddOfficers().find((n) => (db.ddTeams[n] || []).includes(team)) || "";
// The Deputy Directors covering a bureau's teams, e.g. "Deputy Director A" or "Deputy Director A (Development)".
const ddOfBureau = (b) => { const teams = teamsOfBureau(b), by = [...new Set(teams.map(ddOf).filter(Boolean))]; return by.map((n) => { const mine = teams.filter((t) => ddOf(t) === n); return mine.length === teams.length ? n : `${n} (${mine.join(", ")})`; }); };
function setDdBureau(bureau, name) { if (!allowed("ddteams") || !name) return; for (const t of teamsOfBureau(bureau)) setDdTeam(name, t, true, true); logAdmin(`${name} now covers the whole ${bureau} bureau`, "deputydirectors"); }
function setDdTeam(name, team, on, quiet) {
  if (!allowed("ddteams")) return;
  for (const n of Object.keys(db.ddTeams)) if (on && n !== name) db.ddTeams[n] = db.ddTeams[n].filter((t) => t !== team); // one Deputy Director per team
  const list = (db.ddTeams[name] ||= []);
  if (on && !list.includes(team)) list.push(team);
  if (!on) db.ddTeams[name] = list.filter((t) => t !== team);
  if (quiet) return;
  logAdmin(`${name} ${on ? "now covers" : "no longer covers"} the ${team} team`, "deputydirectors");
}

function logAdmin(message, page) {
  adminLog.unshift([now(), ROLES[role], esc(message)]);
  go(page);
}
// Add officer (dialog): a bureau only for bureau roles; a team only where the bureau has more than one and the person works in one
// (not a chief, not a deputy chief who does not lead). Names must be unique: deputy assignments and "act as" use them.
function addOfficerDialog() {
  initDialog("Add officer", "GitLab signs them in with this email; the account role, bureau and team decide the PMS role.",
    `<div class="formgrid" id="addOfficerForm" onchange="addOfficerFields()">
      ${field('Name <b class="req">*</b>', '<input name="name" required>')}${field('Email registered in GitLab <b class="req">*</b>', '<input name="email" type="email" required>')}
      ${field("Account role", `<select name="access">${options(ACCOUNT_ROLES, "Team Member")}</select>`)}
      <div class="field" data-f="bureau"><label>Bureau <b class="req">*</b></label><select name="bureau">${options(["", ...BUREAUS], "")}</select></div>
      <div class="field" data-f="nobureau" hidden><label>Bureau</label><span class="muted">None: management, PMs and coordinators sit above the bureaus</span></div>
      <div class="field" data-f="leads" hidden><label>Leads projects</label><label class="small"><input type="checkbox" name="leads" checked> Also a team leader (most deputy chiefs are)</label></div>
      <div class="field" data-f="team" hidden><label>Team <b class="req">*</b></label><select name="team"></select></div>
      <p class="muted wide" data-f="role"></p></div>`, "addOfficer(this)", "Add officer");
  addOfficerFields();
}
function addOfficerFields() {
  const f = document.querySelector("#dialog form"), show = (k, on) => (f.querySelector(`[data-f="${k}"]`).hidden = !on);
  const access = f.access.value, none = NO_BUREAU.includes(access), b = none ? "" : f.bureau.value, deputy = access === "Deputy Bureau Chief";
  const inTeam = !none && (["Team Leader", "Team Member"].includes(access) || (deputy && f.leads.checked)), teams = b ? teamsOfBureau(b) : [];
  show("bureau", !none); show("nobureau", none); show("leads", deputy); show("team", inTeam && teams.length > 1);
  if (teams.length > 1 && !teams.includes(f.team.value)) f.team.innerHTML = options(teams);
  const draft = { access, bureau: b, team: teams.length > 1 ? f.team.value : "", leads: deputy && f.leads.checked };
  const r = none || b ? pmsRoleOf(draft) : "";
  f.querySelector('[data-f="role"]').innerHTML = r ? `PMS role: <b>${esc(ROLES[r] || "—")}</b>${draft.leads ? ", and deputy chief" : ""}` : "Choose the bureau to see the PMS role.";
}
function addOfficer(f) {
  const name = f.name.value.trim(), email = f.email.value.trim().toLowerCase(), access = f.access.value, none = NO_BUREAU.includes(access), bureau = none ? "" : f.bureau.value;
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) return alert("Enter a name and the email registered in GitLab.");
  if (officers.some((o) => o.email === email)) return alert("An account with this email already exists.");
  if (officers.some((o) => o.name.toLowerCase() === name.toLowerCase())) return alert(`An officer is already named ${name}. Use a name that tells them apart: deputy assignments and "act as" go by name.`);
  if (!none && !bureau) return alert(`Choose the bureau: a ${access} belongs to one.`);
  const chief = access === "Bureau Chief" && officers.find((o) => o.active && o.bureau === bureau && o.access === "Bureau Chief");
  if (chief) return alert(`${bureau} already has a chief (${chief.name}). Deactivate that account first, or choose another role.`);
  const deputy = access === "Deputy Bureau Chief", leads = deputy && f.leads.checked, teams = teamsOfBureau(bureau);
  const team = teams.length > 1 && (["Team Leader", "Team Member"].includes(access) || leads) ? f.team.value : "";
  officers.push({ name, email, bureau, ...(team ? { team } : {}), access, ...(leads ? { leads: true } : {}), active: true });
  f.closest("dialog").close();
  logAdmin("Created account " + email, "officers");
  toast(deputy ? `${name} added. Their chief assigns their projects in Bureaus & Deputies.` : access === "Deputy Director" ? `${name} added. Set the bureaus they lead in Bureaus & Deputies.` : `${name} added as ${ROLES[pmsRoleOf(officers.at(-1))] || access}.`);
}
function setOfficer(index, key, value) {
  const o = officers[index], bureau = key === "bureau" ? value : o.bureau, access = key === "access" ? value : o.access;
  const chief = access === "Bureau Chief" && officers.find((x) => x !== o && x.active && x.bureau === bureau && x.access === "Bureau Chief");
  if (chief) { alert(`${bureau} already has a chief (${chief.name}). Deactivate that account first, or choose another role.`); return go("officers"); }
  if (key === "leads" && !value) delete officers[index].leads; else officers[index][key] = value;
  if (key === "bureau") officers[index].team = teamsOfBureau(value)[0] || "";
  if (key === "access") { const o = officers[index]; if (NO_BUREAU.includes(value)) Object.assign(o, { bureau: "", team: "" }); else if (!o.bureau) Object.assign(o, { bureau: BUREAUS[0], team: teamsOfBureau(BUREAUS[0])[0] || "" }); }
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
    NO_BUREAU.includes(o.access) ? '<span class="muted">—</span>' : isAdmin() ? `<select onchange="setOfficer(${i},'bureau',this.value)">${options(BUREAUS, o.bureau)}</select>` : o.bureau,
    teamsOfBureau(o.bureau).length > 1 && isAdmin() ? `<select aria-label="Team of ${esc(o.name)}" onchange="setOfficer(${i},'team',this.value)">${options(teamsOfBureau(o.bureau), officerTeam(o))}</select>` : esc(officerTeam(o) || "—"),
    (isAdmin() ? `<select onchange="setOfficer(${i},'access',this.value)">${options(ACCOUNT_ROLES, o.access)}</select>` : o.access) +
      (o.access === "Deputy Bureau Chief" ? `<label class="small"><input type="checkbox" ${o.leads ? "checked" : ""} ${isAdmin() ? `onchange="setOfficer(${i},'leads',this.checked)"` : "disabled"}> Also leads projects</label>` : ""),
    `<b>${esc(ROLES[pmsRoleOf(o)] || "—")}</b>${o.access === "Deputy Bureau Chief" && o.leads ? '<small class="en">and deputy chief</small>' : ""}`,
    o.active ? pill("Active", "green") : pill("Inactive", "gray"),
    isAdmin() ? button(o.active ? "Deactivate" : "Activate", `toggleOfficer(${i})`) : "",
  ]);
  return `<section class="panel"><div class="panelhead"><h3>Officers</h3>${isAdmin() ? button("Add officer", "addOfficerDialog()", true) : ""}</div>` + sampleRows([["Name", "GitLab email", "Bureau", "Team", "Account role", "PMS role", "Status", ""], ...rows]) + "</section>";
}

// Administration → Bureaus & Deputies → Deputy Chiefs. Built for hundreds of projects: one bureau at a time (a chief sees their own),
// a count per deputy chief, search and filter, bulk assign, and 50 projects per page.
const DEP_PAGE = 50;
const depBureaus = () => bureaus.map((b) => b[0]).filter((b) => deputyOfficers(b).length);
const depBureau = () => { const all = depBureaus(), own = CHIEF_BUREAU[role]; return all.includes(own) ? own : all.includes(ui.depBureau) ? ui.depBureau : all[0]; };
const depState = () => (ui.dep ||= { q: "", who: "", page: 0, sel: [] });
function depRows() {
  const b = depBureau(), st = depState(), q = st.q.toLowerCase();
  return db.projects.filter((p) => (!q || `${p.name} ${p.code || ""} ${p.shortcut || ""}`.toLowerCase().includes(q))
    && (!st.who || (st.who === "-" ? !deputyOf(b, p.name) : deputyOf(b, p.name) === st.who)));
}
function deputyPanel() {
  const all = depBureaus();
  if (!all.length) return '<p class="muted">No officer has the account role Deputy Bureau Chief. Add one in Officers &amp; Roles.</p>';
  const b = depBureau(), st = depState(), edit = canAssignDeputies(b), names = deputyOfficers(b), own = CHIEF_BUREAU[role] === b;
  const n = (who) => db.projects.filter((p) => (who === "-" ? !deputyOf(b, p.name) : deputyOf(b, p.name) === who)).length;
  const chip = (who, label) => `<button type="button" class="depchip ${st.who === who ? "on" : ""}" onclick="depSet('who','${esc(who)}')">${label} <b>${who ? n(who) : db.projects.length}</b></button>`;
  return `<p class="muted">On a request (DBR001, FQA03, FQA04) the project's deputy chief in the requesting bureau confirms it before the R&amp;D Chief; the one in the receiving bureau agrees or disagrees before that chief. A project with no deputy chief skips that step.${edit ? "" : " Only this bureau's chief (or the administrator) changes it."}</p>
    <div class="deptools">
      ${own || all.length < 2 ? `<b>${esc(b)} deputy chiefs</b>` : `<label>Bureau <select onchange="ui.depBureau=this.value;Object.assign(depState(),{who:'',page:0,sel:[]});depRefresh(true)">${options(all, b)}</select></label>`}
      <input type="search" placeholder="Search project name or code" aria-label="Search projects" value="${esc(st.q)}" oninput="depSet('q',this.value)">
    </div>
    <div class="depchips" role="group" aria-label="Filter by deputy chief">${chip("", "All projects")}${names.map((x) => chip(x, esc(x))).join("")}${chip("-", "No deputy chief")}</div>
    <div id="depTable">${depTable()}</div>`;
}
function depTable() {
  const b = depBureau(), st = depState(), edit = canAssignDeputies(b), names = deputyOfficers(b), rows = depRows();
  const pages = Math.max(1, Math.ceil(rows.length / DEP_PAGE)); st.page = Math.min(st.page, pages - 1);
  const shown = rows.slice(st.page * DEP_PAGE, (st.page + 1) * DEP_PAGE), sel = st.sel.filter((x) => rows.some((p) => p.name === x));
  const allOn = shown.length && shown.every((p) => sel.includes(p.name));
  const bulk = edit ? `<div class="depbulk"><span>${sel.length ? `<b>${sel.length}</b> selected` : "Tick projects to assign several at once"}</span>
      ${sel.length ? `<select id="depBulkWho" aria-label="Deputy chief for the selected projects"><option value="" disabled selected>Choose a deputy chief…</option>${names.map((x) => `<option>${esc(x)}</option>`).join("")}<option value="-">No deputy chief (remove)</option></select>${button("Assign", "depBulk()", true)}${button("Clear", "depState().sel=[];depRefresh()")}` : ""}</div>` : "";
  const status = (p) => (p.pause ? pill(p.pause, p.pause === "Suspended" ? "red" : "amber") : "");
  return bulk + (rows.length ? `<div class="tablewrap"><table class="deptable"><thead><tr>${edit ? `<th class="pcheck"><input type="checkbox" aria-label="Select the projects on this page" ${allOn ? "checked" : ""} onchange="depPick(null,this.checked)"></th>` : ""}<th>Project</th><th>Code</th><th>${esc(b)} deputy chief</th></tr></thead><tbody>` +
    shown.map((p) => `<tr>${edit ? `<td class="pcheck"><input type="checkbox" aria-label="Select ${esc(p.name)}" ${sel.includes(p.name) ? "checked" : ""} onchange="depPick(${esc(JSON.stringify(p.name))},this.checked)"></td>` : ""}<td>${esc(p.name)} ${status(p)}</td><td class="muted">${esc(p.code || p.id)}</td>
      <td><select aria-label="${esc(b)} deputy chief for ${esc(p.name)}" ${edit ? `onchange="setProjectDeputy('${esc(b)}',${esc(JSON.stringify(p.name))},this.value)"` : "disabled"}><option value="">No deputy chief</option>${names.map((x) => `<option ${x === deputyOf(b, p.name) ? "selected" : ""}>${esc(x)}</option>`).join("")}</select></td></tr>`).join("") +
    `</tbody></table></div>` : '<div class="empty">No project matches.</div>') +
    `<div class="deppager"><span class="muted">${rows.length ? `${st.page * DEP_PAGE + 1}–${st.page * DEP_PAGE + shown.length} of ${rows.length} projects` : ""}</span>${pages > 1 ? `${button("Previous", "depSet('page'," + (st.page - 1) + ")")}<span>Page ${st.page + 1} of ${pages}</span>${button("Next", "depSet('page'," + (st.page + 1) + ")")}` : ""}</div>`;
}
// Redraw the table only, so the search box keeps its focus; the whole panel when the counts change.
function depRefresh(all) { if (all) return go("deputychiefs"); const t = document.getElementById("depTable"); if (t) t.innerHTML = depTable(); }
function depSet(key, value) {
  const st = depState(), pages = Math.ceil(depRows().length / DEP_PAGE);
  if (key === "page") { if (value < 0 || value >= pages) return; st.page = value; return depRefresh(); }
  st[key] = value; st.page = 0;
  return key === "q" ? depRefresh() : depRefresh(true);
}
function depPick(name, on) {
  const st = depState(), names = name ? [name] : depRows().slice(st.page * DEP_PAGE, (st.page + 1) * DEP_PAGE).map((p) => p.name);
  st.sel = on ? [...new Set([...st.sel, ...names])] : st.sel.filter((x) => !names.includes(x));
  depRefresh();
}
function depBulk() {
  const b = depBureau(), st = depState(), pick = document.getElementById("depBulkWho").value, who = pick === "-" ? "" : pick, list = st.sel.filter((x) => depRows().some((p) => p.name === x));
  if (!canAssignDeputies(b) || !list.length) return;
  if (!pick) return alert("Choose the deputy chief for the selected projects.");
  if (!who && !confirm(`Remove the ${b} deputy chief from ${list.length} project${list.length > 1 ? "s" : ""}? Their requests will skip that step.`)) return;
  for (const p of list) (db.deputyProjects[b] ||= {})[p] = who;
  st.sel = [];
  logAdmin(who ? `${who} now covers ${list.length} project${list.length > 1 ? "s" : ""} as ${b} deputy chief` : `${list.length} project${list.length > 1 ? "s have" : " has"} no ${b} deputy chief now`, "deputychiefs");
}
// Administration → Deputy Directors: which SDLC teams each covers. One Deputy Director per team.
function ddPanel() {
  const names = ddOfficers(), edit = allowed("ddteams");
  if (!names.length) return '<p class="muted">No officer has the account role Deputy Director. Set one on the Officer List.</p>';
  return `<p class="muted">Each Deputy Director leads some bureaus: a whole bureau, or some of its teams. The one covering Development approves requests (DBR001, FQA03, FQA04) before the PM's final review; the one covering Quality Assurance signs the RQA05 on paper (the PM records it).${edit ? "" : " Only the PM, the Director and the administrator change this."}</p>` +
    `<div class="tablewrap"><table class="permtable ddtable"><thead><tr><th>Bureau</th><th>Team</th><th>Deputy Director</th></tr></thead><tbody>` +
    bureaus.map(([b, bname]) => { const teams = teamsOfBureau(b); if (!teams.length) return "";
      const all = [...new Set(teams.map(ddOf))], whole = all.length === 1 ? all[0] : "";
      const bureauCell = `<th rowspan="${teams.length}">${esc(b)} <small class="en">${esc(bname)}</small>${teams.length > 1 ? `<div class="field"><label>Whole bureau</label><select aria-label="Deputy Director for the whole ${esc(b)} bureau" ${edit ? `onchange="setDdBureau('${esc(b)}',this.value)"` : "disabled"}>${options(["", ...names], whole)}</select></div>` : ""}</th>`;
      return teams.map((t, i) => `<tr>${i ? "" : bureauCell}<td>${esc(t)}</td><td><select aria-label="Deputy Director for ${esc(t)}" ${edit ? `onchange="this.value ? setDdTeam(this.value,'${esc(t)}',true) : setDdTeam(ddOf('${esc(t)}'),'${esc(t)}',false)"` : "disabled"}>${options(["", ...names], ddOf(t))}</select></td></tr>`).join("");
    }).join("") +
    "</tbody></table></div>";
}
function bureausPage() {
  const rows = bureaus.map((b) => [b[0], b[1], officers.filter((o) => o.bureau === b[0] && o.active).length]);
  const chief = (b) => officers.filter((o) => o.active && o.bureau === b && o.access === "Bureau Chief").map((o) => o.name).join(", ");
  const none = '<span class="muted">None</span>';
  return panel("Bureaus", sampleRows([["Code", "Name", "Active officers", "Deputy Director", "Chief", "Deputy chiefs"], ...rows.map((r) => [...r, ddOfBureau(r[0]).map(esc).join("<br>") || none, esc(chief(r[0])) || none, deputyOfficers(r[0]).map((n) => esc(n) + (officerNamed(n)?.leads ? ` <small class="en">also leads ${esc(officerTeam(officerNamed(n)))}</small>` : "")).join("<br>") || none])])) +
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
  director: "Management. Signs the RQA05 and other papers; the PM records the Director's decisions. Sets the teams each Deputy Director covers. Can view everything.",
  deputy: "Management, like the Director. Leads some bureaus, or some teams of a bureau (Administration → Bureaus & Deputies). The one covering Development approves requests (DBR001, FQA03, FQA04) in the system; the one covering QA signs the RQA05 on paper; the PM records their other decisions.",
  pm: "Plans the work: tickets, projects and versions, charters, documents; records management's decisions; approves timesheets.",
  coord: "Helps the PM keep tickets, projects, versions and documents up to date.",
  depchief: "Deputy chief who does not lead a team. Approves the requests (DBR001, FQA03, FQA04) of the projects their chief assigns (Administration → Bureaus & Deputies), before the chief. A deputy chief who also leads projects has their team's leader role and approves the same way.",
  ...Object.fromEntries(Object.entries(CHIEF_INFO).map(([r, t]) => [r, `Chief of ${CHIEF_BUREAU[r]}: ${t}, reviews the bureau's timesheets.`])),
  ...Object.fromEntries(Object.entries(TEAM_ROLE_KEYS).flatMap(([t, [l, m]]) => [
    [l, TEAM_INFO[l] || `Leads ${t} on the projects their chief assigns: starts the team's tickets, reviews its work before it is done.`],
    [m, TEAM_INFO[m] || `Works on ${t} tasks and fills in their timesheet.`]])),
};
// Which PMS role an account gets from its account role on the Officer List.
// A chief, leader or member account gets the role of the officer's own bureau or team.
const BY_CHIEF = "bychief", BY_LEADER = "byleader", BY_MEMBER = "bymember";
const ROLE_MAP_DEFAULT = { "PMS Administrator": "admin", Director: "director", "Deputy Director": "deputy", "Project Manager": "pm", "Project Coordinator": "coord", "Bureau Chief": BY_CHIEF, "Deputy Bureau Chief": "depchief", "Team Leader": BY_LEADER, "Team Member": BY_MEMBER };
// Fixed by how DICT is organised, so it is not editable (an edit could turn every member into management).
const ROLE_ORDER = Object.keys(ROLES); // management, then each bureau: chief, then each team's leader and member
const pmsRoleOf = (o) => {
  if (o.access === "Deputy Bureau Chief" && o.leads) return leaderOf(officerTeam(o)); // a deputy chief who leads projects works as their team's leader
  const m = ROLE_MAP_DEFAULT[o.access];
  if (m === BY_CHIEF) return CHIEF_ROLES.find((r) => CHIEF_BUREAU[r] === o.bureau);
  if (m === BY_LEADER) return leaderOf(officerTeam(o));
  if (m === BY_MEMBER) return memberOf(officerTeam(o));
  return m;
};
const BY_LABEL = { [BY_CHIEF]: "Chief of the officer's own bureau", [BY_LEADER]: "Leader of the officer's own team", [BY_MEMBER]: "Member of the officer's own team" };
const roleLabel = (r) => BY_LABEL[r] || ROLES[r] || "—";
// The role tables are long: show one group at a time.
const ROLE_VIEWS = { "Management & chiefs": ["admin", ...MANAGEMENT_ROLES, DEPUTY_ROLE, ...CHIEF_ROLES], "Team leaders": LEADER_ROLES, "Team members": MEMBER_ROLES };
const viewRoles = () => ROLE_VIEWS[ui.roleView] || ROLE_VIEWS["Management & chiefs"];
const roleViewBar = () => `<div class="tabs" role="tablist" aria-label="Roles to show">${Object.keys(ROLE_VIEWS).map((v) => `<button role="tab" aria-selected="${v === (ui.roleView || "Management & chiefs")}" class="${v === (ui.roleView || "Management & chiefs") ? "active" : ""}" onclick="ui.roleView='${v}';go('roles')">${v} (${ROLE_VIEWS[v].length})</button>`).join("")}</div>`;
const canSetPermissions = () => role === "admin"; // only the administrator, so nobody can lock themselves in

function togglePermission(key, r, on) {
  const list = (db.permissions[key] ||= [...(PERMISSIONS.find((p) => p[1] === key)[3])]);
  if (on && !list.includes(r)) list.push(r);
  if (!on) list.splice(list.indexOf(r), 1);
  const label = PERMISSIONS.find((p) => p[1] === key)[2];
  logAdmin(`${on ? "Gave" : "Took away"} "${label}" ${on ? "to" : "from"} ${ROLES[r]}`, "roles");
}
function resetPermissions() {
  if (!confirm("Put every permission and account-role mapping back to the defaults?")) return;
  db.permissions = permDefaults();
  db.menuAccess = menuDefaults();
  logAdmin("Reset roles and permissions to the defaults", "roles");
}
function rolesAndPermissions() {
  const edit = canSetPermissions();
  const count = (r) => (r === "admin" ? PERMISSIONS.length : PERMISSIONS.filter((p) => allowedFor(p[1], r)).length);
  const M = ROLE_MAP_DEFAULT, accounts = (r) => ACCOUNT_ROLES.filter((a) => M[a] === r || (M[a] === BY_CHIEF && isChief(r)) || ((M[a] === BY_LEADER || a === "Deputy Bureau Chief") && isLeader(r)) || (M[a] === BY_MEMBER && isMember(r)));
  const people = (r) => officers.filter((o) => o.active && pmsRoleOf(o) === r).length;
  const roleRows = viewRoles().map((r) => [`<b>${esc(ROLES[r])}</b>`, `<span class="wrapcell">${ROLE_INFO[r]}</span>`, accounts(r).map(esc).join(", ") || '<span class="muted">—</span>', people(r), `${count(r)} of ${PERMISSIONS.length}`]);
  const holders = (a, f = () => true) => officers.filter((o) => o.active && o.access === a && f(o)).length;
  const mapRows = [
    [["PMS Administrator", "Director", "Deputy Director", "Project Manager", "Project Coordinator"].map(esc).join("<br>"), "The same role", "No bureau", ["PMS Administrator", "Director", "Deputy Director", "Project Manager", "Project Coordinator"].reduce((n, a) => n + holders(a), 0)],
    ["Bureau Chief", "Chief of their bureau", "R&DB chief → R&D Chief", holders("Bureau Chief")],
    ["Deputy Bureau Chief, also leads projects", "Leader of their team, and deputy chief", "R&DB deputy in Development → Dev Leader", holders("Deputy Bureau Chief", (o) => o.leads)],
    ["Deputy Bureau Chief, does not lead", "Deputy Chief", "Approves the requests of their assigned projects", holders("Deputy Bureau Chief", (o) => !o.leads)],
    ["Team Leader", "Leader of their team", "Media team → Media Leader", holders("Team Leader")],
    ["Team Member", "Member of their team", "QA team → QA Member", holders("Team Member")],
  ];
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
    panel("How an officer gets their PMS role", `<p class="muted">The account role, bureau and team on the Officer List decide it; this follows how DICT is organised and cannot be changed here. Each officer's PMS role shows on the Officer List.</p>` + sampleRows([["Account role (Officer List)", "PMS role", "Example", "Active officers"], ...mapRows]));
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
    pm: [...all.filter((p) => !adminOnly.includes(p)), "bureaus"], // Bureaus & Deputies: sets the Deputy Directors' bureaus; sees the deputy chiefs
    coord: all.filter((p) => !adminOnly.includes(p)),
    director: [...management, "qa", "bureaus"], // QA: follow releases; Bureaus & Deputies: sets the Deputy Directors' bureaus
    deputy: [...management, "dev", "db", "qa"], // approves requests (DBR001, FQA03, FQA04) in the system
    rdchief: [...MENU_COMMON, ...teamMenus("rdchief"), "projectinit", "charter", "bureaus"],
    depchief: [...MENU_COMMON, ...TEAM_PAGES], // narrowed to their own bureau's teams (canSeeMenu)

    devlead: [...MENU_COMMON, "dev", "qa", "projectinit"], // QA: the leader's steps on QA requests (submit, fix and retest)
    deplead: [...MENU_COMMON, "deployment", "qa"], // production deployment is a step of the QA request
    deploy: [...MENU_COMMON, "deployment", "qa"],
  };
  for (const r of [...CHIEF_ROLES, ...LEADER_ROLES, ...MEMBER_ROLES]) byRole[r] ||= [...MENU_COMMON, ...teamMenus(r), ...(isChief(r) ? ["bureaus"] : [])]; // chiefs assign their bureau's deputy chiefs (Bureaus & Deputies)
  return byRole;
}
db.menuAccess ||= {}; // filled from menuDefaults() once every script has loaded (app.js)
// A deputy chief sees only the team menus of the bureau of the officer they act as (top bar), like that bureau's chief.
const TEAM_PAGES = Object.values(TEAM_MENU);
const deputyTeamPages = () => { const o = officerNamed(actingAs()); if (o?.access !== "Deputy Bureau Chief") return []; const b = o.bureau, chief = Object.keys(CHIEF_BUREAU).find((c) => CHIEF_BUREAU[c] === b); return chief ? teamMenus(chief) : []; };
// A deputy chief who leads a team also sees their bureau's other team menus, where the requests they approve are.
const canSeeMenu = (page, r = role) => r === "admin" || page === "dashboard" || (r === role && TEAM_PAGES.includes(page) && deputyTeamPages().includes(page)) || ((db.menuAccess[r] || []).includes(page) && !(r === DEPUTY_ROLE && r === role && TEAM_PAGES.includes(page) && !deputyTeamPages().includes(page)));
function toggleMenu(page, r, on) {
  const list = (db.menuAccess[r] ||= []);
  if (on && !list.includes(page)) list.push(page);
  if (!on && list.includes(page)) list.splice(list.indexOf(page), 1);
  logAdmin(`${on ? "Showed" : "Hid"} the menu "${document.querySelector(`.nav button[data-page="${page}"] .txt`)?.textContent}" ${on ? "to" : "from"} ${ROLES[r]}`, "roles");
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
  // Officers & Roles: the accounts, and what each role may do and see.
  officers: () => {
    const [tab, bar] = tabs("officers", ["Officer List", "Roles & Permissions"]);
    return head("Officers & Roles", "Accounts, bureau, team and role. GitLab signs users in; the account role and team decide the PMS role, and the role decides permissions and menus.") + bar + (tab === "Officer List" ? officersPage() : rolesAndPermissions());
  },
  // Bureaus & Deputies: the bureaus, who leads them, and which projects each deputy chief covers.
  bureaus: () => {
    const names = ["Bureau List", ...(isAdmin() || allowed("deputies") || allowed("ddteams") ? ["Deputy Chiefs"] : []), ...(isAdmin() || allowed("ddteams") ? ["Deputy Directors"] : [])];
    const [tab, bar] = tabs("bureaus", names);
    const body = { "Bureau List": bureausPage, "Deputy Chiefs": () => panel("Deputy chiefs by project", deputyPanel()), "Deputy Directors": () => panel("Bureaus and teams each Deputy Director leads", ddPanel()) };
    return head("Bureaus & Deputies", "DICT bureaus; the Deputy Directors who lead them; the projects each deputy chief covers, as their chief assigns.") + bar + body[tab]();
  },
  systemsettings: () => {
    const names = ["General", "Public holidays", "Integrations", "Audit history"];
    const [tab, bar] = tabs("settings", names);
    const body = {
      General: () => withoutHead(generalSettings()),
      "Public holidays": holidayPanel,
      Integrations: () => panel("Integration health", sampleRows([["Integration", "Status", "Last refresh"], ["GitLab", pill("Connected", "green"), "Sample: today 10:42"], ["Jenkins (DEV only)", pill("Connected", "green"), "Sample: today 10:40"], ["Telegram approval detection", pill("Future enhancement", "gray"), "—"]])),
      "Audit history": () => panel("Audit history", auditTable()),
    };
    return head("System Settings", "General configuration, who can do what, public holidays, integrations and the audit history.") + bar + body[tab]();
  },
});

FOCUS.admin = ["Full menu access: accounts, bureaus, deputies, configuration, integration health and audit history.", ["officers", "bureaus", "systemsettings"]];
Object.assign(LINKS, { officers: "Officers & Roles", bureaus: "Bureaus & Deputies", systemsettings: "System Settings & Audit" });
