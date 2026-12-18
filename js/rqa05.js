// RQA05 V1.1.1: QA's summary report on the testing, in DICT's paper layout. When every item passes, the QA Leader or
// Chief issues it (rqa05Dialog): the test lead, the dates, the transactions run with the bugs by severity, and an
// assessment of each function. Section I, the risk and the documents come from the request form (FQA03 or FQA04).
// QA prints it and takes it to management: the QA Chief, the Deputy Director, then the Director sign the last page.
const RQA05_GRADES = ["Very good", "Good", "Fair", "Poor"];
const RQA05_GRADES_KH = { "Very good": "ល្អណាស់", Good: "ល្អ", Fair: "ល្អបង្គួរ", Poor: "មធ្យម" };
const PRIORITY_KH = { Normal: "កម្រិតទាប", Urgent: "កម្រិតមធ្យម", Emergency: "កម្រិតខ្ពស់" };
const SEVERITIES = [["low", "Low", "ទាប"], ["minor", "Minor", "មធ្យម"], ["major", "Major", "ខ្ពស់"], ["critical", "Critical", "ធ្ងន់ធ្ងរ"]];
const RQA05_DOCS = [...QA_DOCS.filter((d) => d !== "Other"), "Testing Report", "Other"];
const RQA05_CC = [
  ["ការិយាល័យស្រាវជ្រាវ និងអភិវឌ្ឍប្រព័ន្ធ", "Research and Development Bureau"],
  ["ការិយាល័យហេដ្ឋារចនាសម្ព័ន្ធបច្ចេកវិទ្យាព័ត៌មាន", "IT Infrastructure Bureau"],
  ["ការិយាល័យគ្រប់គ្រងទិន្នន័យ", "Database Management Bureau", "ដើម្បីអនុវត្ត / for action"],
  ["ការិយាល័យសេវាបច្ចេកវិទ្យាព័ត៌មាន", "IT Service Bureau"],
  ["ការិយាល័យប្រព័ន្ធផ្សព្វផ្សាយ", "System Deployment Bureau"],
  ["ការិយាល័យបណ្តុះបណ្តាល", "Training Bureau", "ដើម្បីជូនជ្រាប / for information"],
  ["ឯកសារ-កាលប្បវត្តិ", "Archive"],
];

