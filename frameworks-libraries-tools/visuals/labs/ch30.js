// Chapter 30 · labs: scaffolding the dashboard in a terminal, the Next.js staff portal in 3D, a request through a
// layered API, an offline checklist in a simulated Xcode, and two pictures
(function () {
  var C = FW3D.C, E = FWIDE.esc;

  FWPICS.push({ lesson: 'capvueng', file: 'ch27-vue-angular.jpg', title: 'One app, two frameworks',
    alt: 'A warm infographic titled "ONE APP, TWO FRAMEWORKS". A table compares Vue (green column) and Angular (terracotta column) row by row: Pages: Vue Router / Angular Router; Basket state: Pinia store / Signal service; Server data: fetch composable / HttpClient; Form: v-model + Zod / Reactive forms; Guard: beforeEnter / CanActivateFn. Beside it a phone shows a bakery pre-order screen with Sourdough Loaf, Croissant and Blueberry Muffin rows and a basket badge of 3. The banner reads "Different names, same architecture".',
    caption: 'The same pre-order app in Vue and in Angular: the pieces have different names, but the architecture (routes, one basket store, a guarded checkout and a validated form) is the same.' });

  FWPICS.push({ lesson: 'capmobile', file: 'ch27-offline-first.jpg', title: 'Offline first',
    alt: 'A cosy isometric diorama under a banner "OFFLINE FIRST". In a bakery kitchen with a "No signal" sign, a phone on the counter shows an "Opening" checklist with ticked tasks. An arrow labelled "UI reads here" joins the phone to a wooden cabinet labelled "Local database"; beside it a tray labelled "Outbox" holds three envelopes. A wooden bridge labelled "sync when online", under a dashed wifi cloud, crosses a stream to a building labelled "Orders API" with a sign "idempotent".',
    caption: 'The screen only talks to the local database. Changes wait in an outbox and sync when the phone is back online; the server keeps the operations idempotent.' });

  /* --------------------------------------------------------------- terminal: scaffold the dashboard */
  FWTERM.labs.push({
    id: 'dash-term', lesson: 'capdashboard', kicker: 'Terminal lab · Vite, Vitest and a build', title: 'From empty folder to a shippable dashboard',
    brief: 'Scaffold the dashboard, add its libraries, run the tests (one fails because a query key is missing the shop), fix it, and check the production bundle.',
    window: 'zsh — ~/code', prompt: '~/code $', intro: ['Try: npm create vite@latest bakery-dash -- --template react-ts'],
    init: function () { return { created: false, cd: false, deps: false, dev: false, tested: false, failed: false, fixed: false, green: false, built: false, chartAll: true, slim: false }; },
    commands: [
      { re: /^npm create vite@latest bakery-dash -- --template react-ts$/, help: 'npm create vite@latest bakery-dash -- --template react-ts', run: function (s) { s.created = true; return 'Scaffolding project in /Users/you/code/bakery-dash...\n\nDone. Now run:\n\n  cd bakery-dash\n  npm install\n  npm run dev'; } },
      { re: /^cd bakery-dash$/, help: 'cd bakery-dash', run: function (s) { if (!s.created) return { out: 'cd: no such file or directory: bakery-dash', err: true }; s.cd = true; return ''; } },
      { re: /^npm i @tanstack\/react-query react-router chart\.js react-chartjs-2 && npm i -D tailwindcss @tailwindcss\/vite vitest @testing-library\/react msw jsdom$/, help: 'npm i @tanstack/react-query react-router chart.js react-chartjs-2 && npm i -D tailwindcss @tailwindcss/vite vitest @testing-library/react msw jsdom', run: function (s) { if (!s.cd) return { out: 'npm error code ENOENT: no package.json here. cd into the project first.', err: true }; s.deps = true; return 'added 214 packages, and audited 215 packages in 9s\n\nadded 167 packages, and audited 382 packages in 7s\n\nfound 0 vulnerabilities'; } },
      { re: /^npm run dev$/, help: 'npm run dev', run: function (s) { if (!s.deps) return { out: 'Install the dependencies first.', err: true }; s.dev = true; return '  VITE v7.3.0  ready in 312 ms\n\n  ➜  Local:   http://localhost:5173/\n  ➜  press h + enter to show help\n\n(Dashboard renders with MSW mock data. Switching shop to Camden still shows Soho\'s numbers…)'; } },
      { re: /^npx vitest run$/, help: 'npx vitest run', run: function (s) {
        if (!s.deps) return { out: 'sh: vitest: command not found', err: true };
        s.tested = true;
        if (!s.fixed) { s.failed = true; return { out: ' ✓ src/features/sales/stats.test.ts (6 tests) 12ms\n ✓ src/features/sales/Dashboard.test.tsx > shows revenue and orders 84ms\n ✗ src/features/sales/Dashboard.test.tsx > refetches when the shop changes 1013ms\n   → expected "£41.60" to be "£12.30"\n     The query key is [\'sales\', date]: Soho and Camden share one cache entry.\n ✓ src/features/sales/Dashboard.test.tsx > shows a retry button on 500 51ms\n\n Test Files  1 failed | 1 passed (2)\n      Tests  1 failed | 8 passed (9)', err: true }; }
        s.green = true; return ' ✓ src/features/sales/stats.test.ts (6 tests) 11ms\n ✓ src/features/sales/Dashboard.test.tsx (3 tests) 162ms\n\n Test Files  2 passed (2)\n      Tests  9 passed (9)';
      } },
      { re: /^cat src\/api\/sales\.ts$/, help: 'cat src/api/sales.ts', run: function (s) { return 'export const salesKey = (shop: string, date: string) => ' + (s.fixed ? "['sales', shop, date] as const;" : "['sales', date] as const;   // ← shop missing"); } },
      { re: /^fix query key$/, help: 'fix query key   (salesKey returns [\'sales\', shop, date])', run: function (s) { s.fixed = true; return "EDIT src/api/sales.ts\n-  ['sales', date] as const\n+  ['sales', shop, date] as const"; } },
      { re: /^npm run build$/, help: 'npm run build', run: function (s) {
        if (!s.green) return { out: '(Your CI runs tests before building. Make them pass first.)', err: true };
        s.built = true;
        return 'vite v7.3.0 building for production...\n✓ 142 modules transformed.\ndist/index.html                   0.46 kB │ gzip:  0.30 kB\ndist/assets/index-B1xq.css       11.92 kB │ gzip:  3.10 kB\ndist/assets/index-Dk2f.js       ' + (s.slim ? '168.40 kB │ gzip: 54.11 kB' : '331.85 kB │ gzip: 97.62 kB\n\n(!) chart.js/auto registers every chart type, scale and plugin.') + '\n✓ built in 1.84s';
      } },
      { re: /^fix chart imports$/, help: 'fix chart imports   (register only BarController, BarElement, CategoryScale, LinearScale, Tooltip)', run: function (s) { s.slim = true; return "EDIT src/features/sales/HourlyChart.tsx\n-  import 'chart.js/auto';\n+  import { Chart, BarController, BarElement, CategoryScale, LinearScale, Tooltip } from 'chart.js';\n+  Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip);"; } }
    ],
    missions: [
      { text: 'Scaffold the project and install its libraries', done: function (s) { return s.deps; } },
      { text: 'Run the tests and read the failing one', done: function (s) { return s.failed; } },
      { text: 'Fix the query key so all tests pass', done: function (s) { return s.green; } },
      { text: 'Build for production under 60 kB of gzipped JavaScript', done: function (s) { return s.built && s.slim; } }
    ],
    solution: ['npm create vite@latest bakery-dash -- --template react-ts', 'cd bakery-dash', 'npm i @tanstack/react-query react-router chart.js react-chartjs-2 && npm i -D tailwindcss @tailwindcss/vite vitest @testing-library/react msw jsdom', 'npm run dev', 'npx vitest run', 'cat src/api/sales.ts', 'fix query key', 'npx vitest run', 'npm run build', 'fix chart imports', 'npm run build'],
    panel: function (s) {
      function sp(c, t) { return '<span class="' + c + '">' + t + '</span>'; }
      return '<h5>Project</h5><div class="files">' + (s.deps ? sp('stg', 'bakery-dash · 382 packages') : s.created ? sp('', 'bakery-dash (no deps yet)') : sp('', 'nothing yet')) + '</div>' +
        '<h5>Tests</h5><div class="files">' + (s.green ? sp('stg', '9 passed') : s.failed ? sp('bad', '1 failed: query key') : sp('', 'not run')) + '</div>' +
        '<h5>Bundle (gzip)</h5><div class="files">' + (!s.built ? sp('', 'not built') : s.slim ? sp('stg', '54 kB JS') : sp('bad', '98 kB JS')) + '</div>';
    }
  });

  /* --------------------------------------------------------------- 3D: Next.js staff portal */
  FW3D.labs.push({
    id: 'next-portal-3d', lesson: 'capnext', kicker: '3D lab · Next.js full stack', title: 'Mark an order ready, safely',
    brief: 'Follow a staff member\'s click through middleware, a server component and a server action to the database and back. Then an attacker posts to the action directly, and you see which check stops them.',
    stats: ['Request', 'Now at', 'Result'],
    stations: [
      { id: 'browser', name: 'Staff browser', sub: 'Soho shop tablet', color: C.lake, model: 'laptop', x: -13, z: 0 },
      { id: 'mw', name: 'middleware.ts', sub: 'signed in?', color: C.mustard, model: 'gate', x: -6, z: -5 },
      { id: 'page', name: 'orders/page.tsx', sub: 'server component', color: C.teal, model: 'monitor', x: 0, z: -7 },
      { id: 'action', name: 'markReady()', sub: '"use server"', color: C.plum, model: 'gears', x: 0, z: 3 },
      { id: 'dal', name: 'data layer', sub: 'authorize + Zod', color: C.persimmon, model: 'lock', x: 6, z: 0 },
      { id: 'db', name: 'PostgreSQL', sub: 'via Prisma', color: C.moss, model: 'drum', x: 12, z: 0 },
      { id: 'attacker', name: 'Attacker', sub: 'curl POST', color: C.persimmon, model: 'terminal', x: -8, z: 8 }
    ],
    tracks: [['browser', 'mw'], ['mw', 'page'], ['browser', 'action'], ['page', 'dal'], ['action', 'dal'], ['dal', 'db'], ['attacker', 'action']],
    code: [
      { f: 'app/orders/actions.ts' },
      { id: 'l1', t: 'const session = await auth(); if (!session?.user) return { error: "Please sign in" };' },
      { id: 'l2', t: 'const { id } = MarkReady.parse({ id: formData.get("id") });' },
      { id: 'l3', t: 'if (order.shopId !== session.user.shopId) return { error: "Order not found" };' },
      { id: 'l4', t: 'await db.order.update({ where: { id }, data: { status: "READY" } }); revalidatePath("/orders");' },
      { id: 'l5', t: '// action without checks: await db.order.update({ where: { id: Number(formData.get("id")) }, ... })' }
    ],
    scenarios: [
      { key: 'ok', label: 'Staff marks ready', tone: 'ok', item: 'order #981', steps: [
        { at: 'browser', pk: 'req', tag: 'GET /orders', result: '…', title: 'Open the orders page', text: 'The tablet requests /orders with its session cookie.' },
        { at: 'mw', pk: 'req', tag: 'session ✓', result: 'allowed', title: 'Middleware', text: 'Signed in, so no redirect to /sign-in. Middleware only redirects; it is not the last line of defence.' },
        { at: 'page', pk: 'res', tag: 'render', result: '12 orders', title: 'Server component renders', text: 'It calls listTodaysOrders() in the data layer, which checks the session and returns Soho\'s orders only. HTML streams to the browser.' },
        { at: 'action', pk: 'req', tag: 'POST action', result: '…', title: 'Click "Ready"', text: 'The form posts to the markReady server action with id 981.' },
        { at: 'dal', pk: 'req', tag: 'checks', result: 'ok', title: 'Authenticate, authorise, validate', text: 'Session ✓, role staff ✓, Zod id ✓, order 981 belongs to Soho ✓.', lines: ['l1', 'l2', 'l3'] },
        { at: 'db', pk: 'res', tag: 'READY', result: 'updated', title: 'Write and revalidate', text: 'Prisma updates the row; revalidatePath("/orders") marks the page stale, and the response carries the fresh list.', lines: ['l4'] },
        { at: 'browser', pk: 'res', tag: '#981 ready', result: 'done', title: 'The table updates', text: 'No client fetch code was written: the action\'s response refreshed the server component.' }
      ] },
      { key: 'attack', label: 'Direct POST, no checks', tone: 'bad', item: 'order #1200', bad: ['l5'], steps: [
        { at: 'attacker', pk: 'req', tag: 'POST id=1200', result: '…', title: 'Someone posts to the action', text: 'An ex-employee copies the action request from DevTools and replays it with curl for a Camden order, with an old cookie.' },
        { at: 'action', pk: 'stuck', tag: 'no checks', result: 'Camden order changed!', title: 'The action trusted its input',
          text: 'In this version the action only did db.order.update with the posted id. Middleware didn\'t help: the hidden button and the matcher are not security.', lines: ['l5'],
          pop: { kind: 'red', t: 'Flow broken: a server action without authorisation', p: 'Server actions are public POST endpoints. Every one must check the session, the role and ownership, and validate input, before writing.', fix: 'guarded', fixStep: 0 } }
      ] },
      { key: 'guarded', label: 'Checks inside the action', tone: 'ok', item: 'order #1200', steps: [
        { at: 'attacker', pk: 'req', tag: 'POST id=1200', result: '…', title: 'The same replayed request', text: 'Old cookie, Camden order id.' },
        { at: 'dal', pk: 'res', tag: 'rejected', result: '"Please sign in"', title: 'Stopped in the action', text: 'The session expired, so auth() returns nothing. Even with a valid Soho session, the shop check would answer "Order not found".', lines: ['l1', 'l3'] },
        { at: 'db', pk: 'res', tag: 'untouched', result: 'safe', title: 'The database is untouched', text: 'Tests cover signed out, wrong role, wrong shop and success.' }
      ] }
    ]
  });

  /* --------------------------------------------------------------- workflow: layered API */
  FWFLOW.labs.push({
    id: 'layered-api-flow', lesson: 'capapi', kicker: 'Workflow · NestJS layers', title: 'POST /orders through every layer',
    brief: 'Follow a create-order request through guard, validation, controller, service and repository, then see an invalid pickup time come back as a clean 422.',
    w: 940, h: 340,
    nodes: [
      { id: 'client', x: 20, y: 135, w: 150, h: 64, label: 'Mobile app', sub: 'generated client', color: '#3f7fb3' },
      { id: 'guard', x: 200, y: 40, w: 160, h: 64, label: 'JwtAuthGuard', sub: 'who is calling?', color: '#d99a12' },
      { id: 'pipe', x: 200, y: 230, w: 160, h: 64, label: 'ValidationPipe', sub: 'CreateOrderDto', color: '#7a4a8c' },
      { id: 'ctrl', x: 390, y: 135, w: 170, h: 64, label: 'OrdersController', sub: 'thin: HTTP only', color: '#17807a' },
      { id: 'svc', x: 590, y: 40, w: 160, h: 64, label: 'OrdersService', sub: 'pickup, pricing rules', color: '#c8372d' },
      { id: 'repo', x: 780, y: 40, w: 150, h: 64, label: 'OrdersRepository', sub: 'Prisma', color: '#5f8a2e' },
      { id: 'filter', x: 590, y: 230, w: 200, h: 64, label: 'DomainErrorFilter', sub: 'error → problem+json', color: '#b06a2c', shape: 'pill' }
    ],
    edges: [{ from: 'client', to: 'guard' }, { from: 'guard', to: 'pipe' }, { from: 'pipe', to: 'ctrl' }, { from: 'ctrl', to: 'svc' }, { from: 'svc', to: 'repo' }, { from: 'svc', to: 'filter' }, { from: 'filter', to: 'client' }],
    steps: [
      { title: 'The request', text: 'POST /orders with a bearer token and { items: [{ sku: "croissant", qty: 12 }], pickup: "Sat 10:30" }.', on: ['client'] },
      { title: 'Guard', text: 'JwtAuthGuard verifies the token and attaches the user. No token: 401 before any of your code runs.', on: ['client', 'guard'], go: [['client', 'guard']] },
      { title: 'Validation pipe', text: 'The body is turned into a CreateOrderDto and checked: items is a non-empty array, qty an integer from 1 to 50. Shape problems stop here with 400.', on: ['guard', 'pipe'], go: [['guard', 'pipe']] },
      { title: 'Controller', text: 'OrdersController.create(dto, user) just calls the service. No business logic here.', on: ['pipe', 'ctrl'], go: [['pipe', 'ctrl']] },
      { title: 'Service', text: 'OrdersService applies the dozen discount and checks the pickup rule with an injected clock.', on: ['ctrl', 'svc'], go: [['ctrl', 'svc']] },
      { title: 'Repository', text: 'OrdersRepository inserts the order and lines in one transaction and returns a plain Order. The controller answers 201 with an OrderResponseDto.', on: ['svc', 'repo'], go: [['svc', 'repo']] },
      { title: 'A pickup that is too soon', text: 'Another order asks for pickup in 30 minutes. The service throws PickupTooSoon, a domain error with no idea about HTTP. The filter maps it to 422 { title: "Validation failed", errors: { pickup: "Please allow at least 2 hours" } }. Unknown errors become a logged 500 with no details.', on: ['svc', 'filter', 'client'], go: [['svc', 'filter'], ['filter', 'client']], bad: ['svc'] }
    ]
  });

  /* --------------------------------------------------------------- IDE: offline checklist in Xcode */
  var PRESET = ['Ovens on', 'Check fridge', 'Check fridge'];
  var ST_STATE = '@State private var tasks: [TaskItem] = []';
  var ST_QUERY = '@Query private var tasks: [TaskItem]';
  var ST_LET = 'let tasks: [TaskItem] = []';
  var ADD_APPEND = 'tasks.append(TaskItem(title: next))';
  var ADD_INSERT = 'context.insert(TaskItem(title: next))';
  FWIDE.labs.push({
    id: 'xcode-checklist', lesson: 'capmobile', kicker: 'Simulated Xcode · SwiftUI and SwiftData', title: 'A checklist that survives a relaunch',
    brief: 'The opening checklist keeps tasks in memory, so a relaunch wipes them, and two tasks with the same title get mixed up. Store tasks with SwiftData and give rows a stable identity.',
    ide: 'xcode', project: 'Checklist', device: 'iPhone 16',
    files: [
      { name: 'ChecklistView.swift', code: [
        'import SwiftUI',
        'import SwiftData',
        '',
        'struct ChecklistView: View {',
        '    {{store}}',
        '    @Environment(\\.modelContext) private var context',
        '    private var next: String { tasks.isEmpty ? "Ovens on" : "Check fridge" }',
        '',
        '    var body: some View {',
        '        NavigationStack {',
        '            List {',
        '                {{rows}} { task in',
        '                    Toggle(task.title, isOn: Bindable(task).done)',
        '                }',
        '            }',
        '            .navigationTitle("Opening")',
        '            .toolbar {',
        '                Button("Add") { {{add}} }',
        '            }',
        '        }',
        '    }',
        '}'].join('\n') },
      { name: 'TaskItem.swift', code: [
        '@Model',
        'final class TaskItem {',
        '    var title: String',
        '    var done = false',
        '    init(title: String) { self.title = title }',
        '}',
        '',
        '// @Model classes are Identifiable: each has a stable, unique id.'].join('\n') },
      { name: 'ChecklistApp.swift' }, { name: 'Assets.xcassets' }
    ],
    slots: {
      store: { options: [ST_STATE, ST_QUERY, ST_LET], value: ST_STATE },
      add: { options: [ADD_APPEND, ADD_INSERT], value: ADD_APPEND },
      rows: { options: ['ForEach(tasks, id: \\.title)', 'ForEach(tasks)'], value: 'ForEach(tasks, id: \\.title)' }
    },
    init: function () { return { mem: [], db: [], lostSeen: false, keptSeen: false, hiddenSeen: false, dupSeen: false, dupFixed: false }; },
    build: function (s) {
      if (s.v.add === ADD_APPEND && s.v.store === ST_LET) return [{ line: 18, msg: 'Cannot use mutating member on immutable value: \'tasks\' is a \'let\' constant' }];
      if (s.v.add === ADD_APPEND && s.v.store === ST_QUERY) return [{ line: 18, msg: 'Cannot use mutating member on immutable value: \'tasks\' is a get-only property' }];
      return [];
    },
    onChange: function (s) { s.mem = []; },
    onRun: function (s) { s.mem = []; },
    tap: function (s, a) {
      var query = s.v.store === ST_QUERY;
      var list = query ? s.db : s.mem;
      if (a === 'add') {
        var title = PRESET[list.length % 3];
        if (s.v.add === ADD_APPEND) s.mem.push({ title: title, done: false });
        else { s.db.push({ title: title, done: false }); if (!query) s.hiddenSeen = true; }
        return;
      }
      if (a === 'relaunch') {
        if (!query && s.mem.length) s.lostSeen = true;
        if (query && s.db.length) s.keptSeen = true;
        s.mem = [];
        return;
      }
      if (a.indexOf('t') === 0 && a !== 'relaunch') {
        var i = +a.slice(1); if (!(i >= 0) || !list[i]) return;
        var target = i;
        if (s.v.rows.indexOf('title') > 0) {
          for (var k = 0; k < list.length; k++) if (list[k].title === list[i].title) { target = k; break; }
          if (target !== i) s.dupSeen = true;
        } else {
          var dup = list.some(function (t, k) { return k !== i && t.title === list[i].title; });
          if (dup && query) s.dupFixed = true;
        }
        list[target].done = !list[target].done;
      }
    },
    screen: function (s) {
      if (!s.running) return '<div class="ph-status"></div><div class="ph-nav">Opening</div><div class="ph-body"><span class="ph-muted" style="text-align:center">Press ▶ to run on the iPhone 16 simulator.</span></div>';
      var list = s.v.store === ST_QUERY ? s.db : s.mem;
      var rows = list.length ? '<div class="ph-list">' + list.map(function (t, i) {
        return '<div class="ph-row" data-tap="t' + i + '"><span>' + E(t.title) + '</span><span class="ph-toggle' + (t.done ? ' on' : '') + '"></span></div>';
      }).join('') + '</div>' : '<span class="ph-muted" style="text-align:center;padding:24px 0">No tasks yet. Tap Add.</span>';
      return '<div class="ph-status"></div><div class="ph-nav">Opening <button class="ph-btn text" style="float:right;width:auto;padding:0 6px" data-tap="add">Add</button></div><div class="ph-body">' + rows +
        '<button class="ph-btn alt" data-tap="relaunch" style="margin-top:10px;font-size:11px">⟳ Simulator: quit and relaunch the app</button></div>';
    },
    log: function (s) {
      if (!s.running) return [];
      var out = [];
      if (s.v.store !== ST_QUERY && s.db.length) out.push('SwiftData: ' + s.db.length + ' TaskItem saved, but this view reads its @State array, not the store');
      if (s.v.rows.indexOf('title') > 0) {
        var list = s.v.store === ST_QUERY ? s.db : s.mem, seen = {};
        list.forEach(function (t) { if (seen[t.title]) out.push('ForEach<Array<TaskItem>, String, Toggle>: the ID ' + t.title + ' occurs multiple times within the collection, so rows will behave unpredictably'); seen[t.title] = 1; });
      }
      return out;
    },
    missions: [
      { text: 'Add tasks, relaunch the app, and watch them disappear', done: function (s) { return s.lostSeen; } },
      { text: 'Store tasks with SwiftData so they survive a relaunch', done: function (s) { return s.keptSeen; } },
      { text: 'With two "Check fridge" tasks, tick the second one and only that one', done: function (s) { return s.dupFixed; } }
    ],
    solution: [{ run: true }, { tap: 'add' }, { tap: 'add' }, { tap: 'relaunch' }, { set: { store: ST_QUERY } }, { set: { add: ADD_INSERT } }, { run: true }, { tap: 'add' }, { tap: 'add' }, { tap: 'add' }, { tap: 'relaunch' }, { tap: 't2' }, { set: { rows: 'ForEach(tasks)' } }, { run: true }, { tap: 't2' }]
  });
})();
