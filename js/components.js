// Reusable HTML builders shared by all pages.
const isNumber = (x) => typeof x === "number" || /^-?\d+(\.\d+)?[h%]?$/.test(String(x).trim());
const sampleRows = (rows, empty = "No records.") => {
  const body = rows.slice(1);
  const numeric = rows[0].map((_, i) => body.length > 0 && body.every((r) => isNumber(r[i])));
  const cls = (i) => (numeric[i] ? ' class="num"' : "");
  return `<div class="tablewrap"><table><thead><tr>${rows[0].map((x, i) => `<th${cls(i)}>${x}</th>`).join("")}</tr></thead><tbody>${
    body.length
      ? body.map((r) => `<tr>${r.map((x, i) => `<td${cls(i)}>${x}</td>`).join("")}</tr>`).join("")
      : `<tr><td class="empty" colspan="${rows[0].length}">${empty}</td></tr>`
  }</tbody></table></div>`;
};
const pill = (s, t = "") => `<span class="pill ${t}">${s}</span>`;
const metric = (label, val, note) => `<div class="metric"><small>${label}</small><strong>${val}</strong><small>${note}</small></div>`;
