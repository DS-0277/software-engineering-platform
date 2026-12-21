// Chapter 13 · Storage engines: dioramas and SQL workshops.
(function () {
  'use strict';
  const D = window.DIORAMA = window.DIORAMA || {};
  D.labs = D.labs || []; D.sql = D.sql || [];

  // ---------- 1. Pages, heaps and the write-ahead log ----------
  const COMMITS = [1, 2, 3, 4, 5].map(i => ({ k: 'c' + i, label: 'COMMIT payment ' + i, i }));
  D.labs.push({
    id: 'pages', kind: 'flow', kicker: 'Write-ahead log', title: 'Survive a power cut in the middle of a write',
    brief: 'Five payments commit, then the power fails while dirty 8 KB pages are still being written to disk. Choose how commits are made durable. The bank needs <b>every acknowledged payment</b> to survive, at a reasonable commit time.',
    queueName: 'Commits', probeTag: 'Commit', speed: 560, rebuildOn: ['wal'],
    records: COMMITS,
    stations: s => (s.wal ? [{ k: 'log', name: 'WAL buffer → WAL file', color: 0x2f6f8f }] : []).concat([{ k: 'pool', name: 'Buffer pool (dirty pages)' }]),
    sinks: [{ k: 'safe', name: 'Survived the crash' }, { k: 'lost', name: 'Lost or corrupt', color: 0xb5674a }],
    inputs: [
      { key: 'wal', type: 'toggle', label: 'Write-ahead log (log first, pages later)' },
      { key: 'sync', type: 'seg', label: 'Flush the log to disk', options: [['commit', 'On every commit'], ['group', 'Group commit (batch of commits)'], ['async', 'Asynchronously, every 200 ms']] },
      { key: 'crash', type: 'toggle', label: 'Power fails after commit 5' }
    ],
    defaults: { wal: false, sync: 'commit', crash: true },
    stats: [['safe', 'Acknowledged payments kept', 'of 5'], ['ms', 'Commit time'], ['torn', 'Torn pages']],
    headline: 'safe',
    process(s, f) {
      let torn = 0;
      const ms = !s.wal ? 9 : { commit: 2, group: 0.6, async: 0.1 }[s.sync];
      COMMITS.forEach(c => {
        if (s.wal) {
          f.go(c.k, 'log', 'Append the change record to the WAL' + (s.sync === 'async' ? '; acknowledge before it reaches disk.' : s.sync === 'group' ? ' and flush it together with other commits waiting at the same moment.' : ' and fsync it before acknowledging.'));
          f.go(c.k, 'pool', 'Change the 8 KB page in memory; it is written to disk later by the checkpointer.');
        } else f.go(c.k, 'pool', 'No log: write the changed 8 KB data pages straight to disk, then acknowledge.');
        const lostAsync = s.wal && s.sync === 'async' && c.i >= 4;
        const tornHere = !s.wal && c.i === 5;
        if (!s.crash) { f.add('safe'); f.go(c.k, 'safe', 'No crash: the change is on disk eventually.', 'hit'); return; }
        if (lostAsync) f.go(c.k, 'lost', 'Acknowledged, but its log record was still in memory: lost in the crash.', 'bad');
        else if (tornHere) { torn++; f.go(c.k, 'lost', 'The power failed halfway through writing the 8 KB page (disks write 4 KB atomically): the page is torn and the table is corrupt.', 'bad'); }
        else { f.add('safe'); f.go(c.k, 'safe', s.wal ? 'On restart, recovery replays the WAL from the last checkpoint and rebuilds the page.' : 'Its page was fully written before the crash.', 'hit'); }
      });
      f.set('ms', ms + ' ms'); f.set('torn', torn);
      f.plan(!s.wal ? '-- no log: random page writes on every commit' : "wal_level = replica\nsynchronous_commit = " + (s.sync === 'async' ? 'off' : 'on') + (s.sync === 'group' ? '\ncommit_delay = 10   -- microseconds, group commit' : '') + '\nfull_page_writes = on   -- protects against torn pages');
      f.bars([['Commit ms', ms, 'dd-bar-now'], ['Budget ms', 3, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.torn > 0, 'Without a log, a crash mid-write leaves a torn page: half old, half new. The database cannot tell what the page should contain.'],
      [(s, r) => r.totals.safe < 5, 'Asynchronous commit acknowledged payments 4 and 5 before their log records were on disk. Fast, but the last 200 ms of commits can vanish.'],
      [(s, r) => !s.wal, 'Writing whole data pages on every commit is slow (random I/O). Logging is sequential and small.']
    ],
    missions: [
      { id: 'safe', text: 'Keep <b>all 5</b> through the crash, under 3 ms', test: (s, r) => s.crash && r.totals.safe === 5 && s.wal },
      { id: 'torn', text: 'See a <b>torn page</b>', test: (s, r) => r.totals.torn > 0 },
      { id: 'async', text: 'See async commit <b>lose acknowledged work</b>', test: (s, r) => s.wal && s.sync === 'async' && s.crash }
    ]
  });

  // ---------- 2. B-tree indexes (the sample lab) ----------
  D.labs.push({
    id: 'btree', kind: 'btree', kicker: 'B-tree index', title: 'Find one order among 120 without reading every page',
    brief: '120 orders sit in 15 table pages in the order they arrived. Find them with and without a <b>B+tree index</b> on <code>order_id</code>, and change how many keys fit on each index page.',
    amount: 800,
    warn: [
      [(s, r) => !r.usedIndex && s.query !== 'amount', 'No index: the database reads all 15 table pages and checks all 120 rows to find what an index finds in a few reads.'],
      [(s, r) => s.query === 'amount', 'The index is on order_id, not amount: it cannot help. The database scans every page.']
    ],
    missions: [
      { id: 'point', text: 'Find one order in <b>4 page reads or fewer</b>', test: (s, r) => s.query === 'point' && r.usedIndex && r.total <= 4 },
      { id: 'range', text: 'Walk a <b>range</b> along the linked leaves', test: (s, r) => s.query === 'range' && r.usedIndex },
      { id: 'flat', text: 'Raise the fan-out until the tree is <b>2 levels</b>', test: (s, r) => r.height === 2 }
    ]
  });

  // ---------- 3. Index types beyond the B-tree ----------
  const IQ = [
    ['jsonq', 'Products whose JSONB attributes contain {"color": "red"}', 'gin', { btree: 'A B-tree compares whole values: it cannot look inside a JSON document.', hash: 'A hash index matches whole values only.', gin: 'GIN indexes every key and value inside each document: containment is a lookup.', gist: 'GiST can index some document types, but GIN is the standard for JSONB containment.', brin: 'BRIN stores min/max per block range: useless for document contents.' }],
    ['timeq', 'Rows from the last hour of a 2 TB append-only log table', 'brin', { btree: 'Works, but the B-tree on 20 billion timestamps is about 400 GB.', hash: 'Hash indexes cannot do ranges.', gin: 'GIN is for values inside composite data, not ranges.', gist: 'GiST could, but it is large and slow to build here.', brin: 'Rows arrive in time order, so each block range covers a narrow time window: a few hundred KB of summaries skip almost everything.' }],
    ['geoq', 'Restaurants within 1 km of a point', 'gist', { btree: 'A B-tree orders one dimension: it cannot search 2-D space.', hash: 'Hash cannot do distance.', gin: 'GIN does not index spatial shapes.', gist: 'GiST (an R-tree style index) stores bounding boxes and finds nearby shapes.', brin: 'BRIN only helps if rows are physically ordered by location.' }],
    ['eqq', 'Sessions by token = \'a8f3…\' (equality only, 64-char keys)', 'hash', { btree: 'Works well too; slightly larger for long keys.', hash: 'Hash indexes store a 4-byte hash per key: compact and fast for equality only.', gin: 'GIN is for composite values.', gist: 'GiST is for geometric and range types.', brin: 'Tokens are random: block ranges span everything.' }],
    ['textq', 'Articles containing the words "refund policy"', 'gin', { btree: 'B-trees cannot search inside text.', hash: 'Hash matches whole values only.', gin: 'GIN on a tsvector is an inverted index: each word lists its articles.', gist: 'GiST can index tsvector but is lossy and slower to search than GIN.', brin: 'BRIN cannot search words.' }]
  ];
  const ITYPES = [['btree', 'B-tree'], ['hash', 'Hash'], ['gin', 'GIN'], ['gist', 'GiST'], ['brin', 'BRIN']];
  D.labs.push({
    id: 'idxtypes', kind: 'flow', kicker: 'Index types', title: 'Pick the right index for each kind of query',
    brief: 'A B-tree is the default, but not the best tool for every question. Choose an index type for each of five PostgreSQL queries so that every one is fast and the index is not wastefully large.',
    queueName: 'Queries', probeTag: 'Query', speed: 600, rebuildOn: [],
    records: IQ.map(([k, label]) => ({ k, label })),
    stations: [{ k: 'idx', name: 'Chosen indexes' }],
    sinks: [{ k: 'good', name: 'Best fit' }, { k: 'weak', name: 'Cannot help, or wasteful', color: 0xb5674a }],
    inputs: IQ.map(([k, label]) => ({ key: k, type: 'seg', label: label.replace(/'/g, '\''), options: ITYPES })),
    defaults: { jsonq: 'btree', timeq: 'btree', geoq: 'btree', eqq: 'btree', textq: 'btree' },
    stats: [['good', 'Best-fit indexes', 'of 5']],
    headline: 'good',
    process(s, f) {
      const miss = [];
      IQ.forEach(([k, label, best, why]) => {
        const okAlso = k === 'eqq' && s[k] === 'btree';
        f.go(k, 'idx', 'Index type: ' + ITYPES.find(t => t[0] === s[k])[1] + '.');
        if (s[k] === best || okAlso) { f.add('good'); f.go(k, 'good', why[s[k]], 'hit'); }
        else { miss.push(label.split(' ')[0].toLowerCase()); f.go(k, 'weak', why[s[k]], 'bad'); }
      });
      f.set('miss', miss.length);
      f.plan(IQ.map(([k]) => 'CREATE INDEX ON ' + { jsonq: 'products USING ' + s[k] + ' (attrs)', timeq: 'log USING ' + s[k] + ' (ts)', geoq: 'restaurants USING ' + s[k] + ' (location)', eqq: 'sessions USING ' + s[k] + ' (token)', textq: 'articles USING ' + s[k] + " (to_tsvector('english', body))" }[k] + ';').join('\n'));
      f.bars([['Best fit', 5 - miss.length, 'dd-bar-now'], ['Queries', 5, 'dd-bar-ref']]);
    },
    warn: [[(s, r) => r.totals.miss > 0, (s, r) => r.totals.miss + ' index' + (r.totals.miss > 1 ? 'es do' : ' does') + ' not fit the query: the database falls back to a full scan or keeps a huge index for little benefit.']],
    missions: [
      { id: 'all', text: 'Best fit for <b>all 5</b> queries', test: (s, r) => r.totals.good === 5 },
      { id: 'brin', text: 'Index 2 TB of time-ordered rows in <b>kilobytes</b>', test: s => s.timeq === 'brin' },
      { id: 'gin', text: 'Search <b>inside</b> documents', test: s => s.jsonq === 'gin' }
    ]
  });

  // ---------- 4. LSM trees and compaction ----------
  function lsmLayout(s) {
    const g = [{ k: 'mem', name: 'memtable (in memory)', files: [{ k: 'mt', name: 'memtable', info: '<p>Recent writes, sorted in memory. Flushed to a new SSTable when full.</p>', chunks: [{ k: 'mtc', label: 'keys 1–1000 (recent)', col: 5, size: 0.6 }] }] }];
    if (s.compact === 'none') g.push({ k: 'l0', name: 'level 0: 8 overlapping SSTables', files: Array.from({ length: 8 }, (_, i) => ({ k: 's' + i, name: 'sst-' + (8 - i), info: '<p>Flushed memtable ' + (8 - i) + ': keys from the whole range, sorted inside the file.</p>', chunks: [{ k: 's' + i + 'c', label: 'keys 1–1000', col: 1, size: 1 }] })) });
    else {
      g.push({ k: 'l0', name: 'level 0', files: [{ k: 's0', name: 'sst-9', info: '<p>One fresh flush, not compacted yet.</p>', chunks: [{ k: 's0c', label: 'keys 1–1000', col: 1, size: 1 }] }] });
      g.push({ k: 'l1', name: 'level 1 (no overlap)', files: [0, 1, 2, 3].map(i => ({ k: 'a' + i, name: 'L1-' + (i + 1), info: '<p>Keys ' + (i * 250 + 1) + '–' + (i + 1) * 250 + ', merged and deduplicated.</p>', chunks: [{ k: 'a' + i + 'c', label: 'keys ' + (i * 250 + 1) + '–' + (i + 1) * 250, col: 2, size: 1.6 }] })) });
    }
    return { groups: g };
  }
  D.labs.push({
    id: 'lsm', kind: 'files', kicker: 'LSM tree', title: 'Read one key from a write-optimised store',
    brief: 'An LSM-tree store (RocksDB, Cassandra) turns every write into an append: writes are fast, but a key may live in any of many SSTable files. Read <b>key 742</b>, which was last written long ago, in <b>3 file reads or fewer</b>, without paying too much in rewrites.',
    unitHeight: 0.6, rebuildOn: ['compact'],
    inputs: [
      { key: 'compact', type: 'seg', label: 'Compaction', options: [['none', 'None (files pile up)'], ['level', 'Leveled compaction']] },
      { key: 'bloom', type: 'toggle', label: 'Bloom filter per SSTable (1% false positives)' }
    ],
    defaults: { compact: 'none', bloom: false },
    layout: lsmLayout,
    stats: [['reads', 'SSTables read'], ['wamp', 'Write amplification', 'bytes written per byte of data'], ['samp', 'Space used', '× the live data']],
    headline: 'reads',
    read(s, L, f) {
      let reads = 0;
      f.read('mtc', 'Check the memtable first: key 742 is not there.', 'visit');
      const files = s.compact === 'none' ? Array.from({ length: 8 }, (_, i) => 's' + i + 'c') : ['s0c', 'a2c'];
      files.forEach((k, i) => {
        const last = i === files.length - 1;
        if (s.compact !== 'none' && k === 'a2c') {
          L.groups[2].files.forEach(fl => { if (fl.k !== 'a2') f.skip(fl.k + 'c', 'Level 1 files do not overlap: only the one covering 501–750 can hold key 742.'); });
        }
        if (s.bloom && !last) { f.skip(k, 'The Bloom filter says key 742 is definitely not in this file: skip it without reading.'); return; }
        reads++;
        f.read(k, last ? 'Found key 742 here' + (s.compact === 'none' ? ', in the oldest file.' : ', in level 1.') : 'Read the file\'s index block and search: key 742 is not here.', last ? 'hit' : 'scan');
      });
      const wamp = s.compact === 'none' ? 1 : 10, samp = s.compact === 'none' ? 3.2 : 1.1;
      f.set('reads', reads); f.set('wamp', wamp + '×'); f.set('wampNum', wamp); f.set('samp', samp + '×');
      f.plan((s.compact === 'none' ? '-- no compaction: 8 overlapping files, old versions kept' : 'compaction_style = level   -- merge L0 into non-overlapping L1 ranges') + (s.bloom ? '\nbloom_filter_bits_per_key = 10' : ''));
      f.bars([['Files read', reads, 'dd-bar-now'], ['Files that exist', files.length + (s.compact === 'none' ? 0 : 3), 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.reads > 3, (s, r) => 'One lookup read ' + r.totals.reads + ' SSTables: without compaction, every flush adds a file to check, and old versions waste ' + r.totals.samp + ' the space.'],
      [(s, r) => s.compact === 'none' && s.bloom, 'Bloom filters skip files cheaply, but without compaction files and stale versions keep piling up: 3.2× the space.']
    ],
    missions: [
      { id: 'fast', text: 'Read key 742 in <b>3 files or fewer</b> with compaction', test: (s, r) => r.totals.reads <= 3 && s.compact === 'level' },
      { id: 'bloom', text: 'Skip files with a <b>Bloom filter</b>', test: s => s.bloom },
      { id: 'cost', text: 'See compaction\'s <b>write amplification</b>', test: (s, r) => r.totals.wampNum === 10 }
    ]
  });

  // ---------- 5. Buffer pools and caching ----------
  const REQ = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'];
  D.labs.push({
    id: 'buffer', kind: 'flow', kicker: 'Buffer pool', title: 'Keep the hot pages in memory',
    brief: 'An OLTP database has <b>20 GB of hot pages</b> (recent orders, customers, indexes). Reading a page from memory takes 0.1 ms; from network storage, 2 ms. Size the buffer pool, then let the monthly report scan a 200 GB table while checkouts continue. Keep the hit ratio <b>above 95%</b>.',
    queueName: 'Checkout page reads', probeTag: 'Read', speed: 560, rebuildOn: [],
    records: REQ.map((k, i) => ({ k, label: 'Read hot page ' + (i + 1) })),
    stations: [{ k: 'pool', name: 'Buffer pool', color: 0x2f6f8f }],
    sinks: [{ k: 'hit', name: 'Hit: served from memory' }, { k: 'miss', name: 'Miss: read from storage', color: 0xb5674a }],
    inputs: [
      { key: 'gb', type: 'seg', label: 'Buffer pool size', options: [['8', '8 GB'], ['32', '32 GB'], ['256', '256 GB']] },
      { key: 'scan', type: 'toggle', label: 'Monthly report scans a 200 GB table' },
      { key: 'ring', type: 'toggle', label: 'Scan-resistant caching (ring buffer for big scans)' }
    ],
    defaults: { gb: '8', scan: false, ring: false },
    stats: [['ratio', 'Hit ratio', '%'], ['ms', 'Average page read', 'ms'], ['cost', 'Memory cost', '$ per month']],
    headline: 'ratio',
    process(s, f) {
      const gb = +s.gb; let hits = 0;
      REQ.forEach((k, i) => {
        f.go(k, 'pool', 'Look up the page in the buffer pool\'s hash table.');
        let hit;
        if (gb < 20) hit = i % 5 < 2;
        else if (s.scan && !s.ring && gb < 200) hit = i < 1;
        else hit = true;
        if (hit) { hits++; f.go(k, 'hit', 'Found in memory: 0.1 ms.', 'hit'); }
        else f.go(k, 'miss', gb < 20 ? 'The pool holds only ' + gb + ' GB of the 20 GB hot set: this page was evicted. Read it from storage: 2 ms.' : 'The report\'s scan pushed this hot page out of the pool (least recently used). Read it again from storage: 2 ms.', 'bad');
      });
      const ratio = gb < 20 ? 40 : (s.scan && !s.ring && gb < 200) ? 17 : 99;
      const ms = Math.round((ratio / 100 * 0.1 + (1 - ratio / 100) * 2) * 100) / 100;
      f.set('ratio', ratio); f.set('ms', ms); f.set('cost', (gb * 4).toLocaleString('en-US'));
      if (s.scan) f.note(s.ring ? 'The scan reads through a small ring of 256 KB buffers and never evicts the hot pages.' : gb >= 200 ? 'The pool is big enough to hold the scanned table and the hot set together.' : 'The scan streamed 200 GB through a ' + gb + ' GB pool and evicted almost everything.');
      f.plan('shared_buffers = ' + gb + 'GB' + (s.ring ? '\n-- large sequential scans use a ring buffer (PostgreSQL does this for tables > 1/4 of shared_buffers)' : '') + '\nSELECT blks_hit * 100.0 / (blks_hit + blks_read) FROM pg_stat_database;');
      f.bars([['Hit %', ratio, 'dd-bar-now'], ['Target %', 95, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => +s.gb < 20, 'The pool is smaller than the 20 GB hot set: pages keep evicting each other, and most reads go to storage.'],
      [(s, r) => r.totals.ratio < 95, 'The report\'s scan flushed the hot pages out of memory. Checkout reads now wait on storage: 20× slower.'],
      [(s, r) => +s.gb >= 200, 'A 256 GB pool fixes it by brute force: $1,024 a month of memory to protect a 20 GB hot set.']
    ],
    missions: [
      { id: 'right', text: 'Hit ratio <b>above 95%</b> during the report, with 32 GB', test: (s, r) => s.scan && r.totals.ratio >= 95 && s.gb === '32' },
      { id: 'small', text: 'See a pool <b>smaller than the hot set</b>', test: s => +s.gb < 20 },
      { id: 'pollute', text: 'See a big scan <b>pollute</b> the cache', test: (s, r) => s.scan && r.totals.ratio < 20 }
    ]
  });

  D.sql.push(
    { id: 'pages', challenge: 'Spot a backup or log problem: list failed days and how many succeeded overall.', sql: "SELECT day_no, state,\n       (SELECT COUNT(*) FROM backups WHERE state = 'ok') AS ok_days\nFROM backups\nWHERE state <> 'ok';" },
    { id: 'btree', challenge: 'A point lookup that a primary-key B-tree answers in a few page reads: order 104.', sql: 'SELECT id, customer_id, status, cents\nFROM orders\nWHERE id = 104;' },
    { id: 'idxtypes', challenge: 'Which column would an index help? Count distinct values (selectivity) per column of orders.', sql: 'SELECT COUNT(DISTINCT id) AS ids, COUNT(DISTINCT customer_id) AS customers,\n       COUNT(DISTINCT status) AS statuses, COUNT(*) AS rows_total\nFROM orders;' },
    { id: 'lsm', challenge: 'An LSM read keeps the newest version of each key. Keep the latest version per item.', sql: 'SELECT item, MAX(version_no) AS latest\nFROM versions\nGROUP BY item\nORDER BY item;' },
    { id: 'buffer', challenge: 'The buffer cache hit ratio from counters: percent of reads served from memory (one decimal).', sql: 'SELECT hits, reads, ROUND(hits * 100.0 / (hits + reads), 1) AS hit_pct\nFROM metrics\nORDER BY hit_pct DESC;' }
  );
})();
