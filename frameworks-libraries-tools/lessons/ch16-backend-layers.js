// Frameworks, Libraries & Tools · Chapter 16 · How backend frameworks are structured (lessons 1-5)
// Express code in exercises runs on the course's in-browser look-alike (lessons/00-fw-kit.js).
var BACKEND_NOTE = '<p class="muted">A real server runs in Node (or Python, Java…) on a computer, not inside this page. Exercises that use <code>require(\'express\')</code> run on a small look-alike built into the course, and <code>inject(app, \'GET\', \'/path\')</code> sends it a pretend request, the way Fastify\'s and Supertest\'s test helpers do. The code is the same code you would write for real Express.</p>';

window.LESSONS.push({
  id: 'reqlifecycle',
  title: 'The request lifecycle: from incoming request to response',
  summary: 'What actually arrives at a server, the stages every backend framework runs it through (parsing, routing, middleware, controller, service, data access, response), and the HTTP response that goes back.',
  sections: [
    { heading: 'The problem', html: `<p>"The frontend calls the API and gets data back" hides a lot. Between a browser pressing Send and JSON arriving, the request crosses the network, gets parsed, logged, authenticated, matched to code, validated, processed, stored, turned into a response and sent back. When something breaks (a 401, a 500, a slow endpoint), you can only find it if you know which stage owns which job. Every backend framework, in every language, runs the same stages with different names.</p>${BACKEND_NOTE}` },
    { heading: 'How it works', html: `<ol><li><b>Network</b>: the client opens a TCP (and TLS) connection to the server's port, often through a load balancer or reverse proxy (nginx).</li><li><b>HTTP parsing</b>: the server (Node's <code>http</code> module, Uvicorn, Tomcat) turns bytes into a request object: method, path, query string, headers, body.</li><li><b>Middleware (before)</b>: cross-cutting steps for every request: request id, logging, CORS, body parsing, authentication, rate limiting.</li><li><b>Routing</b>: method + path select one handler (<code>GET /orders/:id</code>).</li><li><b>Controller / handler</b>: reads params, query and body, validates them, calls a service.</li><li><b>Service</b>: business rules ("orders over €500 need approval").</li><li><b>Data access</b>: repositories or an ORM read and write the database or other APIs.</li><li><b>Response</b>: the controller shapes the result into a status code, headers and a body (usually JSON).</li><li><b>Middleware (after) and errors</b>: response logging, compression; if anything threw, the global error handler turns it into a clean error response.</li></ol><p>The picture shows these stages as one journey. Compose a request in the widget and see the raw HTTP on both sides.</p>` },
    { heading: 'Under the hood', html: `<p>HTTP/1.1 is text: a request line (<code>POST /orders HTTP/1.1</code>), header lines (<code>Content-Type: application/json</code>), a blank line, then the body. The response is the same shape with a status line (<code>HTTP/1.1 201 Created</code>). HTTP/2 and HTTP/3 send the same information as binary frames, but frameworks hide that: you still see a request object with method, path, headers and body. A Node server handles many requests concurrently on one thread with an event loop; each request is a separate journey through the same stack of functions. That is why request-specific data must live on the request object (or async context), never in module-level variables.</p>` },
    { heading: 'Worked example', html: `<pre><code>→ what the client sends
POST /api/orders?notify=true HTTP/1.1
Host: shop.example.com
Authorization: Bearer eyJhbGciOi…
Content-Type: application/json
Content-Length: 41

{"productId":"oak-bowl","quantity":2}

   1 proxy: TLS ends, X-Forwarded-For added
   2 parse: method POST, path /api/orders, query { notify: 'true' }
   3 middleware: requestId=7f3a, log "POST /api/orders", JSON body parsed, user=42 from the token
   4 router: POST /api/orders → ordersController.create
   5 controller: validate body, call orderService.place(user, body)
   6 service: check stock, compute total €96, apply rules
   7 repository: INSERT INTO orders … → id 981
   8 controller: 201 + Location header + JSON
   9 middleware: log "201 in 38 ms"

← what the server sends back
HTTP/1.1 201 Created
Location: /api/orders/981
Content-Type: application/json; charset=utf-8
X-Request-Id: 7f3a

{"id":981,"status":"pending","total":96}</code></pre>` },
    { heading: 'In real tools', html: `<p>Browser DevTools (Network tab), <code>curl -v</code> and API clients (Postman, Bruno, HTTPie) show the raw request and response. On the server, request logs (pino, Morgan, structlog) and tracing (OpenTelemetry) follow one request through every stage using its request id. Express, Fastify, NestJS, Django, FastAPI, Spring Boot and ASP.NET Core all implement this pipeline; the next lessons take each stage in turn.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Debugging the wrong stage: a 401 is middleware (auth), not the database.</li><li>Storing per-request data in module variables, mixing users under load.</li><li>Putting every stage in one giant handler.</li><li>Ignoring status codes and returning 200 with <code>{ error: … }</code>.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Give each request an id and log it at start and end.</li><li>Keep stages separate: middleware for cross-cutting work, controllers thin, services for rules.</li><li>Use correct status codes and headers.</li><li>Read raw requests with <code>curl -v</code> when in doubt.</li></ol>` }
  ],
  recap: [
    'A request is method, path, query, headers and body; a response is status, headers and body.',
    'Every framework runs: parse → middleware → route → controller → service → data → response.',
    'Errors anywhere go to a global error handler.',
    'Per-request data lives on the request, not in globals.',
    'Request ids and logs let you follow one request through the stages.'
  ],
  exercises: [
    {
      id: 'rl-parse', title: 'Parse a raw HTTP request',
      instructions: '<p>Write <code>parseRequest(raw)</code> for an HTTP/1.1 request string whose lines end in <code>\\r\\n</code>. Return <code>{ method, path, query, headers, body }</code>:</p><ul><li><code>path</code> without the query string; <code>query</code> an object from the query string (URL-decoded, <code>+</code> as space).</li><li><code>headers</code> with lower-case names and trimmed values.</li><li><code>body</code>: the text after the blank line; if <code>content-type</code> contains <code>json</code> and the body is not empty, parse it with <code>JSON.parse</code>; an empty body is <code>null</code>.</li></ul>',
      starter: `function parseRequest(raw) {
  const [first] = raw.split('\\r\\n');
  const [method, path] = first.split(' ');
  return { method, path, query: {}, headers: {}, body: null };
}

const raw = 'POST /api/orders?notify=true&note=hi+there HTTP/1.1\\r\\nHost: shop.example.com\\r\\nContent-Type: application/json\\r\\n\\r\\n{"productId":"oak-bowl","quantity":2}';
console.log(parseRequest(raw));`,
      solution: `function parseRequest(raw) {
  const split = raw.indexOf('\\r\\n\\r\\n');
  const head = split === -1 ? raw : raw.slice(0, split);
  const text = split === -1 ? '' : raw.slice(split + 4);
  const [first, ...lines] = head.split('\\r\\n');
  const [method, target] = first.split(' ');
  const [path, qs = ''] = target.split('?');
  const query = {};
  for (const pair of qs.split('&').filter(Boolean)) {
    const [k, v = ''] = pair.split('=');
    query[decodeURIComponent(k.replace(/\\+/g, ' '))] = decodeURIComponent(v.replace(/\\+/g, ' '));
  }
  const headers = {};
  for (const line of lines) {
    const i = line.indexOf(':');
    if (i > 0) headers[line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim();
  }
  let body = text === '' ? null : text;
  if (body !== null && /json/.test(headers['content-type'] || '')) body = JSON.parse(body);
  return { method, path, query, headers, body };
}

const raw = 'POST /api/orders?notify=true&note=hi+there HTTP/1.1\\r\\nHost: shop.example.com\\r\\nContent-Type: application/json\\r\\n\\r\\n{"productId":"oak-bowl","quantity":2}';
console.log(parseRequest(raw));`,
      tests: `
        const raw = 'POST /api/orders?notify=true&note=hi+there%21 HTTP/1.1\\r\\nHost: shop.example.com\\r\\nContent-Type: application/json\\r\\nX-Request-Id:   7f3a  \\r\\n\\r\\n{"productId":"oak-bowl","quantity":2}';
        const r = parseRequest(raw);
        test('method and path', () => assertEqual([r.method, r.path], ['POST', '/api/orders']));
        test('query decoded', () => assertEqual(r.query, { notify: 'true', note: 'hi there!' }));
        test('headers lower-case and trimmed', () => assertEqual(r.headers, { host: 'shop.example.com', 'content-type': 'application/json', 'x-request-id': '7f3a' }));
        test('json body parsed', () => assertEqual(r.body, { productId: 'oak-bowl', quantity: 2 }));
        test('GET without body', () => assertEqual(parseRequest('GET /health HTTP/1.1\\r\\nHost: a\\r\\n\\r\\n'), { method: 'GET', path: '/health', query: {}, headers: { host: 'a' }, body: null }));
        test('text body stays text', () => assertEqual(parseRequest('POST /n HTTP/1.1\\r\\nContent-Type: text/plain\\r\\n\\r\\nhello').body, 'hello'));
      `,
      hint: 'Split head and body at the first "\\r\\n\\r\\n"; split the first line on spaces; split headers at the first colon.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'rl-stage', title: 'Which stage owns the job?',
      instructions: '<p>Place each job in the stage of the request lifecycle that should do it.</p>',
      buckets: ['Middleware', 'Router', 'Controller', 'Service', 'Data access'],
      items: [
        { text: 'Reject requests without a valid token', bucket: 'Middleware', why: 'Cross-cutting, every protected route.' },
        { text: 'Decide that POST /orders goes to createOrder', bucket: 'Router', why: 'Method + path lookup.' },
        { text: 'Read req.body and return 201 with the new order', bucket: 'Controller', why: 'HTTP in, HTTP out.' },
        { text: 'Refuse orders over the customer\'s credit limit', bucket: 'Service', why: 'A business rule.' },
        { text: 'INSERT the order row', bucket: 'Data access', why: 'Storage details.' },
        { text: 'Log every request with its duration', bucket: 'Middleware', why: 'Runs around everything.' }
      ],
      hint: 'Is it about HTTP, about the business, or about storage?'
    }
  ],
  quiz: [
    { q: 'Which part of a request selects the handler?', options: ['Method and path', 'Headers only', 'The body'], answer: 0, explain: 'GET /orders/:id.' },
    { q: 'Where should authentication usually run?', options: ['In middleware before the route handler', 'In the repository', 'In the response'], answer: 0, explain: 'Cross-cutting.' },
    { q: 'A 201 Created response often includes:', options: ['A Location header pointing to the new resource', 'A Set-Cookie for every user', 'No body ever'], answer: 0, explain: 'Location: /orders/981.' },
    { q: 'Why not keep "current user" in a module-level variable?', options: ['Concurrent requests would overwrite each other', 'It is slower', 'Node forbids it'], answer: 0, explain: 'One process, many requests.' },
    { q: 'What turns a thrown error into a clean response?', options: ['The global error handler', 'The router', 'The database'], answer: 0, explain: 'Last stop in the pipeline.' }
  ],
  project: {
    id: 'rl-project', title: 'Trace a slow request',
    kind: 'decision',
    instructions: '<p>Users say "checkout sometimes takes 4 seconds". You have logs with request ids. Describe how you would find which stage is slow, what you would log at each stage, and three likely causes with the stage they belong to.</p>',
    prompts: [{ label: 'What to log and where.', rows: 4 }, { label: 'Likely causes by stage.', rows: 4 }],
    checklist: ['Request id at start, propagated to every log line.', 'Timing per stage (middleware, handler, each DB/API call).', 'Causes: slow auth lookup (middleware), N+1 queries (data access), slow payment API (service/integration).', 'Compare p50 vs p99.', 'Add tracing (OpenTelemetry) for spans.'],
    model: '<p>Middleware assigns <code>X-Request-Id</code> and logs start/end with duration. Each repository and external call logs its own duration with the same id (or becomes an OpenTelemetry span). Filter logs for slow checkouts and look at which span dominates. Likely: (1) session lookup hitting the DB on every request (middleware, cache it); (2) loading cart items one query per item (data access, batch with a join); (3) the payment provider call with no timeout (service/integration, add timeout and retry). Compare p50 and p99 to see whether it is all requests or an outlier path.</p>',
    hint: 'Measure per stage before guessing.'
  }
});

