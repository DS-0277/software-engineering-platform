(function () {
  var start = {
    nodes: [
      { id: 'c', type: 'client', x: 20, y: 160, label: 'Customers' },
      { id: 'app', type: 'service', x: 260, y: 160, label: 'Banking app server' },
      { id: 'db', type: 'db', x: 520, y: 160, label: 'Balances table' }
    ],
    edges: [{ from: 'c', to: 'app' }, { from: 'app', to: 'db' }]
  };
  var ref = {
    nodes: [
      { id: 'c', type: 'client', x: 20, y: 180, label: 'Customers' },
      { id: 'gw', type: 'gateway', x: 170, y: 180, label: 'Gateway (auth, limits)' },
      { id: 'idp', type: 'auth', x: 170, y: 40, label: 'Identity + strong auth' },
      { id: 'acct', type: 'service', x: 360, y: 80, label: 'Accounts', props: { replicas: 3 } },
      { id: 'pay', type: 'service', x: 360, y: 280, label: 'Payments', props: { replicas: 3 } },
      { id: 'ledger', type: 'db', x: 580, y: 180, label: 'Ledger (sync replicated)' },
      { id: 'out', type: 'stream', x: 760, y: 180, label: 'Outbox events' },
      { id: 'audit', type: 'objectstore', x: 920, y: 80, label: 'Immutable audit log' },
      { id: 'fraud', type: 'worker', x: 920, y: 280, label: 'Fraud + reporting', props: { replicas: 3 } },
      { id: 'ext', type: 'external', x: 580, y: 360, label: 'Payment networks' }
    ],
    edges: [{ from: 'c', to: 'gw' }, { from: 'gw', to: 'idp' }, { from: 'gw', to: 'acct' }, { from: 'gw', to: 'pay' }, { from: 'acct', to: 'ledger' }, { from: 'pay', to: 'ledger' }, { from: 'pay', to: 'ext' }, { from: 'ledger', to: 'out', mode: 'async' }, { from: 'out', to: 'audit', mode: 'async' }, { from: 'out', to: 'fraud', mode: 'async' }]
  };
  var simD = {
    nodes: [
      { id: 'c', type: 'client', x: 20, y: 160, label: 'Customers' },
      { id: 'gw', type: 'gateway', x: 200, y: 160 },
      { id: 'api', type: 'service', x: 380, y: 160, label: 'Payments API', props: { replicas: 4, cap: 100 } },
      { id: 'db', type: 'db', x: 580, y: 160, label: 'Ledger shards', props: { replicas: 1 } }
    ],
    edges: [{ from: 'c', to: 'gw' }, { from: 'gw', to: 'api' }, { from: 'api', to: 'db' }]
  };

  window.LESSONS.push({
    id: 'capstone-bank',
    title: 'Capstone: A Digital Banking Core',
    summary: 'Design the core of a digital bank: strong consistency where money moves, a double-entry ledger, strong authentication, an immutable audit trail, fraud checks, regulatory reporting and a disaster-recovery plan that loses no committed transaction.',
    sections: [
      {
        heading: 'The brief',
        html: `
          <p>A new digital bank with 5 M customers: accounts, cards, instant transfers between customers and to other banks, statements. Regulators require that no committed transaction is ever lost, every change is auditable for years, and the bank can keep running if a data centre is lost.</p>`
      },
      {
        heading: 'Requirements and estimates',
        html: `
          <ul>
            <li>5 M customers × 4 payments/day = 20 M/day ≈ 230/s average, <b>~600/s at peak</b> (payday, holidays).</li>
            <li>Balance and history reads: ~10× that, mostly from customer apps.</li>
            <li>Ledger entries: 2+ per payment → ~50 M rows/day; kept 10 years ≈ 180 billion rows: partitioned by account.</li>
            <li>RPO = 0 for committed transactions; RTO under 15 minutes.</li>
          </ul>`
      },
      {
        heading: 'Design walkthrough',
        html: '<p>Step through a transfer: strong authentication, an idempotent payment request, an atomic ledger write replicated synchronously, events through an outbox to audit, fraud and notifications, and a zone failure that loses nothing.</p>'
      },
      {
        heading: 'Failure drill',
        html: `
          <table class="tbl">
            <tr><th>Failure</th><th>Impact</th><th>Response</th></tr>
            <tr><td>Primary ledger node dies</td><td>Seconds of failed writes</td><td>Synchronous replica in another zone is promoted; no committed entry lost</td></tr>
            <tr><td>Region lost</td><td>Minutes of read-only mode</td><td>Warm standby region promoted per runbook (tested quarterly)</td></tr>
            <tr><td>Payment network timeout</td><td>Transfer "pending"</td><td>Idempotent retries; status queries; reconciliation</td></tr>
            <tr><td>Fraud service down</td><td>Risky payments</td><td>Fail closed above a limit, fail open below it</td></tr>
          </table>`
      },
      {
        heading: 'Decisions and evolution',
        html: `
          <ul>
            <li><b>ADR: one strongly consistent ledger store</b>, partitioned by account, with synchronous replication across zones; latency is accepted as the price.</li>
            <li><b>ADR: transactional outbox</b>: ledger entry and event written in the same transaction, so audit and notifications never miss or invent a payment.</li>
            <li><b>ADR: immutable audit log</b> in write-once storage, retained for the regulatory period.</li>
            <li><b>Evolve:</b> savings and loans products (new services reading the ledger), open banking APIs for third parties (consent, rate limits), multiple currencies.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Mutable balance columns instead of a ledger.',
      'Eventual consistency where money moves.',
      'Publishing events outside the database transaction.',
      'DR plans that are never tested.'
    ],
    recap: [
      'A double-entry ledger with strong consistency and synchronous replication.',
      'Idempotent payment requests; reconciliation with networks.',
      'Transactional outbox feeds audit, fraud and notifications.',
      'Strong authentication and an immutable audit trail.',
      'RPO 0, tested failover, read-only degradation.'
    ],
    exercises: [
      {
        id: 'bank-design',
        kind: 'design',
        title: 'Design the banking core',
        instructions: '<p>Replace the balances table: a <b>gateway</b> with an <b>identity provider</b>; separate <b>accounts</b> and <b>payments</b> services writing to a <b>ledger</b> database; ledger changes flow <b>asynchronously</b> through a <b>stream</b> (the outbox) to an <b>audit archive</b> (object storage) and <b>fraud workers</b>.</p>',
        palette: ['client', 'gateway', 'auth', 'service', 'db', 'stream', 'queue', 'objectstore', 'worker', 'external', 'cache'],
        starter: start,
        rubric: [
          { text: 'Customers → gateway → services', path: ['client', 'gateway', 'service'], why: 'One front door.' },
          { text: 'Gateway uses an identity provider', edge: ['gateway', 'auth'], why: 'Strong authentication.' },
          { text: 'At least two services', has: 'service', min: 2, why: 'Accounts and payments.' },
          { text: 'Services write to the ledger database', edge: ['service', 'db'], why: 'Money moves in one consistent store.' },
          { text: 'Ledger events go asynchronously to a stream', asyncEdge: ['db', ['stream', 'queue']], why: 'Transactional outbox.' },
          { text: 'An audit archive in object storage', edge: [['stream', 'queue'], 'objectstore'], why: 'Immutable audit trail.' }
        ],
        reference: ref,
        referenceNote: '<p>Money moves only through the ledger, inside a database transaction that also writes the outbox event. Audit, fraud, statements and notifications consume those events.</p>',
        hint: 'Ledger in the centre; everything else listens.'
      },
      {
        id: 'bank-sim',
        kind: 'sim',
        title: 'Payday peak',
        instructions: '<p>On payday <b>600 payments/s</b> arrive. Each payments API instance handles 100/s; each ledger shard about 400 writes/s. Choose instances and shards so p99 stays under 300 ms and errors under 0.1%, under $1,400/month.</p>',
        design: simD,
        controls: [
          { node: 'api', prop: 'replicas', label: 'Payments API instances', min: 2, max: 14, step: 1, start: 4 },
          { node: 'db', prop: 'replicas', label: 'Ledger shards', min: 1, max: 4, step: 1, start: 1 }
        ],
        load: { rps: 600, seconds: 20, seed: 27 },
        targets: { p99Max: 300, errorMax: 0.001, costMax: 1400 },
        solution: [9, 2],
        explain: '9 instances give 900/s (67% busy) and 2 ledger shards give 800 writes/s (75%), for about $1,290/month. One shard would be overloaded at 150%; 3 shards would blow the budget.',
        hint: 'Size both tiers: 600 ÷ 100 ÷ 0.7 and 600 ÷ 400.'
      },
      {
        id: 'bank-adr',
        kind: 'decision',
        title: 'ADR: consistency for the ledger',
        instructions: '<p>Write the decision record choosing the ledger\'s consistency and replication model.</p>',
        prompts: [
          { label: 'Context', rows: 2 },
          { label: 'Options', rows: 3 },
          { label: 'Decision and consequences', rows: 3 }
        ],
        checklist: [
          'Context: RPO 0, no double spends, regulators.',
          'Options: async replication, sync replication, consensus-based database.',
          'Consequences: write latency, zone placement, failover testing.'
        ],
        model: '<p><b>Decision:</b> a strongly consistent store with synchronous replication to a second zone (or a consensus-based database across three zones). Writes wait for two copies, adding a few milliseconds. Balance checks and debits happen in one transaction per account partition. <b>Consequences:</b> cross-account transfers are a small saga with compensations; failover is automatic within a region and tested quarterly across regions.</p>',
        hint: 'Correctness first, then latency.'
      }
    ],
    quiz: [
      { q: 'A bank\'s RPO for committed transactions should be…', options: ['Zero', 'One hour', 'One day', 'Whatever is cheapest'], answer: 0, explain: 'Never lose a committed payment.' },
      { q: 'A transactional outbox guarantees…', options: ['Events are published exactly for committed ledger changes', 'Faster reads', 'No need for a database', 'Encryption'], answer: 0, explain: 'Same transaction.' },
      { q: 'Synchronous replication costs…', options: ['Some write latency', 'Data loss', 'Availability of reads', 'Nothing'], answer: 0, explain: 'Wait for the second copy.' },
      { q: 'If the fraud service is down, large payments should…', options: ['Fail closed (be held)', 'Go through unchecked', 'Be deleted', 'Be duplicated'], answer: 0, explain: 'Risk-based degradation.' },
      { q: 'Audit logs belong in…', options: ['Write-once, immutable storage', 'A cache', 'Debug logs', 'The client app'], answer: 0, explain: 'Cannot be altered.' }
    ],
    project: {
      id: 'bank-project',
      kind: 'decision',
      title: 'Evolve it: open banking',
      instructions: '<p>Regulation requires the bank to let licensed third-party apps read balances and start payments with customer consent. Design the change.</p>',
      prompts: [
        { label: 'API and consent', rows: 3 },
        { label: 'Security and limits', rows: 3 },
        { label: 'Impact on the core', rows: 3 }
      ],
      checklist: [
        'Separate partner API gateway with OAuth-style consent.',
        'Per-partner rate limits, scopes and audit.',
        'Reads served from replicas/read models; payments through the same idempotent path.'
      ],
      model: '<ul><li><b>API:</b> a partner gateway; customers grant scoped, expiring consent; tokens bound to partner and customer.</li><li><b>Security:</b> mutual TLS for partners, per-partner quotas, every call in the audit log, anomaly detection on partner traffic.</li><li><b>Core:</b> balance reads from read models fed by the outbox; payments reuse the idempotent payments service; no partner touches the ledger directly.</li></ul>',
      hint: 'A new front door, the same core.'
    }
  });
})();
