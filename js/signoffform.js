/* ---------- Project Sign-off form, as on DICT's paper (ការស្នើសុំបិទបញ្ចប់គម្រោង) ---------- */
// Header, planned against actual development dates, objective/scope/deliverables, the project resource with
// SDLC weights from the timesheets, four comments the PM ticks, then the Deputy Director's and Director's signatures.
// Most of it comes from the approved charter; the PM corrects it until they sign. The PM's signature is not printed.
// Saved on the sign-off: fields (text that differs from the charter), actualStart/actualEnd (dates that differ from
// the suggestion), resource (when it differs from the pull), comments ({ document, scope, quality, time }),
// hours (the timesheet hours, frozen when the PM signs).

const SO_TEXT = ["sponsor", "owner", "leader", "coordinators", "objective", "scope", "deliverables"];
// The two signatures on the paper, in signing order.
const SO_SIGNERS = [
  { key: "deputy", short: "អនុប្រធាននាយកដ្ឋាន", kh: "អនុប្រធាននាយកដ្ឋានបច្ចេកវិទ្យាព័ត៌មាន", en: "Deputy Director", says: "I confirm the project is completed and request its closure with the related documents." },
  { key: "director", short: "ប្រធាននាយកដ្ឋាន", kh: "ប្រធាននាយកដ្ឋានបច្ចេកវិទ្យាព័ត៌មាន", en: "Director", says: "Seen and agreed." },
];

const soCharter = (s) => { const v = versionOfSignoff(s); return v ? charterFor(v) : null; };
const soProject = (s) => db.projects.find((p) => p.name === versionOfSignoff(s)?.project);
const soPull = (s, key) => { const ch = soCharter(s); return ch ? String(charterValue(ch, key) || "") : ""; };
const soTyped = (s, key) => (s.fields?.[key] ?? "") !== "";
const soValue = (s, key) => (soTyped(s, key) ? s.fields[key] : soPull(s, key));
const soRequestDate = (s) => signsOf(s).pm?.on || "";
// The PM fills the form until they sign; after that only the admin can change it (logged).
const canEditSignoff = (s) => allowed("projects") && (nextSigner(s)?.key === "pm" || role === "admin");

/* ---------- Time logged on the version: the SDLC weights and the first day worked ---------- */
const SO_SUBMITTED = ["In Review", "Reviewed", "Approved"];
// One pass over the timesheets: hours per officer in submitted sheets, and the first day anyone logged time.
function soWork(s) {
  const ids = ticketsFor("", s.version).map((t) => t.id), hours = {}, days = [];
  const mine = (id) => { const k = db.tasks.find((x) => x.id === id); return !!k && (k.version === s.version || (!k.version && ids.includes(k.ticket))); };
  for (const sh of db.timesheets) for (const r of sh.rows) {
    if (!mine(r.task)) continue;
    r.hours.forEach((h, i) => num(h) > 0 && days.push(addDays(sh.week, i)));
    if (SO_SUBMITTED.includes(sh.status)) hours[sh.officer] = (hours[sh.officer] || 0) + r.hours.reduce((a, h) => a + num(h), 0);
  }
  return { hours, firstDay: days.sort()[0] || "" };
}
// Frozen when the PM signs, so the weights management sees do not move under them.
const soHours = (s) => (s.hours && signsOf(s).pm ? s.hours : soWork(s).hours);
function soWeights(s) {
  const h = soHours(s), total = Object.values(h).reduce((a, b) => a + b, 0);
  return { h, total, pct: (name) => (total && h[name] ? Math.round((h[name] / total) * 1000) / 10 : 0) };
}

