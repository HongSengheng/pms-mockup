/* ---------- Project Charter form: DICT's paper charter, section by section ---------- */
// What the system already knows is pulled in (project, ticket, initializations, risk register, crews, SDLC plan, tasks).
// The PM types the rest, and can overwrite anything pulled. A saved value is kept as typed: the charter is a signed paper.

// [key, Khmer label, English label, kind, where a pulled value comes from]
const CHARTER_FIELDS = [
  ["sponsor", "អ្នកឧបត្ថម្ភគម្រោង", "Project sponsor", "text"],
  ["owner", "អ្នកគ្រប់គ្រងគម្រោង", "Project owner (requester)", "text", "Project record"],
  ["leader", "អ្នកដឹកនាំគម្រោង", "Project leader", "text", "Default"],
  ["coordinators", "អ្នកសម្របសម្រួលគម្រោង", "Project coordinators", "text", "Project record"],
  ["requestedOn", "កាលបរិច្ឆេទស្នើសុំ", "Request date", "date", "Ticket"],
  ["problem", "សេចក្តីអំពីបញ្ហា", "Problem statement", "area", "Ticket"],
  ["problemRef", "ឯកសារយោង", "Reference (MoM, letter, DT)", "text", "Ticket"],
  ["objective", "គោលបំណង", "Objective", "area", "Ticket"],
  ["scope", "ទំហំសកម្មភាព", "Scope and exclusions", "area", "Project initialization"],
  ["usage", "វិសាលភាពនៃការប្រើប្រាស់និងក្រុមដែលត្រូវប្រើ", "Scope of usage and user reach", "area", "Project record"],
  ["deliverables", "សមិទ្ធផលដែលទទួលបាន", "Deliverables", "area", "Project initialization"],
];
const CHARTER_LABEL = Object.fromEntries(CHARTER_FIELDS.map(([k, , en]) => [k, en]));

// The ticket, the project and the initializations behind a charter.
const charterTicket = (c) => findTicket(c.ticket) || [...db.actions, ...db.unplanned].find((t) => (t.inits || []).some((x) => x.charterId === c.id || iniLabel(x) === c.version));
const charterInits = (c) => { const t = charterTicket(c); return (t?.inits || []).filter((x) => x.status === "Approved" && (x.charterId === c.id || iniLabel(x) === c.version || (c.covers || []).includes(iniLabel(x)))); };
const charterProject = (c) => db.projects.find((p) => p.name === versionOfCharter(c)?.project);

// The value the system can offer for a field, or "" when the PM has to type it.
function charterPull(c, key) {
  const t = charterTicket(c), p = charterProject(c), inits = charterInits(c), many = inits.length > 1;
  // What the Development leader wrote in the project initialization comes first.
  const first = (k) => inits.map((x) => x[k]).find((x) => x && String(x).trim()) || "", uniq = (k) => [...new Set(inits.map((x) => x[k]).filter(Boolean))];
  switch (key) {
    case "owner": return p?.owner ? `${p.owner}` : "";
    case "leader": return "IT Director";
    case "coordinators": return p?.coordinators || "";
    case "requestedOn": return t?.requestedOn || t?.decisionOn || "";
    case "problem": return first("problem") || t?.impact || "";
    case "problemRef": return [t?.decisionRef, ...(t?.refDocs || []).map((d) => d.title)].filter(Boolean).join("; ");
    case "objective": return first("objective") || t?.outcome || "";
    case "scope": return uniq("scope").length === 1 && many ? uniq("scope")[0] : inits.map((x, i) => `${many ? ["I", "II", "III", "IV", "V"][i] + ". " : ""}${iniLabel(x)}: ${x.scope}`).join("\n");
    case "usage": return first("usage") || (p ? `${p.type || ""} system for ${p.targetUsers || "its users"}` : "");
    case "deliverables": return uniq("deliverable").length === 1 ? uniq("deliverable")[0] : inits.map((x) => (many ? `${iniLabel(x)}: ` : "") + (x.deliverable || "")).filter((x) => x.trim()).join("\n");
  }
  return "";
}
// What the charter says: the PM's text when saved, else what the system offers.
const charterValue = (c, key) => (c[key] !== undefined && c[key] !== "" ? c[key] : charterPull(c, key));
const charterPulled = (c, key) => (c[key] === undefined || c[key] === "") && !!charterPull(c, key);

// Project resource: the PM, the coordinators, each team's chief, leader and members on the ticket.
function charterPullResource(c) {
  const t = charterTicket(c), rows = [], seen = new Set();
  const add = (name, role, resp, group) => { name = String(name || "").trim(); if (!name || seen.has(name + "|" + group)) return; seen.add(name + "|" + group); rows.push({ name, position: officers.find((o) => o.name === name)?.access || role, resp, group }); };
  add(c.pm, "Project Manager", "Manage and follow up the project", "Project management team");
  for (const n of String(charterValue(c, "coordinators") || "").split(/[,/]/)) add(n, "Project Coordinator", "Coordinate the project", "Project management team");
  for (const team of Object.keys(TEAMS)) {
    const a = (t?.assign || []).find((x) => x.team === team);
    if (!a) continue;
    const bureau = TEAMS[team].bureau, chief = officers.find((o) => o.active && o.bureau === bureau && o.access === "Bureau Chief");
    const leaders = [a.leader, a.colead, ...(a.crews || []).flatMap((x) => [x.leader, x.colead]), ...(a.codes || []).map((x) => x.leader)].flatMap((x) => String(x || "").split(","));
    const members = [...(a.members || []), ...(a.crews || []).flatMap((x) => x.members || []), ...(a.codes || []).flatMap((x) => x.members || [])];
    if (chief) add(chief.name, "Bureau Chief", `Lead and coordinate the ${team} team`, bureau);
    // Development: the responsibilities the leader gave in the project initialization.
    if (team === "Development") for (const r of charterInits(c).flatMap((x) => x.devTeam || [])) add(r.name, "", r.resp || "Development", bureau);
    for (const n of leaders) add(n, "Team Leader", `${team}: lead`, bureau);
    for (const n of members) add(n, "Team Member", team, bureau);
  }
  return rows;
}
const charterResource = (c) => c.resource || charterPullResource(c);

