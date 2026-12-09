// Ticket flow: the PM registers a ticket and assigns SDLC teams; a chief picks it up and assigns people;
// the team works it (Development adds a leader review); the PM reviews project initialization and compiles charters.
// Every Action / Unplanned Request is a ticket. Its team assignments live on the ticket as `assign`,
// the project information from the leader as `inits`, and every step as `history`.

const TEAMS = {
  "Business Analyst": { label: "BA", bureau: "R&DB", leader: false, review: false },
  Development: { label: "DEV", bureau: "R&DB", leader: true, review: true },
  "Database Management": { label: "DB", bureau: "DMB", leader: false, review: false },
  "Quality Assurance": { label: "QA", bureau: "QAB", leader: false, review: false },
  "Security Assurance": { label: "SEC", bureau: "ITIB", leader: false, review: false },
};
// One chief can control several teams (the R&D chief controls both BA and Development).
const CHIEF_TEAMS = { chief: ["Business Analyst", "Development", "Database Management", "Security Assurance"], qalead: ["Quality Assurance"] };
const STATE_NOTE = { Waiting: "Waiting for the PM to start it", Open: "Waiting for the chief to pick it up", Assigned: "Assigned, not started", "In Progress": "Work in progress", "In Review": "Waiting for the leader's review", Done: "Done" };

const findTicket = (id) => [...db.actions, ...db.unplanned].find((r) => r.id === id);
const isApproved = (r) => (r.decision !== undefined ? r.decision === "Approved" : !["Draft", "On Hold"].includes(r.status));
const stateClass = (status) => "st-" + status.replace(" ", "");
const teamTag = (a) => `<span class="tag ${stateClass(a.status)}" title="${esc(a.team)}: ${esc(a.status)}">${TEAMS[a.team].label} · ${a.status}</span>`;
const teamsCell = (r) => (r.assign || []).map(teamTag).join(" ") || '<span class="muted">Not assigned</span>';
const peopleOf = (a) => [a.leader && `Leader: ${a.leader}`, a.members && a.members.length && `Members: ${a.members.join(", ")}`].filter(Boolean).join(" · ") || "—";
const canPick = (team) => role === "admin" || (CHIEF_TEAMS[role] || []).includes(team);
const canWork = () => ["admin", "chief", "devlead", "qalead", "member", "tester"].includes(role);
const canReview = () => role === "admin" || role === "devlead";
const staffOf = (team) => officers.filter((o) => o.active && o.bureau === TEAMS[team].bureau);
const finish = (message, id) => { document.getElementById("dialog").close(); logAdmin(message, currentPage); };

const ticketExtra = (r) =>
  `<a class="link" onclick="traceReference('${r.id}')">Trace</a> ·` + (canManage() && isApproved(r) ? ` <a class="link" onclick="assignDialog('${r.id}')">Assign teams</a> ·` : "");

