/* ---------- Project team: who each team puts on a project ----------
   The chief of a team's bureau sets the project lead, co-lead and members once per project.
   Ticket pick-up then starts from that team and the chief can still change it for one ticket.
   Business Analyst is saved per BA code instead, because each BA code has its own crew. */
const BA_TEAM = "Business Analyst";
// { [project id]: { [team]: crew, "Business Analyst": { [BA code]: crew } } }, crew = { leader, colead, members: [], main }
// Samples: the project lead each team has on a project (this replaces the old Project leads field on the project form).
const rosters = {
  "SYS-001": { Development: { leader: "Officer A", colead: "", members: [], main: "" }, "Database Management": { leader: "Officer C", colead: "", members: [], main: "" }, "Quality Assurance": { leader: "QA Tester A", colead: "", members: [], main: "" }, "Security Assurance": { leader: "Officer H", colead: "", members: [], main: "" } },
  "SYS-002": { Development: { leader: "Officer A", colead: "", members: [], main: "" }, "Quality Assurance": { leader: "QA Tester A", colead: "", members: [], main: "" } },
  "SYS-003": { Development: { leader: "Officer A", colead: "", members: [], main: "" } },
  "SYS-004": { Development: { leader: "Officer A", colead: "", members: [], main: "" }, "Quality Assurance": { leader: "QA Tester A", colead: "", members: [], main: "" }, Deployment: { leader: "Officer H", colead: "", members: [], main: "" } },
  "SYS-010": { Development: { leader: "Officer A", colead: "", members: [], main: "" } },
};
const rosterOf = (projectId, team, code) => (team === BA_TEAM ? rosters[projectId]?.[BA_TEAM]?.[code] : rosters[projectId]?.[team]);
// The project a ticket belongs to, if it is linked to exactly one known project.
function projectOfTicket(t) {
  const ids = [...new Set(ticketLinks(t).map((l) => db.projects.find((p) => p.name === l.project)?.id).filter(Boolean))];
  return ids.length === 1 ? db.projects.find((p) => p.id === ids[0]) : null;
}
const asCrew = (c) => ({ leader: c.leader, colead: c.colead || "", members: c.members || [], main: c.main || "" });
// A BA code's crew: the saved team first, else the latest ticket that used the code.
function baCodeCrew(code) {
  if (!code) return null;
  for (const [pid, t] of Object.entries(rosters)) if (t[BA_TEAM]?.[code]) return { project: db.projects.find((p) => p.id === pid)?.name, crew: t[BA_TEAM][code], from: `the saved team of ${code}` };
  const prev = codesInUse().filter((c) => c.code === code && c.leader).pop();
  return prev ? { project: prev.project, crew: asCrew(prev), from: `${code} on ${prev.ticket}` } : null;
}
// A project's newest BA code crew, for a code that has no crew of its own yet.
function baProjectCrew(p) {
  const saved = Object.entries(rosters[p.id]?.[BA_TEAM] || {}).pop();
  if (saved) return { crew: saved[1], from: `${saved[0]}, the latest BA code of ${p.name}` };
  const prev = codesInUse().filter((c) => c.project === p.name && c.leader).pop();
  return prev ? { crew: asCrew(prev), from: `${prev.code}, the latest BA code of ${p.name}` } : null;
}
// Sets a crew list (see crewList) to a saved project lead, co-lead, members and main focus.
function presetCrew(crew, r) {
  crew.dataset.filling = "1";
  crew.querySelectorAll(".crewrow").forEach((row) => {
    const v = row.dataset.name === r.leader ? "leader" : row.dataset.name === r.colead ? "colead" : r.members.includes(row.dataset.name) ? "member" : "";
    const input = row.querySelector(`.roleseg input[value="${v}"]`);
    input.checked = true;
    crewRole(input);
  });
  const main = [...crew.querySelectorAll(".pmain")].find((p) => p.value === r.main && !p.disabled);
  if (main) { main.checked = true; main.dataset.on = "1"; }
  delete crew.dataset.filling;
  crew.dataset.auto = "1";
}
// [lead cell, members cell]: the project lead, with the co-lead beneath.
const rosterText = (r) => (r ? [`<b>${esc(r.leader)}</b> <small class="muted">project lead</small>` + (r.colead ? `<br><b>${esc(r.colead)}</b> <small class="muted">co-lead</small>` : ""), r.members.length ? esc(r.members.map((m) => (m === r.main ? `${m} (P)` : m)).join(", ")) : '<span class="muted">No members</span>'] : null);

