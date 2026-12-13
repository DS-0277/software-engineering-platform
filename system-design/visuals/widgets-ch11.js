/*
 * System Design course, chapter 11 widgets (Interview Prep).
 */
(function () {
  'use strict';
  var C = { orange: 0xfb923c, teal: 0x2dd4bf, pink: 0xf472b6, amber: 0xfbbf24, blue: 0x60a5fa, green: 0x4ade80, violet: 0xa78bfa, red: 0xf87171, sky: 0x38bdf8, lime: 0xa3e635 };

  /* -------------------------------------------------- 11.1 a design growing over 45 minutes (3D) */
  reg('interview-story', function (host) {
    var all = ['users', 'cdn', 'lb', 'post', 'feed', 'cache', 'db', 'bus', 'fan', 'celeb'];
    DK.story(host, {
      layout: 'screen', height: 400,
      nodes: {
        users: { label: 'Users', kind: 'crowd', x: -10, z: 0, scale: 0.4 },
        cdn: { label: 'CDN', kind: 'cloud', x: -7, z: 0, color: C.sky, scale: 0.7 },
        lb: { label: 'LB', kind: 'lb', x: -4.2, z: 0, color: C.violet },
        post: { label: 'Post API', x: -0.8, z: -2.8, color: C.orange, scale: 0.7 },
        feed: { label: 'Feed API', x: -0.8, z: 2.8, color: C.sky, scale: 0.7 },
        db: { label: 'Posts DB', kind: 'db', x: 3, z: -2.8, color: C.teal, scale: 0.8 },
        cache: { label: 'Timelines', kind: 'cache', x: 3, z: 2.8, scale: 0.8 },
        bus: { label: 'Events', kind: 'queue', x: 6.2, z: -2.8, color: C.pink, scale: 0.7 },
        fan: { label: 'Fan-out', x: 6.2, z: 0.6, color: C.green, scale: 0.6 },
        celeb: { label: 'Celebrity pull', kind: 'chip', x: 6.6, z: 4, color: C.amber, scale: 0.9 },
        notes: { label: 'Whiteboard notes', kind: 'slab', x: -4, z: -3.6, color: C.lime, scale: 0.6 }
      },
      links: [['users', 'cdn'], ['cdn', 'lb'], ['lb', 'post'], ['lb', 'feed'], ['post', 'db'], ['feed', 'cache'], ['post', 'bus', 'async'], ['bus', 'fan', 'async'], ['fan', 'cache'], ['feed', 'celeb']],
      stats: [{ id: 'clock', label: 'Clock', icon: '⏱' }, { id: 'phase', label: 'Phase', icon: '🧭' }, { id: 'board', label: 'On the board', icon: '📝' }],
      steps: [
        { title: 'Clarify', tag: '0-5 MIN', show: ['users', 'notes'], state: { notes: 'new' }, badges: { users: '200 M daily, global', notes: 'post · follow · feed < 200 ms' },
          stats: { clock: '0:00-5:00', phase: 'requirements', board: 'post, follow, read feed; feed < 200 ms; stale OK' },
          html: '<p>Nothing is drawn yet. You ask about users, features, read/write mix, freshness and special cases, and write the answers on the side.</p>' },
        { title: 'Estimate', tag: '5-10 MIN', show: ['users', 'notes'], state: { notes: 'work' }, badges: { users: '100k feed reads/s', notes: 'reads ≫ writes → cache' },
          stats: { clock: '5:00-10:00', phase: 'estimates', board: '100k reads/s, 5k posts/s, 2 TB/yr text' },
          html: '<p>Quick, rounded numbers, each ending in "so…": reads dominate, so the read path matters most.</p>' },
        { title: 'API and first boxes', tag: '10-15 MIN', show: ['users', 'lb', 'post', 'feed', 'db'], links: [2, 3, 4], state: { post: 'new', feed: 'new', db: 'new' },
          stats: { clock: '10:00-15:00', phase: 'API + data', board: 'POST /posts, GET /feed, follow' },
          html: '<p>Three endpoints, two services, one database. A complete but naive flow comes first.</p>' },
        { title: 'High-level design', tag: '15-25 MIN', show: ['users', 'cdn', 'lb', 'post', 'feed', 'db', 'cache', 'bus', 'fan'], links: [0, 1, 2, 3, 4, 5, 6, 7, 8], state: { cache: 'new', bus: 'new', fan: 'new', cdn: 'new' },
          flows: [{ path: ['users', 'cdn', 'lb', 'feed', 'cache'], rate: 1, reply: true }, { path: ['post', 'bus', 'fan', 'cache'], kind: 'evt', rate: 0.8 }],
          stats: { clock: '15:00-25:00', phase: 'high-level', board: 'cache timelines, async fan-out' },
          html: '<p>Now the design meets the numbers: precomputed timelines in a cache, fan-out through events, a CDN for media. Every requirement has a path.</p>' },
        { title: 'Deep dive', tag: '25-38 MIN', show: all, links: [5, 8, 9], state: { celeb: 'new', fan: 'hot' }, badges: { fan: '80 M followers?', celeb: 'pull at read time' },
          flows: [{ path: ['feed', 'celeb'], rate: 0.8, reply: true }],
          stats: { clock: '25:00-38:00', phase: 'deep dive', board: 'push vs pull → hybrid' },
          html: '<p>The interviewer asks about celebrities. You compare push and pull and land on the hybrid, naming its cost.</p>' },
        { title: 'Wrap up', tag: '38-45 MIN', show: all, links: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], state: { cache: 'check', db: 'check' }, badges: { cache: 'if lost: rebuild from DB', db: 'replicas, shard by user' },
          stats: { clock: '38:00-45:00', phase: 'wrap up', board: 'risks, monitoring, 10x' },
          html: '<p>Bottlenecks and failures for each box, what you would monitor (fan-out lag, cache hit ratio), and what changes at 10x. Then a two-sentence summary.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 11.2 estimation drill machine (2D) */
  reg('estimate-drill', function (host) {
    var drills = [
      { q: 'A messaging app has 300 M daily users sending 40 messages each. Messages per second on average?', a: '≈ 140,000/s', w: '300 M × 40 = 12 B/day ÷ 100,000 ≈ 120,000/s (exact 139,000). So: partitioned storage and a queue per conversation shard.' },
      { q: 'A video site stores 1 M new videos a day at 500 MB each. Storage per year?', a: '≈ 180 PB', w: '1 M × 0.5 GB = 500 TB/day × 365 ≈ 180 PB. So: object storage with tiering and erasure coding.' },
      { q: '10 M users each poll for updates every 30 s. Requests per second?', a: '≈ 330,000/s', w: '10 M ÷ 30 ≈ 330,000/s. So: switch to push (WebSockets) or long polling.' },
      { q: 'A cache node serves 100,000 reads/s. Peak reads are 2.5 M/s. How many nodes with 50% headroom?', a: '≈ 38 nodes', w: '2.5 M ÷ 100k = 25 nodes busy ÷ (1 − 0.33 headroom) ≈ 38 nodes. So: a sharded cache cluster with consistent hashing.' },
      { q: 'An API returns 20 KB per response at 30,000 responses/s. Egress bandwidth?', a: '≈ 4.8 Gbit/s', w: '20 KB × 30,000 = 600 MB/s × 8 = 4.8 Gbit/s. So: compress responses and cache at the edge.' },
      { q: '50 M daily users, 5 searches each, 3× peak. Peak searches per second?', a: '≈ 8,700/s', w: '250 M ÷ 86,400 ≈ 2,900/s × 3 ≈ 8,700/s. So: a replicated search index plus a query cache.' },
      { q: 'A ride app has 500,000 drivers online sending a location every 4 s. Updates per second?', a: '125,000/s', w: '500,000 ÷ 4 = 125,000/s. So: keep current positions in memory, not a database.' },
      { q: 'Each of 1 B log lines a day is 300 bytes, kept 30 days. Total storage?', a: '≈ 9 TB', w: '1 B × 300 B = 300 GB/day × 30 = 9 TB (before compression). So: compressed, indexed log storage with tiers.' }
    ];
    var i = 0, t = 60, timer = null, card = el('div', { class: 'ww-panel' }), bar = el('div');
    var nextBtn = el('button', { class: 'btn small' }, ['New drill']), showBtn = el('button', { class: 'btn small ghost' }, ['Reveal answer']);
    bar.appendChild(nextBtn); bar.appendChild(showBtn); host.appendChild(card); host.appendChild(bar);
    function render(reveal) {
      var d = drills[i];
      card.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><b style="color:#a0643a;letter-spacing:.06em;font-size:12px">DRILL ' + (i + 1) + ' OF ' + drills.length + '</b><b style="font-size:20px;color:' + (t > 15 ? '#2f8f83' : t > 0 ? '#d99a2b' : '#c0392b') + '">' + (t > 0 ? t + ' s' : 'time!') + '</b></div>' +
        '<p style="font-size:1.05em;margin:10px 0">' + esc(d.q) + '</p>' +
        (reveal ? '<p><b>Answer: ' + esc(d.a) + '</b></p><p class="ww-note">' + esc(d.w) + '</p>' : '<p class="ww-note">Say your estimate out loud, rounding hard, before the clock runs out.</p>');
    }
    function start() {
      clearInterval(timer); t = 60; render(false);
      timer = setInterval(function () { if (!host.isConnected) { clearInterval(timer); return; } t = Math.max(0, t - 1); render(false); if (!t) clearInterval(timer); }, 1000);
    }
    nextBtn.onclick = function () { i = (i + 1) % drills.length; start(); };
    showBtn.onclick = function () { clearInterval(timer); render(true); };
    render(false);
  });

  /* -------------------------------------------------- 11.3 searchable block library (2D) */
  reg('block-library', function (host) {
    var B = [
      ['DNS', 'edge', 'Turn names into addresses; route users to regions.', 'Caching TTLs slow down changes.', 2],
      ['CDN', 'edge', 'Static and public content close to users.', 'Stale content; purges take time.', 2],
      ['Load balancer', 'edge', 'Spread traffic over replicas; skip unhealthy ones.', 'One more hop; must itself be redundant.', 2],
      ['API gateway', 'edge', 'One front door: auth, routing, rate limits.', 'Can become a bottleneck or a dumping ground.', 2],
      ['Rate limiter', 'edge', 'Protect the system from heavy or abusive clients.', 'Exact global limits cost latency.', 2],
      ['Stateless replicas', 'compute', 'Scale out by adding identical instances.', 'State must live somewhere else.', 3],
      ['Autoscaling', 'compute', 'Follow daily and weekly load.', 'Lags sudden spikes; needs warm-up.', 3],
      ['Cache', 'data', 'Repeated reads of the same answers.', 'Staleness, invalidation, stampedes.', 4],
      ['Read replicas', 'data', 'More reads and failover copies.', 'Replication lag.', 5],
      ['Sharding', 'data', 'Writes or data too big for one node.', 'Cross-shard queries, hot keys, rebalancing.', 5],
      ['Object storage', 'data', 'Big files, backups, data lakes.', 'Higher latency; not for small queries.', 5],
      ['Search index', 'data', 'Full-text and filtered search.', 'Eventually consistent with the source.', 5],
      ['Quorum replication', 'data', 'Tunable consistency across copies.', 'More replies needed = more latency.', 5],
      ['Queue', 'async', 'Slow work out of the request; smooth spikes.', 'Eventual results; duplicates.', 6],
      ['Pub/sub', 'async', 'Many consumers of the same event.', 'Ordering and delivery guarantees vary.', 6],
      ['Event log / stream', 'async', 'Ordered, replayable events per key.', 'Ordering only within a partition.', 6],
      ['Saga', 'async', 'Multi-service business transactions.', 'Compensations are complex.', 5],
      ['Dead-letter queue', 'async', 'Park messages that keep failing.', 'Needs alerts and a redrive tool.', 6],
      ['Timeouts + retries', 'reliability', 'Calls to anything over a network.', 'Retry storms without backoff and jitter.', 7],
      ['Circuit breaker', 'reliability', 'Stop calling a failing dependency.', 'Needs a fallback and tuning.', 7],
      ['Load shedding', 'reliability', 'Keep goodput under overload.', 'Some users get errors on purpose.', 7],
      ['Consensus (Raft)', 'reliability', 'Leader election, locks, config.', 'Needs a majority; slow for bulk data.', 7],
      ['Multi-region', 'reliability', 'Survive a region outage; serve users locally.', 'Cost and data consistency across regions.', 7],
      ['Tracing', 'operations', 'Find where time goes across services.', 'Sampling may miss rare cases.', 8],
      ['SLOs + burn alerts', 'operations', 'Page on user-visible pain.', 'Needs good indicators.', 8],
      ['Canary deploys', 'operations', 'Limit the blast radius of changes.', 'Slower releases; needs metrics.', 8]
    ];
    var cats = ['all', 'edge', 'compute', 'data', 'async', 'reliability', 'operations'], cat = 'all', q = '';
    var input = el('input', { type: 'search', placeholder: 'Search blocks, uses or trade-offs…', style: 'width:100%;padding:8px 10px;border-radius:8px;border:1px solid #d9c4a0;background:#fffaf0;font:inherit;margin-bottom:8px' });
    var chips = el('div', { style: 'display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px' }), grid = el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px' }), count = el('div', { class: 'ww-note' });
    host.appendChild(input); host.appendChild(chips); host.appendChild(count); host.appendChild(grid);
    var tone = { edge: '#4f7fc4', compute: '#c8611f', data: '#2f8f83', async: '#b4507a', reliability: '#7a5aa8', operations: '#a0643a' };
    function draw() {
      chips.innerHTML = '';
      cats.forEach(function (c) {
        var b = el('button', { class: 'btn small' + (c === cat ? '' : ' ghost') }, [c]);
        b.onclick = function () { cat = c; draw(); };
        chips.appendChild(b);
      });
      var s = q.toLowerCase(), list = B.filter(function (b) { return (cat === 'all' || b[1] === cat) && (!s || b.join(' ').toLowerCase().indexOf(s) >= 0); });
      count.textContent = list.length + ' of ' + B.length + ' blocks';
      grid.innerHTML = list.map(function (b) {
        return '<div style="background:#fbf1df;border:1px solid #e3cfae;border-left:4px solid ' + tone[b[1]] + ';border-radius:10px;padding:10px 12px">' +
          '<div style="display:flex;justify-content:space-between"><b>' + esc(b[0]) + '</b><span style="font-size:11px;color:' + tone[b[1]] + '">Ch ' + b[4] + '</span></div>' +
          '<div style="font-size:13px;margin-top:4px"><b>Use:</b> ' + esc(b[2]) + '</div><div style="font-size:13px;margin-top:2px;color:#8a4b22"><b>Trade-off:</b> ' + esc(b[3]) + '</div></div>';
      }).join('');
    }
    input.oninput = function () { q = input.value; draw(); };
    draw();
  });

  /* -------------------------------------------------- 11.4 failure drill cards (2D) */
  reg('failure-cards', function (host) {
    var cards = [
      { f: 'The cache cluster goes down', a: ['Pages slow down; the database takes all reads.', 'Cache error rate and DB latency alerts.', 'Shed low-priority traffic, restart and warm the cache gradually.', 'No loss: the cache holds copies.'] },
      { f: 'One database shard fails', a: ['Users on that shard cannot write; others are fine.', 'Health checks and error rate per shard.', 'Promote a replica (seconds to a minute).', 'Possibly the last second of writes if replication was asynchronous.'] },
      { f: 'The payment provider times out', a: ['Checkouts hang or show "pending".', 'Timeouts and breaker opening on that dependency.', 'Breaker opens; payments marked pending; status checks and webhooks resolve them.', 'No double charges: idempotency keys.'] },
      { f: 'A region goes dark', a: ['Users in that region lose service until failover.', 'Synthetic checks from outside the region.', 'DNS/traffic manager moves users to the other region.', 'Up to the replication lag (the RPO).'] },
      { f: 'The queue consumers crash for an hour', a: ['Work is delayed (emails, thumbnails); requests still succeed.', 'Queue depth and age-of-oldest-message alerts.', 'Restart consumers; scale out to drain the backlog.', 'No loss: messages wait in the queue.'] },
      { f: 'A bad deploy doubles latency', a: ['Every user feels it.', 'Canary metrics compared with the baseline.', 'Automatic rollback; deploys paused.', 'No data loss.'] }
    ];
    var labels = ['What breaks for users?', 'How do we notice?', 'How does it recover?', 'Can we lose data?'];
    var i = 0, shown = 0, box = el('div', { class: 'ww-panel' }), bar = el('div');
    var nextQ = el('button', { class: 'btn small' }, ['Reveal next answer']), nextC = el('button', { class: 'btn small ghost' }, ['Next failure →']);
    bar.appendChild(nextQ); bar.appendChild(nextC); host.appendChild(box); host.appendChild(bar);
    function draw() {
      var c = cards[i];
      box.innerHTML = '<div style="font-size:12px;letter-spacing:.06em;color:#a0643a">FAILURE ' + (i + 1) + ' OF ' + cards.length + '</div><h4 style="margin:4px 0 10px">💥 ' + esc(c.f) + '</h4>' +
        labels.map(function (l, k) {
          return '<div style="display:grid;grid-template-columns:190px 1fr;gap:10px;padding:6px 0;border-top:1px dashed #e3cfae"><b>' + l + '</b><span>' + (k < shown ? esc(c.a[k]) : '<i style="color:#b9a98c">say it out loud first…</i>') + '</span></div>';
        }).join('');
      nextQ.disabled = shown >= 4;
    }
    nextQ.onclick = function () { shown = Math.min(4, shown + 1); draw(); };
    nextC.onclick = function () { i = (i + 1) % cards.length; shown = 0; draw(); };
    draw();
  });

  /* -------------------------------------------------- 11.5 mock interview timer (2D) */
  reg('mock-timer', function (host) {
    var phases = [
      { n: 'Clarify', m: 5, p: 'Users and scale? Top 3 features? Read/write mix? Freshness? Latency target? What must never be lost?' },
      { n: 'Estimate', m: 5, p: 'Requests/s average and peak; storage per year; bandwidth. End each with "so…".' },
      { n: 'API + data', m: 5, p: '3-5 endpoints; the main records and their keys.' },
      { n: 'High-level design', m: 10, p: 'Boxes and arrows that cover every requirement end to end. Check in with the interviewer.' },
      { n: 'Deep dive', m: 13, p: 'The hardest 1-2 parts. Compare alternatives; name costs and risks.' },
      { n: 'Wrap up', m: 7, p: 'Bottlenecks, failures, monitoring, 10x. Finish with a two-sentence summary.' }
    ];
    var total = 45 * 60, left = total, timer = null, speed = 1;
    var head = el('div'), track = el('div', { style: 'display:flex;height:34px;border-radius:10px;overflow:hidden;margin:10px 0;border:1px solid #e3cfae' }), prompt = el('div', { class: 'ww-panel' }), bar = el('div');
    var go = el('button', { class: 'btn small' }, ['Start']), fast = el('button', { class: 'btn small ghost' }, ['Practice mode: 10× speed']), reset = el('button', { class: 'btn small ghost' }, ['Reset']);
    bar.appendChild(go); bar.appendChild(fast); bar.appendChild(reset);
    host.appendChild(head); host.appendChild(track); host.appendChild(prompt); host.appendChild(bar);
    var cols = ['#d99a2b', '#c8611f', '#2f8f83', '#4f7fc4', '#7a5aa8', '#b4507a'];
    function draw() {
      var used = total - left, acc = 0, cur = phases.length - 1;
      for (var k = 0; k < phases.length; k++) { if (used < (acc + phases[k].m) * 60) { cur = k; break; } acc += phases[k].m; }
      var mm = Math.floor(left / 60), ss = left % 60;
      head.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:baseline"><b style="font-size:28px;font-family:monospace">' + mm + ':' + (ss < 10 ? '0' : '') + ss + '</b><span>Phase <b>' + (cur + 1) + '/6</b>: ' + phases[cur].n + '</span></div>';
      var a2 = 0;
      track.innerHTML = phases.map(function (p, k) {
        var start = a2 * 60, end = (a2 + p.m) * 60; a2 += p.m;
        var fill = Math.max(0, Math.min(1, (used - start) / (end - start)));
        return '<div title="' + p.n + '" style="flex:' + p.m + ';position:relative;background:#f6ead4;border-right:1px solid #e3cfae"><i style="position:absolute;inset:0;width:' + Math.round(fill * 100) + '%;background:' + cols[k] + ';opacity:' + (k === cur ? 1 : 0.55) + '"></i><span style="position:relative;font-size:11px;padding:0 6px;line-height:34px;white-space:nowrap">' + p.n + '</span></div>';
      }).join('');
      prompt.innerHTML = '<b>' + phases[cur].n + ' (' + phases[cur].m + ' min)</b><p style="margin:6px 0 0">' + phases[cur].p + '</p>';
    }
    function tick() { if (!host.isConnected) { clearInterval(timer); return; } left = Math.max(0, left - speed); draw(); if (!left) { clearInterval(timer); timer = null; go.textContent = 'Start'; } }
    go.onclick = function () { if (timer) { clearInterval(timer); timer = null; go.textContent = 'Resume'; } else { timer = setInterval(tick, 1000); go.textContent = 'Pause'; } };
    fast.onclick = function () { speed = speed === 1 ? 10 : 1; fast.textContent = speed === 1 ? 'Practice mode: 10× speed' : 'Real time'; };
    reset.onclick = function () { clearInterval(timer); timer = null; left = total; go.textContent = 'Start'; draw(); };
    draw();
  });
})();