window.LESSONS.push({
  id: 'serverstart',
  title: 'Starting the server: bootstrapping, config, ports and graceful shutdown',
  summary: 'What happens between "node server.js" and the first request: loading and validating configuration, connecting dependencies, listening on a port, health checks, and shutting down cleanly on SIGTERM.',
  sections: [
    { heading: 'The problem', html: `<p>A server that starts with a missing <code>DATABASE_URL</code> may run happily until the first request, then crash in production. One that ignores the stop signal drops half-finished requests every deploy. One that listens on a hard-coded port collides with another app. Starting and stopping a server well is a small amount of code that every framework expects you to get right.</p>${BACKEND_NOTE}` },
    { heading: 'How it works', html: `<ol><li><b>Load config</b> from environment variables (and <code>.env</code> in development): port, database URL, secrets, log level.</li><li><b>Validate it</b> at startup and fail fast with a clear message listing everything missing.</li><li><b>Create dependencies</b>: logger, database pool, cache client, external API clients.</li><li><b>Build the app</b>: register middleware, routes and the error handler.</li><li><b>Listen</b> on <code>process.env.PORT</code> (platforms set it) and host <code>0.0.0.0</code> inside containers.</li><li><b>Health checks</b>: <code>/health</code> (liveness: the process is up) and <code>/ready</code> (readiness: the database answers).</li><li><b>Graceful shutdown</b>: on <code>SIGTERM</code> stop accepting new connections, let in-flight requests finish (with a time limit), close the database pool, then exit.</li></ol><p>Start, break and stop a server in the terminal lab.</p>` },
    { heading: 'Under the hood', html: `<p><code>app.listen(3000)</code> in Express calls Node's <code>http.createServer(app).listen(3000)</code>: the operating system binds the port and queues incoming connections; Node's event loop accepts them and calls your app for each request. If the port is taken you get <code>EADDRINUSE</code>. Containers and process managers (Docker, Kubernetes, systemd, PM2) stop a process by sending <code>SIGTERM</code>, waiting a grace period (often 30 s), then <code>SIGKILL</code>. <code>server.close()</code> stops accepting connections and calls back when existing ones end; keep-alive connections may need closing too. In Python, Uvicorn and Gunicorn handle the signals and call your framework's lifespan/shutdown hooks; in Java, Spring Boot has <code>server.shutdown=graceful</code>.</p>` },
    { heading: 'Worked example', html: `<pre><code>// config.js: fail fast
export function loadConfig(env = process.env) {
  const missing = ['DATABASE_URL', 'JWT_SECRET'].filter(k =&gt; !env[k]);
  if (missing.length) throw new Error('Missing env: ' + missing.join(', '));
  return { port: Number(env.PORT ?? 3000), dbUrl: env.DATABASE_URL, jwtSecret: env.JWT_SECRET, logLevel: env.LOG_LEVEL ?? 'info' };
}

// server.js: bootstrap
const config = loadConfig();
const db = await createPool(config.dbUrl);
const app = buildApp({ db, config });                 // middleware + routes + error handler
app.get('/health', (req, res) =&gt; res.json({ ok: true }));
app.get('/ready', async (req, res) =&gt; (await db.ping()) ? res.json({ ok: true }) : res.status(503).end());

const server = app.listen(config.port, '0.0.0.0', () =&gt; logger.info({ port: config.port }, 'listening'));

process.on('SIGTERM', () =&gt; {
  logger.info('SIGTERM: draining');
  server.close(async () =&gt; { await db.end(); process.exit(0); });   // finish in-flight requests
  setTimeout(() =&gt; process.exit(1), 10_000).unref();               // give up after 10 s
});</code></pre>` },
    { heading: 'In real tools', html: `<p>Config libraries: dotenv, Zod or envalid for validation (Node), pydantic-settings (Python), Spring's <code>@ConfigurationProperties</code>. Frameworks with bootstrapping built in: NestJS (<code>NestFactory.create</code>, <code>enableShutdownHooks()</code>), Fastify (<code>fastify.close()</code> with <code>onClose</code> hooks), FastAPI lifespan events, Django's <code>manage.py runserver</code> (development) vs Gunicorn/Uvicorn (production). Platforms (Heroku, Render, Cloud Run, Railway) set <code>PORT</code> and send SIGTERM on deploys.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Reading config lazily, so a missing secret crashes later on a request.</li><li>Hard-coding port 3000 or listening on <code>localhost</code> inside a container.</li><li>No SIGTERM handler: deploys cut requests in half.</li><li>A readiness check that returns 200 while the database is down.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Validate all config at startup; print what is missing, never the secret values.</li><li>Use <code>PORT</code> from the environment.</li><li>Separate liveness and readiness.</li><li>Drain on SIGTERM with a timeout; close pools last.</li></ol>` }
  ],
  recap: [
    'Load and validate config first; fail fast.',
    'Create dependencies, build the app, then listen on PORT.',
    'Liveness and readiness health checks serve platforms and load balancers.',
    'SIGTERM → stop accepting, finish in-flight requests, close resources, exit.',
    'EADDRINUSE means the port is taken.'
  ],
  exercises: [
    {
      id: 'ss-config', title: 'Fail-fast configuration',
      instructions: '<p>Write <code>loadConfig(env)</code> returning <code>{ port, dbUrl, jwtSecret, logLevel, env }</code>. Rules:</p><ul><li><code>DATABASE_URL</code> and <code>JWT_SECRET</code> are required.</li><li><code>PORT</code> defaults to <code>3000</code>, must be an integer 1–65535.</li><li><code>JWT_SECRET</code> must be at least 32 characters.</li><li><code>LOG_LEVEL</code> defaults to <code>\'info\'</code> and must be one of <code>debug info warn error</code>.</li><li><code>NODE_ENV</code> defaults to <code>\'development\'</code> → <code>env</code>.</li></ul><p>Collect <b>all</b> problems and throw one <code>Error</code> whose message is <code>\'Invalid config: \'</code> followed by the problems joined with <code>\'; \'</code>, in this order: missing DATABASE_URL (<code>\'DATABASE_URL is required\'</code>), missing JWT_SECRET (<code>\'JWT_SECRET is required\'</code>), short secret (<code>\'JWT_SECRET must be at least 32 characters\'</code>), bad port (<code>\'PORT must be an integer from 1 to 65535\'</code>), bad level (<code>\'LOG_LEVEL must be one of debug, info, warn, error\'</code>). Never include secret values in the message.</p>',
      starter: `function loadConfig(env) {
  return { port: env.PORT, dbUrl: env.DATABASE_URL, jwtSecret: env.JWT_SECRET, logLevel: env.LOG_LEVEL, env: env.NODE_ENV };
}

console.log(loadConfig({ DATABASE_URL: 'postgres://localhost/shop', JWT_SECRET: 'x'.repeat(40) }));`,
      solution: `function loadConfig(env) {
  const problems = [];
  if (!env.DATABASE_URL) problems.push('DATABASE_URL is required');
  if (!env.JWT_SECRET) problems.push('JWT_SECRET is required');
  else if (env.JWT_SECRET.length < 32) problems.push('JWT_SECRET must be at least 32 characters');
  const port = env.PORT === undefined ? 3000 : Number(env.PORT);
  if (!Number.isInteger(port) || port < 1 || port > 65535) problems.push('PORT must be an integer from 1 to 65535');
  const logLevel = env.LOG_LEVEL || 'info';
  if (!['debug', 'info', 'warn', 'error'].includes(logLevel)) problems.push('LOG_LEVEL must be one of debug, info, warn, error');
  if (problems.length) throw new Error('Invalid config: ' + problems.join('; '));
  return { port, dbUrl: env.DATABASE_URL, jwtSecret: env.JWT_SECRET, logLevel, env: env.NODE_ENV || 'development' };
}

console.log(loadConfig({ DATABASE_URL: 'postgres://localhost/shop', JWT_SECRET: 'x'.repeat(40) }));`,
      tests: `
        const secret = 's'.repeat(40);
        test('defaults', () => assertEqual(loadConfig({ DATABASE_URL: 'pg://a', JWT_SECRET: secret }), { port: 3000, dbUrl: 'pg://a', jwtSecret: secret, logLevel: 'info', env: 'development' }));
        test('reads values', () => assertEqual(loadConfig({ DATABASE_URL: 'pg://a', JWT_SECRET: secret, PORT: '8080', LOG_LEVEL: 'warn', NODE_ENV: 'production' }).port, 8080));
        test('all problems at once', () => assertThrows(() => loadConfig({ PORT: 'abc', LOG_LEVEL: 'loud' }), 'Invalid config: DATABASE_URL is required; JWT_SECRET is required; PORT must be an integer from 1 to 65535; LOG_LEVEL must be one of debug, info, warn, error'));
        test('short secret, value not leaked', () => { let msg = ''; try { loadConfig({ DATABASE_URL: 'pg://a', JWT_SECRET: 'hunter2' }); } catch (e) { msg = e.message; } assertEqual(msg, 'Invalid config: JWT_SECRET must be at least 32 characters'); assert(!msg.includes('hunter2')); });
        test('port range', () => assertThrows(() => loadConfig({ DATABASE_URL: 'pg://a', JWT_SECRET: secret, PORT: '70000' }), 'Invalid config: PORT must be an integer from 1 to 65535'));
      `,
      hint: 'Push each problem into an array in the listed order, then throw once if the array is not empty.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'ss-deploy', title: 'Errors on every deploy',
      instructions: '<p>Every time the team deploys, monitoring shows a burst of 502 errors for about a second. The servers run in containers behind a load balancer. The Node process has no signal handling. What is the most likely fix?</p>',
      options: [
        { text: 'Handle SIGTERM: fail readiness, stop accepting new connections with server.close(), let in-flight requests finish, then exit', why: 'The container is killed mid-request today.' },
        { text: 'Increase the server\'s memory', why: 'Memory is not the cause of deploy-time errors.' },
        { text: 'Restart the load balancer after deploys', why: 'Treats the symptom, causes more errors.' },
        { text: 'Deploy at night only', why: 'Hides the problem.' }
      ],
      answer: 0,
      hint: 'What does the platform send before stopping a container?'
    }
  ],
  quiz: [
    { q: 'Why validate config at startup?', options: ['So a missing value stops the app immediately with a clear message', 'To make startup slower', 'Frameworks require it'], answer: 0, explain: 'Fail fast, not on the first request.' },
    { q: 'EADDRINUSE means:', options: ['Another process already listens on that port', 'The database is down', 'Wrong password'], answer: 0, explain: 'Pick another port or stop the other process.' },
    { q: 'Inside a container a server should listen on:', options: ['0.0.0.0 and process.env.PORT', 'localhost:3000 always', '127.0.0.1:80'], answer: 0, explain: 'Reachable from outside the container.' },
    { q: 'A readiness check should:', options: ['Report whether dependencies like the database are usable', 'Always return 200', 'Restart the server'], answer: 0, explain: 'Load balancers route only to ready instances.' },
    { q: 'server.close() in Node:', options: ['Stops new connections and waits for open ones to finish', 'Kills the process immediately', 'Deletes the database'], answer: 0, explain: 'The heart of graceful shutdown.' }
  ],
  project: {
    id: 'ss-project', title: 'A startup checklist for a new service',
    kind: 'decision',
    instructions: '<p>You are creating a new Node "notifications" service that uses PostgreSQL, Redis and an email provider API, deployed as containers on Kubernetes. Write its startup and shutdown sequence.</p>',
    prompts: [{ label: 'Startup order and checks.', rows: 5 }, { label: 'Health endpoints and shutdown.', rows: 4 }],
    checklist: ['Config validated first (DB, Redis URLs, API key, PORT).', 'Create logger, DB pool, Redis client; verify connections (or retry with backoff).', 'Register routes and error handler, then listen.', '/health (process) and /ready (DB + Redis).', 'SIGTERM: readiness false, server.close, finish jobs, close Redis and DB, exit within grace period.'],
    model: '<p>1) <code>loadConfig()</code> with Zod: DATABASE_URL, REDIS_URL, EMAIL_API_KEY, PORT. 2) Logger. 3) DB pool and Redis client with connect retries (5 tries, backoff) so the pod does not crash-loop when Postgres restarts. 4) Build app (middleware, routes, error handler). 5) Listen on PORT, 0.0.0.0. <code>/health</code> returns 200 if the process runs; <code>/ready</code> pings DB and Redis. On SIGTERM: set ready=false (load balancer stops sending), <code>server.close()</code>, wait for in-flight emails, close Redis then DB, exit 0; force exit after 25 s (grace period 30 s).</p>',
    hint: 'Config → dependencies → app → listen; reverse on shutdown.'
  }
});

window.LESSONS.push({
  id: 'routers',
  title: 'How routers really work',
  summary: 'A server router is a lookup table from method + path to a handler: static and dynamic segments, route parameters, matching order, 404 vs 405, sub-routers and mounting, and how fast routers use trees.',
  sections: [
    { heading: 'The problem', html: `<p>Every backend framework has a "router", and it can feel like magic: you write <code>router.get('/users/:id', handler)</code> and the right function runs. Once you see that a router is just a table of <i>(method, path pattern) → handler</i> plus a matching algorithm, every framework's routing syntax becomes the same idea with different spelling, and routing bugs (wrong route wins, 404 instead of 405, a sub-router that never matches) become easy to explain.</p>${BACKEND_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>Registering</b>: each route adds an entry: method, pattern, handler(s).</li><li><b>Patterns</b>: static segments (<code>/users/me</code>), parameters (<code>/users/:id</code>), optional parameters, and wildcards (<code>/files/*</code>).</li><li><b>Matching</b>: for an incoming <code>GET /users/42</code>, find the entry whose pattern matches the path and whose method matches; capture <code>id = '42'</code> into <code>req.params</code>.</li><li><b>Order vs specificity</b>: Express checks routes <i>in the order you registered them</i>, so <code>/users/:id</code> declared before <code>/users/me</code> swallows "me". Tree-based routers (Fastify, Hono, Go's <code>http.ServeMux</code>, FastAPI's Starlette, Django) prefer the more specific static segment or match in a defined order.</li><li><b>404 vs 405</b>: no path matches → 404 Not Found; the path matches but not the method → 405 Method Not Allowed with an <code>Allow</code> header.</li><li><b>Sub-routers and mounting</b>: a router for <code>/users</code> routes is built separately and mounted with a prefix (<code>app.use('/api/users', usersRouter)</code>); inside it, paths are relative.</li></ul><p>Add routes and test URLs in the widget.</p>` },
    { heading: 'Under the hood', html: `<p>The simple approach (Express) is a list of layers, each with a compiled regular expression; a request walks the list in order. That is easy to understand and lets middleware and routes interleave, but cost grows with the number of routes. High-performance routers (find-my-way in Fastify, Hono's RegExpRouter and TrieRouter, httprouter in Go) build a <b>radix tree</b> (a compressed trie) of path segments: <code>/users</code> → <code>/:id</code> → <code>/orders</code>. Matching walks the tree one segment at a time, trying static children before parameter children, so lookup time depends on path length, not route count. Mounting a sub-router stores the prefix and strips it before the sub-router matches the rest, which is why <code>req.baseUrl</code> holds the prefix.</p>` },
    { heading: 'Worked example', html: `<pre><code>const express = require('express');
const app = express();

const users = express.Router();                 // a sub-router: paths are relative
users.get('/', listUsers);                      // GET /api/users
users.get('/me', currentUser);                  // must come BEFORE '/:id' in Express
users.get('/:id', getUser);                     // GET /api/users/42 → req.params.id === '42'
users.patch('/:id', updateUser);
users.get('/:id/orders/:orderId', getUserOrder);

app.use('/api/users', users);                   // mount at a prefix
app.get('/files/*', serveFile);                 // wildcard: req.params[0] = 'a/b.png'

// the table this builds (simplified)
// GET    /api/users
// GET    /api/users/me
// GET    /api/users/:id
// PATCH  /api/users/:id
// GET    /api/users/:id/orders/:orderId
// GET    /files/*
// DELETE /api/users/42  → 404 in Express by default (405 in many other frameworks)</code></pre>` },
    { heading: 'In real tools', html: `<p>Express (<code>express.Router</code>), Fastify (find-my-way), Hono, Koa (@koa/router), NestJS (<code>@Controller('users')</code> + <code>@Get(':id')</code>, built on Express or Fastify), Django (<code>urlpatterns</code> with <code>path('users/&lt;int:id&gt;/', view)</code>), Flask (<code>@app.route('/users/&lt;int:id&gt;')</code>), FastAPI (<code>APIRouter</code>, <code>@router.get('/users/{id}')</code>), Spring (<code>@GetMapping("/users/{id}")</code>), Rails (<code>resources :users</code>). Same table, different syntax; next lesson compares them.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Declaring <code>/:id</code> before <code>/me</code> in Express.</li><li>Forgetting the mount prefix inside a sub-router (<code>users.get('/api/users/:id')</code> becomes <code>/api/users/api/users/:id</code>).</li><li>Treating every param as a number: <code>req.params.id</code> is always a string.</li><li>Returning 404 for a wrong method when clients expect 405.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>One router per resource or feature, mounted at a prefix.</li><li>Static routes before dynamic ones (or use a specificity-based router).</li><li>Validate and convert params at the edge.</li><li>Print your route table (many frameworks can) when debugging.</li></ol>` }
  ],
  recap: [
    'A router maps (method, path pattern) to handlers.',
    'Parameters are captured from the path into req.params (as strings).',
    'Express matches in registration order; tree routers prefer specific segments.',
    '404: no path; 405: path but not that method.',
    'Sub-routers are mounted at a prefix and match the rest of the path.'
  ],
  exercises: [
    {
      id: 'rtr-build', title: 'Build a router',
      instructions: '<p>Write <code>createRouter()</code> returning <code>{ add(method, pattern, handler), mount(prefix, subRouter), match(method, path) }</code>. Patterns are split on <code>/</code>; <code>:name</code> captures a segment; a final <code>*</code> captures the rest as <code>params[\'*\']</code>. <code>match</code> returns:</p><ul><li><code>{ handler, params }</code> for the best match. When several patterns fit, prefer the one whose segments are more specific from left to right: static beats <code>:param</code>, which beats <code>*</code> (so <code>/users/me</code> beats <code>/users/:id</code> whatever the order).</li><li><code>{ status: 405, allow }</code> if some pattern matches the path but not with this method; <code>allow</code> is the sorted list of allowed methods.</li><li><code>{ status: 404 }</code> otherwise.</li></ul><p><code>mount(prefix, sub)</code> adds every route of <code>sub</code> under the prefix.</p>',
      starter: `function createRouter() {
  const routes = [];
  return {
    routes,
    add(method, pattern, handler) { routes.push({ method, pattern, handler }); },
    mount(prefix, sub) {},
    match(method, path) {
      const r = routes.find(r => r.method === method && r.pattern === path);
      return r ? { handler: r.handler, params: {} } : { status: 404 };
    }
  };
}

const users = createRouter();
users.add('GET', '/:id', 'getUser');
users.add('GET', '/me', 'currentUser');
const app = createRouter();
app.mount('/api/users', users);
console.log(app.match('GET', '/api/users/me'));`,
      solution: `function createRouter() {
  const routes = [];
  const segs = p => p.split('/').filter(Boolean);
  function fit(pattern, path) {
    const a = segs(pattern), b = segs(path), params = {}, rank = [];
    for (let i = 0; i < a.length; i++) {
      if (a[i] === '*') { params['*'] = b.slice(i).join('/'); rank.push(0); return { params, rank }; }
      if (i >= b.length) return null;
      if (a[i].startsWith(':')) { params[a[i].slice(1)] = decodeURIComponent(b[i]); rank.push(1); }
      else if (a[i] === b[i]) rank.push(2);
      else return null;
    }
    return a.length === b.length ? { params, rank } : null;
  }
  function better(x, y) {
    for (let i = 0; i < Math.max(x.length, y.length); i++) {
      const p = x[i] ?? -1, q = y[i] ?? -1;
      if (p !== q) return p > q;
    }
    return false;
  }
  return {
    routes,
    add(method, pattern, handler) { routes.push({ method, pattern, handler }); },
    mount(prefix, sub) {
      for (const r of sub.routes) routes.push({ method: r.method, pattern: prefix.replace(/\\/$/, '') + (r.pattern === '/' ? '' : r.pattern), handler: r.handler });
    },
    match(method, path) {
      let best = null; const allow = new Set();
      for (const r of routes) {
        const f = fit(r.pattern, path);
        if (!f) continue;
        if (r.method !== method) { allow.add(r.method); continue; }
        if (!best || better(f.rank, best.rank)) best = { handler: r.handler, params: f.params, rank: f.rank };
      }
      if (best) return { handler: best.handler, params: best.params };
      if (allow.size) return { status: 405, allow: [...allow].sort() };
      return { status: 404 };
    }
  };
}

const users = createRouter();
users.add('GET', '/:id', 'getUser');
users.add('GET', '/me', 'currentUser');
const app = createRouter();
app.mount('/api/users', users);
console.log(app.match('GET', '/api/users/me'));`,
      tests: `
        const users = createRouter();
        users.add('GET', '/', 'list'); users.add('GET', '/:id', 'get'); users.add('GET', '/me', 'me'); users.add('PATCH', '/:id', 'update'); users.add('GET', '/:id/orders/:orderId', 'order');
        const app = createRouter();
        app.mount('/api/users', users); app.add('GET', '/files/*', 'file'); app.add('GET', '/health', 'health');
        test('param', () => assertEqual(app.match('GET', '/api/users/42'), { handler: 'get', params: { id: '42' } }));
        test('static beats param regardless of order', () => assertEqual(app.match('GET', '/api/users/me').handler, 'me'));
        test('mounted root', () => assertEqual(app.match('GET', '/api/users').handler, 'list'));
        test('two params', () => assertEqual(app.match('GET', '/api/users/7/orders/981').params, { id: '7', orderId: '981' }));
        test('wildcard', () => assertEqual(app.match('GET', '/files/img/oak.png'), { handler: 'file', params: { '*': 'img/oak.png' } }));
        test('405 with allow', () => assertEqual(app.match('DELETE', '/api/users/42'), { status: 405, allow: ['GET', 'PATCH'] }));
        test('404', () => assertEqual(app.match('GET', '/nope'), { status: 404 }));
      `,
      hint: 'Score each segment (static 2, param 1, wildcard 0) and compare scores left to right; collect other methods for 405.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'rtr-order', title: '/users/me returns "User not found"',
      instructions: '<p>In Express: <code>router.get(\'/users/:id\', getUser); router.get(\'/users/me\', currentUser);</code>. <code>GET /users/me</code> responds 404 "User not found". Why?</p>',
      options: [
        { text: 'Express matches in order: /users/:id matches first with id = "me"; register /users/me before it', why: 'Registration order decides in Express.' },
        { text: 'The route needs a trailing slash', why: 'Not the issue.' },
        { text: '"me" is a reserved word', why: 'It is just a string.' },
        { text: 'currentUser is not exported', why: 'It would never be reached anyway.' }
      ],
      answer: 0,
      hint: 'Which route does Express try first?'
    }
  ],
  quiz: [
    { q: 'In GET /users/42 matched by /users/:id, req.params.id is:', options: ["'42' (a string)", '42 (a number)', 'undefined'], answer: 0, explain: 'Convert it yourself.' },
    { q: 'The path exists but not for this method. The correct status is:', options: ['405 Method Not Allowed', '404 Not Found', '500'], answer: 0, explain: 'With an Allow header.' },
    { q: 'Inside a router mounted at /api/users, a route for /api/users/:id is written as:', options: ["'/:id'", "'/api/users/:id'", "'users/:id'"], answer: 0, explain: 'Paths are relative to the mount point.' },
    { q: 'Radix-tree routers are fast because:', options: ['They walk path segments instead of testing every route', 'They cache responses', 'They skip middleware'], answer: 0, explain: 'Time depends on path length.' },
    { q: 'Express chooses between matching routes by:', options: ['Registration order', 'Alphabetical order', 'Random choice'], answer: 0, explain: 'First match wins.' }
  ],
  project: {
    id: 'rtr-project', title: 'Route table for a library API',
    kind: 'decision',
    instructions: '<p>Design the route table for a library API: books (list with search and pagination, get, create, update, delete), a book\'s copies, members, loans (borrow a copy, return it, list a member\'s loans), and the current member\'s profile. Show routers and mount points.</p>',
    prompts: [{ label: 'Routers and routes (method + path).', rows: 10 }, { label: 'Ordering and status codes.', rows: 3 }],
    checklist: ['books, members, loans routers mounted under /api.', 'Nested copies under /books/:bookId/copies.', '/members/me before /members/:id.', 'Loans as a resource (POST /loans, PATCH /loans/:id { returnedAt }).', '201/204/404/405/409 used correctly.'],
    model: '<pre>app.use(\'/api/books\', books)\n  GET / ?q=&amp;page=   POST /   GET /:bookId   PATCH /:bookId   DELETE /:bookId\n  GET /:bookId/copies   POST /:bookId/copies\napp.use(\'/api/members\', members)\n  GET /me   (before /:memberId)   GET /:memberId   GET /:memberId/loans\napp.use(\'/api/loans\', loans)\n  POST /  { copyId, memberId } → 201 | 409 if already on loan\n  PATCH /:loanId  { returnedAt } → 200</pre><p>Unknown paths 404; wrong methods 405 with Allow (if the framework supports it).</p>',
    hint: 'Resources as routers, nested where ownership is clear.'
  }
});