/* ---------- Step 2: the PM assigns teams ---------- */
function assignDialog(id) {
  const t = findTicket(id);
  const rows = Object.entries(TEAMS).map(([team, cfg]) => {
    const a = (t.assign || []).find((x) => x.team === team);
    const locked = a && !["Waiting", "Open"].includes(a.status);
    let right = "";
    if (locked && a.status === "Done") right = `<label class="pbtn wide" title="Send it back to the team's chief"><input type="checkbox" name="reopen" value="${esc(team)}"><span>Reopen</span></label>`;
    else if (!locked) right = `<label class="pbtn wide"><input type="checkbox" name="start" value="${esc(team)}" ${a && a.status === "Open" ? "checked disabled" : ""}><span>Start now</span></label>`;
    return `<div class="ddrow"><label class="ddname"><input type="checkbox" name="team" value="${esc(team)}" ${a ? "checked" : ""} ${locked ? "disabled" : ""}><span>${esc(team)}</span><small class="muted">${cfg.bureau}</small></label>${a ? teamTag(a) : ""}${right}</div>`;
  }).join("");
  const dialog = document.getElementById("dialog");
  dialog.innerHTML = `<form class="recform" onsubmit="confirmAssign(event,'${id}')"><header><div><h3>Assign teams · ${esc(id)}</h3><small>${esc(t.title)}</small></div><button type="button" class="x" aria-label="Close" onclick="this.closest('dialog').close()">×</button></header><div class="trace"><p class="muted">Tick the teams that should work on this ticket. <b>Start now</b> sends it to that team's chief; teams that are not started wait until you start them. You do not need to know the project or version yet. Teams can run in parallel.</p><div class="dd">${rows}</div></div><footer><button type="button" class="btn" onclick="this.closest('dialog').close()">Cancel</button><button class="btn primary">Save</button></footer></form>`;
  dialog.showModal();
}
function confirmAssign(event, id) {
  event.preventDefault();
  const f = new FormData(event.target), picked = f.getAll("team"), starts = f.getAll("start"), reopen = f.getAll("reopen");
  const t = findTicket(id);
  t.assign ||= [];
  for (const team of Object.keys(TEAMS)) {
    const a = t.assign.find((x) => x.team === team);
    if (!a && picked.includes(team)) {
      const now_ = starts.includes(team);
      t.assign.push({ team, status: now_ ? "Open" : "Waiting", leader: "", members: [] });
      addHistory(id, `Assigned to ${team}`, now_ ? "Starts now — waiting for chief pick-up" : "Waits until the PM starts it");
    } else if (a && a.status === "Waiting" && picked.includes(team) && starts.includes(team)) {
      a.status = "Open";
      addHistory(id, `${team} started`, "Waiting for chief pick-up");
    } else if (a && ["Waiting", "Open"].includes(a.status) && !picked.includes(team)) {
      t.assign = t.assign.filter((x) => x !== a);
      addHistory(id, `Removed ${team}`);
    } else if (a && a.status === "Done" && reopen.includes(team)) {
      a.status = "Open";
      addHistory(id, `${team} reopened`, "Sent back to the team's chief");
    }
  }
  if (t.status === "Approved" && t.assign.some((a) => a.status !== "Waiting")) t.status = "In Progress";
  finish(`Updated team assignment for ${id}`);
}

/* ---------- Steps 3 and 4: the chief picks up and assigns people ---------- */
function pickDialog(id, team) {
  const t = findTicket(id), cfg = TEAMS[team], staff = staffOf(team);
  const leaders = staff.filter((o) => o.access === "Team Leader");
  const options = (list) => list.map((o) => `<option value="${esc(o.name)}">${esc(o.name)}</option>`).join("");
  const kind = t.id.startsWith("AP") ? `Planned · ${esc(t.priority)} priority` : `Unplanned · ${esc(t.reason)}`;
  const dialog = document.getElementById("dialog");
  dialog.innerHTML = `<form class="recform" onsubmit="confirmPick(event,'${id}','${esc(team)}')"><header><div><h3>Pick up ${esc(id)} · ${esc(team)}</h3><small>${esc(t.title)} · ${kind}</small></div><button type="button" class="x" aria-label="Close" onclick="this.closest('dialog').close()">×</button></header><div class="formgrid">
    ${cfg.leader ? `<div class="field wide"><label>Leader <b class="req">*</b></label><select name="leader" required>${options(leaders.length ? leaders : staff)}</select></div>` : ""}
    <div class="field wide"><label>${cfg.leader ? "Members" : "Assign to"} ${cfg.leader ? '<em>optional</em>' : '<b class="req">*</b>'}</label><div class="chips">${staff.map((o) => `<label class="chip"><input type="checkbox" name="member" value="${esc(o.name)}"><span>${esc(o.name)}</span></label>`).join("") || '<span class="muted">No active officers in this bureau.</span>'}</div></div>
    <div class="field wide"><label>Project / version</label><p class="muted" style="margin:0">${(t.projects || []).length ? esc(t.projects.join(", ")) : "Not known yet — the team can find out while working on the ticket."}</p></div></div>
    <footer><button type="button" class="btn" onclick="this.closest('dialog').close()">Cancel</button><button class="btn primary">Pick up</button></footer></form>`;
  dialog.showModal();
}
function confirmPick(event, id, team) {
  event.preventDefault();
  const f = new FormData(event.target), leader = f.get("leader") || "";
  const members = f.getAll("member").filter((m) => m !== leader);
  if (!TEAMS[team].leader && !members.length) return alert("Choose at least one officer.");
  const a = findTicket(id).assign.find((x) => x.team === team);
  Object.assign(a, { status: "Assigned", leader, members });
  addHistory(id, `${team}: picked up`, [leader && `Leader: ${leader}`, members.length && `Members: ${members.join(", ")}`].filter(Boolean).join(" · "));
  finish(`${team} picked up ${id}`);
}
function advance(id, team, step) {
  const a = findTicket(id).assign.find((x) => x.team === team);
  if (step === "begin") { a.status = "In Progress"; addHistory(id, `${team}: work started`); }
  if (step === "finish") {
    if (TEAMS[team].review) { a.status = "In Review"; addHistory(id, `${team}: sent for leader review`); }
    else { a.status = "Done"; addHistory(id, `${team}: completed`, "The PM can now start the next team"); }
  }
  logAdmin(`${team}: ${step} ${id}`, currentPage);
}