/* ---------- What QA fills in ---------- */
// Filled from the testing: one transaction per attempt, each failed attempt a Minor bug, a retested function Fair.
// The dates and the hours come from the request's QA tasks: the first start, the last finish, and the hours logged on them
// in submitted timesheets.
function rqa05Work(r) {
  const tasks = r.items.filter((i) => i.inScope).flatMap((i) => qaItemTasks(r, i)), ids = new Set(tasks.map((k) => k.id));
  const hours = (db.timesheets || []).filter((s) => SHEET_STEPS.includes(s.status)).flatMap((s) => s.rows).filter((x) => ids.has(x.task)).reduce((n, x) => n + x.hours.reduce((a, h) => a + (Number(h) || 0), 0), 0);
  const starts = tasks.map((k) => k.start || k.assignedOn).filter(Boolean).sort(), ends = tasks.map((k) => k.finishedOn).filter(Boolean).sort();
  return { tasks, hours, from: starts[0] || "", to: ends.at(-1) || "" };
}
// One tester's part of IV.2: their functions, and the dates of their tasks.
function rqa05Testers(r, x) {
  const items = r.items.filter((i) => i.inScope), names = [...new Set(items.map((i) => i.tester || x.lead || ""))];
  return names.map((name) => {
    const own = items.filter((i) => (i.tester || x.lead || "") === name), tasks = own.flatMap((i) => qaItemTasks(r, i));
    const starts = tasks.map((k) => k.start || k.assignedOn).filter(Boolean).sort(), ends = tasks.map((k) => k.finishedOn).filter(Boolean).sort();
    return { name, items: own, from: starts[0] || x.from, to: ends.at(-1) || x.to };
  });
}
function rqa05Defaults(r) {
  const items = r.items.filter((i) => i.inScope);
  const fails = items.reduce((n, i) => n + i.attempts.filter((a) => /Fail/.test(a)).length, 0);
  const testers = items.map((i) => i.tester).filter(Boolean), w = rqa05Work(r);
  return {
    lead: testers[0] || "", from: w.from || r.confirms?.recv?.on || r.confirms?.tchief?.on || r.requestedOn, to: w.to || r.report?.on || today(), hours: w.hours ? String(w.hours) : "", builtOn: r.requestedOn,
    grade: fails ? "Fair" : "Good", tx: { total: items.length + fails, pass: items.length, low: 0, minor: fails, major: 0, critical: 0 },
    items: items.map((i) => ({ id: i.id, grade: i.attempts.length > 1 ? "Fair" : "Good", comment: i.remark || "" })),
  };
}
const rqa05Of = (r) => ({ ...rqa05Defaults(r), ...(r.report?.paper || {}) });
const canIssueRqa05 = () => ["qalead", "qachief", "admin"].includes(role);
function rqa05Dialog() {
  const r = qa, p = rqa05Of(r), items = r.items.filter((i) => i.inScope), w = rqa05Work(r);
  const staff = [...new Set([...staffOf("Quality Assurance").map((o) => o.name), p.lead].filter(Boolean))];
  const num = (k, label) => pField(label, `<input type="number" min="0" step="1" name="tx_${k}" value="${p.tx[k]}">`);
  const steps = [
    ["Testing", `<div class="formgrid">${pField("Test lead", `<select name="lead">${options(staff, p.lead)}</select>`)}
      ${pField("Overall assessment", `<select name="grade">${options(RQA05_GRADES, p.grade)}</select>`)}
      ${pField("Testing started", `<input type="date" name="from" max="${today()}" value="${esc(p.from || "")}">`)}
      ${pField("Testing ended", `<input type="date" name="to" max="${today()}" value="${esc(p.to || "")}">`)}
      ${pField("Last update of the system", `<input type="date" name="builtOn" max="${today()}" value="${esc(p.builtOn || "")}">`, false)}
      ${pField("Testing hours", `<input type="number" min="0" name="hours" value="${esc(p.hours)}">`, false)}</div>`,
      `Section I of the paper. The dates and hours come from the ${w.tasks.length} QA task${w.tasks.length === 1 ? "" : "s"} of this request: the first start, the last finish, and ${w.hours} hour${w.hours === 1 ? "" : "s"} logged on them in submitted timesheets. The system, the type, the parts, the functions, the risk and the documents come from the request form.`],
    ["Transactions", `<div class="formgrid">${num("total", "Transactions run")}${num("pass", "Passed")}${SEVERITIES.map(([k, en]) => num(k, `Bugs found: ${en}`)).join("")}</div>`,
      "Section IV.1. Passed plus the bugs must add up to the transactions run. Every bug found has been fixed, or the testing would not have passed."],
    ["Functions", `<table class="scopetable"><thead><tr><th>Function</th><th>Tester</th><th>Result</th><th>Assessment</th><th>Comment <em>optional</em></th></tr></thead><tbody>${items.map((i, n) => {
      const x = p.items.find((y) => y.id === i.id) || {};
      return `<tr><td>${esc(i.name)}</td><td>${esc(i.tester || "—")}</td><td>${status(i.result)}</td><td><select name="g_${n}" aria-label="Assessment of ${esc(i.name)}">${options(RQA05_GRADES, x.grade || "Good")}</select></td><td><input name="c_${n}" value="${esc(x.comment || "")}" aria-label="Comment on ${esc(i.name)}"></td></tr>`;
    }).join("")}</tbody></table>`, "Section IV.2, the basic functional testing: one row per function. Each tester signs for their own functions on the printed page."],
  ];
  initDialog(`${r.report ? "Edit" : "Issue"} the result report (RQA05) · ${esc(r.id)}`, `${esc(r.version)} · every item passed`, wizard(steps), "saveRqa05(this)", r.report ? "Save report" : "Issue RQA05 and close UAT");
}
function saveRqa05(f) {
  const items = qa.items.filter((i) => i.inScope);
  const tx = Object.fromEntries(["total", "pass", ...SEVERITIES.map((s) => s[0])].map((k) => [k, Math.max(0, parseInt(f["tx_" + k].value, 10) || 0)]));
  const bugs = SEVERITIES.reduce((n, [k]) => n + tx[k], 0);
  if (!f.lead.value) return alert("Choose the test lead.");
  if (!f.from.value || !f.to.value) return alert("Enter the dates the testing started and ended.");
  if (f.to.value < f.from.value) return alert("The testing cannot end before it started.");
  if (f.to.value > today() || f.builtOn.value > today()) return alert("The dates cannot be in the future.");
  if (!tx.total) return alert("Enter how many transactions QA ran.");
  if (tx.pass + bugs !== tx.total) return alert(`Passed (${tx.pass}) plus the bugs found (${bugs}) must add up to the transactions run (${tx.total}).`);
  const paper = { lead: f.lead.value, from: f.from.value, to: f.to.value, hours: f.hours.value, builtOn: f.builtOn.value, grade: f.grade.value, tx,
    items: items.map((i, n) => ({ id: i.id, grade: f["g_" + n].value, comment: f["c_" + n].value.trim() })) };
  document.getElementById("dialog").close();
  if (qa.report) {
    qa.report.paper = paper;
    qa.log.unshift([now(), ROLES[role], `Edited the result report ${qa.report.id}`]);
    logAdmin(`Edited ${qa.report.id}`, currentPage);
    return go("qarequest");
  }
  makeRqa05(paper);
  qaMove("closed", `Verified all Pass and closed UAT. ${qa.report.id} issued${isBeta(qa) ? " for the beta build; deploy it or keep it as a test build" : "; waiting for management's production approval"}`);
}

