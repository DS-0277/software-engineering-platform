// Frameworks, Libraries & Tools · Chapter 19 · APIs, data access and integration libraries

window.LESSONS.push({
  id: 'httpclients',
  title: 'HTTP clients: fetch, axios, httpx, timeouts, retries and circuit breakers',
  summary: 'Calling other services safely: fetch and its wrappers (axios, ky, ofetch), Python\'s requests and httpx, base URLs and interceptors, timeouts, retries with exponential backoff and jitter, which errors to retry, idempotency keys, and circuit breakers.',
  sections: [
    { heading: 'The problem', html: `<p>Almost every backend calls other APIs: payments, email, maps, other internal services. Networks fail in boring ways: slow responses, dropped connections, 502s during a partner's deploy, 429 rate limits. A client with no timeout can hang a request forever; a client that retries everything can charge a card twice or hammer a struggling service. HTTP client libraries and a few patterns handle this.</p>${BACKEND_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>Clients</b>: <code>fetch</code> is built into browsers, Node, Bun and Deno; axios, ky and ofetch add base URLs, JSON by default, interceptors and errors on non-2xx. Python: requests (sync), httpx (sync + async). Java: the JDK HttpClient, OkHttp, Spring's RestClient/WebClient.</li><li><b>Timeouts</b>: always set one (connect + total). <code>fetch(url, { signal: AbortSignal.timeout(3000) })</code>.</li><li><b>Errors</b>: <code>fetch</code> only rejects on network errors; a 500 resolves with <code>res.ok === false</code>, so check it.</li><li><b>Retries</b>: retry network errors, timeouts, 502/503/504 and 429 (respecting <code>Retry-After</code>); do <b>not</b> retry 400/401/403/404/422. Wait with <b>exponential backoff + jitter</b> (100 ms, 200 ms, 400 ms… plus randomness) so clients don't retry in lockstep.</li><li><b>Idempotency</b>: GET, PUT and DELETE are safe to repeat; for POST send an <code>Idempotency-Key</code> header so the server can return the first result instead of acting twice.</li><li><b>Circuit breaker</b>: after N consecutive failures, stop calling for a cool-down and fail fast; then let one trial request through ("half-open").</li></ul><p>Watch a retrying client in the widget; the picture summarises the patterns.</p>` },
    { heading: 'Under the hood', html: `<p>Clients keep TCP/TLS connections open and reuse them (keep-alive pools: undici in Node, httpx's pool), which is why you should create one client per base URL and reuse it rather than per request. Retries multiply load: with 3 attempts at each of 3 layers, one user click can become 27 calls ("retry storms"), so retry at one layer only and cap total time with a deadline. Many SDKs (Stripe, AWS) already retry with backoff and idempotency built in.</p>` },
    { heading: 'Worked example', html: `<pre><code>class HttpError extends Error { constructor(res, body) { super(\`HTTP \${res.status}\`); this.status = res.status; this.body = body; } }
const RETRYABLE = new Set([429, 502, 503, 504]);

export async function request(path, { method = 'GET', body, retries = 3, timeoutMs = 3000, idempotencyKey } = {}) {
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch('https://api.partner.com' + path, {
        method, body: body &amp;&amp; JSON.stringify(body),
        headers: { 'content-type': 'application/json', ...(idempotencyKey &amp;&amp; { 'idempotency-key': idempotencyKey }) },
        signal: AbortSignal.timeout(timeoutMs)
      });
      if (res.ok) return res.status === 204 ? null : res.json();
      if (!RETRYABLE.has(res.status) || attempt &gt;= retries) throw new HttpError(res, await res.text());
      const after = Number(res.headers.get('retry-after')) * 1000;
      await sleep(after || backoff(attempt));
    } catch (e) {
      if (e instanceof HttpError || attempt &gt;= retries) throw e;      // network error / timeout → retry
      await sleep(backoff(attempt));
    }
  }
}
const backoff = (n) =&gt; 100 * 2 ** n + Math.random() * 100;          // 100, 200, 400 … + jitter

# Python (httpx)
client = httpx.AsyncClient(base_url='https://api.partner.com', timeout=3.0)
r = await client.post('/charges', json=payload, headers={'Idempotency-Key': key})
r.raise_for_status()</code></pre>` },
    { heading: 'In real tools', html: `<p>Node: fetch (undici), axios, ky, ofetch, got; retry helpers p-retry, axios-retry; circuit breakers opossum, cockatiel. Python: httpx, requests + urllib3 Retry, tenacity (retries), aiobreaker/pybreaker. Java: Resilience4j. Service meshes (Istio, Linkerd) can do retries and timeouts outside your code. Mocking for tests: MSW, nock, respx, WireMock.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>No timeout.</li><li>Treating a resolved <code>fetch</code> as success without checking <code>res.ok</code>.</li><li>Retrying non-idempotent POSTs without an idempotency key.</li><li>Retrying 4xx errors; retrying instantly in a tight loop.</li><li>Creating a new client (and connection) per request.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>One configured client per service with base URL, timeout and auth.</li><li>Retry only transient failures, with backoff, jitter and a cap.</li><li>Idempotency keys on mutating calls.</li><li>Circuit breakers and fallbacks for non-critical dependencies.</li></ol>` }
  ],
  recap: [
    'Always set timeouts; fetch does not throw on HTTP errors.',
    'Retry network errors, timeouts, 429 and 502–504; not other 4xx.',
    'Exponential backoff with jitter; honour Retry-After.',
    'Idempotency keys make POST retries safe.',
    'Circuit breakers fail fast when a dependency is down.'
  ],
  exercises: [
    {
      id: 'hc-retry', title: 'A retrying HTTP client',
      instructions: '<p>Write <code>createClient({ fetch, sleep, baseUrl, retries = 3 })</code> returning <code>{ get(path), post(path, body, { idempotencyKey }) }</code>. <code>fetch</code> and <code>sleep(ms)</code> are injected (fakes in the tests). Rules:</p><ul><li>Successful responses (<code>res.ok</code>) resolve with <code>await res.json()</code>.</li><li>Retry on a thrown network error, and on status 429, 502, 503, 504, up to <code>retries</code> extra attempts. Before retry <i>n</i> (0-based) wait <code>100 * 2 ** n</code> ms, but for 429 with a <code>retry-after</code> header (seconds) wait that many seconds × 1000 instead.</li><li>Other statuses, or retries used up: throw an Error with message <code>\'HTTP &lt;status&gt;\'</code> and a <code>status</code> property. Network errors after the last retry are rethrown as is.</li><li><code>post</code> sends <code>method: \'POST\'</code>, a JSON string body, <code>content-type: application/json</code> and, if given, an <code>idempotency-key</code> header (the same key on every attempt).</li></ul>',
      starter: `function createClient({ fetch, sleep, baseUrl, retries = 3 }) {
  return {
    async get(path) { return (await fetch(baseUrl + path)).json(); },
    async post(path, body) { return (await fetch(baseUrl + path, { method: 'POST', body })).json(); }
  };
}`,
      solution: `function createClient({ fetch, sleep, baseUrl, retries = 3 }) {
  const RETRY = new Set([429, 502, 503, 504]);
  async function call(path, init = {}) {
    for (let attempt = 0; ; attempt++) {
      let res;
      try { res = await fetch(baseUrl + path, init); }
      catch (e) { if (attempt >= retries) throw e; await sleep(100 * 2 ** attempt); continue; }
      if (res.ok) return res.json();
      if (!RETRY.has(res.status) || attempt >= retries) { const e = new Error('HTTP ' + res.status); e.status = res.status; throw e; }
      const ra = res.status === 429 && res.headers.get('retry-after');
      await sleep(ra ? Number(ra) * 1000 : 100 * 2 ** attempt);
    }
  }
  return {
    get: path => call(path, { method: 'GET' }),
    post: (path, body, { idempotencyKey } = {}) => {
      const headers = { 'content-type': 'application/json' };
      if (idempotencyKey) headers['idempotency-key'] = idempotencyKey;
      return call(path, { method: 'POST', body: JSON.stringify(body), headers });
    }
  };
}`,
      tests: `
        function fake(script) {
          const calls = [];
          const fetch = async (url, init = {}) => {
            calls.push({ url, init });
            const step = script.shift();
            if (step instanceof Error) throw step;
            const headers = new Map(Object.entries(step.headers || {}));
            return { ok: step.status < 300, status: step.status, headers: { get: k => headers.get(k) ?? null }, json: async () => step.body };
          };
          const waits = [];
          return { fetch, sleep: async ms => { waits.push(ms); }, calls, waits };
        }
        test('success', async () => { const f = fake([{ status: 200, body: { id: 1 } }]); const c = createClient({ ...f, baseUrl: 'https://p.io' }); assertEqual(await c.get('/x'), { id: 1 }); assertEqual(f.calls[0].url, 'https://p.io/x'); });
        test('retries 503 with backoff', async () => { const f = fake([{ status: 503 }, { status: 503 }, { status: 200, body: 'ok' }]); assertEqual(await createClient({ ...f, baseUrl: '' }).get('/x'), 'ok'); assertEqual(f.waits, [100, 200]); });
        test('network error retried', async () => { const f = fake([new TypeError('fetch failed'), { status: 200, body: 1 }]); assertEqual(await createClient({ ...f, baseUrl: '' }).get('/x'), 1); });
        test('429 honours Retry-After', async () => { const f = fake([{ status: 429, headers: { 'retry-after': '2' } }, { status: 200, body: 1 }]); await createClient({ ...f, baseUrl: '' }).get('/x'); assertEqual(f.waits, [2000]); });
        test('404 not retried', async () => { const f = fake([{ status: 404 }]); let err; try { await createClient({ ...f, baseUrl: '' }).get('/x'); } catch (e) { err = e; } assertEqual([err.message, err.status, f.calls.length], ['HTTP 404', 404, 1]); });
        test('gives up after retries', async () => { const f = fake([{ status: 502 }, { status: 502 }, { status: 502 }]); let err; try { await createClient({ ...f, baseUrl: '', retries: 2 }).get('/x'); } catch (e) { err = e; } assertEqual([err.message, f.calls.length, f.waits], ['HTTP 502', 3, [100, 200]]); });
        test('post with the same idempotency key on every attempt', async () => { const f = fake([{ status: 504 }, { status: 201, body: { charged: true } }]); const r = await createClient({ ...f, baseUrl: '' }).post('/charges', { amount: 96 }, { idempotencyKey: 'ord-981' }); assertEqual(r, { charged: true }); assertEqual(f.calls.map(c => [c.init.method, c.init.body, c.init.headers['idempotency-key']]), [['POST', '{"amount":96}', 'ord-981'], ['POST', '{"amount":96}', 'ord-981']]); });
      `,
      hint: 'A for loop over attempts; try/catch around fetch for network errors; decide retry vs throw from the status.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'hc-retryable', title: 'Retry or not?',
      instructions: '<p>Should a client automatically retry after each of these?</p>',
      buckets: ['Retry (with backoff)', 'Do not retry'],
      items: [
        { text: '503 Service Unavailable during a partner deploy', bucket: 'Retry (with backoff)', why: 'Transient.' },
        { text: '422 "card number invalid"', bucket: 'Do not retry', why: 'Same input, same answer.' },
        { text: 'Connection reset by peer', bucket: 'Retry (with backoff)', why: 'Network blip.' },
        { text: '429 Too Many Requests with Retry-After: 5', bucket: 'Retry (with backoff)', why: 'Wait 5 s first.' },
        { text: '401 Unauthorized', bucket: 'Do not retry', why: 'Refresh the token instead, then try once.' },
        { text: 'POST /charges timed out, no idempotency key', bucket: 'Do not retry', why: 'Might charge twice; check status or use a key.' }
      ],
      hint: 'Will the same request plausibly succeed later, and is it safe to repeat?'
    }
  ],
  quiz: [
    { q: 'fetch() resolves for a 500 response. How do you detect failure?', options: ['Check res.ok or res.status', 'It throws automatically', 'Look at res.body only'], answer: 0, explain: 'Only network errors reject.' },
    { q: 'Jitter in backoff means:', options: ['Adding randomness so many clients don\'t retry at the same moment', 'Retrying immediately', 'Shorter timeouts'], answer: 0, explain: 'Avoids thundering herds.' },
    { q: 'An Idempotency-Key header lets:', options: ['The server return the first result for a repeated request instead of acting twice', 'The client skip auth', 'Caching in the browser'], answer: 0, explain: 'Safe POST retries.' },
    { q: 'A circuit breaker in the "open" state:', options: ['Fails calls immediately without contacting the dependency', 'Sends every call twice', 'Increases timeouts'], answer: 0, explain: 'Then half-open tries one.' },
    { q: 'Python\'s async HTTP client commonly used with FastAPI is:', options: ['httpx', 'requests', 'urllib only'], answer: 0, explain: 'httpx.AsyncClient.' }
  ],
  project: {
    id: 'hc-project', title: 'Integrate a flaky shipping API',
    kind: 'decision',
    instructions: '<p>Checkout must get shipping quotes from a partner API that is usually 200 ms but sometimes takes 10 s or returns 503 for a minute. Design the client: timeouts, retries, circuit breaker, fallback, monitoring.</p>',
    prompts: [{ label: 'Client policy.', rows: 5 }, { label: 'Fallback and monitoring.', rows: 3 }],
    checklist: ['Timeout ~800 ms (well above p99, far below user patience).', '1–2 retries on 503/timeout with backoff; total deadline ~2 s.', 'Circuit breaker opens after N failures, half-open after 30 s.', 'Fallback: cached or flat-rate quote marked as estimate.', 'Metrics: latency, error rate, breaker state; alert.'],
    model: '<p>Shared client with base URL and a 800 ms timeout; retry once on timeout/503/502 with ~150 ms backoff + jitter, and an overall 2 s deadline for the quote step. A breaker opens after 5 consecutive failures for 30 s, then half-opens with one trial request. When open or exhausted, fall back to the last cached quote for that region or a flat rate labelled "estimate", so checkout continues. Record latency histogram, error codes, retries and breaker transitions; alert when the breaker opens or fallback rate exceeds 5%.</p>',
    hint: 'Bound the time, limit retries, degrade gracefully.'
  }
});

