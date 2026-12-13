(function () {
  window.LESSONS.push({
    id: 'tracing',
    title: 'Distributed Tracing',
    summary: 'Following one request through many services: traces and spans, context propagation, reading a waterfall to find the slow or failing step, and sampling.',
    sections: [
      {
        heading: 'Traces and spans',
        html: `
          <p>A <b>trace</b> is the full story of one request. It is made of <b>spans</b>: one span per unit of work (an HTTP call, a database query, a queue publish), each with a start time, duration, service name, status and attributes. Spans nest: the checkout span contains a pricing span, which contains a database span.</p>
          <p>Drawn as a <b>waterfall</b> (time across, spans stacked), a trace shows at a glance where time goes, what runs in sequence that could run in parallel, and where errors start.</p>`
      },
      {
        heading: 'Watch a trace build',
        html: `
          <p>Step through a checkout request crossing five services. Each hop adds a span to the waterfall; find the one that makes it slow.</p>`
      },
      {
        heading: 'Context propagation and sampling',
        html: `
          <ul>
            <li><b>Propagation:</b> the first service creates a trace id; every outgoing call carries it (for HTTP, in a standard header such as <code>traceparent</code>), and every service creates child spans under it. One service that drops the header breaks the trace in two. Messages on queues must carry it too.</li>
            <li><b>Instrumentation:</b> standard libraries (OpenTelemetry is the common one) instrument HTTP clients, servers and database drivers automatically; you add spans for important business steps.</li>
            <li><b>Sampling:</b> tracing every request is expensive. <i>Head sampling</i> decides at the start (keep 5%). <i>Tail sampling</i> decides after the trace ends, so it can keep all errors and slow traces and only a few normal ones.</li>
          </ul>`,
        tip: 'Look for long gaps between spans in a waterfall: time spent queued, waiting for a connection, or in code nobody instrumented.'
      }
    ],
    mistakes: [
      'A service or queue that drops trace headers, splitting traces.',
      'Only sampling at the start, so the rare slow or failed requests are thrown away.',
      'Spans for every tiny function, making traces unreadable and costly.',
      'Not adding useful attributes (order id, cache hit or miss).'
    ],
    recap: [
      'A trace is one request\'s journey; spans are its steps.',
      'Waterfalls show where time goes and what could run in parallel.',
      'Every hop must propagate the trace context, including queues.',
      'Use standard instrumentation and add business spans.',
      'Tail sampling keeps the interesting traces.'
    ],
    exercises: [
      {
        id: 'trc-slow',
        kind: 'scenario',
        type: 'choice',
        title: 'Find the slow span',
        instructions: '<p>A product page trace (total 1,900 ms): <code>gateway 1,900 ms</code> → <code>product-api 1,880 ms</code> → [<code>catalog-db 40 ms</code>, then <code>reviews-api 60 ms</code>, then <code>pricing-api 1,700 ms</code> → <code>pricing-db 30 ms</code>]. Where is the time going, and what would you check next?</p>',
        options: [
          { text: 'catalog-db: add an index.', why: 'It only takes 40 ms.' },
          { text: 'pricing-api: its own span is 1,700 ms but its database call is 30 ms, so the time is inside pricing-api (code, a lock, a pool wait, or an uninstrumented call). Check its logs and add spans there.', why: 'Yes. The gap inside pricing is the problem.' },
          { text: 'The gateway: it is the longest span.', why: 'It contains everything else.' },
          { text: 'reviews-api.', why: 'Only 60 ms.' }
        ],
        answer: 1,
        hint: 'Compare each span with its children.'
      },
      {
        id: 'trc-par',
        kind: 'estimate',
        title: 'Parallel calls',
        instructions: '<p>A service makes three independent calls in sequence: 120 ms, 200 ms and 90 ms. If it made them in parallel instead, how long would that part take (ignoring overhead)?</p>',
        answer: 200,
        tolerance: 0,
        unit: 'ms',
        steps: 'In parallel, the slowest call sets the time: <b>200 ms</b> instead of 410 ms.',
        hint: 'The longest one wins.'
      }
    ],
    quiz: [
      { q: 'A span is…', options: ['One unit of work within a trace', 'A whole request', 'A log file', 'A metric label'], answer: 0, explain: 'Spans nest to form a trace.' },
      { q: 'Context propagation means…', options: ['Passing the trace id along on every call and message', 'Copying databases', 'Sending logs to email', 'Compressing traces'], answer: 0, explain: 'Otherwise traces break.' },
      { q: 'Tail sampling can…', options: ['Keep all slow and failed traces', 'Only keep the first trace', 'Make requests faster', 'Remove the need for metrics'], answer: 0, explain: 'Decides after the trace ends.' },
      { q: 'A long gap between spans often means…', options: ['Queueing, pool waits or uninstrumented code', 'Nothing', 'A fast network', 'A cache hit'], answer: 0, explain: 'Time is going somewhere unseen.' },
      { q: 'A common open standard for instrumentation is…', options: ['OpenTelemetry', 'FTP', 'SMTP', 'CSV'], answer: 0, explain: 'Vendor-neutral traces, metrics and logs.' }
    ],
    project: {
      id: 'trc-project',
      kind: 'decision',
      title: 'Roll out tracing',
      instructions: '<p>A company has 25 services (HTTP and queues) and no tracing. Plan the rollout.</p>',
      prompts: [
        { label: 'Order of services and what to instrument first', rows: 3 },
        { label: 'Propagation across HTTP and queues', rows: 2 },
        { label: 'Sampling and how teams will use it', rows: 3 }
      ],
      checklist: [
        'Starts at the edge and the busiest user journey.',
        'Uses a standard library and header.',
        'Queues carry trace context in message headers.',
        'Tail sampling with errors and slow traces kept.',
        'Trace ids linked from logs and dashboards.'
      ],
      model: `<ul>
        <li><b>First:</b> gateway + checkout path services with OpenTelemetry auto-instrumentation; then the rest by traffic.</li>
        <li><b>Propagation:</b> W3C traceparent header on HTTP; same fields in message headers for queues and streams.</li>
        <li><b>Sampling:</b> tail sampling: 100% errors, 100% &gt; 1 s, 2% of the rest. Trace id printed in every log line and in error pages for support.</li>
      </ul>`,
      hint: 'Start where users feel slowness.'
    }
  });
})();
