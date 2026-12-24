// Chapter 29 · widgets: a milestone board for each capstone, with its architecture strip and "done when" checks
(function () {
  function add(lesson, name, title, after, fn) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title }); VIS.widgets[name] = fn; }
  function box(host, html) { var w = document.createElement('div'); w.className = 'fw-w'; w.innerHTML = html; host.appendChild(w); return w; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var COLS = ['#d9622b', '#17807a', '#c0517a', '#d99a12', '#3f7fb3', '#5f8a2e', '#7a4a8c'];

  function board(cfg) {
    return function (host) {
      var w = box(host,
        '<div class="be-h">Architecture</div><div class="cb-arch" style="display:flex;flex-wrap:wrap;gap:6px;align-items:stretch;margin-bottom:12px"></div>' +
        '<div class="be-h">Milestones <span class="cb-pct muted"></span></div><div style="background:#eadcc4;border-radius:7px;height:10px;margin:4px 0 10px"><div class="cb-bar" style="height:10px;border-radius:7px;background:#17807a;width:0"></div></div>' +
        '<div class="cb-list" style="display:grid;gap:6px"></div>');
      w.querySelector('.cb-arch').innerHTML = cfg.arch.map(function (a, i) {
        return '<div style="display:flex;align-items:center;gap:6px;flex:1 1 130px">' + (i ? '<span style="color:#a8957a">→</span>' : '') + '<div style="flex:1;border-radius:10px;padding:8px 10px;background:#f6ecdc;border-top:5px solid ' + COLS[i % COLS.length] + '"><b style="font-size:13px">' + esc(a[0]) + '</b><div class="muted" style="font-size:12px">' + esc(a[1]) + '</div></div></div>';
      }).join('');
      var done = {}, open = 0;
      function draw() {
        var n = cfg.steps.filter(function (s, i) { return done[i]; }).length;
        w.querySelector('.cb-pct').textContent = '· ' + n + ' of ' + cfg.steps.length;
        w.querySelector('.cb-bar').style.width = Math.round(100 * n / cfg.steps.length) + '%';
        w.querySelector('.cb-list').innerHTML = cfg.steps.map(function (s, i) {
          var o = i === open;
          return '<div style="border-radius:10px;background:' + (done[i] ? '#dcefe3' : '#f6ecdc') + ';padding:8px 12px">' +
            '<div style="display:flex;gap:10px;align-items:center"><button type="button" class="be-chip' + (done[i] ? ' on' : '') + '" data-done="' + i + '" style="min-width:34px">' + (done[i] ? '✓' : i + 1) + '</button>' +
            '<b data-open="' + i + '" style="cursor:pointer;flex:1">' + esc(s[0]) + '</b><span class="muted" data-open="' + i + '" style="cursor:pointer">' + (o ? '▾' : '▸') + '</span></div>' +
            (o ? '<div style="margin:6px 0 0 44px;font-size:13.5px"><div><code>' + esc(s[1]) + '</code></div><div style="margin-top:4px"><b>Done when:</b> ' + esc(s[2]) + '</div></div>' : '') + '</div>';
        }).join('') + (n === cfg.steps.length ? '<p style="margin:6px 0 0"><b>All milestones done.</b> ' + esc(cfg.finish) + '</p>' : '');
      }
      w.querySelector('.cb-list').addEventListener('click', function (e) {
        var d = e.target.closest('[data-done]'), o = e.target.closest('[data-open]');
        if (d) { var i = +d.getAttribute('data-done'); done[i] = !done[i]; draw(); }
        else if (o) { var j = +o.getAttribute('data-open'); open = open === j ? -1 : j; draw(); }
      });
      draw();
    };
  }

  add('capdashboard', 'fw-cap-dash', 'Dashboard build board', 'How it works', board({
    arch: [['Vite + React + TS', 'dev server, build'], ['API module', 'typed fetch + query keys'], ['TanStack Query', 'cache, refetch'], ['Components', 'Kpi, Chart, Filters'], ['Tests', 'Vitest + MSW']],
    steps: [
      ['Scaffold and tooling', 'npm create vite@latest bakery-dash -- --template react-ts', 'dev server runs; ESLint, Prettier and Tailwind are set up; CI runs lint and types.'],
      ['Typed API and mocks', 'src/api/sales.ts · src/mocks/handlers.ts', 'fetchSales is typed; MSW serves realistic sales in dev and tests.'],
      ['Data hook and states', 'useSales(shop, date) with useQuery', 'skeleton, error with Retry, empty day and "Updating…" all render.'],
      ['Filters in the URL', 'useSearchParams', 'refreshing the page or sharing the link keeps shop and category.'],
      ['KPIs and chart', 'stats.ts: sum, byHour, topProducts', 'pure functions are unit tested; the chart registers only what it uses.'],
      ['Component tests', 'Dashboard.test.tsx', 'tests for normal data, a shop switch, an empty day and a 500.'],
      ['Ship', 'npm run build · size check', 'main chunk under budget; deployed preview works on a tablet.']
    ],
    finish: 'Ask a friend to break it: slow network, offline, a huge day.'
  }));

  add('capvueng', 'fw-cap-vueng', 'Pre-order app build board', 'How it works', board({
    arch: [['Router', 'menu, product, basket, checkout'], ['Basket store', 'Pinia or signal service'], ['API layer', 'fetch or HttpClient'], ['Checkout form', 'v-model + Zod or typed FormGroup'], ['Tests', 'unit + one e2e']],
    steps: [
      ['Scaffold', 'npm create vue@latest  ·  ng new bakery', 'the app runs with routing and TypeScript.'],
      ['Routes and lazy pages', 'routes with lazy components', 'four pages load; product/:id reads its param.'],
      ['Menu data', 'useMenu() composable · MenuService', 'loading and error states; data typed.'],
      ['Basket store', 'useBasket() · BasketStore', 'count and total are computed; header badge, basket page and guard share it.'],
      ['Checkout guard', 'beforeEnter · CanActivateFn', 'an empty basket redirects to /basket.'],
      ['Validated form', 'pickupError() shared rule', 'errors show after blur; the server re-checks.'],
      ['Tests', 'Vitest/VTU · TestBed · Playwright', 'store and form tests pass; one end-to-end pre-order works.']
    ],
    finish: 'Write half a page on how the other framework would differ.'
  }));

  add('capnext', 'fw-cap-next', 'Staff portal build board', 'How it works', board({
    arch: [['middleware.ts', 'redirect signed-out'], ['Server components', 'read via data layer'], ['Server actions', 'auth, Zod, write'], ['Data layer', 'authorize() + Prisma'], ['PostgreSQL', 'migrations, seed']],
    steps: [
      ['Scaffold', 'npx create-next-app@latest staff-portal', 'App Router, TypeScript, Tailwind and ESLint run.'],
      ['Database', 'prisma init · migrate dev · seed', 'orders and staff tables with seed data for two shops.'],
      ['Auth', 'Auth.js · AUTH_SECRET', 'sign in works; the session has role and shopId.'],
      ['Data layer', 'lib/dal.ts with server-only', 'every read calls authorize(); importing it in a client component fails the build.'],
      ['Orders pages', 'app/orders/page.tsx', 'staff see only their shop\'s orders.'],
      ['Server actions', 'markReady, createWalkIn, changePrice', 'each authenticates, authorises, validates and revalidates.'],
      ['Security tests', 'unit tests + Playwright', 'signed out, wrong role, wrong shop and success are all covered.']
    ],
    finish: 'Try to break your own actions with curl before anyone else does.'
  }));

  add('capapi', 'fw-cap-api', 'Orders API build board', 'How it works', board({
    arch: [['Guard / auth', 'JWT, roles'], ['Validation', 'DTO or Pydantic'], ['Controller', 'HTTP only'], ['Service', 'rules, domain errors'], ['Repository', 'ORM, transactions'], ['Error mapper', 'problem+json']],
    steps: [
      ['Scaffold', 'nest new orders-api  ·  uv init + fastapi', 'the server starts; /docs shows the OpenAPI page.'],
      ['Config and database', 'ConfigModule / pydantic-settings · Compose', 'env vars validated at startup; PostgreSQL runs locally.'],
      ['Menu endpoint', 'GET /menu', 'returns typed products from the repository.'],
      ['Create order', 'POST /orders', 'DTO validation, dozen discount and pickup rule in the service.'],
      ['Errors', 'DomainErrorFilter · exception_handler', '404, 409 and 422 as problem+json; 500 never leaks details.'],
      ['Auth and roles', 'JwtAuthGuard · Depends(current_user)', 'only staff can change status.'],
      ['Tests and contract', 'unit + integration + e2e · openapi.json', 'service tests use fakes; CI fails on breaking API changes.']
    ],
    finish: 'Generate a client from openapi.json and use it from one of the front ends.'
  }));

  add('capmobile', 'fw-cap-mobile', 'Checklist app build board', 'How it works', board({
    arch: [['UI', 'SwiftUI or Compose'], ['Local DB', 'SwiftData / Room / SQLDelight'], ['Outbox', 'pending operations'], ['Sync engine', 'push, pull, merge'], ['Orders API', 'idempotent ops']],
    steps: [
      ['Pick a track', 'SwiftUI · Compose · KMP', 'the reason is written down (team skills, shared logic).'],
      ['Screens', 'checklists, tasks, add/edit', 'the UI works with fake data in previews.'],
      ['Local storage', '@Model / @Entity / .sq', 'tasks survive a relaunch; the UI observes the database.'],
      ['Outbox', 'every write records an operation', 'killing the app mid-change loses nothing.'],
      ['Sync and merge', 'SyncEngine + mergeTasks()', 'push, pull and conflict rule are unit tested.'],
      ['Background', 'BGAppRefreshTask · WorkManager', 'sync runs when the network returns, off the main thread.'],
      ['Release', 'TestFlight · Play internal track', 'two shops test the app for a week.']
    ],
    finish: 'Test in airplane mode on two phones at once.'
  }));
})();
