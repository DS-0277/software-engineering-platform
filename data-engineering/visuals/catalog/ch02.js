// Chapter 2 · Files and formats: dioramas and SQL workshops.
(function () {
  'use strict';
  const D = window.DIORAMA = window.DIORAMA || {};
  D.labs = D.labs || []; D.sql = D.sql || [];
  const mb = x => (Math.round(x * 100) / 100).toString();

  // ---------- 1. Files, serialization and compression ----------
  const COLS = [['order_id', 0.4], ['customer_id', 0.6], ['day', 0.01], ['status', 0.05], ['amount', 0.8], ['note', 1.6]];
  const RAW = { csv: 7.5, json: 15 };
  const COMP = { none: { text: 1, col: 1, name: 'none' }, gzip: { text: 0.25, col: 0.6, name: 'gzip' }, zstd: { text: 0.2, col: 0.5, name: 'zstd' } };
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu'];
  function fileLayout(s) {
    const c = COMP[s.comp];
    return {
      groups: [{
        k: 'g', name: 'orders/ (4 daily files)', files: DAYS.map((d, i) => {
          const chunks = s.format === 'parquet'
            ? COLS.map(([name, size], j) => ({ k: 'f' + i + 'c' + j, label: name + ' column chunk', col: j, size: size * c.col, info: '<p>' + mb(size * c.col) + ' MB. Only this column\'s 3,000 values, stored together.</p>' }))
            : [{ k: 'f' + i + 'c0', label: '3,000 rows, all 6 fields', col: -1, size: RAW[s.format] * c.text, info: '<p>' + mb(RAW[s.format] * c.text) + ' MB. ' + (s.format === 'json' ? 'Every row repeats every field name, like {"order_id": 1, "customer_id": …}.' : 'One line per row, fields separated by commas.') + ' To read one field you must read the whole line.</p>' }];
          return { k: 'f' + i, name: d + '.' + (s.format === 'parquet' ? 'parquet' : s.format) + (s.comp === 'none' || s.format === 'parquet' ? '' : '.' + (s.comp === 'gzip' ? 'gz' : 'zst')), info: '<p>' + mb(chunks.reduce((a, x) => a + x.size, 0)) + ' MB on disk.</p>', chunks };
        })
      }],
      tags: [['f3c0', s.format === 'parquet' ? 'Column chunks' : 'Whole rows', 'leaf', 0.3]]
    };
  }
  D.labs.push({
    id: 'files', kind: 'files', kicker: 'File formats', title: 'Store four days of orders, then sum one column',
    brief: '12,000 orders, six fields each, saved as one file per day. A report needs only <code>day</code> and <code>amount</code>. Pick the file format and compression, and watch what the report has to read.',
    unitHeight: 0.13,
    inputs: [
      { key: 'format', type: 'seg', label: 'Format', options: [['csv', 'CSV (text rows)'], ['json', 'JSON lines'], ['parquet', 'Parquet (columnar)']] },
      { key: 'comp', type: 'seg', label: 'Compression', options: [['none', 'None'], ['gzip', 'gzip'], ['zstd', 'zstd']] }
    ],
    defaults: { format: 'json', comp: 'none' },
    layout: fileLayout,
    stats: [['read', 'MB read by the report'], ['stored', 'MB stored'], ['chunks', 'Chunks read']],
    headline: 'read',
    read(s, L, f) {
      let stored = 0;
      L.groups[0].files.forEach(file => file.chunks.forEach(c => { stored += c.size; }));
      f.set('stored', mb(stored));
      let read = 0;
      L.groups[0].files.forEach((file, i) => {
        if (s.format === 'parquet') {
          file.chunks.forEach((c, j) => {
            if (j === 2 || j === 4) { read += c.size; f.add('chunks'); f.set('read', mb(read)); f.read(c.k, DAYS[i] + ': read only the ' + COLS[j][0] + ' column chunk, ' + mb(c.size) + ' MB.', 'hit'); }
          });
          f.skip(file.chunks[5].k, DAYS[i] + ': skip order_id, customer_id, status and note. They are never even opened.');
        } else {
          const c = file.chunks[0]; read += c.size; f.add('chunks'); f.set('read', mb(read));
          f.read(c.k, DAYS[i] + ': read all ' + mb(c.size) + ' MB' + (s.comp !== 'none' ? ', decompress it,' : '') + ' and parse every field of every row, to keep 2 of 6.', 'scan');
        }
      });
      f.plan('SELECT day, SUM(amount) FROM orders GROUP BY day\nformat: ' + s.format + ', compression: ' + COMP[s.comp].name + '\nread ' + mb(read) + ' MB of ' + mb(stored) + ' MB stored');
      f.bars([['MB read', Math.round(read * 10) / 10, 'dd-bar-now'], ['MB stored', Math.round(stored * 10) / 10, 'dd-bar-ref']]);
      f.set('readNum', read); f.set('storedNum', stored);
    },
    warn: [
      [(s, r) => r.totals.readNum > 25, (s, r) => 'The report reads ' + r.totals.read + ' MB of uncompressed text to use 2 of 6 fields. Every run pays for parsing note and customer_id too. Compress it, or store it in a columnar format.']
    ],
    missions: [
      { id: 'read', text: 'Make the report read <b>under 2 MB</b>', test: (s, r) => r.totals.readNum < 2 },
      { id: 'store', text: 'Store all four days in <b>under 10 MB</b>', test: (s, r) => r.totals.storedNum < 10 },
      { id: 'json', text: 'Find out why <b>JSON</b> is the biggest format', test: s => s.format === 'json' && s.comp === 'none' }
    ]
  });

  // ---------- 2. Row vs columnar storage ----------
  const C8 = ['order_id', 'customer_id', 'placed_at', 'status', 'amount', 'currency', 'address', 'note'];
  function rowColLayout(s) {
    if (s.layout === 'row') return { groups: [{ k: 'g', name: 'Row store: 8 pages of 1,000 whole rows', files: Array.from({ length: 8 }, (_, i) => ({ k: 'p' + i, name: 'Page block ' + (i + 1), info: '<p>Rows ' + (i * 1000 + 1) + '–' + (i + 1) * 1000 + ', every column of each row stored side by side.</p>', chunks: [{ k: 'p' + i + 'c', label: 'Rows ' + (i * 1000 + 1) + '–' + (i + 1) * 1000 + ' (8 columns)', col: -1, size: 8, info: '<p>1 MB: 1,000 complete rows.</p>' }] })) }], tags: [['p0c', 'Whole rows together', 'leaf', 1.1]] };
    return { groups: [{ k: 'g', name: 'Column store: one file per column', files: C8.map((c, j) => ({ k: 'p' + j, name: c, info: '<p>All 8,000 values of ' + c + ', in 8 segments of 1,000.</p>', chunks: Array.from({ length: 8 }, (_, i) => ({ k: 'p' + j + 's' + i, label: c + ', rows ' + (i * 1000 + 1) + '–' + (i + 1) * 1000, col: j, size: 1, info: '<p>125 KB of ' + c + ' values only.</p>' })) })) }], tags: [['p4s7', 'amount column', 'leaf', 0.3]] };
  }
  D.labs.push({
    id: 'columnar', kind: 'files', kicker: 'Row vs column', title: 'The app wants one order; the report wants one column',
    brief: '8,000 orders with 8 columns. The shop app fetches <b>one whole order</b> by id. The finance report averages <b>one column over every order</b>. Lay the same data out by rows or by columns.',
    unitHeight: 0.11,
    inputs: [
      { key: 'layout', type: 'seg', label: 'Storage layout', options: [['row', 'Row store (OLTP database)'], ['column', 'Column store (warehouse)']] },
      { key: 'query', type: 'seg', label: 'Query', options: [['lookup', 'App: <code>SELECT * WHERE order_id = 2207</code>'], ['agg', 'Report: <code>SELECT AVG(amount)</code>']] }
    ],
    defaults: { layout: 'row', query: 'agg' },
    layout: rowColLayout,
    stats: [['mb', 'MB read'], ['ios', 'Separate reads'], ['useful', 'Useful share']],
    headline: 'mb',
    read(s, L, f) {
      let mbRead = 0, ios = 0;
      if (s.layout === 'row') {
        if (s.query === 'lookup') { ios = 1; mbRead = 1; f.set('mb', 1); f.set('ios', 1); f.set('useful', '100%'); f.read('p2c', 'The index points to page block 3. One read returns the whole order: all 8 columns are right there.', 'hit'); }
        else for (let i = 0; i < 8; i++) { ios++; mbRead++; f.set('mb', mbRead); f.set('ios', ios); f.set('useful', '12%'); f.read('p' + i + 'c', 'Read block ' + (i + 1) + ': 1 MB of whole rows, but only amount (1 of 8 columns) is needed.', 'scan'); }
      } else if (s.query === 'lookup') {
        C8.forEach((c, j) => { ios++; mbRead += 0.125; f.set('mb', mbRead); f.set('ios', ios); f.set('useful', '100%'); f.read('p' + j + 's2', 'Rebuild the row: fetch ' + c + ' for row 2207 from its own file. Read ' + ios + ' of 8.', 'hit'); });
      } else {
        for (let i = 0; i < 8; i++) { ios++; mbRead += 0.125; f.set('mb', mbRead); f.set('ios', ios); f.set('useful', '100%'); f.read('p4s' + i, 'Read amount values ' + (i * 1000 + 1) + '–' + (i + 1) * 1000 + ': nothing else is touched.', 'hit'); }
      }
      f.set('mbNum', mbRead); f.set('iosNum', ios);
      f.plan(s.query === 'lookup' ? 'SELECT * FROM orders WHERE order_id = 2207' : 'SELECT AVG(amount) FROM orders');
      f.bars([['MB read', mbRead, 'dd-bar-now'], ['Reads', ios, 'dd-bar-ref']]);
    },
    warn: [
      [(s) => s.layout === 'row' && s.query === 'agg', 'The report reads all 8 MB of whole rows to average one column. 7 of every 8 bytes are thrown away. Analytics belongs in a column store.'],
      [(s) => s.layout === 'column' && s.query === 'lookup', 'Fetching one order needs 8 separate reads, one per column file, then stitching the row together. Column stores are slow at single-row lookups and updates.']
    ],
    missions: [
      { id: 'app', text: 'Serve the <b>app lookup</b> with one read', test: (s, r) => s.query === 'lookup' && r.totals.iosNum === 1 },
      { id: 'report', text: 'Serve the <b>report</b> reading only 1 MB', test: (s, r) => s.query === 'agg' && r.totals.mbNum === 1 },
      { id: 'stitch', text: 'See why a column store struggles to fetch <b>one whole row</b>', test: s => s.layout === 'column' && s.query === 'lookup' }
    ]
  });

  // ---------- 3. Inside Parquet ----------
  const PCOLS = [['order_id', 0.6], ['customer_id', 0.5], ['day', 0.02], ['status', 0.05], ['amount', 0.9], ['note', 2.4]];
  function rgDays(s, n) {
    // 12,000 rows over days 1..10. Sorted: each row group covers a contiguous range. Unsorted: every group has days 1..10.
    return Array.from({ length: n }, (_, i) => s.sorted ? [Math.floor(i * 10 / n) + 1, Math.floor(((i + 1) * 10 - 1) / n) + 1] : [1, 10]);
  }
  function pqLayout(s) {
    const n = +s.groups, days = rgDays(s, n);
    return {
      groups: [{
        k: 'g', name: 'orders.parquet: ' + n + ' row groups', files: days.map(([lo, hi], i) => ({
          k: 'rg' + i, name: 'Row group ' + (i + 1), info: '<p>' + (12000 / n) + ' rows. Footer statistics: day min ' + lo + ', max ' + hi + '.</p>',
          chunks: PCOLS.map(([c, size], j) => ({ k: 'rg' + i + 'c' + j, label: c + ' chunk, row group ' + (i + 1), col: j, size: size / n * 10, info: '<p>' + mb(size / n) + ' MB' + (c === 'day' ? ', min ' + lo + ', max ' + hi : '') + (c === 'status' ? '. Dictionary encoded: 4 distinct values stored once, rows hold small codes.' : '') + '</p>' }))
        }))
      }],
      tags: [['rg0c2', 'min/max stats', 'index', 0.25]]
    };
  }
  D.labs.push({
    id: 'parquet', kind: 'files', kicker: 'Parquet', title: 'Find day 5 without reading the whole file',
    brief: 'A Parquet file splits rows into <b>row groups</b>, and stores each column of a row group as its own chunk, with <b>min and max statistics</b> in the footer. The query is <code>WHERE day = 5</code>.',
    unitHeight: 0.09,
    inputs: [
      { key: 'sorted', type: 'toggle', label: 'Rows sorted by <code>day</code> before writing' },
      { key: 'groups', type: 'seg', label: 'Row groups in the file', options: [[2, '2 large'], [5, '5'], [10, '10 small']] },
      { key: 'select', type: 'seg', label: 'Columns', options: [['amount', '<code>SELECT SUM(amount)</code>'], ['star', '<code>SELECT *</code>']] }
    ],
    defaults: { sorted: false, groups: 5, select: 'amount' },
    layout: pqLayout,
    stats: [['skipped', 'Row groups skipped'], ['mb', 'MB read'], ['chunks', 'Chunks read']],
    headline: 'mb',
    read(s, L, f) {
      const n = +s.groups, days = rgDays(s, n);
      let read = 0, skipped = 0;
      f.note('Read the footer: ' + n + ' row groups, with min and max of day for each.', 'rg0');
      days.forEach(([lo, hi], i) => {
        if (5 < lo || 5 > hi) { skipped++; f.set('skipped', skipped + ' of ' + n); f.skip('rg' + i, 'Row group ' + (i + 1) + ' holds days ' + lo + '–' + hi + ': day 5 cannot be inside, skip it without reading.'); return; }
        f.set('skipped', skipped + ' of ' + n);
        const want = s.select === 'star' ? [0, 1, 2, 3, 4, 5] : [2, 4];
        want.forEach(j => { const size = PCOLS[j][1] / n; read += size; f.add('chunks'); f.set('mb', mb(read)); f.read('rg' + i + 'c' + j, 'Row group ' + (i + 1) + ' (days ' + lo + '–' + hi + '): read the ' + PCOLS[j][0] + ' chunk, ' + mb(size) + ' MB.', j === 4 || s.select === 'star' ? 'hit' : 'visit'); });
      });
      f.set('mbNum', read); f.set('skipNum', skipped);
      f.plan('Parquet scan orders.parquet\n  columns: ' + (s.select === 'star' ? 'all 6' : 'day, amount') + '\n  filter day = 5: ' + skipped + ' of ' + n + ' row groups skipped by statistics');
      f.bars([['MB read', Math.round(read * 100) / 100, 'dd-bar-now'], ['Whole file', 4.47, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.skipNum === 0, 'Every row group says its days run from 1 to 10, so the statistics cannot skip anything and the reader opens every group. Sort or cluster by day before writing.'],
      [(s) => s.select === 'star', 'SELECT * pulls all six column chunks, including the 2.4 MB note column the report never shows. Name the columns you need.']
    ],
    missions: [
      { id: 'skip', text: 'Skip <b>80% or more</b> of the row groups', test: (s, r) => r.totals.skipNum / +s.groups >= 0.8 },
      { id: 'tiny', text: 'Answer the query reading <b>under 0.2 MB</b>', test: (s, r) => r.totals.mbNum < 0.2 },
      { id: 'star', text: 'See what <code>SELECT *</code> costs', test: s => s.select === 'star' }
    ]
  });

  D.sql.push(
    { id: 'files', challenge: 'Read only what the report needs: day_no and status of paid orders, ordered by order id.', sql: "SELECT day_no, status\nFROM orders\nWHERE status = 'paid'\nORDER BY id;" },
    { id: 'columnar', challenge: 'Compute the average known amount in cents as a whole number: SUM of cents divided by how many orders have a known amount.', sql: 'SELECT SUM(cents) / COUNT(cents) AS avg_cents\nFROM orders;' },
    { id: 'parquet', challenge: 'Return id and cents for orders placed on day 2, ordered by id.', sql: 'SELECT id, cents\nFROM orders\nWHERE day_no = 2\nORDER BY id;' }
  );
})();
