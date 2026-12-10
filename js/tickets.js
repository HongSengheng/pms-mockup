// Ticket flow: the PM registers a ticket and assigns SDLC teams; a chief picks it up and assigns people;
// the Development leader drafts project initialization and the PM finalizes it before development work starts;
// the team works the ticket (Development adds a leader review); the PM compiles charters.
// Every Action / Unplanned Request is a ticket. Its team assignments live on the ticket as `assign`,
// the project information from the leader as `inits`, and every step as `history`.

const TEAMS = {
  "Business Analyst": { label: "BA", bureau: "R&DB", leader: false, review: false },
  Development: { label: "DEV", bureau: "R&DB", leader: true, review: true },
  "Database Management": { label: "DB", bureau: "DMB", leader: false, review: false },
  "Quality Assurance": { label: "QA", bureau: "QAB", leader: false, review: false },
  "Security Assurance": { label: "SEC", bureau: "ITIB", leader: false, review: false },
  Instruction: { label: "INS", bureau: "ITSB", leader: false, review: false },
  Media: { label: "MED", bureau: "MMB", leader: false, review: false },
  Training: { label: "TRN", bureau: "TRNB", leader: false, review: false },
  Deployment: { label: "DEP", bureau: "ITIB", leader: false, review: false },
};
// One chief can control several teams (the R&D chief controls both BA and Development).
const CHIEF_TEAMS = { chief: ["Business Analyst", "Development", "Database Management", "Security Assurance", "Instruction", "Media", "Training", "Deployment"], qalead: ["Quality Assurance"] };
const STATE_NOTE = { Waiting: "Waiting for the PM to start it", Open: "Waiting for the chief to pick it up", Assigned: "Assigned, not started", "In Progress": "Work in progress", "In Review": "Waiting for the leader's review", Done: "Done" };

const findTicket = (id) => [...db.actions, ...db.unplanned].find((r) => r.id === id);
const isApproved = (r) => (r.decision !== undefined ? r.decision === "Approved" : !["Draft", "On Hold"].includes(r.status));
const stateClass = (status) => "st-" + status.replace(" ", "");
const teamTag = (a) => `<span class="tag ${stateClass(a.status)}" title="${esc(a.team)}: ${esc(a.status)}">${TEAMS[a.team].label} · ${a.status}</span>`;
// Teams column: the teams needing attention first, at most three, then "+N more" to show the rest.
const TEAM_ORDER = ["Open", "In Review", "In Progress", "Assigned", "Waiting", "Done"];
const teamsCell = (r) => {
  const list = [...(r.assign || [])].sort((x, y) => TEAM_ORDER.indexOf(x.status) - TEAM_ORDER.indexOf(y.status));
  if (!list.length) return '<span class="muted">Not assigned</span>';
  const shown = list.slice(0, 3).map(teamTag).join(" "), rest = list.slice(3);
  if (!rest.length) return `<span class="teams">${shown}</span>`;
  return `<span class="teams">${shown} <span class="more" hidden>${rest.map(teamTag).join(" ")}</span> <button type="button" class="moretoggle" aria-expanded="false" onclick="toggleTeams(this,${rest.length})">+${rest.length} more</button></span>`;
};
function toggleTeams(btn, n) {
  const open = btn.getAttribute("aria-expanded") !== "true";
  btn.previousElementSibling.hidden = !open;
  btn.setAttribute("aria-expanded", open);
  btn.textContent = open ? "Show less" : `+${n} more`;
}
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
    return `<div class="ddrow"><label class="ddname"><input type="checkbox" name="team" value="${esc(team)}" ${a ? "checked" : ""} ${locked ? "disabled" : ""} onchange="syncSdlc(this)"><span>${esc(team)}</span><small class="muted">${cfg.bureau}</small></label>${a ? teamTag(a) : ""}${right}</div>`;
  }).join("");
  const everyTeam = Object.keys(TEAMS).every((team) => (t.assign || []).some((x) => x.team === team));
  const sdlc = `<div class="ddrow allrow"><label class="ddname"><input type="checkbox" class="sdlc" ${everyTeam ? "checked" : ""} onchange="this.closest('.dd').querySelectorAll('input[name=team]:not(:disabled)').forEach((c) => (c.checked = this.checked))"><span>SDLC</span><small class="muted">All teams</small></label></div>`;
  const dialog = document.getElementById("dialog");
  dialog.innerHTML = `<form class="recform" onsubmit="confirmAssign(event,'${id}')"><header><div><h3>Assign teams · ${esc(id)}</h3><small>${esc(t.title)}</small></div><button type="button" class="x" aria-label="Close" onclick="this.closest('dialog').close()">×</button></header><div class="trace"><p class="muted">Tick the teams that should work on this ticket. <b>Start now</b> sends it to that team's chief; teams that are not started wait until you start them. You do not need to know the project or version yet. Teams can run in parallel.</p><div class="dd">${sdlc}${rows}</div></div><footer><button type="button" class="btn" onclick="this.closest('dialog').close()">Cancel</button><button class="btn primary">Save</button></footer></form>`;
  dialog.showModal();
}
// Keep the SDLC box ticked only while every team is ticked.
function syncSdlc(box) {
  const dd = box.closest(".dd");
  dd.querySelector(".sdlc").checked = [...dd.querySelectorAll("input[name=team]")].every((c) => c.checked);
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
  if (["Approved", "Not started"].includes(t.status) && t.assign.some((a) => a.status !== "Waiting")) t.status = "In Progress";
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
    else { a.status = "Done"; a.doneOn = today(); addHistory(id, `${team}: completed`, "The PM can now start the next team"); }
  }
  logAdmin(`${team}: ${step} ${id}`, currentPage);
}

