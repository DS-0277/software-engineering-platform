/*
 * stack.js: the stack chooser. First rule out what can't work, then weigh what is left, see how firm the result is, and write down why.
 *
 *   spec: { kind: 'stack', from: 'web' (a list from engine/catalog.js), only: ['react', 'vue'], needs: [{ id: 'offline', t: 'Works without a connection', no: { htmx: 'why it can\'t' } }], weights: { cost: 3 }, crits: [[id, name, hint]], options: [{ id, n, note, s: { cost: 4 } }], can: ['out', 'weight', 'score', 'pick'], why: 'question above the reason' }
 *     scores: 1 (poor) to 5 (very good), always "more is better". weights: 0 (doesn't matter) to 5
 *   lines for solutions:  out htmx offline     in htmx     weight cost 4     score vue cost 5     pick react     why text
 *   goals: h.out (ids), h.left (ids), h.needsDone (nothing impossible is left), h.top (id or null when level), h.total('vue'), h.gap (first minus second), h.flips (criteria whose weight alone can change the winner), h.weight('cost'), h.pick, h.why (number of words), h.wrong (wrong attempts)
 */
(function (root) {
  'use strict';
  var D = root.DESK || require('../../data-analytics/desk.js');
  function State(spec) {
    var C = spec.from ? root.STACKS[spec.from] : null; if (spec.from && !C) throw Error('no list ' + spec.from); this.spec = spec; this.crits = (spec.crits || C.crits).filter(function (c) { return !spec.crit || spec.crit.indexOf(c[0]) >= 0; }); var all = (spec.options || []).concat(C ? C.options : []); this.opts = (spec.only ? spec.only.map(function (i) { var o = all.find(function (x) { return x.id === i; }); if (!o) throw Error('no option ' + i); return o; }) : all).map(function (o) { return { id: o.id, n: o.n, note: o.note, s: Object.assign({}, o.s) }; });
    var s = this; this.date = C && C.date; this.w = {}; this.crits.forEach(function (c) { s.w[c[0]] = spec.weights && c[0] in spec.weights ? spec.weights[c[0]] : 0; s.opts.forEach(function (o) { if (!(o.s[c[0]] >= 1 && o.s[c[0]] <= 5)) throw Error(o.id + ' has no score for ' + c[0]); }); }); this.gone = {}; this.wrong = 0; this.pick = null; this.why = ''; this.said = '';
    (spec.needs || []).forEach(function (n) { Object.keys(n.no).forEach(function (i) { s.opt(i); }); });
  }
  var S = State.prototype;
  S.opt = function (i) { var o = this.opts.find(function (x) { return x.id === i; }); if (!o) throw Error('no option ' + i); return o; };
  S.total = function (o, w) { w = w || this.w; var a = 0, b = 0; this.crits.forEach(function (c) { a += w[c[0]] * o.s[c[0]]; b += w[c[0]]; }); return b ? a / b : 0; };
  S.rank = function (w) { var s = this; return this.opts.filter(function (o) { return !s.gone[o.id]; }).map(function (o) { return [o, s.total(o, w)]; }).sort(function (a, b) { return b[1] - a[1]; }); };
  S.top = function (w) { var r = this.rank(w); return !r.length || r[0][1] === 0 || (r[1] && r[0][1] - r[1][1] < 1e-9) ? null : r[0][0].id; };
  S.flips = function () { var s = this, t = this.top(), L = []; if (!t) return L; this.crits.forEach(function (c) { var best = null; for (var v = 0; v <= 5; v++) { var w = Object.assign({}, s.w); w[c[0]] = v; var u = s.top(w); if (u !== t && (best === null || Math.abs(v - s.w[c[0]]) < Math.abs(best[1] - s.w[c[0]]))) best = [c[0], v, u]; } if (best) L.push(best); }); return L; };
  S.do = function (l) {
    var m = /^(\w+)\s*(.*)$/.exec(l.trim()), a = m[2].split(/\s+/), s = this;
    switch (m[1]) {
      case 'out': var o = this.opt(a[0]), n = (this.spec.needs || []).find(function (x) { return x.id === a[1]; }); if (!n) throw Error('no need ' + a[1]); if (n.no[a[0]]) { this.gone[a[0]] = n.id; if (this.pick === a[0]) this.pick = null; this.said = ['good', '<b>' + D.esc(o.n) + ' is out.</b> ' + n.no[a[0]]]; } else { this.wrong++; this.said = ['bad', '<b>' + D.esc(o.n) + ' can do that.</b> ' + ((n.yes && n.yes[a[0]]) || 'It may be a poor choice for other reasons, but this need doesn\'t rule it out.')]; } break;
      case 'in': delete this.gone[a[0]]; this.said = ''; break; case 'weight': if (!(a[0] in this.w) || !(+a[1] >= 0 && +a[1] <= 5)) throw Error('weight ' + m[2]); this.w[a[0]] = +a[1]; break;
      case 'score': if (!(a[1] in this.w) || !(+a[2] >= 1 && +a[2] <= 5)) throw Error('score ' + m[2]); this.opt(a[0]).s[a[1]] = +a[2]; break; case 'pick': if (this.gone[a[0]]) throw Error(a[0] + ' is ruled out'); this.pick = this.opt(a[0]).id; break; case 'why': this.why = m[2]; break;
      default: throw Error('The chooser doesn\'t know "' + m[1] + '".');
    }
    if (s.on) s.on(); return this;
  };
  function helpers(s) { var r = s.rank(); return { out: Object.keys(s.gone), left: r.map(function (x) { return x[0].id; }), needsDone: (s.spec.needs || []).every(function (n) { return Object.keys(n.no).every(function (i) { return s.gone[i]; }); }), top: s.top(), total: function (i) { return s.total(s.opt(i)); }, gap: r.length > 1 ? r[0][1] - r[1][1] : 5, flips: s.flips().map(function (f) { return f[0]; }), weight: function (c) { return s.w[c]; }, pick: s.pick, why: (s.why.match(/\S+/g) || []).length, text: s.why, wrong: s.wrong }; }
  function view(host, s, spec) {
    var el = D.el, box = el('div', { class: 'sk' }), can = spec.can || ['out', 'weight', 'pick']; host.appendChild(box); var ta = el('textarea', { class: 'dc-t', rows: 3, 'aria-label': 'Your reasons', oninput: function () { s.do('why ' + ta.value.replace(/\n/g, ' ')); } });
    function act(l) { try { s.do(l); } catch (e) { s.said = ['bad', D.esc(e.message)]; } draw(); }
    function draw() {
      var R = s.rank(), top = s.top(), has = R.some(function (r) { return r[1] > 0; }), kids = [];
      if (spec.brief) kids.push(el('div', { class: 'dc-facts', html: spec.brief }));
      if ((spec.needs || []).length) kids.push(el('div', { class: 'sk-part' }, [el('h4', { text: 'What it must be able to do' }), el('ul', { class: 'sk-needs' }, spec.needs.map(function (n) { return el('li', { html: n.t }); }))]));
      if (can.indexOf('weight') >= 0) kids.push(el('div', { class: 'sk-part' }, [el('h4', { text: 'What matters, and how much' }), el('div', { class: 'sk-weights' }, s.crits.map(function (c) { var v = el('b', { text: String(s.w[c[0]]) }), r = el('input', { type: 'range', min: 0, max: 5, step: 1, value: s.w[c[0]], 'aria-label': 'Weight of ' + c[1], onchange: function () { act('weight ' + c[0] + ' ' + r.value); }, oninput: function () { v.textContent = r.value; } }); return el('label', {}, [el('span', { text: c[1] }), v, r, c[2] ? el('small', { text: c[2] }) : null]); }))]));
      var head = el('tr', {}, [el('th', { text: 'Choice' })].concat(s.crits.map(function (c) { return el('th', { class: 'n', text: c[1] }); })).concat([el('th', { class: 'n', text: 'Result' }), can.indexOf('out') >= 0 && (spec.needs || []).length ? el('th', { text: '' }) : null]));
      var list = R.map(function (r) { return r[0]; }).concat(s.opts.filter(function (o) { return s.gone[o.id]; }));
      kids.push(el('div', { class: 'pl-table sk-table' }, [el('table', {}, [el('thead', {}, [head]), el('tbody', {}, list.map(function (o) { var g = s.gone[o.id]; return el('tr', { class: g ? 'gone' : o.id === top ? 'top' : '' }, [el('td', { class: 'nm' }, [el('b', { text: o.n }), el('small', { text: g ? 'ruled out' : o.note })])].concat(s.crits.map(function (c) { return el('td', { class: 'n' }, [can.indexOf('score') >= 0 && !g ? D.select([1, 2, 3, 4, 5].map(String), String(o.s[c[0]]), function (v) { act('score ' + o.id + ' ' + c[0] + ' ' + v); }, { 'aria-label': o.n + ', ' + c[1] }) : el('span', { class: 'sk-s s' + o.s[c[0]], text: String(o.s[c[0]]) })]); })).concat([el('td', { class: 'n' }, [el('b', { text: g ? '' : has ? s.total(o).toFixed(2) : '?' })]), can.indexOf('out') >= 0 && (spec.needs || []).length ? el('td', {}, [g ? D.btn('Bring back', function () { act('in ' + o.id); }) : D.btn('Rule out', function (e) { var at = e.currentTarget; D.pop(at, [el('b', { text: 'What can ' + o.n + ' not do?' })].concat(spec.needs.map(function (n) { return el('button', { type: 'button', class: 'dk-opt sk-pop', html: n.t, onclick: function () { D.closePop(); act('out ' + o.id + ' ' + n.id); } }); })), { w: 300 }); })]) : null])); }))])]));
      if (s.said) kids.push(el('div', { class: 'dk-why ' + s.said[0], html: s.said[1] }));
      if (has && can.indexOf('weight') >= 0) { var F = s.flips(); kids.push(el('div', { class: 'sk-flip', html: !top ? '<b>Two are level.</b> The numbers don\'t decide this. You do.' : F.length ? '<b>How firm is this?</b> ' + D.esc(s.opt(top).n) + ' leads. One changed weight is enough to overturn it: ' + F.map(function (f) { return D.esc(s.crits.find(function (c) { return c[0] === f[0]; })[1]) + ' at ' + f[1] + (f[2] ? ' puts ' + D.esc(s.opt(f[2]).n) + ' first' : ' makes it a tie'); }).join('; ') + '.' : '<b>How firm is this?</b> ' + D.esc(s.opt(top).n) + ' stays ahead, whichever single weight you change.' })); }
      if (can.indexOf('pick') >= 0) kids.push(el('div', { class: 'sk-part' }, [el('h4', { text: 'Your decision' }), el('div', { class: 'dk-opts' }, R.map(function (r) { return el('button', { type: 'button', class: 'dk-opt' + (s.pick === r[0].id ? ' yes' : ''), 'aria-pressed': String(s.pick === r[0].id), text: r[0].n, onclick: function () { act('pick ' + r[0].id); } }); })), el('label', { class: 'sk-why', text: spec.why || 'Why this one, and what are you giving up?' }), ta]));
      if (s.date) kids.push(el('small', { class: 'sk-date', text: 'The scores are this course\'s judgement, last checked in ' + s.date + '. Change them when you know better.' }));
      ta.value = s.why; var x = box.querySelector('.sk-table'), left = x ? x.scrollLeft : 0; box.replaceChildren.apply(box, kids); box.querySelector('.sk-table').scrollLeft = left;
    }
    draw(); return { show: draw };
  }
  D.kind('stack', { build: function (spec) { return new State(spec); }, helpers: helpers, view: view });
})(typeof window !== 'undefined' ? window : globalThis);
