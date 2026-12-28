/*
 * trace.js: the trace map: needs, designs, code, tests and releases in columns, and the threads between them.
 *
 *   spec: { kind: 'trace', cols: [['need', 'Needs'], ['code', 'Code'], ['test', 'Tests']], items: text, links: 'N1 C1, C1 T1', can: ['link', 'mark'], question: 'What does the change touch?' }
 *     items, one per line:  N1 | need | Pay by card | a longer note
 *   lines for solutions:  link N1 T1     unlink N1 T1     mark C1, T1     unmark C1     look N1
 *   goals: h.linked('N1', 'T1') (directly), h.reach('N1') (ids that hang on it, to the right), h.back('T1') (to the left), h.gaps('need', 'test') (ids of the first column without a way to the second), h.marked (ids, sorted), h.links (number), h.changes
 */
(function (root) {
  'use strict';
  var D = root.DESK || require('../../data-analytics/desk.js');
  function State(spec) { var s = this; this.spec = spec; this.items = spec.items.trim().split('\n').map(function (l) { var c = l.split('|').map(function (x) { return x.trim(); }); if (!spec.cols.some(function (k) { return k[0] === c[1]; })) throw Error('no column: ' + l); return { id: c[0], col: c[1], t: c[2], note: c[3] || '' }; }); this.links = {}; String(spec.links || '').split(',').filter(function (x) { return x.trim(); }).forEach(function (x) { var p = x.trim().split(/\s+/); s.links[s.key(p[0], p[1])] = 1; }); this.marks = {}; this.sel = null; this.changes = 0; }
  var S = State.prototype;
  S.it = function (i) { var o = this.items.find(function (x) { return x.id === i; }); if (!o) throw Error('There is no ' + i + '.'); return o; };
  S.pos = function (i) { var c = this.it(i).col; return this.spec.cols.findIndex(function (k) { return k[0] === c; }); };
  S.key = function (a, b) { if (this.pos(a) === this.pos(b)) throw Error(a + ' and ' + b + ' stand in the same column.'); return this.pos(a) < this.pos(b) ? a + ' ' + b : b + ' ' + a; };
  S.walk = function (i, dir) { var s = this, got = {}, todo = [i]; while (todo.length) { var x = todo.pop(); Object.keys(this.links).forEach(function (k) { var p = k.split(' '), y = dir > 0 ? (p[0] === x ? p[1] : null) : (p[1] === x ? p[0] : null); if (y && !got[y]) { got[y] = 1; todo.push(y); } }); } return Object.keys(got).sort(); };
  S.gaps = function (a, b) { var s = this, right = s.spec.cols.findIndex(function (k) { return k[0] === b; }) > s.spec.cols.findIndex(function (k) { return k[0] === a; }); return this.items.filter(function (x) { return x.col === a && !s.walk(x.id, right ? 1 : -1).some(function (y) { return s.it(y).col === b; }); }).map(function (x) { return x.id; }); };
  S.do = function (l) { var m = /^(\w+)\s*(.*)$/.exec(l.trim()), a = m[2].split(/[\s,]+/).filter(Boolean), s = this; switch (m[1]) { case 'link': this.links[this.key(a[0], a[1])] = 1; this.changes++; break; case 'unlink': delete this.links[this.key(a[0], a[1])]; this.changes++; break; case 'mark': a.forEach(function (i) { s.marks[s.it(i).id] = 1; }); break; case 'unmark': a.forEach(function (i) { delete s.marks[i]; }); break; case 'look': this.sel = a[0] || null; break; default: throw Error('The map doesn\'t know "' + m[1] + '".'); } if (this.on) this.on(); return this; };
  function view(host, s, spec) {
    var el = D.el, box = el('div', { class: 'tr' }), can = spec.can || ['link'], mode = can[0]; host.appendChild(box);
    function wires() { var pic = box.querySelector('.tr-map'), svg = pic && pic.querySelector('svg'); if (!svg) return; var b = pic.getBoundingClientRect(), L = '', near = s.sel ? [s.sel].concat(s.walk(s.sel, 1), s.walk(s.sel, -1)) : null; svg.setAttribute('width', pic.scrollWidth); svg.setAttribute('height', pic.scrollHeight); Object.keys(s.links).forEach(function (k) { var p = k.split(' '), x = pic.querySelector('[data-i="' + p[0] + '"]').getBoundingClientRect(), y = pic.querySelector('[data-i="' + p[1] + '"]').getBoundingClientRect(), x1 = x.right - b.left + pic.scrollLeft, y1 = x.top + x.height / 2 - b.top, x2 = y.left - b.left + pic.scrollLeft, y2 = y.top + y.height / 2 - b.top, on = !near || (near.indexOf(p[0]) >= 0 && near.indexOf(p[1]) >= 0); L += '<path d="M' + x1 + ' ' + y1 + ' C' + (x1 + (x2 - x1) / 2) + ' ' + y1 + ' ' + (x1 + (x2 - x1) / 2) + ' ' + y2 + ' ' + x2 + ' ' + y2 + '" class="' + (on ? 'on' : '') + '"/>'; }); svg.innerHTML = L; }
    function click(i) { if (mode === 'mark') s.do((s.marks[i] ? 'unmark ' : 'mark ') + i); else if (s.sel && s.sel !== i && s.pos(s.sel) !== s.pos(i)) { var k = s.key(s.sel, i); s.do((s.links[k] ? 'unlink ' : 'link ') + s.sel + ' ' + i); } else s.do('look ' + (s.sel === i ? '' : i)); draw(); }
    function draw() {
      var near = s.sel ? [s.sel].concat(s.walk(s.sel, 1), s.walk(s.sel, -1)) : null, kids = [];
      if (spec.question) kids.push(el('div', { class: 'dc-facts', html: spec.question }));
      kids.push(el('div', { class: 'tr-bar' }, [can.length > 1 ? el('div', { class: 'dk-opts' }, can.map(function (c) { return el('button', { type: 'button', class: 'dk-opt' + (mode === c ? ' yes' : ''), 'aria-pressed': String(mode === c), text: c === 'mark' ? 'Mark' : 'Follow and link', onclick: function () { mode = c; s.sel = null; draw(); } }); })) : null, el('small', { text: mode === 'mark' ? 'Click everything you want to mark.' : s.sel ? 'Now click something in another column to tie the two together, or to cut the thread. Click ' + s.sel + ' again to let go.' : 'Click something to see what hangs on it.' })]));
      kids.push(el('div', { class: 'tr-map', style: '--n:' + spec.cols.length }, [doc()].concat(spec.cols.map(function (c) { return el('div', { class: 'tr-col' }, [el('h4', { text: c[1] })].concat(s.items.filter(function (x) { return x.col === c[0]; }).map(function (x) { return el('button', { type: 'button', class: 'tr-i' + (s.marks[x.id] ? ' mark' : '') + (s.sel === x.id ? ' sel' : '') + (near && near.indexOf(x.id) < 0 ? ' far' : ''), 'data-i': x.id, 'aria-pressed': String(!!s.marks[x.id] || s.sel === x.id), onclick: function () { click(x.id); } }, [el('small', { text: x.id }), el('span', { text: x.t }), x.note ? el('em', { text: x.note }) : null]); }))); }))));
      box.replaceChildren.apply(box, kids); wires();
    }
    function doc() { var x = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); x.setAttribute('aria-hidden', 'true'); return x; }
    draw(); if (root.ResizeObserver) new ResizeObserver(wires).observe(box); return { show: draw };
  }
  D.kind('trace', { build: function (spec) { return new State(spec); }, helpers: function (s) { return { linked: function (a, b) { return !!s.links[s.key(a, b)]; }, reach: function (i) { return s.walk(i, 1); }, back: function (i) { return s.walk(i, -1); }, gaps: function (a, b) { return s.gaps(a, b); }, marked: Object.keys(s.marks).sort(), links: Object.keys(s.links).length, changes: s.changes }; }, view: view });
})(typeof window !== 'undefined' ? window : globalThis);