/* ---------- Step 4: the leader drafts project initialization, before development starts ---------- */
const teamInits = (t, team) => (t.inits || []).filter((x) => x.team === team);
const initReady = (t, team) => teamInits(t, team).length > 0 && teamInits(t, team).every((x) => x.status === "Approved");
const needsDraft = (t, team) => !teamInits(t, team).length || teamInits(t, team).some((x) => x.status === "Returned");
// One task line in the draft: which team does it, what, and optionally which member and by when.
// Members already picked for that team on this ticket are listed first, then the rest of its bureau.
const memberOptions = (t, team, owner = "") => {
  const a = (t.assign || []).find((x) => x.team === team);
  const picked = a ? [a.leader, ...a.members].filter(Boolean) : [];
  const others = staffOf(team).map((o) => o.name).filter((n) => !picked.includes(n));
  if (owner && !picked.includes(owner) && !others.includes(owner)) others.unshift(owner);
  const group = (label, names) => (names.length ? `<optgroup label="${esc(label)}">${names.map((n) => `<option value="${esc(n)}" ${n === owner ? "selected" : ""}>${esc(n)}</option>`).join("")}</optgroup>` : "");
  return `<option value="">No member yet</option>${group("On this ticket", picked)}${group(TEAMS[team].bureau + " officers", others)}`;
};
const taskRow = (t, task = {}) => {
  const unit = task.unit || "Development";
  return `<div class="taskrow">
  <select name="tunit" aria-label="Team" onchange="this.parentElement.querySelector('[name=towner]').innerHTML = memberOptions(findTicket('${t.id}'), this.value)">${Object.keys(TEAMS).map((team) => `<option ${team === unit ? "selected" : ""}>${esc(team)}</option>`).join("")}</select>
  <input name="ttitle" aria-label="Task to do" placeholder="Task to do" value="${esc(task.title || "")}">
  <select name="towner" aria-label="Assign to member">${memberOptions(t, unit, task.owner)}</select>
  <label>Start <input type="date" name="tstart" value="${esc(task.start || "")}"></label>
  <label>Expected finish <input type="date" name="tdue" value="${esc(task.due || "")}"></label>
  <button type="button" class="x" aria-label="Remove task" onclick="this.parentElement.remove()">×</button></div>`;
};
const addTaskRow = (button, id) => button.previousElementSibling.insertAdjacentHTML("beforeend", taskRow(findTicket(id)));
const initFields = (t, ini = {}) => {
  const charter = ini.charter || (t.id.startsWith("AP") ? "Required" : "Not required");
  return `<div class="formgrid initfields">
  <div class="field"><label>Project <b class="req">*</b></label><input name="project" list="dlProjects" required placeholder="Existing or new project" value="${esc(ini.project || "")}"></div>
  <div class="field"><label>Version <em>optional</em></label><input name="version" placeholder="Can be set later" value="${esc(ini.version || "")}"></div>
  <div class="field wide"><label>Scope <b class="req">*</b></label><textarea name="scope" rows="2" required>${esc(ini.scope || "")}</textarea></div>
  <div class="field"><label>Dimension <b class="req">*</b></label><input name="dimension" required placeholder="Size / effort / scale" value="${esc(ini.dimension || "")}"></div>
  <div class="field"><label>Charter</label><select name="charter">${["Required", "Not required"].map((o) => `<option ${o === charter ? "selected" : ""}>${o}</option>`).join("")}</select></div>
  <div class="field wide"><label>Deliverable <b class="req">*</b></label><textarea name="deliverable" rows="2" required>${esc(ini.deliverable || "")}</textarea></div>
  <div class="field wide"><label>Related projects that may be involved <em>optional</em></label><div class="chips">${db.projects.map((p) => `<label class="chip"><input type="checkbox" name="rproject" value="${esc(p.name)}" ${(ini.projects || []).includes(p.name) ? "checked" : ""}><span>${esc(p.name)}</span></label>`).join("")}</div></div>
  <div class="field wide"><label>Related teams to involve <em>optional</em></label><div class="chips">${Object.keys(TEAMS).filter((team) => team !== "Development").map((team) => `<label class="chip"><input type="checkbox" name="related" value="${esc(team)}" ${(ini.teams || []).includes(team) ? "checked" : ""}><span>${esc(team)}</span></label>`).join("")}</div></div>
  <div class="field wide"><label>Tasks to do and assigned member <em>optional</em></label><div class="tasklist">${(ini.tasks || [{}]).map((task) => taskRow(t, task)).join("")}</div><button type="button" class="btn" onclick="addTaskRow(this,'${t.id}')">＋ Add task</button></div></div>`;
};
const initBlock = (t, ini) => `<div class="initblock">${initFields(t, ini)}<a class="link" onclick="this.closest('.initblock').remove()">Remove this project</a></div>`;
const initLists = () => `<datalist id="dlProjects">${db.projects.map((p) => `<option value="${esc(p.name)}">`).join("")}</datalist>`;
const readInits = (form) => [...form.querySelectorAll(".initfields")].map((block) => {
  const value = (el, name) => el.querySelector(`[name=${name}]`).value.trim();
  const ini = Object.fromEntries(["project", "version", "scope", "dimension", "charter", "deliverable"].map((key) => [key, value(block, key)]));
  ini.tasks = [...block.querySelectorAll(".taskrow")].map((row) => ({ unit: value(row, "tunit"), title: value(row, "ttitle"), owner: value(row, "towner"), start: value(row, "tstart"), due: value(row, "tdue") })).filter((x) => x.title);
  ini.projects = [...block.querySelectorAll("[name=rproject]:checked")].map((c) => c.value).filter((p) => p.toLowerCase() !== ini.project.toLowerCase());
  // A team that was given a task is involved, even if it was not ticked.
  const teams = [...block.querySelectorAll("[name=related]:checked")].map((c) => c.value).concat(ini.tasks.map((x) => x.unit));
  ini.teams = [...new Set(teams)].filter((team) => team !== "Development");
  return ini;
});
function draftDialog(id, team) {
  const t = findTicket(id), returned = teamInits(t, team).filter((x) => x.status === "Returned");
  const note = returned.map((x) => `<p class="muted"><b>Returned by PM:</b> ${esc(x.note || "no reason given")}</p>`).join("");
  const dialog = document.getElementById("dialog");
  dialog.innerHTML = `<form class="recform" onsubmit="confirmDraft(event,'${id}','${esc(team)}')"><header><div><h3>Draft project initialization · ${esc(id)}</h3><small>${esc(t.title)}</small></div><button type="button" class="x" aria-label="Close" onclick="this.closest('dialog').close()">×</button></header>
    <div class="trace"><p class="muted">One ticket can lead to several projects. Add one block per project. Development starts after the PM finalizes this.</p>${note}${initLists()}
    <div id="initBlocks">${returned.length ? returned.map((x) => initBlock(t, x)).join("") : initBlock(t)}</div><template id="initTpl">${initBlock(t)}</template><button type="button" class="btn" onclick="initBlocks.append(initTpl.content.cloneNode(true))">＋ Add another project</button></div>
    <footer><button type="button" class="btn" onclick="this.closest('dialog').close()">Cancel</button><button class="btn primary">Submit to PM</button></footer></form>`;
  dialog.showModal();
}
function confirmDraft(event, id, team) {
  event.preventDefault();
  const t = findTicket(id), list = readInits(event.target);
  if (!list.length) return alert("Add at least one project.");
  if ([...event.target.querySelectorAll(".taskrow")].some((r) => !r.querySelector("[name=ttitle]").value.trim() && ["towner", "tstart", "tdue"].some((n) => r.querySelector(`[name=${n}]`).value))) return alert("Describe the task for every line that has a member or a date.");
  if (list.some((x) => x.tasks.some((k) => k.start && k.due && k.due < k.start))) return alert("A task's expected finish date cannot be before its start date.");
  let n = Math.max(0, ...(t.inits || []).map((x) => Number(x.id.split("-")[2]) || 0));
  t.inits = (t.inits || []).filter((x) => !(x.team === team && x.status === "Returned"));
  for (const x of list) t.inits.push({ id: `${id}-${++n}`, team, ...x, status: "Submitted", by: ROLES[role] });
  addHistory(id, `${team}: project initialization drafted`, `${list.length} project${list.length > 1 ? "s" : ""} sent to the PM to finalize`);
  finish(`Project initialization drafted for ${id}`);
}
function completeReview(id, team) {
  Object.assign(findTicket(id).assign.find((x) => x.team === team), { status: "Done", doneOn: today() });
  addHistory(id, `${team}: leader review completed`);
  logAdmin(`${team}: review ${id}`, currentPage);
}

