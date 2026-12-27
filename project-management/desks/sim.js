/*
 * sim.js: the project simulator. A story in turns: every decision changes the meters, now or some turns later, and may open or close other scenes.
 *
 *   spec: { kind: 'sim', who: 'Rosa', meters: { days: ['Days to spare', 10, 'min', -20, 40], trust: ['Trust', 60] },     label, start, then 'min'..: lowest and highest value (0 to 100 if left out)
 *     scenes: { start: { t: 'Week 1', p: text, who: 'Omar', c: [ { a: 'What you do', e: 'trust+5 days-2', later: [2, 'trust-10', 'Why it comes back'], r: 'What happens', to: 'scene', f: 'flag' , if: 'flag' or '!flag' } ] , auto: 'only if you want a scene with a single way on' } },
 *     ends: [[function (m, f) { return ...; }, 'good' | 'mixed' | 'bad', 'Title', 'Text']] }
 *     A choice without "to" goes to the next scene in the list. A scene without c is an end. Meter names in e are followed by + or - and a number, or = and a number.
 *   lines for solutions:  1, 2, 3 ... (the number of the choice, as it is shown), restart
 *   goals: h.m (meters), h.f (flags), h.over, h.end ('good', ...), h.path (list of scene.choice)
 */
(function (root) {
  'use strict';
  var D = root.DESK || require('../../data-analytics/desk.js');
  function State(spec) { this.spec = spec; this.ids = Object.keys(spec.scenes); this.tries = 0; this.restart(true); }
  var S = State.prototype;
  S.restart = function (first) { var s = this; this.m = {}; Object.keys(this.spec.meters).forEach(function (k) { s.m[k] = s.spec.meters[k][1]; }); this.f = {}; this.at = this.ids[0]; this.turn = 0; this.wait = []; this.path = []; this.log = []; this.over = false; this.end = null; if (!first) { this.tries++; if (this.on) this.on(); } };
  S.effect = function (text) { var s = this, out = []; String(text || '').split(/\s+/).filter(Boolean).forEach(function (p) { var x = /^(\w+)([+\-=])(\d+)$/.exec(p); if (!x || !(x[1] in s.m)) throw Error('effect: ' + p); var M = s.spec.meters[x[1]], lo = M[3] === undefined ? 0 : M[3], hi = M[4] === undefined ? 100 : M[4], old = s.m[x[1]]; s.m[x[1]] = Math.max(lo, Math.min(hi, x[2] === '=' ? +x[3] : old + (x[2] === '+' ? 1 : -1) * x[3])); if (s.m[x[1]] !== old) out.push([x[1], s.m[x[1]] - old]); }); return out; };
  S.choices = function () { var s = this, c = this.spec.scenes[this.at].c || []; return c.filter(function (o) { return !o.if || (o.if[0] === '!' ? !s.f[o.if.slice(1)] : s.f[o.if]); }); };
  S.pick = function (i) {
    if (this.over) throw Error('The story is over.'); var o = this.choices()[i]; if (!o) throw Error('There is no choice ' + (i + 1) + '.'); var s = this, sc = this.spec.scenes[this.at], n = this.spec.scenes[this.at].c.indexOf(o); this.path.push(this.at + '.' + (n + 1)); var ch = this.effect(o.e), entry = { t: sc.t, a: o.a, r: o.r, ch: ch, late: [] }; if (o.f) String(o.f).split(/\s+/).forEach(function (x) { s.f[x] = true; }); if (o.later) (Array.isArray(o.later[0]) ? o.later : [o.later]).forEach(function (l) { s.wait.push({ at: s.turn + l[0], e: l[1], why: l[2] }); });
    this.turn++; var next = o.to || this.ids[this.ids.indexOf(this.at) + 1]; if (!this.spec.scenes[next]) throw Error('no scene ' + next); var last = !this.spec.scenes[next].c; this.wait = this.wait.filter(function (w) { if (w.at > s.turn && !last) return true; entry.late.push({ why: w.why, ch: s.effect(w.e) }); return false; }); this.log.push(entry); this.at = next;
    if (last) { this.over = true; var E = (this.spec.ends || []).find(function (x) { return x[0](s.m, s.f); }); if (!E) throw Error('no end fits'); this.end = E; } if (this.on) this.on(); return this;
  };
  S.do = function (l) { l = l.trim(); if (l === 'restart') { this.restart(); return this; } var s = this; l.split(/\s+/).forEach(function (n) { s.pick(+n - 1); }); return this; };
  function helpers(s) { return { m: s.m, f: s.f, over: s.over, end: s.end ? s.end[1] : null, path: s.path, tries: s.tries }; }
  function view(host, s, spec) {
    var el = D.el, box = el('div', { class: 'sm' }), shown = 0; host.appendChild(box);
    function changes(ch) { return ch.map(function (c) { return el('span', { class: 'sm-ch', text: spec.meters[c[0]][0] + ' ' + (c[1] > 0 ? '+' : '−') + Math.abs(c[1]).toLocaleString('en-US') }); }); }
    function meters() { return el('div', { class: 'sm-meters' }, Object.keys(spec.meters).map(function (k) { var M = spec.meters[k], lo = M[3] === undefined ? 0 : M[3], hi = M[4] === undefined ? 100 : M[4], p = (s.m[k] - lo) / (hi - lo) * 100; return el('div', { class: 'sm-m' }, [el('span', { text: M[0] }), el('b', { text: (M[5] || '') + s.m[k].toLocaleString('en-US') }), el('div', { class: 'sm-b' }, [el('i', { style: 'width:' + p + '%', class: p < 25 ? 'low' : '' })])]); })); }
    function entry(e) { return el('div', { class: 'sm-e' }, [el('small', { text: e.t }), el('p', { class: 'sm-a', html: e.a }), el('p', { html: e.r }), el('div', { class: 'dk-chips' }, changes(e.ch))].concat(e.late.map(function (l) { return el('div', { class: 'sm-late' }, [el('p', { html: '<b>An earlier decision comes back:</b> ' + l.why }), el('div', { class: 'dk-chips' }, changes(l.ch))]); }))); }
    function draw(focus) {
      var sc = spec.scenes[s.at], L = s.log, kids = [meters()]; if (L.length > 1) kids.push(el('details', { class: 'sm-old' }, [el('summary', { text: 'What happened before (' + (L.length - 1) + ')' })].concat(L.slice(0, -1).map(entry)))); if (L.length) kids.push(entry(L[L.length - 1]));
      var now = el('div', { class: 'sm-now' + (s.over ? ' ' + s.end[1] : ''), tabindex: -1 }, s.over ? [el('h4', { text: s.end[2] }), el('p', { html: s.end[3] }), D.btn('Play again', function () { s.restart(); draw(1); })] : [el('small', { text: sc.t }), el('p', { html: (sc.who ? '<b>' + sc.who + ':</b> ' : '') + sc.p }), el('div', { class: 'sm-c' }, s.choices().map(function (o, i) { return el('button', { type: 'button', class: 'dk-opt', html: o.a, onclick: function () { s.pick(i); draw(1); } }); }))]);
      kids.push(now); box.replaceChildren.apply(box, kids); if (focus) now.focus({ preventScroll: true });
    }
    draw(); return { show: function () { draw(); } };
  }
  D.kind('sim', { build: function (spec) { return new State(spec); }, helpers: helpers, view: view });
  // every way through a story, for the tests: calls each(state) at every end
  root.SIMWALK = function (spec, each, max) { var n = 0; (function go(path) { if (n > (max || 20000)) return; var s = new State(spec); path.forEach(function (i) { s.pick(i); }); if (s.over) { n++; each(s, path); return; } if (path.length > 60) throw Error('a story without an end'); s.choices().forEach(function (o, i) { go(path.concat(i)); }); })([]); return n; };
})(typeof window !== 'undefined' ? window : globalThis);