// Panel on the project page: one row per team; Business Analyst has one row per BA code.
function teamPanel(p) {
  const row = (team, code) => {
    const r = rosterOf(p.id, team, code), txt = rosterText(r), can = canPick(team), arg = `'${p.id}','${esc(team)}'${code ? `,'${esc(code)}'` : ""}`;
    const act = can ? `<a class="link" onclick="rosterDialog(${arg})">${r ? "Change" : "Set team"}</a>` : "";
    return [esc(team) + (code ? ` <span class="code">${esc(code)}</span>` : ""), esc(TEAMS[team].bureau), txt ? txt[0] : '<span class="muted">Not set</span>', txt ? txt[1] : `<span class="muted">${can ? "Choose who works on this project" : "Waiting for the " + esc(TEAMS[team].bureau) + " chief"}</span>`, act];
  };
  const codes = [...new Set([...Object.keys(rosters[p.id]?.[BA_TEAM] || {}), ...baCodes().filter((c) => c.project === p.name).map((c) => c.code)])];
  const addBA = canPick(BA_TEAM) ? `<a class="link" onclick="rosterDialog('${p.id}','${BA_TEAM}')">Add BA code</a>` : "";
  const rows = Object.keys(TEAMS).flatMap((team) => (team !== BA_TEAM ? [row(team)] : [...codes.map((c) => row(team, c)), [esc(team), esc(TEAMS[team].bureau), '<span class="muted">One team per BA code</span>', '<span class="muted">' + (codes.length ? "Another code for this project" : "No BA code yet") + "</span>", addBA]]));
  return panel("Teams on this project", `<p class="muted">Each chief chooses the project lead, co-lead and members of their team for this project. Business Analyst is set for each BA code. Ticket pick-up starts from these teams.</p>` + sampleRows([["Team", "Bureau", "Project lead", "Members", ""], ...rows]));
}

