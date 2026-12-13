/*
 * Software Architecture course, chapter 2 widgets.
 */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  function svgEl(tag, attrs, text) {
    var n = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (text != null) n.textContent = text;
    return n;
  }

  /* -------------------------------------------------- 2.1 the ISO 25010 wheel */
  reg('quality-wheel', function (host) {
    var Q = [
      ['Functional suitability', '#64748b', 'completeness, correctness, appropriateness', 'Does it do the right things, correctly?', 'Invoices always add up to the right total.'],
      ['Performance efficiency', '#2563eb', 'time behaviour, resource utilisation, capacity', 'How fast must it be, for how many users, with how much hardware?', 'Search answers within 300 ms at 2,000 searches per second.'],
      ['Compatibility', '#0891b2', 'co-existence, interoperability', 'Which other systems must it share data or a machine with?', 'Orders are sent to the warehouse system in its format.'],
      ['Interaction capability', '#7c3aed', 'learnability, operability, user error protection, user engagement, inclusivity, user assistance, self-descriptiveness', 'Who uses it, and how easy must it be for them, including people with disabilities?', 'A new cashier learns the till in 10 minutes.'],
      ['Reliability', '#059669', 'faultlessness, availability, fault tolerance, recoverability', 'What happens when parts fail, and how much downtime or data loss is acceptable?', 'Up 99.9% of the month; no confirmed order is ever lost.'],
      ['Security', '#dc2626', 'confidentiality, integrity, non-repudiation, accountability, authenticity, resistance', 'What must be kept secret, who may do what, and what must be provable later?', 'Every refund records who approved it.'],
      ['Maintainability', '#d97706', 'modularity, reusability, analysability, modifiability, testability', 'How often and how fast must it change, and by whom?', 'A tax change touches one module and ships the same day.'],
      ['Flexibility', '#be185d', 'adaptability, installability, replaceability, scalability', 'Where will it need to grow, move or swap parts?', 'From 1,000 to 100,000 users by adding servers.'],
      ['Safety', '#4b5563', 'operational constraint, risk identification, fail-safe, hazard warning, safe integration', 'Can a failure hurt people or property?', 'A medicine pump stops safely if its software crashes.']
    ];
    var W = 420, cx = 210, cy = 210, R = 190, r0 = 62;
    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + W, class: 'aw-svg', role: 'img', 'aria-label': 'ISO 25010 quality characteristics' });
    svg.style.maxWidth = '420px';
    var panel = el('div', { class: 'aw-panel' });
    var slices = [];
    Q.forEach(function (q, i) {
      var a0 = (i / Q.length) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / Q.length) * Math.PI * 2 - Math.PI / 2;
      function pt(r, a) { return (cx + r * Math.cos(a)).toFixed(1) + ' ' + (cy + r * Math.sin(a)).toFixed(1); }
      var d = 'M' + pt(r0, a0) + ' L' + pt(R, a0) + ' A' + R + ' ' + R + ' 0 0 1 ' + pt(R, a1) + ' L' + pt(r0, a1) + ' A' + r0 + ' ' + r0 + ' 0 0 0 ' + pt(r0, a0) + 'Z';
      var p = svgEl('path', { d: d, fill: q[1], opacity: 0.8, stroke: '#fff', 'stroke-width': 3, tabindex: 0, role: 'button', 'aria-label': q[0], style: 'cursor:pointer' });
      var am = (a0 + a1) / 2, tr = (R + r0) / 2;
      var words = q[0].split(' ');
      var t = svgEl('text', { x: cx + tr * Math.cos(am), y: cy + tr * Math.sin(am) - (words.length - 1) * 7, 'text-anchor': 'middle', fill: '#fff', 'font-size': 12.5, 'font-weight': 700, 'pointer-events': 'none' });
      words.forEach(function (w, k) { t.appendChild(svgEl('tspan', { x: cx + tr * Math.cos(am), dy: k ? 14 : 0 }, w)); });
      p.addEventListener('click', function () { pick(i); });
      p.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(i); } });
      svg.appendChild(p); svg.appendChild(t);
      slices.push(p);
    });
    svg.appendChild(svgEl('text', { x: cx, y: cy - 4, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: '#1d2233' }, 'ISO/IEC'));
    svg.appendChild(svgEl('text', { x: cx, y: cy + 14, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: '#1d2233' }, '25010'));
    host.appendChild(el('div', { class: 'aw-flex' }, [el('div', null, [svg]), panel]));
    function pick(i) {
      slices.forEach(function (s, k) { s.setAttribute('opacity', k === i ? 1 : 0.55); });
      var q = Q[i];
      panel.innerHTML = '<h4 style="color:' + q[1] + '">' + q[0] + '</h4><p><b>Sub-characteristics:</b> ' + q[2] + '</p><p><b>Ask your stakeholders:</b> ' + q[3] + '</p><p><b>Example requirement:</b> ' + q[4] + '</p>';
    }
    pick(1);
  });

  /* -------------------------------------------------- 2.2 load vs throughput and latency, from the simulator */
  reg('load-curve', function (host) {
    var DK = window.DK;
    var reps = 2;
    var row = el('div', { class: 'aw-row' });
    var input = el('input', { type: 'range', min: 1, max: 4, step: 1, value: reps, class: 'dk-range', 'aria-label': 'Web app replicas' });
    var lab = el('b', { text: '2' });
    row.appendChild(el('span', { text: 'Web app replicas (about 50 req/s each)' }));
    row.appendChild(input);
    row.appendChild(lab);
    host.appendChild(row);
    var chart = el('div');
    host.appendChild(chart);
    var note = el('p', { class: 'w-note' });
    host.appendChild(note);
    function draw() {
      var d = { nodes: [{ id: 'u', type: 'client' }, { id: 'lb', type: 'lb' }, { id: 'w', type: 'service', props: { replicas: reps } }, { id: 'db', type: 'db' }], edges: [{ from: 'u', to: 'lb' }, { from: 'lb', to: 'w' }, { from: 'w', to: 'db' }] };
      var pts = [];
      for (var rps = 10; rps <= 260; rps += 10) {
        var r = DK.simulate(d, { rps: rps, seconds: 10, seed: 5 });
        pts.push({ rps: rps, tp: r.throughput, p99: Math.min(1500, r.p99), err: r.errorRate });
      }
      var W = 640, H = 276, L = 50, B = 36, T = 30, Rr = 54;
      function x(v) { return L + (v / 260) * (W - L - Rr); }
      function yT(v) { return H - B - (v / 260) * (H - B - T); }
      function yL(v) { return H - B - (v / 1500) * (H - B - T); }
      var s = '<svg class="aw-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Throughput and p99 latency as traffic grows">';
      for (var g = 0; g <= 260; g += 50) s += '<line x1="' + x(g) + '" y1="' + T + '" x2="' + x(g) + '" y2="' + (H - B) + '" stroke="#eef0f8"/><text x="' + x(g) + '" y="' + (H - B + 16) + '" text-anchor="middle" font-size="11" fill="#61697f">' + g + '</text>';
      s += '<text x="' + ((L + W - Rr) / 2) + '" y="' + (H - 4) + '" text-anchor="middle" font-size="12" fill="#61697f">traffic sent (requests per second)</text>';
      s += '<text x="12" y="14" font-size="11" fill="#4f46e5">handled/s</text><text x="' + (W - 6) + '" y="14" text-anchor="end" font-size="11" fill="#dc2626">p99 ms</text>';
      [0, 500, 1000, 1500].forEach(function (v) { s += '<text x="' + (W - Rr + 6) + '" y="' + (yL(v) + 4) + '" font-size="10" fill="#dc2626">' + v + '</text>'; });
      [0, 100, 200].forEach(function (v) { s += '<text x="' + (L - 6) + '" y="' + (yT(v) + 4) + '" text-anchor="end" font-size="10" fill="#4f46e5">' + v + '</text>'; });
      var cap = reps * 50;
      s += '<line x1="' + x(cap) + '" y1="' + T + '" x2="' + x(cap) + '" y2="' + (H - B) + '" stroke="#f59e0b" stroke-dasharray="5 4" stroke-width="2"/><text x="' + (x(cap) + 4) + '" y="' + (T + 14) + '" font-size="11" fill="#b45309">capacity ≈ ' + cap + '</text>';
      s += '<polyline fill="none" stroke="#4f46e5" stroke-width="3" points="' + pts.map(function (p) { return x(p.rps) + ',' + yT(p.tp); }).join(' ') + '"/>';
      s += '<polyline fill="none" stroke="#dc2626" stroke-width="3" points="' + pts.map(function (p) { return x(p.rps) + ',' + yL(p.p99); }).join(' ') + '"/>';
      s += '</svg>';
      chart.innerHTML = s;
      note.textContent = 'Blue: requests handled per second. Red: p99 latency. Below about ' + cap + ' requests per second both look calm; near it, latency shoots up and throughput stops growing, because requests start queueing and then timing out.';
    }
    input.addEventListener('input', function () { reps = +input.value; lab.textContent = String(reps); draw(); });
    draw();
  });

  /* -------------------------------------------------- 2.2 traffic lab (3D) */
  reg('operational-lab', function (host) {
    window.DK.lab(host, {
      design: {
        nodes: [
          { id: 'users', type: 'client', x: 20, y: 150 }, { id: 'lb', type: 'lb', x: 240, y: 150 },
          { id: 'web', type: 'service', x: 460, y: 150, label: 'Web app', props: { replicas: 2 } }, { id: 'db', type: 'db', x: 700, y: 150 }
        ],
        edges: [{ from: 'users', to: 'lb' }, { from: 'lb', to: 'web' }, { from: 'web', to: 'db' }]
      },
      rps: 40, rpsMax: 160, height: 360
    });
  });

  /* -------------------------------------------------- 2.2 availability calculator */
  reg('nines-calc', function (host) {
    var DK = window.DK;
    var parts = [{ name: 'Load balancer', a: 0.9999, n: 1 }, { name: 'Web app', a: 0.999, n: 1 }, { name: 'Database', a: 0.9995, n: 1 }];
    var CHOICES = [0.99, 0.995, 0.999, 0.9995, 0.9999];
    var list = el('div');
    var out = el('div', { class: 'aw-panel' });
    host.appendChild(el('p', { class: 'w-note', text: 'Each row is a part every request needs, in a row. Give a part extra copies (side by side) and watch the whole path improve.' }));
    host.appendChild(list);
    host.appendChild(el('div', { class: 'w-row' }, [el('button', { type: 'button', class: 'btn small', text: '+ Add a part to the chain', onclick: function () { parts.push({ name: 'Another service', a: 0.999, n: 1 }); draw(); } })]));
    host.appendChild(out);
    function pct(a) { return (a * 100).toFixed(a > 0.9999 ? 4 : 3).replace(/0+$/, '').replace(/\.$/, '') + '%'; }
    function draw() {
      list.innerHTML = '';
      parts.forEach(function (p, i) {
        var sel = el('select', { class: 'w-select', 'aria-label': p.name + ' availability' });
        CHOICES.forEach(function (c) { var o = el('option', { value: c, text: pct(c) }); if (c === p.a) o.selected = true; sel.appendChild(o); });
        sel.addEventListener('change', function () { p.a = +sel.value; draw(); });
        var n = el('select', { class: 'w-select', 'aria-label': p.name + ' copies' });
        [1, 2, 3].forEach(function (k) { var o = el('option', { value: k, text: k === 1 ? '1 copy' : k + ' copies' }); if (k === p.n) o.selected = true; n.appendChild(o); });
        n.addEventListener('change', function () { p.n = +n.value; draw(); });
        var eff = DK.parallel(p.a, p.n);
        list.appendChild(el('div', { class: 'w-row' }, [
          el('b', { text: p.name, style: 'min-width:140px' }), sel, n,
          el('span', { class: 'w-note', text: '→ ' + pct(eff) }),
          parts.length > 1 ? el('button', { type: 'button', class: 'btn small', text: '✕', 'aria-label': 'Remove ' + p.name, onclick: function () { parts.splice(i, 1); draw(); } }) : null
        ]));
      });
      var total = DK.serial(parts.map(function (p) { return DK.parallel(p.a, p.n); }));
      out.innerHTML = '<div class="aw-big">' + pct(total) + '</div><p>The whole path is down about <b>' + DK.downtime(total) + ' per year</b>, or about <b>' + Math.round((1 - total) * 43830) + ' minutes per month</b>.</p>' +
        '<p class="w-note">Parts in a row multiply, so the chain is weaker than its weakest part. Copies side by side only help if they fail independently (different machines, power and network).</p>';
    }
    draw();
  });

  /* -------------------------------------------------- 2.3 cost of change over time */
  reg('change-cost', function (host) {
    var effort = 0.2;
    var row = el('div', { class: 'aw-row' });
    var input = el('input', { type: 'range', min: 0, max: 0.4, step: 0.05, value: effort, class: 'dk-range', 'aria-label': 'Time spent on structure and tests' });
    var lab = el('b');
    row.appendChild(el('span', { text: 'Your team: time on structure and tests' }));
    row.appendChild(input);
    row.appendChild(lab);
    host.appendChild(row);
    var chart = el('div');
    var note = el('p', { class: 'w-note' });
    host.appendChild(chart);
    host.appendChild(note);
    function run(e) {
      var mess = 0, out = [], total = 0;
      for (var m = 0; m < 36; m++) {
        var f = 10 * (1 - e) / (1 + mess * 0.09);
        mess += f * Math.max(0, 0.07 - e * 0.2);
        total += f;
        out.push({ f: f, total: total });
      }
      return out;
    }
    function draw() {
      lab.textContent = Math.round(effort * 100) + '%';
      var a = run(0), b = run(effort);
      var W = 640, H = 250, L = 40, B = 34, T = 26, R = 40;
      function x(i) { return L + (i / 35) * (W - L - R); }
      function y(v) { return H - B - (v / 10) * (H - B - T); }
      var s = '<svg class="aw-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Features delivered per month over three years">';
      [0, 12, 24, 35].forEach(function (i) { s += '<text x="' + x(i) + '" y="' + (H - B + 16) + '" text-anchor="middle" font-size="11" fill="#61697f">' + (i === 35 ? 'month 36' : 'month ' + (i + 1)) + '</text>'; });
      [0, 5, 10].forEach(function (v) { s += '<line x1="' + L + '" y1="' + y(v) + '" x2="' + (W - R) + '" y2="' + y(v) + '" stroke="#eef0f8"/><text x="' + (L - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end" font-size="10" fill="#61697f">' + v + '</text>'; });
      s += '<polyline fill="none" stroke="#dc2626" stroke-width="3" points="' + a.map(function (p, i) { return x(i) + ',' + y(p.f); }).join(' ') + '"/>';
      s += '<polyline fill="none" stroke="#10b981" stroke-width="3" points="' + b.map(function (p, i) { return x(i) + ',' + y(p.f); }).join(' ') + '"/>';
      var ya = y(a[35].f), yb = y(b[35].f);
      if (Math.abs(ya - yb) < 16) { if (ya >= yb) { ya = yb + 16; } else { yb = ya + 16; } }
      var aBelow = ya >= yb;
      s += '<text x="' + (W - R) + '" y="' + (aBelow ? ya + 16 : ya - 6) + '" text-anchor="end" font-size="12" fill="#dc2626" font-weight="700">Team A: no structure</text>';
      s += '<text x="' + (W - R) + '" y="' + (aBelow ? yb - 6 : yb + 16) + '" text-anchor="end" font-size="12" fill="#059669" font-weight="700">Your team</text>';
      s += '<text x="6" y="14" font-size="11" fill="#61697f">features per month</text></svg>';
      chart.innerHTML = s;
      var cross = -1;
      for (var i = 0; i < 36; i++) if (b[i].total >= a[i].total) { cross = i; break; }
      note.textContent = 'After 3 years: Team A shipped ' + Math.round(a[35].total) + ' features, your team ' + Math.round(b[35].total) + '. ' +
        (effort === 0 ? 'Same approach as Team A.' : cross > 0 ? 'Your team is behind at first, catches up in total around month ' + (cross + 1) + ', and by month 36 ships ' + Math.round((b[35].f / a[35].f - 1) * 100) + '% more per month.' :
          b[35].total < a[35].total ? 'Too much time on structure for this product: you never catch up. Balance matters.' : 'Your team is ahead the whole time.');
    }
    input.addEventListener('input', function () { effort = +input.value; draw(); });
    draw();
  });

  /* -------------------------------------------------- 2.4 find the clues in a brief */
  reg('brief-highlighter', function (host) {
    var PARTS = [
      ['ExamFlow runs online exams for universities. '],
      ['Up to 20,000 students start an exam at exactly 9:00', 'Elasticity / scalability: a big spike at a known time.'],
      [', and '],
      ['an answer must never be lost, even if a server fails', 'Reliability: fault tolerance and recoverability.'],
      ['. Students log in '],
      ['with their own university\'s account', 'Interoperability: it must work with each university\'s login system.'],
      ['. The interface uses '],
      ['a friendly blue colour scheme', null],
      ['. '],
      ['Lecturers want new question types every term', 'Maintainability / extensibility: frequent, safe change.'],
      [', and '],
      ['grades are personal data covered by privacy law', 'Security and compliance: confidentiality and auditability.'],
      ['. We hope to '],
      ['sign up 50 more universities next year', 'Scalability: steady growth in users and data.'],
      ['. The team likes '],
      ['writing code on Fridays', null],
      ['.']
    ];
    var brief = el('div', { class: 'aw-brief' });
    var info = el('div', { class: 'aw-panel', html: '<p class="w-note">Click each phrase that hints at a quality attribute.</p>' });
    var score = el('div', { class: 'w-msg' });
    var clues = PARTS.filter(function (p) { return p.length === 2 && p[1]; }).length;
    var found = 0;
    var spans = [];
    PARTS.forEach(function (p) {
      if (p.length === 1) { brief.appendChild(document.createTextNode(p[0])); return; }
      var s = el('span', { class: 'ph', tabindex: 0, role: 'button', text: p[0] });
      function hit() {
        if (s.classList.contains('found')) return;
        if (p[1]) { s.classList.add('found'); found++; info.innerHTML = '<p><b>“' + esc(p[0]) + '”</b> → ' + esc(p[1]) + '</p>'; }
        else info.innerHTML = '<p><b>“' + esc(p[0]) + '”</b> → not really a clue: it does not shape the architecture.</p>';
        score.textContent = 'Clues found: ' + found + ' of ' + clues;
        score.className = 'w-msg' + (found === clues ? ' ok' : '');
        if (found === clues) score.textContent += '. You found them all!';
      }
      s.addEventListener('click', hit);
      s.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(); } });
      spans.push({ s: s, p: p });
      brief.appendChild(s);
    });
    host.appendChild(brief);
    host.appendChild(score);
    host.appendChild(info);
    host.appendChild(el('div', { class: 'w-row' }, [
      el('button', { type: 'button', class: 'btn small', text: 'Show the ones I missed', onclick: function () {
        spans.forEach(function (x) { if (x.p[1] && !x.s.classList.contains('found')) x.s.classList.add('miss'); });
      } }),
      resetBtn(function () { found = 0; spans.forEach(function (x) { x.s.classList.remove('found', 'miss'); }); score.textContent = ''; info.innerHTML = '<p class="w-note">Click each phrase that hints at a quality attribute.</p>'; })
    ]));
  });

  /* -------------------------------------------------- 2.5 fitness functions in a pipeline */
  reg('fitness-pipeline', function (host) {
    var STAGES = ['Compile', 'Unit tests', 'Fitness functions', 'Deploy'];
    var COMMITS = [
      { who: 'Amira', msg: 'Add gift card balance to checkout', fails: null },
      { who: 'Ben', msg: 'Quick fix: read stock straight from the database in the web page', fails: 'web/checkout.js imports database/stock.js.\nRule: the web layer must go through the service layer, so stock rules live in one place (see decision record 012).' },
      { who: 'Ben', msg: 'Use StockService instead of the database', fails: null }
    ];
    var c = 0, s = -1;
    var row = el('div', { class: 'w-stage' });
    var stageEls = STAGES.map(function (n) { var e = el('span', { class: 'st', text: n }); row.appendChild(e); return e; });
    var head = el('div', { class: 'w-label' });
    var log = el('div', { class: 'aw-log' });
    var next = el('button', { type: 'button', class: 'btn small primary', text: 'Next step →' });
    host.appendChild(head);
    host.appendChild(row);
    host.appendChild(log);
    host.appendChild(el('div', { class: 'w-row' }, [next, resetBtn(function () { c = 0; s = -1; log.innerHTML = ''; show(); })]));
    function show() {
      var cm = COMMITS[c];
      head.textContent = 'Commit ' + (c + 1) + ' of ' + COMMITS.length + ' by ' + cm.who + ': "' + cm.msg + '"';
      stageEls.forEach(function (e, i) {
        e.style.background = i < s || (i === s && !(cm.fails && i === 2)) ? '#e4f6ee' : i === s ? '#fdeceb' : '#fff';
        e.style.borderColor = i < s || (i === s && !(cm.fails && i === 2)) ? '#1aa174' : i === s ? '#e0584c' : '#c9cdf0';
        e.style.color = i <= s ? '#1d2233' : '';
      });
      next.disabled = c === COMMITS.length - 1 && (s === 3 || (cm.fails && s === 2));
    }
    next.addEventListener('click', function () {
      var cm = COMMITS[c];
      var stopped = cm.fails && s === 2;
      if (s === 3 || stopped) { c++; s = -1; log.innerHTML += '\n'; show(); return; }
      s++;
      var line = el('span');
      if (s === 2 && cm.fails) { line.className = 'bad'; line.textContent = '✕ Fitness functions FAILED\n' + cm.fails + '\nThe build stops here. Nothing is deployed.\n'; }
      else { line.className = 'ok'; line.textContent = '✓ ' + STAGES[s] + (s === 3 ? ': released to production\n' : ' passed\n'); }
      log.appendChild(line);
      show();
    });
    show();
  });

  /* -------------------------------------------------- 2.6 the trade-off board */
  reg('tradeoff-board', function (host) {
    var C = [
      ['cache', 'Caching', 0, 3, ['none', 'a little', 'a lot', 'everything']],
      ['copies', 'Copies / regions', 1, 4, ['1 server', '2 servers', '2 data centres', '3 regions']],
      ['services', 'Number of services', 0, 3, ['1 program', '3 services', '10 services', '40 services']],
      ['security', 'Security checks', 1, 3, ['few', 'normal', 'strict', 'maximum']],
      ['consistency', 'Strict consistency', 1, 3, ['relaxed', 'mostly', 'strict', 'always exact']],
      ['tests', 'Automated tests', 1, 3, ['none', 'some', 'good', 'thorough']]
    ];
    var v = { cache: 1, copies: 1, services: 0, security: 1, consistency: 1, tests: 1 };
    C.forEach(function (c) {
      var out = el('b');
      var input = el('input', { type: 'range', min: c[2], max: c[3], step: 1, value: v[c[0]], class: 'dk-range', 'aria-label': c[1] });
      function txt() { out.textContent = c[4][v[c[0]] - c[2]]; }
      input.addEventListener('input', function () { v[c[0]] = +input.value; txt(); draw(); });
      txt();
      host.appendChild(el('div', { class: 'aw-row' }, [el('span', { text: c[1] }), input, out]));
    });
    var chart = el('div');
    var note = el('p', { class: 'w-note' });
    host.appendChild(chart);
    host.appendChild(note);
    var AX = ['Performance', 'Availability', 'Freshness', 'Simplicity', 'Low cost', 'Security', 'Deployability'];
    function clamp(x) { return Math.max(0.5, Math.min(5, x)); }
    function scores() {
      return [
        clamp(2 + v.cache * 1 - v.security * 0.35 - v.consistency * 0.4 - v.services * 0.25 + (v.copies >= 3 ? 0.4 : 0)),
        clamp(0.8 + v.copies * 1.0 - v.consistency * 0.3 + v.tests * 0.2),
        clamp(4.5 - v.cache * 0.9 + v.consistency * 0.4),
        clamp(5 - v.cache * 0.35 - (v.copies - 1) * 0.6 - v.services * 0.9 - v.security * 0.2),
        clamp(5 - v.cache * 0.2 - (v.copies - 1) * 0.9 - v.services * 0.5 - v.security * 0.15 + (v.cache >= 1 ? 0.2 : 0)),
        clamp(1.2 + v.security * 1.2 - v.services * 0.2 + v.tests * 0.15),
        clamp(1 + v.tests * 0.9 + v.services * 0.6 - (v.consistency >= 3 ? 0.4 : 0))
      ];
    }
    function draw() {
      var sc = scores(), W = 360, cx = 180, cy = 175, R = 125;
      var s = '<svg class="aw-svg" viewBox="0 0 ' + W + ' 350" style="max-width:420px" role="img" aria-label="Quality radar">';
      [1, 2, 3, 4, 5].forEach(function (k) {
        s += '<polygon fill="none" stroke="#e3e6f5" points="' + AX.map(function (a, i) { var ang = i / AX.length * Math.PI * 2 - Math.PI / 2; return (cx + R * k / 5 * Math.cos(ang)) + ',' + (cy + R * k / 5 * Math.sin(ang)); }).join(' ') + '"/>';
      });
      AX.forEach(function (a, i) {
        var ang = i / AX.length * Math.PI * 2 - Math.PI / 2;
        s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + R * Math.cos(ang)) + '" y2="' + (cy + R * Math.sin(ang)) + '" stroke="#e3e6f5"/>';
        s += '<text x="' + (cx + (R + 22) * Math.cos(ang)) + '" y="' + (cy + (R + 22) * Math.sin(ang) + 4) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#1d2233">' + a + '</text>';
      });
      s += '<polygon fill="rgba(79,70,229,.25)" stroke="#4f46e5" stroke-width="2.5" points="' + sc.map(function (val, i) { var ang = i / AX.length * Math.PI * 2 - Math.PI / 2; return (cx + R * val / 5 * Math.cos(ang)) + ',' + (cy + R * val / 5 * Math.sin(ang)); }).join(' ') + '"/>';
      s += '</svg>';
      chart.innerHTML = s;
      var best = AX[sc.indexOf(Math.max.apply(null, sc))], worst = AX[sc.indexOf(Math.min.apply(null, sc))];
      note.textContent = 'Strongest now: ' + best + '. Weakest: ' + worst + '. Try to get every corner to the edge: you cannot. Every shape is a trade-off.';
    }
    draw();
  });
})();
