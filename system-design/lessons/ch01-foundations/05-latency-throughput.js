(function () {
  function api(replicas) {
    return {
      nodes: [
        { id: 'users', type: 'client', x: 30, y: 140 },
        { id: 'lb', type: 'lb', x: 230, y: 140 },
        { id: 'api', type: 'service', x: 440, y: 140, label: 'Search API', props: { replicas: replicas } },
        { id: 'cache', type: 'cache', x: 660, y: 140, label: 'Results cache', props: { hitRate: 0.9 } }
      ],
      edges: [{ from: 'users', to: 'lb' }, { from: 'lb', to: 'api' }, { from: 'api', to: 'cache' }]
    };
  }

  window.LESSONS.push({
    id: 'latency-throughput',
    title: 'Performance: Latency and Throughput',
    summary: 'Latency versus throughput, percentiles and the long tail, why latency explodes near capacity, and Little\'s law, which links them all.',
    sections: [
      {
        heading: 'Two different numbers',
        html: `
          <p><b>Latency</b> is the time one request takes. <b>Throughput</b> is how many requests finish per second. The Software Architecture course introduced both; here we use them to size systems.</p>
          <p>They are linked but not the same. A checkout counter that takes 2 minutes per customer has a latency of 2 minutes and a throughput of 30 customers an hour. Open a second counter and throughput doubles, but each customer still takes 2 minutes. Only a faster cashier lowers latency.</p>`
      },
      {
        heading: 'Percentiles and the long tail',
        html: `
          <p>Latency is a <b>distribution</b>, not a number. Most requests are quick; a few are slow because of a garbage-collection pause, a cache miss, a busy disk or a retried packet. Describe it with percentiles: p50 (the median), p95 and p99.</p>
          <p>Watch the histogram below fill up with requests. Drag the percentile markers and switch traffic patterns. Notice how the average sits far below p99 when there is a long tail.</p>
          <p><b>Why the tail matters more than it looks:</b> a page that calls 30 backend services waits for the slowest one. If each has a 1% chance of a slow answer, the page has a 1 − 0.99<sup>30</sup> ≈ 26% chance of hitting at least one. The tail of the parts becomes the typical experience of the whole.</p>`
      },
      {
        heading: 'Why latency explodes near capacity',
        html: `
          <p>A server that is 50% busy rarely makes a request wait. At 90% busy, requests often arrive while others are still being served, so they <b>queue</b>. At 99%, queues grow long and latency shoots up, even though throughput barely changed.</p>
          <p>A simple queueing rule of thumb: waiting time grows roughly like <b>utilisation ÷ (1 − utilisation)</b>. At 50% that factor is 1; at 90% it is 9; at 99% it is 99. That is why systems are run with <b>headroom</b>, typically 50-70% busy at peak.</p>
          <p>In the 3D lab, raise the traffic slowly and watch p99: calm, calm, calm, then a cliff.</p>`
      },
      {
        heading: 'Little\'s law',
        html: `
          <p>One equation links the three numbers of any stable system:</p>
          <p style="font-size:1.15em;text-align:center"><b>items in the system = arrival rate × time each spends inside</b> &nbsp;(L = λ × W)</p>
          <ul>
            <li>A service gets 2,000 requests per second, each taking 50 ms (0.05 s). On average 2,000 × 0.05 = <b>100 requests</b> are in progress at once. If each needs a thread, you need at least 100 threads.</li>
            <li>A coffee shop serves 60 customers an hour, and each spends 15 minutes inside. On average 60 × 0.25 = 15 people are in the shop.</li>
            <li>A queue has 3,000 messages and workers take 600 per second. A new message waits about 3,000 ÷ 600 = 5 seconds.</li>
          </ul>
          <p>It works for threads, connections, queue lengths and people in a shop, without knowing anything else about the system.</p>`,
        tip: 'When latency doubles at the same traffic, Little\'s law says twice as many requests are in flight. Connection pools and thread pools fill up, and that is often how a slow dependency takes a whole service down.'
      }
    ],
    mistakes: [
      'Reporting only averages; the tail hides behind them.',
      'Running servers near 100% busy to "save money", then wondering why latency spikes.',
      'Adding servers to fix latency when each request is slow for another reason (a slow query).',
      'Forgetting that a page calling many services feels the tail of every one of them.'
    ],
    recap: [
      'Latency is time per request; throughput is requests per second.',
      'Use p50, p95 and p99; the tail grows in importance with fan-out.',
      'Waiting time grows roughly like u ÷ (1 − u): keep headroom.',
      'Little\'s law: in-flight items = arrival rate × time inside.'
    ],
    exercises: [
      {
        id: 'lt-little',
        kind: 'estimate',
        title: 'Threads needed',
        instructions: '<p>An API serves 4,000 requests per second and each takes 25 ms. How many requests are in progress at once, on average?</p>',
        answer: 100,
        range: [95, 105],
        unit: 'requests in flight',
        steps: 'L = λ × W = 4,000 × 0.025 s = <b>100</b>. If latency rose to 250 ms because a dependency slowed down, it would be 1,000.',
        hint: 'Convert 25 ms to seconds first.'
      },
      {
        id: 'lt-queue',
        kind: 'estimate',
        title: 'How long in the queue?',
        instructions: '<p>A queue holds 12,000 messages. Workers process 400 messages per second. Roughly how many <b>seconds</b> will a message added now wait?</p>',
        answer: 30,
        range: [28, 32],
        unit: 'seconds',
        steps: 'W = L ÷ λ = 12,000 ÷ 400 = <b>30 seconds</b>.',
        hint: 'Rearrange Little\'s law: W = L ÷ λ.'
      },
      {
        id: 'lt-sim',
        kind: 'sim',
        title: 'Keep p99 calm',
        instructions: '<p>The search API gets <b>180 requests per second</b>. Each replica handles about 50. Choose the number of replicas so p99 stays under 200 ms, without overspending.</p>',
        design: api(2),
        controls: [{ node: 'api', prop: 'replicas', label: 'Search API replicas', min: 1, max: 10, step: 1, start: 2 }],
        load: { rps: 180, seconds: 20, seed: 5 },
        targets: { p99Max: 200, errorMax: 0.01, costMax: 600 },
        solution: [5],
        explain: 'Four replicas would be 90% busy and queue badly; five give about 72% utilisation and a calm p99.',
        hint: 'Aim for about 70% busy at this traffic.'
      }
    ],
    quiz: [
      { q: 'Opening a second checkout counter mainly increases…', options: ['Latency', 'Throughput', 'Both equally', 'Neither'], answer: 1, explain: 'Each customer still takes as long.' },
      { q: 'Why is p99 more important for a page that calls 30 services?', options: ['It is not', 'The page waits for the slowest call, so it often hits one service\'s tail', 'p99 is the average', 'Services never vary'], answer: 1, explain: 'Fan-out amplifies the tail.' },
      { q: 'At 90% utilisation, waiting time is roughly how many times the 50% case?', options: ['Same', 'About 2×', 'About 9×', 'About 100×'], answer: 2, explain: '0.9 ÷ 0.1 = 9 versus 0.5 ÷ 0.5 = 1.' },
      { q: 'Little\'s law says L = λ × W. With λ = 200/s and W = 0.5 s, L is…', options: ['100', '400', '0.0025', '200.5'], answer: 0, explain: '200 × 0.5 = 100.' },
      { q: 'Why run servers at 50-70% at peak?', options: ['To waste money', 'Headroom keeps queues short and absorbs bursts and failures', 'Servers overheat at 71%', 'It is a law'], answer: 1, explain: 'Near 100%, latency explodes.' }
    ],
    project: {
      id: 'lt-project',
      kind: 'steps',
      title: 'Size a checkout service',
      instructions: '<p>A shop\'s checkout service gets 600 requests per second at peak. Each request takes 80 ms. Work through both steps.</p>',
      steps: [
        {
          id: 'lt-proj-l',
          kind: 'estimate',
          title: 'Requests in flight',
          instructions: '<p>How many checkout requests are in progress at once at peak?</p>',
          answer: 48,
          range: [45, 51],
          unit: 'requests',
          steps: '600 × 0.08 = <b>48</b>. Each holds a database connection, so the pool needs at least 48, plus headroom.',
          hint: 'L = λ × W.'
        },
        {
          id: 'lt-proj-slow',
          kind: 'scenario',
          type: 'choice',
          title: 'The payment provider slows down',
          instructions: '<p>The payment provider\'s answers go from 50 ms to 2 seconds, so checkout requests now take about 2 seconds. The connection pool has 100 connections. What happens?</p>',
          options: [
            { text: 'Nothing: traffic is the same.', why: 'Traffic is the same, but each request now stays 25× longer.' },
            { text: 'In-flight requests jump to about 1,200; the pool of 100 runs out and checkout starts failing.', why: 'Yes. 600 × 2 s = 1,200 in flight. That is how a slow dependency takes down a healthy service. Timeouts and circuit breakers (Chapter 7) are the cure.' },
            { text: 'Checkout gets faster.', why: 'Slower dependencies never make the caller faster.' },
            { text: 'The database deletes data.', why: 'Nothing deletes data; requests just pile up.' }
          ],
          answer: 1,
          hint: 'Recalculate L with the new W.'
        }
      ]
    }
  });
})();
