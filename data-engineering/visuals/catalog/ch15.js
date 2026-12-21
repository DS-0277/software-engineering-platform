// Chapter 15 · Transactions and concurrency: dioramas and SQL workshops.
(function () {
  'use strict';
  const D = window.DIORAMA = window.DIORAMA || {};
  D.labs = D.labs || []; D.sql = D.sql || [];
  const usd = n => (n < 0 ? '−$' : '$') + Math.abs(n);

  // ---------- 1. ACID transactions ----------
  D.labs.push({
    id: 'acid', kind: 'flow', kicker: 'ACID', title: 'Move money without creating or losing any',
    brief: 'Account A holds <b>$350</b> and account B <b>$450</b>: $800 in total. Transfer money from A to B in two statements: debit A, credit B. The total must always be $800 and no balance may go negative.',
    queueName: 'Statements', probeTag: 'Statement', speed: 600,
    records: s => [{ k: 'debit', label: 'UPDATE accounts SET balance = balance − ' + s.amt + ' WHERE id = A' }, { k: 'credit', label: 'UPDATE accounts SET balance = balance + ' + s.amt + ' WHERE id = B' }],
    stations: [{ k: 'db', name: 'Database' }],
    sinks: [{ k: 'kept', name: 'Committed' }, { k: 'undone', name: 'Rolled back or never ran', color: 0x9fb4c7 }],
    inputs: [
      { key: 'amt', type: 'seg', label: 'Amount', options: [['100', '$100'], ['400', '$400 (more than A has)']] },
      { key: 'txn', type: 'toggle', label: 'Wrap both in one transaction (BEGIN … COMMIT)' },
      { key: 'check', type: 'toggle', label: 'Constraint <code>CHECK (balance &gt;= 0)</code>' },
      { key: 'crash', type: 'toggle', label: 'The app crashes between the two statements' }
    ],
    defaults: { amt: '100', txn: false, check: false, crash: true },
    stats: [['total', 'Total money', 'must be $800'], ['a', 'Balance of A'], ['b', 'Balance of B']],
    headline: 'total',
    process(s, f) {
      const amt = +s.amt; let a = 350, b = 450;
      const violates = 350 - amt < 0;
      f.go('debit', 'db', 'Debit A by $' + amt + '.');
      if (violates && s.check) {
        f.go('debit', 'undone', 'A would become ' + usd(350 - amt) + ': the CHECK constraint rejects the statement' + (s.txn ? ' and the whole transaction rolls back.' : '.'), 'bad');
        f.go('credit', 'undone', s.txn ? 'Never runs: the transaction was aborted.' : 'The app stops after the error.');
      } else {
        a -= amt;
        if (s.crash) {
          if (s.txn) { a += amt; f.go('debit', 'undone', 'The app crashed before COMMIT: the database rolls the debit back (atomicity).', 'hit'); f.go('credit', 'undone', 'Never sent.'); }
          else { f.go('debit', 'kept', 'Auto-committed on its own: A is now ' + usd(a) + '.', 'bad'); f.go('credit', 'undone', 'The app crashed: B is never credited. $' + amt + ' has vanished.', 'bad'); }
        } else {
          f.go('debit', 'kept', 'A becomes ' + usd(a) + (violates ? ', a negative balance nothing stopped.' : '.'), violates ? 'bad' : 'hit');
          b += amt; f.go('credit', 'db', 'Credit B by $' + amt + '.'); f.go('credit', 'kept', 'B becomes ' + usd(b) + (s.txn ? '. COMMIT makes both changes durable together.' : '.'), 'hit');
        }
      }
      f.set('total', usd(a + b)); f.set('totalNum', a + b); f.set('a', usd(a)); f.set('aNum', a); f.set('b', usd(b));
      f.plan((s.txn ? 'BEGIN;\n' : '') + 'UPDATE accounts SET balance = balance - ' + amt + " WHERE id = 'A';\nUPDATE accounts SET balance = balance + " + amt + " WHERE id = 'B';\n" + (s.txn ? 'COMMIT;' : '-- each statement auto-commits') + (s.check ? '\n-- balance integer CHECK (balance >= 0)' : ''));
      f.bars([['Total $', a + b, 'dd-bar-now'], ['Should be $', 800, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.totalNum !== 800, (s, r) => 'The total is ' + r.totals.total + ': the debit committed on its own and the credit never happened. Without a transaction, a crash leaves half a transfer.'],
      [(s, r) => r.totals.aNum < 0, (s, r) => 'Account A is at ' + r.totals.a + ': nothing enforced the rule that balances cannot go negative. Consistency needs constraints.']
    ],
    missions: [
      { id: 'crash', text: 'Survive the <b>crash</b> with $800 intact', test: (s, r) => s.crash && r.totals.totalNum === 800 && s.txn },
      { id: 'over', text: 'Reject the <b>$400</b> transfer cleanly', test: (s, r) => s.amt === '400' && s.check && s.txn && r.totals.totalNum === 800 },
      { id: 'lost', text: 'See money <b>vanish</b>', test: (s, r) => r.totals.totalNum < 800 }
    ]
  });

  // ---------- 2. MVCC and read anomalies ----------
  D.labs.push({
    id: 'mvcc', kind: 'flow', kicker: 'MVCC', title: 'Run a report while balances change',
    brief: 'T1 is a report that reads account A twice. Meanwhile T2 changes A from <b>$350 to $250</b>. With multi-version concurrency control (MVCC), readers see a version of each row instead of waiting. Choose an isolation level and see what T1 reads.',
    queueName: 'Interleaved steps', probeTag: 'Step', speed: 640, rebuildOn: [],
    records: s => [
      { k: 'r1', label: 'T1: SELECT balance FROM accounts WHERE id = A' },
      { k: 'w', label: 'T2: UPDATE accounts SET balance = 250 WHERE id = A' },
      { k: 'm', label: 'T1: SELECT balance … (middle of report)' },
      { k: 'c', label: s.rollback ? 'T2: ROLLBACK' : 'T2: COMMIT' },
      { k: 'r2', label: 'T1: SELECT balance … (end of report)' }
    ],
    stations: [{ k: 'heap', name: 'Row versions of A', color: 0x2f6f8f }],
    sinks: [{ k: 'ok', name: 'Consistent read' }, { k: 'anom', name: 'Anomaly', color: 0xb5674a }],
    inputs: [
      { key: 'iso', type: 'seg', label: 'T1 isolation level', options: [['ru', 'Read uncommitted'], ['rc', 'Read committed'], ['rr', 'Repeatable read (snapshot)']] },
      { key: 'rollback', type: 'toggle', label: 'T2 rolls back instead of committing' },
      { key: 'long', type: 'toggle', label: 'The report runs for 6 hours on a busy table' }
    ],
    defaults: { iso: 'ru', rollback: false, long: false },
    stats: [['reads', 'T1 saw'], ['anom', 'Anomalies'], ['dead', 'Dead row versions kept', 'millions']],
    headline: 'anom',
    process(s, f) {
      const seen = [];
      const read = (k, v, why, bad) => { seen.push('$' + v); f.go(k, 'heap', why); if (bad) { f.add('anom'); f.go(k, 'anom', bad, 'bad'); } else f.go(k, 'ok', 'Reads $' + v + '.', 'hit'); };
      read('r1', 350, 'The only version: $350.');
      f.go('w', 'heap', 'T2 writes a new version ($250) and marks the old one ($350) as replaced by T2, not yet committed.', 'new');
      if (s.iso === 'ru') read('m', 250, 'Read uncommitted may see T2\'s unfinished version.', s.rollback ? 'Dirty read: $250 was never committed.' : null);
      else read('m', 350, 'T2 has not committed: T1 still sees $350.');
      f.go('c', 'heap', s.rollback ? 'T2 rolls back: the $250 version is dead.' : 'T2 commits: $250 becomes the current version.');
      const end = s.rollback ? 350 : (s.iso === 'rr' ? 350 : 250);
      if (s.iso === 'rr') read('r2', 350, 'Snapshot taken at T1\'s first read: T1 keeps seeing $350, consistent for the whole report.');
      else read('r2', end, s.rollback ? 'Back to $350.' : 'Read committed takes a fresh snapshot per statement: T1 now sees $250.', !s.rollback && s.iso === 'rc' ? 'Non-repeatable read: the same row changed during the report, so its totals mix two moments.' : (s.iso === 'ru' && s.rollback ? 'The report used a value that never existed earlier, now it reads $350.' : null));
      if (s.iso === 'ru' && !s.rollback) { f.add('anom'); f.note('Read uncommitted saw T2\'s change before it committed; had T2 failed, the report would be wrong.'); }
      const dead = s.long ? 180 : 0.4;
      f.set('reads', seen.join(' → ')); f.set('dead', dead);
      if (s.long) f.note('While T1\'s 6-hour snapshot is open, VACUUM cannot remove any version newer than it: 180 million dead versions pile up and the table bloats.');
      f.plan('BEGIN ISOLATION LEVEL ' + { ru: 'READ UNCOMMITTED;  -- PostgreSQL treats this as READ COMMITTED', rc: 'READ COMMITTED;', rr: 'REPEATABLE READ;' }[s.iso] + '\nSELECT balance FROM accounts WHERE id = \'A\';\n…\nCOMMIT;');
      f.bars([['Dead versions (M)', dead, 'dd-bar-now'], ['Normal (M)', 0.4, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.anom > 0, s => s.iso === 'ru' ? 'Read uncommitted lets T1 see changes that may never commit (dirty reads). PostgreSQL does not even offer it; SQL Server\'s NOLOCK does.' : 'Read committed gives each statement a new snapshot: a long report can read the same row twice and get two answers.'],
      [s => s.long, 'A 6-hour transaction pins an old snapshot: no row version newer than it can be cleaned up, so tables and indexes bloat.']
    ],
    missions: [
      { id: 'snap', text: 'A report that sees <b>one consistent moment</b>', test: (s, r) => s.iso === 'rr' && !s.long && r.totals.anom === 0 },
      { id: 'dirty', text: 'See a <b>dirty read</b>', test: s => s.iso === 'ru' && s.rollback },
      { id: 'bloat', text: 'See a long snapshot cause <b>bloat</b>', test: s => s.long }
    ]
  });

  // ---------- 3. Write skew and serializable isolation ----------
  D.labs.push({
    id: 'isolation', kind: 'flow', kicker: 'Write skew', title: 'Keep at least one doctor on call',
    brief: 'Alice and Bob are both on call. The rule: <b>at least one doctor must stay on call</b>. Both feel unwell and press "go off call" at the same moment. Each transaction checks <code>SELECT count(*) … WHERE on_call</code> (2), sees it is safe, and updates their own row.',
    queueName: 'Transactions', probeTag: 'Txn', speed: 620, rebuildOn: [],
    records: [{ k: 'ta', label: 'T-Alice: count on call, then set Alice off' }, { k: 'tb', label: 'T-Bob: count on call, then set Bob off' }],
    stations: [{ k: 'check', name: 'SELECT count(*) WHERE on_call' }, { k: 'upd', name: 'UPDATE own row; COMMIT' }],
    sinks: [{ k: 'done', name: 'Committed' }, { k: 'abort', name: 'Aborted or refused', color: 0x9fb4c7 }],
    inputs: [
      { key: 'iso', type: 'seg', label: 'Isolation level', options: [['rc', 'Read committed'], ['rr', 'Repeatable read (snapshot)'], ['ser', 'Serializable']] },
      { key: 'lock', type: 'toggle', label: 'Lock the rows being counted (<code>SELECT … FOR UPDATE</code>)' },
      { key: 'retry', type: 'toggle', label: 'The app retries transactions that fail with a serialization error' }
    ],
    defaults: { iso: 'rc', lock: false, retry: false },
    stats: [['oncall', 'Doctors on call afterwards', 'must be ≥ 1'], ['retries', 'Retries'], ['errors', 'Errors shown to users']],
    headline: 'oncall',
    process(s, f) {
      let on = 2, retries = 0, errors = 0;
      f.go('ta', 'check', 'Alice\'s transaction counts 2 doctors on call' + (s.lock ? ' and locks both rows.' : '.'));
      f.go('tb', 'check', s.lock ? 'Bob\'s count must lock the same rows: it waits for Alice\'s transaction.' : 'Bob\'s transaction also counts 2: it cannot see Alice\'s uncommitted change.');
      f.go('ta', 'upd', 'Alice goes off call.'); on--; f.go('ta', 'done', 'Committed: 1 doctor left.', 'hit');
      if (s.lock && s.iso === 'rc') { f.go('tb', 'check', 'Lock granted: Bob\'s count is re-checked against committed data: 1 on call. Not safe.'); f.go('tb', 'abort', 'The app refuses: Bob must stay on call.', 'hit'); }
      else if (s.iso === 'ser' || (s.lock && s.iso === 'rr')) {
        f.go('tb', 'upd', 'Bob tries to commit.');
        if (s.retry) { retries++; f.go('tb', 'check', 'Serialization failure: retry. The new count sees Alice off: 1 on call. Not safe.'); f.go('tb', 'abort', 'Bob\'s request is refused correctly.', 'hit'); }
        else { errors++; f.go('tb', 'abort', 'ERROR: could not serialize access due to read/write dependencies. Bob sees an error page.', 'visit'); }
      } else { f.go('tb', 'upd', 'Bob goes off call too: each transaction changed a different row, so nothing conflicts.'); on--; f.go('tb', 'done', 'Committed: 0 doctors on call. The rule is broken.', 'bad'); }
      f.set('oncall', on); f.set('retries', retries); f.set('errors', errors);
      f.plan('BEGIN ISOLATION LEVEL ' + { rc: 'READ COMMITTED', rr: 'REPEATABLE READ', ser: 'SERIALIZABLE' }[s.iso] + ';\nSELECT count(*) FROM doctors WHERE on_call' + (s.lock ? ' FOR UPDATE' : '') + ';  -- 2\nUPDATE doctors SET on_call = false WHERE name = :me;\nCOMMIT;' + (s.retry ? '\n-- on SQLSTATE 40001: retry the whole transaction' : ''));
      f.bars([['On call', on, 'dd-bar-now'], ['Minimum', 1, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.oncall < 1, 'Write skew: both read the same rows, then each changed a different one. Neither change conflicts with the other, so snapshot isolation allows both, and the rule breaks.'],
      [(s, r) => r.totals.errors > 0, 'Serializable isolation prevented the anomaly, but the app showed Bob an error. Serializable transactions must be retried.']
    ],
    missions: [
      { id: 'ser', text: 'Keep a doctor on call with <b>serializable + retry</b>', test: (s, r) => s.iso === 'ser' && s.retry && r.totals.oncall === 1 && !s.lock },
      { id: 'lock', text: 'Keep a doctor on call with <b>explicit locks</b>', test: (s, r) => s.lock && s.iso === 'rc' && r.totals.oncall === 1 },
      { id: 'skew', text: 'See <b>write skew</b> under snapshot isolation', test: (s, r) => s.iso === 'rr' && r.totals.oncall === 0 }
    ]
  });

  // ---------- 4. Locks and deadlocks ----------
  D.labs.push({
    id: 'locks', kind: 'flow', kicker: 'Deadlocks', title: 'Run two transfers that lock the same accounts',
    brief: 'T1 moves money from account 1 to 2; T2 moves money from 2 to 1, at the same moment. Each <code>UPDATE</code> takes a row lock held until commit. Make both transfers succeed, quickly.',
    queueName: 'Lock requests', probeTag: 'Lock', speed: 620, rebuildOn: [],
    records: s => [
      { k: 't1a', label: 'T1: lock account ' + (s.order ? '1' : '1') + ' (debit)' },
      { k: 't2a', label: 'T2: lock account ' + (s.order ? '1' : '2') + (s.order ? ' (credit; lower id first)' : ' (debit)') },
      { k: 't1b', label: 'T1: lock account 2 (credit)' },
      { k: 't2b', label: 'T2: lock account ' + (s.order ? '2 (debit)' : '1 (credit)') }
    ],
    stations: [{ k: 'lm', name: 'Lock manager', color: 0x2f6f8f }],
    sinks: [{ k: 'granted', name: 'Granted' }, { k: 'dead', name: 'Deadlock victim', color: 0xb5674a }],
    inputs: [
      { key: 'order', type: 'toggle', label: 'Always lock accounts in id order' },
      { key: 'retry', type: 'toggle', label: 'Retry a transaction chosen as deadlock victim' }
    ],
    defaults: { order: false, retry: false },
    stats: [['ok', 'Transfers completed', 'of 2'], ['deadlocks', 'Deadlocks'], ['ms', 'Slowest transfer', 'ms']],
    headline: 'ok',
    process(s, f) {
      let ok = 0, dl = 0, ms;
      if (s.order) {
        f.go('t1a', 'lm', 'T1 locks account 1.'); f.go('t1a', 'granted', 'Granted.', 'hit');
        f.go('t2a', 'lm', 'T2 also starts with account 1: it waits behind T1.', 'visit');
        f.go('t1b', 'lm', 'T1 locks account 2.'); f.go('t1b', 'granted', 'Granted. T1 commits and releases both locks.', 'hit'); ok++;
        f.go('t2a', 'granted', 'T2 gets account 1.', 'hit'); f.go('t2b', 'lm', 'T2 locks account 2.'); f.go('t2b', 'granted', 'Granted. T2 commits.', 'hit'); ok++;
        ms = 6;
      } else {
        f.go('t1a', 'lm', 'T1 locks account 1.'); f.go('t1a', 'granted', 'Granted.', 'hit');
        f.go('t2a', 'lm', 'T2 locks account 2.'); f.go('t2a', 'granted', 'Granted.', 'hit');
        f.go('t1b', 'lm', 'T1 needs account 2: held by T2. T1 waits.', 'visit');
        f.go('t2b', 'lm', 'T2 needs account 1: held by T1. Each waits for the other: a cycle.', 'visit');
        dl++;
        f.note('After deadlock_timeout (1 s) the detector finds the cycle and aborts T2.');
        f.go('t2b', 'dead', 'ERROR: deadlock detected. T2 is rolled back and its lock on account 2 is released.', 'bad');
        f.go('t1b', 'granted', 'T1 gets account 2 and commits.', 'hit'); ok++;
        if (s.retry) { f.go('t2a', 'granted', 'The app retries T2 from the start: it succeeds now.', 'hit'); ok++; }
        ms = s.retry ? 1012 : 1000;
      }
      f.set('ok', ok); f.set('deadlocks', dl); f.set('ms', ms);
      f.plan(s.order ? "-- lock in a fixed order\nSELECT * FROM accounts WHERE id IN (1, 2) ORDER BY id FOR UPDATE;\nUPDATE …; UPDATE …; COMMIT;" : "UPDATE accounts SET balance = balance - 100 WHERE id = :from;\nUPDATE accounts SET balance = balance + 100 WHERE id = :to;\nCOMMIT;\n-- deadlock_timeout = 1s");
      f.bars([['Slowest ms', ms, 'dd-bar-now'], ['Target ms', 50, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.ok < 2, 'Deadlock: T1 holds account 1 and wants 2; T2 holds 2 and wants 1. The database aborts one of them, and nothing retries it.'],
      [(s, r) => r.totals.deadlocks > 0, 'Retrying recovers the transfer, but each deadlock still costs a 1-second stall. Locking in a consistent order prevents the cycle.']
    ],
    missions: [
      { id: 'order', text: 'Both succeed with <b>no deadlock</b>', test: (s, r) => r.totals.ok === 2 && r.totals.deadlocks === 0 },
      { id: 'retry', text: 'Recover from a deadlock with <b>retry</b>', test: (s, r) => r.totals.deadlocks > 0 && r.totals.ok === 2 },
      { id: 'cycle', text: 'See a <b>deadlock cycle</b>', test: (s, r) => r.totals.deadlocks > 0 }
    ]
  });

  // ---------- 5. Optimistic and pessimistic concurrency ----------
  D.labs.push({
    id: 'optimistic', kind: 'flow', kicker: 'Concurrency control', title: 'Stop two editors overwriting each other',
    brief: 'Two staff members open the same product (price <b>$20</b>, stock <b>10</b>). Ana changes the price to $18; Ben, from his older screen, changes stock to 12 and saves the whole form. Choose how the app protects edits. Then imagine 50 people editing one hot row at once.',
    queueName: 'Saves', probeTag: 'Save', speed: 620, rebuildOn: [],
    records: [{ k: 'ana', label: 'Ana saves: price $18 (read version 7)' }, { k: 'ben', label: 'Ben saves: stock 12, price $20 from his screen (read version 7)' }],
    stations: [{ k: 'db', name: 'products row' }],
    sinks: [{ k: 'saved', name: 'Saved' }, { k: 'redo', name: 'Conflict: reload and redo', color: 0x9fb4c7 }],
    inputs: [
      { key: 'mode', type: 'seg', label: 'Protection', options: [['none', 'None (last write wins)'], ['pess', 'Pessimistic: SELECT … FOR UPDATE while editing'], ['opt', 'Optimistic: version check on save']] },
      { key: 'hot', type: 'toggle', label: '50 editors update the same row at once' }
    ],
    defaults: { mode: 'none', hot: false },
    stats: [['lost', 'Lost updates'], ['retries', 'Conflicts to redo'], ['wait', 'Longest wait']],
    headline: 'lost',
    process(s, f) {
      let lost = 0, retries = 0, wait = '0 s';
      f.go('ana', 'db', s.mode === 'opt' ? 'UPDATE … SET price = 18, version = 8 WHERE id = 5 AND version = 7: 1 row.' : s.mode === 'pess' ? 'Ana locked the row when she opened it; she saves and releases it.' : 'UPDATE price = 18.');
      f.go('ana', 'saved', 'Saved: price $18.', 'hit');
      if (s.mode === 'none') { lost = 1; f.go('ben', 'db', 'UPDATE price = 20, stock = 12 from his stale form.'); f.go('ben', 'saved', 'Saved, overwriting Ana\'s price with $20. Her change is silently lost.', 'bad'); }
      else if (s.mode === 'pess') { wait = s.hot ? '~2 min' : '45 s'; f.go('ben', 'db', 'Ben could not even open the form for editing until Ana finished: he waited ' + (s.hot ? 'behind 49 others.' : '45 seconds.'), 'visit'); f.go('ben', 'saved', 'He edits fresh data: price $18, stock 12.', 'hit'); }
      else { retries = s.hot ? 49 : 1; f.go('ben', 'db', '… WHERE version = 7: 0 rows updated, because the row is now version 8.'); f.go('ben', 'redo', 'The app shows "this product changed; reload". Ben reapplies stock 12 on top of price $18.', 'hit'); }
      f.set('lost', lost); f.set('retries', retries); f.set('wait', wait); f.set('hotBad', s.hot && s.mode !== 'none' ? 1 : 0);
      if (s.hot) f.note(s.mode === 'opt' ? 'With 50 writers on one row, 49 fail each round and retry: most work is wasted.' : s.mode === 'pess' ? 'With 50 writers, everyone queues on one lock: correct, but slow.' : 'With 50 writers and no protection, 49 updates are lost.');
      if (s.hot && s.mode === 'none') f.set('lost', 49);
      f.plan({ none: "UPDATE products SET price = :price, stock = :stock WHERE id = 5;", pess: "BEGIN;\nSELECT * FROM products WHERE id = 5 FOR UPDATE;  -- held while the user edits\nUPDATE products SET … WHERE id = 5;\nCOMMIT;", opt: "UPDATE products SET price = :price, stock = :stock, version = version + 1\nWHERE id = 5 AND version = :version_read;\n-- 0 rows updated → conflict" }[s.mode] + (s.hot ? '\n-- hot row: prefer atomic increments, e.g. SET stock = stock + 2' : ''));
      f.bars([['Lost', s.hot && s.mode === 'none' ? 49 : lost, 'dd-bar-now'], ['Conflicts', retries, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.lost > 0, (s, r) => 'Lost update: ' + (r.totals.lost > 1 ? r.totals.lost + ' saves were' : 'Ben\'s save was') + ' based on stale data and silently overwrote newer changes.'],
      [s => s.mode === 'pess' && !s.hot, 'Holding a database lock while a person edits a form blocks everyone else for as long as they think, or forever if they go to lunch.'],
      [(s, r) => r.totals.hotBad, s => s.mode === 'opt' ? 'Optimistic control assumes conflicts are rare: on one hot row, 49 of 50 saves fail and retry each round.' : 'Fifty writers queue on one lock. For counters, use atomic updates (SET stock = stock + 1) or split the hot row.']
    ],
    missions: [
      { id: 'opt', text: 'No lost update and <b>no locks held while editing</b>', test: (s, r) => s.mode === 'opt' && !s.hot },
      { id: 'lost', text: 'See a <b>lost update</b>', test: (s, r) => r.totals.lost > 0 },
      { id: 'hot', text: 'See optimistic control struggle on a <b>hot row</b>', test: s => s.mode === 'opt' && s.hot }
    ]
  });

  D.sql.push(
    { id: 'acid', challenge: 'Preview a transfer: balances after moving 100 from account 1 to account 2, and the unchanged total.', sql: 'SELECT id, balance,\n       balance + CASE id WHEN 1 THEN -100 WHEN 2 THEN 100 ELSE 0 END AS after_transfer,\n       (SELECT SUM(balance) FROM accounts) AS total\nFROM accounts\nORDER BY id;' },
    { id: 'mvcc', challenge: 'Items with several row versions, like rows MVCC keeps until cleanup.', sql: 'SELECT item, COUNT(*) AS versions, MAX(version_no) AS newest\nFROM versions\nGROUP BY item\nHAVING COUNT(*) > 1\nORDER BY item;' },
    { id: 'isolation', challenge: 'Find long-running active transactions that pin old snapshots (over 5 minutes).', sql: "SELECT id, role_name, age_min\nFROM sessions\nWHERE state = 'active' AND age_min > 5\nORDER BY age_min DESC;" },
    { id: 'locks', challenge: 'Find deadlock pairs in a waits-for table: each session waits for the other.', sql: 'SELECT w1.waiter, w1.holder\nFROM waits w1\nJOIN waits w2 ON w1.holder = w2.waiter AND w2.holder = w1.waiter\nORDER BY w1.waiter;' },
    { id: 'optimistic', challenge: 'Spot version jumps (a version whose predecessor is missing), a sign of skipped or lost updates.', sql: 'SELECT v.item, v.version_no\nFROM versions v\nWHERE v.version_no > 1\n  AND NOT EXISTS (SELECT 1 FROM versions p WHERE p.item = v.item AND p.version_no = v.version_no - 1)\nORDER BY v.item, v.version_no;' }
  );
})();
