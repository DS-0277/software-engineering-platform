(function () {
  var api = {
    nodes: [
      { id: 'clients', type: 'client', x: 20, y: 140, label: 'API clients' },
      { id: 'api', type: 'service', x: 360, y: 140, label: 'Public API', props: { replicas: 4 } },
      { id: 'db', type: 'db', x: 680, y: 140 }
    ],
    edges: [{ from: 'clients', to: 'api' }, { from: 'api', to: 'db' }]
  };
  var limited = {
    nodes: [
      { id: 'clients', type: 'client', x: 20, y: 140, label: 'API clients' },
      { id: 'gw', type: 'gateway', x: 200, y: 140, label: 'Gateway (rate limits)' },
      { id: 'counters', type: 'cache', x: 200, y: 290, label: 'Limit counters' },
      { id: 'api', type: 'service', x: 420, y: 140, label: 'Public API', props: { replicas: 4 } },
      { id: 'db', type: 'db', x: 680, y: 140 }
    ],
    edges: [{ from: 'clients', to: 'gw' }, { from: 'gw', to: 'counters' }, { from: 'gw', to: 'api' }, { from: 'api', to: 'db' }]
  };

  window.LESSONS.push({
    id: 'rate-limiting',
    title: 'Rate Limiting and Throttling',
    summary: 'Why limit requests, how the main algorithms behave (token bucket, leaky bucket, fixed and sliding windows), where to enforce limits, and what to tell clients.',
    sections: [
      {
        heading: 'Why limit',
        html: `
          <ul>
            <li><b>Protection:</b> one buggy script or attacker should not take the service down for everyone.</li>
            <li><b>Fairness:</b> each customer gets their share.</li>
            <li><b>Cost:</b> expensive operations (sending SMS, calling a paid API, running a model) need a cap.</li>
            <li><b>Business plans:</b> free tier 60 requests a minute, paid tier 6,000.</li>
          </ul>
          <p>When a client goes over the limit, answer <code>429 Too Many Requests</code> with a <code>Retry-After</code> header, quickly and cheaply, before doing any real work.</p>`
      },
      {
        heading: 'Watch a token bucket',
        html: `
          <p>The most common algorithm: a bucket holds up to <i>B</i> tokens and is refilled at <i>R</i> tokens per second. Each request takes one token; if the bucket is empty, the request is rejected. The result: a steady average of <i>R</i> per second, with bursts up to <i>B</i> allowed.</p>
          <p>Send bursts into the bucket below and compare it with other algorithms on the same traffic.</p>`
      },
      {
        heading: 'The algorithms compared',
        html: `
          <table class="tbl">
            <tr><th>Algorithm</th><th>Behaviour</th><th>Good for</th></tr>
            <tr><td><b>Token bucket</b></td><td>Average rate R, bursts up to B</td><td>Most APIs: allows natural bursts</td></tr>
            <tr><td><b>Leaky bucket</b></td><td>Requests queue and leave at a constant rate</td><td>Smoothing traffic to a fragile downstream</td></tr>
            <tr><td><b>Fixed window</b></td><td>Count per calendar minute; reset at :00</td><td>Simple quotas; but allows 2× the limit around the boundary</td></tr>
            <tr><td><b>Sliding window</b></td><td>Count over the last 60 seconds, continuously</td><td>Accurate limits without the boundary burst</td></tr>
          </table>`
      },
      {
        heading: 'Where to enforce',
        html: `
          <ul>
            <li><b>At the edge / gateway:</b> per IP, per API key, per user. Rejects early and cheaply; the standard place.</li>
            <li><b>In front of expensive dependencies:</b> per operation (e.g. 10 SMS per user per hour).</li>
            <li><b>Inside services:</b> concurrency limits protect each instance from overload (Chapter 7 covers load shedding).</li>
          </ul>
          <p>With many gateway instances, the counters must be shared (a fast distributed cache) or the limit split between instances. Exact global counting costs latency; approximate is usually fine. Chapter 9 designs a full distributed rate limiter.</p>`,
        tip: 'Publish your limits and return headers such as remaining requests and reset time. Well-behaved clients will slow down on their own.'
      }
    ],
    mistakes: [
      'Doing expensive work before checking the limit.',
      'Using fixed windows where a double burst at the boundary hurts.',
      'Keeping counters in each gateway\'s memory, so the real limit is N × the intended one.',
      'Returning 500 instead of 429 with Retry-After.'
    ],
    recap: [
      'Limits protect, keep things fair, cap cost and define plans.',
      'Token bucket: average R, bursts up to B.',
      'Leaky bucket smooths; fixed windows allow boundary bursts; sliding windows are accurate.',
      'Enforce early (gateway), share counters across instances, answer 429 with Retry-After.'
    ],
    exercises: [
      {
        id: 'rlim-bucket',
        title: 'Code a token bucket',
        instructions: '<p>Write <code>makeBucket(capacity, ratePerSec)</code>. It returns a function <code>allow(t)</code>, where <code>t</code> is the time in seconds (always increasing). The bucket starts full. On each call, first add <code>(t − last time) × ratePerSec</code> tokens (never above capacity); then, if at least one token is available, take one and return <code>true</code>, otherwise return <code>false</code>.</p>',
        starter: `function makeBucket(capacity, ratePerSec) {
  // your code here
}

const allow = makeBucket(3, 1);
console.log([0, 0, 0, 0, 1.5, 1.6].map(t => allow(t)));`,
        solution: `function makeBucket(capacity, ratePerSec) {
  let tokens = capacity;
  let last = null;
  return function allow(t) {
    if (last !== null) tokens = Math.min(capacity, tokens + (t - last) * ratePerSec);
    last = t;
    if (tokens >= 1) { tokens -= 1; return true; }
    return false;
  };
}

const allow = makeBucket(3, 1);
console.log([0, 0, 0, 0, 1.5, 1.6].map(t => allow(t)));`,
        tests: `
          test('a burst up to capacity is allowed, then rejected', () => { const a = makeBucket(3, 1); assertEqual([0, 0, 0, 0].map(t => a(t)), [true, true, true, false]); });
          test('refills over time', () => { const a = makeBucket(3, 1); [0, 0, 0, 0].forEach(t => a(t)); assertEqual([1.5, 1.6, 2.6].map(t => a(t)), [true, false, true]); });
          test('never more than capacity', () => { const a = makeBucket(2, 10); assertEqual([0, 100, 100, 100].map(t => a(t)), [true, true, true, false]); });
        `,
        hint: 'Keep two variables in the closure: tokens and the last time. Refill, cap, then try to take one.'
      },
      {
        id: 'rlim-window',
        kind: 'scenario',
        type: 'choice',
        title: 'The boundary burst',
        instructions: '<p>A fixed-window limit allows 100 requests per minute. A client sends 100 requests at 12:00:59 and 100 more at 12:01:00. How many get through, and in how long?</p>',
        options: [
          { text: '100 in total.', why: 'The two bursts fall into different windows.' },
          { text: '200 within about one second.', why: 'Yes: each window allows 100, and they meet at the boundary. A sliding window or token bucket prevents this.' },
          { text: '0: both bursts are blocked.', why: 'Each burst is within its own window\'s limit.' },
          { text: '150.', why: 'Fixed windows do not split counts.' }
        ],
        answer: 1,
        hint: 'Which window does each burst land in?'
      },
      {
        id: 'rlim-design',
        kind: 'design',
        title: 'Rate limits for a public API',
        instructions: '<p>Put a <b>gateway</b> in front of the public API so every client request is checked against a limit first. The gateway keeps its counters in a shared <b>cache</b> (so the limit holds across gateway instances). Clients must not reach the API directly.</p>',
        palette: ['client', 'gateway', 'cache', 'service', 'db', 'lb'],
        starter: api,
        rubric: [
          { text: 'Clients → gateway → API', path: ['client', 'gateway', 'service'], why: 'Put the gateway in front.' },
          { text: 'The gateway uses a shared cache for counters', edge: ['gateway', 'cache'], why: 'Shared counters make the limit global.' },
          { text: 'Clients never reach the API directly', noEdge: ['client', 'service'], why: 'Otherwise the limit can be bypassed.' },
          { text: 'The API still uses its database', edge: ['service', 'db'], why: 'Keep the data path.' }
        ],
        reference: limited,
        referenceNote: '<p>Rejected requests cost one fast counter check at the gateway and never touch the API or database.</p>',
        hint: 'Delete the direct arrow from clients to the API.'
      }
    ],
    quiz: [
      { q: 'A token bucket with capacity 10 and rate 2/s allows…', options: ['Bursts up to 10, average 2 per second', 'Exactly 2 per second, no bursts', '10 per second always', 'Nothing'], answer: 0, explain: 'Capacity = burst, rate = average.' },
      { q: 'Which status code means "slow down"?', options: ['200', '404', '429', '500'], answer: 2, explain: 'Too Many Requests, with Retry-After.' },
      { q: 'The fixed window\'s weakness is…', options: ['Double bursts at window boundaries', 'It needs a GPU', 'It is too accurate', 'It cannot count'], answer: 0, explain: 'Sliding windows fix it.' },
      { q: 'Why share counters across gateway instances?', options: ['Otherwise each instance allows the full limit, multiplying it', 'For logging', 'To slow down', 'No reason'], answer: 0, explain: 'N instances = N × the limit.' },
      { q: 'A leaky bucket is best for…', options: ['Smoothing traffic to a fragile downstream at a constant rate', 'Allowing big bursts', 'Storing tokens', 'DNS'], answer: 0, explain: 'Requests leave at a steady pace.' }
    ],
    project: {
      id: 'rlim-project',
      kind: 'decision',
      title: 'A limit policy for an SMS API',
      instructions: '<p>Your app lets users send verification codes by SMS. Each SMS costs money, and attackers like to abuse SMS endpoints. Write the rate-limit policy.</p>',
      prompts: [
        { label: 'Limits (per what, how many, which algorithm)', rows: 4 },
        { label: 'Where each limit is enforced', rows: 2 },
        { label: 'What the user sees when limited', rows: 2 }
      ],
      checklist: [
        'I limit per phone number, per user or device, and per IP, plus a global cap.',
        'Limits are enforced before the SMS provider is called.',
        'Counters are shared across instances.',
        'Users get a clear message with a wait time.'
      ],
      model: `<ul>
        <li><b>Limits:</b> per phone number: 3 codes per 15 minutes (sliding window); per IP: 20 per hour; per account: 10 per day; global: an alarm and hard cap well above normal daily volume.</li>
        <li><b>Where:</b> at the gateway for IP; in the verification service for number and account, using a shared counter store; all before calling the SMS provider.</li>
        <li><b>User sees:</b> "Too many codes requested. Try again in 12 minutes." (429 with Retry-After for API clients.)</li>
      </ul>`,
      hint: 'Attackers rotate IPs and numbers: combine several keys.'
    }
  });
})();
