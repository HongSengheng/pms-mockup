// My Turn: every step where it is the selected role's turn to act, oldest and most urgent first.
// The PM sees what to record, finalize, review, approve, start or close; other roles see their own turns.
// The administrator sees every role's turns. The Dashboard shows the first few; the menu shows the count.

// When something started waiting: ISO dates as they are; history times like "9 Dec 2026, 10:00" are parsed.
const isoOf = (s) => {
  if (!s) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const d = new Date(String(s).replace(",", ""));
  return isNaN(d) ? "" : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const daysSince = (iso) => (iso ? Math.max(0, Math.round((Date.parse(today()) - Date.parse(iso)) / 864e5)) : null);
// The last history line of a ticket that mentions this team (assigned, picked up, sent for review...).
const lastEventOf = (t, team) => isoOf([...(t.history || [])].reverse().find((h) => h.event.includes(team))?.at) || registeredOn(t);
const registeredOn = (t) => isoOf((t.history || []).find((h) => h.event === "Registered")?.at) || t.requestedOn || "";
const ticketPage = (t) => (t.id.startsWith("AP") ? "action" : "unplanned");

const TURN_GROUPS = ["Decisions", "Tickets & teams", "Initialization & charters", "Requests", "Meetings", "Timesheets", "Follow-up"];

// Each turn: { group, roles, ref, what, state, since, prio, label, open }. Only the turns of the current role are kept.
function myTurnItems() {
  const items = [];
  const add = (group, roles, ref, what, state, since, label, open, prio = "") => {
    if (role !== "admin" && !roles.includes(role)) return;
    // The ticket the turn is about, shown under the step in Khmer and English.
    const linked = db.tasks.find((k) => k.id === ref) || db.qaRequests.find((k) => k.id === ref) || db.dbRequests.find((k) => k.id === ref);
    const ticket = findTicket(ref) || findTicket(linked?.ticket || "");
    items.push({ group, ref, what, state, since: isoOf(since), label, open, ticket, prio: prio || ticket?.priority || "" });
  };
  const tickets = [...db.actions, ...db.unplanned];

  /* Decisions: management decides, the PM records it */
  if (allowed("decide")) {
    db.actions.filter((a) => a.status === "Draft").forEach((a) => add("Decisions", ["pm", ...DIRECTOR_ROLES], a.id, "Record management's approval of this action", show("status", a.status), registeredOn(a), "Record decision", `decideDialog('actions','${a.id}')`));
    db.unplanned.filter((u) => /Pending Director|Deferred/.test(u.decision)).forEach((u) => add("Decisions", ["pm", ...DIRECTOR_ROLES], u.id, u.decision === "Deferred" ? "Record the new decision when management decides" : "Record management's decision on this request", show("decision", u.decision), u.decision === "Deferred" ? u.decisionOn : u.requestedOn || registeredOn(u), "Record decision", `decideDialog('unplanned','${u.id}')`));
    for (const r of db.qaRequests) if (r.step === "closed" && !r.keptAsTest && prodStage(r))
      add("Decisions", ["pm", ...DIRECTOR_ROLES], r.id, `${isBeta(r) ? `Beta of ${esc(r.version)}: record the ${prodStage(r).label.replace(/^(?!UAT)./, (c) => c.toLowerCase())}, or keep it as a test build` : `Record the ${prodStage(r).label.replace(/^(?!UAT)./, (c) => c.toLowerCase())} for the production release of ${esc(r.version)}`} (after ${esc(r.report?.id || "the RQA05")})`, status("Pending Approval"), r.report?.on, "Open", `openQaRequest('${r.id}')`);
  }
  // Charters: the PM records the Deputy Director's and the Director's signatures (the PM's own is under Initialization & charters).
  for (const c of db.charters) { const n = nextSigner(c); if (n && n.key !== "pm" && canSign(c)) add("Decisions", n.key === "deputy" ? ["pm", "deputy"] : ["pm", "director"], c.id, `Record the ${n.label}'s signature on the charter for ${esc(c.version)}`, show("status", c.status), Object.values(signsOf(c)).map((g) => g.on).sort().pop(), "Record signature", `openCharter('${c.id}')`); }
  // Sign-off: the PM signs once every ticket is Completed; the PM then records the Deputy Director's and the Director's signatures.
  for (const so of db.signoffs) {
    const n = nextSigner(so);
    if (!n || !canSign(so)) continue;
    if (n.key === "pm") { if (!signoffCheck(so).notDone.length) add("Decisions", ["pm"], so.id, so.status === "Returned" ? `Revise and sign again: returned by the ${esc(so.returned?.by || "management")} (${esc(so.returned?.reason || "")})` : `Review and sign the sign-off of ${esc(so.version)}`, show("status", so.status), so.status === "Returned" ? so.returned?.on : "", "Review", `openSignoff('${so.id}')`); }
    else add("Decisions", n.key === "deputy" ? ["pm", "deputy"] : ["pm", "director"], so.id, `Record the ${n.label}'s signature on ${esc(so.version)}`, show("status", so.status), Object.values(signsOf(so)).map((g) => g.on).sort().pop(), "Record signature", `openSignoff('${so.id}')`);
  }

  /* Tickets & teams */
  for (const t of tickets) {
    const page = ticketPage(t), assign = t.assign || [];
    if (canManage() && isApproved(t) && !["Completed", "On Hold"].includes(t.status)) {
      if (!assign.length) add("Tickets & teams", PM_ROLES, t.id, "Assign SDLC teams", show("status", t.decision || t.status), t.decisionOn || registeredOn(t), "Assign teams", `assignDialog('${t.id}')`);
      const waiting = assign.filter((a) => a.status === "Waiting" && !byRequest(a.team)); // QA starts with an FQA request, not by the PM
      if (waiting.length) add("Tickets & teams", PM_ROLES, t.id, `Decide when to start ${waiting.map((a) => esc(a.team)).join(", ")}`, `${waiting.length} waiting`, lastEventOf(t, waiting[0].team), "Start teams", `assignDialog('${t.id}')`);
      if (assign.length && assign.every((a) => a.status === "Done") && t.status !== "Completed") add("Tickets & teams", PM_ROLES, t.id, "Every team is done: close the ticket", `${assign.length} of ${assign.length} done`, assign.map((a) => a.doneOn || "").sort().pop(), "Close ticket", `quickSet('${page === "action" ? "actions" : "unplanned"}','${t.id}','status','Completed')`);
    }
    if (t.status === "On Hold") continue; // paused: no team work is due until it restarts
    for (const a of assign) {
      const team = TEAMS[a.team], since = lastEventOf(t, a.team);
      if (a.status === "Open" && canPick(a.team)) add("Tickets & teams", [chiefOf(a.team)], t.id, `Pick up for ${esc(a.team)} and choose the crew`, `<span class="tag st-Open">Open</span>`, since, "Pick up", `pickDialog('${t.id}','${esc(a.team)}')`);
      // A team picked up for several projects: one turn per project card.
      if (perProject(a)) syncCrews(a);
      const cards = perProject(a) && !["Open", "Waiting"].includes(a.status) ? a.crews.map((c) => ({ s: c.status, arg: `,'${esc(c.key)}'`, on: ` on ${esc(crewName(c))}`, ready: !team.init || projectInitReady(t, a.team, c.project) })) : [{ s: a.status, arg: "", on: "", ready: !team.init || initReady(t, a.team) }];
      for (const { s, arg, on, ready } of cards) {
        if (s === "Assigned" && !team.codes && ready && canWork(a.team))
          add("Tickets & teams", [leaderOf(a.team), memberOf(a.team)], t.id, `Start the ${esc(a.team)} work${on}`, status("Assigned"), since, "Start work", `advance('${t.id}','${esc(a.team)}','begin'${arg})`);
        if (s === "In Review" && team.review && canReview(a.team))
          add("Tickets & teams", [leaderOf(a.team), chiefOf(a.team)], t.id, `Complete the ${esc(a.team)} review${on}`, status("In Review"), since, "Complete review", `completeReview('${t.id}','${esc(a.team)}'${arg})`);
      }
      if (a.status === "In Review" && team.demo && canWork(a.team)) add("Tickets & teams", [leaderOf(a.team), memberOf(a.team), chiefOf(a.team)], t.id, "Finish the users' review: revise, print, mark done", status("In Review"), since, "Open", `go('ba')`);
    }
  }

  /* Initialization & charters */
  if (canDraftInit()) for (const { t, a, project } of awaitingDraft()) add("Initialization & charters", ["devlead"], t.id, savedInitDraft(t, a.team) ? "Finish the project initialization draft" : `Draft project initialization${project ? ` for ${esc(project)}` : ""}`, savedInitDraft(t, a.team) ? pill("Draft saved") : status(a.status), lastEventOf(t, a.team), savedInitDraft(t, a.team) ? "Continue" : "Draft", `draftDialog('${t.id}','${esc(a.team)}'${project ? "," + esc(JSON.stringify(project)) : ""})`);
  for (const { t, ini } of allInits()) {
    const what = `${esc(ini.id)}: ${esc(ini.project)} ${esc(ini.version || "")}`;
    if (ini.status === "Submitted" && allowed("initFinalize")) add("Initialization & charters", ["pm"], t.id, `${ini.finalizeDraft ? "Finish finalizing" : "Finalize"} project initialization ${what}`, ini.finalizeDraft ? pill("Draft saved") : status("Submitted"), ini.submittedOn, ini.finalizeDraft ? "Continue" : "Finalize", `finalizeDialog('${t.id}','${ini.id}')`);
    if (ini.status === "Returned" && canDraftInit()) add("Initialization & charters", ["devlead"], t.id, `Revise returned initialization ${what}: ${esc(ini.note || "")}`, status("Returned"), ini.returnedOn, "Revise", `draftDialog('${t.id}','${esc(ini.team)}')`);
    if (ini.status === "Approved" && allowed("initFinalize")) {
      if (!ini.version) add("Initialization & charters", ["pm"], t.id, `Set the version for ${what}`, status("Finalized"), ini.finalizedOn, "Set version", `versionDialog('${t.id}','${ini.id}')`);
      else if (ini.charter === "Required" && !ini.charterId && !(t.inits || []).some((x) => x.charterDraft?.coverIds?.includes(ini.id))) add("Initialization & charters", ["pm"], t.id, ini.charterDraft ? `Finish the charter draft for ${what}` : `Create the charter for ${what}`, ini.charterDraft ? pill("Draft saved", "amber") : status("Finalized"), ini.charterDraft?.savedOn || ini.finalizedOn, ini.charterDraft ? "Continue" : "Create charter", `createCharter('${t.id}','${ini.id}')`);
    }
  }
  db.charters.filter(needsResign).forEach((c) => add("Initialization & charters", ["pm"], c.id, `Sign the changes to the approved charter for ${esc(c.version)} again: ${esc(charterChanges(c).join("; "))}`, pill("Changed · sign again", "amber"), c.decisionOn, "Open", `openCharter('${c.id}')`));
  if (allowed("projects")) db.charters.filter((c) => /Draft|Returned/.test(c.status)).forEach((c) => add("Initialization & charters", PM_ROLES, c.id, c.status === "Draft" ? `Finish the charter and delivery plan for ${esc(c.version)}, then sign it as PM` : `Revise the charter for ${esc(c.version)} and sign again: returned by the ${esc(c.returned?.by || "management")} (${esc(c.returned?.reason || c.decisionNote || "")})`, show("status", c.status), /Returned/.test(c.status) ? c.returned?.on || c.decisionOn : c.createdOn, "Open", `openCharter('${c.id}')`));

  /* Requests: FQA03 / FQA04 and DBR001 */
  // A request being signed: the signer whose turn it is (a deputy chief only for the bureaus they manage).
  const signTurn = (r, what) => {
    const s = stepOf(r);
    if (s && canSignStep(s)) add("Requests", stepRoles(s), r.id, `${s.key === "recv" ? (s.approve ? "Review (approve or reject)" : "Receive") : s.agree ? "Agree or disagree on" : s.key === "pm" ? (r.qaRejected ? "Rejected by the QA Leader: send back to QA or return to Development:" : "Review (approve or reject)") : s.approve ? "Approve or reject" : "Confirm"} ${what}`, pill(signWait(s), "amber"), Object.values(r.confirms || {}).map((c) => c.on).sort().at(-1) || r.requestedOn, s.key === "recv" ? "Receive" : s.agree || s.approve ? "Decide" : "Confirm", isQaForm(r) ? `openQaRequest('${r.id}')` : `reqSignDialog('${r.id}')`, r.priority === "Emergency" ? "Critical" : r.priority === "Urgent" ? "High" : "");
  };
  for (const r of db.qaRequests) {
    if (r.step === "confirm") { signTurn(r, `${r.form} ${isBeta(r) ? betaName(r) + " " : ""}for ${esc(r.version)}`); continue; }
    const turn = QA_TURN[r.step];
    if (turn && r.step !== "closed") add("Requests", [turn[0], ...({ qalead: ["qachief"], deploy: ["deplead"], devlead: ["draft", "returned"].includes(r.step) ? ["devmember"] : [] }[turn[0]] || [])], r.id, `${turn[1]} for ${esc(r.version)}${isBeta(r) ? " (beta)" : ""}`, status(QA_STAGE[r.step]), isoOf(r.log[0]?.[0]), "Open", `openQaRequest('${r.id}')`);
    if (["approved", "deploying", "released"].includes(r.step) && !r.approvalDoc && allowed("decide")) add("Requests", ["pm"], r.id, `Attach the official approval document for ${esc(r.version)}`, status(QA_STAGE[r.step]), r.decision?.on, "Open", `openQaRequest('${r.id}')`);
  }
  for (const r of db.dbRequests) {
    signTurn(r, `DB request: ${esc(r.type.toLowerCase())} on ${esc(r.env)}, ${esc(r.details)}`);
    if (r.status === "Assigned" && canDbWork() && (role !== "dbmember" || actingAs() === r.officer)) add("Requests", ["dbmember", "dblead", "dbchief"], r.id, `${esc(r.details)} (${esc(r.officer)})`, `Due ${shortDate(r.due)}`, r.assignedOn, "Record result", `dbDoneDialog('${r.id}')`);
    if (r.status === "Returned" && canRequest() && isRequester()) add("Requests", ["devlead", "devmember"], r.id, `Revise returned DB request: ${esc(r.reason)}`, pill("Returned", "amber"), r.returnedOn, "Revise", `requestDialog('DBR001','${r.id}')`);
  }

  /* Meetings: the next meeting with the requester, and a reminder to record it */
  for (const t of [...db.actions, ...db.unplanned]) {
    const last = lastMeeting(t);
    // The day before and on the day; once the date has passed with no newer meeting, ask for its record.
    if (last?.next && last.next >= today() && Date.parse(last.next) - Date.parse(today()) <= 864e5)
      add("Meetings", PM_ROLES, t.id, `Meeting with the requester ${last.next === today() ? "today" : "tomorrow"}: ${esc(t.titleEn || t.title)}`, pill(last.next === today() ? "Today" : "Tomorrow", "amber"), last.on, "Open", `traceReference('${t.id}')`);
    if (last?.next && last.next < today() && t.status !== "Completed")
      add("Meetings", PM_ROLES, t.id, `Record the meeting of ${shortDate(last.next)} with the requester, or set a new date: ${esc(t.titleEn || t.title)}`, pill("Not recorded", "amber"), last.next, "Record", `meetingDialog('${t.id}')`);
  }

  /* Timesheets: the chief reviews, the PM approves, the officer fixes a returned one */
  const sheet = (roles, verb, s, since, label) => add("Timesheets", roles, s.id, `${verb} ${esc(s.officer)}'s timesheet (week of ${weekLabel(s.week)}, ${hoursText(sheetTotal(s))})`, status(s.status), since, label, `sheetDialog('${esc(s.officer)}','${s.week}')`);
  db.timesheets.filter((s) => s.status === "In Review" && canReviewFor(s.officer)).forEach((s) => sheet(CHIEF_ROLES, "Review", s, s.submittedOn, "Review"));
  db.timesheets.filter((s) => s.status === "Reviewed" && canApproveSheets()).forEach((s) => sheet(["pm"], "Approve", s, s.reviewedOn, "Approve"));
  db.timesheets.filter((s) => s.status === "Returned").forEach((s) => sheet([pmsRoleOf(officers.find((o) => o.name === s.officer) || {})], `Fix (${esc(s.reason)})`, s, s.returnedOn, "Fix"));

  /* Follow-up: sign-offs to prepare, documents to collect, risks, overdue tasks */
  if (allowed("projects")) for (const v of db.versions) {
    const name = vName(v), released = db.qaRequests.some((r) => r.version === name && r.step === "released" && !isBeta(r));
    const ts = ticketsFor("", name), ticketsDone = ts.length && ts.every((t) => t.status === "Completed");
    if ((released || ticketsDone) && !db.signoffs.some((s) => s.version === name)) add("Follow-up", PM_ROLES, v.id, `Prepare the sign-off for ${esc(name)}`, ticketsDone ? `${ts.length} ticket${ts.length > 1 ? "s" : ""} completed` : status("Released"), "", "Prepare sign-off", `prepareSignoff('${esc(name)}')`);
  }
  // FQA03 approved by the QA Leader with required documents still missing: the PM collects them (Document Tracking → Required for FQA).
  for (const r of db.qaRequests.filter((x) => qaDocsDue(x) && !["released", "failed"].includes(x.step) && !x.keptAsTest)) {
    const tickets = [...new Set([r.ticket, ...versionTickets(r.version)])], miss = (r.requiredDocs || []).filter((d) => fqaDocState(r.version, d, tickets).state === "Missing");
    if (miss.length) add("Follow-up", PM_ROLES, r.id, `Collect ${miss.length} missing document${miss.length === 1 ? "" : "s"} for ${esc(r.version)}: ${esc(miss.join(", "))}`, pill("Missing", "red"), r.confirms.recv.on, "Open list", `ui.tab.docs='Required for FQA';ui.fqaDocs={project:${esc(JSON.stringify(versionNamed(r.version)?.project || ""))},state:'Not ready',open:true};go('documents')`);
  }
  db.documents.filter((d) => d.status === "Missing").forEach((d) => add("Follow-up", PM_ROLES, d.id, `Collect ${esc(d.title || d.type)} (${esc(d.code || d.version || d.ticket || "—")})`, show("status", d.status), d.updatedOn, "Open", "go('documents')"));
  db.risks.filter((r) => r.status === "Open" && r.severity === "High").forEach((r) => add("Follow-up", ["pm", ...DIRECTOR_ROLES], r.id, `Resolve risk: ${esc(r.title)}`, show("severity", r.severity), "", "Open", `openVersion('${versionId(r.version)}')`));
  db.tasks.filter(isOverdue).forEach((t) => add("Follow-up", ["pm", "coord", leaderOf(t.unit), memberOf(t.unit), chiefOf(t.unit)], t.id, `Overdue task: ${esc(t.title)} (${esc(t.owner)})`, show("due", t.due, t), t.due, "Open", `go('${unitPage(t.unit)}')`));

  // Most urgent first: priority, then the newest (items without a date last).
  return items.sort((x, y) => prioRank(x.prio) - prioRank(y.prio) || (y.since || "").localeCompare(x.since || ""));
}

const waitText = (iso) => {
  const d = daysSince(iso);
  if (d === null) return '<span class="muted">—</span>';
  return `${shortDate(iso)}<small class="en ${d >= 7 ? "late" : ""}">${d === 0 ? "today" : d === 1 ? "1 day" : d + " days"}</small>`;
};
const turnRows = (list) => list.map((x) => [
  `<b>${esc(x.ref)}</b>`,
  `<span class="iwrap">${x.what}</span>${x.prio ? " " + prioChip(x.prio) : ""}` +
    (x.ticket ? `<span class="turnticket"><span class="kh">${esc(x.ticket.title)}</span>${x.ticket.titleEn ? `<small class="en">${esc(x.ticket.titleEn)}</small>` : ""}</span>` : ""),
  x.state,
  waitText(x.since),
  `<button class="btn ${/Record|Finalize|Approve|Assign|Review|Pick|Start|Close|Create|Set|Draft|Prepare/.test(x.label) ? "primary" : ""}" onclick="${x.open}">${x.label}</button>`,
]);

// The menu page: tabs per kind of turn, each with its count.
pages.myturn = () => {
  const items = myTurnItems();
  const groups = TURN_GROUPS.filter((g) => items.some((x) => x.group === g));
  const label = (g) => `${g} (${items.filter((x) => x.group === g).length})`;
  const [tab, bar] = tabs("myturn", [`All (${items.length})`, ...groups.map(label)]);
  const shown = tab.startsWith("All") ? items : items.filter((x) => label(x.group) === tab);
  const old = items.filter((x) => daysSince(x.since) >= 7).length;
  return head("Work Package", `Everything waiting for you as ${ROLES[role]}: most urgent first, then the newest. Each button does the step.`) +
    `<div class="cards">${metric("Waiting for you", items.length, "Across every menu")}${metric("Waiting 7 days or more", old, old ? "Act on these first" : "None")}${metric("Decisions to record", items.filter((x) => x.group === "Decisions").length, "Management decides, you record")}${metric("Your role", ROLES[role], "Change at the top right")}</div>` +
    bar + exportPanel(tab.replace(/ \(\d+\)$/, ""), searchBox + (shown.length ? `<div class="wrapcells">${sampleRows([["Reference", "What to do", "Status", "Waiting since", ""], ...turnRows(shown)])}</div>` : `<div class="empty">Nothing is waiting for you. Switch role at the top right to see another officer's turns.</div>`));
};

// The count beside "Work Package" in the menu, refreshed on every page change.
function refreshTurnCount() {
  const b = document.querySelector('.nav button[data-page="myturn"] .navcount');
  if (!b) return;
  const n = myTurnItems().length;
  b.textContent = n;
  b.hidden = !n;
}