/* ---------- Step 4: the leader reviews and adds project information ---------- */
const initBlock = (t) => `<div class="initblock"><div class="formgrid">
  <div class="field"><label>Project <b class="req">*</b></label><input name="project" list="dlProjects" required placeholder="Existing or new project"></div>
  <div class="field"><label>Version <b class="req">*</b></label><input name="version" list="dlVersions" required placeholder="e.g. v1.4.0"></div>
  <div class="field wide"><label>Scope <b class="req">*</b></label><textarea name="scope" rows="2" required></textarea></div>
  <div class="field"><label>Dimension <b class="req">*</b></label><input name="dimension" required placeholder="Size / effort / scale"></div>
  <div class="field"><label>Charter</label><select name="charter"><option ${t.id.startsWith("AP") ? "selected" : ""}>Required</option><option ${t.id.startsWith("AP") ? "" : "selected"}>Not required</option></select></div>
  <div class="field wide"><label>Deliverable <b class="req">*</b></label><textarea name="deliverable" rows="2" required></textarea></div></div>
  <a class="link" onclick="this.closest('.initblock').remove()">Remove this project</a></div>`;
function reviewDialog(id, team) {
  const t = findTicket(id);
  const dialog = document.getElementById("dialog");
  dialog.innerHTML = `<form class="recform" onsubmit="confirmReview(event,'${id}','${esc(team)}')"><header><div><h3>Review ${esc(id)} · add project information</h3><small>${esc(t.title)}</small></div><button type="button" class="x" aria-label="Close" onclick="this.closest('dialog').close()">×</button></header>
    <div class="trace"><p class="muted">One ticket can lead to several projects. Add one block per project. The PM reviews this and compiles the charter.</p>
    <datalist id="dlProjects">${db.projects.map((p) => `<option value="${esc(p.name)}">`).join("")}</datalist><datalist id="dlVersions">${[...new Set(db.versions.map((v) => v.version))].map((v) => `<option value="${esc(v)}">`).join("")}</datalist>
    <div id="initBlocks">${initBlock(t)}</div><template id="initTpl">${initBlock(t)}</template><button type="button" class="btn" onclick="initBlocks.append(initTpl.content.cloneNode(true))">＋ Add another project</button></div>
    <footer><button type="button" class="btn" onclick="this.closest('dialog').close()">Cancel</button><button class="btn primary">Submit to PM</button></footer></form>`;
  dialog.showModal();
}
function confirmReview(event, id, team) {
  event.preventDefault();
  const f = new FormData(event.target), t = findTicket(id);
  const list = f.getAll("project").map((project, i) => ({ project: project.trim(), version: f.getAll("version")[i].trim(), scope: f.getAll("scope")[i].trim(), dimension: f.getAll("dimension")[i].trim(), charter: f.getAll("charter")[i], deliverable: f.getAll("deliverable")[i].trim() }));
  if (!list.length) return alert("Add at least one project.");
  t.inits = (t.inits || []).filter((x) => !(x.team === team && x.status === "Returned"));
  let n = t.inits.length;
  for (const x of list) t.inits.push({ id: `${id}-${++n}`, team, ...x, status: "Submitted", by: ROLES[role] });
  t.assign.find((x) => x.team === team).status = "Done";
  addHistory(id, `${team}: leader review completed`, `${list.length} project${list.length > 1 ? "s" : ""} submitted to the PM`);
  finish(`Project information submitted for ${id}`);
}

