/*
 * shelf.js: the context shelf. The learner decides what the agent has in front of it, and sees what that does to the result.
 *
 *   spec: { kind: 'shelf', room: 100 (thousand tokens), task: html, items: [{ id, t: 'src/orders.js', n: 6 (size), c: 'teal' (colour), k: 'file' (kind), note: 'what is in it', on: true (lies there already), fixed: true (can't be taken away), short: 2 (size when summarised), lost: 'what the summary loses' }],
 *     result: function (h) -> { t: headline, p: html, tone: 'good' | 'bad' | 'mid' } }
 *   lines for solutions:  + id      - id      ~ id (summarise it, or show it in full again)
 *   goals: h.on(id), h.short(id), h.used, h.free, h.over, h.n (things on the shelf), h.tone
 */
(function (root) {
  'use strict';
  var D = root.DESK;
  function State(spec) { var s = this; this.spec = spec; this.on0 = {}; this.sh = {}; spec.items.forEach(function (i) { if (i.on || i.fixed) s.on0[i.id] = 1; }); }
  var S = State.prototype;
  S.item = function (id) { var x = this.spec.items.find(function (i) { return i.id === id; }); if (!x) throw Error('nothing called ' + id); return x; };
  S.size = function (i) { return this.sh[i.id] ? i.short : i.n; };
  S.used = function () { var s = this; return this.spec.items.reduce(function (a, i) { return a + (s.on0[i.id] ? s.size(i) : 0); }, 0); };
  S.flip = function (id, v) { var i = this.item(id); if (i.fixed && !v) throw Error('"' + i.t + '" is always there.'); if (v) this.on0[id] = 1; else delete this.on0[id]; if (this.on) this.on(); };
  S.cut = function (id) { var i = this.item(id); if (!i.short) throw Error('"' + i.t + '" can\'t be summarised.'); if (this.sh[id]) delete this.sh[id]; else this.sh[id] = 1; if (this.on) this.on(); };
  S.do = function (l) { var m = /^([+\-~]) (\S+)$/.exec(l.trim()); if (!m) throw Error('unknown line'); if (m[1] === '~') this.cut(m[2]); else this.flip(m[2], m[1] === '+'); return this; };
  function helpers(s) { var u = Math.round(s.used() * 10) / 10, h = { on: function (i) { s.item(i); return !!s.on0[i]; }, short: function (i) { s.item(i); return !!s.on0[i] && !!s.sh[i]; }, full: function (i) { s.item(i); return !!s.on0[i] && !s.sh[i]; }, used: u, free: s.spec.room - u, over: u > s.spec.room, share: u / s.spec.room, n: Object.keys(s.on0).length }; var r = s.spec.result(h); h.tone = r.tone; h.r = r; return h; }
  function view(host, s, spec) {
    var el = D.el, box = el('div', { class: 'sf' }), err = el('p', { class: 'ag-err', hidden: true }); if (spec.task) host.appendChild(el('div', { class: 'ag-task', html: spec.task })); host.appendChild(box); host.appendChild(err);
    function act(f) { err.hidden = true; try { f(); } catch (e) { err.textContent = e.message; err.hidden = false; } draw(); }
    function card(i, on) { return el('div', { class: 'sf-i' + (on ? ' on' : ''), style: '--c:var(--sf-' + (i.c || 'teal') + ')' }, [el('div', {}, [el('b', { text: i.t }), el('small', { html: (s.sh[i.id] ? '<b>Summary.</b> Lost: ' + i.lost : i.note) })]), el('span', { class: 'sf-n', text: s.size(i) + 'k' }), el('div', { class: 'sf-b' }, [i.fixed ? el('small', { text: 'always there' }) : D.btn(on ? 'Take away' : 'Put on the shelf', function () { act(function () { s.flip(i.id, !on); }); }), on && i.short ? D.btn(s.sh[i.id] ? 'Show in full' : 'Summarise', function () { act(function () { s.cut(i.id); }); }) : null])]); }
    function draw() {
      var h = helpers(s), r = h.r, on = spec.items.filter(function (i) { return s.on0[i.id]; }), off = spec.items.filter(function (i) { return !s.on0[i.id]; }), top = Math.max(spec.room, h.used);
      box.replaceChildren(el('div', { class: 'sf-top' }, [el('b', { text: 'The shelf: ' + h.used + 'k of ' + spec.room + 'k tokens' }), el('div', { class: 'sf-bar' + (h.over ? ' over' : ''), role: 'img', 'aria-label': h.used + ' of ' + spec.room + ' thousand tokens used' }, on.map(function (i) { return el('i', { title: i.t, style: 'width:' + s.size(i) / top * 100 + '%;background:var(--sf-' + (i.c || 'teal') + ')' }); }))]),
        el('div', { class: 'sf-cols' }, [el('section', {}, [el('h4', { text: 'In front of the agent' })].concat(on.length ? on.map(function (i) { return card(i, true); }) : [el('p', { class: 'ag-note', text: 'Nothing yet.' })])), el('section', {}, [el('h4', { text: 'Left in the store' })].concat(off.length ? off.map(function (i) { return card(i, false); }) : [el('p', { class: 'ag-note', text: 'Nothing left.' })]))]),
        el('div', { class: 'sf-r ' + r.tone, 'aria-live': 'polite' }, [el('b', { text: r.t }), el('p', { html: r.p })]));
    }
    draw(); return { show: draw };
  }
  D.kind('shelf', { build: function (spec) { return new State(spec); }, helpers: helpers, view: view });
})(typeof window !== 'undefined' ? window : globalThis);