window.LESSONS.push({
  id: 'whichrouter',
  title: '"Which router?" Server routers, browser routers and every framework\'s spelling',
  summary: 'Why "router" means different things: Express Router vs Fastify, Hono, NestJS, Django, Flask, FastAPI and Spring on the server, and React Router, Vue Router and Angular Router in the browser. One idea, two places, many syntaxes.',
  sections: [
    { heading: 'The problem', html: `<p>You read "we use Express Router" in one tutorial, "we switched to Fastify's router" in another, "FastAPI APIRouter" in a third, and "React Router" in a frontend project. Are these competitors? Do you need several? The confusion comes from one word being used for two different jobs in two different places, plus every framework inventing its own spelling.</p>${BACKEND_NOTE}` },
    { heading: 'How it works', html: `<p><b>Two kinds of router:</b></p><ul><li><b>Server-side routers</b> run on the server. They map an HTTP request (method + path) to a handler that returns data or HTML. Examples: Express Router, Fastify, Hono, Koa Router, NestJS controllers, Django URLconf, Flask routes, FastAPI APIRouter, Spring <code>@RequestMapping</code>, Rails <code>routes.rb</code>, ASP.NET endpoint routing.</li><li><b>Client-side routers</b> run in the browser. They map the URL in the address bar to which <i>component</i> to show, without asking the server for a new page. Examples: React Router, TanStack Router, Vue Router, Angular Router, SvelteKit's router.</li></ul><p><b>Server routers are usually not something you pick separately.</b> They come with the framework: choosing Express gives you Express Router; choosing FastAPI gives you APIRouter. "Using another router" usually means "using another framework" (Fastify instead of Express), or a framework built on another one (NestJS runs on Express or Fastify underneath, and its <code>@Controller</code> decorators register routes into that router).</p><p><b>One app often has both</b>: React Router decides that <code>/orders/42</code> shows <code>&lt;OrderPage&gt;</code>; that page fetches <code>GET /api/orders/42</code>, which Express Router sends to <code>getOrder</code>. Meta-frameworks (Next.js, Nuxt, SvelteKit) put both in one project with file-based routing.</p><p>The picture compares them side by side; the workflow follows one click through both routers.</p>` },
    { heading: 'Under the hood', html: `<p>Server routers receive every request; their table must cover the whole API and they answer with status codes. Client routers listen to the History API (<code>pushState</code>, <code>popstate</code>) and only ever see paths of the single-page app; there is no "405" in a browser router, just a "not found" component. A deep link like <code>/orders/42</code> typed into the address bar first hits the <i>server</i>, which must return <code>index.html</code> for any non-API path (the "SPA fallback") so the client router can take over. That interplay is where many "works when I click, 404 when I refresh" bugs come from.</p>` },
    { heading: 'Worked example', html: `<pre><code>// The same "get one order" route in each server framework

// Express
router.get('/orders/:id', (req, res) =&gt; res.json(service.get(req.params.id)));
// Fastify
fastify.get('/orders/:id', async (request) =&gt; service.get(request.params.id));
// Hono
app.get('/orders/:id', (c) =&gt; c.json(service.get(c.req.param('id'))));
// NestJS
@Controller('orders') class OrdersController { @Get(':id') get(@Param('id') id: string) { return this.service.get(id); } }

# Flask
@bp.get('/orders/&lt;int:id&gt;')
def get_order(id): return service.get(id)
# Django
path('orders/&lt;int:id&gt;/', views.order_detail)
# FastAPI
@router.get('/orders/{id}')
def get_order(id: int): return service.get(id)

// Spring Boot (Java)
@GetMapping("/orders/{id}") Order get(@PathVariable long id) { return service.get(id); }

// …and the browser router that shows the page
// React Router
{ path: 'orders/:id', element: &lt;OrderPage /&gt; }     // OrderPage fetches /api/orders/:id</code></pre>` },
    { heading: 'In real tools', html: `<p>Node: Express (most common), Fastify (faster, schema-based), Hono (tiny, runs on edge runtimes), Koa, NestJS (structure on top of Express/Fastify). Python: Django, Flask, FastAPI. Java: Spring Boot. C#: ASP.NET Core. Ruby: Rails. PHP: Laravel. Go: net/http's ServeMux, Gin, Chi. Browser: React Router/TanStack Router, Vue Router, Angular Router. Full-stack: Next.js, Nuxt, SvelteKit, Remix (React Router framework mode) route both pages and API endpoints from files.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Thinking you must install React Router to make an Express API work (or vice versa).</li><li>Adding Express Router to a Fastify app.</li><li>Forgetting the SPA fallback, so refreshing a client route returns 404.</li><li>Giving client routes and API routes overlapping paths without an <code>/api</code> prefix.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Pick the server framework; use its router.</li><li>Prefix API routes (<code>/api</code>) to keep them apart from page routes.</li><li>Configure the SPA fallback for client-routed apps.</li><li>Learn the shared idea once; translate syntax per framework.</li></ol>` }
  ],
  recap: [
    'Server routers map HTTP requests to handlers; client routers map URLs to components.',
    'A server router comes with its framework; "another router" usually means another framework.',
    'NestJS decorators register routes into Express or Fastify underneath.',
    'One app usually has a browser router and a server router working together.',
    'Deep links need the server to serve index.html for client routes.'
  ],
  exercises: [
    {
      id: 'wr-express', title: 'Mount routers in (look-alike) Express',
      instructions: '<p>Build an Express app with two routers:</p><ul><li><code>ordersRouter</code>: <code>GET /</code> returns the array <code>orders</code>; <code>GET /:id</code> returns the order whose id equals the param (as a number), or status 404 with <code>{ error: \'Order not found\' }</code>.</li><li><code>healthRouter</code>: <code>GET /</code> returns <code>{ ok: true }</code>.</li></ul><p>Mount <code>ordersRouter</code> at <code>/api/orders</code> and <code>healthRouter</code> at <code>/health</code>. Finally add an SPA fallback: any other <code>GET</code> that does not start with <code>/api</code> responds with the text <code>\'&lt;!doctype html&gt;&lt;div id="root"&gt;&lt;/div&gt;\'</code> (use <code>res.send</code>), while unknown <code>/api</code> paths keep the default 404.</p>',
      starter: `const express = require('express');
const app = express();
const orders = [{ id: 1, total: 48 }, { id: 2, total: 96 }];

const ordersRouter = express.Router();
ordersRouter.get('/api/orders', (req, res) => res.json(orders));

app.use(ordersRouter);`,
      solution: `const express = require('express');
const app = express();
const orders = [{ id: 1, total: 48 }, { id: 2, total: 96 }];

const ordersRouter = express.Router();
ordersRouter.get('/', (req, res) => res.json(orders));
ordersRouter.get('/:id', (req, res) => {
  const order = orders.find(o => o.id === Number(req.params.id));
  if (!order) return res.status(404).json({ error: 'Order not found' });
  res.json(order);
});

const healthRouter = express.Router();
healthRouter.get('/', (req, res) => res.json({ ok: true }));

app.use('/api/orders', ordersRouter);
app.use('/health', healthRouter);
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  res.send('<!doctype html><div id="root"></div>');
});`,
      tests: `
        test('list', async () => assertEqual((await inject(app, 'GET', '/api/orders')).body, [{ id: 1, total: 48 }, { id: 2, total: 96 }]));
        test('one', async () => assertEqual((await inject(app, 'GET', '/api/orders/2')).body, { id: 2, total: 96 }));
        test('missing order', async () => { const r = await inject(app, 'GET', '/api/orders/9'); assertEqual([r.status, r.body], [404, { error: 'Order not found' }]); });
        test('health', async () => assertEqual((await inject(app, 'GET', '/health')).body, { ok: true }));
        test('SPA fallback for page routes', async () => { const r = await inject(app, 'GET', '/orders/2'); assertEqual([r.status, r.text], [200, '<!doctype html><div id="root"></div>']); });
        test('unknown api path stays 404', async () => assertEqual((await inject(app, 'GET', '/api/nope')).status, 404));
      `,
      hint: 'Routes inside a router are relative ("/" and "/:id"); mount with app.use(prefix, router); the fallback calls next() for /api paths.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'wr-kind', title: 'Server router or browser router?',
      instructions: '<p>Sort each tool by where its router runs.</p>',
      buckets: ['Server-side router', 'Client-side (browser) router'],
      items: [
        { text: 'Express Router', bucket: 'Server-side router', why: 'Maps HTTP requests to handlers.' },
        { text: 'React Router', bucket: 'Client-side (browser) router', why: 'Maps URLs to components.' },
        { text: 'FastAPI APIRouter', bucket: 'Server-side router', why: 'Python API routes.' },
        { text: 'Vue Router', bucket: 'Client-side (browser) router', why: 'Vue views.' },
        { text: 'NestJS @Controller / @Get', bucket: 'Server-side router', why: 'Decorators register server routes.' },
        { text: 'Angular Router', bucket: 'Client-side (browser) router', why: 'Angular components.' },
        { text: 'Django urlpatterns', bucket: 'Server-side router', why: 'URLconf.' }
      ],
      hint: 'Does it answer HTTP requests, or swap components on screen?'
    }
  ],
  quiz: [
    { q: 'If a team "switches from Express Router to Fastify\'s router", they most likely:', options: ['Switched the server framework from Express to Fastify', 'Added React Router', 'Changed databases'], answer: 0, explain: 'The router comes with the framework.' },
    { q: 'React Router decides:', options: ['Which component to show for the URL in the browser', 'Which server handler runs', 'Which database to use'], answer: 0, explain: 'Client-side routing.' },
    { q: 'NestJS @Get(\':id\') ultimately:', options: ['Registers a route in the underlying Express or Fastify router', 'Runs in the browser', 'Creates a database table'], answer: 0, explain: 'Decorators are metadata.' },
    { q: 'Refreshing /orders/42 in a React SPA returns 404 from the server. Fix?', options: ['Serve index.html for non-API paths (SPA fallback)', 'Install Vue Router', 'Use POST'], answer: 0, explain: 'The server must hand the URL to the client router.' },
    { q: 'In FastAPI, path parameters are written as:', options: ["'/orders/{id}'", "'/orders/:id'", "'/orders/<id>'"], answer: 0, explain: 'Express uses :id, Flask/Django <int:id>.' }
  ],
  project: {
    id: 'wr-project', title: 'Explain the routing of a full-stack app',
    kind: 'decision',
    instructions: '<p>A new teammate asks why the project has "three routers": <code>src/router.tsx</code> (React Router), <code>server/routes/*.ts</code> (Express) and <code>nginx.conf</code> with <code>location /api</code> and <code>try_files $uri /index.html</code>. Explain what each does and trace a click on "Order #42" and a browser refresh on <code>/orders/42</code>.</p>',
    prompts: [{ label: 'What each "router" does.', rows: 4 }, { label: 'The click and the refresh, step by step.', rows: 5 }],
    checklist: ['React Router: URL → component in the browser.', 'Express: /api requests → handlers.', 'nginx: sends /api to Express, other paths to static files or index.html.', 'Click: pushState, component renders, fetch /api/orders/42.', 'Refresh: request hits nginx → index.html → React Router renders → fetch API.'],
    model: '<p>nginx is the front door: <code>/api/*</code> is proxied to the Express server; everything else is static files, and unknown paths get <code>index.html</code>. Express Router maps <code>/api/orders/:id</code> to <code>getOrder</code>. React Router maps <code>/orders/:id</code> to <code>&lt;OrderPage&gt;</code>. Click: React Router calls pushState, renders OrderPage, which fetches <code>/api/orders/42</code> → nginx → Express → JSON. Refresh: browser requests <code>/orders/42</code> → nginx finds no file → <code>index.html</code> → app boots → React Router reads the URL → OrderPage → same API call.</p>',
    hint: 'Front door, API router, page router.'
  }
});

