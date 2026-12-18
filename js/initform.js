/* ---------- Project initialization: DICT's Project Initiation form (Template Version 1.1), in steps ---------- */
// The Development leader drafts it; the PM corrects and finalizes it. It has the charter's sections, lighter:
// the project resource is the Development team only, and six "Needs" tell the PM which other teams to bring in.
// The timeline counts working days: weekends and the public holidays below are skipped.

/* ---------- Public holidays (System Settings → Public holidays) ---------- */
// Sample list for 2026–2027; the administrator checks it against the official announcement each year.
db.holidays ||= [
  ["2026-01-01", "International New Year Day"], ["2026-01-07", "Victory over Genocide Day"], ["2026-03-08", "International Women's Day"],
  ["2026-04-14", "Khmer New Year"], ["2026-04-15", "Khmer New Year"], ["2026-04-16", "Khmer New Year"], ["2026-05-01", "International Labour Day"],
  ["2026-05-05", "Royal Ploughing Ceremony"], ["2026-05-14", "King's Birthday"], ["2026-05-31", "Visak Bochea Day"], ["2026-06-18", "Queen Mother's Birthday"],
  ["2026-09-24", "Constitution Day"], ["2026-10-10", "Pchum Ben"], ["2026-10-11", "Pchum Ben"], ["2026-10-12", "Pchum Ben"],
  ["2026-10-15", "Commemoration Day of the King's Father"], ["2026-10-29", "King's Coronation Day"], ["2026-11-09", "Independence Day"],
  ["2026-11-23", "Water Festival"], ["2026-11-24", "Water Festival"], ["2026-11-25", "Water Festival"], ["2026-12-29", "Cambodia Peace Day"],
  ["2027-01-01", "International New Year Day"], ["2027-01-07", "Victory over Genocide Day"], ["2027-03-08", "International Women's Day"],
  ["2027-04-14", "Khmer New Year"], ["2027-04-15", "Khmer New Year"], ["2027-04-16", "Khmer New Year"], ["2027-05-01", "International Labour Day"],
  ["2027-05-14", "King's Birthday"], ["2027-05-20", "Visak Bochea Day"], ["2027-05-24", "Royal Ploughing Ceremony"], ["2027-06-18", "Queen Mother's Birthday"],
  ["2027-09-24", "Constitution Day"], ["2027-09-29", "Pchum Ben"], ["2027-09-30", "Pchum Ben"], ["2027-10-01", "Pchum Ben"],
  ["2027-10-15", "Commemoration Day of the King's Father"], ["2027-10-29", "King's Coronation Day"], ["2027-11-09", "Independence Day"],
  ["2027-11-12", "Water Festival"], ["2027-11-13", "Water Festival"], ["2027-11-14", "Water Festival"], ["2027-12-29", "Cambodia Peace Day"],
].map(([on, name]) => ({ on, name }));
const isHoliday = (iso) => db.holidays.some((h) => h.on === iso);
const isWorkday = (iso) => { const d = new Date(iso + "T00:00:00Z").getUTCDay(); return d !== 0 && d !== 6 && !isHoliday(iso); };
const nextWorkday = (iso) => { let d = iso; for (let i = 0; i < 60 && !isWorkday(d); i++) d = addDays(d, 1); return d; };
// The last day of a task that starts on `start` and takes `days` working days.
function finishOf(start, days) {
  let d = nextWorkday(start), n = 1;
  while (n < days) { d = addDays(d, 1); if (isWorkday(d)) n++; }
  return d;
}
const workdaysBetween = (from, to) => { let n = 0; for (let d = from; d <= to && n < 999; d = addDays(d, 1)) if (isWorkday(d)) n++; return n; };

function holidayPanel() {
  const rows = [...db.holidays].sort((a, b) => a.on.localeCompare(b.on)).map((h) => [shortDate(h.on) + " " + h.on.slice(0, 4), esc(h.name), new Date(h.on + "T00:00:00Z").toLocaleString("en", { weekday: "short", timeZone: "UTC" }), `<a class="link" onclick="removeHoliday('${h.on}','${esc(h.name).replace(/'/g, "")}')">Remove</a>`]);
  return panel("Public holidays", `<p class="muted">Project initialization timelines skip weekends and these days. Sample list: check it against the official announcement each year.</p>
    <form class="filters" onsubmit="event.preventDefault();addHoliday(this)"><input type="date" name="on" required aria-label="Date"><input name="name" required placeholder="Holiday name" aria-label="Holiday name"><button class="btn">＋ Add holiday</button></form>` +
    sampleRows([["Date", "Holiday", "Day", ""], ...rows], "No holidays."));
}
function addHoliday(form) {
  if (isHoliday(form.on.value)) return alert("That day is already a holiday.");
  db.holidays.push({ on: form.on.value, name: form.name.value.trim() });
  logAdmin(`Added public holiday ${form.on.value} ${form.name.value.trim()}`, "systemsettings");
}
function removeHoliday(on, name) {
  if (!confirm(`Remove ${name} (${on})?`)) return;
  db.holidays = db.holidays.filter((h) => h.on !== on);
  logAdmin(`Removed public holiday ${on} ${name}`, "systemsettings");
}

/* ---------- The six needs: which other teams the project needs ---------- */
// [key, question, team it brings in]. The charter need sets "Charter required".
const NEEDS = [
  ["charter", "Need to produce a project charter", ""],
  ["ba", "Does the BA team design the UI / Flow", "Business Analyst"],
  ["db", "Need to update the database", "Database Management"],
  ["training", "Need the Training team to train users", "Training"],
  ["video", "Need to produce any video", "Media"],
  ["instruction", "Need to produce an announcement / instruction to the public or internal GDT", "Instruction"],
];
const NEED_ANSWERS = ["Yes", "No", "Don't know"];
// What a draft without answers starts from: the charter choice and the teams already on the ticket.
function needsOf(t, ini) {
  if (ini.needs) return ini.needs;
  const on = (team) => (ini.teams || []).includes(team) || (t.assign || []).some((a) => a.team === team);
  return Object.fromEntries(NEEDS.map(([k, , team]) => [k, k === "charter" ? ({ Required: "Yes", "Not required": "No" }[ini.charter] || "Don't know") : on(team) ? "Yes" : "Don't know"]));
}
const needTeams = (needs, answer) => NEEDS.filter(([k, , team]) => team && needs[k] === answer).map(([, , team]) => team);
const charterFromNeeds = (needs) => ({ Yes: "Required", No: "Not required" }[needs.charter] || "To decide");

