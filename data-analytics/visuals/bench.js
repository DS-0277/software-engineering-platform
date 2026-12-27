/*
 * BENCH: the small labs of the Data Analytics course.
 *
 *   BENCH.dials(name, { controls: [{ id, label, min, max, step, value, fmt } | { id, label, options: [[value, text]], value }], run: function (v) { return { chart | charts: [CHART spec], cards: [[label, value, colour]], table: { head, rows, cls }, say, tone, html }; }, goals: [[text, function (v, r) {}]], tries: [{ id: value }] settings that reach the goals })
 *   BENCH.judge(name, { items: [{ q, chart, table, html, options: [[text, why]], answer }], end })          one case after the other
 *   BENCH.talk(name, { cases: [{ title, who, intro, turns: [{ say, options: [[what you say, what comes back, 0 | 1 | 2]], best }], end }] })
 *   BENCH.spot(name, { head, rows, wrong: { 'row,col': why }, text, end })                                   click every cell that is wrong
 *   BENCH.steps(name, { steps: [{ t, p, chart, table, html, cards }] })                                      a picture that is built up step by step
 *   BENCH.deck(name, { cards: [{ topic, q, points: [...], say }] })                                          interview questions with an answer to compare with
 *   BENCH.gaps(name, { intro, items: [[chapter, 'I can ...', lesson id]] })                                   rate yourself, and get a list with links
 *   A chart, table, html or a list of items may be a function, so that the company's data is only worked out when the lab is opened.
 */
