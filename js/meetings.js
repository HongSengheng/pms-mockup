/* ---------- Meetings on a ticket ---------- */
// DICT meets the requester a few times until a ticket is done. The PM, the Coordinator or anyone on the ticket's
// SDLC teams records each meeting in a few lines: when, what kind, who came on each side, a summary,
// the result and what to do next, and the date of the next meeting.
// A meeting: { id, on, type, guests, dict, summary, result, next, remark, by, recordedOn }

const MEETING_TYPES = ["Requirement discussion", "Demo / review", "Progress follow-up", "Handover", "Other"];
const meetingsOf = (t) => t.meetings || [];
// Who may record: the PM roles, or anyone whose team is on the ticket.
const canMeet = (t) => allowed("meetings") && (role === "admin" || PM_ROLES.includes(role) || (t.assign || []).some((a) => (ROLE_TEAMS[role] || []).includes(a.team)));
const lastMeeting = (t) => [...meetingsOf(t)].sort((a, b) => a.on.localeCompare(b.on)).at(-1);
// "2 meetings · last 5 Dec · next 18 Dec"
function meetingLine(t) {
  const list = meetingsOf(t), last = lastMeeting(t);
  return list.length ? `${plural(list.length, "meeting")} · last ${shortDate(last.on)}${last.next ? ` · next ${shortDate(last.next)}` : ""}` : "";
}

function meetingDialog(id, mid = "") {
  const t = findTicket(id), m = meetingsOf(t).find((x) => x.id === mid) || {};
  if (!canMeet(t)) return alert("Only the PM, the Coordinator and the teams on this ticket record its meetings.");
  const field = (label, html, req, wide) => `<div class="field${wide ? " wide" : ""}"><label>${label}${req ? ' <b class="req">*</b>' : " <em>optional</em>"}</label>${html}</div>`;
  const dialog = document.getElementById("dialog");
  dialog.innerHTML = `<form class="recform meetform" onsubmit="saveMeeting(event,'${id}','${mid}')"><header><div><h3>${mid ? "Edit meeting" : "Record a meeting"} · ${esc(id)}</h3><small>${esc(t.titleEn || t.title)}</small></div><button type="button" class="link" onclick="traceReference('${id}')">Back to the ticket</button></header>
    <div class="formgrid">
      ${field("Meeting date", `<input type="date" name="on" required max="${today()}" value="${esc(m.on || today())}">`, true)}
      ${field("Type", `<select name="type">${options(MEETING_TYPES, m.type)}</select>`, true)}
      ${field("Requester side", `<textarea name="guests" rows="2" placeholder="Who came from the requester, e.g. Finance Bureau: Mr. Dara, Ms. Sophea">${esc(m.guests || "")}</textarea>`, false, true)}
      ${field("DICT side", `<textarea name="dict" rows="2" placeholder="Who came from DICT, e.g. PM A, Officer B (BA), Officer D (BA)">${esc(m.dict || "")}</textarea>`, false, true)}
      ${field("Summary", `<textarea name="summary" rows="4" required placeholder="What was discussed">${esc(m.summary || "")}</textarea>`, true, true)}
      ${field("Result & to-do", `<textarea name="result" rows="4" placeholder="What was agreed, and who does what next">${esc(m.result || "")}</textarea>`, false, true)}
      ${field("Next meeting", `<input type="date" name="next" value="${esc(m.next || "")}">`, false)}
      ${field("Remark", `<textarea name="remark" rows="2" placeholder="Anything else worth noting">${esc(m.remark || "")}</textarea>`, false, true)}
    </div><footer><button type="button" class="btn" onclick="traceReference('${id}')">Cancel</button><button class="btn primary">${mid ? "Save" : "Record meeting"}</button></footer></form>`;
  if (!dialog.open) dialog.showModal();
}
function saveMeeting(event, id, mid) {
  event.preventDefault();
  const f = event.target, t = findTicket(id), one = (n) => f[n].value.trim();
  if (!one("summary")) return alert("Write a short summary of the meeting.");
  if (!f.on.value || f.on.value > today()) return alert("Enter the date of the meeting. It cannot be in the future.");
  if (f.next.value && f.next.value < f.on.value) return alert("The next meeting cannot be before this one.");
  const values = { on: f.on.value, type: f.type.value, guests: one("guests"), dict: one("dict"), summary: one("summary"), result: one("result"), next: f.next.value, remark: one("remark") };
  t.meetings ||= [];
  let m = t.meetings.find((x) => x.id === mid);
  if (m) Object.assign(m, values);
  else t.meetings.push((m = { id: `${id}-M${t.meetings.length + 1}`, ...values, by: ROLES[role], recordedOn: today() }));
  addHistory(id, `Meeting ${mid ? "updated" : "recorded"}: ${m.type}, ${shortDate(m.on)}`, `${m.summary}${m.result ? " · Result & to-do: " + m.result : ""}`);
  toast(`${m.id} ${mid ? "saved" : "recorded"}.`);
  logAdmin(`${mid ? "Updated" : "Recorded"} meeting ${m.id} on ${id}`, currentPage);
  traceReference(id);
}
// The ticket's meetings, newest first, for Trace.
function meetingsPanel(t) {
  const list = [...meetingsOf(t)].sort((a, b) => b.on.localeCompare(a.on)), can = canMeet(t);
  const row = (label, text) => (text ? `<dt>${label}</dt><dd class="prewrap">${esc(text)}</dd>` : "");
  const card = (m) => `<article class="meeting"><div class="mhead"><b>${shortDate(m.on)} · ${esc(m.type)}</b><small class="muted">${esc(m.id)} · recorded by ${esc(m.by)}</small>${can ? `<a class="link" onclick="meetingDialog('${t.id}','${m.id}')">Edit</a>` : ""}</div>
    <dl>${row("Requester side", m.guests)}${row("DICT side", m.dict)}${row("Summary", m.summary)}${row("Result & to-do", m.result)}${m.next ? `<dt>Next meeting</dt><dd>${shortDate(m.next)}</dd>` : ""}${row("Remark", m.remark)}</dl></article>`;
  return `<h4>Meetings (${list.length})${can ? ` <button type="button" class="btn small" onclick="meetingDialog('${t.id}')">＋ Record meeting</button>` : ""}</h4>` +
    (list.length ? list.map(card).join("") : `<p class="muted">No meetings recorded yet.${can ? " After each meeting with the requester, record the summary, the result and what to do next." : ""}</p>`);
}

