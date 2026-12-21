// Chapter 16 · Database administration and security: dioramas and SQL workshops.
(function () {
  'use strict';
  const D = window.DIORAMA = window.DIORAMA || {};
  D.labs = D.labs || []; D.sql = D.sql || [];
  const money = n => '$' + n.toLocaleString('en-US');

  // ---------- 1. Provisioning and sizing ----------
  const SIZES = { s: { name: '4 vCPU, 16 GB', cpu: 4, mem: 16, cost: 250 }, m: { name: '16 vCPU, 64 GB', cpu: 16, mem: 64, cost: 1000 }, l: { name: '64 vCPU, 256 GB', cpu: 64, mem: 256, cost: 4000 } };
  const DISKS = { base: { name: 'gp3, 3,000 IOPS', iops: 3000, cost: 100 }, prov: { name: 'gp3, 12,000 provisioned IOPS', iops: 12000, cost: 350 }, io2: { name: 'io2, 20,000 IOPS', iops: 20000, cost: 1500 } };
  D.labs.push({
    id: 'provision', kind: 'flow', kicker: 'Provisioning', title: 'Size a managed database for its peak',
    brief: 'A managed PostgreSQL database must handle the Black Friday peak: about <b>10 busy cores</b>, a <b>40 GB</b> working set to keep in memory, <b>12,000 IOPS</b>, and <b>99.95%</b> availability (it must survive losing a zone). Meet all four at the lowest monthly cost.',
    queueName: 'Requirements', probeTag: 'Need', speed: 600, rebuildOn: [],
    records: [{ k: 'cpu', label: 'CPU: 10 cores busy at peak' }, { k: 'mem', label: 'Memory: 40 GB working set + headroom' }, { k: 'iops', label: 'Storage: 12,000 IOPS at peak' }, { k: 'ha', label: 'Availability: survive a zone outage' }],
    stations: s => [{ k: 'inst', name: SIZES[s.size].name + ' · ' + DISKS[s.disk].name + (s.ha ? ' · Multi-AZ' : ''), color: 0x2f6f8f }],
    sinks: [{ k: 'met', name: 'Met' }, { k: 'unmet', name: 'Not met', color: 0xb5674a }],
    inputs: [
      { key: 'size', type: 'seg', label: 'Instance', options: Object.entries(SIZES).map(([k, v]) => [k, v.name]) },
      { key: 'disk', type: 'seg', label: 'Storage', options: Object.entries(DISKS).map(([k, v]) => [k, v.name]) },
      { key: 'ha', type: 'toggle', label: 'Multi-AZ standby (synchronous replica in another zone)' }
    ],
    defaults: { size: 's', disk: 'base', ha: false },
    stats: [['met', 'Requirements met', 'of 4'], ['cost', 'Monthly cost']],
    headline: 'met',
    process(s, f) {
      const I = SIZES[s.size], K = DISKS[s.disk];
      const res = {
        cpu: [I.cpu >= 13, I.cpu >= 13 ? I.cpu + ' vCPUs leave headroom over 10 busy cores.' : '4 vCPUs at 10 cores of demand: queries queue and latency explodes.'],
        mem: [I.mem >= 56, I.mem >= 56 ? I.mem + ' GB holds the 40 GB working set plus connections and the OS.' : '16 GB cannot cache a 40 GB working set: most reads go to disk.'],
        iops: [K.iops >= 12000, K.iops >= 12000 ? K.iops.toLocaleString('en-US') + ' IOPS cover the peak.' : '3,000 IOPS against 12,000 needed: storage throttles and every query waits.'],
        ha: [s.ha, s.ha ? 'A standby in another zone takes over in about a minute, with no data loss.' : 'One zone: an outage takes the database down until the zone recovers.']
      };
      ['cpu', 'mem', 'iops', 'ha'].forEach(k => { f.go(k, 'inst', 'Check against the configuration.'); if (res[k][0]) { f.add('met'); f.go(k, 'met', res[k][1], 'hit'); } else f.go(k, 'unmet', res[k][1], 'bad'); });
      const cost = (I.cost + K.cost) * (s.ha ? 2 : 1);
      f.set('cost', money(cost)); f.set('costNum', cost); f.set('over', (s.size === 'l' || s.disk === 'io2') ? 1 : 0);
      f.plan('instance: ' + I.name + '\nstorage:  ' + K.name + '\nmulti_az: ' + (s.ha ? 'true' : 'false') + '\n-- ' + money(cost) + ' per month');
      f.bars([['Cost $', cost, 'dd-bar-now'], ['Right-sized $', 2700, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.met < 4, (s, r) => (4 - r.totals.met) + ' requirement' + (4 - r.totals.met > 1 ? 's are' : ' is') + ' not met: this database would fail on Black Friday or in a zone outage.'],
      [(s, r) => r.totals.over, (s, r) => 'Everything is met, but at ' + r.totals.cost + ' a month. Part of this configuration is far above the peak need.']
    ],
    missions: [
      { id: 'right', text: 'Meet all 4 for <b>' + money(2700) + '</b> a month', test: (s, r) => r.totals.met === 4 && r.totals.costNum === 2700 },
      { id: 'over', text: 'See <b>over-provisioning</b>', test: (s, r) => r.totals.met === 4 && r.totals.over },
      { id: 'iops', text: 'See storage <b>throttle</b> a big instance', test: s => s.size !== 's' && s.disk === 'base' }
    ]
  });

  // ---------- 2. Connection pooling ----------
  D.labs.push({
    id: 'pooling', kind: 'flow', kicker: 'Connection pooling', title: 'Serve 2,000 app connections from one database',
    brief: '40 app servers each open 50 connections: <b>2,000 clients</b>, mostly idle between short transactions. Each PostgreSQL connection is a process using about <b>10 MB</b>. Keep errors at zero and p95 latency under <b>20 ms</b>.',
    queueName: 'Requests', probeTag: 'Request', speed: 600, rebuildOn: ['pool'],
    records: [{ k: 'r1', label: 'Checkout transaction' }, { k: 'r2', label: 'Product page query' }, { k: 'r3', label: 'Request from app server 38 (connection 1,950)' }, { k: 'r4', label: 'Report session using SET and a temp table' }],
    stations: s => (s.pool === 'none' ? [] : [{ k: 'pgb', name: 'PgBouncer (' + (s.pool === 'tx' ? 'transaction' : 'session') + ' pooling)', color: 0x5f86c6 }]).concat([{ k: 'pg', name: 'PostgreSQL (max_connections ' + s.max + ')', color: 0x2f6f8f }]),
    sinks: [{ k: 'ok', name: 'Served' }, { k: 'err', name: 'Error', color: 0xb5674a }],
    inputs: [
      { key: 'pool', type: 'seg', label: 'Pooler', options: [['none', 'None: apps connect directly'], ['session', 'Session pooling'], ['tx', 'Transaction pooling']] },
      { key: 'max', type: 'seg', label: 'max_connections', options: [['100', '100'], ['2000', '2,000']] },
      { key: 'fix', type: 'toggle', label: 'Report jobs use a separate session-pooled port' }
    ],
    defaults: { pool: 'none', max: '100', fix: false },
    stats: [['errors', 'Errors'], ['mem', 'Connection memory', 'GB'], ['p95', 'p95 latency', 'ms']],
    headline: 'errors',
    process(s, f) {
      let errors = 0;
      const max = +s.max;
      const direct = s.pool === 'none' || s.pool === 'session';
      const conns = direct ? Math.min(2000, max) : 60;
      const mem = Math.round(conns * 10 / 1024 * 10) / 10;
      const p95 = direct && max === 2000 ? 85 : 8;
      ['r1', 'r2'].forEach(k => {
        if (s.pool !== 'none') f.go(k, 'pgb', s.pool === 'tx' ? 'Borrow one of 60 server connections for the transaction only.' : 'Pin a server connection for the whole client session.');
        f.go(k, 'pg', 'Run the query.');
        f.go(k, 'ok', p95 > 20 ? 'Served, slowly: ' + conns.toLocaleString('en-US') + ' processes contend for CPU, locks and memory.' : 'Served in a few ms.', p95 > 20 ? 'visit' : 'hit');
      });
      if (s.pool !== 'none') f.go('r3', 'pgb', s.pool === 'tx' ? 'Waits a moment for a free server connection.' : 'Needs its own pinned server connection.');
      if (direct && max < 2000) { errors++; f.go('r3', 'err', 'FATAL: sorry, too many clients already. ' + (s.pool === 'session' ? 'Session pooling still needs one server connection per connected client.' : '2,000 clients, 100 slots.'), 'bad'); }
      else { f.go('r3', 'pg', 'Run the query.'); f.go('r3', 'ok', 'Served.', 'hit'); }
      if (s.pool === 'tx' && !s.fix) { errors++; f.go('r4', 'pgb', 'Transaction pooling: the next statement may run on a different server connection.'); f.go('r4', 'err', 'The temp table and SET work_mem are gone on the next statement: "relation tmp_report does not exist".', 'bad'); }
      else { f.go('r4', s.pool === 'tx' ? 'pgb' : 'pg', s.pool === 'tx' ? 'Uses the session-pooled port: keeps one connection for the whole session.' : 'Session state stays on its connection.'); f.go('r4', 'ok', 'Served.', 'hit'); }
      f.set('errors', errors); f.set('mem', mem); f.set('p95', p95);
      f.plan(s.pool === 'none' ? 'app → postgres:5432 (one process per client connection)' : '[pgbouncer]\npool_mode = ' + (s.pool === 'tx' ? 'transaction' : 'session') + '\nmax_client_conn = 2000\ndefault_pool_size = ' + (s.pool === 'tx' ? 60 : max) + (s.fix ? '\n; reports → port 6433 with pool_mode = session' : ''));
      f.bars([['p95 ms', p95, 'dd-bar-now'], ['Target ms', 20, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.p95 > 20, '2,000 server processes: 20 GB of memory and heavy contention. Most of them sit idle, yet each one costs.'],
      [(s, r) => r.totals.errors > 0, s => s.pool === 'tx' ? 'Transaction pooling breaks session state (SET, temp tables, advisory locks, some prepared statements). Route such clients separately.' : 'More clients than connection slots: new connections are refused.']
    ],
    missions: [
      { id: 'all', text: 'Zero errors, p95 under 20 ms', test: (s, r) => r.totals.errors === 0 && r.totals.p95 <= 20 },
      { id: 'refuse', text: 'See <b>too many clients</b>', test: s => s.pool === 'none' && s.max === '100' },
      { id: 'state', text: 'See transaction pooling <b>lose session state</b>', test: s => s.pool === 'tx' && !s.fix }
    ]
  });

  // ---------- 3. Roles, encryption and audit ----------
  const THREATS = [
    { k: 'inj', label: 'SQL injection in the app tries DROP TABLE customers', ctl: 'least', yes: 'The app role owns nothing and has only SELECT/INSERT/UPDATE on its tables: DROP is denied.', no: 'The app connects as the owner: the injected DROP succeeds.' },
    { k: 'pii', label: 'An analyst queries customer emails and dates of birth', ctl: 'mask', yes: 'The analyst role reads views with masked PII and row-level security: emails show as a***@….', no: 'The analyst can SELECT every column: personal data leaks into spreadsheets.' },
    { k: 'backup', label: 'A copy of last night\'s backup leaks from a misconfigured bucket', ctl: 'enc', yes: 'Backups and disks are encrypted with a KMS key the attacker does not have: unreadable.', no: 'Unencrypted backup: every row is readable.' },
    { k: 'wire', label: 'Traffic between app and database is captured on the network', ctl: 'tls', yes: 'TLS is required (hostssl, verify-full): the capture is ciphertext.', no: 'Plain-text protocol: queries and results, including passwords, are readable.' },
    { k: 'insider', label: 'An admin quietly reads executive salaries', ctl: 'audit', yes: 'pgaudit logs the read to a separate, append-only store: the security team is alerted.', no: 'Nothing records who read what: the access is never noticed.' }
  ];
  const CTL = [['least', 'Least-privilege roles'], ['mask', 'Masking views + row-level security'], ['enc', 'Encryption at rest (KMS)'], ['tls', 'TLS required in transit'], ['audit', 'Audit logging']];
  D.labs.push({
    id: 'dbsecurity', kind: 'flow', kicker: 'Database security', title: 'Stop five ways data leaks or disappears',
    brief: 'Five realistic threats hit a customer database. Each one is stopped, or caught, by a different control. Turn on the controls and see which threats get through.',
    queueName: 'Threats', probeTag: 'Threat', speed: 600, rebuildOn: [],
    records: THREATS.map(t => ({ k: t.k, label: t.label })),
    stations: [{ k: 'db', name: 'Customer database', color: 0x2f6f8f }],
    sinks: [{ k: 'blocked', name: 'Blocked or detected' }, { k: 'breach', name: 'Breach', color: 0xb5674a }],
    inputs: CTL.map(([k, label]) => ({ key: k, type: 'toggle', label })),
    defaults: { least: false, mask: false, enc: false, tls: false, audit: false },
    stats: [['blocked', 'Threats stopped', 'of 5']],
    headline: 'blocked',
    process(s, f) {
      THREATS.forEach(t => {
        f.go(t.k, 'db', t.label + '.');
        if (s[t.ctl]) { f.add('blocked'); f.go(t.k, 'blocked', t.yes, 'hit'); } else f.go(t.k, 'breach', t.no, 'bad');
      });
      f.plan([
        s.least ? 'CREATE ROLE app LOGIN; GRANT SELECT, INSERT, UPDATE ON orders, customers TO app;' : '-- app connects as table owner',
        s.mask ? "CREATE VIEW customers_masked AS SELECT id, regexp_replace(email, '^(.).*@', '\\1***@') AS email, region FROM customers;\nALTER TABLE customers ENABLE ROW LEVEL SECURITY;" : '-- analysts read base tables',
        s.enc ? '-- storage and backups encrypted with a customer-managed KMS key' : '-- unencrypted storage and backups',
        s.tls ? "ssl = on; hostssl all all 0.0.0.0/0 scram-sha-256" : '-- plain-text connections allowed',
        s.audit ? "shared_preload_libraries = 'pgaudit'; pgaudit.log = 'read, write, ddl, role'" : '-- no audit log'
      ].join('\n'));
      f.bars([['Stopped', CTL.filter(c => s[c[0]]).length, 'dd-bar-now'], ['Threats', 5, 'dd-bar-ref']]);
    },
    warn: [[(s, r) => r.totals.blocked < 5, (s, r) => (5 - r.totals.blocked) + ' threat' + (5 - r.totals.blocked > 1 ? 's get' : ' gets') + ' through. Security needs layers: each control stops a different attack.']],
    missions: [
      { id: 'all', text: 'Stop or detect <b>all 5</b>', test: (s, r) => r.totals.blocked === 5 },
      { id: 'inj', text: 'Make an injected DROP <b>fail</b>', test: s => s.least },
      { id: 'none', text: 'See what <b>no controls</b> allows', test: (s, r) => r.totals.blocked === 0 }
    ]
  });

  // ---------- 4. Schema migrations without downtime ----------
  D.labs.push({
    id: 'migrations', kind: 'flow', kicker: 'Migrations', title: 'Rename a column on a 500-million-row table without downtime',
    brief: 'The <code>orders.amt</code> column must become <code>amount_cents</code>. The app runs 20 servers deployed one by one, the table has <b>500 million rows</b>, a 3-minute report is running, and a replica serves reads. Finish with <b>zero failed requests</b>, no blocked traffic and replica lag under a minute.',
    queueName: 'Migration steps', probeTag: 'Step', speed: 620, rebuildOn: ['how'],
    records: s => s.how === 'rename'
      ? [{ k: 'ddl', label: 'ALTER TABLE orders RENAME amt TO amount_cents' }, { k: 'deploy', label: 'Roll out the new app version, server by server' }]
      : [{ k: 'ddl', label: 'ALTER TABLE orders ADD COLUMN amount_cents bigint' }, { k: 'deploy', label: 'Deploy: write both columns, read old' }, { k: 'fill', label: 'Backfill amount_cents from amt' }, { k: 'switch', label: 'Deploy: read new column; later drop amt' }],
    stations: [{ k: 'db', name: 'Primary database', color: 0x2f6f8f }],
    sinks: [{ k: 'ok', name: 'Done safely' }, { k: 'bad', name: 'Caused errors or blocking', color: 0xb5674a }],
    inputs: [
      { key: 'how', type: 'seg', label: 'Approach', options: [['rename', 'Rename in place'], ['expand', 'Expand and contract']] },
      { key: 'batch', type: 'seg', label: 'Backfill', options: [['one', 'One UPDATE of all rows'], ['batches', 'Batches of 10,000 rows']] },
      { key: 'lt', type: 'toggle', label: '<code>lock_timeout = \'2s\'</code> on DDL, with retry' }
    ],
    defaults: { how: 'rename', batch: 'one', lt: false },
    stats: [['failed', 'Failed requests'], ['blocked', 'Traffic blocked', 'seconds'], ['lag', 'Replica lag', 'minutes']],
    headline: 'failed',
    process(s, f) {
      let failed = 0, blocked = 0, lag = 0;
      f.go('ddl', 'db', 'The DDL needs a brief exclusive lock, but the 3-minute report holds a conflicting one.');
      if (s.lt) f.go('ddl', 'ok', 'Gives up after 2 s, retries after the report: the lock is held for milliseconds. Metadata-only change.', 'hit');
      else { blocked = 180; f.go('ddl', 'bad', 'Waits in the lock queue for 3 minutes, and every query on orders queues behind it.', 'bad'); }
      if (s.how === 'rename') {
        failed = 1200;
        f.go('deploy', 'db', 'During the rolling deploy, old servers still query amt.');
        f.go('deploy', 'bad', 'Old servers fail with "column amt does not exist" until they are replaced: about 1,200 failed requests.', 'bad');
      } else {
        f.go('deploy', 'db', 'Old servers ignore the new column; new servers write both.'); f.go('deploy', 'ok', 'Every server version works.', 'hit');
        f.go('fill', 'db', s.batch === 'one' ? 'One transaction updates 500 million rows.' : '50,000 small transactions, paced, each committing quickly.');
        if (s.batch === 'one') { lag = 45; f.go('fill', 'bad', 'Locks every row for 40 minutes (blocking updates to orders), writes 200 GB of WAL, and the replica falls 45 minutes behind.', 'bad'); }
        else { lag = 0.2; f.go('fill', 'ok', 'Short locks, steady WAL; the replica keeps up.', 'hit'); }
        f.go('switch', 'db', 'Read amount_cents everywhere, then drop amt in a later release.'); f.go('switch', 'ok', 'Contract step done.', 'hit');
      }
      if (s.how === 'expand' && s.batch === 'one') blocked = Math.max(blocked, 2400);
      f.set('failed', failed.toLocaleString('en-US')); f.set('failedNum', failed); f.set('blocked', blocked); f.set('lag', lag);
      f.plan(s.how === 'rename' ? "ALTER TABLE orders RENAME COLUMN amt TO amount_cents;" : (s.lt ? "SET lock_timeout = '2s';\n" : '') + "ALTER TABLE orders ADD COLUMN amount_cents bigint;\n" + (s.batch === 'one' ? 'UPDATE orders SET amount_cents = amt;  -- 500M rows, one transaction' : "UPDATE orders SET amount_cents = amt\nWHERE id BETWEEN :lo AND :lo + 9999 AND amount_cents IS NULL;  -- repeat, paced") + '\n-- later: ALTER TABLE orders DROP COLUMN amt;');
      f.bars([['Blocked s', blocked, 'dd-bar-now'], ['Budget s', 2, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.failedNum > 0, 'Renaming in place breaks every server still running the old code during the rolling deploy. Schema and code must stay compatible across versions.'],
      [(s, r) => r.totals.blocked >= 2400, 'One giant UPDATE locks 500 million rows for 40 minutes and floods the WAL: writes to orders block and the replica falls far behind.'],
      [(s, r) => r.totals.blocked > 0, 'Without lock_timeout, the DDL waited behind the report and every query on orders waited behind the DDL: 3 minutes of blocked traffic.']
    ],
    missions: [
      { id: 'safe', text: 'Zero failures, nothing blocked, lag under a minute', test: (s, r) => r.totals.failedNum === 0 && r.totals.blocked === 0 && r.totals.lag < 1 },
      { id: 'break', text: 'See a rename <b>break old servers</b>', test: s => s.how === 'rename' },
      { id: 'lag', text: 'See a giant backfill cause <b>replica lag</b>', test: (s, r) => r.totals.lag > 1 }
    ]
  });

  D.sql.push(
    { id: 'provision', challenge: 'Capacity check: hosts with more than 70% of disk used, with free GB.', sql: 'SELECT host, used_gb * 100 / capacity_gb AS used_pct, capacity_gb - used_gb AS free_gb\nFROM servers\nWHERE used_gb * 100 / capacity_gb > 70\nORDER BY host;' },
    { id: 'pooling', challenge: 'Connection usage: sessions per state and role, the first thing to check before adding a pooler.', sql: 'SELECT state, role_name, COUNT(*) AS sessions\nFROM sessions\nGROUP BY state, role_name\nORDER BY state, role_name;' },
    { id: 'dbsecurity', challenge: 'Least-privilege review: grants to the report role beyond SELECT.', sql: "SELECT role_name, object_name, permission\nFROM grants_log\nWHERE role_name = 'report' AND permission <> 'SELECT'\nORDER BY object_name;" },
    { id: 'migrations', challenge: 'Backfill progress: orders not yet migrated, and the count remaining.', sql: 'SELECT o.id,\n       (SELECT COUNT(*) FROM orders x WHERE NOT EXISTS (SELECT 1 FROM migrated m2 WHERE m2.id = x.id)) AS remaining\nFROM orders o\nWHERE NOT EXISTS (SELECT 1 FROM migrated m WHERE m.id = o.id)\nORDER BY o.id;' }
  );
})();
