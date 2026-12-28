/*
 * years.js: "Three years later". Choose one thing for every layer, then live through twelve quarters and see which choices come back.
 *
 *   spec: { kind: 'years', brief: html, layers: [['data', 'Database', [['pg', 'PostgreSQL', 'note'], ...]], ...], start: { money: 60, speed: 60, trust: 60, team: 60 }, names: { money: 'Money' } (optional),
 *     each: function (c) { return { money: -2 }; }  what every quarter does (optional),
 *     events: [[quarter 1 to 12, 'Title', 'What happens', [[test, { trust: -20 }, 'why it went this way'], ...]], ...] }
 *       test: '*' (always) or 'data=sheet' or 'data=sheet|front=x' (one of them) or 'data=pg&team=small' (all of them). The first test that fits counts. No fit: the event passes by.
 *   lines for solutions:  choose data pg     run
 *   goals: h.c (choices), h.ready (every layer chosen), h.ran, h.end (meters after three years), h.low (lowest value of each meter), h.runs, h.seen (titles of the events that hurt)
 */
(function (root) {
  'use strict';
  var D = root.DESK || require('../../data-analytics/desk.js'), M = ['money', 'speed', 'trust', 'team'], N = { money: 'Money', speed: 'Speed of change', trust: 'Trust of customers', team: 'Calm in the team' };
  function fits(test, c) { return test === '*' || test.split('|').some(function (p) { return p.split('&').every(function (x) { var y = x.trim().split('='); return c[y[0]] === y[1]; }); }); }
  function State(spec) { this.spec = spec; this.c = {}; this.log = null; this.runs = 0; this.best = null; spec.events.forEach(function (e) { e[3].forEach(function (h) { if (h[0] !== '*') h[0].split(/[|&]/).forEach(function (x) { var y = x.trim().split('='), L = spec.layers.find(function (l) { return l[0] === y[0]; }); if (!L || !L[2].some(function (o) { return o[0] === y[1]; })) throw Error('event ' + e[1] + ': ' + x); }); Object.keys(h[1]).forEach(function (k) { if (M.indexOf(k) < 0) throw Error('meter ' + k); }); }); }); }
  var S = State.prototype;
  S.ready = function () { var s = this; return this.spec.layers.every(function (l) { return s.c[l[0]]; }); };
  S.live = function (c) { var spec = this.spec, m = {}, line = [], log = []; M.forEach(function (k) { m[k] = (spec.start || {})[k] === undefined ? 60 : spec.start[k]; }); function add(d) { Object.keys(d || {}).forEach(function (k) { m[k] = Math.max(0, Math.min(100, m[k] + d[k])); }); } line.push(Object.assign({}, m)); for (var q = 1; q <= 12; q++) { if (spec.each) add(spec.each(c, q)); spec.events.forEach(function (e) { if (e[0] !== q) return; var h = e[3].find(function (x) { return fits(x[0], c); }); if (!h) return; add(h[1]); log.push({ q: q, t: e[1], p: e[2], d: h[1], why: h[2] }); }); line.push(Object.assign({}, m)); } return { line: line, log: log, end: m }; };
  S.do = function (l) { var a = l.trim().split(/\s+/); if (a[0] === 'choose') { var L = this.spec.layers.find(function (x) { return x[0] === a[1]; }); if (!L || !L[2].some(function (o) { return o[0] === a[2]; })) throw Error('no choice ' + l); this.c[a[1]] = a[2]; this.log = null; } else if (a[0] === 'run') { if (!this.ready()) throw Error('Choose something for every layer first.'); this.log = this.live(this.c); this.runs++; } else throw Error('"' + a[0] + '" means nothing here.'); if (this.on) this.on(); return this; };
  function helpers(s) { var low = {}; if (s.log) M.forEach(function (k) { low[k] = Math.min.apply(null, s.log.line.map(function (x) { return x[k]; })); }); return { c: s.c, ready: s.ready(), ran: !!s.log, end: s.log ? s.log.end : {}, low: low, runs: s.runs, seen: s.log ? s.log.log.filter(function (e) { return Object.keys(e.d).some(function (k) { return e.d[k] < 0; }); }).map(function (e) { return e.t; }) : [] }; }
  function view(host, s, spec) {
    var el = D.el, box = el('div', { class: 'yr' }), nm = Object.assign({}, N, spec.names); host.appendChild(box);
    function spark(k) { var P = s.log.line.map(function (x, i) { return (i * 100 / 12).toFixed(1) + ',' + (40 - x[k] * .38).toFixed(1); }).join(' '), x = document.createElement('div'); x.className = 'yr-sp'; x.innerHTML = '<svg viewBox="0 0 100 42" preserveAspectRatio="none" aria-hidden="true"><polyline points="' + P + '"/></svg>'; return x; }
    function draw() {
      var kids = [];
      if (spec.brief) kids.push(el('div', { class: 'dc-facts', html: spec.brief }));
      kids.push(el('div', { class: 'yr-layers' }, spec.layers.map(function (l) { return el('div', { class: 'yr-l' }, [el('h4', { text: l[1] }), el('div', { class: 'yr-o' }, l[2].map(function (o) { return el('button', { type: 'button', class: 'dk-opt' + (s.c[l[0]] === o[0] ? ' yes' : ''), 'aria-pressed': String(s.c[l[0]] === o[0]), onclick: function () { s.do('choose ' + l[0] + ' ' + o[0]); draw(); } }, [el('b', { text: o[1] }), o[2] ? el('small', { text: o[2] }) : null]); }))]); })));
      kids.push(el('div', { class: 'cd-bar' }, [D.btn('▶ Live through three years', function () { try { s.do('run'); } catch (e) { return D.pop(box.querySelector('.cd-bar'), [el('b', { text: e.message })]); } draw(); }, { class: 'btn small' }), s.log ? null : el('small', { text: s.ready() ? 'Ready.' : 'First choose one in every group.' })]));
      if (s.log) {
        kids.push(el('div', { class: 'sm-meters' }, M.map(function (k) { return el('div', { class: 'sm-m' }, [el('span', { text: nm[k] }), el('b', { text: s.log.line[0][k] + ' to ' + s.log.end[k] }), spark(k)]); })));
        kids.push(el('ol', { class: 'yr-log' }, s.log.log.map(function (e) { var bad = Object.keys(e.d).reduce(function (a, k) { return a + e.d[k]; }, 0) < 0; return el('li', { class: bad ? 'bad' : 'good' }, [el('small', { text: 'Year ' + Math.ceil(e.q / 4) + ', quarter ' + ((e.q - 1) % 4 + 1) }), el('b', { text: e.t }), el('p', { html: e.p }), el('p', { class: 'yr-w', html: e.why }), el('div', { class: 'dk-chips' }, Object.keys(e.d).filter(function (k) { return e.d[k]; }).map(function (k) { return el('span', { class: 'sm-ch', text: nm[k] + ' ' + (e.d[k] > 0 ? '+' : '−') + Math.abs(e.d[k]) }); }))]); })));
      }
      box.replaceChildren.apply(box, kids);
    }
    draw(); return { show: draw };
  }
  D.kind('years', { build: function (spec) { return new State(spec); }, helpers: helpers, view: view });
})(typeof window !== 'undefined' ? window : globalThis);
