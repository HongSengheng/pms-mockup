// Project sign-off and project charter (DICT practical manual): the PM signs, then the Deputy Director, then the Director.
// Management does not log in, so the PM records the Deputy Director's and the Director's signatures with the date they signed.
// Sign-off: the PM signs only when every ticket of the version is Completed; the Director's signature closes the version.
// Charter: the PM signs when the delivery plan has no gaps; the Director's signature approves it and freezes the baseline.
// Before signing a sign-off, the review page shows everything about the version and its tickets in one place.

const SIGNERS = [
  { key: "pm", label: "Project Manager", after: "Waiting for Deputy Director" },
  { key: "deputy", label: "Deputy Director", after: "Waiting for Director" },
  { key: "director", label: "Director", after: "" }, // the kind's final status
];
// What differs between a sign-off and a charter.
const SIGN_KINDS = {
  signoffs: {
    title: "Sign-off", final: "Signed Off", returned: "Returned", perm: "signoff",
    gate: (s) => { const c = signoffCheck(s); return c.notDone.length ? `The PM can sign only when every ticket is Completed. Still open: ${c.notDone.map((t) => `${t.id} (${t.status})`).join(", ")}.` : ""; },
    notes: (s) => signoffCheck(s).notes.map((x) => x[0]),
    onPm: (s) => { s.hours = soWork(s).hours; }, // the SDLC weights freeze when the PM signs; the request date is that day
    onFinal: (s) => { const v = versionOfSignoff(s), c = v && db.charters.find((x) => x.version === vName(v)); for (const x of [v, ...(c ? combinedOf(c) : [])]) if (x) Object.assign(x, { status: "Closed", progress: 100 }); }, // the base version's sign-off closes every combined one too; // signing off closes the version
    done: (s) => `${s.version} is signed off and closed.`,
  },
  charters: {
    title: "Charter", final: "Approved by Management", returned: "Returned for Revision", perm: "charterApprove",
    gate: (c) => { const v = versionOfCharter(c); if (!v) return "The charter's version no longer exists."; const g = planGaps(v); return g ? `The delivery plan is not ready. ${g}` : ""; },
    notes: () => [],
    onPm: (c, on) => { const v = versionOfCharter(c); Object.assign(c, { submittedOn: on, target: v ? planTarget(v) : c.target }); },
    onFinal: (c, on) => { captureBaseline(c); Object.assign(c, { decisionOn: on, decidedBy: "Director" }); }, // approval freezes the plan as the baseline
    done: (c) => `Charter ${c.id} is approved. Its plan is now the baseline.`,
  },
};
const SIGNOFF_STATUS = ["Draft", "Waiting for Deputy Director", "Waiting for Director", "Signed Off", "Returned"];
const signsOf = (s) => (s.signs ||= {});
const kindOf = (r) => (db.charters.includes(r) ? "charters" : "signoffs");
const nextSigner = (s) => (s.status === SIGN_KINDS[kindOf(s)].final ? null : SIGNERS.find((x) => !signsOf(s)[x.key]));
const versionOfSignoff = (s) => db.versions.find((v) => vName(v) === s.version);
const signoffOf = (v) => db.signoffs.find((s) => s.version === vName(v));
// The PM signs the first line; the Deputy Director's and Director's signatures are recorded by the PM (or by them).
const canSign = (s) => {
  const n = nextSigner(s);
  return !!n && (n.key === "pm" ? ["admin", "pm"].includes(role) : allowed(SIGN_KINDS[kindOf(s)].perm));
};
const plural2 = (n, one, many) => `${n} ${n === 1 ? one : many}`;

