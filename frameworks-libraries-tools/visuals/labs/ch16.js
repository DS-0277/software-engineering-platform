// Chapter 16 · labs: a request travelling down and up the backend layers in 3D, starting and stopping a server
// in a terminal, two routers working together, the N+1 problem and an error's journey as workflows,
// and two pictures (a request journey diorama and a router comparison infographic)
(function () {
  var C = FW3D.C;

  FWPICS.push({ lesson: 'reqlifecycle', file: 'ch16-request-journey.jpg', title: 'One request through the backend, stage by stage',
    alt: 'A labelled infographic on warm parchment with a terracotta title banner "THE REQUEST LIFECYCLE". A horizontal track of nine numbered wooden blocks, each with an icon and a one-line note: 1 NETWORK (TLS, load balancer), 2 PARSE (method, path, headers, body), 3 MIDDLEWARE (request id, logging, CORS, auth), 4 ROUTER (method + path → handler), 5 CONTROLLER (validate, call service), 6 SERVICE (business rules), 7 DATA ACCESS (repository, SQL), 8 RESPONSE (status, headers, JSON), 9 ERROR HANDLER (any failure → clean JSON). Labelled arrows "request" go forward along the top and "response" back along the bottom. A small strip "When it breaks" shows 401 at MIDDLEWARE, 404 at ROUTER, 400 at CONTROLLER, 409 at SERVICE and 500 at ERROR HANDLER. A takeaway banner: "Every framework runs these same stages; only the names change."',
    caption: 'Every backend framework runs the same stages. When a request fails, the status code usually tells you which stage stopped it: 401 from auth middleware, 404 from the router, 400 from the controller\'s validation, 409 from a service rule, and 500 when something crashed and the error handler caught it.' });

  FWPICS.push({ lesson: 'whichrouter', file: 'ch16-which-router.jpg', title: 'Server routers and browser routers side by side',
    alt: 'A warm two-column infographic titled "WHICH ROUTER?". Left column, teal header "SERVER-SIDE ROUTERS: HTTP request → handler", listing Express Router, Fastify, Hono, NestJS @Controller, Django urlpatterns, Flask routes, FastAPI APIRouter, Spring @GetMapping, each with a small icon and its route syntax (/orders/:id, /orders/<int:id>, /orders/{id}). Right column, mustard header "CLIENT-SIDE ROUTERS: browser URL → component", listing React Router, Vue Router, Angular Router. In the middle, a labelled arrow from a browser tab "/orders/42" to the client router, and a second arrow "fetch /api/orders/42" to the server router. A table row at the bottom compares: runs where, answers with, comes from. A takeaway banner: "A server router comes with its framework. Most apps have one of each."',
    caption: 'There are two kinds of router. A server router decides which handler answers an HTTP request; a browser router decides which component to show for the URL. They are not alternatives to each other: a typical app has one of each, and the server router comes with whatever backend framework you choose.' });

  /* --------------------------------------------------------------- 3D: down and up the layers */
  FW3D.labs.push({
    id: 'layer-stack', lesson: 'controllers', kicker: '3D lab · one request through every layer', title: 'Down the layers and back up again',
    brief: 'POST /api/orders travels from the client through middleware, the router, the controller, the service and the repository to the database, and the answer climbs back. Then see what happens when logic sits in the wrong layer.',
    stats: ['Request', 'Now at', 'Result'],
    stations: [
      { id: 'client', name: 'CLIENT', sub: 'POST /api/orders', color: C.persimmon, model: 'laptop', x: -13, z: 0 },
      { id: 'mw', name: 'MIDDLEWARE', sub: 'id · log · json · auth', color: C.mustard, model: 'gate', x: -7.5, z: -3 },
      { id: 'router', name: 'ROUTER', sub: 'method + path', color: C.plum, model: 'sign', x: -2.5, z: 2 },
      { id: 'ctrl', name: 'CONTROLLER', sub: 'validate, shape', color: C.teal, model: 'desk', x: 2.5, z: -3 },
      { id: 'svc', name: 'SERVICE', sub: 'business rules', color: C.moss, model: 'gears', x: 7.5, z: 2 },
      { id: 'repo', name: 'REPOSITORY', sub: 'SQL / ORM', color: C.lake, model: 'shelf', x: 11, z: -3.5 },
      { id: 'db', name: 'DATABASE', sub: 'orders', color: C.walnut, model: 'drum', x: 14, z: 2 },
      { id: 'err', name: 'ERROR HANDLER', sub: '(err, req, res, next)', color: C.red, model: 'lock', x: -2.5, z: 7 }
    ],
    tracks: [['client', 'mw'], ['mw', 'router'], ['router', 'ctrl'], ['ctrl', 'svc'], ['svc', 'repo'], ['repo', 'db'], ['ctrl', 'err'], ['svc', 'err'], ['err', 'client']],
    code: [
      { f: 'src/orders/*' },
      { id: 'c1', t: "app.use(requestId, logger, express.json(), requireAuth);" },
      { id: 'c2', t: "router.post('/', ordersController.create);" },
      { id: 'c3', t: 'create: validate(req.body) → orderService.place(req.user.id, input) → 201 + DTO' },
      { id: 'c4', t: 'place: stock check, total = 2 × €48, limit rule → orders.create(...)' },
      { id: 'c5', t: "orders.create: INSERT INTO orders (user_id, total) VALUES ($1, $2) RETURNING *" },
      { id: 'c6', t: "app.use((err, req, res, next) => res.status(err.status ?? 500).json({ error: ... }))" },
      { id: 'c7', t: "create: const row = await db.query('INSERT … ' + req.body.productId) // SQL in the controller" }
    ],
    scenarios: [
      { key: 'happy', label: 'Happy path', tone: 'ok', item: 'POST /api/orders', steps: [
        { at: 'client', pk: 'req', tag: 'POST', result: 'sent', title: 'The client sends the order', text: 'JSON body { productId: "oak-bowl", quantity: 2 } with a Bearer token.' },
        { at: 'mw', pk: 'req', tag: 'req.user', result: 'auth ok', title: 'Middleware prepares the request', text: 'A request id is added, the request is logged, the JSON body is parsed and the token becomes req.user.', lines: ['c1'] },
        { at: 'router', pk: 'req', tag: 'match', result: 'routed', title: 'The router picks the handler', text: 'POST + /api/orders matches ordersController.create.', lines: ['c2'] },
        { at: 'ctrl', pk: 'req', tag: 'valid', result: 'validated', title: 'The controller validates', text: 'quantity is a whole number ≥ 1, productId is a string. It calls the service with plain values.', lines: ['c3'] },
        { at: 'svc', pk: 'req', tag: 'rules', result: '€96', title: 'The service applies the rules', text: 'Stock is available, total is €96, the customer is under their limit.', lines: ['c4'] },
        { at: 'repo', pk: 'req', tag: 'INSERT', result: 'query', title: 'The repository writes', text: 'A parameterised INSERT; the service never sees SQL.', lines: ['c5'] },
        { at: 'db', pk: 'res', tag: 'id 981', result: 'stored', title: 'Stored', text: 'The database returns the new row.' },
        { at: 'ctrl', pk: 'res', tag: '201', result: '201', title: 'Back up: the controller shapes the response', text: 'Status 201, Location: /api/orders/981 and a DTO without internal fields.', lines: ['c3'] },
        { at: 'client', pk: 'res', tag: '201 Created', result: '201 in 38 ms', title: 'The client gets its answer', text: 'The logger records "201 in 38 ms" with the request id.' }
      ] },
      { key: 'rule', label: 'A rule says no', tone: 'warn', item: 'quantity 40', steps: [
        { at: 'mw', pk: 'req', tag: 'ok', result: 'auth ok', title: 'Middleware passes', text: 'Same as before.', lines: ['c1'] },
        { at: 'ctrl', pk: 'req', tag: 'valid', result: 'validated', title: 'The input is well-formed', text: '40 is a valid number, so the controller passes it on.', lines: ['c3'] },
        { at: 'svc', pk: 'warn', tag: 'only 12 left', result: 'ConflictError', title: 'The service refuses', text: 'Only 12 bowls are in stock: throw new ConflictError("Not enough stock").', lines: ['c4'] },
        { at: 'err', pk: 'warn', tag: '409', result: '409', title: 'The error handler maps it', text: 'ConflictError has status 409; the handler builds { error: { code: "CONFLICT", message, requestId } } and logs a warning.', lines: ['c6'] },
        { at: 'client', pk: 'res', tag: '409 Conflict', result: '409', title: 'A clean, expected error', text: 'The repository and database were never touched.',
          pop: { kind: 'warn', t: 'Expected failure, handled well', p: 'Validation (shape of the input) belongs to the controller; rules (stock, limits) belong to the service. Both throw or return errors that the single error handler turns into consistent responses.' } }
      ] },
      { key: 'wrong', label: 'SQL in the controller', tone: 'bad', item: 'fat controller', bad: ['c7'], steps: [
        { at: 'router', pk: 'req', tag: 'match', result: 'routed', title: 'Routed as usual', text: 'The request reaches the controller.', lines: ['c2'] },
        { at: 'ctrl', pk: 'stuck', tag: 'SQL here', result: 'skips layers', title: 'The controller talks to the database itself', text: 'It builds SQL from req.body and skips the service and the repository.', lines: ['c7'] },
        { at: 'db', pk: 'stuck', tag: "'; DROP", result: 'injected', title: 'And now the rules are bypassed',
          text: 'No stock check, no limit, and a crafted productId changes the SQL.',
          pop: { kind: 'red', t: 'Flow broken: logic in the wrong layer', p: 'The controller skipped the service (rules) and the repository (safe, parameterised SQL). The CLI import and the admin screen now need copies of this code, and a crafted productId becomes SQL injection. Keep controllers thin: validate, call the service, shape the response.', fix: 'happy', fixStep: 3 } }
      ] },
      { key: 'noauth', label: 'Auth after the routes', tone: 'bad', item: 'no token', steps: [
        { at: 'client', pk: 'req', tag: 'no token', result: 'sent', title: 'A request without a token', text: 'Someone calls POST /api/orders with no Authorization header.' },
        { at: 'mw', pk: 'req', tag: 'json only', result: 'parsed', title: 'requireAuth was registered after the router', text: 'Only id, logging and JSON parsing run before the routes.' },
        { at: 'router', pk: 'req', tag: 'match', result: 'routed', title: 'The router matches', text: 'The protected route runs.' },
        { at: 'ctrl', pk: 'stuck', tag: 'req.user?', result: 'TypeError', title: 'req.user is undefined',
          text: 'The controller reads req.user.id and crashes, or worse, creates an order for nobody.',
          pop: { kind: 'red', t: 'Flow broken: auth middleware in the wrong place', p: 'Middleware runs in registration order. requireAuth must be registered before the routers it protects (app.use(\'/api\', requireAuth) above app.use(\'/api/orders\', router)). Deny by default.', fix: 'happy', fixStep: 1 } }
      ] }
    ]
  });

  /* --------------------------------------------------------------- 3D: middleware pipeline */
  FW3D.labs.push({
    id: 'mw-pipeline-3d', lesson: 'middleware', kicker: '3D lab · the middleware pipeline', title: 'Gates in a row: who stops, who passes, who forgets next()',
    brief: 'Requests walk through each middleware gate in registration order. Watch a public request, a rejected one, a rate-limited one, and what happens when one gate forgets to call next().',
    stats: ['Request', 'Now at', 'Result'],
    stations: [
      { id: 'client', name: 'CLIENT', sub: 'browser / app', color: C.persimmon, model: 'phone', x: -13, z: 0 },
      { id: 'rid', name: 'REQUEST ID', sub: 'X-Request-Id', color: C.sand, model: 'flag', x: -8.5, z: -2.5 },
      { id: 'log', name: 'LOGGER', sub: 'method, path, ms', color: C.mustard, model: 'book', x: -4.5, z: 2.5 },
      { id: 'cors', name: 'CORS', sub: 'allowed origins', color: C.rose, model: 'gate', x: -0.5, z: -2.5 },
      { id: 'json', name: 'JSON PARSER', sub: 'req.body', color: C.lake, model: 'funnel', x: 3.5, z: 2.5 },
      { id: 'rate', name: 'RATE LIMIT', sub: '100 / min', color: C.plum, model: 'scale', x: 7.5, z: -2.5 },
      { id: 'auth', name: 'AUTH', sub: 'req.user', color: C.teal, model: 'lock', x: 11, z: 2.5 },
      { id: 'route', name: 'ROUTE', sub: 'POST /notes', color: C.moss, model: 'desk', x: 14.5, z: -1 }
    ],
    tracks: [['client', 'rid'], ['rid', 'log'], ['log', 'cors'], ['cors', 'json'], ['json', 'rate'], ['rate', 'auth'], ['auth', 'route']],
    code: [
      { f: 'src/app.js' },
      { id: 'm1', t: 'app.use(requestId);  app.use(logger);' },
      { id: 'm2', t: "app.use(cors({ origin: ['https://app.example.com'] }));" },
      { id: 'm3', t: "app.use(express.json({ limit: '100kb' }));" },
      { id: 'm4', t: 'app.use(rateLimit({ windowMs: 60_000, limit: 100 }));' },
      { id: 'm5', t: "app.use('/api', requireAuth);   // 401 and stop, or req.user + next()" },
      { id: 'm6', t: "app.post('/api/notes', create);" },
      { id: 'm7', t: 'function logger(req, res, next) { log(req.method, req.path); /* next() missing */ }' }
    ],
    scenarios: [
      { key: 'ok', label: 'Signed-in request', tone: 'ok', item: 'POST /api/notes', steps: [
        { at: 'rid', pk: 'req', tag: 'r-7f3a', result: 'next()', title: 'Request id', text: 'Adds req.id and the X-Request-Id header, then next().', lines: ['m1'] },
        { at: 'log', pk: 'req', tag: 'logged', result: 'next()', title: 'Logger', text: 'Notes the start time; the line is written when the response finishes.', lines: ['m1'] },
        { at: 'cors', pk: 'req', tag: 'origin ok', result: 'next()', title: 'CORS', text: 'The origin is allowed; CORS headers are added.', lines: ['m2'] },
        { at: 'json', pk: 'req', tag: 'req.body', result: 'next()', title: 'JSON parser', text: 'The body becomes { text: "hello" }.', lines: ['m3'] },
        { at: 'rate', pk: 'req', tag: '12/100', result: 'next()', title: 'Rate limit', text: '12 requests this minute: fine.', lines: ['m4'] },
        { at: 'auth', pk: 'req', tag: 'Ana', result: 'next()', title: 'Auth', text: 'The token is valid: req.user = Ana.', lines: ['m5'] },
        { at: 'route', pk: 'res', tag: '201', result: '201', title: 'The route handler finally runs', text: 'It can rely on req.id, req.body and req.user.', lines: ['m6'] },
        { at: 'client', pk: 'res', tag: '201 in 21 ms', result: '201', title: 'Back to the client', text: 'The logger writes "POST /api/notes 201 21 ms r-7f3a".' }
      ] },
      { key: 'noauth', label: 'No token', tone: 'warn', item: 'no Authorization', steps: [
        { at: 'json', pk: 'req', tag: 'req.body', result: 'next()', title: 'Shared steps run', text: 'Id, logging, CORS and parsing happen for every request.', lines: ['m1', 'm3'] },
        { at: 'auth', pk: 'warn', tag: '401', result: '401, stop', title: 'Auth stops the request', text: 'res.status(401).json(...) and no next(): the route never runs.', lines: ['m5'] },
        { at: 'client', pk: 'res', tag: '401', result: '401', title: 'A deliberate stop',
          text: 'Ending the request is a normal job for middleware.',
          pop: { kind: 'warn', t: 'Stopped on purpose', p: 'A middleware either calls next() or sends a response. Auth, rate limiting and CORS preflight answers stop requests on purpose; that is how they protect the routes behind them.' } }
      ] },
      { key: 'limit', label: 'Too many requests', tone: 'warn', item: 'request 101', steps: [
        { at: 'cors', pk: 'req', tag: 'ok', result: 'next()', title: 'Through the early gates', text: 'Id, logger and CORS pass it on.', lines: ['m2'] },
        { at: 'rate', pk: 'warn', tag: '101/100', result: '429', title: 'Rate limit reached', text: '429 Too Many Requests with a Retry-After header. Auth and the route are spared the load.', lines: ['m4'] },
        { at: 'client', pk: 'res', tag: '429', result: '429', title: 'Client backs off', text: 'Well-behaved clients wait and retry later.' }
      ] },
      { key: 'forgot', label: 'Logger forgets next()', tone: 'bad', item: 'any request', bad: ['m7'], steps: [
        { at: 'rid', pk: 'req', tag: 'r-7f3b', result: 'next()', title: 'Request id passes', text: 'As usual.', lines: ['m1'] },
        { at: 'log', pk: 'stuck', tag: 'waiting…', result: 'no next()', title: 'The logger never calls next()', text: 'It logs the request and returns. Nothing responds, nothing moves on.', lines: ['m7'] },
        { at: 'client', pk: 'stuck', tag: 'timeout', result: 'hangs',
          title: 'Every request hangs',
          text: 'The browser spins until it times out; the load balancer returns 504.',
          pop: { kind: 'red', t: 'Flow broken: next() was never called', p: 'Express only moves to the next middleware when you call next() (or ends when you respond). A middleware that does neither leaves the request hanging. Add next as a parameter and call it once your work is done.', fix: 'ok', fixStep: 1 } }
      ] }
    ]
  });

  /* --------------------------------------------------------------- terminal: start and stop a server */
  FWTERM.labs.push({
    id: 'server-start-term', lesson: 'serverstart', kicker: 'Terminal lab · start, break and stop a server', title: 'Boot a Node API, fix two startup errors, shut it down gracefully',
    brief: 'Start the API, read why it refuses to boot, give it its config, find the process stealing its port, then send SIGTERM and watch it drain.',
    window: 'zsh — ~/code/orders-api', prompt: '~/code/orders-api $', intro: ['Try: node server.js'],
    init: function () { return { env: false, portFree: false, running: false, health: false, stopped: false, sawEnv: false, sawPort: false }; },
    commands: [
      { re: /^(node server\.js|npm start)$/, help: 'node server.js', run: function (s) {
        if (!s.env) { s.sawEnv = true; return { out: '[config] Invalid config: DATABASE_URL is required; JWT_SECRET is required\n  Set them in the environment or in .env (see .env.example).\nprocess exited with code 1', err: true }; }
        if (!s.portFree) { s.sawPort = true; return { out: '{"level":"info","msg":"config ok","port":3000}\n{"level":"info","msg":"database pool ready","size":10}\nError: listen EADDRINUSE: address already in use :::3000\n    at Server.setupListenHandle (node:net:1897:16)\nprocess exited with code 1', err: true }; }
        s.running = true; return '{"level":"info","msg":"config ok","port":3000}\n{"level":"info","msg":"database pool ready","size":10}\n{"level":"info","msg":"listening","url":"http://0.0.0.0:3000"}';
      } },
      { re: /^cat \.env\.example$/, help: 'cat .env.example', run: function () { return 'PORT=3000\nDATABASE_URL=postgres://localhost:5432/orders\nJWT_SECRET=change-me-to-32-or-more-characters\nLOG_LEVEL=info'; } },
      { re: /^cp \.env\.example \.env$/, help: 'cp .env.example .env', run: function (s) { s.env = true; return ''; } },
      { re: /^lsof -i :3000$/, help: 'lsof -i :3000', run: function (s) { return s.portFree ? '' : 'COMMAND   PID   USER   FD   TYPE  NODE NAME\nnode    48213  dara   23u  IPv6  TCP *:3000 (LISTEN)    ← an old dev server'; } },
      { re: /^kill 48213$/, help: 'kill 48213', run: function (s) { if (s.portFree) return { out: 'kill: (48213) - No such process', err: true }; s.portFree = true; return ''; } },
      { re: /^curl (-s )?localhost:3000\/(health|ready)$/, help: 'curl localhost:3000/health', run: function (s, m) { if (!s.running) return { out: 'curl: (7) Failed to connect to localhost port 3000: Connection refused', err: true }; s.health = true; return m[2] === 'ready' ? '{"ok":true,"db":"up"}' : '{"ok":true}'; } },
      { re: /^kill -(TERM|15) (\$\(pgrep -f server\.js\)|server)$/, help: 'kill -TERM server   (sends SIGTERM, like a deploy)', run: function (s) {
        if (!s.running) return { out: 'no server running', err: true };
        s.running = false; s.stopped = true;
        return '{"level":"info","msg":"SIGTERM received: draining"}\n{"level":"info","msg":"readiness → 503"}\n{"level":"info","msg":"waiting for 2 in-flight requests"}\n{"level":"info","msg":"POST /api/orders 201 140ms"}\n{"level":"info","msg":"GET /api/orders 200 12ms"}\n{"level":"info","msg":"server closed; database pool ended"}\nprocess exited with code 0';
      } }
    ],
    missions: [
      { text: 'Start the server and read why it refuses', done: function (s) { return s.sawEnv; } },
      { text: 'Give it its config and hit the next error', done: function (s) { return s.env && s.sawPort; } },
      { text: 'Free the port, start it and check /health', done: function (s) { return s.health; } },
      { text: 'Stop it gracefully with SIGTERM', done: function (s) { return s.stopped; } }
    ],
    solution: ['node server.js', 'cat .env.example', 'cp .env.example .env', 'node server.js', 'lsof -i :3000', 'kill 48213', 'node server.js', 'curl localhost:3000/health', 'kill -TERM server'],
    panel: function (s) {
      return '<h5>Config</h5><div class="files"><span class="' + (s.env ? 'stg' : s.sawEnv ? 'bad' : '') + '">.env ' + (s.env ? 'present' : 'missing') + '</span></div>' +
        '<h5>Port 3000</h5><div class="files"><span class="' + (s.portFree ? 'stg' : s.sawPort ? 'bad' : '') + '">' + (s.running ? 'orders-api' : s.portFree ? 'free' : 'old dev server (pid 48213)') + '</span></div>' +
        '<h5>Process</h5><div class="files"><span class="' + (s.running ? 'stg' : '') + '">' + (s.running ? 'listening' : s.stopped ? 'exited 0 (graceful)' : 'not running') + '</span></div>';
    }
  });

  /* --------------------------------------------------------------- workflow: two routers in one app */
  FWFLOW.labs.push({
    id: 'two-routers-flow', lesson: 'whichrouter', kicker: 'Workflow · browser router and server router together', title: 'A click and a refresh on /orders/42',
    brief: 'Follow a click inside a React app, then a browser refresh on the same URL, through nginx, React Router and Express Router.',
    w: 940, h: 340,
    nodes: [
      { id: 'tab', x: 20, y: 30, w: 180, h: 64, label: 'Browser tab', sub: '/orders/42', color: '#d9622b' },
      { id: 'rr', x: 250, y: 30, w: 190, h: 64, label: 'React Router', sub: 'URL → <OrderPage>', color: '#d99a12' },
      { id: 'page', x: 490, y: 30, w: 190, h: 64, label: '<OrderPage>', sub: 'fetch /api/orders/42', color: '#b5562a' },
      { id: 'nginx', x: 250, y: 230, w: 190, h: 64, label: 'nginx', sub: '/api → Node, else files', color: '#8a7560' },
      { id: 'index', x: 20, y: 230, w: 180, h: 64, label: 'index.html', sub: 'SPA fallback', color: '#3f7fb3', shape: 'doc' },
      { id: 'ex', x: 490, y: 230, w: 190, h: 64, label: 'Express Router', sub: 'GET /orders/:id', color: '#17807a' },
      { id: 'ctl', x: 730, y: 230, w: 190, h: 64, label: 'getOrder', sub: 'controller → service', color: '#5f8a2e' },
      { id: 'json', x: 730, y: 30, w: 190, h: 64, label: 'JSON', sub: '{ id: 42, … }', color: '#7a4a8c', shape: 'pill' }
    ],
    edges: [{ from: 'tab', to: 'rr' }, { from: 'rr', to: 'page' }, { from: 'page', to: 'nginx', label: 'fetch' }, { from: 'nginx', to: 'ex' }, { from: 'ex', to: 'ctl' }, { from: 'ctl', to: 'json' }, { from: 'json', to: 'page' }, { from: 'tab', to: 'nginx', dashed: true, label: 'refresh' }, { from: 'nginx', to: 'index', dashed: true }],
    steps: [
      { title: 'Click: the browser router handles it', text: 'The user clicks "Order #42". React Router calls history.pushState and renders <OrderPage>. No request for a new page.', on: ['tab', 'rr', 'page'], go: [['tab', 'rr'], ['rr', 'page']] },
      { title: 'The page asks the API', text: 'OrderPage fetches /api/orders/42. nginx sees /api and forwards it to the Node server.', on: ['page', 'nginx'], go: [['page', 'nginx']] },
      { title: 'The server router handles that', text: 'Express Router matches GET /orders/:id (mounted at /api) and calls the getOrder controller.', on: ['nginx', 'ex', 'ctl'], go: [['nginx', 'ex'], ['ex', 'ctl']] },
      { title: 'JSON back to the page', text: 'The controller returns JSON; OrderPage renders it. Two routers, two jobs.', on: ['ctl', 'json', 'page'], go: [['ctl', 'json'], ['json', 'page']] },
      { title: 'Refresh: the server sees /orders/42', text: 'Pressing reload sends GET /orders/42 to the server. That is a page URL, not an API URL.', on: ['tab', 'nginx'], go: [['tab', 'nginx']] },
      { title: 'SPA fallback', text: 'No file /orders/42 exists, so nginx answers with index.html (try_files $uri /index.html). Without this rule the user gets a 404.', on: ['nginx', 'index'], go: [['nginx', 'index']], bad: [] },
      { title: 'The app boots and routes itself', text: 'The JavaScript loads, React Router reads /orders/42 from the address bar and renders OrderPage, which fetches the API exactly as before.', on: ['index', 'tab', 'rr', 'page'] }
    ]
  });

  /* --------------------------------------------------------------- workflow: N+1 vs eager loading */
  FWFLOW.labs.push({
    id: 'n-plus-one-flow', lesson: 'dataaccess', kicker: 'Workflow · the N+1 query problem', title: 'Fifty orders, fifty-one queries, then two',
    brief: 'See how a lazy ORM relation in a loop turns one page into 51 database round trips, and how eager loading or batching brings it back to two.',
    w: 940, h: 340,
    nodes: [
      { id: 'ctl', x: 20, y: 30, w: 180, h: 64, label: 'Controller', sub: 'GET /api/orders', color: '#17807a' },
      { id: 'svc', x: 250, y: 30, w: 180, h: 64, label: 'Service', sub: 'listForUser(7)', color: '#5f8a2e' },
      { id: 'repo', x: 480, y: 30, w: 200, h: 64, label: 'Repository / ORM', sub: 'orders + items', color: '#3f7fb3' },
      { id: 'db', x: 740, y: 30, w: 180, h: 64, label: 'Database', sub: '4 ms per trip', color: '#5a3f2a', shape: 'drum' },
      { id: 'loop', x: 480, y: 230, w: 200, h: 64, label: 'for (o of orders) o.items', sub: 'lazy load ×50', color: '#c8372d', shape: 'pill' },
      { id: 'eager', x: 740, y: 230, w: 180, h: 64, label: 'include / ANY($1)', sub: '1 extra query', color: '#d99a12', shape: 'pill' },
      { id: 'json', x: 20, y: 230, w: 180, h: 64, label: 'Response', sub: '50 orders + items', color: '#7a4a8c', shape: 'doc' }
    ],
    edges: [{ from: 'ctl', to: 'svc' }, { from: 'svc', to: 'repo' }, { from: 'repo', to: 'db' }, { from: 'repo', to: 'loop', dashed: true }, { from: 'loop', to: 'db', dashed: true, label: '×50' }, { from: 'repo', to: 'eager' }, { from: 'eager', to: 'db' }, { from: 'svc', to: 'json' }],
    steps: [
      { title: 'Load the orders', text: 'SELECT * FROM orders WHERE user_id = $1: one query, 50 rows.', on: ['ctl', 'svc', 'repo', 'db'], go: [['ctl', 'svc'], ['svc', 'repo'], ['repo', 'db']] },
      { title: 'Touch order.items in a loop', text: 'The ORM loads items lazily: each access is another query.', on: ['repo', 'loop'], go: [['repo', 'loop']], bad: ['loop'] },
      { title: '50 more round trips', text: 'SELECT * FROM order_items WHERE order_id = $1, fifty times. 51 × 4 ms ≈ 200 ms of waiting, and it grows with every order.', on: ['loop', 'db'], go: [['loop', 'db']], bad: ['loop'] },
      { title: 'Eager load instead', text: 'include: { items: true } (Prisma), prefetch_related (Django) or WHERE order_id = ANY($1) loads every item in one query.', on: ['repo', 'eager', 'db'], go: [['repo', 'eager'], ['eager', 'db']] },
      { title: 'Two queries, any page size', text: 'Group the items by order_id in memory and return the same response in about 8 ms.', on: ['svc', 'json'], go: [['svc', 'json']] }
    ]
  });

  /* --------------------------------------------------------------- workflow: an error's journey */
  FWFLOW.labs.push({
    id: 'error-journey-flow', lesson: 'errorhandling', kicker: 'Workflow · from throw to response', title: 'Where a thrown error goes',
    brief: 'Follow a NotFoundError and a real bug from the line that throws to the response and the log line, through one global error handler.',
    w: 940, h: 340,
    nodes: [
      { id: 'svc', x: 20, y: 30, w: 190, h: 64, label: 'Service throws', sub: 'NotFoundError / TypeError', color: '#5f8a2e' },
      { id: 'skip', x: 260, y: 30, w: 190, h: 64, label: 'Normal middleware', sub: 'skipped', color: '#a8957a' },
      { id: 'nf', x: 500, y: 30, w: 170, h: 64, label: '404 handler', sub: 'unmatched routes only', color: '#a8957a' },
      { id: 'eh', x: 720, y: 30, w: 200, h: 64, label: 'Error handler', sub: '(err, req, res, next)', color: '#c8372d' },
      { id: 'map', x: 720, y: 230, w: 200, h: 64, label: 'Map', sub: 'status, code, safe message', color: '#d99a12' },
      { id: 'log', x: 420, y: 230, w: 220, h: 64, label: 'Log line', sub: 'warn 4xx / error 5xx + reqId', color: '#3f7fb3', shape: 'doc' },
      { id: 'res', x: 20, y: 230, w: 220, h: 64, label: 'JSON response', sub: '{ error: { code, message, requestId } }', color: '#7a4a8c', shape: 'doc' }
    ],
    edges: [{ from: 'svc', to: 'skip' }, { from: 'skip', to: 'nf', dashed: true }, { from: 'nf', to: 'eh', dashed: true }, { from: 'eh', to: 'map' }, { from: 'map', to: 'log' }, { from: 'log', to: 'res' }],
    steps: [
      { title: 'A typed error is thrown', text: 'orderService.get throws new NotFoundError("Order not found") with status 404 and code NOT_FOUND. In Express 5 an async throw goes to next(err) automatically.', on: ['svc'] },
      { title: 'Express skips normal middleware', text: 'With an error in hand, Express skips every 3-argument function, including the 404 handler.', on: ['svc', 'skip', 'nf'], go: [['svc', 'skip'], ['skip', 'nf']] },
      { title: 'The 4-argument handler catches it', text: 'The first middleware with (err, req, res, next) receives the error.', on: ['nf', 'eh'], go: [['nf', 'eh']] },
      { title: 'Map to a status and a safe message', text: '404 is a client error, so the message is shown. A TypeError has no status: 500, and the message becomes "Something went wrong".', on: ['eh', 'map'], go: [['eh', 'map']] },
      { title: 'Log with context', text: 'A JSON log line with level (warn for 4xx, error for 5xx), the request id, route and stack for 5xx. Secrets redacted.', on: ['map', 'log'], go: [['map', 'log']] },
      { title: 'One response shape for everything', text: 'The client always gets { error: { code, message, requestId } }. Support can find the exact log line from the request id.', on: ['log', 'res'], go: [['log', 'res']] }
    ]
  });
})();