/* ---------- Team board: one card per ticket, one column per assignment state ---------- */
// The one thing that can happen next for a team on a ticket: { label, fn, to } when this role can do it, otherwise { note }.
function nextStep(t, unit, a) {
  const go = (label, fn, to) => ({ label, fn: `${fn}('${t.id}','${unit}'${fn === "advance" ? `,'${to === "In Progress" ? "begin" : "finish"}'` : ""})`, to });
  // Development cannot start or continue until the PM has finalized project initialization.
  if (TEAMS[unit].review && ["Assigned", "In Progress", "In Review"].includes(a.status) && !initReady(t, unit))
    return !needsDraft(t, unit) ? { note: "Waiting for the PM to finalize project initialization" }
      : canReview() ? { label: "Draft project initialization", fn: `draftDialog('${t.id}','${unit}')` } : { note: "Waiting for the leader's project initialization" };
  if (a.status === "Open") return canPick(unit) ? go("Pick up", "pickDialog", "Assigned") : { note: STATE_NOTE.Open };
  if (a.status === "Assigned") return canWork() ? go("Start work", "advance", "In Progress") : { note: STATE_NOTE.Assigned };
  if (a.status === "In Progress") return canWork() ? go(TEAMS[unit].review ? "Send for review" : "Mark done", "advance", TEAMS[unit].review ? "In Review" : "Done") : { note: STATE_NOTE["In Progress"] };
  if (a.status === "In Review") return canReview() ? go("Complete review", "completeReview", "Done") : { note: STATE_NOTE["In Review"] };
  return { note: "" };
}
const BOARD_FILTERS = ["All", "Waiting on me", "Late", "High priority"];
const isLate = (t, a) => a.status !== "Done" && !!t.target && t.target < today();
function teamBoard(unit) {
  const filter = BOARD_FILTERS.includes(ui.boardFilter) ? ui.boardFilter : "All";
  const items = [], waiting = [];
  for (const t of [...db.actions, ...db.unplanned]) {
    const a = (t.assign || []).find((x) => x.team === unit);
    if (!a) continue;
    if (a.status === "Waiting") { waiting.push(t.id); continue; }
    if (a.status === "Done" && a.doneOn && daysBetween(a.doneOn, today()) > 30) continue; // keep Done short
    items.push({ t, a, step: nextStep(t, unit, a) });
  }
  const keep = { All: () => true, "Waiting on me": (x) => !!x.step.fn, Late: (x) => isLate(x.t, x.a), "High priority": (x) => x.t.priority === "High" }[filter];
  const cols = [["Open", "Waiting for pick-up"], ["Assigned", "Assigned"], ["In Progress", "In progress"], ...(TEAMS[unit].review ? [["In Review", "In review"]] : []), ["Done", "Done in the last 30 days"]];
  const card = ({ t, a, step }) => {
    const tasks = db.tasks.filter((k) => k.ticket === t.id && k.unit === unit), tasksDone = tasks.filter((k) => k.status === "Completed").length;
    const docs = db.documents.filter((d) => d.ticket === t.id && d.unit === unit), signed = docs.filter((d) => d.status === "Signed Off").length;
    const people = [a.leader, ...(a.members || [])].filter(Boolean).join(", ");
    const due = a.status === "Done" ? `Done${a.doneOn ? " " + shortDate(a.doneOn) : ""}` : t.target ? `Due ${show("target", t.target, t)}` : '<span class="muted">No due date</span>';
    return `<article class="bcard${isLate(t, a) ? " late" : ""}" ${step.to ? `draggable="true" ondragstart="event.dataTransfer.setData('text/plain','${t.id}')"` : ""}>
      <div class="bctop"><a class="link" onclick="traceReference('${t.id}')" title="Open Trace">${t.id}</a>${t.id.startsWith("UP") ? '<small class="kind">Unplanned</small>' : ""}${t.priority ? `<small class="prio p${t.priority}">${esc(t.priority)}</small>` : ""}</div>
      <b class="kh">${esc(t.title)}</b>${t.titleEn ? `<small class="en">${esc(t.titleEn)}</small>` : ""}
      <ul class="bcmeta"><li>${due}</li>${people ? `<li>${esc(people)}</li>` : ""}${tasks.length ? `<li>Tasks ${tasksDone}/${tasks.length} done</li>` : ""}${docs.length ? `<li>Deliverables ${signed}/${docs.length} signed off</li>` : ""}</ul>
      ${step.fn ? `<button type="button" class="btn small" onclick="${step.fn}">${step.label}</button>` : step.note ? `<small class="muted bcnote">${esc(step.note)}</small>` : ""}
    </article>`;
  };
  const shown = items.filter(keep);
  const board = cols.map(([state, label]) => {
    const list = shown.filter((x) => x.a.status === state);
    return `<section class="bcol" ondragover="event.preventDefault();this.classList.add('over')" ondragleave="this.classList.remove('over')" ondrop="dropCard(event,'${unit}','${state}')" aria-label="${label}">
      <h4>${label} <span class="count">${list.length}</span></h4>${list.map(card).join("") || '<p class="muted bcempty">Nothing here</p>'}</section>`;
  }).join("");
  const filters = `<div class="seg" role="group" aria-label="Show">${BOARD_FILTERS.map((f) => `<button type="button" aria-pressed="${f === filter}" onclick="ui.boardFilter='${f}';go(currentPage)">${f}</button>`).join("")}</div>`;
  const note = canManage() && waiting.length ? `<p class="muted">Not started yet: ${waiting.join(", ")}. Start ${waiting.length > 1 ? "them" : "it"} from Assign teams on the Action Plan or Unplanned Requests.</p>` : "";
  const hint = items.length ? '<p class="muted boardhint">Drag a card to the next column, or use its button. Cards move one step at a time.</p>' : "";
  return `<section class="panel"><div class="panelhead"><h3>${unit} board</h3>${filters}</div>${items.length ? `<div class="board" style="--cols:${cols.length}">${board}</div>` : `<p class="muted">No tickets for ${unit} yet. The PM assigns tickets from the Action Plan or Unplanned Requests.</p>`}${hint}${note}</section>`;
}
// A drop runs the same step as the card's button, so drag and click follow the same rules.
function dropCard(event, unit, state) {
  event.preventDefault();
  event.currentTarget.classList.remove("over");
  const t = findTicket(event.dataTransfer.getData("text/plain")), a = t && (t.assign || []).find((x) => x.team === unit);
  if (!a || a.status === state) return;
  const step = nextStep(t, unit, a);
  if (step.to === state) return Function(step.fn)();
  alert(step.to ? `${t.id} can only move to "${step.to}" next. Cards move one step at a time.` : step.note || `${t.id} cannot move from here.`);
}

