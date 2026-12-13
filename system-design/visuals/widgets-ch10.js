/*
 * System Design course, chapter 10 widgets (Case Studies II: Large-Scale Systems).
 */
(function () {
  'use strict';
  var C = { orange: 0xfb923c, teal: 0x2dd4bf, pink: 0xf472b6, amber: 0xfbbf24, blue: 0x60a5fa, green: 0x4ade80, violet: 0xa78bfa, red: 0xf87171, sky: 0x38bdf8, lime: 0xa3e635 };

  /* -------------------------------------------------- 10.1 video pipeline and edges (3D) */
  reg('video-story', function (host) {
    var A = ['creator', 'up', 'raw', 'q', 'tx', 'out', 'e1', 'e2', 'e3', 'v1', 'v2', 'v3'];
    DK.story(host, {
      layout: 'screen', height: 420,
      zones: {
        origin: { label: 'Origin region', x: -6.2, z: -1.2, w: 9.4, d: 6.6, color: C.violet },
        edges: { label: 'CDN edges', x: 5.6, z: -0.6, w: 6.8, d: 12, color: C.sky }
      },
      nodes: {
        creator: { label: 'Creator', kind: 'crowd', x: -10.4, z: -3, scale: 0.35 },
        up: { label: 'Upload API', x: -7.6, z: -3, color: C.orange, scale: 0.65 },
        raw: { label: 'Raw uploads', kind: 'db', x: -4.6, z: -3, color: C.teal, scale: 0.7 },
        q: { label: 'Transcode jobs', kind: 'queue', x: -1.8, z: -3, color: C.violet, scale: 0.75 },
        tx: { label: 'Transcoders', x: -1.8, z: 0.6, color: C.amber, scale: 0.65 },
        out: { label: 'Renditions', kind: 'db', x: -5.6, z: 0.8, color: C.teal, scale: 0.7 },
        e1: { label: 'Edge Tokyo', kind: 'cloud', x: 4.4, z: -3.4, color: C.sky, scale: 0.7 },
        e2: { label: 'Edge Paris', kind: 'cloud', x: 4.4, z: 0.4, color: C.sky, scale: 0.7 },
        e3: { label: 'Edge Lima', kind: 'cloud', x: 4.4, z: 4, color: C.sky, scale: 0.7 },
        v1: { label: 'Viewers', kind: 'crowd', x: 7.6, z: -3.4, scale: 0.35 },
        v2: { label: 'Viewers', kind: 'crowd', x: 7.6, z: 0.4, scale: 0.35 },
        v3: { label: 'Viewer on a train', kind: 'crowd', x: 7.6, z: 4, scale: 0.3 }
      },
      links: [['creator', 'up'], ['up', 'raw'], ['raw', 'q', 'async'], ['q', 'tx', 'async'], ['tx', 'out'], ['out', 'e1'], ['out', 'e2'], ['out', 'e3'], ['e1', 'v1'], ['e2', 'v2'], ['e3', 'v3']],
      stats: [{ id: 'stage', label: 'Stage', icon: '🎬' }, { id: 'q', label: 'Quality', icon: '📺' }, { id: 'origin', label: 'Bytes from origin', icon: '🏭' }],
      steps: [
        { title: 'Upload in chunks', tag: 'UPLOAD', zones: ['origin'], show: ['creator', 'up', 'raw'], links: [0, 1], state: { raw: 'new' }, badges: { up: 'signed URL', raw: 'chunk 37 of 120' },
          flows: [{ path: ['creator', 'up', 'raw'], rate: 1.4 }],
          stats: { stage: 'upload', q: 'original 4K', origin: '–' },
          html: '<p>The creator\'s app uploads the file in chunks straight to object storage with a signed URL. A dropped connection resumes from the last chunk.</p>' },
        { title: 'Transcode in parallel', tag: 'PIPELINE', zones: ['origin'], show: ['creator', 'up', 'raw', 'q', 'tx', 'out'], links: [2, 3, 4], state: { tx: 'work', out: 'new' }, badges: { q: '720 segments', tx: '×200 workers', out: '1080p 720p 480p 240p' },
          flows: [{ path: ['raw', 'q', 'tx'], kind: 'evt', rate: 1.6 }, { path: ['tx', 'out'], rate: 1.2 }],
          stats: { stage: 'transcode', q: '6 renditions', origin: '–' },
          html: '<p>An "uploaded" event queues jobs, one per segment. Hundreds of workers encode segments in parallel into several qualities and write them with a manifest.</p>' },
        { title: 'Edges serve viewers', tag: 'WATCH', show: A, links: [5, 6, 7, 8, 9, 10], state: { e1: 'pass', e2: 'pass', e3: 'pass' }, badges: { e1: 'hit', e2: 'hit', e3: 'hit' },
          flows: [{ path: ['e1', 'v1'], rate: 1.6, reply: true }, { path: ['e2', 'v2'], rate: 1.6, reply: true }, { path: ['e3', 'v3'], rate: 1.2, reply: true }],
          stats: { stage: 'playback', q: '1080p', origin: ['2%', 'ok'] },
          html: '<p>Viewers fetch small segments from the nearest edge. Popular videos were pushed to edges in advance; 98% of bytes never touch the origin.</p>' },
        { title: 'The train enters a tunnel', tag: 'ADAPT', show: A, links: [7, 10], state: { v3: 'check' }, badges: { v3: '0.8 Mbit/s → 240p', e3: 'next segment: 240p' },
          flows: [{ path: ['e3', 'v3'], rate: 0.6, reply: true }],
          stats: { stage: 'playback', q: ['240p (adapted)', 'warn'], origin: '2%' },
          html: '<p>The player measures its bandwidth and buffer before each segment. It drops to 240p instead of stalling, then climbs back when the signal returns.</p>' },
        { title: 'A long-tail video', tag: 'MISS', show: A, links: [6, 9], state: { e2: 'check', out: 'work' }, badges: { e2: 'miss → fetch once', out: 'rare video' },
          flows: [{ path: ['v2', 'e2', 'out'], rate: 0.8, reply: true }],
          stats: { stage: 'playback', q: '720p', origin: 'one copy per edge' },
          html: '<p>A rarely watched video misses at the edge. The edge fetches each segment once from the origin, then serves later viewers itself.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 10.2 city cells (3D) */
  reg('ride-story', function (host) {
    var A = ['rider', 'd1', 'd2', 'd3', 'd4', 'd5', 'loc', 'idx', 'match', 'trips'];
    DK.story(host, {
      layout: 'screen', height: 420,
      zones: {
        c1: { label: 'Cell 8a2f', x: -6.6, z: -2.2, w: 4.2, d: 4.4, color: C.green },
        c2: { label: 'Cell 8a30', x: -2.2, z: -2.2, w: 4.2, d: 4.4, color: C.amber },
        c3: { label: 'Cell 8a31', x: -6.6, z: 2.4, w: 4.2, d: 4.4, color: C.pink },
        c4: { label: 'Cell 8a32', x: -2.2, z: 2.4, w: 4.2, d: 4.4, color: C.sky }
      },
      nodes: {
        rider: { label: 'Rider', kind: 'crowd', x: -1.2, z: -0.8, scale: 0.3 },
        d1: { label: 'Car 1', kind: 'chip', x: -6.4, z: -1.4, color: C.lime, scale: 0.8 },
        d2: { label: 'Car 2', kind: 'chip', x: -1.4, z: 0.6, color: C.lime, scale: 0.8 },
        d3: { label: 'Car 3', kind: 'chip', x: -5.4, z: 3.2, color: C.lime, scale: 0.8 },
        d4: { label: 'Car 4', kind: 'chip', x: -1, z: 3.6, color: C.lime, scale: 0.8 },
        d5: { label: 'Car 5 (busy)', kind: 'chip', x: -3.4, z: -3.2, color: C.red, scale: 0.8 },
        loc: { label: 'Location service', x: 3.6, z: -3.4, color: C.orange, scale: 0.7 },
        idx: { label: 'Cell index', kind: 'cache', x: 7.2, z: -1, scale: 0.75 },
        match: { label: 'Matching', x: 3.6, z: 1.4, color: C.violet, scale: 0.7 },
        trips: { label: 'Trips', kind: 'db', x: 7.2, z: 3.6, color: C.teal, scale: 0.8 }
      },
      links: [['d1', 'loc'], ['d2', 'loc'], ['d3', 'loc'], ['d4', 'loc'], ['loc', 'idx'], ['rider', 'match'], ['match', 'idx'], ['match', 'trips'], ['match', 'd2']],
      stats: [{ id: 'upd', label: 'Location updates', icon: '📍' }, { id: 'cand', label: 'Candidates', icon: '🚗' }, { id: 'trip', label: 'Trip', icon: '🧾' }],
      steps: [
        { title: 'Cars report every 4 seconds', tag: 'UPDATES', show: A, links: [0, 1, 2, 3, 4], state: { idx: 'new' }, badges: { idx: '8a30: car 2, car 5', loc: '250k/s city-wide' },
          flows: [{ path: ['d1', 'loc'], kind: 'evt', rate: 0.8 }, { path: ['d2', 'loc'], kind: 'evt', rate: 0.8 }, { path: ['d3', 'loc'], kind: 'evt', rate: 0.8 }, { path: ['d4', 'loc'], kind: 'evt', rate: 0.8 }, { path: ['loc', 'idx'], rate: 1.2 }],
          stats: { upd: '4 per car per 16 s', cand: '–', trip: '–' },
          html: '<p>Every car sends its position. The location service files each car under the map cell it is in, in memory. Nothing durable is written per update.</p>' },
        { title: 'A rider asks for a car', tag: 'SEARCH', show: A, links: [5, 6], state: { rider: 'new', idx: 'check' }, badges: { rider: 'in cell 8a30', idx: 'search 8a30 + neighbours' },
          flows: [{ path: ['rider', 'match', 'idx'], rate: 1, reply: true }],
          stats: { upd: 'continuing', cand: '4 nearby (car 5 busy)', trip: 'requested' },
          html: '<p>Matching looks only at the rider\'s cell and its neighbours: a handful of cars instead of a million. Car 5 is on a trip and skipped.</p>' },
        { title: 'Claim the best car', tag: 'CLAIM', show: A, links: [7, 8], state: { d2: 'pass', trips: 'new' }, badges: { d2: 'offered (15 s lease)', trips: 'trip 551: matched' },
          flows: [{ path: ['match', 'd2'], rate: 1, reply: true }, { path: ['match', 'trips'], rate: 0.8 }],
          stats: { upd: 'continuing', cand: 'car 2: 3 min away', trip: ['matched', 'ok'] },
          html: '<p>Car 2 is closest by driving time. A conditional write moves it from available to offered, so no other rider can claim it; the trip record is stored durably.</p>' },
        { title: 'Location node restarts', tag: 'FAILURE', show: A, links: [0, 1, 2, 3, 4], state: { loc: 'down', idx: 'check' }, badges: { loc: 'restarting', idx: 'empty → refilled in 4 s' },
          flows: [{ path: ['d1', 'loc'], kind: 'fail', rate: 0.6 }, { path: ['d3', 'loc'], kind: 'fail', rate: 0.6 }],
          stats: { upd: 'resuming', cand: 'briefly fewer', trip: ['trips safe', 'ok'] },
          html: '<p>The in-memory index is lost, but every car re-sends its position within 4 seconds, so it rebuilds itself. Trips are in the durable database and untouched.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 10.3 payment state machine (3D) */
  reg('payment-story', function (host) {
    var A = ['shop', 'pay', 'intent', 'psp', 'ledger', 'rec'];
    DK.story(host, {
      layout: 'screen', height: 400,
      nodes: {
        shop: { label: 'Checkout', kind: 'box', x: -9.6, z: 0, color: C.sky, scale: 0.6 },
        pay: { label: 'Payments service', x: -4.8, z: 0, color: C.orange, scale: 0.85 },
        intent: { label: 'Payment intents', kind: 'db', x: -4.8, z: -4.2, color: C.amber, scale: 0.8 },
        psp: { label: 'Card processor', kind: 'cloud', x: 1.4, z: 0, color: C.violet },
        ledger: { label: 'Ledger', kind: 'db', x: -4.8, z: 4.4, color: C.teal, scale: 0.8 },
        rec: { label: 'Nightly reconciliation', x: 1.4, z: 4.4, color: C.green, scale: 0.6 }
      },
      links: [['shop', 'pay'], ['pay', 'intent'], ['pay', 'psp'], ['pay', 'ledger'], ['ledger', 'rec'], ['psp', 'rec']],
      stats: [{ id: 'state', label: 'Payment state', icon: '🔁' }, { id: 'key', label: 'Idempotency key', icon: '🔑' }, { id: 'charged', label: 'Times charged', icon: '💳' }],
      steps: [
        { title: 'Record the intent first', tag: '1', show: A, links: [0, 1], state: { intent: 'new' }, badges: { intent: 'order-81: authorising' },
          flows: [{ path: ['shop', 'pay', 'intent'], rate: 1 }],
          stats: { state: 'authorising', key: 'order-81', charged: '0' },
          html: '<p>Checkout asks to charge order 81 with key <code>order-81</code>. The service stores the intent <i>before</i> calling anyone.</p>' },
        { title: 'Call the processor… timeout', tag: '2', show: A, links: [2], state: { psp: 'check', pay: 'hot' }, badges: { psp: 'charged? unknown', pay: 'timeout after 10 s' },
          flows: [{ path: ['pay', 'psp'], kind: 'fail', rate: 1 }],
          stats: { state: ['pending (unknown)', 'warn'], key: 'order-81', charged: '0 or 1?' },
          html: '<p>The processor call times out. The card may or may not have been charged. Treating this as "failed" and charging again with a new key could charge twice.</p>' },
        { title: 'Retry with the same key', tag: '3', show: A, links: [0, 2], state: { psp: 'pass' }, badges: { psp: 'key seen → same result', shop: 'retry order-81' },
          flows: [{ path: ['shop', 'pay', 'psp'], rate: 1, reply: true }],
          stats: { state: 'authorised', key: 'order-81', charged: ['1', 'ok'] },
          html: '<p>The retry uses the same key, so the processor returns the original result instead of charging again. The intent moves forward to "authorised".</p>' },
        { title: 'Append to the ledger', tag: '4', show: A, links: [3], state: { ledger: 'new' }, badges: { ledger: 'anna −40 / shop-7 +40' },
          flows: [{ path: ['pay', 'ledger'], rate: 1 }],
          stats: { state: 'captured', key: 'order-81', charged: '1' },
          html: '<p>Capture appends a balanced pair of entries to the ledger. Nothing is edited; refunds are new entries.</p>' },
        { title: 'Reconcile every night', tag: '5', show: A, links: [4, 5], state: { rec: 'work' }, badges: { rec: '1,204,331 matched, 2 mismatches → tickets' },
          flows: [{ path: ['ledger', 'rec'], kind: 'evt', rate: 0.8 }, { path: ['psp', 'rec'], kind: 'evt', rate: 0.8 }],
          stats: { state: 'settled', key: 'order-81', charged: '1' },
          html: '<p>A nightly job compares every ledger entry with the processor\'s settlement file. The two mismatches become tickets for a human.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 10.4 waiting room model (2D) */
  reg('ticket-model', function (host) {
    var v = { admit: 1000, hold: 8, pay: 70 }, stats = el('div'), box = el('div');
    var FANS = 1000000, SEATS = 50000, DBCAP = 1800;
    host.appendChild(stats); host.appendChild(box);
    SD.slider(host, { label: 'Waiting room admits per second', min: 200, max: 6000, step: 100, value: v.admit, fmt: SD.fmt }, function (x) { v.admit = x; draw(); });
    SD.slider(host, { label: 'Seat hold length', min: 2, max: 20, step: 1, value: v.hold, fmt: function (x) { return x + ' min'; } }, function (x) { v.hold = x; draw(); });
    SD.slider(host, { label: 'Fans who pay within the hold', min: 40, max: 95, step: 5, value: v.pay, fmt: function (x) { return x + '%'; } }, function (x) { v.pay = x; draw(); });
    function draw() {
      // each admitted fan makes ~1.3 seat claims; claims beyond DBCAP fail
      var load = v.admit * 1.3, over = load > DBCAP;
      var served = Math.min(load, DBCAP) / 1.3;
      var p = v.pay / 100, sold = [], held = [], t, s = 0, h = 0, queue = [];
      for (t = 0; t <= 30 * 60; t += 30) {
        // per 30 s: new holds, expiries, payments
        var newHolds = Math.min(served * 30 * (over ? 0.55 : 1), Math.max(0, SEATS - s - h));
        queue.push({ t: t, n: newHolds });
        h += newHolds;
        while (queue.length && queue[0].t <= t - v.hold * 60) { var g = queue.shift(); h -= g.n; s += g.n * p; }
        sold.push([t / 60, Math.min(SEATS, s)]); held.push([t / 60, Math.max(0, h)]);
      }
      var soldOut = sold.filter(function (x) { return x[1] >= SEATS * 0.995; })[0];
      SD.stats(stats, [
        ['Seat DB load', SD.fmt(load) + '/s of ' + SD.fmt(DBCAP), over ? 'bad' : load > DBCAP * 0.8 ? 'warn' : 'ok'],
        ['Sold after 30 min', SD.fmt(Math.min(SEATS, Math.round(s))) + ' / 50k', s >= SEATS * 0.99 ? 'ok' : 'warn'],
        ['Sold out at', soldOut ? soldOut[0].toFixed(1) + ' min' : 'not yet']
      ]);
      box.innerHTML = SD.chart({ w: 640, h: 220, xmax: 30, ymax: SEATS, xticks: [0, 5, 10, 15, 20, 25, 30], yticks: [0, 25000, 50000], xfmt: function (x) { return x + ' min'; }, yfmt: SD.fmt, ylabel: 'Seats',
        series: [{ pts: sold, color: '#c8611f', width: 3, label: 'sold' }, { pts: held, color: '#d99a2b', dash: '5 4', label: 'on hold' }] }) +
        '<p class="ww-note">' + (over ? 'The booking database is overloaded: claims time out and fans retry, so fewer holds succeed. Lower the admission rate.' : 'The backend keeps up. Longer holds keep more seats locked by people who never pay; shorter holds pressure buyers.') + ' About ' + SD.fmt(FANS - SEATS) + ' fans will miss out whatever you choose.</p>';
    }
    draw();
  });

  /* -------------------------------------------------- 10.5 two cursors, one line (2D) */
  reg('collab-anim', function (host) {
    var steps = [
      { t: 'Both start from the same text', a: 'The cat sat', b: 'The cat sat', s: 'The cat sat', n: 'Alice and Bob each have a local copy of version 7.' },
      { t: 'They edit at the same moment', a: 'The big cat sat', b: 'The cat ', s: 'The cat sat', n: 'Alice inserts "big " at 4. Bob deletes 3 characters at 8 ("sat"). Each sees their own change instantly.' },
      { t: 'Without transformation', a: 'The big csat', b: 'The big cat ', s: '?', n: 'Alice applies Bob\'s "delete 3 at 8" literally. In her text position 8 is now inside "cat", so she deletes "at " instead of "sat". Her copy and Bob\'s now differ: divergence.', bad: true },
      { t: 'The server orders and transforms', a: 'The big cat ', b: 'The big cat ', s: 'The big cat ', n: 'The server received Alice\'s insert first (version 8). Bob\'s delete is transformed: position 8 becomes 12 because 4 characters were inserted before it.' },
      { t: 'Everyone converges', a: 'The big cat ', b: 'The big cat ', s: 'The big cat ', n: 'All three copies are identical at version 9. A CRDT reaches the same result differently: each character has a unique id, so "delete s, a, t" means the same characters on every copy.' }
    ];
    var i = 0, box = el('div', { class: 'ww-panel' }), nav = el('div');
    var back = el('button', { class: 'btn small ghost' }, ['← Back']), next = el('button', { class: 'btn small' }, ['Next →']);
    nav.appendChild(back); nav.appendChild(next); host.appendChild(box); host.appendChild(nav);
    function line(who, text, color, bad) {
      return '<div style="display:flex;gap:10px;align-items:center;margin:6px 0"><b style="width:70px;color:' + color + '">' + who + '</b><code style="font-size:18px;padding:6px 10px;border-radius:8px;background:' + (bad ? '#f6d5c8' : '#fbf3e4') + ';border:1px solid #e3cfae">' + esc(text).replace(/ /g, '·') + '<span style="border-left:2px solid ' + color + ';margin-left:1px"></span></code></div>';
    }
    function draw() {
      var s = steps[i];
      box.innerHTML = '<div style="font-size:12px;letter-spacing:.08em;color:#a0643a">STEP ' + (i + 1) + ' / ' + steps.length + '</div><h4 style="margin:4px 0 8px">' + esc(s.t) + '</h4>' +
        line('Alice', s.a, '#c8611f', s.bad) + line('Bob', s.b, '#2f8f83', s.bad) + line('Server', s.s, '#7a5aa8') + '<p class="ww-note">' + s.n + '</p>';
      back.disabled = i === 0; next.disabled = i === steps.length - 1;
    }
    back.onclick = function () { if (i) { i--; draw(); } };
    next.onclick = function () { if (i < steps.length - 1) { i++; draw(); } };
    draw();
  });

  /* -------------------------------------------------- 10.6 retention calculator (2D) */
  reg('retention-calc', function (host) {
    var v = { series: 100, raw: 15, min1: 90, hour: 730 }, stats = el('div'), box = el('div');
    host.appendChild(stats); host.appendChild(box);
    SD.slider(host, { label: 'Active series (millions)', min: 10, max: 300, step: 10, value: v.series }, function (x) { v.series = x; draw(); });
    SD.slider(host, { label: 'Keep 10-second points for', min: 1, max: 90, step: 1, value: v.raw, fmt: function (x) { return x + ' days'; } }, function (x) { v.raw = x; draw(); });
    SD.slider(host, { label: 'Keep 1-minute rollups for', min: 0, max: 365, step: 5, value: v.min1, fmt: function (x) { return x + ' days'; } }, function (x) { v.min1 = x; draw(); });
    SD.slider(host, { label: 'Keep 1-hour rollups for', min: 0, max: 1825, step: 30, value: v.hour, fmt: function (x) { return x + ' days'; } }, function (x) { v.hour = x; draw(); });
    function draw() {
      var n = v.series * 1e6, B = 1.5;
      var raw = n * 8640 * v.raw * B, m1 = n * 1440 * v.min1 * B * 3, h1 = n * 24 * v.hour * B * 3;   // rollups keep avg, min, max
      var all = raw + m1 + h1, naive = n * 8640 * Math.max(v.raw, v.min1, v.hour) * B;
      SD.stats(stats, [['Total storage', SD.bytes(all), all < 200e12 ? 'ok' : 'warn'], ['Without downsampling', SD.bytes(naive), 'bad'], ['Saved', naive ? Math.round((1 - all / naive) * 100) + '%' : '–', 'ok']]);
      var rows = [['10 s points', raw, '#c8611f'], ['1 min rollups', m1, '#d99a2b'], ['1 h rollups', h1, '#2f8f83']];
      var max = Math.max(raw, m1, h1, 1);
      box.innerHTML = '<div class="ww-panel">' + rows.map(function (r) { return '<div class="ww-bar"><span><b>' + r[0] + '</b></span><div><i style="width:' + Math.max(1, Math.round(r[1] / max * 100)) + '%;background:' + r[2] + '"></i></div><b>' + SD.bytes(r[1]) + '</b></div>'; }).join('') + '</div>' +
        '<p class="ww-note">Rollups keep average, minimum and maximum. Each sample is about 1.5 bytes after compression. Recent data stays on fast disks; older tiers move to object storage.</p>';
    }
    draw();
  });

  /* -------------------------------------------------- 10.7 KV ring (3D) */
  reg('kv-ring-story', function (host) {
    var R = 4.2, ids = ['n1', 'n2', 'n3', 'n4', 'n5', 'n6'], cols = [C.orange, C.teal, C.pink, C.amber, C.violet, C.green];
    var nodes = {
      app: { label: 'App', kind: 'box', x: -10.2, z: 0, color: C.sky, scale: 0.6 }
    };
    ids.forEach(function (id, k) {
      var a = -Math.PI / 2 + k * Math.PI / 3;
      nodes[id] = { label: 'Node ' + 'ABCDEF'[k], kind: 'db', x: Math.cos(a) * R, z: Math.sin(a) * R, color: cols[k], scale: 0.7 };
    });
    var A = ['app'].concat(ids);
    DK.story(host, {
      layout: 'screen', height: 420, nodes: nodes,
      links: [['app', 'n5'], ['n5', 'n1'], ['n5', 'n2'], ['n5', 'n3'], ['n1', 'n2'], ['n2', 'n3'], ['n3', 'n4'], ['n4', 'n5'], ['n5', 'n6'], ['n6', 'n1'], ['n5', 'n4']],
      stats: [{ id: 'op', label: 'Request', icon: '🔑' }, { id: 'acks', label: 'Replies', icon: '✅' }, { id: 'note', label: 'Mechanism', icon: '🛠' }],
      steps: [
        { title: 'Hash the key onto the ring', tag: 'ROUTE', show: A, links: [0], state: { n5: 'work' }, badges: { n5: 'coordinator', n1: 'cart:anna → A, B, C' },
          flows: [{ path: ['app', 'n5'], rate: 1 }],
          stats: { op: 'put cart:anna', acks: '–', note: 'consistent hashing' },
          html: '<p>Any node can coordinate. Node E hashes the key; it lands just past node A, so its N = 3 replicas are A, B and C, the next three nodes clockwise.</p>' },
        { title: 'Write to three, wait for two', tag: 'W = 2', show: A, links: [1, 2, 3], state: { n1: 'pass', n2: 'pass', n3: 'check' }, badges: { n1: 'ack', n2: 'ack', n3: 'slow…' },
          flows: [{ path: ['n5', 'n1'], rate: 1, reply: true }, { path: ['n5', 'n2'], rate: 1, reply: true }, { path: ['n5', 'n3'], rate: 0.4 }],
          stats: { op: 'put cart:anna', acks: ['2 of 3 → success', 'ok'], note: 'W = 2' },
          html: '<p>The coordinator sends the write to all three and answers the app after two acknowledgements. C will catch up shortly.</p>' },
        { title: 'Node B goes down', tag: 'HANDOFF', show: A, links: [1, 3, 10], state: { n2: 'down', n4: 'work' }, badges: { n2: 'down', n4: 'holds hint for B' },
          flows: [{ path: ['n5', 'n1'], rate: 1, reply: true }, { path: ['n5', 'n3'], rate: 1, reply: true }, { path: ['n5', 'n4'], rate: 0.8 }],
          stats: { op: 'put cart:anna (v2)', acks: ['A, C + hint on D', 'ok'], note: 'hinted handoff' },
          html: '<p>B is down. The write still reaches W = 2 on A and C, and node D keeps a copy with a hint "this belongs to B". Writes stay available.</p>' },
        { title: 'Gossip spreads the news', tag: 'GOSSIP', show: A, links: [4, 5, 6, 7, 8, 9], state: { n2: 'pass' }, badges: { n2: 'back up', n4: 'hands over v2 to B' },
          flows: [{ path: ['n1', 'n2'], kind: 'evt', rate: 0.6 }, { path: ['n3', 'n4'], kind: 'evt', rate: 0.6 }, { path: ['n5', 'n6'], kind: 'evt', rate: 0.6 }, { path: ['n6', 'n1'], kind: 'evt', rate: 0.6 }],
          stats: { op: '–', acks: '–', note: 'gossip + handoff' },
          html: '<p>Nodes exchange heartbeats with random peers every second, so everyone learns that B is back. D hands over the hinted write.</p>' },
        { title: 'Read with R = 2 and repair', tag: 'READ', show: A, links: [0, 1, 2], state: { n1: 'pass', n2: 'check' }, badges: { n1: 'v2', n2: 'v1 → repaired to v2' },
          flows: [{ path: ['app', 'n5'], rate: 1, reply: true }, { path: ['n5', 'n1'], rate: 1, reply: true }, { path: ['n5', 'n2'], rate: 1, reply: true }],
          stats: { op: 'get cart:anna', acks: ['v2 returned', 'ok'], note: 'R = 2, read repair' },
          html: '<p>A read asks two replicas. A has v2, B still has v1: the newest wins and the coordinator writes v2 back to B. Because W + R &gt; N, the read always overlaps the last acknowledged write.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 10.8 GPU capacity vs queue time (2D) */
  reg('gpu-queue', function (host) {
    var v = { rps: 120, gpus: 40, tokens: 500, small: 0 }, stats = el('div'), box = el('div');
    var PER = 2500, COST = 9;   // output tokens/s per server, $ per server-hour
    host.appendChild(stats); host.appendChild(box);
    SD.slider(host, { label: 'Requests per second', min: 20, max: 300, step: 10, value: v.rps }, function (x) { v.rps = x; draw(); });
    SD.slider(host, { label: 'GPU servers', min: 10, max: 120, step: 2, value: v.gpus }, function (x) { v.gpus = x; draw(); });
    SD.slider(host, { label: 'Average answer length', min: 100, max: 1500, step: 50, value: v.tokens, fmt: function (x) { return x + ' tokens'; } }, function (x) { v.tokens = x; draw(); });
    SD.slider(host, { label: 'Share routed to a small model', min: 0, max: 80, step: 10, value: v.small, fmt: function (x) { return x + '%'; } }, function (x) { v.small = x; draw(); });
    function wait(rps, c) {
      var lam = rps * (1 - v.small / 100), mu = PER / v.tokens, rho = lam / (c * mu);   // mu: requests/s one server finishes
      if (rho >= 1) return { rho: rho, w: Infinity };
      return { rho: rho, w: Math.pow(rho, Math.sqrt(2 * (c + 1)) - 1) / (c * (1 - rho)) / mu };   // Sakasegawa approximation
    }
    function draw() {
      var r = wait(v.rps, v.gpus), pts = [], x;
      for (x = 20; x <= 300; x += 5) { var q = wait(x, v.gpus); pts.push([x, Math.min(10, isFinite(q.w) ? q.w : 10)]); }
      var cost = v.gpus * COST * 730, perReq = v.gpus * COST / 3600 / Math.max(1, v.rps);
      SD.stats(stats, [
        ['GPU busy', Math.min(999, Math.round(r.rho * 100)) + '%', r.rho < 0.7 ? 'ok' : r.rho < 0.9 ? 'warn' : 'bad'],
        ['Queue wait (avg)', isFinite(r.w) ? (r.w < 1 ? Math.round(r.w * 1000) + ' ms' : r.w.toFixed(1) + ' s') : 'grows forever', isFinite(r.w) && r.w < 0.5 ? 'ok' : isFinite(r.w) && r.w < 3 ? 'warn' : 'bad'],
        ['Large-model bill', '$' + SD.fmt(cost) + '/month'],
        ['Per request', '$' + perReq.toFixed(4)]
      ]);
      box.innerHTML = SD.chart({ w: 640, h: 220, xmin: 20, xmax: 300, ymax: 10, xticks: [20, 100, 200, 300], yticks: [0, 5, 10], yfmt: function (y) { return y + ' s'; }, xlabel: 'requests per second', ylabel: 'Queue wait',
        series: [{ pts: pts, color: '#c8611f', width: 3, label: 'wait' }], marks: [{ x: v.rps, color: '#2f8f83', label: 'now' }] }) +
        '<p class="ww-note">Queue wait stays near zero until the GPUs are about 80% busy, then shoots up. Routing easy questions to a small model or shortening answers moves the whole curve to the right.</p>';
    }
    draw();
  });
})();