window.LESSONS.push({
  id: 'controllers',
  title: 'Controllers: reading the request, calling services, shaping the response',
  summary: 'The controller (handler) layer: extract and validate input from params, query, body and headers, call exactly the services it needs, and map results and errors to status codes and response bodies. Keep it thin.',
  sections: [
    { heading: 'The problem', html: `<p>The first version of most APIs puts everything in the route handler: parsing, validation, SQL, business rules, emails, response formatting. It works until you need the same logic from a background job, a CLI or a second endpoint, or until you try to test a rule without starting a server. Controllers exist to be the thin HTTP adapter around your real logic.</p>${BACKEND_NOTE}` },
    { heading: 'How it works', html: `<p>A controller (Express "handler", Django "view", Spring <code>@RestController</code> method, NestJS controller method, FastAPI path operation) does four things:</p><ol><li><b>Extract</b> input: <code>req.params</code> (path), <code>req.query</code> (filters, pagination), <code>req.body</code> (JSON), headers, and the authenticated user (set by middleware).</li><li><b>Validate and convert</b>: strings to numbers, required fields, limits. Invalid input → 400 (or 422) with field errors.</li><li><b>Call a service</b> with plain values, not <code>req</code> and <code>res</code>.</li><li><b>Shape the response</b>: status code (200, 201 + Location, 204, 404), headers, and a body built from a DTO (never the raw database row).</li></ol><p>Errors thrown by services (NotFound, Conflict, Forbidden) bubble to the global error handler, which turns them into status codes (lesson 16.9). Follow one request through a thin controller in the workflow.</p>` },
    { heading: 'Under the hood', html: `<p>Frameworks differ in how much of this they do for you. In Express you read <code>req</code> and call <code>res.status().json()</code> by hand. NestJS uses decorators (<code>@Param</code>, <code>@Body</code>, <code>@Query</code>) and pipes (<code>ValidationPipe</code>) to extract and validate before your method runs, then serialises whatever you return. FastAPI reads the function signature and Pydantic models to parse and validate automatically, returning 422 on errors. Spring binds <code>@PathVariable</code>, <code>@RequestBody</code> and runs Bean Validation. Under all of them is the same pattern: input binding → validation → your method → output serialisation.</p>` },
    { heading: 'Worked example', html: `<pre><code>// orders.controller.js: thin
export function makeOrdersController(orderService) {
  return {
    async create(req, res) {
      const { productId, quantity } = req.body ?? {};
      const errors = {};
      if (typeof productId !== 'string') errors.productId = 'Required';
      if (!Number.isInteger(quantity) || quantity &lt; 1) errors.quantity = 'Must be a whole number ≥ 1';
      if (Object.keys(errors).length) return res.status(400).json({ errors });

      const order = await orderService.place(req.user.id, { productId, quantity });   // plain values in
      res.status(201).location('/api/orders/' + order.id).json(toOrderDto(order));      // DTO out
    },
    async get(req, res) {
      const order = await orderService.get(req.user.id, Number(req.params.id));        // throws NotFound
      res.json(toOrderDto(order));
    }
  };
}

// routes.js
router.post('/', controller.create);
router.get('/:id', controller.get);</code></pre>` },
    { heading: 'In real tools', html: `<p>MVC frameworks (Rails, Laravel, Django, ASP.NET MVC, Spring MVC) call them controllers or views. NestJS has <code>@Controller()</code> classes. Express and Fastify call them handlers. Validation helpers: Zod, Joi, express-validator, class-validator (NestJS), Pydantic (FastAPI), DRF serializers. API test tools (Supertest, Fastify's <code>inject</code>, FastAPI's <code>TestClient</code>) test controllers through HTTP.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Business rules and SQL in the controller.</li><li>Passing <code>req</code> or <code>res</code> into services.</li><li>Returning database rows with internal fields (password hashes).</li><li>200 for everything, or 500 for invalid input.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Controllers translate HTTP ↔ plain calls; nothing more.</li><li>Validate at the edge with a schema.</li><li>Return DTOs and correct status codes.</li><li>Let services throw domain errors; map them centrally.</li></ol>` }
  ],
  recap: [
    'Controllers extract, validate, call a service, and shape the response.',
    'Services get plain values, never req or res.',
    'Invalid input → 400/422 with field errors; created → 201 + Location.',
    'Return DTOs, not database rows.',
    'Framework decorators and schemas automate binding and validation.'
  ],
  exercises: [
    {
      id: 'ctl-thin', title: 'A thin products controller',
      instructions: '<p>A <code>productService</code> is given (do not change it). Write <code>makeProductsController(service)</code> returning <code>{ list, create }</code> handlers and wire them into the Express app at <code>GET /api/products</code> and <code>POST /api/products</code>:</p><ul><li><code>list</code>: query <code>?maxPrice=</code> (optional) and <code>?limit=</code> (default 10, max 50). If <code>maxPrice</code> is given but not a number → 400 <code>{ errors: { maxPrice: \'Must be a number\' } }</code>. Call <code>service.search({ maxPrice, limit })</code> with numbers (<code>maxPrice</code> <code>undefined</code> if absent) and return the result.</li><li><code>create</code>: body <code>{ name, price }</code>. Errors: <code>name</code> missing or blank → <code>\'Required\'</code>; <code>price</code> not a positive number → <code>\'Must be a positive number\'</code>. Return 400 <code>{ errors }</code> with all field errors. Otherwise call <code>service.create({ name: name.trim(), price })</code> and respond <b>201</b> with header <code>Location: /api/products/&lt;id&gt;</code> and the body <code>{ id, name, price }</code> only (the service returns extra internal fields).</li></ul>',
      starter: `const express = require('express');
const productService = {
  items: [{ id: 1, name: 'Oak bowl', price: 48, costPrice: 20 }, { id: 2, name: 'Linen cloth', price: 18, costPrice: 6 }],
  search({ maxPrice, limit }) { return this.items.filter(p => maxPrice === undefined || p.price <= maxPrice).slice(0, limit).map(({ id, name, price }) => ({ id, name, price })); },
  create({ name, price }) { const p = { id: this.items.length + 1, name, price, costPrice: price / 2, createdBy: 'system' }; this.items.push(p); return p; }
};

function makeProductsController(service) {
  return {
    list(req, res) { res.json(service.items); },
    create(req, res) { res.json(service.create(req.body)); }
  };
}

const app = express();
app.use(express.json());
const c = makeProductsController(productService);
app.get('/api/products', c.list);
app.post('/api/products', c.create);`,
      solution: `const express = require('express');
const productService = {
  items: [{ id: 1, name: 'Oak bowl', price: 48, costPrice: 20 }, { id: 2, name: 'Linen cloth', price: 18, costPrice: 6 }],
  search({ maxPrice, limit }) { return this.items.filter(p => maxPrice === undefined || p.price <= maxPrice).slice(0, limit).map(({ id, name, price }) => ({ id, name, price })); },
  create({ name, price }) { const p = { id: this.items.length + 1, name, price, costPrice: price / 2, createdBy: 'system' }; this.items.push(p); return p; }
};

function makeProductsController(service) {
  return {
    list(req, res) {
      let maxPrice;
      if (req.query.maxPrice !== undefined) {
        maxPrice = Number(req.query.maxPrice);
        if (Number.isNaN(maxPrice)) return res.status(400).json({ errors: { maxPrice: 'Must be a number' } });
      }
      const limit = Math.min(50, Number(req.query.limit) || 10);
      res.json(service.search({ maxPrice, limit }));
    },
    create(req, res) {
      const { name, price } = req.body || {};
      const errors = {};
      if (typeof name !== 'string' || !name.trim()) errors.name = 'Required';
      if (typeof price !== 'number' || !(price > 0)) errors.price = 'Must be a positive number';
      if (Object.keys(errors).length) return res.status(400).json({ errors });
      const p = service.create({ name: name.trim(), price });
      res.status(201).set('Location', '/api/products/' + p.id).json({ id: p.id, name: p.name, price: p.price });
    }
  };
}

const app = express();
app.use(express.json());
const c = makeProductsController(productService);
app.get('/api/products', c.list);
app.post('/api/products', c.create);`,
      tests: `
        test('list with filter', async () => assertEqual((await inject(app, 'GET', '/api/products?maxPrice=20')).body, [{ id: 2, name: 'Linen cloth', price: 18 }]));
        test('limit capped at 50 and passed as number', async () => { let got; const spy = { search: a => (got = a, []) }; const a2 = express(); a2.get('/p', makeProductsController(spy).list); await inject(a2, 'GET', '/p?limit=500'); assertEqual(got, { maxPrice: undefined, limit: 50 }); });
        test('bad maxPrice', async () => { const r = await inject(app, 'GET', '/api/products?maxPrice=cheap'); assertEqual([r.status, r.body], [400, { errors: { maxPrice: 'Must be a number' } }]); });
        test('create validates all fields', async () => { const r = await inject(app, 'POST', '/api/products', { body: { name: '  ', price: -3 } }); assertEqual([r.status, r.body], [400, { errors: { name: 'Required', price: 'Must be a positive number' } }]); });
        test('create: 201, Location, DTO only', async () => { const r = await inject(app, 'POST', '/api/products', { body: { name: ' Stool ', price: 120 } }); assertEqual([r.status, r.headers.location, r.body], [201, '/api/products/3', { id: 3, name: 'Stool', price: 120 }]); });
      `,
      hint: 'Convert query strings with Number(); collect field errors in an object; respond with res.status(201).set("Location", …).json(dto).'
    },
    {
      kind: 'scenario', type: 'choice', id: 'ctl-cli', title: 'The CLI needs the same logic',
      instructions: '<p>The "import products from CSV" feature must reuse the rules of <code>POST /products</code> (price rounding, duplicate SKU check, search index update). Today all of that lives inside the Express handler. What should you do?</p>',
      options: [
        { text: 'Move the rules into a ProductService method; the controller and the CLI both call it', why: 'The service is HTTP-free and reusable.' },
        { text: 'Have the CLI send HTTP requests to the running server', why: 'Possible, but couples a batch job to the web server.' },
        { text: 'Copy the handler code into the CLI', why: 'Two copies drift apart.' },
        { text: 'Create fake req and res objects in the CLI', why: 'A sign the logic is in the wrong layer.' }
      ],
      answer: 0,
      hint: 'Which layer should not know about HTTP?'
    }
  ],
  quiz: [
    { q: 'A controller\'s job is to:', options: ['Translate HTTP input to a service call and the result back to HTTP', 'Run SQL', 'Hold business rules'], answer: 0, explain: 'A thin adapter.' },
    { q: 'Invalid request body fields should usually return:', options: ['400 (or 422) with field errors', '500', '200 with an error flag'], answer: 0, explain: 'Client error.' },
    { q: 'Why return a DTO instead of the database row?', options: ['To control exactly which fields leave the server', 'It is faster to type', 'JSON requires it'], answer: 0, explain: 'No internal fields leak.' },
    { q: 'Query string values in Express arrive as:', options: ['Strings that you convert', 'Numbers', 'Booleans'], answer: 0, explain: 'Validate and convert.' },
    { q: 'In FastAPI, validation of the body happens:', options: ['Automatically from the Pydantic model in the signature', 'Never', 'In the database'], answer: 0, explain: 'Returns 422 on errors.' }
  ],
  project: {
    id: 'ctl-project', title: 'Refactor a fat handler',
    kind: 'decision',
    instructions: '<p>A 180-line Express handler for <code>POST /bookings</code> parses the body, checks the user\'s membership in SQL, checks room availability in SQL, applies a discount rule, inserts the booking, sends a confirmation email and returns the inserted row. Plan the split into layers.</p>',
    prompts: [{ label: 'What goes in controller, service, repositories and other modules.', rows: 6 }, { label: 'Tests you can now write.', rows: 3 }],
    checklist: ['Controller: parse + validate body, call bookingService.book, 201 + DTO.', 'Service: membership check, availability, discount, create, then notify.', 'Repositories: members, rooms, bookings.', 'Email via a notifier interface.', 'Unit tests for the service with fake repositories; HTTP tests for the controller.'],
    model: '<p>Controller (15 lines): validate <code>{ roomId, from, to }</code> with Zod, call <code>bookingService.book(req.user.id, input)</code>, respond 201 with <code>Location</code> and <code>toBookingDto</code>. BookingService: <code>members.isActive</code>, <code>rooms.isFree(roomId, from, to)</code>, <code>pricing.discountFor(member)</code>, <code>bookings.create</code>, then <code>notifier.bookingConfirmed</code> (could be queued). Repositories wrap SQL. Tests: service unit tests with in-memory repositories (free/busy rooms, discounts, inactive member throws Forbidden); a few HTTP tests for 400/201 via inject or Supertest.</p>',
    hint: 'HTTP at the edge, rules in the middle, SQL at the bottom.'
  }
});

