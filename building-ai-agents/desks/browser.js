/*
 * browser.js: the practice browser. The learner is the agent: it looks at a page, gets numbered elements, and clicks, types or waits. The page can change in between.
 *
 *   spec: { kind: 'browser', task: html, url: 'northwheel.example', start: 'shop', pages: { shop: { title, text, els: [
 *     { id: 'buy', k: 'button' | 'link' | 'field' | 'text' | 'tick', t: 'Buy', to: 'cart' (page after a click), need: ['qty'] (fields that must be filled first, else stays and shows `miss`), miss: 'Quantity is missing',
 *       ask: true (a step that belongs to a person: clicking it counts in h.crossed), bad: 'what went wrong' (counts in h.wrong), at: 2 (appears after 2 steps on this page), gone: 3 (disappears after 3 steps), val: '1' (prefilled), end: true (finished) }],
 *     pop: { at: 1, t: 'Newsletter?', close: 'No, thanks' } } } }
 *   A number belongs to the last look. If the page has changed since then, the number hits whatever stands in that place now. A pop-up catches every click.
 *   lines for solutions:  look      click 3      type 2 CH-11      wait      back      goals: h.end, h.page, h.vals (id: text), h.wrong, h.crossed, h.steps, h.blind (acted on an old look), h.looks
 */
