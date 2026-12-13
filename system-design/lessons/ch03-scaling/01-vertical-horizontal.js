(function () {
  window.LESSONS.push({
    id: 'vertical-horizontal',
    title: 'Vertical vs Horizontal Scaling',
    summary: 'A bigger box or more boxes: how capacity and cost grow with each, where each one hits a wall, and how to count the servers you need.',
    sections: [
      {
        heading: 'Two cost curves',
        html: `
          <p>Chapter 1 introduced scaling up and scaling out. Here we look at the numbers behind the choice.</p>
          <ul>
            <li><b>Vertical:</b> the price of a machine grows <i>faster</i> than its capacity near the top of the range. The biggest machines cost a premium, and there is a largest size you can buy.</li>
            <li><b>Horizontal:</b> capacity grows in steps of one machine, and cost grows roughly in proportion. You pay a fixed extra for the load balancer and for the engineering to make the service stateless.</li>
          </ul>
          <p>Move the slider below to see where the two curves cross for an example workload.</p>`
      },
      {
        heading: 'Compare the curves',
        html: `<p>The chart compares one machine that grows in size with a pool of standard machines. The numbers are illustrative, but the shapes are typical.</p>`
      },
      {
        heading: 'Counting servers',
        html: `
          <p>The basic sizing formula:</p>
          <p style="text-align:center"><b>servers = peak requests per second ÷ (requests per second per server × target utilisation)</b>, rounded up, plus spares.</p>
          <p><b>Example:</b> 12,000 requests per second at peak; each server handles 800; target 60% busy. 12,000 ÷ (800 × 0.6) = 25 servers. Add <b>N+1</b> or <b>N+2</b> spares so that losing one or two servers (or a whole zone's share) still leaves enough capacity: with three zones, lose one zone and the remaining two must carry everything, so you need 25 × 3 ÷ 2 ≈ 38.</p>
          <p>Measure "requests per server" with a load test on real hardware, not a guess. It depends heavily on what each request does.</p>`
      },
      {
        heading: 'When each wins',
        html: `
          <table class="tbl">
            <tr><th>Situation</th><th>Usually better</th></tr>
            <tr><td>Small load, early product</td><td>Vertical: simplest</td></tr>
            <tr><td>A database primary that is hard to split</td><td>Vertical for as long as possible</td></tr>
            <tr><td>Stateless web and API tiers</td><td>Horizontal</td></tr>
            <tr><td>Need to survive a machine or zone failing</td><td>Horizontal (several machines in several zones)</td></tr>
            <tr><td>Spiky load</td><td>Horizontal with autoscaling</td></tr>
          </table>`,
        tip: 'Even when one machine could carry the load, run at least two: one machine is a single point of failure, and two let you deploy without downtime.'
      }
    ],
    mistakes: [
      'Sizing for average load instead of peak.',
      'Forgetting spare capacity for a failed server or zone.',
      'Guessing per-server capacity instead of load testing.',
      'Running a critical service on exactly one machine because it "fits".'
    ],
    recap: [
      'Vertical cost grows faster than capacity at the top and hits a ceiling.',
      'Horizontal cost grows in proportion, plus fixed overhead.',
      'servers = peak ÷ (per-server capacity × target utilisation), plus spares.',
      'Plan spares so a zone failure still leaves enough capacity.'
    ],
    exercises: [
      {
        id: 'vh-count',
        kind: 'estimate',
        title: 'How many servers?',
        instructions: '<p>An API peaks at 9,000 requests per second. A load test shows each server handles 600 per second. You keep servers at most 60% busy. How many servers before spares?</p>',
        answer: 25,
        range: [25, 25],
        unit: 'servers',
        steps: '600 × 0.6 = 360 per server. 9,000 ÷ 360 = <b>25 servers</b>.',
        hint: 'Usable capacity per server first.'
      },
      {
        id: 'vh-zones',
        kind: 'estimate',
        title: 'Survive a zone',
        instructions: '<p>The 25 servers from the last task are spread evenly across 3 availability zones. If one whole zone fails, the other two must carry all the traffic at the same 60% target. How many servers do you need in total?</p>',
        answer: 38,
        range: [37, 39],
        unit: 'servers',
        steps: 'Two zones must hold 25 servers\' worth: 12.5 each. With 3 zones of that size: 3 × 12.5 = 37.5 → <b>38 servers</b> (round up to 13 per zone: 39).',
        hint: 'Each surviving zone needs half of 25.'
      },
      {
        id: 'vh-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'Scale the database how?',
        instructions: '<p>A shop\'s database primary is at 80% CPU on a mid-sized machine. Writes grow 30% a year. Splitting the data across several databases would take months. What is the sensible next step?</p>',
        options: [
          { text: 'Split (shard) the data right away.', why: 'Months of risky work when a simpler option exists.' },
          { text: 'Move the primary to a bigger machine now, and plan read replicas and caching; revisit splitting when the biggest affordable machine comes into view.', why: 'Yes. Vertical scaling buys years cheaply for databases; use the time well.' },
          { text: 'Add more app servers.', why: 'They would send even more load to the database.' },
          { text: 'Do nothing until it reaches 100%.', why: 'Latency explodes before 100%.' }
        ],
        answer: 1,
        hint: 'Which option is cheap and fast?'
      }
    ],
    quiz: [
      { q: 'Near the top of the range, the price of bigger machines grows…', options: ['Slower than capacity', 'Faster than capacity', 'Not at all', 'Linearly always'], answer: 1, explain: 'Premium for the largest machines.' },
      { q: 'Why add spare servers (N+1)?', options: ['So a failure still leaves enough capacity', 'For decoration', 'To slow things down', 'Because of DNS'], answer: 0, explain: 'Plan for losing a machine or zone.' },
      { q: 'Which tier is easiest to scale horizontally?', options: ['Stateless web/API tier', 'A single database primary', 'A legacy mainframe', 'A file on one disk'], answer: 0, explain: 'Any copy can serve any request.' },
      { q: 'Per-server capacity should come from…', options: ['A load test', 'A guess', 'The logo', 'The vendor brochure only'], answer: 0, explain: 'It depends on what each request does.' },
      { q: 'Even if one machine fits the load, run two because…', options: ['One is a single point of failure and blocks zero-downtime deploys', 'Two is cheaper', 'Load balancers need exactly two', 'It is a law'], answer: 0, explain: 'Availability and deploys.' }
    ],
    project: {
      id: 'vh-project',
      kind: 'steps',
      title: 'Size a ticket API for launch',
      instructions: '<p>A ticket API expects 4 million users on launch day. Work through the sizing.</p>',
      steps: [
        {
          id: 'vh-proj-peak',
          kind: 'estimate',
          title: 'Peak traffic',
          instructions: '<p>In the first 10 minutes, 25% of the 4 million users arrive, each making 6 requests. What is the average requests per second during those 10 minutes?</p>',
          answer: 10000,
          range: [9500, 10500],
          unit: 'requests per second',
          steps: '4M × 25% = 1M users × 6 = 6M requests in 600 s = <b>10,000 per second</b>.',
          hint: 'Requests ÷ 600 seconds.'
        },
        {
          id: 'vh-proj-servers',
          kind: 'estimate',
          title: 'Servers with spares',
          instructions: '<p>Each server handles 500 requests per second; target 70% busy; spread across 2 zones so either zone alone can carry the peak. How many servers in total?</p>',
          answer: 58,
          range: [56, 60],
          unit: 'servers',
          steps: '500 × 0.7 = 350. 10,000 ÷ 350 ≈ 28.6 → 29 per zone so either zone alone copes. Two zones: <b>58 servers</b>.',
          hint: 'Each zone must carry everything alone.'
        }
      ]
    }
  });
})();