window.LESSONS.push({
  id: 'services',
  title: 'Services: where the business rules live',
  summary: 'The service layer holds use cases and business rules, free of HTTP and SQL: it takes plain input, coordinates repositories and other services, enforces rules, throws domain errors, and is the easiest layer to unit test.',
  sections: [
    { heading: 'The problem', html: `<p>"Members can borrow at most 3 books", "a refund over €200 needs a manager", "an order total includes VAT by country". Rules like these are the reason the software exists. If they are scattered across controllers, SQL queries and frontend code, they get duplicated, contradict each other, and nobody can test them without a running server and database. The service layer gives every rule one home.</p>${BACKEND_NOTE}` },
    { heading: 'How it works', html: `<ul><li>A <b>service</b> is a module or class with one method per use case: <code>loanService.borrow(memberId, copyId)</code>, <code>orderService.place(userId, cart)</code>.</li><li>It receives <b>plain values</b> (ids, DTOs, the current user), not <code>req</code>/<code>res</code>.</li><li>It <b>coordinates</b> repositories (data) and other services or clients (payments, email), usually through <b>injected dependencies</b> so tests can pass fakes.</li><li>It <b>enforces rules</b> and throws <b>domain errors</b> with meaning: <code>NotFoundError</code>, <code>ConflictError</code>, <code>ForbiddenError</code>, <code>ValidationError</code>. The error handler maps them to 404, 409, 403, 422.</li><li>It defines <b>transaction boundaries</b>: everything in one use case succeeds or fails together.</li></ul><p>Try the rules in the widget and watch which error each case raises.</p>` },
    { heading: 'Under the hood', html: `<p>"Dependency injection" just means the service does not create its own dependencies; they are passed in. In plain JavaScript a factory function does it: <code>makeLoanService({ loans, copies, clock })</code>. NestJS, Angular, Spring and ASP.NET Core have a DI container that builds the graph for you from constructor parameters (<code>constructor(private loans: LoansRepository)</code>). Injecting a <code>clock</code> (instead of calling <code>Date.now()</code>) makes time-based rules testable. Some teams go further with "hexagonal" or "clean" architecture, where the service layer only depends on interfaces (ports) and adapters implement them; the idea is the same, the vocabulary bigger.</p>` },
    { heading: 'Worked example', html: `<pre><code>export class ConflictError extends Error { status = 409; }
export class NotFoundError extends Error { status = 404; }

export function makeLoanService({ loans, copies, members, clock }) {
  return {
    async borrow(memberId, copyId) {
      const member = await members.get(memberId);
      if (!member) throw new NotFoundError('Member not found');
      const copy = await copies.get(copyId);
      if (!copy) throw new NotFoundError('Copy not found');
      if (await loans.activeForCopy(copyId)) throw new ConflictError('Copy is already on loan');
      if ((await loans.activeForMember(memberId)).length &gt;= 3) throw new ConflictError('Loan limit reached');
      const due = new Date(clock.now() + 21 * 86400000);              // rule: 3 weeks
      return loans.create({ memberId, copyId, due });
    }
  };
}

// a unit test with fakes, no HTTP, no database
const service = makeLoanService({ loans: fakeLoans([]), copies: fakeCopies([{ id: 7 }]), members: fakeMembers([{ id: 1 }]), clock: { now: () =&gt; 0 } });
await service.borrow(1, 7);   // → { memberId: 1, copyId: 7, due: 1970-01-22 }</code></pre>` },
    { heading: 'In real tools', html: `<p>NestJS <code>@Injectable()</code> services, Spring <code>@Service</code>, ASP.NET Core services registered with <code>builder.Services.AddScoped</code>, Laravel service classes, Django "services.py" (or fat models, Django's traditional home for rules), Rails models and service objects, FastAPI functions with <code>Depends()</code>. In Express there is no built-in convention: you create <code>services/</code> yourself.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Services that just forward to the repository and add nothing (then skip the layer for that call).</li><li>Services that import <code>req</code>, format HTTP responses or set status codes.</li><li>Calling <code>Date.now()</code> or <code>new PaymentClient()</code> inside, so tests can't control them.</li><li>Throwing plain <code>Error('not found')</code> and string-matching later.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>One method per use case, named in business words.</li><li>Inject dependencies (repositories, clients, clock).</li><li>Throw typed domain errors.</li><li>Unit test rules with fakes; keep a few integration tests for the wiring.</li></ol>` }
  ],
  recap: [
    'Services hold business rules and use cases.',
    'They take plain values and know nothing about HTTP.',
    'Dependencies are injected, so tests can use fakes.',
    'Domain errors carry meaning; the error handler maps them to status codes.',
    'The service is the easiest and most valuable layer to unit test.'
  ],
  exercises: [
    {
      id: 'svc-loans', title: 'A loan service with rules',
      instructions: '<p>Write <code>makeLoanService({ loans, copies, clock })</code> with <code>borrow(memberId, copyId)</code> and <code>giveBack(loanId)</code>. Repositories are plain in-memory objects (given in the tests): <code>copies.get(id)</code>, <code>loans.all()</code>, <code>loans.create(loan)</code> (returns it with an <code>id</code>), <code>loans.get(id)</code>, <code>loans.update(id, patch)</code>. Errors (classes given in the starter) and rules, in this order:</p><ol><li>copy not found → <code>NotFoundError(\'Copy not found\')</code></li><li>copy has an active loan (no <code>returnedAt</code>) → <code>ConflictError(\'Copy is already on loan\')</code></li><li>member already has 3 active loans → <code>ConflictError(\'Loan limit reached\')</code></li><li>member has an active loan whose <code>due</code> is before <code>clock.now()</code> → <code>ConflictError(\'Overdue loan\')</code></li></ol><p>Create <code>{ memberId, copyId, due: clock.now() + 21 days in ms, returnedAt: null }</code>. <code>giveBack</code>: missing loan → <code>NotFoundError(\'Loan not found\')</code>; already returned → <code>ConflictError(\'Already returned\')</code>; otherwise set <code>returnedAt: clock.now()</code> and return the updated loan. Methods may be sync.</p>',
      starter: `class NotFoundError extends Error { constructor(m) { super(m); this.status = 404; } }
class ConflictError extends Error { constructor(m) { super(m); this.status = 409; } }
const DAY = 86400000;

function makeLoanService({ loans, copies, clock }) {
  return {
    borrow(memberId, copyId) {
      return loans.create({ memberId, copyId, due: clock.now() + 21 * DAY, returnedAt: null });
    },
    giveBack(loanId) {
      return loans.update(loanId, { returnedAt: clock.now() });
    }
  };
}`,
      solution: `class NotFoundError extends Error { constructor(m) { super(m); this.status = 404; } }
class ConflictError extends Error { constructor(m) { super(m); this.status = 409; } }
const DAY = 86400000;

function makeLoanService({ loans, copies, clock }) {
  const active = () => loans.all().filter(l => l.returnedAt == null);
  return {
    borrow(memberId, copyId) {
      if (!copies.get(copyId)) throw new NotFoundError('Copy not found');
      if (active().some(l => l.copyId === copyId)) throw new ConflictError('Copy is already on loan');
      const mine = active().filter(l => l.memberId === memberId);
      if (mine.length >= 3) throw new ConflictError('Loan limit reached');
      if (mine.some(l => l.due < clock.now())) throw new ConflictError('Overdue loan');
      return loans.create({ memberId, copyId, due: clock.now() + 21 * DAY, returnedAt: null });
    },
    giveBack(loanId) {
      const loan = loans.get(loanId);
      if (!loan) throw new NotFoundError('Loan not found');
      if (loan.returnedAt != null) throw new ConflictError('Already returned');
      return loans.update(loanId, { returnedAt: clock.now() });
    }
  };
}`,
      tests: `
        function repo(rows) { let n = rows.length; return { all: () => rows, get: id => rows.find(r => r.id === id), create: r => { const x = { id: ++n, ...r }; rows.push(x); return x; }, update: (id, p) => Object.assign(rows.find(r => r.id === id), p) }; }
        function setup(existing = [], now = 100 * DAY) { const loans = repo(existing.map(x => ({ ...x }))); const copies = repo([1, 2, 3, 4, 5].map(id => ({ id }))); const clock = { now: () => now }; return { s: makeLoanService({ loans, copies, clock }), loans }; }
        test('borrow creates a 3-week loan', () => assertEqual(setup().s.borrow(9, 1), { id: 1, memberId: 9, copyId: 1, due: 121 * DAY, returnedAt: null }));
        test('unknown copy', () => assertThrows(() => setup().s.borrow(9, 77), 'Copy not found'));
        test('copy on loan', () => assertThrows(() => setup([{ id: 1, memberId: 2, copyId: 1, due: 110 * DAY, returnedAt: null }]).s.borrow(9, 1), 'Copy is already on loan'));
        test('returned copy can be borrowed again', () => assertEqual(setup([{ id: 1, memberId: 2, copyId: 1, due: 90 * DAY, returnedAt: 95 * DAY }]).s.borrow(9, 1).copyId, 1));
        test('limit of 3', () => assertThrows(() => setup([1, 2, 3].map(c => ({ id: c, memberId: 9, copyId: c, due: 110 * DAY, returnedAt: null }))).s.borrow(9, 4), 'Loan limit reached'));
        test('overdue blocks', () => assertThrows(() => setup([{ id: 1, memberId: 9, copyId: 2, due: 99 * DAY, returnedAt: null }]).s.borrow(9, 1), 'Overdue loan'));
        test('error carries status', () => { const e = assertThrows(() => setup().s.borrow(9, 77)); assertEqual(e.status, 404); });
        test('give back', () => { const { s } = setup([{ id: 1, memberId: 9, copyId: 2, due: 110 * DAY, returnedAt: null }]); assertEqual(s.giveBack(1).returnedAt, 100 * DAY); assertThrows(() => s.giveBack(1), 'Already returned'); assertThrows(() => s.giveBack(5), 'Loan not found'); });
      `,
      hint: 'Filter active loans (returnedAt == null) once, then check the rules in the given order before creating.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'svc-where', title: 'Service or not?',
      instructions: '<p>Decide which layer each piece of code belongs in.</p>',
      buckets: ['Service', 'Controller', 'Repository'],
      items: [
        { text: 'A refund over €200 needs manager approval', bucket: 'Service', why: 'Business rule.' },
        { text: 'Turn the refund into a 202 Accepted response', bucket: 'Controller', why: 'HTTP shaping.' },
        { text: 'SELECT refunds WHERE order_id = $1', bucket: 'Repository', why: 'Storage.' },
        { text: 'Compute VAT for the customer\'s country', bucket: 'Service', why: 'Rule.' },
        { text: 'Read ?page= and ?pageSize= from the URL', bucket: 'Controller', why: 'HTTP input.' },
        { text: 'Charge the card, then create the order, rolling back if charging fails', bucket: 'Service', why: 'Use-case coordination and transaction boundary.' }
      ],
      hint: 'Business words → service; HTTP words → controller; SQL words → repository.'
    }
  ],
  quiz: [
    { q: 'A service should receive:', options: ['Plain values such as ids and DTOs', 'The Express req and res objects', 'Raw SQL'], answer: 0, explain: 'Keeps it reusable and testable.' },
    { q: 'Why inject a clock instead of calling Date.now()?', options: ['Tests can control time for time-based rules', 'Date.now() is slow', 'It is required by Node'], answer: 0, explain: 'Deterministic tests.' },
    { q: 'A service throws ConflictError. Who turns it into HTTP 409?', options: ['The global error handler', 'The repository', 'The database'], answer: 0, explain: 'Central mapping.' },
    { q: 'In NestJS, Spring and ASP.NET Core, services are usually created by:', options: ['A dependency-injection container', 'The browser', 'The ORM'], answer: 0, explain: 'From constructor parameters.' },
    { q: 'The layer most worth unit testing is usually:', options: ['The service layer', 'The router table', 'The JSON parser'], answer: 0, explain: 'That is where the rules are.' }
  ],
  project: {
    id: 'svc-project', title: 'Design a checkout service',
    kind: 'decision',
    instructions: '<p>Design <code>CheckoutService.checkout(userId, cartId, paymentMethodId)</code> for a shop: stock must be reserved, discounts applied, VAT added by country, the card charged, the order created and a confirmation email sent. List dependencies, rules, errors and the order of steps, including what happens when charging fails.</p>',
    prompts: [{ label: 'Dependencies and steps.', rows: 6 }, { label: 'Errors and failure handling.', rows: 4 }],
    checklist: ['Injected: carts, inventory, pricing, payments, orders, notifier, clock.', 'Reserve stock before charging; release on failure.', 'Compute total in one place (discounts then VAT).', 'Domain errors: EmptyCart, OutOfStock (409), PaymentDeclined (402).', 'Email after commit (or via a queue).'],
    model: '<p>Dependencies: carts, inventory, pricing, payments, orders (repositories/clients), notifier, clock. Steps: load cart (NotFound / EmptyCartError); <code>inventory.reserve(items)</code> (OutOfStockError 409); <code>pricing.total(items, user.country)</code> (discount then VAT); <code>payments.charge(total, method)</code>; on PaymentDeclinedError (402) release the reservation and rethrow; create the order in a DB transaction with the reservation confirmed; after commit, enqueue the confirmation email so a slow mail server never fails a paid order.</p>',
    hint: 'Reserve, price, charge, persist, notify.'
  }
});

