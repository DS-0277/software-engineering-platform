/*
 * System Design course, chapter 9 widgets (Case Studies I: Classic Systems).
 */
(function () {
  'use strict';
  var C = { orange: 0xfb923c, teal: 0x2dd4bf, pink: 0xf472b6, amber: 0xfbbf24, blue: 0x60a5fa, green: 0x4ade80, violet: 0xa78bfa, red: 0xf87171, sky: 0x38bdf8, lime: 0xa3e635 };

  /* -------------------------------------------------- 9.1 URL shortener (3D story) */
  reg('url-story', function (host) {
    var A = ['user', 'edge', 'lb', 'api', 'cache', 'db', 'bus', 'an'];
    DK.story(host, {
      layout: 'screen', height: 380,
      nodes: {
        user: { label: 'Visitor', kind: 'crowd', x: -10, z: 0, scale: 0.4 },
        edge: { label: 'Edge', kind: 'cloud', x: -6.6, z: 0, color: C.sky, scale: 0.8 },
        lb: { label: 'LB', kind: 'lb', x: -3.4, z: 0, color: C.violet },
        api: { label: 'Shortener API', x: 0, z: 0, color: C.orange, scale: 0.85 },
        cache: { label: 'Hot links cache', kind: 'cache', x: 3.6, z: -2.6, scale: 0.85 },
        db: { label: 'Links DB', kind: 'db', x: 7.4, z: -2.6, color: C.teal },
        bus: { label: 'Click events', kind: 'queue', x: 3.6, z: 2.8, color: C.pink, scale: 0.8 },
        an: { label: 'Analytics', x: 7.4, z: 2.8, color: C.green, scale: 0.6 }
      },
      links: [['user', 'edge'], ['edge', 'lb'], ['lb', 'api'], ['api', 'cache'], ['cache', 'db'], ['api', 'bus', 'async'], ['bus', 'an', 'async'], ['api', 'db']],
      stats: [{ id: 'op', label: 'Operation', icon: '🔗' }, { id: 'path', label: 'Answered by', icon: '🎯' }, { id: 'ms', label: 'Latency', icon: '⏱' }],
      steps: [
        { title: 'Create a short link', tag: 'WRITE', show: A, links: [0, 1, 2, 7], state: { api: 'work', db: 'new' }, badges: { api: 'id block 88,000-89,999 → "k3Xq9aZ"', db: 'k3Xq9aZ → long URL' },
          flows: [{ path: ['user', 'edge', 'lb', 'api', 'db'], rate: 0.8, reply: true }],
          stats: { op: 'POST /links', path: 'database write', ms: '25 ms' },
          html: '<p>The API takes the next id from the block it reserved earlier, shuffles and encodes it in base 62, and stores code → URL. No coordination with other servers per request.</p>' },
        { title: 'A redirect from cache', tag: 'READ', show: A, links: [0, 1, 2, 3, 5, 6], state: { cache: 'pass' }, badges: { cache: 'hit: k3Xq9aZ', bus: 'click +1' },
          flows: [{ path: ['user', 'edge', 'lb', 'api', 'cache'], rate: 1.4, reply: true }, { path: ['api', 'bus', 'an'], kind: 'evt', rate: 0.8 }],
          stats: { op: 'GET /k3Xq9aZ', path: 'cache', ms: ['8 ms', 'ok'] },
          html: '<p>Most redirects hit the cache (popular links follow a power law). The click is published asynchronously, so analytics never slow the redirect.</p>' },
        { title: 'A cache miss', tag: 'MISS', show: A, links: [0, 1, 2, 3, 4], state: { cache: 'check', db: 'work' }, badges: { cache: 'miss → load + store', db: 'read by key' },
          flows: [{ path: ['user', 'edge', 'lb', 'api', 'cache', 'db'], rate: 0.8, reply: true }],
          stats: { op: 'GET /old-link', path: 'database', ms: '30 ms' },
          html: '<p>An old link misses the cache, is read from the database by key and cached for next time.</p>' },
        { title: 'A link goes viral', tag: 'HOT', show: A, links: [0, 1], state: { edge: 'pass' }, badges: { edge: '301 cached 60 s at the edge', user: '50,000 clicks/s' },
          flows: [{ path: ['user', 'edge'], rate: 2.4, reply: true }],
          stats: { op: 'GET /viral', path: 'edge', ms: ['3 ms', 'ok'] },
          html: '<p>A link shared by a celebrity gets 50,000 clicks per second. Edge caching for a short time absorbs almost all of it; the origin sees a trickle. (Analytics then come from edge logs.)</p>' },
        { title: 'Database outage', tag: 'FAILURE', show: A, links: [0, 1, 2, 3, 4], state: { db: 'down', cache: 'pass' }, badges: { db: 'down', cache: 'still serving hot links', api: 'creates fail' },
          flows: [{ path: ['user', 'edge', 'lb', 'api', 'cache'], rate: 1, reply: true }, { path: ['cache', 'db'], kind: 'fail', rate: 0.4 }],
          stats: { op: 'mixed', path: 'cache only', ms: ['popular links OK', 'warn'] },
          html: '<p>With the database down, popular links still redirect from the cache and edge; rare links and new links fail until it is back. Replicas in another zone shorten this.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 9.1 URL shortener traffic lab (3D) */
  reg('url-lab', function (host) {
    DK.lab(host, {
      design: {
        nodes: [
          { id: 'users', type: 'client', x: 20, y: 160, label: 'Visitors' },
          { id: 'lb', type: 'lb', x: 180, y: 160 },
          { id: 'api', type: 'service', x: 360, y: 160, label: 'Redirect API', props: { replicas: 4, cap: 80 } },
          { id: 'cache', type: 'cache', x: 540, y: 160, label: 'Links cache', props: { hitRate: 0.95 } },
          { id: 'db', type: 'db', x: 720, y: 160, label: 'Links DB', props: { cap: 40 } }
        ],
        edges: [{ from: 'users', to: 'lb' }, { from: 'lb', to: 'api' }, { from: 'api', to: 'cache' }, { from: 'cache', to: 'db' }]
      },
      rps: 200, rpsMax: 300, height: 380,
      targets: { p99Max: 200, errorMax: 0.01 },
      hint: 'Each dot stands for about 500 real redirects. Click the cache to break it and watch what reaches the database.'
    });
  });

  /* -------------------------------------------------- 9.2 rate limits across gateways (3D) */
  reg('rl-gateways-story', function (host) {
    var A = ['client', 'lb', 'g1', 'g2', 'g3', 'api'];
    DK.story(host, {
      layout: 'screen', height: 380,
      nodes: {
        client: { label: 'One API key', kind: 'box', x: -9.4, z: 0, color: C.sky, scale: 0.6 },
        lb: { label: 'LB', kind: 'lb', x: -6, z: 0, color: C.violet },
        g1: { label: 'Gateway 1', kind: 'lb', x: -1.6, z: -3, color: C.orange, scale: 0.8 },
        g2: { label: 'Gateway 2', kind: 'lb', x: -1.6, z: 0, color: C.orange, scale: 0.8 },
        g3: { label: 'Gateway 3', kind: 'lb', x: -1.6, z: 3, color: C.orange, scale: 0.8 },
        api: { label: 'Public API', x: 4, z: 0, color: C.teal, scale: 0.8 },
        store: { label: 'Shared counters', kind: 'cache', x: 3.2, z: 4.6, scale: 0.8 }
      },
      links: [['client', 'lb'], ['lb', 'g1'], ['lb', 'g2'], ['lb', 'g3'], ['g1', 'api'], ['g2', 'api'], ['g3', 'api'], ['g1', 'store'], ['g2', 'store'], ['g3', 'store']],
      stats: [{ id: 'rule', label: 'Rule', icon: '📏' }, { id: 'got', label: 'Client actually gets', icon: '📦' }, { id: 'ms', label: 'Added latency', icon: '⏱' }],
      steps: [
        { title: 'Each gateway counts alone', tag: 'BROKEN', show: A, links: [0, 1, 2, 3, 4, 5, 6], state: { api: 'hot' }, badges: { g1: '100/min ✓', g2: '100/min ✓', g3: '100/min ✓' },
          flows: [{ path: ['client', 'lb', 'g1', 'api'], rate: 1 }, { path: ['client', 'lb', 'g2', 'api'], rate: 1 }, { path: ['client', 'lb', 'g3', 'api'], rate: 1 }],
          stats: { rule: '100 req/min', got: ['300 req/min', 'bad'], ms: '0 ms' },
          html: '<p>The load balancer spreads the client\'s requests over three gateways. Each one sees only a third and happily allows 100 per minute. The real limit is 3× what was promised.</p>' },
        { title: 'A shared counter store', tag: 'EXACT', show: A.concat(['store']), links: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], state: { store: 'pass' }, badges: { store: 'key K: 100 / 100', g1: '', g2: '', g3: 'request 101 → 429' },
          flows: [{ path: ['g1', 'store'], rate: 0.8, reply: true }, { path: ['g2', 'store'], rate: 0.8, reply: true }, { path: ['g3', 'store'], rate: 0.8, reply: true }, { path: ['client', 'lb', 'g3'], kind: 'fail', rate: 0.6 }],
          stats: { rule: '100 req/min', got: ['100 req/min', 'ok'], ms: ['+0.8 ms', 'warn'] },
          html: '<p>All gateways increment one counter per key in a shared in-memory store with an atomic operation. Exact, at the cost of one round trip per request.</p>' },
        { title: 'Local buckets, synced', tag: 'HYBRID', show: A.concat(['store']), links: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], state: { g1: 'work', g2: 'work', g3: 'work' }, badges: { g1: 'local bucket', g2: 'local bucket', g3: 'local bucket', store: 'sync every 100 ms' },
          flows: [{ path: ['client', 'lb', 'g2', 'api'], rate: 1, reply: true }, { path: ['g1', 'store'], kind: 'evt', rate: 0.3 }, { path: ['g2', 'store'], kind: 'evt', rate: 0.3 }, { path: ['g3', 'store'], kind: 'evt', rate: 0.3 }],
          stats: { rule: '100 req/min', got: ['~102 req/min', 'ok'], ms: ['~0 ms', 'ok'] },
          html: '<p>Each gateway decides locally from a token bucket and reconciles with the shared store every 100 ms. A few percent of overshoot, no added latency on the request path.</p>' },
        { title: 'The store fails', tag: 'FAIL OPEN', show: A.concat(['store']), links: [0, 1, 2, 3, 4, 5, 6], state: { store: 'down', g1: 'check', g2: 'check', g3: 'check' }, badges: { store: 'unreachable', g1: 'local limit only', g2: 'local limit only', g3: 'local limit only' },
          flows: [{ path: ['client', 'lb', 'g1', 'api'], rate: 0.6, reply: true }, { path: ['client', 'lb', 'g2', 'api'], rate: 0.6, reply: true }],
          stats: { rule: '100 req/min', got: ['≤ 300 (degraded)', 'warn'], ms: '0 ms' },
          html: '<p>The counter store is down. For normal endpoints the gateways fail open and keep their local buckets: limits get looser, but the API stays up. Expensive endpoints (SMS) fail closed instead.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 9.3 news feed fan-out (3D) */
  reg('feed-story', function (host) {
    var F = ['f1', 'f2', 'f3', 'f4', 'f5'];
    var nodes = {
      author: { label: 'Author', kind: 'crowd', x: -9.6, z: 0, scale: 0.35 },
      post: { label: 'Post service', x: -6, z: 0, color: C.orange, scale: 0.8 },
      bus: { label: 'New posts', kind: 'queue', x: -2.4, z: 0, color: C.violet, scale: 0.8 },
      fan: { label: 'Fan-out workers', x: 1.2, z: 0, color: C.teal, scale: 0.7 },
      reader: { label: 'Reader', kind: 'crowd', x: 9.4, z: 3.6, scale: 0.35 },
      feed: { label: 'Feed service', x: 9.4, z: 0, color: C.sky, scale: 0.7 },
      celeb: { label: 'Celebrity posts', kind: 'db', x: 9.4, z: -3.8, color: C.pink, scale: 0.7 }
    };
    F.forEach(function (f, i) { nodes[f] = { label: 'Timeline ' + (i + 1), kind: 'cache', x: 4.6, z: -5.4 + i * 2.7, scale: 0.5 }; });
    var A = ['author', 'post', 'bus', 'fan'].concat(F);
    DK.story(host, {
      layout: 'screen', height: 400, nodes: nodes,
      links: [['author', 'post'], ['post', 'bus', 'async'], ['bus', 'fan', 'async'], ['fan', 'f1'], ['fan', 'f2'], ['fan', 'f3'], ['fan', 'f4'], ['fan', 'f5'], ['reader', 'feed'], ['feed', 'f3'], ['feed', 'celeb']],
      stats: [{ id: 'mode', label: 'Strategy', icon: '🧭' }, { id: 'writes', label: 'Writes per post', icon: '✍️' }, { id: 'read', label: 'Feed load', icon: '📰' }],
      steps: [
        { title: 'Fan-out on write', tag: 'PUSH', show: A, links: [0, 1, 2, 3, 4, 5, 6, 7], state: { f1: 'new', f2: 'new', f3: 'new', f4: 'new', f5: 'new' }, badges: { post: 'saved', fan: '5 followers' },
          flows: [{ path: ['author', 'post', 'bus', 'fan'], kind: 'evt', rate: 1 }, { path: ['fan', 'f1'], kind: 'evt', rate: 0.8 }, { path: ['fan', 'f2'], kind: 'evt', rate: 0.8 }, { path: ['fan', 'f3'], kind: 'evt', rate: 0.8 }, { path: ['fan', 'f4'], kind: 'evt', rate: 0.8 }, { path: ['fan', 'f5'], kind: 'evt', rate: 0.8 }],
          stats: { mode: 'push', writes: '1 + followers', read: '–' },
          html: '<p>The post is saved and an event published. Fan-out workers insert the post id at the top of each follower\'s timeline in the cache. Posting does not wait for this.</p>' },
        { title: 'Reading is one lookup', tag: 'READ', show: A.concat(['reader', 'feed']), links: [8, 9], state: { f3: 'pass' }, badges: { f3: 'newest 500 ids', feed: 'fetch bodies by id' },
          flows: [{ path: ['reader', 'feed', 'f3'], rate: 1.2, reply: true }],
          stats: { mode: 'push', writes: '1 + followers', read: ['1 cache read', 'ok'] },
          html: '<p>Opening the feed reads one precomputed list of ids, then fetches the post bodies (cached) by id. Fast, at 100,000 feed loads per second.</p>' },
        { title: 'The celebrity problem', tag: 'PROBLEM', show: A, links: [0, 1, 2, 3, 4, 5, 6, 7], state: { fan: 'hot', bus: 'hot' }, badges: { author: '80 M followers', fan: '80 M inserts… 40 s', bus: 'backlog' },
          flows: [{ path: ['author', 'post', 'bus', 'fan'], kind: 'evt', rate: 2 }, { path: ['fan', 'f1'], kind: 'fail', rate: 1.6 }, { path: ['fan', 'f3'], kind: 'fail', rate: 1.6 }, { path: ['fan', 'f5'], kind: 'fail', rate: 1.6 }],
          stats: { mode: 'push', writes: ['80,000,001', 'bad'], read: 'delayed for everyone' },
          html: '<p>A celebrity posts. One post becomes 80 million timeline inserts and clogs the fan-out pipeline, delaying everyone else\'s posts too.</p>' },
        { title: 'The hybrid', tag: 'HYBRID', show: A.concat(['reader', 'feed', 'celeb']), links: [8, 9, 10], state: { celeb: 'pass', feed: 'work' }, badges: { celeb: 'pulled at read time', feed: 'merge + rank', f3: 'pushed posts' },
          flows: [{ path: ['reader', 'feed', 'f3'], rate: 1, reply: true }, { path: ['feed', 'celeb'], rate: 0.8, reply: true }],
          stats: { mode: 'push + pull', writes: ['1 for celebrities', 'ok'], read: ['cache + a few pulls', 'ok'] },
          html: '<p>Accounts with huge followings are not fanned out. When a reader opens the feed, the feed service merges their pushed timeline with recent posts from the few celebrities they follow, then ranks the result.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 9.4 chat routing (3D) */
  reg('chat-story', function (host) {
    var A = ['alice', 'bob', 'g1', 'g2', 'chat', 'db', 'reg'];
    DK.story(host, {
      layout: 'screen', height: 380,
      nodes: {
        alice: { label: 'Alice', kind: 'box', x: -9, z: -2.4, color: C.sky, scale: 0.6 },
        bob: { label: 'Bob', kind: 'box', x: -9, z: 2.6, color: C.lime, scale: 0.6 },
        g1: { label: 'Gateway 17', kind: 'lb', x: -4.8, z: -2.4, color: C.violet },
        g2: { label: 'Gateway 203', kind: 'lb', x: -4.8, z: 2.6, color: C.violet },
        chat: { label: 'Chat service', x: 0.4, z: 0, color: C.orange, scale: 0.85 },
        db: { label: 'Messages', kind: 'db', x: 4.8, z: -2.4, color: C.teal },
        reg: { label: 'Who is where', kind: 'cache', x: 4.8, z: 2.6, scale: 0.8 },
        push: { label: 'Push service', kind: 'cloud', x: 0.4, z: 5, color: C.pink, scale: 0.7 }
      },
      links: [['alice', 'g1'], ['bob', 'g2'], ['g1', 'chat'], ['g2', 'chat'], ['chat', 'db'], ['chat', 'reg'], ['chat', 'push', 'async'], ['push', 'bob', 'async']],
      stats: [{ id: 'conn', label: 'Connections', icon: '🔌' }, { id: 'seq', label: 'Conversation seq', icon: '🔢' }, { id: 'receipt', label: 'Receipt', icon: '✔️' }],
      steps: [
        { title: 'Long-lived connections', tag: 'CONNECT', show: A, links: [0, 1, 5], state: { reg: 'new' }, badges: { reg: 'alice→17, bob→203', g1: 'WebSocket', g2: 'WebSocket' },
          flows: [{ path: ['alice', 'g1'], kind: 'evt', rate: 0.4 }, { path: ['bob', 'g2'], kind: 'evt', rate: 0.4 }],
          stats: { conn: '2 sockets', seq: '41', receipt: '–' },
          html: '<p>Each device keeps a WebSocket open to some gateway. When it connects, the gateway records the mapping in a registry.</p>' },
        { title: 'Alice sends', tag: 'SEND', show: A, links: [0, 2, 4], state: { db: 'new' }, badges: { db: 'msg id m-77 → seq 42', alice: '✓ sent' },
          flows: [{ path: ['alice', 'g1', 'chat', 'db'], rate: 1, reply: true }],
          stats: { conn: '2 sockets', seq: '42', receipt: '✓ sent' },
          html: '<p>The message travels over Alice\'s socket to the chat service, which stores it with the next sequence number for this conversation. The client\'s message id makes resends harmless.</p>' },
        { title: 'Route to Bob\'s gateway', tag: 'DELIVER', show: A, links: [1, 3, 5], state: { reg: 'check', bob: 'pass' }, badges: { reg: 'bob → g203', bob: 'got seq 42 → ack' },
          flows: [{ path: ['chat', 'reg'], rate: 0.8, reply: true }, { path: ['chat', 'g2', 'bob'], rate: 1, reply: true }],
          stats: { conn: '2 sockets', seq: '42', receipt: ['✓✓ delivered', 'ok'] },
          html: '<p>The chat service looks up Bob in the registry and pushes the message to gateway 203, which writes it to Bob\'s socket. Bob\'s device acknowledges: Alice sees "delivered".</p>' },
        { title: 'Bob is offline', tag: 'OFFLINE', show: A.concat(['push']), links: [4, 5, 6, 7], state: { bob: 'down', push: 'work' }, badges: { reg: 'bob: no connection', push: 'notification', bob: 'phone asleep' },
          flows: [{ path: ['chat', 'push', 'bob'], kind: 'evt', rate: 0.8 }],
          stats: { conn: '1 socket', seq: '43', receipt: '✓ sent' },
          html: '<p>No connection for Bob: a push notification is sent instead. When his app opens, it reconnects and asks for everything after the last sequence number it has.</p>' },
        { title: 'A gateway crashes', tag: 'FAILURE', show: A, links: [0, 2], state: { g2: 'down', bob: 'check' }, badges: { g2: '100k sockets dropped', bob: 'reconnect + jitter' },
          flows: [{ path: ['bob', 'g2'], kind: 'fail', rate: 1 }],
          stats: { conn: 'reconnecting', seq: '43', receipt: 'resync on reconnect' },
          html: '<p>When a gateway dies, its clients reconnect elsewhere with random delays so they do not stampede, then resync from their last sequence numbers. No messages are lost, because they were stored before delivery.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 9.5 notification pipeline (3D) */
  reg('notify-story', function (host) {
    var A = ['svc', 'api', 'prefs', 'q', 'ws', 'we', 'wp', 'ps', 'pe', 'pp'];
    DK.story(host, {
      layout: 'screen', height: 400,
      nodes: {
        svc: { label: 'Product services', x: -10, z: 0, color: C.slate || C.sky, scale: 0.7 },
        api: { label: 'Notification API', x: -6, z: 0, color: C.orange, scale: 0.8 },
        prefs: { label: 'Preferences', kind: 'db', x: -6, z: 4, color: C.amber, scale: 0.7 },
        q: { label: 'Priority queues', kind: 'queue', x: -1.6, z: 0, color: C.violet },
        ws: { label: 'SMS workers', x: 2.8, z: -3.4, color: C.teal, scale: 0.6 },
        we: { label: 'Email workers', x: 2.8, z: 0, color: C.sky, scale: 0.6 },
        wp: { label: 'Push workers', x: 2.8, z: 3.4, color: C.lime, scale: 0.6 },
        ps: { label: 'SMS A / B', kind: 'cloud', x: 7.6, z: -3.4, color: C.pink, scale: 0.7 },
        pe: { label: 'Email provider', kind: 'cloud', x: 7.6, z: 0, color: C.pink, scale: 0.7 },
        pp: { label: 'Push service', kind: 'cloud', x: 7.6, z: 3.4, color: C.pink, scale: 0.7 }
      },
      links: [['svc', 'api', 'async'], ['api', 'prefs'], ['api', 'q', 'async'], ['q', 'ws', 'async'], ['q', 'we', 'async'], ['q', 'wp', 'async'], ['ws', 'ps'], ['we', 'pe'], ['wp', 'pp']],
      stats: [{ id: 'msg', label: 'Notification', icon: '🔔' }, { id: 'ch', label: 'Channels', icon: '📡' }, { id: 'state', label: 'Status', icon: '📋' }],
      steps: [
        { title: 'Accept and check preferences', tag: 'ACCEPT', show: A, links: [0, 1], state: { prefs: 'check' }, badges: { api: 'key: order-81-shipped', prefs: 'push + email, quiet 22-07' },
          flows: [{ path: ['svc', 'api'], kind: 'evt', rate: 1 }, { path: ['api', 'prefs'], rate: 0.8, reply: true }],
          stats: { msg: 'Order shipped', ch: 'push, email', state: 'accepted' },
          html: '<p>A product service asks to notify a user, with an idempotency key. The platform stores the request, renders the template and checks preferences, caps and quiet hours.</p>' },
        { title: 'Queue by priority', tag: 'QUEUE', show: A, links: [2, 4, 5], badges: { q: 'critical | normal | bulk', we: 'normal', wp: 'normal' },
          flows: [{ path: ['api', 'q'], kind: 'evt', rate: 1 }, { path: ['q', 'we'], kind: 'evt', rate: 0.8 }, { path: ['q', 'wp'], kind: 'evt', rate: 0.8 }],
          stats: { msg: 'Order shipped', ch: 'push, email', state: 'queued (normal)' },
          html: '<p>One message per channel goes into the normal-priority queue. Login codes would go into the critical queue, which workers always drain first.</p>' },
        { title: 'Send through providers', tag: 'SEND', show: A, links: [4, 5, 7, 8], state: { pe: 'pass', pp: 'pass' }, badges: { pe: 'accepted', pp: 'delivered' },
          flows: [{ path: ['we', 'pe'], rate: 1, reply: true }, { path: ['wp', 'pp'], rate: 1, reply: true }],
          stats: { msg: 'Order shipped', ch: 'push, email', state: ['delivered', 'ok'] },
          html: '<p>Channel workers pace their calls to each provider\'s rate limits and record the result for tracking.</p>' },
        { title: 'A provider fails', tag: 'FAILOVER', show: A, links: [3, 6], state: { ps: 'bad', ws: 'check' }, badges: { ps: 'breaker open', ws: 'try SMS B' },
          flows: [{ path: ['q', 'ws'], kind: 'evt', rate: 1 }, { path: ['ws', 'ps'], kind: 'fail', rate: 0.8 }],
          stats: { msg: 'Login code', ch: 'SMS', state: ['retrying on provider B', 'warn'] },
          html: '<p>A critical login code goes to SMS. Provider A returns errors; its circuit breaker opens and the worker fails over to provider B. The email and push pools are unaffected.</p>' },
        { title: 'A campaign arrives', tag: 'BULK', show: A, links: [2, 3, 4, 5], state: { q: 'hot' }, badges: { q: 'bulk: 3.6 M waiting', ws: 'critical first', we: 'paced 2,000/s' },
          flows: [{ path: ['api', 'q'], kind: 'evt', rate: 2.4 }, { path: ['q', 'we'], kind: 'evt', rate: 1 }, { path: ['q', 'ws'], kind: 'evt', rate: 0.4 }],
          stats: { msg: 'Spring sale', ch: 'email', state: 'sending over 30 min' },
          html: '<p>Marketing sends 3.6 million emails. They wait in the bulk queue and are paced; a login code arriving now still jumps straight to the front.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 9.6 typeahead traffic (2D) */
  reg('typeahead-sim', function (host) {
    var v = { searches: 20000, chars: 8, debounce: 100, edge: 50 }, stats = el('div'), bars = el('div', { class: 'ww-panel' }), demo = el('div', { class: 'ww-panel' });
    host.appendChild(stats); host.appendChild(bars);
    SD.slider(host, { label: 'Searches per second', min: 1000, max: 60000, step: 1000, value: v.searches, fmt: SD.fmt }, function (x) { v.searches = x; draw(); });
    SD.slider(host, { label: 'Characters typed per search', min: 3, max: 15, step: 1, value: v.chars }, function (x) { v.chars = x; draw(); });
    SD.slider(host, { label: 'Client debounce', min: 0, max: 300, step: 25, value: v.debounce, fmt: function (x) { return x + ' ms'; } }, function (x) { v.debounce = x; draw(); });
    SD.slider(host, { label: 'Edge cache hit ratio', min: 0, max: 90, step: 5, value: v.edge, fmt: function (x) { return x + '%'; } }, function (x) { v.edge = x; draw(); });
    host.appendChild(demo);
    var words = ['i', 'ip', 'iph', 'ipho', 'iphon', 'iphone', 'iphone ', 'iphone c', 'iphone ca', 'iphone cas', 'iphone case'];
    function draw() {
      var keys = v.searches * v.chars;
      var keep = v.debounce === 0 ? 1 : Math.max(0.25, 1 - v.debounce / 400);
      var sent = keys * keep, origin = sent * (1 - v.edge / 100), servers = Math.ceil(origin / 15000 / 0.7);
      var rows = [['Keystrokes', keys, '#b9a98c'], ['Requests sent', sent, '#d99a2b'], ['Reaching servers', origin, '#c8611f']];
      bars.innerHTML = rows.map(function (r) { return '<div class="ww-bar"><span><b>' + r[0] + '</b></span><div><i style="width:' + Math.max(2, Math.round(r[1] / keys * 100)) + '%;background:' + r[2] + '"></i></div><b>' + SD.fmt(r[1]) + '/s</b></div>'; }).join('');
      SD.stats(stats, [['Server load', SD.fmt(origin) + ' req/s', origin < 100000 ? 'ok' : origin < 250000 ? 'warn' : 'bad'], ['Servers needed (15k/s each, 70%)', servers], ['Felt latency', v.debounce > 200 ? 'sluggish' : 'instant', v.debounce > 200 ? 'warn' : 'ok']]);
      var n = Math.max(1, Math.round(words.length * keep)), shown = [];
      for (var k = 1; k <= n; k++) shown.push(words[Math.round(k * words.length / n) - 1]);
      demo.innerHTML = '<b>One user typing "iphone case"</b> sends: ' + shown.map(function (w) { return '<code>' + esc(w.replace(/ /g, '␣')) + '</code>'; }).join(' ');
    }
    draw();
  });

  /* -------------------------------------------------- 9.7 crawl loop (3D) */
  reg('crawler-story', function (host) {
    var A = ['front', 'sched', 'fetch', 'web', 'store', 'parse', 'seen'];
    DK.story(host, {
      layout: 'screen', height: 400,
      nodes: {
        front: { label: 'Frontier (per-host queues)', kind: 'queue', x: -7.4, z: 0, color: C.violet },
        sched: { label: 'Politeness scheduler', kind: 'chip', x: -3.6, z: -3, color: C.amber, scale: 1.1 },
        fetch: { label: 'Fetchers', x: 0, z: 0, color: C.orange, scale: 0.8 },
        web: { label: 'Websites', kind: 'cloud', x: 4.4, z: -3.4, color: C.sky },
        store: { label: 'Raw pages', kind: 'db', x: 4.4, z: 0.6, color: C.teal, scale: 0.8 },
        parse: { label: 'Parsers', x: 4.4, z: 4.4, color: C.green, scale: 0.65 },
        seen: { label: 'Seen URLs + hashes', kind: 'cache', x: -2.4, z: 4.4, scale: 0.8 }
      },
      links: [['front', 'sched'], ['sched', 'fetch'], ['fetch', 'web'], ['fetch', 'store'], ['store', 'parse', 'async'], ['parse', 'seen'], ['seen', 'front', 'async']],
      stats: [{ id: 'url', label: 'URL', icon: '🔗' }, { id: 'step', label: 'Step', icon: '🔁' }, { id: 'rule', label: 'Rule applied', icon: '📏' }],
      steps: [
        { title: 'Pick the next URL', tag: '1', show: A, links: [0, 1], state: { sched: 'check' }, badges: { sched: 'example.com: last hit 1.2 s ago ✓', front: '41 M URLs, 3 M hosts' },
          flows: [{ path: ['front', 'sched'], rate: 1 }],
          stats: { url: 'example.com/shop/lamps', step: 'schedule', rule: 'max 1 req/s per host' },
          html: '<p>The frontier keeps a queue per host. The scheduler releases a host\'s next URL only when its politeness delay has passed, and higher-priority hosts come first.</p>' },
        { title: 'Fetch politely', tag: '2', show: A, links: [1, 2], state: { fetch: 'work', web: 'pass' }, badges: { web: 'robots.txt allows /shop', fetch: 'User-Agent: ExampleBot' },
          flows: [{ path: ['sched', 'fetch', 'web'], rate: 1, reply: true }],
          stats: { url: 'example.com/shop/lamps', step: 'fetch', rule: 'robots.txt (cached)' },
          html: '<p>The fetcher checks the cached robots rules, identifies itself, applies a timeout and a size limit, and downloads the page.</p>' },
        { title: 'Store the page', tag: '3', show: A, links: [3], state: { store: 'new' }, badges: { store: 'compressed, versioned' },
          flows: [{ path: ['fetch', 'store'], rate: 1 }],
          stats: { url: 'example.com/shop/lamps', step: 'store', rule: 'content hash computed' },
          html: '<p>The raw page is stored compressed for the indexer, with its content hash so identical pages are kept once.</p>' },
        { title: 'Extract and dedupe links', tag: '4', show: A, links: [4, 5], state: { parse: 'work', seen: 'check' }, badges: { parse: '87 links found', seen: '61 already seen, 3 traps dropped' },
          flows: [{ path: ['store', 'parse'], kind: 'evt', rate: 1 }, { path: ['parse', 'seen'], rate: 1, reply: true }],
          stats: { url: '87 links', step: 'parse', rule: 'normalise, seen-set, trap limits' },
          html: '<p>Parsers extract links, normalise them (lowercase host, drop fragments and tracking parameters), and drop those already seen or that look like traps (endless calendars).</p>' },
        { title: 'New URLs back into the frontier', tag: '5', show: A, links: [6, 0], state: { front: 'new' }, badges: { front: '+23 URLs', seen: '' },
          flows: [{ path: ['seen', 'front'], kind: 'evt', rate: 1 }],
          stats: { url: '23 new URLs', step: 'enqueue', rule: 'priority by importance' },
          html: '<p>The 23 genuinely new URLs join their hosts\' queues with a priority. The loop continues, hundreds of times per second, across many fetcher machines that each own a slice of hosts.</p>' }
      ]
    });
  });
})();