window.LESSONS.push({
  id: 'openapi',
  title: 'OpenAPI and contract-first APIs: specs, docs, generated clients and validation',
  summary: 'Describe an HTTP API once in an OpenAPI document and generate docs, client SDKs, server stubs, request validation and mocks from it. Code-first (generated from Fastify, FastAPI, NestJS, Spring) vs design-first, versioning and breaking changes.',
  sections: [
    { heading: 'The problem', html: `<p>An API used by a frontend, two mobile apps and three partners needs a contract everyone can read and tools can check. Without it, docs drift from the code, clients guess field names, and a renamed field breaks an app in production. OpenAPI is the standard format for describing HTTP APIs, and a whole ecosystem of libraries works from it.</p>${BACKEND_NOTE}` },
    { heading: 'How it works', html: `<ul><li>An <b>OpenAPI document</b> (YAML or JSON, version 3.1) lists <code>paths</code> (<code>/orders/{id}</code>) with operations (get, post), <code>parameters</code> (path, query, header), <code>requestBody</code>, <code>responses</code> per status, and reusable <code>components/schemas</code> (JSON Schema), plus security schemes.</li><li><b>Code-first</b>: the framework generates the spec from your code (FastAPI, Fastify + @fastify/swagger, NestJS + @nestjs/swagger, Spring springdoc, ASP.NET, drf-spectacular).</li><li><b>Design-first</b>: write the spec, review it, then generate server stubs and clients, and validate requests against it at runtime.</li><li><b>Tools</b>: Swagger UI, Redoc, Scalar (docs); openapi-typescript, Orval, openapi-generator, Kiota (clients); Prism (mock server); Spectral (lint); oasdiff (breaking-change detection in CI).</li></ul><p>Edit a route in the widget and watch the spec and a generated TypeScript type update.</p>` },
    { heading: 'Under the hood', html: `<p>OpenAPI schemas are JSON Schema, the same format Fastify and Pydantic validators use, which is why frameworks can derive one from the other. Generated clients turn each operation into a typed function (<code>getOrder({ id })</code> returning <code>Promise&lt;Order&gt;</code>) so a field rename becomes a compile error in the client, not a production bug. Breaking changes: removing or renaming fields, adding required inputs, changing types or status codes. Additive changes (new optional fields, new endpoints) are safe; clients must ignore unknown fields.</p>` },
    { heading: 'Worked example', html: `<pre><code>openapi: 3.1.0
info: { title: Shop API, version: 1.4.0 }
paths:
  /orders/{orderId}:
    get:
      operationId: getOrder
      parameters:
        - { name: orderId, in: path, required: true, schema: { type: integer } }
      responses:
        '200': { description: The order, content: { application/json: { schema: { $ref: '#/components/schemas/Order' } } } }
        '404': { description: Not found, content: { application/json: { schema: { $ref: '#/components/schemas/Problem' } } } }
components:
  schemas:
    Order:
      type: object
      required: [id, status, total]
      properties:
        id: { type: integer }
        status: { type: string, enum: [pending, paid, shipped] }
        total: { type: number }

# generate a typed client
$ npx openapi-typescript openapi.yaml -o src/api/schema.d.ts
// then, with openapi-fetch:
const { data, error } = await client.GET('/orders/{orderId}', { params: { path: { orderId: 42 } } });
//      ^? Order | undefined (typed from the spec)</code></pre>` },
    { heading: 'In real tools', html: `<p>Swagger UI / Redoc / Scalar for docs, Stoplight and SwaggerHub for design, openapi-typescript + openapi-fetch, Orval (React Query hooks), hey-api, openapi-generator (many languages), Kiota (Microsoft), Prism (mocks), Spectral (style rules), oasdiff / openapi-diff (breaking changes), Schemathesis (property-based API tests from the spec). AsyncAPI is the equivalent for event-driven APIs.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>A spec written once and never updated (generate it or test against it).</li><li>Missing error responses in the spec.</li><li>Breaking changes shipped without a version bump or deprecation.</li><li>Hand-writing clients that duplicate the spec.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>One source of truth: generate the spec from code or code from the spec.</li><li>Lint the spec and diff it in CI to catch breaking changes.</li><li>Generate typed clients for frontends and partners.</li><li>Version with care: additive changes, deprecations, then new versions.</li></ol>` }
  ],
  recap: [
    'OpenAPI describes paths, parameters, bodies, responses and schemas.',
    'Code-first frameworks generate it; design-first teams write it first.',
    'From one spec: docs, typed clients, mocks, validation.',
    'Schemas are JSON Schema.',
    'Detect breaking changes in CI.'
  ],
  exercises: [
    {
      id: 'oa-generate', title: 'Generate OpenAPI paths from routes',
      instructions: '<p>Write <code>toOpenApi(routes)</code>. Each route: <code>{ method, path, operationId, query?, body?, responses }</code> with Express-style paths (<code>/orders/:orderId</code>). Return <code>{ openapi: \'3.1.0\', paths }</code> where:</p><ul><li>Paths use OpenAPI syntax: <code>/orders/{orderId}</code>; several methods on the same path share one entry; methods are lower-case keys.</li><li>Each operation has <code>operationId</code>, <code>parameters</code>: first path params in order (<code>{ name, in: \'path\', required: true, schema: { type: \'string\' } }</code>, or the type from <code>route.paramTypes[name]</code> if given), then each query param from <code>query</code> (an object name → <code>{ type, required? }</code>) as <code>{ name, in: \'query\', required: !!required, schema: { type } }</code>.</li><li>If <code>body</code> is set: <code>requestBody: { required: true, content: { \'application/json\': { schema: body } } }</code>.</li><li><code>responses</code>: for each status → <code>{ description, content: { \'application/json\': { schema } } }</code> from <code>{ status: { description, schema } }</code>; omit <code>content</code> when there is no schema.</li><li>Omit <code>parameters</code> when empty.</li></ul>',
      starter: `function toOpenApi(routes) {
  const paths = {};
  for (const r of routes) paths[r.path] = { [r.method]: { operationId: r.operationId } };
  return { openapi: '3.1.0', paths };
}`,
      solution: `function toOpenApi(routes) {
  const paths = {};
  for (const r of routes) {
    const names = [];
    const p = r.path.replace(/:(\\w+)/g, (_, n) => { names.push(n); return '{' + n + '}'; });
    const op = { operationId: r.operationId };
    const params = names.map(n => ({ name: n, in: 'path', required: true, schema: { type: (r.paramTypes && r.paramTypes[n]) || 'string' } }));
    for (const [name, q] of Object.entries(r.query || {})) params.push({ name, in: 'query', required: !!q.required, schema: { type: q.type } });
    if (params.length) op.parameters = params;
    if (r.body) op.requestBody = { required: true, content: { 'application/json': { schema: r.body } } };
    op.responses = {};
    for (const [status, res] of Object.entries(r.responses)) {
      op.responses[status] = { description: res.description };
      if (res.schema) op.responses[status].content = { 'application/json': { schema: res.schema } };
    }
    (paths[p] = paths[p] || {})[r.method.toLowerCase()] = op;
  }
  return { openapi: '3.1.0', paths };
}`,
      tests: `
        const Order = { $ref: '#/components/schemas/Order' };
        const spec = toOpenApi([
          { method: 'GET', path: '/orders/:orderId', operationId: 'getOrder', paramTypes: { orderId: 'integer' }, responses: { 200: { description: 'The order', schema: Order }, 404: { description: 'Not found' } } },
          { method: 'DELETE', path: '/orders/:orderId', operationId: 'deleteOrder', responses: { 204: { description: 'Deleted' } } },
          { method: 'GET', path: '/orders', operationId: 'listOrders', query: { status: { type: 'string' }, limit: { type: 'integer', required: true } }, responses: { 200: { description: 'Orders', schema: { type: 'array', items: Order } } } },
          { method: 'POST', path: '/orders', operationId: 'createOrder', body: { $ref: '#/components/schemas/OrderIn' }, responses: { 201: { description: 'Created', schema: Order } } }
        ]);
        test('paths converted and grouped', () => assertEqual(Object.keys(spec.paths), ['/orders/{orderId}', '/orders']));
        test('methods share a path', () => assertEqual(Object.keys(spec.paths['/orders/{orderId}']), ['get', 'delete']));
        test('path param with type', () => assertEqual(spec.paths['/orders/{orderId}'].get.parameters, [{ name: 'orderId', in: 'path', required: true, schema: { type: 'integer' } }]));
        test('responses with and without content', () => assertEqual(spec.paths['/orders/{orderId}'].get.responses, { 200: { description: 'The order', content: { 'application/json': { schema: Order } } }, 404: { description: 'Not found' } }));
        test('query params', () => assertEqual(spec.paths['/orders'].get.parameters, [{ name: 'status', in: 'query', required: false, schema: { type: 'string' } }, { name: 'limit', in: 'query', required: true, schema: { type: 'integer' } }]));
        test('request body, no empty parameters', () => { const op = spec.paths['/orders'].post; assertEqual(op.requestBody, { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/OrderIn' } } } }); assertEqual('parameters' in op, false); });
        test('version', () => assertEqual(spec.openapi, '3.1.0'));
      `,
      hint: 'Replace :name with {name} while collecting names; build the operation object step by step; group by converted path.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'oa-breaking', title: 'Breaking or safe?',
      instructions: '<p>Which changes to a published API can break existing clients?</p>',
      buckets: ['Breaking', 'Safe (additive)'],
      items: [
        { text: 'Rename the response field "total" to "totalAmount"', bucket: 'Breaking', why: 'Clients read "total".' },
        { text: 'Add an optional "giftMessage" field to the request body', bucket: 'Safe (additive)', why: 'Old clients just don\'t send it.' },
        { text: 'Make the "phone" request field required', bucket: 'Breaking', why: 'Old clients don\'t send it.' },
        { text: 'Add a new endpoint GET /orders/{id}/invoice', bucket: 'Safe (additive)', why: 'Nothing existing changes.' },
        { text: 'Change "id" from integer to string', bucket: 'Breaking', why: 'Type change.' },
        { text: 'Add a "currency" field to the response', bucket: 'Safe (additive)', why: 'If clients ignore unknown fields.' }
      ],
      hint: 'Would an old client still send valid requests and read responses correctly?'
    }
  ],
  quiz: [
    { q: 'In OpenAPI, the path for Express\'s /orders/:id is written:', options: ['/orders/{id}', '/orders/:id', '/orders/<id>'], answer: 0, explain: 'Curly braces.' },
    { q: 'Which frameworks generate OpenAPI from code?', options: ['FastAPI, Fastify (+swagger), NestJS (+swagger), Spring (springdoc)', 'Only Express by default', 'None'], answer: 0, explain: 'Code-first.' },
    { q: 'openapi-typescript is used to:', options: ['Generate TypeScript types from a spec', 'Run a database', 'Lint CSS'], answer: 0, explain: 'Typed clients.' },
    { q: 'Prism (Stoplight) can:', options: ['Run a mock server from a spec', 'Compile Java', 'Host Git'], answer: 0, explain: 'Frontends can start before the backend.' },
    { q: 'A breaking change detector like oasdiff is best run:', options: ['In CI on every pull request', 'Once a year', 'Only in production'], answer: 0, explain: 'Catch it before merge.' }
  ],
  project: {
    id: 'oa-project', title: 'Introduce a contract for a partner API',
    kind: 'decision',
    instructions: '<p>Partners integrate with your Express API from hand-written docs that are often wrong. Plan the move to an OpenAPI contract: how it is produced, published, tested, versioned and how partners consume it.</p>',
    prompts: [{ label: 'Producing and testing the spec.', rows: 5 }, { label: 'Publishing and versioning.', rows: 4 }],
    checklist: ['Choose design-first (write spec) or code-first (Zod/route schemas → spec).', 'Validate requests/responses against it in tests (or runtime).', 'Lint (Spectral) + breaking-change diff (oasdiff) in CI.', 'Publish docs (Redoc/Scalar) and generated SDKs.', 'Semantic versioning, deprecation headers and timelines.'],
    model: '<p>For an existing Express API, go code-first with Zod schemas per route (zod-to-openapi or a migration to Fastify/NestJS schemas) so the spec can\'t drift. Contract tests run Schemathesis or response validation against the spec. CI lints with Spectral and fails PRs that introduce breaking changes per oasdiff unless the major version changes. Publish docs with Scalar at /docs, a downloadable spec, and generated TypeScript/Python SDKs. Changes are additive within v1; removals get a Deprecation header and a 6-month notice before v2.</p>',
    hint: 'One source of truth, checked in CI.'
  }
});

