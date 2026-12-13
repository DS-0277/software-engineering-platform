(function () {
  window.LESSONS.push({
    id: 'event-sourcing',
    title: 'Event Sourcing and CQRS',
    summary: 'Storing what happened instead of only the current state: events as the source of truth, rebuilding state and projections, separating write and read models (CQRS), and the real costs of both.',
    sections: [
      {
        heading: 'Store the story, not just the ending',
        html: `
          <p>A normal system stores current state: "balance = €70". <b>Event sourcing</b> stores every change as an immutable event: Opened, Deposited €100, Withdrew €50, Deposited €20. Current state is computed by replaying the events.</p>
          <p>Why bother?</p>
          <ul>
            <li><b>Full history and audit</b> for free: you can answer "what was the balance on 3 March?" and "who changed this?"</li>
            <li><b>New views from old data:</b> a new report can be built by replaying all events.</li>
            <li><b>Debugging:</b> replay events to reproduce exactly how a bad state arose.</li>
          </ul>
          <p>Replaying millions of events on every read would be slow, so systems save <b>snapshots</b> (state at event 10,000) and replay only what came after.</p>`
      },
      {
        heading: 'Rebuild state from events',
        html: `
          <p>Step through the scene: events appended to the store, the balance rebuilt from them, a read model catching up, and a brand-new projection built from history.</p>`
      },
      {
        heading: 'CQRS',
        html: `
          <p><b>Command Query Responsibility Segregation</b> splits the system into a <b>write model</b> (handles commands, enforces rules, records events or updates) and one or more <b>read models</b> (projections shaped for each screen or query). The read models are updated from the write side\'s events.</p>
          <ul>
            <li>Each side scales and is stored independently: writes in an event store or relational database; reads in a cache, a search index, a document store.</li>
            <li>Read models are <b>eventually consistent</b>: right after a command, the read model may not show it yet. The UI must cope (optimistic display, "processing" states).</li>
          </ul>
          <p>CQRS does not require event sourcing, and event sourcing does not require CQRS, but they are often used together.</p>`
      },
      {
        heading: 'The costs',
        html: `
          <ul>
            <li>Events are forever: changing their shape needs versioning and upcasting old events.</li>
            <li>Eventual consistency between write and read models leaks into the user experience.</li>
            <li>More moving parts: event store, projections, replays, snapshots.</li>
            <li>Deleting personal data (privacy law) from an immutable log needs special techniques (for example, encrypting per user and deleting the key).</li>
          </ul>`,
        tip: 'Use event sourcing for the parts of a system where history is the product: ledgers, audit trails, workflows. Most CRUD screens do not need it.'
      }
    ],
    mistakes: [
      'Event-sourcing the whole system when only one part needs history.',
      'Ignoring that read models lag behind commands.',
      'Changing event shapes without a versioning plan.',
      'Forgetting how to delete personal data from immutable events.'
    ],
    recap: [
      'Event sourcing stores every change; state is derived by replay.',
      'Snapshots keep replay fast.',
      'CQRS separates the write model from read models built for queries.',
      'Read models are eventually consistent.',
      'Both add complexity; use them where history or very different read shapes matter.'
    ],
    exercises: [
      {
        id: 'evs-balance',
        title: 'Rebuild a balance from events',
        instructions: '<p>Write <code>balanceAt(events, upTo)</code>. Each event is <code>{ seq, type, amount }</code> where type is <code>"deposit"</code> or <code>"withdraw"</code>. Replay events with <code>seq &lt;= upTo</code> in seq order (they may arrive unsorted) and return the balance.</p>',
        starter: `function balanceAt(events, upTo) {
  // your code here
}

const ev = [
  { seq: 2, type: 'withdraw', amount: 50 },
  { seq: 1, type: 'deposit', amount: 100 },
  { seq: 3, type: 'deposit', amount: 20 }
];
console.log(balanceAt(ev, 2)); // 50
console.log(balanceAt(ev, 3)); // 70`,
        solution: `function balanceAt(events, upTo) {
  return events
    .filter(e => e.seq <= upTo)
    .sort((a, b) => a.seq - b.seq)
    .reduce((bal, e) => e.type === 'deposit' ? bal + e.amount : bal - e.amount, 0);
}

const ev = [
  { seq: 2, type: 'withdraw', amount: 50 },
  { seq: 1, type: 'deposit', amount: 100 },
  { seq: 3, type: 'deposit', amount: 20 }
];
console.log(balanceAt(ev, 2)); // 50
console.log(balanceAt(ev, 3)); // 70`,
        tests: `
test('replays all', () => assertEqual(balanceAt([{ seq: 1, type: 'deposit', amount: 100 }, { seq: 2, type: 'withdraw', amount: 30 }], 2), 70));
test('stops at upTo', () => assertEqual(balanceAt([{ seq: 1, type: 'deposit', amount: 100 }, { seq: 2, type: 'withdraw', amount: 30 }], 1), 100));
test('unsorted input', () => assertEqual(balanceAt([{ seq: 3, type: 'deposit', amount: 5 }, { seq: 1, type: 'deposit', amount: 10 }, { seq: 2, type: 'withdraw', amount: 4 }], 3), 11));
test('no events', () => assertEqual(balanceAt([], 5), 0));
`,
        hint: 'Filter, sort by seq, then reduce.'
      },
      {
        id: 'evs-fit',
        kind: 'scenario',
        type: 'sort',
        title: 'Worth event sourcing?',
        instructions: '<p>Would event sourcing pay off here?</p>',
        buckets: ['Good fit', 'Probably not'],
        items: [
          { text: 'A bank account ledger', bucket: 'Good fit', why: 'History and audit are the product.' },
          { text: 'A company blog\'s posts', bucket: 'Probably not', why: 'Simple CRUD; a revision table is enough.' },
          { text: 'An insurance claim moving through many approval steps', bucket: 'Good fit', why: 'Workflow history matters.' },
          { text: 'User profile pictures', bucket: 'Probably not', why: 'Only the current one matters.' },
          { text: 'A shopping cart for analysing abandoned items', bucket: 'Good fit', why: 'Added/removed events are valuable for analytics.' }
        ],
        hint: 'Is the history valuable in itself?'
      }
    ],
    quiz: [
      { q: 'In event sourcing, current state is…', options: ['Derived by replaying events', 'Stored only in a cache', 'Lost after each change', 'Typed in by admins'], answer: 0, explain: 'Events are the source of truth.' },
      { q: 'Snapshots exist to…', options: ['Avoid replaying every event from the start', 'Delete events', 'Encrypt data', 'Replace events'], answer: 0, explain: 'Replay from the latest snapshot.' },
      { q: 'CQRS separates…', options: ['The write model from read models', 'Frontend from backend', 'Logs from metrics', 'DNS from CDN'], answer: 0, explain: 'Commands vs queries.' },
      { q: 'Right after a command, a CQRS read model may…', options: ['Not show the change yet', 'Show it before it happens', 'Crash', 'Delete it'], answer: 0, explain: 'Eventually consistent.' },
      { q: 'A real cost of event sourcing is…', options: ['Versioning event shapes forever', 'No audit trail', 'Faster reads always', 'No history'], answer: 0, explain: 'Events are immutable.' }
    ],
    project: {
      id: 'evs-project',
      kind: 'decision',
      title: 'Should the expense app use event sourcing?',
      instructions: '<p>A company expense app: employees submit expenses, managers approve or reject, finance pays. Auditors must see who did what and when. There is a dashboard of totals per team. Decide whether to use event sourcing and/or CQRS.</p>',
      prompts: [
        { label: 'Decision and reasons', rows: 3 },
        { label: 'Events (if any) and read models', rows: 3 },
        { label: 'Costs you accept and how you limit them', rows: 2 }
      ],
      checklist: [
        'Weighs audit and workflow history against complexity.',
        'Names concrete events if chosen.',
        'Dashboard served by a read model, eventually consistent.',
        'Addresses event versioning and personal data.'
      ],
      model: `<ul>
        <li><b>Decision:</b> event-source the expense claim lifecycle only (Submitted, Approved, Rejected, Paid); keep users and teams as normal tables.</li>
        <li><b>Read models:</b> "my expenses" list and per-team totals, updated from events within seconds; the UI shows a "processing" state after actions.</li>
        <li><b>Costs:</b> versioned event schemas; receipts stored in object storage by reference so events hold no personal files.</li>
      </ul>`,
      hint: 'Event-source the part that auditors care about.'
    }
  });
})();