// The version's risks from the risk register, with the impact and the action to reduce each.
const charterRisks = (c) => db.risks.filter((r) => [c.version, ...(c.covers || [])].includes(r.version) && r.status !== "Closed");

// Milestones are the SDLC plan: a start (typed, or the day after what it waits for) and its due date.
function activityStart(v, a) {
  if (a.start) return { on: a.start, auto: false };
  const plan = workflows[v.id] || [], before = a.after.map((k) => plan.find((x) => x.key === k)).filter((x) => x?.on && x.due).map((x) => x.due).sort().pop();
  return { on: before ? addDays(before, 1) : v.start || "", auto: true };
}
function charterMilestones(c) {
  const v = versionOfCharter(c);
  return v ? (workflows[v.id] || []).filter((a) => a.on).map((a) => ({ name: info(a.key)[1], start: activityStart(v, a).on, due: a.due })) : [];
}
const charterStart = (c) => charterMilestones(c).map((m) => m.start).filter(Boolean).sort()[0] || versionOfCharter(c)?.start || "";

// Timeline annex: as the PM saved it; else the initializations' timelines, read from the tasks they became on the
// ticket (so a task changed since shows as it is now); before finalize made any task, from the initializations.
function charterPullTimeline(c) {
  const t = charterTicket(c), inits = charterInits(c), initIds = inits.map((x) => x.id);
  const groupOf = (initId) => (t?.inits || []).find((x) => x.id === initId)?.group || initId;
  const planned = inits.some((x) => (x.tasks || []).length), names = [c.version, ...(c.covers || [])], live = (k) => !/Cancel/i.test(k.status || "");
  // A charter from before the initialization had a timeline: its versions' tasks on the ticket.
  const tasks = planned ? db.tasks.filter((k) => initIds.includes(k.init) && live(k)) : db.tasks.filter((k) => ((t && k.ticket === t.id) || names.includes(k.version)) && live(k));
  const lines = tasks.length
    ? tasks.map((k) => ({ title: k.title, unit: k.unit, owner: k.owner || "", project: k.project || "", start: k.start || k.assignedOn || "", due: k.due || "", days: k.days || (k.start && k.due ? workdaysBetween(k.start, k.due) : ""), no: k.no || 0,
        key: k.init && k.no ? groupOf(k.init) + ":" + k.no : k.id, predKey: k.init && k.pred ? groupOf(k.init) + ":" + k.pred : "" }))
    : inits.filter((x) => (x.tasks || []).length).flatMap((x) => x.tasks.map((k) => ({ ...k, key: (x.group || x.id) + ":" + k.no, predKey: k.pred ? (x.group || x.id) + ":" + k.pred : "" })));
  // A task of a group of drafts appears once; order by start date, then by the initialization's No.
  const seen = new Set(), unique = lines.filter((k) => !seen.has(k.key) && seen.add(k.key)).sort((a, b) => (a.start || a.due || "9").localeCompare(b.start || b.due || "9") || (a.no || 0) - (b.no || 0));
  const numberOf = Object.fromEntries(unique.map((k, i) => [k.key, i + 1]));
  return unique.map(({ key, predKey, ...k }, i) => ({ ...k, no: i + 1, pred: numberOf[predKey] || "" }));
}
const charterTimelineLines = (c) => c.timeline || charterPullTimeline(c);
// For the page and the print: the team before the item.
const charterTimeline = (c) => charterTimelineLines(c).map((k) => ({ ...k, title: k.unit ? `${k.unit}: ${k.title}` : k.title, days: k.days || daysOf(k.start, k.due) }));
const charterProjects = (c) => [...new Set([versionOfCharter(c)?.project || "", ...charterInits(c).flatMap((x) => [x.project, ...(x.projects || [])]), ...charterTimelineLines(c).map((k) => k.project)].filter(Boolean))];
const daysOf = (from, to) => (from && to ? dayDiff(from, to) + 1 : "");

// The papers behind the charter: the ticket's reference documents and its MoM / DT documents.
function charterAttachments(c) {
  const t = charterTicket(c);
  return [...(t?.refDocs || []).map((d) => ({ type: d.type, title: d.title, path: d.path })),
    ...db.documents.filter((d) => t && d.ticket === t.id && /MoM|DT|Letter|Request/i.test(d.type)).map((d) => ({ type: d.type, title: d.title, path: d.link }))];
}

/* ---------- What a change looks like: the text the Director signed, field by field ---------- */
const charterSnap = (c) => ({ ...Object.fromEntries(CHARTER_FIELDS.map(([k]) => [k, String(charterValue(c, k) || "")])), resource: JSON.stringify(charterResource(c)), timeline: c.timeline ? JSON.stringify(c.timeline) : "" });
function charterTextChanges(c) {
  if (!c.baselineText) return c.baselineScope !== undefined && (c.objective || "") !== c.baselineScope ? ["Objective and scope changed"] : [];
  const now = charterSnap(c);
  return Object.keys(now).filter((k) => (k !== "timeline" || k in c.baselineText || now[k]) && (c.baselineText[k] ?? "") !== now[k]).map((k) => `${k === "resource" ? "Project resource" : k === "timeline" ? "Timeline annex" : CHARTER_LABEL[k]} changed`);
}