window.LESSONS.push({
  id: 'dataaccess',
  title: 'Data access: repositories, ORMs and the database boundary',
  summary: 'The data-access layer hides how data is stored: repositories with intention-revealing methods, query builders and ORMs underneath, mapping rows to objects, transactions, and the N+1 query trap. Kept light: databases get their own course.',
  sections: [
    { heading: 'The problem', html: `<p>If SQL strings live in controllers and services, changing a column name means hunting through the whole codebase, tests need a real database, and the same query is written five slightly different ways. The data-access layer puts every read and write behind a small set of functions, so the rest of the app asks for <i>what</i> it needs, not <i>how</i> to get it. (Database design, indexing and SQL in depth belong to the Data Engineering course; here we cover how frameworks organise data access.)</p>${BACKEND_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>Repository</b>: an object per aggregate or table with methods named for intent: <code>orders.findById(id)</code>, <code>orders.listForUser(userId, { page })</code>, <code>orders.create(data)</code>.</li><li><b>Underneath</b>, one of: raw SQL through a driver (<code>pg</code>, <code>mysql2</code>), a <b>query builder</b> (Knex, Kysely, Drizzle) that composes SQL in code, or an <b>ORM</b> (Prisma, TypeORM, Sequelize, Django ORM, SQLAlchemy, Hibernate, Entity Framework) that maps tables to classes.</li><li><b>Mapping</b>: snake_case columns become camelCase fields; joins become nested objects.</li><li><b>Transactions</b>: a group of writes that commit or roll back together; the service decides the boundary, the data layer provides it.</li><li><b>Connection pool</b>: created at startup, shared by all requests.</li></ul><p>The workflow shows a request with and without the N+1 problem.</p>` },
    { heading: 'Under the hood', html: `<p>ORMs track loaded objects, generate SQL from method calls, and can lazily load relations when you touch them (<code>order.items</code>). That convenience causes the classic <b>N+1 query</b> problem: load 50 orders (1 query), then touch each order's items (50 more queries). The fixes are eager loading (<code>include: { items: true }</code> in Prisma, <code>select_related</code>/<code>prefetch_related</code> in Django, <code>JOIN FETCH</code> in Hibernate), a join, or batching (DataLoader, lesson 19.3). Always use <b>parameterised queries</b> (<code>WHERE id = $1</code>), never string concatenation, to prevent SQL injection; ORMs and query builders do this for you.</p>` },
    { heading: 'Worked example', html: `<pre><code>// orders.repository.js with a query builder (Kysely-style)
export function makeOrdersRepository(db) {
  return {
    findById: (id) =&gt; db.selectFrom('orders').selectAll().where('id', '=', id).executeTakeFirst(),
    listForUser: (userId, { page = 1, size = 20 } = {}) =&gt;
      db.selectFrom('orders').selectAll().where('user_id', '=', userId)
        .orderBy('created_at', 'desc').limit(size).offset((page - 1) * size).execute(),
    create: (o) =&gt; db.insertInto('orders').values({ user_id: o.userId, total: o.total }).returningAll().executeTakeFirst()
  };
}

// The same with Prisma (ORM), avoiding N+1 by eager loading
const orders = await prisma.order.findMany({ where: { userId }, include: { items: true }, take: 20 });

// Raw driver, parameterised
const { rows } = await pool.query('SELECT * FROM orders WHERE id = $1', [id]);</code></pre>` },
    { heading: 'In real tools', html: `<p>Node: Prisma, Drizzle, TypeORM, Sequelize, MikroORM, Kysely, Knex, Mongoose (MongoDB). Python: Django ORM, SQLAlchemy, SQLModel, Tortoise. Java: JPA/Hibernate with Spring Data repositories (<code>interface OrderRepository extends JpaRepository&lt;Order, Long&gt;</code> writes the queries from method names). C#: Entity Framework Core. Ruby: Active Record. PHP: Eloquent. Chapter 19 compares ORMs; Data Engineering goes deep into databases.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Building SQL with string concatenation (SQL injection).</li><li>Lazy loading inside loops (N+1).</li><li>Leaking ORM entities straight into JSON responses.</li><li>Opening a new connection per request instead of using a pool.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Repositories with intention-revealing methods.</li><li>Parameterised queries always.</li><li>Eager load or batch what you will use.</li><li>Let services own transactions; repositories accept a transaction handle.</li></ol>` }
  ],
  recap: [
    'Repositories hide storage behind intention-revealing methods.',
    'Underneath: raw drivers, query builders or ORMs.',
    'N+1 queries come from lazy loading in loops; eager load or batch.',
    'Parameterised queries prevent SQL injection.',
    'One connection pool per process, created at startup.'
  ],
  exercises: [
    {
      id: 'da-repo', title: 'A repository that avoids N+1',
      instructions: '<p>A fake database <code>db</code> is given in the tests. It has <code>db.query(sql, params)</code> which returns rows and counts calls in <code>db.calls</code>. It understands exactly these four statements:</p><ul><li><code>\'SELECT * FROM orders WHERE user_id = $1\'</code></li><li><code>\'SELECT * FROM order_items WHERE order_id = $1\'</code></li><li><code>\'SELECT * FROM order_items WHERE order_id = ANY($1)\'</code> (params: <code>[arrayOfIds]</code>)</li><li><code>\'INSERT INTO orders (user_id, total) VALUES ($1, $2) RETURNING *\'</code></li></ul><p>Write <code>makeOrdersRepository(db)</code> with <code>listForUser(userId)</code> returning orders as <code>{ id, userId, total, items: [{ sku, qty }] }</code> using <b>at most 2 queries</b> no matter how many orders, and <code>create({ userId, total })</code> returning <code>{ id, userId, total, items: [] }</code>. Rows use snake_case (<code>user_id</code>, <code>order_id</code>). Always pass values as params.</p>',
      starter: `function makeOrdersRepository(db) {
  return {
    listForUser(userId) {
      const orders = db.query("SELECT * FROM orders WHERE user_id = " + userId);
      return orders.map(o => ({ ...o, items: db.query('SELECT * FROM order_items WHERE order_id = $1', [o.id]) }));
    },
    create(o) {}
  };
}`,
      solution: `function makeOrdersRepository(db) {
  const toOrder = (row, items = []) => ({ id: row.id, userId: row.user_id, total: row.total, items });
  return {
    listForUser(userId) {
      const orders = db.query('SELECT * FROM orders WHERE user_id = $1', [userId]);
      if (!orders.length) return [];
      const items = db.query('SELECT * FROM order_items WHERE order_id = ANY($1)', [orders.map(o => o.id)]);
      const byOrder = {};
      for (const it of items) (byOrder[it.order_id] = byOrder[it.order_id] || []).push({ sku: it.sku, qty: it.qty });
      return orders.map(o => toOrder(o, byOrder[o.id] || []));
    },
    create({ userId, total }) {
      const [row] = db.query('INSERT INTO orders (user_id, total) VALUES ($1, $2) RETURNING *', [userId, total]);
      return toOrder(row);
    }
  };
}`,
      tests: `
        function fakeDb() {
          const orders = [{ id: 1, user_id: 7, total: 48 }, { id: 2, user_id: 7, total: 96 }, { id: 3, user_id: 8, total: 10 }];
          const items = [{ order_id: 1, sku: 'bowl', qty: 1 }, { order_id: 2, sku: 'cup', qty: 2 }, { order_id: 2, sku: 'tray', qty: 1 }];
          const db = { calls: 0, query(sql, params = []) {
            db.calls++;
            if (sql === 'SELECT * FROM orders WHERE user_id = $1') return orders.filter(o => o.user_id === params[0]);
            if (sql === 'SELECT * FROM order_items WHERE order_id = $1') return items.filter(i => i.order_id === params[0]);
            if (sql === 'SELECT * FROM order_items WHERE order_id = ANY($1)') return items.filter(i => params[0].includes(i.order_id));
            if (sql === 'INSERT INTO orders (user_id, total) VALUES ($1, $2) RETURNING *') { const r = { id: orders.length + 1, user_id: params[0], total: params[1] }; orders.push(r); return [r]; }
            throw new Error('Unknown or unparameterised SQL: ' + sql);
          } };
          return db;
        }
        test('maps rows and items', () => assertEqual(makeOrdersRepository(fakeDb()).listForUser(7), [{ id: 1, userId: 7, total: 48, items: [{ sku: 'bowl', qty: 1 }] }, { id: 2, userId: 7, total: 96, items: [{ sku: 'cup', qty: 2 }, { sku: 'tray', qty: 1 }] }]));
        test('at most 2 queries', () => { const db = fakeDb(); makeOrdersRepository(db).listForUser(7); assert(db.calls <= 2, 'Used ' + db.calls + ' queries'); });
        test('order without items', () => assertEqual(makeOrdersRepository(fakeDb()).listForUser(8)[0].items, []));
        test('create', () => assertEqual(makeOrdersRepository(fakeDb()).create({ userId: 9, total: 12 }), { id: 4, userId: 9, total: 12, items: [] }));
      `,
      hint: 'Load the orders, collect their ids, load all items with ANY($1) in one query, then group items by order_id.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'da-slow', title: 'The orders page got slow',
      instructions: '<p>The "my orders" endpoint takes 2 seconds for customers with many orders. Logs show one <code>SELECT … FROM orders</code> followed by 140 <code>SELECT … FROM order_items WHERE order_id = …</code> queries. The code uses an ORM and loops over orders reading <code>order.items</code>. Best fix?</p>',
      options: [
        { text: 'Eager load the items with the orders (include / prefetch / join) so it takes 1–2 queries', why: 'Fixes the N+1 pattern.' },
        { text: 'Add more web servers', why: 'The database still gets 141 queries per request.' },
        { text: 'Cache the page for an hour', why: 'Stale data and hides the bug.' },
        { text: 'Switch to a NoSQL database', why: 'A huge change for a query pattern problem.' }
      ],
      answer: 0,
      hint: 'Count the queries: 1 + N.'
    }
  ],
  quiz: [
    { q: 'The N+1 problem is:', options: ['One query for a list plus one query per item', 'A database with N+1 tables', 'A version conflict'], answer: 0, explain: 'Often caused by lazy loading.' },
    { q: 'What prevents SQL injection?', options: ['Parameterised queries', 'Longer passwords', 'Using POST'], answer: 0, explain: 'Values are never part of the SQL text.' },
    { q: 'Spring Data writes queries from:', options: ['Repository method names like findByEmail', 'Comments', 'The browser'], answer: 0, explain: 'Derived queries.' },
    { q: 'A connection pool should be created:', options: ['Once at startup and shared', 'Per request', 'Per SQL statement'], answer: 0, explain: 'Connections are expensive.' },
    { q: 'Prisma, Django ORM and Entity Framework are:', options: ['ORMs', 'Routers', 'Test runners'], answer: 0, explain: 'Object-relational mappers.' }
  ],
  project: {
    id: 'da-project', title: 'Choose a data-access approach',
    kind: 'decision',
    instructions: '<p>A team starts a TypeScript API with PostgreSQL: 30 tables, some complex reporting queries, and developers of mixed SQL skill. Compare raw SQL, a query builder (Kysely/Drizzle) and an ORM (Prisma) and recommend one, with how you would structure repositories.</p>',
    prompts: [{ label: 'Comparison.', rows: 5 }, { label: 'Recommendation and structure.', rows: 4 }],
    checklist: ['Raw SQL: full control, no types without extra tools, more boilerplate.', 'Query builder: typed SQL, close to the database, good for reports.', 'ORM: fastest for CRUD, migrations built in, watch N+1 and complex queries.', 'Repositories hide the choice from services.', 'Raw SQL escape hatch for heavy reports.'],
    model: '<p>Raw SQL gives full control but no type safety and lots of mapping code. A typed query builder (Kysely, Drizzle) keeps SQL visible with TypeScript types, great for reporting. Prisma is quickest for everyday CRUD with migrations and a type-safe client, but complex queries need <code>$queryRaw</code>. With mixed skills and many CRUD tables, choose Prisma (or Drizzle if the team prefers SQL-like code), wrap it in repositories per aggregate so services never import Prisma, use <code>include</code> deliberately, and write the few heavy reports as raw parameterised SQL inside a reports repository.</p>',
    hint: 'Skills, query complexity, and the escape hatch.'
  }
});

window.LESSONS.push({
  id: 'middleware',
  title: 'Middleware: the pipeline (JSON parsing, logging, CORS, auth, rate limits)',
  summary: 'Middleware are functions that run before (and around) route handlers: the next() chain, order, JSON body parsing, request logging with ids, CORS, authentication, rate limiting, and path-scoped middleware.',
  sections: [
    { heading: 'The problem', html: `<p>Every route needs a parsed body, a log line, CORS headers and (for most) an authenticated user. Copying that into each handler is error-prone: one forgotten auth check is a security hole. Middleware runs shared steps once, in order, for every request that passes through, so handlers can assume the work is done.</p>${BACKEND_NOTE}` },
    { heading: 'How it works', html: `<p>In Express a middleware is <code>(req, res, next) =&gt; { … }</code>. It can:</p><ul><li><b>Read or add</b> to the request (<code>req.user</code>, <code>req.id</code>, <code>req.body</code>).</li><li><b>Pass control</b> with <code>next()</code> to the next middleware or route.</li><li><b>End the request</b> by responding (<code>res.status(401).json(…)</code>) and <i>not</i> calling <code>next()</code>.</li><li><b>Report an error</b> with <code>next(err)</code>, which skips to the error handler.</li></ul><p>Order is everything: <code>app.use(requestId)</code>, <code>app.use(logger)</code>, <code>app.use(cors())</code>, <code>app.use(express.json())</code>, then routes (with <code>requireAuth</code> on protected ones), then the 404 handler and the error handler last. Middleware can be global (<code>app.use(fn)</code>), path-scoped (<code>app.use('/admin', requireAdmin)</code>) or per route (<code>router.post('/', requireAuth, create)</code>).</p><p>In the 3D lab, follow requests along the pipeline and break it by forgetting <code>next()</code>.</p>` },
    { heading: 'Under the hood', html: `<p>Express keeps an array of layers; <code>next</code> is a closure that moves an index forward and calls the next matching layer. If a middleware neither responds nor calls <code>next()</code>, the request just hangs until the client times out. Code after <code>next()</code> runs later on the way back only in "onion" frameworks: Koa and Hono use <code>await next()</code>, so a middleware can time the whole request; in Express you hook <code>res.on('finish')</code> instead. Fastify uses named lifecycle <b>hooks</b> (<code>onRequest</code>, <code>preHandler</code>, <code>onSend</code>, <code>onResponse</code>), Django has a middleware class list in settings, ASP.NET Core <code>app.UseX()</code> calls, Spring filters and interceptors. Same pipeline.</p>` },
    { heading: 'Worked example', html: `<pre><code>let seq = 0;
app.use((req, res, next) =&gt; { req.id = req.get('x-request-id') ?? String(++seq); res.set('X-Request-Id', req.id); next(); });
app.use((req, res, next) =&gt; {                                   // request logging
  const start = Date.now();
  res.on('finish', () =&gt; log.info({ id: req.id, method: req.method, path: req.originalUrl, status: res.statusCode, ms: Date.now() - start }));
  next();
});
app.use(cors({ origin: ['https://shop.example.com'], credentials: true }));
app.use(express.json({ limit: '100kb' }));                        // sets req.body; bad JSON → 400 via next(err)

function requireAuth(req, res, next) {
  const token = req.get('authorization')?.replace(/^Bearer /, '');
  const user = token &amp;&amp; verifyToken(token);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });   // stop here
  req.user = user;
  next();                                                         // continue
}
app.use('/api/orders', requireAuth, ordersRouter);               // scoped
app.use(rateLimit({ windowMs: 60_000, limit: 100 }));</code></pre>` },
    { heading: 'In real tools', html: `<p>Express ecosystem: <code>express.json()</code> (built in), morgan / pino-http (logging), cors, helmet (security headers), express-rate-limit, compression, Passport (auth strategies), express-session. Fastify plugins: @fastify/cors, @fastify/helmet, @fastify/rate-limit. NestJS: middleware, guards (auth), interceptors (logging, transforms), pipes (validation). Django: <code>MIDDLEWARE</code> list (SecurityMiddleware, SessionMiddleware, CsrfViewMiddleware, AuthenticationMiddleware). FastAPI: <code>app.add_middleware(CORSMiddleware, …)</code> and dependencies.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Forgetting <code>next()</code> (requests hang) or calling it after responding ("headers already sent").</li><li>Registering <code>express.json()</code> after the routes, so <code>req.body</code> is undefined.</li><li>Auth middleware mounted after the routes it should protect.</li><li><code>cors({ origin: '*' })</code> with credentials.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Order: id → logging → security headers/CORS → body parsing → rate limit → routes → 404 → errors.</li><li>Small single-purpose middleware.</li><li>Either respond or call <code>next()</code>, exactly once.</li><li>Scope auth to the routers that need it, deny by default.</li></ol>` }
  ],
  recap: [
    'Middleware is (req, res, next): enrich, pass on, stop, or report an error.',
    'Order of registration is the order of execution.',
    'Global, path-scoped and per-route middleware.',
    'Forgetting next() hangs the request.',
    'Every framework has the same pipeline under other names (hooks, filters, guards).'
  ],
  exercises: [
    {
      id: 'mw-pipeline', title: 'Build the middleware pipeline',
      instructions: '<p>Complete the Express app (a token table <code>TOKENS</code> is given):</p><ol><li><code>requestId</code>: use the incoming <code>x-request-id</code> header or <code>\'req-\' + n</code> (n counts from 1), set <code>req.id</code> and response header <code>X-Request-Id</code>.</li><li><code>logger</code>: push <code>req.method + \' \' + req.path</code> into the array <code>logs</code> (path as seen at the app level, before routers).</li><li><code>express.json()</code> for bodies.</li><li><code>requireAuth</code>: header <code>Authorization: Bearer &lt;token&gt;</code>; unknown/missing → 401 <code>{ error: \'Unauthorized\' }</code>; else <code>req.user = TOKENS[token]</code>.</li><li>Routes: <code>GET /health</code> → <code>{ ok: true }</code> (public); <code>POST /api/notes</code> (auth) → 201 <code>{ id: req.id, by: req.user.name, text: req.body.text }</code>.</li></ol>',
      starter: `const express = require('express');
const app = express();
const TOKENS = { 't-ana': { name: 'Ana' }, 't-ben': { name: 'Ben' } };
const logs = [];
let n = 0;

function requestId(req, res, next) { req.id = 'req-' + (++n); }
function logger(req, res, next) { logs.push(req.method + ' ' + req.path); next(); }
function requireAuth(req, res, next) { req.user = TOKENS[req.get('authorization')]; next(); }

app.get('/health', (req, res) => res.json({ ok: true }));
app.post('/api/notes', (req, res) => res.status(201).json({ id: req.id, by: req.user.name, text: req.body.text }));
app.use(requestId);
app.use(logger);
app.use(express.json());`,
      solution: `const express = require('express');
const app = express();
const TOKENS = { 't-ana': { name: 'Ana' }, 't-ben': { name: 'Ben' } };
const logs = [];
let n = 0;

function requestId(req, res, next) {
  req.id = req.get('x-request-id') || 'req-' + (++n);
  res.set('X-Request-Id', req.id);
  next();
}
function logger(req, res, next) { logs.push(req.method + ' ' + req.path); next(); }
function requireAuth(req, res, next) {
  const token = (req.get('authorization') || '').replace(/^Bearer /, '');
  const user = TOKENS[token];
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  req.user = user;
  next();
}

app.use(requestId);
app.use(logger);
app.use(express.json());
app.get('/health', (req, res) => res.json({ ok: true }));
app.post('/api/notes', requireAuth, (req, res) => res.status(201).json({ id: req.id, by: req.user.name, text: req.body.text }));`,
      tests: `
        test('public health with id header', async () => { const r = await inject(app, 'GET', '/health'); assertEqual([r.status, r.body], [200, { ok: true }]); assert(/^req-\\d+$/.test(r.headers['x-request-id']), 'X-Request-Id header'); });
        test('incoming id is reused', async () => assertEqual((await inject(app, 'GET', '/health', { headers: { 'X-Request-Id': 'abc' } })).headers['x-request-id'], 'abc'));
        test('401 without token', async () => { const r = await inject(app, 'POST', '/api/notes', { body: { text: 'hi' } }); assertEqual([r.status, r.body], [401, { error: 'Unauthorized' }]); });
        test('401 with a bad token', async () => assertEqual((await inject(app, 'POST', '/api/notes', { headers: { authorization: 'Bearer nope' }, body: { text: 'hi' } })).status, 401));
        test('201 with body and user', async () => { const r = await inject(app, 'POST', '/api/notes', { headers: { authorization: 'Bearer t-ben', 'x-request-id': 'r9' }, body: { text: 'hello' } }); assertEqual([r.status, r.body], [201, { id: 'r9', by: 'Ben', text: 'hello' }]); });
        test('every request is logged, even rejected ones', async () => { logs.length = 0; await inject(app, 'GET', '/health'); await inject(app, 'POST', '/api/notes', { body: {} }); assertEqual(logs, ['GET /health', 'POST /api/notes']); });
      `,
      hint: 'Register requestId, logger and express.json() before the routes; put requireAuth as an extra argument on the POST route; always call next() or respond.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'mw-hang', title: 'Requests hang forever',
      instructions: '<p>After adding this middleware, every request times out:</p><pre><code>app.use(async (req, res) =&gt; {\n  req.tenant = await tenants.lookup(req.hostname);\n});</code></pre><p>Why?</p>',
      options: [
        { text: 'It never calls next() (and never responds), so the pipeline stops there', why: 'Add next as a parameter and call it after the lookup.' },
        { text: 'async functions are not allowed as middleware', why: 'They are allowed (errors go to next in Express 5).' },
        { text: 'req.tenant is a reserved property', why: 'It is not.' },
        { text: 'The lookup must be synchronous', why: 'Awaiting is fine.' }
      ],
      answer: 0,
      hint: 'What moves the request to the next step?'
    }
  ],
  quiz: [
    { q: 'A middleware that rejects a request should:', options: ['Send the response and not call next()', 'Call next() and then respond', 'Throw away the request silently'], answer: 0, explain: 'Exactly one of respond or next.' },
    { q: 'req.body is undefined in a POST route. Likely cause?', options: ['express.json() is registered after the route or missing', 'The client used HTTPS', 'The route path is wrong'], answer: 0, explain: 'Order matters.' },
    { q: 'next(err) in Express:', options: ['Skips to the error-handling middleware', 'Retries the request', 'Restarts the server'], answer: 0, explain: '4-argument functions.' },
    { q: 'Koa and Hono middleware can time the whole request because:', options: ['They await next() and run code after it', 'They are faster', 'They have no routes'], answer: 0, explain: 'The onion model.' },
    { q: 'app.use(\'/admin\', requireAdmin) runs requireAdmin for:', options: ['Paths starting with /admin', 'Every request', 'Only GET /admin'], answer: 0, explain: 'Path-scoped middleware.' }
  ],
  project: {
    id: 'mw-project', title: 'Order the pipeline',
    kind: 'decision',
    instructions: '<p>You need: request ids, structured logging, security headers (helmet), CORS for <code>https://app.example.com</code>, JSON parsing up to 1 MB, a global rate limit, auth for <code>/api</code> except <code>/api/auth/login</code>, an admin-only area, a 404 handler and an error handler. Write the registration order and explain two orderings that would be bugs.</p>',
    prompts: [{ label: 'Registration order.', rows: 8 }, { label: 'Two buggy orderings.', rows: 3 }],
    checklist: ['id → logging → helmet → cors → rate limit → json → public routes → auth → protected routers → admin guard → 404 → error handler.', 'Login route before (or excluded from) auth.', 'Error handler last.', 'Bug: json after routes; bug: auth after protected routers or error handler not last.'],
    model: '<pre>app.use(requestId); app.use(pinoHttp()); app.use(helmet());\napp.use(cors({ origin: \'https://app.example.com\', credentials: true }));\napp.use(rateLimit({ windowMs: 60e3, limit: 300 }));\napp.use(express.json({ limit: \'1mb\' }));\napp.use(\'/api/auth\', authRouter);            // login is public\napp.use(\'/api\', requireAuth);\napp.use(\'/api/orders\', ordersRouter);\napp.use(\'/api/admin\', requireRole(\'admin\'), adminRouter);\napp.use(notFound); app.use(errorHandler);</pre><p>Bugs: putting <code>express.json()</code> after the routers (no body); putting <code>requireAuth</code> after <code>ordersRouter</code> (orders become public); registering the error handler before routes (it never sees their errors).</p>',
    hint: 'Cross-cutting first, specific later, errors last.'
  }
});

