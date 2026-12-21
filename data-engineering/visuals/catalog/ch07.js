// Chapter 7 · Lakes, warehouses and Big Data: dioramas and SQL workshops.
(function () {
  'use strict';
  const D = window.DIORAMA = window.DIORAMA || {};
  D.labs = D.labs || []; D.sql = D.sql || [];
  const r1 = x => Math.round(x * 10) / 10;

  // ---------- 1. Lakes, warehouses and lakehouses ----------
  const NEEDS = [
    { k: 'bi', label: 'Finance dashboard', need: 'Consistent tables and fast SQL', fields: { team: 'Finance', needs: 'ACID tables, fast SQL' } },
    { k: 'ml', label: 'ML training in Python', need: 'Open files that Spark and pandas can read', fields: { team: 'Data science', needs: 'Direct access to open files' } },
    { k: 'raw', label: 'Raw JSON and images', need: 'Keep any format, cheaply, for reprocessing', fields: { team: 'Platform', needs: 'Cheap storage for any format' } },
    { k: 'gdpr', label: 'Delete one customer', need: 'Row-level deletes across all history', fields: { team: 'Legal', needs: 'Reliable row-level deletes' } }
  ];
  const ARCH = {
    warehouse: { name: 'Cloud warehouse only', ok: { bi: 1, gdpr: 1 }, copies: 1, why: { ml: 'Data sits in the warehouse\'s own storage; the ML team must export copies or pay for warehouse compute to read it.', raw: 'Images and raw files do not fit in warehouse tables.' } },
    lake: { name: 'Data lake (plain files)', ok: { ml: 1, raw: 1 }, copies: 1, why: { bi: 'Plain Parquet folders have no transactions: the dashboard can read half-written loads.', gdpr: 'Deleting one customer means rewriting files by hand, with no atomic commit.' } },
    twotier: { name: 'Lake plus warehouse copy', ok: { bi: 1, ml: 1, raw: 1, gdpr: 1 }, copies: 2, why: {} },
    lakehouse: { name: 'Lakehouse (open table format)', ok: { bi: 1, ml: 1, raw: 1, gdpr: 1 }, copies: 1, why: {} }
  };
  D.labs.push({
    id: 'lakehouse', kind: 'flow', kicker: 'Architecture', title: 'One platform for four very different teams',
    brief: 'Four teams need the same company data in different ways. Pick the storage architecture and see whose needs are met, how many copies of the data you keep, and what breaks when a sync job fails.',
    queueName: 'Team requests', probeTag: 'Request', speed: 620, rebuildOn: ['arch'],
    records: NEEDS.map(n => ({ k: n.k, label: n.label, fields: n.fields, note: n.need })),
    stations: s => s.arch === 'twotier'
      ? [{ k: 'store', name: 'Object storage (lake)', desc: 'S3, ADLS or GCS: cheap, any format.', color: 0x7fae6b }, { k: 'eng', name: 'Warehouse copy', desc: 'A second copy loaded nightly for BI.', color: 0x5f86c6 }]
      : [{ k: 'store', name: s.arch === 'warehouse' ? 'Warehouse storage' : 'Object storage', desc: s.arch === 'warehouse' ? 'Managed, proprietary table storage.' : 'S3, ADLS or GCS: cheap, any format.', color: s.arch === 'warehouse' ? 0x5f86c6 : 0x7fae6b },
        { k: 'eng', name: s.arch === 'lakehouse' ? 'Iceberg / Delta tables' : s.arch === 'warehouse' ? 'Warehouse SQL engine' : 'Parquet folders', desc: s.arch === 'lakehouse' ? 'Transactions, deletes and time travel on open files; any engine can read them.' : '', color: 0x2f6f8f }],
    sinks: [{ k: 'met', name: 'Need met' }, { k: 'unmet', name: 'Not met', color: 0xb5674a }],
    inputs: [
      { key: 'arch', type: 'seg', label: 'Architecture', options: [['warehouse', 'Warehouse only'], ['lake', 'Data lake'], ['twotier', 'Lake + warehouse'], ['lakehouse', 'Lakehouse']] },
      { key: 'syncfail', type: 'toggle', label: 'Tonight\'s copy job from the lake to the warehouse fails' }
    ],
    defaults: { arch: 'lake', syncfail: false },
    stats: [['met', 'Needs met', 'there are 4'], ['copies', 'Copies of the data'], ['stale', 'Teams on stale data']],
    headline: 'met',
    process(s, f) {
      const a = ARCH[s.arch];
      f.set('copies', a.copies);
      NEEDS.forEach(n => {
        f.go(n.k, 'store', n.label + ': ' + n.need.toLowerCase() + '.');
        f.go(n.k, 'eng', 'Served by ' + a.name.toLowerCase() + '.');
        if (a.ok[n.k]) {
          if (s.arch === 'twotier' && s.syncfail && n.k === 'bi') { f.add('stale'); f.add('met'); f.go(n.k, 'met', 'The copy job failed, so the dashboard shows yesterday\'s numbers while the lake already has today\'s. Two copies, two truths.', 'bad'); return; }
          f.add('met'); f.go(n.k, 'met', n.label + ': met.', 'hit');
        } else f.go(n.k, 'unmet', n.label + ': not met. ' + a.why[n.k], 'bad');
      });
      f.plan({ warehouse: 'COPY INTO warehouse tables  -- only structured data', lake: 's3://lake/orders/day=…/part-*.parquet  -- files, no transactions', twotier: 's3://lake/… (raw)  →  nightly COPY  →  warehouse tables (BI)', lakehouse: "CREATE TABLE orders (…) USING iceberg  -- open files + metadata\n-- Spark, Trino, Snowflake, DuckDB all read the same table" }[s.arch]);
      f.bars([['Needs met', NEEDS.filter(n => a.ok[n.k]).length, 'dd-bar-now'], ['Copies', a.copies, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.met < 4, (s, r) => 'Only ' + r.totals.met + ' of 4 needs are met. ' + (s.arch === 'lake' ? 'A plain lake is cheap and open, but has no transactions or reliable deletes.' : 'A warehouse alone cannot hold raw files or serve ML tools directly.')],
      [(s, r) => r.totals.stale > 0, 'The copy job failed: the dashboard is a day behind the lake. A second copy means a second pipeline to keep in sync.']
    ],
    missions: [
      { id: 'all', text: 'Meet <b>all 4 needs</b> with <b>one copy</b> of the data', test: (s, r) => r.totals.met === 4 && r.totals.copies === 1 },
      { id: 'drift', text: 'See two copies <b>drift apart</b>', test: (s, r) => r.totals.stale > 0 },
      { id: 'lake', text: 'Find which needs a plain <b>lake</b> cannot meet', test: s => s.arch === 'lake' }
    ]
  });

  // ---------- 2. Big Data: HDFS blocks, replication and data locality ----------
  const NODES = 4, BLOCKS = 8;
  function holders(s, b) { return s.rf === '3' ? [b % NODES, (b + 1) % NODES, (b + 2) % NODES] : [b % NODES]; }
  function bdLayout(s) {
    const per = Array.from({ length: NODES }, () => []);
    for (let b = 0; b < BLOCKS; b++) holders(s, b).forEach((n, j) => per[n].push({ k: 'n' + n + 'b' + b, label: 'Block ' + (b + 1) + (j ? ' (replica)' : ''), col: b, size: 1, info: '<p>128 MB of the 1 GB log file' + (j ? '. A copy kept in case another node fails.' : '.') + '</p>' }));
    return { groups: [{ k: 'g', name: 'Cluster: 4 data nodes', files: per.map((chunks, n) => ({ k: 'node' + n, name: 'Node ' + (n + 1), info: '<p>' + chunks.length + ' blocks stored.' + (s.fail && n === 1 ? ' <b>This node has died.</b>' : '') + '</p>', chunks })) }], tags: [['node1', s.fail ? 'Node 2 (down)' : 'Node 2', 'leaf', 0.2]] };
  }
  D.labs.push({
    id: 'bigdata', kind: 'files', kicker: 'Big Data', title: 'Count errors in a log too big for one machine',
    brief: 'A 1 GB log file is split into <b>8 blocks of 128 MB</b> and spread over 4 nodes, the way HDFS does it (picture 1 PB and thousands of nodes). The job counts error lines. A disk reads 100 MB a second, and the network moves 100 MB a second.',
    unitHeight: 0.26, rebuildOn: ['rf'],
    inputs: [
      { key: 'rf', type: 'seg', label: 'Replication factor', options: [['1', '1 copy of each block'], ['3', '3 copies (HDFS default)']] },
      { key: 'compute', type: 'seg', label: 'Where the counting runs', options: [['central', 'Copy everything to one big server'], ['local', 'On the nodes that hold the blocks']] },
      { key: 'fail', type: 'toggle', label: 'Node 2 dies before the job starts' }
    ],
    defaults: { rf: '1', compute: 'central', fail: false },
    layout: bdLayout,
    stats: [['secs', 'Job time', 'seconds'], ['net', 'Data over the network', 'MB'], ['lost', 'Blocks lost']],
    headline: 'secs',
    read(s, L, f) {
      const load = Array(NODES).fill(0); let net = 0, lost = 0;
      if (s.fail) f.mark(['node1'], 'bad', 'Node 2 stops answering. Its blocks can only be read from replicas on other nodes.', 'node1');
      for (let b = 0; b < BLOCKS; b++) {
        const h = holders(s, b), live = h.filter(n => !(s.fail && n === 1));
        if (!live.length) { lost++; f.mark(['n' + h[0] + 'b' + b], 'bad', 'Block ' + (b + 1) + ' lived only on node 2. It is gone: the count will be wrong.'); continue; }
        const n = live[0], k = 'n' + n + 'b' + b;
        if (s.compute === 'local') { load[n] += 1.28; net += 0.01; f.read(k, 'A task on node ' + (n + 1) + ' counts errors in block ' + (b + 1) + (n !== h[0] ? ' using its replica' : '') + ' straight from local disk. Only the count (a few bytes) is sent back.', 'hit'); }
        else { net += 128; f.read(k, 'Copy block ' + (b + 1) + ' (128 MB) from node ' + (n + 1) + ' over the network to the big server.', 'scan'); }
      }
      const got = BLOCKS - lost;
      const secs = s.compute === 'local' ? Math.max(...load) : got * 1.28 * 2;
      f.set('secs', r1(secs)); f.set('secsNum', secs); f.set('net', Math.round(net)); f.set('lost', lost);
      f.plan(s.compute === 'local'
        ? 'spark.read.text("hdfs:///logs/app.log")\n  .filter(col("value").contains("ERROR")).count()\n-- 8 tasks, scheduled next to their blocks (data locality)'
        : 'scp node*:/data/app.log.* bigserver:/tmp/\ngrep -c ERROR /tmp/app.log.*\n-- one machine reads ' + got * 128 + ' MB twice: network, then disk');
      f.bars([['Seconds', r1(secs), 'dd-bar-now'], ['Network MB ÷ 100', r1(net / 100), 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.lost > 0, (s, r) => r.totals.lost + ' blocks were stored only on node 2. With one copy, a single dead machine loses data. In a cluster of thousands, a machine dies every day.'],
      [(s, r) => s.compute === 'central', (s, r) => 'Moving ' + r.totals.net + ' MB to one server costs more than the counting itself. At petabyte scale it never finishes: send the code to the data, not the data to the code.']
    ],
    missions: [
      { id: 'fast', text: 'Finish the job in <b>under 3 seconds</b>', test: (s, r) => r.totals.secsNum < 3 && r.totals.lost === 0 },
      { id: 'survive', text: 'Lose node 2 and still count <b>every block</b>', test: (s, r) => s.fail && r.totals.lost === 0 },
      { id: 'lose', text: 'See a dead node <b>lose data</b>', test: (s, r) => r.totals.lost > 0 }
    ]
  });

  // ---------- 3. Table formats: snapshots and atomic commits ----------
  function tfLayout(s) {
    const old = [1, 2, 3, 4, 5, 6].map(i => ({ k: 'f' + i, name: 'part-' + i + '.parquet', info: '<p>1,000 orders' + (i > 3 ? ', with the old, wrong prices.' : '.') + '</p>', chunks: [{ k: 'f' + i + 'c', label: '1,000 rows', col: i > 3 ? 5 : 0, size: 1 }] }));
    const neu = [4, 5, 6].map(i => ({ k: 'n' + i, name: 'part-' + i + 'b.parquet', info: '<p>Rewritten copy of part-' + i + ' with corrected prices.</p>', chunks: [{ k: 'n' + i + 'c', label: '1,000 rows (fixed)', col: 3, size: 1 }] }));
    const groups = [{ k: 'g', name: 'orders/ data files', files: old.concat(neu) }];
    if (s.fmt === 'table') groups.push({ k: 'm', name: 'Table metadata (snapshots)', files: [
      { k: 's1', name: 'Snapshot 1', info: '<p>Lists part-1 to part-6. Committed yesterday.</p>', chunks: [{ k: 's1c', label: 'manifest: part-1 … part-6', col: 4, size: 0.6 }] },
      { k: 's2', name: 'Snapshot 2', info: '<p>Lists part-1 to part-3 and part-4b to part-6b. Becomes current only when its commit succeeds.</p>', chunks: [{ k: 's2c', label: 'manifest: part-1…3, 4b…6b', col: 4, size: 0.6 }] }] });
    return { groups };
  }
  D.labs.push({
    id: 'tableformats', kind: 'files', kicker: 'Table formats', title: 'Fix prices in half the files while people are reading',
    brief: 'The orders table is 6 Parquet files of 1,000 rows. A job fixes wrong prices by rewriting files 4 to 6 as new files, then removing the old ones. Every reader should see exactly <b>6,000 rows</b>, all from one version of the table.',
    unitHeight: 0.6, rebuildOn: ['fmt'],
    inputs: [
      { key: 'fmt', type: 'seg', label: 'Table is', options: [['plain', 'A folder of Parquet files'], ['table', 'An Iceberg / Delta table']] },
      { key: 'when', type: 'seg', label: 'The reader queries', options: [['during', 'during the rewrite'], ['after', 'after the job ends'], ['travel', 'yesterday\'s version']] },
      { key: 'crash', type: 'toggle', label: 'The job crashes after writing one new file' }
    ],
    defaults: { fmt: 'plain', when: 'during', crash: false },
    layout: tfLayout,
    stats: [['rows', 'Rows the reader sees', 'should be 6,000'], ['version', 'Version read'], ['files', 'Files read']],
    headline: 'rows',
    read(s, L, f) {
      const written = s.crash ? [4] : [4, 5, 6];
      written.forEach(i => f.mark(['n' + i + 'c'], 'new', 'The job writes part-' + i + 'b.parquet.'));
      if (s.crash) f.note('The job crashes. part-5b and part-6b are never written' + (s.fmt === 'plain' ? ', and the old files are never removed.' : '; snapshot 2 is never committed.'), 'n4');
      let files = [];
      if (s.fmt === 'plain') {
        if (s.when === 'travel') { f.set('rows', 'impossible'); f.set('rowsNum', -1); f.set('version', 'none kept'); f.note('A plain folder keeps no history. Once old files are removed, yesterday\'s table is gone.', 'f4'); f.plan('ls orders/   -- whatever files exist right now\n-- no snapshots, no time travel'); return; }
        const midway = s.when === 'during' || s.crash;
        files = [1, 2, 3].map(i => 'f' + i).concat(midway ? ['f4', 'f5', 'f6'] : []).concat(written.slice(0, s.when === 'during' && !s.crash ? 2 : 3).map(i => 'n' + i));
        if (!midway) [4, 5, 6].forEach(i => f.skip('f' + i + 'c', 'The job removed old part-' + i + '.'));
        f.note('The reader lists the folder and reads every file it finds.', 'f1');
        f.set('version', 'whatever was in the folder');
      } else {
        const snap = (s.when === 'after' && !s.crash) ? 2 : 1;
        if (snap === 2) f.mark(['s2c'], 'ok', 'The job commits snapshot 2 with one atomic swap of the table\'s pointer.');
        else if (s.when === 'travel') f.mark(['s1c'], 'hit', 'Time travel: the reader asks for the table as of yesterday, which is snapshot 1.');
        else f.mark(['s1c'], 'hit', s.crash ? 'Snapshot 2 was never committed, so snapshot 1 is still current. part-4b is an orphan file nobody lists.' : 'The rewrite is not committed yet, so the reader uses snapshot 1.');
        files = snap === 2 ? ['f1', 'f2', 'f3', 'n4', 'n5', 'n6'] : ['f1', 'f2', 'f3', 'f4', 'f5', 'f6'];
        f.set('version', 'snapshot ' + snap);
      }
      files.forEach(k => { f.add('files'); f.read(k + 'c', 'Read ' + (k[0] === 'n' ? 'part-' + k[1] + 'b' : 'part-' + k[1]) + '.', 'hit'); });
      const rows = files.length * 1000;
      f.set('rows', rows.toLocaleString('en-US')); f.set('rowsNum', rows);
      f.plan(s.fmt === 'plain' ? 'spark.read.parquet("s3://lake/orders/")  -- lists the folder' : "SELECT * FROM orders" + (s.when === 'travel' ? " FOR TIMESTAMP AS OF '2026-12-19'" : '') + "\n-- reads the files listed by one snapshot");
      f.bars([['Rows', rows, rows === 6000 ? 'dd-bar-ref' : 'dd-bar-now'], ['Truth', 6000, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.rowsNum > 6000, (s, r) => 'The reader saw ' + r.totals.rows + ' rows: old and new copies of the same orders at once. A folder has no transactions, so readers see a half-finished change.'],
      [(s, r) => r.totals.rowsNum === -1, 'Yesterday\'s data is gone. Plain files cannot audit, reproduce or roll back.']
    ],
    missions: [
      { id: 'during', text: 'Read <b>6,000 rows</b> in the middle of the rewrite', test: (s, r) => s.when === 'during' && r.totals.rowsNum === 6000 },
      { id: 'crash', text: 'Survive the <b>crash</b> with a clean table', test: (s, r) => s.crash && s.when === 'after' && r.totals.rowsNum === 6000 },
      { id: 'travel', text: 'Read <b>yesterday\'s</b> version', test: (s, r) => s.when === 'travel' && r.totals.rowsNum === 6000 }
    ]
  });

  // ---------- 4. Partitioning and clustering ----------
  const DAYS = 10;
  function prLayout(s) {
    if (s.part === 'none') return { groups: [{ k: 'g', name: 'events/ (10 files, days mixed)', files: Array.from({ length: DAYS }, (_, i) => ({ k: 'd' + i, name: 'part-' + (i + 1), info: '<p>3 GB with events from every day and every customer.</p>', chunks: [{ k: 'd' + i + 'c0', label: '3 GB, all days', col: -1, size: 3 }] })) }] };
    const hourly = s.part === 'hour';
    return { groups: [{ k: 'g', name: hourly ? 'events/day=…/hour=… (240 files)' : 'events/day=… (10 folders)', files: Array.from({ length: DAYS }, (_, i) => ({
      k: 'd' + i, name: 'day=' + (i + 1), info: '<p>3 GB of day ' + (i + 1) + (hourly ? ', in 24 hourly files of 125 MB.' : ', in 4 files of 750 MB.') + '</p>',
      chunks: hourly
        ? Array.from({ length: 24 }, (_, h) => ({ k: 'd' + i + 'c' + h, label: 'hour=' + h, col: i % 8, size: 0.125, info: '<p>125 MB, all customers.</p>' }))
        : Array.from({ length: 4 }, (_, j) => ({ k: 'd' + i + 'c' + j, label: s.cluster ? 'customers ' + (j * 250 + 1) + '–' + (j + 1) * 250 : 'file ' + (j + 1) + ', all customers', col: s.cluster ? j : i % 8, size: 0.75, info: '<p>750 MB. Footer stats: customer_id ' + (s.cluster ? (j * 250 + 1) + ' to ' + (j + 1) * 250 : '1 to 1000') + '.</p>' }))
    })) }] };
  }
  D.labs.push({
    id: 'pruning', kind: 'files', kicker: 'Partitioning', title: 'Answer a 3-day question without reading 30 GB',
    brief: '30 GB of click events over 10 days, for 1,000 customers. Support asks: <code>WHERE day >= 8 AND customer_id = 42</code>. Reading runs at 1 GB a second, and opening each file costs 50 ms. Get the answer in <b>under 3 seconds</b>.',
    unitHeight: 0.5, rebuildOn: ['part', 'cluster'],
    inputs: [
      { key: 'part', type: 'seg', label: 'Partition the table by', options: [['none', 'Nothing'], ['day', '<code>day</code>'], ['hour', '<code>day</code> and <code>hour</code>']] },
      { key: 'cluster', type: 'toggle', label: 'Cluster (sort) rows by <code>customer_id</code> inside each partition' }
    ],
    defaults: { part: 'none', cluster: false },
    layout: prLayout,
    stats: [['secs', 'Query time', 'seconds'], ['gb', 'GB read'], ['files', 'Files opened']],
    headline: 'secs',
    read(s, L, f) {
      let gb = 0, files = 0;
      L.groups[0].files.forEach((file, i) => {
        const day = i + 1;
        if (s.part !== 'none' && day < 8) { f.skip(file.k, 'day=' + day + ' cannot match day >= 8: the whole folder is pruned from its name alone.'); return; }
        file.chunks.forEach((c, j) => {
          if (s.part === 'day' && s.cluster && j !== 0) { f.skip(c.k, 'day=' + day + ' file ' + (j + 1) + ': stats say customers ' + (j * 250 + 1) + '–' + (j + 1) * 250 + '. Customer 42 is not here, so skip.'); return; }
          gb += c.size; files++;
          if (s.part === 'hour') { if (j === 23) f.mark(file.chunks.map(x => x.k), 'hit', 'day=' + day + ': open all 24 hourly files, 125 MB each. Every one holds all customers, so none can be skipped.'); return; }
          f.read(c.k, (s.part === 'none' ? 'part-' + day + ' has events from every day: read all 3 GB to find a few rows.' : 'day=' + day + ', ' + c.label + ': read ' + c.size + ' GB.'), s.part === 'none' ? 'scan' : 'hit');
        });
      });
      const secs = gb + files * 0.05;
      f.set('secs', r1(secs)); f.set('secsNum', secs); f.set('gb', r1(gb)); f.set('files', files);
      f.plan('SELECT * FROM events\nWHERE day >= 8 AND customer_id = 42\n-- ' + (s.part === 'none' ? 'no partitions: full scan' : 'partition pruning keeps days 8–10') + (s.part === 'day' && s.cluster ? '\n-- file stats skip 3 of 4 files per day' : ''));
      f.bars([['GB read', r1(gb), 'dd-bar-now'], ['Table GB', 30, 'dd-bar-ref']]);
    },
    warn: [
      [s => s.part === 'none', 'No partitions: the query reads all 30 GB to find one customer\'s last 3 days.'],
      [s => s.part === 'hour', 'Hourly partitions made 72 small files to open for 3 days, and each still holds every customer. Over-partitioning creates the small-files problem.']
    ],
    missions: [
      { id: 'fast', text: 'Answer in <b>under 3 seconds</b>', test: (s, r) => r.totals.secsNum < 3 },
      { id: 'small', text: 'See <b>too many partitions</b> make small files', test: s => s.part === 'hour' },
      { id: 'prune', text: 'Prune 7 of 10 days by <b>partition</b> alone', test: s => s.part === 'day' && !s.cluster }
    ]
  });

  // ---------- 5. Shuffles, skew and broadcast joins ----------
  const BATCH = ['C1', 'C2', 'C1', 'C3', 'C1', 'C4', 'C2', 'C1', 'C3', 'C1', 'C4', 'C1'].map((c, i) => ({ k: 'b' + i, c, p: i % 3, i }));
  const HASH = { C1: 0, C2: 1, C3: 2, C4: 0 };
  D.labs.push({
    id: 'shuffle', kind: 'log', kicker: 'Shuffles', title: 'Join 12 GB of orders to customers without a straggler',
    brief: '12 GB of orders sit on 3 executors, 1 GB per batch. They are joined to the customers table on <code>customer_id</code>. One marketplace customer, <b>C1</b>, places half of all orders. Each executor processes 1 GB a second and has 16 GB of memory.',
    probeTag: 'Spark', rebuildOn: [],
    partitions: () => [0, 1, 2].map(i => ({ k: 'p' + i, name: 'executor ' + (i + 1) + ': orders', desc: 'Map side: 4 GB of orders read from storage.' })),
    messages: () => BATCH.map(b => ({ k: b.k, p: b.p, label: '1 GB of orders, customer ' + b.c, fields: { customer_id: b.c, size: '1 GB' }, color: b.c === 'C1' ? 0xd9a77a : 0xe9c9a4 })),
    targets: [0, 1, 2].map(i => ({ k: 't' + i, name: 'join task ' + (i + 1), desc: 'Joins the orders it receives with matching customers.' })),
    inputs: [
      { key: 'how', type: 'seg', label: 'Join strategy', options: [['shuffle', 'Shuffle join (hash both sides)'], ['salt', 'Shuffle join with salted C1'], ['broadcast', 'Broadcast the customers table']] },
      { key: 'big', type: 'toggle', label: 'Customers table is 40 GB (200 million rows), not 20 MB' }
    ],
    defaults: { how: 'shuffle', big: false },
    stats: [['slow', 'Slowest task', 'seconds; the job waits for it'], ['net', 'Shuffled over the network', 'GB'], ['failed', 'Tasks failed']],
    headline: 'slow',
    run(s, f) {
      const load = [0, 0, 0]; let net = 0, failed = 0, c1 = 0;
      const dim = s.big ? 40 : 0.02;
      if (s.how === 'broadcast') {
        if (s.big) { failed = 3; [0, 1, 2].forEach(i => f.go('t' + i, 'Copying 40 GB of customers to executor ' + (i + 1) + ' exceeds its 16 GB of memory: out of memory.', 'bad')); }
        else {
          net = dim * 3; f.note('The 20 MB customers table is copied to all 3 executors. Orders never move.', 'p0');
          BATCH.forEach(b => { load[b.p]++; f.move(b.k, 't' + b.p, 'Executor ' + (b.p + 1) + ' joins its own ' + b.c + ' batch locally.', 'hit'); });
        }
      } else {
        f.note('Shuffle: every row is sent to the task chosen by hash(customer_id)' + (s.how === 'salt' ? ', except C1 rows, which get a random salt 0–2 so they spread over all tasks' : '') + '.', 'p0');
        BATCH.forEach(b => {
          const t = s.how === 'salt' && b.c === 'C1' ? (c1++) % 3 : HASH[b.c];
          load[t]++; if (t !== b.p) net++;
          f.move(b.k, 't' + t, b.c + ' batch → join task ' + (t + 1) + (t !== b.p ? ' (1 GB over the network)' : ' (already there)') + '.', load[t] > 4 ? 'bad' : 'hit');
        });
        net += dim;
        if (s.how === 'salt') f.note('The C1 customer row is copied to all 3 tasks so every salted batch finds its match.', 't0');
      }
      const slow = failed ? 0 : Math.max(...load);
      f.set('slow', failed ? 'failed' : slow + ' s'); f.set('slowNum', failed ? 99 : slow); f.set('net', r1(net)); f.set('failed', failed);
      f.plan({ shuffle: 'orders.join(customers, "customer_id")\n-- Exchange hashpartitioning(customer_id)', salt: 'orders.withColumn("salt", when(id=="C1", rand()*3).otherwise(0))\n  .join(customers_exploded, ["customer_id","salt"])', broadcast: 'orders.join(broadcast(customers), "customer_id")\n-- BroadcastHashJoin: no shuffle of orders' }[s.how]);
      f.bars(load.map((l, i) => ['task ' + (i + 1), l, l > 4 ? 'dd-bar-now' : 'dd-bar-ref']));
    },
    warn: [
      [(s, r) => r.totals.failed > 0, 'Broadcasting a 40 GB table to executors with 16 GB of memory fails. Broadcast joins are only for small tables.'],
      [(s, r) => r.totals.slowNum > 4 && r.totals.slowNum < 99, (s, r) => 'Join task 1 got ' + r.totals.slowNum + ' GB because every C1 row hashes to it. Two tasks finish in 2 s and wait for the straggler: data skew.']
    ],
    missions: [
      { id: 'small', text: 'Small table: 4 s and <b>almost nothing shuffled</b>', test: (s, r) => !s.big && r.totals.slowNum === 4 && +r.totals.net < 1 },
      { id: 'big', text: 'Big table: no failures and <b>no straggler</b>', test: (s, r) => s.big && r.totals.slowNum === 4 },
      { id: 'oom', text: 'See a broadcast <b>run out of memory</b>', test: (s, r) => r.totals.failed > 0 }
    ]
  });

  // ---------- 6. Warehouse engines: compute sizing and isolation ----------
  const SIZE = { s: { name: 'Small', rate: 2, elt: 2 }, m: { name: 'Medium', rate: 4, elt: 1 }, l: { name: 'Large', rate: 8, elt: 0.5 } };
  const QS = [{ k: 'elt', label: 'Nightly ELT job', fields: { work: '4 credit-hours', starts: '07:00' } }].concat([1, 2, 3, 4, 5].map(i => ({ k: 'q' + i, label: 'Dashboard query ' + i, fields: { work: '10 s on Small', starts: '07:30' } })));
  D.labs.push({
    id: 'warehouse', kind: 'flow', kicker: 'Warehouse engines', title: 'Fast dashboards and a cheap bill on one warehouse',
    brief: 'Storage and compute are separate in Snowflake, BigQuery and Databricks SQL, so you can size and split compute freely. A nightly ELT job needs <b>4 credit-hours</b> of work and starts at 07:00; analysts open dashboards at 07:30 and keep using them for <b>8 hours</b>. Aim: ELT done by 08:00, no dashboard waits a minute, under <b>25 credits a day</b>.',
    queueName: 'Queries', probeTag: 'Query', speed: 600, rebuildOn: ['iso'],
    records: QS.map(q => Object.assign({ color: q.k === 'elt' ? 0xd9a77a : 0xe9c9a4 }, q)),
    stations: s => s.iso ? [{ k: 'whE', name: 'ELT warehouse (' + SIZE[s.size].name + ')', desc: SIZE[s.size].rate + ' credits an hour while running.', color: 0x2f6f8f }, { k: 'whB', name: 'BI warehouse (Small)', desc: '2 credits an hour while running.', color: 0x5f86c6 }]
      : [{ k: 'whE', name: 'Shared warehouse (' + SIZE[s.size].name + ')', desc: SIZE[s.size].rate + ' credits an hour while running.', color: 0x2f6f8f }],
    sinks: [{ k: 'done', name: 'Answered' }, { k: 'slow', name: 'Waited too long', color: 0xb5674a }],
    inputs: [
      { key: 'size', type: 'seg', label: 'ELT warehouse size', options: [['s', 'Small (2 cr/h)'], ['m', 'Medium (4 cr/h)'], ['l', 'Large (8 cr/h)']] },
      { key: 'iso', type: 'toggle', label: 'Give dashboards their own Small warehouse' },
      { key: 'suspend', type: 'toggle', label: 'Auto-suspend after 60 idle seconds' }
    ],
    defaults: { size: 's', iso: false, suspend: false },
    stats: [['eltEnd', 'ELT finishes'], ['wait', 'Longest dashboard wait'], ['credits', 'Credits a day', 'aim under 25']],
    headline: 'credits',
    process(s, f) {
      const z = SIZE[s.size], end = 7 + z.elt;
      const hh = h => String(Math.floor(h)).padStart(2, '0') + ':' + String(Math.round((h % 1) * 60)).padStart(2, '0');
      f.go('elt', 'whE', 'ELT runs on the ' + z.name + ' warehouse: 4 credit-hours ÷ ' + z.rate + ' credits an hour = ' + z.elt + ' h.');
      f.go('elt', 'done', 'ELT finishes at ' + hh(end) + '.', end <= 8 ? 'hit' : 'bad');
      let wait = 0;
      [1, 2, 3, 4, 5].forEach(i => {
        if (s.iso) { f.go('q' + i, 'whB', 'Dashboard query ' + i + ' runs on its own warehouse: about 10 s.'); f.go('q' + i, 'done', 'Answered in 10 s.', 'hit'); wait = Math.max(wait, 10 / 60); return; }
        const w = Math.max(0, end - 7.5) * 60;
        wait = Math.max(wait, w);
        f.go('q' + i, 'whE', w > 0 ? 'The shared warehouse is busy with ELT: query ' + i + ' queues for ' + Math.round(w) + ' min.' : 'ELT is done, so query ' + i + ' runs at once.');
        f.go('q' + i, w > 1 ? 'slow' : 'done', w > 1 ? 'Analysts stare at a spinner for ' + Math.round(w) + ' minutes.' : 'Answered in seconds.', w > 1 ? 'bad' : 'hit');
      });
      const hours = s.suspend ? (s.iso ? [z.elt, 8] : [Math.max(end, 15.5) - 7]) : (s.iso ? [24, 24] : [24]);
      const credits = s.iso ? z.rate * hours[0] + 2 * hours[1] : z.rate * hours[0];
      f.set('eltEnd', hh(end)); f.set('eltNum', end); f.set('wait', wait < 1 ? '10 s' : Math.round(wait) + ' min'); f.set('waitNum', wait); f.set('credits', Math.round(credits)); f.set('creditsNum', credits);
      f.plan("CREATE WAREHOUSE elt_wh WAREHOUSE_SIZE = '" + z.name.toUpperCase() + "'" + (s.suspend ? ' AUTO_SUSPEND = 60 AUTO_RESUME = TRUE' : '') + ';' + (s.iso ? "\nCREATE WAREHOUSE bi_wh WAREHOUSE_SIZE = 'SMALL'" + (s.suspend ? ' AUTO_SUSPEND = 60' : '') + ';' : '') + '\n-- billed ' + (s.suspend ? 'only while running' : '24 hours a day'));
      f.bars([['Credits/day', Math.round(credits), 'dd-bar-now'], ['Budget', 25, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.waitNum > 1, (s, r) => 'Dashboards queue behind the ELT job for ' + r.totals.wait + '. One warehouse for every workload means they fight for the same compute.'],
      [(s, r) => r.totals.creditsNum > 25, (s, r) => r.totals.credits + ' credits a day: ' + (s.suspend ? 'a big shared warehouse is billed all day at its large rate.' : 'warehouses with no auto-suspend are billed 24 hours a day, even overnight.')],
      [(s, r) => r.totals.eltNum > 8, 'ELT finishes after 08:00: the morning numbers are late.']
    ],
    missions: [
      { id: 'all', text: 'ELT by 08:00, no waits, under <b>25 credits</b>', test: (s, r) => r.totals.eltNum <= 8 && r.totals.waitNum <= 1 && r.totals.creditsNum <= 25 },
      { id: 'same', text: 'Notice: a bigger ELT warehouse <b>costs the same</b> when it suspends', test: s => s.iso && s.suspend && s.size === 'l' },
      { id: 'idle', text: 'See what <b>never suspending</b> costs', test: (s, r) => !s.suspend && r.totals.creditsNum >= 96 }
    ]
  });

  D.sql.push(
    { id: 'lakehouse', challenge: 'A "gold" table for the finance dashboard: paid revenue in cents per customer region. Order by region.', sql: "SELECT c.region, SUM(o.cents) AS revenue_cents\nFROM orders o\nJOIN customers c ON c.id = o.customer_id\nWHERE o.status = 'paid'\nGROUP BY c.region\nORDER BY c.region;" },
    { id: 'bigdata', challenge: 'MapReduce in one query: for each device, count readings and find the highest one. Order by device.', sql: 'SELECT device, COUNT(*) AS readings, MAX(reading) AS highest\nFROM readings\nGROUP BY device\nORDER BY device;' },
    { id: 'tableformats', challenge: 'A table format reads the latest snapshot. For each item, return its latest version number.', sql: 'SELECT item, MAX(version_no) AS current_version\nFROM versions\nGROUP BY item\nORDER BY item;' },
    { id: 'pruning', challenge: 'A pruned query: count orders and sum cents for days 3 and later. Only those partitions need reading.', sql: 'SELECT COUNT(*) AS orders, SUM(cents) AS cents\nFROM orders\nWHERE day_no >= 3;' },
    { id: 'shuffle', challenge: 'Find skew before a join: orders per customer_id, busiest first.', sql: 'SELECT customer_id, COUNT(*) AS orders\nFROM orders\nGROUP BY customer_id\nORDER BY orders DESC, customer_id;' },
    { id: 'warehouse', challenge: 'Watch warehouse load: active sessions per role, and the oldest active session in minutes.', sql: "SELECT role_name, COUNT(*) AS active, MAX(age_min) AS oldest_min\nFROM sessions\nWHERE state = 'active'\nGROUP BY role_name\nORDER BY role_name;" }
  );
})();
