// Reusable HTML builders shared by all pages.
const sampleRows = (rows) =>
  `<div class="tablewrap"><table><thead><tr>${rows[0].map((x) => `<th>${x}</th>`).join("")}</tr></thead><tbody>${
    rows.length > 1
      ? rows.slice(1).map((r) => `<tr>${r.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")
      : `<tr><td class="empty" colspan="${rows[0].length}">No records.</td></tr>`
  }</tbody></table></div>`;
const pill = (s, t = "") => `<span class="pill ${t}">${s}</span>`;
const metric = (label, val, note) => `<div class="metric"><small>${label}</small><strong>${val}</strong><small>${note}</small></div>`;
