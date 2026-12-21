// Chapter 16 · widgets: an HTTP request composer, a startup/shutdown timeline, a live route table (runs the
// Express look-alike), a router translator, a controller validator, loan rules, an N+1 counter, a middleware
// order bench, an error mapper and a project-layout explorer
(function () {
  function add(lesson, name, title, after, fn) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title }); VIS.widgets[name] = fn; }
  function box(host, html) { var w = document.createElement('div'); w.className = 'fw-w'; w.innerHTML = html; host.appendChild(w); return w; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function kit() { return window.FWKIT; }
  function pill(cls, t) { return '<span class="pill ' + cls + '">' + esc(t) + '</span>'; }

  // ---- 16.1 request composer: raw request, stages, raw response
  add('reqlifecycle', 'fw-http-composer', 'Compose a request and watch every stage handle it', 'How it works', function (host) {
    var w = box(host, '<div class="row"><select class="be-m"><option>GET</option><option selected>POST</option><option>DELETE</option></select><input type="text" class="be-p" value="/api/orders?notify=true" size="26"><label><input type="checkbox" class="be-auth" checked> Authorization header</label><label><input type="checkbox" class="be-json" checked> valid JSON body</label></div>' +
      '<div class="be-cols"><div><div class="be-h">→ raw request</div><pre class="be-raw be-req"></pre></div><div><div class="be-h">← raw response</div><pre class="be-raw be-res"></pre></div></div><ol class="be-stages"></ol>' +
      '<p class="muted">The server here is the course\'s Express look-alike, running in your browser: requestId → logger → express.json() → requireAuth → router → controller → service → repository → error handler.</p>');
    var orders = [{ id: 1, total: 48 }];
    function build(trace) {
      var express = kit().express, app = express(), n = 0;
      app.use(function (req, res, next) { req.id = '7f3' + (++n); res.set('X-Request-Id', req.id); trace.push(['Middleware', 'requestId → ' + req.id]); next(); });
      app.use(function (req, res, next) { trace.push(['Middleware', 'log "' + req.method + ' ' + req.path + '"']); next(); });
      app.use(function (req, res, next) { express.json()(req, res, function (e) { trace.push(['Middleware', e ? 'express.json(): body is not JSON → next(err)' : 'express.json(): req.body = ' + JSON.stringify(req.body)]); next(e); }); });
      app.use('/api', function (req, res, next) { if (!req.get('authorization')) { trace.push(['Middleware', 'requireAuth: no token → 401, stop']); return res.status(401).json({ error: 'Unauthorized' }); } req.user = { id: 42 }; trace.push(['Middleware', 'requireAuth: req.user = { id: 42 }']); next(); });
      var r = express.Router();
      r.post('/', function (req, res) {
        trace.push(['Router', 'POST /api/orders → ordersController.create']);
        var b = req.body || {};
        if (typeof b.productId !== 'string') { trace.push(['Controller', 'validation failed → 400']); return res.status(400).json({ errors: { productId: 'Required' } }); }
        trace.push(['Controller', 'valid input → orderService.place(42, …)']);
        trace.push(['Service', 'rule: 2 × €48 = €96, stock ok']);
        var o = { id: 980 + orders.length, status: 'pending', total: 96 }; orders.push(o);
        trace.push(['Data access', 'INSERT INTO orders … → id ' + o.id]);
        res.status(201).set('Location', '/api/orders/' + o.id).json(o);
      });
      r.get('/', function (req, res) { trace.push(['Router', 'GET /api/orders → ordersController.list']); trace.push(['Data access', 'SELECT * FROM orders WHERE user_id = 42']); res.json(orders); });
      app.use('/api/orders', r);
      app.use(function (err, req, res, next) { trace.push(['Error handler', 'mapped ' + (err.status || 500) + ' → JSON']); res.status(err.status || 500).json({ error: err.status === 400 ? 'Body is not valid JSON' : 'Something went wrong' }); });
      return app;
    }
    function run() {
      var m = w.querySelector('.be-m').value, p = w.querySelector('.be-p').value || '/', auth = w.querySelector('.be-auth').checked, good = w.querySelector('.be-json').checked;
      var headers = { Host: 'shop.example.com' }; if (auth) headers.Authorization = 'Bearer eyJhbGciOi…';
      var body; if (m === 'POST') { body = good ? '{"productId":"oak-bowl","quantity":2}' : '{"productId": oak-bowl'; headers['Content-Type'] = 'application/json'; headers['Content-Length'] = String(body.length); }
      w.querySelector('.be-req').textContent = m + ' ' + p + ' HTTP/1.1\n' + Object.keys(headers).map(function (k) { return k + ': ' + headers[k]; }).join('\n') + '\n\n' + (body || '');
      var trace = [['Network + parse', m + ' ' + p.split('?')[0] + (p.indexOf('?') > 0 ? '  query ' + p.split('?')[1] : '')]];
      kit().inject(build(trace), m, p, { headers: headers, body: body }).then(function (r) {
        if (!trace.some(function (t) { return t[0] === 'Router'; }) && r.status === 404) trace.push(['Router', 'no route matched → 404']);
        var st = { 200: 'OK', 201: 'Created', 400: 'Bad Request', 401: 'Unauthorized', 404: 'Not Found', 500: 'Internal Server Error' }[r.status] || '';
        w.querySelector('.be-res').textContent = 'HTTP/1.1 ' + r.status + ' ' + st + '\n' + Object.keys(r.headers).map(function (k) { return k.replace(/(^|-)\w/g, function (c) { return c.toUpperCase(); }) + ': ' + r.headers[k]; }).join('\n') + '\n\n' + r.text;
        w.querySelector('.be-stages').innerHTML = trace.map(function (t) { return '<li><b>' + esc(t[0]) + '</b> ' + esc(t[1]) + '</li>'; }).join('');
      });
    }
    w.querySelectorAll('select,input').forEach(function (x) { x.addEventListener('change', run); x.addEventListener('keyup', run); }); run();
  });

  // ---- 16.2 startup and shutdown timeline
  add('serverstart', 'fw-boot-timeline', 'Boot and stop a server: what happens, in what order', 'How it works', function (host) {
    var w = box(host, '<div class="row"><label><input type="checkbox" class="be-db" checked> DATABASE_URL set</label><label><input type="checkbox" class="be-port"> port 3000 already in use</label><label><input type="checkbox" class="be-sig" checked> SIGTERM handler</label><button type="button" class="primary be-go">Start, serve, deploy again</button></div><ol class="be-tl"></ol>');
    function go() {
      var db = w.querySelector('.be-db').checked, busy = w.querySelector('.be-port').checked, sig = w.querySelector('.be-sig').checked, L = [];
      L.push(['ok', '0 ms', 'node server.js: load .env and process.env']);
      if (!db) { L.push(['no', '2 ms', 'loadConfig(): Error: Missing env: DATABASE_URL. Process exits with code 1 (fail fast, nothing half-started).']); return show(L); }
      L.push(['ok', '3 ms', 'config validated: port 3000, log level info']);
      L.push(['ok', '40 ms', 'create logger, database pool (10 connections), Redis client']);
      L.push(['ok', '55 ms', 'buildApp(): middleware, routers, 404, error handler']);
      if (busy) { L.push(['no', '56 ms', 'listen EADDRINUSE: address already in use :::3000. Stop the other process or set PORT=3001.']); return show(L); }
      L.push(['ok', '56 ms', 'listening on 0.0.0.0:3000; /health → 200, /ready → 200 (DB answers)']);
      L.push(['ok', '+2 min', 'serving requests… 3 requests in flight when the next deploy starts']);
      L.push(['meh', '+2 min', 'platform sends SIGTERM (grace period 30 s)']);
      if (sig) {
        L.push(['ok', '+0 ms', 'handler: /ready → 503, load balancer stops sending new requests']);
        L.push(['ok', '+5 ms', 'server.close(): no new connections, waiting for 3 in-flight requests']);
        L.push(['ok', '+180 ms', 'last response sent; db.end(), redis.quit()']);
        L.push(['ok', '+185 ms', 'process.exit(0). Users saw no errors.']);
      } else {
        L.push(['no', '+30 s', 'no handler: the process ignores the signal until SIGKILL']);
        L.push(['no', '+30 s', '3 requests cut off mid-response → 502 Bad Gateway for those users']);
      }
      show(L);
    }
    function show(L) { w.querySelector('.be-tl').innerHTML = L.map(function (l) { return '<li>' + pill(l[0], l[1]) + ' ' + esc(l[2]) + '</li>'; }).join(''); }
    w.querySelector('.be-go').addEventListener('click', go); w.querySelectorAll('input').forEach(function (x) { x.addEventListener('change', go); }); go();
  });

  // ---- 16.3 live route table (Express look-alike) with order vs specificity
  add('routers', 'fw-route-table', 'Your route table, live: register routes and send requests', 'How it works', function (host) {
    var w = box(host, '<div class="be-cols"><div><div class="be-h">Routes, in registration order</div><textarea class="be-routes" rows="8" spellcheck="false">GET    /api/users\nGET    /api/users/:id\nGET    /api/users/me\nPATCH  /api/users/:id\nGET    /api/users/:id/orders/:orderId\nGET    /files/*</textarea></div><div><div class="be-h">Send a request</div><div class="row"><select class="be-m"><option>GET</option><option>POST</option><option>PATCH</option><option>DELETE</option></select><input type="text" class="be-u" value="/api/users/me" size="22"></div><div class="row"><button type="button" data-u="/api/users/me">/api/users/me</button><button type="button" data-u="/api/users/42">/api/users/42</button><button type="button" data-u="/api/users/7/orders/981">…/7/orders/981</button><button type="button" data-u="/files/img/oak.png">/files/img/oak.png</button><button type="button" data-u="/nope">/nope</button></div><div class="be-out"></div></div></div><p class="muted">Each line becomes <code>app.get(path, handler)</code> on the in-browser Express look-alike, which tries routes in order like real Express. Move <code>/api/users/me</code> above <code>/:id</code> and try again.</p>');
    function run() {
      var express = kit().express, app = express(), lines = w.querySelector('.be-routes').value.split('\n'), bad = [];
      lines.forEach(function (ln, i) {
        var m = ln.trim().split(/\s+/); if (!m[0]) return;
        var meth = m[0].toLowerCase(), path = m[1];
        if (['get', 'post', 'put', 'patch', 'delete'].indexOf(meth) < 0 || !path || path[0] !== '/') { bad.push(i + 1); return; }
        app[meth](path, function (req, res) { res.json({ line: i + 1, route: m[0] + ' ' + path, params: req.params }); });
      });
      var meth2 = w.querySelector('.be-m').value, url = w.querySelector('.be-u').value || '/';
      kit().inject(app, meth2, url).then(function (r) {
        var out = w.querySelector('.be-out'), html = '';
        if (r.status === 200) {
          html = '<p>' + pill('ok', '200') + ' matched line <b>' + r.body.line + '</b>: <code>' + esc(r.body.route) + '</code></p><p>req.params = <code>' + esc(JSON.stringify(r.body.params)) + '</code></p>';
          if (/:id/.test(r.body.route) && /\/me$/.test(url)) html += '<p class="fw-err">"me" was captured as an id. Express used the first route that fits.</p>';
        } else {
          html = '<p>' + pill('no', '404') + ' <code>' + esc(r.text) + '</code></p><p class="muted">No line matched this method and path. Many frameworks (Fastify, Django, Spring) answer 405 Method Not Allowed when the path exists for another method; Express answers 404 unless you add that yourself.</p>';
        }
        if (bad.length) html += '<p class="fw-err">Ignored line(s) ' + bad.join(', ') + ': write "METHOD /path".</p>';
        out.innerHTML = html;
      });
    }
    w.querySelectorAll('[data-u]').forEach(function (b) { b.addEventListener('click', function () { w.querySelector('.be-u').value = b.getAttribute('data-u'); w.querySelector('.be-m').value = 'GET'; run(); }); });
    w.querySelectorAll('textarea,input,select').forEach(function (x) { x.addEventListener('input', run); x.addEventListener('change', run); }); run();
  });

  // ---- 16.4 router translator
  var FWS = [
    ['Express', 'server', 'JavaScript', "router.get('/orders/:id', (req, res) => res.json(svc.get(req.params.id)));", 'express.Router(), mounted with app.use(\'/api\', router)'],
    ['Fastify', 'server', 'JavaScript', "fastify.get('/orders/:id', async (request) => svc.get(request.params.id));", 'radix tree (find-my-way); plugins with prefixes'],
    ['Hono', 'server', 'JavaScript', "app.get('/orders/:id', (c) => c.json(svc.get(c.req.param('id'))));", 'runs on Node, Bun, Deno and edge runtimes'],
    ['NestJS', 'server', 'TypeScript', "@Controller('orders') class OrdersController {\n  @Get(':id') get(@Param('id') id: string) { return this.svc.get(id); }\n}", 'decorators register routes into Express or Fastify underneath'],
    ['Flask', 'server', 'Python', "@bp.get('/orders/<int:id>')\ndef get_order(id): return svc.get(id)", 'Blueprints group routes; converters like <int:id>'],
    ['Django', 'server', 'Python', "path('orders/<int:id>/', views.order_detail)", 'urlpatterns in urls.py, include() for apps'],
    ['FastAPI', 'server', 'Python', "@router.get('/orders/{id}')\ndef get_order(id: int): return svc.get(id)", 'APIRouter; the type hint int validates the param'],
    ['Spring Boot', 'server', 'Java', '@GetMapping("/orders/{id}")\nOrder get(@PathVariable long id) { return svc.get(id); }', '@RestController + @RequestMapping on the class'],
    ['ASP.NET Core', 'server', 'C#', 'app.MapGet("/orders/{id:int}", (int id, OrderService svc) => svc.Get(id));', 'minimal APIs or [ApiController] classes'],
    ['Rails', 'server', 'Ruby', 'resources :orders, only: [:show]   # → OrdersController#show', 'config/routes.rb; conventions generate 7 routes'],
    ['React Router', 'client', 'JavaScript', "{ path: 'orders/:id', element: <OrderPage /> }   // OrderPage fetches /api/orders/:id", 'shows a component; no HTTP status codes'],
    ['Vue Router', 'client', 'JavaScript', "{ path: '/orders/:id', component: OrderPage }", 'router-view swaps components'],
    ['Angular Router', 'client', 'TypeScript', "{ path: 'orders/:id', component: OrderPage }", 'RouterOutlet, guards, lazy routes']
  ];
  add('whichrouter', 'fw-router-translate', 'One route, thirteen spellings: server routers vs browser routers', 'How it works', function (host) {
    var w = box(host, '<div class="be-chips"></div><div class="be-card"></div>');
    var chips = w.querySelector('.be-chips');
    FWS.forEach(function (f, i) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'be-chip ' + f[1]; b.textContent = f[0];
      b.addEventListener('click', function () { show(i); }); chips.appendChild(b);
    });
    function show(i) {
      var f = FWS[i];
      chips.querySelectorAll('button').forEach(function (b, j) { b.classList.toggle('on', i === j); });
      w.querySelector('.be-card').innerHTML = '<p>' + (f[1] === 'server' ? pill('ok', 'server-side router') + ' runs on the server and answers HTTP requests' : pill('meh', 'client-side router') + ' runs in the browser and picks which component to show') + ' · ' + esc(f[2]) + '</p><pre class="be-raw">' + esc(f[3]) + '</pre><p class="muted">' + esc(f[4]) + '</p>' +
        (f[1] === 'client' ? '<p>It works together with a server router: this page calls <code>GET /api/orders/42</code>, which a server router (Express, Django, Spring…) handles.</p>' : '<p>You don\'t install this router separately: it comes with ' + esc(f[0]) + '.</p>');
    }
    show(0);
  });

  // ---- 16.5 controller validator
  add('controllers', 'fw-controller-check', 'Be the controller: validate the body, pick the status', 'How it works', function (host) {
    var w = box(host, '<div class="be-cols"><div><div class="be-h">POST /api/products · body</div><textarea class="be-body" rows="6" spellcheck="false">{ "name": "  Oak stool ", "price": 120 }</textarea><div class="row"><button type="button" data-b=\'{ "name": "", "price": -5 }\'>bad fields</button><button type="button" data-b=\'{ "name": "Lamp", "price": "cheap" }\'>price is text</button><button type="button" data-b=\'{ "name": "Lamp", price: 30 }\'>broken JSON</button><button type="button" data-b=\'{ "name": "Oak bowl", "price": 48 }\'>duplicate</button></div></div><div><div class="be-h">What the thin controller does</div><ol class="be-steps"></ol><pre class="be-raw be-res"></pre></div></div>');
    function run() {
      var raw = w.querySelector('.be-body').value, steps = [], res;
      var body; try { body = JSON.parse(raw); steps.push(['ok', 'express.json() parsed the body']); } catch (e) { steps.push(['no', 'express.json(): not JSON → next(err) → error handler']); res = [400, { error: { code: 'BAD_JSON', message: 'Body is not valid JSON' } }]; }
      if (!res) {
        var errs = {};
        if (typeof body.name !== 'string' || !body.name.trim()) errs.name = 'Required';
        if (typeof body.price !== 'number' || !(body.price > 0)) errs.price = 'Must be a positive number';
        if (Object.keys(errs).length) { steps.push(['no', 'validate: ' + Object.keys(errs).join(', ') + ' invalid → respond 400, service never called']); res = [400, { errors: errs }]; }
        else {
          steps.push(['ok', 'validate: ok; convert: name.trim()']);
          steps.push(['ok', 'call productService.create({ name: "' + body.name.trim() + '", price: ' + body.price + ' })']);
          if (body.name.trim().toLowerCase() === 'oak bowl') { steps.push(['no', 'service throws ConflictError("Name already used") → error handler → 409']); res = [409, { error: { code: 'CONFLICT', message: 'Name already used' } }]; }
          else { steps.push(['ok', 'shape: 201 + Location + DTO (internal costPrice dropped)']); res = [201, { id: 3, name: body.name.trim(), price: body.price }]; }
        }
      }
      w.querySelector('.be-steps').innerHTML = steps.map(function (s) { return '<li>' + pill(s[0], s[0] === 'ok' ? '✓' : '✗') + ' ' + esc(s[1]) + '</li>'; }).join('');
      w.querySelector('.be-res').textContent = 'HTTP/1.1 ' + res[0] + (res[0] === 201 ? '\nLocation: /api/products/3' : '') + '\n\n' + JSON.stringify(res[1], null, 2);
    }
    w.querySelectorAll('[data-b]').forEach(function (b) { b.addEventListener('click', function () { w.querySelector('.be-body').value = b.getAttribute('data-b'); run(); }); });
    w.querySelector('.be-body').addEventListener('input', run); run();
  });

  // ---- 16.6 loan rules
  add('services', 'fw-loan-rules', 'Try the library\'s rules: which one stops the loan?', 'How it works', function (host) {
    var w = box(host, '<div class="row"><label>Copy <select class="be-copy"><option value="7">#7 (on the shelf)</option><option value="8">#8 (on loan to Ben)</option><option value="99">#99 (does not exist)</option></select></label><label>Ana\'s active loans <select class="be-n"><option>0</option><option selected>1</option><option>2</option><option>3</option></select></label><label><input type="checkbox" class="be-od"> one of them is overdue</label></div><ol class="be-steps"></ol><p class="muted">The service checks rules in order and throws a domain error at the first failure. The error handler, not the service, turns it into a status code.</p>');
    function run() {
      var copy = w.querySelector('.be-copy').value, n = +w.querySelector('.be-n').value, od = w.querySelector('.be-od').checked && n > 0, s = [], stop = false;
      function rule(name, fails, err, st) { if (stop) { s.push(['', name, 'not checked']); return; } if (fails) { stop = true; s.push(['no', name, 'throw ' + err + ' → ' + st]); } else s.push(['ok', name, 'passes']); }
      rule('copy exists', copy === '99', 'NotFoundError("Copy not found")', '404');
      rule('copy is not on loan', copy === '8', 'ConflictError("Copy is already on loan")', '409');
      rule('member has fewer than 3 loans', n >= 3, 'ConflictError("Loan limit reached")', '409');
      rule('no overdue loans', od, 'ConflictError("Overdue loan")', '409');
      if (!stop) s.push(['ok', 'create loan', 'loans.create({ memberId: "ana", copyId: ' + copy + ', due: now + 21 days }) → 201']);
      w.querySelector('.be-steps').innerHTML = s.map(function (x) { return '<li>' + (x[0] ? pill(x[0], x[0] === 'ok' ? '✓' : '✗') : pill('', '·')) + ' <b>' + esc(x[1]) + '</b>: ' + esc(x[2]) + '</li>'; }).join('');
    }
    w.querySelectorAll('select,input').forEach(function (x) { x.addEventListener('change', run); }); run();
  });

  // ---- 16.7 N+1 counter
  add('dataaccess', 'fw-n-plus-one', 'Count the queries: lazy loading vs eager loading vs batching', 'Under the hood', function (host) {
    var w = box(host, '<div class="row"><label>Orders on the page <input type="range" class="be-k" min="1" max="200" value="50"> <b class="be-kv"></b></label><label>Round trip to the database <select class="be-rt"><option value="1">1 ms (same machine)</option><option value="4" selected>4 ms (same region)</option><option value="30">30 ms (far away)</option></select></label></div><table class="be-nq"><thead><tr><th>Strategy</th><th>Queries</th><th>Time waiting</th><th></th></tr></thead><tbody></tbody></table><pre class="be-raw be-sql"></pre>');
    function run() {
      var k = +w.querySelector('.be-k').value, rt = +w.querySelector('.be-rt').value; w.querySelector('.be-kv').textContent = k;
      var rows = [['Lazy: for (o of orders) o.items', 1 + k, 'SELECT * FROM orders WHERE user_id = $1;\nSELECT * FROM order_items WHERE order_id = $1;  -- ×' + k], ['Eager: include / prefetch_related', 2, 'SELECT * FROM orders WHERE user_id = $1;\nSELECT * FROM order_items WHERE order_id = ANY($1);'], ['Join: one query', 1, 'SELECT o.*, i.* FROM orders o LEFT JOIN order_items i ON i.order_id = o.id WHERE o.user_id = $1;']];
      var max = (1 + k) * (rt + 0.5);
      w.querySelector('tbody').innerHTML = rows.map(function (r, i) { var t = r[1] * (rt + 0.5); return '<tr data-i="' + i + '"><td>' + esc(r[0]) + '</td><td><b>' + r[1] + '</b></td><td>' + t.toFixed(0) + ' ms</td><td><div class="be-bar" style="width:' + Math.max(2, t / max * 160) + 'px;background:' + (i ? '#5f8a2e' : '#c8372d') + '"></div></td></tr>'; }).join('');
      w.querySelectorAll('tbody tr').forEach(function (tr) { tr.addEventListener('click', function () { w.querySelector('.be-sql').textContent = rows[+tr.getAttribute('data-i')][2]; }); });
      w.querySelector('.be-sql').textContent = rows[0][2];
    }
    w.querySelectorAll('input,select').forEach(function (x) { x.addEventListener('input', run); }); run();
  });

  // ---- 16.8 middleware order bench (Express look-alike)
  var MW = {
    requestId: function (req, res, next) { req.id = 'r1'; res.set('X-Request-Id', 'r1'); req.trace.push('requestId'); next(); },
    logger: function (req, res, next) { req.trace.push('logger'); next(); },
    json: null,
    requireAuth: function (req, res, next) { req.trace.push('requireAuth'); if (req.get('authorization') !== 'Bearer t-ana') return res.status(401).json({ error: 'Unauthorized' }); req.user = 'Ana'; next(); },
    'routes': null,
    errorHandler: function (err, req, res, next) { req.trace.push('errorHandler'); res.status(err.status || 500).json({ error: err.status === 400 ? 'Body is not valid JSON' : 'Something went wrong' }); }
  };
  add('middleware', 'fw-mw-order', 'Reorder the pipeline and send requests through it', 'How it works', function (host) {
    var w = box(host, '<div class="be-cols"><div><div class="be-h">app.use(…) order</div><ol class="be-mwlist"></ol><label><input type="checkbox" class="be-forget"> logger forgets next()</label></div><div><div class="be-h">Requests</div><div class="row"><button type="button" data-r="ok">POST /notes with token</button><button type="button" data-r="noauth">without token</button><button type="button" data-r="bad">broken JSON</button></div><div class="be-out"></div></div></div><p class="muted">Runs on the in-browser Express look-alike. The route is <code>POST /notes</code> → <code>201 { by: req.user, text: req.body.text }</code>.</p>');
    var order = ['requestId', 'logger', 'json', 'requireAuth', 'routes', 'errorHandler'], last = 'ok';
    function list() {
      w.querySelector('.be-mwlist').innerHTML = order.map(function (n, i) { return '<li><code>' + (n === 'json' ? 'express.json()' : n === 'routes' ? 'app.post(\'/notes\', …)' : n) + '</code> <button type="button" data-up="' + i + '" aria-label="Move up">↑</button><button type="button" data-dn="' + i + '" aria-label="Move down">↓</button></li>'; }).join('');
      w.querySelectorAll('[data-up]').forEach(function (b) { b.addEventListener('click', function () { var i = +b.getAttribute('data-up'); if (i > 0) { var t = order[i - 1]; order[i - 1] = order[i]; order[i] = t; list(); send(last); } }); });
      w.querySelectorAll('[data-dn]').forEach(function (b) { b.addEventListener('click', function () { var i = +b.getAttribute('data-dn'); if (i < order.length - 1) { var t = order[i + 1]; order[i + 1] = order[i]; order[i] = t; list(); send(last); } }); });
    }
    function send(kind) {
      last = kind;
      var express = kit().express, app = express(), trace = [], forget = w.querySelector('.be-forget').checked;
      app.use(function (req, res, next) { req.trace = trace; next(); });
      order.forEach(function (n) {
        if (n === 'json') app.use(function (req, res, next) { trace.push('express.json()'); express.json()(req, res, next); });
        else if (n === 'routes') app.post('/notes', function (req, res) { trace.push('route handler'); res.status(201).json({ by: req.user || null, text: req.body ? req.body.text : undefined }); });
        else if (n === 'logger' && forget) app.use(function (req) { trace.push('logger (no next!)'); });
        else app.use(MW[n]);
      });
      var opts = { body: kind === 'bad' ? '{"text": hi' : { text: 'hello' }, headers: { 'content-type': 'application/json' } };
      if (kind !== 'noauth') opts.headers.authorization = 'Bearer t-ana';
      kit().inject(app, 'POST', '/notes', opts).then(function (r) {
        var html = '<p>Ran: ' + trace.map(function (t) { return '<code>' + esc(t) + '</code>'; }).join(' → ') + '</p>';
        if (r.timedOut) html += '<p>' + pill('no', 'hangs') + ' No response: the pipeline stopped. The client waits until it times out.</p>';
        else html += '<p>' + pill(r.status < 300 ? 'ok' : r.status < 500 ? 'meh' : 'no', String(r.status)) + ' <code>' + esc(r.text) + '</code></p>';
        var warn = [];
        if (r.status === 201 && kind === 'ok' && r.body && r.body.text === undefined) warn.push('req.body is undefined: express.json() runs after the route.');
        if (r.status === 201 && r.body && r.body.by === null) warn.push('The route ran without a user: requireAuth comes after the route, so the route is public!');
        if (kind === 'bad' && order.indexOf('errorHandler') < order.indexOf('json')) warn.push('The error handler is registered before express.json(), so it never sees the parse error; Express\'s default handler answered.');
        if (warn.length) html += warn.map(function (x) { return '<p class="fw-err">' + esc(x) + '</p>'; }).join('');
        w.querySelector('.be-out').innerHTML = html;
      });
    }
    w.querySelectorAll('[data-r]').forEach(function (b) { b.addEventListener('click', function () { send(b.getAttribute('data-r')); }); });
    w.querySelector('.be-forget').addEventListener('change', function () { send(last); });
    list(); send('ok');
  });

  // ---- 16.9 error mapper
  var ERRS = [
    ['NotFoundError("Order not found")', 404, 'NOT_FOUND', 'Order not found', 'warn'],
    ['ValidationError (fields: email)', 422, 'VALIDATION', 'Invalid input', 'warn'],
    ['ConflictError("Email already used")', 409, 'CONFLICT', 'Email already used', 'warn'],
    ['SyntaxError from express.json()', 400, 'BAD_JSON', 'Body is not valid JSON', 'warn'],
    ['TypeError: Cannot read properties of undefined (reading \'total\')', 500, 'INTERNAL', 'Something went wrong', 'error'],
    ['Error: password authentication failed for user "shop_admin"', 500, 'INTERNAL', 'Something went wrong', 'error']
  ];
  add('errorhandling', 'fw-error-mapper', 'Throw something: what the client sees and what the logs keep', 'How it works', function (host) {
    var w = box(host, '<div class="row"><label>Thrown in the handler <select class="be-e">' + ERRS.map(function (e, i) { return '<option value="' + i + '">' + esc(e[0]) + '</option>'; }).join('') + '</select></label><label><input type="checkbox" class="be-gh" checked> global error handler registered</label></div><div class="be-cols"><div><div class="be-h">Client sees</div><pre class="be-raw be-c"></pre></div><div><div class="be-h">Server log (JSON line)</div><pre class="be-raw be-l"></pre></div></div>');
    function run() {
      var e = ERRS[+w.querySelector('.be-e').value], gh = w.querySelector('.be-gh').checked, c = w.querySelector('.be-c'), l = w.querySelector('.be-l');
      if (!gh) {
        c.textContent = 'HTTP/1.1 ' + (e[1] < 500 && e[1] !== 422 ? e[1] : 500) + '\nContent-Type: text/html\n\n<pre>' + e[0].replace(/\(.*/, '') + ': ' + e[0] + '\n    at /app/src/orders/orders.service.js:41:17\n    at /app/node_modules/express/lib/router/layer.js:95:5</pre>';
        l.textContent = '(nothing structured: Express\'s default handler printed a stack trace to stderr)';
        c.classList.add('be-bad');
        return;
      }
      c.classList.remove('be-bad');
      c.textContent = 'HTTP/1.1 ' + e[1] + '\nContent-Type: application/json\nX-Request-Id: 7f3a\n\n' + JSON.stringify({ error: Object.assign({ code: e[2], message: e[3], requestId: '7f3a' }, e[1] === 422 ? { details: { email: 'Must be a valid email' } } : {}) }, null, 2);
      l.textContent = JSON.stringify({ level: e[4], time: '2026-12-21T22:41:07Z', reqId: '7f3a', method: 'POST', path: '/api/orders', status: e[1], err: { type: e[0].split(/[:(]/)[0], message: e[0], stack: e[1] >= 500 ? 'at orders.service.js:41:17 …' : undefined }, headers: { authorization: '[Redacted]' } }, null, 2);
    }
    w.querySelectorAll('select,input').forEach(function (x) { x.addEventListener('change', run); }); run();
  });

  // ---- 16.10 layout explorer
  var FEATURES = ['orders', 'users', 'products', 'invoices'];
  add('layouts', 'fw-layout-explorer', 'By layer or by feature: which files does a change touch?', 'How it works', function (host) {
    var w = box(host, '<div class="row"><label><input type="radio" name="be-lay" value="layer" checked> by layer</label><label><input type="radio" name="be-lay" value="feature"> by feature</label><label>Change <select class="be-f">' + FEATURES.map(function (f) { return '<option>' + f + '</option>'; }).join('') + '</select></label></div><div class="be-tree"></div><p class="be-sum"></p>');
    var gname = 'be-lay-' + Math.random().toString(36).slice(2); w.querySelectorAll('input[type=radio]').forEach(function (r) { r.name = gname; });
    var LAYERS = ['routes', 'controllers', 'services', 'repositories', 'tests'];
    function run() {
      var by = w.querySelector('input[type=radio]:checked').value, f = w.querySelector('.be-f').value, html = '<div class="be-dir">src/</div>', touched = 0, dirs = new Set();
      function file(path, name, hit) { if (hit) { touched++; dirs.add(path); } return '<div class="be-file' + (hit ? ' on' : '') + '">' + esc(name) + '</div>'; }
      if (by === 'layer') {
        LAYERS.forEach(function (L) { html += '<div class="be-dir">  ' + L + '/</div>'; FEATURES.forEach(function (x) { html += file(L, '    ' + x + '.' + L.replace(/ies$/, 'y').replace(/s$/, '') + '.js', x === f); }); });
      } else {
        FEATURES.forEach(function (x) { html += '<div class="be-dir">  ' + x + '/</div>'; LAYERS.forEach(function (L) { html += file(x, '    ' + x + '.' + L.replace(/ies$/, 'y').replace(/s$/, '') + '.js', x === f); }); });
      }
      html += '<div class="be-dir">  shared/</div><div class="be-file">    errors.js  logger.js  db.js  middleware/</div><div class="be-file">  app.js   (composition root: wires every feature)</div><div class="be-file">  server.js   (config, listen, SIGTERM)</div>';
      w.querySelector('.be-tree').innerHTML = html;
      w.querySelector('.be-sum').innerHTML = 'Changing <b>' + esc(f) + '</b> touches ' + touched + ' files in <b>' + dirs.size + '</b> folder' + (dirs.size > 1 ? 's' : '') + '. ' + (by === 'layer' ? 'Fine for a small API; with 40 resources each folder becomes a long list and teams collide.' : 'Everything for the feature sits together, so one team can own it and it can be moved or deleted as a unit.');
    }
    w.querySelectorAll('input,select').forEach(function (x) { x.addEventListener('change', run); }); run();
  });
})();