/* ---------- Team task list: tickets waiting for a team ---------- */
function ticketQueue(unit) {
  const waiting = [], rows = [];
  for (const t of [...db.actions, ...db.unplanned]) {
    const a = (t.assign || []).find((x) => x.team === unit);
    if (!a) continue;
    if (a.status === "Waiting") { waiting.push(t.id); continue; }
    let act = `<span class="muted">${STATE_NOTE[a.status]}</span>`;
    const link = (fn, text) => `<a class="link" onclick="${fn}">${text}</a>`;
    if (a.status === "Open" && canPick(unit)) act = link(`pickDialog('${t.id}','${unit}')`, "Pick up &amp; assign");
    if (a.status === "Assigned" && canWork()) act = link(`advance('${t.id}','${unit}','begin')`, "Start work");
    if (a.status === "In Progress" && canWork()) act = link(`advance('${t.id}','${unit}','finish')`, TEAMS[unit].review ? "Send for review" : "Mark done");
    if (a.status === "In Review" && canReview()) act = link(`reviewDialog('${t.id}','${unit}')`, "Review &amp; add project info");
    if (a.status === "Done") act = "—";
    rows.push([`<b>${t.id}</b> <a class="link" onclick="traceReference('${t.id}')">Trace</a><br>${esc(t.title)}`, t.id.startsWith("AP") ? "Planned" : "Unplanned", esc(t.priority || t.reason), (t.projects || []).length ? esc(t.projects.join(", ")) : "Not known yet", pill(a.status, a.status === "Done" ? "green" : /Open|Review/.test(a.status) ? "amber" : ""), esc(peopleOf(a)), act]);
  }
  const note = canManage() && waiting.length ? `<p class="muted">${waiting.join(", ")} assigned to ${unit} but not started yet. Start ${waiting.length > 1 ? "them" : "it"} from the Action Plan or Unplanned Requests.</p>` : "";
  return exportPanel(`Tickets for ${unit}`, searchBox + sampleRows([["Ticket", "Type", "Priority / Reason", "Project / Version", "State", "People", ""], ...rows]) + note);
}

