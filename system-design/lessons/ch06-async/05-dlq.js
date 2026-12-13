(function () {
  var plain = {
    nodes: [
      { id: 'api', type: 'service', x: 20, y: 160, label: 'Orders API' },
      { id: 'q', type: 'queue', x: 240, y: 160, label: 'invoice-jobs' },
      { id: 'w', type: 'worker', x: 460, y: 160, label: 'Invoice worker' },
      { id: 'db', type: 'db', x: 680, y: 160 }
    ],
    edges: [{ from: 'api', to: 'q', mode: 'async' }, { from: 'q', to: 'w', mode: 'async' }, { from: 'w', to: 'db' }]
  };
  var safe = {
    nodes: [
      { id: 'api', type: 'service', x: 20, y: 160, label: 'Orders API' },
      { id: 'q', type: 'queue', x: 240, y: 160, label: 'invoice-jobs' },
      { id: 'w', type: 'worker', x: 460, y: 160, label: 'Invoice worker' },
      { id: 'db', type: 'db', x: 680, y: 160 },
      { id: 'retry', type: 'queue', x: 460, y: 40, label: 'invoice-retry (delayed)' },
      { id: 'dlq', type: 'queue', x: 460, y: 290, label: 'invoice-DLQ' },
      { id: 'ops', type: 'person', x: 680, y: 290, label: 'On-call engineer' }
    ],
    edges: [{ from: 'api', to: 'q', mode: 'async' }, { from: 'q', to: 'w', mode: 'async' }, { from: 'w', to: 'db' }, { from: 'w', to: 'retry', mode: 'async' }, { from: 'retry', to: 'w', mode: 'async' }, { from: 'w', to: 'dlq', mode: 'async' }, { from: 'dlq', to: 'ops', mode: 'async' }]
  };

  window.LESSONS.push({
    id: 'backpressure-dlq',
    title: 'Back-pressure, Retries and Dead-Letter Queues',
    summary: 'What to do when consumers cannot keep up or a message can never succeed: back-pressure, bounded queues, retry with delay, poison messages, dead-letter queues and lag alarms.',
    sections: [
      {
        heading: 'When consumers fall behind',
        html: `
          <p>A queue hides a slow consumer for a while, but not forever. If messages arrive faster than they are processed for long enough, the backlog grows until messages are too old to be useful, or storage runs out. <b>Back-pressure</b> means pushing the slowdown back towards the source instead of letting it pile up:</p>
          <ul>
            <li><b>Bounded queues:</b> cap the size; when full, producers get an error or must wait.</li>
            <li><b>Rate limits on producers</b> (Chapter 3), or asking clients to slow down.</li>
            <li><b>Shedding:</b> drop low-value messages (old metrics samples) first.</li>
          </ul>
          <p>Whatever you choose, alert on <b>consumer lag</b> or <b>oldest message age</b> long before limits are hit.</p>`
      },
      {
        heading: 'Poison messages',
        html: `
          <p>A <b>poison message</b> fails every time: malformed data, a reference to a deleted record, a bug triggered by one odd value. With naive retrying, the worker takes it, fails, it reappears, the worker takes it again… Meanwhile, in a strictly ordered queue or partition, every message behind it waits. One bad message stops the line.</p>
          <p>Run the simulation below: inject a poison message and watch throughput collapse, then turn on retry limits and a DLQ.</p>`
      },
      {
        heading: 'Retries and dead-letter queues',
        html: `
          <ul>
            <li><b>Classify failures:</b> transient (timeout, 503) are worth retrying; permanent (validation error, 400) are not.</li>
            <li><b>Retry with delay:</b> send a failed message to a retry queue that redelivers after 10 s, then 1 min, then 10 min (exponential backoff), so a struggling dependency gets breathing room and the main queue keeps flowing.</li>
            <li><b>Limit attempts:</b> after N tries, move the message to a <b>dead-letter queue (DLQ)</b>.</li>
            <li><b>Watch the DLQ:</b> alert when it receives messages; give engineers a way to inspect, fix and <b>redrive</b> (send back) them.</li>
          </ul>`,
        tip: 'A DLQ nobody looks at is a silent data-loss bucket. Every DLQ needs an owner, an alert and a redrive tool.'
      }
    ],
    mistakes: [
      'Retrying a permanently broken message forever.',
      'Retrying immediately in a tight loop, hammering a dependency that is already down.',
      'Unbounded queues that grow until messages are hours old.',
      'A DLQ without alerts or an owner.'
    ],
    recap: [
      'Back-pressure pushes overload back to producers instead of piling it up.',
      'Poison messages fail forever and can block everything behind them.',
      'Retry transient failures with increasing delays; not permanent ones.',
      'After N attempts, move a message to a dead-letter queue.',
      'Alert on lag and on DLQ arrivals; provide a redrive tool.'
    ],
    exercises: [
      {
        id: 'dlq-design',
        kind: 'design',
        title: 'Add retries and a DLQ',
        instructions: '<p>The invoice worker retries failed jobs immediately and forever. Add a <b>retry queue</b> the worker sends failures to (asynchronously), which feeds back to the worker after a delay, and a <b>dead-letter queue</b> for jobs that fail too often. A <b>person</b> (on-call) must be notified from the DLQ.</p>',
        palette: ['service', 'queue', 'worker', 'db', 'person'],
        starter: plain,
        rubric: [
          { text: 'At least three queues (main, retry, DLQ)', has: 'queue', min: 3, why: 'Add a retry queue and a DLQ.' },
          { text: 'The worker sends failures to a queue asynchronously', asyncEdge: ['worker', 'queue'], why: 'Arrow from worker to the retry queue and DLQ.' },
          { text: 'The DLQ notifies a person', edge: ['queue', 'person'], why: 'Someone must look at dead letters.' },
          { text: 'The worker still saves to the database', edge: ['worker', 'db'], why: 'Keep the main path.' }
        ],
        reference: safe,
        referenceNote: '<p>Transient failures go to the delayed retry queue (10 s, 1 min, 10 min). After 4 attempts, or at once for permanent errors, the job goes to the DLQ, which pages on-call and can be redriven after a fix.</p>',
        hint: 'Two new queues and a person.'
      },
      {
        id: 'dlq-classify',
        kind: 'scenario',
        type: 'sort',
        title: 'Retry or dead-letter?',
        instructions: '<p>Decide what to do with each failure.</p>',
        buckets: ['Retry with backoff', 'Dead-letter at once'],
        items: [
          { text: 'Email provider returns 503 Service Unavailable', bucket: 'Retry with backoff', why: 'Transient.' },
          { text: 'Message JSON cannot be parsed', bucket: 'Dead-letter at once', why: 'Will never succeed.' },
          { text: 'Database connection timed out', bucket: 'Retry with backoff', why: 'Likely transient.' },
          { text: 'Order id refers to an order that does not exist', bucket: 'Dead-letter at once', why: 'Permanent; needs a human.' },
          { text: 'Downstream API returns 429 Too Many Requests', bucket: 'Retry with backoff', why: 'Slow down and retry.' }
        ],
        hint: 'Would trying again later ever help?'
      }
    ],
    quiz: [
      { q: 'A poison message is one that…', options: ['Fails every time it is processed', 'Contains a virus', 'Is very large', 'Arrives late'], answer: 0, explain: 'Retrying never helps.' },
      { q: 'A dead-letter queue holds…', options: ['Messages that failed too many times', 'All processed messages', 'Deleted users', 'Cached replies'], answer: 0, explain: 'For inspection and redrive.' },
      { q: 'Retrying immediately in a loop is bad because…', options: ['It hammers a failing dependency and blocks other messages', 'It is too slow', 'It loses messages', 'It is required'], answer: 0, explain: 'Use delays.' },
      { q: 'Back-pressure means…', options: ['Pushing a slowdown back toward producers', 'Compressing messages', 'Adding more queues', 'Deleting old data'], answer: 0, explain: 'Do not let backlog grow unbounded.' },
      { q: 'Which failure should go to the DLQ at once?', options: ['Malformed message data', 'A 503 from a provider', 'A timeout', 'A 429'], answer: 0, explain: 'Permanent failure.' }
    ],
    project: {
      id: 'dlq-project',
      kind: 'decision',
      title: 'Failure policy for a webhook sender',
      instructions: '<p>Your platform sends webhooks to 30,000 customer endpoints. Some endpoints are down for hours; some reject everything; a few are slow. Write the delivery and failure policy.</p>',
      prompts: [
        { label: 'Retry schedule and limits', rows: 3 },
        { label: 'Isolating bad endpoints from good ones', rows: 3 },
        { label: 'Dead letters: what customers and engineers see', rows: 2 }
      ],
      checklist: [
        'Exponential backoff with jitter over hours, then a DLQ.',
        'Per-endpoint queues or limits so one dead endpoint does not delay others.',
        'Timeouts on each delivery.',
        'Customers can see failed deliveries and redrive them.'
      ],
      model: `<ul>
        <li><b>Retries:</b> 1 min, 5 min, 30 min, 2 h, 6 h, 12 h with jitter; then dead-letter. 4xx (except 429) dead-letters at once.</li>
        <li><b>Isolation:</b> per-endpoint delivery queues with a cap on concurrent calls each; 10 s timeout; endpoints failing for 24 h are paused and the customer is emailed.</li>
        <li><b>Dead letters:</b> shown in the customer dashboard with a "resend" button; engineers alert only on platform-wide spikes.</li>
      </ul>`,
      hint: 'One customer\'s broken endpoint must not slow everyone else.'
    }
  });
})();
