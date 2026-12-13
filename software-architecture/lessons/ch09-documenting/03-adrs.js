(function () {
  window.LESSONS.push({
    id: 'adrs',
    title: 'Architecture Decision Records',
    summary: 'Diagrams show what the system looks like; decision records explain why. A short record per important decision, kept in a log next to the code, saves teams from repeating old debates and old mistakes.',
    sections: [
      {
        heading: 'Why record decisions?',
        html: `
          <p>Two years from now someone will ask "why on earth do we use a message queue here?". If the answer lives only in the heads of people who have left, the team will either keep something it no longer needs or remove something that was protecting it. An <b>Architecture Decision Record (ADR)</b>, popularised by Michael Nygard, is a short document that captures one significant decision with its context and consequences.</p>
          <p>"Significant" means it affects structure, quality attributes, dependencies, interfaces or construction techniques, or is expensive to change. Choosing a database is significant; naming a variable is not.</p>`
      },
      {
        heading: 'The parts of an ADR',
        html: `
          <ul>
            <li><b>Title and number:</b> "ADR-007: Use a message queue for order notifications".</li>
            <li><b>Status:</b> proposed, accepted, deprecated or superseded (with a link to the replacement).</li>
            <li><b>Context:</b> the forces at play: requirements, constraints, the facts at the time. Written so a stranger can follow it.</li>
            <li><b>Options considered:</b> the realistic alternatives, each with pros and cons. "Do nothing" is often one.</li>
            <li><b>Decision:</b> what we will do, in active voice: "We will…".</li>
            <li><b>Consequences:</b> what becomes easier and what becomes harder, including the costs you are accepting.</li>
          </ul>
          <p>One to two pages. If it needs ten, it is a design doc (next lesson) with an ADR summarising its outcome.</p>`
      },
      {
        heading: 'Watch the log evolve',
        html: '<p>Step through four years of Lunchbox decisions. Old records are never edited or deleted: a new record supersedes them, and the log tells the whole story.</p>'
      },
      {
        heading: 'Immutable records, living log',
        html: `
          <ul>
            <li><b>Never rewrite an accepted ADR.</b> When the decision changes, write a new one and mark the old one "superseded by ADR-012". The history of why you changed your mind is valuable.</li>
            <li><b>Keep them with the code:</b> plain Markdown files in <code>docs/adr/</code>, numbered, reviewed in pull requests like code.</li>
            <li><b>Link them:</b> from the code ("see ADR-007"), from diagrams and from design docs.</li>
            <li><b>Write them at decision time.</b> Reconstructing context months later produces fiction.</li>
          </ul>`,
        tip: 'A good sign an ADR is needed: the team argued about it for more than an hour, or someone said "we will regret this".'
      },
      {
        heading: 'Common traps',
        html: `
          <ul>
            <li><b>Only the winner:</b> an ADR without the rejected options cannot answer "did you consider X?".</li>
            <li><b>Only the good news:</b> consequences that list no costs are adverts, not records.</li>
            <li><b>Too many:</b> an ADR for every library upgrade buries the important ones.</li>
            <li><b>Too few:</b> big decisions taken in chat and lost.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Editing an old ADR instead of superseding it.',
      'Listing only the chosen option, so nobody knows what was rejected and why.',
      'Consequences with no downsides.',
      'Writing ADRs months after the decision, from memory.',
      'Storing ADRs in a wiki nobody opens instead of next to the code.'
    ],
    recap: [
      'An ADR records one significant decision: context, options, decision, consequences, status.',
      'Accepted ADRs are immutable; change your mind with a new ADR that supersedes the old one.',
      'Keep them in the repository, numbered, reviewed like code.',
      'Record the rejected options and the costs you accept.'
    ],
    exercises: [
      {
        id: 'adr-order',
        kind: 'scenario',
        type: 'order',
        title: 'Put the sections in order',
        instructions: '<p>Arrange the parts of an ADR in the usual order.</p>',
        items: ['Title and number', 'Status', 'Context', 'Options considered', 'Decision', 'Consequences'],
        hint: 'Why before what; what before what it costs.'
      },
      {
        id: 'adr-active',
        title: 'Which decisions still stand?',
        instructions: `<p>A decision log is a list of records like <code>{ id: 'ADR-003', status: 'accepted', supersedes: 'ADR-001' }</code>. Write <code>activeDecisions(log)</code> that returns the ids of decisions that are <b>accepted</b> and have <b>not</b> been superseded by a later accepted record, in log order. A proposed record does not supersede anything yet.</p>`,
        starter: `function activeDecisions(log) {
  // your code here
}

console.log(activeDecisions([
  { id: 'ADR-001', status: 'accepted' },
  { id: 'ADR-002', status: 'accepted' },
  { id: 'ADR-003', status: 'accepted', supersedes: 'ADR-001' }
]));`,
        solution: `function activeDecisions(log) {
  const replaced = new Set(
    log.filter(r => r.status === 'accepted' && r.supersedes).map(r => r.supersedes)
  );
  return log.filter(r => r.status === 'accepted' && !replaced.has(r.id)).map(r => r.id);
}

console.log(activeDecisions([
  { id: 'ADR-001', status: 'accepted' },
  { id: 'ADR-002', status: 'accepted' },
  { id: 'ADR-003', status: 'accepted', supersedes: 'ADR-001' }
]));`,
        tests: `
          test('superseded records drop out', () => assertEqual(activeDecisions([{ id: 'A1', status: 'accepted' }, { id: 'A2', status: 'accepted', supersedes: 'A1' }]), ['A2']));
          test('proposed records do not supersede', () => assertEqual(activeDecisions([{ id: 'A1', status: 'accepted' }, { id: 'A2', status: 'proposed', supersedes: 'A1' }]), ['A1']));
          test('deprecated records are not active', () => assertEqual(activeDecisions([{ id: 'A1', status: 'deprecated' }, { id: 'A2', status: 'accepted' }]), ['A2']));
          test('keeps log order', () => assertEqual(activeDecisions([{ id: 'A1', status: 'accepted' }, { id: 'A2', status: 'accepted' }, { id: 'A3', status: 'accepted', supersedes: 'A9' }]), ['A1', 'A2', 'A3']));
        `,
        hint: 'First collect the ids that accepted records supersede, then filter.'
      },
      {
        id: 'adr-change',
        kind: 'scenario',
        type: 'choice',
        title: 'The decision changed',
        instructions: '<p>ADR-004 (accepted two years ago) chose a single PostgreSQL database for everything. You now need a search index for the menu. What do you do with the records?</p>',
        options: [
          { text: 'Edit ADR-004 to say "PostgreSQL plus a search index".', why: 'That rewrites history: nobody will know why or when it changed.' },
          { text: 'Write ADR-015 for the search index, explain what changed, and mark ADR-004 as partly superseded with a link.', why: 'Yes. The old record stays as it was; the new one explains the change.' },
          { text: 'Delete ADR-004; it is out of date.', why: 'The history is the valuable part.' },
          { text: 'Nothing; mention it in the chat channel.', why: 'Chat is where decisions go to be lost.' }
        ],
        answer: 1,
        hint: 'Records are immutable.'
      }
    ],
    quiz: [
      { q: 'What does an ADR mainly capture?', options: ['Code style', 'One significant decision, with its context and consequences', 'Meeting minutes', 'A full design'], answer: 1, explain: 'The why behind the what.' },
      { q: 'When a decision changes, you should…', options: ['Edit the old ADR', 'Write a new ADR that supersedes it, and link them', 'Delete the old ADR', 'Do nothing'], answer: 1, explain: 'Keep the history.' },
      { q: 'Why list rejected options?', options: ['To make it longer', 'So future readers know what was considered and why it lost', 'Lawyers require it', 'They will be built later'], answer: 1, explain: 'Saves repeating the debate.' },
      { q: 'Where should ADRs usually live?', options: ['In a private notebook', 'In the repository next to the code, reviewed in pull requests', 'In email', 'Nowhere, decisions are obvious'], answer: 1, explain: 'Versioned with the code.' },
      { q: 'Which is NOT a usual ADR status?', options: ['Proposed', 'Accepted', 'Superseded', 'Compiled'], answer: 3, explain: 'Plus deprecated.' }
    ],
    project: {
      id: 'adr-project',
      kind: 'decision',
      title: 'Write an ADR',
      instructions: `<p>Lunchbox sends order notifications (email and SMS) by calling the providers directly inside the checkout request. Last month the SMS provider was down for an hour and checkouts failed. The team wants a queue and a worker. Write ADR-007.</p>`,
      prompts: [
        { label: 'Title and status', rows: 1 },
        { label: 'Context', rows: 3 },
        { label: 'Options considered (with pros and cons)', rows: 4 },
        { label: 'Decision', rows: 2 },
        { label: 'Consequences (easier and harder)', rows: 4 }
      ],
      checklist: [
        'Context states the incident, the requirement (checkout must not depend on notifications) and constraints.',
        'At least three options, including "retry inline with a timeout" or "do nothing".',
        'The decision is active and specific: "We will…".',
        'Consequences include costs: a new queue to run, delayed notifications, duplicate handling, monitoring.',
        'Status is proposed or accepted, with a date.'
      ],
      model: `<p><b>ADR-007: Send notifications through a queue.</b> Status: accepted, 12 March.</p>
        <p><b>Context:</b> checkout calls the email and SMS providers synchronously. On 3 March the SMS provider was down for 61 minutes and 1,900 checkouts failed. Notifications are useful but not part of a successful order. Expected volume: 40,000 a day.</p>
        <p><b>Options:</b> (1) keep inline calls with a 1-second timeout and ignore failures: simple, but messages are lost; (2) a managed queue plus a notification worker: checkout never waits, retries are free, one more component; (3) an outbox table polled by a job: no new infrastructure, but adds load and lag to the orders database.</p>
        <p><b>Decision:</b> we will publish a NotificationRequested message to a managed queue after the order commits, using an outbox for reliability, and a worker will send and retry.</p>
        <p><b>Consequences:</b> checkout no longer fails or slows because of providers. Messages may arrive seconds late, may be sent twice (the worker de-duplicates by message id), and we must monitor queue depth and the dead-letter queue.</p>`,
      hint: 'Make sure the bad consequences are honest.'
    }
  });
})();
