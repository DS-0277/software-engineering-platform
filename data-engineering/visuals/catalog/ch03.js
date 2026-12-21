// Chapter 3 · Ingestion: dioramas and SQL workshops.
(function () {
  'use strict';
  const D = window.DIORAMA = window.DIORAMA || {};
  D.labs = D.labs || []; D.sql = D.sql || [];

  // ---------- 1. Landing files in object storage ----------
  const FILES = [
    { k: 'f1', name: 'day=01/part-0.csv', day: 1, rows: 120 },
    { k: 'f2', name: 'day=01/part-1.csv', day: 1, rows: 80 },
    { k: 'f3', name: 'day=01/_SUCCESS', day: 1, marker: true },
    { k: 'f4', name: 'day=02/part-0.csv', day: 2, rows: 150 },
    { k: 'f5', name: 'day=02/part-1.csv', day: 2, rows: 90, partial: true },
    { k: 'f6', name: 'day=01/part-0.csv (sent again)', day: 1, rows: 120, resend: true }
  ];
  D.labs.push({
    id: 'landing', kind: 'flow', kicker: 'Object storage', title: 'Load partner files without half-files or copies',
    brief: 'A partner uploads daily CSV files into a bucket and writes a <code>_SUCCESS</code> marker when a day is complete. Day 2 is still uploading, and the partner re-sends one day 1 file. The table should hold <b>day 1 only: 200 rows</b>.',
    queueName: 'Bucket: landing/orders/', probeTag: 'File',
    records: FILES.map(x => ({ k: x.k, label: x.name, color: x.marker ? 0x7fae6b : x.partial ? 0xd9a77a : x.resend ? 0xc9b2a0 : 0xe9c9a4,
      fields: x.marker ? { key: x.name, size: '0 bytes', meaning: 'day 1 is complete' } : { key: x.name, rows: x.partial ? '90 of 140 (upload in progress)' : x.rows, etag: x.resend ? 'same as the first copy' : 'unique' },
      note: x.partial ? 'Still uploading: the object exists, but is cut off mid-row.' : x.resend ? 'The partner re-sent a file that was already loaded.' : '' })),
    stations: [
      { k: 'list', name: 'List new objects', desc: 'Each run lists the prefix and finds objects it has not seen.' },
      { k: 'gate', name: 'Ready check', desc: 'Decides whether a file may be loaded now.', color: 0x2f6f8f },
      { k: 'ledger', name: 'Load ledger', desc: 'A small table of files already loaded, keyed by path and checksum (etag).', color: 0xc98b5e }
    ],
    sinks: [
      { k: 'table', name: 'raw_orders table', desc: 'Rows the next steps will read.' },
      { k: 'wait', name: 'Waiting', desc: 'Files whose day is not complete yet.', color: 0xb9a88f },
      { k: 'skip', name: 'Skipped copies', desc: 'Files with a path and checksum already in the ledger.', color: 0xb9a88f }
    ],
    inputs: [
      { key: 'trigger', type: 'seg', label: 'Load a file', options: [['any', 'as soon as it appears'], ['marker', 'only after its day has <code>_SUCCESS</code>']] },
      { key: 'ledger', type: 'toggle', label: 'Keep a ledger of loaded files (path + checksum)' }
    ],
    defaults: { trigger: 'any', ledger: false },
    stats: [['rows', 'Rows loaded', 'day 1 has 200'], ['dupes', 'Duplicate rows'], ['partial', 'Rows from a half-written file'], ['waiting', 'Files waiting']],
    headline: 'rows',
    process(s, f) {
      const done = { 1: true, 2: false }, seen = new Set(); let total = 0;
      FILES.forEach(x => {
        f.go(x.k, 'list', x.name + ' is listed as a new object.');
        if (x.marker) { f.go(x.k, 'gate', '_SUCCESS for day 1: the partner says the day is complete.', 'ok'); f.go(x.k, 'skip', 'Markers hold no rows; they only unlock the day.', 'off'); return; }
        f.go(x.k, 'gate', 'Is ' + x.name + ' ready?');
        if (s.trigger === 'marker' && !done[x.day]) { f.add('waiting'); f.go(x.k, 'wait', 'Day ' + x.day + ' has no _SUCCESS yet, so the file waits.', 'off'); return; }
        const id = x.name.replace(' (sent again)', '');
        if (s.ledger) {
          f.go(x.k, 'ledger', 'The ledger is checked for ' + id + '.');
          if (seen.has(id)) { f.go(x.k, 'skip', 'Same path and checksum are already in the ledger: skipped.', 'ok'); return; }
        }
        const copy = seen.has(id); seen.add(id);
        f.add('rows', x.rows); total += x.rows;
        if (copy) f.add('dupes', x.rows);
        if (x.partial) f.add('partial', x.rows);
        if (x.day === 2) f.add('early', x.rows);
        f.go(x.k, 'table', x.rows + ' rows loaded from ' + x.name + (copy ? ': a second copy of rows already loaded.' : x.partial ? ': the file was cut off mid-upload.' : x.day === 2 ? ', but day 2 is not complete yet.' : '.'), copy || x.partial ? 'bad' : x.day === 2 ? 'bad' : 'hit');
      });
      f.plan('for each new object under landing/orders/:\n  ' + (s.trigger === 'marker' ? 'skip unless day=<d>/_SUCCESS exists' : 'load immediately') + '\n  ' + (s.ledger ? 'skip if (path, etag) is in load_ledger\n  insert (path, etag, loaded_at) into load_ledger' : 'no record of what was loaded'));
      f.bars([['Rows loaded', total, 'dd-bar-now'], ['Day 1 truth', 200, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.partial > 0, (s, r) => r.totals.partial + ' rows came from a file that was still uploading, cut off mid-row. Wait for the _SUCCESS marker before loading a day.'],
      [(s, r) => r.totals.early > 0, 'Day 2 rows were loaded before the partner finished the day. Reports will show a half day as if it were complete.'],
      [(s, r) => r.totals.dupes > 0, (s, r) => 'The re-sent file was loaded again: ' + r.totals.dupes + ' duplicate rows. Record each loaded path and checksum, and skip repeats.']
    ],
    missions: [
      { id: 'right', text: 'Load exactly <b>200 rows</b>, day 1 only', test: (s, r) => r.totals.rows === 200 && r.totals.dupes === 0 },
      { id: 'half', text: 'Watch a <b>half-written file</b> get loaded', test: (s, r) => r.totals.partial > 0 },
      { id: 'skip', text: 'See the ledger <b>skip the re-sent file</b>', test: s => s.ledger && s.trigger === 'marker' }
    ]
  });

  // ---------- 2. Pulling from APIs ----------
  D.labs.push({
    id: 'api', kind: 'flow', kicker: 'APIs', title: 'Page through an API while new orders arrive',
    brief: 'The payments API returns orders 3 per page. Ten orders exist when the job starts; <b>order 11 is created</b> between page 1 and page 2. Page 3 first answers <code>429 Too Many Requests</code>. Get all <b>11 orders, once each</b>.',
    queueName: 'Payments API', probeTag: 'Request', speed: 560,
    records: Array.from({ length: 11 }, (_, i) => ({ k: 'o' + (i + 1), label: 'Order ' + (i + 1), color: i === 10 ? 0x9fc2e0 : 0xe9c9a4,
      fields: { id: i + 1, created_at: '10:' + String(2 * i).padStart(2, '0') }, note: i === 10 ? 'Created while the job was paging.' : '' })),
    stations: [
      { k: 'req', name: 'Page request', desc: 'Asks the API for the next page.' },
      { k: 'limit', name: 'Rate limiter', desc: 'The API allows a few calls per second and answers 429 when you go faster.', color: 0x2f6f8f },
      { k: 'stage', name: 'Stage + dedupe', desc: 'Writes the page to a staging table.', color: 0xc98b5e }
    ],
    sinks: [
      { k: 'table', name: 'payments_raw', desc: 'Rows fetched from the API.' },
      { k: 'dup', name: 'Fetched twice', desc: 'Rows that came back on two pages.', color: 0xb5674a },
      { k: 'lost', name: 'Never fetched', desc: 'Rows the job did not see.', color: 0xb9a88f }
    ],
    inputs: [
      { key: 'paging', type: 'seg', label: 'Pagination', options: [['offset', '<code>?offset=6&limit=3</code>, newest first'], ['cursor', '<code>?after_id=6&limit=3</code>, oldest first']] },
      { key: 'retry', type: 'toggle', label: 'On 429, wait (Retry-After) and try again' }
    ],
    defaults: { paging: 'offset', retry: false },
    stats: [['unique', 'Unique orders', 'there are 11'], ['dup', 'Fetched twice'], ['lost', 'Missed'], ['calls', 'API calls']],
    headline: 'unique',
    process(s, f) {
      let list = Array.from({ length: 10 }, (_, i) => i + 1); // ids that exist
      const got = new Set(); let page = 0, failed = false;
      const fetchPage = () => {
        if (s.paging === 'offset') { const desc = list.slice().sort((a, b) => b - a); return desc.slice(page * 3, page * 3 + 3); }
        const after = page === 0 ? 0 : cursor; return list.filter(id => id > after).slice(0, 3);
      };
      let cursor = 0;
      while (!failed) {
        const ids = fetchPage();
        if (!ids.length) break;
        f.add('calls');
        if (page === 2) {
          f.go('o' + ids[0], 'limit', 'Page 3: the API answers 429 Too Many Requests.', 'bad');
          if (!s.retry) { failed = true; break; }
          f.add('calls');
          f.go('o' + ids[0], 'req', 'Waited 2 s as Retry-After asked, then requested page 3 again.');
        }
        ids.forEach(id => {
          f.go('o' + id, 'req', 'Page ' + (page + 1) + (s.paging === 'offset' ? ' (offset ' + page * 3 + ')' : ' (after id ' + cursor + ')') + ' returns order ' + id + '.');
          f.go('o' + id, 'stage', 'Order ' + id + ' is staged.');
          if (got.has(id)) { f.add('dup'); f.go('o' + id, 'dup', 'Order ' + id + ' was already fetched on an earlier page: the list shifted under the offset.', 'bad'); }
          else { got.add(id); f.add('unique'); f.go('o' + id, 'table', 'Order ' + id + ' stored.', 'hit'); }
        });
        cursor = Math.max(cursor, ...ids);
        page++;
        if (page === 1) { list.push(11); }
      }
      list.forEach(id => { if (!got.has(id)) { f.add('lost'); f.go('o' + id, 'lost', 'Order ' + id + (failed ? ' was never requested: the job stopped at the 429.' : ' slid past the offsets and was never returned.'), 'off'); } });
      f.plan(s.paging === 'offset'
        ? 'GET /orders?sort=-created_at&limit=3&offset=0\nGET /orders?sort=-created_at&limit=3&offset=3\n...\n-- a new order shifts every later offset by one'
        : 'GET /orders?sort=id&limit=3&after_id=0\nGET /orders?sort=id&limit=3&after_id=3\n...\n-- save the last id: the next run starts from it');
      f.bars([['Unique', got.size, 'dd-bar-now'], ['Exist', 11, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.lost > 0 && !s.retry, (s, r) => 'The job gave up on the 429 and ' + r.totals.lost + ' orders were never fetched. Honour Retry-After and back off, then retry.'],
      [(s, r) => r.totals.dup > 0 || r.totals.lost > 0, 'Order 11 was inserted at the top of a newest-first list, so every later offset moved by one: one order came back twice and order 11 was missed. Page with a cursor on a stable key.']
    ],
    missions: [
      { id: 'all', text: 'Fetch all <b>11 orders</b> exactly once', test: (s, r) => r.totals.unique === 11 && r.totals.dup === 0 },
      { id: 'shift', text: 'See an offset page return a <b>duplicate</b>', test: (s, r) => r.totals.dup > 0 },
      { id: 'retry', text: 'Survive the <b>429</b>', test: s => s.retry }
    ]
  });

  // ---------- 3. Change data capture ----------
  const CHANGES = [
    { k: 'c1', what: 'INSERT order 201', kind: 'insert', upd: 10, commit: 10 },
    { k: 'c2', what: 'UPDATE order 101: paid', kind: 'update', upd: 12, commit: 12 },
    { k: 'c3', what: 'DELETE order 102', kind: 'delete', upd: 14, commit: 14 },
    { k: 'c4', what: 'UPDATE order 103: shipped', kind: 'update', upd: 15, commit: 15 },
    { k: 'c5', what: 'INSERT order 202 (long transaction)', kind: 'insert', upd: 15, commit: 17 },
    { k: 'c6', what: 'UPDATE order 104: refunded', kind: 'update', upd: 18, commit: 18 }
  ];
  D.labs.push({
    id: 'cdc', kind: 'flow', kicker: 'Change data capture', title: 'Copy every change, including deletes',
    brief: 'The orders table has 10,000 rows. Six changes happen between 10:00 and 10:20, and the copy job runs at <b>10:16 and 10:20</b>. One insert sits in a long transaction: its <code>updated_at</code> says 10:15, but it commits at 10:17.',
    queueName: 'Changes in the source', probeTag: 'Change',
    records: CHANGES.map(c => ({ k: c.k, label: c.what, color: c.kind === 'delete' ? 0xd77a6a : c.k === 'c5' ? 0xd9a77a : c.kind === 'insert' ? 0x9fc2e0 : 0xe9c9a4,
      fields: { change: c.what, updated_at: '10:' + c.upd, committed_at: '10:' + c.commit } })),
    stations: [
      { k: 'src', name: 'orders (source)', desc: 'The application database. Rows change in place; deleted rows disappear.', color: 0x5f86c6 },
      { k: 'cap', name: 'Capture', desc: 'Finds what changed: a full copy, a query on updated_at, or the database write-ahead log.' },
      { k: 'merge', name: 'MERGE into copy', desc: 'Applies inserts, updates and deletes to the analytics copy by primary key.', color: 0xc98b5e }
    ],
    sinks: [
      { k: 'ok', name: 'Copy matches', desc: 'Changes applied to the analytics copy.' },
      { k: 'miss', name: 'Missed changes', desc: 'Changes the copy never saw.', color: 0xb5674a }
    ],
    inputs: [
      { key: 'method', type: 'seg', label: 'Capture method', options: [['full', 'Full copy each run'], ['query', '<code>WHERE updated_at &gt; last_run</code>'], ['log', 'Read the write-ahead log']] },
      { key: 'lookback', type: 'toggle', label: 'Re-read a 5 minute overlap each run (query method)' }
    ],
    defaults: { method: 'query', lookback: false },
    stats: [['applied', 'Changes applied', 'there are 6'], ['missed', 'Missed'], ['read', 'Rows read'], ['load', 'Load on source']],
    headline: 'applied',
    process(s, f) {
      const runs = [16, 20]; let read = 0;
      CHANGES.forEach(c => f.go(c.k, 'src', c.what + ' at 10:' + c.upd + (c.commit !== c.upd ? ', committed at 10:' + c.commit : '') + '.'));
      if (s.method === 'full') {
        read = 20000;
        CHANGES.forEach(c => { f.go(c.k, 'cap', 'Both runs copy all 10,000 rows; ' + c.what + ' is in the second copy.'); f.add('applied'); f.go(c.k, 'ok', 'The copy is replaced wholesale, so this change is reflected' + (c.kind === 'delete' ? ' (the row is simply absent).' : '.'), 'hit'); });
        f.set('load', 'high');
      } else if (s.method === 'log') {
        CHANGES.slice().sort((a, b) => a.commit - b.commit).forEach(c => {
          read++; f.go(c.k, 'cap', 'Read from the log in commit order: ' + c.what + ' (log position ' + c.commit + ').');
          f.go(c.k, 'merge', (c.kind === 'delete' ? 'DELETE' : 'UPSERT') + ' by primary key.');
          f.add('applied'); f.go(c.k, 'ok', c.what + ' applied.', 'hit');
        });
        f.set('load', 'tiny');
      } else {
        const back = s.lookback ? 5 : 0, seen = new Set();
        runs.forEach((t, i) => {
          const from = i === 0 ? 0 : runs[i - 1] - back;
          CHANGES.forEach(c => {
            if (seen.has(c.k) || c.kind === 'delete') return;
            if (c.commit <= t && c.upd > from) { read++; seen.add(c.k); f.go(c.k, 'cap', 'Run at 10:' + t + ' finds it: updated_at 10:' + c.upd + ' is after 10:' + (from || '00') + '.'); f.go(c.k, 'merge', 'UPSERT by primary key.'); f.add('applied'); f.go(c.k, 'ok', c.what + ' applied.', 'hit'); }
          });
        });
        CHANGES.forEach(c => {
          if (seen.has(c.k)) return;
          f.add('missed');
          f.go(c.k, 'miss', c.kind === 'delete' ? 'A deleted row has no updated_at to find. The copy keeps order 102 forever.' : 'At 10:16 it was not committed yet; at 10:20 its updated_at 10:15 is before the watermark 10:16. Skipped for good.', 'bad');
        });
        f.set('load', 'low');
      }
      f.set('read', read);
      f.plan(s.method === 'full' ? 'COPY (SELECT * FROM orders) TO analytics  -- every run, 10,000 rows'
        : s.method === 'log' ? 'logical replication slot -> change events\n  {op: c|u|d, before, after, lsn}\nMERGE INTO orders_copy USING changes ON id\n  WHEN MATCHED AND op = \'d\' THEN DELETE\n  WHEN MATCHED THEN UPDATE ...\n  WHEN NOT MATCHED THEN INSERT ...'
          : 'SELECT * FROM orders\nWHERE updated_at > :last_run' + (s.lookback ? " - interval '5 minutes'" : '') + '\n-- then MERGE by id');
      f.bars([['Rows read', read, 'dd-bar-now'], ['Table size', 10000, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.missed > 0, (s, r) => r.totals.missed + ' of 6 changes never reached the copy. A watermark query cannot see deletes, and misses rows that commit late. Read the log, or add soft deletes and an overlap.'],
      [s => s.method === 'full', 'The copy is right, but every run reads 10,000 rows to find 6 changes. At 500 million rows this full copy takes hours and loads the production database.']
    ],
    missions: [
      { id: 'all', text: 'Apply <b>all 6 changes</b> while reading only the changes', test: (s, r) => r.totals.applied === 6 && s.method !== 'full' },
      { id: 'late', text: 'Catch the <b>late commit</b> with a query', test: (s, r) => s.method === 'query' && s.lookback },
      { id: 'del', text: 'Watch a <b>delete</b> disappear without a trace', test: (s, r) => s.method === 'query' }
    ]
  });

  // ---------- 4. Connectors and schema drift ----------
  const SYNC = [
    { k: 'r1', f: { id: 1, amount: 1299, status: 'paid' } },
    { k: 'r2', f: { id: 2, amount: 800, status: 'paid' } },
    { k: 'r3', f: { id: 3, amount: 2100, status: 'paid' } },
    { k: 'r4', f: { id: 4, amount: 650, status: 'paid', coupon: 'SPRING' }, add: true },
    { k: 'r5', f: { id: 5, amount: 475, status: 'paid', coupon: null }, add: true },
    { k: 'r6', f: { id: 6, amount: '12.99', status: 'paid', coupon: 'VIP' }, type: true }
  ];
  D.labs.push({
    id: 'connectors', kind: 'flow', kicker: 'Connectors', title: 'Keep a connector syncing when the source schema changes',
    brief: 'A managed connector copies a SaaS orders table every 15 minutes. Mid-sync the vendor <b>adds a coupon column</b>, and later starts sending <b>amount as text in dollars</b>. Choose the schema-drift policy.',
    queueName: 'SaaS source', probeTag: 'Row',
    records: SYNC.map(r => ({ k: r.k, label: 'Row ' + r.f.id, fields: r.f, color: r.type ? 0xd9a77a : r.add ? 0x9fc2e0 : 0xe9c9a4,
      note: r.type ? 'amount is now the text "12.99": a type change.' : r.add ? 'Has a new column, coupon.' : '' })),
    stations: [
      { k: 'conn', name: 'Connector', desc: 'Reads the source API and compares each row with the destination schema.' },
      { k: 'schema', name: 'Drift policy', desc: 'What to do when a column is added, removed or changes type.', color: 0x2f6f8f }
    ],
    sinks: [
      { k: 'dest', name: 'orders (warehouse)', desc: 'The destination table.' },
      { k: 'quar', name: 'Quarantine + alert', desc: 'Rows that do not fit, kept with the reason.', color: 0xb5674a },
      { k: 'stop', name: 'Not synced', desc: 'Rows the connector never wrote.', color: 0xb9a88f }
    ],
    inputs: [
      { key: 'policy', type: 'seg', label: 'When the schema drifts', options: [['fail', 'Pause the sync'], ['ignore', 'Drop unknown columns, coerce types'], ['evolve', 'Add new columns']] },
      { key: 'quar', type: 'toggle', label: 'Quarantine rows whose types do not fit, and alert' }
    ],
    defaults: { policy: 'ignore', quar: false },
    stats: [['rows', 'Rows synced'], ['lost', 'Values silently lost'], ['quar', 'Quarantined'], ['stopped', 'Rows not synced']],
    headline: 'lost',
    process(s, f) {
      let paused = false, hasCoupon = false;
      SYNC.forEach(r => {
        if (paused) { f.add('stopped'); f.go(r.k, 'stop', 'The sync is paused, so row ' + r.f.id + ' waits. Data goes stale until someone acts.', 'off'); return; }
        f.go(r.k, 'conn', 'Row ' + r.f.id + ' read from the API.');
        f.go(r.k, 'schema', r.add || r.type ? 'Schema check: ' + (r.type ? 'amount changed from integer to text' : 'new column coupon') + '.' : 'Schema matches.');
        if (r.add && !hasCoupon) {
          if (s.policy === 'fail') { paused = true; f.add('stopped'); f.go(r.k, 'stop', 'New column coupon: the sync pauses and pages the on-call engineer.', 'bad'); return; }
          if (s.policy === 'evolve') { hasCoupon = true; f.note('ALTER TABLE orders ADD COLUMN coupon TEXT, added by the connector.', 'dest'); }
        }
        if (r.type) {
          if (s.policy === 'fail') { paused = true; f.add('stopped'); f.go(r.k, 'stop', 'Type change on amount: the sync pauses.', 'bad'); return; }
          if (s.quar) { f.add('quar'); f.go(r.k, 'quar', 'amount "12.99" is not an integer of cents. Quarantined with an alert, not guessed.', 'hit'); return; }
          f.add('rows'); f.add('lost');
          f.go(r.k, 'dest', 'amount "12.99" cannot be cast to an integer and is written as NULL. Nobody is told.', 'bad');
          return;
        }
        f.add('rows');
        if (r.add && s.policy === 'ignore' && r.f.coupon) { f.add('lost'); f.go(r.k, 'dest', 'Row ' + r.f.id + ' synced, but the coupon "' + r.f.coupon + '" is dropped.', 'bad'); return; }
        f.go(r.k, 'dest', 'Row ' + r.f.id + ' synced' + (r.add && hasCoupon ? ' with its coupon.' : '.'), 'hit');
      });
      f.plan('connector: saas_orders -> warehouse.orders\n  schedule: every 15 min, incremental by updated_at\n  schema change: ' + { fail: 'pause sync', ignore: 'drop new columns, coerce types', evolve: 'add new columns' }[s.policy] + '\n  bad types: ' + (s.quar ? 'quarantine + alert' : 'coerce to NULL'));
    },
    warn: [
      [(s, r) => r.totals.lost > 0, (s, r) => r.totals.lost + ' values were silently lost: a coupon dropped or an amount turned into NULL. Revenue and discount reports are now wrong, and nothing failed.'],
      [(s, r) => r.totals.stopped > 0, (s, r) => 'The sync paused on a harmless new column. ' + r.totals.stopped + ' rows are stuck and every table downstream is going stale.']
    ],
    missions: [
      { id: 'safe', text: 'Sync the good rows, <b>lose nothing</b> and flag the bad one', test: (s, r) => r.totals.lost === 0 && r.totals.stopped === 0 && r.totals.quar === 1 },
      { id: 'coupon', text: 'Keep the new <b>coupon</b> column', test: s => s.policy === 'evolve' },
      { id: 'pause', text: 'See what <b>pausing</b> on drift costs', test: (s, r) => r.totals.stopped > 0 }
    ]
  });

  D.sql.push(
    { id: 'landing', challenge: 'For each day in calendar_days, count the orders loaded that day, including days with none. Order by day.', sql: 'SELECT c.day_no, COUNT(o.id) AS orders\nFROM calendar_days c\nLEFT JOIN orders o ON o.day_no = c.day_no\nGROUP BY c.day_no\nORDER BY c.day_no;' },
    { id: 'api', challenge: 'Keyset pagination: return the next 2 order ids after cursor 102, in id order.', sql: 'SELECT id\nFROM orders\nWHERE id > 102\nORDER BY id\nLIMIT 2;' },
    { id: 'cdc', challenge: 'Return the changes after position (event_min 12, seq 2), ordered by event_min then seq. Ties on event_min must be broken by seq.', sql: 'SELECT seq, event_min\nFROM events\nWHERE event_min > 12\n   OR (event_min = 12 AND seq > 2)\nORDER BY event_min, seq;' },
    { id: 'connectors', challenge: 'Reconcile a sync: return the source row count and the target row count side by side.', sql: 'SELECT\n  (SELECT COUNT(*) FROM orders)   AS source_rows,\n  (SELECT COUNT(*) FROM migrated) AS target_rows;' }
  );
})();
