/*
 * System Design course, chapter 1 widgets (Foundations). Warm, colourful style.
 */
(function () {
  'use strict';
  var C = { orange: 0xfb923c, teal: 0x2dd4bf, pink: 0xf472b6, amber: 0xfbbf24, blue: 0x60a5fa, green: 0x4ade80, violet: 0xa78bfa, red: 0xf87171, sky: 0x38bdf8, slate: 0x94a3b8 };

  /* -------------------------------------------------- 1.1 an app grows (3D story) */
  reg('growth-story', function (host) {
    DK.story(host, {
      layout: 'screen', height: 400,
      nodes: {
        users: { label: 'Users', kind: 'crowd', x: -9, z: 0, scale: 0.55 },
        cdn: { label: 'CDN', kind: 'cloud', x: -5.4, z: -3.4, color: C.sky },
        obj: { label: 'Photo storage', kind: 'box', x: -1, z: -3.8, color: C.teal, scale: 0.75 },
        lb: { label: 'Load balancer', kind: 'lb', x: -5, z: 0.4, color: C.violet },
        app: { label: 'Photo app', x: -1, z: 0.4, color: C.orange },
        app2: { label: 'Photo app 2', x: -1, z: 2.8, color: C.orange, scale: 0.85 },
        app3: { label: 'Photo app 3', x: 2.4, z: 2.8, color: C.orange, scale: 0.85 },
        cache: { label: 'Cache', kind: 'cache', x: 3, z: -1.4 },
        db: { label: 'Database', kind: 'db', x: 6.6, z: 0.4 },
        db2: { label: 'Shard 2', kind: 'db', x: 6.6, z: 3.2, scale: 0.85 },
        q: { label: 'Resize jobs', kind: 'queue', x: 3, z: 4.6 },
        wk: { label: 'Workers', x: 6.6, z: 6, color: C.pink, scale: 0.7 }
      },
      links: [['users', 'app'], ['app', 'db'], ['users', 'lb'], ['lb', 'app'], ['lb', 'app2'], ['lb', 'app3'], ['app', 'cache'], ['cache', 'db'], ['users', 'cdn'], ['cdn', 'obj'], ['app', 'q', 'async'], ['q', 'wk', 'async'], ['cache', 'db2'], ['app2', 'cache'], ['app3', 'cache']],
      stats: [{ id: 'users', label: 'Users', icon: '👥' }, { id: 'rps', label: 'Peak requests/s', icon: '📈' }, { id: 'neck', label: 'Bottleneck', icon: '🚧' }],
      steps: [
        { title: 'A hundred users', tag: '100', show: ['users', 'app', 'db'], links: [0, 1], minSpan: 14,
          flows: [{ path: ['users', 'app', 'db'], rate: 0.8, reply: true }],
          stats: { users: '100', rps: '2', neck: ['none yet', 'ok'] },
          html: '<p>One server and one database. It is cheap, simple and completely fine. Building anything bigger now would waste months.</p>' },
        { title: 'The server runs out of CPU', tag: '50,000', show: ['users', 'app', 'db'], links: [0, 1], minSpan: 14, state: { app: 'hot' }, badges: { app: 'CPU 98%' },
          flows: [{ path: ['users', 'app', 'db'], rate: 2.2, reply: true }, { path: ['users', 'app'], kind: 'fail', rate: 0.6 }],
          stats: { users: '50k', rps: '600', neck: ['app server CPU', 'bad'] },
          html: '<p>Pages get slow and some requests time out. The app server is the bottleneck: it is the first part to reach 100%. One server is also a single point of failure.</p>' },
        { title: 'Scale out behind a load balancer', tag: '200,000', show: ['users', 'lb', 'app', 'app2', 'app3', 'db'], links: [2, 3, 4, 5, 1], state: { lb: 'new', app2: 'new', app3: 'new', db: 'hot' }, badges: { app2: '', app3: '', lb: '', db: 'reads 90% of load' },
          flows: [{ path: ['users', 'lb', 'app', 'db'], rate: 1.2, reply: true }, { path: ['users', 'lb', 'app2'], rate: 1, reply: true }, { path: ['users', 'lb', 'app3'], rate: 1, reply: true }],
          stats: { users: '200k', rps: '2,500', neck: ['database reads', 'warn'] },
          html: '<p>Three stateless app replicas behind a load balancer fix the CPU problem and survive one server dying. The bottleneck moves: now the database is busy answering the same popular reads over and over.</p>' },
        { title: 'Cache the reads, CDN the photos', tag: '5 million', show: ['users', 'lb', 'app', 'app2', 'app3', 'cache', 'db', 'cdn', 'obj'], links: [2, 3, 4, 5, 6, 7, 8, 9, 13, 14], state: { cache: 'new', cdn: 'new', obj: 'new' }, badges: { cache: '90% hit rate', cdn: 'photos near users', db: '', lb: '', app2: '', app3: '' },
          flows: [{ path: ['users', 'cdn', 'obj'], kind: 'evt', rate: 1.2 }, { path: ['users', 'lb', 'app', 'cache'], rate: 1.2, reply: true }, { path: ['cache', 'db'], rate: 0.3, reply: true }],
          stats: { users: '5M', rps: '60,000', neck: ['photo bandwidth → solved', 'ok'] },
          html: '<p>A cache answers most reads from memory, and a CDN serves the big photo files from locations near users, so they never touch the app servers. Each move removes one bottleneck.</p>' },
        { title: 'Queues and split data', tag: '100 million', show: ['users', 'lb', 'app', 'app2', 'app3', 'cache', 'db', 'db2', 'cdn', 'obj', 'q', 'wk'], links: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14], state: { q: 'new', wk: 'new', db2: 'new' }, badges: { q: 'resize later', db2: 'data split by user', cache: '', cdn: '' },
          flows: [{ path: ['users', 'lb', 'app', 'cache', 'db'], rate: 1, reply: true }, { path: ['app', 'q', 'wk'], kind: 'evt', rate: 0.8 }, { path: ['cache', 'db2'], rate: 0.6, reply: true }, { path: ['users', 'cdn', 'obj'], kind: 'evt', rate: 1 }],
          stats: { users: '100M', rps: '1M+', neck: ['writes → sharded', 'ok'] },
          html: '<p>Slow work (resizing photos) moves to a queue and workers, so uploads return fast. One database can no longer take all the writes, so data is split across shards. Real systems this size also run in several regions (Chapter 7).</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 1.2 the design loop on a parking app (3D story) */
  reg('process-story', function (host) {
    DK.story(host, {
      layout: 'screen', height: 400,
      zones: {
        hot: { label: 'Driver path (reads)', x: 0.4, z: -1.8, w: 14.4, d: 4.6, color: C.sky },
        sens: { label: 'Sensor path (async writes)', x: 0.4, z: 3.6, w: 14.4, d: 4, color: C.pink }
      },
      nodes: {
        drv: { label: 'Drivers', kind: 'crowd', x: -6.6, z: -1.2, scale: 0.45 },
        lb: { label: 'Load balancer', kind: 'lb', x: -3.4, z: -1.2, color: C.violet },
        api: { label: 'Parking API', x: 0, z: -1.2, color: C.orange },
        cache: { label: 'Free counts', kind: 'cache', x: 3.2, z: -2.6 },
        db: { label: 'Bookings DB', kind: 'db', x: 6.4, z: -1.2 },
        pay: { label: 'Payments', kind: 'box', x: 3.2, z: 0.4, color: C.slate, scale: 0.7 },
        sen: { label: 'Bay sensors', kind: 'chip', x: -6.6, z: 3.8, color: C.teal, scale: 1.4 },
        q: { label: 'Sensor events', kind: 'queue', x: -1.4, z: 3.8 },
        wk: { label: 'Count updater', x: 3.2, z: 3.8, color: C.pink, scale: 0.75 }
      },
      links: [['drv', 'api'], ['api', 'db'], ['drv', 'lb'], ['lb', 'api'], ['api', 'cache'], ['api', 'pay'], ['sen', 'q', 'async'], ['q', 'wk', 'async'], ['wk', 'cache']],
      stats: [{ id: 'step', label: 'Method step', icon: '🧭' }, { id: 'know', label: 'What we know', icon: '📋' }],
      steps: [
        { title: 'Requirements', tag: 'STEP 1', show: ['drv', 'sen'], links: [], zones: [], minSpan: 14, badges: { drv: 'find, book, pay', sen: 'car in / car out' },
          stats: { step: '1 · requirements', know: 'find space, book, pay; sensors report' },
          html: '<p>Drivers find a free bay, book it and pay. Sensors in each bay report arrivals and departures. Out of scope: monthly permits, enforcement. Two bays must never be booked by two drivers.</p>' },
        { title: 'Estimates', tag: 'STEP 2', show: ['drv', 'sen'], links: [], zones: [], minSpan: 14, badges: { drv: '300 searches/s at 8 am', sen: '40,000 bays · 50 events/s' },
          stats: { step: '2 · estimates', know: ['reads ≫ writes for drivers', 'ok'] },
          html: '<p>50,000 drivers a day, most at 8 am: about 300 searches per second at peak, but only 10 bookings per second. 40,000 sensors send about 50 events per second, all day. Two very different workloads.</p>' },
        { title: 'API and data', tag: 'STEPS 3-4', show: ['drv', 'api', 'db', 'sen'], links: [0, 1], zones: [], state: { api: 'new', db: 'new' }, badges: { api: 'GET /lots/{id}/free · POST /bookings', db: 'bookings: small, must be exact', sen: '' },
          flows: [{ path: ['drv', 'api', 'db'], rate: 1, reply: true }],
          stats: { step: '3-4 · API and data', know: 'free counts: stale OK; bookings: exact' },
          html: '<p>Two main calls: read the free count of a lot, and create a booking. Free counts can be a few seconds stale; bookings must be exact, so they live in a database with a uniqueness rule per bay and time.</p>' },
        { title: 'High-level design', tag: 'STEP 5', show: ['drv', 'lb', 'api', 'cache', 'db', 'pay', 'sen', 'q', 'wk'], links: [2, 3, 1, 4, 5, 6, 7, 8], zones: ['hot', 'sens'], state: { lb: 'new', cache: 'new', q: 'new', wk: 'new', pay: 'new' }, badges: { api: '', db: '' },
          flows: [{ path: ['drv', 'lb', 'api', 'cache'], rate: 1.2, reply: true }, { path: ['sen', 'q', 'wk', 'cache'], kind: 'evt', rate: 0.9 }, { path: ['api', 'db'], rate: 0.4, reply: true }],
          stats: { step: '5 · high level', know: 'two paths, separated' },
          html: '<p>The driver path reads counts from a cache and writes bookings to the database. The sensor path is asynchronous: sensors drop events in a queue, and a worker updates the counts. A flood of sensor events can never slow drivers down.</p>' },
        { title: 'Deep dive and bottlenecks', tag: 'STEPS 6-7', show: ['drv', 'lb', 'api', 'cache', 'db', 'pay', 'sen', 'q', 'wk'], links: [2, 3, 1, 4, 5, 6, 7, 8], zones: ['hot', 'sens'], state: { pay: 'down', db: 'check' }, badges: { pay: 'provider down?', db: 'unique per bay ✓', api: 'pay within 10 min' },
          flows: [{ path: ['drv', 'lb', 'api', 'db'], rate: 1, reply: true }, { path: ['api', 'pay'], kind: 'fail', rate: 0.6 }],
          stats: { step: '6-7 · deep dive + failures', know: ['payment outage handled', 'ok'] },
          html: '<p>Deep dive on the risky parts: double bookings (a unique rule in the database) and the payment provider failing. Decision: hold the booking and let the driver pay within 10 minutes, so a payment outage does not stop parking.</p>' },
        { title: 'Iterate', tag: 'STEP 8 → 1', show: ['drv', 'lb', 'api', 'cache', 'db', 'pay', 'sen', 'q', 'wk'], links: [2, 3, 1, 4, 5, 6, 7, 8], zones: ['hot', 'sens'], state: { sen: 'change' }, badges: { sen: 'new: 3 more cities', pay: '', db: '', api: '' },
          flows: [{ path: ['sen', 'q', 'wk', 'cache'], kind: 'evt', rate: 1.6 }, { path: ['drv', 'lb', 'api', 'cache'], rate: 1, reply: true }],
          stats: { step: '8 · iterate', know: 'back to requirements' },
          html: '<p>A new requirement arrives: three more cities next year. Back to step 1. Because the paths are separate, the sensor path can grow (more workers, a partitioned stream) without touching the driver path.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 1.3 sort requirement cards */
  reg('req-sorter', function (host) {
    SD.sorter(host, {
      buckets: ['Functional', 'Scale', 'Quality'],
      cards: [
        { text: 'Users upload photos', bucket: 'Functional', why: 'Something the system does.' },
        { text: 'Followers see new photos in a feed', bucket: 'Functional', why: 'Something the system does.' },
        { text: '20 million daily users', bucket: 'Scale', why: 'A volume.' },
        { text: 'Each user views 80 photos a day', bucket: 'Scale', why: 'A rate that drives read load.' },
        { text: 'Photos are kept forever', bucket: 'Scale', why: 'Retention drives storage size.' },
        { text: 'Feed loads in under 300 ms at p99', bucket: 'Quality', why: 'A latency target.' },
        { text: 'An uploaded photo is never lost', bucket: 'Quality', why: 'Durability.' },
        { text: 'Users can like a photo', bucket: 'Functional', why: 'Something the system does.' },
        { text: '99.95% availability per month', bucket: 'Quality', why: 'An availability target.' }
      ]
    });
  });

  /* -------------------------------------------------- 1.4 latency as walking distance (3D story) */
  reg('latency-walk', function (host) {
    var ITEMS = [
      { id: 'l1', label: 'L1 cache', t: '1 s', x: -8 },
      { id: 'ram', label: 'RAM read', t: '1.7 min', x: -5.6 },
      { id: 'mb', label: '1 MB from RAM', t: '3 hours', x: -3.2 },
      { id: 'ssd', label: 'SSD read', t: '1 day', x: -0.8 },
      { id: 'dc', label: 'Data-centre round trip', t: '6 days', x: 1.6 },
      { id: 'disk', label: 'Disk seek', t: '4 months', x: 4 },
      { id: 'sea', label: 'Europe ↔ US', t: '2.5 years', x: 6.4 }
    ];
    var nodes = { me: { label: 'CPU', x: -10.4, z: 0, color: C.orange, scale: 0.7 } };
    var kinds = { l1: ['chip', C.amber], ram: ['box', C.green], mb: ['box', C.teal], ssd: ['slab', C.blue], dc: ['tower', C.violet], disk: ['db', C.pink], sea: ['cloud', C.sky] };
    ITEMS.forEach(function (it, i) { nodes[it.id] = { label: it.label, kind: kinds[it.id][0], color: kinds[it.id][1], x: it.x, z: (i % 2 ? 1.4 : -1.4), scale: it.id === 'ssd' ? 0.5 : 0.75 }; });
    var steps = [], shown = ['me'];
    ITEMS.forEach(function (it, i) {
      shown = shown.concat([it.id]);
      var badges = {}; ITEMS.slice(0, i + 1).forEach(function (p) { badges[p.id] = p.t; }); var st = {}; st[it.id] = 'new';
      var TXT = [
        'Reading from the CPU\'s own cache takes about a nanosecond. In our stretched time, one second.',
        'Main memory is about 100 times slower: under two minutes. Still fast enough to read millions of times a second.',
        'Reading a whole megabyte from memory: a few hours. Big values cost real time even in RAM.',
        'A random read from a fast SSD: about a day. This is why a cache in memory beats a database on disk.',
        'A round trip to another machine in the same data centre: almost a week. Every network hop costs more than many memory reads.',
        'A spinning hard disk has to move its head: months. Avoid random reads on old disks.',
        'A round trip across the Atlantic: two and a half years. Light in fibre cannot go faster. Put data and servers near users.'
      ];
      steps.push({ title: it.label + ': ' + it.t, tag: (i + 1) + ' / 7', show: shown.slice(), links: [], state: st, badges: badges, minSpan: 9 + i * 1.2,
        stats: { op: it.label, real: ['1 ns', '100 ns', '10 µs', '100 µs', '0.5 ms', '10 ms', '80 ms'][i], felt: it.t }, html: '<p>' + TXT[i] + '</p>' });
    });
    DK.story(host, { layout: 'screen', height: 360, nodes: nodes, links: [], stats: [{ id: 'op', label: 'Operation', icon: '⚙️' }, { id: 'real', label: 'Real time', icon: '⏱' }, { id: 'felt', label: 'If 1 ns = 1 s', icon: '🚶' }], steps: steps });
  });

  /* -------------------------------------------------- 1.4 estimator calculator */
  reg('estimator', function (host) {
    var stats = el('div'), out = el('div', { class: 'ww-panel' });
    host.appendChild(stats);
    var v = {};
    function sl(key, o) { v[key] = o.value; return SD.slider(host, o, function (x) { v[key] = x; draw(); }); }
    var dauSteps = [1e4, 1e5, 1e6, 1e7, 1e8, 1e9];
    sl('dau', { label: 'Daily active users', min: 0, max: 5, step: 1, value: 3, fmt: function (i) { return SD.fmt(dauSteps[i]); } });
    sl('act', { label: 'Requests per user per day', min: 1, max: 200, step: 1, value: 20 });
    sl('peak', { label: 'Peak factor', min: 1, max: 10, step: 0.5, value: 3, fmt: function (x) { return x + '×'; } });
    sl('size', { label: 'Response size (KB)', min: 1, max: 2000, step: 1, value: 50 });
    sl('wr', { label: 'Writes (% of requests)', min: 0, max: 100, step: 1, value: 5, fmt: function (x) { return x + '%'; } });
    sl('obj', { label: 'Size of each write (KB)', min: 1, max: 5000, step: 1, value: 10 });
    host.appendChild(out);
    function draw() {
      var dau = dauSteps[v.dau], perDay = dau * v.act, avg = perDay / 86400, peak = avg * v.peak;
      var bw = peak * v.size * 1000 * 8, store = perDay * v.wr / 100 * v.obj * 1000 * 365;
      var servers = Math.ceil(peak / (500 * 0.7));
      SD.stats(stats, [['Average req/s', SD.fmt(avg)], ['Peak req/s', SD.fmt(peak), peak > 1e5 ? 'warn' : null], ['Peak bandwidth', SD.bits(bw), bw > 1e10 ? 'warn' : null], ['New data per year', SD.bytes(store)]]);
      out.innerHTML = '<b>What it means:</b> about <b>' + SD.fmt(servers) + '</b> app servers at peak (500 req/s each, kept 70% busy)' +
        (bw > 1e10 ? '; over 10 Gbit/s of responses, so a CDN is a must' : '') +
        (store > 1e14 ? '; over 100 TB a year, so plan object storage and data splitting' : '') + '.';
    }
    draw();
  });

  /* -------------------------------------------------- 1.5 latency histogram that fills live */
  reg('latency-histogram', function (host) {
    var MODES = [{ n: 'Healthy', tail: 0.01 }, { n: 'Busy (GC pauses)', tail: 0.06 }, { n: 'Slow dependency', tail: 0.15 }];
    var mode = 0, data = [], rng = DK.rng(7).next, p = { a: 50, b: 95, c: 99 };
    var stats = el('div'), svgBox = el('div');
    SD.tabs(host, MODES.map(function (m) { return m.n; }), function (i) { mode = i; data = []; rng = DK.rng(7 + i).next; });
    host.appendChild(stats); host.appendChild(svgBox);
    var slider = SD.slider(host, { label: 'Movable marker (percentile)', min: 50, max: 99.9, step: 0.1, value: 90, fmt: function (x) { return 'p' + x; } }, function () { paint(); });
    var row = el('div', { class: 'w-row' }); var run = true;
    var bp = el('button', { type: 'button', class: 'btn small', text: 'Pause', onclick: function () { run = !run; bp.textContent = run ? 'Pause' : 'Resume'; } });
    row.appendChild(bp); row.appendChild(el('button', { type: 'button', class: 'btn small', text: 'Clear', onclick: function () { data = []; paint(); } })); host.appendChild(row);
    function sample() {
      var u = rng(), base = 20 + 25 * (-Math.log(1 - rng() * 0.999)) * 0.6 + rng() * 10;
      if (u < MODES[mode].tail) base += 150 + rng() * (mode === 2 ? 700 : 400);
      return Math.min(599, base);
    }
    function pct(sorted, q) { if (!sorted.length) return 0; return sorted[Math.min(sorted.length - 1, Math.floor(q / 100 * sorted.length))]; }
    function paint() {
      var sorted = data.slice().sort(function (a, b) { return a - b; });
      var avg = data.reduce(function (s, x) { return s + x; }, 0) / (data.length || 1);
      var bins = []; for (var i = 0; i < 60; i++) bins.push(0);
      data.forEach(function (x) { bins[Math.min(59, Math.floor(x / 10))]++; });
      var mx = Math.max(5, Math.max.apply(null, bins));
      var bars = bins.map(function (c, i) { return { x0: i * 10, x1: i * 10 + 10, y: c, color: i * 10 >= pct(sorted, 99) ? '#d9604f' : i * 10 >= pct(sorted, 95) ? '#e48a45' : '#e9b949' }; });
      var m = slider.get();
      svgBox.innerHTML = SD.chart({ w: 640, h: 250, xmax: 600, ymax: mx * 1.15, xticks: [0, 100, 200, 300, 400, 500, 600], yticks: [], xfmt: function (x) { return x + ' ms'; }, xlabel: 'Response time', ylabel: 'Requests', bars: bars,
        marks: [{ x: avg, color: '#3f7fb8', label: 'average', row: 0 }, { x: pct(sorted, 50), color: '#3f9a5a', label: 'p50', row: 1 }, { x: pct(sorted, 99), color: '#c2453a', label: 'p99', row: 2 }, { x: pct(sorted, m), color: '#8b6bbf', label: 'p' + m, row: 3 }], label: 'Latency histogram' });
      SD.stats(stats, [['Requests', data.length], ['Average', Math.round(avg) + ' ms'], ['p50', Math.round(pct(sorted, 50)) + ' ms', 'ok'], ['p95', Math.round(pct(sorted, 95)) + ' ms', 'warn'], ['p99', Math.round(pct(sorted, 99)) + ' ms', 'bad']]);
    }
    var timer = setInterval(function () {
      if (!document.body.contains(host)) { clearInterval(timer); return; }
      if (!run || data.length >= 4000) return;
      for (var i = 0; i < 40; i++) data.push(sample());
      paint();
    }, 120);
    for (var i = 0; i < 400; i++) data.push(sample());
    paint();
  });

  /* -------------------------------------------------- 1.5 a server filling up (3D lab) */
  reg('queue-lab', function (host) {
    DK.lab(host, {
      design: { nodes: [{ id: 'users', type: 'client', x: 40, y: 140 }, { id: 'lb', type: 'lb', x: 260, y: 140 }, { id: 'api', type: 'service', x: 480, y: 140, label: 'API', props: { replicas: 2 } }, { id: 'cache', type: 'cache', x: 700, y: 140, props: { hitRate: 0.95 } }], edges: [{ from: 'users', to: 'lb' }, { from: 'lb', to: 'api' }, { from: 'api', to: 'cache' }] },
      rps: 40, rpsMax: 120, rpsStep: 5, height: 360, targets: { p99Max: 300, errorMax: 0.01 },
      hint: 'Two replicas handle about 100 requests per second. Raise the traffic slowly past 70, 90 and 100, and watch p99.'
    });
  });

  /* -------------------------------------------------- 1.6 why scaling curves bend */
  reg('scale-curve', function (host) {
    var v = { cap: 1200, serial: 2, coord: 0.2 };
    var stats = el('div'), box = el('div');
    host.appendChild(stats); host.appendChild(box);
    SD.slider(host, { label: 'Shared database limit (req/s)', min: 300, max: 3000, step: 100, value: v.cap }, function (x) { v.cap = x; draw(); });
    SD.slider(host, { label: 'Serial part of the work', min: 0, max: 20, step: 1, value: v.serial, fmt: function (x) { return x + '%'; } }, function (x) { v.serial = x; draw(); });
    SD.slider(host, { label: 'Coordination cost', min: 0, max: 1, step: 0.05, value: v.coord, fmt: function (x) { return x ? (x * 100).toFixed(0) + ' units' : 'none'; } }, function (x) { v.coord = x; draw(); });
    var PER = 100;
    function real(n) {
      var s = v.serial / 100, amdahl = n / (1 + s * (n - 1));
      var usl = amdahl / (1 + v.coord * 0.01 * n * (n - 1));
      return Math.min(v.cap, PER * usl);
    }
    function draw() {
      var ideal = [], act = [], best = 0, bestN = 1;
      for (var n = 1; n <= 40; n++) { if (n <= 36) ideal.push([n, PER * n]); var r = real(n); act.push([n, r]); if (r > best + 0.5) { best = r; bestN = n; } }
      box.innerHTML = SD.chart({ w: 640, h: 260, xmin: 1, xmax: 40, ymax: 4200, xticks: [1, 10, 20, 30, 40], yticks: [0, 1000, 2000, 3000, 4000], xlabel: 'App servers', ylabel: 'Throughput (req/s)',
        series: [{ pts: ideal, color: '#d6b585', dash: '6 5', label: 'ideal (linear)' }, { pts: act, color: '#c8611f', width: 4, label: 'real' }],
        hlines: [{ y: v.cap, color: '#3f9a5a', label: 'database limit' }], marks: [{ x: bestN, color: '#8b6bbf', label: 'best: ' + bestN + ' servers' }], label: 'Throughput against servers' });
      var why = real(40) >= v.cap - 1 ? 'the shared database' : v.coord > 0 && real(40) < best - 1 ? 'coordination costs (more servers make it slower)' : v.serial ? 'the serial part (Amdahl)' : 'nothing: scaling is linear';
      SD.stats(stats, [['Best throughput', SD.fmt(best) + ' req/s'], ['Servers worth adding', bestN], ['What limits it', why, why.indexOf('nothing') === 0 ? 'ok' : 'warn']]);
    }
    draw();
  });

  /* -------------------------------------------------- 1.7 nines and downtime */
  reg('nines-downtime', function (host) {
    var stats = el('div'), bars = el('div', { class: 'ww-panel' });
    host.appendChild(stats);
    var LEVELS = [90, 99, 99.5, 99.9, 99.95, 99.99, 99.999, 99.9999];
    var s = SD.slider(host, { label: 'Availability', min: 0, max: LEVELS.length - 1, step: 1, value: 3, fmt: function (i) { return LEVELS[i] + '%'; } }, draw);
    host.appendChild(bars);
    function t(min) { return min >= 1440 ? (min / 1440).toFixed(1) + ' days' : min >= 60 ? (min / 60).toFixed(1) + ' hours' : min >= 1 ? min.toFixed(1) + ' min' : Math.round(min * 60) + ' s'; }
    function draw() {
      var a = LEVELS[s.get()], down = 1 - a / 100;
      var y = down * 525960, m = down * 43830, w = down * 10080, d = down * 1440;
      SD.stats(stats, [['Per year', t(y), y > 600 ? 'bad' : y > 60 ? 'warn' : 'ok'], ['Per month', t(m)], ['Per week', t(w)], ['Per day', t(d)]]);
      var how = a < 99.9 ? 'A person can notice and fix problems by hand.' : a < 99.99 ? 'Needs replicas, health checks and fast rollbacks.' : a < 99.999 ? 'Needs automatic failover across zones; no time for a human to react.' : 'Needs automatic everything, several regions, and very careful changes. Very expensive.';
      bars.innerHTML = '<b>What it takes:</b> ' + how;
    }
    draw();
  });

  /* -------------------------------------------------- 1.7 build a chain */
  reg('chain-builder', function (host) {
    var PARTS = [{ n: 'Load balancer', a: 99.99 }, { n: 'API service', a: 99.5 }, { n: 'Payment service', a: 99.9 }, { n: 'Database', a: 99.95 }, { n: 'External API', a: 99.5 }];
    var chain = [{ i: 0, k: 1 }, { i: 1, k: 1 }, { i: 3, k: 1 }];
    var stats = el('div'), list = el('div'), add = el('div', { class: 'ww-choices', style: 'margin-top:8px' });
    host.appendChild(stats); host.appendChild(list);
    host.appendChild(el('div', { class: 'w-note', text: 'Add parts to the request path. Use + and − to run copies side by side.' }));
    host.appendChild(add);
    PARTS.forEach(function (p, i) { add.appendChild(el('button', { type: 'button', class: 'ww-choice', text: '+ ' + p.n + ' (' + p.a + '%)', onclick: function () { if (chain.length < 7) { chain.push({ i: i, k: 1 }); draw(); } } })); });
    function draw() {
      list.innerHTML = '';
      var total = 1;
      chain.forEach(function (c, j) {
        var p = PARTS[c.i], g = DK.parallel(p.a / 100, c.k); total *= g;
        var r = el('div', { class: 'ww-bar' });
        r.appendChild(el('span', { html: '<b>' + esc(p.n) + '</b> × ' + c.k + (c.k > 1 ? ' <small>(side by side)</small>' : '') }));
        var bar = el('div'); bar.appendChild(el('i', { style: 'width:' + Math.max(4, Math.min(100, (g * 100 - 99) * 100)) + '%;background:' + (g >= 0.9999 ? '#3f9a5a' : g >= 0.999 ? '#e9b949' : '#d9604f') })); r.appendChild(bar);
        var ctl = el('span', { style: 'display:flex;gap:4px;align-items:center;justify-content:flex-end' });
        ctl.appendChild(el('b', { text: (g * 100).toFixed(g >= 0.99999 ? 5 : 3) + '%' }));
        ctl.appendChild(el('button', { type: 'button', class: 'ww-choice', 'aria-label': 'one more copy of ' + p.n, text: '+', onclick: function () { if (c.k < 4) { c.k++; draw(); } } }));
        ctl.appendChild(el('button', { type: 'button', class: 'ww-choice', 'aria-label': 'one fewer copy of ' + p.n, text: '−', onclick: function () { if (c.k > 1) c.k--; else chain.splice(j, 1); draw(); } }));
        r.appendChild(ctl); list.appendChild(r);
      });
      var down = (1 - total) * 525960;
      SD.stats(stats, [['Path availability', (total * 100).toFixed(4) + '%', total >= 0.9995 ? 'ok' : total >= 0.999 ? 'warn' : 'bad'], ['Downtime per year', down >= 60 ? (down / 60).toFixed(1) + ' hours' : down.toFixed(1) + ' min'], ['Parts in series', chain.length]]);
    }
    draw();
  });

  /* -------------------------------------------------- 1.8 the building blocks (3D story legend) */
  reg('blocks-story', function (host) {
    var T = DK.TYPES;
    function d(t) { return T[t].desc; }
    DK.story(host, {
      layout: 'screen', height: 380,
      zones: {
        edge: { label: 'Near the user', x: -6.4, z: -1.4, w: 6.4, d: 7.8, color: C.sky },
        app: { label: 'Compute', x: 0, z: -1.4, w: 5.6, d: 7.8, color: C.orange },
        data: { label: 'Data', x: 6.8, z: -1.4, w: 7, d: 7.8, color: C.green }
      },
      nodes: {
        users: { label: 'Users', kind: 'crowd', x: -11.4, z: 0.4, scale: 0.45 },
        dns: { label: 'DNS', kind: 'tower', x: -8, z: -1.6, color: C.teal, scale: 0.6 },
        cdn: { label: 'CDN', kind: 'cloud', x: -5, z: -1.6, color: C.sky },
        lb: { label: 'Load balancer', kind: 'lb', x: -6.4, z: 1.6, color: C.violet },
        svc: { label: 'Service', x: -1, z: -1.4, color: C.orange },
        wk: { label: 'Worker', x: 1.4, z: 1.6, color: C.pink, scale: 0.8 },
        q: { label: 'Queue', kind: 'queue', x: -1.2, z: 1.6 },
        cache: { label: 'Cache', kind: 'cache', x: 4.6, z: -1.6 },
        db: { label: 'Database', kind: 'db', x: 7.6, z: -1.4 },
        rep: { label: 'Read replica', kind: 'db', x: 9.6, z: 1.6, scale: 0.8, color: C.teal },
        obj: { label: 'Object storage', kind: 'box', x: 5, z: 1.6, color: C.teal, scale: 0.75 }
      },
      links: [['users', 'dns'], ['users', 'cdn'], ['users', 'lb'], ['lb', 'svc'], ['svc', 'q', 'async'], ['q', 'wk', 'async'], ['svc', 'cache'], ['cache', 'db'], ['db', 'rep', 'async'], ['cdn', 'obj'], ['wk', 'obj']],
      stats: [{ id: 'block', label: 'Block', icon: '🧱' }, { id: 'where', label: 'Covered in', icon: '📖' }],
      steps: [
        { title: 'Near the user', tag: 'EDGE', show: ['users', 'dns', 'cdn', 'lb'], links: [0, 1, 2], zones: ['edge'], state: { dns: 'new', cdn: 'new', lb: 'new' }, badges: { dns: 'name → address', cdn: 'copies near users', lb: 'spreads requests' },
          flows: [{ path: ['users', 'lb'], rate: 1 }, { path: ['users', 'cdn'], kind: 'evt', rate: 0.8 }],
          stats: { block: 'DNS · CDN · load balancer', where: 'Chapters 2 and 3' },
          html: '<p><b>DNS</b>: ' + d('dns') + ' <b>CDN</b>: ' + d('cdn') + ' <b>Load balancer</b>: ' + d('lb') + '</p>' },
        { title: 'Compute', tag: 'COMPUTE', show: ['users', 'lb', 'svc', 'q', 'wk'], links: [2, 3, 4, 5], zones: ['edge', 'app'], state: { svc: 'new', q: 'new', wk: 'new' }, badges: { svc: '≈ 50 req/s per replica here', q: 'holds jobs', wk: 'background work', lb: '' },
          flows: [{ path: ['users', 'lb', 'svc'], rate: 1, reply: true }, { path: ['svc', 'q', 'wk'], kind: 'evt', rate: 0.7 }],
          stats: { block: 'service · queue · worker', where: 'Chapters 3 and 6' },
          html: '<p><b>Service</b>: ' + d('service') + ' <b>Queue</b>: ' + d('queue') + ' <b>Worker</b>: ' + d('worker') + '</p>' },
        { title: 'Data', tag: 'DATA', show: ['users', 'lb', 'svc', 'q', 'wk', 'cache', 'db', 'rep', 'obj'], links: [2, 3, 4, 5, 6, 7, 8, 10], zones: ['edge', 'app', 'data'], state: { cache: 'new', db: 'new', rep: 'new', obj: 'new' }, badges: { cache: '~1 ms', db: 'takes writes', rep: '', obj: '', svc: '', q: '', wk: '' },
          flows: [{ path: ['users', 'lb', 'svc', 'cache', 'db'], rate: 1, reply: true }, { path: ['db', 'rep'], kind: 'evt', rate: 0.6 }],
          stats: { block: 'cache · database · replica · object storage', where: 'Chapters 4 and 5' },
          html: '<p><b>Cache</b>: ' + d('cache') + ' <b>Database</b>: ' + d('db') + ' <b>Read replica</b>: ' + d('replica') + ' <b>Object storage</b>: ' + d('objectstore') + '</p>' },
        { title: 'All together', tag: 'THE CANVAS', show: ['users', 'dns', 'cdn', 'lb', 'svc', 'q', 'wk', 'cache', 'db', 'rep', 'obj'], links: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], zones: ['edge', 'app', 'data'],
          flows: [{ path: ['users', 'lb', 'svc', 'cache', 'db'], rate: 1, reply: true }, { path: ['users', 'cdn', 'obj'], kind: 'evt', rate: 0.8 }, { path: ['svc', 'q', 'wk', 'obj'], kind: 'evt', rate: 0.5 }],
          stats: { block: 'every block on the canvas', where: 'the whole course' },
          html: '<p>These are the blocks on the design canvas. Each one has a capacity, a latency and a cost, so the simulator can push traffic through your designs. Solid lines wait; dashed lines hand work off.</p>' }
      ]
    });
  });
})();
