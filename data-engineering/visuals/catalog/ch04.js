// Chapter 4 · Transformations and reliable loads: dioramas and SQL workshops.
(function () {
  'use strict';
  const D = window.DIORAMA = window.DIORAMA || {};
  D.labs = D.labs || []; D.sql = D.sql || [];
  const money = c => '$' + (c / 100).toFixed(2);

  // ---------- 1. ETL, ELT and layers ----------
  const ORD = [
    { k: 'a1', id: 1, cur: 'USD', cents: 1200 }, { k: 'a2', id: 2, cur: 'EUR', cents: 1000 }, { k: 'a3', id: 3, cur: 'USD', cents: 800 },
    { k: 'a4', id: 4, cur: 'EUR', cents: 2000 }, { k: 'a5', id: 5, cur: 'USD', cents: 500 }, { k: 'a6', id: 6, cur: 'GBP', cents: 1000 }
  ];
  const RATE = { USD: 1, EUR: 1.1, GBP: 1.25 };
  const TRUTH_ETL = ORD.reduce((a, o) => a + Math.round(o.cents * RATE[o.cur]), 0);
  D.labs.push({
    id: 'etl', kind: 'flow', kicker: 'ETL and ELT', title: 'Find a bug in last month\'s transform, then repair history',
    brief: 'Six orders in three currencies. The first version of the transform kept only USD rows, by mistake. You have fixed the code. The source system purges orders after 7 days, so the past can only be rebuilt from what <b>you</b> kept. Revenue should be <b>' + money(TRUTH_ETL) + '</b> in USD.',
    queueName: 'Source orders (purged after 7 days)', probeTag: 'Row',
    records: ORD.map(o => ({ k: o.k, label: 'Order ' + o.id + ' (' + o.cur + ')', color: o.cur === 'USD' ? 0xe9c9a4 : 0x9fc2e0, fields: { id: o.id, currency: o.cur, amount: (o.cents / 100).toFixed(2) } })),
    stations: s => s.pattern === 'etl'
      ? [{ k: 'ext', name: 'Extract' }, { k: 'tr', name: 'Transform in flight', desc: 'Runs before loading. Only its output is stored.', color: 0x2f6f8f }, { k: 'wh', name: 'Warehouse', desc: 'Holds transformed rows only.', color: 0xc98b5e }]
      : [{ k: 'ext', name: 'Extract + load' }, { k: 'br', name: 'Bronze (raw)', desc: 'Exactly what arrived, kept for years.', color: 0xc98b5e }, { k: 'si', name: 'Silver (clean)', desc: 'Typed, deduplicated, converted to USD.', color: 0x8c9aa8 }, { k: 'go', name: 'Gold (marts)', desc: 'Business tables built from silver.', color: 0xd4a84a }],
    sinks: [
      { k: 'rev', name: 'Revenue table', desc: 'What finance reads.' },
      { k: 'lost', name: 'Lost for good', desc: 'Rows dropped by the bug that cannot be rebuilt.', color: 0xb5674a },
      { k: 'drop', name: 'Dropped by the bug', desc: 'Rows the transform threw away.', color: 0xb9a88f }
    ],
    inputs: [
      { key: 'pattern', type: 'seg', label: 'Pipeline shape', options: [['etl', 'ETL: transform, then load the result'], ['elt', 'ELT: load raw, transform in layers']] },
      { key: 'fix', type: 'toggle', label: 'Deploy the fixed transform and rebuild last month' }
    ],
    defaults: { pattern: 'etl', fix: false },
    stats: [['rows', 'Orders in revenue'], ['rev', 'Revenue (USD)', 'should be ' + money(TRUTH_ETL)], ['lost', 'Orders lost for good']],
    headline: 'rev',
    process(s, f) {
      let cents = 0;
      ORD.forEach(o => {
        const keep = o.cur === 'USD' || (s.fix && s.pattern === 'elt');
        const usd = Math.round(o.cents * RATE[o.cur]);
        if (s.pattern === 'etl') {
          f.go(o.k, 'ext', 'Order ' + o.id + ' extracted last month.');
          f.go(o.k, 'tr', o.cur === 'USD' ? 'USD: kept.' : 'Old transform: ' + o.cur + ' is not USD, so the row is dropped.');
          if (!keep) {
            if (s.fix) { f.add('lost'); f.go(o.k, 'lost', 'The fixed code cannot help: the source purged order ' + o.id + ' and the warehouse never stored it.', 'bad'); }
            else f.go(o.k, 'drop', 'Order ' + o.id + ' (' + o.cur + ') dropped by the bug.', 'bad');
            return;
          }
          f.go(o.k, 'wh', 'Loaded.');
        } else {
          f.go(o.k, 'ext', 'Order ' + o.id + ' loaded as-is.');
          f.go(o.k, 'br', 'Raw copy kept in bronze.');
          f.go(o.k, 'si', s.fix ? 'Silver rebuilt from bronze with the fixed code: ' + o.cur + ' × ' + RATE[o.cur] + ' = ' + money(usd) + '.' : o.cur === 'USD' ? 'USD: kept.' : 'Old transform drops ' + o.cur + '.');
          if (!keep) { f.go(o.k, 'drop', 'Order ' + o.id + ' dropped from silver by the bug, but still safe in bronze.', 'bad'); return; }
          f.go(o.k, 'go', 'Summed into the revenue mart.');
        }
        cents += usd; f.add('rows'); f.set('rev', money(cents));
        f.go(o.k, 'rev', 'Order ' + o.id + ': ' + money(usd) + '.', 'hit');
      });
      f.set('revNum', cents);
      f.plan(s.pattern === 'etl' ? 'extract -> transform (python) -> load warehouse.revenue\n-- only transformed rows are stored'
        : 'load raw.orders            -- bronze, append only\nsilver.orders = SELECT ..., amount * rate AS usd\n               FROM raw.orders JOIN fx USING (currency)\ngold.revenue  = SELECT SUM(usd) FROM silver.orders' + (s.fix ? '\n-- rebuilt: dbt run --full-refresh' : ''));
      f.bars([['Revenue $', cents / 100, 'dd-bar-now'], ['Truth $', TRUTH_ETL / 100, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.lost > 0, (s, r) => 'The fix came too late: ' + r.totals.lost + ' orders were never stored and the source has purged them. Revenue for last month stays wrong forever. Keep the raw data.'],
      [(s, r) => r.totals.revNum !== TRUTH_ETL, 'The transform still drops every non-USD order. Revenue is ' + money(TRUTH_ETL - 2500) + ' short of ' + money(TRUTH_ETL) + '.']
    ],
    missions: [
      { id: 'repair', text: 'Repair last month: revenue <b>' + money(TRUTH_ETL) + '</b>', test: (s, r) => r.totals.revNum === TRUTH_ETL },
      { id: 'lost', text: 'See why a fix cannot bring back <b>data you never kept</b>', test: (s, r) => r.totals.lost > 0 },
      { id: 'bronze', text: 'Find the rows the bug dropped, <b>still safe in bronze</b>', test: s => s.pattern === 'elt' && !s.fix }
    ]
  });

  // ---------- 2. Idempotency, upserts and MERGE ----------
  const R1 = [{ k: 'p301', id: 301, cents: 1500 }, { k: 'p302', id: 302, cents: 900 }, { k: 'p304', id: 304, cents: 4000 }];
  const R2 = [{ k: 'q301', id: 301, cents: 1500 }, { k: 'q302', id: 302, cents: 1100, fixd: true }, { k: 'q303', id: 303, cents: 700 }];
  const TRUTH_R = 1500 + 1100 + 700;
  D.labs.push({
    id: 'replay', kind: 'flow', kicker: 'Idempotency', title: 'Re-run a crashed daily load without breaking the table',
    brief: 'The day 3 load wrote orders 301, 302 and 304, then crashed. Before the re-run, the source <b>corrected 302</b> to $11.00 and <b>deleted 304</b> (fraud). The re-run extracts 301, 302 and 303. Day 3 should end with <b>3 orders, ' + money(TRUTH_R) + '</b>.',
    queueName: 'Day 3 extracts', probeTag: 'Row',
    records: R1.map(r => ({ k: r.k, label: 'Run 1: order ' + r.id, fields: { id: r.id, amount: money(r.cents), run: 1 }, color: 0xe9c9a4 }))
      .concat(R2.map(r => ({ k: r.k, label: 'Run 2: order ' + r.id, fields: { id: r.id, amount: money(r.cents), run: 2 }, color: r.fixd ? 0x9fc2e0 : 0xd8c3a0 }))),
    stations: [
      { k: 'run1', name: 'Run 1 (crashed)', desc: 'Wrote three rows, then the job died.' },
      { k: 'run2', name: 'Run 2 (re-run)', desc: 'Extracts day 3 again from the source.' },
      { k: 'write', name: 'Write step', desc: 'Append, overwrite the day 3 partition, or MERGE by order id.', color: 0x2f6f8f }
    ],
    sinks: [
      { k: 'tbl', name: 'orders, day 3', desc: 'What reports read.' },
      { k: 'gone', name: 'Replaced or removed', desc: 'Rows the write step removed or replaced.', color: 0xb9a88f }
    ],
    inputs: [
      { key: 'write', type: 'seg', label: 'How the load writes', options: [['append', 'INSERT (append)'], ['overwrite', 'Overwrite the day 3 partition'], ['merge', 'MERGE by order id']] },
      { key: 'del', type: 'toggle', label: 'MERGE also deletes day 3 rows missing from the source' }
    ],
    defaults: { write: 'append', del: false },
    stats: [['rows', 'Rows for day 3', 'should be 3'], ['total', 'Day 3 revenue', 'should be ' + money(TRUTH_R)], ['dupes', 'Duplicate ids'], ['stale', 'Stale rows']],
    headline: 'rows',
    process(s, f) {
      const table = new Map(); const rows = [];
      R1.forEach(r => { f.go(r.k, 'run1', 'Run 1 extracts order ' + r.id + '.'); f.go(r.k, 'write', 'Run 1 writes order ' + r.id + '.'); rows.push(r); table.set(r.id, r); f.go(r.k, 'tbl', 'Order ' + r.id + ' written, ' + money(r.cents) + '.', 'visit'); });
      f.note('Run 1 crashes before writing anything else. The scheduler retries the whole day.', 'run1');
      if (s.write === 'overwrite') {
        R1.forEach(r => f.go(r.k, 'gone', 'Overwrite: everything in partition day=3 is replaced, including order ' + r.id + '.', 'off'));
        rows.length = 0;
      }
      R2.forEach(r => {
        f.go(r.k, 'run2', 'Run 2 extracts order ' + r.id + (r.fixd ? ' with the corrected amount.' : '.'));
        f.go(r.k, 'write', s.write === 'merge' ? 'MERGE: ' + (table.has(r.id) ? 'id ' + r.id + ' exists, so UPDATE.' : 'id ' + r.id + ' is new, so INSERT.') : s.write === 'append' ? 'INSERT order ' + r.id + '.' : 'Insert into the fresh partition.');
        if (s.write === 'merge' && table.has(r.id)) { const old = rows.indexOf(table.get(r.id)); const oldK = table.get(r.id).k; rows.splice(old, 1); f.go(oldK, 'gone', 'Old version of order ' + r.id + ' replaced.', 'off'); }
        rows.push(r); table.set(r.id, r);
        f.go(r.k, 'tbl', 'Order ' + r.id + ', ' + money(r.cents) + '.', 'hit');
      });
      if (s.write === 'merge' && s.del) {
        const ids = new Set(R2.map(r => r.id));
        rows.slice().forEach(r => { if (!ids.has(r.id)) { rows.splice(rows.indexOf(r), 1); f.go(r.k, 'gone', 'WHEN NOT MATCHED BY SOURCE: order ' + r.id + ' no longer exists, so it is deleted.', 'ok'); } });
      }
      const seen = new Set(); let dupes = 0, stale = 0, total = 0;
      rows.forEach(r => { if (seen.has(r.id)) dupes++; seen.add(r.id); total += r.cents; if (r.id === 304 || (r.id === 302 && r.cents === 900)) stale++; });
      rows.forEach(r => { if (r.id === 304 || (r.id === 302 && r.cents === 900)) f.note('Order ' + r.id + ' (' + money(r.cents) + ') is still in the table, but the source no longer says so.', r.k); });
      f.set('rows', rows.length); f.set('total', money(total)); f.set('totalNum', total); f.set('dupes', dupes); f.set('stale', stale);
      f.plan({ append: "INSERT INTO orders SELECT * FROM extract;  -- not idempotent",
        overwrite: "BEGIN;\nDELETE FROM orders WHERE day = 3;\nINSERT INTO orders SELECT * FROM extract;\nCOMMIT;  -- or INSERT OVERWRITE PARTITION (day = 3)",
        merge: "MERGE INTO orders t USING extract s ON t.id = s.id\n  WHEN MATCHED THEN UPDATE SET cents = s.cents\n  WHEN NOT MATCHED THEN INSERT ..." + (s.del ? "\n  WHEN NOT MATCHED BY SOURCE AND t.day = 3 THEN DELETE" : '') }[s.write]);
      f.bars([['Day 3 $', total / 100, 'dd-bar-now'], ['Source $', TRUTH_R / 100, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.dupes > 0, (s, r) => 'Appending on a re-run doubled orders: ' + r.totals.rows + ' rows and ' + r.totals.total + ' instead of 3 rows and ' + money(TRUTH_R) + '. A load must give the same result however many times it runs.'],
      [(s, r) => r.totals.stale > 0, 'MERGE fixed 302 and added 303, but order 304 was deleted in the source and is still here, worth $40.00. Delete keys the source no longer has, or overwrite the partition.']
    ],
    missions: [
      { id: 'right', text: 'End with <b>3 orders, ' + money(TRUTH_R) + '</b>', test: (s, r) => r.totals.rows === 3 && r.totals.totalNum === TRUTH_R },
      { id: 'merge', text: 'Make <b>MERGE</b> correct too', test: (s, r) => s.write === 'merge' && r.totals.totalNum === TRUTH_R },
      { id: 'dup', text: 'See what <b>append</b> does on a re-run', test: s => s.write === 'append' }
    ]
  });

  // ---------- 3. Quality gates and quarantine ----------
  const QROWS = [
    { k: 'g1', id: 501, cust: 1, cents: 1200 }, { k: 'g2', id: 502, cust: 2, cents: 800 }, { k: 'g3', id: 503, cust: 3, cents: 450 },
    { k: 'g4', id: 503, cust: 3, cents: 450, bad: 'duplicate id 503' }, { k: 'g5', id: 505, cust: 77, cents: 990, bad: 'customer 77 does not exist' },
    { k: 'g6', id: 506, cust: 1, cents: 300 }, { k: 'g7', id: 507, cust: 4, cents: 2100 }, { k: 'g8', id: 508, cust: 2, cents: 640 }
  ];
  D.labs.push({
    id: 'quality', kind: 'flow', kicker: 'Data quality', title: 'Publish only data you can trust',
    brief: 'A normal day brings about 20 orders. Today the upstream export broke and only <b>8 arrived</b>, two of them bad. Later the team can ask upstream to <b>re-send the full day</b>. Decide which checks run and what happens when one fails.',
    queueName: 'Today\'s batch', probeTag: 'Row',
    records: s => QROWS.map(r => ({ k: r.k, label: 'Order ' + r.id, fields: { id: r.id, customer_id: r.cust, amount: money(r.cents) }, color: r.bad ? 0xd9a77a : 0xe9c9a4, note: r.bad ? 'Breaks a rule: ' + r.bad + '.' : '' }))
      .concat(s.resend ? [{ k: 'more', label: '12 more orders (re-sent)', fields: { rows: 12, state: 'all valid' }, color: 0x9fc2e0 }] : []),
    stations: [
      { k: 'row', name: 'Row checks', desc: 'not_null, unique id, accepted values, customer exists.' },
      { k: 'batch', name: 'Batch checks', desc: 'Row count against the last 28 days, freshness, sum of amounts.', color: 0x2f6f8f },
      { k: 'gate', name: 'Publish gate', desc: 'Swaps the new data in only when checks pass.', color: 0xc98b5e }
    ],
    sinks: [
      { k: 'pub', name: 'Published table', desc: 'What dashboards read.' },
      { k: 'quar', name: 'Quarantine', desc: 'Bad rows with the failed check.', color: 0xb5674a },
      { k: 'held', name: 'Held back', desc: 'Rows not published today; yesterday\'s data stays.', color: 0xb9a88f }
    ],
    inputs: [
      { key: 'checks', type: 'seg', label: 'Checks', options: [['none', 'None'], ['row', 'Row checks'], ['both', 'Row + batch checks']] },
      { key: 'action', type: 'seg', label: 'When a row fails', options: [['block', 'Block the whole batch'], ['quar', 'Quarantine that row']] },
      { key: 'resend', type: 'toggle', label: 'Upstream re-sends the full day (20 orders)' }
    ],
    defaults: { checks: 'none', action: 'block', resend: false },
    stats: [['pub', 'Rows published'], ['badPub', 'Bad rows published'], ['quar', 'Quarantined'], ['held', 'Good rows held back']],
    headline: 'badPub',
    process(s, f) {
      const n = s.resend ? 20 : 8;
      const rowFail = s.checks !== 'none' && s.action === 'block';
      const volFail = s.checks === 'both' && n < 14;
      let pubN = 0;
      const recs = QROWS.slice(); if (s.resend) recs.push({ k: 'more', id: 'x', n: 12 });
      recs.forEach(r => {
        const cnt = r.n || 1;
        if (s.checks !== 'none') f.go(r.k, 'row', r.bad ? 'Row check fails: ' + r.bad + '.' : r.n ? '12 rows pass the row checks.' : 'Order ' + r.id + ' passes.', r.bad ? 'bad' : null);
        if (r.bad && s.checks !== 'none' && s.action === 'quar') { f.add('quar'); f.go(r.k, 'quar', 'Quarantined: ' + r.bad + '. The rest of the batch carries on.', 'hit'); return; }
        if (s.checks === 'both') f.go(r.k, 'batch', 'Batch has ' + n + ' rows; the usual is about 20. ' + (volFail ? 'Volume check fails.' : 'Volume check passes.'), volFail ? 'bad' : null);
        if (rowFail || volFail) { if (!r.bad) f.add('held', cnt); f.go(r.k, 'held', volFail ? 'Held: today\'s batch is incomplete, so yesterday\'s table stays and an alert fires.' : 'Held: another row failed, and the whole batch is blocked.', volFail ? 'ok' : 'off'); return; }
        f.go(r.k, 'gate', 'Passes the gate.');
        f.add('pub', cnt); pubN += cnt; if (r.bad) f.add('badPub');
        f.go(r.k, 'pub', r.bad ? 'Published with a problem: ' + r.bad + '.' : 'Published.', r.bad ? 'bad' : 'hit');
      });
      f.set('partial', !volFail && n < 14 && pubN > 0 ? 1 : 0);
      f.plan('tests:\n' + (s.checks === 'none' ? '  (none)' : '  - unique(id)\n  - not_null(id, customer_id, amount)\n  - relationships(customer_id -> customers.id)' + (s.checks === 'both' ? '\n  - row_count between 0.7x and 1.5x of 28-day median\n  - freshness: max(loaded_at) < 2 hours old' : '')) + '\non failure: ' + (s.action === 'block' ? 'stop, publish nothing' : 'move row to quarantine, continue'));
    },
    warn: [
      [(s, r) => r.totals.badPub > 0, (s, r) => r.totals.badPub + ' bad rows reached the dashboard: a duplicate order counts twice, and an order with an unknown customer falls out of every region total.'],
      [(s, r) => r.totals.partial && r.totals.pub > 0, 'Only 8 of about 20 orders were published, and the dashboard shows them as a complete day. Revenue looks 60% down. Add a volume check that holds an incomplete batch.'],
      [(s, r) => r.totals.held > 0 && s.action === 'block' && s.resend, (s, r) => 'Two bad rows blocked ' + r.totals.held + ' good ones. For row-level problems, quarantine the rows and publish the rest.']
    ],
    missions: [
      { id: 'full', text: 'Publish the <b>18 good orders</b> of the re-sent day', test: (s, r) => r.totals.pub === 18 && r.totals.badPub === 0 },
      { id: 'hold', text: 'Hold back the <b>incomplete batch</b> with an alert', test: (s, r) => !s.resend && s.checks === 'both' && r.totals.pub === 0 },
      { id: 'block', text: 'See two bad rows <b>block</b> eighteen good ones', test: s => s.resend && s.checks !== 'none' && s.action === 'block' }
    ]
  });

  // ---------- 4. dbt-style modelling and tests ----------
  const SRC = [
    { k: 'o1', what: 'order 101, customer 1', cents: 1299 }, { k: 'o2', what: 'order 103, customer 1', cents: 2100 },
    { k: 'o3', what: 'order 104, customer 3', cents: 1299 }, { k: 'o4', what: 'order 106, customer 2', cents: 475 },
    { k: 'cdup', what: 'customer 1 (second row, after an address change)', cust: true }
  ];
  const TRUTH_D = 1299 + 2100 + 1299 + 475;
  D.labs.push({
    id: 'dbt', kind: 'flow', kicker: 'dbt models', title: 'Build revenue models that test themselves',
    brief: 'Models are SELECT statements that build on each other: <code>stg_orders</code> and <code>stg_customers</code> feed <code>fct_orders</code>, which feeds <code>revenue_by_region</code>. The CRM sent <b>customer 1 twice</b>. Paid revenue is <b>' + money(TRUTH_D) + '</b>. The dashboard queries the mart 40 times a day.',
    queueName: 'Sources', probeTag: 'Row',
    records: SRC.map(r => ({ k: r.k, label: r.cust ? 'Customer 1, duplicate' : r.what, fields: r.cust ? { customer_id: 1, region: 'West', note: 'second row for the same id' } : { order: r.what, amount: money(r.cents) }, color: r.cust ? 0xd9a77a : 0xe9c9a4 })),
    stations: [
      { k: 'stg', name: 'staging models', desc: 'stg_orders and stg_customers: rename, cast and (optionally) deduplicate source tables. One staging model per source table.' },
      { k: 'fct', name: 'fct_orders', desc: 'Joins orders to customers. One row per order, if customers has one row per id.', color: 0x2f6f8f },
      { k: 'test', name: 'tests', desc: 'unique and not_null on fct_orders.order_id.', color: 0x7fae6b },
      { k: 'mart', name: 'revenue_by_region', desc: 'The mart the dashboard reads.', color: 0xd4a84a }
    ],
    sinks: [
      { k: 'dash', name: 'Dashboard', desc: 'Revenue by region.' },
      { k: 'stop', name: 'Build stopped', desc: 'A failed test stops models that depend on it.', color: 0xb5674a }
    ],
    inputs: [
      { key: 'dedupe', type: 'toggle', label: '<code>stg_customers</code> keeps one row per customer (latest)' },
      { key: 'tests', type: 'toggle', label: 'Run unique + not_null tests on <code>fct_orders</code>' },
      { key: 'mat', type: 'seg', label: 'Materialize fct_orders as', options: [['view', 'view'], ['table', 'table'], ['incremental', 'incremental']] }
    ],
    defaults: { dedupe: false, tests: false, mat: 'view' },
    stats: [['rev', 'Revenue on dashboard', 'truth ' + money(TRUTH_D)], ['fan', 'Extra rows from the join'], ['scan', 'Rows scanned per day']],
    headline: 'rev',
    process(s, f) {
      const fan = s.dedupe ? 0 : 2; // orders 101 and 103 belong to customer 1
      f.go('cdup', 'stg', s.dedupe ? 'stg_customers keeps only the latest row for customer 1.' : 'stg_customers keeps both rows for customer 1.', s.dedupe ? 'ok' : 'bad');
      if (s.dedupe) f.go('cdup', 'stop', 'The older copy of customer 1 is filtered out in staging (QUALIFY ROW_NUMBER() = 1).', 'off');
      let cents = 0;
      const failed = s.tests && fan > 0;
      SRC.filter(r => !r.cust).forEach(r => {
        f.go(r.k, 'stg', r.what + ' cleaned in stg_orders.');
        const twice = !s.dedupe && r.what.indexOf('customer 1') >= 0;
        f.go(r.k, 'fct', twice ? 'Joined to customer 1, which has two rows: this order becomes two rows.' : 'Joined: one row.', twice ? 'bad' : null);
        if (s.tests) f.go(r.k, 'test', twice ? 'unique(order_id) fails: order appears twice.' : 'Tests pass.', twice ? 'bad' : 'ok');
        if (failed) { f.go(r.k, 'stop', 'dbt build stops: revenue_by_region is not rebuilt, so the dashboard keeps yesterday\'s correct numbers.', 'ok'); return; }
        f.go(r.k, 'mart', 'Summed by region.');
        cents += r.cents * (twice ? 2 : 1);
        f.set('rev', money(cents));
        f.go(r.k, 'dash', 'Dashboard adds ' + money(r.cents * (twice ? 2 : 1)) + '.', twice ? 'bad' : 'hit');
      });
      f.set('fan', fan); f.set('revNum', failed ? TRUTH_D : cents); if (failed) f.set('rev', money(TRUTH_D) + ' (yesterday)');
      f.set('scan', { view: '40 × 5 million', table: '5 million', incremental: '20 thousand' }[s.mat]);
      f.set('stopped', failed ? 1 : 0);
      f.plan('-- models/marts/fct_orders.sql\n{{ config(materialized=\'' + s.mat + '\'' + (s.mat === 'incremental' ? ", unique_key='order_id'" : '') + ') }}\nSELECT o.order_id, o.cents, c.region\nFROM {{ ref(\'stg_orders\') }} o\nJOIN {{ ref(\'stg_customers\') }} c USING (customer_id)' + (s.mat === 'incremental' ? "\n{% if is_incremental() %}\nWHERE o.updated_at > (SELECT MAX(updated_at) FROM {{ this }})\n{% endif %}" : '') + (s.tests ? '\n\n# models/marts/schema.yml\n- name: order_id\n  tests: [unique, not_null]' : ''));
      f.bars([['Dashboard $', (failed ? TRUTH_D : cents) / 100, 'dd-bar-now'], ['Truth $', TRUTH_D / 100, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.revNum !== TRUTH_D, (s, r) => 'The join fanned out: customer 1 has two rows, so two orders were counted twice and the dashboard shows ' + money(r.totals.revNum) + '. Nothing failed. Deduplicate in staging, and test that order_id is unique.'],
      [(s, r) => r.totals.stopped, 'The unique test caught the fan-out and stopped the build. The dashboard is safe but stale. Fix the cause: one row per customer in stg_customers.'],
      [s => s.mat === 'view', 'fct_orders is a view, so all 40 dashboard queries re-run the join over 5 million rows. Materialize it as a table or incremental model.']
    ],
    missions: [
      { id: 'right', text: 'Show <b>' + money(TRUTH_D) + '</b> from a fresh, cheap build', test: (s, r) => r.totals.revNum === TRUTH_D && !r.totals.stopped && s.mat !== 'view' },
      { id: 'caught', text: 'Let a <b>test</b> catch the fan-out', test: (s, r) => r.totals.stopped === 1 },
      { id: 'incr', text: 'Find the materialization that scans <b>20 thousand</b> rows a day', test: s => s.mat === 'incremental' }
    ]
  });

  D.sql.push(
    { id: 'etl', challenge: 'Build the gold-layer metric: paid revenue per day in cents, ignoring unknown amounts. Order by day.', sql: "SELECT day_no, SUM(cents) AS revenue\nFROM orders\nWHERE status = 'paid' AND cents IS NOT NULL\nGROUP BY day_no\nORDER BY day_no;" },
    { id: 'replay', challenge: 'events holds one duplicate delivery. Keep the first arrival per event_id: return event_id and its smallest seq, ordered by event_id.', sql: 'SELECT event_id, MIN(seq) AS first_seq\nFROM events\nGROUP BY event_id\nORDER BY event_id;' },
    { id: 'quality', challenge: 'A relationships test: return the ids of orders whose customer does not exist in customers.', sql: 'SELECT o.id\nFROM orders o\nLEFT JOIN customers c ON c.id = o.customer_id\nWHERE c.id IS NULL\nORDER BY o.id;' },
    { id: 'dbt', challenge: 'A unique test: return any order_id that appears in lines more than once, with its count. (In dbt, a test passes when it returns no rows.)', sql: 'SELECT order_id, COUNT(*) AS n\nFROM lines\nGROUP BY order_id\nHAVING COUNT(*) > 1\nORDER BY order_id;' }
  );
})();