/* ---------- Step 5: the PM finalizes project initialization and compiles charters ---------- */
function ensureProject(t, ini) {
  let p = db.projects.find((x) => x.name.toLowerCase() === ini.project.toLowerCase());
  if (!p) {
    const first = String(t.bureau || t.requester || "").split(",")[0].trim();
    p = { id: newReference("projects"), name: ini.project, bureau: BUREAUS.includes(first) ? first : "R&DB", pm: "To be assigned", health: "Not Assessed", lifecycle: "Planning" };
    db.projects.push(p);
  }
  if (ini.version && !db.versions.some((v) => v.project === p.name && v.version === ini.version))
    db.versions.push({ id: newReference("versions"), project: p.name, version: ini.version, start: t.start || today(), target: t.target || today(), status: "Planning", progress: 0 });
  return p;
}
function approveInit(id, i) {
  const t = findTicket(id), ini = t.inits[i], p = ensureProject(t, ini);
  ini.status = "Approved";
  const label = `${p.name} ${ini.version}`.trim();
  (t.projects ||= []).includes(label) || t.projects.push(label);
  addHistory(id, "PM finalized project initialization", label);
  // Related teams join the ticket as "Waiting", so the PM still decides when each one starts.
  for (const team of ini.teams || [])
    if (!t.assign.some((x) => x.team === team)) {
      t.assign.push({ team, status: "Waiting", leader: "", members: [] });
      addHistory(id, `Assigned to ${team}`, "From project initialization — waits until the PM starts it");
    }
  for (const x of ini.tasks || [])
    db.tasks.push({ id: newReference("tasks"), ...x, project: p.name, version: ini.version ? label : "", init: ini.id, status: "Not Started", label: "" });
  if ((ini.tasks || []).length) addHistory(id, "Tasks created", `${ini.tasks.length} for ${label}`);
  logAdmin(`Finalized project initialization ${ini.id}`, currentPage);
}
function finalizeDialog(id, i) {
  const t = findTicket(id), ini = t.inits[i];
  const dialog = document.getElementById("dialog");
  dialog.innerHTML = `<form class="recform" onsubmit="confirmFinalize(event,'${id}',${i})"><header><div><h3>Finalize project initialization · ${esc(ini.id)}</h3><small>${esc(t.title)} · drafted by ${esc(ini.by)}</small></div><button type="button" class="x" aria-label="Close" onclick="this.closest('dialog').close()">×</button></header>
    <div class="trace"><p class="muted">Correct the draft if needed. Finalizing creates the project and version if they are new, adds the related teams to the ticket and creates the tasks.</p>${initLists()}${initFields(t, ini)}</div>
    <footer><button type="button" class="btn" onclick="this.closest('dialog').close()">Cancel</button><button class="btn primary">Finalize</button></footer></form>`;
  dialog.showModal();
}
function confirmFinalize(event, id, i) {
  event.preventDefault();
  const ini = readInits(event.target)[0];
  if (ini.tasks.some((k) => k.start && k.due && k.due < k.start)) return alert("A task's expected finish date cannot be before its start date.");
  Object.assign(findTicket(id).inits[i], ini);
  document.getElementById("dialog").close();
  approveInit(id, i);
}
function returnInit(id, i) {
  const reason = prompt("Why is it returned to the team?");
  if (reason === null) return;
  const t = findTicket(id), ini = t.inits[i];
  ini.status = "Returned";
  ini.note = reason;
  addHistory(id, "PM returned project initialization", `${`${ini.project} ${ini.version}`.trim()}: ${reason || "no reason given"}`);
  logAdmin(`Returned project initialization ${ini.id}`, currentPage);
}
// The version can be left empty at initialization and filled in once it is decided.
function setVersion(id, i) {
  const version = (prompt("Version (e.g. v1.4.0)") || "").trim();
  if (!version) return;
  const t = findTicket(id), ini = t.inits[i];
  ini.version = version;
  const p = ensureProject(t, ini), label = `${p.name} ${version}`;
  const at = (t.projects || []).indexOf(p.name);
  // Keep the bare project name while another block of this ticket still has no version.
  if (at >= 0 && !t.inits.some((x) => x.status === "Approved" && !x.version && x.project.toLowerCase() === p.name.toLowerCase())) t.projects.splice(at, 1);
  (t.projects ||= []).includes(label) || t.projects.push(label);
  for (const task of db.tasks) if (task.init === ini.id) task.version = label;
  addHistory(id, "PM set version", label);
  logAdmin(`Set version of ${ini.id}`, currentPage);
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
      if (ini.status === "Submitted") act = link("finalizeDialog", "Finalize") + " · " + link("returnInit", "Return");
      if (ini.status === "Approved" && !ini.version) act = link("setVersion", "Set version");
      else if (ini.status === "Approved" && ini.charter === "Required" && !ini.charterId) act = link("createCharter", "Create charter");
    }
    const charter = ini.charterId ? `${pill(ini.charterId, "green")}` : ini.charter === "Required" ? "Required" : "Not required";
    rows.push([`<a class="link" onclick="traceReference('${t.id}')">${t.id}</a>`, esc(ini.team), esc(ini.project), esc(ini.version) || '<span class="muted">Not set yet</span>', esc(ini.scope), esc(ini.dimension), esc(ini.deliverable), esc((ini.projects || []).join(", ")) || "—", esc((ini.teams || []).join(", ")) || "—", (ini.tasks || []).map((x) => esc(`${TEAMS[x.unit].label}: ${x.title}`)).join("<br>") || "—", charter, pill(ini.status, ini.status === "Approved" ? "green" : ini.status === "Returned" ? "red" : "amber"), act]);
  });
  return head("Project Initialization", "The Development leader drafts scope, dimension, deliverables, related teams and tasks. The PM finalizes them before development starts, and compiles the project charter where one is required.") +
    exportPanel("Project initialization", searchBox + sampleRows([["Ticket", "From team", "Project", "Version", "Scope", "Dimension", "Deliverable", "Related projects", "Related teams", "Tasks", "Charter", "Status", ""], ...rows]));
}

