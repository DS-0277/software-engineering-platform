/*
 * Frameworks, Libraries & Tools · step-by-step workflow diagrams.
 *
 * A flat, drawn diagram (boxes, pills, drums and documents joined by arrows) that you walk through with
 * Back / Next. Each step lights up some boxes and arrows, sends a dot along the lit arrows, and explains
 * what is happening. A lighter, faster alternative to the 3D labs, so lessons do not all look alike.
 *
 *   FWFLOW.labs            { id, lesson, after, title, brief, w, h, nodes, edges, steps }
 *       nodes: [{ id, x, y, w, h, label, sub, color, shape: 'box'|'pill'|'drum'|'doc'|'cloud' }]
 *       edges: [{ from, to, label, dashed, bend }]
 *       steps: [{ title, text, on: [nodeIds], go: [[from, to], ...], bad: [nodeIds] }]
 *   FWFLOW.validate(lab)   list of problems (runs in Node)
 *   FWFLOW.mount(host, lab)
 */
(function () {
  'use strict';
  var F = window.FWFLOW = window.FWFLOW || {};
  F.labs = F.labs || [];
  F.validate = function (lab) {
    var errs = [], ids = {};
    (lab.nodes || []).forEach(function (n) { if (ids[n.id]) errs.push(lab.id + ': duplicate node ' + n.id); ids[n.id] = 1; if (!n.label) errs.push(lab.id + ': node ' + n.id + ' needs a label'); if (n.x + n.w > lab.w + 1 || n.y + n.h > lab.h + 1) errs.push(lab.id + ': node ' + n.id + ' is outside the drawing'); });
    var edges = {};
    (lab.edges || []).forEach(function (e) { if (!ids[e.from] || !ids[e.to]) errs.push(lab.id + ': edge with unknown end ' + e.from + '->' + e.to); edges[e.from + '>' + e.to] = 1; });
    if (!lab.steps || lab.steps.length < 2) errs.push(lab.id + ': needs at least two steps');
    (lab.steps || []).forEach(function (s, i) {
      if (!s.title || !s.text) errs.push(lab.id + ' step ' + (i + 1) + ': needs a title and text');
      (s.on || []).concat(s.bad || []).forEach(function (n) { if (!ids[n]) errs.push(lab.id + ' step ' + (i + 1) + ': unknown node ' + n); });
      (s.go || []).forEach(function (p) { if (!edges[p[0] + '>' + p[1]]) errs.push(lab.id + ' step ' + (i + 1) + ': no edge ' + p.join('->')); });
      if (/undefined|NaN/.test(s.title + s.text)) errs.push(lab.id + ' step ' + (i + 1) + ': undefined or NaN in text');
    });
    return errs;
  };
  if (typeof document === 'undefined' || !document.createElement) { F.mount = function () {}; return; }

  var NS = 'http://www.w3.org/2000/svg';
  function esc(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function mid(n) { return { x: n.x + n.w / 2, y: n.y + n.h / 2 }; }
  function edgePoint(n, toward) {
    var c = mid(n), dx = toward.x - c.x, dy = toward.y - c.y;
    var sx = Math.abs(dx) / (n.w / 2 + 4), sy = Math.abs(dy) / (n.h / 2 + 4), s = Math.max(sx, sy) || 1;
    return { x: c.x + dx / s, y: c.y + dy / s };
  }
  F.mount = function (host, lab) {
    var byId = {}; lab.nodes.forEach(function (n) { byId[n.id] = n; });
    var root = document.createElement('div'); root.className = 'fw-flow'; host.appendChild(root);
    var svg = '<svg viewBox="0 0 ' + lab.w + ' ' + lab.h + '" role="img" aria-label="' + esc(lab.title) + '"><defs><marker id="fwa-' + lab.id + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>';
    lab.edges.forEach(function (e, i) {
      var a = byId[e.from], b = byId[e.to], p1 = edgePoint(a, mid(b)), p2 = edgePoint(b, mid(a));
      var bend = e.bend || 0, mx = (p1.x + p2.x) / 2 - (p2.y - p1.y) * bend, my = (p1.y + p2.y) / 2 + (p2.x - p1.x) * bend;
      svg += '<path class="e" data-k="' + e.from + '>' + e.to + '" id="fwe-' + lab.id + '-' + i + '" d="M' + p1.x + ' ' + p1.y + ' Q' + mx + ' ' + my + ' ' + p2.x + ' ' + p2.y + '"' + (e.dashed ? ' stroke-dasharray="6 5"' : '') + ' marker-end="url(#fwa-' + lab.id + ')"/>';
      if (e.label) svg += '<text class="el" x="' + mx + '" y="' + (my - 6) + '" text-anchor="middle">' + esc(e.label) + '</text>';
    });
    lab.nodes.forEach(function (n) {
      var c = n.color || '#3f7fb3', body;
      if (n.shape === 'pill') body = '<rect x="' + n.x + '" y="' + n.y + '" width="' + n.w + '" height="' + n.h + '" rx="' + n.h / 2 + '"/>';
      else if (n.shape === 'drum') body = '<path d="M' + n.x + ' ' + (n.y + 10) + ' v' + (n.h - 20) + ' a' + n.w / 2 + ' 10 0 0 0 ' + n.w + ' 0 v-' + (n.h - 20) + ' a' + n.w / 2 + ' 10 0 0 0 -' + n.w + ' 0 a' + n.w / 2 + ' 10 0 0 0 ' + n.w + ' 0"/>';
      else if (n.shape === 'doc') body = '<path d="M' + n.x + ' ' + n.y + ' h' + (n.w - 14) + ' l14 14 v' + (n.h - 14) + ' h-' + n.w + 'z"/>';
      else if (n.shape === 'cloud') body = '<rect x="' + n.x + '" y="' + n.y + '" width="' + n.w + '" height="' + n.h + '" rx="22" stroke-dasharray="4 4"/>';
      else body = '<rect x="' + n.x + '" y="' + n.y + '" width="' + n.w + '" height="' + n.h + '" rx="10"/>';
      svg += '<g class="n" data-id="' + n.id + '" style="--c:' + c + '">' + body + '<rect class="edge" x="' + n.x + '" y="' + (n.y + n.h - 5) + '" width="' + n.w + '" height="5" rx="2"/>' +
        '<text x="' + (n.x + n.w / 2) + '" y="' + (n.y + n.h / 2 + (n.sub ? -3 : 5) + (n.shape === 'drum' ? 5 : 0)) + '" text-anchor="middle" class="lb">' + esc(n.label) + '</text>' +
        (n.sub ? '<text x="' + (n.x + n.w / 2) + '" y="' + (n.y + n.h / 2 + 14 + (n.shape === 'drum' ? 4 : 0)) + '" text-anchor="middle" class="sb">' + esc(n.sub) + '</text>' : '') + '</g>';
    });
    svg += '<circle class="dot" r="7" cx="-20" cy="-20"/></svg>';
    root.innerHTML = '<div class="fw-head"><div class="fw-kicker">' + esc(lab.kicker || 'Workflow') + '</div><h3>' + esc(lab.title) + '</h3><p>' + lab.brief + '</p></div>' +
      '<div class="fw-flow-svg">' + svg + '</div><div class="fw-flow-step"><span class="num"></span><div><h4></h4><p></p></div></div>' +
      '<div class="fw-nav"><button type="button" data-a="back">Back</button><button type="button" class="primary" data-a="next">Next</button><button type="button" data-a="play">Play</button><span class="count"></span></div>';
    var el = root.querySelector('svg'), dot = el.querySelector('.dot'), i = 0, anim = null, timer = null;
    function go(k) {
      i = Math.max(0, Math.min(lab.steps.length - 1, k)); var s = lab.steps[i];
      root.querySelector('.num').textContent = i + 1; root.querySelector('h4').textContent = s.title; root.querySelector('.fw-flow-step p').innerHTML = s.text;
      root.querySelector('.count').textContent = 'Step ' + (i + 1) + ' of ' + lab.steps.length;
      root.querySelector('[data-a=back]').disabled = i === 0; root.querySelector('[data-a=next]').disabled = i === lab.steps.length - 1;
      el.querySelectorAll('.n').forEach(function (g) { var id = g.getAttribute('data-id'); g.classList.toggle('on', (s.on || []).indexOf(id) !== -1); g.classList.toggle('bad', (s.bad || []).indexOf(id) !== -1); g.classList.toggle('dim', (s.on || []).length > 0 && (s.on || []).concat(s.bad || []).indexOf(id) === -1); });
      var keys = (s.go || []).map(function (p) { return p[0] + '>' + p[1]; });
      var paths = []; el.querySelectorAll('.e').forEach(function (p) { var on = keys.indexOf(p.getAttribute('data-k')) !== -1; p.classList.toggle('on', on); if (on) paths.push(p); });
      paths.sort(function (a, b) { return keys.indexOf(a.getAttribute('data-k')) - keys.indexOf(b.getAttribute('data-k')); });
      cancelAnimationFrame(anim);
      if (!paths.length) { dot.setAttribute('cx', -20); return; }
      dot.classList.toggle('bad', (s.bad || []).length > 0);
      var t0 = performance.now(), per = 900;
      (function tick(now) {
        var t = Math.max(0, (now - t0) / per), k2 = Math.min(paths.length - 1, Math.floor(t)), f = Math.min(1, t - k2), p = paths[k2], L = p.getTotalLength(), pt = p.getPointAtLength(L * f);
        dot.setAttribute('cx', pt.x); dot.setAttribute('cy', pt.y);
        if (t < paths.length) anim = requestAnimationFrame(tick);
      })(t0);
    }
    function stop() { clearInterval(timer); timer = null; root.querySelector('[data-a=play]').textContent = 'Play'; }
    root.querySelector('[data-a=back]').onclick = function () { stop(); go(i - 1); };
    root.querySelector('[data-a=next]').onclick = function () { stop(); go(i + 1); };
    root.querySelector('[data-a=play]').onclick = function () {
      if (timer) { stop(); return; } if (i >= lab.steps.length - 1) go(0);
      this.textContent = 'Pause'; timer = setInterval(function () { if (i >= lab.steps.length - 1) { stop(); return; } go(i + 1); }, 2400);
    };
    go(0);
    return root;
  };
})();