/* ---------- The form ---------- */
const IMPACTS = ["High", "Medium", "Low"];
const riskRow = (r = {}) => `<tr><td><input name="rk_risk" value="${esc(r.risk || "")}" placeholder="e.g. Members moved to another project"></td><td><select name="rk_impact">${options(IMPACTS, r.impact || "Medium")}</select></td><td><input name="rk_action" value="${esc(r.action || "")}" placeholder="What reduces it"></td><td><button type="button" class="link" aria-label="Remove" onclick="this.closest('tr').remove()">×</button></td></tr>`;
const devRow = (t, r = {}) => `<tr><td><select name="dv_name">${memberOptions(t, "Development", r.name || "")}</select></td><td><input name="dv_resp" value="${esc(r.resp || "")}" placeholder="e.g. Develop UI, Develop API, Lead the team"></td><td class="muted">R&amp;DB</td><td><button type="button" class="link" aria-label="Remove" onclick="this.closest('tr').remove()">×</button></td></tr>`;
// The Development team from the pick-up: leaders lead, co-leaders support, members develop.
function devTeamOf(t, ini) {
  if (ini.devTeam?.length) return ini.devTeam;
  const a = (t.assign || []).find((x) => x.team === "Development"), rows = [], seen = new Set();
  const add = (n, resp) => { n = String(n || "").trim(); if (n && !seen.has(n)) { seen.add(n); rows.push({ name: n, resp }); } };
  if (a) {
    for (const n of String(a.leader || "").split(",")) add(n, "Lead the development team");
    for (const c of a.crews || []) add(c.leader, "Lead the development team");
    for (const n of [a.colead, ...(a.crews || []).map((c) => c.colead)]) add(n, "Co-lead the development team");
    for (const n of [...(a.members || []), ...(a.crews || []).flatMap((c) => c.members || [])]) add(n, "");
  }
  return rows.length ? rows : [{ name: "", resp: "" }];
}
// One timeline line: No, item, team, owner, project, predecessor, days, start, finish.
const tlRow = (t, k = {}) => `<tr><td class="tlno"></td>
  <td class="tlitem" data-label="Item"><div class="tlpair"><input name="tl_title" value="${esc(k.title || "")}" placeholder="Short task; split it if longer than 10 days" aria-label="Item"><select name="tl_project" class="tlproject" aria-label="Project" title="Project" data-value="${esc(k.project || "")}"></select><select name="tl_feature" class="tlfeature" aria-label="Feature or update" title="Feature or update it belongs to" data-value="${esc(k.feature || "")}" hidden></select></div></td>
  <td class="tlteam" data-label="Team and owner"><div class="tlpair"><select name="tl_unit" aria-label="Team" onchange="this.closest('tr').querySelector('[name=tl_owner]').innerHTML = memberOptions(findTicket('${t.id}'), this.value, '')">${Object.keys(TEAMS).map((x) => `<option ${x === (k.unit || "Development") ? "selected" : ""}>${esc(x)}</option>`).join("")}</select><select name="tl_owner" aria-label="Owner">${memberOptions(t, k.unit || "Development", k.owner || "")}</select></div></td>
  <td class="tlpred" data-label="After No"><input name="tl_pred" type="number" min="1" value="${esc(k.pred || "")}" placeholder="—" aria-label="Predecessor (previous task No)"></td>
  <td class="tldays" data-label="Days"><input name="tl_days" type="number" min="1" value="${esc(k.days || "")}" aria-label="Days"></td>
  <td class="tlstart" data-label="Start"><input name="tl_start" type="date" value="${esc(k.start || "")}" aria-label="Start"></td>
  <td class="tlfinish" data-label="Finish"></td>
  <td class="tlmove"><button type="button" class="link" title="Move up" aria-label="Move up" onclick="tlMove(this,-1)">↑</button><button type="button" class="link" title="Move down" aria-label="Move down" onclick="tlMove(this,1)">↓</button></td>
  <td class="tlremove"><button type="button" class="link" title="Remove this task" onclick="tlRemove(this)">Remove</button></td></tr>`;
