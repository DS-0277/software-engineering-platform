(function () {
  window.LESSONS.push({
    id: 'errors-retries',
    title: 'Errors, Rate Limits and Retries',
    summary: 'Model APIs fail more often than most APIs: rate limits, overloaded servers, timeouts. Which errors to retry and which never to retry, exponential backoff with jitter, honouring Retry-After, timeouts, fallbacks to another model or provider, and a circuit breaker so one bad dependency does not take your app down.',
    sections: [
      {
        heading: 'Expect failure',
        html: `
          <p>Model providers run enormous, busy GPU fleets, and demand comes in waves. Even good providers return errors for a small share of calls, and much more during launches and incidents. An app that does one call and gives up will fail visibly for real users every day.</p>
          <p>The errors you will see fall into two groups:</p>
          <table class="tbl">
            <tr><th>Status</th><th>Meaning</th><th>Retry?</th></tr>
            <tr><td><b>400</b> invalid request</td><td>Your request is wrong: empty messages, bad parameter, too many tokens for the context window</td><td><b>No.</b> It will fail the same way. Fix the request.</td></tr>
            <tr><td><b>401 / 403</b></td><td>Bad or missing key, or no permission</td><td><b>No.</b> Alert someone.</td></tr>
            <tr><td><b>404</b></td><td>Model name not found (often a typo or a retired model)</td><td><b>No.</b></td></tr>
            <tr><td><b>413</b></td><td>Request too large</td><td><b>No.</b> Trim the input.</td></tr>
            <tr><td><b>429</b> rate limited</td><td>You sent too many requests or tokens per minute</td><td><b>Yes</b>, after waiting (respect <code>Retry-After</code>)</td></tr>
            <tr><td><b>500 / 502 / 503</b></td><td>Something broke on the provider\'s side</td><td><b>Yes</b>, with backoff</td></tr>
            <tr><td><b>529</b> / overloaded</td><td>The provider is at capacity</td><td><b>Yes</b>, with backoff, or fall back to another model</td></tr>
            <tr><td>Timeout / network error</td><td>No answer in time</td><td><b>Usually yes</b>, if the call is safe to repeat</td></tr>
          </table>`
      },
      {
        heading: 'Rate limits',
        html: `
          <p>Providers limit each account (or project) on several dimensions at once, typically:</p>
          <ul>
            <li><b>Requests per minute</b> (RPM),</li>
            <li><b>Input tokens per minute</b> and <b>output tokens per minute</b> (TPM),</li>
            <li>sometimes a daily or monthly spend cap.</li>
          </ul>
          <p>Limits grow as your account builds a payment history ("usage tiers"). Hitting any limit returns <b>429</b>, usually with a <code>Retry-After</code> header saying how many seconds to wait, and headers showing how much of each limit remains. Use them: a well-behaved client slows down <b>before</b> it hits the wall.</p>
          <p>Long prompts eat token limits fast. A 50,000-token prompt sent 20 times a minute is a million input tokens per minute, which may exceed a whole account\'s limit even though it is only 20 requests.</p>`
      },
      {
        heading: 'Exponential backoff with jitter',
        html: `
          <p>When a call fails with a retryable error, wait and try again, waiting <b>longer each time</b>: for example 0.5 s, 1 s, 2 s, 4 s. This is <b>exponential backoff</b>. Stop after a few attempts (3 to 5) and report the failure.</p>
          <p>Add <b>jitter</b>: a random part of the wait. Without it, a thousand clients that all failed at the same moment all retry at the same moment, and knock the recovering service over again (a "retry storm" or "thundering herd"). With full jitter, each client waits a random time between 0 and the backoff limit, which spreads the retries out.</p>
          <p>If the server sends <code>Retry-After</code>, use it: it knows better than your formula.</p>
          <p>Official SDKs already retry a couple of times with backoff. Know what yours does, so you do not stack your own retries on top and multiply the attempts.</p>`,
        examples: [
          {
            code: `// Backoff waits for attempts 0..4, without and with full jitter
const base = 500, cap = 8000;
const rand = AI.rng(7);
for (let attempt = 0; attempt < 5; attempt++) {
  const limit = Math.min(cap, base * 2 ** attempt);
  console.log('attempt', attempt, '  plain:', limit, 'ms   jittered:', Math.round(rand() * limit), 'ms');
}`
          }
        ]
      },
      {
        heading: 'Timeouts, idempotency and fallbacks',
        html: `
          <ul>
            <li><b>Always set a timeout.</b> A request with no timeout can hang for minutes and tie up a server thread. Choose it per use: short for an autocomplete, long for a reasoning model writing a report.</li>
            <li><b>Is it safe to repeat?</b> A plain model call is: asking twice costs a little more, nothing else. A call that also <b>does</b> something (sends an email, issues a refund via a tool) is not, unless you use an <b>idempotency key</b> so the second attempt is recognised as a repeat. Chapter 7 returns to this.</li>
            <li><b>Fall back</b> when retries run out: a different model from the same provider, the same model from another provider or region, a cached answer, or a graceful message with a non-AI path ("Here are our help articles"). The best fallback is decided per feature, in advance.</li>
            <li><b>Circuit breaker.</b> If most calls to a provider have failed in the last minute, stop calling it for a while and go straight to the fallback. This protects your users\' waiting time and gives the provider room to recover. Probe occasionally to see if it is back.</li>
          </ul>`
      },
      {
        heading: 'Watching it in production',
        html: `
          <p>Retries hide problems, which is their job, but you still need to <b>see</b> them. For every call log the attempt number, the error status and the wait. Dashboards worth having:</p>
          <ul>
            <li>error rate by status and by model,</li>
            <li>retries per successful call (rising means trouble before users notice),</li>
            <li>how often fallbacks and the circuit breaker are used,</li>
            <li>remaining rate-limit headroom.</li>
          </ul>
          <p>A sudden rise in 400 errors is almost always <b>your</b> bug (a deploy that broke the request), not the provider.</p>`,
        tip: 'Run a failure drill: make the client fail every call in a test environment and check that users see the fallback, not a blank screen.'
      }
    ],
    mistakes: [
      'Retrying 400 and 401 errors, which can never succeed.',
      'Retrying immediately and in lock-step, causing a retry storm.',
      'Ignoring the Retry-After header.',
      'No timeout, so a hung request blocks a server for minutes.',
      'Wrapping the SDK\'s built-in retries in your own, multiplying attempts.',
      'Retrying calls that have side effects without an idempotency key.'
    ],
    recap: [
      'Retry 429, 5xx, overloaded and timeouts; never retry 400, 401, 403 or 404.',
      'Rate limits count requests and tokens per minute; 429 comes with Retry-After.',
      'Back off exponentially, add jitter, cap the attempts.',
      'Set timeouts, make repeated actions idempotent, and plan a fallback per feature.',
      'A circuit breaker stops hammering a failing provider; log retries and fallbacks to see trouble early.'
    ],
    exercises: [
      {
        id: 'er-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Retry or fix?',
        instructions: '<p>For each error, should your client retry automatically?</p>',
        buckets: ['Retry with backoff', 'Do not retry'],
        items: [
          { text: '429 rate_limit_error, Retry-After: 3', bucket: 'Retry with backoff', why: 'Wait 3 seconds, then try again.' },
          { text: '400 invalid_request_error: max_tokens is too large for this model', bucket: 'Do not retry', why: 'The same request fails the same way.' },
          { text: '529 overloaded_error', bucket: 'Retry with backoff', why: 'Temporary capacity problem; back off or fall back.' },
          { text: '401 authentication_error', bucket: 'Do not retry', why: 'The key is wrong or revoked; alert.' },
          { text: '503 service unavailable', bucket: 'Retry with backoff', why: 'Temporary server problem.' },
          { text: '404 model not found', bucket: 'Do not retry', why: 'Typo or retired model; fix the config.' },
          { text: 'Request timed out after 30 s (a plain question, no side effects)', bucket: 'Retry with backoff', why: 'Safe to repeat.' }
        ],
        hint: 'Would the exact same request succeed a few seconds later?'
      },
      {
        id: 'er-tpm',
        kind: 'estimate',
        title: 'Which limit bites?',
        instructions: '<p>Your account allows <b>1,000 requests</b> and <b>400,000 input tokens</b> per minute. Each request sends a <b>20,000-token</b> prompt. How many requests per minute can you actually make?</p>',
        answer: 20,
        range: [20, 20],
        unit: 'requests per minute',
        steps: '400,000 ÷ 20,000 = <b>20</b> requests per minute. The token limit bites long before the request limit. Shorter prompts or prompt caching (which often counts differently) raise it.',
        hint: 'Divide the token limit by the tokens per request.'
      },
      {
        id: 'er-retry',
        title: 'A retry helper',
        instructions: `<p>Write <code>async function withRetry(fn, { retries = 3, baseMs = 500 } = {})</code>. It calls <code>fn()</code>; on success it returns the result. On an error:</p>
          <ul>
            <li>If <code>err.retryable</code> is not <code>true</code>, or there are no retries left, throw the error.</li>
            <li>Otherwise wait, then try again. The wait is <code>err.retryAfter * 1000</code> ms if the error has <code>retryAfter</code>, else <code>baseMs * 2 ** attempt</code> (attempt counts from 0 for the first retry).</li>
          </ul>
          <p><code>retries</code> is the number of <b>extra</b> attempts, so at most <code>retries + 1</code> calls. Use <code>await sleep(ms)</code> (given) to wait. <code>AI.flaky([...])</code> makes a chat function that fails as you list.</p>`,
        starter: `const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function withRetry(fn, { retries = 3, baseMs = 500 } = {}) {
}

const chat = AI.flaky(['529', '429', 'ok']);
const t0 = Date.now();
const reply = await withRetry(() => chat({ messages: [{ role: 'user', content: 'Hi' }] }));
console.log(reply.text, '| calls:', chat.calls(), '| waited ms:', Date.now() - t0);`,
        solution: `const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function withRetry(fn, { retries = 3, baseMs = 500 } = {}) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if (err.retryable !== true || attempt >= retries) throw err;
      const wait = err.retryAfter != null ? err.retryAfter * 1000 : baseMs * 2 ** attempt;
      await sleep(wait);
    }
  }
}

const chat = AI.flaky(['529', '429', 'ok']);
const t0 = Date.now();
const reply = await withRetry(() => chat({ messages: [{ role: 'user', content: 'Hi' }] }));
console.log(reply.text, '| calls:', chat.calls(), '| waited ms:', Date.now() - t0);`,
        tests: `
          const q = { messages: [{ role: 'user', content: 'Hi' }] };
          test('returns at once when the first call works', async () => { const c = AI.flaky([]); await withRetry(() => c(q)); assertEqual(c.calls(), 1); });
          test('retries retryable errors until success', async () => { const c = AI.flaky(['500', '529', 'ok']); const r = await withRetry(() => c(q)); assertEqual(c.calls(), 3); assert(r.text, 'got a reply'); });
          test('does not retry a 400', async () => { const c = AI.flaky(['400', 'ok']); await assertRejects(() => withRetry(() => c(q))); assertEqual(c.calls(), 1); });
          test('gives up after retries + 1 calls', async () => { const c = AI.flaky(['500', '500', '500', '500', '500']); await assertRejects(() => withRetry(() => c(q), { retries: 2 })); assertEqual(c.calls(), 3); });
          test('backs off exponentially', async () => { const c = AI.flaky(['500', '500', 'ok']); const t = Date.now(); await withRetry(() => c(q), { baseMs: 100 }); const waited = Date.now() - t; assert(waited >= 300 && waited < 450, 'expected about 100 + 200 ms of waiting plus two failed calls, got ' + waited); });
          test('honours retryAfter', async () => { const c = AI.flaky(['429', 'ok'], { retryAfter: 5 }); const t = Date.now(); await withRetry(() => c(q)); assert(Date.now() - t >= 5000, 'should wait 5 s'); });
        `,
        hint: 'A loop with try/catch; in the catch, decide: throw, or sleep and go round again.'
      }
    ],
    quiz: [
      { q: 'Which error should never be retried automatically?', options: ['400 invalid request', '429 rate limited', '529 overloaded', '503 unavailable'], answer: 0, explain: 'The request itself is wrong.' },
      { q: 'Why add jitter to backoff?', options: ['To spread retries so clients do not all retry at the same moment', 'To make requests faster', 'To lower token cost', 'To satisfy the API key'], answer: 0, explain: 'It prevents retry storms.' },
      { q: 'A 429 arrives with Retry-After: 4. You should…', options: ['Wait about 4 seconds before retrying', 'Retry immediately', 'Never retry', 'Switch API keys to dodge the limit'], answer: 0, explain: 'The server is telling you when capacity returns.' },
      { q: 'Your limit is 200,000 tokens/minute and prompts are 10,000 tokens. Max requests per minute?', options: ['20', '200', '2,000', '10'], answer: 0, explain: '200,000 ÷ 10,000.' },
      { q: 'What does a circuit breaker do?', options: ['Stops calling a failing dependency for a while and uses the fallback', 'Retries forever', 'Encrypts requests', 'Shortens prompts'], answer: 0, explain: 'It protects users and the struggling service.' },
      { q: 'Retrying a call that issues a refund is safe only if…', options: ['It uses an idempotency key so repeats are recognised', 'Temperature is 0', 'It is streamed', 'The model is large'], answer: 0, explain: 'Otherwise a retry can refund twice.' }
    ],
    project: {
      id: 'er-project',
      title: 'Retries, then a fallback model',
      instructions: `<p>Combine retries with a fallback. Write <code>async function resilientChat(req, providers, opts)</code>:</p>
        <ul>
          <li><code>providers</code> is a list like <code>[{ name: 'primary', chat }, { name: 'backup', chat }]</code>.</li>
          <li>Try each provider in order using your <code>withRetry</code> from the practice task (it is provided again in the starter, with <code>opts</code> passed through).</li>
          <li>If a provider fails with a <b>non-retryable</b> error (<code>err.retryable !== true</code>), throw it straight away: another provider will reject a bad request too.</li>
          <li>If it fails with retryable errors after its retries, move to the next provider.</li>
          <li>Return <code>{ text, provider }</code> with the name of the provider that answered. If all fail, throw <code>new Error('all providers failed')</code>.</li>
        </ul>`,
      starter: `const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function withRetry(fn, { retries = 3, baseMs = 500 } = {}) {
  for (let attempt = 0; ; attempt++) {
    try { return await fn(); }
    catch (err) {
      if (err.retryable !== true || attempt >= retries) throw err;
      await sleep(err.retryAfter != null ? err.retryAfter * 1000 : baseMs * 2 ** attempt);
    }
  }
}

async function resilientChat(req, providers, opts) {
}

const req = { messages: [{ role: 'user', content: 'Hello' }] };
const providers = [
  { name: 'primary', chat: AI.flaky(['529', '529', '529']) },
  { name: 'backup', chat: AI.flaky([]) }
];
console.log(await resilientChat(req, providers, { retries: 2, baseMs: 100 }));`,
      solution: `const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function withRetry(fn, { retries = 3, baseMs = 500 } = {}) {
  for (let attempt = 0; ; attempt++) {
    try { return await fn(); }
    catch (err) {
      if (err.retryable !== true || attempt >= retries) throw err;
      await sleep(err.retryAfter != null ? err.retryAfter * 1000 : baseMs * 2 ** attempt);
    }
  }
}

async function resilientChat(req, providers, opts) {
  for (const p of providers) {
    try {
      const reply = await withRetry(() => p.chat(req), opts);
      return { text: reply.text, provider: p.name };
    } catch (err) {
      if (err.retryable !== true) throw err;
    }
  }
  throw new Error('all providers failed');
}

const req = { messages: [{ role: 'user', content: 'Hello' }] };
const providers = [
  { name: 'primary', chat: AI.flaky(['529', '529', '529']) },
  { name: 'backup', chat: AI.flaky([]) }
];
console.log(await resilientChat(req, providers, { retries: 2, baseMs: 100 }));`,
      tests: `
        const req = { messages: [{ role: 'user', content: 'Hello' }] };
        const o = { retries: 2, baseMs: 10 };
        test('uses the primary when it works', async () => assertEqual((await resilientChat(req, [{ name: 'a', chat: AI.flaky(['500', 'ok']) }, { name: 'b', chat: AI.flaky([]) }], o)).provider, 'a'));
        test('falls back after retries run out', async () => { const a = AI.flaky(['529', '529', '529']); const r = await resilientChat(req, [{ name: 'a', chat: a }, { name: 'b', chat: AI.flaky([]) }], o); assertEqual([r.provider, a.calls()], ['b', 3]); });
        test('returns the reply text', async () => assertEqual((await resilientChat(req, [{ name: 'a', chat: AI.flaky([]) }], o)).text, (await AI.chat(req)).text));
        test('a bad request is not passed to the backup', async () => { const b = AI.flaky([]); await assertRejects(() => resilientChat(req, [{ name: 'a', chat: AI.flaky(['400']) }, { name: 'b', chat: b }], o)); assertEqual(b.calls(), 0); });
        test('all failing throws', async () => assertRejects(() => resilientChat(req, [{ name: 'a', chat: AI.flaky(['500', '500', '500']) }, { name: 'b', chat: AI.flaky(['529', '529', '529']) }], o), 'all providers failed'));
      `,
      hint: 'Loop over providers with try/catch; rethrow non-retryable errors, otherwise continue to the next.'
    }
  });
})();