window.LESSONS.push({
  id: 'errorhandling',
  title: 'Error handling and logging: one global error handler',
  summary: 'Turn every failure into a consistent response: operational vs programmer errors, typed HTTP errors, async errors, the 404 handler, a global error handler that maps errors to status codes and a stable JSON shape, and structured logs with request ids.',
  sections: [
    { heading: 'The problem', html: `<p>Without a plan, errors produce a zoo of responses: HTML stack traces, <code>{ message }</code> here and <code>{ error }</code> there, 200 OK with failure inside, or a crashed process. Clients can't handle them consistently, stack traces leak internals, and logs miss the context needed to debug. A backend needs <i>one</i> place where errors become responses and log lines.</p>${BACKEND_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>Operational errors</b> are expected failures: not found, validation failed, conflict, upstream timeout. Throw typed errors with a status and a code (<code>new NotFoundError('Order not found')</code>).</li><li><b>Programmer errors</b> are bugs: <code>undefined is not a function</code>. They become 500 with a generic message; the details go only to the logs.</li><li><b>404 handler</b>: registered after all routes, for paths nothing matched.</li><li><b>Global error handler</b>: Express recognises a middleware with four arguments <code>(err, req, res, next)</code>. It maps the error to a status, builds a stable body (<code>{ error: { code, message, requestId, details? } }</code>, or RFC 9457 "problem details"), logs it with the request id (warn for 4xx, error for 5xx) and responds.</li><li><b>Async errors</b>: Express 5 passes rejected promises from async handlers to the error handler; Express 4 needs <code>next(err)</code> or a wrapper.</li><li><b>Process-level</b>: log <code>unhandledRejection</code>/<code>uncaughtException</code> and restart cleanly; never keep running in an unknown state.</li></ul><p>The workflow follows a thrown error to the response; the picture compares good and bad error responses.</p>` },
    { heading: 'Under the hood', html: `<p>When a handler throws (or calls <code>next(err)</code>), Express skips every normal middleware and looks for the next 4-argument function. If none exists, its built-in final handler sends an HTML page (with a stack trace in development!). If the response has already started (<code>res.headersSent</code>), the handler must delegate to <code>next(err)</code> so Express closes the connection. Structured loggers (pino, winston, structlog, Serilog, Logback) write JSON lines like <code>{"level":"error","reqId":"7f3a","err":{"type":"TypeError","stack":"…"},"msg":"request failed"}</code> that log platforms can search; they also redact secrets (<code>authorization</code> headers, passwords).</p>` },
    { heading: 'Worked example', html: `<pre><code>class HttpError extends Error {
  constructor(status, code, message, details) { super(message); Object.assign(this, { status, code, details }); }
}
const NotFound = (m) =&gt; new HttpError(404, 'NOT_FOUND', m);

router.get('/:id', async (req, res) =&gt; {
  const order = await orders.findById(req.params.id);
  if (!order) throw NotFound('Order not found');       // Express 5: async throw → error handler
  res.json(order);
});

app.use((req, res) =&gt; res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Route not found', requestId: req.id } }));

app.use((err, req, res, next) =&gt; {                   // 4 arguments = error handler
  if (res.headersSent) return next(err);
  const status = err.status ?? (err.type === 'entity.parse.failed' ? 400 : 500);
  const expose = status &lt; 500;
  log[expose ? 'warn' : 'error']({ reqId: req.id, status, err }, 'request failed');
  res.status(status).json({ error: {
    code: err.code ?? (status === 400 ? 'BAD_REQUEST' : 'INTERNAL'),
    message: expose ? err.message : 'Something went wrong',      // never leak internals
    requestId: req.id,
    ...(err.details &amp;&amp; { details: err.details })
  } });
});</code></pre>` },
    { heading: 'In real tools', html: `<p>Express: a custom error handler, <code>http-errors</code>, pino-http. Fastify: <code>setErrorHandler</code>, <code>@fastify/sensible</code> (<code>reply.notFound()</code>). NestJS: built-in <code>HttpException</code> classes and exception filters. Django: exception middleware, DRF <code>EXCEPTION_HANDLER</code>. FastAPI: <code>HTTPException</code> and <code>@app.exception_handler</code>. Spring: <code>@ControllerAdvice</code> with <code>@ExceptionHandler</code> and <code>ProblemDetail</code>. ASP.NET Core: <code>UseExceptionHandler</code> and ProblemDetails. Error trackers: Sentry, Rollbar, Datadog.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Sending stack traces or SQL errors to clients.</li><li>try/catch in every handler with different response shapes.</li><li>Error handler with three arguments (Express then treats it as normal middleware).</li><li>Logging only <code>err.message</code> without the request id and stack.</li><li>Swallowing errors (<code>catch {}</code>).</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Throw typed errors; handle them in one place.</li><li>One stable error shape with a machine-readable code and the request id.</li><li>Expose messages only for 4xx.</li><li>Structured logs, secrets redacted, 5xx sent to an error tracker.</li></ol>` }
  ],
  recap: [
    'Operational errors are expected; programmer errors are bugs.',
    'Typed errors carry a status and code.',
    'A 404 handler after the routes; a 4-argument error handler last.',
    'One stable JSON error shape with the request id; no internals for 5xx.',
    'Structured logs: warn for 4xx, error for 5xx, secrets redacted.'
  ],
  exercises: [
    {
      id: 'eh-global', title: 'A global error handler',
      instructions: '<p>The app below has routes that fail in different ways. Add, after the routes:</p><ol><li>A <b>404 handler</b>: <code>404 { error: { code: \'NOT_FOUND\', message: \'Route not found\' } }</code>.</li><li>A <b>global error handler</b> responding <code>{ error: { code, message } }</code> (plus <code>details</code> when the error has them):<ul><li>Errors with a <code>status</code> property: that status; code = <code>err.code</code> or <code>\'ERROR\'</code>; message = <code>err.message</code>.</li><li>JSON parse failures (<code>err.type === \'entity.parse.failed\'</code>): 400, code <code>\'BAD_JSON\'</code>, message <code>\'Body is not valid JSON\'</code>.</li><li>Anything else: 500, code <code>\'INTERNAL\'</code>, message <code>\'Something went wrong\'</code> (never the real message).</li></ul></li><li>Log each error with <code>errorLog.push({ level, status, path: req.originalUrl })</code>: level <code>\'warn\'</code> for status &lt; 500, else <code>\'error\'</code>.</li></ol>',
      starter: `const express = require('express');
const app = express();
const errorLog = [];
class HttpError extends Error { constructor(status, code, message, details) { super(message); Object.assign(this, { status, code, details }); } }

app.use(express.json());
app.get('/orders/:id', async (req, res) => {
  if (req.params.id !== '1') throw new HttpError(404, 'ORDER_NOT_FOUND', 'Order not found');
  res.json({ id: 1 });
});
app.post('/orders', (req, res) => {
  if (!req.body.items) throw new HttpError(422, 'VALIDATION', 'Invalid order', { items: 'Required' });
  res.status(201).json({ id: 2 });
});
app.get('/boom', (req, res) => { const cfg = undefined; res.json(cfg.secretDbPassword); });

// add the 404 handler and the error handler here`,
      solution: `const express = require('express');
const app = express();
const errorLog = [];
class HttpError extends Error { constructor(status, code, message, details) { super(message); Object.assign(this, { status, code, details }); } }

app.use(express.json());
app.get('/orders/:id', async (req, res) => {
  if (req.params.id !== '1') throw new HttpError(404, 'ORDER_NOT_FOUND', 'Order not found');
  res.json({ id: 1 });
});
app.post('/orders', (req, res) => {
  if (!req.body.items) throw new HttpError(422, 'VALIDATION', 'Invalid order', { items: 'Required' });
  res.status(201).json({ id: 2 });
});
app.get('/boom', (req, res) => { const cfg = undefined; res.json(cfg.secretDbPassword); });

app.use((req, res) => res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Route not found' } }));

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  let status, code, message;
  if (err.type === 'entity.parse.failed') { status = 400; code = 'BAD_JSON'; message = 'Body is not valid JSON'; }
  else if (err.status) { status = err.status; code = err.code || 'ERROR'; message = err.message; }
  else { status = 500; code = 'INTERNAL'; message = 'Something went wrong'; }
  errorLog.push({ level: status < 500 ? 'warn' : 'error', status, path: req.originalUrl });
  const body = { code, message };
  if (err.details && status < 500) body.details = err.details;
  res.status(status).json({ error: body });
});`,
      tests: `
        test('typed async error', async () => { const r = await inject(app, 'GET', '/orders/9'); assertEqual([r.status, r.body], [404, { error: { code: 'ORDER_NOT_FOUND', message: 'Order not found' } }]); });
        test('validation with details', async () => { const r = await inject(app, 'POST', '/orders', { body: {} }); assertEqual([r.status, r.body], [422, { error: { code: 'VALIDATION', message: 'Invalid order', details: { items: 'Required' } } }]); });
        test('bad JSON', async () => { const r = await inject(app, 'POST', '/orders', { body: '{"items": [', headers: { 'content-type': 'application/json' } }); assertEqual([r.status, r.body], [400, { error: { code: 'BAD_JSON', message: 'Body is not valid JSON' } }]); });
        test('bug becomes a safe 500', async () => { const r = await inject(app, 'GET', '/boom'); assertEqual([r.status, r.body], [500, { error: { code: 'INTERNAL', message: 'Something went wrong' } }]); assert(!r.text.includes('secretDbPassword'), 'leaked internals'); });
        test('404 route', async () => { const r = await inject(app, 'GET', '/nope'); assertEqual([r.status, r.body], [404, { error: { code: 'NOT_FOUND', message: 'Route not found' } }]); });
        test('logs levels', async () => { errorLog.length = 0; await inject(app, 'GET', '/orders/9'); await inject(app, 'GET', '/boom'); assertEqual(errorLog, [{ level: 'warn', status: 404, path: '/orders/9' }, { level: 'error', status: 500, path: '/boom' }]); });
        test('happy path untouched', async () => assertEqual((await inject(app, 'GET', '/orders/1')).body, { id: 1 }));
      `,
      hint: 'The error handler must take exactly four parameters (err, req, res, next) and be registered after the 404 handler.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'eh-leak', title: 'What should the client see?',
      instructions: '<p>A database query fails with <code>error: password authentication failed for user "shop_admin" at 10.0.3.7:5432</code>. What should the API return?</p>',
      options: [
        { text: '500 { error: { code: "INTERNAL", message: "Something went wrong", requestId: "7f3a" } }, with the full error in the server logs', why: 'Safe for clients, debuggable through the request id.' },
        { text: '500 with the database error message so the client can report it', why: 'Leaks usernames and internal addresses.' },
        { text: '200 { ok: false }', why: 'Hides the failure from clients, monitors and caches.' },
        { text: '404 Not Found', why: 'Wrong meaning.' }
      ],
      answer: 0,
      hint: 'Who needs the details: the client or the developer?'
    }
  ],
  quiz: [
    { q: 'Express recognises error-handling middleware by:', options: ['It has four parameters (err, req, res, next)', 'Its name ends in Error', 'It is registered first'], answer: 0, explain: 'Arity decides.' },
    { q: 'For a 500 error the client message should be:', options: ['Generic, with a request id to correlate logs', 'The full stack trace', 'The SQL that failed'], answer: 0, explain: 'No internals.' },
    { q: 'In Express 5, an async handler that throws:', options: ['Sends the error to the error handler automatically', 'Crashes the process always', 'Is ignored'], answer: 0, explain: 'Express 4 needed next(err).' },
    { q: 'Spring Boot centralises error handling with:', options: ['@ControllerAdvice and @ExceptionHandler', 'app.use()', 'urlpatterns'], answer: 0, explain: 'Same idea, different syntax.' },
    { q: 'Structured logging means:', options: ['Machine-readable log entries (e.g. JSON) with fields like reqId and level', 'Logging only on Fridays', 'console.log of strings'], answer: 0, explain: 'Searchable.' }
  ],
  project: {
    id: 'eh-project', title: 'Error contract for a public API',
    kind: 'decision',
    instructions: '<p>Your API will be used by partner companies. Define the error contract: response shape, the codes you will use, status code mapping, what is logged and where, and how partners report problems to you.</p>',
    prompts: [{ label: 'Shape and codes.', rows: 5 }, { label: 'Logging and support.', rows: 4 }],
    checklist: ['Stable shape (problem details or { error: { code, message, details, requestId } }).', 'Codes documented: VALIDATION, NOT_FOUND, CONFLICT, RATE_LIMITED, UNAUTHORIZED, INTERNAL.', 'Status mapping 400/401/403/404/409/422/429/500/503.', 'Logs: structured, request id, redacted secrets; 5xx to error tracker.', 'Partners quote the request id.'],
    model: '<p>Use RFC 9457 problem details: <code>{ type, title, status, detail, instance, code, requestId, errors? }</code>, documented in the OpenAPI spec. Codes: VALIDATION (422 with field errors), BAD_REQUEST (400), UNAUTHORIZED (401), FORBIDDEN (403), NOT_FOUND (404), CONFLICT (409), RATE_LIMITED (429 + Retry-After), INTERNAL (500), UNAVAILABLE (503). Codes never change once published. Server: pino JSON logs with reqId, partnerId, route, status, duration; headers like authorization redacted; 5xx and unexpected errors to Sentry. Every response carries <code>X-Request-Id</code>; partners include it in support tickets so we find the exact log lines.</p>',
    hint: 'Stable, documented, correlatable.'
  }
});