/* ---------- Trace: the whole journey of one ticket ---------- */
// The ticket's steps, left to right: Registered → Approval → Teams → Project initialization → Charter → Completed.
// All teams are one step ("2/9 done") so the strip stays readable even when every SDLC team is assigned.
function journey(item) {
  const assign = item.assign || [], inits = item.inits || [], request = item.decision !== undefined;
  const steps = [{ label: "Registered", state: "done", note: item.id }];
  // Approval: named for what is waiting until it has happened.
  if (request) steps.push(item.decision === "Approved" ? { label: "Approved", state: "done", note: "By the Director" }
    : item.decision === "Pending Director" ? { label: "Director decision", state: "active", note: "Waiting for the Director" }
    : { label: item.decision, state: "stop", note: "Director decision" });
  else steps.push(item.status === "Draft" ? { label: "Approval", state: "active", note: "Waiting for approval" } : { label: "Approved", state: "done", note: "By the PM" });
  const approved = steps[1].state === "done";
  // Teams
  const blocked = (a) => TEAMS[a.team].review && a.status === "Assigned" && !initReady(item, a.team);
  const done = assign.filter((a) => a.status === "Done").length;
  const working = assign.filter((a) => a.status !== "Waiting" && a.status !== "Done" && !blocked(a));
  steps.push(!assign.length ? { label: "Teams", state: approved ? "active" : "todo", note: approved ? "Waiting for the PM to assign teams" : "After approval" }
    : done === assign.length ? { label: "Teams", state: "done", note: assign.length === 1 ? "Done" : `All ${assign.length} done` }
    : { label: "Teams", state: working.length ? "active" : "todo", note: `${done}/${assign.length} done` + (working.length ? `, ${working.map((a) => TEAMS[a.team].label).join(", ")} working` : "") });
  // Project initialization and charter: only needed once Development is involved.
  const dev = assign.find((a) => TEAMS[a.team].review), waiting = inits.filter((x) => x.status !== "Approved").length;
  steps.push(!inits.length ? { label: "Project initialization", state: dev && dev.status === "Assigned" ? "active" : dev ? "todo" : "skip", note: dev ? "Waiting for the leader's draft" : "Only when Development is assigned" }
    : waiting ? { label: "Project initialization", state: "active", note: `${waiting} waiting for the PM to finalize` } : { label: "Project initialization", state: "done", note: `${inits.length} finalized` });
  const need = inits.filter((x) => x.charter === "Required"), made = need.filter((x) => x.charterId).length;
  steps.push(!inits.length ? { label: "Charter", state: dev ? "todo" : "skip", note: dev ? "After project initialization" : "Only when Development is assigned" }
    : !need.length ? { label: "Charter", state: waiting ? "todo" : "skip", note: "Not required" }
    : made === need.length ? { label: "Charter", state: "done", note: `${made} created` } : { label: "Charter", state: waiting ? "todo" : "active", note: `${made}/${need.length} created` });
  // Completed follows the ticket's own status, so the strip and the status never disagree.
  const allDone = assign.length && done === assign.length;
  steps.push(item.status === "Completed" ? { label: "Completed", state: "done", note: item.actualFinish ? shortDate(item.actualFinish) : "Done" }
    : item.status === "On Hold" ? { label: "On hold", state: "stop", note: "Status is On Hold" }
    : allDone ? { label: "Completed", state: "active", note: "All teams done; waiting for the PM to mark Completed" }
    : { label: "Completed", state: "todo", note: "When every team is done" });
  if (steps.some((x) => x.state === "stop")) steps.forEach((x) => { if (x.state === "todo") x.state = "off"; });
  return steps;
}
const daysBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
// One line comparing plan with reality, e.g. "Finished 2 days late" or "On track".
function variance(item) {
  const { start, target, actualStart, actualFinish } = item;
  if (actualFinish && target) {
    const d = daysBetween(target, actualFinish);
    return d > 0 ? ["late", `Finished ${plural(d, "day")} late`] : d < 0 ? ["ok", `Finished ${plural(-d, "day")} early`] : ["ok", "Finished on time"];
  }
  if (actualFinish) return ["", "Finished"];
  if (target && today() > target) return ["late", `${plural(daysBetween(target, today()), "day")} past the planned finish`];
  if (actualStart) return ["ok", target ? `On track, ${plural(daysBetween(today(), target), "day")} left` : "In progress, no planned finish"];
  if (start && today() > start) return ["late", `Start is ${plural(daysBetween(start, today()), "day")} late`];
  if (start && start > today()) return ["", `Starts in ${plural(daysBetween(today(), start), "day")}`];
  return ["", start || target ? "" : "No plan set"];
}
function traceReference(id) {
  const item = findTicket(id);
  if (!item) return;
  const request = item.decision !== undefined, steps = journey(item), now = steps.filter((x) => x.state === "active" || x.state === "stop");
  const chips = (text, cls = "") => String(text || "").split(",").map((x) => x.trim()).filter(Boolean).map((x) => `<span class="tag ${cls}${x.endsWith("(P)") ? " main" : ""}">${esc(x)}</span>`).join("");
  const owners = request ? `<div class="respline"><span>Requested by</span>${chips(item.requester) || "—"}<span>Responsible</span>${chips(item.bureau) || "—"}${item.dd ? `<span>Deputy Directors</span>${chips(item.dd, "dd")}` : ""}</div>` : "";
  const stamps = request ? show("decision", item.decision) + (item.decision === "Approved" ? " " + show("status", item.status) : "") : show("status", item.status);
  const date = (key) => show(key, item[key], item);
  const [vClass, vText] = variance(item);
  const timing = `<div class="timing"><span class="tl">Plan</span><span>${item.start || item.target ? `${date("start")} <span class="to">→</span> ${date("target")}` : '<span class="muted">Not set</span>'}</span>
    <span class="tl">Actual</span><span>${item.actualStart || item.actualFinish ? `${date("actualStart")} <span class="to">→</span> ${date("actualFinish")}` : '<span class="muted">Not started</span>'}</span>
    ${vText ? `<span></span><span class="variance ${vClass}">${vText}</span>` : ""}</div>`;
  const about = (request
    ? [["DT number", item.dt], ["Reason", item.reason], ["Priority", item.priority], ["Impact", item.impact], ["Remark", item.remark], ["Projects", (item.projects || []).join(", ")]]
    : [["Priority", item.priority], ["Expected outcome", item.outcome], ["Remark", item.remark], ["Projects", (item.projects || []).join(", ")]]).filter(([, v]) => v);
  const hist = [...(item.history || [])].reverse(), assign = item.assign || [], inits = item.inits || [];
  const tasksOf = db.tasks.filter((k) => k.ticket === id), docsOf = db.documents.filter((d) => d.ticket === id);
  const dialog = document.getElementById("dialog");
  dialog.innerHTML = `<form class="recform" method="dialog"><header><div><h3>${esc(id)} · ${esc(item.title)} <span class="stamps">${stamps}</span></h3>${item.titleEn ? `<p class="entitle">${esc(item.titleEn)}</p>` : ""}<small>Search for ${esc(id)} in any list to find related records.</small></div><button type="button" class="x" aria-label="Close" onclick="this.closest('dialog').close()">×</button></header><div class="trace">
    <div class="nowat">${now.length ? "Now at: " + now.map((x) => `<b>${esc(x.label)}</b>, ${esc(x.note.charAt(0).toLowerCase() + x.note.slice(1))}`).join("; ") : `<b>Completed</b>${item.actualFinish ? " on " + shortDate(item.actualFinish) : ""}`}</div>
    ${owners}
    <ol class="steps">${steps.map((x) => `<li class="${x.state}"><i></i><b>${esc(x.label)}</b><small>${esc(x.note)}</small></li>`).join("")}</ol>
    <h4>Timing</h4>${timing}
    ${about.length ? `<h4>About</h4><dl>${about.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl>` : ""}
    <h4>Teams (${assign.length})</h4>${assign.length ? sampleRows([["Team", "State", "People"], ...assign.map((a) => [esc(a.team), teamTag(a), esc(peopleOf(a))])]) : '<p class="muted">No teams assigned yet.</p>'}
    ${tasksOf.length ? `<h4>Tasks (${tasksOf.length})</h4>${sampleRows([["Team", "Task", "Owner", "Due", "Status"], ...tasksOf.map((k) => [TEAMS[k.unit] ? TEAMS[k.unit].label : esc(k.unit), esc(k.title), esc(k.owner) || "—", show("due", k.due, k), show("status", k.status)])])}` : ""}
    ${docsOf.length ? `<h4>Deliverables (${docsOf.length})</h4>${sampleRows([["Team", "Document", "Owner", "Due", "Status"], ...docsOf.map((d) => [TEAMS[d.unit] ? TEAMS[d.unit].label : esc(d.unit || "—"), esc(d.type), esc(d.owner), show("due", d.due, d), show("status", d.status) + (d.signedOn ? ` <small class="muted">${shortDate(d.signedOn)}</small>` : "")])])}` : ""}
    ${inits.length ? `<h4>Project initialization (${inits.length})</h4>${sampleRows([["Project", "Version", "Scope", "Dimension", "Deliverable", "Related projects", "Charter", "Status"], ...inits.map((x) => [esc(x.project), esc(x.version), esc(x.scope), esc(x.dimension), esc(x.deliverable), esc((x.projects || []).join(", ")) || "—", esc(x.charterId || x.charter), pill(x.status, x.status === "Approved" ? "green" : x.status === "Returned" ? "red" : "amber")])])}` : ""}
    <h4>Timeline <small class="muted">newest first</small></h4>${hist.length ? `<ul class="timeline">${hist.map((h) => `<li><small>${esc(h.at)}, ${esc(h.by)}</small><b>${esc(h.event)}</b>${h.detail ? `<span>${esc(h.detail)}</span>` : ""}</li>`).join("")}</ul>` : '<p class="muted">No events recorded yet for this item.</p>'}
    </div><footer><button class="btn primary">Close</button></footer></form>`;
  dialog.showModal();
}

pages.projectinit = initPage;
