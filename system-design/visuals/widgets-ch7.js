/*
 * System Design course, chapter 7 widgets (Reliability and Resilience).
 */
(function () {
  'use strict';
  var C = { orange: 0xfb923c, teal: 0x2dd4bf, pink: 0xf472b6, amber: 0xfbbf24, blue: 0x60a5fa, green: 0x4ade80, violet: 0xa78bfa, red: 0xf87171, sky: 0x38bdf8, lime: 0xa3e635 };

  /* -------------------------------------------------- 7.1 cascading failure (3D) */
  reg('cascade-story', function (host) {
    var A = ['users', 'web', 'cart', 'prod', 'recs', 'pay', 'db'];
    DK.story(host, {
      layout: 'screen', height: 400,
      nodes: {
        users: { label: 'Shoppers', kind: 'crowd', x: -9.2, z: 0, scale: 0.45 },
        web: { label: 'Web tier (shared pool)', x: -5.6, z: 0, color: C.orange, scale: 0.95 },
        prod: { label: 'Product pages', x: -0.6, z: -3, color: C.sky, scale: 0.7 },
        cart: { label: 'Checkout', x: -0.6, z: 3, color: C.teal, scale: 0.7 },
        recs: { label: 'Recommendations', x: 4.4, z: -3, color: C.violet, scale: 0.7 },
        pay: { label: 'Payments', x: 4.4, z: 3, color: C.green, scale: 0.7 },
        db: { label: 'Recs DB', kind: 'db', x: 8, z: -3, color: C.pink, scale: 0.8 }
      },
      links: [['users', 'web'], ['web', 'prod'], ['web', 'cart'], ['prod', 'recs'], ['cart', 'pay'], ['recs', 'db']],
      stats: [{ id: 'pool', label: 'Web threads busy', icon: '🧵' }, { id: 'prod', label: 'Product pages', icon: '🛍' }, { id: 'cart', label: 'Checkout', icon: '💳' }],
      steps: [
        { title: 'A normal afternoon', tag: '14:00', show: A, links: [0, 1, 2, 3, 4, 5],
          flows: [{ path: ['users', 'web', 'prod', 'recs', 'db'], rate: 0.8, reply: true }, { path: ['users', 'web', 'cart', 'pay'], rate: 0.6, reply: true }],
          stats: { pool: ['40 / 200', 'ok'], prod: ['120 ms', 'ok'], cart: ['300 ms', 'ok'] },
          html: '<p>Product pages call recommendations; checkout calls payments. Both run in the same web tier with one shared pool of 200 threads.</p>' },
        { title: 'A slow query', tag: '14:02', show: A, links: [0, 1, 2, 3, 4, 5], state: { db: 'hot' }, badges: { db: 'no index: 8 s' },
          flows: [{ path: ['users', 'web', 'prod', 'recs', 'db'], rate: 0.8, reply: true }, { path: ['users', 'web', 'cart', 'pay'], rate: 0.6, reply: true }],
          stats: { pool: ['70 / 200', 'ok'], prod: ['1.4 s', 'warn'], cart: ['300 ms', 'ok'] },
          html: '<p>A deploy removed an index. Recommendation queries now take 8 seconds. Nothing is "down"; health checks still pass.</p>' },
        { title: 'Callers wait and pile up', tag: '14:04', show: A, links: [0, 1, 2, 3, 4, 5], state: { db: 'hot', recs: 'hot', prod: 'hot' }, badges: { recs: 'threads all waiting', prod: '8 s pages' },
          flows: [{ path: ['users', 'web', 'prod', 'recs'], kind: 'fail', rate: 1 }, { path: ['users', 'web', 'cart', 'pay'], rate: 0.5, reply: true }],
          stats: { pool: ['170 / 200', 'warn'], prod: ['8 s', 'bad'], cart: ['600 ms', 'warn'] },
          html: '<p>Recommendations threads wait on the database. Product pages wait on recommendations. Each waiting product page holds one of the web tier\'s 200 threads.</p>' },
        { title: 'Retries make it worse', tag: '14:06', show: A, links: [0, 1, 2, 3, 4, 5], state: { db: 'down', recs: 'hot', prod: 'hot', web: 'hot' }, badges: { users: 'refreshing', recs: '3× retries', db: 'overloaded' },
          flows: [{ path: ['users', 'web', 'prod', 'recs', 'db'], kind: 'fail', rate: 2.2 }],
          stats: { pool: ['200 / 200', 'bad'], prod: ['timeouts', 'bad'], cart: ['slow', 'bad'] },
          html: '<p>Users refresh, product pages retry recommendations 3 times. Load on the struggling database triples. The web tier\'s pool is now full.</p>' },
        { title: 'Checkout dies too', tag: '14:07', show: A, links: [0, 1, 2, 3, 4, 5], state: { db: 'down', recs: 'down', prod: 'down', web: 'down', cart: 'bad' }, badges: { cart: 'no threads left!', pay: 'perfectly healthy', web: '' },
          flows: [{ path: ['users', 'web'], kind: 'fail', rate: 2 }],
          stats: { pool: ['200 / 200', 'bad'], prod: ['down', 'bad'], cart: ['down', 'bad'] },
          html: '<p>Checkout never touches recommendations, and payments are fine, but there are no web threads left to run it. One missing index has taken down the whole shop.</p>' },
        { title: 'What would have stopped it', tag: 'FIX', show: A, links: [0, 1, 2, 3, 4, 5], state: { recs: 'check', cart: 'pass', pay: 'pass' }, badges: { recs: 'timeout 300 ms + breaker', prod: 'fallback: bestsellers', web: 'separate pools (bulkheads)', db: 'slow' },
          flows: [{ path: ['users', 'web', 'prod'], rate: 0.8, reply: true }, { path: ['users', 'web', 'cart', 'pay'], rate: 0.6, reply: true }],
          stats: { pool: ['60 / 200', 'ok'], prod: ['150 ms (fallback)', 'ok'], cart: ['300 ms', 'ok'] },
          html: '<p>A 300 ms timeout and a circuit breaker on recommendations, a fallback list of bestsellers, retries with a budget, and separate thread pools per dependency: the database is still slow, but users barely notice.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 7.2 SPOF finder (2D) */
  reg('spof-finder', function (host) {
    var parts = [
      { id: 'dns', name: 'DNS (one provider)', spof: true, why: 'If the provider fails, nobody can find the site. Use a secondary provider.' },
      { id: 'lb', name: 'Load balancer (one VM)', spof: true, why: 'A single VM load balancer is a SPOF. Use a managed, redundant one or a pair.' },
      { id: 'web', name: 'Web servers ×4 in 2 zones', spof: false, why: 'Several instances across zones.' },
      { id: 'cert', name: 'TLS certificate (renewed by hand)', spof: true, why: 'If it expires, every HTTPS call fails at once. Automate renewal and alert on expiry.' },
      { id: 'cache', name: 'Redis ×1', spof: true, why: 'One cache node: losing it sends all reads to the database. Add a replica.' },
      { id: 'db', name: 'Database primary + standby (2 zones)', spof: false, why: 'A standby in another zone can take over.' },
      { id: 'queue', name: 'Managed queue service', spof: false, why: 'Managed services replicate across zones.' },
      { id: 'deploy', name: 'Deploys: only Sam knows how', spof: true, why: 'A person is a SPOF too. Write it down and automate.' },
      { id: 'cfg', name: 'Config file on one NFS server', spof: true, why: 'All servers read it at startup: if the server is down, nothing restarts.' }
    ];
    var picked = {}, checked = false, grid = el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px;margin:6px 0' }), out = el('div', { class: 'ww-panel' }), row = el('div', { class: 'w-row', style: 'margin-top:8px;gap:8px' });
    host.appendChild(grid);
    row.appendChild(el('button', { type: 'button', class: 'btn', text: 'Check', onclick: function () { checked = true; draw(); } }));
    row.appendChild(el('button', { type: 'button', class: 'btn ghost', text: 'Reset', onclick: function () { picked = {}; checked = false; draw(); } }));
    host.appendChild(row); host.appendChild(out);
    function draw() {
      grid.innerHTML = '';
      parts.forEach(function (p) {
        var on = !!picked[p.id], bg = '#fbf1de', bd = '#d6b585';
        if (on) { bg = '#f6d7bd'; bd = '#c8611f'; }
        if (checked && on && p.spof) { bg = '#d9eed9'; bd = '#3f9a5a'; }
        if (checked && on && !p.spof) { bg = '#f3d2c8'; bd = '#c2453a'; }
        if (checked && !on && p.spof) { bd = '#c2453a'; }
        grid.appendChild(el('button', { type: 'button', style: 'text-align:left;padding:10px 12px;border-radius:12px;border:2px solid ' + bd + ';background:' + bg + ';font:600 14px var(--sans);color:#3b2a1a;cursor:pointer',
          html: (on ? '🎯 ' : '') + esc(p.name) + (checked && (on || p.spof) ? '<div style="font-weight:400;font-size:12.5px;margin-top:4px">' + esc(p.why) + '</div>' : ''),
          onclick: function () { if (checked) return; picked[p.id] = !picked[p.id]; draw(); } }));
      });
      if (!checked) { out.innerHTML = 'Click every component that is a single point of failure, then press <b>Check</b>.'; return; }
      var hit = parts.filter(function (p) { return p.spof && picked[p.id]; }).length, total = parts.filter(function (p) { return p.spof; }).length;
      var wrong = parts.filter(function (p) { return !p.spof && picked[p.id]; }).length;
      out.innerHTML = '<b>' + hit + ' of ' + total + '</b> single points of failure found' + (wrong ? ', <b>' + wrong + '</b> picked that are already redundant' : '') + '. ' + (hit === total && !wrong ? 'Perfect: including the person and the config file.' : 'Red borders show the ones you missed.');
    }
    draw();
  });

  /* -------------------------------------------------- 7.3 retry storm (2D) */
  reg('retry-storm', function (host) {
    var mode = 0, stats = el('div'), box = el('div'), CAP = 1200, BASE = 1000;
    SD.tabs(host, ['No retries', 'Immediate retries ×3', 'Backoff + jitter', 'Backoff + jitter + budget'], function (i) { mode = i; draw(); });
    host.appendChild(stats); host.appendChild(box);
    function draw() {
      var rng = DK.rng(5).next, pending = [], load = [], good = 0, total = 0, recoveredAt = null;
      for (var t = 0; t < 120; t++) {
        var outage = t >= 30 && t < 60;
        var offered = BASE, retries = 0;
        var due = pending.filter(function (p) { return p.at === t; });
        pending = pending.filter(function (p) { return p.at !== t; });
        due.forEach(function (p) { retries += p.n; });
        if (mode === 3) retries = Math.min(retries, BASE * 0.1);
        var demand = offered + retries;
        var served = outage ? 0 : Math.min(demand, CAP);
        var failed = demand - served;
        if (!outage && demand > CAP * 1.4) { served = CAP * 0.5; failed = demand - served; }   // overloaded: thrashing
        good += Math.min(served, offered); total += offered;
        if (t >= 60 && recoveredAt == null && failed < 5) recoveredAt = t;
        load.push([t, demand]);
        if (mode === 1) { if (failed > 0) pending.push({ at: t + 1, n: failed * 0.9 }); }
        if (mode === 2 || mode === 3) {
          var share = failed * 0.7;
          for (var k = 1; k <= 8; k++) pending.push({ at: t + 1 + Math.floor(rng() * (2 << Math.min(k, 4))), n: share / 8 });
        }
        if (mode === 2 || mode === 3) {
          // merge entries with the same time
          var m = {}; pending.forEach(function (p) { m[p.at] = (m[p.at] || 0) + p.n; }); pending = Object.keys(m).map(function (k) { return { at: +k, n: m[k] }; });
        }
      }
      var peak = Math.max.apply(null, load.map(function (p) { return p[1]; }));
      box.innerHTML = SD.chart({ w: 660, h: 240, xmin: 0, xmax: 120, ymin: 0, ymax: 6000, xticks: [0, 30, 60, 90, 120], yticks: [0, 1500, 3000, 4500, 6000], yfmt: SD.fmt, xfmt: function (x) { return x + ' s'; }, xlabel: 'Seconds (dependency down from 30 s to 60 s)', ylabel: 'Calls/s to dependency',
        series: [{ pts: load, color: '#c8611f', width: 3, label: 'calls' }], hlines: [{ y: CAP, color: '#3f9a5a', label: 'capacity' }], bars: [{ x0: 30, x1: 60, y: 6000, color: 'rgba(194,69,58,0.12)' }], label: 'Load on a dependency during an outage' });
      var rec = recoveredAt == null ? 'not within 2 min' : (recoveredAt - 60) + ' s after it returns';
      SD.stats(stats, [['Peak load', SD.fmt(peak) + '/s', peak > CAP * 2 ? 'bad' : peak > CAP ? 'warn' : 'ok'], ['Recovery', rec, recoveredAt == null ? 'bad' : recoveredAt - 60 > 10 ? 'warn' : 'ok'], ['Requests served', Math.round(good / total * 100) + '%']]);
    }
    draw();
  });

  /* -------------------------------------------------- 7.4 circuit breaker (3D) */
  reg('breaker-story', function (host) {
    var A = ['web', 'brk', 'recs', 'cache'];
    DK.story(host, {
      layout: 'screen', height: 360,
      nodes: {
        web: { label: 'Product page', x: -7, z: 0, color: C.orange, scale: 0.85 },
        brk: { label: 'Circuit breaker', kind: 'chip', x: -2, z: 0, color: C.amber, scale: 1.3 },
        recs: { label: 'Recommendations', x: 4, z: -1.8, color: C.violet, scale: 0.8 },
        cache: { label: 'Fallback: bestsellers', kind: 'cache', x: 0, z: 3.6, scale: 0.8 }
      },
      links: [['web', 'brk'], ['brk', 'recs'], ['web', 'cache']],
      stats: [{ id: 'state', label: 'Breaker', icon: '🔌' }, { id: 'err', label: 'Recent failures', icon: '❌' }, { id: 'page', label: 'Page time', icon: '⏱' }],
      steps: [
        { title: 'Closed: calls pass', tag: 'CLOSED', show: A, links: [0, 1], state: { brk: 'pass' }, badges: { brk: 'CLOSED', recs: 'healthy' },
          flows: [{ path: ['web', 'brk', 'recs'], rate: 1, reply: true }],
          stats: { state: ['closed', 'ok'], err: '0 / 20', page: ['140 ms', 'ok'] },
          html: '<p>Normally the breaker is closed: every call goes through, and it keeps a rolling count of results.</p>' },
        { title: 'Failures pile up', tag: 'CLOSED', show: A, links: [0, 1], state: { recs: 'hot', brk: 'check' }, badges: { brk: 'CLOSED (counting)', recs: 'timing out' },
          flows: [{ path: ['web', 'brk', 'recs'], kind: 'fail', rate: 1.2 }],
          stats: { state: ['closed', 'warn'], err: ['9 / 20', 'warn'], page: ['1.2 s', 'bad'] },
          html: '<p>Recommendations start timing out. Each failure is counted; each one still costs the page a full timeout.</p>' },
        { title: 'Trip: open', tag: 'OPEN', show: A, links: [0, 2], state: { brk: 'bad', recs: 'down', cache: 'pass' }, badges: { brk: 'OPEN for 30 s', cache: 'serving fallback', recs: 'gets a rest' },
          flows: [{ path: ['web', 'brk'], kind: 'fail', rate: 0.8 }, { path: ['web', 'cache'], rate: 1, reply: true }],
          stats: { state: ['open', 'bad'], err: '11 / 20 → tripped', page: ['150 ms', 'ok'] },
          html: '<p>Past 50% failures the breaker opens. Calls now fail instantly without touching recommendations, and the page shows cached bestsellers. Pages are fast again, and the struggling service gets no traffic while it recovers.</p>' },
        { title: 'Half-open: a trial call', tag: 'HALF-OPEN', show: A, links: [0, 1, 2], state: { brk: 'change' }, badges: { brk: 'HALF-OPEN: 3 trial calls', recs: 'recovering?' },
          flows: [{ path: ['web', 'brk', 'recs'], rate: 0.4, reply: true }, { path: ['web', 'cache'], rate: 0.9, reply: true }],
          stats: { state: ['half-open', 'warn'], err: 'trial', page: '150 ms' },
          html: '<p>After the cool-down, a few real calls are allowed through as a test. Everyone else still gets the fallback.</p>' },
        { title: 'Recovered: closed again', tag: 'CLOSED', show: A, links: [0, 1], state: { brk: 'pass', recs: 'pass' }, badges: { brk: 'CLOSED', recs: 'healthy' },
          flows: [{ path: ['web', 'brk', 'recs'], rate: 1, reply: true }],
          stats: { state: ['closed', 'ok'], err: '0 / 20', page: ['140 ms', 'ok'] },
          html: '<p>The trial calls succeed, so the breaker closes and personalised recommendations return. If they had failed, it would have opened again for another cool-down.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 7.5 goodput under overload (2D) */
  reg('shed-chart', function (host) {
    var v = { load: 140, shed: false, prio: false }, stats = el('div'), box = el('div'), opts = el('div', { class: 'ww-choices', style: 'margin:6px 0' });
    host.appendChild(opts); host.appendChild(stats); host.appendChild(box);
    SD.slider(host, { label: 'Incoming load (% of capacity)', min: 40, max: 250, step: 5, value: v.load, fmt: function (x) { return x + '%'; } }, function (x) { v.load = x; draw(); });
    var LAB = { shed: 'Load shedding (reject early)', prio: 'Priorities (checkout first)' };
    Object.keys(LAB).forEach(function (k) { opts.appendChild(el('button', { type: 'button', class: 'ww-choice', 'data-k': k, onclick: function () { v[k] = !v[k]; if (k === 'prio' && v.prio) v.shed = true; if (k === 'shed' && !v.shed) v.prio = false; draw(); } })); });
    function goodput(L, shed) {
      if (L <= 100) return L;
      if (shed) return 100 - (L - 100) * 0.03;          // cheap rejections cost a little
      return Math.max(5, 100 - (L - 100) * 1.1);          // timeouts and retries collapse goodput
    }
    function checkoutOk(L, shed, prio) {
      if (L <= 100) return 100;
      if (prio) return 100;                              // checkout is 15% of traffic: always fits
      return Math.round(goodput(L, shed) / L * 100);
    }
    function draw() {
      opts.querySelectorAll('button').forEach(function (b) { var k = b.getAttribute('data-k'); b.classList.toggle('on', v[k]); b.textContent = (v[k] ? '✓ ' : '') + LAB[k]; });
      var a = [], b = [];
      for (var L = 40; L <= 250; L += 5) { a.push([L, goodput(L, false)]); b.push([L, goodput(L, true)]); }
      box.innerHTML = SD.chart({ w: 660, h: 240, xmin: 40, xmax: 250, ymin: 0, ymax: 120, xticks: [50, 100, 150, 200, 250], yticks: [0, 25, 50, 75, 100], xfmt: function (x) { return x + '%'; }, yfmt: function (y) { return y + '%'; }, xlabel: 'Incoming load (% of capacity)', ylabel: 'Goodput',
        series: [{ pts: a, color: '#c2453a', width: v.shed ? 2 : 3.5, dash: v.shed ? '6 5' : null, label: 'no shedding' }, { pts: b, color: '#3f9a5a', width: v.shed ? 3.5 : 2, dash: v.shed ? null : '6 5', label: 'with shedding' }],
        marks: [{ x: v.load, color: '#3b2a1a', label: 'now' }], hlines: [{ y: 100, color: '#7c5a33', label: 'capacity' }], label: 'Goodput against load' });
      var g = goodput(v.load, v.shed), co = checkoutOk(v.load, v.shed, v.prio);
      SD.stats(stats, [['Goodput', Math.round(g) + '% of capacity', g > 90 ? 'ok' : g > 50 ? 'warn' : 'bad'], ['Requests rejected fast', v.shed && v.load > 100 ? Math.round((v.load - 100) / v.load * 100) + '%' : '0%'], ['Checkouts that succeed', co + '%', co > 95 ? 'ok' : co > 60 ? 'warn' : 'bad']]);
    }
    draw();
  });

  /* -------------------------------------------------- 7.6 Raft election (3D) */
  reg('raft-story', function (host) {
    var N = ['n1', 'n2', 'n3', 'n4', 'n5'], nodes = {};
    var pos = [[-4.2, -2.4], [1.8, -3.2], [4.6, 0.4], [1.8, 3.8], [-4.2, 2]], cols = [C.orange, C.teal, C.sky, C.violet, C.pink];
    N.forEach(function (n, i) { nodes[n] = { label: 'Node ' + (i + 1), x: pos[i][0], z: pos[i][1], color: cols[i], scale: 0.65 }; });
    nodes.store = { label: 'Storage', kind: 'db', x: 8.4, z: 0, color: C.amber, scale: 0.8 };
    var L = [['n1', 'n2'], ['n1', 'n3'], ['n1', 'n4'], ['n1', 'n5'], ['n2', 'n3'], ['n2', 'n4'], ['n2', 'n5'], ['n1', 'store'], ['n2', 'store']];
    DK.story(host, {
      layout: 'screen', height: 400, nodes: nodes, links: L,
      zones: { maj: { label: 'Majority side', x: 2.8, z: -0.8, w: 6, d: 11.8, color: C.green }, min: { label: 'Minority side', x: -4.2, z: -1.3, w: 3.6, d: 9.8, color: C.red } },
      stats: [{ id: 'term', label: 'Term', icon: '🗳' }, { id: 'leader', label: 'Leader', icon: '👑' }, { id: 'writes', label: 'Writes', icon: '✍️' }],
      steps: [
        { title: 'A leader and four followers', tag: 'TERM 7', show: N, zones: [], links: [0, 1, 2, 3], state: { n1: 'pass' }, badges: { n1: 'LEADER', n2: 'follower', n3: 'follower', n4: 'follower', n5: 'follower' },
          flows: [{ path: ['n1', 'n2'], kind: 'evt', rate: 0.6 }, { path: ['n1', 'n3'], kind: 'evt', rate: 0.6 }, { path: ['n1', 'n4'], kind: 'evt', rate: 0.6 }, { path: ['n1', 'n5'], kind: 'evt', rate: 0.6 }],
          stats: { term: '7', leader: 'Node 1', writes: ['commit at 3 of 5', 'ok'] },
          html: '<p>Node 1 is leader for term 7. It sends heartbeats and log entries; an entry is committed when a majority (3 of 5) has stored it.</p>' },
        { title: 'The leader dies', tag: 'TERM 7', show: N, zones: [], links: [], state: { n1: 'down' }, badges: { n1: 'crashed', n2: 'no heartbeat… 150 ms', n3: 'no heartbeat… 210 ms', n4: '', n5: '' },
          stats: { term: '7', leader: ['none', 'bad'], writes: ['paused', 'warn'] },
          html: '<p>Heartbeats stop. Each follower waits a <b>random</b> timeout (so they do not all start an election at once). Node 2\'s timer fires first.</p>' },
        { title: 'Election', tag: 'TERM 8', show: N, zones: [], links: [4, 5, 6], state: { n1: 'down', n2: 'change' }, badges: { n2: 'candidate: vote for me (term 8)', n3: 'yes', n4: 'yes', n5: 'yes' },
          flows: [{ path: ['n2', 'n3'], kind: 'evt', rate: 0.9, reply: true }, { path: ['n2', 'n4'], kind: 'evt', rate: 0.9, reply: true }, { path: ['n2', 'n5'], kind: 'evt', rate: 0.9, reply: true }],
          stats: { term: '8', leader: 'voting', writes: ['paused', 'warn'] },
          html: '<p>Node 2 starts term 8 and asks for votes. Nodes vote once per term, and only for a candidate whose log is at least as up to date as theirs. With 4 of 5 votes it wins.</p>' },
        { title: 'New leader', tag: 'TERM 8', show: N, zones: [], links: [4, 5, 6], state: { n1: 'down', n2: 'pass' }, badges: { n2: 'LEADER (term 8)', n1: 'still down' },
          flows: [{ path: ['n2', 'n3'], kind: 'evt', rate: 0.6 }, { path: ['n2', 'n4'], kind: 'evt', rate: 0.6 }, { path: ['n2', 'n5'], kind: 'evt', rate: 0.6 }],
          stats: { term: '8', leader: 'Node 2', writes: ['commit at 3 of 5', 'ok'] },
          html: '<p>Writes resume within a second or so. The cluster survives this failure, and could survive one more (2 of 5).</p>' },
        { title: 'A network split', tag: 'PARTITION', show: N, zones: ['maj', 'min'], links: [4, 5], state: { n1: 'check', n5: 'check', n2: 'pass' }, badges: { n1: 'back, thinks term 7 leader', n5: 'can only see Node 1', n2: 'LEADER (3 nodes)' },
          flows: [{ path: ['n2', 'n3'], kind: 'evt', rate: 0.6 }, { path: ['n2', 'n4'], kind: 'evt', rate: 0.6 }],
          stats: { term: '8', leader: 'Node 2 (majority)', writes: ['minority side: none commit', 'ok'] },
          html: '<p>Node 1 restarts but a network split leaves it with only Node 5. Two nodes are not a majority, so the minority side cannot commit anything or elect a leader. No split brain.</p>' },
        { title: 'Fencing a stale leader', tag: 'FENCING', show: N.concat(['store']), zones: ['maj', 'min'], links: [7, 8], state: { n1: 'bad', store: 'pass' }, badges: { n1: 'write with token 7 ✗', n2: 'write with token 8 ✓', store: 'highest seen: 8' },
          flows: [{ path: ['n1', 'store'], kind: 'fail', rate: 0.8 }, { path: ['n2', 'store'], rate: 0.8, reply: true }],
          stats: { term: '8', leader: 'Node 2', writes: ['stale token rejected', 'ok'] },
          html: '<p>If the old leader still tries to write to external storage (say it held a lease and was paused), the storage checks the fencing token: 7 is lower than 8, so the write is rejected.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 7.7 disaster recovery (3D) */
  reg('dr-story', function (host) {
    var A = ['users', 'dns', 'appA', 'dbA', 'appB', 'dbB', 'bk'];
    DK.story(host, {
      layout: 'screen', height: 400,
      zones: { ra: { label: 'Region A (primary)', x: 0.6, z: -2.4, w: 8, d: 4, color: C.orange }, rb: { label: 'Region B', x: 0.6, z: 2.6, w: 8, d: 4, color: C.teal } },
      nodes: {
        users: { label: 'Users', kind: 'crowd', x: -9.4, z: 0, scale: 0.4 },
        dns: { label: 'DNS / global LB', kind: 'lb', x: -5.6, z: 0, color: C.violet },
        appA: { label: 'App', x: -1.4, z: -2.4, color: C.orange, scale: 0.75 },
        dbA: { label: 'Primary DB', kind: 'db', x: 3, z: -2.4, color: C.orange, scale: 0.85 },
        appB: { label: 'App', x: -1.4, z: 2.6, color: C.teal, scale: 0.75 },
        dbB: { label: 'Replica DB', kind: 'db', x: 3, z: 2.6, color: C.teal, scale: 0.85 },
        bk: { label: 'Backups', kind: 'box', x: 7.6, z: 2.6, color: C.amber, scale: 0.6 }
      },
      links: [['users', 'dns'], ['dns', 'appA'], ['appA', 'dbA'], ['dns', 'appB'], ['appB', 'dbB'], ['dbA', 'dbB', 'async'], ['dbA', 'bk', 'async']],
      stats: [{ id: 'strat', label: 'Strategy', icon: '🧭' }, { id: 'rpo', label: 'Data lost (RPO)', icon: '💾' }, { id: 'rto', label: 'Down for (RTO)', icon: '⏱' }, { id: 'cost', label: 'Cost', icon: '💰' }],
      steps: [
        { title: 'Normal operation', tag: 'NORMAL', show: A, zones: ['ra', 'rb'], links: [0, 1, 2, 5, 6], badges: { dbB: 'replicating (2 s behind)', bk: 'nightly', appB: 'off / tiny' },
          flows: [{ path: ['users', 'dns', 'appA', 'dbA'], rate: 1, reply: true }, { path: ['dbA', 'dbB'], kind: 'evt', rate: 0.5 }],
          stats: { strat: '–', rpo: '–', rto: '–', cost: '–' },
          html: '<p>All traffic is served in Region A. Region B receives database changes and backups.</p>' },
        { title: 'Region A goes dark', tag: 'DISASTER', show: A, zones: ['ra', 'rb'], links: [0, 1], state: { appA: 'down', dbA: 'down', users: 'bad' }, badges: { appA: 'unreachable', dbA: 'unreachable' },
          flows: [{ path: ['users', 'dns', 'appA'], kind: 'fail', rate: 1 }],
          stats: { strat: 'decide now', rpo: '?', rto: 'clock running', cost: '–' },
          html: '<p>A regional outage takes out Region A. What happens next depends entirely on what was prepared beforehand.</p>' },
        { title: 'Backup and restore', tag: 'CHEAPEST', show: A, zones: ['ra', 'rb'], links: [3, 4], state: { appA: 'down', dbA: 'down', bk: 'work', dbB: 'work' }, badges: { bk: 'restoring last night\'s backup', dbB: 'restore: 3 h', appB: 'building servers' },
          flows: [{ path: ['bk', 'dbB'], kind: 'evt', rate: 0.6 }],
          stats: { strat: 'backup & restore', rpo: ['up to 24 h', 'bad'], rto: ['4-8 h', 'bad'], cost: ['$', 'ok'] },
          html: '<p>Only backups exist in Region B: restore the database, build servers, switch DNS. A day of data may be lost and recovery takes hours.</p>' },
        { title: 'Pilot light / warm standby', tag: 'MIDDLE', show: A, zones: ['ra', 'rb'], links: [0, 3, 4], state: { appA: 'down', dbA: 'down', dbB: 'change', appB: 'new' }, badges: { dbB: 'promoted to primary', appB: 'scaled up: 15 min', dns: 'switched to B' },
          flows: [{ path: ['users', 'dns', 'appB', 'dbB'], rate: 0.8, reply: true }],
          stats: { strat: 'pilot light / warm', rpo: ['seconds', 'ok'], rto: ['15-30 min', 'warn'], cost: ['$$-$$$', 'warn'] },
          html: '<p>The replica already has almost all data. Promote it, scale up the app servers (already running small for warm standby), and switch DNS. Minutes of downtime, seconds of data lost.</p>' },
        { title: 'Active-active', tag: 'FASTEST', show: A, zones: ['ra', 'rb'], links: [0, 3, 4], state: { appA: 'down', dbA: 'down', appB: 'pass', dbB: 'pass' }, badges: { appB: 'already serving 50%', dns: 'health check: all to B', dbB: 'already writable' },
          flows: [{ path: ['users', 'dns', 'appB', 'dbB'], rate: 1.4, reply: true }],
          stats: { strat: 'active-active', rpo: ['≈ 0', 'ok'], rto: ['≈ 1 min', 'ok'], cost: ['$$$$', 'bad'] },
          html: '<p>Region B was already serving half the traffic at full size. The global load balancer simply sends everyone there. The price: double infrastructure and a solution for writes in two regions.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 7.8 chaos panel (2D) */
  reg('chaos-panel', function (host) {
    var FAULTS = [
      { id: 'inst', name: 'Kill one API instance', need: ['n1'], hurt: 'Requests to the dead instance fail until it is replaced.' },
      { id: 'zone', name: 'Lose a whole zone', need: ['n1', 'zones'], hurt: 'Everything in that zone disappears at once.' },
      { id: 'slow', name: 'Payments 5 s slow', need: ['timeouts', 'breaker'], hurt: 'Threads wait; checkout slows; pools fill.' },
      { id: 'flush', name: 'Flush the cache', need: ['coalesce'], hurt: 'A thundering herd hits the database.' },
      { id: 'spike', name: 'Traffic spike ×3', need: ['shed', 'autoscale'], hurt: 'Overload collapses goodput.' },
      { id: 'dbfail', name: 'Database primary dies', need: ['standby'], hurt: 'No writes until a new primary exists.' }
    ];
    var DEF = [['n1', 'N+1 instances'], ['zones', 'Spread across 3 zones'], ['timeouts', 'Timeouts + retry budget'], ['breaker', 'Circuit breaker + fallback'], ['coalesce', 'Request coalescing'], ['shed', 'Load shedding'], ['autoscale', 'Autoscaling'], ['standby', 'DB standby + failover']];
    var on = { n1: true }, inject = { inst: true };
    host.appendChild(el('div', { style: 'font-weight:700;margin:4px 0', text: 'Defences in place' }));
    var dRow = el('div', { class: 'ww-choices' }); host.appendChild(dRow);
    host.appendChild(el('div', { style: 'font-weight:700;margin:10px 0 4px', text: 'Failures to inject' }));
    var fRow = el('div', { class: 'ww-choices' }); host.appendChild(fRow);
    var stats = el('div', { style: 'margin-top:10px' }), out = el('div', { class: 'ww-panel' });
    host.appendChild(stats); host.appendChild(out);
    DEF.forEach(function (d) { dRow.appendChild(el('button', { type: 'button', class: 'ww-choice', 'data-k': d[0], onclick: function () { on[d[0]] = !on[d[0]]; draw(); } })); });
    FAULTS.forEach(function (f) { fRow.appendChild(el('button', { type: 'button', class: 'ww-choice', 'data-k': f.id, onclick: function () { inject[f.id] = !inject[f.id]; draw(); } })); });
    function draw() {
      dRow.querySelectorAll('button').forEach(function (b, i) { var k = DEF[i][0]; b.classList.toggle('on', !!on[k]); b.textContent = (on[k] ? '🛡 ' : '') + DEF[i][1]; });
      fRow.querySelectorAll('button').forEach(function (b, i) { var k = FAULTS[i].id; b.classList.toggle('on', !!inject[k]); b.textContent = (inject[k] ? '💥 ' : '') + FAULTS[i].name; });
      var rows = [], passed = 0, tried = 0;
      FAULTS.forEach(function (f) {
        if (!inject[f.id]) return;
        tried++;
        var missing = f.need.filter(function (n) { return !on[n]; });
        var ok = missing.length === 0;
        if (ok) passed++;
        rows.push('<div class="ww-bar" style="grid-template-columns:minmax(150px,1fr) 2fr 110px"><span><b>' + esc(f.name) + '</b></span><span style="font-size:13px">' + (ok ? 'Steady state held: ' + f.need.map(function (n) { return DEF.filter(function (d) { return d[0] === n; })[0][1]; }).join(' + ') + ' did the job.' : esc(f.hurt) + ' Missing: ' + missing.map(function (n) { return DEF.filter(function (d) { return d[0] === n; })[0][1]; }).join(', ') + '.') + '</span><b style="color:' + (ok ? '#3f9a5a' : '#c2453a') + '">' + (ok ? 'PASS' : 'FAIL') + '</b></div>');
      });
      var cost = Object.keys(on).filter(function (k) { return on[k]; }).length;
      SD.stats(stats, [['Experiments passed', tried ? passed + ' / ' + tried : '–', !tried ? null : passed === tried ? 'ok' : passed ? 'warn' : 'bad'], ['Resilience score', Math.round(FAULTS.filter(function (f) { return f.need.every(function (n) { return on[n]; }); }).length / FAULTS.length * 100) + '%'], ['Defences', cost + ' of ' + DEF.length]]);
      out.innerHTML = rows.length ? rows.join('') : 'Choose at least one failure to inject.';
    }
    draw();
  });
})();