function rosterDialog(pid, team, code = "") {
  const p = db.projects.find((x) => x.id === pid), r = rosterOf(pid, team, code), ba = team === BA_TEAM;
  if (!p || !canPick(team)) return;
  const dialog = document.getElementById("dialog");
  const title = ba && code ? `${esc(team)} team · ${esc(code)}` : `${esc(team)} team`;
  const codeField = ba ? (code ? `<input type="hidden" name="bacode" value="${esc(code)}">` : `<section><h4>BA code <b class="req">*</b></h4><input name="bacode" placeholder="BA-2026-041" autocomplete="off" required aria-label="BA code"></section>`) : "";
  const arg = `'${pid}','${esc(team)}'${ba ? `,'${esc(code)}'` : ""}`;
  dialog.innerHTML = `<form class="recform pickform" onsubmit="confirmRoster(event,${arg})"><header><div><h3>${title}</h3><small>${esc(p.name)} · ${esc(TEAMS[team].bureau)}</small></div><button type="button" class="x" aria-label="Close" onclick="this.closest('dialog').close()">×</button></header>
    <div class="pickmain">${codeField}<section><h4>Who works on ${ba ? "this BA code" : "this project"} <b class="req">*</b></h4><p class="hint">Choose one project lead, who is accountable. A co-lead and members are optional; mark one P as the main focus.</p>${crewList(team)}</section></div>
    <footer>${r ? `<button type="button" class="btn ghost" onclick="clearRoster(${arg})">Clear team</button>` : ""}<button type="button" class="btn" onclick="this.closest('dialog').close()">Cancel</button><button class="btn primary">Save team</button></footer></form>`;
  dialog.showModal();
  if (r) presetCrew(dialog.querySelector(".crew"), r);
}
function confirmRoster(event, pid, team, code = "") {
  event.preventDefault();
  const form = event.target, p = db.projects.find((x) => x.id === pid), crew = readCrew(form.querySelector(".crew") || form);
  if (!crew.leader) return alert("Choose a project lead: set one person to Project lead.");
  if (team === BA_TEAM) {
    code = form.querySelector("[name=bacode]").value.trim().toUpperCase();
    if (!code) return alert("Enter the BA code, e.g. BA-2026-041.");
    const other = baCodes().find((c) => c.code === code && c.project !== p.name) || Object.entries(rosters).find(([id, t]) => id !== pid && t[BA_TEAM]?.[code]);
    if (other) return alert(`${code} already belongs to another project. One BA code belongs to one project.`);
    ((rosters[pid] ||= {})[BA_TEAM] ||= {})[code] = crew;
  } else (rosters[pid] ||= {})[team] = crew;
  save();
  finish(`Set the ${team}${code ? " " + code : ""} team of ${p.name}`);
}
function clearRoster(pid, team, code = "") {
  if (team === BA_TEAM) delete rosters[pid]?.[BA_TEAM]?.[code]; else delete rosters[pid]?.[team];
  save();
  finish(`Cleared the ${team}${code ? " " + code : ""} team of ${db.projects.find((x) => x.id === pid).name}`);
}
// Fills a crew from a saved team and says so; the chief can change it for this ticket.
function fillCrew(crew, r, from) {
  presetCrew(crew, r);
  crew.insertAdjacentHTML("beforebegin", `<p class="notice crewnote">Filled in from ${esc(from)}. Change it here if this ticket needs different people.</p>`);
}
// Ticket pick-up: start from the project's team.
function prefillPickup(dialog, t, team) {
  const p = projectOfTicket(t);
  if (!TEAMS[team].codes) return dialog.querySelectorAll("[name=pproject]").forEach(prefillProject);
  if (!p) return;
  if (TEAMS[team].codes) { // BA: the first code starts on the ticket's project; every code re-fills when its code or project changes
    const sel = dialog.querySelector("[name=baproject]");
    if (sel) { sel.value = p.name; prefillCode(sel); }
    return;
  }
}
// A project box only accepts a name from the list.
function validProject(input) {
  const ok = !input.value || !!projectNamed(input.value);
  input.setCustomValidity(ok ? "" : "Choose a project from the list.");
  if (!ok) input.reportValidity();
  return ok;
}
// A new project choice starts its version list over, then fills the crew.
function projectChanged(select) {
  if (!validProject(select)) return;
  const block = select.closest(".projblock"), ver = block.querySelector("[name=pversion]");
  if (ver) { // the version follows the project
    ver.value = select.value ? autoVersion(block.dataset.ticket, block.dataset.team, select.value) : "";
    ver.nextElementSibling.textContent = ver.value ? "Version " + ver.value : "Version not known yet";
  }
  prefillProject(select);
}
// Other teams: one crew per project, filled from the project's team. A crew the chief already edited is left alone.
function prefillProject(select) {
  const block = select.closest(".projblock"), crew = block.querySelector(".crew"), p = projectNamed(select.value), r = p && rosterOf(p.id, block.dataset.team);
  markProjectLead(crew, p, r?.leader);
  if (crewTouched(crew)) return;
  block.querySelector(".crewnote")?.remove();
  if (r) fillCrew(crew, r, `the ${p.name} team`);
  else clearAutoCrew(block);
  pickSummary(select.form);
}
// BA: one crew per BA code. Fills from the code's own crew, else the project's latest BA code. A crew the chief already edited is left alone.
function crewTouched(crew) { return crew.querySelector(`.roleseg input:not([value=""]):checked`) && crew.dataset.auto !== "1"; }
function clearAutoCrew(block) {
  block.querySelector(".crewnote")?.remove();
  const crew = block.querySelector(".crew");
  if (crew.dataset.auto !== "1") return;
  crew.querySelectorAll(".crewrow").forEach((row) => { row.querySelector(`.roleseg input[value=""]`).checked = true; crewRole(row.querySelector(".roleseg input")); });
  crew.dataset.auto = "";
}
function prefillCode(select) {
  if (!validProject(select)) return;
  const block = select.closest(".codeblock"), crew = block.querySelector(".crew"), p = projectNamed(select.value);
  const code = block.querySelector("[name=bacode]").value.trim().toUpperCase(), own = baCodeCrew(code);
  const src = (own && own.project === select.value ? own : p && baProjectCrew(p)) || null;
  markProjectLead(crew, p, src?.crew.leader);
  if (crewTouched(crew)) return;
  if (!src) clearAutoCrew(block);
  else { block.querySelector(".crewnote")?.remove(); fillCrew(crew, src.crew, src.from); }
  pickSummary(select.form);
}
// A BA code that has a crew brings back its project and that crew, so the chief only revises what changed.
function prefillByCode(input) {
  const code = input.value.trim().toUpperCase(), block = input.closest(".codeblock"), crew = block.querySelector(".crew"), own = baCodeCrew(code);
  if (!own) return;
  const sel = block.querySelector("[name=baproject]");
  if (projectNamed(own.project)) sel.value = own.project;
  if (crewTouched(crew)) return;
  block.querySelector(".crewnote")?.remove();
  fillCrew(crew, own.crew, own.from);
  pickSummary(input.form);
}

