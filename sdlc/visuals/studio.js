/*
 * STUDIO: small helpers for the 3D labs of this course.
 *
 *   STUDIO.at('t_board', x, z, 'teal', 'tag', ['Title', 'Text'], { s: 0.9 })    one labelled thing
 *   STUDIO.row, STUDIO.set, STUDIO.mix     several actors alike, one change for several actors, joining groups (two changes of the same actor are put together)
 *   STUDIO.doors                    where the six doors of the room "phases" stand: { analysis: -5.55, ... }
 *   STUDIO.X, STUDIO.F, STUDIO.C, STUDIO.view   the same as a list, places in the front row (z 1.5 to 2.5), the colours of the doors, and a camera that shows all six
 *   STUDIO.talk(name, spec)         BENCH.talk, with the best answer taken from the points (2)
 *   STUDIO.bench(name, cases)       BENCH.judge from short rows: [question, [[text, why], ...], number of the right one, more]
 *   STUDIO.states(name, spec)       a small state machine to click through
 *   STUDIO.choose(name, spec)       pick as few cards as possible: { items: [[id, label]], text, goals: [[text, function (ids) {}]], show: function (ids) -> { cards, say, tone, list: [[text, done]] }, solve: [ids] }
 */
(function () {
  'use strict';
  function names(p, n) { var L = []; for (var i = 0; i < n; i++) L.push(p + i); return L; }
  function each(L, fn) { var o = {}; L.forEach(function (n, i) { o[n] = fn(i, n); }); return o; }
  function at(part, x, z, tint, tag, info, more) { return [part, Object.assign({ x: x, z: z, tint: tint || null, tag: tag || '', tone: tint && tint !== 'cream' ? tint : 'dark' }, info ? { info: info } : {}, more)]; }
  function row(p, n, x, z, step, part, fn) { return each(names(p, n), function (i) { return [part, Object.assign({ x: x + i * step, z: z }, fn ? fn(i) : {})]; }); }
  function set(L, st, fn) { if (typeof L === 'string') { L = names(L, st); st = fn; } return each(L, function (i, n) { return typeof st === 'function' ? st(i, n) : Object.assign({}, st); }); }
  function mix() { var o = {}; [].forEach.call(arguments, function (a) { Object.keys(a || {}).forEach(function (k) { var v = a[k]; o[k] = o[k] && v && typeof v === 'object' && !Array.isArray(v) && !Array.isArray(o[k]) ? Object.assign({}, o[k], v) : v; }); }); return o; }
  function talk(name, spec) { spec.cases.forEach(function (c) { c.turns.forEach(function (t) { t.best = t.options.findIndex(function (o) { return o[2] === 2; }); }); }); window.BENCH.talk(name, spec); }
  function bench(name, cases, end) { window.BENCH.judge(name, { items: cases.map(function (c) { return Object.assign({ q: c[0], options: c[1], answer: c[2] }, c[3]); }), end: end }); }
  /* a small state machine to click through. s: { id: [label, colour, note] }, on: { id: { event: [next id, what happens] } }, events: [[id, label]], goals: [[text, function (history) {}]] (history: list of { at, ev, to }, to is null when it isn't allowed) */
  function states(name, spec) {
    window.KTLAB.custom(name, function (box) {
      var at = spec.start, hist = [], goals = el('ol', { class: 'bn-goals' }, (spec.goals || []).map(function (g) { return el('li', { html: g[0] }); })), row = el('div', { class: 'st-row' }), say = el('div', { class: 'bn-say', 'aria-live': 'polite', html: spec.intro || 'Choose what happens.' }), btns = el('div', { class: 'st-ev' }), log = el('p', { class: 'st-log' });
      function draw() {
        row.replaceChildren.apply(row, Object.keys(spec.s).map(function (k) { var x = spec.s[k]; return el('div', { class: 'st-s' + (k === at ? ' on' : ''), style: '--c:' + (COL[x[1]] || COL.teal) }, [el('b', { text: x[0] }), el('small', { text: x[2] || '' })]); }));
        log.textContent = 'The way so far: ' + [spec.s[spec.start][0]].concat(hist.filter(function (h) { return h.to; }).map(function (h) { return spec.s[h.to][0]; })).join(', then ');
        (spec.goals || []).forEach(function (g, i) { if (g[1](hist, at)) goals.children[i].className = 'done'; });
      }
      function fire(e) { var r = (spec.on[at] || {})[e[0]]; hist.push({ at: at, ev: e[0], to: r ? r[0] : null }); say.className = 'bn-say ' + (r ? 'good' : 'bad'); say.innerHTML = r ? r[1] : '<b>Flow broken: that isn\'t possible here.</b> ' + ((spec.no || {})[at + ' ' + e[0]] || '"' + e[1] + '" makes no sense while it is "' + spec.s[at][0] + '". The system has to refuse it.'); if (r) at = r[0]; draw(); }
      spec.events.forEach(function (e) { btns.appendChild(el('button', { type: 'button', class: 'dk-opt', text: e[1], onclick: function () { fire(e); } })); });
      btns.appendChild(el('button', { type: 'button', class: 'btn small', text: 'Start again', onclick: function () { at = spec.start; hist = []; say.className = 'bn-say'; say.innerHTML = spec.intro || 'Choose what happens.'; draw(); } }));
      if (spec.goals) box.appendChild(goals); box.appendChild(row); box.appendChild(btns); box.appendChild(say); box.appendChild(log); draw();
    });
  }
  function choose(name, spec) {
    window.KTLAB.custom(name, function (box) {
      var on = [], goals = el('ol', { class: 'bn-goals' }, spec.goals.map(function (g) { return el('li', { html: g[0] }); })), row = el('div', { class: 'ch-row', role: 'group', 'aria-label': 'Choose' }), cards = el('div', { class: 'bn-cards' }), list = el('ul', { class: 'ch-list' }), say = el('div', { class: 'bn-say', 'aria-live': 'polite' });
      function draw() {
        var r = spec.show(on); [].forEach.call(row.children, function (b, i) { var y = on.indexOf(spec.items[i][0]) >= 0; b.classList.toggle('on', y); b.setAttribute('aria-pressed', y); });
        cards.replaceChildren.apply(cards, r.cards.map(function (c) { return el('div', { class: 'bn-card', style: '--c:' + (COL[c[2]] || COL.teal) }, [el('small', { text: c[0] }), el('b', { text: c[1] })]); }));
        list.replaceChildren.apply(list, (r.list || []).map(function (x) { return el('li', { class: x[1] ? 'ok' : '', html: x[0] }); })); say.className = 'bn-say ' + (r.tone || ''); say.innerHTML = r.say; spec.goals.forEach(function (g, i) { if (g[1](on)) goals.children[i].className = 'done'; });
      }
      spec.items.forEach(function (x) { row.appendChild(el('button', { type: 'button', class: 'dk-opt', text: x[1], onclick: function () { var k = on.indexOf(x[0]); if (k >= 0) on.splice(k, 1); else on.push(x[0]); draw(); } })); });
      box.appendChild(goals); if (spec.text) box.appendChild(el('p', { html: spec.text })); box.appendChild(row); box.appendChild(cards); box.appendChild(say); box.appendChild(list);
      box.appendChild(el('button', { type: 'button', class: 'btn small', text: 'Start again', onclick: function () { on = []; draw(); } })); draw();
    });
    (window.STUDIO.CHOICES = window.STUDIO.CHOICES || {})[name] = spec;
  }
  var COL = { teal: '#146b66', persimmon: '#b04a1c', mustard: '#8f6207', lake: '#2f6791', rose: '#a34a61', moss: '#4d6b2b', plum: '#5c3559', grey: '#6b6258', red: '#a83422' };
  window.STUDIO = { states: states, choose: choose, COL: COL, talk: talk, bench: bench, at: at, row: row, set: set, mix: mix, names: names, doors: { analysis: -5.55, design: -3.25, implementation: -0.95, testing: 1.35, deployment: 3.65, maintenance: 5.95 }, X: [-5.55, -3.25, -0.95, 1.35, 3.65, 5.95], F: [-4.9, -2.9, -0.85, 1.2, 3.2, 5.15], C: ['lake', 'plum', 'persimmon', 'mustard', 'teal', 'moss'], view: { dist: 14, pitch: 0.36, y: 0.95, z: 0.5 } };
})();
