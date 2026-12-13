(function () {
  window.LESSONS.push({
    id: 'circuit-breakers',
    title: 'Circuit Breakers and Bulkheads',
    summary: 'Stop calling what is broken and keep failures in their compartment: the circuit breaker\'s closed, open and half-open states, failing fast with fallbacks, and bulkheads that isolate pools.',
    sections: [
      {
        heading: 'The circuit breaker',
        html: `
          <p>When a dependency is clearly failing, retrying and waiting only make things worse. A <b>circuit breaker</b> sits in the caller and watches the results of calls:</p>
          <ul>
            <li><b>Closed</b> (normal): calls pass through; failures are counted.</li>
            <li><b>Open:</b> when failures exceed a threshold (say 50% of the last 20 calls), the breaker trips. Calls fail <b>immediately</b> without touching the dependency, for a cool-down period.</li>
            <li><b>Half-open:</b> after the cool-down, a few trial calls are let through. If they succeed, the breaker closes; if not, it opens again.</li>
          </ul>
          <p>Failing fast frees the caller\'s threads, gives the dependency room to recover, and lets the caller use a <b>fallback</b>: cached data, a default, a simpler path, or a clear error.</p>`
      },
      {
        heading: 'Watch the breaker work',
        html: `
          <p>Step through the scene: a recommendations service starts failing, the breaker opens, product pages use a fallback, and trial calls close the breaker again.</p>`
      },
      {
        heading: 'Bulkheads',
        html: `
          <p>Ships are divided into watertight compartments (bulkheads) so one leak does not sink the ship. In software, a <b>bulkhead</b> gives each dependency or kind of work its <b>own pool</b> of threads, connections or instances:</p>
          <ul>
            <li>A pool of 20 connections for the recommendations service, 50 for payments: if recommendations hang, they can only take 20, and payments still work.</li>
            <li>Separate instances (or clusters) for critical and non-critical traffic: checkout API vs. reporting API.</li>
            <li>Per-tenant limits, so one heavy customer cannot use all the capacity.</li>
          </ul>
          <p>Bulkheads would have stopped the cascade in lesson 1, where one shared pool let a slow dependency block checkout.</p>`,
        tip: 'Decide each dependency\'s fallback when you add it, not during the incident: "if recommendations fail, show bestsellers from the cache".'
      }
    ],
    mistakes: [
      'No fallback, so an open breaker just turns into an error page.',
      'Thresholds so sensitive that the breaker flaps open and closed.',
      'One shared pool for all dependencies.',
      'Opening the breaker on errors that are the caller\'s fault (400s).'
    ],
    recap: [
      'A circuit breaker stops calls to a failing dependency and fails fast.',
      'Closed → open on too many failures → half-open trials → closed.',
      'Fallbacks give users something useful while the breaker is open.',
      'Bulkheads give each dependency its own pool so failures stay contained.',
      'Plan fallbacks up front.'
    ],
    exercises: [
      {
        id: 'brk-code',
        title: 'Code a circuit breaker',
        instructions: '<p>Write <code>makeBreaker(threshold, coolMs)</code> returning <code>{ allow(now), record(ok, now), state() }</code>. States: <code>"closed"</code>, <code>"open"</code>, <code>"half"</code>. In closed, count consecutive failures; when they reach <code>threshold</code>, open (remember the time). <code>allow(now)</code> returns false while open; once <code>now - openedAt &gt;= coolMs</code> it switches to half and returns true. In half, <code>record(true)</code> closes (reset count); <code>record(false)</code> opens again at <code>now</code>. A success in closed resets the count.</p>',
        starter: `function makeBreaker(threshold, coolMs) {
  // your code here
}

const b = makeBreaker(3, 1000);
b.record(false, 0); b.record(false, 10); b.record(false, 20);
console.log(b.state(), b.allow(500));   // open false
console.log(b.allow(1100), b.state());  // true half`,
        solution: `function makeBreaker(threshold, coolMs) {
  let st = 'closed', fails = 0, openedAt = 0;
  return {
    allow(now) {
      if (st === 'open') {
        if (now - openedAt >= coolMs) { st = 'half'; return true; }
        return false;
      }
      return true;
    },
    record(ok, now) {
      if (st === 'half') {
        if (ok) { st = 'closed'; fails = 0; } else { st = 'open'; openedAt = now; }
        return;
      }
      if (ok) { fails = 0; return; }
      fails++;
      if (fails >= threshold) { st = 'open'; openedAt = now; }
    },
    state() { return st; }
  };
}

const b = makeBreaker(3, 1000);
b.record(false, 0); b.record(false, 10); b.record(false, 20);
console.log(b.state(), b.allow(500));   // open false
console.log(b.allow(1100), b.state());  // true half`,
        tests: `
test('opens after threshold', () => { const b = makeBreaker(2, 100); b.record(false, 0); assertEqual(b.state(), 'closed'); b.record(false, 1); assertEqual(b.state(), 'open'); });
test('blocks while open', () => { const b = makeBreaker(1, 100); b.record(false, 0); assertEqual(b.allow(50), false); });
test('half-open after cool-down', () => { const b = makeBreaker(1, 100); b.record(false, 0); assertEqual(b.allow(100), true); assertEqual(b.state(), 'half'); });
test('closes on a good trial', () => { const b = makeBreaker(1, 100); b.record(false, 0); b.allow(150); b.record(true, 150); assertEqual(b.state(), 'closed'); });
test('reopens on a bad trial', () => { const b = makeBreaker(1, 100); b.record(false, 0); b.allow(150); b.record(false, 150); assertEqual(b.state(), 'open'); assertEqual(b.allow(200), false); });
test('success resets the count', () => { const b = makeBreaker(2, 100); b.record(false, 0); b.record(true, 1); b.record(false, 2); assertEqual(b.state(), 'closed'); });
`,
        hint: 'Keep three variables: state, consecutive failures, and when it opened.'
      },
      {
        id: 'brk-fallback',
        kind: 'scenario',
        type: 'sort',
        title: 'Pick a fallback',
        instructions: '<p>The breaker for each dependency is open. What should the caller do?</p>',
        buckets: ['Serve cached or default data', 'Fail clearly'],
        items: [
          { text: 'Recommendations on a product page', bucket: 'Serve cached or default data', why: 'Show bestsellers instead.' },
          { text: 'Payment authorisation at checkout', bucket: 'Fail clearly', why: 'Never pretend a payment worked.' },
          { text: 'User avatar images', bucket: 'Serve cached or default data', why: 'A placeholder is fine.' },
          { text: 'Exchange rates for display prices', bucket: 'Serve cached or default data', why: 'Rates from an hour ago are fine for display.' },
          { text: 'Checking a password at login', bucket: 'Fail clearly', why: 'Security decisions cannot be guessed.' }
        ],
        hint: 'Is an approximate answer safe?'
      }
    ],
    quiz: [
      { q: 'An open circuit breaker…', options: ['Fails calls immediately without calling the dependency', 'Retries harder', 'Sends all traffic', 'Restarts the dependency'], answer: 0, explain: 'Fail fast.' },
      { q: 'The half-open state…', options: ['Lets a few trial calls through to test recovery', 'Sends half the traffic forever', 'Is the normal state', 'Blocks everything'], answer: 0, explain: 'Then closes or reopens.' },
      { q: 'A bulkhead is…', options: ['A separate pool per dependency or kind of work', 'A firewall', 'A big server', 'A cache'], answer: 0, explain: 'Contains the damage.' },
      { q: 'A good fallback for failed recommendations is…', options: ['Cached bestsellers', 'An error page', 'Retrying forever', 'Charging the user'], answer: 0, explain: 'Something useful.' },
      { q: 'A breaker should NOT count which errors as failures?', options: ['400s caused by bad caller input', 'Timeouts', '503s', 'Connection refused'], answer: 0, explain: 'Those are not the dependency\'s fault.' }
    ],
    project: {
      id: 'brk-project',
      kind: 'decision',
      title: 'Breakers and bulkheads for a travel site',
      instructions: '<p>A travel search page calls: flight partners (5 APIs, often slow), hotel partners (3 APIs), reviews service, and currency service. Design the breakers, bulkheads and fallbacks.</p>',
      prompts: [
        { label: 'Breaker per dependency (thresholds, cool-down)', rows: 3 },
        { label: 'Bulkheads (pools and limits)', rows: 3 },
        { label: 'Fallback for each', rows: 3 }
      ],
      checklist: [
        'One breaker per partner API, not one for all.',
        'Separate pools so one slow partner cannot use all threads.',
        'Fallbacks: show results from healthy partners, cached reviews, cached rates.',
        'Page still renders with partial results.'
      ],
      model: `<ul>
        <li><b>Breakers:</b> per partner; open at 50% failures over 20 calls or p99 &gt; 2 s; 30 s cool-down; 3 trial calls.</li>
        <li><b>Bulkheads:</b> 30 concurrent calls per partner; reviews and currency in their own small pools; search page has its own instances apart from booking.</li>
        <li><b>Fallbacks:</b> show partners that answered ("2 airlines unavailable"); reviews from a 1-hour cache; currency rates from the last good fetch.</li>
      </ul>`,
      hint: 'Partial results beat no results.'
    }
  });
})();