// Moving or removing a line renumbers the lines, so the predecessors that point at them follow.
function tlRenumber(tbody, map) {
  for (const input of tbody.querySelectorAll("[name=tl_pred]")) { const n = Number(input.value); if (n && n in map) input.value = map[n] || ""; }
}
function tlMove(btn, dir) {
  const tr = btn.closest("tr"), tbody = tr.parentNode, rows = [...tbody.rows], i = rows.indexOf(tr), j = i + dir;
  if (j < 0 || j >= rows.length) return;
  if (dir < 0) tbody.insertBefore(tr, rows[j]); else tbody.insertBefore(rows[j], tr);
  tlRenumber(tbody, { [i + 1]: j + 1, [j + 1]: i + 1 });
  recalcTimeline(tbody);
}
function tlRemove(btn) {
  const tr = btn.closest("tr"), tbody = tr.parentNode, n = [...tbody.rows].indexOf(tr) + 1, total = tbody.rows.length;
  tr.remove();
  const map = { [n]: 0 };
  for (let k = n + 1; k <= total; k++) map[k] = k - 1;
  tlRenumber(tbody, map);
  recalcTimeline(tbody);
}
// Number the lines, list the projects, and work out each start and finish from its predecessor and days.
function recalcTimeline(tbody) {
  const form = tbody.closest("form"), fixed = tbody.closest("table").dataset.projects, projects = fixed ? JSON.parse(fixed).map((p) => [p, p]) : timelineProjects(form);
  const finish = {}, expStart = form.in_expStart?.value || "", hasFeatures = !!form.querySelector(".fttable"), feats = hasFeatures ? readFeatures(form) : [];
  [...tbody.rows].forEach((tr, i) => {
    const no = i + 1, q = (n) => tr.querySelector(`[name=${n}]`);
    tr.querySelector(".tlno").textContent = no;
    const ps = q("tl_project"), keep = ps.value || ps.dataset.value;
    ps.innerHTML = projects.map(([p, label]) => `<option value="${esc(p)}" ${p === keep ? "selected" : ""}>${esc(label)}</option>`).join("") + (keep && !projects.some(([p]) => p === keep) ? `<option value="${esc(keep)}" selected>${esc(keep)} (no longer ticked)</option>` : "");
    ps.hidden = projects.length < 2;
    const fs = q("tl_feature");
    if (fs) {
      const was = String(fs.value || fs.dataset.value || "").replace(/\D/g, "");
      fs.innerHTML = !hasFeatures ? (was ? `<option value="${esc(was)}" selected>${esc(was)}</option>` : "") : `<option value="" disabled ${was ? "" : "selected"}>Choose the feature or update…</option>` + feats.map((f) => `<option value="${fnum(f)}" ${String(fnum(f)) === was ? "selected" : ""}>${esc(featKey(f))} · ${esc(f.title)}${projects.length > 1 && f.project ? ` (${esc(f.project)})` : ""}</option>`).join("");
      fs.hidden = !hasFeatures;
    }
    const pred = Number(q("tl_pred").value), days = Number(q("tl_days").value), start = q("tl_start");
    const fromPred = pred && pred < no && finish[pred];
    start.readOnly = !!fromPred;
    if (fromPred) start.value = nextWorkday(addDays(finish[pred], 1));
    else if (!start.value && i === 0 && expStart) start.value = nextWorkday(expStart);
    const end = start.value && days ? finishOf(start.value, days) : "";
    finish[no] = end;
    tr.querySelector(".tlfinish").innerHTML = (end ? shortDate(end) + (shortDate(end).endsWith(end.slice(0, 4)) ? "" : " " + end.slice(0, 4)) : "—") + (days > 10 ? ` <small class="tlwarn" title="The template asks to split a task longer than 10 working days">Split: ${days} days</small>` : "") + (pred && !fromPred ? ` <small class="tlwarn">No ${pred} is not above</small>` : "");
  });
  const starts = [...tbody.querySelectorAll("[name=tl_start]")].map((x) => x.value).filter(Boolean).sort(), ends = Object.values(finish).filter(Boolean).sort();
  const sum = tbody.closest(".wizpage")?.querySelector(".tlsum"), expEnd = form.in_expEnd?.value || "";
  if (sum) {
    const first = starts[0], last = ends.at(-1), fmt = (d) => shortDate(d) + (shortDate(d).endsWith(d.slice(0, 4)) ? "" : " " + d.slice(0, 4));
    sum.innerHTML = first && last ? `<b>${plural(tbody.rows.length, "task")}</b> · ${fmt(first)} to ${fmt(last)} · ${plural(workdaysBetween(first, last), "working day")}${expEnd && last > expEnd ? ` <small class="tlwarn">Ends after the expected completion date, ${fmt(expEnd)}</small>` : ""}` : `${plural(tbody.rows.length, "task")} · give the first task a start date and days to see the dates`;
  }
}
// The projects a task can belong to: each drafted project, then the related projects ticked on it (with their version).
function timelineProjects(form) {
  const out = [];
  for (const block of form.querySelectorAll(".initfields")) {
    const p = blockProject(block);
    if (p && !out.some(([x]) => x === p)) out.push([p, p]);
    for (const row of block.querySelectorAll(".relrow")) {
      const box = row.querySelector("[name=rproject]"), ver = row.querySelector("[name=rversion]").value;
      if (box.checked && !out.some(([x]) => x === box.value)) out.push([box.value, `${box.value}${ver ? " " + ver : ""} (related)`]);
    }
  }
  return out;
}
const blockProject = (block) => { const v = (n) => (block.querySelector(`[name=${n}]`)?.value || "").trim(), p = v("ppick"); return p === NEW_PROJECT ? v("pnew") : knownProject(p)?.name || p; };
// The project step: one block per project (project, version, related projects; a new project's details at finalize).
const projectBlock = (t, ini = {}, finalize = false) => {
  const known = knownProject(ini.project), isNew = !!ini.project && !known, related = ini.projects || [], lid = "initprojects" + ++initSeq;
  return `<div class="initblock"><div class="formgrid initfields" data-ticket="${t.id}">
  <div class="field"><label>Project <b class="req">*</b></label><input name="ppick" list="${lid}" placeholder="Search project…" autocomplete="off" value="${known ? esc(known.name) : isNew ? NEW_PROJECT : ""}" onchange="initProjectChanged(this)"><datalist id="${lid}">${db.projects.map((p) => `<option value="${esc(p.name)}"></option>`).join("")}<option value="${NEW_PROJECT}"></option></datalist>
    <input name="pnew" placeholder="New project name (EN)" aria-label="New project name" value="${isNew ? esc(ini.project) : ""}" ${isNew ? "" : "hidden"}></div>
  <div class="field"><label>Version <em>optional</em></label><input name="version" list="initversions${initSeq}" placeholder="${esc(versionHint(known ? known.name : ""))}" autocomplete="off" value="${esc(ini.version || "")}"><datalist id="initversions${initSeq}">${versionList(known ? known.name : "")}</datalist></div>
  ${finalize ? newProjectFields(ini, isNew).replaceAll(" required", "") : ""}
  <div class="field wide"><label>Related projects that may be involved <em>optional</em></label><details class="pick" onchange="relatedSummary(this);const tb=this.closest('form')?.querySelector('.tltable tbody');if(tb)recalcTimeline(tb)"><summary>${esc(relatedText(ini)) || "None"}</summary><div class="picklist">${db.projects.map((p) => `<div class="relrow" ${p.name === ini.project ? "hidden" : ""}><label class="pickrow"><input type="checkbox" name="rproject" value="${esc(p.name)}" ${related.includes(p.name) ? "checked" : ""}><span>${esc(p.name)}</span></label><select name="rversion" aria-label="Version of ${esc(p.name)}" ${related.includes(p.name) ? "" : "hidden"}><option value="">Any version</option>${versionsOf(p).map((v) => `<option ${(ini.relatedVersions || {})[p.name] === v.version ? "selected" : ""}>${esc(v.version)}</option>`).join("")}</select></div>`).join("")}</div></details></div>
  </div>${finalize ? "" : `<a class="link" onclick="removeInitBlock(this)">Remove this project</a>`}</div>`;
};
// The steps of the form. `list` is the drafts shown together (one for finalize); the shared sections come from the first.
// The timeline editor, shared by the initialization and the charter. `projects`, when given, fixes the project list.
const TIMELINE_NOTE = "Give the first task its start date; for the others, the previous task's No and the days. Finish dates skip weekends and public holidays (System Settings). A task longer than 10 working days should be split.";
const timelineEditor = (t, tasks, projects, extra = "") => `<table class="restable tltable" ${projects ? `data-projects="${esc(JSON.stringify(projects))}"` : ""}><thead><tr><th>No</th><th>Item <small class="muted">and project</small></th><th>Team <small class="muted">and owner</small></th><th title="Predecessor: the No of the task it follows">Predecessor</th><th>Days</th><th>Start</th><th>Finish</th><th><span class="sr">Move</span></th></tr></thead><tbody oninput="recalcTimeline(this)" onchange="recalcTimeline(this)">${(tasks.length ? tasks : [{}]).map((k) => tlRow(t, k)).join("")}</tbody></table>
      <div class="filters"><button type="button" class="btn" onclick="const b=this.closest('.wizpage').querySelector('.tltable tbody');b.insertAdjacentHTML('beforeend', tlRow(findTicket('${t.id}'), {}));recalcTimeline(b)">＋ Add a task</button>${extra}</div><p class="tlsum"></p>`;
