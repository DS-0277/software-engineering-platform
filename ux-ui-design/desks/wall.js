/*
 * wall.js: a wall of sticky notes. The learner puts notes together and gives each group a name (affinity, card sorting, a list of buttons, a site map).
 *
 *   spec: { kind: 'wall', notes: 'id | text | colour | small text' one per line, groups: ['Name', ...] that exist at the start (names can be changed unless fixed: true), max: most groups, min: cards a group needs, free: true (notes may stay outside) }
 *   lines for solutions:  n1 n2 n3 -> Name of the group     name Old = New     n4 -> (back outside)     drop Name
 *   goals: h.same('n1 n2 n3') all in one group, h.apart('n1 n4') in different groups, h.of('n1') name of its group, h.groups { name: [ids] }, h.count, h.out ids without a group, h.names, h.named(/regex/, 'n1') the group of n1 has a name like this, h.biggest
 */
(function (root) {
  'use strict';
  var D = root.DESK, COL = ['butter', 'mint', 'peach', 'sky', 'blush'], HEX = { butter: '#f3e2ae', mint: '#d3e4d6', peach: '#f3d5bd', sky: '#cfe0ea', blush: '#f0d3d5' }, EDGE = ['#b98512', '#17807a', '#b04a1c', '#2f6791', '#a34a61', '#4d6b2b', '#5c3559', '#6b4a30'];
  function State(spec) { var s = this; this.spec = spec; this.notes = spec.notes.trim().split('\n').map(function (l) { var a = l.split('|').map(function (x) { return x.trim(); }); return { id: a[0], text: a[1], c: a[2] || COL[0], small: a[3] || '' }; }); this.G = (spec.groups || []).map(function (g) { return { n: g, ids: [] }; }); this.by = {}; this.notes.forEach(function (n) { s.by[n.id] = n; }); }
  State.prototype.do = function (l) {
    var s = this, m; l = l.trim();
    if ((m = /^name (.*?) = (.*)$/.exec(l))) { var g = this.find(m[1]); if (!g) throw Error('no group ' + m[1]); g.n = m[2]; } else if ((m = /^drop (.*)$/.exec(l))) this.G = this.G.filter(function (x) { return x.n !== m[1]; });
    else if ((m = /^([\w ]+?) ->\s*(.*)$/.exec(l))) { var ids = m[1].split(/\s+/); ids.forEach(function (i) { if (!s.by[i]) throw Error('no note ' + i); }); var to = m[2] ? this.find(m[2]) : null; if (m[2] && !to) { if (this.spec.fixed || (this.spec.max && this.G.length >= this.spec.max)) throw Error('no more groups'); to = { n: m[2], ids: [] }; this.G.push(to); } this.G.forEach(function (x) { x.ids = x.ids.filter(function (i) { return ids.indexOf(i) < 0; }); }); if (to) to.ids = to.ids.concat(ids); } else throw Error('what does it mean?');
    if (this.on) this.on(); return this;
  };
  State.prototype.find = function (n) { return this.G.filter(function (g) { return g.n === n; })[0]; };
  State.prototype.of = function (id) { return this.G.filter(function (g) { return g.ids.indexOf(id) >= 0; })[0] || null; };
  function helpers(s) { function L(x) { return x.split(/\s+/); } var full = s.G.filter(function (g) { return g.ids.length; }), groups = {}; full.forEach(function (g) { groups[g.n] = g.ids; });
    return { same: function (x) { var g = s.of(L(x)[0]); return !!g && L(x).every(function (i) { return s.of(i) === g; }); }, apart: function (x) { var o = L(x).map(function (i) { return s.of(i); }); return o.every(Boolean) && new Set(o).size === o.length; }, of: function (i) { var g = s.of(i); return g ? g.n : null; }, groups: groups, count: full.length, names: full.map(function (g) { return g.n; }), out: s.notes.filter(function (n) { return !s.of(n.id); }).map(function (n) { return n.id; }), named: function (re, i) { var g = s.of(i); return !!g && re.test(g.n); }, biggest: Math.max.apply(null, [0].concat(full.map(function (g) { return g.ids.length; }))) }; }
  function view(host, s, spec) {
    var el = D.el, picked = [], box = el('div', { class: 'wl' }), drag = null; host.appendChild(box);
    function act(l) { try { s.do(l); } catch (e) { box.setAttribute('data-err', e.message); } picked = []; show(); }
    function card(n) { var on = picked.indexOf(n.id) >= 0; return el('button', { type: 'button', class: 'wl-n' + (on ? ' on' : ''), 'aria-pressed': String(on), draggable: 'true', style: 'background:' + (HEX[n.c] || HEX.butter), ondragstart: function (e) { drag = on ? picked.slice() : [n.id]; e.dataTransfer.setData('text', n.id); }, onclick: function () { if (on) picked.splice(picked.indexOf(n.id), 1); else picked.push(n.id); show(); } }, [el('span', { html: D.esc(n.text) }), n.small ? el('small', { text: n.small }) : null]); }
    function drop(g) { return { ondragover: function (e) { e.preventDefault(); }, ondrop: function (e) { e.preventDefault(); if (drag) act(drag.join(' ') + ' -> ' + (g ? g.n : '')); drag = null; } }; }
    function show() {
      var out = s.notes.filter(function (n) { return !s.of(n.id); }), more = !spec.fixed && !(spec.max && s.G.length >= spec.max), nr = 1; while (s.find('Group ' + nr)) nr++;
      var tray = el('div', Object.assign({ class: 'wl-tray' }, drop(null)), out.map(card)); if (!out.length) tray.appendChild(el('p', { text: 'Every note has a place.' }));
      box.replaceChildren(el('p', { class: 'wl-how', 'aria-live': 'polite', text: picked.length ? picked.length + ' chosen. Now choose where they go.' : 'Choose one or more notes, then a group. Or drag them.' }), tray, el('div', { class: 'wl-gs' }, s.G.map(function (g, i) {
        return el('section', Object.assign({ class: 'wl-g', style: '--c:' + EDGE[i % 8] }, drop(g)), [spec.fixed ? el('b', { text: g.n }) : D.input(g.n, function (v) { v = v.trim(); if (v && !s.find(v)) act('name ' + g.n + ' = ' + v); else show(); }, { 'aria-label': 'Name of the group' }), picked.length ? D.btn('Put here', function () { act(picked.join(' ') + ' -> ' + g.n); }) : null].concat(g.ids.map(function (i) { return card(s.by[i]); })).concat(!g.ids.length && !spec.fixed ? [D.btn('Take away', function () { act('drop ' + g.n); })] : []));
      }).concat(more ? [el('section', { class: 'wl-g new' }, [D.btn(picked.length ? '+ New group with these' : '+ New group', function () { if (picked.length) act(picked.join(' ') + ' -> Group ' + nr); else { s.G.push({ n: 'Group ' + nr, ids: [] }); show(); } })])] : [])), picked.length && spec.G !== 0 ? D.btn('Back to the tray', function () { act(picked.join(' ') + ' ->'); }) : el('span'));
    }
    show(); return { show: function () { picked = []; show(); } };
  }
  D.kind('wall', { build: function (spec) { return new State(spec); }, helpers: helpers, view: view });
})(typeof window !== 'undefined' ? window : globalThis);
