/*
 * KTLAB: ready-made 2D labs for the Kotlin and Dart courses, plus the pieces to build others.
 *
 *   KTLAB.trace(name, { code, steps: [{ line, vars: { x: '1' }, out, note, bad }] })     walk through a program
 *   KTLAB.predict(name, [{ code, options, answer, why }])                                 what does it print? (or q: a question, with or without code)
 *   KTLAB.slots(name, { code: '..{{a}}..', slots: { a: [...] }, check(v) -> { out, bad, note }, goals: [[text, fn(v, r)]] })
 *   KTLAB.sort(name, { bins: [...], items: [[text, bin, why]] })                          put each card where it belongs
 *   KTLAB.clinic(name, [{ code, line, error, options, answer, fixed, why }])              read a compiler error, pick the fix
 *   KTLAB.custom(name, function (box, host) { ... })
 */
(function () {
  'use strict';
  // List<Int> in a text is a type, not a tag
  function safe(s) { return String(s).replace(/<(?!\/?(?:b|i|em|strong|code|br|small|sub|sup|a|ul|li|ol|p|span|kbd|h4|svg|path|div)\b)/g, '&lt;'); }
  function lab(name, build) { window.reg(name, function (host) { host.classList.add('kl-host'); var box = el('div', { class: 'kl' }); host.appendChild(box); build(box, host); }); }
  function code(src, marks) {
    var pre = el('pre', { class: 'kl-code' });
    marks = marks || {};
    pre.innerHTML = window.highlightCode(src, (window.COURSE || {}).lang).split('\n').map(function (l, i) {
      return '<span class="ln' + ((marks.on || []).indexOf(i + 1) >= 0 ? ' on' : '') + ((marks.bad || []).indexOf(i + 1) >= 0 ? ' bad' : '') + '">' + (l || ' ') + '</span>';
    }).join('');
    return pre;
  }
  function mark(pre, on, bad) { [].forEach.call(pre.children, function (e, i) { e.classList.toggle('on', (on || []).indexOf(i + 1) >= 0); e.classList.toggle('bad', (bad || []).indexOf(i + 1) >= 0); }); }
  function seg(options, pick, mono) {
    var box = el('div', { class: 'kl-seg' + (mono ? ' mono' : '') });
    options.forEach(function (o, i) { box.appendChild(el('button', { type: 'button', text: o, onclick: function () { set(i); pick(i, o); } })); });
    function set(i) { [].forEach.call(box.children, function (b, n) { b.setAttribute('aria-pressed', String(n === i)); }); }
    box.set = set; return box;
  }
  var VC = ['#146b66', '#5c3559', '#b04a1c', '#2f6791', '#4d6b2b', '#a34a61', '#8f6207'];
  function vars(map) {
    var box = el('div', { class: 'kl-vars' });
    Object.keys(map || {}).forEach(function (k, i) { box.appendChild(el('div', { class: 'kl-var', style: '--c:' + VC[i % VC.length] }, [el('small', { text: k }), el('b', { text: map[k] })])); });
    return box;
  }
  function goals(list) {
    var ol = el('ol', { class: 'kl-goals' }, list.map(function (g) { return el('li', { html: safe(g) }); }));
    ol.done = function (i) { ol.children[i].classList.add('done'); };
    return ol;
  }
  function btn(text, fn, cls) { return el('button', { type: 'button', class: 'btn small' + (cls ? ' ' + cls : ''), text: text, onclick: fn }); }

  var traces = {};
  function trace(name, spec) {
    traces[name] = spec;
    lab(name, function (box) {
      var n = 0, pre = code(spec.code), left = el('div'), v = el('div'), out = el('pre', { class: 'kl-out' }), note = el('div', { class: 'kl-card' });
      var back = btn('← Back', function () { n--; show(); }), next = btn('Next →', function () { n++; show(); }, 'run');
      left.appendChild(pre);
      box.appendChild(el('div', { class: 'kl-two' }, [left, el('div', { style: 'display:grid;gap:10px' }, [note, v, out])]));
      box.appendChild(el('div', { class: 'kl-row' }, [back, next, resetBtn(function () { n = 0; show(); })]));
      function show() {
        var s = spec.steps[n]; mark(pre, s.bad ? [] : [].concat(s.line || []), s.bad ? [].concat(s.line) : []);
        note.innerHTML = '<small>Step ' + (n + 1) + ' of ' + spec.steps.length + '</small><p>' + safe(s.note) + '</p>';
        v.innerHTML = ''; v.appendChild(vars(s.vars));
        out.textContent = spec.steps.slice(0, n + 1).map(function (x) { return x.out; }).filter(function (x) { return x != null; }).join('\n');
        out.classList.toggle('bad', !!s.bad); back.disabled = !n; next.disabled = n === spec.steps.length - 1;
      }
      show();
    });
  }
  var predicts = {};
  function predict(name, list) {
    predicts[name] = list;
    lab(name, function (box) {
      var n = 0, score = 0, body = el('div', { style: 'display:grid;gap:12px' }); box.appendChild(body);
      function show() {
        body.innerHTML = '';
        if (n >= list.length) { body.appendChild(el('div', { class: 'kl-card' }, [el('h4', { text: score + ' of ' + list.length + ' right' }), el('p', { text: score === list.length ? (window.COURSE || {}).allRight || 'You read ' + ((window.COURSE || {}).name || 'code') + ' like the compiler does.' : 'Go again: the ones you missed are the ones worth learning.' })])); body.appendChild(el('div', { class: 'kl-row' }, [resetBtn(function () { n = score = 0; show(); })])); return; }
        var q = list[n], why = el('div', { class: 'kl-card' }), row = el('div', { style: 'display:grid;gap:8px' }), next = btn(n + 1 < list.length ? (q.code ? 'Next program →' : 'Next question →') : 'See the score', function () { n++; show(); }, 'run');
        why.hidden = next.hidden = true;
        row.appendChild(el('b', { text: (q.q || 'What does this print?') + '  (' + (n + 1) + ' of ' + list.length + ')' }));
        var order = q.options.map(function (_, i) { return q.code ? i : (i + n) % q.options.length; });   // a question without code: vary where the answer stands
        order.forEach(function (i) {
          var o = q.options[i];
          row.appendChild(el('button', { type: 'button', class: 'kl-pick' + (q.code ? ' mono' : ''), text: o, onclick: function () {
            if (!why.hidden) return;
            var ok = i === q.answer; if (ok) score++;
            [].forEach.call(row.querySelectorAll('.kl-pick'), function (b, k) { var j = order[k]; b.classList.toggle('good', j === q.answer); b.classList.toggle('wrong', j === i && !ok); });
            why.innerHTML = '<h4>' + (ok ? 'Right' : 'Not this time') + '</h4><p>' + safe(q.why) + '</p>'; why.hidden = next.hidden = false;
          } }));
        });
        var ask = el('div', { style: 'display:grid;gap:10px' }, [row, why, el('div', { class: 'kl-row' }, [next])]);
        body.appendChild(q.code ? el('div', { class: 'kl-two' }, [code(q.code), ask]) : ask);
      }
      show();
    });
  }
  function slots(name, spec) {
    lab(name, function (box) {
      var v = {}, out = el('pre', { class: 'kl-out' }), note = el('div', { class: 'kl-card' }), pre = el('pre', { class: 'kl-code' });
      Object.keys(spec.slots).forEach(function (k) { v[k] = spec.slots[k][(spec.start || {})[k] || 0]; });
      var marker = {}, ids = Object.keys(spec.slots), src = spec.code.replace(/\{\{(\w+)\}\}/g, function (_, k) { return 'zzSLOT' + ids.indexOf(k) + 'zz'; });
      pre.innerHTML = window.highlightCode(src, (window.COURSE || {}).lang).split('\n').map(function (l) { return '<span class="ln">' + (l || ' ') + '</span>'; }).join('').replace(/(?:<span class="tk-\w">)?zzSLOT(\d+)zz(?:<\/span>)?/g, '<span data-slot="$1"></span>');
      [].forEach.call(pre.querySelectorAll('[data-slot]'), function (sp) {
        var k = ids[+sp.dataset.slot], s = el('select', { 'aria-label': 'Choose ' + k });
        spec.slots[k].forEach(function (o) { s.appendChild(el('option', { value: o, text: o || '(nothing)' })); });
        s.value = v[k]; (marker[k] = marker[k] || []).push(s);
        s.addEventListener('change', function () { v[k] = s.value; marker[k].forEach(function (x) { x.value = s.value; }); run(); });
        sp.replaceWith(s);
      });
      var g = spec.goals && goals(spec.goals.map(function (x) { return x[0]; }));
      box.appendChild(el('div', { class: 'kl-two' }, [pre, el('div', { style: 'display:grid;gap:10px' }, [out, note, g])]));
      function run() {
        var r = spec.check(v); out.textContent = r.out || ''; out.classList.toggle('bad', !!r.bad); note.innerHTML = '<p>' + safe(r.note) + '</p>'; note.hidden = !r.note;
        if (g) spec.goals.forEach(function (x, i) { if (x[1](v, r)) g.done(i); });
      }
      run();
    });
  }
  function sort(name, spec) {
    lab(name, function (box) {
      var items = spec.items.map(function (it, i) { return { t: it[0], bin: it[1], why: it[2], i: i }; }), left = items.length, wrong = 0;
      items.sort(function (a, b) { return (a.i * 7 + 3) % 11 - (b.i * 7 + 3) % 11; });
      var tray = el('div', { class: 'kl-row' }), note = el('div', { class: 'kl-card' }, [el('p', { html: spec.intro || 'Drag a card to where it belongs, or click the card and then the box.' })]);
      var bins = spec.bins.map(function (b, i) { var z = el('div', { class: 'kl-bin' }, [el('h5', { html: safe(b) }), el('div', { class: 'kl-row' })]); z.n = i; return z; });
      var chips = items.map(function (it) { var c = el('span', { class: 'kl-pick mono', text: it.t }); c.it = it; tray.appendChild(c); return c; });
      box.appendChild(note); box.appendChild(tray); box.appendChild(el('div', { class: 'kl-bins' }, bins));
      makeDnd(chips, bins, function (chip, zone) {
        var it = chip.it, ok = it.bin === zone.n;
        note.innerHTML = '<p><b>' + (ok ? 'Yes. ' : 'Not there. ') + '</b>' + (ok || !spec.hideWhy ? safe(it.why) : 'Try another box.') + '</p>';
        if (ok) { zone.lastChild.appendChild(chip); chip.classList.add('locked', 'good'); if (!--left) note.innerHTML += '<p><b>All sorted' + (wrong ? ', with ' + wrong + (wrong === 1 ? ' slip.' : ' slips.') : ' without a slip.') + '</b></p>'; } else wrong++;
      });
    });
  }
  var clinics = {};
  function clinic(name, list) {
    clinics[name] = list;
    lab(name, function (box) {
      var n = 0, tabs = seg(list.map(function (c, i) { return 'Patient ' + (i + 1); }), function (i) { n = i; show(); }), body = el('div', { style: 'display:grid;gap:12px' }), cured = {};
      box.appendChild(tabs); box.appendChild(body);
      function show() {
        tabs.set(n); body.innerHTML = '';
        var c = list[n], pre = code(cured[n] ? c.fixed : c.code, cured[n] ? {} : { bad: [].concat(c.line) }), out = el('pre', { class: 'kl-out' + (cured[n] ? '' : ' bad'), text: cured[n] ? (window.COURSE || {}).cured || 'It compiles.' : c.error }), why = el('div', { class: 'kl-card', html: cured[n] ? '<p>' + c.why + '</p>' : '<p>' + (c.ask || 'Read the message. What is the right treatment?') + '</p>' });
        var row = el('div', { style: 'display:grid;gap:8px' });
        if (!cured[n]) c.options.forEach(function (o, i) { row.appendChild(el('button', { type: 'button', class: 'kl-pick', text: o[0], onclick: function () { if (i === c.answer) { cured[n] = 1; show(); } else { this.classList.add('wrong'); why.innerHTML = '<p>' + o[1] + '</p>'; } } })); });
        body.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:10px' }, [pre, out]), el('div', { style: 'display:grid;gap:10px' }, [why, row])]));
      }
      show();
    });
  }
  window.KTLAB = { traces: traces, clinics: clinics, predicts: predicts, trace: trace, predict: predict, slots: slots, sort: sort, clinic: clinic, custom: lab, code: code, mark: mark, seg: seg, vars: vars, goals: goals, btn: btn };
})();