window.LESSONS.push({
  id: 'graphqltrpc',
  title: 'GraphQL and tRPC: other ways to shape an API',
  summary: 'GraphQL lets clients ask for exactly the fields they need through one endpoint, with a typed schema, resolvers and the N+1 problem solved by DataLoader. tRPC gives TypeScript monorepos end-to-end types with no schema file. When to use REST, GraphQL or tRPC.',
  sections: [
    { heading: 'The problem', html: `<p>REST endpoints return fixed shapes. A mobile screen that shows an order, its items, and each product's image might need three requests (under-fetching) or get huge responses it mostly ignores (over-fetching). GraphQL and tRPC are two answers: GraphQL lets the client describe the shape it wants; tRPC lets a TypeScript client call server functions with shared types.</p>${BACKEND_NOTE}` },
    { heading: 'How it works', html: `<p><b>GraphQL</b></p><ul><li>A <b>schema</b> in SDL defines types (<code>type Order { id: ID!, items: [Item!]!, customer: User }</code>) and entry points (<code>Query</code>, <code>Mutation</code>, <code>Subscription</code>).</li><li>Clients send a <b>query</b> to one endpoint (<code>POST /graphql</code>) naming exactly the fields they want; the response mirrors that shape.</li><li><b>Resolvers</b> are functions per field; the server walks the query and calls them.</li><li><b>N+1</b>: resolving <code>product</code> for 50 items calls 50 lookups; <b>DataLoader</b> batches them into one query per tick and caches per request.</li><li>Errors come back in an <code>errors</code> array, usually with HTTP 200.</li></ul><p><b>tRPC</b></p><ul><li>Define procedures on the server (<code>getOrder: publicProcedure.input(z.object({ id: z.number() })).query(…)</code>); the client imports the router's <i>type</i> and calls <code>trpc.getOrder.query({ id: 42 })</code> with full autocomplete. No codegen, no schema file; only works when client and server share TypeScript (monorepos, Next.js).</li></ul><p>Compare request counts and payloads in the widget; the 3D lab sends one screen's data through REST, GraphQL and gRPC.</p>` },
    { heading: 'Under the hood', html: `<p>A GraphQL server parses the query into an AST, validates it against the schema, then executes it: for each selected field it calls the resolver with the parent object, arguments and a per-request context (where DataLoaders live). Because clients can write arbitrary queries, production servers limit depth and cost, and often allow only <b>persisted queries</b> (pre-registered hashes). HTTP caching is harder than REST (one POST endpoint), so clients cache normalised objects by id (Apollo Client, urql, Relay). tRPC is plain HTTP + JSON under the hood: queries are GET, mutations POST, batched over one request.</p>` },
    { heading: 'Worked example', html: `<pre><code># schema.graphql
type Query { order(id: ID!): Order }
type Order { id: ID!, status: String!, items: [Item!]! }
type Item { quantity: Int!, product: Product! }
type Product { id: ID!, name: String!, imageUrl: String }

# the client asks for exactly this
query OrderScreen { order(id: "981") { status items { quantity product { name imageUrl } } } }

// resolvers (graphql-yoga / Apollo Server)
const resolvers = {
  Query: { order: (_, { id }, ctx) =&gt; ctx.orders.findById(id) },
  Order: { items: (order, _, ctx) =&gt; ctx.items.forOrder(order.id) },
  Item:  { product: (item, _, ctx) =&gt; ctx.loaders.product.load(item.productId) }   // batched
};
// context per request:
const loaders = { product: new DataLoader(ids =&gt; products.findByIds(ids)) };   // 1 query for all items

// tRPC
export const appRouter = router({
  order: publicProcedure.input(z.object({ id: z.number() })).query(({ input }) =&gt; orders.get(input.id))
});
export type AppRouter = typeof appRouter;
// client
const order = await trpc.order.query({ id: 981 });   // typed from AppRouter</code></pre>` },
    { heading: 'In real tools', html: `<p>GraphQL servers: Apollo Server, GraphQL Yoga, Mercurius (Fastify), NestJS GraphQL, Strawberry and Graphene (Python), graphql-java/DGS, Hot Chocolate (.NET). Hosted/derived: Hasura, PostGraphile, AWS AppSync. Clients: Apollo Client, urql, Relay; codegen with GraphQL Code Generator. Federation (Apollo, Cosmo) joins many services into one graph. tRPC with Next.js or a monorepo; similar ideas: oRPC, Hono RPC, ts-rest (contract + REST).</p>` },
    { heading: 'Common mistakes', html: `<ul><li>No DataLoader: N+1 queries per field.</li><li>No depth/cost limits: one nested query takes the server down.</li><li>Field-level authorisation forgotten (any client can ask for any field).</li><li>Using tRPC for a public API consumed by other languages.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>REST + OpenAPI for public and partner APIs; GraphQL when many clients need flexible shapes over a rich graph; tRPC inside a TypeScript monorepo.</li><li>DataLoader per request, cost limits, persisted queries.</li><li>Authorisation in resolvers or a shared service layer.</li><li>Keep business logic in services; resolvers are thin like controllers.</li></ol>` }
  ],
  recap: [
    'GraphQL: one endpoint, typed schema, clients choose fields, resolvers per field.',
    'DataLoader batches and caches lookups per request to avoid N+1.',
    'Limit query depth/cost; consider persisted queries.',
    'tRPC: end-to-end TypeScript types without a schema file.',
    'REST + OpenAPI remains best for public APIs and HTTP caching.'
  ],
  exercises: [
    {
      id: 'gq-loader', title: 'Build a DataLoader',
      instructions: '<p>Write <code>createLoader(batchFn)</code> returning <code>{ load(key), clear(key) }</code>, like the dataloader package:</p><ul><li>All <code>load</code> calls made in the same tick are collected and <code>batchFn(keys)</code> is called <b>once</b> with the unique keys in first-requested order (schedule the batch with <code>queueMicrotask</code> or <code>Promise.resolve().then</code>).</li><li><code>batchFn</code> returns a promise of an array of the same length as <code>keys</code>, in the same order; an element that is an <code>Error</code> rejects only that key\'s load.</li><li>Results are cached per key: a later <code>load</code> of a known key returns the cached promise without calling <code>batchFn</code>. <code>clear(key)</code> removes it.</li><li>If <code>batchFn</code> returns an array of the wrong length, every load of that batch rejects with <code>Error(\'batchFn must return an array of the same length as keys\')</code>.</li></ul>',
      starter: `function createLoader(batchFn) {
  return {
    load(key) { return batchFn([key]).then(r => r[0]); },
    clear(key) {}
  };
}`,
      solution: `function createLoader(batchFn) {
  const cache = new Map();
  let queue = null;
  function dispatch(batch) {
    const keys = batch.map(b => b.key);
    Promise.resolve().then(() => batchFn(keys)).then(values => {
      if (!Array.isArray(values) || values.length !== keys.length) throw new Error('batchFn must return an array of the same length as keys');
      batch.forEach((b, i) => values[i] instanceof Error ? b.reject(values[i]) : b.resolve(values[i]));
    }).catch(err => batch.forEach(b => b.reject(err)));
  }
  return {
    load(key) {
      if (cache.has(key)) return cache.get(key);
      let resolve, reject;
      const p = new Promise((res, rej) => { resolve = res; reject = rej; });
      cache.set(key, p);
      if (!queue) { queue = []; const q = queue; queueMicrotask(() => { queue = null; dispatch(q); }); }
      queue.push({ key, resolve, reject });
      return p;
    },
    clear(key) { cache.delete(key); }
  };
}`,
      tests: `
        function setup(db = { 1: 'Oak bowl', 2: 'Linen cloth', 3: 'Stool' }) { const calls = []; const loader = createLoader(async keys => { calls.push(keys); return keys.map(k => k in db ? db[k] : new Error('No product ' + k)); }); return { loader, calls }; }
        test('batches one tick into one call', async () => { const { loader, calls } = setup(); const r = await Promise.all([loader.load(2), loader.load(1), loader.load(3)]); assertEqual([r, calls], [['Linen cloth', 'Oak bowl', 'Stool'], [[2, 1, 3]]]); });
        test('deduplicates keys', async () => { const { loader, calls } = setup(); await Promise.all([loader.load(1), loader.load(1), loader.load(2)]); assertEqual(calls, [[1, 2]]); });
        test('cache across ticks', async () => { const { loader, calls } = setup(); await loader.load(1); await loader.load(1); await loader.load(2); assertEqual(calls, [[1], [2]]); });
        test('clear', async () => { const { loader, calls } = setup(); await loader.load(1); loader.clear(1); await loader.load(1); assertEqual(calls.length, 2); });
        test('per-key error', async () => { const { loader } = setup(); const [a, b] = await Promise.allSettled([loader.load(1), loader.load(9)]); assertEqual([a.value, b.reason.message], ['Oak bowl', 'No product 9']); });
        test('wrong length', async () => { const l = createLoader(async keys => [1]); const r = await Promise.allSettled([l.load('a'), l.load('b')]); assertEqual(r.map(x => x.reason && x.reason.message), ['batchFn must return an array of the same length as keys', 'batchFn must return an array of the same length as keys']); });
      `,
      hint: 'Keep a queue for the current tick; the first load schedules a microtask that sends the whole queue to batchFn; cache the promise per key.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'gq-pick', title: 'Which API style?',
      instructions: '<p>A company has one Next.js web app and its TypeScript backend in the same monorepo, maintained by one team. No mobile apps or partners use the API. Which style gives them the most for the least ceremony?</p>',
      options: [
        { text: 'tRPC: shared TypeScript types end to end, no schema or codegen', why: 'Exactly its sweet spot.' },
        { text: 'GraphQL with federation', why: 'Heavy for one client and one team.' },
        { text: 'gRPC', why: 'Browsers need a proxy; overkill here.' },
        { text: 'SOAP', why: 'No.' }
      ],
      answer: 0,
      hint: 'One language, one repo, one client.'
    }
  ],
  quiz: [
    { q: 'GraphQL avoids over-fetching because:', options: ['The client selects exactly the fields it needs', 'It compresses JSON', 'It uses gRPC'], answer: 0, explain: 'The response mirrors the query.' },
    { q: 'DataLoader solves:', options: ['N+1 lookups in resolvers by batching and caching per request', 'Authentication', 'Schema design'], answer: 0, explain: 'One query per tick.' },
    { q: 'A GraphQL error typically comes back as:', options: ['HTTP 200 with an errors array', 'Always HTTP 500', 'A redirect'], answer: 0, explain: 'Partial data is possible.' },
    { q: 'tRPC requires:', options: ['TypeScript on both client and server sharing the router type', 'A .proto file', 'GraphQL SDL'], answer: 0, explain: 'No codegen.' },
    { q: 'Why limit query depth/cost on a GraphQL server?', options: ['Clients can write deeply nested, expensive queries', 'GraphQL is slow by design', 'It is required by HTTP'], answer: 0, explain: 'Protect the server.' }
  ],
  project: {
    id: 'gq-project', title: 'REST, GraphQL or both?',
    kind: 'decision',
    instructions: '<p>A marketplace has a public partner API (REST), a web app and iOS/Android apps whose screens combine sellers, listings, reviews and messages. Mobile teams complain about 6–8 requests per screen. Propose an API strategy.</p>',
    prompts: [{ label: 'Strategy.', rows: 5 }, { label: 'Risks and safeguards.', rows: 4 }],
    checklist: ['Keep REST + OpenAPI for partners.', 'Add a GraphQL layer (or BFF) for first-party apps.', 'Resolvers call the same services (no duplicated logic).', 'DataLoaders, depth/cost limits, persisted queries.', 'Field-level auth; monitoring per operation.'],
    model: '<p>Keep the public REST API stable with OpenAPI. For first-party apps add a GraphQL endpoint (Yoga or Apollo) whose resolvers call the existing services, so rules live in one place. Mobile screens become one query each. Safeguards: DataLoader per request, depth and cost limits, persisted queries only from our apps, authorisation in the service layer, and tracing per operation name. Alternative: a REST "backend for frontend" per app if the team prefers not to run GraphQL.</p>',
    hint: 'Public contract stays REST; first-party flexibility via GraphQL or a BFF.'
  }
});

