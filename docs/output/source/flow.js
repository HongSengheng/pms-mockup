// Draws a flow diagram from a spec: boxes at fixed positions and arrows between their edges.
// box: { id, x, y, w, h, t (title), d (text), k: "accent" | "side" | "step", n (step number) }
// arrow: [from, to, fromSide, toSide, { label, dash, fo (from offset), to (to offset), mid, lx, ly }]
function drawDiagram(el, spec) {
  const W = spec.w || 210, H = spec.h || 58, boxes = {};
  for (const b of spec.boxes) {
    const x = { w: W, h: H, ...b };
    boxes[b.id] = x;
    const d = document.createElement("div");
    d.className = "box" + (x.k ? " " + x.k : "");
    Object.assign(d.style, { left: x.x + "px", top: x.y + "px", width: x.w + "px", height: x.h + "px" });
    d.innerHTML = (x.n ? `<span class="num">${x.n}</span>` : "") + `<b>${x.t}</b>${x.d || ""}`;
    el.appendChild(d);
  }
  const NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "wires");
  svg.setAttribute("width", el.offsetWidth); svg.setAttribute("height", el.offsetHeight);
  svg.innerHTML = '<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#5d7488" stroke="none"/></marker></defs>';
  el.insertBefore(svg, el.firstChild);
  const at = (b, side, off = 0) => ({ top: [b.x + b.w / 2 + off, b.y], bottom: [b.x + b.w / 2 + off, b.y + b.h], left: [b.x, b.y + b.h / 2 + off], right: [b.x + b.w, b.y + b.h / 2 + off] }[side]);
  const vert = (s) => s === "top" || s === "bottom";
  for (const [f, t, fs, ts, o = {}] of spec.arrows || []) {
    const [x1, y1] = at(boxes[f], fs, o.fo), [x2, y2] = at(boxes[t], ts, o.to);
    let pts;
    if (x1 === x2 || y1 === y2) pts = [[x1, y1], [x2, y2]];
    else if (vert(fs) && vert(ts)) { const m = o.mid ?? (y1 + y2) / 2; pts = [[x1, y1], [x1, m], [x2, m], [x2, y2]]; }
    else if (!vert(fs) && !vert(ts)) { const m = o.mid ?? (x1 + x2) / 2; pts = [[x1, y1], [m, y1], [m, y2], [x2, y2]]; }
    else if (vert(fs)) pts = [[x1, y1], [x1, y2], [x2, y2]];
    else pts = [[x1, y1], [x2, y1], [x2, y2]];
    const p = document.createElementNS(NS, "path");
    p.setAttribute("d", "M" + pts.map((q) => q.join(" ")).join(" L"));
    p.setAttribute("marker-end", "url(#ah)");
    if (o.dash) p.setAttribute("class", "dash");
    svg.appendChild(p);
    if (o.label) {
      // the label sits on the middle of the longest segment unless placed
      let best = 0, mx = 0, my = 0;
      for (let i = 1; i < pts.length; i++) { const len = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (len > best) { best = len; mx = (pts[i][0] + pts[i - 1][0]) / 2; my = (pts[i][1] + pts[i - 1][1]) / 2; } }
      const l = document.createElement("span");
      l.className = "lbl"; l.textContent = o.label;
      Object.assign(l.style, { left: (o.lx ?? mx) + "px", top: (o.ly ?? my) + "px" });
      el.appendChild(l);
    }
  }
}
window.addEventListener("load", () => document.querySelectorAll(".diagram").forEach((el) => drawDiagram(el, SPECS[el.dataset.spec])));
