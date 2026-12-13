window.LESSONS.push({
  id: 'tradeoffs',
  title: 'Trade-offs Between Attributes',
  summary: 'Why qualities pull against each other, the most common conflicts, how to analyse a trade-off step by step, and how to explain it to people who are not architects.',
  sections: [
    {
      heading: 'Qualities pull against each other',
      html: `
        <p>The first law says everything is a trade-off. Quality attributes are where you feel it most, because improving one often makes another worse:</p>
        <table class="tbl">
          <tr><th>Push up…</th><th>…and this tends to go down</th><th>Why</th></tr>
          <tr><td>Performance (with caching)</td><td>Data freshness, simplicity</td><td>Cached copies can be out of date, and invalidating them is tricky</td></tr>
          <tr><td>Security (encrypt everything, check everything)</td><td>Performance, usability</td><td>Every check and every encryption costs time; extra login steps annoy users</td></tr>
          <tr><td>Availability (many copies, many regions)</td><td>Cost, consistency, simplicity</td><td>Copies cost money and must be kept in sync</td></tr>
          <tr><td>Deployability and scalability (many small services)</td><td>Simplicity, performance, cost</td><td>Network calls are slow and can fail; more parts to run</td></tr>
          <tr><td>Strong consistency (everyone sees the same data at once)</td><td>Availability, latency</td><td>Copies must agree before answering, which takes time and fails if they cannot talk</td></tr>
          <tr><td>Flexibility (plug-ins, configuration)</td><td>Simplicity, testability</td><td>More possible combinations to understand and test</td></tr>
        </table>
        <p>None of these is a law of nature for every case, but they are common enough that you should check for them every time you push one quality up.</p>`
    },
    {
      heading: 'Feel the tension',
      html: `
        <p>In the board below, each slider is a design choice. Move them and watch the qualities on the radar chart react. Notice that there is no setting where everything is at the top: every shape is a compromise. The question is which shape fits <i>your</i> top characteristics.</p>`
    },
    {
      heading: 'Analysing a trade-off step by step',
      html: `
        <ol>
          <li><b>State the decision</b> as a question: "Should product pages be cached for 10 minutes?"</li>
          <li><b>List the options</b>, including "do nothing" and at least one middle way (cache for 30 seconds; cache only images).</li>
          <li><b>For each option, list what it gains and what it costs</b>, in terms of characteristics.</li>
          <li><b>Compare against your top characteristics.</b> If performance is in your top three and freshness is not, caching wins. If prices must always be exact (say, for a stock-trading app), it loses.</li>
          <li><b>Look for ways to soften the cost</b>: cache the page but load the price separately; invalidate the cache when the price changes.</li>
          <li><b>Decide and write it down</b>, including what you gave up.</li>
        </ol>`
    },
    {
      heading: 'Explaining trade-offs to non-architects',
      html: `
        <p>Business people rarely want to hear "consistency vs availability". Translate trade-offs into <b>business outcomes</b>:</p>
        <ul>
          <li>Instead of "eventual consistency": "After a customer changes their address, it can take up to 5 seconds before every screen shows the new one. In return, the shop keeps working even if one data centre goes down."</li>
          <li>Instead of "more replicas": "Spending another €2,000 a month cuts expected downtime from about 9 hours a year to about 1 hour. One hour of downtime on our busiest day costs us about €40,000."</li>
        </ul>
        <p>Give options with their costs and benefits, recommend one, and let the business make the call when the trade-off is really about business priorities. Your job is to make the trade-off visible and honest, not to hide it.</p>`
    },
    {
      heading: 'There is no best architecture',
      html: `
        <p>Because of trade-offs, there is no best architecture in general, only architectures that fit a situation better or worse. That is why later chapters always end each style with a <b>rating table</b> across characteristics, and why choosing a style starts with your top characteristics.</p>
        <p>Remember the least-worst idea from lesson 1: you are choosing which weaknesses to live with. Good architects choose them on purpose, write them down, and revisit them when the situation changes.</p>`,
      tip: 'When someone presents an option with only benefits, ask: "What does it cost, and who pays?" There is always an answer.'
    }
  ],
  mistakes: [
    'Pushing one quality to the maximum without checking what it pulls down.',
    'Presenting options with only benefits.',
    'Explaining trade-offs in architecture jargon to business people instead of business outcomes.',
    'Forgetting the middle options between "do it" and "do nothing".'
  ],
  recap: [
    'Improving one quality often worsens another: caching vs freshness, security vs speed, availability vs cost and consistency.',
    'Analyse a trade-off: question, options (with middle ways), gains and costs, compare with top characteristics, soften, decide and record.',
    'Explain trade-offs in business outcomes and money.',
    'There is no best architecture, only better fits for a situation.'
  ],
  exercises: [
    {
      id: 'to-pay',
      kind: 'scenario',
      type: 'sort',
      title: 'What do you gain, what do you pay?',
      instructions: '<p>The team decides to <b>cache product pages for 10 minutes</b>. Sort each effect.</p>',
      buckets: ['We gain', 'We pay'],
      items: [
        { text: 'Pages load much faster for most visitors', bucket: 'We gain', why: 'Cached pages skip the slow work.' },
        { text: 'The database gets far fewer requests', bucket: 'We gain', why: 'Most requests are answered from the cache.' },
        { text: 'The site copes better with sudden traffic spikes', bucket: 'We gain', why: 'Spikes mostly hit the cache.' },
        { text: 'A price change can take up to 10 minutes to appear', bucket: 'We pay', why: 'Cached copies are stale until they expire.' },
        { text: 'One more system to run and monitor', bucket: 'We pay', why: 'Caches have their own operations work.' },
        { text: 'Bugs where some users see old data are harder to track down', bucket: 'We pay', why: 'Stale data issues are notoriously tricky.' }
      ],
      hint: 'Speed and load on one side; freshness and complexity on the other.'
    },
    {
      id: 'to-consistency',
      kind: 'scenario',
      type: 'choice',
      title: 'Which trade-off fits?',
      instructions: '<p>A social app shows how many "likes" a post has. The team can either make every user see the exact same count at every moment (copies must agree first), or let counts be a few seconds out of date on some screens. Which choice fits best, and why?</p>',
      options: [
        { text: 'Exact count everywhere: likes are critical data.', why: 'Users do not notice if a like count is a few seconds behind, but they do notice a slow or failing app.' },
        { text: 'Allow counts to be a few seconds behind, in return for speed and staying up during problems.', why: 'Yes: freshness of like counts is not critical, while speed and availability are.' },
        { text: 'Remove the like count.', why: 'That avoids the trade-off by dropping a feature people want.' },
        { text: 'It makes no difference.', why: 'It makes a big difference to latency and availability under load.' }
      ],
      answer: 1,
      hint: 'What would users notice more: a slightly old count, or a slow app?'
    }
  ],
  quiz: [
    { q: 'Caching mostly trades…', options: ['Speed for freshness', 'Security for usability', 'Cost for nothing', 'Testability for portability'], answer: 0, explain: 'Faster responses, but data can be stale.' },
    { q: 'Many small services usually improve deployability but cost…', options: ['Nothing', 'Simplicity, some performance, and running cost', 'Only disk space', 'Security automatically'], answer: 1, explain: 'Network calls, more moving parts, more operations.' },
    { q: 'What is a good first step in analysing a trade-off?', options: ['Pick the newest technology', 'State the decision as a clear question', 'Ask a vendor', 'Choose the most expensive option'], answer: 1, explain: 'A clear question makes the options and their costs comparable.' },
    { q: 'How should you explain a trade-off to a business owner?', options: ['In architecture terms such as PACELC', 'In business outcomes: time, money, customer experience', 'Avoid mentioning costs', 'Only show the recommended option'], answer: 1, explain: 'Translate into outcomes they can weigh.' },
    { q: 'Why include middle options?', options: ['To confuse people', 'They often keep most of the gain for a fraction of the cost', 'They are always the best', 'Rules require three options'], answer: 1, explain: 'E.g. cache for 30 seconds instead of 10 minutes.' },
    { q: 'Which statement is true?', options: ['There is one best architecture for all systems', 'There are only better or worse fits for a situation', 'Trade-offs only exist in big systems', 'Good architects avoid all trade-offs'], answer: 1, explain: 'Fit depends on the top characteristics and constraints.' }
  ],
  project: {
    id: 'to-project',
    kind: 'decision',
    title: 'Present a trade-off to the business',
    instructions: '<p>An online pharmacy runs in one data centre. An outage last year lasted 6 hours. Running a second, standby copy in another region would cost about €3,000 per month and add some complexity (data must be copied across). The business says one hour of downtime costs about €8,000 in lost orders and support calls.</p><p>Write a short note for the managing director: the options, what each gains and costs in business terms, and your recommendation.</p>',
    prompts: [
      { label: 'Option A: stay with one data centre — gains and costs', rows: 3 },
      { label: 'Option B: add a standby region — gains and costs', rows: 3 },
      { label: 'A middle option', rows: 2 },
      { label: 'Your recommendation, in business terms', rows: 3 }
    ],
    checklist: [
      'I used money and customer impact, not only technical words.',
      'Each option has a gain and a cost.',
      'I included a middle option.',
      'My recommendation compares the yearly cost with the expected cost of downtime.'
    ],
    model: `<p><b>A. One data centre.</b> Gains: no extra cost, simplest to run. Costs: if last year was typical (about 6 hours down), that is about 6 × €8,000 = €48,000 a year in lost orders, plus reputation damage for a pharmacy people rely on.</p>
      <p><b>B. Standby region.</b> Gains: a regional outage would be cut to roughly the time it takes to switch over (say under an hour), saving most of that €48,000 and protecting trust. Costs: €36,000 a year plus some extra work to copy data and practise switching over.</p>
      <p><b>Middle option.</b> Keep regular backups in another region and a tested plan to rebuild there within about 4 hours. Much cheaper (a few hundred euros a month), but slower to recover.</p>
      <p><b>Recommendation.</b> Option B: it costs about €36,000 a year and is expected to save most of a €48,000 yearly loss, and a pharmacy being unavailable can affect patients. We should review this in a year with real outage data.</p>`,
    hint: 'Turn hours of downtime into money using the business\'s own number.'
  }
});