// The lines as typed; a line without an item is left out.
function readTimeline(form, fallbackProject = "") {
  const v = (el, n) => (el.querySelector(`[name=${n}]`)?.value || "").trim();
  return [...form.querySelectorAll(".tltable tbody tr")].map((tr, i) => {
    const start = v(tr, "tl_start"), days = Number(v(tr, "tl_days")) || 0;
    return { no: i + 1, title: v(tr, "tl_title"), unit: v(tr, "tl_unit"), owner: v(tr, "tl_owner"), project: v(tr, "tl_project") || fallbackProject, feature: v(tr, "tl_feature"), pred: Number(v(tr, "tl_pred")) || "", days: days || "", start, due: start && days ? finishOf(start, days) : "" };
  }).filter((k) => k.title);
}
/* ---------- Features and updates: what the project delivers; the timeline tasks sit under them ---------- */
// Each one gets a reference from the project code, the type and a number that runs per project (DICT-WEB-TCM-F1, DICT-WEB-TCM-U3).
// Developers start their commit messages with it, and the PMS finds the commit history by it. Nothing to key in but the title.
const FEATURE_TYPES = ["Feature", "Update"];
const fnum = (f) => Number(f.num ?? String(f.key || "").replace(/\D/g, "")) || 0; // older data kept a key like F1
const featKey = (f) => (f.type === "Update" ? "U" : "F") + fnum(f);
const featRef = (f) => { const code = knownProject(f.project)?.code; return code ? `${code}-${featKey(f)}` : featKey(f); };
const sameFeature = (f, link) => !!link && fnum(f) === (Number(String(link).replace(/\D/g, "")) || -1);
// Every feature recorded on a project, on any ticket.
const projectFeatures = (project) => [...db.actions, ...db.unplanned].flatMap((t) => (t.inits || []).flatMap((x) => (x.features || []).map((f) => ({ ...f, project: f.project || x.project })))).filter((f) => f.project === project);
// GitLab is not connected in the mockup: these are the commits it would find for a reference.
const GIT_COMMITS = [
  ["a41c9e2", "2026-12-10", "Officer N", "DICT-WEB-TCM-F1: add a selection checkbox to the certificate list"], ["7be0d13", "2026-12-11", "Officer N", "DICT-WEB-TCM-F1: select all on the filtered page"], ["c90f4a8", "2026-12-12", "Officer A", "DICT-WEB-TCM-F1: keep the selection when the page changes"],
  ["e13b7f0", "2026-12-14", "Officer N", "DICT-WEB-TCM-F2: batch print job and merged PDF"], ["52d8aa1", "2026-12-16", "Officer N", "DICT-WEB-TCM-F2: printer queue status (work in progress)"],
  ["0f6e2b9", "2026-12-15", "Officer A", "DICT-WEB-TCM-U3: batch number in the print log"],
];
const gitCommits = (ref) => GIT_COMMITS.filter((c) => new RegExp(`(^|[^\\w-])${ref.replace(/[-]/g, "\\-")}(?![\\w-])`).test(c[3]));
// The commits that name a reference, folded: the count and the latest, the rest on open.
function commitHistory(ref) {
  const list = gitCommits(ref), last = list.at(-1);
  if (!list.length) return `<small class="muted">No commit names <code>${esc(ref)}</code> yet</small>`;
  return `<details class="gitlog"><summary>${plural(list.length, "commit")} · last ${shortDate(last[1])} by ${esc(last[2])}</summary><ul>${[...list].reverse().map(([sha, on, who, msg]) => `<li><code>${sha}</code> ${esc(msg)} <small class="muted">${esc(who)}, ${shortDate(on)}</small></li>`).join("")}</ul></details>`;
}
const featureRow = (f = {}) => `<tr data-num="${fnum(f) || ""}" data-proj="${esc(f.project || "")}"><td class="ftkey"></td>
  <td><select name="ft_type" aria-label="Feature or update">${FEATURE_TYPES.map((x) => `<option ${x === (f.type || "Feature") ? "selected" : ""}>${x}</option>`).join("")}</select></td>
  <td><input name="ft_title" value="${esc(f.title || "")}" placeholder="What the user gets, e.g. Print many certificates in one run" aria-label="Title"><select name="ft_project" class="ftproject" aria-label="Project" title="Project" data-value="${esc(f.project || "")}"></select></td>
  <td><button type="button" class="link" title="Remove this feature or update" onclick="ftRemove(this)">Remove</button></td></tr>`;
