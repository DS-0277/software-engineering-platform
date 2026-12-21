// Chapter 18 · Backup, recovery and high availability: dioramas and SQL workshops.
(function () {
  'use strict';
  const D = window.DIORAMA = window.DIORAMA || {};
  D.labs = D.labs || []; D.sql = D.sql || [];

  // ---------- 1. Backups and restore tests ----------
  const INCIDENTS = [
    { k: 'disk', label: 'Storage volume fails', need: s => s.copy !== 'none', yes: 'Restore last night\'s backup to a new volume.', no: 'No backups at all: the data is gone.' },
    { k: 'oops', label: 'A bad script deleted customers; noticed 20 days later', need: s => s.copy !== 'none' && s.keep === '35', yes: 'A 21-day-old backup is still kept: restore it next to production and copy the rows back.', no: 'Backups are kept 7 days: every copy already contains the deletion.' },
    { k: 'ransom', label: 'Attacker with admin keys deletes the database and its snapshots', need: s => s.copy === 'vault', yes: 'An immutable copy in a separate account (backup vault lock) survives: restore from it.', no: 'Snapshots in the same account were deleted with the same keys.' },
    { k: 'corrupt', label: 'The backup job has written unusable files for 3 weeks', need: s => s.copy !== 'none' && s.test, yes: 'The weekly restore test failed in week 1 and the job was fixed: good backups exist.', no: 'Nobody tried a restore: the problem appears only during the real emergency.' }
  ];
  D.labs.push({
    id: 'backups', kind: 'flow', kicker: 'Backups', title: 'Survive four kinds of data loss',
    brief: 'Four incidents hit a production database over a year. A backup only counts if you can <b>restore</b> it, from a copy the incident did not also destroy, from far enough back. Recover from all four.',
    queueName: 'Incidents', probeTag: 'Incident', speed: 620, rebuildOn: [],
    records: INCIDENTS.map(i => ({ k: i.k, label: i.label })),
    stations: s => [{ k: 'bk', name: { none: 'No backups', same: 'Daily snapshots, same account', vault: 'Daily snapshots + immutable copy in another account' }[s.copy] + ' · keep ' + s.keep + ' days', color: 0x2f6f8f }],
    sinks: [{ k: 'ok', name: 'Recovered' }, { k: 'lost', name: 'Data lost', color: 0xb5674a }],
    inputs: [
      { key: 'copy', type: 'seg', label: 'Backup copies', options: [['none', 'None'], ['same', 'Snapshots in the same account'], ['vault', '+ immutable copy elsewhere']] },
      { key: 'keep', type: 'seg', label: 'Retention', options: [['7', '7 days'], ['35', '35 days']] },
      { key: 'test', type: 'toggle', label: 'Automated weekly restore test' }
    ],
    defaults: { copy: 'same', keep: '7', test: false },
    stats: [['ok', 'Recovered', 'of 4']],
    headline: 'ok',
    process(s, f) {
      INCIDENTS.forEach(i => {
        f.go(i.k, 'bk', i.label + '.');
        if (i.need(s)) { f.add('ok'); f.go(i.k, 'ok', i.yes, 'hit'); } else f.go(i.k, 'lost', i.no, 'bad');
      });
      f.plan(s.copy === 'none' ? '-- no backup plan' : 'backup_retention_days = ' + s.keep + '\n' + (s.copy === 'vault' ? 'copy_to = "backup-account/vault" (object lock, compliance mode)\n' : '') + (s.test ? 'weekly: restore latest → scratch instance → run checks → report' : '-- restores never tested'));
      f.bars([['Recovered', INCIDENTS.filter(i => i.need(s)).length, 'dd-bar-now'], ['Incidents', 4, 'dd-bar-ref']]);
    },
    warn: [[(s, r) => r.totals.ok < 4, (s, r) => (4 - r.totals.ok) + ' incident' + (4 - r.totals.ok > 1 ? 's' : '') + ' end in permanent data loss. Backups need isolation, enough history, and proof that they restore.']],
    missions: [
      { id: 'all', text: 'Recover from <b>all 4</b>', test: (s, r) => r.totals.ok === 4 },
      { id: 'untested', text: 'See an <b>untested</b> backup fail', test: s => s.copy !== 'none' && !s.test },
      { id: 'ransom', text: 'See the attacker <b>delete</b> same-account snapshots', test: s => s.copy === 'same' }
    ]
  });

  // ---------- 2. Point-in-time recovery ----------
  D.labs.push({
    id: 'pitr', kind: 'flow', kicker: 'Point-in-time recovery', title: 'Undo a dropped table at 14:32',
    brief: 'At <b>14:32</b> a migration accidentally drops the <code>payments</code> table. The last full backup ran at <b>02:00</b>. Restore to just before the mistake, losing at most <b>1 minute</b> of other changes.',
    queueName: 'Recovery', probeTag: 'Step', speed: 640, rebuildOn: [],
    records: [{ k: 'base', label: 'Restore the 02:00 base backup to a new instance' }, { k: 'wal', label: 'Replay archived WAL from 02:00' }, { k: 'stop', label: 'Stop at the recovery target' }, { k: 'check', label: 'Check payments and recent orders' }],
    stations: [{ k: 'new', name: 'Recovery instance', color: 0x2f6f8f }],
    sinks: [{ k: 'ok', name: 'Good' }, { k: 'bad', name: 'Problem', color: 0xb5674a }],
    inputs: [
      { key: 'wal', type: 'toggle', label: 'Continuous WAL archiving to object storage' },
      { key: 'target', type: 'seg', label: 'Recovery target', options: [['latest', 'Latest'], ['1431', '14:31:59'], ['1433', '14:33']] },
      { key: 'gap', type: 'toggle', label: 'Archiving has failed silently since 11:00' }
    ],
    defaults: { wal: false, target: 'latest', gap: false },
    stats: [['lost', 'Changes lost', 'minutes'], ['table', 'payments table']],
    headline: 'lost',
    process(s, f) {
      let lost, table;
      f.go('base', 'new', 'About 40 minutes to restore the base backup.');
      f.go('base', 'ok', 'State as of 02:00.', 'hit');
      if (!s.wal) {
        lost = 752; table = 'restored';
        f.go('wal', 'bad', 'No WAL archive: nothing after 02:00 exists anywhere.', 'bad');
        f.go('stop', 'new', 'Recovery ends at 02:00.');
        f.go('check', 'bad', 'payments is back, but 12.5 hours of every other change are lost.', 'bad');
      } else {
        f.go('wal', 'new', s.gap ? 'Replay stops at 11:00: the archive has a hole after that.' : 'Replay WAL segments in order.');
        if (s.gap) { lost = 212; table = 'restored'; f.go('stop', 'bad', 'Cannot reach 14:31; recovery ends at 11:00.', 'bad'); f.go('check', 'bad', '3.5 hours of changes lost because nobody monitored archiving.', 'bad'); }
        else if (s.target === '1431') { lost = 1; table = 'restored'; f.go('stop', 'ok', 'recovery_target_time = 14:31:59: stops just before the DROP.', 'hit'); f.go('check', 'ok', 'payments is back; only the last minute must be re-applied from the app logs.', 'hit'); }
        else { lost = 0; table = 'dropped'; f.go('stop', 'bad', s.target === 'latest' ? 'Replays everything, including the DROP at 14:32.' : 'Stops after the DROP at 14:32.', 'bad'); f.go('check', 'bad', 'Recovery faithfully re-creates the mistake: payments is gone again.', 'bad'); }
      }
      f.set('lost', lost); f.set('table', table);
      f.plan(s.wal ? "archive_mode = on\narchive_command = 'wal-g wal-push %p'\n-- restore:\nrestore_command = 'wal-g wal-fetch %f %p'\nrecovery_target_time = '" + ({ latest: '(none)', '1431': '2026-12-20 14:31:59', '1433': '2026-12-20 14:33:00' })[s.target] + "'\nrecovery_target_action = 'pause'" : '-- nightly pg_dump only');
      f.bars([['Lost min', lost, 'dd-bar-now'], ['Budget min', 1, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.table === 'dropped', 'Point-in-time recovery replays history exactly. The target must be before the mistake, not after it.'],
      [s => s.wal && s.gap, 'A silent gap in the WAL archive limits how far you can recover. Alert on archive failures (pg_stat_archiver) the minute they happen.'],
      [(s, r) => r.totals.lost > 1, 'A nightly backup alone means up to 24 hours of lost changes. Archive WAL continuously for point-in-time recovery.']
    ],
    missions: [
      { id: 'pitr', text: 'Restore payments, losing at most <b>1 minute</b>', test: (s, r) => r.totals.table === 'restored' && r.totals.lost <= 1 },
      { id: 'replay', text: 'See recovery <b>replay the mistake</b>', test: (s, r) => r.totals.table === 'dropped' },
      { id: 'gap', text: 'See a <b>silent archive gap</b>', test: s => s.wal && s.gap }
    ]
  });

  // ---------- 3. Replication and failover ----------
  D.labs.push({
    id: 'replication', kind: 'flow', kicker: 'Replication and failover', title: 'Lose a zone without losing data',
    brief: 'Zone A, home of the primary, goes dark at peak (500 commits a second). Later the network heals and the old primary comes back. Target: <b>zero lost commits</b>, under <b>1 minute</b> of downtime, and never two primaries.',
    queueName: 'Outage timeline', probeTag: 'Event', speed: 640, rebuildOn: [],
    records: [{ k: 'down', label: 'Zone A goes offline' }, { k: 'promote', label: 'Promote a standby' }, { k: 'data', label: 'Check for lost commits' }, { k: 'back', label: 'Old primary reconnects 10 minutes later' }],
    stations: s => [{ k: 'pa', name: 'Primary (zone A)', color: 0x2f6f8f }, { k: 'sb', name: 'Standby (zone ' + (s.zone === 'same' ? 'A' : 'B') + ', ' + (s.rep === 'sync' ? 'synchronous' : 'asynchronous') + ')', color: 0x5f86c6 }],
    sinks: [{ k: 'ok', name: 'OK' }, { k: 'bad', name: 'Harm', color: 0xb5674a }],
    inputs: [
      { key: 'rep', type: 'seg', label: 'Replication', options: [['async', 'Asynchronous'], ['sync', 'Synchronous']] },
      { key: 'zone', type: 'seg', label: 'Standby location', options: [['same', 'Same zone'], ['other', 'Another zone']] },
      { key: 'fo', type: 'seg', label: 'Failover', options: [['manual', 'Manual (page a human)'], ['naive', 'Automatic, no quorum'], ['quorum', 'Automatic with consensus and fencing']] }
    ],
    defaults: { rep: 'async', zone: 'same', fo: 'manual' },
    stats: [['lost', 'Lost commits'], ['down', 'Downtime', 'minutes'], ['commit', 'Commit latency', 'ms'], ['brain', 'Two primaries']],
    headline: 'lost',
    process(s, f) {
      let lost = 0, down, brain = 'no';
      f.go('down', 'pa', 'The primary is unreachable.');
      if (s.zone === 'same') {
        down = 180;
        f.go('down', 'bad', 'The standby was in zone A too: both are gone. Restore from backup: about 3 hours.', 'bad');
        f.go('promote', 'bad', 'No standby to promote.', 'bad');
        f.go('data', 'bad', 'Up to a minute of commits since the last archived WAL segment is lost: about 30,000.', 'bad'); lost = 500 * 60;
        f.go('back', 'ok', 'Nothing to reconcile.', 'visit');
      } else {
        f.go('down', 'sb', 'The standby in zone B is healthy.');
        down = s.fo === 'manual' ? 20 : 0.5;
        f.go('promote', 'sb', s.fo === 'manual' ? 'An engineer is paged, investigates, and promotes: about 20 minutes.' : 'The failover manager promotes it in about 30 seconds.');
        f.go('promote', s.fo === 'manual' ? 'bad' : 'ok', s.fo === 'manual' ? '20 minutes of downtime.' : 'Clients reconnect to the new primary.', s.fo === 'manual' ? 'bad' : 'hit');
        if (s.rep === 'sync') { f.go('data', 'ok', 'Every acknowledged commit was already on the standby: nothing lost.', 'hit'); }
        else { lost = 1500; f.go('data', 'bad', 'About 3 seconds of commits had not reached the standby: 1,500 acknowledged commits are lost.', 'bad'); }
        if (s.fo === 'naive') { brain = 'yes'; f.go('back', 'pa', 'The old primary does not know it was replaced.'); f.go('back', 'bad', 'Split brain: both accept writes and the data diverges.', 'bad'); }
        else { f.go('back', 'pa', s.fo === 'quorum' ? 'It was fenced: it rejoins as a standby (pg_rewind).' : 'An engineer rebuilds it as a standby.'); f.go('back', 'ok', 'One primary only.', 'hit'); }
      }
      const commit = s.rep === 'sync' ? (s.zone === 'other' ? 3 : 1.5) : 1;
      f.set('lost', lost.toLocaleString('en-US')); f.set('lostNum', lost); f.set('down', down); f.set('commit', commit); f.set('brain', brain);
      f.plan("synchronous_commit = " + (s.rep === 'sync' ? "on\nsynchronous_standby_names = 'ANY 1 (standby_b)'" : 'local  -- async standby') + '\n-- failover: ' + { manual: 'runbook + pager', naive: 'script promotes when primary misses 3 pings', quorum: 'Patroni + etcd (3 zones), leader lease, fencing' }[s.fo]);
      f.bars([['Downtime min', down, 'dd-bar-now'], ['Target min', 1, 'dd-bar-ref']]);
    },
    warn: [
      [s => s.zone === 'same', 'A standby in the same zone fails together with the primary. Put standbys in another zone.'],
      [(s, r) => r.totals.brain === 'yes', 'Automatic failover without consensus or fencing produced two primaries. Use a quorum-based manager (Patroni with etcd, or a managed service) and fence the old primary.'],
      [(s, r) => r.totals.lostNum > 0, 'Asynchronous replication acknowledges commits before the standby has them: a failover loses the last seconds.'],
      [(s, r) => r.totals.down > 1, 'Waiting for a human to fail over turns a 30-second event into 20 minutes of downtime.']
    ],
    missions: [
      { id: 'ha', text: 'Zero lost commits, under 1 minute, one primary', test: (s, r) => r.totals.lostNum === 0 && r.totals.down <= 1 && r.totals.brain === 'no' },
      { id: 'brain', text: 'See <b>split brain</b>', test: (s, r) => r.totals.brain === 'yes' },
      { id: 'async', text: 'See async replication <b>lose commits</b>', test: s => s.zone === 'other' && s.rep === 'async' }
    ]
  });

  // ---------- 4. Physical versus logical replication ----------
  const NEEDS = [
    { k: 'ha', label: 'A hot standby of the whole cluster for failover', want: 'phys', yes: 'Physical streaming copies every byte, every database and every DDL change.', no: 'Logical replication skips DDL, sequences and other databases: not a safe failover copy.' },
    { k: 'upg', label: 'Upgrade PostgreSQL 15 → 17 with seconds of downtime', want: 'log', yes: 'Logical replication works across major versions: sync, then switch over.', no: 'Physical replicas must run the same major version.' },
    { k: 'cdc', label: 'Stream the orders table to the warehouse', want: 'log', yes: 'A logical slot decodes row changes for one table (Debezium, chapter 2).', no: 'Physical WAL is page changes, unreadable to other systems, and covers everything.' },
    { k: 'rep', label: 'A reporting copy with extra indexes and only 3 tables', want: 'log', yes: 'A logical subscriber is a normal writable database: add indexes, pick tables.', no: 'A physical replica is a read-only byte copy: no extra indexes, no subset.' }
  ];
  D.labs.push({
    id: 'logicalrep', kind: 'flow', kicker: 'Logical vs physical', title: 'Pick the right replication for four jobs',
    brief: '<b>Physical</b> replication ships WAL pages and keeps a byte-identical copy. <b>Logical</b> replication decodes row changes and applies them to another database. Choose one for each job.',
    queueName: 'Jobs', probeTag: 'Job', speed: 600, rebuildOn: [],
    records: NEEDS.map(n => ({ k: n.k, label: n.label })),
    stations: s => NEEDS.map(n => ({ k: 'st_' + n.k, name: (s[n.k] === 'phys' ? 'Physical' : 'Logical') + ' · ' + n.label.split(' ').slice(0, 3).join(' '), color: s[n.k] === 'phys' ? 0x2f6f8f : 0x5f86c6 })),
    sinks: [{ k: 'ok', name: 'Works' }, { k: 'bad', name: 'Wrong tool', color: 0xb5674a }],
    inputs: NEEDS.map(n => ({ key: n.k, type: 'seg', label: n.label, options: [['phys', 'Physical'], ['log', 'Logical']] })),
    defaults: { ha: 'log', upg: 'phys', cdc: 'phys', rep: 'phys' },
    stats: [['ok', 'Jobs done right', 'of 4']],
    headline: 'ok',
    process(s, f) {
      NEEDS.forEach(n => {
        f.go(n.k, 'st_' + n.k, n.label + '.');
        if (s[n.k] === n.want) { f.add('ok'); f.go(n.k, 'ok', n.yes, 'hit'); } else f.go(n.k, 'bad', n.no, 'bad');
      });
      f.plan("-- physical: primary_conninfo = '…'  (standby.signal)\n-- logical:\nCREATE PUBLICATION orders_pub FOR TABLE orders, customers, lines;\nCREATE SUBSCRIPTION report_sub CONNECTION '…' PUBLICATION orders_pub;");
      f.bars([['Right', NEEDS.filter(n => s[n.k] === n.want).length, 'dd-bar-now'], ['Jobs', 4, 'dd-bar-ref']]);
    },
    warn: [[(s, r) => r.totals.ok < 4, (s, r) => (4 - r.totals.ok) + ' job' + (4 - r.totals.ok > 1 ? 's use' : ' uses') + ' the wrong kind of replication. Whole-cluster copies need physical; selective, cross-version or cross-system copies need logical.']],
    missions: [
      { id: 'all', text: 'All <b>4 jobs</b> right', test: (s, r) => r.totals.ok === 4 },
      { id: 'upg', text: 'See physical replication <b>block an upgrade</b>', test: s => s.upg === 'phys' },
      { id: 'ha', text: 'See logical replication <b>fail as a standby</b>', test: s => s.ha === 'log' }
    ]
  });

  D.sql.push(
    { id: 'backups', challenge: 'Backup report: every day with a failed backup, and the last successful day before it.', sql: "SELECT b.day_no AS failed_day,\n       (SELECT MAX(day_no) FROM backups g WHERE g.state = 'ok' AND g.day_no < b.day_no) AS last_good_day\nFROM backups b\nWHERE b.state <> 'ok'\nORDER BY b.day_no;" },
    { id: 'pitr', challenge: 'Restore points: the latest good backup day at or before each calendar day.', sql: "SELECT c.day_no,\n       (SELECT MAX(day_no) FROM backups b WHERE b.state = 'ok' AND b.day_no <= c.day_no) AS restore_from\nFROM calendar_days c\nORDER BY c.day_no;" },
    { id: 'replication', challenge: 'Failover choice: replay lag in MB per replica, and the best candidate (least data at risk).', sql: 'SELECT replica, received_mb - applied_mb AS replay_lag_mb, loss_seconds,\n       RANK() OVER (ORDER BY loss_seconds) AS candidate_rank\nFROM replicas\nORDER BY candidate_rank;' },
    { id: 'logicalrep', challenge: 'Quorum check for a failover manager: reachable voters out of the total, and whether a majority remains.', sql: "SELECT SUM(reachable) AS reachable, COUNT(*) AS total,\n       CASE WHEN SUM(reachable) * 2 > COUNT(*) THEN 'majority' ELSE 'no majority' END AS verdict\nFROM voters;" }
  );
})();
