// Chapter 21 · Capstone projects: dioramas and SQL workshops.
(function () {
  'use strict';
  const D = window.DIORAMA = window.DIORAMA || {};
  D.labs = D.labs || []; D.sql = D.sql || [];

  // ---------- 1. Capstone: a retail warehouse ----------
  const ASKS = [
    { k: 'asof', label: 'Q3 revenue by region, as customers were located then', ok: s => s.model === 'star', yes: 'fct_orders joins dim_customer on the SCD2 surrogate key valid at order time.', no: 'The wide table holds today\'s region: customers who moved shift past revenue to the wrong region.' },
    { k: 'fresh', label: 'Yesterday\'s sales on the dashboard by 07:00', ok: s => s.ingest === 'cdc', yes: 'CDC lands changes continuously; incremental models finish by 05:40.', no: 'The nightly full reload of 900 GB finishes at 08:20.' },
    { k: 'cost', label: 'Monthly compute under $8,000', ok: s => s.ingest === 'cdc' && s.layout, yes: 'Incremental loads and date-partitioned, clustered facts: $6,500.', no: 'Full reloads and full scans: the bill is $19,000.' },
    { k: 'trust', label: 'A source sends negative quantities one night', ok: s => s.tests, yes: 'Contract tests fail the staging model; yesterday\'s good numbers stay published.', no: 'Negative quantities reach the board dashboard.' }
  ];
  D.labs.push({
    id: 'capwarehouse', kind: 'flow', kicker: 'Capstone 1', title: 'Build the retail warehouse the business asked for',
    brief: 'A retailer wants a warehouse for sales analytics. The business has four requirements. Combine ingestion, modelling, physical layout and testing (chapters 2–9 and 17) to meet <b>all four</b>.',
    queueName: 'Requirements', probeTag: 'Ask', speed: 620, rebuildOn: [],
    records: ASKS.map(a => ({ k: a.k, label: a.label })),
    stations: s => [{ k: 'wh', name: (s.ingest === 'cdc' ? 'CDC + incremental' : 'Nightly full reload') + ' · ' + (s.model === 'star' ? 'star schema, SCD2 customers' : 'one wide table') + (s.layout ? ' · partitioned' : '') + (s.tests ? ' · tested' : ''), color: 0x2f6f8f }],
    sinks: [{ k: 'ok', name: 'Met' }, { k: 'bad', name: 'Not met', color: 0xb5674a }],
    inputs: [
      { key: 'ingest', type: 'seg', label: 'Ingestion', options: [['full', 'Nightly full reload'], ['cdc', 'CDC + incremental models']] },
      { key: 'model', type: 'seg', label: 'Model', options: [['wide', 'One wide table'], ['star', 'Star schema with SCD2 customers']] },
      { key: 'layout', type: 'toggle', label: 'Partition facts by date and cluster by store' },
      { key: 'tests', type: 'toggle', label: 'Contracts and tests with write-audit-publish' }
    ],
    defaults: { ingest: 'full', model: 'wide', layout: false, tests: false },
    stats: [['met', 'Requirements met', 'of 4']],
    headline: 'met',
    process(s, f) {
      ASKS.forEach(a => {
        f.go(a.k, 'wh', a.label + '.');
        if (a.ok(s)) { f.add('met'); f.go(a.k, 'ok', a.yes, 'hit'); } else f.go(a.k, 'bad', a.no, 'bad');
      });
      f.plan('sources → ' + (s.ingest === 'cdc' ? 'Debezium/Fivetran CDC → raw (append)' : 'nightly COPY of full tables') + '\nmodels: ' + (s.model === 'star' ? 'stg_* → dim_customer (SCD2), dim_product, dim_store, dim_date → fct_order_lines' : 'stg_* → orders_wide') + (s.layout ? '\nfct partitioned by order_date, clustered by store_id' : '') + (s.tests ? '\ntests: not_null, unique, accepted ranges; publish only if audits pass' : ''));
      f.bars([['Met', ASKS.filter(a => a.ok(s)).length, 'dd-bar-now'], ['Asked', 4, 'dd-bar-ref']]);
    },
    warn: [[(s, r) => r.totals.met < 4, (s, r) => (4 - r.totals.met) + ' business requirement' + (4 - r.totals.met > 1 ? 's are' : ' is') + ' not met. Each one maps to a design decision from earlier chapters.']],
    missions: [
      { id: 'all', text: 'Meet <b>all 4</b> requirements', test: (s, r) => r.totals.met === 4 },
      { id: 'asof', text: 'See a wide table misreport <b>history</b>', test: s => s.model === 'wide' },
      { id: 'cost', text: 'See partitioning alone not fix <b>cost</b>', test: s => s.layout && s.ingest === 'full' }
    ]
  });

  // ---------- 2. Capstone: repair an event pipeline ----------
  const BUGS = [
    { k: 'dup', label: 'Revenue 3% too high after consumer restarts', fix: 'idem', yes: 'Sink upserts by event_id: replays overwrite instead of adding.', no: 'At-least-once delivery replays events; the sink appends duplicates.' },
    { k: 'late', label: 'Mobile purchases missing from hourly totals', fix: 'late', yes: 'Watermark with 30 minutes allowed lateness; late events update their window.', no: 'Phones that were offline send events late; closed windows drop them.' },
    { k: 'schema', label: 'Pipeline crashes when the app adds a field', fix: 'reg', yes: 'Schema registry enforces backward compatibility; consumers read new fields as optional.', no: 'An unannounced schema change breaks deserialisation at 02:00.' },
    { k: 'small', label: 'Lake queries slow down every week', fix: 'compact', yes: 'Hourly compaction merges small files into ~512 MB files.', no: '400,000 tiny files a day: listing and opening files dominates query time.' }
  ];
  D.labs.push({
    id: 'cappipeline', kind: 'flow', kicker: 'Capstone 2', title: 'Repair a failing clickstream pipeline',
    brief: 'You inherit an event pipeline: app → Kafka → stream processor → lake. Users report four problems. Diagnose each and apply the fix from chapters 2–7, until <b>all four</b> are resolved.',
    queueName: 'Bug reports', probeTag: 'Report', speed: 620, rebuildOn: [],
    records: BUGS.map(b => ({ k: b.k, label: b.label })),
    stations: [{ k: 'kafka', name: 'Kafka', color: 0x5f86c6 }, { k: 'proc', name: 'Stream processor → lake', color: 0x2f6f8f }],
    sinks: [{ k: 'ok', name: 'Fixed' }, { k: 'bad', name: 'Still broken', color: 0xb5674a }],
    inputs: [
      { key: 'idem', type: 'toggle', label: 'Idempotent sink keyed by event_id' },
      { key: 'late', type: 'toggle', label: 'Event-time windows with watermark and allowed lateness' },
      { key: 'reg', type: 'toggle', label: 'Schema registry with backward compatibility' },
      { key: 'compact', type: 'toggle', label: 'Table format with scheduled compaction' }
    ],
    defaults: { idem: false, late: false, reg: false, compact: false },
    stats: [['fixed', 'Problems fixed', 'of 4']],
    headline: 'fixed',
    process(s, f) {
      BUGS.forEach(b => {
        f.go(b.k, 'kafka', b.label + '.');
        f.go(b.k, 'proc', 'Trace it through the pipeline.');
        if (s[b.fix]) { f.add('fixed'); f.go(b.k, 'ok', b.yes, 'hit'); } else f.go(b.k, 'bad', b.no, 'bad');
      });
      f.plan([s.idem ? 'MERGE INTO events t USING batch s ON t.event_id = s.event_id WHEN NOT MATCHED THEN INSERT …' : '-- INSERT INTO events (append)', s.late ? 'window: tumbling 1h on event_time, watermark 30 min, allowed lateness 30 min' : '-- windows on processing time', s.reg ? 'schema registry: BACKWARD compatibility' : '-- JSON without schema', s.compact ? 'Iceberg: rewrite_data_files hourly, target 512 MB' : '-- raw Parquet files per micro-batch'].join('\n'));
      f.bars([['Fixed', BUGS.filter(b => s[b.fix]).length, 'dd-bar-now'], ['Reported', 4, 'dd-bar-ref']]);
    },
    warn: [[(s, r) => r.totals.fixed < 4, (s, r) => (4 - r.totals.fixed) + ' problem' + (4 - r.totals.fixed > 1 ? 's remain' : ' remains') + '. Each symptom points to one missing guarantee: idempotency, event time, schema compatibility or file layout.']],
    missions: [
      { id: 'all', text: 'Fix <b>all 4</b>', test: (s, r) => r.totals.fixed === 4 },
      { id: 'dup', text: 'Fix the <b>duplicates</b> first', test: s => s.idem },
      { id: 'late', text: 'Bring back the <b>late</b> mobile events', test: s => s.late }
    ]
  });

  // ---------- 3. Capstone: lead a database incident ----------
  D.labs.push({
    id: 'capincident', kind: 'flow', kicker: 'Capstone 3', title: 'Lead the response when checkout goes down',
    brief: 'At 18:02 on a sale day, checkout requests start timing out. You are on call. Lead the incident: restore service fast, keep people informed, and make sure it does not happen again. (The cause, which you can find in <code>pg_locks</code>, is a migration waiting for a lock.)',
    queueName: 'Incident', probeTag: 'Step', speed: 660, rebuildOn: [],
    records: [{ k: 'declare', label: 'Declare an incident' }, { k: 'fix', label: 'Restore checkout' }, { k: 'comms', label: 'Customers and support' }, { k: 'after', label: 'Next week' }],
    stations: [{ k: 'ic', name: 'Incident commander', color: 0x5f86c6 }, { k: 'db', name: 'Orders database', color: 0x2f6f8f }],
    sinks: [{ k: 'ok', name: 'Good' }, { k: 'bad', name: 'Harm', color: 0xb5674a }],
    inputs: [
      { key: 'roles', type: 'toggle', label: 'Assign roles: commander, investigator, communicator' },
      { key: 'act', type: 'seg', label: 'First action', options: [['restart', 'Restart the database'], ['failover', 'Fail over to the replica'], ['kill', 'Check pg_locks, cancel the blocking migration']] },
      { key: 'comms', type: 'toggle', label: 'Status page and support updates every 15 minutes' },
      { key: 'review', type: 'toggle', label: 'Blameless review: lock_timeout in migrations, CI lint' }
    ],
    defaults: { roles: false, act: 'restart', comms: false, review: false },
    stats: [['down', 'Checkout down', 'minutes'], ['repeat', 'Happens again next week']],
    headline: 'down',
    process(s, f) {
      let down = { restart: 26, failover: 22, kill: 6 }[s.act];
      f.go('declare', 'ic', s.roles ? 'One commander coordinates; one engineer investigates; one communicates.' : 'Three engineers jump in at once.');
      if (!s.roles) { down += 10; f.go('declare', 'bad', 'Two people change things at the same time and confuse the evidence: +10 minutes.', 'bad'); }
      else f.go('declare', 'ok', 'Clear ownership of each task.', 'hit');
      f.go('fix', 'db', { restart: 'Restart: connections drop; on startup the deploy pipeline reruns the migration, which queues for the lock again.', failover: 'Failover: the new primary works until the pipeline reruns the migration there.', kill: 'pg_locks shows ALTER TABLE orders waiting behind a report, with 400 queries queued behind it. Cancel the ALTER.' }[s.act]);
      f.go('fix', s.act === 'kill' ? 'ok' : 'bad', s.act === 'kill' ? 'Queries drain in seconds: checkout recovers.' : 'Checkout fails again until someone finally reads pg_locks.', s.act === 'kill' ? 'hit' : 'bad');
      f.go('comms', 'ic', 'Customers see errors; support gets calls.');
      f.go('comms', s.comms ? 'ok' : 'bad', s.comms ? 'Status page updated at 18:06; support has a script.' : 'Customers learn about it on social media; support has nothing to say.', s.comms ? 'hit' : 'bad');
      const repeat = s.review ? 'no' : 'yes';
      f.go('after', 'ic', 'What stops it next time?');
      f.go('after', s.review ? 'ok' : 'bad', s.review ? 'Migrations now set lock_timeout and retry; a linter blocks unsafe DDL (chapter 16).' : 'No review: the next migration on a busy table does the same.', s.review ? 'hit' : 'bad');
      f.set('down', down); f.set('repeat', repeat); f.set('comms', s.comms ? 'yes' : 'no');
      f.plan("SELECT pid, wait_event_type, state, left(query, 50), pg_blocking_pids(pid)\nFROM pg_stat_activity WHERE datname = 'shop' AND wait_event_type = 'Lock';\n" + (s.act === 'kill' ? 'SELECT pg_cancel_backend(<migration pid>);' : ''));
      f.bars([['Down min', down, 'dd-bar-now'], ['Target min', 10, 'dd-bar-ref']]);
    },
    warn: [
      [s => s.act !== 'kill', 'Restarting or failing over does not remove the cause: the migration runs again and blocks again. Look at locks and waits first (chapter 17).'],
      [s => !s.roles, 'Without an incident commander, people act on top of each other and the outage lasts longer.'],
      [s => !s.comms, 'Silence makes an outage worse: customers and support need regular updates.'],
      [s => !s.review, 'Without a review and a fix to the process, the same incident will return.']
    ],
    missions: [
      { id: 'all', text: 'Under 10 minutes down, informed, and no repeat', test: (s, r) => r.totals.down <= 10 && r.totals.comms === 'yes' && r.totals.repeat === 'no' },
      { id: 'restart', text: 'See a restart <b>not</b> fix it', test: s => s.act === 'restart' },
      { id: 'roles', text: 'See the cost of <b>no roles</b>', test: s => !s.roles && s.act === 'kill' }
    ]
  });

  // ---------- 4. Capstone: an end-to-end lakehouse ----------
  const clock = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  D.labs.push({
    id: 'caplakehouse', kind: 'dag', kicker: 'Capstone 4', title: 'Run an end-to-end lakehouse night',
    brief: 'Tonight the source export is <b>40 minutes late</b> (it lands at 02:40) and contains <b>2% duplicate keys</b>. Gold tables feed the 07:00 board dashboard and an ML feature store. Publish <b>complete, clean</b> data by <b>07:00</b>, and never let readers see a half-written table.',
    probeTag: 'Run', rebuildOn: ['wap'],
    tasks: s => [
      { k: 'src', name: 'Source export lands', deps: [], mins: 40, desc: 'Expected 02:00, arrives 02:40 tonight.' },
      { k: 'bronze', name: 'Bronze: ingest raw', deps: ['src'], mins: 20, desc: 'Append the export as-is.' },
      { k: 'silver', name: 'Silver: clean and dedupe', deps: ['bronze'], mins: 30, desc: 'Types, keys, deduplication.' }
    ].concat(s.wap ? [{ k: 'audit', name: 'Audit gate (WAP)', deps: ['silver'], mins: 10, desc: 'Row counts, uniqueness, ranges on a staging branch.' }] : []).concat([
      { k: 'gold', name: 'Gold: facts and dimensions', deps: [s.wap ? 'audit' : 'silver'], mins: 40, desc: 'Star schema for BI.' },
      { k: 'bi', name: 'Board dashboard', deps: ['gold'], mins: 10, desc: 'Must be ready by 07:00.' },
      { k: 'ml', name: 'Feature store', deps: ['gold'], mins: 15, desc: 'Daily customer features.' }
    ]),
    inputs: [
      { key: 'fmt', type: 'seg', label: 'Table format', options: [['parquet', 'Plain Parquet folders'], ['iceberg', 'Iceberg tables (atomic commits)']] },
      { key: 'trig', type: 'seg', label: 'Trigger', options: [['cron', 'Cron at 02:00'], ['asset', 'When the export lands (data-aware)']] },
      { key: 'wap', type: 'toggle', label: 'Write-audit-publish gate before gold' }
    ],
    defaults: { fmt: 'parquet', trig: 'cron', wap: false },
    stats: [['end', 'Dashboard ready', 'deadline 07:00'], ['complete', 'Complete data'], ['clean', 'Duplicates in gold'], ['torn', 'Half-written reads']],
    headline: 'end',
    run(s, f, tasks) {
      const start = s.trig === 'cron' ? 120 : 160;
      let t = start;
      const complete = s.trig === 'asset';
      ['bronze', 'silver'].concat(s.wap ? ['audit'] : []).concat(['gold', 'bi']).forEach(k => {
        const task = tasks.find(x => x.k === k);
        f.go(k, clock(t) + ' ' + task.name + (k === 'bronze' && !complete ? ': the export is not there yet; reads yesterday\'s partial folder.' : '') + (k === 'audit' ? ': duplicate keys found and quarantined; clean batch published.' : '') + '.', k === 'bronze' && !complete ? 'bad' : 'hit');
        t += task.mins;
      });
      f.mark(['src'], complete ? 'hit' : 'bad', complete ? 'The sensor fires at 02:40 when the export lands.' : 'Cron starts at 02:00 regardless: the export arrives 40 minutes later, after bronze has read.');
      f.mark(['ml'], 'hit', 'Features built from gold.');
      const clean = s.wap ? 'none' : '2%';
      if (!s.wap) f.mark(['gold'], 'bad', '2% duplicate keys double-count revenue in gold.');
      const torn = s.fmt === 'parquet' ? 'yes' : 'no';
      if (torn === 'yes') f.note('The dashboard refresh reads the gold folder while files are being replaced: some queries see half old, half new data.', 'bi');
      f.set('end', clock(t)); f.set('endMin', t); f.set('complete', complete ? 'yes' : 'no'); f.set('clean', clean); f.set('torn', torn);
      f.plan((s.trig === 'asset' ? '@asset(deps=[source_export])  # runs when the export lands' : 'schedule = "0 2 * * *"') + '\n' + (s.fmt === 'iceberg' ? 'tables: Iceberg (snapshot commit per write)' : 'tables: Parquet folders (overwrite in place)') + (s.wap ? '\nwrite to branch → audit → fast-forward main' : ''));
      f.bars([['Ready (min after 00:00)', t, 'dd-bar-now'], ['Deadline', 420, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.complete === 'no', 'Cron started before the export arrived, so gold was built from partial data and nobody was told. Trigger on data, not the clock (chapter 5).'],
      [(s, r) => r.totals.clean !== 'none', 'Duplicates flowed straight into gold. Audit before publishing (chapter 4).'],
      [(s, r) => r.totals.torn === 'yes', 'Plain Parquet folders have no atomic commit: readers can see half-written tables. Use a table format (chapter 7).']
    ],
    missions: [
      { id: 'all', text: 'Complete, clean, atomic, and ready by <b>07:00</b>', test: (s, r) => r.totals.complete === 'yes' && r.totals.clean === 'none' && r.totals.torn === 'no' && r.totals.endMin <= 420 },
      { id: 'cron', text: 'See cron build gold from <b>partial</b> data', test: s => s.trig === 'cron' },
      { id: 'torn', text: 'See a <b>half-written</b> read', test: s => s.fmt === 'parquet' }
    ]
  });

  D.sql.push(
    { id: 'capwarehouse', challenge: 'As-was reporting: paid revenue by the region each customer was in on the order day (SCD2 history).', sql: "SELECT h.region, SUM(o.cents) AS revenue_cents\nFROM orders o\nJOIN history h ON h.customer_id = o.customer_id\n            AND o.day_no >= h.start_day AND o.day_no < h.end_day\nWHERE o.status = 'paid'\nGROUP BY h.region\nORDER BY h.region;" },
    { id: 'cappipeline', challenge: 'Clean the clickstream: keep the first copy of each event_id and flag events more than 5 minutes late.', sql: "SELECT event_id, order_id, event_min, arrival_min,\n       CASE WHEN arrival_min - event_min > 5 THEN 'late' ELSE 'on time' END AS timeliness\nFROM (\n  SELECT e.*, ROW_NUMBER() OVER (PARTITION BY event_id ORDER BY arrival_min) AS copy_no\n  FROM events e\n) t\nWHERE copy_no = 1\nORDER BY event_id;" },
    { id: 'capincident', challenge: 'Find the blockers: who holds locks others wait for, what role they run as, and for how long.', sql: 'SELECT w.holder, s.role_name, s.age_min, COUNT(*) AS waiting\nFROM waits w\nLEFT JOIN sessions s ON s.id = w.holder\nGROUP BY w.holder, s.role_name, s.age_min\nORDER BY waiting DESC, w.holder;' },
    { id: 'caplakehouse', challenge: 'A gold table: paid revenue per day with a running total.', sql: "SELECT day_no, SUM(cents) AS revenue_cents,\n       SUM(SUM(cents)) OVER (ORDER BY day_no) AS running_cents\nFROM orders\nWHERE status = 'paid'\nGROUP BY day_no\nORDER BY day_no;" }
  );
})();
