// Chapter 6 · Streaming: dioramas and SQL workshops.
(function () {
  'use strict';
  const D = window.DIORAMA = window.DIORAMA || {};
  D.labs = D.labs || []; D.sql = D.sql || [];
  const money = c => '$' + (c / 100).toFixed(2);
  const STATUS_COL = { created: 0xe9c9a4, paid: 0x9fc2e0, shipped: 0x7fae6b };

  // ---------- 1. Topics, partitions and offsets ----------
  const EV = [['101', 'created'], ['102', 'created'], ['101', 'paid'], ['103', 'created'], ['102', 'paid'], ['101', 'shipped'],
    ['104', 'created'], ['103', 'paid'], ['102', 'shipped'], ['104', 'paid'], ['103', 'shipped'], ['104', 'shipped']]
    .map(([o, t], i) => ({ k: 'e' + i, order: o, type: t, cust: o === '104' ? 2 : 9, i }));
  const hash = x => ({ '101': 0, '102': 1, '103': 2, '104': 0, 9: 1, 2: 2 })[x];
  function partOf(s, e) { return s.key === 'none' ? e.i % 3 : s.key === 'order' ? hash(e.order) : hash(e.cust); }
  D.labs.push({
    id: 'log', kind: 'log', kicker: 'Partitions', title: 'Keep each order\'s events in order',
    brief: 'Checkout publishes 12 events for 4 orders to a topic with <b>3 partitions</b>. A consumer keeps the latest status per order. Kafka keeps order <b>within</b> a partition, never across them. Every order should end as <b>shipped</b>. Customer 9 places 3 of the 4 orders.',
    probeTag: 'Consumer', rebuildOn: ['key'],
    partitions: () => [0, 1, 2].map(i => ({ k: 'p' + i, name: 'orders · partition ' + i, desc: 'An append-only log. Each message gets the next offset.' })),
    messages: s => EV.map(e => ({ k: e.k, p: partOf(s, e), label: 'order ' + e.order + ': ' + e.type, color: STATUS_COL[e.type], fields: { order_id: e.order, customer_id: e.cust, type: e.type, sent: '#' + (e.i + 1) } })),
    targets: [{ k: 'tbl', name: 'order_status table', desc: 'Latest status per order, as the consumer applied it.', color: 0xc98b5e }],
    inputs: [
      { key: 'key', type: 'seg', label: 'Message key (decides the partition)', options: [['none', 'No key (round robin)'], ['order', '<code>order_id</code>'], ['cust', '<code>customer_id</code>']] }
    ],
    defaults: { key: 'none' },
    stats: [['right', 'Orders ending as shipped', 'there are 4'], ['wrong', 'Orders with a wrong status'], ['hot', 'Busiest partition']],
    headline: 'wrong',
    run(s, f) {
      const parts = [[], [], []]; EV.forEach(e => parts[partOf(s, e)].push(e));
      const status = {};
      // a consumer catching up reads partition by partition, in whatever order it was given them
      [2, 1, 0].forEach(p => { const list = parts[p];
        if (!list.length) { f.note('Partition ' + p + ' is empty.', 'p' + p); return; }
        f.note('The consumer reads partition ' + p + ' from offset 0 to ' + (list.length - 1) + '. Partitions can be read in any order.', 'p' + p);
        list.forEach((e, off) => {
          const prev = status[e.order]; status[e.order] = e.type;
          f.move(e.k, 'tbl', 'Partition ' + p + ', offset ' + off + ': order ' + e.order + ' set to ' + e.type + (prev ? ' (was ' + prev + ')' : '') + '.', prev === 'shipped' || (prev === 'paid' && e.type === 'created') ? 'bad' : null);
        });
      });
      let right = 0; Object.keys(status).forEach(o => { if (status[o] === 'shipped') right++; });
      const hot = Math.max(...parts.map(l => l.length));
      f.set('right', right); f.set('wrong', 4 - right); f.set('hot', hot + ' of 12'); f.set('hotN', hot);
      f.plan('producer.send("orders",\n  key=' + (s.key === 'none' ? 'None,  # round robin' : s.key === 'order' ? 'order_id,  # hash(key) % 3' : 'customer_id,  # hash(key) % 3') + '\n  value=event)\n\nfinal status: ' + Object.keys(status).sort().map(o => o + '=' + status[o]).join(', '));
      f.bars(parts.map((l, i) => ['p' + i, l.length, l.length === hot && hot > 6 ? 'dd-bar-now' : 'dd-bar-ref']));
    },
    warn: [
      [(s, r) => r.totals.wrong > 0, (s, r) => r.totals.wrong + ' orders ended with an old status. With no key, one order\'s events land in different partitions, and the consumer applied "shipped" before "paid". Key by order_id.'],
      [(s, r) => r.totals.hotN > 6, (s, r) => 'Ordering is fine, but partition 1 holds ' + r.totals.hot + ' events: keying by customer_id piles a big customer onto one partition. One consumer does most of the work.']
    ],
    missions: [
      { id: 'order', text: 'Every order ends as <b>shipped</b>, load spread evenly', test: (s, r) => r.totals.wrong === 0 && r.totals.hotN <= 6 },
      { id: 'mix', text: 'See <b>shipped</b> overwritten by an older event', test: (s, r) => r.totals.wrong > 0 },
      { id: 'hot', text: 'Find the key that makes a <b>hot partition</b>', test: (s, r) => r.totals.hotN > 6 }
    ]
  });

  // ---------- 2. Consumer groups and rebalances ----------
  D.labs.push({
    id: 'groups', kind: 'log', kicker: 'Consumer groups', title: 'Size a consumer group that survives a crash',
    brief: 'Six partitions each receive <b>100 events a second</b>. One consumer can process <b>250 a second</b>. In a consumer group each partition is read by exactly one consumer. Keep lag from growing, also when one consumer crashes.',
    probeTag: 'Group', rebuildOn: ['n'],
    partitions: () => [0, 1, 2, 3, 4, 5].map(i => ({ k: 'p' + i, name: 'clicks · p' + i, desc: '100 events a second.' })),
    messages: () => [0, 1, 2, 3, 4, 5].flatMap(p => [0, 1].map(j => ({ k: 'm' + p + '_' + j, p, label: 'p' + p + ' batch ' + (j + 1), fields: { events: 100 } }))),
    targets: s => Array.from({ length: +s.n }, (_, i) => ({ k: 'c' + i, name: 'consumer ' + (i + 1), desc: 'Processes up to 250 events a second.', color: 0x4f97a6 })),
    inputs: [
      { key: 'n', type: 'seg', label: 'Consumers in the group', options: [['1', '1'], ['2', '2'], ['3', '3'], ['6', '6'], ['8', '8']] },
      { key: 'crash', type: 'toggle', label: 'Consumer 1 crashes, and the group rebalances' }
    ],
    defaults: { n: '1', crash: false },
    stats: [['lag', 'Lag growth', 'events per second'], ['idle', 'Idle consumers'], ['load', 'Busiest consumer']],
    headline: 'lag',
    run(s, f) {
      const n = +s.n, live = Array.from({ length: n }, (_, i) => i).filter(i => !(s.crash && i === 0 && n > 1));
      if (s.crash && n === 1) f.note('The only consumer crashed: nothing reads the topic until it restarts.', 'c0');
      if (s.crash && n > 1) f.mark(['c0'], 'bad', 'Consumer 1 stops sending heartbeats. The group coordinator revokes its partitions and rebalances.', 'c0');
      const owner = {}; const pool = s.crash && n === 1 ? [] : live;
      [0, 1, 2, 3, 4, 5].forEach(p => { if (pool.length) owner[p] = pool[p % pool.length]; });
      const loads = {}; pool.forEach(c => { loads[c] = 0; });
      [0, 1, 2, 3, 4, 5].forEach(p => {
        if (owner[p] == null) { f.go('p' + p, 'Partition ' + p + ' has no consumer: its 100 events a second pile up.', 'bad'); return; }
        loads[owner[p]] += 100;
        [0, 1].forEach(j => f.move('m' + p + '_' + j, 'c' + owner[p], 'Partition ' + p + ' is assigned to consumer ' + (owner[p] + 1) + '.', loads[owner[p]] > 250 ? 'bad' : 'hit'));
      });
      let lag = 0; Object.values(loads).forEach(l => { lag += Math.max(0, l - 250); }); if (!pool.length) lag = 600;
      const idle = pool.filter(c => !loads[c]).length;
      pool.forEach(c => { if (!loads[c]) f.go('c' + c, 'Consumer ' + (c + 1) + ' gets no partition: a group cannot use more consumers than partitions.', 'off'); });
      const busiest = Math.max(0, ...Object.values(loads));
      f.set('lag', '+' + lag + '/s'); f.set('lagN', lag); f.set('idle', idle); f.set('load', busiest + '/s');
      f.plan('group "click-sessionizer": ' + pool.length + ' live consumers, 6 partitions\n' + pool.map(c => '  consumer ' + (c + 1) + ': ' + [0, 1, 2, 3, 4, 5].filter(p => owner[p] === c).map(p => 'p' + p).join(', ') + ' (' + loads[c] + '/s)').join('\n'));
      f.bars([['Busiest /s', busiest, 'dd-bar-now'], ['Capacity /s', 250, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.lagN > 0, (s, r) => 'Lag grows by ' + r.totals.lagN + ' events every second: a consumer has more partitions than it can keep up with' + (s.crash ? ' after the rebalance' : '') + '. Data gets later and later.'],
      [(s, r) => r.totals.idle > 0, (s, r) => r.totals.idle + ' consumers sit idle. Each partition goes to one consumer in a group, so more consumers than partitions adds nothing.']
    ],
    missions: [
      { id: 'steady', text: 'No lag with the <b>fewest</b> consumers', test: (s, r) => r.totals.lagN === 0 && s.n === '3' && !s.crash },
      { id: 'crash', text: 'Survive a <b>crash</b> with no lag', test: (s, r) => s.crash && r.totals.lagN === 0 && r.totals.idle === 0 },
      { id: 'idle', text: 'See consumers with <b>nothing to do</b>', test: (s, r) => r.totals.idle > 0 }
    ]
  });

  // ---------- 3. Event-time windows and watermarks ----------
  const WEV = [['a', 8, 9], ['b', 12, 13], ['c', 12, 14], ['a', 8, 16], ['d', 16, 19], ['f', 25, 28], ['e', 19, 29], ['g', 25, 30]]
    .map(([id, et, at], i) => ({ k: 'w' + i, id, et, at, i }));
  const TRUTH_W = [2, 4, 2];
  D.labs.push({
    id: 'windows', kind: 'log', kicker: 'Windows', title: 'Count events in the right 10-minute window',
    brief: 'Eight events arrive late and out of order: each has an <b>event time</b> (when it happened) and an <b>arrival time</b>. Count events per 10-minute window of event time. True counts: <b>2, 4 and 2</b>. A watermark decides when a window is complete enough to publish.',
    probeTag: 'Clock', rebuildOn: ['basis'],
    partitions: [{ k: 'p0', name: 'events, in arrival order', desc: 'Messages sorted by when they arrived.' }],
    messages: () => WEV.map(e => ({ k: e.k, p: 0, label: 'event ' + e.id + ' (happened :' + String(e.et).padStart(2, '0') + ')', color: e.at - e.et >= 8 ? 0xd9a77a : 0xe9c9a4,
      fields: { event_id: e.id, event_time: '10:' + String(e.et).padStart(2, '0'), arrived: '10:' + String(e.at).padStart(2, '0') }, note: e.at - e.et >= 8 ? 'Arrived ' + (e.at - e.et) + ' minutes late.' : '' })),
    targets: s => [{ k: 'W0', name: '10:00–10:10' }, { k: 'W1', name: '10:10–10:20' }, { k: 'W2', name: '10:20–10:30' }]
      .concat(s.basis === 'proc' ? [{ k: 'W3', name: '10:30–10:40' }] : [{ k: 'late', name: 'Too late: dropped', color: 0xb5674a, tag: 'store' }]),
    inputs: [
      { key: 'basis', type: 'seg', label: 'Put events in windows by', options: [['proc', 'arrival (processing) time'], ['event', 'event time']] },
      { key: 'late', type: 'seg', label: 'Watermark waits for late events up to', options: [['0', '0 min'], ['5', '5 min'], ['10', '10 min']] }
    ],
    defaults: { basis: 'proc', late: '0' },
    stats: [['right', 'Windows correct', 'there are 3'], ['dropped', 'Events dropped as late'], ['delay', 'Last window published']],
    headline: 'right',
    run(s, f) {
      const counts = [0, 0, 0, 0], closed = [false, false, false];
      let maxEt = 0, dropped = 0;
      const L = +s.late;
      WEV.forEach(e => {
        if (s.basis === 'proc') {
          const w = Math.floor(e.at / 10); counts[w]++;
          f.move(e.k, 'W' + w, 'Event ' + e.id + ' arrived at :' + e.at + ', so it goes to window ' + (w * 10) + '–' + (w * 10 + 10) + (Math.floor(e.et / 10) !== w ? ', but it happened at :' + e.et + '.' : '.'), Math.floor(e.et / 10) !== w ? 'bad' : 'hit');
          return;
        }
        const w = Math.floor(e.et / 10);
        if (closed[w]) { dropped++; f.move(e.k, 'late', 'Event ' + e.id + ' (event time :' + e.et + ') arrives after window ' + w * 10 + '–' + (w * 10 + 10) + ' was closed. Dropped.', 'bad'); }
        else { counts[w]++; f.move(e.k, 'W' + w, 'Event ' + e.id + ' happened at :' + e.et + ' and goes to window ' + w * 10 + '–' + (w * 10 + 10) + '.', 'hit'); }
        maxEt = Math.max(maxEt, e.et);
        const wm = maxEt - L;
        [0, 1, 2].forEach(i => { if (!closed[i] && wm >= (i + 1) * 10) { closed[i] = true; f.mark(['W' + i], 'scan', 'Watermark reaches :' + wm + ' (latest event time :' + maxEt + ' minus ' + L + ' min), so window ' + i * 10 + '–' + (i * 10 + 10) + ' closes and publishes ' + counts[i] + '.', 'W' + i); } });
      });
      let right = 0; [0, 1, 2].forEach(i => { if (counts[i] === TRUTH_W[i] && (s.basis === 'event' || counts[3] === 0)) right++; });
      if (s.basis === 'event') [0, 1, 2].forEach(i => { if (!closed[i]) f.mark(['W' + i], 'scan', 'The stream ends; window ' + i * 10 + '–' + (i * 10 + 10) + ' is flushed with ' + counts[i] + '. In a live stream it would wait for later events.', 'W' + i); });
      f.set('right', right); f.set('dropped', dropped); f.set('delay', s.basis === 'proc' ? 'on arrival' : '+' + L + ' min');
      f.plan(s.basis === 'proc' ? "GROUP BY TUMBLE(PROCTIME(), INTERVAL '10' MINUTE)\n-- counts: " + counts.join(', ')
        : "WATERMARK FOR event_time AS event_time - INTERVAL '" + L + "' MINUTE\nGROUP BY TUMBLE(event_time, INTERVAL '10' MINUTE)\n-- counts: " + counts.slice(0, 3).join(', '));
      f.bars([0, 1, 2].map(i => ['w' + i, counts[i], counts[i] === TRUTH_W[i] ? 'dd-bar-ref' : 'dd-bar-now']));
    },
    warn: [
      [s => s.basis === 'proc', 'Windows by arrival time put late events in the wrong window and spill one into 10:30–10:40. A slow network changes your numbers. Use event time.'],
      [(s, r) => r.totals.dropped > 0, (s, r) => r.totals.dropped + ' late events arrived after their window closed and were dropped. Let the watermark wait longer, or send late events to a side output and correct.']
    ],
    missions: [
      { id: 'right', text: 'All three windows correct: <b>2, 4, 2</b>', test: (s, r) => r.totals.right === 3 && r.totals.dropped === 0 },
      { id: 'drop', text: 'See a <b>late event dropped</b>', test: (s, r) => r.totals.dropped > 0 },
      { id: 'trade', text: 'Find the lateness that keeps the second <b>a</b> but still drops <b>e</b>', test: (s, r) => s.basis === 'event' && s.late === '5' }
    ]
  });

  // ---------- 4. State and delivery guarantees ----------
  const PAY = [1200, 800, 450, 2100, 650, 300].map((c, i) => ({ k: 'y' + i, id: 'pay-' + (i + 1), cents: c, i }));
  const TRUTH_S = PAY.reduce((a, p) => a + p.cents, 0);
  D.labs.push({
    id: 'state', kind: 'log', kicker: 'Delivery guarantees', title: 'Count every payment exactly once through a crash',
    brief: 'A consumer adds payments to a running revenue total and commits its offset every 2 messages. It <b>crashes while processing pay-4</b>, then restarts from the last committed offset. Revenue should be <b>' + money(TRUTH_S) + '</b>.',
    probeTag: 'Consumer',
    partitions: [{ k: 'p0', name: 'payments · partition 0' }],
    messages: () => PAY.map(p => ({ k: p.k, p: 0, label: p.id + ': ' + money(p.cents), fields: { payment_id: p.id, amount: money(p.cents) }, color: p.i === 3 ? 0xd9a77a : 0xe9c9a4 })),
    targets: [{ k: 'sink', name: 'revenue total', color: 0xc98b5e, desc: 'The running total the consumer writes.' }, { k: 'lost', name: 'Never counted', color: 0xb5674a, tag: 'store' }],
    inputs: [
      { key: 'commit', type: 'seg', label: 'Commit the offset', options: [['before', 'before processing (at most once)'], ['after', 'after processing (at least once)'], ['txn', 'in one transaction with the output (exactly once)']] },
      { key: 'idem', type: 'toggle', label: 'Sink ignores a payment_id it has already counted' }
    ],
    defaults: { commit: 'after', idem: false },
    stats: [['total', 'Revenue counted', 'should be ' + money(TRUTH_S)], ['dup', 'Counted twice'], ['lost', 'Lost']],
    headline: 'total',
    run(s, f) {
      let total = 0; const counted = new Set(); let dup = 0, lost = 0;
      const apply = (p, again) => {
        if (s.idem && counted.has(p.id)) { f.move(p.k, 'sink', p.id + ' is read again after the restart, but the sink has seen it: ignored.', 'ok'); return; }
        if (counted.has(p.id)) dup++;
        counted.add(p.id); total += p.cents;
        f.set('total', money(total));
        f.move(p.k, 'sink', (again ? 'Re-read after restart: ' : '') + p.id + ' adds ' + money(p.cents) + '.', counted.has(p.id) && again && !s.idem ? 'bad' : 'hit');
      };
      // first life: commits happen every 2 messages; crash during pay-4 (index 3)
      let committed = 0;
      for (let i = 0; i < 4; i++) {
        const p = PAY[i];
        if (s.commit === 'before' && i % 2 === 0) { committed = i + 2; f.go(p.k, 'Offset ' + committed + ' committed before processing ' + p.id + ' and the next one.', 'scan'); }
        if (i === 3) {
          f.go(p.k, 'Crash while processing ' + p.id + (s.commit === 'txn' ? ': the transaction is aborted, so neither the total nor the offset moved.' : '.'), 'bad');
          break;
        }
        apply(p, false);
        if ((s.commit === 'after' || s.commit === 'txn') && i % 2 === 1) { committed = i + 1; f.go(p.k, (s.commit === 'txn' ? 'Total and offset ' + committed + ' committed together.' : 'Offset ' + committed + ' committed after processing.'), 'scan'); }
      }
      if (s.commit === 'txn') { total = PAY.slice(0, committed).reduce((a, p) => a + p.cents, 0); counted.clear(); PAY.slice(0, committed).forEach(p => counted.add(p.id)); f.set('total', money(total)); }
      f.note('Restart: the consumer resumes from committed offset ' + committed + '.', 'p0');
      if (s.commit === 'before') PAY.slice(2, committed).forEach(p => { if (!counted.has(p.id)) { lost++; f.move(p.k, 'lost', p.id + ' was committed but never counted. Lost.', 'bad'); } });
      PAY.slice(committed).forEach(p => apply(p, counted.has(p.id)));
      f.set('dup', dup); f.set('lost', lost); f.set('totalNum', total);
      f.plan({ before: 'consumer.commit()   # first\nprocess(batch)      # crash here loses the batch', after: 'process(batch)\nconsumer.commit()   # crash before this re-reads the batch', txn: 'producer.begin_transaction()\nwrite output + send_offsets_to_transaction()\nproducer.commit_transaction()  # all or nothing' }[s.commit] + (s.idem ? '\n-- sink: INSERT ... ON CONFLICT (payment_id) DO NOTHING' : ''));
      f.bars([['Counted $', total / 100, 'dd-bar-now'], ['Truth $', TRUTH_S / 100, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.lost > 0, (s, r) => 'The offset was committed before the work was done, so after the crash ' + r.totals.lost + ' payment was skipped forever. At-most-once loses data.'],
      [(s, r) => r.totals.dup > 0, (s, r) => r.totals.dup + ' payment was counted twice: the consumer re-read messages after the last commit. At-least-once needs an idempotent sink.']
    ],
    missions: [
      { id: 'exact', text: 'Count <b>' + money(TRUTH_S) + '</b> through the crash', test: (s, r) => r.totals.totalNum === TRUTH_S && r.totals.dup === 0 },
      { id: 'idem', text: 'Get the right total with <b>at-least-once</b> delivery', test: (s, r) => s.commit === 'after' && r.totals.totalNum === TRUTH_S },
      { id: 'lose', text: 'See <b>at-most-once</b> lose a payment', test: (s, r) => r.totals.lost > 0 }
    ]
  });

  // ---------- 5. Stream joins and enrichment ----------
  const OJ = [{ id: 1, d: 2 }, { id: 2, d: 8 }, { id: 3, d: 14, upg: true }, { id: 4, d: 22 }, { id: 5, d: null }, { id: 6, d: 3 }];
  D.labs.push({
    id: 'streamjoin', kind: 'log', kicker: 'Stream joins', title: 'Join orders to payments that arrive later',
    brief: 'Orders and payments are two streams. A payment arrives up to <b>25 minutes</b> after its order; order 5 is never paid. The job emits each order as paid or unpaid, with the customer\'s tier <b>at the time of the order</b>. Order 3\'s customer upgraded to gold an hour later.',
    probeTag: 'Join',
    partitions: [{ k: 'po', name: 'orders stream' }, { k: 'pp', name: 'payments stream' }],
    messages: () => OJ.map(o => ({ k: 'o' + o.id, p: 0, label: 'order ' + o.id, fields: { order_id: o.id, placed: '12:00', tier_then: 'silver' }, color: 0xe9c9a4 }))
      .concat(OJ.filter(o => o.d != null).map(o => ({ k: 'y' + o.id, p: 1, label: 'payment for order ' + o.id, fields: { order_id: o.id, arrives: o.d + ' min after the order' }, color: 0x9fc2e0 }))),
    targets: [{ k: 'paid', name: 'Emitted: paid' }, { k: 'unpaid', name: 'Emitted: unpaid', color: 0xc98b5e }, { k: 'tier', name: 'customers (versioned)', color: 0x8c9aa8, tag: 'store' }],
    inputs: [
      { key: 'win', type: 'seg', label: 'Wait for a payment up to', options: [['5', '5 min'], ['15', '15 min'], ['30', '30 min']] },
      { key: 'asof', type: 'toggle', label: 'Look up the tier as of the order time, not the current tier' }
    ],
    defaults: { win: '5', asof: false },
    stats: [['paid', 'Emitted paid', '5 were paid'], ['wrongUnpaid', 'Paid but emitted unpaid'], ['wrongTier', 'Wrong tier'], ['stateMb', 'State held']],
    headline: 'wrongUnpaid',
    run(s, f) {
      const W = +s.win; let wrong = 0, paid = 0, wt = 0;
      OJ.forEach(o => {
        f.go('o' + o.id, 'Order ' + o.id + ' arrives; it is kept in state for ' + W + ' minutes, waiting for its payment.');
        if (o.upg) {
          if (s.asof) f.go('tier', 'Order 3: tier looked up as of 12:00: silver. Correct.', 'ok');
          else { wt++; f.go('tier', 'Order 3: current tier is gold (upgraded at 13:00), so the order is labelled gold. Wrong.', 'bad'); }
        }
        if (o.d != null && o.d <= W) { paid++; f.move('y' + o.id, 'paid', 'Payment for order ' + o.id + ' arrives after ' + o.d + ' min, inside the window: joined.', 'hit'); f.move('o' + o.id, 'paid', 'Order ' + o.id + ' emitted as paid.', 'hit'); }
        else {
          if (o.d != null) wrong++;
          f.move('o' + o.id, 'unpaid', 'After ' + W + ' minutes no payment: order ' + o.id + ' is emitted as unpaid' + (o.d != null ? ', but its payment comes at ' + o.d + ' min. Wrong.' : '. Correct: it was never paid.'), o.d != null ? 'bad' : 'hit');
          if (o.d != null) f.go('y' + o.id, 'The payment for order ' + o.id + ' arrives after its order left state: nothing to join with.', 'off');
        }
      });
      f.set('paid', paid); f.set('wrongUnpaid', wrong); f.set('wrongTier', wt); f.set('stateMb', W * 40 + ' MB');
      f.plan("SELECT o.order_id, p.paid_at IS NOT NULL AS paid, c.tier\nFROM orders o\nLEFT JOIN payments p ON p.order_id = o.order_id\n  AND p.ts BETWEEN o.ts AND o.ts + INTERVAL '" + W + "' MINUTE\nJOIN customers " + (s.asof ? 'FOR SYSTEM_TIME AS OF o.ts' : '/* current row */') + " c\n  ON c.id = o.customer_id");
      f.bars([['State MB', W * 40, 'dd-bar-now'], ['30-min state', 1200, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.wrongUnpaid > 0, (s, r) => r.totals.wrongUnpaid + ' paid orders were emitted as unpaid because their payment came after the join window. The window must cover how late payments really arrive.'],
      [(s, r) => r.totals.wrongTier > 0, 'Order 3 is labelled gold, but the customer was silver when they ordered. Joining to the current row rewrites history; join to the version valid at the event time.']
    ],
    missions: [
      { id: 'all', text: 'Emit <b>5 paid, 1 unpaid</b> with the right tiers', test: (s, r) => r.totals.paid === 5 && r.totals.wrongTier === 0 },
      { id: 'cost', text: 'See the <b>state</b> a wider window costs', test: s => s.win === '30' },
      { id: 'miss', text: 'See a paid order emitted as <b>unpaid</b>', test: (s, r) => r.totals.wrongUnpaid > 0 }
    ]
  });

  D.sql.push(
    { id: 'log', challenge: 'Count arrivals per source partition. Order by partition.', sql: 'SELECT part, COUNT(*) AS arrivals\nFROM events\nGROUP BY part\nORDER BY part;' },
    { id: 'groups', challenge: 'Consumer lag per partition is the newest offset minus the committed one. Model it with events: for each partition, return the highest seq and how many events it holds.', sql: 'SELECT part, MAX(seq) AS newest, COUNT(*) AS events\nFROM events\nGROUP BY part\nORDER BY part;' },
    { id: 'windows', challenge: 'Count events per 10-minute event-time window (event_min / 10). Order by window.', sql: 'SELECT event_min / 10 AS window_no, COUNT(*) AS arrivals\nFROM events\nGROUP BY event_min / 10\nORDER BY window_no;' },
    { id: 'state', challenge: 'Find event ids delivered more than once: the duplicates an idempotent sink must ignore.', sql: 'SELECT event_id, COUNT(*) AS deliveries\nFROM events\nGROUP BY event_id\nHAVING COUNT(*) > 1\nORDER BY event_id;' },
    { id: 'streamjoin', challenge: 'A temporal join: give each matched order the customer region valid on its day (start_day inclusive, end_day exclusive). Order by order id.', sql: 'SELECT o.id, h.region\nFROM orders o\nJOIN history h\n  ON h.customer_id = o.customer_id\n AND o.day_no >= h.start_day\n AND o.day_no < h.end_day\nORDER BY o.id;' }
  );
})();