/* ---------- Charter Detail: the form as it is printed ---------- */
const canEditCharter = (c) => allowed("projects") && (!awaitingApproval(c) || role === "admin");
const fromTag = (c, key) => (charterPulled(c, key) ? ` <small class="pulled" title="Filled in from the ${CHARTER_FIELDS.find((f) => f[0] === key)[4]}. Edit the charter to change it.">from ${CHARTER_FIELDS.find((f) => f[0] === key)[4]}</small>` : "");
const khEn = (key) => { const f = CHARTER_FIELDS.find((x) => x[0] === key); return `<span class="kh">${f[1]}</span> <span class="en">${f[2]}</span>`; };
// The paper's sections, grouped as the steps of the form and the sections of the page.
const CHARTER_GROUPS = [
  ["Project and sponsor", "ព័ត៌មានគម្រោង", ["sponsor", "owner", "leader", "coordinators", "requestedOn"]],
  ["Problem and objective", "បញ្ហា និងគោលបំណង", ["problem", "problemRef", "objective"]],
  ["Scope and deliverables", "ទំហំសកម្មភាព និងសមិទ្ធផល", ["scope", "usage", "deliverables"]],
];
const chField = (key) => CHARTER_FIELDS.find((f) => f[0] === key);
// The page's sections in the paper's order; the strip at the top jumps to each.
const CHARTER_PAGE = ["Project and sponsor", "Problem and objective", "Scope and deliverables", "Risks", "Project resource", "Milestones", "Approval", "Timeline annex", "Attachments"];
const secTitle = (n, kh, en) => `<span class="secno">${n}</span><span class="kh">${kh}</span> ${en}`;
const charterNav = () => `<nav class="chnav" aria-label="Charter sections">${CHARTER_PAGE.map((x, i) => `<a class="link" onclick="document.getElementById('chsec${i + 1}')?.scrollIntoView({behavior:'smooth'})">${i + 1}. ${x}</a>`).join("")}</nav>`;
function charterForm(c) {
  const v = versionOfCharter(c), p = charterProject(c);
  const val = (key) => { const x = charterValue(c, key); return x ? (chField(key)[3] === "date" ? shortDate(x) + " " + x.slice(0, 4) : `<span class="prewrap">${esc(x)}</span>`) + fromTag(c, key) : '<span class="muted">To be filled in by the PM</span>'; };
  const cell = (key) => `<th>${khEn(key)}</th><td>${val(key)}</td>`;
  const header = `<table class="chhead"><tbody>
    <tr><th><span class="kh">ឈ្មោះគម្រោង</span> <span class="en">Project name</span></th><td colspan="3"><b class="kh">${esc(p?.nameKh || "")}</b> / ${esc(v?.project || c.version)}</td></tr>
    <tr><th><span class="kh">លេខកូដគម្រោង</span> <span class="en">Project code · version</span></th><td>${esc(p?.code || "—")} · ${esc(v?.version || "")}</td>${cell("requestedOn")}</tr>
    <tr>${cell("sponsor")}${cell("owner")}</tr>
    <tr>${cell("leader")}${cell("coordinators")}</tr>
    <tr><th><span class="en">Project Manager (DICT)</span></th><td colspan="3">${esc(c.pm || "—")}</td></tr></tbody></table>`;
  const item = (key, extra = "") => `<div class="chitem"><h5>${khEn(key)}</h5><p>${val(key)}</p>${extra}</div>`;
  const group = (i, body) => `<section class="chgroup" id="chsec${i + 1}"><h4>${secTitle(i + 1, CHARTER_GROUPS[i][1], CHARTER_GROUPS[i][0])}</h4>${body}</section>`;
  const ref = charterValue(c, "problemRef") ? `<p class="muted">Reference: ${esc(charterValue(c, "problemRef"))}${fromTag(c, "problemRef")}</p>` : "";
  return group(0, header) + group(1, item("problem", ref) + item("objective")) + group(2, item("scope") + item("usage") + item("deliverables"));
}
function charterRiskPanel(c, edit) {
  const rows = charterRisks(c).map((r) => [`<a class="link" onclick="openForm('risks','${r.id}')">${esc(r.title)}</a>`, esc(r.severity || ""), r.action ? `<span class="prewrap">${esc(r.action)}</span>` : '<span class="muted">Not given</span>']);
  return anchored(4, panel(secTitle(4, "ការវាយតម្លៃនិងគ្រប់គ្រងហានិភ័យ", "Risk assessment and controlling"), `<p class="muted">From the version's risk register.${edit ? " Add or change a risk there; it shows here." : ""}</p>` +
    sampleRows([["Risk", "Impact", "Risk reduction action"], ...rows], "No open risks in the risk register.") + (edit ? `<div class="filters">${button("＋ Add risk", `addCharterRisk('${c.id}')`)}</div>` : "")));
}
function charterResourcePanel(c, edit) {
  const rows = charterResource(c).map((r, i) => [i + 1, esc(r.name), esc(r.position), esc(r.resp), esc(r.group)]);
  return anchored(5, panel(secTitle(5, "ធនធានគម្រោង", "Project resource"), `<p class="muted">${c.resource ? "As saved by the PM." : "From the ticket's teams and the project record. Edit the charter to change it."}</p>` +
    sampleRows([["#", "Member", "Position and role", "Responsibility", "Bureau or group"], ...rows], "Nobody on the ticket yet.") + (edit ? `<div class="filters">${button("Edit project resource", `charterEditDialog('${c.id}',3)`)}</div>` : "")));
}
function charterMilestonePanel(c) {
  const ms = charterMilestones(c), done = charterTarget(c);
  return anchored(6, panel(secTitle(6, "គោលដៅសំខាន់ៗ", "Milestones"), `<div class="cards">${metric("Expected starting date", charterStart(c) ? shortDate(charterStart(c)) + " " + charterStart(c).slice(0, 4) : "Not set", "Earliest milestone start")}${metric("Expected completion date", done ? shortDate(done) + " " + done.slice(0, 4) : "Not set", "Latest milestone due")}</div>` +
    sampleRows([["Description", "Starting date", "Completion date"], ...ms.map((m) => [esc(m.name), m.start ? shortDate(m.start) + " " + m.start.slice(0, 4) : "—", m.due ? shortDate(m.due) + " " + m.due.slice(0, 4) : '<span class="muted">Not set</span>'])], "No SDLC plan yet.") +
    `<p class="muted">The milestones are the delivery plan below: set each activity's start and due date there.</p>`));
}
function charterTimelinePanel(c) {
  const rows = charterTimeline(c).map((k) => [k.no, esc(k.title) + (k.project && k.project !== versionOfCharter(c)?.project ? ` <small class="muted">${esc(k.project)}</small>` : ""), k.pred || "—", k.days || "—", k.start ? khDate(k.start) : "—", k.due ? khDate(k.due) : "—"]);
  const from = c.timeline ? "As saved by the PM." : charterInits(c).some((x) => (x.tasks || []).length) ? "From the timeline in the project initialization (the tasks it made on the ticket)." : "No initialization timeline for this charter, so from the ticket's tasks.";
  return anchored(8, panel(secTitle(8, "បន្ទាត់ពេលវេលា", "Timeline annex"), `<p class="muted">${from} It prints as the annex with a month-by-month chart.</p>` +
    sampleRows([["No", "Item", "Predecessor", "Days", "Start", "Finish"], ...rows], "No timeline yet. Add it in Edit charter, or let the initialization fill it in.") +
    (canEditCharter(c) ? `<div class="filters">${button("Edit timeline", `charterEditDialog('${c.id}',4)`)}</div>` : "")));
}
function charterAttachPanel(c) {
  const list = charterAttachments(c);
  return anchored(9, panel(secTitle(9, "ឯកសារភ្ជាប់", "Attachments"), list.length ? `<ul class="attlist">${list.map((d) => `<li><b>${esc(d.type)}</b> ${esc(d.title)}${d.path ? ` <span class="docpath">${esc(d.path)}</span>` : ""}</li>`).join("")}</ul>` : `<p class="muted">No MoM, letter or DT on the ticket. Add them to the ticket's reference documents or the Documents register.</p>`));
}

