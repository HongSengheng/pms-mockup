/* ---------- Weekly timesheets: one sheet per officer per week, filled in from their tasks ---------- */
// Officers complained about typing hours by hand, so a sheet starts filled: its rows are the officer's tasks
// that were active that week, and "Fill suggested hours" shares 8 hours a day across them. The officer
// corrects the numbers and submits. Two people sign it off: the bureau chief reviews it (In Review → Reviewed),
// then the PM approves it (Reviewed → Approved). Either can return it to the officer with a reason.
// A sheet: { id, officer, week (its Monday), status: Draft | In Review | Reviewed | Approved | Returned,
//            rows: [{ task, label, hours: [Mon..Fri] }], note, reason,
//            submittedOn, reviewedBy, reviewedOn, approvedBy, approvedOn, returnedBy, returnedOn }
const OTHER_ROW = "Other (meetings, admin, training)";
const SHEET_STEPS = ["In Review", "Reviewed", "Approved"]; // after submission; Returned sends it back to the officer
const signed = { reviewedBy: "Bureau Chief", reviewedOn: "2026-12-07", approvedBy: "Project Manager", approvedOn: "2026-12-08" };
db.timesheets ||= [
  { id: "TS-001", officer: "Officer B", week: "2026-11-30", status: "Approved", submittedOn: "2026-12-04", ...signed, note: "", reason: "",
    rows: [{ task: "TSK-012", hours: [6, 6, 7, 6, 5] }, { task: "", label: OTHER_ROW, hours: [2, 2, 1, 2, 2] }] },
  { id: "TS-002", officer: "Officer D", week: "2026-11-30", status: "Approved", submittedOn: "2026-12-04", ...signed, note: "", reason: "",
    rows: [{ task: "TSK-012", hours: [8, 8, 8, 8, 6] }, { task: "", label: OTHER_ROW, hours: [0, 0, 0, 0, 2] }] },
  { id: "TS-005", officer: "Officer A", week: "2026-11-30", status: "Reviewed", submittedOn: "2026-12-04", reviewedBy: "Bureau Chief", reviewedOn: "2026-12-07", note: "", reason: "",
    rows: [{ task: "TSK-001", hours: [5, 5, 6, 6, 6] }, { task: "TSK-002", hours: [3, 3, 2, 2, 2] }, { task: "", label: OTHER_ROW, hours: [0, 0, 0, 0, 0] }] },
  { id: "TS-003", officer: "Officer B", week: "2026-12-07", status: "In Review", submittedOn: "2026-12-11", note: "Monday: BA weekly planning and the HomeTax kick-off meeting.", reason: "",
    rows: [{ task: "TSK-007", hours: [0, 7, 7, 6, 7] }, { task: "", label: OTHER_ROW, hours: [8, 1, 1, 2, 1] }] },
  { id: "TS-004", officer: "Officer D", week: "2026-12-07", status: "Returned", submittedOn: "2026-12-11", returnedBy: "Bureau Chief", returnedOn: "2026-12-12", note: "", reason: "Monday has 8 hours under Other. Please say in the note what they were.",
    rows: [{ task: "TSK-007", hours: [0, 8, 0, 2, 4] }, { task: "TSK-013", hours: [0, 0, 8, 6, 4] }, { task: "", label: OTHER_ROW, hours: [8, 0, 0, 0, 0] }] },
  // Human Resource System v1.0.0: the hours behind its sign-off's SDLC weights.
  ...[["TS-006", "Officer B", "2026-10-05", "TSK-004", [7, 7, 6, 7, 6]], ["TS-007", "Officer C", "2026-10-19", "TSK-019", [8, 7, 8, 7, 6]], ["TS-008", "Officer C", "2026-10-26", "TSK-019", [6, 6, 5, 4, 3]],
    ["TS-009", "Officer H", "2026-11-23", "TSK-024", [4, 6, 6, 0, 0]], ["TS-010", "QA Tester A", "2026-11-30", "TSK-020", [7, 7, 7, 6, 6]], ["TS-011", "QA Tester B", "2026-12-07", "TSK-021", [6, 6, 5, 6, 4]],
    ["TS-012", "Officer E", "2026-11-30", "TSK-028", [5, 5, 4, 4, 3]], ["TS-013", "Officer F", "2026-12-07", "TSK-031", [3, 4, 4, 0, 0]], ["TS-014", "Officer G", "2026-12-07", "TSK-033", [2, 3, 3, 2, 0]],
    // Tax on Income - ToI e-Filing v1.3.4: the hotfix, for SO-027.
    ["TS-015", "QA Tester A", "2026-12-07", "TSK-023", [0, 6, 5, 0, 0]], ["TS-016", "Officer H", "2026-12-07", "TSK-025", [0, 3, 2, 0, 0]], ["TS-017", "Officer M", "2026-12-07", "TSK-035", [0, 2, 0, 0, 0]], ["TS-018", "Deploy Officer A", "2026-12-07", "TSK-036", [0, 0, 3, 0, 0]]]
    .map(([id, officer, week, task, hours]) => ({ id, officer, week, status: "Approved", submittedOn: new Date(Date.parse(week) + 4 * 864e5).toISOString().slice(0, 10), ...signed, note: "", reason: "", rows: [{ task, hours }, { task: "", label: OTHER_ROW, hours: hours.map((h) => 8 - h) }] })),
  // Not submitted yet: the officer is still filling in this week.
  { id: "TS-019", officer: "Officer A", week: "2026-12-14", status: "Draft", note: "", reason: "",
    rows: [{ task: "TSK-001", hours: [7, 6, 4, 0, 0] }, { task: "TSK-038", hours: [1, 2, 3, 0, 0] }] },
];

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const addDays = (iso, n) => { const d = new Date(iso + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const mondayOf = (iso) => addDays(iso, -((new Date(iso + "T00:00:00Z").getUTCDay() + 6) % 7));
const weekDays = (week) => [0, 1, 2, 3, 4].map((i) => addDays(week, i));
const weekLabel = (week) => `${shortDate(week)} – ${shortDate(addDays(week, 4))}`;
const num = (v) => Number(v) || 0;
const sheetTotal = (s) => s.rows.reduce((t, r) => t + r.hours.reduce((a, h) => a + num(h), 0), 0);
const dayTotal = (s, i) => s.rows.reduce((t, r) => t + num(r.hours[i]), 0);
const sheetOf = (officer, week) => db.timesheets.find((s) => s.officer === officer && s.week === week);
const hoursText = (h) => (h ? `${h}h` : "—");

// A task counts on a day when it had started by then and was not finished before it.
function taskActiveOn(k, day) {
  const began = k.start || (["In Progress", "Blocked", "In Review", "Done"].includes(k.status) ? k.assignedOn || "0000-00-00" : "");
  return !!began && began <= day && (!k.finishedOn || k.finishedOn >= day);
}
const tasksInWeek = (officer, week) => db.tasks.filter((k) => ownersOf(k).includes(officer) && weekDays(week).some((d) => taskActiveOn(k, d)));
// The sheet's rows: what it already has, every task of the week not yet on it (at 0), and the Other row last.
function sheetRows(officer, week, rows = []) {
  const out = rows.filter((r) => r.task).map((r) => ({ ...r, hours: [...r.hours] }));
  for (const k of tasksInWeek(officer, week)) if (!out.some((r) => r.task === k.id)) out.push({ task: k.id, hours: [0, 0, 0, 0, 0] });
  const other = rows.find((r) => !r.task);
  out.push(other ? { ...other, hours: [...other.hours] } : { task: "", label: OTHER_ROW, hours: [0, 0, 0, 0, 0] });
  return out;
}
// Suggested hours: 8 a day shared by the tasks active that day, in half hours. Days still to come stay empty.
function suggestHours(rows, week) {
  weekDays(week).forEach((d, i) => {
    const live = rows.filter((r) => r.task && taskActiveOn(db.tasks.find((k) => k.id === r.task) || {}, d));
    // 16 half hours shared out; the first tasks take the leftover halves, so the day always adds up to 8.
    for (const r of rows) if (r.task) { const n = live.indexOf(r); r.hours[i] = d <= today() && n >= 0 ? (Math.floor(16 / live.length) + (n < 16 % live.length ? 1 : 0)) / 2 : 0; }
  });
  return rows;
}
// The bureau chief of the officer's team reviews; the PM approves. The administrator can do both.
const bureauOf = (name) => officers.find((o) => o.name === name)?.bureau;
const canReviewFor = (name) => role === "admin" || (allowed("tsReview") && Object.keys(TEAMS).some((t) => TEAMS[t].bureau === bureauOf(name) && inScope(t)));
const canApproveSheets = () => allowed("tsApprove");
// The step the current role can take on a sheet now: "review", "approve" or nothing.
const sheetTurn = (s) => (s?.status === "In Review" && canReviewFor(s.officer) ? "review" : s?.status === "Reviewed" && canApproveSheets() ? "approve" : "");
const TURN_BUTTON = { review: "Mark reviewed", approve: "Approve" };
// Who did what, for the sheet's header: submitted · reviewed · approved or returned.
const sheetTrail = (s) => [s.submittedOn && `submitted ${shortDate(s.submittedOn)}`, s.reviewedOn && `reviewed ${shortDate(s.reviewedOn)} by ${esc(s.reviewedBy)}`,
  s.approvedOn && `approved ${shortDate(s.approvedOn)} by ${esc(s.approvedBy)}`, s.status === "Returned" && s.returnedOn && `returned ${shortDate(s.returnedOn)} by ${esc(s.returnedBy)}`].filter(Boolean).map((x) => " · " + x).join("");
const canEditSheet = (s) => allowed("tsFill") && (!s || ["Draft", "Returned"].includes(s.status));

/* ---------- The sheet window ---------- */
function sheetDialog(officer, week) {
  const s = sheetOf(officer, week), edit = canEditSheet(s), turn = sheetTurn(s);
  const rows = sheetRows(officer, week, s ? s.rows : []);
  if (!s) suggestHours(rows, week); // a new sheet starts filled in
  const days = weekDays(week);
  const taskCell = (r, ri) => {
    const k = r.task && db.tasks.find((x) => x.id === r.task);
    if (k) return `<b>${esc(k.title)}</b><small>${[k.ticket, taskCodeText(k) || k.version || k.project].filter(Boolean).map(esc).join(" · ") || "No ticket"}</small>`;
    return edit ? `<input name="olabel" value="${esc(r.label || OTHER_ROW)}" aria-label="What the other hours were">` : `<b>${esc(r.label || OTHER_ROW)}</b>`;
  };
  const cell = (r, ri, i) => (edit ? `<input type="number" min="0" max="24" step="0.5" name="h${ri}_${i}" value="${num(r.hours[i]) || ""}" aria-label="${DAY_NAMES[i]} hours" oninput="sheetSums(this.form)">` : num(r.hours[i]) || "—");
  const total = (r) => r.hours.reduce((a, h) => a + num(h), 0);
  const dialog = document.getElementById("dialog");
  dialog.innerHTML = `<form class="recform sheetform" onsubmit="event.preventDefault()"><header><div><h3>Timesheet · ${esc(officer)}</h3><small>Week of ${weekLabel(week)} · ${s ? status(s.status) : status("Not started")}${s ? sheetTrail(s) : ""}</small></div><button type="button" class="x" aria-label="Close" onclick="this.closest('dialog').close()">×</button></header>
    <div class="sheetbody">
      ${s && s.status === "Returned" && s.reason ? `<p class="sheetreason"><b>Returned:</b> ${esc(s.reason)}</p>` : ""}
      ${edit ? `<p class="hint">${s ? "Your tasks for this week are listed." : "Filled in from your tasks this week: 8 hours a day shared across the tasks you were working on."} Correct the hours, then submit. The bureau chief reviews it, then the PM approves it.</p>` : ""}
      <table class="sheet"><thead><tr><th>Task</th>${days.map((d, i) => `<th>${DAY_NAMES[i]}<small>${shortDate(d)}</small></th>`).join("")}<th>Total</th></tr></thead>
      <tbody>${rows.map((r, ri) => `<tr${r.task ? "" : ' class="other"'}><td class="tk"><input type="hidden" name="rtask" value="${esc(r.task)}">${taskCell(r, ri)}</td>${days.map((d, i) => `<td>${cell(r, ri, i)}</td>`).join("")}<td class="rt">${hoursText(total(r))}</td></tr>`).join("")}</tbody>
      <tfoot><tr><th>Day total</th>${days.map((d, i) => `<th class="dt">${hoursText(rows.reduce((t, r) => t + num(r.hours[i]), 0))}</th>`).join("")}<th class="wt">${hoursText(rows.reduce((t, r) => t + total(r), 0))}</th></tr></tfoot></table>
      ${edit ? `<div class="field"><label>Note <em>optional</em></label><textarea name="note" rows="2" placeholder="Anything the chief or PM should know about this week">${esc(s?.note || "")}</textarea></div>` : s?.note ? `<p class="sheetnote"><b>Note:</b> ${esc(s.note)}</p>` : ""}
      ${turn ? `<div class="field"><label>Reason <em>needed to return the sheet</em></label><textarea name="reason" rows="2" placeholder="What the officer should fix"></textarea></div>` : ""}
    </div>
    <footer>${edit ? `<button type="button" class="btn ghost" onclick="fillSuggested(this.form,'${week}')">Fill suggested hours</button><span class="spacer"></span><button type="button" class="btn" onclick="saveSheet(this.form,'${esc(officer)}','${week}','draft')">Save draft</button><button type="button" class="btn primary" onclick="saveSheet(this.form,'${esc(officer)}','${week}','submit')">Submit</button>`
      : turn ? `<span class="spacer"></span><button type="button" class="btn" onclick="decideSheet(this.form,'${s.id}','return')">Return</button><button type="button" class="btn primary" onclick="decideSheet(this.form,'${s.id}','${turn}')">${TURN_BUTTON[turn]}</button>`
      : '<span class="spacer"></span><button type="button" class="btn primary" onclick="this.closest(\'dialog\').close()">Close</button>'}</footer></form>`;
  dialog.showModal();
}
// Reads the grid back into rows.
function readSheet(form) {
  const label = form.querySelector("[name=olabel]")?.value.trim();
  return [...form.querySelectorAll("[name=rtask]")].map((t, ri) => ({ task: t.value, ...(t.value ? {} : { label: label || OTHER_ROW }), hours: [0, 1, 2, 3, 4].map((i) => num(form.querySelector(`[name=h${ri}_${i}]`)?.value)) }));
}
function sheetSums(form) {
  const rows = readSheet(form), trs = form.querySelectorAll("tbody tr");
  rows.forEach((r, ri) => (trs[ri].querySelector(".rt").textContent = hoursText(r.hours.reduce((a, h) => a + h, 0))));
  form.querySelectorAll("tfoot .dt").forEach((th, i) => { const d = rows.reduce((t, r) => t + r.hours[i], 0); th.textContent = hoursText(d); th.classList.toggle("over", d > 24); });
  form.querySelector("tfoot .wt").textContent = hoursText(rows.reduce((t, r) => t + r.hours.reduce((a, h) => a + h, 0), 0));
}
function fillSuggested(form, week) {
  const rows = suggestHours(readSheet(form), week);
  rows.forEach((r, ri) => r.task && r.hours.forEach((h, i) => (form.querySelector(`[name=h${ri}_${i}]`).value = h || "")));
  sheetSums(form);
}
function saveSheet(form, officer, week, action) {
  const rows = readSheet(form).filter((r) => !r.task || r.hours.some((h) => h)), s = sheetOf(officer, week);
  const sheet = { rows };
  const heavy = [0, 1, 2, 3, 4].find((i) => dayTotal(sheet, i) > 24);
  if (heavy !== undefined) return alert(`${DAY_NAMES[heavy]} has more than 24 hours. Check that day's hours.`);
  if (action === "submit" && !sheetTotal(sheet)) return alert("This sheet has no hours yet. Fill in the hours, or use Fill suggested hours.");
  const rec = s || db.timesheets[db.timesheets.push({ id: newSheetId(), officer, week, reason: "", submittedOn: "" }) - 1];
  Object.assign(rec, { rows, note: form.note?.value.trim() || "", status: action === "submit" ? "In Review" : "Draft", ...(action === "submit" ? { submittedOn: today(), reviewedBy: "", reviewedOn: "", approvedBy: "", approvedOn: "" } : {}) });
  document.getElementById("dialog").close();
  logAdmin(`${officer} ${action === "submit" ? "submitted" : "saved"} the timesheet for ${weekLabel(week)}`, currentPage);
}
// action: review (chief), approve (PM) or return (either, with a reason).
function decideSheet(form, id, action) {
  const s = db.timesheets.find((x) => x.id === id), reason = form?.reason?.value.trim() || "", by = ROLES[role], on = today();
  if (action === "return" && !reason) return alert("Give a reason, so the officer knows what to fix.");
  if (action === "review") Object.assign(s, { status: "Reviewed", reviewedBy: by, reviewedOn: on, reason: "" });
  if (action === "approve") Object.assign(s, { status: "Approved", approvedBy: by, approvedOn: on, reason: "" });
  if (action === "return") Object.assign(s, { status: "Returned", returnedBy: by, returnedOn: on, reason });
  document.getElementById("dialog").close();
  logAdmin(`${{ review: "Reviewed", approve: "Approved", return: "Returned" }[action]} ${s.officer}'s timesheet for ${weekLabel(s.week)}`, currentPage);
}
const newSheetId = () => `TS-${String(Math.max(0, ...db.timesheets.map((s) => Number(s.id.split("-")[1]) || 0)) + 1).padStart(3, "0")}`;

/* ---------- The week's sheets for a group of officers ---------- */
function weekNav() {
  const week = (ui.tsWeek ||= mondayOf(today())), here = mondayOf(today());
  const to = (w) => `ui.tsWeek='${w}';go(currentPage)`;
  return `<div class="weeknav"><button type="button" class="btn small" onclick="${to(addDays(week, -7))}" aria-label="Previous week">‹</button><b>Week of ${weekLabel(week)}</b><button type="button" class="btn small" onclick="${to(addDays(week, 7))}" aria-label="Next week">›</button>${week !== here ? `<button type="button" class="link" onclick="${to(here)}">This week</button>` : ""}</div>`;
}
function timesheetView(people, title, showBureau) {
  const week = (ui.tsWeek ||= mondayOf(today())), days = weekDays(week);
  const rows = people.map((name) => {
    const s = sheetOf(name, week);
    const act = [`<a class="link" onclick="sheetDialog('${esc(name)}','${week}')">${s && canEditSheet(s) ? "Edit" : !s && allowed("tsFill") ? "Fill in" : "Open"}</a>`, ...(sheetTurn(s) ? [`<a class="link" onclick="decideSheet(null,'${s.id}','${sheetTurn(s)}')">${TURN_BUTTON[sheetTurn(s)]}</a>`] : [])].join(" · ");
    return [esc(name), ...(showBureau ? [esc(bureauOf(name) || "—")] : []), ...days.map((d, i) => (s ? hoursText(dayTotal(s, i)) : '<span class="muted">—</span>')), s ? `<b>${hoursText(sheetTotal(s))}</b>` : '<span class="muted">—</span>', status(s ? s.status : "Not started") + (s && s.status === "Returned" ? `<small class="en" title="${esc(s.reason)}">${esc(s.reason)}</small>` : ""), act];
  });
  const counts = [...SHEET_STEPS, "Returned"].map((x) => [x, people.filter((n) => sheetOf(n, week)?.status === x).length]);
  const summary = `<p class="muted tssum">${people.length} officers · ${counts.map(([x, n]) => `${n} ${x.toLowerCase()}`).join(" · ")} · ${people.filter((n) => !sheetOf(n, week)).length} not started</p>`;
  return `<section class="panel"><div class="panelhead"><h3>${esc(title)}</h3>${weekNav()}</div>${summary}${sampleRows([["Officer", ...(showBureau ? ["Bureau"] : []), ...days.map((d, i) => `${DAY_NAMES[i]} ${shortDate(d)}`), "Total", "Status", ""], ...rows], "No officers here yet.")}</section>` + hoursByWork(people, week);
}
// Where the week's time went: hours of submitted sheets (in review, reviewed or approved) per ticket and BA code (or project).
function hoursByWork(people, week) {
  const groups = new Map();
  for (const s of db.timesheets.filter((x) => x.week === week && people.includes(x.officer) && SHEET_STEPS.includes(x.status)))
    for (const r of s.rows) {
      const k = r.task && db.tasks.find((x) => x.id === r.task), key = k ? `${k.ticket || "No ticket"}|${taskCodeText(k) || k.version || k.project || "—"}` : `Other|${r.label || OTHER_ROW}`;
      const g = groups.get(key) || groups.set(key, { hours: 0, people: new Set() }).get(key);
      g.hours += r.hours.reduce((a, h) => a + num(h), 0);
      g.people.add(s.officer);
    }
  const list = [...groups].sort((a, b) => b[1].hours - a[1].hours).map(([key, g]) => {
    const [ticket, work] = key.split("|");
    return [ticket.startsWith("AP") || ticket.startsWith("UP") ? `<a class="link" onclick="traceReference('${ticket}')">${ticket}</a>` : esc(ticket), esc(work), `<b>${hoursText(g.hours)}</b>`, esc([...g.people].join(", "))];
  });
  return exportPanel("Hours by ticket and BA code", `<p class="muted">Submitted sheets (in review, reviewed or approved) for the week of ${weekLabel(week)}.</p>` + sampleRows([["Ticket", "BA code or project", "Hours", "Officers"], ...list], "No submitted hours this week yet."));
}
// Every week an officer logged against one project version (the version workspace's Timesheets tab).
function versionHours(name) {
  const rows = db.timesheets.flatMap((s) => s.rows.filter((r) => db.tasks.find((k) => k.id === r.task)?.version === name).map((r) => {
    const k = db.tasks.find((x) => x.id === r.task);
    return [weekLabel(s.week), esc(s.officer), esc(k.title), hoursText(r.hours.reduce((a, h) => a + num(h), 0)), status(s.status)];
  }));
  return exportPanel("Time recorded", sampleRows([["Week", "Officer", "Task", "Hours", "Status"], ...rows], "No time recorded on this version's tasks yet."));
}
// The Project Control page: every officer's sheet for the week.
function timesheetMain() {
  return head("Timesheet", "One sheet per officer per week, filled in from their tasks. Officers correct and submit; the bureau chief reviews, then the PM approves.") +
    timesheetView(officers.filter((o) => o.active).map((o) => o.name), "All officers", true);
}