(function () {
  'use strict';
  var all = { dials: {}, judge: {}, talk: {}, spot: {}, steps: {}, deck: {}, gaps: {} }, CC = { teal: '#146b66', persimmon: '#b04a1c', mustard: '#a87a10', lake: '#2f6791', rose: '#a34a61', moss: '#4d6b2b', plum: '#5c3559', red: '#a83422' };
  function val(x) { return typeof x === 'function' ? x(window.FERN) : x; }
  function lab(kind, name, spec, build) { all[kind][name] = spec; window.reg(name, function (host) { host.classList.add('kl-host'); var box = el('div', { class: 'kl bn' }); host.appendChild(box); build(box); }); }
  function text(s) { return el('span', { html: String(s) }); }
  function table(t) {
    t = val(t); var num = (t.head || []).map(function (h, i) { return t.rows.every(function (r) { return r[i] === '' || r[i] === null || typeof r[i] === 'number' || /^[-−]?\$?[\d,.]+ ?%?$/.test(String(r[i])); }); });
    return el('div', { class: 'bn-t', style: t.h ? 'max-height:' + t.h + 'px' : '' }, [el('table', {}, [t.head ? el('tr', {}, t.head.map(function (h, i) { return el('th', { html: h, style: num[i] ? 'text-align:right' : '' }); })) : null].filter(Boolean).concat(t.rows.map(function (r, i) { return el('tr', { class: t.cls && t.cls(r, i) || '' }, r.map(function (c, k) { return el('td', { class: (num[k] ? 'n ' : '') + (t.cell && t.cell(i, k) || ''), html: c === null || c === undefined ? '' : typeof c === 'number' ? (/_id$/.test((t.head || [])[k]) ? String(c) : c.toLocaleString('en-US')) : String(c) }); })); })))]);
  }
  function cards(L) { return el('div', { class: 'bn-cards' }, L.map(function (c, i) { return el('div', { class: 'bn-card', style: '--c:' + (CC[c[2]] || CC[['teal', 'persimmon', 'lake', 'mustard'][i % 4]]) }, [el('small', { html: c[0] }), el('b', { html: String(c[1]) })]); })); }
  function picture(into, r) {
    if (r.html) into.appendChild(el('div', { class: r.plain ? '' : 'bn-paper', html: val(r.html) }));
    if (r.cards) into.appendChild(cards(val(r.cards)));
    var C = r.charts || (r.chart ? [r.chart] : []);
    if (C.length) { var row = el('div', { class: 'bn-out' }); into.appendChild(row); C.forEach(function (c) { var b = el('div', { class: 'bn-ch' }); row.appendChild(b); window.CHART.draw(b, val(c)); }); }
    if (r.table) into.appendChild(table(r.table));
  }
  function options(L, pick) { var box = el('div', { class: 'bn-opts' }); L.forEach(function (o, i) { box.appendChild(el('button', { type: 'button', html: o, onclick: function () { pick(i, box); } })); }); return box; }
  function goalsList(G) { return el('ol', { class: 'bn-goals' }, G.map(function (g) { return el('li', { html: g[0] }); })); }

  function dials(name, spec) {
    lab('dials', name, spec, function (box) {
      var v = {}, got = (spec.goals || []).map(function () { return false; }), ctl = el('div', { class: 'bn-ctl' }), out = el('div', { class: 'bn', 'aria-live': 'polite' }), goals = goalsList(spec.goals || []);
      if (got.length) box.appendChild(goals); box.appendChild(ctl); box.appendChild(out);
      spec.controls.forEach(function (c) {
        var row = el('div', { class: 'bn-c' }); ctl.appendChild(row);
        if (c.options) { v[c.id] = c.value === undefined ? c.options[0][0] : c.value; row.appendChild(el('span', { text: c.label })); var seg = el('div', { class: 'bn-seg', role: 'group', 'aria-label': c.label }); row.appendChild(seg); c.options.forEach(function (o) { seg.appendChild(el('button', { type: 'button', text: o[1], 'aria-pressed': String(o[0] === v[c.id]), onclick: function () { v[c.id] = o[0]; [].forEach.call(seg.children, function (b, i) { b.setAttribute('aria-pressed', String(c.options[i][0] === o[0])); }); draw(); } })); }); return; }
        v[c.id] = c.value; var num = el('b'), f = function () { num.textContent = c.fmt ? c.fmt(v[c.id]) : String(v[c.id]); }; f();
        row.appendChild(el('span', {}, [c.label, num])); row.appendChild(el('input', { type: 'range', min: c.min, max: c.max, step: c.step || 1, value: c.value, 'aria-label': c.label, oninput: function (e) { v[c.id] = +e.target.value; f(); draw(); } }));
      });
      function draw() { var r = spec.run(v); out.replaceChildren(); picture(out, r); if (r.say) out.appendChild(el('div', { class: 'bn-say ' + (r.tone || ''), html: r.say })); got.forEach(function (g, i) { if (!g && spec.goals[i][1](v, r)) { got[i] = true; goals.children[i].className = 'done'; } }); }
      draw();
    });
  }
  function dots(n) { var d = el('div', { class: 'bn-dots', 'aria-hidden': 'true' }); for (var i = 0; i < n; i++) d.appendChild(el('i')); return d; }
  function judge(name, spec) {
    lab('judge', name, spec, function (box) {
      var L = val(spec.items), i = 0, score = 0, d = dots(L.length), top = el('div', { class: 'bn-top' }, [el('small'), d]), body = el('div', { class: 'bn' }); box.appendChild(top); box.appendChild(body);
      function show() {
        [].forEach.call(d.children, function (x, k) { x.classList.toggle('on', k === i); }); body.replaceChildren();
        if (i >= L.length) { top.firstChild.textContent = 'Done'; body.appendChild(el('div', { class: 'bn-say good', html: '<b>' + score + ' of ' + L.length + ' at the first try.</b> ' + (spec.end || '') })); body.appendChild(el('div', { class: 'bn-row' }, [el('button', { type: 'button', class: 'btn small', text: 'Start again', onclick: function () { i = score = 0; [].forEach.call(d.children, function (x) { x.className = ''; }); show(); } })])); return; }
        var x = L[i], tries = 0, why = el('div', { class: 'bn-say', hidden: true, 'aria-live': 'polite' }); top.firstChild.textContent = (spec.word || 'Case') + ' ' + (i + 1) + ' of ' + L.length;
        picture(body, x); body.appendChild(el('p', { class: 'bn-q', html: x.q })); var next = el('button', { type: 'button', class: 'btn small run', text: i < L.length - 1 ? 'Next' : 'See the result', hidden: true, onclick: function () { i++; show(); } });
        body.appendChild(options(x.options.map(function (o) { return o[0]; }), function (k, b) { var ok = k === x.answer; if (!next.hidden) return; b.children[k].className = ok ? 'yes' : 'no'; why.hidden = false; why.className = 'bn-say ' + (ok ? 'good' : 'bad'); why.innerHTML = (ok ? '<b>Yes.</b> ' : '<b>Not this one.</b> ') + x.options[k][1]; if (ok) { if (!tries) score++; d.children[i].className = tries ? 'mid' : 'yes'; next.hidden = false; [].forEach.call(b.children, function (e) { e.disabled = true; }); } tries++; }));
        body.appendChild(why); body.appendChild(el('div', { class: 'bn-row' }, [next]));
      }
      show();
    });
  }
  function talk(name, spec) {
    lab('talk', name, spec, function (box) {
      var c = 0, tabs = el('div', { class: 'bn-seg', role: 'group', 'aria-label': 'Conversation' }), body = el('div', { class: 'bn' }); if (spec.cases.length > 1) { spec.cases.forEach(function (x, i) { tabs.appendChild(el('button', { type: 'button', text: x.title, onclick: function () { c = i; open(); } })); }); box.appendChild(tabs); } box.appendChild(body);
      function open() {
        var x = spec.cases[c], t = 0, sum = 0, log = el('div', { class: 'bn-talk', 'aria-live': 'polite' }), foot = el('div', { class: 'bn' }), d = dots(x.turns.length); [].forEach.call(tabs.children, function (b, i) { b.setAttribute('aria-pressed', String(i === c)); });
        body.replaceChildren(el('div', { class: 'bn-top' }, [el('p', { html: x.intro }), d]), log, foot);
        function say(who, s, me) { log.appendChild(el('div', { class: me ? 'me' : '' }, [el('b', { text: who }), text(s)])); }
        function turn() {
          foot.replaceChildren(); if (t >= x.turns.length) { var full = x.turns.length * 2; foot.appendChild(el('div', { class: 'bn-say ' + (sum >= full - 1 ? 'good' : sum >= full / 2 ? '' : 'bad'), html: '<b>' + sum + ' of ' + full + ' points.</b> ' + (x.end || '') })); foot.appendChild(el('div', { class: 'bn-row' }, [el('button', { type: 'button', class: 'btn small', text: 'Try it again', onclick: open })])); return; }
          var T = x.turns[t]; if (T.say) say(x.who, T.say); foot.appendChild(el('p', { class: 'bn-q', text: 'What do you say?' }));
          foot.appendChild(options(T.options.map(function (o) { return o[0]; }), function (k) { var o = T.options[k]; sum += o[2]; d.children[t].className = ['no', 'mid', 'yes'][o[2]]; say('You', o[0], true); say(x.who, o[1]); foot.replaceChildren(el('div', { class: 'bn-say ' + ['bad', '', 'good'][o[2]], html: (o[2] === 2 ? '<b>Good.</b> ' : o[2] ? '<b>That works, but there is a better way.</b> ' : '<b>This costs you.</b> ') + T.best }), el('div', { class: 'bn-row' }, [el('button', { type: 'button', class: 'btn small run', text: 'Go on', onclick: function () { t++; turn(); } })])); }));
        }
        turn();
      }
      open();
    });
  }
  function spot(name, spec) {
    lab('spot', name, spec, function (box) {
      var W = spec.wrong, n = Object.keys(W).length, got = {}, out = el('div', { class: 'bn-say', 'aria-live': 'polite', html: spec.text || 'Click every cell that can\'t be right.' }), count = el('small'); box.appendChild(el('div', { class: 'bn-top' }, [count, el('button', { type: 'button', class: 'btn small', text: 'Show them all', onclick: function () { Object.keys(W).forEach(function (k) { got[k] = 1; }); out.className = 'bn-say'; out.innerHTML = Object.keys(W).map(function (k) { return W[k]; }).join(' '); draw(); } })]));
      var host = el('div'); box.appendChild(host); box.appendChild(out);
      function draw(miss) { count.textContent = Object.keys(got).length + ' of ' + n + ' found'; var r = val(spec.rows), num = spec.head.map(function (h, i) { return r.every(function (x) { return x[i] === '' || typeof x[i] === 'number'; }); }); host.replaceChildren(el('div', { class: 'bn-t', style: 'max-height:none' }, [el('table', {}, [el('tr', {}, spec.head.map(function (h) { return el('th', { text: h }); }))].concat(r.map(function (x, i) { return el('tr', {}, x.map(function (v, k) { var key = i + ',' + k; return el('td', { class: (num[k] ? 'n ' : '') + (got[key] ? 'found' : miss === key ? 'miss' : '') }, [el('button', { type: 'button', text: v === '' ? '\u00a0' : typeof v === 'number' ? v.toLocaleString('en-US') : v, 'aria-label': spec.head[k] + ': ' + (v === '' ? 'empty' : v), onclick: function () { if (W[key]) { got[key] = 1; var end = Object.keys(got).length === n; out.className = 'bn-say good'; out.innerHTML = '<b>Found.</b> ' + W[key] + (end ? ' <b>That was the last one.</b> ' + (spec.end || '') : ''); draw(); } else { out.className = 'bn-say'; out.innerHTML = (spec.fine && spec.fine[key]) || 'This one can be true.'; draw(key); } } })]); })); })))])); }
      draw();
    });
  }
  function steps(name, spec) {
    lab('steps', name, spec, function (box) {
      var i = 0, L = val(spec.steps), d = dots(L.length), num = el('small'), pic = el('div', { class: 'bn' }), note = el('div', { class: 'bn-say', 'aria-live': 'polite' }), back = el('button', { type: 'button', class: 'btn small', text: '← Back', onclick: function () { i--; show(); } }), next = el('button', { type: 'button', class: 'btn small run', text: 'Next →', onclick: function () { i++; show(); } });
      box.appendChild(el('div', { class: 'bn-top' }, [num, d])); box.appendChild(note); box.appendChild(pic); box.appendChild(el('div', { class: 'bn-row' }, [back, next]));
      function show() { var x = L[i]; num.textContent = 'Step ' + (i + 1) + ' of ' + L.length; [].forEach.call(d.children, function (e, k) { e.className = k < i ? 'yes' : k === i ? 'on' : ''; }); note.innerHTML = '<b>' + x.t + '</b> ' + x.p; pic.replaceChildren(); picture(pic, x); back.disabled = !i; next.disabled = i === L.length - 1; }
      show();
    });
  }
  function deck(name, spec) {
    lab('deck', name, spec, function (box) {
      var i = 0, body = el('div', { class: 'bn' }); box.appendChild(body);
      function show() { var c = spec.cards[i], more = el('div', { class: 'bn', hidden: true }, [el('ul', { class: 'bn-goals' }, c.points.map(function (p) { var li = el('li', { html: p }); li.addEventListener('click', function () { li.classList.toggle('done'); }); return li; })), el('div', { class: 'bn-say', html: '<b>One way to say it.</b> ' + c.say })]);
        body.replaceChildren(el('div', { class: 'bn-top' }, [el('small', { text: 'Card ' + (i + 1) + ' of ' + spec.cards.length + ' · ' + c.topic })]), el('p', { class: 'bn-q', html: c.q }), el('p', { text: 'Answer aloud first. Then compare, and tick the points you had.' }), more, el('div', { class: 'bn-row' }, [el('button', { type: 'button', class: 'btn small run', text: 'Show what belongs in the answer', onclick: function (e) { more.hidden = false; e.target.hidden = true; } }), el('button', { type: 'button', class: 'btn small', text: 'Next card', onclick: function () { i = (i + 1) % spec.cards.length; show(); } })])); }
      show();
    });
  }
  function gaps(name, spec) {
    lab('gaps', name, spec, function (box) {
      var v = spec.items.map(function () { return -1; }), out = el('div', { class: 'bn-say' }), rows = el('div', { class: 'bn-gaps' }); box.appendChild(el('p', { html: spec.intro }));
      function show() {
        var n = v.filter(function (x) { return x >= 0; }).length, L = spec.items.map(function (x, i) { return [v[i], x]; }).filter(function (x) { return x[0] === 0 || x[0] === 1; }).sort(function (a, b) { return a[0] - b[0] || a[1][0] - b[1][0]; });
        out.innerHTML = !n ? 'Your list appears here.' : L.length ? '<b>Your list, the largest gaps first</b><ol>' + L.map(function (x) { return '<li><a href="#/lesson/' + x[1][2] + '">Chapter ' + x[1][0] + '</a>: ' + (x[0] ? 'once more without help' : 'again from the beginning') + '</li>'; }).join('') + '</ol>' : n < spec.items.length ? 'Nothing on the list so far.' : 'Nothing on the list. Off to the exam!';
      }
      spec.items.forEach(function (x, i) {
        var b = el('div', { class: 'bn-gap-b', role: 'group', 'aria-label': x[1] }); ['not yet', 'with help', 'alone'].forEach(function (t, k) { b.appendChild(el('button', { type: 'button', text: t, 'aria-pressed': 'false', onclick: function () { v[i] = k; [].forEach.call(b.children, function (e, j) { e.setAttribute('aria-pressed', j === k ? 'true' : 'false'); }); show(); } })); });
        rows.appendChild(el('div', { class: 'bn-gap' }, [el('span', { html: '<small>Chapter ' + x[0] + '</small>' + x[1] }), b]));
      });
      box.appendChild(rows); box.appendChild(out); show();
    });
  }
  window.BENCH = { all: all, dials: dials, judge: judge, talk: talk, spot: spot, steps: steps, deck: deck, gaps: gaps, val: val, table: table, cards: cards };
})();