const anchored = (n, html) => html.replace('<section class="panel">', `<section class="panel" id="chsec${n}">`);
function addCharterRisk(id) { openForm("risks", null, { version: db.charters.find((x) => x.id === id).version, status: "Open" }); }

/* ---------- The charter form in steps: used by Create charter and Edit charter ---------- */
// A numbered list of steps on the left, one step shown at a time, Back and Next at the bottom of each.
function wizard(steps, start = 0) {
  const nav = steps.map(([title], i) => `<button type="button" class="wizstep${i === start ? " on" : ""}" onclick="wizGo(this,${i})"><b>${i + 1}</b><span>${title}</span><small class="wizmark"></small></button>`).join("");
  const pages = steps.map(([title, html, note, onshow], i) => `<section class="wizpage" data-step="${i}"${onshow ? ` data-onshow="${onshow}"` : ""}${i === start ? "" : " hidden"}><h4>${i + 1}. ${title}</h4>${note ? `<p class="muted">${note}</p>` : ""}${html}
    <div class="wizmove">${i ? `<button type="button" class="btn" onclick="wizGo(this,${i - 1})">Back</button>` : "<span></span>"}${i < steps.length - 1 ? `<button type="button" class="btn" onclick="wizGo(this,${i + 1})">Next: ${steps[i + 1][0]}</button>` : ""}</div></section>`).join("");
  return `<div class="wiz chtemplate" oninput="wizMarks(this)"><nav class="wiznav" aria-label="Steps">${nav}</nav><div class="wizbody">${pages}</div></div>`;
}
function wizGo(el, i) {
  const w = el.closest(".wiz");
  w.querySelectorAll(".wizpage").forEach((p, n) => (p.hidden = n !== i));
  w.querySelectorAll(".wizstep").forEach((b, n) => b.classList.toggle("on", n === i));
  const page = w.querySelectorAll(".wizpage")[i];
  if (page.dataset.onshow) window[page.dataset.onshow](page); // e.g. the timeline recounts its projects
  el.closest(".trace")?.scrollTo({ top: 0 });
}
// Each step shows how many charter fields are still empty.
function wizMarks(w) {
  w.querySelectorAll(".wizpage").forEach((p, n) => {
    const fields = [...p.querySelectorAll("[name^=ch_]")], empty = fields.filter((x) => !x.value.trim()).length, mark = w.querySelectorAll(".wizmark")[n];
    mark.textContent = !fields.length ? "" : empty ? `${empty} to fill in` : "✓ Filled in";
    mark.classList.toggle("ok", !!fields.length && !empty);
  });
}
// One field: what was saved, else what the system offers (data-auto: it follows the projects ticked until typed in).
function charterInput(c, key, saved) {
  const [, kh, en, kind, from] = chField(key), has = saved && saved[key] !== undefined && saved[key] !== "";
  const pulled = charterPull(c, key) || "", value = esc(has ? saved[key] : pulled), auto = !has && from ? ' data-auto="1" oninput="delete this.dataset.auto"' : "";
  const hint = !has && from && pulled ? `<small class="muted">Filled in from the ${from}; change it if needed.</small>` : "";
  const control = kind === "area" ? `<textarea name="ch_${key}" rows="${key === "scope" ? 6 : 3}"${auto}>${value}</textarea>` : `<input type="${kind}" name="ch_${key}" value="${value}"${auto}>`;
  return `<div class="field${kind === "area" ? " wide" : ""}"><label><span class="kh">${kh}</span> ${en}</label>${control}${hint}</div>`;
}
// The charter's steps: three groups of the paper's sections, then the project resource.
function charterSteps(c, saved, people, refill, lines, refillTimeline = "") {
  const v = versionOfCharter(c), p = charterProject(c);
  const id = `<dl class="chid"><dt>Project</dt><dd><b class="kh">${esc(p?.nameKh || "")}</b><br>${esc(v?.project || c.version)}</dd><dt>Code · version</dt><dd>${esc(p?.code || "—")} · ${esc(v?.version || c.version.split(" ").pop())}</dd><dt>Project Manager</dt><dd>${esc(c.pm || "—")}</dd></dl>`;
  const notes = ["Who is behind the project. The project name, code and version come from the project record.", "Why the project is needed and what it should achieve. Cite the MoM, letter or DT it comes from.", "What is in and out of scope, who will use it and what is delivered. List each system's modules and features as on the paper."];
  const groups = CHARTER_GROUPS.map(([en, , keys], i) => [en, (i ? "" : id) + `<div class="formgrid">${keys.map((k) => charterInput(c, k, saved)).join("")}</div>`, notes[i]]);
  const resource = ["Project resource", `<table class="restable"><thead><tr><th>Member</th><th>Position and role</th><th>Responsibility</th><th>Bureau or group</th><th></th></tr></thead><tbody>${people.map(resourceRow).join("")}</tbody></table>
    <div class="filters">${button("＋ Add a person", "addResourceRow()")}<button type="button" class="btn" onclick="${refill}">Fill again from the ticket</button></div>`, "Everyone on the project, as on the paper: correct positions (rank) and responsibilities, add people not on the ticket."];
  const t = charterTicket(c) || { id: c.ticket || "", assign: [] };
  const timeline = ["Timeline", timelineEditor(t, lines || charterTimelineLines(c), charterProjects(c), `<button type="button" class="btn" onclick="${refillTimeline}">Fill again from the ticket</button>`), TIMELINE_NOTE + " This is the annex the charter prints.", "showTimeline"];
  return { groups, resource, timeline };
}

