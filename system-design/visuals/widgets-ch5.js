/*
 * System Design course, chapter 5 widgets (Data at Scale).
 */
(function () {
  'use strict';
  var C = { orange: 0xfb923c, teal: 0x2dd4bf, pink: 0xf472b6, amber: 0xfbbf24, blue: 0x60a5fa, green: 0x4ade80, violet: 0xa78bfa, red: 0xf87171, sky: 0x38bdf8, slate: 0x94a3b8, lime: 0xa3e635 };

  /* -------------------------------------------------- 5.1 storage picker (2D) */
  reg('storage-picker', function (host) {
    var FAM = [
      ['Relational', '#c8611f'], ['Key-value', '#2a9d8f'], ['Document', '#8b6bbf'], ['Wide-column', '#3f7fb8'],
      ['Graph', '#c75b8a'], ['Search index', '#d99a2b'], ['Time-series', '#3f9a5a'], ['Object storage', '#7c5a33']
    ];
    // each answer adds points to families (index order above)
    var Q = [
      { q: 'How is data mostly read?', a: [
        ['By one key', [1, 3, 0, 1, 0, 0, 0, 1]], ['Flexible queries and joins', [3, 0, 1, 0, 1, 0, 0, 0]], ['Whole record at once', [1, 1, 3, 1, 0, 0, 0, 1]],
        ['Free-text search', [0, 0, 0, 0, 0, 3, 0, 0]], ['By time range', [0, 0, 0, 2, 0, 0, 3, 0]], ['Following relationships', [1, 0, 0, 0, 3, 0, 0, 0]]] },
      { q: 'What does one item look like?', a: [
        ['Rows with fixed fields', [2, 0, 0, 1, 0, 0, 1, 0]], ['Nested, varying records', [0, 0, 2, 0, 0, 1, 0, 0]], ['A blob (file, image)', [0, 1, 0, 0, 0, 0, 0, 3]], ['A number with a timestamp', [0, 0, 0, 1, 0, 0, 3, 0]], ['People and links between them', [0, 0, 0, 0, 3, 0, 0, 0]]] },
      { q: 'Writes per second at peak?', a: [
        ['Hundreds', [2, 0, 1, 0, 1, 0, 0, 0]], ['Tens of thousands', [0, 2, 1, 2, 0, 0, 2, 0]], ['Millions', [0, 2, 0, 3, 0, 0, 2, 0]]] },
      { q: 'Must several changes be all-or-nothing?', a: [
        ['Yes, often', [3, 0, 0, 0, 0, 0, 0, 0]], ['Only within one record', [0, 1, 2, 1, 0, 0, 0, 0]], ['No', [0, 1, 0, 1, 0, 1, 1, 1]]] }
    ];
    var pick = [1, 0, 0, 0], box = el('div', { class: 'ww-panel' });
    Q.forEach(function (q, qi) {
      host.appendChild(el('div', { style: 'font-weight:700;margin:8px 0 4px;color:#3b2a1a', text: q.q }));
      var row = el('div', { class: 'ww-choices' });
      q.a.forEach(function (a, ai) {
        row.appendChild(el('button', { type: 'button', class: 'ww-choice', text: a[0], onclick: function () { pick[qi] = ai; draw(); } }));
      });
      host.appendChild(row);
    });
    host.appendChild(box);
    function draw() {
      host.querySelectorAll('.ww-choices').forEach(function (row, qi) { row.querySelectorAll('button').forEach(function (b, ai) { b.classList.toggle('on', pick[qi] === ai); }); });
      var sc = FAM.map(function () { return 0; });
      pick.forEach(function (ai, qi) { Q[qi].a[ai][1].forEach(function (v, f) { sc[f] += v; }); });
      var max = Math.max.apply(null, sc) || 1;
      var order = FAM.map(function (f, i) { return i; }).sort(function (a, b) { return sc[b] - sc[a]; });
      box.innerHTML = '<div style="font-weight:700;margin-bottom:4px">Shortlist</div>' + order.map(function (i, rank) {
        var w = Math.round(sc[i] / max * 100);
        return '<div class="ww-bar"><span>' + (rank < 2 ? '⭐ ' : '') + '<b>' + FAM[i][0] + '</b></span><div><i style="width:' + w + '%;background:' + FAM[i][1] + '"></i></div><b>' + sc[i] + ' pts</b></div>';
      }).join('');
    }
    draw();
  });

  /* -------------------------------------------------- 5.2 index trade-off slider (2D) */
  reg('index-tradeoff', function (host) {
    var v = { reads: 90, idx: 3 }, stats = el('div'), box = el('div');
    host.appendChild(stats); host.appendChild(box);
    SD.slider(host, { label: 'Share of reads', min: 5, max: 99, step: 1, value: v.reads, fmt: function (x) { return x + '% reads, ' + (100 - x) + '% writes'; } }, function (x) { v.reads = x; draw(); });
    SD.slider(host, { label: 'Indexes on the table', min: 0, max: 10, step: 1, value: v.idx }, function (x) { v.idx = x; draw(); });
    function readMs(i) { return 4 + 120 / (1 + i * i * 2.5); }   // first indexes help a lot, later ones little
    function writeMs(i) { return 3 + i * 1.6; }
    function avg(i) { return v.reads / 100 * readMs(i) + (1 - v.reads / 100) * writeMs(i); }
    function draw() {
      var R = [], W = [], A = [], best = 0;
      for (var i = 0; i <= 10; i++) { R.push([i, readMs(i)]); W.push([i, writeMs(i)]); A.push([i, avg(i)]); if (avg(i) < avg(best)) best = i; }
      box.innerHTML = SD.chart({ w: 640, h: 240, xmin: 0, xmax: 10, ymin: 0, ymax: 130, xticks: [0, 2, 4, 6, 8, 10], yticks: [0, 30, 60, 90, 120], xlabel: 'Number of indexes', ylabel: 'ms', yfmt: function (y) { return y + ' ms'; },
        series: [{ pts: R, color: '#3f7fb8', width: 2.5, label: 'read' }, { pts: W, color: '#c75b8a', width: 2.5, label: 'write' }, { pts: A, color: '#c8611f', width: 3.5, label: 'average for this mix' }],
        marks: [{ x: v.idx, color: '#3b2a1a', label: 'you' }, { x: best, color: '#3f9a5a', label: 'best', row: 1 }], label: 'Latency against index count' });
      var a = avg(v.idx), b = avg(best);
      SD.stats(stats, [['Read', readMs(v.idx).toFixed(0) + ' ms'], ['Write', writeMs(v.idx).toFixed(0) + ' ms'], ['Average', a.toFixed(1) + ' ms', a <= b * 1.1 ? 'ok' : a <= b * 1.6 ? 'warn' : 'bad'], ['Best for this mix', best + ' indexes']]);
    }
    draw();
  });

  /* -------------------------------------------------- 5.3 replication explorer (3D) */
  reg('replication-story', function (host) {
    var A = ['eu', 'us', 'as', 'leader', 'f1', 'f2', 'f3'];
    DK.story(host, {
      layout: 'screen', height: 400,
      zones: {
        zeu: { label: 'Frankfurt', x: -1.4, z: -1.2, w: 6.6, d: 6.8, color: C.orange },
        zus: { label: 'Virginia', x: -8.6, z: 0.6, w: 5.2, d: 4.4, color: C.blue },
        zas: { label: 'Singapore', x: 6.4, z: 0.6, w: 5.2, d: 4.4, color: C.green }
      },
      nodes: {
        eu: { label: 'EU users', kind: 'crowd', x: -1.4, z: -3.2, scale: 0.4 },
        us: { label: 'US users', kind: 'crowd', x: -8.6, z: -0.8, scale: 0.4 },
        as: { label: 'Asia users', kind: 'crowd', x: 6.4, z: -0.8, scale: 0.4 },
        leader: { label: 'Leader', kind: 'db', x: -2.8, z: 0.8, color: C.orange },
        f1: { label: 'Follower (sync)', kind: 'db', x: 0.2, z: 0.8, color: C.amber, scale: 0.85 },
        f2: { label: 'Follower', kind: 'db', x: -8.6, z: 1.8, color: C.blue, scale: 0.85 },
        f3: { label: 'Follower', kind: 'db', x: 6.4, z: 1.8, color: C.green, scale: 0.85 }
      },
      links: [['eu', 'leader'], ['leader', 'f1'], ['leader', 'f2', 'async'], ['leader', 'f3', 'async'], ['us', 'f2'], ['as', 'f3'], ['as', 'leader']],
      stats: [{ id: 'write', label: 'Last write', icon: '✍️' }, { id: 'lag', label: 'Singapore lag', icon: '⏳' }, { id: 'user', label: 'What users see', icon: '👀' }],
      steps: [
        { title: 'One leader, three followers', tag: 'SETUP', show: A, zones: ['zeu', 'zus', 'zas'], links: [0, 1, 2, 3, 4, 5], badges: { leader: 'takes all writes', f1: 'same building', f2: 'reads', f3: 'reads' },
          flows: [{ path: ['us', 'f2'], rate: 0.9, reply: true }, { path: ['as', 'f3'], rate: 0.9, reply: true }, { path: ['eu', 'leader'], rate: 0.9, reply: true }],
          stats: { write: 'v41', lag: ['40 ms', 'ok'], user: 'local, fast reads' },
          html: '<p>All writes go to the leader in Frankfurt. Followers in each region serve local reads, so US and Asian users get fast answers.</p>' },
        { title: 'A write spreads', tag: 'REPLICATE', show: A, zones: ['zeu', 'zus', 'zas'], links: [0, 1, 2, 3], state: { leader: 'work', f1: 'pass' }, badges: { leader: 'v42 committed', f1: 'confirmed v42 (sync)', f2: 'v42 in 90 ms', f3: 'v42 in 160 ms' },
          flows: [{ path: ['eu', 'leader'], rate: 1, reply: true }, { path: ['leader', 'f1'], rate: 1.2 }, { path: ['leader', 'f2'], kind: 'evt', rate: 0.8 }, { path: ['leader', 'f3'], kind: 'evt', rate: 0.8 }],
          stats: { write: 'v42', lag: ['160 ms', 'ok'], user: 'everyone has v42 within 0.2 s' },
          html: '<p>The leader waits for the synchronous follower next door (so a leader crash loses nothing), then confirms. The far followers receive the change asynchronously a little later.</p>' },
        { title: 'Lag grows under load', tag: 'LAG', show: A, zones: ['zeu', 'zus', 'zas'], links: [1, 2, 3, 5], state: { f3: 'hot' }, badges: { f3: 'still on v35', leader: 'v58', f2: 'v57' },
          flows: [{ path: ['leader', 'f3'], kind: 'evt', rate: 2.4 }, { path: ['as', 'f3'], rate: 1.2, reply: true }],
          stats: { write: 'v58', lag: ['9 s', 'bad'], user: 'Asia sees 9-second-old data' },
          html: '<p>A big batch job floods the Singapore follower. It falls 9 seconds behind. Reads there still work, but they are old.</p>' },
        { title: 'Read-your-writes broken', tag: 'ANOMALY', show: A, zones: ['zeu', 'zus', 'zas'], links: [5, 6], state: { as: 'bad' }, badges: { as: 'saved name… shows old one!', leader: 'name = "Mei"', f3: 'name = "May"' },
          flows: [{ path: ['as', 'leader'], rate: 0.8, reply: true }, { path: ['as', 'f3'], kind: 'fail', rate: 0.8, reply: true }],
          stats: { write: 'v59 (rename)', lag: ['9 s', 'bad'], user: ['own change missing', 'bad'] },
          html: '<p>An Asian user renames themselves (write goes to the leader), then the page reloads from the lagging follower: their change is gone. Fix: read a user\'s own data from the leader for a short time after they write.</p>' },
        { title: 'The network splits', tag: 'PARTITION', show: A, zones: ['zeu', 'zus', 'zas'], links: [0, 1, 2, 4, 5], state: { f3: 'down', as: 'check' }, badges: { f3: 'cut off from leader', as: 'reads: stale / writes: fail', leader: 'serving EU and US' },
          flows: [{ path: ['eu', 'leader'], rate: 1, reply: true }, { path: ['us', 'f2'], rate: 1, reply: true }, { path: ['as', 'f3'], kind: 'fail', rate: 0.8 }],
          stats: { write: 'v61', lag: ['growing', 'bad'], user: 'Asia: old data, no writes' },
          html: '<p>The undersea link fails. Singapore can still serve stale reads but cannot reach the leader to write. Serve stale reads, or refuse? That is the choice of the CAP lesson later in this chapter.</p>' },
        { title: 'Failover', tag: 'FAILOVER', show: A, zones: ['zeu', 'zus', 'zas'], links: [0, 1, 2, 3], state: { leader: 'down', f1: 'new' }, badges: { leader: 'crashed', f1: 'promoted to leader', f2: 'follows new leader', f3: 'follows new leader' },
          flows: [{ path: ['eu', 'f1'], rate: 1, reply: true }, { path: ['f1', 'f2'], kind: 'evt', rate: 0.8 }, { path: ['f1', 'f3'], kind: 'evt', rate: 0.8 }],
          stats: { write: 'v61 (none lost)', lag: '120 ms', user: 'a few seconds of write errors' },
          html: '<p>The leader crashes. The synchronous follower has every confirmed write, so it is promoted with no data lost; the others re-point to it. Writes fail for the few seconds failover takes.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 5.4 quorum lab (2D) */
  reg('quorum-lab', function (host) {
    var v = { n: 3, w: 2, r: 2, down: 0 }, stats = el('div'), vis = el('div', { class: 'ww-panel', style: 'display:flex;gap:10px;flex-wrap:wrap;justify-content:center' }), note = el('div', { class: 'ww-panel' });
    host.appendChild(stats); host.appendChild(vis);
    var sN = SD.slider(host, { label: 'N (copies)', min: 1, max: 7, value: v.n }, function (x) { v.n = x; clamp(); draw(); });
    var sW = SD.slider(host, { label: 'W (write confirmations)', min: 1, max: 7, value: v.w }, function (x) { v.w = x; clamp(); draw(); });
    var sR = SD.slider(host, { label: 'R (read replies)', min: 1, max: 7, value: v.r }, function (x) { v.r = x; clamp(); draw(); });
    var sD = SD.slider(host, { label: 'Replicas down', min: 0, max: 7, value: v.down }, function (x) { v.down = x; clamp(); draw(); });
    host.appendChild(note);
    function clamp() {
      if (v.w > v.n) { v.w = v.n; sW.set(v.w); } if (v.r > v.n) { v.r = v.n; sR.set(v.r); } if (v.down > v.n) { v.down = v.n; sD.set(v.down); }
    }
    function draw() {
      var up = v.n - v.down, wOk = up >= v.w, rOk = up >= v.r, fresh = v.w + v.r > v.n;
      vis.innerHTML = '';
      for (var i = 0; i < v.n; i++) {
        var dead = i >= up, wrote = !dead && i < v.w, read = !dead && i >= up - v.r;
        vis.appendChild(el('div', { style: 'width:100px;text-align:center;padding:8px 4px;border-radius:12px;border:2px solid ' + (dead ? '#c2453a' : '#d6b585') + ';background:' + (dead ? '#f3d2c8' : '#fbf1de'),
          html: '<div style="font-size:24px">' + (dead ? '💥' : '🗄️') + '</div><div style="font:700 12px var(--mono)">replica ' + (i + 1) + '</div>' +
            '<div style="font-size:12px;margin-top:3px">' + (dead ? 'down' : (wrote ? '<span style="color:#c8611f">✍ has write</span>' : '<span style="color:#7c5a33">old copy</span>') + '<br>' + (read ? '<span style="color:#2a9d8f">👀 read here</span>' : '&nbsp;')) + '</div>' }));
      }
      SD.stats(stats, [['Writes', wOk ? 'succeed' : 'fail', wOk ? 'ok' : 'bad'], ['Reads', rOk ? 'succeed' : 'fail', rOk ? 'ok' : 'bad'], ['Fresh reads guaranteed', fresh ? 'yes (W + R > N)' : 'no', fresh ? 'ok' : 'warn'], ['Failures survived', Math.max(0, v.n - Math.max(v.w, v.r))]]);
      note.innerHTML = 'W + R = <b>' + (v.w + v.r) + '</b>, N = <b>' + v.n + '</b>. ' + (fresh ? 'Every read set overlaps every write set, so at least one replica you read has the latest write.' : 'A read may land only on replicas that missed the latest write (watch the replicas marked "old copy").');
    }
    draw();
  });

  /* -------------------------------------------------- 5.5 shard explorer (3D) */
  reg('shard-story', function (host) {
    var A = ['api', 'router', 's1', 's2', 's3', 's4'];
    DK.story(host, {
      layout: 'screen', height: 380,
      nodes: {
        api: { label: 'Chat API', x: -8, z: 0, color: C.orange, scale: 0.8 },
        router: { label: 'Shard router', kind: 'lb', x: -4, z: 0, color: C.violet },
        s1: { label: 'Shard 1', kind: 'db', x: 1, z: -3.6, color: C.teal },
        s2: { label: 'Shard 2', kind: 'db', x: 1, z: -1.2, color: C.sky },
        s3: { label: 'Shard 3', kind: 'db', x: 1, z: 1.2, color: C.pink },
        s4: { label: 'Shard 4', kind: 'db', x: 1, z: 3.6, color: C.lime }
      },
      links: [['api', 'router'], ['router', 's1'], ['router', 's2'], ['router', 's3'], ['router', 's4']],
      stats: [{ id: 'key', label: 'Shard key', icon: '🔑' }, { id: 'spread', label: 'Load spread', icon: '⚖️' }, { id: 'query', label: 'Open a chat', icon: '💬' }],
      steps: [
        { title: 'One router, four shards', tag: 'SETUP', show: A, links: [0, 1, 2, 3, 4], badges: { s1: '25%', s2: '25%', s3: '25%', s4: '25%' },
          flows: [{ path: ['api', 'router', 's1'], rate: 0.6 }, { path: ['api', 'router', 's2'], rate: 0.6 }, { path: ['api', 'router', 's3'], rate: 0.6 }, { path: ['api', 'router', 's4'], rate: 0.6 }],
          stats: { key: '?', spread: 'even (ideal)', query: '?' },
          html: '<p>A sharded message store: the router looks at each message\'s shard key and sends it to the shard that owns that key. The key decides everything that follows.</p>' },
        { title: 'Shard by date', tag: 'BAD KEY', show: A, links: [0, 4], state: { s4: 'hot', s1: '', s2: '', s3: '' }, badges: { s1: 'Jan: idle', s2: 'Feb: idle', s3: 'Mar: idle', s4: 'today: 100% of writes' },
          flows: [{ path: ['api', 'router', 's4'], kind: 'fail', rate: 2.2 }],
          stats: { key: 'created_date (range)', spread: ['one hot shard', 'bad'], query: 'one shard, but it is melting' },
          html: '<p>Range by date: every new message has today\'s date, so every write goes to the newest shard while the rest sit idle. A moving hot spot.</p>' },
        { title: 'Shard by sender', tag: 'MEH', show: A, links: [0, 1, 2, 3, 4], state: { router: 'check' }, badges: { router: 'chat with 4 people = 4 shards', s1: 'Ana\'s msgs', s2: 'Ben\'s msgs', s3: 'Chi\'s msgs', s4: 'Dev\'s msgs' },
          flows: [{ path: ['api', 'router', 's1'], rate: 0.9, reply: true }, { path: ['api', 'router', 's2'], rate: 0.9, reply: true }, { path: ['api', 'router', 's3'], rate: 0.9, reply: true }, { path: ['api', 'router', 's4'], rate: 0.9, reply: true }],
          stats: { key: 'sender_id (hash)', spread: ['even', 'ok'], query: ['asks every shard', 'warn'] },
          html: '<p>Hash by sender spreads load well, but a conversation\'s messages are scattered. Opening a chat has to ask every shard and merge: a <b>scatter-gather</b> query on the most common request.</p>' },
        { title: 'Shard by conversation', tag: 'GOOD KEY', show: A, links: [0, 1, 2, 3, 4], state: { s2: 'pass' }, badges: { s2: 'whole chat #8812 here', s1: 'chats …', s3: 'chats …', s4: 'chats …' },
          flows: [{ path: ['api', 'router', 's2'], rate: 1.2, reply: true }, { path: ['api', 'router', 's1'], rate: 0.5 }, { path: ['api', 'router', 's3'], rate: 0.5 }, { path: ['api', 'router', 's4'], rate: 0.5 }],
          stats: { key: 'conversation_id (hash)', spread: ['even', 'ok'], query: ['one shard', 'ok'] },
          html: '<p>Hash by conversation: millions of conversations spread evenly, and each one lives on one shard, so opening a chat is a single-shard query.</p>' },
        { title: 'A celebrity chat', tag: 'HOT KEY', show: A, links: [0, 3], state: { s3: 'hot' }, badges: { s3: 'live Q&A: 50k msgs/min', s1: '', s2: '', s4: '' },
          flows: [{ path: ['api', 'router', 's3'], kind: 'fail', rate: 2 }],
          stats: { key: 'conversation_id (hash)', spread: ['one key is huge', 'warn'], query: 'one shard, overloaded' },
          html: '<p>Even a good key has outliers: one giant live chat overwhelms its shard. Fixes: split that conversation by time bucket (conversation + hour), give it a dedicated shard, or rate-limit it.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 5.6 rebalancing (3D) */
  reg('rebalance-story', function (host) {
    var A = ['n1', 'n2', 'n3'], A4 = A.concat(['n4']);
    function parts(counts) { var b = {}; counts.forEach(function (c, i) { b['n' + (i + 1)] = c; }); return b; }
    DK.story(host, {
      layout: 'screen', height: 360,
      nodes: {
        n1: { label: 'Node 1', kind: 'tower', x: -6, z: 0, color: C.teal, scale: 0.6 },
        n2: { label: 'Node 2', kind: 'tower', x: -2, z: 0, color: C.sky, scale: 0.6 },
        n3: { label: 'Node 3', kind: 'tower', x: 2, z: 0, color: C.violet, scale: 0.6 },
        n4: { label: 'Node 4 (new)', kind: 'tower', x: 6, z: 0, color: C.lime, scale: 0.6 }
      },
      links: [['n1', 'n4', 'async'], ['n2', 'n4', 'async'], ['n3', 'n4', 'async'], ['n1', 'n2', 'async'], ['n2', 'n3', 'async']],
      stats: [{ id: 'how', label: 'Method', icon: '🧮' }, { id: 'moved', label: 'Data moved', icon: '🚚' }, { id: 'even', label: 'Balance', icon: '⚖️' }],
      steps: [
        { title: 'Three nodes, 12 fixed partitions', tag: 'START', show: A, badges: parts(['P1-P4', 'P5-P8', 'P9-P12']),
          stats: { how: 'fixed partitions', moved: '–', even: ['4 / 4 / 4', 'ok'] },
          html: '<p>The store was created with 12 partitions (many more than nodes). Keys map to partitions by hash and never change partition. Partitions map to nodes.</p>' },
        { title: 'Add a node: whole partitions move', tag: 'FIXED', show: A4, links: [0, 1, 2], state: { n4: 'new' }, badges: parts(['P1-P3', 'P5-P7', 'P9-P11', 'P4 P8 P12']),
          flows: [{ path: ['n1', 'n4'], kind: 'evt', rate: 0.6 }, { path: ['n2', 'n4'], kind: 'evt', rate: 0.6 }, { path: ['n3', 'n4'], kind: 'evt', rate: 0.6 }],
          stats: { how: 'fixed partitions', moved: ['3 of 12 partitions (25%)', 'ok'], even: ['3 / 3 / 3 / 3', 'ok'] },
          html: '<p>Node 4 takes one partition from each existing node. Exactly a quarter of the data moves, the minimum possible, and no key is re-hashed.</p>' },
        { title: 'Naive hash mod N', tag: 'COMPARE', show: A4, links: [0, 1, 2, 3, 4], state: { n1: 'bad', n2: 'bad', n3: 'bad', n4: 'bad' }, badges: parts(['75% of keys leave', '75% leave', '75% leave', 'new']),
          flows: [{ path: ['n1', 'n2'], kind: 'fail', rate: 1.2 }, { path: ['n2', 'n3'], kind: 'fail', rate: 1.2 }, { path: ['n1', 'n4'], kind: 'fail', rate: 1 }, { path: ['n3', 'n4'], kind: 'fail', rate: 1 }],
          stats: { how: 'hash(key) mod N', moved: ['~75% of all data', 'bad'], even: '3 → 4' },
          html: '<p>With <code>hash mod N</code>, going from 3 to 4 nodes changes the home of about three quarters of all keys. Data flies everywhere, and the cluster is busy moving instead of serving.</p>' },
        { title: 'Dynamic splitting', tag: 'SPLIT', show: A, links: [4], state: { n3: 'change' }, badges: parts(['A-F', 'G-M', 'N-R  +  S-Z (split!)']),
          flows: [{ path: ['n2', 'n3'], kind: 'evt', rate: 0.4 }],
          stats: { how: 'range + split', moved: 'only the new half, if needed', even: 'follows the data' },
          html: '<p>With range partitions, a partition that grows too big (N-Z) splits into two (N-R and S-Z). One half can then move to a less busy node. The number of partitions grows with the data.</p>' },
        { title: 'Copy, catch up, switch', tag: 'SAFELY', show: A4, links: [2], state: { n3: 'work', n4: 'check' }, badges: { n3: 'still serving P12', n4: 'copying P12', n1: '', n2: '' },
          flows: [{ path: ['n3', 'n4'], kind: 'evt', rate: 0.5 }],
          stats: { how: 'any', moved: 'throttled to 20% bandwidth', even: 'switch when caught up' },
          html: '<p>Moves happen online: copy the partition while the old node keeps serving, replay changes made meanwhile, then flip the routing map. Throttle the copy so users do not feel it.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 5.7 CAP partition (3D) */
  reg('cap-story', function (host) {
    var A = ['ua', 'ub', 'na', 'nb'];
    DK.story(host, {
      layout: 'screen', height: 380,
      zones: {
        za: { label: 'Region A', x: -4.6, z: 0, w: 6, d: 7, color: C.orange },
        zb: { label: 'Region B', x: 4.6, z: 0, w: 6, d: 7, color: C.teal }
      },
      nodes: {
        ua: { label: 'Alice', kind: 'crowd', x: -4.6, z: -1.8, scale: 0.35 },
        ub: { label: 'Bob', kind: 'crowd', x: 4.6, z: -1.8, scale: 0.35 },
        na: { label: 'Replica A', kind: 'db', x: -4.6, z: 1.8, color: C.orange },
        nb: { label: 'Replica B', kind: 'db', x: 4.6, z: 1.8, color: C.teal }
      },
      links: [['ua', 'na'], ['ub', 'nb'], ['na', 'nb']],
      stats: [{ id: 'net', label: 'Network', icon: '🌐' }, { id: 'choice', label: 'Choice', icon: '⚖️' }, { id: 'a', label: 'Alice sees', icon: '🅰' }, { id: 'b', label: 'Bob sees', icon: '🅱' }],
      steps: [
        { title: 'Normal day', tag: 'CONNECTED', show: A, zones: ['za', 'zb'], links: [0, 1, 2], badges: { na: 'seats left: 1', nb: 'seats left: 1' },
          flows: [{ path: ['ua', 'na'], rate: 0.8, reply: true }, { path: ['ub', 'nb'], rate: 0.8, reply: true }, { path: ['na', 'nb'], kind: 'evt', rate: 0.6 }],
          stats: { net: ['connected', 'ok'], choice: '–', a: '1 seat', b: '1 seat' },
          html: '<p>Two replicas in two regions sync constantly. One seat is left on a flight.</p>' },
        { title: 'The link breaks', tag: 'PARTITION', show: A, zones: ['za', 'zb'], links: [0, 1], state: { na: 'check', nb: 'check' }, badges: { na: 'cannot reach B', nb: 'cannot reach A' },
          flows: [{ path: ['na', 'nb'], kind: 'fail', rate: 0.8 }],
          stats: { net: ['partitioned', 'bad'], choice: 'must choose', a: '?', b: '?' },
          html: '<p>The network between the regions fails. Both replicas are healthy, but neither can tell what the other is doing. Alice and Bob both try to book the last seat.</p>' },
        { title: 'Choose availability (AP)', tag: 'AP', show: A, zones: ['za', 'zb'], links: [0, 1], state: { na: 'pass', nb: 'pass' }, badges: { na: 'Alice booked ✓', nb: 'Bob booked ✓', ua: '', ub: '' },
          flows: [{ path: ['ua', 'na'], rate: 1, reply: true }, { path: ['ub', 'nb'], rate: 1, reply: true }],
          stats: { net: ['partitioned', 'bad'], choice: 'availability', a: ['booked', 'ok'], b: ['booked', 'ok'] },
          html: '<p>Both sides keep answering. Both bookings succeed locally. Fast and friendly, until the link heals.</p>' },
        { title: 'AP: the link heals', tag: 'AP', show: A, zones: ['za', 'zb'], links: [0, 1, 2], state: { na: 'bad', nb: 'bad' }, badges: { na: 'conflict: 2 bookings, 1 seat', nb: 'conflict', ua: 'gets an apology', ub: '' },
          flows: [{ path: ['na', 'nb'], kind: 'fail', rate: 0.8 }],
          stats: { net: ['connected', 'ok'], choice: 'availability', a: ['seat (maybe)', 'warn'], b: ['seat (maybe)', 'warn'] },
          html: '<p>When the replicas sync, they find two bookings for one seat. Someone gets an apology and a voucher. For likes or carts, merging is easy; for seats and money, this is a real cost.</p>' },
        { title: 'Choose consistency (CP)', tag: 'CP', show: A, zones: ['za', 'zb'], links: [0, 1], state: { na: 'pass', nb: 'down' }, badges: { na: 'owns the seat: Alice booked ✓', nb: 'not leader: refuses', ub: 'error: try again soon' },
          flows: [{ path: ['ua', 'na'], rate: 1, reply: true }, { path: ['ub', 'nb'], kind: 'fail', rate: 1 }],
          stats: { net: ['partitioned', 'bad'], choice: 'consistency', a: ['booked', 'ok'], b: ['error', 'bad'] },
          html: '<p>The side that holds the majority (or the leader for this flight) keeps working; the other side refuses writes until the link heals. Bob sees an error, but no seat is sold twice.</p>' },
        { title: 'Else: latency or consistency', tag: 'PACELC', show: A, zones: ['za', 'zb'], links: [0, 1, 2], badges: { na: 'wait for B: +80 ms', nb: 'or answer locally: stale?', ua: '', ub: '' },
          flows: [{ path: ['ua', 'na', 'nb'], rate: 1, reply: true }],
          stats: { net: ['connected', 'ok'], choice: 'latency vs consistency', a: '+80 ms per write', b: 'up to date' },
          html: '<p>Most of the time there is no partition. Then the trade-off is speed: wait for the other region on every write (consistent, slower), or answer locally and sync later (fast, maybe stale). That is PACELC.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 5.8 saga with compensations (3D) */
  reg('saga-story', function (host) {
    var A = ['user', 'orch', 'pay', 'stock', 'ship'];
    DK.story(host, {
      layout: 'screen', height: 380,
      nodes: {
        user: { label: 'Customer', kind: 'crowd', x: -9, z: 0, scale: 0.35 },
        orch: { label: 'Order service', sub: 'orchestrator', x: -4.6, z: 0, color: C.orange, scale: 0.9 },
        pay: { label: 'Payment', x: 1.4, z: -3, color: C.teal, scale: 0.75 },
        stock: { label: 'Inventory', x: 1.4, z: 0, color: C.violet, scale: 0.75 },
        ship: { label: 'Shipping', x: 1.4, z: 3, color: C.pink, scale: 0.75 }
      },
      links: [['user', 'orch'], ['orch', 'pay', 'async'], ['orch', 'stock', 'async'], ['orch', 'ship', 'async']],
      stats: [{ id: 'state', label: 'Order state', icon: '📦' }, { id: 'step', label: 'Saga step', icon: '🧭' }, { id: 'money', label: 'Customer charged', icon: '💳' }],
      steps: [
        { title: 'Order created', tag: 'STEP 1', show: A, links: [0], state: { orch: 'new' }, badges: { orch: 'order #77: PENDING' },
          flows: [{ path: ['user', 'orch'], rate: 1, reply: true }],
          stats: { state: 'pending', step: '1 / 4', money: 'no' },
          html: '<p>The order service saves the order as PENDING (and an outbox event) in one local transaction, and replies "placing your order".</p>' },
        { title: 'Charge the card', tag: 'STEP 2', show: A, links: [1], state: { pay: 'pass' }, badges: { pay: 'charged €60 ✓', orch: 'PENDING' },
          flows: [{ path: ['orch', 'pay'], kind: 'evt', rate: 1, reply: true }],
          stats: { state: 'pending', step: '2 / 4', money: ['€60', 'warn'] },
          html: '<p>Payment runs its own local transaction and reports back "PaymentTaken".</p>' },
        { title: 'Reserve stock', tag: 'STEP 3', show: A, links: [2], state: { pay: 'pass', stock: 'pass' }, badges: { stock: '1 lamp reserved ✓', pay: 'charged', orch: 'PENDING' },
          flows: [{ path: ['orch', 'stock'], kind: 'evt', rate: 1, reply: true }],
          stats: { state: 'pending', step: '3 / 4', money: ['€60', 'warn'] },
          html: '<p>Inventory reserves the item and reports "StockReserved".</p>' },
        { title: 'Shipping fails', tag: 'FAIL', show: A, links: [3], state: { pay: 'pass', stock: 'pass', ship: 'bad' }, badges: { ship: 'no courier for this address ✗', orch: 'start compensating' },
          flows: [{ path: ['orch', 'ship'], kind: 'fail', rate: 1 }],
          stats: { state: 'failing', step: '4 / 4 failed', money: ['€60', 'bad'] },
          html: '<p>Shipping cannot deliver to the address. There is no global rollback: the charge and the reservation are already committed in other databases.</p>' },
        { title: 'Compensate in reverse', tag: 'UNDO', show: A, links: [1, 2], state: { stock: 'change', pay: 'change', ship: 'bad' }, badges: { stock: 'release lamp ↺', pay: 'refund €60 ↺', ship: '' },
          flows: [{ path: ['orch', 'stock'], kind: 'evt', rate: 1, reply: true }, { path: ['orch', 'pay'], kind: 'evt', rate: 0.8, reply: true }],
          stats: { state: 'compensating', step: 'undo 3, undo 2', money: ['refunding', 'warn'] },
          html: '<p>The orchestrator runs compensations, newest first: release the stock, then refund the card. Each is idempotent, so a duplicate message does not refund twice.</p>' },
        { title: 'Cancelled cleanly', tag: 'DONE', show: A, links: [0], state: { orch: 'pass' }, badges: { orch: 'order #77: CANCELLED', user: 'sorry, refunded', pay: '', stock: '' },
          flows: [{ path: ['orch', 'user'], kind: 'evt', rate: 0.8 }],
          stats: { state: 'cancelled', step: 'complete', money: ['€0', 'ok'] },
          html: '<p>Every service is consistent again: no charge, no reservation, order cancelled, customer told. The data was briefly "half done" (pending): sagas trade isolation for working across services.</p>' }
      ]
    });
  });
})();