/* ---------- Finding people in a crew list ---------- */
const crewHas = (crew, name) => !!crew.querySelector(`.crewrow[data-name="${CSS.escape(name)}"]`);
// Type to narrow the list; anyone already given a role stays visible, and the bureau's other officers are searched too.
function crewFilter(input) {
  const crew = input.closest(".crew"), q = input.value.trim().toLowerCase();
  crew.toggleAttribute("data-searching", !!q);
  crew.querySelectorAll(".crewrow").forEach((r) => r.classList.toggle("nomatch", !!q && !r.dataset.name.toLowerCase().includes(q) && !r.querySelector('.roleseg input:not([value=""]):checked')));
}
// The officer set as this project's lead for the team is listed first and tagged.
function markProjectLead(crew, p, lead) {
  crew.querySelectorAll(".leadtag").forEach((x) => x.remove());
  if (!p || !lead || !crewHas(crew, lead)) return;
  const row = crew.querySelector(`.crewrow[data-name="${CSS.escape(lead)}"]`);
  row.querySelector(".who").insertAdjacentHTML("beforeend", `<small class="leadtag">Project lead of ${esc(p.name)}</small>`);
  crew.querySelector(".crewbar")?.after(row) || crew.prepend(row);
}

// Who leads each team on a project, worked out from the saved teams. BA has one lead per BA code, so it lists the leads of the project's codes.
function projectLeads(p) {
  const out = {};
  for (const team of Object.keys(TEAMS)) {
    if (team === BA_TEAM) {
      const leads = [...Object.values(rosters[p.id]?.[BA_TEAM] || {}).map((c) => c.leader), ...codesInUse().filter((c) => c.project === p.name).map((c) => c.leader)].flatMap((l) => String(l || "").split(",")).map((l) => l.trim()).filter(Boolean);
      if (leads.length) out[team] = [...new Set(leads)].join(", ");
    } else if (rosterOf(p.id, team)?.leader) out[team] = rosterOf(p.id, team).leader;
  }
  return out;
}
// Browsers that saved the older Project leads field keep their data: each lead becomes the project's saved team for that team, then the field is dropped.
function upgradeProjectLeads() {
  for (const p of db.projects) {
    for (const [team, leader] of Object.entries(p.leaders || {})) if (team !== BA_TEAM && leader && !rosterOf(p.id, team)) (rosters[p.id] ||= {})[team] = { leader, colead: "", members: [], main: "" };
    delete p.leaders;
  }
}