/* ---------- Edit the charter ---------- */
function charterEditDialog(id, start = 0) {
  const c = db.charters.find((x) => x.id === id);
  if (!canEditCharter(c)) return alert("The charter is waiting for signatures, so it cannot be changed now.");
  const saved = Object.fromEntries(CHARTER_FIELDS.map(([k]) => [k, c[k]])), { groups, resource, timeline } = charterSteps(c, saved, charterResource(c), `refillResource('${id}')`, charterTimelineLines(c), `refillTimeline(this.form, charterPullTimeline(db.charters.find((x) => x.id === '${id}')), '${charterTicket(c)?.id || ""}')`);
  initDialog(`Edit charter · ${esc(c.id)}`, esc(c.version), wizard([...groups, resource, timeline], start), `saveCharterForm(this,'${id}')`, "Save charter");
  recalcTimeline(document.querySelector("#dialog .tltable tbody"));
  wizMarks(document.querySelector("#dialog .wiz"));
}
function saveCharterForm(form, id) {
  const c = db.charters.find((x) => x.id === id);
  applyCharterTemplate(c, form);
  document.getElementById("dialog").close();
  toast(`Charter ${c.id} saved.`);
  logAdmin(`Changed the charter form of ${c.id}`, "charterdetail");
}
const resourceRow = (r = {}) => `<tr>${["name", "position", "resp", "group"].map((k) => `<td><input name="r_${k}" value="${esc(r[k] || "")}"></td>`).join("")}<td><button type="button" class="link" onclick="this.closest('tr').remove()" aria-label="Remove">×</button></td></tr>`;
function addResourceRow() { document.querySelector(".restable:not(.tltable) tbody").insertAdjacentHTML("beforeend", resourceRow()); }
function refillTimeline(form, lines, tid) {
  const tbody = form.querySelector(".tltable tbody"), t = findTicket(tid) || { id: "", assign: [] };
  tbody.innerHTML = (lines.length ? lines : [{}]).map((k) => tlRow(t, k)).join("");
  recalcTimeline(tbody);
}
function refillResource(id) { const c = db.charters.find((x) => x.id === id); document.querySelector(".restable:not(.tltable) tbody").innerHTML = charterPullResource(c).map(resourceRow).join(""); }