/* ---------- Dates: planned from the approved charter, actual from the work ---------- */
// The day production was released: the deployment team's log line on the version's last release build.
const LOG_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const logDay = (at) => { const [d, m, y] = String(at).split(",")[0].trim().split(/\s+/), i = LOG_MONTHS.indexOf(m); return i < 0 || !y ? "" : `${y}-${String(i + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`; };
function soReleaseDay(s) {
  const r = db.qaRequests.filter((x) => x.version === s.version && x.step === "released" && !isBeta(x)).at(-1);
  const line = (r?.log || []).find((l) => /released/i.test(l[2] || ""));
  return (line && logDay(line[0])) || r?.decision?.on || "";
}
function soDates(s) {
  const v = versionOfSignoff(s), ch = soCharter(s), { firstDay } = soWork(s);
  const autoStart = [firstDay, v?.start].filter(Boolean).sort()[0] || "", autoEnd = soReleaseDay(s);
  const aStart = s.actualStart || autoStart, aEnd = s.actualEnd || autoEnd;
  return {
    pStart: (ch && charterStart(ch)) || v?.start || "",
    pEnd: ch?.baselineTarget || (ch && charterTarget(ch)) || v?.target || "",
    autoStart, autoEnd, aStart, aEnd,
    // Where each actual date came from, for the tag beside it ("" when the PM typed it).
    startFrom: s.actualStart || !aStart ? "" : aStart === firstDay ? "first work logged" : "version start",
    endFrom: s.actualEnd || !aEnd ? "" : "production release",
    planFrom: ch ? `charter ${ch.id}${ch.baselineTarget ? " as approved" : " (not approved yet)"}` : "the version (no charter)",
  };
}
const soDuration = (a, b) => { if (!a || !b || b < a) return null; const d = workdaysBetween(a, b); return { d, w: Math.round((d / 5) * 10) / 10 }; };

/* ---------- Project resource ---------- */
// The charter's resource, then anyone else who logged time on the version.
function soPullResource(s) {
  const ch = soCharter(s), rows = (ch ? charterResource(ch) : []).map(({ name, position, resp, group }) => ({ name, position, resp, group }));
  const seen = new Set(rows.map((r) => r.name));
  for (const name of Object.keys(soWork(s).hours)) {
    if (seen.has(name)) continue;
    const o = officers.find((x) => x.name === name);
    rows.push({ name, position: o?.access || "", resp: "Logged time on the version", group: o?.team || o?.bureau || "" });
    seen.add(name);
  }
  return rows;
}
const soResource = (s) => s.resource || soPullResource(s);
// [group, rows] in the order the groups first appear; a person's hours and weight show on their first row only.
function soResourceGroups(s) {
  const w = soWeights(s), rows = soResource(s), shown = new Set(), groupOf = (r) => r.group || "Other";
  return [...new Set(rows.map(groupOf))].map((g) => [g, rows.filter((r) => groupOf(r) === g).map((r) => {
    const first = !shown.has(r.name);
    shown.add(r.name);
    return { ...r, hours: first ? w.h[r.name] || 0 : 0, weight: first ? w.pct(r.name) : 0 };
  })]);
}

/* ---------- Comments: the four ticks, with what the system suggests ---------- */
const SO_COMMENTS = [
  ["document", "ឯកសារ", "Document", "The required documents exist, from before development up to the official release.",
    (c) => (c.missingDocs.length ? [false, `${plural2(c.missingDocs.length, "document is", "documents are")} still missing.`] : [true, "No document is missing in the register."])],
  ["scope", "ទំហំសកម្មភាព", "Scope", "The outcomes match the planned scope.",
    (c) => (!c.tickets.length ? [false, "No ticket is linked to the version."] : c.notDone.length ? [false, `${plural2(c.notDone.length, "ticket is", "tickets are")} not completed.`] : [true, c.tickets.length === 1 ? "The ticket is completed." : `All ${c.tickets.length} tickets are completed.`])],
  ["quality", "គុណភាព", "Quality", "The outcomes are of good quality.",
    (c) => (c.released ? [true, "The production release passed QA."] : [false, "No production release is recorded."])],
  ["time", "ពេលវេលា", "Time", "Delivered on the planned schedule.",
    (c, d) => (!d.aEnd || !d.pEnd ? [false, "The actual or planned completion date is missing."] : d.aEnd <= d.pEnd ? [true, `Completed ${shortDate(d.aEnd)}, on or before the plan (${shortDate(d.pEnd)}).`] : [false, `Completed ${shortDate(d.aEnd)}, ${plural2(dayDiff(d.pEnd, d.aEnd), "day", "days")} after the plan (${shortDate(d.pEnd)}).`])],
];
function soComments(s) {
  const c = signoffCheck(s), d = soDates(s);
  return SO_COMMENTS.map(([key, kh, en, text, suggest]) => {
    const [ok, why] = suggest(c, d), set = !!s.comments && key in s.comments;
    return { key, kh, en, text, ok, why, set, ticked: set ? !!s.comments[key] : ok };
  });
}

