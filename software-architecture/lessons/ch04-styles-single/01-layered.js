window.LESSONS.push({
  id: 'layered',
  title: 'Layered Architecture',
  summary: 'The most common style: presentation, business and persistence layers stacked on each other. How requests flow through it, closed and open layers, and the sinkhole anti-pattern.',
  sections: [
    {
      heading: 'What an architecture style is',
      html: `
        <p>An <b>architecture style</b> is a named, well-known way of organising a whole system: its main parts, how they connect, and which quality attributes it tends to give you. Knowing the styles gives you a shared vocabulary ("it is a modular monolith with a plug-in core") and a head start on the trade-offs.</p>
        <p>This chapter covers styles that are usually deployed as <b>one unit</b> (one quantum, Lesson 3.5). Chapter 5 covers distributed styles such as microservices and event-driven architecture.</p>`
    },
    {
      heading: 'The layers',
      html: `
        <p>The <b>layered</b> (or n-tier) style splits a system by technical responsibility into horizontal layers. The classic four:</p>
        <ol>
          <li><b>Presentation</b>: screens, pages, API endpoints. Shows data and takes input.</li>
          <li><b>Business</b>: the rules. Prices, discounts, validation, workflows.</li>
          <li><b>Persistence</b>: code that reads and writes data (repositories, queries).</li>
          <li><b>Database</b>: where the data lives.</li>
        </ol>
        <p>A request comes in at the top and travels down, layer by layer, and the answer travels back up. Each layer only talks to the one directly below it. Send requests through the 3D layer cake below to watch it happen.</p>
        <p>Why it is so common: it matches how many teams are organised (front end, back end, database people), it is easy to understand, and most frameworks generate this structure for you.</p>`
    },
    {
      heading: 'Closed and open layers',
      html: `
        <p>A <b>closed</b> layer must not be skipped: a request from presentation must go through business before it reaches persistence. An <b>open</b> layer may be skipped.</p>
        <p>Closed layers give <b>layers of isolation</b>: you can change or replace one layer and only the layer directly above it notices. If the presentation layer talked straight to the persistence layer, a change to the database code could break the screens.</p>
        <p>Sometimes a layer is deliberately opened. A typical example is a <b>shared services</b> layer (logging, auditing, date helpers) placed below business: business code may use it, but the presentation layer does not have to pass through it to reach persistence. The rule should be written down, and checked by a fitness function (Lesson 2.5), so that "open" does not quietly spread.</p>`
    },
    {
      heading: 'The architecture sinkhole',
      html: `
        <p>The <b>architecture sinkhole</b> anti-pattern happens when requests pass through layers that do nothing but hand the request on. "Get customer by ID" goes from the controller to a business method that just calls the repository, which just calls the database.</p>
        <p>Some sinkhole requests are normal. A common rule of thumb (from Mark Richards) is the <b>80-20 rule</b>: if around 20% of requests are simple pass-throughs, that is fine. If 80% are, the layered style is probably the wrong choice, or some layers should be opened.</p>`
    },
    {
      heading: 'Strengths and weaknesses',
      html: `
        <table class="tbl">
          <tr><th>Good at</th><th>Weak at</th></tr>
          <tr><td>Simplicity and low cost: easy to start, understand and hire for</td><td>Feature changes: most features touch every layer (technical partitioning, Lesson 3.3)</td></tr>
          <tr><td>Separating technical concerns (screens vs rules vs data)</td><td>Deployability: one unit, so every change redeploys everything</td></tr>
          <tr><td>Small apps, prototypes, tight budgets</td><td>Scalability and fault tolerance: the whole app scales and fails together</td></tr>
        </table>
        <p>A layered architecture is a fine starting point for small systems. The danger is that, without care, it grows into a big ball of mud, because nothing in the style itself keeps business areas apart. The next lesson fixes exactly that.</p>`,
      tip: 'Layered and domain partitioning can be combined: split by domain first, then use layers inside each domain module.'
    }
  ],
  mistakes: [
    'Letting the presentation layer call the database directly "just this once", which breaks layer isolation.',
    'Accepting a system where most requests are sinkholes through empty layers.',
    'Expecting a layered monolith to scale one feature independently of the others.',
    'Opening layers without writing down and enforcing which ones are open.'
  ],
  recap: [
    'An architecture style is a named, well-known way to organise a whole system.',
    'Layered architecture splits by technical responsibility: presentation, business, persistence, database.',
    'Closed layers give isolation; open layers may be skipped and must be explicit.',
    'The sinkhole anti-pattern: requests that pass through layers doing nothing. Watch the 80-20 rule.',
    'Layered is simple and cheap, but feature changes touch every layer and everything deploys together.'
  ],
  exercises: [
    {
      id: 'ly-skip',
      kind: 'scenario',
      type: 'choice',
      title: 'What breaks if a layer is skipped?',
      instructions: '<p>To save time, a developer makes the order page call the persistence layer directly, skipping the closed business layer. A month later the team adds a rule in the business layer: "orders from blocked customers may not be shown". What happens?</p>',
      options: [
        { text: 'Nothing: the rule applies everywhere automatically.', why: 'The rule lives in the business layer, and the order page no longer goes through it.' },
        { text: 'The order page still shows orders from blocked customers, because it bypasses the business layer where the rule lives.', why: 'Yes. Skipping a closed layer means skipping its rules. This is why closed layers matter.' },
        { text: 'The database refuses the query.', why: 'The database knows nothing about business rules.' },
        { text: 'The app stops compiling.', why: 'Nothing forces it to fail; that is why fitness functions are useful here.' }
      ],
      answer: 1,
      hint: 'Where does the new rule live, and does the order page pass through it?'
    },
    {
      id: 'ly-sink',
      kind: 'estimate',
      title: 'Measure the sinkhole',
      instructions: '<p>You sample 400 requests in a layered app. 312 of them pass through the business layer without the business layer doing any work. What percentage are sinkhole requests?</p>',
      answer: 78,
      range: [77, 79],
      unit: '%',
      steps: '312 ÷ 400 = 0.78, so <b>78%</b>. That is far above the rough 20% guideline: most requests do not need the business layer, so either open some layers or reconsider the style.',
      hint: 'Sinkhole requests divided by all requests.'
    },
    {
      id: 'ly-sort',
      kind: 'scenario',
      type: 'sort',
      title: 'Which layer?',
      instructions: '<p>Put each piece of code in the layer where it belongs.</p>',
      buckets: ['Presentation', 'Business', 'Persistence'],
      items: [
        { text: 'The HTML page that lists a customer\'s orders', bucket: 'Presentation', why: 'It shows data.' },
        { text: 'The JSON endpoint POST /orders', bucket: 'Presentation', why: 'It takes input from outside.' },
        { text: 'The rule "free delivery over $50"', bucket: 'Business', why: 'A business rule.' },
        { text: 'Checking that a booking does not overlap another', bucket: 'Business', why: 'A business rule.' },
        { text: 'The SQL query that loads orders by customer', bucket: 'Persistence', why: 'Data access.' },
        { text: 'Mapping database rows to Order objects', bucket: 'Persistence', why: 'Data access.' }
      ],
      hint: 'Show and take input, decide, or store and load?'
    }
  ],
  quiz: [
    { q: 'What does a layered architecture split the system by?', options: ['Business domain', 'Technical responsibility (presentation, business, persistence)', 'Team location', 'Programming language'], answer: 1, explain: 'It is technical partitioning.' },
    { q: 'What does a closed layer mean?', options: ['It is finished', 'Requests must pass through it; it cannot be skipped', 'Nobody may change it', 'It is private to one team'], answer: 1, explain: 'Closed layers give layers of isolation.' },
    { q: 'What is the architecture sinkhole anti-pattern?', options: ['A memory leak', 'Requests passing through layers that do nothing but hand them on', 'A database that loses data', 'Too many layers being open'], answer: 1, explain: 'Some are fine; most is a sign of the wrong style.' },
    { q: 'Which quality is a strength of the layered style?', options: ['Independent deployment of features', 'Simplicity and low cost', 'Elastic scalability per feature', 'Fault isolation between features'], answer: 1, explain: 'It is easy to start and understand.' },
    { q: 'Why do feature changes in a layered app often touch many places?', options: ['Because each feature is spread across every layer', 'Because layers are open', 'Because of the database engine', 'They do not'], answer: 0, explain: 'Technical partitioning spreads business features across layers.' },
    { q: 'When is it acceptable to open a layer?', options: ['Whenever it is convenient', 'When it is a deliberate, written-down decision, ideally checked automatically', 'Never', 'Only on Fridays'], answer: 1, explain: 'Open layers must be explicit, or isolation erodes.' }
  ],
  project: {
    id: 'ly-project',
    kind: 'decision',
    title: 'Review a layered app',
    instructions: `<p>A council's parking-permit app is a classic layered system with four closed layers. You find that:</p>
      <ul>
        <li>About 70% of requests are look-ups that pass straight through the business layer.</li>
        <li>Three screens call the persistence layer directly, skipping business.</li>
        <li>A new "residents' discount" feature touched 23 files in all four layers.</li>
        <li>The app is small (two developers) and changes a few times a month.</li>
      </ul>
      <p>Write a short review: what is wrong, how serious it is, and what you would change.</p>`,
    prompts: [
      { label: 'Problems you see (name the anti-patterns)', rows: 3 },
      { label: 'How serious is each one for this team?', rows: 2 },
      { label: 'What you would change, and what you would leave alone', rows: 4 }
    ],
    checklist: [
      'Names the sinkhole anti-pattern and the 70% figure.',
      'Names the layer-skipping screens as a break of closed layers (rules can be bypassed).',
      'Explains that features touching all layers is normal for technical partitioning.',
      'Keeps the advice in proportion: a small, slow-changing app may not need a new style.',
      'Proposes a concrete fix, such as opening a read path deliberately or adding a fitness function.'
    ],
    model: `<p><b>Problems.</b> (1) A sinkhole: 70% of requests pass through business doing nothing. (2) Three screens break the closed-layer rule, so any business rule (permissions, discounts) can be bypassed. (3) Feature changes touch every layer, which is normal for technical partitioning.</p>
      <p><b>Seriousness.</b> The bypassing screens are the real risk: a security or correctness bug waiting to happen. The sinkhole costs some boilerplate but is not urgent. The spread-out features are annoying but tolerable for two developers and a few changes a month.</p>
      <p><b>Changes.</b> Route the three screens through the business layer, and add a fitness function that fails the build if presentation imports persistence. Deliberately open a read-only query path for simple look-ups, documented as a decision, to remove most of the sinkhole. Leave the overall style alone: a modular monolith would help if the team or change rate grows, but is not worth a rewrite now.</p>`,
    hint: 'Which problem could actually cause a wrong answer for a resident?'
  }
});
