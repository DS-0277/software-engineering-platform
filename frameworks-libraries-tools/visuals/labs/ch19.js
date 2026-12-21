// Chapter 19 · labs: REST vs GraphQL vs gRPC in 3D, Prisma migrations in the terminal, circuit-breaker and
// queue/dead-letter workflows, and two pictures (resilient HTTP calls, choosing an API style)
(function () {
  var C = FW3D.C;

  FWPICS.push({ lesson: 'httpclients', file: 'ch19-resilient-calls.jpg', title: 'Calling another service without getting hurt',
    alt: 'A warm infographic titled "CALLING ANOTHER SERVICE SAFELY". Left to right: a box "Your service" with a laptop icon, an arrow labelled "request + Idempotency-Key", a box "Timeout 800 ms" with a stopwatch, a box "Retry with backoff" with a small bar chart of growing waits 100, 200, 400 ms, a box "Circuit breaker" with a switch showing closed, open and half-open, and a box "Partner API" with a cloud. A strip below lists "Retry: network error, timeout, 429, 502, 503, 504" in green and "Don\'t retry: 400, 401, 403, 404, 422" in red. A takeaway banner: "Bound the time, retry only what is temporary, fail fast when it is down."',
    caption: 'The four habits of a resilient HTTP client: always set a timeout, retry only temporary failures with growing, jittered waits, make repeated POSTs safe with an idempotency key, and stop calling a dependency that is down with a circuit breaker.' });

  FWPICS.push({ lesson: 'graphqltrpc', file: 'ch19-api-styles.jpg', title: 'REST, GraphQL, tRPC and gRPC side by side',
    alt: 'A warm comparison table titled "FOUR WAYS TO SHAPE AN API". Columns: REST (teal), GraphQL (rose), tRPC (mustard), gRPC (lake blue). Rows: Contract (OpenAPI / SDL schema / TypeScript types / .proto file), Transport (HTTP + JSON / one POST endpoint / HTTP + JSON / HTTP/2 + Protobuf), Client picks fields (no / yes / no / no), Caching (HTTP caches / client cache by id / like REST / none built in), Best for (public APIs / many clients, rich data / TS monorepos / service to service). A takeaway banner: "Public: REST. Flexible screens: GraphQL. One TypeScript repo: tRPC. Inside the backend: gRPC."',
    caption: 'Four common API styles. They all carry requests and responses; they differ in where the contract lives, how data travels and who decides the shape of the response.' });

  /* --------------------------------------------------------------- 3D: REST vs GraphQL vs gRPC */
  FW3D.labs.push({
    id: 'api-styles-3d', lesson: 'graphqltrpc', kicker: '3D lab · one screen, three API styles', title: 'An order screen over REST, GraphQL and gRPC',
    brief: 'A phone needs an order, its items and each product. Watch it fetch over REST, then one GraphQL query with DataLoader, then see what goes wrong without DataLoader and how services talk to each other over gRPC.',
    stats: ['Request', 'Now at', 'Round trips'],
    stations: [
      { id: 'phone', name: 'PHONE APP', sub: 'order screen', color: C.persimmon, model: 'phone', x: -13, z: 0 },
      { id: 'rest', name: 'REST API', sub: '/orders · /products', color: C.teal, model: 'gate', x: -6, z: -5 },
      { id: 'gql', name: 'GRAPHQL', sub: 'POST /graphql + resolvers', color: C.rose, model: 'funnel', x: -6, z: 4 },
      { id: 'loader', name: 'DATALOADER', sub: 'batch per request', color: C.mustard, model: 'stack', x: 0, z: 6 },
      { id: 'orders', name: 'ORDER SERVICE', sub: 'gRPC server', color: C.lake, model: 'server', x: 5, z: -3 },
      { id: 'catalog', name: 'CATALOG SERVICE', sub: 'gRPC server', color: C.plum, model: 'shelf', x: 6, z: 4 },
      { id: 'db', name: 'DATABASE', sub: 'orders · products', color: C.walnut, model: 'drum', x: 12.5, z: 0 }
    ],
    tracks: [['phone', 'rest'], ['phone', 'gql'], ['gql', 'loader'], ['rest', 'orders'], ['rest', 'catalog'], ['gql', 'orders'], ['loader', 'catalog'], ['orders', 'db'], ['catalog', 'db'], ['orders', 'catalog']],
    code: [
      { f: 'client + server' },
      { id: 'a1', t: "GET /orders/981   GET /orders/981/items" },
      { id: 'a2', t: "GET /products/101   GET /products/102   GET /products/103" },
      { id: 'a3', t: "query { order(id: \"981\") { status items { quantity product { name imageUrl } } } }" },
      { id: 'a4', t: "Item: { product: (item, _, ctx) => ctx.loaders.product.load(item.productId) }" },
      { id: 'a5', t: "Item: { product: (item) => catalog.getProduct(item.productId) }   // no loader" },
      { id: 'a6', t: "rpc GetProducts (ProductIds) returns (ProductList);   // orders.proto" },
      { id: 'a7', t: "await catalog.getProducts({ ids }, { deadline: Date.now() + 300 })" }
    ],
    scenarios: [
      { key: 'rest', label: 'REST: five requests', tone: 'warn', item: 'Order screen', steps: [
        { at: 'phone', pk: 'req', tag: 'screen', result: '0', title: 'The screen opens', text: 'It needs the order status, each item\'s quantity and each product\'s name and image.' },
        { at: 'rest', pk: 'req', tag: 'GET /orders/981', result: '1', title: 'First the order', text: 'One request returns the whole order object, including fields the screen ignores.', lines: ['a1'] },
        { at: 'orders', pk: 'res', tag: 'items', result: '2', title: 'Then its items', text: 'A second request, because items live on another endpoint.', lines: ['a1'] },
        { at: 'catalog', pk: 'warn', tag: '× 3 products', result: '5', title: 'Then one request per product', text: 'Three more round trips over a mobile network, each returning a full product.', lines: ['a2'] },
        { at: 'phone', pk: 'res', tag: '5 round trips', result: '5', title: 'Screen ready, slowly',
          text: 'On a 150 ms mobile connection the waterfall costs most of a second.',
          pop: { kind: 'warn', t: 'Under-fetching and over-fetching', p: 'Fixed REST shapes made the phone call five times and download data it never shows. Options: a screen-specific endpoint (backend for frontend), ?include=items.product, or GraphQL.' } }
      ] },
      { key: 'gql', label: 'GraphQL + DataLoader', tone: 'ok', item: 'Order screen', steps: [
        { at: 'phone', pk: 'req', tag: 'one query', result: '0', title: 'One query, exact fields', text: 'The client sends exactly the shape it needs.', lines: ['a3'] },
        { at: 'gql', pk: 'req', tag: 'resolve', result: '1', title: 'Resolvers walk the query', text: 'Query.order, then Order.items, then Item.product for every item.', lines: ['a3'] },
        { at: 'orders', pk: 'req', tag: 'order + items', result: '1', title: 'Order and items', text: 'The order resolver and items resolver call the order service.' },
        { at: 'loader', pk: 'req', tag: 'ids 101,102,103', result: '1', title: 'DataLoader collects the product ids', text: 'Three load() calls in the same tick become one batch.', lines: ['a4'] },
        { at: 'catalog', pk: 'req', tag: 'GetProducts', result: '1', title: 'One batched gRPC call', text: 'The loader calls catalog.getProducts with all three ids.', lines: ['a6', 'a7'] },
        { at: 'db', pk: 'res', tag: 'WHERE id IN (…)', result: '1', title: 'One query for all products', text: 'The catalog service answers with one SELECT … WHERE id IN (101, 102, 103).' },
        { at: 'phone', pk: 'res', tag: 'exact shape', result: '1 round trip', title: 'One response, exactly the fields asked for', text: 'The JSON mirrors the query: no unused fields, no waterfall.' }
      ] },
      { key: 'nplus1', label: 'GraphQL without DataLoader', tone: 'bad', item: 'Order screen (50 items)', bad: ['a5'], steps: [
        { at: 'phone', pk: 'req', tag: 'one query', result: '0', title: 'The same query', text: 'But this order has 50 items.', lines: ['a3'] },
        { at: 'gql', pk: 'req', tag: 'Item.product × 50', result: '1', title: 'A resolver per item', text: 'Item.product calls the catalog directly for each item.', lines: ['a5'] },
        { at: 'catalog', pk: 'warn', tag: '50 calls', result: '1', title: '50 calls to the catalog', text: 'Each one is a separate gRPC request and a separate database query.' },
        { at: 'db', pk: 'stuck', tag: '50 queries', result: '1 round trip, 52 queries',
          title: 'The database takes the hit',
          text: 'One phone request became 52 queries. Under load this is the classic GraphQL slowdown.',
          pop: { kind: 'red', t: 'Flow broken: N+1 in resolvers', p: 'Field resolvers run once per object, so a lookup inside them runs once per item. Create a DataLoader per request in the context and call loader.load(id): all ids in one tick become one batched call.', fix: 'gql', fixStep: 3 } }
      ] },
      { key: 'grpc', label: 'Service to service over gRPC', tone: 'ok', item: 'reserve stock', steps: [
        { at: 'orders', pk: 'req', tag: '.proto stub', result: '0', title: 'A typed call', text: 'The order service calls a generated stub, built from orders.proto.', lines: ['a6'] },
        { at: 'catalog', pk: 'req', tag: 'HTTP/2 + protobuf', result: '1', title: 'Binary over HTTP/2', text: 'A compact protobuf message on a long-lived HTTP/2 connection with a 300 ms deadline.', lines: ['a7'] },
        { at: 'db', pk: 'res', tag: 'rows', result: '1', title: 'The catalog does its work', text: 'Its own data access layer queries its own tables.' },
        { at: 'orders', pk: 'res', tag: 'ProductList', result: '1 call', title: 'A typed reply',
          text: 'Fields arrive as numbered, typed values: no JSON parsing, no guessing names.',
          pop: { kind: 'warn', t: 'Deadlines travel with the call', p: 'If the catalog doesn\'t answer within 300 ms the call fails with DEADLINE_EXCEEDED instead of hanging. Browsers can\'t speak raw gRPC: they use gRPC-Web or Connect, which is why gRPC usually stays inside the backend.' } }
      ] }
    ]
  });

  /* --------------------------------------------------------------- terminal: Prisma */
  FWTERM.labs.push({
    id: 'prisma-term', lesson: 'orms', kicker: 'Terminal lab · Prisma', title: 'A schema, a migration and a typed client',
    brief: 'Install Prisma, write a schema, create the first migration, generate the client, then rename a field and catch the migration that would drop your data.',
    window: 'zsh — ~/code/shop-api', prompt: '~/code/shop-api $', intro: ['Try: npm install prisma --save-dev'],
    init: function () { return { cli: false, client: false, init: false, model: false, m1: false, gen: false, renamed: false, draft: false, fixed: false, m2: false, seen: false }; },
    commands: [
      { re: /^npm (?:install|i) (?:-D |--save-dev )?prisma(?: --save-dev| -D)?$/, help: 'npm install prisma --save-dev', run: function (s) { s.cli = true; return 'added 6 packages in 3s'; } },
      { re: /^npm (?:install|i) @prisma\/client$/, help: 'npm install @prisma/client', run: function (s) { s.client = true; return 'added 1 package in 1s'; } },
      { re: /^npx prisma init$/, help: 'npx prisma init', run: function (s) { if (!s.cli) return { out: 'Need to install the following packages: prisma\n(install it as a devDependency first)', err: true }; s.init = true; return '✔ Your Prisma schema was created at prisma/schema.prisma\n  Set DATABASE_URL in .env to point to your database.'; } },
      { re: /^add model$/, help: 'add model   (writes Order in prisma/schema.prisma)', run: function (s) { if (!s.init) return { out: 'No prisma/schema.prisma yet.', err: true }; s.model = true; return 'EDIT prisma/schema.prisma\nmodel Order {\n  id        Int      @id @default(autoincrement())\n  name      String\n  total     Decimal\n  status    String   @default("pending")\n  createdAt DateTime @default(now())\n}'; } },
      { re: /^npx prisma migrate dev --name (\S+)$/, help: 'npx prisma migrate dev --name init', run: function (s, m) {
        if (!s.model) return { out: 'Already in sync, no schema change or pending migration was found.', err: !s.init };
        if (!s.m1) { s.m1 = true; s.gen = true; return 'Applying migration `20261221_' + m[1] + '`\n\nprisma/migrations/\n  └─ 20261221_' + m[1] + '/\n    └─ migration.sql\n\nYour database is now in sync with your schema.\n✔ Generated Prisma Client'; }
        if (s.renamed && !s.fixed) return { out: '⚠️  Warnings for the current datasource:\n  • You are about to drop the column `name` on the `Order` table, which still contains 1,204 non-null values.\n\n? Are you sure you want to create and apply this migration? › (y/N)\n\nAborted. Use --create-only, edit migration.sql to RENAME the column, then run migrate dev again.', err: true };
        if (s.renamed && s.fixed) { s.m2 = true; s.gen = true; return 'Applying migration `20261221_' + m[1] + '`\nYour database is now in sync with your schema.\n✔ Generated Prisma Client'; }
        return 'Already in sync, no schema change or pending migration was found.';
      } },
      { re: /^npx prisma migrate dev --name (\S+) --create-only$/, help: 'npx prisma migrate dev --name rename_name --create-only', run: function (s, m) { if (!s.renamed) return 'No schema changes to create a migration for.'; s.draft = true; return 'Prisma Migrate created the following migration without applying it 20261221_' + m[1] + '\nprisma/migrations/20261221_' + m[1] + '/migration.sql:\n  ALTER TABLE "Order" DROP COLUMN "name",\n  ADD COLUMN "fullName" TEXT NOT NULL;\n\n(Read it before applying!)'; } },
      { re: /^npx prisma generate$/, help: 'npx prisma generate', run: function (s) { if (!s.model) return { out: 'You don\'t have any models defined in your schema.prisma.', err: true }; s.gen = true; return '✔ Generated Prisma Client (v6) to ./node_modules/@prisma/client'; } },
      { re: /^rename field$/, help: 'rename field   (name → fullName in the Order model)', run: function (s) { if (!s.m1) return { out: 'Create the first migration first.', err: true }; s.renamed = true; s.gen = false; return 'EDIT prisma/schema.prisma\n-  name      String\n+  fullName  String'; } },
      { re: /^fix migration$/, help: 'fix migration   (edit migration.sql to RENAME COLUMN)', run: function (s) { if (!s.draft) return { out: 'No draft migration to edit. Use --create-only first.', err: true }; s.fixed = true; return 'EDIT migration.sql\n-ALTER TABLE "Order" DROP COLUMN "name",\n-ADD COLUMN "fullName" TEXT NOT NULL;\n+ALTER TABLE "Order" RENAME COLUMN "name" TO "fullName";'; } },
      { re: /^node query\.js$/, help: 'node query.js   (prisma.order.findMany(…))', run: function (s) {
        if (!s.client) return { out: "Error: Cannot find module '@prisma/client'", err: true };
        if (!s.gen) return { out: '@prisma/client did not initialize yet. Please run "prisma generate".', err: true };
        s.seen = true; return s.m2 ? "[ { id: 1, fullName: 'Ana Silva', total: 96, status: 'paid' }, … ]   ← names kept" : "[ { id: 1, name: 'Ana Silva', total: 96, status: 'paid' }, … ]";
      } },
      { re: /^ls prisma\/migrations$/, help: 'ls prisma/migrations', run: function (s) { return (s.m1 ? '20261221_init/  ' : '') + (s.draft || s.m2 ? '20261221_rename_name/  ' : '') + 'migration_lock.toml'; } }
    ],
    missions: [
      { text: 'Install Prisma and the client, then run prisma init', done: function (s) { return s.cli && s.client && s.init; } },
      { text: 'Add the Order model and apply the first migration', done: function (s) { return s.m1; } },
      { text: 'Rename name → fullName without losing data', done: function (s) { return s.m2; } },
      { text: 'Query with the regenerated client', done: function (s) { return s.m2 && s.seen; } }
    ],
    solution: ['npm install prisma --save-dev', 'npm install @prisma/client', 'npx prisma init', 'add model', 'npx prisma migrate dev --name init', 'rename field', 'npx prisma migrate dev --name rename_name --create-only', 'fix migration', 'npx prisma migrate dev --name rename_name', 'node query.js'],
    panel: function (s) {
      return '<h5>Packages</h5><div class="files">' + (s.cli ? '<span class="stg">prisma (dev)</span>' : '') + (s.client ? '<span class="stg">@prisma/client</span>' : '') + '</div>' +
        '<h5>Schema &amp; migrations</h5><div class="files">' + (s.init ? '<span class="stg">schema.prisma</span>' : '') + (s.model ? '<span class="stg">model Order' + (s.renamed ? ' (fullName)' : '') + '</span>' : '') + (s.m1 ? '<span class="stg">init ✓</span>' : '') + (s.draft ? '<span class="' + (s.fixed ? 'stg' : 'bad') + '">rename_name ' + (s.fixed ? '(RENAME)' : '(DROP!)') + (s.m2 ? ' ✓' : '') + '</span>' : '') + '<span class="' + (s.gen ? 'stg' : s.model ? 'bad' : '') + '">client ' + (s.gen ? 'generated' : 'stale') + '</span></div>';
    }
  });

  /* --------------------------------------------------------------- workflow: circuit breaker */
  FWFLOW.labs.push({
    id: 'circuit-breaker-flow', lesson: 'httpclients', kicker: 'Workflow · a circuit breaker\'s three states', title: 'Closed, open, half-open',
    brief: 'Follow a breaker in front of a shipping API as the partner fails, the breaker opens, a trial request goes through and calls resume.',
    w: 940, h: 340,
    nodes: [
      { id: 'app', x: 20, y: 140, w: 160, h: 64, label: 'Checkout', sub: 'needs a quote', color: '#d9622b', shape: 'pill' },
      { id: 'closed', x: 240, y: 30, w: 190, h: 64, label: 'CLOSED', sub: 'calls pass through', color: '#5f8a2e' },
      { id: 'open', x: 490, y: 140, w: 190, h: 64, label: 'OPEN', sub: 'fail fast for 30 s', color: '#c8372d' },
      { id: 'half', x: 240, y: 250, w: 190, h: 64, label: 'HALF-OPEN', sub: 'one trial call', color: '#d99a12' },
      { id: 'api', x: 740, y: 30, w: 180, h: 64, label: 'Shipping API', sub: 'partner', color: '#3f7fb3' },
      { id: 'fb', x: 740, y: 250, w: 180, h: 64, label: 'Fallback', sub: 'cached flat rate', color: '#17807a', shape: 'doc' }
    ],
    edges: [{ from: 'app', to: 'closed' }, { from: 'closed', to: 'api' }, { from: 'closed', to: 'open', label: '5 failures' }, { from: 'open', to: 'fb' }, { from: 'open', to: 'half', label: 'after 30 s' }, { from: 'half', to: 'closed', label: 'trial ok' }],
    steps: [
      { title: 'Normal days: closed', text: 'Every quote request goes to the partner. The breaker counts consecutive failures.', on: ['app', 'closed', 'api'], go: [['app', 'closed'], ['closed', 'api']] },
      { title: 'The partner starts failing', text: 'Timeouts and 503s. Each call waits 800 ms before failing, and checkout slows down for everyone.', on: ['closed', 'api'], bad: ['api'] },
      { title: 'Five failures in a row: open', text: 'The breaker trips. Calls now fail instantly without touching the network.', on: ['closed', 'open'], go: [['closed', 'open']], bad: ['open'] },
      { title: 'Fail fast, degrade gracefully', text: 'Checkout gets an immediate error and shows a cached or flat-rate quote marked as an estimate. Nobody waits.', on: ['open', 'fb'], go: [['open', 'fb']] },
      { title: 'After 30 s: half-open', text: 'One trial request is allowed through. Others still use the fallback.', on: ['open', 'half'], go: [['open', 'half']] },
      { title: 'Trial succeeds: closed again', text: 'The partner is back, so the breaker closes and the failure count resets. If the trial had failed, it would open for another 30 s.', on: ['half', 'closed', 'api'], go: [['half', 'closed'], ['closed', 'api']] }
    ]
  });

  /* --------------------------------------------------------------- workflow: queue, retries, DLQ */
  FWFLOW.labs.push({
    id: 'queue-dlq-flow', lesson: 'grpcqueues', kicker: 'Workflow · a background job\'s life', title: 'Enqueue, retry, dead-letter, replay',
    brief: 'Checkout enqueues a confirmation email. Follow the job through a worker, two failures, the dead-letter queue and a fix.',
    w: 940, h: 340,
    nodes: [
      { id: 'api', x: 20, y: 30, w: 170, h: 64, label: 'Checkout API', sub: 'order 981 created', color: '#d9622b' },
      { id: 'q', x: 250, y: 30, w: 190, h: 64, label: 'Queue: emails', sub: 'Redis / SQS / RabbitMQ', color: '#7a4a8c' },
      { id: 'wk', x: 500, y: 30, w: 190, h: 64, label: 'Worker', sub: 'send confirmation', color: '#17807a' },
      { id: 'mail', x: 750, y: 30, w: 170, h: 64, label: 'Mail provider', sub: 'API', color: '#3f7fb3' },
      { id: 'retry', x: 500, y: 250, w: 190, h: 64, label: 'Retry later', sub: '1 s, 2 s, 4 s …', color: '#d99a12', shape: 'pill' },
      { id: 'dlq', x: 250, y: 250, w: 190, h: 64, label: 'Dead-letter queue', sub: 'failed after 5 tries', color: '#c8372d', shape: 'doc' },
      { id: 'ops', x: 20, y: 250, w: 170, h: 64, label: 'Alert + replay', sub: 'on-call engineer', color: '#5f8a2e' }
    ],
    edges: [{ from: 'api', to: 'q', label: 'enqueue' }, { from: 'q', to: 'wk' }, { from: 'wk', to: 'mail' }, { from: 'wk', to: 'retry', label: 'error' }, { from: 'retry', to: 'q' }, { from: 'retry', to: 'dlq', label: 'max tries' }, { from: 'dlq', to: 'ops' }, { from: 'ops', to: 'q', label: 'replay' }],
    steps: [
      { title: 'Enqueue and respond', text: 'Checkout writes the order, enqueues { orderId: 981 } with jobId confirm-981 and answers the user at once.', on: ['api', 'q'], go: [['api', 'q']] },
      { title: 'A worker picks it up', text: 'The broker hands the job to one worker and marks it in flight.', on: ['q', 'wk'], go: [['q', 'wk']] },
      { title: 'The mail API times out', text: 'No acknowledgement, so the job is not finished. It goes back with a delay.', on: ['wk', 'mail', 'retry'], go: [['wk', 'retry']], bad: ['mail'] },
      { title: 'Retry with backoff', text: 'The job returns to the queue after 1 s, then 2 s, then 4 s. Meanwhile other jobs keep flowing.', on: ['retry', 'q', 'wk'], go: [['retry', 'q'], ['q', 'wk']] },
      { title: 'Idempotency saves the day', text: 'One attempt actually sent the email and then crashed before acking. On redelivery the worker sees "confirm-981 already sent" and skips it.', on: ['wk'] },
      { title: 'A poison job: dead-lettered', text: 'A different job has an invalid address. After 5 attempts it moves to the dead-letter queue instead of retrying forever.', on: ['retry', 'dlq'], go: [['retry', 'dlq']], bad: ['dlq'] },
      { title: 'Alert, fix, replay', text: 'The DLQ size triggers an alert. An engineer fixes the address and replays the job onto the queue.', on: ['dlq', 'ops', 'q'], go: [['dlq', 'ops'], ['ops', 'q']] }
    ]
  });
})();
