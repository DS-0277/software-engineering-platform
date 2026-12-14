(function () {
  window.LESSONS.push({
    id: 'serving-architecture',
    title: 'Serving Architecture: Gateway, Cache and Queue',
    summary: 'The pieces that sit between your product and the model providers: an AI gateway for keys, limits, routing and fallbacks; exact and semantic caches; queues and workers for slow or bulk jobs; and how they fit together under load.',
    sections: [
      {
        heading: 'From one API call to a system',
        html: `
          <figure class="ai-cover"><img src="images/oak-production.jpg" alt="Three stacked oak and cream server units with green vents and a small amber light, beside a rack holding three oak cards."><figcaption>Production is the stack around the model: units that cache, queue and route, ready to swap.</figcaption></figure>
          <p>A prototype calls the model API straight from a request handler. That works until the product has real traffic: then a provider outage takes the product down, one noisy customer uses the whole rate limit, the same question is paid for a thousand times a day, and a 40-second report generation ties up a web server.</p>
          <p>Production AI systems put three building blocks between the product and the models:</p>
          <ul>
            <li>an <b>AI gateway</b>: one place every model call goes through;</li>
            <li><b>caches</b>: answers you have already paid for, reused;</li>
            <li><b>queues and workers</b>: slow or bulk work taken off the request path.</li>
          </ul>`
      },
      {
        heading: 'The AI gateway',
        html: `
          <p>A gateway is a small service (or a library, or a managed product) that every model call passes through. It is where you put everything that should not be copied into each feature:</p>
          <table class="tbl">
            <tr><th>Job</th><th>Why in one place</th></tr>
            <tr><td><b>Keys and providers</b></td><td>Features ask for "the fast model"; only the gateway holds API keys and knows which provider serves it.</td></tr>
            <tr><td><b>Rate limits and quotas</b></td><td>Per customer, per feature and per provider, so one tenant cannot starve the others.</td></tr>
            <tr><td><b>Routing and fallbacks</b></td><td>Cheap model for easy requests, a second provider when the first errors or is slow (Lesson 3.6).</td></tr>
            <tr><td><b>Retries and timeouts</b></td><td>With backoff and a total deadline (Lesson 3.4).</td></tr>
            <tr><td><b>Caching</b></td><td>Checked before any provider is called.</td></tr>
            <tr><td><b>Logging, tracing, cost</b></td><td>Every call recorded the same way (Lesson 11.4).</td></tr>
            <tr><td><b>Guards</b></td><td>Shared input and output checks (Lesson 10.2).</td></tr>
          </table>
          <p>The gateway is now on the path of every AI feature, so it must be simple, fast, well tested and run with more than one instance.</p>`
      },
      {
        heading: 'Exact and semantic caches',
        html: `
          <p><b>Exact caching</b> stores the response under a hash of everything that affects it: model, prompt version, parameters, and the full input. A repeat of the same request is free and instant. It is safe, but only helps when requests repeat exactly (FAQ buttons, batch jobs re-run, retries).</p>
          <p><b>Semantic caching</b> embeds the question and returns a stored answer if a previous question was similar enough ("how long do returns take?" ≈ "what is the return period?"). Hit rates are much higher, but so are the risks:</p>
          <ul>
            <li>a too-low similarity threshold returns the <b>wrong answer</b> ("return a sofa" vs "return a mattress" may differ);</li>
            <li>personalised answers must <b>never</b> be shared: key on the user or skip caching ("where is <i>my</i> order?");</li>
            <li>cached answers go <b>stale</b> when policies change: set a time-to-live and clear on prompt or document updates.</li>
          </ul>
          <p>Separately, providers offer <b>prompt caching</b>: a long, repeated prefix (system prompt, tool definitions, a document) is processed once and billed at a discount on later calls. Put the stable parts first to benefit.</p>`,
        examples: [
          {
            code: `// An exact cache key covers everything that changes the answer.
async function sha(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].slice(0, 6).map((x) => x.toString(16).padStart(2, '0')).join('');
}
const req = { model: 'fast', promptVersion: 'v12', temperature: 0, messages: [{ role: 'user', content: 'How long do returns take?' }] };
console.log(await sha(JSON.stringify(req)));
console.log(await sha(JSON.stringify({ ...req, promptVersion: 'v13' })), '(new prompt, new key)');`
          }
        ]
      },
      {
        heading: 'Queues and workers',
        html: `
          <p>Not every AI job should run while a person waits. Summarising 5,000 reviews overnight, generating product descriptions for a new catalogue or a 2-minute research agent belong on a <b>queue</b>:</p>
          <ol>
            <li>the web request adds a job and returns a job id straight away;</li>
            <li><b>workers</b> take jobs, call the gateway, and store results;</li>
            <li>the client polls, gets a push notification, or receives a webhook when done.</li>
          </ol>
          <p>Queues smooth bursts (the provider sees a steady rate the workers control), let you retry failed jobs, and make <b>batch APIs</b> possible: many providers process bulk requests within hours at a large discount.</p>
          <p>Make jobs <b>idempotent</b> (Lesson 7.4) so a retried job does not double-charge or double-send, and send repeatedly failing jobs to a <b>dead-letter queue</b> for a person to look at.</p>`
      },
      {
        heading: 'Under load',
        html: `
          <p>Put it together and watch a traffic spike. The gateway answers repeats from the cache, routes easy requests to a small model, spreads the rest across providers within their rate limits, and sends bulk work to the queue. When a provider slows down, its circuit opens and traffic moves to the fallback. The scene below runs this.</p>
          <p>What to watch on a dashboard: requests per second, cache hit rate, queue depth and age of the oldest job, provider error and timeout rates, and the 95th-percentile latency (Lesson 11.2).</p>`,
        tip: 'Rate limits are counted in requests and in tokens per minute. Track both in the gateway; a few huge prompts can hit the token limit long before the request limit.'
      }
    ],
    mistakes: [
      'Calling providers directly from every feature, with keys copied around.',
      'One shared rate limit, so one customer can exhaust it for all.',
      'Semantic caching of personalised answers, or a similarity threshold so low it returns wrong answers.',
      'Cache keys that ignore the prompt version or model, so old answers survive a change.',
      'Running long or bulk AI jobs inside web requests.',
      'Queued jobs that are not idempotent, so retries double-send.'
    ],
    recap: [
      'Production puts a gateway, caches and queues between the product and the models.',
      'The gateway owns keys, limits, routing, fallbacks, retries, caching, logging and shared guards.',
      'Exact caches are safe; semantic caches hit more but risk wrong, personal or stale answers.',
      'Provider prompt caching discounts long, stable prefixes: put them first.',
      'Queues and workers take slow and bulk work off the request path; make jobs idempotent and use dead-letter queues.'
    ],
    exercises: [
      {
        id: 'sv-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Where does it belong?',
        instructions: '<p>Put each job where it belongs.</p>',
        buckets: ['Gateway', 'Cache', 'Queue and workers'],
        items: [
          { text: 'Holding the provider API keys', bucket: 'Gateway', why: 'Only one service should hold them.' },
          { text: 'Answering the 400th "what are your opening hours?" today', bucket: 'Cache', why: 'Already paid for.' },
          { text: 'Writing descriptions for 3,000 new products overnight', bucket: 'Queue and workers', why: 'Bulk work, nobody waiting.' },
          { text: 'Switching to a second provider when the first times out', bucket: 'Gateway', why: 'Fallback routing.' },
          { text: 'Limiting each customer to 30 requests a minute', bucket: 'Gateway', why: 'Per-tenant quotas.' },
          { text: 'A 2-minute research agent started from a button', bucket: 'Queue and workers', why: 'Return a job id; notify when done.' }
        ],
        hint: 'Shared control, reuse, or later?'
      },
      {
        id: 'sv-hit',
        kind: 'estimate',
        title: 'What a cache saves',
        instructions: '<p>Your assistant gets 200,000 requests a day at an average of £0.002 each. A semantic cache answers 35% of them, and each cache lookup costs £0.0001 (embedding plus storage), paid on every request. How many pounds a day does the cache save?</p>',
        answer: 120,
        range: [115, 125],
        unit: '£',
        steps: ['Model calls avoided: 35% × 200,000 = 70,000 × £0.002 = £140', 'Lookup cost: 200,000 × £0.0001 = £20', 'Saving: £140 − £20 = £120 a day'],
        hint: 'Savings on hits minus the cost of every lookup.'
      },
      {
        id: 'sv-cache',
        title: 'A semantic cache',
        instructions: `<p>Write <code>makeCache({ embed, threshold = 0.9, ttlMs = 3600000, now = () =&gt; Date.now() })</code> returning <code>{ get(text, scope), set(text, scope, answer) }</code>.</p>
          <ul>
            <li><code>set</code> stores <code>{ vec: embed(text), scope, answer, at: now() }</code>.</li>
            <li><code>get</code> returns the answer of the most similar stored entry with the <b>same scope</b> (use <code>AI.cosine</code>), if its similarity is at least <code>threshold</code> and it is not older than <code>ttlMs</code>; otherwise <code>null</code>.</li>
          </ul>
          <p>The scope is how personalised answers stay separate: <code>'public'</code> for shared answers, a user id for personal ones.</p>`,
        starter: `function makeCache({ embed, threshold = 0.9, ttlMs = 3600000, now = () => Date.now() }) {
}

const c = makeCache({ embed: AI.embed });
c.set('how long do returns take', 'public', '100 nights');
console.log(c.get('how long do returns take?', 'public'));`,
        solution: `function makeCache({ embed, threshold = 0.9, ttlMs = 3600000, now = () => Date.now() }) {
  const items = [];
  return {
    set(text, scope, answer) { items.push({ vec: embed(text), scope, answer, at: now() }); },
    get(text, scope) {
      const v = embed(text), t = now();
      let best = null, bestSim = -Infinity;
      for (const it of items) {
        if (it.scope !== scope || t - it.at > ttlMs) continue;
        const s = AI.cosine(v, it.vec);
        if (s > bestSim) { bestSim = s; best = it; }
      }
      return best && bestSim >= threshold ? best.answer : null;
    }
  };
}

const c = makeCache({ embed: AI.embed });
c.set('how long do returns take', 'public', '100 nights');
console.log(c.get('how long do returns take?', 'public'));`,
        tests: `
          const E = (t) => (/return/.test(t) ? [1, 0, 0] : /deliver/.test(t) ? [0, 1, 0] : /order/.test(t) ? [0, 0, 1] : [0.5, 0.5, 0.5]);
          let clock = 0;
          const c = makeCache({ embed: E, threshold: 0.9, ttlMs: 1000, now: () => clock });
          c.set('returns period', 'public', '100 nights');
          c.set('where is my order', 'u1', 'OL-1043 arrives Tuesday');
          test('similar question hits', () => assertEqual(c.get('how do returns work', 'public'), '100 nights'));
          test('different topic misses', () => assertEqual(c.get('delivery times', 'public'), null));
          test('scopes stay separate', () => assertEqual([c.get('where is my order', 'u2'), c.get('where is my order', 'u1')], [null, 'OL-1043 arrives Tuesday']));
          test('expires after ttl', () => { clock = 1500; assertEqual(c.get('returns period', 'public'), null); });
          test('best match wins', () => { clock = 0; const d = makeCache({ embed: (t) => (t === 'a' ? [1, 0] : t === 'b' ? [0.95, 0.31] : [1, 0.05]), threshold: 0.5, now: () => 0 }); d.set('b', 'p', 'B'); d.set('a', 'p', 'A'); assertEqual(d.get('q', 'p'), 'A'); });
        `,
        hint: 'Skip entries with another scope or that are too old; keep the best similarity.'
      }
    ],
    quiz: [
      { q: 'Why route every model call through a gateway?', options: ['It makes models smarter', 'Keys, limits, routing, fallbacks, caching and logging live in one place', 'Providers require it', 'It removes the need for prompts'], answer: 1, explain: 'Shared concerns, done once.' },
      { q: 'Which answer must never go in a shared semantic cache?', options: ['Opening hours', 'The returns policy', '"Where is my order?" for a specific customer', 'Delivery zones'], answer: 2, explain: 'Personal answers need the user in the scope, or no caching.' },
      { q: 'What must an exact cache key include?', options: ['Only the question', 'Model, prompt version, parameters and full input', 'The time of day', 'The user\'s browser'], answer: 1, explain: 'Anything that changes the answer.' },
      { q: 'How do you benefit from provider prompt caching?', options: ['Put the changing parts first', 'Put long, stable parts (system prompt, tools) first', 'Shorten every prompt to one line', 'Use a higher temperature'], answer: 1, explain: 'The cached prefix must repeat exactly.' },
      { q: 'Generating 3,000 product descriptions belongs…', options: ['In a web request', 'On a queue, possibly through a batch API', 'In the browser', 'In the cache'], answer: 1, explain: 'Bulk work, nobody waiting, often discounted.' },
      { q: 'Why make queued jobs idempotent?', options: ['Speed', 'Retries must not double-charge or double-send', 'Smaller logs', 'Providers require it'], answer: 1, explain: 'Jobs get retried.' }
    ],
    project: {
      id: 'sv-project',
      title: 'A gateway with fallbacks and limits',
      instructions: `<p>Write <code>makeGateway({ providers, limitPerMinute, now = () =&gt; Date.now() })</code> returning <code>{ call(tenant, request) }</code>. <code>providers</code> is a list of <code>{ name, send }</code>, tried in order; <code>send(request)</code> returns a promise.</p>
        <ul>
          <li>Each tenant may make at most <code>limitPerMinute</code> calls in any 60,000 ms window (count calls whose time is within the last 60,000 ms). Over the limit: resolve to <code>{ ok: false, error: 'rate_limited' }</code> without calling any provider.</li>
          <li>Otherwise try providers in order. The first that resolves gives <code>{ ok: true, provider: NAME, result }</code>.</li>
          <li>If one rejects, try the next. If all reject: <code>{ ok: false, error: 'all_failed', tried: [names] }</code>.</li>
          <li><b>Circuit breaker:</b> a provider that has failed 3 times in a row is skipped (not called) until 30,000 ms after its last failure. A success resets its count.</li>
        </ul>`,
      starter: `function makeGateway({ providers, limitPerMinute, now = () => Date.now() }) {
}
`,
      solution: `function makeGateway({ providers, limitPerMinute, now = () => Date.now() }) {
  const calls = new Map();
  const health = new Map(providers.map((p) => [p.name, { fails: 0, last: -Infinity }]));
  return {
    async call(tenant, request) {
      const t = now();
      const recent = (calls.get(tenant) || []).filter((x) => t - x < 60000);
      if (recent.length >= limitPerMinute) { calls.set(tenant, recent); return { ok: false, error: 'rate_limited' }; }
      recent.push(t); calls.set(tenant, recent);
      const tried = [];
      for (const p of providers) {
        const h = health.get(p.name);
        if (h.fails >= 3 && t - h.last < 30000) continue;
        tried.push(p.name);
        try {
          const result = await p.send(request);
          h.fails = 0;
          return { ok: true, provider: p.name, result };
        } catch (e) {
          h.fails++; h.last = now();
        }
      }
      return { ok: false, error: 'all_failed', tried };
    }
  };
}
`,
      tests: `
        let clock = 0;
        let aDown = true, aCalls = 0;
        const A = { name: 'A', send: async (r) => { aCalls++; if (aDown) throw new Error('503'); return 'A:' + r; } };
        const B = { name: 'B', send: async (r) => 'B:' + r };
        test('falls back', async () => { const g = makeGateway({ providers: [A, B], limitPerMinute: 10, now: () => clock }); assertEqual(await g.call('t1', 'hi'), { ok: true, provider: 'B', result: 'B:hi' }); });
        test('rate limit per tenant and window', async () => {
          const g = makeGateway({ providers: [B], limitPerMinute: 2, now: () => clock });
          await g.call('t1', 'a'); await g.call('t1', 'b');
          const third = await g.call('t1', 'c'), other = await g.call('t2', 'd');
          clock = 60001; const later = await g.call('t1', 'e'); clock = 0;
          assertEqual([third.error, other.ok, later.ok], ['rate_limited', true, true]);
        });
        test('all failed', async () => { const bad = { name: 'C', send: async () => { throw new Error('x'); } }; const g = makeGateway({ providers: [bad], limitPerMinute: 5, now: () => clock }); assertEqual(await g.call('t', 'q'), { ok: false, error: 'all_failed', tried: ['C'] }); });
        test('circuit opens after 3 failures and closes later', async () => {
          aCalls = 0; aDown = true; clock = 0;
          const g = makeGateway({ providers: [A, B], limitPerMinute: 100, now: () => clock });
          for (let i = 0; i < 5; i++) await g.call('t', 'x');
          const during = aCalls;
          aDown = false; clock = 31000;
          const r = await g.call('t', 'y');
          assertEqual([during, r.provider], [3, 'A']);
        });
      `,
      hint: 'Keep a list of call times per tenant and a failure count and last-failure time per provider.'
    }
  });
})();