// What the review finds. Blocking: a ticket of the version is not Completed. To note: anything else still open.
function signoffCheck(s) {
  const v = versionOfSignoff(s), name = s.version, tickets = ticketsFor("", name), ids = tickets.map((t) => t.id);
  const mine = (r) => r.version === name || (!r.version && ids.includes(r.ticket));
  const notDone = tickets.filter((t) => t.status !== "Completed");
  const flow = v ? (workflows[v.id] || []).filter((a) => a.on) : [];
  const openActs = flow.filter((a) => statusOf(a, v) !== "Completed");
  const openTasks = db.tasks.filter((k) => mine(k) && k.status !== "Done");
  const openRisks = db.risks.filter((r) => r.version === name && r.status !== "Closed");
  const missingDocs = db.documents.filter((d) => mine(d) && d.status === "Missing");
  const qa = db.qaRequests.filter((r) => r.version === name);
  const released = qa.some((r) => r.step === "released" && !isBeta(r));
  const openQa = qa.filter((r) => r.step !== "released" && !r.keptAsTest);
  const dbReqs = db.dbRequests.filter((r) => ids.includes(r.ticket));
  const openDb = dbReqs.filter((r) => !DBR_DONE.includes(r.status));
  const notes = [
    !released && ["No production release is recorded for this version.", "QA & release"],
    openActs.length && [`${plural2(openActs.length, "SDLC activity is", "SDLC activities are")} not completed: ${openActs.map((a) => info(a.key)[1]).join(", ")}.`, "Delivery"],
    openQa.length && [`${plural2(openQa.length, "QA request is", "QA requests are")} still open: ${openQa.map((r) => r.id).join(", ")}.`, "QA & release"],
    openDb.length && [`${plural2(openDb.length, "DB request is", "DB requests are")} still open: ${openDb.map((r) => r.id).join(", ")}.`, "QA & release"],
    openTasks.length && [`${plural2(openTasks.length, "task is", "tasks are")} not completed.`, "Tasks & risks"],
    openRisks.length && [`${plural2(openRisks.length, "risk is", "risks are")} still open.`, "Tasks & risks"],
    missingDocs.length && [`${plural2(missingDocs.length, "document is", "documents are")} still missing.`, "Documents"],
  ].filter(Boolean);
  return { v, tickets, notDone, notes, flow, openActs, openTasks, openRisks, missingDocs, qa, released, dbReqs };
}