// A new line takes the project's next number (and a new one if its project changes); a saved line keeps its number, so its tasks and commits follow it.
function ftRefresh(form) {
  const tb = form.querySelector(".fttable tbody"), projects = timelineProjects(form), saved = new Set([...tb.rows].filter((tr) => tr.dataset.saved).map((tr) => tr.dataset.num + "|" + tr.dataset.proj));
  for (const tr of tb.rows) {
    const ps = tr.querySelector(".ftproject"), keep = ps.value || ps.dataset.value;
    ps.innerHTML = projects.map(([p, label]) => `<option value="${esc(p)}" ${p === keep ? "selected" : ""}>${esc(label)}</option>`).join("");
    ps.hidden = projects.length < 2;
    const proj = ps.value || projects[0]?.[0] || "";
    if (tr.dataset.num && !tr.dataset.fresh) tr.dataset.saved = "1";
    if (!tr.dataset.num || (tr.dataset.fresh && tr.dataset.proj !== proj)) {
      const used = [...tb.rows].filter((x) => x !== tr && x.dataset.proj === proj).map((x) => Number(x.dataset.num) || 0);
      tr.dataset.num = Math.max(0, ...projectFeatures(proj).map(fnum), ...used) + 1;
      tr.dataset.fresh = "1";
    }
    tr.dataset.proj = proj;
    tr.querySelector(".ftkey").innerHTML = `<code>${esc(featRef({ num: tr.dataset.num, type: tr.querySelector("[name=ft_type]").value, project: proj }))}</code>`;
  }
}
function ftRemove(btn) { const form = btn.closest("form"); btn.closest("tr").remove(); ftRefresh(form); }
function showFeatures(page) { ftRefresh(page.closest("form")); }
function readFeatures(form) {
  const v = (el, n) => (el.querySelector(`[name=${n}]`)?.value || "").trim();
  return [...form.querySelectorAll(".fttable tbody tr")].map((tr) => ({ num: Number(tr.dataset.num) || 0, type: v(tr, "ft_type"), title: v(tr, "ft_title"), project: v(tr, "ft_project") || tr.dataset.proj })).filter((f) => f.num && f.title);
}
const featuresEditor = (list) => `<table class="restable fttable" onchange="ftRefresh(this.closest('form'))"><thead><tr><th>Reference <small class="muted">for commits</small></th><th>Type</th><th>Title <small class="muted">and project</small></th><th></th></tr></thead><tbody>${(list.length ? list : [{}]).map(featureRow).join("")}</tbody></table>
  <div class="filters"><button type="button" class="btn" onclick="const f=this.closest('form');f.querySelector('.fttable tbody').insertAdjacentHTML('beforeend', featureRow());ftRefresh(f)">＋ Add a feature or update</button></div>`;
const FEATURE_NOTE = "One line per feature or update the project delivers. Each gets a reference from the project code, F or U, and a number that runs per project. Developers start each commit message with it, e.g. \"DICT-WEB-TCM-F2: batch print job\", and the PMS shows those commits as its history. On the Timeline, put each task under its feature. The QA request lists the features to test, with their tasks below.";
// The features of an initialization and of the others drafted with it.
function featuresOf(t, ini) {
  const group = (t.inits || []).filter((x) => x === ini || (ini.group && x.group === ini.group));
  return group.flatMap((x) => (x.features || []).map((f) => ({ ...f, project: f.project || x.project, init: x.id })));
}
// The features a ticket's initializations list (not the returned ones), for one project when given.
const ticketFeatures = (t, project = "") => (t.inits || []).filter((x) => x.status !== "Returned").flatMap((x) => (x.features || []).map((f) => ({ ...f, project: f.project || x.project, init: x.id }))).filter((f) => !project || f.project === project);
// The feature or update a task was planned under, if any.
function featureOfTask(k) {
  const from = k.featureInit || k.init;
  if (!k.feature || !from) return null;
  const t = findTicket(k.ticket), ini = t && (t.inits || []).find((x) => x.id === from);
  return ini ? featuresOf(t, ini).find((f) => sameFeature(f, k.feature)) || null : null;
}
function initSteps(t, list, finalize) {
  const x = list[0] || {}, needs = needsOf(t, x), tasks = list.flatMap((i) => (i.tasks || []).map((k) => ({ ...k, project: k.project || i.project }))).sort((a, b) => (a.no || 99) - (b.no || 99));
  const features = list.flatMap((i) => (i.features || []).map((f) => ({ ...f, project: f.project || i.project })));
  // Older drafts kept only start and finish: their days come from the working days between them.
  for (const k of tasks) if (!k.days && k.start && k.due) k.days = workdaysBetween(k.start, k.due);
  const area = (name, label, value, rows = 3, ph = "") => `<div class="field wide"><label>${label}</label><textarea name="in_${name}" rows="${rows}" placeholder="${esc(ph)}">${esc(value || "")}</textarea></div>`;
  const projects = `${list.map((i) => projectBlock(t, i, finalize)).join("") || projectBlock(t, {}, finalize)}<div id="initBlocks"></div>${finalize ? "" : `<template id="initTpl">${projectBlock(t)}</template><button type="button" class="btn" onclick="initBlocks.append(initTpl.content.cloneNode(true))">＋ Add another project</button>`}`;
  const needRows = NEEDS.map(([k, q, team]) => `<tr><td>${esc(q)}${team ? ` <small class="muted">→ ${esc(team)}</small>` : ""}</td>${NEED_ANSWERS.map((a) => `<td><label class="chk"><input type="radio" name="nd_${k}" value="${a}" ${needs[k] === a ? "checked" : ""}> ${a}</label></td>`).join("")}</tr>`).join("");
  const unsure = needTeams(needs, "Don't know"), pm = finalize ? `<div class="pmdecide"><h5>The PM decides</h5>${unsure.length || needs.charter === "Don't know" ? `<p class="notice">The leader does not know: ${[needs.charter === "Don't know" ? "the charter" : "", ...unsure].filter(Boolean).join(", ")}. Decide below.</p>` : ""}
    <div class="field"><label>Charter <b class="req">*</b></label><select name="in_charter"><option value="">Choose…</option>${["Required", "Not required"].map((o) => `<option ${o === (x.charter === "To decide" ? "" : x.charter || charterFromNeeds(needs)) ? "selected" : ""}>${o}</option>`).join("")}</select></div>
    <div class="field wide"><label>Teams to involve</label>${involveRows(t, { ...x, teams: x.teams || needTeams(needs, "Yes") }, true)}</div></div>` : "";
  return [
    ["Projects", projects, finalize ? "Check the project and version. A new project needs its details before it is created." : "The project code, version and name come from the project. One ticket can lead to several projects: add one per project. The next steps are filled in once for all of them."],
    ["Problem and objective", area("problem", "សេចក្តីអំពីបញ្ហា Problem statement", x.problem, 4) + area("objective", "គោលបំណង Objective", x.objective, 3), "Why the project is needed and what it should achieve."],
    ["Scope and deliverables", area("scope", "ទំហំសកម្មភាព Scope and exclusions <b class=\"req\">*</b>", x.scope, 7, "I. System and version, then its modules and features:\n1. Module\n- Feature") + area("usage", "វិសាលភាព Dimension: who will use it", x.usage, 2) + area("deliverable", "សមិទ្ធផលដែលទទួលបាន Deliverables <b class=\"req\">*</b>", x.deliverable, 2), "As on the form: list each system's modules and features."],
    ["Risks", `<table class="restable rktable"><thead><tr><th>Risk</th><th>Impact</th><th>Risk reduction action</th><th></th></tr></thead><tbody>${(x.risks?.length ? x.risks : [{}]).map(riskRow).join("")}</tbody></table><div class="filters"><button type="button" class="btn" onclick="this.closest('.wizpage').querySelector('tbody').insertAdjacentHTML('beforeend', riskRow())">＋ Add a risk</button></div>`, "Risk assessment and controlling. On Finalize they go to the version's risk register."],
    ["Development team", `<table class="restable"><thead><tr><th>Member</th><th>Responsibility</th><th>Bureau</th><th></th></tr></thead><tbody>${devTeamOf(t, x).map((r) => devRow(t, r)).join("")}</tbody></table><div class="filters"><button type="button" class="btn" onclick="this.closest('.wizpage').querySelector('tbody').insertAdjacentHTML('beforeend', devRow(findTicket('${t.id}')))">＋ Add a member</button></div>`, "Project resource: the Development team only. The PM adds the other teams' people in the charter."],
    ["Needs", `<table class="needtable"><colgroup><col><col style="width:70px"><col style="width:70px"><col style="width:100px"></colgroup><thead><tr><th>Member of other teams: what the project needs</th>${NEED_ANSWERS.map((a) => `<th>${a}</th>`).join("")}</tr></thead><tbody>${needRows}</tbody></table>${pm}`, finalize ? "The leader's answers. Decide the charter and the teams to involve; QA, Security and Deployment are added here too." : "Answer each one. Pick Don't know and the PM decides."],
    ["Dates and remark", `<div class="formgrid"><div class="field"><label>ថ្ងៃចាប់ផ្តើម Expected starting date</label><input type="date" name="in_expStart" value="${esc(x.expStart || "")}" onchange="recalcTimeline(this.form.querySelector('.tltable tbody'))"><small class="muted">Set a date, or leave it empty to let the PM manage it.</small></div>
      <div class="field"><label>ថ្ងៃបញ្ចប់ Expected completion date</label><input type="date" name="in_expEnd" value="${esc(x.expEnd || "")}" onchange="recalcTimeline(this.form.querySelector('.tltable tbody'))"><small class="muted">The deadline set by management, if any.</small></div></div>${area("remark", "កំណត់សម្គាល់ Other remark", x.remark, 2, "If any")}`, ""],
    ["Features and updates", featuresEditor(features), FEATURE_NOTE, "showFeatures"],
    ["Timeline", timelineEditor(t, tasks), TIMELINE_NOTE + " Choose the feature or update each task belongs to.", "showTimeline"],
  ];
}
function showTimeline(page) { recalcTimeline(page.querySelector(".tltable tbody")); }

