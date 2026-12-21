// Chapter 20 · Governance and operations: dioramas and SQL workshops.
(function () {
  'use strict';
  const D = window.DIORAMA = window.DIORAMA || {};
  D.labs = D.labs || []; D.sql = D.sql || [];

  // ---------- 1. Catalogs and lineage ----------
  const NODES = [
    { k: 'raw', name: 'raw.orders', deps: [], uses: true, desc: 'Source table. Its column cust_id is about to be renamed customer_id.' },
    { k: 'rawc', name: 'raw.customers', deps: [], uses: false, desc: 'Source table; not changing.' },
    { k: 'stg', name: 'stg_orders', deps: ['raw'], uses: true, desc: 'Selects cust_id.' },
    { k: 'stgc', name: 'stg_customers', deps: ['rawc'], uses: false, desc: 'Cleans customers.' },
    { k: 'fct', name: 'fct_orders', deps: ['stg', 'stgc'], uses: true, desc: 'Joins orders to customers on cust_id.' },
    { k: 'dash', name: 'Revenue dashboard', deps: ['fct'], uses: false, desc: 'Uses amounts and dates only.' },
    { k: 'ml', name: 'Churn model features', deps: ['fct'], uses: true, desc: 'Groups by customer.' },
    { k: 'fin', name: 'Finance export', deps: ['fct'], uses: true, desc: 'Exports customer-level totals.' },
    { k: 'nb', name: 'Analyst notebook (ad hoc)', deps: ['raw'], uses: true, desc: 'Reads raw.orders.cust_id directly; not part of any pipeline.' }
  ];
  D.labs.push({
    id: 'catalog', kind: 'dag', kicker: 'Lineage', title: 'Rename one column without breaking anyone',
    brief: 'A source team renames <code>raw.orders.cust_id</code>. Who breaks? A catalog with <b>lineage</b> answers before the change ships; a <b>data contract</b> check can stop a breaking change in CI. Break <b>no one</b>, and know <b>every</b> consumer, including the analyst\'s notebook.',
    probeTag: 'Impact', rebuildOn: [],
    tasks: () => NODES.map(n => ({ k: n.k, name: n.name, deps: n.deps, desc: n.desc })),
    inputs: [
      { key: 'lin', type: 'seg', label: 'Lineage', options: [['none', 'No catalog'], ['table', 'Table-level lineage'], ['column', 'Column-level lineage + query logs']] },
      { key: 'contract', type: 'toggle', label: 'Data contract check in CI (breaking changes need a deprecation)' }
    ],
    defaults: { lin: 'none', contract: false },
    stats: [['broken', 'Consumers broken'], ['noise', 'Owners alerted needlessly'], ['diag', 'Time to find the cause']],
    headline: 'broken',
    run(s, f) {
      const affected = NODES.filter(n => n.uses && n.k !== 'raw').map(n => n.k);
      let broken, noise, diag;
      f.go('raw', 'The column rename is proposed.', 'visit');
      if (s.contract) {
        f.mark(['raw'], 'ok', 'CI: the contract says cust_id is a published column. Renaming it is breaking: add customer_id alongside, deprecate cust_id, remove it in 90 days.');
        broken = 0;
      } else {
        f.mark(affected, 'bad', 'The rename ships; these consumers fail on their next run.');
        broken = affected.length;
      }
      if (s.lin === 'none') { noise = 0; diag = '2 days'; f.note('No lineage: failures are reported by users one by one, and each team hunts for the cause.', 'fin'); }
      else if (s.lin === 'table') {
        noise = 1; diag = '3 hours';
        f.mark(['dash'], 'scan', 'Table lineage flags the dashboard too, though it never reads the column.');
        f.mark(['nb'], 'miss', 'Invisible: ad hoc notebooks are not in table lineage.');
        f.note('Table lineage lists every table downstream of raw.orders, but misses ad hoc queries and over-warns.', 'fct');
      } else {
        noise = 0; diag = '10 minutes';
        f.mark(['dash'], 'off', 'Column lineage shows the dashboard does not use cust_id: no alert.');
        f.mark(['nb'], s.contract ? 'ok' : 'bad', 'Found through query-log harvesting: the notebook\'s owner is told.');
        f.note('Column lineage names exactly the 5 consumers of cust_id, including the notebook.', 'fct');
      }
      f.set('broken', broken); f.set('noise', noise); f.set('diag', diag); f.set('known', s.lin === 'column' ? 'yes' : 'no');
      f.plan(s.contract ? '# contract: raw_orders.yml\ncolumns:\n  - name: cust_id\n    deprecated: 2027-03-20\n    replaced_by: customer_id\n  - name: customer_id' : 'ALTER TABLE raw.orders RENAME COLUMN cust_id TO customer_id;  -- shipped');
      f.bars([['Broken', broken, 'dd-bar-now'], ['Goal', 0, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.broken > 0, (s, r) => r.totals.broken + ' consumers break, found ' + (s.lin === 'none' ? 'by users over 2 days' : 'after the fact') + '. Lineage tells you who depends on a column; a contract check stops the change before it ships.'],
      [s => s.lin !== 'column', 'The change is safe, but you still cannot see every consumer: ad hoc notebooks and queries are missing from table-level lineage.']
    ],
    missions: [
      { id: 'safe', text: 'Break no one and know <b>every</b> consumer', test: (s, r) => r.totals.broken === 0 && r.totals.known === 'yes' },
      { id: 'noise', text: 'See table lineage <b>over-warn</b>', test: s => s.lin === 'table' },
      { id: 'users', text: 'See users find the break <b>first</b>', test: s => s.lin === 'none' && !s.contract }
    ]
  });

  // ---------- 2. Privacy and retention ----------
  D.labs.push({
    id: 'privacy', kind: 'flow', kicker: 'Privacy', title: 'Honour a deletion request everywhere',
    brief: 'A customer asks to be forgotten (GDPR Art. 17). Personal data lives in the database, the lake, the warehouse, logs and backups. Complete the request within <b>30 days</b>, leave <b>no readable copies</b>, and stop keeping old data forever.',
    queueName: 'Obligations', probeTag: 'Request', speed: 640, rebuildOn: [],
    records: [{ k: 'erase', label: 'Erase customer 4417\'s personal data' }, { k: 'stats', label: 'Keep sales statistics correct' }, { k: 'backup', label: 'Copies in the 1-year archive' }, { k: 'old', label: 'Orders older than the 2-year policy' }],
    stations: s => [{ k: 'plat', name: s.pii === 'everywhere' ? 'Names and emails copied into 40 tables' : 'Identity vault (PII) + pseudonymous ids elsewhere', color: 0x2f6f8f }],
    sinks: [{ k: 'ok', name: 'Compliant' }, { k: 'bad', name: 'Risk', color: 0xb5674a }],
    inputs: [
      { key: 'pii', type: 'seg', label: 'Where personal data lives', options: [['everywhere', 'Copied everywhere'], ['vault', 'Isolated in an identity vault']] },
      { key: 'shred', type: 'toggle', label: 'Crypto-shredding: per-customer keys encrypt PII in archives' },
      { key: 'ret', type: 'toggle', label: 'Automated retention: delete after 2 years' }
    ],
    defaults: { pii: 'everywhere', shred: false, ret: false },
    stats: [['days', 'Days to complete'], ['copies', 'Readable copies left']],
    headline: 'copies',
    process(s, f) {
      let days, copies = 0;
      f.go('erase', 'plat', s.pii === 'everywhere' ? 'Find and delete the customer in 40 tables, rewrite lake files that contain them.' : 'Delete one row in the identity vault.');
      if (s.pii === 'everywhere') { days = 34; copies += 3; f.go('erase', 'bad', '34 days of tickets across 6 teams, and 3 forgotten copies (an old extract, a test copy, a log table).', 'bad'); }
      else { days = 1; f.go('erase', 'ok', 'Done in a day: other tables hold only a pseudonymous key that now links to no one.', 'hit'); }
      f.go('stats', 'plat', 'Revenue reports must still add up.');
      f.go('stats', 'ok', s.pii === 'everywhere' ? 'Rows were deleted, so historical totals change.' : 'Orders keep their pseudonymous id: totals unchanged, person unidentifiable.', s.pii === 'everywhere' ? 'visit' : 'hit');
      f.go('backup', 'plat', 'Immutable archives cannot be edited.');
      if (s.shred) f.go('backup', 'ok', 'Delete the customer\'s key: their encrypted fields in every archive become unreadable.', 'hit');
      else { copies += 1; f.go('backup', 'bad', 'The archive still holds readable PII for up to a year.', 'bad'); }
      f.go('old', 'plat', 'Data older than the documented 2-year purpose.');
      if (s.ret) f.go('old', 'ok', 'A scheduled job drops expired partitions and lake files.', 'hit');
      else { copies += 1; f.go('old', 'bad', 'Kept forever "just in case": a breach would expose 9 years of customers.', 'bad'); }
      f.set('days', days); f.set('copies', copies);
      f.plan((s.pii === 'vault' ? 'identity_vault(person_id, name, email, …)  -- only place with PII\nfct_orders(person_key, …)                  -- pseudonymous\n' : '-- name/email columns in 40 tables\n') + (s.shred ? 'archive fields encrypted with key_per_person (KMS); erase = delete key\n' : '') + (s.ret ? "retention job: DROP partitions older than 2 years; lake lifecycle 730 days" : '-- no retention policy'));
      f.bars([['Copies', copies, 'dd-bar-now'], ['Goal', 0, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.days > 30, 'Personal data copied into 40 places makes every deletion a hunt: 34 days, past the legal deadline, and still incomplete.'],
      [(s, r) => r.totals.copies > 0, (s, r) => r.totals.copies + ' readable cop' + (r.totals.copies > 1 ? 'ies remain' : 'y remains') + '. Archives need crypto-shredding, and old data needs an enforced retention policy.']
    ],
    missions: [
      { id: 'all', text: 'Done within 30 days, <b>no copies</b> left', test: (s, r) => r.totals.days <= 30 && r.totals.copies === 0 },
      { id: 'hunt', text: 'See copied PII make deletion a <b>34-day hunt</b>', test: s => s.pii === 'everywhere' },
      { id: 'shred', text: 'Erase from an immutable archive', test: s => s.shred }
    ]
  });

  // ---------- 3. Data observability and SLOs ----------
  const ISSUES = [
    { k: 'zero', label: 'Upstream load "succeeds" with 0 rows', job: false },
    { k: 'late', label: 'Orders job fails and reruns at 08:30', job: true },
    { k: 'null', label: 'Source change makes amount NULL for 12% of rows', job: false },
    { k: 'drop', label: 'EU row count falls 40% after a filter bug', job: false }
  ];
  D.labs.push({
    id: 'observability', kind: 'flow', kicker: 'Observability', title: 'Catch data incidents before the CFO does',
    brief: 'The daily revenue table promises an <b>SLO</b>: fresh by 07:00 and complete on 99% of days. Four incidents hit it this month. Find all four <b>before</b> stakeholders do.',
    queueName: 'This month', probeTag: 'Incident', speed: 640, rebuildOn: [],
    records: ISSUES.map(i => ({ k: i.k, label: i.label })),
    stations: s => [{ k: 'mon', name: { none: 'No monitoring', job: 'Job success/failure alerts', data: 'Freshness, volume, schema and distribution monitors' }[s.mon] + (s.route ? ' → owning team on-call' : ' → shared #data-alerts channel'), color: 0x2f6f8f }],
    sinks: [{ k: 'us', name: 'Caught by the data team' }, { k: 'them', name: 'Found by stakeholders', color: 0xb5674a }],
    inputs: [
      { key: 'mon', type: 'seg', label: 'Monitoring', options: [['none', 'None'], ['job', 'Job status only'], ['data', 'Data monitors']] },
      { key: 'route', type: 'toggle', label: 'Route alerts to the owning team with a runbook and error budget' }
    ],
    defaults: { mon: 'job', route: false },
    stats: [['us', 'Caught first', 'of 4'], ['mttr', 'Median time to fix', 'hours']],
    headline: 'us',
    process(s, f) {
      let us = 0;
      ISSUES.forEach((i, n) => {
        const detected = s.mon === 'data' || (s.mon === 'job' && i.job);
        const acted = detected && (s.route || n % 2 === 1);
        f.go(i.k, 'mon', i.label + '.');
        if (acted) { us++; f.go(i.k, 'us', s.mon === 'data' ? { zero: 'Volume monitor: 0 rows vs ~2 million expected.', late: 'Freshness monitor: not updated by 07:00.', null: 'Distribution monitor: amount null rate 12% vs 0.1%.', drop: 'Segment volume monitor: EU down 40%.' }[i.k] : 'Job failure alert.', 'hit'); }
        else f.go(i.k, 'them', detected ? 'An alert fired in a busy shared channel and nobody picked it up.' : 'Job status was green: the finance team noticed wrong numbers in a meeting.', 'bad');
      });
      const mttr = s.route && s.mon === 'data' ? 0.5 : s.mon === 'none' ? 18 : 6;
      f.set('us', us); f.set('mttr', mttr);
      f.plan('SLO: fct_revenue fresh by 07:00 UTC, complete, on 99% of days (error budget: 3.6 days/year)\n' + (s.mon === 'data' ? 'monitors: freshness, row count by segment, schema diff, null rate, value ranges\n' : s.mon === 'job' ? 'monitors: task failed\n' : '') + (s.route ? 'route: owner team on-call, runbook link, incident channel' : 'route: #data-alerts'));
      f.bars([['Caught', us, 'dd-bar-now'], ['Incidents', 4, 'dd-bar-ref']]);
    },
    warn: [
      [s => s.mon !== 'data', 'Job status cannot see wrong data: a job that loads 0 rows or NULL amounts still "succeeds". Monitor the data itself.'],
      [(s, r) => r.totals.us < 4, 'Alerts in a shared channel without an owner are ignored. Route each table\'s alerts to the team that owns it, with an SLO and runbook.']
    ],
    missions: [
      { id: 'all', text: 'Catch <b>all 4</b> first', test: (s, r) => r.totals.us === 4 },
      { id: 'green', text: 'See a "green" job load <b>0 rows</b>', test: s => s.mon !== 'data' },
      { id: 'noise', text: 'See good monitors <b>ignored</b>', test: s => s.mon === 'data' && !s.route }
    ]
  });

  // ---------- 4. FinOps for data platforms ----------
  const LINES = [
    { k: 'idle', label: 'Warehouses left running idle: 30%', share: 0.30, fix: 'suspend', after: 0.1 },
    { k: 'scan', label: 'Full scans of a 40 TB events table: 25%', share: 0.25, fix: 'prune', after: 0.3 },
    { k: 'dup', label: 'Three teams rebuild the same customer model: 15%', share: 0.15, fix: 'shared', after: 0.4 },
    { k: 'dev', label: 'Dev and CI on production-size compute: 10%', share: 0.10, fix: 'dev', after: 0.3 },
    { k: 'rest', label: 'Everything else: 20%', share: 0.20, fix: null, after: 1 }
  ];
  D.labs.push({
    id: 'finops', kind: 'flow', kicker: 'FinOps', title: 'Halve a $60,000 monthly warehouse bill',
    brief: 'The cloud warehouse costs <b>$60,000 a month</b> and growing. Cost attribution shows where it goes. Get under <b>$30,000</b> with the same reports and freshness.',
    queueName: 'Monthly spend', probeTag: 'Cost', speed: 600, rebuildOn: [],
    records: LINES.map(l => ({ k: l.k, label: l.label })),
    stations: [{ k: 'wh', name: 'Warehouse compute', color: 0x2f6f8f }],
    sinks: [{ k: 'cut', name: 'Reduced' }, { k: 'same', name: 'Unchanged', color: 0x9fb4c7 }],
    inputs: [
      { key: 'suspend', type: 'toggle', label: 'Auto-suspend after 60 s, auto-resume' },
      { key: 'prune', type: 'toggle', label: 'Partition and cluster events; incremental models' },
      { key: 'shared', type: 'toggle', label: 'One shared, governed customer model' },
      { key: 'dev', type: 'toggle', label: 'Small dev warehouses on sampled data' },
      { key: 'commit', type: 'toggle', label: 'Buy a 1-year commitment (20% discount)' }
    ],
    defaults: { suspend: false, prune: false, shared: false, dev: false, commit: false },
    stats: [['cost', 'Monthly cost'], ['saved', 'Saved per year']],
    headline: 'cost',
    process(s, f) {
      let share = 0;
      LINES.forEach(l => {
        const fixed = l.fix && s[l.fix];
        share += l.share * (fixed ? l.after : 1);
        f.go(l.k, 'wh', l.label + '.');
        if (fixed) f.go(l.k, 'cut', { suspend: 'Compute stops when nobody queries: 90% of this line gone.', prune: 'Queries read days, not years: 70% less.', shared: 'Built once, reused by all three teams.', dev: 'Small compute on 1% samples: 70% less.' }[l.fix], 'hit');
        else f.go(l.k, 'same', l.fix ? 'Not addressed.' : 'Real work, left as is.', 'visit');
      });
      let cost = 60000 * share; if (s.commit) cost *= 0.8;
      cost = Math.round(cost / 100) * 100;
      f.set('cost', '$' + cost.toLocaleString('en-US')); f.set('costNum', cost); f.set('saved', '$' + ((60000 - cost) * 12).toLocaleString('en-US'));
      f.plan(['-- tag every warehouse and query with team and pipeline; weekly cost report by tag', s.suspend ? 'ALTER WAREHOUSE … SET AUTO_SUSPEND = 60 AUTO_RESUME = TRUE;' : null, s.prune ? 'ALTER TABLE events CLUSTER BY (event_date);  -- + incremental dbt models' : null, s.shared ? '-- shared dim_customer owned by the platform team' : null, s.dev ? '-- dev: XS warehouses, 1% sample, budgets with alerts' : null, s.commit ? '-- 1-year capacity commitment' : null].filter(Boolean).join('\n'));
      f.bars([['Cost $k', Math.round(cost / 1000), 'dd-bar-now'], ['Target $k', 30, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.costNum > 30000, (s, r) => 'Still ' + r.totals.cost + ' a month. The biggest lines are idle compute and full scans: waste, not workload.'],
      [s => s.commit && !(s.suspend && s.prune), 'Under budget, but the commitment locks in a discount on waste. Remove the waste first, then commit to what is left.']
    ],
    missions: [
      { id: 'waste', text: 'Under $30,000 by removing waste only (no commitment)', test: (s, r) => r.totals.costNum <= 30000 && !s.commit },
      { id: 'commit', text: 'See a commitment alone <b>miss</b> the target', test: (s, r) => s.commit && !s.suspend && !s.prune && !s.shared && !s.dev },
      { id: 'two', text: 'See the two biggest fixes alone fall just short', test: s => s.suspend && s.prune && !s.shared && !s.dev && !s.commit }
    ]
  });

  D.sql.push(
    { id: 'catalog', challenge: 'Upstream lineage: every table that feeds table 6, directly or indirectly.', sql: 'WITH RECURSIVE up(t) AS (\n  SELECT 6\n  UNION\n  SELECT e.src FROM edges e JOIN up ON e.dst = up.t\n)\nSELECT t AS upstream_table FROM up WHERE t <> 6 ORDER BY t;' },
    { id: 'privacy', challenge: 'A subject access inventory: how many rows mention customer 1, per table.', sql: "SELECT 'orders' AS source, COUNT(*) AS row_count FROM orders WHERE customer_id = 1\nUNION ALL\nSELECT 'history', COUNT(*) FROM history WHERE customer_id = 1\nUNION ALL\nSELECT 'customers', COUNT(*) FROM customers WHERE id = 1\nORDER BY source;" },
    { id: 'observability', challenge: 'A volume monitor: orders per day, flagging days below 60% of the daily average.', sql: "SELECT day_no, COUNT(*) AS row_count,\n       CASE WHEN COUNT(*) < 0.6 * (SELECT COUNT(*) * 1.0 / COUNT(DISTINCT day_no) FROM orders)\n            THEN 'low' ELSE 'ok' END AS volume_check\nFROM orders\nGROUP BY day_no\nORDER BY day_no;" },
    { id: 'finops', challenge: 'Cost attribution: compute cost per stage at 5 cents a minute, biggest first.', sql: 'SELECT stage, SUM(minutes) AS minutes, SUM(minutes) * 5 AS cost_cents\nFROM tasks\nGROUP BY stage\nORDER BY cost_cents DESC, stage;' }
  );
})();
