// Chapter 11 · Choosing a database: dioramas and SQL workshops.
(function () {
  'use strict';
  const D = window.DIORAMA = window.DIORAMA || {};
  D.labs = D.labs || []; D.sql = D.sql || [];

  // ---------- 1. Ways to classify databases ----------
  const AXES = [
    ['model', 'Data model', [['rel', 'Relational'], ['nonrel', 'Non-relational (key-value, document…)'], ['vector', 'Vector']]],
    ['host', 'Hosting', [['self', 'Self-hosted / on the device'], ['cloud', 'Cloud managed (DBaaS)']]],
    ['store', 'Storage medium', [['disk', 'Disk-based'], ['mem', 'In-memory']]],
    ['dist', 'Distribution', [['single', 'Single-node'], ['dist', 'Distributed (NewSQL)']]],
    ['access', 'Access model', [['embedded', 'Embedded in the app'], ['client', 'Client-server']]]
  ];
  const SCEN = {
    mobile: { name: 'Offline inspection app on tablets', tool: 'SQLite on the device', need: {
      model: [['rel'], 'Inspections, sites and defects are related records, queried with joins.'],
      host: [['self'], 'The data lives on each tablet, which has no network in the field.'],
      store: [['disk'], 'Inspections must survive the app being closed or the battery dying.'],
      dist: [['single'], 'One user per tablet: nothing to distribute.'],
      access: [['embedded'], 'There is no server on a tablet: the database must run inside the app, offline.'] } },
    global: { name: 'Global payments ledger', tool: 'CockroachDB, Spanner, YugabyteDB or Aurora DSQL', need: {
      model: [['rel'], 'Money needs ACID transactions and constraints.'],
      host: [['cloud'], 'Three regions, 24×7: a managed service avoids running it all yourself.'],
      store: [['disk'], 'Every committed payment must be durable on disk.'],
      dist: [['dist'], 'Writes come from three continents and must survive losing a region.'],
      access: [['client'], 'Hundreds of services connect over the network.'] } },
    cache: { name: 'Session store for a busy website', tool: 'Redis or Valkey (e.g. ElastiCache, Memorystore)', need: {
      model: [['nonrel'], 'Look up one session by its id: a key-value access pattern.'],
      host: [['cloud', 'self'], 'Either works; managed is less work.'],
      store: [['mem'], 'Every page view reads the session: it must answer in well under a millisecond.'],
      dist: [['single', 'dist'], 'Either works at this size; replicas give failover.'],
      access: [['client'], 'Many web servers share the same sessions.'] } },
    notebook: { name: 'Analyst exploring 50 GB of Parquet on a laptop', tool: 'DuckDB', need: {
      model: [['rel'], 'SQL over tables: joins, GROUP BY, window functions.'],
      host: [['self'], 'It runs on the analyst\'s laptop; no data leaves it.'],
      store: [['disk'], '50 GB does not fit in 16 GB of RAM: it must read from disk and stream.'],
      dist: [['single'], 'One laptop: no cluster needed for 50 GB.'],
      access: [['embedded'], 'Runs inside the Python notebook process; no server to install.'] } }
  };
  D.labs.push({
    id: 'classify', kind: 'flow', kicker: 'Database types', title: 'Classify the right database for each job',
    brief: 'Databases can be classified five ways: by <b>data model</b>, <b>hosting</b>, <b>storage medium</b>, <b>distribution</b> and <b>access model</b>. Pick a job, then set all five so that every requirement is met.',
    queueName: 'Requirements', probeTag: 'Check', speed: 600, rebuildOn: ['scen'],
    records: s => AXES.map(([k, label]) => ({ k, label: label + ' requirement', fields: { axis: label, job: SCEN[s.scen].name }, note: SCEN[s.scen].need[k][1] })),
    stations: s => [{ k: 'db', name: 'Your choice', desc: 'The five settings you picked.' }],
    sinks: [{ k: 'met', name: 'Requirement met' }, { k: 'unmet', name: 'Not met', color: 0xb5674a }],
    inputs: [{ key: 'scen', type: 'seg', label: 'Job', options: [['mobile', 'Offline tablet app'], ['global', 'Global payments'], ['cache', 'Session store'], ['notebook', 'Laptop analytics']] }]
      .concat(AXES.map(([k, label, opts]) => ({ key: k, type: 'seg', label, options: opts }))),
    defaults: { scen: 'mobile', model: 'rel', host: 'cloud', store: 'disk', dist: 'single', access: 'client' },
    stats: [['met', 'Requirements met', 'there are 5'], ['tool', 'A database that fits']],
    headline: 'met',
    process(s, f) {
      const sc = SCEN[s.scen]; let met = 0; const missed = [];
      AXES.forEach(([k, label, opts]) => {
        const [ok, why] = sc.need[k], pick = opts.find(o => o[0] === s[k])[1];
        f.go(k, 'db', label + ': you chose ' + pick + '.');
        if (ok.includes(s[k])) { met++; f.go(k, 'met', 'Met. ' + why, 'hit'); }
        else { missed.push(label.toLowerCase()); f.go(k, 'unmet', 'Not met. ' + why, 'bad'); }
      });
      f.set('met', met); f.set('missed', missed.join(', ')); f.set('tool', met === 5 ? sc.tool : '—');
      f.plan('job: ' + sc.name + '\n' + AXES.map(([k, label, opts]) => label.padEnd(15) + opts.find(o => o[0] === s[k])[1]).join('\n') + (met === 5 ? '\n→ e.g. ' + sc.tool : ''));
      f.bars([['Met', met, 'dd-bar-now'], ['Needed', 5, 'dd-bar-ref']]);
    },
    warn: [[(s, r) => r.totals.met < 5, (s, r) => 'This database would not fit the job: the ' + r.totals.missed + ' choice' + (r.totals.missed.includes(',') ? 's are' : ' is') + ' wrong for ' + SCEN[s.scen].name.toLowerCase() + '.']],
    missions: [
      { id: 'mobile', text: 'Fit the <b>offline tablet app</b>', test: (s, r) => s.scen === 'mobile' && r.totals.met === 5 },
      { id: 'global', text: 'Fit the <b>global payments</b> ledger', test: (s, r) => s.scen === 'global' && r.totals.met === 5 },
      { id: 'cache', text: 'Fit the <b>session store</b>', test: (s, r) => s.scen === 'cache' && r.totals.met === 5 }
    ]
  });

  // ---------- 2. Relational and distributed SQL ----------
  const DEMANDS = [
    { k: 'tput', label: '60,000 writes a second at peak' },
    { k: 'txn', label: 'Transfer between accounts on different nodes' },
    { k: 'outage', label: 'A whole region goes down' },
    { k: 'lat', label: 'Writes commit in under 5 ms' }
  ];
  D.labs.push({
    id: 'distsql', kind: 'flow', kicker: 'Distributed SQL', title: 'Scale a ledger past one machine',
    brief: 'A ledger outgrows one PostgreSQL primary, which handles about <b>20,000 writes a second</b>. It needs 60,000, transfers that stay atomic across machines, and survival of a region outage. Pick an architecture and see what each costs.',
    queueName: 'Demands', probeTag: 'Demand', speed: 620,
    records: s => DEMANDS.filter(d => d.k !== 'lat' || s.lat).map(d => ({ k: d.k, label: d.label })),
    stations: s => [{ k: 'db', name: { single: 'One PostgreSQL primary', sharded: '3 PostgreSQL shards (app-routed)', newsql: 'Distributed SQL, 3 regions' }[s.arch], color: 0x2f6f8f }],
    sinks: [{ k: 'met', name: 'Handled' }, { k: 'unmet', name: 'Not handled', color: 0xb5674a }],
    rebuildOn: ['arch', 'lat'],
    inputs: [
      { key: 'arch', type: 'seg', label: 'Architecture', options: [['single', 'One primary + replicas'], ['sharded', 'Shard by account in the app'], ['newsql', 'Distributed SQL (NewSQL)']] },
      { key: 'lat', type: 'toggle', label: 'Also require commits under 5 ms' }
    ],
    defaults: { arch: 'single', lat: false },
    stats: [['met', 'Demands handled'], ['cap', 'Write capacity', 'per second'], ['ms', 'Typical commit']],
    headline: 'met',
    process(s, f) {
      const A = {
        single: { cap: 20000, ms: 2, tput: [0, 'One primary takes every write: 20,000 a second at most. Read replicas do not help writes.'], txn: [1, 'All accounts are in one database: an ordinary ACID transaction.'], outage: [0, 'The primary\'s region is down: writes stop until a replica in another region is promoted, and with asynchronous replication the last seconds of writes can be lost.'], lat: [1, 'A local commit takes about 2 ms.'] },
        sharded: { cap: 60000, ms: 2, tput: [1, 'Three primaries, 20,000 each: 60,000 a second.'], txn: [0, 'The two accounts live on different shards: the app runs two separate transactions. A crash between them loses or creates money.'], outage: [0, 'The shard in the failed region is down: a third of all accounts cannot pay.'], lat: [1, 'Each shard commits locally in about 2 ms.'] },
        newsql: { cap: 60000, ms: 12, tput: [1, 'Nine nodes split ranges of keys automatically: 60,000 a second.'], txn: [1, 'A distributed transaction commits both accounts atomically.'], outage: [1, 'Each range keeps 3 replicas in 3 regions with Raft: the 2 surviving regions still form a majority.'], lat: [0, 'Every commit needs a majority of replicas in other regions to agree: about 12 ms, over the 5 ms budget.'] }
      }[s.arch];
      DEMANDS.filter(d => d.k !== 'lat' || s.lat).forEach(d => {
        f.go(d.k, 'db', d.label + '.');
        if (A[d.k][0]) { f.add('met'); f.go(d.k, 'met', A[d.k][1], 'hit'); } else f.go(d.k, 'unmet', A[d.k][1], 'bad');
      });
      f.set('cap', A.cap.toLocaleString('en-US')); f.set('ms', A.ms + ' ms'); f.set('need', s.lat ? 4 : 3);
      f.plan({ single: 'PostgreSQL primary (region A) → async replicas (B, C)', sharded: 'app: shard = hash(account_id) % 3 → pg-a, pg-b, pg-c', newsql: "CREATE TABLE accounts (...)  -- ranges replicated 3× with Raft\n-- e.g. CockroachDB: ALTER DATABASE ledger SURVIVE REGION FAILURE;" }[s.arch]);
      f.bars([['Capacity k/s', A.cap / 1000, 'dd-bar-now'], ['Needed k/s', 60, 'dd-bar-ref']]);
    },
    warn: [[(s, r) => r.totals.met < r.totals.need, (s, r) => ({ single: 'One primary cannot take 60,000 writes a second, and a region outage stops all writes.', sharded: 'Hand-made sharding scales writes but breaks atomic transfers across shards and loses a third of users in an outage.', newsql: 'Distributed SQL survives regions and keeps transactions, but consensus across regions costs latency: about 12 ms per commit.' })[s.arch]]],
    missions: [
      { id: 'all', text: 'Handle <b>throughput, transfers and the outage</b>', test: (s, r) => !s.lat && r.totals.met === 3 },
      { id: 'lat', text: 'See the <b>latency price</b> of consensus', test: (s, r) => s.lat && s.arch === 'newsql' },
      { id: 'money', text: 'See a cross-shard transfer <b>lose atomicity</b>', test: s => s.arch === 'sharded' }
    ]
  });

  // ---------- 3. Key-value and document stores ----------
  D.labs.push({
    id: 'kvdoc', kind: 'flow', kicker: 'Key-value design', title: 'Design a DynamoDB table around its queries',
    brief: 'An orders table in a key-value store takes <b>3,000 writes a second</b>; one partition key value can take about 1,000. Three access patterns must be fast without scanning: <b>a customer\'s orders newest first</b>, <b>one order</b> (customer known), and <b>today\'s orders</b> for operations.',
    queueName: 'Access patterns', probeTag: 'Request', speed: 600,
    records: [{ k: 'a', label: 'List customer 42\'s orders, newest first' }, { k: 'b', label: 'Get order 9001 of customer 42' }, { k: 'c', label: 'All of today\'s orders' }, { k: 'w', label: '3,000 new orders a second', color: 0x9fc2e0 }],
    stations: [{ k: 'tbl', name: 'orders table' }, { k: 'gsi', name: 'Global secondary index', color: 0x5f86c6 }],
    sinks: [{ k: 'fast', name: 'Served by a key lookup or Query' }, { k: 'slow', name: 'Scan or throttled', color: 0xb5674a }],
    inputs: [
      { key: 'pk', type: 'seg', label: 'Partition key (sort key)', options: [['order', '<code>order_id</code>'], ['customer', '<code>customer_id</code> (sort: <code>created_at#order_id</code>)'], ['date', '<code>order_date</code>']] },
      { key: 'gsi', type: 'toggle', label: 'Add a GSI keyed on <code>order_date</code>' },
      { key: 'shard', type: 'toggle', label: 'Write-shard the GSI key: <code>order_date#0</code> … <code>#9</code>' }
    ],
    defaults: { pk: 'date', gsi: false, shard: false },
    stats: [['fast', 'Patterns served fast', 'there are 3'], ['throttled', 'Writes throttled', 'per second']],
    headline: 'fast',
    process(s, f) {
      let throttled = 0;
      const ok = (k, why) => { f.add('fast'); f.go(k, 'fast', why, 'hit'); };
      const bad = (k, why) => f.go(k, 'slow', why, 'bad');
      f.go('a', 'tbl', 'Customer 42\'s orders, newest first.');
      if (s.pk === 'customer') ok('a', 'Query(customer_id = 42), sort key descending: one partition, already in order.'); else bad('a', 'customer_id is not a key: Scan the whole table and filter.');
      f.go('b', 'tbl', 'Order 9001 of customer 42.');
      if (s.pk === 'order') ok('b', 'GetItem(order_id = 9001).'); else if (s.pk === 'customer') ok('b', 'Query(customer_id = 42, sort key ends with #9001), or GetItem with the full sort key.'); else bad('b', 'The key is the date: Scan for the order id.');
      f.go('c', s.pk !== 'date' && s.gsi ? 'gsi' : 'tbl', 'Today\'s orders.');
      if (s.pk === 'date') ok('c', 'Query(order_date = today).'); else if (s.gsi) ok('c', 'Query the GSI' + (s.shard ? ' on all 10 shards (order_date#0 … #9) in parallel and merge.' : ' on order_date = today.')); else bad('c', 'No key on the date: Scan everything.');
      f.go('w', s.pk === 'date' || (s.gsi && !s.shard) ? (s.pk === 'date' ? 'tbl' : 'gsi') : 'tbl', 'Writes arrive at 3,000 a second.');
      if (s.pk === 'date' || (s.gsi && !s.shard)) { throttled = 2000; bad('w', 'Every write today has the same ' + (s.pk === 'date' ? 'partition' : 'GSI') + ' key: one partition takes 1,000 a second, the other 2,000 are throttled.'); }
      else f.go('w', 'fast', 'Writes spread over many key values' + (s.gsi ? ', and the GSI over 10 shards' : '') + ': no hot partition.', 'hit');
      f.set('throttled', throttled);
      f.plan('Table orders  PK=' + { order: 'order_id', customer: 'customer_id  SK=created_at#order_id', date: 'order_date' }[s.pk] + (s.gsi && s.pk !== 'date' ? '\nGSI by_date  PK=' + (s.shard ? "order_date#(hash(order_id) % 10)" : 'order_date') : ''));
      f.bars([['Throttled/s', throttled, 'dd-bar-now'], ['Writes/s', 3000, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.throttled > 0, (s, r) => r.totals.throttled.toLocaleString('en-US') + ' writes a second are throttled: one key value (today\'s date) takes all writes. Spread hot keys with write sharding.'],
      [(s, r) => r.totals.fast < 3, (s, r) => (3 - r.totals.fast) + ' access patterns need a full table Scan. In a key-value store, design keys and indexes from the queries.']
    ],
    missions: [
      { id: 'all', text: 'All 3 patterns fast and <b>nothing throttled</b>', test: (s, r) => r.totals.fast === 3 && r.totals.throttled === 0 },
      { id: 'hot', text: 'See a date key create a <b>hot partition</b>', test: (s, r) => r.totals.throttled > 0 },
      { id: 'scan', text: 'See a missing key force a <b>Scan</b>', test: (s, r) => r.totals.fast < 3 }
    ]
  });

  // ---------- 4. Wide-column stores ----------
  const READS = [{ k: 'r1', up: true }, { k: 'r2', up: false }, { k: 'r3', up: true }];
  D.labs.push({
    id: 'widegraph', kind: 'flow', kicker: 'Wide-column', title: 'Store a year of sensor readings in Cassandra',
    brief: '2,000 sensors each write a reading every second (about <b>50 MB per sensor per day</b>). Each row is kept on <b>3 replicas</b>. Keep partitions under about 100 MB, avoid hot partitions, and never show a stale "latest reading". One replica missed the newest write.',
    queueName: 'Latest-reading requests', probeTag: 'Read', speed: 600,
    records: READS.map((r, i) => ({ k: r.k, label: 'Read sensor 17\'s latest value (try ' + (i + 1) + ')', fields: { replica_asked: 'replica ' + (i + 1), has_latest: r.up ? 'yes' : 'no' } })),
    stations: [{ k: 'coord', name: 'Coordinator node' }, { k: 'rep', name: '3 replicas', color: 0x5f86c6 }],
    sinks: [{ k: 'fresh', name: 'Latest value' }, { k: 'stale', name: 'Stale value', color: 0xb5674a }],
    inputs: [
      { key: 'pk', type: 'seg', label: 'Partition key', options: [['sensor', '<code>(sensor_id)</code>'], ['bucket', '<code>((sensor_id, day))</code>'], ['day', '<code>(day)</code>']] },
      { key: 'cl', type: 'seg', label: 'Read consistency (writes use QUORUM)', options: [['one', '<code>ONE</code>'], ['quorum', '<code>QUORUM</code>']] }
    ],
    defaults: { pk: 'sensor', cl: 'one' },
    stats: [['part', 'Largest partition after a year'], ['hot', 'Writes on the busiest partition', 'per second'], ['stale', 'Stale reads']],
    headline: 'stale',
    process(s, f) {
      READS.forEach(r => {
        f.go(r.k, 'coord', 'The coordinator asks ' + (s.cl === 'one' ? 'one replica' : '2 of 3 replicas') + '.');
        f.go(r.k, 'rep', s.cl === 'one' ? (r.up ? 'This replica has the latest write.' : 'This replica missed the latest write.') : 'Two replicas answer; at least one has the latest write (2 written + 2 read > 3), and the newest timestamp wins.');
        if (s.cl === 'one' && !r.up) { f.add('stale'); f.go(r.k, 'stale', 'Returns the previous reading: stale.', 'bad'); } else f.go(r.k, 'fresh', 'Returns the latest reading.', 'hit');
      });
      const part = { sensor: '18 GB', bucket: '50 MB', day: '100 GB' }[s.pk], hot = { sensor: 1, bucket: 1, day: 2000 }[s.pk];
      f.set('part', part); f.set('partBad', s.pk === 'bucket' ? 0 : 1); f.set('hot', hot.toLocaleString('en-US'));
      f.plan('CREATE TABLE readings (\n  sensor_id int, day date, ts timestamp, value double,\n  PRIMARY KEY (' + { sensor: '(sensor_id), ts', bucket: '(sensor_id, day), ts', day: '(day), sensor_id, ts' }[s.pk] + ')\n) WITH CLUSTERING ORDER BY (' + (s.pk === 'day' ? 'sensor_id ASC, ' : '') + 'ts DESC);\nSELECT * FROM readings WHERE ... LIMIT 1;  -- CONSISTENCY ' + s.cl.toUpperCase());
      f.bars([['Partition MB', { sensor: 18000, bucket: 50, day: 100000 }[s.pk], 'dd-bar-now'], ['Limit MB', 100, 'dd-bar-ref']]);
    },
    warn: [
      [s => s.pk === 'sensor', 'Partitioning by sensor alone grows each partition forever: about 18 GB after a year. Huge partitions make compaction, repairs and reads slow. Bucket by day.'],
      [s => s.pk === 'day', 'Partitioning by day sends every sensor\'s writes today to one partition: 2,000 writes a second on the same 3 nodes while the rest of the cluster idles.'],
      [(s, r) => r.totals.stale > 0, 'Reading at ONE asked the replica that missed the write. With replication factor 3, QUORUM writes and QUORUM reads always overlap.']
    ],
    missions: [
      { id: 'all', text: 'Bounded partitions and <b>no stale reads</b>', test: (s, r) => s.pk === 'bucket' && r.totals.stale === 0 },
      { id: 'stale', text: 'See a <b>stale read</b> at ONE', test: (s, r) => r.totals.stale > 0 },
      { id: 'big', text: 'Find the key that grows <b>forever</b>', test: s => s.pk === 'sensor' }
    ]
  });

  // ---------- 5. A decision framework ----------
  const WL = [
    { k: 'orders', label: 'Orders and payments (ACID)' },
    { k: 'catalog', label: 'Product catalog with varied attributes' },
    { k: 'search', label: 'Product search with typo tolerance' },
    { k: 'session', label: 'Sessions and carts, fast reads' },
    { k: 'bi', label: 'Two years of analytics' }
  ];
  D.labs.push({
    id: 'choosedb', kind: 'flow', kicker: 'Decision framework', title: 'How many databases does this shop need?',
    brief: 'An online shop has five workloads. A team of <b>3 engineers</b> runs it. Pick an architecture for today, then see what happens when traffic grows 50 times. Fewer systems mean less to run; more systems fit each workload better.',
    queueName: 'Workloads', probeTag: 'Workload', speed: 620, rebuildOn: ['arch'],
    records: WL.map(w => ({ k: w.k, label: w.label })),
    stations: s => ({ pg: [{ k: 'pg', name: 'PostgreSQL' }], pgwh: [{ k: 'pg', name: 'PostgreSQL' }, { k: 'wh', name: 'Warehouse (via CDC)', color: 0x5f86c6 }], poly: [{ k: 'pg', name: 'PostgreSQL' }, { k: 'wh', name: 'Redis · OpenSearch · warehouse', color: 0x5f86c6 }] })[s.arch],
    sinks: [{ k: 'met', name: 'Served well' }, { k: 'unmet', name: 'Struggling', color: 0xb5674a }],
    inputs: [
      { key: 'arch', type: 'seg', label: 'Architecture', options: [['pg', 'PostgreSQL for everything'], ['pgwh', 'PostgreSQL + a warehouse'], ['poly', 'PostgreSQL + Redis + OpenSearch + warehouse']] },
      { key: 'big', type: 'toggle', label: 'Traffic grows 50×' }
    ],
    defaults: { arch: 'poly', big: false },
    stats: [['met', 'Workloads served well', 'there are 5'], ['systems', 'Systems to run']],
    headline: 'met',
    process(s, f) {
      const sys = { pg: 1, pgwh: 2, poly: 4 }[s.arch];
      const verdict = {
        orders: [1, 'pg', 'PostgreSQL transactions and constraints.'],
        catalog: [1, 'pg', 'JSONB columns hold varied attributes, with GIN indexes.'],
        search: s.arch === 'poly' ? [1, 'wh', 'OpenSearch: relevance ranking, typo tolerance, facets.'] : s.big ? [0, 'pg', 'pg_trgm fuzzy search slows down at 50× the queries and catalog size.'] : [1, 'pg', 'pg_trgm and full-text search are good enough at this size.'],
        session: s.arch === 'poly' ? [1, 'wh', 'Redis answers in well under a millisecond.'] : s.big ? [0, 'pg', 'Every page view hits PostgreSQL: at 50×, sessions crowd out orders.'] : [1, 'pg', 'An indexed table is fast enough at today\'s traffic.'],
        bi: s.arch === 'pg' ? [0, 'pg', 'Two-year scans on the production database slow down checkout.'] : [1, 'wh', 'CDC copies data to a warehouse built for scans.']
      };
      WL.forEach(w => {
        const [ok, at, why] = verdict[w.k];
        f.go(w.k, at, w.label + '.');
        if (ok) { f.add('met'); f.go(w.k, 'met', why, 'hit'); } else f.go(w.k, 'unmet', why, 'bad');
      });
      f.set('systems', sys); f.set('over', s.arch === 'poly' && !s.big ? 1 : 0);
      f.plan({ pg: 'PostgreSQL: orders, catalog (JSONB), search (pg_trgm), sessions, analytics', pgwh: 'PostgreSQL: OLTP + catalog + search + sessions\n  └─ CDC → warehouse: analytics', poly: 'PostgreSQL: orders, catalog\nRedis: sessions, carts\nOpenSearch: product search\nWarehouse (via CDC): analytics' }[s.arch]);
      f.bars([['Served well', WL.filter(w => verdict[w.k][0]).length, 'dd-bar-now'], ['Systems', sys, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.met < 5, (s, r) => (5 - r.totals.met) + ' workloads are struggling: ' + (s.big ? 'at 50× traffic, specialised stores earn their keep.' : 'heavy analytics on the production database hurts customers.')],
      [(s, r) => r.totals.over, 'Four systems for three engineers, at a traffic level PostgreSQL and a warehouse handle easily. Every extra database adds backups, upgrades, monitoring and on-call.']
    ],
    missions: [
      { id: 'now', text: 'Today: all 5 served with the <b>fewest systems</b>', test: (s, r) => !s.big && r.totals.met === 5 && r.totals.systems === 2 },
      { id: 'scale', text: 'At 50×: all 5 served', test: (s, r) => s.big && r.totals.met === 5 },
      { id: 'over', text: 'See <b>over-engineering</b> for today\'s traffic', test: (s, r) => r.totals.over === 1 }
    ]
  });

  D.sql.push(
    { id: 'classify', challenge: 'Capacity planning for self-hosted servers: percentage of disk used per host (integer). Order by host.', sql: 'SELECT host, used_gb * 100 / capacity_gb AS used_pct\nFROM servers\nORDER BY host;' },
    { id: 'distsql', challenge: 'A ledger invariant that must hold on any architecture: the total balance across all accounts.', sql: 'SELECT SUM(balance) AS total_balance, COUNT(*) AS accounts\nFROM accounts;' },
    { id: 'kvdoc', challenge: 'The access pattern a partition key serves: customer 1\'s orders, newest first.', sql: 'SELECT id, day_no, status\nFROM orders\nWHERE customer_id = 1\nORDER BY day_no DESC, id DESC;' },
    { id: 'widegraph', challenge: 'A graph question in SQL: nodes exactly two hops from node 1 (friends of friends).', sql: 'SELECT DISTINCT e2.dst AS node\nFROM edges e1\nJOIN edges e2 ON e2.src = e1.dst\nWHERE e1.src = 1\nORDER BY node;' },
    { id: 'choosedb', challenge: 'Is a cache worth it? Cache hit ratio in percent (one decimal) for each sample.', sql: 'SELECT hits, reads, ROUND(hits * 100.0 / (hits + reads), 1) AS hit_pct\nFROM metrics\nORDER BY hits DESC;' }
  );
})();