// What the form says: the projects, the sections they share, the timeline.
function readInitForm(form, finalize) {
  const v = (el, n) => (el.querySelector(`[name=${n}]`)?.value || "").trim();
  recalcTimeline(form.querySelector(".tltable tbody"));
  const blocks = readInits(form).map(({ project, version, projects, relatedVersions, newProject }) => ({ project, version, projects, relatedVersions, ...(newProject ? { newProject } : {}) }));
  const needs = Object.fromEntries(NEEDS.map(([k]) => [k, form.querySelector(`[name=nd_${k}]:checked`)?.value || "Don't know"]));
  const shared = {
    problem: v(form, "in_problem"), objective: v(form, "in_objective"), scope: v(form, "in_scope"), usage: v(form, "in_usage"), deliverable: v(form, "in_deliverable"),
    risks: [...form.querySelectorAll(".rktable tbody tr")].map((tr) => ({ risk: v(tr, "rk_risk"), impact: v(tr, "rk_impact"), action: v(tr, "rk_action") })).filter((r) => r.risk),
    devTeam: [...form.querySelectorAll(".wizpage [name=dv_name]")].map((s) => ({ name: s.value, resp: v(s.closest("tr"), "dv_resp") })).filter((r) => r.name),
    needs, expStart: v(form, "in_expStart"), expEnd: v(form, "in_expEnd"), remark: v(form, "in_remark"),
  };
  const tasks = readTimeline(form, blocks[0]?.project || ""), features = readFeatures(form).map((f) => ({ ...f, project: f.project || blocks[0]?.project || "" }));
  const pm = finalize ? { charter: v(form, "in_charter"), teams: [...form.querySelectorAll("[name=related]:checked")].map((c) => c.value), startTeams: [...form.querySelectorAll("[name=relstart]:checked")].map((c) => c.value) } : null;
  return { blocks, shared, tasks, features, pm };
}
// The first problem and the step it is on, or null.
function initFormProblem(form, data, finalize) {
  const p = initProblem(data.blocks, form);
  if (p) return [0, p];
  if (!data.shared.scope) return [2, "Write the scope: the modules and features this project changes."];
  if (!data.shared.deliverable) return [2, "Write the deliverables."];
  if (data.shared.expStart && data.shared.expEnd && data.shared.expEnd < data.shared.expStart) return [6, "The expected completion date cannot be before the starting date."];
  // Every task belongs to a feature or update, so the initialization lists at least one.
  if (!(data.features || []).length) return [7, "Add at least one feature or update: every task belongs to one."];
  const rows = [...form.querySelectorAll(".tltable tbody tr")];
  for (const [i, tr] of rows.entries()) {
    const has = (n) => (tr.querySelector(`[name=${n}]`)?.value || "").trim(), title = has("tl_title");
    if (title && !has("tl_feature")) return [8, `Choose the feature or update of task No ${i + 1}.`];
    if (!title && (has("tl_owner") || has("tl_days") || has("tl_pred"))) return [8, `Describe task No ${i + 1}, or remove the line.`];
    if (title && Number(has("tl_pred")) >= i + 1) return [8, `Task No ${i + 1}: its predecessor must be a task above it.`];
    if (title && !has("tl_days")) return [8, `Give the days of task No ${i + 1}.`];
  }
  if (finalize && !data.pm.charter) return [5, "Decide whether the project needs a charter."];
  return null;
}
function initProblemShown(form, data, finalize) {
  const hit = initFormProblem(form, data, finalize);
  if (!hit) return false;
  wizGo(form.querySelectorAll(".wizstep")[hit[0]], hit[0]);
  alert(hit[1]);
  return true;
}
const longTasks = (tasks) => tasks.filter((k) => k.days > 10);
const okLong = (tasks) => !longTasks(tasks).length || confirm(`These tasks are longer than 10 working days; the template asks to split them:\n${longTasks(tasks).map((k) => `No ${k.no} ${k.title}: ${k.days} days`).join("\n")}\n\nContinue anyway?`);
const openInitForm = (title, sub, steps, submit, label, save) => {
  initDialog(title, sub, wizard(steps), submit, label);
  const form = document.querySelector("#dialog form");
  form.noValidate = true; // each step is checked on submit, and the form jumps to the step to fix
  if (form.querySelector(".fttable")) ftRefresh(form);
  recalcTimeline(form.querySelector(".tltable tbody"));
  if (save) form.closest("#dialog").querySelector("footer .btn.primary").insertAdjacentHTML("beforebegin", `${save.saved ? `<small class="muted">Draft saved ${shortDate(save.saved.savedOn)} by ${esc(save.saved.savedBy)}</small>` : ""}<button type="button" class="btn" onclick="${save.fn}">Save draft</button>`);
};
// What a saved draft keeps: the form as the leader or PM left it, unchecked, in the shape the form opens from.
function initSnapshot(form, finalize) {
  const data = readInitForm(form, finalize);
  return { list: data.blocks.map((b, i) => ({ ...b, ...data.shared, tasks: i ? [] : data.tasks, features: i ? [] : data.features, ...(data.pm || {}) })), savedOn: today(), savedBy: ROLES[role] };
}
const savedInitDraft = (t, team) => (t.initDrafts || {})[team];
function saveInitDraft(form, id, team) {
  const t = findTicket(id);
  t.initDrafts = { ...(t.initDrafts || {}), [team]: initSnapshot(form, false) };
  document.getElementById("dialog").close();
  addHistory(id, `${team}: project initialization draft saved`, "Not sent to the PM yet");
  toast(`Draft saved for ${id}. Open Draft project initialization again to continue.`);
  logAdmin(`Saved a project initialization draft for ${id}`, currentPage);
}
function saveFinalizeDraft(form, id, iniId) {
  const t = findTicket(id), ini = iniOf(t, iniId);
  ini.finalizeDraft = { ...initSnapshot(form, true).list[0], savedOn: today(), savedBy: ROLES[role] };
  document.getElementById("dialog").close();
  addHistory(id, "PM saved a finalize draft", iniLabel(ini));
  toast(`Finalize draft for ${ini.id} saved. Open Finalize again to continue.`);
  logAdmin(`Saved a finalize draft for ${ini.id}`, currentPage);
}

