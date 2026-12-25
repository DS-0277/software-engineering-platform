/*
 * HARBOUR: small helpers for the DevOps course's own visuals.
 *
 *   HARBOUR.dials(name, { intro, controls: [{ id, label, options: [...], value } or { id, label, min, max, step, value, unit }],
 *                         run: function (v) → { bars, lines, cards, table, text, note, bad }, goals: [[text, fn(v, r)]], presets: [[label, {..}]] })
 *       settings on the left, what they cause on the right
 *         bars:  [[label, value, max, shown text, 'bad'|'good'|'']]     lines: { series: [[name, [numbers], colour]], unit, mark: [value, label], x: 'label' }
 *         cards: [[title, text, 'bad'|'good'|'']]                       table: [[...], ...] (first row = head)
 *   HARBOUR.steps(name, { tabs: [{ tab, intro, cols: ['Browser', 'Proxy', ...], steps: [[from, to, text, note, 'bad'|'']] }] })
 *       messages between parts, one at a time
 *   HARBOUR.pick(name, { intro, items: [{ title, code, lang, q, options: [[text, why, right]] }] })
 *       a case to judge: look, choose, learn why
 *   HARBOUR.each(names, state)       the same change for several actors of a 3D scene
 */
(function () {
  'use strict';
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function lab(name, build) { window.reg(name, function (host) { host.classList.add('kl-host'); var box = el('div', { class: 'kl hb' }); host.appendChild(box); build(box); }); }
  function goals(list) { var ol = el('ol', { class: 'kl-goals' }, list.map(function (g) { return el('li', { html: g }); })); ol.done = function (i) { ol.children[i].classList.add('done'); }; return ol; }
  var COL = ['#1f7a74', '#b8521f', '#6d4a8c', '#8f6207', '#2f6690'];
  function graph(L) {
    var W = 460, H = 150, all = []; L.series.forEach(function (s) { all = all.concat(s[1]); }); if (L.mark) all.push(L.mark[0]);
    var hi = Math.max.apply(null, all.concat(L.max || 0)) || 1, n = L.series[0][1].length, Y = function (v) { return H - v / hi * (H - 14); };
    return '<div class="hb-graph"><svg viewBox="0 0 ' + W + ' ' + (H + 4) + '" preserveAspectRatio="none" role="img" aria-label="' + esc(L.series.map(function (s) { return s[0]; }).join(', ')) + '">' +
      [0.25, 0.5, 0.75, 1].map(function (f) { return '<line x1="0" x2="' + W + '" y1="' + Y(hi * f) + '" y2="' + Y(hi * f) + '" stroke="#c9b48f" stroke-width="1" vector-effect="non-scaling-stroke"/>'; }).join('') +
      (L.mark ? '<line x1="0" x2="' + W + '" y1="' + Y(L.mark[0]) + '" y2="' + Y(L.mark[0]) + '" stroke="#a83422" stroke-width="2" stroke-dasharray="6 5" vector-effect="non-scaling-stroke"/>' : '') +
      L.series.map(function (s, i) { return '<polyline fill="none" stroke="' + (s[2] || COL[i]) + '" stroke-width="3" vector-effect="non-scaling-stroke" points="' + s[1].map(function (v, k) { return (k / Math.max(1, n - 1) * W).toFixed(1) + ',' + Y(v).toFixed(1); }).join(' ') + '"/>'; }).join('') + '</svg>' +
      '<p class="hb-key">' + L.series.map(function (s, i) { return '<span><i style="background:' + (s[2] || COL[i]) + '"></i>' + esc(s[0]) + '</span>'; }).join('') + (L.mark ? '<span><i style="background:#a83422"></i>' + esc(L.mark[1]) + '</span>' : '') + '<span class="top">top of the graph: ' + (Math.round(hi * 100) / 100) + (L.unit || '') + (L.x ? ', left to right: ' + L.x : '') + '</span></p></div>';
  }
  function draw(r) {
    return (r.text ? '<p class="hb-text' + (r.bad ? ' bad' : '') + '">' + r.text + '</p>' : '') +
      (r.lines ? [].concat(r.lines).map(graph).join('') : '') +
      (r.bars ? '<div class="hb-bars">' + r.bars.map(function (b) { return '<div class="' + (b[4] || '') + '"><span>' + b[0] + '</span><span class="tr"><i style="width:' + Math.max(1, Math.min(100, b[1] / (b[2] || 1) * 100)) + '%"></i></span><b>' + (b[3] === undefined ? b[1] : b[3]) + '</b></div>'; }).join('') + '</div>' : '') +
      (r.cards ? '<div class="hb-cards">' + r.cards.map(function (c) { return '<div class="' + (c[2] || '') + '"><b>' + c[0] + '</b><p>' + c[1] + '</p></div>'; }).join('') + '</div>' : '') +
      (r.table ? '<div class="hb-scroll"><table>' + r.table.map(function (row, i) { return '<tr>' + row.map(function (x) { return (i ? '<td>' : '<th>') + x + (i ? '</td>' : '</th>'); }).join('') + '</tr>'; }).join('') + '</table></div>' : '') +
      (r.note ? '<p class="hb-note">' + r.note + '</p>' : '');
  }
  function dials(name, spec) {
    dials.all[name] = spec;
    lab(name, function (box) {
      var v = {}, set = {}, left = el('div', { class: 'hb-dials' }), right = el('div', { class: 'hb-out', 'aria-live': 'polite' });
      spec.controls.forEach(function (c) {
        v[c.id] = c.value !== undefined ? c.value : c.options ? (c.options[0].map ? c.options[0][0] : c.options[0]) : c.min;
        var show = el('b'), inp;
        if (c.options) { inp = el('select', { 'aria-label': c.label }); c.options.forEach(function (o) { var p = o.map ? o : [o, o]; inp.appendChild(el('option', { value: String(p[0]), text: String(p[1]) })); }); }
        else inp = el('input', { type: 'range', min: c.min, max: c.max, step: c.step || 1, 'aria-label': c.label });
        set[c.id] = function () { inp.value = String(v[c.id]); show.textContent = c.options ? '' : (c.fmt ? c.fmt(v[c.id]) : v[c.id] + (c.unit || '')); };
        inp.addEventListener('input', function () { var x = inp.value; if (c.options) c.options.forEach(function (o) { var k = o.map ? o[0] : o; if (String(k) === x) x = k; }); else x = +x; v[c.id] = x; set[c.id](); run(); });
        left.appendChild(el('label', { class: 'hb-dial' }, [el('span', {}, [document.createTextNode(c.label + ' '), show]), inp])); set[c.id]();
      });
      if (spec.presets) left.appendChild(el('div', { class: 'kl-row' }, spec.presets.map(function (p) { return el('button', { type: 'button', class: 'btn small', text: p[0], onclick: function () { Object.assign(v, p[1]); Object.keys(set).forEach(function (k) { set[k](); }); run(); } }); })));
      var g = spec.goals && goals(spec.goals.map(function (x) { return x[0]; }));
      if (spec.intro) box.appendChild(el('p', { class: 'hb-intro', html: spec.intro }));
      box.appendChild(el('div', { class: 'hb-two' }, [el('div', { class: 'hb-side' }, [left, g]), right]));
      var ready = false;
      function run() { var r = spec.run(v); right.innerHTML = draw(r); if (g && ready) spec.goals.forEach(function (x, i) { if (x[1](v, r)) g.done(i); }); ready = true; }
      run();
    });
  }
  dials.all = {};
  function steps(name, spec) {
    steps.all[name] = spec;
    lab(name, function (box) {
      var t = 0, n = 0, tabs = el('div', { class: 'kl-seg' }), body = el('div', { class: 'hb-seq' });
      if (spec.tabs.length > 1) { spec.tabs.forEach(function (x, i) { tabs.appendChild(el('button', { type: 'button', text: x.tab, onclick: function () { t = i; n = 0; show(); } })); }); box.appendChild(tabs); }
      box.appendChild(body);
      function show() {
        var S = spec.tabs[t], k = S.cols.length; [].forEach.call(tabs.children, function (b, i) { b.setAttribute('aria-pressed', String(i === t)); });
        body.innerHTML = (S.intro ? '<p class="hb-intro">' + S.intro + '</p>' : '') + '<div class="hb-lanes" style="--n:' + k + '">' + S.cols.map(function (c) { return '<b>' + c + '</b>'; }).join('') + '</div>' +
          S.steps.slice(0, n + 1).map(function (s, i) { var a = Math.min(s[0], s[1]), b = Math.max(s[0], s[1]), same = a === b; return '<div class="hb-msg' + (i === n ? ' on' : '') + (s[4] ? ' ' + s[4] : '') + '" style="--n:' + k + '"><span class="' + (same ? 'self' : s[1] > s[0] ? 'r' : 'l') + '" style="grid-column:' + (a + 1) + '/' + (b + 2) + '"><em>' + esc(s[2]) + '</em></span></div>'; }).join('') +
          '<p class="hb-note">' + S.steps[n][3] + '</p>';
        var L = S.steps.length; body.appendChild(el('div', { class: 'kl-row' }, [el('button', { type: 'button', class: 'btn small', text: '← Back', disabled: n === 0 ? '' : null, onclick: function () { n--; show(); } }), el('button', { type: 'button', class: 'btn small run', text: n + 1 < L ? 'Next →' : 'Start again', onclick: function () { n = n + 1 < L ? n + 1 : 0; show(); } }), el('span', { class: 'hb-count', text: 'Step ' + (n + 1) + ' of ' + L })]));
        var bk = body.querySelector('.kl-row button'); bk.disabled = n === 0;
      }
      show();
    });
  }
  steps.all = {};
  function pick(name, spec) {
    pick.all[name] = spec;
    lab(name, function (box) {
      var n = 0, score = 0, body = el('div', { class: 'hb-case' }); if (spec.intro) box.appendChild(el('p', { class: 'hb-intro', html: spec.intro })); box.appendChild(body);
      function show() {
        body.innerHTML = '';
        if (n >= spec.items.length) { body.appendChild(el('p', { class: 'hb-text', html: '<b>' + score + ' of ' + spec.items.length + '</b> right at the first try.' })); body.appendChild(el('button', { type: 'button', class: 'btn small', text: 'Start again', onclick: function () { n = score = 0; show(); } })); return; }
        var c = spec.items[n], tried = 0, why = el('p', { class: 'hb-note' }), next = el('button', { type: 'button', class: 'btn small run', text: n + 1 < spec.items.length ? 'Next case →' : 'See the score', onclick: function () { n++; show(); } }); why.hidden = next.hidden = true;
        var left = c.code ? el('pre', { class: 'kl-code', html: window.highlightCode(c.code, c.lang || 'console') }) : null, ask = el('div', { class: 'hb-ask' }, [el('b', { html: c.q })]);
        var order = c.options.map(function (_, i) { return (i + n * 2 + 1) % c.options.length; });
        order.forEach(function (i) { var o = c.options[i]; ask.appendChild(el('button', { type: 'button', class: 'kl-pick', html: o[0], onclick: function () { if (!next.hidden) return; tried++; this.classList.add(o[2] ? 'good' : 'wrong'); why.hidden = false; why.innerHTML = '<b>' + (o[2] ? 'Yes. ' : 'Not that. ') + '</b>' + o[1]; if (o[2]) { if (tried === 1) score++; next.hidden = false; } } })); });
        ask.appendChild(why); ask.appendChild(next);
        body.appendChild(el('p', { class: 'hb-count', text: 'Case ' + (n + 1) + ' of ' + spec.items.length + (c.title ? ': ' + c.title : '') })); body.appendChild(left ? el('div', { class: 'hb-two even' }, [left, ask]) : ask);
      }
      show();
    });
  }
  pick.all = {};
  window.HARBOUR = { dials: dials, steps: steps, pick: pick, graph: graph, each: function (names, s) { var o = {}; names.forEach(function (n, i) { o[n] = typeof s === 'function' ? s(n, i) : Object.assign({}, s); }); return o; } };
})();