/* ---------- Print: the paper's four pages ---------- */
// The pie of section IV.1: passed, then the bugs by severity.
function rqa05Pie(tx) {
  const parts = [["pass", "#2e9d4b"], ["low", "#9e9e9e"], ["minor", "#2f80d1"], ["major", "#f2c230"], ["critical", "#d93025"]].map(([k, c]) => [tx[k] || 0, c]).filter(([n]) => n);
  const total = parts.reduce((n, [x]) => n + x, 0);
  if (!total) return "";
  if (parts.length === 1) return `<svg class="ps-pie" viewBox="-1 -1 2 2" width="110" height="110"><circle r="1" fill="${parts[0][1]}"/></svg>`;
  let a = -Math.PI / 2;
  const slices = parts.map(([n, c]) => {
    const b = a + (n / total) * 2 * Math.PI, large = b - a > Math.PI ? 1 : 0;
    const d = `M0 0 L${Math.cos(a).toFixed(4)} ${Math.sin(a).toFixed(4)} A1 1 0 ${large} 1 ${Math.cos(b).toFixed(4)} ${Math.sin(b).toFixed(4)} Z`;
    a = b;
    return `<path d="${d}" fill="${c}"/>`;
  });
  return `<svg class="ps-pie" viewBox="-1 -1 2 2" width="110" height="110">${slices.join("")}</svg>`;
}
// Who signed the last page: the QA Chief issued it; management's decision fills the Deputy Director's and Director's boxes.
function rqa05Signers(r) {
  const d = r.decision || {}, one = (x, by) => (x ? { by: x.by || by, on: x.on, text: x.outcome ? `${x.outcome}${x.comment || x.note ? ": " + (x.comment || x.note) : ""}` : "" } : null);
  return {
    chief: r.report ? { by: r.report.by, on: r.report.on, text: "" } : null,
    dd: one(d.dd || (d.outcome && /Deputy/.test(d.by) ? d : null), "Deputy Director"),
    dir: one(d.dir || (d.outcome && !/Deputy/.test(d.by) ? d : null), d.dir ? "Director" : d.by),
  };
}
const psSignBox = (kh, en, role, s) => `<div class="ps-signbox"><b class="kh">${kh}</b><small>${en}</small>
  <div class="ps-line">${esc(s?.text || "")}</div><p>${s ? khDate(s.on) : "ថ្ងៃទី ...... ខែ ...... ឆ្នាំ ......"}</p><b class="kh">${role[0]}</b><small>${role[1]}</small><div class="ps-sigline"></div><span>${esc(s?.by || "")}</span></div>`;