/* ---------- Draft (Development leader) ---------- */
// One initialization covers every project on the ticket; the leader adds a project of its own only when it needs one.
// project: drafting from one project's card starts with that project.
function draftDialog(id, team, project) {
  const t = findTicket(id), returned = teamInits(t, team).filter((x) => x.status === "Returned"), saved = savedInitDraft(t, team);
  const first = project ? [project] : draftStartProjects(t);
  const start = saved ? saved.list : returned.length ? returned : (first.length ? first : [""]).map((p) => (p ? { project: p } : {}));
  const note = returned.map((x) => `<p class="sheetreason"><b>Returned by PM:</b> ${esc(x.note || "no reason given")}</p>`).join("");
  openInitForm(`Draft project initialization · ${esc(id)}`, esc(t.title), initSteps(t, start, false).map((s, i) => (i ? s : [s[0], note + s[1], s[2]])), `confirmDraft(this,'${id}','${esc(team)}')`, "Submit to PM", { saved, fn: `saveInitDraft(this.form,'${id}','${esc(team)}')` });
}
function confirmDraft(form, id, team) {
  const t = findTicket(id), data = readInitForm(form, false);
  if (initProblemShown(form, data, false) || !okLong(data.tasks)) return;
  // A project of the ticket left out is included in this initialization; only a project not on the ticket is a mismatch.
  const planned = draftStartProjects(t), extra = planned.length ? data.blocks.map((x) => x.project).filter((p) => !planned.includes(p)) : [];
  if (extra.length && !confirm(`Not on a BA code or in the pick-up: ${extra.join(", ")}\nSubmit anyway?`)) return;
  let n = Math.max(0, ...(t.inits || []).map((x) => Number(x.id.split("-")[2]) || 0));
  const group = `${id}-G${n + 1}`, yes = needTeams(data.shared.needs, "Yes"), unsure = needTeams(data.shared.needs, "Don't know");
  t.inits = (t.inits || []).filter((x) => !(x.team === team && x.status === "Returned"));
  for (const b of data.blocks) {
    const home = (k) => data.blocks.find((x) => x.project === k.project) || data.blocks.find((x) => (x.projects || []).includes(k.project)) || data.blocks[0];
    const tasks = data.tasks.filter((k) => home(k) === b), features = data.features.filter((f) => home(f) === b);
    t.inits.push({ id: `${id}-${++n}`, team, group, ...b, ...data.shared, charter: charterFromNeeds(data.shared.needs), teams: [...new Set([...yes, ...tasks.map((k) => k.unit)])].filter((x) => x !== "Development"), unsure, tasks, features, status: "Submitted", by: ROLES[role], submittedOn: today() });
  }
  if (t.initDrafts) delete t.initDrafts[team];
  document.getElementById("dialog").close();
  addHistory(id, `${team}: project initialization drafted`, `${plural(data.blocks.length, "project")} sent to the PM to finalize`);
  finish(`Project initialization drafted for ${id}`);
}

