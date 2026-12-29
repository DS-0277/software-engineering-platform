/*
 * FLOW: small helpers for the pictures of this course.
 *
 *   FLOW.runs(name, { text, runs: [{ tab, run: text for RUNVIEW.parse, end: html, tone: 'good' | 'bad', cards: [[label, value, colour]] }] })        runs side by side, step by step
 *   FLOW.msgs(name, { text, a: 'Client', b: 'Server', scenes: [{ tab, steps: [[ '>' | '<' | '=', title, code, note ]] }] })                             who sends what to whom, message by message ('=': something happens on the right, '-': on the left)
 *   FLOW.code(name, { text, tabs: [[title, code, [[first line, last line, label, html, colour]], lang]] })                                             code with explained parts
 *   FLOW.pair(name, { text, left: [title, html, 'bad'], right: [title, html, 'good'] , end })                                                       before and after, the second one appears after a click
 *   FLOW.time(name, { text, tabs: [[title, rows: [[label, [[start, length, colour, text]]]], html]], unit: 's' })                                         timelines
 *   FLOW.gantt(rows, unit) -> html      the same picture for the html of a BENCH lab
 *   FLOW.fold(name, { text, items: [[title, html, 'moss']] })                                                                                    a list to open one by one
 */
(function () {
  'use strict';
  var F = window.FLOW = {}, COL = { teal: '#17807a', persimmon: '#c25a22', mustard: '#b98512', lake: '#3f7fb3', rose: '#b85a70', moss: '#5f8a2e', plum: '#7a4b78', walnut: '#7a5637' }, ORD = Object.keys(COL);
  function el(t, a, kids) { return window.DESK.el(t, a, kids); }
  function seg(L, pick, label) { return el('div', { class: 'tw-seg', role: 'group', 'aria-label': label || 'Choose' }, L.map(function (t, i) { return el('button', { type: 'button', text: t, onclick: function () { pick(i); } }); })); }
  function press(s, i) { [].forEach.call(s.children, function (b, k) { b.setAttribute('aria-pressed', String(k === i)); }); }
  function cards(L) { return el('div', { class: 'fl-cards' }, L.map(function (c, i) { return el('div', { style: '--c:' + (COL[c[2]] || COL[ORD[i % 8]]) }, [el('b', { text: c[1] }), el('span', { text: c[0] })]); })); }
  F.runs = function (name, spec) {
    window.KTLAB.custom(name, function (box) {
      var at = 0, n = 1, body = el('div', { class: 'rv' }), foot = el('div', { class: 'fl-foot', 'aria-live': 'polite' }), next = el('button', { type: 'button', class: 'btn small run', text: 'Next step', onclick: function () { n++; show(); } }), all = el('button', { type: 'button', class: 'btn small', text: 'Show the whole run', onclick: function () { n = 999; show(); } }), s = seg(spec.runs.map(function (r) { return r.tab; }), function (i) { at = i; n = 1; show(); }, 'Run');
      var R = spec.runs.map(function (r) { return window.RUNVIEW.parse(r.run); });
      function show() { var L = R[at], r = spec.runs[at], end = n >= L.length; press(s, at); body.replaceChildren.apply(body, L.slice(0, n).map(function (x) { return window.RUNVIEW.row(x); })); next.disabled = all.disabled = end; foot.replaceChildren(); if (end) { if (r.cards) foot.appendChild(cards(r.cards)); if (r.end) foot.appendChild(el('div', { class: 'sf-r ' + (r.tone || ''), html: r.end })); } }
      box.appendChild(el('div', { class: 'tw' }, [spec.text ? el('p', { html: spec.text }) : null, spec.runs.length > 1 ? s : null, body, el('div', { class: 'ag-tools' }, [next, all]), foot])); show();
    });
  };
  F.msgs = function (name, spec) {
    window.KTLAB.custom(name, function (box) {
      var at = 0, n = 1, S = spec.scenes || [{ tab: '', steps: spec.steps }], list = el('div', { class: 'ms-l' }), next = el('button', { type: 'button', class: 'btn small run', text: 'Next message', onclick: function () { n++; show(); } }), back = el('button', { type: 'button', class: 'btn small', text: 'Start again', onclick: function () { n = 1; show(); } }), s = seg(S.map(function (x) { return x.tab; }), function (i) { at = i; n = 1; show(); }, 'Scene'), head = el('div', { class: 'ms-h' });
      function show() { var L = S[at].steps; press(s, at); head.replaceChildren(el('b', { text: S[at].a || spec.a }), el('b', { text: S[at].b || spec.b })); list.replaceChildren.apply(list, L.slice(0, n).map(function (m, i) { return el('div', { class: 'ms ' + ({ '>': 'to', '<': 'fro', '=': 'fro in', '-': 'to in' })[m[0]] + (i === n - 1 ? ' new' : ''), style: '--c:' + (m[0] === '>' || m[0] === '-' ? COL.teal : COL.persimmon) }, [el('b', { text: m[1] }), m[2] ? el('pre', { text: m[2] }) : null, m[3] ? el('p', { html: m[3] }) : null]); })); next.disabled = n >= L.length; }
      box.appendChild(el('div', { class: 'tw' }, [spec.text ? el('p', { html: spec.text }) : null, S.length > 1 ? s : null, head, list, el('div', { class: 'ag-tools' }, [next, back])])); show();
    });
  };
  F.code = function (name, spec) {
    window.KTLAB.custom(name, function (box) {
      var pre = el('div', { class: 'fc' }), say = el('div', { class: 'sc-say', 'aria-live': 'polite' }), s = seg(spec.tabs.map(function (t) { return t[0]; }), pick, 'Version');
      function pick(i) {
        press(s, i); var t = spec.tabs[i], L = t[1].replace(/^\n|\s+$/g, '').split('\n'), M = t[2] || [], used = {}, all = []; say.style.setProperty('--c', COL.walnut); say.innerHTML = t[4] || (M.length ? 'Click a coloured part.' : '');
        pre.replaceChildren(); var k = 0; while (k < L.length) { var m = M.filter(function (x) { return x[0] === k + 1; })[0]; if (m) { (function (m, c) { var b = el('button', { type: 'button', class: 'fc-m', style: '--c:' + c, 'aria-label': m[2] }, [el('small', { text: m[2] }), el('code', { html: hl(L.slice(m[0] - 1, m[1]).join('\n'), t[3]) })]); b.addEventListener('click', function () { all.forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); say.style.setProperty('--c', c); say.innerHTML = '<b>' + m[2] + '</b><p>' + m[3] + '</p>'; }); all.push(b); pre.appendChild(b); })(m, COL[m[4]] || COL[ORD[M.indexOf(m) % 8]]); k = m[1]; } else { var e = k; while (e < L.length && !M.some(function (x) { return x[0] === e + 1; })) e++; pre.appendChild(el('code', { class: 'fc-p', html: hl(L.slice(k, e).join('\n'), t[3]) })); k = e; } }
      }
      function hl(c, lang) { return window.highlightCode ? window.highlightCode(c, lang || 'python') : window.DESK.esc(c); }
      box.appendChild(el('div', { class: 'tw' }, [spec.text ? el('p', { html: spec.text }) : null, spec.tabs.length > 1 ? s : null, pre, say])); pick(0);
    });
  };
  F.pair = function (name, spec) {
    window.KTLAB.custom(name, function (box) {
      function side(x) { return el('section', { class: 'fp ' + (x[2] || '') }, [el('b', { html: x[0] }), el('div', { html: x[1] })]); }
      var grid = el('div', { class: 'fp-g' }, [side(spec.left)]), end = el('div', { class: 'sf-r good', html: spec.end || '', hidden: true }), b = el('button', { type: 'button', class: 'btn small run', text: spec.button || 'Show the better one', onclick: function () { grid.appendChild(side(spec.right)); b.remove(); if (spec.end) end.hidden = false; } });
      box.appendChild(el('div', { class: 'tw' }, [spec.text ? el('p', { html: spec.text }) : null, grid, b, end]));
    });
  };
  F.gantt = function (rows, unit) {
    var E = window.DESK.esc, max = 0; rows.forEach(function (r) { r[1].forEach(function (p) { max = Math.max(max, p[0] + p[1]); }); }); max = max || 1;
    return '<div class="tm-t">' + rows.map(function (r) { return '<div class="tm-r"><b>' + E(r[0]) + '</b><div class="tm-tr">' + r[1].map(function (p, i) { return '<i title="' + E(p[3] || r[0]) + '" style="left:' + p[0] / max * 100 + '%;width:' + p[1] / max * 100 + '%;background:' + (COL[p[2]] || COL[ORD[i % 8]]) + '"></i>'; }).join('') + '</div></div>'; }).join('') + '<div class="tm-r tm-x"><b></b><div><span>0</span><span>' + Math.round(max * 10) / 10 + ' ' + E(unit || 's') + '</span></div></div></div>';
  };
  F.time = function (name, spec) {
    window.KTLAB.custom(name, function (box) { var pic = el('div'), say = el('div', { class: 'sf-r', 'aria-live': 'polite' }), s = seg(spec.tabs.map(function (t) { return t[0]; }), pick); function pick(i) { press(s, i); pic.innerHTML = F.gantt(spec.tabs[i][1], spec.unit); say.innerHTML = spec.tabs[i][2]; say.className = 'sf-r ' + (spec.tabs[i][3] || ''); } box.appendChild(el('div', { class: 'tw' }, [spec.text ? el('p', { html: spec.text }) : null, s, pic, say])); pick(0); });
  };
  F.fold = function (name, spec) { window.KTLAB.custom(name, function (box) { box.appendChild(el('div', { class: 'tw' }, [spec.text ? el('p', { html: spec.text }) : null].concat(spec.items.map(function (x, i) { return el('details', { class: 'fl-d', style: '--c:' + (COL[x[2]] || COL[ORD[i % 8]]) }, [el('summary', { html: x[0] }), el('div', { html: x[1] })]); })))); }); };
  /* FLOW.tabs(name, { text, tabs: [[title, html, tone]] })   one picture or text at a time, with a row of buttons above */
  F.tabs = function (name, spec) { window.KTLAB.custom(name, function (box) { var say = el('div', { class: 'sf-r', 'aria-live': 'polite' }), s = seg(spec.tabs.map(function (t) { return t[0]; }), pick); function pick(i) { press(s, i); say.innerHTML = spec.tabs[i][1]; say.className = 'sf-r ' + (spec.tabs[i][2] || ''); } box.appendChild(el('div', { class: 'tw' }, [spec.text ? el('p', { html: spec.text }) : null, s, say])); pick(0); }); };
  F.cards = cards;
})();
