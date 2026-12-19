// Ticket flow: the PM registers a ticket and assigns SDLC teams; a chief picks it up and assigns people;
// the Development leader drafts project initialization and the PM finalizes it before development work starts;
// the team works the ticket (Development adds a leader review); the PM compiles charters.
// Every Action / Unplanned Request is a ticket. Its team assignments live on the ticket as `assign`,
// the project information from the leader as `inits`, and every step as `history`.

const TEAMS = {
  "Business Analyst": { label: "BA", bureau: "R&DB", review: false, codes: true, demo: true }, // pick-up needs BA codes, each for one project; work ends with a demo to users
  Development: { label: "DEV", bureau: "R&DB", review: true, init: true }, // init: drafts project initialization before work starts
  "Database Management": { label: "DB", bureau: "DMB", review: true },
  "Quality Assurance": { label: "QA", bureau: "QAB", review: true },
  "Security Assurance": { label: "SEC", bureau: "ITIB", review: true },
  // The SDLC teams in DICT's order: BA, Development, DB, QA, Security, Training, Media, Instruction, Deployment.
  Training: { label: "TRN", bureau: "TRNB", review: true },
  Media: { label: "MED", bureau: "MMB", review: true },
  Instruction: { label: "INS", bureau: "ITSB", review: true },
  Deployment: { label: "DEP", bureau: "ITIB", review: true },
};
// One chief can control several teams (the R&D chief controls both BA and Development).
const CHIEF_TEAMS = Object.fromEntries(CHIEF_ROLES.map((r) => [r, Object.keys(TEAMS).filter((t) => TEAMS[t].bureau === CHIEF_BUREAU[r])]));
// The chief role that controls a team (R&D Chief for BA and Development, ITIB Chief for Security and Deployment...).
const chiefOf = (team) => CHIEF_ROLES.find((r) => CHIEF_TEAMS[r].includes(team));
// The teams a role acts for: a chief their bureau's teams, a leader or member their own team. Management is not limited.
const ROLE_TEAMS = { ...CHIEF_TEAMS, ...Object.fromEntries(Object.entries(TEAM_ROLE_KEYS).flatMap(([t, [l, m]]) => [[l, [t]], [m, [t]]])) };
const inScope = (team, r = role) => r === "admin" || !team || !ROLE_TEAMS[r] || ROLE_TEAMS[r].includes(team);
const STATE_NOTE = { Waiting: "Waiting for the PM to start it", Open: "Waiting for the chief to pick it up", Assigned: "Assigned, not started", "In Progress": "Work in progress", "In Review": "Waiting for the leader's review", Done: "Done" };
// BA's last step shares the name In Review with Development's, but there the users review a demo and BA revises from their feedback.
const DEMO = "In Review";
const USER_REVIEW = "Users are reviewing the demo; BA revises from their feedback";
// Statuses where the team is actively on the ticket.
const WORKING = ["Assigned", "In Progress", "In Review"];

const findTicket = (id) => [...db.actions, ...db.unplanned].find((r) => r.id === id);
const isApproved = (r) => (r.decision !== undefined ? r.decision === "Approved" : !["Draft", "On Hold"].includes(r.status));
const stateClass = (status) => "st-" + status.replace(/[^A-Za-z]/g, "");
const teamTag = (a) => {
  const t = !["Done", "Open", "Waiting"].includes(a.status) && [...db.actions, ...db.unplanned].find((x) => (x.assign || []).includes(a)), pct = t ? codeProgress(t, a) : null;
  return `<span class="tag ${stateClass(a.status)}" title="${esc(a.team)}: ${esc(a.status)}${pct === null ? "" : `, ${pct}% of the BA work done (weighted by BA code)`}">${TEAMS[a.team].label} · ${a.status}${pct === null ? "" : ` · ${pct}%`}</span>`;
};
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
const codeText = (a) => (a.codes || []).map((c) => `${c.code} (${c.project})`).join(", ");
const memberText = (a) => (a.members || []).map((m) => (m === a.main ? `${m} (P)` : m)).join(", ");
// BA: each code (one project) has its own leader and members. Other teams have one crew for the whole ticket.
const codeCrews = (a) => (a.codes || []).some((c) => c.leader);
const crewText = (c) => [c.leader && `Project lead ${c.leader}`, c.colead && `Co-lead ${c.colead}`, (c.members || []).length && memberText(c)].filter(Boolean).join(" · ");
const weightText = (a, c) => ((a.codes || []).length > 1 && c.weight ? ` · ${c.weight}%` : "");
// A task's progress: 0 before it starts, 100 once Done, otherwise the % its owner or team last recorded.
const taskPct = (k) => (k.status === "Done" ? 100 : k.status === "Not Started" ? 0 : Math.max(0, Math.min(100, Number(k.progress) || 0)));
const avgPct = (list) => (list.length ? Math.round(list.reduce((sum, k) => sum + taskPct(k), 0) / list.length) : null);
const pctBar = (pct) => `<span class="minibar" title="${pct}% done"><i style="width:${pct}%"></i></span>`;
function setTaskPct(id, value) {
  const k = db.tasks.find((x) => x.id === id), pct = Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
  if (!k || taskPct(k) === pct) return;
  if (!canEditTask(k)) { alert(TASK_LOCKED); return go(currentPage); }
  k.progress = pct;
  if (k.ticket) addHistory(k.ticket, `${k.unit}: task progress`, `${k.id} ${k.title}: ${pct}%`);
  toast(pct === 100 ? `${k.id} is at 100%. Move it to In review or Done when it is really done.` : `${k.id}: ${pct}% done.`);
  go(currentPage);
}
// BA progress on a ticket with several codes: a done code counts its full weight, an open one the average % of its tasks.
function codeProgress(t, a) {
  if (!codeCrews(a) || a.codes.length < 2) return null;
  return Math.round(a.codes.reduce((sum, c) => {
    const tasks = tasksOf(t.id, a.team, c.code), done = tasks.filter((k) => k.status === "Done").length;
    return sum + (c.weight || 0) * (c.status === "Done" ? 1 : tasks.length ? avgPct(tasks) / 100 : 0);
  }, 0));
}
// BA work after pick-up is split into streams, each one card on the board:
//   { key, part: "Flow" | "UI/UX" | "", codes: [BA codes], status, doneOn }
// A code with Flow and UI/UX has two streams; "One Flow for all codes" makes one Flow stream over several codes.
// part "" is a whole code (tickets picked up before Flow/UI was chosen).
const streamKey = (part, codes) => (part ? `${part}:${codes.join("+")}` : codes[0]);
function ensureStreams(a) {
  if (!codeCrews(a) || (a.streams || []).length) return;
  a.streams = a.codes.map((c) => ({ key: c.code, part: "", codes: [c.code], status: c.status || "Assigned", doneOn: c.doneOn || "" }));
}
const streamsOf = (a, code) => (a.streams || []).filter((s) => !code || s.codes.includes(code));
const roll = (list) => { const open = list.filter((x) => x !== "Done"); return !open.length ? "Done" : list.every((x) => x === "Assigned") ? "Assigned" : open.every((x) => x === DEMO) ? DEMO : "In Progress"; };
// Teams other than BA pick up per project: one crew per project. With two or more, each crew is its own card
// and moves on its own: { project, version, leader, colead, members, main, status, doneOn }. The team follows its crews.
const crewKey = (c) => "@" + c.project + (c.version ? " " + c.version : "");
const crewName = (c) => c.project + (c.version ? " " + c.version : "");
const perProject = (a) => !!a && !codeCrews(a) && (a.crews || []).length > 1;
const cardName = (c) => (c.codes ? streamName(c) : crewName(c));
const rollCrews = (list) => { const open = list.filter((x) => x !== "Done"); return !open.length ? "Done" : list.every((x) => x === "Assigned") ? "Assigned" : open.every((x) => x === "In Review") ? "In Review" : open.every((x) => x === DEMO) ? DEMO : "In Progress"; };
function syncCrews(a) {
  if (!perProject(a) || ["Open", "Waiting"].includes(a.status)) return;
  for (const c of a.crews) { c.key = crewKey(c); if (!c.status) Object.assign(c, { status: a.status, doneOn: a.status === "Done" ? a.doneOn || "" : "" }); }
  a.status = rollCrews(a.crews.map((c) => c.status));
  a.doneOn = a.status === "Done" ? a.crews.map((c) => c.doneOn || "").sort().at(-1) || a.doneOn || today() : "";
}
// Statuses roll up: a code follows its streams, the team's status on the ticket follows its codes.
// Done when all are Done, Assigned while none has started, In Review when every open one is in review, else In Progress.
function syncCodes(a) {
  if (perProject(a)) return syncCrews(a);
  if (!codeCrews(a) || ["Open", "Waiting"].includes(a.status)) return;
  ensureStreams(a);
  for (const c of a.codes) {
    const mine = streamsOf(a, c.code);
    c.status = roll(mine.map((s) => s.status));
    c.doneOn = c.status === "Done" ? mine.map((s) => s.doneOn || "").sort().at(-1) || today() : "";
  }
  a.status = roll(a.codes.map((c) => c.status));
  a.doneOn = a.status === "Done" ? a.codes.map((c) => c.doneOn || "").sort().at(-1) || today() : "";
}
// The thing that moves on the board: a stream (by key), or the team's whole assignment.
const workOf = (a, key) => (key && key[0] === "@" ? (a.crews || []).find((c) => crewKey(c) === key) : key ? streamsOf(a).find((s) => s.key === key) || (a.codes || []).find((c) => c.code === key) : a);
// A task can serve several BA codes ("BA-2026-055, BA-2026-056"), e.g. one flow for the whole ticket.
const codesOfTask = (k) => String(k.code || "").split(",").map((x) => x.trim()).filter(Boolean);
// Which stream a task belongs to: the one it was created in, otherwise by its codes and kind of work
// (the requirement goes with the code's Flow when there is one, else with its UI/UX).
function inStream(k, s, a) {
  if (k.stream) return k.stream === s.key;
  if (!codesOfTask(k).some((c) => s.codes.includes(c))) return false;
  if (!s.part) return true;
  const hasFlow = codesOfTask(k).some((c) => streamsOf(a, c).some((x) => x.part === "Flow"));
  return s.part === "Flow" ? isFlow(k) || (!isUI(k) && hasFlow) : isUI(k) || (!isFlow(k) && !hasFlow);
}
function tasksOf(id, unit, key) {
  const all = db.tasks.filter((k) => k.ticket === id && k.unit === unit);
  if (!key) return all;
  const a = (findTicket(id)?.assign || []).find((x) => x.team === unit), s = a && streamsOf(a).find((x) => x.key === key);
  if (key[0] === "@") { const c = a && workOf(a, key); return c ? all.filter((k) => k.project === c.project) : []; }
  return s ? all.filter((k) => inStream(k, s, a)) : all.filter((k) => codesOfTask(k).includes(key));
}
// A UI/UX stream waits until every Flow stream over one of its codes is done.
const flowPending = (a, s) => s.part === "UI/UX" && streamsOf(a).some((f) => f.part === "Flow" && f.status !== "Done" && f.codes.some((c) => s.codes.includes(c)));
// The Flow or UI/UX card a BA task sits on, or null (other teams, no ticket, or whole-code cards).
function taskCard(k) {
  const a = k.ticket && (findTicket(k.ticket)?.assign || []).find((x) => x.team === k.unit);
  if (!a || !codeCrews(a)) return null;
  ensureStreams(a);
  const s = streamsOf(a).find((x) => inStream(k, x, a));
  return s && s.part ? s : null;
}
const taskType = (k) => { const s = taskCard(k); return s ? (s.part === "Flow" && s.codes.length > 1 ? "Flow (shared)" : s.part) : ""; };
const typeChip = (k) => { const s = taskCard(k); return s ? `<small class="part p${s.part === "Flow" ? "flow" : "ui"}" title="Stage: ${s.part}, on the ${esc(streamName(s))} card">${s.part}${s.codes.length > 1 ? " · shared" : ""}</small>` : ""; };
const streamName = (s) => (s.own ? `${s.own} Flow (for ${s.codes.join(" + ")})` : `${s.codes.join(" + ")}${s.part ? " " + s.part : ""}`);
// The BA code to show for a task: a shared Flow's own code when it has one, else the codes it serves.
const taskCodeText = (k) => { const c = k.code && taskCard(k); return c && c.own ? `${c.own} (Flow for ${k.code})` : k.code || ""; };
// BA practice: the flow is drawn first, then the UI. A UI/UX task waits for every unfinished Flow task
// on the same ticket that covers one of its BA codes (a shared flow covers all its codes).
const isFlow = (k) => /\bflow\b/i.test(k.title) || String(k.label || "").split(", ").includes("Flow");
const isUI = (k) => /UI\s*\/\s*UX/i.test(k.title) || String(k.label || "").split(", ").includes("UI/UX");
function waitsFor(k) {
  if (k.unit !== "Business Analyst" || !k.ticket || !isUI(k) || isFlow(k)) return [];
  const mine = codesOfTask(k);
  return db.tasks.filter((f) => f !== k && f.ticket === k.ticket && f.unit === k.unit && isFlow(f) && f.status !== "Done"
    && (!mine.length || !codesOfTask(f).length || codesOfTask(f).some((c) => mine.includes(c))));
}
// Flow comes first, but only as a reminder: nothing is blocked, the note just stays visible until the Flow is done.
const waitNote = (k) => { const w = k.status !== "Done" ? waitsFor(k) : []; return w.length ? `<small class="waits" title="Flow comes first">Waits for Flow (${w.map((f) => f.id).join(", ")})</small>` : ""; };
// "For" picker in Break down: which BA codes a task serves. Shown only when the ticket has several codes.
const codesPop = (codes, picked = []) => `<details class="lpop opop" ontoggle="placePop(this)"><summary title="${esc(picked.join(", "))}">${esc(codeShort(picked))}</summary><div class="lpicks olist">${codes.map((c) => `<label class="pickrow"><input type="checkbox" name="tcode" value="${esc(c.code)}" ${picked.includes(c.code) ? "checked" : ""} onchange="codeText_(this)"><span>${esc(c.code)} <small class="muted">${esc(c.project)}</small></span></label>`).join("")}</div></details>`;
const codeShort = (list) => (list.length > 1 ? `${list.length} codes (shared)` : list[0] || "Which code?");
function codeText_(box) {
  const pop = box.closest("details"), list = [...pop.querySelectorAll("input:checked")].map((i) => i.value), summary = pop.querySelector("summary");
  summary.textContent = codeShort(list);
  summary.title = list.join(", ");
}
const codeArg = (code) => (code ? `,'${esc(code)}'` : "");
// Everyone working on the ticket for this team, leaders first.
const crewOf = (a) => [...new Set((a.crews || []).length ? a.crews.flatMap((c) => [c.leader, c.colead, ...(c.members || [])]) : codeCrews(a) ? [...a.codes.flatMap((c) => [c.leader, c.colead]), ...a.codes.flatMap((c) => c.members || [])] : [a.leader, a.colead, ...(a.members || [])])].filter(Boolean);
const peopleOf = (a) => (codeCrews(a) ? a.codes.map((c) => `${c.code} (${c.project}${weightText(a, c)})${(c.parts || []).length ? " " + c.parts.join(" + ") : ""}${c.status && a.status !== "Done" ? `, ${c.status}` : ""}: ${crewText(c)}`).join(" · ")
  + (a.streams || []).filter((s) => s.own).map((s) => ` · Flow ${s.own} for ${s.codes.join(" + ")}`).join("")
  : (a.crews || []).length ? a.crews.map((c) => `${c.project}${c.version ? " " + c.version : ""}: ${crewText(c)}`).join(" · ")
  : [a.codes && a.codes.length && `BA code: ${codeText(a)}`, a.leader && `Project lead: ${a.leader}`, a.colead && `Co-lead: ${a.colead}`, a.members && a.members.length && `Members: ${memberText(a)}`].filter(Boolean).join(" · ")) || "—";
// Chiefs, leaders and members act only for their own teams; a management role given the permission acts for every team.
const canPick = (team) => allowed("pickup") && inScope(team);
const canWork = (team) => allowed("work") && inScope(team);
// The team's leader or its bureau's chief completes the review.
const canReview = (team) => allowed("review") && inScope(team);
// The mockup knows roles, not people: a member role picks the officer it acts as (top bar), so "own task" means something.
const isMemberRole = () => MEMBER_ROLES.includes(role);
// The team's members: Team Member officers of the team, and members who own some of its tasks.
const memberNames = (r = role) => {
  const team = teamOfRole(r);
  return officers.filter((o) => o.active && o.access === "Team Member" && (officerTeam(o) === team || db.tasks.some((k) => k.unit === team && ownersOf(k).includes(o.name)))).map((o) => o.name);
};
// The officers the current role can act as: a member role's team members, the deputy chiefs, or the Deputy Directors.
// Leaders and deputy chiefs act as one officer (top bar): a deputy chief who leads projects has their team's leader role.
const actAsNames = () => (role === "deputy" ? ddOfficers() : role === DEPUTY_ROLE || LEADER_ROLES.includes(role) ? officers.filter((o) => o.active && pmsRoleOf(o) === role).map((o) => o.name) : isMemberRole() ? memberNames() : []);
const actingAs = () => { const names = actAsNames(); if (!names.length) return ""; const saved = (JSON.parse(localStorage.getItem("dict-pms-actas") || "{}"))[role]; return names.includes(saved) ? saved : names[0] || ""; };
const ownsTask = (k) => !!actingAs() && ownersOf(k).includes(actingAs());
// Move or update a task: anyone with "taskAny" in its team (leader, chief), otherwise only its owner. The PM can too.
const canMoveTask = (k) => canWork(k.unit) && (allowed("taskAny") || ownsTask(k));
const canEditTask = (k) => canManage() || canMoveTask(k);
// Create tasks and choose their owners: "taskAssign" in the team (leader, chief), or the PM.
const canAssignTasks = (unit) => canManage() || (allowed("taskAssign") && inScope(unit));
const TASK_LOCKED = "Only the task's owner, the team leader or the chief can change this task.";
const canDraftInit = () => allowed("initDraft");
const staffOf = (team) => officers.filter((o) => o.active && o.bureau === TEAMS[team].bureau && !["Project Manager", "Project Coordinator", "Director", "Deputy Director"].includes(o.access));
const finish = (message, id) => { document.getElementById("dialog").close(); logAdmin(message, currentPage); };

const ticketExtra = (r) =>
  `<a class="link" onclick="traceReference('${r.id}')">Trace</a> ·` + (canManage() && isApproved(r) ? ` <a class="link" onclick="assignDialog('${r.id}')">Assign teams</a> ·` : "");