window.LESSONS.push({
  id: 'grpcqueues',
  title: 'gRPC and message queues: service-to-service calls and background work',
  summary: 'gRPC for fast, typed calls between services (Protocol Buffers, HTTP/2, streaming, generated stubs) and message queues/brokers for asynchronous work (RabbitMQ, SQS, Kafka, Redis-based job queues like BullMQ and Celery): acknowledgements, retries, dead-letter queues and idempotent consumers.',
  sections: [
    { heading: 'The problem', html: `<p>Inside a system of services, JSON over HTTP is fine but loose: no shared types, text parsing, one request per connection pattern. And some work shouldn't happen inside a request at all: sending emails, resizing images, generating invoices, syncing to a CRM. gRPC answers the first; queues and job libraries answer the second. (Event-driven architecture in depth lives in the System Design course; here we cover the libraries.)</p>${BACKEND_NOTE}` },
    { heading: 'How it works', html: `<p><b>gRPC</b></p><ul><li>Define services and messages in a <code>.proto</code> file; <code>protoc</code>/buf generates client stubs and server interfaces for many languages.</li><li>Calls go over HTTP/2 with compact binary Protocol Buffers; support unary, server-streaming, client-streaming and bidirectional streaming; deadlines and status codes (<code>NOT_FOUND</code>, <code>UNAVAILABLE</code>) are built in.</li><li>Browsers need gRPC-Web or Connect; gRPC shines between backend services.</li></ul><p><b>Queues and job libraries</b></p><ul><li>A <b>producer</b> publishes a message; a <b>broker</b> stores it; <b>consumers</b> (workers) process it and <b>acknowledge</b>.</li><li>No ack (crash, error) → the message is delivered again: <b>at-least-once</b> delivery, so consumers must be <b>idempotent</b>.</li><li>After N failed attempts the message goes to a <b>dead-letter queue</b> (DLQ) for inspection.</li><li>Brokers: RabbitMQ (routing, queues), Amazon SQS (managed queue), Kafka (ordered, replayable log), NATS, Google Pub/Sub. Job libraries on Redis or databases: BullMQ (Node), Celery, RQ, Dramatiq (Python), Sidekiq (Ruby), Hangfire (.NET), plus durable workflow engines like Temporal.</li></ul><p>Follow a job through retries and the DLQ in the workflow.</p>` },
    { heading: 'Under the hood', html: `<p>Protobuf encodes each field as a numbered tag + value, so messages are small and fields can be added without breaking old readers (never reuse a field number). HTTP/2 multiplexes many calls over one connection. For queues, the broker tracks in-flight messages with a visibility timeout (SQS) or unacked state (RabbitMQ); Kafka instead stores a log and each consumer group tracks an offset, so messages can be replayed. "Exactly once" end-to-end is achieved in practice by at-least-once delivery + idempotent processing (dedupe by message id).</p>` },
    { heading: 'Worked example', html: `<pre><code>// orders.proto
syntax = "proto3";
service Inventory {
  rpc Reserve (ReserveRequest) returns (ReserveReply);
  rpc WatchStock (StockQuery) returns (stream StockLevel);
}
message ReserveRequest { string order_id = 1; repeated Line lines = 2; }
message Line { string sku = 1; int32 quantity = 2; }
message ReserveReply { bool ok = 1; string reservation_id = 2; }

// Node client (@grpc/grpc-js + generated stubs)
const reply = await inventory.reserve({ orderId: '981', lines: [{ sku: 'oak-bowl', quantity: 2 }] }, { deadline: Date.now() + 500 });

// A background job with BullMQ (Redis)
const emails = new Queue('emails', { connection });
await emails.add('order-confirmation', { orderId: 981 }, { jobId: 'confirm-981', attempts: 5, backoff: { type: 'exponential', delay: 1000 } });

new Worker('emails', async (job) =&gt; {
  if (await sent.has(job.data.orderId)) return;            // idempotent
  await mailer.send(await buildConfirmation(job.data.orderId));
  await sent.add(job.data.orderId);
}, { connection });
// after 5 failures the job stays in the "failed" set (BullMQ's dead-letter equivalent)</code></pre>` },
    { heading: 'In real tools', html: `<p>gRPC: grpc-js, buf + Connect (connectrpc, works in browsers), grpcio (Python), grpc-java, grpc-go; tools grpcurl and Postman. Queues: RabbitMQ (amqplib, Celery broker), SQS (AWS SDK), Kafka (kafkajs, confluent-kafka), NATS, Redis streams. Job libraries: BullMQ, Graphile Worker, pg-boss (Postgres), Celery, Dramatiq, Sidekiq, Hangfire, Temporal and Inngest for durable workflows. AsyncAPI documents message contracts.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Non-idempotent consumers (double emails, double charges).</li><li>No DLQ, so poison messages retry forever.</li><li>Doing slow work inside the HTTP request instead of a job.</li><li>Changing or reusing protobuf field numbers.</li><li>gRPC calls without deadlines.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>gRPC (or Connect) for internal, typed, high-volume calls; REST at the edges.</li><li>Queue anything slow or retryable that the user doesn't need to wait for.</li><li>Idempotent consumers, retries with backoff, DLQ + alerting.</li><li>Include ids and versions in messages; document them.</li></ol>` }
  ],
  recap: [
    'gRPC: .proto contracts, generated stubs, HTTP/2, binary, streaming, deadlines.',
    'Queues decouple producers and consumers and absorb spikes.',
    'At-least-once delivery → idempotent consumers.',
    'Retries with backoff, then a dead-letter queue.',
    'Job libraries (BullMQ, Celery, Sidekiq) give queues with batteries.'
  ],
  exercises: [
    {
      id: 'mq-worker', title: 'A queue with retries, DLQ and idempotency',
      instructions: '<p>Write <code>createQueue({ maxAttempts = 3 })</code> returning <code>{ publish(msg), async drain(handler), dlq, processed }</code>:</p><ul><li><code>publish({ id, body })</code> adds a message. A message with an <code>id</code> that was already <b>successfully processed</b> or is still waiting is ignored (dedupe by id).</li><li><code>drain(handler)</code> processes messages in FIFO order until the queue is empty. Each try calls <code>await handler(msg.body, attempt)</code> with <code>attempt</code> starting at 1. Success → push the id to <code>processed</code>. Failure → if <code>attempt &lt; maxAttempts</code> put the message at the <b>back</b> of the queue with attempt + 1; otherwise push <code>{ id, body, error: err.message, attempts }</code> to <code>dlq</code>.</li></ul>',
      starter: `function createQueue({ maxAttempts = 3 } = {}) {
  const q = [];
  return {
    dlq: [], processed: [],
    publish(msg) { q.push(msg); },
    async drain(handler) { while (q.length) { const m = q.shift(); await handler(m.body, 1); this.processed.push(m.id); } }
  };
}`,
      solution: `function createQueue({ maxAttempts = 3 } = {}) {
  const q = [];
  const api = {
    dlq: [], processed: [],
    publish(msg) {
      if (api.processed.includes(msg.id) || q.some(m => m.id === msg.id)) return false;
      q.push({ ...msg, attempt: 1 });
      return true;
    },
    async drain(handler) {
      while (q.length) {
        const m = q.shift();
        try {
          await handler(m.body, m.attempt);
          api.processed.push(m.id);
        } catch (err) {
          if (m.attempt < maxAttempts) q.push({ ...m, attempt: m.attempt + 1 });
          else api.dlq.push({ id: m.id, body: m.body, error: err.message, attempts: m.attempt });
        }
      }
    }
  };
  return api;
}`,
      tests: `
        test('processes in order', async () => { const q = createQueue(); const seen = []; q.publish({ id: 'a', body: 1 }); q.publish({ id: 'b', body: 2 }); await q.drain(async b => { seen.push(b); }); assertEqual([seen, q.processed], [[1, 2], ['a', 'b']]); });
        test('dedupes by id', async () => { const q = createQueue(); q.publish({ id: 'a', body: 1 }); q.publish({ id: 'a', body: 1 }); await q.drain(async () => {}); q.publish({ id: 'a', body: 1 }); await q.drain(async () => { throw new Error('should not run'); }); assertEqual(q.processed, ['a']); });
        test('retry goes to the back, succeeds later', async () => { const q = createQueue(); const log = []; q.publish({ id: 'x', body: 'x' }); q.publish({ id: 'y', body: 'y' }); await q.drain(async (b, attempt) => { log.push(b + attempt); if (b === 'x' && attempt === 1) throw new Error('timeout'); }); assertEqual([log, q.processed], [['x1', 'y1', 'x2'], ['y', 'x']]); });
        test('dead letter after max attempts', async () => { const q = createQueue({ maxAttempts: 2 }); q.publish({ id: 'p', body: { to: 'bad@' } }); await q.drain(async () => { throw new Error('invalid address'); }); assertEqual([q.dlq, q.processed], [[{ id: 'p', body: { to: 'bad@' }, error: 'invalid address', attempts: 2 }], []]); });
      `,
      hint: 'Store attempt on each queued message; on error either re-queue at the back with attempt + 1 or move to dlq.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'mq-which', title: 'Request, gRPC or queue?',
      instructions: '<p>How should each interaction be done?</p>',
      buckets: ['Synchronous HTTP/REST', 'gRPC between services', 'Message queue / job'],
      items: [
        { text: 'Send the order confirmation email', bucket: 'Message queue / job', why: 'Slow, retryable, user needn\'t wait.' },
        { text: 'Checkout service asks inventory to reserve stock (internal, high volume, typed)', bucket: 'gRPC between services', why: 'Fast internal RPC with a contract.' },
        { text: 'The browser loads the product page data', bucket: 'Synchronous HTTP/REST', why: 'Browser-facing.' },
        { text: 'Generate a 300-page PDF report', bucket: 'Message queue / job', why: 'Long-running.' },
        { text: 'A partner fetches order status', bucket: 'Synchronous HTTP/REST', why: 'Public API.' },
        { text: 'Stream live price updates from pricing service to checkout service', bucket: 'gRPC between services', why: 'Server streaming.' }
      ],
      hint: 'Who is calling, does someone wait for the answer, and how long does it take?'
    }
  ],
  quiz: [
    { q: 'gRPC messages are encoded with:', options: ['Protocol Buffers over HTTP/2', 'XML over SMTP', 'CSV'], answer: 0, explain: 'Compact binary.' },
    { q: 'Most queues deliver messages:', options: ['At least once, so consumers must be idempotent', 'Exactly once always', 'At most once always'], answer: 0, explain: 'Redelivery on failure.' },
    { q: 'A dead-letter queue holds:', options: ['Messages that failed too many times', 'Successful messages', 'Deleted users'], answer: 0, explain: 'For inspection and replay.' },
    { q: 'In a .proto file you must never:', options: ['Reuse or change an existing field number', 'Add a new field', 'Add a comment'], answer: 0, explain: 'Old readers would misread data.' },
    { q: 'BullMQ, Celery and Sidekiq are:', options: ['Background job libraries', 'ORMs', 'Frontend frameworks'], answer: 0, explain: 'Node, Python, Ruby.' }
  ],
  project: {
    id: 'mq-project', title: 'Move slow work out of checkout',
    kind: 'decision',
    instructions: '<p>Checkout (Node) currently, inside the request: charges the card, creates the order, sends an email, generates a PDF invoice, notifies the warehouse API and updates the CRM. p95 latency is 4 s and a CRM outage breaks checkout. Redesign with jobs and/or service calls.</p>',
    prompts: [{ label: 'What stays in the request, what moves.', rows: 5 }, { label: 'Reliability details.', rows: 4 }],
    checklist: ['In request: validate, charge (idempotency key), create order, enqueue jobs atomically (outbox).', 'Jobs: email, invoice PDF, warehouse notification, CRM sync.', 'Retries with backoff, DLQ, alerts.', 'Idempotent consumers keyed by order id.', 'Response returns quickly with order status.'],
    model: '<p>Keep the charge (with an idempotency key) and order creation in the request; in the same database transaction write "outbox" rows for <code>order.created</code>. A relay publishes them to the queue (BullMQ or SQS). Separate workers send the email, render the PDF, notify the warehouse and sync the CRM, each idempotent on order id, with 5 attempts and exponential backoff, then a DLQ with alerts. Checkout responds in ~400 ms; a CRM outage only fills the CRM queue, which drains when it recovers.</p>',
    hint: 'Only what the user must wait for stays in the request.'
  }
});