/* ---------- Print: the charter as on paper, then the timeline annex ---------- */
const khDate = (iso) => (iso ? `${shortDate(iso)} ${iso.slice(0, 4)}` : "");
function printCharter(id) {
  const c = db.charters.find((x) => x.id === id), v = versionOfCharter(c), p = charterProject(c), s = signsOf(c);
  const txt = (key) => `<p class="prewrap">${esc(charterValue(c, key) || "")}</p>`;
  const h = (key) => `<h2><span class="kh">${CHARTER_FIELDS.find((f) => f[0] === key)[1]}</span> / ${CHARTER_FIELDS.find((f) => f[0] === key)[2].toUpperCase()}</h2>`;
  const td = (key) => `<th>${CHARTER_FIELDS.find((f) => f[0] === key)[1]}</th><td>${esc(CHARTER_FIELDS.find((f) => f[0] === key)[3] === "date" ? khDate(charterValue(c, key)) : charterValue(c, key) || "")}</td>`;
  const signRow = (key, kh) => { const g = s[key]; return `<tr><th>${kh}</th><td class="ps-sigcell"></td><td>${g ? khDate(g.on) : ""}</td></tr>`; };
  const charterPage = `<header class="ps-head"><div><b>ក្រសួងសេដ្ឋកិច្ចនិងហិរញ្ញវត្ថុ</b><small>General Department of Taxation</small><small>Department of Information and Communication Technology</small></div><div class="ps-title">${PS_LOGO}<h1>ការស្នើសុំដាក់ឱ្យដំណើរការគម្រោង / Project Charter</h1></div><div class="ps-ref">ព្រះរាជាណាចក្រកម្ពុជា<small>Kingdom of Cambodia</small><small>${esc(c.id)}</small></div></header>
    <table class="ps-table ps-headtable"><tbody><tr>${td("sponsor")}${td("owner")}</tr><tr>${td("leader")}${td("coordinators")}</tr>
      <tr><th>លេខកូដគម្រោង</th><td>${esc(p?.code || "")} · ជំនាន់ ${esc(v?.version || "")}</td>${td("requestedOn")}</tr>
      <tr><th>ឈ្មោះគម្រោង</th><td colspan="3"><b>${esc(p?.nameKh || "")}</b> / ${esc(v?.project || c.version)}</td></tr></tbody></table>` +
    h("problem") + txt("problem") + (charterValue(c, "problemRef") ? `<p><i>Reference: ${esc(charterValue(c, "problemRef"))}</i></p>` : "") +
    h("objective") + txt("objective") + h("scope") + txt("scope") + h("usage") + txt("usage") + h("deliverables") + txt("deliverables") +
    `<h2>ការវាយតម្លៃនិងគ្រប់គ្រងហានិភ័យ / RISK ASSESSMENT AND CONTROLLING</h2>` + printRows(["ហានិភ័យ / Risk", "កម្រិតប៉ះពាល់ / Impact", "សកម្មភាពកាត់បន្ថយហានិភ័យ / Risk Deduction Actions"], charterRisks(c).map((r) => [esc(r.title), esc(r.severity || ""), esc(r.action || "")])) +
    `<h2>ធនធានគម្រោង / PROJECT RESOURCE</h2>` + printRows(["សមាជិក / Member", "តួនាទី / Position and Role", "ការទទួលខុសត្រូវ / Responsibility", "ការិយាល័យ/ក្រុម / Bureau or Group"], charterResource(c).map((r, i) => [`${i + 1}. ${esc(r.name)}`, esc(r.position), esc(r.resp), esc(r.group)])) +
    `<table class="ps-table ps-dates"><thead><tr><th>ថ្ងៃចាប់ផ្តើមដែលរំពឹងទុក / EXPECTED STARTING DATE</th><th>ថ្ងៃបញ្ចប់ដែលរំពឹងទុក / EXPECTED COMPLETION DATE</th></tr></thead><tbody><tr><td>${khDate(charterStart(c))}</td><td>${khDate(charterTarget(c))}</td></tr></tbody></table>` +
    `<h2>គោលដៅសំខាន់ៗ / MILESTONES</h2>` + printRows(["ពិពណ៌នា / Description", "កាលបរិច្ឆេទចាប់ផ្តើម / Starting Date", "កាលបរិច្ឆេទបញ្ចប់ / Completion Date"], charterMilestones(c).map((m) => [esc(m.name), khDate(m.start), khDate(m.due)])) +
    `<h2>ការអនុម័ត / APPROVAL: An agreement to start the project</h2><table class="ps-table ps-approval"><thead><tr><th></th><th>ហត្ថលេខា និងឈ្មោះ / Signature and Name</th><th>កាលបរិច្ឆេទ / Date</th></tr></thead><tbody>${signRow("deputy", "អនុប្រធាននាយកដ្ឋានបច្ចេកវិទ្យាព័ត៌មាន<br><small>Deputy Director</small>")}${signRow("director", "ប្រធាននាយកដ្ឋានបច្ចេកវិទ្យាព័ត៌មាន<br><small>Director</small>")}</tbody></table>`;
  printSheet(charterPage + charterAnnex(c, v, p));
}
// The annex: numbered tasks with days, start and finish, and a bar in each month they run; three signatures.
function charterAnnex(c, v, p) {
  const rows = charterTimeline(c), dates = rows.flatMap((k) => [k.start, k.due]).filter(Boolean).sort();
  const months = [];
  if (dates.length) for (let d = dates[0].slice(0, 7); d <= dates.at(-1).slice(0, 7) && months.length < 24; ) { months.push(d); const [y, m] = d.split("-").map(Number); d = m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`; }
  const bar = (k, m) => { const a = (k.start || k.due || "").slice(0, 7), b = (k.due || k.start || "").slice(0, 7); return a && m >= a && m <= b ? '<td class="ps-bar"></td>' : "<td></td>"; };
  const label = (m) => new Date(m + "-01T00:00:00Z").toLocaleString("en", { month: "short", timeZone: "UTC" }) + (m.endsWith("-01") || m === months[0] ? " " + m.slice(2, 4) : "");
  const s = signsOf(c), signer = (key, kh, en, name) => { const g = s[key]; return `<div class="ps-sign"><b>${kh}</b><span>${en}</span><div class="ps-line ps-sigline"></div><div class="ps-line">${esc(name || "")}</div><div class="ps-line">Date: ${g ? khDate(g.on) : ""}</div></div>`; };
  return `<div class="ps-break"></div><header class="ps-head"><div><b>DICT</b><small>${esc(p?.code || "")} · ជំនាន់ ${esc(v?.version || "")}</small></div><div class="ps-title"><h1>${esc(p?.nameKh || "")} / ${esc(v?.project || c.version)}</h1><small>បន្ទាត់ពេលវេលា / Timeline</small></div><div class="ps-ref">${esc(c.id)}<small>${khDate(charterValue(c, "requestedOn"))}</small></div></header>
    <table class="ps-table ps-gantt"><thead><tr><th>No</th><th>Item</th><th>Predecessor</th><th>Days</th><th>Start</th><th>Finish</th>${months.map((m) => `<th>${label(m)}</th>`).join("")}</tr></thead><tbody>${rows.map((k, i) => `<tr><td>${k.no || i + 1}</td><td>${esc(k.title)}</td><td>${k.pred || ""}</td><td>${k.days || ""}</td><td>${k.start ? shortDate(k.start) : ""}</td><td>${k.due ? shortDate(k.due) : ""}</td>${months.map((m) => bar(k, m)).join("")}</tr>`).join("") || `<tr><td colspan="${6 + months.length}">No tasks yet.</td></tr>`}</tbody></table>
    <section class="ps-signs">${signer("director", "បានឃើញ និងឯកភាព", "Approved: Director", "")}${signer("deputy", "បានឃើញ និងត្រួតពិនិត្យត្រឹមត្រូវ", "Verified: Deputy Director", "")}${signer("pm", "អ្នករៀបចំរបាយការណ៍", "Prepared by: Project Manager", s.pm?.by || c.pm)}</section>`;
}

/* ---------- Create charter: review the template first, or save it as a draft to create later ---------- */
// A charter not created yet, for what the template can fill in: the base initialization and the ones it also covers.
function tempCharter(tid, baseId, coverIds = []) {
  const t = findTicket(tid), base = iniOf(t, baseId), p = db.projects.find((x) => x.name === base.project);
  return { id: "", version: iniLabel(base), covers: coverIds.map((i) => iniOf(t, i)).filter(Boolean).map(iniLabel), ticket: t.id, base: base.id, pm: String(p?.managers || "").split(",")[0].trim() };
}
const checkedCovers = (form) => [...form.querySelectorAll("[name=cover]:checked")].map((x) => x.value);
// The Create charter steps for the template: saved draft values, else what the system offers.
function charterTemplateSteps(tid, baseId, draft) {
  const c = tempCharter(tid, baseId, draft?.coverIds || []);
  return charterSteps(c, draft?.fields, draft?.resource || charterPullResource(c), `refillTemplateResource(this.form,'${tid}','${baseId}')`, draft?.timeline || charterPullTimeline(c), `refillTimeline(this.form, charterPullTimeline(tempCharter('${tid}','${baseId}',checkedCovers(this.form))), '${tid}')`);
}
const readResource = (form) => [...form.querySelectorAll(".restable:not(.tltable) tbody tr")].map((tr) => Object.fromEntries(["name", "position", "resp", "group"].map((k) => [k, tr.querySelector(`[name=r_${k}]`).value.trim()]))).filter((r) => r.name);
const readTemplate = (form) => ({ fields: Object.fromEntries(CHARTER_FIELDS.map(([k]) => [k, form[`ch_${k}`].value.trim()])), resource: readResource(form), timeline: readTimeline(form) });
// Ticking another project to cover refills what the PM has not typed in.
function refreshCharterTemplate(form, tid, baseId) {
  const c = tempCharter(tid, baseId, checkedCovers(form));
  for (const el of form.querySelectorAll(".chtemplate [data-auto]")) el.value = charterPull(c, el.name.slice(3)) || "";
}
function refillTemplateResource(form, tid, baseId) { form.querySelector(".restable:not(.tltable) tbody").innerHTML = charterPullResource(tempCharter(tid, baseId, checkedCovers(form))).map(resourceRow).join(""); }
function saveCharterDraft(form, tid, baseId) {
  const t = findTicket(tid), base = iniOf(t, baseId);
  base.charterDraft = { ...readTemplate(form), coverIds: checkedCovers(form), savedOn: today(), savedBy: ROLES[role] };
  addHistory(tid, "PM saved a charter draft", iniLabel(base));
  document.getElementById("dialog").close();
  toast(`Charter draft for ${iniLabel(base)} saved. Open Create charter again to continue.`);
  logAdmin(`Saved a charter draft for ${iniLabel(base)}`, currentPage);
}
// On Create: keep what the PM typed; what still equals the system's value stays linked to it.
function applyCharterTemplate(c, form) {
  if (!form.querySelector(".chtemplate")) return;
  const { fields, resource, timeline } = readTemplate(form);
  for (const [k, v] of Object.entries(fields)) { if (v !== String(charterPull(c, k) || "")) c[k] = v; else delete c[k]; }
  if (JSON.stringify(resource) !== JSON.stringify(charterPullResource(c))) c.resource = resource;
  const same = (a, b) => JSON.stringify(a.map(({ no, title, unit, owner, pred, days, start }) => [no, title, unit, owner, pred, days, start])) === JSON.stringify(b.map(({ no, title, unit, owner, pred, days, start }) => [no, title, unit, owner, pred, days, start]));
  if (!same(timeline, charterPullTimeline(c))) c.timeline = timeline; else delete c.timeline;
}

/* ---------- Add charter: pick a finalized initialization, grouped by ticket ---------- */
// Finalized initializations without a charter yet; those that need one first.
const charterCandidates = () => [...db.actions, ...db.unplanned].map((t) => ({ t, list: (t.inits || []).filter((x) => x.status === "Approved" && !x.charterId)
  .sort((a, b) => (a.charter === "Required" ? 0 : 1) - (b.charter === "Required" ? 0 : 1)) })).filter((g) => g.list.length);
function pickCharterInit() {
  const groups = charterCandidates();
  const row = (t, x) => `<tr><td><b>${esc(iniLabel(x))}</b><small class="muted">${esc(x.id)}${x.finalizedOn ? ` · finalized ${shortDate(x.finalizedOn)}` : ""}</small></td>
    <td>${x.charter === "Required" ? pill("Charter required", "amber") : pill(x.charter || "To decide")}${x.charterDraft ? " " + pill("Draft saved") : ""}</td>
    <td class="pickact"><button type="button" class="btn ${x.charter === "Required" ? "primary" : ""}" onclick="document.getElementById('dialog').close();createCharter('${t.id}','${x.id}')">${x.charterDraft ? "Continue draft" : "Create charter"}</button></td></tr>`;
  const body = groups.length ? groups.map(({ t, list }) => `<section class="pickgroup"><h4><a class="link" onclick="document.getElementById('dialog').close();traceReference('${t.id}')">${esc(t.id)}</a> <span class="kh">${esc(t.title)}</span>${t.titleEn ? ` <small class="muted">${esc(t.titleEn)}</small>` : ""}</h4>
      <table class="picktable"><tbody>${list.map((x) => row(t, x)).join("")}</tbody></table>${list.length > 1 ? `<p class="muted">One charter can cover several of these: pick the base one, then tick the others in the charter's first step.</p>` : ""}</section>`).join("")
    : `<p class="muted">No finalized project initialization is waiting for a charter. The PM finalizes the initialization in Project Initialization first.</p>`;
  initDialog("Add charter", "Pick the finalized project initialization the charter is for", body, "", "");
}

/* ---------- Change PM, signed copy, delete ---------- */
// The version is never changed: it comes from the initialization. To plan another version, create a new charter.
function charterPmDialog(id) {
  const c = db.charters.find((x) => x.id === id);
  if (!/Draft|Returned/.test(c.status) && role !== "admin") return alert("The PM can change only while the charter is a Draft or Returned.");
  initDialog(`Change PM · ${esc(c.id)}`, esc(c.version), `<div class="field"><label>Project Manager <b class="req">*</b></label><select name="pm" required>${options(namesWithAccess("Project Manager"), c.pm)}</select></div>`, `saveCharterPm(this,'${id}')`, "Save");
}
function saveCharterPm(form, id) {
  const c = db.charters.find((x) => x.id === id), was = c.pm;
  c.pm = form.pm.value;
  document.getElementById("dialog").close();
  if (was === c.pm) return;
  toast(`${c.id}: PM is now ${c.pm}.`);
  logAdmin(`Charter ${c.id}: PM ${was || "none"} → ${c.pm}`, "charterdetail");
}
// The signed paper's place on the share drive, once management has approved (the administrator: any time).
function charterCopyDialog(id) {
  const c = db.charters.find((x) => x.id === id);
  initDialog(`Signed copy · ${esc(c.id)}`, esc(c.version), `<div class="field wide"><label>Share-drive path of the signed charter <b class="req">*</b></label><input name="file" required value="${esc(c.file || "")}" placeholder="P:\\DICT-DEV-PROJECT-MANAGEMENT\\Project Charter\\${esc(c.id)}.pdf"></div>`, `saveCharterCopy(this,'${id}')`, "Save");
}
function saveCharterCopy(form, id) {
  const c = db.charters.find((x) => x.id === id), file = form.file.value.trim();
  if (!file) return alert("Enter where the signed charter is kept.");
  c.file = file;
  document.getElementById("dialog").close();
  toast(`Signed copy of ${c.id} recorded.`);
  logAdmin(`Recorded the signed copy of charter ${c.id}: ${file}`, "charterdetail");
}
// A deleted charter lets go of its initializations, so they show again in Add charter. The teams it added go too while
// still Waiting with nobody on them; a team that has started stays. Tasks always stay: they belong to the initialization.
// charterDeleteEffects says what will happen, ticket by ticket, without changing anything; the delete message uses it too.
const untouched = (a) => a.status === "Waiting" && !a.leader && !(a.members || []).length;
function charterDeleteEffects(c) {
  return [...db.actions, ...db.unplanned].map((t) => {
    const freed = (t.inits || []).filter((x) => x.charterId === c.id), removed = [], kept = [];
    for (const a of (t.assign || []).filter((a) => a.addedBy === c.id)) {
      if (!untouched(a)) kept.push(a.team);
      else if (!(a.forInits || []).some((f) => f.charter !== c.id)) removed.push(a);
    }
    return { t, freed, removed, kept };
  }).filter((e) => e.freed.length || e.removed.length || e.kept.length);
}
function freeCharterInits(c) {
  for (const { t, freed, removed } of charterDeleteEffects(c)) {
    freed.forEach((x) => delete x.charterId);
    for (const a of (t.assign || []).filter(untouched)) a.forInits = (a.forInits || []).filter((f) => f.charter !== c.id);
    t.assign = (t.assign || []).filter((a) => !removed.includes(a));
    for (const x of freed) x.teams = Object.keys(TEAMS).filter((team) => teamTied(t, x, team));
    if (freed.length || removed.length) addHistory(t.id, `Charter ${c.id} deleted`, [freed.length && `Back in Add charter: ${freed.map(iniLabel).join(", ")}`, removed.length && `Removed with the charter (still Waiting): ${removed.map((a) => a.team).join(", ")}`].filter(Boolean).join(". "));
  }
}
