/*
 * System Design course, chapter 4 widgets (Caching).
 */
(function () {
  'use strict';
  var C = { orange: 0xfb923c, teal: 0x2dd4bf, pink: 0xf472b6, amber: 0xfbbf24, blue: 0x60a5fa, green: 0x4ade80, violet: 0xa78bfa, red: 0xf87171, sky: 0x38bdf8, slate: 0x94a3b8 };

  /* -------------------------------------------------- 4.1 a cache at every layer (3D story) */
  reg('cache-layers-story', function (host) {
    var A = ['user', 'bc', 'cdn', 'gw', 'app', 'mem', 'dist', 'db'];
    var L = [['user', 'bc'], ['bc', 'cdn'], ['cdn', 'gw'], ['gw', 'app'], ['app', 'mem'], ['app', 'dist'], ['dist', 'db']];
    function fl(upTo) { var p = ['user', 'bc', 'cdn', 'gw', 'app', 'dist', 'db'].slice(0, upTo); return [{ path: p, rate: 1.2, reply: true }]; }
    DK.story(host, {
      layout: 'screen', height: 380,
      nodes: {
        user: { label: 'User', kind: 'crowd', x: -9.6, z: 0, scale: 0.4 },
        bc: { label: 'Browser cache', kind: 'box', x: -6.8, z: 0, color: C.blue, scale: 0.55 },
        cdn: { label: 'CDN edge', kind: 'cloud', x: -3.8, z: 0, color: C.sky },
        gw: { label: 'Gateway cache', kind: 'lb', x: -0.8, z: 0, color: C.violet },
        app: { label: 'App server', x: 2.2, z: 0, color: C.orange, scale: 0.8 },
        mem: { label: 'In-process cache', kind: 'cache', x: 2.2, z: -3, color: C.amber, scale: 0.6 },
        dist: { label: 'Distributed cache', kind: 'cache', x: 5.4, z: 0 },
        db: { label: 'Database', sub: 'buffer cache', kind: 'db', x: 8.4, z: 0 }
      },
      links: L,
      stats: [{ id: 'hit', label: 'Answered by', icon: '🎯' }, { id: 'lat', label: 'Latency', icon: '⏱' }, { id: 'saved', label: 'Work skipped', icon: '✂️' }],
      steps: [
        { title: 'Browser cache hit', tag: 'LAYER 1', show: A, links: [0], state: { bc: 'pass' }, badges: { bc: 'hit: logo.png' }, flows: [{ path: ['user', 'bc'], rate: 1.4, reply: true }],
          stats: { hit: 'browser', lat: ['0 ms', 'ok'], saved: 'everything' },
          html: '<p>The image was downloaded yesterday with <code>Cache-Control: max-age</code>. The browser does not even use the network.</p>' },
        { title: 'CDN hit', tag: 'LAYER 2', show: A, links: [0, 1], state: { cdn: 'pass' }, badges: { cdn: 'hit: /products/42 page' }, flows: fl(3),
          stats: { hit: 'CDN edge', lat: ['15 ms', 'ok'], saved: 'gateway, app, data' },
          html: '<p>A public product page is cached at the nearest edge. The request never reaches your data centre.</p>' },
        { title: 'Gateway cache hit', tag: 'LAYER 3', show: A, links: [0, 1, 2], state: { gw: 'pass' }, badges: { gw: 'hit: GET /api/categories' }, flows: fl(4),
          stats: { hit: 'gateway', lat: ['40 ms', 'ok'], saved: 'app and data' },
          html: '<p>A public API response, identical for everyone, is cached in the gateway for 30 seconds.</p>' },
        { title: 'In-process hit', tag: 'LAYER 4', show: A, links: [0, 1, 2, 3, 4], state: { mem: 'pass' }, badges: { mem: 'hit: currency rates' }, flows: [{ path: ['user', 'bc', 'cdn', 'gw', 'app'], rate: 1.2, reply: true }, { path: ['app', 'mem'], rate: 1.2, reply: true }],
          stats: { hit: 'app memory', lat: '45 ms', saved: 'network to data' },
          html: '<p>Small, rarely changing data (exchange rates, feature flags) lives in each server\'s own memory: nanoseconds to read, but every server has its own copy.</p>' },
        { title: 'Distributed cache hit', tag: 'LAYER 5', show: A, links: [0, 1, 2, 3, 5], state: { dist: 'pass' }, badges: { dist: 'hit: cart:u81' }, flows: fl(6),
          stats: { hit: 'distributed cache', lat: '47 ms', saved: 'the database' },
          html: '<p>Personal or computed data shared by all servers: the user\'s cart, a query result. About 1 ms over the network.</p>' },
        { title: 'All the way to the database', tag: 'MISS', show: A, links: [0, 1, 2, 3, 5, 6], state: { db: 'work' }, badges: { db: 'reads pages (often from its own memory)' }, flows: fl(7),
          stats: { hit: 'database', lat: ['70 ms', 'warn'], saved: 'nothing' },
          html: '<p>Only when every layer misses does the database do the work. Even then, its buffer cache often has the data in memory. Each layer that hits saves everything behind it.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 4.2 the patterns (3D story) */
  reg('pattern-story', function (host) {
    var A = ['app', 'cache', 'db'];
    DK.story(host, {
      layout: 'screen', height: 360,
      nodes: {
        app: { label: 'App', x: -5, z: 0, color: C.orange, scale: 0.85 },
        cache: { label: 'Cache', kind: 'cache', x: 0, z: -1.6 },
        db: { label: 'Database', kind: 'db', x: 5, z: 0 }
      },
      links: [['app', 'cache'], ['app', 'db'], ['cache', 'db']],
      stats: [{ id: 'pat', label: 'Pattern', icon: '🧩' }, { id: 'op', label: 'Operation', icon: '↔' }, { id: 'note', label: 'Trade-off', icon: '⚖️' }],
      steps: [
        { title: 'Cache-aside: read that misses', tag: 'CACHE-ASIDE', show: A, links: [0, 1], state: { cache: 'check' }, badges: { cache: '1 · miss', db: '2 · load', app: '3 · fill cache' },
          flows: [{ path: ['app', 'cache'], rate: 1, reply: true }, { path: ['app', 'db'], rate: 1, reply: true }],
          stats: { pat: 'cache-aside', op: 'read (miss)', note: 'simple, lazy' },
          html: '<p>The app asks the cache; on a miss it reads the database, then stores the value in the cache with a TTL. Only data that is actually read gets cached.</p>' },
        { title: 'Cache-aside: write', tag: 'CACHE-ASIDE', show: A, links: [0, 1], state: { cache: 'change' }, badges: { db: '1 · update', cache: '2 · delete key', app: '' },
          flows: [{ path: ['app', 'db'], rate: 1, reply: true }, { path: ['app', 'cache'], kind: 'evt', rate: 0.8 }],
          stats: { pat: 'cache-aside', op: 'write', note: 'delete, not update' },
          html: '<p>The app updates the database, then deletes the cached copy. The next read loads the fresh value.</p>' },
        { title: 'Read-through', tag: 'READ-THROUGH', show: A, links: [0, 2], state: { cache: 'work' }, badges: { cache: 'miss → loads it itself', app: 'only talks to the cache', db: '' },
          flows: [{ path: ['app', 'cache', 'db'], rate: 1, reply: true }],
          stats: { pat: 'read-through', op: 'read (miss)', note: 'loading logic in one place' },
          html: '<p>The app only talks to the cache. On a miss, the cache layer (or a library) loads from the database itself.</p>' },
        { title: 'Write-through', tag: 'WRITE-THROUGH', show: A, links: [0, 2], state: { cache: 'pass', db: 'pass' }, badges: { cache: 'write', db: 'write (same request)', app: 'waits for both' },
          flows: [{ path: ['app', 'cache', 'db'], rate: 1, reply: true }],
          stats: { pat: 'write-through', op: 'write', note: ['fresh cache, slower writes', 'warn'] },
          html: '<p>Each write goes to the cache and the database in the same request. Reads are always fresh, but every write pays for both, and data nobody reads still fills the cache.</p>' },
        { title: 'Write-behind', tag: 'WRITE-BEHIND', show: A, links: [0, 2], state: { cache: 'hot' }, badges: { cache: 'buffer: 12,400 writes', db: 'batch every 5 s', app: 'fast ack' },
          flows: [{ path: ['app', 'cache'], rate: 1.8, reply: true }, { path: ['cache', 'db'], kind: 'evt', rate: 0.3 }],
          stats: { pat: 'write-behind', op: 'write', note: ['fast, can lose data', 'bad'] },
          html: '<p>Writes land in the cache and are acknowledged at once; the cache flushes them to the database in batches. Great for view counters, dangerous for payments: if the cache dies, unflushed writes are gone.</p>' },
        { title: 'Refresh-ahead', tag: 'REFRESH-AHEAD', show: A, links: [0, 2], state: { cache: 'pass' }, badges: { cache: 'expires in 5 s → refresh now', app: 'always a hit', db: '' },
          flows: [{ path: ['app', 'cache'], rate: 1.3, reply: true }, { path: ['cache', 'db'], rate: 0.3, reply: true }],
          stats: { pat: 'refresh-ahead', op: 'read', note: 'no misses on hot keys' },
          html: '<p>Shortly before a popular entry expires, it is reloaded in the background. Users never wait for a miss. Worth it only for a set of hot keys.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 4.3 cache hit/miss simulator */
  reg('cache-sim', function (host) {
    var v = { size: 500, policy: 'LRU', skew: 1.0 };
    var N = 20000, stats = el('div'), box = el('div');
    SD.tabs(host, ['LRU', 'LFU', 'FIFO'], function (i) { v.policy = ['LRU', 'LFU', 'FIFO'][i]; run(); });
    host.appendChild(stats); host.appendChild(box);
    SD.slider(host, { label: 'Cache size (items, of 20,000)', min: 50, max: 10000, step: 50, value: v.size, fmt: function (x) { return SD.fmt(x) + ' (' + (x / N * 100).toFixed(1) + '%)'; } }, function (x) { v.size = x; run(); });
    SD.slider(host, { label: 'Traffic skew (0 = flat, 1.2 = very skewed)', min: 0, max: 1.2, step: 0.1, value: v.skew }, function (x) { v.skew = x; run(); });
    var cdf = null, lastSkew = null;
    function buildCdf() { var w = [], s = 0; for (var i = 1; i <= N; i++) { s += 1 / Math.pow(i, v.skew); w.push(s); } for (var j = 0; j < N; j++) w[j] /= s; cdf = w; lastSkew = v.skew; }
    function draw01(r) { var lo = 0, hi = N - 1; while (lo < hi) { var mid = (lo + hi) >> 1; if (cdf[mid] < r) lo = mid + 1; else hi = mid; } return lo; }
    function run() {
      if (lastSkew !== v.skew) buildCdf();
      var rng = DK.rng(42).next, T = 40000, cache = new Map(), freq = new Map(), hits = 0, curve = [], win = 0, winHits = 0, order = [];
      for (var t = 0; t < T; t++) {
        // popularity drifts: every 10,000 requests the ranking shifts by 500 items
        var k = (draw01(rng()) + Math.floor(t / 10000) * 500) % N;
        var h = cache.has(k);
        if (h) { hits++; winHits++; if (v.policy === 'LRU') { cache.delete(k); cache.set(k, 1); } freq.set(k, (freq.get(k) || 0) + 1); }
        else {
          if (cache.size >= v.size) {
            if (v.policy === 'LFU') { var worst = null, wf = Infinity; cache.forEach(function (_, key) { var f = freq.get(key) || 0; if (f < wf) { wf = f; worst = key; } }); cache.delete(worst); }
            else cache.delete(cache.keys().next().value);
          }
          cache.set(k, 1); freq.set(k, (freq.get(k) || 0) + 1);
        }
        win++;
        if (win === 1000) { curve.push([(t + 1) / 1000, winHits / 10]); win = 0; winHits = 0; }
      }
      var rate = hits / T;
      box.innerHTML = SD.chart({ w: 640, h: 230, xmax: 40, ymax: 100, xticks: [0, 10, 20, 30, 40], yticks: [0, 25, 50, 75, 100], xfmt: function (x) { return x + 'k'; }, yfmt: function (y) { return y + '%'; }, xlabel: 'Requests (thousands). Popularity shifts every 10k.', ylabel: 'Hit ratio',
        series: [{ pts: curve, color: '#c8611f', width: 3, label: v.policy }], label: 'Hit ratio over time' });
      var dbLoad = Math.round((1 - rate) * 5000);
      SD.stats(stats, [['Hit ratio', (rate * 100).toFixed(1) + '%', rate > 0.9 ? 'ok' : rate > 0.7 ? 'warn' : 'bad'], ['DB reads at 5,000 req/s', dbLoad + '/s', dbLoad < 500 ? 'ok' : dbLoad < 1500 ? 'warn' : 'bad'], ['Memory (4 KB items)', SD.bytes(v.size * 4000)]]);
    }
    run();
  });

  /* -------------------------------------------------- 4.4 the stale-write race (3D story) */
  reg('race-story', function (host) {
    var A = ['r', 'w', 'cache', 'db'];
    DK.story(host, {
      layout: 'screen', height: 360,
      nodes: {
        r: { label: 'Reader (slow)', x: -5, z: -2.2, color: C.blue, scale: 0.75 },
        w: { label: 'Writer', x: -5, z: 2.2, color: C.pink, scale: 0.75 },
        cache: { label: 'Cache', kind: 'cache', x: 1, z: 0 },
        db: { label: 'Database', kind: 'db', x: 6, z: 0 },
        cdc: { label: 'Change-log reader', kind: 'queue', x: 3.6, z: 3.2, color: C.teal }
      },
      links: [['r', 'cache'], ['r', 'db'], ['w', 'db'], ['w', 'cache'], ['db', 'cdc', 'async'], ['cdc', 'cache', 'async']],
      stats: [{ id: 'db', label: 'Database says', icon: '🗄' }, { id: 'cache', label: 'Cache says', icon: '⚡' }, { id: 'ok', label: 'Correct?', icon: '✅' }],
      steps: [
        { title: 'Reader misses and loads', tag: 't = 0', show: A, links: [0, 1], badges: { r: 'miss → reads price', db: 'price = 10' }, state: { r: 'work' },
          flows: [{ path: ['r', 'db'], rate: 1, reply: true }],
          stats: { db: '10', cache: '(empty)', ok: 'so far' },
          html: '<p>The cache has no entry for the price. The reader reads <b>10</b> from the database, then gets delayed (a GC pause, a slow network).</p>' },
        { title: 'Writer updates and deletes', tag: 't = 1', show: A, links: [2, 3], state: { w: 'change' }, badges: { w: 'price → 12', db: 'price = 12', cache: 'delete (nothing there)' },
          flows: [{ path: ['w', 'db'], rate: 1, reply: true }, { path: ['w', 'cache'], kind: 'evt', rate: 0.8 }],
          stats: { db: '12', cache: '(empty)', ok: 'so far' },
          html: '<p>The writer sets the price to <b>12</b> and deletes the cache entry, correctly following cache-aside. The cache was empty anyway.</p>' },
        { title: 'The slow reader fills the cache', tag: 't = 2', show: A, links: [0], state: { cache: 'bad' }, badges: { r: 'sets price = 10', cache: 'price = 10 (stale!)', db: 'price = 12' },
          flows: [{ path: ['r', 'cache'], kind: 'fail', rate: 1 }],
          stats: { db: '12', cache: ['10', 'bad'], ok: ['no, until the TTL', 'bad'] },
          html: '<p>The reader wakes up and stores its old <b>10</b> in the cache. Every reader now gets 10 until the TTL expires, while the database says 12. No component did anything "wrong".</p>' },
        { title: 'Fix 1: version check', tag: 'FIX', show: A, links: [0, 3], state: { cache: 'pass' }, badges: { r: 'set 10 (v6)', cache: 'has v7 → reject v6', w: 'sets 12 (v7)' },
          flows: [{ path: ['r', 'cache'], kind: 'fail', rate: 0.6 }, { path: ['w', 'cache'], kind: 'evt', rate: 0.8 }],
          stats: { db: '12 (v7)', cache: ['12 (v7)', 'ok'], ok: ['yes', 'ok'] },
          html: '<p>Store a version with each value and only accept a set if it is newer. The writer (or the next reader) stores v7; the slow reader\'s v6 is refused.</p>' },
        { title: 'Fix 2: change log invalidation', tag: 'FIX', show: A.concat(['cdc']), links: [4, 5], state: { cdc: 'new' }, badges: { cdc: 'committed change → delete', cache: 'deleted after t = 2', r: '', w: '' },
          flows: [{ path: ['db', 'cdc', 'cache'], kind: 'evt', rate: 0.9 }],
          stats: { db: '12', cache: ['(empty) → reload 12', 'ok'], ok: ['yes, within ms', 'ok'] },
          html: '<p>A change-data-capture process reads the database\'s change log and deletes the cache entry for every committed change, slightly later than the write. Combined with a short TTL, stale values live for milliseconds, not minutes.</p>' }
      ]
    });
  });
  /* -------------------------------------------------- 4.5 the hash ring (3D story) */
  reg('ring-story', function (host) {
    var R = 4.2, nodes = {}, KEYS = 16;
    function pos(deg, r) { var a = (deg - 90) * Math.PI / 180; return [Math.cos(a) * r, Math.sin(a) * r]; }
    var NODE_DEG = { A: 20, B: 110, C: 200, D: 290, E: 245 }, NODE_COL = { A: C.orange, B: C.teal, C: C.violet, D: C.pink, E: C.green };
    Object.keys(NODE_DEG).forEach(function (n) { var p = pos(NODE_DEG[n], R); nodes['n' + n] = { label: 'Node ' + n, kind: 'tower', x: p[0], z: p[1], color: NODE_COL[n], scale: 0.5 }; });
    var keyDeg = []; for (var i = 0; i < KEYS; i++) keyDeg.push((i * 360 / KEYS + 9) % 360);
    function owner(d, set) { var best = null, bd = 999; set.forEach(function (n) { var x = (NODE_DEG[n] - d + 360) % 360; if (x < bd) { bd = x; best = n; } }); return best; }
    keyDeg.forEach(function (d, i) { var p = pos(d, R + 2.2); nodes['k' + i] = { label: '', kind: 'chip', x: p[0], z: p[1], color: C.amber, scale: 0.7 }; });
    var K = keyDeg.map(function (_, i) { return 'k' + i; });
    function colorsFor(set, moved) {
      var st = {}, bd = {};
      keyDeg.forEach(function (d, i) { var o = owner(d, set); bd['k' + i] = o; if (moved && moved[i]) st['k' + i] = 'change'; });
      return { state: st, badges: bd };
    }
    var four = ['A', 'B', 'C', 'D'], five = ['A', 'B', 'C', 'D', 'E'];
    var before = keyDeg.map(function (d) { return owner(d, four); }), after = keyDeg.map(function (d) { return owner(d, five); });
    var movedRing = after.map(function (o, i) { return o !== before[i]; }), nRing = movedRing.filter(Boolean).length;
    var movedMod = keyDeg.map(function (d, i) { return (i * 7 + 3) % 4 !== (i * 7 + 3) % 5; }), nMod = movedMod.filter(Boolean).length;
    var c1 = colorsFor(four), c2 = colorsFor(five, movedRing);
    var modBadges = {}; keyDeg.forEach(function (d, i) { modBadges['k' + i] = movedMod[i] ? 'moved' : ''; });
    var modState = {}; keyDeg.forEach(function (d, i) { if (movedMod[i]) modState['k' + i] = 'bad'; });
    DK.story(host, {
      layout: 'screen', height: 400, nodes: nodes, links: [],
      stats: [{ id: 'nodes', label: 'Nodes', icon: '🖥' }, { id: 'moved', label: 'Keys moved', icon: '🔀' }, { id: 'how', label: 'Method', icon: '🧮' }],
      steps: [
        { title: 'Four nodes on the ring', tag: 'RING', show: ['nA', 'nB', 'nC', 'nD'].concat(K), state: c1.state, badges: c1.badges,
          stats: { nodes: '4', moved: '–', how: 'consistent hashing' },
          html: '<p>Nodes and keys are hashed onto the same circle. Each key (small chip) belongs to the first node clockwise from it: its badge shows the owner.</p>' },
        { title: 'Add node E', tag: 'ADD A NODE', show: ['nA', 'nB', 'nC', 'nD', 'nE'].concat(K), state: Object.assign({ nE: 'new' }, c2.state), badges: c2.badges,
          stats: { nodes: '5', moved: [nRing + ' of ' + KEYS, 'ok'], how: 'consistent hashing' },
          html: '<p>Node E lands between D and C on the ring. It takes over only the keys between C\'s neighbour and itself (highlighted); every other key stays where it was. About 1/5 of keys move.</p>' },
        { title: 'The same change with hash mod N', tag: 'MOD N', show: ['nA', 'nB', 'nC', 'nD', 'nE'].concat(K), state: Object.assign({ nE: 'new' }, modState), badges: modBadges,
          stats: { nodes: '4 → 5', moved: [nMod + ' of ' + KEYS, 'bad'], how: 'hash(key) mod N' },
          html: '<p>With <code>hash mod N</code>, going from 4 to 5 nodes changes the owner of most keys (red). In a real cache that means most of the data is suddenly in the wrong place: a cold cache and a flooded database.</p>' },
        { title: 'Node B fails', tag: 'FAILURE', show: ['nA', 'nC', 'nD', 'nE'].concat(K), state: colorsFor(['A', 'C', 'D', 'E'], keyDeg.map(function (d) { return owner(d, five) === 'B'; })).state, badges: colorsFor(['A', 'C', 'D', 'E']).badges,
          stats: { nodes: '4 (B down)', moved: 'only B\'s keys', how: 'consistent hashing' },
          html: '<p>When B dies, only its keys move, all to the next node clockwise. With <b>virtual nodes</b> (each server placed at many points on the ring) those keys would spread across all the survivors instead of landing on one.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 4.6 flush the cache at peak */
  reg('stampede-sim', function (host) {
    var v = { coalesce: false, jitter: false, warm: false, stale: false };
    var opts = el('div', { class: 'ww-choices', style: 'margin:6px 0' }), stats = el('div'), box = el('div');
    host.appendChild(opts); host.appendChild(stats); host.appendChild(box);
    var LAB = { coalesce: 'Request coalescing', jitter: 'Jittered TTLs', warm: 'Warm before traffic', stale: 'Serve stale while refreshing' };
    Object.keys(LAB).forEach(function (k) { opts.appendChild(el('button', { type: 'button', class: 'ww-choice', 'data-k': k, onclick: function () { v[k] = !v[k]; draw(); } })); });
    var CAP = 1000;
    function draw() {
      opts.querySelectorAll('button').forEach(function (b) { var k = b.getAttribute('data-k'); b.classList.toggle('on', v[k]); b.textContent = (v[k] ? '✓ ' : '') + LAB[k]; });
      var pts = [], over = 0, peak = 0, hit = 0.95;
      for (var s = 0; s <= 300; s += 2) {
        var traffic = 10000, h;
        if (s < 60) h = 0.95;
        else {
          var since = s - 60;
          var start = v.warm ? 0.8 : 0;
          h = start + (0.95 - start) * (1 - Math.exp(-since / (v.warm ? 15 : 45)));
          // avalanche: synchronised expiry every 120 s unless jittered
          if (!v.jitter && since > 100 && (since % 120) < 8) h -= 0.35;
        }
        var miss = traffic * (1 - h);
        if (v.coalesce) miss = miss * 0.25;
        if (v.stale && s >= 60) miss = miss * 0.6;
        var retries = miss > CAP ? (miss - CAP) * 0.8 : 0;   // timeouts cause retries
        var load = miss + retries;
        peak = Math.max(peak, load); if (load > CAP) over += 2;
        pts.push([s, load]);
      }
      box.innerHTML = SD.chart({ w: 660, h: 250, xmax: 300, ymax: 20000, xticks: [0, 60, 120, 180, 240, 300], yticks: [0, 5000, 10000, 15000, 20000], xfmt: function (x) { return x + ' s'; }, xlabel: 'Seconds (cache flushed at 60 s)', ylabel: 'Database queries/s',
        series: [{ pts: pts, color: '#c8611f', width: 3, label: 'database load' }], hlines: [{ y: CAP, color: '#3f9a5a', label: 'database capacity' }], marks: [{ x: 60, color: '#c2453a', label: 'flush' }], label: 'Database load after a cache flush' });
      SD.stats(stats, [['Peak database load', SD.fmt(peak) + '/s', peak > CAP ? 'bad' : 'ok'], ['Seconds overloaded', over, over > 30 ? 'bad' : over ? 'warn' : 'ok'], ['Outcome', over > 60 ? 'outage' : over ? 'slow pages' : 'barely noticed', over > 60 ? 'bad' : over ? 'warn' : 'ok']]);
    }
    draw();
  });
})();