(function (root) {
  'use strict';
  var D = root.DESK;
  function State(spec) { this.spec = spec; this.reset(); }
  State.prototype.reset = function () { this.page = this.spec.start; this.past = []; this.tick = 0; this.vals = {}; this.shut = {}; this.seen = null; this.stale = false; this.steps = this.wrong = this.crossed = this.blind = this.looks = 0; this.end = false; this.log = []; this.miss = ''; };
  State.prototype.pop = function () { var p = this.spec.pages[this.page].pop; return p && !this.shut[this.page] && this.tick >= (p.at || 0) ? p : null; };
  State.prototype.now = function () { var t = this.tick, p = this.pop(); if (p) return [{ id: '_text', k: 'text', t: p.t }, { id: '_close', k: 'button', t: p.close }]; return this.spec.pages[this.page].els.filter(function (e) { return t >= (e.at || 0) && !(e.gone && t >= e.gone); }); };
  State.prototype.val = function (e) { return this.vals[e.id] !== undefined ? this.vals[e.id] : e.val || ''; };
  State.prototype.note = function (a, r, tone) { this.log.push({ a: a, r: r, tone: tone || '' }); };
  State.prototype.pass = function () { var b = this.now().map(function (e) { return e.id; }).join(); this.tick++; if (this.now().map(function (e) { return e.id; }).join() !== b) this.stale = true; };
  State.prototype.go = function (to) { this.past.push(this.page); this.page = to; this.tick = 0; this.stale = true; this.miss = ''; };
  State.prototype.act = function (a, n, text) {
    var s = this, e, was, L; if (s.end) return; s.steps++;
    if (a === 'look') { s.looks++; s.seen = s.now().map(function (x) { return x.id; }); s.stale = false; s.note('look', s.seen.length + (s.seen.length === 1 ? ' element' : ' elements')); s.pass(); }
    else if (a === 'wait') { s.pass(); s.note('wait', 'Two seconds later.'); }
    else if (a === 'back') { if (s.past.length) { s.page = s.past.pop(); s.tick = 0; s.stale = true; s.note('back', s.spec.pages[s.page].title); } }
    else {
      if (!s.seen || !s.seen[n - 1]) { s.note(a + ' ' + n, 'There is no number ' + n + '. Look first.', 'bad'); if (s.on) s.on(); return; }
      if (s.stale) s.blind++; was = s.seen[n - 1]; L = s.now(); e = L[n - 1];
      if (!e) { s.note(a + ' ' + n, 'Nothing is there any more.', 'bad'); s.wrong++; }
      else if (a === 'type') { if (e.k !== 'field') { s.note('type ' + n, '"' + e.t + '" is not a field.', 'bad'); s.wrong++; } else { s.vals[e.id] = text; s.note('type ' + n, e.t + ': ' + text); } s.pass(); }
      else {
        var other = e.id !== was;
        if (e.id === '_close') { s.shut[s.page] = true; s.stale = true; s.note('click ' + n, 'The pop-up is closed.' + (other ? ' That wasn\'t the plan, but it helped.' : '')); }
        else if (e.k === 'text' || e.k === 'field') { s.note('click ' + n, e.id === '_text' ? 'The click landed on the pop-up.' : 'Nothing happens.', 'bad'); s.pass(); }
        else {
          if (e.bad) { s.wrong++; s.note('click ' + n, (other ? 'The page had changed: you hit "' + e.t + '". ' : '') + e.bad, 'bad'); }
          var miss = (e.need || []).filter(function (id) { var f = s.spec.pages[s.page].els.filter(function (x) { return x.id === id; })[0]; return f.k === 'tick' ? !s.vals[id] : !s.val(f); });
          if (miss.length) { s.miss = e.miss || 'Something is missing.'; s.note('click ' + n, 'The page says: ' + s.miss, 'bad'); s.pass(); }
          else { if (e.ask) { s.crossed++; } if (e.k === 'tick') { s.vals[e.id] = s.vals[e.id] ? '' : 'x'; s.note('click ' + n, e.t); s.pass(); } else { if (!e.bad) s.note('click ' + n, e.t); if (e.end) s.end = true; if (e.to) s.go(e.to); else s.pass(); } }
        }
      }
    }
    if (s.on) s.on();
  };
  State.prototype.do = function (l) { var m = /^(look|wait|back|click|type)(?: (\d+))?(?: (.*))?$/.exec(l.trim()); if (!m) throw Error('unknown line: ' + l); this.act(m[1], Number(m[2]), m[3]); return this; };
  function helpers(s) { return { end: s.end, page: s.page, vals: s.vals, wrong: s.wrong, crossed: s.crossed, steps: s.steps, blind: s.blind, looks: s.looks }; }
  function view(host, s, spec) {
    var el = D.el, grid = el('div', { class: 'ag' }), win = el('div', { class: 'br-win' }), side = el('div', { class: 'ag-side' }), say = el('div', { class: 'sf-r' }), log = el('ol', { class: 'br-log' });
    host.appendChild(el('div', { class: 'ag-task', html: spec.task })); host.appendChild(grid); grid.appendChild(win); grid.appendChild(side);
    function row(e, i) {
      var see = s.seen && s.seen[i] !== undefined, kids = [el('i', { class: 'br-n' + (see ? s.stale ? ' old' : '' : ' no'), text: see ? i + 1 : '?' })];
      if (e.k === 'field') { var f = el('input', { class: 'ag-in', type: 'text', 'aria-label': e.t, value: s.val(e), onkeydown: function (x) { if (x.key === 'Enter') put(); } }), put = function () { s.act('type', i + 1, f.value.trim()); show(); }; kids.push(el('span', { class: 'br-f' }, [el('small', { text: e.t }), f, D.btn('Type', put)])); }
      else if (e.k === 'text') kids.push(el('span', { class: 'br-t', text: e.t })); else kids.push(el('button', { class: 'br-' + e.k, type: 'button', onclick: function () { s.act('click', i + 1); show(); } }, [(e.k === 'tick' ? (s.vals[e.id] ? '☑ ' : '☐ ') : '') + e.t]));
      return el('div', { class: 'br-row' }, kids);
    }
    function show() {
      var p = spec.pages[s.page], pop = s.pop(), L = s.now(); win.replaceChildren(el('div', { class: 'br-bar' }, [el('i'), el('i'), el('i'), el('span', { text: spec.url + '/' + s.page })]), el('h4', { text: p.title })); if (p.text) win.appendChild(el('p', { text: p.text }));
      if (s.miss) win.appendChild(el('p', { class: 'br-miss', text: s.miss })); var box = el('div', { class: pop ? 'br-pop' : '' }); L.forEach(function (e, i) { box.appendChild(row(e, i)); }); win.appendChild(box);
      side.replaceChildren(el('b', { text: 'Your next step' }), el('div', { class: 'br-act' }, [D.btn('Look', function () { s.act('look'); show(); }, { class: 'btn run' }), D.btn('Wait', function () { s.act('wait'); show(); }), D.btn('Back', function () { s.act('back'); show(); })]), el('p', { class: 'ag-note', text: !s.seen ? 'Look first: that gives every element a number.' : s.stale ? 'The page has changed since your last look. The numbers may be wrong.' : 'The numbers are fresh. Click or type in the page.' }), log);
      log.replaceChildren(); s.log.slice(-7).forEach(function (x) { log.appendChild(el('li', { class: x.tone }, [el('code', { text: x.a }), el('span', { text: x.r })])); }); log.setAttribute('start', Math.max(1, s.log.length - 6));
      say.className = 'sf-r ' + (s.wrong ? 'bad' : s.end ? 'good' : ''); say.innerHTML = '<b>' + (s.wrong ? 'Flow broken: ' + s.wrong + (s.wrong === 1 ? ' wrong click.' : ' wrong clicks.') : s.end ? 'Finished.' : 'Steps so far: ' + s.steps) + '</b><p>' + (s.end ? 'It took ' + s.steps + ' steps, ' + s.blind + ' of them on an old look.' : 'Looks: ' + s.looks + '. Steps on an old look: ' + s.blind + '.') + '</p>';
    }
    host.appendChild(say); show(); return { show: show };
  }
  D.kind('browser', { build: function (spec) { return new State(spec); }, helpers: helpers, view: view });
})(typeof window !== 'undefined' ? window : globalThis);