/* ---------- The form on the review page: one function per section of the paper ---------- */
function soFieldHtml(s, key) {
  if (!soValue(s, key)) return '<span class="muted">To be filled in by the PM</span>';
  const tag = !soTyped(s, key) ? ` <small class="pulled" title="From the approved charter. Edit the form to change it.">from charter</small>` : "";
  return `<span class="prewrap">${esc(soValue(s, key))}</span>${tag}`;
}
function soHeaderHtml(s) {
  const v = versionOfSignoff(s), p = soProject(s), req = soRequestDate(s), cell = (key) => `<th>${khEn(key)}</th><td>${soFieldHtml(s, key)}</td>`;
  return `<table class="chhead"><tbody>
    <tr><th><span class="kh">ឈ្មោះគម្រោង</span> <span class="en">Project name</span></th><td colspan="3"><b class="kh">${esc(p?.nameKh || "")}</b> / ${esc(v?.project || s.version)}</td></tr>
    <tr><th><span class="kh">លេខកូដគម្រោង</span> <span class="en">Project code · version</span></th><td>${esc(p?.code || "—")} · ${esc(v?.version || "")}</td><th><span class="kh">កាលបរិច្ឆេទស្នើសុំ</span> <span class="en">Request date</span></th><td>${req ? khDate(req) : '<span class="muted">The day the PM signs</span>'}</td></tr>
    <tr>${cell("sponsor")}${cell("owner")}</tr><tr>${cell("leader")}${cell("coordinators")}</tr></tbody></table>`;
}
function soDatesHtml(s) {
  const d = soDates(s), late = d.aEnd && d.pEnd ? dayDiff(d.pEnd, d.aEnd) : null;
  const dur = (a, b) => { const x = soDuration(a, b); return x ? `${x.d} working days · ${x.w} weeks` : "—"; };
  const day = (on, from, none) => (on ? khDate(on) + (from ? ` <small class="pulled">${from}</small>` : "") : `<span class="muted">${none}</span>`);
  const verdict = late === null ? "" : late > 0 ? `<span class="late">Finished ${plural2(late, "day", "days")} late.</span>` : late < 0 ? `Finished ${plural2(-late, "day", "days")} early.` : "Finished on the planned day.";
  return sampleRows([["", "Start date", "Completion date", "Duration"],
    ["<b>Planned</b>", day(d.pStart, "", "—"), day(d.pEnd, "", "—"), dur(d.pStart, d.pEnd)],
    ["<b>Actual</b>", day(d.aStart, d.startFrom, "Not known"), day(d.aEnd, d.endFrom, "Not released yet"), dur(d.aStart, d.aEnd)]]) +
    `<p class="muted">Planned dates from ${esc(d.planFrom)}. ${verdict} Durations count working days (no weekends or public holidays); a week is 5 working days.</p>`;
}
function soResourceHtml(s) {
  const w = soWeights(s), frozen = !!(s.hours && signsOf(s).pm);
  let n = 0;
  const body = soResourceGroups(s).map(([g, rows]) => `<tr class="sogroup"><td colspan="6">${esc(g)}</td></tr>` +
    rows.map((r) => `<tr><td>${++n}</td><td>${esc(r.name)}</td><td>${esc(r.position)}</td><td>${esc(r.resp)}</td><td>${r.hours ? hoursText(r.hours) : "—"}</td><td>${r.weight ? r.weight + "%" : "—"}</td></tr>`).join("")).join("");
  return `<table class="sotable"><thead><tr><th>#</th><th>Member</th><th>Position and role</th><th>Responsible</th><th>Hours</th><th>SDLC weight</th></tr></thead><tbody>${body || '<tr><td colspan="6" class="muted">Nobody yet.</td></tr>'}</tbody></table>
    <p class="muted">SDLC weight: each person's share of the ${hoursText(w.total)} logged on this version's tasks in submitted timesheets. ${frozen ? "Frozen when the PM signed." : "It is frozen when the PM signs."} ${s.resource ? "Members as saved by the PM." : "Members from the charter's resource and the timesheets."}</p>`;
}
// Until the PM signs, each tick shows what the records suggest; after that the ticks are final and shown alone.
function soCommentsHtml(s) {
  const signed = !!signsOf(s).pm, note = (x) => (!x.set ? "Suggested: " : x.ticked === x.ok ? "" : "The PM's choice differs from the suggestion. ") + x.why;
  return `<ul class="socomments">${soComments(s).map((x) => `<li class="${x.ticked ? "on" : ""}"><span class="sobox">${x.ticked ? "✓" : ""}</span><div><b><span class="kh">${x.kh}</span> ${x.en}</b> ${esc(x.text)}${signed ? "" : `<small class="${x.ok ? "" : "late"}">${esc(note(x))}</small>`}</div></li>`).join("")}</ul>` +
    (signed ? `<p class="muted">As ticked by the PM when they signed.</p>` : "");
}
function soApprovalHtml(s) {
  const pm = signsOf(s).pm;
  const rows = SO_SIGNERS.map((x) => { const g = signsOf(s)[x.key]; return `<tr><th><span class="kh">${x.short}</span> <span class="en">${x.en}</span></th><td>${esc(x.says)}<br>${g ? `<b>Signed ${khDate(g.on)}</b>${g.ref ? ` · ${esc(g.ref)}` : ""}` : '<span class="muted">Not signed yet</span>'}</td></tr>`; }).join("");
  const returned = s.returned ? `<p class="sheetreason"><b>Returned by the ${esc(s.returned.by)} on ${shortDate(s.returned.on)}:</b> ${esc(s.returned.reason)}</p>` : "";
  return returned + `<table class="chhead"><tbody>${rows}</tbody></table><p class="muted">The PM's signature (${pm ? `${esc(pm.by)}, ${shortDate(pm.on)}` : "not yet"}) is kept in DICT-PMS but is not on the paper.</p>`;
}
function signoffFormTab(s) {
  const sec = (i, kh, en, body) => `<section class="chgroup"><h4>${secTitle(i, kh, en)}</h4>${body}</section>`;
  const print = button("Print for signature", `printSignoff('${s.id}')`);
  const bar = canEditSignoff(s) ? `<div class="filters">${button("Edit sign-off form", `signoffEditDialog('${s.id}')`, true)}${print}</div>` : `<div class="filters">${print}</div><p class="muted">The PM has signed, so the form is locked.</p>`;
  const noCharter = !soCharter(s) && !s.fields ? `<p class="notice">This version has no charter, so the header, objective, scope and resource are empty until the PM fills them in.</p>` : "";
  return bar + noCharter +
    sec(1, "ព័ត៌មានគម្រោង", "Project", soHeaderHtml(s)) +
    sec(2, "កាលបរិច្ឆេទអភិវឌ្ឍន៍", "Development planned and actual dates", soDatesHtml(s)) +
    sec(3, "គោលបំណង ទំហំសកម្មភាព និងសមិទ្ធផល", "Objective, scope and deliverables", ["objective", "scope", "deliverables"].map((k) => `<div class="chitem"><h5>${khEn(k)}</h5><p>${soFieldHtml(s, k)}</p></div>`).join("")) +
    sec(4, "ធនធានគម្រោង", "Project resource (SDLC resource and weights)", soResourceHtml(s)) +
    sec(5, "មតិយោបល់", "Comments", soCommentsHtml(s)) +
    sec(6, "ការអនុម័ត", "Approval", soApprovalHtml(s));
}

