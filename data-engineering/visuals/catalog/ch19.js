// Chapter 19 · Distributed data: dioramas and SQL workshops.
(function () {
  'use strict';
  const D = window.DIORAMA = window.DIORAMA || {};
  D.labs = D.labs || []; D.sql = D.sql || [];

  // ---------- 1. Sharding ----------
  D.labs.push({
    id: 'sharding', kind: 'flow', kicker: 'Sharding', title: 'Choose a shard key for a multi-tenant shop platform',
    brief: 'Orders for 2,000 tenant shops are spread over <b>8 shards</b>. One tenant, MegaMart, produces <b>40%</b> of all traffic. Keep the busiest shard under <b>20%</b> of the load, and answer "this customer\'s orders" from <b>one shard</b>.',
    queueName: 'Traffic', probeTag: 'Request', speed: 620, rebuildOn: [],
    records: [{ k: 'w', label: 'Today\'s new orders' }, { k: 'big', label: 'MegaMart\'s traffic (40%)' }, { k: 'cq', label: 'Show one customer\'s order history' }, { k: 'rep', label: 'Daily revenue across all tenants' }],
    stations: s => [{ k: 'router', name: 'Shard router · key: ' + { date: 'created_at (range)', cust: 'hash(customer_id)', tenant: 'hash(tenant_id)' }[s.key] + (s.key === 'tenant' && s.split ? ' + MegaMart split' : ''), color: 0x2f6f8f }],
    sinks: [{ k: 'ok', name: 'Balanced / one shard' }, { k: 'bad', name: 'Hot spot / scatter', color: 0xb5674a }, { k: 'wh', name: 'Warehouse', color: 0x5f86c6 }],
    inputs: [
      { key: 'key', type: 'seg', label: 'Shard key', options: [['date', 'Order date (range)'], ['cust', 'Customer id (hash)'], ['tenant', 'Tenant id (hash)']] },
      { key: 'split', type: 'toggle', label: 'Give MegaMart its own shards, sub-sharded by customer' }
    ],
    defaults: { key: 'date', split: false },
    stats: [['hot', 'Busiest shard', '% of load'], ['cq', 'Shards per customer query']],
    headline: 'hot',
    process(s, f) {
      let hot, cq;
      if (s.key === 'date') {
        hot = 100; cq = 8;
        f.go('w', 'router', 'Every new order has today\'s date.'); f.go('w', 'bad', 'All writes land on the newest range shard: 100% of the load on 1 of 8.', 'bad');
        f.go('big', 'router', 'Same: today\'s shard.'); f.go('big', 'bad', 'Adds to the same hot shard.', 'bad');
        f.go('cq', 'router', 'A customer\'s orders span many dates.'); f.go('cq', 'bad', 'Scatter-gather across all 8 shards.', 'bad');
      } else if (s.key === 'cust') {
        hot = 14; cq = 1;
        f.go('w', 'router', 'Hash spreads customers evenly.'); f.go('w', 'ok', 'About 12.5% per shard.', 'hit');
        f.go('big', 'router', 'MegaMart\'s millions of customers hash across all shards.'); f.go('big', 'ok', 'Spread evenly: busiest shard 14%.', 'hit');
        f.go('cq', 'router', 'hash(customer_id) names exactly one shard.'); f.go('cq', 'ok', 'One shard answers.', 'hit');
      } else {
        hot = s.split ? 15 : 45; cq = 1;
        f.go('w', 'router', 'Small tenants spread evenly.'); f.go('w', 'ok', 'Each tenant\'s data stays together (easy per-tenant queries and isolation).', 'hit');
        f.go('big', 'router', s.split ? 'MegaMart maps to 4 dedicated shards, by customer.' : 'All of MegaMart hashes to one shard.');
        if (s.split) f.go('big', 'ok', 'Its 40% is spread over 4 shards: 10% each; busiest shard 15%.', 'hit');
        else f.go('big', 'bad', 'One shard carries MegaMart\'s 40% plus its share of others: 45%.', 'bad');
        f.go('cq', 'router', 'Tenant and customer known: one shard.'); f.go('cq', 'ok', 'One shard answers.', 'hit');
      }
      f.go('rep', 'router', 'Cross-tenant analytics would touch every shard.'); f.go('rep', 'wh', 'Run it in the warehouse fed by CDC from all shards (chapter 2), not on the shards.', 'visit');
      f.set('hot', hot); f.set('cq', cq);
      f.plan({ date: 'shard = range(created_at)  -- monthly ranges', cust: 'shard = hash(customer_id) % 8   -- prefer consistent hashing or many virtual shards', tenant: 'shard = hash(tenant_id) % 8' + (s.split ? "\n-- override: tenant 'megamart' → shards 8-11 by hash(customer_id)" : '') }[s.key]);
      f.bars([['Hot %', hot, 'dd-bar-now'], ['Limit %', 20, 'dd-bar-ref']]);
    },
    warn: [
      [s => s.key === 'date', 'A time-based key sends every new write to one shard, and customer queries scatter to all of them.'],
      [(s, r) => r.totals.hot > 20, 'One huge tenant hashes to one shard: a hot spot no hash can fix. Give very large tenants their own shards.']
    ],
    missions: [
      { id: 'cust', text: 'Busiest shard under 20%, customer query on 1 shard', test: (s, r) => r.totals.hot <= 20 && r.totals.cq === 1 },
      { id: 'tenant', text: 'Keep tenants together <b>and</b> balanced', test: (s, r) => s.key === 'tenant' && r.totals.hot <= 20 },
      { id: 'hot', text: 'See a date key create a <b>hot shard</b>', test: s => s.key === 'date' }
    ]
  });

  // ---------- 2. CAP and PACELC ----------
  const CAPMODES = [['cp', 'Consistent (CP): refuse writes without a majority'], ['lww', 'Available (AP): last write wins'], ['merge', 'Available (AP): merge both sides']];
  D.labs.push({
    id: 'cap', kind: 'flow', kicker: 'CAP and PACELC', title: 'Decide what happens when regions lose contact',
    brief: 'Two regions, EU and US, serve users. The link between them fails for 10 minutes. Choose, per kind of data, whether to stay <b>consistent</b> (refuse some requests) or <b>available</b> (accept both sides and reconcile later).',
    queueName: 'During the partition', probeTag: 'Event', speed: 640, rebuildOn: [],
    records: [{ k: 'bal', label: 'Account with €100: €80 withdrawn in EU and €70 in US' }, { k: 'cart', label: 'Same cart: phone added in EU, case added in US' }, { k: 'heal', label: 'The link comes back' }, { k: 'norm', label: 'A normal day: write latency' }],
    stations: [{ k: 'eu', name: 'EU region', color: 0x2f6f8f }, { k: 'us', name: 'US region (minority side)', color: 0x5f86c6 }],
    sinks: [{ k: 'ok', name: 'Correct' }, { k: 'bad', name: 'Wrong or unavailable', color: 0xb5674a }],
    inputs: [
      { key: 'bal', type: 'seg', label: 'Account balances', options: CAPMODES },
      { key: 'cart', type: 'seg', label: 'Shopping carts', options: CAPMODES }
    ],
    defaults: { bal: 'lww', cart: 'cp' },
    stats: [['wrong', 'Wrong outcomes'], ['lat', 'Balance write latency', 'ms']],
    headline: 'wrong',
    process(s, f) {
      let wrong = 0;
      f.go('bal', 'eu', 'Withdraw €80 in EU.');
      f.go('bal', 'us', 'Withdraw €70 in US.');
      if (s.bal === 'cp') f.go('bal', 'ok', 'The US side cannot reach a majority: its withdrawal is refused ("try again"). Balance stays correct at €20.', 'hit');
      else { wrong++; f.go('bal', 'bad', s.bal === 'lww' ? 'Both accepted: €150 paid out of €100, and last-write-wins records a balance of €30.' : 'Both accepted: merging cannot undo €150 of cash paid out of €100.', 'bad'); }
      f.go('cart', 'eu', 'Add a phone in EU.');
      f.go('cart', 'us', 'Add a case in US.');
      if (s.cart === 'cp') { wrong++; f.go('cart', 'bad', 'US shoppers get errors for 10 minutes: lost sales for data that tolerates merging.', 'bad'); }
      else if (s.cart === 'lww') { wrong++; f.go('cart', 'bad', 'Both accepted, but last-write-wins keeps only the case: the phone silently disappears.', 'bad'); }
      else f.go('cart', 'ok', 'Both accepted and stored as a set (a CRDT).', 'hit');
      f.go('heal', 'eu', 'Replicas exchange what happened.');
      f.go('heal', s.cart === 'merge' ? 'ok' : 'bad', s.cart === 'merge' ? 'The cart merges to phone + case.' : 'Reconciliation cannot recover what was lost or refused.', s.cart === 'merge' ? 'hit' : 'visit');
      const lat = s.bal === 'cp' ? 85 : 3;
      f.go('norm', 'eu', 'PACELC: even without a partition, consistency costs latency.');
      f.go('norm', 'ok', s.bal === 'cp' ? 'Balance writes wait for a cross-region majority: about 85 ms.' : 'Balance writes are local: 3 ms, but unsafe.', s.bal === 'cp' ? 'visit' : 'visit');
      f.set('wrong', wrong); f.set('lat', lat);
      f.plan('balances: ' + { cp: 'consensus across regions (e.g. Spanner, CockroachDB), PC/EC', lww: 'multi-leader, last-write-wins, PA/EL', merge: 'multi-leader with merge, PA/EL' }[s.bal] + '\ncarts:    ' + { cp: 'single leader, refuse when unreachable', lww: 'multi-leader, last-write-wins', merge: 'multi-leader, OR-set CRDT (e.g. Dynamo-style, Riak, Redis CRDB)' }[s.cart]);
      f.bars([['Wrong', wrong, 'dd-bar-now'], ['Goal', 0, 'dd-bar-ref']]);
    },
    warn: [
      [s => s.bal !== 'cp', 'Money accepted on both sides of a partition cannot be merged back: the account is overdrawn. Balances need consistency (CP).'],
      [s => s.cart === 'lww', 'Last-write-wins silently drops one side\'s change. Data that can merge should merge.'],
      [s => s.cart === 'cp', 'Refusing cart updates during a partition loses sales for no reason: carts can safely accept both sides and merge.']
    ],
    missions: [
      { id: 'both', text: 'Zero wrong outcomes', test: (s, r) => r.totals.wrong === 0 },
      { id: 'lww', text: 'See last-write-wins <b>lose an item</b>', test: s => s.cart === 'lww' },
      { id: 'over', text: 'See an AP balance <b>overdraw</b>', test: s => s.bal !== 'cp' }
    ]
  });

  // ---------- 3. Consensus (Raft) ----------
  function raftZones(s) {
    const n = +s.n;
    if (s.spread === 'two') return n === 3 ? { A: 2, B: 1 } : { A: 3, B: 2 };
    return n === 3 ? { A: 1, B: 1, C: 1 } : { A: 2, B: 2, C: 1 };
  }
  D.labs.push({
    id: 'raft', kind: 'flow', kicker: 'Consensus', title: 'Keep a Raft cluster writable through failures',
    brief: 'A replicated database uses Raft: a <b>leader</b> takes writes, and a write commits once a <b>majority</b> of nodes store it. Choose the node count and placement, then break things. Stay writable through a <b>whole-zone outage</b> and through <b>two node failures</b>.',
    queueName: 'Events', probeTag: 'Event', speed: 640, rebuildOn: ['n', 'spread'],
    records: [{ k: 'evt', label: 'Failure happens' }, { k: 'elect', label: 'Remaining nodes try to elect a leader' }, { k: 'write', label: 'A write arrives' }],
    stations: s => Object.entries(raftZones(s)).map(([z, c]) => ({ k: 'z' + z, name: 'Zone ' + z + ': ' + c + ' node' + (c > 1 ? 's' : ''), color: 0x2f6f8f })),
    sinks: [{ k: 'ok', name: 'Writable' }, { k: 'bad', name: 'No quorum', color: 0xb5674a }],
    inputs: [
      { key: 'n', type: 'seg', label: 'Nodes', options: [['3', '3'], ['5', '5']] },
      { key: 'spread', type: 'seg', label: 'Placement', options: [['two', 'Two zones'], ['three', 'Three zones']] },
      { key: 'fail', type: 'seg', label: 'Failure', options: [['leader', 'Leader crashes'], ['zone', 'Zone A goes down'], ['two', 'Two nodes in different zones crash']] }
    ],
    defaults: { n: '3', spread: 'two', fail: 'zone' },
    stats: [['up', 'Nodes up'], ['need', 'Majority needed'], ['ok', 'Writable']],
    headline: 'ok',
    process(s, f) {
      const n = +s.n, Z = raftZones(s), need = Math.floor(n / 2) + 1;
      const down = s.fail === 'leader' ? 1 : s.fail === 'zone' ? Z.A : 2;
      const up = n - down, ok = up >= need;
      f.go('evt', 'zA', { leader: 'The leader (in zone A) crashes.', zone: 'Zone A loses power: ' + Z.A + ' node' + (Z.A > 1 ? 's' : '') + ' gone.', two: 'One node in zone A and one in zone B crash.' }[s.fail]);
      f.go('elect', Object.keys(Z).length > 2 ? 'zC' : 'zB', 'Followers time out (about 150–300 ms) and request votes.');
      if (ok) f.go('elect', 'ok', up + ' of ' + n + ' nodes up; ' + need + ' needed: a new leader is elected in about a second.', 'hit');
      else f.go('elect', 'bad', 'Only ' + up + ' of ' + n + ' nodes: no majority of ' + need + ', so no leader can be elected.', 'bad');
      f.go('write', Object.keys(Z).length > 2 ? 'zC' : 'zB', 'Needs ' + need + ' nodes to store it.');
      f.go('write', ok ? 'ok' : 'bad', ok ? 'Committed by a majority.' : 'Rejected: the cluster is read-only or unavailable until nodes return. This protects against split brain.', ok ? 'hit' : 'bad');
      f.set('up', up); f.set('need', need); f.set('ok', ok ? 'yes' : 'no');
      f.plan('nodes = ' + n + '  majority = ' + need + '  tolerates ' + (n - need) + ' failure' + (n - need > 1 ? 's' : '') + '\nzones: ' + Object.entries(Z).map(([z, c]) => z + '=' + c).join(', '));
      f.bars([['Up', up, 'dd-bar-now'], ['Majority', need, 'dd-bar-ref']]);
    },
    warn: [[(s, r) => r.totals.ok === 'no', s => s.fail === 'zone' ? 'With two zones, the bigger zone holds the majority: losing it stops all writes. Spread nodes over three zones.' : 'A 3-node cluster tolerates only one failure. Five nodes tolerate two.']],
    missions: [
      { id: 'zone', text: 'Stay writable when <b>zone A</b> goes down', test: (s, r) => s.fail === 'zone' && r.totals.ok === 'yes' },
      { id: 'two', text: 'Stay writable when <b>two nodes</b> crash', test: (s, r) => s.fail === 'two' && r.totals.ok === 'yes' },
      { id: 'lose', text: 'See a cluster <b>lose quorum</b>', test: (s, r) => r.totals.ok === 'no' }
    ]
  });

  // ---------- 4. Distributed transactions: 2PC and sagas ----------
  D.labs.push({
    id: 'sagas', kind: 'flow', kicker: 'Sagas', title: 'Place an order across three services',
    brief: 'An order touches three services, each with its own database: <b>Payments</b>, <b>Inventory</b> and <b>Shipping</b>. Things fail. Never leave a customer charged without an order, and never hold locks for minutes.',
    queueName: 'Order steps', probeTag: 'Step', speed: 640, rebuildOn: [],
    records: [{ k: 'pay', label: 'Charge the card' }, { k: 'inv', label: 'Reserve stock' }, { k: 'ship', label: 'Book shipping' }, { k: 'end', label: 'Outcome' }],
    stations: s => [{ k: 'co', name: { none: 'Order service (calls each in turn)', '2pc': 'Two-phase commit coordinator', saga: 'Saga orchestrator' + (s.outbox ? ' + transactional outbox' : '') }[s.mode], color: 0x2f6f8f }, { k: 'svc', name: 'Payments · Inventory · Shipping', color: 0x5f86c6 }],
    sinks: [{ k: 'ok', name: 'Consistent' }, { k: 'bad', name: 'Inconsistent or blocked', color: 0xb5674a }],
    inputs: [
      { key: 'mode', type: 'seg', label: 'Coordination', options: [['none', 'None'], ['2pc', 'Two-phase commit'], ['saga', 'Saga with compensations']] },
      { key: 'fail', type: 'seg', label: 'What fails', options: [['stock', 'Inventory: out of stock'], ['crash', 'Coordinator crashes mid-way']] },
      { key: 'outbox', type: 'toggle', label: 'Transactional outbox (state and messages saved in one transaction)' }
    ],
    defaults: { mode: 'none', fail: 'stock', outbox: false },
    stats: [['bad', 'Inconsistent orders', 'per 10,000'], ['locks', 'Locks held', 'seconds']],
    headline: 'bad',
    process(s, f) {
      let bad = 0, locks = 0;
      if (s.mode === 'none') {
        f.go('pay', 'svc', 'Card charged.'); f.go('pay', 'ok', 'Done.', 'hit');
        f.go('inv', 'svc', s.fail === 'stock' ? 'Out of stock.' : 'The order service crashes before calling Inventory.');
        f.go('inv', 'bad', 'Nothing undoes the charge.', 'bad');
        f.go('ship', 'bad', 'Never booked.', 'bad'); bad = 30; f.go('end', 'bad', 'Customer charged, no order: about 30 in every 10,000.', 'bad');
      } else if (s.mode === '2pc') {
        f.go('pay', 'co', 'PREPARE: each service locks its rows and votes.');
        f.go('pay', 'svc', 'Payments prepares the charge and votes YES.');
        if (s.fail === 'stock') {
          f.go('inv', 'svc', 'Inventory votes NO.'); f.go('inv', 'co', 'Coordinator sends ABORT to all.');
          f.go('ship', 'ok', 'Nothing happens anywhere.', 'hit'); locks = 0.05; f.go('end', 'ok', 'Atomic: all or nothing.', 'hit');
        } else {
          locks = 600; f.go('inv', 'svc', 'All voted YES and hold locks, then the coordinator crashes before COMMIT.');
          f.go('ship', 'bad', 'Participants cannot decide alone: they wait, holding locks, until the coordinator recovers (10 minutes).', 'bad');
          f.go('end', 'bad', 'Blocking: other orders for these items stall.', 'bad');
        }
      } else {
        f.go('pay', 'co', 'Step 1: charge (local transaction).'); f.go('pay', 'svc', 'Committed.');
        if (s.fail === 'stock') {
          f.go('inv', 'svc', 'Step 2 fails: out of stock.');
          f.go('inv', 'co', 'Run compensations in reverse: refund the charge.');
          f.go('ship', 'ok', 'Shipping never started.', 'hit');
          f.go('end', 'ok', 'Eventually consistent: charged, then refunded, customer told.', 'hit');
        } else if (s.outbox) {
          f.go('inv', 'co', 'Saga state and the next message were saved in one transaction (outbox).');
          f.go('ship', 'co', 'After restart, the orchestrator resumes from saved state; steps are idempotent.');
          f.go('end', 'ok', 'Completes correctly after the crash.', 'hit');
        } else {
          bad = 8; f.go('inv', 'co', 'Saved its state, then crashed before publishing the next command (dual write).');
          f.go('ship', 'bad', 'On restart it believes the command was sent: the saga is stuck.', 'bad');
          f.go('end', 'bad', 'About 8 in 10,000 orders stuck half-done.', 'bad');
        }
      }
      f.set('bad', bad); f.set('locks', locks);
      f.plan({ none: 'pay(); reserve(); ship();   -- no undo', '2pc': 'PREPARE TRANSACTION … ; COMMIT PREPARED …  -- every participant must support XA', saga: 'saga PlaceOrder:\n  charge        ↺ refund\n  reserveStock  ↺ release\n  bookShipping  ↺ cancel' + (s.outbox ? '\n-- BEGIN; UPDATE saga_state …; INSERT INTO outbox …; COMMIT;  (relay publishes)' : '') }[s.mode]);
      f.bars([['Bad /10k', bad, 'dd-bar-now'], ['Goal', 0, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.locks > 60, 'Two-phase commit blocks if the coordinator dies after PREPARE: locks stay held until it returns. It also needs every service (and payment provider) to support it.'],
      [(s, r) => r.totals.bad > 0, s => s.mode === 'none' ? 'Without coordination, a failure after the charge leaves customers paying for nothing.' : 'Saving state and sending a message are two writes. Without an outbox, a crash between them leaves sagas stuck.']
    ],
    missions: [
      { id: 'crash', text: 'Survive a <b>coordinator crash</b> with no bad orders', test: (s, r) => s.fail === 'crash' && r.totals.bad === 0 && r.totals.locks < 60 },
      { id: 'block', text: 'See two-phase commit <b>block</b>', test: s => s.mode === '2pc' && s.fail === 'crash' },
      { id: 'comp', text: 'See a saga <b>compensate</b>', test: s => s.mode === 'saga' && s.fail === 'stock' }
    ]
  });

  // ---------- 5. Data migrations and cut-over ----------
  D.labs.push({
    id: 'cutover', kind: 'flow', kicker: 'Cut-over', title: 'Move 4 TB to a new database without a bad night',
    brief: 'Orders move from an old 4 TB PostgreSQL to a new distributed database. Finish with under <b>5 minutes</b> of downtime, <b>zero</b> mismatched rows reaching users, and a way to <b>roll back</b>.',
    queueName: 'Migration', probeTag: 'Phase', speed: 640, rebuildOn: [],
    records: [{ k: 'copy', label: 'Copy existing data' }, { k: 'sync', label: 'Keep up with new writes' }, { k: 'check', label: 'Verify' }, { k: 'switch', label: 'Switch traffic' }],
    stations: [{ k: 'old', name: 'Old PostgreSQL', color: 0x2f6f8f }, { k: 'new', name: 'New database', color: 0x5f86c6 }],
    sinks: [{ k: 'ok', name: 'Fine' }, { k: 'bad', name: 'Problem', color: 0xb5674a }],
    inputs: [
      { key: 'sync', type: 'seg', label: 'Data sync', options: [['dump', 'Dump and restore'], ['dual', 'App writes to both'], ['cdc', 'Backfill + CDC stream']] },
      { key: 'verify', type: 'toggle', label: 'Shadow reads and row checksums before switching' },
      { key: 'switch', type: 'seg', label: 'Switch', options: [['big', 'Big bang'], ['gradual', 'Gradual (1% → 10% → 100%) with reverse sync']] }
    ],
    defaults: { sync: 'dump', verify: false, switch: 'big' },
    stats: [['down', 'Downtime', 'minutes'], ['bad', 'Bad rows served'], ['back', 'Rollback possible']],
    headline: 'bad',
    process(s, f) {
      let down, found;
      f.go('copy', 'old', s.sync === 'dump' ? 'Stop writes, dump 4 TB.' : 'Copy a consistent snapshot while traffic continues.');
      f.go('copy', 'new', s.sync === 'dump' ? 'Restore: about 6 hours with the shop closed.' : 'Bulk load into the new database.');
      if (s.sync === 'dump') { down = 360; found = 0; f.go('sync', 'ok', 'Nothing to sync: writes were stopped.', 'visit'); }
      else if (s.sync === 'dual') { down = 2; found = 4000; f.go('sync', 'new', 'The app writes old, then new. When the second write fails or times out, they drift.'); f.go('sync', 'bad', 'About 4,000 rows differ after a month.', 'bad'); }
      else { down = 1; found = 1200; f.go('sync', 'new', 'CDC streams every committed change in order (chapter 2).'); f.go('sync', 'ok', 'No drift from the sync itself, but a type-conversion bug mangles 1,200 timestamps.', 'visit'); }
      let bad = found;
      if (s.verify && found && s.sync === 'dual') { bad = 150; f.go('check', 'new', 'Shadow reads compare answers; checksums per key range.'); f.go('check', 'bad', '4,000 rows found and repaired, but dual writes keep drifting: about 150 more go wrong before the switch finishes.', 'bad'); }
      else if (s.verify && found) { bad = 0; f.go('check', 'new', 'Shadow reads compare answers; checksums per key range.'); f.go('check', 'ok', found.toLocaleString('en-US') + ' mismatched rows found and repaired before any user sees them.', 'hit'); }
      else if (found) { f.go('check', 'bad', 'Not verified: ' + found.toLocaleString('en-US') + ' wrong rows go live.', 'bad'); }
      else f.go('check', 'ok', s.verify ? 'Checks match.' : 'Nothing checked, but a dump/restore copied what was there.', 'visit');
      const back = s.switch === 'gradual' && s.sync !== 'dump';
      if (s.switch === 'gradual') { f.go('switch', 'new', 'Feature flag moves 1%, then 10%, then 100% of traffic, watching errors.'); f.go('switch', back ? 'ok' : 'bad', back ? 'Reverse CDC keeps the old database current: roll back any time.' : 'Gradual, but with the old database frozen there is nothing to fall back to.', back ? 'hit' : 'bad'); }
      else { f.go('switch', 'new', 'Everyone moves at once.'); f.go('switch', 'bad', 'New writes exist only in the new database: rolling back would lose them.', 'bad'); }
      f.set('down', down); f.set('bad', bad.toLocaleString('en-US')); f.set('badNum', bad); f.set('back', back ? 'yes' : 'no');
      f.plan('1. ' + { dump: 'pg_dump | restore  (writes stopped)', dual: 'app: write(old); write(new)', cdc: 'snapshot + Debezium → new DB' }[s.sync] + '\n2. ' + (s.verify ? 'shadow reads + checksums per key range' : '(no verification)') + '\n3. ' + (s.switch === 'gradual' ? 'flag: 1% → 10% → 50% → 100%, reverse CDC for rollback' : 'switch DNS for everyone'));
      f.bars([['Downtime min', down, 'dd-bar-now'], ['Budget min', 5, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.down > 5, 'Dump and restore means 6 hours with the shop closed. Copy online and stream changes instead.'],
      [(s, r) => r.totals.badNum > 0, s => s.sync === 'dual' ? 'Dual writes from the app drift whenever one write fails. Use CDC, and verify before switching.' : 'Unverified migrations ship bugs to users. Compare shadow reads and checksums before the switch.'],
      [(s, r) => r.totals.back === 'no', 'A big-bang switch with no reverse sync leaves no way back if something goes wrong.']
    ],
    missions: [
      { id: 'safe', text: 'Under 5 minutes down, zero bad rows, rollback possible', test: (s, r) => r.totals.down <= 5 && r.totals.badNum === 0 && r.totals.back === 'yes' },
      { id: 'dual', text: 'See dual writes <b>drift</b>', test: s => s.sync === 'dual' },
      { id: 'dump', text: 'See dump and restore cost <b>6 hours</b>', test: s => s.sync === 'dump' }
    ]
  });

  D.sql.push(
    { id: 'sharding', challenge: 'Shard balance: orders per shard when shard = customer_id % 4.', sql: 'SELECT customer_id % 4 AS shard, COUNT(*) AS orders\nFROM orders\nGROUP BY customer_id % 4\nORDER BY shard;' },
    { id: 'cap', challenge: 'Detect divergent histories: per item, versions missing from the sequence.', sql: 'SELECT item, MAX(version_no) AS latest, COUNT(*) AS present,\n       MAX(version_no) - COUNT(*) AS missing\nFROM versions\nGROUP BY item\nORDER BY item;' },
    { id: 'raft', challenge: 'Quorum by zone: reachable voters per zone and in total.', sql: 'SELECT zone, SUM(reachable) AS reachable, COUNT(*) AS voters\nFROM voters\nGROUP BY zone\nORDER BY zone;' },
    { id: 'sagas', challenge: 'Compensations to run: steps that succeeded before the first failed stage, newest first.', sql: "SELECT task, stage\nFROM tasks\nWHERE outcome = 'ok'\n  AND stage < (SELECT MIN(stage) FROM tasks WHERE outcome = 'failed')\nORDER BY stage DESC, task;" },
    { id: 'cutover', challenge: 'Reconcile before cut-over: orders whose cents do not match the sum of their lines.', sql: 'SELECT o.id, o.cents, SUM(l.price) AS line_total\nFROM orders o\nLEFT JOIN lines l ON l.order_id = o.id\nGROUP BY o.id, o.cents\nHAVING COALESCE(o.cents, -1) <> COALESCE(SUM(l.price), -1)\nORDER BY o.id;' }
  );
})();
