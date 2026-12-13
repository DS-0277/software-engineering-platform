/*
 * System Design course, chapter 6 widgets (Asynchronous Processing and Event Streaming).
 */
(function () {
  'use strict';
  var C = { orange: 0xfb923c, teal: 0x2dd4bf, pink: 0xf472b6, amber: 0xfbbf24, blue: 0x60a5fa, green: 0x4ade80, violet: 0xa78bfa, red: 0xf87171, sky: 0x38bdf8, lime: 0xa3e635 };

  /* -------------------------------------------------- 6.1 queue absorbs a spike (3D) */
  reg('queue-story', function (host) {
    var A = ['crowd', 'web', 'q', 'w1', 'w2', 'w3'], A5 = A.concat(['w4', 'w5']);
    DK.story(host, {
      layout: 'screen', height: 380,
      nodes: {
        crowd: { label: 'Shoppers', kind: 'crowd', x: -9.4, z: 0, scale: 0.45 },
        web: { label: 'Web servers', x: -5.6, z: 0, color: C.orange, scale: 0.85 },
        q: { label: 'email-jobs queue', kind: 'queue', x: -1.4, z: 0, color: C.violet },
        w1: { label: 'Worker 1', x: 3.6, z: -3, color: C.teal, scale: 0.6 },
        w2: { label: 'Worker 2', x: 3.6, z: 0, color: C.teal, scale: 0.6 },
        w3: { label: 'Worker 3', x: 3.6, z: 3, color: C.teal, scale: 0.6 },
        w4: { label: 'Worker 4', x: 7.2, z: -1.5, color: C.lime, scale: 0.6 },
        w5: { label: 'Worker 5', x: 7.2, z: 1.5, color: C.lime, scale: 0.6 }
      },
      links: [['crowd', 'web'], ['web', 'q', 'async'], ['q', 'w1', 'async'], ['q', 'w2', 'async'], ['q', 'w3', 'async'], ['q', 'w4', 'async'], ['q', 'w5', 'async']],
      stats: [{ id: 'in', label: 'Jobs in', icon: '📥' }, { id: 'out', label: 'Jobs done', icon: '📤' }, { id: 'depth', label: 'Waiting', icon: '📦' }, { id: 'age', label: 'Oldest job', icon: '⏳' }],
      steps: [
        { title: 'A quiet morning', tag: 'STEADY', show: A, links: [0, 1, 2, 3, 4], badges: { q: '12 waiting', web: 'replies at once' },
          flows: [{ path: ['crowd', 'web'], rate: 0.6, reply: true }, { path: ['web', 'q'], kind: 'evt', rate: 0.6 }, { path: ['q', 'w1'], kind: 'evt', rate: 0.25 }, { path: ['q', 'w2'], kind: 'evt', rate: 0.25 }, { path: ['q', 'w3'], kind: 'evt', rate: 0.25 }],
          stats: { in: '50/s', out: '50/s', depth: ['12', 'ok'], age: ['0.3 s', 'ok'] },
          html: '<p>Web servers save each order, drop an "send receipt" job in the queue and reply at once. Three workers keep up easily.</p>' },
        { title: 'Flash sale', tag: 'SPIKE', show: A, links: [0, 1, 2, 3, 4], state: { q: 'hot' }, badges: { q: '38,000 waiting', web: 'still replies in 40 ms' },
          flows: [{ path: ['crowd', 'web'], rate: 2.4, reply: true }, { path: ['web', 'q'], kind: 'evt', rate: 2.4 }, { path: ['q', 'w1'], kind: 'evt', rate: 0.3 }, { path: ['q', 'w2'], kind: 'evt', rate: 0.3 }, { path: ['q', 'w3'], kind: 'evt', rate: 0.3 }],
          stats: { in: ['900/s', 'warn'], out: '150/s', depth: ['38,000', 'warn'], age: ['4 min', 'warn'] },
          html: '<p>Traffic jumps 18×. Checkout stays fast because nobody waits for email. The queue absorbs the burst; workers keep their steady pace, so receipts arrive a few minutes late, and nothing breaks.</p>' },
        { title: 'A worker crashes mid-job', tag: 'REDELIVER', show: A, links: [1, 2, 3, 4], state: { w2: 'down', q: 'check' }, badges: { w2: 'crashed before ack', q: 'job #5521 visible again in 30 s' },
          flows: [{ path: ['q', 'w2'], kind: 'fail', rate: 0.6 }, { path: ['q', 'w1'], kind: 'evt', rate: 0.4 }, { path: ['q', 'w3'], kind: 'evt', rate: 0.4 }],
          stats: { in: '900/s', out: '100/s', depth: ['41,000', 'warn'], age: ['5 min', 'warn'] },
          html: '<p>Worker 2 dies holding a job it never acknowledged. After the visibility timeout the job reappears and another worker takes it. Nothing is lost, but the job may run twice.</p>' },
        { title: 'Scale on queue age', tag: 'AUTOSCALE', show: A5, links: [1, 2, 3, 4, 5, 6], state: { w4: 'new', w5: 'new' }, badges: { w4: 'added', w5: 'added', q: 'draining' },
          flows: [{ path: ['web', 'q'], kind: 'evt', rate: 1.2 }, { path: ['q', 'w1'], kind: 'evt', rate: 0.5 }, { path: ['q', 'w2'], kind: 'evt', rate: 0.5 }, { path: ['q', 'w3'], kind: 'evt', rate: 0.5 }, { path: ['q', 'w4'], kind: 'evt', rate: 0.5 }, { path: ['q', 'w5'], kind: 'evt', rate: 0.5 }],
          stats: { in: '400/s', out: ['700/s', 'ok'], depth: ['shrinking', 'ok'], age: ['2 min', 'warn'] },
          html: '<p>The autoscaler watches the oldest job\'s age (not CPU) and adds workers. Output now beats input, so the backlog drains.</p>' },
        { title: 'Back to normal', tag: 'DRAINED', show: A, links: [0, 1, 2, 3, 4], badges: { q: '9 waiting' },
          flows: [{ path: ['crowd', 'web'], rate: 0.6, reply: true }, { path: ['web', 'q'], kind: 'evt', rate: 0.6 }, { path: ['q', 'w1'], kind: 'evt', rate: 0.25 }, { path: ['q', 'w2'], kind: 'evt', rate: 0.25 }, { path: ['q', 'w3'], kind: 'evt', rate: 0.25 }],
          stats: { in: '50/s', out: '50/s', depth: ['9', 'ok'], age: ['0.2 s', 'ok'] },
          html: '<p>The queue is empty again and the extra workers are removed. Users only noticed late receipts, never a slow checkout.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 6.1 worker sizing lab (2D) */
  reg('queue-drain', function (host) {
    var v = { workers: 6, rate: 20 }, stats = el('div'), box = el('div');
    host.appendChild(stats); host.appendChild(box);
    SD.slider(host, { label: 'Workers', min: 1, max: 20, step: 1, value: v.workers }, function (x) { v.workers = x; draw(); });
    SD.slider(host, { label: 'Jobs per worker per minute', min: 5, max: 40, step: 1, value: v.rate }, function (x) { v.rate = x; draw(); });
    function arrivals(m) {   // jobs per minute over a day (m = minute of day)
      var h = m / 60, base = 30 + 70 * Math.max(0, Math.sin((h - 6) / 18 * Math.PI));
      if (h >= 12 && h < 13.5) base += 260;     // lunchtime spike
      if (h >= 19 && h < 20) base += 120;       // evening bump
      return h < 6 ? 25 : base;
    }
    function draw() {
      var cap = v.workers * v.rate, q = 0, pts = [], inPts = [], maxQ = 0, maxAge = 0, end = 0;
      for (var m = 0; m < 1440; m += 5) {
        var a = arrivals(m) * 5;
        q = Math.max(0, q + a - cap * 5);
        maxQ = Math.max(maxQ, q);
        var age = q / cap;   // minutes to clear the backlog
        maxAge = Math.max(maxAge, age);
        pts.push([m / 60, q]); inPts.push([m / 60, arrivals(m)]);
        end = q;
      }
      var ymax = Math.max(500, Math.ceil(maxQ * 1.15 / 500) * 500);
      box.innerHTML = SD.chart({ w: 660, h: 240, xmin: 0, xmax: 24, ymin: 0, ymax: ymax, xticks: [0, 6, 12, 18, 24], xfmt: function (x) { return x + ':00'; }, yfmt: SD.fmt, xlabel: 'Time of day', ylabel: 'Jobs waiting',
        series: [{ pts: pts, color: '#8b6bbf', width: 3, label: 'queue depth' }], marks: [{ x: 12, color: '#c8611f', label: 'lunch rush' }], label: 'Queue depth over one day' });
      var worst = maxAge < 1 ? Math.round(maxAge * 60) + ' s' : Math.round(maxAge) + ' min';
      SD.stats(stats, [['Capacity', cap + ' jobs/min'], ['Peak arrivals', Math.round(arrivals(12.5 * 60)) + ' jobs/min'], ['Worst delay', worst, maxAge <= 5 ? 'ok' : maxAge <= 30 ? 'warn' : 'bad'], ['At midnight', end > 1 ? SD.fmt(end) + ' still waiting' : 'empty', end > 1 ? 'bad' : 'ok'], ['Cost', '$' + v.workers * 40 + '/mo']]);
    }
    draw();
  });

  /* -------------------------------------------------- 6.2 pub/sub fan-out (3D) */
  reg('pubsub-story', function (host) {
    var A = ['orders', 'topic', 'email', 'analytics', 'loyalty'], A2 = A.concat(['fraud']);
    DK.story(host, {
      layout: 'screen', height: 380,
      nodes: {
        orders: { label: 'Order service', x: -7.6, z: 0, color: C.orange, scale: 0.85 },
        topic: { label: 'Topic: OrderPlaced', kind: 'queue', x: -2.6, z: 0, color: C.violet },
        email: { label: 'Email', x: 3, z: -3.6, color: C.sky, scale: 0.6 },
        analytics: { label: 'Analytics', x: 3, z: -1.2, color: C.teal, scale: 0.6 },
        loyalty: { label: 'Loyalty points', x: 3, z: 1.2, color: C.amber, scale: 0.6 },
        fraud: { label: 'Fraud checks (new)', x: 3, z: 3.6, color: C.pink, scale: 0.6 }
      },
      links: [['orders', 'topic', 'async'], ['topic', 'email', 'async'], ['topic', 'analytics', 'async'], ['topic', 'loyalty', 'async'], ['topic', 'fraud', 'async']],
      stats: [{ id: 'pub', label: 'Published', icon: '📣' }, { id: 'subs', label: 'Subscribers', icon: '👂' }, { id: 'deliv', label: 'Deliveries', icon: '📬' }, { id: 'pubchg', label: 'Publisher changes', icon: '🛠' }],
      steps: [
        { title: 'One event, every subscriber', tag: 'FAN-OUT', show: A, links: [0, 1, 2, 3], badges: { topic: 'order #81', email: 'copy', analytics: 'copy', loyalty: 'copy' },
          flows: [{ path: ['orders', 'topic'], kind: 'evt', rate: 1 }, { path: ['topic', 'email'], kind: 'evt', rate: 1 }, { path: ['topic', 'analytics'], kind: 'evt', rate: 1 }, { path: ['topic', 'loyalty'], kind: 'evt', rate: 1 }],
          stats: { pub: '1 event', subs: '3', deliv: '3', pubchg: '0' },
          html: '<p>The order service publishes one fact, "OrderPlaced", and moves on. Each subscriber gets its own copy.</p>' },
        { title: 'Add a subscriber', tag: 'NEW', show: A2, links: [0, 1, 2, 3, 4], state: { fraud: 'new' }, badges: { fraud: 'subscribed today', orders: 'unchanged' },
          flows: [{ path: ['orders', 'topic'], kind: 'evt', rate: 1 }, { path: ['topic', 'email'], kind: 'evt', rate: 1 }, { path: ['topic', 'analytics'], kind: 'evt', rate: 1 }, { path: ['topic', 'loyalty'], kind: 'evt', rate: 1 }, { path: ['topic', 'fraud'], kind: 'evt', rate: 1 }],
          stats: { pub: '1 event', subs: '4', deliv: '4', pubchg: ['0', 'ok'] },
          html: '<p>The fraud team subscribes. No one touches the order service: no deploy, no new call in checkout, no meeting.</p>' },
        { title: 'A slow subscriber', tag: 'ISOLATED', show: A2, links: [0, 1, 2, 3, 4], state: { analytics: 'hot' }, badges: { analytics: '20 min behind', email: 'on time', loyalty: 'on time', fraud: 'on time' },
          flows: [{ path: ['orders', 'topic'], kind: 'evt', rate: 1.2 }, { path: ['topic', 'email'], kind: 'evt', rate: 1.2 }, { path: ['topic', 'analytics'], kind: 'evt', rate: 0.3 }, { path: ['topic', 'loyalty'], kind: 'evt', rate: 1.2 }, { path: ['topic', 'fraud'], kind: 'evt', rate: 1.2 }],
          stats: { pub: 'fast', subs: '4', deliv: '4 per event', pubchg: '0' },
          html: '<p>Analytics is running a heavy job and falls behind. Its own subscription queue grows; everyone else, including checkout, is unaffected.</p>' },
        { title: 'Filtering', tag: 'FILTER', show: A2, links: [0, 1, 2, 3, 4], state: { fraud: 'check' }, badges: { fraud: 'only orders > €1,000', topic: 'order #82: €35' },
          flows: [{ path: ['orders', 'topic'], kind: 'evt', rate: 1 }, { path: ['topic', 'email'], kind: 'evt', rate: 1 }, { path: ['topic', 'analytics'], kind: 'evt', rate: 1 }, { path: ['topic', 'loyalty'], kind: 'evt', rate: 1 }],
          stats: { pub: '1 event', subs: '4', deliv: '3 (1 filtered)', pubchg: '0' },
          html: '<p>Fraud only wants big orders, so its subscription has a filter. A €35 order is not delivered to it at all, saving work and traffic.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 6.3 partitions and consumer groups (3D) */
  reg('partition-story', function (host) {
    var P = ['p0', 'p1', 'p2', 'p3'], base = ['prod'].concat(P);
    DK.story(host, {
      layout: 'screen', height: 400,
      zones: { grp: { label: 'Consumer group: shipping', x: 5.6, z: 0, w: 5.4, d: 10, color: C.teal } },
      nodes: {
        prod: { label: 'Order events', x: -8.4, z: 0, color: C.orange, scale: 0.8 },
        p0: { label: 'Partition 0', kind: 'queue', x: -2.6, z: -3.6, color: C.violet, scale: 0.8 },
        p1: { label: 'Partition 1', kind: 'queue', x: -2.6, z: -1.2, color: C.violet, scale: 0.8 },
        p2: { label: 'Partition 2', kind: 'queue', x: -2.6, z: 1.2, color: C.violet, scale: 0.8 },
        p3: { label: 'Partition 3', kind: 'queue', x: -2.6, z: 3.6, color: C.violet, scale: 0.8 },
        c1: { label: 'Consumer A', x: 5.6, z: -2.2, color: C.teal, scale: 0.6 },
        c2: { label: 'Consumer B', x: 5.6, z: 1.4, color: C.sky, scale: 0.6 },
        c3: { label: 'Consumer C', x: 5.6, z: 4, color: C.lime, scale: 0.6 }
      },
      links: [['prod', 'p0'], ['prod', 'p1'], ['prod', 'p2'], ['prod', 'p3'], ['p0', 'c1', 'async'], ['p1', 'c1', 'async'], ['p2', 'c2', 'async'], ['p3', 'c2', 'async'], ['p1', 'c3', 'async'], ['p3', 'c3', 'async'], ['p2', 'c1', 'async']],
      stats: [{ id: 'key', label: 'Key', icon: '🔑' }, { id: 'order', label: 'Order per key', icon: '🔢' }, { id: 'par', label: 'Busy consumers', icon: '⚙️' }],
      steps: [
        { title: 'Keyed by order id', tag: 'PARTITIONS', show: base, zones: [], links: [0, 1, 2, 3], badges: { p0: 'offset 1,204', p1: 'offset 988', p2: 'order 81: Placed, Paid', p3: 'offset 1,512' },
          flows: [{ path: ['prod', 'p2'], kind: 'evt', rate: 1 }, { path: ['prod', 'p0'], kind: 'evt', rate: 0.6 }, { path: ['prod', 'p1'], kind: 'evt', rate: 0.6 }, { path: ['prod', 'p3'], kind: 'evt', rate: 0.6 }],
          stats: { key: 'order id', order: ['kept', 'ok'], par: '–' },
          html: '<p>Each event goes to a partition by hash of its key. All of order 81\'s events share a key, so they land in partition 2, in order. Events are appended and kept; nothing is deleted when read.</p>' },
        { title: 'Two consumers share the work', tag: 'GROUP', show: base.concat(['c1', 'c2']), zones: ['grp'], links: [0, 1, 2, 3, 4, 5, 6, 7], badges: { c1: 'reads P0, P1', c2: 'reads P2, P3' },
          flows: [{ path: ['p0', 'c1'], kind: 'evt', rate: 0.7 }, { path: ['p1', 'c1'], kind: 'evt', rate: 0.7 }, { path: ['p2', 'c2'], kind: 'evt', rate: 0.7 }, { path: ['p3', 'c2'], kind: 'evt', rate: 0.7 }],
          stats: { key: 'order id', order: ['kept', 'ok'], par: '2 of 2' },
          html: '<p>In a consumer group, each partition is read by exactly one member. Each member tracks its offset per partition.</p>' },
        { title: 'A consumer joins: rebalance', tag: 'REBALANCE', show: base.concat(['c1', 'c2', 'c3']), zones: ['grp'], links: [0, 1, 2, 3, 4, 6, 8, 9], state: { c3: 'new' }, badges: { c1: 'P0', c2: 'P2', c3: 'P1, P3 (moved)' },
          flows: [{ path: ['p0', 'c1'], kind: 'evt', rate: 0.7 }, { path: ['p2', 'c2'], kind: 'evt', rate: 0.7 }, { path: ['p1', 'c3'], kind: 'evt', rate: 0.7 }, { path: ['p3', 'c3'], kind: 'evt', rate: 0.7 }],
          stats: { key: 'order id', order: ['kept', 'ok'], par: '3 of 3' },
          html: '<p>Consumer C joins. The group pauses briefly and reassigns partitions. C picks up P1 and P3 from the committed offsets. With 4 partitions, a 5th consumer would sit idle.</p>' },
        { title: 'Random keys break order', tag: 'BAD KEY', show: base.concat(['c1', 'c2']), zones: ['grp'], links: [0, 1, 2, 3, 4, 5, 6, 7], state: { c2: 'bad' }, badges: { p0: 'order 81: Paid', p2: 'order 81: Shipped', p3: 'order 81: Placed', c2: 'Shipped before Placed?!' },
          flows: [{ path: ['prod', 'p0'], kind: 'evt', rate: 0.8 }, { path: ['prod', 'p2'], kind: 'evt', rate: 0.8 }, { path: ['prod', 'p3'], kind: 'evt', rate: 0.8 }, { path: ['p2', 'c2'], kind: 'fail', rate: 0.9 }],
          stats: { key: 'random UUID', order: ['lost', 'bad'], par: '2 of 2' },
          html: '<p>Keyed by a random id, one order\'s events scatter across partitions read in parallel, so "Shipped" can be handled before "Placed". Order exists only within a partition.</p>' },
        { title: 'Replay from the start', tag: 'REPLAY', show: base.concat(['c1']), zones: [], links: [4, 5, 10], state: { c1: 'work' }, badges: { c1: 'new search index: offset → 0', p0: 'kept 14 days', p1: '', p2: '', p3: '' },
          flows: [{ path: ['p0', 'c1'], kind: 'evt', rate: 1.6 }, { path: ['p1', 'c1'], kind: 'evt', rate: 1.6 }, { path: ['p2', 'c1'], kind: 'evt', rate: 1.6 }],
          stats: { key: 'order id', order: ['kept', 'ok'], par: 'new group, from offset 0' },
          html: '<p>A new search-index service starts a new group at offset 0 and replays two weeks of history to build its data, without asking any other service.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 6.4 duplicate charge and idempotency (3D) */
  reg('idempotency-story', function (host) {
    var A = ['app', 'api', 'psp', 'keys'];
    DK.story(host, {
      layout: 'screen', height: 360,
      nodes: {
        app: { label: 'Phone app', kind: 'box', x: -7.6, z: 0, color: C.sky, scale: 0.7 },
        api: { label: 'Payments API', x: -1.8, z: 0, color: C.orange, scale: 0.85 },
        psp: { label: 'Card network', kind: 'cloud', x: 4.6, z: -1.6, color: C.violet },
        keys: { label: 'Idempotency keys', kind: 'db', x: 4.6, z: 2.6, color: C.teal, scale: 0.8 }
      },
      links: [['app', 'api'], ['api', 'psp'], ['api', 'keys']],
      stats: [{ id: 'try', label: 'Attempts', icon: '🔁' }, { id: 'charged', label: 'Charged', icon: '💳' }, { id: 'user', label: 'User sees', icon: '📱' }],
      steps: [
        { title: 'Pay €60', tag: 'TRY 1', show: ['app', 'api', 'psp'], links: [0, 1], state: { psp: 'pass' }, badges: { psp: 'charged €60 ✓', app: 'waiting…' },
          flows: [{ path: ['app', 'api', 'psp'], rate: 1, reply: true }],
          stats: { try: '1', charged: '€60', user: 'spinner' },
          html: '<p>The app sends "pay €60". The API charges the card successfully.</p>' },
        { title: 'The reply is lost', tag: 'TIMEOUT', show: ['app', 'api', 'psp'], links: [0], state: { app: 'bad' }, badges: { app: 'timed out: retry!', api: 'reply lost on bad Wi-Fi' },
          flows: [{ path: ['api', 'app'], kind: 'fail', rate: 1 }],
          stats: { try: '1', charged: '€60', user: ['"Something went wrong"', 'warn'] },
          html: '<p>The phone\'s connection drops before the "success" reply arrives. From the app\'s point of view, the payment might or might not have happened.</p>' },
        { title: 'Retry: charged twice', tag: 'TRY 2', show: ['app', 'api', 'psp'], links: [0, 1], state: { psp: 'bad' }, badges: { psp: 'charged €60 again ✗', app: 'success' },
          flows: [{ path: ['app', 'api', 'psp'], kind: 'fail', rate: 1, reply: true }],
          stats: { try: '2', charged: ['€120', 'bad'], user: ['angry customer', 'bad'] },
          html: '<p>The app retries (as it should). The API sees a brand-new request and charges again. The customer pays €120 for one order.</p>' },
        { title: 'Fix: send an idempotency key', tag: 'KEY', show: A, links: [0, 1, 2], state: { keys: 'new' }, badges: { app: 'key = 7f3a… (same on retries)', keys: '7f3a → charged, receipt R81', psp: 'charged €60' },
          flows: [{ path: ['app', 'api'], rate: 1, reply: true }, { path: ['api', 'keys'], rate: 1, reply: true }, { path: ['api', 'psp'], rate: 0.8, reply: true }],
          stats: { try: '1', charged: '€60', user: 'spinner' },
          html: '<p>The app creates a unique key for this payment and sends it with every attempt. The API stores the key with the result, in the same transaction as recording the charge.</p>' },
        { title: 'Retry is now harmless', tag: 'TRY 2', show: A, links: [0, 2], state: { keys: 'pass', psp: '' }, badges: { keys: 'seen 7f3a → return R81', psp: 'not called', app: 'success' },
          flows: [{ path: ['app', 'api', 'keys'], rate: 1, reply: true }],
          stats: { try: '2', charged: ['€60', 'ok'], user: ['paid once', 'ok'] },
          html: '<p>The retry carries the same key. The API finds it, returns the stored receipt, and never calls the card network again. At-least-once delivery, effectively-once effect.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 6.5 poison message simulation (2D) */
  reg('poison-sim', function (host) {
    var v = { poison: false, limit: false, dlq: false };
    var opts = el('div', { class: 'ww-choices', style: 'margin:6px 0' }), stats = el('div'), lanes = el('div', { class: 'ww-panel' }), box = el('div');
    host.appendChild(opts); host.appendChild(stats); host.appendChild(lanes); host.appendChild(box);
    var LAB = { poison: '☠️ Inject a poison message', limit: 'Retry limit (3 tries)', dlq: 'Dead-letter queue' };
    Object.keys(LAB).forEach(function (k) { opts.appendChild(el('button', { type: 'button', class: 'ww-choice', 'data-k': k, onclick: function () { v[k] = !v[k]; if (k === 'dlq' && v.dlq) v.limit = true; if (k === 'limit' && !v.limit) v.dlq = false; draw(); } })); });
    function draw() {
      opts.querySelectorAll('button').forEach(function (b) { var k = b.getAttribute('data-k'); b.classList.toggle('on', v[k]); b.textContent = (v[k] ? '✓ ' : '') + LAB[k]; });
      // ordered queue, 1 consumer, 10 msgs/s capacity, 8 arriving per second, poison arrives at t=20s
      var depth = 0, pts = [], done = 0, stuck = false, tries = 0, dead = 0, blockedFor = 0;
      for (var t = 0; t <= 120; t++) {
        depth += 8;
        if (v.poison && t === 20) { stuck = true; tries = 0; }
        if (stuck) {
          tries++;
          blockedFor++;
          if (v.limit && tries >= 3) { stuck = false; if (v.dlq) dead++; }
        } else {
          var n = Math.min(depth, 10); depth -= n; done += n;
        }
        pts.push([t, depth]);
      }
      box.innerHTML = SD.chart({ w: 660, h: 220, xmin: 0, xmax: 120, ymin: 0, ymax: 1000, xticks: [0, 20, 40, 60, 80, 100, 120], yticks: [0, 250, 500, 750, 1000], xfmt: function (x) { return x + ' s'; }, xlabel: 'Seconds', ylabel: 'Messages waiting',
        series: [{ pts: pts, color: '#8b6bbf', width: 3, label: 'backlog' }], marks: v.poison ? [{ x: 20, color: '#c2453a', label: 'poison arrives' }] : [], label: 'Backlog of an ordered queue' });
      var cell = function (txt, bg, fg) { return '<span style="display:inline-block;min-width:34px;padding:4px 6px;margin:2px;border-radius:8px;text-align:center;font:700 12px var(--mono);background:' + bg + ';color:' + (fg || '#3b2a1a') + '">' + txt + '</span>'; };
      var row = '';
      for (var i = 0; i < 9; i++) row += (v.poison && i === 2 && (!v.limit)) ? cell('☠️', '#f3c3b8') : cell('m' + (i + 1), '#efdcbc');
      lanes.innerHTML = '<div style="font-weight:700;margin-bottom:4px">Main queue (strict order) → worker</div>' + row +
        (v.dlq && v.poison ? '<div style="margin-top:8px;font-weight:700">Dead-letter queue</div>' + cell('☠️', '#f3c3b8') + ' <small style="color:#8a4b14">waiting for an engineer (alert sent)</small>' : '');
      SD.stats(stats, [['Processed in 2 min', SD.fmt(done), done > 900 ? 'ok' : done > 400 ? 'warn' : 'bad'], ['Backlog at end', SD.fmt(depth), depth < 50 ? 'ok' : depth < 300 ? 'warn' : 'bad'], ['Queue blocked for', blockedFor + ' s', blockedFor === 0 ? 'ok' : blockedFor < 10 ? 'warn' : 'bad'], ['In DLQ', dead]]);
    }
    draw();
  });

  /* -------------------------------------------------- 6.6 event sourcing and read models (3D) */
  reg('eventsourcing-story', function (host) {
    var A = ['cmd', 'store', 'bal'], B = A.concat(['read']), Cn = B.concat(['report']);
    DK.story(host, {
      layout: 'screen', height: 380,
      nodes: {
        cmd: { label: 'Account commands', x: -8, z: 0, color: C.orange, scale: 0.75 },
        store: { label: 'Event store', kind: 'queue', x: -2.8, z: 0, color: C.violet },
        bal: { label: 'Balance (replayed)', kind: 'chip', x: 2.6, z: -3, color: C.amber, scale: 1.1 },
        read: { label: 'Read model: statement', kind: 'db', x: 3.4, z: 0.6, color: C.teal, scale: 0.8 },
        report: { label: 'New projection: monthly spend', kind: 'db', x: 3.4, z: 4, color: C.pink, scale: 0.8 }
      },
      links: [['cmd', 'store'], ['store', 'bal', 'async'], ['store', 'read', 'async'], ['store', 'report', 'async']],
      stats: [{ id: 'events', label: 'Events', icon: '🧾' }, { id: 'balance', label: 'Balance', icon: '💶' }, { id: 'read', label: 'Statement shows', icon: '📄' }],
      steps: [
        { title: 'Append events', tag: 'WRITE', show: ['cmd', 'store'], links: [0], state: { store: 'new' }, badges: { store: '1 Opened · 2 +€100 · 3 −€50' },
          flows: [{ path: ['cmd', 'store'], kind: 'evt', rate: 1 }],
          stats: { events: '3', balance: '?', read: '–' },
          html: '<p>Commands are checked against the rules and, if valid, recorded as events that are never changed or deleted.</p>' },
        { title: 'Replay to get state', tag: 'REPLAY', show: A, links: [0, 1], state: { bal: 'pass' }, badges: { bal: '0 + 100 − 50 = €50' },
          flows: [{ path: ['store', 'bal'], kind: 'evt', rate: 1.2 }],
          stats: { events: '3', balance: '€50', read: '–' },
          html: '<p>The current balance is not stored anywhere as the truth: it is the result of replaying the events. (Snapshots every few thousand events keep this fast.)</p>' },
        { title: 'A read model follows', tag: 'CQRS', show: B, links: [0, 1, 2], badges: { read: 'statement rows: 3', bal: '€50' },
          flows: [{ path: ['store', 'read'], kind: 'evt', rate: 0.9 }],
          stats: { events: '3', balance: '€50', read: '3 rows' },
          html: '<p>A projection listens to the events and keeps a statement table shaped exactly for the "My statement" screen. Reads never touch the event store.</p>' },
        { title: 'Read model lags', tag: 'EVENTUAL', show: B, links: [0, 1, 2], state: { read: 'hot' }, badges: { store: '4 +€20 (just now)', read: 'still 3 rows', bal: '€70' },
          flows: [{ path: ['cmd', 'store'], kind: 'evt', rate: 1 }, { path: ['store', 'read'], kind: 'evt', rate: 0.3 }],
          stats: { events: '4', balance: '€70', read: ['3 rows (catching up)', 'warn'] },
          html: '<p>A deposit is recorded. For a moment the statement does not show it: the read model is eventually consistent. The UI shows "processing" or adds the item optimistically.</p>' },
        { title: 'A new view from old data', tag: 'PROJECTION', show: Cn, links: [0, 1, 2, 3], state: { report: 'new' }, badges: { report: 'built from event 1 onward', read: '4 rows' },
          flows: [{ path: ['store', 'report'], kind: 'evt', rate: 1.6 }],
          stats: { events: '4', balance: '€70', read: '4 rows' },
          html: '<p>Product asks for "spend per month" two years after launch. Because every event is kept, a new projection replays all history and the report covers the past too.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 6.7 batch vs stream slider (2D) */
  reg('freshness-slider', function (host) {
    var OPTS = [
      ['Daily batch', 24 * 60, 1, 1, 'A nightly job processes yesterday\'s data.'],
      ['Hourly batch', 60, 1.3, 1.3, 'Jobs every hour; simple to rerun.'],
      ['Micro-batch', 2, 2.2, 2.4, 'Small batches every couple of minutes.'],
      ['Streaming', 0.05, 3.4, 4.2, 'Always-on jobs; seconds or less.'],
      ['Streaming + batch (lambda)', 0.05, 4.4, 5.6, 'Fresh stream plus an accurate batch layer; two code paths.']
    ];
    var stats = el('div'), bars = el('div', { class: 'ww-panel' }), note = el('div', { class: 'ww-panel' });
    host.appendChild(stats); host.appendChild(bars);
    var s = SD.slider(host, { label: 'Approach', min: 0, max: 4, step: 1, value: 0, fmt: function (i) { return OPTS[i][0]; } }, draw);
    host.appendChild(note);
    function fresh(m) { return m >= 60 ? Math.round(m / 60) + ' h' : m >= 1 ? Math.round(m) + ' min' : Math.round(m * 60) + ' s'; }
    function draw() {
      var o = OPTS[s.get()];
      var fScore = Math.round(100 * (1 - Math.log10(o[1] / 0.05 + 1) / Math.log10(24 * 60 / 0.05 + 1)));
      bars.innerHTML = [['Freshness', fScore, '#3f9a5a'], ['Cost', Math.round(o[2] / 4.4 * 100), '#c8611f'], ['Complexity', Math.round(o[3] / 5.6 * 100), '#c2453a']].map(function (b) {
        return '<div class="ww-bar"><span><b>' + b[0] + '</b></span><div><i style="width:' + Math.max(4, b[1]) + '%;background:' + b[2] + '"></i></div><b>' + b[1] + '%</b></div>';
      }).join('');
      SD.stats(stats, [['Data age', 'up to ' + fresh(o[1]), o[1] <= 2 ? 'ok' : o[1] <= 60 ? 'warn' : 'bad'], ['Relative cost', o[2].toFixed(1) + '×'], ['Moving parts', o[3] > 3 ? 'many' : o[3] > 2 ? 'some' : 'few', o[3] > 3 ? 'warn' : 'ok']]);
      note.innerHTML = '<b>' + o[0] + ':</b> ' + o[4];
    }
    draw();
  });
})();