/* ---------- Edit the form ---------- */
function signoffEditDialog(id) {
  const s = db.signoffs.find((x) => x.id === id), d = soDates(s);
  if (!canEditSignoff(s)) return alert("The PM has signed, so the sign-off form is locked.");
  const input = (key) => {
    const [, kh, en, kind] = chField(key), pulled = soPull(s, key), value = esc(soTyped(s, key) ? s.fields[key] : pulled);
    const hint = !soTyped(s, key) && pulled ? `<small class="muted">From the charter; change it if needed.</small>` : "";
    const control = kind === "area" ? `<textarea name="so_${key}" rows="${key === "scope" ? 6 : 3}">${value}</textarea>` : `<input name="so_${key}" value="${value}">`;
    return `<div class="field${kind === "area" ? " wide" : ""}"><label><span class="kh">${kh}</span> ${en}</label>${control}${hint}</div>`;
  };
  const date = (name, label, value, auto, from, none) => `<div class="field"><label>${label}</label><input type="date" name="${name}" value="${value || ""}" max="${today()}"><small class="muted">${auto ? `Suggested ${khDate(auto)} (${from}). Clear it to use the suggestion.` : none}</small></div>`;
  const steps = [
    ["Project and sponsor", `<div class="formgrid">${["sponsor", "owner", "leader", "coordinators"].map(input).join("")}</div>`, "The header of the paper. The name, code and version come from the project record; the request date is the day the PM signs."],
    ["Objective, scope and deliverables", `<div class="formgrid">${["objective", "scope", "deliverables"].map(input).join("")}</div>`, "As approved in the charter. Change them if the delivered scope differs, and say what in the scope."],
    ["Development dates", `<p>Planned: <b>${d.pStart ? khDate(d.pStart) : "—"} → ${d.pEnd ? khDate(d.pEnd) : "—"}</b> <small class="muted">from ${esc(d.planFrom)}</small></p><div class="formgrid">` +
      date("so_aStart", "Actual start date", s.actualStart, d.autoStart, "first work logged or the version's start", "No time logged yet.") +
      date("so_aEnd", "Actual completion date", s.actualEnd, d.autoEnd, "production release", "No production release is recorded yet.") + "</div>", "The planned dates cannot change here: they are the charter's. Durations count working days."],
    ["Project resource", `<table class="restable"><thead><tr><th>Member</th><th>Position and role</th><th>Responsible</th><th>SDLC group</th><th></th></tr></thead><tbody>${soResource(s).map(resourceRow).join("")}</tbody></table>
      <div class="filters">${button("＋ Add a person", "addResourceRow()")}<button type="button" class="btn" onclick="refillSignoffResource('${id}')">Fill again from the charter and timesheets</button></div>`, "Everyone who worked on the version. The SDLC weight is not typed: it is each person's share of the hours in submitted timesheets."],
    ["Comments", `<div class="socheck">${soComments(s).map((x) => `<label class="check"><input type="checkbox" name="so_c_${x.key}" ${x.ticked ? "checked" : ""}><span><b><span class="kh">${x.kh}</span> ${x.en}</b> ${esc(x.text)}<small class="${x.ok ? "muted" : "late"}">Suggested ${x.ok ? "✓" : "not ticked"}: ${esc(x.why)}</small></span></label>`).join("")}</div>`, "Tick what holds. The system suggests each tick from the version's records; the PM decides."],
  ];
  initDialog(`Edit sign-off form · ${esc(s.id)}`, esc(s.version), wizard(steps), `saveSignoffForm(this,'${id}')`, "Save sign-off form");
}
function refillSignoffResource(id) { document.querySelector("#dialog .restable tbody").innerHTML = soPullResource(db.signoffs.find((x) => x.id === id)).map(resourceRow).join(""); }
// Saves only what differs from what the system offers, so the rest keeps following the charter and the records.
function saveSignoffForm(form, id) {
  const s = db.signoffs.find((x) => x.id === id), d = soDates(s), aStart = form.so_aStart.value, aEnd = form.so_aEnd.value;
  if (aStart && aEnd && aEnd < aStart) return alert("The actual completion date cannot be before the actual start date.");
  s.fields = Object.fromEntries(SO_TEXT.map((k) => [k, form[`so_${k}`].value.trim()]).filter(([k, x]) => x !== soPull(s, k).trim()));
  const keep = (key, value, auto) => { if (value && value !== auto) s[key] = value; else delete s[key]; };
  keep("actualStart", aStart, d.autoStart);
  keep("actualEnd", aEnd, d.autoEnd);
  const rows = [...form.querySelectorAll(".restable tbody tr")].map((tr) => Object.fromEntries(["name", "position", "resp", "group"].map((k) => [k, tr.querySelector(`[name=r_${k}]`).value.trim()]))).filter((r) => r.name);
  if (JSON.stringify(rows) !== JSON.stringify(soPullResource(s))) s.resource = rows; else delete s.resource;
  s.comments = Object.fromEntries(SO_COMMENTS.map(([k]) => [k, form[`so_c_${k}`].checked]));
  document.getElementById("dialog").close();
  toast(`Sign-off form ${s.id} saved.`);
  logAdmin(`Changed the sign-off form of ${s.id}${signsOf(s).pm ? " after the PM signed" : ""}`, "signoffdetail");
}

