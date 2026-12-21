// Chapter 17 · labs: the Node event loop in 3D, scaffolding a NestJS resource in a terminal, Fastify's hook
// lifecycle and a login + refresh flow as workflows, and two pictures (event loop kitchen, Node framework table)
(function () {
  var C = FW3D.C;

  FWPICS.push({ lesson: 'nodebasics', file: 'ch17-event-loop.jpg', title: 'The event loop as one cook in a busy kitchen',
    alt: 'A cosy isometric wooden kitchen. One cook labelled "JS THREAD" stands at a single counter labelled "CALL STACK", working on one ticket. Behind, a row of ovens and pots labelled "libuv THREAD POOL (files, DNS, crypto)" and a delivery hatch labelled "OS: network sockets" quietly do slow work. Finished dishes ring bells that drop tickets into three trays in front of the cook: a small red tray "process.nextTick", an orange tray "MICROTASKS (promises)", and a long rail "TASK QUEUE: timers, I/O, setImmediate". A sign on the wall shows the order: "1 finish current ticket, 2 nextTick, 3 microtasks, 4 next task". In one corner a customer waits with a long receipt labelled "busyLoop(3e9)" while other customers stand frozen with tickets "/health" and "/orders", under a red note "blocked: nobody else gets served".',
    caption: 'Node has one cook (the JavaScript thread). Slow jobs such as network calls, file reads and hashing are handed to helpers, and finished work comes back as tickets in queues. The cook always finishes the current ticket first, then nextTick callbacks, then promise callbacks, then the next queued task. One huge synchronous job blocks the whole kitchen.' });

  FWPICS.push({ lesson: 'fastifyhono', file: 'ch17-node-frameworks.jpg', title: 'Express, Fastify, Hono and NestJS at a glance',
    alt: 'A warm infographic titled "NODE BACKEND FRAMEWORKS AT A GLANCE" with a comparison table. Columns: Express, Fastify, Hono, NestJS, each with a coloured header. Rows: "Handler" (req, res, next / async (request, reply) => value / (c) => c.json() / class method with decorators), "Validation" (add Zod / JSON schema built in / zod-validator / ValidationPipe + DTOs), "Structure" (you decide / plugins / you decide / modules + DI), "Runs on" (Node / Node / Node, Bun, Deno, edge / Node on Express or Fastify), "Best for" (biggest ecosystem / fast APIs with contracts / edge and multi-runtime / large teams). A strip at the bottom: "All four: routes, middleware or hooks, an error handler". A takeaway banner: "Choose by team, contracts and where it runs, not micro-benchmarks."',
    caption: 'The four Node frameworks you will meet most. They share the same layers from Chapter 16; they differ in how much they decide for you (Express and Hono: little, NestJS: a lot), whether validation is built in, and where they can run.' });

  /* --------------------------------------------------------------- 3D: event loop */
  FW3D.labs.push({
    id: 'event-loop-3d', lesson: 'nodebasics', kicker: '3D lab · one thread, many requests', title: 'The event loop serving three requests at once',
    brief: 'Three requests arrive almost together. Watch the single JavaScript thread hand slow work to the operating system and the thread pool, pick up finished work from the queues, and then see one synchronous loop freeze everything.',
    stats: ['Request', 'Now at', 'Clock'],
    stations: [
      { id: 'net', name: 'SOCKETS', sub: 'OS network', color: C.lake, model: 'tower', x: -12, z: 0 },
      { id: 'stack', name: 'CALL STACK', sub: 'the one JS thread', color: C.persimmon, model: 'robot', x: -4, z: 0 },
      { id: 'micro', name: 'MICROTASKS', sub: 'promises, nextTick', color: C.rose, model: 'stack', x: -4, z: -6 },
      { id: 'tasks', name: 'TASK QUEUE', sub: 'timers, I/O callbacks', color: C.mustard, model: 'shelf', x: 4, z: -6 },
      { id: 'pool', name: 'THREAD POOL', sub: 'libuv: fs, crypto', color: C.plum, model: 'gears', x: 5, z: 4 },
      { id: 'db', name: 'DATABASE', sub: 'via socket', color: C.walnut, model: 'drum', x: 12, z: 0 }
    ],
    tracks: [['net', 'stack'], ['stack', 'micro'], ['stack', 'tasks'], ['stack', 'pool'], ['stack', 'db'], ['pool', 'tasks'], ['db', 'tasks'], ['tasks', 'stack'], ['micro', 'stack']],
    code: [
      { f: 'server.js' },
      { id: 'e1', t: "app.get('/orders', async (req, res) => res.json(await db.query('SELECT …')));" },
      { id: 'e2', t: "app.post('/login', async (req, res) => { const ok = await argon2.verify(hash, pw); … });" },
      { id: 'e3', t: "app.get('/health', (req, res) => res.json({ ok: true }));" },
      { id: 'e4', t: "app.get('/report', (req, res) => { const rows = sumEverySale(20_000_000); res.json(rows); }); // sync" }
    ],
    scenarios: [
      { key: 'ok', label: 'Three requests', tone: 'ok', item: '/orders, /login, /health', steps: [
        { at: 'net', pk: 'req', tag: '3 requests', result: '0 ms', title: 'Three requests arrive', text: 'The OS accepts the connections and queues "request" events.' },
        { at: 'stack', pk: 'req', tag: '/orders', result: '0.2 ms', title: '/orders starts', text: 'The handler runs until await db.query(...). The query is sent on a socket; the handler pauses.', lines: ['e1'] },
        { at: 'db', pk: 'req', tag: 'SELECT', result: '0.3 ms', title: 'The database works in parallel', text: 'No JavaScript is busy while the database thinks.' },
        { at: 'stack', pk: 'req', tag: '/login', result: '0.5 ms', title: '/login starts', text: 'argon2.verify is handed to the libuv thread pool; the handler awaits.', lines: ['e2'] },
        { at: 'pool', pk: 'req', tag: 'hashing', result: '0.6 ms', title: 'Hashing off the main thread', text: 'A pool thread does the slow, deliberate password hashing (~50 ms).' },
        { at: 'stack', pk: 'res', tag: '/health 200', result: '0.8 ms', title: '/health answers at once', text: 'It needs no I/O, so it finishes immediately even though two requests are still "in progress".', lines: ['e3'] },
        { at: 'tasks', pk: 'res', tag: 'rows ready', result: '6 ms', title: 'The query finishes', text: 'Its callback is queued. The loop picks it up, resolves the promise, and the microtask resumes /orders.' },
        { at: 'micro', pk: 'res', tag: 'resume', result: '6.1 ms', title: '/orders resumes', text: 'res.json sends the rows.', lines: ['e1'] },
        { at: 'stack', pk: 'res', tag: '/login 200', result: '50 ms', title: '/login resumes after hashing', text: 'Three requests, one thread, no waiting on each other. That is non-blocking I/O.' }
      ] },
      { key: 'block', label: 'A synchronous report', tone: 'bad', item: '/report + /health', bad: ['e4'], steps: [
        { at: 'net', pk: 'req', tag: '/report, /health', result: '0 ms', title: 'Two requests arrive', text: '/report first, /health 1 ms later.' },
        { at: 'stack', pk: 'stuck', tag: 'summing…', result: '0–900 ms', title: '/report loops over 20 million sales', text: 'Pure synchronous JavaScript: no await, nothing to hand off.', lines: ['e4'] },
        { at: 'tasks', pk: 'stuck', tag: '/health waits', result: '900 ms', title: '/health waits in the queue', text: 'The loop can\'t take the next task until the stack is empty.' },
        { at: 'net', pk: 'stuck', tag: 'health check fails', result: 'timeout',
          title: 'The load balancer marks the server dead',
          text: 'Its 500 ms health-check timeout expires; users see errors on every endpoint.',
          pop: { kind: 'red', t: 'Flow broken: the event loop is blocked', p: 'CPU-heavy synchronous work holds the only JavaScript thread, so no other request, timer or callback runs. Move it to worker_threads or a background job, compute it in the database, or precompute the report.', fix: 'ok', fixStep: 5 } }
      ] }
    ]
  });

  /* --------------------------------------------------------------- terminal: NestJS CLI */
  FWTERM.labs.push({
    id: 'nest-cli-term', lesson: 'nestjs', kicker: 'Terminal lab · the NestJS CLI', title: 'Create a Nest app, generate a resource, fix a DI error',
    brief: 'Scaffold a NestJS project, generate an orders resource, wire a repository into the service, and read the famous "can\'t resolve dependencies" error.',
    window: 'zsh — ~/code', prompt: '~/code $', intro: ['Try: npx @nestjs/cli new shop-api'],
    init: function () { return { created: false, resource: false, repoAdded: false, provided: false, ran: false, diErr: false }; },
    commands: [
      { re: /^npx @nestjs\/cli new shop-api(?: .*)?$|^nest new shop-api$/, help: 'npx @nestjs/cli new shop-api', run: function (s) { s.created = true; return '⚡ We will scaffold your app in a few seconds..\n? Which package manager would you ❤️ to use? npm\nCREATE shop-api/src/app.controller.ts\nCREATE shop-api/src/app.module.ts\nCREATE shop-api/src/app.service.ts\nCREATE shop-api/src/main.ts\nCREATE shop-api/test/app.e2e-spec.ts\n✔ Installation in progress... ☕\n🚀  Successfully created project shop-api'; } },
      { re: /^cd shop-api$/, help: 'cd shop-api', run: function (s) { return s.created ? '' : { out: 'cd: no such file or directory: shop-api', err: true }; } },
      { re: /^(npx )?nest g(enerate)? (resource|res) orders$/, help: 'nest g resource orders', run: function (s) { if (!s.created) return { out: 'Not a Nest project.', err: true }; s.resource = true; return '? What transport layer do you use? REST API\n? Would you like to generate CRUD entry points? Yes\nCREATE src/orders/orders.controller.ts\nCREATE src/orders/orders.controller.spec.ts\nCREATE src/orders/orders.module.ts\nCREATE src/orders/orders.service.ts\nCREATE src/orders/orders.service.spec.ts\nCREATE src/orders/dto/create-order.dto.ts\nCREATE src/orders/dto/update-order.dto.ts\nCREATE src/orders/entities/order.entity.ts\nUPDATE src/app.module.ts'; } },
      { re: /^add repository$/, help: 'add repository   (creates OrdersRepository and injects it into OrdersService)', run: function (s) { if (!s.resource) return { out: 'Generate the orders resource first.', err: true }; s.repoAdded = true; return 'CREATE src/orders/orders.repository.ts   @Injectable() export class OrdersRepository { … }\nEDIT   src/orders/orders.service.ts      constructor(private readonly repo: OrdersRepository) {}'; } },
      { re: /^cat src\/orders\/orders\.module\.ts$/, help: 'cat src/orders/orders.module.ts', run: function (s) { if (!s.resource) return { out: 'No such file', err: true }; return "@Module({\n  controllers: [OrdersController],\n  providers: [OrdersService" + (s.provided ? ', OrdersRepository' : '') + "],\n})\nexport class OrdersModule {}"; } },
      { re: /^npm run start(:dev)?$/, help: 'npm run start:dev', run: function (s) {
        if (!s.created) return { out: 'npm error: no package.json', err: true };
        if (s.repoAdded && !s.provided) { s.diErr = true; return { out: "[Nest] LOG [NestFactory] Starting Nest application...\n[Nest] ERROR [ExceptionHandler] Nest can't resolve dependencies of the OrdersService (?). Please make sure that the argument OrdersRepository at index [0] is available in the OrdersModule context.\n\nPotential solutions:\n- If OrdersRepository is a provider, is it part of the current OrdersModule?\n- If OrdersRepository is exported from a separate @Module, is that module imported within OrdersModule?", err: true }; }
        s.ran = true;
        return '[Nest] LOG [NestFactory] Starting Nest application...\n[Nest] LOG [InstanceLoader] AppModule dependencies initialized\n' + (s.resource ? '[Nest] LOG [InstanceLoader] OrdersModule dependencies initialized\n[Nest] LOG [RoutesResolver] OrdersController {/orders}:\n[Nest] LOG [RouterExplorer] Mapped {/orders, POST} route\n[Nest] LOG [RouterExplorer] Mapped {/orders, GET} route\n[Nest] LOG [RouterExplorer] Mapped {/orders/:id, GET} route\n[Nest] LOG [RouterExplorer] Mapped {/orders/:id, PATCH} route\n[Nest] LOG [RouterExplorer] Mapped {/orders/:id, DELETE} route\n' : '') + '[Nest] LOG [NestApplication] Nest application successfully started';
      } },
      { re: /^add OrdersRepository to providers$|^fix module$/, help: 'fix module   (adds OrdersRepository to the module\'s providers)', run: function (s) { if (!s.repoAdded) return { out: 'Nothing to fix yet.', err: true }; s.provided = true; return 'EDIT src/orders/orders.module.ts\n- providers: [OrdersService],\n+ providers: [OrdersService, OrdersRepository],'; } },
      { re: /^curl (-s )?localhost:3000\/orders$/, help: 'curl localhost:3000/orders', run: function (s) { return s.ran && s.resource ? 'This action returns all orders' : { out: 'curl: (7) Failed to connect', err: true }; } }
    ],
    missions: [
      { text: 'Create the project and generate the orders resource', done: function (s) { return s.resource; } },
      { text: 'Inject a repository and read the DI error', done: function (s) { return s.diErr; } },
      { text: 'Register the provider and start the app with all routes mapped', done: function (s) { return s.provided && s.ran; } }
    ],
    solution: ['npx @nestjs/cli new shop-api', 'cd shop-api', 'nest g resource orders', 'add repository', 'npm run start:dev', 'cat src/orders/orders.module.ts', 'fix module', 'npm run start:dev', 'curl localhost:3000/orders'],
    panel: function (s) {
      return '<h5>OrdersModule providers</h5><div class="files">' + (s.resource ? '<span class="stg">OrdersService</span>' : '') + (s.repoAdded ? '<span class="' + (s.provided ? 'stg' : 'bad') + '">OrdersRepository' + (s.provided ? '' : ' (missing)') + '</span>' : '') + '</div>' +
        '<h5>App</h5><div class="files"><span class="' + (s.ran ? 'stg' : s.diErr ? 'bad' : '') + '">' + (s.ran ? 'running, 5 routes' : s.diErr ? 'failed to start' : 'not started') + '</span></div>';
    }
  });

  /* --------------------------------------------------------------- workflow: Fastify hooks */
  FWFLOW.labs.push({
    id: 'fastify-hooks-flow', lesson: 'fastifyhono', kicker: 'Workflow · the Fastify request lifecycle', title: 'Hooks, schema validation and serialisation in Fastify',
    brief: 'Follow POST /api/orders through Fastify\'s named hooks, the compiled body validator, your handler and the response serialiser.',
    w: 940, h: 340,
    nodes: [
      { id: 'onreq', x: 20, y: 30, w: 170, h: 64, label: 'onRequest', sub: 'auth, request id', color: '#d99a12' },
      { id: 'parse', x: 230, y: 30, w: 170, h: 64, label: 'Content parser', sub: 'JSON → body', color: '#3f7fb3' },
      { id: 'valid', x: 440, y: 30, w: 190, h: 64, label: 'Schema validation', sub: 'compiled with Ajv', color: '#7a4a8c' },
      { id: 'pre', x: 680, y: 30, w: 240, h: 64, label: 'preHandler', sub: 'permissions, load data', color: '#d99a12' },
      { id: 'handler', x: 680, y: 230, w: 240, h: 64, label: 'Handler', sub: 'return order', color: '#5f8a2e' },
      { id: 'ser', x: 400, y: 230, w: 230, h: 64, label: 'Serialiser', sub: 'response schema filters fields', color: '#17807a' },
      { id: 'onres', x: 20, y: 230, w: 240, h: 64, label: 'onSend / onResponse', sub: 'headers, log duration', color: '#d99a12' }
    ],
    edges: [{ from: 'onreq', to: 'parse' }, { from: 'parse', to: 'valid' }, { from: 'valid', to: 'pre' }, { from: 'pre', to: 'handler' }, { from: 'handler', to: 'ser' }, { from: 'ser', to: 'onres' }],
    steps: [
      { title: 'onRequest', text: 'The earliest hook: verify the JWT (@fastify/jwt) or rate-limit. Returning a reply here stops the request.', on: ['onreq'] },
      { title: 'Parse the body', text: 'The JSON content-type parser fills request.body. Invalid JSON → 400 FST_ERR_CTP_INVALID_JSON_BODY.', on: ['onreq', 'parse'], go: [['onreq', 'parse']] },
      { title: 'Validate against the schema', text: 'The route\'s body schema was compiled at startup. A missing field returns 400 "body must have required property \'text\'" before your code runs.', on: ['parse', 'valid'], go: [['parse', 'valid']] },
      { title: 'preHandler', text: 'Route-level checks that need the validated body, like "may this user order this product?".', on: ['valid', 'pre'], go: [['valid', 'pre']] },
      { title: 'Your handler returns a value', text: 'async (request, reply) => order. No res.json needed.', on: ['pre', 'handler'], go: [['pre', 'handler']] },
      { title: 'Serialise with the response schema', text: 'fast-json-stringify writes only fields in the 201 schema: costPrice and supplierId never leave the server.', on: ['handler', 'ser'], go: [['handler', 'ser']] },
      { title: 'onSend and onResponse', text: 'Add headers or compress in onSend; onResponse runs after the reply is sent, where pino logs the status and response time.', on: ['ser', 'onres'], go: [['ser', 'onres']] }
    ]
  });

  /* --------------------------------------------------------------- workflow: login + refresh */
  FWFLOW.labs.push({
    id: 'login-refresh-flow', lesson: 'authlibs', kicker: 'Workflow · tokens over time', title: 'Log in, call the API, refresh, log out',
    brief: 'A mobile app signs in, uses a 15-minute access token, refreshes it with a rotating refresh token, and finally logs out everywhere.',
    w: 940, h: 340,
    nodes: [
      { id: 'app', x: 20, y: 30, w: 170, h: 64, label: 'Mobile app', sub: 'Keychain / Keystore', color: '#d9622b' },
      { id: 'login', x: 250, y: 30, w: 190, h: 64, label: 'POST /auth/login', sub: 'argon2.verify', color: '#7a4a8c' },
      { id: 'tokens', x: 500, y: 30, w: 200, h: 64, label: 'Access + refresh', sub: '15 min / 30 days', color: '#d99a12', shape: 'doc' },
      { id: 'api', x: 750, y: 30, w: 170, h: 64, label: 'API + requireAuth', sub: 'verify signature, exp', color: '#17807a' },
      { id: 'refresh', x: 500, y: 230, w: 200, h: 64, label: 'POST /auth/refresh', sub: 'rotate token', color: '#3f7fb3' },
      { id: 'store', x: 750, y: 230, w: 170, h: 64, label: 'Token store', sub: 'refresh tokens (hashed)', color: '#5a3f2a', shape: 'drum' },
      { id: 'out', x: 250, y: 230, w: 190, h: 64, label: 'Log out everywhere', sub: 'revoke all', color: '#c8372d', shape: 'pill' }
    ],
    edges: [{ from: 'app', to: 'login' }, { from: 'login', to: 'tokens' }, { from: 'tokens', to: 'app', dashed: true }, { from: 'app', to: 'api', label: 'Bearer' }, { from: 'app', to: 'refresh', dashed: true }, { from: 'refresh', to: 'store' }, { from: 'out', to: 'store' }],
    steps: [
      { title: 'Log in once', text: 'The app sends email and password over HTTPS. The server checks the argon2 hash and rate-limits failures.', on: ['app', 'login'], go: [['app', 'login']] },
      { title: 'Two tokens', text: 'A short-lived access JWT (15 min) and a long random refresh token. The refresh token is stored hashed on the server and in the device\'s secure storage.', on: ['login', 'tokens', 'app'], go: [['login', 'tokens'], ['tokens', 'app']] },
      { title: 'Call the API', text: 'Each request carries Authorization: Bearer <access>. requireAuth verifies signature and exp, with no database lookup.', on: ['app', 'api'], go: [['app', 'api']] },
      { title: 'Access token expires', text: 'After 15 minutes the API answers 401. The app calls /auth/refresh with its refresh token.', on: ['app', 'refresh'], go: [['app', 'refresh']] },
      { title: 'Rotate', text: 'The server checks the stored hash, deletes the old refresh token and issues a new pair. Reusing an old refresh token signals theft: revoke the whole family.', on: ['refresh', 'store'], go: [['refresh', 'store']] },
      { title: 'Log out everywhere', text: 'On password change, all refresh tokens for the user are deleted. Access tokens die within 15 minutes; that window is why they are kept short.', on: ['out', 'store'], go: [['out', 'store']], bad: ['out'] }
    ]
  });
})();