/* ---------- Finalize (PM) ---------- */
function finalizeDialog(id, iniId) {
  const t = findTicket(id), ini = iniOf(t, iniId), saved = ini.finalizeDraft;
  openInitForm(`Finalize project initialization · ${esc(ini.id)}`, `${esc(t.title)} · drafted by ${esc(ini.by)}`, initSteps(t, [saved ? { ...ini, ...saved } : ini], true), `confirmFinalize(this,'${id}','${iniId}')`, "Finalize", { saved, fn: `saveFinalizeDraft(this.form,'${id}','${iniId}')` });
}
function confirmFinalize(form, id, iniId) {
  const t = findTicket(id), ini = iniOf(t, iniId), data = readInitForm(form, true);
  if (initProblemShown(form, data, true) || !okLong(data.tasks)) return;
  for (const k of ["dimension", "size", "effort", "effortUnit", "finalizeDraft"]) delete ini[k]; // the old size fields are replaced by the timeline
  Object.assign(ini, data.blocks[0], data.shared, { tasks: data.tasks.map((k) => ({ ...k, project: (data.blocks[0].projects || []).includes(k.project) ? k.project : ini.project })), features: data.features.map((f) => ({ ...f, project: (data.blocks[0].projects || []).includes(f.project) ? f.project : ini.project })), charter: data.pm.charter, teams: data.pm.teams, startTeams: data.pm.startTeams.filter((x) => data.pm.teams.includes(x)), unsure: [] });
  // The same draft's other projects still waiting take the PM's corrections to the shared sections.
  for (const x of t.inits) if (x !== ini && x.group && x.group === ini.group && x.status === "Submitted") Object.assign(x, data.shared);
  document.getElementById("dialog").close();
  approveInit(id, iniId);
  // The risks go to the version's risk register.
  const label = iniLabel(ini);
  if (ini.version) for (const r of ini.risks || []) if (!db.risks.some((x) => x.version === label && x.title === r.risk)) db.risks.push({ id: newReference("risks"), version: label, title: r.risk, severity: r.impact, owner: ini.by || "Development", status: "Open", action: r.action });
}

/* ---------- View ---------- */
// Each feature or update with its reference and commits, and the tasks under it (the live tasks once created, else the timeline); then the tasks under none.
function featureTree(t, ini) {
  const feats = (ini.features || []).map((f) => ({ ...f, project: f.project || ini.project }));
  if (!feats.length) return '<span class="muted">None listed</span>';
  const made = db.tasks.filter((x) => x.ticket === t.id && (x.featureInit || x.init) === ini.id), tasks = made.length ? made : ini.tasks || [];
  const line = (k) => `<li>${esc(k.title)} <small class="muted">${esc(TEAMS[k.unit]?.label || k.unit)}${k.owner ? " · " + esc(k.owner) : ""}${k.status ? " · " + esc(k.status) : ""}</small></li>`;
  const loose = tasks.filter((k) => !feats.some((f) => sameFeature(f, k.feature)));
  return `<div class="ftree">${feats.map((f) => { const under = tasks.filter((k) => sameFeature(f, k.feature)); return `<div class="ftnode"><div><code>${esc(featRef(f))}</code> ${pill(f.type || "Feature", f.type === "Update" ? "amber" : "blue")} ${esc(f.title)}${f.project !== ini.project ? ` <small class="muted">${esc(f.project)}</small>` : ""}</div>${commitHistory(featRef(f))}${under.length ? `<ul class="fttasks">${under.map(line).join("")}</ul>` : '<small class="muted">No task under it yet</small>'}</div>`; }).join("")}${loose.length ? `<div class="ftnode"><div class="muted">Not under a feature</div><ul class="fttasks">${loose.map(line).join("")}</ul></div>` : ""}</div>`;
}
function viewInit(id, iniId) {
  const t = findTicket(id), ini = iniOf(t, iniId), needs = needsOf(t, ini);
  const row = (k, v) => `<dt>${k}</dt><dd>${v || "—"}</dd>`, pre = (x) => (x ? `<span class="prewrap">${esc(x)}</span>` : "");
  const table = (head, rows) => (rows.length ? sampleRows([head, ...rows]) : "—");
  initDialog(`Project initialization · ${esc(ini.id)}`, `${esc(t.title)} · ${initPill(ini)}`,
    `${ini.status === "Returned" ? `<p class="sheetreason"><b>Returned:</b> ${esc(ini.note || "")}</p>` : ""}<dl class="pteam">
    ${row("Project", esc(ini.project) + (knownProject(ini.project) ? ` <small class="muted">${esc(knownProject(ini.project).code)}</small>` : ' <small class="muted">new project</small>'))}${row("Version", esc(ini.version) || '<span class="muted">Not decided yet</span>')}
    ${row("Problem statement", pre(ini.problem))}${row("Objective", pre(ini.objective))}${row("Scope and exclusions", pre(ini.scope))}${row("Dimension", pre(ini.usage))}${row("Deliverables", pre(ini.deliverable))}
    ${row("Risks", table(["Risk", "Impact", "Action"], (ini.risks || []).map((r) => [esc(r.risk), esc(r.impact), esc(r.action)])))}
    ${row("Development team", table(["Member", "Responsibility"], (ini.devTeam || []).map((r) => [esc(r.name), esc(r.resp)])))}
    ${row("Needs", NEEDS.map(([k, q]) => `${esc(q)}: <b>${esc(needs[k])}</b>`).join("<br>"))}${row("Charter", esc(ini.charterId || ini.charter))}${row("Related teams", esc((ini.teams || []).join(", ")))}${row("Related projects", esc(relatedText(ini)))}
    ${row("Expected dates", `${ini.expStart ? shortDate(ini.expStart) : "PM manages"} → ${ini.expEnd ? shortDate(ini.expEnd) : "no deadline"}`)}${row("Other remark", pre(ini.remark))}
    ${row("Features and updates", featureTree(t, ini))}
    ${row("Timeline", table(["No", "Item", "Pred.", "Days", "Start", "Finish"], (ini.tasks || []).map((k, i) => [k.no || i + 1, `${k.feature && (ini.features || []).find((f) => sameFeature(f, k.feature)) ? `<b>${esc(featKey((ini.features || []).find((f) => sameFeature(f, k.feature))))}</b> ` : ""}${TEAMS[k.unit]?.label || esc(k.unit)}: ${esc(k.title)}${k.owner ? ` <small class="muted">${esc(k.owner)}</small>` : ""}`, k.pred || "—", k.days || "—", k.start ? shortDate(k.start) : "—", k.due ? shortDate(k.due) : "—"])))}
    ${row("Drafted by", `${esc(ini.by)}${ini.submittedOn ? ", " + shortDate(ini.submittedOn) : ""}`)}${ini.finalizedOn ? row("Finalized", `${shortDate(ini.finalizedOn)} by ${esc(ini.finalizedBy)}`) : ""}</dl>`);
}