// Samples: AP-028 had a requirement discussion and meets again tomorrow; AP-029 showed a demo to Finance.
// Meetings saved by the earlier form (names picked, to-dos one by one) are turned into the same few lines of text.
function seedMeetings() {
  const add = (id, list) => { const t = findTicket(id); if (t && !t.meetings) t.meetings = list; };
  const plus = (days) => { const d = new Date(today()); d.setDate(d.getDate() + days); return d.toISOString().slice(0, 10); };
  add("AP-028", [{ id: "AP-028-M1", on: "2026-12-03", type: "Requirement discussion", guests: "GDT Treasury: payment team (2 officers)", dict: "PM A, Officer B (BA), Officer D (BA)",
    summary: "Treasury wants taxpayers to pay by KHQR in the Receiving Payment System and in the HomeTax app. Walked through today's payment screens and where a QR option fits.",
    result: "KHQR is a second payment option next to the bank transfer, with one shared payment Flow for both systems.\nTo-do: Treasury sends the KHQR merchant specification (by 10 Dec). BA (Officer D) draws the shared payment Flow. Treasury confirms who signs the QR merchant agreement.",
    next: plus(1), by: "Project Manager", recordedOn: "2026-12-03" }]);
  add("AP-029", [{ id: "AP-029-M1", on: "2026-11-20", type: "Requirement discussion", guests: "Finance Bureau: deputy chief, 2 officers", dict: "PM A, Officer B (BA)",
    summary: "Finance explained how expense claims are approved on paper today and who signs at each step.", result: "The head of each bureau approves online; Finance pays after approval.\nTo-do: Finance sends the current paper approval form.",
    next: "2026-12-05", by: "Project Manager", recordedOn: "2026-11-20" },
    { id: "AP-029-M2", on: "2026-12-05", type: "Demo / review", guests: "Finance Bureau: deputy chief, 3 officers", dict: "PM A, Officer B (BA), Officer D (BA)",
    summary: "Demo of the approval Flow and the claim screens.", result: "Flow accepted. Two screens to revise: the claim list needs the approver's name, and the approve button needs a confirmation.\nTo-do: BA (Officer D) revises the two screens by 15 Dec. Signed MoM: DOC-108.",
    next: "", remark: "Finance asked to see the revised screens before UAT.", by: "Officer B", recordedOn: "2026-12-05" }]);
  for (const t of [...db.actions, ...db.unplanned]) for (const m of meetingsOf(t)) {
    if (Array.isArray(m.dict)) m.dict = m.dict.join(", ");
    if (m.todos) {
      const todos = m.todos.map((x) => `${x.what}${x.who ? " (" + x.who + ")" : ""}${x.due ? " by " + shortDate(x.due) : ""}`);
      m.result = [m.result, todos.length ? "To-do: " + todos.join("; ") : ""].filter(Boolean).join("\n");
      delete m.todos;
    }
    delete m.mom;
  }
}
