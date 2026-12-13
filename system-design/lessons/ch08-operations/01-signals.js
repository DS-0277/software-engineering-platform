(function () {
  window.LESSONS.push({
    id: 'logs-metrics-traces',
    title: 'Logs, Metrics and Traces',
    summary: 'The three signals that let you see inside a running system: what each is good for, structured logs, metric cardinality, and what each costs at scale.',
    sections: [
      {
        heading: 'You cannot fix what you cannot see',
        html: `
          <p><b>Observability</b> is how well you can understand what a system is doing from the outside, especially for problems nobody predicted. It rests on three signals:</p>
          <table class="tbl">
            <tr><th>Signal</th><th>What it is</th><th>Answers</th></tr>
            <tr><td><b>Metrics</b></td><td>Numbers over time, aggregated: requests/s, error rate, p99 latency, CPU</td><td>Is something wrong? How big? Since when?</td></tr>
            <tr><td><b>Logs</b></td><td>Records of individual events with details</td><td>What exactly happened to this request, this user, this job?</td></tr>
            <tr><td><b>Traces</b></td><td>The path of one request across services, with timing for each step</td><td>Where did the time go? Which service failed?</td></tr>
          </table>
          <p>A typical investigation uses all three: a <b>metric</b> alert says checkout errors jumped; a <b>trace</b> shows the failing calls end in the inventory service; <b>logs</b> from inventory show the exact error.</p>`
      },
      {
        heading: 'One incident, three views',
        html: `
          <p>Switch between the tabs below to see the same incident through metrics, traces and logs. Notice what each one can and cannot tell you.</p>`
      },
      {
        heading: 'Doing each one well',
        html: `
          <ul>
            <li><b>Structured logs:</b> write logs as key-value data (JSON), not free text: <code>{"level":"error","event":"payment_failed","order":"81","provider":"acme","ms":2040}</code>. They can then be searched and counted. Include a <b>request id / trace id</b> in every line so logs from many services can be joined.</li>
            <li><b>Metrics and cardinality:</b> each unique combination of labels is a separate time series. Labelling a metric by <code>endpoint</code> (50 values) is fine; by <code>user_id</code> (10 million values) explodes storage and cost. High-cardinality detail belongs in logs and traces.</li>
            <li><b>Traces</b> need every service to pass the trace context along (next lesson).</li>
          </ul>`
      },
      {
        heading: 'Cost',
        html: `
          <p>Telemetry can cost as much as the system it watches. Typical controls: sample traces (keep 1-10%, but keep all errors and slow ones), drop or sample debug logs in production, set retention per signal (metrics for a year at low resolution, logs for 2-4 weeks), and avoid high-cardinality labels on metrics.</p>`,
        tip: 'Log what you would need at 3 a.m. during an incident: who, what, which ids, how long, and the error. Not "entering function X".'
      }
    ],
    mistakes: [
      'Free-text logs that cannot be searched or counted.',
      'Metrics labelled with user ids or request ids.',
      'No shared request id, so one request\'s logs across services cannot be found.',
      'Keeping every log line and trace forever.'
    ],
    recap: [
      'Metrics say that something is wrong; traces say where; logs say exactly what.',
      'Write structured logs with ids.',
      'Keep metric labels low-cardinality.',
      'Join signals with a trace id.',
      'Control telemetry cost with sampling and retention.'
    ],
    exercises: [
      {
        id: 'sig-which',
        kind: 'scenario',
        type: 'sort',
        title: 'Which signal answers this?',
        instructions: '<p>Pick the signal you would reach for first.</p>',
        buckets: ['Metrics', 'Logs', 'Traces'],
        items: [
          { text: 'Has the error rate gone up since the deploy?', bucket: 'Metrics', why: 'An aggregate over time.' },
          { text: 'Why did order 8812 fail?', bucket: 'Logs', why: 'Details of one event.' },
          { text: 'Which service makes checkout slow?', bucket: 'Traces', why: 'Timing across services.' },
          { text: 'How many requests per second at peak yesterday?', bucket: 'Metrics', why: 'A rate over time.' },
          { text: 'What exact error did the payment provider return?', bucket: 'Logs', why: 'Event detail.' },
          { text: 'Do search requests call the database 40 times each?', bucket: 'Traces', why: 'The call pattern of a request.' }
        ],
        hint: 'Aggregate, detail, or path?'
      },
      {
        id: 'sig-card',
        kind: 'estimate',
        title: 'Cardinality explosion',
        instructions: '<p>A latency metric has labels: endpoint (40 values), status code (6 values), region (4 values). How many time series can it create? (Then imagine adding user_id.)</p>',
        answer: 960,
        tolerance: 0,
        unit: 'series',
        steps: 'Multiply the label values: 40 × 6 × 4 = <b>960</b> series. Adding 1 million user ids would make 960 million.',
        hint: 'Multiply the number of values of each label.'
      }
    ],
    quiz: [
      { q: 'Which signal is best for "is something wrong right now"?', options: ['Metrics', 'Logs', 'Traces', 'Backups'], answer: 0, explain: 'Aggregates and alerts.' },
      { q: 'Structured logs are…', options: ['Key-value records that can be searched and counted', 'Logs in a folder', 'Compressed logs', 'Logs without timestamps'], answer: 0, explain: 'JSON or similar.' },
      { q: 'Why not label a metric with user_id?', options: ['It creates millions of time series', 'It is illegal', 'It is too small', 'It breaks traces'], answer: 0, explain: 'High cardinality.' },
      { q: 'A trace id in every log line lets you…', options: ['Join one request\'s logs across services', 'Speed up the request', 'Encrypt logs', 'Skip metrics'], answer: 0, explain: 'Correlation.' },
      { q: 'A common way to cut tracing cost is…', options: ['Sampling, while keeping errors and slow traces', 'Tracing nothing', 'Tracing only on Sundays', 'Deleting metrics'], answer: 0, explain: 'Keep the interesting ones.' }
    ],
    project: {
      id: 'sig-project',
      kind: 'decision',
      title: 'Telemetry plan for an order service',
      instructions: '<p>Plan what an order service should emit: metrics, log events and tracing, with costs in mind.</p>',
      prompts: [
        { label: 'Metrics (names and labels)', rows: 3 },
        { label: 'Log events and their fields', rows: 3 },
        { label: 'Tracing, sampling and retention', rows: 2 }
      ],
      checklist: [
        'Request rate, error rate and latency per endpoint, with low-cardinality labels.',
        'Business metrics such as orders placed.',
        'Structured log events with order id and trace id.',
        'Sampling that keeps errors and slow requests; retention per signal.'
      ],
      model: `<ul>
        <li><b>Metrics:</b> http_requests_total{endpoint,status}, http_latency_seconds{endpoint} (histogram), orders_placed_total{country}, payment_failures_total{provider}.</li>
        <li><b>Logs:</b> order_placed, payment_failed, stock_reserve_failed with order_id, user_id, trace_id, provider, duration_ms, error.</li>
        <li><b>Traces:</b> 5% sampled, 100% of errors and requests over 1 s; traces 7 days, logs 30 days, metrics 13 months downsampled.</li>
      </ul>`,
      hint: 'IDs go in logs and traces, not in metric labels.'
    }
  });
})();