window.LESSONS.push({
  id: 'layouts',
  title: 'Project layouts: by layer, by feature, and the framework\'s own conventions',
  summary: 'How backend code is organised on disk: layer folders vs feature modules, where config, routes, middleware and tests go, how the layers are wired together in one composition root, and how Express, NestJS, Django, FastAPI, Spring and Rails lay out the same ideas.',
  sections: [
    { heading: 'The problem', html: `<p>You now know the layers. But when you open a new codebase, where is the order logic? When you add a feature, which five folders do you touch? Opinionated frameworks (Django, Rails, NestJS, Spring) answer that for you; minimal ones (Express, Flask, FastAPI) leave it to you, which is why Express projects look so different from each other. A clear layout lets anyone find code in seconds.</p>${BACKEND_NOTE}` },
    { heading: 'How it works', html: `<p><b>By layer</b> (technical folders):</p><pre><code>src/ routes/ controllers/ services/ repositories/ middleware/ config/</code></pre><p>Simple to start, but one feature is spread over five folders.</p><p><b>By feature</b> (modules, "vertical slices"):</p><pre><code>src/
  orders/  orders.routes.js  orders.controller.js  orders.service.js  orders.repository.js  orders.test.js
  users/   …
  shared/  middleware/  errors.js  db.js  logger.js
  config.js  app.js  server.js</code></pre><p>Everything for orders sits together; features can be deleted or extracted. Most growing codebases end up here. NestJS modules, Django apps and Spring packages-by-feature all follow it.</p><p><b>Composition root</b>: one place (<code>app.js</code>) creates the repositories, services and controllers and wires them; <code>server.js</code> only loads config, builds the app and listens. Tests build the app with fakes the same way. Explore both layouts in the widget.</p>` },
    { heading: 'Under the hood', html: `<p>Separating <code>app.js</code> (builds an app, no port) from <code>server.js</code> (listens) is what lets Supertest or <code>inject</code> test the app without opening a port. Dependency direction matters more than folders: controllers depend on services, services on repositories (or their interfaces), never the reverse, and features talk through each other's services, not each other's repositories. Tools like dependency-cruiser, eslint-plugin-boundaries, ArchUnit (Java) or import-linter (Python) can enforce these rules in CI.</p>` },
    { heading: 'Worked example', html: `<pre><code>// app.js: the composition root
export function buildApp({ db, logger, clock = Date }) {
  const app = express();
  app.use(requestId, httpLogger(logger), express.json());

  const ordersRepo = makeOrdersRepository(db);
  const orderService = makeOrderService({ orders: ordersRepo, clock });
  app.use('/api/orders', requireAuth, makeOrdersRouter(makeOrdersController(orderService)));
  // users, products … the same three lines each

  app.use(notFound);
  app.use(errorHandler(logger));
  return app;
}

// server.js
const config = loadConfig();
const app = buildApp({ db: await createPool(config.dbUrl), logger });
app.listen(config.port);

// orders.test.js
const app = buildApp({ db: fakeDb(), logger: silentLogger });
const res = await request(app).get('/api/orders/1').set('Authorization', 'Bearer test');</code></pre>` },
    { heading: 'In real tools', html: `<p><b>NestJS</b>: <code>orders/orders.module.ts</code>, <code>orders.controller.ts</code>, <code>orders.service.ts</code>, generated by <code>nest g resource orders</code>. <b>Django</b>: a project with apps (<code>orders/models.py</code>, <code>views.py</code>, <code>urls.py</code>, <code>admin.py</code>, <code>tests.py</code>). <b>FastAPI</b>: <code>app/routers/orders.py</code>, <code>app/schemas/</code>, <code>app/services/</code>, <code>app/models/</code>. <b>Spring Boot</b>: packages <code>com.shop.orders</code> with <code>OrderController</code>, <code>OrderService</code>, <code>OrderRepository</code>. <b>Rails/Laravel</b>: by layer by convention (<code>app/controllers</code>, <code>app/models</code>), with generators. Chapters 17–20 show each in detail.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>A <code>utils/</code> folder that becomes a dumping ground.</li><li>Features importing each other's repositories directly.</li><li><code>app.listen()</code> inside <code>app.js</code>, making tests open ports.</li><li>Fighting an opinionated framework's layout instead of following it.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Feature folders once there are more than a handful of resources.</li><li>One composition root; <code>server.js</code> only starts.</li><li>Follow the framework's conventions when it has them.</li><li>Enforce dependency direction with a lint rule.</li></ol>` }
  ],
  recap: [
    'By layer: simple at first; by feature: scales and keeps features together.',
    'A composition root wires repositories → services → controllers → routers.',
    'Keep app building (app.js) separate from listening (server.js).',
    'Dependencies point inward: controller → service → repository.',
    'Opinionated frameworks give you the layout; follow it.'
  ],
  exercises: [
    {
      id: 'ly-compose', title: 'Wire a feature module',
      instructions: '<p>Write <code>buildApp({ items })</code> that wires a whole "items" feature and returns an Express app (do not call <code>listen</code>). <code>items</code> is an in-memory array acting as the database. Create:</p><ul><li><code>makeItemsRepository(items)</code> → <code>{ all(), byId(id), add(name) }</code> (<code>add</code> assigns <code>id = items.length + 1</code>).</li><li><code>makeItemsService(repo)</code> → <code>{ list(), get(id), create(name) }</code>. <code>get</code> throws an error with <code>status 404</code> and message <code>\'Item not found\'</code>; <code>create</code> throws <code>status 409</code> <code>\'Duplicate name\'</code> if an item with the same name (case-insensitive) exists.</li><li><code>makeItemsRouter(service)</code>: <code>GET /</code>, <code>GET /:id</code>, <code>POST /</code> (body <code>{ name }</code> → 201 with the item).</li></ul><p>Mount the router at <code>/api/items</code>, add <code>express.json()</code> and an error handler responding <code>{ error: err.message }</code> with <code>err.status</code> (or 500).</p>',
      starter: `const express = require('express');

function buildApp({ items }) {
  const app = express();
  app.get('/api/items', (req, res) => res.json(items));
  app.listen(3000);
  return app;
}`,
      solution: `const express = require('express');

function makeItemsRepository(items) {
  return {
    all: () => items,
    byId: id => items.find(i => i.id === id),
    add: name => { const item = { id: items.length + 1, name }; items.push(item); return item; }
  };
}
function httpError(status, message) { const e = new Error(message); e.status = status; return e; }
function makeItemsService(repo) {
  return {
    list: () => repo.all(),
    get(id) { const item = repo.byId(id); if (!item) throw httpError(404, 'Item not found'); return item; },
    create(name) {
      if (repo.all().some(i => i.name.toLowerCase() === String(name).toLowerCase())) throw httpError(409, 'Duplicate name');
      return repo.add(name);
    }
  };
}
function makeItemsRouter(service) {
  const r = express.Router();
  r.get('/', (req, res) => res.json(service.list()));
  r.get('/:id', (req, res) => res.json(service.get(Number(req.params.id))));
  r.post('/', (req, res) => res.status(201).json(service.create(req.body.name)));
  return r;
}

function buildApp({ items }) {
  const app = express();
  app.use(express.json());
  app.use('/api/items', makeItemsRouter(makeItemsService(makeItemsRepository(items))));
  app.use((err, req, res, next) => res.status(err.status || 500).json({ error: err.message }));
  return app;
}`,
      tests: `
        const app = buildApp({ items: [{ id: 1, name: 'Oak bowl' }] });
        test('list', async () => assertEqual((await inject(app, 'GET', '/api/items')).body, [{ id: 1, name: 'Oak bowl' }]));
        test('get one', async () => assertEqual((await inject(app, 'GET', '/api/items/1')).body, { id: 1, name: 'Oak bowl' }));
        test('404 from the service', async () => { const r = await inject(app, 'GET', '/api/items/5'); assertEqual([r.status, r.body], [404, { error: 'Item not found' }]); });
        test('create', async () => { const r = await inject(app, 'POST', '/api/items', { body: { name: 'Linen' } }); assertEqual([r.status, r.body], [201, { id: 2, name: 'Linen' }]); });
        test('duplicate 409', async () => assertEqual((await inject(app, 'POST', '/api/items', { body: { name: 'oak BOWL' } })).status, 409));
        test('each app has its own data', async () => { const a2 = buildApp({ items: [] }); assertEqual((await inject(a2, 'GET', '/api/items')).body, []); });
        test('layers exist separately', () => { assertEqual(typeof makeItemsRepository, 'function'); assertEqual(typeof makeItemsService, 'function'); assertEqual(typeof makeItemsRouter, 'function'); assertEqual(makeItemsService(makeItemsRepository([])).list(), []); });
      `,
      hint: 'repo → service → router, each a factory taking the layer below; buildApp only wires them and adds middleware.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'ly-grow', title: 'Fifty files in controllers/',
      instructions: '<p>An Express API organised by layer now has 50 files in <code>controllers/</code>, 48 in <code>services/</code> and 45 in <code>repositories/</code>. Adding "invoices" touches six folders, and two teams keep conflicting. What layout change helps most?</p>',
      options: [
        { text: 'Move to feature modules (orders/, invoices/, users/…) with shared/ for cross-cutting code, each team owning modules', why: 'Keeps features together and gives teams clear ownership.' },
        { text: 'Split controllers/ into controllers1/ and controllers2/', why: 'Arbitrary.' },
        { text: 'Put everything in one file per team', why: 'Creates huge files.' },
        { text: 'Rewrite in a different framework', why: 'Layout problems follow you.' }
      ],
      answer: 0,
      hint: 'Group by what changes together.'
    }
  ],
  quiz: [
    { q: 'A "composition root" is:', options: ['The one place where dependencies are created and wired', 'The root folder of Git', 'The database admin user'], answer: 0, explain: 'Usually app.js or the DI container.' },
    { q: 'Why separate app.js from server.js?', options: ['Tests can build the app without listening on a port', 'Node requires two files', 'It is faster at runtime'], answer: 0, explain: 'Supertest / inject.' },
    { q: 'Feature-based layouts group files by:', options: ['Business feature (orders, users)', 'File type', 'Author'], answer: 0, explain: 'Vertical slices.' },
    { q: 'Which framework generates modules with controller and service files via its CLI?', options: ['NestJS', 'Express', 'Flask'], answer: 0, explain: 'nest g resource.' },
    { q: 'Dependencies should point:', options: ['Controller → service → repository', 'Repository → controller', 'Any direction'], answer: 0, explain: 'Inward towards the rules and data.' }
  ],
  project: {
    id: 'ly-project', title: 'Lay out a new backend',
    kind: 'decision',
    instructions: '<p>Plan the folder layout for a new Express + TypeScript API for a coworking space: members, desks, bookings, invoices and an admin area. Show the tree, the composition root, where tests go, and one rule you would enforce in CI.</p>',
    prompts: [{ label: 'Folder tree.', rows: 10 }, { label: 'Composition root, tests, rule.', rows: 4 }],
    checklist: ['Feature folders members/desks/bookings/invoices/admin.', 'shared/ (errors, middleware, db, logger), config.ts, app.ts, server.ts.', 'Tests next to the code or in each feature.', 'buildApp(deps) wires features; server.ts only starts.', 'CI rule: features may import other features\' services only (dependency-cruiser).'],
    model: '<pre>src/\n  config.ts  app.ts  server.ts\n  shared/ errors.ts  logger.ts  db.ts  middleware/ (requestId, auth, errorHandler)\n  members/  members.routes.ts  .controller.ts  .service.ts  .repository.ts  members.test.ts\n  desks/ …  bookings/ …  invoices/ …\n  admin/  admin.routes.ts (requireRole(\'admin\'))</pre><p><code>buildApp({ db, logger, clock })</code> creates each feature\'s repository → service → controller → router and mounts them; <code>server.ts</code> loads config, creates the pool, listens and handles SIGTERM. Unit tests for services sit beside them; HTTP tests build the app with a test database. CI: dependency-cruiser forbids importing another feature\'s repository, and anything in shared/ importing from a feature.</p>',
    hint: 'Features, shared, and one root.'
  }
});

(window.FW_FINAL = window.FW_FINAL || []).push(
  { q: 'In a layered backend, which layer should enforce "members may borrow at most 3 books"?', options: ['The service layer', 'The router', 'The JSON parser middleware'], answer: 0, explain: 'Business rules live in services.' },
  { q: 'In Express, /users/:id is registered before /users/me. GET /users/me runs:', options: ['The /users/:id handler with id "me"', 'The /users/me handler', 'A 405 response'], answer: 0, explain: 'Express matches in registration order.' },
  { q: 'Express Router and React Router differ because:', options: ['One maps HTTP requests to server handlers, the other maps browser URLs to components', 'They are the same library', 'React Router only runs on the server'], answer: 0, explain: 'Server-side vs client-side routing.' },
  { q: 'A middleware that neither responds nor calls next() causes:', options: ['The request to hang until it times out', 'A 404', 'An automatic retry'], answer: 0, explain: 'Exactly one of respond or next.' },
  { q: 'Loading 50 orders and then each order\'s items one query at a time is:', options: ['The N+1 query problem', 'Connection pooling', 'Eager loading'], answer: 0, explain: 'Eager load or batch instead.' }
);
