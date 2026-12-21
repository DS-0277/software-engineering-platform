// Chapter 10 · SQL for data engineering: dioramas and SQL workshops.
(function () {
  'use strict';
  const D = window.DIORAMA = window.DIORAMA || {};
  D.labs = D.labs || []; D.sql = D.sql || [];
  const money = c => '$' + (c / 100).toFixed(2);

  // ---------- 1. Joins, NULLs and cardinality ----------
  const CUST = [{ id: 1, region: 'West', paid: [1299, 2100, 600] }, { id: 2, region: 'East', paid: [475], other: 'cancelled' }, { id: 3, region: 'West', paid: [1299] }, { id: 4, region: 'West', paid: [] }, { id: 5, region: 'North', paid: [] }];
  const TRUTH_J = 5773;
  D.labs.push({
    id: 'joins', kind: 'flow', kicker: 'Joins', title: 'List every customer with their paid revenue',
    brief: 'The report must show <b>all 5 customers</b>, with paid revenue (zero if none), totalling <b>' + money(TRUTH_J) + '</b>. Customers 4 and 5 have no orders; customer 2 has one paid and one cancelled order.',
    queueName: 'customers rows', probeTag: 'Row', speed: 560, rebuildOn: ['dup'],
    records: s => CUST.map(c => ({ k: 'c' + c.id, label: 'customer ' + c.id + ' (' + c.region + ')', fields: { id: c.id, region: c.region, paid_orders: c.paid.length } }))
      .concat(s.dup ? [{ k: 'c2b', label: 'customer 2 again (duplicate row)', fields: { id: 2, region: 'East', note: 'loaded twice' }, color: 0xd9a77a }] : []),
    stations: [{ k: 'join', name: 'JOIN orders' }, { k: 'where', name: 'WHERE', color: 0x5f86c6 }],
    sinks: [{ k: 'out', name: 'Report rows' }, { k: 'drop', name: 'Dropped', color: 0xb5674a }],
    inputs: [
      { key: 'type', type: 'seg', label: 'Join', options: [['inner', '<code>INNER JOIN</code>'], ['left', '<code>LEFT JOIN</code>']] },
      { key: 'filter', type: 'seg', label: "Put <code>status = 'paid'</code> in", options: [['where', 'the <code>WHERE</code> clause'], ['on', 'the <code>ON</code> clause']] },
      { key: 'dup', type: 'toggle', label: 'customers holds a duplicate row for customer 2' }
    ],
    defaults: { type: 'inner', filter: 'where', dup: false },
    stats: [['listed', 'Customers listed', 'should be 5'], ['total', 'Report total', 'should be ' + money(TRUTH_J)]],
    headline: 'listed',
    process(s, f) {
      let total = 0; const seen = new Set();
      const rows = CUST.map(c => ({ k: 'c' + c.id, c })).concat(s.dup ? [{ k: 'c2b', c: CUST[1] }] : []);
      rows.forEach(({ k, c }) => {
        const hasAny = c.paid.length || c.other;
        if (!hasAny && s.type === 'inner') { f.go(k, 'join', 'Customer ' + c.id + ' has no orders: an inner join drops the row.'); f.go(k, 'drop', 'Missing from the report.', 'bad'); return; }
        f.go(k, 'join', 'Customer ' + c.id + ': ' + (hasAny ? 'matches ' + (c.paid.length + (c.other ? 1 : 0)) + ' orders' + (s.filter === 'on' ? ', ' + c.paid.length + ' of them paid (filtered in ON)' : '') : 'no orders, kept with NULLs (left join)') + '.');
        if (s.filter === 'where' && !c.paid.length) { f.go(k, 'where', "WHERE status = 'paid' is NULL for the padded row, so it is filtered out: the left join silently became an inner join."); f.go(k, 'drop', 'Missing from the report.', 'bad'); return; }
        const sum = c.paid.reduce((a, b) => a + b, 0); total += sum;
        const dupRow = k === 'c2b';
        f.go(k, 'where', 'Kept.');
        if (dupRow) { f.go(k, 'out', 'Customer 2 again: its ' + money(sum) + ' is counted a second time (join fan-out).', 'bad'); return; }
        seen.add(c.id); f.go(k, 'out', 'Customer ' + c.id + ': ' + money(sum) + '.', 'hit');
      });
      f.set('listed', seen.size); f.set('total', money(total)); f.set('totalNum', total);
      f.plan('SELECT c.id, COALESCE(SUM(o.cents), 0)\nFROM customers c\n' + (s.type === 'inner' ? 'JOIN' : 'LEFT JOIN') + ' orders o ON o.customer_id = c.id' + (s.filter === 'on' ? " AND o.status = 'paid'" : '') + (s.filter === 'where' ? "\nWHERE o.status = 'paid'" : '') + '\nGROUP BY c.id;');
      f.bars([['Report $', total / 100, 'dd-bar-now'], ['Truth $', TRUTH_J / 100, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.listed < 5, (s, r) => (5 - r.totals.listed) + ' customers are missing. ' + (s.type === 'inner' ? 'An inner join drops rows with no match.' : 'A WHERE condition on the right-hand table removes the NULL rows a left join added. Move the condition into ON.')],
      [(s, r) => r.totals.totalNum > TRUTH_J, 'Customer 2\'s revenue is counted twice: a duplicate key on one side of a join multiplies the matching rows on the other.']
    ],
    missions: [
      { id: 'all', text: 'All <b>5 customers</b> and the right total', test: (s, r) => r.totals.listed === 5 && r.totals.totalNum === TRUTH_J },
      { id: 'where', text: 'See a <b>WHERE</b> undo a left join', test: s => s.type === 'left' && s.filter === 'where' },
      { id: 'fan', text: 'See a duplicate <b>inflate</b> the total', test: (s, r) => r.totals.totalNum > TRUTH_J }
    ]
  });

  // ---------- 2. Window functions: latest row per key ----------
  const WEV = [['101', 'created', '09:00', 1], ['101', 'paid', '09:05', 2], ['102', 'created', '09:01', 3], ['102', 'paid', '09:10', 4], ['102', 'refunded', '09:10', 5], ['103', 'created', '09:02', 6], ['104', 'created', '09:03', 7], ['104', 'paid', '09:20', 8]];
  function wLayout(s) {
    const parts = s.part === 'none' ? [['all', WEV]] : ['101', '102', '103', '104'].map(o => [o, WEV.filter(e => e[0] === o)]);
    return { groups: [{ k: 'g', name: s.part === 'none' ? 'One window over all rows' : 'PARTITION BY order_id', files: parts.map(([p, evs]) => ({
      k: 'p' + p, name: p === 'all' ? 'all events' : 'order ' + p, info: '<p>' + evs.length + ' events.</p>',
      chunks: evs.slice().reverse().map(e => ({ k: 'e' + e[3], label: e[0] + ' · ' + e[1] + ' · ' + e[2], col: +e[0] - 101, size: 1, info: '<p>Event id ' + e[3] + ' at ' + e[2] + '.</p>' }))
    })) }] };
  }
  D.labs.push({
    id: 'windowfn', kind: 'files', kicker: 'Window functions', title: 'Keep the latest status of each order',
    brief: 'Eight status events for four orders. Order 102 has two events at exactly <b>09:10</b>; the later one (event id 5, refunded) is the true latest. The result should be <b>4 rows</b>, one per order, the same every time it runs.',
    unitHeight: 0.38, rebuildOn: ['part'],
    inputs: [
      { key: 'fn', type: 'seg', label: 'Number rows with', options: [['row_number', '<code>ROW_NUMBER()</code>'], ['rank', '<code>RANK()</code>']] },
      { key: 'part', type: 'seg', label: 'Window', options: [['none', '<code>OVER (ORDER BY ts DESC)</code>'], ['order', '<code>OVER (PARTITION BY order_id ORDER BY ts DESC …)</code>']] },
      { key: 'tie', type: 'toggle', label: 'Add a tie-breaker: <code>ORDER BY ts DESC, event_id DESC</code>' }
    ],
    defaults: { fn: 'row_number', part: 'none', tie: false },
    layout: wLayout,
    stats: [['rows', 'Rows returned', 'should be 4'], ['stable', 'Same result every run?'], ['right', 'Orders with the true latest']],
    headline: 'rows',
    read(s, L, f) {
      let rows = 0, stable = true, right = 0;
      L.groups[0].files.forEach(file => {
        const evs = file.chunks.map(c => WEV[+c.k.slice(1) - 1]).sort((a, b) => b[2].localeCompare(a[2]) || (s.tie ? b[3] - a[3] : 0));
        const top = evs[0], tied = evs.filter(e => e[2] === top[2] && (!s.tie || e[3] === top[3]));
        if (tied.length > 1) {
          if (s.fn === 'rank') { rows += tied.length; f.mark(tied.map(e => 'e' + e[3]), 'bad', 'Two events tie at ' + top[2] + ': RANK() gives both rank 1, so order ' + top[0] + ' appears twice.'); }
          else { rows++; stable = false; f.mark(tied.map(e => 'e' + e[3]), 'bad', 'Two events tie at ' + top[2] + ': ROW_NUMBER() picks one of them arbitrarily. Run it again and you may get "paid" instead of "refunded".'); }
        } else {
          rows++; if (s.part !== 'none' && top[3] === Math.max(...WEV.filter(e => e[0] === top[0] && e[2] === top[2]).map(e => e[3]))) right++;
          f.read('e' + top[3], (s.part === 'none' ? 'Over all rows, rank 1 is a single event: ' : 'Order ' + top[0] + ': rank 1 is ') + top[1] + ' at ' + top[2] + '.', 'hit');
        }
        evs.slice(tied.length).forEach(e => f.skip('e' + e[3], 'Event ' + e[3] + ' has a lower rank: filtered out.'));
      });
      if (s.part === 'none') f.note('Without PARTITION BY, the window spans the whole table: only the single latest event overall survives.', 'pall');
      f.set('rows', rows); f.set('stable', stable ? 'yes' : 'no'); f.set('stableOk', stable ? 1 : 0); f.set('right', right + ' of 4');
      f.plan('SELECT * FROM (\n  SELECT e.*, ' + s.fn.toUpperCase() + '() OVER (' + (s.part === 'order' ? 'PARTITION BY order_id ' : '') + 'ORDER BY ts DESC' + (s.tie ? ', event_id DESC' : '') + ') AS rn\n  FROM order_events e) t\nWHERE rn = 1;');
      f.bars([['Rows', rows, 'dd-bar-now'], ['Orders', 4, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.rows < 4, 'Only one row came back: without PARTITION BY order_id, "latest" means latest in the whole table, not per order.'],
      [(s, r) => r.totals.rows > 4, 'Order 102 appears twice: RANK() gives tied rows the same rank. Use ROW_NUMBER() with a tie-breaker.'],
      [(s, r) => r.totals.rows === 4 && !r.totals.stableOk, 'The result can change between runs: ROW_NUMBER() breaks the 09:10 tie arbitrarily. Add a unique column to ORDER BY.']
    ],
    missions: [
      { id: 'right', text: '<b>4 rows</b>, the true latest, every run', test: (s, r) => r.totals.rows === 4 && r.totals.stableOk && s.part === 'order' },
      { id: 'tie', text: 'See a <b>tie</b> make the result unstable', test: (s, r) => !r.totals.stableOk },
      { id: 'rank', text: 'See <b>RANK()</b> return duplicates', test: (s, r) => r.totals.rows > 4 }
    ]
  });

  // ---------- 3. Recursive queries ----------
  const EDGES = [[1, 2], [1, 3], [2, 4], [3, 4], [3, 5], [4, 6]];
  D.labs.push({
    id: 'recursive', kind: 'dag', kicker: 'Recursive CTEs', title: 'Find everything that depends on table 1',
    brief: 'Six tables with lineage edges (1 feeds 2 and 3, both feed 4, and so on). A recursive query walks from table 1 to everything downstream. The answer is <b>6 distinct tables</b>. Table 4 is reachable along two paths.',
    probeTag: 'Walker', rebuildOn: [],
    tasks: () => [1, 2, 3, 4, 5, 6].map(n => ({ k: 'n' + n, name: 'table ' + n, deps: EDGES.filter(e => e[1] === n).map(e => 'n' + e[0]), desc: 'Feeds: ' + (EDGES.filter(e => e[0] === n).map(e => e[1]).join(', ') || 'nothing') + '.' })),
    inputs: [
      { key: 'u', type: 'seg', label: 'Combine steps with', options: [['all', '<code>UNION ALL</code>'], ['union', '<code>UNION</code>']] },
      { key: 'cycle', type: 'toggle', label: 'A bad edge makes table 6 feed table 1 (a cycle)' },
      { key: 'limit', type: 'toggle', label: 'Stop at depth 10' }
    ],
    defaults: { u: 'all', cycle: false, limit: false },
    stats: [['rows', 'Rows returned'], ['distinct', 'Distinct tables', 'should be 6'], ['ends', 'Query finishes?']],
    headline: 'rows',
    run(s, f) {
      const edges = EDGES.concat(s.cycle ? [[6, 1]] : []);
      let frontier = [1], rows = [1], depth = 0; const seen = new Set([1]);
      f.go('n1', 'Anchor: start with table 1.', 'hit');
      let ends = true;
      while (frontier.length) {
        depth++;
        if (depth > (s.limit ? 10 : 40)) { ends = !!s.limit; break; }
        let next = [];
        frontier.forEach(n => edges.filter(e => e[0] === n).forEach(e => next.push(e[1])));
        if (s.u === 'union') next = next.filter((n, i) => (s.limit || !seen.has(n)) && next.indexOf(n) === i);  // with a depth column, rows only repeat within one step
        next.forEach(n => seen.add(n));
        rows = rows.concat(next);
        if (next.length && depth <= 4) f.mark(next.map(n => 'n' + n), next.some((n, i) => next.indexOf(n) !== i || rows.indexOf(n) < rows.length - next.length) ? 'bad' : 'hit', 'Step ' + depth + ': ' + next.map(n => 'table ' + n).join(', ') + (s.u === 'all' && new Set(next).size < next.length ? ' (table ' + next.find((n, i) => next.indexOf(n) !== i) + ' twice: two paths reach it)' : '') + '.');
        frontier = next;
      }
      if (!ends) f.note('The cycle 1 → … → 6 → 1 never ends with UNION ALL: the database runs until it hits a resource limit or you cancel it.', 'n6');
      else if (s.cycle && s.u === 'all') f.note('The depth limit stops the loop after 10 steps, but the result is full of repeats.', 'n6');
      else if (s.cycle && s.limit) f.note('Rows now carry a depth, so (table 1, depth 4) is not equal to (table 1, depth 0): UNION cannot drop it, and the walk loops until the depth limit.', 'n1');
      else if (s.cycle) f.note('UNION drops rows already found, so the walk stops when it comes back to table 1.', 'n1');
      f.set('rows', ends ? rows.length : '∞'); f.set('rowsNum', ends ? rows.length : 999); f.set('distinct', seen.size); f.set('ends', ends ? 'yes' : 'no');
      f.plan('WITH RECURSIVE down(t' + (s.limit ? ', depth' : '') + ') AS (\n  SELECT 1' + (s.limit ? ', 0' : '') + '\n  ' + (s.u === 'all' ? 'UNION ALL' : 'UNION') + '\n  SELECT e.dst' + (s.limit ? ', d.depth + 1' : '') + ' FROM edges e JOIN down d ON e.src = d.t' + (s.limit ? '\n  WHERE d.depth < 10' : '') + ')\nSELECT * FROM down;' + (s.limit && s.u === 'union' ? '\n-- note: with a depth column, UNION sees every row as new' : ''));
      f.bars([['Rows', ends ? rows.length : 60, 'dd-bar-now'], ['Distinct', seen.size, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.ends === 'no', 'The query never finishes: UNION ALL keeps walking round the cycle. Use UNION, a visited-path check, or a depth limit.'],
      [(s, r) => r.totals.ends === 'yes' && r.totals.rowsNum > 6, (s, r) => r.totals.rowsNum + ' rows for 6 tables: ' + (s.u === 'all' ? 'UNION ALL repeats every table reached by more than one path, and everything after it.' : 'the depth column makes every repeat look new, so UNION cannot remove it.')]
    ],
    missions: [
      { id: 'clean', text: 'Exactly <b>6 rows</b>, even with the cycle', test: (s, r) => s.cycle && r.totals.rowsNum === 6 },
      { id: 'loop', text: 'See a cycle make the query <b>run forever</b>', test: (s, r) => r.totals.ends === 'no' },
      { id: 'diamond', text: 'See the diamond produce <b>duplicates</b>', test: (s, r) => !s.cycle && r.totals.rowsNum > 6 }
    ]
  });

  // ---------- 4. Views and materialization ----------
  const COST = { A: 4, B: 6, C: 1 };
  D.labs.push({
    id: 'views', kind: 'dag', kicker: 'Views', title: 'Make a dashboard fast without serving old numbers',
    brief: 'A dashboard reads view C, built on view B, built on view A. Plain views recompute everything on every query: A 4 s, B 6 s, C 1 s. The dashboard runs <b>20 queries an hour</b>. Aim for queries under <b>2 s</b> and data as fresh as the business needs.',
    probeTag: 'Query', rebuildOn: ['mat'],
    tasks: s => [
      { k: 'A', name: 'A: clean orders', mins: 4, desc: '4 s to compute.', color: s.mat === 'none' ? 0x4f97a6 : 0x4f97a6 },
      { k: 'B', name: 'B: join + aggregate', deps: ['A'], mins: 6, desc: '6 s to compute.', color: ['B', 'C', 'inc'].includes(s.mat) && s.mat === 'B' ? 0xc98b5e : 0x4f97a6 },
      { k: 'C', name: 'C: dashboard shape', deps: ['B'], mins: 1, desc: '1 s to compute.', color: ['C', 'inc'].includes(s.mat) ? 0xc98b5e : 0x4f97a6 },
      { k: 'dash', name: 'Dashboard', deps: ['C'], desc: '20 queries an hour.', color: 0x5f86c6 }],
    inputs: [
      { key: 'mat', type: 'seg', label: 'Materialize', options: [['none', 'Nothing (all plain views)'], ['B', 'B as a table, rebuilt hourly'], ['C', 'C as a table, rebuilt hourly'], ['inc', 'C as an incrementally refreshed view (every minute)']] },
      { key: 'fresh', type: 'toggle', label: 'The business needs data no older than 5 minutes' }
    ],
    defaults: { mat: 'none', fresh: false },
    stats: [['q', 'Each dashboard query'], ['load', 'Compute per hour', 'seconds'], ['age', 'Oldest data shown']],
    headline: 'q',
    run(s, f) {
      let q, refresh, age;
      if (s.mat === 'none') { q = 11; refresh = 0; age = 0; f.mark(['A', 'B', 'C'], 'scan', 'Every query recomputes A, B and C: 4 + 6 + 1 = 11 s.'); }
      else if (s.mat === 'B') { q = 1; refresh = 10; age = 60; f.mark(['A', 'B'], 'hit', 'Hourly job: rebuild B from A (10 s).'); f.go('C', 'Queries compute only C on top of the stored B: 1 s.', 'scan'); }
      else if (s.mat === 'C') { q = 0.1; refresh = 11; age = 60; f.mark(['A', 'B', 'C'], 'hit', 'Hourly job rebuilds C (11 s). Queries read the stored table: 0.1 s.'); }
      else { q = 0.1; refresh = 30; age = 1; f.mark(['A', 'B', 'C'], 'hit', 'The engine applies only changed rows every minute (about 0.5 s each). Queries read the stored result: 0.1 s.'); }
      f.go('dash', '20 queries × ' + q + ' s' + (refresh ? ' + refresh ' + refresh + ' s' : '') + ' per hour.', q > 2 ? 'bad' : 'hit');
      const load = Math.round((20 * q + refresh) * 10) / 10;
      f.set('q', q + ' s'); f.set('qNum', q); f.set('load', load); f.set('age', age ? 'up to ' + age + ' min' : 'live'); f.set('ageNum', age);
      f.plan({ none: 'CREATE VIEW c AS SELECT … FROM b;  -- recomputed per query', B: "CREATE TABLE b AS SELECT … FROM a;  -- rebuilt hourly\nCREATE VIEW c AS SELECT … FROM b;", C: 'CREATE TABLE c AS SELECT … ;  -- rebuilt hourly', inc: "CREATE DYNAMIC TABLE c TARGET_LAG = '1 minute' AS SELECT …;\n-- or an incrementally maintained materialized view" }[s.mat]);
      f.bars([['Query s', q, 'dd-bar-now'], ['Target s', 2, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.qNum > 2, 'Every dashboard tile waits 11 s while three stacked views are recomputed from scratch, 20 times an hour.'],
      [(s, r) => s.fresh && r.totals.ageNum > 5, 'The dashboard can show numbers up to an hour old, but the business needs 5 minutes. A table rebuilt hourly is fast and stale.']
    ],
    missions: [
      { id: 'fresh', text: 'Fast <b>and</b> at most 5 minutes old', test: (s, r) => s.fresh && r.totals.qNum <= 2 && r.totals.ageNum <= 5 },
      { id: 'cheap', text: 'Lowest compute per hour when hourly data is fine', test: (s, r) => !s.fresh && s.mat === 'C' },
      { id: 'slow', text: 'See stacked views <b>recompute</b> on every query', test: s => s.mat === 'none' }
    ]
  });

  // ---------- 5. SQL anti-patterns ----------
  const ORD = [1, 2, 3, 4, 5, 6].map(i => ({ k: 'o' + i, id: 900 + i, refunded: i === 2 || i === 5 }));
  D.labs.push({
    id: 'antipatterns', kind: 'flow', kicker: 'Anti-patterns', title: 'Fix a report that returns nothing, slowly',
    brief: 'The report lists yesterday\'s orders that were <b>not refunded</b>: 6 orders yesterday, 2 refunded, so <b>4 rows</b>. The orders table has 1,000 pages and an index on <code>created_at</code>. The refunds table contains one row with a <b>NULL</b> order_id.',
    queueName: 'Yesterday\'s orders', probeTag: 'Row', speed: 560,
    records: ORD.map(o => ({ k: o.k, label: 'order ' + o.id, fields: { id: o.id, refunded: o.refunded ? 'yes' : 'no', columns: 30 }, color: o.refunded ? 0xd9a77a : 0xe9c9a4 })),
    stations: [{ k: 'scan', name: 'Find yesterday', desc: 'Index range or full scan.' }, { k: 'anti', name: 'Exclude refunds', color: 0x5f86c6 }],
    sinks: [{ k: 'out', name: 'Report rows' }, { k: 'drop', name: 'Excluded', color: 0xb5674a }],
    inputs: [
      { key: 'range', type: 'toggle', label: "Filter with a range: <code>created_at >= '2026-12-19' AND created_at < '2026-12-20'</code> (not <code>DATE(created_at) = …</code>)" },
      { key: 'exists', type: 'toggle', label: 'Use <code>NOT EXISTS</code> instead of <code>NOT IN (SELECT order_id FROM refunds)</code>' },
      { key: 'cols', type: 'toggle', label: 'Select the 3 needed columns instead of <code>SELECT *</code>' }
    ],
    defaults: { range: false, exists: false, cols: false },
    stats: [['rows', 'Rows returned', 'should be 4'], ['pages', 'Pages read'], ['kb', 'Data sent', 'KB']],
    headline: 'rows',
    process(s, f) {
      let rows = 0;
      f.note(s.range ? 'The range on created_at uses the index: 12 pages read.' : 'DATE(created_at) wraps the indexed column in a function, so the index cannot be used: all 1,000 pages are scanned.', 'scan');
      ORD.forEach(o => {
        f.go(o.k, 'scan', 'Order ' + o.id + ' was placed yesterday.');
        if (o.refunded) { f.go(o.k, 'anti', 'Order ' + o.id + ' was refunded.'); f.go(o.k, 'drop', 'Excluded.', 'hit'); return; }
        if (!s.exists) { f.go(o.k, 'anti', 'NOT IN compares ' + o.id + ' with every refund order_id, including NULL. "' + o.id + ' <> NULL" is unknown, so NOT IN is never true.'); f.go(o.k, 'drop', 'Wrongly excluded.', 'bad'); return; }
        rows++; f.go(o.k, 'anti', 'NOT EXISTS finds no refund for ' + o.id + '.'); f.go(o.k, 'out', 'In the report.', 'hit');
      });
      const pages = s.range ? 12 : 1000, kb = rows * (s.cols ? 0.1 : 2);
      f.set('rows', rows); f.set('pages', pages); f.set('kb', Math.round(kb * 10) / 10);
      f.plan('SELECT ' + (s.cols ? 'o.id, o.customer_id, o.cents' : '*') + '\nFROM orders o\nWHERE ' + (s.range ? "o.created_at >= '2026-12-19' AND o.created_at < '2026-12-20'" : "DATE(o.created_at) = '2026-12-19'") + '\n  AND ' + (s.exists ? 'NOT EXISTS (SELECT 1 FROM refunds r WHERE r.order_id = o.id)' : 'o.id NOT IN (SELECT order_id FROM refunds)') + ';');
      f.bars([['Pages read', pages, 'dd-bar-now'], ['Needed', 12, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.rows === 0, 'The report is empty: NOT IN with a subquery that contains a NULL returns no rows at all. Use NOT EXISTS.'],
      [(s, r) => r.totals.pages > 12, 'A function on the indexed column forces a scan of all 1,000 pages. Compare the raw column with a range.']
    ],
    missions: [
      { id: 'fixed', text: '<b>4 rows</b>, 12 pages, only needed columns', test: (s, r) => r.totals.rows === 4 && r.totals.pages === 12 && s.cols },
      { id: 'null', text: 'See <b>NOT IN</b> and a NULL empty the report', test: (s, r) => r.totals.rows === 0 },
      { id: 'scan', text: 'See a function on a column <b>disable the index</b>', test: (s, r) => r.totals.pages > 12 }
    ]
  });

  D.sql.push(
    { id: 'joins', challenge: 'Every customer with paid revenue in cents, zero when none. Keep the status filter in the ON clause. Order by id.', sql: "SELECT c.id, COALESCE(SUM(o.cents), 0) AS paid_cents\nFROM customers c\nLEFT JOIN orders o\n  ON o.customer_id = c.id AND o.status = 'paid'\nGROUP BY c.id\nORDER BY c.id;" },
    { id: 'windowfn', challenge: 'A running total of paid cents per customer, in day order (ties broken by id).', sql: "SELECT customer_id, id, day_no, cents,\n       SUM(cents) OVER (PARTITION BY customer_id ORDER BY day_no, id) AS running_cents\nFROM orders\nWHERE status = 'paid'\nORDER BY customer_id, day_no, id;" },
    { id: 'recursive', challenge: 'Walk the lineage edges from node 1 with a recursive CTE, using UNION so each node appears once.', sql: 'WITH RECURSIVE down(node) AS (\n  SELECT 1\n  UNION\n  SELECT e.dst FROM edges e JOIN down d ON e.src = d.node\n)\nSELECT node FROM down ORDER BY node;' },
    { id: 'views', challenge: 'Stack two named steps like views: paid orders, then revenue per day from them.', sql: "WITH paid AS (\n  SELECT * FROM orders WHERE status = 'paid'\n), daily AS (\n  SELECT day_no, SUM(cents) AS cents FROM paid GROUP BY day_no\n)\nSELECT * FROM daily ORDER BY day_no;" },
    { id: 'antipatterns', challenge: 'Customers with no orders, written with NOT EXISTS (safe with NULLs).', sql: 'SELECT c.id\nFROM customers c\nWHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)\nORDER BY c.id;' }
  );
})();