window.LESSONS.push({
  id: 'orms',
  title: 'ORMs and query builders compared: Prisma, Drizzle, TypeORM, SQLAlchemy and friends',
  summary: 'The data-access libraries backends use: full ORMs (Prisma, TypeORM, Sequelize, Django ORM, SQLAlchemy ORM, Hibernate, Entity Framework, Active Record), query builders (Kysely, Knex, Drizzle, SQLAlchemy Core) and raw SQL; schemas and migrations; and how to choose. Kept light: databases go deep in the Data Engineering course.',
  sections: [
    { heading: 'The problem', html: `<p>Lesson 16.7 showed <i>where</i> data access sits. Now the <i>which</i>: every ecosystem offers several libraries with different trade-offs in type safety, how close you stay to SQL, migrations, and performance traps. Picking one shapes a codebase for years, and moving between projects means reading all of them.</p>${BACKEND_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>Schema-first ORM (Prisma)</b>: a <code>schema.prisma</code> file defines models; <code>prisma migrate</code> creates SQL migrations; a generated, fully typed client (<code>prisma.order.findMany({ where, include })</code>).</li><li><b>Code-first ORMs</b>: classes/decorators define entities (TypeORM, MikroORM, Sequelize, SQLAlchemy ORM, Django ORM, Hibernate/JPA, Entity Framework, Active Record). Unit-of-work and identity map patterns track changes.</li><li><b>Query builders</b>: build SQL with typed functions, close to SQL: Kysely, Knex, Drizzle (also has schema + migrations), SQLAlchemy Core, jOOQ.</li><li><b>Raw SQL with helpers</b>: pg, postgres.js, sqlc (generate typed functions from SQL), psycopg.</li><li><b>Migrations</b>: versioned files applied in order (prisma migrate, drizzle-kit, Alembic, Django migrations, Flyway/Liquibase, EF migrations).</li></ul><p>See the same query in five libraries in the widget; run Prisma migrations in the terminal lab; build a query builder in the exercise.</p>` },
    { heading: 'Under the hood', html: `<p>All of them end up sending parameterised SQL to a driver. ORMs add mapping (rows ↔ objects), relationship loading (lazy or eager), change tracking (save only modified fields) and sometimes a query engine (Prisma's engine, now TypeScript/WASM based in recent versions). Query builders compose an AST and print SQL with placeholders (<code>$1</code>, <code>?</code>). Type safety comes from either generated code (Prisma, sqlc) or TypeScript inference over schema definitions (Drizzle, Kysely). Performance traps are the same everywhere: N+1, selecting all columns, missing indexes, huge transactions.</p>` },
    { heading: 'Worked example', html: `<pre><code>-- The query: a user's 20 latest paid orders with item count
SELECT o.id, o.total, COUNT(i.id) AS items
FROM orders o LEFT JOIN order_items i ON i.order_id = o.id
WHERE o.user_id = $1 AND o.status = 'paid'
GROUP BY o.id ORDER BY o.created_at DESC LIMIT 20;

// Prisma
prisma.order.findMany({ where: { userId, status: 'paid' }, select: { id: true, total: true, _count: { select: { items: true } } }, orderBy: { createdAt: 'desc' }, take: 20 });
// Drizzle
db.select({ id: orders.id, total: orders.total, items: count(orderItems.id) }).from(orders)
  .leftJoin(orderItems, eq(orderItems.orderId, orders.id))
  .where(and(eq(orders.userId, userId), eq(orders.status, 'paid')))
  .groupBy(orders.id).orderBy(desc(orders.createdAt)).limit(20);
# SQLAlchemy 2
select(Order.id, Order.total, func.count(Item.id)).outerjoin(Order.items)
  .where(Order.user_id == user_id, Order.status == 'paid').group_by(Order.id)
  .order_by(Order.created_at.desc()).limit(20)
# Django
Order.objects.filter(user_id=user_id, status='paid').annotate(items=Count('items')).order_by('-created_at')[:20]</code></pre>` },
    { heading: 'In real tools', html: `<p>Node/TS: Prisma, Drizzle, Kysely, TypeORM, MikroORM, Sequelize, Knex, sqlc-gen-typescript, Mongoose for MongoDB. Python: SQLAlchemy (Core + ORM), SQLModel, Django ORM, Tortoise, Peewee, Alembic. Java: Hibernate/JPA, Spring Data, jOOQ, MyBatis. .NET: Entity Framework Core, Dapper. Ruby: Active Record. PHP: Eloquent, Doctrine. Go: GORM, sqlc, sqlx. Migration tools: Flyway, Liquibase, Atlas.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Using the ORM for heavy reports instead of a hand-written query.</li><li>Editing old migrations already applied elsewhere.</li><li>Generating migrations without reading the SQL (dropping columns by accident).</li><li>Mixing two ORMs in one codebase.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Pick one primary library; allow raw SQL for hard queries.</li><li>Review generated migrations; run them in CI against a real database.</li><li>Select only needed columns; eager load deliberately.</li><li>Hide the library behind repositories so it can change.</li></ol>` }
  ],
  recap: [
    'ORMs map tables to objects; query builders compose SQL; raw SQL stays closest.',
    'Prisma: schema file + generated client; Drizzle/Kysely: typed SQL in TypeScript.',
    'Django ORM, SQLAlchemy, Hibernate, EF Core, Active Record in other ecosystems.',
    'Migrations are versioned, reviewed and never edited after applying.',
    'All end in parameterised SQL; N+1 and over-selecting are universal traps.'
  ],
  exercises: [
    {
      id: 'orm-qb', title: 'A tiny SQL query builder',
      instructions: '<p>Write <code>qb(table)</code> returning a chainable builder with <code>select(...cols)</code>, <code>where(col, op, value)</code> (multiple calls join with <code>AND</code>; <code>op</code> one of <code>= != &lt; &lt;= &gt; &gt;= in</code>), <code>orderBy(col, dir = \'asc\')</code>, <code>limit(n)</code>, <code>offset(n)</code> and <code>toSQL()</code> returning <code>{ sql, params }</code> with <code>$1, $2…</code> placeholders:</p><ul><li>No select → <code>*</code>. Column and table names are double-quoted: <code>"user_id"</code>.</li><li><code>in</code> with an array produces <code>"status" IN ($1, $2)</code>; an empty array produces <code>FALSE</code>.</li><li><code>null</code> with <code>=</code> produces <code>"col" IS NULL</code> (no param); with <code>!=</code>, <code>IS NOT NULL</code>.</li><li>Direction is upper-cased (<code>DESC</code>). <code>limit</code>/<code>offset</code> values are parameters too.</li><li>Reject unknown operators with <code>Error(\'Unsupported operator: &lt;op&gt;\')</code>.</li><li>Builders are immutable: each method returns a new builder.</li></ul><p>Example: <code>qb(\'orders\').select(\'id\', \'total\').where(\'user_id\', \'=\', 7).orderBy(\'created_at\', \'desc\').limit(20)</code> → <code>SELECT "id", "total" FROM "orders" WHERE "user_id" = $1 ORDER BY "created_at" DESC LIMIT $2</code>, params <code>[7, 20]</code>.</p>',
      starter: `function qb(table) {
  return {
    toSQL() { return { sql: 'SELECT * FROM ' + table, params: [] }; }
  };
}`,
      solution: `function qb(table, state = { cols: [], wheres: [], order: [], limit: null, offset: null }) {
  const OPS = ['=', '!=', '<', '<=', '>', '>=', 'in'];
  const q = n => '"' + n + '"';
  const next = patch => qb(table, { ...state, ...patch });
  return {
    select: (...cols) => next({ cols: [...state.cols, ...cols] }),
    where(col, op, value) { if (!OPS.includes(op)) throw new Error('Unsupported operator: ' + op); return next({ wheres: [...state.wheres, [col, op, value]] }); },
    orderBy: (col, dir = 'asc') => next({ order: [...state.order, [col, dir.toUpperCase()]] }),
    limit: n => next({ limit: n }),
    offset: n => next({ offset: n }),
    toSQL() {
      const params = [], p = v => { params.push(v); return '$' + params.length; };
      let sql = 'SELECT ' + (state.cols.length ? state.cols.map(q).join(', ') : '*') + ' FROM ' + q(table);
      if (state.wheres.length) {
        sql += ' WHERE ' + state.wheres.map(([c, op, v]) => {
          if (op === 'in') return v.length ? q(c) + ' IN (' + v.map(p).join(', ') + ')' : 'FALSE';
          if (v === null && op === '=') return q(c) + ' IS NULL';
          if (v === null && op === '!=') return q(c) + ' IS NOT NULL';
          return q(c) + ' ' + op + ' ' + p(v);
        }).join(' AND ');
      }
      if (state.order.length) sql += ' ORDER BY ' + state.order.map(([c, d]) => q(c) + ' ' + d).join(', ');
      if (state.limit !== null) sql += ' LIMIT ' + p(state.limit);
      if (state.offset !== null) sql += ' OFFSET ' + p(state.offset);
      return { sql, params };
    }
  };
}`,
      tests: `
        test('example', () => assertEqual(qb('orders').select('id', 'total').where('user_id', '=', 7).orderBy('created_at', 'desc').limit(20).toSQL(), { sql: 'SELECT "id", "total" FROM "orders" WHERE "user_id" = $1 ORDER BY "created_at" DESC LIMIT $2', params: [7, 20] }));
        test('star and several wheres', () => assertEqual(qb('orders').where('status', 'in', ['paid', 'shipped']).where('total', '>=', 50).toSQL(), { sql: 'SELECT * FROM "orders" WHERE "status" IN ($1, $2) AND "total" >= $3', params: ['paid', 'shipped', 50] }));
        test('null handling', () => assertEqual(qb('orders').where('deleted_at', '=', null).where('shipped_at', '!=', null).toSQL().sql, 'SELECT * FROM "orders" WHERE "deleted_at" IS NULL AND "shipped_at" IS NOT NULL'));
        test('empty in', () => assertEqual(qb('t').where('id', 'in', []).toSQL(), { sql: 'SELECT * FROM "t" WHERE FALSE', params: [] }));
        test('offset and order', () => assertEqual(qb('t').orderBy('a').orderBy('b', 'desc').limit(10).offset(30).toSQL(), { sql: 'SELECT * FROM "t" ORDER BY "a" ASC, "b" DESC LIMIT $1 OFFSET $2', params: [10, 30] }));
        test('immutable', () => { const base = qb('t').where('a', '=', 1); base.where('b', '=', 2); assertEqual(base.toSQL().params, [1]); });
        test('bad operator', () => assertThrows(() => qb('t').where('a', 'LIKE', '%x'), 'Unsupported operator: LIKE'));
        test('injection stays a parameter', () => assertEqual(qb('users').where('email', '=', "x' OR 1=1 --").toSQL(), { sql: 'SELECT * FROM "users" WHERE "email" = $1', params: ["x' OR 1=1 --"] }));
      `,
      hint: 'Keep state in a plain object and return a new builder from every method; build params while printing the SQL so the $n numbers line up.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'orm-mig', title: 'A migration surprise',
      instructions: '<p>A developer renamed a Prisma model field from <code>name</code> to <code>fullName</code> and ran <code>prisma migrate dev</code>. The generated SQL drops the <code>name</code> column and adds <code>fullName</code>. What should happen before this reaches production?</p>',
      options: [
        { text: 'Edit the migration to RENAME COLUMN (or copy data) and review the SQL in the pull request', why: 'Otherwise all names are lost.' },
        { text: 'Deploy as is; Prisma knows best', why: 'Data loss.' },
        { text: 'Delete the migrations folder', why: 'Breaks every environment.' },
        { text: 'Rename it back and never change names', why: 'Renames are fine with a correct migration.' }
      ],
      answer: 0,
      hint: 'What does DROP COLUMN do to existing data?'
    }
  ],
  quiz: [
    { q: 'Which is a query builder rather than a full ORM?', options: ['Kysely', 'Hibernate', 'Django ORM'], answer: 0, explain: 'Typed SQL composition.' },
    { q: 'Prisma\'s typed client is:', options: ['Generated from schema.prisma', 'Written by hand', 'Downloaded from the database'], answer: 0, explain: 'prisma generate.' },
    { q: 'Python\'s most widely used general-purpose ORM/toolkit outside Django is:', options: ['SQLAlchemy', 'Pydantic', 'Celery'], answer: 0, explain: 'Core + ORM.' },
    { q: 'An applied migration should be:', options: ['Left unchanged; fix with a new migration', 'Edited in place', 'Deleted after deploy'], answer: 0, explain: 'Other environments already ran it.' },
    { q: 'Entity Framework Core belongs to which ecosystem?', options: ['.NET', 'Ruby', 'Go'], answer: 0, explain: 'C#.' }
  ],
  project: {
    id: 'orm-project', title: 'Pick a data library for three teams',
    kind: 'decision',
    instructions: '<p>Three teams start services: (1) a TypeScript CRUD-heavy admin API, (2) a TypeScript analytics API with complex SQL, (3) a Python FastAPI service. Recommend a data-access library and migration tool for each, and shared rules for all.</p>',
    prompts: [{ label: 'Per team.', rows: 5 }, { label: 'Shared rules.', rows: 4 }],
    checklist: ['Team 1: Prisma or Drizzle (fast CRUD, migrations).', 'Team 2: Kysely/Drizzle or sqlc (SQL-first, typed).', 'Team 3: SQLAlchemy 2 (+SQLModel) with Alembic.', 'Rules: repositories, reviewed migrations, CI against a real DB, N+1 checks, raw SQL allowed with params.', 'Each team one library.'],
    model: '<p>Team 1: Prisma (schema file, migrate, typed client, Studio for quick data checks) or Drizzle if they prefer SQL-like code. Team 2: Kysely or Drizzle\'s query builder for complex joins and window functions with types, or sqlc to type hand-written SQL. Team 3: SQLAlchemy 2 async with Alembic migrations (SQLModel if they like Pydantic-style models). Shared rules: one library per service behind repositories; migrations reviewed as SQL in PRs and run in CI against Postgres in Docker; query logging in dev to spot N+1; raw parameterised SQL allowed for reports.</p>',
    hint: 'Match the library to the query style.'
  }
});

(window.FW_FINAL = window.FW_FINAL || []).push(
  { q: 'Which failures should an HTTP client retry automatically?', options: ['Network errors, timeouts, 429 and 502–504, with backoff', 'Every 4xx', 'Nothing ever'], answer: 0, explain: 'Transient only.' },
  { q: 'An OpenAPI document lets you generate:', options: ['Docs, typed clients, mocks and validators', 'Only a logo', 'A database'], answer: 0, explain: 'One contract, many tools.' },
  { q: 'DataLoader is used in GraphQL servers to:', options: ['Batch and cache lookups per request, avoiding N+1', 'Render HTML', 'Authenticate users'], answer: 0, explain: 'One query per tick.' },
  { q: 'Because queues deliver at least once, consumers must be:', options: ['Idempotent', 'Synchronous', 'Written in Java'], answer: 0, explain: 'Duplicates happen.' },
  { q: 'Drizzle and Kysely are best described as:', options: ['Typed SQL query builders for TypeScript', 'Message brokers', 'Python web frameworks'], answer: 0, explain: 'Close to SQL.' }
);
