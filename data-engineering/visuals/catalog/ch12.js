// Chapter 12 · Specialised databases: dioramas and SQL workshops.
(function () {
  'use strict';
  const D = window.DIORAMA = window.DIORAMA || {};
  D.labs = D.labs || []; D.sql = D.sql || [];
  const r1 = x => Math.round(x * 10) / 10;

  // ---------- 1. Time series and geospatial ----------
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function tsLayout(s) {
    const raw = s.comp ? 6 : 60;
    const groups = [{ k: 'raw', name: 'raw readings, per second (' + (s.comp ? 'compressed' : 'uncompressed') + ')', files: MONTHS.map((m, i) => {
      const dropped = s.keep === '30d' && i < 11;
      return { k: 'm' + i, name: m, info: '<p>' + (dropped ? 'Dropped by the 30-day retention policy.' : raw + ' GB of per-second readings from 5,000 hosts.') + '</p>',
        chunks: [{ k: 'm' + i + 'c', label: dropped ? 'dropped' : raw + ' GB', col: dropped ? -1 : 1, size: dropped ? 0.05 : (s.comp ? 0.5 : 2.4) }] };
    }) }];
    if (s.roll) groups.push({ k: 'roll', name: 'hourly rollups (continuous aggregate)', files: MONTHS.map((m, i) => ({ k: 'h' + i, name: m, info: '<p>One row per host per hour: min, max, avg. 50 MB.</p>', chunks: [{ k: 'h' + i + 'c', label: '50 MB', col: 4, size: 0.15 }] })) });
    return { groups };
  }
  D.labs.push({
    id: 'timegeo', kind: 'files', kicker: 'Time series', title: 'Keep a year of metrics without keeping every second',
    brief: '5,000 hosts send a reading every second: about <b>60 GB a month</b> uncompressed. The dashboard draws a <b>one-year hourly chart</b>. Make it cover all 12 months, read <b>under 5 GB</b>, and keep storage <b>under 100 GB</b>.',
    unitHeight: 1, rebuildOn: ['comp', 'roll', 'keep'],
    inputs: [
      { key: 'comp', type: 'toggle', label: 'Compress raw chunks (columnar, delta encoding)' },
      { key: 'roll', type: 'toggle', label: 'Keep hourly rollups (continuous aggregate)' },
      { key: 'keep', type: 'seg', label: 'Raw data retention', options: [['all', 'Keep forever'], ['30d', 'Drop raw after 30 days']] }
    ],
    defaults: { comp: false, roll: false, keep: 'all' },
    layout: tsLayout,
    stats: [['covered', 'Months on the chart', 'of 12'], ['gb', 'GB read by the chart'], ['store', 'Storage', 'GB']],
    headline: 'gb',
    read(s, L, f) {
      const raw = s.comp ? 6 : 60; let gb = 0, covered = 0;
      MONTHS.forEach((m, i) => {
        const dropped = s.keep === '30d' && i < 11;
        if (s.roll) { gb += 0.05; covered++; f.read('h' + i + 'c', m + ': read 50 MB of hourly rollups, already aggregated.', 'hit'); f.skip('m' + i + 'c', m + ': raw seconds are not needed for an hourly chart.'); return; }
        if (dropped) { f.mark(['m' + i + 'c'], 'miss', m + ': raw data was dropped and no rollup exists. This month is blank on the chart.'); return; }
        gb += raw; covered++; f.read('m' + i + 'c', m + ': scan ' + raw + ' GB of per-second rows and average them per hour.', 'scan');
      });
      const store = (s.keep === '30d' ? raw : raw * 12) + (s.roll ? 0.6 : 0);
      f.set('covered', covered); f.set('gb', r1(gb)); f.set('store', r1(store));
      f.plan((s.roll ? "CREATE MATERIALIZED VIEW metrics_hourly WITH (timescaledb.continuous) AS\nSELECT time_bucket('1 hour', ts) AS hour, host, avg(v), max(v)\nFROM metrics GROUP BY 1, 2;\n" : '') + (s.comp ? "ALTER TABLE metrics SET (timescaledb.compress);\n" : '') + (s.keep === '30d' ? "SELECT add_retention_policy('metrics', INTERVAL '30 days');" : '-- raw rows kept forever'));
      f.bars([['GB read', r1(gb), 'dd-bar-now'], ['Storage GB', r1(store), 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.covered < 12, 'Retention dropped raw data with no rollup kept: 11 months are missing from the chart. Build rollups before deleting raw data.'],
      [(s, r) => r.totals.gb > 5, (s, r) => 'The chart scans ' + r.totals.gb + ' GB of per-second rows on every load. Pre-aggregate with rollups.'],
      [(s, r) => r.totals.store > 100, (s, r) => r.totals.store + ' GB of storage. Compress raw chunks or drop old raw data once rollups exist.']
    ],
    missions: [
      { id: 'all', text: '12 months, under 5 GB read, under 100 GB stored', test: (s, r) => r.totals.covered === 12 && r.totals.gb <= 5 && r.totals.store <= 100 },
      { id: 'lost', text: 'See retention <b>erase history</b>', test: (s, r) => r.totals.covered < 12 },
      { id: 'comp', text: 'Shrink raw storage <b>10×</b> with compression', test: s => s.comp && !s.roll }
    ]
  });

  // ---------- 2. Search and vector databases ----------
  const QUERIES = [
    { k: 'q1', label: '"wireless headphones"', kind: 'exact words' },
    { k: 'q2', label: '"wireles headphnes"', kind: 'typos' },
    { k: 'q3', label: '"something to block noise on a plane"', kind: 'meaning, no shared words' },
    { k: 'q4', label: '"SKU-88213"', kind: 'an exact product code' }
  ];
  const FOUND = {
    like: { q1: [1, 'LIKE \'%wireless headphones%\' matches titles containing the exact phrase.'], q2: [0, 'LIKE needs the exact characters: misspelled words match nothing.'], q3: [0, 'No title contains those words: nothing found.'], q4: [1, 'The code appears exactly in the SKU column.'] },
    fts: { q1: [1, 'Full-text search tokenises and ranks by BM25: headphone titles come first.'], q2: [1, 'Fuzzy matching (edit distance 1–2) corrects both typos.'], q3: [0, 'Keyword search needs shared words: "noise-cancelling headphones" shares none with this query.'], q4: [1, 'An exact keyword match on the SKU field.'] },
    vector: { q1: [1, 'The query embedding is close to headphone product embeddings.'], q2: [1, 'Embeddings of slightly misspelled text still land near the right products.'], q3: [1, 'Nearest neighbours by meaning: noise-cancelling headphones and earplugs.'], q4: [0, 'Product codes carry no meaning: the nearest vectors are random products with similar-looking codes.'] },
    hybrid: { q1: [1, 'Both keyword and vector results agree; fused by reciprocal rank.'], q2: [1, 'Fuzzy keywords and vectors both find it.'], q3: [1, 'The vector side finds it by meaning.'], q4: [1, 'The keyword side finds the exact code.'] }
  };
  D.labs.push({
    id: 'searchvec', kind: 'flow', kicker: 'Search and vectors', title: 'Make product search understand what shoppers mean',
    brief: 'A shop has <b>5 million products</b>. Four typical searches arrive: exact words, typos, a description with no shared words, and an exact product code. Find the right product for <b>all four</b> in under <b>200 ms</b>.',
    queueName: 'Searches', probeTag: 'Search', speed: 620, rebuildOn: [],
    records: QUERIES.map(q => ({ k: q.k, label: q.label, fields: { tests: q.kind } })),
    stations: s => [{ k: 'eng', name: { like: 'SQL LIKE', fts: 'Full-text index (BM25)', vector: 'Vector index (embeddings)', hybrid: 'Keyword + vector (hybrid)' }[s.mode], color: 0x2f6f8f }],
    sinks: [{ k: 'found', name: 'Right product found' }, { k: 'miss', name: 'Not found', color: 0xb5674a }],
    inputs: [
      { key: 'mode', type: 'seg', label: 'Search with', options: [['like', '<code>LIKE \'%…%\'</code>'], ['fts', 'Full-text search'], ['vector', 'Vector similarity'], ['hybrid', 'Hybrid (both)']] },
      { key: 'ann', type: 'toggle', label: 'Use an approximate nearest-neighbour index (HNSW)' }
    ],
    defaults: { mode: 'like', ann: false },
    stats: [['found', 'Searches answered', 'of 4'], ['ms', 'Time per search', 'ms']],
    headline: 'found',
    process(s, f) {
      const vec = s.mode === 'vector' || s.mode === 'hybrid';
      const ms = { like: 2400, fts: 25, vector: s.ann ? 15 : 1200, hybrid: s.ann ? 35 : 1220 }[s.mode];
      QUERIES.forEach(q => {
        f.go(q.k, 'eng', q.label + ' (' + q.kind + ').');
        const [ok, why] = FOUND[s.mode][q.k];
        if (ok) { f.add('found'); f.go(q.k, 'found', why, 'hit'); } else f.go(q.k, 'miss', why, 'bad');
      });
      f.set('ms', ms.toLocaleString('en-US'));
      f.set('slow', ms > 200 ? 1 : 0);
      f.note(s.mode === 'like' ? 'A leading % cannot use a B-tree index: every search scans 5 million titles.' : vec ? (s.ann ? 'HNSW visits a few thousand vectors instead of 5 million, at about 98% recall.' : 'Without an index, every search compares the query with all 5 million vectors.') : 'An inverted index maps each word to the products that contain it.');
      f.plan({ like: "SELECT * FROM products WHERE title LIKE '%' || :q || '%';", fts: "SELECT * FROM products\nWHERE search @@ websearch_to_tsquery(:q)\nORDER BY ts_rank(search, websearch_to_tsquery(:q)) DESC LIMIT 20;", vector: "SELECT * FROM products\nORDER BY embedding <=> :query_embedding LIMIT 20;" + (s.ann ? "\n-- CREATE INDEX ON products USING hnsw (embedding vector_cosine_ops);" : ''), hybrid: "-- keyword top 50 + vector top 50, fused by reciprocal rank:\n-- score = 1/(60 + rank_kw) + 1/(60 + rank_vec)" + (s.ann ? "\n-- vector side uses an HNSW index" : '') }[s.mode]);
      f.bars([['ms', ms, 'dd-bar-now'], ['Budget', 200, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.found < 4, (s, r) => (4 - r.totals.found) + ' search' + (4 - r.totals.found > 1 ? 'es find' : ' finds') + ' the wrong products: ' + ({ like: 'LIKE matches exact characters only.', fts: 'keywords cannot match meaning.', vector: 'vectors cannot match exact codes.' })[s.mode]],
      [(s, r) => r.totals.slow, (s, r) => 'Each search takes ' + r.totals.ms + ' ms: ' + (s.mode === 'like' ? 'a full scan of every title.' : 'a brute-force comparison with 5 million vectors. Add an ANN index.')]
    ],
    missions: [
      { id: 'all', text: 'All 4 found in <b>under 200 ms</b>', test: (s, r) => r.totals.found === 4 && !r.totals.slow },
      { id: 'code', text: 'See vector search <b>miss an exact code</b>', test: s => s.mode === 'vector' },
      { id: 'meaning', text: 'See keywords <b>miss the meaning</b>', test: s => s.mode === 'fts' }
    ]
  });

  // ---------- 3. OLTP, OLAP and HTAP ----------
  const WORK = [
    { k: 'checkout', label: 'Checkout: insert 1 order (2,000 a second)' },
    { k: 'lookup', label: 'Order status page: fetch 1 order by id' },
    { k: 'report', label: 'Revenue by month over 2 years (500M rows)' },
    { k: 'live', label: 'Fraud dashboard: last hour\'s orders by region' }
  ];
  const ARCH = {
    row: { name: 'Row-store OLTP database only', sys: 1, fresh: 'live', checkout: [1, 'Row store: one row written to one page and the WAL: 2 ms.'], lookup: [1, 'B-tree index on id: 1 ms.'], report: [0, 'Scans 500 million rows, every column, on the production database: 9 minutes, and checkout slows down meanwhile.'], live: [0, 'An hourly aggregate on the OLTP database competes with checkout at peak.'] },
    col: { name: 'Columnar warehouse only', sys: 1, fresh: 'live', checkout: [0, 'Warehouses batch writes into large immutable files: 2,000 single-row inserts a second queue up and conflict.'], lookup: [0, 'No row-level index: fetching one order prunes files but still takes about 400 ms.'], report: [1, 'Reads only month and amount columns, compressed: 3 seconds.'], live: [1, 'Fast aggregates over recent data.'] },
    etl: { name: 'OLTP + warehouse loaded nightly', sys: 2, fresh: 'up to 24 hours', checkout: [1, 'OLTP handles transactions.'], lookup: [1, 'OLTP index lookup.'], report: [1, 'The warehouse scans columns: 3 seconds.'], live: [0, 'The warehouse is loaded at 02:00: the fraud dashboard shows yesterday.'] },
    cdc: { name: 'OLTP + warehouse fed by CDC', sys: 2, fresh: 'about 1 minute', checkout: [1, 'OLTP handles transactions.'], lookup: [1, 'OLTP index lookup.'], report: [1, 'The warehouse scans columns: 3 seconds.'], live: [1, 'Changes stream into the warehouse within a minute.'] },
    htap: { name: 'HTAP database (row + column replicas)', sys: 1, fresh: 'seconds', checkout: [1, 'Row-store nodes handle transactions.'], lookup: [1, 'Row-store index lookup.'], report: [1, 'Column-store replicas (kept in sync from the log) answer the scan.'], live: [1, 'Column replicas lag by seconds.'] }
  };
  D.labs.push({
    id: 'oltpolap', kind: 'flow', kicker: 'OLTP vs OLAP', title: 'Serve checkouts and reports without one hurting the other',
    brief: 'One shop, four workloads: fast single-row writes and reads (<b>OLTP</b>), big scans over history (<b>OLAP</b>), and a fraud dashboard that needs data <b>within minutes</b>. Pick an architecture that serves all four.',
    queueName: 'Workloads', probeTag: 'Workload', speed: 620, rebuildOn: ['arch'],
    records: WORK.map(w => ({ k: w.k, label: w.label })),
    stations: s => [{ k: 'db', name: ARCH[s.arch].name, color: 0x2f6f8f }],
    sinks: [{ k: 'met', name: 'Served well' }, { k: 'unmet', name: 'Struggling', color: 0xb5674a }],
    inputs: [{ key: 'arch', type: 'seg', label: 'Architecture', options: [['row', 'OLTP only'], ['col', 'Warehouse only'], ['etl', 'OLTP + nightly ETL'], ['cdc', 'OLTP + CDC to warehouse'], ['htap', 'HTAP database']] }],
    defaults: { arch: 'row' },
    stats: [['met', 'Workloads served', 'of 4'], ['fresh', 'Analytics freshness'], ['sys', 'Systems to run']],
    headline: 'met',
    process(s, f) {
      const A = ARCH[s.arch];
      WORK.forEach(w => {
        f.go(w.k, 'db', w.label + '.');
        if (A[w.k][0]) { f.add('met'); f.go(w.k, 'met', A[w.k][1], 'hit'); } else f.go(w.k, 'unmet', A[w.k][1], 'bad');
      });
      f.set('fresh', A.fresh); f.set('sys', A.sys);
      f.plan({ row: 'app → PostgreSQL (orders, reports, dashboards)', col: 'app → warehouse (everything)', etl: 'app → PostgreSQL\n02:00 batch ETL → warehouse → reports, dashboards', cdc: 'app → PostgreSQL → WAL → Debezium → Kafka → warehouse\n                                       (≈1 min behind)', htap: 'app → TiDB / SingleStore / AlloyDB\n  row store (TiKV) ← log → column replicas (TiFlash)' }[s.arch]);
      f.bars([['Served', WORK.filter(w => A[w.k][0]).length, 'dd-bar-now'], ['Needed', 4, 'dd-bar-ref']]);
    },
    warn: [[(s, r) => r.totals.met < 4, s => ({ row: 'Row stores are built for single-row work: big scans and dashboards on the production database slow down checkout.', col: 'Column stores are built for scans: high-rate single-row writes and point lookups are slow.', etl: 'A nightly load leaves the fraud dashboard a day behind.' })[s.arch]]],
    missions: [
      { id: 'cdc', text: 'Serve all 4 with <b>OLTP + a warehouse</b>', test: (s, r) => r.totals.met === 4 && s.arch === 'cdc' },
      { id: 'htap', text: 'Serve all 4 with <b>one HTAP system</b>', test: (s, r) => r.totals.met === 4 && s.arch === 'htap' },
      { id: 'mix', text: 'See OLAP <b>hurt checkout</b> on a row store', test: s => s.arch === 'row' }
    ]
  });

  D.sql.push(
    { id: 'timegeo', challenge: 'Time bucketing, the core of time-series rollups: events per 10-minute bucket of event time.', sql: 'SELECT (event_min / 10) * 10 AS bucket_start, COUNT(*) AS events\nFROM events\nGROUP BY bucket_start\nORDER BY bucket_start;' },
    { id: 'searchvec', challenge: 'Keyword search the simple way: grants on objects whose name contains "order".', sql: "SELECT role_name, object_name, permission\nFROM grants_log\nWHERE object_name LIKE '%order%'\nORDER BY role_name;" },
    { id: 'oltpolap', challenge: 'An OLAP-style query: paid revenue in cents per day, with a running total.', sql: "SELECT day_no, SUM(cents) AS cents,\n       SUM(SUM(cents)) OVER (ORDER BY day_no) AS running\nFROM orders\nWHERE status = 'paid'\nGROUP BY day_no\nORDER BY day_no;" }
  );
})();