/* ---------- Step 5: the PM reviews project initialization and compiles charters ---------- */
function ensureProject(t, ini) {
  let p = db.projects.find((x) => x.name.toLowerCase() === ini.project.toLowerCase());
  if (!p) {
    const first = String(t.bureau || t.requester || "").split(",")[0].trim();
    p = { id: newReference("projects"), name: ini.project, bureau: BUREAUS.includes(first) ? first : "R&DB", pm: "To be assigned", health: "Not Assessed", lifecycle: "Planning" };
    db.projects.push(p);
  }
  if (!db.versions.some((v) => v.project === p.name && v.version === ini.version))
    db.versions.push({ id: newReference("versions"), project: p.name, version: ini.version, start: today(), target: t.target || today(), status: "Planning", progress: 0 });
  return p;
}
function approveInit(id, i) {
  const t = findTicket(id), ini = t.inits[i], p = ensureProject(t, ini);
  ini.status = "Approved";
  (t.projects ||= []).includes(`${p.name} ${ini.version}`) || t.projects.push(`${p.name} ${ini.version}`);
  addHistory(id, "PM approved project initialization", `${p.name} ${ini.version}`);
  logAdmin(`Approved project initialization ${ini.id}`, currentPage);
}
function returnInit(id, i) {
  const reason = prompt("Why is it returned to the team?");
  if (reason === null) return;
  const t = findTicket(id), ini = t.inits[i];
  ini.status = "Returned";
  ini.note = reason;
  const a = t.assign.find((x) => x.team === ini.team);
  if (a) a.status = "In Review";
  addHistory(id, "PM returned project initialization", `${ini.project} ${ini.version}: ${reason || "no reason given"}`);
  logAdmin(`Returned project initialization ${ini.id}`, currentPage);
}
function createCharter(id, i) {
  const t = findTicket(id), ini = t.inits[i], p = ensureProject(t, ini);
  const charter = { id: newReference("charters"), version: `${p.name} ${ini.version}`, pm: p.pm, objective: `${ini.scope}\nDimension: ${ini.dimension}\nDeliverables: ${ini.deliverable}`, target: t.target || "", status: "Draft", file: "" };
  db.charters.push(charter);
  ini.charterId = charter.id;
  addHistory(id, "PM created project charter", `${charter.id} for ${charter.version}`);
  toast(`Charter ${charter.id} created as a draft. Open Project Charter to complete it.`);
  logAdmin(`Created charter ${charter.id} from ${ini.id}`, currentPage);
}
function initPage() {
  const rows = [];
  for (const t of [...db.actions, ...db.unplanned]) (t.inits || []).forEach((ini, i) => {
    const link = (fn, text) => `<a class="link" onclick="${fn}('${t.id}',${i})">${text}</a>`;
    let act = "";
    if (canManage()) {
      if (ini.status === "Submitted") act = link("approveInit", "Approve") + " · " + link("returnInit", "Return");
      if (ini.status === "Approved" && ini.charter === "Required" && !ini.charterId) act = link("createCharter", "Create charter");
    }
    const charter = ini.charterId ? `${pill(ini.charterId, "green")}` : ini.charter === "Required" ? "Required" : "Not required";
    rows.push([`<a class="link" onclick="traceReference('${t.id}')">${t.id}</a>`, esc(ini.team), esc(ini.project), esc(ini.version), esc(ini.scope), esc(ini.dimension), esc(ini.deliverable), charter, pill(ini.status, ini.status === "Approved" ? "green" : ini.status === "Returned" ? "red" : "amber"), act]);
  });
  return head("Project Initialization", "Leaders submit scope, dimension and deliverables. The PM reviews them, creates the project and version, and compiles the project charter where one is required.") +
    exportPanel("Project initialization", searchBox + sampleRows([["Ticket", "From team", "Project", "Version", "Scope", "Dimension", "Deliverable", "Charter", "Status", ""], ...rows]));
}