/* ---------- Print: the paper sign-off ---------- */
function printSignoff(id) {
  const s = db.signoffs.find((x) => x.id === id), v = versionOfSignoff(s), p = soProject(s), d = soDates(s);
  const td = (key) => `<th>${chField(key)[1]}<br><small>${chField(key)[2]}</small></th><td>${esc(soValue(s, key))}</td>`;
  const text = (key) => `<h2><span class="kh">${chField(key)[1]}</span> / ${chField(key)[2].toUpperCase()}</h2><p class="prewrap">${esc(soValue(s, key))}</p>`;
  const dateTable = (kh, en, start, end, label) => { const x = soDuration(start, end); return `<table class="ps-table ps-sodates"><thead><tr><th colspan="3">${kh} / ${en}</th></tr><tr><th>ថ្ងៃចាប់ផ្តើម / Start date</th><th>${label}</th><th>រយៈពេល / Duration</th></tr></thead><tbody><tr><td>${khDate(start)}</td><td>${khDate(end)}</td><td>${x ? `${x.d} ថ្ងៃ days · ${x.w} សប្តាហ៍ weeks` : ""}</td></tr></tbody></table>`; };
  let n = 0;
  const resource = soResourceGroups(s).map(([g, rows]) => rows.map((r, i) => `<tr><td>${++n}. ${esc(r.name)}</td><td>${esc(r.position)}</td><td>${esc(r.resp)}</td><td>${r.weight ? r.weight + "%" : ""}</td>${i ? "" : `<td rowspan="${rows.length}">${esc(g)}</td>`}</tr>`).join("")).join("");
  const comments = soComments(s).map((x) => `<tr><td class="ps-box">${x.ticked ? "☑" : "☐"}</td><th>${x.kh} / ${x.en}</th><td>${esc(x.text)}</td></tr>`).join("");
  const signs = SO_SIGNERS.map((x) => { const g = signsOf(s)[x.key]; return `<tr><th>${x.kh}<br><small>${x.en}</small><br><small>${x.says}</small></th><td class="ps-sigcell"></td><td>${g ? khDate(g.on) : ""}</td></tr>`; }).join("");
  printSheet(`<header class="ps-head"><div><b>ក្រសួងសេដ្ឋកិច្ចនិងហិរញ្ញវត្ថុ</b><small>General Department of Taxation</small><small>Department of Information and Communication Technology</small></div><div class="ps-title">${PS_LOGO}<h1>ការស្នើសុំបិទបញ្ចប់គម្រោង / Project Sign-off</h1></div><div class="ps-ref">ព្រះរាជាណាចក្រកម្ពុជា<small>Kingdom of Cambodia</small><small>${esc(s.id)}</small></div></header>
    <table class="ps-table ps-headtable"><tbody><tr>${td("sponsor")}${td("owner")}</tr><tr>${td("leader")}${td("coordinators")}</tr>
      <tr><th>លេខកូដគម្រោង<br><small>Project code · Version</small></th><td>${esc(p?.code || "")} · ជំនាន់ ${esc(v?.version || "")}</td><th>កាលបរិច្ឆេទស្នើសុំ<br><small>Request date</small></th><td>${khDate(soRequestDate(s))}</td></tr>
      <tr><th>ឈ្មោះគម្រោង<br><small>Project name</small></th><td colspan="3"><b>${esc(p?.nameKh || "")}</b> / ${esc(v?.project || s.version)}</td></tr></tbody></table>` +
    dateTable("កាលបរិច្ឆេទអភិវឌ្ឍន៍គ្រោងទុក", "DEVELOPMENT PLANNED DATE", d.pStart, d.pEnd, "ថ្ងៃបញ្ចប់គ្រោងទុក / Planned completion date") +
    dateTable("កាលបរិច្ឆេទអភិវឌ្ឍន៍ជាក់ស្តែង", "DEVELOPMENT ACTUAL DATE", d.aStart, d.aEnd, "ថ្ងៃបញ្ចប់ជាក់ស្តែង / Actual completion date") +
    text("objective") + text("scope") + text("deliverables") +
    `<h2>ធនធានគម្រោង / PROJECT RESOURCE (SDLC Resource and Weights)</h2><table class="ps-table"><thead><tr><th>សមាជិក / Member</th><th>តួនាទី / Position and Role</th><th>ការទទួលខុសត្រូវ / Responsible</th><th>SDLC Weights</th><th>SDLC Group</th></tr></thead><tbody>${resource || '<tr><td colspan="5">—</td></tr>'}</tbody></table>` +
    `<h2>មតិយោបល់ / COMMENTS</h2><table class="ps-table ps-socomments"><tbody>${comments}</tbody></table>` +
    `<h2>ការអនុម័ត / APPROVAL</h2><table class="ps-table ps-approval"><thead><tr><th></th><th>ហត្ថលេខា និងឈ្មោះ / Signature and Name</th><th>កាលបរិច្ឆេទ / Date</th></tr></thead><tbody>${signs}</tbody></table>`);
}
