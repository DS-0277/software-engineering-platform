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
 *   HARBOUR.preview(name, { intro, tool: 'helm'|'kustomize', dir, release, files: { path: text }, open: path, goals: [[text, fn(r, files)]], solution: { path: text } })
 *       edit on the left, the real tool answers on the right; r = { text, error, objs }
 *   HARBOUR.deck(name, { intro, cards: [{ topic, q, points: [...], say, trap }] })
 *       interview questions: answer aloud, then tick what you really said; the weak topics at the end
 *   HARBOUR.room(name, { intro, cases: [{ title, start, turns: [{ say, options: [[text, reply, points 0-2]] }], end }] })
 *       a conversation with an interviewer: each answer gets a reaction, then an honest score
 *   HARBOUR.gaps(name, { intro, items: [[chapter, 'I can …', lesson id]] })
 *       rate yourself, and get the list of chapters to repeat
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
    // columns may be given by number or by name
    spec.tabs.forEach(function (x) { x.steps.forEach(function (s) { [0, 1].forEach(function (i) { if (typeof s[i] === 'string') { var k = x.cols.indexOf(s[i]); if (k < 0) throw Error(name + ': no column ' + s[i]); s[i] = k; } }); }); });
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
  function deck(name, spec) {
    deck.all[name] = spec;
    lab(name, function (box) {
      var topics = spec.cards.map(function (c) { return c.topic; }).filter(function (x, i, A) { return A.indexOf(x) === i; }), topic = '', left = [], got = {}, timer = null;
      box.appendChild(el('p', { class: 'hb-intro', html: spec.intro }));
      var tabs = el('div', { class: 'kl-seg' }), body = el('div', { class: 'hb-case' }); box.appendChild(tabs); box.appendChild(body);
      ['All'].concat(topics).forEach(function (x) { tabs.appendChild(el('button', { type: 'button', text: x, onclick: function () { topic = x === 'All' ? '' : x; begin(); } })); });
      function begin() { got = {}; left = spec.cards.filter(function (c) { return !topic || c.topic === topic; }); [].forEach.call(tabs.children, function (b) { b.setAttribute('aria-pressed', String(b.textContent === (topic || 'All'))); }); show(); }
      function show() {
        clearInterval(timer); body.innerHTML = '';
        var total = spec.cards.filter(function (c) { return !topic || c.topic === topic; }).length;
        if (!left.length) return report();
        var c = left[0], secs = 90, clock = el('b', { class: 'hb-time', text: '1:30' });
        body.appendChild(el('p', { class: 'hb-count' }, [el('span', { text: 'Question ' + (total - left.length + 1) + ' of ' + total + ' · ' + c.topic + ' · ' }), clock]));
        body.appendChild(el('p', { class: 'hb-text', text: c.q }));
        var open = el('button', { type: 'button', class: 'btn small run', text: 'I have answered, show the points', onclick: reveal }); body.appendChild(open);
        timer = setInterval(function () { if (!body.isConnected) return clearInterval(timer); if (secs > 0) secs--; clock.textContent = Math.floor(secs / 60) + ':' + ('0' + secs % 60).slice(-2); if (!secs) clock.classList.add('over'); }, 1000);
        function reveal() {
          clearInterval(timer); open.remove();
          var list = el('div', { class: 'hb-ticks' }, c.points.map(function (p) { return el('label', {}, [el('input', { type: 'checkbox' }), el('span', { html: p })]); }));
          body.appendChild(el('p', { class: 'hb-intro', text: 'Tick only what you really said:' })); body.appendChild(list);
          body.appendChild(el('p', { class: 'hb-note', html: '<b>In two sentences: </b>' + c.say })); if (c.trap) body.appendChild(el('p', { class: 'hb-text bad', html: '<b>Careful: </b>' + c.trap }));
          body.appendChild(el('button', { type: 'button', class: 'btn small run', text: left.length > 1 ? 'Next question' : 'See the result', onclick: function () { var n = list.querySelectorAll('input:checked').length, g = got[c.topic] = got[c.topic] || [0, 0]; g[0] += n; g[1] += c.points.length; left.shift(); show(); } }));
        }
      }
      function report() {
        var K = Object.keys(got).sort(function (a, b) { return got[a][0] / got[a][1] - got[b][0] / got[b][1]; });
        body.innerHTML = draw({ bars: K.map(function (k) { var v = got[k][0] / got[k][1]; return [k, got[k][0], got[k][1], got[k][0] + ' of ' + got[k][1], v < 0.5 ? 'bad' : v > 0.79 ? 'good' : '']; }), text: got[K[0]][0] / got[K[0]][1] > 0.79 ? 'Good everywhere. Now say the answers to a real person.' : 'Begin with <b>' + K[0] + '</b>: most was missing there.' });
        body.appendChild(el('button', { type: 'button', class: 'btn small', text: 'Start again', onclick: begin }));
      }
      begin();
    });
  }
  deck.all = {};
  function room(name, spec) {
    room.all[name] = spec;
    lab(name, function (box) {
      var n = 0, tabs = el('div', { class: 'kl-seg' }), body = el('div', { class: 'hb-talk' }); box.appendChild(el('p', { class: 'hb-intro', html: spec.intro })); box.appendChild(tabs); box.appendChild(body);
      spec.cases.forEach(function (c, i) { tabs.appendChild(el('button', { type: 'button', text: c.title, onclick: function () { n = i; begin(); } })); });
      function say(who, html, cls) { var p = el('div', { class: 'hb-say ' + who + (cls ? ' ' + cls : '') }, [el('b', { text: who === 'you' ? 'You' : 'Interviewer' }), el('p', { html: html })]); body.appendChild(p); return p; }
      function begin() {
        var C = spec.cases[n], t = 0, score = 0, miss = []; body.innerHTML = ''; [].forEach.call(tabs.children, function (b, i) { b.setAttribute('aria-pressed', String(i === n)); }); say('they', C.start); turn();
        function turn() {
          if (t >= C.turns.length) { var max = C.turns.length * 2; body.appendChild(el('div', { class: 'hb-text' + (score < max * 0.6 ? ' bad' : ''), html: '<b>' + score + ' of ' + max + ' points.</b> ' + (miss.length ? 'What was missing: ' + miss.join(' ') : 'You thought aloud, looked before acting, and went from the guest inwards.') + '<br><b>What it was:</b> ' + C.end })); body.appendChild(el('button', { type: 'button', class: 'btn small', text: 'Once more', onclick: begin })); return; }
          var T = C.turns[t], ask = el('div', { class: 'hb-ask' }); if (T.say) say('they', T.say);
          T.options.map(function (o, i) { return T.options[(i + t + 1) % T.options.length]; }).forEach(function (o) { ask.appendChild(el('button', { type: 'button', class: 'kl-pick', html: o[0], onclick: function () { ask.remove(); say('you', o[0]); say('they', o[1], ['no', 'half', 'yes'][o[2]]); score += o[2]; if (o[2] < 2 && T.best && miss.indexOf(T.best) < 0) miss.push(T.best); t++; turn(); } })); });
          body.appendChild(ask);
        }
      }
      begin();
    });
  }
  room.all = {};
  function gaps(name, spec) {
    gaps.all[name] = spec;
    lab(name, function (box) {
      var v = spec.items.map(function () { return -1; }), out = el('div', {}), rows = el('div', { class: 'hb-gaps' }); box.appendChild(el('p', { class: 'hb-intro', html: spec.intro }));
      spec.items.forEach(function (it, i) { var seg = el('div', { class: 'kl-seg' }); ['Not yet', 'With help', 'Alone'].forEach(function (x, k) { seg.appendChild(el('button', { type: 'button', text: x, 'aria-pressed': 'false', onclick: function () { v[i] = k; [].forEach.call(seg.children, function (b, j) { b.setAttribute('aria-pressed', String(j === k)); }); show(); } })); }); rows.appendChild(el('div', {}, [el('span', { html: '<b>' + it[0] + '</b> ' + it[1] }), seg])); });
      box.appendChild(rows); box.appendChild(out);
      function show() {
        var done = v.filter(function (x) { return x >= 0; }).length; if (done < 5) { out.innerHTML = '<p class="hb-note">Rate at least five, then your list appears here. (' + done + ' so far)</p>'; return; }
        var L = spec.items.map(function (it, i) { return [v[i], it]; }).filter(function (x) { return x[0] === 0 || x[0] === 1; }).sort(function (a, b) { return a[0] - b[0] || a[1][0] - b[1][0]; });
        out.innerHTML = L.length ? '<p class="hb-intro"><b>Your list, the biggest gaps first:</b></p><ol class="hb-list">' + L.map(function (x) { return '<li class="' + (x[0] ? '' : 'bad') + '"><a href="#/lesson/' + x[1][2] + '">Chapter ' + x[1][0] + '</a> ' + (x[0] ? 'once more without help' : 'again from the beginning') + '</li>'; }).join('') + '</ol>' : '<p class="hb-text">Nothing on the list so far. Off to the exam!</p>';
      }
      show();
    });
  }
  gaps.all = {};
  // the real Helm or Kustomize, on every keystroke
  function build(spec, files) {
    var r = {}, a; try {
      if (spec.tool === 'kustomize') { a = window.OPSTOOLS.call('kustomize.build', { files: files, dir: spec.dir }); r.error = a.error; r.text = a.yaml || ''; }
      else {
        var v = {}; try { v = window.jsyaml.load(files['values.yaml'] || '') || {}; } catch (e) { return { text: '', objs: [], error: 'cannot load values.yaml: ' + e.reason + ' (line ' + (((e.mark || {}).line || 0) + 1) + ')' }; }
        a = window.OPSTOOLS.call('helm.render', { files: files, values: [v], name: spec.release || 'cafe', namespace: 'default', revision: 1 }); r.error = a.error; r.text = (a.files || []).map(function (f) { var t = f.text || f.content || ''; return t.trim() ? '# Source: ' + (f.name || f.path) + '\n' + t.replace(/^\s*---\n/, '').replace(/^\n+|\s+$/g, '') + '\n' : ''; }).filter(Boolean).join('---\n');
      }
      r.objs = []; if (!r.error) try { window.jsyaml.loadAll(r.text, function (o) { if (o) r.objs.push(o); }); } catch (e) { r.error = 'YAML parse error in the result: ' + e.reason + ' (line ' + (((e.mark || {}).line || 0) + 1) + ')'; r.objs = []; }
    } catch (e) { r.error = String(e.message || e); r.objs = []; }
    return r;
  }
  function preview(name, spec) {
    preview.all[name] = spec; spec.build = build;
    lab(name, function (box) {
      if (spec.intro) box.appendChild(el('p', { class: 'hb-intro', html: spec.intro })); var g = spec.goals ? goals(spec.goals.map(function (x) { return x[0]; })) : null;
      var go = el('button', { type: 'button', class: 'btn check', text: '▶ Start the real ' + (spec.tool === 'kustomize' ? 'Kustomize' : 'Helm') }), info = el('span', { class: 'hb-load' }), cover = el('div', { class: 'hb-start' }, [go, info]); box.appendChild(cover);
      go.onclick = function () { go.disabled = true; info.textContent = 'Loading…'; window.OPSTOOLS.ready(function (p) { info.textContent = 'Loading… ' + Math.round(p * 100) + '%'; }).then(start, function (e) { go.disabled = false; info.textContent = 'That did not work: ' + e.message; }); };
      function start() {
        cover.remove(); var files, cur, ed, lz, tabs = el('div', { class: 'hb-tabs' }), pane = el('div', { class: 'hb-ed' }), out = el('pre', { class: 'kl-code hb-res', 'aria-live': 'polite' }), left = el('div', {}, [tabs, pane]), right = el('div', {}, [el('div', { class: 'hb-tabs' }, [el('b', { text: spec.tool === 'kustomize' ? 'kustomize build ' + spec.dir : 'helm template ' + (spec.release || 'cafe') + ' .' })]), out]);
        box.appendChild(el('div', { class: 'hb-two even' }, [left, right])); if (g) box.appendChild(g);
        box.appendChild(el('div', { class: 'hb-row' }, [el('button', { type: 'button', class: 'btn small', text: 'Start again', onclick: function () { reset(spec.files); } }), spec.solution ? el('button', { type: 'button', class: 'btn small', text: 'Show solution', onclick: function () { reset(Object.assign({}, spec.files, spec.solution)); } }) : el('span')]));
        function reset(f) { files = Object.assign({}, f); show(spec.open || Object.keys(files)[0]); render(); }
        function show(p) { cur = p; tabs.innerHTML = ''; Object.keys(files).forEach(function (f) { tabs.appendChild(el('button', { type: 'button', class: 'oc-tab' + (f === p ? ' on' : ''), text: f, onclick: function () { show(f); } })); }); pane.innerHTML = ''; ed = window.createEditor(pane, { value: files[p], lang: 'yaml', minLines: 16, maxLines: 16, label: p, onChange: function (v) { files[p] = v; clearTimeout(lz); lz = setTimeout(render, 250); } }); }
        function render() { var r = build(spec, files); out.classList.toggle('bad', !!r.error); if (r.error) out.textContent = r.error; else out.innerHTML = window.highlightCode(r.text, 'yaml'); (spec.goals || []).forEach(function (x, i) { try { if (x[1](r, files)) g.done(i); } catch (e) { } }); }
        reset(spec.files);
      }
    });
  }
  preview.all = {};
  window.HARBOUR = { dials: dials, steps: steps, pick: pick, preview: preview, deck: deck, room: room, gaps: gaps, graph: graph, each: function (names, s) { var o = {}; names.forEach(function (n, i) { o[n] = typeof s === 'function' ? s(n, i) : Object.assign({}, s); }); return o; } };
})();
