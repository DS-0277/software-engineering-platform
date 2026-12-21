// Chapter 17 · Database performance: dioramas and SQL workshops.
(function () {
  'use strict';
  const D = window.DIORAMA = window.DIORAMA || {};
  D.labs = D.labs || []; D.sql = D.sql || [];

  // ---------- 1. Monitoring and incident triage ----------
  D.labs.push({
    id: 'triage', kind: 'flow', kicker: 'Triage', title: 'Find why the API slowed down after a release',
    brief: 'At 10:05 the API\'s p95 latency jumps from <b>40 ms to 900 ms</b>; database CPU is at 95%. A release went out at 10:00. Decide whether to look at the evidence first, then act. Get p95 back under <b>50 ms</b> without paying for a bigger server.',
    queueName: 'Incident', probeTag: 'Step', speed: 640, rebuildOn: [],
    records: s => [{ k: 'alert', label: 'Alert: p95 900 ms, CPU 95%' }, { k: 'look', label: s.look ? 'Check pg_stat_statements and pg_stat_activity' : 'Skip the evidence, act at once' }, { k: 'act', label: { restart: 'Restart the database', scale: 'Double the instance size', fix: 'Add the missing index for the new query' }[s.act] }, { k: 'verify', label: 'Watch p95 for 30 minutes' }],
    stations: [{ k: 'dash', name: 'Dashboards and statistics', color: 0x5f86c6 }, { k: 'db', name: 'Database', color: 0x2f6f8f }],
    sinks: [{ k: 'ok', name: 'Resolved' }, { k: 'bad', name: 'Not resolved', color: 0xb5674a }],
    inputs: [
      { key: 'look', type: 'toggle', label: 'Look at the evidence before acting' },
      { key: 'act', type: 'seg', label: 'Action', options: [['restart', 'Restart'], ['scale', 'Scale up 2×'], ['fix', 'Index the new query']] }
    ],
    defaults: { look: false, act: 'restart' },
    stats: [['p95', 'p95 after 30 minutes', 'ms'], ['cost', 'Extra cost', '$ per month'], ['cause', 'Root cause found']],
    headline: 'p95',
    process(s, f) {
      f.go('alert', 'dash', 'Latency and CPU dashboards show the jump started right after the 10:00 release.');
      if (s.look) {
        f.go('look', 'dash', 'pg_stat_statements: a new query, SELECT … FROM orders WHERE coupon_code = $1, is 70% of total DB time. pg_stat_activity: dozens of copies running, each a Seq Scan.');
        f.go('look', 'ok', 'Root cause: the release added a query on an unindexed column.', 'hit');
      } else f.go('look', 'bad', 'No evidence gathered: the action is a guess.', 'visit');
      f.go('act', 'db', s.act === 'fix' ? 'CREATE INDEX CONCURRENTLY ON orders (coupon_code);' : s.act === 'scale' ? 'Failover to an instance twice the size (2 minutes of errors).' : 'Restart: connections drop and caches empty.');
      const p95 = { restart: 950, scale: 420, fix: 42 }[s.act];
      const good = s.act === 'fix';
      f.go('verify', 'db', 'Watch for 30 minutes.');
      f.go('verify', good ? 'ok' : 'bad', { restart: 'The same query returns with the traffic, now on a cold cache: p95 950 ms.', scale: 'Twice the CPU halves the queueing, but every call still scans the table: p95 420 ms.', fix: 'Each call is now an index lookup: CPU 35%, p95 42 ms.' }[s.act], good ? 'hit' : 'bad');
      f.set('p95', p95); f.set('cost', s.act === 'scale' ? 1000 : 0); f.set('cause', s.look ? 'yes' : 'no'); f.set('guess', !s.look && good ? 1 : 0);
      f.plan("SELECT left(query, 60), calls, round(total_exec_time) AS total_ms, round(mean_exec_time, 1) AS mean_ms\nFROM pg_stat_statements\nORDER BY total_exec_time DESC LIMIT 5;" + (s.act === 'fix' ? '\n\nCREATE INDEX CONCURRENTLY orders_coupon_code ON orders (coupon_code);' : ''));
      f.bars([['p95 ms', p95, 'dd-bar-now'], ['Target ms', 50, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.p95 > 50, s => ({ restart: 'Restarting removed the symptom for a minute and emptied the caches. The cause, a new unindexed query, came straight back.', scale: 'Scaling up halved latency and doubled the bill, but the new query still scans the whole table on every call.' })[s.act]],
      [(s, r) => r.totals.guess, 'It worked, but by luck: without checking the statistics you could not know which index to add, or that the release caused it.']
    ],
    missions: [
      { id: 'fix', text: 'Find the cause, then fix it: p95 under 50 ms', test: (s, r) => s.look && r.totals.p95 <= 50 },
      { id: 'scale', text: 'See scaling up <b>hide</b> the problem', test: s => s.act === 'scale' },
      { id: 'restart', text: 'See a restart <b>fail</b>', test: s => s.act === 'restart' }
    ]
  });

  // ---------- 2. Vacuum, bloat and statistics ----------
  D.labs.push({
    id: 'vacuum', kind: 'flow', kicker: 'Vacuum', title: 'Keep a busy table from bloating',
    brief: 'A 500-million-row, 100 GB PostgreSQL table receives <b>20 million updates an hour</b>, each leaving a dead row version. Autovacuum cleans them up. Keep dead rows under <b>10%</b> of the table.',
    queueName: 'Autovacuum cycle', probeTag: 'Step', speed: 620, rebuildOn: [],
    records: [{ k: 'upd', label: '20 million updates an hour create dead versions' }, { k: 'trig', label: 'Autovacuum trigger threshold' }, { k: 'run', label: 'Vacuum pass over 100 GB' }, { k: 'res', label: 'Dead rows at the worst moment' }],
    stations: [{ k: 'av', name: 'Autovacuum', color: 0x2f6f8f }],
    sinks: [{ k: 'ok', name: 'Healthy' }, { k: 'bad', name: 'Bloat', color: 0xb5674a }],
    inputs: [
      { key: 'scale', type: 'seg', label: '<code>autovacuum_vacuum_scale_factor</code>', options: [['0.2', '0.2 (default)'], ['0.01', '0.01 for this table']] },
      { key: 'cost', type: 'seg', label: 'Vacuum throttling', options: [['default', 'Default cost limit'], ['raised', 'Raised cost limit']] },
      { key: 'longtx', type: 'toggle', label: 'A session sits idle in transaction for 8 hours' }
    ],
    defaults: { scale: '0.2', cost: 'default', longtx: false },
    stats: [['dead', 'Dead rows at worst', '% of table'], ['bloat', 'Wasted space', 'GB'], ['dur', 'One vacuum pass takes']],
    headline: 'dead',
    process(s, f) {
      const trig = +s.scale * 500, durH = s.cost === 'raised' ? 0.67 : 6;
      let dead = trig + durH * 20;
      f.go('upd', 'av', 'Each update writes a new version and leaves the old one dead.');
      f.go('trig', 'av', 'Vacuum starts after ' + trig + ' million dead rows (' + s.scale + ' × 500 million): ' + (trig / 20 * 60) + ' minutes of updates.');
      f.go('run', 'av', 'A pass takes ' + (s.cost === 'raised' ? '40 minutes' : '6 hours') + ' because vacuum sleeps to limit its I/O; meanwhile ' + Math.round(durH * 20) + ' million more dead rows appear.');
      if (s.longtx) { dead = 160 + trig; f.go('run', 'bad', 'The 8-hour idle transaction holds an old snapshot: vacuum may not remove anything newer than it.', 'bad'); }
      const pct = Math.round(dead / 500 * 1000) / 10;
      f.go('res', 'av', 'At worst ' + Math.round(dead) + ' million dead rows.');
      if (pct <= 10) f.go('res', 'ok', pct + '% dead: space is reused, scans stay fast.', 'hit');
      else f.go('res', 'bad', pct + '% dead: scans read ' + Math.round(pct) + '% wasted pages and indexes swell.', 'bad');
      f.set('dead', pct); f.set('bloat', Math.round(pct)); f.set('dur', s.cost === 'raised' ? '40 min' : '6 h');
      f.plan("ALTER TABLE orders SET (autovacuum_vacuum_scale_factor = " + s.scale + (s.cost === 'raised' ? ', autovacuum_vacuum_cost_limit = 2000' : '') + ");" + (s.longtx ? "\n-- fix: idle_in_transaction_session_timeout = '5min'" : '') + "\nSELECT n_dead_tup, last_autovacuum FROM pg_stat_user_tables WHERE relname = 'orders';");
      f.bars([['Dead %', pct, 'dd-bar-now'], ['Limit %', 10, 'dd-bar-ref']]);
    },
    warn: [
      [s => s.longtx, 'An idle-in-transaction session blocks cleanup no matter how vacuum is tuned. Find it and end it, and set a timeout.'],
      [(s, r) => r.totals.dead > 10, s => s.scale === '0.2' ? 'The default scale factor waits for 100 million dead rows on a 500-million-row table: far too late for a busy table.' : 'Vacuum starts early but is throttled so hard that a pass takes 6 hours while dead rows keep arriving.']
    ],
    missions: [
      { id: 'ok', text: 'Dead rows <b>under 10%</b>', test: (s, r) => r.totals.dead <= 10 },
      { id: 'default', text: 'See defaults let a big table <b>bloat</b>', test: s => s.scale === '0.2' && s.cost === 'default' && !s.longtx },
      { id: 'long', text: 'See one idle session <b>defeat</b> vacuum', test: s => s.longtx && s.scale === '0.01' && s.cost === 'raised' }
    ]
  });

  // ---------- 3. Partitioning large tables ----------
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function ptLayout(s) {
    if (s.part === 'none') return { groups: [{ k: 'g', name: 'events (one 1.2 TB table)', files: MON.map((m, i) => ({ k: 'f' + i, name: 'segment ' + (i + 1), info: '<p>100 GB of the single table. Rows from ' + m + ', but nothing tells the planner.</p>', chunks: [{ k: 'f' + i + 'c', label: '100 GB', col: -1, size: 1.2 }] })) }] };
    if (s.part === 'month') return { groups: [{ k: 'g', name: 'events, partitioned by month (12)', files: MON.map((m, i) => ({ k: 'f' + i, name: 'events_' + m.toLowerCase(), info: '<p>100 GB partition for ' + m + '.</p>', chunks: [{ k: 'f' + i + 'c', label: m + ' · 100 GB', col: i % 8, size: 1.2 }] })) }] };
    return { groups: [{ k: 'g', name: 'events, partitioned by day (365)', files: MON.map((m, i) => ({ k: 'f' + i, name: m + ' (30 partitions)', info: '<p>30 daily partitions of about 3.3 GB.</p>', chunks: Array.from({ length: 30 }, (_, d) => ({ k: 'f' + i + 'd' + d, label: m + ' ' + (d + 1), col: i % 8, size: 0.04 })) })) }] };
  }
  D.labs.push({
    id: 'partitioning', kind: 'files', kicker: 'Partitioning', title: 'Split a 1.2 TB events table',
    brief: 'One year of events: <b>1.2 TB</b>. The dashboard reads the <b>last 7 days</b>; a retention job removes everything older than <b>6 months</b>. Keep the dashboard read under 150 GB, retention cheap, and query planning under 10 ms.',
    unitHeight: 1, rebuildOn: ['part'],
    inputs: [
      { key: 'part', type: 'seg', label: 'Partition by', options: [['none', 'Nothing'], ['month', 'Month (12 partitions)'], ['day', 'Day (365 partitions)']] },
      { key: 'drop', type: 'toggle', label: 'Retention drops whole partitions (instead of DELETE)' }
    ],
    defaults: { part: 'none', drop: false },
    layout: ptLayout,
    stats: [['gb', 'Dashboard reads', 'GB'], ['wal', 'Retention writes', 'GB of WAL'], ['plan', 'Planning time', 'ms']],
    headline: 'gb',
    read(s, L, f) {
      let gb, wal, plan;
      if (s.part === 'none') {
        gb = 1200; L.groups[0].files.forEach(fl => f.read(fl.chunks[0].k, 'No partitions: scan this 100 GB segment too.', 'scan'));
      } else if (s.part === 'month') {
        gb = 100; L.groups[0].files.forEach((fl, i) => { if (i < 11) f.skip(fl.chunks[0].k, MON[i] + ' cannot hold the last 7 days: pruned.'); else f.read(fl.chunks[0].k, 'Only December is scanned: 100 GB.', 'hit'); });
      } else {
        gb = 23; f.mark(L.groups[0].files.slice(0, 11).flatMap(fl => fl.chunks.map(c => c.k)), 'off', 'January to November: pruned.');
        f.mark(L.groups[0].files[11].chunks.slice(0, 23).map(c => c.k), 'off', 'December 1–23: pruned.');
        f.mark(L.groups[0].files[11].chunks.slice(23).map(c => c.k), 'hit', 'Read only the last 7 daily partitions: 23 GB.');
      }
      plan = { none: 0.5, month: 1.5, day: 28 }[s.part];
      const old = L.groups[0].files.slice(0, 6).flatMap(fl => fl.chunks.map(c => c.k));
      if (s.part !== 'none' && s.drop) { wal = 0.01; f.mark(old, 'off', 'Retention: DETACH and DROP January–June partitions: a metadata change, instant.'); }
      else { wal = 600; f.mark(old, 'bad', 'Retention: DELETE 600 GB of rows one by one: 600 GB of WAL, hours of vacuum, and the space is not returned to the OS.'); }
      f.set('gb', gb); f.set('wal', wal); f.set('plan', plan);
      f.plan(s.part === 'none' ? "DELETE FROM events WHERE ts < now() - interval '6 months';" : "CREATE TABLE events (…) PARTITION BY RANGE (ts);\nCREATE TABLE events_2026_12" + (s.part === 'day' ? '_31' : '') + " PARTITION OF events FOR VALUES FROM (…) TO (…);\n" + (s.drop ? "ALTER TABLE events DETACH PARTITION events_2026_01;\nDROP TABLE events_2026_01;" : "DELETE FROM events WHERE ts < now() - interval '6 months';"));
      f.bars([['GB read', gb, 'dd-bar-now'], ['Budget GB', 150, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.gb > 150, 'Without partitions, the 7-day dashboard scans all 1.2 TB (or relies on one huge index), and retention must delete rows one by one.'],
      [(s, r) => r.totals.wal > 1, 'DELETE-based retention rewrites 600 GB through the WAL and leaves dead rows for vacuum. Dropping a partition is instant.'],
      [(s, r) => r.totals.plan > 10, '365 partitions: pruning reads less data, but every query pays 28 ms of planning, and each partition adds files, locks and maintenance. Pick a grain that matches the queries.']
    ],
    missions: [
      { id: 'right', text: 'Under 150 GB read, instant retention, planning under 10 ms', test: (s, r) => r.totals.gb <= 150 && r.totals.wal < 1 && r.totals.plan <= 10 },
      { id: 'delete', text: 'See DELETE retention write <b>600 GB</b>', test: (s, r) => r.totals.wal > 1 },
      { id: 'many', text: 'See <b>too many partitions</b> slow planning', test: s => s.part === 'day' }
    ]
  });

  // ---------- 4. A tuning playbook ----------
  const LOAD = [
    { k: 'top', label: 'Top query (unindexed filter): 45% of DB time', share: 0.45, fix: 'index', after: 0.05 },
    { k: 'n1', label: 'N+1 queries from one page: 25%', share: 0.25, fix: 'n1', after: 0.2 },
    { k: 'hot', label: 'Same product lookups repeated: 15%', share: 0.15, fix: 'cache', after: 0.1 },
    { k: 'sort', label: 'Sorts spilling to disk: 5%', share: 0.05, fix: 'params', after: 0.3 },
    { k: 'rest', label: 'Everything else: 10%', share: 0.10, fix: null, after: 1 }
  ];
  D.labs.push({
    id: 'tuning', kind: 'flow', kicker: 'Tuning', title: 'Bring database CPU from 95% to under 50%',
    brief: 'pg_stat_statements shows where database time goes. CPU is at <b>95%</b> at peak on a $1,000-a-month instance. Pick fixes until peak CPU is <b>under 50%</b>, ideally without buying hardware.',
    queueName: 'Database time', probeTag: 'Load', speed: 600, rebuildOn: [],
    records: LOAD.map(l => ({ k: l.k, label: l.label })),
    stations: [{ k: 'db', name: 'Database CPU', color: 0x2f6f8f }],
    sinks: [{ k: 'cut', name: 'Reduced' }, { k: 'same', name: 'Unchanged', color: 0x9fb4c7 }],
    inputs: [
      { key: 'index', type: 'toggle', label: 'Add the index the top query needs' },
      { key: 'n1', type: 'toggle', label: 'Batch the N+1 queries into one' },
      { key: 'cache', type: 'toggle', label: 'Cache hot product lookups ($150/month)' },
      { key: 'params', type: 'toggle', label: 'Raise <code>work_mem</code> for the sorting role' },
      { key: 'hw', type: 'toggle', label: 'Double the instance ($1,000/month more)' }
    ],
    defaults: { index: false, n1: false, cache: false, params: false, hw: false },
    stats: [['cpu', 'Peak CPU', '%'], ['cost', 'Monthly cost']],
    headline: 'cpu',
    process(s, f) {
      let load = 0;
      LOAD.forEach(l => {
        const fixed = l.fix && s[l.fix];
        const part = l.share * (fixed ? l.after : 1);
        load += part;
        f.go(l.k, 'db', l.label + '.');
        if (fixed) f.go(l.k, 'cut', { index: 'Index lookup instead of a scan: 95% less time.', n1: 'One query instead of 40 per page: 80% less.', cache: '90% of lookups served from the cache.', params: 'Sorts fit in memory: 70% less.' }[l.fix], 'hit');
        else f.go(l.k, 'same', l.fix ? 'Not addressed.' : 'Background work, left as is.', 'visit');
      });
      let cpu = 95 * load; if (s.hw) cpu /= 2;
      cpu = Math.round(cpu);
      const cost = 1000 + (s.cache ? 150 : 0) + (s.hw ? 1000 : 0);
      f.set('cpu', cpu); f.set('cost', '$' + cost.toLocaleString('en-US')); f.set('costNum', cost);
      f.plan(['-- 1. measure: pg_stat_statements ORDER BY total_exec_time DESC', s.index ? 'CREATE INDEX CONCURRENTLY …;' : null, s.n1 ? '-- app: WHERE id = ANY($1) instead of a loop' : null, s.cache ? '-- app: cache-aside product lookups, TTL 60 s' : null, s.params ? "ALTER ROLE reporting SET work_mem = '256MB';" : null, s.hw ? '-- instance class doubled' : null].filter(Boolean).join('\n'));
      f.bars([['CPU %', cpu, 'dd-bar-now'], ['Target %', 50, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.cpu > 50, (s, r) => 'Peak CPU is still ' + r.totals.cpu + '%. Start with the biggest line in the profile: one query takes 45% of all time.'],
      [s => s.hw && !s.index, 'Doubling the hardware doubles the bill while the unindexed query keeps burning half the database. Fix the top consumers first.']
    ],
    missions: [
      { id: 'cheap', text: 'Under 50% CPU <b>without</b> new hardware', test: (s, r) => r.totals.cpu <= 50 && !s.hw },
      { id: 'two', text: 'Get there with just <b>two</b> fixes', test: (s, r) => r.totals.cpu <= 50 && !s.hw && ['index', 'n1', 'cache', 'params'].filter(k => s[k]).length === 2 },
      { id: 'params', text: 'See parameter tuning alone <b>barely help</b>', test: s => s.params && !s.index && !s.n1 && !s.cache && !s.hw }
    ]
  });

  D.sql.push(
    { id: 'triage', challenge: 'A monitoring check: days with a late or missing delivery.', sql: "SELECT c.day_no, COALESCE(d.state, 'missing') AS state\nFROM calendar_days c\nLEFT JOIN deliveries d ON d.day_no = c.day_no\nWHERE d.state IS NULL OR d.state <> 'ok'\nORDER BY c.day_no;" },
    { id: 'vacuum', challenge: 'Start vacuum tuning from table sizes: row counts per table, biggest first.', sql: "SELECT 'orders' AS table_name, COUNT(*) AS row_count FROM orders\nUNION ALL SELECT 'events', COUNT(*) FROM events\nUNION ALL SELECT 'lines', COUNT(*) FROM lines\nORDER BY row_count DESC, table_name;" },
    { id: 'partitioning', challenge: 'What each daily partition would hold: orders and cents per day.', sql: 'SELECT day_no, COUNT(*) AS orders, SUM(cents) AS cents\nFROM orders\nGROUP BY day_no\nORDER BY day_no;' },
    { id: 'tuning', challenge: 'A profile of where time goes: each task\'s minutes and share of the total, biggest first.', sql: 'SELECT task, minutes,\n       ROUND(minutes * 100.0 / (SELECT SUM(minutes) FROM tasks), 1) AS pct\nFROM tasks\nORDER BY minutes DESC;' }
  );
})();
