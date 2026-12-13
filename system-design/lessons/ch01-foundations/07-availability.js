(function () {
  window.LESSONS.push({
    id: 'availability',
    title: 'Availability and Reliability',
    summary: 'Nines and downtime, MTBF and MTTR, parts in series and in parallel, and SLIs, SLOs, SLAs and error budgets: how availability is measured, promised and spent.',
    sections: [
      {
        heading: 'Nines in minutes',
        html: `
          <p>Availability is the share of time a system does its job. It is quoted in "nines", and each extra nine cuts the allowed downtime by ten. Drag the slider to feel the difference: 99.9% allows almost 9 hours of downtime a year, 99.99% allows under an hour, and 99.999% allows about 5 minutes. That last one is less time than it takes to notice a problem and open a laptop: only automation can achieve it.</p>`
      },
      {
        heading: 'MTBF and MTTR',
        html: `
          <p>Two numbers describe how a part fails:</p>
          <ul>
            <li><b>MTBF</b>, mean time between failures: how long it usually runs before breaking.</li>
            <li><b>MTTR</b>, mean time to repair (or recover): how long it is down each time.</li>
          </ul>
          <p>Availability ≈ MTBF ÷ (MTBF + MTTR). A server that fails once every 1,000 hours and takes 1 hour to replace is about 99.9% available. Make recovery take 6 minutes instead, with an automatic failover, and it is about 99.99%.</p>
          <p>That is the key insight: <b>you get more nines from fast recovery than from never failing</b>. Health checks, automatic failover, quick rollbacks and spare capacity all shrink MTTR.</p>`
      },
      {
        heading: 'Series and parallel',
        html: `
          <p>The Software Architecture course gave the two rules; the calculator below lets you build chains and see them at work.</p>
          <ul>
            <li><b>In series</b> (the request needs every part): multiply. Four parts at 99.9% give 0.999<sup>4</sup> ≈ 99.6%.</li>
            <li><b>In parallel</b> (any one copy is enough): the group fails only when all copies fail. Two copies at 99% give 1 − 0.01<sup>2</sup> = 99.99%.</li>
          </ul>
          <p>The parallel rule assumes copies fail <b>independently</b>. Two servers in the same rack, on the same power supply, running the same buggy release, may fail together. That is why replicas are spread across racks, zones and regions (Chapter 7).</p>`
      },
      {
        heading: 'SLI, SLO, SLA and error budgets',
        html: `
          <ul>
            <li><b>SLI</b> (service level indicator): what you measure. "The share of checkout requests that succeed in under 1 second."</li>
            <li><b>SLO</b> (service level objective): your internal target for it. "99.9% over 30 days."</li>
            <li><b>SLA</b> (service level agreement): a promise to customers, with consequences such as refunds. It is set looser than the SLO, so you have warning before you break it.</li>
          </ul>
          <p>The <b>error budget</b> is what the SLO allows you to fail: 0.1% of requests, or about 43 minutes in a 30-day month at 99.9%. While budget remains, the team ships features and takes risks. When it is spent, the team slows down and works on reliability. It turns "how reliable should we be?" from an argument into a number.</p>`,
        tip: 'Measure availability from the user\'s side (successful requests), not from the server\'s side ("the process was running"). A running server that returns errors is not available.'
      },
      {
        heading: 'Reliability is more than uptime',
        html: `
          <p>A system can be "up" and still wrong: losing 1 in 1,000 orders, showing stale prices, charging twice. <b>Reliability</b> means doing the right thing, over time, including when parts fail. <b>Durability</b> means data, once accepted, is not lost. Chapters 5 to 7 are mostly about these.</p>`
      }
    ],
    mistakes: [
      'Promising 100% availability. Every nine costs far more than the last.',
      'Counting copies in the same rack or zone as independent.',
      'Measuring "server running" instead of "requests succeeding".',
      'Setting the SLA equal to the SLO, leaving no warning margin.'
    ],
    recap: [
      'Each extra nine allows ten times less downtime.',
      'Availability ≈ MTBF ÷ (MTBF + MTTR); faster recovery buys nines cheaply.',
      'Series: multiply. Parallel: 1 − (failure chances multiplied), if failures are independent.',
      'SLI is measured, SLO is the target, SLA is the promise; the error budget is what the SLO lets you spend.'
    ],
    exercises: [
      {
        id: 'av-chain',
        kind: 'estimate',
        title: 'A four-service chain',
        instructions: '<p>A request passes an API gateway (99.99%), an order service (99.9%), a payment service (99.9%) and a database (99.95%), in series. What is the availability of the chain, in percent?</p>',
        answer: 99.74,
        range: [99.7, 99.78],
        unit: '%',
        steps: '0.9999 × 0.999 × 0.999 × 0.9995 ≈ 0.99740 → <b>99.74%</b>, about 23 hours of downtime a year. The two 99.9% services cost the most.',
        hint: 'Multiply all four as decimals.'
      },
      {
        id: 'av-mttr',
        kind: 'estimate',
        title: 'Faster recovery',
        instructions: '<p>A database fails about once every 2,000 hours. Manual recovery takes 2 hours. Automatic failover would take 3 minutes (0.05 hours). What is the availability with automatic failover, in percent?</p>',
        answer: 99.9975,
        range: [99.996, 99.999],
        unit: '%',
        steps: 'MTBF ÷ (MTBF + MTTR) = 2,000 ÷ 2,000.05 ≈ <b>99.9975%</b>. With manual recovery it was 2,000 ÷ 2,002 ≈ 99.90%. Same failures, 40× less downtime.',
        hint: 'Availability = MTBF ÷ (MTBF + MTTR).'
      },
      {
        id: 'av-budget',
        kind: 'scenario',
        type: 'choice',
        title: 'Spend the budget',
        instructions: '<p>Your checkout SLO is 99.9% per 30 days. On day 12 you have already used 40 of your 43 minutes of error budget. A big feature is ready to ship tomorrow. What does the error-budget policy suggest?</p>',
        options: [
          { text: 'Ship it: features always come first.', why: 'With 3 minutes left, one bad deploy breaks the SLO.' },
          { text: 'Slow down: hold risky releases and spend the time on the causes of the recent downtime.', why: 'Yes. The budget is nearly spent, so the team focuses on reliability until it recovers.' },
          { text: 'Change the SLO to 99%.', why: 'Moving the target to fit the outcome defeats its purpose.' },
          { text: 'Turn off monitoring.', why: 'Not measuring does not make users happier.' }
        ],
        answer: 1,
        hint: 'What is the budget for?'
      }
    ],
    quiz: [
      { q: 'About how much downtime per year does 99.99% allow?', options: ['5 minutes', '53 minutes', '8.8 hours', '3.7 days'], answer: 1, explain: '0.01% of 525,960 minutes ≈ 53.' },
      { q: 'Which improves availability most cheaply for many systems?', options: ['Never failing', 'Recovering faster (smaller MTTR)', 'Longer release cycles', 'Bigger logos'], answer: 1, explain: 'Automated failover shrinks downtime per failure.' },
      { q: 'Two independent copies at 99.9% in parallel give about…', options: ['99.9%', '99.8%', '99.9999%', '50%'], answer: 2, explain: '1 − 0.001² = 0.999999.' },
      { q: 'The SLO is…', options: ['A legal promise with refunds', 'The internal target for an indicator', 'The raw measurement', 'A server name'], answer: 1, explain: 'SLI measured, SLO target, SLA promise.' },
      { q: 'Why can parallel copies fail together?', options: ['They never can', 'Shared rack, power, zone or the same bad release', 'Because of the CDN', 'Because users are fast'], answer: 1, explain: 'Independence must be designed in.' }
    ],
    project: {
      id: 'av-project',
      kind: 'steps',
      title: 'An availability plan for a booking API',
      instructions: '<p>A booking API needs 99.95% availability. Its request path is: load balancer (99.99%), API service, database. Work through the steps.</p>',
      steps: [
        {
          id: 'av-proj-single',
          kind: 'estimate',
          title: 'One of everything',
          instructions: '<p>With one API server (99.5%) and one database (99.9%), what is the availability of the path, in percent?</p>',
          answer: 99.39,
          range: [99.35, 99.43],
          unit: '%',
          steps: '0.9999 × 0.995 × 0.999 ≈ <b>99.39%</b>: far below the 99.95% target.',
          hint: 'Multiply the three.'
        },
        {
          id: 'av-proj-pair',
          kind: 'estimate',
          title: 'Three API replicas',
          instructions: '<p>Run three independent API replicas (99.5% each) and give the database automatic failover, raising it to 99.99%. What is the path availability now, in percent?</p>',
          answer: 99.98,
          range: [99.97, 99.99],
          unit: '%',
          steps: 'API group: 1 − 0.005³ ≈ 0.99999988. Path: 0.9999 × 0.99999988 × 0.9999 ≈ <b>99.98%</b>. Target met, with margin.',
          hint: 'Parallel group first, then multiply the series.'
        }
      ]
    }
  });
})();
