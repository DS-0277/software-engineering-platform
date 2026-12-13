(function () {
  window.LESSONS.push({
    id: 'capacity-planning',
    title: 'Capacity Planning',
    summary: 'Knowing when you will run out before you do: forecasting demand, measuring each component\'s saturation point with load tests, keeping headroom, and planning lead times.',
    sections: [
      {
        heading: 'Demand against capacity',
        html: `
          <p>Capacity planning answers one question: <b>when will demand exceed what we can serve, and what do we do before then?</b> It needs three things:</p>
          <ol>
            <li><b>A forecast</b> of demand: past growth, seasonality (Black Friday, exam season, Monday mornings), and known events (a marketing launch, a new customer).</li>
            <li><b>The capacity</b> of each component: how much load it handles before latency or errors climb (its <b>saturation point</b>), measured, not guessed.</li>
            <li><b>Lead time:</b> how long it takes to add capacity. Autoscaling instances takes minutes; a bigger database, weeks; a new data centre, months.</li>
          </ol>`
      },
      {
        heading: 'Forecast when you run out',
        html: `
          <p>Use the planner below: set monthly growth, current peak and capacity, and the headroom you keep. It shows the month you cross the line and when you must start work given the lead time.</p>`
      },
      {
        heading: 'Load testing and headroom',
        html: `
          <ul>
            <li><b>Load tests</b> push realistic traffic (the right mix of endpoints, data sizes and user behaviour) until something gives. The first component to saturate is your real limit, often a database, a connection pool or a third-party API, not the servers you expected.</li>
            <li>Run them against a production-like environment, or carefully in production at quiet hours with synthetic accounts.</li>
            <li><b>Headroom:</b> do not plan to run at 100%. Latency climbs steeply as utilisation approaches 100% (queueing, Chapter 1). Many teams plan for peaks at 60-70% of measured capacity, plus room to lose a zone.</li>
          </ul>`,
        tip: 'Plan on the peak, not the average. The busiest five minutes of the year decide whether you have enough.'
      }
    ],
    mistakes: [
      'Planning on average traffic.',
      'Guessing component limits instead of load testing them.',
      'Ignoring lead time for things that cannot autoscale.',
      'Load tests with unrealistic traffic (one endpoint, tiny payloads).'
    ],
    recap: [
      'Forecast demand with growth, seasonality and events.',
      'Measure each component\'s saturation point with realistic load tests.',
      'Keep headroom: plan peaks at 60-70% of capacity.',
      'Start work earlier than the crossing date by the lead time.',
      'Plan on peaks.'
    ],
    exercises: [
      {
        id: 'cpl-months',
        kind: 'estimate',
        title: 'Months until you run out',
        instructions: '<p>Peak traffic is 4,000 requests/s and grows 10% per month. The system tops out at 8,000 requests/s and you want to stay under 70% of that. Roughly how many months until you cross the 70% line?</p>',
        answer: 3.5,
        range: [3, 4],
        unit: 'months',
        steps: '70% of 8,000 = 5,600. 4,000 × 1.1ⁿ = 5,600 → 1.1ⁿ = 1.4 → n = log(1.4)/log(1.1) ≈ <b>3.5 months</b>.',
        hint: 'Solve 1.1ⁿ = 5,600 / 4,000.'
      },
      {
        id: 'cpl-first',
        kind: 'scenario',
        type: 'choice',
        title: 'What saturates first?',
        instructions: '<p>A load test ramps traffic. At 3,000 req/s: web CPU 45%, database CPU 50%, p99 still fine. At 3,400 req/s p99 jumps from 200 ms to 4 s and errors appear, while web CPU is 52% and database CPU 57%. The web servers have a database connection pool of 20 each. What is the likely limit?</p>',
        options: [
          { text: 'Web server CPU.', why: 'Only 52%.' },
          { text: 'Database CPU.', why: 'Only 57%.' },
          { text: 'The connection pools: requests queue waiting for a database connection while CPUs are idle.', why: 'Yes. A pool limit saturates before CPUs.' },
          { text: 'The network.', why: 'No sign of it.' }
        ],
        answer: 2,
        hint: 'Latency jumps but CPUs are relaxed.'
      }
    ],
    quiz: [
      { q: 'Capacity plans should be based on…', options: ['Peak demand', 'Average demand', 'Minimum demand', 'Last year\'s average'], answer: 0, explain: 'Peaks decide.' },
      { q: 'Why keep headroom?', options: ['Latency rises steeply near 100% utilisation', 'Servers like it', 'It is cheaper', 'For logging'], answer: 0, explain: 'Queueing.' },
      { q: 'A load test should use…', options: ['A realistic mix of requests and data', 'One endpoint only', 'Tiny payloads', 'No database'], answer: 0, explain: 'Otherwise the limit found is wrong.' },
      { q: 'Lead time matters because…', options: ['Some capacity takes weeks or months to add', 'Everything autoscales instantly', 'It sets latency', 'It sets prices'], answer: 0, explain: 'Start early.' },
      { q: 'The first component to saturate is often…', options: ['A database, pool or third-party limit', 'Always the web CPU', 'The CDN', 'DNS'], answer: 0, explain: 'Measure, do not guess.' }
    ],
    project: {
      id: 'cpl-project',
      kind: 'decision',
      title: 'Prepare for Black Friday',
      instructions: '<p>Last Black Friday peaked at 5× normal traffic. This year marketing expects 8×. You have 10 weeks.</p>',
      prompts: [
        { label: 'Forecast and target capacity', rows: 2 },
        { label: 'Load test plan', rows: 3 },
        { label: 'What to scale, with lead times', rows: 3 }
      ],
      checklist: [
        'Target capacity above 8× with headroom.',
        'Realistic load tests finding the first bottleneck, repeated after fixes.',
        'Long-lead items (database size, third-party limits) started first.',
        'A fallback plan (degradation levels) if the forecast is wrong.'
      ],
      model: `<ul>
        <li><b>Target:</b> 8× normal at 65% utilisation → capacity for ~12×.</li>
        <li><b>Tests:</b> weekly load tests with the real endpoint mix from last year\'s logs; fix the first bottleneck, test again.</li>
        <li><b>Scale:</b> week 1: request higher limits from the payment provider and a larger database class (weeks of lead time); week 4: pre-warm caches and CDN; autoscaling limits raised; degradation plan from Chapter 7 rehearsed.</li>
      </ul>`,
      hint: 'Start with the things that take longest.'
    }
  });
})();
