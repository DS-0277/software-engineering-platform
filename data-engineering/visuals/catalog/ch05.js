// Chapter 5 · Orchestration: dioramas and SQL workshops.
(function () {
  'use strict';
  const D = window.DIORAMA = window.DIORAMA || {};
  D.labs = D.labs || []; D.sql = D.sql || [];
  const clock = m => { const t = 5 * 60 + Math.round(m); return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };

  // ---------- 1. DAGs and the critical path ----------
  function dagTasks(s) {
    const base = [
      { k: 'eo', name: 'extract_orders', mins: 20, deps: [] },
      { k: 'ep', name: 'extract_payments', mins: 15, deps: [] },
      { k: 'ec', name: 'extract_crm', mins: 10, deps: [] },
      { k: 'co', name: 'clean_orders', mins: 25, deps: ['eo'] },
      { k: 'cp', name: 'clean_payments', mins: 10, deps: ['ep'] }
    ];
    const join = s.split
      ? [{ k: 'j1', name: 'join part 1', mins: 14, deps: ['co', 'cp', 'ec'], color: 0xd4a84a }, { k: 'j2', name: 'join part 2', mins: 14, deps: ['co', 'cp', 'ec'], color: 0xd4a84a }, { k: 'j3', name: 'join part 3', mins: 14, deps: ['co', 'cp', 'ec'], color: 0xd4a84a }, { k: 'jm', name: 'combine', mins: 3, deps: ['j1', 'j2', 'j3'], color: 0xd4a84a }]
      : [{ k: 'jr', name: 'join_revenue', mins: 40, deps: ['co', 'cp', 'ec'], color: 0xd4a84a }];
    const last = s.split ? 'jm' : 'jr';
    return base.concat(join, [{ k: 'pub', name: 'publish', mins: 5, deps: [last], color: 0x7fae6b }])
      .map(t => Object.assign(t, { desc: 'Needs ' + t.mins + ' minutes of one worker.' }));
  }
  function schedule(tasks, workers) {
    const by = {}; tasks.forEach(t => { by[t.k] = t; });
    const rest = {}; const tail = k => rest[k] != null ? rest[k] : (rest[k] = by[k].mins + Math.max(0, ...tasks.filter(t => t.deps.includes(k)).map(t => tail(t.k))));
    tasks.forEach(t => tail(t.k));
    const done = {}, start = {}, free = Array(workers).fill(0), order = [];
    let left = tasks.slice();
    while (left.length) {
      // earliest a worker is free, and the earliest moment some task is ready
      const ready = left.map(t => ({ t, at: Math.max(0, ...t.deps.map(d => done[d] != null ? done[d] : Infinity)) })).filter(x => x.at < Infinity);
      const w = free.indexOf(Math.min(...free));
      const now = Math.max(free[w], Math.min(...ready.map(x => x.at)));
      const cand = ready.filter(x => x.at <= now).sort((a, b) => rest[b.t.k] - rest[a.t.k])[0];
      start[cand.t.k] = now; done[cand.t.k] = now + cand.t.mins; free[w] = done[cand.t.k];
      order.push({ t: cand.t, w, at: now });
      left = left.filter(t => t !== cand.t);
    }
    // critical path: follow the longest tail from the roots
    let crit = [], cur = tasks.filter(t => !t.deps.length).sort((a, b) => rest[b.k] - rest[a.k])[0];
    while (cur) { crit.push(cur.k); const next = tasks.filter(t => t.deps.includes(cur.k)).sort((a, b) => rest[b.k] - rest[a.k])[0]; cur = next; }
    return { order, done, end: Math.max(...Object.values(done)), crit, critLen: Math.max(...tasks.filter(t => !t.deps.length).map(t => rest[t.k])), total: tasks.reduce((a, t) => a + t.mins, 0) };
  }
  D.labs.push({
    id: 'dag', kind: 'dag', kicker: 'DAGs', title: 'Finish the nightly pipeline by 07:00',
    brief: 'The nightly run starts at <b>05:00</b> and the revenue report must be published by <b>07:00</b>. Tasks wait for their upstream tasks, and each takes one worker. Choose how many workers run in parallel, and whether to split the slow join.',
    probeTag: 'Scheduler', rebuildOn: ['split'],
    tasks: dagTasks,
    inputs: [
      { key: 'workers', type: 'seg', label: 'Workers', options: [['1', '1'], ['2', '2'], ['4', '4']] },
      { key: 'split', type: 'toggle', label: 'Split join_revenue into 3 parallel parts by region' }
    ],
    defaults: { workers: '1', split: false },
    stats: [['end', 'Published at', 'deadline 07:00'], ['crit', 'Critical path'], ['busy', 'Worker time used']],
    headline: 'end',
    run(s, f, tasks) {
      const r = schedule(tasks, +s.workers);
      r.order.slice().sort((a, b) => a.at - b.at).forEach(o => {
        f.go(o.t.k, clock(o.at) + ' · worker ' + (o.w + 1) + ' starts ' + o.t.name + ' (' + o.t.mins + ' min), done at ' + clock(o.at + o.t.mins) + '.', 'hit');
      });
      f.set('end', clock(r.end)); f.set('endMin', r.end); f.set('crit', r.critLen + ' min'); f.set('busy', r.total + ' min');
      f.mark(r.crit, 'scan', 'Critical path: ' + r.crit.map(k => tasks.find(t => t.k === k).name).join(' → ') + ' = ' + r.critLen + ' min. No number of workers can beat it.', r.crit[r.crit.length - 1]);
      f.plan('with DAG(schedule="0 5 * * *", max_active_tasks=' + s.workers + '):\n  [extract_orders >> clean_orders,\n   extract_payments >> clean_payments,\n   extract_crm] >> ' + (s.split ? '[join_eu, join_us, join_apac] >> combine' : 'join_revenue') + ' >> publish');
      f.bars([['Run (min)', r.end, 'dd-bar-now'], ['Budget', 120, 'dd-bar-ref'], ['Critical path', r.critLen, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.endMin > 120, (s, r) => 'The report is published at ' + r.totals.end + ', after the 07:00 deadline. ' + (s.workers === '1' ? 'One worker runs every task one after another: ' + r.totals.busy + ' of work in a row.' : 'Add workers, or shorten the critical path.')]
    ],
    missions: [
      { id: 'on', text: 'Publish by <b>07:00</b> with as few workers as possible', test: (s, r) => r.totals.endMin <= 120 && s.workers === '2' },
      { id: 'fast', text: 'Get the run under <b>75 minutes</b>', test: (s, r) => r.totals.endMin < 75 },
      { id: 'crit', text: 'See that 4 workers without a split still wait on the <b>critical path</b>', test: s => s.workers === '4' && !s.split }
    ]
  });

  // ---------- 2. Schedules, logical dates and backfills ----------
  const RUNS = [2, 3, 4, 5];
  D.labs.push({
    id: 'schedule', kind: 'flow', kicker: 'Scheduling', title: 'Catch up after the scheduler was down for three days',
    brief: 'A daily job loads one day of orders into the partition for that day. The scheduler was down for <b>days 2, 3 and 4</b> and comes back on the morning of day 6, when day 5 is due. Every partition from day 2 to day 5 should hold <b>its own day\'s orders</b>.',
    queueName: 'Scheduled runs', probeTag: 'Run', speed: 640,
    records: RUNS.map(d => ({ k: 'r' + d, label: 'Run for day ' + d, fields: { logical_date: 'day ' + d, data_interval: '[day ' + d + ', day ' + (d + 1) + ')', normally_runs: 'morning of day ' + (d + 1) }, color: d < 5 ? 0xd9a77a : 0xe9c9a4, note: d < 5 ? 'Due while the scheduler was down.' : '' })),
    stations: [
      { k: 'sched', name: 'Scheduler', desc: 'Creates one run per interval. With catchup, it also creates runs for intervals it missed.' },
      { k: 'job', name: 'Load job', desc: 'Reads orders for a date and overwrites that date\'s partition.', color: 0x2f6f8f }
    ],
    sinks: RUNS.map(d => ({ k: 'p' + d, name: 'day=' + d, desc: 'Partition for day ' + d + '.' })).concat([{ k: 'never', name: 'Never ran', desc: 'Intervals with no run.', color: 0xb9a88f }]),
    inputs: [
      { key: 'catchup', type: 'toggle', label: 'Catchup: create runs for missed intervals' },
      { key: 'date', type: 'seg', label: 'The job reads orders for', options: [['now', '<code>CURRENT_DATE - 1</code>'], ['ds', 'its logical date <code>{{ ds }}</code>']] }
    ],
    defaults: { catchup: false, date: 'now' },
    stats: [['right', 'Partitions correct', 'should be 4'], ['wrong', 'Holding the wrong day'], ['empty', 'Never loaded']],
    headline: 'right',
    process(s, f) {
      RUNS.forEach(d => {
        if (d < 5 && !s.catchup) { f.add('empty'); f.go('r' + d, 'never', 'No catchup: the run for day ' + d + ' is never created. day=' + d + ' stays empty.', 'bad'); return; }
        f.go('r' + d, 'sched', d < 5 ? 'Catchup creates the missed run for day ' + d + ' on the morning of day 6.' : 'The normal run for day 5 starts on the morning of day 6.');
        const reads = s.date === 'ds' ? d : 5;
        f.go('r' + d, 'job', 'The job reads orders for day ' + reads + (s.date === 'now' ? ' (today is day 6, so CURRENT_DATE - 1 is always day 5).' : ' (its logical date).'));
        if (reads === d) { f.add('right'); f.go('r' + d, 'p' + d, 'day=' + d + ' holds day ' + d + ' orders.', 'hit'); }
        else { f.add('wrong'); f.go('r' + d, 'p' + d, 'day=' + d + ' now holds day 5\'s orders: wrong, and nothing failed.', 'bad'); }
      });
      f.plan('@dag(schedule="@daily", catchup=' + (s.catchup ? 'True' : 'False') + ')\n  load = SQLExecuteQueryOperator(sql="""\n    DELETE FROM orders_daily WHERE day = \'{{ ds }}\';\n    INSERT INTO orders_daily\n    SELECT * FROM raw.orders\n    WHERE order_date = ' + (s.date === 'ds' ? "'{{ ds }}'" : 'CURRENT_DATE - 1') + ';""")');
    },
    warn: [
      [(s, r) => r.totals.empty > 0, (s, r) => r.totals.empty + ' days were never loaded: without catchup the scheduler skips intervals it missed, and dashboards show zero sales for days 2 to 4.'],
      [(s, r) => r.totals.wrong > 0, (s, r) => 'Catchup ran every missed day, but the job reads CURRENT_DATE - 1, so ' + r.totals.wrong + ' partitions hold day 5\'s orders. A job must load its logical date, not "yesterday by the clock".']
    ],
    missions: [
      { id: 'all', text: 'All <b>4 partitions</b> hold the right day', test: (s, r) => r.totals.right === 4 },
      { id: 'clock', text: 'See catchup copy the <b>same day</b> into every partition', test: (s, r) => r.totals.wrong === 3 },
      { id: 'gap', text: 'See the gap <b>without catchup</b>', test: s => !s.catchup }
    ]
  });

  // ---------- 3. Retries, timeouts and concurrency ----------
  const TABLES = ['orders', 'payments', 'refunds', 'customers', 'products', 'stock', 'carts', 'coupons', 'reviews', 'returns', 'shipments', 'invoices'];
  D.labs.push({
    id: 'workflow', kind: 'flow', kicker: 'Retries and pools', title: 'Copy twelve tables without knocking over production',
    brief: 'Twelve copy tasks read from the production database, which allows <b>5 connections</b> for jobs; the shop\'s checkout needs the rest. The <code>payments</code> copy hits a <b>brief network timeout</b> on its first try. Get every table copied without refusing checkout connections.',
    queueName: 'Copy tasks', probeTag: 'Task', speed: 520,
    records: TABLES.map((t, i) => ({ k: 't' + i, label: 'copy_' + t, fields: { table: t, needs: '1 connection' }, color: t === 'payments' ? 0xd9a77a : 0xe9c9a4, note: t === 'payments' ? 'Its first attempt times out.' : '' })),
    stations: [
      { k: 'pool', name: 'Worker slots', desc: 'How many tasks may run at once.' },
      { k: 'db', name: 'Production DB', desc: '5 connections are reserved for jobs. More than that are refused, and checkout starts failing too.', color: 0x5f86c6 }
    ],
    sinks: [
      { k: 'ok', name: 'Copied', desc: 'Tables copied to the warehouse.' },
      { k: 'fail', name: 'Failed', desc: 'Tasks that gave up.', color: 0xb5674a }
    ],
    inputs: [
      { key: 'pool', type: 'seg', label: 'Tasks running at once', options: [['all', 'Unlimited'], ['4', 'Pool of 4']] },
      { key: 'retries', type: 'toggle', label: 'Retry failed tasks 3 times with exponential backoff' }
    ],
    defaults: { pool: 'all', retries: false },
    stats: [['ok', 'Tables copied', 'there are 12'], ['fail', 'Failed'], ['refused', 'Connections refused'], ['peak', 'Peak connections']],
    headline: 'ok',
    process(s, f) {
      const cap = s.pool === 'all' ? 99 : 4;
      let queue = TABLES.map((t, i) => ({ k: 't' + i, t, tries: 0 })), peak = 0, wave = 0;
      while (queue.length && wave < 4) {
        const batch = queue.slice(0, cap), next = queue.slice(cap);
        peak = Math.max(peak, batch.length);
        f.note('Wave ' + (wave + 1) + ': ' + batch.length + ' tasks start together' + (wave ? ' after a ' + Math.pow(2, wave - 1) * 30 + ' s backoff' : '') + '.', 'pool');
        let conns = 0; const retry = [];
        batch.forEach(x => {
          x.tries++;
          f.go(x.k, 'pool', 'copy_' + x.t + ' starts (attempt ' + x.tries + ').');
          conns++;
          if (conns > 5) {
            f.add('refused');
            f.go(x.k, 'db', 'Connection ' + conns + ' of 5 is refused: too many connections. Checkout requests fail at the same moment.', 'bad');
            if (s.retries && x.tries <= 3) retry.push(x); else { f.add('fail'); f.go(x.k, 'fail', 'copy_' + x.t + ' fails' + (s.retries ? ' after its last retry.' : ' with no retry.'), 'bad'); }
            return;
          }
          f.go(x.k, 'db', 'Connection ' + conns + ' of 5 opened.');
          if (x.t === 'payments' && x.tries === 1) {
            f.go(x.k, 'db', 'Network timeout while reading payments.', 'bad');
            if (s.retries) retry.push(x); else { f.add('fail'); f.go(x.k, 'fail', 'copy_payments fails on a 2-second network blip, and nobody retries it.', 'bad'); }
            return;
          }
          f.add('ok'); f.go(x.k, 'ok', x.t + ' copied.', 'hit');
        });
        // finished tasks release slots; queued tasks run next, retries go to the back of the queue
        queue = next.concat(retry); wave++;
      }
      f.set('peak', peak);
      f.plan('copy_tasks = [copy(t) for t in tables]\n  pool="prod_db"' + (s.pool === '4' ? ', pool_slots=4  # pool size 4' : '  # no pool: all 12 start at once') + '\n  retries=' + (s.retries ? '3, retry_exponential_backoff=True,\n  retry_delay=timedelta(seconds=30)' : '0') + '\n  execution_timeout=timedelta(minutes=20)');
      f.bars([['Peak connections', peak, 'dd-bar-now'], ['Allowed', 5, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.refused > 0, (s, r) => r.totals.peak + ' tasks opened connections at once against a limit of 5: ' + r.totals.refused + ' were refused, and real customers saw checkout errors at the same moment. Put the tasks in a pool sized below the limit.'],
      [(s, r) => r.totals.fail > 0, (s, r) => r.totals.fail + ' table' + (r.totals.fail > 1 ? 's' : '') + ' failed on a temporary problem. Transient failures need automatic retries with backoff.']
    ],
    missions: [
      { id: 'all', text: 'Copy all <b>12 tables</b> with no refused connections', test: (s, r) => r.totals.ok === 12 && r.totals.refused === 0 },
      { id: 'storm', text: 'See retries succeed while <b>still overloading</b> the database', test: (s, r) => r.totals.ok === 12 && r.totals.refused > 0 },
      { id: 'blip', text: 'Watch one <b>network blip</b> fail a task for good', test: s => !s.retries && s.pool === '4' }
    ]
  });

  // ---------- 4. Orchestrators compared: time vs data-aware triggers ----------
  const ARRIVE = { s1: 10, s2: 160, s3: 30 }; // minutes after 01:00
  const at1 = m => { const t = 60 + m; return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
  D.labs.push({
    id: 'orchestrators', kind: 'dag', kicker: 'Triggers', title: 'Run the report when its inputs are really ready',
    brief: 'Three upstream jobs finish at different times each night. Tonight the CRM sync is late and finishes at <b>03:40</b>. The sales report takes 20 minutes and must be ready by <b>04:30</b>, built from <b>fresh</b> inputs. Choose how the report job is triggered.',
    probeTag: 'Trigger',
    tasks: [
      { k: 's1', name: 'orders sync', desc: 'Usually done by 01:10.', color: 0x5f86c6 },
      { k: 's2', name: 'CRM sync', desc: 'Usually done by 02:00. Tonight: 03:40.', color: 0xd77a6a },
      { k: 's3', name: 'payments sync', desc: 'Usually done by 01:30.', color: 0x5f86c6 },
      { k: 'build', name: 'build_sales_model', deps: ['s1', 's2', 's3'], mins: 15, desc: 'Joins the three inputs.' },
      { k: 'rep', name: 'sales_report', deps: ['build'], mins: 5, desc: 'Must be ready by 04:30.', color: 0x7fae6b }
    ],
    inputs: [
      { key: 'trig', type: 'seg', label: 'Start the report pipeline', options: [['c3', 'cron at 03:00'], ['c5', 'cron at 05:00'], ['data', 'when all 3 inputs have updated']] },
      { key: 'alert', type: 'toggle', label: 'Alert if inputs are not fresh by 03:30' }
    ],
    defaults: { trig: 'c3', alert: false },
    stats: [['ready', 'Report ready at', 'needed by 04:30'], ['stale', 'Stale inputs used'], ['alerted', 'Alerts sent']],
    headline: 'ready',
    run(s, f) {
      ['s1', 's3', 's2'].forEach(k => f.go(k, ['orders', 'CRM', 'payments'][['s1', 's2', 's3'].indexOf(k)] + ' sync finishes at ' + at1(ARRIVE[k]) + (k === 's2' ? ', late tonight.' : '.'), k === 's2' ? 'bad' : 'hit'));
      const lastIn = Math.max(...Object.values(ARRIVE));
      const start = s.trig === 'c3' ? 120 : s.trig === 'c5' ? 240 : lastIn;
      const stale = Object.keys(ARRIVE).filter(k => ARRIVE[k] > start);
      if (s.alert && 150 < lastIn) { f.add('alerted'); f.go('s2', '03:30 freshness check: CRM data is not updated yet. The owner is alerted.', 'ok'); }
      f.go('build', at1(start) + ': ' + (s.trig === 'data' ? 'the last input updated, so the pipeline starts by itself.' : 'the cron schedule fires, whether inputs are ready or not.') + (stale.length ? ' The CRM data is still yesterday\'s.' : ''), stale.length ? 'bad' : 'hit');
      const ready = start + 20;
      f.set('stale', stale.length); f.set('ready', at1(ready)); f.set('readyMin', ready);
      f.go('rep', 'Report ready at ' + at1(ready) + (stale.length ? ', built on stale CRM data.' : ready > 210 ? ', after the 04:30 deadline.' : ', on time and fresh.'), stale.length || ready > 210 ? 'bad' : 'hit');
      f.plan(s.trig === 'data'
        ? '# Airflow: data-aware scheduling\n@dag(schedule=[Dataset("orders"), Dataset("crm"), Dataset("payments")])\n# Dagster: asset sensor / AutomationCondition.eager()\n# Prefect: deployment triggered by upstream events'
        : '@dag(schedule="0 ' + (s.trig === 'c3' ? '3' : '5') + ' * * *")\n# runs at a fixed time, ready or not');
    },
    warn: [
      [(s, r) => r.totals.stale > 0, 'The report ran at 03:00 on yesterday\'s CRM data and looks perfectly normal. A fixed time is a guess about when inputs are ready. Trigger on the data, or check freshness first.'],
      [(s, r) => r.totals.readyMin > 210, 'Waiting until 05:00 is always fresh, but the report misses the 04:30 deadline every night, even when inputs are ready at 01:30.']
    ],
    missions: [
      { id: 'fresh', text: 'Ready by <b>04:30</b> on <b>fresh</b> inputs', test: (s, r) => r.totals.stale === 0 && r.totals.readyMin <= 210 },
      { id: 'alert', text: 'Get <b>alerted</b> that the CRM sync is late', test: (s, r) => r.totals.alerted > 0 },
      { id: 'stale', text: 'See a cron run build on <b>stale</b> data', test: (s, r) => r.totals.stale > 0 }
    ]
  });

  D.sql.push(
    { id: 'dag', challenge: 'From the task audit table, find the longest task in each stage. Order by stage.', sql: 'SELECT stage, MAX(minutes) AS longest\nFROM tasks\nGROUP BY stage\nORDER BY stage;' },
    { id: 'schedule', challenge: 'A data interval is half-open. Return the ids of orders in [day 2, day 4), ordered by id.', sql: 'SELECT id\nFROM orders\nWHERE day_no >= 2 AND day_no < 4\nORDER BY id;' },
    { id: 'workflow', challenge: 'List the failed tasks from the run audit table, in name order, with how long they ran.', sql: "SELECT task, minutes\nFROM tasks\nWHERE outcome = 'failed'\nORDER BY task;" },
    { id: 'orchestrators', challenge: 'A freshness check: for each day in the calendar, show whether a delivery row exists (NULL when missing). Order by day.', sql: 'SELECT c.day_no, d.state\nFROM calendar_days c\nLEFT JOIN deliveries d ON d.day_no = c.day_no\nORDER BY c.day_no;' }
  );
})();