/* ---------- Trace: the whole journey of one ticket ---------- */
function journey(item) {
  const assign = item.assign || [], inits = item.inits || [];
  const steps = [{ label: "Registered", state: "done", note: item.id }];
  let approval;
  if (item.decision !== undefined) approval = item.decision === "Approved" ? { state: "done", note: "Approved by Director" } : item.decision === "Pending Director" ? { state: "active", note: "Waiting for Director decision" } : { state: "stop", note: item.decision };
  else approval = item.status === "Draft" ? { state: "active", note: "Waiting for approval" } : item.status === "On Hold" ? { state: "stop", note: "On hold" } : { state: "done", note: "Approved" };
  steps.push({ label: "Approved", ...approval });
  if (!assign.length) steps.push({ label: "Team assignment", state: approval.state === "done" ? "active" : "todo", note: approval.state === "done" ? "Waiting for the PM to assign teams" : "After approval" });
  for (const a of assign) steps.push({ label: a.team, state: a.status === "Done" ? "done" : a.status === "Waiting" ? "todo" : "active", note: a.status === "Done" ? "Done" : STATE_NOTE[a.status] });
  const submitted = inits.filter((x) => x.status !== "Approved").length;
  steps.push(!inits.length ? { label: "Project initialization", state: "todo", note: "Waiting for the leader's project info" }
    : submitted ? { label: "Project initialization", state: "active", note: `${submitted} waiting for PM review` } : { label: "Project initialization", state: "done", note: `${inits.length} approved` });
  const need = inits.filter((x) => x.charter === "Required"), made = need.filter((x) => x.charterId).length;
  steps.push(!inits.length ? { label: "Charter", state: "todo", note: "After project initialization" }
    : !need.length ? { label: "Charter", state: submitted ? "todo" : "skip", note: "Not required" }
    : made === need.length ? { label: "Charter", state: "done", note: `${made} created` } : { label: "Charter", state: submitted ? "todo" : "active", note: `${made}/${need.length} created` });
  if (steps.some((x) => x.state === "stop")) steps.forEach((x) => { if (x.state === "todo") x.state = "off"; });
  return steps;
}
function traceReference(id) {
  const item = findTicket(id);
  if (!item) return;
  const planned = id.startsWith("AP"), steps = journey(item), active = steps.filter((x) => x.state === "active" || x.state === "stop");
  const chips = (text, cls = "") => String(text || "").split(",").map((x) => x.trim()).filter(Boolean).map((x) => `<span class="tag ${cls}${x.endsWith("(P)") ? " main" : ""}">${esc(x)}</span>`).join("");
  const owners = planned ? `<div class="respline"><span>Responsible bureau(s)</span>${chips(item.bureau) || "—"}${item.dd ? `<span>Deputy Directors</span>${chips(item.dd, "dd")}` : ""}</div>` : `<div class="respline"><span>Requesting unit</span>${chips(item.requester) || "—"}</div>`;
  const facts = planned
    ? [["Priority", item.priority], ["Responsible bureau(s)", item.bureau], ...(item.dd ? [["Deputy Directors", item.dd]] : []), ["Target date", item.target], ["Status", item.status], ["Expected outcome", item.outcome], ["Projects", (item.projects || []).join(", ")]]
    : [["Requester", item.requester], ["Reason", item.reason], ["Decision", item.decision], ["Impact", item.impact], ["Projects", (item.projects || []).join(", ")]];
  const hist = item.history || [], assign = item.assign || [], inits = item.inits || [];
  const dialog = document.getElementById("dialog");
  dialog.innerHTML = `<form class="recform" method="dialog"><header><div><h3>${esc(id)} · ${esc(item.title)}</h3><small>Reference code — search for it in any list to find related records</small></div><button type="button" class="x" aria-label="Close" onclick="this.closest('dialog').close()">×</button></header><div class="trace">
    <div class="nowat">${active.length ? "Now at: " + active.map((x) => `<b>${esc(x.label)}</b> — ${esc(x.note)}`).join(" &nbsp;·&nbsp; ") : "<b>Completed</b> — all steps finished"}</div>
    ${owners}
    <ol class="steps">${steps.map((x) => `<li class="${x.state}"><i></i><b>${esc(x.label)}</b><small>${esc(x.note)}</small></li>`).join("")}</ol>
    <h4>Details</h4><dl>${facts.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v || "—")}</dd>`).join("")}</dl>
    <h4>Teams (${assign.length})</h4>${sampleRows([["Team", "State", "People"], ...assign.map((a) => [esc(a.team), teamTag(a), esc(peopleOf(a))])])}
    <h4>Project initialization (${inits.length})</h4>${sampleRows([["Project", "Version", "Scope", "Dimension", "Deliverable", "Charter", "Status"], ...inits.map((x) => [esc(x.project), esc(x.version), esc(x.scope), esc(x.dimension), esc(x.deliverable), esc(x.charterId || x.charter), pill(x.status, x.status === "Approved" ? "green" : x.status === "Returned" ? "red" : "amber")])])}
    <h4>Timeline</h4>${hist.length ? `<ul class="timeline">${hist.map((h) => `<li><small>${esc(h.at)} · ${esc(h.by)}</small><b>${esc(h.event)}</b>${h.detail ? `<span>${esc(h.detail)}</span>` : ""}</li>`).join("")}</ul>` : '<p class="muted">No events recorded yet for this item.</p>'}
    </div><footer><button class="btn primary">Close</button></footer></form>`;
  dialog.showModal();
}

pages.projectinit = initPage;
