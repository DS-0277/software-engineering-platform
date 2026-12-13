(function () {
  window.LESSONS.push({
    id: 'idempotency',
    title: 'Delivery Guarantees and Idempotency',
    summary: 'At-most-once, at-least-once and "exactly-once" delivery, why duplicates are normal, and how idempotency keys and deduplication make processing a message twice harmless.',
    sections: [
      {
        heading: 'Three guarantees',
        html: `
          <ul>
            <li><b>At-most-once:</b> mark the message done, then process it. If the worker crashes in between, the message is lost. Acceptable for metrics samples, never for payments.</li>
            <li><b>At-least-once:</b> process, then mark done. If the worker crashes in between, the message is redelivered and processed <b>again</b>. This is the usual default.</li>
            <li><b>Exactly-once:</b> what everyone wants. Networks cannot deliver it in general: an acknowledgement can always be lost. Systems that advertise it actually provide at-least-once delivery plus <b>deduplication</b> inside their own boundary.</li>
          </ul>
          <p>So the practical rule is: <b>expect duplicates, and make processing them harmless</b>. "Effectively once" = at-least-once delivery + idempotent processing.</p>`
      },
      {
        heading: 'Watch a duplicate charge',
        html: `
          <p>Step through the scene: a payment request times out, the client retries, and the customer is charged twice. Then the idempotency-key fix.</p>`
      },
      {
        heading: 'Making work idempotent',
        html: `
          <p>An operation is <b>idempotent</b> if doing it twice has the same effect as doing it once. "Set status to SHIPPED" is idempotent; "add €10 to balance" is not.</p>
          <ul>
            <li><b>Idempotency keys:</b> the client generates a unique key per logical operation and sends it with every retry. The server stores the key with the result; a repeat with the same key returns the stored result without doing the work again.</li>
            <li><b>Dedup tables:</b> consumers record processed message ids (in the same transaction as the effect) and skip ids they have seen.</li>
            <li><b>Natural idempotency:</b> design operations as "set to X" or "upsert by id" rather than "increment".</li>
            <li><b>Versions:</b> apply an update only if its version is newer than the stored one.</li>
          </ul>`,
        tip: 'Store the idempotency key and the effect in one transaction. If they are separate, a crash between them brings the duplicate back.'
      }
    ],
    mistakes: [
      'Believing a queue or platform gives exactly-once processing end to end.',
      'Retrying payment calls without an idempotency key.',
      'Storing "seen" message ids in a different database from the effect.',
      'Designing increments where a "set" would do.'
    ],
    recap: [
      'At-most-once may lose messages; at-least-once may duplicate them.',
      'True exactly-once delivery is not possible across a network; plan for duplicates.',
      'Idempotent operations can be repeated safely.',
      'Idempotency keys and dedup tables turn retries into no-ops.',
      'Record the key and the effect atomically.'
    ],
    exercises: [
      {
        id: 'idem-code',
        title: 'Code an idempotent charge',
        instructions: '<p>Write <code>makePayments()</code>. It returns <code>{ charge(key, amount), total() }</code>. <code>charge</code> adds <code>amount</code> to the total and returns a receipt string <code>"ok:" + key</code>, but if the same <code>key</code> was already charged, it must <b>not</b> charge again and must return the same receipt. <code>total()</code> returns the sum charged.</p>',
        starter: `function makePayments() {
  // your code here
}

const p = makePayments();
console.log(p.charge('k1', 60));
console.log(p.charge('k1', 60)); // a retry
console.log(p.total());`,
        solution: `function makePayments() {
  const done = new Map();
  let sum = 0;
  return {
    charge(key, amount) {
      if (done.has(key)) return done.get(key);
      sum += amount;
      const receipt = 'ok:' + key;
      done.set(key, receipt);
      return receipt;
    },
    total() { return sum; }
  };
}

const p = makePayments();
console.log(p.charge('k1', 60));
console.log(p.charge('k1', 60)); // a retry
console.log(p.total());`,
        tests: `
test('first charge works', () => { const p = makePayments(); assertEqual(p.charge('a', 10), 'ok:a'); assertEqual(p.total(), 10); });
test('a retry does not charge twice', () => { const p = makePayments(); p.charge('a', 10); assertEqual(p.charge('a', 10), 'ok:a'); assertEqual(p.total(), 10); });
test('different keys both charge', () => { const p = makePayments(); p.charge('a', 10); p.charge('b', 5); assertEqual(p.total(), 15); });
`,
        hint: 'Remember each key\'s receipt in a Map.'
      },
      {
        id: 'idem-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Safe to repeat?',
        instructions: '<p>Is each operation idempotent as written?</p>',
        buckets: ['Idempotent', 'Not idempotent'],
        items: [
          { text: 'Set order 81 status to SHIPPED', bucket: 'Idempotent', why: 'Twice = same result.' },
          { text: 'Add 1 to the post\'s like count', bucket: 'Not idempotent', why: 'Twice adds 2.' },
          { text: 'Upsert user 7 with name "Mei"', bucket: 'Idempotent', why: 'Same final state.' },
          { text: 'Send a welcome email', bucket: 'Not idempotent', why: 'Twice = two emails.' },
          { text: 'Delete file photo-91.jpg', bucket: 'Idempotent', why: 'Already gone the second time.' }
        ],
        hint: 'Does doing it twice change anything?'
      }
    ],
    quiz: [
      { q: 'At-least-once delivery means…', options: ['Messages may be processed more than once', 'Messages may be lost', 'Exactly once always', 'Never retried'], answer: 0, explain: 'Duplicates are possible.' },
      { q: 'An idempotency key lets a server…', options: ['Recognise a retry and return the stored result', 'Encrypt the request', 'Skip authentication', 'Speed up DNS'], answer: 0, explain: 'No double work.' },
      { q: 'Which is naturally idempotent?', options: ['Set balance to 100', 'Add 10 to balance', 'Send an SMS', 'Append a log line'], answer: 0, explain: 'A "set" can repeat safely.' },
      { q: 'Why can\'t networks guarantee exactly-once delivery?', options: ['An acknowledgement can always be lost, forcing a retry', 'Packets are too small', 'TLS forbids it', 'They can'], answer: 0, explain: 'The sender cannot know.' },
      { q: 'Dedup records should be written…', options: ['In the same transaction as the effect', 'In a separate cache', 'Only in logs', 'Never'], answer: 0, explain: 'Otherwise a crash between them leaks duplicates.' }
    ],
    project: {
      id: 'idem-project',
      kind: 'decision',
      title: 'Make a points system duplicate-proof',
      instructions: '<p>A loyalty service consumes "OrderPaid" events (at-least-once) and adds points: 1 point per euro. Customers have been seen getting double points.</p>',
      prompts: [
        { label: 'Why it happens', rows: 2 },
        { label: 'Your fix (data and logic)', rows: 4 },
        { label: 'How you would test it', rows: 2 }
      ],
      checklist: [
        'Identifies redelivery after a crash or timeout before the ack.',
        'Uses the event or order id as an idempotency key.',
        'Records the processed id and the points change in one transaction.',
        'Tests by delivering the same event twice.'
      ],
      model: `<ul>
        <li><b>Why:</b> a consumer adds points, then crashes or times out before acking; the event is redelivered.</li>
        <li><b>Fix:</b> a <code>points_ledger</code> table with a unique order id. In one transaction: insert the ledger row (fails if it exists) and update the balance. Duplicate events hit the unique constraint and are acked without effect.</li>
        <li><b>Test:</b> publish the same OrderPaid twice, and once with a crash injected before ack; the balance must change once.</li>
      </ul>`,
      hint: 'Use the order id, not a new random id.'
    }
  });
})();