function printRqa05(id) {
  const r = anyRequest(id), rep = r.report;
  if (!rep) return;
  const p = r.paper || paperDefaults(r.form, findTicket(r.ticket), r.version), x = rqa05Of(r), pr = projectRecordOf(r.version) || {}, v = versionNamed(r.version);
  const items = r.items.filter((i) => i.inScope), sign = rqa05Signers(r), tx = x.tx;
  const docs = { ...(p.docs || {}), "Testing Report": { soft: true, hard: true, comment: rep.id } };
  const rows = (cells) => `<tr>${cells}</tr>`;
  printSheet(psHeader("RQA05 / V1.1.1", "របាយការណ៍សង្ខេប ស្តីពី ការត្រួតពិនិត្យគុណភាពប្រព័ន្ធ-កម្មវិធីរបស់អគ្គនាយកដ្ឋានពន្ធដារ", "Summary report on the quality check of a GDT system or application", rep.id) +
    `<h2>I. ព័ត៌មានប្រព័ន្ធ-កម្មវិធី / System</h2><table class="ps-table ps-headtable"><tbody>
    ${rows(`<th>យោងលិខិត<br><small>Reference</small></th><td>លេខ / No ${esc(r.id)}</td><td>ចុះថ្ងៃទី / Dated ${khDate(r.requestedOn)}</td><td colspan="2">ពីការិយាល័យ / From: ស្រាវជ្រាវ និងអភិវឌ្ឍប្រព័ន្ធ (R&D Bureau)<br>ស្តីពី / Subject: ស្នើសុំត្រួតពិនិត្យ ${esc(pr.nameKh || pr.name || r.version)}</td>`)}
    ${rows(`<th>លេខសម្គាល់<br><small>Code</small></th><td colspan="2">${esc(pr.code || "")}</td><th>ជំនាន់<br><small>Version</small></th><td>${esc(v?.version || "")} [UAT]</td>`)}
    ${rows(`<th>ឈ្មោះជាភាសាខ្មែរ<br><small>Name (KH)</small></th><td colspan="4" class="kh">${esc(pr.nameKh || "")}</td>`)}
    ${rows(`<th>ឈ្មោះជាភាសាអង់គ្លេស<br><small>Name (EN)</small></th><td colspan="4">${esc(pr.name || r.version)}</td>`)}
    ${rows(`<th>វិសាលភាព<br><small>Scope</small></th><td colspan="4" class="prewrap">${esc(p.scope || "")}</td>`)}
    ${rows(`<th>អ្នកដឹកនាំត្រួតពិនិត្យ<br><small>Test lead</small></th><td>${esc(x.lead)}</td><th>អាទិភាព<br><small>Priority</small></th><td colspan="2">${psTicks(REQ_PRIORITIES, [r.priority || "Normal"], PRIORITY_KH)}</td>`)}
    ${rows(`<th>ប្រភេទការស្នើសុំ<br><small>Request type</small></th><td colspan="4">${psTicks(QA_TYPES, [p.type || (r.form === "FQA04" ? "Enhancements" : "")], QA_TYPES_KH)}</td>`)}
    ${rows(`<th>ថ្ងៃបច្ចុប្បន្នកម្មចុងក្រោយ<br><small>Last update</small></th><td>${x.builtOn ? khDate(x.builtOn) : ""}</td><th>ត្រួតពិនិត្យចាប់ពីថ្ងៃ<br><small>Tested from</small></th><td>${khDate(x.from)}</td><td>ដល់ / to ${khDate(x.to)}</td>`)}
    ${rows(`<th>ចំនួនម៉ោងត្រួតពិនិត្យ<br><small>Testing hours</small></th><td colspan="4">${esc(x.hours || "")}</td>`)}
    ${rows(`<th>លទ្ធផលរួម<br><small>Overall result</small></th><td colspan="2">ជាប់ / Pass</td><th>និទ្ទេស<br><small>Assessment</small></th><td>${RQA05_GRADES_KH[x.grade] || ""} / ${esc(x.grade)}</td>`)}
    ${rows(`<th>ផ្នែកត្រូវដាក់ដំណើរការ<br><small>Parts to deploy</small></th><td colspan="4">${psParts(r.form === "FQA04" ? FQA04_PARTS : QA_PARTS, p)}</td>`)}
    ${rows(`<th>មុខងារត្រួតពិនិត្យ<br><small>Functions tested</small></th><td colspan="4">${items.map((i, n) => `${n + 1}. ${esc(i.name)}${i.desc ? ` <small>(${esc(i.desc)})</small>` : ""}`).join("<br>")}</td>`)}
    </tbody></table>
    <h2>II. ការវាយតម្លៃហានិភ័យ / Risk assessment</h2><table class="ps-table"><tbody>
      <tr><th>ផលប៉ះពាល់ផ្នែកបច្ចេកទេស<br><small>Technical impact</small></th>${TECH_IMPACT.map(([level, list]) => `<td><b>${level}</b><br>${list.map((t) => `${tick((p.tech || []).includes(t))} ${esc(t)}`).join("<br>")}</td>`).join("")}</tr>
      <tr><th>ផលប៉ះពាល់ផ្នែកច្បាប់<br><small>Legal impact</small></th><td colspan="3">${psTicks(LEGAL_RISKS, p.legal)}</td></tr></tbody></table>
    <h2>III. ព័ត៌មានសំណុំឯកសារគាំទ្រអភិវឌ្ឍប្រព័ន្ធ-កម្មវិធី / Supporting documents</h2><table class="ps-table"><thead><tr><th>ល.រ</th><th>ប្រភេទឯកសារ / Document</th><th>ឯកសារទន់<br><small>Soft</small></th><th>ឯកសាររឹង<br><small>Hard</small></th><th>មតិយោបល់ / Comment</th></tr></thead><tbody>
      ${RQA05_DOCS.map((d, i) => `<tr><td>${i + 1}</td><td>${esc(d)}</td><td class="ps-box">${tick(docs[d]?.soft)}</td><td class="ps-box">${tick(docs[d]?.hard)}</td><td>${esc(docs[d]?.comment || "")}</td></tr>`).join("")}</tbody></table>
    <h2>IV. ព័ត៌មានត្រួតពិនិត្យគុណភាពលើប្រព័ន្ធ-កម្មវិធី / Testing</h2>
    <p class="ps-keep"><b>1. ផ្នែកព័ត៌មានប្រតិបត្តិការ / Executed transaction information</b></p>
    <table class="ps-table ps-tx"><thead><tr><th rowspan="2">ចំនួនប្រតិបត្តិការសរុប<br><small>Transactions</small></th><th rowspan="2">ជោគជ័យ<br><small>Pass</small></th><th colspan="4">កម្រិតផលប៉ះពាល់នៃបញ្ហា / Bug severity</th></tr>
      <tr>${SEVERITIES.map(([, en, kh]) => `<th>${kh}<br><small>${en}</small></th>`).join("")}</tr></thead>
      <tbody><tr><td>${tx.total}</td><td>${tx.pass}</td>${SEVERITIES.map(([k]) => `<td>${tx[k]}</td>`).join("")}</tr>
      <tr><td colspan="6" class="ps-piecell">${rqa05Pie(tx)}<span class="ps-legend">${[["Pass", "#2e9d4b"], ...SEVERITIES.map(([k, en], i) => [en, ["#9e9e9e", "#2f80d1", "#f2c230", "#d93025"][i]])].map(([l, c]) => `<i style="background:${c}"></i>${l}`).join(" ")}</span></td></tr></tbody></table>
    <p class="ps-note">* សម្គាល់៖ រាល់បញ្ហាមានកម្រិតផលប៉ះពាល់ (មធ្យម ខ្ពស់ និងធ្ងន់ធ្ងរ) ដែលបានបង្ហាញនៅក្នុងក្រាបត្រូវបានដោះស្រាយរួចរាល់។ Every bug shown in the chart has been fixed.</p>
    <p class="ps-keep"><b>2. ផ្នែកត្រួតពិនិត្យដំណើរការមុខងារ / Basic functional testing</b></p>
    ${(() => { let n = 0; return rqa05Testers(r, x).map((tt) => `<table class="ps-table"><tbody><tr><th>អត្តលេខ<br><small>Officer ID</small></th><td></td><th>ឈ្មោះមន្ត្រី<br><small>Name</small></th><td>${esc(tt.name)}</td><th>ហត្ថលេខាមន្ត្រីត្រួតពិនិត្យ<br><small>Tester's signature</small></th></tr>
      <tr><th>ថ្ងៃចាប់ផ្តើម<br><small>Started</small></th><td>${khDate(tt.from)}</td><th>ថ្ងៃបញ្ចប់<br><small>Ended</small></th><td>${khDate(tt.to)}</td><td rowspan="2" class="ps-sigcell"></td></tr>
      <tr><th>លទ្ធផល<br><small>Result</small></th><td colspan="3">ជាប់ / Pass</td></tr></tbody></table>
    <table class="ps-table"><thead><tr><th>ល.រ</th><th>ផ្នែកត្រួតពិនិត្យ / Function</th><th>លទ្ធផល<br><small>Result</small></th><th>និទ្ទេស<br><small>Assessment</small></th><th>មតិយោបល់ / Comment</th></tr></thead><tbody>
      ${tt.items.map((i) => { const g = x.items.find((y) => y.id === i.id) || {}; n += 1; return `<tr><td>${n}</td><td>${esc(i.name)}</td><td>${i.result === "Pass" ? "ជាប់ / Pass" : esc(i.result)}</td><td>${RQA05_GRADES_KH[g.grade] || ""} ${esc(g.grade || "")}</td><td>${esc(g.comment || "")}</td></tr>`; }).join("")}</tbody></table>`).join(""); })()}
    <div class="ps-break"></div>
    <div class="ps-signs2">
      ${psSignBox("បានឃើញ និងសូមគោរពជូនលោកប្រធាននាយកដ្ឋាន មេត្តាពិនិត្យ និងសម្រេចដោយក្តីអនុគ្រោះ", "Seen; respectfully submitted to the Director for review and decision", ["អនុប្រធាននាយកដ្ឋានទទួលបន្ទុក", "Deputy Director in charge"], sign.dd)}
      ${psSignBox("បានឃើញ និងត្រួតពិនិត្យត្រឹមត្រូវ", "Seen and checked as correct", ["ប្រធានការិយាល័យធានាគុណភាព", "Chief of the Quality Assurance Bureau"], sign.chief)}
    </div>
    <div class="ps-signs1">${psSignBox("ពិនិត្យសម្រេច និងផ្តល់អនុសាសន៍", "Review, decision and instructions", ["ប្រធាននាយកដ្ឋានបច្ចេកវិទ្យាព័ត៌មាន", "Director of the IT Department"], sign.dir)}</div>
    <div class="ps-cc"><b>ចម្លងជូន / Copies to:</b><ul>${RQA05_CC.map(([kh, en, why]) => `<li>${kh} <small>${en}</small>${why ? `<br><em>"${why}"</em>` : ""}</li>`).join("")}</ul></div>`);
}
