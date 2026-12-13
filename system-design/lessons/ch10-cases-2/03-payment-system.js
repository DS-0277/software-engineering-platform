(function () {
  var start = {
    nodes: [
      { id: 'shop', type: 'client', x: 20, y: 160, label: 'Checkout' },
      { id: 'pay', type: 'service', x: 240, y: 160, label: 'Payments API' },
      { id: 'psp', type: 'external', x: 480, y: 160, label: 'Card processor' }
    ],
    edges: [{ from: 'shop', to: 'pay' }, { from: 'pay', to: 'psp' }]
  };
  var ref = {
    nodes: [
      { id: 'shop', type: 'client', x: 20, y: 160, label: 'Checkout' },
      { id: 'pay', type: 'service', x: 200, y: 160, label: 'Payments API', props: { replicas: 3 } },
      { id: 'idem', type: 'db', x: 400, y: 40, label: 'Payment intents (idempotency keys)' },
      { id: 'ledger', type: 'db', x: 400, y: 280, label: 'Ledger (append-only)' },
      { id: 'psp', type: 'external', x: 620, y: 160, label: 'Card processor' },
      { id: 'evt', type: 'stream', x: 620, y: 300, label: 'Payment events' },
      { id: 'rec', type: 'worker', x: 800, y: 300, label: 'Reconciliation job' }
    ],
    edges: [{ from: 'shop', to: 'pay' }, { from: 'pay', to: 'idem' }, { from: 'pay', to: 'psp' }, { from: 'pay', to: 'ledger' }, { from: 'pay', to: 'evt', mode: 'async' }, { from: 'evt', to: 'rec', mode: 'async' }]
  };

  window.LESSONS.push({
    id: 'payment-system',
    title: 'Case Study: Payment System',
    summary: 'Design a payment service that never charges twice and never loses money: idempotency keys, a state machine per payment, a double-entry ledger, talking to unreliable processors, and daily reconciliation.',
    sections: [
      {
        heading: 'Requirements',
        html: `
          <p><b>Functional:</b> charge a customer for an order through an external card processor; refund; show payment status; pay out to sellers.</p>
          <p><b>Non-functional:</b> <b>correctness beats speed</b>: never double-charge, never lose a payment, every cent accounted for. Strong audit trail. A small part of the system touches card numbers, and that part has strict security rules (PCI scope), so keep it as small as possible.</p>
          <p>The volume is modest compared with a feed: 1,000 payments/s is a very big shop. The difficulty is in failure handling, not scale.</p>`
      },
      {
        heading: 'Idempotency and the state machine',
        html: `
          <p>The checkout creates a <b>payment intent</b> with a unique idempotency key (for example the order id). Every retry of "charge this order" carries the same key, so the payments service returns the existing result instead of charging again.</p>
          <p>Each payment moves through explicit states: <code>created → authorising → authorised → captured → settled</code> (or <code>failed</code>, <code>refunded</code>). The state is stored <i>before</i> calling the processor, so a crash in the middle leaves a record that says "we may have sent this". The processor also accepts an idempotency key, so asking again is safe.</p>
          <p>Step through the scene below, including a timeout where nobody knows if the card was charged.</p>`
      },
      {
        heading: 'The ledger',
        html: `
          <p>Balances are not numbers you update in place. A <b>double-entry ledger</b> records every movement as an immutable pair of entries that sum to zero: customer −$40, shop receivable +$40. A balance is the sum of entries. Nothing is ever edited; mistakes are fixed with new, compensating entries.</p>
          <table class="tbl">
            <tr><th>Entry</th><th>Account</th><th>Amount</th></tr>
            <tr><td>Order 81 captured</td><td>customer:anna</td><td>−40.00</td></tr>
            <tr><td>Order 81 captured</td><td>merchant:shop-7 (pending)</td><td>+40.00</td></tr>
            <tr><td>Fee</td><td>merchant:shop-7 (pending)</td><td>−1.20</td></tr>
            <tr><td>Fee</td><td>platform:fees</td><td>+1.20</td></tr>
          </table>`
      },
      {
        heading: 'Unreliable processors and reconciliation',
        html: `
          <ul>
            <li>Calls to the processor use timeouts and retries <b>with the same idempotency key</b>. If the outcome is unknown, mark the payment <i>pending</i> and ask the processor for its status, or wait for its webhook.</li>
            <li>Webhooks may arrive late, twice or out of order: handle them idempotently and only move the state machine forward.</li>
            <li>Every night, a <b>reconciliation job</b> compares your ledger with the processor's settlement files line by line. Any mismatch becomes a ticket. Reconciliation is how payment systems catch the bugs that every other mechanism missed.</li>
          </ul>`
      },
      {
        heading: 'Bottlenecks, failures and 10x',
        html: `
          <ul>
            <li><b>Processor outage</b>: route to a second processor where contracts allow; otherwise queue authorisations and tell the customer clearly.</li>
            <li><b>Database</b>: use a strongly consistent, synchronously replicated store for intents and the ledger; partition by merchant or account at scale.</li>
            <li><b>Security</b>: card numbers go straight from the browser to the processor or a separate vault; the rest of the system only sees tokens.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Retrying a charge without an idempotency key.',
      'Updating balances in place instead of appending ledger entries.',
      'Treating a timeout as a failure (the charge may have happened).',
      'No reconciliation with the processor.'
    ],
    recap: [
      'Idempotency keys make every retry safe.',
      'Store the state before calling out; move it forward only.',
      'A double-entry, append-only ledger is the source of truth.',
      'Unknown outcomes become pending and are resolved by status checks and webhooks.',
      'Reconcile daily; keep card data in a small isolated scope.'
    ],
    exercises: [
      {
        id: 'pay-design',
        kind: 'design',
        title: 'Design for correctness',
        instructions: '<p>Extend the starter: the payments service records <b>intents</b> (with idempotency keys) in a database before calling the processor, writes to an append-only <b>ledger</b> database, and publishes payment events <b>asynchronously</b> to a stream read by a <b>reconciliation worker</b>. Run at least two instances of the payments service.</p>',
        palette: ['client', 'lb', 'service', 'db', 'external', 'stream', 'queue', 'worker', 'cache'],
        starter: start,
        rubric: [
          { text: 'At least two databases (intents and ledger)', has: 'db', min: 2, why: 'Record intents and keep a ledger.' },
          { text: 'Payments service writes to a database', edge: ['service', 'db'], why: 'Store state before calling out.' },
          { text: 'Events are published asynchronously', asyncEdge: ['service', ['stream', 'queue']], why: 'Publish payment events.' },
          { text: 'A reconciliation worker reads the events', edge: [['stream', 'queue'], 'worker'], why: 'Compare with the processor.' },
          { text: 'Payments service has at least 2 instances', prop: { type: 'service', key: 'replicas', min: 2 }, why: 'Payments cannot have a single point of failure.' }
        ],
        reference: ref,
        referenceNote: '<p>The service writes the intent first, calls the processor with the same key on every retry, appends ledger entries, and publishes events that a nightly reconciliation job checks against the processor\'s settlement file.</p>',
        hint: 'Two databases, one stream, one worker, more instances.'
      },
      {
        id: 'pay-order',
        kind: 'scenario',
        type: 'order',
        title: 'A safe charge, step by step',
        instructions: '<p>Put the steps of a card charge in the right order.</p>',
        items: [
          'Checkout sends "charge order 81" with idempotency key order-81',
          'Payments service stores the intent as "authorising"',
          'Payments service calls the processor with the same key',
          'Processor answers "authorised"; state moves to "authorised"',
          'Ledger entries are appended and an event is published',
          'Nightly reconciliation matches the entry with the settlement file'
        ],
        hint: 'Record before you call; reconcile last.'
      }
    ],
    quiz: [
      { q: 'An idempotency key on a charge request means…', options: ['Retries return the first result instead of charging again', 'Charges are faster', 'The card is encrypted', 'No processor is needed'], answer: 0, explain: 'Same key, same outcome.' },
      { q: 'A processor call times out. The payment should become…', options: ['Pending, then resolved by a status check or webhook', 'Failed and retried with a new key', 'Captured', 'Deleted'], answer: 0, explain: 'The outcome is unknown.' },
      { q: 'In a double-entry ledger…', options: ['Every movement is a pair of entries that sum to zero', 'Balances are updated in place', 'Entries are edited to fix mistakes', 'Only credits are stored'], answer: 0, explain: 'Append-only and balanced.' },
      { q: 'Reconciliation compares…', options: ['Your ledger with the processor\'s settlement records', 'Two caches', 'Logs with metrics', 'Prices with costs'], answer: 0, explain: 'Catches what everything else missed.' },
      { q: 'To keep PCI scope small…', options: ['Card numbers go to the processor or a vault; the rest sees tokens', 'Store cards in every service', 'Log card numbers for audits', 'Email them'], answer: 0, explain: 'Shrink what touches card data.' }
    ],
    project: {
      id: 'pay-project',
      kind: 'decision',
      title: 'Seller payouts',
      instructions: '<p>Add weekly payouts: every seller is paid their balance by bank transfer, minus fees and refunds. Design it so a crash in the middle of a payout run cannot pay anyone twice or skip anyone.</p>',
      prompts: [
        { label: 'Computing what to pay', rows: 3 },
        { label: 'Running the payout safely', rows: 3 },
        { label: 'Checking it worked', rows: 3 }
      ],
      checklist: [
        'Balances computed from ledger entries up to a cut-off time.',
        'One payout record per seller per period with an idempotency key.',
        'Restartable run that skips completed payouts.',
        'Reconciliation with bank statements.'
      ],
      model: `<ul>
        <li><b>Compute:</b> at the cut-off, sum each seller's ledger entries; write a payout record (seller, period, amount) with key <code>seller-week</code>.</li>
        <li><b>Run:</b> a job processes records in state <i>ready</i>; it moves each to <i>sending</i>, calls the bank with the key, then to <i>sent</i>, and appends ledger entries. A restart picks up from the states.</li>
        <li><b>Check:</b> match bank statements against <i>sent</i> payouts; mismatches open tickets.</li>
      </ul>`,
      hint: 'The same tools: keys, states, ledger, reconciliation.'
    }
  });
})();
