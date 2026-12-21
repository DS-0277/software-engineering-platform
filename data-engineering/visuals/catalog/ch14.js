// Chapter 14 · Query processing: dioramas and SQL workshops.
(function () {
  'use strict';
  const D = window.DIORAMA = window.DIORAMA || {};
  D.labs = D.labs || []; D.sql = D.sql || [];

  // ---------- 1. Reading query plans ----------
  D.labs.push({
    id: 'plans', kind: 'dag', kicker: 'Query plans', title: 'Read the plan for "10 newest orders"',
    brief: 'The order history page runs <code>SELECT … FROM orders o JOIN customers c ON c.id = o.customer_id WHERE o.customer_id = 42 ORDER BY o.created_at DESC LIMIT 10</code> on a table of <b>5 million orders</b>. Read the plan tree bottom-up and get it under <b>5 ms</b>, even for a marketplace seller with 2 million orders.',
    probeTag: 'Executor', rebuildOn: ['idx'],
    tasks: s => [
      { k: 'scan', name: { none: 'Seq Scan on orders', cid: 'Index Scan (customer_id)', comp: 'Index Scan Backward (customer_id, created_at)' }[s.idx], mins: 2, desc: 'How rows of orders are found.', color: s.idx === 'none' ? 0xc98b5e : 0x4f97a6 },
      { k: 'sort', name: s.idx === 'comp' ? 'Sort (not needed)' : 'Sort: created_at DESC (top-N)', deps: ['scan'], mins: 1.4, desc: 'Orders the matching rows newest first.', color: 0x9fb4c7 },
      { k: 'limit', name: 'Limit 10', deps: ['sort'], mins: 1, desc: 'Stops after 10 rows.' },
      { k: 'cust', name: 'Index Scan customers_pkey', mins: 1.4, desc: 'Looks up the customer by primary key.', color: 0x4f97a6 },
      { k: 'join', name: 'Nested Loop', deps: ['limit', 'cust'], mins: 1.2, desc: 'For each of the 10 orders, fetch its customer.', color: 0x5f86c6 }
    ],
    inputs: [
      { key: 'idx', type: 'seg', label: 'Index on orders', options: [['none', 'None'], ['cid', '<code>(customer_id)</code>'], ['comp', '<code>(customer_id, created_at)</code>']] },
      { key: 'big', type: 'toggle', label: 'Customer 42 is a seller with 2 million orders' }
    ],
    defaults: { idx: 'none', big: false },
    stats: [['rows', 'Order rows read'], ['ms', 'Execution time', 'ms']],
    headline: 'ms',
    run(s, f) {
      const n = s.big ? 2000000 : 400;
      let rows, ms;
      if (s.idx === 'none') { rows = 5000000; ms = 1800; f.go('scan', 'Seq Scan reads all 5,000,000 orders and keeps the ' + n.toLocaleString('en-US') + ' of customer 42 (Rows Removed by Filter: ' + (5000000 - n).toLocaleString('en-US') + ').', 'scan'); f.go('sort', 'Top-N heapsort keeps the newest 10 of ' + n.toLocaleString('en-US') + ' rows.', 'visit'); }
      else if (s.idx === 'cid') { rows = n; ms = s.big ? 900 : 3; f.go('scan', 'The index finds customer 42\'s ' + n.toLocaleString('en-US') + ' orders' + (s.big ? ', fetching each from random table pages.' : '.'), s.big ? 'scan' : 'hit'); f.go('sort', 'Sort all ' + n.toLocaleString('en-US') + ' rows by created_at to find the newest 10.', s.big ? 'bad' : 'visit'); }
      else { rows = 10; ms = 0.3; f.go('scan', 'The index is already ordered by (customer_id, created_at): walk it backwards from customer 42\'s newest entry.', 'hit'); f.mark(['sort'], 'off', 'No Sort node: rows come out of the index already in order.'); }
      f.go('limit', 'Limit stops the scan after 10 rows' + (s.idx === 'comp' ? ': only 10 index entries are read.' : '.'), 'hit');
      f.go('cust', 'Primary-key lookup of customer 42: 3 page reads.', 'hit');
      f.go('join', 'Nested Loop: 10 orders × 1 customer lookup each.', 'hit');
      f.set('rows', rows.toLocaleString('en-US')); f.set('ms', ms); f.set('rowsNum', rows);
      f.plan('Nested Loop  (actual time=… rows=10)\n  ->  Limit  (rows=10)\n' + (s.idx === 'comp' ? '        ->  Index Scan Backward using orders_cust_created on orders o\n              Index Cond: (customer_id = 42)' : '        ->  Sort  (Sort Key: o.created_at DESC; top-N heapsort)\n              ->  ' + (s.idx === 'none' ? 'Seq Scan on orders o\n                    Filter: (customer_id = 42)' : 'Index Scan using orders_customer_id on orders o\n                    Index Cond: (customer_id = 42)')) + '\n  ->  Index Scan using customers_pkey on customers c\n        Index Cond: (id = 42)\nExecution Time: ' + ms + ' ms');
      f.bars([['ms', ms, 'dd-bar-now'], ['Target', 5, 'dd-bar-ref']]);
    },
    warn: [
      [s => s.idx === 'none', 'Seq Scan: every query reads all 5 million orders to return 10. The Filter line and "Rows Removed by Filter" give it away.'],
      [(s, r) => r.totals.ms > 5, 'The index finds the customer\'s orders, but all 2 million must be fetched and sorted to keep 10. An index that matches the ORDER BY lets LIMIT stop early.']
    ],
    missions: [
      { id: 'fast', text: 'Under 5 ms <b>for the big seller</b>', test: (s, r) => s.big && r.totals.ms <= 5 },
      { id: 'sort', text: 'See an index <b>remove the Sort</b> node', test: s => s.idx === 'comp' },
      { id: 'seq', text: 'Spot a <b>Seq Scan with a Filter</b>', test: s => s.idx === 'none' }
    ]
  });

  // ---------- 2. Join algorithms ----------
  D.labs.push({
    id: 'joinalgo', kind: 'flow', kicker: 'Join algorithms', title: 'Join orders to customers the fastest way',
    brief: '<code>orders</code> (10 million rows) is joined to <code>customers</code> (1 million rows, 120 MB). Sometimes the query keeps a handful of orders, sometimes all of them. Pick the join algorithm the optimizer should use in each case.',
    queueName: 'Join inputs', probeTag: 'Join', speed: 620, rebuildOn: ['alg'],
    records: s => [{ k: 'outer', label: s.few ? 'outer: 10 orders (one customer\'s recent orders)' : 'outer: all 10,000,000 orders' }, { k: 'inner', label: 'inner: customers, 1,000,000 rows (120 MB)' }],
    stations: s => [{ k: 'alg', name: { nl: 'Nested loop', hash: 'Hash join', merge: 'Merge join' }[s.alg], color: 0x2f6f8f }],
    sinks: [{ k: 'out', name: 'Joined rows' }, { k: 'spill', name: 'Spilled to disk', color: 0xb5674a }],
    inputs: [
      { key: 'few', type: 'toggle', label: 'Outer side is only 10 orders' },
      { key: 'alg', type: 'seg', label: 'Join algorithm', options: [['nl', 'Nested loop'], ['hash', 'Hash join'], ['merge', 'Merge join']] },
      { key: 'idx', type: 'toggle', label: 'Index on <code>customers.id</code>' },
      { key: 'mem', type: 'seg', label: 'Work memory', options: [['64', '64 MB'], ['256', '256 MB']] }
    ],
    defaults: { few: false, alg: 'nl', idx: true, mem: '64' },
    stats: [['ms', 'Join time'], ['spill', 'Spilled to disk', 'MB']],
    headline: 'ms',
    process(s, f) {
      let ms, spill = 0;
      const fits = +s.mem >= 150;
      if (s.alg === 'nl') {
        f.go('outer', 'alg', 'For each outer row…');
        f.go('inner', 'alg', s.idx ? '…look up the matching customer in the index: about 3 page reads each.' : '…scan all 1,000,000 customers to find the match.');
        ms = s.few ? (s.idx ? 0.5 : 2500) : (s.idx ? 40000 : 3.6e9);
        f.go('outer', 'out', s.few ? '10 lookups: done almost instantly.' + (s.idx ? '' : ' Without an index, 10 full scans of customers.') : (s.idx ? '10 million index lookups: about 40 seconds of random reads.' : '10 million × 1 million comparisons: effectively never finishes.'), s.few && s.idx ? 'hit' : 'bad');
      } else if (s.alg === 'hash') {
        f.go('inner', 'alg', 'Build: read all customers into an in-memory hash table on id (about 150 MB with overhead).');
        if (!fits) { spill = 150; f.go('inner', 'spill', 'The hash table does not fit in ' + s.mem + ' MB: split both sides into batches on disk and join batch by batch.', 'bad'); }
        f.go('outer', 'alg', 'Probe: stream every order and look up its customer in the hash table.');
        ms = s.few ? 300 : (fits ? 3000 : 9000);
        f.go('outer', 'out', s.few ? 'Building a hash table of 1 million customers to probe it 10 times: 300 ms of wasted work.' : 'One pass over each table: ' + ms / 1000 + ' s.', s.few ? 'visit' : fits ? 'hit' : 'visit');
      } else {
        f.go('outer', 'alg', 'Sort orders by customer_id' + (s.few ? '.' : ': 10 million rows, which spills to disk.'));
        f.go('inner', 'alg', s.idx ? 'Read customers in id order from the index.' : 'Sort customers by id.');
        if (!s.few) spill = 800;
        ms = s.few ? 350 : 12000;
        f.go('outer', s.few ? 'out' : 'spill', s.few ? 'Merge two sorted streams; reading all customers in order still costs 350 ms.' : 'Sorting 10 million orders spills about 800 MB; then merge: 12 s.', s.few ? 'visit' : 'bad');
      }
      f.set('ms', ms >= 1e8 ? 'never' : ms >= 1000 ? (ms / 1000) + ' s' : ms + ' ms'); f.set('msNum', ms); f.set('spill', spill);
      const best = s.few ? (s.alg === 'nl' && s.idx) : (s.alg === 'hash' && fits);
      f.set('best', best ? 1 : 0);
      f.plan({ nl: 'Nested Loop\n  ->  Seq Scan on orders' + (s.few ? ' (rows=10)' : '') + '\n  ->  ' + (s.idx ? 'Index Scan using customers_pkey on customers\n        Index Cond: (id = o.customer_id)' : 'Seq Scan on customers\n        Filter: (id = o.customer_id)'), hash: 'Hash Join\n  Hash Cond: (o.customer_id = c.id)\n  ->  Seq Scan on orders o\n  ->  Hash  (Buckets: 1048576  Batches: ' + (fits ? 1 : 4) + '  Memory Usage: ' + (fits ? '150MB' : s.mem + 'MB') + ')\n        ->  Seq Scan on customers c', merge: 'Merge Join\n  Merge Cond: (o.customer_id = c.id)\n  ->  Sort (Sort Key: o.customer_id' + (s.few ? ')' : '; Sort Method: external merge  Disk: 800MB)') + '\n        ->  Seq Scan on orders o\n  ->  ' + (s.idx ? 'Index Scan using customers_pkey on customers c' : 'Sort -> Seq Scan on customers c') }[s.alg]);
      f.bars([['log10 ms', Math.round(Math.log10(Math.max(ms, 1)) * 10) / 10, 'dd-bar-now'], ['best log10 ms', s.few ? 0 : 3.5, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.msNum >= 1e8, 'A nested loop without an index compares every order with every customer: 10 trillion comparisons.'],
      [(s, r) => !r.totals.best, (s, r) => s.few ? 'For 10 outer rows, an indexed nested loop is cheapest: building a hash table or sorting a million rows is wasted work.' : r.totals.spill && s.alg === 'hash' ? 'The hash table does not fit in work memory, so the join runs in batches on disk: 3× slower.' : 'For two large inputs, a hash join reads each table once; nested loops and sorts cost far more.']
    ],
    missions: [
      { id: 'few', text: 'Best join for <b>10 outer rows</b>', test: (s, r) => s.few && r.totals.best === 1 },
      { id: 'many', text: 'Best join for <b>all 10 million</b>, no spill', test: (s, r) => !s.few && r.totals.best === 1 },
      { id: 'never', text: 'See a join that <b>never finishes</b>', test: (s, r) => r.totals.msNum >= 1e8 }
    ]
  });

  // ---------- 3. The optimizer and cardinality estimates ----------
  D.labs.push({
    id: 'optimizer', kind: 'flow', kicker: 'Optimizer', title: 'Fix a plan built on a bad estimate',
    brief: '<code>SELECT … FROM customers c JOIN orders o … WHERE c.city = \'Paris\' AND c.country = \'France\'</code>. The table grew from 10,000 to 5 million customers since statistics were last collected, and city and country are correlated. <b>50,000</b> customers really match. The optimizer chooses a nested loop for small estimates and a hash join for large ones.',
    queueName: 'Planning steps', probeTag: 'Planner', speed: 640,
    records: [{ k: 'est', label: 'Estimate matching customers' }, { k: 'pick', label: 'Choose the join algorithm' }, { k: 'run', label: 'Execute' }],
    stations: [{ k: 'stats', name: 'Statistics (pg_statistic)', color: 0x2f6f8f }, { k: 'plan', name: 'Cost-based planner' }],
    sinks: [{ k: 'good', name: 'Good plan' }, { k: 'bad', name: 'Bad plan', color: 0xb5674a }],
    inputs: [
      { key: 'analyze', type: 'toggle', label: 'Run <code>ANALYZE</code> (fresh statistics)' },
      { key: 'ext', type: 'toggle', label: 'Extended statistics on <code>(city, country)</code>' }
    ],
    defaults: { analyze: false, ext: false },
    stats: [['est', 'Estimated rows'], ['err', 'Estimate off by', '× actual 50,000'], ['ms', 'Run time', 'ms']],
    headline: 'ms',
    process(s, f) {
      const est = !s.analyze ? 4 : s.ext ? 50000 : 2000;
      const nl = est < 5000, ms = nl ? (s.analyze ? 2500 : 8000) : 400;
      f.go('est', 'stats', !s.analyze ? 'Statistics describe the old 10,000-row table: Paris is 1% of customers, France 4%. 10,000 × 0.01 × 0.04 = 4 rows.' : s.ext ? 'Extended statistics record that every Paris customer is in France, so the second filter removes nothing: 5,000,000 × 0.01 = 50,000 rows.' : 'Fresh statistics, but the planner multiplies the two selectivities as if they were independent: 5,000,000 × 0.01 × 0.04 = 2,000 rows.');
      f.go('est', 'plan', 'Estimate: ' + est.toLocaleString('en-US') + ' rows.', est === 50000 ? 'hit' : 'visit');
      f.go('pick', 'plan', nl ? 'Few rows expected: a nested loop with index lookups looks cheapest.' : 'Many rows expected: a hash join is cheapest.');
      f.go('run', 'plan', 'Actually 50,000 customers match.');
      if (nl) f.go('run', 'bad', '50,000 index lookups into orders instead of ' + est.toLocaleString('en-US') + ': ' + (ms / 1000) + ' s.', 'bad');
      else f.go('run', 'good', 'One hash join over both inputs: 0.4 s.', 'hit');
      f.set('est', est.toLocaleString('en-US')); f.set('err', Math.round(50000 / est) + '×'); f.set('errNum', 50000 / est); f.set('ms', ms);
      f.plan((s.analyze ? 'ANALYZE customers;\n' : '') + (s.ext ? 'CREATE STATISTICS city_country (dependencies, mcv) ON city, country FROM customers;\nANALYZE customers;\n' : '') + (nl ? 'Nested Loop  (rows=' + est + ') (actual rows=50000)' : 'Hash Join  (rows=50000) (actual rows=50000)'));
      f.bars([['Estimate', Math.log10(est), 'dd-bar-now'], ['Actual (log10)', Math.log10(50000), 'dd-bar-ref']]);
    },
    warn: [
      [s => !s.analyze, 'Statistics are stale: the planner thinks the table still has 10,000 rows. An estimate off by 12,500× leads to the wrong join.'],
      [(s, r) => r.totals.errNum > 10, 'Fresh statistics still underestimate 25×: the planner assumes city and country are independent. Correlated columns need extended statistics.']
    ],
    missions: [
      { id: 'good', text: 'Estimate within <b>2×</b> and a fast plan', test: (s, r) => r.totals.errNum <= 2 },
      { id: 'stale', text: 'See <b>stale statistics</b> mislead the planner', test: s => !s.analyze },
      { id: 'corr', text: 'See the <b>independence assumption</b> fail', test: s => s.analyze && !s.ext }
    ]
  });

  // ---------- 4. Parallel query ----------
  const CHUNKS = Array.from({ length: 8 }, (_, i) => ({ k: 'c' + i, label: '1 GB of orders (blocks ' + (i * 125 + 1) + '–' + (i + 1) * 125 + 'k)' }));
  D.labs.push({
    id: 'parallel', kind: 'flow', kicker: 'Parallel query', title: 'Speed up a big scan with more workers',
    brief: 'A report scans an <b>8 GB</b> table and aggregates it. Each worker processes 1 GB a second, but the disk delivers at most <b>3 GB a second</b>. The server has <b>16 cores</b>. Make the report finish in <b>under 3 seconds</b>, then see what happens when 30 people run reports at once.',
    queueName: 'Table blocks', probeTag: 'Block', speed: 520, rebuildOn: ['n'],
    records: CHUNKS,
    stations: s => Array.from({ length: +s.n }, (_, i) => ({ k: 'w' + i, name: i === 0 ? 'Leader' + (+s.n > 1 ? ' + worker' : '') : 'Worker ' + i, color: 0x4f97a6 })),
    sinks: [{ k: 'gather', name: 'Gather + final aggregate' }],
    inputs: [
      { key: 'n', type: 'seg', label: 'Parallel workers per query', options: [['1', '1 (no parallelism)'], ['2', '2'], ['4', '4'], ['8', '8']] },
      { key: 'busy', type: 'toggle', label: '30 reports run at the same time' }
    ],
    defaults: { n: '1', busy: false },
    stats: [['secs', 'Report time', 'seconds'], ['cores', 'Cores wanted', 'of 16'], ['bound', 'Limited by']],
    headline: 'secs',
    process(s, f) {
      const n = +s.n, cpu = 8 / n, disk = 8 / 3, base = Math.max(cpu, disk) + 0.05 * n;
      const users = s.busy ? 30 : 1, want = users * n, over = Math.max(1, want / 16);
      const secs = Math.round(base * over * 10) / 10;
      CHUNKS.forEach((c, i) => {
        const w = i % n;
        f.go(c.k, 'w' + w, (n > 1 ? 'Worker ' + (w === 0 ? '0 (leader)' : w) + ' claims the next block range' : 'One process reads') + ' and computes a partial SUM.');
        f.go(c.k, 'gather', 'Send the partial result to Gather.', 'hit');
      });
      f.set('secs', secs); f.set('cores', want); f.set('bound', over > 1 ? 'CPU contention (' + want + ' processes on 16 cores)' : cpu > disk ? 'CPU (1 GB/s per worker)' : 'disk bandwidth (3 GB/s)');
      f.note(over > 1 ? 'Each report asks for ' + n + ' processes: ' + want + ' processes share 16 cores, so everyone slows down.' : n >= 4 ? 'Beyond about 3 workers the disk is the bottleneck: more workers add only coordination overhead.' : 'Each worker scans its share of blocks; the leader combines partial aggregates.');
      f.plan('Finalize Aggregate\n  ->  Gather  (Workers Planned: ' + (n - 1) + ')\n        ->  Partial Aggregate\n              ->  Parallel Seq Scan on orders\n-- max_parallel_workers_per_gather = ' + (n - 1));
      f.bars([['Seconds', secs, 'dd-bar-now'], ['Target', 3, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.cores > 16, (s, r) => r.totals.cores + ' processes compete for 16 cores: parallelism that helps one report hurts everyone when many run at once.'],
      [s => s.n === '8', 'Eight workers finish no faster than four: the disk delivers only 3 GB a second. Extra workers just add overhead.'],
      [(s, r) => r.totals.secs > 3, (s, r) => 'Each worker processes 1 GB a second: ' + r.totals.secs + ' s for 8 GB. Add workers.']
    ],
    missions: [
      { id: 'fast', text: 'Under 3 s with the <b>fewest workers</b>', test: (s, r) => !s.busy && s.n === '4' },
      { id: 'disk', text: 'See the <b>disk</b> cap the speed-up', test: s => !s.busy && s.n === '8' },
      { id: 'busy', text: 'See parallelism <b>backfire</b> under load', test: (s, r) => s.busy && r.totals.cores > 16 }
    ]
  });

  D.sql.push(
    { id: 'plans', challenge: 'A top-N query a matching index can stop early on: the three most recent paid orders.', sql: "SELECT id, customer_id, day_no\nFROM orders\nWHERE status = 'paid'\nORDER BY day_no DESC, id DESC\nLIMIT 3;" },
    { id: 'joinalgo', challenge: 'A join the planner might hash: paid revenue per region.', sql: "SELECT c.region, SUM(o.cents) AS cents\nFROM orders o\nJOIN customers c ON c.id = o.customer_id\nWHERE o.status = 'paid'\nGROUP BY c.region\nORDER BY c.region;" },
    { id: 'optimizer', challenge: 'Check an estimate by hand: rows matching each filter alone and both together.', sql: "SELECT\n  SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END) AS paid,\n  SUM(CASE WHEN customer_id = 1 THEN 1 ELSE 0 END) AS cust1,\n  SUM(CASE WHEN status = 'paid' AND customer_id = 1 THEN 1 ELSE 0 END) AS both_filters,\n  COUNT(*) AS total\nFROM orders;" },
    { id: 'parallel', challenge: 'An aggregate that parallelises as partial plus final steps: orders and cents per customer.', sql: 'SELECT customer_id, COUNT(*) AS orders, SUM(cents) AS cents\nFROM orders\nGROUP BY customer_id\nORDER BY customer_id;' }
  );
})();