/* ---------- Signing (sign-offs and charters) ---------- */
function signDialog(id, name = "signoffs") {
  const s = db[name].find((x) => x.id === id), k = SIGN_KINDS[name], n = nextSigner(s);
  if (!n) return;
  const gate = n.key === "pm" ? k.gate(s) : "";
  if (gate) return alert(gate);
  const notes = k.notes(s);
  const noted = notes.length ? `<div class="notice wide"><b>Still open (${notes.length}):</b><ul>${notes.map((x) => `<li>${x}</li>`).join("")}</ul></div>` : "";
  const date = `<div class="field"><label>Date signed <b class="req">*</b></label><input type="date" name="on" required max="${today()}" value="${today()}"></div>`;
  const body = n.key === "pm"
    ? `${noted}<div class="field"><label>Signed by <b class="req">*</b></label><select name="by">${options(namesWithAccess("Project Manager"), s.preparedBy || s.pm)}</select></div>${date}
       <div class="field wide"><label>Note <em>optional</em></label><textarea name="note" rows="2" placeholder="Anything management should know when they sign"></textarea></div>
       ${notes.length ? `<label class="check wide"><input type="checkbox" name="ack" required> I reviewed the open items above and sign with them noted.</label>` : ""}
       ${name === "charters" ? `<p class="muted wide">Signing sends the charter and its delivery plan to the Deputy Director. The plan is locked until the Director signs or it is returned.</p>` : ""}`
    : `${noted}<div class="field wide"><label>Outcome <b class="req">*</b></label><div class="chips">${["Signed", "Returned"].map((v, i) => `<label class="chip"><input type="radio" name="outcome" value="${v}" ${i ? "" : "checked"}><span>${v === "Signed" ? `${n.label} signed` : "Returned to the PM"}</span></label>`).join("")}</div></div>
       ${date}<div class="field"><label>Reference <em>optional</em></label><input name="ref" placeholder="DT 2026/1250 · signed paper"></div>
       <div class="field wide"><label>Reason <em>required if returned</em></label><textarea name="note" rows="2" placeholder="What has to change before they sign"></textarea></div>
       <p class="muted wide">The ${n.label} does not log in: record the signature from the signed paper and the date it was signed.</p>`;
  initDialog(`${n.key === "pm" ? "Sign" : `Record the ${n.label}'s signature`} · ${k.title} ${esc(s.id)}`, esc(s.version), `<div class="formgrid">${body}</div>`, `saveSign(this,'${id}','${name}')`, n.key === "pm" ? "Sign" : "Record");
}
function saveSign(form, id, name = "signoffs") {
  const s = db[name].find((x) => x.id === id), k = SIGN_KINDS[name], n = nextSigner(s), on = form.on.value, note = form.note.value.trim();
  if (!on || on > today()) return alert("Enter the date it was signed. It cannot be in the future.");
  const prev = SIGNERS[SIGNERS.indexOf(n) - 1], prevOn = prev && signsOf(s)[prev.key]?.on;
  if (prevOn && on < prevOn) return alert(`The ${prev.label} signed on ${shortDate(prevOn)}. The ${n.label} cannot sign before that.`);
  if (form.outcome?.value === "Returned") {
    if (!note) return alert("Give the reason it was returned.");
    s.returned = { by: n.label, on, reason: note, recordedBy: ROLES[role], recordedOn: today() };
    Object.assign(s, { status: k.returned, signs: {} });
    document.getElementById("dialog").close();
    toast(`${id} returned to the PM.`);
    return logAdmin(`${k.title} ${id} of ${s.version} returned by the ${n.label} on ${on}: ${note}`, currentPage);
  }
  signsOf(s)[n.key] = { by: n.key === "pm" ? form.by.value : n.label, on, ref: form.ref?.value.trim() || "", note, recordedBy: ROLES[role], recordedOn: today() };
  s.status = n.after || k.final;
  if (n.key === "pm") { delete s.returned; k.onPm(s, on); }
  if (s.status === k.final) k.onFinal(s, on);
  document.getElementById("dialog").close();
  toast(s.status === k.final ? k.done(s) : `${id}: signed by the ${n.label}. Next: ${nextSigner(s).label}.`);
  logAdmin(`${k.title} ${id} of ${s.version}: signed by the ${n.label} (${signsOf(s)[n.key].by}) on ${on}`, currentPage);
}
// The three boxes, in signing order, with the next signer highlighted.
function signBoxes(s, name) {
  const n = nextSigner(s), k = SIGN_KINDS[name];
  const chain = `<ol class="signchain">${SIGNERS.map((x) => {
    const g = signsOf(s)[x.key], isNext = n === x;
    return `<li class="${g ? "done" : isNext ? "next" : ""}"><b>${x.label}</b>${g ? `<span>Signed ${shortDate(g.on)}${x.key === "pm" ? ` by ${esc(g.by)}` : ""}${g.ref ? ` · ${esc(g.ref)}` : ""}</span>${g.note ? `<small class="en">${esc(g.note)}</small>` : ""}${x.key !== "pm" ? `<small class="en">Recorded by ${esc(g.recordedBy)}</small>` : ""}`
      : `<span class="muted">${isNext ? "Next to sign" : "Waiting"}</span>`}</li>`;
  }).join("")}</ol>`;
  const blocked = n?.key === "pm" ? k.gate(s) : "";
  const action = n && canSign(s)
    ? (blocked ? `<p class="muted">${blocked}</p>` : button(n.key === "pm" ? "Sign as PM" : `Record the ${n.label}'s signature`, `signDialog('${s.id}','${name}')`, true))
    : n ? `<p class="muted">Waiting for the ${n.key === "pm" ? "PM to sign" : `PM to record the ${n.label}'s signature`}.</p>` : "";
  const returned = s.status === k.returned && s.returned ? `<p class="sheetreason"><b>Returned by the ${esc(s.returned.by)} on ${shortDate(s.returned.on)}:</b> ${esc(s.returned.reason)}</p>` : "";
  return returned + chain + (action ? `<div class="filters">${action}</div>` : "");
}

/* ---------- The list ---------- */
// "PM ✓ 12 Dec · Deputy Director ✓ 13 Dec · Director …" under the status, once someone has signed.
const SIGN_SHORT = { pm: "PM", deputy: "Deputy", director: "Director" };
const signChain = (s) => `<small class="en">${SIGNERS.map((x) => { const g = signsOf(s)[x.key]; return g ? `${SIGN_SHORT[x.key]} ✓ ${shortDate(g.on)}` : `<span class="muted">${SIGN_SHORT[x.key]} …</span>`; }).join(" · ")}</small>`;
// Work first: what the PM must do, then what management must sign, then the finished ones.
const SIGNOFF_ORDER = ["Returned", "Draft", "Waiting for Deputy Director", "Waiting for Director", "Signed Off"];
const SIGNOFF_FILTERS = { All: () => true, "With the PM": (s) => ["Draft", "Returned"].includes(s.status), "With management": (s) => s.status.startsWith("Waiting"), "Signed off": (s) => s.status === "Signed Off" };
// Actual completion against the plan, the fact management asks about first.
function finishedText(s) {
  const d = soDates(s);
  if (!d.aEnd) return '<span class="muted">Not released yet</span>';
  const late = d.pEnd ? dayDiff(d.pEnd, d.aEnd) : null;
  return `<span class="stack">${shortDate(d.aEnd)} ${d.aEnd.slice(0, 4)}<small class="${late > 0 ? "late" : "en"}">${late === null ? "No planned date" : late > 0 ? `${plural2(late, "day", "days")} late` : late < 0 ? `${plural2(-late, "day", "days")} early` : "On time"}</small></span>`;
}
const SIGNOFF_LIST = {
  extra: (s) => `<a class="link" onclick="openSignoff('${s.id}')">Review</a> ·`,
  hide: ["file"], // the signed copy's path is on the review page
  derived: [
    ["Status", (s) => `<span class="stack">${show("status", s.status)}${Object.keys(signsOf(s)).length ? signChain(s) : ""}</span>`],
    ["Finished", finishedText],
    ["Tickets", (s) => { const c = signoffCheck(s); return c.tickets.length ? c.tickets.map((t) => `<span class="stack"><a class="link" onclick="traceReference('${t.id}')">${t.id}</a><small class="en">${esc(t.status)}</small></span>`).join(" ") : '<span class="muted">None linked</span>'; }],
    ["To note", (s) => { if (s.status === "Signed Off") return "—"; const c = signoffCheck(s); return c.notDone.length ? pill(`${plural(c.notDone.length, "ticket")} open`, "red") : c.notes.length ? pill(`${c.notes.length} open`, "amber") : pill("Clear", "green"); }],
  ],
  sort: (a, b) => SIGNOFF_ORDER.indexOf(a.status) - SIGNOFF_ORDER.indexOf(b.status),
  // Add opens the picker of versions ready to close; a sign-off is changed on its review page, not in a record form.
  form: () => "pickSignoffVersion()",
  can: (r) => !r && allowed("projects"),
  canDelete: (r) => allowed("projects") && (r.status === "Draft" || role === "admin"), // signed papers are not deleted
};
function signoffList() {
  const f = SIGNOFF_FILTERS[ui.signoffFilter] ? ui.signoffFilter : "All";
  const chips = `<div class="seg" role="group" aria-label="Show">${Object.keys(SIGNOFF_FILTERS).map((k) => `<button type="button" aria-pressed="${k === f}" onclick="ui.signoffFilter='${k}';go('signoff')">${k} <span class="count">${db.signoffs.filter(SIGNOFF_FILTERS[k]).length}</span></button>`).join("")}</div>`;
  return register("signoffs", { ...SIGNOFF_LIST, filter: SIGNOFF_FILTERS[f], tools: chips, empty: f === "All" ? "No sign-off yet. Add one when a version is released or all its tickets are Completed." : "None here." });
}

/* ---------- Add Sign-off: pick a version that is ready to close ---------- */
// Ready: a production release (not a beta) is recorded, or every ticket of the version is Completed. The same rule as Work Package.
function signoffReadiness(v) {
  const name = vName(v), ts = ticketsFor("", name), done = ts.filter((t) => t.status === "Completed").length;
  const release = soReleaseDay({ version: name }), released = db.qaRequests.some((r) => r.version === name && r.step === "released" && !isBeta(r));
  return { v, name, ts, done, release, ready: released || (ts.length > 0 && done === ts.length), charter: charterFor(v) };
}
function pickSignoffVersion() {
  const open = db.versions.filter((v) => !signoffOf(v)).map(signoffReadiness);
  const ready = open.filter((x) => x.ready), notReady = open.filter((x) => !x.ready && v_started(x.v));
  const row = (x, force) => `<tr><td><b>${esc(x.name)}</b><small class="muted">${x.ts.length ? `${x.done} / ${x.ts.length} ticket${x.ts.length > 1 ? "s" : ""} Completed` : "No ticket linked"}${x.release ? ` · released ${shortDate(x.release)}` : " · not released"}</small></td>
    <td>${x.charter ? `<span class="stack">${esc(x.charter.id)}<small class="muted">${x.charter.baselineTarget ? "target " + shortDate(x.charter.baselineTarget) : esc(x.charter.status)}</small></span>` : '<span class="muted">No charter</span>'}</td>
    <td class="pickact"><button type="button" class="btn ${force ? "" : "primary"}" onclick="document.getElementById('dialog').close();prepareSignoff('${esc(x.name)}')">${force ? "Prepare anyway" : "Prepare sign-off"}</button></td></tr>`;
  const byProject = (list, force) => [...new Set(list.map((x) => x.v.project))].map((p) => `<section class="pickgroup"><h4>${esc(p)}</h4><table class="picktable"><tbody>${list.filter((x) => x.v.project === p).map((x) => row(x, force)).join("")}</tbody></table></section>`).join("");
  const body = (ready.length ? byProject(ready) : `<p class="muted">No version is ready to close yet.</p>`) +
    `<p class="muted">Versions appear here once their production release is recorded or all their tickets are Completed, and only while they have no sign-off.</p>` +
    (role === "admin" && notReady.length ? `<details class="pickmore"><summary>Not ready yet (${notReady.length}): the administrator can prepare one anyway</summary>${byProject(notReady, true)}</details>` : "");
  initDialog("Add sign-off", "Pick the version to close", body, "", "");
}
const v_started = (v) => !["Planning", "Closed"].includes(v.status);

// The signed paper's place on the share drive, once the Director has signed.
function signedCopyDialog(id) {
  const s = db.signoffs.find((x) => x.id === id);
  initDialog(`Signed copy · ${esc(s.id)}`, esc(s.version), `<div class="field wide"><label>Share-drive path of the signed paper <b class="req">*</b></label><input name="file" required value="${esc(s.file || "")}" placeholder="P:\\DICT-DEV-PROJECT-MANAGEMENT\\Project Sign-off\\${esc(s.id)}.pdf"></div>`, `saveSignedCopy(this,'${id}')`, "Save");
}
function saveSignedCopy(form, id) {
  const s = db.signoffs.find((x) => x.id === id), file = form.file.value.trim();
  if (!file) return alert("Enter where the signed paper is kept.");
  s.file = file;
  document.getElementById("dialog").close();
  toast(`Signed copy of ${id} recorded.`);
  logAdmin(`Recorded the signed copy of ${id}: ${file}`, "signoffdetail");
}
function openSignoff(id) {
  ui.signoff = id;
  ui.tab.signoffreview = "Summary";
  go("signoffdetail");
}
// Start a sign-off for a version (from Work Package or the version), or open the one it already has.
function prepareSignoff(versionName) {
  const s = db.signoffs.find((x) => x.version === versionName);
  if (s) return openSignoff(s.id);
  const v = db.versions.find((x) => vName(x) === versionName), p = db.projects.find((x) => x.name === v?.project);
  const id = newReference("signoffs");
  db.signoffs.push({ id, version: versionName, preparedBy: (p?.managers || "").split(",")[0].trim() || namesWithAccess("Project Manager")[0] || "", status: "Draft", signs: {} });
  logAdmin(`Prepared sign-off ${id} for ${versionName}`, "signoff");
  openSignoff(id);
}

/* ---------- The review page ---------- */
pages.signoffdetail = () => {
  const s = db.signoffs.find((x) => x.id === ui.signoff) || db.signoffs[0];
  if (!s) return head("Project Sign-off", "No sign-off yet.");
  const c = signoffCheck(s), v = c.v, name = s.version;
  const [tab, bar] = tabs("signoffreview", ["Summary", "Sign-off form", "Tickets & teams", "Delivery", "QA & release", "Documents", "Tasks & risks", "Timesheets", "History"]);
  const ch = v ? charterFor(v) : null, base = baselineOf(ch), target = v ? planTarget(v) || v.target : "";
  const done = SIGNERS.filter((x) => signsOf(s)[x.key]).length;
  const late = base && ch.baselineTarget && target ? dayDiff(ch.baselineTarget, target) : null;
  const checklist = [
    [c.notDone.length ? "fail" : "ok", c.tickets.length ? (c.notDone.length ? `Tickets not completed: ${c.notDone.map((t) => `<a class="link" onclick="traceReference('${t.id}')">${t.id}</a> (${esc(t.status)})`).join(", ")}. The PM cannot sign until they are.` : `Every ticket is Completed (${c.tickets.map((t) => t.id).join(", ")}).`) : "No ticket is linked to this version."],
    ...c.notes.map((x) => ["note", `${x[0]} <a class="link" onclick="ui.tab.signoffreview='${x[1]}';go('signoffdetail')">See ${x[1]}</a>`]),
    ...(c.released ? [["ok", "Production release recorded."]] : []),
    ...(c.flow.length && !c.openActs.length ? [["ok", `All ${c.flow.length} SDLC activities are completed.`]] : []),
  ];
  const content = {
    Summary: () =>
      `<div class="cards">${metric("Status", show("status", s.status), `${done} of 3 signatures`)}${metric("Tickets completed", `${c.tickets.length - c.notDone.length} / ${c.tickets.length}`, !c.tickets.length ? "No ticket linked" : c.notDone.length ? "The PM signs when all are done" : signsOf(s).pm ? "All done when the PM signed" : "Ready for the PM to sign")}${metric("Target", target ? shortDate(target) : "—", late === null ? (ch ? "Charter not approved" : "No charter") : late > 0 ? `${late} days after the approved ${shortDate(ch.baselineTarget)}` : `On the approved ${shortDate(ch.baselineTarget)}`)}${metric("Still open", c.notes.length, c.notes.length ? "Reviewed before signing" : "Nothing open")}</div>` +
      panel("Signatures", `<p class="muted">The PM signs first, then the Deputy Director, then the Director. Signing off closes the version.</p>${signBoxes(s, "signoffs")}`) +
      panel("Review before signing", `<ul class="checks">${checklist.map(([k, t]) => `<li class="${k}">${t}</li>`).join("")}</ul>`) +
      ticketPanel(c.tickets, v?.project || ""),
    "Sign-off form": () => signoffFormTab(s),
    "Tickets & teams": () => c.tickets.length ? c.tickets.map((t) => panel(`${t.id} · ${esc(t.titleEn || t.title)}`,
      `<p><span class="kh">${esc(t.title)}</span>${t.titleEn ? `<small class="en">${esc(t.titleEn)}</small>` : ""}</p><p>${show("status", t.status)} ${t.priority ? prioChip(t.priority) : ""} <a class="link" onclick="traceReference('${t.id}')">Trace</a></p>` +
      sampleRows([["Team", "People", "Status", "Done on"], ...(t.assign || []).map((a) => [esc(a.team), `<span class="iwrap">${esc(peopleOf(a))}</span>`, status(a.status), a.doneOn ? shortDate(a.doneOn) : "—"])], "No team assigned.") +
      ((t.inits || []).length ? `<h4>Project initialization</h4>` + sampleRows([["Reference", "Project and version", "Charter", "Status"], ...t.inits.map((i) => [esc(i.id), `${esc(i.project)} ${esc(i.version || "")}`, esc(i.charter || "—"), status(i.status)])]) : ""))).join("")
      : `<div class="empty">No ticket is linked to this version.</div>`,
    Delivery: () => !v ? `<div class="empty">The version no longer exists.</div>` :
      panel("Plan against the approved baseline", ch ? `<p class="muted">Charter <a class="link" onclick="openCharter('${ch.id}')">${ch.id}</a> · ${show("status", ch.status)} ${signChain(ch)}</p>` +
        sampleRows([["Activity", "Approved due", "Due now", "Difference", "Status"], ...c.flow.map((a) => { const b = base?.[a.key], d = b && a.due ? dayDiff(b, a.due) : null; return [info(a.key)[1], b ? shortDate(b) : "—", a.due ? shortDate(a.due) : "—", d === null ? "—" : d > 0 ? `<span class="late">+${d} days</span>` : d < 0 ? `${d} days` : "On time", status(statusOf(a, v))]; })], "No SDLC plan.")
        : `<p class="muted">This version has no charter, so there is no approved baseline.</p>`) +
      (c.flow.length ? progressTab(v) : ""),
    "QA & release": () => panel("QA requests and results (FQA03, FQA04, RQA05)", qaRequestTable(c.qa, "No QA request for this version.")) + panel("DB requests (DBR001)", dbRequestTable(c.dbReqs, "No DB request for these tickets.")),
    Documents: () => register("documents", { title: "Documents", filter: (d) => d.version === name || (!d.version && c.tickets.some((t) => t.id === d.ticket)), preset: { version: name }, merge: DOC_MERGE, hide: ["unit"] }),
    "Tasks & risks": () => register("tasks", { filter: (k) => k.version === name || (!k.version && c.tickets.some((t) => t.id === k.ticket)), preset: { project: v?.project, version: name } }) + register("risks", { filter: (r) => r.version === name, preset: { version: name } }),
    Timesheets: () => versionHours(name),
    History: () => panel("History of this version and its tickets", v ? versionAudit(v, c.tickets) : ""),
  };
  return head(`Sign-off ${esc(s.id)} · ${esc(name)}`, `Review everything about the version and its tickets, then sign. ${v ? `<a class="link" onclick="openVersion('${v.id}')">Open the version</a>` : ""}`) +
    `<div class="filters">${button("Back to the sign-off list", "go('signoff')")}${button("Print for signature", `printSignoff('${s.id}')`)}${allowed("projects") && (s.status === "Signed Off" || role === "admin") ? button(s.file ? "Change signed copy" : "Record signed copy", `signedCopyDialog('${s.id}')`) : ""}</div>` +
    (s.file ? `<p class="muted">Signed copy: <span class="docpath">${esc(s.file)}</span></p>` : "") + bar + content[tab]();
};

/* ---------- Print for signature (charter and sign-off are signed on paper) ---------- */
// The page prints only the form (charter or sign-off), as on DICT's paper.
// The General Department of Taxation seal, at the top of every paper form. Loaded early so it is ready when printing.
const PS_LOGO = `<img class="ps-logo" src="img/gdt-logo.png" alt="General Department of Taxation">`;
new Image().src = "img/gdt-logo.png";
function printSheet(html) {
  let sheet = document.getElementById("printsheet");
  if (!sheet) { sheet = document.createElement("div"); sheet.id = "printsheet"; document.body.appendChild(sheet); }
  sheet.innerHTML = html;
  document.body.classList.add("printing");
  const done = () => { document.body.classList.remove("printing"); window.removeEventListener("afterprint", done); };
  window.addEventListener("afterprint", done);
  window.print();
}
const printRows = (head, rows) => `<table class="ps-table"><thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("") || `<tr><td colspan="${head.length}">—</td></tr>`}</tbody></table>`;
// printCharter is in charterform.js: it follows DICT's paper charter.
// printSignoff is in signoffform.js: it follows DICT's paper sign-off.
