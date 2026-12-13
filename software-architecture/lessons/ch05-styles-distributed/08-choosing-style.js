(function () {
  window.LESSONS.push({
    id: 'choosing-style',
    title: 'Choosing a Style',
    summary: 'Putting Chapters 4 and 5 together: compare all the styles on the characteristics that matter, walk a decision tree, and record the choice in an ADR. Most real systems mix styles.',
    sections: [
      {
        heading: 'Start from the drivers',
        html: `
          <p>No style is best. Each one is good at some characteristics and weak at others, so the choice starts from your <b>architecture drivers</b> (Chapter 2): the few qualities that matter most, the constraints (team, budget, deadlines, skills) and the domain.</p>
          <p>Useful questions, roughly in order:</p>
          <ol>
            <li><b>Do we need more than one quantum?</b> Do parts need different scalability, availability or release speeds? If not, stay with one deployment unit.</li>
            <li><b>How big and how many are the teams?</b> One or two teams rarely benefit from many services.</li>
            <li><b>How does the work flow?</b> Request/response, or reactions to events?</li>
            <li><b>What is the load shape?</b> Steady, growing, or wild spikes?</li>
            <li><b>How much can we spend</b>, in money and in operations skills?</li>
          </ol>`
      },
      {
        heading: 'All styles side by side',
        html: `
          <p>Ratings from 1 (weak) to 5 (strong), adapted from the style comparisons in <i>Fundamentals of Software Architecture</i> (Richards and Ford). They are typical, not laws.</p>
          <table class="tbl">
            <tr><th>Style</th><th>Simplicity</th><th>Cost</th><th>Scalability</th><th>Elasticity</th><th>Fault tolerance</th><th>Deployability</th></tr>
            <tr><td>Layered monolith</td><td>5</td><td>5</td><td>1</td><td>1</td><td>1</td><td>1</td></tr>
            <tr><td>Modular monolith</td><td>4</td><td>5</td><td>1</td><td>1</td><td>1</td><td>2</td></tr>
            <tr><td>Microkernel</td><td>4</td><td>5</td><td>1</td><td>1</td><td>1</td><td>3</td></tr>
            <tr><td>Service-based</td><td>3</td><td>4</td><td>3</td><td>2</td><td>4</td><td>4</td></tr>
            <tr><td>Event-driven</td><td>2</td><td>3</td><td>5</td><td>3</td><td>5</td><td>3</td></tr>
            <tr><td>Space-based</td><td>1</td><td>2</td><td>5</td><td>5</td><td>3</td><td>3</td></tr>
            <tr><td>Microservices</td><td>1</td><td>1</td><td>5</td><td>5</td><td>4</td><td>5</td></tr>
          </table>
          <p>Notice the pattern: the more distributed the style, the more it scales and the more it costs in simplicity and money. Serverless is a deployment choice that can sit under event-driven or service styles.</p>`
      },
      {
        heading: 'A decision tree',
        html: `
          <p>The tree below asks the key questions one at a time and suggests a starting style. Use it to get a first answer and to see why, then check it against your own drivers.</p>`
      },
      {
        heading: 'Hybrids are normal',
        html: `
          <p>Real systems combine styles:</p>
          <ul>
            <li>A <b>modular monolith</b> for the core, plus one <b>extracted service</b> for the part with different needs (search, payments).</li>
            <li><b>Microservices</b> that talk through <b>events</b> (event-driven microservices).</li>
            <li>A <b>layered</b> structure <i>inside</i> each service.</li>
            <li>A <b>space-based</b> component only for the flash-sale feature.</li>
            <li><b>Serverless</b> functions for background jobs around a service-based core.</li>
          </ul>
          <p>Choose a style per quantum, and say so explicitly in your ADRs.</p>`
      },
      {
        heading: 'Record it',
        html: `
          <p>A style choice is one of the most expensive decisions to undo, so it deserves an <b>ADR</b> (Chapter 1): the drivers, the styles you considered, why you chose this one, and what you gave up. Also write down the <b>signals that would make you revisit it</b> (team growth, a new load pattern), so the next architect knows when the decision has expired.</p>`,
        tip: 'Start as simple as your drivers allow. It is much easier to split a well-structured monolith later than to merge a tangle of services.'
      }
    ],
    mistakes: [
      'Choosing a style because it is popular or because a big company uses it.',
      'Ignoring team size and operations skills.',
      'Thinking one style must cover the whole system.',
      'Not recording why the style was chosen and when to revisit it.'
    ],
    recap: [
      'The style follows the drivers: qualities, constraints and domain.',
      'First question: do we need more than one quantum?',
      'More distribution = more scalability and deployability, less simplicity, more cost.',
      'Hybrids are normal: choose per quantum.',
      'Record the choice, the alternatives and the revisit signals in an ADR.'
    ],
    exercises: [
      {
        id: 'ch-match',
        kind: 'scenario',
        type: 'sort',
        title: 'Match the system to a starting style',
        instructions: '<p>Pick the most sensible starting style for each system.</p>',
        buckets: ['Modular monolith', 'Microkernel', 'Event-driven', 'Space-based', 'Microservices'],
        items: [
          { text: 'A 4-person team building a new booking app for gyms', bucket: 'Modular monolith', why: 'Small team, one quantum, unclear domain: keep it simple.' },
          { text: 'A tax tool where each country\'s rules are added as a separate package', bucket: 'Microkernel', why: 'A stable core with plug-ins per country.' },
          { text: 'A logistics platform where scans, location updates and alerts trigger many reactions', bucket: 'Event-driven', why: 'Lots of independent reactions to facts.' },
          { text: 'A concert ticket seller with 100× spikes at sale time', bucket: 'Space-based', why: 'Huge spikes; take the database off the busy path.' },
          { text: 'A bank\'s digital platform with 30 teams releasing independently', bucket: 'Microservices', why: 'Many teams that need independent deployment.' }
        ],
        hint: 'Look at the team size, the load shape and how the work flows.'
      },
      {
        id: 'ch-first',
        kind: 'scenario',
        type: 'choice',
        title: 'The first question',
        instructions: '<p>You are choosing a style for a new system. Which question should you answer first?</p>',
        options: [
          { text: 'Which programming language is fastest?', why: 'Language is not the style.' },
          { text: 'Do different parts need different characteristics, so we need more than one quantum?', why: 'Yes. That decides between monolithic and distributed styles.' },
          { text: 'Which cloud provider is cheapest?', why: 'Matters later, not first.' },
          { text: 'How many microservices should we have?', why: 'Assumes the answer.' }
        ],
        answer: 1,
        hint: 'Lesson 3.5 introduced the key idea.'
      }
    ],
    quiz: [
      { q: 'What should drive the choice of style?', options: ['Popularity', 'The architecture drivers: key qualities, constraints and domain', 'The newest framework', 'The CEO\'s preference'], answer: 1, explain: 'Always start from the drivers.' },
      { q: 'Which style is usually simplest and cheapest?', options: ['Microservices', 'Space-based', 'A monolith (layered or modular)', 'Event-driven'], answer: 2, explain: 'One deployment unit, no network between parts.' },
      { q: 'Which style is strongest for elasticity under sudden spikes?', options: ['Layered', 'Microkernel', 'Space-based', 'Service-based'], answer: 2, explain: 'Built for spikes.' },
      { q: 'What is true about real systems?', options: ['They use exactly one style', 'They often mix styles, chosen per quantum', 'They must be microservices', 'Styles do not matter'], answer: 1, explain: 'Hybrids are normal.' },
      { q: 'What should an ADR for a style choice include besides the decision?', options: ['Only the date', 'Drivers, alternatives, trade-offs and signals to revisit it', 'The source code', 'Team salaries'], answer: 1, explain: 'So the next architect knows why and when to revisit.' }
    ],
    project: {
      id: 'ch-project',
      kind: 'decision',
      title: 'ADR: the architecture style for a fintech start-up',
      instructions: `<p>A fintech start-up is building a savings app. Facts:</p>
        <ul>
          <li>8 engineers in 2 teams, strong in one language, one part-time operations engineer.</li>
          <li>Regulated: every money movement must be exact and auditable.</li>
          <li>Expected 20,000 users in year one, maybe 500,000 in year three.</li>
          <li>Interest is calculated nightly for all accounts; notifications and analytics are "nice to have" and may lag.</li>
          <li>The payments partner's API is sometimes slow.</li>
        </ul>
        <p>Write an ADR choosing the architecture style.</p>`,
      prompts: [
        { label: 'Context and drivers', rows: 3 },
        { label: 'Options considered', rows: 3 },
        { label: 'Decision', rows: 3 },
        { label: 'Consequences (good and bad)', rows: 3 },
        { label: 'When to revisit', rows: 2 }
      ],
      minWords: 120,
      checklist: [
        'Drivers named: correctness/auditability, small team with limited operations, moderate growth.',
        'Compares at least three styles (e.g. modular monolith, service-based, microservices).',
        'Chooses a modular monolith or service-based core with ACID transactions for money movement.',
        'Uses events/queues for notifications, analytics and the slow payments partner; nightly interest as a batch job.',
        'Names revisit signals: team growth, scaling hot spots, release contention.'
      ],
      model: `<p><b>Context:</b> correctness and auditability of money movement are the top drivers; then time to market and low operations cost (8 engineers, part-time ops); growth to 500k users is moderate and predictable.</p>
        <p><b>Options:</b> (1) modular monolith; (2) service-based with a shared database; (3) microservices with event-driven communication.</p>
        <p><b>Decision:</b> a modular monolith with modules Accounts, Ledger, Payments, Interest, Notifications, Reporting, each owning its tables, deployed as one unit on a managed platform. Money movements are ACID transactions in the Ledger module. Calls to the slow payments partner go through an outbox and a queue with retries and idempotency keys. Notifications and analytics react to domain events asynchronously. Nightly interest runs as a separate batch worker using the same codebase.</p>
        <p><b>Consequences:</b> simple operations, strong consistency and easy audits; one deployment unit means one release train and scaling the whole app together. Module boundaries are enforced in the build so services can be extracted later.</p>
        <p><b>Revisit when:</b> more than three teams contend for releases, one module (e.g. Payments) needs separate scaling or isolation for compliance, or load passes about 10× today.</p>`,
      hint: 'Money movement wants transactions in one place; the "may lag" parts can be events.'
    }
  });
})();
