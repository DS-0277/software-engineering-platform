// Chapter 28 · labs: an API investigation with curl and HTTPie, a monorepo task graph and cache in 3D,
// an error's trip into Sentry, Docker Compose start-up order, and two pictures
(function () {
  var C = FW3D.C;

  FWPICS.push({ lesson: 'apitools', file: 'ch25-http-request.jpg', title: 'Anatomy of a request',
    alt: 'A warm infographic titled "ANATOMY OF AN HTTP REQUEST". A REQUEST card has four bands: "POST /orders (method + path)", "Headers: Authorization, Content-Type", "blank line" and "Body: {item, qty: 12}". An arrow passes a server to a RESPONSE card: "201 Created", "Headers: Location: /orders/981", "blank line", "Body: {id: 981, total: 25.92}". Badges for curl, HTTPie, Postman and Bruno each point to the request, labelled "builds the same message". A red strip reads "422: qty sent as a string"; the banner says "Every tool sends the same message".',
    caption: 'Every API tool, from curl to Bruno, builds the same message: a method and path, headers, a blank line and a body. The response comes back as a status, headers and a body.' });

  FWPICS.push({ lesson: 'utilitylibs', file: 'ch25-everyday-libs.jpg', title: 'The everyday toolbox',
    alt: 'A cosy isometric workshop with a wooden bench under a banner "THE EVERYDAY TOOLBOX". Six labelled stations stand on the bench: a clock with New York and Tokyo dials ("Dates: Temporal, date-fns"), a green toolbox ("Utilities: Lodash, native"), a printer printing id tickets ("IDs: randomUUID, uuid"), a globe with Hello, Bonjour and Japanese speech bubbles ("i18n: Intl, i18next"), an easel with a bar chart ("Charts: Chart.js, D3") and a glowing cube ("3D: Three.js"). A note pinned to the bench says "Check the platform first".',
    caption: 'Most projects lean on the same small set of helpers. Check what the platform already provides before adding a package.' });

  /* --------------------------------------------------------------- terminal: curl + HTTPie */
  var ORDER_BAD = '{"item":"croissant","qty":"12"}', ORDER_OK = '{"item":"croissant","qty":12}';
  FWTERM.labs.push({
    id: 'api-term', lesson: 'apitools', kicker: 'Terminal lab · curl and HTTPie', title: 'Why is the order rejected?',
    brief: 'The mobile app says "Could not place order". Reproduce its request with curl, read the status and body, fix the request, and confirm it with HTTPie.',
    window: 'zsh — ~/code/bakery', prompt: '~/code/bakery $', intro: ['TOKEN is already exported in this shell.', 'Try: curl -i https://api.bakery.example/health'],
    init: function () { return { health: false, noauth: false, unauth: false, bad: false, verbose: false, created: false, httpie: false, listed: false }; },
    commands: [
      { re: /^curl -i https:\/\/api\.bakery\.example\/health$/, help: 'curl -i https://api.bakery.example/health', run: function (s) { s.health = true; return 'HTTP/2 200\ncontent-type: application/json\nx-request-id: 7c1e0a\n\n{"status":"ok","version":"2.3.1"}'; } },
      { re: /^curl -i -X POST https:\/\/api\.bakery\.example\/orders -H 'Content-Type: application\/json' -d '(.+)'$/, help: 'curl -i -X POST https://api.bakery.example/orders -H \'Content-Type: application/json\' -d \'' + ORDER_BAD + '\'', run: function (s) { s.unauth = true; return { out: 'HTTP/2 401\nwww-authenticate: Bearer\ncontent-type: application/problem+json\n\n{"title":"Unauthorized","detail":"Missing bearer token"}', err: true }; } },
      { re: /^curl (-i|-v) -X POST https:\/\/api\.bakery\.example\/orders -H "Authorization: Bearer \$TOKEN" -H 'Content-Type: application\/json' -d '(.+)'$/, help: 'curl -i -X POST https://api.bakery.example/orders -H "Authorization: Bearer $TOKEN" -H \'Content-Type: application/json\' -d \'' + ORDER_BAD + '\'', run: function (s, m) {
        var verbose = m[1] === '-v', body = m[2];
        var parsed = null; try { parsed = JSON.parse(body); } catch (e) { parsed = null; }
        var pre = verbose ? '> POST /orders HTTP/2\n> Host: api.bakery.example\n> authorization: Bearer eyJhbGciOi…\n> content-type: application/json\n> content-length: ' + body.length + '\n>\n' + body + '\n' : '';
        if (verbose) s.verbose = true;
        if (!parsed) return { out: pre + (verbose ? '< ' : '') + 'HTTP/2 400\n' + (verbose ? '< ' : '') + 'content-type: application/problem+json\n\n{"title":"Bad Request","detail":"Body is not valid JSON"}', err: true };
        if (typeof parsed.qty !== 'number') { s.bad = true; return { out: pre + (verbose ? '< ' : '') + 'HTTP/2 422\n' + (verbose ? '< ' : '') + 'content-type: application/problem+json\n\n{"title":"Validation failed","errors":{"qty":"must be a number"}}', err: true }; }
        s.created = true; return pre + (verbose ? '< ' : '') + 'HTTP/2 201\n' + (verbose ? '< ' : '') + 'location: /orders/981\n' + (verbose ? '< ' : '') + 'content-type: application/json\n\n{"id":981,"item":"croissant","qty":12,"total":25.92}';
      } },
      { re: /^http POST api\.bakery\.example\/orders "Authorization:Bearer \$TOKEN" item=croissant qty(:?=)12$/, help: 'http POST api.bakery.example/orders "Authorization:Bearer $TOKEN" item=croissant qty:=12', run: function (s, m) {
        if (m[1] === '=') return { out: 'HTTP/1.1 422 Unprocessable Entity\nContent-Type: application/problem+json\n\n{\n    "errors": { "qty": "must be a number" },\n    "title": "Validation failed"\n}\n\n(qty=12 sends the string "12"; qty:=12 sends a JSON number)', err: true };
        s.httpie = true; return 'HTTP/1.1 201 Created\nContent-Type: application/json\nLocation: /orders/982\n\n{\n    "id": 982,\n    "item": "croissant",\n    "qty": 12,\n    "total": 25.92\n}';
      } },
      { re: /^curl -s https:\/\/api\.bakery\.example\/orders\?mine=true -H "Authorization: Bearer \$TOKEN" \| jq '\.\[\]\.id'$/, help: 'curl -s https://api.bakery.example/orders?mine=true -H "Authorization: Bearer $TOKEN" | jq \'.[].id\'', run: function (s) { s.listed = true; return s.httpie ? '981\n982' : s.created ? '981' : '(empty)'; } }
    ],
    missions: [
      { text: 'Check the API is up and read its headers', done: function (s) { return s.health; } },
      { text: 'Send the app\'s order and read the error (auth first, then validation)', done: function (s) { return s.unauth && s.bad; } },
      { text: 'Fix the body so the order is created (201)', done: function (s) { return s.created; } },
      { text: 'Create a second order with HTTPie and list your orders with jq', done: function (s) { return s.httpie && s.listed; } }
    ],
    solution: [
      'curl -i https://api.bakery.example/health',
      'curl -i -X POST https://api.bakery.example/orders -H \'Content-Type: application/json\' -d \'' + ORDER_BAD + '\'',
      'curl -i -X POST https://api.bakery.example/orders -H "Authorization: Bearer $TOKEN" -H \'Content-Type: application/json\' -d \'' + ORDER_BAD + '\'',
      'curl -i -X POST https://api.bakery.example/orders -H "Authorization: Bearer $TOKEN" -H \'Content-Type: application/json\' -d \'' + ORDER_OK + '\'',
      'http POST api.bakery.example/orders "Authorization:Bearer $TOKEN" item=croissant qty:=12',
      'curl -s https://api.bakery.example/orders?mine=true -H "Authorization: Bearer $TOKEN" | jq \'.[].id\''
    ],
    panel: function (s) {
      function tag(ok, bad, t) { return '<span class="' + (ok ? 'stg' : bad ? 'bad' : '') + '">' + t + '</span>'; }
      return '<h5>Health</h5><div class="files">' + tag(s.health, false, s.health ? '200 ok' : 'not checked') + '</div>' +
        '<h5>Order attempts</h5><div class="files">' + tag(false, s.unauth, '401 no token') + tag(false, s.bad, '422 qty string') + tag(s.created, false, s.created ? '201 created' : '201 ?') + '</div>' +
        '<h5>Diagnosis</h5><div class="files">' + (s.bad ? '<span>The app sends qty as "12" (a string). Fix the client.</span>' : '<span>…</span>') + '</div>';
    }
  });

  /* --------------------------------------------------------------- 3D: monorepo task graph */
  FW3D.labs.push({
    id: 'monorepo-cache-3d', lesson: 'monorepos', kicker: '3D lab · Turborepo task graph', title: 'Build only what changed',
    brief: 'Watch Turborepo build a bakery monorepo in dependency order, then change one file in the ui package and see which tasks are cache hits. Finally, an undeclared import breaks the build in CI.',
    stats: ['Task', 'Now at', 'Cache'],
    stations: [
      { id: 'utils', name: '@bakery/utils', sub: 'packages/utils', color: C.moss, model: 'box', x: -12, z: 0 },
      { id: 'ui', name: '@bakery/ui', sub: 'packages/ui', color: C.plum, model: 'box', x: -4, z: -5 },
      { id: 'db', name: '@bakery/db', sub: 'packages/db', color: C.mustard, model: 'drum', x: -4, z: 5 },
      { id: 'web', name: 'apps/web', sub: 'Next.js', color: C.teal, model: 'monitor', x: 5, z: -7 },
      { id: 'admin', name: 'apps/admin', sub: 'Vite + React', color: C.lake, model: 'monitor', x: 5, z: -1 },
      { id: 'api', name: 'apps/api', sub: 'NestJS', color: C.persimmon, model: 'server', x: 5, z: 6 },
      { id: 'cache', name: 'REMOTE CACHE', sub: 'hash → dist/**', color: C.mustard, model: 'shelf', x: 13, z: 0 }
    ],
    tracks: [['utils', 'ui'], ['utils', 'db'], ['ui', 'web'], ['ui', 'admin'], ['utils', 'web'], ['db', 'api'], ['utils', 'api'], ['web', 'cache'], ['admin', 'cache'], ['api', 'cache']],
    code: [
      { f: 'turbo.json · apps/web/package.json' },
      { id: 'l1', t: '"build": { "dependsOn": ["^build"], "outputs": ["dist/**", ".next/**"] }' },
      { id: 'l2', t: '$ turbo run build --filter=...[origin/main]' },
      { id: 'l3', t: 'import { formatPrice } from "@bakery/pricing"   // apps/web, not declared' },
      { id: 'l4', t: '"dependencies": { "@bakery/ui": "workspace:*", "@bakery/pricing": "workspace:*" }' }
    ],
    scenarios: [
      { key: 'first', label: 'First build', tone: 'ok', item: 'build', steps: [
        { at: 'utils', pk: 'req', tag: 'build', result: 'miss', title: 'Dependencies first', text: 'utils has no workspace dependencies, so it builds first. Its input hash has never been seen: cache miss.', lines: ['l1'] },
        { at: 'ui', pk: 'req', tag: 'build', result: 'miss', title: 'ui and db in parallel', text: 'Both depend only on utils, so Turborepo runs them at the same time.' },
        { at: 'db', pk: 'req', tag: 'build', result: 'miss', title: 'db builds alongside', text: 'Independent tasks share the CPU cores.' },
        { at: 'web', pk: 'req', tag: 'build', result: 'miss', title: 'Then the apps', text: 'web and admin wait for ui; api waits for db.' },
        { at: 'api', pk: 'req', tag: 'build', result: 'miss', title: 'api builds', text: 'Six tasks, all executed: 48 seconds.' },
        { at: 'cache', pk: 'res', tag: 'store', result: '6 stored', title: 'Outputs go to the cache', text: 'Each task\'s dist folder and logs are stored under its hash, locally and in the remote cache CI shares.' }
      ] },
      { key: 'affected', label: 'Change one file in ui', tone: 'ok', item: 'Button.tsx', steps: [
        { at: 'ui', pk: 'req', tag: 'Button.tsx changed', result: 'miss', title: 'One file changes', text: 'A pull request edits packages/ui/src/Button.tsx. ui\'s input hash changes.', lines: ['l2'] },
        { at: 'utils', pk: 'res', tag: 'cache hit', result: 'hit', title: 'utils: cache hit', text: 'Same inputs as before, so its outputs and logs are restored in milliseconds.' },
        { at: 'web', pk: 'req', tag: 'rebuild', result: 'miss', title: 'Dependents rebuild', text: 'web and admin depend on ui, so their hashes change too.' },
        { at: 'admin', pk: 'req', tag: 'rebuild', result: 'miss', title: 'admin rebuilds', text: 'Affected through ui.' },
        { at: 'api', pk: 'res', tag: 'not affected', result: 'skipped', title: 'api is untouched', text: 'Nothing api depends on changed, so the filter skips it entirely. 21 seconds instead of 48.' }
      ] },
      { key: 'undeclared', label: 'Undeclared import', tone: 'bad', item: 'formatPrice', bad: ['l3'], steps: [
        { at: 'web', pk: 'req', tag: 'import @bakery/pricing', result: '…', title: 'A shortcut import', text: 'A developer imports @bakery/pricing in apps/web without adding it to web\'s package.json. On their laptop it happens to resolve.', lines: ['l3'] },
        { at: 'web', pk: 'stuck', tag: 'Cannot find module', result: 'CI failed',
          title: 'CI fails',
          text: 'In CI, pnpm\'s strict node_modules only links declared dependencies: Cannot find module \'@bakery/pricing\'. Turborepo also did not know web depends on pricing, so it would not rebuild web when pricing changes.',
          pop: { kind: 'red', t: 'Flow broken: dependency not declared', p: 'Every workspace import must be listed in package.json with workspace:*. That puts it in the task graph, links it in node_modules and makes cache hashes include it.', fix: 'declared', fixStep: 0 } }
      ] },
      { key: 'declared', label: 'Declare it', tone: 'ok', item: 'formatPrice', steps: [
        { at: 'web', pk: 'req', tag: 'workspace:*', result: 'declared', title: 'Add the dependency', text: 'pnpm -F @bakery/web add @bakery/pricing --workspace writes it to package.json.', lines: ['l4'] },
        { at: 'utils', pk: 'res', tag: 'cache hit', result: 'hit', title: 'The graph knows', text: 'pricing now sits in web\'s upstream; a change to it will rebuild web.' },
        { at: 'cache', pk: 'res', tag: 'stored', result: 'green', title: 'CI passes', text: 'Strict install links the package; the build is green and cached.' }
      ] }
    ]
  });

  /* --------------------------------------------------------------- workflow: an error reaches Sentry */
  FWFLOW.labs.push({
    id: 'sentry-flow', lesson: 'observability', kicker: 'Workflow · error tracking', title: 'From a crash to a readable issue',
    brief: 'Follow a checkout crash from a customer\'s browser to an alert, and see why the source maps uploaded at build time matter.',
    w: 940, h: 340,
    nodes: [
      { id: 'build', x: 20, y: 40, w: 190, h: 64, label: 'CI build', sub: 'release 2.3.1 + source maps', color: '#7a4a8c' },
      { id: 'browser', x: 20, y: 230, w: 190, h: 64, label: 'Customer\'s browser', sub: 'TypeError in checkout', color: '#3f7fb3' },
      { id: 'sdk', x: 260, y: 230, w: 190, h: 64, label: 'Sentry SDK', sub: 'breadcrumbs, user, release', color: '#d99a12' },
      { id: 'sentry', x: 500, y: 135, w: 200, h: 64, label: 'Sentry', sub: 'symbolicate + group', color: '#c8372d' },
      { id: 'issue', x: 740, y: 40, w: 180, h: 64, label: 'Issue CHECKOUT-42', sub: 'Checkout.tsx:42 · 312 users', color: '#17807a', shape: 'doc' },
      { id: 'alert', x: 740, y: 230, w: 180, h: 64, label: 'Alert', sub: 'team chat + on-call', color: '#5f8a2e', shape: 'pill' }
    ],
    edges: [{ from: 'build', to: 'sentry' }, { from: 'browser', to: 'sdk' }, { from: 'sdk', to: 'sentry' }, { from: 'sentry', to: 'issue' }, { from: 'issue', to: 'alert' }],
    steps: [
      { title: 'At build time', text: 'The Vite plugin uploads source maps for release 2.3.1 to Sentry, then deletes them from the public bundle.', on: ['build', 'sentry'], go: [['build', 'sentry']] },
      { title: 'A crash', text: 'In a customer\'s browser, checkout throws "Cannot read properties of null (reading \'id\')" at assets/index-9f1c.js:1:48213.', on: ['browser'] },
      { title: 'The SDK captures it', text: 'The global handler catches it and adds the release, environment, browser, user id and the last clicks and requests (breadcrumbs).', on: ['browser', 'sdk'], go: [['browser', 'sdk']] },
      { title: 'Sent and symbolicated', text: 'Sentry uses the 2.3.1 source map to turn the minified frame into src/Checkout.tsx line 42: basket.pickup.id.', on: ['sdk', 'sentry'], go: [['sdk', 'sentry']] },
      { title: 'Grouped into one issue', text: 'Same fingerprint as 311 earlier events: one issue, 312 users, first seen in 2.3.1.', on: ['sentry', 'issue'], go: [['sentry', 'issue']] },
      { title: 'Alert', text: 'A new issue in a new release triggers an alert. The on-call developer turns off the new-checkout flag and opens the issue.', on: ['issue', 'alert'], go: [['issue', 'alert']] },
      { title: 'Without source maps', text: 'Had the upload step been skipped, the issue would only show index-9f1c.js:1:48213, a single minified line, and grouping would split on every build. Always upload maps per release.', on: ['build', 'sentry'], bad: ['build'] }
    ]
  });

  /* --------------------------------------------------------------- terminal: Docker Compose */
  FWTERM.labs.push({
    id: 'compose-term', lesson: 'aiassist', kicker: 'Terminal lab · Docker Compose', title: 'One command to a running API',
    brief: 'Start the bakery\'s PostgreSQL, Redis and API with Docker Compose. The API crashes on the first try: find out why from the logs, add a healthcheck, and start again.',
    window: 'zsh — ~/code/bakery', prompt: '~/code/bakery $', intro: ['Try: cat compose.yaml'],
    init: function () { return { read: false, up: false, crashed: false, logs: false, fixed: false, healthy: false, ps: false, curl: false, down: false }; },
    commands: [
      { re: /^cat compose\.yaml$/, help: 'cat compose.yaml', run: function (s) { s.read = true; return 'services:\n  db:\n    image: postgres:17\n    environment: { POSTGRES_PASSWORD: dev, POSTGRES_DB: bakery }\n' + (s.fixed ? '    healthcheck: { test: ["CMD-SHELL", "pg_isready -U postgres"], interval: 2s, retries: 10 }\n' : '') + '  redis:\n    image: redis:7\n  api:\n    build: ./apps/api\n    environment: { DATABASE_URL: "postgres://postgres:dev@db:5432/bakery" }\n    ports: ["3000:3000"]\n    depends_on:\n' + (s.fixed ? '      db: { condition: service_healthy }\n      redis: { condition: service_started }' : '      - db\n      - redis'); } },
      { re: /^docker compose up -d$/, help: 'docker compose up -d', run: function (s) {
        s.up = true;
        if (!s.fixed) { s.crashed = true; return '[+] Running 4/4\n ✔ Network bakery_default    Created\n ✔ Container bakery-db-1     Started\n ✔ Container bakery-redis-1  Started\n ✔ Container bakery-api-1    Started'; }
        s.healthy = true; return '[+] Running 4/4\n ✔ Network bakery_default    Created\n ✔ Container bakery-db-1     Healthy\n ✔ Container bakery-redis-1  Started\n ✔ Container bakery-api-1    Started';
      } },
      { re: /^docker compose ps$/, help: 'docker compose ps', run: function (s) {
        if (!s.up) return 'NAME   IMAGE   STATUS\n(no containers running)';
        s.ps = true;
        if (s.healthy) return 'NAME             IMAGE        STATUS                   PORTS\nbakery-api-1     bakery-api   Up 9 seconds             0.0.0.0:3000->3000/tcp\nbakery-db-1      postgres:17  Up 15 seconds (healthy)  5432/tcp\nbakery-redis-1   redis:7      Up 15 seconds            6379/tcp';
        return { out: 'NAME             IMAGE        STATUS                     PORTS\nbakery-api-1     bakery-api   Exited (1) 3 seconds ago\nbakery-db-1      postgres:17  Up 6 seconds               5432/tcp\nbakery-redis-1   redis:7      Up 6 seconds               6379/tcp', err: true };
      } },
      { re: /^docker compose logs api$/, help: 'docker compose logs api', run: function (s) {
        if (!s.up) return 'no such service running: api';
        s.logs = true;
        if (s.healthy) return 'api-1  | [Nest] LOG Connected to postgres://db:5432/bakery\napi-1  | [Nest] LOG Nest application successfully started on :3000';
        return { out: 'api-1  | [Nest] LOG Starting Nest application...\napi-1  | [Nest] ERROR Unable to connect to the database. connect ECONNREFUSED 172.20.0.2:5432\napi-1  | Error: connect ECONNREFUSED 172.20.0.2:5432\napi-1  | exited with code 1\n\n(db was started, but PostgreSQL was still initialising and not yet accepting connections)', err: true };
      } },
      { re: /^fix healthcheck$/, help: 'fix healthcheck   (edit compose.yaml: add a db healthcheck and depends_on condition: service_healthy)', run: function (s) { s.fixed = true; return 'EDIT compose.yaml\n   db:\n+    healthcheck: { test: ["CMD-SHELL", "pg_isready -U postgres"], interval: 2s, retries: 10 }\n   api:\n     depends_on:\n-      - db\n-      - redis\n+      db: { condition: service_healthy }\n+      redis: { condition: service_started }'; } },
      { re: /^docker compose down$/, help: 'docker compose down', run: function (s) { s.up = false; s.healthy = false; s.down = true; return '[+] Running 4/4\n ✔ Container bakery-api-1    Removed\n ✔ Container bakery-redis-1  Removed\n ✔ Container bakery-db-1     Removed\n ✔ Network bakery_default    Removed'; } },
      { re: /^curl -s localhost:3000\/health$/, help: 'curl -s localhost:3000/health', run: function (s) { if (!s.healthy) return { out: 'curl: (7) Failed to connect to localhost port 3000: Connection refused', err: true }; s.curl = true; return '{"status":"ok","db":"up","redis":"up"}'; } }
    ],
    missions: [
      { text: 'Start the stack and spot the crashed container', done: function (s) { return s.crashed && s.ps; } },
      { text: 'Read the API logs to find the cause', done: function (s) { return s.logs && s.crashed; } },
      { text: 'Add a healthcheck and restart cleanly', done: function (s) { return s.fixed && s.healthy; } },
      { text: 'Call the API\'s health endpoint', done: function (s) { return s.curl; } }
    ],
    solution: ['cat compose.yaml', 'docker compose up -d', 'docker compose ps', 'docker compose logs api', 'fix healthcheck', 'docker compose down', 'docker compose up -d', 'docker compose ps', 'curl -s localhost:3000/health'],
    panel: function (s) {
      function c(name, st, cls) { return '<span class="' + cls + '">' + name + ' · ' + st + '</span>'; }
      var running = s.up;
      return '<h5>Containers</h5><div class="files">' +
        c('db', running ? (s.healthy ? 'healthy' : 'starting') : 'stopped', running ? 'stg' : '') +
        c('redis', running ? 'up' : 'stopped', running ? 'stg' : '') +
        c('api', running ? (s.healthy ? 'up :3000' : 'exited (1)') : 'stopped', running ? (s.healthy ? 'stg' : 'bad') : '') + '</div>' +
        '<h5>compose.yaml</h5><div class="files"><span class="' + (s.fixed ? 'stg' : '') + '">' + (s.fixed ? 'db healthcheck + service_healthy' : 'depends_on: [db, redis]') + '</span></div>';
    }
  });
})();
