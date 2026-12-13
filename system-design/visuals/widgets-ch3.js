/*
 * System Design course, chapter 3 widgets (Scaling the Service Tier).
 */
(function () {
  'use strict';
  var C = { orange: 0xfb923c, teal: 0x2dd4bf, pink: 0xf472b6, amber: 0xfbbf24, blue: 0x60a5fa, green: 0x4ade80, violet: 0xa78bfa, red: 0xf87171, sky: 0x38bdf8, slate: 0x94a3b8 };

  /* -------------------------------------------------- 3.1 cost curves */
  reg('scale-cost', function (host) {
    var stats = el('div'), box = el('div');
    host.appendChild(stats); host.appendChild(box);
    var s = SD.slider(host, { label: 'Load needed (requests/s)', min: 500, max: 20000, step: 500, value: 6000, fmt: function (x) { return SD.fmt(x); } }, draw);
    // vertical: sizes double in capacity; price grows ×2.3 per step near the top; biggest = 16k req/s
    var V = [[1000, 150], [2000, 300], [4000, 640], [8000, 1500], [16000, 3600]];
    function vCost(load) { for (var i = 0; i < V.length; i++) if (V[i][0] >= load / 0.7) return V[i][1]; return null; }
    function hCost(load) { return Math.ceil(load / (1000 * 0.7)) * 150 + 40 + 200; }   // + LB + engineering overhead (monthly share)
    function draw() {
      var L = s.get(), vs = [], hs = [];
      for (var x = 500; x <= 20000; x += 250) { var v = vCost(x); if (v != null) vs.push([x, v]); hs.push([x, hCost(x)]); }
      box.innerHTML = SD.chart({ w: 640, h: 260, xmin: 500, xmax: 20000, ymax: 5200, xticks: [5000, 10000, 15000, 20000], yticks: [0, 1000, 2000, 3000, 4000], yfmt: function (y) { return '$' + SD.fmt(y); }, xlabel: 'Load (requests/s, servers kept ≤ 70% busy)', ylabel: 'Monthly cost',
        series: [{ pts: vs, color: '#8b6bbf', width: 4, label: 'one bigger machine' }, { pts: hs, color: '#c8611f', width: 4, label: 'many standard machines' }], marks: [{ x: L, color: '#3b2a1a', label: SD.fmt(L) + ' req/s' }], label: 'Cost of vertical and horizontal scaling' });
      var v = vCost(L), h = hCost(L);
      SD.stats(stats, [['One big machine', v == null ? 'impossible: too big' : '$' + v.toLocaleString('en-US') + '/mo', v == null ? 'bad' : null], ['Pool of machines', '$' + h.toLocaleString('en-US') + '/mo (' + Math.ceil(L / 700) + ' servers)'], ['Survives one failure?', 'vertical: no · pool: yes']]);
    }
    draw();
  });

  /* -------------------------------------------------- 3.2 sticky sessions (3D story) */
  reg('session-story', function (host) {
    var A = ['users', 'lb', 's1', 's2', 's3'];
    DK.story(host, {
      layout: 'screen', height: 380,
      nodes: {
        users: { label: 'Shoppers', kind: 'crowd', x: -8, z: 0, scale: 0.5 },
        lb: { label: 'Load balancer', kind: 'lb', x: -4, z: 0, color: C.violet },
        s1: { label: 'Server 1', x: 0.4, z: -3, color: C.orange, scale: 0.8 },
        s2: { label: 'Server 2', x: 0.4, z: 0, color: C.orange, scale: 0.8 },
        s3: { label: 'Server 3', x: 0.4, z: 3, color: C.orange, scale: 0.8 },
        store: { label: 'Session store', kind: 'cache', x: 5.4, z: 0 }
      },
      links: [['users', 'lb'], ['lb', 's1'], ['lb', 's2'], ['lb', 's3'], ['s1', 'store'], ['s2', 'store'], ['s3', 'store']],
      stats: [{ id: 'sess', label: 'Sessions live in', icon: '🧾' }, { id: 'lost', label: 'Users logged out', icon: '😟' }, { id: 'load', label: 'Load spread', icon: '⚖️' }],
      steps: [
        { title: 'Sessions in memory, sticky balancer', tag: 'STICKY', show: A, links: [0, 1, 2, 3], badges: { s1: '400 sessions', s2: '1,900 sessions', s3: '300 sessions', lb: 'cookie → same server' }, state: { s2: 'hot' },
          flows: [{ path: ['users', 'lb', 's2'], rate: 1.8, reply: true }, { path: ['users', 'lb', 's1'], rate: 0.5, reply: true }, { path: ['users', 'lb', 's3'], rate: 0.4, reply: true }],
          stats: { sess: 'each server\'s memory', lost: '0', load: ['uneven', 'warn'] },
          html: '<p>Each shopper\'s login and basket live in the memory of one server, so the balancer must always send them back there. A few heavy users happened to land on server 2, which is now much busier than the rest, and nothing can move them.</p>' },
        { title: 'Deploy: server 2 restarts', tag: 'STICKY', show: A, links: [0, 1, 3], state: { s2: 'down' }, badges: { s2: 'sessions gone', s1: '', s3: '', lb: '' },
          flows: [{ path: ['users', 'lb', 's1'], rate: 1.3, reply: true }, { path: ['users', 'lb', 's3'], rate: 1.3, reply: true }],
          stats: { sess: 'each server\'s memory', lost: ['1,900', 'bad'], load: 'moved to 1 and 3' },
          html: '<p>A routine deploy restarts server 2. Its 1,900 shoppers are sent elsewhere, where nobody knows them: logged out, baskets empty. A crash does the same.</p>' },
        { title: 'Sessions in a shared store', tag: 'STATELESS', show: A.concat(['store']), links: [0, 1, 2, 3, 4, 5, 6], state: { store: 'new' }, badges: { store: 'all 2,600 sessions', lb: 'any server', s2: '' },
          flows: [{ path: ['users', 'lb', 's1', 'store'], rate: 0.9, reply: true }, { path: ['users', 'lb', 's2', 'store'], rate: 0.9, reply: true }, { path: ['users', 'lb', 's3', 'store'], rate: 0.9, reply: true }],
          stats: { sess: 'the session store', lost: '0', load: ['even', 'ok'] },
          html: '<p>Now every server looks sessions up in a fast shared store. The balancer can send any request to any server, so load is even.</p>' },
        { title: 'Same deploy, nobody notices', tag: 'STATELESS', show: A.concat(['store']), links: [0, 1, 3, 4, 6], state: { s2: 'down', store: 'pass' }, badges: { s2: 'restarting', store: 'sessions safe', lb: '' },
          flows: [{ path: ['users', 'lb', 's1', 'store'], rate: 1.2, reply: true }, { path: ['users', 'lb', 's3', 'store'], rate: 1.2, reply: true }],
          stats: { sess: 'the session store', lost: ['0', 'ok'], load: 'even on 1 and 3' },
          html: '<p>Server 2 restarts again. Its users simply land on server 1 or 3, which fetch their sessions from the store. Deploys, crashes and scale-in become non-events.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 3.3 algorithms (3D story) */
  reg('lb-story', function (host) {
    var A = ['users', 'lb', 's1', 's2', 's3', 's4'];
    function F(r) { return [{ path: ['users', 'lb', 's1'], rate: r[0], reply: true }, { path: ['users', 'lb', 's2'], rate: r[1], reply: true }, { path: ['users', 'lb', 's3'], rate: r[2], reply: true }, { path: ['users', 'lb', 's4'], rate: r[3], reply: true }]; }
    DK.story(host, {
      layout: 'screen', height: 380,
      nodes: {
        users: { label: 'Requests', kind: 'crowd', x: -6.5, z: -2.2, scale: 0.5 },
        lb: { label: 'Load balancer', kind: 'lb', x: -2.5, z: -2.2, color: C.violet },
        s1: { label: 'Server 1', x: -3, z: 2.4, color: C.orange, scale: 0.75 },
        s2: { label: 'Server 2', x: 0.4, z: 2.4, color: C.orange, scale: 0.75 },
        s3: { label: 'Server 3', x: 3.8, z: 2.4, color: C.orange, scale: 0.75 },
        s4: { label: 'Server 4 (big)', x: 7.4, z: 2.4, color: C.teal, scale: 0.95 }
      },
      links: [['users', 'lb'], ['lb', 's1'], ['lb', 's2'], ['lb', 's3'], ['lb', 's4']],
      stats: [{ id: 'algo', label: 'Algorithm', icon: '🎲' }, { id: 'worst', label: 'Busiest server', icon: '🔥' }, { id: 'p99', label: 'p99', icon: '⏱' }],
      steps: [
        { title: 'Round robin, equal work', tag: 'ROUND ROBIN', show: A, links: [0, 1, 2, 3, 4], badges: { s1: '25%', s2: '25%', s3: '25%', s4: '25% (half busy)' },
          flows: F([1, 1, 1, 1]), stats: { algo: 'round robin', worst: '60%', p99: ['90 ms', 'ok'] },
          html: '<p>1, 2, 3, 4, 1, 2… Each server gets a quarter of the requests. Fine while servers and requests are equal; server 4 is twice as big, so it is half idle.</p>' },
        { title: 'Round robin, one slow server', tag: 'ROUND ROBIN', show: A, links: [0, 1, 2, 3, 4], state: { s2: 'hot' }, badges: { s1: '25%', s2: '25% · slow', s3: '25%', s4: '25%' },
          flows: F([1, 1, 1, 1]), stats: { algo: 'round robin', worst: ['server 2: queue growing', 'bad'], p99: ['2.4 s', 'bad'] },
          html: '<p>Server 2 slows down (garbage-collection pauses). Round robin keeps sending it a full quarter of the traffic, its queue grows, and a quarter of all users wait.</p>' },
        { title: 'Least connections', tag: 'LEAST CONN', show: A, links: [0, 1, 2, 3, 4], state: { s2: 'change' }, badges: { s1: '30%', s2: '8% · slow', s3: '30%', s4: '32%' },
          flows: F([1.2, 0.35, 1.2, 1.3]), stats: { algo: 'least outstanding requests', worst: '65%', p99: ['140 ms', 'ok'] },
          html: '<p>The balancer sends each request to the server with the fewest requests in progress. Server 2 holds its slow requests longer, so it automatically gets fewer new ones.</p>' },
        { title: 'Weighted', tag: 'WEIGHTED', show: A, links: [0, 1, 2, 3, 4], state: { s4: 'pass' }, badges: { s1: 'w1 · 20%', s2: 'w1 · 20%', s3: 'w1 · 20%', s4: 'w2 · 40%' },
          flows: F([0.8, 0.8, 0.8, 1.6]), stats: { algo: 'weighted round robin', worst: '55%', p99: ['80 ms', 'ok'] },
          html: '<p>Server 4 has twice the capacity, so it gets weight 2 and twice the share. Useful when hardware is mixed, or to send 5% to a new version (a canary, Chapter 8).</p>' },
        { title: 'Hashing by key', tag: 'HASHING', show: A, links: [0, 1, 2, 3, 4], badges: { s1: 'A-F', s2: 'G-L', s3: 'M-R', s4: 'S-Z', lb: 'hash(user id)' },
          flows: F([0.9, 1, 1.1, 0.8]), stats: { algo: 'consistent hashing', worst: 'depends on keys', p99: '100 ms' },
          html: '<p>The same user always lands on the same server, so that server\'s local cache stays warm. With consistent hashing, adding a fifth server moves only about a fifth of the users. Watch out for hot keys: one huge customer still lands on one server.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 3.3 live balancing simulation */
  reg('lb-sim', function (host) {
    var ALG = ['Round robin', 'Random', 'Least connections', 'Two choices'];
    var alg = 0, slow = false, heavy = false, run = true, rng = DK.rng(3).next;
    var N = 5, S = [], rr = 0, t = 0, done = [];
    function reset() { S = []; for (var i = 0; i < N; i++) S.push({ q: [], served: 0 }); rr = 0; done = []; t = 0; }
    reset();
    SD.tabs(host, ALG, function (i) { alg = i; reset(); });
    var opts = el('div', { class: 'ww-choices', style: 'margin:6px 0' });
    var bSlow = el('button', { type: 'button', class: 'ww-choice', onclick: function () { slow = !slow; paintBtns(); } });
    var bHeavy = el('button', { type: 'button', class: 'ww-choice', onclick: function () { heavy = !heavy; paintBtns(); } });
    var bRun = el('button', { type: 'button', class: 'ww-choice', onclick: function () { run = !run; paintBtns(); } });
    [bSlow, bHeavy, bRun].forEach(function (b) { opts.appendChild(b); });
    host.appendChild(opts);
    var stats = el('div'), bars = el('div', { class: 'ww-panel' });
    host.appendChild(stats); host.appendChild(bars);
    function paintBtns() {
      bSlow.textContent = slow ? '✓ Server 3 is slow' : 'Make server 3 slow'; bSlow.classList.toggle('on', slow);
      bHeavy.textContent = heavy ? '✓ 10% heavy requests' : 'Mix in heavy requests'; bHeavy.classList.toggle('on', heavy);
      bRun.textContent = run ? 'Pause' : 'Resume';
    }
    paintBtns();
    function pick() {
      if (alg === 0) { rr = (rr + 1) % N; return rr; }
      if (alg === 1) return Math.floor(rng() * N);
      if (alg === 2) { var b = 0; for (var i = 1; i < N; i++) if (S[i].q.length < S[b].q.length) b = i; return b; }
      var a = Math.floor(rng() * N), c = Math.floor(rng() * N); return S[a].q.length <= S[c].q.length ? a : c;
    }
    function step() {
      t++;
      for (var k = 0; k < 5; k++) {   // 5 arrivals per tick; capacity ~ 1 unit per tick per server
        var cost = heavy && rng() < 0.1 ? 8 : 0.8;
        S[pick()].q.push({ left: cost, born: t });
      }
      S.forEach(function (s, i) {
        var speed = slow && i === 2 ? 0.25 : 1;
        var budget = speed;
        while (budget > 0 && s.q.length) {
          var j = s.q[0], use = Math.min(budget, j.left); j.left -= use; budget -= use;
          if (j.left <= 1e-9) { s.q.shift(); s.served++; done.push(t - j.born + 1); }
        }
      });
      if (done.length > 600) done = done.slice(-600);
    }
    function paint() {
      var mx = Math.max(10, Math.max.apply(null, S.map(function (s) { return s.q.length; })));
      bars.innerHTML = S.map(function (s, i) {
        var w = s.q.length / mx * 100, c = s.q.length > 20 ? '#d9604f' : s.q.length > 8 ? '#e48a45' : '#3f9a5a';
        return '<div class="ww-bar"><span><b>Server ' + (i + 1) + '</b>' + (slow && i === 2 ? ' <small>(slow)</small>' : '') + '</span><div><i style="width:' + w + '%;background:' + c + '"></i></div><b>' + s.q.length + ' queued</b></div>';
      }).join('');
      var srt = done.slice().sort(function (a, b) { return a - b; });
      var p50 = srt.length ? srt[Math.floor(srt.length * 0.5)] : 0, p99 = srt.length ? srt[Math.floor(srt.length * 0.99)] : 0;
      SD.stats(stats, [['Algorithm', ALG[alg]], ['Median wait', (p50 * 10) + ' ms'], ['p99 wait', (p99 * 10) + ' ms', p99 > 60 ? 'bad' : p99 > 20 ? 'warn' : 'ok'], ['Longest queue', Math.max.apply(null, S.map(function (s) { return s.q.length; }))]]);
    }
    var timer = setInterval(function () {
      if (!document.body.contains(host)) { clearInterval(timer); return; }
      if (!run) return;
      step(); step(); paint();
    }, 120);
    for (var i = 0; i < 60; i++) step();
    paint();
  });

  /* -------------------------------------------------- 3.4 health checks (3D story) */
  reg('health-story', function (host) {
    var A = ['users', 'lb', 's1', 's2', 's3', 'db'];
    DK.story(host, {
      layout: 'screen', height: 380,
      nodes: {
        users: { label: 'Users', kind: 'crowd', x: -8.4, z: 0, scale: 0.5 },
        lb: { label: 'Load balancer', kind: 'lb', x: -4.4, z: 0, color: C.violet },
        s1: { label: 'Server 1', x: 0, z: -3, color: C.orange, scale: 0.8 },
        s2: { label: 'Server 2', x: 0, z: 0, color: C.orange, scale: 0.8 },
        s3: { label: 'Server 3', x: 0, z: 3, color: C.orange, scale: 0.8 },
        db: { label: 'Database', kind: 'db', x: 5, z: 0 }
      },
      links: [['users', 'lb'], ['lb', 's1'], ['lb', 's2'], ['lb', 's3'], ['s1', 'db'], ['s2', 'db'], ['s3', 'db']],
      stats: [{ id: 'check', label: 'Health checks', icon: '🩺' }, { id: 'rot', label: 'In rotation', icon: '🔄' }, { id: 'users', label: 'Users see', icon: '👀' }],
      steps: [
        { title: 'All healthy', tag: 'NORMAL', show: A, links: [0, 1, 2, 3, 4, 5, 6], badges: { lb: 'GET /healthz every 5 s' },
          flows: [{ path: ['users', 'lb', 's1', 'db'], rate: 0.8, reply: true }, { path: ['users', 'lb', 's2', 'db'], rate: 0.8, reply: true }, { path: ['users', 'lb', 's3', 'db'], rate: 0.8, reply: true }],
          stats: { check: '3 / 3 passing', rot: '3 servers', users: ['normal', 'ok'] },
          html: '<p>The balancer calls each server\'s health endpoint every 5 seconds and watches real responses too.</p>' },
        { title: 'Server 2 crashes', tag: 'ACTIVE CHECK', show: A, links: [0, 1, 3, 4, 6], state: { s2: 'down' }, badges: { s2: '3 checks failed → out', lb: '' },
          flows: [{ path: ['users', 'lb', 's1', 'db'], rate: 1.1, reply: true }, { path: ['users', 'lb', 's3', 'db'], rate: 1.1, reply: true }],
          stats: { check: '2 / 3 passing', rot: '2 servers', users: ['a few errors for ~15 s', 'warn'] },
          html: '<p>After three failed checks (about 15 seconds), server 2 is removed. A layer 7 balancer can also retry the failed requests on another server, so most users never notice.</p>' },
        { title: 'A zombie server', tag: 'PASSIVE CHECK', show: A, links: [0, 1, 2, 3, 4, 5, 6], state: { s3: 'bad' }, badges: { s3: '/healthz OK, but 40% errors', lb: 'outlier → ejected for 30 s' },
          flows: [{ path: ['users', 'lb', 's1', 'db'], rate: 1, reply: true }, { path: ['users', 'lb', 's2', 'db'], rate: 1, reply: true }, { path: ['users', 'lb', 's3'], kind: 'fail', rate: 0.5 }],
          stats: { check: '3 / 3 passing (!)', rot: '2 servers', users: 'errors stop within seconds' },
          html: '<p>Server 3 passes its health check but returns errors on real requests (a bad config, a full disk). Passive checks spot the error rate and eject it for a while.</p>' },
        { title: 'Deploy with draining', tag: 'DRAINING', show: A, links: [0, 1, 2, 3, 4, 5, 6], state: { s1: 'change' }, badges: { s1: 'not ready · finishing 12 requests', s3: '', lb: 'no new requests to 1' },
          flows: [{ path: ['users', 'lb', 's2', 'db'], rate: 1.2, reply: true }, { path: ['users', 'lb', 's3', 'db'], rate: 1.2, reply: true }, { path: ['s1', 'db'], rate: 0.4, reply: true }],
          stats: { check: '3 / 3', rot: '2 servers + 1 draining', users: ['nothing', 'ok'] },
          html: '<p>Before server 1 is replaced, it reports "not ready". The balancer stops sending new requests; the 12 in progress finish; then it stops. Zero errors.</p>' },
        { title: 'The database blips: fail open', tag: 'FAIL OPEN', show: A, links: [0, 1, 2, 3, 4, 5, 6], state: { db: 'hot', s1: 'check', s2: 'check', s3: 'check' }, badges: { db: '3-second pause', s1: 'check fails', s2: 'check fails', s3: 'check fails', lb: 'all unhealthy → send anyway' },
          flows: [{ path: ['users', 'lb', 's1', 'db'], rate: 0.8, reply: true }, { path: ['users', 'lb', 's2', 'db'], rate: 0.8, reply: true }, { path: ['users', 'lb', 's3', 'db'], rate: 0.8, reply: true }],
          stats: { check: ['0 / 3 passing', 'bad'], rot: '3 servers (fail open)', users: 'a slow moment, not an outage' },
          html: '<p>If health checks depend on the database, a short database pause makes every server look broken. Ejecting all of them would cause a full outage. Better: keep checks local, and let the balancer fail open when every server fails at once.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 3.5 autoscaling over a day */
  reg('autoscale-sim', function (host) {
    var v = { target: 60, warm: 4, min: 4 };
    var stats = el('div'), box = el('div');
    host.appendChild(stats); host.appendChild(box);
    SD.slider(host, { label: 'CPU target', min: 40, max: 95, step: 5, value: v.target, fmt: function (x) { return x + '%'; } }, function (x) { v.target = x; draw(); });
    SD.slider(host, { label: 'Warm-up time', min: 1, max: 15, step: 1, value: v.warm, fmt: function (x) { return x + ' min'; } }, function (x) { v.warm = x; draw(); });
    SD.slider(host, { label: 'Minimum instances', min: 1, max: 30, step: 1, value: v.min }, function (x) { v.min = x; draw(); });
    var PER = 100;   // req/s per instance at 100%
    function load(m) {   // minutes 0..1439
      var h = m / 60, base = 300 + 900 * Math.exp(-Math.pow((h - 12.5) / 2.2, 2)) + 700 * Math.exp(-Math.pow((h - 9) / 1.4, 2)) + 500 * Math.exp(-Math.pow((h - 19.5) / 1.6, 2));
      if (h >= 20 && h < 20.5) base += 1600;   // a push notification spike
      return base;
    }
    function draw() {
      var ready = [], pending = [], cap = [], lo = [], over = 0, cost = 0, inst = v.min, lastChange = -99;
      for (var i = 0; i < v.min; i++) ready.push(0);
      for (var m = 0; m < 1440; m += 1) {
        var L = load(m);
        pending = pending.filter(function (p) { if (p <= m) { ready.push(m); return false; } return true; });
        var n = ready.length, util = L / (n * PER) * 100;
        var want = Math.max(v.min, Math.ceil(L / (PER * v.target / 100)));
        var total = n + pending.length;
        if (want > total) { for (var k = 0; k < want - total; k++) pending.push(m + v.warm); lastChange = m; }
        else if (want < n && m - lastChange > 15) { ready.splice(0, Math.min(n - want, Math.ceil((n - want) / 3))); lastChange = m; }
        if (util > 100) over++;
        cost += (n + pending.length);
        if (m % 10 === 0) { cap.push([m / 60, n * PER]); lo.push([m / 60, L]); }
      }
      box.innerHTML = SD.chart({ w: 660, h: 260, xmax: 24, ymax: 3600, xticks: [0, 6, 9, 12, 15, 18, 21, 24], yticks: [0, 1000, 2000, 3000], xfmt: function (x) { return x + ':00'; }, xlabel: 'Time of day', ylabel: 'Requests per second',
        series: [{ pts: cap, color: '#3f9a5a', width: 3, label: 'capacity' }, { pts: lo, color: '#c8611f', width: 3, label: 'load' }], label: 'Autoscaling over a day' });
      var dollars = Math.round(cost / 60 * 0.1);
      SD.stats(stats, [['Minutes overloaded', over, over > 20 ? 'bad' : over > 0 ? 'warn' : 'ok'], ['Instance-hours', Math.round(cost / 60)], ['Cost (at $0.10/h)', '$' + dollars]]);
    }
    draw();
  });

  /* -------------------------------------------------- 3.6 token bucket and friends */
  reg('token-bucket', function (host) {
    var CAP = 10, RATE = 2;   // tokens, tokens per second
    var tokens = CAP, t = 0, log = [], run = true, auto = true, rng = DK.rng(11).next;
    var stats = el('div'), vis = el('div', { class: 'ww-panel', style: 'display:flex;gap:16px;align-items:flex-end;flex-wrap:wrap' }), row = el('div', { class: 'w-row', style: 'margin-top:8px' }), cmp = el('div');
    host.appendChild(stats); host.appendChild(vis); host.appendChild(row); host.appendChild(cmp);
    function send(n) { for (var i = 0; i < n; i++) { var ok = tokens >= 1; if (ok) tokens -= 1; log.push({ t: t, ok: ok }); } paint(); }
    row.appendChild(el('button', { type: 'button', class: 'btn small', text: 'Send 1', onclick: function () { send(1); } }));
    row.appendChild(el('button', { type: 'button', class: 'btn small', text: 'Burst of 8', onclick: function () { send(8); } }));
    row.appendChild(el('button', { type: 'button', class: 'btn small', text: 'Burst of 20', onclick: function () { send(20); } }));
    var bAuto = el('button', { type: 'button', class: 'btn small', onclick: function () { auto = !auto; bAuto.textContent = auto ? 'Stop background traffic' : 'Start background traffic'; } });
    bAuto.textContent = 'Stop background traffic'; row.appendChild(bAuto);
    function paint() {
      var cells = ''; for (var i = 0; i < CAP; i++) cells += '<div style="height:16px;border-radius:4px;margin-top:3px;background:' + (i < Math.floor(tokens) ? '#e9b949' : '#efdcbc') + '"></div>';
      var recent = log.filter(function (e) { return e.t > t - 10; });
      var dots = recent.slice(-60).map(function (e) { return '<span title="' + (e.ok ? 'allowed' : 'rejected (429)') + '" style="display:inline-block;width:10px;height:10px;border-radius:50%;margin:2px;background:' + (e.ok ? '#3f9a5a' : '#c2453a') + '"></span>'; }).join('');
      vis.innerHTML = '<div style="width:90px"><b>Bucket</b><div style="display:flex;flex-direction:column-reverse">' + cells + '</div><small>' + tokens.toFixed(1) + ' / ' + CAP + ' tokens</small></div>' +
        '<div style="flex:1;min-width:220px"><b>Last 10 seconds</b> <small>(green allowed, red rejected)</small><div style="margin-top:6px;line-height:0">' + (dots || '<small>no requests yet</small>') + '</div></div>';
      var ok = recent.filter(function (e) { return e.ok; }).length;
      SD.stats(stats, [['Refill rate', RATE + ' tokens/s'], ['Burst size', CAP], ['Allowed (10 s)', ok, 'ok'], ['Rejected (10 s)', recent.length - ok, recent.length - ok ? 'bad' : null]]);
    }
    var timer = setInterval(function () {
      if (!document.body.contains(host)) { clearInterval(timer); return; }
      t += 0.1; tokens = Math.min(CAP, tokens + RATE * 0.1);
      if (auto && rng() < 0.15) send(1); else paint();
    }, 100);
    paint();
    // comparison on one fixed traffic pattern
    cmp.appendChild(el('h4', { text: 'Same traffic, four algorithms (limit: 10 per 10 s)', style: 'margin:14px 0 4px' }));
    var arr = []; for (var s = 0; s < 40; s++) { var n = (s >= 8 && s < 10) || (s >= 19 && s < 21) ? 6 : s % 3 === 0 ? 1 : 0; for (var k = 0; k < n; k++) arr.push(s + k * 0.1); }
    function fixedW(a) { var c = {}; return a.map(function (x) { var w = Math.floor(x / 10); c[w] = (c[w] || 0) + 1; return c[w] <= 10; }); }
    function sliding(a) { var acc = []; return a.map(function (x) { var n2 = acc.filter(function (y) { return y > x - 10; }).length; if (n2 < 10) { acc.push(x); return true; } return false; }); }
    function bucket(a) { var tk = 10, last = 0; return a.map(function (x) { tk = Math.min(10, tk + (x - last) * 1); last = x; if (tk >= 1) { tk--; return true; } return false; }); }
    function leaky(a) { var free = 0; return a.map(function (x) { var start = Math.max(x, free); if (start - x > 3) return false; free = start + 1; return true; }); }
    var ALG = [['Fixed window', fixedW, 'Lets 12 through around 0:19-0:20, as two windows meet.'], ['Sliding window', sliding, 'Never more than 10 in any 10 seconds.'], ['Token bucket', bucket, 'Allows the first burst from a full bucket, then about 1 per second.'], ['Leaky bucket', leaky, 'Queues and smooths: 1 per second, drops when the queue is full.']];
    ALG.forEach(function (al) {
      var res = al[1](arr), okN = res.filter(Boolean).length;
      var line = arr.map(function (x, i) { return '<span style="position:absolute;left:' + (x / 40 * 100) + '%;top:' + (res[i] ? 4 : 14) + 'px;width:7px;height:7px;border-radius:50%;background:' + (res[i] ? '#3f9a5a' : '#c2453a') + '"></span>'; }).join('');
      cmp.appendChild(el('div', { class: 'ww-bar', style: 'grid-template-columns:130px 1fr 110px', html: '<span><b>' + al[0] + '</b></span><div style="position:relative;height:26px;background:#f8ead2;border:1px solid #dfc39a">' + line + '</div><b>' + okN + ' / ' + arr.length + ' allowed</b>' }));
      cmp.appendChild(el('div', { class: 'w-note', style: 'margin:-4px 0 6px 140px', text: al[2] }));
    });
  });
})();
