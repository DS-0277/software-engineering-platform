/*
 * System Design course, chapter 8 widgets (Observability and Operations).
 */
(function () {
  'use strict';
  var C = { orange: 0xfb923c, teal: 0x2dd4bf, pink: 0xf472b6, amber: 0xfbbf24, blue: 0x60a5fa, green: 0x4ade80, violet: 0xa78bfa, red: 0xf87171, sky: 0x38bdf8, lime: 0xa3e635 };

  /* -------------------------------------------------- 8.1 one incident, three signals (2D) */
  reg('signals-incident', function (host) {
    var box = el('div'), note = el('div', { class: 'ww-panel' });
    SD.tabs(host, ['📈 Metrics', '🧭 Trace', '📜 Logs'], function (i) { draw(i); });
    host.appendChild(box); host.appendChild(note);
    function draw(i) {
      if (i === 0) {
        var ok = [], err = [];
        for (var t = 0; t <= 60; t++) { var bad = t >= 32 && t < 47; ok.push([t, bad ? 2.1 + 0.4 * Math.sin(t) : 0.2 + 0.08 * Math.sin(t * 1.7)]); err.push([t, bad ? 1900 + 300 * Math.sin(t / 2) : 210 + 20 * Math.sin(t)]); }
        box.innerHTML = SD.chart({ w: 640, h: 200, xmax: 60, ymax: 3, xticks: [0, 15, 30, 45, 60], yticks: [0, 1, 2, 3], xfmt: function (x) { return '14:' + (x < 10 ? '0' : '') + x; }, yfmt: function (y) { return y + '%'; }, ylabel: 'Checkout errors',
          series: [{ pts: ok, color: '#c2453a', width: 3, label: 'error rate' }], marks: [{ x: 32, color: '#c8611f', label: 'deploy of inventory v41' }], label: 'Checkout error rate' }) +
          SD.chart({ w: 640, h: 170, xmax: 60, ymax: 3000, xticks: [0, 15, 30, 45, 60], yticks: [0, 1000, 2000, 3000], xfmt: function (x) { return '14:' + (x < 10 ? '0' : '') + x; }, yfmt: function (y) { return y + ' ms'; }, ylabel: 'p99',
          series: [{ pts: err, color: '#8b6bbf', width: 3, label: 'p99 latency' }], label: 'Checkout p99 latency' });
        note.innerHTML = '<b>Metrics</b> tell you <i>that</i> something is wrong, how big, and since when: errors jumped from 0.2% to 2% at 14:32, right after a deploy, and p99 rose to about 2 s. They do not say which request or why.';
      } else if (i === 1) {
        var spans = [['checkout-api POST /checkout', 0, 2050, '#c8611f', 0], ['pricing-api GET /price', 40, 110, '#3f7fb8', 1], ['inventory-api POST /reserve', 160, 1880, '#c2453a', 1], ['inventory-db UPDATE stock', 180, 1840, '#c2453a', 2], ['payments-api (not reached)', 2040, 2050, '#b9a98c', 1]];
        var W = 640, scale = (W - 230) / 2100, s = '<svg viewBox="0 0 ' + W + ' 190" style="width:100%;max-width:' + W + 'px;display:block;margin:6px auto;background:#fbf0dc;border:1.5px solid #dfc39a;border-radius:12px">';
        spans.forEach(function (sp, k) {
          var y = 18 + k * 32;
          s += '<text x="' + (10 + sp[4] * 14) + '" y="' + (y + 14) + '" style="font:600 12px var(--mono);fill:#3b2a1a">' + esc(sp[0]) + '</text>';
          s += '<rect x="' + (220 + sp[1] * scale) + '" y="' + y + '" width="' + Math.max(3, (sp[2] - sp[1]) * scale) + '" height="20" rx="5" fill="' + sp[3] + '"/>';
          s += '<text x="' + (224 + sp[2] * scale) + '" y="' + (y + 14) + '" style="font:11px var(--mono);fill:#7c5a33">' + (sp[2] - sp[1]) + ' ms</text>';
        });
        s += '</svg>';
        box.innerHTML = s;
        note.innerHTML = 'A <b>trace</b> of one failing checkout shows <i>where</i>: the time and the error are inside <b>inventory-api</b>, waiting on an UPDATE in its database for 1.8 s. Payments was never called.';
      } else {
        var lines = [
          ['14:32:07.114', 'info', 'inventory-api', '{"event":"deploy","version":"v41"}'],
          ['14:33:12.881', 'error', 'inventory-api', '{"event":"reserve_failed","order":"8812","trace":"a91f…","sku":"LAMP-2","error":"lock wait timeout","waited_ms":1800}'],
          ['14:33:12.902', 'warn', 'checkout-api', '{"event":"checkout_failed","order":"8812","trace":"a91f…","step":"reserve"}'],
          ['14:33:13.015', 'error', 'inventory-api', '{"event":"reserve_failed","order":"8813","trace":"c22b…","sku":"LAMP-2","error":"lock wait timeout"}'],
          ['14:33:13.240', 'info', 'inventory-api', '{"event":"reserve_ok","order":"8814","trace":"d07e…","sku":"MUG-9","ms":12}']
        ];
        box.innerHTML = '<div class="ww-panel" style="font:12.5px/1.6 var(--mono);overflow:auto">' + lines.map(function (l) {
          var c = l[1] === 'error' ? '#c2453a' : l[1] === 'warn' ? '#c8811f' : '#3f9a5a';
          return '<div style="white-space:nowrap"><span style="color:#7c5a33">' + l[0] + '</span> <b style="color:' + c + '">' + l[1].toUpperCase() + '</b> <span style="color:#3f7fb8">' + l[2] + '</span> ' + esc(l[3]) + '</div>';
        }).join('') + '</div>';
        note.innerHTML = '<b>Logs</b> give the <i>exact</i> story: since v41, reserving stock for one popular SKU (LAMP-2) waits on a database lock and times out; other SKUs work. The trace id joins these lines to the trace.';
      }
    }
  });

  /* -------------------------------------------------- 8.2 a trace builds (3D) */
  reg('trace-story', function (host) {
    var A = ['user', 'gw', 'api', 'price', 'stock', 'db', 'pay'];
    function wf(rows) {
      var s = '<div style="margin-top:8px;font:12px var(--mono)">';
      rows.forEach(function (r) {
        s += '<div style="display:grid;grid-template-columns:150px 1fr;gap:8px;align-items:center;margin:3px 0"><span style="padding-left:' + r[4] * 10 + 'px">' + r[0] + '</span><div style="position:relative;height:14px;background:#efdcbc;border-radius:6px"><i style="position:absolute;left:' + r[1] + '%;width:' + Math.max(1.5, r[2]) + '%;top:0;bottom:0;border-radius:6px;background:' + r[3] + '"></i></div></div>';
      });
      return s + '</div>';
    }
    var G = ['gateway', 0, 100, '#c8611f', 0], AP = ['checkout-api', 2, 96, '#e08a3c', 1], PR = ['pricing', 4, 8, '#3f7fb8', 2], ST = ['inventory', 13, 70, '#c2453a', 2], DB = ['inventory-db', 15, 66, '#c2453a', 3], PY = ['payments', 84, 12, '#3f9a5a', 2];
    DK.story(host, {
      layout: 'screen', height: 360,
      nodes: {
        user: { label: 'Browser', kind: 'box', x: -10, z: 0, color: C.sky, scale: 0.6 },
        gw: { label: 'Gateway', kind: 'lb', x: -6.6, z: 0, color: C.violet },
        api: { label: 'Checkout API', x: -2.6, z: 0, color: C.orange, scale: 0.8 },
        price: { label: 'Pricing', x: 2, z: -3.2, color: C.blue, scale: 0.6 },
        stock: { label: 'Inventory', x: 2, z: 0, color: C.red, scale: 0.6 },
        db: { label: 'Inventory DB', kind: 'db', x: 6, z: 0, color: C.pink, scale: 0.7 },
        pay: { label: 'Payments', x: 2, z: 3.2, color: C.green, scale: 0.6 }
      },
      links: [['user', 'gw'], ['gw', 'api'], ['api', 'price'], ['api', 'stock'], ['stock', 'db'], ['api', 'pay']],
      stats: [{ id: 'trace', label: 'Trace id', icon: '🧵' }, { id: 'spans', label: 'Spans', icon: '📊' }, { id: 'total', label: 'Total', icon: '⏱' }],
      steps: [
        { title: 'Root span at the edge', tag: 'SPAN 1', show: A, links: [0, 1], state: { gw: 'new' }, badges: { gw: 'trace a91f… starts' },
          flows: [{ path: ['user', 'gw'], rate: 1 }],
          stats: { trace: 'a91f…', spans: '1', total: '…' },
          html: '<p>The gateway sees no trace header, so it creates a trace id and the root span, and adds a <code>traceparent</code> header to the call it makes.</p>' + wf([G]) },
        { title: 'Context travels along', tag: 'SPAN 2-3', show: A, links: [1, 2], state: { api: 'new', price: 'pass' }, badges: { api: 'child of gateway', price: '80 ms' },
          flows: [{ path: ['gw', 'api', 'price'], rate: 1, reply: true }],
          stats: { trace: 'a91f…', spans: '3', total: '…' },
          html: '<p>Checkout reads the header, creates its own span as a child, and passes the context on to pricing. Pricing answers in 80 ms.</p>' + wf([G, AP, PR]) },
        { title: 'The slow part appears', tag: 'SPAN 4-5', show: A, links: [3, 4], state: { stock: 'hot', db: 'hot' }, badges: { stock: '1,450 ms', db: 'UPDATE: 1,380 ms (lock wait)' },
          flows: [{ path: ['api', 'stock', 'db'], kind: 'fail', rate: 0.6, reply: true }],
          stats: { trace: 'a91f…', spans: '5', total: '…' },
          html: '<p>Inventory\'s span is long, and its child database span explains it: the UPDATE waits on a lock. The waterfall makes the culprit obvious.</p>' + wf([G, AP, PR, ST, DB]) },
        { title: 'The whole trace', tag: 'DONE', show: A, links: [0, 1, 2, 3, 4, 5], state: { stock: 'bad', db: 'bad', pay: 'pass' }, badges: { pay: '240 ms', stock: '70% of the time', db: 'lock wait', api: '' },
          flows: [{ path: ['api', 'pay'], rate: 0.8, reply: true }, { path: ['gw', 'user'], rate: 0.8 }],
          stats: { trace: 'a91f…', spans: '6', total: ['2,050 ms', 'bad'] },
          html: '<p>Payments is quick. Of 2,050 ms, inventory accounts for about 70%. Note also that pricing and inventory ran one after the other: they are independent and could run in parallel.</p>' + wf([G, AP, PR, ST, DB, PY]) }
      ]
    });
  });

  /* -------------------------------------------------- 8.3 burn-rate alert tuning (2D) */
  reg('burn-chart', function (host) {
    var v = { thr: 14, win: 60, inc: 0 }, stats = el('div'), box = el('div'), SLO = 0.999, BUDGET = 1 - SLO;
    SD.tabs(host, ['Big outage', 'Slow leak', 'Short blip'], function (i) { v.inc = i; draw(); });
    host.appendChild(stats); host.appendChild(box);
    SD.slider(host, { label: 'Page when burn rate is above', min: 1, max: 30, step: 0.5, value: v.thr, fmt: function (x) { return x + '×'; } }, function (x) { v.thr = x; draw(); });
    SD.slider(host, { label: 'Averaged over the last', min: 5, max: 360, step: 5, value: v.win, fmt: function (x) { return x >= 60 ? (x / 60).toFixed(x % 60 ? 1 : 0) + ' h' : x + ' min'; } }, function (x) { v.win = x; draw(); });
    function errRate(m) {   // m = minute over 24 h
      if (v.inc === 0) return m >= 600 && m < 720 ? 0.05 : 0.0004;
      if (v.inc === 1) return m >= 300 ? 0.004 : 0.0004;
      return m >= 600 && m < 604 ? 0.08 : 0.0004;
    }
    function draw() {
      var burn = [], budgetLeft = [], spent = 0, pageAt = null;
      var hist = [];
      for (var m = 0; m < 1440; m++) {
        var e = errRate(m); hist.push(e);
        spent += e / BUDGET / (30 * 1440);
        var from = Math.max(0, m - v.win + 1), sum = 0; for (var k = from; k <= m; k++) sum += hist[k];
        var br = sum / (m - from + 1) / BUDGET;
        if (m % 5 === 0) { burn.push([m / 60, Math.min(br, 60)]); budgetLeft.push([m / 60, Math.max(0, 100 - spent * 100)]); }
        if (pageAt == null && br > v.thr) pageAt = m;
      }
      var start = v.inc === 0 ? 600 : v.inc === 1 ? 300 : 600;
      box.innerHTML = SD.chart({ w: 660, h: 230, xmin: 0, xmax: 24, ymin: 0, ymax: 60, xticks: [0, 6, 12, 18, 24], yticks: [0, 15, 30, 45, 60], xfmt: function (x) { return x + ':00'; }, yfmt: function (y) { return y + '×'; }, xlabel: 'Time of day', ylabel: 'Burn rate',
        series: [{ pts: burn, color: '#c2453a', width: 3, label: 'burn rate' }], hlines: [{ y: v.thr, color: '#c8611f', label: 'page threshold' }], marks: pageAt != null ? [{ x: pageAt / 60, color: '#3b2a1a', label: '📟 page' }] : [], label: 'Error budget burn rate' });
      var delay = pageAt == null ? null : pageAt - start;
      var verdict, tone;
      if (v.inc === 2) { verdict = pageAt == null ? 'quiet (good: a 4-minute blip is not worth waking anyone)' : 'paged for a blip (noise)'; tone = pageAt == null ? 'ok' : 'bad'; }
      else if (pageAt == null) { verdict = v.inc === 1 ? 'never paged (a ticket rule should catch slow leaks)' : 'missed the outage!'; tone = v.inc === 1 ? 'warn' : 'bad'; }
      else if (delay > 60) { verdict = 'paged ' + delay + ' min late'; tone = 'warn'; }
      else { verdict = 'paged after ' + delay + ' min'; tone = 'ok'; }
      SD.stats(stats, [['SLO', '99.9% / 30 days'], ['Budget spent today', Math.round(spent * 100) + '%', spent > 0.5 ? 'bad' : spent > 0.1 ? 'warn' : 'ok'], ['Alert', verdict, tone]]);
    }
    draw();
  });

  /* -------------------------------------------------- 8.4 canary release (3D) */
  reg('canary-story', function (host) {
    var A = ['users', 'lb', 'old1', 'old2', 'old3', 'new1', 'judge'];
    DK.story(host, {
      layout: 'screen', height: 380,
      zones: { v1: { label: 'Current version', x: 2.4, z: -1.9, w: 4.2, d: 7.6, color: C.teal }, v2: { label: 'Canary', x: 2.4, z: 4, w: 4.2, d: 4, color: C.amber } },
      nodes: {
        users: { label: 'Users', kind: 'crowd', x: -9, z: 0, scale: 0.45 },
        lb: { label: 'Traffic split', kind: 'lb', x: -4.6, z: 0, color: C.violet },
        old1: { label: 'Instance 1', x: 2.4, z: -3.6, color: C.teal, scale: 0.6 },
        old2: { label: 'Instance 2', x: 2.4, z: -1.4, color: C.teal, scale: 0.6 },
        old3: { label: 'Instance 3', x: 2.4, z: 0.8, color: C.teal, scale: 0.6 },
        new1: { label: 'Instance 4', x: 2.4, z: 4.4, color: C.amber, scale: 0.6 },
        judge: { label: 'Canary analysis', kind: 'chip', x: 7.4, z: 1.4, color: C.pink, scale: 1.1 }
      },
      links: [['users', 'lb'], ['lb', 'old1'], ['lb', 'old2'], ['lb', 'old3'], ['lb', 'new1'], ['old2', 'judge', 'async'], ['new1', 'judge', 'async']],
      stats: [{ id: 'split', label: 'Traffic to v42', icon: '🔀' }, { id: 'err', label: 'Errors v41 / v42', icon: '❌' }, { id: 'p99', label: 'p99 v41 / v42', icon: '⏱' }, { id: 'dec', label: 'Decision', icon: '⚖️' }],
      steps: [
        { title: 'Deploy v42 beside v41', tag: '0%', show: A, zones: ['v1', 'v2'], links: [0, 1, 2, 3], state: { new1: 'new' }, badges: { new1: 'v42: no traffic yet' },
          flows: [{ path: ['users', 'lb', 'old1'], rate: 0.6, reply: true }, { path: ['users', 'lb', 'old2'], rate: 0.6, reply: true }, { path: ['users', 'lb', 'old3'], rate: 0.6, reply: true }],
          stats: { split: '0%', err: '0.2% / –', p99: '310 / –', dec: 'start' },
          html: '<p>The new version is deployed but receives no user traffic yet. Health checks pass.</p>' },
        { title: '1% to the canary', tag: '1%', show: A, zones: ['v1', 'v2'], links: [0, 1, 2, 3, 4, 5, 6], state: { judge: 'check' }, badges: { new1: 'v42: 1% of users', judge: 'compare 30 min' },
          flows: [{ path: ['users', 'lb', 'old2'], rate: 1.2, reply: true }, { path: ['users', 'lb', 'new1'], rate: 0.2, reply: true }, { path: ['new1', 'judge'], kind: 'evt', rate: 0.4 }, { path: ['old2', 'judge'], kind: 'evt', rate: 0.4 }],
          stats: { split: '1%', err: ['0.2% / 0.2%', 'ok'], p99: ['310 / 320 ms', 'ok'], dec: ['promote', 'ok'] },
          html: '<p>1% of users reach v42. An automated judge compares its error rate and latency with v41 over the same period. All similar: promote.</p>' },
        { title: '10%: something is off', tag: '10%', show: A, zones: ['v1', 'v2'], links: [0, 1, 2, 3, 4, 5, 6], state: { new1: 'hot', judge: 'bad' }, badges: { new1: 'v42: gift cards fail', judge: 'errors 4× baseline' },
          flows: [{ path: ['users', 'lb', 'old2'], rate: 1, reply: true }, { path: ['users', 'lb', 'new1'], kind: 'fail', rate: 0.6 }, { path: ['new1', 'judge'], kind: 'evt', rate: 0.6 }],
          stats: { split: '10%', err: ['0.2% / 0.8%', 'bad'], p99: ['310 / 330 ms', 'ok'], dec: ['roll back', 'bad'] },
          html: '<p>At 10%, enough traffic reaches v42 to hit a rare path: gift-card checkouts fail. The canary error rate is 4× the baseline for 5 minutes: the rule fires.</p>' },
        { title: 'Automatic rollback', tag: 'ROLLBACK', show: A, zones: ['v1', 'v2'], links: [0, 1, 2, 3], state: { new1: 'down' }, badges: { new1: 'v42: no traffic', lb: '100% → v41' },
          flows: [{ path: ['users', 'lb', 'old1'], rate: 0.6, reply: true }, { path: ['users', 'lb', 'old2'], rate: 0.6, reply: true }, { path: ['users', 'lb', 'old3'], rate: 0.6, reply: true }],
          stats: { split: '0%', err: ['0.2% / –', 'ok'], p99: '310 / –', dec: 'rolled back in 40 s' },
          html: '<p>Traffic returns to v41 within a minute. Only 10% of users for a few minutes saw the bug, and only on gift-card orders. The team fixes it in v43 and tries again.</p>' },
        { title: 'v43 goes all the way', tag: '100%', show: ['users', 'lb', 'new1', 'old1', 'old2', 'old3'], zones: [], links: [0, 1, 2, 3, 4], state: { new1: 'pass', old1: 'pass', old2: 'pass', old3: 'pass' }, badges: { new1: 'v43', old1: 'v43', old2: 'v43', old3: 'v43' },
          flows: [{ path: ['users', 'lb', 'old1'], rate: 0.6, reply: true }, { path: ['users', 'lb', 'old2'], rate: 0.6, reply: true }, { path: ['users', 'lb', 'new1'], rate: 0.6, reply: true }],
          stats: { split: '100%', err: ['0.2%', 'ok'], p99: ['300 ms', 'ok'], dec: ['done', 'ok'] },
          html: '<p>v43 passes 1%, 10% and 50% and replaces every instance. Most releases look like this: boring, automatic and safe.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 8.5 capacity planner (2D) */
  reg('capacity-planner', function (host) {
    var v = { peak: 4000, growth: 8, cap: 9000, head: 70, lead: 3 }, stats = el('div'), box = el('div');
    host.appendChild(stats); host.appendChild(box);
    SD.slider(host, { label: 'Current peak (req/s)', min: 1000, max: 8000, step: 250, value: v.peak, fmt: SD.fmt }, function (x) { v.peak = x; draw(); });
    SD.slider(host, { label: 'Growth per month', min: 0, max: 25, step: 1, value: v.growth, fmt: function (x) { return x + '%'; } }, function (x) { v.growth = x; draw(); });
    SD.slider(host, { label: 'Measured capacity (req/s)', min: 4000, max: 30000, step: 500, value: v.cap, fmt: SD.fmt }, function (x) { v.cap = x; draw(); });
    SD.slider(host, { label: 'Plan to stay under', min: 50, max: 100, step: 5, value: v.head, fmt: function (x) { return x + '% of capacity'; } }, function (x) { v.head = x; draw(); });
    SD.slider(host, { label: 'Lead time to add capacity', min: 0, max: 9, step: 1, value: v.lead, fmt: function (x) { return x + ' months'; } }, function (x) { v.lead = x; draw(); });
    function draw() {
      var line = v.cap * v.head / 100, pts = [], cross = null;
      for (var m = 0; m <= 24; m += 0.25) {
        var d = v.peak * Math.pow(1 + v.growth / 100, m) * (1 + 0.12 * Math.max(0, Math.sin((m - 8) / 12 * Math.PI * 2)));   // a seasonal bump
        pts.push([m, d]);
        if (cross == null && d > line) cross = m;
      }
      var ymax = Math.max(v.cap * 1.15, 10000);
      var marks = [];
      if (cross != null) { marks.push({ x: cross, color: '#c2453a', label: 'cross ' + v.head + '%' }); if (cross - v.lead >= 0) marks.push({ x: cross - v.lead, color: '#3f9a5a', label: 'start work', row: 1 }); }
      box.innerHTML = SD.chart({ w: 660, h: 240, xmin: 0, xmax: 24, ymin: 0, ymax: ymax, xticks: [0, 6, 12, 18, 24], xfmt: function (x) { return 'm' + x; }, yfmt: SD.fmt, xlabel: 'Months from now', ylabel: 'Peak req/s',
        series: [{ pts: pts, color: '#c8611f', width: 3, label: 'forecast peak' }], hlines: [{ y: v.cap, color: '#c2453a', label: 'capacity' }, { y: line, color: '#c8811f', label: v.head + '% line' }], marks: marks, label: 'Demand forecast against capacity' });
      var startIn = cross == null ? null : cross - v.lead;
      SD.stats(stats, [['Cross ' + v.head + '% in', cross == null ? 'over 2 years' : cross.toFixed(1) + ' months', cross == null ? 'ok' : cross < 3 ? 'bad' : 'warn'], ['Start work', startIn == null ? 'no rush' : startIn <= 0 ? 'NOW (already late)' : 'in ' + startIn.toFixed(1) + ' months', startIn == null ? 'ok' : startIn <= 0 ? 'bad' : startIn < 2 ? 'warn' : 'ok'], ['Utilisation today', Math.round(v.peak / v.cap * 100) + '%']]);
    }
    draw();
  });

  /* -------------------------------------------------- 8.6 cost dashboard (2D) */
  reg('cost-dashboard', function (host) {
    var v = { inst: 12, commit: false, cdn: false, tier: false, logs: 30, zones: true };
    var stats = el('div'), bars = el('div', { class: 'ww-panel' }), opts = el('div', { class: 'ww-choices', style: 'margin:6px 0' });
    host.appendChild(opts); host.appendChild(stats); host.appendChild(bars);
    SD.slider(host, { label: 'API instances (8 needed at peak)', min: 4, max: 16, step: 1, value: v.inst }, function (x) { v.inst = x; draw(); });
    SD.slider(host, { label: 'Log retention', min: 7, max: 365, step: 1, value: v.logs, fmt: function (x) { return x + ' days'; } }, function (x) { v.logs = x; draw(); });
    var LAB = { commit: 'Commit for the baseline', cdn: 'Serve images via CDN', tier: 'Cold tier for old files', zones: 'Spread across 3 zones' };
    Object.keys(LAB).forEach(function (k) { opts.appendChild(el('button', { type: 'button', class: 'ww-choice', 'data-k': k, onclick: function () { v[k] = !v[k]; draw(); } })); });
    function draw() {
      opts.querySelectorAll('button').forEach(function (b) { var k = b.getAttribute('data-k'); b.classList.toggle('on', v[k]); b.textContent = (v[k] ? '✓ ' : '') + LAB[k]; });
      var compute = v.inst * 300 * (v.commit ? 0.65 : 1);
      var storage = 4200 * (v.tier ? 0.55 : 1);
      var egress = 5200 * (v.cdn ? 0.35 : 1) + (v.cdn ? 900 : 0) + (v.zones ? 700 : 0);
      var db = 2600;
      var logs = 400 + v.logs * 22;
      var total = compute + storage + egress + db + logs;
      var orders = 900000, unit = total / orders * 100;
      var ok = v.inst >= 8, spread = v.zones;
      var rows = [['Compute', compute, '#c8611f'], ['Database', db, '#8b6bbf'], ['Data transfer', egress, '#3f7fb8'], ['Storage', storage, '#2a9d8f'], ['Logs and metrics', logs, '#d99a2b']];
      var max = Math.max.apply(null, rows.map(function (r) { return r[1]; }));
      bars.innerHTML = rows.map(function (r) { return '<div class="ww-bar"><span><b>' + r[0] + '</b></span><div><i style="width:' + Math.round(r[1] / max * 100) + '%;background:' + r[2] + '"></i></div><b>$' + SD.fmt(r[1]) + '</b></div>'; }).join('');
      SD.stats(stats, [['Monthly bill', '$' + SD.fmt(total), total < 15000 ? 'ok' : total < 20000 ? 'warn' : 'bad'], ['Per order', unit.toFixed(2) + '¢'], ['Peak SLO', ok ? 'met' : 'BROKEN: too few instances', ok ? 'ok' : 'bad'], ['Zone failure', spread ? 'survives' : 'outage', spread ? 'ok' : 'bad']]);
    }
    draw();
  });
})();