/* ---------- Step 2: the PM assigns teams ---------- */
// QA is never started by hand: the PM can put QA on a ticket (it waits), but the ticket reaches QA only when Development raises
// an FQA03 or FQA04 and the Deputy Director approves it (qaArrives, requests.js). The QA card then lists the requests it tests.
const QA_TEAM = "Quality Assurance";
const byRequest = (team) => team === QA_TEAM;
function assignDialog(id) {
  const t = findTicket(id);
  const rows = Object.entries(TEAMS).map(([team, cfg]) => {
    const a = (t.assign || []).find((x) => x.team === team);
    // QA: the PM can put it on the ticket (it waits), but it starts only with an FQA request, so no Start now or Reopen.
    const qa = byRequest(team), locked = a && !(qa ? ["Waiting"] : ["Waiting", "Open"]).includes(a.status);
    let right = "";
    if (qa) right = `<small class="muted ddnote" title="QA starts when Development raises an FQA03 or FQA04 and the Deputy Director approves it">Starts with an FQA request</small>`;
    else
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
  dd.querySelector(".sdlc").checked = [...dd.querySelectorAll("input[name=team]:not(:disabled)")].every((c) => c.checked);
}
function confirmAssign(event, id) {
  event.preventDefault();
  const f = new FormData(event.target), picked = f.getAll("team"), starts = f.getAll("start"), reopen = f.getAll("reopen");
  const t = findTicket(id);
  t.assign ||= [];
  for (const team of Object.keys(TEAMS)) {
    const a = t.assign.find((x) => x.team === team);
    if (!a && picked.includes(team)) {
      const now_ = starts.includes(team) && !byRequest(team);
      t.assign.push({ team, status: now_ ? "Open" : "Waiting", leader: "", members: [] });
      addHistory(id, `Assigned to ${team}`, now_ ? "Starts now — waiting for chief pick-up" : byRequest(team) ? "Waits for an FQA03 or FQA04 the PM approves" : "Waits until the PM starts it");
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
// One crew: every officer of the team set to Not on it, Member or Leader, and P on one member.
let crewSeq = 0; // keeps radio names unique when several crews are on one form
function crewList(team) {
  const staff = staffOf(team), n = ++crewSeq, roles = [["", "Not on it"], ["member", "Member"], ["colead", "Co-lead"], ["leader", "Project lead"]];
  if (!staff.length) return `<p class="muted">No active officers in ${esc(TEAMS[team].bureau)}. Add one under Officer List first.</p>`;
  // Team leaders first, so the usual choice for project lead is at the top.
  const rank = (o) => (officerTeam(o) !== team ? 2 : leadsTeam(o) ? 0 : 1); // this team's leader, its members, then the bureau's others
  const crew = [...staff].sort((x, y) => rank(x) - rank(y));
  // Only this team by default; the bureau's other officers are one click away. A team with nobody of its own shows everyone.
  const others = crew.filter((o) => rank(o) === 2).length, own = crew.length - others, hide = others > 0 && own > 0;
  return `<div class="crew" ${hide ? 'data-others="hide"' : ""}>${crew.length > 4 ? '<div class="crewbar"><input type="search" class="crewsearch" placeholder="Search officers" aria-label="Search officers" autocomplete="off" oninput="crewFilter(this)"></div>' : ""}${crew.map((o, i) => `<div class="crewrow${rank(o) === 2 ? " other" : ""}" data-name="${esc(o.name)}"><span class="who"><b>${esc(o.name)}</b>${rank(o) === 0 ? "<small>Team leader</small>" : officerTeam(o) !== team ? `<small>${esc(officerTeam(o) || o.access)}</small>` : ""}</span>
    <span class="roleseg" role="radiogroup" aria-label="Role of ${esc(o.name)}">${roles.map(([v, l]) => `<label><input type="radio" name="role${n}-${i}" value="${v}" ${v ? "" : "checked"} onchange="crewRole(this)"><span>${l}</span></label>`).join("")}</span>
    <label class="pbtn" title="Main focus (P): the member this work is mainly for"><input type="radio" class="pmain" name="main${n}" value="${esc(o.name)}" disabled onclick="pToggle(this)"><span>P</span></label></div>`).join("")}</div>${hide ? `<button type="button" class="link crewmore" aria-expanded="false" data-bureau="${esc(TEAMS[team].bureau)}" onclick="crewMore(this)">Show ${others} other officer${others > 1 ? "s" : ""} in ${esc(TEAMS[team].bureau)}</button>` : ""}`;
}
// Shows or hides the bureau's other officers; anyone already given a role stays visible.
function crewMore(btn) {
  const crew = btn.previousElementSibling, hidden = crew.dataset.others === "hide";
  crew.dataset.others = hidden ? "show" : "hide";
  const n = crew.querySelectorAll(".crewrow.other").length;
  btn.setAttribute("aria-expanded", String(hidden));
  btn.textContent = hidden ? `Hide other officers` : `Show ${n} other officer${n > 1 ? "s" : ""} in ${btn.dataset.bureau || "this bureau"}`;
}
const readCrew = (crew) => {
  const role = (v) => [...crew.querySelectorAll(".crewrow")].filter((r) => r.querySelector(`.roleseg input[value="${v}"]:checked`)).map((r) => r.dataset.name);
  const members = role("member"), main = crew.querySelector(".pmain:checked")?.value || "";
  return { leader: role("leader")[0] || "", colead: role("colead")[0] || "", members, main: members.includes(main) ? main : "" };
};
// One BA code: its project and the people who work on it. Every block after the first can be removed.
const codeBlock = (team, first) => `<div class="codeblock"><div class="coderow"><input name="bacode" placeholder="BA-2026-041" aria-label="BA code" required onchange="prefillByCode(this)"><input name="baproject" list="projectlist" placeholder="Search project…" autocomplete="off" aria-label="Project for this BA code" required onchange="prefillCode(this)"><label class="wbox" title="Share of this ticket's BA work"><span class="wl">Weight</span><input type="number" name="baweight" min="1" max="100" value="100" aria-label="Weight %" onchange="rebalance(this)"><span>%</span></label>${first ? '<span class="xspace"></span>' : `<button type="button" class="x" aria-label="Remove this code" onclick="const f=this.form;this.closest('.codeblock').remove();evenWeights(f);pickSummary(f)">×</button>`}</div>
  <div class="workpick"><span>Stage</span>${["Flow", "UI/UX"].map((p) => `<label class="chip"><input type="checkbox" name="bapart" value="${p}" checked onchange="pickSummary(this.form)"><span>${p}</span></label>`).join("")}<label class="flowown"><span>Flow BA code <b class="req">*</b></span><input name="baflowcode" placeholder="BA-2026-042" autocomplete="off" aria-label="BA code of this Flow" oninput="pickSummary(this.form)"></label><small class="muted">Each stage gets its own card on the board, and the Flow comes first. With both stages, the Flow has its own BA code; the code above is for the UI/UX.</small></div>${crewList(team)}</div>`;
// Other teams: one block per project the ticket touches, each with its own project lead, co-lead and members.
const projBlock = (team, first, id, project = "", version = "", note = "") => `<div class="projblock" data-team="${esc(team)}" data-ticket="${esc(id)}"><div class="coderow"><input name="pproject" list="projectlist" placeholder="Search project…" autocomplete="off" aria-label="Project" value="${esc(project)}" onchange="projectChanged(this)">${team === "Development" ? "" : `<input type="hidden" name="pversion" value="${esc(version)}"><span class="verlabel" title="The version follows the project">${version ? "Version " + esc(version) : "Version not known yet"}</span>`}${first ? '<span class="xspace"></span>' : `<button type="button" class="x" aria-label="Remove this project" onclick="const f=this.form;this.closest('.projblock').remove();pickSummary(f)">×</button>`}</div>${note ? `<p class="hint reqnote">${esc(note)}</p>` : ""}${crewList(team)}</div>`;
// One list of every project, shared by the project search boxes in a form.
const projectList = () => `<datalist id="projectlist">${db.projects.map((p) => `<option value="${esc(p.name)}"></option>`).join("")}</datalist>`;
const projectNamed = (name) => db.projects.find((p) => p.name === name);
// A pick-up starts from what the teams before it recorded. Development has only the BA codes' projects. Every later team (not BA) also has Development's project
// initialization, the finalized project versions, Development's pick-up, and for QA and Database the requests Development raised. One block per project and version.
const REQUEST_SOURCE = { "Quality Assurance": () => db.qaRequests, "Database Management": () => db.dbRequests };
// The version a project block shows: only one a team has recorded for this ticket (project initialization, finalized project, request). Never guessed.
function autoVersion(id, team, project) {
  return definedProjects(id, team).find((x) => x.project === project && x.version)?.version || "";
}
function definedProjects(id, team) {
  if (TEAMS[team].codes) return [];
  const t = findTicket(id), found = [], dev = team === "Development"; // Development comes after BA, so it only has the BA codes to go on

  const add = (project, version, source) => project && found.push({ project, version: version || "", source });
  if (!dev) (t.inits || []).filter((i) => ["Approved", "Submitted"].includes(i.status)).forEach((i) => add(i.project, i.version, `project initialization ${i.id}`));
  if (!dev) (t.projects || []).forEach((x) => { const p = projectOfVersion(x); add(p || x, p ? db.versions.find((v) => vName(v) === x)?.version : "", "the finalized project"); });
  if (!dev) (t.assign || []).filter((a) => a.team === "Development").flatMap((a) => a.crews || []).forEach((c) => add(c.project, "", "its pick-up"));
  (t.assign || []).flatMap((a) => a.codes || []).forEach((c) => add(c.project, "", `BA code ${c.code}`));
  const src = REQUEST_SOURCE[team];
  if (src && !dev) src().filter((r) => r.ticket === id && (!byRequest(team) || qaArrived(r))).forEach((r) => { const v = db.versions.find((x) => vName(x) === r.version); add(v ? v.project : r.version, v?.version, `request ${r.id}`); });
  const keys = {};
  for (const f of found) {
    if (!f.version && found.some((o) => o.project === f.project && o.version)) continue; // a named version covers the bare project
    const e = (keys[f.project + "|" + f.version] ||= { project: f.project, version: f.version, sources: [] });
    if (!e.sources.includes(f.source)) e.sources.push(f.source);
  }
  return Object.values(keys).map((e) => ({ ...e, note: `Set earlier: ${e.sources.join(", ")}.` }));
}
// The known projects a ticket belongs to.
const projectsOfTicket = (t) => [...new Set(ticketLinks(t).map((l) => db.projects.find((p) => p.name === l.project)?.name).filter(Boolean))];
// Every BA code already in use, with the project it belongs to and the ticket it is on.
const codesInUse = () => [...db.actions, ...db.unplanned].flatMap((t) => (t.assign || []).flatMap((a) => (a.codes || []).map((c) => ({ ...c, ticket: t.id }))));
// What a chief needs before picking up: dates, priority, what it is for, who else is on it. Full detail is one click away in Trace.
function ticketSummary(t, team) {
  const others = (t.assign || []).filter((a) => a.team !== team).map((a) => `${TEAMS[a.team].label} ${a.status.toLowerCase()}`).join(", ");
  const rows = [
    ["Plan", t.start || t.target ? `${t.start ? shortDate(t.start) : "—"} → ${t.target ? show("target", t.target, t) : "—"}` : "Not set"],
    t.outcome ? ["Expected outcome", esc(t.outcome)] : t.impact ? ["Impact", esc(t.impact)] : null,
    t.remark ? ["PM remark", esc(t.remark)] : null,
    ["Projects", projectsOfTicket(t).length ? esc(projectsOfTicket(t).join(", ")) : "Not known yet. The team can find out while working on it."],
    ["Other teams", others ? esc(others) : "None"],
  ].filter(Boolean);
  return `<div class="tsum"><dl>${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl><button type="button" class="link" onclick="traceFromForm('${t.id}')">View full Trace</button></div>`;
}
// Opens Trace over a form and keeps the form (with what was typed) to come back to.
let parkedForm = null;
function traceFromForm(id) {
  parkedForm = document.getElementById("dialog").firstElementChild;
  traceReference(id, true);
}
function backToForm() {
  if (parkedForm) document.getElementById("dialog").replaceChildren(parkedForm);
  parkedForm = null;
}
// edit: change a pick-up already saved (Edit pick-up). The dialog opens with what was saved; the team's status stays.
function pickDialog(id, team, edit = false) {
  const t = findTicket(id), cfg = TEAMS[team], a = (t.assign || []).find((x) => x.team === team);
  if (edit && !canEditPick(a, team)) return alert("Only the team's chief can change its pick-up, and only while the team works on the ticket.");
  const saved = edit ? pickUnits(a, team) : [];
  const kind = t.id.startsWith("AP") ? "Planned" : "Unplanned";
  const dialog = document.getElementById("dialog");
  dialog.innerHTML = `<form class="recform pickform" onsubmit="confirmPick(event,'${id}','${esc(team)}',${edit})" onchange="pickSummary(this)" oninput="pickSummary(this)"><header><div><h3>${edit ? "Edit pick-up" : "Pick up"} ${esc(id)}</h3><small>${esc(team)} · ${esc(cfg.bureau)}</small></div><button type="button" class="x" aria-label="Close" onclick="this.closest('dialog').close()">×</button></header>
    <div class="pickbody">${projectList()}
      <aside class="pickfile" aria-label="About this ticket">
        <div class="ref"><b>${esc(t.id)}</b><span class="kindstamp">${kind}</span>${prioChip(t.priority)}</div>
        <h4 class="kh">${esc(t.title)}</h4>${t.titleEn ? `<p class="en">${esc(t.titleEn)}</p>` : ""}
        ${ticketSummary(t, team)}
      </aside>
      <div class="pickmain">
        ${edit && pickOverride(a) ? `<p class="notice warn">${esc(team)} is <b>Done</b> on this ticket. As admin you can still correct its pick-up; the change is logged as an admin override.</p>` : ""}${edit ? `<p class="notice">Change who works on it, or add a ${cfg.codes ? "BA code" : "project"}. The team stays <b>${esc(a.status)}</b>. A ${cfg.codes ? "BA code whose card has started or has tasks" : "project with tasks"} cannot be removed, nor a person who still owns open tasks: reassign those tasks first.</p>` : ""}
        ${cfg.codes
          ? `<section><h4>BA codes and who works on each <b class="req">*</b></h4><p class="hint">Each BA code belongs to one project and has its own project lead. It starts from the project's BA team when one is set; change it to match who really works on it. A co-lead and members are optional; mark one P as the main focus. With several codes, give each a weight: its share of the BA work. Change one and the others adjust, so they always add up to 100%.</p><div class="codes">${edit ? saved.map((u, i) => codeBlock(team, i === 0)).join("") : codeBlock(team, true)}</div><button type="button" class="link addcode" onclick="this.previousElementSibling.insertAdjacentHTML('beforeend', codeBlock('${esc(team)}'));evenWeights(this.form);pickSummary(this.form)">＋ Add another BA code</button><div class="oneflow"><label><input type="checkbox" name="oneflow" onchange="pickSummary(this.form)"> <span><b>One Flow for all BA codes</b> — draw a single flow that covers every code with Flow ticked, as one shared card.</span></label><label class="flowcode"><span>Flow BA code <b class="req">*</b></span><input name="flowcode" placeholder="e.g. BA-2026-057" autocomplete="off" oninput="pickSummary(this.form)"><small>The shared Flow has its own BA code, apart from each project's code.</small></label></div></section>`
          : `<section><h4>Projects and who works on each <b class="req">*</b></h4><p class="hint">Choose every project this ticket touches; the ones already on it come first. Each project has its own project lead, who is accountable. It starts from the project's team when one is set; change it to match who really works on it. A co-lead and members are optional; mark one P as the main focus.</p><div class="projs">${edit ? saved.map((u, i) => projBlock(team, i === 0, t.id, u.project, u.version)).join("") : (definedProjects(t.id, team).length ? definedProjects(t.id, team) : [{ project: "", version: "", note: "" }]).map((x, i) => projBlock(team, i === 0, t.id, x.project, x.version || autoVersion(t.id, team, x.project), x.note)).join("")}</div><button type="button" class="link addcode" onclick="this.previousElementSibling.insertAdjacentHTML('beforeend', projBlock('${esc(team)}', false, '${t.id}'));pickSummary(this.form)">＋ Add another project</button></section>`}
        <section><h4>Team remark <em class="muted">optional</em></h4><textarea name="stepremark" rows="2" placeholder="Anything the PM or the team should know about this pick-up"></textarea></section>
      </div>
    </div>
    <footer><p class="picksum" aria-live="polite"></p><button type="button" class="btn" onclick="this.closest('dialog').close()">Cancel</button><button class="btn primary">${edit ? "Save changes" : "Pick up"}</button></footer></form>`;
  if (!dialog.open) dialog.showModal(); // Edit pick-up can open over Trace
  if (edit) fillPickEdit(dialog, t, a, team, saved);
  else prefillPickup(dialog, t, team);
  pickSummary(dialog.querySelector("form"));
}
// Within one crew: picking a new leader makes the old one a member; only members can be marked P.
function crewRole(input) {
  const crew = input.closest(".crew"), row = input.closest(".crewrow");
  if (!crew.dataset.filling) { crew.dataset.auto = ""; crew.parentElement.querySelector(".crewnote")?.remove(); }
  const pick = (r, v) => r.querySelector(`.roleseg input[value="${v}"]`), on = (r, v) => pick(r, v)?.checked;
  const rows = [...crew.querySelectorAll(".crewrow")].filter((r) => r !== row), coFree = !rows.some((r) => on(r, "colead"));
  // One project lead and one co-lead. A new lead sends the old one to Co-lead if that place is free, else to Member; a new co-lead sends the old one to Member.
  if (input.value === "leader") rows.filter((r) => on(r, "leader")).forEach((r) => (pick(r, "colead") && coFree && !on(row, "colead") ? pick(r, "colead") : pick(r, "member")).checked = true);
  if (input.value === "colead") rows.filter((r) => on(r, "colead")).forEach((r) => (pick(r, "member").checked = true));
  crew.querySelectorAll(".crewrow").forEach((r) => {
    const p = r.querySelector(".pmain"), member = r.querySelector('.roleseg input[value="member"]').checked;
    p.disabled = !member;
    if (!member) { p.checked = false; p.dataset.on = ""; }
  });
}
// Clicking P again takes it off, so there is no separate "No main focus" choice.
function pToggle(p) {
  const was = p.dataset.on === "1";
  p.closest(".crew").querySelectorAll(".pmain").forEach((x) => (x.dataset.on = ""));
  p.checked = !was;
  p.dataset.on = was ? "" : "1";
  pickSummary(p.form);
}
// Splits 100% evenly over the codes whenever a code is added or removed; the last code takes the remainder.
function evenWeights(form) {
  const inputs = [...form.querySelectorAll("[name=baweight]")], n = inputs.length;
  inputs.forEach((i, k) => (i.value = k < n - 1 ? Math.floor(100 / n) : 100 - Math.floor(100 / n) * (n - 1)));
}
// Changing one weight shares the rest of 100% over the other codes, in proportion to what they had (at least 1% each).
function rebalance(input) {
  const all = [...input.form.querySelectorAll("[name=baweight]")], others = all.filter((i) => i !== input);
  if (!others.length) return (input.value = 100);
  const mine = Math.min(Math.max(Math.round(Number(input.value) || 1), 1), 100 - others.length);
  input.value = mine;
  const left = 100 - mine, before = others.map((i) => Math.max(Number(i.value) || 1, 1)), sum = before.reduce((x, y) => x + y, 0);
  let given = 0;
  others.forEach((i, k) => {
    i.value = k < others.length - 1 ? Math.max(1, Math.round((before[k] / sum) * left)) : 0;
    given += Number(i.value);
  });
  others.at(-1).value = left - given;
  // Rounding can push the last one under 1%; take it back from the largest.
  while (Number(others.at(-1).value) < 1) { const big = others.slice(0, -1).reduce((x, y) => (Number(y.value) > Number(x.value) ? y : x)); big.value--; others.at(-1).value++; }
  pickSummary(input.form);
}
const weightTotal = (form) => [...form.querySelectorAll("[name=baweight]")].reduce((sum, i) => sum + (Number(i.value) || 0), 0);
// What the chief is about to save, in one line above the buttons.
function pickSummary(form) {
  const out = form.querySelector(".picksum");
  if (!out) return;
  const line = (c) => (c.leader ? `Project lead <b>${esc(c.leader)}</b>` : '<span class="need">no project lead yet</span>') + (c.members.length ? ` + ${plural(c.members.length, "member")}` : "");
  const pblocks = [...form.querySelectorAll(".projblock")];
  if (pblocks.length) { out.innerHTML = pblocks.map((b) => `${pblocks.length > 1 ? esc((b.querySelector("[name=pproject]").value || "Project?") + (b.querySelector("[name=pversion]")?.value ? " " + b.querySelector("[name=pversion]").value : "")) + ": " : ""}${line(readCrew(b.querySelector(".crew")))}`).join(" · "); return; }
  const blocks = [...form.querySelectorAll(".codeblock")], shared = blocks.length > 1 && form.querySelector("[name=oneflow]")?.checked;
  out.innerHTML = blocks.length
    ? blocks.map((b) => `${esc(b.querySelector("[name=bacode]").value.trim().toUpperCase()) || '<span class="need">BA code?</span>'}${blocks.length > 1 ? ` (${Number(b.querySelector("[name=baweight]").value) || 0}%)` : ""} ${b.dataset.legacy ? "one card" : [...b.querySelectorAll("[name=bapart]:checked")].map((i) => i.value).join(" + ") || '<span class="need">no stage ticked</span>'}${!shared && b.querySelectorAll("[name=bapart]:checked").length === 2 ? ` (Flow ${esc(b.querySelector("[name=baflowcode]").value.trim().toUpperCase()) || '<span class="need">BA code?</span>'})` : ""}: ${line(readCrew(b.querySelector(".crew") || b))}`).join(" · ")
      + (blocks.length > 1 && weightTotal(form) !== 100 ? ` · <span class="need">weights add up to ${weightTotal(form)}%, not 100%</span>` : "")
      + (shared ? ` · shared Flow ${esc(form.querySelector("[name=flowcode]").value.trim().toUpperCase()) || '<span class="need">BA code?</span>'}` : "")
    : form.querySelector(".crew") ? line(readCrew(form.querySelector(".crew"))) : "";
  form.querySelectorAll("[name=baweight]").forEach((i) => i.classList.toggle("over", blocks.length > 1 && weightTotal(form) !== 100));
}
function confirmPick(event, id, team, edit = false) {
  event.preventDefault();
  const form = event.target, a = findTicket(id).assign.find((x) => x.team === team), before = JSON.parse(JSON.stringify(a));
  const status = edit ? a.status : "Assigned";
  let next;
  if (TEAMS[team].codes) {
    const codes = [...form.querySelectorAll(".codeblock")].map((b) => ({ code: b.querySelector("[name=bacode]").value.trim().toUpperCase(), project: b.querySelector("[name=baproject]").value, weight: Number(b.querySelector("[name=baweight]").value) || 0, parts: b.dataset.legacy ? [] : [...b.querySelectorAll("[name=bapart]:checked")].map((i) => i.value), legacy: !!b.dataset.legacy, flowCode: b.querySelector("[name=baflowcode]").value.trim().toUpperCase(), ...readCrew(b.querySelector(".crew") || b) })).filter((c) => c.code);
    const noWork = codes.find((c) => !c.legacy && !c.parts.length);
    if (noWork) return alert(`Tick the stage for ${noWork.code}: Flow, UI/UX or both.`);
    if (codes.length === 1) codes[0].weight = 100;
    else if (codes.some((c) => c.weight < 1)) return alert("Give each BA code a weight of at least 1%.");
    else if (codes.reduce((sum, c) => sum + c.weight, 0) !== 100) return alert(`The weights add up to ${codes.reduce((sum, c) => sum + c.weight, 0)}%. Together they must be 100%.`);
    if (!codes.length) return alert("Enter at least one BA code.");
    const missing = codes.find((c) => !c.project);
    if (missing) return alert(`Choose the project for ${missing.code}.`);
    const noLead = codes.find((c) => !c.leader);
    if (noLead) return alert(`Choose a project lead for ${noLead.code}: set one person to Project lead.`);
    const twice = codes.find((c, i) => codes.findIndex((x) => x.code === c.code) !== i);
    if (twice) return alert(`${twice.code} is entered twice. Put everyone working on it under one code.`);
    // One BA code belongs to one project: the same code may not point at two projects on any other ticket.
    const seen = {};
    for (const c of [...codesInUse().filter((x) => x.ticket !== id), ...codes]) {
      if (seen[c.code] && seen[c.code].project !== c.project) return alert(`${c.code} already belongs to ${seen[c.code].project}${seen[c.code].ticket ? ` (on ${seen[c.code].ticket})` : ""}. One BA code belongs to one project.`);
      seen[c.code] ||= c;
    }
    const leaders = [...new Set(codes.map((c) => c.leader))];
    // One card per Flow and per UI/UX; "One Flow for all codes" makes a single shared Flow card.
    const flowCodes = codes.filter((c) => c.parts.includes("Flow")).map((c) => c.code), shareFlow = form.querySelector("[name=oneflow]")?.checked && codes.length > 1 && flowCodes.length > 0;
    // The Flow has its own BA code: one for a shared Flow, else one per code that has both stages (a Flow-only code is the Flow's own).
    const own = shareFlow ? form.querySelector("[name=flowcode]").value.trim().toUpperCase() : "";
    if (shareFlow && !own) return alert("Enter the BA code of the shared Flow, e.g. BA-2026-057.");
    const both = shareFlow ? [] : codes.filter((c) => c.parts.length === 2);
    const noFlow = both.find((c) => !c.flowCode);
    if (noFlow) return alert(`Enter the Flow BA code for ${noFlow.code}. With both stages, the Flow has its own BA code.`);
    const owns = shareFlow ? [own] : both.map((c) => c.flowCode);
    const used = [...db.actions, ...db.unplanned].flatMap((t) => (t.assign || []).flatMap((x) => (x.streams || []).filter((s) => s.own).map((s) => ({ code: s.own, project: "a Flow", ticket: t.id })))).filter((x) => x.ticket !== id);
    for (const [i, o] of owns.entries()) {
      if (owns.indexOf(o) !== i) return alert(`${o} is entered for two Flows. Each Flow needs a BA code of its own.`);
      if (codes.some((c) => c.code === o)) return alert(`${o} is already one of the project codes. The Flow needs a code of its own.`);
      const taken = [...codesInUse().filter((c) => c.ticket !== id), ...used].find((c) => c.code === o);
      if (taken) return alert(`${o} is already used for ${taken.project}${taken.ticket ? ` (on ${taken.ticket})` : ""}. Give the Flow a new BA code.`);
    }
    const ownOf = (part, list) => (part !== "Flow" ? "" : shareFlow ? own : both.find((c) => c.code === list[0])?.flowCode || "");
    const streams = [...(shareFlow ? [flowCodes] : flowCodes.map((c) => [c])).map((list) => ["Flow", list]), ...codes.filter((c) => c.parts.includes("UI/UX")).map((c) => ["UI/UX", [c.code]]), ...codes.filter((c) => c.legacy).map((c) => ["", [c.code]])]
      .map(([part, list]) => ({ key: part ? streamKey(part, list) : list[0], part, codes: list, ...(ownOf(part, list) ? { own: ownOf(part, list) } : {}), status: "Assigned", doneOn: "" }))
      .map((x) => { const old = streamsOf(before).find((o) => o.key === x.key); return old ? { ...x, status: old.status, doneOn: old.doneOn || "" } : x; }); // a card that exists keeps its progress
    next = { status, streams, codes: codes.map(({ flowCode, legacy, ...c }) => ({ ...c, status: (before.codes || []).find((o) => o.code === c.code)?.status || "Assigned" })), leader: leaders.join(", "), members: [...new Set(codes.flatMap((c) => c.members))].filter((m) => !leaders.includes(m)), main: "" };
  } else {
    const blocks = [...form.querySelectorAll(".projblock")].map((b) => ({ project: b.querySelector("[name=pproject]").value, version: b.querySelector("[name=pversion]")?.value || "", ...readCrew(b.querySelector(".crew")) }));
    if (blocks.length > 1 && blocks.some((b) => !b.project)) return alert("Choose the project for each block, or remove the empty one.");
    const twice = blocks.find((b, i) => b.project && blocks.findIndex((x) => x.project === b.project && x.version === b.version) !== i);
    if (twice) return alert(`${twice.project}${twice.version ? " " + twice.version : ""} is added twice. Put everyone working on it in one block.`);
    const noLead = blocks.find((b) => !b.leader);
    if (noLead) return alert(`Choose a project lead${noLead.project ? " for " + noLead.project : ""}: set one person to Project lead.`);
    if (blocks.length === 1 && !blocks[0].project) { const { project, version, ...crew } = blocks[0]; next = { status, ...crew, crews: undefined }; }
    else {
      const uniq = (list) => [...new Set(list.filter(Boolean))];
      const leads = uniq(blocks.map((b) => b.leader)), cos = uniq(blocks.map((b) => b.colead));
      for (const b of blocks) { const old = (before.crews || []).find((o) => o.project === b.project && (o.version || "") === (b.version || "")); if (old?.status) Object.assign(b, { status: old.status, doneOn: old.doneOn || "" }); else if (edit) b.status = "Assigned"; } // a project that exists keeps its progress
      next = { status, crews: blocks, leader: leads.join(", "), colead: cos.join(", "), members: uniq(blocks.flatMap((b) => b.members)).filter((m) => ![...leads, ...cos].includes(m)), main: blocks.find((b) => b.main)?.main || "" };
    }
  }
  if (edit) { const problem = pickEditProblem(id, team, before, next); if (problem) return alert(problem); }
  Object.assign(a, next);
  if (!a.crews) delete a.crews;
  if (edit) syncCodes(a);
  stepRemark = form.querySelector("[name=stepremark]")?.value.trim() || "";
  if (!edit) { addHistory(id, `${team}: picked up`, peopleOf(a)); return finish(`${team} picked up ${id}`); }
  const changes = pickChanges(before, a, team);
  if (!changes.length && !stepRemark) { document.getElementById("dialog").close(); return toast("Nothing changed."); }
  addHistory(id, `${team}: pick-up changed${pickOverride(a) ? " (admin override, team was Done)" : ""}`, changes.join("; ") || "Remark only");
  finish(`${team} changed its pick-up of ${id}: ${changes.join("; ")}`);
  toast(`${team} pick-up of ${id} saved.`);
}

/* ---------- Edit pick-up: change the people, projects or BA codes after pick-up ---------- */
const PICK_EDITABLE = ["Assigned", "In Progress", "In Review", DEMO];
// The admin can also change a finished team's pick-up (a lock override): the dialog says so and the history marks it.
const pickOverride = (a) => role === "admin" && a?.status === "Done";
const canEditPick = (a, team) => !!a && canPick(team) && (PICK_EDITABLE.includes(a.status) || pickOverride(a));
// The pick-up as units: one per BA code, one per project crew, or the single crew of a ticket without a project.
function pickUnits(a, team) {
  const crew = (x) => ({ leader: x.leader || "", colead: x.colead || "", members: x.members || [], main: x.main || "" });
  if (TEAMS[team].codes) return (a.codes || []).map((c) => ({ key: c.code, label: c.code, code: c.code, project: c.project, weight: c.weight, parts: c.parts || [], ...crew(c) }));
  if ((a.crews || []).length) return a.crews.map((c) => ({ key: `${c.project}|${c.version || ""}`, label: c.project + (c.version ? " " + c.version : ""), project: c.project, version: c.version || "", ...crew(c) }));
  return [{ key: "|", label: "the team", project: "", version: "", ...crew(a) }];
}
const pickPeople = (units) => new Set(units.flatMap((u) => [u.leader, u.colead, ...u.members]).flatMap((x) => String(x || "").split(",")).map((x) => x.trim()).filter(Boolean));
// Fills the dialog with the saved pick-up. A BA code whose card has started, or that has tasks, keeps its code, project and stages.
function fillPickEdit(dialog, t, a, team, saved) {
  const form = dialog.querySelector("form");
  if (TEAMS[team].codes) {
    const shared = streamsOf(a).find((s) => s.part === "Flow" && s.codes.length > 1);
    if (shared) { form.oneflow.checked = true; form.flowcode.value = shared.own || ""; form.flowcode.readOnly = shared.status !== "Assigned"; }
    form.querySelectorAll(".codeblock").forEach((b, i) => {
      const u = saved[i], own = streamsOf(a).find((s) => s.part === "Flow" && s.codes.length === 1 && s.codes[0] === u.code)?.own || "";
      b.querySelector("[name=bacode]").value = u.code;
      b.querySelector("[name=baproject]").value = u.project;
      b.querySelector("[name=baweight]").value = u.weight || 100;
      const parts = u.parts.length ? u.parts : [...new Set(streamsOf(a, u.code).map((s) => s.part).filter(Boolean))];
      // A code saved before Flow and UI/UX stages existed is one card for the whole code: it stays that way.
      if (!parts.length) {
        b.dataset.legacy = "1";
        b.querySelector(".workpick").hidden = true;
        b.querySelector("[name=baflowcode]").required = false;
        b.querySelector(".coderow").insertAdjacentHTML("afterend", `<p class="hint">${esc(u.code)} was recorded as one card, without Flow and UI/UX stages. It stays one card.</p>`);
      }
      b.querySelectorAll("[name=bapart]").forEach((x) => (x.checked = parts.includes(x.value)));
      b.querySelector("[name=baflowcode]").value = own;
      presetCrew(b.querySelector(".crew"), u);
      b.querySelector(".crew").dataset.auto = "";
      if (streamsOf(a, u.code).some((s) => s.status !== "Assigned") || tasksOf(t.id, team).some((k) => codesOfTask(k).includes(u.code))) {
        b.querySelectorAll("[name=bacode],[name=baproject],[name=baflowcode]").forEach((x) => (x.readOnly = true));
        b.querySelectorAll("[name=bapart]").forEach((x) => (x.onclick = () => false));
        b.querySelector(".coderow .x")?.remove();
        b.querySelector(".coderow").insertAdjacentHTML("afterend", `<p class="hint">Work has started on ${esc(u.code)}, so its code, project and stages stay. Its people can change.</p>`);
      }
    });
  } else {
    form.querySelectorAll(".projblock").forEach((b, i) => {
      const crew = b.querySelector(".crew");
      if (!crew) return;
      markProjectLead(crew, projectNamed(saved[i].project), rosterOf(projectNamed(saved[i].project)?.id, team)?.leader);
      presetCrew(crew, saved[i]);
      crew.dataset.auto = ""; // the saved crew counts as the chief's own: changing the project does not refill it
    });
  }
  pickSummary(form);
}
// What cannot go: a code or card with work on it, a project with tasks, a person who still owns open tasks.
function pickEditProblem(id, team, before, next) {
  const old = pickUnits(before, team), now = pickUnits({ ...before, ...next }, team), keys = new Set(now.map((u) => u.key));
  const tasks = db.tasks.filter((k) => k.ticket === id && k.unit === team && k.status !== "Cancelled");
  for (const u of old.filter((x) => !keys.has(x.key))) {
    if (TEAMS[team].codes) {
      if (streamsOf(before, u.code).some((s) => s.status !== "Assigned")) return `Work has started on ${u.code}, so it cannot be removed.`;
      if (tasks.some((k) => codesOfTask(k).includes(u.code))) return `${u.code} has tasks. Move or cancel them before removing the code.`;
    } else if (u.project && tasks.some((k) => k.project === u.project)) return `${u.label} has tasks on this ticket. Move or cancel them before removing the project.`;
  }
  const gone = streamsOf(before).filter((s) => !(next.streams || []).some((x) => x.key === s.key) && (s.status !== "Assigned" || tasksOf(id, team, s.key).length));
  if (TEAMS[team].codes && gone.length) return `${streamName(gone[0])} has started or has tasks, so it cannot be removed. Keep its stage ticked.`;
  const left = pickPeople(now), owners = [...pickPeople(old)].filter((p) => !left.has(p));
  for (const p of owners) {
    const open = tasks.filter((k) => k.owner === p && k.status !== "Done");
    if (open.length) return `${p} still owns ${plural(open.length, "open task")} on ${id}:\n${open.slice(0, 5).map((k) => `• ${k.title} (${k.status})`).join("\n")}\n\nReassign ${open.length === 1 ? "it" : "them"} before taking ${p} off the ticket.`;
  }
  return "";
}
// The change in words, for the ticket's history: what was added or removed, and each crew's changes.
function pickChanges(before, after, team) {
  const old = pickUnits(before, team), now = pickUnits(after, team), out = [];
  const role = (u, p) => (u.leader === p ? "project lead" : u.colead === p ? "co-lead" : u.members.includes(p) ? "member" : "");
  for (const u of now.filter((x) => !old.some((o) => o.key === x.key))) out.push(`${u.label} added (project lead ${u.leader})`);
  for (const u of old.filter((x) => !now.some((o) => o.key === x.key))) out.push(`${u.label} removed`);
  for (const u of now) {
    const o = old.find((x) => x.key === u.key);
    if (!o) continue;
    const where = now.length > 1 || u.key !== "|" ? `${u.label}: ` : "", bits = [];
    if (o.leader !== u.leader) bits.push(`project lead ${o.leader || "none"} → ${u.leader}`);
    for (const p of pickPeople([u])) if (p !== u.leader && role(o, p) !== role(u, p)) bits.push(role(o, p) ? `${p} ${role(o, p)} → ${role(u, p)}` : `${p} added as ${role(u, p)}`);
    for (const p of pickPeople([o])) if (!pickPeople([u]).has(p) && p !== o.leader) bits.push(`${p} removed`);
    if (o.leader && o.leader !== u.leader && !pickPeople([u]).has(o.leader)) bits.push(`${o.leader} removed`);
    if (TEAMS[team].codes && o.weight !== u.weight) bits.push(`weight ${o.weight}% → ${u.weight}%`);
    if (bits.length) out.push(where + bits.join(", "));
  }
  return out;
}
// Before a team finishes a ticket, ask if some of its tasks are not done yet. Returns false if the user says no.
function okToFinish(id, team, verb, code) {
  const open = tasksOf(id, team, code).filter((k) => k.status !== "Done");
  if (!open.length) return true;
  const list = open.slice(0, 5).map((k) => `• ${k.title} (${k.status})`).join("\n") + (open.length > 5 ? `\n• and ${open.length - 5} more` : "");
  return confirm(`${plural(open.length, "task")} on ${id}${code ? ` (${code.replace(":", " ")})` : ""} ${open.length === 1 ? "is" : "are"} not done yet:\n${list}\n\n${verb} anyway?`);
}
function advance(id, team, step, code) {
  if (step === "finish" && !okToFinish(id, team, TEAMS[team].review ? "Send for review" : TEAMS[team].demo ? "Mark it printed and done" : code ? "Mark this card done" : "Mark the ticket done", code)) return;
  const a = findTicket(id).assign.find((x) => x.team === team);
  if (code && code[0] === "@") return advanceCrew(id, team, a, step, code);
  if (code) return advanceCode(id, team, a, step, code);
  if (step === "begin") { a.status = "In Progress"; addHistory(id, `${team}: work started`); }
  if (step === "demo") { a.status = DEMO; addHistory(id, `${team}: sent for user review`, "Showing the work to users and revising it from their feedback"); }
  if (step === "finish") {
    if (TEAMS[team].review) { a.status = "In Review"; addHistory(id, `${team}: sent for leader review`); }
    else { a.status = "Done"; a.doneOn = today(); addHistory(id, `${team}: ${TEAMS[team].demo ? "printed, completed" : "completed"}`, "The PM can now start the next team"); }
  }
  logAdmin(`${team}: ${step} ${id}`, currentPage);
}

// One project's crew moves a step; the team's status on the ticket follows (see syncCrews).
function advanceCrew(id, team, a, step, key) {
  syncCrews(a);
  const c = workOf(a, key), was = a.status, review = TEAMS[team].review;
  c.status = { begin: "In Progress", demo: DEMO, finish: review ? "In Review" : "Done", done: "Done" }[step];
  c.doneOn = c.status === "Done" ? today() : "";
  syncCrews(a);
  addHistory(id, `${team} ${crewName(c)}: ${{ begin: "work started", demo: "sent for user review", finish: review ? "sent for leader review" : TEAMS[team].demo ? "printed, completed" : "completed", done: "leader review completed" }[step]}`);
  if (a.status === "Done" && was !== "Done") addHistory(id, `${team}: completed`, "Every project is done. The PM can now start the next team");
  logAdmin(`${team} ${crewName(c)}: ${step} ${id}`, currentPage);
}
// One BA code moves a step; the team's status on the ticket follows (see syncCodes).
function advanceCode(id, team, a, step, key) {
  ensureStreams(a);
  const s = workOf(a, key), was = a.status;
  s.status = { begin: "In Progress", demo: DEMO, finish: "Done" }[step];
  s.doneOn = step === "finish" ? today() : "";
  syncCodes(a);
  addHistory(id, `${team} ${streamName(s)}: ${{ begin: "work started", demo: "sent for user review", finish: "printed, completed" }[step]}`, step === "demo" ? "Showing the work to users and revising it from their feedback" : s.codes.map((c) => a.codes.find((x) => x.code === c)?.project).filter(Boolean).join(", "));
  if (a.status === "Done" && was !== "Done") addHistory(id, `${team}: completed`, "Every BA code is printed and done. The PM can now start the next team");
  logAdmin(`${team} ${streamName(s)}: ${step} ${id}`, currentPage);
}
/* ---------- Step 4: the leader drafts project initialization, before development starts ---------- */
const teamInits = (t, team) => (t.inits || []).filter((x) => x.team === team);
const initReady = (t, team) => teamInits(t, team).length > 0 && teamInits(t, team).every((x) => x.status === "Approved");
// Per project: a project follows its own initialization, else one that lists it among its related projects,
// else the ticket's initialization (a project on the same ticket is included in it and needs none of its own).
const coverOf = (t, team, project) => { const all = teamInits(t, team), own = all.filter((x) => x.project === project), related = all.filter((x) => (x.projects || []).includes(project)); return own.length ? own : related.length ? related : all; };
const projectInitReady = (t, team, project) => { const c = coverOf(t, team, project); return c.length > 0 && c.every((x) => x.status === "Approved"); };
const projectNeedsDraft = (t, team, project) => { const c = coverOf(t, team, project); return !c.length || c.some((x) => x.status === "Returned"); };
// Development breaks down only a project whose initialization the PM has finalized: every task belongs to one of its
// features or updates. A project card waits for its own project's initialization only.
const canBreakDown = (t, unit, c) => !TEAMS[unit].init || (c && c.project && !c.codes ? projectInitReady(t, unit, c.project) : initReady(t, unit));
const needsDraft = (t, team) => !teamInits(t, team).length || teamInits(t, team).some((x) => x.status === "Returned");
// One task line in the draft: which team does it, what, and optionally which member and by when.
// Members already picked for that team on this ticket are listed first, then the rest of its bureau.
const memberOptions = (t, team, owner = "", project = "") => {
  const a = (t.assign || []).find((x) => x.team === team), pc = (a?.crews || []).find((c) => c.project === project);
  const picked = pc ? [pc.leader, pc.colead, ...(pc.members || [])].filter(Boolean) : a ? crewOf(a) : [];
  const others = staffOf(team).map((o) => o.name).filter((n) => !picked.includes(n));
  if (owner && !picked.includes(owner) && !others.includes(owner)) others.unshift(owner);
  const group = (label, names) => (names.length ? `<optgroup label="${esc(label)}">${names.map((n) => `<option value="${esc(n)}" ${n === owner ? "selected" : ""}>${esc(n)}</option>`).join("")}</optgroup>` : "");
  return `<option value="">No member yet</option>${group(pc ? "On this project" : "On this ticket", picked)}${group(TEAMS[team].bureau + " officers", others)}`;
};
const taskRow = (t, task = {}, project = "") => {
  const unit = task.unit || "Development";
  return `<div class="taskrow">
  <select name="tunit" aria-label="Team" onchange="this.parentElement.querySelector('[name=towner]').innerHTML = memberOptions(findTicket('${t.id}'), this.value, '', this.closest('.initfields')?.querySelector('[name=ppick]').value || '')">${Object.keys(TEAMS).map((team) => `<option ${team === unit ? "selected" : ""}>${esc(team)}</option>`).join("")}</select>
  <input name="ttitle" aria-label="Task to do" placeholder="Task to do" value="${esc(task.title || "")}">
  <select name="towner" aria-label="Assign to member">${memberOptions(t, unit, task.owner, project)}</select>
  <label>Start <input type="date" name="tstart" value="${esc(task.start || "")}"></label>
  <label>Expected finish <input type="date" name="tdue" value="${esc(task.due || "")}"></label>
  <button type="button" class="x" aria-label="Remove task" onclick="this.parentElement.remove()">×</button></div>`;
};
const addTaskRow = (button, id) => button.previousElementSibling.insertAdjacentHTML("beforeend", taskRow(findTicket(id), {}, button.closest(".initfields")?.querySelector("[name=ppick]").value || ""));
// Size of the work: Small / Medium / Large plus an estimated effort. Older drafts kept one free-text "dimension".
// When the work runs: from the first task's start to the last one's finish (older drafts kept a size and effort).
const dimText = (x) => { const d = (x.tasks || []).flatMap((k) => [k.start, k.due]).filter(Boolean).sort(); return d.length ? `${shortDate(d[0])} – ${shortDate(d.at(-1))}` : x.expStart || x.expEnd ? `${x.expStart ? shortDate(x.expStart) : "…"} – ${x.expEnd ? shortDate(x.expEnd) : "…"}` : x.size ? `${x.size}${x.effort ? ` · ${x.effort} ${x.effortUnit || "days"}` : ""}` : "—"; };
const knownProject = (name) => db.projects.find((p) => p.name.toLowerCase() === String(name || "").toLowerCase().trim());
const INIT_STATE = { Submitted: "Waiting for PM", Returned: "Returned", Approved: "Finalized" };
const initPill = (x) => pill(INIT_STATE[x.status] || x.status, statusColor(x.status === "Submitted" ? "Pending" : x.status));
const iniOf = (t, iniId) => (t.inits || []).find((x) => x.id === iniId);
// Version choices of a project: its versions, "not decided yet", or a new one.
// Versions come as v1.3.4 or v1.4. The latest one a project has, and the versions that could follow it.
const versionParts = (v) => (String(v).match(/\d+/g) || []).map(Number);
const latestVersion = (project) => { const p = knownProject(project); return (p ? versionsOf(p) : []).map((v) => v.version).sort((x, y) => { const a = versionParts(x), b = versionParts(y); for (let i = 0; i < Math.max(a.length, b.length); i++) if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) - (b[i] || 0); return 0; }).pop() || ""; };
function nextVersions(project) {
  const last = latestVersion(project);
  if (!last) return ["v1.0.0"];
  const n = versionParts(last), pad = n.length === 2 ? 2 : 3, at = (i, parts) => "v" + parts.concat([0, 0, 0]).slice(0, pad).join(".");
  const patch = [...n.concat([0, 0, 0]).slice(0, 3)]; patch[2]++;
  const minor = [n[0] || 0, (n[1] || 0) + 1, 0], major = [(n[0] || 0) + 1, 0, 0];
  return pad === 2 ? [at(0, [n[0], (n[1] || 0) + 1]), at(0, [major[0], 0])] : [at(0, patch), at(0, minor), at(0, major)];
}
// Suggestions for the version box: the versions that could come next. The version is typed, optional, and may be anything.
const versionList = (project) => nextVersions(project).map((v) => `<option value="${esc(v)}"></option>`).join("");
const versionHint = (project) => { const l = latestVersion(project); return l ? `Latest is ${l}. Type the next one, or leave empty` : "e.g. v1.0.0, or leave empty"; };
// When the project changes: show the new-project fields if needed and list that project's versions.
function initProjectChanged(sel) {
  const known = knownProject(sel.value), ok = !sel.value || sel.value === NEW_PROJECT || !!known;
  sel.setCustomValidity(ok ? "" : "Choose a project from the list, or New project…");
  if (!ok) return sel.reportValidity();
  const block = sel.closest(".initfields"), isNew = sel.value === NEW_PROJECT;
  const pnew = block.querySelector("[name=pnew]");
  pnew.hidden = !isNew; pnew.required = isNew;
  block.querySelector("datalist[id^=initversions]").innerHTML = versionList(isNew ? "" : sel.value);
  const vbox = block.querySelector("[name=version]");
  vbox.value = "";
  vbox.placeholder = versionHint(isNew ? "" : sel.value);
  // The project's own crew first in the task owners, and it is not its own related project.
  block.querySelectorAll(".taskrow").forEach((row) => { const o = row.querySelector("[name=towner]"), cur = o.value; o.innerHTML = memberOptions(findTicket(block.dataset.ticket), row.querySelector("[name=tunit]").value, cur, sel.value); });
  block.querySelectorAll("[name=rproject]").forEach((c) => { const hide = c.value === sel.value; c.closest(".relrow").hidden = hide; if (hide) c.checked = false; });
  relatedSummary(block.querySelector("details.pick"));
  const np = block.querySelector(".newproj");
  if (np) { np.hidden = !isNew; np.querySelectorAll("[data-need]").forEach((x) => (x.required = isNew)); }
}
// Finalize only: what a new project needs before it is created (the same as on the project form).
const newProjectFields = (ini, isNew) => {
  const n = ini.newProject || {}, need = isNew ? "required" : "";
  const managers = String(n.managers || "").split(",").map((x) => x.trim());
  return `<fieldset class="field wide newproj" ${isNew ? "" : "hidden"}><legend>New project details <small class="muted">needed to create it</small></legend><div class="formgrid inner">
    <div class="field"><label>Project name (KH) <b class="req">*</b></label><input name="npkh" data-need ${need} value="${esc(n.nameKh || "")}"></div>
    <div class="field"><label>Shortcut <b class="req">*</b></label><input name="npshort" data-need ${need} placeholder="e.g. QRPAY" value="${esc(n.shortcut || "")}"></div>
    <div class="field"><label>Platform <b class="req">*</b></label><select name="npplat" data-need ${need}><option value="">—</option>${Object.keys(PLATFORMS).map((x) => `<option ${x === n.platform ? "selected" : ""}>${x}</option>`).join("")}</select></div>
    <div class="field"><label>Type <b class="req">*</b></label><select name="nptype" data-need ${need}><option value="">—</option>${["Internal", "External"].map((x) => `<option ${x === n.type ? "selected" : ""}>${x}</option>`).join("")}</select></div>
    <div class="field wide"><label>Project managers <b class="req">*</b></label><div class="chips">${namesWithAccess("Project Manager").map((m) => `<label class="chip"><input type="checkbox" name="npmgr" value="${esc(m)}" ${managers.includes(m) ? "checked" : ""}><span>${esc(m)}</span></label>`).join("")}</div></div></div></fieldset>`;
};
// Related teams. Every team shows whether it is already on the ticket, and a team already on it starts ticked, since it is involved.
// Finalize adds the PM's part: verify the list, and start the teams still waiting.
function involveRows(t, ini, finalize) {
  const rows = Object.keys(TEAMS).filter((team) => team !== "Development").map((team) => {
    const a = (t.assign || []).find((x) => x.team === team), on = ini.teams ? ini.teams.includes(team) : !!a, canStart = finalize && !byRequest(team) && (!a || a.status === "Waiting");
    return `<div class="involverow"><label class="chip"><input type="checkbox" name="related" value="${esc(team)}" ${on ? "checked" : ""} onchange="involveToggle(this)"><span>${esc(team)}</span></label><small class="muted">${a ? "Already on this ticket · " + esc(a.status) : "Not on this ticket yet"}${finalize && byRequest(team) ? " · starts with an FQA request" : ""}</small>${canStart ? `<label class="startnow" ${on ? "" : "hidden"}><input type="checkbox" name="relstart" value="${esc(team)}" ${(ini.startTeams || []).includes(team) ? "checked" : ""}> Start now</label>` : ""}</div>`;
  });
  const hint = finalize ? "Tick the teams this project needs. A team not yet on the ticket joins as Waiting, or starts straight away with Start now. A team already on the ticket gets this project recorded on it." : "Tick the teams this project needs. Teams already on the ticket are ticked. The PM checks the list and starts the new ones.";
  return `<div class="involve"><p class="hint">${hint}</p>${rows.join("")}</div>`;
}
function involveToggle(box) {
  const row = box.closest(".involverow"), start = row.querySelector(".startnow");
  if (start) { start.hidden = !box.checked; if (!box.checked) start.querySelector("input").checked = false; }
}
// Related projects with the version, when one was chosen: "Online Tax Payment Kiosk v1.0".
const relatedText = (ini) => (ini.projects || []).map((p) => p + ((ini.relatedVersions || {})[p] ? " " + ini.relatedVersions[p] : "")).join(", ");
// A related project's version box shows once it is ticked; the summary line follows.
function relatedSummary(details) {
  details.querySelectorAll(".relrow").forEach((row) => { row.querySelector("[name=rversion]").hidden = !row.querySelector("[name=rproject]").checked; });
  details.querySelector("summary").textContent = [...details.querySelectorAll(".relrow")].filter((r) => r.querySelector("[name=rproject]").checked).map((r) => r.querySelector("[name=rproject]").value + (r.querySelector("[name=rversion]").value ? " " + r.querySelector("[name=rversion]").value : "")).join(", ") || "None";
}
// An initialization always starts a new version, so a version the project already has cannot be typed again.
const existingVersion = (project, version) => { const p = knownProject(project), v = String(version || "").trim().toLowerCase(); return v && p && versionsOf(p).find((x) => x.version.toLowerCase() === v)?.version; };
const NEW_PROJECT = "＋ New project…";
let initSeq = 0;
// A block someone has already filled in asks before it goes.
function removeInitBlock(link) {
  const block = link.closest(".initblock"), typed = [...block.querySelectorAll("[name=scope],[name=deliverable],[name=ttitle]")].some((x) => x.value.trim());
  if (!typed || confirm("Remove this project? What you typed in it will be lost.")) block.remove();
}
const readInits = (form) => [...form.querySelectorAll(".initfields")].map((block) => {
  const value = (el, name) => (el.querySelector(`[name=${name}]`)?.value || "").trim();
  const pick0 = value(block, "ppick"), pick = pick0 === NEW_PROJECT ? "__new" : pick0;
  const typed = pick === "__new" ? value(block, "pnew") : pick;
  const ini = { project: knownProject(typed)?.name || typed, version: value(block, "version") };
  for (const key of ["scope", "size", "effort", "effortUnit", "charter", "deliverable"]) ini[key] = value(block, key);
  ini.tasks = [...block.querySelectorAll(".taskrow")].map((row) => ({ unit: value(row, "tunit"), title: value(row, "ttitle"), owner: value(row, "towner"), start: value(row, "tstart"), due: value(row, "tdue") })).filter((x) => x.title);
  ini.projects = [...block.querySelectorAll("[name=rproject]:checked")].map((c) => c.value).filter((p) => p.toLowerCase() !== ini.project.toLowerCase());
  ini.relatedVersions = Object.fromEntries(ini.projects.map((p) => [p, [...block.querySelectorAll(".relrow")].find((r) => r.querySelector("[name=rproject]").value === p).querySelector("[name=rversion]").value]).filter(([, v]) => v));
  // A team that was given a task is involved, even if it was not ticked.
  const teams = [...block.querySelectorAll("[name=related]:checked")].map((c) => c.value).concat(ini.tasks.map((x) => x.unit));
  ini.teams = [...new Set(teams)].filter((team) => team !== "Development");
  ini.startTeams = [...block.querySelectorAll("[name=relstart]:checked")].map((c) => c.value).filter((team) => ini.teams.includes(team));
  const np = block.querySelector(".newproj");
  if (np && !np.hidden) ini.newProject = { nameKh: value(np, "npkh"), shortcut: value(np, "npshort").toUpperCase().replace(/\s+/g, ""), platform: value(np, "npplat"), type: value(np, "nptype"), managers: [...np.querySelectorAll("[name=npmgr]:checked")].map((c) => c.value).join(", ") };
  return ini;
});
// Problems with a set of drafts, or "" when they are fine. Finalizing a new project also needs its details.
function initProblem(list, form) {
  if (!list.length) return "Add at least one project.";
  if ([...form.querySelectorAll(".taskrow")].some((r) => !r.querySelector("[name=ttitle]").value.trim() && ["towner", "tstart", "tdue"].some((n) => r.querySelector(`[name=${n}]`).value))) return "Describe the task for every line that has a member or a date.";
  for (const x of list) {
    if (!x.project) return "Choose the project, or type the name of the new one.";
    const taken = existingVersion(x.project, x.version);
    if (taken) return `${x.project} already has ${taken}. A project initialization starts a new version: type the next one, or leave it empty.`;
    if ((x.tasks || []).some((k) => k.start && k.due && k.due < k.start)) return "A task's expected finish date cannot be before its start date.";
    const n = x.newProject;
    if (n) {
      if (!n.nameKh || !n.platform || !n.type || !n.managers) return `Fill in the new project's details for ${x.project}: KH name, platform, type and at least one manager.`;
      if (!/^[A-Z0-9]{2,12}$/.test(n.shortcut)) return "The shortcut takes 2 to 12 letters or digits, e.g. QRPAY.";
      const code = projectCode(n), twin = db.projects.find((p) => p.code === code);
      if (twin) return `${code} is already the code of ${twin.name}. Use another shortcut.`;
    }
  }
  return "";
}
// The projects already recorded before the draft: Development's own pick-up, BA codes, and projects the PM already put on the ticket.
const draftStartProjects = (t) => [...new Set([...(t.assign || []).filter((a) => a.team === "Development").flatMap((a) => a.crews || []).map((c) => c.project), ...(t.assign || []).flatMap((a) => a.codes || []).map((c) => c.project), ...(t.projects || []).map((x) => projectOfVersion(x) || x)].filter(Boolean))];
function completeReview(id, team, code) {
  if (!okToFinish(id, team, "Complete the review", code)) return;
  if (code) return advanceCrew(id, team, findTicket(id).assign.find((x) => x.team === team), "done", code);
  Object.assign(findTicket(id).assign.find((x) => x.team === team), { status: "Done", doneOn: today() });
  addHistory(id, `${team}: leader review completed`);
  logAdmin(`${team}: review ${id}`, currentPage);
}

/* ---------- Step remark: every move on the board can carry a note, kept in the ticket history ---------- */
// Confirm a step (button or drag) with an optional remark, then run it. Pick-up and drafting open their own dialogs.
function stepDialog(fn, label, what) {
  if (!/^(advance|completeReview|addRemark)\(/.test(fn)) return Function(fn)();
  const only = fn.startsWith("addRemark");
  const dialog = document.getElementById("dialog");
  dialog.innerHTML = `<form class="recform stepform" onsubmit="event.preventDefault();runStep(this)"><header><div><h3>${esc(label)}</h3><small>${esc(what)}</small></div><button type="button" class="x" aria-label="Close" onclick="this.closest('dialog').close()">×</button></header>
    <div class="formgrid"><div class="field wide"><label>Team remark ${only ? '<b class="req">*</b>' : "<em>optional</em>"}</label><textarea name="stepremark" rows="3" ${only ? "required" : ""} placeholder="e.g. Demo on 15 Dec with ITIB; users asked to change the approval screen"></textarea></div></div>
    <footer><button type="button" class="btn" onclick="this.closest('dialog').close()">Cancel</button><button class="btn primary">${only ? "Save remark" : esc(label)}</button></footer><input type="hidden" name="fn" value="${esc(fn)}"></form>`;
  dialog.showModal();
  dialog.querySelector("textarea").focus();
}
// The newest remark for one card: its own entries, or the team's entries on the ticket (such as pick-up).
// A ticket's single card (one crew, or every BA card merged once all are Done) takes the team's newest remark from any card.
function latestRemark(t, unit, c) {
  const mine = (h) => h.remark && (c && !c.codes ? h.event.startsWith(unit + ":") || h.event.startsWith(`${unit} ${crewName(c)}:`) : c && c.codes ? h.event.startsWith(unit + ":") || h.event.startsWith(`${unit} ${streamName(c)}:`) : h.event.startsWith(unit + ":") || h.event.startsWith(unit + " "));
  const h = [...(t.history || [])].reverse().find(mine);
  return h ? `<p class="bcremark" title="${esc(h.remark)}" onclick="traceReference('${t.id}')"><span>${esc(h.remark)}</span><small>${esc(h.by)}, ${esc(h.at.split(",")[0].replace(" " + today().slice(0, 4), ""))}</small></p>` : "";
}
// A remark on its own: the card does not move.
function addRemark(id, team, key) {
  const a = findTicket(id).assign.find((x) => x.team === team), s = key && workOf(a, key);
  addHistory(id, `${team}${s ? " " + cardName(s) : ""}: remark`);
  finish(`${team} added a remark on ${id}`);
}
function runStep(form) {
  const fn = form.fn.value;
  stepRemark = form.stepremark.value.trim();
  document.getElementById("dialog").close();
  Function(fn)();
  stepRemark = ""; // a cancelled step leaves nothing behind
}

/* ---------- Team board: one card per ticket, one column per assignment state ---------- */
// The one thing that can happen next for a team on a ticket: { label, fn, to } when this role can do it, otherwise { note }.
function nextStep(t, unit, a, c) {
  const go = (label, fn, to) => ({ label, fn: `${fn}('${t.id}','${unit}'${fn === "advance" ? `,'${to === "In Progress" ? "begin" : to === DEMO && TEAMS[unit].demo ? "demo" : "finish"}'${codeArg(c && (c.key || c.code))}` : fn === "completeReview" ? codeArg(c && c.key) : ""})`, to });
  if (c) a = { status: c.status }; // a stream moves on its own
  // Development cannot start or continue until the PM has finalized project initialization.
  // A project card waits only for its own project's initialization.
  const perCard = c && !c.codes && TEAMS[unit].init;
  if (TEAMS[unit].init && ["Assigned", "In Progress", "In Review"].includes(a.status) && !(perCard ? projectInitReady(t, unit, c.project) : initReady(t, unit)))
    return !(perCard ? projectNeedsDraft(t, unit, c.project) : needsDraft(t, unit)) ? (allowed("initFinalize") ? { label: "Finalize project initialization", fn: `finalizeDialog('${t.id}','${(perCard ? coverOf(t, unit, c.project) : teamInits(t, unit)).find((x) => x.status === "Submitted")?.id}')` } : { note: "Waiting for the PM to finalize project initialization" })
      : canDraftInit() ? { label: "Draft project initialization", fn: `draftDialog('${t.id}','${unit}'${perCard ? "," + JSON.stringify(c.project) : ""})` } : { note: "Waiting for the leader's project initialization" };
  if (a.status === "Open") return canPick(unit) ? go("Pick up", "pickDialog", "Assigned") : { note: STATE_NOTE.Open };
  if (a.status === "Assigned") return canWork(unit) ? go("Start work", "advance", "In Progress") : { note: STATE_NOTE.Assigned };
  if (a.status === "In Progress" && TEAMS[unit].demo) return canWork(unit) ? go("Send for review", "advance", DEMO) : { note: STATE_NOTE["In Progress"] };
  if (a.status === DEMO && TEAMS[unit].demo) return canWork(unit) ? go("Printed, mark done", "advance", "Done") : { note: USER_REVIEW };
  if (a.status === "In Progress") return canWork(unit) ? go(TEAMS[unit].review ? "Send for review" : "Mark done", "advance", TEAMS[unit].review ? "In Review" : "Done") : { note: STATE_NOTE["In Progress"] };
  if (a.status === "In Review") return canReview(unit) ? go("Complete review", "completeReview", "Done") : { note: STATE_NOTE["In Review"] };
  return { note: "" };
}
const BOARD_FILTERS = ["All", "Waiting on me", "Late", "Critical & High"];
const isLate = (t, a) => a.status !== "Done" && !!t.target && t.target < today();
// Two views of one board: Tickets (the pipeline) and Tasks (the work each ticket was broken into).
const boardViews = () => `<div class="seg views" role="group" aria-label="Board view">${["Tickets", "Tasks"].map((v) => `<button type="button" aria-pressed="${(ui.boardView || "Tickets") === v}" onclick="ui.boardView='${v}';go(currentPage)">${v}</button>`).join("")}</div>`;
// Where a request that reached QA stands, for its QA card: first the QA Leader's review, then testing.
function fqaReview(r) {
  const s = stepOf(r);
  if (r.step === "confirm" && s?.side === "receive") return { text: `FQA in review · waiting for ${s.short}${s.who ? ` (${s.who})` : ""}`, tone: "amber" };
  if (["returned", "rejected"].includes(r.step)) return { text: `Returned to Development${r.returnedBy ? ` by the ${r.returnedBy}` : ""}`, tone: "red" };
  if (r.step === "forwarded") return { text: "FQA approved · UAT started · waiting for testers", tone: "green" };
  return { text: qaStage(r), tone: "gray" };
}
// A request whose testing is finished: every item under test passed, and no RQA05 yet. The QA Leader or Chief issues the
// RQA05 from the QA card, in any column, as well as from the request. Done on the QA board means testing is finished, so a
// Done card also opens each RQA05 already issued.
const rqa05Ready = (r) => r.step === "verify" && !r.report && r.items.filter((i) => i.inScope).every((i) => i.result === "Pass");
function rqa05Buttons(t, c, w) {
  const mine = db.qaRequests.filter((r) => r.ticket === t.id && qaArrived(r) && (!c || c.codes || (c.version ? r.version === crewName(c) : projectRecordOf(r.version)?.name === c.project)));
  const issue = canIssueRqa05() ? mine.filter(rqa05Ready).map((r) => `<button type="button" class="btn small" onclick="issueRqa05From('${r.id}')" title="Every item of ${esc(r.id)} passed: verify and issue the result report">Issue RQA05 · ${esc(r.id)}</button>`) : [];
  const issued = w?.status === "Done" ? mine.filter((r) => r.report).map((r) => `<button type="button" class="btn small ghost" onclick="printRqa05('${r.id}')" title="Open the RQA05 issued for ${esc(r.id)}">${esc(r.report.id)}</button>`) : [];
  return [...issue, ...issued].join("");
}
// A Development card in progress, in review or done: ask QA to test it (FQA03, a beta or the release) or a small
// update (FQA04), for the card's project version. Development leaders and members, as on the Requests tab.
function qaRequestButtons(t, c, w) {
  if (!REQUEST_FROM.includes(w.status) || !canRequest() || !isRequester()) return "";
  const v = c && !c.codes ? crewName(c) : "", arg = esc(JSON.stringify(t.id) + "," + JSON.stringify(v));
  return `<button type="button" class="btn small ghost" onclick="requestDialog('FQA03','',${arg})" title="QA request: a beta or the release${v ? " of " + esc(v) : ""}">＋ FQA03</button><button type="button" class="btn small ghost" onclick="requestDialog('FQA04','',${arg})" title="Small update: spelling, wording or numbers">＋ FQA04</button>`;
}
// From the board: verify the results and open the RQA05 dialog; once issued, back to the board.
function issueRqa05From(id) {
  qa = db.qaRequests.find((r) => r.id === id);
  ui.backTo = currentPage;
  document.getElementById("dialog").addEventListener("close", () => setTimeout(() => (ui.backTo = ""), 0), { once: true });
  qaVerify();
}
// A QA card: the FQA requests it tests (only those the PM approved), for the card's version when it is one project's card,
// each with its review status so the team sees the ticket arrived with an FQA still under review.
function cardRequests(t, c) {
  const list = db.qaRequests.filter((r) => r.ticket === t.id && qaArrived(r) && (!c || c.codes || (c.version ? r.version === crewName(c) : projectRecordOf(r.version)?.name === c.project)));
  return list.length ? `<li class="fqalist">${list.map((r) => { const v = fqaReview(r); return `<a class="fqarow ${v.tone}" onclick="openQaRequest('${r.id}')" title="Open ${esc(r.id)}"><span class="fqaid">${esc(r.id)} <small>${esc(buildName(r))}</small></span>${pill(esc(v.text), v.tone)}</a>`; }).join("")}</li>` : "";
}
// What Done means on a team's board, under its Done column.
const DONE_MEANS = { "Business Analyst": "Done means the document is printed.", Development: "Done means the project is ready to request QA. UAT opens when the QA Leader receives and approves the request.", "Database Management": "Done means the ERD is finalized and handed to the Development team, or every DB request (DBR001) on the ticket is done.",
  Training: "Done means the training was given to the users.", Media: "Done means the video is finalized with Training and management.", Instruction: "Done means the instruction is finalized with management.", Deployment: "Done means it is rolled out to production.", [QA_TEAM]: "Done means testing is finished: the RQA05 is ready to issue. UAT closes once the RQA05 is issued." };
function teamBoard(unit) {
  if (ui.boardView === "Tasks") return taskBoard(unit);
  const filter = BOARD_FILTERS.includes(ui.boardFilter) ? ui.boardFilter : "All";
  const items = [], waiting = [], open = [];
  for (const t of [...db.actions, ...db.unplanned]) {
    const a = (t.assign || []).find((x) => x.team === unit);
    if (!a) continue;
    if (a.status === "Waiting") { waiting.push(t.id); continue; }
    if (a.status === "Open") { open.push(t.id); continue; } // picked up on Initiation & Planning → Assign Teams
    if (a.status === "Done" && a.doneOn && daysBetween(a.doneOn, today()) > 30) continue; // keep Done short
    // After pick-up, a BA ticket shows one card per BA code; once every code is done they join again in one card.
    if (codeCrews(a) && a.status !== "Done") { ensureStreams(a); a.streams.forEach((c) => items.push({ t, a, c, w: c, step: nextStep(t, unit, a, c) })); }
    // A team picked up for several projects shows one card per project until every project is done.
    else if (perProject(a) && !["Open", "Done"].includes(a.status)) { syncCrews(a); if (a.status !== "Done") a.crews.forEach((c) => items.push({ t, a, c, w: c, step: nextStep(t, unit, a, c) })); else items.push({ t, a, w: a, step: nextStep(t, unit, a) }); }
    else items.push({ t, a, w: a, step: nextStep(t, unit, a) });
  }
  const keep = { All: () => true, "Waiting on me": (x) => !!x.step.fn, Late: (x) => isLate(x.t, x.w), "Critical & High": (x) => ["Critical", "High"].includes(x.t.priority) }[filter];
  const cols = [["Assigned", "Assigned"], ["In Progress", "In progress"], ...(TEAMS[unit].demo ? [[DEMO, "In review"]] : []), ...(TEAMS[unit].review ? [["In Review", "In review"]] : []), ["Done", "Done in the last 30 days"]];
  const card = ({ t, a, c, w, step }) => {
    const code = c && c.key, tasks = tasksOf(t.id, unit, code), tasksDone = tasks.filter((k) => k.status === "Done").length;
    const docs = c ? [] : db.documents.filter((d) => d.ticket === t.id && d.unit === unit), signed = docs.filter(isCollected).length;
    const people = codeCrews(a) ? "" : c && !c.codes ? crewText(c) : (a.crews || []).length ? a.crews.map((c) => `${c.project}${c.version ? " " + c.version : ""}: ${crewText(c)}`).join("; ") : [a.leader && `Project lead ${a.leader}`, a.colead && `Co-lead ${a.colead}`, memberText(a)].filter(Boolean).join(", ");
    const due = w.status === "Done" ? `Done${w.doneOn ? " " + shortDate(w.doneOn) : ""}` : t.target ? `Due ${show("target", t.target, t)}` : '<span class="muted">No due date</span>';
    const codeChip = (x) => `<span class="code" title="BA code ${esc(x.code)} for ${esc(x.project)}">${esc(x.code)} <small>${esc(x.project)}${esc(weightText(a, x))}</small>${x.leader ? `<small class="crewline">${esc(crewText(x))}</small>` : ""}</span>`;
    return `<article class="bcard${isLate(t, w) ? " late" : ""}${c ? " percode" : ""}" ${step.to ? `draggable="true" ondragstart="event.dataTransfer.setData('text/plain','${t.id}|${code || ""}')"` : ""}>
      <div class="bctop"><a class="link" onclick="traceReference('${t.id}')" title="Open Trace">${t.id}</a>${c && c.part ? `<small class="part p${c.part === "Flow" ? "flow" : "ui"}">${c.part}${c.codes.length > 1 ? " · shared" : ""}</small>` : ""}${t.id.startsWith("UP") ? '<small class="kind">Unplanned</small>' : ""}${prioChip(t.priority)}<details class="rowmenu cardmenu" ontoggle="placeMenu(this)"><summary aria-label="More actions for ${t.id}" title="More actions">⋯</summary><div class="menu" role="menu"><a class="link" role="menuitem" onclick="traceReference('${t.id}')">View</a>${canWork() ? `<a class="link" role="menuitem" onclick="stepDialog(${esc(JSON.stringify(`addRemark('${t.id}','${unit}'${codeArg(code)})`))},'Add team remark','${esc(t.id + (c ? " · " + cardName(c) : "") + " · " + unit)}')">Add team remark</a>` : ""}${canManage() ? `<a class="link" role="menuitem" onclick="openForm('${t.id.startsWith("UP") ? "unplanned" : "actions"}','${t.id}')">Edit ticket</a>` : ""}</div></details></div>
      ${c && streamsOf(a).length > 1 ? `<b class="kh" title="${esc(t.titleEn || "")}">${esc(t.title)}</b>` : `<b class="kh">${esc(t.title)}</b>${t.titleEn ? `<small class="en">${esc(t.titleEn)}</small>` : ""}`}
      <ul class="bcmeta">${byRequest(unit) ? cardRequests(t, c) : ""}<li>${due}${c && c.codes && a.codes.length > 1 ? ` <span class="muted" title="BA work on the whole ticket, weighted by BA code">· ticket ${codeProgress(t, a)}% done</span>` : ""}</li>${c && !c.codes ? `<li class="codes"><span class="code" title="This card is the work on one project">${esc(crewName(c))} <small>${a.crews.length} projects on this ticket</small></span></li>` : ""}${(a.codes || []).length ? `<li class="codes">${c && c.own ? `<span class="code own" title="BA code of the shared Flow">${esc(c.own)} <small>${c.codes.length > 1 ? `Flow for ${c.codes.length} projects` : `Flow for ${esc(c.codes[0])}`}</small></span>` : ""}${(c ? a.codes.filter((x) => c.codes.includes(x.code)) : a.codes).map(codeChip).join("")}</li>` : ""}${people ? `<li>${esc(people)}</li>` : ""}${tasks.length ? `<li><a class="link" onclick="ticketTasksDialog('${t.id}','${unit}'${codeArg(code)})" title="View and edit these tasks">Tasks ${tasksDone}/${tasks.length} done</a> · ${avgPct(tasks)}% ${pctBar(avgPct(tasks))}</li>` : ""}${docs.length ? `<li>Documents ${signed}/${docs.length} collected</li>` : ""}</ul>
      ${latestRemark(t, unit, c)}
      <div class="bcactions">${byRequest(unit) ? rqa05Buttons(t, c, w) : ""}${step.fn ? `<button type="button" class="btn small" onclick="stepDialog(${esc(JSON.stringify(step.fn))},'${esc(step.label)}','${esc(t.id + (c ? " · " + cardName(c) : "") + " · " + unit)}')">${step.label}</button>` : step.note ? `<small class="muted bcnote">${esc(step.note)}</small>` : ""}${["Assigned", "In Progress", DEMO].includes(w.status) && canAssignTasks(unit) && canBreakDown(t, unit, c) ? `<button type="button" class="btn small ghost" onclick="breakdownDialog('${t.id}','${unit}'${codeArg(code)})">${tasks.length ? "Add tasks" : "Break down"}</button>` : ""}${unit === "Development" ? qaRequestButtons(t, c, w) : ""}</div>
      ${c && w.status !== "Done" && flowPending(a, c) ? `<small class="waits" title="Flow comes first. This is a reminder: the card can still move.">Flow for ${esc(c.codes.join(", "))} not done yet</small>` : ""}
      ${tasks.length && tasksDone === tasks.length && w.status === "In Progress" ? '<small class="bcnote ok">All tasks done. Mark the ticket done when ready.</small>' : ""}
    </article>`;
  };
  const shown = items.filter(keep).sort((x, y) => prioRank(x.t.priority) - prioRank(y.t.priority)); // Critical and High at the top of each column
  const board = cols.map(([state, label]) => {
    const list = shown.filter((x) => x.w.status === state);
    return `<section class="bcol" ondragover="event.preventDefault();this.classList.add('over')" ondragleave="this.classList.remove('over')" ondrop="dropCard(event,'${unit}','${state}')" aria-label="${label}">
      <h4>${label} <span class="count">${list.length}</span></h4>${state === "Done" && DONE_MEANS[unit] ? `<p class="muted colhint">${DONE_MEANS[unit]}</p>` : ""}${list.map(card).join("") || '<p class="muted bcempty">Nothing here</p>'}</section>`;
  }).join("");
  const filters = `<div class="seg" role="group" aria-label="Show">${BOARD_FILTERS.map((f) => `<button type="button" aria-pressed="${f === filter}" onclick="ui.boardFilter='${f}';go(currentPage)">${f}</button>`).join("")}</div>`;
  const note = canManage() && waiting.length ? `<p class="muted">Not started yet: ${waiting.join(", ")}. ${byRequest(unit) ? `${waiting.length > 1 ? "They arrive" : "It arrives"} here when Development raises an FQA03 or FQA04 and the Deputy Director approves it.` : `Start ${waiting.length > 1 ? "them" : "it"} from Initiation & Planning → Assign Teams.`}</p>` : "";
  const toPick = open.length ? `<p class="notice">${plural(open.length, "ticket")} waiting for ${canPick(unit) ? "your" : "the chief's"} pick-up: ${open.join(", ")}. <a class="link" onclick="ui.tab.assign='To pick up';go('assign')">Pick up on Assign Teams</a></p>` : "";
  const hint = items.length ? '<p class="muted boardhint">Drag a card to the next column, or use its button. Cards move one step at a time.</p>' : "";
  return `<section class="panel"><div class="panelhead"><h3>${unit} board</h3>${boardViews()}${filters}</div>${toPick}${items.length ? `<div class="board" style="--cols:${cols.length}">${board}</div>` : `<p class="muted">No tickets for ${unit} yet. ${byRequest(unit) ? "A ticket arrives here when Development raises an FQA03 or FQA04 and the Deputy Director approves it." : "The PM assigns teams, and the chief picks up, on Initiation & Planning → Assign Teams."}</p>`}${hint}${note}</section>`;
}
/* ---------- Break a ticket down into the team's tasks ---------- */
// Labels come from the team's own Label List, e.g. BA's "Signed Covers (DICT only)".
// Development tasks can go under a feature or update from the project initialization, so the QA request lists them with it.
// What a task can belong to. Development: a feature or update of the project initialization, or Other when none is chosen
// (support work such as environment set-up or code review). QA: an item under test of an
// FQA request the QA Leader approved, or Other (work that is not one requested item, such as test data or a regression run).
function belongOptions(t, unit, project) {
  if (unit === "Development") return { none: "Other (not a feature or update)", title: "Feature or update it belongs to; left empty, the task is Other", opts: ticketFeatures(t, project).map((f) => ({ v: f.init + "|" + fnum(f), l: `${featKey(f)} · ${f.title}` })) };
  if (unit === QA_TEAM) return { none: "Other (not a requested item)", title: "Requested feature or item it tests", opts: db.qaRequests.filter((r) => r.ticket === t.id && qaApproved(r) && (!project || projectRecordOf(r.version)?.name === project))
    .flatMap((r) => r.items.filter((i) => i.inScope).map((i) => ({ v: `${r.id}|${i.id}`, l: `${r.id} · ${i.id} ${i.name}` }))) };
  return { opts: [] };
}
const belongOf = (k) => (k.unit === QA_TEAM ? k.testFor || (k.qaRequest ? `${k.qaRequest}|${k.qaItem}` : "") : k.feature ? `${k.featureInit || k.init}|${String(k.feature).replace(/\D/g, "")}` : "");
function setBelong(k, v) {
  if (k.unit === QA_TEAM) { if (k.qaRequest) return; if (v) k.testFor = v; else delete k.testFor; return; } // a task made from a request item stays with it
  if (v) Object.assign(k, { featureInit: v.split("|")[0], feature: Number(v.split("|")[1]) }); else { delete k.feature; delete k.featureInit; }
}
const belongSelect = (b, name, cur = "", fixed = false) => (b.opts.length ? `<select name="${name}" aria-label="${esc(b.title)}" title="${esc(fixed ? "Made from this request item" : b.title)}" ${fixed ? "disabled" : ""} ${b.required ? "required" : ""}><option value="" ${b.required ? "disabled" : ""} ${cur ? "" : "selected"}>${esc(b.none)}</option>${b.opts.map((o) => `<option value="${esc(o.v)}" ${o.v === cur ? "selected" : ""}>${esc(o.l)}</option>`).join("")}</select>` : "");
// What a task belongs to, as a chip: Development, its feature or update (the reference commits use); QA, the request item it
// tests, or Other. Shown on the task board and in the Task List.
function belongChip(k) {
  if (k.unit === "Development") {
    const f = featureOfTask(k);
    return f ? `<small class="belong ${f.type === "Update" ? "upd" : "feat"}" title="${esc(f.type)} ${esc(featRef(f))}: ${esc(f.title)}"><b>${esc(featRef(f))}</b> ${esc(f.title)}</small>` : '<small class="belong none" title="Not one feature or update: support work such as set-up or review">Other (not a feature or update)</small>';
  }
  if (k.dbRequest) { const r = db.dbRequests.find((x) => x.id === k.dbRequest); return `<small class="belong db" title="Database work requested by Development${r ? ": " + esc(r.details) : ""}"><b>${esc(k.dbRequest)}</b> ${esc(r ? r.type + " on " + r.env : "DB request")}</small>`; }
  if (k.unit === QA_TEAM) {
    const x = testItemOf(k);
    return x?.i ? `<small class="belong test" title="Tests ${esc(x.i.id)} of ${esc(x.r.id)}: ${esc(x.i.name)}"><b>${esc(x.r.id)} · ${esc(x.i.id)}</b> ${esc(x.i.name)}</small>` : '<small class="belong none">Other (not a requested item)</small>';
  }
  return "";
}
// The QA request item a QA task tests, made from it or picked by hand.
const testItemOf = (k) => { const [rid, iid] = belongOf(k).split("|"), r = rid && db.qaRequests.find((x) => x.id === rid); return r ? { r, i: r.items.find((x) => x.id === iid) } : null; };
const breakRow = (unit, people, title = "", on = true, codes = null, picked = [], b = { opts: [] }) => `<div class="taskline"><input type="checkbox" name="tkeep" ${on ? "checked" : ""} aria-label="Include this task">${b.opts.length ? `<div class="tfpair"><input name="ttitle" value="${esc(title)}" placeholder="Task" aria-label="Task">${belongSelect(b, "tfeature")}</div>` : `<input name="ttitle" value="${esc(title)}" placeholder="Task" aria-label="Task">`}${codes ? codesPop(codes, picked) : ""}
  <details class="lpop" ontoggle="placePop(this)"><summary>No label</summary><div class="lpicks">${labelBoxes(unit, "tlabel") || '<span class="muted">No labels yet</span>'}</div></details>
  ${ownerPop("towner", people)}<input type="date" name="tassigned" value="${today()}" aria-label="Assign date" title="Assign date"><input type="date" name="tdue" aria-label="Due date" title="Due date"></div>`;
// The label list floats above the dialog so its scroll area cannot cut it off; one open at a time.
function placePop(d) {
  if (!d.open) return;
  document.querySelectorAll("details.lpop[open]").forEach((o) => o !== d && (o.open = false));
  const r = d.querySelector("summary").getBoundingClientRect(), list = d.querySelector(".lpicks");
  list.style.top = r.bottom + 4 + "px";
  list.style.left = Math.min(r.left, innerWidth - list.offsetWidth - 8) + "px";
}
document.addEventListener("click", (e) => document.querySelectorAll("details.lpop[open]").forEach((d) => !d.contains(e.target) && (d.open = false)));
document.addEventListener("scroll", () => document.querySelectorAll("details.lpop[open]").forEach((d) => (d.open = false)), true);
function breakdownDialog(id, unit, code) {
  if (!canAssignTasks(unit)) return alert("Only the team leader or the chief adds tasks and assigns their owners.");
  const t = findTicket(id), a = t.assign.find((x) => x.team === unit), c = code && workOf(a, code), crew = c && !c.codes ? c : null;
  const crewCodes = c && c.codes ? a.codes.filter((x) => c.codes.includes(x.code)) : [];
  // A Flow or UI/UX card already says which codes it covers. Only a whole-code card on a ticket with
  // several codes asks, per task, which codes it is for.
  const multi = c && c.codes && !c.part && a.codes.length > 1 ? a.codes.map(({ code, project }) => ({ code, project })) : null;
  const people = crew ? [crew.leader, crew.colead, ...(crew.members || [])].filter(Boolean) : c ? [...new Set([...crewCodes.flatMap((x) => [x.leader, x.colead, ...(x.members || [])]), ...(multi ? crewOf(a) : [])])].filter(Boolean) : crewOf(a);
  const existing = tasksOf(id, unit, code);
  if (!canBreakDown(t, unit, crew)) return alert("Break down opens after the PM finalizes the project initialization: every task belongs to one of its features or updates.");
  const feats = belongOptions(t, unit, crew ? crew.project : "");
  const row = (title, on) => breakRow(unit, people, title, on, multi, c ? (multi ? c.codes : []) : [], feats);
  const rows = row("", true); // start with one empty task; "＋ Add another task" adds more
  const kind = t.id.startsWith("AP") ? "Planned" : "Unplanned";
  const scope = (a.codes || []).length ? codeText(a) : (t.projects || []).join(", ");
  const dialog = document.getElementById("dialog");
  dialog.innerHTML = `<form class="recform breakdown" data-finish="${t.target || ""}" onsubmit="confirmBreakdown(event,'${id}','${esc(unit)}'${codeArg(code)})" oninput="breakSummary(this)" onchange="breakSummary(this)"><header><div><h3>Break down ${esc(id)}${c ? ` · ${esc(cardName(c))}` : ""}</h3><small>${esc(unit)} · ${esc(TEAMS[unit].bureau)}</small></div><button type="button" class="x" aria-label="Close" onclick="this.closest('dialog').close()">×</button></header>
    <div class="breakfile">
      <div class="bf-title"><div class="ref"><b>${esc(t.id)}</b><span class="kindstamp">${kind}</span>${prioChip(t.priority)}</div><p class="kh">${esc(t.title)}</p>${t.titleEn ? `<p class="en">${esc(t.titleEn)}</p>` : ""}</div>
      <dl><dt>Planned finish</dt><dd>${t.target ? show("target", t.target, t) : "Not set"}</dd>${codeCrews(a) ? (c ? crewCodes : a.codes).map((x) => `<dt>${esc(x.code)}</dt><dd>${esc(x.project)}<small class="crewline">${esc(crewText(x))}</small></dd>`).join("") : `<dt>Leader</dt><dd>${esc(a.leader || "—")}</dd>${(a.members || []).length ? `<dt>Members</dt><dd>${esc(memberText(a))}</dd>` : ""}${scope ? `<dt>${(a.codes || []).length ? "BA codes" : "Projects"}</dt><dd>${esc(scope)}</dd>` : ""}`}${existing.length ? `<dt>Already created</dt><dd>${existing.map((k) => esc(k.title) + (codesOfTask(k).length > 1 ? " (shared)" : "")).join(", ")}</dd>` : ""}</dl>
    </div>
    <div class="trace breakmain">
      <div class="tasklines ledger${multi ? " forcodes" : ""}"><div class="taskline headrow" aria-hidden="true"><span></span><span>Task</span>${multi ? "<span>For BA code</span>" : ""}<span>Label</span><span>Owner</span><span>Assign date</span><span>Due date</span></div>
        ${rows}</div>
      <button type="button" class="link addcode" onclick="this.previousElementSibling.insertAdjacentHTML('beforeend', breakRow('${esc(unit)}', ${esc(JSON.stringify(people))}, '', true, ${esc(JSON.stringify(multi))}, ${esc(JSON.stringify(c && multi ? c.codes : []))}, ${esc(JSON.stringify(feats))}));breakSummary(this.form)">＋ Add another task</button>
    </div><footer><p class="picksum" aria-live="polite"></p><button type="button" class="btn" onclick="this.closest('dialog').close()">Cancel</button><button class="btn primary">Create tasks</button></footer></form>`;
  dialog.showModal();
  breakSummary(dialog.querySelector("form"));
}
// Dims unticked rows, flags due dates past the ticket's planned finish, and says what Create will do.
function breakSummary(form) {
  const finishBy = form.dataset.finish, rows = [...form.querySelectorAll(".taskline:not(.headrow)")];
  const on = rows.filter((r) => r.querySelector("[name=tkeep]").checked);
  rows.forEach((r) => {
    r.classList.toggle("off", !r.querySelector("[name=tkeep]").checked);
    const due = r.querySelector("[name=tdue]"), late = !!finishBy && !!due.value && due.value > finishBy;
    due.classList.toggle("over", late);
    due.title = late ? "After the ticket's planned finish" : "Due date";
  });
  const noOwner = on.filter((r) => !r.querySelector("[name=towner]:checked")).length, noDue = on.filter((r) => !r.querySelector("[name=tdue]").value).length;
  const late = on.filter((r) => r.querySelector("[name=tdue]").classList.contains("over")).length;
  form.querySelector(".picksum").innerHTML = on.length ? [plural(on.length, "task") + " ticked", noOwner && `<span class="need">${noOwner} without owner</span>`, noDue && `${noDue} without due date`, late && `<span class="need">${late} due after planned finish</span>`].filter(Boolean).join(" · ") : '<span class="need">No task ticked</span>';
  form.querySelector(".btn.primary").textContent = on.length ? `Create ${plural(on.length, "task")}` : "Create tasks";
}
function confirmBreakdown(event, id, unit, code) {
  event.preventDefault();
  const t = findTicket(id), a = t.assign.find((x) => x.team === unit), c = code && workOf(a, code), crew = c && !c.codes ? c : null;
  const lines = [...event.target.querySelectorAll(".taskline:not(.headrow)")].filter((r) => r.querySelector("[name=tkeep]").checked)
    .map((r) => ({ codes: r.querySelector("[name=tcode]") ? [...r.querySelectorAll("[name=tcode]:checked")].map((i) => i.value) : c && c.codes ? c.codes : [], title: r.querySelector("[name=ttitle]").value.trim(), feature: r.querySelector("[name=tfeature]")?.value || "", label: [...r.querySelectorAll("[name=tlabel]:checked")].map((i) => i.value).join(", "), owner: [...r.querySelectorAll("[name=towner]:checked")].map((i) => i.value).join(", "), assignedOn: r.querySelector("[name=tassigned]").value, due: r.querySelector("[name=tdue]").value }))
    .filter((x) => x.title);
  if (!lines.length) return alert("Tick at least one task and give it a name.");
  const noCode = lines.find((x) => c && c.codes && !x.codes.length);
  if (noCode) return alert(`Choose which BA code "${noCode.title}" is for.`);
  const early = lines.find((x) => x.assignedOn && x.due && x.due < x.assignedOn);
  if (early) return alert(`"${early.title}" is due before its assign date. Change one of the two dates.`);
  if (t.target && lines.some((x) => x.due && x.due > t.target) && !confirm(`Some due dates are after the ticket's planned finish (${shortDate(t.target)}). Create the tasks anyway?`)) return;
  const project = crew ? crew.project : (a.codes || [])[0]?.project || ((t.projects || [])[0] || "").replace(/ v[\d.]+$/, "");
  const projectOf = (x) => (x.codes.length ? [...new Set(x.codes.map((k) => (a.codes || []).find((y) => y.code === k)?.project).filter(Boolean))].join(", ") : project);
  for (const x of lines) db.tasks.push({ id: newReference("tasks"), unit, ticket: id, ...(x.codes.length ? { code: x.codes.join(", ") } : {}), ...(c && c.part ? { stream: c.key } : {}), project: projectOf(x), version: "", title: x.title, owner: x.owner, assignedOn: x.assignedOn, start: "", due: x.due, status: "Not Started", label: x.label }) && setBelong(db.tasks.at(-1), x.feature);
  addHistory(id, `${unit}${c ? " " + cardName(c) : ""}: broke down into ${lines.length} task${lines.length > 1 ? "s" : ""}`, lines.map((x) => x.title).join(", "));
  ui.boardView = "Tasks";
  finish(`${unit} broke down ${id}`);
}

/* ---------- Edit all of a ticket's tasks for one team in one place ---------- */
function ticketTasksDialog(id, unit, code) {
  const t = findTicket(id), a = (t.assign || []).find((x) => x.team === unit) || {}, w = (code && workOf(a, code)) || a;
  const tasks = tasksOf(id, unit, code), edit = tasks.some(canEditTask) || canAssignTasks(unit), assign = canAssignTasks(unit);
  const people = [...new Set([...crewOf(a), ...staffOf(unit).map((o) => o.name)])];
  const featPick = (k) => belongSelect(belongOptions(t, unit, k.project), "efeature", belongOf(k), !!k.qaRequest);
  const pop = (k) => { const picked = String(k.label || "").split(", ").filter(Boolean);
    return `<details class="lpop" ontoggle="placePop(this)"><summary>${esc(picked.join(", ")) || "No label"}</summary><div class="lpicks">${labelBoxes(unit, "elabel", picked)}</div></details>`; };
  const row = (k) => canEditTask(k)
    ? `<div class="taskline edit" data-id="${k.id}"><a class="link" onclick="return false" title="${k.id}">${k.id.replace("TSK-", "")}</a><span class="etitle"><input name="etitle" value="${esc(k.title)}" required aria-label="Task">${featPick(k)}${waitNote(k)}</span>${pop(k)}
      ${assign ? ownerPop("eowner", people, ownersOf(k)) : `<span class="muted" title="Only the leader or the chief assigns owners">${esc(k.owner || "—")}</span>`}
      <input type="date" name="eassigned" value="${k.assignedOn || ""}" aria-label="Assign date"><input type="date" name="edue" value="${k.due || ""}" aria-label="Due date">
      <select name="estatus" aria-label="Status">${TASK_STATUS.map((x) => `<option ${x === k.status ? "selected" : ""}>${x}</option>`).join("")}</select></div>`
    : `<div class="taskline edit ro"><span>${k.id.replace("TSK-", "")}</span><span>${esc(k.title)}</span><span>${labelChips(k.label, unit)}</span><span>${esc(k.owner || "—")}</span><span>${k.assignedOn ? shortDate(k.assignedOn) : "—"}</span><span>${k.due ? show("due", k.due, k) : "—"}</span><span>${show("status", k.status)}</span></div>`;
  const canAdd = assign && ["Assigned", "In Progress", DEMO].includes(w.status) && (code || !codeCrews(a)) && canBreakDown(t, unit, w);
  const dialog = document.getElementById("dialog");
  dialog.innerHTML = `<form class="recform breakdown" onsubmit="saveTicketTasks(event,'${id}','${esc(unit)}'${codeArg(code)})"><header><div><h3>Tasks for ${esc(id)} · ${esc(code && w !== a ? cardName(w) : code || unit)}</h3><small>${esc(t.title)}</small></div><button type="button" class="x" aria-label="Close" onclick="this.closest('dialog').close()">×</button></header><div class="trace">
    ${tasks.length ? `<div class="tasklines"><div class="taskline edit headrow" aria-hidden="true"><span>No.</span><span>Task</span><span>Label</span><span>Owner</span><span>Assign date</span><span>Due date</span><span>Status</span></div>${tasks.map(row).join("")}</div>` : '<p class="muted">No tasks yet.</p>'}
    ${canAdd ? `<button type="button" class="link addcode" onclick="breakdownDialog('${id}','${esc(unit)}'${codeArg(code)})">＋ Add tasks</button>` : ""}
    ${tasks.every(canEditTask) ? "" : `<p class="muted">${TASK_LOCKED} Members change only the tasks they own.</p>`}
    </div><footer><button type="button" class="btn" onclick="this.closest('dialog').close()">${edit ? "Cancel" : "Close"}</button>${edit && tasks.length ? '<button class="btn primary">Save changes</button>' : ""}</footer></form>`;
  if (!dialog.open) dialog.showModal();
}
function saveTicketTasks(event, id, unit, code) {
  event.preventDefault();
  const rows = [...event.target.querySelectorAll(".taskline.edit[data-id]")].map((r) => ({
    k: db.tasks.find((x) => x.id === r.dataset.id), title: r.querySelector("[name=etitle]").value.trim(),
    label: [...r.querySelectorAll("[name=elabel]:checked")].map((i) => i.value).join(", "), owner: r.querySelector("[name=eowner]") ? [...r.querySelectorAll("[name=eowner]:checked")].map((i) => i.value).join(", ") : db.tasks.find((x) => x.id === r.dataset.id).owner || "",
    assignedOn: r.querySelector("[name=eassigned]").value, due: r.querySelector("[name=edue]").value, status: r.querySelector("[name=estatus]").value, pick: r.querySelector("[name=efeature]")?.value }));
  const blank = rows.find((x) => !x.title);
  if (blank) return alert(`${blank.k.id} needs a name.`);
  const early = rows.find((x) => x.assignedOn && x.due && x.due < x.assignedOn);
  if (early) return alert(`"${early.title}" is due before its assign date. Change one of the two dates.`);
  const changed = [];
  for (const { k, pick, ...v } of rows) {
    const diff = Object.keys(v).filter((key) => (k[key] || "") !== v[key]);
    if (pick !== undefined && pick !== belongOf(k)) {
      setBelong(k, pick);
      diff.push(k.unit === QA_TEAM ? "test item" : "feature");
    }
    if (!diff.length) continue;
    Object.assign(k, v);
    stampTask(k);
    changed.push(`${k.id} ${diff.join(", ").replace("assignedOn", "assign date")}`);
  }
  if (!changed.length) return document.getElementById("dialog").close();
  // Starting a task from here also starts the work on the ticket (or on its BA code), as dragging does.
  const started = rows.find((x) => x.status === "In Progress");
  if (started) startWork(findTicket(id), unit, started.k);
  const w = code && workOf(findTicket(id).assign.find((x) => x.team === unit), code);
  addHistory(id, `${unit}${code ? " " + (w ? cardName(w) : code) : ""}: tasks updated`, changed.join("; "));
  finish(`${unit} updated tasks on ${id}`);
}

/* ---------- Tasks view: one row per ticket, one column per task status ---------- */
// One column per task status. The owner, the team leader or the chief moves a task from In review to Done.
const TASK_COLS = [["Not Started", "Not started"], ["In Progress", "In progress"], ["Blocked", "Blocked"], ["In Review", "In review"], ["Done", "Done"]];
const taskCol = (status) => status;
function taskBoard(unit) {
  const mine = db.tasks.filter((k) => k.unit === unit);
  const lateOnly = ui.taskFilter === "Late";
  const shown = mine.filter((k) => !lateOnly || isOverdue(k));
  // Active tickets first, then finished ones, then tasks without a ticket.
  const rank = (ticket) => { if (!ticket) return 2; const a = (findTicket(ticket)?.assign || []).find((x) => x.team === unit); return a && a.status === "Done" ? 1 : 0; };
  // One lane per ticket, or per BA code when the ticket's codes have their own crews.
  const laneOf = (k) => { const a = k.ticket && (findTicket(k.ticket)?.assign || []).find((x) => x.team === unit); if (a && codeCrews(a)) ensureStreams(a); const s = a && codeCrews(a) && streamsOf(a).find((x) => inStream(k, x, a)); return (k.ticket || "") + "|" + (s ? s.key : ""); };
  const lanes = [...new Set(shown.map(laneOf))].sort((x, y) => rank(x.split("|")[0]) - rank(y.split("|")[0]) || x.localeCompare(y));
  const card = (k) => `<article class="tcard${isOverdue(k) ? " late" : ""}${canMoveTask(k) ? "" : " locked"}" ${canMoveTask(k) ? `draggable="true" ondragstart="event.dataTransfer.setData('text/plain','${k.id}')"` : `title="${esc(TASK_LOCKED)}"`}>
      <div class="bctop"><a class="link" onclick="taskForm('${unit}','${k.id}')" title="Edit task">${k.id}</a></div>
      <b>${esc(k.title)}</b>${belongChip(k)}${k.label ? `<div class="tlabels">${labelChips(k.label, unit)}</div>` : ""}${waitNote(k)}<ul class="bcmeta">${k.owner ? `<li>${esc(k.owner)}</li>` : '<li class="muted">No owner</li>'}${k.assignedOn ? `<li>Assigned ${shortDate(k.assignedOn)}</li>` : ""}${k.due ? `<li>Due ${show("due", k.due, k)}</li>` : ""}</ul>
      <div class="tpct">${pctBar(taskPct(k))}${canMoveTask(k) && !["Not Started", "Done"].includes(k.status) ? `<input type="number" min="0" max="100" step="10" value="${taskPct(k)}" aria-label="Progress of ${esc(k.id)} in %" onclick="event.stopPropagation()" onchange="setTaskPct('${k.id}',this.value)">%` : `<small>${taskPct(k)}%</small>`}</div></article>`;
  const lane = (key) => {
    const [ticket, code] = key.split("|"), t = ticket && findTicket(ticket), list = shown.filter((k) => laneOf(k) === key);
    const a = t && (t.assign || []).find((x) => x.team === unit), w = a && ((code && workOf(a, code)) || a);
    const done = list.filter((k) => k.status === "Done").length;
    const head = t ? `<a class="link" onclick="traceReference('${t.id}')">${t.id}</a> ${code && w.codes ? `${w.own ? `<span class="code own" title="BA code of the shared Flow">${esc(w.own)}</span> <small class="muted">for</small> ` : ""}${w.codes.map((x) => `<span class="code">${esc(x)}</span>`).join(" + ")} ${w.part ? `<small class="part p${w.part === "Flow" ? "flow" : "ui"}">${w.part}${w.codes.length > 1 ? " · shared" : ""}</small> ` : ""}` : ""}<span class="kh">${esc(t.title)}</span>${t.titleEn ? ` <small class="en">${esc(t.titleEn)}</small>` : ""}` : "Tasks without a ticket";
    const folded = !lateOnly && list.length && done === list.length;
    return `<${folded ? "details" : "div"} class="lane${folded ? " folded" : ""}"><${folded ? "summary" : "div"} class="lanehead">${head}<small class="count">${done}/${list.length} done · ${avgPct(list)}%</small>${t ? `<button type="button" class="btn small ghost" onclick="ticketTasksDialog('${t.id}','${unit}'${codeArg(code)})">Edit tasks</button>` : ""}${t && canAssignTasks(unit) && w && ["Assigned", "In Progress", DEMO].includes(w.status) && (code || !codeCrews(a)) && canBreakDown(t, unit, w) ? `<button type="button" class="btn small ghost" onclick="breakdownDialog('${t.id}','${unit}'${codeArg(code)})">Add tasks</button>` : ""}</${folded ? "summary" : "div"}>
      <div class="board" style="--cols:${TASK_COLS.length}">${TASK_COLS.map(([status, label]) => {
        const cards = list.filter((k) => taskCol(k.status) === status);
        return `<section class="bcol slim" ondragover="event.preventDefault();this.classList.add('over')" ondragleave="this.classList.remove('over')" ondrop="dropTask(event,'${status}')" aria-label="${label}"><h4>${label} <span class="count">${cards.length}</span></h4>${cards.map(card).join("")}</section>`;
      }).join("")}</div></${folded ? "details" : "div"}>`;
  };
  const filters = `<div class="seg" role="group" aria-label="Show">${["All", "Late"].map((f) => `<button type="button" aria-pressed="${(ui.taskFilter || "All") === f}" onclick="ui.taskFilter='${f}';go(currentPage)">${f}</button>`).join("")}</div>`;
  const body = lanes.length ? lanes.map(lane).join("") + '<p class="muted boardhint">Drag a task to change its status. Starting the first task moves its ticket to In progress.</p>'
    : `<p class="muted">${lateOnly ? "No late tasks." : `No tasks yet. Use Break down on an assigned ticket in the Tickets view to create ${unit}'s tasks.`}</p>`;
  return `<section class="panel"><div class="panelhead"><h3>${unit} board</h3>${boardViews()}${filters}</div>${body}</section>`;
}
// Dates a task keeps by itself: start when it first goes In Progress, finished when Done (cleared if reopened).
function stampTask(k) {
  if (k.status === "In Progress" && !k.start) k.start = today();
  if (k.status === "Done") k.progress = 100;
  if (k.status === "Not Started") k.progress = 0;
  if (k.status === "Done") k.finishedOn ||= today();
  else k.finishedOn = "";
}
// Runs after any status change, from the board, the list, Edit or the ticket's task window.
// The first task started also starts the team's work on its ticket.
function taskStatusChanged(k, old) {
  if (typeof dbrTaskDone === "function" && dbrTaskDone(k, old)) return false; // a DBR001 task closes with its request's result
  stampTask(k);
  const t = k.ticket && findTicket(k.ticket), a = t && (t.assign || []).find((x) => x.team === k.unit);
  if (!t || old === k.status) return;
  if (k.status === "In Progress") startWork(t, k.unit, k);
  addHistory(t.id, `${k.unit}: task ${k.status === "Done" ? "finished" : k.status === "In Review" ? "sent for review" : "status changed"}`, `${k.id} ${k.title}: ${old || "new"} → ${k.status}`);
}
// The first task started also starts the work: on its BA code when the ticket has crews per code, else on the ticket.
function startWork(t, unit, k) {
  const a = (t.assign || []).find((x) => x.team === unit);
  if (!a) return;
  if (TEAMS[unit].init && !perProject(a) && !initReady(t, unit)) return;
  if (codeCrews(a)) ensureStreams(a);
  if (perProject(a)) syncCrews(a);
  const targets = codeCrews(a) ? streamsOf(a).filter((s) => inStream(k, s, a)) : perProject(a) ? a.crews.filter((c) => c.project === k.project && (!TEAMS[unit].init || projectInitReady(t, unit, c.project))) : [a];
  for (const w of targets.filter((x) => x.status === "Assigned")) {
    w.status = "In Progress";
    syncCodes(a);
    addHistory(t.id, `${unit}${w !== a ? " " + cardName(w) : ""}: work started`, `First task started: ${k.title}`);
  }
}
// Moving a task: any column is allowed. The first task started also starts the team's work on its ticket.
function dropTask(event, status) {
  event.preventDefault();
  event.currentTarget.classList.remove("over");
  const k = db.tasks.find((x) => x.id === event.dataTransfer.getData("text/plain"));
  if (!k || taskCol(k.status) === status) return;
  if (!canMoveTask(k)) return alert(TASK_LOCKED);
  const old = k.status;
  k.status = status;
  if (taskStatusChanged(k, old) === false) return go(currentPage);
  logAdmin(`${k.id} moved to ${status}`, currentPage);
}
// A drop runs the same step as the card's button, so drag and click follow the same rules.
function dropCard(event, unit, state) {
  event.preventDefault();
  event.currentTarget.classList.remove("over");
  const [id, code] = event.dataTransfer.getData("text/plain").split("|");
  const t = findTicket(id), a = t && (t.assign || []).find((x) => x.team === unit), c = a && code ? workOf(a, code) : null;
  if (!a || (c || a).status === state) return;
  const step = nextStep(t, unit, a, c);
  if (step.to === state) return stepDialog(step.fn, step.label, `${t.id}${c ? " · " + cardName(c) : ""} · ${unit}`);
  alert(step.to ? `${t.id}${c ? " " + cardName(c) : ""} can only move to "${step.to}" next. Cards move one step at a time.` : step.note || `${t.id} cannot move from here.`);
}

/* ---------- Step 5: the PM finalizes project initialization and compiles charters ---------- */
// Every link here names the draft by its id (AP-028-1), not its position, so a resubmitted draft cannot shift them.
function ensureProject(t, ini) {
  let p = knownProject(ini.project);
  if (!p) {
    const first = String(t.bureau || t.requester || "").split(",")[0].trim(), n = ini.newProject || {};
    p = { id: newReference("projects"), name: ini.project, nameKh: n.nameKh || "", shortcut: n.shortcut || "", platform: n.platform || "", type: n.type || "", owner: first, targetUsers: "", managers: n.managers || "", coordinators: "", health: "Not Assessed" };
    p.code = projectCode(p);
    db.projects.push(p);
    addHistory(t.id, "Project created", `${p.code || p.name} from project initialization`);
  }
  if (ini.version && !db.versions.some((v) => v.project === p.name && v.version === ini.version))
    db.versions.push({ id: newReference("versions"), project: p.name, version: ini.version, start: t.start || today(), target: t.target || today(), status: "Planning", progress: 0 });
  return p;
}
// A task for a related project goes to that project (and its chosen version); the rest to the initialized version.
function taskHome(ini, x, p, label) {
  if (x.project && x.project !== p.name && (ini.projects || []).includes(x.project)) {
    const ver = (ini.relatedVersions || {})[x.project];
    return { project: x.project, version: ver ? `${x.project} ${ver}` : "" };
  }
  return { project: p.name, version: ini.version ? label : "" };
}
function approveInit(id, iniId) {
  const t = findTicket(id), ini = iniOf(t, iniId), p = ensureProject(t, ini);
  Object.assign(ini, { status: "Approved", finalizedOn: today(), finalizedBy: ROLES[role] });
  delete ini.newProject;
  const label = `${p.name} ${ini.version}`.trim();
  (t.projects ||= []).includes(label) || t.projects.push(label);
  addHistory(id, "PM finalized project initialization", label);
  // Related teams: new ones join as Waiting, or start now when the PM ticked it. A team already on the ticket keeps its place and gets this project recorded on it.
  for (const team of ini.teams || []) {
    const start = (ini.startTeams || []).includes(team) && !byRequest(team), a = t.assign.find((x) => x.team === team), from = `From project initialization ${ini.id} (${label})`;
    if (!a) {
      t.assign.push({ team, status: start ? "Open" : "Waiting", leader: "", members: [], forInits: [{ init: ini.id, project: label }] });
      addHistory(id, `Assigned to ${team}`, `${from} — ${start ? "starts now, waiting for chief pick-up" : byRequest(team) ? "waits for an FQA03 or FQA04 the PM approves" : "waits until the PM starts it"}`);
    } else {
      (a.forInits ||= []).push({ init: ini.id, project: label });
      if (a.status === "Waiting" && start) { a.status = "Open"; addHistory(id, `${team} started`, `${from} — waiting for chief pick-up`); }
      else addHistory(id, `${team}: also involved in ${label}`, `${from}; the team is already on this ticket (${a.status})`);
    }
  }
  if (["Approved", "Not started"].includes(t.status) && t.assign.some((x) => x.status !== "Waiting")) t.status = "In Progress";
  for (const x of ini.tasks || [])
    db.tasks.push({ id: newReference("tasks"), ...x, ticket: id, ...taskHome(ini, x, p, label), init: ini.id, assignedOn: x.owner ? today() : "", status: "Not Started", label: "" });
  if ((ini.tasks || []).length) addHistory(id, "Tasks created", `${ini.tasks.length} for ${label}`);
  logAdmin(`Finalized project initialization ${ini.id}`, currentPage);
}
const initDialog = (title, sub, body, submit, button) => {
  const dialog = document.getElementById("dialog");
  dialog.innerHTML = `<form class="recform" onsubmit="event.preventDefault();${submit}"><header><div><h3>${title}</h3><small>${sub}</small></div><button type="button" class="x" aria-label="Close" onclick="this.closest('dialog').close()">×</button></header><div class="trace">${body}</div>
    <footer><button type="button" class="btn" onclick="this.closest('dialog').close()">${button ? "Cancel" : "Close"}</button>${button ? `<button class="btn primary">${button}</button>` : ""}</footer></form>`;
  dialog.showModal();
};
function returnDialog(id, iniId) {
  const t = findTicket(id), ini = iniOf(t, iniId);
  initDialog(`Return to the team · ${esc(ini.id)}`, `${esc(ini.project)} ${esc(ini.version || "")}`,
    `<div class="field"><label>What should the team change? <b class="req">*</b></label><textarea name="reason" rows="3" required></textarea></div>`,
    `confirmReturn(this,'${id}','${iniId}')`, "Return");
}
function confirmReturn(form, id, iniId) {
  const t = findTicket(id), ini = iniOf(t, iniId), reason = form.reason.value.trim();
  if (!reason) return alert("Say what the team should change.");
  Object.assign(ini, { status: "Returned", note: reason, returnedOn: today(), returnedBy: ROLES[role] });
  document.getElementById("dialog").close();
  addHistory(id, "PM returned project initialization", `${`${ini.project} ${ini.version || ""}`.trim()}: ${reason}`);
  logAdmin(`Returned project initialization ${ini.id}`, currentPage);
}
// The version can be left empty at initialization and set once it is decided.
function versionDialog(id, iniId) {
  const t = findTicket(id), ini = iniOf(t, iniId);
  initDialog(`Set version · ${esc(ini.id)}`, esc(ini.project),
    `<div class="initfields"><div class="field"><label>Version <b class="req">*</b></label><input name="version" required list="setversions" placeholder="e.g. v1.4.0" autocomplete="off"><datalist id="setversions">${versionList(ini.project)}</datalist></div></div>`,
    `confirmVersion(this,'${id}','${iniId}')`, "Set version");
}
function confirmVersion(form, id, iniId) {
  const version = form.version.value.trim();
  if (!version) return alert("Type the version, e.g. v1.4.0.");
  const taken = existingVersion(iniOf(findTicket(id), iniId).project, version);
  if (taken) return alert(`${iniOf(findTicket(id), iniId).project} already has ${taken}. Type the next version.`);
  const t = findTicket(id), ini = iniOf(t, iniId);
  ini.version = version;
  const p = ensureProject(t, ini), label = `${p.name} ${version}`;
  const at = (t.projects || []).indexOf(p.name);
  // Keep the bare project name while another block of this ticket still has no version.
  if (at >= 0 && !t.inits.some((x) => x.status === "Approved" && !x.version && x.project.toLowerCase() === p.name.toLowerCase())) t.projects.splice(at, 1);
  (t.projects ||= []).includes(label) || t.projects.push(label);
  for (const task of db.tasks) if (task.init === ini.id) task.version = label;
  document.getElementById("dialog").close();
  addHistory(id, "PM set version", label);
  logAdmin(`Set version of ${ini.id}`, currentPage);
}
// A charter plans one base project and may also cover other finalized initializations of the same ticket.
const iniLabel = (x) => `${x.project} ${x.version}`;
const charterOptions = (t, baseId, c) => (t.inits || []).filter((x) => x.id !== baseId && x.status === "Approved" && x.charter === "Required" && x.version && (!x.charterId || x.charterId === c?.id));
function createCharter(id, iniId) { charterDialog(id, iniId); }
// Teams and tasks of one initialization, to review and revise when the charter is made.
const teamTied = (t, ini, team) => { const a = (t.assign || []).find((x) => x.team === team); return !!a && ((a.forInits || []).some((f) => f.init === ini.id) || (ini.teams || []).includes(team)); };
function charterBlock(t, ini, shown) {
  const label = iniLabel(ini);
  const teams = Object.keys(TEAMS).filter((x) => x !== "Development").map((team) => {
    const a = (t.assign || []).find((x) => x.team === team), tied = teamTied(t, ini, team), locked = tied && a.status !== "Waiting";
    return `<label class="chip"><input type="checkbox" name="cteam" value="${esc(team)}" ${tied ? "checked" : ""} ${locked ? "disabled" : ""}><span>${esc(team)}</span></label><small class="muted">${a ? (locked ? `Working · ${esc(a.status)}` : tied ? "Waiting to start" : `Already on this ticket · ${esc(a.status)}`) : ""}</small>`;
  }).join("");
  const tasks = db.tasks.filter((x) => x.init === ini.id).map((x) => x.status === "Not Started"
    ? taskRow(t, x, ini.project).replace('<div class="taskrow">', `<div class="taskrow" data-id="${x.id}">`)
    : `<div class="taskrow done"><span>${esc(TEAMS[x.unit]?.label || x.unit)}: ${esc(x.title)} · ${esc(x.owner || "no member")} · ${esc(x.status)}</span></div>`).join("");
  return `<fieldset class="cblock" data-ini="${ini.id}"${shown ? "" : " hidden"}><legend>${esc(label)}</legend>
    <div class="field wide"><label>Teams involved</label><div class="involve">${teams}</div></div>
    <div class="field wide"><label>Tasks and assigned member</label><div class="tasklist">${tasks}</div><button type="button" class="btn" onclick="this.previousElementSibling.insertAdjacentHTML('beforeend', taskRow(findTicket('${t.id}'), {}, '${esc(ini.project)}'))">＋ Add task</button></div></fieldset>`;
}
// Ticking a covered project shows its teams and tasks.
function charterShow(box) { const form = box.closest("form"); for (const b of form.querySelectorAll(".cblock[data-cover]")) b.hidden = !form.querySelector(`[name=cover][value="${b.dataset.ini}"]`)?.checked; }
// charterId tags a team (or a project on a team) the charter added, so deleting the charter can take it back while still Waiting.
function applyTeams(t, ini, picked, charterId = "") {
  const label = iniLabel(ini);
  for (const team of Object.keys(TEAMS).filter((x) => x !== "Development")) {
    const a = (t.assign || []).find((x) => x.team === team), tied = teamTied(t, ini, team), want = picked.includes(team);
    if (want && !a) { t.assign.push({ team, status: "Waiting", leader: "", members: [], forInits: [{ init: ini.id, project: label, ...(charterId ? { charter: charterId } : {}) }], ...(charterId ? { addedBy: charterId } : {}) }); addHistory(t.id, `Assigned to ${team}`, `Added in the charter for ${label}; waits until the PM starts it`); }
    else if (want && !tied) { (a.forInits ||= []).push({ init: ini.id, project: label, ...(charterId ? { charter: charterId } : {}) }); addHistory(t.id, `${team}: also involved in ${label}`, "Added in the charter"); }
    else if (!want && tied && a.status === "Waiting") {
      a.forInits = (a.forInits || []).filter((f) => f.init !== ini.id);
      if (!a.forInits.length && !a.leader && !(a.members || []).length) t.assign.splice(t.assign.indexOf(a), 1);
      addHistory(t.id, `${team} removed from ${label}`, "Revised in the charter");
    }
  }
  ini.teams = Object.keys(TEAMS).filter((x) => teamTied(t, ini, x));
}
function applyTasks(t, ini, block) {
  const label = iniLabel(ini), p = ensureProject(t, ini), v = (row, n) => (row.querySelector(`[name=${n}]`)?.value || "").trim();
  const rows = [...block.querySelectorAll(".taskrow[data-id], .taskrow:not(.done):not([data-id])")], keep = new Set(rows.map((r) => r.dataset.id).filter(Boolean));
  db.tasks = db.tasks.filter((x) => !(x.init === ini.id && x.status === "Not Started" && !keep.has(x.id)));
  let added = 0;
  for (const row of rows) {
    const rec = { unit: v(row, "tunit"), title: v(row, "ttitle"), owner: v(row, "towner"), start: v(row, "tstart"), due: v(row, "tdue") };
    if (!rec.title) continue;
    const old = row.dataset.id && db.tasks.find((x) => x.id === row.dataset.id);
    if (old) Object.assign(old, rec, { assignedOn: rec.owner ? old.assignedOn || today() : "" });
    else { db.tasks.push({ id: newReference("tasks"), ...rec, ticket: t.id, project: p.name, version: ini.version ? label : "", init: ini.id, assignedOn: rec.owner ? today() : "", status: "Not Started", label: "" }); added++; }
  }
  if (added) addHistory(t.id, "Tasks created", `${added} for ${label}, added in the charter`);
}
function charterDialog(id, iniId, charterId) {
  const t = findTicket(id), c = db.charters.find((x) => x.id === charterId);
  const baseOf = (x) => (t.inits || []).find((y) => y.id === x);
  const bases = charterId ? [baseOf(c.base)] : (t.inits || []).filter((x) => x.status === "Approved" && x.charter === "Required" && x.version && !x.charterId);
  const base = baseOf(charterId ? c.base : iniId);
  const others = charterOptions(t, base.id, c), draft = !charterId && base.charterDraft;
  const ticked = (x) => (c ? c.covers?.includes(iniLabel(x)) : draft?.coverIds?.includes(x.id));
  const body = (charterId ? `<p class="muted">Base project: <b>${esc(iniLabel(base))}</b>. Its version, PM and SDLC plan are the charter's, and its sign-off closes every combined project.</p>` :
    `<div class="field"><label>Base project <b class="req">*</b></label><select name="base" onchange="charterBase(this,'${id}')">${bases.map((x) => `<option value="${x.id}"${x.id === iniId ? " selected" : ""}>${esc(iniLabel(x))}</option>`).join("")}</select><small class="muted">Its version, PM and SDLC plan become the charter's. Its sign-off closes the combined projects.</small></div>`) +
    `<div class="field"><label>Also cover (optional)</label><div class="coverlist">${others.length ? others.map((x) => `<label class="chk"><input type="checkbox" name="cover" value="${x.id}" onchange="charterShow(this);${charterId ? "" : `refreshCharterTemplate(this.form,'${id}','${base.id}')`}"${ticked(x) ? " checked" : ""}> ${esc(iniLabel(x))}</label>`).join("") : '<span class="muted">No other finalized initialization on this ticket needs a charter.</span>'}</div></div>`;
  const blocks = [base, ...others].map((x) => charterBlock(t, x, x.id === base.id || c?.coverIds?.includes(x.id) || draft?.coverIds?.includes(x.id)).replace("<fieldset class=\"cblock\"", x.id === base.id ? "<fieldset class=\"cblock\"" : "<fieldset class=\"cblock\" data-cover=\"1\"")).join("");
  const teamsNote = "Review and revise who is involved. Teams already working cannot be removed here.";
  if (charterId) return initDialog(`Combined projects · ${esc(c.id)}`, esc(t.title), body + `<div class="field wide"><label>Teams and tasks in this charter</label><small class="muted">${teamsNote}</small></div>${blocks}`, `confirmCharter(this,'${id}','${base.id}','${charterId}')`, "Save");
  // Create: the paper template in steps, from the projects it covers to the people on it.
  const { groups, resource, timeline } = charterTemplateSteps(id, base.id, draft);
  const steps = [["Projects", body, "The base project gives the charter its version, PM and SDLC plan. Tick the other projects of this ticket that the same charter covers."], ...groups, resource,
    [timeline[0], timeline[1], timeline[2] + " A team with a task here that is not on the ticket yet joins it as Waiting.", timeline[3]]];
  initDialog(`Create charter · ${esc(t.id)}`, esc(t.title), wizard(steps), `confirmCharter(this,'${id}','${base.id}','')`, "Create charter");
  recalcTimeline(document.querySelector("#dialog .tltable tbody"));
  wizMarks(document.querySelector("#dialog .wiz"));
  if (!charterId) document.querySelector("#dialog footer .btn.primary").insertAdjacentHTML("beforebegin", `${draft ? `<small class="muted">Draft saved ${shortDate(draft.savedOn)} by ${esc(draft.savedBy)}</small>` : ""}<button type="button" class="btn" onclick="saveCharterDraft(this.form,'${id}','${base.id}')">Save draft</button>`);
}
// The ticket and finalized initialization behind a charter's version name, and the others it may also cover.
const baseOfVersion = (name) => { for (const t of [...db.actions, ...db.unplanned]) { const ini = (t.inits || []).find((x) => x.status === "Approved" && x.version && iniLabel(x) === name); if (ini) return { t, ini }; } return null; };
function charterCovers(form) {
  const box = form.querySelector(".coverlist");
  if (!box) return;
  const id = box.dataset.charter, c = db.charters.find((x) => x.id === id), name = form.version.value, hit = baseOfVersion(name);
  const keep = new Set([...box.querySelectorAll("input:checked")].map((x) => x.value).concat(box.dataset.ready ? [] : c?.coverIds || []));
  const list = hit ? charterOptions(hit.t, hit.ini.id, c) : [];
  box.dataset.ready = "1";
  box.innerHTML = list.length ? list.map((x) => `<label class="chk"><input type="checkbox" name="coverIds" value="${x.id}"${keep.has(x.id) ? " checked" : ""}> ${esc(iniLabel(x))}</label>`).join("") : `<span class="muted">${hit ? "No other finalized initialization on this ticket needs a charter." : "This version has no finalized initialization, so nothing to combine."}</span>`;
}
// Saves which initializations a charter covers; the version it names is the base.
function setCovers(c, ids = []) {
  for (const t of [...db.actions, ...db.unplanned]) for (const x of t.inits || []) if (x.charterId === c.id) delete x.charterId;
  const hit = baseOfVersion(c.version);
  delete c.coverIds;
  if (!hit) { c.covers = []; return; }
  const picked = ids.map((i) => iniOf(hit.t, i)).filter(Boolean);
  hit.ini.charterId = c.id; for (const x of picked) x.charterId = c.id;
  Object.assign(c, { ticket: hit.t.id, base: hit.ini.id, covers: picked.map(iniLabel), coverIds: picked.map((x) => x.id) });
}
// Choosing another base project reopens the dialog for it.
function charterBase(sel, id) { charterDialog(id, sel.value); }
function confirmCharter(form, id, baseId, charterId) {
  const t = findTicket(id), base = iniOf(t, baseId), picked = [...form.querySelectorAll("[name=cover]:checked")].map((x) => iniOf(t, x.value));
  let c = db.charters.find((x) => x.id === charterId);
  if (c) for (const x of (t.inits || [])) if (x.charterId === c.id && x.id !== base.id) delete x.charterId; // removed ones go back to "Required"
  if (!c) {
    const p = ensureProject(t, base);
    c = { id: newReference("charters"), version: iniLabel(base), pm: String(p.managers || "").split(",")[0].trim() || "To be assigned", target: t.target || "", status: "Draft", file: "", createdOn: today(), signs: {}, ticket: t.id, base: base.id };
    db.charters.push(c);
    base.charterId = c.id;
  }
  for (const x of [base, ...picked]) { const b = form.querySelector(`.cblock[data-ini="${x.id}"]`); if (b) { applyTeams(t, x, [...b.querySelectorAll("[name=cteam]:checked")].map((i) => i.value), c.id); applyTasks(t, x, b); } }
  // Create: the timeline names the teams. One not tied to a project yet joins for it; none is taken off.
  if (!charterId) {
    const lines = readTimeline(form, base.project), all = [base, ...picked];
    for (const x of all) {
      const mine = lines.filter((k) => k.project === x.project || (x === base && !all.some((y) => y.project === k.project))).map((k) => k.unit);
      const tied = Object.keys(TEAMS).filter((team) => teamTied(t, x, team)), add = mine.filter((team) => team !== "Development" && !tied.includes(team));
      if (add.length) applyTeams(t, x, [...new Set([...tied, ...add])], c.id);
    }
  }
  c.covers = picked.map(iniLabel); c.coverIds = picked.map((x) => x.id);
  // The template the PM reviewed: what was typed is kept, the rest stays filled in from the system.
  applyCharterTemplate(c, form);
  delete base.charterDraft;
  for (const x of picked) x.charterId = c.id;
  addHistory(id, charterId ? "PM changed the projects of a charter" : "PM created project charter", `${c.id} for ${[c.version, ...c.covers].join(", ")}`);
  document.getElementById("dialog").close();
  toast(charterId ? `${c.id} now covers ${plural(1 + c.covers.length, "project")}.` : `Charter ${c.id} created as a draft. Plan the SDLC in it, then submit it.`);
  ui.charter = c.id;
  logAdmin(`${charterId ? "Changed" : "Created"} charter ${c.id} from ${base.id}`, "charterdetail");
}
// Everything in one draft, read-only.
const allInits = () => [...db.actions, ...db.unplanned].flatMap((t) => (t.inits || []).map((ini) => ({ t, ini })));
// Tickets where a team that drafts project initialization (Development) has been picked up but has no draft yet.
// Waiting for the leader's draft: a whole ticket with no initialization, or each project card whose project none covers.
const awaitingDraft = () => [...db.actions, ...db.unplanned].filter((t) => t.status !== "On Hold").flatMap((t) => (t.assign || [])
  .filter((a) => TEAMS[a.team].init && WORKING.includes(a.status))
  .flatMap((a) => (perProject(a)
    ? a.crews.some((c) => WORKING.includes(c.status)) && !teamInits(t, a.team).length ? [{ t, a }] : []
    : !teamInits(t, a.team).length ? [{ t, a }] : [])));
function draftRows() {
  return awaitingDraft().map(({ t, a, project }) => [`<a class="link" onclick="traceReference('${t.id}')">${t.id}</a>${project ? `<small class="en">${esc(project)}</small>` : ""}`,
    `<span class="iwrap kh">${esc(t.title)}</span>${t.titleEn ? `<small class="en iwrap">${esc(t.titleEn)}</small>` : ""}`,
    t.priority ? prioChip(t.priority) : "—", esc(a.team), esc(crewText(a)) || '<span class="muted">—</span>', show("target", t.target, t),
    canDraftInit() ? `<a class="link" onclick="draftDialog('${t.id}','${esc(a.team)}'${project ? "," + esc(JSON.stringify(project)) : ""})">${savedInitDraft(t, a.team) ? "Continue draft" : "Draft"}</a>` : '<span class="muted">Waiting for the leader</span>']);
}
function initPage() {
  const all = allInits(), count = (st) => all.filter(({ ini }) => ini.status === st).length;
  // Tabs follow the flow for everyone; each role opens on its own step: the leader on drafts, the PM on finalizing.
  ui.tab.init ||= canDraftInit() && !allowed("initFinalize") ? "Waiting for draft" : "Waiting for PM";
  const [tab, bar] = tabs("init", ["Waiting for draft", "Waiting for PM", "Returned", "Finalized", "All"]);
  const summary = `<p class="muted tssum">${awaitingDraft().length} waiting for a draft · ${count("Submitted")} waiting for the PM · ${count("Returned")} returned · ${count("Approved")} finalized</p>`;
  if (tab === "Waiting for draft") return head("Project Initialization", "Development drafts scope, size, deliverables, related teams and tasks for each project. The PM finalizes them before development starts, and creates the charter where one is required.") + bar + summary +
    exportPanel("Waiting for a draft", `<p class="muted">Development has picked up these tickets but has not drafted their project initialization yet. Work cannot start until the PM finalizes it.</p>` + searchBox + sampleRows([["Ticket", "Title", "Priority", "Team", "Crew", "Target", ""], ...draftRows()], "Every picked-up ticket has a draft."));
  const want = { "Waiting for PM": "Submitted", Returned: "Returned", Finalized: "Approved" }[tab];
  const can = allowed("initFinalize");
  const rows = all.filter(({ ini }) => !want || ini.status === want).map(({ t, ini }) => {
    const link = (fn, text) => `<a class="link" onclick="${fn}('${t.id}','${ini.id}')">${text}</a>`;
    const acts = [link("viewInit", "View")];
    if (can && ini.status === "Submitted") acts.push(link("finalizeDialog", ini.finalizeDraft ? "Continue finalizing" : "Finalize"), link("returnDialog", "Return"));
    if (ini.status === "Returned" && canDraftInit()) acts.push(`<a class="link" onclick="draftDialog('${t.id}','${esc(ini.team)}')">Revise</a>`);
    if (can && ini.status === "Approved" && !ini.version) acts.push(link("versionDialog", "Set version"));
    else if (can && ini.status === "Approved" && ini.charter === "Required" && !ini.charterId) acts.push(link("createCharter", ini.charterDraft ? "Continue charter draft" : "Create charter"));
    const tasks = ini.tasks || [];
    return [`<a class="link" onclick="traceReference('${t.id}')">${t.id}</a><small class="en">${esc(ini.id)}</small>`,
      `<span class="iwrap">${esc(ini.project)}${knownProject(ini.project) ? "" : ' <small class="tag">new project</small>'}</span><small class="en">${esc(ini.version) || "Version not decided yet"}</small>`,
      `<span class="iwrap">${esc(ini.scope)}</span><small class="en iwrap">Deliverable: ${esc(ini.deliverable)}</small>`,
      esc(dimText(ini)),
      tasks.length ? `<span title="${esc(tasks.map((x) => `${TEAMS[x.unit]?.label || x.unit}: ${x.title}`).join("\n"))}">${plural(tasks.length, "task")}</span>` : "—",
      ini.charterId ? pill(ini.charterId, "green") : ini.charter === "Required" ? "Required" : '<span class="muted">Not required</span>',
      initPill(ini) + (ini.status === "Returned" && ini.note ? `<small class="en iwrap">${esc(ini.note)}</small>` : ""),
      rowLinks(ini.id, [...acts.slice(1, 2), acts[0], ...acts.slice(2)])]; // the step to take first, then View
  });
  return head("Project Initialization", "The Development leader drafts scope, size, deliverables, related teams and tasks for each project. The PM finalizes them before development starts, and creates the charter where one is required.") +
    bar + summary +
    exportPanel("Project initialization", searchBox + sampleRows([["Ticket", "Project and version", "Scope", "Timeline", "Tasks", "Charter", "Status", ""], ...rows], { "Waiting for PM": "Nothing is waiting for the PM.", Returned: "No draft is waiting for the team to revise.", Finalized: "Nothing finalized yet." }[tab] || "No project initialization yet."));
}

/* ---------- Trace: the whole journey of one ticket ---------- */
// The ticket's steps, left to right: Registered → Approval → Teams → Project initialization → Charter → Completed.
// All teams are one step ("2/9 done") so the strip stays readable even when every SDLC team is assigned.
function journey(item) {
  const assign = item.assign || [], inits = item.inits || [], request = item.decision !== undefined;
  const steps = [{ label: "Registered", state: "done", note: item.id }];
  // Approval: named for what is waiting until it has happened.
  const decided = [item.decidedBy || "Management", item.decisionOn && shortDate(item.decisionOn)].filter(Boolean).join(", ");
  if (request) steps.push(item.decision === "Approved" ? { label: "Approved", state: "done", note: decided }
    : item.decision === "Pending Director" ? { label: "Management decision", state: "active", note: "Waiting for the PM to record it" }
    : { label: item.decision, state: "stop", note: decided });
  else steps.push(item.status === "Draft" ? { label: "Management approval", state: "active", note: "Waiting for the PM to record it" } : { label: "Approved", state: "done", note: item.decisionOn ? decided : "By management" });
  const approved = steps[1].state === "done";
  // Teams
  const blocked = (a) => TEAMS[a.team].init && a.status === "Assigned" && (perProject(a) ? !a.crews.some((c) => projectInitReady(item, a.team, c.project)) : !initReady(item, a.team));
  const done = assign.filter((a) => a.status === "Done").length;
  const working = assign.filter((a) => WORKING.includes(a.status) && !blocked(a));
  const toPick = assign.filter((a) => a.status === "Open");
  const label = (list) => list.map((a) => TEAMS[a.team].label).join(", ");
  steps.push(!assign.length ? { label: "Teams", state: approved ? "active" : "todo", note: approved ? "Waiting for the PM to assign teams" : "After approval" }
    : done === assign.length ? { label: "Teams", state: "done", note: assign.length === 1 ? "Done" : `All ${assign.length} done` }
    : { label: "Teams", state: working.length || toPick.length ? "active" : "todo", note: [`${done}/${assign.length} done`, working.length && `${label(working)} working`, toPick.length && `${label(toPick)} to pick up`].filter(Boolean).join(", ") });
  // Project initialization and charter: only needed once Development is involved.
  const dev = assign.find((a) => TEAMS[a.team].init), waiting = inits.filter((x) => x.status !== "Approved").length;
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
// A browser cannot open P:\ paths, so Trace copies the path for pasting into File Explorer.
function copyPath(btn) {
  navigator.clipboard?.writeText(btn.dataset.path).then(() => { btn.textContent = "Copied"; setTimeout(() => (btn.textContent = "Copy path"), 1500); }, () => prompt("Copy this path:", btn.dataset.path));
}
function traceReference(id, fromForm = false) {
  const item = findTicket(id);
  if (!item) return;
  const request = item.decision !== undefined, steps = journey(item), now = steps.filter((x) => x.state === "active" || x.state === "stop");
  const chips = (text, cls = "") => String(text || "").split(",").map((x) => x.trim()).filter(Boolean).map((x) => `<span class="tag ${cls}${x.endsWith("(P)") ? " main" : ""}">${esc(x)}</span>`).join("");
  const owners = request ? `<div class="respline"><span>Requested by</span>${chips(item.requester) || "—"}<span>Responsible</span>${chips(item.bureau) || "—"}${item.dd ? `<span>Deputy Directors</span>${chips(item.dd, "dd")}` : ""}</div>` : "";
  const stamps = request ? show("decision", item.decision) + (item.decision === "Approved" ? " " + show("status", item.status) : "") : show("status", item.status);
  const stampsAll = stamps + (item.priority ? " " + prioChip(item.priority) : "");
  const date = (key) => show(key, item[key], item);
  const [vClass, vText] = variance(item);
  const timing = `<div class="timing"><span class="tl">Plan</span><span>${item.start || item.target ? `${date("start")} <span class="to">→</span> ${date("target")}` : '<span class="muted">Not set</span>'}</span>
    <span class="tl">Actual</span><span>${item.actualStart || item.actualFinish ? `${date("actualStart")} <span class="to">→</span> ${date("actualFinish")}` : '<span class="muted">Not started</span>'}</span>
    ${vText ? `<span></span><span class="variance ${vClass}">${vText}</span>` : ""}</div>`;
  const about = (request
    ? [["DT number", item.dt], ["Requested on", item.requestedOn && shortDate(item.requestedOn)], ["Reason", item.reason], ["Impact", item.impact], ["PM remark", item.remark], ["Projects", (item.projects || []).join(", ")]]
    : [["Expected outcome", item.outcome], ["PM remark", item.remark], ["Projects", (item.projects || []).join(", ")]]).filter(([, v]) => v);
  const hist = [...(item.history || [])].reverse(), assign = item.assign || [], inits = item.inits || [];
  const tasksOf = db.tasks.filter((k) => k.ticket === id), docsOf = db.documents.filter((d) => d.ticket === id);
  const dialog = document.getElementById("dialog");
  dialog.innerHTML = `<form class="recform" method="dialog"><header><div><h3>${esc(id)} · ${esc(item.title)} <span class="stamps">${stampsAll}</span></h3>${item.titleEn ? `<p class="entitle">${esc(item.titleEn)}</p>` : ""}<small>Search for ${esc(id)} in any list to find related records.</small></div><button type="button" class="x" aria-label="Close" onclick="this.closest('dialog').close()">×</button></header><div class="trace">
    <div class="nowat">${now.length ? "Now at: " + now.map((x) => `<b>${esc(x.label)}</b>, ${esc(x.note.charAt(0).toLowerCase() + x.note.slice(1))}`).join("; ") : `<b>Completed</b>${item.actualFinish ? " on " + shortDate(item.actualFinish) : ""}`}</div>
    ${owners}
    ${meetingLine(item) ? `<div class="meetline">${meetingLine(item)}</div>` : ""}
    <ol class="steps">${steps.map((x) => `<li class="${x.state}"><i></i><b>${esc(x.label)}</b><small>${esc(x.note)}</small></li>`).join("")}</ol>
    <h4>Timing</h4>${timing}
    ${about.length ? `<h4>About</h4><dl>${about.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl>` : ""}
    ${(item.refDocs || []).length ? `<h4>Reference documents <small class="muted">on the share drive</small></h4><ul class="pathlist">${item.refDocs.map((x) => `<li><span class="refhead">${refChip(x.type)} <b>${esc(x.title)}</b><span class="path">${esc(x.path).replace(/\\/g, "\\<wbr>")}</span></span><button type="button" class="btn small ghost" onclick="copyPath(this)" data-path="${esc(x.path)}">Copy path</button></li>`).join("")}</ul>` : ""}
    ${meetingsPanel(item)}
    <h4>Teams (${assign.length})</h4>${assign.length ? sampleRows([["Team", "State", "People"], ...assign.map((a) => [esc(a.team), teamTag(a), esc(peopleOf(a)) + (canEditPick(a, a.team) ? ` <a class="link" onclick="pickDialog('${id}','${esc(a.team)}',true)">Edit pick-up</a>` : "")])]) : '<p class="muted">No teams assigned yet.</p>'}
    ${tasksOf.length ? `<h4>Tasks (${tasksOf.length})</h4>${sampleRows([["Team", "Task", "Owner", "Due", "Status"], ...tasksOf.map((k) => [TEAMS[k.unit] ? TEAMS[k.unit].label : esc(k.unit), esc(k.title), esc(k.owner) || "—", show("due", k.due, k), show("status", k.status)])])}` : ""}
    ${docsOf.length ? `<h4>Documents (${docsOf.length})</h4>${sampleRows([["Team", "Document", "Last updated", "Status"], ...docsOf.map((d) => [TEAMS[d.unit] ? TEAMS[d.unit].label : esc(d.unit || "—"), `${esc(d.title || d.type)}${d.title ? ` <small class="muted">${esc(d.type)}</small>` : ""}`, d.updatedOn ? shortDate(d.updatedOn) : "—", show("status", d.status) + (d.collectedOn ? ` <small class="muted">${shortDate(d.collectedOn)}</small>` : "")])])}` : ""}
    ${inits.length ? `<h4>Project initialization (${inits.length})</h4>${sampleRows([["Project", "Version", "Scope", "Timeline", "Deliverable", "Related projects", "Charter", "Status"], ...inits.map((x) => [esc(x.project), esc(x.version) || "—", esc(x.scope), esc(dimText(x)), esc(x.deliverable), esc(relatedText(x)) || "—", esc(x.charterId || x.charter), initPill(x)])])}` : ""}
    <h4>Timeline <small class="muted">newest first</small></h4>${hist.length ? `<ul class="timeline">${hist.map((h) => `<li><small>${esc(h.at)}, ${esc(h.by)}</small><b>${esc(h.event)}</b>${h.detail ? `<span>${esc(h.detail)}</span>` : ""}${h.remark ? `<span class="hremark">Team remark: ${esc(h.remark)}</span>` : ""}</li>`).join("")}</ul>` : '<p class="muted">No events recorded yet for this item.</p>'}
    </div><footer>${fromForm ? '<button type="button" class="btn primary" onclick="backToForm()">Back to pick-up</button>' : '<button class="btn primary">Close</button>'}</footer></form>`;
  if (!dialog.open) dialog.showModal();
}

pages.projectinit = initPage;

/* ---------- Initiation & Planning → Assign Teams (user, 19 Dec 2026) ---------- */
// One place for who works on what: the PM ticks the teams of each approved ticket (Assign teams), and each team's chief
// picks up their part and chooses the crew (Pick up), or changes it later (Edit). Boards show only work already picked up.
const TEAM_KEYS = Object.keys(TEAMS);
const pickableBy = (a) => a.status === "Open" && canPick(a.team);
function assignCell(t, team) {
  const a = (t.assign || []).find((x) => x.team === team);
  if (!a) return '<span class="muted">—</span>';
  const who = peopleOf(a), act = pickableBy(a)
    ? `<button type="button" class="btn small primary" onclick="pickDialog('${t.id}','${esc(team)}')">Pick up</button>`
    : canEditPick(a, team) ? `<button type="button" class="btn small ghost" onclick="pickDialog('${t.id}','${esc(team)}',true)">Edit</button>` : "";
  const note = a.status === "Waiting" ? (byRequest(team) ? "Starts with an FQA request" : "Not started: the PM starts it") : STATE_NOTE[a.status] || a.status;
  return `<span class="tag ${stateClass(a.status)}" title="${esc(team)}: ${esc(note)}${who && who !== "—" ? " · " + esc(who) : ""}">${esc(a.status)}</span>${act ? `<div class="atact">${act}</div>` : ""}`;
}
// A ticket's project documents: its project charter when one is made, otherwise its project initialization (one per project).
function initDocLinks(t) {
  const seen = new Set();
  const links = (t.inits || []).flatMap((ini) => {
    const key = ini.charterId || ini.id;
    if (seen.has(key)) return [];
    seen.add(key);
    return ini.charterId
      ? [`<a class="link" onclick="openCharter('${esc(ini.charterId)}')" title="Open the project charter">Charter ${esc(ini.charterId)}</a>`]
      : [`<a class="link" onclick="viewInit('${t.id}','${esc(ini.id)}')" title="View the project initialization">Init ${esc(ini.id)}</a>`];
  });
  return links.length ? `<div class="atdocs">${links.join(" · ")}</div>` : "";
}
function assignPage() {
  const all = [...db.actions, ...db.unplanned].filter(isApproved);
  const toAssign = all.filter((t) => !(t.assign || []).length);
  // A chief sees their own teams waiting for pick-up; the PM and management see every team waiting for its chief.
  const chief = !!ROLE_TEAMS[role], waits = (a) => a.status === "Open" && (chief ? canPick(a.team) : true);
  const toPick = all.filter((t) => (t.assign || []).some(waits));
  const working = all.filter((t) => (t.assign || []).some((a) => a.status !== "Done") && (t.assign || []).length);
  const pm = canManage();
  ui.tab.assign ||= pm && toAssign.length ? "To assign" : "To pick up";
  const [tab, bar] = tabs("assign", ["To assign", "To pick up", "Working", "All"]);
  const list = { "To assign": toAssign, "To pick up": toPick, Working: working, All: all }[tab];
  const sum = `<p class="muted tssum">${toAssign.length} approved ticket${toAssign.length === 1 ? "" : "s"} with no team · ${toPick.length} waiting for ${chief ? "your" : "a chief's"} pick-up · ${working.length} with teams at work</p>`;
  const rows = list.sort((x, y) => prioRank(x.priority) - prioRank(y.priority)).map((t) => [
    `<a class="link" onclick="traceReference('${t.id}')">${t.id}</a><div class="atmeta">${prioChip(t.priority)}${t.id.startsWith("UP") ? '<small class="kind">Unplanned</small>' : ""}</div>${pm ? `<a class="link atassign" onclick="assignDialog('${t.id}')">${(t.assign || []).length ? "Change teams" : "Assign teams"}</a>` : ""}`,
    `<span class="kh" title="${esc(t.title)}">${esc(t.title)}</span>${t.titleEn ? `<small class="en" title="${esc(t.titleEn)}">${esc(t.titleEn)}</small>` : ""}${initDocLinks(t)}`,
    ...TEAM_KEYS.map((team) => assignCell(t, team)),
  ]);
  const empty = { "To assign": "Every approved ticket has its teams.", "To pick up": "Nothing is waiting for pick-up.", Working: "No team is working on a ticket.", All: "No approved tickets." }[tab];
  const hint = `<p class="muted">The PM ticks the teams for each approved ticket. A team marked <b>Open</b> waits for its chief: <b>Pick up</b> chooses the projects and who works on each, and the ticket then appears on that team's board. <b>Edit</b> changes the people later.${pm ? " <b>Assign teams</b> under a ticket ticks or starts its teams." : ""} QA is picked up only after the Deputy Director approves an FQA request.</p>`;
  return head("Assign Teams", "Which teams work on each approved ticket, and who in each team. The PM assigns the teams; each chief picks up their own.") + bar + sum +
    panel(tab, hint + `<div class="assigntable">${sampleRows([["Ticket", "Title", ...TEAM_KEYS.map((x) => `<span title="${esc(x)}">${TEAMS[x].label}</span>`)], ...rows], empty)}</div>`);
}
pages.assign = assignPage;

/* ---------- Add / edit one task from a team page ---------- */
// What, where, who, when. A BA task belongs to a card (Flow or UI/UX of its BA codes), which gives its
// project; BA work has no version. Other teams pick a project and version.
function taskForm(unit, id, draft) {
  const k = db.tasks.find((x) => x.id === id), v = draft || { ...(k || { assignedOn: today(), status: "Not Started" }) };
  if (k ? !canEditTask(k) : !canAssignTasks(unit)) return alert(k ? TASK_LOCKED : "Only the team leader or the chief adds tasks and assigns their owners.");
  const team = TEAMS[unit], byCode = !!team.codes;
  // Tickets this team has picked up, plus the one the task is already on.
  const tickets = [...db.actions, ...db.unplanned].filter((t) => (t.assign || []).some((a) => a.team === unit && !["Open", "Waiting"].includes(a.status)) || t.id === v.ticket);
  const t = v.ticket && findTicket(v.ticket), a = t && (t.assign || []).find((x) => x.team === unit);
  if (a && codeCrews(a)) ensureStreams(a);
  const cards = a && codeCrews(a) ? a.streams : [];
  if (cards.length && !cards.some((s) => s.key === v.stream)) v.stream = (k && cards.find((s) => inStream(k, s, a))?.key) || cards[0].key;
  const card = cards.find((s) => s.key === v.stream);
  const cardProject = card ? card.codes.map((c) => a.codes.find((x) => x.code === c)?.project).filter(Boolean).join(", ") : "";
  const crew = card ? a.codes.filter((x) => card.codes.includes(x.code)).flatMap((x) => [x.leader, x.colead, ...(x.members || [])]) : a ? crewOf(a) : [];
  const people = [...new Set([...crew, ...staffOf(unit).map((o) => o.name)])].filter(Boolean);
  const opt = (list, cur, blank) => `${blank !== undefined ? `<option value="">${blank}</option>` : ""}${list.map(([val, text]) => `<option value="${esc(val)}" ${val === cur ? "selected" : ""}>${esc(text)}</option>`).join("")}`;
  const field = (label, control, need, wide) => `<div class="field${wide ? " wide" : ""}"><label>${label}${need ? ' <b class="req">*</b>' : ' <em>optional</em>'}</label>${control}</div>`;
  const refresh = `onchange="taskForm('${esc(unit)}','${id}',taskDraft(this.form))"`;
  const dialog = document.getElementById("dialog");
  dialog.innerHTML = `<form class="recform taskform" onsubmit="saveTaskForm(event,'${esc(unit)}','${id}')"><header><div><h3>${k ? "Edit" : "Add"} task</h3><small>${k ? esc(k.id) + " · " : ""}${esc(unit)} · <b class="req">*</b> required</small></div><button type="button" class="x" aria-label="Close" onclick="this.closest('dialog').close()">×</button></header>
    <div class="formgrid">
      <h4 class="fgroup">Where</h4>
      ${field("Ticket", `<select name="ticket" ${refresh}>${opt(tickets.map((x) => [x.id, `${x.id} · ${x.titleEn || x.title}`]), v.ticket, "No ticket")}</select>`, false, !cards.length)}
      ${cards.length ? field("Card", `<select name="stream" ${refresh}>${opt(cards.map((s) => [s.key, `${streamName(s)}${s.codes.length > 1 ? " (shared)" : ""} · ${s.status}`]), v.stream)}</select><small class="muted">Project: ${esc(cardProject)}</small>`, true) : ""}
      ${cards.length ? "" : field("Project", `<select name="project">${opt(db.projects.map((p) => [p.name, p.name]), v.project, "—")}</select>`, false, byCode)}
      ${byCode ? "" : field("Version", `<select name="version">${opt(versionNames().map((x) => [x, x]), v.version, "—")}</select>`, false)}
      <h4 class="fgroup">What</h4>
      ${field("Task", `<input name="title" value="${esc(v.title || "")}" required>`, true, true)}
      ${field("Label", `<div class="lpicks">${labelBoxes(unit, "label", String(v.label || "").split(", ")) || '<span class="muted">This team has no labels yet.</span>'}</div>`, false, true)}
      <h4 class="fgroup">Who</h4>
      ${field("Owner(s)", canAssignTasks(unit) ? ownerPop("owner", people, ownersOf(v)) : `<input value="${esc(v.owner || "")}" disabled title="Only the leader or the chief assigns owners"><input type="hidden" name="owner" value="${esc(v.owner || "")}">`, false)}
      ${field("Status", `<select name="status">${opt(TASK_STATUS.map((x) => [x, x]), v.status)}</select>`, true)}
      <h4 class="fgroup">When</h4>
      ${field("Assign date", `<input type="date" name="assignedOn" value="${v.assignedOn || ""}">`, false)}
      ${field("Due date", `<input type="date" name="due" value="${v.due || ""}">`, false)}
      ${k ? field("Start date", `<input type="date" name="start" value="${v.start || ""}">`, false) + field("Finished", `<input type="date" name="finishedOn" value="${v.finishedOn || ""}">`, false) : ""}
    </div><footer><button type="button" class="btn" onclick="this.closest('dialog').close()">Cancel</button><button class="btn primary">${k ? "Save" : "Add task"}</button></footer></form>`;
  if (!dialog.open) dialog.showModal();
}
// What the form holds right now, so changing the ticket or card can redraw it without losing anything.
function taskDraft(form) {
  const f = new FormData(form), one = (n) => (f.get(n) ?? "").toString().trim();
  return { title: one("title"), label: f.getAll("label").join(", "), ticket: one("ticket"), stream: one("stream"), project: one("project"), version: one("version"),
    owner: f.getAll("owner").join(", "), assignedOn: one("assignedOn"), due: one("due"), status: one("status"), start: one("start"), finishedOn: one("finishedOn") };
}
function saveTaskForm(event, unit, id) {
  event.preventDefault();
  const v = taskDraft(event.target), k = db.tasks.find((x) => x.id === id), old = k ? k.status : "";
  if (!v.title) return alert("Give the task a name.");
  if ((!k || (k.owner || "") !== v.owner) && !canAssignTasks(unit)) return alert("Only the team leader or the chief assigns owners.");
  if (v.assignedOn && v.due && v.due < v.assignedOn) return alert("The due date cannot be before the assign date.");
  if (v.start && v.due && v.due < v.start) return alert("The due date cannot be before the start date.");
  if (v.finishedOn && v.status !== "Done") return alert("Only a Done task has a finished date. Set the status to Done, or clear the finished date.");
  const t = v.ticket && findTicket(v.ticket), a = t && (t.assign || []).find((x) => x.team === unit), card = a && v.stream && workOf(a, v.stream);
  const rec = { title: v.title, label: v.label, ticket: v.ticket, owner: v.owner, assignedOn: v.assignedOn, due: v.due, status: v.status, unit };
  if (card && card.codes) Object.assign(rec, { code: card.codes.join(", "), stream: card.key, project: card.codes.map((c) => a.codes.find((x) => x.code === c)?.project).filter(Boolean).join(", "), version: "" });
  else Object.assign(rec, { code: "", stream: "", project: v.project, version: TEAMS[unit].codes ? "" : v.version });
  if (k) Object.assign(rec, { start: v.start, finishedOn: v.finishedOn });
  const task = k ? Object.assign(k, rec) : (db.tasks.push({ id: newReference("tasks"), start: "", finishedOn: "", ...rec }), db.tasks.at(-1));
  if (!k && t) addHistory(t.id, `${unit}${card && card.codes ? " " + streamName(card) : ""}: task added`, `${task.id} ${task.title}`);
  if ((old || "Not Started") !== task.status) taskStatusChanged(task, old || "Not Started"); else stampTask(task);
  document.getElementById("dialog").close();
  if (!k) toast(`Reference code ${task.id} generated.`);
  logAdmin(`Saved task ${task.id}`, currentPage);
}

// Work out each BA code's status from its Flow / UI/UX cards when the page loads.
for (const t of [...db.actions, ...db.unplanned]) (t.assign || []).forEach(syncCodes);
