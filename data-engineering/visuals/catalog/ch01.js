// Chapter 1 · From event to data product: dioramas and SQL workshops.
(function () {
  'use strict';
  const D = window.DIORAMA = window.DIORAMA || {};
  D.labs = D.labs || []; D.sql = D.sql || [];
  const money = c => '$' + (c / 100).toFixed(2);

  // ---------- 1. The lifecycle of a record ----------
  const EVENTS = [
    { k: 'e1', id: 'a', order: 101, type: 'created', cents: 1299 },
    { k: 'e2', id: 'b', order: 102, type: 'created', cents: 800 },
    { k: 'e3', id: 'c', order: 103, type: 'created', cents: 2100 },
    { k: 'e4', id: 'a', order: 101, type: 'created', cents: 1299, retry: true },
    { k: 'e5', id: 'd', order: 101, type: 'paid', cents: 1299 },
    { k: 'e6', id: 'e', order: 104, type: 'created', cents: 1299 },
    { k: 'e7', id: 'f', order: 103, type: 'paid', cents: 2100 },
    { k: 'e8', id: 'g', order: 102, type: 'cancelled', cents: 800 }
  ];
  const TRUTH = 1299 + 2100 + 1299;
  D.labs.push({
    id: 'journey', kind: 'flow', kicker: 'Lifecycle', title: 'Follow eight checkout events to a sales table',
    brief: 'Checkout sends one event every time an order changes. One event is a network retry. Finance says there were <b>3 real sales worth $46.98</b>. Make the table agree.',
    queueName: 'Checkout events', probeTag: 'Event',
    records: EVENTS.map(e => ({ k: e.k, label: 'Event ' + e.id + (e.retry ? ' (retry copy)' : ''), color: e.retry ? 0xd9a77a : e.type === 'cancelled' ? 0xc9b2a0 : 0xe9c9a4,
      fields: { event_id: e.id, order_id: e.order, type: e.type, amount: money(e.cents) }, note: e.retry ? 'Same event_id as an earlier event: the network sent it twice.' : '' })),
    stations: [
      { k: 'log', name: 'Event log', desc: 'Keeps every event exactly as it arrived, in order. Nothing is changed here.' },
      { k: 'clean', name: 'Clean + dedupe', desc: 'Drops a second copy of an event_id when deduplication is on.' },
      { k: 'model', name: 'Model by grain', desc: 'Decides what one row of the sales table means: one event, or one order.' }
    ],
    sinks: [
      { k: 'table', name: 'Sales table', desc: 'What the dashboard sums.' },
      { k: 'drop', name: 'Removed copies', desc: 'Exact duplicates of an event already seen.', color: 0xb9a88f },
      { k: 'old', name: 'Superseded or cancelled', desc: 'Events replaced by a newer status for the same order.', color: 0xb9a88f }
    ],
    inputs: [
      { key: 'grain', type: 'seg', label: 'One row of the sales table is', options: [['event', 'one <b>event</b>'], ['order', 'one <b>order</b> (latest status)']] },
      { key: 'dedupe', type: 'toggle', label: 'Remove retried copies (same <code>event_id</code>)' }
    ],
    defaults: { grain: 'event', dedupe: false },
    stats: [['rows', 'Rows in sales table'], ['revenue', 'Revenue shown', 'finance says $46.98'], ['dropped', 'Copies removed'], ['events', 'Events read']],
    headline: 'revenue',
    process(s, f) {
      const seen = new Set(), latest = {};
      EVENTS.forEach(e => { latest[e.order] = e; });
      let cents = 0;
      f.set('revenue', '$0.00');
      EVENTS.forEach(e => {
        f.add('events');
        f.go(e.k, 'log', 'Event ' + e.id + ' (order ' + e.order + ', ' + e.type + ') is appended to the event log.');
        f.go(e.k, 'clean', 'Clean step checks event_id ' + e.id + '.');
        if (s.dedupe && seen.has(e.id)) { f.add('dropped'); f.go(e.k, 'drop', 'Event ' + e.id + ' was already seen: the retry copy is removed.', 'off'); return; }
        seen.add(e.id);
        if (s.grain === 'event') {
          if (e.type === 'created') { cents += e.cents; f.add('rows'); f.set('revenue', money(cents)); f.go(e.k, 'table', 'One row per event: order ' + e.order + ' adds ' + money(e.cents) + ' as a sale' + (e.retry ? ', even though it is a retry copy.' : '.'), e.retry ? 'bad' : 'hit'); }
          else f.go(e.k, 'old', 'A "' + e.type + '" event is not a new sale, so it is not summed.', 'off');
        } else {
          const last = latest[e.order] === e || (e.retry && latest[e.order].id === e.id);
          if (latest[e.order] === e && e.type !== 'cancelled') { cents += e.cents; f.add('rows'); f.set('revenue', money(cents)); f.go(e.k, 'table', 'Order ' + e.order + ' ends as "' + e.type + '": one row, ' + money(e.cents) + '.', 'hit'); }
          else f.go(e.k, 'old', 'Order ' + e.order + (latest[e.order].type === 'cancelled' && last ? ' was cancelled, so it is not a sale.' : ' has a newer event later, so this one is superseded.'), 'off');
        }
      });
      f.plan(s.grain === 'event'
        ? "SELECT COUNT(*), SUM(amount)\nFROM events" + (s.dedupe ? " -- after removing repeated event_id" : '') + "\nWHERE type = 'created'"
        : "WITH latest AS (\n  SELECT *, ROW_NUMBER() OVER (PARTITION BY order_id\n    ORDER BY arrived_at DESC) AS rn FROM events)\nSELECT COUNT(*), SUM(amount) FROM latest\nWHERE rn = 1 AND type <> 'cancelled'");
      f.bars([['Table $', Math.round(cents) / 100, 'dd-bar-now'], ['Finance $', TRUTH / 100, 'dd-bar-ref']]);
      f.set('cents', cents);
    },
    warn: [
      [(s, r) => r.totals.cents !== TRUTH && s.grain === 'event' && !s.dedupe, (s, r) => 'The table shows ' + money(r.totals.cents) + ' but finance has $46.98. One row per event counts the retry copy and the cancelled order 102 as sales.'],
      [(s, r) => r.totals.cents !== TRUTH, (s, r) => 'The table shows ' + money(r.totals.cents) + ' but finance has $46.98. Removing copies is not enough: order 102 was cancelled later, and only one row per order sees that.']
    ],
    missions: [
      { id: 'match', text: 'Make the table match finance: <b>3 sales, $46.98</b>', test: (s, r) => r.totals.cents === TRUTH },
      { id: 'copy', text: 'Watch the retry copy of event <b>a</b> get removed', test: (s, r) => r.totals.dropped > 0 },
      { id: 'grain', text: 'See what one row per <b>event</b> does to revenue', test: s => s.grain === 'event' }
    ]
  });

  // ---------- 2. The data engineer's role and stack ----------
  const SOURCES = [
    { k: 'pg', name: 'Orders database', kind: 'PostgreSQL, rows change and get deleted', need: 15, fit: 'Change data capture', fitDelay: 1 },
    { k: 'pay', name: 'Payments API', kind: 'REST API with pages', need: 60, fit: 'API pull every 30 min', fitDelay: 35 },
    { k: 'click', name: 'App clickstream', kind: '2,000 events a second', need: 5, fit: 'Event stream', fitDelay: 0.1 },
    { k: 'csv', name: 'Partner CSV file', kind: 'File dropped around 02:00', need: 1440, fit: 'File sensor, then load', fitDelay: 30 },
    { k: 'crm', name: 'CRM (SaaS app)', kind: 'Accounts and contacts', need: 1440, fit: 'Managed connector, daily', fitDelay: 600 }
  ];
  const fmtMin = m => m < 1 ? Math.round(m * 60) + ' s' : m < 120 ? Math.round(m) + ' min' : Math.round(m / 60) + ' h';
  function stackResult(s, src) {
    if (s.approach === 'nightly') {
      if (src.k === 'pg') return { delay: 720, ok: false, why: 'a nightly full copy cannot see rows deleted during the day, and arrives up to 12 h late' };
      if (src.k === 'csv' && !s.orch) return { delay: 720, ok: false, why: 'the script ran at 01:00, before the file arrived, and loaded nothing' };
      return { delay: 720, ok: 720 <= src.need, why: 720 <= src.need ? 'fine for a daily need' : 'up to 12 h old, but needed within ' + fmtMin(src.need) };
    }
    if (src.k === 'csv' && !s.orch) return { delay: 1440, ok: false, why: 'with no orchestrator, nothing waits for the file, so the load runs empty' };
    return { delay: src.fitDelay, ok: src.fitDelay <= src.need, why: src.fit + ', about ' + fmtMin(src.fitDelay) + ' old' };
  }
  D.labs.push({
    id: 'role', kind: 'flow', kicker: 'The stack', title: 'Wire five sources into one data platform',
    brief: 'A data engineer moves data from where it is born to where it is used. Five sources, five different shapes. Choose how they are ingested and whether an orchestrator runs the jobs.',
    queueName: 'Sources', probeTag: 'Data',
    records: SOURCES.map((x, i) => ({ k: x.k, label: x.name, color: [0x6f8fd8, 0xe9c9a4, 0xf0a868, 0xb5cf8a, 0xc7a3d9][i], fields: { source: x.name, shape: x.kind, needed_within: fmtMin(x.need) } })),
    stations: [
      { k: 'ingest', name: 'Ingest', desc: 'Moves data out of the source: batch copy, API pull, change data capture, stream or file load.' },
      { k: 'lake', name: 'Store (lake)', desc: 'Lands a raw, unchanged copy in cheap object storage.', color: 0xc98b5e },
      { k: 'xform', name: 'Transform', desc: 'Cleans, joins and models the raw data into tables people can trust.' },
      { k: 'serve', name: 'Serve', desc: 'Warehouse tables, dashboards, features and exports.', color: 0x2f6f8f }
    ],
    sinks: [
      { k: 'fresh', name: 'Fresh enough', desc: 'Arrives within what its users need.' },
      { k: 'stale', name: 'Late or wrong', desc: 'Misses its need or loses changes.', color: 0xb5674a }
    ],
    inputs: [
      { key: 'approach', type: 'seg', label: 'Ingestion', options: [['nightly', 'One nightly script copies everything'], ['fit', 'Pick a method per source']] },
      { key: 'orch', type: 'toggle', label: 'An orchestrator schedules jobs, waits for inputs and retries' }
    ],
    defaults: { approach: 'nightly', orch: false },
    stats: [['ok', 'Sources on time'], ['bad', 'Late or wrong'], ['worst', 'Oldest data']],
    headline: 'ok',
    process(s, f) {
      let worst = 0;
      SOURCES.forEach(src => {
        const r = stackResult(s, src);
        f.go(src.k, 'ingest', src.name + ': ' + (s.approach === 'nightly' ? 'copied by the nightly script.' : src.fit + '.'));
        f.go(src.k, 'lake', src.name + ' lands as a raw copy in the lake.');
        f.go(src.k, 'xform', src.name + ' is cleaned and modelled.');
        worst = Math.max(worst, r.delay);
        if (r.ok) f.add('ok'); else f.add('bad');
        f.set('worst', fmtMin(worst));
        f.go(src.k, r.ok ? 'fresh' : 'stale', src.name + ': ' + r.why + '.', r.ok ? 'ok' : 'bad');
      });
      f.plan(SOURCES.map(src => (src.name + '              ').slice(0, 18) + (s.approach === 'nightly' ? 'nightly copy' : src.fit)).join('\n'));
    },
    warn: [
      [(s, r) => r.totals.bad > 0 && s.approach === 'nightly', (s, r) => r.totals.bad + ' of 5 sources are late or wrong. One nightly copy misses deleted orders and leaves clickstream data hours old when it is needed within 5 minutes.'],
      [(s, r) => r.totals.bad > 0, 'Without an orchestrator the partner file load runs before the file lands, and loads nothing. Nobody notices until the report is empty.']
    ],
    missions: [
      { id: 'all', text: 'Get <b>all 5 sources</b> fresh enough', test: (s, r) => r.totals.ok === 5 },
      { id: 'stream', text: 'Find the source that needs a <b>stream</b>', test: s => s.approach === 'fit' },
      { id: 'orch', text: 'See what goes wrong with <b>no orchestrator</b>', test: s => !s.orch && s.approach === 'fit' }
    ]
  });

  // ---------- 3. Types, schemas and contracts ----------
  const ROWS = [
    { k: 'c1', f: { event_id: 'e1', order_id: 101, amount_cents: 1299, currency: 'USD', status: 'paid' }, bad: null },
    { k: 'c2', f: { event_id: 'e2', order_id: 102, amount_cents: '12,99', currency: 'USD', status: 'paid' }, bad: 'amount_cents is text "12,99", not an integer' },
    { k: 'c3', f: { event_id: 'e3', order_id: null, amount_cents: 500, currency: 'USD', status: 'paid' }, bad: 'order_id is required but missing' },
    { k: 'c4', f: { event_id: 'e4', order_id: 104, amount_cents: 2100, currency: 'USD', status: 'REFUNDED' }, bad: 'status "REFUNDED" is not one of created, paid, cancelled' },
    { k: 'c5', f: { event_id: 'e5', order_id: 105, amount_cents: 875, currency: 'USD', status: 'paid', coupon: 'XMAS' }, extra: true },
    { k: 'c6', f: { event_id: 'e6', order_id: 106, amount_cents: 600, currency: 'USD', status: 'created' }, bad: null },
    { k: 'c7', f: { event_id: 'e7', order_id: 107, amount_cents: null, currency: 'USD', status: 'created' }, bad: null, note: 'amount may be NULL until payment: the contract allows it.' },
    { k: 'c8', f: { event_id: 'e8', order_id: 108, amount_cents: 450, currency: 'usd', status: 'paid' }, bad: 'currency "usd" must be an ISO code in capitals' }
  ];
  D.labs.push({
    id: 'contract', kind: 'flow', kicker: 'Contracts', title: 'Stop bad rows at the contract check',
    brief: 'The checkout team promised a contract: required fields, types, allowed values and how the schema may change. Eight events arrive. Four break the promise, and one adds a harmless new field.',
    queueName: 'Producer events', probeTag: 'Row',
    records: ROWS.map(r => ({ k: r.k, label: 'Event ' + r.f.event_id, fields: r.f, color: r.bad ? 0xd9a77a : r.extra ? 0x9fc2e0 : 0xe9c9a4, note: r.bad ? 'Breaks the contract: ' + r.bad + '.' : r.extra ? 'Adds a new optional field, coupon.' : (r.note || '') })),
    stations: [
      { k: 'reg', name: 'Schema registry', desc: 'Holds contract v2: event_id, order_id required; amount_cents integer or NULL; currency ISO code; status one of created, paid, cancelled.', color: 0x2f6f8f },
      { k: 'check', name: 'Contract check', desc: 'Compares each row with the contract and applies the chosen mode.' }
    ],
    sinks: [
      { k: 'clean', name: 'Clean table', desc: 'Rows the business will sum and join.' },
      { k: 'quar', name: 'Quarantine', desc: 'Rows held back with the reason, for the producer to fix.', color: 0xb5674a }
    ],
    inputs: [
      { key: 'mode', type: 'seg', label: 'When a row breaks the contract', options: [['none', 'No check'], ['warn', 'Log a warning, load anyway'], ['enforce', 'Quarantine it']] },
      { key: 'extra', type: 'seg', label: 'A new field nobody declared', options: [['reject', 'Reject the row'], ['allow', 'Allow optional additions']] }
    ],
    defaults: { mode: 'none', extra: 'reject' },
    stats: [['clean', 'Good rows loaded', '4 are good, one has a new field'], ['badIn', 'Bad rows in clean table'], ['quar', 'Quarantined']],
    headline: 'badIn',
    process(s, f) {
      ROWS.forEach(r => {
        f.go(r.k, 'reg', 'Event ' + r.f.event_id + ' is matched to contract v2.');
        f.go(r.k, 'check', 'Checked against the contract.');
        const extraBad = r.extra && s.extra === 'reject';
        const breaks = r.bad || (extraBad ? 'coupon is not in the contract' : null);
        if (!breaks) { f.add('clean'); f.go(r.k, 'clean', 'Event ' + r.f.event_id + ' follows the contract' + (r.extra ? ', and the new optional field is allowed.' : '.'), 'ok'); return; }
        if (s.mode === 'enforce') { f.add('quar'); f.go(r.k, 'quar', 'Quarantined: ' + breaks + '.', r.bad ? 'hit' : 'bad'); }
        else { if (r.bad) f.add('badIn'); else f.add('clean'); f.go(r.k, 'clean', (s.mode === 'warn' ? 'Warning logged, but loaded anyway: ' : 'No check, loaded: ') + breaks + '.', r.bad ? 'bad' : 'ok'); }
      });
      f.plan('contract checkout_events v2\n  required: event_id, order_id\n  amount_cents: integer, nullable until paid\n  currency: ISO 4217, upper case\n  status: created | paid | cancelled\n  new fields: ' + (s.extra === 'allow' ? 'optional additions allowed' : 'rejected'));
    },
    warn: [
      [(s, r) => r.totals.badIn > 0, (s, r) => r.totals.badIn + ' rows that break the contract reached the clean table. SUM(amount_cents) now fails on "12,99", and an order with no id cannot be joined.'],
      [(s, r) => s.mode === 'enforce' && s.extra === 'reject', 'Order 105 is a good sale, but its harmless new coupon field sent it to quarantine. Allow backward-compatible additions, or revenue goes missing.']
    ],
    missions: [
      { id: 'block', text: 'Keep <b>every bad row</b> out of the clean table', test: (s, r) => r.totals.badIn === 0 },
      { id: 'evolve', text: 'Load all <b>4 good orders</b>, including the one with a coupon', test: (s, r) => r.totals.badIn === 0 && r.totals.clean === 4 },
      { id: 'warn', text: 'See why "log a warning" is <b>not a check</b>', test: s => s.mode === 'warn' }
    ]
  });

  // ---------- 4. Batch, streaming and freshness ----------
  const TIMES = [2, 7, 13, 21, 34, 41, 52, 58];
  const MODES = { daily: { every: 1440, proc: 20, runs: 1, name: 'Daily batch at midnight' }, hourly: { every: 60, proc: 5, runs: 24, name: 'Hourly batch' }, q15: { every: 15, proc: 3, runs: 96, name: 'Batch every 15 min' }, m5: { every: 5, proc: 2, runs: 288, name: 'Micro-batch every 5 min' }, stream: { every: 0, proc: 0.1, runs: 'always on', name: 'Streaming' } };
  const NEEDS = { finance: { min: 1440, name: 'Daily finance report', within: '24 h' }, dash: { min: 60, name: 'Operations dashboard', within: '60 min' }, fraud: { min: 1, name: 'Fraud alert', within: '1 min' } };
  const clock = m => { const h = Math.floor(m / 60) % 24, mm = Math.floor(m % 60), ss = Math.round((m % 1) * 60); return String(h).padStart(2, '0') + ':' + String(mm).padStart(2, '0') + (ss ? ':' + String(ss).padStart(2, '0') : ''); };
  function publish(mode, t) {
    const m = MODES[mode], at = 600 + t;
    if (!m.every) return at + m.proc;
    const run = Math.ceil(at / m.every) * m.every;
    return run + m.proc;
  }
  D.labs.push({
    id: 'latency', kind: 'flow', kicker: 'Freshness', title: 'How old is the newest number on the screen?',
    brief: 'Eight purchases happen between 10:00 and 11:00. Pick who is waiting for them and how often the pipeline runs. Freshness is the time from the purchase to the moment someone can see it.',
    queueName: 'Purchases 10:00–11:00', probeTag: 'Event',
    records: TIMES.map((t, i) => ({ k: 't' + i, label: 'Purchase at ' + clock(600 + t), fields: { event_time: clock(600 + t), order_id: 201 + i } })),
    stations: [
      { k: 'wait', name: 'Waiting for the next run', desc: 'A batch job only picks up events when it runs.' },
      { k: 'proc', name: 'Processing', desc: 'Read, transform and publish.' }
    ],
    sinks: [
      { k: 'ok', name: 'Seen in time' },
      { k: 'late', name: 'Too late', color: 0xb5674a }
    ],
    inputs: [
      { key: 'need', type: 'seg', label: 'Who is waiting', options: Object.keys(NEEDS).map(k => [k, NEEDS[k].name + ' (within ' + NEEDS[k].within + ')']) },
      { key: 'mode', type: 'seg', label: 'How the pipeline runs', options: Object.keys(MODES).map(k => [k, MODES[k].name]) }
    ],
    defaults: { need: 'dash', mode: 'hourly' },
    stats: [['worst', 'Worst delay (min)'], ['late', 'Events too late'], ['runs', 'Runs per day']],
    headline: 'worst',
    process(s, f) {
      const need = NEEDS[s.need].min, m = MODES[s.mode];
      let worst = 0;
      f.set('runs', m.runs);
      TIMES.forEach((t, i) => {
        const pub = publish(s.mode, t), delay = pub - (600 + t);
        worst = Math.max(worst, delay);
        f.go('t' + i, 'wait', 'Purchase at ' + clock(600 + t) + (m.every ? ' waits for the ' + clock(pub - m.proc) + ' run.' : ' is processed as it arrives.'));
        f.go('t' + i, 'proc', 'Processing takes ' + (m.proc < 1 ? Math.round(m.proc * 60) + ' seconds' : m.proc + ' minutes') + '; visible at ' + clock(pub) + '.');
        f.set('worst', Math.round(worst * 10) / 10);
        if (delay > need) f.add('late');
        f.go('t' + i, delay > need ? 'late' : 'ok', 'Delay ' + (delay < 1 ? Math.round(delay * 60) + ' seconds' : Math.round(delay) + ' minutes') + (delay > need ? ', more than the ' + NEEDS[s.need].within + ' target.' : ', within the ' + NEEDS[s.need].within + ' target.'), delay > need ? 'bad' : 'ok');
      });
      f.plan('end-to-end delay = wait for the next run + processing\nworst case here: ' + (m.every ? m.every + ' min interval' : 'no wait') + ' + ' + m.proc + ' min = about ' + Math.round(worst) + ' min');
      f.bars([['Worst delay', Math.round(worst), 'dd-bar-now'], ['Target', need, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.late > 0, (s, r) => NEEDS[s.need].name + ' needs data within ' + NEEDS[s.need].within + ', but ' + MODES[s.mode].name.toLowerCase() + ' leaves ' + r.totals.late + ' purchases up to ' + Math.round(r.totals.worst) + ' minutes old.']
    ],
    missions: [
      { id: 'fraud', text: 'Meet the <b>fraud alert</b> target', test: (s, r) => s.need === 'fraud' && !r.totals.late },
      { id: 'cheap', text: 'Meet the <b>dashboard</b> target with the <b>fewest runs</b> a day', test: (s, r) => s.need === 'dash' && s.mode === 'q15' },
      { id: 'hourly', text: 'Discover why <b>hourly</b> misses a 60-minute target', test: s => s.need === 'dash' && s.mode === 'hourly' }
    ]
  });

  D.sql.push(
    { id: 'journey', challenge: 'Count how many event rows arrived and how many distinct orders they describe.', sql: 'SELECT COUNT(*) AS arrivals, COUNT(DISTINCT order_id) AS orders\nFROM events;' },
    { id: 'role', challenge: 'Count orders in each status, so you know what the source system actually holds.', sql: 'SELECT status, COUNT(*) AS orders\nFROM orders\nGROUP BY status\nORDER BY status;' },
    { id: 'contract', challenge: 'Find the orders whose amount is missing (NULL). Return id and status, ordered by id.', sql: 'SELECT id, status\nFROM orders\nWHERE cents IS NULL\nORDER BY id;' },
    { id: 'latency', challenge: 'Find the worst delay, in minutes, between when an event happened (event_min) and when it arrived (arrival_min).', sql: 'SELECT MAX(arrival_min - event_min) AS worst_delay\nFROM events;' }
  );
})();
