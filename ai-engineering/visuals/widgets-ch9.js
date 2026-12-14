/*
 * AI Engineering course, chapter 9 widgets (Evaluation).
 */
(function () {
  'use strict';
  function animator(host) {
    var run = 0;
    return { start: function () { return ++run; }, alive: function (id) { return id === run && host.isConnected; }, stop: function () { run++; } };
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  /* -------------------------------------------------- 9.1 whack-a-mole */
  reg('prompt-whack', function (host) {
    var CASES = [
      ['My table arrived with a cracked leg', 'damaged'],
      ['Where is my parcel? It is a week late', 'delivery'],
      ['I want my money back for the lamp', 'refund'],
      ['The sofa cover is the wrong colour', 'wrong_item'],
      ['Late delivery AND the mirror is broken', 'damaged'],
      ['Can I return the rug? It is late for my party anyway', 'refund'],
      ['When will my order arrive?', 'delivery'],
      ['You sent me a blue chair, I ordered green', 'wrong_item']
    ];
    var VERSIONS = [
      { name: 'v1: first prompt', note: 'The first prompt passes 5 of 8. A customer reports case 6: a return request labelled delivery because it says "late".',
        f: function (t) { return /crack|broken|damage/i.test(t) ? 'damaged' : /late|parcel|where|arrive/i.test(t) ? 'delivery' : /money back|refund/i.test(t) ? 'refund' : 'other'; } },
      { name: 'v2: quick fix for case 6', note: 'Someone adds "if the customer mentions returning, it is a refund" near the top. Case 6 is fixed, but cases 1 and 5 now break: "arrived" and "late" are matched before "cracked" and "broken". Nobody re-ran the others, so this ships.',
        f: function (t) { return /return|money back|refund/i.test(t) ? 'refund' : /late|parcel|where|arrive/i.test(t) ? 'delivery' : /crack|broken|damage/i.test(t) ? 'damaged' : 'other'; } },
      { name: 'v3: fix with the eval', note: 'With all 8 cases re-run, the fix keeps damage first, adds the return rule, and adds a wrong-item rule. The eval shows exactly what changed against v1: 3 fixed, 0 broken.',
        f: function (t) { return /crack|broken|damage/i.test(t) ? 'damaged' : /return|money back|refund/i.test(t) ? 'refund' : /wrong|ordered|sent me/i.test(t) ? 'wrong_item' : /late|parcel|where|arrive/i.test(t) ? 'delivery' : 'other'; } }
    ];
    var tabs = el('div'), table = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(tabs); host.appendChild(table); host.appendChild(stats); host.appendChild(note);
    SD.tabs(tabs, VERSIONS.map(function (v) { return v.name; }), function (i) {
      var v = VERSIONS[i], prev = i ? VERSIONS[i - 1] : null, pass = 0, fixed = 0, broke = 0;
      var rows = CASES.map(function (c, k) {
        var out = v.f(c[0]), ok = out === c[1], was = prev ? prev.f(c[0]) === c[1] : ok;
        if (ok) pass++;
        if (ok && !was) fixed++;
        if (!ok && was) broke++;
        var tag = ok && !was ? '<b class="ok">fixed</b>' : !ok && was ? '<b class="bad">broke</b>' : '';
        return '<tr class="' + (ok ? 'ok' : 'bad') + '"><td>' + (k + 1) + '</td><td>' + esc(c[0]) + '</td><td><code>' + c[1] + '</code></td><td><code>' + out + '</code></td><td>' + (ok ? '✓' : '✗') + ' ' + tag + '</td></tr>';
      });
      table.innerHTML = '<table class="tbl ai-evtab"><tr><th>#</th><th>Ticket</th><th>Expected</th><th>Output</th><th>Result</th></tr>' + rows.join('') + '</table>';
      SD.stats(stats, [['Passing', pass + ' of 8', pass === 8 ? 'ok' : pass >= 6 ? 'warn' : 'bad'], ['Fixed vs previous', String(fixed), fixed ? 'ok' : ''], ['Broken vs previous', String(broke), broke ? 'bad' : 'ok']]);
      note.innerHTML = v.note;
    });
  });

  /* -------------------------------------------------- 9.2 sample size */
  reg('sample-size', function (host) {
    var cfg = { n: 100, a: 80, b: 83 };
    var ctl = el('div'), chart = el('div', { class: 'ai-ci' }), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(ctl); host.appendChild(chart); host.appendChild(stats); host.appendChild(note);
    SD.slider(ctl, { label: 'Cases in the eval', min: 20, max: 2000, value: cfg.n }, function (v) { cfg.n = v; draw(); });
    SD.slider(ctl, { label: 'Version A pass rate (%)', min: 50, max: 99, value: cfg.a }, function (v) { cfg.a = v; draw(); });
    SD.slider(ctl, { label: 'Version B pass rate (%)', min: 50, max: 99, value: cfg.b }, function (v) { cfg.b = v; draw(); });
    function m(p) { p /= 100; return 196 * Math.sqrt(p * (1 - p) / cfg.n); }
    function row(name, p, cls) {
      var mm = m(p), lo = Math.max(0, p - mm), hi = Math.min(100, p + mm), L = 40, W = 60;
      var x = function (v) { return Math.max(0, Math.min(100, (v - L) / W * 100)); };
      return '<div class="r"><span>' + name + '</span><div class="tr"><div class="band ' + cls + '" style="left:' + x(lo) + '%;width:' + (x(hi) - x(lo)) + '%"></div><div class="pt" style="left:' + x(p) + '%"></div></div><b>' + p + '% ± ' + mm.toFixed(1) + '</b></div>';
    }
    function draw() {
      var ma = m(cfg.a), mb = m(cfg.b), overlap = Math.abs(cfg.a - cfg.b) < ma + mb;
      chart.innerHTML = row('Version A', cfg.a, 'a') + row('Version B', cfg.b, 'b') + '<div class="r axis"><span></span><div class="tr">' + [40, 55, 70, 85, 100].map(function (v) { return '<em style="left:' + (v - 40) / 60 * 100 + '%">' + v + '%</em>'; }).join('') + '</div><b></b></div>';
      SD.stats(stats, [['Cases', String(cfg.n)], ['Margin on A', '±' + ma.toFixed(1) + ' pts'], ['Difference', (cfg.b - cfg.a) + ' pts'], ['Can we tell?', overlap ? 'not clearly' : 'yes', overlap ? 'warn' : 'ok']]);
      note.innerHTML = overlap
        ? 'The bands overlap, so this eval cannot reliably tell the versions apart. Add cases, or compare case by case to see what each version fixed and broke.'
        : 'The bands no longer overlap: with ' + cfg.n + ' cases, a ' + Math.abs(cfg.b - cfg.a) + '-point difference is very unlikely to be noise.';
    }
    draw();
  });

  /* -------------------------------------------------- 9.3 threshold, precision and recall */
  reg('threshold-pr', function (host) {
    var rng = window.AIKIT.rng(11), T = [];
    for (var i = 0; i < 40; i++) { var urgent = i < 10; T.push({ urgent: urgent, s: Math.round((urgent ? 0.45 + rng() * 0.55 : rng() * 0.75) * 100) / 100 }); }
    T.sort(function (a, b) { return b.s - a.s; });
    var th = 60, ctl = el('div'), grid = el('div', { class: 'ai-dots' }), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(ctl); host.appendChild(grid); host.appendChild(stats); host.appendChild(note);
    SD.slider(ctl, { label: 'Flag as urgent when the score is at least (%)', min: 5, max: 95, value: th }, function (v) { th = v; draw(); });
    function draw() {
      var tp = 0, fp = 0, fn = 0;
      grid.innerHTML = T.map(function (t) {
        var flag = t.s * 100 >= th, cls = flag && t.urgent ? 'tp' : flag ? 'fp' : t.urgent ? 'fn' : 'tn';
        if (cls === 'tp') tp++; else if (cls === 'fp') fp++; else if (cls === 'fn') fn++;
        return '<span class="d ' + cls + '" title="score ' + t.s + (t.urgent ? ', really urgent' : ', not urgent') + '">' + Math.round(t.s * 100) + '</span>';
      }).join('') + '<div class="ai-legend"><span class="tp">caught (TP)</span><span class="fp">false alarm (FP)</span><span class="fn">missed (FN)</span><span class="tn">correctly ignored</span></div>';
      var p = tp + fp ? tp / (tp + fp) : 0, r = tp / (tp + fn), f1 = p + r ? 2 * p * r / (p + r) : 0;
      SD.stats(stats, [['Precision', Math.round(p * 100) + '%'], ['Recall', Math.round(r * 100) + '%', r >= 0.9 ? 'ok' : r < 0.6 ? 'bad' : 'warn'], ['F1', f1.toFixed(2)], ['Accuracy', Math.round((40 - fp - fn) / 40 * 100) + '%']]);
      note.innerHTML = '40 tickets, 10 really urgent, sorted by the model\'s urgency score. ' + (r < 0.7 ? 'A high threshold gives few false alarms but <b>misses urgent tickets</b>.' : p < 0.5 ? 'A low threshold catches almost everything but <b>floods the team with false alarms</b>.' : 'A middle threshold balances the two. Choose it from the cost of each mistake.') + ' Notice how accuracy barely moves: it is dominated by the 30 non-urgent tickets.';
    }
    draw();
  });

  /* -------------------------------------------------- 9.4 judge position bias */
  reg('judge-bias', function (host) {
    // 10 pairs: true quality of A and B (1..5). The judge prefers whichever is shown first unless the other is clearly better.
    var P = [[3, 4], [4, 4], [2, 5], [4, 3], [3, 3], [5, 4], [2, 3], [4, 4], [3, 5], [4, 2]];
    function judge(first, second) { return second - first >= 2 ? 'second' : 'first'; }
    var tabs = el('div'), table = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(tabs); host.appendChild(table); host.appendChild(stats); host.appendChild(note);
    var MODES = ['A shown first', 'B shown first', 'Both orders'];
    SD.tabs(tabs, MODES, function (mode) {
      var a = 0, b = 0, t = 0;
      var rows = P.map(function (q, i) {
        var v1 = judge(q[0], q[1]) === 'first' ? 'A' : 'B';
        var v2 = judge(q[1], q[0]) === 'first' ? 'B' : 'A';
        var res = mode === 0 ? v1 : mode === 1 ? v2 : (v1 === v2 ? v1 : 'tie');
        if (res === 'A') a++; else if (res === 'B') b++; else t++;
        var truth = q[0] > q[1] ? 'A' : q[1] > q[0] ? 'B' : 'tie';
        return '<tr class="' + (res === truth ? 'ok' : 'bad') + '"><td>' + (i + 1) + '</td><td>' + q[0] + ' vs ' + q[1] + '</td><td>' + truth + '</td>' + (mode === 2 ? '<td>' + v1 + '</td><td>' + v2 + '</td>' : '') + '<td><b>' + res + '</b></td></tr>';
      });
      table.innerHTML = '<table class="tbl ai-evtab"><tr><th>Pair</th><th>True quality A vs B</th><th>Better</th>' + (mode === 2 ? '<th>A first</th><th>B first</th>' : '') + '<th>Judge says</th></tr>' + rows.join('') + '</table>';
      var right = P.filter(function (q, i) { return table.querySelectorAll('tr')[i + 1].className === 'ok'; }).length;
      SD.stats(stats, [['A wins', String(a)], ['B wins', String(b)], ['Ties', String(t)], ['Matches the truth', right + ' of 10', right >= 8 ? 'ok' : right >= 6 ? 'warn' : 'bad']]);
      note.innerHTML = mode === 0 ? 'Shown first, A wins most pairs, including several where B is better. The verdict says "A is better", but it is mostly the position.'
        : mode === 1 ? 'Swap the order and B wins most pairs. Same answers, same judge: the result flipped because of position bias.'
        : 'Judging both orders and counting a win only when they agree turns position-driven verdicts into ties. What remains are the real, clear differences.';
    });
  });

  /* -------------------------------------------------- 9.5 slice explorer */
  reg('slice-explorer', function (host) {
    var VIEWS = {
      'Overall': [['All tickets', 1000, 89, 89.7]],
      'By language': [['English', 900, 90, 93], ['Irish', 100, 80, 60]],
      'By channel': [['Email', 600, 89, 90], ['Chat', 400, 89, 89.3]],
      'By topic': [['Delivery', 400, 91, 93], ['Refunds', 350, 88, 89], ['Damaged items', 250, 87, 86]]
    };
    var names = Object.keys(VIEWS), tabs = el('div'), bars = el('div', { class: 'ai-bars' }), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(tabs); host.appendChild(bars); host.appendChild(stats); host.appendChild(note);
    SD.tabs(tabs, names, function (i) {
      var rows = VIEWS[names[i]], worst = null;
      bars.innerHTML = rows.map(function (r) {
        var d = r[3] - r[2];
        if (!worst || d < worst[1]) worst = [r[0], d];
        return '<div class="ai-slice"><span>' + r[0] + ' <small>(' + r[1] + ')</small></span><div class="pair"><div class="ai-bar"><div class="track"><div class="fill old" style="width:' + r[2] + '%"></div></div><b>' + r[2] + '%</b></div><div class="ai-bar ' + (d < -3 ? 'bad' : 'pick') + '"><div class="track"><div class="fill" style="width:' + r[3] + '%"></div></div><b>' + r[3] + '%</b></div></div><em class="' + (d < -3 ? 'bad' : d > 0 ? 'ok' : '') + '">' + (d > 0 ? '+' : '') + d.toFixed(1) + '</em></div>';
      }).join('') + '<div class="ai-legend"><span class="old">before (prompt v7)</span><span class="res">after (prompt v8)</span></div>';
      SD.stats(stats, [['Slices', String(rows.length)], ['Biggest change', worst[0] + ' ' + (worst[1] > 0 ? '+' : '') + worst[1].toFixed(1), worst[1] < -3 ? 'bad' : 'ok'], ['Ship v8?', worst[1] < -3 ? 'no' : 'not decided by this view', worst[1] < -3 ? 'bad' : '']]);
      note.innerHTML = i === 0 ? 'Overall, v8 looks slightly better. Check the slices before shipping.'
        : i === 1 ? '<b>Here it is.</b> Irish tickets fell 20 points. With only 100 of 1,000 cases, the drop barely moves the average. The new prompt\'s examples are all in English.'
        : 'No hidden drop in this view. Slices are chosen in advance, so you check all of them, not just the one that tells the story you want.';
    });
  });

  /* -------------------------------------------------- 9.6 eval harness (3D) */
  reg('eval-harness-3d', function (host) {
    var BASE = [];
    for (var i = 0; i < 50; i++) BASE.push([6, 14, 30, 38].indexOf(i) < 0);
    var irish = [3, 11, 19, 27, 35, 43];
    var RUNS = [
      { name: 'main: prompt v7', res: BASE.slice(), msg: 'The main branch sets the baseline: 46 of 50 pass (92%).' },
      { name: 'PR: prompt v8', res: BASE.map(function (p, i) { return irish.indexOf(i) >= 0 ? false : (i === 6 ? true : p); }), msg: 'Prompt v8 fixes one case but breaks the Irish-language cases. The gate compares with the baseline and turns the light red, with the reason and the failing cases.' },
      { name: 'PR: prompt v9', res: BASE.map(function (p, i) { return i === 6 ? true : p; }), msg: 'v9 adds Irish examples back. One more case passes and nothing broke, so the light turns green and the PR can merge.' }
    ];
    var tabs = el('div'), ctl = el('div', { class: 'w-row', style: 'gap:8px;margin:6px 0' });
    host.appendChild(tabs); host.appendChild(ctl);
    var S = scene3d(host, { distance: 17, lookY: 0.2, height: 400, rotY: -0.35, rotX: 0.7, sway: false, hint: 'Drag to turn · 50 cases run one by one; the light is the CI gate' });
    var stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(stats); host.appendChild(note);
    if (!S) return;
    var floor = S.box(18, 0.08, 9, 0xe9d3ad, 0.45); floor.position.set(0, -0.6, 0);
    var cubes = [];
    for (var k = 0; k < 50; k++) {
      var c = S.box(0.62, 0.62, 0.62, 0xd8c8ae);
      c.position.set(-6.6 + (k % 10) * 1.05, -0.2, -2.4 + Math.floor(k / 10) * 1.05);
      cubes.push(c);
    }
    S.label('50 golden cases', [-1.9, 0.9, -3.4], 'ai-pt');
    var post = S.box(0.3, 2.4, 0.3, 0x8a6a44); post.position.set(6.4, 0.5, 0);
    var light = S.sphere(0.7, 0xb8a98f); light.position.set(6.4, 2.2, 0);
    var lab = S.label('CI gate', [6.4, 3.4, 0], 'ai-pt');
    var anim = animator(host), cur = 0;
    function count(res, n) { var p = 0; for (var i = 0; i < n; i++) if (res[i]) p++; return p; }
    function setStats(n, res, state, tone) {
      var p = count(res, n), b = count(BASE, n);
      var broke = 0, fixed = 0;
      for (var i = 0; i < n; i++) { if (BASE[i] && !res[i]) broke++; if (!BASE[i] && res[i]) fixed++; }
      SD.stats(stats, [['Cases run', n + ' / 50'], ['Passing', p + (n ? ' (' + Math.round(p / n * 100) + '%)' : '')], ['Fixed / broken vs main', fixed + ' / ' + broke, broke ? 'bad' : fixed ? 'ok' : ''], ['Gate', state, tone]]);
    }
    function reset() { anim.stop(); cubes.forEach(function (c) { c.material.color.setHex(0xd8c8ae); c.position.y = -0.2; }); light.material.color.setHex(0xb8a98f); setStats(0, RUNS[cur].res, 'waiting'); note.innerHTML = 'Press <b>Run evals</b>.'; }
    async function go() {
      reset();
      var id = anim.start(), res = RUNS[cur].res;
      light.material.color.setHex(0xe0a526);
      for (var i = 0; i < 50; i++) {
        cubes[i].position.y = 0.1;
        await wait(55);
        if (!anim.alive(id)) return;
        cubes[i].position.y = -0.2;
        var changed = cur > 0 && res[i] !== BASE[i];
        cubes[i].material.color.setHex(res[i] ? (changed ? 0x7ed957 : 0x4caf7a) : (changed ? 0xb4231f : 0xd9534f));
        if (changed) cubes[i].position.y = 0.15;
        setStats(i + 1, res, 'running', 'warn');
      }
      var rate = count(res, 50) * 2, broke = 0;
      for (var j = 0; j < 50; j++) if (BASE[j] && !res[j]) broke++;
      var ok = cur === 0 || (92 - rate <= 2 && broke <= 1);
      light.material.color.setHex(ok ? 0x4caf7a : 0xd9534f);
      setStats(50, res, ok ? 'pass' : 'fail', ok ? 'ok' : 'bad');
      note.innerHTML = RUNS[cur].msg + (cur === 1 ? '<br><code>FAIL: rate ' + rate + '% (baseline 92%, max drop 2); slice "irish" 0 of 6 (was 6 of 6)</code>' : cur === 2 ? '<br><code>PASS: rate ' + rate + '% (baseline 92%); 1 fixed, 0 broken</code>' : '');
    }
    ctl.appendChild(el('button', { type: 'button', class: 'btn small primary', text: '▶ Run evals', onclick: go }));
    SD.tabs(tabs, RUNS.map(function (r) { return r.name; }), function (i) { cur = i; reset(); });
  });
})();
