(function () {
  window.LESSONS.push({
    id: 'timeouts-retries',
    title: 'Timeouts, Retries and Backoff',
    summary: 'Never wait forever, retry only what is safe, and retry gently: timeout budgets, retry storms, exponential backoff with jitter, and retry budgets.',
    sections: [
      {
        heading: 'Always set a timeout',
        html: `
          <p>A call without a timeout can wait forever, holding a thread, a connection and memory. Every network call needs one. How long?</p>
          <ul>
            <li>Base it on the dependency\'s normal <b>p99 latency</b>, plus a margin: if it answers in 80 ms at p99, a 300 ms timeout is reasonable; 30 seconds is not.</li>
            <li>Use a <b>deadline budget</b> for a whole request: if the user-facing request has 1 second, and 400 ms are already spent, downstream calls get at most the remaining 600 ms. Pass the deadline along so deeper services do not keep working on a request the user has abandoned.</li>
          </ul>`
      },
      {
        heading: 'Retry storms',
        html: `
          <p>Retrying a failed call often works: many failures are brief. But retries add load exactly when a system is struggling. With 3 retries at each of 3 layers, one user request can become 4 × 4 × 4 = <b>64</b> calls to the bottom service. That is a <b>retry storm</b>, and it turns a short blip into a long outage.</p>
          <p>Run the simulation below: a dependency has a 30-second outage. Compare naive retries, backoff with jitter, and a retry budget.</p>`
      },
      {
        heading: 'Retry gently',
        html: `
          <ul>
            <li><b>Only retry what is safe:</b> idempotent operations, or those with an idempotency key (Chapter 6). Never blindly retry "charge card".</li>
            <li><b>Only retry transient errors:</b> timeouts, 503, 429. Not 400 or 404.</li>
            <li><b>Exponential backoff:</b> wait 100 ms, then 200, 400, 800… capped at a maximum.</li>
            <li><b>Jitter:</b> randomise each wait (for example, a random value between 0 and the backoff). Without it, all clients retry at the same instants and hit the server in waves.</li>
            <li><b>Retry budget:</b> allow retries to be at most ~10% of requests. When the budget is spent, fail fast instead of piling on.</li>
            <li><b>Retry at one layer only</b>, usually closest to the user or the edge, not at every hop.</li>
          </ul>`,
        tip: 'Honour Retry-After headers. A server that tells you when to come back knows more about its state than your backoff formula.'
      }
    ],
    mistakes: [
      'No timeout, or a default of 30-60 seconds.',
      'Retrying at every layer, multiplying load.',
      'Retrying immediately with no backoff or jitter.',
      'Retrying non-idempotent operations without a key.'
    ],
    recap: [
      'Every network call needs a timeout based on normal latency.',
      'Pass deadlines down so work stops when the user has gone.',
      'Retries can multiply load into a storm.',
      'Use exponential backoff with jitter and a retry budget.',
      'Retry only safe operations, transient errors, at one layer.'
    ],
    exercises: [
      {
        id: 'tmo-backoff',
        title: 'Code exponential backoff',
        instructions: '<p>Write <code>backoffDelays(base, cap, attempts)</code> that returns an array of wait times in ms before each retry: <code>base × 2<sup>i</sup></code> for i = 0 … attempts − 1, never more than <code>cap</code>. (Jitter would then randomise each one; leave it out here so the result is testable.)</p>',
        starter: `function backoffDelays(base, cap, attempts) {
  // your code here
}

console.log(backoffDelays(100, 1000, 6)); // [100, 200, 400, 800, 1000, 1000]`,
        solution: `function backoffDelays(base, cap, attempts) {
  const out = [];
  for (let i = 0; i < attempts; i++) out.push(Math.min(cap, base * 2 ** i));
  return out;
}

console.log(backoffDelays(100, 1000, 6)); // [100, 200, 400, 800, 1000, 1000]`,
        tests: `
test('doubles', () => assertEqual(backoffDelays(100, 10000, 4), [100, 200, 400, 800]));
test('caps', () => assertEqual(backoffDelays(100, 1000, 6), [100, 200, 400, 800, 1000, 1000]));
test('zero attempts', () => assertEqual(backoffDelays(50, 500, 0), []));
`,
        hint: 'Math.min(cap, base * 2 ** i).'
      },
      {
        id: 'tmo-mult',
        kind: 'estimate',
        title: 'Retry amplification',
        instructions: '<p>A request passes through 3 layers (gateway → API → data service). Each layer tries each call up to 3 times in total (1 try + 2 retries). If the data service is failing every call, how many calls reach it for one user request?</p>',
        answer: 27,
        tolerance: 0,
        unit: 'calls',
        steps: 'Each layer multiplies by 3: 3 × 3 × 3 = <b>27</b> calls to the bottom for one request.',
        hint: 'Multiply the tries at each layer.'
      }
    ],
    quiz: [
      { q: 'A good timeout is based on…', options: ['The dependency\'s normal p99 latency plus a margin', '60 seconds always', 'No timeout', 'The average latency exactly'], answer: 0, explain: 'Long enough for normal slow calls, no longer.' },
      { q: 'Jitter is added to backoff to…', options: ['Stop clients retrying in synchronised waves', 'Make retries faster', 'Encrypt requests', 'Count retries'], answer: 0, explain: 'Spread retries out in time.' },
      { q: 'A retry budget…', options: ['Caps retries as a share of requests', 'Pays for retries', 'Retries forever', 'Disables timeouts'], answer: 0, explain: 'Fail fast when the budget is used.' },
      { q: 'Which error should NOT be retried?', options: ['400 Bad Request', '503 Service Unavailable', 'A timeout', '429 Too Many Requests'], answer: 0, explain: 'It will fail the same way.' },
      { q: 'Passing a deadline down the call chain lets services…', options: ['Stop work the user no longer waits for', 'Run slower', 'Skip authentication', 'Cache more'], answer: 0, explain: 'No wasted work.' }
    ],
    project: {
      id: 'tmo-project',
      kind: 'decision',
      title: 'Timeout and retry policy for checkout',
      instructions: '<p>Checkout has a 2-second budget. It calls: inventory (p99 60 ms), pricing (p99 120 ms), payment provider (p99 900 ms, not idempotent without a key), and email (async). Write the policy.</p>',
      prompts: [
        { label: 'Timeout for each call', rows: 4 },
        { label: 'Which calls are retried, how, and where', rows: 3 },
        { label: 'What the user sees if the budget runs out', rows: 2 }
      ],
      checklist: [
        'Timeouts near each p99 with margin, adding up within the budget.',
        'Payment retried only with an idempotency key.',
        'Backoff with jitter; retries at one layer.',
        'Email not on the request path.',
        'A clear user message and safe state if the budget is exceeded.'
      ],
      model: `<ul>
        <li><b>Timeouts:</b> inventory 150 ms, pricing 250 ms, payment 1,200 ms; deadline passed down.</li>
        <li><b>Retries:</b> inventory and pricing: 1 retry after 50 ms ± jitter if budget remains. Payment: 1 retry with the same idempotency key only on timeout. Email via queue.</li>
        <li><b>Out of budget:</b> "We are confirming your payment" page that polls the order state; never a second order.</li>
      </ul>`,
      hint: 'Add up the timeouts against 2 seconds.'
    }
  });
})();
