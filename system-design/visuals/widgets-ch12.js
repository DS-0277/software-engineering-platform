/*
 * System Design course, chapter 12 widgets (Capstones).
 */
(function () {
  'use strict';
  var C = { orange: 0xfb923c, teal: 0x2dd4bf, pink: 0xf472b6, amber: 0xfbbf24, blue: 0x60a5fa, green: 0x4ade80, violet: 0xa78bfa, red: 0xf87171, sky: 0x38bdf8, lime: 0xa3e635 };

  /* -------------------------------------------------- 12.1 global photo app (3D) */
  reg('photo-world', function (host) {
    var A = ['ua', 'ue', 'us', 'dns', 'cdn', 'api', 'obj', 'q', 'w', 'cache', 'db', 'apiE', 'dbE'];
    DK.story(host, {
      layout: 'screen', height: 440,
      zones: {
        us: { label: 'Americas (home)', x: 2.6, z: -3.6, w: 11.6, d: 9, color: C.orange },
        eu: { label: 'Europe', x: 2.6, z: 4.4, w: 11.6, d: 4.4, color: C.violet }
      },
      nodes: {
        ua: { label: 'Users (Americas)', kind: 'crowd', x: -10.4, z: -3.4, scale: 0.32 },
        ue: { label: 'Users (Europe)', kind: 'crowd', x: -10.4, z: 0.4, scale: 0.32 },
        us: { label: 'Uploader', kind: 'crowd', x: -10.4, z: 4.2, scale: 0.28 },
        dns: { label: 'Geo DNS', kind: 'cloud', x: -6.8, z: 0.4, color: C.sky, scale: 0.7 },
        cdn: { label: 'CDN edges', kind: 'cloud', x: -6.8, z: -4.2, color: C.sky, scale: 0.8 },
        api: { label: 'Feed + post API', x: -1.6, z: -2.2, color: C.orange, scale: 0.75 },
        obj: { label: 'Photos', kind: 'db', x: -1.6, z: -4.8, color: C.teal, scale: 0.7 },
        q: { label: 'Jobs', kind: 'queue', x: 2.4, z: -4.6, color: C.pink, scale: 0.65 },
        w: { label: 'Resize + fan-out', x: 6, z: -4.6, color: C.green, scale: 0.6 },
        cache: { label: 'Timelines', kind: 'cache', x: 2.4, z: -0.8, scale: 0.75 },
        db: { label: 'Posts + graph', kind: 'db', x: 6.2, z: -0.8, color: C.amber, scale: 0.75 },
        apiE: { label: 'Feed API (EU)', x: -1.6, z: 4.2, color: C.violet, scale: 0.65 },
        dbE: { label: 'Read copy', kind: 'db', x: 6.2, z: 4.2, color: C.amber, scale: 0.65 }
      },
      links: [['ua', 'cdn'], ['ua', 'dns'], ['ue', 'dns'], ['us', 'dns'], ['dns', 'api'], ['dns', 'apiE'], ['cdn', 'obj'], ['api', 'obj'], ['api', 'q', 'async'], ['q', 'w', 'async'], ['w', 'obj'], ['w', 'cache'], ['api', 'cache'], ['cache', 'db'], ['db', 'dbE', 'async'], ['apiE', 'dbE']],
      stats: [{ id: 'act', label: 'Action', icon: '📸' }, { id: 'path', label: 'Served by', icon: '🗺' }, { id: 'ms', label: 'Latency', icon: '⏱' }],
      steps: [
        { title: 'Upload a photo', tag: 'UPLOAD', show: A, links: [3, 4, 7, 8, 9, 10], zones: ['us'], state: { obj: 'new', w: 'work' }, badges: { obj: 'original saved', w: '4 sizes + fan-out' },
          flows: [{ path: ['us', 'dns', 'api', 'obj'], rate: 1 }, { path: ['api', 'q', 'w'], kind: 'evt', rate: 0.8 }],
          stats: { act: 'post photo', path: 'home region', ms: '180 ms (then async)' },
          html: '<p>The upload goes to the user\'s home region. The original lands in object storage; a job resizes it and fans the post out to followers\' timelines in the background.</p>' },
        { title: 'Scroll the feed', tag: 'FEED', show: A, links: [0, 1, 4, 6, 12, 13], zones: ['us'], state: { cache: 'pass', cdn: 'pass' }, badges: { cache: 'timeline hit', cdn: '10 images, 95% hit' },
          flows: [{ path: ['ua', 'dns', 'api', 'cache'], rate: 1, reply: true }, { path: ['ua', 'cdn'], rate: 1.8, reply: true }],
          stats: { act: 'open feed', path: 'cache + CDN', ms: ['120 ms', 'ok'] },
          html: '<p>The feed JSON comes from cached timelines; the images come from the nearest CDN edge. The database is barely touched.</p>' },
        { title: 'A user in Europe', tag: 'GLOBAL', show: A, links: [2, 5, 14, 15], state: { apiE: 'pass', dbE: 'check' }, badges: { dbE: 'replicated ~1 s behind', apiE: 'local reads' },
          flows: [{ path: ['ue', 'dns', 'apiE', 'dbE'], rate: 1, reply: true }, { path: ['db', 'dbE'], kind: 'evt', rate: 0.6 }],
          stats: { act: 'open feed', path: 'Europe region', ms: ['90 ms', 'ok'] },
          html: '<p>Geo DNS sends European users to the European region, which reads asynchronously replicated copies. Writes still go to each user\'s home region.</p>' },
        { title: 'Failure drill: timelines lost', tag: 'DRILL', show: A, links: [0, 4, 12, 13], zones: ['us'], state: { cache: 'down', db: 'hot' }, badges: { cache: 'cluster lost', db: 'rebuild + shed "suggested"' },
          flows: [{ path: ['ua', 'dns', 'api', 'db'], rate: 1, reply: true }, { path: ['api', 'cache'], kind: 'fail', rate: 0.5 }],
          stats: { act: 'open feed', path: 'database (degraded)', ms: ['650 ms', 'warn'] },
          html: '<p>The timeline cache is lost. Feeds are rebuilt from posts and the follow graph; non-essential sections are shed until the cache is warm again. No data is lost because timelines are derived.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 12.2 game backend (3D) */
  reg('game-story', function (host) {
    var P = ['p1', 'p2', 'p3', 'p4'];
    var nodes = {
      gw: { label: 'Front door', kind: 'lb', x: -6, z: -2.6, color: C.violet },
      mm: { label: 'Matchmaking', x: -2.2, z: -2.6, color: C.orange, scale: 0.75 },
      pool: { label: 'Skill pools', kind: 'cache', x: 1.6, z: -4.2, scale: 0.7 },
      gs: { label: 'Session server (EU-West)', kind: 'tower', x: -2.2, z: 3, color: C.teal, scale: 0.9 },
      lead: { label: 'Leaderboard', kind: 'cache', x: 2.4, z: 3, scale: 0.7 },
      ev: { label: 'Match events', kind: 'queue', x: 5.6, z: 0, color: C.pink, scale: 0.7 },
      w: { label: 'Rating + anti-cheat', x: 9.4, z: 2, color: C.green, scale: 0.6 }
    };
    P.forEach(function (p, i) { nodes[p] = { label: 'Player ' + (i + 1), kind: 'chip', x: -10, z: -4 + i * 2.6, color: [C.sky, C.lime, C.amber, C.red][i], scale: 0.8 }; });
    var A = P.concat(['gw', 'mm', 'pool', 'gs', 'lead', 'ev', 'w']);
    DK.story(host, {
      layout: 'screen', height: 420, nodes: nodes,
      zones: { cp: { label: 'Control plane', x: -2.4, z: -3.4, w: 10, d: 4.6, color: C.orange }, dp: { label: 'Data plane (game loop)', x: -0.4, z: 3.2, w: 8.4, d: 4.4, color: C.teal } },
      links: [['p1', 'gw'], ['p2', 'gw'], ['p3', 'gw'], ['p4', 'gw'], ['gw', 'mm'], ['mm', 'pool'], ['p1', 'gs'], ['p2', 'gs'], ['p3', 'gs'], ['p4', 'gs'], ['gs', 'lead'], ['gs', 'ev', 'async'], ['ev', 'w', 'async'], ['mm', 'gs']],
      stats: [{ id: 'q', label: 'Queue time', icon: '⏳' }, { id: 'ping', label: 'Ping', icon: '📶' }, { id: 'state', label: 'Match', icon: '🎮' }],
      steps: [
        { title: 'Players queue', tag: 'QUEUE', show: A, zones: ['cp'], links: [0, 1, 2, 3, 4, 5], state: { pool: 'new' }, badges: { pool: 'gold, EU-West: 4 waiting' },
          flows: [{ path: ['p1', 'gw', 'mm', 'pool'], rate: 0.8 }, { path: ['p3', 'gw', 'mm', 'pool'], rate: 0.8 }],
          stats: { q: '0:12', ping: '–', state: 'searching' },
          html: '<p>Players ask to play. Matchmaking puts each one into a pool by skill band and region, held in memory.</p>' },
        { title: 'A match forms', tag: 'MATCH', show: A, links: [5, 13], state: { gs: 'new', mm: 'work' }, badges: { mm: 'balanced teams', gs: 'allocated, 23 ms from players' },
          flows: [{ path: ['mm', 'gs'], rate: 1 }],
          stats: { q: '0:38', ping: '23 ms', state: 'allocated' },
          html: '<p>When enough similar players wait, matchmaking forms balanced teams and allocates a session server in the region with the best ping for them.</p>' },
        { title: 'The game loop', tag: 'PLAY', show: A, zones: ['dp'], links: [6, 7, 8, 9], state: { gs: 'work' }, badges: { gs: 'authoritative, 30 ticks/s' },
          flows: [{ path: ['p1', 'gs'], rate: 2, reply: true }, { path: ['p2', 'gs'], rate: 2, reply: true }, { path: ['p3', 'gs'], rate: 2, reply: true }, { path: ['p4', 'gs'], rate: 2, reply: true }],
          stats: { q: '–', ping: ['23 ms', 'ok'], state: 'in progress' },
          html: '<p>Players send only inputs over UDP; the session server simulates the game and sends back state 30 times a second. Nothing here touches a central API or database.</p>' },
        { title: 'Results flow out', tag: 'RESULTS', show: A, links: [10, 11, 12], state: { lead: 'new', w: 'work' }, badges: { lead: 'rank #4,210 → #3,980', w: 'ratings + cheat checks' },
          flows: [{ path: ['gs', 'lead'], rate: 1 }, { path: ['gs', 'ev', 'w'], kind: 'evt', rate: 1 }],
          stats: { q: '–', ping: '–', state: ['finished', 'ok'] },
          html: '<p>At the end, the server publishes the result. Leaderboards update immediately; ratings, anti-cheat analysis and history happen asynchronously.</p>' },
        { title: 'Failure drill: server crash', tag: 'DRILL', show: A, links: [0, 1, 2, 3, 4], state: { gs: 'down', mm: 'work' }, badges: { gs: 'crashed', mm: 'void match, requeue first' },
          flows: [{ path: ['p2', 'gs'], kind: 'fail', rate: 1 }, { path: ['p2', 'gw', 'mm'], rate: 0.8 }],
          stats: { q: 'priority', ping: '–', state: ['void (no rating loss)', 'warn'] },
          html: '<p>A session server crashes. The match is voided without rating changes, and its players go to the front of the queue. Other matches are unaffected.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 12.3 IoT platform (3D) */
  reg('iot-story', function (host) {
    var D = ['d1', 'd2', 'd3'];
    var nodes = {
      gw: { label: 'Device gateway', kind: 'lb', x: -5.8, z: 0, color: C.violet },
      ing: { label: 'Ingest', x: -2.4, z: 0, color: C.orange, scale: 0.65 },
      s: { label: 'Telemetry stream', kind: 'queue', x: 1.2, z: 0, color: C.pink, scale: 0.85 },
      rules: { label: 'Rules', x: 5, z: -3.6, color: C.red, scale: 0.6 },
      ts: { label: 'Time series', kind: 'db', x: 5, z: 0, color: C.teal, scale: 0.7 },
      arch: { label: 'Archive', kind: 'slab', x: 5, z: 3.6, color: C.amber, scale: 0.55 },
      alert: { label: 'Facility manager', kind: 'crowd', x: 9, z: -3.6, scale: 0.3 },
      shadow: { label: 'Device shadows', kind: 'db', x: -2.4, z: 4.4, color: C.lime, scale: 0.65 },
      cmd: { label: 'Commands', x: 1.4, z: 4.4, color: C.sky, scale: 0.6 }
    };
    D.forEach(function (d, i) { nodes[d] = { label: ['Thermostat', 'Air sensor', 'Door sensor'][i], kind: 'chip', x: -10, z: -3 + i * 3, color: [C.amber, C.green, C.sky][i], scale: 0.8 }; });
    var A = D.concat(['gw', 'ing', 's', 'rules', 'ts', 'arch', 'alert', 'shadow', 'cmd']);
    DK.story(host, {
      layout: 'screen', height: 420, nodes: nodes,
      links: [['d1', 'gw'], ['d2', 'gw'], ['d3', 'gw'], ['gw', 'ing'], ['ing', 's'], ['s', 'rules', 'async'], ['s', 'ts', 'async'], ['s', 'arch', 'async'], ['rules', 'alert'], ['cmd', 'shadow'], ['shadow', 'gw'], ['gw', 'd1']],
      stats: [{ id: 'rate', label: 'Messages', icon: '📡' }, { id: 'lag', label: 'Alert delay', icon: '🚨' }, { id: 'cmd', label: 'Command', icon: '🛠' }],
      steps: [
        { title: 'Devices connect securely', tag: 'CONNECT', show: A, links: [0, 1, 2], state: { gw: 'check' }, badges: { gw: 'per-device certificates' },
          flows: [{ path: ['d1', 'gw'], kind: 'evt', rate: 0.5 }, { path: ['d2', 'gw'], kind: 'evt', rate: 0.5 }, { path: ['d3', 'gw'], kind: 'evt', rate: 0.5 }],
          stats: { rate: '170k/s', lag: '–', cmd: '–' },
          html: '<p>Each device has its own certificate. The gateway holds long-lived, lightweight publish/subscribe connections that tolerate flaky networks.</p>' },
        { title: 'Readings into the stream', tag: 'INGEST', show: A, links: [3, 4, 6, 7], state: { s: 'work' }, badges: { s: 'partitioned by device', ts: 'recent, downsampled', arch: 'raw, cheap' },
          flows: [{ path: ['d2', 'gw', 'ing', 's'], kind: 'evt', rate: 1.4 }, { path: ['s', 'ts'], kind: 'evt', rate: 1 }, { path: ['s', 'arch'], kind: 'evt', rate: 0.8 }],
          stats: { rate: '170k/s', lag: '–', cmd: '–' },
          html: '<p>Ingest validates and appends readings to a stream partitioned by device. Storage writers and the archive are independent consumers.</p>' },
        { title: 'A rule fires', tag: 'ALERT', show: A, links: [5, 8], state: { rules: 'hot', alert: 'new' }, badges: { rules: 'CO₂ > 1,500 ppm for 2 min', alert: 'alert in 6 s' },
          flows: [{ path: ['s', 'rules', 'alert'], kind: 'evt', rate: 1.2 }],
          stats: { rate: '170k/s', lag: ['6 s', 'ok'], cmd: '–' },
          html: '<p>Rules workers evaluate customer thresholds over sliding windows as data arrives and notify the facility manager within seconds.</p>' },
        { title: 'A command to an offline device', tag: 'COMMAND', show: A, links: [9, 10, 11], state: { d1: 'down', shadow: 'new' }, badges: { shadow: 'desired: 21 °C (v7)', d1: 'offline' },
          flows: [{ path: ['cmd', 'shadow'], rate: 1 }],
          stats: { rate: '170k/s', lag: '–', cmd: ['pending', 'warn'] },
          html: '<p>The manager lowers the setpoint. The thermostat is offline, so the command is stored as desired state in its shadow, with a version.</p>' },
        { title: 'Reconnect and reconcile', tag: 'SYNC', show: A, links: [10, 11, 0], state: { d1: 'pass', shadow: 'pass' }, badges: { d1: 'reported: 21 °C (v7)', shadow: 'in sync' },
          flows: [{ path: ['shadow', 'gw', 'd1'], rate: 1, reply: true }],
          stats: { rate: '170k/s', lag: '–', cmd: ['applied', 'ok'] },
          html: '<p>When the device reconnects (with backoff and jitter), it reads its desired state, applies version 7 once, and reports back. The UI turns from "pending" to "applied".</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 12.4 banking core (3D) */
  reg('bank-story', function (host) {
    var A = ['c', 'gw', 'idp', 'pay', 'l1', 'l2', 'out', 'audit', 'fraud', 'net'];
    DK.story(host, {
      layout: 'screen', height: 430,
      zones: { za: { label: 'Zone A', x: 3.2, z: -3.2, w: 4.4, d: 5.6, color: C.teal }, zb: { label: 'Zone B', x: 3.2, z: 3, w: 4.4, d: 5, color: C.sky } },
      nodes: {
        c: { label: 'Customer', kind: 'crowd', x: -10, z: 0, scale: 0.32 },
        gw: { label: 'Gateway', kind: 'lb', x: -6.6, z: 0, color: C.violet },
        idp: { label: 'Strong auth', kind: 'chip', x: -6.6, z: -4, color: C.amber, scale: 0.9 },
        pay: { label: 'Payments', x: -2.4, z: 0, color: C.orange, scale: 0.8 },
        l1: { label: 'Ledger primary', kind: 'db', x: 3.2, z: -2.2, color: C.teal, scale: 0.75 },
        l2: { label: 'Ledger sync copy', kind: 'db', x: 3.2, z: 3, color: C.teal, scale: 0.75 },
        out: { label: 'Outbox events', kind: 'queue', x: 7.4, z: -2.2, color: C.pink, scale: 0.7 },
        audit: { label: 'Audit (write-once)', kind: 'slab', x: 10.4, z: -4, color: C.amber, scale: 0.5 },
        fraud: { label: 'Fraud', x: 10.4, z: -0.6, color: C.red, scale: 0.55 },
        net: { label: 'Payment network', kind: 'cloud', x: -2.4, z: 4.4, color: C.violet, scale: 0.75 }
      },
      links: [['c', 'gw'], ['gw', 'idp'], ['gw', 'pay'], ['pay', 'l1'], ['l1', 'l2'], ['l1', 'out', 'async'], ['out', 'audit', 'async'], ['out', 'fraud', 'async'], ['pay', 'net'], ['pay', 'l2']],
      stats: [{ id: 'tx', label: 'Transfer', icon: '💸' }, { id: 'copies', label: 'Durable copies', icon: '🧱' }, { id: 'state', label: 'State', icon: '📋' }],
      steps: [
        { title: 'Authenticate strongly', tag: 'AUTH', show: A, links: [0, 1], zones: [], state: { idp: 'check' }, badges: { idp: 'device key + biometric' },
          flows: [{ path: ['c', 'gw', 'idp'], rate: 1, reply: true }],
          stats: { tx: '€250 to Sam', copies: '–', state: 'authorising' },
          html: '<p>The customer confirms with a device-bound key and a biometric. The gateway rejects anything else before it reaches a service.</p>' },
        { title: 'One atomic ledger write', tag: 'COMMIT', show: A, links: [2, 3, 4], state: { l1: 'new', l2: 'new' }, badges: { l1: 'debit + credit + outbox row', l2: 'acked before commit' },
          flows: [{ path: ['gw', 'pay', 'l1'], rate: 1, reply: true }, { path: ['l1', 'l2'], rate: 1, reply: true }],
          stats: { tx: '€250 to Sam', copies: ['2 zones', 'ok'], state: 'committed' },
          html: '<p>The payments service checks the idempotency key, then writes the debit, the credit and an outbox row in one transaction. The commit waits for the copy in zone B: no committed payment can be lost.</p>' },
        { title: 'Events from the outbox', tag: 'OUTBOX', show: A, links: [5, 6, 7], zones: [], state: { audit: 'new', fraud: 'work' }, badges: { audit: 'appended', fraud: 'score 0.02' },
          flows: [{ path: ['l1', 'out'], kind: 'evt', rate: 1 }, { path: ['out', 'audit'], kind: 'evt', rate: 0.8 }, { path: ['out', 'fraud'], kind: 'evt', rate: 0.8 }],
          stats: { tx: '€250 to Sam', copies: '2 zones + audit', state: 'notified' },
          html: '<p>A relay publishes the outbox rows. Audit, fraud monitoring, statements and notifications all see exactly the committed payments, never one that was rolled back.</p>' },
        { title: 'Failure drill: zone A lost', tag: 'DRILL', show: A, links: [2, 9], state: { l1: 'down', l2: 'pass' }, badges: { l1: 'zone A down', l2: 'promoted in 20 s' },
          flows: [{ path: ['gw', 'pay', 'l2'], rate: 1, reply: true }],
          stats: { tx: 'next transfer', copies: ['RPO 0', 'ok'], state: 'running on zone B' },
          html: '<p>Zone A fails. The synchronous copy in zone B already has every committed entry, so it is promoted and payments continue after a short pause. A third zone (or region) is then brought in to restore redundancy.</p>' }
      ]
    });
  });
})();
