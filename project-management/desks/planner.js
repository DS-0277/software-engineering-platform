/*
 * planner.js: the schedule desk: a task table, a Gantt chart, a network picture and the load of every person.
 *
 *   spec: { kind: 'plan', plan: text (engine/plan.js), show: ['gantt', 'net', 'load', 'cost'], can: ['days', 'links', 'who', 'add', 'level', 'min', 'done', 'cost'], ranges: { A: [2, 3, 8] } turns on the forecast }
 *   lines for solutions:  days A 4     link A > B SS+2     unlink A > B     links B = A, C SS+1     who A = Mina, Tom 50%     add G | Paint | 2 | B | Mina | 300     remove G
 *                         name A = New name     start A 2027-03-08 (not before; start A - takes it away)     cost A 900     done A 50     level     unlevel     baseline     range A 2 3 8     deadline 2027-05-01     seen net
 *   goals: s.P (the plan), h.end, h.finish, h.t('A') (es, ef, tf, ff, critical, start, finish), h.crit ('A B D'), h.over (days with too much work), h.cost, h.sim() (p(q), by(day)), h.links('B'), h.has('A')
 */
(function (root) {
  'use strict';
  var N = root.PLAN || require('../engine/plan.js'), D = root.DESK || require('../../data-analytics/desk.js');
  function State(spec) { this.spec = spec; this.P = N.parse(spec.plan); this.push = null; this.base = null; this.ranges = JSON.parse(JSON.stringify(spec.ranges || {})); this.past = []; this.seen = {}; this.sel = null; this.work(); if (spec.baseline) this.base = this.snapBase(); }
  var S = State.prototype;
  S.work = function () { this.R = N.solve(this.P, { push: this.push || {} }); this.simmed = null; };
  S.snapBase = function () { var o = { end: this.R.end, finish: this.R.finish, cost: this.R.cost, t: {} }, R = this.R; this.P.tasks.forEach(function (t) { o.t[t.id] = { es: R.t[t.id].es, ef: R.t[t.id].ef }; }); return o; };
  S.copy = function () { return JSON.stringify({ P: this.P, push: this.push, base: this.base, ranges: this.ranges }); };
  S.back = function (c) { var o = JSON.parse(c); this.P = o.P; this.push = o.push; this.base = o.base; this.ranges = o.ranges; this.work(); };
  S.undo = function () { if (this.past.length) { this.back(this.past.pop()); if (this.on) this.on(); } };
  S.act = function (f) { var c = this.copy(); try { f.call(this); this.work(); } catch (e) { this.back(c); throw e; } this.past.push(c); if (this.past.length > 60) this.past.shift(); if (this.on) this.on(); return this; };
  S.sim = function () { if (!this.simmed) this.simmed = N.simulate(this.P, this.ranges, this.spec.runs || 5000, this.spec.seed || 7); return this.simmed; };
  S.do = function (line) {
    line = line.trim(); var m = /^(\w+)\s*(.*)$/.exec(line), k = m[1], r = m[2], s = this, x;
    if (k === 'seen') { this.seen[r] = true; if (this.on) this.on(); return this; }
    if (k === 'undo') { this.undo(); return this; }
    return this.act(function () {
      var P = s.P, T = function (id) { return N.find(P, id); };
      switch (k) {
        case 'days': x = r.split(/\s+/); T(x[0]).days = N.days(x[1]); s.push = null; break;
        case 'link': x = /^(\w+) > (\w+)\s*(.*)$/.exec(r); T(x[1]); var t = T(x[2]), l = N.links(x[1] + ' ' + x[3])[0]; t.links = t.links.filter(function (q) { return q.from !== l.from; }).concat([l]); s.push = null; break;
        case 'unlink': x = /^(\w+) > (\w+)$/.exec(r); T(x[2]).links = T(x[2]).links.filter(function (q) { return q.from !== x[1]; }); s.push = null; break;
        case 'links': x = /^(\w+) =\s*(.*)$/.exec(r); T(x[1]).links = N.links(x[2]); s.push = null; break;
        case 'who': x = /^(\w+) =\s*(.*)$/.exec(r); T(x[1]).who = N.people(x[2]); s.push = null; break;
        case 'name': x = /^(\w+) =\s*(.*)$/.exec(r); if (!x[2]) throw Error('A task needs a name.'); T(x[1]).name = x[2]; break;
        case 'cost': x = r.split(/\s+/); if (!(+x[1] >= 0)) throw Error('The cost must be a number.'); T(x[0]).cost = +x[1]; break;
        case 'done': x = r.split(/\s+/); if (!(+x[1] >= 0 && +x[1] <= 100)) throw Error('Done is a percentage from 0 to 100.'); T(x[0]).done = +x[1]; break;
        case 'start': x = r.split(/\s+/); if (x[1] !== '-') N.ms(x[1]); T(x[0]).min = x[1] === '-' ? null : x[1]; s.push = null; break;
        case 'add': var Q = N.parse(r).tasks[0]; if (!Q || !/^[A-Za-z]\w*$/.test(Q.id)) throw Error('A task needs a short id that starts with a letter.'); P.tasks.push(Q); s.push = null; break;
        case 'remove': T(r); P.tasks = P.tasks.filter(function (q) { return q.id !== r; }); P.tasks.forEach(function (q) { q.links = q.links.filter(function (l) { return l.from !== r; }); }); s.push = null; break;
        case 'level': s.push = N.level(P); break; case 'unlevel': s.push = null; break;
        case 'baseline': s.base = s.snapBase(); break;
        case 'deadline': N.ms(r); P.deadline = r; break;
        case 'range': x = r.split(/\s+/); T(x[0]); var g = x.slice(1).map(Number); if (g.length !== 3 || !(g[0] >= 0 && g[0] <= g[1] && g[1] <= g[2])) throw Error('A range needs three numbers that grow: best, likely, worst.'); s.ranges[x[0]] = g; break;
        default: throw Error('The planner doesn\'t know "' + k + '".');
      }
    });
  };
  function helpers(s) { var over = 0; Object.keys(s.R.load).forEach(function (k) { over += s.R.load[k].over.length; }); return { end: s.R.end, finish: s.R.finish, crit: s.R.critical.join(' '), over: over, cost: s.R.cost, spare: s.R.spare, t: function (id) { return s.R.t[id] || {}; }, has: function (id) { return s.P.tasks.some(function (t) { return t.id === id; }); }, task: function (id) { return N.find(s.P, id); }, links: function (id) { return N.linkText(N.find(s.P, id).links); }, sim: function () { return s.sim(); } }; }

  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function short(iso) { return +iso.slice(8) + ' ' + MON[+iso.slice(5, 7) - 1]; }
  function svg(t, a, kids) { var e = document.createElementNS('http://www.w3.org/2000/svg', t); Object.keys(a || {}).forEach(function (k) { if (k === 'text') e.textContent = a[k]; else e.setAttribute(k, a[k]); }); (kids || []).forEach(function (c) { if (c) e.appendChild(c); }); return e; }
  function cut(s, n) { return s.length > n ? s.slice(0, n - 1).trim() + '…' : s; }

  function gantt(s) {
    var P = s.P, R = s.R, last = R.end, H = 30, top = 44, left = 168; if (s.base) last = Math.max(last, s.base.end); if (P.deadline) last = Math.max(last, R.end + (R.spare > 0 ? R.spare : 0)); last = Math.max(last, 5) + 1;
    var w = Math.max(11, Math.min(34, Math.round(620 / last))), W = left + last * w + 60, h = top + P.tasks.length * H + 12, g = svg('svg', { width: W, height: h, viewBox: '0 0 ' + W + ' ' + h, role: 'img', 'aria-label': 'Gantt chart' });
    for (var i = 0; i < last; i++) { var d = R.cal.date(i), wk = new Date(N.ms(d)).getUTCDay() === 1 || i === 0; g.appendChild(svg('line', { x1: left + i * w, x2: left + i * w, y1: wk ? top - 18 : top - 4, y2: h - 8, stroke: wk ? '#c3a877' : '#e2d1ae' })); }
    var lastX = -99; for (i = 0; i < last; i++) { d = R.cal.date(i); wk = i === 0 || new Date(N.ms(d)).getUTCDay() === 1 || R.cal.date(i - 1) < N.iso(N.ms(d) - 3 * 864e5); if (wk && (left + i * w) - lastX > 52) { lastX = left + i * w; g.appendChild(svg('text', { x: lastX + 3, y: 20, 'font-size': 12.5, fill: '#5a4833', text: short(d) })); } }
    var pos = {}; P.tasks.forEach(function (t, k) { pos[t.id] = k; });
    P.tasks.forEach(function (t, k) {
      var a = R.t[t.id], y = top + k * H, c = a.critical ? '#b8502a' : '#2f7d78'; if (k % 2) g.insertBefore(svg('rect', { x: 0, y: y, width: W, height: H, fill: '#efe2c6' }), g.firstChild);
      g.appendChild(svg('text', { x: 8, y: y + 20, 'font-size': 13.5, 'font-weight': 600, fill: '#33281f', text: t.id })); g.appendChild(svg('text', { x: 34, y: y + 20, 'font-size': 13, fill: '#4d3f30', text: cut(t.name, 19) }, [svg('title', { text: t.name })]));
      if (s.base && s.base.t[t.id]) { var b = s.base.t[t.id]; g.appendChild(svg('rect', { x: left + b.es * w, y: y + 23, width: Math.max(3, (b.ef - b.es) * w), height: 4, rx: 2, fill: '#9c8764' })); }
      if (!t.days) { var x = left + a.es * w, yy = y + 14; g.appendChild(svg('path', { d: 'M' + x + ' ' + (yy - 8) + 'l8 8l-8 8l-8-8z', fill: c })); return; }
      if (a.ff > 0) g.appendChild(svg('rect', { x: left + a.ef * w, y: y + 11, width: a.ff * w, height: 6, fill: '#cfdcc9' }));
      g.appendChild(svg('rect', { x: left + a.es * w + 1, y: y + 5, width: t.days * w - 2, height: 18, rx: 4, fill: c })); if (t.done) g.appendChild(svg('rect', { x: left + a.es * w + 1, y: y + 17, width: (t.days * w - 2) * t.done / 100, height: 6, rx: 3, fill: '#f0c96a' }));
      if (t.days * w > 26) g.appendChild(svg('text', { x: left + a.es * w + t.days * w / 2, y: y + 18, 'font-size': 12, 'font-weight': 600, 'text-anchor': 'middle', fill: '#fdf3df', text: t.days + 'd' }));
    });
    P.tasks.forEach(function (t) { t.links.forEach(function (l) { var p = R.t[l.from], a = R.t[t.id], x1 = left + (l.type[0] === 'F' ? p.ef : p.es) * w, x2 = left + (l.type[1] === 'S' ? a.es : a.ef) * w, y1 = top + pos[l.from] * H + 14, y2 = top + pos[t.id] * H + 14, dir = y2 > y1 ? 1 : -1, tip = y2 - dir * 10, mid = y1 + dir * 14; g.appendChild(svg('path', { d: 'M' + x1 + ' ' + (y1 + dir * 9) + 'V' + mid + 'H' + (x2 + (l.type[1] === 'S' ? 4 : -4)) + 'V' + tip, fill: 'none', stroke: '#7a6248', 'stroke-width': 1.2 })); var hx = x2 + (l.type[1] === 'S' ? 4 : -4); g.appendChild(svg('path', { d: 'M' + (hx - 3.5) + ' ' + (tip - dir * 5) + 'h7l-3.5 ' + dir * 6 + 'z', fill: '#7a6248' })); }); });
    if (P.deadline) { var n = R.end + (R.spare === undefined ? 0 : R.spare), dx = left + Math.max(0, n) * w; g.appendChild(svg('line', { x1: dx, x2: dx, y1: 28, y2: h - 6, stroke: '#a83422', 'stroke-width': 2, 'stroke-dasharray': '5 4' })); g.appendChild(svg('text', { x: Math.min(dx + 4, W - 56), y: 38, 'font-size': 12, 'font-weight': 600, fill: '#a83422', text: 'deadline' })); }
    return g;
  }
  function net(s) {
    var P = s.P, R = s.R, lv = {}, cols = []; N.order(P).forEach(function (t) { var n = 0; t.links.forEach(function (l) { n = Math.max(n, lv[l.from] + 1); }); lv[t.id] = n; }); P.tasks.forEach(function (t) { (cols[lv[t.id]] = cols[lv[t.id]] || []).push(t); });
    var bw = 132, bh = 78, gx = 46, gy = 22, most = Math.max.apply(null, cols.map(function (c) { return c.length; })), W = cols.length * (bw + gx) - gx + 20, H = most * (bh + gy) - gy + 20, at = {}, g = svg('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Network diagram' });
    cols.forEach(function (c, i) { var y0 = (H - (c.length * (bh + gy) - gy)) / 2; c.forEach(function (t, k) { at[t.id] = { x: 10 + i * (bw + gx), y: y0 + k * (bh + gy) }; }); });
    P.tasks.forEach(function (t) { t.links.forEach(function (l) { var a = at[l.from], b = at[t.id], hot = R.t[l.from].critical && R.t[t.id].critical, x1 = a.x + bw, y1 = a.y + bh / 2, x2 = b.x - 7, y2 = b.y + bh / 2; g.appendChild(svg('path', { d: 'M' + x1 + ' ' + y1 + 'C' + (x1 + 26) + ' ' + y1 + ' ' + (x2 - 26) + ' ' + y2 + ' ' + x2 + ' ' + y2, fill: 'none', stroke: hot ? '#b8502a' : '#8a7354', 'stroke-width': hot ? 2.6 : 1.5 })); g.appendChild(svg('path', { d: 'M' + (x2 - 1) + ' ' + (y2 - 5) + 'l8 5l-8 5z', fill: hot ? '#b8502a' : '#8a7354' })); }); });
    P.tasks.forEach(function (t) { var p = at[t.id], a = R.t[t.id], c = a.critical ? '#b8502a' : '#2f7d78', tx = function (x, y, s, o) { return svg('text', Object.assign({ x: p.x + x, y: p.y + y, 'font-size': 12.5, fill: '#33281f', text: s }, o)); };
      g.appendChild(svg('g', {}, [svg('rect', { x: p.x, y: p.y, width: bw, height: bh, rx: 9, fill: '#f8efdc', stroke: c, 'stroke-width': 2 }), tx(8, 17, a.es), tx(bw / 2, 17, t.days + 'd', { 'text-anchor': 'middle' }), tx(bw - 8, 17, a.ef, { 'text-anchor': 'end' }), svg('rect', { x: p.x + 1, y: p.y + 24, width: bw - 2, height: 30, fill: c }), tx(bw / 2, 44, cut(t.id + ' ' + t.name, 17), { 'text-anchor': 'middle', fill: '#fdf3df', 'font-weight': 600 }), tx(8, 71, a.ls), tx(bw / 2, 71, 'spare ' + a.tf, { 'text-anchor': 'middle' }), tx(bw - 8, 71, a.lf, { 'text-anchor': 'end' }), svg('title', { text: t.name })])); });
    return g;
  }
  function loadChart(s) {
    var R = s.R, L = Object.keys(R.load).map(function (k) { return R.load[k]; }), w = Math.max(9, Math.min(26, Math.round(620 / Math.max(5, R.end)))), H = 58, left = 92, W = left + R.end * w + 20, g = svg('svg', { width: W, height: L.length * H + 12, viewBox: '0 0 ' + W + ' ' + (L.length * H + 12), role: 'img', 'aria-label': 'Work per person and day' });
    L.forEach(function (a, i) { var y = i * H + 8, base = y + 44, k = 26 / 100; g.appendChild(svg('text', { x: 6, y: y + 30, 'font-size': 13.5, 'font-weight': 600, fill: '#33281f', text: cut(a.name, 10) })); a.days.forEach(function (d, n) { if (!d) return; var h = Math.min(44, d * k); g.appendChild(svg('rect', { x: left + n * w + 1, y: base - h, width: w - 2, height: h, rx: 2, fill: d > a.has ? '#b03a24' : '#2f7d78' }, [svg('title', { text: a.name + ', ' + short(R.cal.date(n)) + ': ' + d + '% of a day' })])); }); g.appendChild(svg('line', { x1: left, x2: W - 10, y1: base - a.has * k, y2: base - a.has * k, stroke: '#5a4833', 'stroke-dasharray': '4 3' })); g.appendChild(svg('line', { x1: left, x2: W - 10, y1: base, y2: base, stroke: '#a98d62' })); }); return g;
  }
  function hist(s) {
    var M = s.sim(), E = M.ends, lo = Math.floor(E[0]), hi = Math.ceil(E[E.length - 1]), step = Math.max(1, Math.ceil((hi - lo) / 32)), B = []; E.forEach(function (e) { var b = Math.floor((e - lo) / step); B[b] = (B[b] || 0) + 1; }); var n = Math.floor((hi - lo) / step) + 1, w = Math.min(34, 600 / n), W = n * w + 60, top = Math.max.apply(null, B.map(function (b) { return b || 0; })), g = svg('svg', { width: W, height: 210, viewBox: '0 0 ' + W + ' 210', role: 'img', 'aria-label': 'Finish days of all runs' }), X = function (d) { return 30 + (d - lo) / step * w; };
    for (var i = 0; i < n; i++) { var h = (B[i] || 0) / top * 130; g.appendChild(svg('rect', { x: 30 + i * w + 1, y: 170 - h, width: w - 2, height: h, fill: lo + (i + 1) * step <= M.p(0.8) + step / 2 ? '#2f7d78' : '#d09a4e' })); }
    var every = Math.max(1, Math.ceil(46 / w)); for (i = 0; i < n; i += every) g.appendChild(svg('text', { x: 30 + i * w, y: 188, 'font-size': 12, fill: '#5a4833', 'text-anchor': 'middle', text: lo + i * step })); g.appendChild(svg('text', { x: W / 2, y: 206, 'font-size': 12.5, fill: '#5a4833', 'text-anchor': 'middle', text: 'working days until the end' }));
    [[0.5, '50%', 16], [0.8, '80%', 32]].forEach(function (q) { var x = X(M.p(q[0])); g.appendChild(svg('line', { x1: x, x2: x, y1: q[2] + 4, y2: 170, stroke: '#33281f', 'stroke-dasharray': '3 3' })); g.appendChild(svg('text', { x: x, y: q[2], 'font-size': 12.5, 'font-weight': 600, fill: '#33281f', 'text-anchor': 'middle', text: q[1] })); }); return g;
  }

  function view(host, s, spec, api) {
    var el = D.el, can = {}, show = spec.show || ['gantt', 'net', 'load'], tab = show[0], bar = el('div', { class: 'pl-bar' }), cards = el('div', { class: 'pl-cards' }), tableBox = el('div', { class: 'pl-table' }), tabs = el('div', { class: 'pl-tabs', role: 'group', 'aria-label': 'Picture' }), pic = el('div', { class: 'pl-pic', tabindex: 0 }), err = el('div', { class: 'pl-err', role: 'alert', hidden: true });
    (spec.can || ['days', 'links']).forEach(function (c) { can[c] = true; }); var NAMES = { gantt: 'Gantt chart', net: 'Network', load: 'People', chance: 'Chances' };
    function go(line) { try { s.do(line); err.hidden = true; } catch (e) { err.textContent = e.message; err.hidden = false; } draw(); }
    function field(v, f, label, cls, type) { return el('input', { class: 'dk-inp ' + (cls || ''), type: type || 'text', value: v, 'aria-label': label, onchange: function (e) { f(e.target.value); }, onkeydown: function (e) { if (e.key === 'Enter') e.target.blur(); } }); }
    if (can.add) bar.appendChild(D.btn('+ Task', function () { var used = {}; s.P.tasks.forEach(function (t) { used[t.id] = 1; }); var i = 0, id; do { id = i < 26 ? String.fromCharCode(65 + i) : 'T' + i; i++; } while (used[id]); go('add ' + id + ' | New task | 1'); }));
    if (can.level) { bar.appendChild(D.btn('Level the work', function () { go('level'); })); bar.appendChild(D.btn('Undo levelling', function () { go('unlevel'); })); }
    if (can.baseline) bar.appendChild(D.btn('Set baseline', function () { go('baseline'); })); if (can.done && !can.baseline && s.base) bar.appendChild(el('span', { class: 'pl-note', text: 'The thin grey lines are the baseline.' }));
    bar.appendChild(D.btn(D.ico.undo + ' Undo', function () { s.undo(); draw(); }));
    show.forEach(function (n) { tabs.appendChild(el('button', { type: 'button', class: 'pl-tab', 'data-n': n, text: NAMES[n], onclick: function () { tab = n; s.do('seen ' + n); draw(); } })); });
    host.appendChild(el('div', { class: 'pl' }, [bar, cards, err, tableBox, show.length > 1 ? tabs : null, pic]));
    function card(l, v, c) { return el('div', { class: 'pl-card ' + (c || '') }, [el('small', { text: l }), el('b', { text: v })]); }
    function draw() {
      var R = s.R, C = [card('Length', R.end + ' working days'), card('Last day', short(R.finish) + ' ' + R.finish.slice(0, 4), R.late ? 'bad' : '')];
      if (s.P.deadline) C.push(card('Deadline ' + short(s.P.deadline), R.spare < 0 ? -R.spare + (R.spare === -1 ? ' day' : ' days') + ' too late' : R.spare ? R.spare + (R.spare === 1 ? ' day' : ' days') + ' to spare' : 'just in time', R.spare < 0 ? 'bad' : 'good')); if (can.cost || show.indexOf('cost') >= 0) C.push(card('Cost', '$' + Math.round(R.cost).toLocaleString('en-US')));
      if (s.base) C.push(card('Against baseline', (R.end - s.base.end > 0 ? '+' : '') + (R.end - s.base.end) + ' days', R.end > s.base.end ? 'bad' : 'good')); var ov = helpers(s).over; if (ov) C.push(card('Too much work', ov + ' person days', 'bad'));
      if (Object.keys(s.ranges).length) C.push(card('50% chance', 'day ' + Math.ceil(s.sim().p(0.5))), card('80% chance', 'day ' + Math.ceil(s.sim().p(0.8)))); cards.replaceChildren.apply(cards, C);
      var head = ['Id', 'Task', 'Days']; var ran = Object.keys(s.ranges).length > 0; if (ran) head.push('Best, likely, worst'); head.push('Waits for'); if (s.P.tasks.some(function (t) { return t.who.length; }) || can.who) head.push('Who'); if (can.min) head.push('Not before'); if (can.cost) head.push('Other cost'); if (can.done) head.push('Done %'); head.push('Spare'); if (can.add) head.push('');
      var tb = el('table', {}, [el('thead', {}, [el('tr', {}, head.map(function (h) { return el('th', { text: h }); }))]), el('tbody', {}, s.P.tasks.map(function (t) {
        var a = R.t[t.id], c = [el('td', {}, [el('b', { text: t.id })]), el('td', { class: 'nm' }, [can.add ? field(t.name, function (v) { go('name ' + t.id + ' = ' + v); }, 'Name of ' + t.id, 'wide') : t.name]), el('td', {}, [can.days ? field(t.days, function (v) { go('days ' + t.id + ' ' + v); }, 'Days of ' + t.id, 'num', 'number') : String(t.days)])];
        if (ran) c.push(el('td', {}, [s.ranges[t.id] ? (can.range ? field(s.ranges[t.id].join(' '), function (v) { go('range ' + t.id + ' ' + v); }, 'Range of ' + t.id, 'mid') : s.ranges[t.id].join(', ')) : '']));
        c.push(el('td', {}, [can.links ? field(N.linkText(t.links), function (v) { go('links ' + t.id + ' = ' + v); }, t.id + ' waits for', 'mid') : N.linkText(t.links)]));
        if (head.indexOf('Who') > 0) c.push(el('td', {}, [can.who ? field(N.peopleText(t.who), function (v) { go('who ' + t.id + ' = ' + v); }, 'Who does ' + t.id, 'mid') : N.peopleText(t.who)]));
        if (can.min) c.push(el('td', {}, [field(t.min || '', function (v) { go('start ' + t.id + ' ' + (v || '-')); }, t.id + ' not before', 'date', 'date')])); if (can.cost) c.push(el('td', {}, [field(t.cost, function (v) { go('cost ' + t.id + ' ' + v); }, 'Cost of ' + t.id, 'num', 'number')])); if (can.done) c.push(el('td', {}, [field(t.done, function (v) { go('done ' + t.id + ' ' + v); }, 'Done of ' + t.id, 'num', 'number')]));
        c.push(el('td', { class: a.critical ? 'crit' : '', text: a.critical ? (a.tf < 0 ? a.tf : 'critical') : a.tf + (a.tf === 1 ? ' day' : ' days') })); if (can.add) c.push(el('td', {}, [el('button', { type: 'button', class: 'pl-x', text: D.ico.close, 'aria-label': 'Remove ' + t.id, onclick: function () { go('remove ' + t.id); } })])); return el('tr', {}, c); }))]);
      tableBox.replaceChildren(tb); [].forEach.call(tabs.children, function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-n') === tab)); });
      pic.replaceChildren(tab === 'net' ? net(s) : tab === 'load' ? loadChart(s) : tab === 'chance' ? hist(s) : gantt(s));
    }
    if (can.links) tableBox.setAttribute('data-tip', '1'); draw(); return { show: draw };
  }
  D.kind('plan', { build: function (spec) { return new State(spec); }, helpers: helpers, view: view });
  root.PLANNER = { gantt: gantt, net: net, State: State };
})(typeof window !== 'undefined' ? window : globalThis);
